import React, { useState } from 'react';
import { Globe, Mic, MicOff, Send, Volume2, VolumeX, X, RefreshCw } from 'lucide-react';
import { MicState, RemoteAvatarState } from '../game/types';
import { ChatLine } from '../multiplayer/wsClient';
import { DEFAULT_SHARED_ROOM, ZONES } from '../game/worldData';

interface GlobeOnlineModalProps {
  open: boolean;
  onClose: () => void;
  connected: boolean;
  roomCode: string | null;
  selfName: string;
  selfZone: string;
  peers: RemoteAvatarState[];
  chatLog: ChatLine[];
  micState: MicState;
  isSpeaking: boolean;
  micLevel: number;
  speakerMuted: boolean;
  micGuideTh: string | null;
  onToggleMic: () => void;
  onRetryMic: () => void;
  onToggleSpeaker: () => void;
  onSendChat: (text: string) => void;
  initialTab?: 'players' | 'chat';
}

const ACTION_LABEL_TH: Record<string, string> = {
  idle: 'ยืนพัก',
  walk: 'กำลังเดิน',
  jump: 'กระโดด',
  crouch: 'ก้ม/ย่อง',
  dance: 'กำลังเต้น',
  drive: 'ขับรถ',
  sit: 'นั่งพัก',
};

export const GlobeOnlineModal: React.FC<GlobeOnlineModalProps> = ({
  open,
  onClose,
  connected,
  roomCode,
  selfName,
  selfZone,
  peers,
  chatLog,
  micState,
  isSpeaking,
  micLevel,
  speakerMuted,
  micGuideTh,
  onToggleMic,
  onRetryMic,
  onToggleSpeaker,
  onSendChat,
  initialTab = 'players',
}) => {
  const [draft, setDraft] = useState('');
  const [tab, setTab] = useState<'players' | 'chat'>(initialTab);

  React.useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  if (!open) return null;

  const submitChat = (e: React.FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    onSendChat(t);
    setDraft('');
  };

  const totalOnline = 1 + peers.length;
  const micActive = micState === 'on';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-xs p-3"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[86vh] flex flex-col rounded-3xl border border-sky-200 bg-[#f8fbff]/98 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-sky-100 via-indigo-100 to-purple-100 border-b border-sky-200">
          <div className="flex items-center gap-2 min-w-0">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm">
              <Globe className="w-5 h-5 text-indigo-600" />
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
                  connected ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 truncate">
                ห้องรวมออนไลน์ ({totalOnline} คน)
              </h3>
              <p className="text-[11px] text-slate-600 truncate">
                {roomCode ?? DEFAULT_SHARED_ROOM} • {connected ? 'เชื่อมต่อสดแล้ว' : 'กำลังเชื่อมห้อง...'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-600 hover:bg-white/70"
            aria-label="ปิดหน้าต่างออนไลน์"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Voice Controls Strip (Mic ALWAYS visible with retry guidance) */}
        <div className="px-4 py-3 bg-white border-b border-slate-100 space-y-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMic}
              className={`flex-1 flex items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-xs font-bold border transition ${
                micActive
                  ? 'bg-emerald-500 text-white border-emerald-600 shadow-sm'
                  : micState === 'muted'
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200'
              }`}
            >
              {micActive ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              <span>
                {micActive ? (isSpeaking ? 'กำลังพูดอยู่...' : 'ไมค์เปิดอยู่ (กดปิด)') : micState === 'muted' ? 'ปิดเสียงไมค์ชั่วคราว' : 'เปิดไมค์คุยสด'}
              </span>
            </button>
            <button
              type="button"
              onClick={onToggleSpeaker}
              className={`flex items-center justify-center gap-1 rounded-2xl px-3 py-2.5 text-xs font-bold border transition ${
                speakerMuted
                  ? 'bg-rose-100 text-rose-800 border-rose-200'
                  : 'bg-indigo-50 text-indigo-800 border-indigo-200'
              }`}
              title={speakerMuted ? 'เปิดลำโพง' : 'ปิดเสียงเพื่อน'}
            >
              {speakerMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          {micActive && (
            <div className="h-2 w-full rounded-full bg-emerald-100 overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-100"
                style={{ width: `${Math.min(100, Math.round(micLevel * 100))}%` }}
              />
            </div>
          )}

          {micGuideTh && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900 flex flex-col gap-1.5">
              <p>{micGuideTh}</p>
              <button
                type="button"
                onClick={onRetryMic}
                className="self-start inline-flex items-center gap-1 rounded-lg bg-amber-500 text-white px-2.5 py-1 text-[11px] font-bold hover:bg-amber-600"
              >
                <RefreshCw className="w-3 h-3" />
                ลองเปิดไมค์อีกครั้ง
              </button>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-1 p-2 bg-slate-50 border-b border-slate-100">
          <button
            type="button"
            onClick={() => setTab('players')}
            className={`rounded-xl py-1.5 text-xs font-bold ${
              tab === 'players' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-600'
            }`}
          >
            ผู้เล่นในห้อง ({totalOnline})
          </button>
          <button
            type="button"
            onClick={() => setTab('chat')}
            className={`rounded-xl py-1.5 text-xs font-bold ${
              tab === 'chat' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-600'
            }`}
          >
            แชทข้อความ ({chatLog.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {tab === 'players' ? (
            <>
              <div className="flex items-center justify-between rounded-2xl bg-indigo-50/70 border border-indigo-100 px-3 py-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{selfName} (คุณ)</p>
                  <p className="text-[11px] text-slate-600 truncate">
                    {ZONES[selfZone as keyof typeof ZONES]?.nameTh ?? selfZone}
                  </p>
                </div>
                <span className="text-[11px] font-bold text-emerald-700">
                  {isSpeaking ? '🎙️ กำลังพูด' : micActive ? '🎙️ พร้อมพูด' : '💬 แชท'}
                </span>
              </div>

              {peers.length === 0 ? (
                <div className="rounded-2xl bg-white border border-dashed border-slate-200 px-3 py-6 text-center text-xs text-slate-500">
                  ตอนนี้คุณอยู่ในห้องรวม <b>wiangnuea-main</b> แล้ว ชวนเพื่อนเข้ามาเล่นพร้อมกันได้เลย!
                </div>
              ) : (
                peers.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-2xl bg-white border border-slate-200 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{p.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {ZONES[p.zone]?.nameTh ?? p.zone} • {ACTION_LABEL_TH[p.action ?? 'idle'] ?? 'ออนไลน์'}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-indigo-700">
                      {p.isSpeaking ? '🟢 กำลังพูด' : p.micState === 'on' ? '🎙️ เปิดไมค์' : '🔇 ปิดไมค์'}
                    </span>
                  </div>
                ))
              )}
            </>
          ) : (
            <div className="space-y-1.5">
              {chatLog.length === 0 && (
                <p className="text-center text-xs text-slate-500 py-6">
                  ยังไม่มีข้อความ ทักทายเพื่อนในเวียงเหนือได้เลย!
                </p>
              )}
              {chatLog.map((line) => (
                <div key={line.id} className="rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs">
                  <span className="font-bold text-indigo-700 mr-1.5">{line.sender}:</span>
                  <span className="text-slate-800">{line.text}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Always-available text chat fallback bar */}
        <form onSubmit={submitChat} className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="พิมพ์แชทหาเพื่อนในห้อง (ใช้ได้แม้ไม่มีไมค์)..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-400"
            maxLength={120}
          />
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 text-white p-2 hover:bg-indigo-700 active:scale-95"
            aria-label="ส่งข้อความ"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
