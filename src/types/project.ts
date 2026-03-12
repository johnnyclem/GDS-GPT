export type ProjectGenre = 
  | 'action' 
  | 'rpg' 
  | 'strategy' 
  | 'simulation' 
  | 'puzzle' 
  | 'adventure' 
  | 'sports' 
  | 'casual';

export type ProjectPlatform = 
  | 'pc' 
  | 'console' 
  | 'mobile' 
  | 'web';

export type ProjectStatus = 
  | 'concept' 
  | 'development' 
  | 'polish' 
  | 'testing' 
  | 'released';

export interface ProjectPoints {
  code: number;
  design: number;
  creativity: number;
  bugs: number;
  polish: number;
}

export interface ProjectRequirements {
  code: number;
  design: number;
  creativity: number;
  polish: number;
}

export interface Project {
  id: string;
  name: string;
  genre: ProjectGenre;
  platform: ProjectPlatform;
  status: ProjectStatus;
  progress: ProjectPoints;
  requirements: ProjectRequirements;
  assignedStaffIds: string[];
  startDate: Date;
  releaseDate: Date | null;
  score: number | null;
  hype: number;
  weeklySales: number;
  totalRevenue: number;
  reviewScore: number | null;
  isSequel: boolean;
  sequelToId: string | null;
  hallucinationBugs: number;
  aiContribution: number;
}

export interface Review {
  projectId: string;
  score: number;
  reviewer: string;
  comment: string;
  date: Date;
}
