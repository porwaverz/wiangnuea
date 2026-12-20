import React, { useEffect, useState } from 'react';
import { CATALOG_BY_ID } from '../game/catalog';
import { UI_LOCALE } from '../game/localization';
import { getCareerDisplayLabel, getMissingQuestActivities, getMissingQuestItems, getMoodMetaTh } from '../game/rules';
import { MiniGameId, NpcDef, PlayerProgress, StallDef } from '../game/types';
import { CAREERS, QUESTS } from '../game/worldData';
import { ItemThumbnail } from './ItemThumbnail';

interface NpcDialogueModalProps {
  npc: NpcDef | null;
  stall: StallDef | null;
  progress: PlayerProgress;
  onBuyItem: (itemId: string) => void;
  onGiveGift: (npcId: string, itemId: string, favCat: string) => void;
  onProvokeNpc: (npcId: string, reason: 'rude' | 'lie') => void;
  onApologizeNpc: (npcId: string) => void;
  onCompleteQuest: (questId: string) => void;
  onSelectCareerViaRecruiter: (careerId: string) => void;
  onUnlockCaveHerb: () => void;
  onPassLaplaeTruth: () => void;
  onLaunchMiniGame: (miniGameId: MiniGameId) => void;
  onOpenDealership?: () => void;
  onClose: () => void;
}

export const NpcDialogueModal: React.FC<NpcDialogueModalProps> = ({
  npc,
  stall,
  progress,
  onBuyItem,
  onGiveGift,
  onProvokeNpc,
  onApologizeNpc,
  onCompleteQuest,
  onSelectCareerViaRecruiter,
  onUnlockCaveHerb,
  onPassLaplaeTruth,
  onLaunchMiniGame,
  onOpenDealership,
  onClose,
}) => {
  const [honestyChoice, setHonestyChoice] = useState<'none' | 'truth' | 'lie'>('none');
  const [replyKm, setReplyKm] = useState<string | null>(null);

  useEffect(() => {
    setHonestyChoice('none');
    setReplyKm(null);
  }, [npc?.id, stall?.id]);

  if (!npc && !stall) return null;

  const quest = npc?.questId ? QUESTS.find((q) => q.id === npc.questId) : null;
  const questDone = quest ? progress.completedQuests.includes(quest.id) : false;
  const missingQuestItems = quest && !questDone ? getMissingQuestItems(progress, quest) : [];
  const missingActivities = quest && !questDone ? getMissingQuestActivities(progress, quest) : [];
  const laplaeTruthPassed =
    honestyChoice === 'truth' || (progress.completedActivities ?? []).includes('laplae_truth');
  const npcMood = npc ? (progress.npcMoods?.[npc.id] ?? 'normal') : 'normal';
  const moodMeta = getMoodMetaTh(npcMood);
  const isAngry = npcMood === 'angry';
  const careerDisplay = getCareerDisplayLabel(progress.activeCareerId);

  const giftableItems = Object.entries(progress.inventory)
    .filter(([, qty]) => qty > 0)
    .map(([id]) => CATALOG_BY_ID[id])
    .filter((i) => Boolean(i) && ((i.affinityBonus ?? 0) > 0 || i.category === 'ingredient'))
    .slice(0, 8);

  const t = UI_LOCALE.npcDialogue;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-3 sm:p-4" style={{ backgroundColor: 'rgba(10, 6, 4, 0.88)' }}>
      <div
        className="w-full max-w-3xl max-h-[88vh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-amber-400 p-5 sm:p-6 md:p-8 shadow-2xl"
        style={{ backgroundColor: 'rgba(26, 15, 9, 0.99)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-amber-500/40 pb-4 mb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-lanna-title text-2xl sm:text-3xl md:text-4xl font-bold text-amber-300">
                {npc ? npc.nameTh : stall?.nameTh}
              </h2>
              {npc && (
                <span className={`rounded-xl border px-3 py-1 font-lanna-ui text-sm sm:text-base font-bold ${moodMeta.badgeClass}`}>
                  {t.moodPrefix} {moodMeta.emoji} {moodMeta.labelTh}
                </span>
              )}
            </div>
            <div className="font-lanna-ui text-base sm:text-lg text-amber-200/90 mt-1">
              {npc
                ? `${npc.titleTh} • ${t.affinityLabel}: ${progress.npcAffinity[npc.id] ?? 0} แต้ม`
                : `${t.ownerLabel}: ${stall?.ownerTh} • ${t.yourMoneyLabel}: ฿${Math.round(progress.baht).toLocaleString()}`}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="self-start sm:self-auto shrink-0 rounded-xl border border-amber-400 bg-stone-900 px-4 py-1.5 font-lanna-ui text-lg font-bold text-amber-100"
          >
            {UI_LOCALE.common.close}
          </button>
        </div>

        {/* Dialogue Bubble */}
        <div
          className={`rounded-2xl border p-5 mb-4 ${
            isAngry ? 'border-rose-500/80 bg-rose-950/50' : 'border-amber-500/50 bg-stone-900/90'
          }`}
        >
          <p className="font-lanna-body text-xl md:text-2xl text-amber-50">
            “
            {replyKm
              ? replyKm
              : npc
                ? isAngry
                  ? 'เฮอะ! ข้ายังบ่ใคร่จะอู้กับเจ้าตอนนี้นะ มาพูดจาไม่เข้าหูหรือทำตัวบ่เหมาะควร ถ้าอยากดีกันก็มาขอโทษดีๆ เสียก่อน!'
                  : npc.greetingKm
                : stall?.greetingKm}
            ”
          </p>
        </div>

        {/* Social Emotion Actions */}
        {npc && (
          <div className="flex flex-wrap gap-2.5 mb-5">
            {isAngry ? (
              <button
                type="button"
                onClick={() => {
                  onApologizeNpc(npc.id);
                  setReplyKm('เอ้อ... บ่เป็นหยังเน้อเจ้า คนเฮาอู้กั๋นได้ ขอโทษแล้วก็ดีต่อกั๋นเหมือนเดิมเน้อ!');
                }}
                className="rounded-xl border-2 border-emerald-300 bg-emerald-700 hover:bg-emerald-600 px-4 py-2 font-lanna-ui text-lg font-bold text-white shadow-lg"
              >
                {t.apologizeBtn}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onApologizeNpc(npc.id);
                    setReplyKm('ยินดีนักๆ เน้อเจ้า อู้จาดีมีสัมมาคารวะแบบนี้น่าฮักขนาด ขอหื้ออยู่ดีมีแฮงเน้อ!');
                  }}
                  className="rounded-xl border border-emerald-500/70 bg-emerald-950 hover:bg-emerald-800 px-4 py-2 font-lanna-ui text-base font-bold text-emerald-100"
                >
                  {t.politeGreetBtn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onProvokeNpc(npc.id, 'rude');
                    setReplyKm('เอ๊ะ! มาอู้จาข่มเหงกั๋นแบบนี้นี่บ่ม่วนใจเลยหนา! ข้าบ่อยากคุยด้วยแล้ว!');
                  }}
                  className="rounded-xl border border-rose-500/70 bg-rose-950 hover:bg-rose-800 px-4 py-2 font-lanna-ui text-base font-bold text-rose-100"
                >
                  {t.rudeRemarkBtn}
                </button>
              </>
            )}
          </div>
        )}

        {/* Stall Merchandise */}
        {stall && (
          <div className="space-y-3">
            <h3 className="font-lanna-ornate text-2xl font-bold text-amber-300">
              {stall.merchandiseKind === 'convenience' ? '🏪 สินค้าร้านสะดวกซื้อ ๒๔ ชม.' : t.stallGoodsHeading}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {stall.itemIds.map((id) => {
                const item = CATALOG_BY_ID[id];
                if (!item) return null;
                return (
                  <div key={id} className="rounded-2xl border-2 border-amber-600/50 bg-stone-900 p-3.5 flex flex-col justify-between gap-2.5">
                    <div className="flex items-start gap-3">
                      <ItemThumbnail item={item} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-lanna-ui text-lg sm:text-xl font-bold text-amber-200 leading-snug">{item.nameTh}</div>
                          <span className="shrink-0 rounded-lg bg-amber-950 border border-amber-500/50 px-2 py-0.5 font-lanna-ui text-base font-bold text-amber-300 tabular-nums">
                            ฿{item.price}
                          </span>
                        </div>
                        <div className="font-lanna-body text-sm sm:text-base text-amber-100/85 mt-0.5 leading-snug">
                          {item.descriptionTh}
                        </div>
                        {item.energyRestore && (
                          <div className="font-lanna-ui text-xs text-emerald-300 mt-1">
                            ⚡ ฟื้นฟูพลัง +{item.energyRestore}
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onBuyItem(item.id)}
                      className="rounded-xl bg-amber-500 hover:bg-amber-400 py-2 font-lanna-ui text-lg font-bold text-stone-950"
                    >
                      {t.buyNowPrefix} (฿{item.price})
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recruiter Career Switching Panel */}
        {npc?.isRecruiter && !isAngry && (
          <div className="rounded-2xl border-2 border-amber-400/80 bg-stone-900/95 p-4 mb-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-lanna-ornate text-2xl font-bold text-amber-300">💼 สำนักงานจัดหางานล้านนา</h3>
              <span className="rounded-lg bg-emerald-950 border border-emerald-400/60 px-3 py-1 font-lanna-ui text-sm font-bold text-emerald-200">
                ตอนนี้: {careerDisplay.labelTh}
              </span>
            </div>
            <p className="font-lanna-body text-base text-amber-100/90">
              เลือกสมัครงานใหม่หรือลาออกเป็นว่างงานได้ที่นี่ทันที (เรียงค่าแรงจากน้อยไปมาก)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto lanna-scroll pr-1">
              <button
                type="button"
                onClick={() => {
                  onSelectCareerViaRecruiter('unemployed');
                  setReplyKm('ได้เลยเจ้า! แจ้งพักงานเป็น "ว่างงาน" ให้แล้ว อยากกลับมาสมัครงานเมื่อไหร่ก็แวะมาหาเน้อ!');
                }}
                className={`rounded-xl border-2 p-2.5 text-left flex items-center justify-between gap-2 ${
                  progress.activeCareerId === 'unemployed'
                    ? 'border-emerald-400 bg-emerald-950/80 text-white'
                    : 'border-amber-700/60 bg-stone-950 text-amber-100 hover:border-amber-400'
                }`}
              >
                <span className="font-lanna-ui text-sm sm:text-base font-bold">🆓 ว่างงาน (อิสระ)</span>
                <span className="font-lanna-ui text-xs text-amber-300">฿0/งาน</span>
              </button>
              {CAREERS.map((c) => {
                const active = progress.activeCareerId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onSelectCareerViaRecruiter(c.id);
                      setReplyKm(`ยินดีด้วยเจ้า! บรรจุเป็น "${c.nameTh}" ค่าตอบแทน ฿${c.basePay}/งาน เรียบร้อยแล้ว!`);
                    }}
                    className={`rounded-xl border-2 p-2.5 text-left flex items-center justify-between gap-2 ${
                      active
                        ? 'border-emerald-400 bg-emerald-950/80 text-white'
                        : 'border-amber-700/60 bg-stone-950 text-amber-100 hover:border-amber-400'
                    }`}
                  >
                    <span className="font-lanna-ui text-sm sm:text-base font-bold truncate">
                      {c.badgeIcon} {c.nameTh}
                    </span>
                    <span className="shrink-0 font-lanna-ui text-xs sm:text-sm font-bold text-amber-300 tabular-nums">
                      ฿{c.basePay}/งาน
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Mountain Guide 1-trip Cave Herb Unlock */}
        {npc?.id === 'npc_mountain_guide' && !progress.caveHerbUnlocked && !isAngry && (
          <div className="rounded-2xl border-2 border-emerald-400/80 bg-emerald-950/45 p-4 mb-5 space-y-2">
            <div className="font-lanna-ornate text-2xl font-bold text-emerald-200">
              🗝️ เปิดทางเข้าถ้ำผาคำ (เก็บบัวหิมะรอบเดียวจบ)
            </div>
            <p className="font-lanna-body text-base text-emerald-100/90">
              คุยกับพี่คำปันเพื่อรับคบไฟนำทาง แล้วเดินเข้าถ้ำด้านซ้ายเพื่อเก็บ "บัวหิมะถ้ำผาคำ" ในรอบเดียว ไม่ต้องรดน้ำ!
            </p>
            <button
              type="button"
              onClick={() => {
                onUnlockCaveHerb();
                setReplyKm('จัดหื้อแล้วเน้อ! เปิดทางเข้า "ถ้ำผาคำ" ด้านซ้ายบนดอยให้แล้ว เดินเข้าไปเก็บบัวหิมะมาส่งข้าได้เลย!');
              }}
              className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 font-lanna-ui text-lg font-bold text-stone-950"
            >
              ✓ คุยเปิดทางเข้าถ้ำผาคำเดี๋ยวนี้!
            </button>
          </div>
        )}

        {/* Dealership Owner NPC direct showroom button */}
        {npc?.id === 'npc_car_dealer' && !isAngry && onOpenDealership && (
          <div className="rounded-2xl border-2 border-sky-400/80 bg-sky-950/45 p-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-lanna-ornate text-2xl font-bold text-sky-200">
                🚗 โชว์รูมรถเวียงเหนือ (5 รุ่น)
              </div>
              <p className="font-lanna-body text-base text-sky-100/90">
                เปิดดูรถยนต์และมอเตอร์ไซค์เวฟ 100 ตามระดับเลเวลของคุณ (Lv.{progress.level ?? 1})
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenDealership}
              className="shrink-0 rounded-xl bg-amber-500 hover:bg-amber-400 px-5 py-2.5 font-lanna-ui text-lg font-bold text-stone-950"
            >
              🚗 เปิดดูโชว์รูมรถ
            </button>
          </div>
        )}

        {/* NPC Quest & Laplae Honesty Check & MiniGame & Gifting */}
        {npc && (
          <div className="space-y-5">
            {npc.id === 'npc_hill_shaman' && !questDone && (
              <div className="rounded-2xl border border-amber-400 bg-amber-950/40 p-4 space-y-3">
                <div className="font-lanna-ornate text-2xl font-bold text-amber-200">
                  บททดสอบความลับเมืองลับแล: "เจ้ามาเยือนดอยศักดิ์สิทธิ์ด้วยใจบริสุทธิ์หรือหวังเพียงทรัพย์สิน?"
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setHonestyChoice('truth');
                      onPassLaplaeTruth();
                    }}
                    className="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 font-lanna-ui text-lg font-bold text-white"
                  >
                    ตอบความจริง: ข้ามาศึกษาวิถีล้านนาและช่วยชาวบ้าน
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHonestyChoice('lie');
                      onProvokeNpc(npc.id, 'lie');
                    }}
                    className="rounded-xl bg-rose-800 hover:bg-rose-700 px-4 py-2 font-lanna-ui text-lg font-bold text-white"
                  >
                    พูดโกหก: ข้าเป็นเจ้าเมืองมาตรวจราชการ
                  </button>
                </div>
                {honestyChoice === 'lie' && (
                  <div className="font-lanna-ui text-lg text-rose-300">
                    ❌ หมอกเมืองลับแลหนาทึบขึ้น! พ่อหมอโกรธคำโป้ปดมดเท็จ กดขอโทษแล้วตอบความจริงอีกครั้ง
                  </div>
                )}
                {laplaeTruthPassed && (
                  <div className="font-lanna-ui text-lg text-emerald-300">
                    ✅ ถูกต้อง! พ่อหมอเล่าซางยิ้มรับสัจจะของเจ้า สามารถส่งภารกิจเมืองลับแลได้ทันที!
                  </div>
                )}
              </div>
            )}

            {quest && (
              <div className="rounded-2xl border-2 border-amber-500/70 bg-stone-900/90 p-4 space-y-2">
                <div className="font-lanna-ornate text-2xl font-bold text-amber-300">
                  {t.questHeading}: {quest.titleTh} {questDone ? t.questDoneSuffix : ''}
                </div>
                <p className="font-lanna-body text-lg text-amber-100/90">{quest.descriptionTh}</p>
                {missingActivities.length > 0 && (
                  <div className="rounded-xl border border-amber-500/60 bg-amber-950/60 p-3 font-lanna-ui text-base text-amber-200">
                    📜 ต้องทำกิจกรรม/ภารกิจให้สำเร็จก่อนรับรางวัล:
                    <ul className="list-disc pl-5 mt-1 space-y-0.5 text-sm">
                      {missingActivities.map((act) => (
                        <li key={act.id}>{act.labelTh}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {missingQuestItems.length > 0 && (
                  <div className="rounded-xl border border-rose-500/60 bg-rose-950/60 p-3 font-lanna-ui text-base text-rose-200">
                    🛒 ยังขาดไอเทมสำคัญสำหรับส่งเควสต์:
                    <ul className="list-disc pl-5 mt-1 space-y-0.5 text-sm">
                      {missingQuestItems.map((id) => (
                        <li key={id}>{CATALOG_BY_ID[id]?.nameTh ?? id}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {isAngry && !questDone && (
                  <div className="font-lanna-ui text-base font-bold text-rose-300">
                    ⚠️ {t.angryBlockedQuest}
                  </div>
                )}
                {!questDone && (
                  <button
                    type="button"
                    disabled={
                      isAngry ||
                      missingActivities.length > 0 ||
                      missingQuestItems.length > 0 ||
                      (npc.id === 'npc_hill_shaman' && !laplaeTruthPassed)
                    }
                    onClick={() => {
                      onCompleteQuest(quest.id);
                      setReplyKm(`สาธุๆ ขอบใจ๋หลายๆ เน้อเจ้า! ภารกิจ "${quest.titleTh}" เสร็จสมบูรณ์งามแต้ๆ เอาค่าตอบแทนไปเลย ฿${quest.rewardBaht}!`);
                    }}
                    className="mt-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 px-5 py-2.5 font-lanna-ui text-lg font-bold text-white"
                  >
                    {t.submitQuestBtn} (+฿{quest.rewardBaht})
                  </button>
                )}
              </div>
            )}

            {npc.miniGameTrigger && (
              <button
                type="button"
                disabled={isAngry}
                onClick={() => onLaunchMiniGame(npc.miniGameTrigger!)}
                className="w-full rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 py-3 font-lanna-ornate text-2xl font-bold text-stone-950"
              >
                {t.launchMiniGamePrefix} {npc.nameTh}
              </button>
            )}

            {/* Gifting */}
            <div>
              <h3 className="font-lanna-ornate text-2xl font-bold text-amber-300 mb-2">{t.giftingHeading}</h3>
              {giftableItems.length === 0 ? (
                <div className="font-lanna-body text-base text-stone-400">{t.noGiftsText}</div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {giftableItems.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        onGiveGift(npc.id, g.id, npc.favoriteCategory);
                        if (g.id === 'ing_kapi' && npc.favoriteCategory !== 'food') {
                          setReplyKm(`อุ๊ย! เอากะปิมาหื้อข้างั้นกา?! กลิ่นแรงขนาด บ่ใช่ของโปรดข้าเลยเน้อ!`);
                        } else if (g.category === npc.favoriteCategory) {
                          setReplyKm(`โอ้โห! "${g.nameTh}" นี่ของมักของข้าเลยเจ้า! ขอบใจ๋หลายๆ ขอหื้อเฮงๆ ร่ำรวยเน้อ!`);
                        } else {
                          setReplyKm(`ขอบใจ๋เน้อเจ้า สำหรับ "${g.nameTh}" น้ำใจ๋ของเจ้าคนล้านนาจ๋ำไว้เสมอ!`);
                        }
                      }}
                      className="rounded-xl border border-amber-500/60 bg-stone-900 hover:bg-amber-800 px-3.5 py-2 font-lanna-ui text-base font-bold text-amber-100"
                    >
                      {t.givePrefix} {g.nameTh}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
