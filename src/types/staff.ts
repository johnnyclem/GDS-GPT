export type StaffType = 'human' | 'ai';
export type StaffRole = 'developer' | 'designer' | 'producer' | 'writer' | 'sound';
export type SkillLevel = 1 | 2 | 3 | 4 | 5;

export interface StaffSkills {
  programming: SkillLevel;
  design: SkillLevel;
  creativity: SkillLevel;
  speed: SkillLevel;
  debugging: SkillLevel;
}

export interface AITool {
  id: string;
  name: string;
  type: 'copilot' | 'cursor' | 'claude' | 'gpt4' | 'devin' | 'custom';
  strength: number;
  hallucinationRate: number;
  iconEmoji: string;
  description: string;
}

export interface Staff {
  id: string;
  eastworldId: string;
  name: string;
  type: StaffType;
  role: StaffRole;
  skills: StaffSkills;
  salary: number;
  morale: number;
  assignedProjectId: string | null;
  aiTools: AITool[];
  isAugmented: boolean;
  hireDate: Date;
  biography: string;
  dialect: string;
  avatar: string;
  isBot: boolean;
  bugMultiplier: number;
}

export interface Candidate {
  id: string;
  eastworldId: string;
  name: string;
  type: StaffType;
  role: StaffRole;
  skills: StaffSkills;
  salary: number;
  biography: string;
  dialect: string;
  avatar: string;
}
