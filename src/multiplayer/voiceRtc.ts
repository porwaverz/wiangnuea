import { MicState } from '../game/types';
import { mpClient } from './wsClient';

export interface MicEnableResult {
  ok: boolean;
  errorCode?: 'permission_denied' | 'not_found' | 'unsupported' | 'unknown';
  guideTh?: string;
}

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

/**
 * Lightweight WebRTC Mesh Voice Manager for Wiang Nuea shared room.
 * - Uses getUserMedia({ audio: true, video: false })
 * - Computes live speaking amplitude via Web Audio API AnalyserNode
 * - Safe fallback guidance when mic is unavailable/denied (never hides mic button)
 */
export class VoiceRtcManager {
  private localStream: MediaStream | null = null;
  private peerConns = new Map<string, RTCPeerConnection>();
  private audioEls = new Map<string, HTMLAudioElement>();
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private levelTimer: number | null = null;

  public micState: MicState = 'off';
  public speakerMuted = false;
  public isSpeaking = false;
  public micLevel = 0; // 0..1

  public onChange: ((state: { micState: MicState; isSpeaking: boolean; micLevel: number; speakerMuted: boolean }) => void) | null = null;

  constructor() {
    mpClient.onSignal = (fromId, kind, payload) => {
      void this.handleSignal(fromId, kind, payload);
    };
    mpClient.onPeerJoined = (peerId) => {
      if (this.localStream && this.micState === 'on') {
        void this.callPeer(peerId);
      }
    };
    mpClient.onPeerLeft = (peerId) => {
      this.cleanupPeer(peerId);
    };
  }

  private emit() {
    this.onChange?.({
      micState: this.micState,
      isSpeaking: this.isSpeaking,
      micLevel: this.micLevel,
      speakerMuted: this.speakerMuted,
    });
  }

  public async enableMic(): Promise<MicEnableResult> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      this.micState = 'error';
      this.emit();
      return {
        ok: false,
        errorCode: 'unsupported',
        guideTh: 'เบราว์เซอร์นี้ไม่รองรับไมค์เสียงสด กรุณาใช้แชทข้อความแทน หรือเปิดผ่าน Chrome / Safari เวอร์ชันล่าสุด',
      };
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });
      this.stopLocalStream();
      this.localStream = stream;
      this.micState = 'on';
      this.startMeter(stream);

      // Attach local audio track to existing peers or initiate offers
      for (const peerId of mpClient.peers.keys()) {
        await this.callPeer(peerId);
      }
      this.emit();
      return { ok: true };
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      this.micState = 'error';
      this.isSpeaking = false;
      this.micLevel = 0;
      this.emit();
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        return {
          ok: false,
          errorCode: 'permission_denied',
          guideTh: 'ยังไม่ได้อนุญาตไมโครโฟน • บนมือถือ/iPad ให้กดไอคอนตั้งค่าข้างช่อง URL > อนุญาตไมโครโฟน แล้วกด "ลองเปิดไมค์อีกครั้ง"',
        };
      }
      if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        return {
          ok: false,
          errorCode: 'not_found',
          guideTh: 'ไม่พบอุปกรณ์ไมโครโฟนบนเครื่องนี้ สามารถใช้แชทข้อความสื่อสารกับเพื่อนในห้องได้เลย',
        };
      }
      return {
        ok: false,
        errorCode: 'unknown',
        guideTh: 'เปิดไมโครโฟนไม่สำเร็จในตอนนี้ กรุณาลองอีกครั้งหรือใช้แชทข้อความชั่วคราว',
      };
    }
  }

  public setMicMuted(muted: boolean) {
    if (!this.localStream) {
      this.micState = 'off';
      this.isSpeaking = false;
      this.emit();
      return;
    }
    for (const track of this.localStream.getAudioTracks()) {
      track.enabled = !muted;
    }
    this.micState = muted ? 'muted' : 'on';
    if (muted) {
      this.isSpeaking = false;
      this.micLevel = 0;
    }
    this.emit();
  }

  public disableMic() {
    this.stopLocalStream();
    for (const pid of Array.from(this.peerConns.keys())) {
      this.cleanupPeer(pid);
    }
    this.micState = 'off';
    this.isSpeaking = false;
    this.micLevel = 0;
    this.emit();
  }

  public setSpeakerMuted(muted: boolean) {
    this.speakerMuted = muted;
    for (const el of this.audioEls.values()) {
      el.muted = muted;
    }
    this.emit();
  }

  private startMeter(stream: MediaStream) {
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      if (!this.audioCtx) this.audioCtx = new AC();
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
      const src = this.audioCtx.createMediaStreamSource(stream);
      const analyser = this.audioCtx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      this.analyser = analyser;

      const data = new Uint8Array(analyser.frequencyBinCount);
      if (this.levelTimer !== null) window.clearInterval(this.levelTimer);
      this.levelTimer = window.setInterval(() => {
        if (!this.analyser || this.micState !== 'on') {
          this.micLevel = 0;
          this.isSpeaking = false;
          return;
        }
        this.analyser.getByteTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / data.length);
        const level = Math.min(1, rms * 5.2);
        const speaking = level > 0.14;
        const changed = speaking !== this.isSpeaking || Math.abs(level - this.micLevel) > 0.08;
        this.micLevel = level;
        this.isSpeaking = speaking;
        if (changed) this.emit();
      }, 120);
    } catch {
      // Ignore analyser errors on restricted devices
    }
  }

  private stopLocalStream() {
    if (this.levelTimer !== null) {
      window.clearInterval(this.levelTimer);
      this.levelTimer = null;
    }
    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        track.stop();
      }
      this.localStream = null;
    }
  }

  private getOrCreatePeer(peerId: string): RTCPeerConnection {
    const existing = this.peerConns.get(peerId);
    if (existing) return existing;

    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    this.peerConns.set(peerId, pc);

    if (this.localStream) {
      for (const track of this.localStream.getAudioTracks()) {
        pc.addTrack(track, this.localStream);
      }
    }

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        mpClient.sendSignal(peerId, 'rtc_ice', ev.candidate.toJSON());
      }
    };

    pc.ontrack = (ev) => {
      const [remoteStream] = ev.streams;
      if (!remoteStream) return;
      let audio = this.audioEls.get(peerId);
      if (!audio) {
        audio = document.createElement('audio');
        audio.autoplay = true;
        audio.setAttribute('playsinline', 'true');
        this.audioEls.set(peerId, audio);
      }
      audio.muted = this.speakerMuted;
      audio.srcObject = remoteStream;
      void audio.play().catch(() => {
        // Autoplay may wait for next tap
      });
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        this.cleanupPeer(peerId);
      }
    };

    return pc;
  }

  private async callPeer(peerId: string) {
    if (typeof RTCPeerConnection === 'undefined') return;
    try {
      const pc = this.getOrCreatePeer(peerId);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      mpClient.sendSignal(peerId, 'rtc_offer', offer);
    } catch {
      // Safe fallback; text chat always works
    }
  }

  private async handleSignal(fromId: string, kind: 'rtc_offer' | 'rtc_answer' | 'rtc_ice', payload: unknown) {
    if (typeof RTCPeerConnection === 'undefined' || !fromId || !payload) return;
    try {
      const pc = this.getOrCreatePeer(fromId);
      if (kind === 'rtc_offer') {
        await pc.setRemoteDescription(new RTCSessionDescription(payload as RTCSessionDescriptionInit));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        mpClient.sendSignal(fromId, 'rtc_answer', answer);
      } else if (kind === 'rtc_answer') {
        await pc.setRemoteDescription(new RTCSessionDescription(payload as RTCSessionDescriptionInit));
      } else if (kind === 'rtc_ice') {
        await pc.addIceCandidate(new RTCIceCandidate(payload as RTCIceCandidateInit));
      }
    } catch {
      // Ignore transient signaling errors
    }
  }

  private cleanupPeer(peerId: string) {
    const pc = this.peerConns.get(peerId);
    if (pc) {
      try {
        pc.close();
      } catch {
        // ignore
      }
      this.peerConns.delete(peerId);
    }
    const el = this.audioEls.get(peerId);
    if (el) {
      try {
        el.pause();
        el.srcObject = null;
      } catch {
        // ignore
      }
      this.audioEls.delete(peerId);
    }
  }
}

export const voiceRtc = new VoiceRtcManager();
