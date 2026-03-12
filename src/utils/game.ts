import type { Staff, MarketTrend, SkillLevel } from '../types';

export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

const STARTING_STAFF_NAMES = [
  { name: 'Marcus Webb', dialect: 'Sarcastic Senior', role: 'developer' as const },
  { name: 'Sophie Chen', dialect: 'Caffeinated Junior', role: 'designer' as const },
  { name: 'Dave Martinez', dialect: 'Zen Master', role: 'producer' as const },
];

export function getInitialStaff(): Staff[] {
  return STARTING_STAFF_NAMES.map((s, i) => ({
    id: generateId(),
    eastworldId: `npc_starting_${i}`,
    name: s.name,
    type: 'human' as const,
    role: s.role,
    skills: {
      programming: (2 + Math.floor(Math.random() * 3)) as SkillLevel,
      design: (2 + Math.floor(Math.random() * 3)) as SkillLevel,
      creativity: (2 + Math.floor(Math.random() * 3)) as SkillLevel,
      speed: (2 + Math.floor(Math.random() * 2)) as SkillLevel,
      debugging: (2 + Math.floor(Math.random() * 2)) as SkillLevel,
    },
    salary: 3500 + Math.floor(Math.random() * 1500),
    morale: 100,
    assignedProjectId: null,
    aiTools: [],
    isAugmented: false,
    hireDate: new Date(2024, 0, 1),
    biography: `A veteran ${s.role} with a ${s.dialect.toLowerCase()} attitude.`,
    dialect: s.dialect,
    avatar: s.role === 'designer' ? '🎨' : s.role === 'producer' ? '📋' : '💻',
    isBot: false,
    bugMultiplier: 1,
  }));
}

const GENRES = [
  'action', 'rpg', 'strategy', 'simulation', 
  'puzzle', 'adventure', 'sports', 'casual'
];

export function getInitialMarketTrends(): MarketTrend[] {
  return GENRES.map((genre, i) => ({
    genre,
    multiplier: 0.8 + Math.random() * 0.4,
    isHot: i < 2,
  }));
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
}

export function getSkillColor(level: SkillLevel): string {
  const colors = {
    1: 'bg-red-500',
    2: 'bg-orange-500',
    3: 'bg-yellow-500',
    4: 'bg-green-500',
    5: 'bg-emerald-400',
  };
  return colors[level];
}

export function getMoraleColor(morale: number): string {
  if (morale >= 70) return 'text-green-400';
  if (morale >= 40) return 'text-yellow-400';
  return 'text-red-400';
}
