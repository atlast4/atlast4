# Atlast 2.0

One combined skill pack: **make a vertical animated story short in the
Ricks Clips style, then prove it against the Ricks Clips checker before
sending it.**

It does not replace the two source skills — it wires them together in one
workflow, in order, with one gate at the end.

## Workflow

1. **Reference first, character-first.** Ask for the reference / quality
   image, build the character sheet and one background template per
   script beat as stills, and get the user's approval in plain words
   before any paid clip.
2. **Study live, then write.** Study
   https://www.youtube.com/@RicksClips3000/shorts live, take the top 10
   Shorts, analyse their shots, do the research, then write the script
   to match what the top 10 actually do.
3. **Build.** Build with the claude-animated-shorts engine — flat 2D
   bean-head characters with ink outlines in a painted 3D town, three.js
   inside Remotion, ~55–70 s vertical (1080×1920, 30 fps). Stills checked
   before rendering.
4. **Check and hold.** Run ricks-clips-checker and **HOLD below 22 of 24**
   measured checks in range. Fix or hold — never send uncompared.

Full instructions: [`SKILL.md`](SKILL.md). Install / use in Claude Code,
VS Code, Antigravity and Gemini: [`INSTALL.md`](INSTALL.md).

## Sources and credits

| Part | Source | Licence / note |
|---|---|---|
| Engine | [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) — "Free Claude skill: viral animated story shorts (2D characters in a 3D world) with three.js + Remotion" | MIT. Upstream skill name `cartoon-3d-short`. Proven on "The Bridge That Fell for a Song" (67 s, 1831 Broughton bridge). House wrapper on this machine: `~/workspace/custom-skills/claude-animated-shorts/`; pristine clone: `~/workspace/user/files/ig-skills-source/claude-animated-shorts/` |
| Checker | [Beerwerd/ricks-clips-checker](https://github.com/Beerwerd/ricks-clips-checker) — agent skill that judges how close a vertical video is to the Ricks Clips Shorts | Measures against ten real Ricks Clips Shorts (13,852 frames, 164 shots): 24 measured checks + 183 style patterns. Installed skill on this machine: `~/workspace/custom-skills/ricks-clips-check/` (skill #437) |
| Reference channel | [@RicksClips3000](https://www.youtube.com/@RicksClips3000/shorts) | Style study only — never copy its scripts, characters or shots |

This pack copies **neither** source repo wholesale. It is a new
`SKILL.md` that points at the two installed skills and states the
combined workflow and the house rules. The raw upstream
`cartoon-3d-short` `SKILL.md` is deliberately **not** included as a
second skill — the house wrapper governs.

## The 92% gate

HOLD below **22 of 24 measured checks in range** — that is the house 92%
gate (22 ÷ 24). The checker itself reports counts, not a single
percentage, so report its counts exactly as it gives them:

- "N of 24 checks inside their range"
- "N of M measured patterns hold"
- "N of M judged patterns hold"

Never claim a percentage from the checker, and never call a video close
on the numbers alone — a bland build can pass the measured checks and
still look like another channel beside the original. The judged patterns
decide that part.

## House rules (short version)

- Character + background locked as stills and approved before any paid clip.
- Reference image first; copy the character, change only the outfit.
- Synthesised SFX are banned — real recorded SFX only. The upstream
  original march score is usable and is disclosed on delivery when used.
- Original story, researched facts, English only, no captions in the video.
- No paid credits are spent by building this pack. No live YouTube study
  was run while building it — the study happens live, at use time.

## Status

- Local pack only. **Not pushed to GitHub.** No GitHub repo was created
  for Atlast 2.0 in this build.
- Built 2026-12-07 from the two installed skills listed above.
