import * as THREE from 'three';
import { OriginId, StallDef, StallMerchandiseKind, ZoneId } from '../game/types';
import { HOMESTAY_LOST_ITEMS, MYSTERY_MOUNTAIN_CLUES, NPCS, ORIGINS, STALLS, TRAIN_STATIONS, ZONES } from '../game/worldData';
import { attachWarriorArmor, buildChubbyCharacter, buildPetDog, ChubbyRig, disposeObject3D, DogRig } from './characterBuilder';
import {
  buildBikeBoatRentalShop,
  buildCommunityWeavingHouse,
  buildEnterableLannaTemple,
  buildEnterableShophouse,
  buildFloatingHouse,
  buildFlowerGardenGazebo,
  buildGrandHomestayCafe,
  buildLannaBankBuilding,
  buildLargeSouvenirShop,
  buildLiveSingerStage,
  buildLongWoodenDiningTable,
  buildLowKhantokeChillTable,
  buildLuxuryMallBuilding,
  buildMooPingShowcaseStall,
  buildMultiplayerClaimHouse,
  buildObservatoryBuilding,
  buildPublicRestroom,
  buildRailwayTrackSegment,
  buildRideableBicycleMesh,
  buildSiaChaiHouse,
  buildStarFairBooth,
  buildTeakKitchenHouse,
  buildTrainStation,
  buildWalkInConvenienceStore,
  createThaiSignTexture as createInteriorSignTexture,
} from './interiorBuildings';
import { ProceduralTextureSet } from './textures';
import {
  buildButterflySwarm,
  buildDealershipShowroom,
  buildDriftingPetals,
  buildLostCameraProp,
  ButterflyInstance,
} from './vehicleBuilder';

export interface InteractableTarget {
  id: string;
  labelTh: string;
  subLabelTh?: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  kind:
    | 'npc'
    | 'stall'
    | 'house_bed'
    | 'house_door'
    | 'house_kitchen_food'
    | 'trophy_shelf'
    | 'workstation_cook'
    | 'workstation_khantoke'
    | 'workstation_weave'
    | 'workstation_rhythm'
    | 'workstation_temple_fair'
    | 'workstation_safe'
    | 'workstation_herb'
    | 'workstation_radio'
    | 'workstation_warrior'
    | 'workstation_singer'
    | 'shrine_waterfall'
    | 'hotspring'
    | 'house_bath'
    | 'harvest_crop'
    | 'dealership'
    | 'convenience_shelf'
    | 'convenience_checkout'
    | 'claim_house'
    | 'claim_stall'
    | 'photo_spot'
    | 'cave_herb_collect'
    | 'lost_camera'
    | 'temple_prayer'
    | 'siamsie'
    | 'train_station'
    | 'public_restroom'
    | 'sia_chai_door'
    | 'bike_rental'
    | 'observatory'
    | 'guest_bike'
    | 'ride_bicycle'
    | 'sit_seat'
    | 'tea_house'
    | 'camera_shop'
    | 'silver_shop'
    | 'library_books'
    | 'bank'
    | 'ride_ferris'
    | 'ride_carousel'
    | 'pick_flower'
    | 'homestay_lost_item'
    | 'mystery_clue';
  refId?: string;
  mesh?: THREE.Object3D;
}

export interface BuiltZoneWorld {
  root: THREE.Group;
  groundHeightAt: (x: number, z: number) => number;
  isWaterAt: (x: number, z: number) => boolean;
  interactables: InteractableTarget[];
  colliders: Array<{ x: number; z: number; rx: number; rz: number }>;
  indoorRoofBounds: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }>;
  npcRigs: Array<{ id: string; rig: ChubbyRig; baseX: number; baseZ: number }>;
  animatedProps: {
    waterfalls: THREE.Mesh[];
    waterSurfaces: THREE.Mesh[];
    lanterns: Array<{ mesh: THREE.Object3D; baseY: number; speed: number; phase: number }>;
    tungs: Array<{ mesh: THREE.Object3D; phase: number }>;
    grassMesh?: THREE.InstancedMesh;
    carousel?: THREE.Group;
    ferrisWheel?: THREE.Group;
    ghost?: THREE.Group;
    elephants: THREE.Group[];
    steamParticles: THREE.Points | null;
    smokePuffs?: THREE.Mesh[];
    floatingHouses?: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }>;
    swimmingFish?: Array<{ mesh: THREE.Object3D; cx: number; cz: number; baseY: number; radius: number; speed: number; phase: number }>;
    fireflies?: THREE.Points;
    emberPoints?: THREE.Points;
    petals?: THREE.Points;
    butterflies: ButterflyInstance[];
    roamingDogs: Array<{ rig: DogRig; baseX: number; baseZ: number; phase: number }>;
    roamingVillagers: Array<{
      rig: ChubbyRig;
      x0: number;
      z0: number;
      x1: number;
      z1: number;
      homeX: number;
      homeZ: number;
      speed: number;
      phase: number;
    }>;
    houseDoors?: { left: THREE.Group; right: THREE.Group; isOpen: boolean };
    lostCameraMesh?: THREE.Group;
    caveHerbMesh?: THREE.Group;
    claimableHouses: Array<{ houseId: string; group: THREE.Group; floors: 1 | 2 }>;
    barricadeGroup?: THREE.Group;
    terrainMat?: THREE.MeshStandardMaterial;
    houseLights: THREE.PointLight[];
    marketTrain?: { group: THREE.Group; warningLights: THREE.Mesh[]; z: number; speed: number };
    homestayLostMeshes?: Record<string, THREE.Group>;
    mysteryClueMeshes?: Record<string, THREE.Group>;
  };
  mpClaimPlots: Array<{ houseId: string; floors: 1 | 2; x: number; z: number; rotY: number; baseY: number }>;
  dispose: () => void;
}

function makeHouseFloorY(baseY: number, x: number, z: number, housePos: [number, number], houseRotY: number): number | null {
  const dx = x - housePos[0];
  const dz = z - housePos[1];
  const cos = Math.cos(-houseRotY);
  const sin = Math.sin(-houseRotY);
  const lx = dx * cos - dz * sin;
  const lz = dx * sin + dz * cos;

  // Spacious single-story house footprint (lx in [-4.5, 4.5], lz in [-4, 4]) — flat ground floor, no stairs!
  if (Math.abs(lx) <= 4.3 && Math.abs(lz) <= 3.8) {
    return baseY + 0.35;
  }
  return null;
}

export function buildLannaTwoStoryHouse(
  origin: OriginId,
  placedTrophies: string[],
  textures: ProceduralTextureSet,
  houseLights: THREE.PointLight[],
): THREE.Group {
  const house = new THREE.Group();
  const originCfg = ORIGINS.find((o) => o.id === origin) ?? ORIGINS[0];
  const accentCol = new THREE.Color(originCfg.accentColor);

  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const plasterMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xffffff, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.68 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.72 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentCol, roughness: 0.55 });

  // Single-Story Spacious Lanna Teak House (10.6m x 9.0m, no stairs!)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.35, 8.6), plasterMat);
  plinth.position.y = 0.175;
  plinth.receiveShadow = true;
  house.add(plinth);

  // Teak pillars (corners & wide porch doorway)
  const pillarGeo = new THREE.CylinderGeometry(0.18, 0.2, 3.8, 10);
  const pillarCoords: Array<[number, number]> = [
    [-5.0, -4.0],
    [5.0, -4.0],
    [-5.0, 4.0],
    [5.0, 4.0],
    [-1.6, 4.0],
    [1.6, 4.0],
  ];
  pillarCoords.forEach(([px, pz]) => {
    const p = new THREE.Mesh(pillarGeo, teakMat);
    p.position.set(px, 2.05, pz);
    p.castShadow = true;
    house.add(p);
  });

  // Single-story walls with wide open central doorway ([-1.55, 1.55])
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.2, 3.4, 0.25), plasterMat);
  backWall.position.set(0, 2.05, -4.0);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.4, 8.0), plasterMat);
  leftWall.position.set(-5.0, 2.05, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.4, 8.0), plasterMat);
  rightWall.position.set(5.0, 2.05, 0);

  const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.4, 0.25), teakMat);
  frontLeft.position.set(-3.35, 2.05, 4.0);
  const frontRight = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.4, 0.25), teakMat);
  frontRight.position.set(3.35, 2.05, 4.0);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.72, 0.3), goldMat);
  lintel.position.set(0, 3.38, 4.0);
  house.add(backWall, leftWall, rightWall, frontLeft, frontRight, lintel);

  // Interactive Swinging Front Double Doors
  const doorPivotL = new THREE.Group();
  doorPivotL.name = 'doorPivotLeft';
  doorPivotL.position.set(-1.55, 1.68, 4.0);
  const doorLeafL = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.6, 0.12), teakMat);
  doorLeafL.position.set(0.725, 0, 0);
  const knobL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), goldMat);
  knobL.position.set(1.3, 0, 0.08);
  doorPivotL.add(doorLeafL, knobL);
  doorPivotL.rotation.y = -Math.PI * 0.44;

  const doorPivotR = new THREE.Group();
  doorPivotR.name = 'doorPivotRight';
  doorPivotR.position.set(1.55, 1.68, 4.0);
  const doorLeafR = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.6, 0.12), teakMat);
  doorLeafR.position.set(-0.725, 0, 0);
  const knobR = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), goldMat);
  knobR.position.set(-1.3, 0, 0.08);
  doorPivotR.add(doorLeafR, knobR);
  doorPivotR.rotation.y = Math.PI * 0.44;
  house.add(doorPivotL, doorPivotR);

  // Curtains & Wall Art
  const curtainMat = new THREE.MeshStandardMaterial({ color: originCfg.accentColor, roughness: 0.72 });
  [-3.8, -2.9, 2.9, 3.8].forEach((cx) => {
    const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.85, 8), curtainMat);
    curtain.position.set(cx, 2.05, 3.75);
    house.add(curtain);
  });
  const wallArt = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.15, 0.08), accentMat);
  wallArt.position.set(-1.5, 2.2, -3.82);
  const artFrame = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.3, 0.04), goldMat);
  artFrame.position.set(-1.5, 2.2, -3.85);
  house.add(wallArt, artFrame);

  // Living Room Rug & Khantoke Table (Center)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 2.6), accentMat);
  rug.position.set(0, 0.37, 0.8);
  const khantokeTable = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.56, 0.42, 14), teakMat);
  khantokeTable.position.set(0, 0.58, 0.8);
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), goldMat);
  teapot.position.set(0, 0.88, 0.8);
  const cushionMat = new THREE.MeshStandardMaterial({ color: origin === 'singapore' ? 0x0d9488 : 0xb91c1c, roughness: 0.78 });
  [-1.05, 1.05].forEach((cx) => {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.66), cushionMat);
    cushion.position.set(cx, 0.43, 0.8);
    house.add(cushion);
  });
  house.add(rug, khantokeTable, teapot);

  // Ground-Floor Cozy Bed (Back-Left: easy to walk straight to & sleep!)
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 2.7), teakMat);
  bedFrame.position.set(-3.1, 0.58, -1.9);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.22, 2.5), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 }));
  mattress.position.set(-3.1, 0.9, -1.9);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.16, 1.5), accentMat);
  blanket.position.set(-3.1, 0.99, -1.45);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.18, 0.5), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }));
  pillow.position.set(-3.1, 1.05, -2.8);
  const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.85, 0.62), teakMat);
  wardrobe.position.set(-1.3, 1.28, -3.45);
  house.add(bedFrame, mattress, blanket, pillow, wardrobe);

  // Trophy Display Shelf (Left wall foreground)
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.0, 2.4), teakMat);
  shelf.position.set(-4.55, 1.35, 1.1);
  house.add(shelf);
  const shelfColors = [0xfbbf24, 0x38bdf8, 0xf43f5e, 0xa855f7, 0x22c55e, 0xf97316, 0xec4899, 0xeab308];
  placedTrophies.slice(0, 8).forEach((_tid, idx) => {
    const row = Math.floor(idx / 4);
    const col = idx % 4;
    const trophy = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.13, 0.32, 10),
      new THREE.MeshStandardMaterial({ color: shelfColors[idx % shelfColors.length], metalness: 0.75, roughness: 0.2 }),
    );
    trophy.position.set(-4.48, 1.05 + row * 0.68, 0.3 + col * 0.52);
    house.add(trophy);
  });

  // Ground-Floor Kitchen Nook (Back-Center)
  const kCounter = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.88, 0.95), teakMat);
  kCounter.position.set(0.65, 0.79, -2.95);
  const stove = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.34, 10), new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.9 }));
  stove.position.set(0.05, 1.4, -2.9);
  const curryPot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.26, 12), goldMat);
  curryPot.position.set(0.05, 1.66, -2.9);
  const mortarHouse = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 10), new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.85 }));
  mortarHouse.position.set(0.85, 1.36, -2.9);
  const kratibHouse = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.24, 10), new THREE.MeshStandardMaterial({ color: 0xd9a760, roughness: 0.8 }));
  kratibHouse.position.set(1.42, 1.35, -2.9);
  house.add(kCounter, stove, curryPot, mortarHouse, kratibHouse);

  // Ground-Floor Spa Bathroom Nook (Back-Right)
  const bambooMat = new THREE.MeshStandardMaterial({ map: textures.bambooWeave, color: 0xffffff, roughness: 0.8 });
  const bathScreen = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 2.4), bambooMat);
  bathScreen.position.set(2.15, 1.35, -2.3);
  const tubOuter = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.68, 1.25), teakMat);
  tubOuter.position.set(3.55, 0.69, -2.8);
  const tubWater = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.08, 1.0),
    new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x0f766e, emissiveIntensity: 0.3, roughness: 0.15 }),
  );
  tubWater.position.set(3.55, 1.03, -2.8);
  house.add(bathScreen, tubOuter, tubWater);

  // Single-Story Graceful Lanna Gabled Roof + Galae
  const roofLower = new THREE.Mesh(new THREE.ConeGeometry(8.1, 2.2, 4), roofMat);
  roofLower.rotation.y = Math.PI / 4;
  roofLower.position.set(0, 4.85, 0);
  roofLower.castShadow = true;
  const roofUpper = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.6, 4), roofMat);
  roofUpper.rotation.y = Math.PI / 4;
  roofUpper.position.set(0, 6.05, 0);
  const galaeL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.2, 0.18), goldMat);
  galaeL.position.set(-0.32, 6.95, 0);
  galaeL.rotation.z = 0.38;
  const galaeR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.2, 0.18), goldMat);
  galaeR.position.set(0.32, 6.95, 0);
  galaeR.rotation.z = -0.38;
  house.add(roofLower, roofUpper, galaeL, galaeR);

  // Porch Thai Signboard
  const houseSignTex = createThaiSignTexture('เรือนไม้สักล้านนา (ชั้นเดียว)', 'ห้องนอน · ครัว · ห้องน้ำ · ชั้นรางวัล', '#d97706');
  const houseSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.85, 0.12),
    [teakMat, teakMat, teakMat, teakMat, new THREE.MeshBasicMaterial({ map: houseSignTex }), new THREE.MeshBasicMaterial({ map: houseSignTex })],
  );
  houseSign.position.set(0, 3.85, 4.22);
  house.add(houseSign);

  [-2.0, 2.0].forEach((lx) => {
    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.18, 0.45, 10),
      new THREE.MeshStandardMaterial({ map: textures.lanternGlow, emissive: origin === 'china' ? 0xef4444 : 0xf59e0b, emissiveIntensity: 1.1 }),
    );
    lantern.position.set(lx, 2.8, 4.35);
    house.add(lantern);
  });

  const warmLight = new THREE.PointLight(0xffb74d, 1.8, 18);
  warmLight.position.set(0, 2.8, 0.8);
  house.add(warmLight);
  houseLights.push(warmLight);

  return house;
}

function buildZoneLocalPavilion(zoneId: ZoneId, textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const plasterMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xffffff, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: zoneId === 'oldtown' ? 0x0369a1 : 0x7c2d12, roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.7 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.45, 5.8), plasterMat);
  plinth.position.y = 0.225;
  g.add(plinth);
  [
    [-3.0, -2.5],
    [3.0, -2.5],
    [-3.0, 2.5],
    [3.0, 2.5],
  ].forEach(([px, pz]) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.6, 10), teakMat);
    pillar.position.set(px, 2.0, pz);
    g.add(pillar);
  });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.2, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 4.9;
  const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.52, 1.1), teakMat);
  bench.position.set(0, 0.7, -0.6);
  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.18, 0.46, 10),
    new THREE.MeshStandardMaterial({ map: textures.lanternGlow, emissive: 0xf59e0b, emissiveIntensity: 1.25 }),
  );
  lantern.position.set(0, 3.2, 2.3);
  const titleMap: Record<ZoneId, [string, string]> = {
    village: ['เรือนพักล้านนา', 'พักผ่อนสบาย'],
    waterfall: ['ศาลาพักริมน้ำตก', 'จุดตรวจภัยและพักเหนื่อย'],
    mountain: ['ศาลาดอยชมหมอก', 'จุดพักนักเดินทางยอดดอย'],
    oldtown: ['สโมสรสมาคมอาชีพ', 'ตึกแถวเก่าต้อนรับนักเดินทาง'],
    morning_market: ['ศาลาพักใจกาดเช้า', 'นั่งชิมกาแฟและอาหารเช้า'],
    night_market: ['ซุ้มรับรองถนนคนเดิน', 'จุดพักชมโคมยี่เป็ง'],
    homestay: ['เคบินไม้สักโฮมสเตย์', 'อบอุ่นกลางหุบเขา'],
    flower_garden: ['ศาลาสวนดอกไม้', 'จุดพักชมสวนไม้ดอกเวียงเหนือ'],
  };
  const [sTitle, sSub] = titleMap[zoneId];
  const signTex = createThaiSignTexture(sTitle, sSub, '#f59e0b');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.75, 0.1),
    [goldMat, goldMat, goldMat, goldMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 3.7, 2.7);
  g.add(roof, bench, lantern, sign);
  return g;
}

function buildCoconutPalm(scale = 1, lean = 0.22): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b6239, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.68, side: THREE.DoubleSide });
  const coconutMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.65 });

  // Slightly curved segmented trunk
  const segments = 5;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < segments; i++) {
    const segH = 1.15 * scale;
    const rTop = (0.16 - i * 0.016) * scale;
    const rBot = (0.21 - i * 0.018) * scale;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH, 7), trunkMat);
    const tilt = lean * (i / segments + 0.25);
    seg.position.set(cx + Math.sin(tilt) * segH * 0.5, cy + segH * 0.5, 0);
    seg.rotation.z = -tilt;
    g.add(seg);
    cx += Math.sin(tilt) * segH * 0.92;
    cy += Math.cos(tilt) * segH * 0.92;
  }

  // Crown group (sways gently)
  const crown = new THREE.Group();
  crown.position.set(cx, cy, 0);
  for (let c = 0; c < 3; c++) {
    const ang = (c / 3) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.14 * scale, 7, 7), coconutMat);
    nut.position.set(Math.cos(ang) * 0.16 * scale, -0.14 * scale, Math.sin(ang) * 0.16 * scale);
    crown.add(nut);
  }
  const frondCount = 7;
  for (let f = 0; f < frondCount; f++) {
    const ang = (f / frondCount) * Math.PI * 2;
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = ang;
    const frond = new THREE.Mesh(new THREE.BoxGeometry(0.42 * scale, 0.05 * scale, 2.35 * scale), leafMat);
    frond.position.set(0, -0.12 * scale, 1.18 * scale);
    frond.rotation.x = 0.34;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.24 * scale, 0.95 * scale, 4), leafMat);
    tip.rotation.x = Math.PI * 0.68;
    tip.scale.set(1.2, 1, 0.2);
    tip.position.set(0, -0.68 * scale, 2.45 * scale);
    frondPivot.add(frond, tip);
    crown.add(frondPivot);
  }
  g.add(crown);
  return g;
}

function buildLimestoneKarst(height: number, radius: number, _textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x8f8b7e,
    roughness: 0.94,
    metalness: 0.04,
  });
  const warmFaceMat = new THREE.MeshStandardMaterial({
    color: 0xa69f8f,
    roughness: 0.92,
  });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.88 });
  const main = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.68, radius * 1.15, height, 8), stoneMat);
  main.position.y = height * 0.5;
  const shoulder = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.88, height * 0.48, 7), warmFaceMat);
  shoulder.position.set(radius * 0.48, height * 0.24, radius * 0.25);
  const cap = new THREE.Mesh(new THREE.DodecahedronGeometry(radius * 0.86, 0), mossMat);
  cap.scale.set(1.15, 0.42, 1.05);
  cap.position.y = height * 0.96;
  const bushSide = new THREE.Mesh(new THREE.DodecahedronGeometry(radius * 0.52, 0), mossMat);
  bushSide.scale.set(1.1, 0.46, 0.9);
  bushSide.position.set(radius * 0.48, height * 0.48, radius * 0.25);
  g.add(main, shoulder, cap, bushSide);
  return g;
}

function buildMangroveTree(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 });
  // Arched prop roots rising out of coastal water
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * scale, 0.08 * scale, 1.7 * scale, 6), barkMat);
    root.position.set(Math.cos(ang) * 0.55 * scale, 0.6 * scale, Math.sin(ang) * 0.55 * scale);
    root.rotation.z = -Math.cos(ang) * 0.55;
    root.rotation.x = Math.sin(ang) * 0.55;
    g.add(root);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.24 * scale, 1.8 * scale, 7), barkMat);
  stem.position.y = 1.9 * scale;
  const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(1.35 * scale, 1), leafMat);
  canopy.scale.set(1.2, 0.78, 1.15);
  canopy.position.y = 3.1 * scale;
  g.add(stem, canopy);
  return g;
}

function buildRubberOrFruitTree(isDurian: boolean, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: isDurian ? 0x6b4423 : 0x78716c, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: isDurian ? 0x166534 : 0x4d7c0f, roughness: 0.8 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.22 * scale, 2.8 * scale, 7), barkMat);
  trunk.position.y = 1.4 * scale;
  const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25 * scale, 0), leafMat);
  crown.scale.set(1.05, 0.95, 1.05);
  crown.position.y = 3.1 * scale;
  g.add(trunk, crown);
  if (isDurian) {
    // Hanging green durians
    const durianMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.85 });
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2;
      const d = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 * scale, 0), durianMat);
      d.position.set(Math.cos(ang) * 0.55 * scale, 2.25 * scale, Math.sin(ang) * 0.55 * scale);
      g.add(d);
    }
  } else {
    // Rubber tree latex cup attached to trunk
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * scale, 0.08 * scale, 0.14 * scale, 6), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    cup.position.set(0.22 * scale, 1.0 * scale, 0);
    g.add(cup);
  }
  return g;
}

function buildCompositeTree(trunkMat: THREE.Material, leafColor: number, scale = 1, blossomColor?: number): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.36 * scale, 2.6 * scale, 8), trunkMat);
  trunk.position.y = 1.3 * scale;
  trunk.castShadow = true;
  g.add(trunk);

  const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.8 });
  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45 * scale, 1), leafMat);
  c1.position.set(0, 3.0 * scale, 0);
  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 * scale, 1), leafMat);
  c2.position.set(0.75 * scale, 2.55 * scale, 0.4 * scale);
  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.0 * scale, 1), leafMat);
  c3.position.set(-0.7 * scale, 2.6 * scale, -0.3 * scale);
  g.add(c1, c2, c3);

  if (blossomColor) {
    const bMat = new THREE.MeshStandardMaterial({ color: blossomColor, roughness: 0.65 });
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.45 * scale, 8, 8), bMat);
      b.position.set(Math.cos(i * 1.6) * 0.9 * scale, (2.7 + (i % 2) * 0.5) * scale, Math.sin(i * 1.6) * 0.9 * scale);
      g.add(b);
    }
  }
  return g;
}

function buildYantBanner(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c341b, roughness: 0.85 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.72, roughness: 0.25 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 3.6, 8), woodMat);
  pole.position.y = 1.8;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 6), goldMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0.55, 3.48, 0);
  const cloth = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.5, 0.03),
    new THREE.MeshStandardMaterial({ map: textures.yantBanner, roughness: 0.75 }),
  );
  cloth.position.set(0.58, 2.65, 0);
  const saiSin = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.02, 6, 14, Math.PI), new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.9 }));
  saiSin.rotation.z = Math.PI;
  saiSin.position.set(0.58, 3.45, 0);
  g.add(pole, bar, cloth, saiSin);
  return g;
}

function buildSacredBodhiTree(trunkMat: THREE.Material, textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 3.8, 10), trunkMat);
  trunk.position.y = 1.9;
  g.add(trunk);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 });
  [
    [0, 4.6, 0, 2.2],
    [-1.4, 3.9, 0.8, 1.5],
    [1.4, 4.0, -0.7, 1.6],
    [0.2, 3.7, 1.3, 1.4],
  ].forEach(([cx, cy, cz, r]) => {
    const c = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), canopyMat);
    c.position.set(cx, cy, cz);
    g.add(c);
  });
  // 7-colored sacred cloth wrap around ancient trunk (ผ้าเจ็ดสีพันต้นไม้ใหญ่) + braided Sai Sin
  const sevenColors = [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x3b82f6, 0x6366f1, 0xa855f7];
  sevenColors.forEach((colHex, idx) => {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.68 + (idx % 2) * 0.04, 0.06, 6, 16),
      new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.65 }),
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = 1.15 + idx * 0.14;
    g.add(band);
  });
  const saiSin = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.025, 6, 16), new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.9 }));
  saiSin.rotation.x = Math.PI / 2;
  saiSin.position.y = 2.22;
  // Beeswax candle & incense altar at root
  const altar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.7), new THREE.MeshStandardMaterial({ map: textures.teakWood, roughness: 0.75 }));
  altar.position.set(0, 0.22, 1.15);
  [-0.25, 0.25].forEach((cx) => {
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.7 }));
    candle.position.set(cx, 0.58, 1.15);
    g.add(candle);
  });
  g.add(saiSin, altar);
  return g;
}

function buildBananaCluster(): THREE.Group {
  const g = new THREE.Group();
  const stalkMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.8 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });
  for (let s = 0; s < 2; s++) {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 2.2 - s * 0.3, 8), stalkMat);
    stalk.position.set(s * 0.45, 1.0, s * 0.2);
    g.add(stalk);
    for (let l = 0; l < 5; l++) {
      const ang = (l / 5) * Math.PI * 2 + s;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 1.55), leafMat);
      leaf.position.set(s * 0.45 + Math.sin(ang) * 0.65, 2.0 - s * 0.25, s * 0.2 + Math.cos(ang) * 0.65);
      leaf.rotation.y = ang;
      leaf.rotation.x = 0.45;
      g.add(leaf);
    }
  }
  return g;
}

function buildBambooGrove(): THREE.Group {
  const g = new THREE.Group();
  const culmMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.68 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 });
  for (let i = 0; i < 6; i++) {
    const bx = Math.cos(i * 1.1) * 0.45;
    const bz = Math.sin(i * 1.1) * 0.45;
    const h = 4.2 + (i % 3) * 0.9;
    const culm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, h, 8), culmMat);
    culm.position.set(bx, h / 2, bz);
    culm.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.07;
    const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.48, 0), leafMat);
    tuft.position.set(bx, h + 0.15, bz);
    g.add(culm, tuft);
  }
  return g;
}

function buildLannaTemple(textures: ProceduralTextureSet): THREE.Group {
  const wat = new THREE.Group();
  const whitePlaster = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xfffbeb, roughness: 0.75 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.22 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55 });
  const nagaMat = new THREE.MeshStandardMaterial({ color: 0x059669, metalness: 0.45, roughness: 0.35 });

  // Tiered base
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(12, 1.0, 12), whitePlaster);
  base1.position.y = 0.5;
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.9, 9.5), goldMat);
  base2.position.y = 1.45;
  wat.add(base1, base2);

  // Vihara hall
  const hall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 8.2), whitePlaster);
  hall.position.y = 3.7;
  wat.add(hall);

  // Triple stacked Lanna roof
  [0, 1, 2].forEach((tier) => {
    const r = new THREE.Mesh(new THREE.ConeGeometry(6.4 - tier * 1.3, 2.2, 4), roofMat);
    r.rotation.y = Math.PI / 4;
    r.position.y = 6.2 + tier * 1.3;
    wat.add(r);
  });

  // Front Steps + Carved Naga Balustrades (ราวบันไดพญานาค) + Pair of Golden Singha Guardians (สิงห์คู่หน้าวัด)
  const steps = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 2.6), whitePlaster);
  steps.position.set(0, 0.45, 7.2);
  wat.add(steps);
  [-1.85, 1.85].forEach((nx) => {
    const railBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.7, 2.8), nagaMat);
    railBody.position.set(nx, 0.95, 7.2);
    railBody.rotation.x = 0.28;
    const nagaNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.15, 8), nagaMat);
    nagaNeck.position.set(nx, 1.1, 8.65);
    const nagaCrest = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.75, 5), goldMat);
    nagaCrest.position.set(nx, 1.85, 8.75);
    // Golden Singha Guardian Statue beside Naga tail
    const singhaBase = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.9), whitePlaster);
    singhaBase.position.set(nx * 1.75, 0.2, 8.4);
    const singhaBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.95, 10), goldMat);
    singhaBody.position.set(nx * 1.75, 0.85, 8.4);
    const singhaHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), goldMat);
    singhaHead.position.set(nx * 1.75, 1.48, 8.45);
    wat.add(railBody, nagaNeck, nagaCrest, singhaBase, singhaBody, singhaHead);
  });

  // Sacred Yant Banners + Beeswax Candles flanking entrance
  [-4.4, 4.4].forEach((yx) => {
    const yant = buildYantBanner(textures);
    yant.position.set(yx, 0, 5.8);
    if (yx > 0) yant.rotation.y = Math.PI;
    wat.add(yant);
  });

  // Golden Chedi spire
  const chediBase = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 2.6, 16), goldMat);
  chediBase.position.set(0, 3.1, -6.5);
  const chediBell = new THREE.Mesh(new THREE.ConeGeometry(1.7, 5.2, 16), goldMat);
  chediBell.position.set(0, 7.0, -6.5);
  const umbrella = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), goldMat);
  umbrella.position.set(0, 9.8, -6.5);
  wat.add(chediBase, chediBell, umbrella);

  return wat;
}

function createThaiSignTexture(titleTh: string, subTh: string, accentHex: string, isConvenience = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;

  // Background wood or bright convenience marquee
  ctx.fillStyle = isConvenience ? '#064e3b' : '#2a150b';
  ctx.fillRect(0, 0, 512, 160);

  // Decorative top & bottom strips
  ctx.fillStyle = isConvenience ? '#10b981' : accentHex;
  ctx.fillRect(0, 0, 512, 14);
  ctx.fillRect(0, 146, 512, 14);

  // Gold inner frame
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 18, 492, 124);

  // Thai shop title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 34px "Noto Sans Thai", "Sarabun", sans-serif';
  ctx.fillText(titleTh, 256, 62, 460);

  // Owner / tag subtitle
  ctx.fillStyle = isConvenience ? '#a7f3d0' : '#fed7aa';
  ctx.font = 'bold 23px "Noto Sans Thai", "Sarabun", sans-serif';
  ctx.fillText(subTh, 256, 112, 460);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function addDisplayedStallGoods(stall: THREE.Group, kind: StallMerchandiseKind) {
  const ceramic = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.28 });
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0xd9a760, roughness: 0.82 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.25 });

  if (kind === 'convenience') {
    // 2-tier mini convenience rack + drink bottles + snack boxes + instant noodle cups
    const rack = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.32, 0.42), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
    rack.position.set(0, 1.11, -0.25);
    stall.add(rack);
    const colors = [0xef4444, 0x38bdf8, 0x22c55e, 0xf97316, 0xa855f7, 0xeab308];
    for (let i = 0; i < 6; i++) {
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.34, 10),
        new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.25 }),
      );
      bottle.position.set(-1.15 + i * 0.45, 1.44, -0.25);
      const snack = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.26, 0.16),
        new THREE.MeshStandardMaterial({ color: colors[(i + 2) % colors.length], roughness: 0.5 }),
      );
      snack.position.set(-1.15 + i * 0.45, 1.1, 0.28);
      stall.add(bottle, snack);
    }
    return;
  }

  if (kind === 'amulet') {
    // Incense pots, jasmine garlands, and glowing mini lantern
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.22, 12), goldMat);
    pot.position.set(-0.9, 1.06, 0.15);
    for (let s = -1; s <= 1; s++) {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.38, 6), new THREE.MeshStandardMaterial({ color: 0xb45309 }));
      stick.position.set(-0.9 + s * 0.05, 1.28, 0.15);
      stall.add(stick);
    }
    for (let m = 0; m < 3; m++) {
      const garland = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.055, 8, 14),
        new THREE.MeshStandardMaterial({ color: m === 1 ? 0xfacc15 : 0xfefce8, roughness: 0.5 }),
      );
      garland.rotation.x = Math.PI / 2;
      garland.position.set(-0.15 + m * 0.42, 1.01, 0.22);
      stall.add(garland);
    }
    const lan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.14, 0.38, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.1 }),
    );
    lan.position.set(1.1, 1.16, 0.1);
    stall.add(pot, lan);
    return;
  }

  if (kind === 'textile' || kind === 'souvenir') {
    const rollColors = [0xbe123c, 0x1d4ed8, 0xd97706, 0x059669, 0x7e22ce];
    for (let r = 0; r < 5; r++) {
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.58, 10),
        new THREE.MeshStandardMaterial({ color: rollColors[r], roughness: 0.72 }),
      );
      roll.rotation.z = Math.PI / 2;
      roll.position.set(-1.1 + r * 0.55, 1.09 + (r % 2) * 0.14, 0.15);
      stall.add(roll);
    }
    const cardFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.06), ceramic);
    cardFrame.position.set(1.15, 1.14, 0.18);
    cardFrame.rotation.x = -0.35;
    stall.add(cardFrame);
    return;
  }

  if (kind === 'herb' || kind === 'coffee') {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.34, 12), goldMat);
    pot.position.set(-1.05, 1.14, 0.14);
    stall.add(pot);
    for (let b = 0; b < 3; b++) {
      const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.18, 12), bambooMat);
      basket.position.set(-0.35 + b * 0.68, 1.04, 0.18);
      const mound = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 8, 8),
        new THREE.MeshStandardMaterial({ color: b === 0 ? 0xef4444 : b === 1 ? 0x16a34a : 0x78350f, roughness: 0.7 }),
      );
      mound.scale.y = 0.55;
      mound.position.set(-0.35 + b * 0.68, 1.14, 0.18);
      stall.add(basket, mound);
    }
    return;
  }

  // 'food' default: steaming curry bowls, clay mortar, sticky-rice kratib baskets, grilled skewers
  const bowl1 = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.16, 0.18, 12), ceramic);
  bowl1.position.set(-1.05, 1.04, 0.18);
  const broth1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 12), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.2 }));
  broth1.position.set(-1.05, 1.12, 0.18);

  const bowl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.16, 0.18, 12), ceramic);
  bowl2.position.set(-0.35, 1.04, 0.18);
  const broth2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 12), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.2 }));
  broth2.position.set(-0.35, 1.12, 0.18);

  const kratib = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.26, 12), bambooMat);
  kratib.position.set(0.35, 1.08, 0.18);

  const grillTray = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.07, 0.42), new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.7 }));
  grillTray.position.set(1.08, 0.99, 0.18);
  const saiUa = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 6, 12), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.5 }));
  saiUa.rotation.x = Math.PI / 2;
  saiUa.position.set(1.08, 1.05, 0.18);

  stall.add(bowl1, broth1, bowl2, broth2, kratib, grillTray, saiUa);
}

function buildStallMesh(
  nameColor: string,
  textures: ProceduralTextureSet,
  stallDef?: StallDef,
  customSignTitle?: string,
  customSignSub?: string,
): THREE.Group {
  const stall = new THREE.Group();
  const isConv = stallDef?.merchandiseKind === 'convenience';
  const wood = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.8 });
  const cloth = new THREE.MeshStandardMaterial({ color: nameColor, roughness: 0.65 });
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.95, 1.45), isConv ? new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.55 }) : wood);
  counter.position.y = 0.475;
  counter.castShadow = true;

  [-1.55, 1.55].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.95, 8), wood);
    post.position.set(px, 1.47, -0.5);
    stall.add(post);
  });

  const awning = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.14, 2.25), cloth);
  awning.position.set(0, 2.75, 0.15);
  awning.rotation.x = 0.18;

  if (isConv) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.08, 0.22), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    stripe.position.set(0, 2.6, 1.2);
    stall.add(stripe);
  }

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a }),
  );
  bulb.position.set(0, 2.52, 0.82);

  // Mounted Readable Thai Signboard above the stall
  const signTitle = stallDef?.signShortTh ?? customSignTitle ?? stallDef?.nameTh ?? 'ร้านค้าล้านนา';
  const signSub = stallDef
    ? isConv
      ? `เปิด ๒๔ ชม. • ${stallDef.ownerTh}`
      : `คนขาย: ${stallDef.ownerTh}`
    : (customSignSub ?? 'งานหัตถศิลป์ล้านนา');
  const signTex = createThaiSignTexture(signTitle, signSub, nameColor, isConv);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(3.35, 0.88, 0.12),
    [
      wood,
      wood,
      wood,
      wood,
      new THREE.MeshBasicMaterial({ map: signTex }),
      new THREE.MeshBasicMaterial({ map: signTex }),
    ],
  );
  signBoard.position.set(0, 3.32, 0.55);
  stall.add(signBoard);

  // Rich 3D displayed goods on the counter
  addDisplayedStallGoods(stall, stallDef?.merchandiseKind ?? 'food');

  stall.add(counter, awning, bulb);
  return stall;
}

function spawnZoneStallsAndMerchants(
  zoneId: ZoneId,
  root: THREE.Group,
  groundHeightAt: (x: number, z: number) => number,
  textures: ProceduralTextureSet,
  interactables: InteractableTarget[],
  npcRigs: Array<{ id: string; rig: ChubbyRig; baseX: number; baseZ: number }>,
  colliders: Array<{ x: number; z: number; rx: number; rz: number }>,
) {
  const zoneStalls = STALLS.filter(
    (s) => s.zone === zoneId && s.id !== 'vl_convenience' && s.id !== 'mt_souvenir_hall' && !s.id.startsWith('ot_mall_'),
  );
  zoneStalls.forEach((st, idx) => {
    const sy = groundHeightAt(st.offsetX, st.offsetZ);
    const mesh = buildStallMesh(st.colorHex, textures, st);
    mesh.position.set(st.offsetX, sy, st.offsetZ);

    // Orient stall neatly toward plaza center or road
    let rotY = 0;
    if (zoneId === 'morning_market' || zoneId === 'night_market' || zoneId === 'oldtown') {
      rotY = st.offsetX < 0 ? Math.PI / 2 : -Math.PI / 2;
    } else if (st.offsetX < -10) {
      rotY = Math.PI / 4;
    } else if (st.offsetX > 10) {
      rotY = -Math.PI / 4;
    }
    mesh.rotation.y = rotY;
    root.add(mesh);

    // Collider for counter footprint
    colliders.push({ x: st.offsetX, z: st.offsetZ, rx: 1.7, rz: 1.2 });

    // Spawn 3D Shopkeeper / Merchant standing behind the counter!
    const sinR = Math.sin(rotY);
    const cosR = Math.cos(rotY);
    const vendorX = st.offsetX - sinR * 1.15;
    const vendorZ = st.offsetZ - cosR * 1.15;
    const vendorY = groundHeightAt(vendorX, vendorZ);
    const isConv = st.merchandiseKind === 'convenience';
    const vendorRig = buildChubbyCharacter(
      {
        hairStyleId: idx % 2 === 0 ? 'hair_bun_lanna' : 'hair_bob_cute',
        hairColor: '#241914',
        topId: isConv ? 'top_barista_apron' : 'top_lanna_silk',
        topColor: isConv ? '#059669' : st.colorHex,
        bottomId: isConv ? 'bottom_jeans' : 'bottom_sinh_gold',
        bottomColor: isConv ? '#1e3a8a' : '#7c2d12',
        shoesAccId: 'acc_sandals_straw',
        shoesAccColor: '#78350f',
        skinTone: '#eec39a',
      },
      'none',
      textures.contactShadow,
    );
    vendorRig.root.position.set(vendorX, vendorY, vendorZ);
    vendorRig.root.rotation.y = rotY;
    root.add(vendorRig.root);
    npcRigs.push({ id: `vendor_${st.id}`, rig: vendorRig, baseX: vendorX, baseZ: vendorZ });

    // Customer interact point right in front of the stall counter
    const frontX = st.offsetX + sinR * 2.15;
    const frontZ = st.offsetZ + cosR * 2.15;
    interactables.push({
      id: `stall_${st.id}`,
      labelTh: st.nameTh,
      subLabelTh: `คนขาย: ${st.ownerTh} • คลิกซื้อของโชว์หน้าร้าน`,
      x: frontX,
      y: groundHeightAt(frontX, frontZ),
      z: frontZ,
      radius: 3.1,
      kind: 'stall',
      refId: st.id,
      mesh,
    });
  });
}

function addDenseFoliageAndWildflowers(
  root: THREE.Group,
  groundHeightAt: (x: number, z: number) => number,
  radius: number,
  grassCount: number,
  flowerCount: number,
  excludeFn: (x: number, z: number) => boolean,
): THREE.InstancedMesh {
  // Swaying Grass Blades
  const bladeGeo = new THREE.ConeGeometry(0.07, 0.48, 4);
  bladeGeo.translate(0, 0.24, 0);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.85 });
  const grassMesh = new THREE.InstancedMesh(bladeGeo, bladeMat, grassCount);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  let placed = 0;
  for (let i = 0; i < grassCount * 3 && placed < grassCount; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453 % 1) * radius * 2 - radius;
    const z = (Math.sin(i * 78.233) * 19341.123 % 1) * radius * 2 - radius;
    if (excludeFn(x, z)) continue;
    const y = groundHeightAt(x, z);
    dummy.position.set(x, y, z);
    dummy.rotation.y = (i * 0.7) % Math.PI;
    const s = 0.75 + ((i * 17) % 10) * 0.06;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    grassMesh.setMatrixAt(placed, dummy.matrix);
    col.setHSL(0.26 + ((i % 7) - 3) * 0.015, 0.65, 0.36 + (i % 4) * 0.04);
    grassMesh.setColorAt(placed, col);
    placed++;
  }
  grassMesh.count = placed;
  grassMesh.computeBoundingSphere();
  root.add(grassMesh);

  // Northern Wildflowers (กาสะลองขาว, เอื้องผึ้งทอง, ทองกวาวแสด, บัวตองเหลือง, นางพญาเสือโคร่งชมพู)
  const flowerGeo = new THREE.DodecahedronGeometry(0.16, 0);
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
  const flowerMesh = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  const palette = [0xfef9c3, 0xfbbf24, 0xf97316, 0xfacc15, 0xf472b6, 0x34d399];
  let fPlaced = 0;
  for (let i = 0; i < flowerCount * 3 && fPlaced < flowerCount; i++) {
    const x = (Math.cos(i * 23.17) * 29431.7 % 1) * radius * 2 - radius;
    const z = (Math.sin(i * 51.43) * 48123.3 % 1) * radius * 2 - radius;
    if (excludeFn(x, z)) continue;
    const y = groundHeightAt(x, z) + 0.14;
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(0.8 + (i % 4) * 0.2);
    dummy.updateMatrix();
    flowerMesh.setMatrixAt(fPlaced, dummy.matrix);
    col.setHex(palette[i % palette.length]);
    flowerMesh.setColorAt(fPlaced, col);
    fPlaced++;
  }
  flowerMesh.count = fPlaced;
  flowerMesh.computeBoundingSphere();
  root.add(flowerMesh);

  return grassMesh;
}

function addNaturalMountainPerimeter(root: THREE.Group, textures: ProceduralTextureSet, radius = 64) {
  const greenShades = [0x2d6a4f, 0x3a8750, 0x4ea15e, 0x62ab61];
  const peakMats = greenShades.map(
    (hex) => new THREE.MeshStandardMaterial({ map: textures.mountainRock, color: hex, roughness: 0.88 }),
  );
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  for (let i = 0; i < 26; i++) {
    const ang = (i / 26) * Math.PI * 2;
    const dist = radius + (i % 3) * 6;
    const h = 18 + (i % 5) * 4.5;
    const peak = new THREE.Mesh(new THREE.ConeGeometry(13 + (i % 4) * 3.5, h, 8), peakMats[i % peakMats.length]);
    peak.position.set(Math.cos(ang) * dist, h * 0.36, Math.sin(ang) * dist);
    peak.rotation.y = i * 0.5;
    root.add(peak);

    // Secondary lush shoulder hill
    if (i % 2 === 0) {
      const shoulder = new THREE.Mesh(
        new THREE.ConeGeometry(10, 12 + (i % 3) * 3, 7),
        peakMats[(i + 2) % peakMats.length],
      );
      shoulder.position.set(Math.cos(ang + 0.08) * (dist - 7), 4.5, Math.sin(ang + 0.08) * (dist - 7));
      root.add(shoulder);
    }

    const tree = buildCompositeTree(trunkMat, i % 2 === 0 ? 0x2d8a4e : 0x40a35c, 1.35);
    tree.position.set(Math.cos(ang + 0.1) * (radius - 10), 0, Math.sin(ang + 0.1) * (radius - 10));
    root.add(tree);
  }
}

function buildTungBanner(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 5.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 }),
  );
  pole.position.y = 2.6;
  const arm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }),
  );
  arm.rotation.z = Math.PI / 2;
  arm.position.set(0.35, 5.05, 0);
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 2.8, 0.04),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.65 }),
  );
  banner.position.set(0.62, 3.55, 0);
  const tail = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.65, 4),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.5 }),
  );
  tail.rotation.z = Math.PI;
  tail.position.set(0.62, 1.85, 0);
  g.add(pole, arm, banner, tail);
  return g;
}

function buildMossyBoulder(textures: ProceduralTextureSet, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.85 * scale, 1),
    new THREE.MeshStandardMaterial({ map: textures.mountainRock, color: 0x57534e, roughness: 0.55 }),
  );
  rock.scale.set(1.3, 0.78, 1.1);
  rock.position.y = 0.35 * scale;
  const moss = new THREE.Mesh(
    new THREE.SphereGeometry(0.65 * scale, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.82 }),
  );
  moss.scale.set(1.25, 0.32, 1.05);
  moss.position.set(0.1 * scale, 0.72 * scale, 0);
  g.add(rock, moss);
  return g;
}

function buildStreetLamp(textures: ProceduralTextureSet, withPointLight: boolean, houseLights: THREE.PointLight[]): THREE.Group {
  const g = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0x3f2414, roughness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.25 });
  const glowMat = new THREE.MeshStandardMaterial({
    map: textures.lanternGlow,
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.6,
  });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 4.1, 8), postMat);
  post.position.y = 2.05;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.1), postMat);
  arm.position.set(0.32, 3.95, 0);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.24, 4), goldMat);
  cap.rotation.y = Math.PI / 4;
  cap.position.set(0.6, 3.88, 0);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.42, 8), glowMat);
  lantern.position.set(0.6, 3.56, 0);
  g.add(post, arm, cap, lantern);

  if (withPointLight) {
    const pl = new THREE.PointLight(0xffb74d, 1.5, 22);
    pl.position.set(0.6, 3.4, 0);
    g.add(pl);
    houseLights.push(pl);
  }
  return g;
}

function buildConformedStreamMesh(
  width: number,
  length: number,
  centerX: number,
  centerZ: number,
  groundHeightAt: (x: number, z: number) => number,
  waterMat: THREE.Material,
  yOffset = 0.2,
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(width, length, 6, 40);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const wx = centerX + pos.getX(i);
    const wz = centerZ + pos.getZ(i);
    pos.setY(i, groundHeightAt(wx, wz) + yOffset);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, waterMat);
  mesh.position.set(centerX, 0, centerZ);
  return mesh;
}

function addSunbeamShafts(root: THREE.Group, positions: Array<[number, number, number]>) {
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.09,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  positions.forEach(([bx, by, bz]) => {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4.5, 16, 12, 1, true), beamMat);
    beam.position.set(bx, by, bz);
    beam.rotation.z = -0.22;
    root.add(beam);
  });
}

export function buildZoneWorld(
  zoneId: ZoneId,
  origin: OriginId,
  placedTrophies: string[],
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): BuiltZoneWorld {
  const root = new THREE.Group();
  const cfg = ZONES[zoneId];
  const interactables: InteractableTarget[] = [];
  const colliders: Array<{ x: number; z: number; rx: number; rz: number }> = [];
  const indoorRoofBounds: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }> = [];
  const npcRigs: Array<{ id: string; rig: ChubbyRig; baseX: number; baseZ: number }> = [];
  const waterfalls: THREE.Mesh[] = [];
  const waterSurfaces: THREE.Mesh[] = [];
  const lanterns: Array<{ mesh: THREE.Object3D; baseY: number; speed: number; phase: number }> = [];
  const tungs: Array<{ mesh: THREE.Object3D; phase: number }> = [];
  const elephants: THREE.Group[] = [];
  const houseLights: THREE.PointLight[] = [];
  const claimableHouses: Array<{ houseId: string; group: THREE.Group; floors: 1 | 2 }> = [];
  const mpClaimPlots: Array<{ houseId: string; floors: 1 | 2; x: number; z: number; rotY: number; baseY: number }> = [];
  const roamingDogs: Array<{ rig: DogRig; baseX: number; baseZ: number; phase: number }> = [];
  const roamingVillagers: Array<{
    rig: ChubbyRig;
    x0: number;
    z0: number;
    x1: number;
    z1: number;
    homeX: number;
    homeZ: number;
    speed: number;
    phase: number;
  }> = [];
  let butterflies: ButterflyInstance[] = [];
  let petals: THREE.Points | undefined;
  let houseDoors: { left: THREE.Group; right: THREE.Group; isOpen: boolean } | undefined;
  let lostCameraMesh: THREE.Group | undefined;
  let caveHerbMesh: THREE.Group | undefined;
  let marketTrain: { group: THREE.Group; warningLights: THREE.Mesh[]; z: number; speed: number } | undefined;
  const homestayLostMeshes: Record<string, THREE.Group> = {};
  const mysteryClueMeshes: Record<string, THREE.Group> = {};
  let carousel: THREE.Group | undefined;
  let ferrisWheel: THREE.Group | undefined;
  let ghost: THREE.Group | undefined;
  const smokePuffs: THREE.Mesh[] = [];
  const floatingHouses: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }> = [];
  const swimmingFish: Array<{ mesh: THREE.Object3D; cx: number; cz: number; baseY: number; radius: number; speed: number; phase: number }> = [];
  let steamParticles: THREE.Points | null = null;

  const groundHeightAt = (x: number, z: number): number => {
    if (zoneId === 'waterfall') {
      // Gentle uphill hike rising toward the falls + trail ridges/forks + rocky stream depression
      const uphill = THREE.MathUtils.clamp((26 - z) * 0.085, 0, 4.4);
      const sideHills = Math.pow(Math.max(0, Math.abs(x) - 16) * 0.16, 1.45);
      const rearCliff = z < -19 ? (-19 - z) * 0.35 : 0;
      const streamDip = Math.abs(x) < 4.0 && z > -20 && z < 38 ? -0.44 : 0;
      return uphill + sideHills + rearCliff + streamDip + Math.sin(x * 0.14) * Math.cos(z * 0.14) * 0.25;
    }
    if (zoneId === 'mountain') {
      const slope = -z * 0.11 + Math.sin(x * 0.08) * 1.2 + Math.cos(z * 0.08) * 1.0;
      const distSpawn = Math.hypot(x - cfg.spawnPos[0], z - cfg.spawnPos[1]);
      const flatten = Math.max(0, 1 - distSpawn / 14);
      return Math.max(-1, slope * (1 - flatten * 0.65));
    }
    if (zoneId === 'homestay') {
      const terrace = Math.floor((Math.sin(x * 0.11) * 1.4 + Math.max(0, -z * 0.09)) * 1.5) * 0.42;
      const streamDip = Math.abs(x - 4) < 3.4 ? -0.36 : 0;
      return terrace + streamDip;
    }
    if (zoneId === 'village') {
      const streamDip = Math.abs(z - 4) < 2.2 ? -0.45 : 0;
      return streamDip + Math.sin(x * 0.06) * Math.cos(z * 0.06) * 0.18;
    }
    return 0;
  };

  const isWaterAt = (x: number, z: number): boolean => {
    if (zoneId === 'waterfall') {
      const onBridge1 = Math.abs(x) <= 3.7 && Math.abs(z - 10) < 1.85;
      const onBridge2 = Math.abs(x) <= 3.7 && Math.abs(z - 21) < 1.85;
      if (onBridge1 || onBridge2) return false;
      const inPool = Math.hypot(x, z + 15) < 10.2;
      const inStream = Math.abs(x) < 3.0 && z > -18 && z < 36;
      return inPool || inStream;
    }
    if (zoneId === 'village') {
      if (Math.abs(x) <= 2.35) return false; // Bamboo bridge deck
      return Math.abs(z - 4) < 2.15;
    }
    if (zoneId === 'homestay') {
      const onBridge = Math.abs(x - 4) < 2.3 && Math.abs(z + 2) < 1.9;
      if (onBridge) return false;
      return Math.abs(x - 4) < 2.4 && z > -24 && z < 26;
    }
    return false;
  };

  // Terrain mesh
  const terrainGeo = new THREE.PlaneGeometry(150, 150, 48, 48);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const pz = posAttr.getZ(i);
    posAttr.setY(i, groundHeightAt(px, pz));
  }
  terrainGeo.computeVertexNormals();

  const groundTex =
    zoneId === 'oldtown' || zoneId === 'morning_market' || zoneId === 'night_market'
      ? textures.cobblestone
      : zoneId === 'waterfall'
      ? textures.mountainRock
      : textures.grassGround;

  const terrainMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    color: zoneId === 'waterfall' ? 0x9bb384 : 0xffffff,
    roughness: 0.9,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  root.add(terrain);

  addNaturalMountainPerimeter(root, textures, 64);

  // Player Two-Story House in Home Zones (Village & Homestay) vs Zone Pavilion elsewhere
  const [hx, hz] = cfg.housePos;
  const hy = groundHeightAt(hx, hz);
  const isPlayerHomeZone = zoneId === 'village' || zoneId === 'homestay';
  const houseOrPavilion = isPlayerHomeZone
    ? buildLannaTwoStoryHouse(origin, placedTrophies, textures, houseLights)
    : buildZoneLocalPavilion(zoneId, textures);
  houseOrPavilion.position.set(hx, hy, hz);
  houseOrPavilion.rotation.y = cfg.houseRotY;
  root.add(houseOrPavilion);

  if (isPlayerHomeZone) {
    const toWorld = (lx: number, ly: number, lz: number) =>
      new THREE.Vector3(lx, ly, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), cfg.houseRotY).add(new THREE.Vector3(hx, hy, hz));

    const doorL = houseOrPavilion.getObjectByName('doorPivotLeft') as THREE.Group | undefined;
    const doorR = houseOrPavilion.getObjectByName('doorPivotRight') as THREE.Group | undefined;
    if (doorL && doorR) {
      houseDoors = { left: doorL, right: doorR, isOpen: true };
    }

    const doorWorld = toWorld(0, 1.3, 4.1);
    const bedWorld = toWorld(-3.1, 0.9, -1.9);
    const shelfWorld = toWorld(-4.2, 1.2, 1.1);
    const kitchenWorld = toWorld(0.65, 1.0, -2.1);
    const kitchenFoodWorld = toWorld(1.42, 1.0, -2.1);
    const bathWorld = toWorld(3.55, 0.9, -2.2);

    // Helper: push solid rotated wall collider in house-local space (leaves central doorway open!)
    const addLocalCollider = (cx: number, cz: number, rx: number, rz: number) => {
      const wp = toWorld(cx, 0, cz);
      const isRotated = Math.abs(Math.sin(cfg.houseRotY)) > 0.5;
      colliders.push({ x: wp.x, z: wp.z, rx: isRotated ? rz : rx, rz: isRotated ? rx : rz });
    };
    addLocalCollider(0, -4.0, 5.2, 0.35); // back wall
    addLocalCollider(-5.0, 0, 0.35, 4.2); // left wall
    addLocalCollider(5.0, 0, 0.35, 4.2); // right wall
    addLocalCollider(-3.35, 4.0, 1.85, 0.35); // front left wall (door open in [-1.55, 1.55])
    addLocalCollider(3.35, 4.0, 1.85, 0.35); // front right wall

    indoorRoofBounds.push({ minX: hx - 5.2, maxX: hx + 5.2, minZ: hz - 4.4, maxZ: hz + 4.4 });

    interactables.push(
      {
        id: 'house_door',
        labelTh: 'ประตูเรือนไม้สัก (เปิด-ปิดได้)',
        subLabelTh: 'กด [E] เพื่อเปิดหรือปิดประตูหน้าบ้าน',
        x: doorWorld.x,
        y: doorWorld.y,
        z: doorWorld.z,
        radius: 2.8,
        kind: 'house_door',
      },
      {
        id: 'house_bed',
        labelTh: 'เตียงนอนชั้นเดียว (พักผ่อนข้ามเวลา)',
        subLabelTh: 'ฟื้นฟูพลังงาน 100% และเปลี่ยนช่วงเวลา',
        x: bedWorld.x,
        y: bedWorld.y,
        z: bedWorld.z,
        radius: 3.0,
        kind: 'house_bed',
      },
      {
        id: 'house_trophy_shelf',
        labelTh: 'ห้องนั่งเล่น: ชั้นโชว์รางวัล',
        subLabelTh: 'เลือกตั้งโชว์หรือเก็บถ้วยรางวัล',
        x: shelfWorld.x,
        y: shelfWorld.y,
        z: shelfWorld.z,
        radius: 3.0,
        kind: 'trophy_shelf',
      },
      {
        id: 'house_kitchen_cook',
        labelTh: 'ห้องครัวในบ้าน (ตำน้ำพริก & ปรุงขันโตก)',
        subLabelTh: 'ลงมือตำน้ำพริกด้วยครกสากในครัว',
        x: kitchenWorld.x,
        y: kitchenWorld.y,
        z: kitchenWorld.z,
        radius: 2.6,
        kind: 'workstation_cook',
      },
      {
        id: 'house_kitchen_food',
        labelTh: 'กระติ๊บข้าวเหนียว & ผลไม้ในครัว',
        subLabelTh: 'หยิบอาหารที่เตรียมไว้ในครัว (+พลัง)',
        x: kitchenFoodWorld.x,
        y: kitchenFoodWorld.y,
        z: kitchenFoodWorld.z,
        radius: 2.3,
        kind: 'house_kitchen_food',
      },
      {
        id: 'house_bath_spa',
        labelTh: 'ห้องน้ำสปาสมุนไพรในบ้าน',
        subLabelTh: 'ล้างหน้าอาบน้ำอุ่น ฟื้นฟูพลัง +45%',
        x: bathWorld.x,
        y: bathWorld.y,
        z: bathWorld.z,
        radius: 2.8,
        kind: 'house_bath',
      },
    );
  } else {
    indoorRoofBounds.push({ minX: hx - 3.6, maxX: hx + 3.6, minZ: hz - 3.1, maxZ: hz + 3.1 });
  }

  let barricadeGroup: THREE.Group | undefined;
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.88 });
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.14, metalness: 0.22, transparent: true, opacity: 0.82 });

  // === ZONE-SPECIFIC ARCHITECTURE & INTERACTIVE UPGRADES ===
  if (zoneId === 'waterfall') {
    const cliffMat = new THREE.MeshStandardMaterial({ map: textures.mountainRock, color: 0x3a8750, roughness: 0.88 });
    const cliffMossMat = new THREE.MeshStandardMaterial({ map: textures.mountainRock, color: 0x4ea15e, roughness: 0.85 });
    const cliff = new THREE.Mesh(new THREE.BoxGeometry(40, 26, 12), cliffMat);
    cliff.position.set(0, 11.5, -27);
    const crestLip = new THREE.Mesh(new THREE.BoxGeometry(17, 3.2, 4.2), cliffMossMat);
    crestLip.position.set(0, 22.0, -21.2);
    const midShelf = new THREE.Mesh(new THREE.DodecahedronGeometry(3.1, 1), cliffMossMat);
    midShelf.scale.set(2.4, 0.75, 1.3);
    midShelf.position.set(0, 11.8, -20.5);
    const rockWingL = new THREE.Mesh(new THREE.DodecahedronGeometry(4.8, 1), cliffMat);
    rockWingL.scale.set(1.3, 2.6, 1.1);
    rockWingL.position.set(-10.5, 9.5, -20.8);
    const rockWingR = new THREE.Mesh(new THREE.DodecahedronGeometry(4.8, 1), cliffMossMat);
    rockWingR.scale.set(1.3, 2.6, 1.1);
    rockWingR.position.set(10.5, 9.5, -20.8);
    root.add(cliff, crestLip, midShelf, rockWingL, rockWingR);
    // Lush green trees perched along the waterfall cliff crest
    [-16, -11, -7, 7, 11, 16].forEach((tx, idx) => {
      const topTree = buildCompositeTree(trunkMat, idx % 2 === 0 ? 0x2d8a4e : 0x52b788, 1.25);
      topTree.position.set(tx, 23.2, -23.5 + (idx % 2) * 1.4);
      root.add(topTree);
    });

    const poolSurfaceY = groundHeightAt(0, -15) + 0.31;
    const wfBottomY = poolSurfaceY - 0.35;
    const wfTopY = 22.2;
    const wfHeight = wfTopY - wfBottomY;

    [-3.6, 3.6].forEach((wx, idx) => {
      const wf = new THREE.Mesh(
        new THREE.PlaneGeometry(5.8, wfHeight),
        new THREE.MeshBasicMaterial({ map: textures.waterfallFoam, transparent: true, opacity: 0.92, side: THREE.DoubleSide }),
      );
      wf.position.set(wx, wfBottomY + wfHeight / 2, -20.4 + idx * 0.25);
      wf.rotation.x = 0.08;
      root.add(wf);
      waterfalls.push(wf);

      // White splash foam ring anchored right on the emerald pool surface
      const splash = new THREE.Mesh(
        new THREE.RingGeometry(1.1, 2.8, 18),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.78, side: THREE.DoubleSide }),
      );
      splash.rotation.x = -Math.PI / 2;
      splash.position.set(wx, poolSurfaceY + 0.06, -18.8);
      root.add(splash);
    });

    const rainbow = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 9),
      new THREE.MeshBasicMaterial({ map: textures.rainbowArc, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
    );
    rainbow.position.set(0, 9.4, -14);
    root.add(rainbow);

    // Emerald pool & vertex-conformed downhill stream extending cleanly to zone edge
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.5, 0.32, 24), waterMat);
    pool.position.set(0, groundHeightAt(0, -15) + 0.16, -15);
    const stream = buildConformedStreamMesh(6.0, 56, 0, 9, groundHeightAt, waterMat, 0.22);
    root.add(pool, stream);
    waterSurfaces.push(pool, stream);

    // 2 Elevated Wooden Bridges at z=10 and z=21 spanning cleanly bank-to-bank
    const bridgeWood = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.8 });
    [10, 21].forEach((bz) => {
      const by = groundHeightAt(0, bz) + 0.72;
      const br = new THREE.Group();
      const deck = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.24, 3.3), bridgeWood);
      const rampL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 3.2), bridgeWood);
      rampL.position.set(-4.2, -0.26, 0);
      rampL.rotation.z = 0.36;
      const rampR = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 3.2), bridgeWood);
      rampR.position.set(4.2, -0.26, 0);
      rampR.rotation.z = -0.36;
      const railF = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.14, 0.14), trunkMat);
      railF.position.set(0, 0.65, 1.55);
      const railB = railF.clone();
      railB.position.z = -1.55;
      for (const px of [-3.4, 3.4]) {
        for (const pz of [-1.5, 1.5]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 1.4, 8), trunkMat);
          post.position.set(px, 0.08, pz);
          br.add(post);
        }
      }
      br.add(deck, rampL, rampR, railF, railB);
      br.position.set(0, by, bz);
      root.add(br);
    });

    // Warm trail street lamps along the waterfall approach
    [
      { x: 5.2, z: 22, lit: true },
      { x: -5.2, z: 12, lit: true },
      { x: 5.2, z: 2, lit: false },
    ].forEach((lp) => {
      const lamp = buildStreetLamp(textures, lp.lit, houseLights);
      lamp.position.set(lp.x, groundHeightAt(lp.x, lp.z), lp.z);
      lamp.rotation.y = lp.x > 0 ? Math.PI : 0;
      root.add(lamp);
    });

    // Trail Fork Rocky Outcrops + Lost Vintage Film Camera with Red/Gold Lanna Strap
    const camSpot = { x: -9.5, z: -7.5 };
    const camY = groundHeightAt(camSpot.x, camSpot.z) + 0.35;
    lostCameraMesh = buildLostCameraProp();
    lostCameraMesh.position.set(camSpot.x, camY, camSpot.z);
    root.add(lostCameraMesh);
    interactables.push({
      id: 'waterfall_lost_camera',
      labelTh: 'กล้องฟิล์มโบราณสายซิ่นสีแดงทอง',
      subLabelTh: 'เก็บกล้องฟิล์มที่ตกตรงทางแยกโขดหินไปคืนไหมฟ้า',
      x: camSpot.x,
      y: camY,
      z: camSpot.z,
      radius: 2.8,
      kind: 'lost_camera',
      mesh: lostCameraMesh,
    });

    // Floating Wooden Trail Fork Signpost
    const forkSignTex = createInteriorSignTexture('ทางแยก ๒ สาย: ซ้าย-ศาล & กล้องตก', 'ขวา-น้ำตกผาหลวง · ลำธารว่ายน้ำได้', '#14532d');
    const forkPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.4, 8), trunkMat);
    forkPost.position.set(-4.2, groundHeightAt(-4.2, 4) + 1.2, 4);
    const forkBoard = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.85, 0.12),
      [trunkMat, trunkMat, trunkMat, trunkMat, new THREE.MeshBasicMaterial({ map: forkSignTex }), new THREE.MeshBasicMaterial({ map: forkSignTex })],
    );
    forkBoard.position.set(-4.2, groundHeightAt(-4.2, 4) + 2.3, 4);
    root.add(forkPost, forkBoard);

    [-7.5, -4.8, 5.2, 8.2].forEach((bx, bi) => {
      const bz = -11 + bi * 5;
      const boulder = buildMossyBoulder(textures, 1.0 + (bi % 2) * 0.45);
      boulder.position.set(bx, groundHeightAt(bx, bz), bz);
      root.add(boulder);
    });
    if (!isSoftwareGl) {
      addSunbeamShafts(root, [
        [-4, 10, -10],
        [5, 10.5, -12],
      ]);
    }

    // Spirit Shrine tied with 7-color sacred cloths
    const shrine = new THREE.Group();
    const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 1.8, 10), trunkMat);
    sPost.position.y = 0.9;
    const sHouse = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 1.3), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.5 }));
    sHouse.position.y = 2.2;
    const sRoof = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.0, 4), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 }));
    sRoof.rotation.y = Math.PI / 4;
    sRoof.position.y = 3.3;
    shrine.add(sPost, sHouse, sRoof);
    const clothColors = [0xef4444, 0xf97316, 0xeab308, 0x22c55e, 0x3b82f6, 0x6366f1, 0xa855f7];
    clothColors.forEach((c, i) => {
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.05), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
      ribbon.position.set((i - 3) * 0.16, 1.2, 0.35);
      shrine.add(ribbon);
    });
    shrine.position.set(-10, groundHeightAt(-10, -1), -1);
    root.add(shrine);
    interactables.push({
      id: 'shrine_waterfall',
      labelTh: 'ศาลผูกผ้าเจ็ดสี (ไหว้ขอพรสงบร่มเย็น)',
      subLabelTh: 'จุดธูปเทียนและถวายพวงมาลัยขอพรริมลำธารน้ำตก',
      x: shrine.position.x,
      y: shrine.position.y,
      z: shrine.position.z,
      radius: 3.5,
      kind: 'shrine_waterfall',
      mesh: shrine,
    });

    // Small Wooden Resting Hut beside the Waterfall Pool (ศาลาพักน้ำตก)
    const wfHut = new THREE.Group();
    const hutFloor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.2, 3.6), new THREE.MeshStandardMaterial({ map: textures.teakWood, roughness: 0.78 }));
    hutFloor.position.y = 0.1;
    [-1.9, 1.9].forEach((px) => {
      [-1.5, 1.5].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 2.5, 8), trunkMat);
        post.position.set(px, 1.35, pz);
        wfHut.add(post);
      });
    });
    const hutRoof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.4, 4), new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.6 }));
    hutRoof.rotation.y = Math.PI / 4;
    hutRoof.scale.set(1.15, 1.0, 0.92);
    hutRoof.position.y = 3.25;
    wfHut.add(hutFloor, hutRoof);
    const hutX = 11.5;
    const hutZ = -11.5;
    const hutY = groundHeightAt(hutX, hutZ);
    wfHut.position.set(hutX, hutY, hutZ);
    root.add(wfHut);
    indoorRoofBounds.push({ minX: hutX - 2.6, maxX: hutX + 2.6, minZ: hutZ - 2.2, maxZ: hutZ + 2.2 });

    // 5 Wide Walkable Stepped Stone Viewing Tiers leading smoothly up to the Upper Waterfall Check-In!
    const tierMat = new THREE.MeshStandardMaterial({ map: textures.mountainRock, color: 0xcbd5e1, roughness: 0.85 });
    for (let ti = 0; ti < 5; ti++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.72, 3.2), tierMat);
      const sx = -12.5;
      const sz = -5.5 - ti * 3.0;
      const sy = groundHeightAt(sx, sz) + 0.25 + ti * 0.62;
      step.position.set(sx, sy, sz);
      root.add(step);
    }
    const upperTopY = groundHeightAt(-12.5, -17.5) + 0.62 + 4 * 0.62;
    interactables.push({
      id: 'waterfall_upper_viewpoint',
      labelTh: 'จุดเช็กอินด้านบนน้ำตกผาหลวง 📸',
      subLabelTh: 'ชมวิวน้ำตกมุมสูงและกดถ่ายภาพประทับตรา!',
      x: -12.5,
      y: upperTopY,
      z: -17.5,
      radius: 3.6,
      kind: 'photo_spot',
    });

    // Colorful Swimming Koi / Stream Fish in the Emerald Waterfall Pool! (Ghost removed completely!)
    const fishColors = [0xf97316, 0xfef08a, 0xf43f5e, 0x38bdf8, 0xfb923c, 0xf8fafc];
    for (let fi = 0; fi < 8; fi++) {
      const fish = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.56, 7),
        new THREE.MeshStandardMaterial({ color: fishColors[fi % fishColors.length], roughness: 0.35 }),
      );
      body.rotation.x = Math.PI / 2;
      const tail = new THREE.Mesh(
        new THREE.ConeGeometry(0.12, 0.24, 5),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.4 }),
      );
      tail.rotation.x = -Math.PI / 2;
      tail.position.z = -0.32;
      fish.add(body, tail);
      const fBaseY = poolSurfaceY - 0.08;
      fish.position.set(0, fBaseY, -15);
      root.add(fish);
      swimmingFish.push({
        mesh: fish,
        cx: 0,
        cz: -15,
        baseY: fBaseY,
        radius: 2.2 + (fi % 4) * 1.45,
        speed: 0.45 + (fi % 3) * 0.18,
        phase: fi * 0.85,
      });
    }
    ghost = undefined;

    const shrineYant = buildYantBanner(textures);
    shrineYant.position.set(-12.2, groundHeightAt(-12.2, -1), -1);
    root.add(shrineYant);
    tungs.push({ mesh: shrineYant, phase: 0.6 });

    [
      [-14, 6],
      [12, -2],
      [14, 10],
    ].forEach(([bx, bz]) => {
      const ban = buildBananaCluster();
      ban.position.set(bx, groundHeightAt(bx, bz), bz);
      root.add(ban);
    });
    const wfBamboo = buildBambooGrove();
    wfBamboo.position.set(-15, groundHeightAt(-15, 12), 12);
    root.add(wfBamboo);

    barricadeGroup = new THREE.Group();
    const bSignTex = createThaiSignTexture('⛔ ปิดพื้นที่ชั่วคราว', 'อันตรายน้ำป่าไหลหลาก (ฝนตก)', '#dc2626');
    const bBoard = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.15, 0.14),
      [trunkMat, trunkMat, trunkMat, trunkMat, new THREE.MeshBasicMaterial({ map: bSignTex }), new THREE.MeshBasicMaterial({ map: bSignTex })],
    );
    bBoard.position.set(0, groundHeightAt(0, 18) + 1.5, 18);
    barricadeGroup.add(bBoard);
    barricadeGroup.visible = false;
    root.add(barricadeGroup);

    for (let i = 0; i < 16; i++) {
      const tx = Math.cos(i * 2.15) * (16 + (i % 3) * 6);
      const tz = -18 + (i % 6) * 7;
      if (Math.hypot(tx - hx, tz - hz) < 8) continue;
      // Keep the entire waterfall view, pool, rainbow & stone stair trail wide open!
      if (Math.abs(tx) < 14.5 && tz > -24 && tz < 22) continue;
      const tree = buildCompositeTree(trunkMat, i % 2 === 0 ? 0x15803d : 0x166534, 1.2);
      tree.position.set(tx, groundHeightAt(tx, tz), tz);
      root.add(tree);
    }
  } else if (zoneId === 'mountain') {
    const mistMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.36, depthWrite: false });
    for (let i = 0; i < 5; i++) {
      const mist = new THREE.Mesh(new THREE.CylinderGeometry(28 + i * 6, 32 + i * 6, 0.3, 24), mistMat);
      mist.position.set(0, -0.6 + i * 0.4, 16 + i * 4);
      root.add(mist);
    }

    // Enterable Mountaintop Temple with Golden Buddha & Walkable Naga Stairs
    const wat = buildEnterableLannaTemple(textures, houseLights, 'วัดพระธาตุดอยศักดิ์สิทธิ์');
    const mtTempleY = groundHeightAt(14, -26);
    wat.position.set(14, mtTempleY, -26);
    root.add(wat);
    interactables.push(
      {
        id: 'mountain_temple_prayer',
        labelTh: 'ไหว้พระประธานวัดยอดดอย (รับพร)',
        subLabelTh: 'สงบจิตใจและฟื้นพลังใจบนยอดดอย',
        x: 14,
        y: mtTempleY + 1.5,
        z: -30.5,
        radius: 3.8,
        kind: 'temple_prayer',
      },
      {
        id: 'mountain_temple_siamsie',
        labelTh: 'เสี่ยงทายเซียมซีวัดพระธาตุดอยศักดิ์สิทธิ์',
        subLabelTh: 'เขย่ากระบอกไม้ไผ่รับคำทำนาย ๒๘ ใบ',
        x: 18.5,
        y: mtTempleY + 1.5,
        z: -23.4,
        radius: 3.4,
        kind: 'siamsie',
      },
    );

    // Ancient Northern Warriors Sparring at Temple Courtyard (นักรบโบราณชุดเหนือแท้)
    const warrior2 = buildChubbyCharacter(
      {
        hairStyleId: 'hair_spiky',
        hairColor: '#1c1917',
        topId: 'top_lanna_silk',
        topColor: '#991b1b',
        bottomId: 'bottom_sador',
        bottomColor: '#1e293b',
        shoesAccId: 'acc_boots_silver',
        shoesAccColor: '#78350f',
        skinTone: '#d9a477',
      },
      'sword',
      textures.contactShadow,
    );
    const w2Pos = [21, -21];
    warrior2.root.position.set(w2Pos[0], groundHeightAt(w2Pos[0], w2Pos[1]), w2Pos[1]);
    warrior2.root.rotation.y = -Math.PI * 0.5;
    root.add(warrior2.root);
    npcRigs.push({ id: 'warrior_partner', rig: warrior2, baseX: w2Pos[0], baseZ: w2Pos[1] });
    interactables.push({
      id: 'ws_mountain_warrior_duel',
      labelTh: 'ลานประลองดาบนักรบโบราณชุดเหนือแท้',
      subLabelTh: 'กดประลองฝีมือกับนักรบพิทักษ์วัดยอดดอย!',
      x: 19.5,
      y: groundHeightAt(19.5, -21),
      z: -21,
      radius: 3.6,
      kind: 'workstation_warrior',
      mesh: warrior2.root,
    });

    // Actual Walk-In 3D Cave Tunnel + Glowing 1-Trip Snow Lotus Herb Inside (ถ้ำผาคำ)
    const caveMat = new THREE.MeshStandardMaterial({ map: textures.mountainRock, color: 0x3a8750, roughness: 0.88 });
    const caveFloorY = groundHeightAt(-14, -19.5);
    const caveTunnel = new THREE.Group();
    caveTunnel.position.set(-14, caveFloorY, -19.5);
    const caveArch = new THREE.Mesh(new THREE.TorusGeometry(3.8, 1.35, 8, 14, Math.PI), caveMat);
    caveArch.position.set(0, 0.6, 2.2);
    const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.2, 6.2), caveMat);
    wallLeft.position.set(-3.8, 2.3, -0.4);
    const wallRight = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.2, 6.2), caveMat);
    wallRight.position.set(3.8, 2.3, -0.4);
    const caveRoof = new THREE.Mesh(new THREE.BoxGeometry(9.4, 2.0, 6.5), caveMat);
    caveRoof.position.set(0, 5.0, -0.5);
    const caveBackWall = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 5.6, 1.6),
      new THREE.MeshStandardMaterial({ map: textures.mountainRock, color: 0x4b5d4e, roughness: 0.94 }),
    );
    caveBackWall.position.set(0, 2.5, -3.4);
    const crystalL = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x14b8a6, emissiveIntensity: 1.1 }),
    );
    crystalL.position.set(-2.2, 1.8, 0.3);
    const crystalR = crystalL.clone();
    crystalR.position.set(2.2, 2.1, -0.6);
    caveTunnel.add(caveArch, wallLeft, wallRight, caveRoof, caveBackWall, crystalL, crystalR);
    root.add(caveTunnel);

    caveHerbMesh = new THREE.Group();
    const lotusGlow = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x14b8a6, emissiveIntensity: 1.6 }),
    );
    lotusGlow.position.y = 0.65;
    const lotusPed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.35, 10), caveMat);
    caveHerbMesh.add(lotusPed, lotusGlow);
    caveHerbMesh.position.set(-14, groundHeightAt(-14, -20.2) + 0.15, -20.2);
    root.add(caveHerbMesh);

    interactables.push(
      {
        id: 'mountain_cave_collect',
        labelTh: 'ถ้ำผาคำ: เก็บ "บัวหิมะถ้ำผาคำ" (รอบเดียวจบ)',
        subLabelTh: 'คุยกับพี่คำปันแล้วเดินเข้าถ้ำเก็บสมุนไพรได้เลย',
        x: -14,
        y: groundHeightAt(-14, -20.2),
        z: -20.2,
        radius: 3.5,
        kind: 'cave_herb_collect',
        mesh: caveHerbMesh,
      },
      {
        id: 'mountain_cave_brew',
        labelTh: 'หม้อต้มยาสมุนไพรพ่อหมอ (ปรุงโอสถ)',
        subLabelTh: 'ผสมสมุนไพรจากดอยและถ้ำผาคำ',
        x: -14,
        y: groundHeightAt(-14, 5),
        z: 5,
        radius: 3.2,
        kind: 'workstation_herb',
      },
    );

    // Strawberry & Orange Terraces
    for (let row = 0; row < 4; row++) {
      const bx = 6 + row * 3.5;
      const bz = 6 + row * 2.5;
      const bush = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.7, 7), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 }));
      bush.position.set(bx, groundHeightAt(bx, bz) + 0.35, bz);
      root.add(bush);
      const fruitCol = row % 2 === 0 ? 0xef4444 : 0xf97316;
      for (let f = -2; f <= 2; f++) {
        const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshStandardMaterial({ color: fruitCol, roughness: 0.4 }));
        fruit.position.set(bx, bush.position.y + 0.4, bz + f * 1.2);
        root.add(fruit);
      }
    }
    interactables.push({
      id: 'mountain_harvest',
      labelTh: 'ไร่สตรอว์เบอร์รีและส้มดอย (เก็บเกี่ยว)',
      subLabelTh: 'เก็บผลผลิตเมืองหนาวขายสร้างรายได้',
      x: 10,
      y: groundHeightAt(10, 10),
      z: 10,
      radius: 3.5,
      kind: 'harvest_crop',
    });

    // Roaming Village Dogs (หมาบ้านบนดอย)
    [
      [-3, 12],
      [6, -6],
    ].forEach(([dx, dz], dIdx) => {
      const dRig = buildPetDog(textures.contactShadow);
      dRig.root.position.set(dx, groundHeightAt(dx, dz), dz);
      root.add(dRig.root);
      roamingDogs.push({ rig: dRig, baseX: dx, baseZ: dz, phase: dIdx * 2.1 });
    });

    // Butterflies & Drifting Sakura Petals
    butterflies = buildButterflySwarm(isSoftwareGl ? 8 : 16);
    butterflies.forEach((b) => {
      b.baseY = groundHeightAt(b.baseX, b.baseZ) + 1.8;
      b.group.position.y = b.baseY;
      root.add(b.group);
    });
    petals = buildDriftingPetals(isSoftwareGl ? 36 : 85);
    root.add(petals);

    // Large Walk-In Mountain Souvenir Shop (ร้านของฝากใหญ่ยอดดอย) at (-12, 16)
    const souvenirHall = buildLargeSouvenirShop(textures, houseLights);
    souvenirHall.position.set(-12, groundHeightAt(-12, 16), 16);
    root.add(souvenirHall);
    colliders.push({ x: -12, z: 12.6, rx: 4.3, rz: 0.9 });
    const mtVendor = buildChubbyCharacter(
      {
        hairStyleId: 'hair_bun_lanna',
        hairColor: '#241914',
        topId: 'top_lanna_silk',
        topColor: '#e11d48',
        bottomId: 'bottom_sinh_gold',
        bottomColor: '#7c2d12',
        shoesAccId: 'acc_sandals_straw',
        shoesAccColor: '#78350f',
        skinTone: '#eec39a',
      },
      'none',
      textures.contactShadow,
    );
    mtVendor.root.position.set(-12, groundHeightAt(-12, 14.3) + 0.28, 14.3);
    root.add(mtVendor.root);
    npcRigs.push({ id: 'vendor_mt_souvenir_hall', rig: mtVendor, baseX: -12, baseZ: 14.3 });
    interactables.push({
      id: 'stall_mt_souvenir_hall',
      labelTh: 'ร้านของฝากใหญ่ยอดดอยเวียงเหนือ',
      subLabelTh: 'เดินเข้าชม & ซื้อสตรอว์เบอร์รี ชาดอย ผ้าซิ่น และของที่ระลึก',
      x: -12,
      y: groundHeightAt(-12, 17.6),
      z: 17.6,
      radius: 4.2,
      kind: 'stall',
      refId: 'mt_souvenir_hall',
      mesh: souvenirHall,
    });

    // Mist Peak Viewpoint Terrace, Prayer Flags & Sit-able Benches (rich atmospheric mountain peak!)
    const vpStoneMat = new THREE.MeshStandardMaterial({ map: textures.mountainRock, color: 0x64748b, roughness: 0.85 });
    const vpFloorY = groundHeightAt(0, 2);
    const vpTerrace = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.35, 6.2), vpStoneMat);
    vpTerrace.position.set(0, vpFloorY + 0.16, 2);
    root.add(vpTerrace);
    const flagColors = [0xfef08a, 0xef4444, 0x3b82f6, 0x22c55e, 0xf97316];
    for (let i = -3; i <= 3; i++) {
      const fx = i * 1.45;
      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.45, 0.04),
        new THREE.MeshBasicMaterial({ color: flagColors[(i + 7) % flagColors.length], side: THREE.DoubleSide }),
      );
      flag.position.set(fx, vpFloorY + 3.2 - Math.abs(i) * 0.12, -0.5);
      root.add(flag);
    }
    [-4.8, 4.8].forEach((px) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 8), trunkMat);
      pole.position.set(px, vpFloorY + 1.8, -0.5);
      root.add(pole);
      colliders.push({ x: px, z: -0.5, rx: 0.3, rz: 0.3 });
    });

    // 3 Mystery Mountain Stamp Clues (replacing removed Auntie Oun quest)
    MYSTERY_MOUNTAIN_CLUES.forEach((clue, ci) => {
      const cy = groundHeightAt(clue.x, clue.z);
      const marker = new THREE.Group();
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.44, 1.35, 8),
        new THREE.MeshStandardMaterial({ map: textures.mountainRock, color: 0x94a3b8, roughness: 0.72 }),
      );
      pillar.position.y = 0.68;
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28, 0),
        new THREE.MeshStandardMaterial({
          color: ci === 0 ? 0x38bdf8 : ci === 1 ? 0xa78bfa : 0xfbbf24,
          emissive: ci === 0 ? 0x0284c7 : ci === 1 ? 0x7c3aed : 0xd97706,
          emissiveIntensity: 1.1,
          roughness: 0.25,
        }),
      );
      orb.position.y = 1.75;
      marker.add(pillar, orb);
      marker.position.set(clue.x, cy, clue.z);
      root.add(marker);
      mysteryClueMeshes[clue.id] = marker;
      interactables.push({
        id: `clue_${clue.id}`,
        labelTh: `🔎 ${clue.nameTh}`,
        subLabelTh: clue.clueTh,
        x: clue.x,
        y: cy,
        z: clue.z,
        radius: 3.6,
        kind: 'mystery_clue',
        refId: clue.id,
        mesh: marker,
      });
    });

    // Viewpoint wooden benches (truly sit-able!)
    [-2.4, 2.4].forEach((bx, bi) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.65), new THREE.MeshStandardMaterial({ map: textures.teakWood, roughness: 0.78 }));
      bench.position.set(bx, vpFloorY + 0.56, 3.2);
      root.add(bench);
      interactables.push({
        id: `mt_vp_bench_${bi}`,
        labelTh: 'ม้านั่งชมทะเลหมอกยอดดอย',
        subLabelTh: 'กด [E] นั่งพักชมวิวภูเขาและสายหมอก',
        x: bx,
        y: vpFloorY + 0.35,
        z: 3.2,
        radius: 2.6,
        kind: 'sit_seat',
      });
    });

    // Layered scenic mountain boulders framing the peak
    [
      [-18, 2, 2.2],
      [20, -4, 2.8],
      [-22, -10, 2.5],
      [24, 12, 2.1],
    ].forEach(([rx, rz, rs]) => {
      const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), vpStoneMat);
      boulder.scale.set(1.3, 0.8, 1.1);
      boulder.position.set(rx, groundHeightAt(rx, rz) + rs * 0.4, rz);
      root.add(boulder);
      colliders.push({ x: rx, z: rz, rx: rs * 0.9, rz: rs * 0.9 });
    });

    for (let i = 0; i < 16; i++) {
      const tx = -24 + (i % 4) * 14;
      const tz = -12 + Math.floor(i / 4) * 12;
      if (Math.hypot(tx - hx, tz - hz) < 8 || Math.hypot(tx + 12, tz - 16) < 7 || Math.hypot(tx, tz - 2) < 8) continue;
      const tree = buildCompositeTree(trunkMat, i % 3 === 0 ? 0xf9a8d4 : 0x15803d, 1.15, i % 3 === 0 ? 0xf472b6 : 0x22c55e);
      tree.position.set(tx, groundHeightAt(tx, tz), tz);
      root.add(tree);
      colliders.push({ x: tx, z: tz, rx: 0.65, rz: 0.65 });
    }
  } else if (zoneId === 'village') {
    const paddyMat = new THREE.MeshStandardMaterial({ map: textures.ricePaddy, color: 0xffffff, roughness: 0.78 });
    const paddy1 = new THREE.Mesh(new THREE.BoxGeometry(12, 0.14, 12), paddyMat);
    paddy1.position.set(-28, 0.08, 22);
    const paddy2 = new THREE.Mesh(new THREE.BoxGeometry(12, 0.14, 12), paddyMat);
    paddy2.position.set(28, 0.08, 24);
    root.add(paddy1, paddy2);

    const creek = new THREE.Mesh(new THREE.PlaneGeometry(140, 4.4), waterMat);
    creek.rotation.x = -Math.PI / 2;
    creek.position.set(0, 0.04, 4);
    root.add(creek);
    waterSurfaces.push(creek);

    const tungColors = [0xdc2626, 0xf59e0b, 0xfef08a, 0x22c55e, 0x3b82f6, 0xec4899];
    [-7.2, -4.3, 4.3, 7.2].forEach((tx, ti) => {
      const tung = buildTungBanner(tungColors[ti % tungColors.length]);
      tung.position.set(tx, groundHeightAt(tx, -21), -21);
      root.add(tung);
      tungs.push({ mesh: tung, phase: ti * 0.9 });
    });

    // Real Paved Road Network with Curbs & Dashed Lane Markings linking EVERY village building & station!
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 });
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const addRoad = (cx: number, cz: number, w: number, len: number, horizontal: boolean) => {
      const roadW = horizontal ? len : w;
      const roadL = horizontal ? w : len;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(roadW, 0.08, roadL), roadMat);
      slab.position.set(cx, 0.04, cz);
      root.add(slab);
      if (horizontal) {
        [-w / 2 - 0.12, w / 2 + 0.12].forEach((oz) => {
          const curb = new THREE.Mesh(new THREE.BoxGeometry(roadW, 0.11, 0.24), curbMat);
          curb.position.set(cx, 0.055, cz + oz);
          root.add(curb);
        });
        for (let dx = -len / 2 + 1.4; dx < len / 2 - 1; dx += 3.2) {
          const dash = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.09, 0.14), dashMat);
          dash.position.set(cx + dx, 0.05, cz);
          root.add(dash);
        }
      } else {
        [-w / 2 - 0.12, w / 2 + 0.12].forEach((ox) => {
          const curb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, roadL), curbMat);
          curb.position.set(cx + ox, 0.055, cz);
          root.add(curb);
        });
        for (let dz = -len / 2 + 1.4; dz < len / 2 - 1; dz += 3.2) {
          const dash = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 1.4), dashMat);
          dash.position.set(cx, 0.05, cz + dz);
          root.add(dash);
        }
      }
    };
    // Main North-South Avenue (Temple -> Bridge -> Train Station)
    addRoad(0, -10.5, 4.4, 21, false);
    addRoad(0, 19.0, 4.4, 24, false);
    // North East-West Avenue (West House -> Fair -> Temple -> Weaving -> East House)
    addRoad(0, -14, 4.2, 68, true);
    // South East-West Avenue (Convenience Store -> Main Rd -> Dealership)
    addRoad(0, 22, 4.2, 52, true);
    // Spurs to Player House (-28,-4), MP Houses, and Dealership forecourt
    addRoad(-24, -7.5, 3.2, 13, false);
    addRoad(-34, -18.5, 3.0, 9, false);
    addRoad(32, -18.5, 3.0, 9, false);
    addRoad(22, -10, 3.4, 8, false);
    addRoad(-16, -17.5, 3.0, 7, false);

    // Lanna Glowing Street Lamps along village avenues
    [
      [-3.1, 13, true],
      [3.1, 13, false],
      [-3.1, -6, true],
      [3.1, -17, false],
      [11.5, 25.0, true],
      [-14, 18.8, false],
    ].forEach(([lx, lz, hasLight]) => {
      const lamp = buildStreetLamp(textures, Boolean(hasLight), houseLights);
      lamp.position.set(Number(lx), groundHeightAt(Number(lx), Number(lz)), Number(lz));
      if (Number(lx) > 0) lamp.rotation.y = Math.PI;
      root.add(lamp);
    });

    const bambooMat = new THREE.MeshStandardMaterial({ map: textures.bambooWeave, color: 0xffffff, roughness: 0.8 });
    const bridge = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.28, 7.2), bambooMat);
    deck.position.y = 0.45;
    bridge.add(deck);
    [-2.45, 2.45].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 7.2), trunkMat);
      rail.position.set(rx, 1.2, 0);
      bridge.add(rail);
      [-3.0, 0, 3.0].forEach((rz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.5, 8), trunkMat);
        post.position.set(rx, 0.65, rz);
        bridge.add(post);
      });
    });
    bridge.position.set(0, 0, 4);
    root.add(bridge);

    // Grand Enterable Temple w/ Walkable Naga Stairs, Golden Buddha, Siamsie & Monks
    const wat = buildEnterableLannaTemple(textures, houseLights, 'วัดเวียงเหนือวราราม');
    const villageTempleY = groundHeightAt(0, -34);
    wat.position.set(0, villageTempleY, -34);
    root.add(wat);
    interactables.push(
      {
        id: 'village_temple_prayer',
        labelTh: 'ไหว้พระประธานในอุโบสถ (วัดเวียงเหนือ)',
        subLabelTh: 'สักการะพระประธานทองคำและรับศีลรับพร',
        x: 0,
        y: villageTempleY + 1.5,
        z: -38,
        radius: 3.8,
        kind: 'temple_prayer',
      },
      {
        id: 'village_temple_siamsie',
        labelTh: 'เสี่ยงทายเซียมซี (วัดเวียงเหนือ)',
        subLabelTh: 'เขย่ากระบอกไม้ไผ่รับคำทำนาย ๒๘ ใบ',
        x: 4.5,
        y: villageTempleY + 1.5,
        z: -31.4,
        radius: 3.4,
        kind: 'siamsie',
      },
    );

    // Spacious Walk-in 24H Convenience Store (14m x 11m) at (-20, 22)
    const convStore = buildWalkInConvenienceStore(textures, houseLights, 'สะดวกซื้อ เวียงเหนือมาร์ท');
    convStore.position.set(-20, groundHeightAt(-20, 22), 22);
    root.add(convStore);
    indoorRoofBounds.push({ minX: -27.2, maxX: -12.8, minZ: 16.3, maxZ: 27.7 });
    // Solid wall colliders leaving wide 5.2m front doorway open!
    colliders.push(
      { x: -20, z: 16.6, rx: 7.2, rz: 0.38 }, // back wall
      { x: -26.85, z: 22, rx: 0.38, rz: 5.7 }, // left wall
      { x: -13.15, z: 22, rx: 0.38, rz: 5.7 }, // right wall
      { x: -24.8, z: 27.4, rx: 2.3, rz: 0.38 }, // front left
      { x: -15.2, z: 27.4, rx: 2.3, rz: 0.38 }, // front right
      { x: -15.9, z: 23.3, rx: 1.6, rz: 0.55 }, // checkout counter
    );
    interactables.push(
      {
        id: 'village_conv_shelves',
        labelTh: 'เชลฟ์สินค้าร้านสะดวกซื้อ (หยิบใส่ตะกร้า)',
        subLabelTh: 'เลือกขนม น้ำดื่ม มาม่า และของใช้บนชั้นวาง',
        x: -21.2,
        y: groundHeightAt(-21.2, 22.8),
        z: 22.8,
        radius: 3.8,
        kind: 'convenience_shelf',
        mesh: convStore,
      },
      {
        id: 'village_conv_checkout',
        labelTh: 'เคาน์เตอร์คิดเงิน ๒๔ ชม.',
        subLabelTh: 'ชำระเงินสินค้าในตะกร้าสะดวกซื้อกับน้องเมย์',
        x: -16.8,
        y: groundHeightAt(-16.8, 24.4),
        z: 24.4,
        radius: 3.2,
        kind: 'convenience_checkout',
      },
    );

    // Expanded Grand Vehicle Dealership Showroom (21m x 12m) at (21, 18) showing ALL 5 vehicles!
    const dealerSignTex = createInteriorSignTexture(
      'โชว์รูมรถใหญ่เวียงเหนือ (ครบ 5 รุ่น)',
      'เวฟ 100 (2 คัน) • กระบะ • เก๋ง • เบนซ์ • เฟอร์รารี่!',
      '#0f172a',
    );
    const showroom = buildDealershipShowroom(textures, dealerSignTex);
    showroom.position.set(21, groundHeightAt(21, 18), 18);
    root.add(showroom);
    indoorRoofBounds.push({ minX: 10.5, maxX: 31.5, minZ: 12, maxZ: 24 });
    colliders.push(
      { x: 21, z: 12.2, rx: 10.5, rz: 0.4 },
      { x: 10.7, z: 18, rx: 0.4, rz: 6.0 },
      { x: 31.3, z: 18, rx: 0.4, rz: 6.0 },
    );
    interactables.push({
      id: 'village_dealership',
      labelTh: 'โชว์รูมรถใหญ่เวียงเหนือ (ซื้อ & ขับรถ 5 รุ่น)',
      subLabelTh: 'มีโชว์ครบตั้งแต่เวฟ 100 • กระบะ • เก๋ง • เบนซ์ • เฟอร์รารี่!',
      x: 16,
      y: groundHeightAt(16, 22.5),
      z: 22.5,
      radius: 4.5,
      kind: 'dealership',
      mesh: showroom,
    });

    // บ้านเสี่ยชัย / ลุงชัย beside the Vehicle Showroom (knock late night to wake him!)
    const siaChaiHouse = buildSiaChaiHouse(textures, houseLights);
    siaChaiHouse.position.set(36, groundHeightAt(36, 18), 18);
    root.add(siaChaiHouse);
    colliders.push({ x: 36, z: 18, rx: 3.5, rz: 3.0 });
    interactables.push({
      id: 'village_sia_chai_door',
      labelTh: 'บ้านเสี่ยชัย (เจ้าของโชว์รูมรถ)',
      subLabelTh: 'ดึกร้านปิด? กด [E] เคาะประตูปลุกเสี่ยชัยมาเปิดร้านขายรถได้!',
      x: 36,
      y: groundHeightAt(36, 21.6),
      z: 21.6,
      radius: 3.6,
      kind: 'sia_chai_door',
      mesh: siaChaiHouse,
    });

    // Note: Bike & Boat Rental Shop and rideable/guest bicycles have moved into the Homestay Hub!
    // Village Creek-Side Sit-able Benches (unobstructed scenic view!)
    [
      { id: 'vl_bench_plaza_l', x: -5.2, z: 16.5, label: 'ม้านั่งไม้สักลานหมู่บ้าน' },
      { id: 'vl_bench_plaza_r', x: 5.2, z: 16.5, label: 'ม้านั่งไม้สักริมทางวัด' },
      { id: 'vl_bench_creek', x: -11.5, z: 7.4, label: 'ม้านั่งชมลำธารหมู่บ้าน' },
    ].forEach((b) => {
      const bm = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.45, 0.62),
        new THREE.MeshStandardMaterial({ map: textures.teakWood, roughness: 0.78 }),
      );
      bm.position.set(b.x, groundHeightAt(b.x, b.z) + 0.24, b.z);
      root.add(bm);
      interactables.push({
        id: b.id,
        labelTh: b.label,
        subLabelTh: 'กด [E] นั่งพักชมบรรยากาศล้านนา',
        x: b.x,
        y: groundHeightAt(b.x, b.z),
        z: b.z,
        radius: 2.4,
        kind: 'sit_seat',
      });
    });

    // Cozy Compact Community Weaving House at (22, -6) with 2 spacious looms + rich exterior Lanna decor
    const weavingHouse = buildCommunityWeavingHouse(textures, houseLights);
    const weaveBaseY = groundHeightAt(22, -6);
    weavingHouse.position.set(22, weaveBaseY, -6);
    root.add(weavingHouse);
    indoorRoofBounds.push({ minX: 18.0, maxX: 26.0, minZ: -9.2, maxZ: -2.8 });
    colliders.push({ x: 22, z: -8.9, rx: 3.8, rz: 0.4 });
    [
      [-2.0, -0.6],
      [2.0, -0.6],
    ].forEach(([lx, lz], idx) => {
      interactables.push({
        id: idx === 0 ? 'ws_weave_village' : `ws_weave_village_${idx + 1}`,
        labelTh: `กี่ทอผ้าล้านนา #${idx + 1} (บ้านทอผ้าชุมชน)`,
        subLabelTh: 'นั่งกี่ทอผ้าซิ่นตีนจก เลือกสีย้อมธรรมชาติรับค่าจ้าง',
        x: 22 + lx,
        y: weaveBaseY + 0.32,
        z: -6 + lz + 0.9,
        radius: 2.5,
        kind: 'workstation_weave',
        mesh: weavingHouse,
      });
    });

    // ธนาคารเวียงเหนือ (Wiang Nuea Bank) in village plaza at (-24, 15)
    const villageBank = buildLannaBankBuilding(textures, houseLights);
    const bankBaseY = groundHeightAt(-24, 15);
    villageBank.position.set(-24, bankBaseY, 15);
    root.add(villageBank);
    indoorRoofBounds.push({ minX: -28.4, maxX: -19.6, minZ: 12.0, maxZ: 18.0 });
    colliders.push(
      { x: -24, z: 12.3, rx: 4.3, rz: 0.35 },
      { x: -28.1, z: 14.9, rx: 0.35, rz: 2.8 },
      { x: -19.9, z: 14.9, rx: 0.35, rz: 2.8 },
    );
    interactables.push({
      id: 'village_bank',
      labelTh: 'ธนาคารเวียงเหนือ (ฝาก • ถอน • เติมเงินบัตร)',
      subLabelTh: 'กด [E] จัดการเงินสด เงินฝาก และยอดบัตรเดินทาง',
      x: -24,
      y: bankBaseY + 0.35,
      z: 18.2,
      radius: 4.2,
      kind: 'bank',
      mesh: villageBank,
    });

    // Grand Star-Pulling Raffle Fair Booth at (-16, -21) packed with prizes!
    const starFairBooth = buildStarFairBooth(textures, houseLights);
    starFairBooth.position.set(-16, groundHeightAt(-16, -21), -21);
    root.add(starFairBooth);
    colliders.push({ x: -16, z: -22.8, rx: 4.0, rz: 0.8 });
    interactables.push({
      id: 'ws_temple_fair',
      labelTh: 'ซุ้มสอยดาวงานวัด & จับฉลากรางวัลใหญ่',
      subLabelTh: 'ดึงดาวลุ้นตุ๊กตาช้างน้อย ผ้าซิ่น ชาดอย และรางวัลอีกเพียบ!',
      x: -16,
      y: 0,
      z: -19.2,
      radius: 4.0,
      kind: 'workstation_temple_fair',
      mesh: starFairBooth,
    });

    // Upgraded Walk-In Real Kitchen House: ครัวไม้สักล้านนา at (-11, -11)
    const kitchenHouse = buildTeakKitchenHouse(textures, houseLights);
    kitchenHouse.position.set(-11, groundHeightAt(-11, -11), -11);
    root.add(kitchenHouse);
    indoorRoofBounds.push({ minX: -15.3, maxX: -6.7, minZ: -14.4, maxZ: -7.6 });
    colliders.push(
      { x: -11, z: -14.3, rx: 4.3, rz: 0.32 },
      { x: -15.2, z: -11, rx: 0.32, rz: 3.4 },
      { x: -6.8, z: -11, rx: 0.32, rz: 3.4 },
      { x: -14.2, z: -7.7, rx: 1.0, rz: 0.32 },
      { x: -7.8, z: -7.7, rx: 1.0, rz: 0.32 },
    );
    interactables.push({
      id: 'ws_cook_village',
      labelTh: 'ครัวไม้สักล้านนา (ตำน้ำพริก & ทำอาหารเหนือ)',
      subLabelTh: 'เดินเข้ามาในครัวเลือกวัตถุดิบใส่ครกและลงมือตำ!',
      x: -11.4,
      y: 0.24,
      z: -9.6,
      radius: 3.4,
      kind: 'workstation_cook',
      mesh: kitchenHouse,
    });

    // Enterable Furnished Single-Story Multiplayer Claimable Houses aligned straight (rotY: 0)!
    const mpPlots: Array<{ houseId: string; floors: 1 | 2; x: number; z: number; rotY: number }> = [
      { houseId: 'mp_house_1f_west', floors: 1, x: -34, z: -26, rotY: 0 },
      { houseId: 'mp_house_2f_east', floors: 1, x: 32, z: -26, rotY: 0 },
    ];
    mpPlots.forEach((p) => {
      const mHouse = buildMultiplayerClaimHouse(p.floors, null, textures, houseLights);
      const py = groundHeightAt(p.x, p.z);
      mHouse.position.set(p.x, py, p.z);
      mHouse.rotation.y = p.rotY;
      root.add(mHouse);
      claimableHouses.push({ houseId: p.houseId, group: mHouse, floors: p.floors });
      mpClaimPlots.push({ ...p, baseY: py });
      indoorRoofBounds.push({ minX: p.x - 4.0, maxX: p.x + 4.0, minZ: p.z - 3.6, maxZ: p.z + 3.6 });
      // Solid outer walls leaving wide front doorway open
      colliders.push(
        { x: p.x, z: p.z - 3.4, rx: 3.8, rz: 0.3 },
        { x: p.x - 3.8, z: p.z, rx: 0.3, rz: 3.4 },
        { x: p.x + 3.8, z: p.z, rx: 0.3, rz: 3.4 },
      );

      const signPos = new THREE.Vector3(p.x, py + 0.35, p.z + 3.8);
      const bedPos = new THREE.Vector3(p.x - 2.1, py + 0.35, p.z - 1.5);

      interactables.push(
        {
          id: `claim_${p.houseId}`,
          labelTh: 'จับจองบ้านไม้สักชั้นเดียว (ออนไลน์)',
          subLabelTh: 'กด [E] เพื่อขึ้นป้ายชื่อเป็นเจ้าของบ้านและเข้าพักผ่อน!',
          x: signPos.x,
          y: signPos.y,
          z: signPos.z,
          radius: 3.4,
          kind: 'claim_house',
          refId: p.houseId,
          mesh: mHouse,
        },
        {
          id: `bed_${p.houseId}`,
          labelTh: 'เตียงนอนบ้านพัก (หลับข้ามเวลา)',
          subLabelTh: 'นอนพักผ่อนฟื้นฟูพลังงาน 100% และข้ามเวลา ๖ ชั่วโมง',
          x: bedPos.x,
          y: bedPos.y,
          z: bedPos.z,
          radius: 2.8,
          kind: 'house_bed',
          refId: p.houseId,
        },
      );
    });

    // Elephant Sanctuary at Northeast Meadow (30,-14) & (34,-17) near ควาญชัย
    const elephantMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.85 });
    [
      [30, -14],
      [34, -17],
    ].forEach(([ex, ez], idx) => {
      const el = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 1.4, 8, 12), elephantMat);
      body.rotation.x = Math.PI / 2;
      body.position.y = 1.45;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 12), elephantMat);
      head.position.set(0, 1.8, 1.1);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.25, 8), elephantMat);
      trunk.position.set(0, 1.25, 1.75);
      trunk.rotation.x = -0.35;
      [-0.7, 0.7].forEach((earX) => {
        const ear = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.75), elephantMat);
        ear.position.set(earX, 1.9, 0.95);
        el.add(ear);
      });
      [
        [-0.5, 0.6],
        [0.5, 0.6],
        [-0.5, -0.6],
        [0.5, -0.6],
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 1.3, 8), elephantMat);
        leg.position.set(lx, 0.65, lz);
        el.add(leg);
      });
      el.add(body, head, trunk);
      el.position.set(ex, groundHeightAt(ex, ez), ez);
      el.rotation.y = -0.8 + idx * 0.5;
      root.add(el);
      elephants.push(el);
    });

    const villageBodhi = buildSacredBodhiTree(trunkMat, textures);
    villageBodhi.position.set(-18, groundHeightAt(-18, -11), -11);
    root.add(villageBodhi);
    colliders.push({ x: -18, z: -11, rx: 1.25, rz: 1.25 });

    // Butterflies & Roaming Dogs in Village
    butterflies = buildButterflySwarm(isSoftwareGl ? 6 : 12);
    butterflies.forEach((b) => {
      root.add(b.group);
    });
    const dogV = buildPetDog(textures.contactShadow);
    dogV.root.position.set(6, 0, 10);
    root.add(dogV.root);
    roamingDogs.push({ rig: dogV, baseX: 6, baseZ: 10, phase: 0.4 });

    [
      [-28, 12],
      [26, 2],
    ].forEach(([bx, bz], idx) => {
      const cluster = idx % 2 === 0 ? buildBananaCluster() : buildBambooGrove();
      cluster.position.set(bx, groundHeightAt(bx, bz), bz);
      root.add(cluster);
    });
  } else if (zoneId === 'oldtown') {
    const plasterMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xffffff, roughness: 0.85 });

    // Paved continuous main avenue from Train Station -> Clock Tower -> Luxury Mall + spur to Observatory
    const otRoadMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.86 });
    const mainAve = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 56), otRoadMat);
    mainAve.position.set(0, 0.04, 4);
    const obsSpur = new THREE.Mesh(new THREE.BoxGeometry(20, 0.08, 4.4), otRoadMat);
    obsSpur.position.set(9, 0.04, 15.5);
    const bankSpur = new THREE.Mesh(new THREE.BoxGeometry(28, 0.08, 4.4), otRoadMat);
    bankSpur.position.set(-14, 0.04, 4);
    root.add(mainAve, obsSpur, bankSpur);

    // Distinct Heritage Shophouses — ALL single-story, 100% ENTERABLE & INTERACTIVE!
    const shopConfigs: Array<{
      id: string;
      title: string;
      facade: number;
      awning: number;
      kind: 'tea' | 'camera' | 'silver' | 'library';
      interactKind: 'tea_house' | 'camera_shop' | 'silver_shop' | 'library_books';
      subLabel: string;
    }> = [
      { id: 'ot_tea', title: 'โรงน้ำชาโบราณ', facade: 0xfef3c7, awning: 0x0f766e, kind: 'tea', interactKind: 'tea_house', subLabel: 'กด [E] รินชาและจิบชาหอมเติมพลังงาน!' },
      { id: 'ot_camera', title: 'ร้านกล้องฟิล์มเมืองเก่า', facade: 0xe0f2fe, awning: 0x1e3a5f, kind: 'camera', interactKind: 'camera_shop', subLabel: 'กด [E] ชมและเลือกซื้อกล้องฟิล์มสไตล์ญี่ปุ่น' },
      { id: 'ot_silver', title: 'ร้านเครื่องเงินล้านนา', facade: 0xfce7f3, awning: 0xbe123c, kind: 'silver', interactKind: 'silver_shop', subLabel: 'กด [E] ชมและซื้อเครื่องเงินดุนลายแท้' },
      { id: 'ot_library', title: 'ห้องสมุดเวียงเหนือ', facade: 0xdcfce7, awning: 0x1d4ed8, kind: 'library', interactKind: 'library_books', subLabel: 'กด [E] เปิดอ่านหนังสือตำนานและประวัติล้านนา' },
    ];
    for (let row = 0; row < 2; row++) {
      [-17, 17].forEach((sx, sideIdx) => {
        const sz = -10 + row * 12;
        if (Math.hypot(sx - hx, sz - hz) < 8) return;
        const cfgIdx = row * 2 + sideIdx;
        const cfgItem = shopConfigs[cfgIdx % shopConfigs.length];
        const shop = buildEnterableShophouse(
          cfgItem.title,
          cfgItem.facade,
          cfgItem.awning,
          cfgItem.kind,
          textures,
          houseLights,
        );
        shop.position.set(sx, 0, sz);
        shop.rotation.y = sideIdx === 0 ? Math.PI / 2 : -Math.PI / 2;
        root.add(shop);
        indoorRoofBounds.push({ minX: sx - 3.6, maxX: sx + 3.6, minZ: sz - 4.2, maxZ: sz + 4.2 });
        colliders.push(
          { x: sx + (sideIdx === 0 ? -3.45 : 3.45), z: sz, rx: 0.3, rz: 4.1 },
          { x: sx, z: sz - 4.1, rx: 3.6, rz: 0.3 },
          { x: sx, z: sz + 4.1, rx: 3.6, rz: 0.3 },
        );
        interactables.push({
          id: cfgItem.id,
          labelTh: cfgItem.title,
          subLabelTh: cfgItem.subLabel,
          x: sx + (sideIdx === 0 ? 1.8 : -1.8),
          y: 0.24,
          z: sz,
          radius: 3.6,
          kind: cfgItem.interactKind,
          mesh: shop,
        });
      });
    }

    // Sit-able promenade benches along Old Town square
    [-5.8, 5.8].forEach((bx, bi) => {
      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.45, 2.2),
        new THREE.MeshStandardMaterial({ map: textures.teakWood, roughness: 0.78 }),
      );
      bench.position.set(bx, 0.24, 10);
      root.add(bench);
      interactables.push({
        id: `ot_bench_${bi}`,
        labelTh: 'ม้านั่งชมเมืองเก่าและหอดูดาว',
        subLabelTh: 'กด [E] นั่งพักผ่อนริมถนนสายประวัติศาสตร์',
        x: bx,
        y: 0,
        z: 10,
        radius: 2.5,
        kind: 'sit_seat',
      });
    });

    // Relocated Landmark: หอดูดาวเวียงเหนือ placed RIGHT NEXT TO ห้องสมุดเวียงเหนือ (17, 2) -> (17, 15.5) facing promenade (-X)
    const observatory = buildObservatoryBuilding(textures, houseLights);
    observatory.position.set(17, 0, 15.5);
    observatory.rotation.y = -Math.PI / 2;
    root.add(observatory);
    indoorRoofBounds.push({ minX: 9.5, maxX: 24.5, minZ: 8.0, maxZ: 23.0 });
    colliders.push({ x: 23.0, z: 15.5, rx: 0.65, rz: 5.2 });
    interactables.push({
      id: 'oldtown_observatory',
      labelTh: 'หอดูดาวเวียงเหนือ (เปิดเฉพาะกลางคืน 18:30–05:30 น.)',
      subLabelTh: 'ข้างห้องสมุดเมืองเก่า • กด [E] ส่องกล้องดูดาว & รับของลับประจำฤดู!',
      x: 11.4,
      y: 0.58,
      z: 15.5,
      radius: 4.8,
      kind: 'observatory',
      mesh: observatory,
    });

    // ธนาคารเวียงเหนือ สาขาเวียงเก่า on LEFT side (-28, 4) facing promenade
    const otBank = buildLannaBankBuilding(textures, houseLights);
    otBank.position.set(-28, 0, 4);
    otBank.rotation.y = Math.PI / 2;
    root.add(otBank);
    indoorRoofBounds.push({ minX: -31.2, maxX: -24.8, minZ: -0.4, maxZ: 8.4 });
    colliders.push({ x: -30.8, z: 4, rx: 0.4, rz: 4.2 });
    interactables.push({
      id: 'oldtown_bank',
      labelTh: 'ธนาคารเวียงเหนือ (สาขาเวียงเก่า)',
      subLabelTh: 'กด [E] ฝาก • ถอน • เติมเงินบัตรเดินทาง',
      x: -24.4,
      y: 0.35,
      z: 4,
      radius: 4.2,
      kind: 'bank',
      mesh: otBank,
    });

    // VERY LARGE Grand Walk-in Luxury Shopping Mall (34m x 18m) at (0, -29)
    const mall = buildLuxuryMallBuilding(textures, houseLights);
    mall.position.set(0, 0, -29);
    root.add(mall);
    indoorRoofBounds.push({ minX: -17.2, maxX: 17.2, minZ: -38.2, maxZ: -19.8 });
    // Solid outer walls leaving grand 8.4m central arch doorway open!
    colliders.push(
      { x: 0, z: -37.8, rx: 17.0, rz: 0.45 },
      { x: -16.8, z: -29, rx: 0.45, rz: 9.0 },
      { x: 16.8, z: -29, rx: 0.45, rz: 9.0 },
      { x: -10.6, z: -20.2, rx: 6.4, rz: 0.4 },
      { x: 10.6, z: -20.2, rx: 6.4, rz: 0.4 },
    );

    // Register grand boutique interact points right in front of the Luxury Mall counters!
    const mallCounters: Array<{ id: string; x: number; z: number }> = [
      { id: 'ot_mall_fashion', x: -11.5, z: -31.8 },
      { id: 'ot_mall_restaurant', x: 0, z: -31.8 },
      { id: 'ot_mall_lifestyle', x: 11.5, z: -31.8 },
    ];
    mallCounters.forEach((mc) => {
      const st = STALLS.find((s) => s.id === mc.id);
      if (!st) return;
      interactables.push({
        id: `stall_${st.id}`,
        labelTh: st.nameTh,
        subLabelTh: `ภายในห้างหรูเวียงเหนือพลาซ่า • พนักงาน: ${st.ownerTh}`,
        x: mc.x,
        y: 0.32,
        z: mc.z,
        radius: 4.0,
        kind: 'stall',
        refId: st.id,
        mesh: mall,
      });
    });

    // Iconic Lanna Clock Tower Square at (0, -6) + Photo-Op Spots!
    const tower = new THREE.Group();
    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 2.0, 8), plasterMat);
    tBase.position.y = 1.0;
    const tShaft = new THREE.Mesh(new THREE.BoxGeometry(2.4, 7.0, 2.4), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.3 }));
    tShaft.position.y = 5.5;
    const tClock = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.55, 16), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
    tClock.rotation.x = Math.PI / 2;
    tClock.position.y = 7.6;
    const tSpire = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.0, 4), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 }));
    tSpire.rotation.y = Math.PI / 4;
    tSpire.position.y = 10.5;
    tower.add(tBase, tShaft, tClock, tSpire);
    tower.position.set(0, 0, -6);
    root.add(tower);
    colliders.push({ x: 0, z: -6, rx: 2.3, rz: 2.3 });

    // Street lamps along Old Town promenade
    [
      [-6.5, 12, true],
      [6.5, -10, false],
    ].forEach(([lx, lz, hasLight]) => {
      const lamp = buildStreetLamp(textures, Boolean(hasLight), houseLights);
      lamp.position.set(Number(lx), 0, Number(lz));
      if (Number(lx) > 0) lamp.rotation.y = Math.PI;
      root.add(lamp);
    });

    // Photo-Op Spot in front of Clock Tower & Shophouses
    const photoArch = new THREE.Mesh(
      new THREE.TorusGeometry(1.4, 0.12, 8, 18),
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.65 }),
    );
    photoArch.position.set(0, 1.8, 3);
    root.add(photoArch);
    interactables.push(
      {
        id: 'oldtown_photo_spot',
        labelTh: 'จุดถ่ายรูปเช็กอินเมืองเก่าเวียงเหนือ 📸',
        subLabelTh: 'เก็บภาพที่ระลึกคู่หอนาฬิกา & ห้างเวียงเหนือพลาซ่า',
        x: 0,
        y: 0,
        z: 3,
        radius: 3.2,
        kind: 'photo_spot',
        mesh: photoArch,
      },
      {
        id: 'ws_oldtown_safe',
        labelTh: 'ตู้เซฟร้านค้าเก่า & เสาเอกโบราณ',
        subLabelTh: 'ไขรหัส 3 หลักค้นพบเครื่องรางใต้เสาเอก',
        x: -8,
        y: 0,
        z: -6,
        radius: 3.2,
        kind: 'workstation_safe',
      },
      {
        id: 'ws_oldtown_radio',
        labelTh: 'สถานีวิทยุสื่อสารชุมชนโบราณ',
        subLabelTh: 'จูนความถี่กู้คืนวิทยุชุมชนตึกแถวเก่า',
        x: 8,
        y: 0,
        z: 6,
        radius: 3.2,
        kind: 'workstation_radio',
      },
    );
  } else if (zoneId === 'morning_market') {
    const mmLanternMat = new THREE.MeshStandardMaterial({
      map: textures.lanternGlow,
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.35,
    });
    for (let z = -16; z <= 16; z += 8) {
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 24, 6), new THREE.MeshBasicMaterial({ color: 0x334155 }));
      wire.rotation.z = Math.PI / 2;
      wire.position.set(0, 4.6, z);
      root.add(wire);
      for (let x = -8; x <= 8; x += 4) {
        const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.46, 8), mmLanternMat);
        lantern.position.set(x, 4.35, z);
        root.add(lantern);
      }
      if (z === -8 || z === 0 || z === 8) {
        const mLight = new THREE.PointLight(0xfde68a, 1.4, 15);
        mLight.position.set(0, 4.1, z);
        root.add(mLight);
        houseLights.push(mLight);
      }
    }

    // Festive Morning Market Pennants & Bamboo Produce Crates for authentic local atmosphere
    const flagCols = [0xf59e0b, 0xef4444, 0xfef08a, 0x22c55e, 0x38bdf8];
    for (let z = -12; z <= 12; z += 12) {
      for (let i = -3; i <= 3; i++) {
        const pennant = new THREE.Mesh(
          new THREE.ConeGeometry(0.28, 0.55, 3),
          new THREE.MeshBasicMaterial({ color: flagCols[(i + 7) % flagCols.length], side: THREE.DoubleSide }),
        );
        pennant.rotation.x = Math.PI;
        pennant.position.set(i * 2.1, 4.9, z);
        root.add(pennant);
      }
    }
    // Folding Umbrella Train Market (ตลาดร่มหุบ): Railway track straight down center (x = 0)!
    const mmTrack = buildRailwayTrackSegment(58, textures);
    mmTrack.rotation.y = Math.PI / 2;
    mmTrack.position.set(0, 0.01, 0);
    root.add(mmTrack);

    // Crossing Warning Signal Poles & Blinking Lights
    const warningLights: THREE.Mesh[] = [];
    [
      [-2.8, -18],
      [2.8, 18],
    ].forEach(([wx, wz]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.8, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      pole.position.set(wx, 1.9, wz);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.44, 0.24), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
      box.position.set(wx, 3.55, wz);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      lamp.position.set(wx, 3.55, wz + (wz > 0 ? 0.16 : -0.16));
      warningLights.push(lamp);
      root.add(pole, box, lamp);
    });

    // Animated Folding-Market Train passing smoothly through center aisle
    const mTrain = new THREE.Group();
    const locoBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 2.35, 5.4),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.38, metalness: 0.32 }),
    );
    locoBody.position.set(0, 1.55, 0);
    const locoStripe = new THREE.Mesh(
      new THREE.BoxGeometry(1.96, 0.35, 5.45),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.32 }),
    );
    locoStripe.position.set(0, 1.25, 0);
    const locoRoof = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 0.26, 5.5),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 }),
    );
    locoRoof.position.set(0, 2.82, 0);
    const headlamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    headlamp.position.set(0, 1.9, 2.75);
    const coach = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 2.2, 5.0),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 }),
    );
    coach.position.set(0, 1.48, -5.8);
    const coachBand = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.42, 5.05),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 }),
    );
    coachBand.position.set(0, 1.45, -5.8);
    mTrain.add(locoBody, locoStripe, locoRoof, headlamp, coach, coachBand);
    mTrain.position.set(0, 0.14, -30);
    root.add(mTrain);
    marketTrain = { group: mTrain, warningLights, z: -30, speed: 5.5 };

    // 6 Long Wooden Dining Tables neatly flanking the railway track — ALL truly sit-able!
    [
      [-4.8, -11],
      [-4.8, -2.5],
      [-4.8, 6.5],
      [4.8, -11],
      [4.8, -2.5],
      [4.8, 6.5],
    ].forEach(([tx, tz], ti) => {
      const tbl = buildLongWoodenDiningTable(textures, true);
      tbl.position.set(tx, 0, tz);
      root.add(tbl);
      colliders.push({ x: tx, z: tz, rx: 1.45, rz: 0.45 });
      interactables.push({
        id: `mm_seat_${ti}`,
        labelTh: `โต๊ะไม้นั่งกินอาหารตลาดร่มหุบ #${ti + 1}`,
        subLabelTh: 'กดนั่งพักกินหมูปิ้ง-โจ๊กร้อนๆ ชมรถไฟผ่านกลางตลาด',
        x: tx,
        y: 0,
        z: tz + 0.9,
        radius: 2.5,
        kind: 'sit_seat',
      });
    });

    // Public Restroom at North-West Corner
    const restroom = buildPublicRestroom(textures);
    restroom.position.set(-18, 0, -24);
    root.add(restroom);
    colliders.push({ x: -18, z: -24, rx: 2.5, rz: 2.1 });
    interactables.push({
      id: 'mm_restroom',
      labelTh: 'ห้องน้ำสาธารณะกาดเช้า',
      subLabelTh: 'เข้าห้องน้ำล้างหน้าเติมพลังสดชื่น +25%',
      x: -18,
      y: 0,
      z: -21.8,
      radius: 3.2,
      kind: 'public_restroom',
      mesh: restroom,
    });

    // Claimable Empty Stalls flanking the railway track so players can sell safely without blocking train!
    [
      { id: 'mm_own_stall_1', x: -5.2, z: -16 },
      { id: 'mm_own_stall_2', x: 5.2, z: 16 },
    ].forEach((s) => {
      const emptyStall = buildStallMesh('#0ea5e9', textures, undefined, 'แผงว่างให้เช่าขายของเอง', 'กดเพื่อนำของในกระเป๋าวางขาย!');
      emptyStall.position.set(s.x, 0, s.z);
      root.add(emptyStall);
      interactables.push({
        id: s.id,
        labelTh: 'แผงค้าว่างให้เปิดร้านเอง',
        subLabelTh: 'นำอาหาร ผ้าทอ หรือสินค้าในกระเป๋ามาตั้งขายทำกำไร!',
        x: s.x,
        y: 0,
        z: s.z + 2.2,
        radius: 3.2,
        kind: 'claim_stall',
        refId: s.id,
        mesh: emptyStall,
      });
    });

    // Standout "ข้าวเหนียวหมูปิ้งเตาถ่าน" Showcase Stall with Grill Rack & Animated Smoke Puffs!
    const mooPing = buildMooPingShowcaseStall(textures);
    mooPing.group.position.set(-7.2, 0, 12);
    mooPing.group.rotation.y = Math.PI / 2;
    root.add(mooPing.group);
    smokePuffs.push(...mooPing.smokePuffs);
    colliders.push({ x: -7.2, z: 12, rx: 1.4, rz: 2.8 });
    interactables.push({
      id: 'mm_mooping_showcase',
      labelTh: 'ข้าวเหนียวหมูปิ้งเตาถ่าน 🔥',
      subLabelTh: 'ซื้อหมูปิ้งข้าวเหนียวร้อนๆ (อาหารเช้า & ของฝากกาดเช้า)',
      x: -5.2,
      y: 0,
      z: 12,
      radius: 3.4,
      kind: 'stall',
      refId: 'mm_mooping',
      mesh: mooPing.group,
    });

    // Riverside Lake & 2 Bobbing Floating Houses (เรือนแพริมน้ำ) on East Waterfront
    const lake = new THREE.Mesh(new THREE.BoxGeometry(19, 0.16, 40), waterMat);
    lake.position.set(27.5, -0.02, 0);
    root.add(lake);
    waterSurfaces.push(lake);
    colliders.push({ x: 27.5, z: 0, rx: 8.6, rz: 19.2 });

    [
      { label: 'เรือนแพชมสายน้ำ #๑', x: 26.5, z: -7.5, phase: 0 },
      { label: 'เรือนแพกาแฟริมน้ำ #๒', x: 26.5, z: 7.5, phase: 2.1 },
    ].forEach((fh) => {
      const fHouse = buildFloatingHouse(fh.label, textures, houseLights);
      fHouse.position.set(fh.x, 0.08, fh.z);
      fHouse.rotation.y = -Math.PI / 2;
      root.add(fHouse);
      floatingHouses.push({ mesh: fHouse, baseY: 0.08, phase: fh.phase });
    });

    interactables.push({
      id: 'mm_floating_house_photo',
      labelTh: 'จุดถ่ายภาพเรือนแพริมน้ำ 📸',
      subLabelTh: 'ประทับตรา Passport เวียงเหนือ — เรือนแพ',
      x: 17.5,
      y: 0,
      z: 0,
      radius: 4.5,
      kind: 'photo_spot',
    });
  } else if (zoneId === 'night_market') {
    const lColors = [0xfef08a, 0xf43f5e, 0xf97316, 0x38bdf8, 0xa855f7, 0x22c55e];
    for (let i = 0; i < 32; i++) {
      const lx = -7 + (i % 4) * 4.6;
      const lz = -16 + Math.floor(i / 4) * 4.5;
      const lan = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.25, 0.62, 10),
        new THREE.MeshStandardMaterial({ color: lColors[i % lColors.length], emissive: lColors[i % lColors.length], emissiveIntensity: 1.3 }),
      );
      lan.position.set(lx, 5.2, lz);
      root.add(lan);
      lanterns.push({ mesh: lan, baseY: 5.2, speed: 0, phase: i * 0.4 });
    }
    [
      [-7.5, 14, true],
      [7.5, 2, false],
    ].forEach(([lx, lz, hasLight]) => {
      const lamp = buildStreetLamp(textures, Boolean(hasLight), houseLights);
      lamp.position.set(Number(lx), 0, Number(lz));
      if (Number(lx) > 0) lamp.rotation.y = Math.PI;
      root.add(lamp);
    });

    // 4 Long Wooden Dining Tables + 3 Low Bamboo Khantoke Chill-Out Mats — ALL truly sit-able!
    [
      [-4.2, -5],
      [4.2, -5],
      [-4.2, 4],
      [4.2, 4],
    ].forEach(([tx, tz], ti) => {
      const tbl = buildLongWoodenDiningTable(textures, true);
      tbl.position.set(tx, 0, tz);
      root.add(tbl);
      colliders.push({ x: tx, z: tz, rx: 1.4, rz: 0.45 });
      interactables.push({
        id: `nm_table_seat_${ti}`,
        labelTh: `โต๊ะอาหารถนนคนเดิน #${ti + 1}`,
        subLabelTh: 'กด [E] นั่งทานขันโตกฟังเพลงสด',
        x: tx,
        y: 0,
        z: tz + 0.85,
        radius: 2.5,
        kind: 'sit_seat',
      });
    });
    [-2.5, 2.5, 7.5].forEach((kz, ki) => {
      const chill = buildLowKhantokeChillTable(textures);
      chill.position.set(0, 0, kz);
      root.add(chill);
      interactables.push({
        id: `nm_khantoke_seat_${ki}`,
        labelTh: `เสื่อขันโตกนั่งชิลกลางตลาด #${ki + 1}`,
        subLabelTh: 'กด [E] นั่งพับเพียบชิลๆ ใต้โคมยี่เป็ง',
        x: 0,
        y: 0,
        z: kz + 1.0,
        radius: 2.5,
        kind: 'sit_seat',
      });
    });

    // Live Singer & Audition Stage at North End (0, -14)
    const stage = buildLiveSingerStage(textures, houseLights);
    stage.position.set(0, 0, -14);
    root.add(stage);

    carousel = new THREE.Group();
    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.5, 16), new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35 }));
    cBase.position.y = 0.25;
    const cPole = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 5.2, 12), new THREE.MeshStandardMaterial({ color: 0xfef3c7, metalness: 0.5 }));
    cPole.position.y = 2.6;
    const cTop = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.0, 16), new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.45 }));
    cTop.position.y = 5.6;
    carousel.add(cBase, cPole, cTop);
    for (let h = 0; h < 6; h++) {
      const ang = (h / 6) * Math.PI * 2;
      const horse = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.7, 6, 8), new THREE.MeshStandardMaterial({ color: lColors[h % lColors.length], roughness: 0.4 }));
      horse.rotation.x = Math.PI / 2;
      horse.position.set(Math.cos(ang) * 2.8, 1.8, Math.sin(ang) * 2.8);
      horse.rotation.z = -ang;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.4, 6), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8 }));
      rod.position.set(Math.cos(ang) * 2.8, 2.7, Math.sin(ang) * 2.8);
      carousel.add(horse, rod);
    }
    carousel.position.set(-14, 0, -24);
    root.add(carousel);

    const ferrisBase = new THREE.Group();
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 11, 8), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
    legL.position.set(-2.5, 5.0, 0);
    legL.rotation.z = -0.22;
    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 11, 8), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
    legR.position.set(2.5, 5.0, 0);
    legR.rotation.z = 0.22;
    ferrisWheel = new THREE.Group();
    ferrisWheel.position.set(0, 9.2, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.22, 8, 24), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.5 }));
    ferrisWheel.add(rim);
    for (let g = 0; g < 8; g++) {
      const ang = (g / 8) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 13, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      spoke.rotation.z = ang;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 1.1), new THREE.MeshStandardMaterial({ color: lColors[g % lColors.length], roughness: 0.4 }));
      cabin.position.set(Math.cos(ang) * 6.5, Math.sin(ang) * 6.5, 0);
      ferrisWheel.add(spoke, cabin);
    }
    ferrisBase.add(legL, legR, ferrisWheel);
    ferrisBase.position.set(14, 0, -25);
    root.add(ferrisBase);

    interactables.push(
      {
        id: 'ws_night_audition',
        labelTh: 'ออดิชั่นนักร้องเวทีสดถนนคนเดิน 🎤',
        subLabelTh: 'ทดสอบจังหวะขึ้นร้องบนเวทีรับค่าตัว & ชื่อเสียง!',
        x: 0,
        y: 0,
        z: -10.5,
        radius: 3.6,
        kind: 'workstation_singer',
        mesh: stage,
      },
      {
        id: 'ws_night_rhythm',
        labelTh: 'เวทีดนตรีพื้นเมืองสะล้อ-ซึง (มินิเกมดนตรี)',
        subLabelTh: 'เล่นจังหวะล้านนาสุดน่ารักชิงรางวัลใหญ่',
        x: 0,
        y: 0,
        z: 10,
        radius: 3.4,
        kind: 'workstation_rhythm',
      },
      {
        id: 'ws_night_eggs',
        labelTh: 'ซุ้มตักไข่ปลาถนนคนเดิน',
        subLabelTh: 'ร่วมสนุกซุ้มงานเทศกาลลุ้นรับตุ๊กตาช้างน้อย',
        x: -10,
        y: 0,
        z: -14,
        radius: 3.2,
        kind: 'workstation_temple_fair',
      },
      {
        id: 'ws_night_carousel',
        labelTh: 'ม้าหมุนแสงไฟเวียงเหนือ 🎠 (ขึ้นเล่นได้!)',
        subLabelTh: 'กด [E] ขึ้นขี่ม้าหมุน พร้อมชวนเพื่อนหรือชาวบ้านมาเล่นด้วยกัน!',
        x: -14,
        y: 0,
        z: -18.8,
        radius: 4.2,
        kind: 'ride_carousel',
        mesh: carousel,
      },
      {
        id: 'ws_night_ferris',
        labelTh: 'ชิงช้าสวรรค์ชมเมือง 🎡 (ขึ้นเล่นได้!)',
        subLabelTh: 'กด [E] ขึ้นกระเช้าชิงช้าสวรรค์ ชมวิวกลางคืนกับเพื่อน!',
        x: 14,
        y: 0,
        z: -18.8,
        radius: 4.2,
        kind: 'ride_ferris',
        mesh: ferrisBase,
      },
    );
  } else if (zoneId === 'homestay') {
    // Distinct Valley Resort Atmosphere: Lush Green Cliff + Waterfall Cascade + Walkable Resort Cabins w/ Sleepable Beds + Cafe
    const hsRockMat = new THREE.MeshStandardMaterial({ map: textures.mountainRock, color: 0x3a8750, roughness: 0.88 });
    const hsMossMat = new THREE.MeshStandardMaterial({ map: textures.mountainRock, color: 0x4ea15e, roughness: 0.84 });
    const cliff = new THREE.Mesh(new THREE.BoxGeometry(18, 16, 8), hsRockMat);
    cliff.position.set(5, 7, -30);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(8, 2.2, 3.2), hsMossMat);
    crest.position.set(4, 14.2, -25.4);
    const basinPoolY = groundHeightAt(4, -24) + 0.16;
    const valleyFalls = new THREE.Mesh(
      new THREE.PlaneGeometry(5.0, 14.5 - basinPoolY),
      new THREE.MeshBasicMaterial({ map: textures.waterfallFoam, transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
    );
    valleyFalls.position.set(4, basinPoolY + (14.5 - basinPoolY) / 2, -24.6);
    const splashPool = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 0.25, 18), waterMat);
    splashPool.position.set(4, basinPoolY - 0.05, -24);
    const splashFoam = new THREE.Mesh(
      new THREE.RingGeometry(1.0, 2.4, 16),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
    );
    splashFoam.rotation.x = -Math.PI / 2;
    splashFoam.position.set(4, basinPoolY + 0.12, -24.2);
    root.add(cliff, crest, valleyFalls, splashPool, splashFoam);
    waterfalls.push(valleyFalls);
    waterSurfaces.push(splashPool);

    // 3 Walkable Resort Wooden Cabins with Sleepable Beds inside (NO blocking colliders!)
    [
      { id: 'hs_cabin_1', x: 16, z: 6, rotY: -Math.PI * 0.45 },
      { id: 'hs_cabin_2', x: 18, z: -2, rotY: -Math.PI * 0.5 },
      { id: 'hs_cabin_3', x: -20, z: 12, rotY: Math.PI * 0.35 },
    ].forEach((c, idx) => {
      const cabin = buildMultiplayerClaimHouse(1, `บ้านพักรีสอร์ท #${idx + 1}`, textures, houseLights);
      const cy = groundHeightAt(c.x, c.z);
      cabin.position.set(c.x, cy, c.z);
      cabin.rotation.y = c.rotY;
      root.add(cabin);
      mpClaimPlots.push({ houseId: c.id, floors: 1, x: c.x, z: c.z, rotY: c.rotY, baseY: cy });

      const bedPos = new THREE.Vector3(-2.1, 0.35, -1.5)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), c.rotY)
        .add(new THREE.Vector3(c.x, cy, c.z));
      interactables.push({
        id: `bed_${c.id}`,
        labelTh: `เตียงนอนบ้านพักโฮมสเตย์ #${idx + 1} (หลับข้ามเวลา)`,
        subLabelTh: 'นอนพักผ่อนกลางหุบเขา ฟื้นฟูพลัง 100% ข้ามเวลา ๖ ชั่วโมง',
        x: bedPos.x,
        y: bedPos.y,
        z: bedPos.z,
        radius: 2.9,
        kind: 'house_bed',
        refId: c.id,
      });
    });

    // Easy-Enter Large 2-Story Resort Cafe at (-10, 10)
    const grandCafe = buildGrandHomestayCafe(textures, houseLights);
    grandCafe.position.set(-10, groundHeightAt(-10, 10), 10);
    root.add(grandCafe);

    // Terraced tea/coffee bushes + Mountain Stream + Bridge + Street Lamps
    for (let t = 0; t < 18; t++) {
      const tx = -24 + (t % 6) * 5;
      const tz = -6 + Math.floor(t / 6) * 6;
      if (Math.hypot(tx + 10, tz - 10) < 6) continue;
      const bush = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 }));
      bush.scale.set(1.5, 0.7, 1.1);
      bush.position.set(tx, groundHeightAt(tx, tz) + 0.5, tz);
      root.add(bush);
    }

    const stream = buildConformedStreamMesh(5.0, 56, 4, 2, groundHeightAt, waterMat, 0.18);
    root.add(stream);
    waterSurfaces.push(stream);

    const hsBridge = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.25, 3.4), new THREE.MeshStandardMaterial({ map: textures.teakWood, roughness: 0.8 }));
    hsBridge.position.set(4, groundHeightAt(4, -2) + 0.5, -2);
    root.add(hsBridge);

    [
      [-3.5, 11, true],
      [8.5, -2, false],
    ].forEach(([lx, lz, hasLight]) => {
      const lamp = buildStreetLamp(textures, Boolean(hasLight), houseLights);
      lamp.position.set(Number(lx), groundHeightAt(Number(lx), Number(lz)), Number(lz));
      root.add(lamp);
    });

    // Hot Springs
    const rockMat = new THREE.MeshStandardMaterial({ map: textures.mountainRock, color: 0x52796f, roughness: 0.86 });
    const springRing = new THREE.Mesh(new THREE.TorusGeometry(4.8, 0.75, 8, 20), rockMat);
    springRing.rotation.x = Math.PI / 2;
    springRing.position.set(15, groundHeightAt(15, -14) + 0.35, -14);
    const springWater = new THREE.Mesh(new THREE.CircleGeometry(4.5, 20), new THREE.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x0d9488, emissiveIntensity: 0.25, roughness: 0.15 }));
    springWater.rotation.x = -Math.PI / 2;
    springWater.position.set(15, groundHeightAt(15, -14) + 0.4, -14);
    root.add(springRing, springWater);

    const steamGeo = new THREE.BufferGeometry();
    const steamCount = 60;
    const steamPos = new Float32Array(steamCount * 3);
    for (let i = 0; i < steamCount; i++) {
      steamPos[i * 3] = 15 + (Math.random() - 0.5) * 6;
      steamPos[i * 3 + 1] = groundHeightAt(15, -14) + 0.6 + Math.random() * 4;
      steamPos[i * 3 + 2] = -14 + (Math.random() - 0.5) * 6;
    }
    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
    steamParticles = new THREE.Points(
      steamGeo,
      new THREE.PointsMaterial({ color: 0xf8fafc, size: 0.65, transparent: true, opacity: 0.45, depthWrite: false }),
    );
    root.add(steamParticles);

    const hsTungCols = [0x059669, 0xf59e0b, 0xe11d48, 0x0ea5e9];
    [
      [-6.5, 6],
      [-1.5, 6],
      [10, -14],
      [18.5, -14],
    ].forEach(([tx, tz], ti) => {
      const tung = buildTungBanner(hsTungCols[ti % hsTungCols.length]);
      tung.position.set(tx, groundHeightAt(tx, tz), tz);
      root.add(tung);
      tungs.push({ mesh: tung, phase: ti * 0.85 });
    });

    butterflies = buildButterflySwarm(isSoftwareGl ? 6 : 12);
    butterflies.forEach((b) => {
      root.add(b.group);
    });

    interactables.push(
      {
        id: 'ws_homestay_spring',
        labelTh: 'บ่อน้ำพุร้อนธรรมชาติ (แช่ฟื้นฟูพลัง 100%)',
        subLabelTh: 'อบอุ่นผ่อนคลายกลางหุบเขา',
        x: 15,
        y: groundHeightAt(15, -14),
        z: -14,
        radius: 4.5,
        kind: 'hotspring',
      },
      {
        id: 'ws_homestay_harvest',
        labelTh: 'ไร่ชาอู่หลงและกาแฟดอย (เก็บเกี่ยว)',
        subLabelTh: 'เก็บใบชาและเมล็ดกาแฟสด',
        x: -14,
        y: groundHeightAt(-14, -2),
        z: -2,
        radius: 3.8,
        kind: 'harvest_crop',
      },
    );

    // === HOMESTAY HUB: Bike Rental Shop moved to EAST apron (14.5, 19.5) so it NEVER blocks the Valley Cafe (-10, 10)! ===
    const rentalShop = buildBikeBoatRentalShop(textures, houseLights);
    rentalShop.position.set(14.5, groundHeightAt(14.5, 19.5), 19.5);
    root.add(rentalShop);
    indoorRoofBounds.push({ minX: 10.4, maxX: 18.6, minZ: 16.6, maxZ: 22.4 });
    colliders.push({ x: 14.5, z: 17.0, rx: 4.0, rz: 0.4 });
    interactables.push({
      id: 'homestay_bike_boat_rental',
      labelTh: 'ร้านเช่าจักรยาน & ท่าเรือพายโฮมสเตย์ (ลุงสมพงษ์)',
      subLabelTh: 'จักรยาน ๒๔ ชม. • เรือพาย 06:00–20:00 น. • ภารกิจจักรยาน ๕ แบบ!',
      x: 14.5,
      y: groundHeightAt(14.5, 22.5),
      z: 22.5,
      radius: 4.2,
      kind: 'bike_rental',
      mesh: rentalShop,
    });

    // Boat Rental Dock & 2 Wooden Rowboats on the Homestay Riverbank
    const dockMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, roughness: 0.8 });
    const dock = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.28, 3.8), dockMat);
    const dy = groundHeightAt(8.5, 2.2) + 0.24;
    dock.position.set(8.5, dy, 2.2);
    root.add(dock);
    [-1.4, 1.4].forEach((bxOff, bi) => {
      const boat = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.32, 2.4), new THREE.MeshStandardMaterial({ color: bi === 0 ? 0x92400e : 0x0f766e, roughness: 0.7 }));
      hull.position.y = 0.16;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.4), dockMat);
      seat.position.set(0, 0.34, 0);
      boat.add(hull, seat);
      boat.position.set(8.5 + bxOff * 1.4, dy - 0.1, 4.4);
      root.add(boat);
    });
    interactables.push({
      id: 'hs_dock_seat',
      labelTh: 'ม้านั่งท่าเรือพายโฮมสเตย์',
      subLabelTh: 'กด [E] นั่งห้อยขาริมน้ำชมเรือพาย',
      x: 9.8,
      y: groundHeightAt(9.8, 2.2),
      z: 2.2,
      radius: 2.8,
      kind: 'sit_seat',
    });

    // Integrated Flower Garden Beds & Pink Rose Arch raised cleanly ON DRY LAND (clear of stream x ∈ [0.6, 7.4]!)
    const hsBedColors = [0xec4899, 0xa855f7, 0xfacc15, 0x38bdf8, 0xf43f5e, 0xf97316];
    [
      { x: -18, z: -12 },
      { x: -9, z: -12 },
      { x: 12.5, z: 13.5 },
      { x: 19.5, z: 13.5 },
    ].forEach((bed, bi) => {
      const by = groundHeightAt(bed.x, bed.z) + 0.08;
      const soil = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.3, 3.8),
        new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 }),
      );
      soil.position.set(bed.x, by + 0.15, bed.z);
      root.add(soil);
      const bMat = new THREE.MeshStandardMaterial({ color: hsBedColors[bi % hsBedColors.length], roughness: 0.55 });
      for (let rx = -1.6; rx <= 1.6; rx += 1.05) {
        for (let rz = -1.1; rz <= 1.1; rz += 1.1) {
          const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), bMat);
          bloom.scale.y = 0.72;
          bloom.position.set(bed.x + rx, by + 0.44, bed.z + rz);
          root.add(bloom);
        }
      }
      interactables.push({
        id: `hs_pick_flower_${bi}`,
        labelTh: bi % 2 === 0 ? 'เก็บดอกลาเวนเดอร์สายหมอก' : 'เก็บดอกดาวเรืองทองคำ',
        subLabelTh: 'เก็บใส่ตะกร้าแล้วนำไปแลกรางวัลกับ NPC ได้',
        x: bed.x,
        y: by,
        z: bed.z + 2.1,
        radius: 3.0,
        kind: 'pick_flower',
        refId: bi % 2 === 0 ? 'lavender_mist' : 'marigold_sun',
      });
    });

    // 3 Lost Items placed strictly on DRY LAND around the Homestay flower garden
    HOMESTAY_LOST_ITEMS.forEach((lost) => {
      const ly = groundHeightAt(lost.x, lost.z);
      const grp = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28, 1),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(lost.colorHex),
          emissive: new THREE.Color(lost.colorHex),
          emissiveIntensity: 0.9,
          roughness: 0.25,
        }),
      );
      box.position.y = 0.52;
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.32, 0.45, 18),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }),
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 0.08;
      grp.add(box, halo);
      grp.position.set(lost.x, ly, lost.z);
      root.add(grp);
      homestayLostMeshes[lost.id] = grp;
      interactables.push({
        id: `hs_lost_${lost.id}`,
        labelTh: `✨ เก็บของหาย: ${lost.nameTh}`,
        subLabelTh: lost.clueTh,
        x: lost.x,
        y: ly,
        z: lost.z,
        radius: 3.2,
        kind: 'homestay_lost_item',
        refId: lost.id,
        mesh: grp,
      });
    });

    const hsRoseArch = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.26, 10, 22, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.3 }),
    );
    hsRoseArch.position.set(16, groundHeightAt(16, 10.2) + 0.25, 10.2);
    root.add(hsRoseArch);

    // Cafe veranda bench (sit-able!)
    const cafeBench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.62), dockMat);
    cafeBench.position.set(-10, groundHeightAt(-10, 14.5) + 0.24, 14.5);
    root.add(cafeBench);
    interactables.push({
      id: 'hs_cafe_bench',
      labelTh: 'เก้าอี้ไม้หน้าร้านกาแฟโฮมสเตย์',
      subLabelTh: 'กด [E] นั่งจิบกาแฟชมสวนดอกไม้',
      x: -10,
      y: groundHeightAt(-10, 14.5),
      z: 14.5,
      radius: 2.5,
      kind: 'sit_seat',
    });

    // 2 Stray Guest Rental Bikes placed inside Homestay grounds for easy Bike Retrieval Quest
    [
      { id: 'guest_bike_temple', x: 11.5, z: -6.5, label: 'จักรยานเช่าที่จอดทิ้งไว้ริมน้ำพุร้อน' },
      { id: 'guest_bike_station', x: -5.5, z: 24.5, label: 'จักรยานเช่าที่จอดทิ้งไว้สถานีโฮมสเตย์ริมน้ำ' },
    ].forEach((gb) => {
      const bikeProp = new THREE.Group();
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
      const frameMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.25 });
      [-0.45, 0.45].forEach((wx) => {
        const w = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 8, 14), tireMat);
        w.position.set(wx, 0.34, 0);
        bikeProp.add(w);
      });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 0.09), frameMat);
      bar.position.set(0, 0.66, 0);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      glow.position.set(0, 1.35, 0);
      bikeProp.add(bar, glow);
      bikeProp.position.set(gb.x, groundHeightAt(gb.x, gb.z), gb.z);
      root.add(bikeProp);
      interactables.push({
        id: gb.id,
        labelTh: gb.label,
        subLabelTh: 'กด [E] เก็บจักรยานเช่าคืนร้านลุงสมพงษ์!',
        x: gb.x,
        y: groundHeightAt(gb.x, gb.z),
        z: gb.z,
        radius: 3.0,
        kind: 'guest_bike',
        refId: gb.id,
        mesh: bikeProp,
      });
    });

    // 3 Rideable Bicycles parked right in front of the Homestay!
    [
      { id: 'hs_bike_1', color: '#0284c7', label: 'จักรยานฟ้าโฮมสเตย์', x: -3.2, z: 12.2 },
      { id: 'hs_bike_2', color: '#ec4899', label: 'จักรยานชมพูโฮมสเตย์', x: -1.4, z: 12.2 },
      { id: 'hs_bike_3', color: '#16a34a', label: 'จักรยานเขียวโฮมสเตย์', x: 0.4, z: 12.2 },
    ].forEach((b) => {
      const bikeMesh = buildRideableBicycleMesh(b.color);
      const by = groundHeightAt(b.x, b.z);
      bikeMesh.position.set(b.x, by, b.z);
      bikeMesh.rotation.y = Math.PI;
      root.add(bikeMesh);
      interactables.push({
        id: b.id,
        labelTh: `🚲 ${b.label} (กดขึ้นปั่น!)`,
        subLabelTh: 'ปั่นชมสวนดอกไม้ ริมน้ำ หรือไปตลาดกาดเช้า!',
        x: b.x,
        y: by,
        z: b.z,
        radius: 2.6,
        kind: 'ride_bicycle',
        refId: b.color,
        mesh: bikeMesh,
      });
    });
  } else if (zoneId === 'flower_garden') {
    // Scenic 8th Zone: สวนดอกไม้เวียงเหนือ (Wiang Nuea Flower Garden)
    const pathMat = new THREE.MeshStandardMaterial({ map: textures.cobblestone, color: 0xfef3c7, roughness: 0.8 });
    const mainWalk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 48), pathMat);
    mainWalk.position.set(0, 0.04, 4);
    const crossWalk = new THREE.Mesh(new THREE.BoxGeometry(40, 0.08, 4.4), pathMat);
    crossWalk.position.set(0, 0.04, 0);
    root.add(mainWalk, crossWalk);

    // Central Lotus Pond & Floral Gazebo Photo-Op!
    const lotusPond = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 0.2, 24), waterMat);
    lotusPond.position.set(0, 0.05, -14);
    root.add(lotusPond);
    waterSurfaces.push(lotusPond);
    for (let li = 0; li < 10; li++) {
      const a = (li / 10) * Math.PI * 2;
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.65, 0.04, 12),
        new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 }),
      );
      pad.position.set(Math.cos(a) * 5.8, 0.16, -14 + Math.sin(a) * 5.8);
      const lotus = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.36, 7),
        new THREE.MeshStandardMaterial({ color: li % 2 === 0 ? 0xf472b6 : 0xfbcfe8, roughness: 0.45 }),
      );
      lotus.position.set(Math.cos(a) * 5.8, 0.34, -14 + Math.sin(a) * 5.8);
      root.add(pad, lotus);
    }

    const gazebo = buildFlowerGardenGazebo(textures, houseLights);
    gazebo.position.set(0, 0, -14);
    root.add(gazebo);
    indoorRoofBounds.push({ minX: -4.4, maxX: 4.4, minZ: -18.4, maxZ: -9.6 });

    // Colorful Panoramic Flowerbeds (Cosmos, Lavender, Marigold, Hydrangea)
    const bedColors = [0xec4899, 0xa855f7, 0xfacc15, 0x38bdf8, 0xf43f5e, 0xf97316, 0x34d399];
    for (let side = -1; side <= 1; side += 2) {
      for (let row = 0; row < 4; row++) {
        const bx = side * (8.5 + (row % 2) * 7.0);
        const bz = -4 + Math.floor(row / 2) * 10 + 4;
        const soil = new THREE.Mesh(
          new THREE.BoxGeometry(5.6, 0.18, 7.2),
          new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.92 }),
        );
        soil.position.set(bx, 0.09, bz);
        root.add(soil);
        const bloomColor = bedColors[(row + (side > 0 ? 3 : 0)) % bedColors.length];
        const bloomMat = new THREE.MeshStandardMaterial({ color: bloomColor, roughness: 0.55 });
        for (let r = -2; r <= 2; r++) {
          for (let c = -1; c <= 1; c++) {
            const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), bloomMat);
            tuft.scale.y = 0.72;
            tuft.position.set(bx + c * 1.5, 0.42, bz + r * 1.3);
            root.add(tuft);
          }
        }
      }
    }

    // Glowing Pink Rose Photo Archway along main walkway
    const roseArch = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.28, 10, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.35 }),
    );
    roseArch.position.set(0, 0.4, 8);
    root.add(roseArch);

    // Sakura & Cassia Blossom Trees framing the flower garden
    [
      [-18, -16],
      [18, -16],
      [-22, 2],
      [22, 2],
      [-16, 18],
      [16, 18],
    ].forEach(([tx, tz], idx) => {
      const tree = buildCompositeTree(trunkMat, idx % 2 === 0 ? 0xf9a8d4 : 0xfde047, 1.3, idx % 2 === 0 ? 0xec4899 : 0xf59e0b);
      tree.position.set(tx, 0, tz);
      root.add(tree);
    });

    butterflies = buildButterflySwarm(isSoftwareGl ? 10 : 22);
    butterflies.forEach((b) => root.add(b.group));
    petals = buildDriftingPetals(isSoftwareGl ? 48 : 110);
    root.add(petals);

    interactables.push(
      {
        id: 'flower_garden_photo_gazebo',
        labelTh: 'จุดถ่ายภาพเช็กอินศาลาสวนดอกไม้ 📸',
        subLabelTh: 'เก็บภาพความประทับใจพร้อมปุ่มบันทึกลงเครื่อง!',
        x: 0,
        y: 0.35,
        z: -10.5,
        radius: 4.5,
        kind: 'photo_spot',
        mesh: gazebo,
      },
      {
        id: 'flower_garden_photo_arch',
        labelTh: 'จุดถ่ายภาพเช็กอินซุ้มกุหลาบเวียงเหนือ 📸',
        subLabelTh: 'ถ่ายภาพมุมกว้างคู่ทุ่งดอกไม้และทะเลหมอก',
        x: 0,
        y: 0,
        z: 8,
        radius: 3.8,
        kind: 'photo_spot',
        mesh: roseArch,
      },
      {
        id: 'fg_pick_cosmos',
        labelTh: 'เก็บดอกคอสมอสสีชมพู',
        subLabelTh: 'นำไปแลกเงินและของขวัญกับแม่บัวแก้วหรือ NPC',
        x: -6.2,
        y: 0,
        z: 4,
        radius: 3.4,
        kind: 'pick_flower',
        refId: 'cosmos_pink',
      },
      {
        id: 'fg_pick_euang',
        labelTh: 'เก็บดอกเอื้องผึ้งล้านนา',
        subLabelTh: 'ดอกไม้หายากประจำสวน แลกราคาดี!',
        x: 6.2,
        y: 0,
        z: 4,
        radius: 3.4,
        kind: 'pick_flower',
        refId: 'euang_phung',
      },
    );
  }

  // Spawn Stalls & Zone NPCs
  spawnZoneStallsAndMerchants(zoneId, root, groundHeightAt, textures, interactables, npcRigs, colliders);

  NPCS.filter((n) => n.zone === zoneId).forEach((npc) => {
    const ny =
      npc.id === 'npc_night_singer'
        ? 0.65
        : npc.id === 'npc_village_monk'
        ? groundHeightAt(0, -34) + 1.5
        : npc.id === 'npc_mountain_monk'
        ? groundHeightAt(14, -26) + 1.5
        : groundHeightAt(npc.x, npc.z);
    const rig = buildChubbyCharacter(
      {
        hairStyleId: npc.isMonk ? 'hair_bob_cute' : npc.id === 'npc_ancient_guardian' ? 'hair_spiky_explorer' : 'hair_bun_lanna',
        hairColor: npc.isMonk ? '#451a03' : '#292524',
        topId: npc.isRecruiter ? 'top_shirt' : 'top_lanna_silk',
        topColor: npc.outfitColor,
        bottomId: npc.id === 'npc_ancient_guardian' ? 'bottom_morhom_pants' : 'bottom_sinh_gold',
        bottomColor: npc.sinhColor,
        shoesAccId: npc.isRecruiter ? 'acc_glasses' : npc.id === 'npc_ancient_guardian' ? 'acc_boots_silver' : 'acc_sandals_straw',
        shoesAccColor: '#78350f',
        skinTone: '#eec39a',
      },
      npc.id === 'npc_ancient_guardian' ? 'sword' : npc.isMonk ? 'incense' : 'none',
      textures.contactShadow,
    );
    if (npc.id === 'npc_ancient_guardian') {
      attachWarriorArmor(rig);
    }
    rig.root.position.set(npc.x, ny, npc.z);
    root.add(rig.root);
    npcRigs.push({ id: npc.id, rig, baseX: npc.x, baseZ: npc.z });
    interactables.push({
      id: `npc_${npc.id}`,
      labelTh: npc.nameTh,
      subLabelTh: npc.titleTh,
      x: npc.x,
      y: ny,
      z: npc.z,
      radius: 3.0,
      kind: 'npc',
      refId: npc.id,
      mesh: rig.root,
    });
  });

  // === Connected Lanna Railway Track & Station in EVERY Zone! ===
  const zoneStation = TRAIN_STATIONS[zoneId];
  if (zoneStation) {
    const trackY = groundHeightAt(zoneStation.platformX, zoneStation.trackOffset);
    const track = buildRailwayTrackSegment(136, textures);
    track.position.set(0, trackY, zoneStation.trackOffset);
    root.add(track);

    const stationY = groundHeightAt(zoneStation.platformX, zoneStation.platformZ);
    const stationGroup = buildTrainStation(zoneStation, textures, houseLights);
    stationGroup.position.set(zoneStation.platformX, stationY, zoneStation.platformZ);
    // rotY = 0 keeps the front of the platform facing -Z (toward village/zone) & parked train aligned on trackOffset behind platform (+Z)
    stationGroup.rotation.y = 0;
    root.add(stationGroup);

    interactables.push(
      {
        id: `train_station_${zoneId}`,
        labelTh: `${zoneStation.stationNameTh} (ขึ้นรถไฟเดินทาง)`,
        subLabelTh: 'ซื้อตั๋วโดยสารรถไฟสายเหนือเชื่อมครบทั้ง ๘ พื้นที่!',
        x: zoneStation.platformX - 0.9,
        y: stationY + 0.42,
        z: zoneStation.platformZ - 1.5,
        radius: 5.0,
        kind: 'train_station',
        refId: zoneId,
        mesh: stationGroup,
      },
      {
        id: `train_bench_${zoneId}`,
        labelTh: `ม้านั่งรอรถไฟ ${zoneStation.stationNameTh}`,
        subLabelTh: 'กด [E] นั่งพักรอขบวนรถไฟสายเหนือ',
        x: zoneStation.platformX + 2.4,
        y: stationY + 0.42,
        z: zoneStation.platformZ - 0.8,
        radius: 2.8,
        kind: 'sit_seat',
      },
    );
  }

  // Floating Yi Peng Sky Lanterns
  const skyLanternMat = new THREE.MeshStandardMaterial({
    map: textures.lanternGlow,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.5,
    roughness: 0.4,
  });
  for (let i = 0; i < 18; i++) {
    const skyLan = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.3, 0.85, 10), skyLanternMat);
    const bx = Math.cos(i * 1.9) * (18 + (i % 4) * 8);
    const bz = Math.sin(i * 1.9) * (18 + (i % 4) * 8);
    const by = 12 + (i % 5) * 4;
    skyLan.position.set(bx, by, bz);
    root.add(skyLan);
    lanterns.push({ mesh: skyLan, baseY: by, speed: 0.6 + (i % 3) * 0.25, phase: i * 0.8 });
  }

  // Swaying Grass & Wildflowers
  const grassCount = isSoftwareGl ? 180 : 540;
  const flowerCount = isSoftwareGl ? 90 : 220;
  const grassMesh = addDenseFoliageAndWildflowers(root, groundHeightAt, 46, grassCount, flowerCount, (x, z) => {
    if (Math.hypot(x - hx, z - hz) < 7) return true;
    if ((zoneId === 'oldtown' || zoneId === 'morning_market' || zoneId === 'night_market') && Math.abs(x) < 10) return true;
    if (zoneId === 'village') {
      // Main North-South road & bridge approaches
      if (Math.abs(x) < 3.0 && z > -24 && z < 34) return true;
      // North East-West avenue
      if (Math.abs(z + 14) < 2.8 && Math.abs(x) < 36) return true;
      // South East-West avenue
      if (Math.abs(z - 22) < 2.8 && x > -28 && x < 28) return true;
      // Road spurs to houses, weaving hall, fair booth & dealership apron
      if (x > -26.5 && x < -21.5 && z > -15 && z < -0.5) return true;
      if (x > -36.5 && x < -31.5 && z > -24 && z < -13) return true;
      if (x > 29.5 && x < 34.5 && z > -24 && z < -13) return true;
      if (x > 16.5 && x < 27.5 && z > -14.5 && z < -1.5) return true;
      if (x > -21.5 && x < -10.5 && z > -25 && z < -13) return true;
      if (x > 9 && x < 40 && z > 11 && z < 26) return true;
      if (x > -28 && x < -12 && z > 15.5 && z < 28.5) return true;
      if (x > -15.5 && x < -6.5 && z > -15 && z < -7) return true;
      if (x > -15 && x < -6 && z > 5 && z < 12) return true;
      if (Math.abs(x) < 12 && z < -23 && z > -46) return true;
    }
    if (zoneId === 'oldtown') {
      if (Math.abs(x) < 18 && z > -39 && z < -19) return true;
      if (Math.hypot(x + 28, z - 6) < 7.0) return true;
      if (Math.abs(z - 6) < 3.0 && x > -26 && x < 0) return true;
    }
    if (zoneId === 'flower_garden') {
      if (Math.abs(x) < 3.8 && z > -20 && z < 28) return true;
      if (Math.abs(z) < 3.0 && Math.abs(x) < 21) return true;
      if (Math.hypot(x, z + 14) < 9.5) return true;
    }
    return isWaterAt(x, z);
  });

  // Spawn Roaming Living Villagers along walking paths across populated zones!
  const villagerRoutes: Partial<Record<ZoneId, Array<{ x0: number; z0: number; x1: number; z1: number; topColor: string; sinhColor: string }>>> = {
    village: [
      { x0: -5, z0: 11, x1: 9, z1: 11, topColor: '#0f766e', sinhColor: '#7c2d12' },
      { x0: 4, z0: -2, x1: 4, z1: -18, topColor: '#b45309', sinhColor: '#1e3a8a' },
      { x0: -12, z0: 16, x1: -2, z1: 20, topColor: '#be123c', sinhColor: '#78350f' },
    ],
    oldtown: [
      { x0: -4, z0: 16, x1: -4, z1: -4, topColor: '#0284c7', sinhColor: '#1e293b' },
      { x0: 4, z0: -8, x1: 4, z1: 12, topColor: '#7c3aed', sinhColor: '#78350f' },
      { x0: -7, z0: 0, x1: 7, z1: 0, topColor: '#b91c1c', sinhColor: '#334155' },
    ],
    morning_market: [
      { x0: -7.2, z0: 14, x1: -7.2, z1: -14, topColor: '#059669', sinhColor: '#7c2d12' },
      { x0: 7.2, z0: -12, x1: 7.2, z1: 14, topColor: '#d97706', sinhColor: '#1e3a8a' },
      { x0: -7.2, z0: 18, x1: -3.2, z1: 18, topColor: '#dc2626', sinhColor: '#365314' },
    ],
    night_market: [
      { x0: -6, z0: 12, x1: -6, z1: -8, topColor: '#db2777', sinhColor: '#4c1d95' },
      { x0: 6, z0: -8, x1: 6, z1: 12, topColor: '#0891b2', sinhColor: '#7c2d12' },
      { x0: -5, z0: 18, x1: 5, z1: 18, topColor: '#ca8a04', sinhColor: '#1e293b' },
    ],
    homestay: [
      { x0: -3, z0: 14, x1: 9, z1: 10, topColor: '#047857', sinhColor: '#713f12' },
      { x0: 11, z0: 10, x1: 11, z1: -6, topColor: '#ea580c', sinhColor: '#1e3a8a' },
    ],
    flower_garden: [
      { x0: -1.6, z0: 16, x1: -1.6, z1: 0, topColor: '#db2777', sinhColor: '#065f46' },
      { x0: 1.6, z0: 2, x1: 1.6, z1: 16, topColor: '#a855f7', sinhColor: '#7c2d12' },
    ],
  };
  (villagerRoutes[zoneId] ?? []).forEach((vr, idx) => {
    const vRig = buildChubbyCharacter(
      {
        hairStyleId: idx % 2 === 0 ? 'hair_bob_cute' : 'hair_bun_lanna',
        hairColor: '#1c1917',
        topId: idx % 2 === 0 ? 'top_morhom' : 'top_lanna_silk',
        topColor: vr.topColor,
        bottomId: 'bottom_sinh_gold',
        bottomColor: vr.sinhColor,
        shoesAccId: 'acc_sandals_straw',
        shoesAccColor: '#78350f',
        skinTone: '#eec39a',
      },
      'none',
      textures.contactShadow,
    );
    vRig.root.position.set(vr.x0, groundHeightAt(vr.x0, vr.z0), vr.z0);
    root.add(vRig.root);
    roamingVillagers.push({
      rig: vRig,
      x0: vr.x0,
      z0: vr.z0,
      x1: vr.x1,
      z1: vr.z1,
      homeX: hx,
      homeZ: hz,
      speed: 0.24 + (idx % 3) * 0.06,
      phase: idx * 1.4,
    });
  });

  // Fireflies
  const ffCount = isSoftwareGl ? 32 : 80;
  const ffGeo = new THREE.BufferGeometry();
  const ffPos = new Float32Array(ffCount * 3);
  for (let i = 0; i < ffCount; i++) {
    const fx = (Math.sin(i * 19.7) * 43758.5 % 1) * 76 - 38;
    const fz = (Math.cos(i * 37.3) * 29143.2 % 1) * 76 - 38;
    ffPos[i * 3] = fx;
    ffPos[i * 3 + 1] = groundHeightAt(fx, fz) + 1.0 + (i % 5) * 0.55;
    ffPos[i * 3 + 2] = fz;
  }
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  const fireflies = new THREE.Points(
    ffGeo,
    new THREE.PointsMaterial({ color: 0xfef08a, size: 0.34, transparent: true, opacity: 0.72, depthWrite: false }),
  );
  root.add(fireflies);

  // === SOUTHERN THAILAND COASTAL WORLD OVERHAUL ("ชาวเลปักษ์ใต้") ===
  const isAndamanSide =
    zoneId === 'village' || zoneId === 'waterfall' || zoneId === 'mountain' || zoneId === 'flower_garden';

  // Surrounding deep turquoise/indigo Southern Ocean horizon plane
  const oceanColor = isAndamanSide ? 0x0284c7 : 0x0f766e;
  const oceanRim = new THREE.Mesh(
    new THREE.RingGeometry(46, 175, 48),
    new THREE.MeshStandardMaterial({
      color: oceanColor,
      roughness: 0.22,
      metalness: 0.18,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    }),
  );
  oceanRim.rotation.x = -Math.PI / 2;
  oceanRim.position.y = -0.35;
  root.add(oceanRim);
  waterSurfaces.push(oceanRim);

  // Abundant swaying Coconut Palms ringing every Southern coastal zone
  const palmRingCoords: Array<[number, number, number]> = [
    [-34, -22, 1.15],
    [-36, 8, 1.0],
    [-30, 26, 1.08],
    [34, -20, 1.18],
    [36, 6, 0.96],
    [31, 24, 1.12],
    [-16, -38, 1.1],
    [18, -38, 1.05],
    [-18, 38, 0.95],
    [20, 38, 1.02],
  ];
  palmRingCoords.forEach(([px, pz, sc], pi) => {
    const palm = buildCoconutPalm(sc, (pi % 2 === 0 ? 1 : -1) * 0.24);
    palm.position.set(px, groundHeightAt(px, pz), pz);
    palm.rotation.y = pi * 1.1;
    root.add(palm);
    tungs.push({ mesh: palm, phase: pi * 0.65 });
    colliders.push({ x: px, z: pz, rx: 0.55, rz: 0.55 });
  });

  if (isAndamanSide) {
    // Dramatic towering Andaman Limestone Karst Cliffs rising out of the sea
    const karstCoords: Array<[number, number, number, number]> = [
      [-58, -52, 24, 8.5],
      [56, -54, 28, 9.5],
      [-64, 10, 19, 7.2],
      [64, 14, 21, 7.8],
      [0, -68, 31, 11.0],
    ];
    karstCoords.forEach(([kx, kz, kh, kr]) => {
      const karst = buildLimestoneKarst(kh, kr, textures);
      karst.position.set(kx, -1.2, kz);
      root.add(karst);
    });

    // Extra Mangrove Forest along water edges in flower_garden ("ป่าโกงกางและเกาะปะการัง")
    if (zoneId === 'flower_garden') {
      [
        [-22, 18],
        [-20, 24],
        [22, 16],
        [24, 22],
        [-14, -22],
        [16, -24],
      ].forEach(([mx, mz], mi) => {
        const mg = buildMangroveTree(0.95 + (mi % 2) * 0.18);
        mg.position.set(mx, groundHeightAt(mx, mz) - 0.15, mz);
        root.add(mg);
        colliders.push({ x: mx, z: mz, rx: 0.85, rz: 0.85 });
      });
    }

    // Elevated BTS Skytrain Viaduct Pillars & Sign near station
    const btsSignTex = createThaiSignTexture(
      'BTS อันดามัน (ลอยฟ้า)',
      'เชื่อมฝั่งอ่าวไทย ↔ อันดามัน • ชาวเลปักษ์ใต้',
      '#0284c7',
    );
    const btsArch = new THREE.Group();
    btsArch.position.set(0, groundHeightAt(0, 31), 35.8);
    const btsBeam = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.75, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.2 }),
    );
    btsBeam.position.y = 5.6;
    const btsPillarL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.52, 5.6, 8),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6 }),
    );
    btsPillarL.position.set(-10, 2.8, 0);
    const btsPillarR = btsPillarL.clone();
    btsPillarR.position.set(10, 2.8, 0);
    const btsSign = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 1.7),
      new THREE.MeshBasicMaterial({ map: btsSignTex, side: THREE.DoubleSide }),
    );
    btsSign.position.set(0, 6.8, -0.95);
    btsArch.add(btsBeam, btsPillarL, btsPillarR, btsSign);
    root.add(btsArch);
  } else {
    // Gulf of Thailand Side: Underground MRT Station Portal Sign
    const mrtSignTex = createThaiSignTexture(
      'MRT อ่าวไทย (ใต้ดิน)',
      'ทางเชื่อมใต้ดิน ↔ BTS อันดามัน • ชาวเลปักษ์ใต้',
      '#0f766e',
    );
    const mrtPortal = new THREE.Group();
    mrtPortal.position.set(0, groundHeightAt(0, 31), 34.5);
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 0.4, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.35, metalness: 0.3 }),
    );
    canopy.position.y = 4.2;
    const postL = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 4.2, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }),
    );
    postL.position.set(-5.2, 2.1, 0);
    const postR = postL.clone();
    postR.position.set(5.2, 2.1, 0);
    const mrtSign = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 1.7),
      new THREE.MeshBasicMaterial({ map: mrtSignTex, side: THREE.DoubleSide }),
    );
    mrtSign.position.set(0, 5.1, -1.85);
    mrtPortal.add(canopy, postL, postR, mrtSign);
    root.add(mrtPortal);

    // Rubber Plantation & Durian/Fruit Orchard rows in homestay ("สวนยางและสวนผลไม้ฝั่งอ่าวไทย")
    if (zoneId === 'homestay') {
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 4; col++) {
          const rx = 18 + row * 5.2;
          const rz = -12 + col * 6.5;
          const tree = buildRubberOrFruitTree(col % 2 === 1, 1.05);
          tree.position.set(rx, groundHeightAt(rx, rz), rz);
          root.add(tree);
          colliders.push({ x: rx, z: rz, rx: 0.5, rz: 0.5 });
        }
      }
    }
  }

  return {
    root,
    groundHeightAt,
    isWaterAt,
    interactables,
    colliders,
    indoorRoofBounds,
    npcRigs,
    animatedProps: {
      waterfalls,
      waterSurfaces,
      lanterns,
      tungs,
      grassMesh,
      carousel,
      ferrisWheel,
      ghost,
      elephants,
      steamParticles,
      smokePuffs,
      floatingHouses,
      swimmingFish,
      fireflies,
      petals,
      butterflies,
      roamingDogs,
      roamingVillagers,
      houseDoors,
      lostCameraMesh,
      caveHerbMesh,
      claimableHouses,
      barricadeGroup,
      terrainMat,
      houseLights,
      marketTrain,
      homestayLostMeshes,
      mysteryClueMeshes,
    },
    mpClaimPlots,
    dispose: () => {
      const shared = new Set<THREE.Texture>(Object.values(textures));
      disposeObject3D(root, shared);
      root.clear();
    },
  };
}

export function buildTitleCoverDiorama(
  origin: OriginId,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): BuiltZoneWorld {
  const root = new THREE.Group();
  const waterfalls: THREE.Mesh[] = [];
  const waterSurfaces: THREE.Mesh[] = [];
  const lanterns: Array<{ mesh: THREE.Object3D; baseY: number; speed: number; phase: number }> = [];
  const tungs: Array<{ mesh: THREE.Object3D; phase: number }> = [];
  const floatingHouses: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }> = [];
  const houseLights: THREE.PointLight[] = [];

  const groundHeightAt = () => 0;

  // Vast shimmering deep-blue / turquoise Andaman Sea
  const seaMat = new THREE.MeshStandardMaterial({
    color: 0x0369a1,
    roughness: 0.18,
    metalness: 0.25,
    transparent: true,
    opacity: 0.94,
  });
  const seaPlane = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), seaMat);
  seaPlane.rotation.x = -Math.PI / 2;
  seaPlane.position.set(0, -1.6, -24);
  root.add(seaPlane);
  waterSurfaces.push(seaPlane);

  // Subtle turquoise shallows around sandy cove
  const shallowMat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.36, depthWrite: false });
  const shallow = new THREE.Mesh(new THREE.CircleGeometry(22, 32), shallowMat);
  shallow.rotation.x = -Math.PI / 2;
  shallow.position.set(6, -1.52, -2);
  root.add(shallow);

  // Iconic Andaman Limestone Karst Cliffs (Koh Tapu inspired spire + flanking cliffs)
  const tapu = buildLimestoneKarst(24, 5.2, textures);
  tapu.position.set(-14, -2.0, -28);
  const cliffMain = buildLimestoneKarst(22, 10.5, textures);
  cliffMain.position.set(16, -2.0, -34);
  const cliffRight = buildLimestoneKarst(16, 7.5, textures);
  cliffRight.position.set(34, -2.0, -22);
  const cliffLeft = buildLimestoneKarst(14, 6.8, textures);
  cliffLeft.position.set(-34, -2.0, -20);
  root.add(tapu, cliffMain, cliffRight, cliffLeft);

  // Sandy beach foreground terrace where Hero + Pet Dog stand proudly
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.92 });
  const beach = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 10.5, 2.2, 24), sandMat);
  beach.position.set(6.2, -1.1, 5.2);
  root.add(beach);

  // Swaying Coconut Palms framing the Andaman beach
  [
    [0.8, -0.4, 3.8, 1.12, -0.25],
    [12.2, -0.4, 2.6, 1.04, 0.28],
    [-3.8, -0.9, 1.0, 0.96, -0.2],
    [15.4, -0.8, -2.0, 1.2, 0.24],
    [2.5, -0.8, -3.5, 0.88, 0.18],
  ].forEach(([px, py, pz, sc, lean], i) => {
    const palm = buildCoconutPalm(sc, lean);
    palm.position.set(px, py, pz);
    palm.rotation.y = i * 0.9;
    root.add(palm);
    tungs.push({ mesh: palm, phase: i * 0.85 });
  });

  // Gently bobbing Wooden Long-Tail Boat anchored near the shore
  const boatGroup = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
  const tealMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.42 });
  const boatHull = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.52, 4.6), hullMat);
  const boatStripe = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.16, 4.62), tealMat);
  boatStripe.position.y = 0.18;
  const prow = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.8, 6), hullMat);
  prow.rotation.x = Math.PI * 0.34;
  prow.position.set(0, 0.68, 2.5);
  boatGroup.add(boatHull, boatStripe, prow);
  [0xef4444, 0xfacc15, 0x22c55e, 0xec4899].forEach((rc, idx) => {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.04), new THREE.MeshBasicMaterial({ color: rc }));
    rib.position.set(-0.14 + idx * 0.09, 0.96, 2.95);
    boatGroup.add(rib);
  });
  boatGroup.position.set(-4.2, -1.25, -5.5);
  boatGroup.rotation.y = 0.68;
  root.add(boatGroup);
  floatingHouses.push({ mesh: boatGroup, baseY: -1.25, phase: 0.4 });

  // Soft sea mist / sparkling spray motes
  const emberCount = isSoftwareGl ? 32 : 80;
  const emberGeo = new THREE.BufferGeometry();
  const emberPos = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = -24 + ((i * 7.3) % 52);
    emberPos[i * 3 + 1] = -0.8 + ((i * 2.9) % 10);
    emberPos[i * 3 + 2] = -26 + ((i * 5.1) % 34);
  }
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberPoints = new THREE.Points(
    emberGeo,
    new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.24, transparent: true, opacity: 0.68, depthWrite: false }),
  );
  root.add(emberPoints);

  void origin;

  return {
    root,
    groundHeightAt,
    isWaterAt: () => false,
    interactables: [],
    colliders: [],
    indoorRoofBounds: [],
    npcRigs: [],
    animatedProps: {
      waterfalls,
      waterSurfaces,
      lanterns,
      tungs,
      floatingHouses,
      elephants: [],
      steamParticles: null,
      emberPoints,
      butterflies: [],
      roamingDogs: [],
      roamingVillagers: [],
      claimableHouses: [],
      houseLights,
    },
    mpClaimPlots: [],
    dispose: () => {
      const shared = new Set<THREE.Texture>(Object.values(textures));
      disposeObject3D(root, shared);
      root.clear();
    },
  };
}

export { makeHouseFloorY };
