import React, { useCallback, useEffect, useRef, useState } from 'react';
import { lannaAudio } from './audio/lannaSynth';
import { southernVoice } from './audio/southernVoice';
import { BankModal } from './components/BankModal';
import { BikeBoatRentalModal } from './components/BikeBoatRentalModal';
import { CareerQuestModal } from './components/CareerQuestModal';
import { CatalogShopModal } from './components/CatalogShopModal';
import { CharacterCreatorScreen } from './components/CharacterCreatorScreen';
import { FriendsVoiceModal } from './components/FriendsVoiceModal';
import { GlobeOnlineModal } from './components/GlobeOnlineModal';
import { HistoricShopModal, HistoricShopMode } from './components/HistoricShopModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { HudOverlay } from './components/HudOverlay';
import { MiniGamesModal } from './components/MiniGamesModal';
import { MultiplayerModal } from './components/MultiplayerModal';
import { MusicPlayerModal } from './components/MusicPlayerModal';
import { NpcDialogueModal } from './components/NpcDialogueModal';
import { PassportModal } from './components/PassportModal';
import { PhotoPreviewModal } from './components/PhotoPreviewModal';
import { QuickActionItem, QuickActionSheet } from './components/QuickActionSheet';
import { SiamsieModal } from './components/SiamsieModal';
import { TitleScreen } from './components/TitleScreen';
import { TrainStationModal } from './components/TrainStationModal';
import { WardrobeModal } from './components/WardrobeModal';
import { WorldActivitiesModal, WorldActivityMode } from './components/WorldActivitiesModal';
import { WorldMapModal } from './components/WorldMapModal';
import { CATALOG_BY_ID } from './game/catalog';
import { UI_LOCALE } from './game/localization';
import {
  addPlayerXp,
  advanceGameTime,
  apologizeToNpc,
  applyCreatorProfile,
  buyCatalogItem,
  buyVehicle,
  canEnableVoiceChat,
  changeCareerViaRecruiter,
  collectHomestayLostItem,
  completeQuestById,
  consumeFoodItem,
  createDefaultBikeRentalState,
  createInitialProgress,
  createNewLifeProgress,
  discoverMysteryClue,
  exportSaveCode,
  getActiveQuestGuide,
  getClosingSoonWarnings,
  getMatchedScenicPhotoQuests,
  getPassportGateStatus,
  getPassportRequirementNote,
  getWeatherNotificationTh,
  giveGiftToNpc,
  importSaveCode,
  isDealershipOpen,
  isObservatoryOpen,
  isZoneAccessible,
  MAX_LEVEL,
  pickFlower,
  processPayment,
  recordActivityCompletion,
  sellOwnStallItem,
  toggleTrophyOnShelf,
  tradeFlowersForReward,
  transferBankFunds,
  triggerNpcAnger,
} from './game/rules';
import {
  BikeRentalState,
  FriendEntry,
  HouseClaimInfo,
  MicState,
  MiniGameId,
  NpcDef,
  OriginId,
  PaymentMethod,
  PlayerProgress,
  StallDef,
  StarFairPrize,
  VehicleId,
  WardrobeSelection,
  WeatherType,
  ZoneId,
} from './game/types';
import { DEFAULT_SHARED_ROOM, NPCS, ORIGINS, PASSPORT_LANDMARKS, STALLS, TRAIN_STATIONS, VEHICLES, ZONES } from './game/worldData';
import { voiceRtc } from './multiplayer/voiceRtc';
import { ChatLine, mpClient } from './multiplayer/wsClient';
import { LannaThreeEngine, ProjectedLabel } from './three/engine';
import { InteractableTarget } from './three/zoneBuilders';

const STORAGE_KEY = 'lanna_3d_rpg_save_v2';

type ActiveModal =
  | null
  | 'map'
  | 'wardrobe'
  | 'catalog'
  | 'trophies'
  | 'career'
  | 'music'
  | 'multiplayer'
  | 'siamsie'
  | 'train_station'
  | 'friends'
  | 'bike_rental'
  | 'passport'
  | 'bank'
  | 'globe'
  | 'how_to_play'
  | 'pause';

function loadSavedProgress(): PlayerProgress {
  const base = createInitialProgress('china', 'นักเดินทางน้อย', 'เจ้าปุยฝ้าย');
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
      if (parsed && parsed.wardrobe && parsed.inventory) {
        return {
          ...base,
          ...parsed,
          dogName: parsed.dogName || base.dogName,
          playerMood: parsed.playerMood ?? 'normal',
          npcMoods: parsed.npcMoods ?? {},
          questGuideEnabled: parsed.questGuideEnabled ?? true,
          trackedQuestId: parsed.trackedQuestId ?? null,
          ownedVehicles: Array.isArray(parsed.ownedVehicles) ? parsed.ownedVehicles : [],
          activeVehicleId: parsed.activeVehicleId ?? null,
          headlightsOn: parsed.headlightsOn ?? true,
          claimedHouseId: parsed.claimedHouseId ?? null,
          claimedStallId: parsed.claimedStallId ?? null,
          ownStallItemIds: Array.isArray(parsed.ownStallItemIds) ? parsed.ownStallItemIds : [],
          singerAuditionPassed: parsed.singerAuditionPassed ?? false,
          caveHerbUnlocked: parsed.caveHerbUnlocked ?? false,
          foundLostCamera: parsed.foundLostCamera ?? false,
          photosTaken: parsed.photosTaken ?? 0,
          kitchenStocksTaken: Array.isArray(parsed.kitchenStocksTaken) ? parsed.kitchenStocksTaken : [],
          completedActivities: Array.isArray(parsed.completedActivities) ? parsed.completedActivities : [],
          level: Math.min(MAX_LEVEL, Math.max(1, parsed.level ?? 1)),
          xp: parsed.xp ?? 0,
          engineStarted: false,
          friends: Array.isArray(parsed.friends) ? parsed.friends : [],
          bikeRental: { ...createDefaultBikeRentalState(), ...(parsed.bikeRental ?? {}) },
          passportStamps: parsed.passportStamps ?? {},
          photoQuestsDone: Array.isArray(parsed.photoQuestsDone) ? parsed.photoQuestsDone : [],
          homestayBreakfastStage: parsed.homestayBreakfastStage ?? 'none',
          showWatermark: parsed.showWatermark ?? true,
          prestigeCount: parsed.prestigeCount ?? 0,
          bankBalance: parsed.bankBalance ?? base.bankBalance ?? 1200,
          cardBalance: parsed.cardBalance ?? base.cardBalance ?? 400,
          cardActive: parsed.cardActive ?? true,
          graphicsQuality: parsed.graphicsQuality ?? 'high',
          checkinCareerId: parsed.checkinCareerId ?? parsed.activeCareerId ?? base.checkinCareerId,
          pickedFlowers: parsed.pickedFlowers ?? {},
          foundHomestayItems: Array.isArray(parsed.foundHomestayItems) ? parsed.foundHomestayItems : [],
          mysteryCluesFound: Array.isArray(parsed.mysteryCluesFound) ? parsed.mysteryCluesFound : [],
          paymentHistory: Array.isArray(parsed.paymentHistory) ? parsed.paymentHistory : [],
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return base;
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<LannaThreeEngine | null>(null);

  const [gameState, setGameState] = useState<'title' | 'creator' | 'playing' | 'paused'>('title');
  const [progress, setProgress] = useState<PlayerProgress>(() => loadSavedProgress());
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [worldActivity, setWorldActivity] = useState<WorldActivityMode>(null);
  const [historicShop, setHistoricShop] = useState<HistoricShopMode | null>(null);
  const [activeMiniGame, setActiveMiniGame] = useState<MiniGameId | null>(null);
  const [dialogueNpc, setDialogueNpc] = useState<NpcDef | null>(null);
  const [dialogueStall, setDialogueStall] = useState<StallDef | null>(null);

  const [nearbyTarget, setNearbyTarget] = useState<InteractableTarget | null>(null);
  const [labels, setLabels] = useState<ProjectedLabel[]>([]);
  const [ghostAlert, setGhostAlert] = useState(0);
  const [ghostWarning, setGhostWarning] = useState<string | null>(null);
  const [isSwimming, setIsSwimming] = useState(false);
  const [isSitting, setIsSitting] = useState(false);
  const [mountedVehicle, setMountedVehicle] = useState(false);
  const [ridingBicycle, setRidingBicycle] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [weatherBanner, setWeatherBanner] = useState<string | null>(null);
  const [micEnabled, setMicEnabled] = useState(false);
  const [micState, setMicState] = useState<MicState>('off');
  const [micSpeaking, setMicSpeaking] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [micGuideTh, setMicGuideTh] = useState<string | null>(null);
  const [globeInitialTab, setGlobeInitialTab] = useState<'players' | 'chat'>('players');
  const [activeFairRide, setActiveFairRide] = useState<'ferris' | 'carousel' | null>(null);
  const [quickSheet, setQuickSheet] = useState<{ titleTh: string; subtitleTh?: string; actions: QuickActionItem[] } | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<{ dataUrl: string; captionTh: string } | null>(null);
  const [trainRideTarget, setTrainRideTarget] = useState<ZoneId | null>(null);
  const [musicMuted, setMusicMuted] = useState(false);
  const [exportCode, setExportCode] = useState('');
  const [importCodeInput, setImportCodeInput] = useState('');
  const [newLifeStep, setNewLifeStep] = useState<0 | 1 | 2>(0);
  const [keepPrestige, setKeepPrestige] = useState(false);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(false);
  const welcomeTimerRef = useRef<number | null>(null);
  const [voiceCaption, setVoiceCaption] = useState<string | null>(null);
  const voiceCaptionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    southernVoice.onCaption = (caption) => {
      setVoiceCaption(caption);
      if (voiceCaptionTimerRef.current) window.clearTimeout(voiceCaptionTimerRef.current);
      if (caption) {
        voiceCaptionTimerRef.current = window.setTimeout(() => {
          setVoiceCaption(null);
        }, 3800);
      }
    };
    return () => {
      southernVoice.onCaption = null;
      if (voiceCaptionTimerRef.current) window.clearTimeout(voiceCaptionTimerRef.current);
    };
  }, []);

  const [localHouseClaims, setLocalHouseClaims] = useState<Record<string, HouseClaimInfo>>({});
  const [mpRoomCode, setMpRoomCode] = useState<string | null>(null);
  const [mpPeersCount, setMpPeersCount] = useState(0);
  const [mpChatLog, setMpChatLog] = useState<ChatLine[]>([]);
  const micStateRef = useRef<MicState>('off');
  micStateRef.current = micState;
  const micSpeakingRef = useRef(false);
  micSpeakingRef.current = micSpeaking;

  // Refs for stable callbacks inside engine & timers
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;
  const nearbyRef = useRef(nearbyTarget);
  nearbyRef.current = nearbyTarget;
  const mountedRef = useRef(mountedVehicle);
  mountedRef.current = mountedVehicle;
  const bikeRef = useRef(ridingBicycle);
  bikeRef.current = ridingBicycle;
  const justStoppedRainUntilRef = useRef(0);
  const swimRef = useRef(isSwimming);
  swimRef.current = isSwimming;
  const hasSubModalRef = useRef(false);
  hasSubModalRef.current = Boolean(worldActivity || historicShop || dialogueNpc || dialogueStall || activeMiniGame || quickSheet);
  const houseClaimsRef = useRef<Record<string, HouseClaimInfo>>({});

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 4200);
  }, []);

  const showWeatherBanner = useCallback((msg: string) => {
    setWeatherBanner(msg);
    window.setTimeout(() => {
      setWeatherBanner((curr) => (curr === msg ? null : curr));
    }, 6000);
  }, []);

  const handleCapturePhoto = useCallback((customCaption?: string, forcedLandmarkId?: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    const p = progressRef.current;
    const zoneName = ZONES[p.currentZone]?.nameTh ?? 'เวียงเหนือ';
    const captionTh = customCaption ?? `ความทรงจำ ณ ${zoneName}`;
    lannaAudio.playSfx('chime');
    void eng.capturePhotoPackageAsync(captionTh).then((pkg) => {
      setCapturedPhoto({ dataUrl: pkg.dataUrl, captionTh });

      const existingStamps = p.passportStamps ?? {};
      const targetLandmark = forcedLandmarkId
        ? PASSPORT_LANDMARKS.find((lm) => lm.id === forcedLandmarkId)
        : PASSPORT_LANDMARKS.find((lm) => lm.zone === p.currentZone && !existingStamps[lm.id]) ??
          PASSPORT_LANDMARKS.find((lm) => lm.zone === p.currentZone);
      const isNewStamp = Boolean(targetLandmark && !existingStamps[targetLandmark.id]);

      const matchedQuests = getMatchedScenicPhotoQuests(
        p.currentZone,
        p.gameMinutes,
        p.weather,
        Date.now() < justStoppedRainUntilRef.current,
        p.photoQuestsDone ?? [],
      );
      const questBaht = matchedQuests.reduce((sum, q) => sum + q.rewardBaht, 0);
      const questXp = matchedQuests.reduce((sum, q) => sum + q.rewardXp, 0);
      const totalBaht = 40 + (isNewStamp ? 80 : 0) + questBaht;
      const totalXp = 20 + (isNewStamp ? 50 : 0) + questXp;

      setProgress((prev) => {
        const prevStamps = prev.passportStamps ?? {};
        const nextStamps = targetLandmark
          ? {
              ...prevStamps,
              [targetLandmark.id]: {
                landmarkId: targetLandmark.id,
                labelTh: targetLandmark.labelTh,
                capturedAt: Date.now(),
                photoThumb: pkg.thumbUrl,
              },
            }
          : prevStamps;
        const nextDone = matchedQuests.length > 0
          ? Array.from(new Set([...(prev.photoQuestsDone ?? []), ...matchedQuests.map((q) => q.id)]))
          : (prev.photoQuestsDone ?? []);
        return addPlayerXp(
          recordActivityCompletion(
            {
              ...prev,
              photosTaken: prev.photosTaken + 1,
              baht: prev.baht + totalBaht,
              passportStamps: nextStamps,
              photoQuestsDone: nextDone,
              inventory: { ...prev.inventory, postcard_uncle_doi: (prev.inventory.postcard_uncle_doi ?? 0) + 1 },
            },
            'photo_spot',
          ),
          totalXp,
        ).next;
      });

      const bonusParts: string[] = [];
      if (isNewStamp && targetLandmark) bonusParts.push(`ประทับตราพาสปอร์ต "${targetLandmark.labelTh}"`);
      if (matchedQuests.length > 0) bonusParts.push(`เควสต์ภาพ "${matchedQuests.map((q) => q.labelTh).join(', ')}"`);
      const extraTh = bonusParts.length > 0 ? ` • ${bonusParts.join(' + ')}` : '';
      showToast(`📸 ถ่ายภาพ "${captionTh}" สำเร็จ! (+฿${totalBaht} • +${totalXp} XP)${extraTh}`);
    });
  }, [showToast]);

  // Unlock background music strictly on the first user gesture (eliminates browser AudioContext autoplay warning)
  useEffect(() => {
    const resumeOnFirstInput = () => {
      lannaAudio.unlockAndStart();
    };
    window.addEventListener('pointerdown', resumeOnFirstInput, { once: true });
    window.addEventListener('keydown', resumeOnFirstInput, { once: true });
    return () => {
      window.removeEventListener('pointerdown', resumeOnFirstInput);
      window.removeEventListener('keydown', resumeOnFirstInput);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota
    }
  }, [progress]);

  const activeQuestGuide = getActiveQuestGuide(progress);

  useEffect(() => {
    document.body.dataset.state = gameState;
  }, [gameState]);

  useEffect(() => {
    if (gameState !== 'playing' || !(progress.questGuideEnabled ?? true) || !activeQuestGuide?.inCurrentZone) {
      engineRef.current?.setQuestGuideTarget(null);
    } else {
      engineRef.current?.setQuestGuideTarget({ x: activeQuestGuide.x, z: activeQuestGuide.z });
    }
  }, [gameState, progress.questGuideEnabled, activeQuestGuide]);

  // Keep engine synced with vehicle, nameplates, house claims, and collectible state
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.setPlayerName(progress.playerName);
    eng.setDogName(progress.dogName);
    eng.setVehicleState(progress.activeVehicleId, mountedVehicle, progress.headlightsOn, progress.engineStarted);
    eng.setQuestCollectiblesState(
      progress.foundLostCamera,
      (progress.inventory.herb_cave_lotus ?? 0) > 0 || progress.completedQuests.includes('q_mountain_herbs'),
    );
    eng.setDiscoveryState?.(progress.foundHomestayItems ?? [], progress.mysteryCluesFound ?? []);
  }, [
    progress.playerName,
    progress.dogName,
    progress.activeVehicleId,
    progress.headlightsOn,
    progress.engineStarted,
    progress.foundLostCamera,
    progress.inventory.herb_cave_lotus,
    progress.completedQuests,
    progress.foundHomestayItems,
    progress.mysteryCluesFound,
    mountedVehicle,
  ]);

  const mergedHouseClaims = { ...localHouseClaims, ...mpClient.houseClaims };
  houseClaimsRef.current = mergedHouseClaims;

  useEffect(() => {
    engineRef.current?.setHouseClaims(mergedHouseClaims);
  }, [localHouseClaims, mpPeersCount, mpRoomCode]);

  const handleToggleVehicleMount = useCallback(() => {
    if (bikeRef.current) {
      setRidingBicycle(false);
      engineRef.current?.setBicycleRiding(false);
      lannaAudio.playSfx('step');
      showToast('🚲 ลงจากจักรยานและจอดพักเรียบร้อย');
      return;
    }
    const p = progressRef.current;
    if (!p.activeVehicleId) {
      showToast('ยังไม่มีรถเป็นเจ้าของ! แวะไปซื้อได้ที่ "โชว์รูมรถเวียงเหนือ" ในหมู่บ้านหรือกดปุ่ม 🚗 รถ');
      return;
    }
    const nextMounted = !mountedRef.current;
    setMountedVehicle(nextMounted);
    setProgress((prev) => ({ ...prev, engineStarted: false }));
    engineRef.current?.setVehicleState(p.activeVehicleId, nextMounted, p.headlightsOn, false);
    const veh = VEHICLES.find((v) => v.id === p.activeVehicleId);
    lannaAudio.playSfx(nextMounted ? 'pickup' : 'step');
    showToast(
      nextMounted
        ? `ขึ้นนั่งบน "${veh?.nameTh ?? 'รถคู่ใจ'}" แล้ว! กดปุ่ม "🔑 สตาร์ทรถ [R]" เพื่อติดเครื่องยนต์ก่อนออกตัว`
        : 'ลงจากรถและดับเครื่องยนต์เรียบร้อย',
    );
  }, [showToast]);

  const handleToggleEngineStart = useCallback(() => {
    if (!mountedRef.current) return;
    setProgress((prev) => {
      const nextStarted = !prev.engineStarted;
      if (nextStarted) {
        lannaAudio.playStarterCrank();
      }
      engineRef.current?.setEngineStarted(nextStarted);
      showToast(
        nextStarted
          ? '🔑 สตาร์ทเครื่องยนต์ติดแล้ว! บังคับขับด้วย W/A/S/D หรือปุ่มเดินหน้า-ซ้าย-ขวาได้เลย'
          : '🛑 ดับเครื่องยนต์แล้ว',
      );
      return { ...prev, engineStarted: nextStarted };
    });
  }, [showToast]);

  const handleToggleHeadlights = useCallback(() => {
    setProgress((prev) => {
      const nextOn = !prev.headlightsOn;
      engineRef.current?.setVehicleState(prev.activeVehicleId, mountedRef.current, nextOn, prev.engineStarted);
      showToast(nextOn ? '💡 เปิดไฟหน้ารถสว่างแล้ว' : 'ปิดไฟหน้ารถแล้ว');
      return { ...prev, headlightsOn: nextOn };
    });
  }, [showToast]);

  const handleHonkHorn = useCallback(() => {
    if (!mountedRef.current) return;
    lannaAudio.playHorn();
  }, []);

  const handleTriggerInteract = useCallback(
    (target: InteractableTarget) => {
      const p = progressRef.current;
      if (
        target.kind === 'npc' ||
        target.kind === 'stall' ||
        target.kind === 'trophy_shelf' ||
        target.kind === 'convenience_shelf' ||
        target.kind === 'convenience_checkout' ||
        target.kind === 'dealership' ||
        target.kind === 'claim_house' ||
        target.kind === 'claim_stall' ||
        target.kind === 'photo_spot' ||
        target.kind === 'bike_rental' ||
        target.kind === 'sia_chai_door' ||
        target.kind === 'bank' ||
        target.kind === 'ride_ferris' ||
        target.kind === 'ride_carousel' ||
        target.kind.startsWith('workstation_')
      ) {
        setActiveModal(null);
        setWorldActivity(null);
        setActiveMiniGame(null);
        setDialogueNpc(null);
        setDialogueStall(null);
      }
      if (target.kind === 'ride_bicycle') {
        const nextRiding = !bikeRef.current;
        if (nextRiding && mountedRef.current) {
          setMountedVehicle(false);
          engineRef.current?.setVehicleState(p.activeVehicleId, false, p.headlightsOn, false);
        }
        setRidingBicycle(nextRiding);
        engineRef.current?.setBicycleRiding(nextRiding, target.refId || '#0284c7');
        lannaAudio.playSfx(nextRiding ? 'pickup' : 'step');
        showToast(
          nextRiding
            ? `🚲 ปั่น "${target.labelTh}" แล้ว! บังคับทิศทางด้วย WASD / ลูกศร หรือจอยสติ๊ก (กด V หรือปุ่มลงจักรยานเพื่อจอด)`
            : '🚲 ลงจากจักรยานเรียบร้อย',
        );
        return;
      }
      if (target.kind === 'pick_flower') {
        const res = pickFlower(p, target.refId || 'fl_cosmos');
        if (res.ok) {
          lannaAudio.playSfx('pickup');
          engineRef.current?.triggerPickFlowerAnim?.();
          engineRef.current?.setHeldVisual('flowers');
          setProgress(res.next);
        }
        showToast(res.messageTh);
        return;
      }
      if (target.kind === 'homestay_lost_item') {
        const res = collectHomestayLostItem(p, target.refId || 'lost_key_brass');
        if (res.ok) {
          lannaAudio.playSfx('chime');
          setProgress(res.next);
          engineRef.current?.setDiscoveryState?.(res.next.foundHomestayItems ?? [], res.next.mysteryCluesFound ?? []);
        }
        showToast(res.messageTh);
        return;
      }
      if (target.kind === 'mystery_clue') {
        const res = discoverMysteryClue(p, target.refId || 'clue_stone_seal');
        if (res.ok) {
          lannaAudio.playSfx('chime');
          setProgress(res.next);
          engineRef.current?.setDiscoveryState?.(res.next.foundHomestayItems ?? [], res.next.mysteryCluesFound ?? []);
        }
        showToast(res.messageTh);
        return;
      }
      if (target.kind === 'npc' && target.refId) {
        if (target.refId === 'npc_homestay_manager' && p.homestayBreakfastStage === 'bought') {
          lannaAudio.playSfx('chime');
          setProgress((prev) =>
            addPlayerXp(
              { ...prev, baht: prev.baht + 140, homestayBreakfastStage: 'delivered', playerMood: 'happy' },
              55,
            ).next,
          );
          showToast('🍳 ส่งมอบมื้อเช้ากาดเช้าให้อ้ายหนานแก้วเรียบร้อย! (+฿140 • +55 XP)');
        }
        const npc = NPCS.find((n) => n.id === target.refId) ?? null;
        const flowerCount = Object.values(p.pickedFlowers ?? {}).reduce((s, n) => s + n, 0);
        if (npc && flowerCount > 0) {
          setQuickSheet({
            titleTh: npc.nameTh,
            subtitleTh: npc.titleTh,
            actions: [
              {
                id: 'talk',
                icon: '💬',
                labelTh: 'พูดคุย & ดูภารกิจ',
                onSelect: () => setDialogueNpc(npc),
              },
              {
                id: 'trade_flowers',
                icon: '🌸',
                labelTh: `แลกดอกไม้กับ ${npc.nameTh} (${flowerCount} ดอก)`,
                subTh: 'รับเงินและค่าประสบการณ์ทันที',
                onSelect: () => {
                  const res = tradeFlowersForReward(progressRef.current);
                  if (res.ok) lannaAudio.playSfx('chime');
                  setProgress(res.next);
                  showToast(res.messageTh);
                },
              },
            ],
          });
          return;
        }
        setDialogueNpc(npc);
        southernVoice.speakCue('greet');
      } else if (target.kind === 'stall' && target.refId) {
        const stall = STALLS.find((s) => s.id === target.refId) ?? null;
        setDialogueStall(stall);
      } else if (target.kind === 'house_door') {
        const isOpen = engineRef.current?.toggleHouseDoor() ?? true;
        lannaAudio.playSfx('step');
        showToast(isOpen ? '🚪 เปิดประตูบ้านไม้สัก ๒ ชั้นแล้ว เดินเข้า-ออกได้เลย!' : '🚪 ปิดประตูบ้านเรียบร้อย');
      } else if (target.kind === 'house_bed') {
        if (target.refId?.startsWith('mp_house_')) {
          const claim = houseClaimsRef.current[target.refId];
          const isMine = p.claimedHouseId === target.refId || claim?.ownerId === mpClient.selfId;
          if (!isMine) {
            lannaAudio.playSfx('pound');
            showToast('🔑 ต้องกดจับจองบ้านที่ป้ายหน้าบ้านหลังนี้ก่อน จึงจะนอนพักบนเตียงได้!');
            return;
          }
        }
        lannaAudio.playSfx('chime');
        setProgress((prev) => {
          const advanced = advanceGameTime(prev.gameMinutes, prev.dayCount, prev.season, 720);
          return {
            ...prev,
            gameMinutes: advanced.gameMinutes,
            dayCount: advanced.dayCount,
            season: advanced.season,
            energy: prev.maxEnergy,
            playerMood: 'happy',
          };
        });
        showToast('😴 นอนหลับพักผ่อนบนเตียงเต็มอิ่ม! พลังงาน 100% และเวลาผ่านไป ๖ ชั่วโมง');
      } else if (target.kind === 'house_bath') {
        lannaAudio.playSfx('chime');
        setProgress((prev) => ({
          ...prev,
          energy: Math.min(prev.maxEnergy, prev.energy + 45),
          playerMood: 'happy',
        }));
        showToast('แช่น้ำสมุนไพรอุ่นในห้องน้ำชั้น ๒ สดชื่นผ่อนคลาย พลังงาน +45%!');
      } else if (target.kind === 'house_kitchen_food') {
        const dishId = target.refId || 'food_nam_prik_num';
        const item = CATALOG_BY_ID[dishId];
        if (p.kitchenStocksTaken.includes(dishId)) {
          showToast(`หยิบ "${item?.nameTh ?? 'อาหารในครัว'}" ไปแล้ววันนี้!`);
          return;
        }
        lannaAudio.playSfx('pickup');
        setProgress((prev) => ({
          ...prev,
          kitchenStocksTaken: [...prev.kitchenStocksTaken, dishId],
          inventory: { ...prev.inventory, [dishId]: (prev.inventory[dishId] ?? 0) + 1 },
          energy: Math.min(prev.maxEnergy, prev.energy + 15),
        }));
        showToast(`🍲 หยิบ "${item?.nameTh ?? 'ของอร่อยในครัว'}" จากโต๊ะครัวใส่กระเป๋าแล้ว (+15 พลัง)`);
      } else if (target.kind === 'trophy_shelf') {
        setActiveModal('trophies');
      } else if (target.kind === 'convenience_shelf' || target.kind === 'convenience_checkout') {
        setWorldActivity({
          kind: 'convenience',
          step: target.kind === 'convenience_checkout' ? 'checkout' : 'shelf',
        });
      } else if (target.kind === 'dealership') {
        if (!isDealershipOpen(p.gameMinutes)) {
          showToast('🌙 โชว์รูมปิดแล้ว (06:00–21:00 น.) ลองเดินไปเคาะประตู "บ้านเสี่ยชัย" ข้างๆ เพื่อปลุกเสี่ยมาขายรถได้เลย!');
          return;
        }
        setWorldActivity({ kind: 'dealership' });
      } else if (target.kind === 'sia_chai_door') {
        lannaAudio.playSfx('pound');
        engineRef.current?.summonUncleChaiOutside();
        if (!isDealershipOpen(p.gameMinutes)) {
          showToast('🚪 ก๊อกๆ! ลุงชัยเดินออกมาเปิดประตูหน้าบ้านแล้ว! เปิดโชว์รูมให้รอบพิเศษยามค่ำ!');
        } else {
          showToast('🚪 ลุงชัยเดินออกมาต้อนรับ: "สนใจดูรถคันไหน เข้าโชว์รูมได้เลย!"');
        }
        setWorldActivity({ kind: 'dealership' });
      } else if (target.kind === 'bank') {
        lannaAudio.playSfx('chime');
        setActiveModal('bank');
      } else if (target.kind === 'bike_rental') {
        setActiveModal('bike_rental');
      } else if (target.kind === 'guest_bike') {
        const bikeId = target.refId || 'guest_bike_1';
        const curRental = p.bikeRental ?? createDefaultBikeRentalState();
        if (curRental.retrievedGuestBikes.includes(bikeId)) {
          showToast('เก็บคืนจักรยานลูกค้าคันนี้ให้ร้านเช่าแล้ว!');
          return;
        }
        lannaAudio.playSfx('chime');
        const nextList = [...curRental.retrievedGuestBikes, bikeId];
        setProgress((prev) =>
          addPlayerXp(
            {
              ...prev,
              baht: prev.baht + 75,
              bikeRental: { ...(prev.bikeRental ?? createDefaultBikeRentalState()), retrievedGuestBikes: nextList },
            },
            25,
          ).next,
        );
        showToast(`🚲 เก็บจักรยานลูกค้ากลับร้านเช่าสำเร็จ! (${nextList.length}/2 คัน • +฿75 • +25 XP)`);
      } else if (target.kind === 'sit_seat') {
        engineRef.current?.sitOnSeat(target.x, target.y, target.z, 0);
        lannaAudio.playSfx('step');
        showToast(`🪑 นั่งพักที่ "${target.labelTh}" แล้ว (เดินหรือกดปุ่มลุกเพื่อออกเดินทางต่อ)`);
      } else if (target.kind === 'tea_house') {
        setHistoricShop('tea_house');
      } else if (target.kind === 'camera_shop') {
        setHistoricShop('camera_shop');
      } else if (target.kind === 'silver_shop') {
        setHistoricShop('silver_shop');
      } else if (target.kind === 'library_books') {
        setHistoricShop('library_books');
      } else if (target.kind === 'observatory') {
        const obsStatus = isObservatoryOpen(p.gameMinutes);
        if (!obsStatus.open) {
          lannaAudio.playSfx('pound');
          showToast('🔭 หอดูดาวเวียงเหนือเปิดเฉพาะเวลากลางคืน (18:30–05:30 น.) • ส่วนเมืองเก่าเดินเที่ยวได้ตลอด ๒๔ ชม.');
          return;
        }
        lannaAudio.playSfx('chime');
        setHistoricShop('observatory');
      } else if (target.kind === 'ride_ferris' || target.kind === 'ride_carousel') {
        setWorldActivity({
          kind: 'ride_fair',
          rideKind: target.kind === 'ride_ferris' ? 'ferris' : 'carousel',
        });
      } else if (target.kind === 'claim_house') {
        const houseId = target.refId || 'vl_house_1';
        const floors: 1 | 2 = houseId.includes('2') ? 2 : 1;
        setWorldActivity({ kind: 'claim_house', houseId, floors });
      } else if (target.kind === 'claim_stall') {
        setWorldActivity({ kind: 'claim_stall' });
      } else if (target.kind === 'photo_spot') {
        handleCapturePhoto(`จุดเช็กอิน ${ZONES[p.currentZone]?.nameTh ?? 'เวียงเหนือ'}`);
      } else if (target.kind === 'lost_camera') {
        if (p.foundLostCamera) {
          showToast('เก็บกล้องฟิล์มโบราณสายซิ่นสีแดงทองไว้ในกระเป๋าแล้ว นำไปคืนไหมฟ้าได้เลย!');
          return;
        }
        lannaAudio.playSfx('chime');
        setProgress((prev) => ({
          ...prev,
          foundLostCamera: true,
          inventory: { ...prev.inventory, quest_lost_camera: (prev.inventory.quest_lost_camera ?? 0) + 1 },
          heldItemId: 'quest_lost_camera',
          heldVisual: 'lost_camera',
        }));
        engineRef.current?.setHeldVisual('lost_camera');
        engineRef.current?.setQuestCollectiblesState(true, false);
        showToast('📷 พบ "กล้องฟิล์มโบราณสายซิ่นสีแดงทอง" ของไหมฟ้าแล้ว! รีบนำไปส่งคืนเธอเลย!');
      } else if (target.kind === 'cave_herb_collect') {
        if (!p.caveHerbUnlocked) {
          lannaAudio.playSfx('pound');
          showToast('🗝️ คุยกับ "พี่คำปัน (ชาวดอยนำทาง)" ปากทางขึ้นเขาเพื่อเปิดทางเข้าถ้ำผาคำก่อนนะ!');
          return;
        }
        if ((p.inventory.herb_cave_lotus ?? 0) > 0) {
          showToast('เก็บบัวหิมะถ้ำผาคำครบแล้ว! นำไปส่งมอบให้พี่คำปันได้เลย');
          return;
        }
        lannaAudio.playSfx('chime');
        setProgress((prev) => ({
          ...prev,
          inventory: { ...prev.inventory, herb_cave_lotus: (prev.inventory.herb_cave_lotus ?? 0) + 1 },
          heldItemId: 'herb_cave_lotus',
          heldVisual: 'herbs',
        }));
        engineRef.current?.setHeldVisual('herbs');
        engineRef.current?.setQuestCollectiblesState(p.foundLostCamera, true);
        showToast('🌿 เก็บ "บัวหิมะถ้ำผาคำ" ในรอบเดียวสำเร็จ! นำกลับไปมอบให้พี่คำปันได้เลย!');
      } else if (target.kind === 'temple_prayer') {
        lannaAudio.playSfx('chime');
        setProgress((prev) =>
          recordActivityCompletion(
            {
              ...prev,
              energy: Math.min(prev.maxEnergy, prev.energy + 30),
              playerMood: 'happy',
            },
            'temple_prayer',
          ),
        );
        showToast('🙏 ไหว้พระประธานทองคำขอพรเป็นสิริมงคล จิตใจสงบร่มเย็น (พลังงาน +30%)');
      } else if (target.kind === 'siamsie') {
        setActiveModal('siamsie');
      } else if (target.kind === 'train_station') {
        setActiveModal('train_station');
      } else if (target.kind === 'public_restroom') {
        lannaAudio.playSfx('step');
        setProgress((prev) => ({
          ...prev,
          energy: Math.min(prev.maxEnergy, prev.energy + 18),
        }));
        showToast('🚻 เข้าห้องน้ำสาธารณะล้างหน้าล้างตา สดชื่นพร้อมลุยกาดต่อ! (พลังงาน +18%)');
      } else if (target.kind === 'workstation_cook') {
        setActiveMiniGame('cook_nam_prik');
      } else if (target.kind === 'workstation_khantoke') {
        setActiveMiniGame('arrange_khantoke');
      } else if (target.kind === 'workstation_weave') {
        setActiveMiniGame('weave_lanna');
      } else if (target.kind === 'workstation_rhythm') {
        setActiveMiniGame('rhythm_salo_sueng');
      } else if (target.kind === 'workstation_temple_fair') {
        setActiveMiniGame('temple_fair');
      } else if (target.kind === 'workstation_safe') {
        setActiveMiniGame('crack_safe');
      } else if (target.kind === 'workstation_herb') {
        setActiveMiniGame('brew_herbs');
      } else if (target.kind === 'workstation_radio') {
        setActiveMiniGame('repair_radio');
      } else if (target.kind === 'workstation_warrior') {
        setActiveMiniGame('warrior_duel');
      } else if (target.kind === 'workstation_singer') {
        setActiveMiniGame('singer_audition');
      } else if (target.kind === 'shrine_waterfall') {
        lannaAudio.playSfx('chime');
        const prepared = recordActivityCompletion({ ...p, incenseLit: true }, 'shrine_waterfall');
        const res = completeQuestById(prepared, 'q_waterfall_offerings');
        if (res.ok) {
          setProgress({ ...res.next, incenseLit: true, heldVisual: 'incense' });
          engineRef.current?.setHeldVisual('incense');
          showToast('ถวายของบูชาศาลผูกผ้าสีสำเร็จ! ขอพรชมปลาหลากสีใต้น้ำตกใสสะอาด');
        } else {
          setProgress((prev) =>
            recordActivityCompletion(
              { ...prev, incenseLit: true, heldVisual: 'incense', playerMood: 'happy' },
              'shrine_waterfall',
            ),
          );
          engineRef.current?.setHeldVisual('incense');
          showToast('จุดธูปไหว้ศาลผูกผ้าเจ็ดสีเรียบร้อย จิตใจสงบร่มเย็นรับสายน้ำตก!');
        }
      } else if (target.kind === 'hotspring') {
        lannaAudio.playSfx('chime');
        setProgress((prev) => ({ ...prev, energy: prev.maxEnergy, baht: prev.baht + 60, playerMood: 'happy' }));
        showToast('แช่บ่อน้ำพุร้อนธรรมชาติกลางหุบเขา สดชื่นพลัง 100% (+฿60 โบนัสการท่องเที่ยว)');
      } else if (target.kind === 'harvest_crop') {
        lannaAudio.playSfx('pickup');
        const isMtn = p.currentZone === 'mountain';
        const itemId = isMtn ? 'food_strawberry_fresh' : 'food_doi_coffee';
        const xpGain = addPlayerXp(p, 25);
        setProgress((prev) => {
          const withCrop: PlayerProgress = {
            ...prev,
            baht: prev.baht + 110,
            cropsHarvested: prev.cropsHarvested + 1,
            inventory: { ...prev.inventory, [itemId]: (prev.inventory[itemId] ?? 0) + 1 },
            heldItemId: itemId,
            heldVisual: isMtn ? 'herbs' : 'coffee_tray',
          };
          return addPlayerXp(withCrop, 25).next;
        });
        engineRef.current?.setHeldVisual(isMtn ? 'herbs' : 'coffee_tray');
        showToast(
          xpGain.leveledUp
            ? `🎉 เลื่อนระดับเป็น Lv.${xpGain.newLevel} แล้ว! ปลดล็อกรถระดับสูงขึ้นได้ที่โชว์รูม`
            : isMtn
            ? 'เก็บสตรอว์เบอร์รีและส้มดอยสดๆ (+฿110 • +25 XP)'
            : 'เก็บใบชาอู่หลงและกาแฟดอย (+฿110 • +25 XP)',
        );
      }
    },
    [showToast, handleCapturePhoto],
  );

  // Mount Three.js Engine ONCE
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const initial = progressRef.current;
    const engine = new LannaThreeEngine(mount, initial.wardrobe, initial.heldVisual, {
      onNearbyTargetChange: (t) => setNearbyTarget(t),
      onTriggerInteract: (t) => handleTriggerInteract(t),
      onGhostAlert: () => {
        // Ghost horror quest retired — waterfall is now a peaceful scenic landmark with swimming fish
        setGhostAlert(0);
        setGhostWarning(null);
      },
      onLabelsUpdate: (lbls) => setLabels(lbls),
      onSwimChange: (swimming) => setIsSwimming(swimming),
      onSitChange: (sitting) => setIsSitting(sitting),
      onPlayerMoveSync: (x, y, z, rotY) => {
        const cur = progressRef.current;
        mpClient.sendState({
          name: cur.playerName,
          dogName: cur.dogName,
          zone: cur.currentZone,
          x,
          y,
          z,
          rotY,
          wardrobe: cur.wardrobe,
          heldVisual: cur.heldVisual,
          activeVehicleId: mountedRef.current ? cur.activeVehicleId : null,
          action: engineRef.current?.getPlayerAction?.() ?? 'idle',
          micState: micStateRef.current,
          isSpeaking: micSpeakingRef.current,
        });
      },
    });
    engineRef.current = engine;
    engine.setPlayerName(initial.playerName);
    engine.setDogName(initial.dogName);
    engine.setVehicleState(initial.activeVehicleId, false, initial.headlightsOn);

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setGameState('playing');
      document.body.dataset.state = 'playing';
      engine.enterZone(initial.currentZone, initial.origin, initial.placedTrophies);
      lannaAudio.setMood(ZONES[initial.currentZone].musicMood);
      lannaAudio.setWeather(initial.weather);
      mpClient.connectAndJoin({
        roomCode: DEFAULT_SHARED_ROOM,
        isPublic: true,
        name: initial.playerName || 'นักเดินทางล้านนา',
        dogName: initial.dogName || 'เจ้าปุยฝ้าย',
        zone: initial.currentZone,
        wardrobe: initial.wardrobe,
        heldVisual: initial.heldVisual,
        activeVehicleId: null,
      });
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [handleTriggerInteract]);

  // Brisk Time Tick (1 real sec = 1.25 in-game mins) + Cold-water Swim Energy Drain + Infrequent Auto-Weather
  useEffect(() => {
    let realSecElapsed = 0;
    const timer = window.setInterval(() => {
      if (gameStateRef.current !== 'playing') return;
      realSecElapsed += 1;
      setProgress((prev) => {
        const next = advanceGameTime(prev.gameMinutes, prev.dayCount, prev.season, 1);
        let nextWeather = prev.weather;
        // Infrequent natural weather shifts (~every 95 real seconds, mostly clear/misty so shops stay open)
        if (realSecElapsed % 95 === 0) {
          const r = Math.random();
          if (r < 0.04) nextWeather = 'heavy_rain';
          else if (r < 0.16) nextWeather = 'light_rain';
          else if (r < 0.38) nextWeather = 'misty';
          else nextWeather = 'clear';
        } else if (next.wrappedDay) {
          const r = Math.random();
          nextWeather =
            next.season === 'rainy'
              ? r < 0.25 ? 'light_rain' : r < 0.5 ? 'misty' : 'clear'
              : next.season === 'winter'
              ? r < 0.35 ? 'misty' : 'clear'
              : r < 0.12 ? 'light_rain' : 'clear';
        }
        if (nextWeather !== prev.weather) {
          const wasRain = prev.weather === 'light_rain' || prev.weather === 'heavy_rain';
          const isClearNow = nextWeather === 'clear' || nextWeather === 'misty';
          if (wasRain && isClearNow) {
            justStoppedRainUntilRef.current = Date.now() + 30000;
          }
          showWeatherBanner(getWeatherNotificationTh(nextWeather, next.season, next.gameMinutes));
        }
        const nextEnergy = swimRef.current ? Math.max(12, prev.energy - 0.9) : prev.energy;
        engineRef.current?.setAtmosphereState(next.gameMinutes, nextWeather, prev.incenseLit);
        lannaAudio.setWeather(nextWeather);
        return {
          ...prev,
          energy: nextEnergy,
          gameMinutes: next.gameMinutes,
          dayCount: next.dayCount,
          season: next.season,
          weather: nextWeather,
        };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [showWeatherBanner]);

  // Multiplayer listener binding
  useEffect(() => {
    mpClient.onUpdate = () => {
      setMpRoomCode(mpClient.roomCode);
      setMpPeersCount(mpClient.peers.size);
      setMpChatLog([...mpClient.chatLog]);
      engineRef.current?.syncRemotePeers(Array.from(mpClient.peers.values()));
      engineRef.current?.setHouseClaims({ ...localHouseClaims, ...mpClient.houseClaims });
    };
    mpClient.onCoopNotice = (msg) => showToast(msg);
    const syncPeerTick = window.setInterval(() => {
      if (mpClient.peers.size > 0) {
        engineRef.current?.syncRemotePeers(Array.from(mpClient.peers.values()));
      }
    }, 120);
    return () => clearInterval(syncPeerTick);
  }, [showToast, localHouseClaims]);

  // WebRTC Voice manager listener -> updates HUD & 3D speaking ring on local avatar
  useEffect(() => {
    voiceRtc.onChange = (st) => {
      setMicState(st.micState);
      setMicEnabled(st.micState === 'on');
      setMicSpeaking(st.isSpeaking);
      setMicLevel(st.micLevel);
      setSpeakerMuted(st.speakerMuted);
      engineRef.current?.setLocalSpeaking?.(st.isSpeaking);
    };
    return () => {
      voiceRtc.onChange = null;
    };
  }, []);

  const handleToggleVoiceMic = useCallback(async () => {
    if (micStateRef.current === 'on') {
      voiceRtc.setMicMuted(true);
      showToast('🔇 ปิดเสียงไมค์ชั่วคราวแล้ว');
      return;
    }
    if (micStateRef.current === 'muted') {
      voiceRtc.setMicMuted(false);
      setMicGuideTh(null);
      showToast('🎙️ เปิดไมโครโฟนสนทนาในห้องรวมแล้ว');
      return;
    }
    const res = await voiceRtc.enableMic();
    if (res.ok) {
      setMicGuideTh(null);
      showToast('🎙️ เปิดไมโครโฟนสนทนาสดในห้อง wiangnuea-main แล้ว!');
    } else {
      const msg = res.guideTh ?? 'ไม่สามารถเปิดไมค์ได้ในขณะนี้ ใช้แชทข้อความแทนได้เลย';
      setMicState('off');
      setMicEnabled(false);
      setMicGuideTh(msg);
      setGlobeInitialTab('chat');
      setActiveModal('globe');
      showToast(msg);
    }
  }, [showToast]);

  const openCreatorStudio = useCallback(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    lannaAudio.unlockAndStart();
    setGameState('creator');
    document.body.dataset.state = 'creator';
    engineRef.current?.loadCreatorStage();
  }, []);

  const startSoloGame = useCallback(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    lannaAudio.unlockAndStart();
    const locked = applyCreatorProfile(progressRef.current, { lockCareer: true });
    setProgress(locked);
    lannaAudio.setMood(ZONES[locked.currentZone].musicMood);
    lannaAudio.setWeather(locked.weather);
    engineRef.current?.setPlayerName(locked.playerName);
    engineRef.current?.setDogName(locked.dogName);
    setGameState('playing');
    document.body.dataset.state = 'playing';
    engineRef.current?.enterZone(locked.currentZone, locked.origin, locked.placedTrophies);
    engineRef.current?.setDiscoveryState?.(locked.foundHomestayItems ?? [], locked.mysteryCluesFound ?? []);
    // Auto-join default shared online room wiangnuea-main
    mpClient.connectAndJoin({
      roomCode: DEFAULT_SHARED_ROOM,
      isPublic: true,
      name: locked.playerName || 'นักเดินทางล้านนา',
      dogName: locked.dogName || 'เจ้าปุยฝ้าย',
      zone: locked.currentZone,
      wardrobe: locked.wardrobe,
      heldVisual: locked.heldVisual,
      activeVehicleId: null,
    });
    lannaAudio.playSfx('chime');
    if (welcomeTimerRef.current) window.clearTimeout(welcomeTimerRef.current);
    setShowWelcomeBanner(true);
    welcomeTimerRef.current = window.setTimeout(() => setShowWelcomeBanner(false), 5200);
  }, []);

  // Global keyboard shortcuts (Enter/Space Title -> Creator, H HUD, E interact, V mount vehicle, L headlights, B horn, Esc/P Pause)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if (gameStateRef.current === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        openCreatorStudio();
        return;
      }
      if (gameStateRef.current === 'playing') {
        if (e.code === 'KeyH') {
          setHudCollapsed((v) => !v);
        } else if (e.code === 'KeyE' && nearbyRef.current) {
          handleTriggerInteract(nearbyRef.current);
        } else if (e.code === 'KeyV') {
          handleToggleVehicleMount();
        } else if (e.code === 'KeyR' && mountedRef.current) {
          handleToggleEngineStart();
        } else if (e.code === 'KeyL' && mountedRef.current) {
          handleToggleHeadlights();
        } else if (e.code === 'KeyB' && mountedRef.current) {
          handleHonkHorn();
        } else if (e.code === 'Escape' || e.code === 'KeyP') {
          if (hasSubModalRef.current) {
            setWorldActivity(null);
            setHistoricShop(null);
            setDialogueNpc(null);
            setDialogueStall(null);
            setActiveMiniGame(null);
            setActiveModal(null);
          } else {
            setActiveModal((m) => (m ? null : 'pause'));
          }
        }
      } else if (gameStateRef.current === 'paused' && (e.code === 'Escape' || e.code === 'KeyP')) {
        setGameState('playing');
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTriggerInteract, openCreatorStudio, handleToggleVehicleMount, handleToggleEngineStart, handleToggleHeadlights, handleHonkHorn]);

  const handleSelectOrigin = (origin: OriginId) => {
    const cfg = ORIGINS.find((o) => o.id === origin) ?? ORIGINS[0];
    setProgress((prev) => ({
      ...prev,
      origin,
      wardrobe: { ...cfg.defaultWardrobe },
    }));
    engineRef.current?.setWardrobe(cfg.defaultWardrobe, progress.heldVisual);
  };

  const handleTravelZone = (zoneId: ZoneId) => {
    const access = isZoneAccessible(zoneId, progress.gameMinutes, progress.weather);
    if (!access.allowed) {
      showToast(access.reasonTh || 'ไม่สามารถเดินทางไปที่นี่ได้ในขณะนี้');
      return;
    }
    setActiveModal(null);
    setGhostAlert(0);
    setGhostWarning(null);
    setIsSwimming(false);
    setRidingBicycle(false);
    engineRef.current?.setBicycleRiding(false);
    lannaAudio.setGhostDanger(0);
    lannaAudio.setMood(ZONES[zoneId].musicMood);
    setProgress((prev) => {
      const deliveredBreakfast = zoneId === 'homestay' && prev.homestayBreakfastStage === 'bought';
      if (deliveredBreakfast) {
        showToast('🍳 นำของฝากจากกาดเช้ากลับมาถึงโฮมสเตย์แล้ว! ไปส่งอ้ายหนานแก้วเพื่อรับรางวัล (+฿140)');
      }
      return { ...prev, currentZone: zoneId };
    });
    engineRef.current?.enterZone(zoneId, progress.origin, progress.placedTrophies);
    const passportReq = getPassportRequirementNote(zoneId);
    showToast(passportReq ? `เดินทางถึง ${ZONES[zoneId].nameTh} แล้ว! • ${passportReq}` : `เดินทางถึง ${ZONES[zoneId].nameTh} แล้ว!`);
  };

  const handleToggleGraphicsQuality = useCallback(() => {
    setProgress((prev) => {
      const nextQ = (prev.graphicsQuality ?? 'high') === 'high' ? 'low' : 'high';
      engineRef.current?.setGraphicsQuality(nextQ);
      showToast(nextQ === 'low' ? '⚡ เปิดโหมดกราฟิก Low (เน้นลื่น 60 FPS)' : '✨ เปิดโหมดกราฟิก High (ภาพสวยเต็มรายละเอียด)');
      return { ...prev, graphicsQuality: nextQ };
    });
  }, []);

  useEffect(() => {
    engineRef.current?.setGraphicsQuality(progress.graphicsQuality ?? 'high');
  }, [progress.graphicsQuality]);

  const handleTrainTravel = (
    zoneId: ZoneId,
    fareBaht: number,
    passengers = 1,
    method: PaymentMethod = 'cash',
  ) => {
    const access = isZoneAccessible(zoneId, progress.gameMinutes, progress.weather);
    if (!access.allowed) {
      showToast(access.reasonTh || 'ขบวนรถไฟไปปลายทางนี้ปิดให้บริการชั่วคราว');
      return;
    }
    const gate = getPassportGateStatus(progress, zoneId);
    if (gate.required && !gate.ready && gate.messageTh) {
      showToast(gate.messageTh);
    }
    const payResult = processPayment(progress, fareBaht, method, `ตั๋วรถไฟไป ${TRAIN_STATIONS[zoneId].stationNameTh} (${passengers} คน)`);
    if (!payResult.ok) {
      showToast(payResult.messageTh);
      return;
    }
    lannaAudio.playTrainWhistle();
    setActiveModal(null);
    setGhostAlert(0);
    setGhostWarning(null);
    setIsSwimming(false);
    setRidingBicycle(false);
    engineRef.current?.setBicycleRiding(false);
    lannaAudio.setGhostDanger(0);
    setProgress(payResult.next);
    const finishArrival = () => {
      setTrainRideTarget(null);
      lannaAudio.setMood(ZONES[zoneId].musicMood);
      setProgress((prev) => ({ ...prev, currentZone: zoneId }));
      engineRef.current?.enterZone(zoneId, progressRef.current.origin, progressRef.current.placedTrophies);
      const passportReq = getPassportRequirementNote(zoneId);
      const extraNote = passportReq ? ` • ${passportReq}` : '';
      showToast(`🚂 ถึงสถานี ${TRAIN_STATIONS[zoneId].stationNameTh} แล้ว (${passengers} คน${fareBaht > 0 ? ` • ${payResult.messageTh}` : ' • ฟรี!'})${extraNote}`);
    };
    setTrainRideTarget(zoneId);
    showToast(`🚂 กำลังเดินทางไปสถานี ${TRAIN_STATIONS[zoneId].stationNameTh}...`);
    if (engineRef.current) {
      engineRef.current.startTrainCabinRide(finishArrival, zoneId);
    } else {
      finishArrival();
    }
  };

  const handleAwardRafflePrize = (prize: StarFairPrize, ticketCostBaht: number) => {
    setProgress((prev) => {
      const nextBaht = Math.max(0, prev.baht - ticketCostBaht + prize.bonusBaht);
      const nextInv = {
        ...prev.inventory,
        [prize.itemId]: (prev.inventory[prize.itemId] ?? 0) + 1,
      };
      return addPlayerXp(
        recordActivityCompletion(
          {
            ...prev,
            baht: nextBaht,
            inventory: nextInv,
          },
          'temple_fair',
        ),
        18,
      ).next;
    });
  };

  const handleUpdateWardrobe = (nextW: WardrobeSelection) => {
    setProgress((prev) => ({ ...prev, wardrobe: nextW }));
    engineRef.current?.setWardrobe(nextW, progress.heldVisual);
  };

  const handleBuyItem = (itemId: string) => {
    const res = buyCatalogItem(progress, itemId, 1);
    if (res.ok) {
      lannaAudio.playSfx('pickup');
      const isBreakfastItem =
        progress.currentZone === 'morning_market' &&
        (itemId === 'food_moo_ping_sticky' || itemId === 'ing_sticky_rice');
      if (isBreakfastItem && (progress.homestayBreakfastStage ?? 'none') !== 'delivered') {
        setProgress({ ...res.next, homestayBreakfastStage: 'bought' });
        showToast(`${res.messageTh} • ☕ นำของฝากจากกาดเช้ากลับไปให้อ้ายหนานแก้วที่โฮมสเตย์ได้เลย!`);
        return;
      }
    }
    setProgress(res.next);
    showToast(res.messageTh);
  };

  const handleBuyCart = (cart: Record<string, number>) => {
    let cur = progress;
    let totalCount = 0;
    let totalSpent = 0;
    for (const [id, qty] of Object.entries(cart)) {
      if (qty <= 0) continue;
      const item = CATALOG_BY_ID[id];
      const res = buyCatalogItem(cur, id, qty);
      if (!res.ok) {
        showToast(res.messageTh);
        return;
      }
      cur = res.next;
      totalCount += qty;
      totalSpent += (item?.price ?? 0) * qty;
    }
    lannaAudio.playSfx('chime');
    setProgress(cur);
    showToast(`🏪 ชำระเงินเคาน์เตอร์ร้านสะดวกซื้อสำเร็จ! ซื้อ ${totalCount} ชิ้น (-฿${totalSpent.toLocaleString()})`);
  };

  const handleBuyOrSelectVehicle = (vehicleId: VehicleId) => {
    const res = buyVehicle(progress, vehicleId);
    if (res.ok) {
      lannaAudio.playSfx('chime');
      setRidingBicycle(false);
      engineRef.current?.setBicycleRiding(false);
      setProgress(res.next);
      setMountedVehicle(true);
      engineRef.current?.setVehicleState(vehicleId, true, res.next.headlightsOn, false);
    }
    showToast(res.messageTh);
  };

  const handleSellOwnStallItem = (itemId: string) => {
    const res = sellOwnStallItem(progress, itemId);
    if (res.ok) lannaAudio.playSfx('chime');
    setProgress(res.next);
    showToast(res.messageTh);
  };

  const handleConfirmClaimHouse = (houseId: string) => {
    lannaAudio.playSfx('chime');
    const claim: HouseClaimInfo = {
      houseId,
      ownerId: mpClient.selfId,
      ownerName: progress.playerName,
    };
    setLocalHouseClaims((prev) => ({ ...prev, [houseId]: claim }));
    mpClient.sendClaimHouse(houseId, progress.playerName);
    setProgress((prev) => ({ ...prev, claimedHouseId: houseId }));
    showToast(`🏡 จับจองบ้านและขึ้นป้ายชื่อ "${progress.playerName}" เรียบร้อย!`);
  };

  const handleTakePhoto = () => {
    const xpPreview = addPlayerXp(progress, 25);
    setProgress((prev) => {
      const updated: PlayerProgress = recordActivityCompletion(
        {
          ...prev,
          photosTaken: prev.photosTaken + 1,
          baht: prev.baht + 60,
          inventory: { ...prev.inventory, postcard_uncle_doi: (prev.inventory.postcard_uncle_doi ?? 0) + 1 },
        },
        'photo_spot',
      );
      return addPlayerXp(updated, 25).next;
    });
    showToast(
      xpPreview.leveledUp
        ? `🎉 เลื่อนระดับเป็น Lv.${xpPreview.newLevel} แล้ว! ปลดล็อกรถระดับสูงขึ้นได้ที่โชว์รูม`
        : '📸 แชะ! ได้รับโปสการ์ดตึกแถวเก่า โบนัส +฿60 และ +25 XP',
    );
  };

  const handleEatItem = (itemId: string) => {
    const res = consumeFoodItem(progress, itemId);
    if (res.ok) lannaAudio.playSfx('chime');
    setProgress(res.next);
    showToast(res.messageTh);
  };

  const handleHoldItem = (itemId: string) => {
    const item = CATALOG_BY_ID[itemId];
    if (!item || !item.heldVisual) return;
    lannaAudio.playSfx('pickup');
    setProgress((prev) => ({ ...prev, heldItemId: itemId, heldVisual: item.heldVisual! }));
    engineRef.current?.setHeldVisual(item.heldVisual);
    setActiveModal(null);
    showToast(`กำลังถือ "${item.nameTh}" อยู่ในมือ 3 มิติ!`);
  };

  const handleDropHeldItem = () => {
    setProgress((prev) => ({ ...prev, heldItemId: null, heldVisual: 'none' }));
    engineRef.current?.setHeldVisual('none');
  };

  const handleToggleTrophy = (trophyId: string) => {
    const res = toggleTrophyOnShelf(progress, trophyId);
    lannaAudio.playSfx('chime');
    setProgress(res.next);
    engineRef.current?.refreshTrophies(progress.origin, res.next.placedTrophies);
    showToast(res.messageTh);
  };

  const handleGiveGift = (npcId: string, itemId: string, favCat: string) => {
    const res = giveGiftToNpc(progress, npcId, itemId, favCat);
    if (res.ok) lannaAudio.playSfx(res.deltaAffinity > 0 ? 'chime' : 'pound');
    setProgress(res.next);
    showToast(res.messageTh);
  };

  const handleProvokeNpc = (npcId: string, reason: 'rude' | 'lie') => {
    lannaAudio.playSfx('pound');
    const res = triggerNpcAnger(progress, npcId, reason);
    setProgress(res.next);
    showToast(res.messageTh);
  };

  const handleApologizeNpc = (npcId: string) => {
    lannaAudio.playSfx('chime');
    const res = apologizeToNpc(progress, npcId);
    setProgress(res.next);
    showToast(res.messageTh);
  };

  const handleSelectCareerViaRecruiter = (careerId: string) => {
    const res = changeCareerViaRecruiter(progress, careerId);
    if (res.ok) lannaAudio.playSfx('chime');
    setProgress(res.next);
    showToast(res.messageTh);
  };

  const handleUnlockCaveHerb = () => {
    lannaAudio.playSfx('chime');
    setProgress((prev) => recordActivityCompletion({ ...prev, caveHerbUnlocked: true }, 'cave_herb_unlocked'));
    showToast('🗝️ พี่คำปันเปิดทางเข้า "ถ้ำผาคำ" ให้แล้ว! เดินเข้าไปเก็บบัวหิมะในรอบเดียวได้เลย!');
  };

  const handlePassLaplaeTruth = () => {
    lannaAudio.playSfx('chime');
    setProgress((prev) => recordActivityCompletion(prev, 'laplae_truth'));
  };

  const handleCompleteQuest = (questId: string) => {
    const res = completeQuestById(progress, questId);
    if (res.ok) {
      southernVoice.speakRareItem();
      lannaAudio.playSfx('chime');
      const xpRes = addPlayerXp(
        {
          ...res.next,
          trackedQuestId: res.next.trackedQuestId === questId ? null : res.next.trackedQuestId,
        },
        80,
      );
      setProgress(xpRes.next);
      engineRef.current?.refreshTrophies(progress.origin, xpRes.next.placedTrophies);
      if (mpRoomCode) {
        mpClient.sendCoopQuest(progress.playerName, questId, res.messageTh);
      }
      showToast(
        xpRes.leveledUp
          ? `🎉 เลื่อนระดับเป็น Lv.${xpRes.newLevel} แล้ว! ปลดล็อกรถระดับสูงขึ้นได้ที่โชว์รูม`
          : `${res.messageTh} (+80 XP)`,
      );
      return;
    }
    showToast(res.messageTh);
  };

  const handleMiniGameComplete = (
    res: {
      bahtEarned: number;
      rewardItemId?: string;
      holdVisual?: PlayerProgress['heldVisual'];
      singerPassed?: boolean;
      messageTh: string;
    },
    completedGameId: MiniGameId | null,
  ) => {
    setActiveMiniGame(null);
    const xpPreview = addPlayerXp(progress, 45);
    setProgress((prev) => {
      const nextInv = { ...prev.inventory };
      if (res.rewardItemId) {
        nextInv[res.rewardItemId] = (nextInv[res.rewardItemId] ?? 0) + 1;
      }
      const withAct = completedGameId
        ? recordActivityCompletion(
            {
              ...prev,
              baht: prev.baht + res.bahtEarned,
              inventory: nextInv,
              heldItemId: res.rewardItemId ?? prev.heldItemId,
              heldVisual: res.holdVisual ?? prev.heldVisual,
              singerAuditionPassed: res.singerPassed ? true : prev.singerAuditionPassed,
            },
            `minigame_${completedGameId}`,
          )
        : {
            ...prev,
            baht: prev.baht + res.bahtEarned,
            inventory: nextInv,
            heldItemId: res.rewardItemId ?? prev.heldItemId,
            heldVisual: res.holdVisual ?? prev.heldVisual,
            singerAuditionPassed: res.singerPassed ? true : prev.singerAuditionPassed,
          };
      return addPlayerXp(withAct, 45).next;
    });
    if (res.holdVisual) {
      engineRef.current?.setHeldVisual(res.holdVisual);
    }
    showToast(
      xpPreview.leveledUp
        ? `🎉 เลื่อนระดับเป็น Lv.${xpPreview.newLevel} แล้ว! ปลดล็อกรถระดับสูงขึ้นได้ที่โชว์รูม`
        : `${res.messageTh} (+45 XP)`,
    );
  };

  const handleJoinMpRoom = (code: string, isPublic = false) => {
    lannaAudio.unlockAndStart();
    mpClient.connectAndJoin({
      roomCode: code,
      isPublic,
      name: progress.playerName || 'นักเดินทางล้านนา',
      dogName: progress.dogName || 'เจ้าปุยฝ้าย',
      zone: progress.currentZone,
      wardrobe: progress.wardrobe,
      heldVisual: progress.heldVisual,
      activeVehicleId: mountedVehicle ? progress.activeVehicleId : null,
    });
    if (gameState === 'title' || gameState === 'creator') {
      startSoloGame();
    }
    showToast(`เชื่อมต่อห้องออนไลน์ ${code} แล้ว!`);
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-stone-950">
      {/* Isolated Three.js WebGL Mount Container */}
      <div ref={canvasMountRef} data-testid="three-canvas" className="fixed inset-0 z-10" />

      {/* STEP 1: Live 3D Cover Screen (no static image overlay) */}
      {gameState === 'title' && (
        <TitleScreen
          onStartSolo={openCreatorStudio}
          onOpenHowToPlay={() => setActiveModal('how_to_play')}
        />
      )}

      {/* STEP 2: Fast 3-Tabbed 3D Character Studio */}
      {gameState === 'creator' && (
        <CharacterCreatorScreen
          playerName={progress.playerName}
          dogName={progress.dogName}
          selectedOrigin={progress.origin}
          activeCareerId={progress.activeCareerId}
          wardrobe={progress.wardrobe}
          onChangeName={(name) => setProgress((p) => ({ ...p, playerName: name }))}
          onChangeDogName={(name) => {
            setProgress((p) => ({ ...p, dogName: name }));
            engineRef.current?.setDogName(name);
          }}
          onSelectOrigin={handleSelectOrigin}
          onSelectCareer={(careerId) => setProgress((p) => ({ ...p, activeCareerId: careerId }))}
          onUpdateWardrobe={handleUpdateWardrobe}
          onSelectPreset={(presetId, origin, careerId, wardrobe) => {
            setProgress((p) => ({
              ...p,
              checkinPresetId: presetId,
              origin,
              activeCareerId: careerId,
              wardrobe: { ...wardrobe },
            }));
            engineRef.current?.setWardrobe(wardrobe, progress.heldVisual);
          }}
          onBackToCover={() => {
            setGameState('title');
            engineRef.current?.loadTitleStage();
          }}
          onOpenMultiplayer={() => setActiveModal('multiplayer')}
          onEnterWorld={startSoloGame}
        />
      )}

      {/* Playing HUD */}
      {(gameState === 'playing' || gameState === 'paused') && (
        <HudOverlay
          progress={progress}
          hudCollapsed={hudCollapsed}
          onToggleHud={() => setHudCollapsed((v) => !v)}
          nearbyTarget={nearbyTarget}
          labels={labels}
          ghostWarning={ghostWarning}
          ghostAlert={ghostAlert}
          isSwimming={isSwimming}
          isSitting={isSitting}
          onStandUp={() => engineRef.current?.standUp()}
          mountedVehicle={mountedVehicle}
          toastMessage={toastMessage}
          voiceCaption={voiceCaption}
          musicMuted={musicMuted}
          trackNameTh={lannaAudio.currentTrackNameTh}
          peerCount={mpPeersCount}
          questGuide={activeQuestGuide}
          questGuideEnabled={progress.questGuideEnabled ?? true}
          onToggleQuestGuide={() =>
            setProgress((p) => {
              const nextEnabled = !(p.questGuideEnabled ?? true);
              showToast(nextEnabled ? 'เปิดตัวชี้จุดนำทางเควสต์แล้ว' : 'ปิดตัวชี้จุดนำทางแล้ว สามารถเดินเล่นอิสระได้เต็มที่!');
              return { ...p, questGuideEnabled: nextEnabled };
            })
          }
          onTravelQuestZone={handleTravelZone}
          onInteract={handleTriggerInteract}
          onOpenModal={(m) => {
            setWorldActivity(null);
            setDialogueNpc(null);
            setDialogueStall(null);
            setActiveMiniGame(null);
            if (m === 'dealership') {
              setActiveModal(null);
              setWorldActivity({ kind: 'dealership' });
            } else {
            if (m === 'globe') setGlobeInitialTab('players');
            setActiveModal(m);
            }
          }}
          onToggleVehicleMount={handleToggleVehicleMount}
          onExitVehicleSafely={() => {
            if (bikeRef.current) {
              setRidingBicycle(false);
              engineRef.current?.setBicycleRiding(false);
            }
            setMountedVehicle(false);
            setProgress((prev) => ({ ...prev, engineStarted: false }));
            engineRef.current?.exitVehicleSafely?.();
            lannaAudio.playSfx('step');
            showToast('🚶 ลงจากรถเรียบร้อยแล้ว');
          }}
          weatherBanner={weatherBanner}
          micEnabled={micEnabled}
          micSpeaking={micSpeaking}
          onToggleMic={() => {
            void handleToggleVoiceMic();
          }}
          onCapturePhoto={() => handleCapturePhoto()}
          ridingBicycle={ridingBicycle}
          onDismountBicycle={() => {
            setRidingBicycle(false);
            engineRef.current?.setBicycleRiding(false);
            lannaAudio.playSfx('step');
            showToast('🚲 ลงจากจักรยานและจอดพักเรียบร้อย');
          }}
          onToggleEngineStart={handleToggleEngineStart}
          onDriveControl={(patch) => engineRef.current?.setDriveControls(patch)}
          onToggleHeadlights={handleToggleHeadlights}
          onHonkHorn={handleHonkHorn}
          onJump={() => engineRef.current?.triggerJump?.()}
          onToggleCrouch={() => engineRef.current?.toggleCrouch?.()}
          onToggleDance={() => engineRef.current?.toggleDance?.()}
          onAvatarQuickAction={() => {
            const foods = Object.entries(progress.inventory)
              .filter(([id, qty]) => {
                const it = CATALOG_BY_ID[id];
                return qty > 0 && it && (it.energyRestore ?? 0) > 0;
              })
              .slice(0, 3);
            const actions: QuickActionItem[] = foods.map(([id, qty]) => {
              const item = CATALOG_BY_ID[id]!;
              return {
                id: `eat_${id}`,
                icon: '🍜',
                labelTh: `กิน ${item.nameTh} (มี ${qty})`,
                subTh: `ฟื้นพลังงาน +${item.energyRestore ?? 20}%`,
                onSelect: () => handleEatItem(id),
              };
            });
            actions.push({
              id: 'open_bag',
              icon: '🎒',
              labelTh: 'เปิดกระเป๋าทั้งหมด',
              onSelect: () => setActiveModal('catalog'),
            });
            setQuickSheet({
              titleTh: progress.playerName || 'ตัวละครของคุณ',
              subtitleTh: `พลังงาน ${Math.round(progress.energy)}% • แตะเพื่อกินอาหารหรือเปิดกระเป๋า`,
              actions,
            });
          }}
          activeFairRide={activeFairRide}
          onExitFairRide={() => {
            engineRef.current?.stopFairRide?.();
            setActiveFairRide(null);
            showToast('ลงจากเครื่องเล่นเรียบร้อยแล้ว');
          }}
          onDropHeldItem={handleDropHeldItem}
          onToggleWeather={(w) => {
            const wasRain = progress.weather === 'light_rain' || progress.weather === 'heavy_rain';
            if (wasRain && (w === 'clear' || w === 'misty')) {
              justStoppedRainUntilRef.current = Date.now() + 30000;
            }
            setProgress((p) => ({ ...p, weather: w }));
            showWeatherBanner(getWeatherNotificationTh(w, progress.season, progress.gameMinutes));
            engineRef.current?.setAtmosphereState(progress.gameMinutes, w, progress.incenseLit);
            lannaAudio.setWeather(w);
            if (!wasRain && (w === 'light_rain' || w === 'heavy_rain')) {
              southernVoice.speakCue('rain_start');
            }
          }}
          onToggleIncense={() => {
            const next = !progress.incenseLit;
            setProgress((p) => ({
              ...p,
              incenseLit: next,
              heldVisual: next ? 'incense' : 'none',
            }));
            engineRef.current?.setHeldVisual(next ? 'incense' : 'none');
            engineRef.current?.setAtmosphereState(progress.gameMinutes, progress.weather, next);
          }}
          onResetCamera={() => engineRef.current?.resetCamera()}
          onZoom={(d) => engineRef.current?.adjustZoom(d)}
          onJoystickMove={(x, y) => engineRef.current?.setJoystick(x, y)}
          onToggleMute={() => {
            const next = !musicMuted;
            setMusicMuted(next);
            lannaAudio.setMuted(next);
            southernVoice.setMuted(next);
          }}
          onToggleGraphicsQuality={handleToggleGraphicsQuality}
          onResetGame={() => {
            const fresh = createNewLifeProgress(progress, false);
            setProgress(fresh);
            setNewLifeStep(0);
            setActiveModal(null);
            setActiveFairRide(null);
            setRidingBicycle(false);
            setMountedVehicle(false);
            engineRef.current?.setBicycleRiding(false);
            engineRef.current?.resetWorldState?.();
            engineRef.current?.enterZone(fresh.currentZone, fresh.origin, fresh.placedTrophies);
            engineRef.current?.setDiscoveryState?.([], []);
            lannaAudio.playSfx('chime');
            showToast('🌱 รีเซ็ตและเริ่มชีวิตใหม่ทั้งหมดตั้งแต่ต้นเรียบร้อยแล้ว!');
          }}
          closingWarnings={getClosingSoonWarnings(progress.currentZone, progress.gameMinutes, progress.weather)}
          passportNote={getPassportRequirementNote(progress.currentZone)}
          showWelcomeBanner={showWelcomeBanner}
          onDismissWelcomeBanner={() => {
            if (welcomeTimerRef.current) window.clearTimeout(welcomeTimerRef.current);
            setShowWelcomeBanner(false);
          }}
        />
      )}

      {/* Modals */}
      {activeModal === 'map' && (
        <WorldMapModal
          currentZone={progress.currentZone}
          gameMinutes={progress.gameMinutes}
          weather={progress.weather}
          onSelectZone={(targetZone) => {
            const hereStation = TRAIN_STATIONS[progress.currentZone];
            const destStation = TRAIN_STATIONS[targetZone];
            setActiveModal(null);
            showToast(`🚂 กรุณาเดินไปขึ้นรถไฟที่ "${hereStation.stationNameTh}" ทางทิศใต้เพื่อเดินทางไป "${destStation.shortNameTh}"`);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'siamsie' && (
        <SiamsieModal
          templeNameTh={progress.currentZone === 'mountain' ? 'วัดพระธาตุดอยศักดิ์สิทธิ์' : 'วัดเวียงเหนือวราราม'}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'train_station' && (
        <TrainStationModal
          currentZone={progress.currentZone}
          gameMinutes={progress.gameMinutes}
          weather={progress.weather}
          baht={progress.baht}
          bankBalance={progress.bankBalance ?? 0}
          cardBalance={progress.cardBalance ?? 0}
          cardActive={progress.cardActive !== false}
          paymentHistory={progress.paymentHistory ?? []}
          onTravel={handleTrainTravel}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'bank' && (
        <BankModal
          progress={progress}
          onTransfer={(direction, amount) => {
            const res = transferBankFunds(progress, direction, amount);
            if (!res.ok) {
              showToast(res.messageTh);
              return;
            }
            lannaAudio.playSfx('chime');
            setProgress(res.next);
            showToast(res.messageTh);
          }}
          onToggleCardActive={() => {
            setProgress((prev) => {
              const nextActive = !(prev.cardActive !== false);
              showToast(nextActive ? 'เปิดใช้งานบัตรเดินทางเรียบร้อย' : 'ระงับบัตรเดินทางชั่วคราวแล้ว');
              return { ...prev, cardActive: nextActive };
            });
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'wardrobe' && (
        <WardrobeModal
          wardrobe={progress.wardrobe}
          onUpdateWardrobe={handleUpdateWardrobe}
          onClose={() => setActiveModal(null)}
        />
      )}

      {(activeModal === 'catalog' || activeModal === 'trophies') && (
        <CatalogShopModal
          progress={progress}
          initialTab={activeModal === 'trophies' ? 'trophies' : 'bag'}
          onBuyItem={handleBuyItem}
          onEatItem={handleEatItem}
          onHoldItem={handleHoldItem}
          onToggleTrophy={handleToggleTrophy}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'career' && (
        <CareerQuestModal
          progress={progress}
          onLaunchMiniGame={(mg) => {
            setActiveModal(null);
            setActiveMiniGame(mg);
          }}
          onCompleteSeasonalQuest={handleCompleteQuest}
          onTrackQuest={(questId) => {
            setProgress((p) => ({ ...p, trackedQuestId: questId, questGuideEnabled: true }));
            setActiveModal(null);
            showToast('ปักหมุดจุดนำทางเควสต์บนเข็มทิศ ๓ มิติแล้ว!');
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'music' && (
        <MusicPlayerModal
          musicMuted={musicMuted}
          onToggleMute={() => {
            const next = !musicMuted;
            setMusicMuted(next);
            lannaAudio.setMuted(next);
          }}
          onLaunchRhythmGame={() => {
            setActiveModal(null);
            setActiveMiniGame('rhythm_salo_sueng');
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'multiplayer' && (
        <MultiplayerModal
          progress={progress}
          roomCode={mpRoomCode}
          chatLog={mpChatLog}
          peerCount={mpPeersCount}
          onJoinRoom={handleJoinMpRoom}
          onLeaveRoom={() => mpClient.disconnect()}
          onSendChat={(text, emote) => mpClient.sendChat(text, emote)}
          onClose={() => setActiveModal(null)}
        />
      )}

      <GlobeOnlineModal
        open={activeModal === 'globe'}
        onClose={() => setActiveModal(null)}
        connected={Boolean(mpRoomCode)}
        roomCode={mpRoomCode ?? DEFAULT_SHARED_ROOM}
        selfName={progress.playerName || 'นักเดินทางล้านนา'}
        selfZone={progress.currentZone}
        peers={Array.from(mpClient.peers.values())}
        chatLog={mpChatLog}
        micState={micState}
        isSpeaking={micSpeaking}
        micLevel={micLevel}
        speakerMuted={speakerMuted}
        micGuideTh={micGuideTh}
        onToggleMic={() => {
          void handleToggleVoiceMic();
        }}
        onRetryMic={() => {
          void handleToggleVoiceMic();
        }}
        onToggleSpeaker={() => voiceRtc.setSpeakerMuted(!speakerMuted)}
        onSendChat={(text) => mpClient.sendChat(text)}
        initialTab={globeInitialTab}
      />

      <HowToPlayModal open={activeModal === 'how_to_play'} onClose={() => setActiveModal(null)} />

      <QuickActionSheet
        open={Boolean(quickSheet)}
        titleTh={quickSheet?.titleTh ?? ''}
        subtitleTh={quickSheet?.subtitleTh}
        actions={quickSheet?.actions ?? []}
        onClose={() => setQuickSheet(null)}
      />

      {activeModal === 'passport' && (
        <PassportModal
          progress={progress}
          onCaptureNow={(landmarkId) => {
            setActiveModal(null);
            window.setTimeout(() => {
              const lm = landmarkId ? PASSPORT_LANDMARKS.find((x) => x.id === landmarkId) : undefined;
              handleCapturePhoto(lm?.labelTh, landmarkId);
            }, 60);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'pause' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5" style={{ backgroundColor: 'rgba(10, 6, 4, 0.88)' }}>
          <div
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-amber-400 p-5 sm:p-6 space-y-4 shadow-2xl"
            style={{ backgroundColor: 'rgba(26, 15, 9, 0.99)' }}
          >
            <div className="text-center space-y-1">
              <h2 className="font-lanna-title text-3xl font-bold text-amber-300">{UI_LOCALE.pause.title} • ตั้งค่าและเซฟ</h2>
              <p className="font-lanna-body text-sm text-amber-100">
                Lv.{Math.min(MAX_LEVEL, progress.level ?? 1)}/{MAX_LEVEL}
                {(progress.prestigeCount ?? 0) > 0 ? ` • ตราเกียรติยศ ×${progress.prestigeCount}` : ''}
                {' • '}บันทึกอัตโนมัติแล้ว • {UI_LOCALE.common.currencySymbol}{Math.round(progress.baht).toLocaleString()}
              </p>
            </div>

            {/* In-Game Corner Signature Preview Toggle */}
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-stone-900/70 px-4 py-3 text-sm text-amber-100">
              <div className="space-y-0.5">
                <div>แสดงลายเซ็นมุมจอระหว่างเล่น</div>
                <div className="text-[11px] text-amber-200/70">ในสมุดพาสปอร์ตและรูปถ่ายที่บันทึกจะแสดงลายเซ็นผู้สร้างเสมอ</div>
              </div>
              <input
                type="checkbox"
                checked={progress.showWatermark ?? true}
                onChange={(e) => setProgress((p) => ({ ...p, showWatermark: e.target.checked }))}
                className="h-5 w-5 shrink-0 accent-amber-400"
              />
            </label>

            {/* Graphics Quality Low/High Mode */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-stone-900/70 px-4 py-3 text-sm text-amber-100">
              <div className="space-y-0.5">
                <div>คุณภาพกราฟิก ({(progress.graphicsQuality ?? 'high') === 'low' ? 'Low • เน้นลื่น' : 'High • คมชัด'})</div>
                <div className="text-[11px] text-amber-200/70">เลือก Low หากเล่นบนมือถือ/iPad แล้วต้องการความลื่นสูงสุด</div>
              </div>
              <button
                type="button"
                onClick={handleToggleGraphicsQuality}
                className={`shrink-0 rounded-xl px-3.5 py-2 font-lanna-ui text-xs font-bold cursor-pointer ${
                  (progress.graphicsQuality ?? 'high') === 'low'
                    ? 'bg-emerald-500 text-stone-950'
                    : 'bg-amber-400 text-stone-950'
                }`}
              >
                {(progress.graphicsQuality ?? 'high') === 'low' ? '⚡ Low' : '✨ High'}
              </button>
            </div>

            {/* Export / Import Save Code */}
            <div className="rounded-2xl border border-amber-500/35 bg-stone-900/70 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-lanna-ui text-sm font-bold text-amber-200">📦 ส่งออก / นำเข้ารหัสเซฟ</span>
                <button
                  type="button"
                  onClick={() => {
                    const code = exportSaveCode(progress);
                    setExportCode(code);
                    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                      navigator.clipboard
                        .writeText(code)
                        .then(() => showToast('คัดลอกรหัสเซฟ WN1: ไปยังคลิปบอร์ดแล้ว!'))
                        .catch(() => showToast('สร้างรหัสเซฟ WN1: สำเร็จ! กดเลือกข้อความเพื่อคัดลอก'));
                    } else {
                      showToast('สร้างรหัสเซฟ WN1: สำเร็จแล้ว!');
                    }
                  }}
                  className="rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-stone-950 hover:bg-amber-400"
                >
                  สร้าง &amp; คัดลอกรหัส
                </button>
              </div>
              {exportCode && (
                <textarea
                  readOnly
                  value={exportCode}
                  rows={2}
                  onFocus={(e) => e.target.select()}
                  className="w-full rounded-xl border border-amber-500/30 bg-stone-950 p-2 font-mono text-[11px] text-amber-200"
                />
              )}
              <textarea
                value={importCodeInput}
                onChange={(e) => setImportCodeInput(e.target.value)}
                placeholder="วางรหัสเซฟที่ขึ้นต้นด้วย WN1:... ที่นี่"
                rows={2}
                className="w-full rounded-xl border border-amber-500/30 bg-stone-950 p-2 font-mono text-[11px] text-amber-100 placeholder:text-stone-500"
              />
              <button
                type="button"
                onClick={() => {
                  const res = importSaveCode(importCodeInput, progress);
                  if (res.ok && res.next) {
                    setProgress(res.next);
                    setImportCodeInput('');
                    setExportCode('');
                    setRidingBicycle(false);
                    setMountedVehicle(false);
                    engineRef.current?.setBicycleRiding(false);
                    engineRef.current?.enterZone(res.next.currentZone, res.next.origin, res.next.placedTrophies);
                    engineRef.current?.setWardrobe(res.next.wardrobe, res.next.heldVisual);
                    lannaAudio.playSfx('chime');
                  }
                  showToast(res.messageTh);
                }}
                className="w-full rounded-xl border border-emerald-500/60 bg-emerald-900/60 py-2 text-xs font-bold text-emerald-100 hover:bg-emerald-800/70"
              >
                นำเข้ารหัสเซฟ
              </button>
            </div>

            {/* New Life / Reset with 2-step confirmation */}
            <div className="rounded-2xl border border-rose-500/35 bg-rose-950/30 p-3.5 space-y-2">
              <div className="font-lanna-ui text-sm font-bold text-rose-200">🌱 เริ่มชีวิตใหม่ (รีเซ็ตความคืบหน้า)</div>
              {newLifeStep === 0 && (
                <button
                  type="button"
                  onClick={() => setNewLifeStep(1)}
                  className="w-full rounded-xl border border-rose-500/50 bg-rose-950/60 py-2 text-xs font-bold text-rose-200 hover:bg-rose-900/70"
                >
                  เริ่มชีวิตใหม่ในเวียงเหนือ
                </button>
              )}
              {newLifeStep === 1 && (
                <div className="space-y-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-amber-100">
                    <input
                      type="checkbox"
                      checked={keepPrestige}
                      onChange={(e) => setKeepPrestige(e.target.checked)}
                      className="h-4 w-4 accent-amber-400"
                    />
                    <span>เก็บตราเกียรติยศ, ตราพาสปอร์ต และโบนัสเริ่มต้น (+฿{((progress.prestigeCount ?? 0) + 1) * 200})</span>
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setNewLifeStep(2)}
                      className="flex-1 rounded-xl bg-rose-600 py-2 text-xs font-bold text-white hover:bg-rose-500"
                    >
                      ขั้นที่ 1/2: ยืนยันต้องการเริ่มใหม่
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewLifeStep(0)}
                      className="rounded-xl bg-stone-800 px-3 py-2 text-xs font-bold text-stone-200"
                    >
                      ยกเลิก
                    </button>
                  </div>
                </div>
              )}
              {newLifeStep === 2 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const fresh = createNewLifeProgress(progress, keepPrestige);
                      setProgress(fresh);
                      setNewLifeStep(0);
                      setActiveModal(null);
                      setActiveFairRide(null);
                      setRidingBicycle(false);
                      setMountedVehicle(false);
                      engineRef.current?.setBicycleRiding(false);
                      engineRef.current?.resetWorldState?.();
                      engineRef.current?.enterZone(fresh.currentZone, fresh.origin, fresh.placedTrophies);
                      engineRef.current?.setDiscoveryState?.([], []);
                      lannaAudio.playSfx('chime');
                      showToast(
                        keepPrestige
                          ? `🌱 เริ่มชีวิตใหม่สำเร็จ! (ตราเกียรติยศ ×${fresh.prestigeCount} • โบนัสเริ่มต้น +฿${(fresh.prestigeCount ?? 0) * 200})`
                          : '🌱 รีเซ็ตและเริ่มชีวิตใหม่ทั้งหมดตั้งแต่ต้นเรียบร้อยแล้ว!',
                      );
                    }}
                    className="flex-1 rounded-xl bg-rose-500 py-2 text-xs font-bold text-white hover:bg-rose-400"
                  >
                    ขั้นที่ 2/2: กดอีกครั้งเพื่อรีเซ็ตทันที
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewLifeStep(0)}
                    className="rounded-xl bg-stone-800 px-3 py-2 text-xs font-bold text-stone-200"
                  >
                    ยกเลิก
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setNewLifeStep(0);
                  setActiveModal(null);
                }}
                className="w-full rounded-2xl bg-amber-500 hover:bg-amber-400 py-3 font-lanna-ornate text-xl font-bold text-stone-950"
              >
                {UI_LOCALE.pause.resumeBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setNewLifeStep(0);
                  setActiveModal(null);
                  setGameState('title');
                  engineRef.current?.loadTitleStage();
                }}
                className="w-full rounded-2xl border border-amber-500 bg-stone-900 hover:bg-stone-800 py-2.5 font-lanna-ui text-lg font-bold text-amber-100"
              >
                {UI_LOCALE.pause.returnTitleBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {(dialogueNpc || dialogueStall) && (
        <NpcDialogueModal
          npc={dialogueNpc}
          stall={dialogueStall}
          progress={progress}
          onBuyItem={handleBuyItem}
          onGiveGift={handleGiveGift}
          onProvokeNpc={handleProvokeNpc}
          onApologizeNpc={handleApologizeNpc}
          onCompleteQuest={handleCompleteQuest}
          onSelectCareerViaRecruiter={handleSelectCareerViaRecruiter}
          onUnlockCaveHerb={handleUnlockCaveHerb}
          onPassLaplaeTruth={handlePassLaplaeTruth}
          onLaunchMiniGame={(mg) => {
            setDialogueNpc(null);
            setDialogueStall(null);
            setActiveMiniGame(mg);
          }}
          onOpenDealership={() => {
            setDialogueNpc(null);
            setDialogueStall(null);
            setWorldActivity({ kind: 'dealership' });
          }}
          onClose={() => {
            setDialogueNpc(null);
            setDialogueStall(null);
          }}
        />
      )}

      {worldActivity && (
        <WorldActivitiesModal
          activity={worldActivity}
          progress={progress}
          houseClaims={mergedHouseClaims}
          activeFairRide={activeFairRide}
          onBuyCart={handleBuyCart}
          onBuyOrSelectVehicle={handleBuyOrSelectVehicle}
          onSellOwnStallItem={handleSellOwnStallItem}
          onConfirmClaimHouse={handleConfirmClaimHouse}
          onTakePhoto={handleTakePhoto}
          onStartFairRide={(rideKind, companionName) => {
            setActiveFairRide(rideKind);
            engineRef.current?.startFairRide(rideKind, companionName, 18);
            lannaAudio.playSfx('chime');
            const rideName = rideKind === 'ferris' ? 'ชิงช้าสวรรค์' : 'ม้าหมุน';
            showToast(`✨ ขึ้นเล่น${rideName}${companionName === 'คนเดียว' ? 'คนเดียว' : `คู่กับ "${companionName}"`} แล้ว!`);
          }}
          onExitFairRide={() => {
            engineRef.current?.stopFairRide?.();
            setActiveFairRide(null);
            showToast('ลงจากเครื่องเล่นเรียบร้อยแล้ว');
          }}
          onClose={() => setWorldActivity(null)}
        />
      )}

      {historicShop && (
        <HistoricShopModal
          mode={historicShop}
          progress={progress}
          onPourTea={(_teaId, nameTh, price, energyRestore) => {
            lannaAudio.playSfx('chime');
            setProgress((prev) => ({
              ...prev,
              baht: Math.max(0, prev.baht - price),
              energy: Math.min(prev.maxEnergy, prev.energy + energyRestore),
              playerMood: 'happy',
            }));
            showToast(`🍵 รินและจิบ "${nameTh}" อุ่นๆ สดชื่น (+${energyRestore}% พลังงาน • -฿${price})`);
          }}
          onBuyDisplayItem={(itemId, labelTh, price) => {
            lannaAudio.playSfx('pickup');
            setProgress((prev) => ({
              ...prev,
              baht: Math.max(0, prev.baht - price),
              inventory: { ...prev.inventory, [itemId]: (prev.inventory[itemId] ?? 0) + 1 },
            }));
            showToast(`🛍️ ซื้อ "${labelTh}" เก็บเข้ากระเป๋าแล้ว (-฿${price})`);
          }}
          onClaimObservatoryWearable={(itemId, nameTh, colorHex, equipNow) => {
            lannaAudio.playSfx('chime');
            setProgress((prev) => {
              const unlocked = Array.from(new Set([...(prev.seasonalWearablesUnlocked ?? []), itemId]));
              const nextWardrobe = equipNow
                ? { ...prev.wardrobe, shoesAccId: itemId, shoesAccColor: colorHex }
                : prev.wardrobe;
              if (equipNow) {
                engineRef.current?.setWardrobe(nextWardrobe, prev.heldVisual);
              }
              return {
                ...prev,
                wardrobe: nextWardrobe,
                seasonalWearablesUnlocked: unlocked,
                inventory: { ...prev.inventory, [itemId]: Math.max(1, prev.inventory[itemId] ?? 0) },
                playerMood: 'happy',
              };
            });
            showToast(
              equipNow
                ? `✨ รับและสวมใส่ "${nameTh}" ของลับประจำฤดูกาลเรียบร้อย!`
                : `🎁 เก็บ "${nameTh}" เข้าตู้เสื้อผ้าแล้ว`,
            );
          }}
          onClose={() => setHistoricShop(null)}
        />
      )}

      {activeMiniGame && (
        <MiniGamesModal
          miniGameId={activeMiniGame}
          progress={progress}
          onComplete={(res) => handleMiniGameComplete(res, activeMiniGame)}
          onAwardRafflePrize={handleAwardRafflePrize}
          onClose={() => setActiveMiniGame(null)}
        />
      )}

      {activeModal === 'bike_rental' && (
        <BikeBoatRentalModal
          progress={progress}
          onUpdateRental={(nextRental: BikeRentalState, bahtDelta: number, xpDelta: number, toastMsg: string) => {
            if (bahtDelta > 0) lannaAudio.playSfx('chime');
            else if (bahtDelta < 0) lannaAudio.playSfx('pickup');
            setProgress((prev) =>
              addPlayerXp(
                {
                  ...prev,
                  baht: Math.max(0, prev.baht + bahtDelta),
                  bikeRental: nextRental,
                },
                xpDelta,
              ).next,
            );
            showToast(toastMsg);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'friends' && (
        <FriendsVoiceModal
          friends={progress.friends ?? []}
          nearbyPeers={Array.from(mpClient.peers.values())}
          micEnabled={micEnabled}
          onAddFriend={(entry: FriendEntry) => {
            lannaAudio.playSfx('chime');
            setProgress((prev) => {
              const cur = prev.friends ?? [];
              if (cur.some((f) => f.id === entry.id)) return prev;
              return { ...prev, friends: [...cur, entry] };
            });
            showToast(`👥 เพิ่ม "${entry.name}" เป็นเพื่อนแล้ว! ปลดล็อกระบบคุยเสียง`);
          }}
          onRemoveFriend={(id: string) => {
            setProgress((prev) => {
              const nextFriends = (prev.friends ?? []).filter((f) => f.id !== id);
              if (nextFriends.length === 0) setMicEnabled(false);
              return { ...prev, friends: nextFriends };
            });
            showToast('ลบรายชื่อเพื่อนแล้ว');
          }}
          onToggleMic={() => {
            const gate = canEnableVoiceChat(progress.friends, null);
            if (!gate.allowed) {
              showToast(gate.reasonTh || 'กรุณาเพิ่มเพื่อนก่อนเปิดไมค์');
              return;
            }
            setMicEnabled((v) => !v);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {capturedPhoto && (
        <PhotoPreviewModal
          dataUrl={capturedPhoto.dataUrl}
          captionTh={capturedPhoto.captionTh}
          onClose={() => setCapturedPhoto(null)}
        />
      )}

      {trainRideTarget && (
        <div className="pointer-events-none fixed inset-x-0 bottom-8 z-40 flex flex-col items-center gap-3 px-4">
          <div
            className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-amber-400 px-5 py-3 shadow-2xl"
            style={{ backgroundColor: 'rgba(26, 15, 9, 0.94)' }}
          >
            <div className="text-center sm:text-left">
              <div className="font-lanna-title text-lg font-bold text-amber-300">
                🚂 กำลังเดินทางสู่ {TRAIN_STATIONS[trainRideTarget].stationNameTh}
              </div>
              <div className="text-xs text-amber-100/80">
                นั่งชมวิวทิวทัศน์ล้านนานอกหน้าต่างรถไฟ...
              </div>
            </div>
            <button
              type="button"
              onClick={() => engineRef.current?.skipTrainCabinRide()}
              className="rounded-xl bg-amber-400 px-4 py-1.5 font-lanna-ui text-sm font-bold text-stone-950 hover:bg-amber-300"
            >
              ข้ามการนั่งรถไฟ ⏭
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
