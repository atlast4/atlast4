// ENGINE post/cas.ts - the OPT-IN "CAS" post chain (look-match pass from github.com/mromidev/claude-animated-shorts, MIT).
// Nothing here runs unless a render asks for it, so existing videos render exactly as before.
//
// Turn it on (first match wins):
//   1. per render  : --props='{"post":"cas"}'   (or "kit" to force it off; also --props='{"exp":"cas"}')
//   2. per bundle  : REMOTION_POST=cas npx remotion render|still ...   (read at bundle time by remotion.config.ts)
//   3. per video   : export const POST = 'cas'  in src/videos/<id>/look.ts  (or POST = {mode: 'cas', ...CasOptions overrides})
// Tune per render: --props='{"post":"cas","cas":{"ao":false,"ink":{"widthNear":3.6}}}' (deep-merged over the defaults).
//
// Chain (CasPost.tsx), every pixel size given at 1080x1920 and scaled by output height / 1920:
//   [AO + subject pool from the kit's premium light, off by default] -> CAS ink (own Pass) -> lens pre -> lens main
//   -> bloom (threshold 1.0: HDR emissives only) -> NEUTRAL tone map -> CAS grade.   No grain, no hue vibrance by default.
// Captions, flashes, whip blur, audio are DOM / camera features of render/Video.tsx and are unchanged.
import {getInputProps} from 'remotion';
import * as STORY_LOOK from '@story/look';
import type {InkOptions} from './cas_ink';
import type {GradeParams} from './cas_grade';

/** set by remotion.config.ts (webpack DefinePlugin) from the REMOTION_POST env var at bundle time */
declare const __REMOTION_POST__: string | undefined;

export type PostMode = 'kit' | 'cas';
export type CasOptions = {
  /** world ink (cas_ink.ts InkOptions); defaults are the CAS look targets */
  ink: InkOptions & {on?: boolean};
  /** lens blur: cInf comes from the camera's per-size value mapped onto the CAS table (casDof), times `scale` */
  lens: {on: boolean; maxCoC: number; nearScale: number; scale: number; pre: boolean};
  /** bloom on HDR emissives only (CAS: threshold 1.0, intensity .5, 6 mip levels, radius .6, mip chain pinned to 1920 high) */
  bloom: {on: boolean; intensity: number; threshold: number; smoothing: number; radius: number; levels: number};
  /** 'cas' = CAS presets (day / golden, kit night preset blended by MOOD); 'kit' = the kit's LOOK_GRADE + story GRADE_K in
   *  the CAS chain position; 'off' = tone map only */
  grade: 'cas' | 'kit' | 'off';
  gradeStrength?: number;           // CasGradeEffect amount (default 1)
  gradeSat?: number;                // multiplies the preset's zone saturations; unset = the story's measured GRADE_K.sat trim (look.ts), else 1
  gradePresets?: Partial<Record<'day' | 'golden', GradeParams>>;
  /** keep the kit's screen-space AO + subject light pool (premium light). CAS has none (lighting.md: "no SSAO-like
   *  darkening"); off by default (03_monalisa A/B: AO off is closer to the reference on meanLum, shadow, black, ink-edge). */
  ao: boolean;
  /** keep the kit's hue-aware vibrance (ColourEffect) after the tone map */
  colour: boolean;
  /** film grain amount (0 = off; CAS measured none) */
  grain: number;
};

export const CAS_DEFAULT: CasOptions = {
  // ink: cas_ink.ts defaults (#0b0a0c, creases 0.72x, no concave joins) with the depth test and width tuned on 03_monalisa
  // (small interiors: a picture frame 4 cm proud of a wall at 6 m is a 0.7 % depth jump, under the bridge's 1 % threshold);
  // 3.4 -> 2.8 px stays inside the measured depth-jump IQR 2.38-4.46 px (outlines.md 2.1)
  ink: {on: true, depthLo: 0.004, depthHi: 0.015, widthNear: 3.4, widthFar: 2.8},
  lens: {on: true, maxCoC: 24, nearScale: 1.2, scale: 1, pre: true},
  bloom: {on: true, intensity: 0.5, threshold: 1.0, smoothing: 0.2, radius: 0.6, levels: 6},
  grade: 'cas', gradeStrength: 1,
  ao: false, colour: false, grain: 0,
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const merge = <T,>(a: T, b: unknown): T => {
  if (!isObj(b)) return a;
  const o: any = {...(a as any)};
  for (const [k, v] of Object.entries(b)) o[k] = isObj(v) && isObj(o[k]) ? merge(o[k], v) : v;
  return o;
};
const props = (): Record<string, any> => { try { return (getInputProps() as any) ?? {}; } catch { return {}; } };
const envMode = (): string => (typeof __REMOTION_POST__ !== 'undefined' && __REMOTION_POST__ ? String(__REMOTION_POST__) : '');
const storyPost = (): any => (STORY_LOOK as any).POST;
const norm = (v: unknown): PostMode | null => (v === 'cas' ? 'cas' : v === 'kit' || v === 'off' || v === 'default' ? 'kit' : null);

/** which post chain this render uses: inputProps.post > inputProps.exp 'cas' > REMOTION_POST > story look.ts POST > 'kit' */
export function postMode(): PostMode {
  const p = props();
  const fromProps = norm(typeof p.post === 'string' ? p.post : isObj(p.post) ? p.post.mode : undefined);
  if (fromProps) return fromProps;
  if (String(p.exp ?? '').split('+').includes('cas')) return 'cas';
  const fromEnv = norm(envMode());
  if (fromEnv) return fromEnv;
  const sp = storyPost();
  return norm(typeof sp === 'string' ? sp : isObj(sp) ? sp.mode : undefined) ?? 'kit';
}

/** the CAS options for this render: defaults <- story POST object <- inputProps.post object <- inputProps.cas */
export function casOptions(): CasOptions {
  const p = props(), sp = storyPost();
  let o = CAS_DEFAULT;
  if (isObj(sp)) o = merge(o, sp);
  if (isObj(p.post)) o = merge(o, p.post);
  if (isObj(p.cas)) o = merge(o, p.cas);
  return o;
}

// ---------------- depth of field (CAS table, reports/depth.md 1.2 + SKILL.md lens values) ----------------
// The kit's camera gives cInf per shot size (camera.ts DOF: ECU 30, CU 28, MCU 22, MS 17, FS 12, WS 7, EWS 3, blended
// during moves). CAS: CU 12-16, MS 10-12, FS ~6 (mostly sharp), wides/establishing 0; focus on the subject's eyes.
// Mapping the kit value piecewise-linearly keeps the blend through camera moves.
const KIT_X = [3, 7, 12, 17, 22, 28, 30];
const CAS_Y = [0, 0, 6, 11, 12, 14, 16];
export const casCInfFromKit = (kit: number) => {
  if (kit <= KIT_X[0]) return CAS_Y[0];
  for (let i = 1; i < KIT_X.length; i++) if (kit <= KIT_X[i]) { const u = (kit - KIT_X[i - 1]) / (KIT_X[i] - KIT_X[i - 1]); return CAS_Y[i - 1] + (CAS_Y[i] - CAS_Y[i - 1]) * u; }
  return CAS_Y[CAS_Y.length - 1];
};
/** per-shot DOF hook a story may export from look.ts:
 *    export const dofAt = (rt: number, shot: string, d: {cInf: number; focus: number}) => ({cInf?: number, focus?: number}) | undefined
 *  rt = real seconds, shot = take name, d = the CAS default for this frame (cInf px at 1080x1920, focus m). */
export type DofHook = (rt: number, shot: string, d: {cInf: number; focus: number}) => {cInf?: number; focus?: number} | undefined | void;
export function casDof(rt: number, shot: string, kitCInf: number, focus: number, scale = 1): {cInf: number; focus: number} {
  const d = {cInf: casCInfFromKit(kitCInf) * scale, focus};
  const hook = (STORY_LOOK as any).dofAt as DofHook | undefined;
  const r = (typeof hook === 'function' ? hook(rt, shot, d) : undefined) || undefined;
  return {cInf: Math.max(0, r?.cInf ?? d.cInf), focus: Math.max(0.3, r?.focus ?? d.focus)};
}
