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
  ['Is it anonymous?', 'Always. People see the reason and the note — never who wrote it (unless they\'re on Unfiltered, and even then only the profile, never your messages).'],
  ['What stops people being cruel?', 'Every note goes through a kindness filter, and you pick from structured reasons first. Honest is welcome. Mean gets blocked. Repeat offenders lose swiping rights.'],
  ['Why do I have to give a reason?', 'Because a "no" without a reason teaches nobody anything. It takes 3 seconds and you earn karma for it.'],
  ['Why is seeing my feedback paid?', 'Free to give, paid to receive. It keeps the lights on, keeps bots out, and makes sure people who unlock feedback actually want the truth.'],
]

export default function Landing({ onStart, hasUser }) {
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
        <button className="btn btn-sm btn-light" onClick={onStart}>{hasUser ? 'Open app' : 'Get started'}</button>
      </nav>

      <header className="hero">
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <span className="pill"><span className="dot-live" /> 12,480 reality checks given today</span>
          <h1>
            Swipe left?<br />
            <span className="grad-text">Say why.</span>
          </h1>
          <p className="hero-sub">
            The dating app where every “no” comes with a reason. Find out what's actually holding your profile back — and fix it before your next match.
          </p>
          <div className="hero-ctas">
            <button className="btn btn-primary btn-lg" onClick={onStart}>
              Start swiping <Icon name="arrow" size={18} />
            </button>
            <a className="btn btn-ghost btn-lg" href="#how">See how it works</a>
          </div>
          <div className="hero-proof">
            <div className="stack">
              {['Maya', 'Leo', 'Ava', 'Noah', 'Zara'].map((n, i) => (
                <Avatar key={n} seed={n} grad={PROFILES[i].grad} size={34} />
              ))}
            </div>
            <span><b>4.8★</b> from people who can finally handle the truth</span>
          </div>
        </motion.div>

        <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}>
          <div className="mock-phone">
            <div className="mock-card mock-card-back" style={{ background: `linear-gradient(160deg, ${PROFILES[1].grad[0]}, ${PROFILES[1].grad[1]})` }} />
            <div className="mock-card" style={{ background: `linear-gradient(160deg, ${PROFILES[3].grad[0]}, ${PROFILES[3].grad[1]})` }}>
              <img src={`https://api.dicebear.com/9.x/notionists/svg?seed=Leo`} alt="" />
              <div className="mock-card-info">
                <b>Leo, 29</b>
                <span>Software engineer, recovering crypto bro</span>
              </div>
              <div className="mock-stamp">NOPE</div>
            </div>
            <div className="mock-sheet">
              <div className="mock-sheet-title">Why not Leo?</div>
              <div className="mock-chips">
                <span className="chip on">🚩 Bio red flag</span>
                <span className="chip">📸 Photos</span>
                <span className="chip on">🙃 Trying too hard</span>
              </div>
              <div className="mock-note">“The standing desk thing. Twice.”</div>
            </div>
          </div>
          <motion.div className="float float-1" animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity }}>
            <span>🔒</span> 9 people passed on you
          </motion.div>
          <motion.div className="float float-2" animate={{ y: [0, 10, 0] }} transition={{ duration: 5, repeat: Infinity }}>
            <span>📸</span> “All group photos”
          </motion.div>
          <motion.div className="float float-3" animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity }}>
            <span>⚡</span> +20 karma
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
          <h2>Dating, with receipts.</h2>
          <p>Ghosting is out. Feedback is in. Three steps, zero guessing.</p>
        </motion.div>
        <div className="steps">
          {[
            ['💘', 'Swipe like normal', 'Right if you\'re into it. Super like if you\'re really into it. Standard stuff.'],
            ['🧐', 'Left? Explain yourself.', 'Pick a reason, add a note if you\'re feeling brave. It\'s anonymous, takes 3 seconds, and earns you karma.'],
            ['🔓', 'Unlock your truth', 'See why people passed on you, spot the patterns, and get a profile that actually works.'],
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

      <section className="section stats">
        {[['2.4M', 'reality checks given'], ['68%', 'more matches after one profile fix'], ['3 sec', 'average time to give a reason'], ['0', 'tolerance for cruelty']].map(([n, l], i) => (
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
            ['Turns out 60% of people passed because of my fish photo. Deleted it. Matched 3x more. The fish was holding me back.', 'Daniel, 31', 'Daniel'],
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
          <button className="btn btn-light btn-lg" onClick={onStart}>Start swiping — it's free <Icon name="arrow" size={18} /></button>
        </motion.div>
      </section>

      <footer className="footer">
        <Logo size="sm" />
        <span>© {new Date().getFullYear()} Reality Check. Honest, not cruel. Demo app — profiles are fictional.</span>
      </footer>
    </div>
  )
}
