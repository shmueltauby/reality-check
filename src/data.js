// Demo profiles. All people here are fictional.
const G = [
  ['#FF6B8B', '#FFB36B'],
  ['#6B8CFF', '#B36BFF'],
  ['#3DDBB0', '#3D9BFF'],
  ['#FFB13D', '#FF5E3D'],
  ['#C66BFF', '#FF6BC8'],
  ['#2FD3FF', '#5B6BFF'],
  ['#9BE15D', '#00C9A7'],
  ['#FF7E5F', '#FEB47B'],
]

// AI-generated portraits (StyleGAN, thispersondoesnotexist.com). None of these people exist.
const PHOTO_NAMES = ['maya', 'priya', 'sofia', 'ava', 'zara', 'chloe', 'nina', 'jordan', 'leo', 'marcus', 'noah', 'eli', 'theo', 'riley', 'daniel', 'marisol', 'chris']
export const photoFor = (name) => {
  const k = String(name || '').toLowerCase()
  return PHOTO_NAMES.includes(k) ? `./people/${k}.jpg` : null
}

// Wider lifestyle shots (FLUX.1, AI-generated) where available; otherwise the square StyleGAN headshot.
// Square shots render "fit" (less zoomed) on cards; `face` is the crop used for small avatars.
export const PHOTO_SETS = {
  maya: ['./people/maya-1.jpg', './people/maya-2.jpg'],
  jordan: ['./people/jordan-1.jpg'],
}
export const photosFor = (p) => {
  const set = PHOTO_SETS[p.id]
  if (set?.length) return set.map((src) => ({ src }))
  return [{ src: photoFor(p.name), square: true }]
}
export const faceFor = (name) => {
  const k = String(name || '').toLowerCase()
  return PHOTO_SETS[k]?.length ? `./people/${k}-face.jpg` : photoFor(name)
}

export const avatarUrl = (seed, style = 'notionists') =>
  `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}`

export const PROFILES = [
  {
    id: 'maya', source: 'Hinge', name: 'Maya', age: 27, gender: 'w', job: 'UX Designer @ a startup you\'ve never heard of', km: 3,
    bio: 'Will judge your font choices. Looking for someone to split dumplings and opinions with.',
    tags: ['Dumplings', 'Typography', 'Bouldering'],
    prompts: [['My most irrational fear', 'Comic Sans on a wedding invite.'], ['Green flag', 'You text back in full sentences.']],
    grad: G[0],
  },
  {
    id: 'jordan', source: 'Tinder', name: 'Jordan', age: 30, gender: 'm', job: 'Line cook → aspiring food truck owner', km: 5,
    bio: 'I will cook for you on the 3rd date. Not the 2nd. I have boundaries.',
    tags: ['Cooking', 'Vinyl', 'Night markets'],
    prompts: [['Typical Sunday', 'Farmers market, nap, overambitious dinner.'], ['I\'m weirdly attracted to', 'People who know their blood type.']],
    grad: G[3],
  },
  {
    id: 'priya', source: 'Bumble', name: 'Priya', age: 26, gender: 'w', job: 'Med student (pray for me)', km: 2,
    bio: 'Sleep-deprived but charming. If you can make me laugh during finals you\'re basically a hero.',
    tags: ['Coffee', 'True crime', 'Pilates'],
    prompts: [['Dating me is like', 'A rotation: intense, educational, occasionally on call.']],
    grad: G[4],
  },
  {
    id: 'leo', source: 'Hinge', name: 'Leo', age: 29, gender: 'm', job: 'Software engineer, recovering crypto bro', km: 8,
    bio: 'I promise I don\'t talk about the blockchain anymore. Mostly. Ask me about my sourdough instead.',
    tags: ['Sourdough', 'Tennis', 'Sci-fi'],
    prompts: [['Biggest red flag about me', 'I own a standing desk AND talk about it.'], ['Let\'s debate', 'Is a hot dog a sandwich?']],
    grad: G[1],
  },
  {
    id: 'sofia', source: 'Hinge', name: 'Sofia', age: 31, gender: 'w', job: 'Architect. I notice buildings. Sorry.', km: 6,
    bio: 'Into long walks where I point at buildings and you pretend to care. Big dog energy, small apartment.',
    tags: ['Architecture', 'Film photos', 'Wine'],
    prompts: [['Never have I ever', 'Finished a podcast episode.']],
    grad: G[7],
  },
  {
    id: 'marcus', source: 'Bumble', name: 'Marcus', age: 28, gender: 'm', job: 'High school history teacher', km: 4,
    bio: 'I can tell you why the Roman Empire fell. Can\'t tell you why I\'m still single. Maybe you can.',
    tags: ['History', 'Board games', 'Running'],
    prompts: [['The way to win me over', 'Bring snacks to trivia night.'], ['Green flag', 'You\'re nice to waiters.']],
    grad: G[2],
  },
  {
    id: 'ava', source: 'Tinder', name: 'Ava', age: 25, gender: 'w', job: 'Content creator (it\'s a real job, mom)', km: 11,
    bio: 'Golden retriever personality with a chaotic camera roll. Will make you be in my vlog. Sorry in advance.',
    tags: ['Travel', 'Matcha', 'Festivals'],
    prompts: [['My simple pleasures', 'Iced matcha, golden hour, new notebooks.']],
    grad: G[5],
  },
  {
    id: 'noah', source: 'Hinge', name: 'Noah', age: 34, gender: 'm', job: 'ER nurse. I\'ve seen things.', km: 7,
    bio: 'Calm in a crisis, panicked at karaoke. Looking for someone who doesn\'t mind 3am pizza after shifts.',
    tags: ['Karaoke', 'Hiking', 'Pizza'],
    prompts: [['Unusual skill', 'Can sleep anywhere, any position, 4 min flat.']],
    grad: G[6],
  },
  {
    id: 'zara', source: 'Bumble', name: 'Zara', age: 28, gender: 'w', job: 'Lawyer. I will win the argument.', km: 9,
    bio: 'Objection: your opening line. Sustained. Try again with something better than "hey".',
    tags: ['Debate', 'Tennis', 'Spicy food'],
    prompts: [['I\'m looking for', 'Someone who can admit when they\'re wrong. I can\'t, so one of us should.']],
    grad: G[1],
  },
  {
    id: 'eli', source: 'Tinder', name: 'Eli', age: 27, gender: 'm', job: 'Barista & part-time DJ', km: 1,
    bio: 'I\'ll remember your coffee order before your birthday. Priorities.',
    tags: ['House music', 'Coffee', 'Skating'],
    prompts: [['Go-to karaoke song', 'Anything that lets me do the high note badly.']],
    grad: G[0],
  },
  {
    id: 'riley', source: 'Hinge', name: 'Riley', age: 29, gender: 'x', job: 'Product manager (I make roadmaps)', km: 5,
    bio: 'Our first date already has a Gantt chart. Kidding. It\'s a Notion doc.',
    tags: ['Notion', 'Climbing', 'Ramen'],
    prompts: [['Weirdest gift I\'ve given', 'A quarterly OKR review for a friendship.']],
    grad: G[5],
  },
  {
    id: 'chloe', source: 'Bumble', name: 'Chloe', age: 30, gender: 'w', job: 'Veterinarian 🐾', km: 12,
    bio: 'Yes, I\'ll look at the photo of your dog. No, I won\'t diagnose it over text. Okay maybe a little.',
    tags: ['Dogs', 'Camping', 'Baking'],
    prompts: [['Dealbreaker', 'You don\'t say hi to dogs on the street.']],
    grad: G[2],
  },
  {
    id: 'theo', source: 'Tinder', name: 'Theo', age: 26, gender: 'm', job: 'Finance bro (self-aware edition)', km: 3,
    bio: 'Yes I wear the vest. No I won\'t explain derivatives on the date. Unless you ask. Please ask.',
    tags: ['Golf', 'Sushi', 'Podcasts'],
    prompts: [['I go crazy for', 'A good spreadsheet and a better martini.']],
    grad: G[3],
  },
  {
    id: 'nina', source: 'Hinge', name: 'Nina', age: 33, gender: 'w', job: 'Ceramic artist & yoga teacher', km: 14,
    bio: 'Will make you a mug. Will also make you stretch. Both are good for you.',
    tags: ['Pottery', 'Yoga', 'Plants'],
    prompts: [['Together we could', 'Open the world\'s smallest café.']],
    grad: G[7],
  },
]

export const REASONS = [
  { id: 'photos', emoji: '📸', label: 'Photos aren\'t doing it' },
  { id: 'bio-flag', emoji: '🚩', label: 'Bio red flag' },
  { id: 'bio-boring', emoji: '😴', label: 'Bio is kinda boring' },
  { id: 'spark', emoji: '✨', label: 'Just no spark' },
  { id: 'goals', emoji: '🧭', label: 'Different life goals' },
  { id: 'distance', emoji: '📍', label: 'Too far away' },
  { id: 'age', emoji: '🎂', label: 'Age gap' },
  { id: 'trying', emoji: '🙃', label: 'Trying too hard' },
  { id: 'generic', emoji: '🗣️', label: 'Prompts feel generic' },
  { id: 'lifestyle', emoji: '🍷', label: 'Lifestyle mismatch' },
]

export const reasonById = Object.fromEntries(REASONS.map((r) => [r.id, r]))

export const TONES = [
  { id: 'gentle', label: 'Gentle', emoji: '🫶' },
  { id: 'honest', label: 'Honest', emoji: '🎯' },
  { id: 'brutal', label: 'Brutal', emoji: '🌶️' },
]

// Words that turn honesty into cruelty. Reality checks are honest, not mean.
export const BLOCKLIST = ['ugly', 'fat', 'stupid', 'disgusting', 'gross', 'loser', 'idiot', 'hideous', 'retard', 'kill']

const HOUR = 3600 * 1000
export const SEED_RECEIVED = [
  { id: 'r1', from: 'Sky', reasons: ['photos'], tone: 'honest', note: 'Every photo is a group shot. Spent 40 seconds trying to figure out which one was you.', ago: 2 * HOUR },
  { id: 'r2', from: 'Dani', reasons: ['generic'], tone: 'brutal', note: 'Your prompt answer was literally "ask me". I\'m asking: why?', ago: 5 * HOUR },
  { id: 'r3', from: 'Morgan', reasons: ['distance'], tone: 'gentle', note: 'You seem genuinely great. I\'m just 2 hours away and my car is held together by hope.', ago: 9 * HOUR },
  { id: 'r4', from: 'Sam', reasons: ['bio-boring', 'generic'], tone: 'honest', note: '"Love to travel and laugh" — so does every single person on here. What makes YOU you?', ago: 20 * HOUR },
  { id: 'r5', from: 'Jules', reasons: ['photos', 'trying'], tone: 'brutal', note: 'Third photo with a fish. We get it. You have met a fish.', ago: 26 * HOUR },
  { id: 'r6', from: 'Ari', reasons: ['goals'], tone: 'gentle', note: 'You want kids soon, I want a dog first and then we\'ll see. Wishing you the best!', ago: 30 * HOUR },
  { id: 'r7', from: 'Casey', reasons: ['spark'], tone: 'honest', note: '', ago: 41 * HOUR },
  { id: 'r8', from: 'Robin', reasons: ['photos'], tone: 'honest', note: 'Sunglasses in all 5 pics. I\'d like to see your eyes before I see your car.', ago: 50 * HOUR },
  { id: 'r9', from: 'Kai', reasons: ['bio-flag'], tone: 'brutal', note: '"No drama" in a bio is usually a drama trailer.', ago: 70 * HOUR },
]

// Extra incoming checks that trickle in while you swipe (simulated activity).
export const INCOMING_POOL = [
  { from: 'Remy', reasons: ['photos'], tone: 'honest', note: 'The mirror selfie with the flash on... the flash won.' },
  { from: 'Tess', reasons: ['bio-boring'], tone: 'gentle', note: 'Cute but I didn\'t learn anything about you. Give us one weird fact!' },
  { from: 'Indie', reasons: ['lifestyle'], tone: 'honest', note: 'You\'re up at 5am for the gym. I\'m up at 5am because I haven\'t slept.' },
  { from: 'Blake', reasons: ['trying'], tone: 'brutal', note: 'Four different photos of you holding a guitar. Play it or put it down.' },
  { from: 'Quinn', reasons: ['spark', 'generic'], tone: 'honest', note: '' },
  { from: 'Harper', reasons: ['age'], tone: 'gentle', note: 'Just a bigger age gap than I\'m looking for. Profile is solid though!' },
]

export const PLANS = [
  { id: 'peek', name: 'Peek', price: '$1.99', per: 'one-time', blurb: 'Reveal 3 reality checks', features: ['Unlock any 3 checks', 'See the reason + note', 'No subscription'] },
  { id: 'pass', name: 'Reality Pass', price: '$7.99', per: '/month', blurb: 'Every check, every week', popular: true, features: ['Unlock all reality checks', 'Weekly Reality Report', 'Top-reason breakdown', 'Profile fix suggestions'] },
  { id: 'unfiltered', name: 'Unfiltered', price: '$14.99', per: '/month', blurb: 'The whole truth', features: ['Everything in Reality Pass', 'See who passed + their profile', '🌶️ Brutal-mode notes', 'One “Second chance” rematch / week'] },
]

export const TIPS = {
  photos: 'Lead with a solo, well-lit photo where your face is clearly visible. Cut the group shots to one max.',
  'bio-flag': 'Swap negatives ("no drama", "don\'t message if…") for what you DO want. Positivity reads as confidence.',
  'bio-boring': 'Add one hyper-specific detail. "I make a mean lasagna" beats "I like food".',
  spark: 'Spark is chemistry — but a playful prompt gives people something to reply to.',
  goals: 'Being clear about goals filters out mismatches. That\'s a feature, not a bug.',
  distance: 'Nothing to fix here — consider widening or tightening your radius.',
  age: 'Nothing to fix — age preferences are personal.',
  trying: 'Dial it back 10%. Confidence is quiet. One flex per profile.',
  generic: 'Answer prompts with a story, not a slogan. Specific > clever.',
  lifestyle: 'Show your actual lifestyle honestly — the right people will lean in.',
}
