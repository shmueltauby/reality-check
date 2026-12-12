// Real Talk group chats. All people here are fictional; activity is simulated in this demo.
// Message author: a first name, or "~Animal" for someone posting anonymously.

export const ANIMALS = [
  ['Otter', '🦦'], ['Fox', '🦊'], ['Owl', '🦉'], ['Panda', '🐼'], ['Koala', '🐨'], ['Wolf', '🐺'],
  ['Deer', '🦌'], ['Seal', '🦭'], ['Hawk', '🦅'], ['Badger', '🦡'], ['Swan', '🦢'], ['Lynx', '🐆'],
  ['Heron', '🐦'], ['Moth', '🦋'], ['Sparrow', '🐤'], ['Crane', '🕊️'], ['Hedgehog', '🦔'], ['Raccoon', '🦝'],
]
export const animalEmoji = Object.fromEntries(ANIMALS)

export const author = (who) =>
  who.startsWith('~') ? { anon: true, name: `Anonymous ${who.slice(1)}`, emoji: animalEmoji[who.slice(1)] || '🙈' } : { anon: false, name: who }

export const pickAlias = (taken = []) => {
  const free = ANIMALS.filter(([a]) => !taken.includes(a))
  return (free.length ? free : ANIMALS)[Math.floor(Math.random() * (free.length || ANIMALS.length))][0]
}

const M = 60 * 1000
export const ROOMS = [
  {
    id: 'new-in-town', emoji: '🏙️', topic: 'friends', title: 'New in town, making friends', members: 214, online: 11, allowAnon: true,
    about: 'Moved somewhere new? Swap what\'s actually worked for meeting people.',
    seed: [
      ['Riley', 'Moved here 3 months ago. Anyone else find weeknights the loneliest?', 95],
      ['~Otter', 'Yes. Weekends I make plans, Tuesdays I rot.', 90],
      ['Marisol', 'Run clubs saved me. Same people every Thursday, zero pressure.', 72],
      ['~Heron', 'Honest question: how do you go from "gym friend" to actual friend?', 40],
      ['Theo', 'You ask them to do one thing outside the gym. Coffee after. That\'s the whole trick.', 36],
      ['Nina', 'And then you do it again the next week. Repetition is everything.', 30],
    ],
    pool: [
      ['Eli', 'Board game cafés are underrated. Strangers become friends by round 3.'],
      ['~Fox', 'I joined a pottery class to meet people and now I own 14 bowls.'],
      ['Chloe', 'Say yes to the second invite even if the first hangout was meh.'],
      ['~Lynx', 'Does anyone else feel weird always being the one who plans?'],
      ['Riley', 'Planning isn\'t needy. Someone has to do it, and people love the person who does.'],
    ],
  },
  {
    id: 'dating-burnout', emoji: '💘', topic: 'dating', title: 'Dating app burnout', members: 389, online: 23, allowAnon: true,
    about: 'Tired of the apps? Vent, compare notes, get honest takes.',
    seed: [
      ['Maya', 'Third app this year. Same 10 conversations on loop.', 120],
      ['~Owl', 'My new rule: if they don\'t suggest meeting within a week, I unmatch.', 110],
      ['Marcus', 'Honestly that rule would have saved me months.', 104],
      ['Sofia', 'Hot take: the apps aren\'t broken, our profiles are. Mine got way better after I changed my first photo.', 50],
      ['~Panda', 'What did you change it to?', 47],
      ['Sofia', 'Me laughing, outside, no sunglasses. That\'s it.', 45],
    ],
    pool: [
      ['Zara', 'A 2-week break helped me more than any profile tweak.'],
      ['~Koala', 'Is it bad that I open the app just to feel something lol'],
      ['Ava', 'Every "what are you looking for" convo should just be a prompt answer.'],
      ['~Wolf', 'Do openers about their prompts actually work better?'],
      ['Maya', 'Way better. "Hey" gets ignored, a question about their prompt gets a reply.'],
    ],
  },
  {
    id: 'shy-but-trying', emoji: '✨', topic: 'vibe', title: 'Shy but trying', members: 156, online: 8, allowAnon: true,
    about: 'Social anxiety, awkward silences, small wins. No judgment.',
    seed: [
      ['~Deer', 'Went to a party, talked to 2 people, left after 40 minutes. Counting it as a win.', 200],
      ['Chloe', 'That IS a win. Two more than zero.', 190],
      ['Eli', 'What works for me: arrive early. Small groups are way easier than walking into a full room.', 150],
      ['~Moth', 'How do you end a conversation without it being awkward?', 60],
      ['Noah', '"Gonna grab a drink, great talking to you!" Works every time.', 58],
    ],
    pool: [
      ['~Sparrow', 'Practicing small talk with baristas has genuinely helped me.'],
      ['Priya', 'Ask about something they just did. "How was your weekend" beats "what do you do".'],
      ['~Seal', 'Anyone else rehearse phone calls before making them?'],
      ['Nina', 'Every single time. You\'re not alone.'],
    ],
  },
  {
    id: 'work-real', emoji: '💼', topic: 'work', title: 'Work: no-BS advice', members: 97, online: 4, allowAnon: false,
    about: 'Promotions, managers, interviews. Names only in this group.',
    seed: [
      ['Leo', 'Asked my manager what I need to get promoted. Got an actual list for once.', 300],
      ['Marcus', 'Huge. Now send them a monthly update against that list.', 280],
      ['Priya', 'For speaking up in meetings: say the person\'s name first. "Leo, quick add to that." People stop for their name.', 90],
    ],
    pool: [
      ['Zara', 'Is it weird to ask for feedback after an interview rejection?'],
      ['Marcus', 'Not weird. Half won\'t answer, the other half will tell you something useful.'],
      ['Theo', 'Write down your wins every Friday. Review season gets so much easier.'],
    ],
  },
  // Group chats opened on asks in the feed
  {
    id: 'ask-t1', askId: 't1', emoji: '🤝', topic: 'friends', title: 'Why do my friendships fizzle out after a month?', host: 'Noah', members: 9, online: 3, allowAnon: true,
    about: 'Noah opened his ask up for a group chat.',
    seed: [
      ['Noah', 'Thanks for all the answers so far. Opened this up so we can talk it through.', 50],
      ['~Otter', 'Same boat. New city, everyone\'s friendly, nobody\'s a friend.', 44],
      ['Marisol', 'Noah, did you try the weekly thing yet?', 30],
      ['Noah', 'Starting Thursday. Invited 2 people from climbing.', 28],
    ],
    pool: [
      ['~Badger', 'Report back! Rooting for you.'],
      ['Theo', 'Thursday crew is how it starts.'],
      ['Chloe', 'Keep it the same time every week so nobody has to plan.'],
    ],
  },
  {
    id: 'ask-t7', askId: 't7', emoji: '💘', topic: 'dating', title: 'Every first date goes well but I never get a second one', host: 'Marcus', members: 14, online: 5, allowAnon: true,
    about: 'Marcus opened his ask up for a group chat.',
    seed: [
      ['Marcus', 'Opening this up because I want more than one take.', 80],
      ['~Swan', 'Do you ask them questions back, or just answer theirs?', 70],
      ['Marcus', '…mostly answer. Oh.', 69],
      ['Maya', 'There it is 😅', 68],
    ],
    pool: [
      ['Sofia', 'Plan date 2 at the end of date 1. Momentum is real.'],
      ['~Crane', 'Flirting isn\'t cringe if you\'re actually having fun.'],
      ['Zara', 'Also: put your phone away completely. People notice.'],
    ],
  },
].map((r) => ({ ...r, seed: r.seed.map(([who, text, minsAgo], i) => ({ id: `${r.id}-s${i}`, who, text, at: Date.now() - minsAgo * M })) }))

export const roomById = Object.fromEntries(ROOMS.map((r) => [r.id, r]))

// Chime-ins for groups the user starts (or opens on their own ask), by topic.
export const CHIME_POOL = {
  friends: [['~Otter', 'Relatable. Following this one.'], ['Riley', 'Recurring plans. Same day, same place. That\'s been my fix.'], ['~Hedgehog', 'Glad someone said this out loud.'], ['Chloe', 'Be the one who invites. Most people are waiting for someone to.']],
  vibe: [['~Moth', 'Felt this.'], ['Eli', 'Asking follow-up questions changed how people react to me.'], ['~Deer', 'You\'re probably way more likeable than you think.'], ['Nina', 'Eye contact and saying their name. Small things, big difference.']],
  dating: [['~Owl', 'Okay this is the realest thread today.'], ['Sofia', 'Specific beats clever, every time.'], ['~Koala', 'Same thing happened to me last month.'], ['Maya', 'Plan the next date before the current one ends.']],
  work: [['Marcus', 'Ask your manager directly. You\'ll be surprised what they say.'], ['Priya', 'Visibility matters as much as the work itself.'], ['Theo', 'Write it all down. Wins, feedback, everything.']],
  style: [['Zara', 'Fit first, trends second.'], ['~Lynx', 'A good haircut fixes half of it.'], ['Nina', 'Two great basics beat ten okay pieces.']],
  online: [['~Raccoon', 'Group chats are chaos, don\'t take it personally.'], ['Theo', 'Questions get replies. Links get reactions.'], ['Chloe', 'DM the people you actually want to talk to.']],
  life: [['~Sparrow', 'Needed this thread today.'], ['Riley', 'One small step this week. That\'s all.'], ['Eli', 'Tell someone your plan so they can check in.']],
}

export const REPLIES = [
  'Agree with this 👆',
  'Said it better than I could.',
  'Honestly this is the answer.',
  'Saving this.',
  'Needed to hear that today.',
]
export const GROUP_LIKE_KARMA = 3
