import React, { useState } from 'react';
import { lannaAudio } from '../audio/lannaSynth';
import { CATALOG_BY_ID } from '../game/catalog';
import { HouseClaimInfo, PlayerProgress, VehicleId } from '../game/types';
import { VEHICLES } from '../game/worldData';
import { ItemThumbnail } from './ItemThumbnail';

export type WorldActivityMode =
  | null
  | { kind: 'convenience'; step: 'shelf' | 'checkout' }
  | { kind: 'dealership' }
  | { kind: 'claim_stall' }
  | { kind: 'claim_house'; houseId: string; floors: 1 | 2 }
  | { kind: 'photo_spot' };

const CONVENIENCE_SHELF_IDS = [
  'conv_instant_cup',
  'conv_onigiri_larb',
  'conv_soda_lychee',
  'conv_tea_bottled',
  'conv_milk_carton',
  'conv_snack_chips',
  'conv_herbal_balm',
  'conv_raincoat',
];

interface WorldActivitiesModalProps {
  activity: WorldActivityMode;
  progress: PlayerProgress;
  houseClaims: Record<string, HouseClaimInfo>;
  onBuyCart: (cart: Record<string, number>) => void;
  onBuyOrSelectVehicle: (vehicleId: VehicleId) => void;
  onSellOwnStallItem: (itemId: string) => void;
  onConfirmClaimHouse: (houseId: string) => void;
  onTakePhoto: () => void;
  onClose: () => void;
}

export const WorldActivitiesModal: React.FC<WorldActivitiesModalProps> = ({
  activity,
  progress,
  houseClaims,
  onBuyCart,
  onBuyOrSelectVehicle,
  onSellOwnStallItem,
  onConfirmClaimHouse,
  onTakePhoto,
  onClose,
}) => {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [photoDone, setPhotoDone] = useState(false);

  if (!activity) return null;

  const cartEntries = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ item: CATALOG_BY_ID[id], qty }))
    .filter((e) => Boolean(e.item));
  const cartTotal = cartEntries.reduce((sum, e) => sum + e.item.price * e.qty, 0);

  const sellableItems = Object.entries(progress.inventory)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ item: CATALOG_BY_ID[id], qty }))
    .filter((e) => Boolean(e.item) && e.item.price > 0)
    .slice(0, 18);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" style={{ backgroundColor: 'rgba(10, 6, 4, 0.88)' }}>
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-amber-400 p-5 sm:p-6 md:p-8 shadow-2xl"
        style={{ backgroundColor: 'rgba(26, 15, 9, 0.99)' }}
      >
        {/* 1. 7-Eleven Style Convenience Store (Shelf -> Basket -> Checkout) */}
        {activity.kind === 'convenience' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-amber-500/40 pb-3">
              <div>
                <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-emerald-300">
                  🏪 ร้านสะดวกซื้อเวียงเหนือ ๒๔ ชม.
                </h2>
                <p className="font-lanna-body text-base text-amber-100/90">
                  หยิบสินค้าจากชั้นวางใส่ตะกร้า แล้วนำไปคิดเงินที่เคาน์เตอร์ • เงินของคุณ: ฿{Math.round(progress.baht).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                data-testid="world-activity-close"
                onClick={onClose}
                className="rounded-xl border border-amber-400 bg-stone-900 px-4 py-1.5 font-lanna-ui text-base font-bold text-amber-100"
              >
                ✕ ปิด
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CONVENIENCE_SHELF_IDS.map((id) => {
                const item = CATALOG_BY_ID[id];
                if (!item) return null;
                const qty = cart[id] ?? 0;
                return (
                  <div key={id} className="rounded-2xl border-2 border-emerald-600/50 bg-stone-900 p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ItemThumbnail item={item} size="sm" />
                      <div className="min-w-0">
                        <div className="font-lanna-ui text-base sm:text-lg font-bold text-amber-200 truncate">{item.nameTh}</div>
                        <div className="font-lanna-ui text-sm text-emerald-300 font-bold">฿{item.price}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) - 1) }))}
                        className="w-8 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 font-bold text-white"
                      >
                        -
                      </button>
                      <span className="w-7 text-center font-lanna-ui text-base font-bold text-amber-100 tabular-nums">{qty}</span>
                      <button
                        type="button"
                        onClick={() => {
                          lannaAudio.playSfx('pickup');
                          setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
                        }}
                        className="w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-bold text-white"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border-2 border-amber-400/70 bg-stone-950 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-lanna-ornate text-xl font-bold text-amber-300">
                  🧺 ตะกร้าสินค้า ({cartEntries.reduce((s, e) => s + e.qty, 0)} ชิ้น)
                </div>
                <div className="font-lanna-ui text-base text-amber-100 tabular-nums">
                  ยอดรวมที่เคาน์เตอร์คิดเงิน: <strong className="text-emerald-300">฿{cartTotal.toLocaleString()}</strong>
                </div>
              </div>
              <button
                type="button"
                disabled={cartTotal === 0 || progress.baht < cartTotal}
                onClick={() => {
                  onBuyCart(cart);
                  setCart({});
                }}
                className="rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 px-6 py-3 font-lanna-ornate text-xl font-bold text-stone-950"
              >
                {progress.baht < cartTotal ? 'เงินไม่พอชำระ' : `💳 จ่ายเงินที่เคาน์เตอร์ (฿${cartTotal})`}
              </button>
            </div>
          </div>
        )}

        {/* 2. Car & Motorcycle Dealership (5 Vehicles cheapest -> Ferrari, level-gated) */}
        {activity.kind === 'dealership' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-amber-500/40 pb-3">
              <div>
                <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300">
                  🚗 โชว์รูมรถเวียงเหนือ (๕ รุ่นเรียงถูก → แพง)
                </h2>
                <p className="font-lanna-body text-base text-amber-100/90">
                  ดูแลโดย <strong className="text-sky-300">เสี่ยชัย (เจ้าของโชว์รูม)</strong> • ระดับคุณ:{' '}
                  <strong className="text-emerald-300">Lv.{progress.level ?? 1}</strong> • เงิน: ฿{Math.round(progress.baht).toLocaleString()}
                </p>
                <p className="font-lanna-ui text-xs sm:text-sm text-amber-200/80 mt-0.5">
                  กด [V] ขึ้น/ลงรถ • กด [R] หรือปุ่ม "สตาร์ทรถ" ก่อนขับบังคับพวงมาลัยด้วย W/A/S/D หรือปุ่มบนจอ
                </p>
              </div>
              <button
                type="button"
                data-testid="world-activity-close"
                onClick={onClose}
                className="rounded-xl border border-amber-400 bg-stone-900 px-4 py-1.5 font-lanna-ui text-base font-bold text-amber-100"
              >
                ✕ ปิด
              </button>
            </div>

            <div className="space-y-3">
              {VEHICLES.map((v, idx) => {
                const owned = progress.ownedVehicles.includes(v.id);
                const isActive = progress.activeVehicleId === v.id;
                const playerLevel = progress.level ?? 1;
                const levelLocked = !owned && playerLevel < v.requiredLevel;
                const cantAfford = !owned && progress.baht < v.price;
                return (
                  <div
                    key={v.id}
                    className={`rounded-2xl border-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isActive ? 'border-emerald-400 bg-emerald-950/50' : 'border-amber-600/50 bg-stone-900'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-14 h-14 rounded-2xl border-2 border-white/40 flex items-center justify-center text-3xl shrink-0"
                        style={{ backgroundColor: v.primaryColor }}
                      >
                        {v.id === 'scooter' ? '🏍️' : v.id === 'pickup' ? '🛻' : v.id === 'ferrari' ? '🏎️' : '🚘'}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-lanna-ornate text-xl sm:text-2xl font-bold text-amber-200">
                            {idx + 1}. {v.nameTh}
                          </h3>
                          <span className="rounded-lg bg-stone-800 px-2.5 py-0.5 font-lanna-ui text-xs text-amber-300">
                            {v.tierLabelTh} • ความเร็ว {v.maxSpeed}
                          </span>
                          <span
                            className={`rounded-lg px-2 py-0.5 font-lanna-ui text-xs font-bold ${
                              levelLocked ? 'bg-rose-950 text-rose-300 border border-rose-500/60' : 'bg-emerald-950 text-emerald-300 border border-emerald-500/60'
                            }`}
                          >
                            ต้องการ Lv.{v.requiredLevel}
                          </span>
                        </div>
                        <p className="font-lanna-body text-sm sm:text-base text-amber-100/85 mt-0.5">{v.descTh}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={levelLocked || cantAfford}
                      onClick={() => onBuyOrSelectVehicle(v.id)}
                      className={`shrink-0 rounded-xl px-5 py-2.5 font-lanna-ui text-base sm:text-lg font-bold disabled:opacity-45 ${
                        isActive
                          ? 'bg-emerald-500 text-stone-950'
                          : owned
                          ? 'bg-sky-500 hover:bg-sky-400 text-stone-950'
                          : levelLocked
                          ? 'bg-rose-900 text-rose-200'
                          : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                      }`}
                    >
                      {isActive
                        ? '✓ กำลังเลือกขับคันนี้'
                        : owned
                        ? '🔑 เปลี่ยนมาขับคันนี้'
                        : levelLocked
                        ? `🔒 ปลดล็อกที่ Lv.${v.requiredLevel}`
                        : `ซื้อรถ ฿${v.price.toLocaleString()}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. Own Morning Market Empty Stall (Sell Inventory) */}
        {activity.kind === 'claim_stall' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-amber-500/40 pb-3">
              <div>
                <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300">
                  🧺 แผงขายของกาดเช้า (ขายสินค้าจากกระเป๋าคุณ)
                </h2>
                <p className="font-lanna-body text-base text-amber-100/90">
                  นำอาหาร ของฝาก หรือสมุนไพรที่มีอยู่ในกระเป๋ามาวางขายรับกำไร 145% จากลูกค้ากาดเช้าได้เลย!
                </p>
              </div>
              <button
                type="button"
                data-testid="world-activity-close"
                onClick={onClose}
                className="rounded-xl border border-amber-400 bg-stone-900 px-4 py-1.5 font-lanna-ui text-base font-bold text-amber-100"
              >
                ✕ ปิด
              </button>
            </div>

            {sellableItems.length === 0 ? (
              <div className="py-10 text-center font-lanna-body text-xl text-amber-200/80">
                กระเป๋าของคุณยังไม่มีสินค้าที่นำมาขายได้ ลองทำอาหาร ทอผ้า หรือเก็บสมุนไพรก่อนนะ!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sellableItems.map(({ item, qty }) => {
                  const salePrice = Math.max(25, Math.round(item.price * 1.45));
                  return (
                    <div key={item.id} className="rounded-2xl border-2 border-amber-600/50 bg-stone-900 p-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <ItemThumbnail item={item} size="sm" />
                        <div className="min-w-0">
                          <div className="font-lanna-ui text-base font-bold text-amber-200 truncate">
                            {item.nameTh} (x{qty})
                          </div>
                          <div className="font-lanna-ui text-sm text-emerald-300">ราคาขายกาดเช้า: +฿{salePrice}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSellOwnStallItem(item.id)}
                        className="shrink-0 rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2 font-lanna-ui text-sm sm:text-base font-bold text-stone-950"
                      >
                        ขายเลย +฿{salePrice}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 4. Claim Online House (1 or 2 stories with owner signboard) */}
        {activity.kind === 'claim_house' && (
          <div className="space-y-4 text-center">
            <h2 className="font-lanna-title text-3xl font-bold text-amber-300">
              🏡 จับจองบ้านพักอาศัยออนไลน์ ({activity.floors === 2 ? 'บ้านไม้สัก ๒ ชั้น' : 'บ้านอบอุ่น ๑ ชั้น'})
            </h2>
            {houseClaims[activity.houseId] ? (
              <p className="font-lanna-body text-xl text-emerald-300">
                ป้ายหน้าบ้านตอนนี้: <strong>บ้านของ: {houseClaims[activity.houseId].ownerName}</strong>
              </p>
            ) : (
              <p className="font-lanna-body text-xl text-amber-100">
                บ้านหลังนี้ยังว่างอยู่! ต้องการจับจองขึ้นป้ายชื่อ "{progress.playerName}" หน้าบ้านไหม?
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onConfirmClaimHouse(activity.houseId);
                  onClose();
                }}
                className="rounded-2xl bg-emerald-600 hover:bg-emerald-500 px-6 py-3 font-lanna-ornate text-2xl font-bold text-white"
              >
                ✓ ขึ้นป้ายชื่อ "{progress.playerName}" เป็นเจ้าของบ้าน!
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-2xl border border-amber-500 bg-stone-900 px-6 py-3 font-lanna-ui text-xl font-bold text-amber-100"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        )}

        {/* 5. Old Town Vintage Photo Spot */}
        {activity.kind === 'photo_spot' && (
          <div className="space-y-4 text-center">
            <h2 className="font-lanna-title text-3xl font-bold text-amber-300">
              📸 จุดเช็กอินถ่ายภาพตึกแถวเก่าเวียงเหนือ
            </h2>
            <div className="rounded-2xl border-2 border-amber-400/70 bg-stone-950 p-6 space-y-2">
              <div className="text-6xl">📷</div>
              <p className="font-lanna-body text-xl text-amber-100">
                {photoDone
                  ? 'แชะ! บันทึกภาพความประทับใจคู่ตึกแถวเก่าและน้องหมาเรียบร้อย!'
                  : `เตรียมโพสท่าคู่ "${progress.dogName}" หน้าซุ้มประตูตึกแถวล้านนา!`}
              </p>
              <div className="font-lanna-ui text-base text-amber-300">
                จำนวนภาพที่ถ่ายสะสมในอัลบั้ม: {progress.photosTaken} รูป
              </div>
            </div>
            <div className="flex justify-center gap-3">
              {!photoDone ? (
                <button
                  type="button"
                  onClick={() => {
                    lannaAudio.playShutter();
                    setPhotoDone(true);
                    onTakePhoto();
                  }}
                  className="rounded-2xl bg-amber-500 hover:bg-amber-400 px-8 py-3 font-lanna-ornate text-2xl font-bold text-stone-950"
                >
                  📸 กดชัตเตอร์ถ่ายภาพ!
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-2xl bg-emerald-600 hover:bg-emerald-500 px-8 py-3 font-lanna-ornate text-2xl font-bold text-white"
                >
                  ✓ เก็บโปสการ์ดที่ระลึก & ปิด
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
