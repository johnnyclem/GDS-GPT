import type { ReactNode } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useSound } from '../../hooks';
import { formatDate, formatMoney } from '../../utils/game';
import { 
  Play, 
  Pause, 
  Users, 
  FolderKanban, 
  TrendingUp,
  Settings,
  MessageSquare,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function Layout({ children, activeTab, onTabChange }: LayoutProps) {
  const { date, cash, phase, isPaused, speed, setPaused, setSpeed, aiIntegration } = useGameStore();
  const { playClick, playPhaseTransition } = useSound();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prevPhase, setPrevPhase] = useState(phase);

  if (phase !== prevPhase) {
    setPrevPhase(phase);
    playPhaseTransition();
  }

  const tabs = [
    { id: 'dashboard', icon: TrendingUp, label: 'Dashboard' },
    { id: 'staff', icon: Users, label: 'Staff' },
    { id: 'projects', icon: FolderKanban, label: 'Projects' },
    { id: 'chat', icon: MessageSquare, label: 'Chat' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  const handleTabChange = (tab: string) => {
    playClick();
    onTabChange(tab);
    setMobileMenuOpen(false);
  };

  const handlePauseToggle = () => {
    playClick();
    setPaused(!isPaused);
  };

  const handleSpeedChange = (s: 1 | 2 | 3) => {
    playClick();
    setSpeed(s);
  };

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-gray-800 flex items-center justify-between px-4 z-40">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg hover:bg-gray-700"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <h1 className="text-lg font-bold text-emerald-400">AI Dev Takeover</h1>
        <div className="w-10" />
      </div>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-40
        w-64 bg-gray-800 flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        pt-14 lg:pt-0
      `}>
        <div className="p-4 border-b border-gray-700">
          <h1 className="text-xl font-bold text-emerald-400 hidden lg:block">AI Dev Takeover</h1>
          <p className="text-xs text-gray-400 mt-1">Phase {phase}</p>
        </div>

        <div className="p-4 border-b border-gray-700 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-400">Date:</span>
            <span className="font-mono text-sm">{formatDate(date)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-400">Cash:</span>
            <span className="font-mono text-sm text-emerald-400">{formatMoney(cash)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-400">AI Level:</span>
            <span className="font-mono text-sm text-cyan-400">{aiIntegration.level}</span>
          </div>
        </div>

        <nav className="flex-1 p-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg mb-1 transition-colors ${
                activeTab === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              <tab.icon size={18} />
              <span className="text-sm">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={handlePauseToggle}
              className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors"
            >
              {isPaused ? <Play size={20} /> : <Pause size={20} />}
            </button>
            {[1, 2, 3].map((s) => (
              <button
                key={s}
                onClick={() => handleSpeedChange(s as 1 | 2 | 3)}
                className={`p-2 rounded-lg transition-colors ${
                  speed === s ? 'bg-emerald-600' : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                {s === 1 ? '1x' : s === 2 ? '2x' : '3x'}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto pt-14 lg:pt-0">
        {children}
      </main>
    </div>
  );
}
