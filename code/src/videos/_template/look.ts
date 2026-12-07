// TEMPLATE light story: [start seconds, 'day' | 'golden' | 'workshop'] and an optional practical-lit interior.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
/** captions: centre at y = 1480 px of 1920, #0b0a0c stroke (user directive; the engine reads CAP) */
export const CAP = {y: 1480 / 1920, stroke: '#0b0a0c'};
/** optional (CAS merge): render this video with the CAS post chain by default. 'kit' (or omit) = the kit's own post chain.
 *  Overridden by --props='{"post":"kit"|"cas"}' and by REMOTION_POST at bundle time. See engine/post/cas.ts. */
// export const POST = 'cas';
