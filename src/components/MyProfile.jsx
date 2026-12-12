import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SOURCES, PROMPT_QUESTIONS, analyzeProfile, readPhoto } from '../analyze'
import { Icon } from './ui'

const srcLabel = (id) => SOURCES.find((s) => s.id === id)?.label || 'your app'

export default function MyProfile({ state, dispatch, notify, go, openPaywall }) {
  const [editing, setEditing] = useState(!state.mine)
  const [analyzing, setAnalyzing] = useState(null)

  if (analyzing) {
    return (
      <Analyzing
        profile={analyzing}
        onDone={() => {
          dispatch({ type: 'profile-save', profile: analyzing })
          setAnalyzing(null)
          setEditing(false)
        }}
      />
    )
  }
  if (editing || !state.mine) {
    return (
      <ImportWizard
        initial={state.mine}
        onCancel={state.mine ? () => setEditing(false) : null}
        onSubmit={(p) => setAnalyzing(p)}
      />
    )
  }
  return <Report state={state} dispatch={dispatch} notify={notify} go={go} onPatch={() => setEditing(true)} openPaywall={openPaywall} />
}

/* ---------------------------------------------------------------- Import wizard */

const SAMPLE = {
  source: 'hinge',
  photoUrls: ['./sample/1.jpg', './sample/2.jpg'],
  bio: 'Love to travel, fluent in sarcasm and looking for my partner in crime. No drama please 🙏',
  prompts: [
    { q: 'My simple pleasures', a: 'Coffee' },
    { q: 'The way to win me over is', a: 'Ask me' },
    { q: 'Typical Sunday', a: '' },
  ],
}

function ImportWizard({ initial, onSubmit, onCancel }) {
  const [step, setStep] = useState(initial ? 1 : 0)
  const [source, setSource] = useState(initial?.source || null)
  const [photos, setPhotos] = useState(initial?.photos || [])
  const [bio, setBio] = useState(initial?.bio || '')
  const [prompts, setPrompts] = useState(initial?.prompts || [])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const fileRef = useRef(null)
  const scroller = useRef(null)
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }) }, [step])

  const pickSource = (id) => {
    setSource(id)
    if (!initial) {
      const n = SOURCES.find((s) => s.id === id).prompts
      setPrompts(PROMPT_QUESTIONS.slice(0, n).map((q) => ({ q, a: '' })))
    }
    setStep(1)
  }

  const addFiles = async (files) => {
    setErr('')
    const list = [...files].filter((f) => f.type.startsWith('image/')).slice(0, 6 - photos.length)
    if (!list.length) return
    setBusy(true)
    try {
      const read = await Promise.all(list.map(readPhoto))
      setPhotos((p) => [...p, ...read].slice(0, 6))
    } catch (e) {
      setErr(e.message)
    }
    setBusy(false)
  }

  const useSample = async () => {
    setBusy(true)
    const read = await Promise.all(SAMPLE.photoUrls.map((u) => fetch(u).then((r) => r.blob()).then(readPhoto)))
    setSource(SAMPLE.source)
    setPhotos(read)
    setBio(SAMPLE.bio)
    setPrompts(SAMPLE.prompts)
    setBusy(false)
    setStep(2)
  }

  const label = srcLabel(source)

  return (
    <div className="mine scroll" ref={scroller}>
      <div className="wiz-top">
        {(step > 0 || onCancel) && (
          <button className="icon-btn" onClick={() => (step > (initial ? 1 : 0) ? setStep(step - 1) : onCancel?.())} aria-label="Back">
            <Icon name="back" size={20} />
          </button>
        )}
        <div className="wiz-dots">{[0, 1, 2].map((i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
          {step === 0 && (
            <>
              <span className="eyebrow-sm brand">Get more matches</span>
              <h2 className="wiz-title">Where's your dating profile?</h2>
              <p className="muted">Bring the profile you already use. We'll show you exactly what's costing you matches.</p>
              <div className="source-grid">
                {SOURCES.map((s) => (
                  <motion.button key={s.id} whileTap={{ scale: 0.97 }} className={`source ${source === s.id ? 'on' : ''}`} onClick={() => pickSource(s.id)}>
                    <span className={`source-mark src-${s.id}`}>{s.label[0]}</span>
                    <b>{s.label}</b>
                    <Icon name="arrow" size={16} />
                  </motion.button>
                ))}
              </div>
              <div className="privacy">
                <Icon name="shield" size={18} />
                <span>We <b>never</b> ask for your dating app login. You add your photos and text yourself — they stay on this device in the demo.</span>
              </div>
              <button className="btn btn-text btn-block" onClick={useSample} disabled={busy}>
                {busy ? <span className="spinner dark" /> : 'No profile handy? Try a sample one'}
              </button>
            </>
          )}

          {step === 1 && (
            <>
              <span className="eyebrow-sm brand">{label} · Step 1 of 2</span>
              <h2 className="wiz-title">Add your photos</h2>
              <p className="muted">Same order as on {label}. Screenshots work too.</p>
              <div className="photo-grid">
                {Array.from({ length: 6 }).map((_, i) => {
                  const ph = photos[i]
                  return ph ? (
                    <motion.div key={ph.src.slice(-24) + i} className="ph" layout initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                      <img src={ph.src} alt="" />
                      {i === 0 && <span className="ph-main">Main</span>}
                      <button className="ph-x" onClick={() => setPhotos(photos.filter((_, j) => j !== i))} aria-label="Remove photo"><Icon name="close" size={12} stroke={3} /></button>
                    </motion.div>
                  ) : (
                    <button key={'e' + i} className={`ph ph-empty ${i === photos.length ? 'next' : ''}`} onClick={() => fileRef.current?.click()} disabled={busy}>
                      {busy && i === photos.length ? <span className="spinner dark" /> : <Icon name="plus" size={22} />}
                    </button>
                  )
                })}
              </div>
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = '' }} />
              {err && <p className="err">{err}</p>}
              <p className="hint"><Icon name="info" size={14} /> Tip: 4–6 photos get about 2× more likes than 1–3.</p>
              <button className="btn btn-primary btn-block btn-lg" onClick={() => setStep(2)} disabled={!photos.length || busy}>
                Continue
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <span className="eyebrow-sm brand">{label} · Step 2 of 2</span>
              <h2 className="wiz-title">Paste your words</h2>
              <p className="muted">Copy your bio and prompt answers exactly as they are — typos and all.</p>
              <label className="field">
                <span>Bio {source === 'hinge' && <em className="opt">(optional on Hinge)</em>}</span>
                <textarea className="ta" rows={4} value={bio} maxLength={500} onChange={(e) => setBio(e.target.value)} placeholder="Paste your bio…" />
                <small className="count">{bio.length}/500</small>
              </label>
              {prompts.map((pr, i) => (
                <div className="prompt-edit" key={i}>
                  <div className="prompt-edit-head">
                    <select value={pr.q} onChange={(e) => setPrompts(prompts.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))}>
                      {PROMPT_QUESTIONS.map((q) => <option key={q}>{q}</option>)}
                    </select>
                    <button className="ph-x static" onClick={() => setPrompts(prompts.filter((_, j) => j !== i))} aria-label="Remove prompt"><Icon name="close" size={12} stroke={3} /></button>
                  </div>
                  <textarea className="ta" rows={2} value={pr.a} maxLength={150} onChange={(e) => setPrompts(prompts.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)))} placeholder="Your answer…" />
                </div>
              ))}
              {prompts.length < 3 && (
                <button className="btn btn-ghost btn-block btn-sm add-prompt" onClick={() => setPrompts([...prompts, { q: PROMPT_QUESTIONS[prompts.length + 3], a: '' }])}>
                  <Icon name="plus" size={16} /> Add a prompt
                </button>
              )}
              <button
                className="btn btn-primary btn-block btn-lg"
                disabled={!photos.length}
                onClick={() => onSubmit({ source, photos, bio: bio.trim(), prompts })}
              >
                <Icon name="sparkle" size={18} /> Run my reality check
              </button>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ---------------------------------------------------------------- Analyzing */

const STEPS = ['Scanning your photos', 'Checking lighting & variety', 'Reading your bio for clichés', 'Rating your conversation hooks', 'Comparing with 2.4M reality checks']

function Analyzing({ profile, onDone }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (i >= STEPS.length) {
      const t = setTimeout(onDone, 450)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setI(i + 1), 520)
    return () => clearTimeout(t)
  }, [i])
  return (
    <div className="analyzing">
      <div className="scan-stack">
        {profile.photos.slice(0, 3).reverse().map((ph, k, arr) => (
          <div key={k} className="scan-photo" style={{ transform: `rotate(${(k - (arr.length - 1)) * -6}deg) translateX(${(k - (arr.length - 1)) * -14}px)` }}>
            <img src={ph.src} alt="" />
          </div>
        ))}
        <motion.div className="scan-line" animate={{ top: ['6%', '90%', '6%'] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} />
      </div>
      <h3>Running your reality check…</h3>
      <ul className="scan-steps">
        {STEPS.map((s, k) => (
          <li key={s} className={k < i ? 'done' : k === i ? 'now' : ''}>
            <span className="scan-tick">{k < i ? <Icon name="check" size={12} stroke={3.5} /> : k === i ? <span className="spinner dark xs" /> : null}</span>
            {s}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------------------------------------------------------------- Report */

const grade = (s) => (s >= 85 ? ['Elite', 'good'] : s >= 70 ? ['Strong', 'good'] : s >= 50 ? ['Getting there', 'mid'] : ['Needs work', 'bad'])
const SEV = ['tip', 'minor', 'costly', 'critical']

function Report({ state, dispatch, notify, go, onPatch }) {
  const p = state.mine
  const r = useMemo(() => analyzeProfile(p), [p])
  const [g, tone] = grade(r.score)
  const first = state.history[0]?.score
  const delta = state.history.length > 1 ? r.score - first : 0
  const sent = state.feedbackFor.includes(p.version)
  const myChecks = state.received.filter((c) => c.about?.endsWith(`v${p.version}`)).length
  const label = srcLabel(p.source)
  const t = state.tracker
  const lift = t.before > 0 && t.after !== '' ? Math.round(((t.after - t.before) / t.before) * 100) : null

  return (
    <div className="mine scroll">
      <header className="mine-head">
        <div>
          <span className="eyebrow-sm">Your {label} profile</span>
          <h2>Profile report <span className="ver">v{p.version}</span></h2>
        </div>
        <button className="btn btn-sm btn-dark" onClick={onPatch}><Icon name="edit" size={14} /> Patch it</button>
      </header>

      <div className="strip">
        {p.photos.map((ph, i) => (
          <div key={i} className="strip-ph">
            <img src={ph.src} alt="" />
            {ph.brightness < 70 && <span className="strip-flag">Dark</span>}
          </div>
        ))}
      </div>

      <div className="score-hero">
        <BigRing value={r.score} />
        <div>
          <span className={`grade grade-${tone}`}>{g}</span>
          {delta !== 0 && <span className={`delta ${delta > 0 ? 'up' : 'down'}`}>{delta > 0 ? '▲' : '▼'} {Math.abs(delta)} since v1</span>}
          <p>Fix the top 3 and you could get up to <b className="grad-text">+{r.potential}% more matches</b> on {label}.</p>
        </div>
      </div>

      {state.history.length > 1 && (
        <div className="versions">
          {state.history.map((h, i) => (
            <div key={h.version} className={`ver-pt ${i === state.history.length - 1 ? 'cur' : ''}`}>
              <b>{h.score}</b>
              <span>v{h.version}</span>
            </div>
          ))}
        </div>
      )}

      <div className="parts">
        {r.parts.map((pt, i) => (
          <div className="part" key={pt.id}>
            <div className="bar-label"><span>{pt.label}</span><b>{pt.score}/{pt.max}</b></div>
            <div className="bar"><motion.i initial={{ width: 0 }} animate={{ width: `${(pt.score / pt.max) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.08 }} /></div>
          </div>
        ))}
      </div>

      <h4 className="list-title">What's costing you matches</h4>
      <div className="issues">
        {r.issues.slice(0, 8).map((it, i) => (
          <motion.div key={it.title} className={`issue sev-${it.sev}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}>
            <span className="sev-pill">{SEV[it.sev]}</span>
            <b>{it.title}</b>
            <p>{it.fix}</p>
          </motion.div>
        ))}
        {r.issues.length === 0 && <p className="muted small">Nothing major. Now let real people confirm it.</p>}
      </div>

      {r.wins.length > 0 && (
        <div className="wins">
          {r.wins.map((w) => <span key={w}><Icon name="check" size={14} stroke={3} /> {w}</span>)}
        </div>
      )}

      <div className="feedback-cta">
        <div className="fc-icon">👀</div>
        <div>
          <b>{sent ? `v${p.version} is out with real swipers` : 'Now get the human truth'}</b>
          <p>{sent ? `${myChecks} reality checks in so far. More arrive as people swipe.` : `Send v${p.version} to 25 real swipers. Every pass comes with a reason. Your first check is free.`}</p>
        </div>
        {sent ? (
          <button className="btn btn-primary btn-block" onClick={() => go('checks')}>See what they said</button>
        ) : (
          <button
            className="btn btn-primary btn-block"
            onClick={() => {
              dispatch({ type: 'feedback-request' })
              notify({ icon: '📬', text: 'Sent! First reality checks are already coming in.', to: 'checks', ms: 3500 })
            }}
          >
            Get real feedback
          </button>
        )}
      </div>

      <div className="tracker">
        <h4><Icon name="trend" size={16} /> Match tracker</h4>
        <p className="muted small">Matches per week on {label} — before and after your fixes.</p>
        <div className="tracker-row">
          <label><span>Before</span><input inputMode="numeric" value={t.before} onChange={(e) => dispatch({ type: 'tracker', tracker: { before: e.target.value.replace(/\D/g, '').slice(0, 3) } })} placeholder="e.g. 2" /></label>
          <Icon name="arrow" size={18} />
          <label><span>After</span><input inputMode="numeric" value={t.after} onChange={(e) => dispatch({ type: 'tracker', tracker: { after: e.target.value.replace(/\D/g, '').slice(0, 3) } })} placeholder="e.g. 7" /></label>
          {lift !== null && <span className={`lift ${lift >= 0 ? 'up' : 'down'}`}>{lift >= 0 ? '+' : ''}{lift}%</span>}
        </div>
      </div>
    </div>
  )
}

function BigRing({ value }) {
  const r = 44
  const c = 2 * Math.PI * r
  return (
    <div className="ring big">
      <svg viewBox="0 0 100 100" width="108" height="108">
        <defs>
          <linearGradient id="rg2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF3D68" />
            <stop offset="1" stopColor="#FF8A3D" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} stroke="rgba(60,30,40,.08)" strokeWidth="9" fill="none" />
        <motion.circle cx="50" cy="50" r={r} stroke="url(#rg2)" strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray={c}
          initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c - (value / 100) * c }} transition={{ duration: 1.2, ease: 'easeOut' }} transform="rotate(-90 50 50)" />
      </svg>
      <b>{value}</b>
    </div>
  )
}
