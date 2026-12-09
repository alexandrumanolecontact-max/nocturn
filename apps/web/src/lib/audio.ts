import type { GameState } from '@nocturn/engine';

type CueSound = GameState['audioCueSound'];

const VOICE_STORAGE_KEY = 'nocturn_narrator_voice_v1';

// Exclude novelty / robotic / hard-to-understand voices
const BLOCKED_VOICE_KEYWORDS = [
  'albert',
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'deranged',
  'espeak',
  'fred',
  'good news',
  'hysterical',
  'jester',
  'junior',
  'kathy',
  'organ',
  'ralph',
  'superstar',
  'trinoids',
  'whisper',
  'wobble',
  'zarvox',
  'eddy',
  'flo',
  'grandma',
  'grandpa',
  'reed',
  'rocko',
  'sandy',
  'shelley',
];

// Highest clarity, natural, universally understood English narrator voices across iOS, Android, Windows, macOS, Chrome
const PREFERRED_VOICE_PATTERNS: ReadonlyArray<[RegExp, number]> = [
  [/google us english/i, 120],
  [/google uk english (male|female)/i, 115],
  [/microsoft (aria|guy|jenny|andrew|emma|brian|ryan|sonia).*natural/i, 118],
  [/microsoft (aria|guy|jenny|ryan|sonia)/i, 108],
  [/\b(samantha|daniel|ava|allison|alex|serena|karen|moira)\b.*(enhanced|premium)/i, 116],
  [/\b(samantha|daniel|ava|allison|alex|serena)\b/i, 102],
  [/natural|neural|online/i, 85],
  [/enhanced|premium/i, 80],
  [/microsoft (zira|david|mark|george|hazel)/i, 65],
];

function scoreEnglishVoice(v: SpeechSynthesisVoice): number {
  const lang = v.lang.toLowerCase();
  if (!lang.startsWith('en')) return -1;
  const nameLower = v.name.toLowerCase();
  if (BLOCKED_VOICE_KEYWORDS.some((kw) => nameLower.includes(kw))) return -1;

  let score = 20;
  // Favor clear standard US/UK accents understood by everyone
  if (lang === 'en-us' || lang === 'en_us') score += 30;
  else if (lang === 'en-gb' || lang === 'en_gb') score += 26;
  else if (lang === 'en-ca' || lang === 'en-au' || lang === 'en-ie') score += 16;

  for (const [pattern, bonus] of PREFERRED_VOICE_PATTERNS) {
    if (pattern.test(v.name)) {
      score += bonus;
      break;
    }
  }

  if (v.default) score += 5;
  return score;
}

export interface VoiceOption {
  name: string;
  lang: string;
  label: string;
}

class NocturnAudioEngine {
  private ctx: AudioContext | null = null;
  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainRunning = false;
  private bestEnVoice: SpeechSynthesisVoice | null = null;
  private rankedEnVoices: SpeechSynthesisVoice[] = [];
  private preferredVoiceName: string = '';
  private listeners = new Set<() => void>();
  private initializedListeners = false;

  constructor() {
    try {
      this.preferredVoiceName = localStorage.getItem(VOICE_STORAGE_KEY) ?? '';
    } catch {
      this.preferredVoiceName = '';
    }
  }

  private ensureVoiceListener(): void {
    if (this.initializedListeners || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    this.initializedListeners = true;
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      this.loadVoices();
      this.listeners.forEach((fn) => fn());
    });
  }

  public onVoicesChange(cb: () => void): () => void {
    this.ensureVoiceListener();
    this.loadVoices();
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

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
    this.ensureVoiceListener();
    this.loadVoices();
  }

  private loadVoices(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    const scored = voices
      .map((voice) => ({ voice, score: scoreEnglishVoice(voice) }))
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score);

    // Deduplicate identical names
    const seen = new Set<string>();
    this.rankedEnVoices = [];
    for (const { voice } of scored) {
      if (seen.has(voice.name)) continue;
      seen.add(voice.name);
      this.rankedEnVoices.push(voice);
    }

    this.bestEnVoice = this.rankedEnVoices[0] ?? null;
  }

  public getEnglishVoices(): VoiceOption[] {
    this.ensureVoiceListener();
    this.loadVoices();
    return this.rankedEnVoices.slice(0, 12).map((v) => ({
      name: v.name,
      lang: v.lang,
      label: `${v.name.replace(/Microsoft |Google /i, '').replace(/ Online \(Natural\)/i, ' ★')} (${v.lang})`,
    }));
  }

  public getPreferredVoiceName(): string {
    return this.preferredVoiceName;
  }

  public setPreferredVoiceName(name: string): void {
    this.preferredVoiceName = name;
    try {
      if (!name) localStorage.removeItem(VOICE_STORAGE_KEY);
      else localStorage.setItem(VOICE_STORAGE_KEY, name);
    } catch {
      // ignore storage errors
    }
  }

  public testVoice(): void {
    this.unlock();
    this.playSound('bell_step');
    this.speak('Night 1. The town goes to sleep. Everyone, close your eyes. Mafia, wake up.');
  }

  public speak(text: string): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) return;
    try {
      this.ensureVoiceListener();
      this.loadVoices();
      window.speechSynthesis.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      const chosen =
        (this.preferredVoiceName
          ? this.rankedEnVoices.find((v) => v.name === this.preferredVoiceName)
          : null) ?? this.bestEnVoice;

      utter.lang = chosen?.lang || 'en-US';
      if (chosen) utter.voice = chosen;
      // Clear, steady, easy-to-follow pace for everyone listening on a phone speaker
      utter.rate = 0.88;
      utter.pitch = 0.98;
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

  public vibrateDeath(): void {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([220, 90, 380]);
      } catch {
        // ignore
      }
    }
  }

  public vibrateTick(ms = 9): void {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(ms);
      } catch {
        // ignore
      }
    }
  }

  private lastTickAt = 0;

  /** Subtle antique wooden peg tick (warm & deeper as the wheel slows down). */
  public playWheelTick(progress: number): void {
    const nowMs = performance.now();
    if (nowMs - this.lastTickAt < 38) return;
    this.lastTickAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const baseFreq = 620 - progress * 240;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(125, t + 0.028);

    const vol = 0.04 + progress * 0.05;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.04);
  }

  /** Soft wooden release cue when starting the wheel. */
  public playWheelSpinStart(): void {
    this.unlock();
    this.playTone(170, 0, 0.16, 'sine', 0.07, 260);
  }

  /** Faction-neutral calm resonant bronze chord (identical for all factions — zero info leak!). */
  public playWheelWin(): void {
    this.playTone(220, 0, 1.35, 'sine', 0.12);
    this.playTone(329.6, 0.06, 1.25, 'triangle', 0.06);
    this.playTone(440, 0.12, 1.15, 'sine', 0.06);
  }
}

export const audioEngine = new NocturnAudioEngine();
