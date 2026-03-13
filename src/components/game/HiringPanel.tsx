import { useGameStore } from '../../store/gameStore'
import { UserPlus, RefreshCw } from 'lucide-react'

export default function HiringPanel() {
  const candidates = useGameStore(state => state.candidates)
  const cash = useGameStore(state => state.cash)
  const hireStaff = useGameStore(state => state.hireStaff)
  const generateCandidates = useGameStore(state => state.generateCandidates)


  const visibleCandidates = candidates.slice(0, 3)
  const canAfford = (salary: number) => cash >= salary * 2

  return (
    <div className="absolute left-4 bottom-20 z-30 w-64">
      <div className="bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg">
        <div className="px-3 py-2 border-b border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserPlus size={16} className="text-emerald-400" />
            <span className="text-sm font-medium text-white">Hiring</span>
          </div>
          <button
            onClick={() => generateCandidates()}
            className="p-1 hover:bg-gray-700 rounded text-gray-400 hover:text-white transition-colors"
            title="Find candidates"
          >
            <RefreshCw size={14} />
          </button>
        </div>
        
        <div className="p-2 space-y-2 max-h-64 overflow-y-auto">
          {visibleCandidates.length === 0 ? (
            <div className="text-center py-4">
              <div className="text-gray-500 text-xs mb-2">No candidates</div>
              <button
                onClick={() => generateCandidates()}
                className="text-xs text-emerald-400 hover:text-emerald-300"
              >
                Find candidates ($0)
              </button>
            </div>
          ) : (
            visibleCandidates.map(candidate => (
              <div 
                key={candidate.id}
                className="p-2 rounded-lg bg-gray-800/50 border border-gray-700/50"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                    {candidate.type === 'ai' ? '🤖' : '👤'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-white truncate">
                      {candidate.name}
                    </div>
                    <div className="text-xs text-gray-400 capitalize">
                      {candidate.role}
                      {candidate.type === 'ai' && ' • AI'}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-xs">
                    <span className="text-gray-500">Skills:</span>
                    <span className="text-gray-300 ml-1">
                      {candidate.skills.programming}/{candidate.skills.design}/{candidate.skills.creativity}
                    </span>
                  </div>
                  <div className="text-xs text-green-400">
                    ${candidate.salary.toLocaleString()}/mo
                  </div>
                </div>
                
                <button
                  onClick={() => hireStaff(candidate.id)}
                  disabled={!canAfford(candidate.salary)}
                  className={`
                    w-full mt-2 px-2 py-1 rounded text-xs font-medium transition-colors
                    ${canAfford(candidate.salary)
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    }
                  `}
                >
                  {canAfford(candidate.salary) ? 'Hire' : 'Need $' + (candidate.salary * 2).toLocaleString()}
                </button>
              </div>
            ))
          )}
        </div>
        
        {candidates.length > 3 && (
          <div className="px-3 py-2 border-t border-gray-700 text-xs text-gray-500 text-center">
            +{candidates.length - 3} more candidates
          </div>
        )}
      </div>
    </div>
  )
}
