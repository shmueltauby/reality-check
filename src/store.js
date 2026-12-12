import { useEffect, useReducer } from 'react'
import { SEED_RECEIVED, INCOMING_POOL } from './data'
import { analyzeProfile, tailoredChecks } from './analyze'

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
})

function reducer(s, a) {
  switch (a.type) {
    case 'onboard':
      return { ...s, user: a.user }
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

export const isUnlocked = (s, id) => s.plan === 'pass' || s.plan === 'unfiltered' || s.revealed.includes(id)

export function timeAgo(t) {
  const m = Math.round((Date.now() - t) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.round(h / 24)}d ago`
}
