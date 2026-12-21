import React, { useEffect, useRef, useState } from 'react';
import { lannaAudio } from '../audio/lannaSynth';
import { LANNA_COVER_ART } from '../game/artwork';
import { UI_LOCALE } from '../game/localization';

interface TitleScreenProps {
  onStartSolo: () => void;
}

const STAR_SPARKS = [
  { left: '9%', top: '12%', size: 3, delay: '0.2s' },
  { left: '19%', top: '8%', size: 4, delay: '1.1s' },
  { left: '28%', top: '16%', size: 3, delay: '2.0s' },
  { left: '41%', top: '7%', size: 4, delay: '0.6s' },
  { left: '53%', top: '11%', size: 3, delay: '1.7s' },
  { left: '64%', top: '6%', size: 4, delay: '2.4s' },
  { left: '74%', top: '15%', size: 3, delay: '0.9s' },
  { left: '84%', top: '9%', size: 4, delay: '1.4s' },
  { left: '92%', top: '19%', size: 3, delay: '2.1s' },
  { left: '14%', top: '24%', size: 2.5, delay: '1.5s' },
  { left: '69%', top: '23%', size: 2.5, delay: '0.4s' },
  { left: '88%', top: '28%', size: 3, delay: '1.8s' },
];

const FLOATING_PETALS = [
  { left: '4%', delay: '0s', duration: '11s', size: 11, color: '#fef08a' },
  { left: '11%', delay: '2.2s', duration: '13s', size: 9, color: '#fda4af' },
  { left: '18%', delay: '4.1s', duration: '12s', size: 12, color: '#fbbf24' },
  { left: '24%', delay: '1.1s', duration: '14s', size: 10, color: '#fde68a' },
  { left: '31%', delay: '3.6s', duration: '11.5s', size: 11, color: '#f9a8d4' },
  { left: '38%', delay: '0.4s', duration: '12.5s', size: 10, color: '#f59e0b' },
  { left: '44%', delay: '5.2s', duration: '13.5s', size: 9, color: '#fef08a' },
  { left: '51%', delay: '1.8s', duration: '11.8s', size: 12, color: '#fda4af' },
  { left: '57%', delay: '3.1s', duration: '12.8s', size: 10, color: '#fbbf24' },
  { left: '63%', delay: '0.9s', duration: '13.2s', size: 11, color: '#fde68a' },
  { left: '69%', delay: '4.5s', duration: '11.2s', size: 9, color: '#f9a8d4' },
  { left: '74%', delay: '2.6s', duration: '14.1s', size: 12, color: '#f59e0b' },
  { left: '80%', delay: '1.4s', duration: '12.1s', size: 10, color: '#fef08a' },
  { left: '85%', delay: '3.9s', duration: '11.7s', size: 11, color: '#fda4af' },
  { left: '90%', delay: '0.7s', duration: '13.4s', size: 10, color: '#fbbf24' },
  { left: '95%', delay: '4.9s', duration: '12.4s', size: 9, color: '#fde68a' },
  { left: '15%', delay: '6.1s', duration: '13.8s', size: 10, color: '#fb923c' },
  { left: '77%', delay: '5.7s', duration: '12.9s', size: 11, color: '#fb923c' },
];

const FLOATING_LANTERNS = [
  { left: '8%', top: '52%', delay: '0.3s', duration: '11s', size: 16 },
  { left: '16%', top: '34%', delay: '2.6s', duration: '12s', size: 13 },
  { left: '24%', top: '46%', delay: '4.8s', duration: '13s', size: 11 },
  { left: '34%', top: '26%', delay: '1.4s', duration: '11.5s', size: 14 },
  { left: '46%', top: '32%', delay: '3.9s', duration: '12.5s', size: 12 },
  { left: '58%', top: '28%', delay: '0.8s', duration: '11.8s', size: 15 },
  { left: '68%', top: '42%', delay: '3.2s', duration: '13.4s', size: 12 },
  { left: '76%', top: '31%', delay: '5.1s', duration: '12.2s', size: 16 },
  { left: '84%', top: '48%', delay: '1.9s', duration: '11.3s', size: 13 },
  { left: '91%', top: '36%', delay: '4.1s', duration: '12.8s', size: 14 },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStartSolo }) => {
  const t = UI_LOCALE.title;
  const [taglineIdx, setTaglineIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [tearProgress, setTearProgress] = useState(0); // 0..1
  const [isTorn, setIsTorn] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const proceedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTaglineIdx((prev) => (prev + 1) % t.taglines.length);
    }, 5500);
    return () => {
      window.clearInterval(id);
      if (proceedTimerRef.current) window.clearTimeout(proceedTimerRef.current);
    };
  }, [t.taglines.length]);

  const completeTicketTear = () => {
    if (isTorn) return;
    setIsTorn(true);
    setTearProgress(1);
    lannaAudio.unlockAndStart();
    lannaAudio.playSfx('chime');
    proceedTimerRef.current = window.setTimeout(() => {
      onStartSolo();
    }, 620);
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
    <div
      className="fixed inset-0 z-30 overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 30%, #7c3a14 0%, #311408 52%, #0e0603 100%)',
      }}
    >
      {/* 100% Full-Screen Edge-to-Edge Epic Composite Panorama with subtle Ken Burns cinematic drift */}
      {!imgFailed && (
        <img
          src={LANNA_COVER_ART}
          alt={t.gameTitle}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="cover-ken-burns absolute inset-0 h-full w-full object-cover object-center"
        />
      )}

      {/* Subtle twinkling star sparks in upper twilight sky */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {STAR_SPARKS.map((s, idx) => (
          <span
            key={`star-${idx}`}
            className="absolute rounded-full bg-amber-100 animate-pulse"
            style={{
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              boxShadow: '0 0 8px rgba(254, 243, 199, 0.95)',
              animationDelay: s.delay,
              animationDuration: '2.6s',
            }}
          />
        ))}
      </div>

      {/* Warm Golden Volumetric Sunbeams cascading from the mountaintop */}
      <div
        className="cover-sunbeam pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'conic-gradient(from 195deg at 50% 18%, transparent 0deg, rgba(254, 240, 138, 0.28) 12deg, transparent 26deg, rgba(251, 191, 36, 0.22) 38deg, transparent 54deg, rgba(253, 224, 71, 0.26) 66deg, transparent 82deg)',
        }}
      />

      {/* Rich layered sunset-to-twilight atmospheric contrast vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(to top, rgba(10, 5, 2, 0.92) 0%, rgba(18, 9, 4, 0.56) 24%, rgba(16, 8, 4, 0.06) 54%, rgba(28, 12, 24, 0.26) 100%)',
        }}
      />

      {/* Soft Rolling Sea-of-Mist Band behind lower title */}
      <div
        className="cover-mist pointer-events-none absolute inset-x-[-8%] bottom-[16%] h-40 sm:h-52"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 60% 55% at 25% 60%, rgba(254, 243, 199, 0.36) 0%, transparent 72%), radial-gradient(ellipse 55% 55% at 75% 55%, rgba(253, 230, 138, 0.30) 0%, transparent 74%)',
        }}
      />

      {/* Drifting Lotus Petals & Glowing Rising Yi Peng Lanterns */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {FLOATING_PETALS.map((p, idx) => (
          <span
            key={`petal-${idx}`}
            className="cover-petal absolute -top-6 rounded-full"
            style={{
              left: p.left,
              width: `${p.size}px`,
              height: `${Math.round(p.size * 0.62)}px`,
              background: `linear-gradient(135deg, #fffbeb 0%, ${p.color} 100%)`,
              boxShadow: `0 0 10px ${p.color}`,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
        {FLOATING_LANTERNS.map((l, idx) => (
          <span
            key={`lantern-${idx}`}
            className="cover-lantern absolute rounded-t-full rounded-b-sm"
            style={{
              left: l.left,
              top: l.top,
              width: `${l.size}px`,
              height: `${Math.round(l.size * 1.38)}px`,
              background: 'radial-gradient(circle at 50% 62%, #fef9c3 0%, #fbbf24 58%, #b45309 100%)',
              boxShadow: '0 0 22px rgba(251, 191, 36, 0.92), 0 0 40px rgba(245, 158, 11, 0.5)',
              animationDelay: l.delay,
              animationDuration: l.duration,
            }}
          />
        ))}
      </div>

      {/* Main Title & Start Button */}
      <div
        className={`relative z-10 flex h-full w-full flex-col items-center justify-end px-4 pb-6 sm:pb-10 md:pb-12 text-center transition-opacity duration-200 ${
          ticketOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <svg
          viewBox="0 0 180 62"
          className="w-36 sm:w-44 h-auto mb-0.5 drop-shadow-[0_6px_16px_rgba(0,0,0,0.9)] animate-float-slow"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="lannaEmblemGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="45%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <path
            d="M8 48 Q46 48 68 32 L90 8 L112 32 Q134 48 172 48"
            fill="none"
            stroke="url(#lannaEmblemGold)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M36 52 Q68 46 90 14 Q112 46 144 52"
            fill="none"
            stroke="#fde68a"
            strokeWidth="1.4"
            opacity="0.7"
          />
          <path d="M90 12 L101 34 L94 34 L105 50 L75 50 L86 34 L79 34 Z" fill="url(#lannaEmblemGold)" />
          <circle cx="90" cy="6" r="3.6" fill="#fef9c3" />
          <circle cx="48" cy="44" r="2.4" fill="#fbbf24" />
          <circle cx="132" cy="44" r="2.4" fill="#fbbf24" />
        </svg>

        <div className="relative">
          <div
            className="pointer-events-none absolute -inset-x-10 -inset-y-3 rounded-full"
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(245, 158, 11, 0.34) 0%, rgba(180, 83, 9, 0.14) 50%, transparent 75%)',
            }}
          />
          <h1 className="relative font-lanna-title text-6xl sm:text-8xl md:text-[6.8rem] font-bold text-amber-100 lanna-hero-logo-glow leading-none tracking-wider">
            {t.gameTitle}
          </h1>
        </div>

        <div className="mt-1 flex items-center gap-3 w-56 sm:w-80" aria-hidden="true">
          <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent to-amber-300/90" />
          <span className="w-2.5 h-2.5 rotate-45 border border-amber-100 bg-amber-400" />
          <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent to-amber-300/90" />
        </div>

        <p
          className="font-lanna-ornate mt-2 sm:mt-3 max-w-3xl text-lg sm:text-2xl md:text-[1.7rem] font-semibold text-amber-50 text-balance px-3"
          style={{ textShadow: '0 2px 12px rgba(10, 5, 2, 0.98), 0 0 22px rgba(10, 5, 2, 0.92)' }}
        >
          {t.taglines[taglineIdx]}
        </p>

        <div className="mt-5 sm:mt-6 flex flex-col items-center gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={handleOpenTicket}
            className="lanna-cta-glow group relative min-h-[58px] whitespace-nowrap rounded-2xl border-2 border-amber-100 bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 px-14 sm:px-20 py-3 sm:py-3.5 font-lanna-ornate text-3xl sm:text-4xl font-bold text-stone-950 transition-transform duration-200 hover:scale-105 hover:brightness-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200 cursor-pointer"
          >
            <span className="relative z-10">{t.startBtn}</span>
          </button>
          <span
            className="font-lanna-ui text-sm sm:text-base font-medium text-amber-200/95 tracking-wide"
            style={{ textShadow: '0 2px 6px rgba(10, 5, 2, 0.96)' }}
          >
            {t.startHint}
          </span>
        </div>
      </div>

      {/* Interactive Ticket Tear Intro ("ฉีกตั๋วเข้าสู่เวียงเหนือ") */}
      {ticketOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/82 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="ฉีกตั๋วเข้าสู่เวียงเหนือ"
        >
          <div className="mb-4 text-center">
            <p className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-200 drop-shadow">
              ตั๋วเดินทางสู่เวียงเหนือ
            </p>
            <p className="font-lanna-ui text-xs sm:text-sm text-amber-100/90 mt-1">
              {isTorn ? '✨ ฉีกตั๋วเรียบร้อย! กำลังพาท่านเข้าสู่ดินแดนล้านนา...' : 'ลากส่วนหางตั๋วไปทางขวา หรือแตะปุ่ม "ฉีกตั๋ว" เพื่อเริ่มต้นการเดินทาง'}
            </p>
          </div>

          <div className="relative flex w-full max-w-lg select-none items-stretch drop-shadow-2xl">
            {/* Main Left Ticket Body */}
            <div
              className="flex-1 rounded-l-2xl border-2 border-r-0 border-amber-700 bg-gradient-to-br from-amber-50 via-amber-100 to-orange-100 p-4 sm:p-5 text-stone-900 transition-transform duration-300"
              style={{
                transform: isTorn ? 'translateX(-14px) rotate(-1.5deg)' : undefined,
              }}
            >
              <div className="flex items-center justify-between border-b border-amber-600/35 pb-2">
                <div>
                  <div className="font-lanna-ui text-[10px] font-bold uppercase tracking-widest text-amber-800">
                    Wiang Nuea Express • ขบวนล้านนา
                  </div>
                  <div className="font-lanna-title text-2xl font-bold text-amber-950">เวียงเหนือ</div>
                </div>
                <span className="text-2xl">🚂</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 font-lanna-ui text-xs">
                <div>
                  <span className="text-stone-500 block text-[10px]">สถานีปลายทาง</span>
                  <span className="font-bold text-stone-900">หมู่บ้านเวียงเหนือ</span>
                </div>
                <div>
                  <span className="text-stone-500 block text-[10px]">ผู้สร้าง</span>
                  <span className="font-bold text-amber-900">Wavedev.studio</span>
                </div>
                <div>
                  <span className="text-stone-500 block text-[10px]">ที่นั่ง</span>
                  <span className="font-bold text-stone-900">ชั้น ๑ ชมสายหมอก</span>
                </div>
                <div>
                  <span className="text-stone-500 block text-[10px]">สถานะ</span>
                  <span className="font-bold text-emerald-700">{isTorn ? 'ตรวจตั๋วแล้ว ✓' : 'รอฉีกตั๋ว'}</span>
                </div>
              </div>
            </div>

            {/* Perforated Tear Line */}
            <div className="relative flex w-3 flex-col items-center justify-between bg-amber-100 py-1 border-y-2 border-amber-700">
              <span className="h-3.5 w-3.5 -mt-3 rounded-full bg-stone-950/90 border border-amber-700" />
              <div className="my-1 flex-1 border-l-2 border-dashed border-amber-800/75" />
              <span className="h-3.5 w-3.5 -mb-3 rounded-full bg-stone-950/90 border border-amber-700" />
            </div>

            {/* Tearable Right Stub */}
            <div
              data-testid="ticket-tear-stub"
              onPointerDown={handleStubPointerDown}
              onPointerMove={handleStubPointerMove}
              onPointerUp={handleStubPointerUp}
              onPointerCancel={handleStubPointerUp}
              onClick={completeTicketTear}
              className="touch-none flex w-28 sm:w-32 shrink-0 cursor-grab active:cursor-grabbing flex-col items-center justify-between rounded-r-2xl border-2 border-l-0 border-amber-700 bg-gradient-to-b from-amber-500 via-amber-600 to-orange-700 p-3 text-center text-amber-50 transition-transform duration-300"
              style={{
                transform: isTorn
                  ? 'translate(88px, 34px) rotate(18deg)'
                  : `translate(${Math.round(tearProgress * 44)}px, ${Math.round(tearProgress * 12)}px) rotate(${Math.round(tearProgress * 10)}deg)`,
                opacity: isTorn ? 0.15 : 1,
              }}
            >
              <span className="text-xl">✂️</span>
              <span className="font-lanna-ornate text-lg font-bold leading-tight">ฉีกตั๋ว</span>
              <span className="font-lanna-ui text-[10px] font-semibold text-amber-100/95">
                ลากขวา / แตะ
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              data-testid="ticket-tear-button"
              onClick={completeTicketTear}
              className="rounded-xl border border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 px-6 py-2.5 font-lanna-ui text-sm font-bold text-stone-950 shadow-lg hover:brightness-110 active:scale-95 cursor-pointer"
            >
              ✂️ ฉีกตั๋วและเข้าสู่เวียงเหนือ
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

