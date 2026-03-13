import Phaser from 'phaser'

export interface SpriteConfig {
  role: 'developer' | 'designer' | 'producer' | 'ai'
  skinTone: number
  hairColor: number
  outfitColor: number
}

const SPRITE_WIDTH = 32
const SPRITE_HEIGHT = 40
const SCALE = 2

const ROLE_CONFIGS: Record<string, Partial<SpriteConfig>> = {
  developer: {
    hairColor: 0x2c1810,
    outfitColor: 0x2563eb,
  },
  designer: {
    hairColor: 0x8b5a2b,
    outfitColor: 0xec4899,
  },
  producer: {
    hairColor: 0x4a3728,
    outfitColor: 0x059669,
  },
  ai: {
    skinTone: 0x3a3a5a,
    hairColor: 0x00ffff,
    outfitColor: 0x1e3a5f,
  },
}

export class ChibiSpriteGenerator {
  private scene: Phaser.Scene
  private textureKey: string

  constructor(scene: Phaser.Scene, config: SpriteConfig) {
    this.scene = scene
    this.textureKey = `chibi-${config.role}-${Phaser.Math.RND.uuid()}`
    this.generateTexture(config)
  }

  getTextureKey(): string {
    return this.textureKey
  }

  private generateTexture(config: SpriteConfig): void {
    const roleConfig = ROLE_CONFIGS[config.role] || {}
    const finalConfig = { ...config, ...roleConfig }
    
    const totalFrames = 22
    const textureWidth = SPRITE_WIDTH * totalFrames
    const textureHeight = SPRITE_HEIGHT
    
    const canvas = document.createElement('canvas')
    canvas.width = textureWidth * SCALE
    canvas.height = textureHeight * SCALE
    const ctx = canvas.getContext('2d')!
    ctx.imageSmoothingEnabled = false
    
    for (let frame = 0; frame < totalFrames; frame++) {
      const offsetX = frame * SPRITE_WIDTH * SCALE
      this.drawFrame(ctx, offsetX, 0, frame, finalConfig)
    }
    
    this.scene.textures.addCanvas(this.textureKey, canvas)
    
    const texture = this.scene.textures.get(this.textureKey)
    if (texture) {
      for (let i = 0; i < totalFrames; i++) {
        texture.add(i, 0, i * SPRITE_WIDTH * SCALE, 0, SPRITE_WIDTH * SCALE, SPRITE_HEIGHT * SCALE)
      }
    }
  }

  private drawFrame(ctx: CanvasRenderingContext2D, ox: number, oy: number, frame: number, config: SpriteConfig): void {
    const isAI = config.role === 'ai'
    const bobOffset = frame % 2 === 1 ? 1 : 0
    const walkPhase = frame % 4
    const armSwing = walkPhase === 1 ? -1 : walkPhase === 3 ? 1 : 0
    const legPhase = walkPhase === 1 || walkPhase === 2 ? 1 : 0
    
    const isWorking = frame >= 14 && frame <= 17
    const isHappy = frame >= 18 && frame <= 19
    const isStressed = frame >= 20 && frame <= 21
    
    ctx.save()
    
    if (isAI) {
      this.drawAIBody(ctx, ox, oy + bobOffset, frame, config)
    } else {
      this.drawHumanBody(ctx, ox, oy + bobOffset, frame, config, armSwing, legPhase, isWorking)
    }
    
    this.drawHead(ctx, ox, oy + bobOffset, frame, config, isWorking, isHappy, isStressed)
    
    if (isWorking && frame % 2 === 0) {
      this.drawTypingEffect(ctx, ox, oy)
    }
    
    if (isHappy) {
      this.drawHappyEffect(ctx, ox, oy)
    }
    
    if (isStressed) {
      this.drawStressedEffect(ctx, ox, oy)
    }
    
    ctx.restore()
  }

  private drawHumanBody(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    _frame: number,
    config: SpriteConfig,
    armSwing: number,
    _legPhase: number,
    isWorking: boolean
  ): void {
    const s = SCALE
    
    ctx.fillStyle = this.colorToHex(config.outfitColor)
    
    ctx.fillRect(ox + 12*s, oy + 18*s, 8*s, 12*s)
    ctx.fillRect(ox + 11*s, oy + 20*s, 10*s, 10*s)
    
    if (isWorking) {
      ctx.fillRect(ox + 8*s, oy + 22*s, 4*s, 6*s)
      ctx.fillRect(ox + 20*s, oy + 22*s, 4*s, 6*s)
    } else {
      ctx.fillRect(ox + 8*s + armSwing*s, oy + 20*s, 3*s, 8*s)
      ctx.fillRect(ox + 21*s - armSwing*s, oy + 20*s, 3*s, 8*s)
    }
    
    ctx.fillStyle = this.colorToHex(0x4a4a5a)
    ctx.fillRect(ox + 12*s, oy + 30*s, 3*s, 6*s)
    ctx.fillRect(ox + 17*s, oy + 30*s, 3*s, 6*s)
    
    ctx.fillStyle = this.colorToHex(0x5a5a6a)
    ctx.fillRect(ox + 11*s, oy + 32*s, 4*s, 4*s)
    ctx.fillRect(ox + 17*s, oy + 32*s, 4*s, 4*s)
  }

  private drawAIBody(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    frame: number,
    config: SpriteConfig
  ): void {
    const s = SCALE
    const hoverOffset = Math.sin(frame * 0.5) * 2
    
    ctx.fillStyle = this.colorToHex(config.outfitColor)
    ctx.fillRect(ox + 10*s, oy + 20*s + hoverOffset, 12*s, 14*s)
    
    ctx.fillStyle = this.colorToHex(0x2a2a4a)
    ctx.fillRect(ox + 12*s, oy + 22*s + hoverOffset, 8*s, 6*s)
    
    const glowIntensity = 0.5 + Math.sin(frame * 0.3) * 0.3
    ctx.fillStyle = `rgba(0, 255, 255, ${glowIntensity})`
    ctx.fillRect(ox + 13*s, oy + 23*s + hoverOffset, 6*s, 4*s)
    
    ctx.fillStyle = this.colorToHex(0x1a1a2a)
    ctx.fillRect(ox + 11*s, oy + 18*s + hoverOffset, 10*s, 3*s)
    
    ctx.fillStyle = this.colorToHex(0x00ffff)
    ctx.fillRect(ox + 10*s - 2*s, oy + 16*s + hoverOffset, 2*s, 2*s)
    ctx.fillRect(ox + 20*s, oy + 16*s + hoverOffset, 2*s, 2*s)
  }

  private drawHead(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    frame: number,
    config: SpriteConfig,
    isWorking: boolean,
    isHappy: boolean,
    isStressed: boolean
  ): void {
    const s = SCALE
    const isAI = config.role === 'ai'
    
    if (isAI) {
      ctx.fillStyle = this.colorToHex(0x3a3a5a)
      ctx.beginPath()
      ctx.arc(ox + 16*s, oy + 10*s, 8*s, 0, Math.PI * 2)
      ctx.fill()
      
      ctx.fillStyle = this.colorToHex(0x00ffff)
      ctx.fillRect(ox + 10*s, oy + 8*s, 12*s, 4*s)
      
      ctx.fillStyle = this.colorToHex(0x00aaaa)
      ctx.fillRect(ox + 11*s, oy + 9*s, 3*s, 2*s)
      ctx.fillRect(ox + 18*s, oy + 9*s, 3*s, 2*s)
      
      ctx.fillStyle = this.colorToHex(0x00ffff)
      ctx.fillRect(ox + 14*s, oy + 3*s, 4*s, 3*s)
      ctx.fillRect(ox + 15*s, oy + 1*s, 2*s, 2*s)
    } else {
      ctx.fillStyle = this.colorToHex(config.skinTone)
      ctx.fillRect(ox + 10*s, oy + 4*s, 12*s, 12*s)
      ctx.fillRect(ox + 11*s, oy + 3*s, 10*s, 2*s)
      ctx.fillRect(ox + 11*s, oy + 14*s, 10*s, 2*s)
      
      ctx.fillStyle = this.colorToHex(config.hairColor)
      ctx.fillRect(ox + 10*s, oy + 2*s, 12*s, 4*s)
      ctx.fillRect(ox + 9*s, oy + 4*s, 2*s, 4*s)
      ctx.fillRect(ox + 21*s, oy + 4*s, 2*s, 4*s)
      
      if (config.role === 'developer') {
        ctx.fillRect(ox + 9*s, oy + 5*s, 14*s, 2*s)
      } else if (config.role === 'designer') {
        ctx.fillStyle = this.colorToHex(0xff69b4)
        ctx.fillRect(ox + 13*s, oy - 1*s, 6*s, 4*s)
        ctx.fillRect(ox + 14*s, oy - 3*s, 4*s, 2*s)
      }
      
      if (isWorking) {
        ctx.fillStyle = this.colorToHex(0x333333)
        ctx.fillRect(ox + 12*s, oy + 8*s, 3*s, 2*s)
        ctx.fillRect(ox + 17*s, oy + 8*s, 3*s, 2*s)
      } else if (isHappy) {
        ctx.fillStyle = this.colorToHex(0x333333)
        ctx.fillRect(ox + 12*s, oy + 7*s, 3*s, 1*s)
        ctx.fillRect(ox + 17*s, oy + 7*s, 3*s, 1*s)
        ctx.fillStyle = this.colorToHex(0xff6b6b)
        ctx.fillRect(ox + 14*s, oy + 11*s, 4*s, 1*s)
      } else if (isStressed) {
        ctx.fillStyle = this.colorToHex(0x333333)
        ctx.fillRect(ox + 11*s, oy + 9*s, 4*s, 1*s)
        ctx.fillRect(ox + 17*s, oy + 9*s, 4*s, 1*s)
        ctx.fillStyle = this.colorToHex(0x333333)
        ctx.fillRect(ox + 14*s, oy + 12*s, 4*s, 1*s)
      } else {
        const blinkFrame = frame % 30
        ctx.fillStyle = this.colorToHex(0x333333)
        if (blinkFrame < 2) {
          ctx.fillRect(ox + 12*s, oy + 8*s, 3*s, 1*s)
          ctx.fillRect(ox + 17*s, oy + 8*s, 3*s, 1*s)
        } else {
          ctx.fillRect(ox + 12*s, oy + 8*s, 3*s, 2*s)
          ctx.fillRect(ox + 17*s, oy + 8*s, 3*s, 2*s)
        }
      }
      
      ctx.fillStyle = `rgba(255, 180, 180, 0.3)`
      ctx.fillRect(ox + 10*s, oy + 11*s, 2*s, 2*s)
      ctx.fillRect(ox + 20*s, oy + 11*s, 2*s, 2*s)
    }
  }

  private drawTypingEffect(ctx: CanvasRenderingContext2D, ox: number, oy: number): void {
    const s = SCALE
    ctx.fillStyle = this.colorToHex(0xffffff)
    ctx.fillRect(ox + 7*s, oy + 28*s, 2*s, 1*s)
    ctx.fillRect(ox + 23*s, oy + 28*s, 2*s, 1*s)
  }

  private drawHappyEffect(ctx: CanvasRenderingContext2D, ox: number, oy: number): void {
    const s = SCALE
    ctx.fillStyle = this.colorToHex(0xffd700)
    ctx.fillRect(ox + 6*s, oy + 2*s, 2*s, 2*s)
    ctx.fillRect(ox + 24*s, oy + 2*s, 2*s, 2*s)
    ctx.fillRect(ox + 8*s, oy - 1*s, 2*s, 2*s)
    ctx.fillRect(ox + 22*s, oy - 1*s, 2*s, 2*s)
  }

  private drawStressedEffect(ctx: CanvasRenderingContext2D, ox: number, oy: number): void {
    const s = SCALE
    ctx.fillStyle = this.colorToHex(0x4a90d9)
    ctx.fillRect(ox + 7*s, oy + 5*s, 2*s, 3*s)
    ctx.fillRect(ox + 23*s, oy + 5*s, 2*s, 3*s)
  }

  private colorToHex(color: number): string {
    return '#' + color.toString(16).padStart(6, '0')
  }

  static createAnimations(scene: Phaser.Scene, textureKey: string, _sprite: Phaser.GameObjects.Sprite): void {
    const frameRate = 8
    
    if (!scene.anims.exists(`${textureKey}-idle`)) {
      scene.anims.create({
        key: `${textureKey}-idle`,
        frames: [
          { key: textureKey, frame: 0 },
          { key: textureKey, frame: 1 },
        ],
        frameRate,
        repeat: -1,
      })
    }
    
    if (!scene.anims.exists(`${textureKey}-walk-down`)) {
      scene.anims.create({
        key: `${textureKey}-walk-down`,
        frames: [
          { key: textureKey, frame: 2 },
          { key: textureKey, frame: 3 },
          { key: textureKey, frame: 4 },
          { key: textureKey, frame: 5 },
        ],
        frameRate,
        repeat: -1,
      })
    }
    
    if (!scene.anims.exists(`${textureKey}-walk-up`)) {
      scene.anims.create({
        key: `${textureKey}-walk-up`,
        frames: [
          { key: textureKey, frame: 6 },
          { key: textureKey, frame: 7 },
          { key: textureKey, frame: 8 },
          { key: textureKey, frame: 9 },
        ],
        frameRate,
        repeat: -1,
      })
    }
    
    if (!scene.anims.exists(`${textureKey}-walk-side`)) {
      scene.anims.create({
        key: `${textureKey}-walk-side`,
        frames: [
          { key: textureKey, frame: 10 },
          { key: textureKey, frame: 11 },
          { key: textureKey, frame: 12 },
          { key: textureKey, frame: 13 },
        ],
        frameRate,
        repeat: -1,
      })
    }
    
    if (!scene.anims.exists(`${textureKey}-work`)) {
      scene.anims.create({
        key: `${textureKey}-work`,
        frames: [
          { key: textureKey, frame: 14 },
          { key: textureKey, frame: 15 },
          { key: textureKey, frame: 16 },
          { key: textureKey, frame: 17 },
        ],
        frameRate: 6,
        repeat: -1,
      })
    }
    
    if (!scene.anims.exists(`${textureKey}-happy`)) {
      scene.anims.create({
        key: `${textureKey}-happy`,
        frames: [
          { key: textureKey, frame: 18 },
          { key: textureKey, frame: 19 },
        ],
        frameRate: 4,
        repeat: -1,
      })
    }
    
    if (!scene.anims.exists(`${textureKey}-stressed`)) {
      scene.anims.create({
        key: `${textureKey}-stressed`,
        frames: [
          { key: textureKey, frame: 20 },
          { key: textureKey, frame: 21 },
        ],
        frameRate: 6,
        repeat: -1,
      })
    }
  }
}

export function generateSpriteConfig(role: string, index: number = 0): SpriteConfig {
  const skinTones = [0xffdbac, 0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524]
  const hairColors = [0x2c1810, 0x4a3728, 0x8b5a2b, 0xd4a574, 0x1a1a1a, 0x8b0000]
  
  return {
    role: role as SpriteConfig['role'],
    skinTone: skinTones[index % skinTones.length],
    hairColor: hairColors[(index + 2) % hairColors.length],
    outfitColor: 0x2563eb,
  }
}
