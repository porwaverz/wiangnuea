import * as THREE from 'three';
import { HeldItemVisual, WardrobeSelection } from '../game/types';

export interface ChubbyRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  handAnchor: THREE.Group;
  wardrobe: WardrobeSelection;
  heldVisual: HeldItemVisual;
}

export interface DogRig {
  root: THREE.Group;
  body: THREE.Group;
  headGroup: THREE.Group;
  tail: THREE.Mesh;
  leftEar: THREE.Mesh;
  rightEar: THREE.Mesh;
  legs: THREE.Mesh[];
}

export function disposeObject3D(root: THREE.Object3D, sharedTextures?: Set<THREE.Texture>) {
  root.traverse((obj) => {
    const anyObj = obj as THREE.Mesh & THREE.Points & THREE.Line;
    if (anyObj.geometry) {
      anyObj.geometry.dispose();
    }
    if (anyObj.material) {
      const mats = Array.isArray(anyObj.material) ? anyObj.material : [anyObj.material];
      for (const mat of mats) {
        const stdMat = mat as THREE.MeshStandardMaterial & THREE.MeshBasicMaterial & THREE.PointsMaterial;
        if (stdMat.map && !sharedTextures?.has(stdMat.map)) stdMat.map.dispose();
        if (stdMat.emissiveMap && !sharedTextures?.has(stdMat.emissiveMap)) stdMat.emissiveMap.dispose();
        mat.dispose();
      }
    }
  });
}

export function buildHeldItemMesh(kind: HeldItemVisual): THREE.Group | null {
  if (kind === 'none') return null;
  const g = new THREE.Group();

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.7 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.75 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 });

  if (kind === 'khantoke') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.14, 14), woodMat);
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 0.06, 16), redMat);
    tray.position.y = 0.1;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.025, 8, 20), goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.13;
    const stickyBasket = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.12, 10), new THREE.MeshStandardMaterial({ color: 0xd9a760, roughness: 0.8 }));
    stickyBasket.position.set(0.12, 0.18, 0.05);
    const curryBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.07, 12), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3 }));
    curryBowl.position.set(-0.12, 0.16, -0.06);
    const soup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 12), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.2 }));
    soup.position.set(-0.12, 0.19, -0.06);
    g.add(base, tray, rim, stickyBasket, curryBowl, soup);
    g.position.set(-0.18, 0.05, 0.25);
    return g;
  }

  if (kind === 'mortar') {
    const stone = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.24, 14), stone);
    const pestle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.32, 10), woodMat);
    pestle.position.set(0.05, 0.14, 0);
    pestle.rotation.z = -0.35;
    g.add(body, pestle);
    g.position.set(-0.1, 0.02, 0.2);
    return g;
  }

  if (kind === 'lantern') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), woodMat);
    pole.rotation.x = Math.PI / 3;
    pole.position.set(0, 0.12, 0.18);
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.11, 0.28, 12),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4, roughness: 0.5 }),
    );
    body.position.set(0, 0.1, 0.38);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.08, 12), goldMat);
    cap.position.set(0, 0.27, 0.38);
    g.add(pole, body, cap);
    return g;
  }

  if (kind === 'incense') {
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.1, 10), goldMat);
    for (let i = -1; i <= 1; i++) {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 6), new THREE.MeshStandardMaterial({ color: 0xa16207 }));
      stick.position.set(i * 0.02, 0.16, 0);
      stick.rotation.z = i * 0.1;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), new THREE.MeshStandardMaterial({ color: 0xff5500, emissive: 0xff3300, emissiveIntensity: 2 }));
      tip.position.set(i * 0.035, 0.3, 0);
      g.add(stick, tip);
    }
    g.add(holder);
    g.position.set(0, 0.04, 0.15);
    return g;
  }

  if (kind === 'woven_cloth') {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.38, 12), redMat);
    roll.rotation.z = Math.PI / 2;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.1, 12), goldMat);
    stripe.rotation.z = Math.PI / 2;
    g.add(roll, stripe);
    g.position.set(-0.12, 0.04, 0.18);
    return g;
  }

  if (kind === 'herbs') {
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0xc29b61, roughness: 0.85 }));
    for (let i = 0; i < 4; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 6), greenMat);
      leaf.position.set(Math.cos(i * 1.5) * 0.06, 0.14, Math.sin(i * 1.5) * 0.06);
      leaf.rotation.z = (i - 1.5) * 0.25;
      g.add(leaf);
    }
    g.add(basket);
    g.position.set(-0.1, 0.02, 0.2);
    return g;
  }

  if (kind === 'fish_bucket') {
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.24, 12), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 }));
    const fish = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.12, 4, 8), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.25 }));
    fish.position.set(0, 0.14, 0.02);
    fish.rotation.z = 0.6;
    g.add(bucket, fish);
    g.position.set(0, -0.1, 0.12);
    return g;
  }

  if (kind === 'sword') {
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.2, 8), goldMat);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.05), goldMat);
    guard.position.y = 0.1;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.65, 0.015),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.15 }),
    );
    blade.position.y = 0.44;
    g.add(hilt, guard, blade);
    g.rotation.x = Math.PI * 0.28;
    g.position.set(0, 0.05, 0.16);
    return g;
  }

  if (kind === 'coffee_tray') {
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.04, 14), woodMat);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.12, 10), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.2 }));
    cup.position.set(0.06, 0.08, 0);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.16, 10), goldMat);
    pot.position.set(-0.08, 0.1, 0);
    g.add(tray, cup, pot);
    g.position.set(-0.12, 0.04, 0.22);
    return g;
  }

  if (kind === 'bowl_khaosoi') {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.11, 0.14, 14), new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.25 }));
    const curry = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 14), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.2 }));
    curry.position.y = 0.06;
    const crispy = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }));
    crispy.scale.set(1.2, 0.5, 1.2);
    crispy.position.y = 0.09;
    const chop1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.28, 6), woodMat);
    chop1.rotation.z = 0.85;
    chop1.position.set(0.08, 0.1, 0.04);
    g.add(bowl, curry, crispy, chop1);
    g.position.set(-0.12, 0.02, 0.2);
    return g;
  }

  if (kind === 'bamboo_rice') {
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.17, 12), new THREE.MeshStandardMaterial({ color: 0xd9a760, roughness: 0.82 }));
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 }));
    lid.position.y = 0.1;
    const skewer = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.07), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55 }));
    skewer.position.set(0.12, 0.06, 0.06);
    g.add(basket, lid, skewer);
    g.position.set(-0.1, 0.03, 0.2);
    return g;
  }

  if (kind === 'snack_drink') {
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.22, 10), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, transparent: true, opacity: 0.88 }));
    bottle.position.set(0.05, 0.09, 0.02);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 8), redMat);
    cap.position.set(0.05, 0.21, 0.02);
    const snackBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.06), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 }));
    snackBox.position.set(-0.07, 0.06, -0.02);
    snackBox.rotation.y = 0.25;
    g.add(bottle, cap, snackBox);
    g.position.set(-0.08, 0.02, 0.18);
    return g;
  }

  if (kind === 'amulet') {
    const cord = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.015, 6, 14), goldMat);
    cord.position.y = 0.1;
    const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.65, metalness: 0.7, roughness: 0.2 }));
    pendant.position.y = -0.02;
    g.add(cord, pendant);
    g.position.set(0, 0.02, 0.16);
    return g;
  }

  if (kind === 'postcard') {
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.015), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 }));
    const art = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.018), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 }));
    art.position.y = 0.01;
    g.add(card, art);
    g.rotation.x = -0.3;
    g.position.set(-0.06, 0.05, 0.2);
    return g;
  }

  if (kind === 'lost_camera') {
    const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.1), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.6 }));
    const camTop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.1), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 }));
    camTop.position.y = 0.095;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12), new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.85 }));
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.07;
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 6, 12), redMat);
    strap.position.y = 0.11;
    g.add(camBody, camTop, lens, strap);
    g.position.set(-0.04, 0.04, 0.2);
    return g;
  }

  if (kind === 'flowers') {
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 });
    const wrapMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
    const wrap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 10), wrapMat);
    wrap.rotation.x = Math.PI;
    wrap.position.set(0, -0.02, 0);
    g.add(wrap);
    const blossomCols = [0xf472b6, 0xa78bfa, 0xfbbf24, 0xfb7185, 0xfde047];
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), stemMat);
      stem.position.set(Math.cos(ang) * 0.05, 0.1, Math.sin(ang) * 0.05);
      const petal = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 8, 8),
        new THREE.MeshStandardMaterial({ color: blossomCols[i], roughness: 0.45 }),
      );
      petal.position.set(Math.cos(ang) * 0.08, 0.21 + (i % 2) * 0.04, Math.sin(ang) * 0.08);
      g.add(stem, petal);
    }
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.45 }),
    );
    center.position.set(0, 0.24, 0);
    g.add(center);
    g.position.set(-0.08, 0.04, 0.22);
    return g;
  }

  // money_tree
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.14, 10), goldMat);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), woodMat);
  stem.position.y = 0.25;
  g.add(pot, stem);
  for (let i = 0; i < 6; i++) {
    const bill = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 0.01), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x22c55e : 0xa855f7, roughness: 0.5 }));
    bill.position.set(Math.cos(i * 1.1) * 0.1, 0.25 + i * 0.04, Math.sin(i * 1.1) * 0.1);
    bill.rotation.y = i * 0.7;
    g.add(bill);
  }
  g.position.set(0, 0.02, 0.18);
  return g;
}

export function buildChubbyCharacter(
  wardrobe: WardrobeSelection,
  heldVisual: HeldItemVisual = 'none',
  contactShadowTex?: THREE.Texture,
): ChubbyRig {
  const root = new THREE.Group();

  if (contactShadowTex) {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 1.15),
      new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false, opacity: 0.48 }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    root.add(shadow);
  }

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({ color: wardrobe.skinTone || '#f5d0b5', roughness: 0.65 });
  const topMat = new THREE.MeshStandardMaterial({ color: wardrobe.topColor || '#233c63', roughness: 0.72 });
  const bottomMat = new THREE.MeshStandardMaterial({ color: wardrobe.bottomColor || '#8b1e24', roughness: 0.68 });
  const hairMat = new THREE.MeshStandardMaterial({ color: wardrobe.hairColor || '#241914', roughness: 0.6 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: wardrobe.shoesAccColor || '#5c4033', roughness: 0.5 });
  const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.4 });

  // Chubby rounded torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.62, 16), topMat);
  torso.position.y = 0.86;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Top style accents
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 8, 16), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 }));
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.15;
  bodyGroup.add(collar);

  if (wardrobe.topId.includes('hoodie')) {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), topMat);
    hood.scale.set(1.1, 0.6, 0.9);
    hood.position.set(0, 1.16, -0.22);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.12), topMat);
    pocket.position.set(0, 0.72, 0.36);
    bodyGroup.add(hood, pocket);
  } else if (wardrobe.topId.includes('hilltribe')) {
    // Colorful embroidered front panel + red trim
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.54, 0.06), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 }));
    trim.position.set(0, 0.86, 0.37);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.76), goldMat);
    band.position.set(0, 0.62, 0);
    bodyGroup.add(trim, band);
  } else if (wardrobe.topId.includes('barista')) {
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.56, 0.14), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 }));
    apron.position.set(0, 0.76, 0.36);
    bodyGroup.add(apron);
  } else if (wardrobe.topId.includes('lanna') || wardrobe.topId.includes('morhom') || wardrobe.topId.includes('shirt')) {
    for (let b = 0; b < 3; b++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), silverMat);
      btn.position.set(wardrobe.topId.includes('lanna') ? 0.1 : 0, 1.04 - b * 0.15, 0.39);
      bodyGroup.add(btn);
    }
  } else if (wardrobe.topId.includes('sweater')) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.05, 8, 16), topMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = 0.58;
    bodyGroup.add(rib);
  }

  // Bottom piece: long skirt, pleated skirt, shorts, jeans/cargo/sweatpants/sador
  const isLongSkirt = wardrobe.bottomId.includes('sinh') || wardrobe.bottomId.includes('long_skirt');
  const isShortSkirt = wardrobe.bottomId.includes('pleated') || (wardrobe.bottomId.includes('skirt') && !isLongSkirt);
  const isShorts = wardrobe.bottomId.includes('shorts');

  if (isLongSkirt) {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.49, 0.56, 16), bottomMat);
    skirt.position.y = 0.36;
    skirt.castShadow = true;
    const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.495, 0.51, 0.08, 16), goldMat);
    hem.position.y = 0.12;
    bodyGroup.add(skirt, hem);
  } else if (isShortSkirt) {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.5, 0.34, 16), bottomMat);
    skirt.position.y = 0.47;
    skirt.castShadow = true;
    bodyGroup.add(skirt);
  } else {
    const hip = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.38, 0.24, 14), bottomMat);
    hip.position.y = 0.52;
    bodyGroup.add(hip);
  }

  // Legs + Footwear styles
  const isBoots = wardrobe.shoesAccId.includes('boots');
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.18, 0.45, 0);
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.18, 0.45, 0);
  [leftLeg, rightLeg].forEach((leg, lIdx) => {
    const legMat = isLongSkirt || isShortSkirt || isShorts ? skinMat : bottomMat;
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.16, 6, 10), legMat);
    thigh.position.y = -0.18;
    if (isShorts) {
      const shortCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.14, 10), bottomMat);
      shortCuff.position.y = -0.06;
      leg.add(shortCuff);
    } else if (wardrobe.bottomId.includes('cargo')) {
      const sidePocket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.14), bottomMat);
      sidePocket.position.set(lIdx === 0 ? -0.13 : 0.13, -0.14, 0);
      leg.add(sidePocket);
    }
    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, isBoots ? 0.22 : 0.14, 0.34),
      shoeMat,
    );
    shoe.position.set(0, isBoots ? -0.33 : -0.37, 0.05);
    shoe.castShadow = true;
    leg.add(thigh, shoe);
    bodyGroup.add(leg);
  });

  // Chubby Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.46, 0);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 18), skinMat);
  head.scale.set(1.06, 0.96, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Cute glossy eyes + rosy cheeks + smile
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.15 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.6 });
  [-0.13, 0.13].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), eyeMat);
    eye.position.set(ex, 0.04, 0.32);
    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    sparkle.position.set(ex + 0.015, 0.06, 0.358);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), cheekMat);
    cheek.scale.set(1.2, 0.7, 0.4);
    cheek.position.set(ex * 1.65, -0.05, 0.29);
    headGroup.add(eye, sparkle, cheek);
  });

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 6, 12, Math.PI), eyeMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.04, 0.33);
  headGroup.add(smile);

  // Hair variations — lifted & face-framing so eyes stay completely unobstructed!
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.375, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), hairMat);
  hairCap.position.y = 0.08;
  headGroup.add(hairCap);

  if (wardrobe.hairStyleId.includes('messy')) {
    const bun = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), hairMat);
    bun.position.set(0, 0.44, -0.06);
    [-0.29, 0.29].forEach((sx) => {
      const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.18, 4, 8), hairMat);
      strand.position.set(sx, 0.0, 0.16);
      strand.rotation.z = sx > 0 ? -0.14 : 0.14;
      headGroup.add(strand);
    });
    headGroup.add(bun);
  } else if (wardrobe.hairStyleId.includes('bun')) {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), hairMat);
    bun.position.set(0, 0.42, -0.08);
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 }));
    flower.position.set(0.14, 0.38, -0.05);
    headGroup.add(bun, flower);
  } else if (wardrobe.hairStyleId.includes('twintails')) {
    [-0.36, 0.36].forEach((tx) => {
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.26, 6, 10), hairMat);
      tail.position.set(tx, -0.06, -0.04);
      tail.rotation.z = tx > 0 ? -0.25 : 0.25;
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 10), new THREE.MeshStandardMaterial({ color: 0xf43f5e }));
      tie.position.set(tx * 0.92, 0.1, -0.04);
      headGroup.add(tail, tie);
    });
  } else if (wardrobe.hairStyleId.includes('wolf')) {
    const mullet = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.45, 0.38, 14), hairMat);
    mullet.position.set(0, -0.1, -0.11);
    for (let i = -2; i <= 2; i++) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 6), hairMat);
      tuft.position.set(i * 0.12, 0.34, 0.08);
      tuft.rotation.z = -i * 0.22;
      headGroup.add(tuft);
    }
    headGroup.add(mullet);
  } else if (wardrobe.hairStyleId.includes('long')) {
    const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 0.56, 14), hairMat);
    backHair.position.set(0, -0.16, -0.1);
    headGroup.add(backHair);
  } else if (wardrobe.hairStyleId.includes('spiky')) {
    for (let i = 0; i < 5; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.25, 6), hairMat);
      spike.position.set((i - 2) * 0.11, 0.38, 0.04);
      spike.rotation.z = -(i - 2) * 0.25;
      headGroup.add(spike);
    }
  } else {
    const bobBack = new THREE.Mesh(new THREE.SphereGeometry(0.37, 14, 12), hairMat);
    bobBack.position.set(0, -0.02, -0.08);
    headGroup.add(bobBack);
  }

  // Distinct Accessories: Glasses, Straw Hat/Ngob, Lanna Yaam Bag, Scarf
  if (wardrobe.shoesAccId.includes('glasses')) {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.25 });
    [-0.13, 0.13].forEach((gx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.015, 6, 16), frameMat);
      ring.position.set(gx, 0.04, 0.36);
      headGroup.add(ring);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.015, 0.015), frameMat);
    bridge.position.set(0, 0.05, 0.36);
    headGroup.add(bridge);
  }
  if (wardrobe.shoesAccId.includes('secret_summer_hat')) {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.05, 20), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.25 }));
    brim.position.set(0, 0.32, 0);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 }));
    crown.position.set(0, 0.42, 0);
    const sunBand = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.03, 8, 20), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.7 }));
    sunBand.rotation.x = Math.PI / 2;
    sunBand.position.set(0, 0.35, 0);
    headGroup.add(brim, crown, sunBand);
  } else if (wardrobe.shoesAccId.includes('hat_straw')) {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.04, 18), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.8 }));
    brim.position.set(0, 0.31, 0);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.18, 16), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.8 }));
    crown.position.set(0, 0.4, 0);
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.355, 0.355, 0.05, 16), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    ribbon.position.set(0, 0.34, 0);
    headGroup.add(brim, crown, ribbon);
  } else if (wardrobe.shoesAccId.includes('sandals') || wardrobe.shoesAccId.includes('umbrella')) {
    const ngobHat = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 0.18, 16),
      new THREE.MeshStandardMaterial({ color: wardrobe.shoesAccId.includes('umbrella') ? 0xdc2626 : 0xd6b072, roughness: 0.8 }),
    );
    ngobHat.position.set(0, 0.36, 0);
    headGroup.add(ngobHat);
  }
  if (wardrobe.shoesAccId.includes('bag_yaam')) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 6, 18), shoeMat);
    strap.rotation.y = Math.PI / 2;
    strap.rotation.x = 0.55;
    strap.position.set(0, 0.88, 0);
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.12), shoeMat);
    pouch.position.set(-0.4, 0.56, 0.06);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.13), goldMat);
    stripe.position.set(-0.4, 0.5, 0.06);
    bodyGroup.add(strap, pouch, stripe);
  }
  if (wardrobe.shoesAccId.includes('scarf')) {
    const isRainy = wardrobe.shoesAccId.includes('secret_rainy');
    const isWinter = wardrobe.shoesAccId.includes('secret_winter');
    const scarfMat = isRainy
      ? new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.35, roughness: 0.45 })
      : isWinter
      ? new THREE.MeshStandardMaterial({ color: 0x6366f1, emissive: 0x4338ca, emissiveIntensity: 0.45, roughness: 0.42 })
      : shoeMat;
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.085, 8, 16), scarfMat);
    wrap.rotation.x = Math.PI / 2;
    wrap.position.set(0, 1.15, 0);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.38, 0.06), scarfMat);
    tail.position.set(0.18, 0.92, 0.36);
    tail.rotation.z = -0.15;
    bodyGroup.add(wrap, tail);
    if (isRainy || isWinter) {
      const starGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      starGem.position.set(0.18, 0.98, 0.42);
      bodyGroup.add(starGem);
    }
  }
  if (isBoots) {
    const necklace = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.025, 6, 16), silverMat);
    necklace.rotation.x = Math.PI / 2;
    necklace.position.set(0, 1.12, 0.03);
    bodyGroup.add(necklace);
  }

  // Arms + Right Hand Anchor for physical 3D held object
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.46, 1.08, 0);
  const lSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 6, 10), topMat);
  lSleeve.position.y = -0.15;
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), skinMat);
  lHand.position.y = -0.34;
  leftArm.add(lSleeve, lHand);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.46, 1.08, 0);
  const rSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 6, 10), topMat);
  rSleeve.position.y = -0.15;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), skinMat);
  rHand.position.y = -0.34;
  const handAnchor = new THREE.Group();
  handAnchor.position.set(0, -0.34, 0.06);
  const heldMesh = buildHeldItemMesh(heldVisual);
  if (heldMesh) handAnchor.add(heldMesh);
  rightArm.add(rSleeve, rHand, handAnchor);
  bodyGroup.add(rightArm);

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    handAnchor,
    wardrobe: { ...wardrobe },
    heldVisual,
  };
}

export function updateRigHeldItem(rig: ChubbyRig, heldVisual: HeldItemVisual) {
  if (rig.heldVisual === heldVisual) return;
  rig.heldVisual = heldVisual;
  while (rig.handAnchor.children.length > 0) {
    const child = rig.handAnchor.children[0];
    disposeObject3D(child);
    rig.handAnchor.remove(child);
  }
  const mesh = buildHeldItemMesh(heldVisual);
  if (mesh) rig.handAnchor.add(mesh);
}

export function animateChubbyRig(rig: ChubbyRig, walkDist: number, speed: number, time: number) {
  rig.bodyGroup.rotation.x *= 0.82;
  const isMoving = speed > 0.25;
  if (isMoving) {
    const phase = walkDist * 3.1;
    rig.leftLeg.rotation.x = Math.sin(phase) * 0.65;
    rig.rightLeg.rotation.x = -Math.sin(phase) * 0.65;
    rig.leftArm.rotation.x = -Math.sin(phase) * 0.55;
    rig.rightArm.rotation.x = rig.heldVisual !== 'none' ? -0.85 : Math.sin(phase) * 0.55;
    rig.bodyGroup.position.y = Math.abs(Math.sin(phase)) * 0.06;
  } else {
    rig.leftLeg.rotation.x *= 0.85;
    rig.rightLeg.rotation.x *= 0.85;
    rig.leftArm.rotation.x *= 0.85;
    rig.rightArm.rotation.x = rig.heldVisual !== 'none' ? -0.85 : rig.rightArm.rotation.x * 0.85;
    rig.bodyGroup.position.y = Math.sin(time * 2.5) * 0.025;
  }
  rig.headGroup.rotation.y = Math.sin(time * 1.1) * 0.08;
}

export function animateSwimmingRig(rig: ChubbyRig, speed: number, time: number) {
  const strokeRate = speed > 0.25 ? 6.4 : 2.6;
  const phase = time * strokeRate;
  rig.bodyGroup.rotation.x = THREE.MathUtils.lerp(rig.bodyGroup.rotation.x, 0.85, 0.22);
  rig.bodyGroup.position.y = -0.32 + Math.sin(time * 3.5) * 0.06;
  rig.leftArm.rotation.x = -1.2 + Math.sin(phase) * 0.9;
  rig.rightArm.rotation.x = -1.2 - Math.sin(phase) * 0.9;
  rig.leftLeg.rotation.x = Math.sin(phase * 1.5) * 0.55;
  rig.rightLeg.rotation.x = -Math.sin(phase * 1.5) * 0.55;
  rig.headGroup.rotation.y = Math.sin(time * 1.6) * 0.12;
}

export function animateSeatedRig(rig: ChubbyRig, time: number) {
  rig.bodyGroup.rotation.x = 0;
  rig.bodyGroup.position.y = -0.18 + Math.sin(time * 3) * 0.015;
  rig.leftLeg.rotation.x = -1.25;
  rig.rightLeg.rotation.x = -1.25;
  rig.leftArm.rotation.x = -0.78;
  rig.rightArm.rotation.x = -0.78;
  rig.headGroup.rotation.y = Math.sin(time * 0.9) * 0.06;
}

export function animateDanceRig(rig: ChubbyRig, time: number) {
  const beat = time * 6.5;
  rig.bodyGroup.position.y = Math.abs(Math.sin(beat)) * 0.14;
  rig.bodyGroup.rotation.z = Math.sin(beat * 0.5) * 0.16;
  rig.bodyGroup.rotation.x = Math.sin(beat) * 0.08;
  rig.leftArm.rotation.x = -2.2 + Math.sin(beat) * 0.65;
  rig.rightArm.rotation.x = -2.2 - Math.sin(beat) * 0.65;
  rig.leftArm.rotation.z = -0.35 + Math.cos(beat) * 0.28;
  rig.rightArm.rotation.z = 0.35 - Math.cos(beat) * 0.28;
  rig.leftLeg.rotation.x = Math.sin(beat * 0.5) * 0.32;
  rig.rightLeg.rotation.x = -Math.sin(beat * 0.5) * 0.32;
  rig.headGroup.rotation.z = Math.sin(beat * 0.5) * 0.12;
  rig.headGroup.rotation.y = Math.sin(beat * 0.25) * 0.2;
}

export function animateCrouchRig(rig: ChubbyRig, walkDist: number, speed: number) {
  rig.bodyGroup.position.y = -0.26;
  rig.bodyGroup.rotation.x = 0.32;
  rig.bodyGroup.rotation.z = 0;
  const move = speed > 0.2 ? Math.sin(walkDist * 4.2) * 0.38 : 0;
  rig.leftLeg.rotation.x = -0.65 + move;
  rig.rightLeg.rotation.x = -0.65 - move;
  rig.leftArm.rotation.x = -0.35 - move * 0.5;
  rig.rightArm.rotation.x = -0.35 + move * 0.5;
  rig.leftArm.rotation.z = 0;
  rig.rightArm.rotation.z = 0;
  rig.headGroup.rotation.z = 0;
}

export function animateJumpRig(rig: ChubbyRig, velY: number) {
  rig.bodyGroup.position.y = 0.04;
  rig.bodyGroup.rotation.x = THREE.MathUtils.clamp(-velY * 0.03, -0.18, 0.18);
  rig.bodyGroup.rotation.z = 0;
  rig.leftArm.rotation.x = -1.65;
  rig.rightArm.rotation.x = -1.65;
  rig.leftLeg.rotation.x = velY > 0 ? -0.45 : 0.25;
  rig.rightLeg.rotation.x = velY > 0 ? 0.35 : -0.35;
}

export function animatePickFlowerRig(rig: ChubbyRig, progress01: number) {
  const bend = Math.sin(Math.min(1, Math.max(0, progress01)) * Math.PI);
  rig.bodyGroup.position.y = -bend * 0.28;
  rig.bodyGroup.rotation.x = bend * 0.55;
  rig.rightArm.rotation.x = -bend * 1.4;
  rig.leftArm.rotation.x = -bend * 0.4;
}

export function animateStumbleRig(rig: ChubbyRig, progress01: number) {
  const tilt = Math.sin(Math.min(1, Math.max(0, progress01)) * Math.PI);
  rig.bodyGroup.position.y = -tilt * 0.24;
  rig.bodyGroup.rotation.x = tilt * 0.65;
  rig.bodyGroup.rotation.z = Math.sin(progress01 * Math.PI * 3) * 0.25 * tilt;
  rig.leftArm.rotation.x = -1.2 * tilt;
  rig.rightArm.rotation.x = -1.2 * tilt;
}

/** Build a glowing ring positioned above an avatar when actively speaking on mic. */
export function buildSpeakingRingMesh(): THREE.Group {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.52, 24),
    new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false }),
  );
  outer.rotation.x = -Math.PI / 2;
  const inner = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.34, 24),
    new THREE.MeshBasicMaterial({ color: 0xa7f3d0, side: THREE.DoubleSide, transparent: true, opacity: 0.75, depthWrite: false }),
  );
  inner.rotation.x = -Math.PI / 2;
  g.add(outer, inner);
  g.position.set(0, 2.38, 0);
  g.visible = false;
  return g;
}

/** Attach authentic bronze & crimson Lanna Warrior armor to a character rig */
export function attachWarriorArmor(rig: ChubbyRig) {
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.72, roughness: 0.28 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.32 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 });

  // Chestplate + embossed gold medallion
  const breastplate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.5, 10), bronzeMat);
  breastplate.position.set(0, 0.88, 0.02);
  const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), goldMat);
  chestGem.position.set(0, 0.92, 0.45);
  // Crimson battle sash & leather waist belt
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.14, 12), crimsonMat);
  belt.position.set(0, 0.62, 0);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.08), goldMat);
  buckle.position.set(0, 0.62, 0.46);
  // Layered shoulder pauldrons
  [-0.5, 0.5].forEach((px) => {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), bronzeMat);
    pauldron.position.set(px, 1.12, 0);
    pauldron.rotation.z = px > 0 ? -0.35 : 0.35;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.025, 6, 14), goldMat);
    rim.position.set(px, 1.1, 0);
    rim.rotation.x = Math.PI / 2;
    rig.bodyGroup.add(pauldron, rim);
  });
  // Flowing crimson warrior cape
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.86, 0.06), crimsonMat);
  cape.position.set(0, 0.72, -0.45);
  cape.rotation.x = 0.12;
  rig.bodyGroup.add(breastplate, chestGem, belt, buckle, cape);

  // Shin guards on both legs
  [rig.leftLeg, rig.rightLeg].forEach((leg) => {
    const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.24, 10), darkIronMat);
    greave.position.set(0, -0.22, 0.04);
    leg.add(greave);
  });

  // Lanna Bronze Warrior Headband & Plumed Helmet Crest
  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.045, 8, 20), bronzeMat);
  headband.rotation.x = Math.PI / 2;
  headband.position.set(0, 0.16, 0);
  const crestBase = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 8), goldMat);
  crestBase.position.set(0, 0.42, 0.06);
  const plume = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.34), crimsonMat);
  plume.position.set(0, 0.48, -0.14);
  plume.rotation.x = -0.35;
  rig.headGroup.add(headband, crestBase, plume);
}

export function buildPetDog(contactShadowTex?: THREE.Texture): DogRig {
  const root = new THREE.Group();
  if (contactShadowTex) {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.75),
      new THREE.MeshBasicMaterial({ map: contactShadowTex, transparent: true, depthWrite: false, opacity: 0.42 }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    root.add(shadow);
  }

  const body = new THREE.Group();
  root.add(body);

  const furMat = new THREE.MeshStandardMaterial({ color: 0xe6a15c, roughness: 0.75 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.2 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.36, 6, 12), furMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.y = 0.38;
  torso.castShadow = true;
  body.add(torso);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 8, 14), collarMat);
  collar.position.set(0, 0.44, 0.2);
  collar.rotation.x = 0.4;
  body.add(collar);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 }));
  bell.position.set(0, 0.34, 0.32);
  body.add(bell);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.58, 0.28);
  body.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), furMat);
  headGroup.add(head);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), creamMat);
  snout.position.set(0, -0.05, 0.17);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), noseMat);
  nose.position.set(0, -0.02, 0.27);
  headGroup.add(snout, nose);

  [-0.08, 0.08].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), noseMat);
    eye.position.set(ex, 0.05, 0.18);
    headGroup.add(eye);
  });

  const leftEar = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 6), furMat);
  leftEar.position.set(-0.15, 0.16, -0.04);
  leftEar.rotation.z = 0.35;
  const rightEar = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 6), furMat);
  rightEar.position.set(0.15, 0.16, -0.04);
  rightEar.rotation.z = -0.35;
  headGroup.add(leftEar, rightEar);

  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), creamMat);
  tail.position.set(0, 0.48, -0.3);
  tail.rotation.x = -0.6;
  body.add(tail);

  const legs: THREE.Mesh[] = [];
  const legOffsets: Array<[number, number]> = [
    [-0.12, 0.16],
    [0.12, 0.16],
    [-0.12, -0.16],
    [0.12, -0.16],
  ];
  legOffsets.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 4, 8), creamMat);
    leg.position.set(lx, 0.16, lz);
    body.add(leg);
    legs.push(leg);
  });

  return { root, body, headGroup, tail, leftEar, rightEar, legs };
}
