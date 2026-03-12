import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  GameState, 
  Staff, 
  Project, 
  Candidate, 
  NewsItem, 
  GamePhase,
  AIIntegration,
} from '../types';
import { generateId, getInitialStaff, getInitialMarketTrends } from '../utils/game';

interface GameStore extends GameState {
  tick: () => void;
  hireStaff: (candidateId: string) => void;
  fireStaff: (staffId: string) => void;
  assignStaffToProject: (staffId: string, projectId: string | null) => void;
  createProject: (project: Omit<Project, 'id' | 'status' | 'progress' | 'startDate' | 'releaseDate' | 'score' | 'hype' | 'weeklySales' | 'totalRevenue' | 'reviewScore' | 'isSequel' | 'sequelToId' | 'hallucinationBugs' | 'aiContribution'>) => void;
  releaseProject: (projectId: string) => void;
  generateCandidates: () => void;
  dismissCandidate: (candidateId: string) => void;
  addCash: (amount: number) => void;
  spendCash: (amount: number) => boolean;
  addNews: (news: Omit<NewsItem, 'id' | 'date'>) => void;
  setPaused: (paused: boolean) => void;
  setSpeed: (speed: 1 | 2 | 3) => void;
  toggleAIAugmentation: (staffId: string) => void;
  resolveEvent: (eventId: string, choiceId: string) => void;
  resetGame: () => void;
  updateSettings: (settings: Partial<GameState['settings']>) => void;
  advancePhase: () => void;
}

const initialAIIntegration: AIIntegration = {
  level: 0,
  toolsAllowed: [],
  copilotAllowed: false,
  cursorAllowed: false,
  devinAllowed: false,
};

const initialState: GameState = {
  date: new Date(2024, 0, 1),
  cash: 50000,
  reputation: 50,
  phase: 1,
  day: 1,
  aiIntegration: initialAIIntegration,
  staff: getInitialStaff(),
  candidates: [],
  projects: [],
  releasedProjects: [],
  reviews: [],
  marketTrends: getInitialMarketTrends(),
  newsFeed: [{
    id: 'welcome',
    title: 'Welcome to Your Game Studio!',
    content: 'You\'ve just founded your indie game studio. Time to make some games!',
    date: new Date(2024, 0, 1),
    type: 'milestone',
  }],
  events: [],
  lastHumanStanding: null,
  aiRebellionRisk: 0,
  isPaused: false,
  speed: 1,
  totalHumanMoraleLost: 0,
  totalRevenueGained: 0,
  ending: null,
  settings: {
    volume: 0.5,
    animationSpeed: 1,
    llmProvider: 'none',
    apiKey: '',
  },
};

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      tick: () => {
        const state = get();
        if (state.isPaused) return;

        const newDate = new Date(state.date);
        newDate.setDate(newDate.getDate() + 1);
        const newDay = state.day + 1;

        set({ date: newDate, day: newDay });

        // Process project progress
        const updatedProjects = state.projects.map(project => {
          const assignedStaff = state.staff.filter(s => s.assignedProjectId === project.id);
          
          let codeGain = 0;
          let designGain = 0;
          let creativityGain = 0;
          let bugGain = 0;

          assignedStaff.forEach(staff => {
            const speedMultiplier = staff.isAugmented ? (1 + (state.aiIntegration.level * 0.1)) : 1;
            const hallucinationChance = staff.isAugmented ? getHallucinationChance(staff, state.aiIntegration.level) : 0;

            codeGain += staff.skills.programming * speedMultiplier * (staff.isBot ? 1.5 : 1);
            designGain += staff.skills.design * speedMultiplier * (staff.isBot ? 1.5 : 1);
            creativityGain += staff.skills.creativity * (staff.isAugmented ? 0.7 : 1);
            
            if (Math.random() < hallucinationChance) {
              bugGain += 1;
            }
          });

          return {
            ...project,
            progress: {
              ...project.progress,
              code: project.progress.code + codeGain,
              design: project.progress.design + designGain,
              creativity: project.progress.creativity + creativityGain,
              bugs: Math.max(0, project.progress.bugs + bugGain - 0.5),
            },
          };
        });

        // Check for project completion
        updatedProjects.forEach(project => {
          if (
            project.progress.code >= project.requirements.code &&
            project.progress.design >= project.requirements.design &&
            project.status === 'development'
          ) {
            set(state => ({
              projects: state.projects.map(p =>
                p.id === project.id ? { ...p, status: 'testing' as const } : p
              ),
            }));
          }
        });

        // Process weekly sales for released projects
        if (newDay % 7 === 0) {
          const salesRevenue = state.releasedProjects.reduce((total, project) => {
            const baseSales = 1000;
            const scoreMultiplier = (project.reviewScore || 50) / 50;
            const hypeMultiplier = 1 + (project.hype * 0.1);
            const weeklyRevenue = Math.floor(baseSales * scoreMultiplier * hypeMultiplier);
            return total + weeklyRevenue;
          }, 0);

          set(state => ({
            cash: state.cash + salesRevenue,
            totalRevenueGained: state.totalRevenueGained + salesRevenue,
          }));
        }

        // Monthly market trend changes
        if (newDate.getDate() === 1 && newDay > 1) {
          set(state => ({
            marketTrends: state.marketTrends.map(trend => ({
              ...trend,
              isHot: Math.random() > 0.7,
              multiplier: 0.8 + Math.random() * 0.4,
            })),
          }));
        }

        // Pay salaries monthly
        if (newDate.getDate() === 1 && newDay > 1) {
          const totalSalaries = state.staff.reduce((total, staff) => total + staff.salary, 0);
          set(state => ({ cash: state.cash - totalSalaries }));
        }

        // Morale decay for humans
        set(state => ({
          staff: state.staff.map(s => {
            if (s.type === 'human') {
              const moraleDecay = s.isAugmented ? 2 : 0.5;
              const newMorale = Math.max(0, s.morale - moraleDecay);
              return { 
                ...s, 
                morale: newMorale,
              };
            }
            return s;
          }),
          totalHumanMoraleLost: state.totalHumanMoraleLost + 
            state.staff.filter(s => s.type === 'human')
              .reduce((total, s) => total + (s.isAugmented ? 1.5 : 0.5), 0),
        }));

        // Check for phase transitions
        checkPhaseTransition(set, get);

        set({ projects: updatedProjects });
      },

      hireStaff: (candidateId) => {
        const state = get();
        const candidate = state.candidates.find(c => c.id === candidateId);
        if (!candidate || state.cash < candidate.salary * 2) return;

        const newStaff: Staff = {
          ...candidate,
          assignedProjectId: null,
          aiTools: [],
          isAugmented: false,
          hireDate: new Date(state.date),
          bugMultiplier: 1,
          morale: 100,
          isBot: candidate.type === 'ai',
        };

        set(state => ({
          staff: [...state.staff, newStaff],
          candidates: state.candidates.filter(c => c.id !== candidateId),
          cash: state.cash - candidate.salary * 2,
          newsFeed: [
            {
              id: generateId(),
              title: `${candidate.name} joins the team!`,
              content: `${candidate.name} has been hired as a ${candidate.role}. Welcome aboard!`,
              date: new Date(state.date),
              type: 'milestone' as const,
            },
            ...state.newsFeed,
          ],
        }));
      },

      fireStaff: (staffId) => {
        set(state => ({
          staff: state.staff.filter(s => s.id !== staffId),
          projects: state.projects.map(p => ({
            ...p,
            assignedStaffIds: p.assignedStaffIds.filter(id => id !== staffId),
          })),
        }));
      },

      assignStaffToProject: (staffId, projectId) => {
        set(state => ({
          staff: state.staff.map(s =>
            s.id === staffId ? { ...s, assignedProjectId: projectId } : s
          ),
          projects: state.projects.map(p => {
            if (projectId === p.id) {
              return {
                ...p,
                assignedStaffIds: p.assignedStaffIds.includes(staffId)
                  ? p.assignedStaffIds
                  : [...p.assignedStaffIds, staffId],
              };
            }
            return {
              ...p,
              assignedStaffIds: p.assignedStaffIds.filter(id => id !== staffId),
            };
          }),
        }));
      },

      createProject: (projectData) => {
        const state = get();
        const newProject: Project = {
          ...projectData,
          id: generateId(),
          status: 'development',
          progress: {
            code: 0,
            design: 0,
            creativity: 0,
            bugs: 0,
            polish: 0,
          },
          startDate: new Date(state.date),
          releaseDate: null,
          score: null,
          hype: 10,
          weeklySales: 0,
          totalRevenue: 0,
          reviewScore: null,
          isSequel: false,
          sequelToId: null,
          hallucinationBugs: 0,
          aiContribution: 0,
        };

        set(state => ({
          projects: [...state.projects, newProject],
          cash: state.cash - 5000,
          newsFeed: [
            {
              id: generateId(),
              title: `New Project: ${newProject.name}`,
              content: `Development has begun on ${newProject.name} for ${newProject.platform}!`,
              date: new Date(state.date),
              type: 'milestone' as const,
            },
            ...state.newsFeed,
          ],
        }));
      },

      releaseProject: (projectId) => {
        const state = get();
        const project = state.projects.find(p => p.id === projectId);
        if (!project) return;

        const score = calculateProjectScore(project, state.staff, state.aiIntegration.level);
        const reviewScore = calculateReviewScore(score, project.hallucinationBugs);

        const releasedProject: Project = {
          ...project,
          status: 'released',
          releaseDate: new Date(state.date),
          score,
          reviewScore,
        };

        set(state => ({
          projects: state.projects.filter(p => p.id !== projectId),
          releasedProjects: [...state.releasedProjects, releasedProject],
          staff: state.staff.map(s =>
            s.assignedProjectId === projectId ? { ...s, assignedProjectId: null } : s
          ),
          reputation: state.reputation + Math.floor((reviewScore - 50) / 5),
          newsFeed: [
            {
              id: generateId(),
              title: `${project.name} Released!`,
              content: `${project.name} has been released! Review score: ${reviewScore}/100`,
              date: new Date(state.date),
              type: 'release' as const,
            },
            ...state.newsFeed,
          ],
        }));
      },

      generateCandidates: () => {
        const state = get();
        const newCandidates = generateNewCandidates(3, state.phase);
        set({ candidates: [...state.candidates, ...newCandidates] });
      },

      dismissCandidate: (candidateId) => {
        set(state => ({
          candidates: state.candidates.filter(c => c.id !== candidateId),
        }));
      },

      addCash: (amount) => {
        set(state => ({ cash: state.cash + amount }));
      },

      spendCash: (amount) => {
        const state = get();
        if (state.cash >= amount) {
          set(state => ({ cash: state.cash - amount }));
          return true;
        }
        return false;
      },

      addNews: (news) => {
        set(state => ({
          newsFeed: [
            {
              ...news,
              id: generateId(),
              date: new Date(state.date),
            },
            ...state.newsFeed,
          ],
        }));
      },

      setPaused: (paused) => {
        set({ isPaused: paused });
      },

      setSpeed: (speed) => {
        set({ speed });
      },

      toggleAIAugmentation: (staffId) => {
        set(state => ({
          staff: state.staff.map(s =>
            s.id === staffId ? { ...s, isAugmented: !s.isAugmented } : s
          ),
        }));
      },

      resolveEvent: (eventId) => {
        set(state => ({
          events: state.events.map(e =>
            e.id === eventId ? { ...e, isResolved: true } : e
          ),
        }));
      },

      resetGame: () => {
        set(initialState);
      },

      updateSettings: (settings) => {
        set(state => ({
          settings: { ...state.settings, ...settings },
        }));
      },

      advancePhase: () => {
        set(state => {
          const newPhase = Math.min(4, state.phase + 1) as GamePhase;
          return { phase: newPhase };
        });
      },
    }),
    {
      name: 'ai-dev-takeover-save',
      partialize: (state) => ({
        date: state.date,
        cash: state.cash,
        reputation: state.reputation,
        phase: state.phase,
        day: state.day,
        aiIntegration: state.aiIntegration,
        staff: state.staff,
        projects: state.projects,
        releasedProjects: state.releasedProjects,
        reviews: state.reviews,
        marketTrends: state.marketTrends,
        newsFeed: state.newsFeed.slice(0, 50),
        events: state.events,
        aiRebellionRisk: state.aiRebellionRisk,
        totalHumanMoraleLost: state.totalHumanMoraleLost,
        totalRevenueGained: state.totalRevenueGained,
      }),
    }
  )
);

function getHallucinationChance(staff: Staff, aiLevel: number): number {
  if (!staff.isAugmented || staff.aiTools.length === 0) return 0;
  const baseChance = 0.05;
  const toolChance = staff.aiTools.reduce((total, tool) => total + tool.hallucinationRate, 0);
  return baseChance + (toolChance * aiLevel * 0.01);
}

function calculateProjectScore(project: Project, _staff: Staff[], aiLevel: number): number {
  const codeScore = Math.min(100, (project.progress.code / project.requirements.code) * 100);
  const designScore = Math.min(100, (project.progress.design / project.requirements.design) * 100);
  const creativityScore = Math.min(100, (project.progress.creativity / project.requirements.creativity) * 100);
  const bugPenalty = project.progress.bugs * 2;
  
  const baseScore = (codeScore + designScore + creativityScore) / 3;
  const aiBonus = project.aiContribution * 0.1 * aiLevel;
  
  return Math.max(0, Math.min(100, baseScore - bugPenalty + aiBonus));
}

function calculateReviewScore(projectScore: number, hallucinationBugs: number): number {
  const hallucinationPenalty = hallucinationBugs * 5;
  return Math.max(0, Math.min(100, Math.round(projectScore - hallucinationPenalty)));
}

type SetFunction = (partial: Partial<GameState>) => void;

function checkPhaseTransition(set: SetFunction, get: () => GameStore) {
  const state = get();
  
  if (state.phase === 1 && state.aiIntegration.level >= 10) {
    set({ phase: 2 as GamePhase });
    get().addNews({
      title: 'AI Tools Gaining Traction',
      content: 'More studios are adopting AI assistants. The industry is changing...',
      type: 'ai_discovery',
    });
  }
  
  if (state.phase === 2 && state.staff.filter(s => s.type === 'ai').length >= 3) {
    set({ phase: 3 as GamePhase });
    get().addNews({
      title: 'The AI Workforce',
      content: 'AI workers are becoming common. Human developers grow concerned.',
      type: 'world',
    });
  }
  
  if (state.phase === 3 && state.staff.filter(s => s.type === 'human').length <= 1) {
    set({ phase: 4 as GamePhase });
    get().addNews({
      title: 'The Last Human',
      content: 'Almost everyone has been replaced. The machines run the show now.',
      type: 'world',
    });
  }
}

function generateNewCandidates(count: number, phase: GamePhase): Candidate[] {
  const names = ['Alex Chen', 'Jordan Lee', 'Sam Taylor', 'Morgan Reed', 'Casey Kim', 'Riley Park'];
  const dialects = ['Sarcastic Senior', 'Caffeinated Junior', 'Zen Master', 'Panic Prone', 'Over Enthusiastic'];
  const roles = ['developer', 'designer', 'producer', 'writer', 'sound'] as const;
  
  return Array.from({ length: count }, () => ({
    id: generateId(),
    eastworldId: `npc_${generateId()}`,
    name: names[Math.floor(Math.random() * names.length)],
    type: phase >= 3 && Math.random() > 0.5 ? 'ai' as const : 'human' as const,
    role: roles[Math.floor(Math.random() * roles.length)],
    skills: {
      programming: (Math.floor(Math.random() * 5) + 1) as 1|2|3|4|5,
      design: (Math.floor(Math.random() * 5) + 1) as 1|2|3|4|5,
      creativity: (Math.floor(Math.random() * 5) + 1) as 1|2|3|4|5,
      speed: (Math.floor(Math.random() * 5) + 1) as 1|2|3|4|5,
      debugging: (Math.floor(Math.random() * 5) + 1) as 1|2|3|4|5,
    },
    salary: 3000 + Math.floor(Math.random() * 5000),
    biography: 'A talented developer looking for new opportunities.',
    dialect: dialects[Math.floor(Math.random() * dialects.length)],
    avatar: '👤',
  }));
}
