import React, { useEffect } from 'react';
import { getTrainStationStatus } from '../game/rules';
import { WeatherType, ZoneId } from '../game/types';
import { TRAIN_ROUTE_ORDER, TRAIN_STATIONS } from '../game/worldData';

interface TrainStationModalProps {
  currentZone: ZoneId;
  gameMinutes: number;
  weather: WeatherType;
  baht: number;
  onTravel: (targetZone: ZoneId, fareBaht: number) => void;
  onClose: () => void;
}

export const TrainStationModal: React.FC<TrainStationModalProps> = ({
  currentZone,
  gameMinutes,
  weather,
  baht,
  onTravel,
  onClose,
}) => {
  const originStation = TRAIN_STATIONS[currentZone];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      data-testid="train-station-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(8, 12, 18, 0.78)' }}
    >
      <div
        className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-amber-400/90 shadow-2xl p-5 sm:p-6 space-y-4"
        style={{ backgroundColor: '#1a120b', WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-amber-500/35 pb-3">
          <div>
            <h2 className="font-lanna-title text-2xl sm:text-3xl font-bold text-amber-300 leading-snug">
              🚂 {originStation.stationNameTh}
            </h2>
            <p className="font-lanna-body text-xs sm:text-sm text-amber-100/85">
              {originStation.descriptionTh}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="rounded-xl border border-amber-500/50 bg-stone-950 px-3 py-1.5 font-lanna-ui text-sm font-bold text-amber-300 tabular-nums">
              ฿{baht.toLocaleString()}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-xl border border-amber-500/70 bg-stone-900 hover:bg-stone-800 px-3.5 py-1.5 font-lanna-ui text-sm font-bold text-amber-200 cursor-pointer"
            >
              ปิด
            </button>
          </div>
        </div>

        {/* Visual Connected 7-Station Railway Route Diagram */}
        <div className="rounded-2xl border border-amber-500/40 bg-stone-950/80 p-3.5 overflow-x-auto lanna-scroll">
          <div className="font-lanna-ui text-xs font-bold text-amber-300 mb-2.5">
            แผนผังเส้นทางรถไฟสายเหนือ (เชื่อมครบ ๘ สถานี)
          </div>
          <div className="flex items-center min-w-[640px] justify-between relative px-2 py-2">
            <div className="absolute left-5 right-5 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-amber-500/50" />
            {TRAIN_ROUTE_ORDER.map((zId) => {
              const st = TRAIN_STATIONS[zId];
              const isHere = zId === currentZone;
              return (
                <div key={zId} className="relative z-10 flex flex-col items-center gap-1 text-center w-[76px]">
                  <span
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      isHere ? 'border-white scale-125 shadow-lg' : 'border-amber-200'
                    }`}
                    style={{ backgroundColor: st.lineColorHex }}
                  />
                  <span
                    className={`font-lanna-ui text-[11px] leading-tight font-bold ${
                      isHere ? 'text-amber-300' : 'text-amber-100/85'
                    }`}
                  >
                    {st.shortNameTh}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Station Ticket List */}
        <div className="space-y-2.5">
          {TRAIN_ROUTE_ORDER.map((zoneId) => {
            const st = TRAIN_STATIONS[zoneId];
            const status = getTrainStationStatus(zoneId, currentZone, gameMinutes, weather);
            const isHere = zoneId === currentZone;
            const canAfford = baht >= st.fareBaht;
            const canBoard = status.allowed && !isHere && canAfford;

            return (
              <div
                key={zoneId}
                className={`rounded-2xl border-2 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isHere
                    ? 'border-emerald-400/80 bg-emerald-950/35'
                    : canBoard
                    ? 'border-amber-600/70 bg-stone-900/90'
                    : 'border-stone-700 bg-stone-950/75 opacity-80'
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: st.lineColorHex }}
                    />
                    <span className="font-lanna-ui text-base font-bold text-amber-100">
                      {st.stationNameTh}
                    </span>
                    {isHere && (
                      <span className="rounded-md bg-emerald-500/25 border border-emerald-400/60 px-2 py-0.5 font-lanna-ui text-xs font-bold text-emerald-300">
                        สถานีปัจจุบัน
                      </span>
                    )}
                  </div>
                  <p className="font-lanna-body text-xs sm:text-sm text-amber-100/80">
                    {st.descriptionTh}
                  </p>
                  {!status.allowed && !isHere && (
                    <div className="font-lanna-ui text-xs font-bold text-rose-300">
                      ⛔ {status.reasonTh}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="rounded-xl bg-stone-950 border border-amber-500/45 px-3 py-1.5 font-lanna-ui text-sm font-bold text-amber-300 tabular-nums">
                    {st.fareBaht === 0 ? 'ฟรี' : `฿${st.fareBaht}`}
                  </span>
                  <button
                    type="button"
                    disabled={!canBoard}
                    onClick={() => onTravel(zoneId, st.fareBaht)}
                    className={`min-h-[44px] rounded-xl px-4 py-2 font-lanna-ui text-sm font-bold whitespace-nowrap transition-transform active:scale-95 ${
                      isHere
                        ? 'bg-stone-800 text-stone-400 cursor-default'
                        : canBoard
                        ? 'bg-amber-400 hover:bg-amber-300 text-stone-950 border border-amber-100 cursor-pointer'
                        : 'bg-stone-800 text-stone-400 cursor-not-allowed'
                    }`}
                  >
                    {isHere
                      ? 'อยู่ที่นี่'
                      : !status.allowed
                      ? 'ปิดให้บริการ'
                      : !canAfford
                      ? 'เงินไม่พอ'
                      : 'ขึ้นรถไฟเดินทาง!'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
