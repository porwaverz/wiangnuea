import React, { useEffect, useState } from 'react';
import { PlayerProgress } from '../game/types';

interface BankModalProps {
  progress: PlayerProgress;
  onTransfer: (direction: 'deposit' | 'withdraw' | 'topup_card' | 'card_to_bank', amount: number) => void;
  onToggleCardActive: () => void;
  onClose: () => void;
}

const QUICK_AMOUNTS = [50, 200, 500, 1000];

export const BankModal: React.FC<BankModalProps> = ({
  progress,
  onTransfer,
  onToggleCardActive,
  onClose,
}) => {
  const [amountStr, setAmountStr] = useState('200');
  const cash = Math.max(0, Math.round(progress.baht));
  const bank = Math.max(0, Math.round(progress.bankBalance ?? 0));
  const card = Math.max(0, Math.round(progress.cardBalance ?? 0));
  const cardActive = progress.cardActive !== false;
  const parsedAmount = Math.max(0, Math.floor(Number(amountStr) || 0));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      data-testid="bank-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(6, 14, 12, 0.8)' }}
    >
      <div
        className="w-full max-w-xl max-h-[92dvh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-emerald-400/85 shadow-2xl p-5 sm:p-6 space-y-4"
        style={{ backgroundColor: '#0e1e19', WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-emerald-500/35 pb-3">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-emerald-200 leading-snug">
              🏦 ธนาคารเวียงเหนือ
            </h2>
            <p className="font-lanna-body text-xs sm:text-sm text-emerald-100/80">
              จัดการเงินสด เงินฝากธนาคาร และบัตรเดินทางเวียงเหนืออย่างปลอดภัย
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] rounded-xl border border-emerald-400/60 bg-stone-950 hover:bg-stone-900 px-3.5 py-1.5 font-lanna-ui text-sm font-bold text-emerald-100 cursor-pointer"
          >
            ปิด
          </button>
        </div>

        {/* 3 Account Balances */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-amber-400/50 bg-stone-950/75 p-3 text-center">
            <div className="font-lanna-ui text-[11px] font-semibold text-amber-200/85">💵 เงินสด</div>
            <div className="font-lanna-ui text-lg sm:text-xl font-bold text-amber-300 tabular-nums mt-0.5">
              ฿{cash.toLocaleString()}
            </div>
          </div>
          <div className="rounded-2xl border border-emerald-400/60 bg-emerald-950/55 p-3 text-center">
            <div className="font-lanna-ui text-[11px] font-semibold text-emerald-200/85">🏦 ธนาคาร</div>
            <div className="font-lanna-ui text-lg sm:text-xl font-bold text-emerald-300 tabular-nums mt-0.5">
              ฿{bank.toLocaleString()}
            </div>
          </div>
          <div className="rounded-2xl border border-sky-400/60 bg-sky-950/50 p-3 text-center">
            <div className="font-lanna-ui text-[11px] font-semibold text-sky-200/85">
              💳 บัตร {cardActive ? '' : '(ระงับ)'}
            </div>
            <div className="font-lanna-ui text-lg sm:text-xl font-bold text-sky-300 tabular-nums mt-0.5">
              ฿{card.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Amount Selector */}
        <div className="rounded-2xl border border-emerald-500/35 bg-stone-950/60 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="bank-amt-input" className="font-lanna-ui text-xs font-bold text-emerald-200">
              ระบุจำนวนเงิน (บาท)
            </label>
            <input
              id="bank-amt-input"
              type="number"
              min={1}
              step={10}
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              className="w-32 rounded-xl border border-emerald-500/55 bg-stone-900 px-3 py-1.5 text-right font-lanna-ui text-sm font-bold text-amber-200 tabular-nums focus:outline-none focus:border-emerald-300"
            />
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {QUICK_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setAmountStr(String(amt))}
                className="rounded-lg border border-emerald-500/45 bg-emerald-950/60 hover:bg-emerald-800/70 py-1.5 font-lanna-ui text-xs font-bold text-emerald-100 tabular-nums cursor-pointer"
              >
                ฿{amt}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAmountStr(String(Math.max(cash, bank, card, 100)))}
              className="rounded-lg border border-amber-400/50 bg-amber-950/60 hover:bg-amber-800/60 py-1.5 font-lanna-ui text-xs font-bold text-amber-200 cursor-pointer"
            >
              ทั้งหมด
            </button>
          </div>
        </div>

        {/* Transfer Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="bank-deposit-btn"
            disabled={parsedAmount <= 0 || cash < parsedAmount}
            onClick={() => onTransfer('deposit', parsedAmount)}
            className="min-h-[48px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-800 disabled:text-stone-500 px-3 py-2.5 font-lanna-ui text-xs sm:text-sm font-bold text-stone-950 cursor-pointer disabled:cursor-not-allowed transition-transform active:scale-95"
          >
            📥 ฝากเงินสด → ธนาคาร
          </button>
          <button
            type="button"
            data-testid="bank-withdraw-btn"
            disabled={parsedAmount <= 0 || bank < parsedAmount}
            onClick={() => onTransfer('withdraw', parsedAmount)}
            className="min-h-[48px] rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-800 disabled:text-stone-500 px-3 py-2.5 font-lanna-ui text-xs sm:text-sm font-bold text-stone-950 cursor-pointer disabled:cursor-not-allowed transition-transform active:scale-95"
          >
            📤 ถอนเงินสด ← ธนาคาร
          </button>
          <button
            type="button"
            data-testid="bank-topup-card-btn"
            disabled={parsedAmount <= 0 || bank < parsedAmount}
            onClick={() => onTransfer('topup_card', parsedAmount)}
            className="min-h-[48px] rounded-2xl bg-sky-400 hover:bg-sky-300 disabled:bg-stone-800 disabled:text-stone-500 px-3 py-2.5 font-lanna-ui text-xs sm:text-sm font-bold text-stone-950 cursor-pointer disabled:cursor-not-allowed transition-transform active:scale-95"
          >
            💳 เติมเงินเข้าบัตร
          </button>
          <button
            type="button"
            data-testid="bank-card-to-bank-btn"
            disabled={parsedAmount <= 0 || card < parsedAmount}
            onClick={() => onTransfer('card_to_bank', parsedAmount)}
            className="min-h-[48px] rounded-2xl border border-sky-400/60 bg-sky-950/70 hover:bg-sky-900/70 disabled:bg-stone-800 disabled:text-stone-500 px-3 py-2.5 font-lanna-ui text-xs sm:text-sm font-bold text-sky-100 cursor-pointer disabled:cursor-not-allowed transition-transform active:scale-95"
          >
            ↩ โอนจากบัตร → ธนาคาร
          </button>
        </div>

        {/* Card Security Toggle */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 bg-stone-950/60 px-4 py-3">
          <div>
            <div className="font-lanna-ui text-sm font-bold text-emerald-100">
              สถานะบัตรเดินทางเวียงเหนือ
            </div>
            <div className="font-lanna-body text-xs text-emerald-100/75">
              {cardActive ? 'เปิดใช้งานอยู่ — ใช้จ่ายซื้อตั๋วรถไฟได้ทันที' : 'ระงับชั่วคราว — แตะเพื่อเปิดใช้งานใหม่'}
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleCardActive}
            className={`shrink-0 rounded-xl px-3.5 py-2 font-lanna-ui text-xs font-bold cursor-pointer ${
              cardActive
                ? 'border border-rose-400/70 bg-rose-950/60 text-rose-200 hover:bg-rose-900/70'
                : 'border border-emerald-400 bg-emerald-500 text-stone-950 hover:bg-emerald-400'
            }`}
          >
            {cardActive ? 'ระงับบัตร' : 'เปิดใช้บัตร'}
          </button>
        </div>
      </div>
    </div>
  );
};
