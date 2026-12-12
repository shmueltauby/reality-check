import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BLOCKLIST } from '../data'
import { DICE, USERNAME_RE, suggestUsername, newId, inboxApi } from '../inbox'
import { PromptCard } from './MyLink'
import { Logo, Icon } from './ui'

const flaggedWord = (t) => BLOCKLIST.find((w) => new RegExp(`\\b${w}`).test(t.toLowerCase()))

export default function AskLinkPage({ link, state, dispatch, go }) {
  const { username, name, prompt } = link
  const me = state.user
  const isOwner = me?.username === username
  const [text, setText] = useState('')
  const [anon, setAnon] = useState(true)
  const [signup, setSignup] = useState(false)
  const [sent, setSent] = useState(null)
  const [roll, setRoll] = useState(0)
  const flagged = flaggedWord(text)
  const ideas = DICE[prompt.id] || DICE.ama

  const send = async (sender = me) => {
    if (!text.trim() || flagged) return
    if (!sender) return setSignup(true)
    let from = sender
    if (!from.username || !from.id) {
      from = { ...from, username: from.username || suggestUsername(from.name), id: from.id || newId() }
      dispatch({ type: 'account', username: from.username, id: from.id })
    }
    const msg = {
      id: `msg_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      to: username,
      promptId: prompt.id,
      promptText: prompt.text,
      text: text.trim(),
      anon,
      fromId: from.id,
      fromName: anon ? null : from.name,
      fromUsername: anon ? null : from.username,
      test: isOwner,
      at: Date.now(),
    }
    await inboxApi.send(msg)
    setSent({ anon })
    setText('')
  }

  return (
    <div className="al" style={{ background: `linear-gradient(160deg, ${prompt.theme[0]}, ${prompt.theme[1]})` }}>
      <div className="al-inner">
        <a href="#/home" className="al-logo"><Logo size="sm" /></a>
        {isOwner && <div className="al-banner">👀 This is your link. This is what your friends see. Send a test message to try it.</div>}

        <AnimatePresence mode="wait">
          {!sent ? (
            <motion.div key="form" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
              <PromptCard prompt={prompt} username={username} name={name}>
                <div className="al-input">
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value.slice(0, 300))}
                    placeholder="send me anonymous messages…"
                    rows={4}
                  />
                  <button className="al-dice" onClick={() => { setText(ideas[roll % ideas.length]); setRoll(roll + 1) }} aria-label="Give me an idea" title="Give me an idea">🎲</button>
                </div>
              </PromptCard>
              {flagged && <p className="al-warn"><Icon name="shield" size={14} /> Honest, not cruel. Rephrase that one.</p>}

              <button className={`al-anon ${anon ? 'on' : ''}`} onClick={() => setAnon(!anon)}>
                <span className="rt-switch"><i /></span>
                <span>
                  <b>{anon ? 'Send anonymously' : 'Show my name'}</b>
                  <small>{anon ? `@${username} won't see who sent it.` : `@${username} will see ${me ? me.name : 'your name'}.`}</small>
                </span>
              </button>

              <button className="al-send" disabled={!text.trim() || !!flagged} onClick={() => send()}>Send!</button>
              <p className="al-fine">
                <Icon name="shield" size={13} /> {me ? `Sending as ${me.name}${anon ? ', anonymously' : ''}.` : 'You\'ll need a free account to send.'} Messages go through a kindness filter.
              </p>
              {inboxApi.mode === 'local' && !isOwner && (
                <p className="al-preview">Preview: Reality Check links are in early access. Messages only reach @{username} if they use this same device, until accounts go live.</p>
              )}
            </motion.div>
          ) : (
            <motion.div key="sent" className="al-sent" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <span className="al-sent-emoji">💌</span>
              <h2>Sent!</h2>
              <p>{sent.anon ? `@${username} will never know it was you.` : `@${username} will see it's from you.`}</p>
              <button className="al-send" onClick={() => setSent(null)}>Send another</button>
              <button className="al-own" onClick={() => go(isOwner ? 'talk?tab=link' : me ? 'talk?tab=link' : 'start')}>
                {isOwner ? 'Back to my inbox' : 'Get your own messages 💌'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {signup && (
          <SignupSheet
            owner={username}
            anon={anon}
            onClose={() => setSignup(false)}
            onDone={(user) => {
              dispatch({ type: 'onboard', user })
              setSignup(false)
              send(user)
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function SignupSheet({ owner, anon, onClose, onDone }) {
  const [name, setName] = useState('')
  const [handle, setHandle] = useState('')
  const [age, setAge] = useState('')
  const suggested = useMemo(() => suggestUsername(name), [name])
  const username = handle || (name.trim().length >= 2 ? suggested : '')
  const ageN = parseInt(age, 10)
  const ok = name.trim().length >= 2 && USERNAME_RE.test(username) && ageN >= 18 && ageN < 100
  return (
    <>
      <motion.div className="al-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="al-sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
        <div className="sheet-grabber" />
        <h3>Create your account to send</h3>
        <p className="muted">Takes 10 seconds. Accounts keep links free of spam and bullying. {anon ? `You're sending anonymously, so @${owner} will never see who you are.` : `@${owner} will see your first name.`}</p>
        <form onSubmit={(e) => { e.preventDefault(); if (ok) onDone({ name: name.trim(), age: ageN, showMe: 'all', username, id: newId() }) }}>
          <label className="field">
            <span>First name</span>
            <input autoFocus value={name} onChange={(e) => setName(e.target.value.slice(0, 20))} placeholder="e.g. Sam" />
          </label>
          <label className="field">
            <span>Username</span>
            <div className="al-handle"><i>@</i><input value={username} onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, '').slice(0, 20))} placeholder="yourname" /></div>
          </label>
          <label className="field">
            <span>Age</span>
            <input value={age} onChange={(e) => setAge(e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={2} placeholder="18+" />
          </label>
          {age && ageN < 18 && <p className="err">You need to be 18+ to use Reality Check.</p>}
          <button className="al-send" type="submit" disabled={!ok}>Create account & send</button>
          <p className="al-fine center">No password needed in this preview. You also get your own link to share.</p>
        </form>
      </motion.div>
    </>
  )
}
