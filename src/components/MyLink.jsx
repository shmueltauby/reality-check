import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROMPTS, promptById, USERNAME_RE, linkFor, inboxFor, inboxApi, ensureAccount, errorText, refreshInbox, storyImage, shareImage } from '../inbox'
import { timeAgo } from '../store'
import { Avatar, Icon } from './ui'

const grad = (t) => `linear-gradient(135deg, ${t[0]}, ${t[1]})`

export function PromptCard({ prompt, username, name, photo, children, compact }) {
  return (
    <div className={`ml-card ${compact ? 'compact' : ''}`}>
      <div className="ml-card-top" style={{ background: grad(prompt.theme) }}>
        <span className="ml-avatar">
          {photo ? <img src={photo} alt="" /> : <b style={{ background: grad(prompt.theme) }}>{(name || username || '?')[0].toUpperCase()}</b>}
        </span>
        <span className="ml-handle">@{username}</span>
        <h3>{prompt.text}</h3>
      </div>
      <div className="ml-card-body">{children}</div>
    </div>
  )
}

export default function MyLink({ state, dispatch, notify }) {
  const user = state.user || {}
  const photo = state.mine?.photos?.[0]?.src
  const idx = Math.max(0, PROMPTS.findIndex((p) => p.id === state.linkPrompt))
  const base = PROMPTS[idx]
  const prompt = state.linkCustom ? { ...base, text: state.linkCustom, custom: true } : base
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [nameEdit, setNameEdit] = useState(null)
  const [open, setOpen] = useState(null)
  const [busy, setBusy] = useState(false)
  const [howTo, setHowTo] = useState(false)

  const [setupErr, setSetupErr] = useState(null)
  const setup = () => {
    setSetupErr(null)
    if (state.user && !user.secret) ensureAccount(state.user, dispatch).catch((e) => setSetupErr(errorText(e)))
  }
  useEffect(setup, [user.secret])
  useEffect(() => { if (user.secret) refreshInbox() }, [])
  if (!user.secret) {
    return (
      <div className="ml-setup">
        {setupErr ? <><p>{setupErr}</p><button className="btn btn-sm btn-dark" onClick={setup}>Try again</button></> : <><span className="spinner" /> Setting up your link…</>}
      </div>
    )
  }

  const link = linkFor(user, prompt)
  const messages = inboxFor(state)
  const unread = messages.filter((m) => !state.inboxRead.includes(m.id)).length
  const go = (d) => dispatch({ type: 'link-prompt', id: PROMPTS[(idx + d + PROMPTS.length) % PROMPTS.length].id, custom: '' })

  const copy = async () => {
    try { await navigator.clipboard.writeText(link) } catch {}
    notify({ icon: '🔗', text: 'Link copied! Paste it into an Instagram Link sticker.' })
  }
  const share = async () => {
    setBusy(true)
    try { await navigator.clipboard.writeText(link) } catch {}
    const file = await storyImage({ prompt, username: user.username, name: user.name, photo })
    const how = await shareImage(file)
    setBusy(false)
    if (how === 'downloaded') notify({ icon: '📲', text: 'Story image saved and link copied. Post it to your Story with a Link sticker.' })
    else if (how === 'shared') notify({ icon: '🔗', text: 'Link copied. Add it with a Link sticker on your Story.' })
  }

  return (
    <div className="ml">
      <div className="ml-carousel">
        <button className="ml-arrow" onClick={() => go(-1)} aria-label="Previous prompt"><Icon name="back" size={18} /></button>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={prompt.id + (prompt.custom ? '-c' : '')}
            className="ml-card-wrap"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.18 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragEnd={(e, info) => (info.offset.x < -60 ? go(1) : info.offset.x > 60 ? go(-1) : null)}
          >
            <PromptCard prompt={editing ? { ...prompt, text: ' ' } : prompt} username={user.username} name={user.name} photo={photo}>
              <span className="ml-placeholder">send me anonymous messages!</span>
            </PromptCard>
            {editing && (
              <div className="ml-editbox">
                <textarea autoFocus value={draft} onChange={(e) => setDraft(e.target.value.slice(0, 100))} rows={2} placeholder="Write your own prompt…" />
                <div>
                  <button className="btn btn-sm btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
                  <button className="btn btn-sm btn-dark" disabled={draft.trim().length < 3} onClick={() => { dispatch({ type: 'link-prompt', custom: draft.trim() }); setEditing(false) }}>Save</button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        <button className="ml-arrow" onClick={() => go(1)} aria-label="Next prompt"><Icon name="arrow" size={18} /></button>
      </div>
      <div className="ml-dots">
        {PROMPTS.map((p, i) => <i key={p.id} className={i === idx ? 'on' : ''} style={i === idx ? { background: grad(p.theme) } : null} />)}
        <button className="ml-write" onClick={() => { setDraft(state.linkCustom || ''); setEditing(true) }}><Icon name="edit" size={13} /> {prompt.custom ? 'Edit' : 'Write your own'}</button>
      </div>

      <div className="ml-step">
        <span className="ml-step-n">Step 1</span>
        <b>Copy your link</b>
        <div className="ml-url"><span>{link.replace(/^https?:\/\//, '')}</span></div>
        <button className="btn btn-block btn-ghost" onClick={copy}><Icon name="send" size={16} /> Copy link</button>
      </div>
      <div className="ml-step">
        <span className="ml-step-n">Step 2</span>
        <b>Share it on your Instagram Story</b>
        <button className="btn btn-block btn-lg ml-share" onClick={share} disabled={busy}>
          {busy ? <span className="spinner" /> : <><Icon name="download" size={18} /> Share!</>}
        </button>
        <button className="ml-howto-btn" onClick={() => setHowTo(!howTo)}>How do I add the link on Instagram? <span>{howTo ? '−' : '+'}</span></button>
        <AnimatePresence>
          {howTo && (
            <motion.ol className="ml-howto" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              <li>Tap <b>Share!</b>. On your phone pick Instagram → Story. On a computer the image downloads; post it from your phone.</li>
              <li>Your link is already copied. In the story editor tap the <b>sticker</b> icon, then <b>Link</b>, and paste it.</li>
              <li>Drop the sticker on “add your link sticker here” and post. Friends tap it to answer.</li>
            </motion.ol>
          )}
        </AnimatePresence>
      </div>

      <div className="ml-user">
        {nameEdit == null ? (
          <>
            <span>Your username: <b>@{user.username}</b></span>
            <button className="btn btn-text btn-sm" onClick={() => setNameEdit(user.username)}>Change</button>
          </>
        ) : (
          <div className="ml-user-edit">
            <span>@</span>
            <input value={nameEdit} onChange={(e) => setNameEdit(e.target.value.toLowerCase().slice(0, 20))} />
            <button className="btn btn-sm btn-dark" disabled={!USERNAME_RE.test(nameEdit)} onClick={async () => {
              try {
                await inboxApi.setUsername(user, nameEdit)
                dispatch({ type: 'set-username', username: nameEdit })
                setNameEdit(null)
                notify({ icon: '✅', text: 'Username updated. Share your new link, the old one stops working.' })
              } catch (e) {
                notify({ icon: '⚠️', text: errorText(e) })
              }
            }}>Save</button>
          </div>
        )}
      </div>

      <h4 className="list-title">Inbox {unread > 0 && <span className="new-pill">{unread} new</span>}</h4>
      <div className="ml-inbox">
        {messages.map((m) => {
          const read = state.inboxRead.includes(m.id)
          const from = m.team ? 'From team Reality Check' : m.test ? 'Test message from you' : m.anon ? 'From a friend' : `From ${m.fromName}${m.fromUsername ? ` (@${m.fromUsername})` : ''}`
          return (
            <motion.button key={m.id} className={`ml-row ${read ? 'read' : ''}`} onClick={() => { setOpen(m); dispatch({ type: 'inbox-read', id: m.id }) }} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <span className="ml-heart">{m.team ? '💌' : '❤️'}</span>
              <span className="ml-row-main">
                <b>{read ? m.text : 'New message!'}</b>
                <small>{from} · {timeAgo(m.at)}</small>
              </span>
              <Icon name="arrow" size={16} />
            </motion.button>
          )
        })}
      </div>

      <AnimatePresence>
        {open && <MessageSheet m={open} user={user} photo={photo} onClose={() => setOpen(null)} dispatch={dispatch} notify={notify} />}
      </AnimatePresence>
    </div>
  )
}

function MessageSheet({ m, user, photo, onClose, dispatch, notify }) {
  const p = promptById[m.promptId] || PROMPTS[0]
  const prompt = m.team ? { ...PROMPTS[0], text: 'Team Reality Check' } : { ...p, text: m.promptText || p.text }
  const [busy, setBusy] = useState(false)
  const canBlock = !m.team && !m.test
  const act = async (fn, done) => {
    setBusy(true)
    try {
      if (fn) await fn()
      dispatch({ type: 'inbox-delete', id: m.id })
      done?.()
      onClose()
      refreshInbox()
    } catch (e) {
      notify({ icon: '⚠️', text: errorText(e) })
    } finally {
      setBusy(false)
    }
  }
  const shareReply = async () => {
    setBusy(true)
    const file = await storyImage({ prompt, username: user.username, name: user.name, photo, message: m.text })
    const how = await shareImage(file)
    setBusy(false)
    if (how === 'downloaded') notify({ icon: '📲', text: 'Saved. Post it to your Story and reply on top.' })
  }
  return (
    <>
      <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="sheet ml-sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
        <div className="sheet-grabber" />
        <button className="icon-btn sheet-close" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
        <PromptCard prompt={prompt} username={user.username} name={user.name} photo={photo} compact>
          <p className="ml-msg">{m.text}</p>
        </PromptCard>
        <p className="ml-from">
          {m.team ? 'From team Reality Check' : m.test ? 'A test message you sent from your own link.' : m.anon ? "🙈 Sent anonymously. You won't see who sent it, but you can still block them." : <>From <b>{m.fromName}</b>{m.fromUsername ? ` (@${m.fromUsername})` : ''}. They chose to show their name.</>}
        </p>
        {!m.team && (
          <button className="btn btn-block btn-lg ml-share" onClick={shareReply} disabled={busy}>
            {busy ? <span className="spinner" /> : <><Icon name="download" size={18} /> Reply on your Story</>}
          </button>
        )}
        <div className="ml-actions">
          {canBlock && (
            <button className="btn btn-text btn-sm danger" disabled={busy} onClick={() => act(() => inboxApi.block(user, m.id), () => notify({ icon: '🚫', text: "Blocked. They can't message you again, and you still won't know who it was." }))}>
              Block sender
            </button>
          )}
          <button className="btn btn-text btn-sm" disabled={busy} onClick={() => act(m.team ? null : () => inboxApi.remove(user, m.id))}>Delete</button>
        </div>
      </motion.div>
    </>
  )
}
