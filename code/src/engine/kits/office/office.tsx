// CHIPCO interiors kit: one parametric room (open top so the sun rakes in) dressed per beat:
// board (glass boardroom, blinds, long table, stamp), desk (red phone, 9:15 clock, monitors), floor (trading floor: screens + grand
// staircase with the stock line falling down it), risk (analyst wall: KEY-PERSON RISK), ceo (interim CEO office, keys),
// hearing (senate dais, seal, flags, witness table). Flat toon materials, canvas textures, ink from the post pass.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawWood, drawTiles} from '../../look/draw';

export type RoomKind = 'board' | 'desk' | 'floor' | 'risk' | 'ceo' | 'hearing';
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 20), SPH = new THREE.SphereGeometry(0.5, 20, 14);
const toon = (c: string) => lookToon({color: c});
const MC = new Map<string, THREE.Material>(); const mc = (c: string) => { if (!MC.has(c)) MC.set(c, toon(c)); return MC.get(c)!; };

export function signTex(lines: [string, number][], o: {w?: number; h?: number; bg?: string; fg?: string; border?: string} = {}) {
  const w = o.w ?? 1024, h = o.h ?? 256, c = cv(w, h), g = c.getContext('2d')!; g.fillStyle = o.bg ?? '#f4ead6'; g.fillRect(0, 0, w, h);
  if (o.border !== 'none') { g.lineWidth = h * 0.06; g.strokeStyle = o.border ?? INK; g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth); }
  g.fillStyle = o.fg ?? INK; g.textAlign = 'center'; g.textBaseline = 'middle'; const tot = lines.reduce((a, l) => a + l[1], 0); let y = (h - tot * h) / 2;
  for (const [t, k] of lines) { let fs = k * h * 0.8; g.font = `900 ${fs}px ${FONT}`; while (g.measureText(t).width > w * 0.88) { fs -= 2; g.font = `900 ${fs}px ${FONT}`; } g.fillText(t, w / 2, y + k * h / 2); y += k * h; }
  return tex(c);
}
function paintWindowCity(night = false) {   // skyline seen through glass
  const c = cv(1024, 512), g = c.getContext('2d')!, r = R(night ? 4 : 8), gr = g.createLinearGradient(0, 0, 0, 512);
  (night ? [[0, '#141a3a'], [1, '#3a2a5a']] : [[0, '#5fa0e0'], [0.7, '#bfe0f4'], [1, '#f6e2c0']]).forEach(([o, col]) => gr.addColorStop(o as number, col as string)); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  let x = 0; while (x < 1024) { const w = 40 + r() * 90, hh = 120 + r() * 300; g.fillStyle = night ? '#232a4a' : ['#7a8ab0', '#8a9cc0', '#6a7aa0'][Math.floor(r() * 3)]; g.fillRect(x, 512 - hh, w, hh);
    g.fillStyle = night ? 'rgba(255,210,120,.85)' : 'rgba(255,255,255,.35)'; for (let y = 512 - hh + 12; y < 505; y += 18) for (let xx = x + 6; xx < x + w - 8; xx += 14) if (r() < (night ? 0.35 : 0.5)) g.fillRect(xx, y, 7, 9); x += w + 6; }
  return tex(c);
}
function paintBlinds(closed: number) {   // slatted blinds; closed 0..1 darkens and closes the gaps
  const c = cv(256, 512), g = c.getContext('2d')!; g.fillStyle = '#e8dcc4'; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 16) { g.fillStyle = 'rgba(120,90,60,.35)'; g.fillRect(0, y + 12 - closed * 6, 256, 4 - closed * 2); }
  g.fillStyle = '#8a7a60'; g.fillRect(124, 0, 8, 512); return tex(c);
}
/** stock chart: green line rising then (after `drop` 0..1 progress) a red plunge */
function drawChart(g: CanvasRenderingContext2D, w: number, h: number, drop: number, up = false) {
  g.fillStyle = '#10161e'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,160,200,.25)'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * h / 6); g.lineTo(w, i * h / 6); g.stroke(); }
  const pts: [number, number][] = []; const r = R(5); for (let i = 0; i <= 40; i++) { const t = i / 40; let y = 0.75 - t * 0.5 + (r() - 0.5) * 0.06; if (!up && t > 0.6) y = 0.45 + (t - 0.6) / 0.4 * 0.5 * Math.min(1, drop * 1.2); if (up) y = 0.9 - t * 0.75 + (r() - 0.5) * 0.05; pts.push([t * w, y * h]); }
  const n = up ? Math.max(2, Math.round(40 * Math.min(1, drop))) : 41;
  g.lineWidth = h * 0.035; g.lineJoin = 'round'; g.strokeStyle = up ? '#4cf08a' : '#4cf08a'; g.beginPath(); pts.slice(0, up ? n : 25).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  if (!up && drop > 0) { g.strokeStyle = '#ff4a3a'; g.beginPath(); pts.slice(24, 24 + Math.max(2, Math.round(17 * Math.min(1, drop * 1.2)))).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  g.fillStyle = up ? '#4cf08a' : drop > 0.2 ? '#ff4a3a' : '#4cf08a'; g.font = `900 ${h * 0.16}px ${FONT}`; g.textAlign = 'left'; g.fillText(up ? 'CHPC  +38%' : drop > 0.2 ? 'CHPC  -' + Math.round(drop * 31) + '%' : 'CHPC  +2%', w * 0.05, h * 0.2);
}
const ChartScreen: React.FC<{p: [number, number, number]; s: [number, number]; drop: number; up?: boolean; ry?: number}> = ({p, s, drop, up, ry = 0}) => {
  const q = Math.round(drop * 24) / 24, m = useMemo(() => { const c = cv(512, 288), g = c.getContext('2d')!; drawChart(g, 512, 288, q, up); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({map: t, color: new THREE.Color(1.15, 1.15, 1.15)}); }, [q, up]);
  return <group position={p} rotation={[0, ry, 0]}><mesh geometry={BOX} material={mc('#1c1a22')} scale={[s[0] + 0.12, s[1] + 0.12, 0.1]} castShadow /><mesh geometry={BOX} material={m} position={[0, 0, 0.055]} scale={[s[0], s[1], 0.01]} /></group>;
};

type Part = [THREE.Material, THREE.BufferGeometry, [number, number, number], [number, number, number], [number, number, number]?];
export const Room: React.FC<{kind: RoomKind; f: number; lf: number; k?: Record<string, number>}> = ({kind, f, lf, k = {}}) => {
  const base = useMemo(() => {
    const P: Part[] = [], B = (c: string | THREE.Material, p: Part[2], s: Part[3], r?: Part[4], g: THREE.BufferGeometry = BOX) => P.push([typeof c === 'string' ? mc(c) : c, g, p, s, r]);
    const wood = drawWood('#8a5a32', {planks: 6, seed: 3}); wood.repeat.set(6, 6);
    const tiles = drawTiles(); tiles.repeat.set(9, 8);
    const floorM = kind === 'floor' || kind === 'hearing' ? lookToon({map: wood}) : kind === 'desk' || kind === 'risk' ? lookToon({map: tiles}) : lookToon({color: '#5a4a6a'});
    const wallC = {board: '#d8cbb2', desk: '#c8d8c8', floor: '#2f3e52', risk: '#e4d4b4', ceo: '#d9c3a0', hearing: '#a9b8c8'}[kind];
    B(floorM, [0, -0.05, 5], [20, 0.1, 18]);
    B(wallC, [0, 2.4, -3], [20, 4.8, 0.3]); B(wallC, [-9.5, 2.4, 1.5], [0.3, 4.8, 9]); B(wallC, [9.5, 2.4, 1.5], [0.3, 4.8, 9]);
    B('#6b4430', [0, 0.12, -2.8], [20, 0.24, 0.12]); B('#f2e3c0', [0, 4.7, -2.8], [20, 0.2, 0.2]);   // skirting + crown
    const city = new THREE.MeshBasicMaterial({map: paintWindowCity(false), color: new THREE.Color(0.95, 0.95, 0.98)});
    const win = (x: number, w: number, y = 2.5, h = 2.6) => { B(city, [x, y, -2.84], [w, h, 0.02]); B('#2a2430', [x, y + h / 2, -2.8], [w + 0.2, 0.14, 0.14]); B('#2a2430', [x, y - h / 2, -2.8], [w + 0.2, 0.14, 0.14]); for (let i = 0; i <= 3; i++) B('#2a2430', [x - w / 2 + i * w / 3, y, -2.8], [0.1, h, 0.12]); };
    const chair = (x: number, z: number, ry = 0, col = '#2a2430') => { B(col, [x, 0.48, z], [0.6, 0.12, 0.6], [0, ry, 0]); B(col, [x + Math.sin(ry) * -0.28, 0.95, z + Math.cos(ry) * -0.28], [0.6, 0.9, 0.1], [0, ry, 0]); B('#1a1820', [x, 0.22, z], [0.08, 0.44, 0.08]); };
    const plant = (x: number, z: number) => { B('#b8742a', [x, 0.3, z], [0.5, 0.6, 0.5], undefined, CYL); B('#3f7a3a', [x, 1.0, z], [0.9, 1.0, 0.9], undefined, SPH); B('#5a9a44', [x + 0.15, 1.35, z], [0.6, 0.6, 0.6], undefined, SPH); };
    const lampP = new THREE.MeshBasicMaterial({color: new THREE.Color(2.0, 1.6, 1.0)});
    const pend = (x: number, z: number) => { B('#2a2430', [x, 4.4, z], [0.03, 0.8, 0.03]); B('#2f6f73', [x, 3.95, z], [0.7, 0.3, 0.7], undefined, new THREE.ConeGeometry(0.5, 1, 20)); B(lampP, [x, 3.8, z], [0.25, 0.25, 0.25], undefined, SPH); };
    if (kind === 'board') {
      for (const x of [-6, 0, 6]) win(x, 4.2);
      B('#4a2418', [0, 0.78, 3.2], [7.5, 0.12, 2.0]); B('#4a2418', [-3, 0.38, 3.2], [0.3, 0.76, 1.4]); B('#4a2418', [3, 0.38, 3.2], [0.3, 0.76, 1.4]);
      B(lookToon({map: signTex([['CHIPCO', 0.55], ['BOARD OF DIRECTORS', 0.3]], {bg: '#1f3a2e', fg: '#e9b64a', border: '#e9b64a'})}), [0, 3.9, -2.8], [3.2, 0.8, 0.06]);
      plant(-8.2, -1.8); plant(8.2, -1.8); pend(-2, 3.2); pend(2, 3.2);
      for (let i = 0; i < 4; i++) B('#f4ead6', [-2.6 + i * 1.75, 0.85, 3.7], [0.5, 0.01, 0.35]);
    }
    if (kind === 'desk') {
      win(-5, 3.2); B(lookToon({map: signTex([['INVESTOR', 0.5], ['RELATIONS', 0.5]], {bg: '#2f6f73', fg: '#fbf3e0'})}), [3.8, 3.5, -2.8], [2.6, 0.9, 0.06]);
      B('#8a5a32', [0, 0.78, 3.4], [3.6, 0.1, 1.6]); B('#6b4430', [0, 0.38, 3.4], [3.4, 0.76, 1.4]);
      B('#1c1a22', [-1.35, 1.2, 3.0], [0.9, 0.55, 0.08], [0, 0.5, 0]); B('#3a3a48', [-1.35, 0.86, 3.0], [0.1, 0.16, 0.1]);
      for (let i = 0; i < 3; i++) B('#f4ead6', [0.9 + i * 0.05, 0.85 + i * 0.03, 3.6], [0.6, 0.02, 0.45], [0, 0.1 * i, 0]);
      chair(0.2, 2.4, 0); plant(-8, -1.8); plant(6.5, -1.8);
      for (let i = 0; i < 3; i++) B(['#b2391f', '#2f6f73', '#e9b64a'][i], [7.5, 1.4 + i * 0.9, -2.6], [2.4, 0.08, 0.5]);   // shelves
    }
    if (kind === 'floor') {
      for (let r = 0; r < 2; r++) for (let x = -7.5; x <= 7.5; x += 2.5) { B('#3a3040', [x, 0.75, -0.2 + r * 3.2], [2.2, 0.08, 1.0]); B('#2a2430', [x, 0.37, -0.2 + r * 3.2], [2.0, 0.74, 0.8]); }
      for (let i = 0; i < 9; i++) B('#c8a870', [5.5 - 0.0, 0.18 + i * 0.36, 7.5 - i * 0.9], [5, 0.36, 0.9]);   // the grand staircase (right), climbs away from camera
      B('#2a2430', [3.0, 1.9, 3.5], [0.12, 3.8, 0.12]); B('#e9b64a', [3.0, 3.8, 3.5], [0.2, 0.2, 0.2], undefined, SPH);
      B(lookToon({map: signTex([['CHIPCO TRADING', 0.6]], {bg: '#1c1a22', fg: '#e9b64a', border: '#e9b64a'})}), [0, 4.3, -2.8], [5, 0.7, 0.06]);
      pend(-4, 1.5); pend(0, 1.5);
    }
    if (kind === 'risk') {
      B('#2d4036', [0, 2.3, -2.8], [7, 3.0, 0.08]); B('#8a5a32', [0, 2.3, -2.84], [7.3, 3.3, 0.04]);
      B('#8a5a32', [0, 0.78, 4.0], [2.4, 0.1, 1.2]); B('#6b4430', [0, 0.38, 4.0], [2.2, 0.76, 1.0]);
      win(-7, 2.2); plant(7.5, -1.8); pend(0, 2.5);
    }
    if (kind === 'ceo') {
      win(0, 8, 2.6, 3.4); B('#6b3a22', [0, 0.78, 2.6], [3.2, 0.12, 1.5]); B('#4a2418', [0, 0.38, 2.6], [3.0, 0.76, 1.3]);
      chair(0, 1.6, 0, '#2f6f73'); plant(-7.5, -1.6); plant(7.5, -1.6);
      B(lookToon({map: signTex([['INTERIM CEO', 1]], {bg: '#e9b64a', fg: INK})}), [0, 0.95, 3.32], [1.2, 0.25, 0.08]);
      B('#1c1a22', [-1.0, 1.15, 2.2], [0.8, 0.5, 0.06]);
    }
    if (kind === 'hearing') {
      B('#4a2418', [0, 0.75, 0.6], [12, 1.5, 1.2]); B('#5a2c1a', [0, 1.55, 0.3], [12.4, 0.12, 1.0]);   // raised dais
      B('#4a2418', [0, 0.5, -0.4], [12, 1.0, 2]);
      const seal = (() => { const c = cv(512, 512), g = c.getContext('2d')!; g.fillStyle = '#2a4a7a'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.lineWidth = 18; g.strokeStyle = '#e9b64a'; g.stroke(); g.fillStyle = '#e9b64a'; g.font = `900 70px ${FONT}`; g.textAlign = 'center'; g.fillText('U.S.', 256, 220); g.font = `900 52px ${FONT}`; g.fillText('SENATE', 256, 300); return tex(c); })();
      B(new THREE.MeshBasicMaterial({map: seal, transparent: true}), [0, 3.4, -2.82], [2.2, 2.2, 0.02]);
      for (const x of [-5, 5]) { B('#c8a870', [x, 1.8, -2.4], [0.08, 3.6, 0.08]); B('#b2391f', [x + 0.55, 3.0, -2.4], [1.0, 1.0, 0.03]); B('#f4ead6', [x + 0.55, 2.9, -2.38], [1.0, 0.18, 0.03]); B('#2a4a7a', [x + 0.3, 3.3, -2.37], [0.5, 0.4, 0.03]); }
      B('#8a5a32', [0, 0.72, 5.6], [2.4, 0.1, 1.0]); B('#6b4430', [0, 0.36, 5.6], [2.2, 0.72, 0.8]);   // witness table
      B('#1c1a22', [0.3, 0.95, 5.4], [0.05, 0.4, 0.05]); B('#1c1a22', [0.3, 1.15, 5.48], [0.12, 0.1, 0.2]);
      for (const x of [-2.2, 0, 2.2]) B('#f4ead6', [x, 1.68, 0.4], [0.6, 0.15, 0.1]);
      B(lookToon({map: signTex([['HEARING: THE CHIP QUESTION', 1]], {bg: '#1f2a44', fg: '#f2e3c0'})}), [0, 4.4, -2.8], [6, 0.6, 0.06]);
      for (let r = 0; r < 2; r++) for (let x = -7; x <= 7; x += 1.2) if (Math.abs(x) > 2) B('#4a2a3a', [x, 0.45, 8.4 + r * 1.2], [0.9, 0.9, 0.6]);
    }
    return P;
  }, [kind]);
  // live props
  const blinds = useMemo(() => [0, 1].map((c) => new THREE.MeshToonMaterial({map: paintBlinds(c)})), []);
  const clockT = useMemo(() => { const c = cv(256, 256), g = c.getContext('2d')!; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fillStyle = '#fbf3e0'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.font = `900 34px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); }
    g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(9.25 / 12 * Math.PI * 2) * 55, 128 - Math.cos(9.25 / 12 * Math.PI * 2) * 55); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 80, 128); g.stroke(); return new THREE.MeshBasicMaterial({map: tex(c), transparent: true}); }, []);
  const chalk = useMemo(() => new THREE.MeshBasicMaterial({map: signTex([['KEY-PERSON', 0.34], ['RISK', 0.4], ['1 HEAD = $3 TRILLION', 0.18]], {w: 1024, h: 512, bg: '#2d4036', fg: '#f6f1e4', border: 'none'}), color: new THREE.Color(0.95, 0.95, 0.95)}), []);
  const voted = useMemo(() => new THREE.MeshBasicMaterial({map: signTex([['VOTED OUT', 1]], {bg: '#fbf3e0', fg: '#c8302a', border: '#c8302a'})}), []);
  const ring = Math.sin(lf * 1.9) * (k.ring ?? 0);
  return <group>
    {base.map(([m, g, p, s, r], i) => <mesh key={i} geometry={g} material={m} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow receiveShadow />)}
    {kind === 'board' && [-6, 0, 6].map((x) => <mesh key={x} geometry={BOX} material={blinds[(k.blinds ?? 0) > 0.5 ? 1 : 0]} position={[x, 3.8 - 1.3 * (k.blinds ?? 0), -2.78]} scale={[4.2, 2.6 * Math.max(0.02, k.blinds ?? 0), 0.03]} />)}
    {kind === 'board' && (k.stamp ?? 0) > 0 && <group position={[1.5, 0.86, 2.9]}>
      <mesh geometry={BOX} material={mc('#fbf3e0')} scale={[0.9, 0.01, 0.6]} />
      {(k.stamp ?? 0) > 0.5 && <mesh geometry={BOX} position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0.15]} scale={[0.7, 0.24, 1]} material={voted} />}
      <mesh geometry={CYL} material={mc('#6b3a22')} position={[0.15, 0.25 + 0.35 * (1 - Math.min(1, (k.stamp ?? 0) * 2)), 0]} scale={[0.22, 0.3, 0.22]} castShadow />
      <mesh geometry={SPH} material={mc('#c8302a')} position={[0.15, 0.48 + 0.35 * (1 - Math.min(1, (k.stamp ?? 0) * 2)), 0]} scale={[0.18, 0.18, 0.18]} />
    </group>}
    {kind === 'desk' && <>
      <mesh geometry={new THREE.CircleGeometry(0.55, 40)} material={clockT} position={[-0.5, 3.4, -2.82]} />
      <group position={[1.15, 0.9 + Math.abs(ring) * 0.04, 3.2]} rotation={[0, -0.3, ring * 0.12]}>
        <mesh geometry={BOX} material={mc('#c8302a')} scale={[0.5, 0.16, 0.36]} castShadow />
        <mesh geometry={BOX} material={mc('#c8302a')} position={[0, 0.13 + (k.lift ?? 0) * 0.6, 0]} scale={[0.56, 0.1, 0.14]} castShadow />
        <mesh geometry={CYL} material={mc('#fbf3e0')} position={[0, 0.085, 0.06]} scale={[0.16, 0.01, 0.16]} />
      </group>
    </>}
    {kind === 'floor' && <>
      {[-6.25, -3.75, -1.25, 1.25].map((x, i) => <ChartScreen key={i} p={[x, 1.35, -0.6]} s={[1.0, 0.56]} drop={k.drop ?? 0} />)}
      <ChartScreen p={[-1.5, 3.1, -2.75]} s={[5.4, 2.4]} drop={k.drop ?? 0} />
      {/* the stock line: a red ribbon falling step by step down the staircase */}
      {(k.fall ?? 0) > 0 && Array.from({length: 9}).map((_, i) => { const on = (k.fall ?? 0) * 9 - (8 - i); if (on <= 0) return null; return <group key={i}>
        <mesh geometry={BOX} material={mc(i > 5 ? '#4cf08a' : '#ff4a3a')} position={[5.5, 0.4 + i * 0.36, 7.5 - i * 0.9]} scale={[0.35, 0.12, Math.min(1, on) * 0.95]} castShadow /></group>; })}
    </>}
    {kind === 'risk' && <mesh geometry={BOX} material={chalk} position={[0, 2.3, -2.74]} scale={[6.6, 2.7, 0.01]} />}
  </group>;
};
