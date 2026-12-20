import { useEffect, useState } from 'react';

export const CREATOR_SIGNATURE_SRC = '/assets/aistudio/Untitled15_20261219202003_d14f8f0d.png';

export interface ProcessedSignature {
  colorCanvas: HTMLCanvasElement;
  lightCanvas: HTMLCanvasElement;
  colorDataUrl: string;
  lightDataUrl: string;
  width: number;
  height: number;
  aspectRatio: number;
}

/**
 * Pure pixel-keying function so white/near-white background pixels become transparent
 * with smooth anti-aliased edges while keeping colorful blue strokes and dark black strokes
 * completely intact.
 */
export function computeKeyedPixelAlpha(r: number, g: number, b: number, a: number): number {
  if (a <= 0) return 0;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const chroma = maxC - minC;
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

  // Strongly colored strokes (e.g. blue brush signature) stay fully opaque
  if (chroma > 42) {
    return a;
  }

  // Softly ramp out neutral near-white background pixels (205..244)
  if (luminance >= 244 && chroma <= 24) {
    return 0;
  }
  if (luminance > 200 && chroma <= 42) {
    const lumFactor = 1 - (luminance - 200) / 44; // 1 -> 0
    const chromaBoost = chroma / 42; // keep faint colored edge halos crisp
    const keep = Math.max(0, Math.min(1, lumFactor + chromaBoost * 0.45));
    return Math.round(a * keep);
  }
  return a;
}

let cachedSignature: ProcessedSignature | null = null;
let inflightPromise: Promise<ProcessedSignature | null> | null = null;

export function getProcessedSignatureSync(): ProcessedSignature | null {
  return cachedSignature;
}

function buildProcessedSignature(img: HTMLImageElement): ProcessedSignature | null {
  // Downscale to a crisp working buffer so cropping & pixel scan stay fast on mobile/iPad
  const maxDim = 960;
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wCtx = work.getContext('2d', { willReadFrequently: true });
  if (!wCtx) return null;
  wCtx.drawImage(img, 0, 0, w, h);

  const imgData = wCtx.getImageData(0, 0, w, h);
  const data = imgData.data;

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    const rowOff = y * w * 4;
    for (let x = 0; x < w; x++) {
      const i = rowOff + x * 4;
      const newA = computeKeyedPixelAlpha(data[i], data[i + 1], data[i + 2], data[i + 3]);
      data[i + 3] = newA;
      if (newA > 18) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  wCtx.putImageData(imgData, 0, 0);

  if (maxX < minX || maxY < minY) {
    minX = 0;
    minY = 0;
    maxX = w - 1;
    maxY = h - 1;
  }

  const pad = Math.max(6, Math.round(Math.max(maxX - minX, maxY - minY) * 0.03));
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(w - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(h - cropY, maxY - minY + 1 + pad * 2);

  // 1) Original authentic blue + black ink on transparent background (for light/parchment surfaces)
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = cropW;
  colorCanvas.height = cropH;
  const cCtx = colorCanvas.getContext('2d');
  if (!cCtx) return null;
  cCtx.drawImage(work, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

  // 2) Clean light/ivory-tinted version preserving exact strokes (for dark HUD / postcard ribbons)
  const lightCanvas = document.createElement('canvas');
  lightCanvas.width = cropW;
  lightCanvas.height = cropH;
  const lCtx = lightCanvas.getContext('2d', { willReadFrequently: true });
  if (!lCtx) return null;
  lCtx.drawImage(colorCanvas, 0, 0);
  const lData = lCtx.getImageData(0, 0, cropW, cropH);
  const px = lData.data;
  for (let i = 0; i < px.length; i += 4) {
    const a = px[i + 3];
    if (a <= 0) continue;
    const chroma = Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]);
    if (chroma > 45) {
      // Bright sky-blue tint for the blue brush signature so it feels faithful on dark backdrops
      px[i] = 147;
      px[i + 1] = 197;
      px[i + 2] = 253;
    } else {
      // Warm cream/ivory tint for the handwritten black caption
      px[i] = 254;
      px[i + 1] = 243;
      px[i + 2] = 199;
    }
  }
  lCtx.putImageData(lData, 0, 0);

  return {
    colorCanvas,
    lightCanvas,
    colorDataUrl: colorCanvas.toDataURL('image/png'),
    lightDataUrl: lightCanvas.toDataURL('image/png'),
    width: cropW,
    height: cropH,
    aspectRatio: cropW / cropH,
  };
}

export function loadProcessedSignature(): Promise<ProcessedSignature | null> {
  if (cachedSignature) return Promise.resolve(cachedSignature);
  if (inflightPromise) return inflightPromise;
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(null);
  }
  inflightPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        cachedSignature = buildProcessedSignature(img);
        resolve(cachedSignature);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = CREATOR_SIGNATURE_SRC;
  });
  return inflightPromise;
}

export function useProcessedSignature(): ProcessedSignature | null {
  const [sig, setSig] = useState<ProcessedSignature | null>(() => cachedSignature);
  useEffect(() => {
    if (cachedSignature) {
      setSig(cachedSignature);
      return;
    }
    let alive = true;
    loadProcessedSignature().then((res) => {
      if (alive && res) setSig(res);
    });
    return () => {
      alive = false;
    };
  }, []);
  return sig;
}
