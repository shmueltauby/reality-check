import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BLOCKLIST } from '../data'
import { TOPICS } from '../talk'
import { ROOMS, author, pickAlias, animalEmoji, REPLIES, GROUP_LIKE_KARMA } from '../rooms'
import { Avatar, Icon } from './ui'

const flaggedWord = (t) => BLOCKLIST.find((w) => new RegExp(`\\b${w}`).test(t.toLowerCase()))
const lastOf = (room, state) => {
  const extra = state.roomMsgs[room.id] || []
  return extra[extra.length - 1] || room.seed[room.seed.length - 1]
}
const memberCount = (room, state) => room.members + (state.joined[room.id] && !room.mine ? 1 : 0) + (room.mine ? Math.min(room.pool.length, state.roomCursor[room.id] || 0) : 0)

function Face({ who, size = 32, src }) {
  const a = author(who)
  if (a.anon) return <span className="rt-anon" style={{ width: size, height: size, fontSize: size * 0.5 }}>{a.emoji}</span>
  return <Avatar seed={a.name} size={size} src={src} />
}

/* ---------------------------------------------------------------- list */

export function GroupsList({ state, rooms, onOpen, onCreate }) {
  const joined = rooms.filter((r) => state.joined[r.id])
  const topicGroups = ROOMS.filter((r) => !r.askId && !state.joined[r.id])
  const askChats = ROOMS.filter((r) => r.askId && !state.joined[r.id])
  return (
    <>
      <button className="rt-ask-cta" onClick={onCreate}>
        <span>👥</span>
        <div><b>Start a group</b><small>Pick a topic, decide if people can stay anonymous.</small></div>
        <Icon name="plus" size={18} />
      </button>

      {joined.length > 0 && (
        <>
          <h4 className="list-title">Your groups</h4>
          {joined.map((r) => <RoomCard key={r.id} r={r} state={state} onOpen={() => onOpen(r.id)} joined />)}
        </>
      )}
      {topicGroups.length > 0 && (
        <>
          <h4 className="list-title">Groups to join</h4>
          {topicGroups.map((r) => <RoomCard key={r.id} r={r} state={state} onOpen={() => onOpen(r.id)} />)}
        </>
      )}
      {askChats.length > 0 && (
        <>
          <h4 className="list-title">Asks with a group chat</h4>
          {askChats.map((r) => <RoomCard key={r.id} r={r} state={state} onOpen={() => onOpen(r.id)} />)}
        </>
      )}
    </>
  )
}

function RoomCard({ r, state, onOpen, joined }) {
  const last = lastOf(r, state)
  const a = last && (last.mine ? { name: 'You' } : author(last.who))
  return (
    <motion.button className="room-card" onClick={onOpen} whileTap={{ scale: 0.98 }} layout>
      <span className="room-emoji">{r.emoji}</span>
      <div className="room-main">
        <b>{r.title}</b>
        <span className="room-meta">
          👥 {memberCount(r, state)} · <i className="dot-live" /> {r.online} online · {r.allowAnon ? '🙈 Anon OK' : 'Names only'}
          {r.mine && ' · You host'}
        </span>
        {joined && last ? <small className="room-last"><b>{a.name}:</b> {last.text}</small> : <small className="room-last">{r.about}</small>}
      </div>
      <span className={`btn btn-sm ${joined ? 'btn-ghost' : 'btn-primary'}`}>{joined ? 'Open' : 'Join'}</span>
    </motion.button>
  )
}

/* ---------------------------------------------------------------- create */

export function CreateRoomSheet({ onClose, onCreate }) {
  const [title, setTitle] = useState('')
  const [topic, setTopic] = useState('friends')
  const [about, setAbout] = useState('')
  const [allowAnon, setAllowAnon] = useState(true)
  const [anon, setAnon] = useState(false)
  return (
    <>
      <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
        <div className="sheet-grabber" />
        <button className="icon-btn sheet-close" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
        <span className="eyebrow-sm brand">New group</span>
        <h3 className="rt-sheet-title">Start a group chat</h3>
        <label className="rt-field">
          <span>Group name</span>
          <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 60))} placeholder="e.g. Late-20s, rebuilding a friend group" />
        </label>
        <div className="rt-topics wrap">
          {TOPICS.map((t) => (
            <button key={t.id} className={`chip chip-sm ${topic === t.id ? 'on' : ''}`} onClick={() => setTopic(t.id)}>{t.emoji} {t.label}</button>
          ))}
        </div>
        <label className="rt-field">
          <span>What's it for? <em className="opt">optional</em></span>
          <input value={about} onChange={(e) => setAbout(e.target.value.slice(0, 120))} placeholder="One line so people know if it's for them" />
        </label>
        <button className={`rt-toggle ${allowAnon ? 'on' : ''}`} onClick={() => { setAllowAnon(!allowAnon); if (allowAnon) setAnon(false) }}>
          <span className="rt-switch"><i /></span>
          <div><b>Allow anonymous messages</b><small>{allowAnon ? 'Members choose: their name, or an anonymous alias.' : 'Everyone posts with their first name.'}</small></div>
        </button>
        {allowAnon && (
          <button className={`rt-toggle ${anon ? 'on' : ''}`} onClick={() => setAnon(!anon)}>
            <span className="rt-switch"><i /></span>
            <div><b>Host anonymously</b><small>{anon ? 'Members won\'t see who started the group.' : 'Members see you started it.'}</small></div>
          </button>
        )}
        <button className="btn btn-primary btn-block btn-lg" disabled={title.trim().length < 4} onClick={() => onCreate({ room: { title: title.trim(), topic, about: about.trim(), allowAnon }, anon })}>
          Create group
        </button>
      </motion.div>
    </>
  )
}

/* ---------------------------------------------------------------- chat */

export function RoomChat({ room, state, dispatch, notify, onClose }) {
  const me = state.joined[room.id]
  const userName = state.user?.name || 'You'
  const myPhoto = state.mine?.photos?.[0]?.src
  const msgs = useMemo(() => [...room.seed, ...(state.roomMsgs[room.id] || [])], [room, state.roomMsgs])
  const pool = useMemo(() => (room.allowAnon ? room.pool : room.pool.filter(([w]) => !w.startsWith('~'))), [room])
  const [anonNow, setAnonNow] = useState(me ? me.anon : room.allowAnon)
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(null)
  const listRef = useRef(null)
  const flagged = flaggedWord(text)
  const cursor = state.roomCursor[room.id] || 0

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [msgs.length, typing, !!me])

  // Simulated members chime in while the chat is open.
  useEffect(() => {
    if (!me || cursor >= pool.length) return
    const [who, line] = pool[cursor]
    const t1 = setTimeout(() => setTyping(author(who).name), 5000 + Math.random() * 3000)
    const t2 = setTimeout(() => {
      setTyping(null)
      dispatch({ type: 'room-incoming', roomId: room.id, msg: { id: `${room.id}-p${cursor}`, who, text: line, at: Date.now() } })
    }, 8000 + Math.random() * 4000)
    return () => { clearTimeout(t1); clearTimeout(t2); setTyping(null) }
  }, [!!me, cursor, room.id])

  const members = useMemo(() => [...new Set(msgs.filter((m) => !m.mine).map((m) => m.who))], [msgs])

  const send = () => {
    const t = text.trim()
    if (!t || flagged) return
    const anon = room.allowAnon && anonNow
    const msg = { id: `m-${Date.now()}`, who: anon ? `~${me.alias}` : userName, text: t, at: Date.now(), mine: true, likes: 0 }
    dispatch({ type: 'room-post', roomId: room.id, msg })
    setText('')
    // Thoughtful messages get reactions (and karma).
    if (t.length >= 20 && members.length) {
      const fan = author(members[Math.floor(Math.random() * members.length)]).name
      setTimeout(() => {
        dispatch({ type: 'room-like', roomId: room.id, msgId: msg.id })
        notify({ icon: '👍', text: `${fan} liked your message · +${GROUP_LIKE_KARMA} karma` })
      }, 3500 + Math.random() * 2500)
      if (Math.random() < 0.6) {
        const who = members[Math.floor(Math.random() * members.length)]
        setTimeout(() => {
          dispatch({ type: 'room-post', roomId: room.id, msg: { id: `r-${Date.now()}`, who, text: REPLIES[Math.floor(Math.random() * REPLIES.length)], at: Date.now() } })
        }, 6500 + Math.random() * 3000)
      }
    }
  }

  return (
    <motion.div className="gc-view" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 360, damping: 36 }}>
      <header className="gc-head">
        <button className="icon-btn" onClick={onClose} aria-label="Back"><Icon name="back" size={18} /></button>
        <span className="room-emoji sm">{room.emoji}</span>
        <div className="gc-title">
          <b>{room.title}</b>
          <span>👥 {memberCount(room, state)} · <i className="dot-live" /> {room.online} online</span>
        </div>
        <span className="rt-wants">{room.allowAnon ? '🙈 Anon OK' : 'Names only'}</span>
      </header>

      <div className="gc-list" ref={listRef}>
        <div className="gc-about">
          <span>{room.emoji}</span>
          <p>{room.about}</p>
          <small>Kindness filter is on. Honest, not cruel.{room.allowAnon ? ' Anonymous means anonymous: nobody, including the host, can see who\'s behind an alias.' : ''}</small>
        </div>
        {msgs.map((m, i) => {
          const a = author(m.who)
          const grouped = i > 0 && msgs[i - 1].who === m.who && msgs[i - 1].mine === m.mine
          if (m.mine) {
            return (
              <motion.div key={m.id} className="gc-msg mine" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                {!grouped && <span className="gc-name">{a.anon ? `You · ${a.name}` : 'You'}</span>}
                <p>{m.text}</p>
                {m.likes > 0 && <em className="gc-likes">👍 {m.likes}</em>}
              </motion.div>
            )
          }
          const host = room.host && !a.anon && a.name === room.host
          return (
            <motion.div key={m.id} className={`gc-msg ${grouped ? 'grouped' : ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              {grouped ? <span className="gc-spacer" /> : <Face who={m.who} />}
              <div>
                {!grouped && <span className="gc-name">{a.name}{host && <em className="host-tag">Host</em>}</span>}
                <p>{m.text}</p>
              </div>
            </motion.div>
          )
        })}
        <AnimatePresence>
          {typing && (
            <motion.div className="gc-typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <span className="gc-dots"><i /><i /><i /></span> {typing} is typing…
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {me ? (
        <div className="gc-input">
          {flagged && <div className="gc-warn"><Icon name="shield" size={14} /> Honest, not cruel. Rephrase that one.</div>}
          <div className="gc-bar">
            {room.allowAnon ? (
              <button className={`id-chip ${anonNow ? 'anon' : ''}`} onClick={() => setAnonNow(!anonNow)} title="Switch how you appear">
                {anonNow ? <span className="rt-anon" style={{ width: 30, height: 30, fontSize: 15 }}>{animalEmoji[me.alias]}</span> : <Avatar self src={myPhoto} seed={userName} grad={['#FF3D68', '#FF8A3D']} size={30} />}
                <small>{anonNow ? 'Anon' : 'You'}</small>
              </button>
            ) : (
              <Avatar self src={myPhoto} seed={userName} grad={['#FF3D68', '#FF8A3D']} size={30} />
            )}
            <input
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 300))}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder={anonNow && room.allowAnon ? `Chime in as Anonymous ${me.alias}…` : `Chime in as ${userName}…`}
            />
            <button className="send-btn" disabled={!text.trim() || !!flagged} onClick={send} aria-label="Send"><Icon name="send" size={18} /></button>
          </div>
          {!room.mine && (
            <button className="leave-link" onClick={() => { dispatch({ type: 'room-leave', roomId: room.id }); notify({ icon: '👋', text: 'You left the group' }); onClose() }}>Leave group</button>
          )}
        </div>
      ) : (
        <JoinGate room={room} userName={userName} myPhoto={myPhoto} onJoin={(anon, alias) => { dispatch({ type: 'room-join', roomId: room.id, anon, alias }); setAnonNow(anon) }} />
      )}
    </motion.div>
  )
}

function JoinGate({ room, userName, myPhoto, onJoin }) {
  const alias = useMemo(() => pickAlias(room.seed.map((m) => m.who.slice(1))), [room])
  const [anon, setAnon] = useState(room.allowAnon)
  return (
    <motion.div className="join-gate" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
      <b>How do you want to show up?</b>
      <div className="join-opts">
        <button className={`join-opt ${!anon ? 'on' : ''}`} onClick={() => setAnon(false)}>
          <Avatar self src={myPhoto} seed={userName} grad={['#FF3D68', '#FF8A3D']} size={36} />
          <span><b>As {userName}</b><small>First name and photo</small></span>
        </button>
        {room.allowAnon ? (
          <button className={`join-opt ${anon ? 'on' : ''}`} onClick={() => setAnon(true)}>
            <span className="rt-anon" style={{ width: 36, height: 36, fontSize: 18 }}>{animalEmoji[alias]}</span>
            <span><b>Anonymous {alias}</b><small>Nobody sees it's you</small></span>
          </button>
        ) : (
          <div className="join-opt off"><span className="rt-anon" style={{ width: 36, height: 36, fontSize: 18 }}>🔒</span><span><b>Names only</b><small>The host turned off anonymous posting</small></span></div>
        )}
      </div>
      {room.allowAnon && <p className="muted small">You can switch per message once you're in.</p>}
      <button className="btn btn-primary btn-block btn-lg" onClick={() => onJoin(anon, alias)}>Join the chat</button>
    </motion.div>
  )
}
