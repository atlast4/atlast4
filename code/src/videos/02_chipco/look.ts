// CHIPCO light story: golden plaza, daylit interiors (open-top rooms, sun rakes through), golden plaza again, daylit hearing, golden return.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'golden'], [4.967, 'day'], [38.7, 'golden'], [45.2, 'day'], [51.367, 'golden']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const CAP = {y: 1480 / 1920, stroke: '#0b0a0c'};   // user directive: centred at y=1480, #0b0a0c stroke
