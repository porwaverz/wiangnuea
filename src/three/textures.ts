import * as THREE from 'three';

export interface ProceduralTextureSet {
  teakWood: THREE.CanvasTexture;
  plasterWall: THREE.CanvasTexture;
  cobblestone: THREE.CanvasTexture;
  sinhPattern: THREE.CanvasTexture;
  grassGround: THREE.CanvasTexture;
  ricePaddy: THREE.CanvasTexture;
  mountainRock: THREE.CanvasTexture;
  bambooWeave: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  lanternGlow: THREE.CanvasTexture;
  rainbowArc: THREE.CanvasTexture;
  waterfallFoam: THREE.CanvasTexture;
  yantBanner: THREE.CanvasTexture;
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeat = 1,
  srgb = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = anisotropy;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(8, maxAnisotropy));

  // 1. Carved Lanna Teakwood
  const [twC, tw] = makeCanvas(256);
  tw.fillStyle = '#6f4225';
  tw.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    tw.fillStyle = y % 64 === 0 ? '#5c341b' : '#7b4a2b';
    tw.fillRect(0, y, 256, 30);
    tw.fillStyle = '#3b1f0e';
    tw.fillRect(0, y + 30, 256, 2);
    for (let i = 0; i < 40; i++) {
      tw.fillStyle = 'rgba(40,18,8,0.16)';
      tw.fillRect((i * 29) % 256, y + (i % 24), 42, 2);
    }
  }
  const teakWood = finalizeTexture(twC, aniso, 2);

  // 2. Heritage Plaster Wall
  const [plC, pl] = makeCanvas(256);
  pl.fillStyle = '#efe3cc';
  pl.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) {
    pl.fillStyle = i % 2 === 0 ? 'rgba(180,150,110,0.12)' : 'rgba(255,250,240,0.2)';
    pl.fillRect((i * 37) % 256, (i * 53) % 256, 6, 6);
  }
  const plasterWall = finalizeTexture(plC, aniso, 2);

  // 3. Cobblestone Old Town / Market Street
  const [cbC, cb] = makeCanvas(256);
  cb.fillStyle = '#5c534a';
  cb.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 6; col++) {
      const x = col * 44 + (row % 2) * 20;
      const y = row * 32;
      cb.fillStyle = (row + col) % 2 === 0 ? '#786e64' : '#6b6157';
      cb.fillRect(x + 2, y + 2, 38, 26);
      cb.fillStyle = 'rgba(255,245,230,0.08)';
      cb.fillRect(x + 4, y + 4, 34, 6);
    }
  }
  const cobblestone = finalizeTexture(cbC, aniso, 6);

  // 4. Lanna Sinh Woven Textile
  const [snC, sn] = makeCanvas(256);
  sn.fillStyle = '#7f1d1d';
  sn.fillRect(0, 0, 256, 256);
  const bands = ['#f59e0b', '#1e3a8a', '#fef3c7', '#b45309', '#991b1b'];
  for (let y = 0; y < 256; y += 16) {
    sn.fillStyle = bands[(y / 16) % bands.length];
    sn.fillRect(0, y, 256, 8);
    sn.fillStyle = '#fbbf24';
    for (let x = 0; x < 256; x += 16) {
      sn.fillRect(x + 4, y + 10, 6, 4);
    }
  }
  const sinhPattern = finalizeTexture(snC, aniso, 1);

  // 5. Lush Organic Grass Ground (soft dappled strokes, no grid artifacts)
  const [grC, gr] = makeCanvas(256);
  gr.fillStyle = '#487932';
  gr.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    gr.fillStyle = i % 3 === 0 ? 'rgba(110, 165, 68, 0.25)' : i % 3 === 1 ? 'rgba(56, 102, 38, 0.25)' : 'rgba(132, 184, 80, 0.18)';
    gr.beginPath();
    gr.arc((i * 73) % 256, (i * 41) % 256, 4 + (i % 7), 0, Math.PI * 2);
    gr.fill();
  }
  const grassGround = finalizeTexture(grC, aniso, 10);

  // 6. Terraced Rice Paddy
  const [rpC, rp] = makeCanvas(256);
  rp.fillStyle = '#65a30d';
  rp.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 14) {
    rp.fillStyle = y % 28 === 0 ? '#84cc16' : '#4d7c0f';
    rp.fillRect(0, y, 256, 7);
  }
  const ricePaddy = finalizeTexture(rpC, aniso, 4);

  // 7. Canyon / Mountain Rock
  const [rkC, rk] = makeCanvas(256);
  rk.fillStyle = '#57534e';
  rk.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 450; i++) {
    rk.fillStyle = i % 2 === 0 ? '#44403c' : '#78716c';
    rk.fillRect((i * 47) % 256, (i * 89) % 256, 18, 10);
  }
  const mountainRock = finalizeTexture(rkC, aniso, 3);

  // 8. Bamboo Weave
  const [bmC, bm] = makeCanvas(128);
  bm.fillStyle = '#b48a4e';
  bm.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 16) {
    for (let x = 0; x < 128; x += 16) {
      bm.fillStyle = (x + y) % 32 === 0 ? '#c9a165' : '#9c733a';
      bm.fillRect(x + 1, y + 1, 14, 14);
    }
  }
  const bambooWeave = finalizeTexture(bmC, aniso, 4);

  // 9. Radial Contact Shadow Disc
  const [csC, cs] = makeCanvas(128);
  const grad = cs.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(15, 10, 5, 0.72)');
  grad.addColorStop(0.6, 'rgba(15, 10, 5, 0.3)');
  grad.addColorStop(1, 'rgba(15, 10, 5, 0)');
  cs.fillStyle = grad;
  cs.fillRect(0, 0, 128, 128);
  const contactShadow = finalizeTexture(csC, 1, 1, true);
  contactShadow.wrapS = THREE.ClampToEdgeWrapping;
  contactShadow.wrapT = THREE.ClampToEdgeWrapping;

  // 10. Lantern Glow Paper
  const [lnC, ln] = makeCanvas(128);
  const lGrad = ln.createLinearGradient(0, 0, 0, 128);
  lGrad.addColorStop(0, '#f59e0b');
  lGrad.addColorStop(0.5, '#fef08a');
  lGrad.addColorStop(1, '#ea580c');
  ln.fillStyle = lGrad;
  ln.fillRect(0, 0, 128, 128);
  ln.strokeStyle = 'rgba(120, 40, 10, 0.35)';
  ln.lineWidth = 3;
  for (let y = 16; y < 128; y += 24) {
    ln.beginPath();
    ln.moveTo(0, y);
    ln.lineTo(128, y);
    ln.stroke();
  }
  const lanternGlow = finalizeTexture(lnC, aniso, 1);

  // 11. Rainbow Arc Texture
  const [rbC, rb] = makeCanvas(256);
  rb.clearRect(0, 0, 256, 256);
  const rColors = ['rgba(239,68,68,0.55)', 'rgba(249,115,22,0.55)', 'rgba(234,179,8,0.55)', 'rgba(34,197,94,0.55)', 'rgba(59,130,246,0.55)', 'rgba(168,85,247,0.55)'];
  rColors.forEach((c, idx) => {
    rb.strokeStyle = c;
    rb.lineWidth = 10;
    rb.beginPath();
    rb.arc(128, 220, 108 - idx * 10, Math.PI, 0, false);
    rb.stroke();
  });
  const rainbowArc = finalizeTexture(rbC, 1, 1, true);
  rainbowArc.wrapS = THREE.ClampToEdgeWrapping;
  rainbowArc.wrapT = THREE.ClampToEdgeWrapping;

  // 12. Cascading Waterfall Foam Texture
  const [wfC, wf] = makeCanvas(256);
  const wfGrad = wf.createLinearGradient(0, 0, 256, 0);
  wfGrad.addColorStop(0, 'rgba(56, 189, 248, 0.72)');
  wfGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.92)');
  wfGrad.addColorStop(1, 'rgba(56, 189, 248, 0.72)');
  wf.fillStyle = wfGrad;
  wf.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 65; i++) {
    wf.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.65)' : 'rgba(125, 211, 252, 0.55)';
    wf.fillRect((i * 19) % 248, (i * 29) % 220, 6 + (i % 5), 26 + (i % 24));
  }
  const waterfallFoam = finalizeTexture(wfC, aniso, 1);

  // 13. Sacred Lanna Yant Mandala Talisman Banner (ผ้ายันต์ล้านนา)
  const ytC = document.createElement('canvas');
  ytC.width = 256;
  ytC.height = 384;
  const yt = ytC.getContext('2d')!;
  yt.fillStyle = '#7f1d1d';
  yt.fillRect(0, 0, 256, 384);
  yt.strokeStyle = '#fbbf24';
  yt.lineWidth = 6;
  yt.strokeRect(10, 10, 236, 364);
  yt.strokeStyle = '#fef3c7';
  yt.lineWidth = 2;
  yt.strokeRect(18, 18, 220, 348);

  // Sacred Nine-Spire Top (ยันต์เก้ายอด)
  for (let s = -2; s <= 2; s++) {
    const h = 44 - Math.abs(s) * 8;
    yt.beginPath();
    yt.moveTo(128 + s * 22, 74);
    yt.lineTo(128 + s * 22, 74 - h);
    yt.strokeStyle = '#fef08a';
    yt.lineWidth = 3;
    yt.stroke();
    yt.beginPath();
    yt.arc(128 + s * 22, 74 - h - 5, 4, 0, Math.PI * 2);
    yt.fillStyle = '#fbbf24';
    yt.fill();
  }

  // Concentric Yant Chakra Rings & 8-Direction Protection Rays
  const cy = 196;
  [82, 64, 44, 22].forEach((r, ri) => {
    yt.beginPath();
    yt.arc(128, cy, r, 0, Math.PI * 2);
    yt.strokeStyle = ri % 2 === 0 ? '#fbbf24' : '#fef3c7';
    yt.lineWidth = ri === 0 ? 4 : 2;
    yt.stroke();
  });
  for (let a = 0; a < 8; a++) {
    const rad = (a / 8) * Math.PI * 2;
    yt.beginPath();
    yt.moveTo(128 + Math.cos(rad) * 22, cy + Math.sin(rad) * 22);
    yt.lineTo(128 + Math.cos(rad) * 86, cy + Math.sin(rad) * 86);
    yt.strokeStyle = '#fef08a';
    yt.lineWidth = 2;
    yt.stroke();
  }
  // Diamond sacred square inside
  yt.strokeStyle = '#fbbf24';
  yt.lineWidth = 3;
  yt.beginPath();
  yt.moveTo(128, cy - 64);
  yt.lineTo(192, cy);
  yt.lineTo(128, cy + 64);
  yt.lineTo(64, cy);
  yt.closePath();
  yt.stroke();

  // Lower Sacred Lanna Mantra Lines & Corner Seals
  yt.fillStyle = '#fef08a';
  yt.font = 'bold 26px "Noto Sans Thai", serif';
  yt.textAlign = 'center';
  yt.fillText('นะ โม พุท ธา ยะ', 128, 314);
  yt.font = 'bold 18px "Noto Sans Thai", sans-serif';
  yt.fillStyle = '#fde68a';
  yt.fillText('กันภัยล้านนา', 128, 344);

  const yantBanner = finalizeTexture(ytC, aniso, 1);
  yantBanner.wrapS = THREE.ClampToEdgeWrapping;
  yantBanner.wrapT = THREE.ClampToEdgeWrapping;

  return {
    teakWood,
    plasterWall,
    cobblestone,
    sinhPattern,
    grassGround,
    ricePaddy,
    mountainRock,
    bambooWeave,
    contactShadow,
    lanternGlow,
    rainbowArc,
    waterfallFoam,
    yantBanner,
  };
}
