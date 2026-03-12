import * as Tone from 'tone';

type SoundType = 'click' | 'success' | 'warning' | 'error' | 'phase' | 'coin' | 'typing';

class SoundService {
  private synth: Tone.PolySynth | null = null;
  private isInitialized = false;
  private volume = 0.5;

  private sounds: Record<SoundType, { notes: string[]; duration: string }> = {
    click: { notes: ['C5'], duration: '16n' },
    success: { notes: ['C5', 'E5', 'G5'], duration: '8n' },
    warning: { notes: ['A4', 'A4'], duration: '16n' },
    error: { notes: ['E3', 'C3'], duration: '8n' },
    phase: { notes: ['C4', 'E4', 'G4', 'C5'], duration: '4n' },
    coin: { notes: ['G4', 'C5'], duration: '32n' },
    typing: { notes: ['C6'], duration: '64n' },
  };

  async init() {
    if (this.isInitialized) return;
    
    await Tone.start();
    
    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: {
        attack: 0.01,
        decay: 0.1,
        sustain: 0.3,
        release: 0.1,
      },
    }).toDestination();
    
    this.isInitialized = true;
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.synth) {
      this.synth.volume.value = Tone.gainToDb(this.volume * 0.5);
    }
  }

  async play(type: SoundType) {
    if (!this.isInitialized) {
      await this.init();
    }
    
    if (!this.synth || this.volume === 0) return;

    const sound = this.sounds[type];
    if (!sound) return;

    const now = Tone.now();
    sound.notes.forEach((note, i) => {
      this.synth?.triggerAttackRelease(note, sound.duration, now + i * 0.08);
    });
  }

  playClick() {
    this.play('click');
  }

  playSuccess() {
    this.play('success');
  }

  playWarning() {
    this.play('warning');
  }

  playError() {
    this.play('error');
  }

  playPhaseTransition() {
    this.play('phase');
  }

  playCoin() {
    this.play('coin');
  }

  playTyping() {
    this.play('typing');
  }

  dispose() {
    this.synth?.dispose();
    this.synth = null;
    this.isInitialized = false;
  }
}

export const soundService = new SoundService();
