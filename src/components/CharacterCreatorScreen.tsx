import React, { useState } from 'react';
import { CATALOG_ITEMS } from '../game/catalog';
import { getCareerDisplayLabel, getCuratedHairstyles, updateWardrobePiece } from '../game/rules';
import { OriginId, WardrobeSelection } from '../game/types';
import { CAREERS, CHECKIN_PRESETS, DAILY_MOOD_PALETTES, ORIGINS } from '../game/worldData';
import { useProcessedSignature } from '../utils/signature';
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
  onSelectPreset?: (presetId: string, origin: OriginId, careerId: string, wardrobe: WardrobeSelection) => void;
  onBackToCover: () => void;
  onOpenMultiplayer: () => void;
  onEnterWorld: () => void;
}

const SKIN_SWATCHES = ['#fbdcc4', '#f5d0b5', '#eec39a', '#d9a477', '#a6734d'];
const COLOR_SWATCHES = ['#241914', '#6f4e37', '#1e3a5f', '#b83b3b', '#8b1e24', '#d97706', '#166534', '#be185d', '#f59e0b', '#f8fafc'];

type TripTab = 'look' | 'props' | 'mood';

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
  onSelectPreset,
  onBackToCover,
  onOpenMultiplayer,
  onEnterWorld,
}) => {
  const [tripTab, setTripTab] = useState<TripTab>('look');
  const [lookSubSlot, setLookSubSlot] = useState<'hair' | 'top' | 'bottom'>('top');
  const [activePresetId, setActivePresetId] = useState<string>(CHECKIN_PRESETS[0].id);
  const signature = useProcessedSignature();

  const hairstyles = getCuratedHairstyles().slice(0, 8);
  const tops = CATALOG_ITEMS.filter((i) => i.category === 'top').slice(0, 12);
  const bottoms = CATALOG_ITEMS.filter((i) => i.category === 'bottom').slice(0, 12);
  const propsItems = CATALOG_ITEMS.filter((i) => i.category === 'shoes_acc' && !i.id.startsWith('secret_')).slice(0, 12);

  const selectedPreset = CHECKIN_PRESETS.find((p) => p.id === activePresetId) ?? CHECKIN_PRESETS[0];
  const careerInfo = getCareerDisplayLabel(activeCareerId);
  const originInfo = ORIGINS.find((o) => o.id === selectedOrigin) ?? ORIGINS[0];

  const handleApplyPreset = (preset: (typeof CHECKIN_PRESETS)[number]) => {
    setActivePresetId(preset.id);
    if (onSelectPreset) {
      onSelectPreset(preset.id, preset.origin, preset.careerId, { ...preset.wardrobe });
    } else {
      onSelectOrigin(preset.origin);
      onSelectCareer(preset.careerId);
      onUpdateWardrobe({ ...preset.wardrobe });
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col landscape:flex-row lg:flex-row pointer-events-none overflow-hidden">
      {/* Pinned 3D Homestay Veranda Preview at TOP (mobile & iPad portrait safe!) */}
      <div
        data-testid="creator-pinned-preview"
        className="order-1 landscape:order-2 lg:order-2 shrink-0 h-[36dvh] min-h-[225px] landscape:h-full landscape:flex-1 lg:h-full lg:flex-1 flex flex-col justify-between items-center landscape:items-end lg:items-end p-2.5 sm:p-4 pointer-events-none"
      >
        <div
          className="rounded-2xl border border-amber-300/80 px-3.5 py-1.5 text-center shadow-lg max-w-[92%]"
          style={{ backgroundColor: 'rgba(26, 16, 9, 0.82)' }}
        >
          <div className="font-lanna-ornate text-sm sm:text-lg font-bold text-amber-200 truncate">
            🏡 ระเบียงไม้โฮมสเตย์ • {playerName || 'นักเดินทางน้อย'}
          </div>
          <div className="font-lanna-ui text-[11px] text-emerald-300 font-semibold truncate">
            {selectedPreset.badgeIcon} {selectedPreset.nameTh} • 🐶 {dogName || 'เจ้าปุยฝ้าย'}
          </div>
        </div>
        <div
          className="rounded-full border border-amber-200/50 px-3 py-0.5 font-lanna-ui text-[10px] sm:text-xs text-amber-100/90"
          style={{ backgroundColor: 'rgba(22, 13, 8, 0.62)' }}
        >
          ลากเพื่อหมุนตัวละคร 360°
        </div>
      </div>

      {/* Scrollable Lightweight Check-In Panel */}
      <div
        data-testid="creator-scroll-body"
        className="pointer-events-auto order-2 landscape:order-1 lg:order-1 flex-1 min-h-0 landscape:flex-none landscape:w-[52%] lg:flex-none lg:w-[500px] xl:w-[540px] h-[64dvh] landscape:h-full lg:h-full overflow-y-auto overscroll-contain lanna-scroll border-t-2 landscape:border-t-0 landscape:border-r-2 lg:border-t-0 lg:border-r-2 border-amber-400/80 shadow-2xl"
        style={{
          backgroundColor: 'rgba(24, 15, 9, 0.96)',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-y',
        }}
      >
        <div className="px-4 py-4 sm:px-6 sm:py-5 space-y-5 pb-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-2 border-b border-amber-500/30 pb-3">
            <div className="min-w-0">
              <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300 leading-snug">
                เช็กอินออกเดินทาง
              </h2>
              <p className="font-lanna-body text-xs sm:text-sm text-amber-100/80 mt-0.5">
                เลือกสไตล์ประจำทริป ตั้งชื่อ แล้วประทับตราเข้าเมืองเวียงเหนือ
              </p>
            </div>
            <button
              type="button"
              onClick={onBackToCover}
              className="shrink-0 min-h-[38px] rounded-xl border border-amber-500/60 bg-stone-900 hover:bg-stone-800 px-3 py-1.5 font-lanna-ui text-xs font-bold text-amber-200 cursor-pointer"
            >
              หน้าปก
            </button>
          </div>

          {/* 4 One-Tap Style Presets */}
          <section className="space-y-2.5">
            <div className="font-lanna-ornate text-lg font-bold text-amber-200">
              ✨ สไตล์พร้อมลุย (กดครั้งเดียวเปลี่ยนครบชุด)
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {CHECKIN_PRESETS.map((preset) => {
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`preset-${preset.id}`}
                    onClick={() => handleApplyPreset(preset)}
                    className={`rounded-2xl border-2 p-3 text-left transition-transform active:scale-95 cursor-pointer space-y-1 ${
                      active
                        ? 'border-amber-300 bg-amber-900/55 shadow-lg'
                        : 'border-amber-800/60 bg-stone-900/85 hover:border-amber-500'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-base shrink-0"
                        style={{ backgroundColor: preset.accentHex }}
                      >
                        {preset.badgeIcon}
                      </span>
                      <span className="font-lanna-ui text-xs sm:text-sm font-bold text-amber-100 leading-tight">
                        {preset.nameTh}
                      </span>
                    </div>
                    <p className="font-lanna-body text-[11px] text-amber-100/75 leading-snug line-clamp-2">
                      {preset.taglineTh}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Compact Name & Companion Inputs */}
          <section className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="creator-hero-name" className="block font-lanna-ui text-xs font-bold text-amber-200 mb-1">
                ชื่อผู้เดินทาง
              </label>
              <input
                id="creator-hero-name"
                type="text"
                value={playerName}
                maxLength={24}
                onChange={(e) => onChangeName(e.target.value)}
                placeholder="เช่น อ้ายอุ่น"
                className="w-full min-h-[42px] rounded-xl border border-amber-500/60 bg-stone-950 px-3 py-1.5 text-sm font-lanna-ui text-amber-50 focus:border-amber-300 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="creator-dog-name" className="block font-lanna-ui text-xs font-bold text-amber-200 mb-1">
                ชื่อน้องหมาคู่ใจ
              </label>
              <input
                id="creator-dog-name"
                type="text"
                value={dogName}
                maxLength={20}
                onChange={(e) => onChangeDogName(e.target.value)}
                placeholder="เช่น เจ้าปุยฝ้าย"
                className="w-full min-h-[42px] rounded-xl border border-amber-500/60 bg-stone-950 px-3 py-1.5 text-sm font-lanna-ui text-amber-50 focus:border-amber-300 focus:outline-none"
              />
            </div>
          </section>

          {/* 3 Trip-Themed Customization Tabs */}
          <section className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'look', icon: '🎒', label: 'ลุคพร้อมลุย' },
                { id: 'props', icon: '🧣', label: 'พร็อพประจำตัว' },
                { id: 'mood', icon: '🎨', label: 'มู้ดสีประจำวัน' },
              ] as const).map((tab) => {
                const active = tripTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`tab-${tab.id}`}
                    onClick={() => setTripTab(tab.id)}
                    className={`min-h-[44px] rounded-xl border-2 px-2 py-1.5 font-lanna-ui text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-amber-300 bg-amber-400 text-stone-950'
                        : 'border-amber-700/60 bg-stone-900 text-amber-100 hover:border-amber-400'
                    }`}
                  >
                    {tab.icon} {tab.label}
                  </button>
                );
              })}
            </div>

            {tripTab === 'look' && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: 'top', label: 'เสื้อ' },
                    { id: 'bottom', label: 'กางเกง/ซิ่น' },
                    { id: 'hair', label: 'ทรงผม (8)' },
                  ] as const).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setLookSubSlot(sub.id)}
                      className={`min-h-[36px] rounded-lg border font-lanna-ui text-xs font-bold cursor-pointer ${
                        lookSubSlot === sub.id
                          ? 'border-emerald-400 bg-emerald-900/70 text-emerald-100'
                          : 'border-stone-700 bg-stone-900 text-amber-100/80'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {(lookSubSlot === 'hair' ? hairstyles : lookSubSlot === 'top' ? tops : bottoms).map((item) => {
                    const equipped =
                      (lookSubSlot === 'hair'
                        ? wardrobe.hairStyleId
                        : lookSubSlot === 'top'
                        ? wardrobe.topId
                        : wardrobe.bottomId) === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={item.nameTh}
                        title={item.nameTh}
                        onClick={() =>
                          onUpdateWardrobe(
                            updateWardrobePiece(
                              wardrobe,
                              lookSubSlot,
                              item.id,
                              item.colorHex ??
                                (lookSubSlot === 'hair'
                                  ? wardrobe.hairColor
                                  : lookSubSlot === 'top'
                                  ? wardrobe.topColor
                                  : wardrobe.bottomColor),
                            ),
                          )
                        }
                        className={`rounded-xl border-2 p-1.5 flex flex-col items-center gap-1 transition-transform active:scale-95 cursor-pointer ${
                          equipped
                            ? 'border-emerald-400 bg-emerald-950/70'
                            : 'border-amber-800/50 bg-stone-900 hover:border-amber-400'
                        }`}
                      >
                        <ItemThumbnail item={item} size="sm" />
                        <span className="font-lanna-ui text-[10px] text-amber-100 text-center line-clamp-1 w-full">
                          {item.nameTh}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {tripTab === 'props' && (
              <div className="space-y-3">
                <div className="grid grid-cols-4 gap-2">
                  {propsItems.map((item) => {
                    const equipped = wardrobe.shoesAccId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={item.nameTh}
                        title={item.nameTh}
                        onClick={() =>
                          onUpdateWardrobe(
                            updateWardrobePiece(wardrobe, 'shoes_acc', item.id, item.colorHex ?? wardrobe.shoesAccColor),
                          )
                        }
                        className={`rounded-xl border-2 p-1.5 flex flex-col items-center gap-1 transition-transform active:scale-95 cursor-pointer ${
                          equipped
                            ? 'border-emerald-400 bg-emerald-950/70'
                            : 'border-amber-800/50 bg-stone-900 hover:border-amber-400'
                        }`}
                      >
                        <ItemThumbnail item={item} size="sm" />
                        <span className="font-lanna-ui text-[10px] text-amber-100 text-center line-clamp-1 w-full">
                          {item.nameTh}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="pt-2 border-t border-amber-500/20">
                  <div className="font-lanna-ui text-xs font-bold text-amber-200 mb-1.5">
                    อาชีพเริ่มต้น (เปลี่ยนได้ในหมู่บ้าน)
                  </div>
                  <select
                    aria-label="อาชีพเริ่มต้น"
                    value={activeCareerId}
                    onChange={(e) => onSelectCareer(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-amber-500/55 bg-stone-950 px-3 py-1.5 font-lanna-ui text-xs sm:text-sm text-amber-100"
                  >
                    <option value="unemployed">🆓 ว่างงาน (เดินเที่ยวอิสระ)</option>
                    {CAREERS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.badgeIcon} {c.nameTh} ({c.shiftWindowTh})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {tripTab === 'mood' && (
              <div className="space-y-3">
                <div className="space-y-2">
                  <div className="font-lanna-ui text-xs font-bold text-amber-200">ชุดมู้ดสีประจำวัน</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {DAILY_MOOD_PALETTES.map((pal) => (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() =>
                          onUpdateWardrobe({
                            ...wardrobe,
                            topColor: pal.topColor,
                            bottomColor: pal.bottomColor,
                            shoesAccColor: pal.shoesAccColor,
                          })
                        }
                        className="rounded-xl border border-amber-600/55 bg-stone-900 hover:border-amber-300 px-3 py-2 flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="font-lanna-ui text-xs font-bold text-amber-100">{pal.nameTh}</span>
                        <span className="flex items-center gap-1">
                          {pal.swatchHexes.map((hex) => (
                            <span
                              key={hex}
                              className="w-5 h-5 rounded-full border border-white/60"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-amber-500/30 bg-stone-950/75 p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-lanna-ui text-xs text-amber-200 mr-1">สีเสื้อ</span>
                    {COLOR_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`สีเสื้อ ${hex}`}
                        onClick={() => onUpdateWardrobe({ ...wardrobe, topColor: hex })}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                          wardrobe.topColor === hex ? 'border-white scale-110' : 'border-stone-600'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-amber-500/20">
                    <span className="font-lanna-ui text-xs text-amber-200 mr-1">สีผิว</span>
                    {SKIN_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`สีผิว ${hex}`}
                        onClick={() => onUpdateWardrobe({ ...wardrobe, skinTone: hex })}
                        className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                          wardrobe.skinTone === hex ? 'border-amber-300 scale-110' : 'border-stone-600'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Boarding Pass / Travel Passport Confirmation Card */}
          <section
            data-testid="boarding-pass-card"
            className="rounded-2xl border-2 border-amber-700/75 p-4 shadow-xl space-y-3 relative overflow-hidden"
            style={{ backgroundColor: '#f5ead3', color: '#2b180d' }}
          >
            <div className="flex items-start justify-between gap-2 border-b border-dashed border-amber-900/35 pb-2.5">
              <div>
                <div className="font-lanna-ui text-[10px] font-bold tracking-widest uppercase text-amber-900/75">
                  LANNA BOARDING PASS • ตั๋วเช็กอิน
                </div>
                <div className="font-lanna-title text-xl font-bold text-amber-950">
                  {playerName || 'นักเดินทางน้อย'} → เวียงเหนือ
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-lanna-ui text-[10px] font-bold text-amber-900/70">สไตล์</div>
                <div className="font-lanna-ui text-xs font-bold text-emerald-800">
                  {selectedPreset.badgeIcon} {selectedPreset.nameTh}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs font-lanna-ui">
              <div>
                <div className="text-[10px] text-amber-900/65">บ้านเกิด</div>
                <div className="font-bold truncate">{originInfo.nameTh}</div>
              </div>
              <div>
                <div className="text-[10px] text-amber-900/65">คู่หู</div>
                <div className="font-bold truncate">🐶 {dogName || 'เจ้าปุยฝ้าย'}</div>
              </div>
              <div>
                <div className="text-[10px] text-amber-900/65">สายงาน</div>
                <div className="font-bold truncate">{careerInfo.labelTh}</div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-dashed border-amber-900/30">
              <div className="flex items-center gap-1.5">
                {signature ? (
                  <img
                    src={signature.colorDataUrl}
                    alt="Wavedev.studio"
                    className="h-6 w-auto max-w-[92px] object-contain opacity-90"
                    draggable={false}
                  />
                ) : (
                  <span className="font-lanna-ui text-[10px] font-bold text-amber-900/75">Wavedev.studio</span>
                )}
              </div>
              <span className="font-lanna-ui text-[10px] font-bold text-amber-900/70">
                โฮมสเตย์ริมน้ำ • รอต้อนรับ
              </span>
            </div>

            <button
              type="button"
              data-creator-enter="true"
              onClick={onEnterWorld}
              className="w-full min-h-[50px] rounded-xl border-2 border-amber-900 bg-gradient-to-b from-amber-400 to-amber-500 hover:brightness-105 text-stone-950 font-lanna-ornate text-xl font-bold py-2 px-4 shadow-md transition-transform active:scale-95 cursor-pointer"
            >
              STAMP • ออกเดินทาง • เช็กอินเข้าเมือง
            </button>
          </section>

          <button
            type="button"
            onClick={onOpenMultiplayer}
            className="w-full min-h-[42px] rounded-xl border border-emerald-500/60 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-100 font-lanna-ui text-xs sm:text-sm font-bold cursor-pointer"
          >
            👥 เข้าห้องเล่นกับเพื่อน (Multiplayer)
          </button>
        </div>
      </div>
    </div>
  );
};
