import React, { useState } from 'react';
import { LANNA_ZONE_ART } from '../game/artwork';
import { CATALOG_BY_ID } from '../game/catalog';
import { UI_LOCALE } from '../game/localization';
import {
  getActiveCareerQuests,
  getCareerDisplayLabel,
  getMissingQuestActivities,
  getMissingQuestItems,
} from '../game/rules';
import { MiniGameId, PlayerProgress } from '../game/types';
import { CAREERS, LORE_ENTRIES, QUESTS, ZONES } from '../game/worldData';

interface CareerQuestModalProps {
  progress: PlayerProgress;
  onLaunchMiniGame: (miniGameId: MiniGameId) => void;
  onCompleteSeasonalQuest: (questId: string) => void;
  onTrackQuest: (questId: string) => void;
  onClose: () => void;
}

export const CareerQuestModal: React.FC<CareerQuestModalProps> = ({
  progress,
  onLaunchMiniGame,
  onCompleteSeasonalQuest,
  onTrackQuest,
  onClose,
}) => {
  const [tab, setTab] = useState<'careers' | 'quests' | 'lore'>('quests');
  const [showAllQuests, setShowAllQuests] = useState(false);
  const t = UI_LOCALE.career;
  const careerDisplay = getCareerDisplayLabel(progress.activeCareerId);
  const boundQuestData = getActiveCareerQuests(progress);
  const boundQuests = boundQuestData.careerQuests;
  const visibleQuests = showAllQuests ? QUESTS : boundQuests;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4" style={{ backgroundColor: 'rgba(10, 6, 4, 0.90)' }}>
      <div
        className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-3xl border-2 border-amber-400 p-5 sm:p-6 md:p-8 shadow-2xl"
        style={{ backgroundColor: 'rgba(26, 15, 9, 0.99)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/40 pb-4 mb-4">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl md:text-4xl font-bold text-amber-300">
              {t.title}
            </h2>
            <p className="font-lanna-body text-base sm:text-lg text-amber-100/90">
              {t.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="self-start sm:self-auto shrink-0 rounded-xl border-2 border-amber-400 bg-stone-900 hover:bg-amber-800 px-5 py-2 font-lanna-ui text-lg sm:text-xl font-bold text-amber-100"
          >
            {UI_LOCALE.common.close}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-5">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setTab('careers')}
              className={`rounded-xl border-2 px-4 sm:px-5 py-2 font-lanna-ui text-lg sm:text-xl font-bold ${
                tab === 'careers' ? 'border-amber-300 bg-amber-600 text-stone-950' : 'border-amber-700 bg-stone-900 text-amber-100'
              }`}
            >
              {t.tabCareers}
            </button>
            <button
              type="button"
              onClick={() => setTab('quests')}
              className={`rounded-xl border-2 px-4 sm:px-5 py-2 font-lanna-ui text-lg sm:text-xl font-bold ${
                tab === 'quests' ? 'border-amber-300 bg-amber-600 text-stone-950' : 'border-amber-700 bg-stone-900 text-amber-100'
              }`}
            >
              {t.tabQuests} ({progress.completedQuests.length}/{QUESTS.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('lore')}
              className={`rounded-xl border-2 px-4 sm:px-5 py-2 font-lanna-ui text-lg sm:text-xl font-bold ${
                tab === 'lore' ? 'border-amber-300 bg-amber-600 text-stone-950' : 'border-amber-700 bg-stone-900 text-amber-100'
              }`}
            >
              {t.tabLore} ({progress.unlockedLore.length}/{LORE_ENTRIES.length})
            </button>
          </div>
          <div className="rounded-xl border border-emerald-400/70 bg-emerald-950/60 px-3.5 py-1.5 font-lanna-ui text-base font-bold text-emerald-200">
            สถานะปัจจุบัน: {careerDisplay.labelTh}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto lanna-scroll pr-1">
          {tab === 'careers' && (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-amber-500/60 bg-amber-950/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-lanna-ornate text-2xl font-bold text-amber-200">
                    🔒 อาชีพถูกล็อกหลังเริ่มเกม — {careerDisplay.labelTh}
                  </div>
                  <p className="font-lanna-body text-base text-amber-100/90">
                    ต้องการเปลี่ยนอาชีพหรือสมัครงานใหม่? เดินไปพูดคุยกับ <strong>นายหน้าจัดหางานล้านนา</strong> ที่หมู่บ้านล้านนา หรือย่านตึกแถวเก่าได้เลย!
                  </p>
                </div>
                {careerDisplay.career && (
                  <button
                    type="button"
                    onClick={() => onLaunchMiniGame(careerDisplay.career!.miniGameId)}
                    className="shrink-0 rounded-xl bg-amber-500 hover:bg-amber-400 px-5 py-2.5 font-lanna-ui text-lg font-bold text-stone-950"
                  >
                    {t.workNowBtn}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {CAREERS.map((c) => {
                  const isActive = progress.activeCareerId === c.id;
                  return (
                    <div
                      key={c.id}
                      className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                        isActive ? 'border-emerald-400 bg-emerald-950/45' : 'border-amber-600/40 bg-stone-900/80 opacity-85'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-lanna-ornate text-2xl font-bold text-amber-300">
                            {c.badgeIcon} {c.nameTh}
                          </h3>
                          <span className="rounded-lg bg-amber-700/70 px-3 py-0.5 font-lanna-ui text-base font-bold text-amber-100 tabular-nums">
                            ฿{c.basePay}+ / งาน
                          </span>
                        </div>
                        <p className="font-lanna-body text-base text-amber-100/90 mt-1">{c.roleDescTh}</p>
                        <div className="font-lanna-ui text-sm text-amber-300/90 mt-1">
                          พื้นที่เด่น: {ZONES[c.zoneHint].nameTh}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {isActive ? (
                          <button
                            type="button"
                            onClick={() => onLaunchMiniGame(c.miniGameId)}
                            className="flex-1 rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2 font-lanna-ui text-lg font-bold text-stone-950"
                          >
                            {t.workNowBtn}
                          </button>
                        ) : (
                          <div className="flex-1 rounded-xl border border-amber-700/50 bg-stone-950/80 px-4 py-2 text-center font-lanna-ui text-sm sm:text-base font-semibold text-amber-200/80">
                            🔒 {t.applyCareerBtn}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'quests' && (
            <div className="space-y-3.5">
              {/* Check-in Career Binding Summary & Discovery Counters */}
              <div className="rounded-2xl border border-amber-400/50 bg-stone-950/80 p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="font-lanna-ui text-xs sm:text-sm font-bold text-amber-200">
                    🎯 ภารกิจประจำอาชีพที่เช็กอิน: {careerDisplay.labelTh} ({boundQuests.length} ภารกิจ)
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px] font-lanna-ui">
                    <span className="rounded-md bg-emerald-950/80 border border-emerald-500/45 px-2 py-0.5 text-emerald-200">
                      🧳 ของหายโฮมสเตย์: {(progress.foundHomestayItems ?? []).length}/3 ชิ้น
                    </span>
                    <span className="rounded-md bg-indigo-950/80 border border-indigo-400/45 px-2 py-0.5 text-indigo-200">
                      📜 เบาะแสปริศนาดอย: {(progress.mysteryCluesFound ?? []).length}/3 จุด
                    </span>
                    <span className="rounded-md bg-pink-950/80 border border-pink-400/45 px-2 py-0.5 text-pink-200">
                      🌸 ดอกไม้ที่เก็บได้: {Object.values(progress.pickedFlowers ?? {}).reduce((s, n) => s + n, 0)} ดอก
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllQuests((v) => !v)}
                  className="shrink-0 rounded-xl border border-amber-500/55 bg-stone-900 hover:bg-stone-800 px-3 py-1.5 font-lanna-ui text-xs font-bold text-amber-200 cursor-pointer"
                >
                  {showAllQuests ? 'แสดงเฉพาะภารกิจอาชีพฉัน' : `ดูภารกิจทั้งหมด (${QUESTS.length})`}
                </button>
              </div>

              {visibleQuests.map((q) => {
                const done = progress.completedQuests.includes(q.id);
                const missingIds = !done ? getMissingQuestItems(progress, q) : [];
                const missingActs = !done ? getMissingQuestActivities(progress, q) : [];
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border-2 p-5 ${
                      done ? 'border-emerald-500/70 bg-emerald-950/35' : 'border-amber-600/60 bg-stone-900/90'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-lanna-ornate text-2xl font-bold text-amber-300">
                        {done ? '✅ ' : '🕯️ '}
                        {q.titleTh}
                      </h3>
                      <div className="flex items-center gap-2">
                        {done && (
                          <span className="rounded-lg bg-emerald-500 px-2.5 py-0.5 font-lanna-ui text-xs font-bold text-stone-950">
                            สำเร็จ
                          </span>
                        )}
                        <span className="rounded-lg bg-amber-800/80 px-3 py-1 font-lanna-ui text-base font-bold text-amber-100">
                          รางวัล ฿{q.rewardBaht}
                        </span>
                      </div>
                    </div>
                    <p className="font-lanna-body text-lg text-amber-100/90 mt-1">{q.descriptionTh}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {q.stepsTh.map((st, idx) => (
                        <span key={idx} className="rounded-lg bg-stone-800 px-3 py-1 font-lanna-ui text-base text-amber-200">
                          {idx + 1}. {st}
                        </span>
                      ))}
                    </div>
                    {!done && missingActs.length > 0 && (
                      <div className="mt-2.5 rounded-xl border border-amber-500/60 bg-amber-950/50 px-3 py-1.5 font-lanna-ui text-sm text-amber-200">
                        📜 ต้องทำกิจกรรมให้เสร็จก่อน: {missingActs.map((a) => a.labelTh).join(' • ')}
                      </div>
                    )}
                    {!done && missingIds.length > 0 && (
                      <div className="mt-2.5 rounded-xl border border-rose-500/60 bg-rose-950/50 px-3 py-1.5 font-lanna-ui text-sm text-rose-200">
                        🛒 ยังขาดไอเทมจำเป็น: {missingIds.map((id) => CATALOG_BY_ID[id]?.nameTh ?? id).join(' • ')}
                      </div>
                    )}
                    {!done && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onTrackQuest(q.id)}
                          className={`rounded-xl px-4 py-2 font-lanna-ui text-base font-bold ${
                            progress.trackedQuestId === q.id
                              ? 'border-2 border-amber-300 bg-amber-600 text-stone-950'
                              : 'border border-amber-500/70 bg-stone-800 hover:bg-stone-700 text-amber-200'
                          }`}
                        >
                          {progress.trackedQuestId === q.id ? '📍 กำลังนำทางเควสต์นี้' : '🧭 ตั้งเป็นจุดนำทาง'}
                        </button>
                        {q.zone === 'seasonal' && (
                          <button
                            type="button"
                            disabled={missingIds.length > 0 || missingActs.length > 0}
                            onClick={() => onCompleteSeasonalQuest(q.id)}
                            className="rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 px-4 py-2 font-lanna-ui text-base sm:text-lg font-bold text-white"
                          >
                            {t.seasonalQuestBtn}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'lore' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {LORE_ENTRIES.map((entry) => {
                const unlocked = progress.unlockedLore.includes(entry.id);
                return (
                  <div
                    key={entry.id}
                    className={`rounded-2xl border-2 p-5 ${
                      unlocked ? 'border-amber-400 bg-stone-900/95' : 'border-stone-700 bg-stone-950/70 opacity-75'
                    }`}
                  >
                    {unlocked && (
                      <div className="mb-3 h-28 w-full overflow-hidden rounded-xl border border-amber-500/40 bg-gradient-to-br from-amber-950 to-stone-900">
                        <img
                          src={LANNA_ZONE_ART[entry.zone]}
                          alt={entry.titleTh}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-center"
                        />
                      </div>
                    )}
                    <h3 className="font-lanna-ornate text-2xl font-bold text-amber-300 leading-relaxed pt-1">
                      {unlocked ? `📖 ${entry.titleTh}` : t.lockedLoreTitle}
                    </h3>
                    <p className="font-lanna-body text-lg text-amber-100/90 mt-2">
                      {unlocked ? entry.storyTh : t.lockedLoreDesc}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
