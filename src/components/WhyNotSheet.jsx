import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { REASONS, TONES, BLOCKLIST } from '../data'
import { Avatar, Icon } from './ui'

const PLACEHOLDERS = {
  gentle: 'Say it kindly — e.g. "You seem lovely, we just want different things."',
  honest: 'Be specific — e.g. "Couldn\'t tell which one was you in the photos."',
  brutal: 'Spicy but fair — e.g. "Three fish photos. We get it."',
}

export default function WhyNotSheet({ profile, onSubmit, onUndo }) {
  const [reasons, setReasons] = useState([])
  const [tone, setTone] = useState('honest')
  const [note, setNote] = useState('')
  const [shake, setShake] = useState(0)

  const flagged = useMemo(() => {
    const n = note.toLowerCase()
    return BLOCKLIST.find((w) => new RegExp(`\\b${w}`).test(n))
  }, [note])

  const toggle = (id) =>
    setReasons((rs) => (rs.includes(id) ? rs.filter((r) => r !== id) : rs.length >= 3 ? rs : [...rs, id]))

  const submit = () => {
    if (!reasons.length || flagged) {
      setShake((s) => s + 1)
      return
    }
    onSubmit({ reasons, tone, note: note.trim() })
  }

  const gain = 10 + (note.trim().length >= 12 ? 10 : 0) + (reasons.length > 1 ? 5 : 0)

  return (
    <>
      <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div
        className="sheet"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      >
        <div className="sheet-grabber" />
        <div className="sheet-head">
          <Avatar seed={profile.name} grad={profile.grad} size={52} />
          <div>
            <span className="eyebrow-sm">Reality check required</span>
            <h3>Why not {profile.name}?</h3>
          </div>
        </div>
        <p className="sheet-sub">No ghosting here. Pick up to 3 reasons — it's anonymous and helps {profile.name} level up.</p>

        <motion.div className="reason-grid" key={shake} animate={shake ? { x: [0, -8, 8, -6, 6, 0] } : {}} transition={{ duration: 0.35 }}>
          {REASONS.map((r) => {
            const on = reasons.includes(r.id)
            return (
              <motion.button key={r.id} whileTap={{ scale: 0.94 }} className={`chip chip-lg ${on ? 'on' : ''}`} onClick={() => toggle(r.id)}>
                <span>{r.emoji}</span> {r.label}
              </motion.button>
            )
          })}
        </motion.div>

        <div className="tone-row">
          <span className="label">Honesty level</span>
          <div className="segmented">
            {TONES.map((t) => (
              <button key={t.id} className={tone === t.id ? 'on' : ''} onClick={() => setTone(t.id)}>
                {t.emoji} {t.label}
                {tone === t.id && <motion.i layoutId="tone-pill" className="seg-pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              </button>
            ))}
          </div>
        </div>

        <div className={`note ${flagged ? 'note-bad' : ''}`}>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 140))}
            placeholder={PLACEHOLDERS[tone]}
            rows={2}
          />
          <div className="note-foot">
            <AnimatePresence mode="wait">
              {flagged ? (
                <motion.span key="bad" className="note-warn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Icon name="shield" size={14} /> Honest, not cruel. Rephrase that one.
                </motion.span>
              ) : (
                <motion.span key="ok" className="muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  Optional · notes earn +10 karma
                </motion.span>
              )}
            </AnimatePresence>
            <span className={note.length > 120 ? 'warn' : 'muted'}>{note.length}/140</span>
          </div>
        </div>

        <button className="btn btn-primary btn-block btn-lg" disabled={!reasons.length || !!flagged} onClick={submit}>
          <Icon name="send" size={18} /> Send reality check <span className="btn-badge">+{gain} ⚡</span>
        </button>
        <button className="btn btn-text btn-block" onClick={onUndo}>
          <Icon name="undo" size={16} /> Wait, I changed my mind
        </button>
      </motion.div>
    </>
  )
}
