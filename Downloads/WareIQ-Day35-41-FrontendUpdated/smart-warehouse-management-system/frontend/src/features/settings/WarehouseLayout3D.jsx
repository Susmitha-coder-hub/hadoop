import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

const PALETTE = [0x14b8a6, 0x3b82f6, 0xf59e0b, 0x8b5cf6, 0x22c55e, 0xef4444, 0x06b6d4, 0xec4899];
const PALETTE_HEX = ['#14b8a6', '#3b82f6', '#f59e0b', '#8b5cf6', '#22c55e', '#ef4444', '#06b6d4', '#ec4899'];

// HUD panel tokens
const THEME = {
  dark: {
    bg: 'rgba(15,23,42,0.85)',
    border: 'rgba(71,85,105,0.4)',
    labelPrimary: '#f1f5f9',
    labelSecondary: '#64748b',
    labelMuted: '#475569',
    infoBg: 'rgba(15,23,42,0.92)',
    infoBorder: 'rgba(71,85,105,0.5)',
    infoTrack: '#1e293b',
  },
  light: {
    bg: 'rgba(248,250,252,0.92)',
    border: 'rgba(148,163,184,0.5)',
    labelPrimary: '#0f172a',
    labelSecondary: '#475569',
    labelMuted: '#64748b',
    infoBg: 'rgba(255,255,255,0.96)',
    infoBorder: 'rgba(148,163,184,0.45)',
    infoTrack: '#e2e8f0',
  },
};

// Three.js scene values per theme
const SCENE_THEME = {
  dark: {
    bg: 0x0f172a, fog: 0x0f172a, floor: 0x1e293b,
    gridA: 0x334155, gridB: 0x1e293b,
    hemiSky: 0x334155, hemiGnd: 0x0f172a, hemiInt: 1.2,
    keyInt: 2.8, fillInt: 0.5, rimInt: 0.4,
  },
  light: {
    bg: 0xf1f5f9, fog: 0xf1f5f9, floor: 0xe2e8f0,
    gridA: 0x94a3b8, gridB: 0xcbd5e1,
    hemiSky: 0xffffff, hemiGnd: 0xe2e8f0, hemiInt: 2.0,
    keyInt: 3.5, fillInt: 0.25, rimInt: 0.15,
  },
};

const createLabelSprite = (text, colorHex) => {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 80;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 80);
  ctx.fillStyle = 'rgba(15,23,42,0.92)';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(6, 10, 244, 52, 10);
  else ctx.rect(6, 10, 244, 52);
  ctx.fill();
  const accent = ctx.createLinearGradient(6, 10, 250, 10);
  accent.addColorStop(0, colorHex + 'dd');
  accent.addColorStop(1, colorHex + '00');
  ctx.fillStyle = accent;
  ctx.fillRect(6, 10, 244, 3);
  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 38);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.8, 0.9, 1);
  return sprite;
};

const normalizeZones = (zones) => {
  const maxQuantity = Math.max(...zones.map((z) => Number(z.total_quantity || 0)), 1);
  return zones.map((zone, i) => ({
    id: zone.zone || `Zone ${i + 1}`,
    label: zone.zone || 'Unassigned',
    products: Number(zone.product_count || 0),
    quantity: Number(zone.total_quantity || 0),
    occupancy: Number(zone.total_quantity || 0) / maxQuantity,
    color: PALETTE[i % PALETTE.length],
    colorHex: PALETTE_HEX[i % PALETTE_HEX.length],
  }));
};

// Sun icon
const SunIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
  </svg>
);

// Moon icon
const MoonIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
);

// Expand / compress icons
const ExpandIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 8V5a2 2 0 0 1 2-2h3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/>
    <path d="M21 16v3a2 2 0 0 1-2 2h-3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/>
  </svg>
);
const CompressIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/>
    <path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>
  </svg>
);

const WarehouseLayout3D = ({ zones = [] }) => {
  const mountRef    = useRef(null);
  const containerRef = useRef(null);
  const sceneRef    = useRef({});   // live Three.js handles for imperative theme updates
  const [selectedZone, setSelectedZone] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const normalizedZones = useMemo(() => normalizeZones(zones), [zones]);

  const t = isDark ? THEME.dark : THEME.light;

  // ── Fullscreen listener ──────────────────────────────────────────────
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) containerRef.current?.requestFullscreen();
    else document.exitFullscreen();
  };

  // ── Imperative theme swap (no rebuild) ───────────────────────────────
  useEffect(() => {
    const st = SCENE_THEME[isDark ? 'dark' : 'light'];
    const { scene, floor, grid, hemi, key, fill, rim } = sceneRef.current;
    if (!scene) return;
    scene.background = new THREE.Color(st.bg);
    scene.fog = new THREE.FogExp2(st.fog, 0.026);
    floor.material.color.setHex(st.floor);
    grid.setColors
      ? grid.setColors(new THREE.Color(st.gridA), new THREE.Color(st.gridB))
      : (() => { grid.material.color.setHex(st.gridA); })();
    hemi.color.setHex(st.hemiSky);
    hemi.groundColor.setHex(st.hemiGnd);
    hemi.intensity = st.hemiInt;
    key.intensity  = st.keyInt;
    fill.intensity = st.fillInt;
    rim.intensity  = st.rimInt;
  }, [isDark]);

  // ── Three.js setup ───────────────────────────────────────────────────
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || normalizedZones.length === 0) return;

    const st = SCENE_THEME.dark;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(st.bg);
    scene.fog = new THREE.FogExp2(st.fog, 0.026);

    const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 120);
    const TARGET = new THREE.Vector3(0, 1.2, 0);
    let azimuth = 0.4, elevation = 1.05, radius = 18;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.cssText =
      'position:absolute;inset:0;width:100%!important;height:100%!important;cursor:grab;';

    const setSize = () => {
      const w = mount.clientWidth, h = mount.clientHeight;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(setSize);
    ro.observe(mount);
    setSize();

    // Lights
    const hemi = new THREE.HemisphereLight(st.hemiSky, st.hemiGnd, st.hemiInt);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, st.keyInt);
    key.position.set(10, 18, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { near: 1, far: 50, left: -12, right: 12, top: 12, bottom: -12 });
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x3b82f6, st.fillInt);
    fill.position.set(-8, 6, -6);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0x14b8a6, st.rimInt);
    rim.position.set(0, 4, -10);
    scene.add(rim);

    // Floor
    const floorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(20, 0.12, 14),
      new THREE.MeshStandardMaterial({ color: st.floor, roughness: 0.9, metalness: 0.05 })
    );
    floorMesh.position.y = -0.06;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const grid = new THREE.GridHelper(20, 20, st.gridA, st.gridB);
    grid.position.y = 0.02;
    scene.add(grid);

    const aisleMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 1, transparent: true, opacity: 0.13 });
    [-2.5, 2.5].forEach((x) => {
      const aisle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.01, 14), aisleMat);
      aisle.position.set(x, 0.03, 0);
      scene.add(aisle);
    });

    // Racks
    const cols = Math.ceil(Math.sqrt(normalizedZones.length));
    const rows = Math.ceil(normalizedZones.length / cols);
    const spacingX = 13 / Math.max(cols, 1);
    const spacingZ = 10 / Math.max(rows, 1);
    const rw = Math.min(1.4, spacingX * 0.46);
    const rd = Math.min(1.6, spacingZ * 0.54);

    const pickable = [];
    const pivotGroup = new THREE.Group();
    scene.add(pivotGroup);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.2 });
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.3 });

    normalizedZones.forEach((zone, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = -6 + spacingX * col + spacingX / 2;
      const z = -5 + spacingZ * row + spacingZ / 2;
      const height = 0.6 + zone.occupancy * 2.8;
      const shelfCount = Math.max(2, Math.round(zone.occupancy * 4));

      const rackMat = new THREE.MeshStandardMaterial({
        color: zone.color, roughness: 0.38, metalness: 0.12,
        transparent: true, opacity: 0.8,
        emissive: zone.color, emissiveIntensity: 0.04,
      });

      const body = new THREE.Mesh(new THREE.BoxGeometry(rw * 0.72, height, rd * 0.7), rackMat);
      body.position.set(x, height / 2, z);
      body.castShadow = true; body.receiveShadow = true;
      body.userData = { zone, baseEmissive: 0.04 };
      pivotGroup.add(body);
      pickable.push(body);

      const poleGeo = new THREE.BoxGeometry(0.06, height + 0.1, 0.06);
      [[-rw*0.35,-rd*0.34],[rw*0.35,-rd*0.34],[-rw*0.35,rd*0.34],[rw*0.35,rd*0.34]].forEach(([px,pz]) => {
        const pole = new THREE.Mesh(poleGeo, frameMat);
        pole.position.set(x + px, height / 2, z + pz);
        pole.castShadow = true;
        pivotGroup.add(pole);
      });

      for (let s = 0; s < shelfCount; s++) {
        const sy = ((s + 1) / (shelfCount + 1)) * height;
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.1, 0.04, rd + 0.08), shelfMat);
        shelf.position.set(x, sy, z);
        shelf.castShadow = true;
        pivotGroup.add(shelf);
      }

      const label = createLabelSprite(zone.label, zone.colorHex);
      label.position.set(x, height + 0.88, z);
      pivotGroup.add(label);
    });

    // Store refs for imperative theme updates
    sceneRef.current = { scene, floor: floorMesh, grid, hemi, key, fill, rim };

    // Interaction
    let autoRotate = true, isDragging = false, isPointerDown = false;
    let lastX = 0, lastY = 0, hovered = null, tick = 0;
    const raycaster = new THREE.Raycaster();
    const ptr = new THREE.Vector2();

    const onPointerMove = (e) => {
      const b = renderer.domElement.getBoundingClientRect();
      ptr.x = ((e.clientX - b.left) / b.width) * 2 - 1;
      ptr.y = -((e.clientY - b.top) / b.height) * 2 + 1;
      raycaster.setFromCamera(ptr, camera);
      const [hit] = raycaster.intersectObjects(pickable);

      if (hovered && hovered !== hit?.object) {
        hovered.material.emissiveIntensity = hovered.userData.baseEmissive;
        hovered.scale.set(1, 1, 1);
        hovered = null;
        setSelectedZone(null);
      }
      if (hit?.object && hit.object !== hovered) {
        hovered = hit.object;
        hovered.material.emissiveIntensity = 0.3;
        hovered.scale.set(1.05, 1.05, 1.05);
        setSelectedZone(hovered.userData.zone);
        autoRotate = false;
      }
      renderer.domElement.style.cursor = hovered ? 'pointer' : isDragging ? 'grabbing' : 'grab';

      if (isPointerDown) {
        azimuth -= (e.clientX - lastX) * 0.008;
        elevation = Math.max(0.2, Math.min(1.5, elevation - (e.clientY - lastY) * 0.007));
        lastX = e.clientX; lastY = e.clientY;
        isDragging = true;
      }
    };

    const onPointerDown = (e) => { isPointerDown = true; lastX = e.clientX; lastY = e.clientY; autoRotate = false; };
    const onPointerUp   = () => { isPointerDown = false; isDragging = false; if (!hovered) autoRotate = true; renderer.domElement.style.cursor = 'grab'; };
    const onPointerLeave = () => {
      if (hovered) { hovered.material.emissiveIntensity = hovered.userData.baseEmissive; hovered.scale.set(1,1,1); hovered = null; }
      setSelectedZone(null);
      if (!isPointerDown) autoRotate = true;
    };
    const onWheel = (e) => { radius = Math.max(9, Math.min(28, radius + e.deltaY * 0.02)); e.preventDefault(); };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      tick += 0.01;
      if (autoRotate) azimuth += 0.003;
      camera.position.set(
        TARGET.x + radius * Math.sin(azimuth) * Math.cos(elevation),
        TARGET.y + radius * Math.sin(elevation),
        TARGET.z + radius * Math.cos(azimuth) * Math.cos(elevation)
      );
      camera.lookAt(TARGET);
      if (hovered) hovered.material.emissiveIntensity = 0.26 + Math.sin(tick * 4) * 0.1;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('wheel', onWheel);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
      sceneRef.current = {};
    };
  }, [normalizedZones]);

  if (normalizedZones.length === 0) {
    return (
      <div className="aspect-[16/9] bg-slate-900 rounded-2xl border border-dashed border-slate-700 flex items-center justify-center text-sm text-slate-500">
        No product zones found in backend data.
      </div>
    );
  }

  // Shared HUD pill style driven by theme
  const pill = {
    background: t.bg,
    border: `0.5px solid ${t.border}`,
    borderRadius: 8,
    padding: '8px 12px',
    backdropFilter: 'blur(6px)',
    WebkitBackdropFilter: 'blur(6px)',
  };

  const btnBase = {
    ...pill,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    color: t.labelSecondary,
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    transition: 'background 0.15s, color 0.15s, border-color 0.15s',
    pointerEvents: 'auto',
  };

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: isFullscreen ? 0 : 16,
        border: `1px solid ${isDark ? '#1e293b' : '#cbd5e1'}`,
        background: isDark ? '#0f172a' : '#f1f5f9',
        ...(isFullscreen ? { width: '100vw', height: '100vh' } : { aspectRatio: '16/9' }),
      }}
    >
      <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} aria-label="3D warehouse layout" />

      {/* ── Top-left: HUD + Fullscreen btn ── */}
      <div style={{ position: 'absolute', top: 14, left: 16, zIndex: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* HUD info pill */}
        <div style={{ ...pill, pointerEvents: 'none' }}>
          <div style={{ fontSize: 10, fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '0.08em', color: t.labelSecondary, marginBottom: 2 }}>WareIQ · Live</div>
          <div style={{ fontSize: 14, fontWeight: 500, color: t.labelPrimary }}>{normalizedZones.length} zones active</div>
        </div>

        {/* Fullscreen toggle */}
        <button
          onClick={toggleFullscreen}
          style={btnBase}
          title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? <CompressIcon /> : <ExpandIcon />}
          <span>{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
        </button>

        {/* Dark / Light toggle — only in fullscreen */}
        {isFullscreen && (
          <button
            onClick={() => setIsDark((d) => !d)}
            style={{
              ...btnBase,
              color: isDark ? '#fbbf24' : '#6366f1',
              border: `0.5px solid ${isDark ? 'rgba(251,191,36,0.4)' : 'rgba(99,102,241,0.4)'}`,
            }}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
            <span>{isDark ? 'Light' : 'Dark'}</span>
          </button>
        )}
      </div>

      {/* ── Top-right: Zone legend ── */}
      <div style={{ position: 'absolute', top: 14, right: 16, zIndex: 10, pointerEvents: 'none' }}>
        <div style={{ ...pill, minWidth: 120 }}>
          <div style={{ fontSize: 10, fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '0.08em', color: t.labelSecondary, marginBottom: 6 }}>Zones</div>
          {normalizedZones.map((z) => (
            <div key={z.id} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: z.colorHex, flexShrink: 0 }} />
              <span style={{ fontSize: 11, color: t.labelSecondary }}>{z.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Bottom-left: Zone info panel ── */}
      <div
        style={{
          position: 'absolute', bottom: 14, left: 16, zIndex: 10, pointerEvents: 'none',
          transition: 'opacity 0.2s, transform 0.2s',
          opacity: selectedZone ? 1 : 0,
          transform: selectedZone ? 'translateY(0)' : 'translateY(6px)',
        }}
      >
        {selectedZone && (
          <div style={{ background: t.infoBg, border: `0.5px solid ${t.infoBorder}`, borderRadius: 12, padding: '12px 14px', backdropFilter: 'blur(8px)', minWidth: 170 }}>
            <div style={{ height: 3, borderRadius: 2, background: selectedZone.colorHex, marginBottom: 10 }} />
            <div style={{ fontSize: 13, fontWeight: 500, color: t.labelPrimary, marginBottom: 2 }}>{selectedZone.label}</div>
            <div style={{ fontSize: 11, color: t.labelSecondary }}>{selectedZone.products} products</div>
            <div style={{ fontSize: 11, color: t.labelSecondary, marginBottom: 8 }}>{selectedZone.quantity.toLocaleString()} units</div>
            <div style={{ height: 4, background: t.infoTrack, borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${Math.round(selectedZone.occupancy * 100)}%`, background: selectedZone.colorHex, borderRadius: 2, transition: 'width 0.3s' }} />
            </div>
            <div style={{ fontSize: 10, color: t.labelMuted, fontFamily: 'monospace', marginTop: 4 }}>
              {Math.round(selectedZone.occupancy * 100)}% CAPACITY
            </div>
          </div>
        )}
      </div>

      {/* ── Bottom-right: Hint ── */}
      <div style={{ position: 'absolute', bottom: 14, right: 16, zIndex: 10, pointerEvents: 'none', ...pill, padding: '5px 10px' }}>
        <span style={{ fontSize: 10, fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '0.06em', color: t.labelMuted }}>
          {isFullscreen ? 'ESC · ' : ''}Drag · Scroll to zoom
        </span>
      </div>
    </div>
  );
};

export default WarehouseLayout3D;