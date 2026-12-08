import type { GameState } from '@nocturn/engine';

type CueSound = GameState['audioCueSound'];

class NocturnAudioEngine {
  private ctx: AudioContext | null = null;
  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainRunning = false;
  private roVoice: SpeechSynthesisVoice | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
    this.loadVoices();
  }

  private loadVoices(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;
    this.roVoice =
      voices.find((v) => v.lang.toLowerCase() === 'ro-ro') ??
      voices.find((v) => v.lang.toLowerCase().startsWith('ro')) ??
      null;
  }

  public speak(text: string): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) return;
    try {
      this.loadVoices();
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ro-RO';
      if (this.roVoice) utter.voice = this.roVoice;
      utter.rate = 0.94;
      utter.pitch = 0.92;
      utter.volume = 1;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore speech errors on locked mobile tabs
    }
  }

  public stopSpeech(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  public setAmbientRain(active: boolean, volume = 0.14): void {
    if (active === this.rainRunning) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (active) {
      try {
        const bufferSize = ctx.sampleRate * 4;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        // Smooth pink/brown noise approximation for gentle rain sound
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.95 * b2 + white * 0.048;
          data[i] = (b0 + b1 + b2 + white * 0.02) * 1.4;
        }

        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 920;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 1.8);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start();

        this.rainSource = source;
        this.rainGain = gain;
        this.rainRunning = true;
      } catch {
        this.rainRunning = false;
      }
    } else {
      this.rainRunning = false;
      const gain = this.rainGain;
      const src = this.rainSource;
      this.rainGain = null;
      this.rainSource = null;
      if (gain && src) {
        try {
          gain.gain.cancelScheduledValues(ctx.currentTime);
          gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.0);
          setTimeout(() => {
            try {
              src.stop();
              src.disconnect();
            } catch {
              // ignore
            }
          }, 1100);
        } catch {
          // ignore
        }
      }
    }
  }

  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    endFreq?: number,
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playSound(sound: CueSound): void {
    if (sound === 'none') return;
    switch (sound) {
      case 'gong_sleep':
        this.playTone(130, 0, 2.4, 'sine', 0.25, 92);
        this.playTone(196, 0.02, 2.0, 'triangle', 0.09, 146);
        break;
      case 'gong_wake':
        this.playTone(330, 0, 1.4, 'sine', 0.16);
        this.playTone(440, 0.16, 1.4, 'sine', 0.14);
        this.playTone(554, 0.32, 1.6, 'sine', 0.14);
        break;
      case 'bell_step':
        this.playTone(528, 0, 0.75, 'sine', 0.11);
        this.playTone(792, 0.05, 0.55, 'sine', 0.04);
        break;
      case 'fanfare':
        this.playTone(392, 0, 0.35, 'triangle', 0.18);
        this.playTone(523, 0.18, 0.35, 'triangle', 0.18);
        this.playTone(659, 0.36, 0.35, 'triangle', 0.18);
        this.playTone(784, 0.54, 1.1, 'triangle', 0.22);
        break;
      case 'death':
        this.playTone(146.8, 0, 2.0, 'triangle', 0.22);
        this.playTone(220, 0, 1.6, 'sine', 0.12);
        this.playTone(138.6, 0.7, 2.1, 'sine', 0.2);
        break;
      case 'lynch':
        this.playTone(185, 0, 0.9, 'sawtooth', 0.09, 98);
        this.playTone(110, 0.12, 1.6, 'sine', 0.24);
        break;
      case 'victory':
        this.playTone(392, 0, 0.5, 'sine', 0.16);
        this.playTone(493.9, 0.18, 0.5, 'sine', 0.16);
        this.playTone(587.3, 0.36, 0.6, 'sine', 0.18);
        this.playTone(784, 0.56, 1.4, 'triangle', 0.2);
        break;
      case 'jester':
        this.playTone(440, 0, 0.18, 'square', 0.08);
        this.playTone(554, 0.16, 0.18, 'square', 0.08);
        this.playTone(622, 0.32, 0.18, 'square', 0.08);
        this.playTone(466, 0.48, 0.24, 'square', 0.08);
        this.playTone(698, 0.7, 0.75, 'triangle', 0.18);
        break;
    }
  }

  public vibrateWake(): void {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([120, 80, 120]);
      } catch {
        // ignore
      }
    }
  }
}

export const audioEngine = new NocturnAudioEngine();
