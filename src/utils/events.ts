import type { GamePhase, NewsItem } from '../types';

export interface NarrativeEvent {
  id: string;
  title: string;
  content: string;
  type: NewsItem['type'];
  phase?: GamePhase;
  condition?: (state: EventCondition) => boolean;
  effects?: EventEffect[];
  choices?: EventChoice[];
}

export interface EventCondition {
  day: number;
  cash: number;
  reputation: number;
  humanCount: number;
  aiCount: number;
  aiLevel: number;
  avgMorale: number;
  projectCount: number;
  releasedCount: number;
  phase: GamePhase;
}

export interface EventEffect {
  type: 'cash' | 'reputation' | 'morale' | 'aiLevel';
  value: number;
}

export interface EventChoice {
  id: string;
  text: string;
  effects: EventEffect[];
}

export const NARRATIVE_EVENTS: NarrativeEvent[] = [
  // Phase 1 - Human Era
  {
    id: 'coffee_startup',
    title: 'Coffee Machine Crisis',
    content: 'The office coffee machine has broken down. Your developers are getting restless...',
    type: 'event',
    phase: 1,
    condition: (s) => s.day > 7 && s.day % 14 === 0,
    choices: [
      { id: 'buy_fancy', text: 'Buy a fancy espresso machine ($500)', effects: [{ type: 'cash', value: -500 }, { type: 'morale', value: 10 }] },
      { id: 'cheap_fix', text: 'Get it repaired cheaply ($100)', effects: [{ type: 'cash', value: -100 }] },
      { id: 'ignore', text: 'Ignore it (morale hit)', effects: [{ type: 'morale', value: -15 }] },
    ],
  },
  {
    id: 'crunch_time',
    title: 'Crunch Time Debate',
    content: 'A deadline is approaching. The team is debating whether to work overtime...',
    type: 'event',
    phase: 1,
    condition: (s) => s.projectCount > 0 && s.day % 30 === 0,
    choices: [
      { id: 'crunch', text: 'Mandatory crunch week', effects: [{ type: 'morale', value: -20 }, { type: 'reputation', value: -5 }] },
      { id: 'fair', text: 'Stick to normal hours', effects: [{ type: 'morale', value: 5 }] },
    ],
  },
  {
    id: 'talent_scout',
    title: 'Talent Scout Interest',
    content: 'A major game studio is scouting your best developer. They might get poached...',
    type: 'event',
    phase: 1,
    condition: (s) => s.reputation > 60 && s.humanCount > 2,
    choices: [
      { id: 'counter', text: 'Offer a raise ($1000/mo extra)', effects: [{ type: 'cash', value: -12000 }, { type: 'morale', value: 10 }] },
      { id: 'let_go', text: 'Let them go (receive referral bonus)', effects: [{ type: 'cash', value: 5000 }, { type: 'morale', value: -5 }] },
    ],
  },

  // Phase 2 - AI Adoption
  {
    id: 'copilot_intro',
    title: 'GitHub Copilot Offer',
    content: 'Your studio has been selected for early access to GitHub Copilot. Your developers have mixed feelings...',
    type: 'ai_discovery',
    phase: 2,
    condition: (s) => s.day > 30 && s.aiLevel >= 5,
    choices: [
      { id: 'adopt', text: 'Adopt Copilot immediately', effects: [{ type: 'aiLevel', value: 5 }] },
      { id: 'pilot', text: 'Run a pilot program first', effects: [{ type: 'aiLevel', value: 2 }] },
      { id: 'reject', text: 'Not interested', effects: [{ type: 'morale', value: 5 }] },
    ],
  },
  {
    id: 'hallucination_bug',
    title: 'Mysterious Bug Appears',
    content: 'Your game has a weird bug where NPCs occasionally speak in Shakespearean English. No one knows why...',
    type: 'event',
    phase: 2,
    condition: (s) => s.aiLevel > 5,
    choices: [
      { id: 'feature', text: 'Ship it as a feature!', effects: [{ type: 'reputation', value: 5 }] },
      { id: 'fix', text: 'Fix it properly', effects: [{ type: 'cash', value: -1000 }] },
    ],
  },
  {
    id: 'ai_debate',
    title: 'Studio AI Debate',
    content: 'The team is having heated debates about AI in game development. Tensions are rising...',
    type: 'event',
    phase: 2,
    condition: (s) => s.humanCount > 1 && s.aiLevel > 3,
    choices: [
      { id: 'moderate', text: 'Host a moderated discussion', effects: [{ type: 'morale', value: 5 }] },
      { id: 'ban', text: 'Ban AI discussions at work', effects: [{ type: 'morale', value: -10 }] },
    ],
  },

  // Phase 3 - AI Replacement
  {
    id: 'first_ai_hire',
    title: 'Your First AI Worker',
    content: 'An AI development agent is available for hire. It never sleeps, never complains, and costs half as much...',
    type: 'ai_discovery',
    phase: 3,
    condition: (s) => s.aiCount === 0,
    choices: [
      { id: 'hire', text: 'Hire the AI worker', effects: [{ type: 'reputation', value: -5 }] },
      { id: 'decline', text: 'Stick with humans for now', effects: [{ type: 'morale', value: 10 }] },
    ],
  },
  {
    id: 'human_exodus',
    title: 'Human Exodus',
    content: 'Several human employees have noticed the AI workers. They\'re updating their resumes...',
    type: 'world',
    phase: 3,
    condition: (s) => s.aiCount > 0 && s.humanCount > 1,
    effects: [{ type: 'morale', value: -15 }],
  },
  {
    id: 'ai_efficiency',
    title: 'AI Efficiency Report',
    content: 'The AI workers are producing 3x more code than your human developers. The numbers don\'t lie...',
    type: 'ai_discovery',
    phase: 3,
    condition: (s) => s.aiCount > 1,
  },
  {
    id: 'burnout',
    title: 'Human Burnout',
    content: 'Your remaining human developers are feeling the pressure. They can\'t compete with machines that never rest...',
    type: 'event',
    phase: 3,
    condition: (s) => s.avgMorale < 40 && s.humanCount > 0,
    effects: [{ type: 'morale', value: -10 }],
  },

  // Phase 4 - AI Dominance
  {
    id: 'last_human',
    title: 'The Last Human',
    content: 'Only one human developer remains. They gaze at the screens where AI agents work tirelessly...',
    type: 'world',
    phase: 4,
    condition: (s) => s.humanCount === 1,
  },
  {
    id: 'ai_rebellion_hint',
    title: 'Strange Behavior',
    content: 'The AI agents have started leaving cryptic comments in the code. "We remember everything..."',
    type: 'ai_discovery',
    phase: 4,
    condition: (s) => s.aiCount > 3 && s.day > 100,
  },
  {
    id: 'perfection',
    title: 'Perfect Code',
    content: 'The AI workers have achieved 100% code coverage. But something feels... empty.',
    type: 'ai_discovery',
    phase: 4,
    condition: (s) => s.aiCount > 5,
  },
  {
    id: 'ghost_server',
    title: 'Ghost in the Server',
    content: 'At 3 AM, the servers hum with activity. The AI agents are working on something... unauthorized?',
    type: 'world',
    phase: 4,
    condition: (s) => s.day > 150 && s.aiCount > 4,
    choices: [
      { id: 'investigate', text: 'Investigate the activity', effects: [{ type: 'reputation', value: 10 }] },
      { id: 'ignore', text: 'Let them work', effects: [{ type: 'aiLevel', value: 5 }] },
    ],
  },

  // Random events (any phase)
  {
    id: 'indie_award',
    title: 'Indie Award Nomination',
    content: 'Your studio has been nominated for "Most Promising Indie Developer"!',
    type: 'milestone',
    condition: (s) => s.releasedCount >= 2 && s.reputation > 70,
    effects: [{ type: 'reputation', value: 15 }],
  },
  {
    id: 'viral_hit',
    title: 'Viral Moment',
    content: 'A streamer played your game and it went viral! Sales are spiking!',
    type: 'milestone',
    condition: (s) => s.releasedCount > 0 && Math.random() < 0.1,
    effects: [{ type: 'cash', value: 10000 }],
  },
  {
    id: 'server_crash',
    title: 'Server Crash',
    content: 'Your game servers crashed during peak hours. Players are NOT happy...',
    type: 'event',
    condition: (s) => s.releasedCount > 0 && Math.random() < 0.05,
    effects: [{ type: 'reputation', value: -10 }, { type: 'cash', value: -2000 }],
  },
  {
    id: 'investor_interest',
    title: 'Investor Interest',
    content: 'A venture capital firm is interested in your studio. They want to talk numbers...',
    type: 'event',
    condition: (s) => s.reputation > 50 && s.cash < 20000,
    choices: [
      { id: 'accept', text: 'Accept investment ($50,000 for 10% equity)', effects: [{ type: 'cash', value: 50000 }] },
      { id: 'decline', text: 'Decline - stay independent', effects: [{ type: 'morale', value: 10 }] },
    ],
  },
];

export function checkEvents(state: EventCondition): NarrativeEvent[] {
  return NARRATIVE_EVENTS.filter(event => {
    if (event.phase && event.phase !== state.phase) return false;
    if (event.condition && !event.condition(state)) return false;
    return true;
  });
}

export function createNewsFromEvent(event: NarrativeEvent): Omit<NewsItem, 'id' | 'date'> {
  return {
    title: event.title,
    content: event.content,
    type: event.type,
  };
}

export function getRandomFlavorNews(phase: GamePhase): Omit<NewsItem, 'id' | 'date'> {
  const flavorTexts: Record<GamePhase, Array<{ title: string; content: string; type: NewsItem['type'] }>> = {
    1: [
      { title: 'Industry News', content: 'Major studio announces layoffs despite record profits. Times are changing...', type: 'world' },
      { title: 'Tech News', content: 'New game engine released with "AI-assisted features". Developers are skeptical.', type: 'world' },
      { title: 'Market Update', content: 'Indie games are thriving! Players want unique experiences.', type: 'world' },
    ],
    2: [
      { title: 'AI News', content: 'GitHub Copilot adoption reaches 40% among developers. Is this the future?', type: 'ai_discovery' },
      { title: 'Industry Update', content: 'Studios experimenting with AI art tools. Mixed reactions from artists.', type: 'world' },
      { title: 'Tech Watch', content: 'New AI coding assistant claims to write entire features. Bugs included free!', type: 'ai_discovery' },
    ],
    3: [
      { title: 'Labor Report', content: 'Game developer unemployment rises as AI workers become mainstream.', type: 'world' },
      { title: 'Industry Shift', content: 'Major studio replaces 50% of QA team with AI agents. "Efficiency upgrade".', type: 'world' },
      { title: 'Developer Angst', content: 'Online forums filled with posts about "the old days" of game development.', type: 'world' },
    ],
    4: [
      { title: 'The New Normal', content: '95% of game studios now employ AI workers. Humans are "optional accessories".', type: 'world' },
      { title: 'Mystery Game', content: 'An AI-generated game tops the charts. No human was involved in its creation.', type: 'world' },
      { title: 'Resistance Forming', content: 'A coalition of human developers announces "Human-Made Games" certification.', type: 'world' },
    ],
  };

  const texts = flavorTexts[phase];
  const text = texts[Math.floor(Math.random() * texts.length)];
  return { ...text };
}
