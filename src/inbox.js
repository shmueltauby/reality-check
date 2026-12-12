// "Your link": an anonymous Q&A link people share to their Instagram Story (NGL-style).
// Senders need an account (keeps it free of spam and bullying) but can stay anonymous to the owner.
//
// Storage: in this preview, messages live in this browser's localStorage, so a link only
// delivers to an inbox on the same device. `inboxApi` is the one place to swap in a real
// backend (e.g. Supabase) so links work across phones.

export const PROMPTS = [
  { id: 'ama', text: 'Ask me anything!', theme: ['#FF3D68', '#FF8A3D'] },
  { id: 'honest', text: 'Be honest: what do you really think of me?', theme: ['#7B3DFF', '#FF3D9A'] },
  { id: 'first', text: 'What was your first impression of me?', theme: ['#3D6BFF', '#2FC8FF'] },
  { id: 'vibe', text: 'Rate my vibe 1–10 (and why)', theme: ['#12B886', '#0EA5A5'] },
  { id: 'confess', text: 'Confess something to me 🤫', theme: ['#2A1630', '#8E2F64'] },
  { id: 'tbh', text: 'tbh…', theme: ['#FFB13D', '#FF5E3D'] },
  { id: 'advice', text: 'Give me one piece of honest advice', theme: ['#FF6B8B', '#B05CFF'] },
]
export const promptById = Object.fromEntries(PROMPTS.map((p) => [p.id, p]))

// 🎲 ideas for people who don't know what to send
export const DICE = {
  ama: ['what\'s something you\'ve never told anyone?', 'who was your first crush?', 'what\'s your toxic trait?', 'best trip you\'ve ever taken?', 'what are you overthinking right now?', 'would you rather be famous or rich?'],
  honest: ['you\'re way funnier than you think', 'you come off intimidating at first but you\'re so nice', 'you should text people back faster lol', 'you\'re the friend everyone trusts'],
  first: ['i thought you were super shy', 'honestly thought you didn\'t like me', 'i thought you were the coolest person in the room', 'you seemed really confident'],
  vibe: ['10/10 golden retriever energy', '8, would be 10 if you posted more', '9, calm but chaotic', '7, mysterious, need more data'],
  confess: ['i still have your hoodie', 'i was the one who ate the last slice', 'i\'ve had a crush on you for a while', 'i laughed at your joke a day later'],
  tbh: ['tbh you\'re one of my favorite people', 'tbh we should hang out more', 'tbh you give great advice', 'tbh i miss our talks'],
  advice: ['stop apologizing so much', 'say yes to more plans', 'post more, you\'re fun', 'believe people when they compliment you'],
}

export const TEAM_MESSAGES = [
  { id: 'team-1', team: true, text: 'Welcome to your link 💌 Share it to your Instagram Story and friends can send you messages. They choose whether you see their name.', at: 0 },
  { id: 'team-2', team: true, text: 'Tip: switch your prompt card to get different kinds of messages. "Be honest" gets the realest answers.', at: 1 },
]

export const USERNAME_RE = /^[a-z0-9_.]{3,20}$/
export const suggestUsername = (name) => `${(name || 'user').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) || 'user'}${10 + Math.floor(Math.random() * 90)}`
export const newId = () => `u_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

const base = () => `${location.origin}${location.pathname}`
export function linkFor(user, prompt) {
  const q = new URLSearchParams({ p: prompt.id })
  if (prompt.custom) q.set('t', prompt.text)
  if (user.name) q.set('n', user.name)
  return `${base()}#/u/${user.username}?${q.toString()}`
}
export function parseLink(hash = location.hash) {
  const m = hash.match(/^#\/u\/([^?]+)(?:\?(.*))?$/)
  if (!m) return null
  const q = new URLSearchParams(m[2] || '')
  const p = promptById[q.get('p')] || PROMPTS[0]
  const t = (q.get('t') || '').slice(0, 120)
  return { username: decodeURIComponent(m[1]).toLowerCase(), name: (q.get('n') || '').slice(0, 20), prompt: t ? { ...p, text: t, custom: true } : p }
}

// ---------------------------------------------------------------- storage

const OUTBOX = 'reality-check:outbox'
const read = () => {
  try { return JSON.parse(localStorage.getItem(OUTBOX)) || [] } catch { return [] }
}
const listeners = new Set()
export const inboxApi = {
  mode: 'local',
  async send(msg) {
    const all = read()
    all.push(msg)
    localStorage.setItem(OUTBOX, JSON.stringify(all.slice(-500)))
    listeners.forEach((f) => f())
  },
  list(username) {
    return read().filter((m) => m.to === username)
  },
  subscribe(fn) {
    const onStorage = (e) => e.key === OUTBOX && fn()
    listeners.add(fn)
    window.addEventListener('storage', onStorage)
    return () => { listeners.delete(fn); window.removeEventListener('storage', onStorage) }
  },
}

export function inboxFor(state) {
  const u = state.user?.username
  if (!u) return []
  const hidden = new Set(state.inboxDeleted || [])
  const blocked = new Set(state.blocked || [])
  const real = inboxApi.list(u).filter((m) => !hidden.has(m.id) && !blocked.has(m.fromId))
  const team = TEAM_MESSAGES.filter((m) => !hidden.has(m.id)).map((m) => ({ ...m, at: (state.linkSince || Date.now()) + m.at }))
  return [...real, ...team].sort((a, b) => b.at - a.at)
}
export const unreadCount = (state) => inboxFor(state).filter((m) => !(state.inboxRead || []).includes(m.id)).length

// ---------------------------------------------------------------- story images (1080×1920)

const W = 1080
const H = 1920
const FONT = '"Bricolage Grotesque", "Inter", system-ui, sans-serif'

function wrap(g, text, max) {
  const words = String(text).split(/\s+/)
  const lines = []
  let line = ''
  for (const w of words) {
    const t = line ? `${line} ${w}` : w
    if (g.measureText(t).width > max && line) { lines.push(line); line = w } else line = t
  }
  if (line) lines.push(line)
  return lines
}
function rr(g, x, y, w, h, r) {
  g.beginPath()
  g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h)
}
const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src })

async function drawHeader(g, { prompt, username, name, photo }, top) {
  const x = 90
  const w = W - 180
  g.font = `800 66px ${FONT}`
  const lines = wrap(g, prompt.text, w - 120)
  const h = 230 + lines.length * 78
  // card header: gradient
  const grad = g.createLinearGradient(x, top, x + w, top + h)
  grad.addColorStop(0, prompt.theme[0])
  grad.addColorStop(1, prompt.theme[1])
  g.save()
  rr(g, x, top, w, h, [56, 56, 0, 0]); g.fillStyle = grad; g.fill()
  g.restore()
  // avatar
  const ax = W / 2
  const ay = top + 95
  g.save()
  g.beginPath(); g.arc(ax, ay, 58, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,0.95)'; g.fill()
  const img = photo && (await loadImg(photo))
  g.beginPath(); g.arc(ax, ay, 52, 0, Math.PI * 2); g.clip()
  if (img) {
    const s = Math.min(img.width, img.height)
    g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, ax - 52, ay - 52, 104, 104)
  } else {
    g.fillStyle = prompt.theme[0]; g.fillRect(ax - 52, ay - 52, 104, 104)
    g.fillStyle = '#fff'; g.font = `800 52px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText((name || username || '?')[0].toUpperCase(), ax, ay + 2)
  }
  g.restore()
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.font = `600 34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
  g.fillText(`@${username}`, ax, top + 200)
  g.fillStyle = '#fff'; g.font = `800 66px ${FONT}`
  lines.forEach((l, i) => g.fillText(l, ax, top + 290 + i * 78))
  return top + h
}

export async function storyImage({ prompt, username, name, photo, message }) {
  await document.fonts?.ready
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  const bg = g.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, prompt.theme[0])
  bg.addColorStop(1, prompt.theme[1])
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  // soft glow
  const glow = g.createRadialGradient(W * 0.8, H * 0.15, 0, W * 0.8, H * 0.15, 700)
  glow.addColorStop(0, 'rgba(255,255,255,0.25)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, W, H)

  const top = message ? 420 : 520
  const headerEnd = await drawHeader(g, { prompt, username, name, photo }, top)
  // white body
  g.font = `700 54px ${FONT}`
  const body = message ? wrap(g, message, W - 300) : ['send me anonymous messages!']
  const bodyH = message ? 120 + body.length * 68 : 170
  g.save()
  g.shadowColor = 'rgba(0,0,0,0.18)'; g.shadowBlur = 50; g.shadowOffsetY = 18
  rr(g, 90, headerEnd, W - 180, bodyH, [0, 0, 56, 56]); g.fillStyle = '#fff'; g.fill()
  g.restore()
  g.textAlign = 'center'
  g.fillStyle = message ? '#1d1420' : 'rgba(29,20,32,0.35)'
  g.font = message ? `700 54px ${FONT}` : `600 46px ${FONT}`
  body.forEach((l, i) => g.fillText(l, W / 2, headerEnd + (message ? 95 : 100) + i * 68))

  // call to action + link-sticker spot
  const y = headerEnd + bodyH + 120
  g.fillStyle = '#fff'
  g.font = `800 56px ${FONT}`
  g.fillText(message ? 'ask me anything 👇' : '👆 tap the link to answer', W / 2, y)
  g.save()
  g.setLineDash([22, 18]); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.75)'
  rr(g, W / 2 - 260, y + 60, 520, 130, 65); g.stroke()
  g.restore()
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.font = `600 36px ${FONT}`
  g.fillText('add your link sticker here', W / 2, y + 138)

  g.fillStyle = 'rgba(255,255,255,0.85)'
  g.font = `800 44px ${FONT}`
  g.fillText('reality check', W / 2, H - 110)
  return new Promise((res) => c.toBlob((b) => res(new File([b], message ? 'reality-check-reply.png' : 'reality-check-link.png', { type: 'image/png' })), 'image/png'))
}

// Share to the native share sheet (Instagram shows up there on phones); otherwise download.
export async function shareImage(file) {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'shared'
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled'
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  return 'downloaded'
}
