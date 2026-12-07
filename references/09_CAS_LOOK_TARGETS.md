# CAS look targets — merged from claude-animated-shorts (Version 6 kit, engine CAS merge 2026-12-07)

Source: github.com/mromidev/claude-animated-shorts (MIT, commit e3b817b, "The Bridge That Fell for a Song"). Vendored
untouched in `vendor/claude-animated-shorts/`; its measured reports, style bible, 38 reference frames and 20 contact
sheets are in `references/cas/`. The reference channel is the same "2D cards in a 3D toon world" style we match (Ricks
Clips family). **Private study only: never upload, publish or send the reference frames.**

How to use: same method as `08_PREMIUM_LIGHT.md` — measure ours, compare, fix the biggest column. These are targets,
not settings; the code that implements them is opt-in (`code/src/engine/post/`, `REMOTION_POST=cas` / `--props='{"post":"cas"}'`).
The **user's master directive always wins** over anything below: 1080x1920 30 fps, captions 1–2 words bold with a
#0b0a0c stroke at y=1480, real foley only, −14 LUFS narration, subjects 45–65 % of frame height.

## 1. The merged table (all px at 1080x1920 unless noted)

| Area | CAS measured target (report) | Our kit before the merge | Difference / what to do |
|---|---|---|---|
| **Ink: world lines** | ~3 px EW: depth jumps 3.09 (IQR 2.4–4.5), silhouettes vs sky 3.04, convex creases 2.17, contacts 2.42; nearly constant on screen (3.4 → 2.2 px near → far, NOT perspective-scaled); 74 % of geometry edges carry a line (outlines.md 2.1) | `look/ink.ts` 3.8 → 2.9 px over 1.5–14 m, then `LOOK_PREM.ink` fades it (farOpacity 0.5, gone by 26 m); depth jumps from 1.2 % | Ours fades too early and misses small depth jumps (a frame 4 cm proud of a wall at 6 m = 0.7 %). CAS chain: 3.4 → 2.8 px out to 450 m, depth jumps from 0.4 %. |
| Ink colour | near-black **#0b0a0c** (core luma 0–10 in focus, lighter only through DOF/haze) | #060508 | Practically the same; CAS is the measured value. |
| Ink where | silhouettes, depth jumps, convex creases, object contacts. **No** lines on room-shell concave joins (wall/floor, baseboard) or the horizon. Never on character cards (NOINK layer) | same rules (concaveGain 0, NOINK = 3 for cards) | Same. Contacts: raise `concaveGain` to ~0.5 only for exteriors. |
| Ink order | own pass **before** the lens blur (DOF in the same merged pass erases it) | before the lens (AO > bloom > ink > lens) | Same; CAS also puts bloom after the lens. |
| Painted texture lines | soft tinted bands 3–5 px, core luma ~68, scale with perspective, blur with DOF — painted, not ink | painted in `look/draw.ts` | Keep painted; never ink them. |
| **Character ink** | dark plum #201628–#2f1d28, 5.0 % of head width, thick/thin 2.9–3.5, thickest at bottom-right (~64°), inner lines 0.6–0.9× | Full tier: brush weight thick bottom-right, warm brown-black (04_SHAPE_GUIDE: 2.5–3.2 % HW) | CAS line is ~1.7× heavier and plum. Test before adopting (shape owner). |
| **Colour: day** | median Y' 0.571, mean 0.558, non-ink p5 0.234 (no crushed blacks), black point warm (35,19,20), lit C* p50 34 / p90 55, HSV S mean 0.44, vignette corner/centre 0.86 (grade.md 2) | m3 vs our ref frames: meanLum 0.42 target; Mona Lisa v3 0.35, sat 0.55 (ref 0.47) | Their frames are brighter than our ref set (day only). Use our m3 ref for interiors. |
| Colour: golden | median Y' 0.516, peach horizon #ffd08a, **violet-blue shadows** (a* +19, b* −6, never brown), backlit low sun (az 0–40°, el 3–15°) | golden grade + `GOLDEN_C2` sun #ffb46c, front/side lit | Backlight + violet shadow are lighting jobs, not grade. |
| Colour: interior / night | interior median Y' 0.448, shadows 36 %; night 0.243 | `workshop` tod, MOOD blue | Interiors: compare against the interior column, not day. |
| Grade | gentle S-curve at full strength: day knots [0, .1, .28, .6, .835, .945, 1], sat [1, 1.05, 1], small vignette .12; golden [0, .09, .245, .54, .8, .93, 1], sat [1, 1.12, 1.15], vignette .2 | kit LOOK_GRADE (sat up to 1.4 mids) + hue-aware vibrance + story GRADE_K | CAS grade is calmer; brighter mids (.6). `post/cas_grade.ts`. |
| **Depth: DOF** | on ~1/3 of screen time (CU 42 %, MS 21 %, FS 18 %, WS 24 %); when on, disc radius CU ~12.5, MS ~12, FS ~8, WS ~5.7; bridge values: CU 12–16, MS 10–12, park 7, wides/aerials **0**; focus on the eyes; sharp baseline sigma720 0.33 | every shot blurred: cInf by size × 0.47 → CU 13, MS 8, FS 5.6, WS 3.3, EWS 1.4 | CAS: MS stronger, FS lighter, wides sharp. `casDof` maps ours → CAS; per-shot `dofAt` hook in look.ts. |
| Atmosphere | fog = horizon colour, 25 → 420 m day, 20 → 360 m golden; skyline 40 % toward horizon colour; darkest far pixels lifted to 15 % of horizon | day 16 → 120 m, golden 30 → 170 m | Ours is much denser (small sets). Fine for streets; don't copy blindly. |
| Sky (day) | top ~#5e93d9 (S .54), horizon 1.28× brighter #9fb6e6 | #2f6fd0 → #dfe6ee | Close. |
| Bloom | emissive sources only: threshold **1.0**, intensity .5, 6 levels, radius .6, e-fold 14–21 px @720; white faces never glow | threshold .92, intensity .33 | CAS bloom is off unless something is HDR. |
| Grain | none measured (2.5 % grain made the 2K file 3.6× larger) | overlay noise 0.035 | CAS chain: grain 0. |
| **Camera** | hard cuts only on big jumps; every move a symmetric **smootherstep** glide 18–40 f (attack ≈ release ≈ 10 f), peak ≤ 25 px/f at 720p (median 14); camera moves 65 % of frames; holds creep **0.15–0.35 %/f** (0.6 %/f for ~35 f on punch words); rolls 4–5° over ≥ 18 f; **no hand-held float**; impact kicks flip sign every frame, ~3 px @720, gone in 6–8 f (motion.md) | `ease 'ref'` (peak at ~42 %) for travel, smoothstep for holds; creep = CREEP 2.5 × (push − 1) per setup; micro drift 0.0009 rad; kicks = 9 f sine | Opt-in: `export const CAM_GRAMMAR = {ease: 'smootherstep', kicks: 'flip'}` in takes.ts; `camera/grammar.ts` helpers. Our 03_CAMERA_GRAMMAR (77 % moving, ~1 hard cut/video) agrees. |
| **Characters** | bean head h/w 0.93–0.94 (pointier crown, narrower chin), adults 3.5 head-heights, legs 1.4 HH, stick limbs 0.055 head width, ink-dot hands, eyes 0.26 W apart, **no blush, no eye highlights**, faces luma ~0.93, walk bob 3–7 %, lean 1–7°, step 9–12 f, planted feet, blinks every 0.5–2.3 s lasting 4 f (half/shut/shut/half) | 04_SHAPE_GUIDE: head h:w 0.97–1.08 egg with jaw, per-character shape signatures | Different but compatible families; ours are the user's approved cast. Use CAS numbers for walks and blinks. |
| **Lighting** | day sun az ~75°, el ~48°, side-back; shade/lit on the same surface 0.49–0.52 (ours were 2× too dark); no SSAO darkening (contact = ink + blob shadow); character ground shadow = soft blob away from the sun; heads V 0.97 in every light, side gradient toward the key 0.14 | premium light: shadow area 23 % target, screen-space AO (faces excluded), Full-tier face light | CAS says no AO. The CAS chain turns the kit's AO + subject pool OFF by default (03_monalisa A/B: closer to the reference on meanLum, shadow, black and ink-edge); bring it back with `"cas":{"ao":true}`. |
| Captions | CAS: none | user: 1–2 words, bold, #0b0a0c stroke, centred y = 1480 | **User rule wins** (captions stay). |
| Sound | CAS: synthesized SFX + original march score | user: real foley only, −14 LUFS narration | **User rule wins**; synth audio code stays in vendor/ only. |
| Output | CAS: 2K 1440x2560 (`--scale 1.3333`) | user: 1080x1920 30 fps | **User rule wins.** All post pixel sizes scale by height/1920 anyway. |

## 2. Readability traps (from the CAS verifier rounds) that apply to us
- A prop held by one line that disappears behind a character reads as something else (their swing rope read as a hanging): give hanging/held things two visible supports.
- Props or set dressing closer than ~2 m to the lens become huge cut-off blobs at the frame edge; re-check every prop near a camera after a camera move.
- A foreground object cut by the frame edge must be recognisable or gone (a cut bush reads as a "green ball").
- Flags, uniforms and signs must be period- and country-correct.
- Painted signs lit by a side sun go grey-blue and unreadable: give sign faces an unlit material.
- Golden rim light as an offset outer copy turns hats into picture frames: inner rim only, head/torso only.
- Rails/counters at chest height through characters: raise the lens (~2.5 m) so they cross legs, not torsos.
- Flat holds read as freezes in QA (frozen ≥ 12 f): every hold needs a creeping push-in.

## 3. Gotchas that apply to our engine
- Ink in the same merged effect pass as the DOF gets overwritten: ink must be its own Pass before the blur (both chains do this).
- Every pixel-sized post parameter must scale with output height / 1920 (ink width, CoC, bloom mip chain). R3F clamps dpr ≥ 1, so `--scale 0.5` stills still render a 1080x1920 buffer.
- Remotion writes a silent audio track: when muxing our mix, `-map 0:v:0 -map 1:a:0`.
- Scratch `.ts` files under `out/` or `src/videos/` break `tsc`; name scratch files `.txt`.
- Each Remotion bundle copies `public/` into the temp dir and never deletes it (ours is small, 17 MB, but the temp dir still grows: clean `remotion-webpack-bundle-*` when nothing renders).
- Measurements: mask the caption band (60–80 % of height) before frame statistics; caption outlines are not scene ink.
- The CAS STYLE_BIBLE "ease-out burst" camera claim is wrong (measurement artefact); motion.md's symmetric glide is right.

## 4. First measurement with the CAS chain (03_monalisa, 2026-12-07)
`/workspace/work/m3.py` against our 21 reference frames; same frames, same bundle, kit chain vs `{"post":"cas"}` defaults.

| metric | ref | kit (f0, 900, 1350) | CAS (same) | kit (6 frames: 0, 230, 520, 900, 1350, 1700) | CAS (6) |
|---|---|---|---|---|---|
| meanLum | 0.420 | 0.335 | 0.359 | 0.356 | 0.366 |
| contrast | 0.188 | 0.164 | 0.190 | 0.171 | 0.194 |
| sat | 0.472 | 0.616 | 0.650 | 0.581 | 0.638 |
| shadow<.35 | 0.445 | 0.627 | 0.589 | 0.565 | 0.553 |
| black<.12 | 0.094 | 0.055 | 0.079 | 0.077 | 0.113 |
| ink-edge | 0.032 | 0.012 | 0.017 | 0.015 | 0.022 |
| white>.9 | 0.024 | 0.002 | 0.012 | 0.006 | 0.014 |

Ink-edge +42–47 % but still ~0.7x the reference: the rest is scene contrast (dark warm interiors: black ink on a
luma-0.2 wall is not a "strong edge"), DOF on close-ups (lens off alone: +0.003) and picture frames painted flat on
the wall (no geometry to ink). Saturation is the one column that moves away (CAS grade has no hue-aware vibrance);
`"cas":{"gradeSat":0.68}` brings it to 0.588 on the same 3 frames without changing anything else.
