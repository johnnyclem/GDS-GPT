import { useGameStore } from '../../store/gameStore'
import { Newspaper, ChevronRight } from 'lucide-react'
import { useState } from 'react'

export default function NewsPanel() {
  const [expanded, setExpanded] = useState(false)
  const newsFeed = useGameStore(state => state.newsFeed)
  
  const recentNews = newsFeed.slice(0, 10)
  
  const typeColors: Record<string, string> = {
    release: 'text-green-400 bg-green-900/30',
    event: 'text-yellow-400 bg-yellow-900/30',
    milestone: 'text-blue-400 bg-blue-900/30',
    world: 'text-purple-400 bg-purple-900/30',
    ai_discovery: 'text-cyan-400 bg-cyan-900/30',
  }
  
  const typeIcons: Record<string, string> = {
    release: '🎮',
    event: '⚡',
    milestone: '🏆',
    world: '🌍',
    ai_discovery: '🤖',
  }

  return (
    <div 
      className={`
        absolute right-0 top-16 bottom-4 z-30
        transition-all duration-300 ease-in-out
        ${expanded ? 'w-80' : 'w-10'}
      `}
    >
      <div className="h-full bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-l-lg flex">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-800 rounded-tl-lg transition-colors"
        >
          {expanded ? <ChevronRight size={18} /> : <Newspaper size={18} />}
        </button>
        
        {expanded && (
          <div className="flex-1 flex flex-col min-w-0">
            <div className="px-3 py-2 border-b border-gray-700 flex items-center gap-2">
              <span className="text-sm font-medium text-white">News Feed</span>
              <span className="text-xs text-gray-500">({recentNews.length})</span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {recentNews.map(news => (
                <div 
                  key={news.id}
                  className="p-2 rounded-lg bg-gray-800/50 border border-gray-700/50"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-base">{typeIcons[news.type] || '📰'}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-white truncate">
                        {news.title}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                        {news.content}
                      </div>
                      <div className={`text-xs mt-1 px-1.5 py-0.5 rounded inline-block ${typeColors[news.type]}`}>
                        {news.type.replace('_', ' ')}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {recentNews.length === 0 && (
                <div className="text-center text-gray-500 text-sm py-8">
                  No news yet
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
