// MUSEUM kit (engine v3, first used by 03_monalisa): closed-ceiling interiors lit by practicals / windows / a skylight, plus
// two exteriors. Every room is one parametric shell (back wall z=-3, side walls x=+-9.5, CLOSED ceiling at y=H, open front)
// dressed per kind:
//   gallery   Louvre salon: red walls, salon-hung gold-framed paintings, skylight, parquet, the Mona Lisa on four iron pegs
//   stair     back service stairwell: stone, steps up the back wall, one tall window raking sun onto the landing
//   corridor  service corridor: pipes, a locked wooden door (opens with k.door), caged lamp, SORTIE sign
//   flat      a small Paris room at night: wallpaper, table + long cloth, a trunk under it, oil lamp, moonlit window
//   shop      Florence antiques shop: teal walls, frames, counter, candlestick phone, Duomo window
//   station   police station: drab green, desk, hanging lamp, posters
//   louvre    exterior: stone facade, staff door, FERME plaque, clock at 7:00, dawn sky
//   dock      exterior: night quay, ocean liner hull with lit portholes, gangway, lamp posts
// Flat toon materials (lookToon), canvas textures, ink from the post pass. Props: MonaLisa, GlassCase, Easel, Trunk, Handcuffs, Paper.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawWood, drawWallpaper} from '../../look/draw';

export type MRoom = 'gallery' | 'stair' | 'corridor' | 'flat' | 'shop' | 'station' | 'louvre' | 'dock';
type V3 = [number, number, number];
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 20), SPH = new THREE.SphereGeometry(0.5, 20, 14), PLANE = new THREE.PlaneGeometry(1, 1);
const TOR = new THREE.TorusGeometry(0.5, 0.12, 10, 24);
const MC = new Map<string, THREE.Material>(); const mc = (c: string) => { if (!MC.has(c)) MC.set(c, lookToon({color: c})); return MC.get(c)!; };
const glow = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({color: new THREE.Color(r, g, b)});

// ---------------- painted textures ----------------
/** a toon rendition of the portrait (drawn from scratch: sfumato landscape, dark dress, folded hands, the smile) */
export function paintMona(w = 512, h = 768) {
  const c = cv(w, h), g = c.getContext('2d')!, X = (x: number) => x * w, Y = (y: number) => y * h;
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#8fa08a'); sky.addColorStop(0.35, '#a8a878'); sky.addColorStop(0.6, '#6f7048'); sky.addColorStop(1, '#3a3424');
  g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7f9488'; g.beginPath(); g.moveTo(0, Y(0.36)); g.quadraticCurveTo(X(0.12), Y(0.22), X(0.26), Y(0.3)); g.lineTo(X(0.26), Y(0.5)); g.lineTo(0, Y(0.5)); g.fill();
  g.beginPath(); g.moveTo(w, Y(0.32)); g.quadraticCurveTo(X(0.88), Y(0.2), X(0.74), Y(0.28)); g.lineTo(X(0.74), Y(0.5)); g.lineTo(w, Y(0.5)); g.fill();
  g.strokeStyle = '#c8a868'; g.lineWidth = X(0.025); g.beginPath(); g.moveTo(X(0.02), Y(0.48)); g.bezierCurveTo(X(0.12), Y(0.44), X(0.08), Y(0.4), X(0.2), Y(0.38)); g.stroke();
  g.beginPath(); g.moveTo(X(0.98), Y(0.42)); g.bezierCurveTo(X(0.86), Y(0.4), X(0.9), Y(0.36), X(0.8), Y(0.34)); g.stroke();
  // hair (behind), shoulders + dark dress
  g.fillStyle = '#2a1c14'; g.beginPath(); g.ellipse(X(0.5), Y(0.3), X(0.2), Y(0.2), 0, 0, 7); g.fill(); g.fillRect(X(0.3), Y(0.3), X(0.4), Y(0.22));
  g.fillStyle = '#2e2a1c'; g.beginPath(); g.moveTo(X(0.08), h); g.quadraticCurveTo(X(0.12), Y(0.55), X(0.36), Y(0.5)); g.lineTo(X(0.64), Y(0.5)); g.quadraticCurveTo(X(0.88), Y(0.55), X(0.92), h); g.fill();
  g.fillStyle = '#e2b676'; g.beginPath(); g.moveTo(X(0.38), Y(0.5)); g.quadraticCurveTo(X(0.5), Y(0.62), X(0.62), Y(0.5)); g.quadraticCurveTo(X(0.5), Y(0.53), X(0.38), Y(0.5)); g.fill();   // neckline
  g.fillStyle = '#d8a868'; g.fillRect(X(0.45), Y(0.4), X(0.1), Y(0.11));   // neck
  // face: warm oval, soft shade on the left
  const fg = g.createRadialGradient(X(0.53), Y(0.29), X(0.02), X(0.5), Y(0.3), X(0.16)); fg.addColorStop(0, '#f2cc8a'); fg.addColorStop(1, '#c8904e');
  g.fillStyle = fg; g.beginPath(); g.ellipse(X(0.5), Y(0.3), X(0.12), Y(0.12), 0, 0, 7); g.fill();
  g.strokeStyle = '#2a1c14'; g.lineWidth = X(0.012); g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X(0.5 + s * 0.048), Y(0.285), X(0.022), Y(0.008), 0, 0, 7); g.fillStyle = '#3a2416'; g.fill(); }
  g.beginPath(); g.moveTo(X(0.455), Y(0.36)); g.quadraticCurveTo(X(0.5), Y(0.375), X(0.548), Y(0.355)); g.lineWidth = X(0.01); g.stroke();   // the smile
  g.beginPath(); g.moveTo(X(0.5), Y(0.29)); g.lineTo(X(0.49), Y(0.33)); g.lineWidth = X(0.006); g.strokeStyle = 'rgba(90,50,30,.6)'; g.stroke();
  // hair falling on the shoulders (front), veil line
  g.fillStyle = '#2a1c14'; g.beginPath(); g.moveTo(X(0.37), Y(0.24)); g.quadraticCurveTo(X(0.33), Y(0.4), X(0.3), Y(0.54)); g.lineTo(X(0.36), Y(0.53)); g.quadraticCurveTo(X(0.38), Y(0.38), X(0.4), Y(0.26)); g.fill();
  g.beginPath(); g.moveTo(X(0.63), Y(0.24)); g.quadraticCurveTo(X(0.67), Y(0.4), X(0.7), Y(0.54)); g.lineTo(X(0.64), Y(0.53)); g.quadraticCurveTo(X(0.62), Y(0.38), X(0.6), Y(0.26)); g.fill();
  // folded hands
  g.fillStyle = '#ecd0a8'; g.strokeStyle = '#7a4a28'; g.lineWidth = X(0.006);
  g.beginPath(); g.ellipse(X(0.44), Y(0.82), X(0.13), Y(0.045), -0.15, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(X(0.58), Y(0.79), X(0.12), Y(0.042), 0.2, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#5a3a1c'; g.fillRect(X(0.12), Y(0.86), X(0.76), Y(0.02));   // chair arm
  // varnish: warm glaze + darker edges (sfumato)
  const v = g.createRadialGradient(X(0.5), Y(0.45), X(0.2), X(0.5), Y(0.5), X(0.85)); v.addColorStop(0, 'rgba(255,220,140,0.05)'); v.addColorStop(1, 'rgba(40,30,10,0.55)');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  return tex(c);
}
/** other salon paintings: landscapes, portraits, still lifes, battle scenes (procedural, seed-varied) */
function paintCanvas(seed: number) {
  const r = R(seed * 31 + 7), w = 256, h = 256, c = cv(w, h), g = c.getContext('2d')!, kind = seed % 4;
  const pal = [['#6f8fb0', '#d8c088', '#5a7a3a', '#3a4a2a'], ['#3a2a22', '#c89058', '#7a2a1c', '#e8d0a0'], ['#2a3a4a', '#8a6a3a', '#c8a050', '#5a2a2a'], ['#8aa0c0', '#e0c8a0', '#4a6a8a', '#2a2a3a']][kind];
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[3]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (kind === 0) { g.fillStyle = pal[2]; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(r() * w, h * 0.6 + r() * 60, 40 + r() * 60, 20 + r() * 30, 0, 0, 7); g.fill(); } g.fillStyle = pal[1]; g.beginPath(); g.arc(w * 0.7, h * 0.25, 18, 0, 7); g.fill(); }
  else if (kind === 1) { g.fillStyle = pal[3]; g.beginPath(); g.ellipse(w / 2, h * 0.42, 46, 56, 0, 0, 7); g.fill(); g.fillStyle = pal[2]; g.beginPath(); g.moveTo(40, h); g.quadraticCurveTo(w / 2, h * 0.5, w - 40, h); g.fill(); g.fillStyle = '#1a1410'; g.beginPath(); g.ellipse(w / 2, h * 0.3, 52, 30, 0, Math.PI, 0); g.fill(); }
  else if (kind === 2) { g.fillStyle = pal[2]; g.beginPath(); g.ellipse(w * 0.4, h * 0.7, 60, 30, 0, 0, 7); g.fill(); g.fillStyle = '#a83a2a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w * 0.3 + r() * 90, h * 0.62 + r() * 20, 12 + r() * 8, 0, 7); g.fill(); } g.fillStyle = pal[1]; g.fillRect(w * 0.62, h * 0.35, 30, 90); }
  else { g.fillStyle = pal[2]; g.fillRect(0, h * 0.68, w, h); for (let i = 0; i < 7; i++) { g.fillStyle = ['#7a2a1c', '#e8d0a0', '#2a2a3a'][i % 3]; g.fillRect(20 + i * 32, h * 0.5 + r() * 30, 14, 50); } g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(w * 0.3, h * 0.2, 60, 18, 0, 0, 7); g.fill(); }
  const v = g.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(30,20,10,.5)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  return tex(c);
}
function paintStone(base = '#b9b0a0', seed = 3, rows = 6) {   // ashlar blocks, 1 tile = 2 m
  const c = cv(256, 256), g = c.getContext('2d')!, r = R(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256); const bh = 256 / rows;
  for (let y = 0; y < rows; y++) for (let x = -1; x < 4; x++) { const o = (y % 2) * 40, l = 0.92 + r() * 0.12; g.fillStyle = `rgba(${l > 1 ? '255,255,255' : '40,30,30'},${Math.abs(l - 1) * 0.9})`; g.fillRect(x * 80 + o + 2, y * bh + 2, 76, bh - 4); }
  g.strokeStyle = 'rgba(40,30,40,.35)'; g.lineWidth = 3; for (let y = 0; y <= rows; y++) { g.beginPath(); g.moveTo(0, y * bh); g.lineTo(256, y * bh); g.stroke(); for (let x = -1; x < 4; x++) { const xx = x * 80 + (y % 2) * 40; g.beginPath(); g.moveTo(xx, y * bh); g.lineTo(xx, y * bh + bh); g.stroke(); } }
  return tex(c);
}
function paintParquet(base = '#6e4f3c') {   // herringbone-ish parquet, dark walnut (not orange)
  const c = cv(256, 256), g = c.getContext('2d')!, r = R(9); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const l = 0.85 + r() * 0.3; g.fillStyle = `rgba(${l > 1 ? '255,240,220' : '20,10,5'},${Math.abs(l - 1) * 0.7})`; if ((x + y) % 2) g.fillRect(x * 32 + 1, y * 32 + 1, 30, 14); else g.fillRect(x * 32 + 1, y * 32 + 1, 14, 30); }
  g.strokeStyle = 'rgba(30,15,10,.4)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); }
  return tex(c);
}
function paintCobbles(base = '#8a8478') { const c = cv(256, 256), g = c.getContext('2d')!, r = R(5); g.fillStyle = '#5a544e'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { const l = 0.85 + r() * 0.3; g.fillStyle = base; g.beginPath(); g.ellipse(x * 25.6 + 12.8 + (y % 2) * 12, y * 25.6 + 12.8, 11, 10, 0, 0, 7); g.fill(); g.fillStyle = `rgba(${l > 1 ? '255,255,255' : '0,0,0'},${Math.abs(l - 1) * 0.8})`; g.fill(); }
  return tex(c); }
function paintSkyBand(stops: [number, string][], o: {sun?: [number, number, string]; city?: string; dome?: boolean; stars?: boolean; seed?: number} = {}) {
  const c = cv(1024, 512), g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 512), r = R(o.seed ?? 3); stops.forEach(([a, b]) => gr.addColorStop(a, b)); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  if (o.stars) { g.fillStyle = 'rgba(255,255,240,.8)'; for (let i = 0; i < 80; i++) g.fillRect(r() * 1024, r() * 300, 2, 2); g.fillStyle = '#f4ecd0'; g.beginPath(); g.arc(780, 90, 34, 0, 7); g.fill(); }
  if (o.sun) { const [x, y, col] = o.sun, sg = g.createRadialGradient(x, y, 4, x, y, 160); sg.addColorStop(0, col); sg.addColorStop(0.25, col); sg.addColorStop(1, 'rgba(255,200,140,0)'); g.fillStyle = sg; g.fillRect(0, 0, 1024, 512); }
  if (o.city) { let x = 0; g.fillStyle = o.city; while (x < 1024) { const ww = 40 + r() * 80, hh = 60 + r() * 120; g.fillRect(x, 512 - hh, ww, hh); g.beginPath(); g.moveTo(x - 4, 512 - hh); g.lineTo(x + ww / 2, 512 - hh - 26); g.lineTo(x + ww + 4, 512 - hh); g.fill(); x += ww + 4; } }
  if (o.dome) { g.fillStyle = '#b8562f'; g.beginPath(); g.ellipse(520, 330, 120, 140, 0, Math.PI, 0); g.fill(); g.fillStyle = '#efe4cc'; g.fillRect(400, 330, 240, 80); for (let i = 0; i < 8; i++) { g.strokeStyle = '#efe4cc'; g.lineWidth = 5; g.beginPath(); g.moveTo(520 + (i - 3.5) * 30, 330); g.quadraticCurveTo(520 + (i - 3.5) * 22, 230, 520, 190); g.stroke(); } g.fillStyle = '#efe4cc'; g.fillRect(505, 160, 30, 34);
    g.fillStyle = '#d8c8a8'; g.fillRect(700, 210, 46, 200); g.fillStyle = '#b8562f'; g.fillRect(700, 200, 46, 14); }
  return tex(c);
}
export function signTex(lines: [string, number][], o: {w?: number; h?: number; bg?: string; fg?: string; border?: string; font?: string} = {}) {
  const w = o.w ?? 1024, h = o.h ?? 256, c = cv(w, h), g = c.getContext('2d')!; g.fillStyle = o.bg ?? '#f4ead6'; g.fillRect(0, 0, w, h);
  if (o.border !== 'none') { g.lineWidth = h * 0.06; g.strokeStyle = o.border ?? INK; g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth); }
  g.fillStyle = o.fg ?? INK; g.textAlign = 'center'; g.textBaseline = 'middle'; const tot = lines.reduce((a, l) => a + l[1], 0); let y = (h - tot * h) / 2;
  for (const [t, k] of lines) { let fs = k * h * 0.8; g.font = `900 ${fs}px ${o.font ?? FONT}`; while (g.measureText(t).width > w * 0.88) { fs -= 2; g.font = `900 ${fs}px ${o.font ?? FONT}`; } g.fillText(t, w / 2, y + k * h / 2); y += k * h; }
  return tex(c);
}
/** a 1911 front page: masthead, giant headline, a picture box (the portrait or the empty wall), columns */
export function paperTex(headline: string, sub: string, pic: 'mona' | 'pegs' = 'mona') {
  const c = cv(512, 680), g = c.getContext('2d')!; g.fillStyle = '#efe6cf'; g.fillRect(0, 0, 512, 680);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = `900 44px ${SERIF}`; g.fillText('LE PETIT PARISIEN', 256, 62); g.fillRect(24, 78, 464, 5);
  let fs = 74; g.font = `900 ${fs}px ${FONT}`; while (g.measureText(headline).width > 470) { fs -= 2; g.font = `900 ${fs}px ${FONT}`; } g.fillText(headline, 256, 160);
  g.font = `700 30px ${SERIF}`; g.fillText(sub, 256, 205);
  g.fillStyle = '#d8cdb4'; g.fillRect(140, 230, 232, 300); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(140, 230, 232, 300);
  if (pic === 'mona') { g.fillStyle = '#4a4430'; g.fillRect(160, 250, 192, 260); g.fillStyle = '#2a1c14'; g.beginPath(); g.ellipse(256, 330, 52, 56, 0, 0, 7); g.fill(); g.fillStyle = '#e0b878'; g.beginPath(); g.ellipse(256, 335, 34, 38, 0, 0, 7); g.fill(); g.fillStyle = '#2e2a1c'; g.beginPath(); g.moveTo(170, 510); g.quadraticCurveTo(256, 360, 342, 510); g.fill(); }
  else { g.fillStyle = '#7a2a2a'; g.fillRect(160, 250, 192, 260); g.fillStyle = '#1c1a22'; for (const [x, y] of [[200, 300], [312, 300], [200, 460], [312, 460]]) { g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); } }
  g.fillStyle = 'rgba(36,23,38,.55)'; for (let col = 0; col < 2; col++) for (let y = 240; y < 650; y += 14) g.fillRect(col ? 390 : 24, y, 98, 6);
  for (let y = 550; y < 650; y += 14) g.fillRect(140, y, 232, 6);
  return tex(c);
}

// ---------------- parts ----------------
type Part = [THREE.Material, THREE.BufferGeometry, V3, V3, V3?, boolean?];   // material, geometry, position, scale, rotation, castShadow(default true)
type Win = [number, number, number, number];   // [z centre, width, sill y, head y] on the right wall
type ShellO = {H: number; wall: THREE.Material; floor: THREE.Material; ceil: string; winR?: Win[]; sky?: [number, number, number, number]; door?: [number, number, number]; zf?: number; out?: THREE.Material};
const HW = 9.5, ZB = -3;
function shell(B: (c: string | THREE.Material, p: V3, s: V3, r?: V3, g?: THREE.BufferGeometry, cs?: boolean) => void, o: ShellO) {
  const zf = o.zf ?? 18, H = o.H, L = zf - ZB;
  B(o.floor, [0, -0.05, (ZB + zf) / 2], [HW * 2 + 1, 0.1, L]);
  // back wall (optional door hole [x centre, width, height])
  if (o.door) { const [dx, dw, dh] = o.door, l0 = dx - dw / 2 + HW, r0 = HW - (dx + dw / 2);
    B(o.wall, [-HW + l0 / 2, H / 2, ZB], [l0, H, 0.3]); B(o.wall, [HW - r0 / 2, H / 2, ZB], [r0, H, 0.3]); B(o.wall, [dx, (H + dh) / 2, ZB], [dw, H - dh, 0.3]); }
  else B(o.wall, [0, H / 2, ZB], [HW * 2, H, 0.3]);
  B(o.wall, [-HW, H / 2, (ZB + zf) / 2], [0.3, H, L]);
  // right wall with window holes
  const wins = [...(o.winR ?? [])].sort((a, b) => a[0] - b[0]); let z = ZB;
  for (const [zc, w, y0, y1] of wins) { const a = zc - w / 2, b = zc + w / 2; if (a > z) B(o.wall, [HW, H / 2, (z + a) / 2], [0.3, H, a - z]);
    B(o.wall, [HW, y0 / 2, zc], [0.3, y0, w]); B(o.wall, [HW, (H + y1) / 2, zc], [0.3, H - y1, w]);
    B('#3a2a24', [HW - 0.05, (y0 + y1) / 2, zc], [0.12, y1 - y0, 0.08]); B('#3a2a24', [HW - 0.05, y0 + (y1 - y0) * 0.6, zc], [0.12, 0.08, w]);   // mullion + transom: cast the window cross
    B('#e9dcc0', [HW - 0.1, y0 - 0.06, zc], [0.3, 0.1, w + 0.2]);
    if (o.out) B(o.out, [HW + 2.5, (y0 + y1) / 2, zc], [0.02, (y1 - y0) * 2.2, w * 2.6], [0, -Math.PI / 2, 0], PLANE, false);
    z = b; }
  if (z < zf) B(o.wall, [HW, H / 2, (z + zf) / 2], [0.3, H, zf - z]);
  // closed ceiling (optional skylight hole [x0, x1, z0, z1])
  const cy = H + 0.15;
  if (o.sky) { const [x0, x1, z0, z1] = o.sky;
    B(o.ceil, [(-HW + x0) / 2, cy, (ZB + zf) / 2], [x0 + HW, 0.3, L]); B(o.ceil, [(HW + x1) / 2, cy, (ZB + zf) / 2], [HW - x1, 0.3, L]);
    B(o.ceil, [(x0 + x1) / 2, cy, (ZB + z0) / 2], [x1 - x0, 0.3, z0 - ZB]); B(o.ceil, [(x0 + x1) / 2, cy, (z1 + zf) / 2], [x1 - x0, 0.3, zf - z1]);
    for (let x = x0; x <= x1 + 1e-3; x += (x1 - x0) / 4) B('#3a3036', [x, cy + 0.2, (z0 + z1) / 2], [0.1, 0.12, z1 - z0]);   // glazing bars: striped skylight shadows
    B(glow(1.25, 1.22, 1.15), [(x0 + x1) / 2, cy + 0.9, (z0 + z1) / 2], [x1 - x0, z1 - z0, 1], [-Math.PI / 2 + Math.PI, 0, 0], PLANE, false);
  } else B(o.ceil, [0, cy, (ZB + zf) / 2], [HW * 2 + 1, 0.3, L]);
  B('#e9d6a8', [0, H - 0.1, ZB + 0.2], [HW * 2, 0.2, 0.16]);   // crown moulding
}

/** framed painting (gold frame + canvas) on a wall: x, y, z, w, h, rotation y */
const frameMat = () => mc('#b8902e');
export const MonaLisa: React.FC<{p: V3; ry?: number; rx?: number; rz?: number; s?: number; wrap?: number}> = ({p, ry = 0, rx = 0, rz = 0, s = 1, wrap = 0}) => {
  const m = useMemo(() => ({canvas: lookToon({map: paintMona()}), wrapM: lookToon({color: '#d8d0c0'})}), []);
  return <group position={p} rotation={[rx, ry, rz]} scale={s}>
    <mesh geometry={BOX} material={frameMat()} scale={[0.86, 1.2, 0.08]} castShadow receiveShadow />
    <mesh geometry={BOX} material={mc('#7a5a1c')} position={[0, 0, 0.03]} scale={[0.78, 1.12, 0.04]} />
    <mesh geometry={PLANE} material={m.canvas} position={[0, 0, 0.052]} scale={[0.7, 1.04, 1]} />
    {wrap > 0 && <mesh geometry={BOX} material={m.wrapM} position={[0, 0, 0.01]} scale={[0.9 * wrap, 1.26, 0.14]} castShadow />}
  </group>;
};
export const GlassCase: React.FC<{p: V3; ry?: number; rx?: number; s?: number}> = ({p, ry = 0, rx = 0, s = 1}) => {
  const glass = useMemo(() => new THREE.MeshBasicMaterial({color: '#cfe4f0', transparent: true, opacity: 0.28, depthWrite: false}), []);
  return <group position={p} rotation={[rx, ry, 0]} rotation-order="YXZ" scale={s}>
    <mesh geometry={BOX} material={glass} scale={[1.02, 1.36, 0.2]} />
    {[[-0.51, 0], [0.51, 0]].map(([x], i) => <mesh key={i} geometry={BOX} material={mc('#4a3226')} position={[x, 0, 0]} scale={[0.04, 1.4, 0.22]} castShadow />)}
    {[-0.68, 0.68].map((y, i) => <mesh key={'h' + i} geometry={BOX} material={mc('#4a3226')} position={[0, y, 0]} scale={[1.06, 0.04, 0.22]} castShadow />)}
    <mesh geometry={PLANE} material={new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false})} position={[-0.2, 0.25, 0.11]} rotation={[0, 0, 0.6]} scale={[0.06, 0.9, 1]} />
  </group>;
};
export const Easel: React.FC<{p: V3; ry?: number; k?: number}> = ({p, ry = 0, k = 0}) => <group position={p} rotation={[0, ry, 0]}>
  {[-0.35, 0.35].map((x, i) => <mesh key={i} geometry={BOX} material={mc('#7a5a3c')} position={[x, 0.85, 0.05]} rotation={[0.08, 0, x * -0.2]} scale={[0.06, 1.8, 0.06]} castShadow />)}
  <mesh geometry={BOX} material={mc('#7a5a3c')} position={[0, 0.85, -0.35]} rotation={[-0.35, 0, 0]} scale={[0.06, 1.8, 0.06]} castShadow />
  <mesh geometry={BOX} material={mc('#7a5a3c')} position={[0, 0.72, 0.1]} scale={[0.9, 0.06, 0.12]} castShadow />
  <mesh geometry={BOX} material={mc('#f2ead8')} position={[0, 1.25, 0.12]} rotation={[0.08, 0, 0]} scale={[0.75, 0.95, 0.04]} castShadow />
  {k > 0 && <mesh geometry={BOX} material={mc('#a8a878')} position={[0, 1.35, 0.145]} rotation={[0.08, 0, 0]} scale={[0.5 * k, 0.5 * k, 0.01]} />}
</group>;
export const Trunk: React.FC<{p: V3; ry?: number; lid?: number; mona?: boolean}> = ({p, ry = 0, lid = 0, mona}) => <group position={p} rotation={[0, ry, 0]}>
  <mesh geometry={BOX} material={mc('#3e4a3a')} position={[0, 0.24, 0]} scale={[1.1, 0.48, 0.6]} castShadow receiveShadow />
  {[-0.4, 0.4].map((x, i) => <mesh key={i} geometry={BOX} material={mc('#b8902e')} position={[x, 0.24, 0]} scale={[0.06, 0.5, 0.62]} />)}
  <mesh geometry={BOX} material={mc('#b8902e')} position={[0, 0.36, 0.31]} scale={[0.12, 0.12, 0.02]} />
  <group position={[0, 0.48, -0.3]} rotation={[-lid * 1.9, 0, 0]}>
    <mesh geometry={BOX} material={mc('#34402f')} position={[0, 0.07, 0.3]} scale={[1.12, 0.14, 0.62]} castShadow />
    {[-0.4, 0.4].map((x, i) => <mesh key={i} geometry={BOX} material={mc('#b8902e')} position={[x, 0.07, 0.3]} scale={[0.06, 0.15, 0.63]} />)}
  </group>
  {mona && lid > 0.05 && <MonaLisa p={[0, 0.5, 0]} rx={-Math.PI / 2 + 0.25} s={0.62} />}
  {mona && lid > 0.05 && <mesh geometry={BOX} material={mc('#d8cdb4')} position={[0.32, 0.47, 0.05]} rotation={[0, 0.3, 0]} scale={[0.3, 0.05, 0.4]} />}
</group>;
export const Handcuffs: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => <group position={p} rotation={[0, ry, 0]} scale={s}>
  <mesh geometry={TOR} material={mc('#c8ccd8')} position={[-0.09, 0, 0]} scale={0.14} castShadow />
  <mesh geometry={TOR} material={mc('#c8ccd8')} position={[0.09, 0, 0]} scale={0.14} castShadow />
  <mesh geometry={BOX} material={mc('#9aa0b0')} position={[0, 0, 0]} scale={[0.08, 0.015, 0.015]} />
</group>;
/** a held / lying newspaper with a headline */
export const Paper: React.FC<{p: V3; ry?: number; rx?: number; s?: number; head: string; sub: string; pic?: 'mona' | 'pegs'}> = ({p, ry = 0, rx = 0, s = 1, head, sub, pic}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: paperTex(head, sub, pic), side: THREE.DoubleSide, color: new THREE.Color(0.9, 0.88, 0.85)}), [head, sub, pic]);
  return <mesh geometry={PLANE} material={m} position={p} rotation={[rx, ry, 0]} scale={[0.56 * s, 0.74 * s, 1]} />;
};

/** the room / exterior for one beat. k: live values (door 0..1 open, pegsBare 0/1, lamp 0..1, phone ring) */
export const Museum: React.FC<{kind: MRoom; f: number; lf: number; k?: Record<string, number>}> = ({kind, f, lf, k = {}}) => {
  const base = useMemo(() => {
    const P: Part[] = [], B = (c: string | THREE.Material, p: V3, s: V3, r?: V3, g: THREE.BufferGeometry = BOX, cs = true) => P.push([typeof c === 'string' ? mc(c) : c, g, p, s, r, cs]);
    const r = R(kind.length * 13);
    const parquet = paintParquet(); parquet.repeat.set(5, 5);
    const sign = (lines: [string, number][], p: V3, s: V3, o: Parameters<typeof signTex>[1] = {}, ry = 0) => B(lookToon({map: signTex(lines, o)}), p, s, [0, ry, 0]);
    const frame = (x: number, y: number, z: number, w: number, h: number, ry: number, seed: number) => {   // gold frame + painted canvas on a wall
      const dx = Math.sin(ry) * 0.06, dz = Math.cos(ry) * 0.06;
      B('#b8902e', [x, y, z], [w + 0.16, h + 0.16, 0.08], [0, ry, 0]);
      B(lookToon({map: paintCanvas(seed)}), [x + dx, y, z + dz], [w, h, 1], [0, ry, 0], PLANE, false);
    };
    const pend = (x: number, z: number, y = 3.6) => { B('#2a2430', [x, (y + 4.8) / 2, z], [0.03, 4.8 - y, 0.03], undefined, BOX, false); B('#2f3a30', [x, y + 0.1, z], [0.6, 0.3, 0.6], undefined, new THREE.ConeGeometry(0.5, 1, 20)); B(glow(2.0, 1.6, 1.0), [x, y - 0.02, z], [0.22, 0.22, 0.22], undefined, SPH, false); };
    if (kind === 'gallery') {
      const wallM = lookToon({color: '#743236'});
      shell(B, {H: 5.4, wall: wallM, floor: lookToon({map: parquet}), ceil: '#d9c8a4', sky: [-5, 5, -2.2, 4.5], door: [-6.8, 1.8, 3.0]});
      B('#4a3226', [0, 0.5, ZB + 0.17], [HW * 2, 1.0, 0.06]); B('#e9d6a8', [0, 1.02, ZB + 0.2], [HW * 2, 0.06, 0.1]);   // dado + rail
      B('#4a3226', [-HW + 0.17, 0.5, 5.5], [0.06, 1.0, 17]); B('#4a3226', [HW - 0.17, 0.5, 5.5], [0.06, 1.0, 17]);
      B('#e9d6a8', [-6.8, 3.15, ZB + 0.18], [2.2, 0.3, 0.2]); B('#e9d6a8', [-7.85, 1.5, ZB + 0.18], [0.22, 3.0, 0.2]); B('#e9d6a8', [-5.75, 1.5, ZB + 0.18], [0.22, 3.0, 0.2]);
      B(glow(0.32, 0.24, 0.2), [-6.8, 1.5, ZB - 1.2], [1.9, 3.0, 1], undefined, PLANE, false);   // dim next room through the door
      // salon hang: three rows across the back wall, the centre slot left for the portrait
      let s = 1; const cols = [-4.6, -2.6, 2.6, 4.6, 7.4];
      for (const x of cols) for (const [y, h] of [[1.75, 1.0], [3.0, 1.2], [4.35, 0.9]] as [number, number][]) { const w = 0.9 + r() * 0.8; frame(x, y, ZB + 0.18, Math.min(w, 1.7), h, 0, s++); }
      frame(-1.2, 3.25, ZB + 0.18, 0.9, 0.7, 0, 21); frame(1.2, 3.25, ZB + 0.18, 0.9, 0.7, 0, 22); frame(0, 4.35, ZB + 0.18, 2.6, 0.9, 0, 23);
      for (const z of [-0.5, 1.8, 4.2, 6.6]) for (const [y, h] of [[1.9, 1.3], [3.6, 1.4]] as [number, number][]) { frame(-HW + 0.18, y, z, 1.6, h, Math.PI / 2, s++); frame(HW - 0.18, y, z, 1.6, h, -Math.PI / 2, s++); }
      // plaque under the portrait + the four iron pegs (always there; the painting hangs on them)
      sign([['LÉONARD DE VINCI', 0.55], ['LA JOCONDE', 0.45]], [0, 1.02, ZB + 0.2], [0.7, 0.14, 0.02], {bg: '#e9d6a8', fg: INK, border: '#8a6a2a', font: SERIF});
      for (const [x, y] of [[-0.36, 1.32], [0.36, 1.32], [-0.36, 2.58], [0.36, 2.58]] as [number, number][]) B('#1c1a22', [x, y, ZB + 0.27], [0.07, 0.24, 0.07], [Math.PI / 2, 0, 0], CYL);
      // velvet benches, brass stanchions
      for (const x of [-4.2, 4.2]) { B('#8a2a36', [x, 0.32, 4.6], [1.8, 0.28, 0.7]); B('#4a3226', [x, 0.1, 4.6], [1.7, 0.2, 0.6]); }
      pend(-2.6, 2.0, 4.0); pend(2.6, 2.0, 4.0);
    }
    if (kind === 'stair') {
      const stone = paintStone('#8e8a96', 4); stone.repeat.set(6, 2);
      shell(B, {H: 5.0, wall: lookToon({map: stone}), floor: lookToon({map: (() => { const t = paintStone('#6a6672', 8, 4); t.repeat.set(6, 6); return t; })()}), ceil: '#5a5664', winR: [[2.2, 1.8, 1.6, 4.0]], out: glow(1.4, 1.25, 1.05)});
      for (let i = 0; i < 12; i++) B('#7a7684', [-1.2 - i * 0.55, 0.12 + i * 0.24, -1.6], [0.6, 0.24 + i * 0.48, 2.6], undefined, BOX);   // steps up the back wall to the left
      for (let i = 0; i < 12; i += 1) B('#3a2a24', [-1.2 - i * 0.55, 1.15 + i * 0.24, -0.3], [0.05, 1.0, 0.05], undefined, BOX);   // balusters
      B('#3a2a24', [-4.2, 2.6, -0.3], [6.8, 0.07, 0.07], [0, 0, 0.41]);
      B('#4a3226', [0.95, 0.45, -0.25], [1.4, 0.9, 0.55]); B('#2a2a34', [6.6, 0.6, 0.6], [0.6, 1.2, 0.6], undefined, CYL);   // crate, bucket
      B('#3a3440', [7.5, 2.5, -2.8], [0.12, 5, 0.12]); B('#3a3440', [8.6, 2.5, -2.8], [0.12, 5, 0.12]);   // pipes
      B('#2a2430', [0, 4.6, 2.5], [0.02, 0.8, 0.02], undefined, BOX, false); B(glow(1.6, 1.3, 0.8), [0, 4.15, 2.5], [0.16, 0.16, 0.16], undefined, SPH, false);
    }
    if (kind === 'corridor') {
      shell(B, {H: 4.2, wall: lookToon({color: '#cdbf98'}), floor: lookToon({map: (() => { const t = paintStone('#7a6e62', 6, 4); t.repeat.set(6, 6); return t; })()}), ceil: '#8a8270', door: [0, 1.4, 2.4], winR: [[6.0, 1.2, 2.6, 3.8]], out: glow(1.3, 1.2, 1.0)});
      B('#3f5a4a', [0, 0.6, ZB + 0.17], [HW * 2, 1.2, 0.06]); B('#3f5a4a', [-HW + 0.17, 0.6, 5.5], [0.06, 1.2, 17]);
      B(glow(1.45, 1.35, 1.15), [0, 1.2, ZB - 0.9], [1.4, 2.4, 1], undefined, PLANE, false);   // daylight courtyard beyond the door
      B('#4a3226', [-0.78, 1.25, ZB + 0.18], [0.16, 2.5, 0.2]); B('#4a3226', [0.78, 1.25, ZB + 0.18], [0.16, 2.5, 0.2]); B('#4a3226', [0, 2.5, ZB + 0.18], [1.72, 0.16, 0.2]);
      for (const y of [3.3, 3.6]) B('#6a6a78', [0, y, ZB + 0.4], [HW * 2, 0.16, 0.16], [0, 0, Math.PI / 2], CYL);
      B('#6a6a78', [-3, 1.8, ZB + 0.4], [0.14, 3.6, 0.14], undefined, CYL); B('#b8902e', [-3, 1.3, ZB + 0.55], [0.3, 0.06, 0.3], [Math.PI / 2, 0, 0], CYL);
      sign([['SORTIE', 1]], [0, 3.0, ZB + 0.2], [1.1, 0.3, 0.03], {bg: '#1f3a2e', fg: '#f2e3c0', border: '#e9b64a'});
      B('#2a2430', [1.4, 2.9, ZB + 0.3], [0.2, 0.2, 0.2], undefined, BOX); B(glow(2.0, 1.6, 1.0), [1.4, 2.75, ZB + 0.38], [0.18, 0.18, 0.18], undefined, SPH, false);
      B('#4a3226', [-6, 0.45, 0], [1.2, 0.9, 0.8]); B('#7a7684', [-7.2, 0.5, 0.2], [0.5, 1.0, 0.5], undefined, CYL);   // crate, bucket
    }
    if (kind === 'flat') {
      const wp = drawWallpaper(); wp.repeat.set(5, 1);
      const wood = drawWood('#5e4636', {planks: 6, seed: 5}); wood.repeat.set(5, 5);
      shell(B, {H: 3.8, wall: lookToon({map: wp, color: '#c8b8a8'}), floor: lookToon({map: wood}), ceil: '#8a7a6a', winR: [[1.0, 1.6, 1.0, 3.0]], out: new THREE.MeshBasicMaterial({map: paintSkyBand([[0, '#0e1430'], [0.6, '#25305a'], [1, '#3a3a6a']], {stars: true, city: '#141a30', seed: 4})})});
      B('#5e4636', [0, 0.76, 2.4], [1.9, 0.08, 1.1]); for (const [x, z] of [[-0.85, 1.95], [0.85, 1.95], [-0.85, 2.85], [0.85, 2.85]]) B('#4a3226', [x, 0.37, z], [0.08, 0.74, 0.08]);
      B('#b2391f', [0, 0.7, 2.4], [2.0, 0.02, 1.2]); for (const s of [-1, 1]) { B('#b2391f', [0, 0.58, 2.4 + s * 0.6], [2.0, 0.26, 0.02]); B('#b2391f', [s * 1.0, 0.58, 2.4], [0.02, 0.26, 1.2]); }   // red cloth, short drop
      B('#f2e3c0', [0, 0.705, 2.4], [1.4, 0.01, 0.06]); // cloth stripe
      B('#4a3226', [-6.5, 0.5, -1.6], [3.0, 1.0, 1.6]); B('#e8e0d0', [-6.5, 1.05, -1.6], [2.9, 0.2, 1.5]); B('#7a2a2e', [-6.5, 1.2, -1.0], [2.9, 0.12, 0.4]);   // bed
      B('#4a3226', [6.5, 1.0, -2.3], [1.6, 2.0, 0.7]); B('#e9d6a8', [6.5, 1.5, -1.94], [0.08, 0.08, 0.02]);   // wardrobe
      frame(-2.5, 2.3, ZB + 0.18, 0.7, 0.5, 0, 31); frame(3.2, 2.2, ZB + 0.18, 0.5, 0.7, 0, 33);
      B('#4a3226', [1.6, 0.25, 2.4], [0.5, 0.05, 0.5]); B('#4a3226', [1.6, 0.48, 2.4], [0.5, 0.06, 0.5]); B('#4a3226', [1.83, 0.95, 2.4], [0.06, 0.9, 0.5]); for (const [x, z] of [[1.4, 2.2], [1.8, 2.2], [1.4, 2.6], [1.8, 2.6]]) B('#4a3226', [x, 0.24, z], [0.05, 0.48, 0.05]);   // chair (detective)
      B('#b8902e', [-0.55, 0.86, 2.2], [0.18, 0.12, 0.18], undefined, CYL); B(glow(2.2, 1.7, 0.9), [-0.55, 1.02, 2.2], [0.12, 0.2, 0.12], undefined, SPH, false);   // oil lamp
      B(new THREE.MeshBasicMaterial({color: '#ffd9a0', transparent: true, opacity: 0.35, depthWrite: false}), [-0.55, 1.05, 2.2], [0.24, 0.34, 0.24], undefined, SPH, false);
    }
    if (kind === 'shop') {
      const wood = drawWood('#5e4636', {planks: 6, seed: 7}); wood.repeat.set(5, 5);
      shell(B, {H: 4.2, wall: lookToon({color: '#2f6f73'}), floor: lookToon({map: wood}), ceil: '#c8b898', winR: [[1.5, 2.4, 0.9, 3.4]], out: new THREE.MeshBasicMaterial({map: paintSkyBand([[0, '#6f9ad8'], [0.6, '#f0c890'], [1, '#e8a870']], {dome: true, city: '#c89a78', seed: 6})})});
      sign([['ANTICHITÀ GERI', 0.62], ['FIRENZE', 0.38]], [0, 3.55, ZB + 0.2], [3.6, 0.8, 0.04], {bg: '#1f3a2e', fg: '#e9b64a', border: '#e9b64a', font: SERIF});
      for (const x of [-7, -5.2, 5.2, 7]) for (const [y, h] of [[1.6, 0.9], [2.8, 0.8]] as [number, number][]) frame(x, y, ZB + 0.18, 1.1, h, 0, Math.round(x * 3 + y * 5 + 40));
      for (const z of [0.5, 3]) frame(-HW + 0.18, 2.2, z, 1.4, 1.0, Math.PI / 2, Math.round(z * 7 + 50));
      B('#4a3226', [0, 0.5, 0.9], [4.2, 1.0, 0.9]); B('#6e4f3c', [0, 1.03, 0.9], [4.4, 0.08, 1.0]);   // counter
      B('#3a2a24', [-3.0, 1.1, -2.5], [2.2, 2.2, 0.6]); for (let i = 0; i < 3; i++) B('#6e4f3c', [-3.0, 0.5 + i * 0.7, -2.18], [2.2, 0.06, 0.1]);   // cabinet
      for (let i = 0; i < 5; i++) B(['#b8902e', '#c8c0a8', '#7a2a2e', '#2f6f73', '#e9d6a8'][i], [-3.6 + i * 0.3, 0.75, -2.25], [0.2, 0.35, 0.2], undefined, i % 2 ? CYL : BOX);   // vases
      pend(-1.5, 1.2, 3.0); pend(1.5, 1.2, 3.0);
    }
    if (kind === 'station') {
      shell(B, {H: 4.0, wall: lookToon({color: '#5a6a58'}), floor: lookToon({map: (() => { const t = paintStone('#6a5e56', 9, 4); t.repeat.set(6, 6); return t; })()}), ceil: '#4a4a44', winR: [[4.5, 1.4, 1.8, 3.4]], out: glow(0.35, 0.42, 0.7)});
      B('#c8b898', [0, 0.6, ZB + 0.17], [HW * 2, 1.2, 0.06]);
      sign([['PRÉFECTURE DE POLICE', 1]], [0, 3.35, ZB + 0.2], [4.6, 0.5, 0.04], {bg: '#1f2a44', fg: '#f2e3c0', border: '#e9b64a', font: SERIF});
      sign([['RECHERCHÉE', 0.3], ['LA JOCONDE', 0.3], ['RÉCOMPENSE 25 000 F', 0.22]], [-3.6, 2.2, ZB + 0.2], [1.0, 1.3, 0.02], {w: 512, h: 640, bg: '#efe6cf', border: INK});
      sign([['AVIS', 0.4], ['VOL AU LOUVRE', 0.3]], [3.6, 2.2, ZB + 0.2], [1.0, 1.0, 0.02], {w: 512, h: 512, bg: '#e8d0a0', border: INK});
      B('#4a3226', [0, 0.4, 1.6], [2.6, 0.8, 1.0]); B('#5e4636', [0, 0.82, 1.6], [2.8, 0.06, 1.1]);
      B('#f4ead6', [0.4, 0.86, 1.5], [0.4, 0.01, 0.3]);
      pend(0, 1.6, 2.6);
    }
    if (kind === 'louvre') {
      const cob = paintCobbles(); cob.repeat.set(14, 10);
      B(lookToon({map: cob}), [0, -0.05, 6], [70, 0.1, 40]);
      const st = paintStone('#d8c6a0', 2, 8); st.repeat.set(10, 3);
      const fac = lookToon({map: st});
      B(fac, [0, 4.5, -3.4], [44, 9, 0.8]);
      B('#5a6478', [0, 10.2, -4.4], [44, 3.2, 2.4], [0.5, 0, 0]);   // mansard slate roof
      for (const x of [-14, -7, 7, 14]) { B('#5a6478', [x, 11.4, -4.2], [1.4, 1.6, 1.2]); B('#2a2838', [x, 11.3, -3.55], [0.8, 1.0, 0.05]); }   // dormers
      for (const x of [-18, -12, -6, 6, 12, 18]) { B('#3a3a4a', [x, 5.2, -2.98], [2.0, 3.4, 0.05]); B(glow(1.2, 0.85, 0.5), [x, 5.2, -2.97], [1.6, 3.0, 1], undefined, PLANE, false); B('#e9dcc0', [x, 7.1, -2.9], [2.6, 0.4, 0.3]); B('#e9dcc0', [x, 3.4, -2.9], [2.4, 0.2, 0.3]); B('#e9dcc0', [x - 1.1, 5.2, -2.9], [0.2, 3.6, 0.3]); B('#e9dcc0', [x + 1.1, 5.2, -2.9], [0.2, 3.6, 0.3]); B('#3a3a4a', [x, 5.2, -2.95], [0.08, 3.4, 0.06]); B('#3a3a4a', [x, 5.6, -2.95], [2.0, 0.08, 0.06]); }
      for (const x of [-21, -9, -3, 3, 9, 21]) B('#e9dcc0', [x, 4.2, -2.7], [0.8, 8.4, 0.6]);   // pilasters
      B('#e9dcc0', [0, 8.6, -2.8], [44, 0.5, 0.6]); B('#e9dcc0', [0, 0.3, -2.8], [44, 0.6, 0.5]);
      // staff door (the workers walk in here) + plaques
      B('#1c1416', [0, 1.4, -2.98], [1.8, 2.8, 0.05]); B(glow(0.45, 0.34, 0.24), [0, 1.35, -2.96], [1.5, 2.6, 1], undefined, PLANE, false);
      B('#4a3226', [-1.0, 1.5, -2.85], [0.22, 3.0, 0.3]); B('#4a3226', [1.0, 1.5, -2.85], [0.22, 3.0, 0.3]); B('#4a3226', [0, 3.05, -2.85], [2.2, 0.3, 0.3]);
      sign([['MUSÉE DU LOUVRE', 1]], [0, 7.9, -2.45], [9, 0.9, 0.05], {bg: '#1f2a44', fg: '#e9b64a', border: '#e9b64a', font: SERIF});
      sign([['ENTRÉE DU PERSONNEL', 1]], [0, 3.55, -2.65], [2.6, 0.34, 0.03], {bg: '#e9d6a8', fg: INK, border: INK});
      sign([['MUSÉE FERMÉ', 0.55], ['LE LUNDI', 0.45]], [2.2, 1.7, -2.6], [1.1, 0.7, 0.03], {w: 512, h: 320, bg: '#c8302a', fg: '#fbf3e0', border: '#fbf3e0'});
      // clock at 7:00
      const ck = cv(256, 256), g = ck.getContext('2d')!; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fillStyle = '#fbf3e0'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.font = `900 30px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { const a = i / 12 * Math.PI * 2; g.fillText(t, 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); });
      g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(7 / 12 * Math.PI * 2) * 55, 128 - Math.cos(7 / 12 * Math.PI * 2) * 55); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 48); g.stroke();
      B(new THREE.MeshBasicMaterial({map: tex(ck), transparent: true}), [-2.6, 3.6, -2.6], [1.1, 1.1, 1], undefined, new THREE.CircleGeometry(0.5, 40), false);
      for (const x of [-6, 6]) { B('#26242c', [x, 1.8, 1.2], [0.12, 3.6, 0.12], undefined, CYL); B(glow(2.0, 1.6, 1.0), [x, 3.7, 1.2], [0.3, 0.4, 0.3], undefined, SPH, false); B('#26242c', [x, 3.95, 1.2], [0.4, 0.12, 0.4]); }
      B('#3f7a3a', [-9.5, 1.0, 0.6], [1.4, 2.0, 1.4], undefined, SPH); B('#3f7a3a', [9.5, 1.0, 0.6], [1.4, 2.0, 1.4], undefined, SPH);
      B(new THREE.MeshBasicMaterial({map: paintSkyBand([[0, '#4a4a9a'], [0.45, '#b07aa8'], [0.75, '#f4a070'], [1, '#ffd49a']], {sun: [860, 420, '#fff2c8'], city: '#7a6a8a', seed: 8}), fog: false}), [0, 12, -40], [140, 40, 1], undefined, PLANE, false);
    }
    if (kind === 'dock') {
      const cob = paintStone('#5a5660', 11, 4); cob.repeat.set(12, 6);
      B(lookToon({map: cob}), [0, -0.05, 6], [60, 0.1, 22]);
      B(new THREE.MeshBasicMaterial({color: '#0e1a36'}), [0, -0.9, -12], [120, 0.1, 30], undefined, BOX, false);   // harbour water
      B('#3a3644', [0, -0.5, -4.8], [60, 1.0, 0.4]);   // quay edge
      // liner: black hull, white decks, lit portholes, red funnels
      B(new THREE.MeshBasicMaterial({color: '#0d0c14'}), [2, 3.0, -11], [40, 7.0, 7]); B('#8a2a2e', [2, -0.2, -11], [40.2, 1.0, 7.1]);
      B('#b8b0a4', [2, 8.2, -11.5], [34, 3.4, 5.5]); B('#b8b0a4', [2, 10.6, -12], [24, 1.6, 4.5]);
      for (let i = 0; i < 26; i++) B(glow(2.0, 1.6, 0.9), [-15 + i * 1.4, 4.6, -7.45], [0.32, 0.32, 0.32], [Math.PI / 2, 0, 0], new THREE.CircleGeometry(0.5, 16), false);
      for (let i = 0; i < 22; i++) B(glow(1.8, 1.4, 0.8), [-13 + i * 1.4, 8.2, -8.7], [0.5, 0.6, 1], undefined, PLANE, false);
      for (const x of [-5, 3, 11]) { B('#c8302a', [x, 14, -12], [2.4, 5.5, 2.4], undefined, CYL); B('#1c1a22', [x, 16.4, -12], [2.45, 1.0, 2.45], undefined, CYL); }
      B(lookToon({map: signTex([['S.S. LA SAVOIE', 1]], {bg: '#1c1a22', fg: '#efe8da', border: 'none', font: SERIF})}), [-12, 5.8, -7.45], [5, 0.7, 1], undefined, PLANE);
      B('#6e4f3c', [-2, 2.0, -5.8], [1.4, 0.12, 5.0], [0.85, 0, 0]); B('#3a2a24', [-2.7, 2.6, -5.8], [0.06, 1.0, 5.0], [0.85, 0, 0]); B('#3a2a24', [-1.3, 2.6, -5.8], [0.06, 1.0, 5.0], [0.85, 0, 0]);   // gangway
      for (const x of [-9, 6]) { B('#26242c', [x, 2.0, -2.5], [0.14, 4.0, 0.14], undefined, CYL); B(glow(2.2, 1.7, 1.0), [x, 4.1, -2.5], [0.35, 0.45, 0.35], undefined, SPH, false); }
      for (const [x, z] of [[5, -2.5], [6.2, -2.0], [-12, -1.5]]) B('#7a5a3c', [x, 0.5, z], [1.0, 1.0, 1.0]);
      B('#3a3644', [8, 0.3, -4.2], [0.5, 0.6, 0.5], undefined, CYL);   // bollard
      B(new THREE.MeshBasicMaterial({map: paintSkyBand([[0, '#080c22'], [0.7, '#1c2450'], [1, '#2c3266']], {stars: true, seed: 9}), fog: false}), [0, 14, -45], [160, 50, 1], undefined, PLANE, false);
    }
    return P;
  }, [kind]);
  // live props: corridor door, phone, the empty-wall ghost patch
  const ghost = useMemo(() => lookToon({color: '#7c3538'}), []);
  return <group>
    {base.map(([m, g, p, s, r, cs], i) => <mesh key={i} geometry={g} material={m} position={p} scale={s} rotation={r ?? [0, 0, 0]} castShadow={cs !== false} receiveShadow />)}
    {kind === 'gallery' && (k.bare ?? 0) > 0 && <mesh geometry={PLANE} material={ghost} position={[0, 1.95, ZB + 0.16]} scale={[0.82, 1.18, 1]} />}
    {kind === 'corridor' && <group position={[-0.7, 0, ZB + 0.16]} rotation={[0, (k.door ?? 0) * 1.6, 0]}>
      <mesh geometry={BOX} material={mc('#6e4a34')} position={[0.7, 1.2, 0]} scale={[1.4, 2.4, 0.08]} castShadow receiveShadow />
      {[0.6, 1.7].map((y, i) => <mesh key={i} geometry={BOX} material={mc('#5a3a28')} position={[0.7, y, 0.05]} scale={[1.1, 0.8, 0.02]} />)}
      <mesh geometry={SPH} material={mc('#d8b040')} position={[1.25, 1.05, 0.1]} scale={0.1} />
      <mesh geometry={BOX} material={mc('#d8b040')} position={[1.25, 0.9, 0.06]} scale={[0.08, 0.16, 0.02]} />
    </group>}
    {kind === 'shop' && <group position={[1.4, 1.07, 0.8]} rotation={[0, -0.4, Math.sin(lf * 1.9) * 0.08 * (k.ring ?? 0)]}>
      <mesh geometry={CYL} material={mc('#1c1a22')} position={[0, 0.02, 0]} scale={[0.22, 0.04, 0.22]} castShadow />
      <mesh geometry={CYL} material={mc('#1c1a22')} position={[0, 0.25, 0]} scale={[0.05, 0.5, 0.05]} castShadow />
      <mesh geometry={CYL} material={mc('#b8902e')} position={[0, 0.52, 0.02]} scale={[0.14, 0.08, 0.14]} rotation={[0.5, 0, 0]} />
      <mesh geometry={CYL} material={mc('#1c1a22')} position={[0.12, 0.35 + (k.lift ?? 0) * 0.5, 0]} scale={[0.05, 0.18, 0.05]} />
    </group>}
  </group>;
};
