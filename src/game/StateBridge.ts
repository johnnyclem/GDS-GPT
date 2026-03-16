import type { OfficeScene } from './OfficeScene'
import type { Staff } from '../types/staff'
import type { Project } from '../types/project'
import type { GamePhase } from '../types/game'

export interface StateBridgeSyncData {
  staff: Staff[]
  phase: GamePhase
  releasedProjects: Project[]
}

export class StateBridge {
  private scene: OfficeScene
  private previousStaffIds: Set<string> = new Set()
  private previousPhase: GamePhase | null = null
  private previousProjectIds: Set<string> = new Set()

  constructor(scene: OfficeScene) {
    this.scene = scene
  }

  public sync(state: StateBridgeSyncData): void {
    this.scene.updateStaff(state.staff)
    
    this.checkPhaseChange(state.phase)
    this.checkProjectCompletion(new Set(state.releasedProjects.map(p => p.id)))
    this.checkMoraleChanges(state.staff)
    this.checkNewHires(state.staff)
    
    this.previousStaffIds = new Set(state.staff.map(s => s.id))
    this.previousProjectIds = new Set(state.releasedProjects.map(p => p.id))
  }

  private checkPhaseChange(currentPhase: GamePhase): void {
    if (this.previousPhase !== null && this.previousPhase !== currentPhase) {
      this.scene.triggerPhaseTransition(currentPhase)
    }
    this.previousPhase = currentPhase
  }

  private checkProjectCompletion(currentProjectIds: Set<string>): void {
    currentProjectIds.forEach(id => {
      if (!this.previousProjectIds.has(id)) {
        this.scene.celebrateAll()
        this.scene.showNotification('Project Released!', 'success')
      }
    })
  }

  private checkMoraleChanges(staff: Staff[]): void {
    staff.forEach(s => {
      if (s.morale < 30) {
        this.scene.showWorkerEmotion(s.id, 'stressed')
      } else if (s.morale > 80) {
        this.scene.showWorkerEmotion(s.id, 'happy')
      }
    })
  }

  private checkNewHires(staff: Staff[]): void {
    staff.forEach(s => {
      if (!this.previousStaffIds.has(s.id)) {
        this.scene.showWorkerSpeech(s.id, `Hi, I'm ${s.name}!`, 3000)
        this.scene.highlightWorker(s.id)
      }
    })
  }

  public showStaffSpeech(staffId: string, text: string, duration?: number): void {
    this.scene.showWorkerSpeech(staffId, text, duration)
  }

  public showStaffEmotion(staffId: string, emotion: 'happy' | 'stressed' | 'confused' | 'idea'): void {
    this.scene.showWorkerEmotion(staffId, emotion)
  }

  public celebrateStaff(staffId: string): void {
    this.scene.celebrateWorker(staffId)
  }

  public showNotification(text: string, type: 'success' | 'warning' | 'info' = 'info'): void {
    this.scene.showNotification(text, type)
  }

  public panToStaff(staffId: string): void {
    this.scene.panToWorker(staffId)
  }

  public resetView(): void {
    this.scene.resetView()
  }

  public destroy(): void {
    this.previousStaffIds.clear()
    this.previousProjectIds.clear()
  }
}
