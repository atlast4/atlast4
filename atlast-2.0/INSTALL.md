# Install / use Atlast 2.0

Atlast 2.0 is a skill pack, not an app. It has three files:
`SKILL.md` (the skill), `README.md` (what it is, sources, the gate),
`INSTALL.md` (this file). It also needs the two source skills it points
at — the engine and the checker — installed where your agent can read
them. Do not install the raw upstream `cartoon-3d-short` `SKILL.md` as a
second skill; the house wrapper governs.

Prerequisites (all tools): Python 3.9+, ffmpeg (with ffprobe), Node +
Remotion with `@remotion/three` for the engine build. The checker
optionally uses `openai-whisper` for transcription — it brings PyTorch
(several hundred MB) plus a 140 MB model on first run; install it only
if the user says yes, otherwise run the checker without `--transcribe`
and the script patterns are skipped.

## 1. Claude Code

This is the native route — the two source skills were built for it.

```bash
# Atlast 2.0 itself (copy or link the pack folder)
mkdir -p ~/.claude/skills
cp -r ~/workspace/atlast-2.0 ~/.claude/skills/atlast-2.0
# or: ln -s ~/workspace/atlast-2.0 ~/.claude/skills/atlast-2.0

# The two source skills it points at (if not already installed)
ln -s ~/workspace/custom-skills/claude-animated-shorts ~/.claude/skills/claude-animated-shorts
ln -s ~/workspace/custom-skills/ricks-clips-check ~/.claude/skills/ricks-clips-check
```

Start a new session, then say, for example:

> Use Atlast 2.0 and make a short about [topic]. Here is my reference
> image: [attach it].

The agent follows `SKILL.md` in order: reference first, live top-10
study, script, build, checker, hold below 22 of 24.

Checker by hand, from the checker folder:

```bash
python3 scripts/measure.py my_video.mp4 --out gauge-my_video --transcribe
python3 scripts/compare.py gauge-my_video
```

`gauge-my_video/report.md` is the measured report; `to_judge.md` lists
the patterns that need an eye.

## 2. VS Code

VS Code has no single native "skills" folder that all agents share, so
install Atlast 2.0 as a workspace skill and point the agent at it.

1. Copy the pack into your project, e.g. `.agent/skills/atlast-2.0/`
   (or `.github/skills/atlast-2.0/`, depending on the agent you use in
   VS Code), with `SKILL.md` at that path.
2. Copy or link the two source skills the same way:
   `.agent/skills/claude-animated-shorts/` and
   `.agent/skills/ricks-clips-check/` — or keep them in place and give
   the agent their absolute paths from `SKILL.md`.
3. Start a new chat / agent session in that workspace and paste:
   > Follow `.agent/skills/atlast-2.0/SKILL.md` exactly, in order. Ask
   > me for the reference image first. Do not skip the live top-10
   > study, and do not send anything below 22 of 24 checker checks.
4. Attach the reference image in that same chat.

If your VS Code agent supports a global skills folder, put the pack
there instead and skip step 1 — the instruction in step 3 stays the same.

## 3. Antigravity (Google)

Antigravity does not install Claude Code skills natively either. Use
the prompt-pack route:

1. Copy the whole `SKILL.md` into a file your Antigravity project can
   read, e.g. `docs/atlast-2.0-SKILL.md` in the project, plus the two
   source skills' `SKILL.md` files alongside it
   (`docs/claude-animated-shorts-SKILL.md`,
   `docs/ricks-clips-check-SKILL.md`) — or paste their paths if they
   are already in the project.
2. At the start of the task, paste this instruction (with the reference
   image attached):
   > Follow `docs/atlast-2.0-SKILL.md` exactly, in order. This is a
   > standing instruction for this project: ask me for the reference
   > image first, lock character + background as stills and wait for my
   > approval before any paid clip, study
   > https://www.youtube.com/@RicksClips3000/shorts live (top 10
   > Shorts) before writing the script, build with the
   > claude-animated-shorts engine, then run the ricks-clips-checker
   > and hold below 22 of 24 checks in range.
3. Re-paste the instruction at the start of each new Antigravity
   session for this project — it does not persist as a skill between
   sessions unless you save it as a project rule / agent instruction in
   Antigravity, if your version offers that. If it does, save the same
   text there.
4. Run the checker by hand (commands in §1 above) — Antigravity will
   not run the checker's Python scripts for you unless you ask it to
   run those exact commands in a terminal, and it must read
   `report.md` + `to_judge.md` before judging.

Note: keep the same house rules in Antigravity — real recorded SFX
only, no synthesised SFX, no paid clip before character approval.

## 4. Gemini

**Gemini has no native skill install.** There is no skills folder to
copy this into, and pasting the file does not install it. Use the
prompt-pack import route instead:

1. Open a new Gemini chat (or a Gem — a Gem is the closest thing to a
   saved skill: create a Gem, paste the whole `SKILL.md` as its
   instructions, and name it `Atlast 2.0`).
2. In the chat / Gem, attach the reference image first and paste:
   > Follow the Atlast 2.0 instructions pasted above exactly, in
   > order. Ask me for the reference image first if I have not sent
   > one. Lock character + background as stills and wait for my
   > approval before any paid clip. Study
   > https://www.youtube.com/@RicksClips3000/shorts live (top 10
   > Shorts) before writing the script. Build with the
   > claude-animated-shorts engine. Then run the ricks-clips-checker
   > and hold below 22 of 24 checks in range — never send uncompared.
3. Gemini cannot run the checker's Python scripts or the Remotion
   build itself. Use Gemini for the study, research, script and
   stills review; run the build and the checker on this machine
   (Claude Code / terminal, commands in §1 above) and paste the
   checker's `report.md` back into Gemini for the judged-patterns pass
   if you want its help there — the final hold / send call stays with
   the human, against the three counts.
4. Re-paste the `SKILL.md` (or reopen the Gem) for each new story —
   Gemini does not carry it across chats.

## After installing anywhere

Check the install before using it on a real story:

- [ ] `SKILL.md` opens and names Atlast 2.0, the four steps in order,
      and the 22-of-24 hold.
- [ ] The engine skill and the checker skill are reachable at the
      paths `SKILL.md` gives.
- [ ] `ffmpeg` and Python 3.9+ are available for the checker.
- [ ] No paid clip is made until the character + background stills
      are approved in the user's words.
