export type ZoneId =
  | 'waterfall'
  | 'mountain'
  | 'village'
  | 'oldtown'
  | 'morning_market'
  | 'night_market'
  | 'homestay'
  | 'flower_garden';

export type WeatherType = 'clear' | 'misty' | 'light_rain' | 'heavy_rain';

export type SeasonType = 'summer' | 'rainy' | 'winter';

export type MoodState = 'normal' | 'happy' | 'angry' | 'afraid';

export type OriginId = 'china' | 'uk' | 'usa' | 'canada' | 'singapore' | 'southern_thai';

export type VehicleId = 'scooter' | 'pickup' | 'sedan' | 'benz' | 'ferrari';

export interface VehicleDef {
  id: VehicleId;
  nameTh: string;
  descTh: string;
  price: number;
  maxSpeed: number;
  primaryColor: string;
  accentColor: string;
  tierLabelTh: string;
  requiredLevel: number;
}

export type HeldItemVisual =
  | 'none'
  | 'khantoke'
  | 'mortar'
  | 'woven_cloth'
  | 'lantern'
  | 'incense'
  | 'herbs'
  | 'fish_bucket'
  | 'sword'
  | 'coffee_tray'
  | 'money_tree'
  | 'snack_drink'
  | 'bowl_khaosoi'
  | 'bamboo_rice'
  | 'amulet'
  | 'postcard'
  | 'lost_camera'
  | 'flowers';

export type ItemCategory =
  | 'food'
  | 'ingredient'
  | 'herb'
  | 'amulet'
  | 'textile'
  | 'hair'
  | 'top'
  | 'bottom'
  | 'shoes_acc'
  | 'furniture'
  | 'tool'
  | 'postcard'
  | 'gift'
  | 'trophy';

export interface CatalogItem {
  id: string;
  nameTh: string;
  category: ItemCategory;
  price: number;
  energyRestore?: number;
  affinityBonus?: number;
  heldVisual?: HeldItemVisual;
  descriptionTh: string;
  rarity: 'common' | 'rare' | 'legendary';
  colorHex?: string;
  displayableTrophy?: boolean;
}

export interface WardrobeSelection {
  hairStyleId: string;
  hairColor: string;
  topId: string;
  topColor: string;
  bottomId: string;
  bottomColor: string;
  shoesAccId: string;
  shoesAccColor: string;
  skinTone: string;
}

export interface CareerDef {
  id: string;
  nameTh: string;
  roleDescTh: string;
  basePay: number;
  zoneHint: ZoneId;
  miniGameId: MiniGameId;
  badgeIcon: string;
  openHour: number;
  closeHour: number;
  shiftLabelTh: string;
  shiftWindowTh: string;
}

export type MiniGameId =
  | 'cook_nam_prik'
  | 'arrange_khantoke'
  | 'weave_lanna'
  | 'rhythm_salo_sueng'
  | 'temple_fair'
  | 'crack_safe'
  | 'brew_herbs'
  | 'repair_radio'
  | 'warrior_duel'
  | 'singer_audition';

export type StallMerchandiseKind =
  | 'food'
  | 'convenience'
  | 'souvenir'
  | 'herb'
  | 'amulet'
  | 'textile'
  | 'coffee'
  | 'mall_fashion'
  | 'mall_dining'
  | 'mall_lifestyle';

export interface StallDef {
  id: string;
  nameTh: string;
  signShortTh?: string;
  merchandiseKind?: StallMerchandiseKind;
  ownerTh: string;
  zone: ZoneId;
  offsetX: number;
  offsetZ: number;
  colorHex: string;
  greetingKm: string;
  itemIds: string[];
}

export interface NpcDef {
  id: string;
  nameTh: string;
  titleTh: string;
  zone: ZoneId;
  x: number;
  z: number;
  outfitColor: string;
  sinhColor: string;
  greetingKm: string;
  favoriteCategory: ItemCategory;
  questId?: string;
  miniGameTrigger?: MiniGameId;
  stallId?: string;
  isRecruiter?: boolean;
  isMonk?: boolean;
}

export interface QuestDef {
  id: string;
  titleTh: string;
  descriptionTh: string;
  zone: ZoneId | 'seasonal';
  season?: SeasonType;
  rewardBaht: number;
  rewardItemId?: string;
  trophyId?: string;
  loreEntryId: string;
  stepsTh: string[];
  requiredHeldVisual?: HeldItemVisual;
  requiredItems?: string[];
  requiredActivities?: string[];
}

export interface ZoneConfig {
  id: ZoneId;
  nameTh: string;
  subtitleTh: string;
  openHour?: number;
  closeHour?: number;
  closesInRain: boolean;
  spawnPos: [number, number];
  housePos: [number, number];
  houseRotY: number;
  landmarkPos: [number, number];
  musicMood: 'serene' | 'market' | 'mystic' | 'festive';
  skyDayHex: number;
  skySunsetHex: number;
  skyNightHex: number;
  fogDensity: number;
  descriptionTh: string;
}

export interface LoreEntry {
  id: string;
  titleTh: string;
  storyTh: string;
  zone: ZoneId | 'seasonal';
}

export interface HouseClaimInfo {
  houseId: string;
  ownerId: string;
  ownerName: string;
}

export interface PlayerProgress {
  playerName: string;
  dogName: string;
  origin: OriginId;
  baht: number;
  energy: number;
  maxEnergy: number;
  activeCareerId: string; // 'unemployed' or a CareerDef['id']
  careerLocked: boolean;
  wardrobe: WardrobeSelection;
  inventory: Record<string, number>;
  completedQuests: string[];
  unlockedLore: string[];
  npcAffinity: Record<string, number>;
  placedTrophies: string[];
  heldItemId: string | null;
  heldVisual: HeldItemVisual;
  currentZone: ZoneId;
  gameMinutes: number; // 0..1439
  dayCount: number;
  season: SeasonType;
  weather: WeatherType;
  ghostAlertLevel: number;
  incenseLit: boolean;
  homestayLevel: number;
  cropsHarvested: number;
  playerMood: MoodState;
  npcMoods: Record<string, MoodState>;
  questGuideEnabled?: boolean;
  trackedQuestId?: string | null;
  level: number;
  xp: number;
  ownedVehicles: VehicleId[];
  activeVehicleId: VehicleId | null;
  engineStarted: boolean;
  headlightsOn: boolean;
  claimedHouseId: string | null;
  claimedStallId: string | null;
  ownStallItemIds: string[];
  singerAuditionPassed: boolean;
  caveHerbUnlocked: boolean;
  foundLostCamera: boolean;
  photosTaken: number;
  kitchenStocksTaken: string[];
  completedActivities: string[];
  friends?: FriendEntry[];
  bikeRental?: BikeRentalState;
  passportStamps?: Record<string, PassportStamp>;
  photoQuestsDone?: string[];
  homestayBreakfastStage?: 'none' | 'need_ingredients' | 'bought' | 'delivered';
  showWatermark?: boolean;
  prestigeCount?: number;
  checkinPresetId?: string;
  seasonalWearablesUnlocked?: string[];
  bankBalance?: number;
  cardBalance?: number;
  cardActive?: boolean;
  graphicsQuality?: GraphicsQuality;
  checkinCareerId?: string | null;
  pickedFlowers?: Record<string, number>;
  foundHomestayItems?: string[];
  mysteryCluesFound?: string[];
  paymentHistory?: PaymentHistoryEntry[];
}

export type PaymentMethod = 'cash' | 'card' | 'scan';
export type GraphicsQuality = 'low' | 'high';
export type ConvenienceShelfZone = 'dessert' | 'savory' | 'drinks' | 'essentials';
export type RemoteAvatarAction = 'idle' | 'walk' | 'jump' | 'crouch' | 'dance' | 'drive' | 'sit';
export type MicState = 'off' | 'on' | 'muted' | 'error';

export interface PaymentHistoryEntry {
  id: string;
  labelTh: string;
  method: PaymentMethod;
  baseAmount: number;
  feeBaht: number;
  totalAmount: number;
  ts: number;
}

export interface PassportObjectiveItem {
  id: string;
  labelTh: string;
  detailTh: string;
  done: boolean;
  progressText?: string;
  zone?: ZoneId;
}

export type ClusterId = 'historic_city' | 'riverside_market' | 'mountain_waterfall';

export interface PassportStamp {
  landmarkId: string;
  labelTh: string;
  capturedAt: number;
  photoThumb?: string;
}

export interface PassportLandmarkDef {
  id: string;
  labelTh: string;
  zone: ZoneId;
  hintTh: string;
  x: number;
  z: number;
  radius: number;
}

export interface FriendEntry {
  id: string;
  name: string;
  addedAt: number;
  online?: boolean;
  zone?: ZoneId;
}

export interface BikeRentalState {
  airChecked: boolean;
  brakesChecked: boolean;
  bikeRented: boolean;
  boatRented: boolean;
  mudLevel: number; // 0..100
  retrievedGuestBikes: string[]; // IDs of guest bikes returned
  morningBreakfastDone: boolean;
  secretCheckinsDone: string[]; // time-of-day / scenic check-in IDs
}

export interface RemoteAvatarState {
  id: string;
  name: string;
  dogName?: string;
  zone: ZoneId;
  x: number;
  y: number;
  z: number;
  rotY: number;
  wardrobe: WardrobeSelection;
  heldVisual: HeldItemVisual;
  activeVehicleId?: VehicleId | null;
  emote?: string;
  chatMsg?: string;
  chatExpiry?: number;
  action?: RemoteAvatarAction;
  micState?: MicState;
  isSpeaking?: boolean;
}

export interface SiamsieFortune {
  number: number;
  levelTh: 'ดีมาก' | 'ดี' | 'ปานกลาง' | 'ระมัดระวัง';
  titleTh: string;
  poemTh: string;
  workTh: string;
  moneyTh: string;
  loveTh: string;
  healthTh: string;
}

export interface StarFairPrize {
  id: string;
  itemId: string;
  labelTh: string;
  bonusBaht: number;
  rarity: 'common' | 'rare' | 'legendary';
  weight: number;
  shelfColorHex: string;
}

export interface TrainStationDef {
  zoneId: ZoneId;
  stationNameTh: string;
  shortNameTh: string;
  platformX: number;
  platformZ: number;
  trackAxis: 'x' | 'z';
  trackOffset: number;
  rotY: number;
  lineColorHex: string;
  fareBaht: number;
  descriptionTh: string;
}

export interface CheckinPreset {
  id: string;
  nameTh: string;
  taglineTh: string;
  badgeIcon: string;
  origin: OriginId;
  accentHex: string;
  careerId: string;
  wardrobe: WardrobeSelection;
}

export interface DailyMoodPalette {
  id: string;
  nameTh: string;
  topColor: string;
  bottomColor: string;
  shoesAccColor: string;
  swatchHexes: [string, string, string];
}

export interface ActiveFestivalInfo {
  id: string;
  nameTh: string;
  badgeIcon: string;
  windowLabelTh: string;
  descTh: string;
  accentHex: string;
  recommendedZone: ZoneId;
}

export interface SeatDef {
  id: string;
  labelTh: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
}

