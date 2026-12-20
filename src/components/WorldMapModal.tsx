import React from 'react';
import { LANNA_ZONE_ART } from '../game/artwork';
import { UI_LOCALE } from '../game/localization';
import { isZoneAccessible } from '../game/rules';
import { WeatherType, ZoneId } from '../game/types';
import { TRAIN_ROUTE_ORDER, TRAIN_STATIONS, ZONE_CLUSTERS, ZONES } from '../game/worldData';

interface WorldMapModalProps {
  currentZone: ZoneId;
  gameMinutes: number;
  weather: WeatherType;
  onSelectZone: (zone: ZoneId) => void;
  onClose: () => void;
}

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  currentZone,
  gameMinutes,
  weather,
  onSelectZone,
  onClose,
}) => {
  const t = UI_LOCALE.worldMap;
  const currentStation = TRAIN_STATIONS[currentZone];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" style={{ backgroundColor: 'rgba(10, 6, 4, 0.90)' }}>
      <div
        className="w-full max-w-5xl max-h-[90vh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-amber-400 p-5 sm:p-6 md:p-8 shadow-2xl"
        style={{ backgroundColor: 'rgba(26, 15, 9, 0.99)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/40 pb-4 mb-4">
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
            className="self-start sm:self-auto shrink-0 rounded-xl border-2 border-amber-400 bg-stone-900 hover:bg-amber-800 px-5 py-2 font-lanna-ui text-lg sm:text-xl font-bold text-amber-100 cursor-pointer"
          >
            {t.closeBtn}
          </button>
        </div>

        {/* Connected Northern Lanna Railway Route Banner */}
        <div className="mb-5 rounded-2xl border-2 border-amber-500/60 bg-stone-950/85 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-lanna-ornate text-lg sm:text-xl font-bold text-amber-300">
              🚂 เดินทางข้ามพื้นที่ด้วยรถไฟสายล้านนา (เชื่อมครบ ๘ สถานี)
            </div>
            <span className="rounded-lg border border-emerald-400/60 bg-emerald-950/70 px-3 py-1 font-lanna-ui text-xs sm:text-sm font-bold text-emerald-200">
              สถานีใกล้สุด: {currentStation.stationNameTh}
            </span>
          </div>
          <p className="font-lanna-body text-xs sm:text-sm text-amber-100/85">
            เดินไปที่ <strong>ชานชาลารถไฟ</strong> ทางทิศใต้ของแต่ละพื้นที่แล้วกด <strong>[E]</strong> เพื่อซื้อตั๋วขึ้นขบวนรถไฟเดินทางไปยังสถานีอื่น!
          </p>
          <div className="flex items-center overflow-x-auto lanna-scroll pt-2 pb-1">
            <div className="flex items-center min-w-[640px] w-full justify-between relative px-2">
              <div className="absolute left-6 right-6 top-2.5 h-1.5 rounded-full bg-amber-500/50" />
              {TRAIN_ROUTE_ORDER.map((zId) => {
                const st = TRAIN_STATIONS[zId];
                const isHere = zId === currentZone;
                return (
                  <div key={zId} className="relative z-10 flex flex-col items-center gap-1 w-[78px] text-center">
                    <span
                      className={`w-5 h-5 rounded-full border-2 ${isHere ? 'border-white scale-125' : 'border-amber-200'}`}
                      style={{ backgroundColor: st.lineColorHex }}
                    />
                    <span className={`font-lanna-ui text-[11px] font-bold leading-tight ${isHere ? 'text-amber-300' : 'text-amber-100/85'}`}>
                      {st.shortNameTh}
                    </span>
                    <span className="font-lanna-ui text-[10px] text-amber-200/75 tabular-nums">
                      {st.fareBaht === 0 ? 'ฟรี' : `฿${st.fareBaht}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {ZONE_CLUSTERS.map((cluster) => (
            <div key={cluster.id} className="space-y-3">
              <div
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5"
                style={{ borderColor: cluster.accentHex, backgroundColor: 'rgba(15, 10, 8, 0.72)' }}
              >
                <div className="font-lanna-ornate text-xl font-bold text-amber-200">{cluster.titleTh}</div>
                <div className="font-lanna-body text-xs sm:text-sm text-amber-100/80">{cluster.subtitleTh}</div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cluster.zones.map((zId) => {
                  const cfg = ZONES[zId];
                  const st = TRAIN_STATIONS[zId];
                  const access = isZoneAccessible(zId, gameMinutes, weather);
                  const isHere = currentZone === zId;

                  return (
                    <div
                      key={zId}
                      className={`rounded-2xl border-2 p-5 flex flex-col justify-between gap-3 ${
                        isHere
                          ? 'border-emerald-400 bg-emerald-950/50'
                          : access.allowed
                          ? 'border-amber-500/60 bg-stone-900/90'
                          : 'border-rose-700/70 bg-rose-950/35'
                      }`}
                    >
                      <div>
                        <div className="relative mb-3 h-32 w-full overflow-hidden rounded-xl border border-amber-500/40 bg-gradient-to-br from-amber-950 to-stone-900">
                          <img
                            src={LANNA_ZONE_ART[zId]}
                            alt={cfg.nameTh}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-center"
                          />
                          <div
                            className="absolute inset-0"
                            style={{ background: 'linear-gradient(to top, rgba(20,10,6,0.85) 5%, rgba(20,10,6,0.12) 60%, transparent 100%)' }}
                          />
                          <span
                            className="absolute bottom-2 left-2.5 rounded-lg border border-amber-200/70 px-2.5 py-0.5 font-lanna-ui text-xs font-bold text-white shadow"
                            style={{ backgroundColor: st.lineColorHex }}
                          >
                            🚂 {st.stationNameTh}
                          </span>
                          {isHere && (
                            <span className="absolute top-2.5 right-2.5 rounded-lg bg-emerald-600 px-3 py-1 font-lanna-ui text-sm font-bold text-white shadow">
                              {t.hereBadge}
                            </span>
                          )}
                        </div>
                        <h3 className="font-lanna-ornate text-2xl font-bold text-amber-300 leading-relaxed pt-1">{cfg.nameTh}</h3>
                        <div className="font-lanna-ui text-base font-semibold text-amber-200 mt-0.5">{cfg.subtitleTh}</div>
                        <p className="font-lanna-body text-base text-amber-50/90 mt-2">{cfg.descriptionTh}</p>
                      </div>

                      {!access.allowed ? (
                        <div className="rounded-xl border border-rose-500/60 bg-rose-950/80 px-4 py-2.5 font-lanna-ui text-base text-rose-200">
                          ⛔ {access.reasonTh}
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isHere}
                          onClick={() => onSelectZone(zId)}
                          className={`rounded-xl px-4 py-2.5 font-lanna-ui text-sm sm:text-base font-bold transition-transform active:scale-95 ${
                            isHere
                              ? 'bg-stone-700 text-stone-400 cursor-default'
                              : 'bg-amber-900/80 hover:bg-amber-700 border border-amber-400/80 text-amber-100 cursor-pointer'
                          }`}
                        >
                          {isHere ? t.exploringBtn : `🚂 ขึ้นรถไฟที่ ${currentStation.shortNameTh} (฿${st.fareBaht})`}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
