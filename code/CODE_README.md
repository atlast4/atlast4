# Reference code — a working mini studio (Three.js + @react-three/fiber + Remotion, TypeScript)
Tested: installs, type-checks, passes the checkers and renders the example video.

## Run it
1. Install Node.js (LTS) from nodejs.org.
2. Mac: double-click `render.command` (installs once, runs the checks, asks LIGHT: Lite / Full / Both, renders to `out/`).
   Any OS: `npm install` → `npm run gates` → `npm run still` (one frame, Lite) / `npm run still:full` → `npm run preview` / `npm run preview:full`.
   Windows: set the light with `set REMOTION_LOOK=full` before the npx command.
3. Edit live: `npm run studio`.
Rendering happens on your own computer (fast). Don't render on a cloud machine.

## Make your own video
Copy `src/videos/01_example` to `src/videos/02_my_story`, then edit:
timeline.ts (words + shots; generated from your voice with `src/engine/tools/timeline.py`), stage.ts (who stands where),
takes.ts (camera), set.tsx (which sets/props), look.ts (story mood). Then run render.command and pick it.

| path | what |
|---|---|
| src/engine/chars/charparts.ts | 20 characters (LOOKS, SHAPES), body parts, faces, 16 expressions |
| src/engine/chars/rig.tsx | character rig: poses, walk, grips (cart handle), carrying, gaze, mouth |
| src/engine/kits/grocery/store.tsx | grocery interior + shop front + shopping cart + extras |
| src/engine/kits/downtown/* | 1930s street block (28 shops), cars, parking meters, street clock |
| src/engine/look/draw.ts | procedural textures (brick, tiles, wallpaper, signs, labels, coins, clock…) |
| src/engine/look/look.ts, premium.ts, ink.ts | Premium light + colour (Lite): sun shadows over the whole frame, grade, sunsets, AO (off on faces), outlines |
| src/engine/chars_full/* | Full light: sun-following ball face shading, brush line weight, wedge brows, black glasses (swapped in when REMOTION_LOOK=full) |
| src/engine/render/Video.tsx | Render: lights, post chain (AO > bloom > ink > lens > tone > colour > grade > grain), captions |
| src/engine/core/* | clock (shots/words → frames), staging (paths, cars, seats, auto-gaze) |
| src/engine/camera/* | framing solver + continuous camera "takes" |
| src/engine/check/* | logic checker, framing checker, hard gates |
| src/engine/tools/* | timeline.py (voice words → timeline), sheet.py (contact sheets), align.py, sbs.py, **sbs_sheet.py** (labelled before/after rows), **short_qa.py** (every-frame QA + loudness), stills_bundle.mjs (many stills from one bundle; `PROPS='{...}'` = input props) |
| src/engine/post/* | **opt-in CAS post chain** (from claude-animated-shorts): cas.ts (switch + options + DOF map), CasPost.tsx (composer), cas_ink.ts, cas_lens.ts, cas_grade.ts |
| src/engine/camera/grammar.ts | CAS camera grammar helpers (smootherstep glide, push/creep, flip kicks) + opt-in `CAM_GRAMMAR` for the solver camera |
| src/engine/types/r3f-jsx.d.ts | type shim: R3F 8 JSX elements under @types/react 19 (types only) |

Light tiers: see `../references/08_PREMIUM_LIGHT.md`.

## Opt-in CAS post chain (merged from claude-animated-shorts, MIT; see `../references/09_CAS_LOOK_TARGETS.md`)
Off by default: every existing video renders exactly as before (checked: kit-chain stills from the new bundle match the old
bundle within the renderer's own run-to-run noise). Turn it on in one of three ways (first match wins):
1. Per render: `--props='{"post":"cas"}'` (`"kit"` forces it off). With stills_bundle: `PROPS='{"post":"cas"}' node src/engine/tools/stills_bundle.mjs ...`
2. Per bundle: `REMOTION_POST=cas npx remotion render src/index.ts Video out/x.mp4` (baked in at bundle time by remotion.config.ts).
3. Per video: `export const POST = 'cas';` in `src/videos/<id>/look.ts` (or `POST = {mode: 'cas', ...overrides}`).

Chain: [kit AO + subject pool, off by default: `"cas":{"ao":true}`] → CAS ink (#0b0a0c, ~3 px, own pass) → lens pre → lens main → bloom (threshold 1.0) →
NEUTRAL tone map → CAS grade. Every pixel size is given at 1080x1920 and scales with output height / 1920.
Tune per render (deep-merged over `CAS_DEFAULT` in post/cas.ts), e.g.
`--props='{"post":"cas","cas":{"ao":true,"grade":"kit","lens":{"scale":0.8},"ink":{"widthNear":3.6,"concaveGain":0.5}}}'`.
Per-shot DOF: `export const dofAt = (rt, shot, d) => (shot === 'hook' ? {cInf: 0} : undefined);` in look.ts (d = CAS default).
A/B switches still work in the CAS chain: `exp` = noink / nolens / nobloom / nograde.
Camera grammar (separate opt-in): `export const CAM_GRAMMAR = {ease: 'smootherstep', kicks: 'flip'};` in the story's takes.ts.

## QA a finished render (every frame)
`python3 src/engine/tools/short_qa.py out/video.mp4 out/qa --timeline src/videos/<id>/timeline.ts [--flash a,b]`
→ specs (1080x1920@30), loudness (fails unless −14 LUFS ±1), black / unplanned white / frozen ≥12 f / pop frames,
per-shot stats, 2 s contact sheets, `out/qa/report.md`; exit code 1 on a hard failure.
Before/after sheet: `python3 src/engine/tools/sbs_sheet.py out/sbs.jpg --row "kit" a.png b.png --row "CAS" c.png d.png --cols "f0,f900"`.
(Hark sandbox: prefix python with `PYTHONPATH=/workspace/shorts/pylib`.)

## Type check
`npx tsc --noEmit -p src/videos/<id>/tsconfig.json` (0 errors for every video since the CAS merge; root tsconfig has `"types": ["node"]`, TypeScript 7 no longer adds it by default).
