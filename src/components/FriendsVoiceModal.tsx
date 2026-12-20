import React, { useState } from 'react';
import { canEnableVoiceChat } from '../game/rules';
import { FriendEntry, RemoteAvatarState } from '../game/types';

interface FriendsVoiceModalProps {
  friends: FriendEntry[];
  nearbyPeers: RemoteAvatarState[];
  micEnabled: boolean;
  onAddFriend: (entry: FriendEntry) => void;
  onRemoveFriend: (id: string) => void;
  onToggleMic: () => void;
  onClose: () => void;
}

export const FriendsVoiceModal: React.FC<FriendsVoiceModalProps> = ({
  friends,
  nearbyPeers,
  micEnabled,
  onAddFriend,
  onRemoveFriend,
  onToggleMic,
  onClose,
}) => {
  const [nameInput, setNameInput] = useState('');
  const voiceGate = canEnableVoiceChat(friends, null);

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    const id = `fr_${trimmed.toLowerCase().replace(/\s+/g, '_')}_${Date.now().toString(36).slice(-4)}`;
    onAddFriend({
      id,
      name: trimmed,
      addedAt: Date.now(),
      online: true,
    });
    setNameInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 6, 4, 0.88)' }}
    >
      <div
        className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border-2 border-amber-400/90 shadow-2xl"
        style={{ backgroundColor: 'rgba(26, 16, 10, 0.99)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/40 px-5 py-4">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300">
              👥 เพื่อน & แชทเสียง
            </h2>
            <p className="font-lanna-body text-xs text-amber-100/80">
              ระบบเปิดไมค์คุยเสียงได้เฉพาะกับเพื่อนที่เพิ่มไว้เท่านั้น
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-amber-400/60 bg-stone-900 px-3 py-1.5 font-lanna-ui text-sm font-bold text-amber-200 hover:bg-stone-800"
          >
            ✕ ปิด
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Friend-only Voice Chat Card */}
          <div
            className={`rounded-2xl border p-4 space-y-2.5 ${
              voiceGate.allowed
                ? 'border-emerald-500/60 bg-emerald-950/50'
                : 'border-amber-500/40 bg-stone-900/90'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-lanna-ui text-base font-bold text-amber-100">
                🎙️ ไมโครโฟนสนทนา (เฉพาะเพื่อน)
              </span>
              <span
                className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                  micEnabled
                    ? 'bg-emerald-500 text-stone-950'
                    : voiceGate.allowed
                    ? 'bg-stone-700 text-amber-200'
                    : 'bg-rose-900/90 text-rose-200'
                }`}
              >
                {micEnabled ? 'กำลังเปิดไมค์' : voiceGate.allowed ? 'พร้อมใช้งาน' : 'ล็อกไว้'}
              </span>
            </div>
            <p className="text-xs text-amber-100/80">
              {voiceGate.allowed
                ? `คุณมีเพื่อน ${friends.length} คน สามารถกดเปิดไมค์คุยกับเพื่อนได้เลย`
                : voiceGate.reasonTh}
            </p>
            <button
              type="button"
              disabled={!voiceGate.allowed}
              onClick={onToggleMic}
              className={`w-full rounded-xl py-2 font-lanna-ui text-sm font-bold transition ${
                !voiceGate.allowed
                  ? 'bg-stone-800 text-stone-400 cursor-not-allowed'
                  : micEnabled
                  ? 'bg-rose-500 text-white hover:bg-rose-400'
                  : 'bg-emerald-500 text-stone-950 hover:bg-emerald-400'
              }`}
            >
              {micEnabled ? '🔇 ปิดไมโครโฟน' : '🎙️ เปิดไมโครโฟนคุยกับเพื่อน'}
            </button>
          </div>

          {/* Add Friend Form */}
          <form onSubmit={handleManualAdd} className="space-y-2">
            <label className="block font-lanna-ui text-sm font-bold text-amber-300">
              ➕ เพิ่มเพื่อนใหม่ (ชื่อผู้เล่นหรือรหัสเพื่อน)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="เช่น พี่ก้องเวียงเหนือ"
                maxLength={24}
                className="flex-1 rounded-xl border border-amber-500/50 bg-stone-950 px-3 py-2 text-sm text-amber-50 placeholder-stone-500 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-amber-500 px-4 py-2 font-lanna-ui text-sm font-bold text-stone-950 hover:bg-amber-400"
              >
                เพิ่ม
              </button>
            </div>
          </form>

          {/* Nearby Multiplayer Peers */}
          {nearbyPeers.length > 0 && (
            <div className="space-y-2">
              <div className="font-lanna-ui text-sm font-bold text-sky-300">
                🌐 ผู้เล่นออนไลน์ใกล้เคียง
              </div>
              <div className="space-y-1.5">
                {nearbyPeers.map((peer) => {
                  const alreadyAdded = friends.some((f) => f.id === peer.id);
                  return (
                    <div
                      key={peer.id}
                      className="flex items-center justify-between rounded-xl border border-sky-500/40 bg-sky-950/40 px-3 py-2"
                    >
                      <div className="text-sm font-bold text-sky-100">{peer.name}</div>
                      <button
                        type="button"
                        disabled={alreadyAdded}
                        onClick={() =>
                          onAddFriend({
                            id: peer.id,
                            name: peer.name,
                            addedAt: Date.now(),
                            online: true,
                            zone: peer.zone,
                          })
                        }
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                          alreadyAdded
                            ? 'bg-emerald-900/70 text-emerald-300'
                            : 'bg-sky-400 text-stone-950 hover:bg-sky-300'
                        }`}
                      >
                        {alreadyAdded ? '✓ เป็นเพื่อนแล้ว' : '+ เพิ่มเพื่อน'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Friend List */}
          <div className="space-y-2">
            <div className="font-lanna-ui text-sm font-bold text-amber-300">
              รายชื่อเพื่อน ({friends.length})
            </div>
            {friends.length === 0 ? (
              <div className="rounded-xl border border-dashed border-amber-500/35 bg-stone-950/60 p-4 text-center text-xs text-amber-100/70">
                ยังไม่มีเพื่อนในรายชื่อ — พิมพ์ชื่อเพิ่มเพื่อนด้านบนเพื่อปลดล็อกระบบแชทเสียง
              </div>
            ) : (
              <div className="space-y-1.5">
                {friends.map((fr) => (
                  <div
                    key={fr.id}
                    className="flex items-center justify-between rounded-xl border border-amber-500/35 bg-stone-900/90 px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          fr.online !== false ? 'bg-emerald-400' : 'bg-stone-500'
                        }`}
                      />
                      <div>
                        <div className="font-lanna-ui text-sm font-bold text-amber-100">{fr.name}</div>
                        <div className="text-[10px] text-amber-200/60">คุยเสียงได้ • ID: {fr.id}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveFriend(fr.id)}
                      className="rounded-lg border border-rose-500/40 bg-rose-950/70 px-2.5 py-1 text-xs font-bold text-rose-200 hover:bg-rose-900"
                    >
                      ลบ
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
