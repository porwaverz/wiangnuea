import React, { useEffect, useState } from 'react';
import { UI_LOCALE } from '../game/localization';
import { ChatLine, mpClient, RoomSummary } from '../multiplayer/wsClient';
import { PlayerProgress } from '../game/types';

interface MultiplayerModalProps {
  progress: PlayerProgress;
  roomCode: string | null;
  chatLog: ChatLine[];
  peerCount: number;
  onJoinRoom: (roomCode: string, isPublic?: boolean) => void;
  onLeaveRoom: () => void;
  onSendChat: (text: string, emote?: string) => void;
  onClose: () => void;
}

const QUICK_CHATS = [
  'สวัสดีเจ้า! ยินดีที่ได้เจอกันเน้อ 😊',
  'ไปเดินกาดเช้าหรือถนนคนเดินด้วยกันไหม?',
  'ระวังผีป่าที่น้ำตกด้วยนะ!',
  'มาช่วยกันทำเควสต์ขันโตกกันเถอะ 🍲',
  'วิวดอยและพระอาทิตย์ตกสวยมากๆ 🌄',
  'เก่งมากเลยเพื่อน! 👏',
];

export const MultiplayerModal: React.FC<MultiplayerModalProps> = ({
  roomCode,
  chatLog,
  peerCount,
  onJoinRoom,
  onLeaveRoom,
  onSendChat,
  onClose,
}) => {
  const [customCode, setCustomCode] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [rooms, setRooms] = useState<RoomSummary[]>([]);

  useEffect(() => {
    fetch('/api/rooms')
      .then((r) => r.json())
      .then((d) => setRooms(d.rooms || []))
      .catch(() => {});
  }, [roomCode]);

  const handleCreateRandom = () => {
    const code = `LN-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    onJoinRoom(code, false);
  };

  const t = UI_LOCALE.multiplayer;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" style={{ backgroundColor: 'rgba(10, 6, 4, 0.90)' }}>
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-emerald-400 p-5 sm:p-6 md:p-8 shadow-2xl"
        style={{ backgroundColor: 'rgba(15, 24, 20, 0.99)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-500/40 pb-4 mb-5">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl md:text-4xl font-bold text-emerald-300">
              {t.title}
            </h2>
            <p className="font-lanna-body text-base sm:text-lg text-emerald-100/90">
              {roomCode
                ? `กำลังออนไลน์ในห้อง: ${roomCode} (เพื่อนในห้อง ${peerCount} คน)`
                : t.noRoomSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="self-start sm:self-auto shrink-0 rounded-xl border-2 border-emerald-400 bg-stone-900 px-5 py-2 font-lanna-ui text-lg sm:text-xl font-bold text-emerald-100"
          >
            {UI_LOCALE.common.close}
          </button>
        </div>

        {/* Room Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <div className="rounded-2xl border border-emerald-600/50 bg-stone-950/75 p-4 space-y-3">
            <h3 className="font-lanna-ornate text-2xl font-bold text-amber-300">{t.sectionServer}</h3>
            <button
              type="button"
              onClick={() => onJoinRoom('LANNA-01', true)}
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2.5 font-lanna-ui text-lg font-bold text-white"
            >
              {t.joinPublicBtn}
            </button>
            <button
              type="button"
              onClick={handleCreateRandom}
              className="w-full rounded-xl bg-amber-500 hover:bg-amber-400 py-2.5 font-lanna-ui text-lg font-bold text-stone-950"
            >
              {t.createPrivateBtn}
            </button>
            <div className="flex gap-2">
              <input
                type="text"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                placeholder={t.roomCodePlaceholder}
                className="flex-1 rounded-xl border border-emerald-600 bg-stone-900 px-3 py-2 font-lanna-ui text-lg text-white"
              />
              <button
                type="button"
                onClick={() => customCode.trim() && onJoinRoom(customCode.trim(), false)}
                className="rounded-xl bg-emerald-700 hover:bg-emerald-600 px-4 py-2 font-lanna-ui text-lg font-bold text-white"
              >
                {t.joinCodeBtn}
              </button>
            </div>
            {roomCode && (
              <button
                type="button"
                onClick={onLeaveRoom}
                className="w-full rounded-xl border border-rose-500 bg-rose-950/70 py-2 font-lanna-ui text-base font-bold text-rose-200"
              >
                {t.leaveRoomBtn}
              </button>
            )}
          </div>

          <div className="rounded-2xl border border-emerald-600/50 bg-stone-950/75 p-4 space-y-2">
            <h3 className="font-lanna-ornate text-2xl font-bold text-amber-300">{t.openRoomsHeading}</h3>
            {rooms.map((r) => (
              <div key={r.code} className="flex items-center justify-between rounded-xl bg-stone-900 px-3 py-2">
                <div>
                  <div className="font-lanna-ui text-base font-bold text-emerald-200">{r.nameTh}</div>
                  <div className="font-lanna-ui text-sm text-stone-400">รหัส: {r.code} • ผู้เล่น {r.playerCount} คน</div>
                </div>
                <button
                  type="button"
                  onClick={() => onJoinRoom(r.code, r.isPublic)}
                  className="rounded-lg bg-emerald-600 px-3 py-1 font-lanna-ui text-base font-bold text-white"
                >
                  {t.enterRoomBtn}
                </button>
              </div>
            ))}
            {mpClient.peers.size > 0 && (
              <div className="pt-2 border-t border-emerald-800/50">
                <div className="font-lanna-ui text-sm text-emerald-300 mb-1">{t.peersInRoomLabel}</div>
                <div className="flex flex-wrap gap-2">
                  {Array.from(mpClient.peers.values()).map((p) => (
                    <span key={p.id} className="rounded-lg bg-emerald-900/70 px-3 py-1 font-lanna-ui text-base text-white">
                      👤 {p.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Thai Quick Chat & Emotes */}
        <div className="rounded-2xl border border-emerald-600/50 bg-stone-950/80 p-4 space-y-3">
          <h3 className="font-lanna-ornate text-2xl font-bold text-amber-300">{t.chatHeading}</h3>
          <div className="h-36 overflow-y-auto lanna-scroll rounded-xl bg-stone-900 p-3 space-y-1.5">
            {chatLog.length === 0 ? (
              <div className="font-lanna-body text-base text-stone-400">{t.noChatMsg}</div>
            ) : (
              chatLog.map((c) => (
                <div key={c.id} className="font-lanna-ui text-base text-amber-100">
                  <span className="font-bold text-emerald-300">{c.sender}:</span> {c.text}
                </div>
              ))
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_CHATS.map((qc) => (
              <button
                key={qc}
                type="button"
                onClick={() => onSendChat(qc, '👋')}
                className="rounded-xl border border-emerald-600/60 bg-emerald-950/70 hover:bg-emerald-800 px-3 py-1.5 font-lanna-ui text-base text-emerald-100"
              >
                {qc}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (chatInput.trim()) {
                onSendChat(chatInput.trim());
                setChatInput('');
              }
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={t.chatPlaceholder}
              className="flex-1 rounded-xl border border-emerald-600 bg-stone-900 px-4 py-2 font-lanna-ui text-lg text-white"
            />
            <button
              type="submit"
              className="rounded-xl bg-amber-500 hover:bg-amber-400 px-5 py-2 font-lanna-ui text-lg font-bold text-stone-950"
            >
              {t.sendChatBtn}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
