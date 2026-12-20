import React, { useEffect, useState } from 'react';
import { lannaAudio } from '../audio/lannaSynth';
import { drawSiamsieStick } from '../game/rules';
import { SiamsieFortune } from '../game/types';

interface SiamsieModalProps {
  templeNameTh: string;
  onClose: () => void;
}

const LEVEL_STYLES: Record<SiamsieFortune['levelTh'], string> = {
  'ดีมาก': 'bg-amber-400 text-stone-950 border-amber-200',
  'ดี': 'bg-emerald-500 text-stone-950 border-emerald-200',
  'ปานกลาง': 'bg-sky-500 text-stone-950 border-sky-200',
  'ระมัดระวัง': 'bg-rose-500 text-white border-rose-200',
};

export const SiamsieModal: React.FC<SiamsieModalProps> = ({ templeNameTh, onClose }) => {
  const [phase, setPhase] = useState<'ready' | 'shaking' | 'reveal'>('ready');
  const [fortune, setFortune] = useState<SiamsieFortune | null>(null);
  const [drawCount, setDrawCount] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleShake = () => {
    if (phase === 'shaking') return;
    setPhase('shaking');
    setFortune(null);
    lannaAudio.playSiamsieShake();
    window.setTimeout(() => {
      const result = drawSiamsieStick();
      setFortune(result);
      setDrawCount((c) => c + 1);
      setPhase('reveal');
      lannaAudio.playSfx('chime');
    }, 1050);
  };

  return (
    <div
      data-testid="siamsie-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(10, 5, 2, 0.78)' }}
    >
      <div
        className="w-full max-w-lg max-h-[92dvh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-amber-400/90 shadow-2xl p-5 sm:p-6 space-y-4"
        style={{ backgroundColor: '#1f1008', WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-amber-500/35 pb-3">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300 leading-snug">
              เสี่ยงทายเซียมซีล้านนา
            </h2>
            <p className="font-lanna-body text-xs sm:text-sm text-amber-100/85">{templeNameTh} • ติ้วไม้ไผ่ ๒๘ ใบ</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 min-h-[40px] rounded-xl border border-amber-500/70 bg-stone-900 hover:bg-stone-800 px-3.5 py-1.5 font-lanna-ui text-sm font-bold text-amber-200 cursor-pointer"
          >
            ปิด
          </button>
        </div>

        {/* Bamboo Cylinder Visual Stage */}
        <div className="flex flex-col items-center justify-center py-4 rounded-2xl border border-amber-500/35 bg-stone-950/75 relative overflow-hidden">
          <div className={`relative flex flex-col items-center ${phase === 'shaking' ? 'animate-siamsie-shake' : ''}`}>
            {/* Bristling bamboo fortune sticks */}
            <div className="flex items-end justify-center gap-1 -mb-2 z-0">
              {[-18, -11, -5, 0, 6, 12, 19].map((deg, idx) => (
                <span
                  key={idx}
                  className="block w-2 h-14 rounded-t-sm border border-amber-700/80"
                  style={{
                    background: 'linear-gradient(to bottom, #ef4444 0%, #ef4444 18%, #fde68a 18%, #d9a760 100%)',
                    transform: `rotate(${deg}deg) translateY(${idx === 3 && phase === 'reveal' ? '-16px' : '0px'})`,
                    transition: 'transform 0.35s ease',
                  }}
                />
              ))}
            </div>
            {/* Red-Gold Lacquered Cylinder */}
            <div
              className="relative z-10 w-24 h-28 rounded-b-2xl rounded-t-md border-2 border-amber-300 flex flex-col items-center justify-center shadow-xl"
              style={{
                background: 'linear-gradient(90deg, #7f1d1d 0%, #dc2626 42%, #b91c1c 75%, #7f1d1d 100%)',
              }}
            >
              <div className="absolute top-2 inset-x-0 h-2 bg-amber-300/90" />
              <div className="absolute bottom-3 inset-x-0 h-2 bg-amber-400/85" />
              <span className="font-lanna-ornate text-3xl font-bold text-amber-200 drop-shadow">
                {phase === 'reveal' && fortune ? fortune.number : 'เซียม'}
              </span>
            </div>
          </div>

          <p className="mt-3 font-lanna-ui text-sm sm:text-base text-amber-100 text-center px-3">
            {phase === 'ready' && 'ตั้งจิตอธิษฐานให้แน่วแน่ แล้วกดเขย่ากระบอกเซียมซี'}
            {phase === 'shaking' && 'กำลังเขย่าติ้วไม้ไผ่... กรึ๊กๆ กรั๊กๆ...'}
            {phase === 'reveal' && fortune && `ได้ติ้วเซียมซี ใบที่ ${fortune.number}! (เขย่าครั้งที่ ${drawCount})`}
          </p>
        </div>

        {/* Fortune Prediction Card */}
        {phase === 'reveal' && fortune && (
          <div className="rounded-2xl border-2 border-amber-400/75 bg-amber-950/35 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-lanna-ornate text-xl sm:text-2xl font-bold text-amber-200">
                ใบที่ {fortune.number} • {fortune.titleTh}
              </div>
              <span
                className={`rounded-full border px-3 py-0.5 font-lanna-ui text-xs sm:text-sm font-bold ${LEVEL_STYLES[fortune.levelTh]}`}
              >
                ระดับดวง: {fortune.levelTh}
              </span>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-stone-950/65 p-3 font-lanna-body text-sm sm:text-base text-amber-100 whitespace-pre-line text-center italic">
              “{fortune.poemTh}”
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm font-lanna-body">
              <div className="rounded-xl bg-stone-900/90 border border-amber-700/40 p-2.5">
                <div className="font-lanna-ui text-xs font-bold text-amber-300">💼 การงาน</div>
                <div className="text-amber-50 mt-0.5">{fortune.workTh}</div>
              </div>
              <div className="rounded-xl bg-stone-900/90 border border-amber-700/40 p-2.5">
                <div className="font-lanna-ui text-xs font-bold text-emerald-300">💰 การเงิน</div>
                <div className="text-amber-50 mt-0.5">{fortune.moneyTh}</div>
              </div>
              <div className="rounded-xl bg-stone-900/90 border border-amber-700/40 p-2.5">
                <div className="font-lanna-ui text-xs font-bold text-pink-300">💖 ความรัก</div>
                <div className="text-amber-50 mt-0.5">{fortune.loveTh}</div>
              </div>
              <div className="rounded-xl bg-stone-900/90 border border-amber-700/40 p-2.5">
                <div className="font-lanna-ui text-xs font-bold text-sky-300">🌿 สุขภาพ</div>
                <div className="text-amber-50 mt-0.5">{fortune.healthTh}</div>
              </div>
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            disabled={phase === 'shaking'}
            onClick={handleShake}
            className="flex-1 min-h-[52px] rounded-2xl border-2 border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-110 disabled:opacity-60 text-stone-950 font-lanna-ornate text-2xl font-bold px-5 py-2.5 shadow-lg transition-transform active:scale-95 cursor-pointer"
          >
            {phase === 'shaking' ? 'กำลังเขย่าติ้ว...' : phase === 'reveal' ? 'เขย่าเสี่ยงทายอีกครั้ง' : 'เขย่ากระบอกเซียมซี!'}
          </button>
        </div>
      </div>
    </div>
  );
};
