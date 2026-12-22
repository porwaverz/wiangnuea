import React, { useState } from 'react';
import { lannaAudio } from '../audio/lannaSynth';
import { CATALOG_BY_ID } from '../game/catalog';
import { ConvenienceShelfZone, HouseClaimInfo, PlayerProgress, VehicleId } from '../game/types';
import { CONVENIENCE_ZONES, VEHICLES } from '../game/worldData';
import { ItemThumbnail } from './ItemThumbnail';

import { createMarketCustomerOrder } from '../game/rules';

export type WorldActivityMode =
  | null
  | { kind: 'convenience'; step: 'shelf' | 'checkout' }
  | { kind: 'dealership' }
  | { kind: 'claim_stall' }
  | { kind: 'claim_house'; houseId: string; floors: 1 | 2 }
  | { kind: 'photo_spot' }
  | { kind: 'ride_fair'; rideKind: 'ferris' | 'carousel' };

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
  activeFairRide?: 'ferris' | 'carousel' | null;
  onBuyCart: (cart: Record<string, number>) => void;
  onBuyOrSelectVehicle: (vehicleId: VehicleId) => void;
  onSellOwnStallItem: (itemId: string) => void;
  onConfirmClaimHouse: (houseId: string) => void;
  onTakePhoto: () => void;
  onStartFairRide?: (rideKind: 'ferris' | 'carousel', companionName: string) => void;
  onExitFairRide?: () => void;
  onClose: () => void;
}

export const WorldActivitiesModal: React.FC<WorldActivitiesModalProps> = ({
  activity,
  progress,
  houseClaims,
  activeFairRide = null,
  onBuyCart,
  onBuyOrSelectVehicle,
  onSellOwnStallItem,
  onConfirmClaimHouse,
  onTakePhoto,
  onStartFairRide,
  onExitFairRide,
  onClose,
}) => {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeConvZone, setActiveConvZone] = useState<ConvenienceShelfZone>('dessert');
  const [photoDone, setPhotoDone] = useState(false);
  const [stallDisplayIds, setStallDisplayIds] = useState<string[]>([]);
  const [customerSeed, setCustomerSeed] = useState(1);
  const [selectedCompanion, setSelectedCompanion] = useState('เจ้าปุยฝ้าย');
  const [rideInvitedOnce, setRideInvitedOnce] = useState(false);

  if (!activity) return null;

  const activeZoneMeta = CONVENIENCE_ZONES.find((z) => z.id === activeConvZone) ?? CONVENIENCE_ZONES[0];
  const zoneItemIds = activeZoneMeta?.itemIds ?? CONVENIENCE_SHELF_IDS;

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

            {/* 4 Distinct Physical Shelf Zone Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" data-testid="convenience-zone-tabs">
              {CONVENIENCE_ZONES.map((zone) => {
                const isActive = zone.id === activeConvZone;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    data-testid={`conv-zone-${zone.id}`}
                    onClick={() => setActiveConvZone(zone.id)}
                    className={`rounded-xl border-2 px-3 py-2 font-lanna-ui text-xs sm:text-sm font-bold cursor-pointer transition-transform active:scale-95 ${
                      isActive ? 'text-stone-950 border-white shadow-lg' : 'border-stone-700 bg-stone-900 text-amber-100 hover:border-amber-400'
                    }`}
                    style={isActive ? { backgroundColor: zone.colorHex } : undefined}
                  >
                    {zone.icon} {zone.shortLabelTh}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {zoneItemIds.map((id) => {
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

        {/* 3. Interactive Own Morning Market Stall (Place Goods -> NPC Customer Browses -> Hand Over to Earn!) */}
        {activity.kind === 'claim_stall' && (() => {
          const validDisplay = stallDisplayIds.filter((id) => (progress.inventory[id] ?? 0) > 0);
          const customerOrder = createMarketCustomerOrder(validDisplay, customerSeed);
          const orderedItem = customerOrder ? CATALOG_BY_ID[customerOrder.itemId] : null;
          const baseSalePrice = orderedItem ? Math.max(25, Math.round(orderedItem.price * 1.45)) : 0;

          const toggleDisplayItem = (itemId: string) => {
            setStallDisplayIds((prev) => {
              if (prev.includes(itemId)) return prev.filter((x) => x !== itemId);
              if (prev.length >= 4) return prev;
              lannaAudio.playSfx('pickup');
              return [...prev, itemId];
            });
          };

          return (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-amber-500/40 pb-3">
                <div>
                  <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300">
                    🧺 แผงขายของกาดเช้า (ตั้งแผง & รอลูกค้ามาเลือกซื้อ)
                  </h2>
                  <p className="font-lanna-body text-sm sm:text-base text-amber-100/90">
                    1) กดเลือกสินค้าสูงสุด 4 ชิ้นวางบนแผง • 2) รอลูกค้า NPC เดินมาสั่งซื้อ • 3) กดยื่นของให้ลูกค้าเพื่อรับเงินจริง!
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="world-activity-close"
                  onClick={onClose}
                  className="rounded-xl border border-amber-400 bg-stone-900 px-4 py-1.5 font-lanna-ui text-base font-bold text-amber-100 cursor-pointer"
                >
                  ✕ ปิด
                </button>
              </div>

              {/* Stall Display Shelf & Live NPC Customer */}
              <div className="rounded-2xl border-2 border-amber-400/75 bg-stone-950/90 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-lanna-ornate text-lg font-bold text-amber-300">
                    🏪 หน้าแผงของคุณ ({validDisplay.length}/4 ช่อง)
                  </div>
                  {validDisplay.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCustomerSeed((s) => s + 1)}
                      className="rounded-lg border border-amber-500/60 bg-stone-900 hover:bg-stone-800 px-3 py-1 font-lanna-ui text-xs font-bold text-amber-200 cursor-pointer"
                    >
                      🔄 เรียกลูกค้าคนถัดไป
                    </button>
                  )}
                </div>

                {customerOrder && orderedItem ? (
                  <div
                    data-testid="market-customer-order"
                    className="rounded-xl border-2 border-emerald-400/80 bg-emerald-950/45 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-3xl shrink-0">🧑‍🌾</span>
                      <div className="min-w-0">
                        <div className="font-lanna-ui text-sm sm:text-base font-bold text-emerald-200">
                          {customerOrder.customerNameTh} เดินมาดูแผงของคุณ:
                        </div>
                        <div className="font-lanna-body text-xs sm:text-sm text-amber-100">
                          &ldquo;ขอรับ <strong>{orderedItem.nameTh}</strong> 1 ชิ้นเจ้า!{customerOrder.tipBaht > 0 ? ` (ให้ทิปเพิ่ม +฿${customerOrder.tipBaht})` : ''}&rdquo;
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      data-testid="market-serve-customer-btn"
                      onClick={() => {
                        onSellOwnStallItem(orderedItem.id);
                        setCustomerSeed((s) => s + 1);
                      }}
                      className="shrink-0 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 font-lanna-ui text-sm font-bold text-stone-950 shadow cursor-pointer"
                    >
                      🤝 ยื่นขายให้ลูกค้า (+฿{baseSalePrice})
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-amber-500/45 bg-stone-900/70 py-4 text-center font-lanna-body text-sm text-amber-200/85">
                    ยังไม่มีสินค้าวางบนแผง — กดเลือกสินค้าด้านล่างเพื่อวางโชว์เรียกลูกค้ากาดเช้าได้เลย!
                  </div>
                )}
              </div>

              {sellableItems.length === 0 ? (
                <div className="py-6 text-center font-lanna-body text-lg text-amber-200/80">
                  กระเป๋าของคุณยังไม่มีสินค้าที่นำมาขายได้ ลองทำอาหาร ทอผ้า หรือเก็บสมุนไพรก่อนนะ!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {sellableItems.map(({ item, qty }) => {
                    const placed = validDisplay.includes(item.id);
                    const salePrice = Math.max(25, Math.round(item.price * 1.45));
                    return (
                      <div
                        key={item.id}
                        className={`rounded-2xl border-2 p-3.5 flex items-center justify-between gap-3 ${
                          placed ? 'border-emerald-400 bg-emerald-950/35' : 'border-amber-600/50 bg-stone-900'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ItemThumbnail item={item} size="sm" />
                          <div className="min-w-0">
                            <div className="font-lanna-ui text-base font-bold text-amber-200 truncate">
                              {item.nameTh} (x{qty})
                            </div>
                            <div className="font-lanna-ui text-xs text-emerald-300">ตั้งราคาขายกาดเช้า: ฿{salePrice}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleDisplayItem(item.id)}
                          className={`shrink-0 rounded-xl px-4 py-2 font-lanna-ui text-xs sm:text-sm font-bold cursor-pointer ${
                            placed
                              ? 'bg-emerald-500 text-stone-950'
                              : 'bg-amber-500 hover:bg-amber-400 text-stone-950'
                          }`}
                        >
                          {placed ? '✓ วางบนแผงแล้ว' : '📦 วางบนแผง'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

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
        {/* 6. Ferris Wheel & Carousel Ride: Solo / Invite Companion / Dismount */}
        {activity.kind === 'ride_fair' && (
          <div className="space-y-4 text-center">
            <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300">
              {activity.rideKind === 'ferris' ? '🎡 ชิงช้าสวรรค์ชมเมืองเวียงเหนือ' : '🎠 ม้าหมุนแสงไฟเวียงเหนือ'}
            </h2>
            <p className="font-lanna-body text-sm sm:text-base text-amber-100/90">
              เลือกขึ้นเล่นคนเดียว ชวนเพื่อนร่วมทางขึ้นไปด้วย หรือลงจากเครื่องเล่นได้ทุกเมื่อ
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {[progress.dogName || 'เจ้าปุยฝ้าย', 'น้องเอื้อย (นักร้อง)', 'โฆษกหนุ่มงานตลาด', 'เพื่อนออนไลน์ในห้อง'].map((name) => {
                const active = selectedCompanion === name;
                return (
                  <button
                    key={name}
                    type="button"
                    disabled={Boolean(activeFairRide) || rideInvitedOnce}
                    onClick={() => setSelectedCompanion(name)}
                    className={`rounded-xl border-2 p-2.5 font-lanna-ui text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50 ${
                      active
                        ? 'border-emerald-400 bg-emerald-950/65 text-emerald-100'
                        : 'border-amber-700/55 bg-stone-900 text-amber-100 hover:border-amber-400'
                    }`}
                  >
                    {active ? '✅ ' : '🤝 '}
                    {name}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button
                type="button"
                data-testid="start-fair-ride-solo-btn"
                disabled={Boolean(activeFairRide)}
                onClick={() => {
                  onStartFairRide?.(activity.rideKind, 'คนเดียว');
                  onClose();
                }}
                className="rounded-2xl bg-sky-400 hover:bg-sky-300 disabled:opacity-45 px-5 py-3 font-lanna-ui text-sm sm:text-base font-bold text-stone-950 shadow-lg cursor-pointer"
              >
                ขึ้นเล่นคนเดียว
              </button>
              <button
                type="button"
                data-testid="start-fair-ride-btn"
                disabled={Boolean(activeFairRide) || rideInvitedOnce}
                onClick={() => {
                  setRideInvitedOnce(true);
                  onStartFairRide?.(activity.rideKind, selectedCompanion);
                  onClose();
                }}
                className="rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-110 disabled:opacity-45 px-6 py-3 font-lanna-ui text-sm sm:text-base font-bold text-stone-950 shadow-lg cursor-pointer"
              >
                ชวนเพื่อนร่วมทางขึ้นเล่นด้วย
              </button>
              {activeFairRide && (
                <button
                  type="button"
                  data-testid="exit-fair-ride-btn"
                  onClick={() => {
                    setRideInvitedOnce(false);
                    onExitFairRide?.();
                    onClose();
                  }}
                  className="rounded-2xl bg-rose-600 hover:bg-rose-500 px-6 py-3 font-lanna-ui text-sm sm:text-base font-bold text-white shadow-lg cursor-pointer"
                >
                  ลงจากเครื่องเล่น
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-2xl border border-amber-500/70 bg-stone-900 px-5 py-3 font-lanna-ui text-sm font-bold text-amber-100 cursor-pointer"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
