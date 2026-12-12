import { motion } from 'framer-motion'
import { Icon } from './ui'

const TABS = [
  ['discover', 'Discover', 'flame'],
  ['checks', 'Checks', 'inbox'],
  ['matches', 'Matches', 'chat'],
  ['me', 'Me', 'user'],
]

export default function TabBar({ route, go, badge, matches }) {
  return (
    <nav className="tabbar">
      {TABS.map(([id, label, icon]) => {
        const on = route === id
        const count = id === 'checks' ? badge : id === 'matches' ? matches : 0
        return (
          <button key={id} className={`tab ${on ? 'on' : ''}`} onClick={() => go(id)}>
            {on && <motion.span layoutId="tab-glow" className="tab-glow" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="tab-icon">
              <Icon name={icon} size={22} fill={on && icon !== 'inbox' ? 'currentColor' : 'none'} stroke={on && icon !== 'inbox' ? 0 : 2} />
              {count > 0 && <motion.em key={count} initial={{ scale: 0 }} animate={{ scale: 1 }}>{count}</motion.em>}
            </span>
            <span>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
