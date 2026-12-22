import {
  HeldItemVisual,
  HouseClaimInfo,
  MicState,
  RemoteAvatarAction,
  RemoteAvatarState,
  VehicleId,
  WardrobeSelection,
  ZoneId,
} from '../game/types';

export interface ChatLine {
  id: string;
  sender: string;
  text: string;
  emote?: string;
  ts: number;
}

export interface RoomSummary {
  code: string;
  nameTh: string;
  isPublic: boolean;
  playerCount: number;
}

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  public connected = false;
  public roomCode: string | null = null;
  public roomNameTh = '';
  public selfId = `player_${Math.random().toString(36).slice(2, 8)}`;
  public peers = new Map<string, RemoteAvatarState>();
  public houseClaims: Record<string, HouseClaimInfo> = {};
  public chatLog: ChatLine[] = [];

  private lastJoinPayload: {
    roomCode: string;
    roomNameTh?: string;
    isPublic?: boolean;
    name: string;
    dogName?: string;
    zone: ZoneId;
    wardrobe: WardrobeSelection;
    heldVisual: HeldItemVisual;
    activeVehicleId?: VehicleId | null;
  } | null = null;

  public onUpdate: (() => void) | null = null;
  public onCoopNotice: ((msg: string) => void) | null = null;
  public onSignal: ((fromId: string, kind: 'rtc_offer' | 'rtc_answer' | 'rtc_ice', payload: unknown) => void) | null = null;
  public onPeerJoined: ((peerId: string) => void) | null = null;
  public onPeerLeft: ((peerId: string) => void) | null = null;

  public connectAndJoin(opts: {
    roomCode: string;
    roomNameTh?: string;
    isPublic?: boolean;
    name: string;
    dogName?: string;
    zone: ZoneId;
    wardrobe: WardrobeSelection;
    heldVisual: HeldItemVisual;
    activeVehicleId?: VehicleId | null;
  }) {
    this.lastJoinPayload = opts;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.sendJoin(opts);
      return;
    }
    this.openSocket();
  }

  private openSocket() {
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${proto}//${window.location.host}/ws`;
    const ws = new WebSocket(url);
    this.ws = ws;

    ws.onopen = () => {
      this.connected = true;
      if (this.lastJoinPayload) {
        this.sendJoin(this.lastJoinPayload);
      }
      this.onUpdate?.();
    };

    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(String(ev.data));
        if (msg.type === 'room_joined') {
          this.roomCode = msg.roomCode;
          this.roomNameTh = msg.roomNameTh;
          this.selfId = msg.selfId;
          this.peers.clear();
          for (const p of msg.peers || []) {
            if (p.id !== this.selfId) this.peers.set(p.id, p);
          }
          this.houseClaims = msg.houseClaims || {};
          this.onUpdate?.();
        } else if (msg.type === 'house_claims_updated') {
          this.houseClaims = msg.houseClaims || {};
          this.onUpdate?.();
        } else if (msg.type === 'player_joined' && msg.player) {
          if (msg.player.id !== this.selfId) {
            this.peers.set(msg.player.id, msg.player);
            this.chatLog = [
              ...this.chatLog.slice(-24),
              { id: `${Date.now()}_j`, sender: 'ระบบออนไลน์', text: `${msg.player.name} เข้าสู่เวียงเหนือแล้ว!`, ts: Date.now() },
            ];
            this.onPeerJoined?.(msg.player.id);
            this.onUpdate?.();
          }
        } else if (msg.type === 'player_state' && msg.player) {
          if (msg.player.id !== this.selfId) {
            const existing = this.peers.get(msg.player.id);
            this.peers.set(msg.player.id, {
              ...msg.player,
              chatMsg: existing?.chatMsg,
              emote: existing?.emote,
              chatExpiry: existing?.chatExpiry,
            });
          }
        } else if (msg.type === 'player_left') {
          this.peers.delete(msg.id);
          this.onPeerLeft?.(msg.id);
          this.onUpdate?.();
        } else if (msg.type === 'chat_broadcast') {
          const peer = this.peers.get(msg.id);
          if (peer) {
            peer.chatMsg = msg.text;
            peer.emote = msg.emote;
            peer.chatExpiry = Date.now() + 5000;
          }
          this.chatLog = [
            ...this.chatLog.slice(-24),
            { id: `${Date.now()}_${msg.id}`, sender: msg.name, text: msg.text, emote: msg.emote, ts: Date.now() },
          ];
          this.onUpdate?.();
        } else if (msg.type === 'coop_quest') {
          this.onCoopNotice?.(`เพื่อน "${msg.fromName}" ทำภารกิจ "${msg.questTitleTh}" สำเร็จร่วมกัน!`);
        } else if (msg.type === 'rtc_offer' || msg.type === 'rtc_answer' || msg.type === 'rtc_ice') {
          this.onSignal?.(String(msg.fromId || ''), msg.type, msg.payload);
        }
      } catch {
        // ignore parse errors
      }
    };

    ws.onclose = () => {
      this.connected = false;
      this.onUpdate?.();
      if (this.lastJoinPayload && this.reconnectTimer === null) {
        this.reconnectTimer = window.setTimeout(() => {
          this.reconnectTimer = null;
          if (this.lastJoinPayload) this.openSocket();
        }, 3000);
      }
    };
  }

  private sendJoin(opts: NonNullable<MultiplayerClient['lastJoinPayload']>) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(
      JSON.stringify({
        type: 'join',
        roomCode: opts.roomCode,
        roomNameTh: opts.roomNameTh,
        isPublic: opts.isPublic,
        playerId: this.selfId,
        name: opts.name,
        dogName: opts.dogName,
        zone: opts.zone,
        wardrobe: opts.wardrobe,
        heldVisual: opts.heldVisual,
        activeVehicleId: opts.activeVehicleId ?? null,
      }),
    );
  }

  public sendState(state: {
    name: string;
    dogName?: string;
    zone: ZoneId;
    x: number;
    y: number;
    z: number;
    rotY: number;
    wardrobe: WardrobeSelection;
    heldVisual: HeldItemVisual;
    activeVehicleId?: VehicleId | null;
    action?: RemoteAvatarAction;
    micState?: MicState;
    isSpeaking?: boolean;
  }) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.roomCode) return;
    this.ws.send(JSON.stringify({ type: 'state', ...state }));
  }

  public sendSignal(targetId: string, kind: 'rtc_offer' | 'rtc_answer' | 'rtc_ice', payload: unknown) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.roomCode) return;
    this.ws.send(JSON.stringify({ type: kind, targetId, payload }));
  }

  public sendClaimHouse(houseId: string, ownerName: string) {
    this.houseClaims = {
      ...this.houseClaims,
      [houseId]: { houseId, ownerId: this.selfId, ownerName },
    };
    this.onUpdate?.();
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.roomCode) return;
    this.ws.send(JSON.stringify({ type: 'claim_house', houseId, ownerName }));
  }

  public sendChat(text: string, emote?: string) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.roomCode) return;
    this.ws.send(JSON.stringify({ type: 'chat', text, emote }));
  }

  public sendCoopQuest(fromName: string, questId: string, questTitleTh: string) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.roomCode) return;
    this.ws.send(JSON.stringify({ type: 'coop_quest', fromName, questId, questTitleTh }));
  }

  public disconnect() {
    this.lastJoinPayload = null;
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.roomCode = null;
    this.peers.clear();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
    this.onUpdate?.();
  }
}

export const mpClient = new MultiplayerClient();
