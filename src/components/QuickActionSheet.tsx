import React from 'react';
import { X } from 'lucide-react';

export interface QuickActionItem {
  id: string;
  labelTh: string;
  subTh?: string;
  icon: string;
  accentClass?: string;
  onSelect: () => void;
}

interface QuickActionSheetProps {
  open: boolean;
  titleTh: string;
  subtitleTh?: string;
  actions: QuickActionItem[];
  onClose: () => void;
}

export const QuickActionSheet: React.FC<QuickActionSheetProps> = ({
  open,
  titleTh,
  subtitleTh,
  actions,
  onClose,
}) => {
  if (!open || actions.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/35 backdrop-blur-[2px] p-3 pb-[max(env(safe-area-inset-bottom),16px)]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-amber-200/80 bg-[#fffdf8]/95 p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-amber-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">{titleTh}</h3>
            {subtitleTh && <p className="text-xs text-slate-600 mt-0.5">{subtitleTh}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-500 hover:bg-amber-100 active:scale-95"
            aria-label="ปิดเมนู"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3 flex flex-col gap-2">
          {actions.slice(0, 4).map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => {
                act.onSelect();
                onClose();
              }}
              className={`flex items-center gap-3 w-full rounded-2xl px-4 py-3 text-left transition active:scale-[0.98] border ${
                act.accentClass ??
                'bg-amber-50 hover:bg-amber-100 border-amber-200 text-slate-900'
              }`}
            >
              <span className="text-xl shrink-0">{act.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold truncate">{act.labelTh}</span>
                {act.subTh && <span className="block text-[11px] opacity-80 truncate">{act.subTh}</span>}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
