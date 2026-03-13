import { useGameStore } from '../../store/gameStore'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface GameHUDProps {
  onPause: () => void
  onSpeedChange: (speed: 1 | 2 | 3) => void
}

export default function GameHUD({ onPause, onSpeedChange }: GameHUDProps) {
  const cash = useGameStore(state => state.cash)
  const reputation = useGameStore(state => state.reputation)
  const date = useGameStore(state => state.date)
  const phase = useGameStore(state => state.phase)
  const staff = useGameStore(state => state.staff)
  const isPaused = useGameStore(state => state.isPaused)
  const speed = useGameStore(state => state.speed)
  const aiIntegration = useGameStore(state => state.aiIntegration)
  const marketTrends = useGameStore(state => state.marketTrends)

  const phaseNames = ['', 'Human Era', 'AI Adoption', 'AI Replacement', 'AI Dominance']
  const phaseColors = ['', 'text-blue-400', 'text-yellow-400', 'text-orange-400', 'text-cyan-400']

  const formatDate = (date: Date) => {
    const d = new Date(date)
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }

  const formatCash = (amount: number) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}K`
    return `$${amount}`
  }

  const hotTrends = marketTrends.filter(t => t.isHot).slice(0, 3)

  return (
    <div className="absolute inset-x-0 top-0 z-40 pointer-events-none">
      <div className="pointer-events-auto">
        <div className="bg-gray-900/90 backdrop-blur-sm border-b border-gray-700 px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🎮</span>
                <span className="font-bold text-white text-lg">Dev Studio</span>
              </div>

              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <span className="text-lg">📅</span>
                  <span className="text-gray-300">{formatDate(date)}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-lg">💵</span>
                  <span className={`font-mono ${cash < 10000 ? 'text-red-400' : 'text-green-400'}`}>
                    {formatCash(cash)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-lg">⭐</span>
                  <span className="text-yellow-400">{reputation}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-lg">👥</span>
                  <span className="text-gray-300">{staff.length}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className={`text-sm font-medium ${phaseColors[phase]}`}>
                Phase {phase}: {phaseNames[phase]}
              </div>

              {aiIntegration.level > 0 && (
                <div className="flex items-center gap-1.5 text-cyan-400 text-sm">
                  <span>🤖</span>
                  <span>AI Lvl {aiIntegration.level}</span>
                </div>
              )}

              <div className="flex items-center gap-1 bg-gray-800 rounded-lg p-1">
                {[1, 2, 3].map(s => (
                  <button
                    key={s}
                    onClick={() => onSpeedChange(s as 1 | 2 | 3)}
                    className={`px-2 py-0.5 text-xs rounded ${
                      speed === s
                        ? 'bg-emerald-600 text-white'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>

              <button
                onClick={onPause}
                className={`px-3 py-1 rounded-lg text-sm font-medium ${
                  isPaused
                    ? 'bg-yellow-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {isPaused ? '▶ Play' : '⏸ Pause'}
              </button>
            </div>
          </div>
          
          {hotTrends.length > 0 && (
            <div className="mt-2 pt-2 border-t border-gray-700/50 flex items-center gap-3">
              <span className="text-xs text-gray-500">Trending:</span>
              {hotTrends.map(trend => (
                <div 
                  key={trend.genre}
                  className="flex items-center gap-1 text-xs bg-gray-800/50 px-2 py-0.5 rounded"
                >
                  {trend.multiplier > 1 ? (
                    <TrendingUp size={12} className="text-green-400" />
                  ) : (
                    <TrendingDown size={12} className="text-red-400" />
                  )}
                  <span className="text-gray-300 capitalize">{trend.genre}</span>
                  <span className={trend.multiplier > 1 ? 'text-green-400' : 'text-red-400'}>
                    {trend.multiplier > 1 ? '+' : ''}{((trend.multiplier - 1) * 100).toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="absolute left-4 top-20 pointer-events-auto">
        <div className="bg-gray-900/80 backdrop-blur-sm rounded-lg border border-gray-700 p-2 space-y-1">
          <div className="text-xs text-gray-500 uppercase tracking-wide px-2 mb-2">Controls</div>
          <div className="text-xs text-gray-400 px-2">🖱️ Drag to pan</div>
          <div className="text-xs text-gray-400 px-2">⚙️ Scroll to zoom</div>
          <div className="text-xs text-gray-400 px-2">👆 Click worker for menu</div>
        </div>
      </div>
    </div>
  )
}
