import { CATALOG_BY_ID, CATALOG_ITEMS } from './catalog';
import {
  BikeRentalState,
  FriendEntry,
  MoodState,
  OriginId,
  PlayerProgress,
  QuestDef,
  SeasonType,
  SiamsieFortune,
  StarFairPrize,
  VehicleId,
  WardrobeSelection,
  WeatherType,
  ZoneId,
} from './types';
import { CAREERS, NPCS, ORIGINS, QUESTS, SIAMSIE_FORTUNES, STAR_FAIR_PRIZES, TRAIN_STATIONS, VEHICLES, ZONES } from './worldData';

export function createInitialProgress(
  origin: OriginId = 'china',
  playerName = 'นักเดินทางน้อย',
  dogName = 'เจ้าปุยฝ้าย',
): PlayerProgress {
  const originData = ORIGINS.find((o) => o.id === origin) ?? ORIGINS[0];
  return {
    playerName,
    dogName,
    origin,
    baht: 850,
    energy: 100,
    maxEnergy: 100,
    activeCareerId: CAREERS[0].id,
    careerLocked: false,
    wardrobe: { ...originData.defaultWardrobe },
    inventory: {
      food_nam_prik_num: 2,
      food_khao_soi_kai: 1,
      amulet_incense_sacred: 2,
      amulet_malai: 1,
      ing_prik_num: 2,
      ing_garlic_lamphun: 3,
      ing_shallot: 3,
      ing_kapi: 2,
      gift_coffee_beans: 1,
      trophy_temple_fair_bear: 1,
    },
    completedQuests: [],
    unlockedLore: ['lore_village_khantoke'],
    npcAffinity: {},
    placedTrophies: ['trophy_temple_fair_bear'],
    heldItemId: null,
    heldVisual: 'none',
    currentZone: 'village',
    gameMinutes: 10 * 60 + 30, // Bright sunny Lanna morning so green mountains & village shine!
    dayCount: 1,
    season: 'winter',
    weather: 'clear',
    ghostAlertLevel: 0,
    incenseLit: false,
    homestayLevel: 1,
    cropsHarvested: 0,
    playerMood: 'normal',
    npcMoods: {},
    questGuideEnabled: true,
    trackedQuestId: null,
    level: 1,
    xp: 0,
    ownedVehicles: [],
    activeVehicleId: null,
    engineStarted: false,
    headlightsOn: true,
    claimedHouseId: null,
    claimedStallId: null,
    ownStallItemIds: [],
    singerAuditionPassed: false,
    caveHerbUnlocked: false,
    foundLostCamera: false,
    photosTaken: 0,
    kitchenStocksTaken: [],
    completedActivities: [],
    friends: [],
    bikeRental: createDefaultBikeRentalState(),
    passportStamps: {},
    photoQuestsDone: [],
    homestayBreakfastStage: 'none',
    showWatermark: true,
    prestigeCount: 0,
  };
}

export function createDefaultBikeRentalState(): BikeRentalState {
  return {
    airChecked: false,
    brakesChecked: false,
    bikeRented: false,
    boatRented: false,
    mudLevel: 0,
    retrievedGuestBikes: [],
    morningBreakfastDone: false,
    secretCheckinsDone: [],
  };
}

/** Curated concise list of 8 distinct hairstyles for clean customization UI */
export const CURATED_HAIRSTYLE_COUNT = 8;

export function getCuratedHairstyles() {
  const all = CATALOG_ITEMS.filter((i) => i.category === 'hair');
  const preferredIds = [
    'hair_bun_lanna',
    'hair_bob_cute',
    'hair_wolf_cut',
    'hair_messy_bun',
  ];
  const picks = preferredIds
    .map((id) => all.find((i) => i.id === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));
  for (const item of all) {
    if (picks.length >= CURATED_HAIRSTYLE_COUNT) break;
    if (!picks.some((p) => p.id === item.id)) picks.push(item);
  }
  return picks;
}

/** Boat rental operates 06:00–20:00 (closed late at night). Bicycle rental stays open 24/7. */
export function isBoatRentalOpen(gameMinutes: number): { open: boolean; reasonTh?: string } {
  const hour = (gameMinutes % 1440) / 60;
  if (hour >= 6 && hour < 20) return { open: true };
  return {
    open: false,
    reasonTh: 'เรือพายปิดให้บริการช่วงดึก (เปิด 06:00–20:00 น.) แต่จักรยานเช่าเปิดตลอด ๒๔ ชม.!',
  };
}

/** Vehicle showroom operates 06:00–21:00; late at night players can knock on Sia Chai's house door! */
export function isDealershipOpen(gameMinutes: number): boolean {
  const hour = (gameMinutes % 1440) / 60;
  return hour >= 6 && hour < 21;
}

/** Weather change banner text for rain / cold mountain breeze / clear sky */
export function getWeatherNotificationTh(weather: WeatherType, season: SeasonType, gameMinutes: number): string {
  const hour = (gameMinutes % 1440) / 60;
  const isCold = season === 'winter' && (hour < 7 || hour >= 19);
  if (weather === 'heavy_rain') {
    return '⛈️ พายุฝนตกหนัก! ชาวบ้านรีบกลับเข้าบ้าน และดอย/น้ำตกปิดชั่วคราว';
  }
  if (weather === 'light_rain') {
    return '🌧️ ฝนเริ่มโปรยปรายแล้ว — หาที่กำบังในอาคารเพื่อไม่ให้เปียกฝน!';
  }
  if (weather === 'misty') {
    return isCold
      ? '❄️ อากาศหนาวเย็นและหมอกลงหนา — ลมภูเขาพัดเย็นสบาย!'
      : '🌫️ สายหมอกยามเช้าปกคลุมทั่วเวียงเหนือ';
  }
  return isCold
    ? '❄️ ท้องฟ้าโปร่งแต่อากาศหนาวเย็น — แสงจันทร์และดวงดาวส่องสว่าง!'
    : '☀️ ท้องฟ้าแจ่มใสแล้ว — แดดอุ่นเหมาะแก่การออกเดินทาง!';
}

/** Friend-only voice chat restriction helper */
export function canEnableVoiceChat(
  friends: FriendEntry[] | undefined,
  targetFriendId: string | null,
): { allowed: boolean; reasonTh?: string } {
  const list = friends ?? [];
  if (list.length === 0) {
    return {
      allowed: false,
      reasonTh: 'เปิดไมค์ได้เฉพาะกับเพื่อนที่เพิ่มไว้เท่านั้น กรุณาเพิ่มเพื่อนก่อนใช้งานเสียง',
    };
  }
  if (targetFriendId && !list.some((f) => f.id === targetFriendId)) {
    return {
      allowed: false,
      reasonTh: 'ผู้เล่นนี้ยังไม่ได้เป็นเพื่อนของคุณ — เพิ่มเป็นเพื่อนก่อนจึงจะคุยเสียงได้',
    };
  }
  return { allowed: true };
}

export const MAX_LEVEL = 30;

/** Lightweight base64 UTF-8 save code export (strips large photo blobs to stay compact) */
export function exportSaveCode(progress: PlayerProgress): string {
  const slimStamps: Record<string, { landmarkId: string; labelTh: string; capturedAt: number }> = {};
  if (progress.passportStamps) {
    for (const [k, v] of Object.entries(progress.passportStamps)) {
      slimStamps[k] = { landmarkId: v.landmarkId, labelTh: v.labelTh, capturedAt: v.capturedAt };
    }
  }
  const payload = { ...progress, passportStamps: slimStamps, engineStarted: false };
  const json = JSON.stringify(payload);
  if (typeof btoa === 'function') {
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return `WN1:${btoa(bin)}`;
  }
  return `WN1:${Buffer.from(json, 'utf-8').toString('base64')}`;
}

export function importSaveCode(rawCode: string, fallback: PlayerProgress): { ok: boolean; next?: PlayerProgress; messageTh: string } {
  const trimmed = rawCode.trim();
  if (!trimmed.startsWith('WN1:')) {
    return { ok: false, messageTh: 'รหัสเซฟไม่ถูกต้อง (ต้องขึ้นต้นด้วย WN1:)' };
  }
  try {
    const b64 = trimmed.slice(4);
    let json = '';
    if (typeof atob === 'function') {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      json = new TextDecoder().decode(bytes);
    } else {
      json = Buffer.from(b64, 'base64').toString('utf-8');
    }
    const parsed = JSON.parse(json) as Partial<PlayerProgress>;
    if (!parsed || !parsed.wardrobe || !parsed.inventory) {
      return { ok: false, messageTh: 'ข้อมูลในรหัสเซฟไม่สมบูรณ์' };
    }
    return {
      ok: true,
      next: {
        ...fallback,
        ...parsed,
        level: Math.min(MAX_LEVEL, Math.max(1, parsed.level ?? 1)),
        engineStarted: false,
        showWatermark: parsed.showWatermark ?? true,
        prestigeCount: parsed.prestigeCount ?? 0,
        friends: Array.isArray(parsed.friends) ? parsed.friends : [],
        bikeRental: { ...createDefaultBikeRentalState(), ...(parsed.bikeRental ?? {}) },
        passportStamps: parsed.passportStamps ?? {},
        photoQuestsDone: Array.isArray(parsed.photoQuestsDone) ? parsed.photoQuestsDone : [],
        homestayBreakfastStage: parsed.homestayBreakfastStage ?? 'none',
      },
      messageTh: 'นำเข้ารหัสเซฟสำเร็จ! ยินดีต้อนรับกลับสู่เวียงเหนือ',
    };
  } catch {
    return { ok: false, messageTh: 'ไม่สามารถถอดรหัสเซฟได้ กรุณาตรวจสอบว่าคัดลอกมาครบ' };
  }
}

/** "เริ่มชีวิตใหม่" (New Life / Reset) with optional Prestige memory bonus */
export function createNewLifeProgress(prev: PlayerProgress, keepPrestige: boolean): PlayerProgress {
  const fresh = createInitialProgress(prev.origin, prev.playerName, prev.dogName);
  const nextPrestige = keepPrestige ? (prev.prestigeCount ?? 0) + 1 : 0;
  return {
    ...fresh,
    wardrobe: { ...prev.wardrobe },
    showWatermark: prev.showWatermark ?? true,
    prestigeCount: nextPrestige,
    baht: fresh.baht + (keepPrestige ? nextPrestige * 200 : 0),
    passportStamps: keepPrestige ? { ...(prev.passportStamps ?? {}) } : {},
    friends: prev.friends ?? [],
  };
}

/** Scenic & weather photo quests: Sunrise, Full Moon Observatory, Right After Rain Stops */
export function getMatchedScenicPhotoQuests(
  zoneId: ZoneId,
  gameMinutes: number,
  weather: WeatherType,
  justStoppedRain: boolean,
  alreadyDone: string[] = [],
): Array<{ id: string; labelTh: string; rewardBaht: number; rewardXp: number }> {
  const hour = (gameMinutes % 1440) / 60;
  const doneSet = new Set(alreadyDone);
  const out: Array<{ id: string; labelTh: string; rewardBaht: number; rewardXp: number }> = [];
  if (!doneSet.has('pq_sunrise') && hour >= 5.0 && hour <= 7.5) {
    out.push({ id: 'pq_sunrise', labelTh: 'แสงแรกยามรุ่งอรุณ', rewardBaht: 120, rewardXp: 65 });
  }
  if (!doneSet.has('pq_fullmoon_obs') && zoneId === 'oldtown' && (hour >= 18.5 || hour < 5.0)) {
    out.push({ id: 'pq_fullmoon_obs', labelTh: 'จันทร์เต็มดวงเหนือหอดูดาว', rewardBaht: 160, rewardXp: 85 });
  }
  if (!doneSet.has('pq_after_rain') && justStoppedRain && (weather === 'clear' || weather === 'misty')) {
    out.push({ id: 'pq_after_rain', labelTh: 'ฟ้าใสหลังฝนซา', rewardBaht: 150, rewardXp: 80 });
  }
  return out;
}

/** 1 real second = 75 in-game seconds (1.25 in-game minutes) for a brisk lively day/night cycle */
export function advanceGameTime(
  gameMinutes: number,
  dayCount: number,
  season: SeasonType,
  realSeconds: number,
): { gameMinutes: number; dayCount: number; season: SeasonType; wrappedDay: boolean } {
  const total = gameMinutes + realSeconds * 1.25;
  if (total < 1440) {
    return { gameMinutes: total, dayCount, season, wrappedDay: false };
  }
  const daysAdded = Math.floor(total / 1440);
  const nextMinutes = total % 1440;
  const nextDay = dayCount + daysAdded;
  const seasons: SeasonType[] = ['summer', 'rainy', 'winter'];
  const seasonIdx = Math.floor((nextDay - 1) / 3) % seasons.length;
  return {
    gameMinutes: nextMinutes,
    dayCount: nextDay,
    season: seasons[seasonIdx],
    wrappedDay: true,
  };
}

export function formatGameTimeTh(gameMinutes: number): string {
  const mins = Math.floor(gameMinutes) % 1440;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} น.`;
}

function formatHourFloatTh(hourFloat: number): string {
  const h = Math.floor(hourFloat);
  const m = Math.round((hourFloat - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} น.`;
}

/**
 * True Dark Nights: 18:30 – 04:00 -> full nightBlend = 1.0
 * Dawn: 04:00 – 06:30
 * Day: 06:30 – 16:30
 * Sunset / Evening Dusk: 16:30 – 18:30 (warm sunset orange with twilight shadows)
 */
export function getTimePhase(gameMinutes: number): {
  phase: 'dawn' | 'day' | 'sunset' | 'night';
  labelTh: string;
  sunElevation: number; // -1..1
  sunsetBlend: number; // 0..1
  nightBlend: number; // 0..1
} {
  const hour = (gameMinutes % 1440) / 60;
  if (hour >= 4.0 && hour < 6.5) {
    const t = (hour - 4.0) / 2.5;
    return {
      phase: 'dawn',
      labelTh: 'รุ่งอรุณสายหมอก',
      sunElevation: -0.15 + t * 0.55,
      sunsetBlend: 0.45 * (1 - t),
      nightBlend: Math.max(0, 1 - t * 1.15),
    };
  }
  if (hour >= 6.5 && hour < 16.5) {
    return { phase: 'day', labelTh: 'กลางวันแจ่มใส', sunElevation: 0.85, sunsetBlend: 0, nightBlend: 0 };
  }
  if (hour >= 16.5 && hour < 18.5) {
    const t = (hour - 16.5) / 2.0;
    return {
      phase: 'sunset',
      labelTh: 'ช่วงเย็นใกล้ค่ำอัสดง',
      sunElevation: 0.28 * (1 - t),
      sunsetBlend: Math.min(1, 0.6 + 0.4 * Math.sin(t * Math.PI)),
      nightBlend: Math.min(0.96, 0.22 + t * t * 0.74),
    };
  }
  return { phase: 'night', labelTh: 'ค่ำคืนใต้แสงจันทร์', sunElevation: -0.5, sunsetBlend: 0, nightBlend: 1 };
}

export function isZoneAccessible(
  zoneId: ZoneId,
  gameMinutes: number,
  weather: WeatherType,
): { allowed: boolean; reasonTh?: string } {
  const cfg = ZONES[zoneId];
  if (!cfg) return { allowed: false, reasonTh: 'ไม่พบสถานที่นี้' };

  if (cfg.closesInRain && (weather === 'light_rain' || weather === 'heavy_rain')) {
    return {
      allowed: false,
      reasonTh: `${cfg.nameTh} ปิดชั่วคราวเนื่องจากฝนตกเพื่อความปลอดภัย (ทางลื่นและเสี่ยงน้ำป่า)`,
    };
  }

  if (cfg.openHour !== undefined && cfg.closeHour !== undefined) {
    const hour = (gameMinutes % 1440) / 60;
    if (hour < cfg.openHour || hour >= cfg.closeHour) {
      return {
        allowed: false,
        reasonTh: `${cfg.nameTh} เปิดเฉพาะเวลา ${formatHourFloatTh(cfg.openHour)} – ${formatHourFloatTh(cfg.closeHour)} (นอนหลับบนชั้น ๒ ของบ้านเพื่อข้ามเวลาได้)`,
      };
    }
  }
  return { allowed: true };
}

export function getWeatherLabelTh(weather: WeatherType): string {
  switch (weather) {
    case 'clear':
      return 'ท้องฟ้าโปร่งใส';
    case 'misty':
      return 'ทะเลหมอกคลอเคลีย';
    case 'light_rain':
      return 'ฝนโปรย (ปิดดอย/น้ำตก)';
    case 'heavy_rain':
      return 'ฝนตกหนัก (ปิดดอย/น้ำตก)';
  }
}

export function computeGhostAlert(
  _playerDistToGhost: number,
  _incenseLit: boolean,
  _isCrouching: boolean,
): { alert: number; caught: boolean; warningTh: string | null } {
  // Ghost/horror mechanics retired in favor of cozy Northern Thailand exploration
  return { alert: 0, caught: false, warningTh: null };
}

export function updateWardrobePiece(
  current: WardrobeSelection,
  slot: 'hair' | 'top' | 'bottom' | 'shoes_acc',
  itemId: string,
  customColor?: string,
): WardrobeSelection {
  const item = CATALOG_BY_ID[itemId];
  const color = customColor ?? item?.colorHex ?? '#d97706';
  switch (slot) {
    case 'hair':
      return { ...current, hairStyleId: itemId, hairColor: color };
    case 'top':
      return { ...current, topId: itemId, topColor: color };
    case 'bottom':
      return { ...current, bottomId: itemId, bottomColor: color };
    case 'shoes_acc':
      return { ...current, shoesAccId: itemId, shoesAccColor: color };
  }
}

export function applyCreatorProfile(
  current: PlayerProgress,
  patch: {
    playerName?: string;
    dogName?: string;
    origin?: OriginId;
    activeCareerId?: string;
    wardrobe?: WardrobeSelection;
    lockCareer?: boolean;
  },
): PlayerProgress {
  const nextOrigin = patch.origin ?? current.origin;
  const validCareer =
    patch.activeCareerId === 'unemployed' || CAREERS.some((c) => c.id === patch.activeCareerId)
      ? patch.activeCareerId!
      : current.activeCareerId;
  return {
    ...current,
    playerName: (patch.playerName ?? current.playerName).trim() || 'นักเดินทางน้อย',
    dogName: (patch.dogName ?? current.dogName).trim() || 'เจ้าปุยฝ้าย',
    origin: nextOrigin,
    activeCareerId: validCareer,
    careerLocked: patch.lockCareer ?? current.careerLocked,
    wardrobe: patch.wardrobe ?? current.wardrobe,
  };
}

export function changeCareerViaRecruiter(
  progress: PlayerProgress,
  careerId: string,
): { ok: boolean; next: PlayerProgress; messageTh: string } {
  if (careerId !== 'unemployed' && !CAREERS.some((c) => c.id === careerId)) {
    return { ok: false, next: progress, messageTh: 'ไม่พบอาชีพนี้' };
  }
  const careerName =
    careerId === 'unemployed'
      ? 'ว่างงาน (พักผ่อนอิสระ)'
      : CAREERS.find((c) => c.id === careerId)?.nameTh ?? careerId;
  return {
    ok: true,
    next: {
      ...progress,
      activeCareerId: careerId,
      careerLocked: true,
    },
    messageTh: `นายหน้าจัดหางานล้านนาดำเนินเรื่องให้แล้ว! สถานะตอนนี้: ${careerName}`,
  };
}

export function getXpForNextLevel(level: number): number {
  if (level >= MAX_LEVEL) return 0;
  return Math.max(60, Math.round(60 + (level - 1) * 25));
}

export function addPlayerXp(
  progress: PlayerProgress,
  xpGained: number,
): { next: PlayerProgress; leveledUp: boolean; newLevel: number } {
  let level = Math.min(MAX_LEVEL, Math.max(1, progress.level ?? 1));
  if (level >= MAX_LEVEL) {
    return { next: { ...progress, level: MAX_LEVEL, xp: 0 }, leveledUp: false, newLevel: MAX_LEVEL };
  }
  let xp = (progress.xp ?? 0) + Math.max(0, Math.round(xpGained));
  let leveledUp = false;
  while (level < MAX_LEVEL && xp >= getXpForNextLevel(level)) {
    xp -= getXpForNextLevel(level);
    level += 1;
    leveledUp = true;
  }
  if (level >= MAX_LEVEL) xp = 0;
  return {
    next: { ...progress, level, xp },
    leveledUp,
    newLevel: level,
  };
}

export function buyVehicle(
  progress: PlayerProgress,
  vehicleId: VehicleId,
): { ok: boolean; next: PlayerProgress; messageTh: string } {
  const veh = VEHICLES.find((v) => v.id === vehicleId);
  if (!veh) return { ok: false, next: progress, messageTh: 'ไม่พบรถคันนี้' };
  const playerLevel = progress.level ?? 1;
  if (progress.ownedVehicles.includes(vehicleId)) {
    return {
      ok: true,
      next: { ...progress, activeVehicleId: vehicleId, engineStarted: false },
      messageTh: `ขึ้นขับ "${veh.nameTh}" แล้ว! กดปุ่ม "สตาร์ทรถ" ก่อนขับออกเดินทางได้เลย`,
    };
  }
  if (playerLevel < veh.requiredLevel) {
    return {
      ok: false,
      next: progress,
      messageTh: `ต้องมีเลเวล ${veh.requiredLevel} ขึ้นไปจึงจะซื้อ ${veh.nameTh} ได้ (ตอนนี้ Lv.${playerLevel})`,
    };
  }
  if (progress.baht < veh.price) {
    return {
      ok: false,
      next: progress,
      messageTh: `เงินไม่พอซื้อ ${veh.nameTh}! ต้องการ ฿${veh.price.toLocaleString()}`,
    };
  }
  return {
    ok: true,
    next: {
      ...progress,
      baht: progress.baht - veh.price,
      ownedVehicles: [...progress.ownedVehicles, vehicleId],
      activeVehicleId: vehicleId,
      engineStarted: false,
    },
    messageTh: `ซื้อ "${veh.nameTh}" สำเร็จ (-฿${veh.price.toLocaleString()})! กดปุ่ม "สตาร์ทรถ" เพื่อสตาร์ทเครื่องยนต์แล้วขับได้เลย!`,
  };
}

export function getCareerDisplayLabel(activeCareerId: string): {
  isUnemployed: boolean;
  labelTh: string;
  career?: (typeof CAREERS)[number];
} {
  if (!activeCareerId || activeCareerId === 'unemployed') {
    return { isUnemployed: true, labelTh: 'ว่างงาน' };
  }
  const career = CAREERS.find((c) => c.id === activeCareerId);
  if (!career) return { isUnemployed: true, labelTh: 'ว่างงาน' };
  return { isUnemployed: false, labelTh: `มีอาชีพ: ${career.nameTh}`, career };
}

export function buyCatalogItem(
  progress: PlayerProgress,
  itemId: string,
  qty = 1,
): { ok: boolean; next: PlayerProgress; messageTh: string } {
  const item = CATALOG_BY_ID[itemId];
  if (!item) return { ok: false, next: progress, messageTh: 'ไม่พบสินค้านี้' };
  const cost = item.price * qty;
  if (progress.baht < cost) {
    return { ok: false, next: progress, messageTh: `เงินไม่พอ! ต้องการ ฿${cost} (มีอยู่ ฿${progress.baht})` };
  }
  const prevCount = progress.inventory[itemId] ?? 0;
  return {
    ok: true,
    next: {
      ...progress,
      baht: progress.baht - cost,
      inventory: { ...progress.inventory, [itemId]: prevCount + qty },
    },
    messageTh: `ซื้อ "${item.nameTh}" x${qty} เรียบร้อย (-฿${cost})`,
  };
}

export function sellOwnStallItem(
  progress: PlayerProgress,
  itemId: string,
): { ok: boolean; next: PlayerProgress; earned: number; messageTh: string } {
  const count = progress.inventory[itemId] ?? 0;
  const item = CATALOG_BY_ID[itemId];
  if (count <= 0 || !item) {
    return { ok: false, next: progress, earned: 0, messageTh: 'ไม่มีสินค้านี้ในกระเป๋าสำหรับวางขาย' };
  }
  const earned = Math.max(25, Math.round((item.price || 40) * 1.45));
  const nextInv = { ...progress.inventory, [itemId]: count - 1 };
  if (nextInv[itemId] <= 0) delete nextInv[itemId];
  return {
    ok: true,
    next: {
      ...progress,
      baht: progress.baht + earned,
      inventory: nextInv,
    },
    earned,
    messageTh: `ลูกค้ากาดเช้าอุดหนุน "${item.nameTh}" ของร้านคุณ! รับกำไร +฿${earned}`,
  };
}

export function getMoodMetaTh(mood: MoodState): {
  labelTh: string;
  emoji: string;
  badgeClass: string;
} {
  switch (mood) {
    case 'happy':
      return {
        labelTh: 'มีความสุข',
        emoji: '😊',
        badgeClass: 'border-emerald-400 bg-emerald-950/90 text-emerald-200',
      };
    case 'angry':
      return {
        labelTh: 'โกรธ/หงุดหงิด',
        emoji: '😠',
        badgeClass: 'border-rose-400 bg-rose-950/90 text-rose-200',
      };
    case 'afraid':
      return {
        labelTh: 'หวาดกลัว/ระแวง',
        emoji: '😨',
        badgeClass: 'border-violet-400 bg-violet-950/90 text-violet-200',
      };
    default:
      return {
        labelTh: 'ปกติ',
        emoji: '😌',
        badgeClass: 'border-amber-400/70 bg-stone-900/90 text-amber-100',
      };
  }
}

export function triggerNpcAnger(
  progress: PlayerProgress,
  npcId: string,
  reason: 'rude' | 'lie' | 'bad_gift',
): { next: PlayerProgress; messageTh: string } {
  const prevAff = progress.npcAffinity[npcId] ?? 0;
  const penalty = reason === 'lie' ? 12 : reason === 'rude' ? 8 : 5;
  const msg =
    reason === 'lie'
      ? 'พ่อหมอเล่าซางโกรธจัด! "อย่ามาโป้ปดมดเท็จในเขตเมืองลับแล!" ความสนิทลดลง'
      : reason === 'rude'
      ? 'ชาวบ้านไม่พอใจคำพูดกวนใจ! "อู้จ๋าบ่ม่วนหูเลยเน้อ!" (สถานะ: โกรธ/หงุดหงิด)'
      : 'ชาวบ้านส่ายหน้าไม่ปลื้มของชิ้นนี้! "เอากะปิดิบมาหื้อข้าทำหยังเนี่ย?!" (สถานะ: โกรธ)';
  return {
    next: {
      ...progress,
      playerMood: reason === 'lie' ? 'afraid' : 'angry',
      npcMoods: { ...(progress.npcMoods ?? {}), [npcId]: 'angry' },
      npcAffinity: { ...progress.npcAffinity, [npcId]: prevAff - penalty },
    },
    messageTh: msg,
  };
}

export function apologizeToNpc(
  progress: PlayerProgress,
  npcId: string,
): { ok: boolean; next: PlayerProgress; messageTh: string } {
  const currentMood = progress.npcMoods?.[npcId] ?? 'normal';
  const prevAff = progress.npcAffinity[npcId] ?? 0;
  const bonus = currentMood === 'angry' ? 5 : 2;
  return {
    ok: true,
    next: {
      ...progress,
      playerMood: 'normal',
      npcMoods: { ...(progress.npcMoods ?? {}), [npcId]: currentMood === 'angry' ? 'normal' : 'happy' },
      npcAffinity: { ...progress.npcAffinity, [npcId]: prevAff + bonus },
    },
    messageTh:
      currentMood === 'angry'
        ? 'ขอโทษอย่างจริงใจสำเร็จ! ชาวบ้านยิ้มอภัยให้แล้ว: "บ่เป็นหยังเน้อ อภัยหื้อกันเน้อ"'
        : 'ทักทายอย่างสุภาพเรียบร้อย ชาวบ้านชื่นชมในมารยาทงาม (+ความสนิท)',
  };
}

export function consumeFoodItem(
  progress: PlayerProgress,
  itemId: string,
): { ok: boolean; next: PlayerProgress; messageTh: string } {
  const count = progress.inventory[itemId] ?? 0;
  const item = CATALOG_BY_ID[itemId];
  if (count <= 0 || !item) return { ok: false, next: progress, messageTh: 'ไม่มีไอเทมนี้ในกระเป๋า' };
  const restore = item.energyRestore ?? 20;
  const nextInv = { ...progress.inventory, [itemId]: count - 1 };
  if (nextInv[itemId] <= 0) delete nextInv[itemId];
  const nextEnergy = Math.min(progress.maxEnergy, progress.energy + restore);
  return {
    ok: true,
    next: { ...progress, energy: nextEnergy, inventory: nextInv, playerMood: 'happy' },
    messageTh: `ทาน "${item.nameTh}" อร่อยลำแต๊ๆ! ฟื้นฟูพลังงาน +${restore}`,
  };
}

export function giveGiftToNpc(
  progress: PlayerProgress,
  npcId: string,
  itemId: string,
  favoriteCategory: string,
): { ok: boolean; next: PlayerProgress; deltaAffinity: number; messageTh: string } {
  const count = progress.inventory[itemId] ?? 0;
  const item = CATALOG_BY_ID[itemId];
  if (count <= 0 || !item) return { ok: false, next: progress, deltaAffinity: 0, messageTh: 'ไม่มีของขวัญชิ้นนี้ในกระเป๋า' };

  const nextInv = { ...progress.inventory, [itemId]: count - 1 };
  if (nextInv[itemId] <= 0) delete nextInv[itemId];

  if (item.category === 'ingredient' && favoriteCategory !== 'food' && favoriteCategory !== 'ingredient') {
    const angerRes = triggerNpcAnger({ ...progress, inventory: nextInv }, npcId, 'bad_gift');
    return {
      ok: true,
      next: angerRes.next,
      deltaAffinity: -5,
      messageTh: angerRes.messageTh,
    };
  }

  const baseBonus = item.affinityBonus ?? 10;
  const mult = item.category === favoriteCategory ? 2 : 1;
  const deltaAffinity = baseBonus * mult;
  const prevAff = progress.npcAffinity[npcId] ?? 0;
  const wasAngry = progress.npcMoods?.[npcId] === 'angry';
  const nextNpcMood: MoodState = mult === 2 ? 'happy' : wasAngry ? 'normal' : 'happy';

  return {
    ok: true,
    next: {
      ...progress,
      playerMood: 'happy',
      inventory: nextInv,
      npcMoods: { ...(progress.npcMoods ?? {}), [npcId]: nextNpcMood },
      npcAffinity: { ...progress.npcAffinity, [npcId]: prevAff + deltaAffinity },
    },
    deltaAffinity,
    messageTh: wasAngry
      ? `มอบ "${item.nameTh}" ง้อขอโทษสำเร็จ! ชาวบ้านหายโกรธและยิ้มรับ (+${deltaAffinity})`
      : mult === 2
      ? `ชาวบ้านปลื้มใจสุดๆ กับ "${item.nameTh}"! ความสนิท +${deltaAffinity}`
      : `มอบ "${item.nameTh}" เรียบร้อย ความสนิท +${deltaAffinity}`,
  };
}

export function toggleTrophyOnShelf(
  progress: PlayerProgress,
  trophyId: string,
): { next: PlayerProgress; placed: boolean; messageTh: string } {
  const exists = progress.placedTrophies.includes(trophyId);
  const item = CATALOG_BY_ID[trophyId];
  const name = item?.nameTh ?? trophyId;
  if (exists) {
    return {
      next: { ...progress, placedTrophies: progress.placedTrophies.filter((id) => id !== trophyId) },
      placed: false,
      messageTh: `เก็บ "${name}" ลงจากชั้นโชว์แล้ว`,
    };
  }
  const capped = [...progress.placedTrophies.slice(-7), trophyId];
  return {
    next: { ...progress, placedTrophies: capped },
    placed: true,
    messageTh: `ตั้งโชว์ "${name}" บนชั้นในบ้าน ๒ ชั้นแล้ว!`,
  };
}

const ACTIVITY_LABELS_TH: Record<string, string> = {
  shrine_waterfall: 'จุดธูปบูชาศาลผูกผ้าเจ็ดสีริมน้ำตก',
  cave_herb_unlocked: 'คุยกับพี่คำปันเปิดทางเข้าถ้ำผาคำ',
  laplae_truth: 'ผ่านบททดสอบตอบความจริงต่อหน้าพ่อหมอเล่าซาง',
  minigame_warrior_duel: 'ชนะการประลองดาบกับนักรบโบราณยอดดอย',
  minigame_arrange_khantoke: 'ลงมือจัดสำรับขันโตกไม้สักล้านนา',
  minigame_cook_nam_prik: 'ลงมือตำน้ำพริกด้วยครกสาก',
  minigame_weave_lanna: 'ทอผ้าซิ่นตีนจกบนกี่ทอผ้าชุมชน',
  minigame_temple_fair: 'ร่วมเล่นสอยดาวที่ซุ้มงานวัด',
  minigame_crack_safe: 'ถอดรหัสเปิดตู้เซฟร้านค้าเก่า',
  minigame_repair_radio: 'จูนความถี่กู้คืนวิทยุชุมชน (104.5 MHz)',
  minigame_rhythm_salo_sueng: 'บรรเลงดนตรีสะล้อ-ซึงจบ 1 บทเพลง',
  temple_prayer: 'ไหว้พระประธานทองคำในวัดเวียงเหนือหรือวัดยอดดอย',
  photo_spot: 'ถ่ายภาพเช็กอินย่านตึกแถวเก่า',
};

export function recordActivityCompletion(progress: PlayerProgress, activityId: string): PlayerProgress {
  const cur = progress.completedActivities ?? [];
  if (cur.includes(activityId)) return progress;
  return { ...progress, completedActivities: [...cur, activityId] };
}

export function getMissingQuestItems(progress: PlayerProgress, quest: QuestDef): string[] {
  if (!quest.requiredItems || quest.requiredItems.length === 0) return [];
  return quest.requiredItems.filter((itemId) => (progress.inventory[itemId] ?? 0) <= 0);
}

export function getMissingQuestActivities(
  progress: PlayerProgress,
  quest: QuestDef,
): Array<{ id: string; labelTh: string }> {
  if (!quest.requiredActivities || quest.requiredActivities.length === 0) return [];
  const done = new Set(progress.completedActivities ?? []);
  if (progress.incenseLit) done.add('shrine_waterfall');
  if (progress.caveHerbUnlocked) done.add('cave_herb_unlocked');
  if (progress.photosTaken > 0) done.add('photo_spot');
  return quest.requiredActivities
    .filter((actExpr) => !actExpr.split('|').some((actId) => done.has(actId)))
    .map((actExpr) => {
      const firstId = actExpr.split('|')[0];
      return { id: actExpr, labelTh: ACTIVITY_LABELS_TH[firstId] ?? firstId };
    });
}

export function selectBestInteractableTarget<
  T extends { x: number; y: number; z: number; radius: number; kind: string },
>(playerX: number, playerY: number, playerZ: number, playerRotY: number, targets: T[]): T | null {
  const fwdX = Math.sin(playerRotY);
  const fwdZ = Math.cos(playerRotY);
  let best: T | null = null;
  let bestScore = Infinity;

  for (const item of targets) {
    const dy = Math.abs(playerY - item.y);
    if (dy > 1.75) continue;

    const dx = item.x - playerX;
    const dz = item.z - playerZ;
    const horizDist = Math.hypot(dx, dz);

    const kindCap =
      item.kind === 'hotspring' || item.kind === 'harvest_crop' || item.kind === 'dealership'
        ? 2.6
        : item.kind === 'npc'
        ? 1.95
        : item.kind === 'house_bed' || item.kind === 'house_door'
        ? 1.9
        : 2.1;
    const maxRange = Math.min(item.radius, kindCap);
    if (horizDist > maxRange) continue;

    let dot = 1;
    if (horizDist > 0.35) {
      dot = (dx / horizDist) * fwdX + (dz / horizDist) * fwdZ;
      if (dot < 0.52) continue;
    }

    const score = horizDist + dy * 0.65 - dot * 0.25;
    if (score < bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return best;
}

export function completeQuestById(
  progress: PlayerProgress,
  questId: string,
): { ok: boolean; next: PlayerProgress; messageTh: string } {
  const quest = QUESTS.find((q) => q.id === questId);
  if (!quest) return { ok: false, next: progress, messageTh: 'ไม่พบภารกิจ' };
  if (progress.completedQuests.includes(questId)) {
    return { ok: false, next: progress, messageTh: 'ทำภารกิจนี้สำเร็จไปแล้ว!' };
  }

  const missingActivities = getMissingQuestActivities(progress, quest);
  if (missingActivities.length > 0) {
    return {
      ok: false,
      next: progress,
      messageTh: `กรุณาทำภารกิจให้สำเร็จก่อนส่ง: ${missingActivities.map((a) => a.labelTh).join(', ')}`,
    };
  }

  const missingIds = getMissingQuestItems(progress, quest);
  if (missingIds.length > 0) {
    const missingNames = missingIds.map((id) => CATALOG_BY_ID[id]?.nameTh ?? id).join(', ');
    return {
      ok: false,
      next: progress,
      messageTh: `ยังขาดของสำคัญสำหรับภารกิจนี้: ${missingNames}`,
    };
  }

  const nextInv = { ...progress.inventory };
  // Consume required quest items if one-time quest artifact / cooking ingredients
  if (quest.requiredItems) {
    for (const rid of quest.requiredItems) {
      if ((nextInv[rid] ?? 0) > 0) {
        nextInv[rid] -= 1;
        if (nextInv[rid] <= 0) delete nextInv[rid];
      }
    }
  }
  if (quest.rewardItemId) {
    nextInv[quest.rewardItemId] = (nextInv[quest.rewardItemId] ?? 0) + 1;
  }
  const nextTrophies = [...progress.placedTrophies];
  if (quest.trophyId) {
    nextInv[quest.trophyId] = (nextInv[quest.trophyId] ?? 0) + 1;
    if (!nextTrophies.includes(quest.trophyId) && nextTrophies.length < 8) {
      nextTrophies.push(quest.trophyId);
    }
  }
  const nextLore = progress.unlockedLore.includes(quest.loreEntryId)
    ? progress.unlockedLore
    : [...progress.unlockedLore, quest.loreEntryId];

  return {
    ok: true,
    next: {
      ...progress,
      playerMood: 'happy',
      baht: progress.baht + quest.rewardBaht,
      completedQuests: [...progress.completedQuests, questId],
      unlockedLore: nextLore,
      inventory: nextInv,
      placedTrophies: nextTrophies,
    },
    messageTh: `สำเร็จภารกิจ "${quest.titleTh}"! รับเงิน +฿${quest.rewardBaht}`,
  };
}

export function calculateRhythmScore(hits: { perfect: number; good: number; miss: number }): {
  score: number;
  gradeTh: string;
  rewardBaht: number;
} {
  const score = hits.perfect * 100 + hits.good * 50 - hits.miss * 15;
  const clamped = Math.max(0, score);
  const total = hits.perfect + hits.good + hits.miss;
  const accuracy = total > 0 ? (hits.perfect + hits.good * 0.6) / total : 0;
  let gradeTh = 'ระดับกำลังฝึกหัด';
  if (accuracy >= 0.85) gradeTh = 'ระดับสล่าเอกล้านนา (S)';
  else if (accuracy >= 0.65) gradeTh = 'ระดับยอดฝีมือ (A)';
  else if (accuracy >= 0.45) gradeTh = 'ระดับน่าชื่นชม (B)';

  return {
    score: clamped,
    gradeTh,
    rewardBaht: Math.max(120, Math.round(clamped * 0.45)),
  };
}

export function getCatalogStats(): { total: number; categories: number } {
  const cats = new Set(CATALOG_ITEMS.map((i) => i.category));
  return { total: CATALOG_ITEMS.length, categories: cats.size };
}

export interface QuestWaypointInfo {
  quest: QuestDef;
  zone: ZoneId;
  x: number;
  z: number;
  targetNameTh: string;
  inCurrentZone: boolean;
}

export function getActiveQuestGuide(progress: PlayerProgress): QuestWaypointInfo | null {
  const uncompleted = QUESTS.filter((q) => !progress.completedQuests.includes(q.id));
  if (uncompleted.length === 0) return null;

  let chosen: QuestDef | undefined;
  if (progress.trackedQuestId) {
    chosen = uncompleted.find((q) => q.id === progress.trackedQuestId);
  }
  if (!chosen) {
    chosen = uncompleted.find((q) => q.zone === progress.currentZone) ?? uncompleted[0];
  }

  let zone: ZoneId = chosen.zone === 'seasonal' ? 'village' : chosen.zone;
  if (chosen.id === 'q_season_inthakhin') zone = 'oldtown';
  if (chosen.id === 'q_season_yipeng') zone = 'night_market';

  const npcTarget = NPCS.find((n) => n.questId === chosen!.id);
  let x = ZONES[zone].landmarkPos[0];
  let z = ZONES[zone].landmarkPos[1];
  let targetNameTh = ZONES[zone].nameTh;

  if (chosen.id === 'q_mountain_herbs') {
    if (!progress.caveHerbUnlocked) {
      x = -4;
      z = 18;
      targetNameTh = 'คุยกับพี่คำปัน (เปิดทางถ้ำ)';
    } else if ((progress.inventory.herb_cave_lotus ?? 0) <= 0) {
      x = -16;
      z = -20;
      targetNameTh = 'ถ้ำลึกดอยผาคำ (เก็บบัวหิมะรอบเดียว)';
    } else {
      x = -4;
      z = 18;
      targetNameTh = 'ส่งบัวหิมะให้พี่คำปัน';
    }
  } else if (chosen.id === 'q_waterfall_lost') {
    if (!progress.foundLostCamera && (progress.inventory.quest_lost_camera ?? 0) <= 0) {
      x = -9;
      z = -7;
      targetNameTh = 'กล้องฟิล์มโบราณสายซิ่นสีแดงทอง (ทางแยกโขดหิน)';
    } else {
      x = 12;
      z = -2;
      targetNameTh = 'ส่งกล้องคืนนักเดินทางไหมฟ้า';
    }
  } else if (chosen.id === 'q_waterfall_offerings') {
    x = -10;
    z = -4;
    targetNameTh = 'ศาลผูกผ้าเจ็ดสี / พี่ภูผา';
  } else if (npcTarget) {
    zone = npcTarget.zone;
    x = npcTarget.x;
    z = npcTarget.z;
    targetNameTh = npcTarget.nameTh.split('(')[0].trim();
  } else if (chosen.id === 'q_season_songkran') {
    zone = 'village';
    x = -8;
    z = -8;
    targetNameTh = 'อุ้ยคำ (หมู่บ้านล้านนา)';
  } else if (chosen.id === 'q_season_poiluang') {
    zone = 'village';
    x = 4;
    z = -22;
    targetNameTh = 'ลานวัดเวียงเหนือ';
  } else if (chosen.id === 'q_season_inthakhin') {
    zone = 'oldtown';
    x = -6;
    z = -2;
    targetNameTh = 'เสาหลักเมือง / ท่านขุนกานต์';
  } else if (chosen.id === 'q_season_yipeng') {
    zone = 'night_market';
    x = 0;
    z = 6;
    targetNameTh = 'ลานปล่อยโคมถนนคนเดิน';
  }

  return {
    quest: chosen,
    zone,
    x,
    z,
    targetNameTh,
    inCurrentZone: zone === progress.currentZone,
  };
}

export function drawSiamsieStick(seed?: number): SiamsieFortune {
  const count = SIAMSIE_FORTUNES.length;
  const r = seed !== undefined ? Math.abs(seed) % 1 : Math.random();
  const idx = Math.floor(r * count) % count;
  return SIAMSIE_FORTUNES[idx];
}

export function drawStarFairPrize(seed?: number): StarFairPrize {
  const totalWeight = STAR_FAIR_PRIZES.reduce((sum, p) => sum + p.weight, 0);
  const r = (seed !== undefined ? Math.abs(seed) % 1 : Math.random()) * totalWeight;
  let acc = 0;
  for (const prize of STAR_FAIR_PRIZES) {
    acc += prize.weight;
    if (r <= acc) return prize;
  }
  return STAR_FAIR_PRIZES[0];
}

export function getTrainStationStatus(
  targetZone: ZoneId,
  currentZone: ZoneId,
  gameMinutes: number,
  weather: WeatherType,
): { allowed: boolean; isHere: boolean; fareBaht: number; stationNameTh: string; reasonTh?: string } {
  const st = TRAIN_STATIONS[targetZone];
  if (targetZone === currentZone) {
    return {
      allowed: false,
      isHere: true,
      fareBaht: 0,
      stationNameTh: st.stationNameTh,
      reasonTh: 'คุณอยู่ที่สถานีนี้แล้ว',
    };
  }
  const access = isZoneAccessible(targetZone, gameMinutes, weather);
  if (!access.allowed) {
    return {
      allowed: false,
      isHere: false,
      fareBaht: st.fareBaht,
      stationNameTh: st.stationNameTh,
      reasonTh: access.reasonTh,
    };
  }
  return {
    allowed: true,
    isHere: false,
    fareBaht: st.fareBaht,
    stationNameTh: st.stationNameTh,
  };
}

