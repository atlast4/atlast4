// CHIPCO staging, one case per beat (local frames; W(shot, word) = local frame of a narration word).
import {TOTAL, shotAt, W, cl, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {RoomKind} from '../../engine/kits/office/office';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number;
  chip?: {p: V3; s: number}; room?: RoomKind; k: Record<string, number>; lf: number; plaza?: {bars?: number; petition?: number}};
const ramp = (lf: number, a: number, n: number) => cl((lf - a) / n);
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], th: Things = {}, k: Record<string, number> = {};
  let chip: Stage['chip'], room: RoomKind | undefined, plaza: Stage['plaza'];
  const w = (word: string) => W(s.name, word);
  switch (s.name) {
    case 'hook': {
      const wk = w('weakness'), [x, z] = pathAt([[0, -3.4, 5.2], [wk - 6, 0, 5.6]], lf), walking = lf < wk - 6;
      P.push({who: 'boss', p: [x, 0, z], ...seq(lf, [[0, 'walk', 'smug'], [wk - 6, 'idle', 'proud'], [wk, 'present', 'smug'], [w('leather'), 'proud', 'smirk']]), dir: walking ? 1 : undefined, gaze: walking ? undefined : 'cam'});
      if (lf >= wk) { const u = Math.min(1, (lf - wk) / 8); chip = {p: [x + 0.56, 0.62 + 0.1 * u, z + 0.12], s: 0.08 + 0.06 * u}; }
      P.push({who: 'trader', p: [-7.5, 0, -2.5], act: 'talk', expr: 'neutral', bg: true});
      P.push({who: 'ceo', p: [-6.6, 0, -2.2], act: 'idle', expr: 'happy', bg: true});
      P.push({who: 'exec', p: [9.5, 0, -4], ...seq(lf, [[0, 'walk', 'neutral']]), bg: true, dir: -1});
      break; }
    case 'board': {
      room = 'board'; k.blinds = ramp(lf, w('closes'), 18); k.stamp = ramp(lf, w('stamp') - 8, 10);
      const seat: [PersonP['who'], number][] = [['exec', -2.6], ['exec2', -1.3], ['shopper2', 1.3], ['magee', 2.6]];
      seat.forEach(([who, x0], i) => { const [x] = pathAt([[0, -8.5 + i * 0.9, 2.0], [w('room') + i * 4, x0, 2.0]], lf), walking = x !== x0 && lf < w('room') + i * 4;
        P.push({who, p: [x, 0, 2.0], ...seq(lf, walking ? [[0, 'walk', 'smug']] : [[0, 'idle', 'smug'], [w('votes') + i * 2, 'point', 'smug'], [w('warning'), 'cross', 'smirk']]), dir: walking ? 1 : undefined, pointUp: true}); });
      P.push({who: 'preacher', p: [0.4, 0, 1.0], ...seq(lf, [[0, 'idle', 'neutral'], [w('closes'), 'lookSide', 'smug'], [w('stamp') - 8, 'push', 'angry'], [w('stamp') + 8, 'proud', 'smug']])});
      break; }
    case 'phone': {
      room = 'desk'; k.ring = lf < w('every') ? 1 : 0.15; k.lift = ramp(lf, w('every') - 4, 6);
      P.push({who: 'trader', p: [-0.5, 0, 4.6], ...seq(lf, [[0, 'idle', 'tired'], [w('phone'), 'idle', 'shock'], [w('every'), 'talk', 'worried'], [w('running'), 'shrug', 'worried']]), gaze: [1.15, 1.0, 3.2]});
      P.push({who: 'youngwoman', p: [-6.5, 0, 1.0], ...seq(lf, [[0, 'walk', 'worried']]), dir: 1, bg: true});
      break; }
    case 'crash': {
      room = 'floor'; k.drop = ramp(lf, w('falls') - 10, 34); k.fall = ramp(lf, w('walk'), w('falls') - w('walk') + 6);
      const T: [PersonP['who'], V3][] = [['trader', [-3.2, 0, 4.3]], ['youngman', [-1.0, 0, 4.5]], ['woman', [-5.4, 0, 4.4]], ['shopper2', [1.2, 0, 4.3]]];
      T.forEach(([who, p], i) => P.push({who, p, ...seq(lf, [[0, 'idle', 'neutral'], [w('falls') + i * 2, 'idle', 'shock'], [w('billions') + i * 3, i % 2 ? 'slump' : 'tired', i % 2 ? 'sad' : 'rage']])}));
      break; }
    case 'risk': {
      room = 'risk';
      P.push({who: 'magee', p: [2.4, 0, 1.4], ...seq(lf, [[0, 'talk', 'neutral'], [w('Key-person'), 'point', 'proud'], [w('losing'), 'talk', 'worried'], [w('everything'), 'shrug', 'shock']]), gaze: 'cam'});
      P.push({who: 'boss', p: [-2.2, 0, 1.6], ...seq(lf, [[0, 'idle', 'smug'], [w('losing'), 'idle', 'surprised']]), gaze: [2.4, 1.2, 1.4]});
      break; }
    case 'interim': {
      room = 'ceo';
      P.push({who: 'exec', p: [-1.5, 0, 3.6], ...seq(lf, [[0, 'talk', 'neutral'], [w('hands'), 'present', 'happy'], [w('Smart'), 'idle', 'smug']]), gaze: [0.6, 1.2, 3.8]});
      P.push({who: 'ceo', p: [0.6, 0, 3.8], ...seq(lf, [[0, 'idle', 'neutral'], [w('interim'), 'proud', 'proud'], [w('calm'), 'cross', 'smug'], [w('nobody'), 'idle', 'worried'], [w('believes'), 'slump', 'sad']]), gaze: lf < w('Smart') ? [-1.5, 1.2, 3.6] : 'cam'});
      if (lf < w('Smart') + 10) th.ticket = {p: [-0.45, 0.95, 3.9], s: 0.6};
      break; }
    case 'plaza': {
      plaza = {petition: 1};
      const C: [PersonP['who'], number, number, string?][] = [['youngman', -1.0, 4.2, 'BRING HIM BACK'], ['youngwoman', 0.6, 4.6], ['kid', -0.1, 5.4], ['man', 1.8, 3.8, 'WE WALK TOO'], ['woman', -2.2, 3.4, 'NO BOSS NO CHIPS'], ['shopper', 2.8, 4.8], ['trader', -3.4, 4.8]];
      C.forEach(([who, x, z, sign], i) => { P.push({who, p: [x, 0, z], ...seq(lf, [[0, i % 2 ? 'talk' : 'idle', 'worried'], [w('Thousands') + i * 2, 'bounce', 'happy'], [w('Bring') + i, sign ? 'cheer' : 'point', 'angry']]), pointUp: true, seed: i * 3.1});
        if (sign) (th.placards ??= []).push({p: [x, 2.35 + 0.08 * Math.sin(lf / 5 + i), z - 0.05], text: sign, tilt: 0.08 * Math.sin(lf / 7 + i)}); });
      for (let i = 0; i < 10; i++) P.push({who: (['exec', 'exec2', 'trader', 'woman', 'youngman'] as const)[i % 5], p: [-6 + i * 1.4, 0, -1.5 - (i % 3) * 0.8], act: i % 2 ? 'cheer' : 'bounce', expr: 'angry', bg: true, seed: i});
      P.push({who: 'cop', p: [5.6, 0, 3.0], act: 'cross', expr: 'neutral'});
      break; }
    case 'hearing': {
      room = 'hearing';
      ([['rancher', -2.2], ['preacher', 0], ['magee', 2.2]] as [PersonP['who'], number][]).forEach(([who, x], i) => P.push({who, p: [x, 1.0, -0.4], ...seq(lf, [[0, 'idle', 'angry'], [w('hearing') + i * 3, 'talk', 'angry'], [w('AI'), i === 1 ? 'point' : 'cross', 'smug']]), gaze: [0, 1.2, 6.4]}));
      P.push({who: 'ceo', p: [0, 0, 6.5], ...seq(lf, [[0, 'idle', 'worried'], [w('stops'), 'idle', 'tired']]), view: 'back'});
      break; }
    case 'dawn': {
      plaza = {bars: ramp(lf, w('climbs') - 4, w('fell') - w('climbs') + 14)};
      const [x, z] = pathAt([[0, -5.5, 5.0], [w('in') + 4, 0, 5.6]], lf), walking = lf < w('in') + 4;
      P.push({who: 'boss', p: [x, 0, z], ...seq(lf, walking ? [[0, 'walk', 'smug']] : [[0, 'proud', 'smirk'], [w('stock'), 'present', 'grin'], [w('weakness'), 'proud', 'smug']]), dir: walking ? 1 : undefined, gaze: walking ? undefined : 'cam'});
      ([['youngman', -3.2, 2.2], ['youngwoman', -1.8, 1.6], ['trader', 1.8, 1.8], ['ceo', 3.2, 2.4], ['exec', 4.5, 1.6], ['kid', -4.4, 2.8]] as [PersonP['who'], number, number][]).forEach(([who, xx, zz], i) =>
        P.push({who, p: [xx, 0, zz], ...seq(lf, [[0, 'idle', 'surprised'], [w('back') + i * 2, 'cheer', 'grin']]), seed: i * 2.3}));
      break; }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: th, clock: 6, nStoryCars: 0, chip, room, k, lf, plaza};
}
