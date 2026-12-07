---
name: atlast-2.0
description: Combined skill — make a vertical animated story short in the Ricks Clips style, then prove it against the Ricks Clips checker before sending it. Workflow in order: (1) ask for the reference / quality image first and lock character + background as stills per script beat, with user approval before any paid clip; (2) study https://www.youtube.com/@RicksClips3000/shorts live, take the top 10 Shorts, analyse their shots, do research, then write the script to match; (3) build with the claude-animated-shorts engine (three.js in Remotion); (4) run ricks-clips-checker and HOLD below 22 of 24 measured checks in range — fix or hold, never send uncompared. Use whenever someone asks to make a Ricks-style animated short, or to combine the animated-shorts engine with the Ricks checker.
---

# Atlast 2.0

One skill, two sources, one gate. It makes the short **and** proves it
matches the reference style before anyone sees it.

## Sources (do not re-install them separately)

- **Engine — `mromidev/claude-animated-shorts`** (MIT)
  `https://github.com/mromidev/claude-animated-shorts`
  House wrapper on this machine:
  `~/workspace/custom-skills/claude-animated-shorts/`
  Pristine upstream clone (read-only reference):
  `~/workspace/user/files/ig-skills-source/claude-animated-shorts/`
  Upstream skill name inside that repo is `cartoon-3d-short`. Do **not**
  copy its raw `SKILL.md` in as a second skill. The house wrapper governs.
- **Checker — `Beerwerd/ricks-clips-checker`** (skill #437)
  `https://github.com/Beerwerd/ricks-clips-checker`
  Installed skill on this machine:
  `~/workspace/custom-skills/ricks-clips-check/`
  It measures a vertical video against ten real Ricks Clips Shorts
  (13,852 frames, 164 shots): 24 measured checks (light, colour, motion,
  timing, sound) plus 183 style patterns — 30 decided by measure, the rest
  judged from stills, frame strips and the transcript.

## House rules that override everything in this pack

- **Character-first, before any paid clip.** Build the character sheet and
  the background template as still images first. Send them to the user and
  wait for approval in plain words before spending any paid credit on a
  video clip. An unapproved template is unapproved even if it looks close.
  Name the story, engine, number of clips and cost per clip when asking.
  If the character is rejected, set those clips aside, name the credits
  already spent, rebuild only the template, and ask again.
- **Reference / quality image first.** Ask for it before writing the
  script. Copy the character from it and change only the outfit for the
  story — keep face, proportions, head size and line style exactly as the
  reference shows. Check the template side by side against the reference
  and list every mismatch before asking for approval.
- **Synthesised SFX are banned.** Never use the upstream
  code-synthesised SFX (`sfx_gen.py` / `sfx.py`). All sound effects come
  from the real recorded bank at
  `~/workspace/motion-graphics-studio/audio/sfx-bank/` (licences in its
  `CREDITS.md`). The upstream original march score generator is an
  original composition, not an SFX fake — usable, and disclosed on delivery
  when used.
- **Original story only.** Facts must be researched and real; story,
  characters and voice are always our own. Reference-channel material is
  style study only — never copy its scripts, characters or shots, never
  name it in the video. English only. No captions or labels in the video.
- **The gate.** HOLD below **22 of 24** measured checks in range (the
  house 92% gate). The checker itself reports counts, not a single
  percentage — never claim a percentage from the checker. Report the
  counts exactly as the checker gives them: "N of 24 checks inside their
  range", "N of M measured patterns hold", "N of M judged patterns hold".
  Never call a video close on the numbers alone: a bland build can pass
  the measured checks and still look like another channel beside the
  original. The judged patterns decide that part.

## Workflow — do the steps in this order, do not skip ahead

### Step 1 — Ask for the reference / quality image, lock character + background

1. Ask the user for the reference image / quality image for this story.
   If none is sent, ask again — do not invent a character in words when a
   reference exists, and do not start the script until the reference is in.
2. Build the character sheet and one background template per script beat
   as stills. Different background per beat — never reuse one background
   across beats, and never reuse a background from another film.
3. Compare each still side by side with the reference, list every
   mismatch, fix the mismatches, and send the stills for approval.
4. Record the approval: file path of the approved template + the user's
   exact words. No paid clip until that approval exists.

### Step 2 — Study the live channel, then write the script

Do this live, at use time — do not reuse an old study, and do not write
the script from memory of the style.

1. Open `https://www.youtube.com/@RicksClips3000/shorts` and list what is
   actually posted there now. Take the **top 10 Shorts** (by views, as
   shown on the channel at that time) and record title, link, views and
   posted date for each.
2. Analyse their shots: shot length, dissolves vs cuts, camera motion
   (theirs almost never stops — at rest about 8% of shot time), light,
   colour, held frames, narration pace (about 3.9 words/second in the
   reference research), hook in the first 2 seconds, escalation, and how
   each film ends (callback, no subscribe pill).
3. Do the research for this story's facts from real sources (Wikipedia /
   primary sources where possible). Record what was checked and what
   changed in the script because of it. A fact the research contradicts
   is fixed in the script, not argued with.
4. Only then write the script, to match what the top 10 actually do:
   ~55–70 seconds, about 60 seconds spoken, one-line absurd hook →
   setting → escalation → snap → deadpan Luckily/Unluckily → one physics
   idea via an everyday analogy → consequence/rule → callback twist.
   One steady narrator tone. No captions in the video.
5. Send the script for approval before building. The script, character
   and background are all locked before any build or paid clip.

### Step 3 — Build with the claude-animated-shorts engine

Follow the house wrapper
(`~/workspace/custom-skills/claude-animated-shorts/SKILL.md`), not the
raw upstream `SKILL.md` on its own:

- Format: vertical 1080×1920, 30 fps, ~55–70 s. Flat 2D bean-head
  cartoon character cards with plum ink outlines, inside a painted 3D
  town/world (three.js in Remotion) with black ink post pass, lens
  blur / depth of field, gliding cameras.
- Build the shot plan, then stills first. Check the stills frame by
  frame against the reference frames / sheets in the pristine clone's
  `references/` before rendering — still-frame check before rendering.
- Render, then mix sound: real recorded SFX only, original march score
  if used (disclosed). Measure loudness; the reference band is about
  −14 LUFS.
- Known build gap: the upstream bridge template loads Kenney CC0 kit
  GLBs from the Remotion project's `public/` folder (~1.3 GB) — those
  assets are **not** in the repo. Fetch the Kenney CC0 kits from
  kenney.nl or replace the props procedurally.
- Set `REMOTION_TMP` to a folder on a big drive. Every Remotion bundle
  copies `public/` into the temp folder.

### Step 4 — Run the checker, hold below 22 of 24

Use the installed checker skill
(`~/workspace/custom-skills/ricks-clips-check/SKILL.md`) — read it in
full at use time; the summary below does not replace it.

1. Measure (from the checker folder):
   ```bash
   python3 scripts/measure.py VIDEO --out gauge-NAME --transcribe
   ```
   Leave out `--transcribe` only if whisper is not installed and the
   user said no to installing it (it brings PyTorch, several hundred MB,
   plus a 140 MB model on first run) — then the script patterns are
   skipped and the report says so. Video must be vertical (9:16).
   Pass the shot list if known (`--shots 0,3.2,7.9` or `--shots cuts.txt`).
2. Compare:
   ```bash
   python3 scripts/compare.py gauge-NAME
   ```
   This writes `report.md`, `report.json` and `to_judge.md` next to the
   video (never into the skill folder).
3. Judge the rest: work through `to_judge.md` pattern by pattern from
   the stills, frame strips and transcript, and write
   `gauge-NAME/judged.md`, one line per pattern (`P061 | yes/no/does not
   apply | what you saw, with shots and times`). Sound patterns go to
   the maker's ears — do not judge them yourself.
4. Answer with the three counts, biggest differences first, measured
   and judged differences kept apart, with the evidence and the shots
   where each shows. Then say briefly what is already like theirs.
5. **Gate:** if fewer than **22 of 24** measured checks are inside their
   range, **HOLD**. Do not send the video, do not send the sheet, do
   not claim it is done. Fix the biggest differences first (or hold for
   the user's fix-or-hold call) and re-measure. Even at 22 of 24 or
   above, if the judged patterns say it does not look like the
   reference, hold and say so — numbers alone never clear it.

## What "done" means

- Reference image received, character + per-beat backgrounds locked as
  stills, approved in the user's words, approval recorded.
- Live top-10 study done and recorded, facts researched, script written
  to match and approved.
- Short built with the engine, stills checked before render, real SFX only.
- Checker run, report + judged patterns on file, **22 of 24 or more**
  measured checks in range, judged patterns not contradicting the
  numbers — and only then sent.
