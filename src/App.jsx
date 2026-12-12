import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore, talkEvents, nextTalkDue, karmaBalance } from './store'
import { requestById } from './talk'
import Landing from './components/Landing'
import Onboarding from './components/Onboarding'
import Discover from './components/Discover'
import Inbox from './components/Inbox'
import Matches from './components/Matches'
import Profile from './components/Profile'
import MyProfile from './components/MyProfile'
import RealTalk from './components/RealTalk'
import AskLinkPage from './components/AskLinkPage'
import { parseLink, inboxApi, ensureAccount, unreadCount } from './inbox'
import Paywall from './components/Paywall'
import TabBar from './components/TabBar'
import { Logo } from './components/ui'

const getRoute = () => (location.hash.replace('#/', '') || 'home').split('?')[0]

export default function App() {
  const [state, dispatch] = useStore()
  const [route, setRoute] = useState(getRoute)
  const [paywall, setPaywall] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    const on = () => setRoute(getRoute())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const go = useCallback((r) => {
    location.hash = `/${r}`
    window.scrollTo(0, 0)
  }, [])

  const notify = useCallback((t) => {
    setToast({ ...t, k: Date.now() })
  }, [])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), toast.ms || 2600)
    return () => clearTimeout(id)
  }, [toast])

  // Real Talk activity (answers opened, marked helpful, replies arriving) fires on a timer.
  useEffect(() => {
    const next = nextTalkDue(state)
    if (next == null) return
    const id = setTimeout(() => {
      const now = Date.now()
      const events = talkEvents(state, now, requestById)
      dispatch({ type: 'talk-tick', now })
      if (events.length) notify(events[events.length - 1])
    }, Math.max(0, next - Date.now()) + 60)
    return () => clearTimeout(id)
  }, [state.talkGiven, state.asks])

  // Your link inbox: make sure this profile has a server account, then poll for messages.
  useEffect(() => {
    const u = state.user
    if (!u) return
    if (!u.secret) {
      ensureAccount(u, dispatch).catch(() => {})
      return
    }
    let seen = null
    let alive = true
    const pull = async () => {
      try {
        const inbox = await inboxApi.fetch(u)
        if (!alive) return
        if (seen && inbox.some((m) => !seen.has(m.id)) && !location.hash.startsWith('#/u/')) notify({ icon: '💌', text: 'New message on your link!', to: 'talk?tab=link' })
        seen = new Set(inbox.map((m) => m.id))
        dispatch({ type: 'inbox-set', inbox })
      } catch (e) {
        // The server no longer knows this device's key: make a fresh account.
        if (e.message === 'not_signed_in') dispatch({ type: 'account-reset' })
      }
    }
    pull()
    const t = setInterval(pull, 20000)
    window.addEventListener('focus', pull)
    window.addEventListener('rc-inbox-refresh', pull)
    return () => {
      alive = false
      clearInterval(t)
      window.removeEventListener('focus', pull)
      window.removeEventListener('rc-inbox-refresh', pull)
    }
  }, [state.user?.id, state.user?.secret])

  if (route.startsWith('u/')) {
    const link = parseLink()
    if (link) return <AskLinkPage link={link} state={state} dispatch={dispatch} go={go} />
  }

  const inApp = ['discover', 'checks', 'matches', 'me', 'profile', 'talk'].includes(route)
  const needsOnboard = inApp && !state.user

  if (route === 'home' || (!inApp && route !== 'start')) {
    return <Landing onStart={() => go(state.user ? 'profile' : 'start')} onSwipe={() => go(state.user ? 'discover' : 'start')} onTalk={() => go(state.user ? 'talk' : 'start')} onLink={() => go(state.user ? 'talk?tab=link' : 'start')} hasUser={!!state.user} />
  }

  if (route === 'start' || needsOnboard) {
    return (
      <Onboarding
        onDone={(user) => {
          dispatch({ type: 'onboard', user })
          go('profile')
        }}
        onBack={() => go('home')}
      />
    )
  }

  const unseen = state.received.filter((r) => !r.seen).length
  const talkUnopened = state.asks.reduce((n, k) => n + k.answers.filter((x) => x.arrived && !x.opened).length, 0) + unreadCount(state)
  const openPaywall = () => setPaywall(true)

  return (
    <div className="app-shell">
      <aside className="app-side">
        <a href="#/home" className="side-logo"><Logo /></a>
        <p className="side-copy">Build a new profile here or port yours from Tinder, Hinge or Bumble. Real people tell you why they'd pass — you fix it and get more matches. And in Real Talk, get honest advice about friends, vibe, work and life.</p>
        <div className="side-stats">
          <div><b>{karmaBalance(state)}</b><span>karma</span></div>
          <div><b>{state.given.length + state.talkGiven.length}</b><span>checks given</span></div>
          <div><b>{state.matches.length}</b><span>matches</span></div>
        </div>
        <p className="side-hint"><kbd>←</kbd> pass &nbsp; <kbd>→</kbd> like &nbsp; <kbd>Space</kbd> next photo</p>
      </aside>

      <main className="phone">
        <div className="phone-inner">
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              className="screen"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {route === 'discover' && <Discover state={state} dispatch={dispatch} notify={notify} go={go} />}
              {route === 'checks' && <Inbox state={state} dispatch={dispatch} openPaywall={openPaywall} notify={notify} />}
              {route === 'matches' && <Matches state={state} go={go} />}
              {route === 'profile' && <MyProfile state={state} dispatch={dispatch} notify={notify} go={go} openPaywall={openPaywall} />}
              {route === 'talk' && <RealTalk state={state} dispatch={dispatch} notify={notify} go={go} />}
              {route === 'me' && <Profile state={state} dispatch={dispatch} openPaywall={openPaywall} go={go} notify={notify} />}
            </motion.div>
          </AnimatePresence>

          <TabBar route={route === 'matches' ? 'me' : route} go={go} badge={unseen} talkBadge={talkUnopened} />

          <AnimatePresence>
            {paywall && (
              <Paywall
                state={state}
                onClose={() => setPaywall(false)}
                onBuy={(plan) => {
                  dispatch({ type: 'buy', plan })
                  setPaywall(false)
                  notify({ icon: '🔓', text: plan === 'peek' ? '3 peeks added. Tap a check to reveal.' : 'Unlocked. Brace yourself.' })
                }}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.k}
                className="toast"
                initial={{ opacity: 0, y: -20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.96 }}
                onClick={() => {
                  if (toast.to) go(toast.to)
                  setToast(null)
                }}
              >
                <span className="toast-icon">{toast.icon}</span>
                <span>{toast.text}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}
