import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useSound } from '../../hooks';
import { formatMoney, getSkillColor, getMoraleColor } from '../../utils/game';
import { UserPlus, Cpu, User, Zap, X } from 'lucide-react';
import type { Staff, Candidate } from '../../types';

export function StaffList() {
  const { staff, candidates, generateCandidates, hireStaff, fireStaff, cash } = useGameStore();
  const { playClick, playSuccess, playError, playWarning } = useSound();
  const [showHireModal, setShowHireModal] = useState(false);

  const humanStaff = staff.filter(s => s.type === 'human');
  const aiStaff = staff.filter(s => s.type === 'ai');

  const handleOpenHireModal = () => {
    playClick();
    generateCandidates();
    setShowHireModal(true);
  };

  const handleHire = (id: string, salary: number) => {
    if (cash >= salary * 2) {
      playSuccess();
      hireStaff(id);
      setShowHireModal(false);
    } else {
      playError();
    }
  };

  const handleFire = (id: string) => {
    playWarning();
    fireStaff(id);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Staff Management</h2>
        <button
          onClick={handleOpenHireModal}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-lg transition-colors"
        >
          <UserPlus size={18} />
          Hire Staff
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <User size={20} />
            Human Staff ({humanStaff.length})
          </h3>
          <div className="space-y-2">
            {humanStaff.map((s) => (
              <StaffCard key={s.id} staff={s} onFire={handleFire} />
            ))}
            {humanStaff.length === 0 && (
              <p className="text-gray-400 text-sm">No human staff remaining...</p>
            )}
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Cpu size={20} />
            AI Workers ({aiStaff.length})
          </h3>
          <div className="space-y-2">
            {aiStaff.map((s) => (
              <StaffCard key={s.id} staff={s} onFire={handleFire} />
            ))}
            {aiStaff.length === 0 && (
              <p className="text-gray-400 text-sm">No AI workers yet. Keep advancing AI integration!</p>
            )}
          </div>
        </div>
      </div>

      {showHireModal && (
        <HireModal
          candidates={candidates}
          cash={cash}
          onHire={handleHire}
          onClose={() => {
            playClick();
            setShowHireModal(false);
          }}
        />
      )}
    </div>
  );
}

interface StaffCardProps {
  staff: Staff;
  onFire: (id: string) => void;
}

function StaffCard({ staff, onFire }: StaffCardProps) {
  const { toggleAIAugmentation, aiIntegration, projects } = useGameStore();
  const { playClick, playWarning } = useSound();
  const project = projects.find(p => p.id === staff.assignedProjectId);

  const handleToggleAI = () => {
    if (staff.isAugmented) {
      playWarning();
    } else {
      playClick();
    }
    toggleAIAugmentation(staff.id);
  };

  return (
    <div className={`bg-gray-700 rounded-lg p-3 ${staff.type === 'ai' ? 'border border-cyan-800' : ''}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{staff.avatar}</span>
          <div>
            <div className="font-medium">{staff.name}</div>
            <div className="text-xs text-gray-400 capitalize">{staff.role} • {staff.dialect}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {staff.type === 'human' && aiIntegration.level > 0 && (
            <button
              onClick={handleToggleAI}
              className={`p-1.5 rounded transition-colors ${
                staff.isAugmented 
                  ? 'bg-cyan-600 text-white' 
                  : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
              }`}
              title={staff.isAugmented ? 'Remove AI augmentation' : 'Add AI augmentation'}
            >
              <Zap size={14} />
            </button>
          )}
          <button
            onClick={() => onFire(staff.id)}
            className="p-1.5 rounded bg-red-600/20 text-red-400 hover:bg-red-600/40 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <div className="grid grid-cols-5 gap-1 text-xs">
          {Object.entries(staff.skills).map(([skill, level]) => (
            <div key={skill} className="text-center">
              <div className="capitalize text-gray-400 text-[10px] mb-1">{skill.slice(0, 4)}</div>
              <div className="flex justify-center gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-sm ${
                      i <= level ? getSkillColor(level as 1|2|3|4|5) : 'bg-gray-600'
                    }`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center text-xs">
          <span className="text-gray-400">
            {formatMoney(staff.salary)}/mo
          </span>
          {staff.type === 'human' && (
            <span className={getMoraleColor(staff.morale)}>
              Morale: {staff.morale}%
            </span>
          )}
          {staff.type === 'ai' && (
            <span className="text-cyan-400">
              Efficiency: 150%
            </span>
          )}
        </div>

        <div className="text-xs text-gray-400">
          {project ? (
            <span className="text-emerald-400">Working on: {project.name}</span>
          ) : (
            <span>Unassigned</span>
          )}
        </div>

        {staff.isAugmented && (
          <div className="flex items-center gap-1 text-xs text-cyan-400">
            <Zap size={12} />
            <span>AI Augmented</span>
            {staff.aiTools.length > 0 && (
              <span className="ml-1">({staff.aiTools.map(t => t.name).join(', ')})</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface HireModalProps {
  candidates: Candidate[];
  cash: number;
  onHire: (id: string, salary: number) => void;
  onClose: () => void;
}

function HireModal({ candidates, cash, onHire, onClose }: HireModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Hire Candidates</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {candidates.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No candidates available. Generate new ones!</p>
        ) : (
          <div className="space-y-3">
            {candidates.map((candidate) => (
              <div 
                key={candidate.id} 
                className={`bg-gray-700 rounded-lg p-4 ${
                  candidate.type === 'ai' ? 'border border-cyan-800' : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{candidate.avatar}</span>
                    <div>
                      <div className="font-medium">{candidate.name}</div>
                      <div className="text-xs text-gray-400 capitalize">
                        {candidate.type === 'ai' ? '🤖 AI Worker' : '👤 Human'} • {candidate.role}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onHire(candidate.id, candidate.salary)}
                    disabled={cash < candidate.salary * 2}
                    className={`px-3 py-1 rounded text-sm transition-colors ${
                      cash >= candidate.salary * 2
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    Hire ({formatMoney(candidate.salary * 2)})
                  </button>
                </div>

                <div className="mt-3">
                  <div className="text-xs text-gray-400 mb-1">{candidate.dialect}</div>
                  <div className="grid grid-cols-5 gap-1 text-xs">
                    {Object.entries(candidate.skills).map(([skill, level]) => (
                      <div key={skill} className="text-center">
                        <div className="capitalize text-gray-400 text-[10px] mb-1">{skill.slice(0, 4)}</div>
                        <div className="flex justify-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <div
                              key={i}
                              className={`w-2 h-2 rounded-sm ${
                                i <= level ? getSkillColor(level as 1|2|3|4|5) : 'bg-gray-600'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-2 text-xs text-gray-400">
                  Salary: {formatMoney(candidate.salary)}/month
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
