import { useEffect, useRef } from 'react'
import type { Project } from '../../types/project'

interface ContextMenuProps {
  x: number
  y: number
  staffName: string
  staffRole: string
  isAugmented: boolean
  projects: Project[]
  onAssignProject: (projectId: string) => void
  onToggleAugmentation: () => void
  onFire: () => void
  onChat: () => void
  onClose: () => void
}

export default function ContextMenu({
  x,
  y,
  staffName,
  staffRole,
  isAugmented,
  projects,
  onAssignProject,
  onToggleAugmentation,
  onFire,
  onChat,
  onClose,
}: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Delay adding the click-outside handler to prevent immediate close
    const timeoutId = setTimeout(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
          onClose()
        }
      }

      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose()
        }
      }

      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleEscape)

      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
        document.removeEventListener('keydown', handleEscape)
      }
    }, 100)

    return () => clearTimeout(timeoutId)
  }, [onClose])

  const availableProjects = projects.filter(p => p.status === 'development' || p.status === 'concept' || p.status === 'polish')
  const roleEmoji: Record<string, string> = {
    developer: '💻',
    designer: '🎨',
    producer: '📋',
    writer: '✍️',
    sound: '🎵',
  }

  return (
    <div
      ref={menuRef}
      className="fixed z-50 min-w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-xl overflow-hidden"
      style={{
        left: Math.min(x, window.innerWidth - 200),
        top: Math.min(y, window.innerHeight - 300),
      }}
    >
      <div className="px-3 py-2 bg-gray-700 border-b border-gray-600">
        <div className="flex items-center gap-2">
          <span className="text-lg">{roleEmoji[staffRole] || '👤'}</span>
          <div>
            <div className="font-medium text-white text-sm">{staffName}</div>
            <div className="text-xs text-gray-400 capitalize">{staffRole}</div>
          </div>
        </div>
      </div>

      <div className="py-1">
        {availableProjects.length > 0 && (
          <div className="px-1 py-1">
            <div className="px-2 text-xs text-gray-500 uppercase tracking-wide mb-1">
              Assign to Project
            </div>
            {availableProjects.map(project => (
              <button
                key={project.id}
                onClick={() => onAssignProject(project.id)}
                className="w-full px-2 py-1.5 text-left text-sm text-gray-300 hover:bg-gray-700 rounded flex items-center gap-2"
              >
                <span>🎮</span>
                <span className="truncate">{project.name}</span>
              </button>
            ))}
          </div>
        )}

        <div className="border-t border-gray-700 my-1" />

        <button
          onClick={onToggleAugmentation}
          className="w-full px-3 py-2 text-left text-sm hover:bg-gray-700 flex items-center gap-2"
        >
          <span className={isAugmented ? 'text-cyan-400' : 'text-gray-400'}>
            {isAugmented ? '🤖' : '👤'}
          </span>
          <span className={isAugmented ? 'text-cyan-400' : 'text-gray-300'}>
            {isAugmented ? 'Disable AI Tools' : 'Enable AI Tools'}
          </span>
        </button>

        <button
          onClick={onChat}
          className="w-full px-3 py-2 text-left text-sm hover:bg-gray-700 flex items-center gap-2"
        >
          <span>💬</span>
          <span className="text-gray-300">Chat with {staffName.split(' ')[0]}</span>
        </button>

        <div className="border-t border-gray-700 my-1" />

        <button
          onClick={onFire}
          className="w-full px-3 py-2 text-left text-sm hover:bg-red-900/30 flex items-center gap-2"
        >
          <span>🚪</span>
          <span className="text-red-400">Fire Employee</span>
        </button>
      </div>
    </div>
  )
}
