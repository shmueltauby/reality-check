import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { Logo, Avatar, Icon } from './ui'
import { PLANS, REASONS, PROFILES } from '../data'

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
}

const FAQ = [
  ['Do I have to give you my Tinder / Hinge / Bumble login?', 'Never. Drop in the official data file Tinder, Hinge or Bumble gives every user and we pull your photos, profile text and real match history from it, read on your device. Or add your photos and paste your text yourself. We never ask for a password.'],
  ['Can I make a profile just on Reality Check?', 'Yes. Start fresh and we coach you as you go: bio ideas built from your interests, example answers for every prompt, and a score that updates while you type. Then real swipers test it.'],
  ['Does it actually get me more matches?', 'You get an instant profile score, then real people swipe on your profile and tell you why they\'d pass. Fix the top reasons on your real profile, re-test, and track your matches per week before and after.'],
  ['Is it only for dating?', 'No. Real Talk is for everything else: making friends, how you come across, work, style, group chats. Ask anonymously and get honest answers from real people, or answer others and earn karma when they open your advice.'],
  ['Who sees who sent a message to my link?', 'Nobody, if they sent it anonymously. Senders need a free account, which keeps out spam and bullying, but if they choose anonymous you only see "From a friend". You can still block them, without ever learning who it was.'],
  ['Is it anonymous?', 'Always. People see the reason and the note — never who wrote it (unless they\'re on Unfiltered, and even then only the profile, never your messages).'],
  ['What stops people being cruel?', 'Every note goes through a kindness filter, and you pick from structured reasons first. Honest is welcome. Mean gets blocked. Repeat offenders lose swiping rights.'],
  ['Why do I have to give a reason?', 'Because a "no" without a reason teaches nobody anything. It takes 3 seconds and you earn karma for it.'],
  ['Why is seeing my feedback paid?', 'Free to give, paid to receive. It keeps the lights on, keeps bots out, and makes sure people who unlock feedback actually want the truth.'],
]

const SCAN_DEMOS = [
  { name: 'Sam', app: 'Tinder', photos: ['./sample/1.jpg', './sample/2.jpg'], score: 42, after: 81, issues: [['critical', 'Only 2 photos'], ['critical', 'Red flag: “swipe left if…”'], ['costly', 'Photo 2 is too dark']] },
  { name: 'Jordan', app: 'Hinge', photos: ['./people/jordan-1.jpg'], score: 58, after: 86, issues: [['critical', 'Only 1 photo'], ['costly', 'Lazy answer: “Tacos”'], ['minor', 'No conversation hook']] },
  { name: 'Maya', app: 'Bumble', photos: ['./people/maya-1.jpg', './people/maya-2.jpg'], score: 71, after: 92, issues: [['costly', 'Add a full-body shot'], ['minor', 'Cliché: “good vibes only”'], ['tip', 'Your first photo does 80% of the work']] },
]
const SCAN_STEPS = ['Scanning your photos', 'Checking lighting & variety', 'Reading your bio for clichés', 'Rating your conversation hooks']
const SEV_CLASS = { critical: 'sev-3', costly: 'sev-2', minor: 'sev-1', tip: 'sev-0' }

function ScannerDemo() {
  const ref = useRef(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [k, setK] = useState(0)
  const [step, setStep] = useState(0) // 0..SCAN_STEPS.length while scanning, then results
  const demo = SCAN_DEMOS[k]
  const scanning = step < SCAN_STEPS.length
  useEffect(() => {
    if (!inView) return
    const t = setTimeout(() => {
      if (scanning) setStep(step + 1)
      else { setStep(0); setK((k + 1) % SCAN_DEMOS.length) }
    }, scanning ? 700 : 4200)
    return () => clearTimeout(t)
  }, [inView, step, k, scanning])
  const r = 44
  const c = 2 * Math.PI * r
  return (
    <div className="scanner-demo" ref={ref}>
      <div className="sd-head">
        <span className="sd-dot" />
        <b>Profile scan</b>
        <em>{demo.name} · from {demo.app}</em>
      </div>
      <div className="sd-body">
        <AnimatePresence mode="wait">
          {scanning ? (
            <motion.div key={`scan-${k}`} className="sd-scan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="scan-stack">
                {demo.photos.slice(0, 3).reverse().map((src, i, a) => (
                  <div key={src} className="scan-photo" style={{ transform: `rotate(${(i - (a.length - 1)) * -6}deg) translateX(${(i - (a.length - 1)) * -14}px)` }}>
                    <img src={src} alt="" />
                  </div>
                ))}
                <motion.div className="scan-line" animate={{ top: ['6%', '90%', '6%'] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} />
              </div>
              <ul className="scan-steps">
                {SCAN_STEPS.map((s, i) => (
                  <li key={s} className={i < step ? 'done' : i === step ? 'now' : ''}>
                    <span className="scan-tick">{i < step ? <Icon name="check" size={12} stroke={3.5} /> : i === step ? <span className="spinner dark xs" /> : null}</span>
                    {s}
                  </li>
                ))}
              </ul>
            </motion.div>
          ) : (
            <motion.div key={`res-${k}`} className="sd-result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="sd-score">
                <div className="ring big">
                  <svg viewBox="0 0 100 100" width="104" height="104">
                    <defs>
                      <linearGradient id="sdg" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#FF3D68" />
                        <stop offset="1" stopColor="#FF8A3D" />
                      </linearGradient>
                    </defs>
                    <circle cx="50" cy="50" r={r} stroke="rgba(60,30,40,.08)" strokeWidth="9" fill="none" />
                    <motion.circle cx="50" cy="50" r={r} stroke="url(#sdg)" strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray={c}
                      initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c - (demo.score / 100) * c }} transition={{ duration: 1, ease: 'easeOut' }} transform="rotate(-90 50 50)" />
                  </svg>
                  <b>{demo.score}</b>
                </div>
                <div>
                  <span className="sd-label">Profile score</span>
                  <p>Fix these 3 and {demo.name} could hit <b className="grad-text">{demo.after}</b></p>
                </div>
              </div>
              <div className="sd-issues">
                {demo.issues.map(([sev, t], i) => (
                  <motion.div key={t} className={`issue ${SEV_CLASS[sev]}`} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.18 }}>
                    <span className="sev-pill">{sev}</span>
                    <b>{t}</b>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="sd-dots">{SCAN_DEMOS.map((d, i) => <i key={d.name} className={i === k ? 'on' : ''} />)}</div>
    </div>
  )
}

export default function Landing({ onStart, onSwipe, onTalk, onLink, hasUser }) {
  const [faq, setFaq] = useState(0)
  return (
    <div className="landing">
      <div className="bg-glow" />
      <nav className="nav">
        <Logo />
        <div className="nav-links">
          <a href="#how">How it works</a>
          <a href="#scanner">Scanner</a>
          <a href="#real-talk">Real Talk</a>
          <a href="#your-link">Your link</a>
          <a href="#truth">The truth</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </div>
        <button className="btn btn-sm btn-dark" onClick={onStart}>{hasUser ? 'Open app' : 'Check my profile'}</button>
      </nav>

      <header className="hero">
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <span className="pill"><span className="dot-live" /> 12,480 reality checks given today</span>
          <h1>
            Find out why<br />
            <span className="grad-text">they swipe left.</span>
          </h1>
          <p className="hero-sub">
            Build a fresh profile here with live coaching, or port the one from Tinder, Hinge or Bumble. Real people swipe on it and tell you exactly why they'd pass. Patch it, re-test it, watch your matches climb.
          </p>
          <div className="hero-ctas">
            <button className="btn btn-primary btn-lg" onClick={onStart}>
              Check my profile — free <Icon name="arrow" size={18} />
            </button>
            <button className="btn btn-ghost btn-lg" onClick={onSwipe}>Swipe & give feedback</button>
          </div>
          <div className="hero-proof">
            <div className="stack">
              {['Maya', 'Leo', 'Ava', 'Noah', 'Zara'].map((n, i) => (
                <Avatar key={n} seed={n} grad={PROFILES[i].grad} size={34} />
              ))}
            </div>
            <span><b>4.8★</b> from people who can finally handle the truth</span>
          </div>
          <div className="works-with">
            <span>Start fresh, or port from</span>
            {['Tinder', 'Hinge', 'Bumble', 'any app'].map((a) => <em key={a}>{a}</em>)}
          </div>
        </motion.div>

        <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}>
          <div className="mock-phone">
            <div className="mock-card mock-card-back" style={{ background: `linear-gradient(160deg, ${PROFILES[1].grad[0]}, ${PROFILES[1].grad[1]})` }} />
            <div className="mock-card" style={{ background: `linear-gradient(160deg, ${PROFILES[3].grad[0]}, ${PROFILES[3].grad[1]})` }}>
              <img src="./people/jordan-1.jpg" alt="" />
              <div className="mock-card-info">
                <b>Jordan, 30</b>
                <span>Line cook → aspiring food truck owner</span>
              </div>
              <div className="mock-stamp">NOPE</div>
            </div>
            <div className="mock-sheet">
              <div className="mock-sheet-title">Why not Jordan?</div>
              <div className="mock-chips">
                <span className="chip on">📸 Photos</span>
                <span className="chip">🚩 Bio red flag</span>
                <span className="chip on">😴 Bio's too short</span>
              </div>
              <div className="mock-note">“Only one photo and it's at night. Show me the food truck!”</div>
            </div>
          </div>
          <motion.div className="float float-1" animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity }}>
            <span>🔒</span> 9 people passed on you
          </motion.div>
          <motion.div className="float float-2" animate={{ y: [0, 10, 0] }} transition={{ duration: 5, repeat: Infinity }}>
            <span>📸</span> “All group photos”
          </motion.div>
          <motion.div className="float float-3" animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity }}>
            <span>📈</span> Profile score +31
          </motion.div>
        </motion.div>
      </header>

      <div className="marquee">
        <div className="marquee-track">
          {[...REASONS, ...REASONS].map((r, i) => (
            <span key={i} className="marquee-item">{r.emoji} {r.label}</span>
          ))}
        </div>
      </div>

      <section id="how" className="section">
        <motion.div {...fade} className="section-head">
          <span className="eyebrow">How it works</span>
          <h2>More matches, with receipts.</h2>
          <p>Stop guessing why it's not working. Three steps, zero ghosting.</p>
        </motion.div>
        <div className="steps">
          {[
            ['📲', 'Build it or port it', 'Create a new profile with live coaching, or import your Tinder, Hinge or Bumble data file to pull in your profile and real match history. No logins, ever.'],
            ['🧐', 'Real people reality-check it', 'Swipers see your profile — and every left swipe has to come with a reason. Anonymous, honest, never cruel.'],
            ['📈', 'Patch it. Get more matches.', 'Fix the top reasons on your real profile, re-test the new version and track your matches before and after.'],
          ].map(([e, t, d], i) => (
            <motion.div key={t} className="step" {...fade} transition={{ ...fade.transition, delay: i * 0.08 }}>
              <span className="step-num">0{i + 1}</span>
              <span className="step-emoji">{e}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="scanner" className="section split scanner-section">
        <motion.div {...fade} className="split-copy">
          <span className="eyebrow">The profile scanner</span>
          <h2>Your profile, x-rayed in seconds.</h2>
          <p>Import your Tinder, Hinge or Bumble data, or build a fresh profile here. The scanner checks every photo, line and prompt, then tells you exactly what's costing you matches.</p>
          <ul className="checks">
            <li><Icon name="check" size={18} /> Dark, blurry and look-alike photos</li>
            <li><Icon name="check" size={18} /> Clichés, red flags and lazy prompt answers</li>
            <li><Icon name="check" size={18} /> Your real match rate from your app's data</li>
          </ul>
          <button className="btn btn-primary btn-lg" onClick={onStart}>Scan my profile — free <Icon name="arrow" size={18} /></button>
        </motion.div>
        <motion.div {...fade} transition={{ ...fade.transition, delay: 0.1 }}>
          <ScannerDemo />
        </motion.div>
      </section>

      <section id="real-talk" className="section split rt-section">
        <motion.div {...fade} className="split-copy">
          <span className="eyebrow">Real Talk</span>
          <h2>Not just dating. The truth about anything.</h2>
          <p>Hard to make friends? People say you come off cold? Stuck at work? Ask real people for an honest take, anonymously if you want. Or give one, and earn karma every time someone opens it.</p>
          <ul className="checks">
            <li><Icon name="check" size={18} /> Friends, vibe, work, style, online, life</li>
            <li><Icon name="check" size={18} /> Group chats: join one, or open one on your ask. Stay anonymous where the group allows it</li>
            <li><Icon name="check" size={18} /> +5 karma to send, +15 when they open it, +30 if it helps</li>
            <li><Icon name="check" size={18} /> Trade karma for free peeks at your dating checks</li>
          </ul>
          <button className="btn btn-primary btn-lg" onClick={onTalk}>Get real talk <Icon name="arrow" size={18} /></button>
        </motion.div>
        <motion.div {...fade} transition={{ ...fade.transition, delay: 0.1 }} className="rt-mock">
          <div className="rt-mock-ask">
            <div className="rt-top">
              <Avatar seed="Noah" size={40} />
              <div className="rt-who"><b>Noah, 28</b><span>🤝 Friends · 1h ago</span></div>
            </div>
            <h4>Why do my friendships fizzle out after a month?</h4>
            <p>We hang out 2 or 3 times, then it just stops. I'm always the one who texts first. Am I too much?</p>
          </div>
          <div className="rt-mock-answer">
            <Avatar seed="Marisol" size={30} />
            <div>
              <b>Marisol</b>
              <p>Two or three hangouts isn't a friendship yet, it's a trial run. Friendships need repetition without planning.</p>
              <p className="rt-try"><b>Try this:</b> same climbing night, same 2 people, every week for a month.</p>
            </div>
          </div>
          <motion.div className="rt-mock-toast" initial={{ opacity: 0, y: 14, scale: 0.95 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.7, type: 'spring', stiffness: 260, damping: 20 }}>
            👀 Noah opened your reality check <b>+15 karma</b>
          </motion.div>
        </motion.div>
      </section>

      <section id="your-link" className="section split link-section">
        <motion.div {...fade} className="split-copy">
          <span className="eyebrow">Your link</span>
          <h2>Ask me anything. Right on your story.</h2>
          <p>Pick a prompt card, share it to your Instagram Story, and friends answer from your link. They need an account to send, so no trolls, but they choose whether you see their name.</p>
          <ul className="checks">
            <li><Icon name="check" size={18} /> 7 prompt cards, or write your own</li>
            <li><Icon name="check" size={18} /> Friends stay anonymous if they want</li>
            <li><Icon name="check" size={18} /> Block anyone without learning who they are</li>
            <li><Icon name="check" size={18} /> Share any message back to your story</li>
          </ul>
          <button className="btn btn-primary btn-lg" onClick={onLink}>Get my link <Icon name="arrow" size={18} /></button>
        </motion.div>
        <motion.div {...fade} transition={{ ...fade.transition, delay: 0.1 }} className="link-mock">
          <div className="link-phone">
            <div className="ml-card">
              <div className="ml-card-top" style={{ background: 'linear-gradient(135deg, #7B3DFF, #FF3D9A)' }}>
                <span className="ml-avatar"><img src="./people/maya-face.jpg" alt="" /></span>
                <span className="ml-handle">@maya.designs</span>
                <h3>Be honest: what do you really think of me?</h3>
              </div>
              <div className="ml-card-body"><span className="ml-placeholder">send me anonymous messages!</span></div>
            </div>
            <div className="link-sticker">🔗 REALITYCHECK.LINK</div>
            <div className="link-arrows">↑ ↑ ↑</div>
          </div>
          <div className="link-inbox">
            {[['New message!', 'From a friend · 2m ago'], ['New message!', 'From a friend · 9m ago'], ['you\'re way funnier than you think', 'From Jordan · 1h ago']].map(([t, s], i) => (
              <motion.div key={i} className={`ml-row ${i === 2 ? 'read' : ''}`} initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.15 }}>
                <span className="ml-heart">❤️</span>
                <span className="ml-row-main"><b>{t}</b><small>{s}</small></span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <section id="truth" className="section split">
        <motion.div {...fade} className="split-copy">
          <span className="eyebrow">The paywall of truth</span>
          <h2>Somebody said something about you.</h2>
          <p>Every week, your Reality Report shows exactly why people swiped left — ranked by how often it comes up, with specific fixes.</p>
          <ul className="checks">
            <li><Icon name="check" size={18} /> Top reasons, broken down by percentage</li>
            <li><Icon name="check" size={18} /> Anonymous notes from real swipers</li>
            <li><Icon name="check" size={18} /> Profile fixes that actually move the needle</li>
          </ul>
          <button className="btn btn-primary" onClick={onStart}>Find out what they said <Icon name="arrow" size={18} /></button>
        </motion.div>
        <motion.div {...fade} className="report-mock">
          <div className="report-head">
            <span>Your Reality Report</span>
            <span className="tag-lime">This week</span>
          </div>
          {[['📸 Photos', 43], ['🗣️ Generic prompts', 27], ['🚩 Bio red flag', 18], ['📍 Distance', 12]].map(([l, p], i) => (
            <div className="bar-row" key={l}>
              <div className="bar-label"><span>{l}</span><b>{p}%</b></div>
              <div className="bar"><motion.i initial={{ width: 0 }} whileInView={{ width: `${p}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 + i * 0.1 }} /></div>
            </div>
          ))}
          <div className="blur-notes">
            <div className="blur-note"><span>“Sunglasses in all five pics, I'd like to see your eyes before…”</span></div>
            <div className="blur-note"><span>“Your prompt answer was literally ask me. I'm asking why…”</span></div>
            <div className="lock-overlay"><Icon name="lock" size={18} /> 7 more notes</div>
          </div>
        </motion.div>
      </section>

      <section className="section">
        <motion.div {...fade} className="section-head">
          <span className="eyebrow">Before / after</span>
          <h2>Same person. Better profile.</h2>
          <p>A real-world style patch: three fixes, one re-test, a lot more matches.</p>
        </motion.div>
        <div className="ba">
          <motion.div className="ba-card" {...fade}>
            <div className="ba-head"><span className="ver">v1</span><b>Score 46</b><em className="bad">2 matches / week</em></div>
            <ul>
              <li className="x">2 photos — both with sunglasses</li>
              <li className="x">“Love to travel, fluent in sarcasm”</li>
              <li className="x">Prompt answer: “ask me”</li>
              <li className="x">“No drama please”</li>
            </ul>
          </motion.div>
          <motion.div className="ba-arrow" {...fade}><Icon name="arrow" size={28} /></motion.div>
          <motion.div className="ba-card good" {...fade} transition={{ ...fade.transition, delay: 0.1 }}>
            <div className="ba-head"><span className="ver">v2</span><b>Score 84</b><em className="good">9 matches / week</em></div>
            <ul>
              <li>5 photos — clear smiling lead + a hobby shot</li>
              <li>“Got lost in Lisbon for 3 days on purpose. Japan next — tips?”</li>
              <li>A real story for “Typical Sunday”</li>
              <li>“Looking for someone easygoing who communicates”</li>
            </ul>
          </motion.div>
        </div>
      </section>

      <section className="section stats">
        {[['2.4M', 'reality checks given'], ['+68%', 'avg. match lift after fixing the top 3'], ['3 sec', 'average time to give a reason'], ['0', 'tolerance for cruelty']].map(([n, l], i) => (
          <motion.div key={l} className="stat" {...fade} transition={{ ...fade.transition, delay: i * 0.06 }}>
            <b className="grad-text">{n}</b>
            <span>{l}</span>
          </motion.div>
        ))}
      </section>

      <section className="section">
        <motion.div {...fade} className="section-head">
          <span className="eyebrow">Real talk</span>
          <h2>It hurt. Then it worked.</h2>
        </motion.div>
        <div className="quotes">
          {[
            ['Turns out 60% of people passed because of my fish photo. Deleted it. Matched 3x more. The fish was holding me back.', 'Daniel, 38', 'Daniel'],
            ['I thought I was too picky. I was actually just too far away. Changed my radius, met my girlfriend in a week.', 'Marisol, 28', 'Marisol'],
            ['The brutal-mode notes are the best $15 I spend every month. Cheaper than therapy and twice as honest.', 'Chris, 26', 'Chris'],
          ].map(([q, n, s], i) => (
            <motion.figure key={n} className="quote" {...fade} transition={{ ...fade.transition, delay: i * 0.08 }}>
              <blockquote>“{q}”</blockquote>
              <figcaption><Avatar seed={s} grad={PROFILES[i + 4].grad} size={36} /> {n}</figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      <section id="pricing" className="section">
        <motion.div {...fade} className="section-head">
          <span className="eyebrow">Pricing</span>
          <h2>Free to swipe. Pay for the truth.</h2>
          <p>Giving reality checks is always free. Seeing yours is where it gets interesting.</p>
        </motion.div>
        <div className="pricing">
          {PLANS.map((p, i) => (
            <motion.div key={p.id} className={`price-card ${p.popular ? 'popular' : ''}`} {...fade} transition={{ ...fade.transition, delay: i * 0.08 }}>
              {p.popular && <span className="popular-tag">Most popular</span>}
              <h3>{p.name}</h3>
              <p className="price-blurb">{p.blurb}</p>
              <div className="price"><b>{p.price}</b><span>{p.per}</span></div>
              <ul>
                {p.features.map((f) => <li key={f}><Icon name="check" size={16} /> {f}</li>)}
              </ul>
              <button className={`btn ${p.popular ? 'btn-primary' : 'btn-ghost'} btn-block`} onClick={onStart}>Get {p.name}</button>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="faq" className="section faq">
        <motion.div {...fade} className="section-head">
          <span className="eyebrow">FAQ</span>
          <h2>Questions, honestly answered.</h2>
        </motion.div>
        <div className="faq-list">
          {FAQ.map(([q, a], i) => (
            <div key={q} className={`faq-item ${faq === i ? 'open' : ''}`} onClick={() => setFaq(faq === i ? -1 : i)}>
              <div className="faq-q">{q}<span>{faq === i ? '–' : '+'}</span></div>
              <motion.div className="faq-a" initial={false} animate={{ height: faq === i ? 'auto' : 0, opacity: faq === i ? 1 : 0 }}>
                <p>{a}</p>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      <section className="section cta-final">
        <motion.div {...fade} className="cta-box">
          <h2>Ready for your reality check?</h2>
          <p>Your next match is one honest fix away.</p>
          <button className="btn btn-light btn-lg" onClick={onStart}>Check my profile — it's free <Icon name="arrow" size={18} /></button>
        </motion.div>
      </section>

      <footer className="footer">
        <Logo size="sm" />
        <span>© {new Date().getFullYear()} Reality Check. Honest, not cruel. Demo app — all people shown are AI-generated and fictional. Not affiliated with Tinder, Hinge or Bumble.</span>
      </footer>
    </div>
  )
}
