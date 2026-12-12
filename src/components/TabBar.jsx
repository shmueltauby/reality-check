import { motion } from 'framer-motion'
import { Icon } from './ui'

const TABS = [
  ['discover', 'Swipe', 'flame'],
  ['checks', 'Checks', 'inbox'],
  ['talk', 'Real Talk', 'chat'],
  ['profile', 'My Profile', 'scan'],
  ['me', 'Me', 'user'],
]

export default function TabBar({ route, go, badge, talkBadge }) {
  return (
    <nav className="tabbar">
      {TABS.map(([id, label, icon]) => {
        const on = route === id
        const count = id === 'checks' ? badge : id === 'talk' ? talkBadge : 0
        return (
          <button key={id} className={`tab ${on ? 'on' : ''}`} onClick={() => go(id)}>
            {on && <motion.span layoutId="tab-glow" className="tab-glow" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="tab-icon">
              <Icon name={icon} size={22} fill={on && !['inbox', 'scan'].includes(icon) ? 'currentColor' : 'none'} stroke={on && !['inbox', 'scan'].includes(icon) ? 0 : 2} />
              {count > 0 && <motion.em key={count} initial={{ scale: 0 }} animate={{ scale: 1 }}>{count}</motion.em>}
            </span>
            <span>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
