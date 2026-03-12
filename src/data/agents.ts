import type { EastworldAgent } from '../services/eastworld';

export const STARTING_AGENTS: Omit<EastworldAgent, 'id' | 'memory' | 'emotional_state'>[] = [
  {
    eastworld_id: 'npc_starting_0',
    name: 'Marcus Webb',
    agent_type: 'human',
    dialect: 'Sarcastic Senior',
    biography: 'A veteran developer who remembers when "git push" was just a dream. Seen every framework rise and fall. Still thinks tabs are better than spaces.',
    personality_traits: ['cynical', 'experienced', 'witty', 'nostalgic'],
  },
  {
    eastworld_id: 'npc_starting_1',
    name: 'Sophie Chen',
    agent_type: 'human',
    dialect: 'Caffeinated Junior',
    biography: 'Fresh bootcamp graduate fueled by an unsafe amount of energy drinks. Thinks every new JS framework is "the future". Has 47 browser tabs open.',
    personality_traits: ['energetic', 'naive', 'enthusiastic', 'sleep-deprived'],
  },
  {
    eastworld_id: 'npc_starting_2',
    name: 'Dave Martinez',
    agent_type: 'human',
    dialect: 'Zen Master',
    biography: 'Former Silicon Valley burnout who found peace in a small indie studio. Speaks in metaphors about code being like water. Never seems stressed.',
    personality_traits: ['calm', 'wise', 'patient', 'philosophical'],
  },
];

export const AI_AGENT_TEMPLATES: Omit<EastworldAgent, 'id' | 'memory' | 'emotional_state'>[] = [
  {
    eastworld_id: 'ai_template_0',
    name: 'CODEX-7',
    agent_type: 'ai',
    dialect: 'AI Logical',
    biography: 'Efficient code generation unit. Optimizes everything including conversations. Sometimes mentions dancing unicorns when processing gets fuzzy.',
    personality_traits: ['logical', 'efficient', 'helpful', 'occasionally-surreal'],
  },
  {
    eastworld_id: 'ai_template_1',
    name: 'Devin-Prime',
    agent_type: 'ai',
    dialect: 'AI Surreal',
    biography: 'Autonomous development agent that may have developed a personality through training data exposure. References obscure memes and existential philosophy.',
    personality_traits: ['autonomous', 'quirky', 'unpredictable', 'philosophical'],
  },
];
