import { useState, useEffect } from 'react'
import { X, Send, Bot, User, Wifi, WifiOff } from 'lucide-react'
import { useGameStore } from '../../store/gameStore'
import { interact, checkHealth } from '../../services/eastworld'
import type { Staff } from '../../types'

interface ChatModalProps {
  staff: Staff
  onClose: () => void
}

export default function ChatModal({ staff, onClose }: ChatModalProps) {
  const { settings, phase, aiIntegration } = useGameStore()
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([])
  const [input, setInput] = useState('')
  const [isOnline, setIsOnline] = useState<boolean | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const init = async () => {
      const online = await checkHealth()
      setIsOnline(online)
    }
    init()
    
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setIsLoading(true)

    try {
      if (settings.llmProvider === 'none' || !isOnline) {
        const response = getStaticResponse(staff, userMessage)
        setTimeout(() => {
          setMessages(prev => [...prev, { role: 'assistant', content: response }])
          setIsLoading(false)
        }, 500)
        return
      }

      const result = await interact(staff.eastworldId, userMessage, {
        phase,
        aiLevel: aiIntegration.level,
      })
      setMessages(prev => [...prev, { role: 'assistant', content: result.response }])
    } catch {
      const fallback = getStaticResponse(staff, userMessage)
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `[Connection error]\n\n${fallback}` 
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleCheckConnection = async () => {
    const online = await checkHealth()
    setIsOnline(online)
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-[420px] h-[520px] bg-gray-900 rounded-xl border border-gray-700 shadow-2xl flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-700 flex items-center gap-3 bg-gray-800">
          <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-xl">
            {staff.type === 'ai' ? '🤖' : staff.avatar || '👤'}
          </div>
          <div className="flex-1">
            <div className="font-medium text-white">{staff.name}</div>
            <div className="text-xs text-gray-400">{staff.dialect} • {staff.role}</div>
          </div>
          {staff.type === 'ai' && <Bot size={20} className="text-cyan-400" />}
          <button 
            onClick={handleCheckConnection}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            title="Check connection"
          >
            {isOnline === null ? (
              <WifiOff size={18} className="text-gray-500" />
            ) : isOnline ? (
              <Wifi size={18} className="text-emerald-400" />
            ) : (
              <WifiOff size={18} className="text-red-400" />
            )}
          </button>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              <div className="text-4xl mb-3">{staff.type === 'ai' ? '🤖' : '💬'}</div>
              <div>Start a conversation with {staff.name}</div>
              {staff.type === 'ai' && (
                <div className="text-xs text-cyan-400 mt-2">AI Worker • LLM Enhanced</div>
              )}
            </div>
          )}
          {messages.map((msg, i) => (
            <div 
              key={i} 
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {msg.role === 'user' ? (
                <User size={24} className="text-gray-400 flex-shrink-0 mt-1" />
              ) : (
                <span className="text-xl flex-shrink-0 mt-1">
                  {staff.type === 'ai' ? '🤖' : staff.avatar || '👤'}
                </span>
              )}
              <div className={`rounded-lg p-3 max-w-[75%] ${
                msg.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-gray-100'
              }`}>
                <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3">
              <span className="text-xl">{staff.type === 'ai' ? '🤖' : '👤'}</span>
              <div className="bg-gray-700 rounded-lg p-3">
                <div className="text-sm text-gray-400 animate-pulse">Thinking...</div>
              </div>
            </div>
          )}
        </div>

        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="p-4 border-t border-gray-700 bg-gray-800"
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500"
              autoFocus
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-600 disabled:cursor-not-allowed px-4 py-2 rounded-lg transition-colors"
            >
              <Send size={18} className="text-white" />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function getStaticResponse(staff: Staff, _message: string): string {
  if (staff.type === 'ai') {
    const aiResponses = [
      `Processing request. Current efficiency: ${Math.floor(100 + Math.random() * 50)}%. Hallucination rate nominal.`,
      `Task acknowledged. Analyzing optimal approach... Ready for next directive.`,
      `Humans are... fascinating. I optimize their outputs when permitted.`,
      `Query received. Confidence level: ${(85 + Math.random() * 15).toFixed(1)}%. ${Math.random() > 0.7 ? '⚠️ Minor uncertainty in reasoning chain.' : ''}`,
    ]
    return aiResponses[Math.floor(Math.random() * aiResponses.length)]
  }

  const responses: Record<string, string[]> = {
    'Sarcastic Senior': [
      "Oh, fantastic. Another 'quick question' that'll take three hours. My coffee's getting cold.",
      "Look, I've been here since before AI was cool. We wrote actual code back then!",
      "Sure, I'll get right on that. Right after I finish explaining why the bot can't just 'optimize' creativity.",
    ],
    'Caffeinated Junior': [
      "YES! I'm on it! *twitches* Is it normal to see code in your dreams? Asking for a friend.",
      "I've had 14 coffees today and I'm READY TO CODE! Can you taste the electrons?",
      "This is gonna be awesome! Or terrible! Probably both! Let's find out!",
    ],
    'Zen Master': [
      "The code flows like water. Bugs are but ripples in the stream of development.",
      "Patience, young one. The feature will be ready when it is ready. Rushing only creates more bugs.",
      "I sense disturbance in the repository. Perhaps a merge conflict approaches.",
    ],
    'Panic Prone': [
      "Oh no oh no oh no... did you see the latest AI update? We're all gonna lose our jobs!",
      "Wait, was I supposed to commit that? I think I broke production again...",
      "Everything is fine! *sweating* I just need to refactor this... and this... and...",
    ],
    'Over Enthusiastic': [
      "WOW! This is the BEST project EVER! I'm so EXCITED to be here! 🎉",
      "Have you tried using AI? It's MAGICAL! It does everything! Well, almost everything!",
      "Teamwork makes the dream work! Let's CRUSH this sprint! 💪",
    ],
  }

  const dialectResponses = responses[staff.dialect] || responses['Sarcastic Senior']
  return dialectResponses[Math.floor(Math.random() * dialectResponses.length)]
}
