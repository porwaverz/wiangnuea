import React, { useEffect, useState } from 'react';
import { getObservatorySeasonalReward } from '../game/rules';
import { PlayerProgress } from '../game/types';
import {
  FILM_CAMERA_DISPLAYS,
  HISTORIC_BOOKS,
  SILVER_SHOP_ITEMS,
  TEA_MENU_ITEMS,
} from '../game/worldData';

export type HistoricShopMode =
  | 'tea_house'
  | 'camera_shop'
  | 'silver_shop'
  | 'library_books'
  | 'observatory';

interface HistoricShopModalProps {
  mode: HistoricShopMode;
  progress: PlayerProgress;
  onPourTea: (teaId: string, nameTh: string, price: number, energyRestore: number) => void;
  onBuyDisplayItem: (itemId: string, labelTh: string, price: number) => void;
  onClaimObservatoryWearable: (itemId: string, nameTh: string, colorHex: string, equipNow: boolean) => void;
  onClose: () => void;
}

export const HistoricShopModal: React.FC<HistoricShopModalProps> = ({
  mode,
  progress,
  onPourTea,
  onBuyDisplayItem,
  onClaimObservatoryWearable,
  onClose,
}) => {
  const [pouringTeaId, setPouringTeaId] = useState<string | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string>(HISTORIC_BOOKS[0].id);
  const [pageIdx, setPageIdx] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const activeBook = HISTORIC_BOOKS.find((b) => b.id === selectedBookId) ?? HISTORIC_BOOKS[0];
  const seasonalReward = getObservatorySeasonalReward(progress.season);
  const alreadyUnlocked =
    (progress.seasonalWearablesUnlocked ?? []).includes(seasonalReward.itemId) ||
    (progress.inventory[seasonalReward.itemId] ?? 0) > 0;
  const hour = (progress.gameMinutes % 1440) / 60;
  const isNight = hour >= 18.5 || hour < 5.5;

  const headerMeta: Record<HistoricShopMode, { icon: string; title: string; subtitle: string; accent: string }> = {
    tea_house: {
      icon: '🍵',
      title: 'โรงน้ำชาโบราณเวียงเก่า',
      subtitle: 'รินชาร้อนจากยอดดอยอุ่นๆ ฟื้นฟูพลังงานก่อนออกเที่ยวต่อ',
      accent: 'border-emerald-400/80',
    },
    camera_shop: {
      icon: '📷',
      title: 'ร้านกล้องฟิล์มเมืองเก่า',
      subtitle: 'มุมกล้องวินเทจสไตล์ญี่ปุ่น ชุดฟิล์มสีอุ่นและของฝากช่างภาพ',
      accent: 'border-amber-400/80',
    },
    silver_shop: {
      icon: '💍',
      title: 'ร้านเครื่องเงินล้านนา',
      subtitle: 'งานสลักเงินดุนมือจากสล่าบ้านวัวลาย ชมและเลือกสะสมได้จริง',
      accent: 'border-slate-300/80',
    },
    library_books: {
      icon: '📚',
      title: 'ห้องสมุดเวียงเหนือ',
      subtitle: 'มุมโคมไฟอ่านหนังสืออุ่นๆ พลิกหน้าอ่านตำนานล้านนา',
      accent: 'border-amber-300/80',
    },
    observatory: {
      icon: '🔭',
      title: 'หอดูดาวเวียงเหนือ',
      subtitle: 'รับของสวมใส่ลับประจำฤดูกาล (ไม่แจกเงินสด • เปลี่ยนตามฤดู)',
      accent: 'border-indigo-400/85',
    },
  };

  const meta = headerMeta[mode];

  return (
    <div
      data-testid="historic-shop-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(10, 8, 6, 0.80)' }}
    >
      <div
        className={`w-full max-w-2xl max-h-[90dvh] overflow-y-auto lanna-scroll rounded-3xl border-2 ${meta.accent} shadow-2xl p-5 sm:p-6 space-y-4`}
        style={{ backgroundColor: '#1a120d', WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-amber-500/30 pb-3">
          <div className="min-w-0">
            <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-200 leading-snug">
              {meta.icon} {meta.title}
            </h2>
            <p className="font-lanna-body text-xs sm:text-sm text-amber-100/80 mt-0.5">{meta.subtitle}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {mode !== 'library_books' && mode !== 'observatory' && (
              <span className="rounded-xl border border-amber-500/50 bg-stone-950 px-3 py-1.5 font-lanna-ui text-sm font-bold text-amber-300 tabular-nums">
                ฿{Math.round(progress.baht).toLocaleString()}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-xl border border-amber-500/70 bg-stone-900 hover:bg-stone-800 px-3.5 py-1.5 font-lanna-ui text-sm font-bold text-amber-100 cursor-pointer"
            >
              ปิด
            </button>
          </div>
        </div>

        {/* Mode 1: Traditional Tea House (Interactive Pouring!) */}
        {mode === 'tea_house' && (
          <div className="space-y-3">
            {pouringTeaId && (
              <div className="rounded-2xl border border-emerald-400/70 bg-emerald-950/55 p-4 text-center space-y-1.5 animate-pulse">
                <div className="text-3xl">🫖 → 🍵</div>
                <div className="font-lanna-ornate text-lg font-bold text-emerald-200">
                  กำลังรินชาอุ่นๆ ควันกรุ่นหอมละมุน...
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TEA_MENU_ITEMS.map((tea) => {
                const canAfford = progress.baht >= tea.price;
                return (
                  <div
                    key={tea.id}
                    className="rounded-2xl border border-amber-600/55 bg-stone-900/90 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 rounded-full border border-amber-200 shrink-0"
                          style={{ backgroundColor: tea.colorHex }}
                        />
                        <div className="font-lanna-ui text-base font-bold text-amber-100">{tea.nameTh}</div>
                      </div>
                      <p className="font-lanna-body text-xs text-amber-100/75">{tea.descTh}</p>
                      <div className="font-lanna-ui text-xs font-bold text-emerald-300">
                        ⚡ ฟื้นพลังงาน +{tea.energyRestore}%
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford || pouringTeaId !== null}
                      onClick={() => {
                        setPouringTeaId(tea.id);
                        window.setTimeout(() => {
                          setPouringTeaId(null);
                          onPourTea(tea.id, tea.nameTh, tea.price, tea.energyRestore);
                        }, 650);
                      }}
                      className={`min-h-[44px] rounded-xl px-4 py-2 font-lanna-ui text-sm font-bold transition-transform active:scale-95 ${
                        canAfford
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950 cursor-pointer'
                          : 'bg-stone-800 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      🫖 รินชา &amp; จิบอุ่นๆ (฿{tea.price})
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Mode 2: Japanese Film Camera Shop */}
        {mode === 'camera_shop' && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-amber-500/40 bg-stone-950/75 px-4 py-3 font-lanna-body text-xs sm:text-sm text-amber-100/85">
              ยินดีต้อนรับสู่ร้านกล้องฟิล์มเมืองเก่า • เคาน์เตอร์ไม้สไตล์ญี่ปุ่นรวบรวมกล้องฟิล์มและของฝากช่างภาพ
            </div>
            <div className="space-y-2.5">
              {FILM_CAMERA_DISPLAYS.map((cam) => {
                const canAfford = progress.baht >= cam.price;
                return (
                  <div
                    key={cam.id}
                    className="rounded-2xl border border-amber-600/55 bg-stone-900/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-12 h-12 rounded-xl border border-amber-200/60 flex items-center justify-center text-2xl shrink-0"
                        style={{ backgroundColor: cam.bodyColor }}
                      >
                        📷
                      </div>
                      <div>
                        <div className="font-lanna-ui text-base font-bold text-amber-100">{cam.nameTh}</div>
                        <div className="font-lanna-body text-xs text-amber-100/75 mt-0.5">{cam.filmNoteTh}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyDisplayItem(cam.itemId, cam.nameTh, cam.price)}
                      className={`shrink-0 min-h-[44px] rounded-xl px-4 py-2 font-lanna-ui text-sm font-bold ${
                        canAfford
                          ? 'bg-amber-400 hover:bg-amber-300 text-stone-950 cursor-pointer'
                          : 'bg-stone-800 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      ซื้อเก็บ (฿{cam.price})
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Mode 3: Lanna Silver Craft Shop */}
        {mode === 'silver_shop' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SILVER_SHOP_ITEMS.map((slv) => {
              const canAfford = progress.baht >= slv.price;
              return (
                <div
                  key={slv.id}
                  className="rounded-2xl border border-slate-400/55 bg-stone-900/90 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="font-lanna-ui text-base font-bold text-slate-100">💍 {slv.nameTh}</div>
                    <p className="font-lanna-body text-xs text-slate-300/85 mt-1">{slv.craftNoteTh}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyDisplayItem(slv.itemId, slv.nameTh, slv.price)}
                    className={`min-h-[44px] rounded-xl px-4 py-2 font-lanna-ui text-sm font-bold ${
                      canAfford
                        ? 'bg-slate-200 hover:bg-white text-stone-950 cursor-pointer'
                        : 'bg-stone-800 text-stone-400 cursor-not-allowed'
                    }`}
                  >
                    เลือกซื้อ (฿{slv.price})
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Mode 4: Historic City Library (Readable Books + Warm Reading Lamp Feel) */}
        {mode === 'library_books' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {HISTORIC_BOOKS.map((book) => {
                const selected = book.id === activeBook.id;
                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => {
                      setSelectedBookId(book.id);
                      setPageIdx(0);
                    }}
                    className={`min-h-[60px] rounded-xl border-2 p-2.5 text-left transition-transform active:scale-95 cursor-pointer ${
                      selected
                        ? 'border-amber-300 bg-amber-900/55 text-white'
                        : 'border-amber-800/60 bg-stone-900/90 text-amber-100 hover:border-amber-500'
                    }`}
                  >
                    <div className="w-6 h-1.5 rounded-full mb-1.5" style={{ backgroundColor: book.colorHex }} />
                    <div className="font-lanna-ui text-xs font-bold leading-snug line-clamp-2">{book.titleTh}</div>
                  </button>
                );
              })}
            </div>

            <div
              className="rounded-2xl border-2 border-amber-500/60 p-5 space-y-3 shadow-inner"
              style={{ backgroundColor: '#f5ead6', color: '#2d1c10' }}
            >
              <div className="flex items-start justify-between gap-2 border-b border-amber-900/20 pb-2">
                <div>
                  <h3 className="font-lanna-title text-xl font-bold">{activeBook.titleTh}</h3>
                  <div className="font-lanna-ui text-xs text-amber-900/75">ผู้เรียบเรียง: {activeBook.authorTh}</div>
                </div>
                <span className="font-lanna-ui text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-900/15">
                  หน้า {pageIdx + 1}/{activeBook.pagesTh.length}
                </span>
              </div>
              <p className="font-lanna-body text-base leading-relaxed min-h-[96px]">
                {activeBook.pagesTh[pageIdx] ?? activeBook.pagesTh[0]}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-amber-900/15">
                <button
                  type="button"
                  disabled={pageIdx === 0}
                  onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
                  className="rounded-xl bg-amber-900/15 hover:bg-amber-900/25 disabled:opacity-40 px-4 py-1.5 font-lanna-ui text-xs font-bold cursor-pointer"
                >
                  ◀ หน้าก่อน
                </button>
                <span className="font-lanna-ui text-[11px] text-amber-900/70">💡 แสงโคมอ่านหนังสืออุ่น</span>
                <button
                  type="button"
                  disabled={pageIdx >= activeBook.pagesTh.length - 1}
                  onClick={() => setPageIdx((i) => Math.min(activeBook.pagesTh.length - 1, i + 1))}
                  className="rounded-xl bg-amber-900 hover:bg-amber-800 disabled:opacity-40 text-amber-50 px-4 py-1.5 font-lanna-ui text-xs font-bold cursor-pointer"
                >
                  หน้าถัดไป ▶
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mode 5: Grand Observatory (Seasonal Secret Wearable Item — NO Cash Reward!) */}
        {mode === 'observatory' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-indigo-400/55 bg-indigo-950/75 p-4 sm:p-5 text-center space-y-3">
              {/* Interactive Starry Telescope Viewport */}
              <div className="mx-auto relative w-full max-w-md h-44 rounded-2xl border-2 border-indigo-300/70 overflow-hidden bg-gradient-to-b from-[#040714] via-[#0b1330] to-[#1e1b4b] shadow-inner">
                <svg viewBox="0 0 400 180" className="w-full h-full" aria-label="ท้องฟ้าและกลุ่มดาวจากกล้องดูดาว">
                  {/* Constellation lines */}
                  <polyline points="68,62 112,48 158,68 192,40 236,64" fill="none" stroke="#818cf8" strokeWidth="1" strokeOpacity="0.65" strokeDasharray="3 3" />
                  <polyline points="258,118 296,92 332,108 360,78" fill="none" stroke="#38bdf8" strokeWidth="1" strokeOpacity="0.55" strokeDasharray="3 3" />
                  {/* Glowing Crescent Moon */}
                  <circle cx="328" cy="40" r="16" fill="#fef9c3" />
                  <circle cx="334" cy="36" r="14" fill="#080e24" />
                  {/* Crisp Starfield */}
                  {[
                    [24, 28, 1.4], [52, 86, 1.8], [68, 62, 3.0], [90, 22, 1.5], [112, 48, 2.8],
                    [134, 98, 1.4], [158, 68, 3.2], [176, 128, 1.6], [192, 40, 2.6], [218, 92, 1.5],
                    [236, 64, 3.0], [254, 26, 1.8], [258, 118, 2.6], [278, 54, 1.4], [296, 92, 2.8],
                    [312, 134, 1.6], [332, 108, 2.5], [360, 78, 3.0], [376, 36, 1.5], [384, 120, 1.4],
                    [44, 136, 1.7], [86, 146, 1.3], [148, 18, 1.6], [210, 146, 1.5], [290, 148, 1.4],
                  ].map(([cx, cy, r], si) => (
                    <circle
                      key={si}
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill={si % 3 === 0 ? '#fde68a' : si % 2 === 0 ? '#e0f2fe' : '#ffffff'}
                    >
                      <animate attributeName="opacity" values="0.35;1;0.45" dur={`${2 + (si % 4) * 0.5}s`} repeatCount="indefinite" />
                    </circle>
                  ))}
                  {/* Telescope crosshair & rim vignette */}
                  <circle cx="200" cy="90" r="82" fill="none" stroke="rgba(165,180,252,0.3)" strokeWidth="1" />
                  <line x1="188" y1="90" x2="212" y2="90" stroke="rgba(165,180,252,0.4)" strokeWidth="0.8" />
                  <line x1="200" y1="78" x2="200" y2="102" stroke="rgba(165,180,252,0.4)" strokeWidth="0.8" />
                  <path d="M0 158 Q95 128 190 150 T400 142 L400 180 L0 180 Z" fill="#0f172a" />
                </svg>
                <span className="absolute bottom-2 left-3 font-lanna-ui text-[10px] font-bold text-indigo-200/90">
                  🔭 มุมมองกล้องโทรทรรศน์เวียงเหนือ
                </span>
              </div>

              <div className="font-lanna-ornate text-lg sm:text-xl font-bold text-indigo-100">
                {isNight
                  ? '🌌 คืนนี้ดาวเต็มฟ้า! เห็นกลุ่มดาวช้างและทางช้างเผือกชัดเจน'
                  : '🔭 มองเห็นกลุ่มดาวเหนือเวียงเหนือผ่านเลนส์ตัดแสงพิเศษ'}
              </div>
              <div
                className="rounded-2xl border-2 p-4 space-y-2 text-left"
                style={{ borderColor: seasonalReward.colorHex, backgroundColor: 'rgba(15, 18, 34, 0.88)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-md px-2.5 py-0.5 font-lanna-ui text-xs font-bold text-white"
                    style={{ backgroundColor: seasonalReward.colorHex }}
                  >
                    ของลับประจำ{seasonalReward.seasonLabelTh}
                  </span>
                  <span className="font-lanna-ui text-xs font-bold text-amber-200">ไม่มีรางวัลเงินสด</span>
                </div>
                <div className="font-lanna-title text-xl font-bold text-amber-100">
                  ✨ {seasonalReward.nameTh}
                </div>
                <p className="font-lanna-body text-xs sm:text-sm text-indigo-100/85">
                  {seasonalReward.descTh}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onClaimObservatoryWearable(
                      seasonalReward.itemId,
                      seasonalReward.nameTh,
                      seasonalReward.colorHex,
                      true,
                    )
                  }
                  className="min-h-[48px] rounded-xl bg-indigo-400 hover:bg-indigo-300 text-stone-950 font-lanna-ui text-sm font-bold px-5 py-2.5 cursor-pointer"
                >
                  {alreadyUnlocked ? '✨ สวมใส่ไอเทมลับประจำฤดูทันที' : '🎁 รับและสวมใส่ของลับประจำฤดู!'}
                </button>
                {!alreadyUnlocked && (
                  <button
                    type="button"
                    onClick={() =>
                      onClaimObservatoryWearable(
                        seasonalReward.itemId,
                        seasonalReward.nameTh,
                        seasonalReward.colorHex,
                        false,
                      )
                    }
                    className="min-h-[48px] rounded-xl border border-indigo-300/70 bg-stone-900 hover:bg-stone-800 text-indigo-100 font-lanna-ui text-sm font-bold px-4 py-2.5 cursor-pointer"
                  >
                    เก็บเข้าตู้เสื้อผ้า
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
