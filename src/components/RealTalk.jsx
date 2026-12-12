import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { TONES, BLOCKLIST } from '../data'
import { TOPICS, topicById, TALK_REQUESTS, TALK_POINTS, PEEK_COST, LEADERBOARD, ASK_IDEAS } from '../talk'
import { karmaBalance, timeAgo } from '../store'
import { Avatar, Icon } from './ui'
import { ROOMS } from '../rooms'
import { GroupsList, CreateRoomSheet, RoomChat } from './Groups'
import MyLink from './MyLink'
import { unreadCount } from '../inbox'

const toneOf = (id) => TONES.find((t) => t.id === id)
const flaggedWord = (t) => BLOCKLIST.find((w) => new RegExp(`\\b${w}`).test(t.toLowerCase()))

function Who({ anon, name, size = 36 }) {
  if (anon) return <span className="rt-anon" style={{ width: size, height: size, fontSize: size * 0.45 }}>🙈</span>
  return <Avatar seed={name} size={size} />
}

export default function RealTalk({ state, dispatch, notify, go }) {
  const [tab, setTab] = useState(() => new URLSearchParams(location.hash.split('?')[1] || '').get('tab') || 'give')
  const [topic, setTopic] = useState('all')
  const [answering, setAnswering] = useState(null)
  const [asking, setAsking] = useState(null) // null | { topic, q }
  const [roomId, setRoomId] = useState(null)
  useEffect(() => {
    const on = () => { const t = new URLSearchParams(location.hash.split('?')[1] || '').get('tab'); if (t) setTab(t) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const [creating, setCreating] = useState(false)
  const rooms = useMemo(() => [...state.myRooms, ...ROOMS], [state.myRooms])
  const openRoom = rooms.find((r) => r.id === roomId)
  const unopened = state.asks.reduce((n, k) => n + k.answers.filter((x) => x.arrived && !x.opened).length, 0)
  const balance = karmaBalance(state)

  const rank = useMemo(() => {
    const board = [...LEADERBOARD, ['You', state.karma]].sort((a, b) => b[1] - a[1])
    return board.findIndex(([n]) => n === 'You') + 1
  }, [state.karma])

  const list = TALK_REQUESTS.filter((r) => topic === 'all' || r.topic === topic)
  const mineFor = (id) => state.talkGiven.find((g) => g.reqId === id)

  return (
    <div className="talk scroll">
      <header className="page-head">
        <span className="eyebrow-sm brand">Not just dating</span>
        <h2>Real Talk</h2>
        <p className="muted">Friends, vibe, work, life. Ask for an honest take, or give one and earn karma when they open it.</p>
      </header>

      <div className="rt-points">
        <div className="rt-bal">
          <b>⚡ {balance}</b>
          <span>karma · #{rank} this week</span>
        </div>
        <div className="rt-rules">
          <span>+{TALK_POINTS.send} send</span>
          <span>+{TALK_POINTS.opened} opened</span>
          <span>+{TALK_POINTS.helpful} helpful</span>
        </div>
        <button
          className="btn btn-sm btn-dark"
          disabled={balance < PEEK_COST}
          onClick={() => {
            dispatch({ type: 'redeem' })
            notify({ icon: '👁️', text: `Traded ${PEEK_COST} karma for a free peek at your dating checks`, to: 'checks' })
          }}
          title={`Trade ${PEEK_COST} karma for 1 free peek`}
        >
          {balance >= PEEK_COST ? 'Get a free peek' : `${PEEK_COST - balance} to a free peek`}
        </button>
      </div>

      <div className="tabs-mini">
        {[['link', 'My link'], ['give', 'Advice'], ['groups', 'Groups'], ['mine', 'Asks']].map(([id, l]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            {l}
            {id === 'mine' && unopened > 0 && <span className="new-pill">{unopened}</span>}
            {id === 'link' && unreadCount(state) > 0 && <span className="new-pill">{unreadCount(state)}</span>}
            {tab === id && <motion.i layoutId="talk-tab" className="seg-pill" />}
          </button>
        ))}
      </div>

      {tab === 'link' ? (
        <MyLink state={state} dispatch={dispatch} notify={notify} />
      ) : tab === 'give' ? (
        <>
          <div className="rt-topics">
            <button className={`chip chip-sm ${topic === 'all' ? 'on' : ''}`} onClick={() => setTopic('all')}>All</button>
            {TOPICS.map((t) => (
              <button key={t.id} className={`chip chip-sm ${topic === t.id ? 'on' : ''}`} onClick={() => setTopic(t.id)}>{t.emoji} {t.label}</button>
            ))}
          </div>
          {list.length === 0 && <p className="muted small pad">No asks in this topic right now. Check back soon.</p>}
          {list.map((r) => (
            <RequestCard key={r.id} r={r} mine={mineFor(r.id)} onAnswer={() => setAnswering(r)} room={ROOMS.find((x) => x.askId === r.id)} onRoom={setRoomId} />
          ))}
          <button className="rt-ask-cta" onClick={() => { setTab('mine'); setAsking({ topic: 'friends', q: '' }) }}>
            <span>🙋</span>
            <div><b>Need some real talk yourself?</b><small>Ask anonymously. Answers usually arrive within minutes.</small></div>
            <Icon name="arrow" size={18} />
          </button>
        </>
      ) : tab === 'groups' ? (
        <GroupsList state={state} rooms={rooms} onOpen={setRoomId} onCreate={() => setCreating(true)} />
      ) : (
        <MyAsks state={state} dispatch={dispatch} onAsk={(seed) => setAsking(seed || { topic: 'friends', q: '' })} onRoom={setRoomId} />
      )}

      <AnimatePresence>
        {answering && (
          <AnswerSheet
            balance={balance}
            key="answer"
            r={answering}
            onClose={() => setAnswering(null)}
            onSend={(answer) => {
              dispatch({ type: 'talk-answer', reqId: answering.id, answer })
              notify({ icon: '⚡', text: `Sent · +${TALK_POINTS.send} karma. +${TALK_POINTS.opened} more when they open it.` })
              setAnswering(null)
            }}
          />
        )}
        {creating && (
          <CreateRoomSheet
            key="create"
            onClose={() => setCreating(false)}
            onCreate={({ room, anon }) => {
              dispatch({ type: 'room-create', room, anon })
              setCreating(false)
              notify({ icon: '👥', text: 'Group created. People will start dropping in.' })
            }}
          />
        )}
        {asking && (
          <AskSheet
            key="ask"
            seed={asking}
            onClose={() => setAsking(null)}
            onPost={(ask) => {
              dispatch({ type: 'talk-ask', ask })
              notify({ icon: '🙋', text: ask.group ? 'Posted, with a group chat. Real talk usually arrives within minutes.' : 'Posted. Real talk usually arrives within minutes.' })
              setAsking(null)
              setTab('mine')
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {openRoom && <RoomChat key={openRoom.id} room={openRoom} state={state} dispatch={dispatch} notify={notify} onClose={() => setRoomId(null)} />}
      </AnimatePresence>
    </div>
  )
}

function RequestCard({ r, mine, onAnswer, room, onRoom }) {
  const t = topicById[r.topic]
  const [more, setMore] = useState(false)
  const status = !mine ? null : mine.helped ? `Marked helpful 🙌 · +${TALK_POINTS.send + TALK_POINTS.opened + TALK_POINTS.helpful}` : mine.opened ? `Opened 👀 · +${TALK_POINTS.send + TALK_POINTS.opened}` : 'Sent · waiting for them to open it'
  return (
    <motion.div className="rt-card" layout>
      <div className="rt-top">
        <Who anon={r.anon} name={r.name} />
        <div className="rt-who">
          <b>{r.anon ? 'Anonymous' : r.name}, {r.age}</b>
          <span>{t.emoji} {t.label} · {timeAgo(Date.now() - r.ago)}</span>
        </div>
        <span className="rt-wants" title="The kind of honesty they asked for">{toneOf(r.tone).emoji} {toneOf(r.tone).label}</span>
      </div>
      <h4>{r.q}</h4>
      <p className={`rt-ctx ${more ? 'open' : ''}`} onClick={() => setMore(!more)}>{r.context}</p>
      <div className="rt-foot">
        <span className="muted small">💬 {r.count + (mine ? 1 : 0)} answers</span>
        {mine ? (
          <span className={`rt-status ${mine.opened ? 'ok' : ''}`}>{status}</span>
        ) : (
          <button className="btn btn-sm btn-primary" onClick={onAnswer}>Give real talk</button>
        )}
      </div>
      {mine ? (
        <div className="rt-others">
          <div className="rt-mine">
            <span className="eyebrow-sm">You said</span>
            <p>{mine.text}</p>
            {mine.tryThis && <p className="rt-try"><b>Try this:</b> {mine.tryThis}</p>}
          </div>
          {r.others.map((o) => (
            <div key={o.name} className="rt-other">
              <Avatar seed={o.name} size={28} />
              <div>
                <b>{o.name}</b>
                <p>{o.text}</p>
                {o.tryThis && <p className="rt-try"><b>Try this:</b> {o.tryThis}</p>}
                <span className="muted small">👍 {o.helpful} found this helpful</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <button className="rt-lock" onClick={onAnswer}><Icon name="lock" size={13} /> Answer to see what {r.others.length} others said</button>
      )}
      {room && (
        <button className="rt-group-btn" onClick={() => onRoom(room.id)}>
          <span>💬</span> {r.anon ? 'They' : r.name} opened a group chat <b>· {room.online} chatting now</b>
          <Icon name="arrow" size={15} />
        </button>
      )}
    </motion.div>
  )
}

function Sheet({ children, onClose }) {
  return (
    <>
      <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div className="sheet" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
        <div className="sheet-grabber" />
        <button className="icon-btn sheet-close" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
        {children}
      </motion.div>
    </>
  )
}

function AnswerSheet({ r, balance, onClose, onSend }) {
  const [tone, setTone] = useState(r.tone)
  const [text, setText] = useState('')
  const [tryThis, setTryThis] = useState('')
  const flagged = flaggedWord(text + ' ' + tryThis)
  const ok = text.trim().length >= 30 && !flagged
  const who = r.anon ? 'them' : r.name
  return (
    <Sheet onClose={onClose}>
      <div className="sheet-head">
        <Who anon={r.anon} name={r.name} size={52} />
        <div>
          <span className="eyebrow-sm">Real talk for {r.anon ? 'Anonymous' : r.name}</span>
          <h3 className="rt-sheet-q">{r.q}</h3>
        </div>
      </div>
      <p className="sheet-sub">They asked for <b>{toneOf(r.tone).emoji} {toneOf(r.tone).label.toLowerCase()}</b>. Be specific, be kind about it, and give them something they can actually do.</p>

      <div className="tone-row">
        <span className="label">Your tone</span>
        <div className="segmented">
          {TONES.map((t) => (
            <button key={t.id} className={tone === t.id ? 'on' : ''} onClick={() => setTone(t.id)}>
              {t.emoji} {t.label}
              {tone === t.id && <motion.i layoutId="rt-tone" className="seg-pill" />}
            </button>
          ))}
        </div>
      </div>

      <label className="rt-field">
        <span>The honest truth</span>
        <div className={`note ${flagged ? 'note-bad' : ''}`}>
          <textarea rows={4} value={text} onChange={(e) => setText(e.target.value.slice(0, 400))} placeholder="What do you think is really going on?" />
          <div className="note-foot">
            {flagged ? (
              <span className="note-warn"><Icon name="shield" size={14} /> Honest, not cruel. Rephrase that one.</span>
            ) : (
              <span className="muted">{text.trim().length < 30 ? `${30 - text.trim().length} more characters` : 'Looking good'}</span>
            )}
            <span className="muted">{text.length}/400</span>
          </div>
        </div>
      </label>
      <label className="rt-field">
        <span>One thing to try <em className="opt">optional, makes it more likely to be marked helpful</em></span>
        <input value={tryThis} onChange={(e) => setTryThis(e.target.value.slice(0, 140))} placeholder="e.g. Invite the same 2 people every week for a month" />
      </label>

      <button className="btn btn-primary btn-block btn-lg" disabled={!ok} onClick={() => onSend({ tone, text: text.trim(), tryThis: tryThis.trim() })}>
        <Icon name="send" size={18} /> Send real talk <span className="btn-badge">earn {TALK_POINTS.send} karma</span>
      </button>
      <p className="muted small rt-center">
        You have <b>{balance} ⚡</b> → <b>{balance + TALK_POINTS.send}</b> when you send. Then +{TALK_POINTS.opened} when {who} opens it, +{TALK_POINTS.helpful} if it helps.
      </p>
    </Sheet>
  )
}

function AskSheet({ seed, onClose, onPost }) {
  const [topic, setTopic] = useState(seed.topic)
  const [q, setQ] = useState(seed.q)
  const [context, setContext] = useState('')
  const [tone, setTone] = useState('honest')
  const [anon, setAnon] = useState(true)
  const [group, setGroup] = useState(false)
  const [allowAnon, setAllowAnon] = useState(true)
  const ok = q.trim().length >= 10
  return (
    <Sheet onClose={onClose}>
      <span className="eyebrow-sm brand">Ask for real talk</span>
      <h3 className="rt-sheet-title">What do you want an honest take on?</h3>
      <div className="rt-topics wrap">
        {TOPICS.map((t) => (
          <button key={t.id} className={`chip chip-sm ${topic === t.id ? 'on' : ''}`} onClick={() => setTopic(t.id)}>{t.emoji} {t.label}</button>
        ))}
      </div>
      <label className="rt-field">
        <span>Your question</span>
        <input value={q} onChange={(e) => setQ(e.target.value.slice(0, 100))} placeholder="e.g. Why is it so hard for me to make friends?" />
      </label>
      <label className="rt-field">
        <span>Some context <em className="opt">the more specific, the better the answers</em></span>
        <div className="note">
          <textarea rows={3} value={context} onChange={(e) => setContext(e.target.value.slice(0, 500))} placeholder="What's going on? What have you tried?" />
        </div>
      </label>
      <div className="tone-row">
        <span className="label">How honest?</span>
        <div className="segmented">
          {TONES.map((t) => (
            <button key={t.id} className={tone === t.id ? 'on' : ''} onClick={() => setTone(t.id)}>
              {t.emoji} {t.label}
              {tone === t.id && <motion.i layoutId="rt-ask-tone" className="seg-pill" />}
            </button>
          ))}
        </div>
      </div>
      <button className={`rt-toggle ${anon ? 'on' : ''}`} onClick={() => setAnon(!anon)}>
        <span className="rt-switch"><i /></span>
        <div><b>Post anonymously</b><small>{anon ? 'People see “Anonymous”, not your name or photo.' : 'People see your first name and photo.'}</small></div>
      </button>
      <button className={`rt-toggle ${group ? 'on' : ''}`} onClick={() => setGroup(!group)}>
        <span className="rt-switch"><i /></span>
        <div><b>Open a group chat for it</b><small>{group ? 'People can join and talk it through together.' : 'Off: only private answers.'}</small></div>
      </button>
      {group && (
        <button className={`rt-toggle ${allowAnon ? 'on' : ''}`} onClick={() => setAllowAnon(!allowAnon)}>
          <span className="rt-switch"><i /></span>
          <div><b>Let people chime in anonymously</b><small>{allowAnon ? 'Members choose their name or an anonymous alias.' : 'Everyone in the chat uses their first name.'}</small></div>
        </button>
      )}
      <button className="btn btn-primary btn-block btn-lg" disabled={!ok} onClick={() => onPost({ topic, q: q.trim(), context: context.trim(), tone, anon, group, allowAnon })}>
        Post my ask
      </button>
    </Sheet>
  )
}

function MyAsks({ state, dispatch, onAsk, onRoom }) {
  if (!state.asks.length) {
    return (
      <div className="rt-empty">
        <span className="rt-empty-emoji">🙋</span>
        <h4>Ask for real talk</h4>
        <p className="muted">Feel like it's hard to make friends? Not sure how you come across? Ask real people for an honest take. You can stay anonymous.</p>
        <div className="rt-ideas">
          {ASK_IDEAS.map(([t, q]) => (
            <button key={q} className="chip" onClick={() => onAsk({ topic: t, q })}>{topicById[t].emoji} {q}</button>
          ))}
        </div>
        <button className="btn btn-primary btn-block btn-lg" onClick={() => onAsk()}><Icon name="plus" size={18} /> Ask a question</button>
      </div>
    )
  }
  return (
    <>
      <button className="btn btn-primary btn-block" onClick={() => onAsk()}><Icon name="plus" size={18} /> Ask something new</button>
      {state.asks.map((k) => {
        const arrived = k.answers.filter((x) => x.arrived)
        const pending = k.answers.length - arrived.length
        return (
          <div key={k.id} className="rt-card rt-myask">
            <div className="rt-top">
              <div className="rt-who">
                <b>{topicById[k.topic].emoji} {topicById[k.topic].label}</b>
                <span>{k.anon ? 'Posted anonymously' : 'Posted with your name'} · {timeAgo(k.at)}</span>
              </div>
            </div>
            <h4>{k.q}</h4>
            {k.context && <p className="rt-ctx open">{k.context}</p>}
            {k.roomId && (
              <button className="rt-group-btn" onClick={() => onRoom(k.roomId)}>
                <span>💬</span> Your group chat <b>· {(state.roomMsgs[k.roomId] || []).length} messages</b>
                <Icon name="arrow" size={15} />
              </button>
            )}
            <div className="rt-replies">
              {arrived.map((x) => (
                <Reply key={x.id} x={x} onOpen={() => dispatch({ type: 'talk-open', askId: k.id, ansId: x.id })} onHelpful={() => dispatch({ type: 'talk-helpful', askId: k.id, ansId: x.id })} />
              ))}
              {pending > 0 && (
                <div className="rt-pending"><span className="spinner dark xs" /> {arrived.length ? 'More real talk on the way…' : 'Waiting for the first answer…'}</div>
              )}
            </div>
          </div>
        )
      })}
    </>
  )
}

function Reply({ x, onOpen, onHelpful }) {
  if (!x.opened) {
    return (
      <motion.button className="rt-sealed" onClick={onOpen} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} whileTap={{ scale: 0.98 }}>
        <Avatar seed={x.name} size={36} />
        <div><b>{x.name} sent you real talk</b><small>{toneOf(x.tone).emoji} {toneOf(x.tone).label} · tap to open</small></div>
        <span className="rt-envelope">✉️</span>
      </motion.button>
    )
  }
  return (
    <motion.div className="rt-reply" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
      <div className="rt-reply-head">
        <Avatar seed={x.name} size={30} />
        <b>{x.name}</b>
        <span className="rt-wants">{toneOf(x.tone).emoji} {toneOf(x.tone).label}</span>
      </div>
      <p>{x.text}</p>
      {x.tryThis && <p className="rt-try"><b>Try this:</b> {x.tryThis}</p>}
      <div className="rt-reply-foot">
        <span className="muted small">Opening it gave {x.name} +{TALK_POINTS.opened} karma</span>
        {x.helpful ? (
          <span className="rt-status ok">👍 Helpful</span>
        ) : (
          <button className="btn btn-sm btn-ghost" onClick={onHelpful}>👍 Helpful <small>+{TALK_POINTS.helpful} to {x.name}</small></button>
        )}
      </div>
    </motion.div>
  )
}
