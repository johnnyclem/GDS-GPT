import Phaser from 'phaser'
import { OfficeWorker } from './OfficeWorker'
import { OFFICE_COLORS, getOfficeSizeForStaff, TILE_WIDTH, TILE_HEIGHT, OFFICE_SIZES } from './constants'
import { cartToIso, getTileDepth, getDeskPosition } from './IsometricUtils'
import type { Staff } from '../types/staff'

export interface OfficeSceneConfig {
  onWorkerClick: (staffId: string, x: number, y: number) => void
  onFloorClick: (x: number, y: number) => void
}

interface FurnitureItem {
  type: 'desk' | 'whiteboard' | 'plant' | 'coffee' | 'meeting'
  col: number
  row: number
  container: Phaser.GameObjects.Container
}

export class OfficeScene extends Phaser.Scene {
  private workers: Map<string, OfficeWorker> = new Map()
  private furniture: FurnitureItem[] = []
  private floorTiles: Phaser.GameObjects.Graphics[] = []
  private decorations: Phaser.GameObjects.Graphics[] = []
  private occupiedPositions: Set<string> = new Set()
  public callbacks!: OfficeSceneConfig
  private currentOfficeSize = OFFICE_SIZES.small
  private isDragging = false
  private dragStartX = 0
  private dragStartY = 0
  private cameraStartX = 0
  private cameraStartY = 0
  private wanderTimer?: Phaser.Time.TimerEvent

  constructor() {
    super({ key: 'OfficeScene' })
  }

  init(data: OfficeSceneConfig): void {
    this.callbacks = data
  }

  create(): void {
    this.createFloor(this.currentOfficeSize.cols, this.currentOfficeSize.rows)
    this.createOfficeDecorations()
    this.setupCameraControls()
    this.startWanderingBehavior()
    
    this.input.on('gameobjectdown', (pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      if (gameObject instanceof OfficeWorker && this.callbacks?.onWorkerClick) {
        this.callbacks.onWorkerClick(gameObject.staffId, pointer.x, pointer.y)
      }
    })
    
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.rightButtonDown() && this.callbacks?.onFloorClick) {
        this.callbacks.onFloorClick(pointer.x, pointer.y)
      }
    })
  }

  private createFloor(cols: number, rows: number): void {
    this.floorTiles.forEach(tile => tile.destroy())
    this.floorTiles = []
    
    const centerX = this.cameras.main.width / 2
    const centerY = this.cameras.main.height / 2
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const tile = this.add.graphics()
        const iso = cartToIso(col, row)
        const screenX = centerX + iso.x
        const screenY = centerY + iso.y
        
        const isCheckerboard = (col + row) % 2 === 0
        const isEdge = col === 0 || row === 0 || col === cols - 1 || row === rows - 1
        
        tile.fillStyle(isCheckerboard ? OFFICE_COLORS.floorHighlight : OFFICE_COLORS.floor, 1)
        
        tile.beginPath()
        tile.moveTo(screenX, screenY - TILE_HEIGHT / 2)
        tile.lineTo(screenX + TILE_WIDTH / 2, screenY)
        tile.lineTo(screenX, screenY + TILE_HEIGHT / 2)
        tile.lineTo(screenX - TILE_WIDTH / 2, screenY)
        tile.closePath()
        tile.fillPath()
        
        if (isEdge) {
          tile.lineStyle(2, OFFICE_COLORS.floorShadow, 0.5)
          tile.beginPath()
          tile.moveTo(screenX, screenY - TILE_HEIGHT / 2)
          tile.lineTo(screenX + TILE_WIDTH / 2, screenY)
          tile.lineTo(screenX, screenY + TILE_HEIGHT / 2)
          tile.lineTo(screenX - TILE_WIDTH / 2, screenY)
          tile.closePath()
          tile.strokePath()
        }
        
        tile.setDepth(getTileDepth(col, row))
        
        this.floorTiles.push(tile)
      }
    }
    
    this.currentOfficeSize = { cols, rows, maxStaff: this.currentOfficeSize.maxStaff }
  }

  private createOfficeDecorations(): void {
    const centerX = this.cameras.main.width / 2
    const centerY = this.cameras.main.height / 2
    
    this.createWhiteboard(centerX - 200, centerY - 100)
    this.createWhiteboard(centerX + 150, centerY - 50)
    
    this.createPlant(centerX - 280, centerY + 50)
    this.createPlant(centerX + 280, centerY + 80)
    
    this.createCoffeeArea(centerX + 200, centerY + 150)
    
    this.createMeetingArea(centerX - 150, centerY + 180)
  }

  private createWhiteboard(x: number, y: number): void {
    const wb = this.add.graphics()
    wb.fillStyle(OFFICE_COLORS.whiteboardFrame, 1)
    wb.fillRect(-50, -35, 100, 5)
    wb.fillRect(-50, -35, 5, 50)
    wb.fillRect(45, -35, 5, 50)
    wb.fillRect(-50, 10, 100, 5)
    
    wb.fillStyle(OFFICE_COLORS.whiteboard, 1)
    wb.fillRect(-45, -30, 90, 40)
    
    wb.fillStyle(0x3366ff, 0.7)
    wb.fillRect(-40, -25, 30, 3)
    wb.fillRect(-40, -18, 50, 3)
    wb.fillRect(-40, -11, 40, 3)
    
    wb.fillStyle(0xff6633, 0.7)
    wb.fillRect(-40, -4, 35, 3)
    wb.fillRect(-40, 3, 45, 3)
    
    wb.setPosition(x, y)
    wb.setDepth(1000)
    this.decorations.push(wb)
  }

  private createPlant(x: number, y: number): void {
    const plant = this.add.graphics()
    
    plant.fillStyle(OFFICE_COLORS.plantPot, 1)
    plant.fillTriangle(-15, 0, 15, 0, 0, 25)
    plant.fillRect(-12, -8, 24, 10)
    
    plant.fillStyle(OFFICE_COLORS.plant, 1)
    plant.fillCircle(0, -25, 18)
    plant.fillCircle(-12, -18, 12)
    plant.fillCircle(12, -18, 12)
    plant.fillCircle(0, -38, 10)
    
    plant.fillStyle(0x1a6b1a, 1)
    plant.fillCircle(-5, -28, 5)
    plant.fillCircle(8, -22, 4)
    
    plant.setPosition(x, y)
    plant.setDepth(500)
    this.decorations.push(plant)
  }

  private createCoffeeArea(x: number, y: number): void {
    const coffee = this.add.graphics()
    
    coffee.fillStyle(0x555555, 1)
    coffee.fillRect(-25, -20, 50, 40)
    coffee.fillStyle(0x444444, 1)
    coffee.fillRect(-20, -25, 40, 8)
    
    coffee.fillStyle(OFFICE_COLORS.coffee, 1)
    coffee.fillRect(-15, -15, 12, 8)
    coffee.fillRect(3, -15, 12, 8)
    
    coffee.fillStyle(OFFICE_COLORS.coffeeLight, 1)
    coffee.fillCircle(-9, -12, 4)
    coffee.fillCircle(9, -12, 4)
    
    coffee.fillStyle(0x333333, 1)
    coffee.fillRect(-10, 5, 8, 12)
    coffee.fillRect(2, 5, 8, 12)
    
    coffee.fillStyle(0xffffff, 1)
    coffee.fillCircle(-6, -11, 2)
    coffee.fillCircle(6, -11, 2)
    
    coffee.setPosition(x, y)
    coffee.setDepth(500)
    this.decorations.push(coffee)
  }

  private createMeetingArea(x: number, y: number): void {
    const meeting = this.add.graphics()
    
    meeting.fillStyle(0x4a4a5a, 1)
    meeting.fillEllipse(0, 0, 80, 40)
    meeting.lineStyle(2, 0x5a5a6a, 1)
    meeting.strokeEllipse(0, 0, 80, 40)
    
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2
      const chairX = Math.cos(angle) * 50
      const chairY = Math.sin(angle) * 25
      
      meeting.fillStyle(OFFICE_COLORS.chair, 1)
      meeting.fillCircle(chairX, chairY, 8)
    }
    
    meeting.fillStyle(0x3a3a4a, 1)
    meeting.fillRect(-15, -10, 30, 20)
    
    meeting.fillStyle(0x445566, 1)
    meeting.fillRect(-12, -7, 24, 14)
    
    meeting.setPosition(x, y)
    meeting.setDepth(400)
    this.decorations.push(meeting)
  }

  private createDesk(col: number, row: number): Phaser.GameObjects.Container {
    const desk = this.add.container(0, 0)
    const iso = cartToIso(col, row)
    const centerX = this.cameras.main.width / 2
    const centerY = this.cameras.main.height / 2
    desk.setPosition(centerX + iso.x, centerY + iso.y)
    
    const deskGraphic = this.add.graphics()
    
    deskGraphic.fillStyle(OFFICE_COLORS.desk, 1)
    deskGraphic.beginPath()
    deskGraphic.moveTo(0, -10)
    deskGraphic.lineTo(20, 0)
    deskGraphic.lineTo(0, 10)
    deskGraphic.lineTo(-20, 0)
    deskGraphic.closePath()
    deskGraphic.fillPath()
    
    deskGraphic.fillStyle(OFFICE_COLORS.deskHighlight, 1)
    deskGraphic.beginPath()
    deskGraphic.moveTo(0, -10)
    deskGraphic.lineTo(20, 0)
    deskGraphic.lineTo(0, 2)
    deskGraphic.lineTo(-20, 0)
    deskGraphic.closePath()
    deskGraphic.fillPath()
    
    const monitor = this.add.graphics()
    monitor.fillStyle(OFFICE_COLORS.monitor, 1)
    monitor.fillRect(-8, -35, 16, 14)
    
    const glowColor = Phaser.Math.RND.pick([OFFICE_COLORS.monitorGlow, 0x00aaff, 0x00ff88])
    monitor.fillStyle(glowColor, 0.4)
    monitor.fillRect(-6, -33, 12, 10)
    
    monitor.lineStyle(1, 0x444444, 1)
    monitor.fillRect(-2, -21, 4, 6)
    
    const chair = this.add.graphics()
    chair.fillStyle(OFFICE_COLORS.chair, 1)
    chair.fillEllipse(0, 18, 14, 8)
    chair.fillStyle(OFFICE_COLORS.chairSeat, 1)
    chair.fillRect(-6, 10, 12, 8)
    
    desk.add([deskGraphic, monitor, chair])
    desk.setDepth(getTileDepth(col, row) + 5)
    
    const item: FurnitureItem = {
      type: 'desk',
      col,
      row,
      container: desk
    }
    this.furniture.push(item)
    this.occupiedPositions.add(`${col},${row}`)
    
    return desk
  }

  private setupCameraControls(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.middleButtonDown() || (pointer.leftButtonDown() && pointer.event.shiftKey)) {
        this.isDragging = true
        this.dragStartX = pointer.x
        this.dragStartY = pointer.y
        this.cameraStartX = this.cameras.main.scrollX
        this.cameraStartY = this.cameras.main.scrollY
      }
    })
    
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.isDragging) {
        const dx = pointer.x - this.dragStartX
        const dy = pointer.y - this.dragStartY
        this.cameras.main.scrollX = this.cameraStartX - dx
        this.cameras.main.scrollY = this.cameraStartY - dy
      }
    })
    
    this.input.on('pointerup', () => {
      this.isDragging = false
    })
    
    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gameObjects: any, _deltaX: number, deltaY: number) => {
      const zoomFactor = deltaY > 0 ? 0.9 : 1.1
      const newZoom = Phaser.Math.Clamp(this.cameras.main.zoom * zoomFactor, 0.5, 2)
      this.cameras.main.setZoom(newZoom)
    })
  }

  private startWanderingBehavior(): void {
    this.wanderTimer = this.time.addEvent({
      delay: 4000,
      callback: () => this.makeWorkersWander(),
      loop: true,
    })
    
    this.time.addEvent({
      delay: 8000,
      callback: () => this.makeWorkersSpeak(),
      loop: true,
    })
  }

  private makeWorkersSpeak(): void {
    const workerArray = Array.from(this.workers.values())
    if (workerArray.length === 0) return
    
    const randomWorker = workerArray[Math.floor(Math.random() * workerArray.length)]
    if (randomWorker.currentState !== 'walking') {
      randomWorker.showRandomSpeech()
    }
  }

  private makeWorkersWander(): void {
    this.workers.forEach(worker => {
      if (worker.currentState === 'idle' && Math.random() < 0.4) {
        const wanderTargets = [
          { col: Phaser.Math.Between(1, this.currentOfficeSize.cols - 2), row: Phaser.Math.Between(1, this.currentOfficeSize.rows - 2) },
          { col: this.currentOfficeSize.cols - 2, row: this.currentOfficeSize.rows - 2 },
          { col: 1, row: 1 },
        ]
        
        const target = Phaser.Math.RND.pick(wanderTargets)
        const key = `${target.col},${target.row}`
        
        if (!this.occupiedPositions.has(key) || this.isWalkablePosition(target.col, target.row)) {
          const oldPos = worker.getPosition()
          this.occupiedPositions.delete(`${oldPos.col},${oldPos.row}`)
          worker.moveToTile(target.col, target.row, () => {
            this.occupiedPositions.add(`${target.col},${target.row}`)
          })
        }
      }
    })
  }

  private isWalkablePosition(col: number, row: number): boolean {
    if (col < 0 || col >= this.currentOfficeSize.cols || row < 0 || row >= this.currentOfficeSize.rows) {
      return false
    }
    
    for (const item of this.furniture) {
      if (item.type === 'desk' && item.col === col && item.row === row) {
        return false
      }
    }
    
    return true
  }

  public updateStaff(staffList: Staff[]): void {
    console.log('updateStaff called with', staffList.length, 'workers')
    const officeSize = getOfficeSizeForStaff(staffList.length)
    console.log('Office size:', officeSize)
    
    if (officeSize.cols !== this.currentOfficeSize.cols || officeSize.rows !== this.currentOfficeSize.rows) {
      this.resizeOffice(officeSize.cols, officeSize.rows, staffList.length)
    }
    
    const currentIds = new Set(this.workers.keys())
    const newIds = new Set(staffList.map(s => s.id))
    
    currentIds.forEach(id => {
      if (!newIds.has(id)) {
        const worker = this.workers.get(id)
        if (worker) {
          const pos = worker.getPosition()
          this.occupiedPositions.delete(`${pos.col},${pos.row}`)
          
          const deskIndex = this.furniture.findIndex(
            f => f.type === 'desk' && f.col === pos.col && f.row === pos.row
          )
          if (deskIndex !== -1) {
            this.furniture[deskIndex].container.destroy()
            this.furniture.splice(deskIndex, 1)
          }
          
          worker.destroy()
          this.workers.delete(id)
        }
      }
    })
    
    staffList.forEach((staff, index) => {
      const existingWorker = this.workers.get(staff.id)
      
      if (existingWorker) {
        existingWorker.updateFromStaff(staff)
      } else {
        const pos = getDeskPosition(index, this.currentOfficeSize.cols)
        console.log('Creating worker', staff.name, 'at position', pos)
        const worker = new OfficeWorker({
          scene: this,
          staff,
          col: pos.col,
          row: pos.row,
          spriteIndex: index,
        })
        
        this.createDesk(pos.col, pos.row)
        this.add.existing(worker)
        console.log('Worker created at world pos:', worker.x, worker.y)
        this.workers.set(staff.id, worker)
      }
    })
  }

  private resizeOffice(cols: number, rows: number, _staffCount: number): void {
    this.createFloor(cols, rows)
    this.createOfficeDecorations()
    
    this.furniture.forEach(item => {
      if (item.type === 'desk') {
        item.container.destroy()
      }
    })
    this.furniture = this.furniture.filter(f => f.type !== 'desk')
    this.occupiedPositions.clear()
    
    const workers = Array.from(this.workers.values())
    workers.forEach((worker, index) => {
      const pos = getDeskPosition(index, cols)
      this.createDesk(pos.col, pos.row)
      worker.moveToTile(pos.col, pos.row)
    })
  }

  public showWorkerEmotion(staffId: string, emotion: 'happy' | 'stressed' | 'confused' | 'idea'): void {
    const worker = this.workers.get(staffId)
    if (worker) {
      worker.showEmotion(emotion)
    }
  }

  public showWorkerSpeech(staffId: string, text: string, duration?: number): void {
    const worker = this.workers.get(staffId)
    if (worker) {
      worker.showSpeechBubble(text, duration)
    }
  }

  public showWorkerBug(staffId: string): void {
    const worker = this.workers.get(staffId)
    if (worker) {
      worker.showBugIndicator()
    }
  }

  public celebrateWorker(staffId: string): void {
    const worker = this.workers.get(staffId)
    if (worker) {
      worker.celebrate()
    }
  }

  public celebrateAll(): void {
    this.workers.forEach(worker => worker.celebrate())
  }

  public showNotification(text: string, type: 'success' | 'warning' | 'info' = 'info'): void {
    const colors = {
      success: 0x50c878,
      warning: 0xffd700,
      info: 0x4a9eff,
    }
    
    const notification = this.add.container(
      this.cameras.main.width / 2,
      100
    )
    notification.setScrollFactor(0)
    notification.setDepth(1000)
    
    const bg = this.add.graphics()
    bg.fillStyle(colors[type], 0.95)
    bg.fillRoundedRect(-140, -25, 280, 50, 12)
    bg.lineStyle(2, 0xffffff, 0.3)
    bg.strokeRoundedRect(-140, -25, 280, 50, 12)
    
    const textObj = this.add.text(0, 0, text, {
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
      fontFamily: 'system-ui, sans-serif',
    })
    textObj.setOrigin(0.5)
    
    notification.add([bg, textObj])
    notification.setAlpha(0)
    notification.setY(80)
    
    this.tweens.add({
      targets: notification,
      alpha: 1,
      y: 100,
      duration: 300,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.time.delayedCall(2500, () => {
          this.tweens.add({
            targets: notification,
            alpha: 0,
            y: 120,
            duration: 300,
            onComplete: () => notification.destroy(),
          })
        })
      },
    })
  }

  public triggerPhaseTransition(phase: number): void {
    const phaseNames = ['', 'Human Era', 'AI Adoption', 'AI Replacement', 'AI Dominance']
    
    const overlay = this.add.graphics()
    overlay.fillStyle(0x000000, 0)
    overlay.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height)
    overlay.setScrollFactor(0)
    overlay.setDepth(2000)
    
    const text = this.add.text(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      `Phase ${phase}: ${phaseNames[phase]}`,
      {
        fontSize: '36px',
        color: '#ffffff',
        fontStyle: 'bold',
        fontFamily: 'system-ui, sans-serif',
        stroke: '#000000',
        strokeThickness: 6,
      }
    )
    text.setOrigin(0.5)
    text.setScrollFactor(0)
    text.setDepth(2001)
    text.setAlpha(0)
    
    this.tweens.add({
      targets: overlay,
      alpha: 0.8,
      duration: 500,
      onComplete: () => {
        this.tweens.add({
          targets: text,
          alpha: 1,
          scale: { from: 0.8, to: 1 },
          duration: 500,
          ease: 'Back.easeOut',
          onComplete: () => {
            this.time.delayedCall(2500, () => {
              this.tweens.add({
                targets: [overlay, text],
                alpha: 0,
                duration: 500,
                onComplete: () => {
                  overlay.destroy()
                  text.destroy()
                },
              })
            })
          },
        })
      },
    })
    
    if (phase === 4) {
      this.triggerGlitchEffect()
    }
  }

  private triggerGlitchEffect(): void {
    const glitchOverlay = this.add.graphics()
    glitchOverlay.fillStyle(0x00ffff, 0.05)
    glitchOverlay.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height)
    glitchOverlay.setScrollFactor(0)
    glitchOverlay.setDepth(1999)
    
    this.tweens.add({
      targets: glitchOverlay,
      alpha: { from: 0.05, to: 0.15 },
      duration: 80,
      yoyo: true,
      repeat: 8,
      onComplete: () => glitchOverlay.destroy(),
    })
  }

  public highlightWorker(staffId: string): void {
    const worker = this.workers.get(staffId)
    if (worker) {
      const highlight = this.add.graphics()
      highlight.fillStyle(0xffffff, 0.3)
      highlight.fillCircle(0, -25, 35)
      worker.addAt(highlight, 0)
      
      this.tweens.add({
        targets: highlight,
        alpha: 0,
        scale: 1.5,
        duration: 500,
        onComplete: () => highlight.destroy(),
      })
    }
  }

  public panToWorker(staffId: string): void {
    const worker = this.workers.get(staffId)
    if (worker) {
      this.cameras.main.pan(worker.x, worker.y, 600, 'Sine.easeInOut', true)
    }
  }

  public setZoom(zoom: number): void {
    this.cameras.main.setZoom(Phaser.Math.Clamp(zoom, 0.5, 2))
  }

  public resetView(): void {
    this.cameras.main.pan(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      500,
      'Sine.easeInOut',
      true
    )
    this.cameras.main.setZoom(1)
  }

  public getWorkerAt(x: number, y: number): OfficeWorker | null {
    for (const worker of this.workers.values()) {
      const bounds = worker.getBounds()
      if (bounds.contains(x, y)) {
        return worker
      }
    }
    return null
  }

  shutdown(): void {
    if (this.wanderTimer) {
      this.wanderTimer.destroy()
    }
    this.workers.forEach(w => w.destroy())
    this.workers.clear()
    this.furniture.forEach(f => f.container.destroy())
    this.furniture = []
    this.floorTiles.forEach(t => t.destroy())
    this.floorTiles = []
    this.decorations.forEach(d => d.destroy())
    this.decorations = []
    this.occupiedPositions.clear()
  }
}
