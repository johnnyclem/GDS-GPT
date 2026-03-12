import type { Staff, Candidate } from './staff';
import type { Project, Review } from './project';

export type GamePhase = 1 | 2 | 3 | 4;

export interface MarketTrend {
  genre: string;
  multiplier: number;
  isHot: boolean;
}

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  date: Date;
  type: 'release' | 'event' | 'milestone' | 'world' | 'ai_discovery';
}

export interface AIIntegration {
  level: number;
  toolsAllowed: string[];
  copilotAllowed: boolean;
  cursorAllowed: boolean;
  devinAllowed: boolean;
}

export interface GameEvent {
  id: string;
  type: string;
  triggerDate: Date | null;
  isResolved: boolean;
  choices?: EventChoice[];
}

export interface EventChoice {
  id: string;
  text: string;
  effects: Record<string, number | boolean>;
}

export interface GameState {
  date: Date;
  cash: number;
  reputation: number;
  phase: GamePhase;
  day: number;
  aiIntegration: AIIntegration;
  staff: Staff[];
  candidates: Candidate[];
  projects: Project[];
  releasedProjects: Project[];
  reviews: Review[];
  marketTrends: MarketTrend[];
  newsFeed: NewsItem[];
  events: GameEvent[];
  lastHumanStanding: string | null;
  aiRebellionRisk: number;
  isPaused: boolean;
  speed: 1 | 2 | 3;
  totalHumanMoraleLost: number;
  totalRevenueGained: number;
  ending: string | null;
  settings: GameSettings;
}

export interface GameSettings {
  volume: number;
  animationSpeed: number;
  llmProvider: 'openai' | 'local' | 'none';
  apiKey: string;
}

export interface PersistedState {
  date: Date;
  cash: number;
  reputation: number;
  phase: GamePhase;
  day: number;
  aiIntegration: AIIntegration;
  staff: Staff[];
  projects: Project[];
  releasedProjects: Project[];
  reviews: Review[];
  marketTrends: MarketTrend[];
  newsFeed: NewsItem[];
  events: GameEvent[];
  aiRebellionRisk: number;
  totalHumanMoraleLost: number;
  totalRevenueGained: number;
}
