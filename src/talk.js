// Real Talk: honest advice about anything, not just dating. All people here are fictional.

export const TOPICS = [
  { id: 'friends', emoji: '🤝', label: 'Friends' },
  { id: 'vibe', emoji: '✨', label: 'Vibe check' },
  { id: 'dating', emoji: '💘', label: 'Dating' },
  { id: 'work', emoji: '💼', label: 'Work' },
  { id: 'style', emoji: '👕', label: 'Style' },
  { id: 'online', emoji: '📱', label: 'Online' },
  { id: 'life', emoji: '🌱', label: 'Life' },
]
export const topicById = Object.fromEntries(TOPICS.map((t) => [t.id, t]))

// Karma for giving real talk
export const TALK_POINTS = { send: 5, opened: 15, helpful: 30 }
export const PEEK_COST = 100

const H = 3600 * 1000
export const TALK_REQUESTS = [
  {
    id: 't1', topic: 'friends', name: 'Noah', age: 28, tone: 'honest', ago: 1 * H, count: 14,
    q: 'Why do my friendships fizzle out after a month?',
    context: 'Moved to a new city a year ago. I meet people at climbing and work events, we hang out 2 or 3 times, then it just… stops. I\'m usually the one who texts first. Am I too much? Not enough?',
    others: [
      { name: 'Marisol', helpful: 31, text: 'Two or three hangouts isn\'t a friendship yet, it\'s a trial run. Friendships need repetition without planning. Right now every hangout needs a fresh invite, and eventually nobody sends it.', tryThis: 'Pick one weekly thing (same climbing night) and invite the same 2 people every week for a month.' },
      { name: 'Theo', helpful: 18, text: 'Texting first isn\'t "too much". Most people are passive, not uninterested. Keep initiating, just make it really easy to say yes.', tryThis: 'Specific invites only: "Bouldering Thu 7pm, you in?" not "we should hang sometime".' },
    ],
  },
  {
    id: 't2', topic: 'vibe', anon: true, age: 24, tone: 'gentle', ago: 2.5 * H, count: 22,
    q: 'People say I come off cold when they first meet me. How do I fix it without being fake?',
    context: 'I\'m shy, not unfriendly. But three different people have now told me "I thought you hated me" once we got close. I don\'t smile much, in photos or in person.',
    others: [
      { name: 'Chloe', helpful: 40, text: '"I thought you hated me" usually means resting face plus short answers. People read silence as judgment. You don\'t need to be bubbly, you just need to give people something back.', tryThis: 'Ask one follow-up question in every new conversation. It reads as warmth instantly.' },
      { name: 'Eli', helpful: 12, text: 'Same thing happened to me. Eye contact when I say hi and using people\'s names fixed most of it. Nobody thinks that\'s fake.', tryThis: '' },
    ],
  },
  {
    id: 't3', topic: 'friends', name: 'Ava', age: 31, tone: 'honest', ago: 4 * H, count: 9,
    q: 'All my friends are coupled up and I feel like the 7th wheel. Is it me?',
    context: 'Hangouts turned into couples\' dinners. I still get invited, sort of. Should I speak up or just find new friends?',
    others: [
      { name: 'Riley', helpful: 22, text: 'It\'s not you, it\'s the life stage. But you can steer it: suggest plans that don\'t feel like double dates, like a class or a hike.', tryThis: 'Text one friend for a 1:1 plan this week. One-on-one time is where friendships stay alive.' },
      { name: 'Sofia', helpful: 9, text: 'Do both. Keep the old friends, and find one group where being single just isn\'t a topic. Run clubs and board-game nights are great for this.', tryThis: '' },
    ],
  },
  {
    id: 't4', topic: 'work', name: 'Leo', age: 26, tone: 'brutal', ago: 6 * H, count: 17,
    q: 'Passed over for promotion twice. My manager says I\'m "doing great". What am I missing?',
    context: 'I hit my targets and I\'m nice to everyone. Two people who joined after me got promoted. I don\'t really talk in meetings.',
    others: [
      { name: 'Marcus', helpful: 44, text: '"Doing great" plus "I don\'t talk in meetings" is your answer. Promotions go to people whose impact is visible. If the people deciding never hear what you did, to them it didn\'t happen.', tryThis: 'Ask your manager: "What would I need to show to be promoted in 6 months?" Write the answer down.' },
      { name: 'Priya', helpful: 15, text: 'Also, the two who got promoted probably asked for it. Ask.', tryThis: '' },
    ],
  },
  {
    id: 't5', topic: 'style', name: 'Daniel', age: 33, tone: 'brutal', ago: 8 * H, count: 26,
    q: 'Honestly, is my style stuck in 2014?',
    context: 'Skinny jeans, graphic tees, same haircut since college. My sister keeps sending me TikToks about it. I don\'t know where to start.',
    others: [
      { name: 'Zara', helpful: 37, text: 'If your sister is sending TikToks, yes. The good news: this is the easiest fix on this whole feed.', tryThis: 'Swap skinny jeans for straight-leg dark denim and plain tees in good fabric. Then a real barber, with a photo.' },
      { name: 'Nina', helpful: 11, text: 'Don\'t overhaul everything at once. Two new pieces that fit well beat a closet full of trends.', tryThis: '' },
    ],
  },
  {
    id: 't6', topic: 'online', anon: true, age: 22, tone: 'honest', ago: 11 * H, count: 8,
    q: 'My group chat goes silent every time I send something. Should I stop posting?',
    context: 'I send memes, articles, voice notes. Other people get replies, I get a reaction at most. It\'s starting to get in my head.',
    others: [
      { name: 'Theo', helpful: 19, text: 'A reaction means "seen it, nothing to add". Memes and links are hard to reply to. Questions are easy.', tryThis: 'Next time, send a question instead of a link: "Who\'s free Saturday?" or "Settle a debate…"' },
      { name: 'Chloe', helpful: 8, text: 'Group chats aren\'t a friendship scoreboard. DM the person you actually want to talk to.', tryThis: '' },
    ],
  },
  {
    id: 't7', topic: 'dating', name: 'Marcus', age: 29, tone: 'brutal', ago: 14 * H, count: 33,
    q: 'Every first date goes well but I never get a second one. Brutal honesty please.',
    context: 'Good conversation, they laugh, we split the bill, I text the next day. Then "had fun but not feeling it". Six times now.',
    others: [
      { name: 'Maya', helpful: 52, text: '"Good conversation" might mean you were interviewing them. Fun first dates have a little flirting and a little risk. Nice and safe lands you in the friend zone.', tryThis: 'On the next date, tease them about one thing and say one thing you genuinely like about them, out loud.' },
      { name: 'Sofia', helpful: 20, text: 'Are you planning the second date in that next-day text? "Let\'s do X Thursday" beats "would love to see you again".', tryThis: '' },
    ],
  },
  {
    id: 't8', topic: 'vibe', name: 'Priya', age: 26, tone: 'honest', ago: 20 * H, count: 12,
    q: 'Am I the friend who always talks about herself?',
    context: 'A friend joked "anyway, back to Priya" at dinner and everyone laughed. I can\'t stop thinking about it.',
    others: [
      { name: 'Noah', helpful: 27, text: 'A joke that gets a group laugh usually has some truth in it. That doesn\'t make you a bad friend. It probably means you\'re the one filling the silences.', tryThis: 'Next hangout, ask a follow-up question before sharing your own story. Count how often you manage it.' },
      { name: 'Ava', helpful: 14, text: 'The fact that you\'re asking means you\'ll fix it fast. Truly self-absorbed people don\'t post this.', tryThis: '' },
    ],
  },
  {
    id: 't9', topic: 'life', name: 'Eli', age: 30, tone: 'honest', ago: 28 * H, count: 10,
    q: 'Everyone says I\'m "so chill". I think it means I have no opinions.',
    context: 'I always go with the group\'s plan. Restaurant, movie, whatever. I genuinely don\'t mind, but lately I feel invisible.',
    others: [
      { name: 'Marisol', helpful: 29, text: '"So chill" is a compliment that slowly erases you. People remember people who want things.', tryThis: 'Pick the restaurant next time, even if you don\'t care that much. Say it like you mean it.' },
      { name: 'Riley', helpful: 7, text: 'Having preferences isn\'t being difficult. Start small: "I\'d rather do X."', tryThis: '' },
    ],
  },
  {
    id: 't10', topic: 'friends', name: 'Sofia', age: 27, tone: 'gentle', ago: 36 * H, count: 41,
    q: 'I\'m 27 and I don\'t have a best friend. Is it too late?',
    context: 'Had close friends in school, drifted after college. Now I have "friendly acquaintances". I\'m lonely but too embarrassed to say it out loud.',
    others: [
      { name: 'Chloe', helpful: 63, text: 'Not too late. Most adults are in exactly this spot and just as embarrassed to say it. Close friends take a lot of hours together. You haven\'t put those hours in with anyone yet, and that\'s fixable.', tryThis: 'Pick the acquaintance you like most and invite them to something that repeats.' },
      { name: 'Daniel', helpful: 21, text: 'Reach out to one old school friend. Old friendships restart faster than new ones start.', tryThis: '' },
    ],
  },
]
export const requestById = Object.fromEntries(TALK_REQUESTS.map((r) => [r.id, r]))

// Replies that arrive on the user's own asks (simulated community), by topic.
const ANSWERERS = ['Theo', 'Marisol', 'Chloe', 'Riley', 'Nina', 'Marcus', 'Zara', 'Eli', 'Ava', 'Noah']
export const ANSWER_POOL = {
  friends: [
    ['honest', 'Friendships rarely fail because of who you are. They fade because nothing repeats. One-off plans need someone to organize every time, and eventually nobody does.', 'Make one thing recurring: same day, same place, every week.'],
    ['gentle', 'Most people are waiting for someone else to make the first move. That\'s not a sign they don\'t like you. It\'s a chance for you to be the one who invites.', 'Send 3 specific invites this week: day, time, place.'],
    ['brutal', 'You might be going wide when you need to go deep. Ten acquaintances don\'t add up to one close friend.', 'Ask one person a real question about their life, not just about plans.'],
  ],
  vibe: [
    ['honest', 'How you come across is mostly about what people get back from you: questions, reactions, attention. They rarely remember what you said, they remember how interested you seemed.', 'Ask one follow-up question in every conversation this week.'],
    ['gentle', 'First impressions are mostly face and energy. A small smile and eye contact when you say hi changes a lot, even if you\'re shy.', 'Say people\'s names back to them when you meet them.'],
    ['brutal', 'Asking this means you\'re more self-aware than most. Don\'t try to become someone else. Just let people see more of what\'s going on in your head.', 'Share one opinion you\'d normally keep to yourself.'],
  ],
  dating: [
    ['honest', 'If it keeps going the same way, the pattern is the clue. Look at what happens at the same point every time.', 'Write down where the last 3 stalled. Same stage? That\'s your fix.'],
    ['brutal', 'Nice and safe gets you liked, not wanted. A bit of flirting and clear interest goes a long way.', 'Tell the next person one specific thing you like about them.'],
    ['gentle', 'Make plans instead of asking permission. "Drinks Thursday at 8?" beats "we should hang out sometime".', 'End every good date by suggesting the next one.'],
  ],
  work: [
    ['honest', 'Good work nobody sees doesn\'t count when promotions are decided. Visibility isn\'t bragging, it\'s part of the job.', 'Send your manager a 3-line weekly update on what you shipped.'],
    ['brutal', 'Ask directly. Most managers won\'t volunteer what\'s holding you back.', 'Ask "What\'s one thing I could do better?" and don\'t argue with the answer.'],
    ['gentle', 'Look at people who already have what you want. What do they do that you don\'t?', 'Speak up once in every meeting this week, even if it\'s just a question.'],
  ],
  style: [
    ['brutal', 'Fit beats everything. Expensive clothes that don\'t fit look worse than cheap ones that do.', 'Take your two most-worn pieces to a tailor.'],
    ['honest', 'You don\'t need a new wardrobe, you need fewer, better basics.', 'Get a proper haircut and bring a reference photo.'],
    ['gentle', 'Ask a friend whose style you like to come shopping once. An outside eye sees what you can\'t.', 'Clear out anything you haven\'t worn in a year.'],
  ],
  online: [
    ['honest', 'Online, silence usually means "nothing to add", not "we don\'t like you". Make it easy to reply.', 'Ask a question instead of sharing a link.'],
    ['gentle', 'Don\'t measure friendships by reaction counts. The real ones show up in DMs and in person.', 'Message one person directly this week.'],
    ['brutal', 'Post less, engage more. Reply to other people\'s stuff first and they\'ll do the same for you.', 'Reply properly to 3 other people before posting your own thing.'],
  ],
  life: [
    ['honest', 'You probably already know the answer, or you wouldn\'t be asking. What would you tell a friend in your spot?', 'Write down what you\'d tell them, then do the first step.'],
    ['gentle', 'Small changes stick, big resolutions don\'t. Pick one thing.', 'Do one small thing about this in the next 48 hours.'],
    ['brutal', 'Feeling stuck and staying stuck are two different things. Only one of them is a choice.', 'Tell one person what you\'re working on so someone checks in.'],
  ],
}

// Simulated replies to a new ask, arriving over the next minute or so.
export function repliesFor(topic, cursor, now = Date.now()) {
  const pool = ANSWER_POOL[topic] || ANSWER_POOL.life
  const delays = [8000, 24000, 55000]
  return pool.map(([tone, text, tryThis], i) => ({
    id: `a-${now}-${i}`,
    name: ANSWERERS[(cursor + i * 3) % ANSWERERS.length],
    tone,
    text,
    tryThis,
    at: now + delays[i],
    arrived: false,
    opened: false,
    helpful: false,
  }))
}

export const LEADERBOARD = [
  ['Theo', 1240],
  ['Marisol', 1105],
  ['Chloe', 960],
  ['Riley', 870],
  ['Marcus', 790],
  ['Nina', 655],
  ['Eli', 540],
  ['Zara', 480],
  ['Noah', 310],
  ['Ava', 205],
]

export const ASK_IDEAS = [
  ['friends', 'Why do my friendships fizzle out?'],
  ['vibe', 'Do I come off cold when people meet me?'],
  ['friends', 'Am I bad at keeping in touch?'],
  ['work', 'Why am I not getting promoted?'],
]
