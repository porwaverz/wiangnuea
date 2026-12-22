import * as THREE from 'three';
import { TrainStationDef } from '../game/types';
import { ProceduralTextureSet } from './textures';

export function createThaiSignTexture(title: string, subtitle?: string, bgHex = '#451a03'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 34px "Noto Sans Thai", "Charm", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, c.width / 2, subtitle ? 72 : 92, c.width - 40);
  if (subtitle) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 22px "Noto Sans Thai", "Mali", sans-serif';
    ctx.fillText(subtitle, c.width / 2, 122, c.width - 40);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildWalkInConvenienceStore(
  textures: ProceduralTextureSet,
  houseLights: THREE.PointLight[],
  titleTh: string,
): THREE.Group {
  const store = new THREE.Group();
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
  const wallMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xfefefe, roughness: 0.65 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.45 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const shelfMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5, metalness: 0.15 });

  // Spacious walk-in floor (14.0m x 11.0m) with wide easy aisles
  const floor = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.24, 11.0), floorMat);
  floor.position.y = 0.12;
  store.add(floor);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(14.0, 3.8, 0.26), wallMat);
  backWall.position.set(0, 2.02, -5.37);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.8, 11.0), wallMat);
  leftWall.position.set(-6.87, 2.02, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.8, 11.0), wallMat);
  rightWall.position.set(6.87, 2.02, 0);

  // Wide Open Front Doorway (center 5.2m clear!) + iconic 3-stripe fascia
  const frontL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.8, 0.26), wallMat);
  frontL.position.set(-4.8, 2.02, 5.37);
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.8, 0.26), wallMat);
  frontR.position.set(4.8, 2.02, 5.37);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.32, 11.8), wallMat);
  roof.position.set(0, 4.08, 0);

  const stripeO = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.24, 0.3), orangeMat);
  stripeO.position.set(0, 4.32, 5.75);
  const stripeG = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.24, 0.3), greenMat);
  stripeG.position.set(0, 4.08, 5.75);
  const stripeR = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.22, 0.3), redMat);
  stripeR.position.set(0, 3.84, 5.75);
  store.add(backWall, leftWall, rightWall, frontL, frontR, roof, stripeO, stripeG, stripeR);

  // Clear Signboard cleanly above fascia
  const signTex = createThaiSignTexture(titleTh, 'เปิด ๒๔ ชม. · ร้านกว้างขวาง แคชเชียร์พร้อมให้บริการ', '#065f46');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 1.35, 0.16),
    [greenMat, greenMat, greenMat, greenMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 5.2, 5.78);
  store.add(sign);

  // Exterior Decor: bench, potted plants, glowing vending machine & bike rack
  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.55), new THREE.MeshStandardMaterial({ map: textures.teakWood, roughness: 0.72 }));
  benchSeat.position.set(-4.6, 0.52, 6.25);
  const bLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.46), shelfMat);
  bLeg1.position.set(-5.4, 0.28, 6.25);
  const bLeg2 = bLeg1.clone();
  bLeg2.position.x = -3.8;
  const vendBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.78), redMat);
  vendBody.position.set(5.4, 1.1, 6.0);
  const vendScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 1.15, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.85 }),
  );
  vendScreen.position.set(5.4, 1.32, 6.39);
  [-6.2, 6.3].forEach((px) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.42, 8), new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.8 }));
    pot.position.set(px, 0.24, 6.3);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 }));
    bush.position.set(px, 0.72, 6.3);
    store.add(pot, bush);
  });
  store.add(benchSeat, bLeg1, bLeg2, vendBody, vendScreen);

  // Giant Refrigerated Drinks Cooler along Back Wall
  const coolerFrame = new THREE.Mesh(new THREE.BoxGeometry(8.4, 2.4, 0.85), shelfMat);
  coolerFrame.position.set(-1.6, 1.44, -4.8);
  const coolerLight = new THREE.Mesh(
    new THREE.BoxGeometry(7.9, 1.95, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.78 }),
  );
  coolerLight.position.set(-1.6, 1.48, -4.35);
  store.add(coolerFrame, coolerLight);

  // 4 Clearly Labeled Walk-by Zones (1.ของหวาน, 2.ของคาว, 3.เครื่องดื่ม, 4.ของใช้)
  const zoneMeta = [
    { x: -4.8, z: -0.4, label: '1. โซนของหวาน', sub: 'ข้าวซอยตัด · ขนมเหนือ', bg: '#be185d', goods: [0xf472b6, 0xfda4af, 0xfbbf24] },
    { x: -2.2, z: -0.4, label: '2. โซนของคาว', sub: 'บะหมี่ถ้วย · ข้าวปั้นลาบ', bg: '#c2410c', goods: [0xfb923c, 0xef4444, 0xfacc15] },
    { x: 0.4, z: -0.4, label: '3. โซนเครื่องดื่ม', sub: 'โซดาลิ้นจี่ · ชาอู่หลง · นม', bg: '#0369a1', goods: [0x38bdf8, 0x22d3ee, 0x818cf8] },
    { x: 2.2, z: -3.2, label: '4. โซนของใช้', sub: 'ยาหม่อง · กันฝน · ครก', bg: '#047857', goods: [0x34d399, 0x10b981, 0xa3e635] },
  ];
  zoneMeta.forEach((zm, zIdx) => {
    const isBack = zIdx === 3;
    const rack = new THREE.Mesh(
      new THREE.BoxGeometry(isBack ? 2.6 : 1.0, 1.65, isBack ? 1.0 : 3.6),
      shelfMat,
    );
    rack.position.set(zm.x, 1.06, zm.z);
    store.add(rack);
    const zTex = createThaiSignTexture(zm.label, zm.sub, zm.bg);
    const zSign = new THREE.Mesh(
      new THREE.BoxGeometry(isBack ? 2.7 : 2.1, 0.62, 0.1),
      new THREE.MeshBasicMaterial({ map: zTex }),
    );
    zSign.position.set(zm.x, 2.55, zm.z + (isBack ? 0.25 : 0));
    if (!isBack) zSign.rotation.y = Math.PI / 2;
    store.add(zSign);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const pkg = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 0.28, 0.22),
          new THREE.MeshStandardMaterial({ color: zm.goods[(r + c) % zm.goods.length], roughness: 0.35 }),
        );
        if (isBack) {
          pkg.position.set(zm.x - 0.85 + c * 0.56, 0.68 + r * 0.46, zm.z + 0.52);
        } else {
          pkg.position.set(zm.x + 0.54, 0.68 + r * 0.46, zm.z - 1.2 + c * 0.8);
        }
        store.add(pkg);
      }
    }
  });

  // Spacious Checkout Counter on Right (behind where Cashier NPC stands!)
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 1.0), greenMat);
  counter.position.set(4.1, 0.72, 1.3);
  const posScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.4, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x22d3ee, emissiveIntensity: 0.9 }),
  );
  posScreen.position.set(3.8, 1.44, 1.3);
  const snackJar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.36, 10), orangeMat);
  snackJar.position.set(4.9, 1.42, 1.3);
  store.add(counter, posScreen, snackJar);

  // Overhead LED ceiling panels
  [-3.2, 3.2].forEach((lx) => {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.08, 1.2),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    );
    panel.position.set(lx, 3.88, 0);
    store.add(panel);
  });

  const brightLight = new THREE.PointLight(0xf0f9ff, 2.8, 22);
  brightLight.position.set(0, 3.3, 0.5);
  store.add(brightLight);
  houseLights.push(brightLight);

  return store;
}

export function buildLuxuryMallBuilding(textures: ProceduralTextureSet, houseLights: THREE.PointLight[]): THREE.Group {
  const mall = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.26, metalness: 0.12 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.82 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.1, metalness: 0.32, transparent: true, opacity: 0.42 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.42 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.5 });

  // VERY LARGE Grand Luxury Mall Floor (34m x 18m single-story open plaza!)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(34.0, 0.32, 18.0), marbleMat);
  floor.position.y = 0.16;
  const goldRunner = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 16.4), crimsonMat);
  goldRunner.position.set(0, 0.34, 0);
  mall.add(floor, goldRunner);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(34.0, 7.6, 0.4), marbleMat);
  backWall.position.set(0, 3.96, -8.8);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 18.0), marbleMat);
  leftWall.position.set(-16.8, 3.96, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 18.0), marbleMat);
  rightWall.position.set(16.8, 3.96, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(35.0, 0.5, 19.0), accentMat);
  roof.position.set(0, 7.9, 0);
  const roofGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(35.2, 0.24, 19.2), goldMat);
  roofGoldTrim.position.set(0, 7.55, 0);
  mall.add(backWall, leftWall, rightWall, roof, roofGoldTrim);

  // Open Grand Arch Entrance (8.4m clear opening!)
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(12.8, 7.6, 0.28), glassMat);
  wingL.position.set(-10.6, 3.96, 8.8);
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(12.8, 7.6, 0.28), glassMat);
  wingR.position.set(10.6, 3.96, 8.8);
  const archGold = new THREE.Mesh(new THREE.BoxGeometry(9.0, 1.4, 0.52), goldMat);
  archGold.position.set(0, 6.95, 8.85);
  mall.add(wingL, wingR, archGold);

  const mallSignTex = createThaiSignTexture('ห้างหรูเวียงเหนือพลาซ่า', 'แฟชั่นระดับโลก • ภัตตาคารขันโตก • ของแต่งบ้านหรู', '#581c87');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(12.5, 1.85, 0.24),
    [goldMat, goldMat, goldMat, goldMat, new THREE.MeshBasicMaterial({ map: mallSignTex }), new THREE.MeshBasicMaterial({ map: mallSignTex })],
  );
  sign.position.set(0, 9.0, 9.0);
  mall.add(sign);

  // Interior Grand Boutiques (Fashion Left, Dining Center-Back, Lifestyle Right)
  const zoneSpecs: Array<{ x: number; label: string; color: number; bg: string }> = [
    { x: -11.5, label: 'บูติกแฟชั่นหรู', color: 0xdb2777, bg: '#831843' },
    { x: 0, label: 'ภัตตาคารขันโตกหลวง', color: 0xd97706, bg: '#78350f' },
    { x: 11.5, label: 'ช็อปไลฟ์สไตล์พรีเมียม', color: 0x7c3aed, bg: '#4c1d95' },
  ];
  zoneSpecs.forEach((zs) => {
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.05, 1.1),
      new THREE.MeshStandardMaterial({ color: zs.color, roughness: 0.35, metalness: 0.25 }),
    );
    counter.position.set(zs.x, 0.84, -4.6);
    const topGlass = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.1, 1.2), goldMat);
    topGlass.position.set(zs.x, 1.4, -4.6);
    const sTex = createThaiSignTexture(zs.label, undefined, zs.bg);
    const sBoard = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.95, 0.14),
      [goldMat, goldMat, goldMat, goldMat, new THREE.MeshBasicMaterial({ map: sTex }), new THREE.MeshBasicMaterial({ map: sTex })],
    );
    sBoard.position.set(zs.x, 4.9, -8.45);
    mall.add(counter, topGlass, sBoard);

    // Rich displayed merchandise along every boutique wall
    for (let i = -2; i <= 2; i++) {
      const displayBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.72, 0.55),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xfbbf24 : zs.color, roughness: 0.3, metalness: 0.4 }),
      );
      displayBox.position.set(zs.x + i * 1.2, 1.8, -4.6);
      mall.add(displayBox);
    }
  });

  // Side display racks & indoor palm planters
  [-14.8, 14.8].forEach((rx) => {
    [-1.5, 3.2].forEach((rz) => {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.0, 3.2), goldMat);
      rack.position.set(rx, 1.32, rz);
      mall.add(rack);
    });
  });

  // Golden centerpiece fountain & 3 crystal chandeliers
  const fountain = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, 0.55, 18), goldMat);
  fountain.position.set(0, 0.58, 2.8);
  const fWater = new THREE.Mesh(
    new THREE.CylinderGeometry(1.85, 1.85, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.4 }),
  );
  fWater.position.set(0, 0.88, 2.8);
  mall.add(fountain, fWater);

  [-9, 0, 9].forEach((cx) => {
    const ch = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.6 }),
    );
    ch.position.set(cx, 6.2, 1.0);
    mall.add(ch);
  });

  const mallLightL = new THREE.PointLight(0xfef08a, 3.0, 30);
  mallLightL.position.set(-8, 5.5, 0);
  const mallLightR = new THREE.PointLight(0xfef08a, 3.0, 30);
  mallLightR.position.set(8, 5.5, 0);
  mall.add(mallLightL, mallLightR);
  houseLights.push(mallLightL, mallLightR);
  void textures;
  return mall;
}

export function buildEnterableLannaTemple(
  textures: ProceduralTextureSet,
  houseLights: THREE.PointLight[],
  signTitleTh: string,
): THREE.Group {
  const vihara = new THREE.Group();
  const plasterMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xfef3c7, roughness: 0.72 });
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.68 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.56 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.18, metalness: 0.86 });
  const nagaScaleMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.3, metalness: 0.35 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.62 });
  const bambooMat = new THREE.MeshStandardMaterial({ map: textures.bambooWeave, color: 0xd9a760, roughness: 0.72 });

  // Grand 2-tier elevated temple plinth — strictly separated heights (ZERO z-fighting!)
  const lowerPlinth = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.5, 20.8), plasterMat);
  lowerPlinth.position.y = 0.25; // top = 0.50
  const upperPlinth = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.94, 19.6), plasterMat);
  upperPlinth.position.y = 0.97; // 0.50 .. 1.44
  // Clean polished golden temple floor slab clearly above upperPlinth
  const goldTempleFloorMat = new THREE.MeshStandardMaterial({
    color: 0xf6c445,
    roughness: 0.24,
    metalness: 0.72,
  });
  const goldenFloor = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.1, 19.5), goldTempleFloorMat);
  goldenFloor.position.y = 1.49; // 1.44 .. 1.54 (clean golden walking floor!)
  // Crimson ceremonial runner clearly raised above golden floor with polygonOffset
  const carpetMat = crimsonMat.clone();
  carpetMat.polygonOffset = true;
  carpetMat.polygonOffsetFactor = -2;
  carpetMat.polygonOffsetUnits = -2;
  const redCarpet = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.04, 16.8), carpetMat);
  redCarpet.position.set(0, 1.58, 0.4); // 1.56 .. 1.60 (no z-fighting!)
  vihara.add(lowerPlinth, upperPlinth, goldenFloor, redCarpet);

  // Functional Walkable Grand Front Lanna Staircase (z = 9.8 .. 15.1, rising from y=0 to y=1.5m)
  for (let s = 0; s < 8; s++) {
    const frac = (s + 1) / 8;
    const stepH = frac * 1.5;
    const stepZ = 14.85 - s * 0.68;
    const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(5.8, stepH, 0.72), plasterMat);
    stepMesh.position.set(0, stepH / 2, stepZ);
    const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(5.86, 0.07, 0.09), goldMat);
    goldTrim.position.set(0, stepH + 0.01, stepZ + 0.34);
    vihara.add(stepMesh, goldTrim);
  }

  // Ornate Giant Sculpted Naga Railings (บันไดพญานาค) flanking left & right of wide stairs
  [-3.15, 3.15].forEach((nx) => {
    const rail = new THREE.Group();
    const slopeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 6.2, 10), nagaScaleMat);
    slopeBody.rotation.x = Math.PI / 2 - 0.27;
    slopeBody.position.set(nx, 1.15, 12.2);
    const spineGold = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 5.9), goldMat);
    spineGold.rotation.x = -0.27;
    spineGold.position.set(nx, 1.4, 12.2);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1.45, 10), nagaScaleMat);
    neck.position.set(nx, 0.88, 15.1);
    const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.4, 0.24, 9), goldMat);
    hood.rotation.x = Math.PI / 2 - 0.2;
    hood.position.set(nx, 1.78, 14.95);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.66), nagaScaleMat);
    snout.position.set(nx, 1.54, 15.42);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.82, 6), goldMat);
    crown.position.set(nx, 2.28, 15.1);
    [-0.16, 0.16].forEach((ex) => {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.3 }),
      );
      eye.position.set(nx + ex, 1.66, 15.56);
      rail.add(eye);
    });
    rail.add(slopeBody, spineGold, neck, hood, snout, crown);
    vihara.add(rail);
  });

  // Grand Vihara Walls & Wide Open Entrance
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(17.4, 6.8, 0.44), plasterMat);
  backWall.position.set(0, 4.9, -9.2);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.8, 18.2), plasterMat);
  leftWall.position.set(-8.6, 4.9, -0.1);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.8, 18.2), plasterMat);
  rightWall.position.set(8.6, 4.9, -0.1);
  const frontPierL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 6.8, 0.46), plasterMat);
  frontPierL.position.set(-7.3, 4.9, 9.0);
  const frontPierR = new THREE.Mesh(new THREE.BoxGeometry(2.6, 6.8, 0.46), plasterMat);
  frontPierR.position.set(7.3, 4.9, 9.0);
  const frontArchBeam = new THREE.Mesh(new THREE.BoxGeometry(17.6, 1.05, 0.56), goldMat);
  frontArchBeam.position.set(0, 7.85, 9.0);
  vihara.add(backWall, leftWall, rightWall, frontPierL, frontPierR, frontArchBeam);

  // Carved Red-Gold Teak Colonnade
  for (let z = -7.0; z <= 7.4; z += 3.6) {
    [-6.6, 6.6].forEach((x) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 7.0, 12), teakMat);
      p.position.set(x, 5.0, z);
      const colRing = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.45, 12), goldMat);
      colRing.position.set(x, 1.72, z);
      vihara.add(p, colRing);
    });
  }

  // Soaring 3-Tiered Grand Lanna Roof + Golden Chofa Finials
  const r1 = new THREE.Mesh(new THREE.ConeGeometry(15.2, 3.8, 4), roofMat);
  r1.rotation.y = Math.PI / 4;
  r1.position.set(0, 9.9, 0);
  const r2 = new THREE.Mesh(new THREE.ConeGeometry(11.4, 3.2, 4), roofMat);
  r2.rotation.y = Math.PI / 4;
  r2.position.set(0, 12.2, 0);
  const r3 = new THREE.Mesh(new THREE.ConeGeometry(7.4, 2.7, 4), roofMat);
  r3.rotation.y = Math.PI / 4;
  r3.position.set(0, 14.3, 0);
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.8, 8), goldMat);
  finial.position.set(0, 16.9, 0);
  const frontChofa = new THREE.Mesh(new THREE.ConeGeometry(0.34, 2.0, 6), goldMat);
  frontChofa.rotation.x = 0.32;
  frontChofa.position.set(0, 9.5, 9.5);
  vihara.add(r1, r2, r3, finial, frontChofa);

  // Monumental Golden Seated Buddha Statue (พระประธานทองคำ) on Multi-Tier Altar
  const altarBase = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.1, 3.4), plasterMat);
  altarBase.position.set(0, 2.05, -6.5);
  const altar = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.3, 2.6), goldMat);
  altar.position.set(0, 3.25, -6.5);
  const buddhaLap = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.05, 0.78, 16), goldMat);
  buddhaLap.position.set(0, 4.3, -6.5);
  const buddhaTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.16, 2.1, 14), goldMat);
  buddhaTorso.position.set(0, 5.65, -6.55);
  const buddhaHead = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 14), goldMat);
  buddhaHead.position.set(0, 7.15, -6.5);
  const ushnisha = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.72, 10), goldMat);
  ushnisha.position.set(0, 7.98, -6.5);
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(1.25, 1.55, 24),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide }),
  );
  halo.position.set(0, 6.75, -7.2);
  vihara.add(altarBase, altar, buddhaLap, buddhaTorso, buddhaHead, ushnisha, halo);

  // Twin Sacred Yant Banners flanking the Golden Altar
  [-5.2, 5.2].forEach((yx) => {
    const yantPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 2.4),
      new THREE.MeshBasicMaterial({ map: textures.yantBanner, side: THREE.DoubleSide }),
    );
    yantPlane.position.set(yx, 5.0, -8.8);
    vihara.add(yantPlane);
  });

  // === 3D Siamsie Cabinet Dispenser (ตู้เซียมซีเสี่ยงทาย) inside front-right bay ===
  const siamsieGroup = new THREE.Group();
  const sBase = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.85, 0.72), crimsonMat);
  sBase.position.set(0, 0.425, 0);
  const sCabinet = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.38, 0.62), teakMat);
  sCabinet.position.set(0, 1.54, -0.02);
  const sFrontTrim = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.09, 0.74), goldMat);
  sFrontTrim.position.set(0, 0.88, 0);
  const sRoofCap = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.14, 0.82), goldMat);
  sRoofCap.position.set(0, 2.28, -0.02);
  // Neat grid of numbered fortune drawer faces (28 slots look!)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const slot = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.22, 0.05),
        (row + col) % 2 === 0 ? crimsonMat : goldMat,
      );
      slot.position.set(-0.48 + col * 0.32, 1.15 + row * 0.28, 0.31);
      siamsieGroup.add(slot);
    }
  }
  // Single clean fortune shaker dispenser tube mounted neatly on top
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.42, 12), crimsonMat);
  cup.position.set(0, 2.55, 0.06);
  const cupBand = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 12), goldMat);
  cupBand.position.set(0, 2.72, 0.06);
  const sSignTex = createThaiSignTexture('ตู้เซียมซีเสี่ยงทาย', 'กด [E] กดรับใบทำนาย', '#991b1b');
  const sSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.56, 0.08),
    [crimsonMat, crimsonMat, crimsonMat, crimsonMat, new THREE.MeshBasicMaterial({ map: sSignTex }), new THREE.MeshBasicMaterial({ map: sSignTex })],
  );
  sSign.position.set(0, 3.15, 0);
  siamsieGroup.add(sBase, sCabinet, sFrontTrim, sRoofCap, cup, cupBand, sSign);
  siamsieGroup.position.set(4.5, 1.5, 2.6);
  siamsieGroup.rotation.y = -0.35;
  vihara.add(siamsieGroup);

  // Donation Box (ตู้บริจาค) on front-left
  const donateBox = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 0.8), crimsonMat);
  donateBox.position.set(-4.5, 1.98, 2.8);
  const donateGold = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.12, 0.86), goldMat);
  donateGold.position.set(-4.5, 2.48, 2.8);
  vihara.add(donateBox, donateGold);

  const signTex = createThaiSignTexture(signTitleTh, 'ขึ้นบันไดพญานาค • ไหว้พระประธาน • เสี่ยงเซียมซี', '#7c2d12');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.32, 0.18),
    [teakMat, teakMat, teakMat, teakMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 8.2, 9.35);
  vihara.add(sign);

  const templeLight = new THREE.PointLight(0xfde68a, 3.0, 32);
  templeLight.position.set(0, 6.8, -2.5);
  vihara.add(templeLight);
  houseLights.push(templeLight);

  return vihara;
}

export function buildCommunityWeavingHouse(textures: ProceduralTextureSet, houseLights: THREE.PointLight[]): THREE.Group {
  const g = new THREE.Group();
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.62 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.65 });
  const basketMat = new THREE.MeshStandardMaterial({ map: textures.bambooWeave, color: 0xffffff, roughness: 0.8 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 });

  // Cozy compact deck (8.2m x 6.2m) — smaller footprint, much richer Lanna craft charm!
  const deck = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.32, 6.2), teakMat);
  deck.position.y = 0.16;
  g.add(deck);

  [
    [-3.7, -2.7],
    [0, -2.7],
    [3.7, -2.7],
    [-3.7, 2.7],
    [3.7, 2.7],
  ].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.25, 10), teakMat);
    col.position.set(px, 1.78, pz);
    g.add(col);
  });

  // Carved wood back rail & decorative lattice panel
  const backRail = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.9, 0.14), teakMat);
  backRail.position.set(0, 0.85, -2.75);
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.14, 0.18), goldMat);
  topTrim.position.set(0, 3.35, 2.72);
  g.add(backRail, topTrim);

  // Two-tier Lanna gable roof with golden finial ridge
  const roofLower = new THREE.Mesh(new THREE.ConeGeometry(6.4, 1.9, 4), roofMat);
  roofLower.rotation.y = Math.PI / 4;
  roofLower.scale.set(1.16, 1, 0.88);
  roofLower.position.y = 4.25;
  const roofUpper = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.2, 4), roofMat);
  roofUpper.rotation.y = Math.PI / 4;
  roofUpper.scale.set(1.15, 1, 0.85);
  roofUpper.position.y = 5.05;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 0.16), goldMat);
  ridge.position.y = 5.65;
  g.add(roofLower, roofUpper, ridge);

  // 2 spacious cozy Weaving Looms inside
  const dyeColors = [0x1e3a8a, 0x991b1b, 0xd97706, 0x047857];
  const loomSpots: Array<[number, number]> = [
    [-2.0, -0.6],
    [2.0, -0.6],
  ];
  loomSpots.forEach(([lx, lz], idx) => {
    const loom = new THREE.Group();
    [-0.72, 0.72].forEach((fx) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.75, 1.28), teakMat);
      frame.position.set(fx, 1.18, 0);
      loom.add(frame);
    });
    const barTop = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 0.12), teakMat);
    barTop.position.set(0, 2.02, 0);
    const tintClothMat = new THREE.MeshStandardMaterial({
      map: textures.sinhPattern,
      color: dyeColors[idx % dyeColors.length],
      roughness: 0.62,
    });
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 1.38), tintClothMat);
    cloth.position.set(0, 1.08, 0);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 0.38), teakMat);
    bench.position.set(0, 0.52, 0.92);
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.32, 10), basketMat);
    basket.position.set(0.9, 0.48, 0.25);
    loom.add(barTop, cloth, bench, basket);
    loom.position.set(lx, 0, lz);
    g.add(loom);
  });

  // Exterior hanging Tin Jok display banners, carved rack & glowing paper lanterns
  [-3.1, -1.55, 1.55, 3.1].forEach((bx, bi) => {
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 1.58, 0.06),
      new THREE.MeshStandardMaterial({ map: textures.sinhPattern, color: dyeColors[bi % dyeColors.length], roughness: 0.58 }),
    );
    banner.position.set(bx, 2.28, 2.95);
    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.12, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.0 }),
    );
    lantern.position.set(bx, 3.08, 3.05);
    g.add(banner, lantern);
  });

  // Front bamboo flower planters & woven cloth display rack
  [-3.55, 3.55].forEach((px) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.46, 10), basketMat);
    pot.position.set(px, 0.23, 3.45);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 8), leafMat);
    bush.position.set(px, 0.62, 3.45);
    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 6, 6),
      new THREE.MeshStandardMaterial({ color: px < 0 ? 0xf472b6 : 0xfacc15, roughness: 0.6 }),
    );
    bloom.position.set(px + 0.12, 0.85, 3.55);
    g.add(pot, bush, bloom);
  });
  const rackPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.5, 6), teakMat);
  rackPostL.position.set(-2.35, 0.75, 3.35);
  const rackPostR = rackPostL.clone();
  rackPostR.position.x = -1.25;
  const rackBar = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.06, 0.06), teakMat);
  rackBar.position.set(-1.8, 1.4, 3.35);
  const drapedCloth = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.82, 0.06),
    new THREE.MeshStandardMaterial({ map: textures.sinhPattern, color: 0xb91c1c, roughness: 0.6 }),
  );
  drapedCloth.position.set(-1.8, 0.98, 3.35);
  g.add(rackPostL, rackPostR, rackBar, drapedCloth);

  const signTex = createThaiSignTexture('บ้านทอผ้าชุมชน', 'ทอผ้าซิ่นตีนจกกับป้าน้อย', '#831843');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 0.82, 0.14),
    [teakMat, teakMat, teakMat, teakMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 3.55, 2.95);
  g.add(sign);

  const l = new THREE.PointLight(0xfde68a, 1.6, 15);
  l.position.set(0, 2.8, 0.4);
  g.add(l);
  houseLights.push(l);

  return g;
}

export function buildStarFairBooth(textures: ProceduralTextureSet, houseLights: THREE.PointLight[]): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.9 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });

  // Grand festive carnival deck (9.6m x 5.2m)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.2, 5.2), woodMat);
  deck.position.set(0, 0.1, 0);
  const backdrop = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.1, 0.24), redMat);
  backdrop.position.set(0, 2.15, -2.25);
  const awning = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.22, 5.4), redMat);
  awning.position.set(0, 4.35, 0);
  const awningTrim = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.26, 0.2), goldMat);
  awningTrim.position.set(0, 4.32, 2.65);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.0, 0.95), woodMat);
  counter.position.set(0, 0.6, 1.65);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.08, 1.06), creamMat);
  counterTop.position.set(0, 1.12, 1.65);
  g.add(deck, backdrop, awning, awningTrim, counter, counterTop);

  // Corner poles & festive string lights
  [-4.55, 4.55].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.2, 8), woodMat);
    post.position.set(px, 2.2, 2.35);
    g.add(post);
  });
  const bulbCols = [0xfef08a, 0xf472b6, 0x38bdf8, 0x4ade80, 0xfb923c];
  for (let i = 0; i < 11; i++) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshStandardMaterial({
        color: bulbCols[i % bulbCols.length],
        emissive: bulbCols[i % bulbCols.length],
        emissiveIntensity: 1.5,
      }),
    );
    bulb.position.set(-4.2 + i * 0.84, 4.1, 2.55);
    g.add(bulb);
  }

  // 3-Tier Prize Display Shelves packed with 20+ colorful 3D raffle prizes!
  const prizeCols = [0xf43f5e, 0x38bdf8, 0xfbbf24, 0x10b981, 0xa855f7, 0xf97316, 0xec4899];
  for (let tier = 0; tier < 3; tier++) {
    const shelfY = 1.0 + tier * 0.92;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.12, 0.85), creamMat);
    shelf.position.set(0, shelfY, -1.75);
    g.add(shelf);
    for (let slot = 0; slot < 8; slot++) {
      const px = -3.65 + slot * 1.04;
      const col = prizeCols[(tier * 3 + slot) % prizeCols.length];
      const pMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.42 });
      const shapeIdx = (tier + slot) % 4;
      let prize: THREE.Mesh;
      if (shapeIdx === 0) {
        // Gift box
        prize = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.42), pMat);
        prize.position.set(px, shelfY + 0.27, -1.72);
      } else if (shapeIdx === 1) {
        // Plush / Bear head+body proxy
        prize = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), pMat);
        prize.position.set(px, shelfY + 0.28, -1.72);
      } else if (shapeIdx === 2) {
        // Golden Trophy / Tea Jar
        prize = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.48, 10), slot % 2 === 0 ? goldMat : pMat);
        prize.position.set(px, shelfY + 0.3, -1.72);
      } else {
        // Rolled silk / Lantern prize
        prize = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.48, 10), pMat);
        prize.rotation.z = Math.PI / 2;
        prize.position.set(px, shelfY + 0.24, -1.72);
      }
      g.add(prize);
    }
  }

  // Giant Star-Pulling Bamboo Tree with 16 Glowing Hanging Stars
  const treeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 4.1, 8), new THREE.MeshStandardMaterial({ color: 0x65a30d }));
  treeStem.position.set(0, 2.15, 0.2);
  g.add(treeStem);
  for (let i = 0; i < 16; i++) {
    const ring = Math.floor(i / 8);
    const angle = ((i % 8) / 8) * Math.PI * 2 + ring * 0.4;
    const rad = ring === 0 ? 2.4 : 1.55;
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      i % 3 === 0
        ? new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 1.1 })
        : goldMat,
    );
    star.position.set(Math.cos(angle) * rad, 2.45 + ring * 0.95 + (i % 2) * 0.2, 0.2 + Math.sin(angle) * 0.85);
    g.add(star);
  }

  const signTex = createThaiSignTexture('ซุ้มสอยดาวงานวัด & จับฉลากใหญ่', 'รางวัลเพียบ! ตุ๊กตา • ชาดอย • ผ้าซิ่น • โคมทอง', '#991b1b');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 1.15, 0.16),
    [woodMat, woodMat, woodMat, woodMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 5.05, 2.45);
  g.add(sign);

  const l = new THREE.PointLight(0xfef08a, 2.6, 18);
  l.position.set(0, 3.3, 1.2);
  g.add(l);
  houseLights.push(l);

  return g;
}

export function buildMultiplayerClaimHouse(
  floors: 1 | 2,
  ownerName: string | null,
  textures: ProceduralTextureSet,
  houseLights: THREE.PointLight[],
): THREE.Group {
  const h = new THREE.Group();
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const plasterMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xffffff, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: floors === 2 ? 0x0f766e : 0x9a3412, roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.68 });
  const fabricMat = new THREE.MeshStandardMaterial({ color: floors === 2 ? 0x0d9488 : 0xb45309, roughness: 0.78 });
  const quiltMat = new THREE.MeshStandardMaterial({ map: textures.sinhPattern, color: 0xffffff, roughness: 0.75 });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });

  // Ground deck plinth (8.2m x 7.2m, deck surface at y = 0.35m)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.35, 7.2), plasterMat);
  plinth.position.y = 0.175;
  plinth.receiveShadow = true;
  h.add(plinth);

  const totalWallH = 3.2;
  const wallMat = floors === 2 ? plasterMat : teakMat;

  // Enterable Single-Story Shell Walls with Wide Open Front Doorway (no stairs to get stuck on!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.2, totalWallH, 0.24), wallMat);
  backWall.position.set(0, 0.35 + totalWallH / 2, -3.45);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, totalWallH, 7.0), wallMat);
  leftWall.position.set(-3.98, 0.35 + totalWallH / 2, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, totalWallH, 7.0), wallMat);
  rightWall.position.set(3.98, 0.35 + totalWallH / 2, 0);

  const frontWallL = new THREE.Mesh(new THREE.BoxGeometry(2.6, totalWallH, 0.24), wallMat);
  frontWallL.position.set(-2.7, 0.35 + totalWallH / 2, 3.45);
  const frontWallR = new THREE.Mesh(new THREE.BoxGeometry(2.6, totalWallH, 0.24), wallMat);
  frontWallR.position.set(2.7, 0.35 + totalWallH / 2, 3.45);
  const doorLintel = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.65, 0.26), wallMat);
  doorLintel.position.set(0, 3.22, 3.45);
  const openDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.35, 0.1), teakMat);
  openDoorLeaf.position.set(-1.35, 1.52, 2.95);
  openDoorLeaf.rotation.y = -Math.PI * 0.44;
  h.add(backWall, leftWall, rightWall, frontWallL, frontWallR, doorLintel, openDoorLeaf);

  // Peaked Lanna Roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.4, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 0.35 + totalWallH + 1.12, 0);
  h.add(roof);

  // Windows & Interior Fabric Curtains (ผ้าม่าน)
  [-2.6, 2.6].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 0.28), lampGlowMat);
    win.position.set(wx, 1.75, 3.45);
    const curtainL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.45, 8), fabricMat);
    curtainL.position.set(wx - 0.55, 1.75, 3.24);
    const curtainR = curtainL.clone();
    curtainR.position.x = wx + 0.55;
    h.add(win, curtainL, curtainR);
  });

  // === GROUND FLOOR INTERIOR FURNISHINGS (y = 0.35m) ===
  const rug = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 2.2), quiltMat);
  rug.position.set(-1.9, 0.37, 0.85);
  const diningTable = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.1, 0.95), teakMat);
  diningTable.position.set(-1.85, 1.05, 0.85);
  [
    [-0.55, -0.35],
    [0.55, -0.35],
    [-0.55, 0.35],
    [0.55, 0.35],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), teakMat);
    leg.position.set(-1.85 + lx, 0.7, 0.85 + lz);
    h.add(leg);
  });
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), goldMat);
  teapot.position.set(-1.85, 1.22, 0.85);
  [
    [-2.75, 0.85],
    [-0.95, 0.85],
  ].forEach(([cx, cz]) => {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), teakMat);
    seat.position.set(cx, 0.78, cz);
    const cLeg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.36), teakMat);
    cLeg.position.set(cx, 0.56, cz);
    h.add(seat, cLeg);
  });

  // Cozy Sofa + Floor Lamp + Wall Art
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.78), fabricMat);
  sofaBase.position.set(-2.35, 0.56, 2.35);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.55, 0.18), fabricMat);
  sofaBack.position.set(-2.35, 0.98, 2.65);
  const floorLampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.45, 8), teakMat);
  floorLampPole.position.set(-3.3, 1.08, 2.35);
  const floorLampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.34, 10), lampGlowMat);
  floorLampShade.position.set(-3.3, 1.82, 2.35);
  const artFrame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.06), goldMat);
  artFrame.position.set(-1.6, 1.95, -3.28);
  const artCanvas = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.74, 0.08), fabricMat);
  artCanvas.position.set(-1.6, 1.95, -3.26);
  h.add(rug, diningTable, teapot, sofaBase, sofaBack, floorLampPole, floorLampShade, artFrame, artCanvas);

  // Furnished Single-Story Bedroom on Right Side (back-right)
  const bx = 2.05;
  const bz = -1.65;
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 2.25), teakMat);
  bedFrame.position.set(bx, 0.52, bz);
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.22, 2.1),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }),
  );
  mattress.position.set(bx, 0.79, bz);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 1.3), quiltMat);
  blanket.position.set(bx, 0.88, bz + 0.36);
  [-0.38, 0.38].forEach((px) => {
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.14, 0.36),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 }),
    );
    pillow.position.set(bx + px, 0.94, bz - 0.68);
    h.add(pillow);
  });
  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.58, 0.52), teakMat);
  nightstand.position.set(bx + 1.15, 0.64, bz - 0.72);
  const tableLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.28, 10), lampGlowMat);
  tableLamp.position.set(bx + 1.15, 1.09, bz - 0.72);
  h.add(bedFrame, mattress, blanket, nightstand, tableLamp);

  const signTitle = ownerName ? `บ้านของ: ${ownerName}` : 'บ้านชั้นเดียวล้านนาว่าง';
  const signSub = ownerName ? 'เจ้าของบ้านออนไลน์ • เวียงเหนือ' : 'กด [E] เพื่อจับจองและเข้าพักผ่อน!';
  const signTex = createThaiSignTexture(signTitle, signSub, ownerName ? '#065f46' : '#78350f');
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.95, 0.14),
    [teakMat, teakMat, teakMat, teakMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  signMesh.name = 'claimSignBoard';
  signMesh.position.set(0, 3.65, 3.62);
  h.add(signMesh);

  const l = new THREE.PointLight(0xffedd5, 1.9, 16);
  l.position.set(0, 2.6, 0.8);
  h.add(l);
  houseLights.push(l);
  return h;
}

export function buildGrandHomestayCafe(textures: ProceduralTextureSet, houseLights: THREE.PointLight[]): THREE.Group {
  const cafe = new THREE.Group();
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.7 });

  // Wide spacious SINGLE-STORY cafe slab (11m x 9m) — no stairs!
  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.32, 9.0), teakMat);
  deck.position.y = 0.16;
  cafe.add(deck);

  [
    [-5.1, -4.1],
    [5.1, -4.1],
    [-5.1, 4.1],
    [5.1, 4.1],
  ].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 4.0, 10), teakMat);
    col.position.set(px, 2.2, pz);
    cafe.add(col);
  });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.6, 3.4, 0.25), creamMat);
  backWall.position.set(0, 1.9, -4.15);
  cafe.add(backWall);

  // Espresso Bar Counter & Cozy Seating
  const bar = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.0, 0.95), teakMat);
  bar.position.set(-1.5, 0.82, -2.5);
  const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.6), goldMat);
  espresso.position.set(-1.5, 1.64, -2.5);
  cafe.add(bar, espresso);

  [
    [-2.5, 1.2],
    [2.4, 1.0],
    [2.4, -1.6],
  ].forEach(([tx, tz]) => {
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.56, 0.7, 12), teakMat);
    tbl.position.set(tx, 0.66, tz);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.16, 8), creamMat);
    cup.position.set(tx, 1.08, tz);
    cafe.add(tbl, cup);
  });

  const roof = new THREE.Mesh(new THREE.ConeGeometry(8.6, 2.4, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 5.2, 0);
  cafe.add(roof);

  const signTex = createThaiSignTexture('คาเฟ่ใหญ่กลางหุบเขา', 'ชั้นเดียวกว้างขวาง • กาแฟดริปอาราบิก้า & ชมวิวดอย', '#065f46');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 1.05, 0.14),
    [teakMat, teakMat, teakMat, teakMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 4.45, 4.35);
  cafe.add(sign);

  const l = new THREE.PointLight(0xfde68a, 2.2, 18);
  l.position.set(0, 3.0, 0);
  cafe.add(l);
  houseLights.push(l);
  return cafe;
}

export function buildPublicRestroom(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xe2e8f0, roughness: 0.75 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.6 });
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.5 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.6, 2.4), wallMat);
  body.position.y = 1.35;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 2.8), roofMat);
  roof.position.y = 2.8;
  [-0.9, 0.9].forEach((dx) => {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.95, 0.1), doorMat);
    door.position.set(dx, 1.05, 1.22);
    g.add(door);
  });
  const signTex = createThaiSignTexture('ห้องน้ำสาธารณะ', 'สะอาด · สะดวก · บริการฟรี', '#0369a1');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.65, 0.1),
    [wallMat, wallMat, wallMat, wallMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 2.45, 1.28);
  g.add(body, roof, sign);
  return g;
}

export function buildLongWoodenDiningTable(textures: ProceduralTextureSet, withFood = true): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.75 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.15), woodMat);
  top.position.y = 0.78;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.75, 0.95), woodMat);
  legL.position.set(-1.3, 0.38, 0);
  const legR = legL.clone();
  legR.position.x = 1.3;
  const benchF = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.08, 0.42), woodMat);
  benchF.position.set(0, 0.42, 0.95);
  const benchB = benchF.clone();
  benchB.position.z = -0.95;
  g.add(top, legL, legR, benchF, benchB);

  if (withFood) {
    [-0.8, 0, 0.8].forEach((bx, i) => {
      const bowl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.1, 0.12, 10),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xfef3c7 : 0xea580c, roughness: 0.3 }),
      );
      bowl.position.set(bx, 0.9, 0);
      g.add(bowl);
    });
  }
  return g;
}

export function buildLiveSingerStage(textures: ProceduralTextureSet, houseLights: THREE.PointLight[]): THREE.Group {
  const stage = new THREE.Group();
  const deckMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0x3b1f0e, roughness: 0.65 });
  const neonMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 1.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.9 });

  const platform = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.65, 5.2), deckMat);
  platform.position.y = 0.325;
  const backdrop = new THREE.Mesh(new THREE.BoxGeometry(8.0, 3.8, 0.25), new THREE.MeshStandardMaterial({ color: 0x311042, roughness: 0.5 }));
  backdrop.position.set(0, 2.4, -2.35);
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.35, 0.32), neonMat);
  archTop.position.set(0, 4.35, -2.3);
  [-3.8, 3.8].forEach((sx) => {
    const spk = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.6, 0.8), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 }));
    spk.position.set(sx, 1.45, -1.6);
    stage.add(spk);
  });
  const micStand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.5, 8), goldMat);
  micStand.position.set(0, 1.38, 0.7);
  stage.add(platform, backdrop, archTop, micStand);

  const signTex = createThaiSignTexture('เวทีดนตรีสด & ออดิชั่นนักร้อง', 'เปิดรับสมัครนักร้องเพลงเหนือ · รับค่าตัวทันที!', '#701a75');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.15, 0.14),
    [deckMat, deckMat, deckMat, deckMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 3.55, -2.18);
  stage.add(sign);

  const stageLight = new THREE.PointLight(0xf472b6, 2.6, 20);
  stageLight.position.set(0, 3.8, 0.6);
  stage.add(stageLight);
  houseLights.push(stageLight);
  return stage;
}

export function buildLargeSouvenirShop(textures: ProceduralTextureSet, houseLights: THREE.PointLight[]): THREE.Group {
  const g = new THREE.Group();
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const plasterMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xfef3c7, roughness: 0.8 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.58 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.7 });

  // Wide Walk-In Deck (8.8m x 7.4m)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.28, 7.4), teakMat);
  deck.position.y = 0.14;
  g.add(deck);

  // Back + Left + Right Walls (Front open wide so players walk straight inside!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.5, 0.24), plasterMat);
  backWall.position.set(0, 1.9, -3.55);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.5, 7.2), plasterMat);
  leftWall.position.set(-4.2, 1.9, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.5, 7.2), plasterMat);
  rightWall.position.set(4.2, 1.9, 0);
  g.add(backWall, leftWall, rightWall);

  // Front Teak Posts + Slanted Lanna Roof + Galae Peak
  [-4.1, -2.0, 2.0, 4.1].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 3.6, 10), teakMat);
    col.position.set(px, 1.95, 3.5);
    g.add(col);
  });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.3, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 4.85, 0);
  g.add(roof);

  // Interior Display Shelves & Craft Tables (Tea Canisters, Woven Baskets, Strawberry Crates, Rolled Tin Jok)
  const rackL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.65, 3.6), teakMat);
  rackL.position.set(-3.1, 1.0, -0.5);
  const rackR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.65, 3.6), teakMat);
  rackR.position.set(3.1, 1.0, -0.5);
  const centerTable = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 1.4), teakMat);
  centerTable.position.set(0, 0.65, -0.4);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.95, 0.9), teakMat);
  counter.position.set(0, 0.68, -2.55);
  g.add(rackL, rackR, centerTable, counter);

  const giftCols = [0xe11d48, 0xf59e0b, 0x059669, 0x1d4ed8, 0xa855f7];
  for (let i = 0; i < 5; i++) {
    const roll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.52, 10),
      new THREE.MeshStandardMaterial({ color: giftCols[i], roughness: 0.7 }),
    );
    roll.rotation.z = Math.PI / 2;
    roll.position.set(-0.95 + i * 0.46, 1.18, -0.4);
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.12, 0.34, 10),
      i % 2 === 0 ? goldMat : new THREE.MeshStandardMaterial({ color: 0xd9a760, roughness: 0.75 }),
    );
    jar.position.set(-3.05, 1.98, -1.7 + i * 0.65);
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.24, 0.36),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xef4444 : 0x16a34a, roughness: 0.5 }),
    );
    crate.position.set(3.05, 1.94, -1.7 + i * 0.65);
    g.add(roll, jar, crate);
  }

  const signTex = createThaiSignTexture('ร้านของฝากใหญ่ยอดดอย', 'สตรอว์เบอร์รี • ชาดอย • ผ้าซิ่น • ของที่ระลึก', '#9f1239');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.98, 0.14),
    [teakMat, teakMat, teakMat, teakMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 3.75, 3.65);
  g.add(sign);

  const l = new THREE.PointLight(0xfef08a, 2.1, 16);
  l.position.set(0, 3.1, 0);
  g.add(l);
  houseLights.push(l);
  return g;
}

export function buildEnterableShophouse(
  titleTh: string,
  facadeHex: number,
  awningHex: number,
  interiorKind: 'tea' | 'camera' | 'silver' | 'library' | 'closed',
  textures: ProceduralTextureSet,
  houseLights: THREE.PointLight[],
): THREE.Group {
  const shop = new THREE.Group();
  const plasterMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: facadeHex, roughness: 0.8 });
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: interiorKind === 'camera' ? 0x1e293b : 0x7c2d12, roughness: 0.65 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.7 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.18 });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.24, 7.2), teakMat);
  floor.position.y = 0.12;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.4, 0.25), plasterMat);
  backWall.position.set(0, 1.82, -3.48);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.4, 7.2), plasterMat);
  leftWall.position.set(-4.08, 1.82, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.4, 7.2), plasterMat);
  rightWall.position.set(4.08, 1.82, 0);
  const pierL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.4, 0.28), plasterMat);
  pierL.position.set(-3.35, 1.82, 3.48);
  const pierR = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.4, 0.28), plasterMat);
  pierR.position.set(3.35, 1.82, 3.48);
  shop.add(floor, backWall, leftWall, rightWall, pierL, pierR);

  if (interiorKind === 'camera') {
    // Japanese-style film camera shop facade: warm cedar slats & noren curtains
    const norenMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.75 });
    [-1.6, -0.55, 0.55, 1.6].forEach((nx) => {
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.82, 0.04), norenMat);
      flap.position.set(nx, 2.7, 3.55);
      shop.add(flap);
    });
    const jpLantern = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.52, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.85 }),
    );
    jpLantern.position.set(2.9, 2.65, 3.9);
    shop.add(jpLantern);
    const counter = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.0, 0.95), teakMat);
    counter.position.set(0, 0.72, -1.6);
    shop.add(counter);
    for (let c = -1; c <= 1; c++) {
      const cam = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.3, 0.24),
        new THREE.MeshStandardMaterial({ color: c === 0 ? 0x1e293b : 0x64748b, metalness: 0.55, roughness: 0.3 }),
      );
      cam.position.set(c * 1.2, 1.36, -1.6);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 10), silverMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(c * 1.2, 1.36, -1.42);
      shop.add(cam, lens);
    }
  } else if (interiorKind === 'silver') {
    // Gleaming Silver Craft Shop with glass display cases & ornaments
    const velvetMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.8 });
    [-1.7, 1.7].forEach((cx) => {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.92, 1.1), teakMat);
      ped.position.set(cx, 0.68, -1.5);
      const tray = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.86), velvetMat);
      tray.position.set(cx, 1.18, -1.5);
      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.42, 0.98),
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.28, roughness: 0.1 }),
      );
      glass.position.set(cx, 1.4, -1.5);
      const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 16), silverMat);
      bangle.position.set(cx - 0.35, 1.36, -1.5);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 14), silverMat);
      ring.position.set(cx + 0.35, 1.32, -1.5);
      shop.add(ped, tray, glass, bangle, ring);
    });
  } else if (interiorKind === 'library') {
    // Cozy Lanna Library: tall wooden bookshelves, colorful spines, warm reading lamps & reading desk
    const bookColors = [0x991b1b, 0x1e3a8a, 0x166534, 0xb45309, 0x6b21a8, 0x0f766e];
    [-2.4, 0, 2.4].forEach((bx) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.55, 0.55), teakMat);
      shelf.position.set(bx, 1.48, -2.95);
      shop.add(shelf);
      for (let r = 0; r < 3; r++) {
        for (let b = -3; b <= 3; b++) {
          const bk = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.34, 0.38),
            new THREE.MeshStandardMaterial({ color: bookColors[(r * 3 + b + 6) % bookColors.length], roughness: 0.7 }),
          );
          bk.position.set(bx + b * 0.22, 0.85 + r * 0.68, -2.85);
          shop.add(bk);
        }
      }
    });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.78, 1.25), teakMat);
    desk.position.set(0, 0.62, 0.45);
    const openBook = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.08, 0.52),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 }),
    );
    openBook.position.set(-0.25, 1.05, 0.45);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.42, 8), goldMat);
    lampBase.position.set(0.85, 1.22, 0.45);
    const lampShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 0.22, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.0 }),
    );
    lampShade.position.set(0.85, 1.5, 0.45);
    shop.add(desk, openBook, lampBase, lampShade);
  } else {
    // Cozy Tea House with real steaming pouring table & cups
    const bar = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.95, 0.85), teakMat);
    bar.position.set(0, 0.72, -2.2);
    const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), goldMat);
    teapot.position.set(-0.5, 1.32, -2.2);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.26, 8), goldMat);
    spout.rotation.z = -0.9;
    spout.position.set(-0.28, 1.36, -2.2);
    shop.add(bar, teapot, spout);
    [-1.8, 1.8].forEach((tx) => {
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.55, 0.48, 12), teakMat);
      tbl.position.set(tx, 0.48, 0.7);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.14, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
      cup.position.set(tx - 0.18, 0.79, 0.7);
      const cup2 = cup.clone();
      cup2.position.set(tx + 0.18, 0.79, 0.7);
      const teaLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 8), new THREE.MeshBasicMaterial({ color: 0xb45309 }));
      teaLiquid.position.set(tx - 0.18, 0.86, 0.7);
      shop.add(tbl, cup, cup2, teaLiquid);
    });
  }

  const l = new THREE.PointLight(interiorKind === 'library' ? 0xfbbf24 : 0xfde68a, 1.5, 13);
  l.position.set(0, 2.75, 0.4);
  shop.add(l);
  houseLights.push(l);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.2, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 4.65;

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(7.8, 0.14, 2.2),
    new THREE.MeshStandardMaterial({ color: awningHex, roughness: 0.58 }),
  );
  awning.position.set(0, 3.05, 4.35);
  awning.rotation.x = 0.2;

  const subHint =
    interiorKind === 'tea'
      ? 'กด [E] รินชา & จิบชาเติมพลัง'
      : interiorKind === 'camera'
      ? 'กด [E] ชมกล้องฟิล์มสไตล์ญี่ปุ่น'
      : interiorKind === 'silver'
      ? 'กด [E] ชม & ซื้อเครื่องเงินล้านนา'
      : interiorKind === 'library'
      ? 'กด [E] อ่านหนังสือตำนานเมืองเก่า'
      : 'เดินเข้าชมด้านในได้';
  const sTex = createThaiSignTexture(titleTh, subHint, '#451a03');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.96, 0.14),
    [teakMat, teakMat, teakMat, teakMat, new THREE.MeshBasicMaterial({ map: sTex }), new THREE.MeshBasicMaterial({ map: sTex })],
  );
  sign.position.set(0, 4.15, 3.85);

  shop.add(roof, awning, sign);
  return shop;
}

export function buildLowKhantokeChillTable(textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const bambooMat = new THREE.MeshStandardMaterial({ map: textures.bambooWeave, color: 0xffffff, roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const mat = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.08, 3.1), bambooMat);
  mat.position.y = 0.04;
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.6, 0.36, 14), woodMat);
  tray.position.y = 0.24;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.12, 10), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3 }));
  bowl.position.set(-0.22, 0.46, 0.1);
  const kratib = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.2, 10), bambooMat);
  kratib.position.set(0.24, 0.5, -0.08);
  g.add(mat, tray, bowl, kratib);

  const cushionCols = [0xbe123c, 0x0f766e, 0xd97706, 0x1d4ed8];
  [
    [-1.05, 0],
    [1.05, 0],
    [0, -1.05],
    [0, 1.05],
  ].forEach(([cx, cz], idx) => {
    const c = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.14, 0.56),
      new THREE.MeshStandardMaterial({ color: cushionCols[idx], roughness: 0.78 }),
    );
    c.position.set(cx, 0.14, cz);
    g.add(c);
  });
  return g;
}

export function buildRailwayTrackSegment(length: number, textures: ProceduralTextureSet): THREE.Group {
  const g = new THREE.Group();
  const ballastMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.95 });
  const sleeperMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0x5c3a21, roughness: 0.88 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.82, roughness: 0.28 });

  // Gravel ballast bed running along local X axis
  const bed = new THREE.Mesh(new THREE.BoxGeometry(length, 0.16, 3.4), ballastMat);
  bed.position.y = 0.08;
  g.add(bed);

  // Wooden sleepers (ไม้หมอนรถไฟ)
  const count = Math.floor(length / 1.4);
  const sleeperGeo = new THREE.BoxGeometry(0.26, 0.12, 2.4);
  for (let i = 0; i <= count; i++) {
    const sx = -length / 2 + i * 1.4;
    const sleeper = new THREE.Mesh(sleeperGeo, sleeperMat);
    sleeper.position.set(sx, 0.19, 0);
    g.add(sleeper);
  }

  // Twin steel rails
  [-0.78, 0.78].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.14, 0.12), railMat);
    rail.position.set(0, 0.31, rz);
    g.add(rail);
  });

  return g;
}

export function buildTrainStation(
  station: TrainStationDef,
  textures: ProceduralTextureSet,
  houseLights: THREE.PointLight[],
): THREE.Group {
  const g = new THREE.Group();
  const platformMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xe2e8f0, roughness: 0.78 });
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.56 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const locoGreenMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.36, metalness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.75 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.65 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 });
  const lampGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.5 });

  // Raised concrete boarding platform (13.6m x 4.6m, height 0.42m)
  const platform = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.42, 4.6), platformMat);
  platform.position.set(0, 0.21, 0);
  const safetyLine = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.05, 0.24), yellowMat);
  safetyLine.position.set(0, 0.43, 1.98);
  g.add(platform, safetyLine);

  // Open-air scenic platform (NO obstructing low front roof or front pillars!)
  [-5.8, -0.2, 5.8].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 3.4, 8), teakMat);
    col.position.set(px, 2.1, -1.75);
    g.add(col);
  });
  // Slim rear-mounted canopy only behind the ticket booth so the train & tracks are 100% open
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.18, 2.1), roofMat);
  canopy.position.set(0, 3.85, -1.75);
  canopy.rotation.x = 0.08;
  const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(12.9, 0.12, 0.16), goldMat);
  canopyTrim.position.set(0, 3.78, -0.72);
  g.add(canopy, canopyTrim);

  // Wooden ticket kiosk, Automated Ticket Vending Machine & waiting benches (facing -Z outward toward players!)
  const ticketBooth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 1.4), teakMat);
  ticketBooth.position.set(-3.4, 1.52, -1.1);
  const ticketWindow = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 0.1), creamMat);
  ticketWindow.position.set(-3.4, 1.75, -1.84);

  // Automated Ticket Vending Machine (ตู้จำหน่ายตั๋วรถไฟอัตโนมัติ — หันหน้าจอ/ปุ่มกดออกมาทางด้านหน้า -Z)
  const vendBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 1.9, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.5 }),
  );
  vendBox.position.set(-0.9, 1.37, -1.15);
  const vendTouch = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.82, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.0 }),
  );
  vendTouch.position.set(-0.9, 1.58, -1.53);
  const vendSlot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.1), goldMat);
  vendSlot.position.set(-0.9, 0.92, -1.54);
  const vendSignTex = createThaiSignTexture('ตู้จำหน่ายตั๋ว', 'กด [E] ซื้อตั๋วขึ้นรถไฟ', '#0369a1');
  const vendTopSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.42, 0.12),
    [goldMat, goldMat, goldMat, goldMat, new THREE.MeshBasicMaterial({ map: vendSignTex }), new THREE.MeshBasicMaterial({ map: vendSignTex })],
  );
  vendTopSign.position.set(-0.9, 2.58, -1.2);
  vendTopSign.rotation.y = Math.PI;

  const bench1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 0.6), teakMat);
  bench1.position.set(2.4, 0.88, -0.8);
  const bLegL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.52), darkIronMat);
  bLegL.position.set(1.3, 0.65, -0.8);
  const bLegR = bLegL.clone();
  bLegR.position.x = 3.5;
  g.add(ticketBooth, ticketWindow, vendBox, vendTouch, vendSlot, vendTopSign, bench1, bLegL, bLegR);

  // Vintage station clock, lamp post & railway signal post
  const signalPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.8, 8), darkIronMat);
  signalPost.position.set(6.2, 2.3, 1.7);
  const sigGreen = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.5 }),
  );
  sigGreen.position.set(6.2, 3.85, 1.85);
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), darkIronMat);
  lampPost.position.set(-6.1, 2.0, 1.6);
  const lampOrb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), lampGlowMat);
  lampOrb.position.set(-6.1, 3.65, 1.6);
  g.add(signalPost, sigGreen, lampPost, lampOrb);

  // Giant Thai Station Signboard (both front and back faces readable!)
  const signTex = createThaiSignTexture(station.stationNameTh, `สายรถไฟล้านนา • ค่าตั๋ว ฿${station.fareBaht}`, '#7c2d12');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 1.38, 0.2),
    [goldMat, goldMat, goldMat, goldMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 4.95, -2.18);
  const frontSign = sign.clone();
  frontSign.position.set(0, 4.55, 2.05);
  g.add(sign, frontSign);

  // Parked Heritage Lanna Steam-Diesel Locomotive + Passenger Carriage on tracks (local +Z = 4.35)
  const train = new THREE.Group();
  const locoChassis = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.5, 2.1), darkIronMat);
  locoChassis.position.set(2.4, 0.85, 0);
  const locoBody = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.45, 1.9), locoGreenMat);
  locoBody.position.set(3.1, 1.8, 0);
  const locoCab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.1, 2.05), locoGreenMat);
  locoCab.position.set(0.55, 2.15, 0);
  const locoStripe = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 2.06), goldMat);
  locoStripe.position.set(2.4, 1.5, 0);
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.9, 10), darkIronMat);
  chimney.position.set(4.3, 2.85, 0);
  const headlamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), lampGlowMat);
  headlamp.position.set(5.05, 1.9, 0);
  // Passenger carriage coupled behind
  const carriage = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.05, 2.0), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.48 }));
  carriage.position.set(-4.0, 1.95, 0);
  const carriageStripe = new THREE.Mesh(new THREE.BoxGeometry(5.64, 0.22, 2.04), creamMat);
  carriageStripe.position.set(-4.0, 1.6, 0);
  const carriageRoof = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.25, 2.15), darkIronMat);
  carriageRoof.position.set(-4.0, 3.08, 0);
  const coupler = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.18, 0.24), darkIronMat);
  coupler.position.set(-0.85, 0.85, 0);
  // Carriage glowing windows
  [-5.6, -4.4, -3.2, -2.0].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 2.08), lampGlowMat);
    win.position.set(wx, 2.22, 0);
    train.add(win);
  });
  // Wheels
  [-6.0, -4.6, -3.2, -2.0, 0.4, 1.8, 3.2, 4.4].forEach((wx) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 2.18, 12), darkIronMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.62, 0);
    train.add(wheel);
  });
  train.add(locoChassis, locoBody, locoCab, locoStripe, chimney, headlamp, carriage, carriageStripe, carriageRoof, coupler);
  train.position.set(0.4, 0.05, 4.35);
  g.add(train);

  const stationLight = new THREE.PointLight(0xfef08a, 2.5, 22);
  stationLight.position.set(0, 3.6, 0.8);
  g.add(stationLight);
  houseLights.push(stationLight);

  return g;
}

/** Upgraded Walk-In Real Kitchen: ครัวไม้สัก (Teak Kitchen House) */
export function buildTeakKitchenHouse(textures: ProceduralTextureSet, houseLights: THREE.PointLight[]): THREE.Group {
  const g = new THREE.Group();
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const tileMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.52 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.62 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.25, metalness: 0.8 });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.24, 6.8), tileMat);
  floor.position.y = 0.12;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.2, 0.24), teakMat);
  backWall.position.set(0, 1.72, -3.28);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.2, 6.8), teakMat);
  leftWall.position.set(-4.18, 1.72, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.2, 6.8), teakMat);
  rightWall.position.set(4.18, 1.72, 0);
  // Open front doorway so players walk freely into the kitchen
  const frontL = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.2, 0.24), teakMat);
  frontL.position.set(-3.2, 1.72, 3.28);
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.2, 0.24), teakMat);
  frontR.position.set(3.2, 1.72, 3.28);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.4, 2.1, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 4.35;
  g.add(floor, backWall, leftWall, rightWall, frontL, frontR, roof);

  // Back Kitchen Counter with Gas Stove, Wok, Clay Pot & Sink
  const counter = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.92, 0.95), teakMat);
  counter.position.set(-0.6, 0.7, -2.55);
  const stove = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.72), ironMat);
  stove.position.set(-2.2, 1.21, -2.55);
  const wok = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.18, 0.16, 12), ironMat);
  wok.position.set(-2.2, 1.34, -2.55);
  const clayPot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.34, 12), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 }));
  clayPot.position.set(-0.6, 1.34, -2.55);
  const sink = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.65), steelMat);
  sink.position.set(1.3, 1.19, -2.55);
  // Vintage Refrigerator on Right
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.0, 0.92), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.32 }));
  fridge.position.set(3.25, 1.24, -2.55);
  // Mortar & Pestle Prep Island
  const island = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.86, 1.1), teakMat);
  island.position.set(-0.4, 0.66, 0.45);
  const mortar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.28, 10), new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.85 }));
  mortar.position.set(-0.4, 1.24, 0.45);
  // Spice Rack on Back Wall
  const spiceShelf = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.1, 0.32), teakMat);
  spiceShelf.position.set(-0.6, 2.25, -3.05);
  g.add(counter, stove, wok, clayPot, sink, fridge, island, mortar, spiceShelf);

  const signTex = createThaiSignTexture('ครัวไม้สักล้านนา', 'เดินเข้ามาตำน้ำพริก & ทำอาหารเหนือได้เลย!', '#7c2d12');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(5.0, 1.0, 0.14),
    [teakMat, teakMat, teakMat, teakMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 4.05, 3.65);
  g.add(sign);

  const kl = new THREE.PointLight(0xfde68a, 2.2, 16);
  kl.position.set(0, 2.75, 0);
  g.add(kl);
  houseLights.push(kl);
  return g;
}

/** Grand Prominent Landmark: หอดูดาวเวียงเหนือ (Observatory) */
export function buildObservatoryBuilding(textures: ProceduralTextureSet, houseLights: THREE.PointLight[]): THREE.Group {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xf8fafc, roughness: 0.52 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 });
  const domeMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.28, metalness: 0.58 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.82 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42 });

  // Grand raised tiered stone plinth
  const plinthOuter = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 8.2, 0.42, 24), stoneMat);
  plinthOuter.position.y = 0.21;
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.8, 0.36, 24), floorMat);
  floor.position.y = 0.58;
  // Classical colonnade pillars around the raised rotunda perimeter
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    if (Math.sin(a) > 0.75) continue; // Keep wide open entrance unobstructed
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 5.2, 10), whiteMat);
    col.position.set(Math.cos(a) * 6.0, 3.2, Math.sin(a) * 6.0);
    g.add(col);
  }
  const wallArc = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 5.4, 24, 1, true, Math.PI * 0.22, Math.PI * 1.56), whiteMat);
  wallArc.material.side = THREE.DoubleSide;
  wallArc.position.y = 3.45;
  const trimRing = new THREE.Mesh(new THREE.TorusGeometry(6.15, 0.22, 10, 32), goldMat);
  trimRing.rotation.x = Math.PI / 2;
  trimRing.position.y = 6.1;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(5.8, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), domeMat);
  dome.position.y = 6.1;
  // Brass celestial meridian arc & finial spire crowning the grand observatory
  const meridian = new THREE.Mesh(new THREE.TorusGeometry(5.95, 0.14, 8, 28, Math.PI), goldMat);
  meridian.position.y = 6.1;
  const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), goldMat);
  spire.position.y = 12.6;

  // Giant Brass Telescope inside
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.72, 2.2, 12), floorMat);
  ped.position.set(0, 1.8, -0.4);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 4.8, 14), goldMat);
  tube.rotation.x = -Math.PI * 0.32;
  tube.position.set(0, 3.55, 0.5);
  const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 10), floorMat);
  eyepiece.rotation.x = -Math.PI * 0.32;
  eyepiece.position.set(0, 2.35, -1.4);

  const signTex = createThaiSignTexture('หอดูดาวเวียงเหนือ', 'เปิดกลางคืน 18:30–05:30 น. • กด [E]', '#1e3a8a');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 1.15, 0.18),
    [goldMat, goldMat, goldMat, goldMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 6.85, 6.65);

  g.add(plinthOuter, floor, wallArc, trimRing, dome, meridian, spire, ped, tube, eyepiece, sign);
  const ol = new THREE.PointLight(0x93c5fd, 1.9, 20);
  ol.position.set(0, 4.2, 0.6);
  g.add(ol);
  houseLights.push(ol);
  return g;
}

/** Wooden Homestay Veranda Check-In Stage for Character Setup Screen */
export function buildHomestayVerandaStage(textures: ProceduralTextureSet): { group: THREE.Group; foliage: THREE.Object3D[] } {
  const group = new THREE.Group();
  const foliage: THREE.Object3D[] = [];
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xfff7ed, roughness: 0.72 });
  const darkTeak = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0x7c4a21, roughness: 0.78 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x4d7c3f, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55 });

  // Wooden veranda deck planks
  const deck = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.3, 6.2), teakMat);
  deck.position.set(0, -0.15, 0);
  deck.receiveShadow = true;
  group.add(deck);

  // Carved wooden railing across the back
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.14, 0.2), darkTeak);
  topRail.position.set(0, 1.05, -2.55);
  const botRail = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.1, 0.16), darkTeak);
  botRail.position.set(0, 0.25, -2.55);
  group.add(topRail, botRail);
  for (let x = -4.0; x <= 4.0; x += 0.8) {
    const baluster = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), darkTeak);
    baluster.position.set(x, 0.65, -2.55);
    group.add(baluster);
  }

  // Framing wooden veranda posts + warm eaves overhead
  [-3.8, 3.8].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.4, 10), darkTeak);
    post.position.set(px, 2.1, -2.55);
    group.add(post);
  });

  // Soft misty morning hills & lawn backdrop behind the veranda
  const hillBack = new THREE.Mesh(new THREE.SphereGeometry(14, 18, 12), grassMat);
  hillBack.scale.set(1.8, 0.42, 0.8);
  hillBack.position.set(-2, -1.8, -14);
  const hillRight = new THREE.Mesh(new THREE.SphereGeometry(12, 16, 12), new THREE.MeshStandardMaterial({ color: 0x3b6e4c, roughness: 0.92 }));
  hillRight.scale.set(1.6, 0.55, 0.85);
  hillRight.position.set(9, -1.2, -18);
  group.add(hillBack, hillRight);

  // Swaying bamboo/leaf sprigs and potted flowers beside the check-in spot
  [-2.6, 2.7].forEach((fx, idx) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.45, 10), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 }));
    pot.position.set(fx, 0.225, -1.65);
    const shrub = new THREE.Group();
    shrub.position.set(fx, 0.46, -1.65);
    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.72, 6), leafMat);
      leaf.position.set((i - 1.5) * 0.14, 0.28, (i % 2) * 0.1);
      leaf.rotation.z = (i - 1.5) * 0.25;
      shrub.add(leaf);
    }
    const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), flowerMat);
    bloom.position.set(idx === 0 ? 0.12 : -0.12, 0.52, 0.12);
    shrub.add(bloom);
    foliage.push(shrub);
    group.add(pot, shrub);
  });

  // Hanging morning lantern on upper-right post
  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.13, 0.34, 10),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.65 }),
  );
  lantern.position.set(2.8, 3.1, -1.8);
  group.add(lantern);

  return { group, foliage };
}

/** บ้านเสี่ยชัย/ลุงชัย next to the motorbike/vehicle showroom */
export function buildSiaChaiHouse(textures: ProceduralTextureSet, houseLights: THREE.PointLight[]): THREE.Group {
  const g = new THREE.Group();
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const wallMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xe0f2fe, roughness: 0.75 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.7 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 5.8), wallMat);
  plinth.position.y = 0.14;
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.8, 5.4), wallMat);
  body.position.y = 1.68;
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.14), teakMat);
  door.position.set(0, 1.38, 2.72);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), goldMat);
  knob.position.set(0.42, 1.32, 2.82);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.9, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 4.02;
  const signTex = createThaiSignTexture('บ้านเสี่ยชัย (ลุงชัย)', 'ดึกร้านปิด? กด [E] เคาะประตูเรียกซื้อรถ!', '#0369a1');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.9, 0.14),
    [teakMat, teakMat, teakMat, teakMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 3.35, 3.15);
  const porchLight = new THREE.PointLight(0xfef08a, 1.6, 12);
  porchLight.position.set(0, 2.6, 3.2);
  g.add(plinth, body, door, knob, roof, sign, porchLight);
  houseLights.push(porchLight);
  return g;
}

/** ร้านเช่าจักรยาน & เรือเวียงเหนือ (Bike 24/7 + Boat 06:00–20:00) */
export function buildBikeBoatRentalShop(textures: ProceduralTextureSet, houseLights: THREE.PointLight[]): THREE.Group {
  const g = new THREE.Group();
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.58 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.3, metalness: 0.75 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.24, 5.4), teakMat);
  deck.position.y = 0.12;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.9, 0.22), teakMat);
  backWall.position.set(0, 1.68, -2.55);
  [-3.6, 3.6].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.0, 8), teakMat);
    col.position.set(px, 1.68, 2.4);
    g.add(col);
  });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.28, 5.8), roofMat);
  roof.position.set(0, 3.25, 0);

  // 3 Displayed Rental Bicycles
  [-2.2, 0, 2.2].forEach((bx, idx) => {
    const frameCol = [0xef4444, 0x0ea5e9, 0x22c55e][idx];
    const bike = new THREE.Group();
    [-0.45, 0.45].forEach((wx) => {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 8, 16), tireMat);
      wheel.position.set(wx, 0.36, 0);
      bike.add(wheel);
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.08), new THREE.MeshStandardMaterial({ color: frameCol }));
    bar.position.set(0, 0.68, 0);
    const handlebar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.56), steelMat);
    handlebar.position.set(0.38, 0.92, 0);
    bike.position.set(bx, 0.24, 0.85);
    g.add(bike);
    bike.add(bar, handlebar);
  });

  // Air Pump & Wash Bucket
  const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.72, 8), yellowMat);
  pump.position.set(-3.1, 0.6, -1.6);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 10), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 }));
  bucket.position.set(3.0, 0.42, -1.5);

  const signTex = createThaiSignTexture('ร้านเช่าจักรยาน & เรือ', 'จักรยาน ๒๔ ชม. • เรือ 06:00–20:00 น.', '#0e7490');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.0, 0.14),
    [teakMat, teakMat, teakMat, teakMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 4.15, 3.1);
  g.add(deck, backWall, roof, pump, bucket, sign);

  const bl = new THREE.PointLight(0xfef08a, 1.8, 14);
  bl.position.set(0, 2.8, 0.5);
  g.add(bl);
  houseLights.push(bl);
  return g;
}

/** ศาลาชมวิวสวนดอกไม้ (Flower Garden Gazebo) */
export function buildFlowerGardenGazebo(textures: ProceduralTextureSet, houseLights: THREE.PointLight[]): THREE.Group {
  const g = new THREE.Group();
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xbe185d, roughness: 0.56 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.75 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.36, 8), teakMat);
  base.position.y = 0.18;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.1, 8), teakMat);
    post.position.set(Math.cos(a) * 3.6, 1.85, Math.sin(a) * 3.6);
    g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.0, 2.2, 8), roofMat);
  roof.position.y = 4.45;
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.2, 8), goldMat);
  finial.position.y = 6.0;
  const signTex = createThaiSignTexture('ศาลาชมวิวสวนดอกไม้', 'จุดเช็กอินถ่ายภาพ • กด [E]', '#9d174d');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.8, 0.14),
    [goldMat, goldMat, goldMat, goldMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 3.9, 4.15);
  const l = new THREE.PointLight(0xfbcfe8, 2.0, 16);
  l.position.set(0, 2.8, 0);
  g.add(base, roof, finial, sign, l);
  houseLights.push(l);
  return g;
}

/** Traditional Thai floating house (เรือนแพ) resting on bamboo pontoons */
export function buildFloatingHouse(
  labelTh: string,
  textures: ProceduralTextureSet,
  houseLights: THREE.PointLight[],
): THREE.Group {
  const g = new THREE.Group();
  const bambooMat = new THREE.MeshStandardMaterial({ map: textures.bambooWeave, color: 0xe6c79c, roughness: 0.85 });
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.58 });
  const lanternMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.55, roughness: 0.35 });

  // Bamboo pontoon logs underneath deck
  for (let i = -3; i <= 3; i++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 7.6, 8), bambooMat);
    log.rotation.z = Math.PI / 2;
    log.position.set(0, 0.12, i * 0.62);
    g.add(log);
  }

  // Wooden floating deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.22, 5.2), teakMat);
  deck.position.y = 0.4;
  g.add(deck);

  // Single-story open-veranda floating house cabin
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.6, 0.22), teakMat);
  backWall.position.set(0, 1.8, -1.9);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 3.0), teakMat);
  leftWall.position.set(-2.7, 1.8, -0.5);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 3.0), teakMat);
  rightWall.position.set(2.7, 1.8, -0.5);
  g.add(backWall, leftWall, rightWall);

  // Veranda posts + pitched roof
  [-3.2, -1.0, 1.0, 3.2].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 2.7, 8), teakMat);
    post.position.set(px, 1.85, 2.1);
    g.add(post);
  });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.9, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.22, 1.0, 0.85);
  roof.position.set(0, 4.05, 0.05);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.14, 0.2), goldMat);
  ridge.position.set(0, 4.95, 0.05);
  g.add(roof, ridge);

  // Glowing hanging lanterns & clear sign
  [-2.1, 2.1].forEach((lx) => {
    const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.42, 8), lanternMat);
    lan.position.set(lx, 2.65, 2.1);
    g.add(lan);
  });
  const sTex = createThaiSignTexture(labelTh, 'เรือนแพริมน้ำเวียงเหนือ', '#0369a1');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.72, 0.12),
    [goldMat, goldMat, goldMat, goldMat, new THREE.MeshBasicMaterial({ map: sTex }), new THREE.MeshBasicMaterial({ map: sTex })],
  );
  sign.position.set(0, 3.25, 2.25);
  const light = new THREE.PointLight(0xfde68a, 1.2, 12);
  light.position.set(0, 2.5, 1.0);
  g.add(sign, light);
  houseLights.push(light);
  return g;
}

/** Standout "ข้าวเหนียวหมูปิ้ง" grilled pork & sticky rice showcase stall with grill rack & smoke puffs */
export function buildMooPingShowcaseStall(textures: ProceduralTextureSet): {
  group: THREE.Group;
  smokePuffs: THREE.Mesh[];
} {
  const g = new THREE.Group();
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.72 });
  const redAwning = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.65 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.7, roughness: 0.4 });
  const emberMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.6 });
  const porkMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.45 });
  const bambooMat = new THREE.MeshStandardMaterial({ map: textures.bambooWeave, color: 0xfde68a, roughness: 0.8 });

  // Main wood stall frame & counter
  const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.95, 2.2), teakMat);
  base.position.set(0, 0.48, 0);
  [-2.35, 2.35].forEach((px) => {
    [-0.95, 0.95].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 2.9, 8), teakMat);
      col.position.set(px, 1.45, pz);
      g.add(col);
    });
  });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.2, 3.0), redAwning);
  roof.position.set(0, 2.95, 0.15);
  roof.rotation.x = 0.08;
  g.add(base, roof);

  // Iconic Thai charcoal grill rack with glowing embers & skewered pork rows
  const grill = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.26, 0.85), ironMat);
  grill.position.set(-0.7, 1.08, 0.35);
  const coals = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.08, 0.65), emberMat);
  coals.position.set(-0.7, 1.22, 0.35);
  g.add(grill, coals);

  for (let i = 0; i < 8; i++) {
    const sx = -1.7 + i * 0.29;
    const meat = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.48), porkMat);
    meat.position.set(sx, 1.32, 0.35);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 6), bambooMat);
    stick.rotation.x = Math.PI / 2;
    stick.position.set(sx, 1.31, 0.45);
    g.add(meat, stick);
  }

  // Stacked bamboo sticky-rice baskets (กระติ๊บข้าวเหนียว) on right side of counter
  [1.1, 1.75].forEach((bx, idx) => {
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.38, 12), bambooMat);
    basket.position.set(bx, 1.15, 0.25 - idx * 0.3);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 12), teakMat);
    lid.position.set(bx, 1.36, 0.25 - idx * 0.3);
    g.add(basket, lid);
  });

  // High-visibility unblocked signboard
  const sTex = createThaiSignTexture('🔥 ข้าวเหนียวหมูปิ้งเตาถ่าน', 'หอมอร่อยร้อนๆ ไม้ละ ๑๐ บาท • กด [E]', '#991b1b');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.92, 0.14),
    [goldMat, goldMat, goldMat, goldMat, new THREE.MeshBasicMaterial({ map: sTex }), new THREE.MeshBasicMaterial({ map: sTex })],
  );
  sign.position.set(0, 3.65, 1.15);
  g.add(sign);

  // Soft rising charcoal grill smoke puffs (animated in engine loop)
  const smokePuffs: THREE.Mesh[] = [];
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.48, depthWrite: false });
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22 + (i % 3) * 0.08, 7, 7), smokeMat.clone());
    puff.position.set(-1.3 + (i % 4) * 0.45, 1.55 + i * 0.25, 0.35);
    puff.userData.phase = i * 1.1;
    puff.userData.baseX = puff.position.x;
    g.add(puff);
    smokePuffs.push(puff);
  }

  return { group: g, smokePuffs };
}

/** Lightweight cute 3D bicycle with spinning wheels & crank group for pedaling animation */
export function buildRideableBicycleMesh(colorHex = '#0284c7'): THREE.Group {
  const bike = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.45 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.8, roughness: 0.25 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.7 });

  const makeWheel = (zPos: number, name: string) => {
    const wGroup = new THREE.Group();
    wGroup.name = name;
    wGroup.position.set(0, 0.38, zPos);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 8, 18), tireMat);
    tire.rotation.y = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 8), metalMat);
    hub.rotation.z = Math.PI / 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.68, 0.03), metalMat);
    wGroup.add(tire, hub, spoke);
    return wGroup;
  };
  const frontWheel = makeWheel(0.58, 'frontWheel');
  const rearWheel = makeWheel(-0.56, 'rearWheel');

  // Diamond bike frame
  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.92, 6), frameMat);
  topBar.rotation.x = Math.PI / 2;
  topBar.position.set(0, 0.78, 0.0);
  const downBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.82, 6), frameMat);
  downBar.rotation.x = 0.68;
  downBar.position.set(0, 0.56, 0.26);
  const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.58, 6), metalMat);
  seatPost.position.set(0, 0.68, -0.22);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.28), seatMat);
  seat.position.set(0, 0.98, -0.22);

  // Fork + handlebar steering group
  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.72, 6), frameMat);
  fork.position.set(0, 0.72, 0.48);
  fork.rotation.x = -0.22;
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.62, 6), metalMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.06, 0.42);
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.24), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 }));
  basket.position.set(0, 0.92, 0.58);

  // Pedal crank group
  const crank = new THREE.Group();
  crank.name = 'pedalCrank';
  crank.position.set(0, 0.36, -0.05);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.04), metalMat);
  crank.add(bar);

  bike.add(frontWheel, rearWheel, topBar, downBar, seatPost, seat, fork, handlebar, basket, crank);
  return bike;
}

/** ธนาคารเวียงเหนือ (Wiang Nuea Bank) — Lanna teak & brass bank with ATM kiosk and clear signboard */
export function buildLannaBankBuilding(
  textures: ProceduralTextureSet,
  houseLights: THREE.PointLight[],
): THREE.Group {
  const g = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xf8fafc, roughness: 0.72 });
  const teakMat = new THREE.MeshStandardMaterial({ map: textures.teakWood, color: 0xffffff, roughness: 0.65 });
  const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.45, metalness: 0.2 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.75 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.38,
    roughness: 0.12,
    metalness: 0.35,
  });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.35, 6.2), emeraldMat);
  floor.position.y = 0.175;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.6, 0.26), wallMat);
  backWall.position.set(0, 2.0, -2.75);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.6, 5.4), wallMat);
  leftWall.position.set(-4.07, 2.0, -0.15);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.6, 5.4), wallMat);
  rightWall.position.set(4.07, 2.0, -0.15);

  // Brass-framed open glass entrance pillars
  [-3.8, -1.8, 1.8, 3.8].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 3.6, 10), goldMat);
    pillar.position.set(px, 2.0, 2.55);
    g.add(pillar);
  });
  const glassL = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.6, 0.08), glassMat);
  glassL.position.set(-2.8, 1.65, 2.55);
  const glassR = glassL.clone();
  glassR.position.x = 2.8;

  // Classic emerald pitched roof with golden trim
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 1.85, 4), emeraldMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.18, 1, 0.85);
  roof.position.y = 4.65;
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.22, 6.6), goldMat);
  cornice.position.y = 3.82;

  // Interior teller counter & ATM kiosk outside right
  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.05, 0.85), teakMat);
  counter.position.set(-0.5, 0.88, -0.8);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.1, 0.95), goldMat);
  counterTop.position.set(-0.5, 1.44, -0.8);

  const atmBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 1.85, 0.62),
    new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.35, metalness: 0.4 }),
  );
  atmBody.position.set(3.2, 1.25, 2.0);
  const atmScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.52, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x0284c7, emissiveIntensity: 1.0 }),
  );
  atmScreen.position.set(3.2, 1.48, 2.33);

  const signTex = createThaiSignTexture('ธนาคารเวียงเหนือ', 'ฝาก • ถอน • เติมเงินบัตร • สแกนจ่าย', '#065f46');
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.95, 0.16),
    [goldMat, goldMat, goldMat, goldMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  sign.position.set(0, 4.18, 3.05);

  const light = new THREE.PointLight(0xd1fae5, 1.8, 16);
  light.position.set(0, 2.9, 1.2);
  g.add(floor, backWall, leftWall, rightWall, glassL, glassR, roof, cornice, counter, counterTop, atmBody, atmScreen, sign, light);
  houseLights.push(light);
  return g;
}

/** Lightweight 3D airport runway & Lanna airplane backdrop for check-in stage */
export function buildAirportRunwayAndPlane(): { group: THREE.Group; plane: THREE.Group; beacons: THREE.Mesh[] } {
  const group = new THREE.Group();

  // Soft tarmac runway strip
  const runway = new THREE.Mesh(
    new THREE.BoxGeometry(64, 0.14, 7.5),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 }),
  );
  runway.position.set(0, -0.08, -14);
  group.add(runway);

  // Dashed center line & runway edge beacons
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  for (let i = -5; i <= 5; i++) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 0.25), lineMat);
    dash.position.set(i * 5.2, 0.01, -14);
    group.add(dash);
  }
  const beacons: THREE.Mesh[] = [];
  for (let i = -4; i <= 4; i++) {
    const bMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0xfbbf24 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), bMat);
    b.position.set(i * 6.5, 0.18, -10.5);
    group.add(b);
    beacons.push(b);
  }

  // Stylized Lanna pastel passenger airplane
  const plane = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.2 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x818cf8, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.55 });
  const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 6.2, 8, 14), bodyMat);
  fuselage.rotation.z = Math.PI / 2;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.24, 1.75), accentMat);
  stripe.position.set(0, -0.05, 0);
  const wings = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.16, 8.6), bodyMat);
  wings.position.set(-0.2, -0.1, 0);
  const wingTipL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.16), goldMat);
  wingTipL.position.set(-0.4, 0.28, 4.3);
  const wingTipR = wingTipL.clone();
  wingTipR.position.z = -4.3;
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.9, 0.16), accentMat);
  tailFin.position.set(-3.1, 1.0, 0);
  const tailWing = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 3.2), bodyMat);
  tailWing.position.set(-3.1, 0.2, 0);
  const beaconRed = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfb7185 }));
  beaconRed.position.set(-0.2, 0.2, 4.4);
  const beaconGreen = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
  beaconGreen.position.set(-0.2, 0.2, -4.4);
  beacons.push(beaconRed, beaconGreen);
  plane.add(fuselage, stripe, wings, wingTipL, wingTipR, tailFin, tailWing, beaconRed, beaconGreen);
  plane.position.set(-22, 3.2, -14);
  group.add(plane);

  return { group, plane, beacons };
}

