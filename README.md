# Animated Shorts Studio (private)

Vertical 1080x1920 animated story shorts: flat 2D ball-head characters in a 3D toon world, rendered with three.js / @react-three/fiber inside Remotion.

This repo merges two sources:
- **Version Six animated-shorts-kit v2 (premium light)**: the base studio, engine kits, characters, workflow and checks. See `SKILL.md`, `MASTER_PROMPT.md`, `references/01-08`, `code/CODE_README.md`.
- **mromidev/claude-animated-shorts** (MIT, see `vendor/claude-animated-shorts/LICENSE`): vendored untouched in `vendor/`. Its measured style reports, frames and sheets are in `references/cas/`, and the merged targets are in `references/09_CAS_LOOK_TARGETS.md`. Its ink, lens-blur and grade chain is ported as an opt-in post pass (`code/src/engine/post/`), with camera grammar in `code/src/engine/camera/grammar.ts` and QA tools in `code/src/engine/tools/short_qa.py` and `sbs_sheet.py`.

## Quick start
```bash
cd code && npm install
npx remotion studio
VIDEO=03_monalisa REMOTION_LOOK=full npx remotion render src/index.ts Video out/video.mp4
```
CAS post chain (off by default): `--props='{"post":"cas"}'`, `REMOTION_POST=cas`, or `export const POST='cas'` in a video's `look.ts`.
QA after a render: `python3 code/src/engine/tools/short_qa.py video.mp4 qa_out --timeline code/src/videos/<id>/timeline.ts`.

## House rules (override anything in the vendored material)
1080x1920 at 30 fps; subjects at 45-65% of frame height; captions centred, 1-2 words, bold, `#0b0a0c` stroke, y=1480; narration at -14 LUFS; real recorded foley only.

## Videos
`01_example`, `02_chipco`, `03_monalisa` (The Handyman Who Made the Mona Lisa), `_template`.

Reference frames are included for private style study only. Keep this repo private.
