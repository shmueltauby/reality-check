import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PROFILES } from '../data'
import { Avatar, Icon } from './ui'

const OPENERS = [
  'Ask about their most irrational fear 👀',
  'Bet you can\'t beat "hey" 🫠',
  'Lead with a hot take',
]
const REPLIES = [
  'Okay that\'s a better opener than the last 6 people combined 😂',
  'Haha wait, I actually love that. Tell me more.',
  'Bold. I respect it. What are you doing Thursday?',
]

export default function Matches({ state, go }) {
  const [chat, setChat] = useState(null)
  const matches = state.matches.map((id) => PROFILES.find((p) => p.id === id)).filter(Boolean)

  if (chat) return <Chat p={chat} onBack={() => setChat(null)} me={state.user} />

  return (
    <div className="matches scroll">
      <header className="page-head">
        <span className="eyebrow-sm">Connections</span>
        <h2>Matches</h2>
        <p className="muted">People who liked you back. No reality check needed.</p>
      </header>

      {matches.length === 0 ? (
        <div className="empty small">
          <div className="empty-emoji">💌</div>
          <h3>No matches yet</h3>
          <p className="muted">Keep swiping. Your reality checks will help you level up too.</p>
          <button className="btn btn-primary" onClick={() => go('discover')}>Start swiping</button>
        </div>
      ) : (
        <>
          <div className="match-row">
            {matches.map((p) => (
              <button key={p.id} className="match-bubble" onClick={() => setChat(p)}>
                <Avatar seed={p.name} grad={p.grad} size={64} ring />
                <span>{p.name}</span>
              </button>
            ))}
          </div>
          <h4 className="list-title">Messages</h4>
          <div className="convos">
            {matches.map((p, i) => (
              <motion.button key={p.id} className="convo" onClick={() => setChat(p)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Avatar seed={p.name} grad={p.grad} size={52} />
                <div>
                  <b>{p.name}, {p.age}</b>
                  <span>{OPENERS[i % OPENERS.length]}</span>
                </div>
                <span className="your-turn">Your move</span>
              </motion.button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function Chat({ p, onBack }) {
  const [msgs, setMsgs] = useState([{ me: false, t: `Hey! I liked your profile. ${p.prompts[0][1]}` }])
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)

  const send = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setMsgs((m) => [...m, { me: true, t: text.trim() }])
    setText('')
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMsgs((m) => [...m, { me: false, t: REPLIES[(m.length / 2) % REPLIES.length | 0] }])
    }, 1400)
  }

  return (
    <div className="chat">
      <header className="chat-head">
        <button className="icon-btn" onClick={onBack} aria-label="Back"><Icon name="back" size={20} /></button>
        <Avatar seed={p.name} grad={p.grad} size={38} />
        <div><b>{p.name}</b><span className="online">● Active now</span></div>
      </header>
      <div className="chat-body">
        <div className="chat-meta">You matched with {p.name} today</div>
        <AnimatePresence initial={false}>
          {msgs.map((m, i) => (
            <motion.div key={i} className={`msg ${m.me ? 'me' : ''}`} initial={{ opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
              {m.t}
            </motion.div>
          ))}
          {typing && (
            <motion.div key="typing" className="msg typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <i /><i /><i />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <form className="chat-input" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Say something better than “hey”…" />
        <button className="send-btn" disabled={!text.trim()} aria-label="Send"><Icon name="send" size={18} /></button>
      </form>
    </div>
  )
}
