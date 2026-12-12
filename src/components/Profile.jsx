import { PROFILES, reasonById } from '../data'
import { Avatar, Icon } from './ui'
import { karmaBalance } from '../store'
import { PEEK_COST } from '../talk'

const LEVELS = [
  [0, 'Fresh Face'],
  [50, 'Straight Shooter'],
  [150, 'Truth Teller'],
  [300, 'Reality Royalty'],
]

export default function Profile({ state, dispatch, openPaywall, go, notify }) {
  const lvlIdx = LEVELS.reduce((acc, [k], i) => (state.karma >= k ? i : acc), 0)
  const [cur, name] = LEVELS[lvlIdx]
  const next = LEVELS[lvlIdx + 1]
  const pct = next ? ((state.karma - cur) / (next[0] - cur)) * 100 : 100
  const planName = { peek: 'Peek', pass: 'Reality Pass', unfiltered: 'Unfiltered' }[state.plan]

  return (
    <div className="me scroll">
      <div className="me-hero">
        <Avatar self src={state.mine?.photos?.[0]?.src} seed={state.user?.name || 'you'} grad={['#FF3D68', '#FF8A3D']} size={96} ring />
        <h2>{state.user?.name}, {state.user?.age}</h2>
        <span className="level-badge">⚡ {name}</span>
      </div>

      <div className="level-card">
        <div className="level-top">
          <span>{state.karma} karma</span>
          <span className="muted">{next ? `${next[0] - state.karma} to ${next[1]}` : 'Max level'}</span>
        </div>
        <div className="bar"><i style={{ width: `${pct}%` }} /></div>
        <p className="muted small">Earn karma by giving reality checks on Swipe and Real Talk. You get more when people open them, and more again when they say it helped.</p>
        <div className="redeem-row">
          <span><b>⚡ {karmaBalance(state)}</b> to spend</span>
          <button
            className="btn btn-sm btn-dark"
            disabled={karmaBalance(state) < PEEK_COST}
            onClick={() => { dispatch({ type: 'redeem' }); notify({ icon: '👁️', text: `Traded ${PEEK_COST} karma for a free peek`, to: 'checks' }) }}
          >
            {PEEK_COST} karma → 1 free peek
          </button>
        </div>
      </div>

      <div className="me-stats">
        <div><b>{state.given.length}</b><span>Checks given</span></div>
        <button onClick={() => go('talk')}><b>{state.talkGiven.length}</b><span>Real talk ›</span></button>
        <div><b>{state.streak}</b><span>🔥 Streak</span></div>
        <button onClick={() => go('matches')}><b>{state.matches.length}</b><span>Matches ›</span></button>
      </div>

      <button className="plan-card" onClick={openPaywall}>
        <div>
          <span className="eyebrow-sm">Your plan</span>
          <b>{planName || 'Free'}</b>
          <span className="muted">{state.plan === 'unfiltered' ? 'You see everything. Brave.' : 'Upgrade to see every reality check'}</span>
        </div>
        <span className="btn btn-sm btn-primary">{state.plan === 'unfiltered' ? 'Manage' : 'Upgrade'}</span>
      </button>

      <h4 className="list-title">Checks you've given</h4>
      {state.given.length === 0 ? (
        <p className="muted small pad">Nothing yet. Swipe left on someone and tell them why.</p>
      ) : (
        <div className="given">
          {[...state.given].reverse().slice(0, 8).map((g) => {
            const p = PROFILES.find((x) => x.id === g.profileId)
            return (
              <div key={g.at} className="given-row">
                <Avatar seed={p?.name} grad={p?.grad} size={40} />
                <div>
                  <b>{p?.name}</b>
                  <span>{g.reasons.map((r) => reasonById[r].emoji + ' ' + reasonById[r].label).join(' · ')}</span>
                  {g.note && <em>“{g.note}”</em>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="me-footer">
        <button className="btn btn-ghost btn-block" onClick={() => { dispatch({ type: 'reset-deck' }); notify({ icon: '🔄', text: 'Deck reset. Fresh faces incoming.' }); go('discover') }}>
          <Icon name="undo" size={16} /> Reset deck
        </button>
        <button className="btn btn-text btn-block danger" onClick={() => { if (confirm('Reset everything? This clears your demo data.')) { dispatch({ type: 'reset-all' }); go('home') } }}>
          Reset demo data
        </button>
      </div>
    </div>
  )
}
