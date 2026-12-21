import React from 'react';
import { getPassportObjectives, getXpForNextLevel, MAX_LEVEL } from '../game/rules';
import { PlayerProgress } from '../game/types';
import { PASSPORT_LANDMARKS, ZONES } from '../game/worldData';
import { CREATOR_SIGNATURE_SRC, useProcessedSignature } from '../utils/signature';

interface PassportModalProps {
  progress: PlayerProgress;
  onCaptureNow: (landmarkId?: string) => void;
  onClose: () => void;
}

const SCENIC_PHOTO_QUESTS = [
  { id: 'pq_sunrise', labelTh: 'แสงแรกยามรุ่งอรุณ', hintTh: 'ถ่ายภาพช่วงเวลา 05:00 – 07:30 น.', rewardTh: '+฿120 • +65 XP' },
  { id: 'pq_fullmoon_obs', labelTh: 'จันทร์เต็มดวงเหนือหอดูดาว', hintTh: 'ถ่ายภาพที่เมืองเก่า (เวียงเก่า) ช่วงค่ำ 18:30 น.+', rewardTh: '+฿160 • +85 XP' },
  { id: 'pq_after_rain', labelTh: 'ฟ้าใสหลังฝนซา', hintTh: 'ถ่ายภาพทันทีหลังจากฝนเพิ่งหยุดตก', rewardTh: '+฿150 • +80 XP' },
];

export const PassportModal: React.FC<PassportModalProps> = ({
  progress,
  onCaptureNow,
  onClose,
}) => {
  const stamps = progress.passportStamps ?? {};
  const collectedCount = PASSPORT_LANDMARKS.filter((lm) => Boolean(stamps[lm.id])).length;
  const allComplete = collectedCount >= PASSPORT_LANDMARKS.length;
  const photoQuestsDone = new Set(progress.photoQuestsDone ?? []);
  const level = Math.min(MAX_LEVEL, Math.max(1, progress.level ?? 1));
  const nextXp = getXpForNextLevel(level);
  const breakfastStage = progress.homestayBreakfastStage ?? 'none';
  const signature = useProcessedSignature();
  const objectives = getPassportObjectives(progress);
  const doneObjCount = objectives.filter((o) => o.done).length;
  const objPct = Math.round((doneObjCount / Math.max(1, objectives.length)) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(10, 6, 4, 0.88)' }}
    >
      <div
        data-testid="passport-modal"
        className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-2 border-amber-400 shadow-2xl"
        style={{ backgroundColor: 'rgba(26, 15, 9, 0.99)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/40 px-5 py-4">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300">
              🛂 เวียงเหนือ Passport
            </h2>
            <p className="font-lanna-body text-xs sm:text-sm text-amber-100/85">
              สะสมตราประทับ {collectedCount}/{PASSPORT_LANDMARKS.length} จุดสำคัญ • Lv.{level}/{MAX_LEVEL}
              {nextXp > 0 ? ` (${progress.xp ?? 0}/${nextXp} XP)` : ' (ระดับสูงสุด!)'}
              {(progress.prestigeCount ?? 0) > 0 ? ` • 🏅 เกียรติยศ ×${progress.prestigeCount}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-amber-400/60 bg-stone-900 px-3 py-1.5 font-lanna-ui text-sm font-bold text-amber-200 hover:bg-stone-800 cursor-pointer"
          >
            ✕ ปิด
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Objective Tracker Bar */}
          <section
            data-testid="passport-objective-tracker"
            className="rounded-2xl border-2 border-emerald-500/60 bg-stone-950/75 p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-lanna-ornate text-lg font-bold text-emerald-300">
                🎯 เป้าหมายการเดินทาง (ทำอะไรต่อดี?)
              </h3>
              <span className="font-lanna-ui text-xs font-bold text-amber-200 tabular-nums">
                {doneObjCount}/{objectives.length} สำเร็จ ({objPct}%)
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-stone-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-300"
                style={{ width: `${objPct}%` }}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {objectives.map((obj) => (
                <div
                  key={obj.id}
                  className={`rounded-xl border px-3 py-2 flex items-start justify-between gap-2 ${
                    obj.done
                      ? 'border-emerald-500/50 bg-emerald-950/35'
                      : 'border-amber-500/35 bg-stone-900/75'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-lanna-ui text-xs font-bold text-amber-100 flex items-center gap-1.5">
                      <span>{obj.done ? '✅' : '⬜'}</span>
                      <span className="truncate">{obj.labelTh}</span>
                    </div>
                    <p className="font-lanna-body text-[11px] text-amber-100/75 leading-snug mt-0.5">
                      {obj.detailTh}
                    </p>
                  </div>
                  {obj.progressText && (
                    <span className="shrink-0 font-lanna-ui text-[11px] font-bold text-amber-300 tabular-nums">
                      {obj.progressText}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Next Region Teaser when all 7 stamps collected */}
          {allComplete && (
            <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-950/75 p-4 text-center space-y-1">
              <div className="font-lanna-title text-xl font-bold text-emerald-300">
                🎉 สะสมตราประทับครบทั้ง ๗ แห่งแล้ว!
              </div>
              <p className="font-lanna-body text-sm text-emerald-100">
                จดหมายเชิญลับจากดินแดนถัดไปถูกประทับตราเรียบร้อย — เร็วๆ นี้เตรียมพบกับเส้นทางใหม่สู่ &ldquo;ภาคอีสานและขุนเขาแห่งสายโขง&rdquo; โดย Wavedev.studio
              </p>
            </div>
          )}

          {/* 7 Landmark Stamps Grid */}
          <div className="space-y-2.5">
            <h3 className="font-lanna-ui text-base font-bold text-amber-300">
              📍 ตราประทับ ๗ แลนด์มาร์ก (พร้อมภาพถ่ายจริง)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 items-start gap-3">
              {PASSPORT_LANDMARKS.map((lm) => {
                const stamp = stamps[lm.id];
                const isHere = progress.currentZone === lm.zone;
                return (
                  <div
                    key={lm.id}
                    className={`rounded-2xl border p-3 flex flex-col gap-2.5 ${
                      stamp
                        ? 'border-emerald-400/80 bg-emerald-950/40'
                        : isHere
                        ? 'border-amber-400 bg-amber-950/40'
                        : 'border-stone-700 bg-stone-900/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-lanna-ui text-sm font-bold text-amber-100">
                          {stamp ? '✅ ' : '⬜ '}
                          {lm.labelTh}
                        </div>
                        <div className="text-[11px] text-amber-200/75">
                          {ZONES[lm.zone].nameTh} • {lm.hintTh}
                        </div>
                      </div>
                      {stamp && (
                        <span className="shrink-0 rounded-lg bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          ประทับแล้ว
                        </span>
                      )}
                    </div>

                    {stamp?.photoThumb && (
                      <div className="relative overflow-hidden rounded-xl border border-amber-500/40 bg-stone-950">
                        <img
                          src={stamp.photoThumb}
                          alt={lm.labelTh}
                          className="block h-24 w-full object-cover"
                        />
                        <a
                          href={stamp.photoThumb}
                          download={`wiang-nuea-${lm.id}.jpg`}
                          className="absolute bottom-1.5 right-1.5 rounded-lg bg-stone-950/85 border border-amber-400/70 px-2 py-0.5 text-[10px] font-bold text-amber-200 hover:bg-amber-900"
                        >
                          💾 บันทึก
                        </a>
                      </div>
                    )}

                    {isHere && (
                      <button
                        type="button"
                        onClick={() => onCaptureNow(lm.id)}
                        className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 py-1.5 font-lanna-ui text-xs font-bold text-stone-950 cursor-pointer"
                      >
                        📸 ถ่ายภาพเช็กอิน {stamp ? '(อัปเดตภาพ)' : 'ประทับตราที่นี่'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Homestay Morning Breakfast Quest Tracker */}
          <div className="rounded-2xl border border-amber-500/50 bg-stone-900/90 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="font-lanna-ui text-sm font-bold text-amber-200">
                🥐 ภารกิจอาหารเช้าโฮมสเตย์
              </div>
              <span className="rounded-lg bg-amber-950 border border-amber-500/50 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                {breakfastStage === 'delivered'
                  ? '✅ ส่งเรียบร้อย!'
                  : breakfastStage === 'bought'
                  ? 'ซื้อแล้ว — นำกลับโฮมสเตย์'
                  : 'ไปซื้อข้าวเหนียวหมูปิ้งที่กาดเช้า'}
              </span>
            </div>
            <p className="text-xs text-amber-100/80">
              ปั่นจักรยานหน้าโฮมสเตย์ไปตลาดกาดเช้า ซื้อ &ldquo;ข้าวเหนียวหมูปิ้ง&rdquo; หรือวัตถุดิบอาหารเช้า แล้วกลับมาที่โฮมสเตย์เพื่อรับโบนัส!
            </p>
          </div>

          {/* Scenic & Weather Photo Quests */}
          <div className="space-y-2">
            <h3 className="font-lanna-ui text-base font-bold text-amber-300">
              🌤️ ภารกิจถ่ายภาพช่วงเวลา & อากาศ
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {SCENIC_PHOTO_QUESTS.map((pq) => {
                const done = photoQuestsDone.has(pq.id);
                return (
                  <div
                    key={pq.id}
                    className={`rounded-2xl border p-3 ${
                      done ? 'border-emerald-400/70 bg-emerald-950/45' : 'border-amber-500/35 bg-stone-900/85'
                    }`}
                  >
                    <div className="font-lanna-ui text-xs font-bold text-amber-100">
                      {done ? '✅ ' : '📷 '}
                      {pq.labelTh}
                    </div>
                    <p className="mt-1 text-[11px] text-amber-100/75">{pq.hintTh}</p>
                    <div className="mt-1.5 text-[10px] font-bold text-emerald-300">{pq.rewardTh}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Official Creator / Issuer Sign-Off Box (always displayed on Passport) */}
          <div className="rounded-2xl border-2 border-amber-500/70 bg-amber-50 px-4 py-3 sm:px-5 sm:py-3.5 text-stone-900 shadow-inner">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-[10px] font-bold uppercase tracking-widest text-amber-900/70">
                  Official Creator &amp; Issuer • ออกโดยผู้สร้างสรรค์
                </div>
                <div className="font-lanna-title text-lg font-bold text-stone-900 leading-tight">
                  เวียงเหนือ • Wavedev.studio
                </div>
                <div className="text-[11px] text-stone-600">
                  สมุดแสตมป์ประจำดินแดนล้านนา • ประทับตราแล้ว {collectedCount}/{PASSPORT_LANDMARKS.length} จุด
                </div>
              </div>
              <div className="flex flex-col items-start sm:items-end shrink-0">
                <div className="border-b border-dashed border-amber-800/45 pb-1 px-1">
                  <img
                    src={signature?.colorDataUrl ?? CREATOR_SIGNATURE_SRC}
                    alt="ลายเซ็นผู้สร้างสรรค์ Wavedev.studio"
                    className="h-14 sm:h-16 w-auto max-w-[230px] object-contain mix-blend-multiply select-none pointer-events-none"
                    draggable={false}
                  />
                </div>
                <span className="mt-1 text-[10px] font-semibold text-amber-900/75">
                  ลายเซ็นผู้พัฒนา (Official Signature)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
