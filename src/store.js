import { useEffect, useReducer } from 'react'
import { SEED_RECEIVED, INCOMING_POOL } from './data'
import { analyzeProfile, tailoredChecks } from './analyze'
import { TALK_POINTS, PEEK_COST, repliesFor, topicById } from './talk'
import { CHIME_POOL, GROUP_LIKE_KARMA, pickAlias } from './rooms'

const KEY = 'reality-check:v1'

export const initialState = () => ({
  user: null, // { name, showMe, age }
  index: 0,
  given: [], // { profileId, reasons, note, tone, at }
  liked: [],
  matches: [],
  received: SEED_RECEIVED.map((r) => ({ ...r, at: Date.now() - r.ago, seen: false })),
  plan: null, // 'peek' | 'pass' | 'unfiltered'
  peekCredits: 0,
  revealed: [],
  karma: 0,
  streak: 0,
  incomingCursor: 0,
  mine: null, // imported profile: { source, photos, bio, prompts, version }
  history: [], // [{ version, score, at }]
  feedbackFor: [], // versions sent to swipers
  tracker: { before: '', after: '' },
  karmaSpent: 0, // karma traded for peeks (level is based on total earned)
  talkGiven: [], // { id, reqId, tone, text, tryThis, at, openAt, opened, willHelp, helpAt, helped }
  asks: [], // { id, topic, q, context, tone, anon, at, answers: [...] }
  askCursor: 0,
  myRooms: [], // group chats the user started (incl. ones opened on their own asks)
  joined: {}, // roomId -> { anon, alias, at }
  roomMsgs: {}, // roomId -> [{ id, who, text, at, mine, likes }]
  roomCursor: {}, // roomId -> how many simulated chime-ins have arrived
  linkPrompt: 'ama', // chosen prompt card for "Your link"
  linkCustom: '', // custom prompt text (overrides the card's text)
  linkSince: null,
  inbox: [], // messages from the server
  inboxRead: [],
  inboxDeleted: [],
})

export const newRoom = ({ title, topic, about, allowAnon, askId }) => ({
  id: `room-${Date.now()}`,
  emoji: topicById[topic]?.emoji || '💬',
  topic,
  title,
  about: about || (askId ? 'You opened your ask up for a group chat.' : 'A group you started.'),
  host: 'you',
  mine: true,
  askId,
  members: 1,
  online: 1,
  allowAnon,
  seed: [],
  pool: CHIME_POOL[topic] || CHIME_POOL.life,
  createdAt: Date.now(),
})

function reducer(s, a) {
  switch (a.type) {
    case 'onboard':
      return { ...s, user: a.user }
    case 'account': // server account (id, secret, username) for this profile
      if (!s.user) return s
      return { ...s, user: { ...s.user, id: a.id, secret: a.secret, username: a.username }, linkSince: s.linkSince || Date.now() }
    case 'account-reset': {
      const { id, secret, ...rest } = s.user || {}
      return s.user ? { ...s, user: rest, inbox: [] } : s
    }
    case 'inbox-set':
      return { ...s, inbox: a.inbox }
    case 'set-username':
      return { ...s, user: { ...s.user, username: a.username } }
    case 'link-prompt':
      return { ...s, linkPrompt: a.id ?? s.linkPrompt, linkCustom: a.custom ?? s.linkCustom }
    case 'inbox-read':
      return s.inboxRead.includes(a.id) ? s : { ...s, inboxRead: [...s.inboxRead, a.id] }
    case 'inbox-delete':
      return { ...s, inbox: s.inbox.filter((m) => m.id !== a.id), inboxDeleted: [...s.inboxDeleted, a.id] }
    case 'like': {
      const matches = a.match ? [...s.matches, a.id] : s.matches
      return { ...s, index: s.index + 1, liked: [...s.liked, a.id], matches }
    }
    case 'pass-start':
      return { ...s, index: s.index + 1 }
    case 'pass-undo':
      return { ...s, index: Math.max(0, s.index - 1) }
    case 'pass-submit': {
      const gain = 10 + (a.entry.note.trim().length >= 12 ? 10 : 0) + (a.entry.reasons.length > 1 ? 5 : 0)
      return { ...s, given: [...s.given, a.entry], karma: s.karma + gain, streak: s.streak + 1 }
    }
    case 'incoming': {
      const src = INCOMING_POOL[s.incomingCursor % INCOMING_POOL.length]
      const item = { ...src, id: `in-${Date.now()}`, at: Date.now(), seen: false, fresh: true }
      return { ...s, received: [item, ...s.received], incomingCursor: s.incomingCursor + 1 }
    }
    case 'seen-all':
      return { ...s, received: s.received.map((r) => ({ ...r, seen: true, fresh: false })) }
    case 'buy':
      if (a.plan === 'peek') return { ...s, plan: s.plan || 'peek', peekCredits: s.peekCredits + 3 }
      return { ...s, plan: a.plan }
    case 'reveal':
      if (s.revealed.includes(a.id) || s.peekCredits <= 0) return s
      return { ...s, revealed: [...s.revealed, a.id], peekCredits: s.peekCredits - 1 }
    case 'profile-save': {
      const version = (s.mine?.version || 0) + 1
      const mine = { ...a.profile, version }
      const { score } = analyzeProfile(mine)
      const tracker = !s.tracker.before && mine.stats?.perWeek ? { ...s.tracker, before: String(Math.max(1, Math.round(mine.stats.perWeek))) } : s.tracker
      return { ...s, mine, tracker, history: [...s.history, { version, score, at: Date.now() }] }
    }
    case 'feedback-request': {
      if (!s.mine || s.feedbackFor.includes(s.mine.version)) return s
      const checks = tailoredChecks(s.mine, analyzeProfile(s.mine))
      const firstTime = s.feedbackFor.length === 0
      return {
        ...s,
        received: [...checks, ...s.received],
        feedbackFor: [...s.feedbackFor, s.mine.version],
        peekCredits: s.peekCredits + (firstTime ? 1 : 0),
      }
    }
    case 'talk-answer': {
      if (s.talkGiven.some((g) => g.reqId === a.reqId)) return s
      const now = Date.now()
      const t = a.answer
      // Better advice (specific, with something to try) is more likely to be marked helpful.
      const chance = t.text.length >= 90 && t.tryThis.length >= 10 ? 0.9 : t.text.length >= 60 ? 0.5 : 0.15
      const openAt = now + 6000 + Math.random() * 6000
      const g = { id: `g-${now}`, reqId: a.reqId, ...t, at: now, openAt, opened: false, willHelp: Math.random() < chance, helpAt: openAt + 7000 + Math.random() * 5000, helped: false }
      return { ...s, talkGiven: [...s.talkGiven, g], karma: s.karma + TALK_POINTS.send }
    }
    case 'talk-ask': {
      const now = Date.now()
      const { group, allowAnon, ...rest } = a.ask
      const ask = { id: `ask-${now}`, ...rest, at: now, answers: repliesFor(a.ask.topic, s.askCursor, now) }
      if (!group) return { ...s, asks: [ask, ...s.asks], askCursor: s.askCursor + 1 }
      const room = newRoom({ title: ask.q, topic: ask.topic, allowAnon, askId: ask.id })
      ask.roomId = room.id
      const me = { anon: !!ask.anon, alias: pickAlias(), at: now }
      return { ...s, asks: [ask, ...s.asks], askCursor: s.askCursor + 1, myRooms: [room, ...s.myRooms], joined: { ...s.joined, [room.id]: me } }
    }
    case 'room-create': {
      const room = newRoom(a.room)
      return { ...s, myRooms: [room, ...s.myRooms], joined: { ...s.joined, [room.id]: { anon: !!a.anon, alias: pickAlias(), at: Date.now() } } }
    }
    case 'room-join':
      return { ...s, joined: { ...s.joined, [a.roomId]: { anon: a.anon, alias: a.alias, at: Date.now() } } }
    case 'room-leave': {
      const { [a.roomId]: _, ...joined } = s.joined
      return { ...s, joined }
    }
    case 'room-post':
    case 'room-incoming': {
      const list = s.roomMsgs[a.roomId] || []
      const roomCursor = a.type === 'room-incoming' ? { ...s.roomCursor, [a.roomId]: (s.roomCursor[a.roomId] || 0) + 1 } : s.roomCursor
      return { ...s, roomCursor, roomMsgs: { ...s.roomMsgs, [a.roomId]: [...list, a.msg] } }
    }
    case 'room-like': {
      const list = (s.roomMsgs[a.roomId] || []).map((m) => (m.id === a.msgId ? { ...m, likes: (m.likes || 0) + 1 } : m))
      return { ...s, karma: s.karma + GROUP_LIKE_KARMA, roomMsgs: { ...s.roomMsgs, [a.roomId]: list } }
    }
    case 'talk-tick': {
      const now = a.now
      let karma = s.karma
      const talkGiven = s.talkGiven.map((g) => {
        let n = g
        if (!n.opened && n.openAt <= now) { n = { ...n, opened: true }; karma += TALK_POINTS.opened }
        if (n.opened && n.willHelp && !n.helped && n.helpAt <= now) { n = { ...n, helped: true }; karma += TALK_POINTS.helpful }
        return n
      })
      const asks = s.asks.map((k) => ({ ...k, answers: k.answers.map((x) => (!x.arrived && x.at <= now ? { ...x, arrived: true } : x)) }))
      return { ...s, karma, talkGiven, asks }
    }
    case 'talk-open':
    case 'talk-helpful': {
      const key = a.type === 'talk-open' ? 'opened' : 'helpful'
      const asks = s.asks.map((k) => (k.id !== a.askId ? k : { ...k, answers: k.answers.map((x) => (x.id === a.ansId ? { ...x, [key]: true } : x)) }))
      return { ...s, asks }
    }
    case 'redeem':
      if (s.karma - s.karmaSpent < PEEK_COST) return s
      return { ...s, karmaSpent: s.karmaSpent + PEEK_COST, peekCredits: s.peekCredits + 1 }
    case 'tracker':
      return { ...s, tracker: { ...s.tracker, ...a.tracker } }
    case 'reset-deck':
      return { ...s, index: 0, liked: [], given: [] }
    case 'reset-all':
      return initialState()
    default:
      return s
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initialState(), ...JSON.parse(raw) }
  } catch {}
  return initialState()
}

export function useStore() {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {}
  }, [state])
  return [state, dispatch]
}

export const karmaBalance = (s) => s.karma - (s.karmaSpent || 0)

// Everything in Real Talk that becomes due at `now`, for toasts.
export function talkEvents(s, now, requestById) {
  const out = []
  for (const g of s.talkGiven) {
    const who = requestById[g.reqId]
    const name = who?.anon ? 'They' : who?.name || 'They'
    if (!g.opened && g.openAt <= now) out.push({ icon: '👀', text: `${name} opened your reality check · +${TALK_POINTS.opened} karma`, to: 'talk' })
    else if (g.opened && g.willHelp && !g.helped && g.helpAt <= now) out.push({ icon: '🙌', text: `${name} found your advice helpful · +${TALK_POINTS.helpful} karma`, to: 'talk' })
  }
  for (const k of s.asks) for (const x of k.answers) if (!x.arrived && x.at <= now) out.push({ icon: '📬', text: `${x.name} sent you real talk`, to: 'talk' })
  return out
}
export function nextTalkDue(s) {
  const due = []
  for (const g of s.talkGiven) {
    if (!g.opened) due.push(g.openAt)
    else if (g.willHelp && !g.helped) due.push(g.helpAt)
  }
  for (const k of s.asks) for (const x of k.answers) if (!x.arrived) due.push(x.at)
  return due.length ? Math.min(...due) : null
}

export const isUnlocked = (s, id) => s.plan === 'pass' || s.plan === 'unfiltered' || s.revealed.includes(id)

export function timeAgo(t) {
  const m = Math.round((Date.now() - t) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.round(h / 24)}d ago`
}
