// MONA LISA staging, one case per beat (local frames; W(shot, word) = local frame of a narration word).
// Rooms come from the museum kit (engine/kits/museum): back wall z=-3, the portrait hangs on four pegs at (0, 1.95, -2.8).
import {TOTAL, shotAt, W, cl, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {Things, CarP, MeterP} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {MRoom} from '../../engine/kits/museum/museum';
export {TOTAL, shotAt};
type Who = PersonP['who'];
export type MonaP = {p: V3; ry?: number; rx?: number; rz?: number; s?: number; wrap?: number};
export type PaperP = {p: V3; ry?: number; rx?: number; s?: number; head: string; sub: string; pic?: 'mona' | 'pegs'};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  room: MRoom; k: Record<string, number>; lf: number; mona?: MonaP; glass?: {p: V3; ry?: number; rx?: number}; trunk?: {p: V3; ry?: number; lid: number; mona: boolean};
  easel?: {p: V3; ry?: number; k?: number}; papers: PaperP[]; cuffs?: {p: V3; ry?: number}; card?: {p: V3; k: number}; pad?: {p: V3}};
const ramp = (lf: number, a: number, n: number) => cl((lf - a) / n);
const lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
export const WALL: V3 = [0, 1.95, -2.86];   // the portrait on its pegs
/** walker on a path of [frame, x, z] keys: position + whether still moving */
const walk = (keys: Key[], lf: number): {p: V3; moving: boolean} => { const [x, z] = pathAt(keys, lf); return {p: [x, 0, z], moving: lf > keys[0][0] && lf < keys[keys.length - 1][0]}; };
/** the portrait held in front of the chest (scale 0.91 man) / carried at the side */
const held = (p: V3, dx = 0.0, y = 0.98, dz = 0.32): V3 => [p[0] + dx, y, p[2] + dz];

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], th: Things = {}, k: Record<string, number> = {}, papers: PaperP[] = [];
  let room: MRoom = 'gallery', mona: MonaP | undefined = {p: WALL}, glass: Stage['glass'], trunk: Stage['trunk'], easel: Stage['easel'], cuffs: Stage['cuffs'], card: Stage['card'], pad: Stage['pad'];
  const w = (word: string) => W(s.name, word);
  const person = (who: Who, p: V3, list: [number, PersonP['act'], PersonP['expr']?][], o: Partial<PersonP> = {}) => P.push({who, p, ...seq(lf, list as any), ...o});
  switch (s.name) {
    case 'hook': {
      const th0 = w('Then') - 3;   // whip hides the jump to the flash-forward
      if (lf < th0) {
        person('woman', [-2.3, 0, 1.4], [[0, 'idle', 'happy']], {gaze: [-2.6, 1.8, -2.8]});
        person('grandma', [-3.3, 0, 2.2], [[0, 'idle', 'neutral'], [w('painting'), 'point', 'happy']], {gaze: [-4.6, 1.8, -2.8], pointUp: true});
        person('youngman', [2.6, 0, 1.6], [[0, 'idle', 'neutral'], [w('famous'), 'cross', 'smug']], {gaze: [2.6, 1.8, -2.8]});
        person('kid', [3.5, 0, 2.4], [[0, 'idle', 'surprised']], {gaze: [4.6, 1.5, -2.8]});
      } else {
        k.bare = 1;
        const wk = walk([[th0, 1.6, 2.2], [th0 + 58, -6.6, -1.9]], lf);
        person('peruggia', wk.p, wk.moving ? [[0, 'walk', 'smug']] : [[0, 'idle', 'smirk']]);
        mona = {p: [wk.p[0] + 0.42, 0.85, wk.p[2] + 0.22], ry: -1.1, rz: 0.1, s: 0.8, wrap: 0};
      }
      break; }
    case 'dawn': {
      room = 'louvre';
      // the guard by the staff door, nose in his paper (never looks)
      person('cop', [2.1, 0, -1.4], [[0, 'idle', 'tired'], [w('Nobody'), 'idle', 'neutral']], {gaze: [2.1, 1.2, -0.2]});
      papers.push({p: [2.1, 1.12, -1.05], ry: 0, rx: -0.15, s: 0.85, head: 'LUNDI', sub: '21 AOÛT 1911'});
      const door: V3 = [0, 0, -2.55];
      const per = walk([[0, 7.5, 9.0], [w('Vincenzo'), 3.2, 5.2], [w('twice') + 18, 0.0, -2.2]], lf);
      const crew: [Who, Key[]][] = [
        ['worker', [[0, -3.5, 3.6], [w('closed') + 20, 0.0, -2.2]]],
        ['worker2', [[0, -8.5, 7.0], [w('Vincenzo') + 10, -1.0, 1.0], [w('Vincenzo') + 50, 0.0, -2.2]]],
        ['worker', [[0, -7.5, 2.0], [w('twice') + 10, -0.3, -2.2]]],
      ];
      person('peruggia', per.p, per.moving ? [[0, 'walk', 'neutral'], [w('smock'), 'walk', 'smirk']] : [[0, 'idle', 'smirk']]);
      crew.forEach(([who, ks], i) => { const q = walk(ks, lf); if (q.p[2] > door[2] + 0.4) person(who, q.p, q.moving ? [[0, 'walk', 'tired']] : [[0, 'idle', 'tired']], {seed: i * 2.1}); });
      mona = undefined;
      break; }
    case 'salon': {
      const lift = w('lifts');
      const wk = walk([[0, 3.6, 3.0], [lift - 4, 0.75, -1.55]], lf);
      person('peruggia', wk.p, wk.moving ? [[0, 'walk', 'neutral']] : [[0, 'idle', 'neutral'], [lift, 'present', 'smirk'], [w('pegs'), 'present', 'smug']], {gaze: wk.moving ? undefined : [0, 1.9, -2.8]});
      const u = sm((lf - lift) / 14);
      mona = {p: lerp(WALL, held(wk.p, 0.55, 0.98, 0.22), u), ry: -0.35 * u, s: 1 - 0.15 * u};
      k.bare = u > 0.5 ? 1 : 0;
      break; }
    case 'stair': {
      room = 'stair';
      const st = w('strips'), pp: V3 = [1.9, 0, 1.0];
      person('peruggia', pp, [[0, 'idle', 'worried'], [st - 4, 'pull', 'angry'], [st + 18, 'present', 'neutral'], [w('helped'), 'present', 'proud'], [w('build'), 'present', 'smug']], {gaze: lf < w('He') ? [0.9, 0.8, 0.4] : 'cam'});
      const off = sm((lf - st) / 16), up = sm((lf - st - 18) / 12);
      const ground: V3 = [0.95, 0.66, 0.3];
      mona = {p: lerp(ground, held(pp, -0.55, 0.98, 0.22), up), rx: -0.35 * (1 - up), ry: 0.5 - 0.15 * up, s: 0.95 - 0.1 * up};
      glass = {p: lerp([0.95, 0.66, 0.33], [-0.2, 0.66, 0.9], off), ry: 0.5 + 0.4 * off, rx: -0.35};
      break; }
    case 'door': {
      room = 'corridor';
      const un = w('unlocks');
      k.door = sm((lf - un - 10) / 14);
      const out = walk([[w('him') - 2, 0.0, -1.35], [w('him') + 30, 0.0, -3.6]], lf);
      const pp: V3 = lf < w('him') - 2 ? [0.0, 0, -1.35] : out.p;
      person('peruggia', pp, lf < w('him') - 2 ? [[0, 'idle', 'neutral'], [w('locked') - 6, 'pull', 'worried'], [w('So'), 'idle', 'worried'], [un, 'idle', 'surprised'], [un + 14, 'idle', 'happy']] : [[0, 'walk', 'happy']],
        {gaze: lf > w('passing') && lf < w('him') ? [1.4, 1.4, 0.2] : undefined});
      const pl = walk([[0, 8.5, 3.6], [un - 8, 1.15, -2.25]], lf);
      person('man', pl.p, pl.moving ? [[0, 'walk', 'neutral']] : [[0, 'push', 'happy'], [un + 12, 'idle', 'happy'], [w('him'), 'wave', 'happy']], {gaze: pl.moving ? undefined : [0.2, 1.4, -2.7]});
      mona = {p: [pp[0] + 0.4, 0.8, pp[2] + 0.05], ry: -0.6, s: 0.42, wrap: 1};
      if (pp[2] < -2.9) { P.splice(0, 1); mona = undefined; }
      break; }
    case 'discover': {
      k.bare = 1; easel = {p: [1.9, 0, 0.5], ry: -0.15, k: 0};
      const ar = w('arrives');
      const wk = walk([[0, 7.5, 5.5], [ar + 10, 1.2, 1.6]], lf);
      person('painter', wk.p, wk.moving ? [[0, 'walk', 'happy']] : [[0, 'idle', 'happy'], [w('copy'), 'point', 'happy'], [w('finds'), 'idle', 'shock'], [w('bare'), 'shrug', 'shock']], {gaze: wk.moving ? undefined : [0, 1.95, -2.8], pointUp: true});
      mona = undefined;
      break; }
    case 'police': {
      k.bare = 1; mona = undefined; easel = {p: [1.9, 0, 0.5], ry: -0.15};
      person('painter', [1.2, 0, 1.6], [[0, 'shrug', 'shock']], {gaze: [0, 1.95, -2.8]});
      // eight officers flood in from the right in parallel lanes (no crossing)
      const C: [number, number][] = [[-1.8, -3.0], [-0.9, -1.5], [0.0, -3.6], [0.9, -2.2], [2.4, -0.8], [3.2, 2.6], [4.0, -1.4], [-2.4, 3.8]];
      C.forEach(([z, x1], i) => { const d = i * 2, q = walk([[d, 9.0 + (i % 3) * 0.6, z], [d + 32, x1, z]], lf);
        person(i % 4 === 3 ? 'magee' : 'cop', q.p, q.moving ? [[0, 'walk', 'angry']] : [[0, i % 2 ? 'point' : 'idle', 'angry']], {seed: i * 1.7, pointUp: i % 3 === 0, gaze: q.moving ? undefined : [0, 1.9, -2.8]}); });
      break; }
    case 'liner': {
      room = 'dock'; mona = undefined;
      const C: [number, number, number, number][] = [[-6.5, 2.5, -2.4, -2.6], [-9, 3.5, -1.6, -2.0], [-10, 2.0, -3.4, -1.4], [8, 3.0, 1.2, -1.2], [9, 4.0, 2.4, -0.6]];
      C.forEach(([x0, z0, x1, z1], i) => { const q = walk([[i * 3, x0, z0], [i * 3 + 34, x1, z1]], lf);
        person(i === 3 ? 'preacher' : 'cop', q.p, q.moving ? [[0, 'walk', 'angry']] : [[0, i === 3 ? 'point' : 'idle', 'angry']], {seed: i, pointUp: true, gaze: q.moving ? undefined : [-2, 3, -8]}); });
      break; }
    case 'picasso': {
      room = 'station'; mona = undefined;
      const q = walk([[0, -3.0, 2.7], [20, -0.2, 2.7]], lf), m = q.moving;
      person('cop', [q.p[0] - 0.85, 0, 2.75], m ? [[0, 'walk', 'angry']] : [[0, 'push', 'angry']]);
      person('picasso', q.p, m ? [[0, 'walk', 'surprised']] : [[0, 'shrug', 'worried']], {gaze: m ? undefined : 'cam'});
      person('cop', [q.p[0] + 0.85, 0, 2.65], m ? [[0, 'walk', 'angry']] : [[0, 'cross', 'angry']]);
      person('magee', [1.9, 0, 1.0], [[0, 'idle', 'smug'], [w('Picasso'), 'point', 'angry']], {gaze: [q.p[0], 1.4, 2.7], pointUp: true});
      break; }
    case 'flat': {
      room = 'flat'; mona = undefined;
      trunk = {p: [0, 0, 2.4], ry: 0, lid: 0, mona: false};
      pad = {p: [0.75, 0.81, 2.35]};
      person('peruggia', [-1.75, 0, 2.3], [[0, 'idle', 'fake'], [w('apartment'), 'shrug', 'fake'], [w('table'), 'idle', 'worried'], [w('hidden'), 'idle', 'fake']], {gaze: [1.5, 1.1, 2.4]});
      person('magee', [1.55, 0, 2.4], [[0, 'idle', 'neutral'], [w('writes'), 'think', 'tired']], {sit: true, gaze: [0.7, 0.8, 2.35], view: 'side', dir: -1});
      person('preacher', [2.8, 0, 1.2], [[0, 'idle', 'smug'], [w('visit'), 'cross', 'smug']], {gaze: [-1.75, 1.3, 2.3]});
      break; }
    case 'trunk': {
      room = 'flat'; mona = undefined;
      const lid = sm((lf - w('two') + 4) / 14);
      trunk = {p: [0, 0, 4.0], ry: 0, lid, mona: true};
      person('peruggia', [-1.25, 0, 4.25], [[0, 'idle', 'neutral'], [w('years'), 'idle', 'happy'], [w('sits'), 'proud', 'smug']], {gaze: [0, 0.4, 4.0]});
      break; }
    case 'wall': {
      k.bare = 1; mona = undefined;
      const Q: [Who, number, number][] = [['woman', -1.3, 0.2], ['youngman', -0.2, 0.0], ['grandma', 1.0, 0.25], ['shopper', -2.5, 0.9], ['kid', 0.3, 0.9], ['shopper2', 2.2, 0.8], ['youngwoman', -1.4, 1.7], ['exec2', 1.1, 1.8], ['woman', 3.2, 1.9], ['trader', -3.3, 2.0], ['man', 0.0, 2.7]];
      Q.forEach(([who, x, z], i) => person(who, [x, 0, z + 0.1 * Math.sin(lf / 9 + i) * 0], [[0, i % 3 ? 'idle' : 'cross', i % 2 ? 'sad' : 'surprised'], [w('stare') + i, i % 4 ? 'idle' : 'point', i % 2 ? 'worried' : 'sad']], {gaze: [0, 1.95, -2.8], seed: i * 1.3, pointUp: true}));
      break; }
    case 'florence': {
      room = 'shop';
      const enter = walk([[0, -5.0, 3.0], [w('Florence') + 6, -0.7, 1.85]], lf);
      const handc = w('Handcuffs');
      person('peruggia', enter.p, enter.moving ? [[0, 'walk', 'happy']] : [[0, 'idle', 'happy'], [w('offers'), 'present', 'proud'], [w('signing'), 'proud', 'smug'], [w('calls'), 'idle', 'smug'], [handc - 6, 'idle', 'shock']], {gaze: enter.moving ? undefined : [0.6, 1.5, -0.2]});
      person('shopper2', [0.3, 0, 0.0], [[0, 'idle', 'happy'], [w('offers'), 'idle', 'surprised'], [w('Leonardo'), 'think', 'smug'], [w('calls'), 'talk', 'smug'], [handc, 'cross', 'smug']], {gaze: lf < w('calls') ? [-1.0, 1.3, 2.1] : [1.4, 1.5, 0.8]});
      k.lift = ramp(lf, w('calls') - 6, 8); k.ring = 0;
      const offer = w('offers');
      if (lf < offer) mona = {p: [enter.p[0] + 0.4, 0.8, enter.p[2] + 0.05], ry: -0.6, s: 0.48, wrap: 1};
      else { const u = sm((lf - offer) / 12); mona = {p: lerp([-0.8, 1.05, 1.6], [-0.3, 1.52, 0.95], u), rx: -0.35 * u, ry: 0.15, s: 0.72, wrap: 1 - u}; }
      if (lf >= w('signing')) card = {p: [-1.0, 1.08, 1.25], k: ramp(lf, w('signing'), 20)};
      if (lf >= handc - 14) { const c1 = walk([[handc - 14, 7.5, 3.2], [handc - 2, -0.1, 2.5]], lf), c2 = walk([[handc - 10, 8.5, 4.2], [handc + 2, -1.6, 3.0]], lf);
        person('cop', c1.p, c1.moving ? [[0, 'walk', 'angry']] : [[0, 'push', 'angry']]); person('cop', c2.p, c2.moving ? [[0, 'walk', 'angry']] : [[0, 'point', 'angry']], {pointUp: false}); }
      if (lf >= handc) cuffs = {p: [enter.p[0] + 0.02, 0.92, enter.p[2] + 0.3]};
      break; }
    case 'twist': {
      // the portrait is back on the wall; the whole world queues for her; headlines everywhere
      const Q: [Who, number, number, number][] = [['woman', -2.0, 1.0, 0], ['youngman', -0.9, 0.6, 1], ['grandma', 0.9, 0.7, 0], ['shopper', 2.0, 1.1, 1], ['kid', -0.1, 1.6, 0], ['shopper2', -3.0, 1.9, 1], ['youngwoman', 2.9, 2.0, 0], ['exec2', -1.6, 2.6, 0], ['trader', 1.5, 2.7, 1], ['man', -4.2, 2.8, 0], ['rancher', 4.0, 2.9, 1], ['woman', -2.8, 3.6, 0], ['exec', 3.1, 3.7, 1]];
      Q.forEach(([who, x, z, h], i) => person(who, [x, 0, z], [[0, 'idle', 'happy'], [w('headlines') + i, h ? 'cheer' : 'bounce', 'grin'], [w('Earth') + i, 'cheer', 'happy']], {gaze: [0, 1.95, -2.8], seed: i * 2.3, pointUp: true}));
      person('peruggia', [0.4, 0, 4.4], [[0, 'idle', 'sad'], [w('lira'), 'shrug', 'sad'], [w('headlines'), 'idle', 'surprised'], [w('steal'), 'proud', 'smirk'], [w('Lisa') + 22, 'proud', 'smug']], {gaze: lf > w('steal') ? 'cam' : [0, 1.95, -2.8]});
      papers.push({p: [-0.9, 2.35, 0.75], ry: 0.15, rx: 0.05, s: 0.95, head: 'RETROUVÉE !', sub: 'LA JOCONDE REVIENT AU LOUVRE'});
      papers.push({p: [2.0, 2.3, 1.25], ry: -0.25, rx: 0.05, s: 0.9, head: 'MONA LISA FOUND', sub: 'THE WORLD RUSHES TO SEE HER'});
      papers.push({p: [-3.0, 2.25, 2.05], ry: 0.35, rx: 0.05, s: 0.85, head: 'LA JOCONDE !', sub: 'FLORENCE, 12 DÉCEMBRE 1913'});
      break; }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: th, clock: 7, nStoryCars: 0, room, k, lf, mona, glass, trunk, easel, papers, cuffs, card, pad};
}
