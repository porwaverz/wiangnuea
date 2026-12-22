import React, { useEffect, useRef, useState } from 'react';
import { lannaAudio } from '../audio/lannaSynth';
import { CATALOG_BY_ID } from '../game/catalog';
import { calculateRhythmScore, drawStarFairPrize } from '../game/rules';
import { HeldItemVisual, MiniGameId, PlayerProgress, StarFairPrize } from '../game/types';
import { STAR_FAIR_PRIZES } from '../game/worldData';
import { ItemThumbnail } from './ItemThumbnail';
import { Mortar3DView } from './Mortar3DView';

interface MiniGamesModalProps {
  miniGameId: MiniGameId;
  progress: PlayerProgress;
  onComplete: (result: {
    bahtEarned: number;
    rewardItemId?: string;
    holdVisual?: HeldItemVisual;
    singerPassed?: boolean;
    messageTh: string;
  }) => void;
  onAwardRafflePrize?: (prize: StarFairPrize, ticketCostBaht: number) => void;
  onClose: () => void;
}

const MORTAR_INGREDIENTS = [
  { id: 'ing_prik_num', nameTh: 'พริกหนุ่มย่าง' },
  { id: 'ing_garlic_lamphun', nameTh: 'กระเทียมโทนลำพูน' },
  { id: 'ing_shallot', nameTh: 'หอมแดงเมือง' },
  { id: 'ing_kapi', nameTh: 'กะปิเคยแท้' },
  { id: 'ing_tomato_doi', nameTh: 'มะเขือส้มดอย' },
];

const LANNA_DYES = [
  { nameTh: 'ครามธรรมชาติ', color: '#1e3a8a' },
  { nameTh: 'ครั่งแดงชาด', color: '#991b1b' },
  { nameTh: 'ขมิ้นเหลืองทอง', color: '#d97706' },
  { nameTh: 'เปลือกมังคุด', color: '#581c87' },
];

export const MiniGamesModal: React.FC<MiniGamesModalProps> = ({
  miniGameId,
  progress,
  onComplete,
  onAwardRafflePrize,
  onClose,
}) => {
  // 1. Cook Nam Prik State (with Mortar & Pestle texture stages)
  const [pickedIngs, setPickedIngs] = useState<string[]>([]);
  const [poundCount, setPoundCount] = useState(0);
  const [pestleOffset, setPestleOffset] = useState(0);
  const [cookedStep, setCookedStep] = useState<'pick' | 'pound' | 'stove'>('pick');

  // 2. Arrange Khantoke State
  const [khantokeDishes, setKhantokeDishes] = useState<string[]>([]);

  // 3. Weave Lanna State
  const [wovenRows, setWovenRows] = useState<string[]>([]);
  const [selectedDye, setSelectedDye] = useState(LANNA_DYES[0].color);

  // 4. Safe Crack / Radio Repair / Brew Herbs / Star-Pulling Raffle State
  const [safeDigits, setSafeDigits] = useState([2, 5, 8]);
  const [radioFreq, setRadioFreq] = useState(88.5);
  const [herbMix, setHerbMix] = useState<string[]>([]);
  const [freeDrawsLeft, setFreeDrawsLeft] = useState(3);
  const [pullingStar, setPullingStar] = useState<number | null>(null);
  const [wonPrizes, setWonPrizes] = useState<StarFairPrize[]>([]);
  const [latestPrize, setLatestPrize] = useState<StarFairPrize | null>(null);

  // 5. Ancient Warrior Sword Duel
  const [warriorHp, setWarriorHp] = useState(100);
  const [heroHp, setHeroHp] = useState(100);
  const [duelLog, setDuelLog] = useState('ขุนศึกคำรณชักดาบโบราณ! กดโจมตีหรือยกโล่เพื่อพิชิตชัย');

  // 6. Night Market Singer Audition (with optional real Web Audio API mic meter)
  const [singStage, setSingStage] = useState(0);
  const [singScore, setSingScore] = useState(0);
  const [auditionMicActive, setAuditionMicActive] = useState(false);
  const [auditionMicLevel, setAuditionMicLevel] = useState(0);
  const [auditionMicError, setAuditionMicError] = useState<string | null>(null);
  const auditionStreamRef = useRef<MediaStream | null>(null);
  const auditionRafRef = useRef<number | null>(null);
  const auditionAudioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      if (auditionRafRef.current) cancelAnimationFrame(auditionRafRef.current);
      if (auditionStreamRef.current) {
        for (const t of auditionStreamRef.current.getTracks()) t.stop();
        auditionStreamRef.current = null;
      }
      if (auditionAudioCtxRef.current) {
        void auditionAudioCtxRef.current.close().catch(() => {});
        auditionAudioCtxRef.current = null;
      }
    };
  }, []);

  const toggleAuditionMic = async () => {
    if (auditionMicActive) {
      if (auditionRafRef.current) cancelAnimationFrame(auditionRafRef.current);
      if (auditionStreamRef.current) {
        for (const t of auditionStreamRef.current.getTracks()) t.stop();
        auditionStreamRef.current = null;
      }
      if (auditionAudioCtxRef.current) {
        void auditionAudioCtxRef.current.close().catch(() => {});
        auditionAudioCtxRef.current = null;
      }
      setAuditionMicActive(false);
      setAuditionMicLevel(0);
      return;
    }
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      setAuditionMicError('อุปกรณ์นี้ไม่รองรับไมค์ในเบราว์เซอร์ — ใช้ปุ่มกดร้องเพลงด้านล่างแทนได้เลย');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      auditionStreamRef.current = stream;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      auditionAudioCtxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      const src = ctx.createMediaStreamSource(stream);
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      setAuditionMicError(null);
      setAuditionMicActive(true);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = Math.min(100, Math.round((sum / Math.max(1, data.length)) * 1.45));
        setAuditionMicLevel(avg);
        auditionRafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      setAuditionMicError('ไม่สามารถเปิดไมค์ได้ (กรุณาอนุญาตสิทธิ์ไมค์หรือใช้ปุ่มกดร้องเพลงแทน)');
    }
  };

  // 7. Cute Lanna Rhythm Game (สะล้อ-ซึง)
  const [rhythmActive, setRhythmActive] = useState(false);
  const [notes, setNotes] = useState<Array<{ id: number; lane: number; y: number; hit?: boolean }>>([]);
  const [rhythmHits, setRhythmHits] = useState({ perfect: 0, good: 0, miss: 0 });
  const [rhythmRemaining, setRhythmRemaining] = useState(14);
  const nextNoteId = useRef(1);

  useEffect(() => {
    if (miniGameId !== 'rhythm_salo_sueng' || !rhythmActive) return;

    const spawnTimer = window.setInterval(() => {
      setRhythmRemaining((rem) => {
        if (rem <= 1) return 0;
        const lane = Math.floor(Math.random() * 4);
        setNotes((prev) => [...prev, { id: nextNoteId.current++, lane, y: 0 }]);
        return rem - 1;
      });
    }, 620);

    const tickTimer = window.setInterval(() => {
      setNotes((prev) => {
        const next: typeof prev = [];
        let misses = 0;
        for (const n of prev) {
          if (n.hit) continue;
          const ny = n.y + 6;
          if (ny > 105) {
            misses++;
          } else {
            next.push({ ...n, y: ny });
          }
        }
        if (misses > 0) {
          setRhythmHits((h) => ({ ...h, miss: h.miss + misses }));
        }
        return next;
      });
    }, 50);

    return () => {
      clearInterval(spawnTimer);
      clearInterval(tickTimer);
    };
  }, [miniGameId, rhythmActive]);

  useEffect(() => {
    if (miniGameId !== 'rhythm_salo_sueng' || !rhythmActive) return;
    if (rhythmRemaining === 0 && notes.length === 0) {
      setRhythmActive(false);
    }
  }, [miniGameId, rhythmActive, rhythmRemaining, notes.length]);

  const hitLane = (lane: number) => {
    lannaAudio.playRhythmNote(lane);
    setNotes((prev) => {
      const idx = prev.findIndex((n) => !n.hit && n.lane === lane && n.y >= 62 && n.y <= 98);
      if (idx === -1) return prev;
      const target = prev[idx];
      const isPerf = Math.abs(target.y - 82) <= 9;
      setRhythmHits((h) => ({
        ...h,
        perfect: h.perfect + (isPerf ? 1 : 0),
        good: h.good + (isPerf ? 0 : 1),
      }));
      return prev.filter((n) => n.id !== target.id);
    });
  };

  useEffect(() => {
    if (miniGameId !== 'rhythm_salo_sueng' || !rhythmActive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyD') hitLane(0);
      if (e.code === 'KeyF') hitLane(1);
      if (e.code === 'KeyJ') hitLane(2);
      if (e.code === 'KeyK') hitLane(3);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [miniGameId, rhythmActive]);

  const mortarStageLabel =
    poundCount < 3 ? 'ขั้นที่ ๑: ตำหยาบๆ ให้เครื่องแกงแตกตัว' : poundCount < 6 ? 'ขั้นที่ ๒: โขลกแหลกเริ่มเข้าเนื้อ' : 'ขั้นที่ ๓: เนียนละเอียดส่งกลิ่นหอมฟุ้ง!';

  const requiredHomestayIngs = ['ing_sticky_rice', 'ing_prik_num', 'ing_tomato_doi'];
  const missingHomestayIngs = requiredHomestayIngs.filter((id) => (progress.inventory[id] ?? 0) <= 0);
  const needsMarketCheck = progress.currentZone === 'homestay' && missingHomestayIngs.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(10, 6, 4, 0.84)' }}>
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-amber-400 p-6 md:p-8 shadow-2xl"
        style={{ backgroundColor: 'rgba(28, 15, 9, 0.99)' }}
      >
        <div className="flex items-center justify-between gap-4 border-b border-amber-500/40 pb-4 mb-5">
          <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300">
            {miniGameId === 'cook_nam_prik' && 'ครกสากตำน้ำพริกหนุ่ม & ทำอาหารเหนือ'}
            {miniGameId === 'arrange_khantoke' && 'จัดสำรับขันโตกไม้สักล้านนา'}
            {miniGameId === 'weave_lanna' && 'ทอผ้าซิ่นตีนจกล้านนาบนกี่กระตุก'}
            {miniGameId === 'rhythm_salo_sueng' && 'มินิเกมดนตรีพื้นเมืองสะล้อ-ซึงสุดน่ารัก'}
            {miniGameId === 'temple_fair' && 'ซุ้มงานวัด (สอยดาว ยิงลูกโป่ง ตักปลา)'}
            {miniGameId === 'crack_safe' && 'ไขตู้เซฟร้านค้าเก่า (ค้นหาเครื่องรางเสาเอก)'}
            {miniGameId === 'brew_herbs' && 'ปรุงโอสถสมุนไพรพื้นบ้านดอยหลวง'}
            {miniGameId === 'repair_radio' && 'กู้คืนคลื่นวิทยุชุมชนโบราณ'}
            {miniGameId === 'warrior_duel' && 'ประลองดาบกับนักรบโบราณล้านนา (วัดยอดดอย)'}
            {miniGameId === 'singer_audition' && 'ออดิชั่นนักร้องเพลงเหนือบนเวทีถนนคนเดิน'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-amber-400 bg-stone-900 px-4 py-1.5 font-lanna-ui text-lg font-bold text-amber-100"
          >
            ✕ ปิด
          </button>
        </div>

        {/* 1. Cook Nam Prik with ItemThumbnails + Interactive Three.js 3D Mortar & Pestle */}
        {miniGameId === 'cook_nam_prik' && (
          <div className="space-y-5">
            {cookedStep === 'pick' && (
              <>
                <p className="font-lanna-body text-xl text-amber-100">
                  ขั้นที่ ๑: เลือกวัตถุดิบใส่ครกหินให้ครบอย่างน้อย ๔ อย่าง ({pickedIngs.length}/4)
                </p>
                <Mortar3DView pickedIngs={pickedIngs} poundCount={0} pestleOffset={0} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {MORTAR_INGREDIENTS.map((ing) => {
                    const picked = pickedIngs.includes(ing.id);
                    const catItem = CATALOG_BY_ID[ing.id];
                    return (
                      <button
                        key={ing.id}
                        type="button"
                        onClick={() => {
                          lannaAudio.playSfx('pickup');
                          if (!picked) setPickedIngs([...pickedIngs, ing.id]);
                        }}
                        className={`rounded-2xl border-2 p-3 flex items-center gap-3 text-left font-lanna-ui text-lg font-bold ${
                          picked ? 'border-emerald-400 bg-emerald-900/70 text-white' : 'border-amber-600 bg-stone-900 text-amber-100'
                        }`}
                      >
                        {catItem && <ItemThumbnail item={catItem} size="sm" />}
                        <span>
                          {picked ? '✓ ใส่ครกแล้ว: ' : '+ หยิบใส่ครก: '}
                          {ing.nameTh}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {pickedIngs.length >= 4 && (
                  <button
                    type="button"
                    onClick={() => setCookedStep('pound')}
                    className="w-full rounded-2xl bg-amber-500 hover:bg-amber-400 py-3 font-lanna-ornate text-2xl font-bold text-stone-950"
                  >
                    ต่อไป: ลงมือตำด้วยครกหิน & สาก! →
                  </button>
                )}
              </>
            )}
            {cookedStep === 'pound' && (
              <div className="text-center space-y-4">
                <p className="font-lanna-body text-xl text-amber-100">
                  ขั้นที่ ๒: กดตำด้วยสากให้เข้ากัน ({poundCount}/8 ครั้ง) • <span className="text-amber-300 font-bold">{mortarStageLabel}</span>
                </p>
                <Mortar3DView pickedIngs={pickedIngs} poundCount={poundCount} pestleOffset={pestleOffset} />
                <button
                  type="button"
                  onClick={() => {
                    lannaAudio.playSfx('pound');
                    setPestleOffset(10);
                    window.setTimeout(() => setPestleOffset(0), 130);
                    const next = poundCount + 1;
                    setPoundCount(next);
                    if (next >= 8) setCookedStep('stove');
                  }}
                  className="rounded-2xl border-2 border-amber-300 bg-amber-600 hover:bg-amber-500 px-10 py-4 font-lanna-ornate text-3xl font-bold text-stone-950 active:scale-95"
                >
                  ตำครก! (ตุ้บ!)
                </button>
              </div>
            )}
            {cookedStep === 'stove' && (
              <div className="text-center space-y-4">
                <p className="font-lanna-body text-xl text-amber-100">
                  ขั้นที่ ๓: คั่วหอมบนเตาถ่านและจัดใส่ถ้วยน้ำพริกพร้อมถือไปเสิร์ฟ!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    lannaAudio.playSfx('chime');
                    onComplete({
                      bahtEarned: 280,
                      rewardItemId: 'food_nam_prik_num',
                      holdVisual: 'mortar',
                      messageTh: 'ทำน้ำพริกหนุ่มสำเร็จ! คุณกำลังถือครกน้ำพริกอยู่ในมือ 3D (+฿280)',
                    });
                  }}
                  className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500 py-4 font-lanna-ornate text-2xl font-bold text-white"
                >
                  🔥 ปรุงสุก & ยกถือออกไปเสิร์ฟ!
                </button>
              </div>
            )}
          </div>
        )}

        {/* 2. Arrange Khantoke (checks market ingredients in Homestay!) */}
        {miniGameId === 'arrange_khantoke' && (
          <div className="space-y-4">
            {needsMarketCheck && (
              <div className="rounded-2xl border-2 border-rose-400 bg-rose-950/75 p-4 space-y-2">
                <div className="font-lanna-ornate text-xl font-bold text-rose-200">
                  🛒 ต้องซื้อวัตถุดิบจริงจากตลาดก่อนจึงจะจัดสำรับโฮมสเตย์ได้!
                </div>
                <div className="font-lanna-body text-base text-rose-100">
                  ยังขาดจากตลาดกาดเช้า/ถนนคนเดิน: {missingHomestayIngs.map((id) => CATALOG_BY_ID[id]?.nameTh ?? id).join(' • ')}
                </div>
              </div>
            )}
            <p className="font-lanna-body text-xl text-amber-100">
              เลือกจัดอาหารเหนือและกระติ๊บข้าวเหนียวลงบนขันโตกไม้สัก ({khantokeDishes.length}/4 อย่าง)
            </p>
            <div className="grid grid-cols-2 gap-3">
              {['กระติ๊บข้าวเหนียวเขี้ยวงู', 'แกงฮังเลหมูสามชั้น', 'แคบหมูและน้ำพริกหนุ่ม', 'ไส้อั่วสมุนไพรย่าง', 'ลาบคั่วเมืองเหนือ'].map((dish) => {
                const chosen = khantokeDishes.includes(dish);
                return (
                  <button
                    key={dish}
                    type="button"
                    disabled={needsMarketCheck}
                    onClick={() => {
                      lannaAudio.playSfx('pickup');
                      if (!chosen && khantokeDishes.length < 4) setKhantokeDishes([...khantokeDishes, dish]);
                    }}
                    className={`rounded-xl border-2 p-3.5 font-lanna-ui text-lg font-bold disabled:opacity-45 ${
                      chosen ? 'border-emerald-400 bg-emerald-900/80 text-white' : 'border-amber-600 bg-stone-900 text-amber-100'
                    }`}
                  >
                    {chosen ? '✓ จัดวางแล้ว: ' : '+ '}
                    {dish}
                  </button>
                );
              })}
            </div>
            {khantokeDishes.length >= 4 && !needsMarketCheck && (
              <button
                type="button"
                onClick={() => {
                  lannaAudio.playSfx('chime');
                  onComplete({
                    bahtEarned: 320,
                    rewardItemId: 'food_khantoke_royal',
                    holdVisual: 'khantoke',
                    messageTh: 'จัดชุดขันโตกหลวงเรียบร้อย! ยกขันโตก 3 มิติเดินไปเสิร์ฟได้เลย (+฿320)',
                  });
                }}
                className="w-full rounded-2xl bg-amber-500 hover:bg-amber-400 py-3.5 font-lanna-ornate text-2xl font-bold text-stone-950"
              >
                ยกขันโตก 3 มิติออกไปเสิร์ฟ!
              </button>
            )}
          </div>
        )}

        {/* 3. Weave Lanna */}
        {miniGameId === 'weave_lanna' && (
          <div className="space-y-4">
            <p className="font-lanna-body text-xl text-amber-100">
              เลือกสีย้อมธรรมชาติแล้วพุ่งกระสวยทอผ้าซิ่นให้ครบ 6 แถว ({wovenRows.length}/6)
            </p>
            <div className="flex flex-wrap gap-2.5">
              {LANNA_DYES.map((d) => (
                <button
                  key={d.color}
                  type="button"
                  onClick={() => setSelectedDye(d.color)}
                  className={`rounded-xl border-2 px-4 py-2 font-lanna-ui text-lg font-bold text-white ${
                    selectedDye === d.color ? 'border-white scale-105' : 'border-stone-700'
                  }`}
                  style={{ backgroundColor: d.color }}
                >
                  {d.nameTh}
                </button>
              ))}
            </div>
            <div className="rounded-2xl border-2 border-amber-700 bg-stone-950 p-4 space-y-2 min-h-[160px]">
              {wovenRows.map((col, idx) => (
                <div key={idx} className="h-6 rounded-md border border-amber-200/30" style={{ backgroundColor: col }} />
              ))}
            </div>
            {wovenRows.length < 6 ? (
              <button
                type="button"
                onClick={() => {
                  lannaAudio.playSfx('step');
                  setWovenRows([...wovenRows, selectedDye]);
                }}
                className="w-full rounded-2xl bg-amber-500 hover:bg-amber-400 py-3 font-lanna-ornate text-2xl font-bold text-stone-950"
              >
                🧵 พุ่งกระสวยทอแถวที่ {wovenRows.length + 1}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  lannaAudio.playSfx('chime');
                  onComplete({
                    bahtEarned: 340,
                    rewardItemId: 'textile_tin_jok',
                    holdVisual: 'woven_cloth',
                    messageTh: 'ทอผ้าซิ่นตีนจกสำเร็จ! ถือม้วนผ้าทอในมือ 3D (+฿340)',
                  });
                }}
                className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500 py-3.5 font-lanna-ornate text-2xl font-bold text-white"
              >
                ✓ ตัดผ้าออกจากกี่และถือไปส่งป้าน้อย!
              </button>
            )}
          </div>
        )}

        {/* 4. Cute Lanna Rhythm Game */}
        {miniGameId === 'rhythm_salo_sueng' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-lanna-ui text-lg text-amber-200">
              <span>กดปุ่ม D • F • J • K หรือแตะสายซึง 4 สายเมื่อโน้ตล้านนาตกลงถึงแถบสีทอง!</span>
              <span className="tabular-nums font-bold">
                ยอดเยี่ยม: {rhythmHits.perfect} • ดี: {rhythmHits.good} • พลาด: {rhythmHits.miss}
              </span>
            </div>

            <div className="relative h-72 rounded-2xl border-2 border-amber-500 bg-stone-950 overflow-hidden grid grid-cols-4">
              {[0, 1, 2, 3].map((lane) => (
                <div key={lane} className="relative border-r border-amber-800/40 last:border-r-0">
                  <div className="absolute bottom-8 left-0 right-0 h-8 bg-amber-500/25 border-y-2 border-amber-300" />
                  {notes
                    .filter((n) => n.lane === lane)
                    .map((n) => (
                      <div
                        key={n.id}
                        style={{ top: `${n.y}%` }}
                        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-7 rounded-full border-2 border-white bg-amber-400 text-stone-950 font-bold text-center text-sm leading-6 shadow-lg"
                      >
                        ♪
                      </div>
                    ))}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-2">
              {['ซึงสาย ๑ (D)', 'ซึงสาย ๒ (F)', 'สะล้อ (J)', 'กลอง (K)'].map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => hitLane(idx)}
                  className="rounded-xl border-2 border-amber-400 bg-amber-700 hover:bg-amber-600 py-3 font-lanna-ui text-base font-bold text-white active:scale-95"
                >
                  {lbl}
                </button>
              ))}
            </div>

            {!rhythmActive && rhythmRemaining === 14 && (
              <button
                type="button"
                onClick={() => setRhythmActive(true)}
                className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500 py-3.5 font-lanna-ornate text-2xl font-bold text-white"
              >
                🎵 เริ่มบรรเลงดนตรีล้านนา!
              </button>
            )}

            {!rhythmActive && rhythmRemaining === 0 && (
              <button
                type="button"
                onClick={() => {
                  const res = calculateRhythmScore(rhythmHits);
                  onComplete({
                    bahtEarned: res.rewardBaht,
                    rewardItemId: 'trophy_rhythm_star',
                    messageTh: `บรรเลงจบแล้ว! คะแนน ${res.score} (${res.gradeTh}) รับ +฿${res.rewardBaht} และสะล้อทองคำ!`,
                  });
                }}
                className="w-full rounded-2xl bg-amber-500 hover:bg-amber-400 py-3.5 font-lanna-ornate text-2xl font-bold text-stone-950"
              >
                🏆 รับรางวัลนักดนตรีล้านนา!
              </button>
            )}
          </div>
        )}

        {/* 5. Grand Star-Pulling Fair Booth (ซุ้มสอยดาว & จับฉลากรางวัลใหญ่) */}
        {miniGameId === 'temple_fair' && (
          <div data-testid="star-fair-raffle" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/40 bg-stone-950/80 px-4 py-2.5">
              <div className="font-lanna-ui text-sm sm:text-base font-bold text-amber-200">
                🎟️ สิทธิ์ดึงฟรี: <span className="text-emerald-300 tabular-nums">{freeDrawsLeft}</span> ครั้ง
                <span className="ml-2 text-amber-100/80 text-xs sm:text-sm">(ครั้งต่อไป ฿20/ใบ)</span>
              </div>
              <div className="font-lanna-ui text-sm sm:text-base font-bold text-amber-300 tabular-nums">
                กระเป๋า: ฿{progress.baht.toLocaleString()}
              </div>
            </div>

            {/* Latest Won Prize Reveal */}
            {latestPrize && (
              <div className="rounded-2xl border-2 border-amber-300 bg-amber-950/55 p-3.5 flex items-center gap-3.5">
                <div className="w-16 h-16 shrink-0 rounded-xl border border-amber-200 bg-stone-950 flex items-center justify-center p-1">
                  <ItemThumbnail item={CATALOG_BY_ID[latestPrize.itemId]} size="md" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-lanna-ui text-xs font-bold text-amber-200">
                    🎉 ยินดีด้วย! คุณสอยได้รางวัลระดับ{' '}
                    <span className={latestPrize.rarity === 'legendary' ? 'text-amber-300' : latestPrize.rarity === 'rare' ? 'text-sky-300' : 'text-emerald-300'}>
                      {latestPrize.rarity === 'legendary' ? 'ตำนาน!' : latestPrize.rarity === 'rare' ? 'หายาก' : 'ทั่วไป'}
                    </span>
                  </div>
                  <div className="font-lanna-ornate text-xl font-bold text-white leading-snug">
                    {latestPrize.labelTh}
                  </div>
                  <div className="font-lanna-ui text-xs sm:text-sm text-emerald-300 font-bold">
                    เก็บเข้ากระเป๋าแล้ว • โบนัสเงินสด +฿{latestPrize.bonusBaht}!
                  </div>
                </div>
              </div>
            )}

            {/* 9 Hanging Glowing Stars Grid */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((star) => {
                const isPulling = pullingStar === star;
                const canPull = pullingStar === null && (freeDrawsLeft > 0 || progress.baht >= 20);
                return (
                  <button
                    key={star}
                    type="button"
                    disabled={!canPull}
                    onClick={() => {
                      const cost = freeDrawsLeft > 0 ? 0 : 20;
                      setPullingStar(star);
                      lannaAudio.playSfx('chime');
                      window.setTimeout(() => {
                        const prize = drawStarFairPrize();
                        setLatestPrize(prize);
                        setWonPrizes((list) => [prize, ...list]);
                        if (freeDrawsLeft > 0) setFreeDrawsLeft((n) => Math.max(0, n - 1));
                        onAwardRafflePrize?.(prize, cost);
                        setPullingStar(null);
                        lannaAudio.playSfx('chime');
                      }, 550);
                    }}
                    className={`min-h-[68px] rounded-2xl border-2 p-2.5 font-lanna-ornate text-lg sm:text-xl font-bold transition-transform active:scale-95 ${
                      isPulling
                        ? 'animate-siamsie-shake border-amber-200 bg-amber-400 text-stone-950'
                        : canPull
                        ? 'border-amber-400/90 bg-gradient-to-b from-red-900 to-stone-950 hover:from-amber-700 hover:to-red-900 text-amber-200 cursor-pointer'
                        : 'border-stone-700 bg-stone-900 text-stone-500 cursor-not-allowed'
                    }`}
                  >
                    {isPulling ? '✨ กำลังเปิด...' : `⭐ ดาว #${star}`}
                  </button>
                );
              })}
            </div>

            {/* Prize Showcase Shelf Grid */}
            <div className="rounded-2xl border border-amber-500/35 bg-stone-950/75 p-3">
              <div className="font-lanna-ui text-xs sm:text-sm font-bold text-amber-300 mb-2">
                🎁 ของรางวัลทั้งหมดบนชั้นซุ้มสอยดาว ({STAR_FAIR_PRIZES.length} รายการ)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-44 overflow-y-auto lanna-scroll pr-1">
                {STAR_FAIR_PRIZES.map((p) => {
                  const catItem = CATALOG_BY_ID[p.itemId];
                  const rarityCls =
                    p.rarity === 'legendary'
                      ? 'border-amber-300/90 bg-amber-950/45'
                      : p.rarity === 'rare'
                      ? 'border-sky-400/70 bg-sky-950/35'
                      : 'border-stone-700 bg-stone-900/80';
                  return (
                    <div key={p.id} className={`rounded-xl border p-2 flex items-center gap-2 ${rarityCls}`}>
                      <div className="w-9 h-9 shrink-0 rounded-lg bg-stone-950 flex items-center justify-center">
                        <ItemThumbnail item={catItem} size="sm" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-lanna-ui text-[11px] font-bold text-amber-100 leading-tight truncate">
                          {p.labelTh}
                        </div>
                        <div className="font-lanna-ui text-[10px] text-emerald-300 font-semibold">
                          +฿{p.bonusBaht}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Finish Button */}
            <button
              type="button"
              onClick={() => {
                if (wonPrizes.length === 0) {
                  onClose();
                  return;
                }
                const totalBonus = wonPrizes.reduce((acc, item) => acc + item.bonusBaht, 0);
                onComplete({
                  bahtEarned: 0, // Already awarded live per draw via onAwardRafflePrize
                  messageTh: `สอยดาวได้ ${wonPrizes.length} รางวัล รวมโบนัส +฿${totalBonus}! ของทั้งหมดเก็บเข้ากระเป๋าแล้ว`,
                });
              }}
              className="w-full min-h-[50px] rounded-2xl bg-emerald-600 hover:bg-emerald-500 py-3 font-lanna-ornate text-2xl font-bold text-white cursor-pointer"
            >
              {wonPrizes.length > 0 ? `✅ ปิดซุ้มสอยดาว (ได้ ${wonPrizes.length} รางวัล!)` : 'ปิดซุ้มสอยดาว'}
            </button>
          </div>
        )}

        {/* 6. Crack Old Town Safe */}
        {miniGameId === 'crack_safe' && (
          <div className="space-y-4 text-center">
            <p className="font-lanna-body text-xl text-amber-100">
              คำใบ้จากบันทึกโบราณ: "หลักร้อยคือ ๗ • หลักสิบคือ ๕ • หลักหน่วยคือ ๓ (ปีสร้างหอนาฬิกาเวียงเก่า)"
            </p>
            <div className="flex justify-center gap-4">
              {safeDigits.map((d, idx) => (
                <div key={idx} className="rounded-2xl border-2 border-amber-400 bg-stone-950 p-4 w-24">
                  <button
                    type="button"
                    onClick={() => setSafeDigits((arr) => arr.map((v, i) => (i === idx ? (v + 1) % 10 : v)))}
                    className="w-full rounded-lg bg-amber-700 py-1 font-bold text-white"
                  >
                    ▲
                  </button>
                  <div className="my-2 font-lanna-title text-4xl font-bold text-amber-300 tabular-nums">{d}</div>
                  <button
                    type="button"
                    onClick={() => setSafeDigits((arr) => arr.map((v, i) => (i === idx ? (v + 9) % 10 : v)))}
                    className="w-full rounded-lg bg-amber-700 py-1 font-bold text-white"
                  >
                    ▼
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                if (safeDigits[0] === 7 && safeDigits[1] === 5 && safeDigits[2] === 3) {
                  lannaAudio.playSfx('chime');
                  onComplete({
                    bahtEarned: 480,
                    rewardItemId: 'amulet_pillar_charm',
                    messageTh: 'เปิดตู้เซฟโบราณสำเร็จ! พบเครื่องรางเสาเอกล้านนา (+฿480)',
                  });
                } else {
                  lannaAudio.playSfx('pound');
                }
              }}
              className="w-full rounded-2xl bg-amber-500 hover:bg-amber-400 py-3.5 font-lanna-ornate text-2xl font-bold text-stone-950"
            >
              🔓 หมุนกลอนเปิดตู้เซฟ!
            </button>
          </div>
        )}

        {/* 7. Brew Herbs */}
        {miniGameId === 'brew_herbs' && (
          <div className="space-y-4">
            <p className="font-lanna-body text-xl text-amber-100">
              คัดเลือกสมุนไพรดอย 3 ชนิดลงหม้อต้มโอสถ ({herbMix.length}/3)
            </p>
            <div className="grid grid-cols-2 gap-3">
              {['บัวหิมะถ้ำผาคำ', 'ยอดผักเชียงดา', 'ดอกเอื้องผึ้ง', 'ขิงดำดอยหลวง'].map((h) => {
                const picked = herbMix.includes(h);
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => {
                      lannaAudio.playSfx('pickup');
                      if (!picked && herbMix.length < 3) setHerbMix([...herbMix, h]);
                    }}
                    className={`rounded-xl border-2 p-3.5 font-lanna-ui text-lg font-bold ${
                      picked ? 'border-emerald-400 bg-emerald-900/80 text-white' : 'border-amber-600 bg-stone-900 text-amber-100'
                    }`}
                  >
                    {picked ? '✓ ' : '+ '}
                    {h}
                  </button>
                );
              })}
            </div>
            {herbMix.length >= 3 && (
              <button
                type="button"
                onClick={() => {
                  lannaAudio.playSfx('chime');
                  onComplete({
                    bahtEarned: 360,
                    rewardItemId: 'herb_cave_lotus',
                    holdVisual: 'herbs',
                    messageTh: 'ปรุงโอสถสมุนไพรดอยสำเร็จ! ถือตะกร้าสมุนไพรอยู่ในมือ (+฿360)',
                  });
                }}
                className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500 py-3.5 font-lanna-ornate text-2xl font-bold text-white"
              >
                🌿 เคี่ยวโอสถทิพย์เสร็จสมบูรณ์!
              </button>
            )}
          </div>
        )}

        {/* 8. Repair Radio */}
        {miniGameId === 'repair_radio' && (
          <div className="space-y-4 text-center">
            <p className="font-lanna-body text-xl text-amber-100">
              หมุนปุ่มจูนหาคลื่นวิทยุชุมชนล้านนาที่ความถี่ <span className="text-amber-300 font-bold">104.5 MHz</span>
            </p>
            <div className="font-lanna-title text-5xl font-bold text-emerald-300 tabular-nums">{radioFreq.toFixed(1)} MHz</div>
            <input
              type="range"
              min={88}
              max={108}
              step={0.5}
              value={radioFreq}
              onChange={(e) => setRadioFreq(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
            {Math.abs(radioFreq - 104.5) < 0.1 && (
              <button
                type="button"
                onClick={() => {
                  lannaAudio.playSfx('chime');
                  onComplete({
                    bahtEarned: 350,
                    rewardItemId: 'gift_coffee_beans',
                    messageTh: 'กู้คืนคลื่นวิทยุชุมชน 104.5 MHz สำเร็จ! เสียงสะล้อซึงดังก้องทั่วเมือง (+฿350)',
                  });
                }}
                className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500 py-3.5 font-lanna-ornate text-2xl font-bold text-white"
              >
                📻 เชื่อมต่อสัญญาณวิทยุชุมชน!
              </button>
            )}
          </div>
        )}

        {/* 9. Ancient Warrior Sword Duel (วัดยอดดอย) */}
        {miniGameId === 'warrior_duel' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-emerald-400/70 bg-emerald-950/50 p-3">
                <div className="font-lanna-ui text-lg font-bold text-emerald-200">⚔️ {progress.playerName}</div>
                <div className="mt-1.5 h-3 w-full rounded-full bg-stone-900 overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all" style={{ width: `${heroHp}%` }} />
                </div>
                <div className="font-lanna-ui text-xs text-emerald-100 mt-1">พลัง {heroHp}/100</div>
              </div>
              <div className="rounded-2xl border border-rose-400/70 bg-rose-950/50 p-3">
                <div className="font-lanna-ui text-lg font-bold text-rose-200">🛡️ ขุนศึกคำรณ (นักรบโบราณ)</div>
                <div className="mt-1.5 h-3 w-full rounded-full bg-stone-900 overflow-hidden">
                  <div className="h-full bg-rose-500 transition-all" style={{ width: `${warriorHp}%` }} />
                </div>
                <div className="font-lanna-ui text-xs text-rose-100 mt-1">พลัง {warriorHp}/100</div>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-500/60 bg-stone-950 p-4 text-center font-lanna-body text-xl text-amber-100">
              {duelLog}
            </div>

            {warriorHp > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    lannaAudio.playSfx('pound');
                    const dmg = 26;
                    const nextW = Math.max(0, warriorHp - dmg);
                    setWarriorHp(nextW);
                    if (nextW > 0) {
                      setHeroHp((h) => Math.max(20, h - 12));
                      setDuelLog('ปะทะดาบสนั่นยอดดอย! คุณฟันถูกขุนศึก (-26) แต่โดนสวนกลับ (-12)');
                    } else {
                      setDuelLog('ขุนศึกคำรณคำนับยอมรับฝีมือดาบล้านนาของคุณอย่างสง่างาม!');
                    }
                  }}
                  className="rounded-2xl bg-amber-500 hover:bg-amber-400 py-3.5 font-lanna-ornate text-2xl font-bold text-stone-950"
                >
                  ⚔️ ฟันดาบสลี๋!
                </button>
                <button
                  type="button"
                  onClick={() => {
                    lannaAudio.playSfx('chime');
                    setHeroHp((h) => Math.min(100, h + 15));
                    setWarriorHp((w) => Math.max(0, w - 18));
                    setDuelLog('ปัดป้องคมดาบแล้วสวนกลับเฉียบคม! ฟื้นฟู +15 และทำดาเมจ -18');
                  }}
                  className="rounded-2xl border-2 border-emerald-400 bg-emerald-800 hover:bg-emerald-700 py-3.5 font-lanna-ornate text-2xl font-bold text-white"
                >
                  🛡️ ปัดป้อง & สวนกลับ
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  lannaAudio.playSfx('chime');
                  onComplete({
                    bahtEarned: 450,
                    rewardItemId: 'amulet_spirit_sword',
                    holdVisual: 'sword',
                    messageTh: 'เอาชนะนักรบโบราณยอดดอยสำเร็จ! ถือดาบสลี๋กัญไชยในมือ 3D (+฿450)',
                  });
                }}
                className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500 py-4 font-lanna-ornate text-2xl font-bold text-white"
              >
                🏆 รับดาบสลี๋กัญไชยโบราณ & รางวัลนักรบ!
              </button>
            )}
          </div>
        )}

        {/* 10. Night Market Singer Audition */}
        {miniGameId === 'singer_audition' && (
          <div className="space-y-4 text-center">
            <p className="font-lanna-body text-xl text-amber-100">
              ร้องเพลงคำเมืองออดิชั่นบนเวทีถนนคนเดินร่วมกับน้องเอื้อย ({singStage}/3 ท่อน • คะแนน {singScore})
            </p>
            {singStage < 3 ? (
              <div className="space-y-3">
                {/* Real Web Audio API Mic Meter + Graceful Fallback */}
                <div className="rounded-2xl border border-amber-500/45 bg-stone-950/80 p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-lanna-ui text-xs font-bold text-amber-200">
                      🎙️ มิเตอร์วัดเสียงร้องสด {auditionMicActive ? `(${auditionMicLevel}%)` : '(โหมดสำรองพร้อมใช้)'}
                    </span>
                    <button
                      type="button"
                      onClick={() => void toggleAuditionMic()}
                      className={`rounded-lg px-3 py-1 font-lanna-ui text-xs font-bold cursor-pointer ${
                        auditionMicActive ? 'bg-emerald-500 text-stone-950' : 'bg-stone-800 border border-amber-500/60 text-amber-100'
                      }`}
                    >
                      {auditionMicActive ? 'ปิดไมค์วัดเสียง' : 'เปิดไมค์ร้องสด'}
                    </button>
                  </div>
                  <div className="h-3 w-full rounded-full bg-stone-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-pink-500 transition-all duration-75"
                      style={{ width: `${auditionMicActive ? auditionMicLevel : Math.min(100, singStage * 30 + 18)}%` }}
                    />
                  </div>
                  {auditionMicError && (
                    <p className="font-lanna-ui text-[11px] text-amber-300">{auditionMicError}</p>
                  )}
                </div>

                <div className="rounded-2xl border border-pink-400/60 bg-pink-950/35 p-4 font-lanna-ornate text-2xl text-pink-200">
                  {singStage === 0 && '🎶 ท่อนที่ ๑: "ล่องแม่ปิงยามค่ำ... ชมโคมยี่เป็งส่องฟ้า"'}
                  {singStage === 1 && '🎶 ท่อนที่ ๒: "ซึงสะล้อคลอเคลีย... เวียงเหนือแสนม่วนใจ๋"'}
                  {singStage === 2 && '🎶 ท่อนที่ ๓: "เอื้อนลูกคอคำเมือง... ฝากเสียงไว้คู่ล้านนา"'}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      lannaAudio.playRhythmNote(singStage);
                      const micBonus = auditionMicActive && auditionMicLevel >= 25 ? 40 : 0;
                      setSingScore((s) => s + 100 + micBonus);
                      setSingStage((st) => st + 1);
                    }}
                    className="rounded-2xl bg-pink-600 hover:bg-pink-500 py-3.5 font-lanna-ornate text-xl font-bold text-white cursor-pointer"
                  >
                    🎤 ร้องเอื้อนเสียงใสเต็มพลัง!
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      lannaAudio.playRhythmNote((singStage + 1) % 4);
                      setSingScore((s) => s + 80);
                      setSingStage((st) => st + 1);
                    }}
                    className="rounded-2xl border border-amber-400 bg-amber-600 hover:bg-amber-500 py-3.5 font-lanna-ornate text-xl font-bold text-stone-950 cursor-pointer"
                  >
                    🎵 คลอจังหวะพร้อมโบกมือผู้ชม
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  lannaAudio.playSfx('chime');
                  onComplete({
                    bahtEarned: 380,
                    rewardItemId: 'amulet_yipeng_lantern',
                    holdVisual: 'lantern',
                    singerPassed: true,
                    messageTh: `ผ่านการออดิชั่นนักร้องเวียงเหนือ! ผู้ชมปรบมือลั่นถนนคนเดิน (+฿380)`,
                  });
                }}
                className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-500 py-4 font-lanna-ornate text-2xl font-bold text-white"
              >
                🎤 ผ่านออดิชั่นนักร้อง! รับค่าตัว & โคมยี่เป็ง
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
