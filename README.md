# Reality Check ✓

**Swipe left? Say why.** A dating app where every "no" comes with a reason — and seeing why people passed on you is behind a paywall.

## Features
- **Create a new profile or port one** — start fresh with live coaching (bio ideas from your interests, example prompt answers, a score that updates as you type, a preview of your card), or bring your Tinder / Hinge / Bumble profile by adding photos and pasting your bio + prompts. No logins, ever; everything stays on the device in this demo
- **Real data import from Tinder, Hinge and Bumble** — drop in the official data export each app gives its users (zip or JSON). Parsed in the browser with `fflate`: photos, bio / prompts, job and interests fill the profile, and activity becomes real stats (likes, matches per 100 likes, matches never messaged, 12-week match trend, Hinge comment rate) plus a pre-filled “before” match rate. Formats are undocumented, so parsing is defensive (Bumble is best-effort). Message text, contacts, email and location are ignored. Sample exports live in `public/sample/`
- **Landing-page scanner demo** — a looping live scan of sample profiles
- **Real Talk** — honest advice about anything, not just dating: friends, vibe, work, style, online, life. Ask (optionally anonymously) or answer others. Karma: +5 to send, +15 when they open it, +30 if they mark it helpful; trade 100 karma for a free peek at your dating checks. Answering unlocks what others said. Same kindness filter as swipe notes. Community activity is simulated in this demo (`src/talk.js`)
- **Real Talk groups** — topic group chats to join, plus group chats opened on asks (the asker chooses). The group's host decides whether anonymous messages are allowed; members pick their name or an anonymous animal alias and can switch per message. Kindness filter on every message; likes on your messages earn +3 karma. Activity is simulated in this demo (`src/rooms.js`)
- **Your link (ask me anything)** — pick one of 7 prompt cards (or write your own), copy your link, and share a 1080×1920 story image to Instagram with a Link sticker. Friends open `#/u/<username>`, write a message (🎲 for ideas) and choose whether to stay anonymous. Senders need a quick account (name, username, 18+), which keeps out spam and makes blocking work: you can block an anonymous sender without learning who they are. Any message can be shared back to your story. There are no fake messages; only real ones plus clearly labeled tips from team Reality Check. Preview limit: messages are stored in this browser (`src/inbox.js` → `inboxApi`), so a link only delivers on the same device until a backend is connected
- **Instant profile report** — score out of 100 across photos, bio, prompts and conversation hooks; flags dark / low-res / look-alike photos, clichés, red-flag phrases and lazy prompt answers, each with a concrete fix
- **Real-swiper feedback loop** — send a version out, get reality checks tailored to its weak spots, patch it, re-test (v1 → v2 → …) and track matches per week before/after
- **Swipe deck** — drag, buttons, or keyboard (`←` pass, `→` like, `↑` super like, `Space` next photo)
- **Mandatory "Why not?"** — pick up to 3 reasons, set an honesty level (Gentle / Honest / Brutal), add an optional note
- **Kindness filter** — honest is welcome, cruel gets blocked
- **Karma + streaks** for giving thoughtful reality checks
- **Reality Checks inbox** — locked feedback from people who passed on you
- **Paywall** — Peek ($1.99), Reality Pass ($7.99/mo), Unfiltered ($14.99/mo) (demo checkout — no real payments)
- **Reality Report** — profile score, top-reason breakdown and suggested fixes
- **Matches + chat**, profile with levels

## Run locally
```bash
npm install
npm run dev
```

Built with React, Vite and Framer Motion. Deployed to GitHub Pages (`npm run deploy` publishes `dist/` to the `gh-pages` branch). All people shown are AI-generated (StyleGAN faces from thispersondoesnotexist.com) and fictional; state is saved in your browser.
