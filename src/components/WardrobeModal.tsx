import React, { useState } from 'react';
import { CATALOG_ITEMS } from '../game/catalog';
import { UI_LOCALE } from '../game/localization';
import { getCuratedHairstyles, updateWardrobePiece } from '../game/rules';
import { WardrobeSelection } from '../game/types';
import { ItemThumbnail } from './ItemThumbnail';

interface WardrobeModalProps {
  wardrobe: WardrobeSelection;
  onUpdateWardrobe: (next: WardrobeSelection) => void;
  onClose: () => void;
}

const COLOR_SWATCHES = ['#241914', '#6f4e37', '#233c63', '#b83b3b', '#8b1e24', '#d97706', '#166534', '#f472b6', '#f59e0b', '#1e293b'];
const SKIN_SWATCHES = ['#fbdcc4', '#f5d0b5', '#eec39a', '#d9a477', '#a6734d'];

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  wardrobe,
  onUpdateWardrobe,
  onClose,
}) => {
  const [activeSlot, setActiveSlot] = useState<'hair' | 'top' | 'bottom' | 'shoes_acc'>('hair');
  const t = UI_LOCALE.wardrobe;

  const slotItems =
    activeSlot === 'hair'
      ? getCuratedHairstyles()
      : CATALOG_ITEMS.filter((i) => i.category === activeSlot).slice(0, 24);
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

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4" style={{ backgroundColor: 'rgba(10, 6, 4, 0.90)' }}>
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-amber-400 p-5 sm:p-6 md:p-8 shadow-2xl"
        style={{ backgroundColor: 'rgba(26, 15, 9, 0.99)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/40 pb-4 mb-5">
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
            {UI_LOCALE.common.done}
          </button>
        </div>

        {/* 4 Independent Slot Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-5">
          {t.slots.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setActiveSlot(s.key)}
              className={`rounded-xl border-2 px-3 py-2.5 font-lanna-ui text-base sm:text-lg font-bold ${
                activeSlot === s.key
                  ? 'border-amber-300 bg-amber-600 text-stone-950'
                  : 'border-amber-700/70 bg-stone-900 text-amber-100 hover:border-amber-400'
              }`}
            >
              {s.labelTh}
            </button>
          ))}
        </div>

        {/* Color Swatches & Skin Tone */}
        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl border border-amber-600/40 bg-stone-900/80 p-4">
          <div className="font-lanna-ui text-lg font-bold text-amber-200">{t.pieceColorLabel}</div>
          <div className="flex flex-wrap items-center gap-2">
            {COLOR_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`สี ${hex}`}
                onClick={() => onUpdateWardrobe(updateWardrobePiece(wardrobe, activeSlot, currentId, hex))}
                className={`w-9 h-9 rounded-full border-2 ${currentColor === hex ? 'border-white scale-110' : 'border-stone-600'}`}
                style={{ backgroundColor: hex }}
              />
            ))}
            <label className="inline-flex items-center gap-2 rounded-xl border border-amber-500/60 bg-stone-950 px-3 py-1 font-lanna-ui text-base text-amber-200 cursor-pointer">
              <span>{t.customColorLabel}</span>
              <input
                type="color"
                aria-label="เลือกสีอิสระ"
                value={currentColor}
                onChange={(e) => onUpdateWardrobe(updateWardrobePiece(wardrobe, activeSlot, currentId, e.target.value))}
                className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
              />
            </label>
          </div>
          <div className="font-lanna-ui text-lg font-bold text-amber-200 ml-2">{t.skinToneLabel}</div>
          <div className="flex gap-2">
            {SKIN_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`สีผิว ${hex}`}
                onClick={() => onUpdateWardrobe({ ...wardrobe, skinTone: hex })}
                className={`w-8 h-8 rounded-full border-2 ${wardrobe.skinTone === hex ? 'border-amber-300 scale-110' : 'border-stone-600'}`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        {/* Visual Thumbnail Grid for Selected Slot */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {slotItems.map((item) => {
            const equipped = currentId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.nameTh}
                onClick={() => onUpdateWardrobe(updateWardrobePiece(wardrobe, activeSlot, item.id, item.colorHex ?? currentColor))}
                className={`rounded-2xl border-2 p-2.5 flex flex-col items-center gap-1.5 text-center transition-transform active:scale-95 cursor-pointer ${
                  equipped
                    ? 'border-emerald-400 bg-emerald-950/60 text-white'
                    : 'border-amber-700/50 bg-stone-900/90 text-amber-100 hover:border-amber-400'
                }`}
              >
                <ItemThumbnail item={item} size="md" />
                <div className="font-lanna-ui text-xs font-bold leading-tight line-clamp-2">{item.nameTh}</div>
                {equipped && <div className="font-lanna-ui text-[10px] font-bold text-emerald-300">{t.equippedBadge}</div>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
