import React, { useEffect, useRef, useState } from 'react';
import { CATALOG_BY_ID } from '../game/catalog';
import { UI_LOCALE } from '../game/localization';
import { formatGameTimeTh, getActiveRealWorldFestival, getCareerDisplayLabel, getMoodMetaTh, getTimePhase, isCareerOpenNow, QuestWaypointInfo } from '../game/rules';
import { PlayerProgress, WeatherType, ZoneId } from '../game/types';
import { CAREERS, VEHICLES, ZONES } from '../game/worldData';
import { ProjectedLabel } from '../three/engine';
import { InteractableTarget } from '../three/zoneBuilders';
import { useProcessedSignature } from '../utils/signature';

interface HudOverlayProps {
  progress: PlayerProgress;
  hudCollapsed: boolean;
  onToggleHud: () => void;
  nearbyTarget: InteractableTarget | null;
  labels: ProjectedLabel[];
  ghostWarning: string | null;
  ghostAlert: number;
  isSwimming: boolean;
  isSitting?: boolean;
  onStandUp?: () => void;
  mountedVehicle: boolean;
  toastMessage: string | null;
  musicMuted: boolean;
  trackNameTh: string;
  peerCount: number;
  questGuide: QuestWaypointInfo | null;
  questGuideEnabled: boolean;
  onToggleQuestGuide: () => void;
  onTravelQuestZone: (zone: ZoneId) => void;
  onInteract: (target: InteractableTarget) => void;
  onOpenModal: (modal: 'map' | 'wardrobe' | 'catalog' | 'career' | 'multiplayer' | 'music' | 'pause' | 'dealership' | 'friends' | 'bike_rental' | 'passport' | 'bank') => void;
  weatherBanner: string | null;
  micEnabled: boolean;
  onToggleMic: () => void;
  onCapturePhoto: () => void;
  ridingBicycle?: boolean;
  onDismountBicycle?: () => void;
  onToggleVehicleMount: () => void;
  onToggleEngineStart: () => void;
  onDriveControl: (patch: Partial<{ forward: boolean; back: boolean; left: boolean; right: boolean }>) => void;
  onToggleHeadlights: () => void;
  onHonkHorn: () => void;
  onDropHeldItem: () => void;
  onToggleWeather: (w: WeatherType) => void;
  onToggleIncense: () => void;
  onResetCamera: () => void;
  onZoom: (delta: number) => void;
  onJoystickMove: (x: number, y: number) => void;
  onToggleMute: () => void;
  onToggleGraphicsQuality?: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  progress,
  hudCollapsed,
  onToggleHud,
  nearbyTarget,
  labels,
  ghostWarning,
  ghostAlert,
  isSwimming,
  isSitting = false,
  onStandUp,
  mountedVehicle,
  toastMessage,
  musicMuted,
  peerCount,
  questGuide,
  questGuideEnabled,
  onToggleQuestGuide,
  onTravelQuestZone,
  onInteract,
  onOpenModal,
  weatherBanner,
  micEnabled,
  onToggleMic,
  onCapturePhoto,
  ridingBicycle = false,
  onDismountBicycle,
  onToggleVehicleMount,
  onToggleEngineStart,
  onDriveControl,
  onToggleHeadlights,
  onHonkHorn,
  onDropHeldItem,
  onToggleWeather,
  onToggleIncense,
  onResetCamera,
  onZoom,
  onJoystickMove,
  onToggleMute,
  onToggleGraphicsQuality,
}) => {
  const [showJoystick, setShowJoystick] = useState(true);
  const [showSchedule, setShowSchedule] = useState(false);
  const signature = useProcessedSignature();
  const joyRef = useRef<HTMLDivElement | null>(null);
  const joyPointerId = useRef<number | null>(null);
  const [joyOffset, setJoyOffset] = useState({ x: 0, y: 0 });

  const t = UI_LOCALE.hud;
  const zoneCfg = ZONES[progress.currentZone];
  const timePhase = getTimePhase(progress.gameMinutes);
  const moodMeta = getMoodMetaTh(progress.playerMood ?? 'normal');
  const careerDisplay = getCareerDisplayLabel(progress.activeCareerId);
  const currentCareerShift = careerDisplay.career ? isCareerOpenNow(careerDisplay.career, progress.gameMinutes) : null;
  const activeFestival = getActiveRealWorldFestival();
  const activeVeh = progress.activeVehicleId ? VEHICLES.find((v) => v.id === progress.activeVehicleId) : null;
  const heldItem = progress.heldItemId ? CATALOG_BY_ID[progress.heldItemId] : null;
  void ghostWarning;
  void ghostAlert;

  const updateJoyAt = (clientX: number, clientY: number) => {
    if (!joyRef.current) return;
    const rect = joyRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const maxR = Math.max(30, rect.width * 0.36);
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const ox = Math.cos(ang) * clamped;
    const oy = Math.sin(ang) * clamped;
    setJoyOffset({ x: ox, y: oy });
    const norm = clamped / maxR;
    const deadzone = 0.08;
    if (norm < deadzone) {
      onJoystickMove(0, 0);
    } else {
      const scaled = (norm - deadzone) / (1 - deadzone);
      onJoystickMove(Math.cos(ang) * scaled, Math.sin(ang) * scaled);
    }
  };

  const resetJoy = (e?: React.PointerEvent<HTMLDivElement>) => {
    if (e && joyPointerId.current !== null && joyPointerId.current !== e.pointerId) return;
    if (e && joyPointerId.current !== null) {
      try {
        e.currentTarget.releasePointerCapture?.(joyPointerId.current);
      } catch {
        // ignore if already released
      }
    }
    joyPointerId.current = null;
    setJoyOffset({ x: 0, y: 0 });
    onJoystickMove(0, 0);
  };

  useEffect(() => {
    const clearStuck = (ev: PointerEvent) => {
      if (joyPointerId.current === null || joyPointerId.current === ev.pointerId) {
        joyPointerId.current = null;
        setJoyOffset({ x: 0, y: 0 });
        onJoystickMove(0, 0);
      }
    };
    const clearOnBlur = () => {
      joyPointerId.current = null;
      setJoyOffset({ x: 0, y: 0 });
      onJoystickMove(0, 0);
    };
    window.addEventListener('pointerup', clearStuck);
    window.addEventListener('pointercancel', clearStuck);
    window.addEventListener('blur', clearOnBlur);
    return () => {
      window.removeEventListener('pointerup', clearStuck);
      window.removeEventListener('pointercancel', clearStuck);
      window.removeEventListener('blur', clearOnBlur);
    };
  }, [onJoystickMove]);

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    joyPointerId.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // ignore on unsupported touch environments
    }
    updateJoyAt(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    updateJoyAt(e.clientX, e.clientY);
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Subtle Hand-Drawn Creator Signature Preview (toggleable in Settings; always enabled on Passport & exported photos) */}
      {(progress.showWatermark ?? true) && (
        <div
          data-testid="wavedev-watermark"
          className="fixed bottom-12 right-3 pointer-events-none z-20 flex flex-col items-end"
          style={{ opacity: 0.42, filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.85))' }}
        >
          {signature ? (
            <img
              src={signature.lightDataUrl}
              alt="Wavedev.studio"
              className="h-9 sm:h-10 w-auto max-w-[140px] object-contain select-none"
              draggable={false}
            />
          ) : (
            <span className="font-lanna-ui text-[11px] sm:text-xs font-semibold tracking-wider text-amber-100">
              Wavedev.studio
            </span>
          )}
        </div>
      )}

      {/* Bicycle Dismount Pill */}
      {ridingBicycle && onDismountBicycle && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
          <button
            type="button"
            onClick={onDismountBicycle}
            className="rounded-2xl border-2 border-sky-300 bg-sky-950/95 hover:bg-sky-900 px-4 py-2 font-lanna-ui text-xs sm:text-sm font-bold text-sky-100 shadow-2xl cursor-pointer"
          >
            🚲 กำลังปั่นจักรยาน • กดเพื่อลงจากรถ [V]
          </button>
        </div>
      )}

      {/* Sitting Stand-Up Pill */}
      {isSitting && onStandUp && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
          <button
            type="button"
            data-testid="stand-up-btn"
            onClick={onStandUp}
            className="rounded-2xl border-2 border-amber-300 bg-amber-950/95 hover:bg-amber-900 px-4 py-2 font-lanna-ui text-xs sm:text-sm font-bold text-amber-100 shadow-2xl cursor-pointer"
          >
            🪑 กำลังนั่งพักผ่อน • กดลุกขึ้นหรือเดินต่อ
          </button>
        </div>
      )}

      {/* Minimal Floating 3D World Nameplates */}
      {labels.map((lbl) => (
        <div
          key={lbl.id}
          style={{ left: lbl.x, top: lbl.y, transform: 'translate(-50%, -100%)' }}
          className="fixed pointer-events-none text-center"
        >
          {lbl.chatMsg && (
            <div
              className="mb-1 rounded-xl border border-amber-300 px-2.5 py-0.5 text-sm font-lanna-ui text-amber-50 shadow-md"
              style={{ backgroundColor: 'rgba(20, 12, 8, 0.92)' }}
            >
              {lbl.chatMsg}
            </div>
          )}
          <div
            className={`rounded-lg border px-2 py-0.5 text-xs sm:text-sm font-lanna-ui font-bold shadow ${
              lbl.kind === 'ghost'
                ? 'border-rose-400 bg-rose-950/90 text-rose-100'
                : lbl.kind === 'peer'
                ? 'border-emerald-300 bg-emerald-950/90 text-emerald-100'
                : lbl.kind === 'player'
                ? 'border-sky-300/80 bg-sky-950/85 text-sky-100'
                : lbl.kind === 'dog'
                ? 'border-yellow-300 bg-amber-950/90 text-yellow-200'
                : lbl.kind === 'house'
                ? 'border-emerald-400 bg-stone-950/90 text-emerald-200'
                : 'border-amber-400/75 bg-stone-950/85 text-amber-100'
            }`}
          >
            {lbl.text}
          </div>
        </div>
      ))}

      {/* Ghost warning banner removed for cozy exploration */}

      {/* Compact Toast Notification */}
      {toastMessage && (
        <div className="fixed top-36 sm:top-16 right-2.5 sm:right-3 pointer-events-none z-30 max-w-[88vw] sm:max-w-sm">
          <div
            className="rounded-xl border border-amber-400/90 px-3.5 py-2 font-lanna-ui text-xs sm:text-sm font-semibold text-amber-100 shadow-xl"
            style={{ backgroundColor: 'rgba(28, 15, 9, 0.92)' }}
          >
            {toastMessage}
          </div>
        </div>
      )}

      {/* Dynamic Weather Notification Banner (Rain / Cold alert) */}
      {weatherBanner && (
        <div
          data-testid="weather-banner"
          className="fixed top-24 sm:top-14 left-1/2 -translate-x-1/2 pointer-events-none z-30 max-w-[92vw]"
        >
          <div
            className="rounded-xl border border-sky-300/80 px-3.5 py-1.5 font-lanna-ui text-xs sm:text-sm font-bold text-sky-100 shadow-lg text-center"
            style={{ backgroundColor: 'rgba(12, 34, 62, 0.88)' }}
          >
            {weatherBanner}
          </div>
        </div>
      )}

      {/* Compact Top-Right Utility Toggle + Friend-Only Mic */}
      <div className="fixed top-2 right-2 z-30 flex items-center gap-1 pointer-events-auto">
        <button
          type="button"
          data-testid="hud-mic-btn"
          onClick={onToggleMic}
          aria-label={micEnabled ? 'ปิดไมโครโฟนคุยกับเพื่อน' : 'เปิดไมโครโฟนคุยกับเพื่อน'}
          className={`rounded-xl border px-2.5 py-1 font-lanna-ui text-xs sm:text-sm font-bold shadow cursor-pointer ${
            micEnabled
              ? 'border-emerald-300 bg-emerald-600 text-white'
              : 'border-amber-500/70 bg-stone-950/88 text-amber-100'
          }`}
        >
          {micEnabled ? '🎙️' : '🔇🎤'}
        </button>
        {onToggleGraphicsQuality && (
          <button
            type="button"
            data-testid="gfx-quality-toggle"
            onClick={onToggleGraphicsQuality}
            aria-label="สลับคุณภาพกราฟิก Low/High"
            className={`rounded-xl border px-2.5 py-1 font-lanna-ui text-xs sm:text-sm font-bold shadow cursor-pointer ${
              (progress.graphicsQuality ?? 'high') === 'low'
                ? 'border-emerald-400/80 bg-emerald-950/90 text-emerald-200'
                : 'border-amber-400/80 bg-stone-950/88 text-amber-200'
            }`}
          >
            {(progress.graphicsQuality ?? 'high') === 'low' ? '⚡ Low' : '✨ High'}
          </button>
        )}
        <button
          type="button"
          onClick={onToggleHud}
          aria-label={hudCollapsed ? t.showBarAria : t.hideBarAria}
          className="rounded-xl border border-amber-400/80 bg-stone-950/88 hover:bg-amber-900/90 px-2.5 py-1 font-lanna-ui text-xs sm:text-sm font-bold text-amber-200 shadow cursor-pointer"
        >
          {hudCollapsed ? t.showBarBtn : t.hideBarBtn}
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={t.muteAria}
          className="rounded-xl border border-amber-500/70 bg-stone-950/88 px-2.5 py-1 font-lanna-ui text-xs sm:text-sm text-amber-100 shadow cursor-pointer"
        >
          {musicMuted ? '🔇' : '🎵'}
        </button>
        <button
          type="button"
          onClick={() => onOpenModal('pause')}
          aria-label={t.pauseAria}
          className="rounded-xl border border-amber-500/70 bg-stone-950/88 px-2.5 py-1 font-lanna-ui text-xs sm:text-sm font-bold text-amber-100 shadow cursor-pointer"
        >
          ⏸
        </button>
      </div>

      {/* === ULTRA-MINIMAL TOP STATUS BAR === */}
      <div className="fixed top-10 sm:top-2 left-2 right-2 sm:right-[15.5rem] z-20 flex flex-col items-start gap-1 pointer-events-none">
        <div
          aria-hidden={hudCollapsed}
          className={`w-fit max-w-full flex flex-wrap sm:flex-nowrap items-center gap-1.5 rounded-xl border border-amber-500/65 px-2.5 py-1 shadow-lg transition-all duration-300 ${
            hudCollapsed ? 'opacity-0 -translate-y-6 pointer-events-none' : 'opacity-100 translate-y-0 pointer-events-auto'
          }`}
          style={{ backgroundColor: 'rgba(20, 11, 7, 0.84)' }}
        >
          <div className="pr-2 border-r border-amber-500/25 min-w-0 shrink-0 max-w-[165px] sm:max-w-[205px]">
            <div className="font-lanna-ornate text-xs sm:text-sm font-bold text-amber-300 leading-tight truncate">
              {zoneCfg.nameTh}
            </div>
            <div className="font-lanna-ui text-[10px] sm:text-[11px] text-amber-100/85 tabular-nums truncate">
              ด.{progress.dayCount} • {formatGameTimeTh(progress.gameMinutes)} • {timePhase.labelTh}
            </div>
          </div>

          <button
            type="button"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => onOpenModal('map')}
            className="rounded-lg border border-amber-300 bg-amber-500 hover:bg-amber-400 px-2 py-0.5 font-lanna-ui text-xs font-bold text-stone-950 shrink-0 whitespace-nowrap"
          >
            {t.mapBtn}
          </button>

          <div className="flex items-center gap-1.5 px-1 border-l border-amber-500/25 shrink-0">
            <span
              data-testid="hud-level-badge"
              className="rounded-md border border-amber-400/60 bg-amber-950/85 px-1.5 py-0.5 font-lanna-ui text-[11px] font-bold text-amber-200 tabular-nums shrink-0"
            >
              Lv.{progress.level ?? 1}
            </span>
            <div className="font-lanna-ui text-xs sm:text-sm font-bold text-amber-300 tabular-nums">
              {UI_LOCALE.common.currencySymbol}{Math.round(progress.baht).toLocaleString()}
            </div>
            <div className="hidden sm:flex items-center gap-1">
              <span className="font-lanna-ui text-[11px] text-emerald-300 tabular-nums">⚡{Math.round(progress.energy)}%</span>
              <div className="w-10 h-1.5 rounded-full bg-stone-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${Math.max(0, Math.min(100, progress.energy))}%` }}
                />
              </div>
            </div>
            <span className={`hidden md:inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-lanna-ui text-[11px] font-bold shrink-0 ${moodMeta.badgeClass}`}>
              <span>{moodMeta.emoji}</span>
            </span>
          </div>

          <div
            data-testid="hud-career-badge"
            className={`hidden lg:block font-lanna-ui text-xs font-semibold px-1.5 border-l border-amber-500/25 truncate max-w-[160px] ${
              careerDisplay.isUnemployed ? 'text-stone-300' : 'text-amber-100'
            }`}
          >
            {careerDisplay.career ? `${careerDisplay.career.badgeIcon} ${careerDisplay.labelTh}` : `🆓 ${careerDisplay.labelTh}`}
          </div>

          <div className="hidden xl:flex items-center pl-1 border-l border-amber-500/25 shrink-0">
            <select
              aria-label={t.weatherAria}
              tabIndex={hudCollapsed ? -1 : 0}
              value={progress.weather}
              onChange={(e) => onToggleWeather(e.target.value as WeatherType)}
              className="rounded-lg border border-amber-500/45 bg-stone-900 px-1.5 py-0.5 font-lanna-ui text-[11px] text-amber-100 max-w-[125px]"
            >
              {(Object.keys(t.weatherOptions) as WeatherType[]).map((wKey) => (
                <option key={wKey} value={wKey}>
                  {t.weatherOptions[wKey]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sleek Quest Guide Pill */}
        {!hudCollapsed && questGuide && (
          <div data-testid="quest-guide-bar" className="pointer-events-auto max-w-full sm:max-w-lg">
            {questGuideEnabled ? (
              <div
                className="flex flex-wrap items-center gap-1.5 rounded-lg border border-amber-400/60 px-2 py-0.5 shadow"
                style={{ backgroundColor: 'rgba(24, 13, 8, 0.80)' }}
              >
                <span className="font-lanna-ui text-[11px] sm:text-xs font-bold text-amber-300">
                  🧭 {questGuide.quest.titleTh} → {questGuide.targetNameTh}
                </span>
                {!questGuide.inCurrentZone && (
                  <button
                    type="button"
                    onClick={() => onTravelQuestZone(questGuide.zone)}
                    className="rounded-md bg-emerald-600 hover:bg-emerald-500 px-2 py-0.5 font-lanna-ui text-[11px] font-bold text-white"
                  >
                    🚀 {ZONES[questGuide.zone].nameTh}
                  </button>
                )}
                <button
                  type="button"
                  data-testid="toggle-quest-guide-btn"
                  onClick={onToggleQuestGuide}
                  className="rounded-md border border-amber-500/45 bg-stone-900 hover:bg-stone-800 px-1.5 py-0.5 font-lanna-ui text-[11px] text-amber-200"
                >
                  ปิด
                </button>
              </div>
            ) : (
              <button
                type="button"
                data-testid="toggle-quest-guide-btn"
                onClick={onToggleQuestGuide}
                className="rounded-lg border border-amber-500/50 px-2.5 py-0.5 font-lanna-ui text-[11px] font-bold text-amber-200 shadow"
                style={{ backgroundColor: 'rgba(24, 13, 8, 0.78)' }}
              >
                {t.guideOnBtn}
              </button>
            )}
          </div>
        )}

        {/* Compact Job Schedule / Time-Slot Pill + Real-World Festival Badge */}
        {!hudCollapsed && (
          <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto max-w-full">
            <button
              type="button"
              data-testid="hud-schedule-pill"
              onClick={() => setShowSchedule((v) => !v)}
              className={`rounded-lg border px-2 py-0.5 font-lanna-ui text-[10px] sm:text-[11px] font-bold shadow cursor-pointer ${
                currentCareerShift
                  ? currentCareerShift.open
                    ? 'border-emerald-400/75 bg-emerald-950/88 text-emerald-200'
                    : 'border-amber-500/65 bg-stone-950/88 text-amber-200'
                  : 'border-amber-500/55 bg-stone-950/82 text-amber-100'
              }`}
            >
              {currentCareerShift
                ? `${currentCareerShift.open ? '🟢' : '🕒'} ${currentCareerShift.labelTh}`
                : '🕒 ตารางกะงาน'}
            </button>
            {activeFestival && (
              <span
                data-testid="hud-festival-badge"
                className="rounded-lg border px-2 py-0.5 font-lanna-ui text-[10px] sm:text-[11px] font-bold text-white shadow"
                style={{ borderColor: activeFestival.accentHex, backgroundColor: 'rgba(20, 14, 18, 0.85)' }}
              >
                {activeFestival.badgeIcon} {activeFestival.nameTh}
              </span>
            )}
          </div>
        )}

        {/* Expandable Compact Shift Schedule Card */}
        {!hudCollapsed && showSchedule && (
          <div
            data-testid="hud-schedule-drawer"
            className="pointer-events-auto w-[92vw] max-w-md max-h-[42dvh] overflow-y-auto lanna-scroll rounded-2xl border border-amber-400/75 p-3 shadow-2xl space-y-1.5"
            style={{ backgroundColor: 'rgba(20, 12, 8, 0.94)' }}
          >
            <div className="flex items-center justify-between border-b border-amber-500/30 pb-1.5 mb-1">
              <span className="font-lanna-ui text-xs font-bold text-amber-300">
                🕒 ตารางเวลากะงาน ({formatGameTimeTh(progress.gameMinutes)})
              </span>
              <button
                type="button"
                onClick={() => setShowSchedule(false)}
                className="rounded-md bg-stone-800 px-2 py-0.5 font-lanna-ui text-[10px] text-amber-100 cursor-pointer"
              >
                ปิด
              </button>
            </div>
            {CAREERS.map((c) => {
              const st = isCareerOpenNow(c, progress.gameMinutes);
              return (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-stone-900/80 px-2.5 py-1 text-[11px] font-lanna-ui"
                >
                  <span className="text-amber-100 truncate">
                    {c.badgeIcon} {c.nameTh}
                  </span>
                  <span
                    className={`shrink-0 font-bold tabular-nums ${
                      st.open ? 'text-emerald-300' : 'text-stone-400'
                    }`}
                  >
                    {st.open ? 'เปิดรับงาน' : 'พักกะ'} {c.shiftWindowTh}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Cold-Water Swimming Badge */}
        {isSwimming && !hudCollapsed && (
          <div className="pointer-events-none">
            <div className="rounded-lg border border-cyan-300 bg-cyan-950/90 px-2.5 py-0.5 font-lanna-ui text-xs font-bold text-cyan-100 shadow">
              {t.swimmingBadge}
            </div>
          </div>
        )}
      </div>

      {/* Sleek Focused Nearby Interactive Target Prompt (Only when close & facing) */}
      {nearbyTarget && (
        <div className="fixed bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 pointer-events-auto z-30 max-w-[82vw]">
          <button
            type="button"
            data-testid="interact-prompt-btn"
            onClick={() => onInteract(nearbyTarget)}
            className="rounded-xl border-2 border-amber-200 bg-amber-500/95 hover:bg-amber-400 px-4 py-1.5 sm:px-5 sm:py-2 shadow-xl transition-transform active:scale-95"
          >
            <div className="font-lanna-ornate text-sm sm:text-lg font-bold text-stone-950 truncate">
              [E] {nearbyTarget.labelTh}
            </div>
          </button>
        </div>
      )}

      {/* Held 3D Object Badge (Positioned cleanly above the Virtual Joystick) */}
      {heldItem && !hudCollapsed && (
        <div className="fixed bottom-44 sm:bottom-48 left-2.5 sm:left-4 pointer-events-auto z-20">
          <div
            className="flex items-center gap-2 rounded-xl border border-amber-400/85 px-2.5 py-1.5 shadow-lg"
            style={{ backgroundColor: 'rgba(28, 16, 9, 0.90)' }}
          >
            <div>
              <div className="font-lanna-ui text-[10px] text-amber-300">{t.holdingLabel}</div>
              <div className="font-lanna-ui text-xs sm:text-sm font-bold text-white">{heldItem.nameTh}</div>
            </div>
            <button
              type="button"
              onClick={onDropHeldItem}
              className="rounded-lg bg-rose-700 hover:bg-rose-600 px-2 py-0.5 font-lanna-ui text-xs font-bold text-white"
            >
              เก็บ
            </button>
          </div>
        </div>
      )}

      {/* Responsive Multi-Touch Virtual Joystick (Generous Grab Zone + Window Failsafe) */}
      {showJoystick && (
        <div
          ref={joyRef}
          data-testid="virtual-joystick"
          onPointerDown={handleJoyDown}
          onPointerMove={handleJoyMove}
          onPointerUp={resetJoy}
          onPointerCancel={resetJoy}
          className="fixed bottom-14 sm:bottom-16 left-2 sm:left-4 z-30 p-3 pointer-events-auto touch-none flex items-center justify-center"
        >
          <div
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 border-amber-400/80 flex items-center justify-center shadow-2xl pointer-events-none"
            style={{ backgroundColor: 'rgba(20, 11, 7, 0.52)' }}
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border border-amber-300/35 flex items-center justify-center">
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-white shadow-lg"
                style={{ transform: `translate(${joyOffset.x}px, ${joyOffset.y}px)` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Compact Vehicle Controls (Bottom-Right above dock) */}
      {activeVeh && !hudCollapsed && (
        <div
          className="fixed bottom-14 sm:bottom-16 right-2 sm:right-3 z-20 pointer-events-auto flex flex-col items-end gap-1"
        >
          {mountedVehicle && (
            <div
              className="flex items-center gap-1 rounded-xl border border-amber-400/75 px-1.5 py-1 shadow-lg"
              style={{ backgroundColor: 'rgba(24, 13, 8, 0.88)' }}
            >
              <button
                type="button"
                aria-label="เลี้ยวซ้าย"
                onPointerDown={() => onDriveControl({ left: true })}
                onPointerUp={() => onDriveControl({ left: false })}
                onPointerLeave={() => onDriveControl({ left: false })}
                onPointerCancel={() => onDriveControl({ left: false })}
                className="rounded-lg border border-amber-500/70 bg-stone-900 active:bg-amber-500 active:text-stone-950 px-2 py-1 font-lanna-ui text-xs font-bold text-amber-100"
              >
                ◀ ซ้าย
              </button>
              <button
                type="button"
                aria-label="เดินหน้า"
                onPointerDown={() => onDriveControl({ forward: true })}
                onPointerUp={() => onDriveControl({ forward: false })}
                onPointerLeave={() => onDriveControl({ forward: false })}
                onPointerCancel={() => onDriveControl({ forward: false })}
                className="rounded-lg border border-emerald-400/80 bg-emerald-900 active:bg-emerald-500 active:text-stone-950 px-2.5 py-1 font-lanna-ui text-xs font-bold text-emerald-100"
              >
                ▲ เดินหน้า
              </button>
              <button
                type="button"
                aria-label="ถอยหลัง"
                onPointerDown={() => onDriveControl({ back: true })}
                onPointerUp={() => onDriveControl({ back: false })}
                onPointerLeave={() => onDriveControl({ back: false })}
                onPointerCancel={() => onDriveControl({ back: false })}
                className="rounded-lg border border-rose-400/70 bg-rose-950 active:bg-rose-500 active:text-white px-2 py-1 font-lanna-ui text-xs font-bold text-rose-100"
              >
                ▼ ถอย
              </button>
              <button
                type="button"
                aria-label="เลี้ยวขวา"
                onPointerDown={() => onDriveControl({ right: true })}
                onPointerUp={() => onDriveControl({ right: false })}
                onPointerLeave={() => onDriveControl({ right: false })}
                onPointerCancel={() => onDriveControl({ right: false })}
                className="rounded-lg border border-amber-500/70 bg-stone-900 active:bg-amber-500 active:text-stone-950 px-2 py-1 font-lanna-ui text-xs font-bold text-amber-100"
              >
                ขวา ▶
              </button>
            </div>
          )}

          <div
            className="flex flex-wrap items-center justify-end gap-1 rounded-xl border border-amber-400/75 px-2 py-1 shadow-lg"
            style={{ backgroundColor: 'rgba(24, 13, 8, 0.88)' }}
          >
            <button
              type="button"
              data-testid="vehicle-mount-btn"
              onClick={onToggleVehicleMount}
              className={`shrink-0 whitespace-nowrap rounded-lg border px-2 py-1 font-lanna-ui text-xs font-bold ${
                mountedVehicle
                  ? 'border-emerald-300 bg-emerald-600 text-white'
                  : 'border-amber-300 bg-amber-500 text-stone-950'
              }`}
            >
              {mountedVehicle ? '🚶 ลงรถ [V]' : `🏍️ ขับรถ [V]`}
            </button>
            {mountedVehicle && (
              <>
                <button
                  type="button"
                  data-testid="vehicle-engine-btn"
                  onClick={onToggleEngineStart}
                  className={`shrink-0 whitespace-nowrap rounded-lg border px-2 py-1 font-lanna-ui text-xs font-bold ${
                    progress.engineStarted
                      ? 'border-emerald-300 bg-emerald-500 text-stone-950'
                      : 'border-amber-300 bg-amber-500 text-stone-950'
                  }`}
                >
                  {progress.engineStarted ? '🛑 ดับ [R]' : '🔑 สตาร์ท [R]'}
                </button>
                <button
                  type="button"
                  onClick={onToggleHeadlights}
                  className={`shrink-0 whitespace-nowrap rounded-lg border px-2 py-1 font-lanna-ui text-xs font-bold ${
                    progress.headlightsOn
                      ? 'border-yellow-300 bg-yellow-500 text-stone-950'
                      : 'border-stone-500 bg-stone-800 text-stone-200'
                  }`}
                >
                  💡 [L]
                </button>
                <button
                  type="button"
                  onClick={onHonkHorn}
                  className="shrink-0 whitespace-nowrap rounded-lg border border-amber-400 bg-stone-900 hover:bg-stone-800 px-2 py-1 font-lanna-ui text-xs font-bold text-amber-200"
                >
                  📣 [B]
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* === ULTRA-MINIMAL COLLAPSIBLE BOTTOM DOCK === */}
      <div
        aria-hidden={hudCollapsed}
        className={`fixed bottom-1.5 sm:bottom-2.5 left-1/2 -translate-x-1/2 w-fit max-w-[97vw] rounded-xl border border-amber-500/65 px-1.5 py-1 shadow-xl transition-all duration-300 ${
          hudCollapsed ? 'opacity-0 translate-y-8 pointer-events-none' : 'opacity-100 translate-y-0 pointer-events-auto'
        }`}
        style={{ backgroundColor: 'rgba(20, 11, 7, 0.86)' }}
      >
        <div className="flex flex-nowrap items-center justify-start gap-0.5 overflow-x-auto lanna-scroll">
          <button
            type="button"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => onOpenModal('wardrobe')}
            className="shrink-0 whitespace-nowrap rounded-lg border border-amber-500/55 bg-stone-900/90 hover:bg-amber-800/80 px-1.5 py-1 font-lanna-ui text-[11px] font-bold text-amber-100"
          >
            {t.wardrobeBtn}
          </button>
          <button
            type="button"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => onOpenModal('catalog')}
            className="shrink-0 whitespace-nowrap rounded-lg border border-amber-500/55 bg-stone-900/90 hover:bg-amber-800/80 px-1.5 py-1 font-lanna-ui text-[11px] font-bold text-amber-100"
          >
            {t.catalogBtn}
          </button>
          <button
            type="button"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => onOpenModal('career')}
            className="shrink-0 whitespace-nowrap rounded-lg border border-amber-500/55 bg-stone-900/90 hover:bg-amber-800/80 px-1.5 py-1 font-lanna-ui text-[11px] font-bold text-amber-100"
          >
            {t.careerBtn}
          </button>
          <button
            type="button"
            data-testid="dock-bank-btn"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => onOpenModal('bank')}
            className="shrink-0 whitespace-nowrap rounded-lg border border-emerald-400/70 bg-emerald-950/90 hover:bg-emerald-800 px-1.5 py-1 font-lanna-ui text-[11px] font-bold text-emerald-100 cursor-pointer"
          >
            🏦 ธนาคาร
          </button>
          <button
            type="button"
            data-testid="dock-dealership-btn"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => onOpenModal('dealership')}
            className="shrink-0 whitespace-nowrap rounded-lg border border-amber-500/55 bg-stone-900/90 hover:bg-amber-800/80 px-1.5 py-1 font-lanna-ui text-[11px] font-bold text-amber-100"
          >
            🚗 รถ ({progress.ownedVehicles.length}/5)
          </button>
          <button
            type="button"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => onOpenModal('music')}
            className="shrink-0 whitespace-nowrap rounded-lg border border-amber-500/55 bg-stone-900/90 hover:bg-amber-800/80 px-1.5 py-1 font-lanna-ui text-[11px] font-bold text-amber-100"
          >
            {t.musicBtn}
          </button>
          <button
            type="button"
            data-testid="dock-friends-btn"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => onOpenModal('friends')}
            className="shrink-0 whitespace-nowrap rounded-lg border border-sky-400/65 bg-sky-950/90 hover:bg-sky-800 px-1.5 py-1 font-lanna-ui text-[11px] font-bold text-sky-100 cursor-pointer"
          >
            👥 ({progress.friends?.length ?? 0})
          </button>
          <button
            type="button"
            data-testid="dock-passport-btn"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => onOpenModal('passport')}
            className="shrink-0 whitespace-nowrap rounded-lg border border-amber-400/80 bg-amber-950/90 hover:bg-amber-800 px-1.5 py-1 font-lanna-ui text-[11px] font-bold text-amber-200 cursor-pointer"
          >
            🛂 พาสปอร์ต ({Object.keys(progress.passportStamps ?? {}).length}/7)
          </button>
          <button
            type="button"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={onCapturePhoto}
            aria-label="ถ่ายภาพบันทึก"
            className="shrink-0 whitespace-nowrap rounded-lg border border-pink-400/70 bg-pink-950/85 hover:bg-pink-800 px-1.5 py-1 font-lanna-ui text-[11px] font-bold text-pink-100 cursor-pointer"
          >
            📸 ถ่ายรูป
          </button>
          <button
            type="button"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => onOpenModal('multiplayer')}
            className="shrink-0 whitespace-nowrap rounded-lg border border-emerald-500/65 bg-emerald-950/90 hover:bg-emerald-800 px-1.5 py-1 font-lanna-ui text-[11px] font-bold text-emerald-100"
          >
            🌐 ({peerCount})
          </button>
          {progress.currentZone === 'waterfall' && (
            <button
              type="button"
              tabIndex={hudCollapsed ? -1 : 0}
              onClick={onToggleIncense}
              className={`shrink-0 whitespace-nowrap rounded-lg border px-1.5 py-1 font-lanna-ui text-[11px] font-bold ${
                progress.incenseLit
                  ? 'border-amber-300 bg-amber-600 text-stone-950'
                  : 'border-rose-400 bg-rose-900 text-rose-100'
              }`}
            >
              {progress.incenseLit ? t.incenseActive : t.incenseLitBtn}
            </button>
          )}
          <button
            type="button"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => setShowJoystick((v) => !v)}
            className={`shrink-0 whitespace-nowrap rounded-lg border px-1.5 py-1 font-lanna-ui text-[11px] ${
              showJoystick
                ? 'border-amber-400 bg-amber-800/60 text-amber-100 font-bold'
                : 'border-amber-600/50 bg-stone-900 text-amber-200'
            }`}
          >
            🕹️
          </button>
          <button
            type="button"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => onZoom(-2.5)}
            aria-label={t.zoomInAria}
            className="shrink-0 whitespace-nowrap rounded-lg border border-amber-600/50 bg-stone-900 hover:bg-stone-800 px-1.5 py-1 font-lanna-ui text-[11px] text-amber-200"
          >
            🔍+
          </button>
          <button
            type="button"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={() => onZoom(2.5)}
            aria-label={t.zoomOutAria}
            className="shrink-0 whitespace-nowrap rounded-lg border border-amber-600/50 bg-stone-900 hover:bg-stone-800 px-1.5 py-1 font-lanna-ui text-[11px] text-amber-200"
          >
            🔍-
          </button>
          <button
            type="button"
            tabIndex={hudCollapsed ? -1 : 0}
            onClick={onResetCamera}
            className="shrink-0 whitespace-nowrap rounded-lg border border-amber-600/50 bg-stone-900 hover:bg-stone-800 px-1.5 py-1 font-lanna-ui text-[11px] text-amber-200"
          >
            🎯
          </button>
        </div>
      </div>
    </div>
  );
};
