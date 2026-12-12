import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PLANS } from '../data'
import { Icon } from './ui'

export default function Paywall({ state, onClose, onBuy }) {
  const [sel, setSel] = useState('pass')
  const [stage, setStage] = useState('plans') // plans | confirm | processing
  const plan = PLANS.find((p) => p.id === sel)
  const count = state.received.length

  const confirm = () => {
    setStage('processing')
    setTimeout(() => onBuy(sel), 1400)
  }

  return (
    <>
      <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        className="sheet paywall"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
      >
        <button className="icon-btn sheet-close" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>

        <AnimatePresence mode="wait">
          {stage === 'plans' && (
            <motion.div key="plans" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }}>
              <div className="pw-hero">
                <div className="pw-lock">
                  <motion.span animate={{ rotate: [0, -10, 10, -6, 0] }} transition={{ duration: 0.8, delay: 0.3 }}>🔒</motion.span>
                </div>
                <h2><span className="grad-text">{count} people</span> told us why.</h2>
                <p className="muted">Can you handle the truth?</p>
              </div>

              <div className="pw-plans">
                {PLANS.map((p) => (
                  <button key={p.id} className={`pw-plan ${sel === p.id ? 'on' : ''}`} onClick={() => setSel(p.id)}>
                    {p.popular && <span className="popular-tag sm">Most popular</span>}
                    <span className="radio">{sel === p.id && <i />}</span>
                    <span className="pw-plan-main">
                      <b>{p.name}</b>
                      <small>{p.blurb}</small>
                    </span>
                    <span className="pw-price"><b>{p.price}</b><small>{p.per}</small></span>
                  </button>
                ))}
              </div>

              <ul className="pw-features">
                {plan.features.map((f) => (
                  <motion.li key={sel + f} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}>
                    <Icon name="check" size={16} stroke={3} /> {f}
                  </motion.li>
                ))}
              </ul>

              <button className="btn btn-primary btn-block btn-lg" onClick={() => setStage('confirm')}>
                Continue with {plan.name}
              </button>
              <p className="fine">Cancel anytime. Giving reality checks is always free.</p>
            </motion.div>
          )}

          {stage !== 'plans' && (
            <motion.div key="confirm" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="pw-confirm">
              <h3>Confirm your plan</h3>
              <div className="summary">
                <div><span>{plan.name}</span><b>{plan.price}</b></div>
                <div className="muted"><span>Billing</span><span>{plan.per === 'one-time' ? 'One-time' : 'Monthly, cancel anytime'}</span></div>
                <div className="total"><span>Due today</span><b>{plan.price}</b></div>
              </div>
              <div className="demo-note">
                <Icon name="info" size={16} />
                <span><b>Demo mode.</b> This is a prototype — no payment is taken and no card is needed.</span>
              </div>
              <button className="btn btn-primary btn-block btn-lg" onClick={confirm} disabled={stage === 'processing'}>
                {stage === 'processing' ? <span className="spinner" /> : <>Unlock now (demo)</>}
              </button>
              <button className="btn btn-text btn-block" onClick={() => setStage('plans')} disabled={stage === 'processing'}>Back to plans</button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  )
}
