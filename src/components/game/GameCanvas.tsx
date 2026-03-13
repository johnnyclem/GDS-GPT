import { useEffect, useRef, useState, useCallback } from 'react'
import Phaser from 'phaser'
import { OfficeScene } from '../../game/OfficeScene'
import { StateBridge } from '../../game/StateBridge'
import { useGameStore } from '../../store/gameStore'
import ContextMenu from './ContextMenu'
import ChatModal from './ChatModal'
import type { Staff } from '../../types/staff'

interface ContextMenuState {
  visible: boolean
  x: number
  y: number
  staffId: string | null
  staffName: string
  staffRole: string
}

interface ChatModalState {
  open: boolean
  staff: Staff | null
}

export default function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)
  const sceneRef = useRef<OfficeScene | null>(null)
  const bridgeRef = useRef<StateBridge | null>(null)
  const syncIntervalRef = useRef<number | null>(null)
  const staffRef = useRef<Staff[]>([])
  
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    visible: false,
    x: 0,
    y: 0,
    staffId: null,
    staffName: '',
    staffRole: '',
  })
  
  const [chatModal, setChatModal] = useState<ChatModalState>({
    open: false,
    staff: null,
  })
  
  const staff = useGameStore(state => state.staff)
  const phase = useGameStore(state => state.phase)
  const releasedProjects = useGameStore(state => state.releasedProjects)
  const assignStaffToProject = useGameStore(state => state.assignStaffToProject)
  const projects = useGameStore(state => state.projects)
  const toggleAIAugmentation = useGameStore(state => state.toggleAIAugmentation)
  const fireStaff = useGameStore(state => state.fireStaff)
  
  useEffect(() => {
    staffRef.current = staff
  }, [staff])

  const handleWorkerClick = useCallback((staffId: string, x: number, y: number) => {
    const worker = staffRef.current.find(s => s.id === staffId)
    if (worker) {
      setContextMenu({
        visible: true,
        x,
        y,
        staffId,
        staffName: worker.name,
        staffRole: worker.role,
      })
    }
  }, [])

  const handleFloorClick = useCallback(() => {
    setContextMenu(prev => ({ ...prev, visible: false }))
  }, [])

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: containerRef.current.clientWidth || 800,
      height: containerRef.current.clientHeight || 600,
      backgroundColor: '#1a1a2e',
      scene: OfficeScene,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    }

    gameRef.current = new Phaser.Game(config)
    
    gameRef.current.events.once('ready', () => {
      const scene = gameRef.current?.scene.getScene('OfficeScene') as OfficeScene
      if (scene) {
        sceneRef.current = scene
        scene.callbacks = {
          onWorkerClick: handleWorkerClick,
          onFloorClick: handleFloorClick,
        }
        bridgeRef.current = new StateBridge(scene)
        scene.updateStaff(staff)
      }
    })

    const handleResize = () => {
      if (gameRef.current && containerRef.current) {
        gameRef.current.scale.resize(
          containerRef.current.clientWidth,
          containerRef.current.clientHeight
        )
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current)
      }
      bridgeRef.current?.destroy()
      gameRef.current?.destroy(true)
      gameRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!sceneRef.current) return
    sceneRef.current.updateStaff(staff)
  }, [staff])

  useEffect(() => {
    if (bridgeRef.current) {
      bridgeRef.current.sync({
        staff,
        phase,
        releasedProjects,
      } as any)
    }
  }, [staff, phase, releasedProjects])

  const handleAssignProject = (projectId: string) => {
    if (contextMenu.staffId) {
      assignStaffToProject(contextMenu.staffId, projectId)
      setContextMenu(prev => ({ ...prev, visible: false }))
    }
  }

  const handleToggleAugmentation = () => {
    if (contextMenu.staffId) {
      toggleAIAugmentation(contextMenu.staffId)
      setContextMenu(prev => ({ ...prev, visible: false }))
    }
  }

  const handleFire = () => {
    if (contextMenu.staffId) {
      fireStaff(contextMenu.staffId)
      setContextMenu(prev => ({ ...prev, visible: false }))
    }
  }

  const handleChat = () => {
    if (contextMenu.staffId) {
      const worker = staff.find(s => s.id === contextMenu.staffId)
      if (worker) {
        setChatModal({ open: true, staff: worker })
        setContextMenu(prev => ({ ...prev, visible: false }))
      }
    }
  }

  const handleCloseMenu = () => {
    setContextMenu(prev => ({ ...prev, visible: false }))
  }

  const handleCloseChat = () => {
    setChatModal({ open: false, staff: null })
  }

  const currentStaff = staff.find(s => s.id === contextMenu.staffId)

  return (
    <div className="relative w-full h-full min-h-0">
      <div 
        ref={containerRef} 
        className="absolute inset-0"
        onContextMenu={(e) => e.preventDefault()}
      />
      
      {contextMenu.visible && contextMenu.staffId && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          staffName={contextMenu.staffName}
          staffRole={contextMenu.staffRole}
          isAugmented={currentStaff?.isAugmented || false}
          projects={projects}
          onAssignProject={handleAssignProject}
          onToggleAugmentation={handleToggleAugmentation}
          onFire={handleFire}
          onChat={handleChat}
          onClose={handleCloseMenu}
        />
      )}
      
      {chatModal.open && chatModal.staff && (
        <ChatModal
          staff={chatModal.staff}
          onClose={handleCloseChat}
        />
      )}
    </div>
  )
}
