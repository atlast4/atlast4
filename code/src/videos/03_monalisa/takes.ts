// MONA LISA camera: one continuous take per beat, pushes land on the narration nouns, edits only at location / time changes.
// User directive: people at 45-65 % of frame height -> single-person framings use MS/FS with `scale` (engine v3) instead of tight MCUs.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {
  mona: [[0, 1.95, -2.8], [0.45, 0.62, 0.1]],
  pegs: [[0, 1.95, -2.75], [0.55, 0.78, 0.1]],
  hang: [[0, 2.7, -2.8], [3.6, 1.7, 0.2]],
  gallery: [[0, 1.2, 1.2], [3.0, 1.0, 2.0]],
  ferme: [[2.2, 1.7, -2.6], [0.62, 0.42, 0.1]],
  clock: [[-2.6, 3.6, -2.6], [0.62, 0.62, 0.1]],
  door: [[0, 1.25, -2.85], [0.9, 1.35, 0.2]],
  lock: [[0.55, 1.05, -2.7], [0.42, 0.42, 0.15]],
  case0: [[0.95, 0.75, 0.3], [0.55, 0.7, 0.3]],
  gangway: [[-2, 1.2, -3.6], [1.5, 1.2, 0.4]],
  funnels: [[3, 12.5, -12], [8.5, 4.5, 2]],
  table: [[0, 0.6, 2.4], [1.1, 0.6, 0.7]],
  trunkU: [[0, 0.3, 2.4], [0.7, 0.36, 0.4]],
  trunkO: [[0, 0.45, 4.0], [0.65, 0.42, 0.45]],
  counter: [[-0.2, 1.2, 0.95], [1.0, 0.5, 0.5]],
  card: [[-0.6, 1.25, 1.05], [0.62, 0.45, 0.3]],
  paper1: [[-0.9, 2.35, 0.75], [0.42, 0.45, 0.1]],
  crowd: [[0, 1.3, 2.1], [3.2, 1.0, 1.6]],
  queue: [[0, 1.0, 1.3], [3.6, 1.0, 1.6]],
  facade: [[0, 4.0, -2.6], [7.5, 4.2, 1]],
};
const M = 0.74;   // single-person MS scale -> ~55-62 % frame height
export const TAKES: Take[] = [
  {name: 'hook', why: 'the portrait, pull back to the crowded salon wall ("one among many"), whip to the handyman walking her out', keys: [
    K(0, 'prop:mona', 'MS', 6, 2, 38, {push: 1.06, scale: 0.92}),
    K(T('hook', 'among'), 'prop:hang', 'FS', -8, 2, 48, {move: 'pullpush', lead: 0.35, dur: 0.8, push: 1.03}),
    K(T('hook', 'Then'), ['peruggia'], 'FS', 24, 6, 42, {move: 'whip', lead: 0.12, dur: 0.3, push: 1.03, scale: 0.75, track: 6})]},
  {name: 'dawn', why: 'facade at dawn, the CLOSED plaque, the 7:00 clock, travel to Peruggia among the white smocks, the guard who never looks', keys: [
    K(R.dawn, 'prop:facade', 'FS', 8, 4, 46, {push: 1.04}),
    K(T('dawn', 'closed') - 0.25, 'prop:ferme', 'MS', -12, 2, 38, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.05}),
    K(T('dawn', 'At'), 'prop:clock', 'MS', 10, 4, 38, {move: 'arc', lead: 0.15, dur: 0.6, push: 1.05}),
    K(T('dawn', 'Vincenzo'), 'peruggia', 'FS', 22, 6, 44, {move: 'pullpush', lead: 0.25, dur: 0.8, push: 1.04, scale: 0.8, track: 8}),
    K(T('dawn', 'white'), 'peruggia', 'MS', 14, 4, 40, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.04, scale: M, track: 8}),
    K(T('dawn', 'Nobody'), 'peruggia', 'FS', -20, 5, 42, {move: 'pullpush', lead: 0.2, dur: 0.7, push: 1.04, scale: 0.8, track: 8})]},
  {name: 'salon', why: 'the empty salon, he lifts her, push in on the four bare iron pegs', keys: [
    K(R.salon, 'peruggia', 'FS', -22, 6, 44, {push: 1.04, scale: 0.8, track: 8}),
    K(T('salon', 'lifts') - 0.1, 'peruggia', 'MS', 18, 4, 40, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.04, scale: M}),
    K(T('salon', 'four'), 'prop:pegs', 'MS', -6, 2, 38, {move: 'pullpush', lead: 0.15, dur: 0.6, push: 1.06})]},
  {name: 'stair', why: 'window light on the landing, the case comes off, his proud look ("he helped build it")', keys: [
    K(R.stair, 'peruggia', 'FS', -30, 8, 44, {push: 1.04, scale: 0.8, sx: 0.28}),
    K(T('stair', 'strips'), 'peruggia', 'FS', 18, 6, 40, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.05, scale: 0.76, sx: 0.26}),
    K(T('stair', 'He'), 'peruggia', 'MS', -8, 3, 38, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.05, scale: M})]},
  {name: 'door', why: 'he rattles the locked door, the plumber walks up, push on the lock, the door swings open', keys: [
    K(R.door, 'peruggia', 'FS', 16, 6, 42, {push: 1.05, scale: 0.8}),
    K(T('door', 'So'), ['man', 'peruggia'], 'FS', -22, 6, 42, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.04, scale: 1.08, track: 8}),
    K(T('door', 'unlocks') - 0.1, 'prop:lock', 'MS', -10, 3, 38, {move: 'pullpush', lead: 0.15, dur: 0.5, push: 1.06}),
    K(T('door', 'for'), ['peruggia', 'man'], 'FS', 8, 6, 42, {move: 'pullpush', lead: 0.1, dur: 0.5, push: 1.03, scale: 1.2, track: 6})]},
  {name: 'discover', why: 'next morning: the copyist arrives with his easel, looks up, the four bare pegs', keys: [
    K(R.discover, 'painter', 'FS', 18, 6, 42, {push: 1.04, scale: 0.75, track: 8}),
    K(T('discover', 'copy'), ['painter', 'prop:pegs'], 'FS', -16, 6, 44, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.04, scale: 0.9}),
    K(T('discover', 'finds') - 0.1, 'painter', 'MS', 12, 3, 38, {move: 'pullpush', lead: 0.15, dur: 0.5, push: 1.05, scale: M}),
    K(T('discover', 'four'), 'prop:pegs', 'MS', -4, 2, 38, {move: 'pullpush', lead: 0.1, dur: 0.5, push: 1.06})]},
  {name: 'police', why: 'sixty police flood the salon', keys: [
    K(R.police, 'prop:gallery', 'FS', 6, 5, 54, {push: 1.05}),
    K(T('police', 'flood'), ['magee'], 'FS', -10, 5, 44, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04, scale: 0.76, track: 8})]},
  {name: 'liner', why: 'night quay: police up the gangway, tilt up to the liner funnels', keys: [
    K(R.liner, 'cop', 'FS', 18, 4, 44, {push: 1.04, scale: 0.74, track: 4}),
    K(T('liner', 'ocean'), 'prop:funnels', 'FS', 10, -4, 46, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.03})]},
  {name: 'picasso', why: 'they haul in Picasso', keys: [
    K(R.picasso, ['cop', 'picasso'], 'FS', 10, 6, 42, {push: 1.04, scale: 1.0, track: 4}),
    K(T('picasso', 'Picasso') - 0.1, 'picasso', 'MS', -8, 3, 38, {move: 'pullpush', lead: 0.15, dur: 0.5, push: 1.05, scale: M})]},
  {name: 'flat', why: 'lamplit flat: Peruggia smiling too much, the detective writing, tilt down to the trunk under the table', keys: [
    K(R.flat, 'peruggia', 'FS', 14, 6, 44, {push: 1.04, scale: 0.8, sx: -0.25}),
    K(T('flat', "Peruggia's"), 'peruggia', 'MS', 20, 4, 40, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.04, scale: M}),
    K(T('flat', 'writes'), 'magee', 'MS', -26, 8, 40, {move: 'pullpush', lead: 0.2, dur: 0.7, push: 1.04, scale: 0.8}),
    K(T('flat', 'hidden') - 0.15, 'prop:trunkU', 'MS', -6, 8, 38, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.06})]},
  {name: 'trunk', why: 'the lid opens: she is in the trunk, lamplight', keys: [
    K(R.trunk, 'peruggia', 'FS', 26, 12, 42, {push: 1.04, scale: 0.8, sx: -0.2}),
    K(T('trunk', 'sits'), 'prop:trunkO', 'MS', 4, 34, 38, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.06})]},
  {name: 'wall', why: 'crowds queue to stare at the empty wall', keys: [
    K(R.wall, 'prop:queue', 'FS', -32, 8, 44, {push: 1.04}),
    K(T('wall', 'empty') - 0.1, ['prop:pegs', 'prop:queue'], 'FS', 10, 6, 42, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.04})]},
  {name: 'florence', why: 'the Florence shop: he walks in with the bundle, offers her, signs "Leonardo", the call, handcuffs', keys: [
    K(R.florence, 'peruggia', 'FS', -14, 6, 42, {push: 1.04, scale: 0.78, track: 8}),
    K(T('florence', 'offers'), 'peruggia', 'FS', 22, 8, 42, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.04, scale: 0.8, sx: -0.3}),
    K(T('florence', 'signing'), 'prop:card', 'MS', -6, 30, 38, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.05}),
    K(T('florence', 'dealer', 2) - 0.1, 'shopper2', 'MS', -16, 3, 40, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.05, scale: 0.86}),
    K(T('florence', 'Handcuffs') - 0.05, ['peruggia', 'cop'], 'FS', 6, 6, 42, {move: 'pullpush', lead: 0.12, dur: 0.45, push: 1.04, scale: 0.98, track: 6})]},
  {name: 'twist', why: 'no lira for him, the headlines, the whole world in golden light, end on her and him', keys: [
    K(R.twist, 'peruggia', 'MS', 14, 4, 40, {push: 1.04, scale: M}),
    K(T('twist', 'headlines') - 0.1, 'prop:paper1', 'MS', -8, 0, 38, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.05}),
    K(T('twist', 'famous'), 'prop:crowd', 'FS', 0, 5, 54, {move: 'pullpush', lead: 0.25, dur: 0.8, push: 1.04}),
    K(T('twist', 'steal'), 'peruggia', 'MS', -12, 3, 40, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.04, scale: M}),
    K(T('twist', 'made', 3), 'peruggia', 'FS', 4, 12, 42, {move: 'pullpush', lead: 0.15, dur: 0.6, push: 1.03, scale: 0.78, sy: -0.25})]},
];
export const KICKS: Kick[] = [{t: T('florence', 'Handcuffs'), a: 1.2, z: 0.02}, {t: T('salon', 'lifts') + 0.3, a: 0.4, z: 0}, {t: T('door', 'unlocks') + 0.35, a: 0.4, z: 0}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: T('florence', 'Handcuffs'), a: 0.5}];
