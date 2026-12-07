// CHIPCO camera: one continuous take per beat; pushes land on the narration nouns, dissolves at location changes.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'hook', why: 'tower + Boss, push to the chip, close on the jacket', keys: [
    K(0, 'boss', 'WS', 18, -4, 46, {push: 1.06, sy: -0.25}),
    K(T('hook', 'weakness'), 'boss', 'MS', 10, 2, 40, {move: 'pullpush', lead: 0.25, dur: 0.7, push: 1.05}),
    K(T('hook', 'leather'), 'boss', 'MCU', -8, 3, 38, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.04})]},
  {name: 'board', why: 'wide boardroom as they file in, push to the table on the vote, close on the stamp', keys: [
    K(R.board, ['exec', 'magee', 'preacher'], 'FS', -12, 6, 44, {push: 1.06}),
    K(T('board', 'closes'), ['exec2', 'preacher', 'shopper2'], 'MS', 14, 6, 40, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.05}),
    K(T('board', 'votes'), ['exec', 'exec2', 'shopper2', 'magee'], 'FS', -6, 10, 42, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.04}),
    K(T('board', 'stamp') - 0.4, 'preacher', 'MS', -14, 24, 40, {move: 'pullpush', lead: 0.15, dur: 0.4, push: 1.06})]},
  {name: 'phone', why: 'the ringing red phone, pull back to the panicked investor-relations guy', keys: [
    K(R.phone, 'trader', 'MS', 12, 10, 40, {push: 1.08}),
    K(T('phone', 'every'), 'trader', 'MS', -18, 8, 38, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.05})]},
  {name: 'crash', why: 'traders, then travel to the staircase as the line falls, back to the shocked faces', keys: [
    K(R.crash, ['woman', 'trader', 'youngman', 'shopper2'], 'FS', 8, 8, 44, {push: 1.04}),
    K(T('crash', 'walk'), ['shopper2'], 'WS', 40, 12, 50, {move: 'pan', lead: 0.2, dur: 0.8, push: 1.03}),
    K(T('crash', 'Hundreds'), ['trader', 'youngman'], 'MS', -6, 4, 38, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.06})]},
  {name: 'risk', why: 'analyst at the chalkboard, push in on KEY-PERSON RISK, land on the boss', keys: [
    K(R.risk, ['magee', 'boss'], 'FS', 0, 6, 44, {push: 1.04}),
    K(T('risk', 'Key-person'), 'magee', 'MS', 18, 4, 40, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.05}),
    K(T('risk', 'losing'), 'boss', 'MCU', -14, 3, 38, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.06})]},
  {name: 'interim', why: 'the handover two-shot, then her close-up as doubt sets in', keys: [
    K(R.interim, ['exec', 'ceo'], 'MS', 6, 6, 42, {push: 1.05}),
    K(T('interim', 'Smart'), 'ceo', 'MCU', -12, 3, 38, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.06})]},
  {name: 'plaza', why: 'wide crowd and petition, push into the chanting front row', keys: [
    K(R.plaza, ['woman', 'man', 'youngman'], 'WS', 14, 10, 46, {push: 1.05}),
    K(T('plaza', 'Bring'), ['youngman', 'youngwoman'], 'MS', -8, 4, 40, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.06})]},
  {name: 'hearing', why: 'over the witness to the dais, push on the chairman', keys: [
    K(R.hearing, ['rancher', 'preacher', 'magee'], 'MS', 0, 4, 44, {push: 1.04}),
    K(T('hearing', 'AI'), 'preacher', 'MCU', 6, 2, 38, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.06})]},
  {name: 'dawn', why: 'he walks back in, travel to the green stairs climbing, end on his face', keys: [
    K(R.dawn, 'boss', 'WS', 16, 4, 46, {push: 1.05}),
    K(T('dawn', 'climbs'), ['boss'], 'FS', -22, 6, 46, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04}),
    K(T('dawn', 'weakness'), 'boss', 'MCU', 6, 3, 38, {move: 'pullpush', lead: 0.2, dur: 0.6, push: 1.06})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
