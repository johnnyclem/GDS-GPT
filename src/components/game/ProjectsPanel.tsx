import { useGameStore } from '../../store/gameStore'
import { FolderKanban, Plus, Rocket } from 'lucide-react'
import { useState } from 'react'
import type { Project } from '../../types/project'

const GENRES = ['action', 'rpg', 'puzzle', 'simulation', 'adventure', 'strategy'] as const
const PLATFORMS = ['pc', 'console', 'mobile'] as const

export default function ProjectsPanel() {
  const [expanded, setExpanded] = useState(true)
  const projects = useGameStore(state => state.projects)
  const releasedProjects = useGameStore(state => state.releasedProjects)
  const createProject = useGameStore(state => state.createProject)
  const releaseProject = useGameStore(state => state.releaseProject)
  const cash = useGameStore(state => state.cash)
  const staff = useGameStore(state => state.staff)

  const canCreateProject = cash >= 5000

  const handleQuickCreate = () => {
    const genre = GENRES[Math.floor(Math.random() * GENRES.length)]
    const platform = PLATFORMS[Math.floor(Math.random() * PLATFORMS.length)]
    const projectNum = projects.length + releasedProjects.length + 1
    
    createProject({
      name: `Game ${projectNum}`,
      genre,
      platform,
      requirements: { code: 100, design: 100, creativity: 100, polish: 50 },
      assignedStaffIds: [],
    })
  }

  const getProgressPercent = (project: Project) => {
    const codePct = Math.min(100, (project.progress.code / project.requirements.code) * 100)
    const designPct = Math.min(100, (project.progress.design / project.requirements.design) * 100)
    const creativePct = Math.min(100, (project.progress.creativity / project.requirements.creativity) * 100)
    return (codePct + designPct + creativePct) / 3
  }

  return (
    <div className="absolute left-4 top-32 z-30 w-64">
      <div className="bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full px-3 py-2 flex items-center justify-between text-white hover:bg-gray-800 transition-colors rounded-t-lg"
        >
          <div className="flex items-center gap-2">
            <FolderKanban size={16} className="text-blue-400" />
            <span className="text-sm font-medium">Projects</span>
            <span className="text-xs text-gray-500">({projects.length})</span>
          </div>
          <span className="text-xs text-gray-400">{expanded ? '−' : '+'}</span>
        </button>
        
        {expanded && (
          <>
            <div className="p-2 space-y-2 max-h-80 overflow-y-auto">
              {projects.length === 0 ? (
                <div className="text-center py-4 text-gray-500 text-xs">
                  No active projects
                </div>
              ) : (
                projects.map(project => {
                  const progress = getProgressPercent(project)
                  const assignedStaff = staff.filter(s => s.assignedProjectId === project.id)
                  const isComplete = project.status === 'testing'
                  
                  return (
                    <div 
                      key={project.id}
                      className="p-2 rounded-lg bg-gray-800/50 border border-gray-700/50"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-white truncate">
                          {project.name}
                        </span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${
                          isComplete ? 'bg-green-900/50 text-green-400' : 'bg-blue-900/50 text-blue-400'
                        }`}>
                          {project.status}
                        </span>
                      </div>
                      
                      <div className="flex gap-1 text-xs text-gray-400 mb-1">
                        <span className="capitalize">{project.genre}</span>
                        <span>•</span>
                        <span className="capitalize">{project.platform}</span>
                      </div>
                      
                      <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden mb-1">
                        <div 
                          className={`h-full transition-all ${isComplete ? 'bg-green-500' : 'bg-blue-500'}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">
                          {assignedStaff.length} staff
                        </span>
                        <span className="text-gray-400">
                          {Math.round(progress)}%
                        </span>
                      </div>
                      
                      {isComplete && (
                        <button
                          onClick={() => releaseProject(project.id)}
                          className="w-full mt-2 px-2 py-1 bg-green-600 hover:bg-green-500 text-white text-xs rounded flex items-center justify-center gap-1"
                        >
                          <Rocket size={12} />
                          Release
                        </button>
                      )}
                    </div>
                  )
                })
              )}
            </div>
            
            <div className="p-2 border-t border-gray-700">
              <button
                onClick={handleQuickCreate}
                disabled={!canCreateProject}
                className={`
                  w-full px-2 py-1.5 rounded text-xs font-medium flex items-center justify-center gap-1
                  ${canCreateProject
                    ? 'bg-blue-600 hover:bg-blue-500 text-white'
                    : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  }
                `}
              >
                <Plus size={14} />
                New Project ($5K)
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
