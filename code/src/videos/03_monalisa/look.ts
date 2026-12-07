// MONA LISA light story (lesson from CHIPCO v2: interiors were too evenly daylit). Every interior has a CLOSED ceiling and is lit
// by its practicals + one window or skylight shaft (INTERIOR.per: lamp spot / pool / sun direction per shot), low fill.
// Exteriors: dawn staff entrance (golden, low sun), night quay (blue mood). Flat at night: oil lamp + moonlit window.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as S} from './timeline';
export const TOD: [number, Tod][] = [[0, 'golden'], [S.discover, 'day'], [S.liner, 'golden'], [S.picasso, 'day'], [S.flat, 'golden'], [S.wall, 'day'], [S.florence, 'golden']];
type P3 = [number, number, number];
type IC = {centre: [number, number]; pool: P3; lamp: P3; lampPt: P3; cool: P3; warm: P3; lampI?: number; ptI?: number; coolI?: number; sunK?: number; skyK?: number; sunOff?: P3};
const GAL: IC = {centre: [0, 1], pool: [0, 0, -1.2], lamp: [0, 5.0, 3.4], lampPt: [0, 4.6, 0.8], cool: [-6.5, 3.2, 5], warm: [0, 4, 0], lampI: 106, ptI: 3, coolI: 10, sunK: 2.4, skyK: 1.44, sunOff: [3, 10, 3.4]};
export const INTERIOR = {
  shots: ['hook', 'salon', 'stair', 'door', 'discover', 'police', 'picasso', 'flat', 'trunk', 'wall', 'florence', 'twist'],
  centre: [0, 1] as [number, number], pool: [0, 0, 0] as P3, lamp: [0, 3, 2] as P3, lampPt: [0, 3, 1] as P3, cool: [0, 2.5, 3] as P3, warm: [0, 3, 0] as P3,
  per: {
    hook: GAL, salon: {...GAL, sunK: 2.0}, discover: {...GAL, sunK: 2.2, lampI: 45}, police: {...GAL, sunK: 2.2, lampI: 75}, wall: {...GAL, sunK: 2.2, lampI: 55}, twist: {...GAL, sunK: 2.8, lampI: 138, sunOff: [5, 9, 3]},
    stair: {centre: [2, 1], pool: [2.2, 0, 0.6], lamp: [0, 4.1, 2.5], lampPt: [0, 4.0, 2.5], cool: [-5, 3, 3], warm: [0, 3, 0], lampI: 22, ptI: 2, coolI: 8, sunK: 3.2, skyK: 1.12, sunOff: [12, 5.5, 4]},
    door: {centre: [0, 0], pool: [0.3, 0, -1.6], lamp: [1.4, 2.75, -2.3], lampPt: [1.4, 2.6, -2.2], cool: [5, 3, 4], warm: [0, 3, 0], lampI: 69, ptI: 3, coolI: 10, sunK: 2.6, skyK: 1.28, sunOff: [12, 6, 6]},
    picasso: {centre: [0, 2], pool: [0, 0, 2.4], lamp: [0, 2.55, 1.9], lampPt: [0, 2.5, 1.7], cool: [5, 2.5, 4], warm: [0, 3, 0], lampI: 88, ptI: 4, coolI: 14, sunK: 0.6, skyK: 1.28},
    flat: {centre: [0, 2.4], pool: [0, 0, 2.4], lamp: [-0.55, 1.35, 2.2], lampPt: [-0.55, 1.2, 2.2], cool: [6, 2.2, 1.0], warm: [0, 3, 0], lampI: 56, ptI: 6, coolI: 12, sunK: 0.0, skyK: 1.2},
    trunk: {centre: [0, 4], pool: [0, 0, 4.0], lamp: [-0.4, 2.2, 3.4], lampPt: [-0.55, 1.2, 2.2], cool: [6, 2.2, 1.0], warm: [0, 3, 0], lampI: 69, ptI: 6, coolI: 12, sunK: 0.0, skyK: 1.2},
    florence: {centre: [0, 1], pool: [-0.3, 0, 1.4], lamp: [0, 3.9, 2.6], lampPt: [0, 3.0, 1.2], cool: [-6, 3, 4], warm: [0, 3, 0], lampI: 56, ptI: 3, coolI: 8, sunK: 2.8, skyK: 1.36, sunOff: [12, 5.5, 4.5]},
  } as Record<string, IC>,
};
import {SHOT_START as F} from './timeline';
/** blue night mood 0..1 (engine moodAt): the quay at night, the flat at night */
export const MOOD = (f: number) => (f >= F.liner && f < F.picasso ? 1 : f >= F.flat && f < F.wall ? 0.45 : 0);
export const CAP = {y: 1480 / 1920, stroke: '#0b0a0c'};   // user directive: centred at y=1480, #0b0a0c stroke
export const GRADE_K = {sat: 0.8, ev: 1.3};   // v2 measured vs reference: sat .626 vs .472 (biggest gap), meanLum .351 vs .420
