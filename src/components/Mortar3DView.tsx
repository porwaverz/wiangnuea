import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface Mortar3DViewProps {
  pickedIngs: string[];
  poundCount: number;
  pestleOffset: number; // 0 (raised) .. 10 (pounding down)
}

export const Mortar3DView: React.FC<Mortar3DViewProps> = ({
  pickedIngs,
  poundCount,
  pestleOffset,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackSvg, setFallbackSvg] = useState(false);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const pestleRef = useRef<THREE.Group | null>(null);
  const ingGroupRef = useRef<THREE.Group | null>(null);
  const mashDiscRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(1);
      renderer.setSize(320, 210);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);
      rendererRef.current = renderer;
    } catch {
      setFallbackSvg(true);
      return;
    }

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, 320 / 210, 0.1, 30);
    camera.position.set(0, 2.55, 3.35);
    camera.lookAt(0, 0.48, 0);
    cameraRef.current = camera;

    const hemi = new THREE.HemisphereLight(0xfef3c7, 0x3b2f2f, 1.1);
    const key = new THREE.DirectionalLight(0xfffbeb, 1.6);
    key.position.set(2.5, 4.5, 3.2);
    scene.add(hemi, key);

    // Teak table mat
    const mat = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.5, 0.08, 20),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 }),
    );
    mat.position.y = 0.04;
    scene.add(mat);

    // Carved Granite Stone Mortar (ครกหินล้านนา)
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85, metalness: 0.08 });
    const innerStoneMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 });
    const mortarFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.74, 0.2, 18), stoneMat);
    mortarFoot.position.y = 0.16;
    const mortarWall = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.64, 0.75, 18, 1, true), stoneMat);
    mortarWall.position.y = 0.62;
    const mortarRim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.11, 10, 22), stoneMat);
    mortarRim.rotation.x = Math.PI / 2;
    mortarRim.position.y = 0.98;
    const mortarBed = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.6, 0.3, 18), innerStoneMat);
    mortarBed.position.y = 0.45;
    scene.add(mortarFoot, mortarWall, mortarRim, mortarBed);

    // Progressive Mashed Curry Paste Layer
    const mashDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.56, 0.09, 18),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45 }),
    );
    mashDisc.position.y = 0.62;
    mashDisc.visible = false;
    mashDiscRef.current = mashDisc;
    scene.add(mashDisc);

    // Group for real 3D dropped ingredient meshes inside the mortar
    const ingGroup = new THREE.Group();
    ingGroup.position.y = 0.66;
    ingGroupRef.current = ingGroup;
    scene.add(ingGroup);

    // 3D Teakwood Pestle (สากไม้สัก)
    const pestle = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1.35, 12), woodMat);
    handle.position.y = 0.65;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), woodMat);
    tip.position.y = 0.0;
    pestle.add(handle, tip);
    pestle.position.set(0.12, 1.15, 0);
    pestle.rotation.z = -0.32;
    pestleRef.current = pestle;
    scene.add(pestle);

    renderer.render(scene, camera);

    return () => {
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
    };
  }, []);

  // Update 3D ingredients, mash consistency, and pestle strike position on demand
  useEffect(() => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const pestle = pestleRef.current;
    const ingGroup = ingGroupRef.current;
    const mashDisc = mashDiscRef.current;
    if (!renderer || !scene || !camera || !pestle || !ingGroup || !mashDisc) return;

    // Rebuild 3D ingredient meshes based on pickedIngs & poundCount mash stage
    while (ingGroup.children.length > 0) {
      const child = ingGroup.children.pop() as THREE.Mesh;
      child.geometry.dispose();
      if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
      else child.material.dispose();
    }

    const mashFactor = Math.min(1, poundCount / 7);
    const scaleXZ = 1 + mashFactor * 0.45;
    const scaleY = Math.max(0.22, 1 - mashFactor * 0.72);

    pickedIngs.forEach((id, idx) => {
      const ang = (idx / Math.max(1, pickedIngs.length)) * Math.PI * 2;
      const dist = poundCount >= 5 ? 0.14 : 0.28;
      let geom: THREE.BufferGeometry;
      let colorHex = 0x22c55e;

      if (id === 'ing_prik_num') {
        geom = new THREE.CapsuleGeometry(0.065, 0.22, 4, 8);
        colorHex = poundCount >= 4 ? 0x65a30d : 0x16a34a;
      } else if (id === 'ing_garlic_lamphun') {
        geom = new THREE.SphereGeometry(0.09, 8, 8);
        colorHex = 0xfef9c3;
      } else if (id === 'ing_shallot') {
        geom = new THREE.SphereGeometry(0.1, 8, 8);
        colorHex = 0x9333ea;
      } else if (id === 'ing_kapi') {
        geom = new THREE.BoxGeometry(0.16, 0.12, 0.16);
        colorHex = 0x7c2d12;
      } else {
        geom = new THREE.SphereGeometry(0.11, 10, 8);
        colorHex = poundCount >= 4 ? 0xf97316 : 0xef4444;
      }

      const mesh = new THREE.Mesh(geom, new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 }));
      mesh.position.set(Math.cos(ang) * dist, 0.05 * scaleY, Math.sin(ang) * dist);
      mesh.rotation.set(0.4 + idx, ang, 0.3);
      mesh.scale.set(scaleXZ, scaleY, scaleXZ);
      ingGroup.add(mesh);
    });

    if (poundCount >= 2 && pickedIngs.length > 0) {
      mashDisc.visible = true;
      const mMat = mashDisc.material as THREE.MeshStandardMaterial;
      mMat.color.setHex(poundCount < 4 ? 0x4d7c0f : poundCount < 6 ? 0x65a30d : 0xa3e635);
      mashDisc.scale.set(0.65 + mashFactor * 0.35, 0.6 + mashFactor * 0.6, 0.65 + mashFactor * 0.35);
    } else {
      mashDisc.visible = false;
    }

    // Strike down when pestleOffset > 0
    const down = pestleOffset > 0 ? 0.42 : 0;
    pestle.position.set(down > 0 ? 0.03 : 0.12, 1.15 - down, 0);
    pestle.rotation.z = down > 0 ? -0.14 : -0.32;

    renderer.render(scene, camera);
  }, [pickedIngs, poundCount, pestleOffset]);

  if (fallbackSvg) {
    return (
      <div className="mx-auto w-72 h-48 flex items-center justify-center rounded-2xl border border-amber-500/40 bg-stone-950/90">
        <svg viewBox="0 0 120 110" className="w-40 h-40">
          <path d="M24 52 L96 52 L82 96 L38 96 Z" fill="#6b7280" stroke="#9ca3af" strokeWidth="3" />
          <ellipse cx="60" cy="52" rx="36" ry="10" fill="#4b5563" stroke="#9ca3af" strokeWidth="2" />
          <ellipse cx="60" cy="52" rx={poundCount >= 6 ? 26 : 22} ry="6" fill={poundCount < 3 ? '#16a34a' : poundCount < 6 ? '#65a30d' : '#a3e635'} />
          <g transform={`translate(0, ${pestleOffset})`}>
            <line x1="62" y1="54" x2="88" y2="12" stroke="#92400e" strokeWidth="12" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="mortar-3d-canvas"
      className="mx-auto w-[320px] h-[210px] rounded-2xl border border-amber-500/45 bg-stone-950/95 overflow-hidden flex items-center justify-center shadow-inner"
    />
  );
};
