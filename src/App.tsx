import { useState, useCallback } from 'react'
import { GameCanvas, GameHUD, NewsPanel, HiringPanel, ProjectsPanel } from './components/game'
import { EventModal } from './components/modals'
import { useGameStore } from './store/gameStore'
import { useGameLoop } from './hooks/useGameLoop'

type ViewMode = 'office' | 'dashboard' | 'staff' | 'projects' | 'settings'

export default function App() {
  useGameLoop()
  
  const [activeView, setActiveView] = useState<ViewMode>('office')
  const isPaused = useGameStore(state => state.isPaused)
  const setPaused = useGameStore(state => state.setPaused)
  const setSpeed = useGameStore(state => state.setSpeed)

  const handlePause = useCallback(() => {
    setPaused(!isPaused)
  }, [isPaused, setPaused])

  const handleSpeedChange = useCallback((speed: 1 | 2 | 3) => {
    setSpeed(speed)
  }, [setSpeed])

  return (
    <div className="h-screen w-screen bg-gray-900 overflow-hidden flex flex-col">
      {activeView === 'office' ? (
        <div className="relative flex-1 min-h-0">
          <GameCanvas />
          <GameHUD 
            onPause={handlePause}
            onSpeedChange={handleSpeedChange}
          />
          <NewsPanel />
          <HiringPanel />
          <ProjectsPanel />
          
          <div className="absolute bottom-4 left-4 z-40">
            <div className="bg-gray-900/80 backdrop-blur-sm rounded-lg border border-gray-700 p-2 flex gap-1">
              <ViewButton 
                active={true} 
                onClick={() => setActiveView('office')}
                icon="🏢"
                label="Office"
              />
              <ViewButton 
                active={false} 
                onClick={() => setActiveView('staff')}
                icon="👥"
                label="Staff"
              />
              <ViewButton 
                active={false} 
                onClick={() => setActiveView('projects')}
                icon="🎮"
                label="Projects"
              />
              <ViewButton 
                active={false} 
                onClick={() => setActiveView('settings')}
                icon="⚙️"
                label="Settings"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex">
          <div className="w-16 bg-gray-800 border-r border-gray-700 flex flex-col items-center py-4 gap-2">
            <ViewButton 
              active={false} 
              onClick={() => setActiveView('office')}
              icon="🏢"
              label="Office"
              vertical
            />
            <ViewButton 
              active={activeView === 'staff'} 
              onClick={() => setActiveView('staff')}
              icon="👥"
              label="Staff"
              vertical
            />
            <ViewButton 
              active={activeView === 'projects'} 
              onClick={() => setActiveView('projects')}
              icon="🎮"
              label="Projects"
              vertical
            />
            <ViewButton 
              active={activeView === 'settings'} 
              onClick={() => setActiveView('settings')}
              icon="⚙️"
              label="Settings"
              vertical
            />
          </div>
          
          <div className="flex-1 overflow-auto p-4">
            {activeView === 'staff' && <StaffView />}
            {activeView === 'projects' && <ProjectsView />}
            {activeView === 'settings' && <SettingsView />}
          </div>
        </div>
      )}
      
      <EventModal />
    </div>
  )
}

function ViewButton({ 
  active, 
  onClick, 
  icon, 
  label,
  vertical = false 
}: { 
  active: boolean
  onClick: () => void
  icon: string
  label: string
  vertical?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={`
        ${vertical ? 'flex-col py-2 px-3' : 'flex-row px-3 py-1.5'}
        flex items-center gap-1.5 rounded-lg text-sm transition-colors
        ${active 
          ? 'bg-emerald-600 text-white' 
          : 'text-gray-400 hover:bg-gray-700 hover:text-white'
        }
      `}
      title={label}
    >
      <span className="text-base">{icon}</span>
      <span className={vertical ? 'text-xs' : ''}>{label}</span>
    </button>
  )
}

function StaffView() {
  const staff = useGameStore(state => state.staff)
  const candidates = useGameStore(state => state.candidates)
  const hireStaff = useGameStore(state => state.hireStaff)
  const fireStaff = useGameStore(state => state.fireStaff)
  const toggleAIAugmentation = useGameStore(state => state.toggleAIAugmentation)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Staff Management</h2>
        <div className="text-sm text-gray-400">{staff.length} employees</div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staff.map(s => (
          <div key={s.id} className="bg-gray-800 rounded-lg border border-gray-700 p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-lg">
                  {s.type === 'ai' ? '🤖' : s.role === 'developer' ? '💻' : s.role === 'designer' ? '🎨' : '📋'}
                </div>
                <div>
                  <div className="font-medium text-white">{s.name}</div>
                  <div className="text-xs text-gray-400 capitalize">{s.role}</div>
                </div>
              </div>
              {s.isAugmented && (
                <span className="text-xs bg-cyan-900/50 text-cyan-400 px-2 py-0.5 rounded">
                  AI+
                </span>
              )}
            </div>
            
            <div className="grid grid-cols-4 gap-2 text-xs mb-3">
              <div className="text-center">
                <div className="text-gray-500">Code</div>
                <div className="text-white font-mono">{s.skills.programming}</div>
              </div>
              <div className="text-center">
                <div className="text-gray-500">Design</div>
                <div className="text-white font-mono">{s.skills.design}</div>
              </div>
              <div className="text-center">
                <div className="text-gray-500">Creative</div>
                <div className="text-white font-mono">{s.skills.creativity}</div>
              </div>
              <div className="text-center">
                <div className="text-gray-500">Speed</div>
                <div className="text-white font-mono">{s.skills.speed}</div>
              </div>
            </div>
            
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Morale:</span>
                <div className="w-16 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${s.morale > 70 ? 'bg-green-500' : s.morale > 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                    style={{ width: `${s.morale}%` }}
                  />
                </div>
                <span className="text-gray-400">{s.morale}%</span>
              </div>
              <span className="text-green-400">${s.salary.toLocaleString()}/mo</span>
            </div>
            
            <div className="flex gap-2 mt-3 pt-3 border-t border-gray-700">
              <button
                onClick={() => toggleAIAugmentation(s.id)}
                className={`flex-1 px-2 py-1 rounded text-xs ${
                  s.isAugmented 
                    ? 'bg-cyan-900/30 text-cyan-400 hover:bg-cyan-900/50'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {s.isAugmented ? 'Disable AI' : 'Enable AI'}
              </button>
              <button
                onClick={() => fireStaff(s.id)}
                className="px-2 py-1 rounded text-xs bg-red-900/30 text-red-400 hover:bg-red-900/50"
              >
                Fire
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {candidates.length > 0 && (
        <>
          <h3 className="text-lg font-medium text-white pt-4">Available Candidates</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {candidates.slice(0, 3).map(c => (
              <div key={c.id} className="bg-gray-800 rounded-lg border border-gray-600 p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-lg">
                    {c.role === 'developer' ? '💻' : c.role === 'designer' ? '🎨' : '📋'}
                  </div>
                  <div>
                    <div className="font-medium text-white">{c.name}</div>
                    <div className="text-xs text-gray-400 capitalize">{c.role}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-green-400">${c.salary.toLocaleString()}/mo</span>
                  <button
                    onClick={() => hireStaff(c.id)}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-sm"
                  >
                    Hire
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function ProjectsView() {
  const projects = useGameStore(state => state.projects)
  const releasedProjects = useGameStore(state => state.releasedProjects)
  const createProject = useGameStore(state => state.createProject)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Projects</h2>
        <button
          onClick={() => createProject({
            name: `Game ${projects.length + 1}`,
            genre: 'action',
            platform: 'pc',
            requirements: { code: 100, design: 100, creativity: 100, polish: 50 },
            assignedStaffIds: [],
          })}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm"
        >
          + New Project
        </button>
      </div>
      
      {projects.length > 0 && (
        <>
          <h3 className="text-lg font-medium text-white">In Development</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {projects.map(p => (
              <div key={p.id} className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="font-medium text-white">{p.name}</div>
                    <div className="text-xs text-gray-400 capitalize">{p.genre} • {p.platform}</div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    p.status === 'development' ? 'bg-blue-900/50 text-blue-400' :
                    p.status === 'polish' ? 'bg-purple-900/50 text-purple-400' :
                    'bg-gray-700 text-gray-400'
                  }`}>
                    {p.status}
                  </span>
                </div>
                
                <div className="space-y-2 text-xs">
                  <div>
                    <div className="flex justify-between text-gray-500 mb-1">
                      <span>Code</span>
                      <span>{p.progress.code}/{p.requirements.code}</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500" style={{ width: `${Math.min(100, (p.progress.code / p.requirements.code) * 100)}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-gray-500 mb-1">
                      <span>Design</span>
                      <span>{p.progress.design}/{p.requirements.design}</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-pink-500" style={{ width: `${Math.min(100, (p.progress.design / p.requirements.design) * 100)}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-gray-500 mb-1">
                      <span>Creativity</span>
                      <span>{p.progress.creativity}/{p.requirements.creativity}</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-500" style={{ width: `${Math.min(100, (p.progress.creativity / p.requirements.creativity) * 100)}%` }} />
                    </div>
                  </div>
                </div>
                
                {p.progress.bugs > 0 && (
                  <div className="mt-2 text-xs text-red-400 flex items-center gap-1">
                    <span>🐛</span> {p.progress.bugs} bugs
                  </div>
                )}
                
                <div className="mt-3 text-xs text-gray-500">
                  {p.assignedStaffIds.length} staff assigned
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      
      {releasedProjects.length > 0 && (
        <>
          <h3 className="text-lg font-medium text-white pt-4">Released</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {releasedProjects.slice(-8).reverse().map(p => (
              <div key={p.id} className="bg-gray-800 rounded-lg border border-gray-700 p-3">
                <div className="font-medium text-white text-sm truncate">{p.name}</div>
                <div className="text-xs text-gray-400 capitalize">{p.genre}</div>
                {p.reviewScore && (
                  <div className="mt-2 text-xs">
                    <span className={`font-bold ${p.reviewScore >= 80 ? 'text-green-400' : p.reviewScore >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {p.reviewScore}%
                    </span>
                    <span className="text-gray-500 ml-1">review</span>
                  </div>
                )}
                <div className="text-xs text-green-400 mt-1">
                  ${(p.totalRevenue / 1000).toFixed(0)}K revenue
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function SettingsView() {
  const resetGame = useGameStore(state => state.resetGame)
  const settings = useGameStore(state => state.settings)
  const updateSettings = useGameStore(state => state.updateSettings)

  return (
    <div className="space-y-6 max-w-md">
      <h2 className="text-xl font-bold text-white">Settings</h2>
      
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-4 space-y-4">
        <div>
          <label className="text-sm text-gray-400 block mb-2">Animation Speed</label>
          <select
            value={settings.animationSpeed}
            onChange={(e) => updateSettings({ animationSpeed: parseInt(e.target.value) })}
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
          >
            <option value={500}>Slow</option>
            <option value={1000}>Normal</option>
            <option value={2000}>Fast</option>
          </select>
        </div>
        
        <div>
          <label className="text-sm text-gray-400 block mb-2">Sound Volume</label>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.volume}
            onChange={(e) => updateSettings({ volume: parseInt(e.target.value) })}
            className="w-full"
          />
          <div className="text-xs text-gray-500 text-right">{settings.volume}%</div>
        </div>
      </div>
      
      <div className="bg-red-900/20 border border-red-800 rounded-lg p-4">
        <h3 className="text-red-400 font-medium mb-2">Danger Zone</h3>
        <button
          onClick={resetGame}
          className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded text-sm"
        >
          Reset Game
        </button>
      </div>
    </div>
  )
}
