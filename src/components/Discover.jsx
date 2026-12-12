import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useTransform, animate } from 'framer-motion'
import confetti from 'canvas-confetti'
import { PROFILES, photosFor } from '../data'
import { Avatar, Icon, Logo } from './ui'
import WhyNotSheet from './WhyNotSheet'

export const filterProfiles = (showMe) =>
  PROFILES.filter((p) => showMe === 'all' || p.gender === showMe || p.gender === 'x')

export default function Discover({ state, dispatch, notify, go }) {
  const deck = useMemo(() => filterProfiles(state.user?.showMe || 'all'), [state.user?.showMe])
  const [cmd, setCmd] = useState(null)
  const [passing, setPassing] = useState(null)
  const [match, setMatch] = useState(null)
  const [karmaPop, setKarmaPop] = useState(null)
  const actions = useRef(0)

  const visible = deck.slice(state.index, state.index + 3)
  const top = visible[0]

  const bumpActivity = () => {
    actions.current += 1
    if (actions.current % 4 === 0) {
      setTimeout(() => {
        dispatch({ type: 'incoming' })
        notify({ icon: '👀', text: 'Someone just gave you a reality check. Tap to see.', to: 'checks', ms: 3500 })
      }, 900)
    }
  }

  const onDone = (dir, p) => {
    setCmd(null)
    if (dir === 'left') {
      dispatch({ type: 'pass-start' })
      setPassing(p)
    } else {
      const isMatch = Math.random() < (dir === 'up' ? 0.85 : 0.45)
      dispatch({ type: 'like', id: p.id, match: isMatch })
      if (isMatch) {
        setTimeout(() => {
          setMatch(p)
          fireConfetti()
        }, 150)
      } else if (dir === 'up') {
        notify({ icon: '⭐', text: `Super like sent to ${p.name}.` })
      }
      bumpActivity()
    }
  }

  useEffect(() => {
    const onKey = (e) => {
      if (passing || match || !top || ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return
      if (e.key === 'ArrowLeft') setCmd({ dir: 'left', k: Date.now() })
      if (e.key === 'ArrowRight') setCmd({ dir: 'right', k: Date.now() })
      if (e.key === 'ArrowUp') setCmd({ dir: 'up', k: Date.now() })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [passing, match, top])

  return (
    <div className="discover">
      <header className="app-header">
        <Logo size="sm" />
        <div className="header-chips">
          <span className="chip-stat" title="Honesty streak"><Icon name="flame" size={15} fill="currentColor" stroke={0} /> {state.streak}</span>
          <span className="chip-stat karma" title="Karma">⚡ {state.karma}</span>
        </div>
      </header>

      <div className="deck">
        {top ? (
          [...visible].reverse().map((p) => {
            const depth = visible.indexOf(p)
            return <Card key={p.id} p={p} depth={depth} isTop={depth === 0} cmd={depth === 0 ? cmd : null} onDone={onDone} />
          })
        ) : (
          <EmptyDeck state={state} dispatch={dispatch} go={go} />
        )}

        <AnimatePresence>
          {karmaPop && (
            <motion.div
              key={karmaPop.k}
              className="karma-pop"
              initial={{ opacity: 0, y: 20, scale: 0.8 }}
              animate={{ opacity: 1, y: -10, scale: 1 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            >
              +{karmaPop.n} karma {karmaPop.n >= 20 && <small>thoughtful!</small>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {top && (
        <div className="actions">
          <button className="act act-nope" onClick={() => setCmd({ dir: 'left', k: Date.now() })} aria-label="Pass">
            <Icon name="x" size={30} stroke={3} />
          </button>
          <button className="act act-super" onClick={() => setCmd({ dir: 'up', k: Date.now() })} aria-label="Super like">
            <Icon name="star" size={22} fill="currentColor" stroke={1.5} />
          </button>
          <button className="act act-like" onClick={() => setCmd({ dir: 'right', k: Date.now() })} aria-label="Like">
            <Icon name="heart" size={30} fill="currentColor" stroke={1.5} />
          </button>
        </div>
      )}

      <AnimatePresence>
        {passing && (
          <WhyNotSheet
            profile={passing}
            onUndo={() => {
              dispatch({ type: 'pass-undo' })
              setPassing(null)
            }}
            onSubmit={(entry) => {
              const gain = 10 + (entry.note.trim().length >= 12 ? 10 : 0) + (entry.reasons.length > 1 ? 5 : 0)
              dispatch({ type: 'pass-submit', entry: { ...entry, profileId: passing.id, at: Date.now() } })
              setPassing(null)
              setKarmaPop({ n: gain, k: Date.now() })
              setTimeout(() => setKarmaPop(null), 1400)
              bumpActivity()
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {match && (
          <MatchOverlay
            p={match}
            me={state.user}
            myPhoto={state.mine?.photos?.[0]?.src}
            onClose={() => setMatch(null)}
            onChat={() => {
              setMatch(null)
              go('matches')
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function Card({ p, depth, isTop, cmd, onDone }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotate = useTransform(x, [-300, 300], [-16, 16])
  const likeO = useTransform(x, [30, 120], [0, 1])
  const nopeO = useTransform(x, [-120, -30], [1, 0])
  const superO = useTransform(y, [-120, -30], [1, 0])
  const [photo, setPhoto] = useState(0)
  const flying = useRef(false)
  const usedCmd = useRef(cmd)
  const pics = photosFor(p)
  // Interleave like a real profile: photo, prompt, photo, prompt...
  const deck = []
  const proms = [{ q: p.prompts[0][0], a: p.prompts[0][1] }, { q: p.prompts[1]?.[0] || 'About me', a: p.prompts[1]?.[1] || p.bio, tags: true }]
  for (let i = 0; i < Math.max(pics.length, proms.length); i++) {
    if (pics[i]) deck.push({ kind: 'photo', ...pics[i] })
    if (proms[i]) deck.push({ kind: 'prompt', ...proms[i] })
  }
  const slides = deck.length

  const fly = async (dir) => {
    if (flying.current) return
    flying.current = true
    const w = Math.max(window.innerWidth, 600)
    if (dir === 'up') await animate(y, -1000, { duration: 0.4, ease: [0.4, 0, 1, 1] })
    else await animate(x, dir === 'left' ? -w : w, { duration: 0.38, ease: [0.4, 0, 1, 1] })
    onDone(dir, p)
  }

  useEffect(() => {
    if (!isTop || !cmd || cmd === usedCmd.current) return
    usedCmd.current = cmd
    fly(cmd.dir)
  }, [cmd, isTop])

  useEffect(() => {
    if (!isTop) return
    const onKey = (e) => {
      if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'BUTTON'].includes(e.target.tagName)) {
        e.preventDefault()
        setPhoto((n) => (n + 1) % slides)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isTop])

  const bg = `linear-gradient(165deg, ${p.grad[0]}, ${p.grad[1]})`

  return (
    <motion.div
      className="card-wrap"
      initial={false}
      animate={{ scale: 1 - depth * 0.05, y: depth * -12, opacity: depth > 1 ? 0.6 : 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      style={{ zIndex: 10 - depth }}
    >
      <motion.div
        className="card"
        style={{ x, y, rotate, background: bg }}
        drag={isTop}
        dragMomentum={false}
        onDragEnd={(_, info) => {
          if (info.offset.x > 110 || info.velocity.x > 650) fly('right')
          else if (info.offset.x < -110 || info.velocity.x < -650) fly('left')
          else if (info.offset.y < -140 || info.velocity.y < -800) fly('up')
          else {
            animate(x, 0, { type: 'spring', stiffness: 400, damping: 30 })
            animate(y, 0, { type: 'spring', stiffness: 400, damping: 30 })
          }
        }}
        onTap={(e) => {
          if (!isTop) return
          const r = e.target.closest('.card').getBoundingClientRect()
          const clientX = e.clientX ?? e.changedTouches?.[0]?.clientX
          setPhoto((n) => (clientX - r.left > r.width / 2 ? Math.min(slides - 1, n + 1) : Math.max(0, n - 1)))
        }}
        whileTap={isTop ? { cursor: 'grabbing' } : undefined}
      >
        <span className="card-src">from {p.source}</span>
        <div className="card-bars">
          {Array.from({ length: slides }).map((_, i) => <i key={i} className={i === photo ? 'on' : ''} />)}
        </div>

        <motion.div className="stamp stamp-like" style={{ opacity: likeO }}>LIKE</motion.div>
        <motion.div className="stamp stamp-nope" style={{ opacity: nopeO }}>NOPE</motion.div>
        <motion.div className="stamp stamp-super" style={{ opacity: superO }}>SUPER</motion.div>

        <div className="card-slide">
          {(() => {
            const cur = deck[photo]
            // Prompt slides sit on a blurred copy of the most recent photo.
            const bgPic = cur.kind === 'photo' ? cur : [...deck.slice(0, photo)].reverse().find((d) => d.kind === 'photo') || pics[0]
            return (
              <>
                {(cur.kind === 'prompt' || bgPic.square) && (
                  <img className="card-photo card-photo-blur" src={bgPic.src} alt="" draggable={false} />
                )}
                {cur.kind === 'photo' && (
                  <img className={`card-photo ${cur.square ? 'card-photo-fit' : ''}`} src={cur.src} alt={p.name} draggable={false} />
                )}
                {cur.kind === 'prompt' && (
                  <div className="card-prompt">
                    <span>{cur.q}</span>
                    <p>{cur.a}</p>
                    {cur.tags && <div className="card-tags">{p.tags.map((t) => <em key={t}>{t}</em>)}</div>}
                  </div>
                )}
              </>
            )
          })()}
        </div>

        <div className="card-info">
          <h3>{p.name} <span>{p.age}</span></h3>
          <div className="card-meta">
            <span><Icon name="bag" size={14} /> {p.job}</span>
            <span><Icon name="pin" size={14} /> {p.km} km away</span>
          </div>
          {photo === 0 && <p className="card-bio">{p.bio}</p>}
        </div>
      </motion.div>
    </motion.div>
  )
}

function EmptyDeck({ state, dispatch, go }) {
  return (
    <motion.div className="empty" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
      <div className="empty-emoji">🌱</div>
      <h3>You've seen everyone nearby.</h3>
      <p className="muted">Maybe touch some grass. Or check what people are saying about you.</p>
      <div className="empty-stats">
        <div><b>{state.liked.length}</b><span>liked</span></div>
        <div><b>{state.given.length}</b><span>checks given</span></div>
        <div><b>{state.matches.length}</b><span>matches</span></div>
      </div>
      <button className="btn btn-primary btn-block" onClick={() => go('checks')}>See my reality checks</button>
      <button className="btn btn-ghost btn-block" onClick={() => dispatch({ type: 'reset-deck' })}>Start over</button>
    </motion.div>
  )
}

function MatchOverlay({ p, me, myPhoto, onClose, onChat }) {
  return (
    <motion.div className="match" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.h2 initial={{ scale: 0.6, rotate: -6, opacity: 0 }} animate={{ scale: 1, rotate: -4, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}>
        It's a <span className="grad-text">match!</span>
      </motion.h2>
      <p>You and {p.name} passed each other's reality check.</p>
      <div className="match-avatars">
        <motion.div initial={{ x: -80, rotate: -20, opacity: 0 }} animate={{ x: 12, rotate: -8, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}>
          <Avatar self src={myPhoto} seed={me?.name || 'you'} grad={['#FF3D68', '#FF8A3D']} size={120} ring />
        </motion.div>
        <motion.div initial={{ x: 80, rotate: 20, opacity: 0 }} animate={{ x: -12, rotate: 8, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.25 }}>
          <Avatar seed={p.name} grad={p.grad} size={120} ring />
        </motion.div>
      </div>
      <button className="btn btn-primary btn-block btn-lg" onClick={onChat}><Icon name="chat" size={18} /> Send a message</button>
      <button className="btn btn-ghost btn-block" onClick={onClose}>Keep swiping</button>
    </motion.div>
  )
}

function fireConfetti() {
  const colors = ['#FF3D68', '#FF8A3D', '#C6FF3D', '#ffffff']
  confetti({ particleCount: 90, spread: 80, origin: { y: 0.45 }, colors, zIndex: 9999 })
  setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0.2, y: 0.6 }, colors, zIndex: 9999 }), 200)
  setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 0.8, y: 0.6 }, colors, zIndex: 9999 }), 300)
}
