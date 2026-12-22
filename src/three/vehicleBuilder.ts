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

  const createLogoTex = (bgHex: string, fgHex: string, label: string) => {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 96;
    const ctx = cv.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.strokeStyle = fgHex;
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, cv.width - 12, cv.height - 12);
      ctx.fillStyle = fgHex;
      ctx.font = 'bold 28px "Mali", "Pridi", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 128, 38);
      ctx.font = 'bold 17px "Mali", "Pridi", sans-serif';
      ctx.fillText('ชาวเลปักษ์ใต้', 128, 68);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  if (vehicleId === 'scooter') {
    // รถซาเล้งพ่วงข้างชาวเล (Saleng Sidecar) with striped canopy & cargo bed
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.25 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.6 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38 });
    makeWheel(-0.35, 0.28, 0.72, 0.28, 0.12);
    makeWheel(-0.35, 0.28, -0.72, 0.28, 0.12);
    makeWheel(0.88, 0.28, -0.1, 0.28, 0.14);

    const bikeFrame = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, 1.38), bodyMat);
    bikeFrame.position.set(-0.35, 0.52, -0.05);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.65, 0.24), whiteMat);
    shield.position.set(-0.35, 0.72, 0.55);
    shield.rotation.x = -0.22;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.72), tireMat);
    seat.position.set(-0.35, 0.74, -0.2);
    const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.68, 8), chromeMat);
    handleBar.rotation.z = Math.PI / 2;
    handleBar.position.set(-0.35, 1.06, 0.45);
    // Sidecar tray & canopy
    const sideDeck = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 1.48), frameMat);
    sideDeck.position.set(0.45, 0.42, -0.06);
    const sideWallL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 1.44), bodyMat);
    sideWallL.position.set(0.86, 0.62, -0.06);
    const sideFront = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.36, 0.08), bodyMat);
    sideFront.position.set(0.45, 0.62, 0.64);
    const logoTex = createLogoTex('#0369a1', '#fde047', 'ซาเล้งชายเล');
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.32), new THREE.MeshBasicMaterial({ map: logoTex }));
    decal.rotation.y = Math.PI / 2;
    decal.position.set(0.91, 0.62, -0.06);
    const pole1 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.05, 6), chromeMat);
    pole1.position.set(0.06, 1.04, 0.56);
    const pole2 = pole1.clone();
    pole2.position.set(0.82, 1.04, 0.56);
    const pole3 = pole1.clone();
    pole3.position.set(0.06, 1.04, -0.66);
    const pole4 = pole1.clone();
    pole4.position.set(0.82, 1.04, -0.66);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 1.46), canopyMat);
    canopy.position.set(0.44, 1.58, -0.06);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), headlightMat);
    lamp.position.set(-0.35, 1.0, 0.58);
    root.add(bikeFrame, shield, seat, handleBar, sideDeck, sideWallL, sideFront, decal, pole1, pole2, pole3, pole4, canopy, lamp);
    seatOffsetY = 0.72;
    headlightY = 1.0;
    headlightZ = 0.65;
    headlightSpanX = 0.28;
  } else if (vehicleId === 'pickup') {
    // รถกระบะยกสูงขนยาง-ผลไม้ (Coastal Pickup Truck)
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.3, metalness: 0.38 });
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });
    const durianMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.85 });
    [
      [-0.86, 0.4, 1.25],
      [0.86, 0.4, 1.25],
      [-0.86, 0.4, -1.25],
      [0.86, 0.4, -1.25],
    ].forEach(([wx, wy, wz]) => makeWheel(wx, wy, wz, 0.4, 0.28));

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.68, 3.85), bodyMat);
    chassis.position.set(0, 0.72, 0);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.74, 1.55), bodyMat);
    cabin.position.set(0, 1.38, 0.25);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.56, 1.42), glassMat);
    windshield.position.set(0, 1.38, 0.28);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.38, 1.46), bedMat);
    bed.position.set(0, 0.98, -1.12);
    // Durian/coconut cargo in the pickup bed
    for (let i = 0; i < 3; i++) {
      const fruit = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), durianMat);
      fruit.position.set(-0.42 + i * 0.42, 1.24, -1.15);
      root.add(fruit);
    }
    const logoTex = createLogoTex('#0c4a6e', '#2dd4bf', 'กระบะสวนใต้');
    const decalL = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.38), new THREE.MeshBasicMaterial({ map: logoTex }));
    decalL.rotation.y = Math.PI / 2;
    decalL.position.set(0.91, 0.76, 0.2);
    const decalR = decalL.clone();
    decalR.rotation.y = -Math.PI / 2;
    decalR.position.set(-0.91, 0.76, 0.2);
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.22, 0.24), chromeMat);
    bumper.position.set(0, 0.48, 1.94);
    root.add(chassis, cabin, windshield, bed, decalL, decalR, bumper);
    seatOffsetY = 0.96;
    headlightY = 0.82;
    headlightZ = 1.96;
    headlightSpanX = 0.62;
  } else if (vehicleId === 'sedan') {
    // เรือหางยาวชาวเล (Authentic Thai Long-Tail Boat)
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65, metalness: 0.08 });
    const trimTeal = new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.42 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0xd9a760, roughness: 0.78 });
    const ribbonColors = [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6, 0xec4899];

    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.48, 4.15), hullMat);
    hull.position.set(0, 0.28, -0.08);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 4.18), trimTeal);
    stripe.position.set(0, 0.44, -0.08);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.1, 3.6), deckMat);
    deck.position.set(0, 0.48, -0.1);
    // Iconic upward curved prow (หัวโขนเรือหางยาว)
    const prow = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.65, 6), hullMat);
    prow.rotation.x = Math.PI * 0.34;
    prow.position.set(0, 0.74, 2.28);
    const prowTip = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.95, 8), trimTeal);
    prowTip.rotation.x = 0.26;
    prowTip.position.set(0, 1.46, 2.86);
    // 7-color Thai boat ribbons tied on prow
    ribbonColors.forEach((col, idx) => {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.65, 0.04),
        new THREE.MeshBasicMaterial({ color: col }),
      );
      rib.position.set(-0.12 + idx * 0.06, 1.15, 2.75);
      rib.rotation.z = (idx - 2) * 0.14;
      root.add(rib);
    });
    // Rear long-tail engine shaft & spinning prop
    const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.42), chromeMat);
    engineBlock.position.set(0, 0.78, -1.96);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.35, 8), chromeMat);
    shaft.rotation.x = Math.PI * 0.42;
    shaft.position.set(0, 0.46, -2.92);
    const propGroup = new THREE.Group();
    propGroup.position.set(0, 0.16, -3.96);
    const propBlade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.04), chromeMat);
    propGroup.add(propBlade);
    root.add(propGroup);
    wheels.push(propGroup);

    const logoTex = createLogoTex('#0f766e', '#fef08a', 'เรือหางยาวอันดามัน');
    const decalL = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.32), new THREE.MeshBasicMaterial({ map: logoTex }));
    decalL.rotation.y = Math.PI / 2;
    decalL.position.set(0.71, 0.34, 0.1);
    const decalR = decalL.clone();
    decalR.rotation.y = -Math.PI / 2;
    decalR.position.set(-0.71, 0.34, 0.1);

    root.add(hull, stripe, deck, prow, prowTip, engineBlock, shaft, decalL, decalR);
    seatOffsetY = 0.62;
    headlightY = 0.78;
    headlightZ = 2.05;
    headlightSpanX = 0.44;
  } else if (vehicleId === 'benz') {
    // เรือสปีดโบ๊ทอันดามัน (Andaman Fiberglass Speedboat)
    const whiteHull = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.25 });
    const tealAccent = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.45 });
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.56, 4.1), whiteHull);
    hull.position.set(0, 0.36, -0.08);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.35, 4), whiteHull);
    nose.rotation.x = Math.PI / 2;
    nose.rotation.y = Math.PI / 4;
    nose.scale.set(1.32, 0.5, 1.0);
    nose.position.set(0, 0.36, 2.38);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.14, 4.12), tealAccent);
    stripe.position.set(0, 0.54, -0.08);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.48, 1.25), glassMat);
    canopy.position.set(0, 0.88, 0.55);
    canopy.rotation.x = -0.22;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.055, 6, 16, Math.PI), chromeMat);
    arch.position.set(0, 0.66, -0.92);
    // Twin outboard motors
    [-0.45, 0.45].forEach((ox) => {
      const motor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.34), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.6 }));
      motor.position.set(ox, 0.52, -2.22);
      root.add(motor);
      const pg = new THREE.Group();
      pg.position.set(ox, 0.22, -2.35);
      pg.add(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.04), chromeMat));
      root.add(pg);
      wheels.push(pg);
    });
    const logoTex = createLogoTex('#0284c7', '#ffffff', 'สปีดโบ๊ทอันดามัน');
    const decalL = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.34), new THREE.MeshBasicMaterial({ map: logoTex }));
    decalL.rotation.y = Math.PI / 2;
    decalL.position.set(0.96, 0.4, 0.1);
    const decalR = decalL.clone();
    decalR.rotation.y = -Math.PI / 2;
    decalR.position.set(-0.96, 0.4, 0.1);
    root.add(hull, nose, stripe, canopy, arch, decalL, decalR);
    seatOffsetY = 0.68;
    headlightY = 0.72;
    headlightZ = 2.0;
    headlightSpanX = 0.62;
  } else {
    // สปีดโบ๊ทซุปเปอร์จีที (Super GT Racing Speedboat)
    const gtRed = new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.14, metalness: 0.55 });
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.18, metalness: 0.85 });

    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.5, 4.35), gtRed);
    hull.position.set(0, 0.36, -0.05);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.06, 1.55, 4), gtRed);
    nose.rotation.x = Math.PI / 2;
    nose.rotation.y = Math.PI / 4;
    nose.scale.set(1.3, 0.46, 1.0);
    nose.position.set(0, 0.34, 2.55);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 4.2), goldMat);
    stripe.position.set(0, 0.63, 0.15);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 1.65), glassMat);
    canopy.position.set(0, 0.84, 0.15);
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 0.36), carbonMat);
    spoiler.position.set(0, 1.02, -1.85);
    [-0.5, 0.5].forEach((ox) => {
      const motor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.66, 0.38), carbonMat);
      motor.position.set(ox, 0.54, -2.32);
      root.add(motor);
      const pg = new THREE.Group();
      pg.position.set(ox, 0.22, -2.46);
      pg.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.04), goldMat));
      root.add(pg);
      wheels.push(pg);
    });
    const logoTex = createLogoTex('#991b1b', '#fde047', 'GT อันดามัน');
    const decalL = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.34), new THREE.MeshBasicMaterial({ map: logoTex }));
    decalL.rotation.y = Math.PI / 2;
    decalL.position.set(0.99, 0.42, 0.1);
    const decalR = decalL.clone();
    decalR.rotation.y = -Math.PI / 2;
    decalR.position.set(-0.99, 0.42, 0.1);
    root.add(hull, nose, stripe, canopy, spoiler, decalL, decalR);
    seatOffsetY = 0.62;
    headlightY = 0.64;
    headlightZ = 2.25;
    headlightSpanX = 0.68;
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
