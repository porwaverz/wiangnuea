import React, { useEffect, useRef, useState } from 'react';
import { CATALOG_BY_ID } from '../game/catalog';
import { UI_LOCALE } from '../game/localization';
import {
  formatGameTimeTh,
  getActiveRealWorldFestival,
  getCareerDisplayLabel,
  getMoodMetaTh,
  getTimePhase,
  isCareerOpenNow,
  QuestWaypointInfo,
} from '../game/rules';
import { PlayerProgress, WeatherType, ZoneId } from '../game/types';
import { VEHICLES, ZONES } from '../game/worldData';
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
  onOpenModal: (
    modal:
      | 'map'
      | 'wardrobe'
      | 'catalog'
      | 'career'
      | 'multiplayer'
      | 'music'
      | 'pause'
      | 'dealership'
      | 'friends'
      | 'bike_rental'
      | 'passport'
      | 'bank'
      | 'globe'
      | 'how_to_play',
  ) => void;
  weatherBanner: string | null;
  micEnabled: boolean;
  micSpeaking?: boolean;
  onToggleMic: () => void;
  onCapturePhoto: () => void;
  ridingBicycle?: boolean;
  onDismountBicycle?: () => void;
  onToggleVehicleMount: () => void;
  onExitVehicleSafely?: () => void;
  onToggleEngineStart: () => void;
  onDriveControl: (patch: Partial<{ forward: boolean; back: boolean; left: boolean; right: boolean }>) => void;
  onToggleHeadlights: () => void;
  onHonkHorn: () => void;
  onJump?: () => void;
  onToggleCrouch?: () => void;
  onToggleDance?: () => void;
  onAvatarQuickAction?: () => void;
  activeFairRide?: 'ferris' | 'carousel' | null;
  onExitFairRide?: () => void;
  onDropHeldItem: () => void;
  onToggleWeather: (w: WeatherType) => void;
  onToggleIncense: () => void;
  onResetCamera: () => void;
  onZoom: (delta: number) => void;
  onJoystickMove: (x: number, y: number) => void;
  onToggleMute: () => void;
  onToggleGraphicsQuality?: () => void;
  onResetGame?: () => void;
  closingWarnings?: string[];
  passportNote?: string | null;
  showWelcomeBanner?: boolean;
  onDismissWelcomeBanner?: () => void;
  voiceCaption?: string | null;
}

/**
 * v11 Minimal Mobile HUD (Google AI Studio Edition):
 * - Top-Left: 1 ultra-compact chip (Location + Money).
 * - Top-Right: strictly 3 buttons (🌐 Online, 🎙️/💬 Mic, ☰ Unified Menu).
 * - Bottom-Left: Virtual Joystick.
 * - Bottom-Right: Contextual actions only (Jump/Crouch/Dance/Eat OR high-z ลงรถ).
 * - Bottom-Center: Single yellow [E] Interact button only when close.
 * - Zero stacked bars or bottom dock covering the 3D scene!
 */
export const HudOverlay: React.FC<HudOverlayProps> = ({
  progress,
  hudCollapsed,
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
  micSpeaking = false,
  onToggleMic,
  onCapturePhoto,
  ridingBicycle = false,
  onDismountBicycle,
  onToggleVehicleMount,
  onExitVehicleSafely,
  onToggleEngineStart,
  onDriveControl,
  onToggleHeadlights,
  onHonkHorn,
  onJump,
  onToggleCrouch,
  onToggleDance,
  onAvatarQuickAction,
  activeFairRide = null,
  onExitFairRide,
  onDropHeldItem,
  onToggleWeather,
  onToggleIncense,
  onResetCamera,
  onZoom,
  onJoystickMove,
  onToggleMute,
  onToggleGraphicsQuality,
  onResetGame,
  closingWarnings = [],
  passportNote = null,
  showWelcomeBanner = false,
  onDismissWelcomeBanner,
  voiceCaption = null,
}) => {
  const [showJoystick, setShowJoystick] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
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
        // ignore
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
      // ignore
    }
    updateJoyAt(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    updateJoyAt(e.clientX, e.clientY);
  };

  const openFromMenu = (
    modal:
      | 'map'
      | 'wardrobe'
      | 'catalog'
      | 'career'
      | 'multiplayer'
      | 'music'
      | 'pause'
      | 'dealership'
      | 'friends'
      | 'bike_rental'
      | 'passport'
      | 'bank'
      | 'globe'
      | 'how_to_play',
  ) => {
    setMenuOpen(false);
    setConfirmReset(false);
    onOpenModal(modal);
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Subtle Hand-Drawn Creator Signature Watermark (non-interactive) */}
      {(progress.showWatermark ?? true) && (
        <div
          data-testid="wavedev-watermark"
          className="fixed bottom-2 left-1/2 -translate-x-1/2 pointer-events-none z-10 flex items-center"
          style={{ opacity: 0.32 }}
        >
          {signature ? (
            <img
              src={signature.lightDataUrl}
              alt="Wavedev.studio"
              className="h-6 sm:h-7 w-auto max-w-[110px] object-contain select-none"
              draggable={false}
            />
          ) : (
            <span className="font-lanna-ui text-[10px] font-semibold tracking-wider text-amber-100">
              Wavedev.studio
            </span>
          )}
        </div>
      )}

      {/* Welcome Banner — pointer-events-none on wrapper so it never blocks controls */}
      {showWelcomeBanner && (
        <div
          data-testid="welcome-signature-banner"
          className="fixed inset-x-0 top-16 z-40 flex justify-center px-3 pointer-events-none"
        >
          <button
            type="button"
            onClick={() => onDismissWelcomeBanner?.()}
            className="pointer-events-auto flex flex-col items-center gap-0.5 rounded-2xl border border-amber-300/85 px-5 py-2.5 shadow-2xl cursor-pointer"
            style={{ backgroundColor: 'rgba(22, 13, 8, 0.90)' }}
          >
            <h2 className="font-lanna-title text-xl sm:text-2xl font-bold text-amber-200">
              ยินดีต้อนรับสู่เวียงเหนือ
            </h2>
            <span className="font-lanna-ui text-[10px] text-amber-100/75">Wavedev.studio • แตะเพื่อปิด</span>
          </button>
        </div>
      )}

      {/* Floating 3D World Nameplates */}
      {labels.map((lbl) => (
        <div
          key={lbl.id}
          style={{ left: lbl.x, top: lbl.y, transform: 'translate(-50%, -100%)' }}
          className="fixed pointer-events-none text-center"
        >
          {lbl.chatMsg && (
            <div
              className="mb-1 rounded-xl border border-amber-300 px-2.5 py-0.5 text-xs font-lanna-ui text-amber-50 shadow-md"
              style={{ backgroundColor: 'rgba(20, 12, 8, 0.92)' }}
            >
              {lbl.chatMsg}
            </div>
          )}
          <div
            className={`rounded-lg border px-2 py-0.5 text-[11px] sm:text-xs font-lanna-ui font-bold shadow ${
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

      {/* Toast Notification — strictly pointer-events-none */}
      {toastMessage && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 pointer-events-none z-40 max-w-[90vw] sm:max-w-md">
          <div
            className="rounded-xl border border-amber-400/85 px-3.5 py-1.5 font-lanna-ui text-xs sm:text-sm font-semibold text-amber-100 shadow-xl text-center"
            style={{ backgroundColor: 'rgba(24, 14, 9, 0.90)' }}
          >
            {toastMessage}
          </div>
        </div>
      )}

      {/* Weather Notification Banner — strictly pointer-events-none */}
      {weatherBanner && !toastMessage && (
        <div
          data-testid="weather-banner"
          className="fixed top-14 left-1/2 -translate-x-1/2 pointer-events-none z-30 max-w-[90vw]"
        >
          <div
            className="rounded-xl border border-sky-300/75 px-3 py-1 font-lanna-ui text-xs font-bold text-sky-100 shadow-lg text-center"
            style={{ backgroundColor: 'rgba(12, 34, 62, 0.86)' }}
          >
            {weatherBanner}
          </div>
        </div>
      )}

      {/* === ULTRA-MINIMAL TOP BAR: 1 Left Chip + 3 Right Buttons ONLY === */}
      <div
        data-testid="hud-top-bar"
        className="fixed top-2 inset-x-2 z-30 flex items-center justify-between gap-2 pointer-events-none"
        style={{
          paddingTop: 'env(safe-area-inset-top)',
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)',
        }}
      >
        {/* Top-Left: Single Sleek Location + Money Chip (tap for Map) */}
        <button
          type="button"
          data-testid="hud-location-chip"
          onClick={() => onOpenModal('map')}
          className="pointer-events-auto min-w-0 max-w-[60vw] flex items-center gap-1.5 rounded-full border border-amber-400/70 px-3 py-1.5 shadow-lg cursor-pointer"
          style={{ backgroundColor: 'rgba(20, 12, 8, 0.82)' }}
        >
          <span className="font-lanna-ornate text-xs sm:text-sm font-bold text-amber-200 truncate">
            {zoneCfg.nameTh}
          </span>
          <span className="text-amber-500/70 text-xs">•</span>
          <span className="shrink-0 font-lanna-ui text-xs font-bold text-amber-300 tabular-nums">
            {UI_LOCALE.common.currencySymbol}
            {Math.round(progress.baht).toLocaleString()}
          </span>
        </button>

        {/* Top-Right: Strictly 3 Compact Buttons (🌐 Online, 🎙️/💬 Mic, ☰ Unified Menu) */}
        <div className="shrink-0 flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            data-testid="hud-globe-btn"
            onClick={() => onOpenModal('globe')}
            aria-label="ออนไลน์และแชท"
            className="whitespace-nowrap shrink-0 min-h-[38px] rounded-full border border-emerald-400/80 px-2.5 py-1 font-lanna-ui text-xs font-bold text-emerald-100 shadow-lg cursor-pointer flex items-center gap-1"
            style={{ backgroundColor: 'rgba(6, 40, 30, 0.88)' }}
          >
            <span>🌐</span>
            <span className="tabular-nums">{peerCount + 1}</span>
          </button>

          <button
            type="button"
            data-testid="hud-mic-btn"
            onClick={onToggleMic}
            aria-label={micEnabled ? 'ปิดไมค์' : 'เปิดไมค์ / แชท'}
            className={`whitespace-nowrap shrink-0 min-h-[38px] rounded-full border px-2.5 py-1 font-lanna-ui text-xs font-bold shadow-lg cursor-pointer ${
              micEnabled
                ? micSpeaking
                  ? 'border-emerald-200 bg-emerald-500 text-stone-950'
                  : 'border-emerald-300 bg-emerald-700 text-white'
                : 'border-amber-400/75 text-amber-100'
            }`}
            style={!micEnabled ? { backgroundColor: 'rgba(20, 12, 8, 0.86)' } : undefined}
          >
            {micEnabled ? (micSpeaking ? '🎙️' : '🎤') : '🔇'}
          </button>

          <button
            type="button"
            data-testid="hud-menu-btn"
            onClick={() => {
              setConfirmReset(false);
              setMenuOpen(true);
            }}
            aria-label="เปิดเมนูรวม"
            className="whitespace-nowrap shrink-0 min-h-[38px] rounded-full border border-amber-300/85 px-3 py-1 font-lanna-ui text-xs font-bold text-amber-100 shadow-lg cursor-pointer"
            style={{ backgroundColor: 'rgba(20, 12, 8, 0.88)' }}
          >
            ☰ เมนู
          </button>
        </div>
      </div>

      {/* Sitting Stand-Up Pill */}
      {isSitting && onStandUp && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-40 pointer-events-auto"
          style={{ bottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
        >
          <button
            type="button"
            data-testid="stand-up-btn"
            onClick={onStandUp}
            className="rounded-full border-2 border-amber-300 bg-amber-950/95 hover:bg-amber-900 px-5 py-2 font-lanna-ui text-xs sm:text-sm font-bold text-amber-100 shadow-2xl cursor-pointer"
          >
            🪑 ลุกขึ้นยืน
          </button>
        </div>
      )}

      {/* Single Yellow Nearby Interact Button (only when close & facing) */}
      {nearbyTarget && !isSitting && (
        <div
          className="fixed left-1/2 -translate-x-1/2 pointer-events-auto z-30 max-w-[68vw]"
          style={{ bottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
        >
          <button
            type="button"
            data-testid="interact-prompt-btn"
            onClick={() => onInteract(nearbyTarget)}
            className="rounded-2xl border-2 border-amber-100 bg-amber-400 hover:bg-amber-300 px-4 py-2 sm:px-5 shadow-2xl transition-transform active:scale-95 cursor-pointer"
          >
            <div className="font-lanna-ornate text-sm sm:text-base font-bold text-stone-950 truncate">
              [E] {nearbyTarget.labelTh}
            </div>
          </button>
        </div>
      )}

      {/* Compact Swimming Badge */}
      {isSwimming && !hudCollapsed && (
        <div className="fixed top-14 left-2 pointer-events-none z-20">
          <div className="rounded-full border border-cyan-300 bg-cyan-950/88 px-2.5 py-0.5 font-lanna-ui text-[11px] font-bold text-cyan-100 shadow">
            {t.swimmingBadge}
          </div>
        </div>
      )}

      {/* Held 3D Object Chip (small, positioned above joystick) */}
      {heldItem && !hudCollapsed && (
        <div
          className="fixed left-3 pointer-events-auto z-20 flex items-center gap-1.5 rounded-full border border-amber-400/80 px-2.5 py-1 shadow-lg"
          style={{
            backgroundColor: 'rgba(26, 15, 9, 0.88)',
            bottom: 'calc(9.5rem + env(safe-area-inset-bottom))',
          }}
        >
          <span className="font-lanna-ui text-[11px] font-bold text-amber-100 truncate max-w-[120px]">
            {heldItem.nameTh}
          </span>
          <button
            type="button"
            onClick={onDropHeldItem}
            className="rounded-full bg-rose-700 px-2 py-0.5 font-lanna-ui text-[10px] font-bold text-white cursor-pointer"
          >
            เก็บ
          </button>
        </div>
      )}

      {/* Bottom-Left: Responsive Multi-Touch Virtual Joystick */}
      {showJoystick && (
        <div
          ref={joyRef}
          data-testid="virtual-joystick"
          onPointerDown={handleJoyDown}
          onPointerMove={handleJoyMove}
          onPointerUp={resetJoy}
          onPointerCancel={resetJoy}
          className="fixed left-2 sm:left-4 z-30 p-2 pointer-events-auto touch-none flex items-center justify-center"
          style={{
            bottom: 'calc(0.9rem + env(safe-area-inset-bottom))',
            left: 'max(0.5rem, env(safe-area-inset-left))',
          }}
        >
          <div
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-amber-300/75 flex items-center justify-center shadow-2xl pointer-events-none"
            style={{ backgroundColor: 'rgba(20, 11, 7, 0.42)' }}
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-amber-300/35 flex items-center justify-center">
              <div
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-white shadow-lg"
                style={{ transform: `translate(${joyOffset.x}px, ${joyOffset.y}px)` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom-Right Contextual Action Buttons (On Foot: กระโดด / ก้ม / เต้น / กิน) */}
      {!mountedVehicle && !ridingBicycle && !activeFairRide && !hudCollapsed && (
        <div
          data-testid="hud-action-buttons"
          className="fixed z-30 pointer-events-auto flex flex-col gap-1.5"
          style={{
            right: 'max(0.75rem, env(safe-area-inset-right))',
            bottom: 'calc(1.25rem + env(safe-area-inset-bottom))',
          }}
        >
          {onAvatarQuickAction && (
            <button
              type="button"
              data-testid="hud-avatar-eat-btn"
              onClick={onAvatarQuickAction}
              className="min-h-[38px] rounded-full border border-amber-300/80 px-3 py-1 font-lanna-ui text-[11px] font-bold text-amber-100 shadow-lg touch-none cursor-pointer"
              style={{ backgroundColor: 'rgba(24, 14, 9, 0.84)' }}
            >
              🍜 กิน/ใช้
            </button>
          )}
          <button
            type="button"
            data-testid="hud-jump-btn"
            onClick={() => onJump?.()}
            className="min-h-[42px] rounded-full border border-sky-300/90 px-3.5 py-1.5 font-lanna-ui text-xs font-bold text-sky-100 shadow-lg touch-none cursor-pointer"
            style={{ backgroundColor: 'rgba(12, 42, 68, 0.88)' }}
          >
            กระโดด
          </button>
          <button
            type="button"
            data-testid="hud-crouch-btn"
            onClick={() => onToggleCrouch?.()}
            className="min-h-[42px] rounded-full border border-amber-300/90 px-3.5 py-1.5 font-lanna-ui text-xs font-bold text-amber-100 shadow-lg touch-none cursor-pointer"
            style={{ backgroundColor: 'rgba(58, 32, 10, 0.88)' }}
          >
            ก้ม
          </button>
          <button
            type="button"
            data-testid="hud-dance-btn"
            onClick={() => onToggleDance?.()}
            className="min-h-[42px] rounded-full border border-pink-300/90 px-3.5 py-1.5 font-lanna-ui text-xs font-bold text-pink-100 shadow-lg touch-none cursor-pointer"
            style={{ backgroundColor: 'rgba(72, 18, 48, 0.88)' }}
          >
            เต้น
          </button>
        </div>
      )}

      {/* Active Fair Ride Exit Button (Highest z-index, safe-area) */}
      {activeFairRide && onExitFairRide && (
        <div
          className="fixed z-50 pointer-events-auto"
          style={{
            right: 'max(0.75rem, env(safe-area-inset-right))',
            bottom: 'calc(1.25rem + env(safe-area-inset-bottom))',
          }}
        >
          <button
            type="button"
            data-testid="hud-exit-fair-btn"
            onClick={onExitFairRide}
            className="min-h-[50px] rounded-full border-2 border-rose-200 bg-rose-600 hover:bg-rose-500 px-5 py-2 font-lanna-ui text-sm font-bold text-white shadow-2xl cursor-pointer"
          >
            ลงจากเครื่องเล่น
          </button>
        </div>
      )}

      {/* Always-Visible High-Z Bottom-Right Exit Vehicle Button when driving/riding */}
      {(mountedVehicle || ridingBicycle) && (
        <div
          className="fixed z-50 pointer-events-auto"
          style={{
            right: 'max(0.75rem, env(safe-area-inset-right))',
            bottom: 'calc(1.25rem + env(safe-area-inset-bottom))',
          }}
        >
          <button
            type="button"
            data-testid="hud-exit-vehicle-btn"
            onClick={() => {
              if (onExitVehicleSafely) onExitVehicleSafely();
              else if (ridingBicycle && onDismountBicycle) onDismountBicycle();
              else onToggleVehicleMount();
            }}
            className="min-h-[52px] rounded-full border-2 border-rose-100 bg-rose-600 hover:bg-rose-500 active:scale-95 px-6 py-2 font-lanna-ui text-sm sm:text-base font-bold text-white shadow-2xl touch-none cursor-pointer"
          >
            ลงรถ
          </button>
        </div>
      )}

      {/* Minimal Vehicle Controls while mounted */}
      {activeVeh && mountedVehicle && (
        <div
          className="fixed z-40 pointer-events-auto flex flex-col items-end gap-1.5"
          style={{
            right: 'max(0.75rem, env(safe-area-inset-right))',
            bottom: 'calc(5.2rem + env(safe-area-inset-bottom))',
          }}
        >
          <div
            className="flex items-center gap-1 rounded-2xl border border-amber-400/75 px-1.5 py-1 shadow-lg"
            style={{ backgroundColor: 'rgba(20, 12, 8, 0.86)' }}
          >
            <button
              type="button"
              aria-label="เลี้ยวซ้าย"
              onPointerDown={() => onDriveControl({ left: true })}
              onPointerUp={() => onDriveControl({ left: false })}
              onPointerLeave={() => onDriveControl({ left: false })}
              onPointerCancel={() => onDriveControl({ left: false })}
              className="rounded-xl bg-stone-900 active:bg-amber-400 active:text-stone-950 px-2.5 py-1.5 font-lanna-ui text-xs font-bold text-amber-100"
            >
              ◀
            </button>
            <button
              type="button"
              aria-label="เดินหน้า"
              onPointerDown={() => onDriveControl({ forward: true })}
              onPointerUp={() => onDriveControl({ forward: false })}
              onPointerLeave={() => onDriveControl({ forward: false })}
              onPointerCancel={() => onDriveControl({ forward: false })}
              className="rounded-xl bg-emerald-800 active:bg-emerald-400 active:text-stone-950 px-3 py-1.5 font-lanna-ui text-xs font-bold text-emerald-100"
            >
              ▲ เร่ง
            </button>
            <button
              type="button"
              aria-label="ถอยหลัง"
              onPointerDown={() => onDriveControl({ back: true })}
              onPointerUp={() => onDriveControl({ back: false })}
              onPointerLeave={() => onDriveControl({ back: false })}
              onPointerCancel={() => onDriveControl({ back: false })}
              className="rounded-xl bg-rose-900 active:bg-rose-400 active:text-white px-2.5 py-1.5 font-lanna-ui text-xs font-bold text-rose-100"
            >
              ▼
            </button>
            <button
              type="button"
              aria-label="เลี้ยวขวา"
              onPointerDown={() => onDriveControl({ right: true })}
              onPointerUp={() => onDriveControl({ right: false })}
              onPointerLeave={() => onDriveControl({ right: false })}
              onPointerCancel={() => onDriveControl({ right: false })}
              className="rounded-xl bg-stone-900 active:bg-amber-400 active:text-stone-950 px-2.5 py-1.5 font-lanna-ui text-xs font-bold text-amber-100"
            >
              ▶
            </button>
          </div>

          <div
            className="flex items-center gap-1 rounded-2xl border border-amber-400/70 px-1.5 py-1 shadow-lg"
            style={{ backgroundColor: 'rgba(20, 12, 8, 0.86)' }}
          >
            <button
              type="button"
              data-testid="vehicle-engine-btn"
              onClick={onToggleEngineStart}
              className={`rounded-xl px-2.5 py-1 font-lanna-ui text-[11px] font-bold ${
                progress.engineStarted ? 'bg-emerald-500 text-stone-950' : 'bg-amber-400 text-stone-950'
              }`}
            >
              {progress.engineStarted ? '🛑 ดับ' : '🔑 สตาร์ท'}
            </button>
            <button
              type="button"
              onClick={onToggleHeadlights}
              className={`rounded-xl px-2 py-1 font-lanna-ui text-[11px] font-bold ${
                progress.headlightsOn ? 'bg-yellow-400 text-stone-950' : 'bg-stone-800 text-stone-200'
              }`}
            >
              💡
            </button>
            <button
              type="button"
              onClick={onHonkHorn}
              className="rounded-xl bg-stone-800 px-2 py-1 font-lanna-ui text-[11px] font-bold text-amber-200"
            >
              📣
            </button>
          </div>
        </div>
      )}

      {/* === UNIFIED MENU SHEET (ภารกิจ / กระเป๋า / วิธีเล่น / รีเซ็ต / ตั้งค่าทั้งหมด) === */}
      {menuOpen && (
        <div
          data-testid="hud-menu-modal"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/68 p-3 pointer-events-auto"
          onClick={() => {
            setMenuOpen(false);
            setConfirmReset(false);
          }}
        >
          <div
            className="w-full max-w-md max-h-[86dvh] overflow-y-auto lanna-scroll rounded-3xl border-2 border-amber-400/80 p-4 shadow-2xl space-y-3"
            style={{ backgroundColor: '#1b110b' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header + Compact Stats Summary */}
            <div className="flex items-start justify-between gap-2 border-b border-amber-500/25 pb-2.5">
              <div className="min-w-0">
                <h3 className="font-lanna-title text-2xl font-bold text-amber-200">เมนูเวียงเหนือ</h3>
                <p className="font-lanna-ui text-[11px] text-amber-100/80 tabular-nums">
                  ด.{progress.dayCount} • {formatGameTimeTh(progress.gameMinutes)} • {timePhase.labelTh} • Lv.
                  {progress.level ?? 1} • ⚡{Math.round(progress.energy)}% {moodMeta.emoji}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setConfirmReset(false);
                }}
                className="rounded-full border border-amber-500/60 bg-stone-900 px-3 py-1 font-lanna-ui text-xs font-bold text-amber-200 cursor-pointer"
              >
                ปิด
              </button>
            </div>

            {/* Active Career / Quest / Festival Summary */}
            <div className="rounded-2xl border border-amber-500/35 bg-stone-950/75 p-3 space-y-1.5 font-lanna-ui text-xs">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-bold text-amber-200">
                  {careerDisplay.career ? `${careerDisplay.career.badgeIcon} ${careerDisplay.labelTh}` : `🆓 ${careerDisplay.labelTh}`}
                </span>
                {currentCareerShift && (
                  <span className={currentCareerShift.open ? 'text-emerald-300 font-bold' : 'text-amber-300'}>
                    {currentCareerShift.open ? '🟢 เปิดกะ' : '🕒 พักกะ'}
                  </span>
                )}
              </div>
              {questGuide && (
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-amber-500/20">
                  <span className="text-amber-100 truncate">
                    🧭 {questGuide.quest.titleTh} → {questGuide.targetNameTh}
                  </span>
                  {!questGuide.inCurrentZone && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onTravelQuestZone(questGuide.zone);
                      }}
                      className="shrink-0 rounded-lg bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white cursor-pointer"
                    >
                      ไปเลย
                    </button>
                  )}
                </div>
              )}
              {activeFestival && (
                <div className="text-[11px] text-sky-200">
                  {activeFestival.badgeIcon} {activeFestival.nameTh}
                </div>
              )}
              {passportNote && (
                <div data-testid="hud-passport-note" className="text-[11px] text-sky-300 font-bold">
                  {passportNote}
                </div>
              )}
              {closingWarnings.map((w, i) => (
                <div key={i} className="text-[11px] text-rose-300 font-bold">
                  {w}
                </div>
              ))}
            </div>

            {/* Main Grid Actions */}
            <div className="grid grid-cols-3 gap-2 font-lanna-ui text-xs font-bold">
              <button
                type="button"
                onClick={() => openFromMenu('map')}
                className="rounded-2xl border border-amber-400/70 bg-amber-500/20 hover:bg-amber-500/30 py-2.5 px-1.5 text-amber-100 cursor-pointer"
              >
                🗺️ แผนที่
              </button>
              <button
                type="button"
                onClick={() => openFromMenu('career')}
                className="rounded-2xl border border-amber-500/45 bg-stone-900 hover:bg-stone-800 py-2.5 px-1.5 text-amber-100 cursor-pointer"
              >
                📜 ภารกิจ/อาชีพ
              </button>
              <button
                type="button"
                onClick={() => openFromMenu('catalog')}
                className="rounded-2xl border border-amber-500/45 bg-stone-900 hover:bg-stone-800 py-2.5 px-1.5 text-amber-100 cursor-pointer"
              >
                🎒 กระเป๋า/ร้าน
              </button>
              <button
                type="button"
                onClick={() => openFromMenu('wardrobe')}
                className="rounded-2xl border border-amber-500/45 bg-stone-900 hover:bg-stone-800 py-2.5 px-1.5 text-amber-100 cursor-pointer"
              >
                👘 แต่งตัว
              </button>
              <button
                type="button"
                data-testid="dock-bank-btn"
                onClick={() => openFromMenu('bank')}
                className="rounded-2xl border border-emerald-400/60 bg-emerald-950/75 hover:bg-emerald-900 py-2.5 px-1.5 text-emerald-100 cursor-pointer"
              >
                🏦 ธนาคาร
              </button>
              <button
                type="button"
                data-testid="dock-passport-btn"
                onClick={() => openFromMenu('passport')}
                className="rounded-2xl border border-amber-400/70 bg-amber-950/75 hover:bg-amber-900 py-2.5 px-1.5 text-amber-200 cursor-pointer"
              >
                🛂 พาสปอร์ต ({Object.keys(progress.passportStamps ?? {}).length}/7)
              </button>
              <button
                type="button"
                data-testid="dock-dealership-btn"
                onClick={() => openFromMenu('dealership')}
                className="rounded-2xl border border-amber-500/45 bg-stone-900 hover:bg-stone-800 py-2.5 px-1.5 text-amber-100 cursor-pointer"
              >
                🚗 รถ ({progress.ownedVehicles.length}/5)
              </button>
              <button
                type="button"
                onClick={() => openFromMenu('friends')}
                className="rounded-2xl border border-sky-400/55 bg-sky-950/75 hover:bg-sky-900 py-2.5 px-1.5 text-sky-100 cursor-pointer"
              >
                👥 เพื่อน ({progress.friends?.length ?? 0})
              </button>
              <button
                type="button"
                onClick={() => openFromMenu('music')}
                className="rounded-2xl border border-amber-500/45 bg-stone-900 hover:bg-stone-800 py-2.5 px-1.5 text-amber-100 cursor-pointer"
              >
                🎵 เพลงเหนือ
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onCapturePhoto();
                }}
                className="rounded-2xl border border-pink-400/60 bg-pink-950/75 hover:bg-pink-900 py-2.5 px-1.5 text-pink-100 cursor-pointer"
              >
                📸 ถ่ายรูป
              </button>
              <button
                type="button"
                data-testid="hud-howto-btn"
                onClick={() => openFromMenu('how_to_play')}
                className="rounded-2xl border border-sky-400/60 bg-sky-950/75 hover:bg-sky-900 py-2.5 px-1.5 text-sky-100 cursor-pointer"
              >
                ❓ วิธีเล่น
              </button>
              <button
                type="button"
                onClick={() => openFromMenu('pause')}
                className="rounded-2xl border border-amber-500/45 bg-stone-900 hover:bg-stone-800 py-2.5 px-1.5 text-amber-100 cursor-pointer"
              >
                ⚙️ ตั้งค่า
              </button>
            </div>

            {/* Quick Vehicle / Incense Shortcuts */}
            {(activeVeh || progress.currentZone === 'waterfall') && (
              <div className="flex flex-wrap gap-2 font-lanna-ui text-xs font-bold">
                {activeVeh && (
                  <button
                    type="button"
                    data-testid="vehicle-mount-btn"
                    onClick={() => {
                      setMenuOpen(false);
                      onToggleVehicleMount();
                    }}
                    className="flex-1 rounded-xl border border-amber-300 bg-amber-500 py-2 text-stone-950 cursor-pointer"
                  >
                    {mountedVehicle ? '🚶 ลงรถ [V]' : '🏍️ เรียก/ขับรถ [V]'}
                  </button>
                )}
                {progress.currentZone === 'waterfall' && (
                  <button
                    type="button"
                    onClick={() => {
                      onToggleIncense();
                      setMenuOpen(false);
                    }}
                    className="flex-1 rounded-xl border border-rose-300 bg-rose-900 py-2 text-rose-100 cursor-pointer"
                  >
                    {progress.incenseLit ? t.incenseActive : t.incenseLitBtn}
                  </button>
                )}
              </div>
            )}

            {/* Utility Controls Row */}
            <div className="grid grid-cols-2 gap-2 font-lanna-ui text-xs">
              <button
                type="button"
                onClick={onToggleMute}
                className="rounded-xl border border-amber-500/40 bg-stone-900 py-2 font-bold text-amber-100 cursor-pointer"
              >
                {musicMuted ? '🔇 เปิดเพลง' : '🎵 ปิดเพลง'}
              </button>
              {onToggleGraphicsQuality && (
                <button
                  type="button"
                  data-testid="gfx-quality-toggle"
                  onClick={onToggleGraphicsQuality}
                  className="rounded-xl border border-amber-500/40 bg-stone-900 py-2 font-bold text-amber-100 cursor-pointer"
                >
                  {(progress.graphicsQuality ?? 'high') === 'low' ? '⚡ กราฟิก Low' : '✨ กราฟิก High'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowJoystick((v) => !v)}
                className="rounded-xl border border-amber-500/40 bg-stone-900 py-2 font-bold text-amber-100 cursor-pointer"
              >
                {showJoystick ? '🕹️ ซ่อนจอย' : '🕹️ แสดงจอย'}
              </button>
              <button
                type="button"
                data-testid="toggle-quest-guide-btn"
                onClick={onToggleQuestGuide}
                className="rounded-xl border border-amber-500/40 bg-stone-900 py-2 font-bold text-amber-100 cursor-pointer"
              >
                {questGuideEnabled ? '🧭 ปิดลูกศรนำทาง' : '🧭 เปิดลูกศรนำทาง'}
              </button>
            </div>

            {/* Weather & Camera Zoom */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <select
                aria-label={t.weatherAria}
                value={progress.weather}
                onChange={(e) => onToggleWeather(e.target.value as WeatherType)}
                className="flex-1 rounded-xl border border-amber-500/45 bg-stone-900 px-2.5 py-2 font-lanna-ui text-xs text-amber-100"
              >
                {(Object.keys(t.weatherOptions) as WeatherType[]).map((wKey) => (
                  <option key={wKey} value={wKey}>
                    {t.weatherOptions[wKey]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onZoom(-2.5)}
                className="rounded-xl border border-amber-500/40 bg-stone-900 px-3 py-2 text-xs text-amber-200 cursor-pointer"
              >
                🔍+
              </button>
              <button
                type="button"
                onClick={() => onZoom(2.5)}
                className="rounded-xl border border-amber-500/40 bg-stone-900 px-3 py-2 text-xs text-amber-200 cursor-pointer"
              >
                🔍-
              </button>
              <button
                type="button"
                onClick={onResetCamera}
                className="rounded-xl border border-amber-500/40 bg-stone-900 px-3 py-2 text-xs text-amber-200 cursor-pointer"
              >
                🎯
              </button>
            </div>

            {/* Reset / Start New Life with In-App Confirmation */}
            {onResetGame && (
              <div className="border-t border-rose-500/25 pt-3">
                {!confirmReset ? (
                  <button
                    type="button"
                    data-testid="menu-reset-game-btn"
                    onClick={() => setConfirmReset(true)}
                    className="w-full rounded-xl border border-rose-400/60 bg-rose-950/60 hover:bg-rose-900/80 py-2 font-lanna-ui text-xs font-bold text-rose-200 cursor-pointer"
                  >
                    ♻️ เริ่มต้นชีวิตใหม่ (รีเซ็ตทั้งเกม)
                  </button>
                ) : (
                  <div className="rounded-xl border border-rose-400 bg-rose-950/90 p-3 space-y-2 text-center">
                    <p className="font-lanna-ui text-xs font-bold text-rose-100">
                      ยืนยันล้างข้อมูลทั้งหมด (เงิน อาชีพ พาสปอร์ต ภารกิจ ไอเทม ดอกไม้ ตำแหน่ง เวลา ที่นั่ง)?
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        data-testid="menu-reset-confirm-btn"
                        onClick={() => {
                          setConfirmReset(false);
                          setMenuOpen(false);
                          onResetGame();
                        }}
                        className="flex-1 rounded-lg bg-rose-600 py-1.5 font-lanna-ui text-xs font-bold text-white cursor-pointer"
                      >
                        ยืนยันรีเซ็ต
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="flex-1 rounded-lg bg-stone-800 py-1.5 font-lanna-ui text-xs font-bold text-stone-200 cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Synchronized Spoken Southern Thai Caption Banner (pointer-events-none) */}
      {voiceCaption && (
        <div
          data-testid="southern-voice-caption"
          className="pointer-events-none fixed left-1/2 top-16 sm:top-20 z-40 -translate-x-1/2 max-w-[90vw] sm:max-w-lg rounded-2xl border-2 border-teal-300/90 bg-slate-950/90 px-4 py-2 text-center shadow-2xl"
        >
          <p className="font-lanna-ornate text-sm sm:text-base font-bold text-amber-200 leading-snug">
            🔊 “{voiceCaption}”
          </p>
        </div>
      )}
    </div>
  );
};
