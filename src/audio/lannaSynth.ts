import { WeatherType } from '../game/types';

export type LannaMood = 'serene' | 'market' | 'mystic' | 'festive';

export type LannaTrackId =
  | 'long_mae_ping'
  | 'so_pan_fai'
  | 'klong_poiluang'
  | 'salo_sueng_evening'
  | 'fon_ngiao'
  | 'fon_daab'
  | 'noi_jaiya'
  | 'prasat_wai'
  | 'doi_mist'
  | 'klom_mueang';

export interface LannaTrackDef {
  id: LannaTrackId;
  nameTh: string;
  descTh: string;
  instrumentsTh: string;
  mood: LannaMood;
  tempoMs: number;
  notes: number[];
}

// Northern Thai Lanna scale frequencies (D pentatonic + F4/Bb4/F5 for Phama/Ngiao & traditional modes)
// 0:D4, 1:E4, 2:F4, 3:G4, 4:A4, 5:Bb4, 6:C5, 7:D5, 8:E5, 9:F5, 10:G5, 11:A5
const LANNA_SCALE = [
  293.66, 329.63, 349.23, 392.0, 440.0, 466.16, 523.25, 587.33, 659.25, 698.46, 783.99, 880.0,
];

export const LANNA_TRACKS: LannaTrackDef[] = [
  {
    id: 'long_mae_ping',
    nameTh: 'ล่องแม่ปิง',
    descTh: 'ทำนองเนิบนาบพริ้วไหวดุจสายน้ำปิงยามเช้ากลางสายหมอก',
    instrumentsTh: 'สะล้อ • ซึง • ขลุ่ยเมือง',
    mood: 'serene',
    tempoMs: 420,
    notes: [7, 6, 4, 3, 4, 6, 7, 10, 7, 6, 4, 1, 3, 4, 3, 0],
  },
  {
    id: 'so_pan_fai',
    nameTh: 'ซอปั่นฝ้าย',
    descTh: 'จังหวะขับซอพื้นเมืองสนุกสนานคู่กาดหมั้วคัวเมืองและการทอผ้า',
    instrumentsTh: 'ปี่แน • ซึง • กลองเต่งทิ้ง',
    mood: 'market',
    tempoMs: 315,
    notes: [4, 7, 8, 7, 4, 3, 4, 7, 10, 8, 7, 4, 7, 6, 4, 3],
  },
  {
    id: 'klong_poiluang',
    nameTh: 'แห่กลองสะบัดชัยงานปอยหลวง',
    descTh: 'ทำนองกึกก้องเร้าใจแห่ต้นเงินและขบวนฟ้อนเทียนงานยี่เป็ง',
    instrumentsTh: 'กลองสะบัดชัย • กลองเต่งทิ้ง • ปี่แน • ฉิ่ง',
    mood: 'festive',
    tempoMs: 285,
    notes: [7, 10, 11, 10, 7, 8, 7, 4, 7, 10, 7, 4, 3, 4, 7, 7],
  },
  {
    id: 'salo_sueng_evening',
    nameTh: 'สะล้อซอซึงยามเย็น',
    descTh: 'ท่วงทำนองพิณเปี๊ยะและสะล้อคลอเสียงลมหนาวบนยอดดอยหลวง',
    instrumentsTh: 'พิณเปี๊ยะ • สะล้อ • ซึง',
    mood: 'mystic',
    tempoMs: 470,
    notes: [0, 4, 7, 6, 4, 0, 3, 4, 7, 10, 7, 4, 3, 0, 1, 0],
  },
  {
    id: 'fon_ngiao',
    nameTh: 'ฟ้อนเงี้ยว (ทำนองไตใหญ่ล้านนา)',
    descTh: 'ทำนองรื่นเริงสะบัดจังหวะชดช้อยแบบฟ้อนกิ่งกะหร่าและฟ้อนเงี้ยว',
    instrumentsTh: 'ปี่แน • สะล้อ • กลองเต่งทิ้ง • ฉิ่ง',
    mood: 'festive',
    tempoMs: 295,
    notes: [7, 9, 10, 9, 7, 5, 4, 5, 7, 9, 7, 5, 4, 2, 4, 0],
  },
  {
    id: 'fon_daab',
    nameTh: 'ฟ้อนดาบเชิงล้านนา',
    descTh: 'ท่วงทำนองฮึกเหิมสง่างามของนักรบเมืองเหนือและการรำดาบ',
    instrumentsTh: 'กลองสะบัดชัย • ปี่แน • ฉิ่ง',
    mood: 'festive',
    tempoMs: 270,
    notes: [0, 4, 7, 7, 10, 9, 7, 4, 5, 4, 2, 0, 4, 7, 4, 0],
  },
  {
    id: 'noi_jaiya',
    nameTh: 'น้อยไจยา (ซอเมืองคลาสสิก)',
    descTh: 'บทเพลงรักพื้นเมืองอันโด่งดัง หวานซึ้งละเมียดละไมสไตล์เจียงใหม่',
    instrumentsTh: 'สะล้อ • ขลุ่ยเมือง • ซึง',
    mood: 'serene',
    tempoMs: 410,
    notes: [4, 6, 7, 8, 7, 6, 4, 3, 1, 3, 4, 6, 4, 3, 1, 0],
  },
  {
    id: 'prasat_wai',
    nameTh: 'ปราสาทไหว (เพลงแห่พิธีโบราณ)',
    descTh: 'สำเนียงขลังสงบเย็นสำหรับงานบูชาเสาอินทขิลและวัดยอดดอย',
    instrumentsTh: 'พิณเปี๊ยะ • สะล้อ • ขลุ่ยเมือง',
    mood: 'mystic',
    tempoMs: 455,
    notes: [0, 2, 4, 7, 9, 7, 4, 2, 4, 5, 4, 2, 0, 2, 0, 0],
  },
  {
    id: 'doi_mist',
    nameTh: 'บรรเลงดอยหมอก',
    descTh: 'เสียงขลุ่ยไม้ไผ่พริ้วลอยเหนือทะเลหมอกและป่าสนยามรุ่งสาง',
    instrumentsTh: 'ขลุ่ยเมือง • พิณเปี๊ยะ • สะล้อ',
    mood: 'serene',
    tempoMs: 445,
    notes: [7, 8, 10, 11, 10, 8, 7, 4, 6, 7, 8, 6, 4, 3, 4, 0],
  },
  {
    id: 'klom_mueang',
    nameTh: 'เพลงกล่อมเมืองเหนือ',
    descTh: 'ทำนองอบอุ่นผ่อนคลายคู่เรือนไม้สักและบ่อน้ำพุร้อนยามค่ำ',
    instrumentsTh: 'ซึง • พิณเปี๊ยะ • ขลุ่ยเมือง',
    mood: 'market',
    tempoMs: 365,
    notes: [3, 4, 6, 7, 6, 4, 3, 1, 0, 1, 3, 4, 6, 4, 3, 0],
  },
];

class LannaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private seqTimer: number | null = null;
  private stepIdx = 0;

  public muted = false;
  public musicEnabled = true;
  public mood: LannaMood = 'serene';
  public currentTrackId: LannaTrackId = 'long_mae_ping';
  public weather: WeatherType = 'clear';
  public ghostDanger = 0; // 0..1
  public currentTrackNameTh = 'ล่องแม่ปิง';

  private ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.35;
    this.masterGain.connect(this.ctx.destination);

    // Setup continuous filtered rain bed (quiet unless raining)
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
    }
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 950;
    filter.Q.value = 0.7;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;

    this.rainSource = this.ctx.createBufferSource();
    this.rainSource.buffer = buffer;
    this.rainSource.loop = true;
    this.rainSource.connect(filter);
    filter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    this.rainSource.start();

    return this.ctx;
  }

  public unlockAndStart() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.seqTimer === null) {
      this.scheduleNextNote();
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.35, this.ctx.currentTime, 0.05);
    }
  }

  public setMood(mood: LannaMood) {
    this.mood = mood;
    const match = LANNA_TRACKS.find((tr) => tr.mood === mood) ?? LANNA_TRACKS[0];
    this.currentTrackId = match.id;
    this.currentTrackNameTh = match.nameTh;
  }

  public selectTrack(trackId: LannaTrackId) {
    const tr = LANNA_TRACKS.find((t) => t.id === trackId) ?? LANNA_TRACKS[0];
    this.currentTrackId = tr.id;
    this.mood = tr.mood;
    this.currentTrackNameTh = tr.nameTh;
    this.stepIdx = 0;
    this.unlockAndStart();
  }

  public setWeather(weather: WeatherType) {
    this.weather = weather;
    if (this.rainGain && this.ctx) {
      const target = weather === 'heavy_rain' ? 0.35 : weather === 'light_rain' ? 0.14 : 0;
      this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.4);
    }
  }

  public setGhostDanger(danger: number) {
    this.ghostDanger = Math.max(0, Math.min(1, danger));
  }

  private scheduleNextNote() {
    const tr = LANNA_TRACKS.find((t) => t.id === this.currentTrackId) ?? LANNA_TRACKS[0];
    const baseMs = tr.tempoMs;
    const dangerSpeed = 1 - this.ghostDanger * 0.35;
    const interval = Math.max(200, Math.round(baseMs * dangerSpeed));

    this.seqTimer = window.setTimeout(() => {
      if (this.musicEnabled && !this.muted && this.ctx && this.ctx.state === 'running') {
        this.playStep();
      }
      this.scheduleNextNote();
    }, interval);
  }

  private playStep() {
    if (!this.ctx || !this.masterGain) return;
    const tr = LANNA_TRACKS.find((t) => t.id === this.currentTrackId) ?? LANNA_TRACKS[0];
    const melody = tr.notes;
    const idx = this.stepIdx % melody.length;
    const scaleNote = melody[idx];
    const freq = LANNA_SCALE[scaleNote];

    // 1. Plucked Sueng (ซึง) on every step (or lighter on ceremonial mystic tracks)
    if (tr.mood !== 'mystic' || idx % 2 === 0) {
      this.playSueng(freq, tr.mood === 'market' ? 0.14 : 0.11);
    }

    // 2. Bowed Salo (สะล้อ), Pi Nae (ปี่แน), or Khlui Mueang (ขลุ่ยเมือง)
    if (idx % 2 === 0) {
      if (this.currentTrackId === 'long_mae_ping' || this.currentTrackId === 'salo_sueng_evening' || this.currentTrackId === 'noi_jaiya') {
        this.playSalo(freq * (this.mood === 'mystic' ? 0.5 : 1), 0.55, 0.085);
      } else if (this.currentTrackId === 'klong_poiluang' || this.currentTrackId === 'fon_ngiao' || this.currentTrackId === 'fon_daab') {
        this.playPiNae(freq, 0.34, 0.068);
        if (this.currentTrackId === 'fon_ngiao') this.playSalo(freq, 0.36, 0.055);
      } else {
        this.playKhlui(freq, 0.42, 0.08);
      }
    }

    // 3. Pin Pia (พิณเปี๊ยะ) harmonic drone every 4 steps
    if (idx % 4 === 0) {
      this.playPinPia(LANNA_SCALE[0] * 0.5, 0.075);
    }

    // 4. Klong Sabat Chai (กลองสะบัดชัย), Klong Teng Thing (กลองเต่งทิ้ง), Ching & Forest Ghost Horror SFX
    if (this.ghostDanger > 0.14) {
      if (idx % 2 === 0) this.playHeartbeat(0.18 + this.ghostDanger * 0.28);
      if (idx % 3 === 0) this.playGhostDrone(this.ghostDanger);
      if (this.ghostDanger > 0.62 && idx % 6 === 0) {
        this.playGhostScream(this.ghostDanger);
      }
      if (this.ghostDanger > 0.45 && idx % 2 === 1) {
        this.playChing(true);
      }
    } else if (this.currentTrackId === 'klong_poiluang' || this.currentTrackId === 'fon_daab') {
      if (idx % 2 === 0) this.playKlongSabatChai(idx % 4 === 0 ? 0.22 : 0.13);
      if (idx % 2 === 1) this.playKlongTengThing(0.14);
      if (idx % 4 === 0) this.playChing(idx % 8 === 0);
    } else if ((this.currentTrackId === 'so_pan_fai' || this.currentTrackId === 'fon_ngiao' || this.currentTrackId === 'klom_mueang') && idx % 2 === 0) {
      if (idx % 4 === 0) this.playKlongTengThing(0.14);
      this.playChing(idx % 4 === 0);
    }

    // Occasional gentle thunder in heavy rain
    if (this.weather === 'heavy_rain' && idx === 0 && Math.random() < 0.28) {
      this.playThunder();
    }

    this.stepIdx++;
  }

  public playHeartbeat(vol = 0.22) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    [0, 0.16].forEach((offset, beat) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(beat === 0 ? 78 : 64, now + offset);
      osc.frequency.exponentialRampToValueAtTime(34, now + offset + 0.14);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(vol * (beat === 0 ? 1 : 0.7), now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.18);
    });
  }

  public playGhostDrone(danger: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(92 + danger * 18, now);
    osc.frequency.linearRampToValueAtTime(76, now + 0.85);
    osc2.frequency.setValueAtTime(622, now); // dissonant eerie metallic whine
    osc2.frequency.linearRampToValueAtTime(585, now + 0.85);

    filter.type = 'lowpass';
    filter.frequency.value = 320 + danger * 420;

    const peak = 0.07 + danger * 0.13;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.95);
    osc2.stop(now + 0.95);
  }

  public playGhostScream(danger: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc2.type = 'square';
    osc.frequency.setValueAtTime(520 + danger * 180, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.55);
    osc2.frequency.setValueAtTime(740, now);
    osc2.frequency.exponentialRampToValueAtTime(310, now + 0.55);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 880;
    filter.Q.value = 1.4;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11 + danger * 0.14, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.6);
    osc2.stop(now + 0.6);
  }

  public playShutter() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.08);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private engineActive = false;

  public playStarterCrank() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    // Starter solenoid click + 3 rhythmic cranking compression pulses + ignition catch
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.14;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(75 + i * 8, t);
      osc.frequency.linearRampToValueAtTime(115 + i * 12, t + 0.08);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.13);
    }
    // Ignition roar catch
    const catchOsc = ctx.createOscillator();
    const catchFilter = ctx.createBiquadFilter();
    const catchGain = ctx.createGain();
    catchOsc.type = 'sawtooth';
    catchOsc.frequency.setValueAtTime(95, now + 0.4);
    catchOsc.frequency.exponentialRampToValueAtTime(165, now + 0.56);
    catchOsc.frequency.exponentialRampToValueAtTime(78, now + 0.85);
    catchFilter.type = 'lowpass';
    catchFilter.frequency.value = 420;
    catchGain.gain.setValueAtTime(0.001, now + 0.39);
    catchGain.gain.linearRampToValueAtTime(0.14, now + 0.48);
    catchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
    catchOsc.connect(catchFilter);
    catchFilter.connect(catchGain);
    catchGain.connect(this.masterGain);
    catchOsc.start(now + 0.39);
    catchOsc.stop(now + 0.95);
  }

  public setEngineRunning(running: boolean, revving: boolean, vehicleId?: string | null) {
    if (!running || this.muted) {
      if (this.engineGain && this.ctx) {
        this.engineGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      }
      this.engineActive = false;
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (!this.engineOsc || !this.engineSubOsc || !this.engineFilter || !this.engineGain) {
      this.engineOsc = ctx.createOscillator();
      this.engineSubOsc = ctx.createOscillator();
      this.engineFilter = ctx.createBiquadFilter();
      this.engineGain = ctx.createGain();

      this.engineOsc.type = 'sawtooth';
      this.engineSubOsc.type = 'triangle';
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 240;
      this.engineGain.gain.value = 0.0001;

      this.engineOsc.connect(this.engineFilter);
      this.engineSubOsc.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.masterGain);
      this.engineOsc.start();
      this.engineSubOsc.start();
    }

    const basePitch =
      vehicleId === 'scooter' ? 76 : vehicleId === 'ferrari' ? 92 : vehicleId === 'pickup' ? 54 : 64;
    const targetPitch = revving ? basePitch * 1.72 : basePitch;
    const targetFilter = revving ? 580 : 210;
    const targetVol = revving ? 0.095 : 0.05;

    this.engineOsc.frequency.setTargetAtTime(targetPitch, ctx.currentTime, 0.08);
    this.engineSubOsc.frequency.setTargetAtTime(targetPitch * 0.5, ctx.currentTime, 0.08);
    this.engineFilter.frequency.setTargetAtTime(targetFilter, ctx.currentTime, 0.1);
    this.engineGain.gain.setTargetAtTime(targetVol, ctx.currentTime, 0.1);
    this.engineActive = true;
  }

  public playHorn() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    [349.23, 440.0].forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  public playSueng(freq: number, vol = 0.16) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.45);
    osc2.stop(now + 0.45);
  }

  public playSalo(freq: number, dur = 0.6, vol = 0.1) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    lfo.frequency.value = 5.2;
    lfoGain.gain.value = 3.5;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.value = 1400;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.12);
    gain.gain.linearRampToValueAtTime(vol * 0.7, now + dur * 0.75);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.02);
    lfo.stop(now + dur + 0.02);
  }

  public playKhlui(freq: number, dur = 0.4, vol = 0.09) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.98, now);
    osc.frequency.linearRampToValueAtTime(freq, now + 0.04);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  public playPinPia(freq: number, vol = 0.09) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.1);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.15);
  }

  public playKlongSabatChai(vol = 0.22) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.22);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playPiNae(freq: number, dur = 0.35, vol = 0.08) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq * 0.94, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.045);
    filter.type = 'bandpass';
    filter.frequency.value = 1650;
    filter.Q.value = 2.4;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  public playKlongTengThing(vol = 0.18) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(215, now);
    osc.frequency.exponentialRampToValueAtTime(118, now + 0.16);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playChing(openChing: boolean) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(openChing ? 2650 : 2100, now);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + (openChing ? 0.35 : 0.08));
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  public playThunder() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(65, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 1.4);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 140;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.6);
  }

  public playSfx(kind: 'step' | 'pound' | 'chime' | 'pickup' | 'bark') {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    if (kind === 'pound') {
      this.playKlongSabatChai(0.26);
      return;
    }
    if (kind === 'chime' || kind === 'pickup') {
      const f = kind === 'chime' ? 659.25 : 523.25;
      this.playSueng(f, 0.18);
      window.setTimeout(() => this.playSueng(f * 1.25, 0.14), 85);
      return;
    }
    if (kind === 'bark') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(510, now + 0.06);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.14);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.18);
      return;
    }
    // Soft footstep
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110 + Math.random() * 20, now);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playRhythmNote(lane: number) {
    const freqs = [392.0, 440.0, 523.25, 659.25];
    this.playSueng(freqs[lane % freqs.length], 0.24);
    this.playChing(lane % 2 === 0);
  }

  public playSiamsieShake() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520 + (i % 3) * 140, t);
      osc.frequency.exponentialRampToValueAtTime(220, t + 0.045);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  public playTrainWhistle() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    // Warm classic dual-tone steam locomotive whistle (F4 + A4 + C5)
    [
      { start: 0, dur: 0.42 },
      { start: 0.52, dur: 0.65 },
    ].forEach(({ start, dur }) => {
      [349.23, 440.0, 523.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + start);
        filter.type = 'lowpass';
        filter.frequency.value = 1150;
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.065 : 0.05, now + start + 0.08);
        gain.gain.setValueAtTime(idx === 0 ? 0.06 : 0.045, now + start + dur - 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain!);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      });
    });
  }
}

export const lannaAudio = new LannaAudioEngine();

