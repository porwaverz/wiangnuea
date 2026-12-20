import * as THREE from 'three';
import { VehicleId } from '../game/types';
import { ANIMALS_OFFSET } from './vehicleHelpers';
import { ProceduralTextureSet } from './textures';

export interface VehicleRig {
  id: VehicleId;
  root: THREE.Group;
  wheels: THREE.Object3D[];
  headlightLeft: THREE.SpotLight | null;
  headlightRight: THREE.SpotLight | null;
  beamCones: THREE.Mesh[];
  seatOffsetY: number;
}

export interface ButterflyInstance {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  speed: number;
}

export function buildVehicleRig(vehicleId: VehicleId, isSoftwareGl: boolean): VehicleRig {
  const root = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const beamCones: THREE.Mesh[] = [];

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.78, roughness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.35, transparent: true, opacity: 0.72 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.85, roughness: 0.18 });
  const headlightMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.6 });
  const tailLightMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.9 });

  const makeWheel = (x: number, y: number, z: number, r = 0.34, w = 0.22) => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 14), tireMat);
    tire.rotation.z = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.56, r * 0.56, w + 0.02, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(tire, rim);
    wg.position.set(x, y, z);
    root.add(wg);
    wheels.push(wg);
  };

  let seatOffsetY = 0.65;
  let headlightY = 0.65;
  let headlightZ = 1.6;
  let headlightSpanX = 0.58;

  if (vehicleId === 'scooter') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.25 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38 });
    makeWheel(0, 0.28, 0.72, 0.28, 0.12);
    makeWheel(0, 0.28, -0.72, 0.28, 0.12);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 1.35), bodyMat);
    frame.position.set(0, 0.52, -0.05);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.65, 0.26), whiteMat);
    shield.position.set(0, 0.72, 0.55);
    shield.rotation.x = -0.22;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.72), tireMat);
    seat.position.set(0, 0.74, -0.2);
    const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.68, 8), chromeMat);
    handleBar.rotation.z = Math.PI / 2;
    handleBar.position.set(0, 1.06, 0.45);
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.24), chromeMat);
    basket.position.set(0, 0.74, 0.76);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), headlightMat);
    lamp.position.set(0, 1.0, 0.58);
    root.add(frame, shield, seat, handleBar, basket, lamp);
    seatOffsetY = 0.72;
    headlightY = 1.0;
    headlightZ = 0.65;
    headlightSpanX = 0.08;
  } else if (vehicleId === 'pickup') {
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.35 });
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
    [
      [-0.86, 0.38, 1.25],
      [0.86, 0.38, 1.25],
      [-0.86, 0.38, -1.25],
      [0.86, 0.38, -1.25],
    ].forEach(([wx, wy, wz]) => makeWheel(wx, wy, wz, 0.38, 0.26));

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.64, 3.8), bodyMat);
    chassis.position.set(0, 0.68, 0);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.72, 1.55), bodyMat);
    cabin.position.set(0, 1.32, 0.25);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 1.42), glassMat);
    windshield.position.set(0, 1.32, 0.28);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.36, 1.45), bedMat);
    bed.position.set(0, 0.92, -1.12);
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.2, 0.22), chromeMat);
    bumper.position.set(0, 0.45, 1.9);
    root.add(chassis, cabin, windshield, bed, bumper);
    seatOffsetY = 0.92;
    headlightY = 0.78;
    headlightZ = 1.92;
    headlightSpanX = 0.62;
  } else if (vehicleId === 'sedan' || vehicleId === 'benz') {
    const isBenz = vehicleId === 'benz';
    const bodyMat = new THREE.MeshStandardMaterial({
      color: isBenz ? 0x111827 : 0x64748b,
      roughness: isBenz ? 0.18 : 0.3,
      metalness: isBenz ? 0.75 : 0.45,
    });
    [
      [-0.82, 0.33, 1.18],
      [0.82, 0.33, 1.18],
      [-0.82, 0.33, -1.18],
      [0.82, 0.33, -1.18],
    ].forEach(([wx, wy, wz]) => makeWheel(wx, wy, wz, 0.33, 0.22));

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.56, 3.65), bodyMat);
    body.position.set(0, 0.58, 0);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, 1.85), bodyMat);
    cabin.position.set(0, 1.12, -0.1);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.46, 1.62), glassMat);
    glass.position.set(0, 1.12, -0.06);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 0.08), chromeMat);
    grille.position.set(0, 0.58, 1.84);
    root.add(body, cabin, glass, grille);
    if (isBenz) {
      const emblem = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 6, 14), chromeMat);
      emblem.position.set(0, 0.92, 1.78);
      root.add(emblem);
    }
    seatOffsetY = 0.62;
    headlightY = 0.62;
    headlightZ = 1.85;
    headlightSpanX = 0.6;
  } else {
    // Ferrari Supercar
    const ferrariRed = new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.14, metalness: 0.55 });
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.3 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.85 });
    [
      [-0.88, 0.32, 1.25],
      [0.88, 0.32, 1.25],
      [-0.88, 0.34, -1.25],
      [0.88, 0.34, -1.25],
    ].forEach(([wx, wy, wz]) => makeWheel(wx, wy, wz, 0.33, 0.28));

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.42, 3.85), ferrariRed);
    body.position.set(0, 0.46, 0);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.26, 0.8), ferrariRed);
    nose.position.set(0, 0.4, 1.9);
    nose.rotation.x = 0.16;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.44, 1.75), glassMat);
    canopy.position.set(0, 0.86, -0.15);
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.08, 0.34), carbonMat);
    spoiler.position.set(0, 0.95, -1.78);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 3.6), goldMat);
    stripe.position.set(0, 0.68, 0.1);
    root.add(body, nose, canopy, spoiler, stripe);
    seatOffsetY = 0.52;
    headlightY = 0.52;
    headlightZ = 2.05;
    headlightSpanX = 0.65;
  }

  // Headlight bulbs & Taillights
  [-headlightSpanX, headlightSpanX].forEach((hx) => {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), headlightMat);
    bulb.position.set(hx, headlightY, headlightZ);
    root.add(bulb);

    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 6.2, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfef3c7,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    cone.rotation.x = -Math.PI / 2;
    cone.position.set(hx, headlightY - 0.1, headlightZ + 3.1);
    root.add(cone);
    beamCones.push(cone);

    if (vehicleId !== 'scooter') {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.06), tailLightMat);
      tail.position.set(hx, headlightY, -headlightZ);
      root.add(tail);
    }
  });

  // Real SpotLights for True Dark Nights (keep light budget tight: 1 main SpotLight + secondary if hardware GL)
  let headlightLeft: THREE.SpotLight | null = null;
  let headlightRight: THREE.SpotLight | null = null;
  const targetL = new THREE.Object3D();
  targetL.position.set(-0.4, 0.2, headlightZ + 12);
  root.add(targetL);

  headlightLeft = new THREE.SpotLight(0xfffbeb, 3.8, 28, Math.PI / 4, 0.45, 1.2);
  headlightLeft.position.set(0, headlightY + 0.15, headlightZ + 0.1);
  headlightLeft.target = targetL;
  root.add(headlightLeft);

  if (!isSoftwareGl) {
    const targetR = new THREE.Object3D();
    targetR.position.set(0.4, 0.2, headlightZ + 12);
    root.add(targetR);
    headlightRight = new THREE.SpotLight(0xfef3c7, 2.2, 24, Math.PI / 5, 0.5, 1.2);
    headlightRight.position.set(headlightSpanX, headlightY + 0.1, headlightZ + 0.1);
    headlightRight.target = targetR;
    root.add(headlightRight);
  }

  return {
    id: vehicleId,
    root,
    wheels,
    headlightLeft,
    headlightRight,
    beamCones,
    seatOffsetY,
  };
}

export function buildDealershipShowroom(textures: ProceduralTextureSet, signTex: THREE.CanvasTexture): THREE.Group {
  const g = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, color: 0xf1f5f9, roughness: 0.65 });
  const forecourtMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.18 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.45 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.78 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.12,
    metalness: 0.25,
    transparent: true,
    opacity: 0.28,
  });
  const stripLightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef3c7,
    emissiveIntensity: 1.5,
  });

  // Wide paved forecourt apron (23m x 14m) & raised showroom floor (21m x 11m)
  const forecourt = new THREE.Mesh(new THREE.BoxGeometry(23.5, 0.08, 14.5), forecourtMat);
  forecourt.position.set(0, 0.04, 1.5);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(21.0, 0.26, 11.2), concreteMat);
  floor.position.set(0, 0.13, -0.4);
  const yellowLine = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.09, 0.18), trimMat);
  yellowLine.position.set(0, 0.05, 8.4);
  g.add(forecourt, floor, yellowLine);

  // Back wall & side glass wings (front completely open for browsing!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(20.8, 4.9, 0.3), concreteMat);
  backWall.position.set(0, 2.55, -5.85);
  const backStripe = new THREE.Mesh(new THREE.BoxGeometry(20.8, 0.42, 0.34), trimMat);
  backStripe.position.set(0, 4.15, -5.82);
  const sideGlassL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.6, 10.6), glassMat);
  sideGlassL.position.set(-10.35, 2.5, -0.5);
  const sideGlassR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.6, 10.6), glassMat);
  sideGlassR.position.set(10.35, 2.5, -0.5);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(21.8, 0.42, 12.2), roofMat);
  roof.position.set(0, 5.1, -0.3);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.3, 0.32), trimMat);
  fascia.position.set(0, 5.08, 5.78);
  g.add(backWall, backStripe, sideGlassL, sideGlassR, roof, fascia);

  // Bright ceiling LED strip lights
  [-7.2, -2.4, 2.4, 7.2].forEach((lx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 8.8), stripLightMat);
    strip.position.set(lx, 4.86, -0.3);
    g.add(strip);
  });

  // Grand showroom pillars along open front
  [-10.1, -5.0, 5.0, 10.1].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 4.9, 12), trimMat);
    col.position.set(px, 2.6, 5.15);
    g.add(col);
  });

  // Giant Illuminated Thai Signboard
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 1.85, 0.22),
    [roofMat, roofMat, roofMat, roofMat, new THREE.MeshBasicMaterial({ map: signTex }), new THREE.MeshBasicMaterial({ map: signTex })],
  );
  signBoard.position.set(0, 6.25, 5.65);
  g.add(signBoard);

  // Helper: Raised circular turntable pad
  const addPad = (x: number, z: number, r = 2.05) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.14, 0.16, 20), padMat);
    base.position.set(x, 0.34, z);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.04, 8, 28), trimMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 0.42, z);
    g.add(base, ring);
  };

  // Display ALL 5 vehicle classes + 2 Wave 100 scooters!
  // 1) Two Scooters (Wave 100 Red & Blue/White) on front-left pad
  addPad(-7.8, 0.9, 1.85);
  const scooterRed = buildVehicleRig('scooter', true).root;
  scooterRed.scale.setScalar(0.92);
  scooterRed.position.set(-8.4, 0.42, 0.55);
  scooterRed.rotation.y = 0.42;
  const scooterBlue = buildVehicleRig('scooter', true).root;
  scooterBlue.scale.setScalar(0.92);
  scooterBlue.position.set(-7.15, 0.42, 1.35);
  scooterBlue.rotation.y = 0.28;
  // Recolor second scooter shield/body to bright royal blue
  scooterBlue.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial && obj.material.color.getHex() === 0xdc2626) {
      obj.material = obj.material.clone();
      obj.material.color.setHex(0x0284c7);
    }
  });
  g.add(scooterRed, scooterBlue);

  // 2) Pickup Truck (back-left)
  addPad(-4.2, -2.55, 2.25);
  const pickupDisplay = buildVehicleRig('pickup', true).root;
  pickupDisplay.scale.setScalar(0.86);
  pickupDisplay.position.set(-4.2, 0.42, -2.55);
  pickupDisplay.rotation.y = 0.36;
  g.add(pickupDisplay);

  // 3) Sedan (front-center)
  addPad(-0.8, 1.2, 2.15);
  const sedanDisplay = buildVehicleRig('sedan', true).root;
  sedanDisplay.scale.setScalar(0.86);
  sedanDisplay.position.set(-0.8, 0.42, 1.2);
  sedanDisplay.rotation.y = 0.16;
  g.add(sedanDisplay);

  // 4) Mercedes-Benz (back-right)
  addPad(3.8, -2.4, 2.25);
  const benzDisplay = buildVehicleRig('benz', true).root;
  benzDisplay.scale.setScalar(0.88);
  benzDisplay.position.set(3.8, 0.42, -2.4);
  benzDisplay.rotation.y = -0.3;
  g.add(benzDisplay);

  // 5) Ferrari Supercar (hero front-right pad)
  addPad(6.9, 1.1, 2.35);
  const ferrariDisplay = buildVehicleRig('ferrari', true).root;
  ferrariDisplay.scale.setScalar(0.92);
  ferrariDisplay.position.set(6.9, 0.42, 1.1);
  ferrariDisplay.rotation.y = -0.45;
  g.add(ferrariDisplay);

  // Reception counter on back center-left
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.0, 0.9), roofMat);
  desk.position.set(-0.1, 0.76, -4.6);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.08, 0.98), trimMat);
  deskTop.position.set(-0.1, 1.28, -4.6);
  g.add(desk, deskTop);

  // Warm showroom ceiling light
  const showroomLight = new THREE.PointLight(0xfffbeb, 2.8, 30);
  showroomLight.position.set(0, 4.4, 1.2);
  g.add(showroomLight);

  return g;
}

export function buildButterflySwarm(count: number): ButterflyInstance[] {
  const palette = [0xf472b6, 0xfacc15, 0x38bdf8, 0xfb923c, 0xa855f7];
  const list: ButterflyInstance[] = [];
  for (let i = 0; i < count; i++) {
    const group = new THREE.Group();
    const col = palette[i % palette.length];
    const wingMat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    const leftWing = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), wingMat);
    leftWing.position.x = -0.12;
    const rightWing = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), wingMat);
    rightWing.position.x = 0.12;
    group.add(leftWing, rightWing);

    const bx = (Math.random() - 0.5) * 32;
    const bz = (Math.random() - 0.5) * 32;
    const by = 1.6 + Math.random() * 2.2;
    group.position.set(bx, by, bz);

    list.push({
      group,
      leftWing,
      rightWing,
      baseX: bx,
      baseY: by,
      baseZ: bz,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 1.1,
    });
  }
  return list;
}

export function buildDriftingPetals(count: number): THREE.Points {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 56;
    pos[i * 3 + 1] = 1.0 + Math.random() * 14;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 56;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: 0xfda4af, size: 0.24, transparent: true, opacity: 0.82 }),
  );
}

export function buildLostCameraProp(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.18), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 }));
  const silverTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.18), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 }));
  silverTop.position.y = 0.14;
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.9, roughness: 0.15 }));
  lens.rotation.x = Math.PI / 2;
  lens.position.z = 0.12;
  const strapRed = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 6, 16), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }));
  strapRed.position.y = 0.18;
  const goldClip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.3 }));
  goldClip.position.set(0.22, 0.15, 0);
  const beacon = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.45, 16),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.82 }),
  );
  beacon.rotation.x = -Math.PI / 2;
  beacon.position.y = -0.14;
  g.add(body, silverTop, lens, strapRed, goldClip, beacon);
  void ANIMALS_OFFSET;
  return g;
}
