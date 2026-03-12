import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useSound } from '../../hooks';
import { Plus, Play, Users, Bug, Zap } from 'lucide-react';
import type { ProjectGenre, ProjectPlatform, Project } from '../../types';

const GENRES: ProjectGenre[] = ['action', 'rpg', 'strategy', 'simulation', 'puzzle', 'adventure', 'sports', 'casual'];
const PLATFORMS: ProjectPlatform[] = ['pc', 'console', 'mobile', 'web'];

export function ProjectList() {
  const { projects, releasedProjects, staff, createProject, releaseProject, assignStaffToProject } = useGameStore();
  const { playClick, playSuccess, playCoin } = useSound();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const activeProjects = projects.filter(p => p.status !== 'released');

  const handleCreateProject = (data: Parameters<typeof createProject>[0]) => {
    playSuccess();
    createProject(data);
    setShowCreateModal(false);
  };

  const handleReleaseProject = (projectId: string) => {
    playCoin();
    releaseProject(projectId);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Projects</h2>
        <button
          onClick={() => {
            playClick();
            setShowCreateModal(true);
          }}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={18} />
          New Project
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">In Development ({activeProjects.length})</h3>
          <div className="space-y-3">
            {activeProjects.map((project) => (
              <div 
                key={project.id} 
                className="bg-gray-700 rounded-lg p-4 cursor-pointer hover:bg-gray-600 transition-colors"
                onClick={() => {
                  playClick();
                  setSelectedProject(project);
                }}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{project.name}</h4>
                    <div className="text-xs text-gray-400 capitalize">
                      {project.genre} • {project.platform}
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${
                    project.status === 'testing' ? 'bg-yellow-600' : 'bg-blue-600'
                  }`}>
                    {project.status}
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  <ProgressBar 
                    label="Code" 
                    current={project.progress.code} 
                    max={project.requirements.code} 
                    color="blue"
                  />
                  <ProgressBar 
                    label="Design" 
                    current={project.progress.design} 
                    max={project.requirements.design} 
                    color="purple"
                  />
                </div>

                <div className="mt-2 flex items-center gap-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <Users size={12} />
                    {project.assignedStaffIds.length} staff
                  </span>
                  {project.progress.bugs > 0 && (
                    <span className="flex items-center gap-1 text-red-400">
                      <Bug size={12} />
                      {Math.round(project.progress.bugs)} bugs
                    </span>
                  )}
                  {project.hallucinationBugs > 0 && (
                    <span className="flex items-center gap-1 text-cyan-400">
                      <Zap size={12} />
                      {project.hallucinationBugs} AI bugs
                    </span>
                  )}
                </div>

                {project.status === 'testing' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReleaseProject(project.id);
                    }}
                    className="mt-3 w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 px-3 py-2 rounded text-sm transition-colors"
                  >
                    <Play size={14} />
                    Release Game
                  </button>
                )}
              </div>
            ))}
            {activeProjects.length === 0 && (
              <p className="text-gray-400 text-sm">No active projects. Create one!</p>
            )}
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">Released ({releasedProjects.length})</h3>
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {releasedProjects.map((project) => (
              <div key={project.id} className="bg-gray-700 rounded-lg p-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-medium">{project.name}</span>
                    <div className="text-xs text-gray-400 capitalize">
                      {project.genre} • {project.platform}
                    </div>
                  </div>
                  <div className={`text-lg font-bold ${
                    (project.reviewScore || 0) >= 80 ? 'text-emerald-400' :
                    (project.reviewScore || 0) >= 60 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {project.reviewScore}/100
                  </div>
                </div>
                <div className="mt-1 text-xs text-gray-400">
                  Revenue: ${project.totalRevenue.toLocaleString()}
                </div>
              </div>
            ))}
            {releasedProjects.length === 0 && (
              <p className="text-gray-400 text-sm">No games released yet.</p>
            )}
          </div>
        </div>
      </div>

      {showCreateModal && (
        <CreateProjectModal
          onClose={() => {
            playClick();
            setShowCreateModal(false);
          }}
          onCreate={handleCreateProject}
        />
      )}

      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          staff={staff}
          onAssign={(staffId, projectId) => {
            playClick();
            assignStaffToProject(staffId, projectId);
          }}
          onClose={() => {
            playClick();
            setSelectedProject(null);
          }}
        />
      )}
    </div>
  );
}

interface ProgressBarProps {
  label: string;
  current: number;
  max: number;
  color: 'blue' | 'purple' | 'green' | 'red';
}

function ProgressBar({ label, current, max, color }: ProgressBarProps) {
  const percent = Math.min(100, (current / max) * 100);
  const colorClass = {
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
  }[color];

  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-400">{label}</span>
        <span>{Math.round(current)}/{max}</span>
      </div>
      <div className="h-2 bg-gray-600 rounded-full overflow-hidden">
        <div 
          className={`h-full ${colorClass} transition-all`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

interface ProjectCreateInput {
  name: string;
  genre: ProjectGenre;
  platform: ProjectPlatform;
  assignedStaffIds: string[];
  requirements: {
    code: number;
    design: number;
    creativity: number;
    polish: number;
  };
}

interface CreateProjectModalProps {
  onClose: () => void;
  onCreate: (project: ProjectCreateInput) => void;
}

function CreateProjectModal({ onClose, onCreate }: CreateProjectModalProps) {
  const [name, setName] = useState('');
  const [genre, setGenre] = useState<ProjectGenre>('action');
  const [platform, setPlatform] = useState<ProjectPlatform>('pc');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onCreate({
      name: name.trim(),
      genre,
      platform,
      assignedStaffIds: [],
      requirements: {
        code: 100 + Math.floor(Math.random() * 100),
        design: 80 + Math.floor(Math.random() * 80),
        creativity: 50 + Math.floor(Math.random() * 50),
        polish: 30 + Math.floor(Math.random() * 30),
      },
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <h3 className="text-xl font-bold mb-4">Create New Project</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Game Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-700 rounded px-3 py-2 text-white"
              placeholder="Enter game name..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Genre</label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value as ProjectGenre)}
              className="w-full bg-gray-700 rounded px-3 py-2 text-white"
            >
              {GENRES.map((g) => (
                <option key={g} value={g} className="capitalize">{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as ProjectPlatform)}
              className="w-full bg-gray-700 rounded px-3 py-2 text-white"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p} className="capitalize">{p}</option>
              ))}
            </select>
          </div>

          <div className="text-sm text-gray-400">
            Startup cost: $5,000
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-700 hover:bg-gray-600 py-2 rounded transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 py-2 rounded transition-colors"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ProjectDetailModalProps {
  project: Project;
  staff: ReturnType<typeof useGameStore.getState>['staff'];
  onAssign: (staffId: string, projectId: string | null) => void;
  onClose: () => void;
}

function ProjectDetailModal({ project, staff, onAssign, onClose }: ProjectDetailModalProps) {
  const assignedStaff = staff.filter(s => project.assignedStaffIds.includes(s.id));
  const availableStaff = staff.filter(s => !project.assignedStaffIds.includes(s.id) && s.assignedProjectId === null);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-lg">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold">{project.name}</h3>
            <p className="text-sm text-gray-400 capitalize">{project.genre} • {project.platform}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">×</button>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <ProgressBar label="Code" current={project.progress.code} max={project.requirements.code} color="blue" />
            <ProgressBar label="Design" current={project.progress.design} max={project.requirements.design} color="purple" />
            <ProgressBar label="Creativity" current={project.progress.creativity} max={project.requirements.creativity} color="green" />
          </div>

          <div>
            <h4 className="font-medium mb-2">Assigned Staff ({assignedStaff.length})</h4>
            <div className="flex flex-wrap gap-2">
              {assignedStaff.map((s) => (
                <div 
                  key={s.id}
                  onClick={() => onAssign(s.id, null)}
                  className={`flex items-center gap-2 px-3 py-1 rounded cursor-pointer ${
                    s.type === 'ai' ? 'bg-cyan-800 hover:bg-cyan-700' : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  <span>{s.avatar}</span>
                  <span className="text-sm">{s.name}</span>
                  <span className="text-gray-400">×</span>
                </div>
              ))}
            </div>
          </div>

          {availableStaff.length > 0 && (
            <div>
              <h4 className="font-medium mb-2">Available Staff</h4>
              <div className="flex flex-wrap gap-2">
                {availableStaff.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => onAssign(s.id, project.id)}
                    className={`flex items-center gap-2 px-3 py-1 rounded ${
                      s.type === 'ai' ? 'bg-cyan-900 hover:bg-cyan-800' : 'bg-gray-700 hover:bg-gray-600'
                    }`}
                  >
                    <span>{s.avatar}</span>
                    <span className="text-sm">{s.name}</span>
                    <span className="text-xs text-gray-400">+</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
