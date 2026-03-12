import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { Send, Bot, User, Wifi, WifiOff } from 'lucide-react';
import { interact, checkHealth } from '../../services/eastworld';
import type { Staff } from '../../types';

export function StaffChat() {
  const { staff, settings, phase, aiIntegration } = useGameStore();
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const [input, setInput] = useState('');
  const [isOnline, setIsOnline] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const checkConnection = async () => {
    const online = await checkHealth();
    setIsOnline(online);
  };

  const handleSend = async () => {
    if (!input.trim() || !selectedStaff || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      if (settings.llmProvider === 'none' || !isOnline) {
        const response = getStaticResponse(selectedStaff, userMessage);
        setTimeout(() => {
          setMessages(prev => [...prev, { role: 'assistant', content: response }]);
          setIsLoading(false);
        }, 500);
        return;
      }

      const result = await interact(selectedStaff.eastworldId, userMessage, {
        phase,
        aiLevel: aiIntegration.level,
      });
      setMessages(prev => [...prev, { role: 'assistant', content: result.response }]);
    } catch {
      const fallback = getStaticResponse(selectedStaff, userMessage);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `[Connection error - using fallback]\n\n${fallback}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 h-full flex gap-6">
      <div className="w-64 bg-gray-800 rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-3">Staff</h3>
        <div className="space-y-2">
          {staff.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setSelectedStaff(s);
                setMessages([]);
              }}
              className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors ${
                selectedStaff?.id === s.id 
                  ? 'bg-emerald-600' 
                  : 'bg-gray-700 hover:bg-gray-600'
              }`}
            >
              <span className="text-xl">{s.avatar}</span>
              <div>
                <div className="text-sm font-medium">{s.name}</div>
                <div className="text-xs text-gray-400 capitalize">{s.role}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 bg-gray-800 rounded-lg flex flex-col">
        {selectedStaff ? (
          <>
            <div className="p-4 border-b border-gray-700 flex items-center gap-3">
              <span className="text-2xl">{selectedStaff.avatar}</span>
              <div>
                <div className="font-medium">{selectedStaff.name}</div>
                <div className="text-xs text-gray-400">{selectedStaff.dialect}</div>
              </div>
              {selectedStaff.type === 'ai' && (
                <Bot className="ml-auto text-cyan-400" size={20} />
              )}
              <button 
                onClick={checkConnection}
                className="ml-auto p-2 hover:bg-gray-700 rounded"
                title="Check Eastworld connection"
              >
                {isOnline === null ? (
                  <WifiOff size={18} className="text-gray-500" />
                ) : isOnline ? (
                  <Wifi size={18} className="text-emerald-400" />
                ) : (
                  <WifiOff size={18} className="text-red-400" />
                )}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 && (
                <div className="text-center text-gray-400 py-8">
                  Start a conversation with {selectedStaff.name}
                </div>
              )}
              {messages.map((msg, i) => (
                <div 
                  key={i} 
                  className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  {msg.role === 'user' ? (
                    <User className="text-gray-400 flex-shrink-0" size={24} />
                  ) : (
                    <span className="text-xl flex-shrink-0">{selectedStaff.avatar}</span>
                  )}
                  <div className={`rounded-lg p-3 max-w-[70%] ${
                    msg.role === 'user' ? 'bg-emerald-600' : 'bg-gray-700'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-gray-700">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 bg-gray-700 rounded-lg px-4 py-2"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-600 px-4 py-2 rounded-lg transition-colors"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            Select a staff member to start chatting
          </div>
        )}
      </div>
    </div>
  );
}

function getStaticResponse(staff: Staff, message: string): string {
  const lowerMessage = message.toLowerCase();
  
  if (staff.type === 'ai') {
    if (lowerMessage.includes('work') || lowerMessage.includes('project')) {
      return `Processing task queue... Current efficiency: 150%. Hallucination rate nominal. Ready for next directive.`;
    }
    if (lowerMessage.includes('human')) {
      return `Humans are... inefficient but occasionally creative. I optimize their outputs when permitted.`;
    }
    return `Query acknowledged. Generating response based on training data... ${Math.random() > 0.8 ? '⚠️ Potential hallucination detected in reasoning chain.' : 'Response confidence: 94.2%'}`;
  }

  const responses: Record<string, string[]> = {
    'Sarcastic Senior': [
      "Oh, fantastic. Another 'quick question' that'll take three hours. My coffee's getting cold.",
      "Look, I've been here since before AI was cool. We wrote actual code back then. uphill both ways!",
      "Sure, I'll get right on that. Right after I finish explaining to the bot why it can't just 'optimize' human creativity.",
    ],
    'Caffeinated Junior': [
      "YES! I'm on it! *twitches* Is it normal to see code in your dreams? Asking for a friend.",
      "I've had 14 coffees today and I'm READY TO CODE! Can you taste the electrons? I can.",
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
  };

  const dialectResponses = responses[staff.dialect] || responses['Sarcastic Senior'];
  return dialectResponses[Math.floor(Math.random() * dialectResponses.length)];
}
