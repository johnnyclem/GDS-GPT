import { useGameStore } from '../../store/gameStore';
import { formatMoney, formatDate } from '../../utils/game';
import { AnimatedCard, AnimatedList, AnimatedItem } from '../ui';
import { TrendingUp, DollarSign, Users, Cpu, Newspaper } from 'lucide-react';

export function Dashboard() {
  const { 
    cash, 
    reputation, 
    phase, 
    staff, 
    projects, 
    releasedProjects,
    newsFeed,
    marketTrends,
    aiIntegration,
    totalRevenueGained,
    totalHumanMoraleLost
  } = useGameStore();

  const humanCount = staff.filter(s => s.type === 'human').length;
  const aiCount = staff.filter(s => s.type === 'ai').length;
  const avgMorale = humanCount > 0 
    ? Math.round(staff.filter(s => s.type === 'human').reduce((sum, s) => sum + s.morale, 0) / humanCount)
    : 0;

  const activeProjects = projects.filter(p => p.status !== 'released').length;

  return (
    <div className="p-6 space-y-6">
      <AnimatedCard>
        <h2 className="text-2xl font-bold">Company Dashboard</h2>
      </AnimatedCard>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AnimatedCard delay={0.1}>
          <StatCard
            icon={DollarSign}
            label="Cash"
            value={formatMoney(cash)}
            color="emerald"
          />
        </AnimatedCard>
        <AnimatedCard delay={0.2}>
          <StatCard
            icon={TrendingUp}
            label="Reputation"
            value={reputation.toString()}
            color="blue"
          />
        </AnimatedCard>
        <AnimatedCard delay={0.3}>
          <StatCard
            icon={Users}
            label="Humans"
            value={humanCount.toString()}
            subValue={`Avg Morale: ${avgMorale}%`}
            color="orange"
          />
        </AnimatedCard>
        <AnimatedCard delay={0.4}>
          <StatCard
            icon={Cpu}
            label="AI Workers"
            value={aiCount.toString()}
            subValue={`Level: ${aiIntegration.level}`}
            color="cyan"
          />
        </AnimatedCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gray-800 rounded-lg p-4">
          <AnimatedCard>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Newspaper size={20} />
              News Feed
            </h3>
          </AnimatedCard>
          <AnimatedList className="space-y-2 max-h-64 overflow-y-auto">
            {newsFeed.slice(0, 10).map((news) => (
              <AnimatedItem key={news.id}>
                <div className="bg-gray-700 rounded p-3">
                  <div className="flex justify-between items-start">
                    <span className="font-medium text-sm">{news.title}</span>
                    <span className="text-xs text-gray-400">{formatDate(news.date)}</span>
                  </div>
                  <p className="text-sm text-gray-300 mt-1">{news.content}</p>
                </div>
              </AnimatedItem>
            ))}
          </AnimatedList>
        </div>

        <div className="bg-gray-800 rounded-lg p-4">
          <AnimatedCard>
            <h3 className="text-lg font-semibold mb-3">Market Trends</h3>
          </AnimatedCard>
          <AnimatedList className="space-y-2">
            {marketTrends.map((trend) => (
              <AnimatedItem key={trend.genre}>
                <div 
                  className={`flex justify-between items-center p-2 rounded ${
                    trend.isHot ? 'bg-emerald-900/50 border border-emerald-700' : 'bg-gray-700'
                  }`}
                >
                  <span className="capitalize text-sm">{trend.genre}</span>
                  <span className={`text-sm flex items-center gap-1 ${trend.isHot ? 'text-emerald-400' : ''}`}>
                    {trend.isHot && <TrendingUp size={14} />}
                    {trend.multiplier.toFixed(2)}x
                  </span>
                </div>
              </AnimatedItem>
            ))}
          </AnimatedList>

          <div className="mt-4 pt-4 border-t border-gray-700">
            <h4 className="text-sm font-medium mb-2">Phase {phase} Stats</h4>
            <div className="text-xs space-y-1 text-gray-400">
              <p>Total Revenue: {formatMoney(totalRevenueGained)}</p>
              <p>Morale Lost: {totalHumanMoraleLost.toFixed(0)}</p>
              <p>Games Released: {releasedProjects.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-lg p-4">
          <AnimatedCard>
            <h3 className="text-lg font-semibold mb-3">Active Projects ({activeProjects})</h3>
          </AnimatedCard>
          {projects.length === 0 ? (
            <p className="text-gray-400 text-sm">No active projects. Start one!</p>
          ) : (
            <AnimatedList className="space-y-2">
              {projects.map((project) => (
                <AnimatedItem key={project.id}>
                  <div className="bg-gray-700 rounded p-3">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{project.name}</span>
                      <span className="text-xs bg-gray-600 px-2 py-1 rounded">{project.status}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-gray-400">
                      <div>Code: {Math.round(project.progress.code)}/{project.requirements.code}</div>
                      <div>Design: {Math.round(project.progress.design)}/{project.requirements.design}</div>
                    </div>
                    <div className="mt-2 h-2 bg-gray-600 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500 transition-all"
                        style={{
                          width: `${Math.min(100, (
                            (project.progress.code / project.requirements.code + 
                             project.progress.design / project.requirements.design) / 2 * 100
                          ))}%`
                        }}
                      />
                    </div>
                  </div>
                </AnimatedItem>
              ))}
            </AnimatedList>
          )}
        </div>

        <div className="bg-gray-800 rounded-lg p-4">
          <AnimatedCard>
            <h3 className="text-lg font-semibold mb-3">AI Integration</h3>
          </AnimatedCard>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Integration Level</span>
                <span className="text-cyan-400">{aiIntegration.level}</span>
              </div>
              <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-cyan-500 transition-all"
                  style={{ width: `${Math.min(100, aiIntegration.level * 2)}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className={`p-2 rounded text-center ${aiIntegration.copilotAllowed ? 'bg-cyan-900/50' : 'bg-gray-700'}`}>
                Copilot: {aiIntegration.copilotAllowed ? '✓' : '✗'}
              </div>
              <div className={`p-2 rounded text-center ${aiIntegration.cursorAllowed ? 'bg-cyan-900/50' : 'bg-gray-700'}`}>
                Cursor: {aiIntegration.cursorAllowed ? '✓' : '✗'}
              </div>
              <div className={`p-2 rounded text-center ${aiIntegration.devinAllowed ? 'bg-cyan-900/50' : 'bg-gray-700'}`}>
                Devin: {aiIntegration.devinAllowed ? '✓' : '✗'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ComponentType<{ size?: number }>;
  label: string;
  value: string;
  subValue?: string;
  color: 'emerald' | 'blue' | 'orange' | 'cyan' | 'red';
}

function StatCard({ icon: Icon, label, value, subValue, color }: StatCardProps) {
  const colorClasses = {
    emerald: 'bg-emerald-900/30 text-emerald-400 border-emerald-700',
    blue: 'bg-blue-900/30 text-blue-400 border-blue-700',
    orange: 'bg-orange-900/30 text-orange-400 border-orange-700',
    cyan: 'bg-cyan-900/30 text-cyan-400 border-cyan-700',
    red: 'bg-red-900/30 text-red-400 border-red-700',
  };

  return (
    <div className={`rounded-lg p-4 border ${colorClasses[color]}`}>
      <div className="flex items-center gap-2 mb-1">
        <Icon size={18} />
        <span className="text-sm opacity-80">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {subValue && <div className="text-xs opacity-60 mt-1">{subValue}</div>}
    </div>
  );
}
