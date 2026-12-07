// CHIPCO HQ kit: modern plaza, blue-glass tower with a glowing chip sign, skyline, trees, lamps, benches, planters.
// Same style rules as the downtown kit: flat toon materials, procedural canvas textures, ink from the post pass.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon, LOOK_PREM, type Tod} from '../../look/look';
import {drawSidewalk} from '../../look/draw';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const toon = lookToon;

/** curtain wall: blue glass panes with mullions, sky reflection streaks, some warm lit offices */
function paintGlass(seed: number, base = ['#2f5f9a', '#3f78b8'], lit = 0.28) {
  const c = cv(512, 1024), g = c.getContext('2d')!, r = R(seed), cols = 8, rows = 24, pw = 512 / cols, ph = 1024 / rows;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const on = r() < lit, gr = g.createLinearGradient(0, y * ph, 0, (y + 1) * ph);
    if (on) { gr.addColorStop(0, '#ffd89a'); gr.addColorStop(1, '#f2a85a'); } else { gr.addColorStop(0, base[1]); gr.addColorStop(1, base[0]); }
    g.fillStyle = gr; g.fillRect(x * pw, y * ph, pw, ph);
    if (on && r() < 0.5) { g.fillStyle = 'rgba(90,60,50,.55)'; g.fillRect(x * pw + 6, y * ph + ph * 0.55, pw * 0.5, ph * 0.3); }
  }
  g.fillStyle = 'rgba(255,255,255,.16)'; for (let k = 0; k < 5; k++) { const x0 = r() * 512; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + 60, 0); g.lineTo(x0 - 140, 1024); g.lineTo(x0 - 200, 1024); g.closePath(); g.fill(); }
  g.fillStyle = '#1c2236'; for (let x = 0; x <= cols; x++) g.fillRect(x * pw - 3, 0, 6, 1024); for (let y = 0; y <= rows; y++) g.fillRect(0, y * ph - 4, 512, 8);
  return tex(c);
}
/** lobby: tall lit glass with doors and a reception desk silhouette */
function paintLobby() {
  const c = cv(1024, 256), g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ffe0a8'); gr.addColorStop(1, '#e89a58'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = 'rgba(120,70,50,.6)'; g.fillRect(380, 150, 260, 70); g.fillStyle = '#3f9a5a'; g.fillRect(420, 120, 180, 26);
  for (const x of [80, 200, 820, 930]) { g.fillStyle = '#4a7a3a'; g.beginPath(); g.ellipse(x, 160, 34, 46, 0, 0, 7); g.fill(); g.fillStyle = '#8a5a32'; g.fillRect(x - 18, 196, 36, 50); }
  g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(600, 0); g.lineTo(680, 0); g.lineTo(560, 256); g.lineTo(480, 256); g.fill();
  g.fillStyle = '#2a2430'; for (let x = 0; x <= 1024; x += 128) g.fillRect(x - 5, 0, 10, 256); g.fillRect(0, 0, 1024, 12); g.fillRect(0, 246, 1024, 10);
  return tex(c);
}
/** the chip face: emerald die, gold traces, glowing core */
function paintChip() {
  const c = cv(512, 512), g = c.getContext('2d')!; g.fillStyle = '#0f3a2a'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#e9b64a'; g.lineWidth = 7; const r = R(7);
  for (let k = 0; k < 26; k++) { let x = 40 + r() * 432, y = 40 + r() * 432; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 3; s++) { if (r() < 0.5) x = 40 + r() * 432; else y = 40 + r() * 432; g.lineTo(x, y); } g.stroke(); g.fillStyle = '#ffd77a'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  const gl = g.createRadialGradient(256, 256, 20, 256, 256, 160); gl.addColorStop(0, '#d8ffe0'); gl.addColorStop(0.45, '#5cff9a'); gl.addColorStop(1, '#1fae5a');
  g.fillStyle = gl; g.fillRect(146, 146, 220, 220); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(146, 146, 220, 220);
  g.fillStyle = '#0f3a2a'; g.font = `900 46px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CHIPCO', 256, 256);
  g.lineWidth = 18; g.strokeStyle = INK; g.strokeRect(9, 9, 494, 494); return tex(c);
}
function paintSky() {   // rich sunset: deep violet zenith -> orange horizon, sun glow + clouds
  const c = cv(1024, 512), g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 512);
  [[0, '#2c2a78'], [0.35, '#5a3c8e'], [0.58, '#b8507a'], [0.74, '#f07a3a'], [0.86, '#ffb050'], [1, '#ffcf7a']].forEach(([o, col]) => gr.addColorStop(o as number, col as string));
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  const sg = g.createRadialGradient(300, 430, 10, 300, 430, 220); sg.addColorStop(0, 'rgba(255,246,200,1)'); sg.addColorStop(0.15, 'rgba(255,214,130,.9)'); sg.addColorStop(1, 'rgba(255,160,80,0)');
  g.fillStyle = sg; g.fillRect(0, 200, 1024, 312);
  const r = R(3); for (let k = 0; k < 9; k++) { const x = r() * 1024, y = 150 + r() * 220, w = 90 + r() * 160; g.fillStyle = 'rgba(120,60,110,.55)'; g.beginPath(); g.ellipse(x, y + 6, w, 14, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,170,120,.75)'; g.beginPath(); g.ellipse(x - 10, y, w * 0.8, 9, 0, 0, 7); g.fill(); }
  const t = tex(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(1, 1); return t;
}
function paintSkyline() {
  const c = cv(1024, 256), g = c.getContext('2d')!, r = R(11); g.clearRect(0, 0, 1024, 256);
  for (let L = 0; L < 2; L++) { let x = 0; while (x < 1024) { const w = 30 + r() * 70, h = 60 + r() * (L ? 120 : 180); g.fillStyle = L ? '#6a3c6a' : '#8a4a72'; g.fillRect(x, 256 - h, w, h);
    g.fillStyle = 'rgba(255,200,120,.7)'; for (let y = 256 - h + 10; y < 250; y += 14) for (let xx = x + 6; xx < x + w - 6; xx += 12) if (r() < 0.25) g.fillRect(xx, y, 5, 7); x += w + 4; } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}

const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 20), SPH = new THREE.SphereGeometry(0.5, 20, 14), CONE = new THREE.ConeGeometry(0.5, 1, 20);

type MB = {m: THREE.Material; g: THREE.BufferGeometry; p: [number, number, number]; s: [number, number, number]; r?: [number, number, number]; cast?: boolean};
export const HQ: React.FC<{tod?: Tod; f?: number; bars?: number; petition?: number}> = ({f = 0, bars = 0, petition = 0}) => {
  const parts = useMemo(() => {
    const L: MB[] = [], col = (c: string) => toon({color: c}), add = (m: THREE.Material, g: THREE.BufferGeometry, p: MB['p'], s: MB['s'], r?: MB['r'], cast = true) => L.push({m, g, p, s, r, cast});
    const walk = drawSidewalk(LOOK_PREM.sidewalk); walk.wrapS = walk.wrapT = THREE.RepeatWrapping; walk.repeat.set(40, 30);
    add(toon({map: walk}), BOX, [0, -0.05, -5], [90, 0.1, 70], undefined, false);
    // main tower (behind the plaza) + side wings
    const gA = paintGlass(5), gB = paintGlass(9, ['#2a4f86', '#3a6aa8'], 0.18), gC = paintGlass(13, ['#3a5a8a', '#5a7ab0'], 0.12);
    gA.repeat.set(2, 4); gB.repeat.set(2, 3); gC.repeat.set(2, 2.4);
    add(toon({map: gA}), BOX, [2, 22, -24], [16, 40, 12]);
    add(col('#1c2236'), BOX, [2, 42.4, -24], [16.6, 0.8, 12.6]);
    add(toon({map: paintLobby()}), BOX, [2, 2.4, -17.9], [16.2, 4.8, 0.2], undefined, false);
    add(col('#d8d0c4'), BOX, [2, 5.0, -17.6], [17, 0.5, 1.4]);   // canopy
    add(toon({map: gB}), BOX, [-17, 15, -30], [12, 30, 12]);
    add(toon({map: gC}), BOX, [17, 8, -3], [9, 16, 9]);   // east annex: real geometry that throws the long sunset shadow across the plaza
    add(col('#1c2236'), BOX, [17, 16.3, -3], [9.4, 0.6, 9.4]);
    add(toon({map: gC}), BOX, [22, 11, -34], [12, 22, 12]);
    add(toon({map: gC}), BOX, [-32, 9, -44], [12, 18, 10]);
    add(toon({map: gB}), BOX, [36, 17, -50], [14, 34, 12]);
    // chip sign on the roof: pins + emissive face
    const chipM = new THREE.MeshBasicMaterial({map: paintChip(), color: new THREE.Color(1.25, 1.25, 1.25)});
    add(col('#123828'), BOX, [2, 49, -24], [11, 11, 1.4]); add(chipM, BOX, [2, 49, -23.25], [10, 10, 0.12], undefined, false);
    for (let i = 0; i < 7; i++) { const o = -4.2 + i * 1.4; for (const [x, y, sx, sy] of [[o, 6.1, 0.45, 1.4], [o, -6.1, 0.45, 1.4], [6.1, o, 1.4, 0.45], [-6.1, o, 1.4, 0.45]] as const) add(col('#e9b64a'), BOX, [2 + x, 49 + y, -24], [sx, sy, 0.5]); }
    add(col('#2a2430'), BOX, [-1.5, 44, -24], [0.4, 3.6, 0.4]); add(col('#2a2430'), BOX, [5.5, 44, -24], [0.4, 3.6, 0.4]);
    // plaza furniture
    const trunk = col('#6b4430'), leafA = col('#3f7a3a'), leafB = col('#5a9a44'), stone = col('#c9b89a'), pole = col('#2e2a33'), lampM = new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.7, 1.0)});
    const tree = (x: number, z: number, k = 1) => { add(stone, BOX, [x, 0.35, z], [2.2 * k, 0.7, 2.2 * k]); add(col('#4a3a2a'), BOX, [x, 0.72, z], [1.9 * k, 0.06, 1.9 * k], undefined, false);
      add(trunk, CYL, [x, 1.9 * k, z], [0.28 * k, 2.6 * k, 0.28 * k]); add(leafA, SPH, [x, 3.6 * k, z], [2.6 * k, 2.2 * k, 2.6 * k]); add(leafB, SPH, [x - 0.6 * k, 4.3 * k, z + 0.3], [1.8 * k, 1.6 * k, 1.8 * k]); add(leafA, SPH, [x + 0.7 * k, 4.0 * k, z - 0.2], [1.6 * k, 1.5 * k, 1.6 * k]); };
    const lamp = (x: number, z: number) => { add(pole, CYL, [x, 2.0, z], [0.12, 4.0, 0.12]); add(pole, CYL, [x, 0.2, z], [0.32, 0.4, 0.32]); add(col('#2f6f73'), CONE, [x, 4.2, z], [0.7, 0.35, 0.7]); add(lampM, SPH, [x, 4.0, z], [0.3, 0.3, 0.3], undefined, false); };
    const bench = (x: number, z: number) => { add(col('#8a5a32'), BOX, [x, 0.5, z], [2.2, 0.12, 0.6]); add(col('#8a5a32'), BOX, [x, 0.85, z - 0.28], [2.2, 0.5, 0.08]); for (const s of [-0.9, 0.9]) add(pole, BOX, [x + s, 0.25, z], [0.08, 0.5, 0.55]); };
    for (const [x, z, k] of [[-12, -10, 1.1], [14, -11, 1.05], [-20, -2, 1.2], [21, -3, 1.15], [-9, -20, 0.9], [13, -20, 0.9]] as const) tree(x, z, k);
    for (const [x, z] of [[-6.5, -6], [9.5, -6], [-15, 3], [16, 3]] as const) lamp(x, z);
    bench(-11, -6.5); bench(13, -7);
    add(col('#c9b89a'), BOX, [2, 0.15, -15.5], [20, 0.3, 2.5]);   // entrance steps
    add(col('#b8a888'), BOX, [2, 0.45, -16.4], [18, 0.3, 1.2]);
    for (const x of [-4, 8]) { add(col('#d8cfc0'), BOX, [x, 0.6, -9], [3.2, 1.2, 1.2]); add(col('#3f7a3a'), SPH, [x, 1.3, -9], [3.0, 0.9, 1.1]); }   // hedges
    return L;
  }, []);
  const sky = useMemo(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(190, 190, 160, 48, 1, true), new THREE.MeshBasicMaterial({map: paintSky(), side: THREE.BackSide, fog: false})); m.position.set(0, 60, 0); m.rotation.y = 0.4; return m; }, []);
  const skyline = useMemo(() => { const t = paintSkyline(); t.repeat.set(4, 1); const m = new THREE.Mesh(new THREE.CylinderGeometry(150, 150, 30, 48, 1, true), new THREE.MeshBasicMaterial({map: t, side: THREE.BackSide, transparent: true, fog: false})); m.position.set(0, 14, 0); return m; }, []);
  const pet = useMemo(() => { const c = cv(512, 640), g = c.getContext('2d')!, r = R(17); g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, 512, 640); g.fillStyle = INK; g.font = `900 52px ${FONT}`; g.textAlign = 'center'; g.fillText('BRING HIM', 256, 70); g.fillText('BACK', 256, 128);
    g.textAlign = 'left'; for (let y = 175; y < 620; y += 22) { let x = 24; while (x < 470) { const w = 30 + r() * 60; g.fillStyle = ['#2a2430', '#2a5f9a', '#b2391f'][Math.floor(r() * 3)]; g.fillRect(x, y, w, 5); g.fillRect(x + w * 0.2, y - 6, 4, 10); x += w + 14; } }
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeRect(8, 8, 496, 624); return new THREE.MeshToonMaterial({map: tex(c)}); }, []);
  const barM = useMemo(() => ({g: new THREE.MeshBasicMaterial({color: new THREE.Color(0.45, 1.6, 0.75)}), d: toon({color: '#1f5a3a'})}), []);
  return <group>
    {petition > 0 && <group position={[-2.6, 0, 3.2]} rotation={[0, 0.35, 0]}>
      <mesh geometry={BOX} material={pet} position={[0, 1.55, 0]} scale={[1.2, 1.5, 0.05]} castShadow />
      {[-0.45, 0.45].map((x) => <mesh key={x} geometry={BOX} material={toon({color: '#6b4430'})} position={[x, 0.75, -0.15]} rotation={[0.18, 0, 0]} scale={[0.06, 1.6, 0.06]} castShadow />)}</group>}
    {bars > 0 && Array.from({length: 8}).map((_, i) => { const on = bars * 8 - i; if (on <= 0) return null; const h = (0.5 + i * 0.55) * Math.min(1, on);
      return <group key={i}><mesh geometry={BOX} material={barM.d} position={[6.5 + i * 1.1, h / 2, -4 - i * 0.6]} scale={[0.9, h, 0.9]} castShadow /><mesh geometry={BOX} material={barM.g} position={[6.5 + i * 1.1, h + 0.06, -4 - i * 0.6]} scale={[0.92, 0.12, 0.92]} /></group>; })}
    <primitive object={sky} /><primitive object={skyline} />
    {parts.map((q, i) => <mesh key={i} geometry={q.g} material={q.m} position={q.p} scale={q.s} rotation={q.r ?? [0, 0, 0]} castShadow={q.cast} receiveShadow />)}
  </group>;
};

/** the hand-held chip prop */
export const ChipProp: React.FC<{p: [number, number, number]; s?: number; ry?: number}> = ({p, s = 0.28, ry = 0}) => {
  const m = useMemo(() => ({face: new THREE.MeshBasicMaterial({map: paintChip(), color: new THREE.Color(1.3, 1.3, 1.3)}), pin: lookToon({color: '#e9b64a'}), body: lookToon({color: '#123828'})}), []);
  return <group position={p} rotation={[0, ry, 0]} scale={[s, s, s]}>
    <mesh geometry={BOX} material={m.body} scale={[1.1, 1.1, 0.16]} />
    <mesh geometry={BOX} material={m.face} position={[0, 0, 0.09]} scale={[1, 1, 0.02]} />
    {Array.from({length: 5}).map((_, i) => [-0.4 + i * 0.2].map((o) => <group key={i}>{[[o, 0.62, 0.07, 0.16], [o, -0.62, 0.07, 0.16], [0.62, o, 0.16, 0.07], [-0.62, o, 0.16, 0.07]].map((q, j) => <mesh key={j} geometry={BOX} material={m.pin} position={[q[0], q[1], 0]} scale={[q[2], q[3], 0.06]} />)}</group>))}
  </group>;
};
