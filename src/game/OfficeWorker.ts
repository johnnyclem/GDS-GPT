import Phaser from 'phaser'
import { ChibiSpriteGenerator, generateSpriteConfig, type SpriteConfig } from './ChibiSpriteGenerator'
import { cartToIso, getTileDepth } from './IsometricUtils'
import type { Staff } from '../types/staff'
import type { OfficeScene } from './OfficeScene'

export type WorkerState = 'idle' | 'walking' | 'working' | 'happy' | 'stressed'

interface WorkerConfig {
  scene: Phaser.Scene
  staff: Staff
  col: number
  row: number
  spriteIndex: number
}

export class OfficeWorker extends Phaser.GameObjects.Container {
  public staffId: string
  public staff: Staff
  public role: string
  public currentState: WorkerState = 'idle'
  
  private sprite: Phaser.GameObjects.Sprite
  private shadow: Phaser.GameObjects.Graphics
  private emotionBubble: Phaser.GameObjects.Container | null = null
  private glowEffect: Phaser.GameObjects.Graphics | null = null
  private textField: Phaser.GameObjects.Text | null = null
  private projectIndicator: Phaser.GameObjects.Container | null = null
  private bugIndicator: Phaser.GameObjects.Container | null = null
  
  private currentCol: number
  private currentRow: number
  private textureKey: string
  
  private isAIAugmented: boolean = false
  private spriteConfig: SpriteConfig

  constructor(config: WorkerConfig) {
    super(config.scene, 0, 0)
    
    this.staffId = config.staff.id
    this.staff = config.staff
    this.role = config.staff.role
    this.currentCol = config.col
    this.currentRow = config.row
    
    this.spriteConfig = generateSpriteConfig(config.staff.role, config.spriteIndex)
    this.spriteConfig.outfitColor = this.getRoleColor(config.staff.role)
    
    if (config.staff.type === 'ai') {
      this.spriteConfig.role = 'ai'
    }
    
    const generator = new ChibiSpriteGenerator(config.scene, this.spriteConfig)
    this.textureKey = generator.getTextureKey()
    
    this.shadow = this.scene.add.graphics()
    this.drawShadow()
    this.add(this.shadow)
    
    this.sprite = this.scene.add.sprite(0, 0, this.textureKey, 0)
    this.sprite.setScale(1)
    this.sprite.setOrigin(0.5, 0.75)
    this.add(this.sprite)
    
    ChibiSpriteGenerator.createAnimations(this.scene, this.textureKey, this.sprite)
    this.sprite.play(`${this.textureKey}-idle`)
    
    this.updatePosition()
    
    this.setSize(60, 80)
    const hitArea = new Phaser.Geom.Rectangle(-30, -75, 60, 85)
    this.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains)
    
    this.on('pointerover', () => {
      this.sprite.setTint(0xaaffaa)
      document.body.style.cursor = 'pointer'
    })
    
    this.on('pointerout', () => {
      this.sprite.clearTint()
      document.body.style.cursor = 'default'
    })
    
    this.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      console.log('Worker container clicked:', this.staffId, 'at', pointer.x, pointer.y)
      const scene = this.scene as OfficeScene
      if (scene.callbacks?.onWorkerClick) {
        scene.callbacks.onWorkerClick(this.staffId, pointer.x, pointer.y)
      }
    })
  }

  private getRoleColor(role: string): number {
    const colors: Record<string, number> = {
      developer: 0x2563eb,
      designer: 0xec4899,
      producer: 0x059669,
      writer: 0x8b5cf6,
      sound: 0xf59e0b,
    }
    return colors[role] || 0x6b7280
  }

  private drawShadow(): void {
    this.shadow.clear()
    this.shadow.fillStyle(0x000000, 0.15)
    this.shadow.fillEllipse(0, 4, 26, 10)
  }

  private updatePosition(): void {
    const iso = cartToIso(this.currentCol, this.currentRow)
    const centerX = this.scene.cameras.main.width / 2
    const centerY = this.scene.cameras.main.height / 2
    this.setPosition(centerX + iso.x, centerY + iso.y)
    this.setDepth(getTileDepth(Math.round(this.currentCol), Math.round(this.currentRow)) + 10)
  }

  public setWorkerState(state: WorkerState): void {
    if (this.currentState === state) return
    this.currentState = state
    
    switch (state) {
      case 'working':
        this.sprite.play(`${this.textureKey}-work`, true)
        break
      case 'happy':
        this.sprite.play(`${this.textureKey}-happy`, true)
        break
      case 'stressed':
        this.sprite.play(`${this.textureKey}-stressed`, true)
        break
      case 'walking':
        this.sprite.play(`${this.textureKey}-walk-down`, true)
        break
      case 'idle':
      default:
        this.sprite.play(`${this.textureKey}-idle`, true)
        break
    }
  }

  public showEmotion(type: 'happy' | 'stressed' | 'confused' | 'idea'): void {
    this.hideEmotion()
    
    const emotionIcons: Record<string, string> = {
      happy: '😊',
      stressed: '😰',
      confused: '🤔',
      idea: '💡',
    }
    
    this.emotionBubble = this.scene.add.container(0, -75)
    
    const bubble = this.scene.add.graphics()
    bubble.fillStyle(0xffffff, 1)
    bubble.fillCircle(0, 0, 14)
    bubble.lineStyle(2, 0x333333, 1)
    bubble.strokeCircle(0, 0, 14)
    
    const icon = this.scene.add.text(0, 0, emotionIcons[type] || '❓', {
      fontSize: '16px',
    })
    icon.setOrigin(0.5)
    
    this.emotionBubble.add([bubble, icon])
    this.add(this.emotionBubble)
    
    this.scene.tweens.add({
      targets: this.emotionBubble,
      y: -85,
      duration: 300,
      ease: 'Back.easeOut',
    })
    
    this.scene.time.delayedCall(2500, () => this.hideEmotion())
  }

  private hideEmotion(): void {
    if (this.emotionBubble) {
      this.scene.tweens.add({
        targets: this.emotionBubble,
        alpha: 0,
        y: -95,
        duration: 200,
        onComplete: () => {
          this.emotionBubble?.destroy()
          this.emotionBubble = null
        },
      })
    }
  }

  public showSpeechBubble(text: string, duration: number = 3000): void {
    if (this.textField) {
      this.textField.destroy()
    }
    
    const bubble = this.scene.add.container(0, -90)
    
    const bg = this.scene.add.graphics()
    bg.fillStyle(0xffffff, 0.95)
    bg.fillRoundedRect(-70, -32, 140, 38, 10)
    bg.lineStyle(2, 0x333333, 1)
    bg.strokeRoundedRect(-70, -32, 140, 38, 10)
    bg.fillTriangle(-5, 6, 5, 6, 0, 18)
    
    const textObj = this.scene.add.text(0, -13, text, {
      fontSize: '12px',
      color: '#1a1a2e',
      fontFamily: 'system-ui, sans-serif',
      wordWrap: { width: 130 },
      align: 'center',
    })
    textObj.setOrigin(0.5)
    
    bubble.add([bg, textObj])
    bubble.setAlpha(0)
    bubble.setScale(0.8)
    this.add(bubble)
    
    this.textField = textObj
    
    this.scene.tweens.add({
      targets: bubble,
      alpha: 1,
      scale: 1,
      duration: 200,
      ease: 'Back.easeOut',
    })
    
    this.scene.time.delayedCall(duration, () => {
      this.scene.tweens.add({
        targets: bubble,
        alpha: 0,
        scale: 0.8,
        duration: 150,
        onComplete: () => {
          bubble.destroy()
          if (this.textField === textObj) this.textField = null
        },
      })
    })
  }

  public setAIAugmented(augmented: boolean): void {
    this.isAIAugmented = augmented
    
    if (augmented && !this.glowEffect) {
      this.glowEffect = this.scene.add.graphics()
      this.updateGlow()
      this.addAt(this.glowEffect, 0)
      
      this.scene.tweens.add({
        targets: this,
        glowAlpha: { from: 0.3, to: 0.6 },
        duration: 600,
        yoyo: true,
        repeat: -1,
        onUpdate: () => this.updateGlow(),
      })
    } else if (!augmented && this.glowEffect) {
      this.glowEffect.destroy()
      this.glowEffect = null
    }
  }

  private glowAlpha: number = 0.3

  private updateGlow(): void {
    if (!this.glowEffect) return
    this.glowEffect.clear()
    this.glowEffect.fillStyle(0x00ffff, this.glowAlpha * 0.5)
    this.glowEffect.fillCircle(0, -20, 35)
    this.glowEffect.fillStyle(0x00ffff, this.glowAlpha)
    this.glowEffect.fillCircle(0, -20, 25)
  }

  public setHasBug(hasBug: boolean): void {
    if (hasBug) {
      this.sprite.setTint(0xffaaaa)
    } else if (!this.isAIAugmented) {
      this.sprite.clearTint()
    }
  }

  public moveToTile(col: number, row: number, onComplete?: () => void): void {
    const dx = col - this.currentCol
    const dy = row - this.currentRow
    const targetIso = cartToIso(col, row)
    const centerX = this.scene.cameras.main.width / 2
    const centerY = this.scene.cameras.main.height / 2
    const targetX = centerX + targetIso.x
    const targetY = centerY + targetIso.y
    const startX = this.x
    const startY = this.y
    
    this.setWorkerState('walking')
    
    if (Math.abs(dx) > Math.abs(dy)) {
      this.sprite.play(`${this.textureKey}-walk-side`, true)
      this.sprite.setFlipX(dx < 0)
    } else {
      this.sprite.play(dy < 0 ? `${this.textureKey}-walk-up` : `${this.textureKey}-walk-down`, true)
    }
    
    this.scene.tweens.add({
      targets: this,
      x: targetX,
      y: targetY,
      duration: 500,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        const progress = Math.abs(targetX - startX) > 0.01 
          ? (this.x - startX) / (targetX - startX)
          : (this.y - startY) / (targetY - startY)
        const interpCol = this.currentCol + (col - this.currentCol) * progress
        const interpRow = this.currentRow + (row - this.currentRow) * progress
        this.setDepth(getTileDepth(Math.round(interpCol), Math.round(interpRow)) + 10)
      },
      onComplete: () => {
        this.currentCol = col
        this.currentRow = row
        this.sprite.setFlipX(false)
        this.setWorkerState('idle')
        onComplete?.()
      }
    })
  }

  public updateFromStaff(staff: Staff): void {
    this.staff = staff
    this.setAIAugmented(staff.isAugmented || false)
    this.setProjectAssigned(!!staff.assignedProjectId)
    
    if (staff.assignedProjectId) {
      this.setWorkerState('working')
    } else if (staff.morale < 30) {
      this.setWorkerState('stressed')
    } else if (staff.morale > 80) {
      this.setWorkerState('happy')
    } else {
      this.setWorkerState('idle')
    }
  }

  private setProjectAssigned(assigned: boolean): void {
    if (assigned && !this.projectIndicator) {
      this.projectIndicator = this.scene.add.container(20, -55)
      
      const bg = this.scene.add.graphics()
      bg.fillStyle(0x3b82f6, 0.9)
      bg.fillCircle(0, 0, 8)
      
      const icon = this.scene.add.text(0, 0, '💼', { fontSize: '10px' })
      icon.setOrigin(0.5)
      
      this.projectIndicator.add([bg, icon])
      this.add(this.projectIndicator)
    } else if (!assigned && this.projectIndicator) {
      this.projectIndicator.destroy()
      this.projectIndicator = null
    }
  }

  public showBugIndicator(): void {
    if (this.bugIndicator) return
    
    this.bugIndicator = this.scene.add.container(-20, -55)
    
    const bg = this.scene.add.graphics()
    bg.fillStyle(0xef4444, 0.9)
    bg.fillCircle(0, 0, 8)
    
    const icon = this.scene.add.text(0, 0, '🐛', { fontSize: '10px' })
    icon.setOrigin(0.5)
    
    this.bugIndicator.add([bg, icon])
    this.add(this.bugIndicator)
    
    this.scene.tweens.add({
      targets: this.bugIndicator,
      y: -60,
      duration: 200,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        this.scene.time.delayedCall(2000, () => {
          this.bugIndicator?.destroy()
          this.bugIndicator = null
        })
      }
    })
  }

  public showRandomSpeech(): void {
    const speeches = [
      "Need more coffee...",
      "This bug is tricky!",
      "Almost done!",
      "Great progress today!",
      " deadline approaching...",
      "Can someone review this?",
      "AI is helping a lot!",
      "I miss the old days...",
    ]
    
    const text = speeches[Math.floor(Math.random() * speeches.length)]
    this.showSpeechBubble(text, 2500)
  }

  public getPosition(): { col: number; row: number } {
    return { col: this.currentCol, row: this.currentRow }
  }

  public celebrate(): void {
    this.showEmotion('happy')
    this.setWorkerState('happy')
    
    for (let i = 0; i < 12; i++) {
      const delay = i * 30
      this.scene.time.delayedCall(delay, () => {
        const confetti = this.scene.add.graphics()
        confetti.fillStyle(Phaser.Display.Color.RandomRGB().color, 1)
        confetti.fillRect(-3, -3, 6, 6)
        confetti.setPosition(this.x, this.y - 50)
        this.scene.add.existing(confetti)
        
        const targetX = this.x + Phaser.Math.Between(-50, 50)
        const targetY = this.y - Phaser.Math.Between(30, 80)
        
        this.scene.tweens.add({
          targets: confetti,
          x: targetX,
          y: targetY,
          alpha: 0,
          angle: Phaser.Math.Between(0, 360),
          scale: 0,
          duration: 600,
          ease: 'Quad.easeOut',
          onComplete: () => confetti.destroy(),
        })
      })
    }
  }

  destroy(fromScene?: boolean): void {
    this.hideEmotion()
    if (this.glowEffect) {
      this.glowEffect.destroy()
      this.glowEffect = null
    }
    super.destroy(fromScene)
  }
}
