import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface PlayerStateMsg {
  id: string;
  name: string;
  dogName?: string;
  zone: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  wardrobe: Record<string, string>;
  heldVisual: string;
  activeVehicleId?: string | null;
  emote?: string;
  chatMsg?: string;
  chatExpiry?: number;
  action?: string;
  micState?: string;
  isSpeaking?: boolean;
}

interface HouseClaimRecord {
  houseId: string;
  ownerId: string;
  ownerName: string;
}

interface Room {
  code: string;
  nameTh: string;
  isPublic: boolean;
  clients: Map<string, { ws: WebSocket; player: PlayerStateMsg }>;
  houseClaims: Map<string, HouseClaimRecord>;
}

const rooms = new Map<string, Room>();

const SHARED_ROOM_CODE = 'WIANGNUEA-MAIN';

function ensurePublicRoom(): Room {
  let room = rooms.get(SHARED_ROOM_CODE);
  if (!room) {
    room = {
      code: SHARED_ROOM_CODE,
      nameTh: 'ห้องรวมออนไลน์: เวียงเหนือ (wiangnuea-main)',
      isPublic: true,
      clients: new Map(),
      houseClaims: new Map(),
    };
    rooms.set(SHARED_ROOM_CODE, room);
  }
  return room;
}

ensurePublicRoom();

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size });
  });

  app.get('/api/rooms', (_req, res) => {
    const list = Array.from(rooms.values())
      .filter((r) => r.isPublic || r.clients.size > 0)
      .map((r) => ({
        code: r.code,
        nameTh: r.nameTh,
        isPublic: r.isPublic,
        playerCount: r.clients.size,
      }));
    res.json({ rooms: list });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  function broadcastToRoom(room: Room, payload: unknown, exceptId?: string) {
    const raw = JSON.stringify(payload);
    for (const [cid, entry] of room.clients.entries()) {
      if (cid !== exceptId && entry.ws.readyState === WebSocket.OPEN) {
        entry.ws.send(raw);
      }
    }
  }

  wss.on('connection', (ws) => {
    let joinedRoom: Room | null = null;
    let clientId = `p_${Math.random().toString(36).slice(2, 9)}`;

    ws.on('message', (data) => {
      try {
        const msg = JSON.parse(String(data));
        if (msg.type === 'join') {
          const rawCode = String(msg.roomCode || SHARED_ROOM_CODE)
            .trim()
            .toUpperCase()
            .slice(0, 20);
          const requestedCode = rawCode === 'LANNA-01' || rawCode === 'WIANGNUEA-MAIN' ? SHARED_ROOM_CODE : rawCode;
          if (joinedRoom) {
            joinedRoom.clients.delete(clientId);
            broadcastToRoom(joinedRoom, { type: 'player_left', id: clientId });
          }

          let room = rooms.get(requestedCode);
          if (!room) {
            room = {
              code: requestedCode,
              nameTh: msg.roomNameTh || `ห้องเพื่อนร่วมทาง (${requestedCode})`,
              isPublic: Boolean(msg.isPublic),
              clients: new Map(),
              houseClaims: new Map(),
            };
            rooms.set(requestedCode, room);
          }

          joinedRoom = room;
          if (msg.playerId) clientId = String(msg.playerId);

          const initialPlayer: PlayerStateMsg = {
            id: clientId,
            name: String(msg.name || 'นักเดินทางล้านนา').slice(0, 24),
            dogName: msg.dogName ? String(msg.dogName).slice(0, 20) : undefined,
            zone: String(msg.zone || 'village'),
            x: Number(msg.x || 0),
            y: Number(msg.y || 0),
            z: Number(msg.z || 12),
            rotY: Number(msg.rotY || 0),
            wardrobe: msg.wardrobe || {},
            heldVisual: String(msg.heldVisual || 'none'),
            activeVehicleId: msg.activeVehicleId ?? null,
            action: String(msg.action || 'idle'),
            micState: String(msg.micState || 'off'),
            isSpeaking: Boolean(msg.isSpeaking),
          };

          room.clients.set(clientId, { ws, player: initialPlayer });

          const peers = Array.from(room.clients.values())
            .filter((c) => c.player.id !== clientId)
            .map((c) => c.player);

          const claims = Object.fromEntries(room.houseClaims.entries());

          ws.send(
            JSON.stringify({
              type: 'room_joined',
              roomCode: room.code,
              roomNameTh: room.nameTh,
              selfId: clientId,
              peers,
              houseClaims: claims,
            }),
          );

          broadcastToRoom(room, { type: 'player_joined', player: initialPlayer }, clientId);
        } else if (msg.type === 'state' && joinedRoom) {
          const entry = joinedRoom.clients.get(clientId);
          if (!entry) return;
          entry.player = {
            ...entry.player,
            zone: String(msg.zone ?? entry.player.zone),
            x: Number(msg.x ?? entry.player.x),
            y: Number(msg.y ?? entry.player.y),
            z: Number(msg.z ?? entry.player.z),
            rotY: Number(msg.rotY ?? entry.player.rotY),
            wardrobe: msg.wardrobe ?? entry.player.wardrobe,
            heldVisual: String(msg.heldVisual ?? entry.player.heldVisual),
            activeVehicleId: msg.activeVehicleId ?? null,
            name: String(msg.name ?? entry.player.name),
            dogName: msg.dogName ? String(msg.dogName).slice(0, 20) : entry.player.dogName,
            action: msg.action ? String(msg.action).slice(0, 16) : entry.player.action,
            micState: msg.micState ? String(msg.micState).slice(0, 12) : entry.player.micState,
            isSpeaking: typeof msg.isSpeaking === 'boolean' ? msg.isSpeaking : entry.player.isSpeaking,
          };
          broadcastToRoom(joinedRoom, { type: 'player_state', player: entry.player }, clientId);
        } else if (msg.type === 'chat' && joinedRoom) {
          const entry = joinedRoom.clients.get(clientId);
          if (!entry) return;
          const text = String(msg.text || '').slice(0, 120);
          const emote = msg.emote ? String(msg.emote).slice(0, 16) : undefined;
          entry.player.chatMsg = text;
          entry.player.emote = emote;
          entry.player.chatExpiry = Date.now() + 5000;
          broadcastToRoom(joinedRoom, {
            type: 'chat_broadcast',
            id: clientId,
            name: entry.player.name,
            text,
            emote,
          });
        } else if (msg.type === 'claim_house' && joinedRoom) {
          const houseId = String(msg.houseId || '').slice(0, 32);
          const ownerName = String(msg.ownerName || 'ผู้เล่น').slice(0, 24);
          if (!houseId) return;
          // Remove any previous claim by this client in the room
          for (const [hid, rec] of joinedRoom.houseClaims.entries()) {
            if (rec.ownerId === clientId) {
              joinedRoom.houseClaims.delete(hid);
            }
          }
          joinedRoom.houseClaims.set(houseId, { houseId, ownerId: clientId, ownerName });
          const claims = Object.fromEntries(joinedRoom.houseClaims.entries());
          broadcastToRoom(joinedRoom, {
            type: 'house_claims_updated',
            houseClaims: claims,
            claimedBy: ownerName,
            houseId,
          });
        } else if (msg.type === 'coop_quest' && joinedRoom) {
          broadcastToRoom(
            joinedRoom,
            {
              type: 'coop_quest',
              fromName: msg.fromName,
              questId: msg.questId,
              questTitleTh: msg.questTitleTh,
            },
            clientId,
          );
        } else if (
          (msg.type === 'rtc_offer' || msg.type === 'rtc_answer' || msg.type === 'rtc_ice') &&
          joinedRoom
        ) {
          const targetId = String(msg.targetId || '');
          const target = joinedRoom.clients.get(targetId);
          if (target && target.ws.readyState === WebSocket.OPEN) {
            target.ws.send(
              JSON.stringify({
                type: msg.type,
                fromId: clientId,
                payload: msg.payload,
              }),
            );
          }
        }
      } catch {
        // Ignore malformed socket frames
      }
    });

    ws.on('close', () => {
      if (joinedRoom) {
        joinedRoom.clients.delete(clientId);
        broadcastToRoom(joinedRoom, { type: 'player_left', id: clientId });
        if (!joinedRoom.isPublic && joinedRoom.clients.size === 0) {
          rooms.delete(joinedRoom.code);
        }
      }
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  server.listen(port, '0.0.0.0', () => {
    console.log(`Wiang Nuea 3D Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
