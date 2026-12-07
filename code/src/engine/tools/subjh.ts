// ENGINE v3 tool: subject height in frame (user directive: 45-65 % of frame height) + camera-below-ceiling check, per take key.
//   npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/tools/subjh.ts [step=3]
// height = (head top NDC y - max(feet NDC y, -1)) / 2 for every character subject of the current key (props skipped).
import * as THREE from 'three';
import {TOTAL} from '../core/clock';
import {stage, velocities} from '../core/staging';
import {camAt, applyCam, oldF, charPts, ASPECT, setupAt, findPerson} from '../camera/camera';
const CEIL: Record<string, number> = {gallery: 5.4, stair: 5.0, corridor: 4.2, flat: 3.8, shop: 4.2, station: 4.0};
const step = +(process.argv[2] ?? 3), cam = new THREE.PerspectiveCamera(40, ASPECT, 0.05, 80);
const per = new Map<string, number[]>(), bad: string[] = [];
for (let fr = 0; fr < TOTAL; fr += step) {
  const rt = fr / 30, f = oldF(rt), st = stage(f) as any, vel = velocities(f, st), c = camAt(rt); applyCam(cam, c);
  const {s, moving} = setupAt(rt) as any; if (moving) continue;
  const H = CEIL[st.room]; if (H && c.p.y > H - 0.15) bad.push(`f${fr} ${c.key} camera y=${c.p.y.toFixed(2)} above ${st.room} ceiling ${H}`);
  for (const sub of s.sub) { if (sub.includes(':')) continue; const i = findPerson(st, sub); if (i < 0) continue;
    const q = charPts(st.people[i], f, c.p, vel[i]), t = q.top.clone().project(cam), b = q.feet.clone().project(cam);
    const h = (Math.min(1, t.y) - Math.max(-1, b.y)) / 2 * 100; const k = `${c.key} ${sub}`; if (!per.has(k)) per.set(k, []); per.get(k)!.push(h); }
}
let n = 0, ok = 0;
for (const [k, l] of per) { l.sort((a, b) => a - b); const md = l[l.length >> 1]; n++; if (md >= 45 && md <= 65) ok++;
  console.log(`${(md >= 45 && md <= 65) ? 'ok  ' : 'OUT '} ${k.padEnd(28)} median ${md.toFixed(0)}%  range ${l[0].toFixed(0)}-${l[l.length - 1].toFixed(0)}%`); }
console.log(`\nSUBJECT HEIGHT: ${ok}/${n} subject keys with median in 45-65 %`); bad.slice(0, 20).forEach((b) => console.log('CEIL ' + b)); console.log(`ceiling hits: ${bad.length}`);
