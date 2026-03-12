import { useGameStore } from '../../store/gameStore';
import { Volume2, Zap, Key, Trash2 } from 'lucide-react';

export function Settings() {
  const { settings, updateSettings, resetGame } = useGameStore();

  return (
    <div className="p-6 max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">Settings</h2>

      <div className="space-y-6">
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Audio</h3>
          <div className="flex items-center gap-4">
            <Volume2 size={20} className="text-gray-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.volume}
              onChange={(e) => updateSettings({ volume: parseFloat(e.target.value) })}
              className="flex-1"
            />
            <span className="text-sm text-gray-400 w-12">{Math.round(settings.volume * 100)}%</span>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Animation</h3>
          <div className="flex items-center gap-4">
            <Zap size={20} className="text-gray-400" />
            <span className="text-sm text-gray-400">Animation Speed:</span>
            {[1, 1.5, 2].map((speed) => (
              <button
                key={speed}
                onClick={() => updateSettings({ animationSpeed: speed })}
                className={`px-3 py-1 rounded ${
                  settings.animationSpeed === speed
                    ? 'bg-emerald-600'
                    : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">LLM Provider (for NPC dialogue)</h3>
          <div className="space-y-4">
            <div className="flex gap-3">
              {(['none', 'openai', 'local'] as const).map((provider) => (
                <button
                  key={provider}
                  onClick={() => updateSettings({ llmProvider: provider })}
                  className={`px-4 py-2 rounded capitalize ${
                    settings.llmProvider === provider
                      ? 'bg-emerald-600'
                      : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  {provider === 'none' ? 'Static' : provider === 'local' ? 'Local/Ollama' : 'OpenAI'}
                </button>
              ))}
            </div>

            {settings.llmProvider === 'openai' && (
              <div className="flex items-center gap-3">
                <Key size={20} className="text-gray-400" />
                <input
                  type="password"
                  value={settings.apiKey}
                  onChange={(e) => updateSettings({ apiKey: e.target.value })}
                  placeholder="OpenAI API Key"
                  className="flex-1 bg-gray-700 rounded px-3 py-2"
                />
              </div>
            )}

            {settings.llmProvider !== 'none' && (
              <p className="text-xs text-gray-400">
                LLM integration requires Eastworld backend running on localhost:8000
              </p>
            )}
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4 border border-red-800">
          <h3 className="text-lg font-semibold mb-4 text-red-400">Danger Zone</h3>
          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset all game progress? This cannot be undone!')) {
                resetGame();
              }
            }}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded transition-colors"
          >
            <Trash2 size={18} />
            Reset Game
          </button>
          <p className="text-xs text-gray-400 mt-2">
            This will delete all save data and start a new game.
          </p>
        </div>
      </div>
    </div>
  );
}
