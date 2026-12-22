import React, { useEffect, useRef, useState } from 'react';
import { lannaAudio } from '../audio/lannaSynth';
import { UI_LOCALE } from '../game/localization';

interface TitleScreenProps {
  onStartSolo: () => void;
  onOpenHowToPlay: () => void;
}

/**
 * v11 Live 3D Cover Screen:
 * Transparent overlay floating over the REAL live panning 3D Wiang Nuea scene
 * (golden chedi, waterfalls, sky lanterns, mountains & animated 3D airplane).
 * No static generated cover image is overlaid on the canvas.
 * Shows strictly 2 buttons: "เริ่มเดินทาง" and "วิธีเล่น".
 */
export const TitleScreen: React.FC<TitleScreenProps> = ({ onStartSolo, onOpenHowToPlay }) => {
  const t = UI_LOCALE.title;
  const [ticketOpen, setTicketOpen] = useState(false);
  const [tearProgress, setTearProgress] = useState(0);
  const [isTorn, setIsTorn] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const proceedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (proceedTimerRef.current) window.clearTimeout(proceedTimerRef.current);
    };
  }, []);

  const completeTicketTear = () => {
    if (isTorn) return;
    setIsTorn(true);
    setTearProgress(1);
    lannaAudio.unlockAndStart();
    lannaAudio.playSfx('chime');
    proceedTimerRef.current = window.setTimeout(() => {
      onStartSolo();
    }, 520);
  };

  const handleOpenTicket = () => {
    lannaAudio.unlockAndStart();
    setTicketOpen(true);
    setTearProgress(0);
    setIsTorn(false);
  };

  const handleStubPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isTorn) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleStubPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || isTorn) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const p = Math.max(0, Math.min(1, (dx * 0.9 + Math.abs(dy) * 0.45) / 110));
    setTearProgress(p);
    if (p >= 0.72) {
      dragStartRef.current = null;
      completeTicketTear();
    }
  };

  const handleStubPointerUp = () => {
    if (!dragStartRef.current || isTorn) return;
    dragStartRef.current = null;
    if (tearProgress >= 0.45) {
      completeTicketTear();
    } else {
      setTearProgress(0);
    }
  };

  return (
    <div className="fixed inset-0 z-30 overflow-hidden select-none pointer-events-none">
      {/* Subtle bottom/top readability gradient ONLY — 100% live 3D Andaman coastal world visible behind */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(to top, rgba(6, 24, 38, 0.72) 0%, rgba(6, 24, 38, 0.12) 34%, rgba(6, 24, 38, 0.0) 68%, rgba(8, 30, 52, 0.34) 100%)',
        }}
      />

      {/* Minimal Live 3D Cover Content — ONLY 2 buttons: เริ่มเกม + วิธีการเล่น */}
      <div
        className={`relative z-10 flex h-full w-full flex-col items-center justify-end px-4 pb-8 sm:pb-12 text-center transition-opacity duration-200 ${
          ticketOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="mb-1 flex items-center gap-2.5 w-44 sm:w-64" aria-hidden="true">
          <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-teal-300/90" />
          <span className="w-2 h-2 rotate-45 border border-amber-100 bg-teal-400" />
          <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-teal-300/90" />
        </div>

        <h1
          className="font-lanna-title text-5xl sm:text-8xl font-bold text-amber-100 leading-none tracking-wide"
          style={{ textShadow: '0 4px 20px rgba(4, 18, 30, 0.9), 0 0 32px rgba(20, 184, 166, 0.55)' }}
        >
          {t.gameTitle}
        </h1>

        <p
          className="font-lanna-ornate mt-2 max-w-xl text-base sm:text-xl font-semibold text-sky-50/95 px-3"
          style={{ textShadow: '0 2px 10px rgba(0, 0, 0, 0.9)' }}
        >
          แต่ว่าอันดามัน-อ่าวไทย ฝนแปดแดดสี่ หรอยแรงนิ!
        </p>

        {/* Exactly 2 Clean Action Buttons */}
        <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-3 pointer-events-auto">
          <button
            type="button"
            data-start="true"
            data-testid="cover-start-btn"
            onClick={handleOpenTicket}
            className="min-h-[54px] whitespace-nowrap rounded-2xl border-2 border-amber-100 bg-gradient-to-b from-amber-200 via-amber-400 to-teal-500 px-10 sm:px-14 py-2.5 font-lanna-ornate text-2xl sm:text-3xl font-bold text-slate-950 shadow-2xl transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer"
          >
            เริ่มเกม
          </button>
          <button
            type="button"
            data-testid="cover-howto-btn"
            onClick={() => {
              lannaAudio.unlockAndStart();
              onOpenHowToPlay();
            }}
            className="min-h-[54px] whitespace-nowrap rounded-2xl border-2 border-teal-200/85 bg-slate-950/75 hover:bg-slate-900/90 px-6 sm:px-8 py-2.5 font-lanna-ui text-base sm:text-lg font-bold text-teal-100 shadow-xl transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer"
          >
            วิธีการเล่น
          </button>
        </div>

        <p
          className="mt-3 font-lanna-ui text-[11px] sm:text-xs text-sky-100/80 tracking-wider"
          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.85)' }}
        >
          Wavedev.studio
        </p>
      </div>

      {/* Interactive Ticket Tear Intro ("ฉีกตั๋วเข้าสู่เวียงเหนือ") */}
      {ticketOpen && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/78 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="ฉีกตั๋วเข้าสู่เวียงเหนือ"
        >
          <div className="mb-4 text-center max-w-lg">
            <p className="font-lanna-title text-2xl sm:text-3xl font-bold text-teal-200 drop-shadow">
              ตั๋วเรือ & BTS สู่ชาวเลปักษ์ใต้
            </p>
            <p className="font-lanna-body text-xs sm:text-sm text-sky-100/90 mt-1">
              {isTorn
                ? '✨ ฉีกตั๋วเรียบร้อย! กำลังไปยังจุดเช็กอินอันดามัน...'
                : 'ลากส่วนหางตั๋วไปทางขวา หรือแตะปุ่ม "ฉีกตั๋ว"'}
            </p>
          </div>

          <div className="relative flex w-full max-w-lg select-none items-stretch drop-shadow-2xl">
            <div
              className="flex-1 min-w-0 rounded-l-2xl border-2 border-r-0 border-teal-700 bg-gradient-to-br from-sky-50 via-cyan-50 to-amber-50 p-3 sm:p-5 text-slate-900 transition-transform duration-300"
              style={{
                transform: isTorn ? 'translateX(-14px) rotate(-1.5deg)' : undefined,
              }}
            >
              <div className="flex items-center justify-between border-b border-teal-600/35 pb-2 gap-1">
                <div className="min-w-0">
                  <div className="font-lanna-ui text-[9px] sm:text-[10px] font-bold uppercase tracking-wider sm:tracking-widest text-teal-800">
                    Andaman • Gulf Express (BTS/MRT)
                  </div>
                  <div className="font-lanna-title text-xl sm:text-2xl font-bold text-sky-950">ชาวเลปักษ์ใต้</div>
                </div>
                <span className="text-xl sm:text-2xl shrink-0">🚤</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-x-2 gap-y-2 font-lanna-ui text-[11px] sm:text-xs">
                <div className="min-w-0">
                  <span className="text-slate-500 block text-[10px]">สถานีปลายทาง</span>
                  <span className="font-bold text-slate-900">ชุมชนชาวเลอันดามัน</span>
                </div>
                <div className="min-w-0">
                  <span className="text-slate-500 block text-[10px]">ผู้สร้าง</span>
                  <span className="font-bold text-teal-800 break-words">Wavedev.studio</span>
                </div>
                <div className="min-w-0">
                  <span className="text-slate-500 block text-[10px]">อากาศวันนี้</span>
                  <span className="font-bold text-slate-900">ฝนแปดแดดสี่ 🌦️</span>
                </div>
                <div className="min-w-0">
                  <span className="text-slate-500 block text-[10px]">สถานะ</span>
                  <span className="font-bold text-emerald-700">{isTorn ? 'ตรวจตั๋วแล้ว ✓' : 'รอฉีกตั๋ว'}</span>
                </div>
              </div>
            </div>

            <div className="relative flex w-3 flex-col items-center justify-between bg-amber-100 py-1 border-y-2 border-amber-700">
              <span className="h-3.5 w-3.5 -mt-3 rounded-full bg-stone-950/90 border border-amber-700" />
              <div className="my-1 flex-1 border-l-2 border-dashed border-amber-800/75" />
              <span className="h-3.5 w-3.5 -mb-3 rounded-full bg-stone-950/90 border border-amber-700" />
            </div>

            <div
              data-testid="ticket-tear-stub"
              onPointerDown={handleStubPointerDown}
              onPointerMove={handleStubPointerMove}
              onPointerUp={handleStubPointerUp}
              onPointerCancel={handleStubPointerUp}
              onClick={completeTicketTear}
              className="touch-none flex w-20 sm:w-32 shrink-0 cursor-grab active:cursor-grabbing flex-col items-center justify-between rounded-r-2xl border-2 border-l-0 border-amber-700 bg-gradient-to-b from-amber-500 via-amber-600 to-orange-700 p-2 sm:p-3 text-center text-amber-50 transition-transform duration-300"
              style={{
                transform: isTorn
                  ? 'translate(88px, 34px) rotate(18deg)'
                  : `translate(${Math.round(tearProgress * 44)}px, ${Math.round(tearProgress * 12)}px) rotate(${Math.round(tearProgress * 10)}deg)`,
                opacity: isTorn ? 0.15 : 1,
              }}
            >
              <span className="text-xl">✂️</span>
              <span className="font-lanna-ornate text-lg font-bold leading-tight">ฉีกตั๋ว</span>
              <span className="font-lanna-ui text-[10px] font-semibold text-amber-100/95">ลากขวา / แตะ</span>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              data-testid="ticket-tear-button"
              onClick={completeTicketTear}
              className="rounded-xl border border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 px-6 py-2.5 font-lanna-ui text-sm font-bold text-stone-950 shadow-lg hover:brightness-110 active:scale-95 cursor-pointer"
            >
              ✂️ ฉีกตั๋วและเช็กอิน
            </button>
            <button
              type="button"
              onClick={() => setTicketOpen(false)}
              className="rounded-xl border border-amber-300/40 bg-stone-900/80 px-4 py-2.5 font-lanna-ui text-xs font-semibold text-amber-100 hover:bg-stone-800 cursor-pointer"
            >
              ย้อนกลับ
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
