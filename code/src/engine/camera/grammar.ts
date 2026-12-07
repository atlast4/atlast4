// ENGINE camera/grammar.ts - CAS camera grammar helpers (claude-animated-shorts story.ts + reports/motion.md, MIT).
// Pure functions; nothing here changes a video unless the story opts in.
//
// Opt-in for the solver camera (camera.ts): export from src/videos/<id>/takes.ts
//   export const CAM_GRAMMAR: CamGrammar = {ease: 'smootherstep', kicks: 'flip'};
//   ease  'smootherstep' -> every key whose ease is unset or 'io' (holds, push creep, travel 'dolly' parts) uses the
//         symmetric smootherstep glide instead of smoothstep (motion.md: ~10 f in / ~10 f out, peak 1.875 x mean speed)
//   kicks 'flip' -> KICKS are CAS impact kicks: the image offset flips sign every frame and decays to 0 over 7 f
//         (~4.5 px at 1080 per unit of a, roll a x 0.004 rad), instead of the kit's 9 f sine wobble
// Holds already creep in the kit (camera.ts CREEP x setup push, default push 1.05 = +12.5 % over the hold); creepK below
// is for hand-written cameras.
//
// Measured targets (references/cas/reports/motion.md): glides 18-40 f, peak <= 25 px/f at 720p, holds push in
// 0.15-0.35 %/f (0.6 %/f for ~35 f on punch words), rolls 4-5 deg, no hand-held float, kicks flip sign every frame
// and are gone in 6-8 f.
export type CamGrammar = {ease?: 'kit' | 'smootherstep'; kicks?: 'kit' | 'flip'};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** symmetric smootherstep (Perlin): 6u^5 - 15u^4 + 10u^3. Zero velocity AND acceleration at both ends. */
export const smootherstep = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
/** CAS glide: progress of a move that started at frame f0 and lasts dur frames (default 24) */
export const glide = (f: number, f0: number, dur = 24) => smootherstep((f - f0) / Math.max(1, dur));
/** minimum glide length (frames) so the peak speed stays <= peakPx px/f at 720p for a move of distPx px (720p):
 *  peak = 1.875 x dist / dur  ->  dur >= 1.875 x dist / peak (CAS: 18-40 f; reframes over ~half a frame = cut) */
export const glideFrames = (distPx720: number, peakPx = 25) => Math.max(18, Math.min(40, Math.ceil((1.875 * distPx720) / peakPx)));
/** push-in factor since f0 (multiply the camera distance, or tan(fov/2), by it): the subject grows `rate` per frame
 *  (0.0015-0.0035 = 0.15-0.35 %/f); `punch` raises it for the first n frames with 8 f soft edges */
export const pushK = (f: number, f0: number, rate = 0.0025, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0); let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** creeping push-in during a hold of `frames` frames: total subject scale reached at the end (default 0.25 %/f) */
export const creepK = (frames: number, rate = 0.0025) => Math.exp(rate * Math.max(0, frames));
/** CAS impact kick at time t (s) for kicks [t0 (s), gain]: sign flips every frame, (1 - n/7)^1.5 decay, 0 after 7 f */
export const kickFlip = (t: number, kicks: {t: number; a: number}[], fps = 30) => {
  let a = 0;
  for (const k of kicks) { const n = Math.floor((t - k.t) * fps + 1e-6); if (n >= 0 && n < 7) a += k.a * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5; }
  return a;
};
/** screen offset of one kick unit in px at 1080x1920 (CAS: ~3 px at 720p) */
export const KICK_PX_1080 = 4.5;
