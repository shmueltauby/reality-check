import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { reasonById, TIPS, TONES } from '../data'
import { isUnlocked, timeAgo } from '../store'
import { Avatar, Icon } from './ui'

const toneOf = (id) => TONES.find((t) => t.id === id)
// Locked notes never ship their real text to the DOM — only a same-length scramble.
const mask = (t) => t.replace(/[A-Za-z]/g, (c, i) => 'etaoinshrdlu'[(i * 7) % 12])

export default function Inbox({ state, dispatch, openPaywall, notify }) {
  const [tab, setTab] = useState('checks')
  const unlockedAll = state.plan === 'pass' || state.plan === 'unfiltered'
  const fresh = state.received.filter((r) => !r.seen).length

  useEffect(() => {
    const t = setTimeout(() => dispatch({ type: 'seen-all' }), 1500)
    return () => clearTimeout(t)
  }, [])

  const breakdown = useMemo(() => {
    const counts = {}
    state.received.forEach((r) => r.reasons.forEach((id) => (counts[id] = (counts[id] || 0) + 1)))
    const total = state.received.length
    return Object.entries(counts)
      .map(([id, n]) => ({ id, n, pct: Math.round((n / total) * 100) }))
      .sort((a, b) => b.n - a.n)
  }, [state.received])

  const onCardClick = (r) => {
    if (isUnlocked(state, r.id)) return
    if (state.peekCredits > 0) {
      dispatch({ type: 'reveal', id: r.id })
      notify({ icon: '👁️', text: `Revealed. ${state.peekCredits - 1} peek${state.peekCredits - 1 === 1 ? '' : 's'} left.` })
    } else openPaywall()
  }

  return (
    <div className="inbox scroll">
      <header className="page-head">
        <span className="eyebrow-sm">Your inbox</span>
        <h2>Reality Checks</h2>
        <p className="muted">
          <b className="text">{state.received.length} people</b> passed on you and told us why.
          {fresh > 0 && <span className="new-pill">{fresh} new</span>}
        </p>
      </header>

      <div className="tabs-mini">
        {[['checks', 'Checks'], ['report', 'Reality Report']].map(([id, l]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
            {l}
            {tab === id && <motion.i layoutId="mini-tab" className="seg-pill" />}
          </button>
        ))}
      </div>

      {!unlockedAll && (
        <motion.button className="unlock-banner" onClick={openPaywall} whileTap={{ scale: 0.98 }}>
          <div className="unlock-icon"><Icon name="lock" size={20} /></div>
          <div>
            <b>{state.peekCredits > 0 ? `${state.peekCredits} peeks left — tap a check` : 'Unlock what they said'}</b>
            <span>{state.peekCredits > 0 ? 'Or go all-in with Reality Pass' : 'From $1.99 · Cancel anytime'}</span>
          </div>
          <Icon name="arrow" size={18} />
        </motion.button>
      )}

      {tab === 'checks' ? (
        <div className="check-list">
          {state.received.map((r, i) => {
            const open = isUnlocked(state, r.id)
            const t = toneOf(r.tone)
            return (
              <motion.div
                key={r.id}
                className={`check ${open ? 'open' : 'locked'} ${r.fresh ? 'fresh' : ''}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.04, 0.4) }}
                onClick={() => onCardClick(r)}
              >
                <div className="check-top">
                  {open && state.plan === 'unfiltered' ? (
                    <Avatar seed={r.from} size={36} grad={['#f6d3dc', '#fbe3cc']} />
                  ) : (
                    <span className="anon">?</span>
                  )}
                  <div className="check-who">
                    <b>{open && state.plan === 'unfiltered' ? r.from : 'Someone'}</b>
                    <span>{timeAgo(r.at)} · {t.emoji} {t.label}{r.about && <em className="about">{r.about}</em>}</span>
                  </div>
                  {!open && <Icon name="lock" size={16} className="lock-i" />}
                </div>
                <div className="check-reasons">
                  {r.reasons.map((id) => (
                    <span key={id} className={`chip chip-sm ${open ? '' : 'blur'}`}>
                      {open ? `${reasonById[id].emoji} ${reasonById[id].label}` : '██████ ████'}
                    </span>
                  ))}
                </div>
                {(r.note || !open) && (
                  <p className={`check-note ${open ? '' : 'blur'}`}>
                    {open ? `“${r.note}”` : mask(r.note || 'They chose not to leave a note but the reason is right here')}
                  </p>
                )}
                {!open && <span className="check-cta">{state.peekCredits > 0 ? 'Tap to reveal' : 'Unlock to read'}</span>}
              </motion.div>
            )
          })}
        </div>
      ) : (
        <Report breakdown={breakdown} unlocked={unlockedAll} total={state.received.length} openPaywall={openPaywall} />
      )}
    </div>
  )
}

function Report({ breakdown, unlocked, total, openPaywall }) {
  const score = Math.max(38, 92 - breakdown.slice(0, 3).reduce((a, b) => a + b.pct, 0) / 4) | 0
  return (
    <div className="report">
      <div className="score-card">
        <Ring value={unlocked ? score : 0} />
        <div>
          <span className="eyebrow-sm">Profile score</span>
          <h3>{unlocked ? (score > 70 ? 'Solid — small fixes' : 'Room to grow') : 'Locked'}</h3>
          <p className="muted">Based on {total} reality checks this week.</p>
        </div>
      </div>

      <div className={`report-bars ${unlocked ? '' : 'blurred'}`}>
        <h4>Why people pass on you</h4>
        {breakdown.map((b, i) => (
          <div className="bar-row" key={b.id}>
            <div className="bar-label">
              <span>{reasonById[b.id].emoji} {reasonById[b.id].label}</span>
              <b>{b.pct}%</b>
            </div>
            <div className="bar"><motion.i initial={{ width: 0 }} animate={{ width: `${b.pct}%` }} transition={{ duration: 0.8, delay: i * 0.08 }} /></div>
          </div>
        ))}
      </div>

      <div className={`fixes ${unlocked ? '' : 'blurred'}`}>
        <h4><Icon name="sparkle" size={16} /> Your top fixes</h4>
        {breakdown.slice(0, 3).map((b, i) => (
          <div className="fix" key={b.id}>
            <span className="fix-n">{i + 1}</span>
            <div>
              <b>{reasonById[b.id].label}</b>
              <p>{TIPS[b.id]}</p>
            </div>
          </div>
        ))}
      </div>

      {!unlocked && (
        <div className="report-lock">
          <Icon name="lock" size={22} />
          <h4>Your Reality Report is ready</h4>
          <p className="muted">Get the full breakdown and personalised fixes with Reality Pass.</p>
          <button className="btn btn-primary btn-block" onClick={openPaywall}>Unlock my report</button>
        </div>
      )}
    </div>
  )
}

function Ring({ value }) {
  const r = 34
  const c = 2 * Math.PI * r
  return (
    <div className="ring">
      <svg viewBox="0 0 80 80" width="84" height="84">
        <defs>
          <linearGradient id="rg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF3D68" />
            <stop offset="1" stopColor="#FF8A3D" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r={r} stroke="rgba(60,30,40,.08)" strokeWidth="8" fill="none" />
        <motion.circle
          cx="40" cy="40" r={r} stroke="url(#rg)" strokeWidth="8" fill="none" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (value / 100) * c }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          transform="rotate(-90 40 40)"
        />
      </svg>
      <b>{value ? value : '?'}</b>
    </div>
  )
}
