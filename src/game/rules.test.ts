import test from 'node:test';
import assert from 'node:assert/strict';
import { LANNA_TRACKS } from '../audio/lannaSynth';
import { CATALOG_BY_ID, CATALOG_ITEMS } from './catalog';
import { UI_LOCALE } from './localization';
import { analyzeFortuneQuestion } from './fortuneEngine';
import {
  CAREERS,
  CHECKIN_PRESETS,
  CONVENIENCE_ZONES,
  DEFAULT_SHARED_ROOM,
  FLOWER_CATALOG,
  HOMESTAY_LOST_ITEMS,
  MAIN_TRAIN_HUBS,
  MYSTERY_MOUNTAIN_CLUES,
  SIAMSIE_FORTUNES,
  STALLS,
  STAR_FAIR_PRIZES,
  TRAIN_STATIONS,
  VEHICLES,
  ZONES,
} from './worldData';
import {
  addPlayerXp,
  advanceGameTime,
  apologizeToNpc,
  applyCreatorProfile,
  buyCatalogItem,
  buyVehicle,
  calculatePaymentTotal,
  calculateRhythmScore,
  canEnableVoiceChat,
  changeCareerViaRecruiter,
  collectHomestayLostItem,
  completeQuestById,
  computeGhostAlert,
  createInitialProgress,
  createMarketCustomerOrder,
  createNewLifeProgress,
  discoverMysteryClue,
  drawSiamsieStick,
  drawStarFairPrize,
  exportSaveCode,
  getActiveCareerQuests,
  getActiveQuestGuide,
  getActiveRealWorldFestival,
  getCareerDisplayLabel,
  getCatalogStats,
  getClosingSoonWarnings,
  getCuratedHairstyles,
  getMatchedScenicPhotoQuests,
  getMoodMetaTh,
  getObservatorySeasonalReward,
  getPassportObjectives,
  getPassportRequirementNote,
  getTimePhase,
  getTrainStationStatus,
  getWeatherNotificationTh,
  giveGiftToNpc,
  importSaveCode,
  IN_GAME_MINUTES_PER_REAL_SEC,
  isBoatRentalOpen,
  isCareerOpenNow,
  isDealershipOpen,
  isObservatoryOpen,
  isZoneAccessible,
  MAX_LEVEL,
  pickFlower,
  processPayment,
  recordActivityCompletion,
  selectBestInteractableTarget,
  sellOwnStallItem,
  toggleTrophyOnShelf,
  tradeFlowersForReward,
  transferBankFunds,
  triggerNpcAnger,
  updateWardrobePiece,
} from './rules';

test('catalog contains over 1,000 authentic items including convenience store goods & lost camera', () => {
  const stats = getCatalogStats();
  assert.ok(stats.total >= 1000, `Expected >= 1000 items, got ${stats.total}`);
  assert.ok(stats.categories >= 12);
  assert.ok(CATALOG_ITEMS.every((i) => i.nameTh.length > 0 && i.id.length > 0));
  assert.ok(CATALOG_BY_ID.conv_instant_cup);
  assert.ok(CATALOG_BY_ID.conv_soda_lychee);
  assert.ok(CATALOG_BY_ID.conv_onigiri_larb);
  assert.ok(CATALOG_BY_ID.quest_lost_camera);
});

test('all 8 zones have unique straight-aligned houses, merchants/shops with signs, mall shops, and convenience stores', () => {
  const zoneIds = Object.keys(ZONES) as Array<keyof typeof ZONES>;
  assert.equal(zoneIds.length, 8);
  const houseKeys = new Set(
    Object.values(ZONES).map((z) => `${z.housePos[0]},${z.housePos[1]},${z.houseRotY.toFixed(2)}`),
  );
  assert.equal(houseKeys.size, 8);
  for (const z of Object.values(ZONES)) {
    // Ensure cardinal alignment (0, +/-90, 180 deg)
    const mod = Math.abs(Math.sin(z.houseRotY * 2));
    assert.ok(mod < 1e-6, `Expected straight cardinal rotY for ${z.id}, got ${z.houseRotY}`);
  }
  for (const zid of zoneIds) {
    const zoneStalls = STALLS.filter((s) => s.zone === zid);
    assert.ok(zoneStalls.length >= 1, `Expected at least 1 shop stall in zone ${zid}`);
    assert.ok(zoneStalls.every((s) => Boolean(s.signShortTh) && s.itemIds.length >= 2));
  }
  const mmStalls = STALLS.filter((s) => s.zone === 'morning_market');
  assert.equal(mmStalls.length, 10);
  const convStores = STALLS.filter((s) => s.merchandiseKind === 'convenience');
  assert.ok(convStores.length >= 3);
  assert.ok(CAREERS.length >= 12);
});

test('careers and vehicles are sorted strictly cheapest to highest price/wage', () => {
  for (let i = 1; i < CAREERS.length; i++) {
    assert.ok(CAREERS[i].basePay >= CAREERS[i - 1].basePay, 'CAREERS must be sorted cheapest -> highest');
  }
  assert.equal(VEHICLES.length, 5);
  for (let i = 1; i < VEHICLES.length; i++) {
    assert.ok(VEHICLES[i].price > VEHICLES[i - 1].price, 'VEHICLES must be sorted cheapest -> Ferrari');
  }
  assert.equal(VEHICLES[4].id, 'ferrari');
});

test('zone accessibility enforces Morning Market 04:00-08:30, Night Market 15:00-21:30, and rain closures', () => {
  assert.equal(isZoneAccessible('morning_market', 5 * 60, 'clear').allowed, true);
  assert.equal(isZoneAccessible('morning_market', 8 * 60 + 20, 'clear').allowed, true);
  assert.equal(isZoneAccessible('morning_market', 8 * 60 + 40, 'clear').allowed, false);

  assert.equal(isZoneAccessible('night_market', 17 * 60, 'clear').allowed, true);
  assert.equal(isZoneAccessible('night_market', 21 * 60 + 20, 'clear').allowed, true);
  assert.equal(isZoneAccessible('night_market', 21 * 60 + 40, 'clear').allowed, false);

  // Waterfall and Mountain close on BOTH light_rain and heavy_rain
  assert.equal(isZoneAccessible('waterfall', 12 * 60, 'light_rain').allowed, false);
  assert.equal(isZoneAccessible('mountain', 12 * 60, 'light_rain').allowed, false);
  assert.equal(isZoneAccessible('waterfall', 12 * 60, 'heavy_rain').allowed, false);
  assert.equal(isZoneAccessible('mountain', 12 * 60, 'heavy_rain').allowed, false);
  assert.equal(isZoneAccessible('village', 12 * 60, 'heavy_rain').allowed, true);
});

test('hybrid day/night clock runs 1 full day in ~38.4 real minutes (within 24-48m) and moonlit nights occur 18:30-04:00', () => {
  const realMinutesPerDay = (1440 / IN_GAME_MINUTES_PER_REAL_SEC) / 60;
  assert.ok(realMinutesPerDay >= 24 && realMinutesPerDay <= 48, `Expected 24-48 real min/day, got ${realMinutesPerDay}`);
  const res = advanceGameTime(1435, 1, 'winter', 16); // +10 mins -> 1445 -> day 2, 00:05
  assert.equal(res.wrappedDay, true);
  assert.equal(res.dayCount, 2);
  assert.ok(Math.abs(res.gameMinutes - 5) < 0.01);

  const sunset = getTimePhase(17.75 * 60);
  assert.equal(sunset.phase, 'sunset');
  assert.ok(sunset.sunsetBlend > 0.5);

  const night19 = getTimePhase(19 * 60);
  assert.equal(night19.phase, 'night');
  assert.equal(night19.nightBlend, 1);

  const night02 = getTimePhase(2 * 60);
  assert.equal(night02.phase, 'night');
  assert.equal(night02.nightBlend, 1);
});

test('locked career setup, unemployed status label, recruiter career swap, and vehicle purchase work cleanly', () => {
  const prog = createInitialProgress('uk', 'อลิซ', 'มะลิ');
  const customized = applyCreatorProfile(prog, {
    playerName: 'ข้าวปุ้น',
    dogName: 'เจ้าปุย',
    activeCareerId: 'unemployed',
    lockCareer: true,
  });
  assert.equal(customized.careerLocked, true);
  assert.equal(customized.activeCareerId, 'unemployed');
  assert.equal(getCareerDisplayLabel(customized.activeCareerId).isUnemployed, true);
  assert.equal(getCareerDisplayLabel(customized.activeCareerId).labelTh, 'ว่างงาน');

  const changed = changeCareerViaRecruiter(customized, 'weaver_master');
  assert.equal(changed.ok, true);
  assert.equal(changed.next.activeCareerId, 'weaver_master');
  assert.ok(getCareerDisplayLabel(changed.next.activeCareerId).labelTh.includes('มีอาชีพ:'));

  assert.equal(VEHICLES[0].id, 'scooter');
  assert.ok(VEHICLES[0].nameTh.includes('ซาเล้ง'));
  assert.equal(VEHICLES[0].requiredLevel, 1);

  const scooterBuy = buyVehicle({ ...changed.next, baht: 1000 }, 'scooter');
  assert.equal(scooterBuy.ok, true);
  assert.equal(scooterBuy.next.activeVehicleId, 'scooter');
  assert.equal(scooterBuy.next.engineStarted, false);
  assert.ok(scooterBuy.next.ownedVehicles.includes('scooter'));

  // Level gating blocks Ferrari at Lv.1 even with enough baht, unlocks at Lv.5
  const blockedFerrari = buyVehicle({ ...changed.next, baht: 50000, level: 1 }, 'ferrari');
  assert.equal(blockedFerrari.ok, false);
  const leveled = addPlayerXp({ ...changed.next, baht: 50000, level: 1, xp: 0 }, 1500);
  assert.ok(leveled.leveledUp && leveled.newLevel >= 5);
  const unlockedFerrari = buyVehicle(leveled.next, 'ferrari');
  assert.equal(unlockedFerrari.ok, true);

  // Initial time 16:45 evaluates to warm sunset dusk
  const initialDusk = getTimePhase(16 * 60 + 45);
  assert.equal(initialDusk.phase, 'sunset');
  assert.ok(initialDusk.sunsetBlend >= 0.5);
});

test('village house is placed cleanly on dry land clear of river water', () => {
  const [hx, hz] = ZONES.village.housePos;
  // Village stream water is at z = 4 +/- 2.2 (z = 1.8..6.2), house plinth depth is 8.2m
  assert.ok(Math.abs(hz - 4) >= 7.5, `Expected village house z (${hz}) clear of river at z=4`);
  assert.ok(Math.abs(hx) < 40);
});

test('homestay lost items and mountain mystery stamps quests enforce collecting all 3 targets each', () => {
  const prog = createInitialProgress('china', 'อาหมิง');
  assert.equal(completeQuestById(prog, 'q_homestay_lost_items').ok, false);

  let cur = prog;
  for (const item of HOMESTAY_LOST_ITEMS) {
    const res = collectHomestayLostItem(cur, item.id);
    assert.equal(res.ok, true);
    cur = res.next;
  }
  assert.equal((cur.foundHomestayItems ?? []).length, 3);
  const doneHomestay = completeQuestById(cur, 'q_homestay_lost_items');
  assert.equal(doneHomestay.ok, true);

  assert.equal(completeQuestById(doneHomestay.next, 'q_mountain_mystery_stamps').ok, false);
  let mtn = doneHomestay.next;
  for (const clue of MYSTERY_MOUNTAIN_CLUES) {
    const res = discoverMysteryClue(mtn, clue.id);
    assert.equal(res.ok, true);
    mtn = res.next;
  }
  assert.equal((mtn.mysteryCluesFound ?? []).length, 3);
  assert.equal(completeQuestById(mtn, 'q_mountain_mystery_stamps').ok, true);
});

test('own morning market stall sales earn profit from inventory', () => {
  const prog = createInitialProgress('china', 'อาหมิง');
  const res = sellOwnStallItem(prog, 'food_nam_prik_num');
  assert.equal(res.ok, true);
  assert.ok(res.earned > 65);
  assert.equal(res.next.baht, prog.baht + res.earned);
});

test('waterfall ghost quest is retired so waterfall stays cozy and safe', () => {
  const res = computeGhostAlert(1.5, false, false);
  assert.equal(res.alert, 0);
  assert.equal(res.caught, false);
  assert.equal(res.warningTh, null);
});

test('separate mix-and-match wardrobe updates only the targeted clothing slot', () => {
  const prog = createInitialProgress('uk', 'อลิซ', 'มะลิ');
  const next = updateWardrobePiece(prog.wardrobe, 'bottom', 'bottom_sinh_gold', '#8b1e24');
  assert.equal(next.bottomId, 'bottom_sinh_gold');
  assert.equal(next.topId, prog.wardrobe.topId);
  assert.equal(next.hairStyleId, prog.wardrobe.hairStyleId);
});

test('economy, quest completion, trophy display, waypoint guide, and rhythm scoring work deterministically', () => {
  const prog = createInitialProgress('china', 'อาหมิง');
  const guide = getActiveQuestGuide(prog);
  assert.ok(guide);
  assert.equal(guide.zone, 'village');
  assert.equal(guide.inCurrentZone, true);

  const bought = buyCatalogItem(prog, 'food_nam_prik_num', 2);
  assert.equal(bought.ok, true);
  assert.equal(bought.next.baht, prog.baht - 130);

  const blockedUnworked = completeQuestById(bought.next, 'q_village_khantoke');
  assert.equal(blockedUnworked.ok, false);

  const cooked = recordActivityCompletion(bought.next, 'minigame_cook_nam_prik');
  const quested = completeQuestById(cooked, 'q_village_khantoke');
  assert.equal(quested.ok, true);
  assert.ok(quested.next.completedQuests.includes('q_village_khantoke'));
  assert.ok(quested.next.placedTrophies.includes('trophy_master_chef'));

  const toggled = toggleTrophyOnShelf(quested.next, 'trophy_master_chef');
  assert.equal(toggled.placed, false);

  const r = calculateRhythmScore({ perfect: 10, good: 2, miss: 0 });
  assert.equal(r.score, 1100);
  assert.ok(r.rewardBaht >= 400);
});

test('strict interactable selector requires standing very close and facing the target', () => {
  const targets = [
    { id: 'npc_1', x: 0, y: 0, z: 1.4, radius: 3.0, kind: 'npc' },
    { id: 'stall_far', x: 0, y: 0, z: 2.5, radius: 3.5, kind: 'stall' },
  ];
  // Player at (0, 0, 0) facing +Z (rotY = 0) -> hits close npc_1 at 1.4m
  const facingHit = selectBestInteractableTarget(0, 0, 0, 0, targets);
  assert.equal(facingHit?.id, 'npc_1');

  // Facing away (-Z, rotY = Math.PI) while walking past -> should NOT trigger!
  const facingAway = selectBestInteractableTarget(0, 0, 0, Math.PI, targets);
  assert.equal(facingAway, null);

  // Facing sideways (+X, rotY = Math.PI/2) -> should NOT trigger walk-by prompt!
  const facingSideways = selectBestInteractableTarget(0, 0, 0, Math.PI / 2, targets);
  assert.equal(facingSideways, null);

  // Farther than tight threshold (2.5m) even when facing -> should NOT trigger!
  const tooFar = selectBestInteractableTarget(0, 0, 0, 0, [targets[1]]);
  assert.equal(tooFar, null);
});

test('Northern Thai music library provides 10 distinct Lanna songs across all 4 moods', () => {
  assert.ok(LANNA_TRACKS.length >= 10);
  const ids = new Set(LANNA_TRACKS.map((t) => t.id));
  assert.equal(ids.size, LANNA_TRACKS.length);
  assert.ok(LANNA_TRACKS.every((t) => /[\u0E00-\u0E7F]/.test(t.nameTh) && t.notes.length >= 12));
  const moods = new Set(LANNA_TRACKS.map((t) => t.mood));
  assert.equal(moods.size, 4);
});

test('UI_LOCALE provides เวียงเหนือ cover and complete Thai localization', () => {
  const requiredSections = [
    'common',
    'title',
    'creator',
    'hud',
    'musicPlayer',
    'worldMap',
    'wardrobe',
    'catalog',
    'npcDialogue',
    'career',
    'multiplayer',
    'pause',
  ] as const;
  for (const sec of requiredSections) {
    assert.ok(UI_LOCALE[sec], `Missing locale section: ${sec}`);
  }
  assert.equal(UI_LOCALE.title.gameTitle, 'ชาวเลปักษ์ใต้');
  assert.equal(UI_LOCALE.title.startBtn, 'เริ่มเกม');
  assert.ok(UI_LOCALE.hud.hideBarBtn.includes('[H]'));
  assert.ok(UI_LOCALE.hud.showBarBtn.includes('[H]'));
  assert.equal(UI_LOCALE.wardrobe.slots.length, 4);
});

test('emotion and anger mechanics transition NPCs between normal, angry, and reconciled states', () => {
  const prog = createInitialProgress('usa', 'บ๊อบ');
  const angered = triggerNpcAnger(prog, 'npc_grandma_kham', 'rude');
  assert.equal(angered.next.npcMoods.npc_grandma_kham, 'angry');
  const apologized = apologizeToNpc(angered.next, 'npc_grandma_kham');
  assert.equal(apologized.next.npcMoods.npc_grandma_kham, 'normal');
  const badGift = giveGiftToNpc(prog, 'npc_hill_shaman', 'ing_kapi', 'amulet');
  assert.equal(badGift.next.npcMoods.npc_hill_shaman, 'angry');
  assert.equal(badGift.deltaAffinity, -5);
});

test('game starts in bright daytime morning, Siamsie has 28 fortunes, and Star Fair prize pool resolves real items', () => {
  const prog = createInitialProgress('china', 'อาหมิง');
  assert.equal(getTimePhase(prog.gameMinutes).phase, 'day');

  assert.equal(SIAMSIE_FORTUNES.length, 28);
  const f1 = drawSiamsieStick(0.0);
  const f2 = drawSiamsieStick(0.99);
  assert.equal(f1.number, 1);
  assert.equal(f2.number, 28);
  assert.ok(f1.poemTh.length > 0 && f1.workTh.length > 0 && f1.loveTh.length > 0);

  assert.ok(STAR_FAIR_PRIZES.length >= 10);
  for (const p of STAR_FAIR_PRIZES) {
    assert.ok(CATALOG_BY_ID[p.itemId], `Missing catalog item for raffle prize: ${p.itemId}`);
  }
  const drawn = drawStarFairPrize(0.15);
  assert.ok(CATALOG_BY_ID[drawn.itemId]);
});

test('connected train network simplifies to 3 clean Northern hub names and enforces weather/hours', () => {
  assert.equal(MAIN_TRAIN_HUBS.length, 3);
  const hubNames = MAIN_TRAIN_HUBS.map((h) => h.stationNameTh);
  assert.ok(hubNames.some((n) => n.includes('BTS')));
  assert.ok(hubNames.some((n) => n.includes('MRT')));
  assert.ok(hubNames.some((n) => n.includes('อันดามัน')));

  const zoneIds = Object.keys(ZONES) as Array<keyof typeof ZONES>;
  for (const zid of zoneIds) {
    const st = TRAIN_STATIONS[zid];
    assert.ok(st, `Missing train station for zone ${zid}`);
    assert.ok(st.stationNameTh.startsWith('สถานี'));
  }

  const okWaterfall = getTrainStationStatus('waterfall', 'village', 10 * 60, 'clear');
  assert.equal(okWaterfall.allowed, true);
  assert.equal(okWaterfall.isHere, false);

  const rainWaterfall = getTrainStationStatus('waterfall', 'village', 10 * 60, 'light_rain');
  assert.equal(rainWaterfall.allowed, false);

  const hereStatus = getTrainStationStatus('village', 'village', 10 * 60, 'clear');
  assert.equal(hereStatus.allowed, false);
  assert.equal(hereStatus.isHere, true);
});

test('new mechanics: boat rental hours, Sia Chai late-night hours, weather banners, curated hairstyles, and friend-only voice chat', () => {
  // Boat rental closes late at night
  assert.equal(isBoatRentalOpen(10 * 60).open, true);
  assert.equal(isBoatRentalOpen(22 * 60).open, false);

  // Dealership closes late at night (player knocks on Sia Chai's door!)
  assert.equal(isDealershipOpen(14 * 60), true);
  assert.equal(isDealershipOpen(23 * 60), false);

  // Dynamic weather notifications
  assert.ok(getWeatherNotificationTh('light_rain', 'rainy', 12 * 60).includes('ฝน'));
  assert.ok(getWeatherNotificationTh('misty', 'winter', 21 * 60).includes('หนาว'));

  // Curated hairstyles <= 8
  const styles = getCuratedHairstyles();
  assert.ok(styles.length >= 4 && styles.length <= 8);

  // Voice chat strictly restricted to added friends
  assert.equal(canEnableVoiceChat([], null).allowed, false);
  const friends = [{ id: 'f1', name: 'น้องฟ้า', addedAt: Date.now() }];
  assert.equal(canEnableVoiceChat(friends, 'f1').allowed, true);
  assert.equal(canEnableVoiceChat(friends, 'stranger').allowed, false);
});

test('progression caps at MAX_LEVEL 30, save code round-trips cleanly, New Life prestige works, and scenic photo quests trigger', () => {
  assert.equal(MAX_LEVEL, 30);
  const prog = createInitialProgress('china', 'อาหมิง', 'ปุยฝ้าย');
  const maxed = addPlayerXp({ ...prog, level: 29, xp: 0 }, 999999);
  assert.equal(maxed.next.level, 30);
  const overMax = addPlayerXp(maxed.next, 5000);
  assert.equal(overMax.next.level, 30);
  assert.equal(overMax.leveledUp, false);

  const stamped = {
    ...prog,
    baht: 2450,
    passportStamps: {
      lm_village: { landmarkId: 'lm_village', labelTh: 'หมู่บ้าน', capturedAt: 123, photoThumb: 'data:image/jpeg;base64,HUGE' },
    },
  };
  const code = exportSaveCode(stamped);
  assert.ok(code.startsWith('WN1:'));
  assert.ok(!code.includes('HUGE'));
  const imported = importSaveCode(code, prog);
  assert.equal(imported.ok, true);
  assert.equal(imported.next?.baht, 2450);
  assert.equal(imported.next?.passportStamps?.lm_village?.landmarkId, 'lm_village');

  assert.equal(importSaveCode('BAD:123', prog).ok, false);

  const reborn = createNewLifeProgress(stamped, true);
  assert.equal(reborn.prestigeCount, 1);
  assert.equal(reborn.baht, prog.baht + 200);
  assert.ok(reborn.passportStamps?.lm_village);

  const hardReset = createNewLifeProgress(stamped, false);
  assert.equal(hardReset.prestigeCount, 0);
  assert.equal(hardReset.baht, prog.baht);
  assert.equal(Object.keys(hardReset.passportStamps ?? {}).length, 0);

  const sunrise = getMatchedScenicPhotoQuests('village', 6 * 60, 'clear', false, []);
  assert.ok(sunrise.some((q) => q.id === 'pq_sunrise'));
  const moonObs = getMatchedScenicPhotoQuests('oldtown', 21 * 60, 'clear', false, []);
  assert.ok(moonObs.some((q) => q.id === 'pq_fullmoon_obs'));
  const afterRain = getMatchedScenicPhotoQuests('waterfall', 12 * 60, 'clear', true, []);
  assert.ok(afterRain.some((q) => q.id === 'pq_after_rain'));
});

test('job schedules, real-world festival sync, Observatory seasonal wearables, and check-in presets', () => {
  assert.ok(CAREERS.every((c) => c.shiftWindowTh.length > 0 && c.shiftLabelTh.length > 0));
  const morningArtist = CAREERS.find((c) => c.id === 'artist_silver')!;
  assert.equal(isCareerOpenNow(morningArtist, 6 * 60).open, true);
  assert.equal(isCareerOpenNow(morningArtist, 18 * 60).open, false);

  const nightExplorer = CAREERS.find((c) => c.id === 'treasure_explorer')!;
  assert.equal(isCareerOpenNow(nightExplorer, 22 * 60).open, true);
  assert.equal(isCareerOpenNow(nightExplorer, 12 * 60).open, false);

  assert.equal(getActiveRealWorldFestival(new Date('2026-11-15'))?.id, 'fest_yipeng');
  assert.equal(getActiveRealWorldFestival(new Date('2026-04-14'))?.id, 'fest_songkran');
  assert.equal(getActiveRealWorldFestival(new Date('2026-12-20'))?.id, 'fest_winter_mist');
  assert.equal(getActiveRealWorldFestival(new Date('2026-07-10')), null);

  for (const s of ['summer', 'rainy', 'winter'] as const) {
    const rw = getObservatorySeasonalReward(s);
    assert.ok(CATALOG_BY_ID[rw.itemId], `Missing seasonal wearable item: ${rw.itemId}`);
    assert.equal(CATALOG_BY_ID[rw.itemId].price, 0);
  }

  assert.equal(CHECKIN_PRESETS.length, 4);
  for (const p of CHECKIN_PRESETS) {
    assert.ok(CATALOG_BY_ID[p.wardrobe.topId]);
    assert.ok(CATALOG_BY_ID[p.wardrobe.hairStyleId]);
    assert.ok(CAREERS.some((c) => c.id === p.careerId));
  }
});

test('economy helpers support cash/card/scan payment, bank transfers, and passport objective tracker', () => {
  const prog = createInitialProgress('china', 'อาหมิง');
  assert.equal(prog.bankBalance, 1200);
  assert.equal(prog.cardBalance, 400);
  assert.equal(prog.cardActive, true);
  assert.equal(prog.graphicsQuality, 'high');

  const cashOk = processPayment(prog, 150, 'cash');
  assert.equal(cashOk.ok, true);
  assert.equal(cashOk.next.baht, 700);

  const cardFee = calculatePaymentTotal(250, 'card');
  assert.equal(cardFee.feeBaht, 7);
  assert.equal(cardFee.totalAmount, 257);

  const cardOk = processPayment(cashOk.next, 250, 'card', 'ตั๋วรถไฟทดสอบ');
  assert.equal(cardOk.ok, true);
  assert.equal(cardOk.feeBaht, 7);
  assert.equal(cardOk.totalAmount, 257);
  assert.equal(cardOk.next.cardBalance, 143);
  assert.ok((cardOk.next.paymentHistory ?? []).length >= 2);
  assert.equal(cardOk.next.paymentHistory?.[0]?.labelTh, 'ตั๋วรถไฟทดสอบ');

  const cardFrozen = processPayment({ ...prog, cardActive: false }, 50, 'card');
  assert.equal(cardFrozen.ok, false);

  const scanOk = processPayment(cardOk.next, 500, 'scan');
  assert.equal(scanOk.ok, true);
  assert.equal(scanOk.next.bankBalance, 700);

  const scanFail = processPayment(scanOk.next, 9999, 'scan');
  assert.equal(scanFail.ok, false);

  const dep = transferBankFunds(prog, 'deposit', 200);
  assert.equal(dep.ok, true);
  assert.equal(dep.next.baht, 650);
  assert.equal(dep.next.bankBalance, 1400);

  const wd = transferBankFunds(dep.next, 'withdraw', 100);
  assert.equal(wd.ok, true);
  assert.equal(wd.next.baht, 750);
  assert.equal(wd.next.bankBalance, 1300);

  const topup = transferBankFunds(wd.next, 'topup_card', 300);
  assert.equal(topup.ok, true);
  assert.equal(topup.next.bankBalance, 1000);
  assert.equal(topup.next.cardBalance, 700);

  const back = transferBankFunds(topup.next, 'card_to_bank', 200);
  assert.equal(back.ok, true);
  assert.equal(back.next.cardBalance, 500);
  assert.equal(back.next.bankBalance, 1200);

  const objs = getPassportObjectives(back.next);
  assert.ok(objs.length >= 5);
  assert.ok(objs.some((o) => o.id === 'obj_stamps'));
  assert.ok(objs.some((o) => o.id === 'obj_observatory'));
  assert.ok(objs.some((o) => o.id === 'obj_bank' && o.done));
});

test('observatory hours, closing-soon warnings, passport notes, and market customer orders work accurately', () => {
  assert.equal(calculatePaymentTotal(0, 'card').totalAmount, 0);
  assert.equal(calculatePaymentTotal(40, 'card').feeBaht, 1);
  assert.equal(calculatePaymentTotal(200, 'cash').feeBaht, 0);
  assert.equal(calculatePaymentTotal(200, 'scan').feeBaht, 0);

  // Observatory opens strictly at night (18:30 - 05:30)
  assert.equal(isObservatoryOpen(12 * 60).open, false);
  assert.equal(isObservatoryOpen(18 * 60).open, false);
  assert.equal(isObservatoryOpen(18 * 60 + 30).open, true);
  assert.equal(isObservatoryOpen(2 * 60).open, true);
  assert.equal(isObservatoryOpen(5 * 60 + 45).open, false);

  // Closing soon warnings within 45 min
  const mmClosing = getClosingSoonWarnings('morning_market', 8 * 60, 'clear');
  assert.ok(mmClosing.length >= 1 && mmClosing[0].includes('ใกล้ปิด'));
  assert.equal(getClosingSoonWarnings('morning_market', 5 * 60, 'clear').length, 0);

  const nmClosing = getClosingSoonWarnings('night_market', 21 * 60, 'clear');
  assert.ok(nmClosing.length >= 1);

  const obsClosing = getClosingSoonWarnings('oldtown', 5 * 60, 'clear');
  assert.ok(obsClosing.some((w) => w.includes('หอดูดาว')));

  // Passport notes
  assert.ok(getPassportRequirementNote('mountain')?.includes('พาสปอร์ต'));
  assert.ok(getPassportRequirementNote('oldtown')?.includes('๒๔ ชม.'));
  assert.equal(getPassportRequirementNote('village'), null);

  // Morning market customer order generator
  assert.equal(createMarketCustomerOrder([], 1), null);
  const order = createMarketCustomerOrder(['food_nam_prik_num', 'food_sai_ua'], 2);
  assert.ok(order && ['food_nam_prik_num', 'food_sai_ua'].includes(order.itemId));
  assert.ok(order!.customerNameTh.length > 0 && order!.tipBaht >= 0);
});

test('v10 systems: shared room constant, 4 convenience zones, flower pick/trade, career quest binding, Thai NLP fortune, and full reset', () => {
  assert.equal(DEFAULT_SHARED_ROOM, 'wiangnuea-main');
  assert.equal(CONVENIENCE_ZONES.length, 4);
  for (const zone of CONVENIENCE_ZONES) {
    assert.ok(zone.itemIds.length >= 2);
    for (const id of zone.itemIds) {
      assert.ok(CATALOG_BY_ID[id], `Missing catalog item in convenience zone ${zone.id}: ${id}`);
    }
  }

  const prog = createInitialProgress('china', 'อาหมิง');
  const firstFlower = FLOWER_CATALOG[0];
  const picked = pickFlower(prog, firstFlower.id);
  assert.equal(picked.ok, true);
  assert.equal(picked.next.heldVisual, 'flowers');
  const traded = tradeFlowersForReward(picked.next);
  assert.equal(traded.ok, true);
  assert.ok(traded.next.baht > picked.next.baht);

  const bound = applyCreatorProfile(prog, { activeCareerId: 'weaver_master', lockCareer: true });
  assert.equal(bound.checkinCareerId, 'weaver_master');
  const careerQuestResult = getActiveCareerQuests(bound);
  assert.ok(careerQuestResult.careerQuests.length >= 1);

  const loveFortune = analyzeFortuneQuestion('ความรักช่วงนี้จะสมหวังกับคนที่แอบชอบไหม');
  assert.equal(loveFortune.categoryId, 'love');
  assert.ok(loveFortune.energyPercent >= 35 && loveFortune.energyPercent <= 99);
  assert.ok(loveFortune.mainPredictionTh.length > 10 && loveFortune.actionAdviceTh.length > 10);

  const workFortune = analyzeFortuneQuestion('การงานและเงินเดือนใหม่จะดีขึ้นไหม');
  assert.equal(workFortune.categoryId, 'work_money');
  const studyFortune = analyzeFortuneQuestion('สอบปลายภาคและโปรเจกต์จะผ่านไหม');
  assert.equal(studyFortune.categoryId, 'study');

  const dirty = {
    ...picked.next,
    foundHomestayItems: [HOMESTAY_LOST_ITEMS[0].id],
    mysteryCluesFound: [MYSTERY_MOUNTAIN_CLUES[0].id],
    paymentHistory: [
      {
        id: 'p1',
        labelTh: 'test',
        method: 'card' as const,
        baseAmount: 100,
        feeBaht: 3,
        totalAmount: 103,
        ts: Date.now(),
      },
    ],
  };
  const reset = createNewLifeProgress(dirty, false);
  assert.equal(Object.keys(reset.pickedFlowers ?? {}).length, 0);
  assert.equal((reset.foundHomestayItems ?? []).length, 0);
  assert.equal((reset.mysteryCluesFound ?? []).length, 0);
  assert.equal((reset.paymentHistory ?? []).length, 0);
});
