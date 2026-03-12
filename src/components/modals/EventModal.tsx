import { useGameStore } from '../../store/gameStore';
import { AnimatedModal } from '../ui';
import { AlertCircle } from 'lucide-react';

function getEffectText(effect: { type: string; value: number }): string {
  const prefix = effect.value > 0 ? '+' : '';
  switch (effect.type) {
    case 'cash': return `${prefix}\$${Math.abs(effect.value)}`;
    case 'reputation': return `${prefix}${effect.value} rep`;
    case 'morale': return `${prefix}${effect.value} morale`;
    case 'aiLevel': return `${prefix}${effect.value} AI`;
    default: return '';
  }
}

export function EventModal() {
  const pendingEvents = useGameStore((state) => state.pendingEvents);
  const applyEventChoice = useGameStore((state) => state.applyEventChoice);
  const currentEvent = pendingEvents[0];
  if (!currentEvent) return null;
  const handleChoice = (choiceId: string) => applyEventChoice(currentEvent, choiceId);
  const getEventLabel = () => {
    if (currentEvent.type === 'ai_discovery') return 'AI Discovery';
    if (currentEvent.type === 'world') return 'World Event';
    return 'Studio Event';
  };

  return (
    <AnimatedModal isOpen={pendingEvents.length > 0}>
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-yellow-600/20 rounded-lg">
            <AlertCircle className="text-yellow-500" size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-yellow-400">{currentEvent.title}</h3>
            <p className="text-sm text-gray-400 mt-1">{getEventLabel()}</p>
          </div>
        </div>
        <p className="text-gray-300 mb-6">{currentEvent.content}</p>
        {currentEvent.choices && currentEvent.choices.length > 0 && (
          <div className="space-y-2">
            {currentEvent.choices.map((choice) => (
              <button key={choice.id} onClick={() => handleChoice(choice.id)} className="w-full text-left px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors group">
                <div className="font-medium group-hover:text-emerald-400">{choice.text}</div>
                {choice.effects.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-1 text-xs">
                    {choice.effects.map((effect, i) => (
                      <span key={i} className={effect.value > 0 ? 'text-emerald-400' : 'text-red-400'}>
                        {getEffectText(effect)}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </AnimatedModal>
  );
}
