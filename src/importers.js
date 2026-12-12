// Reads the official Tinder data export ("request a copy of your personal data") entirely in the browser.
// Nothing is uploaded. We keep only what the profile report needs: photos, bio, job, interests and
// aggregate counts. Message text, contacts, email, IP and location are never read or stored.
import { unzipSync, strFromU8 } from 'fflate'
import { readPhoto } from './analyze.js'

export const TINDER_REQUEST_URL = 'https://account.gotinder.com/data'
export const TINDER_HELP_URL = 'https://www.help.tinder.com/hc/articles/115005626726-How-do-I-request-a-copy-of-my-personal-data'

const IMG = /\.(jpe?g|png|webp|gif)$/i
const MAX_IMG = 15 * 1024 * 1024
const str = (v) => (typeof v === 'string' ? v.trim() : '')
const arr = (v) => (Array.isArray(v) ? v : [])
const mime = (p) => (/\.png$/i.test(p) ? 'image/png' : /\.webp$/i.test(p) ? 'image/webp' : /\.gif$/i.test(p) ? 'image/gif' : 'image/jpeg')
const isTinder = (j) => j && typeof j === 'object' && !Array.isArray(j) && (j.Usage || j.User)
const junk = (p) => /(^|\/)__MACOSX\//.test(p) || p.split('/').pop().startsWith('.')
const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true })

export async function readTinderExport(fileList) {
  let json = null
  const images = []
  for (const f of fileList) {
    const name = f.name.toLowerCase()
    if (name.endsWith('.zip')) {
      let entries
      try {
        entries = unzipSync(new Uint8Array(await f.arrayBuffer()), {
          filter: (e) => !junk(e.name) && (/\.json$/i.test(e.name) || (IMG.test(e.name) && e.originalSize < MAX_IMG)),
        })
      } catch {
        throw new Error('That zip file looks damaged. Try downloading it from Tinder\'s email again.')
      }
      for (const [path, data] of Object.entries(entries)) {
        if (/\.json$/i.test(path)) {
          try {
            const j = JSON.parse(strFromU8(data))
            if (isTinder(j)) json = j
          } catch {}
        } else images.push({ path, blob: new Blob([data], { type: mime(path) }) })
      }
    } else if (name.endsWith('.json')) {
      try {
        const j = JSON.parse(await f.text())
        if (isTinder(j)) json = j
      } catch {}
    } else if (IMG.test(name)) {
      images.push({ path: f.name, blob: f })
    }
  }
  if (!json) {
    throw new Error('Couldn\'t find Tinder data in that file. Upload the .zip Tinder emailed you, or the .json file inside it.')
  }

  // ---- Profile (field names vary between export versions, so read defensively)
  const U = json.User || {}
  const jobs = arr(U.jobs)
    .map((j) => {
      const title = str(j?.title?.name) || str(j?.title)
      const company = str(j?.company?.name) || str(j?.company)
      return title && company ? `${title} at ${company}` : title || company
    })
    .filter(Boolean)
  const interests = arr(U.user_interests || U.interests || U.selected_interests)
    .map((i) => str(i?.name) || str(i))
    .filter(Boolean)
    .slice(0, 5)
  const birth = U.birth_date || U.birthDate
  const age = birth && !isNaN(new Date(birth)) ? Math.floor((Date.now() - new Date(birth)) / 3.15576e10) : null

  // ---- Photos: images in the export, in file order. Formats the browser can't decode (e.g. HEIC) are skipped.
  images.sort((a, b) => natural(a.path, b.path))
  const read = await Promise.allSettled(images.slice(0, 10).map((im) => readPhoto(im.blob)))
  const photos = read.filter((r) => r.status === 'fulfilled').map((r) => r.value).slice(0, 6)

  return {
    profile: {
      source: 'tinder',
      photos,
      bio: str(U.bio),
      job: jobs[0] || '',
      interests,
      prompts: [],
      stats: usageStats(json),
    },
    meta: {
      name: str(U.name) || str(U.full_name).split(' ')[0] || '',
      age,
      school: str(arr(U.schools)[0]?.name),
      skippedPhotos: images.length - photos.length,
    },
  }
}

// Daily counts are keyed by date ("2024-03-01": 12) and only exist for days with activity.
function usageStats(json) {
  const U = json.Usage || {}
  const series = (k) => (U[k] && typeof U[k] === 'object' && !Array.isArray(U[k]) ? U[k] : {})
  const sum = (k) => Object.values(series(k)).reduce((a, b) => a + (Number(b) || 0), 0)
  const days = new Set()
  for (const k of ['swipes_likes', 'swipes_passes', 'matches', 'app_opens']) for (const d of Object.keys(series(k))) if (!isNaN(Date.parse(d))) days.add(d)
  if (!days.size) return null
  const sorted = [...days].sort()
  const first = sorted[0]
  const last = sorted[sorted.length - 1]
  const lastT = Date.parse(last)
  const DAY = 86400000
  const weekly = Array.from({ length: 12 }, () => 0)
  for (const [d, v] of Object.entries(series('matches'))) {
    const w = Math.floor((lastT - Date.parse(d)) / (7 * DAY))
    if (w >= 0 && w < 12) weekly[11 - w] += Number(v) || 0
  }
  const threads = arr(json.Messages)
  const messaged = threads.filter((t) => arr(t?.messages).length > 0).length
  const activeWeeks = Math.max(1, Math.min(8, Math.ceil((lastT - Date.parse(first)) / (7 * DAY)) || 1))
  return {
    likes: sum('swipes_likes'),
    passes: sum('swipes_passes'),
    superlikes: sum('superlikes'),
    matches: sum('matches'),
    sent: sum('messages_sent'),
    received: sum('messages_received'),
    opens: sum('app_opens'),
    first,
    last,
    weekly,
    perWeek: Math.round((weekly.slice(-8).reduce((a, b) => a + b, 0) / activeWeeks) * 10) / 10,
    threads: threads.length,
    messaged,
  }
}

// Plain observations drawn only from the user's own numbers.
export function tinderInsights(s) {
  if (!s) return []
  const out = []
  const swipes = s.likes + s.passes
  const right = swipes ? s.likes / swipes : 0
  if (swipes >= 50 && right >= 0.7) {
    out.push({ sev: 2, title: `You swipe right on ${Math.round(right * 100)}% of profiles`, fix: 'Liking almost everyone gets you matches you don\'t care about and won\'t message. Be pickier and put that time into your photos.' })
  }
  if (s.threads >= 3 && s.threads - s.messaged >= Math.ceil(s.threads * 0.3)) {
    out.push({ sev: 2, title: `You never messaged ${s.threads - s.messaged} of your ${s.threads} matches`, fix: 'Matches go cold fast. Send an opener within a day that mentions something from their profile.' })
  }
  const recent = s.weekly.slice(-4).reduce((a, b) => a + b, 0)
  const before = s.weekly.slice(-8, -4).reduce((a, b) => a + b, 0)
  if (before >= 4 && recent < before * 0.7) {
    out.push({ sev: 1, title: `Your matches dropped ${Math.round((1 - recent / before) * 100)}% in your last 4 weeks`, fix: 'A stale profile slows down. Swap your first photo and refresh your bio, then compare the next 4 weeks.' })
  }
  if (s.likes >= 50 && s.matches / s.likes < 0.03) {
    out.push({ sev: 2, title: `${((s.matches / s.likes) * 100).toFixed(1)} matches per 100 right swipes`, fix: 'Your swipes aren\'t converting. That points at the profile, not the volume. Start with the top fixes above.' })
  }
  return out
}
