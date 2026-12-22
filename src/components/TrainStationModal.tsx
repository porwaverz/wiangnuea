import React, { useEffect, useMemo, useState } from 'react';
import { calculatePaymentTotal, getTrainStationStatus } from '../game/rules';
import { PaymentHistoryEntry, PaymentMethod, WeatherType, ZoneId } from '../game/types';
import { MAIN_TRAIN_HUBS, TRAIN_STATIONS, ZONES } from '../game/worldData';

interface TrainStationModalProps {
  currentZone: ZoneId;
  gameMinutes: number;
  weather: WeatherType;
  baht: number;
  bankBalance?: number;
  cardBalance?: number;
  cardActive?: boolean;
  paymentHistory?: PaymentHistoryEntry[];
  onTravel: (targetZone: ZoneId, fareBaht: number, passengers: number, method: PaymentMethod) => void;
  onClose: () => void;
}

export const TrainStationModal: React.FC<TrainStationModalProps> = ({
  currentZone,
  gameMinutes,
  weather,
  baht,
  bankBalance = 0,
  cardBalance = 0,
  cardActive = true,
  paymentHistory = [],
  onTravel,
  onClose,
}) => {
  const originStation = TRAIN_STATIONS[currentZone];
  const [selectedDest, setSelectedDest] = useState<ZoneId>(() => {
    const first = (Object.keys(ZONES) as ZoneId[]).find((z) => z !== currentZone);
    return first ?? currentZone;
  });
  const [passengers, setPassengers] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const destStation = TRAIN_STATIONS[selectedDest];
  const destStatus = getTrainStationStatus(selectedDest, currentZone, gameMinutes, weather);
  const totalFare = destStation.fareBaht * passengers;
  const pricing = calculatePaymentTotal(totalFare, paymentMethod);
  const finalTotal = pricing.totalAmount;

  const balanceForMethod = useMemo(() => {
    if (paymentMethod === 'cash') return Math.round(baht);
    if (paymentMethod === 'card') return cardActive ? Math.round(cardBalance) : -1;
    return Math.round(bankBalance);
  }, [paymentMethod, baht, cardBalance, cardActive, bankBalance]);

  const canPay = finalTotal === 0 || balanceForMethod >= finalTotal;
  const canConfirm = destStatus.allowed && selectedDest !== currentZone && canPay;

  return (
    <div
      data-testid="train-station-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(8, 12, 18, 0.78)' }}
    >
      <div
        className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-teal-400/90 shadow-2xl p-5 sm:p-6 space-y-4"
        style={{ backgroundColor: '#0c1f2e', WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-teal-500/35 pb-3">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-teal-300 leading-snug">
              🚇 {originStation.stationNameTh}
            </h2>
            <p className="font-lanna-body text-xs sm:text-sm text-sky-100/85">
              BTS ลอยฟ้า (ฝั่งอันดามัน) ↔ MRT ใต้ดิน (ฝั่งอ่าวไทย) • เงินสด / บัตร / สแกนจ่าย
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl border border-amber-500/70 bg-stone-900 hover:bg-stone-800 px-3.5 py-1.5 font-lanna-ui text-sm font-bold text-amber-200 cursor-pointer shrink-0"
          >
            ปิด
          </button>
        </div>

        {/* Clean BTS / MRT Regional Diagram */}
        <div className="rounded-2xl border border-teal-500/40 bg-slate-950/85 p-3.5">
          <div className="flex items-center justify-between relative px-4 py-1.5">
            <div className="absolute left-12 right-12 top-5 h-1.5 rounded-full bg-teal-500/55" />
            {MAIN_TRAIN_HUBS.map((hub) => {
              const isHere = hub.servedZones.includes(currentZone);
              return (
                <div key={hub.hubId} className="relative z-10 flex flex-col items-center gap-1 text-center w-1/3">
                  <span
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold text-white shadow ${
                      isHere ? 'border-white scale-110' : 'border-sky-200'
                    }`}
                    style={{ backgroundColor: hub.accentHex }}
                  >
                    🚇
                  </span>
                  <span className={`font-lanna-ui text-xs font-bold leading-tight ${isHere ? 'text-teal-300' : 'text-sky-100'}`}>
                    {hub.stationNameTh}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 1: Select Destination */}
        <div className="space-y-2">
          <div className="font-lanna-ui text-xs font-bold text-amber-300">1. เลือกสถานีปลายทาง</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(Object.keys(ZONES) as ZoneId[]).map((zoneId) => {
              const st = TRAIN_STATIONS[zoneId];
              const zone = ZONES[zoneId];
              const status = getTrainStationStatus(zoneId, currentZone, gameMinutes, weather);
              const isHere = zoneId === currentZone;
              const isSelected = zoneId === selectedDest;
              return (
                <button
                  key={zoneId}
                  type="button"
                  disabled={isHere || !status.allowed}
                  onClick={() => setSelectedDest(zoneId)}
                  className={`min-h-[46px] rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 text-left font-lanna-ui text-xs sm:text-sm font-bold border-2 transition-colors ${
                    isHere
                      ? 'bg-emerald-950/50 border-emerald-500/45 text-emerald-200 cursor-default'
                      : !status.allowed
                      ? 'bg-stone-900 border-stone-800 text-stone-500 cursor-not-allowed'
                      : isSelected
                      ? 'bg-amber-400 border-amber-200 text-stone-950 cursor-pointer'
                      : 'bg-stone-900/90 border-amber-600/45 text-amber-100 hover:border-amber-400 cursor-pointer'
                  }`}
                >
                  <span className="truncate">
                    {isHere ? `📍 ${zone.nameTh}` : !status.allowed ? `⛔ ${zone.nameTh}` : zone.nameTh}
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {isHere ? 'อยู่ที่นี่' : !status.allowed ? 'ปิด' : st.fareBaht === 0 ? 'ฟรี' : `฿${st.fareBaht}/คน`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Passenger Count + Step 3: Payment Method */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl border border-amber-500/40 bg-stone-950/75 p-3.5 space-y-2">
            <div className="font-lanna-ui text-xs font-bold text-amber-300">2. จำนวนผู้โดยสาร</div>
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                aria-label="ลดผู้โดยสาร"
                onClick={() => setPassengers((p) => Math.max(1, p - 1))}
                className="w-10 h-10 rounded-xl border border-amber-500/60 bg-stone-900 hover:bg-stone-800 text-amber-200 text-lg font-bold cursor-pointer"
              >
                −
              </button>
              <span className="font-lanna-ui text-lg font-bold text-amber-100 tabular-nums">
                {passengers} คน
              </span>
              <button
                type="button"
                aria-label="เพิ่มผู้โดยสาร"
                onClick={() => setPassengers((p) => Math.min(6, p + 1))}
                className="w-10 h-10 rounded-xl border border-amber-500/60 bg-stone-900 hover:bg-stone-800 text-amber-200 text-lg font-bold cursor-pointer"
              >
                +
              </button>
            </div>
            <div className="text-center font-lanna-body text-[11px] text-amber-100/75">
              ฿{destStation.fareBaht} × {passengers} คน = <strong className="text-amber-300">฿{totalFare}</strong>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-500/40 bg-stone-950/75 p-3.5 space-y-2">
            <div className="font-lanna-ui text-xs font-bold text-amber-300">3. วิธีชำระเงิน</div>
            <div className="space-y-1.5">
              {[
                { id: 'cash' as PaymentMethod, icon: '💵', label: 'เงินสด (ฟรีค่าธรรมเนียม)', bal: `฿${Math.round(baht).toLocaleString()}` },
                { id: 'card' as PaymentMethod, icon: '💳', label: 'บัตรเดินทาง (+ค่าธรรมเนียม 2.5%)', bal: cardActive ? `฿${Math.round(cardBalance).toLocaleString()}` : 'ระงับอยู่' },
                { id: 'scan' as PaymentMethod, icon: '📱', label: 'สแกนจ่าย QR (ฟรีค่าธรรมเนียม)', bal: `฿${Math.round(bankBalance).toLocaleString()}` },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`w-full rounded-xl px-3 py-1.5 border flex items-center justify-between gap-2 font-lanna-ui text-xs font-bold cursor-pointer ${
                    paymentMethod === m.id
                      ? 'border-emerald-400 bg-emerald-950/65 text-emerald-200'
                      : 'border-amber-700/45 bg-stone-900/80 text-amber-100 hover:border-amber-500'
                  }`}
                >
                  <span className="truncate">{m.icon} {m.label}</span>
                  <span className="tabular-nums shrink-0">{m.bal}</span>
                </button>
              ))}
            </div>
            <div
              data-testid="train-card-fee-banner"
              className="rounded-xl border border-amber-400/55 bg-amber-950/55 px-3 py-1.5 text-[11px] font-lanna-ui text-amber-200 space-y-0.5"
            >
              <div>ยอดตั๋ว: ฿{pricing.baseAmount.toLocaleString()}</div>
              <div>
                ค่าธรรมเนียม{paymentMethod === 'card' ? 'บัตร (2.5% ปัดขึ้น)' : ''}:{' '}
                <strong>฿{pricing.feeBaht.toLocaleString()}</strong>
              </div>
              <div className="border-t border-amber-500/35 pt-0.5 text-amber-300 font-bold">
                ยอดสุทธิที่ต้องชำระ: ฿{pricing.totalAmount.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {paymentMethod === 'scan' && (
          <div className="rounded-2xl border border-sky-400/55 bg-sky-950/35 p-3 flex items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-white p-1 grid grid-cols-3 gap-0.5 shrink-0" aria-hidden="true">
              <span className="bg-stone-900 rounded-[1px]" /><span className="bg-white" /><span className="bg-stone-900 rounded-[1px]" />
              <span className="bg-white" /><span className="bg-stone-900 rounded-[1px]" /><span className="bg-stone-900 rounded-[1px]" />
              <span className="bg-stone-900 rounded-[1px]" /><span className="bg-stone-900 rounded-[1px]" /><span className="bg-white" />
            </div>
            <div className="font-lanna-body text-xs text-sky-100">
              สแกน QR PromptPay หักจากบัญชี <strong>ธนาคารเวียงเหนือ</strong> ทันที (ยอด ฿{totalFare})
            </div>
          </div>
        )}

        {/* Confirm Checkout Button */}
        <button
          type="button"
          data-testid="train-confirm-btn"
          disabled={!canConfirm}
          onClick={() => onTravel(selectedDest, totalFare, passengers, paymentMethod)}
          className="w-full min-h-[50px] rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-110 disabled:from-stone-800 disabled:to-stone-800 disabled:text-stone-400 font-lanna-ui text-sm sm:text-base font-bold text-stone-950 shadow-lg cursor-pointer disabled:cursor-not-allowed transition-transform active:scale-95"
        >
          {!destStatus.allowed
            ? `⛔ ${destStatus.reasonTh ?? 'เส้นทางปิดให้บริการชั่วคราว'}`
            : selectedDest === currentZone
            ? 'กรุณาเลือกสถานีปลายทางอื่น'
            : !canPay
            ? paymentMethod === 'card' && !cardActive
              ? 'บัตรถูกระงับ — กรุณาเปิดใช้ที่ธนาคารเวียงเหนือ'
              : `ยอดเงินไม่พอสำหรับชำระ ฿${finalTotal}${pricing.feeBaht > 0 ? ` (รวมค่าธรรมเนียม ฿${pricing.feeBaht})` : ''}`
            : `🎫 ออกตั๋วไป ${ZONES[selectedDest].nameTh} (${passengers} คน • ฿${finalTotal}${pricing.feeBaht > 0 ? ` รวมค่าธรรมเนียม ฿${pricing.feeBaht}` : ''})`}
        </button>

        {/* Collapsible Payment Receipt History */}
        <div className="border-t border-amber-500/25 pt-2">
          <button
            type="button"
            data-testid="train-history-toggle"
            onClick={() => setShowHistory((v) => !v)}
            className="w-full rounded-xl border border-amber-600/45 bg-stone-900/85 hover:bg-stone-800 px-3.5 py-2 font-lanna-ui text-xs font-bold text-amber-200 flex items-center justify-between cursor-pointer"
          >
            <span>🧾 ประวัติการชำระเงิน ({paymentHistory.length})</span>
            <span>{showHistory ? 'ซ่อน ▲' : 'ดูรายการ ▼'}</span>
          </button>
          {showHistory && (
            <div className="mt-2 max-h-40 overflow-y-auto lanna-scroll space-y-1.5 pr-1">
              {paymentHistory.length === 0 ? (
                <div className="rounded-xl bg-stone-950/70 p-3 text-center font-lanna-body text-xs text-stone-400">
                  ยังไม่มีประวัติการชำระเงิน
                </div>
              ) : (
                paymentHistory.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-amber-700/35 bg-stone-950/80 px-3 py-2 flex items-center justify-between gap-2 text-[11px] font-lanna-ui"
                  >
                    <div className="min-w-0">
                      <div className="text-amber-100 font-semibold truncate">{entry.labelTh}</div>
                      <div className="text-stone-400">
                        {entry.method === 'card' ? 'บัตร' : entry.method === 'scan' ? 'สแกน QR' : 'เงินสด'} • ยอดหลัก ฿
                        {entry.baseAmount} + ค่าธรรมเนียม ฿{entry.feeBaht}
                      </div>
                    </div>
                    <span className="shrink-0 font-bold text-emerald-300 tabular-nums">
                      ฿{entry.totalAmount.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

