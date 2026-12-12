import { useState } from 'react'
import { motion } from 'framer-motion'
import { Logo, Avatar, Icon } from './ui'
import { PLANS, REASONS, PROFILES } from '../data'

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
}

const FAQ = [
  ['Do I have to give you my Tinder / Hinge / Bumble login?', 'Never. For Tinder, drop in the official data file Tinder gives every user ("Download My Data") and we pull your photos, bio and real swipe & match history from it, read on your device. For other apps, add your photos and paste your text. We never ask for a password.'],
  ['Can I make a profile just on Reality Check?', 'Yes. Start fresh and we coach you as you go: bio ideas built from your interests, example answers for every prompt, and a score that updates while you type. Then real swipers test it.'],
  ['Does it actually get me more matches?', 'You get an instant profile score, then real people swipe on your profile and tell you why they\'d pass. Fix the top reasons on your real profile, re-test, and track your matches per week before and after.'],
  ['Is it anonymous?', 'Always. People see the reason and the note — never who wrote it (unless they\'re on Unfiltered, and even then only the profile, never your messages).'],
  ['What stops people being cruel?', 'Every note goes through a kindness filter, and you pick from structured reasons first. Honest is welcome. Mean gets blocked. Repeat offenders lose swiping rights.'],
  ['Why do I have to give a reason?', 'Because a "no" without a reason teaches nobody anything. It takes 3 seconds and you earn karma for it.'],
  ['Why is seeing my feedback paid?', 'Free to give, paid to receive. It keeps the lights on, keeps bots out, and makes sure people who unlock feedback actually want the truth.'],
]

export default function Landing({ onStart, onSwipe, hasUser }) {
  const [faq, setFaq] = useState(0)
  return (
    <div className="landing">
      <div className="bg-glow" />
      <nav className="nav">
        <Logo />
        <div className="nav-links">
          <a href="#how">How it works</a>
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
            ['📲', 'Build it or port it', 'Create a new profile with live coaching, or import your Tinder data file to pull in your profile and real match history. Hinge & Bumble too. No logins, ever.'],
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
