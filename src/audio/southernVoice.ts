/**
 * Real Audible Spoken Southern Thai Voice Engine ("ชาวเลปักษ์ใต้")
 * Uses pre-recorded audio clip hooks (if provided) with working Web Speech API
 * Thai TTS fallback (`th-TH`) so every iconic line actually speaks out loud
 * with synchronized caption callbacks and anti-spam cooldown guards.
 */

export type SouthernVoiceCueId =
  | 'speeding'
  | 'rare_awesome'
  | 'rare_lucky'
  | 'rare_real'
  | 'crash'
  | 'greet'
  | 'temple_fortune'
  | 'rain_start'
  | 'npc_taewaa';

export interface SouthernVoiceLine {
  id: SouthernVoiceCueId;
  textTh: string;
  rate: number;
  pitch: number;
  /** Optional hook for pre-recorded studio MP3/OGG clip URL */
  audioClipUrl?: string;
}

export const SOUTHERN_VOICE_LINES: Record<SouthernVoiceCueId, SouthernVoiceLine[]> = {
  speeding: [
    {
      id: 'speeding',
      textTh: 'ขับให้มันหิดน้องเหอ! หัวใจจะวาย!',
      rate: 1.18,
      pitch: 1.12,
    },
  ],
  rare_awesome: [
    {
      id: 'rare_awesome',
      textTh: 'หรอยแรงนิ!',
      rate: 1.08,
      pitch: 1.18,
    },
  ],
  rare_lucky: [
    {
      id: 'rare_lucky',
      textTh: 'ดวงดีจัด!',
      rate: 1.1,
      pitch: 1.2,
    },
  ],
  rare_real: [
    {
      id: 'rare_real',
      textTh: 'อันนี้แหละของแทร่!',
      rate: 1.06,
      pitch: 1.1,
    },
  ],
  crash: [
    {
      id: 'crash',
      textTh: 'วอย! ตาแหกแล้ว!',
      rate: 1.22,
      pitch: 1.24,
    },
  ],
  greet: [
    {
      id: 'greet',
      textTh: 'ว่าไงพวกมึง!',
      rate: 1.06,
      pitch: 1.04,
    },
    {
      id: 'greet',
      textTh: 'แต่ว่า... วันนี้ลมทะเลดีแรงนิ ว่าไงพวกมึง!',
      rate: 1.04,
      pitch: 1.06,
    },
  ],
  temple_fortune: [
    {
      id: 'temple_fortune',
      textTh: 'แต่ว่า... ดวงน้องเอ็งรอบนี้ของแทร่เลยนิ!',
      rate: 1.02,
      pitch: 1.05,
    },
  ],
  rain_start: [
    {
      id: 'rain_start',
      textTh: 'แต่ว่า... ฝนแปดแดดสี่มาอีกแล้วน้องเหอ เก็บของไวๆ!',
      rate: 1.05,
      pitch: 1.08,
    },
  ],
  npc_taewaa: [
    {
      id: 'npc_taewaa',
      textTh: 'แต่ว่า... แวะชิมของหรอยร้านพี่ก่อนมั้ยน้อง',
      rate: 1.04,
      pitch: 1.08,
    },
  ],
};

class SouthernVoiceEngine {
  public enabled = true;
  public muted = false;
  public onCaption: ((textTh: string, cueId: SouthernVoiceCueId) => void) | null = null;
  private clipHooks: Partial<Record<SouthernVoiceCueId, string>> = {};
  private lastPlayedByCue = new Map<SouthernVoiceCueId, number>();
  private activeAudio: HTMLAudioElement | null = null;
  private lastGlobalMs = 0;

  /** Register a pre-recorded studio audio clip URL for any voice cue */
  public registerAudioClip(cueId: SouthernVoiceCueId, url: string) {
    this.clipHooks[cueId] = url;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stop();
    }
  }

  public stop() {
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  /** Play a cue by ID with cooldown guard (returns caption text or null if throttled) */
  public speakCue(cueId: SouthernVoiceCueId, minCooldownMs = 3800): string | null {
    const now = Date.now();
    if (now - this.lastGlobalMs < 900) return null;
    const prev = this.lastPlayedByCue.get(cueId) ?? 0;
    if (now - prev < minCooldownMs) return null;

    const pool = SOUTHERN_VOICE_LINES[cueId];
    const line = pool[Math.floor(Math.random() * pool.length)];
    this.lastPlayedByCue.set(cueId, now);
    this.lastGlobalMs = now;

    this.onCaption?.(line.textTh, cueId);
    if (!this.enabled || this.muted) return line.textTh;

    const hookUrl = this.clipHooks[cueId] ?? line.audioClipUrl;
    if (hookUrl && typeof Audio !== 'undefined') {
      try {
        this.stop();
        const audio = new Audio(hookUrl);
        audio.volume = 0.9;
        this.activeAudio = audio;
        audio.play().catch(() => this.speakTts(line.textTh, line.rate, line.pitch));
        return line.textTh;
      } catch {
        // fallback to Web Speech API
      }
    }

    this.speakTts(line.textTh, line.rate, line.pitch);
    return line.textTh;
  }

  /** Play one of the 3 rare-item celebration lines at random */
  public speakRareItem(): string | null {
    const cues: SouthernVoiceCueId[] = ['rare_awesome', 'rare_lucky', 'rare_real'];
    const pick = cues[Math.floor(Math.random() * cues.length)];
    return this.speakCue(pick, 1400);
  }

  /** Speak any custom Southern Thai text directly (used by AI fortune teller & NPCs) */
  public speakText(textTh: string, rate = 1.05, pitch = 1.08) {
    const clean = textTh.trim();
    if (!clean) return;
    this.onCaption?.(clean, 'npc_taewaa');
    if (!this.enabled || this.muted) return;
    this.speakTts(clean, rate, pitch);
  }

  private speakTts(textTh: string, rate = 1.06, pitch = 1.08) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(textTh);
      utter.lang = 'th-TH';
      utter.rate = Math.max(0.7, Math.min(1.45, rate));
      utter.pitch = Math.max(0.75, Math.min(1.4, pitch));
      utter.volume = 1;
      const voices = synth.getVoices();
      const thaiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('th'));
      if (thaiVoice) utter.voice = thaiVoice;
      synth.speak(utter);
    } catch {
      // safe no-op in unsupported headless browsers
    }
  }
}

export const southernVoice = new SouthernVoiceEngine();
