import React, { useState } from 'react';
import { CATALOG_ITEMS } from '../game/catalog';
import { UI_LOCALE } from '../game/localization';
import { getCareerDisplayLabel, getCuratedHairstyles, updateWardrobePiece } from '../game/rules';
import { OriginId, WardrobeSelection } from '../game/types';
import { CAREERS, ORIGINS } from '../game/worldData';
import { ItemThumbnail } from './ItemThumbnail';

interface CharacterCreatorScreenProps {
  playerName: string;
  dogName: string;
  selectedOrigin: OriginId;
  activeCareerId: string;
  wardrobe: WardrobeSelection;
  onChangeName: (name: string) => void;
  onChangeDogName: (name: string) => void;
  onSelectOrigin: (origin: OriginId) => void;
  onSelectCareer: (careerId: string) => void;
  onUpdateWardrobe: (next: WardrobeSelection) => void;
  onBackToCover: () => void;
  onOpenMultiplayer: () => void;
  onEnterWorld: () => void;
}

const COLOR_SWATCHES = ['#241914', '#6f4e37', '#233c63', '#b83b3b', '#8b1e24', '#d97706', '#166534', '#f472b6', '#f59e0b', '#f8fafc'];
const SKIN_SWATCHES = ['#fbdcc4', '#f5d0b5', '#eec39a', '#d9a477', '#a6734d'];
const ORIGIN_ICONS: Record<OriginId, string> = {
  southern_thai: '🇹🇭',
  china: '🇨🇳',
  singapore: '🇸🇬',
  uk: '🇬🇧',
  usa: '🇺🇸',
  canada: '🇨🇦',
};

export const CharacterCreatorScreen: React.FC<CharacterCreatorScreenProps> = ({
  playerName,
  dogName,
  selectedOrigin,
  activeCareerId,
  wardrobe,
  onChangeName,
  onChangeDogName,
  onSelectOrigin,
  onSelectCareer,
  onUpdateWardrobe,
  onBackToCover,
  onOpenMultiplayer,
  onEnterWorld,
}) => {
  const [activeSlot, setActiveSlot] = useState<'hair' | 'top' | 'bottom' | 'shoes_acc'>('hair');
  const t = UI_LOCALE.creator;
  const tw = UI_LOCALE.wardrobe;

  const slotItems =
    activeSlot === 'hair'
      ? getCuratedHairstyles()
      : CATALOG_ITEMS.filter((i) => i.category === activeSlot).slice(0, 18);
  const currentId =
    activeSlot === 'hair'
      ? wardrobe.hairStyleId
      : activeSlot === 'top'
      ? wardrobe.topId
      : activeSlot === 'bottom'
      ? wardrobe.bottomId
      : wardrobe.shoesAccId;

  const currentColor =
    activeSlot === 'hair'
      ? wardrobe.hairColor
      : activeSlot === 'top'
      ? wardrobe.topColor
      : activeSlot === 'bottom'
      ? wardrobe.bottomColor
      : wardrobe.shoesAccColor;

  const careerInfo = getCareerDisplayLabel(activeCareerId);

  return (
    <div className="fixed inset-0 z-30 flex flex-col landscape:flex-row lg:flex-row pointer-events-none overflow-hidden">
      {/* Pinned/Locked 3D Character Preview Stage at the VERY TOP (Portrait Phone & iPad safe, zero overlap!) */}
      <div
        data-testid="creator-pinned-preview"
        className="order-1 landscape:order-2 lg:order-2 shrink-0 h-[38dvh] min-h-[245px] landscape:h-full landscape:flex-1 lg:h-full lg:flex-1 flex flex-col justify-start items-center landscape:items-end lg:items-end pt-2 px-3 sm:p-4 pointer-events-none"
      >
        <div
          className="rounded-2xl border border-amber-400/75 px-3 py-1.5 sm:px-3.5 sm:py-2 text-center shadow-lg max-w-[92%]"
          style={{ backgroundColor: 'rgba(20, 11, 6, 0.84)' }}
        >
          <div className="font-lanna-ornate text-sm sm:text-xl font-bold text-amber-200 truncate">
            {playerName || 'นักเดินทางน้อย'} • 🐶 {dogName || 'เจ้าปุยฝ้าย'}
          </div>
          <div className="font-lanna-ui text-[11px] sm:text-xs text-emerald-300 font-semibold truncate">{careerInfo.labelTh}</div>
          <div className="font-lanna-ui text-[10px] sm:text-xs text-amber-100/90 hidden landscape:block sm:block">{t.dragHint}</div>
        </div>
      </div>

      {/* Scrollable Options Panel Below Pinned Preview */}
      <div
        data-testid="creator-scroll-body"
        className="pointer-events-auto order-2 landscape:order-1 lg:order-1 flex-1 min-h-0 landscape:flex-none landscape:w-[50%] lg:flex-none lg:w-[500px] xl:w-[540px] h-[62dvh] landscape:h-full lg:h-full overflow-y-auto overscroll-contain lanna-scroll border-t-2 landscape:border-t-0 landscape:border-r-2 lg:border-t-0 lg:border-r-2 border-amber-400/80 shadow-2xl"
        style={{
          backgroundColor: 'rgba(22, 12, 7, 0.94)',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-y',
        }}
      >
        <div className="px-4 py-5 sm:px-6 sm:py-6 space-y-6 pb-10">
          {/* Natural Inline Heading (scrolls smoothly away with the page — NOT sticky!) */}
          <div className="flex items-start justify-between gap-3 border-b border-amber-500/35 pb-4">
            <div className="min-w-0">
              <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300 leading-snug">
                {t.title}
              </h2>
              <p className="font-lanna-body text-sm text-amber-100/90 mt-0.5">
                {t.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onBackToCover}
              className="shrink-0 min-h-[42px] rounded-xl border border-amber-500/70 bg-stone-900 hover:bg-stone-800 px-3.5 py-2 font-lanna-ui text-xs sm:text-sm font-bold text-amber-200 cursor-pointer"
            >
              {t.backCoverBtn}
            </button>
          </div>

          {/* Section 1: Name & Dog */}
          <section className="space-y-3.5">
            <h3 className="font-lanna-ornate text-xl font-bold text-amber-300">
              ๑. ชื่อตัวละครและสุนัขคู่ใจ
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 items-end gap-3.5">
              <div>
                <label htmlFor="creator-hero-name" className="block font-lanna-ui text-sm font-bold text-amber-200 mb-1.5">
                  {t.nameLabel}
                </label>
                <input
                  id="creator-hero-name"
                  type="text"
                  value={playerName}
                  maxLength={24}
                  onChange={(e) => onChangeName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="w-full min-h-[48px] rounded-xl border-2 border-amber-500/60 bg-stone-950 px-3.5 py-2.5 text-base font-lanna-ui text-amber-50 focus:border-amber-300 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="creator-dog-name" className="block font-lanna-ui text-sm font-bold text-amber-200 mb-1.5">
                  {t.dogNameLabel}
                </label>
                <input
                  id="creator-dog-name"
                  type="text"
                  value={dogName}
                  maxLength={20}
                  onChange={(e) => onChangeDogName(e.target.value)}
                  placeholder={t.dogNamePlaceholder}
                  className="w-full min-h-[48px] rounded-xl border-2 border-amber-500/60 bg-stone-950 px-3.5 py-2.5 text-base font-lanna-ui text-amber-50 focus:border-amber-300 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Section 2: Origin */}
          <section className="space-y-3 pt-2 border-t border-amber-500/25">
            <h3 className="font-lanna-ornate text-xl font-bold text-amber-300">
              ๒. {t.originLabel}
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              {ORIGINS.map((orig) => {
                const active = orig.id === selectedOrigin;
                return (
                  <button
                    key={orig.id}
                    type="button"
                    onClick={() => onSelectOrigin(orig.id)}
                    className={`min-h-[64px] rounded-xl border-2 px-2 py-2 flex flex-col items-center justify-center gap-1 text-center transition-transform active:scale-95 cursor-pointer ${
                      active
                        ? 'border-amber-300 bg-amber-700/85 text-white shadow'
                        : 'border-amber-800/70 bg-stone-900/90 text-amber-100 hover:border-amber-500'
                    }`}
                  >
                    <span className="text-2xl leading-none">{ORIGIN_ICONS[orig.id]}</span>
                    <span className="font-lanna-ui text-[11px] sm:text-xs font-bold leading-tight">{orig.nameTh}</span>
                  </button>
                );
              })}
            </div>
            <div className="rounded-xl border border-amber-600/40 bg-stone-900/80 p-3 font-lanna-body text-sm text-amber-200/95">
              🏡 {ORIGINS.find((o) => o.id === selectedOrigin)?.houseDecorTh}
            </div>
          </section>

          {/* Section 3: Career Selection */}
          <section className="space-y-3 pt-2 border-t border-amber-500/25">
            <h3 className="font-lanna-ornate text-xl font-bold text-amber-300">
              ๓. เลือกอาชีพเริ่มต้น
            </h3>
            <div className="rounded-xl border border-amber-500/45 bg-amber-950/35 p-3 font-lanna-body text-xs sm:text-sm text-amber-200">
              🔒 {t.careerLabel} • เปลี่ยนอาชีพได้ภายหลังผ่าน <strong>นายหน้าจัดหางานล้านนา</strong> ในหมู่บ้านหรือเมืองเก่า
            </div>

            <button
              type="button"
              onClick={() => onSelectCareer('unemployed')}
              className={`w-full min-h-[56px] rounded-xl border-2 p-3.5 text-left flex items-center justify-between gap-2.5 cursor-pointer ${
                activeCareerId === 'unemployed'
                  ? 'border-emerald-400 bg-emerald-950/70 text-white'
                  : 'border-amber-800/60 bg-stone-900 text-amber-100 hover:border-amber-400'
              }`}
            >
              <div className="min-w-0">
                <div className="font-lanna-ui text-sm sm:text-base font-bold">🆓 ว่างงาน (เดินเที่ยวอิสระ)</div>
                <div className="font-lanna-body text-xs text-amber-200/85">เน้นสำรวจโลก ช็อปปิ้ง ถ่ายรูป ทำเควสต์</div>
              </div>
              <span className="shrink-0 rounded-lg bg-stone-800 px-2.5 py-1 font-lanna-ui text-xs font-bold text-amber-200">
                ฿0/งาน
              </span>
            </button>

            <div className="space-y-2.5">
              {CAREERS.map((c) => {
                const active = activeCareerId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectCareer(c.id)}
                    className={`w-full min-h-[58px] rounded-xl border-2 p-3.5 text-left flex items-center justify-between gap-2.5 cursor-pointer ${
                      active
                        ? 'border-emerald-400 bg-emerald-950/70 text-white'
                        : 'border-amber-800/60 bg-stone-900 text-amber-100 hover:border-amber-400'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-lanna-ui text-sm sm:text-base font-bold leading-snug">
                        {c.badgeIcon} {c.nameTh}
                      </div>
                      <div className="font-lanna-body text-xs text-amber-200/80 leading-snug mt-0.5">{c.roleDescTh}</div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-amber-800/80 px-2.5 py-1 font-lanna-ui text-xs sm:text-sm font-bold text-amber-100 tabular-nums">
                      ฿{c.basePay}/งาน
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 4: 4-Slot Wardrobe & Colors */}
          <section className="space-y-3.5 pt-2 border-t border-amber-500/25">
            <h3 className="font-lanna-ornate text-xl font-bold text-amber-300">
              ๔. {t.wardrobeLabel}
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {tw.slots.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setActiveSlot(s.key)}
                  className={`min-h-[46px] rounded-xl border px-3 py-2 font-lanna-ui text-xs sm:text-sm font-bold cursor-pointer ${
                    activeSlot === s.key
                      ? 'border-amber-300 bg-amber-500 text-stone-950'
                      : 'border-amber-700/70 bg-stone-900 text-amber-100 hover:border-amber-400'
                  }`}
                >
                  {s.labelTh}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-amber-500/35 bg-stone-950/75 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`สี ${hex}`}
                    onClick={() => onUpdateWardrobe(updateWardrobePiece(wardrobe, activeSlot, currentId, hex))}
                    className={`w-10 h-10 rounded-full border-2 transition-transform cursor-pointer ${
                      currentColor === hex ? 'border-white scale-110' : 'border-stone-600'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
                <label className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-amber-500/60 bg-stone-900 px-3 py-1.5 font-lanna-ui text-xs sm:text-sm text-amber-200 cursor-pointer">
                  <span>{t.customColorLabel}</span>
                  <input
                    type="color"
                    aria-label="เลือกสีอิสระ"
                    value={currentColor}
                    onChange={(e) => onUpdateWardrobe(updateWardrobePiece(wardrobe, activeSlot, currentId, e.target.value))}
                    className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-amber-500/20">
                <span className="font-lanna-ui text-xs sm:text-sm text-amber-200 mr-1">{tw.skinToneLabel}</span>
                {SKIN_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`สีผิว ${hex}`}
                    onClick={() => onUpdateWardrobe({ ...wardrobe, skinTone: hex })}
                    className={`w-9 h-9 rounded-full border-2 transition-transform cursor-pointer ${
                      wardrobe.skinTone === hex ? 'border-amber-300 scale-110' : 'border-stone-600'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {slotItems.map((item) => {
                const equipped = currentId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.nameTh}
                    aria-label={item.nameTh}
                    onClick={() =>
                      onUpdateWardrobe(updateWardrobePiece(wardrobe, activeSlot, item.id, item.colorHex ?? currentColor))
                    }
                    className={`rounded-2xl border-2 p-2 flex flex-col items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer ${
                      equipped
                        ? 'border-emerald-400 bg-emerald-950/75 text-white shadow-md'
                        : 'border-amber-800/60 bg-stone-900 text-amber-100 hover:border-amber-400'
                    }`}
                  >
                    <ItemThumbnail item={item} size="sm" />
                    <div className="font-lanna-ui text-[10px] sm:text-[11px] font-bold leading-tight text-center line-clamp-1 w-full">
                      {item.nameTh}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Inline Bottom CTA Actions (No fixed blocking header or footer) */}
          <div className="pt-4 border-t border-amber-500/40 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              data-creator-enter="true"
              onClick={onEnterWorld}
              className="flex-1 min-h-[54px] rounded-2xl border-2 border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-110 text-stone-950 font-lanna-ornate text-2xl font-bold py-2.5 px-5 shadow-xl whitespace-nowrap transition-transform active:scale-95 cursor-pointer"
            >
              {t.enterWorldBtn}
            </button>
            <button
              type="button"
              onClick={onOpenMultiplayer}
              className="shrink-0 min-h-[48px] rounded-xl border border-emerald-400/75 bg-emerald-950/90 hover:bg-emerald-800 text-emerald-100 font-lanna-ui text-sm font-bold px-4 py-2.5 shadow transition-transform active:scale-95 cursor-pointer"
            >
              {t.multiplayerLinkBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
