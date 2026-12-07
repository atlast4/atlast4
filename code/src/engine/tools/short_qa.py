#!/usr/bin/env python3
# ENGINE tools/short_qa.py - frame-by-frame QA of a rendered vertical short (ported from claude-animated-shorts
# templates/scripts/short_qa.py, MIT; adapted to the kit's rules and paths).
#
# Checks EVERY frame (decoded at 180x320, streamed, so a 60 s short needs ~40 MB of RAM):
#   specs     1080x1920, 30 fps (kit directive); flags anything else
#   loudness  EBU R128 integrated / LRA / true peak; FAIL when integrated is not -14 LUFS +-1 (narration mix rule)
#   black     mean luma < 0.04 (unplanned)            white   mean luma > 0.93 (unplanned: not a FLASH)
#   frozen    >= 12 identical frames in a row (every hold must creep, 03_CAMERA_GRAMMAR / CAS motion.md)
#   pops      frame-diff spike > 3x the local median (+1) that is not a planned cut / flash / crossfade
#   silences  audio gaps >= 0.3 s under -45 dB (info)
# plus per-shot luma / contrast / saturation medians and 2 s contact sheets (10 x 6 frames, frame numbers burned in).
#
# Usage (python3 with numpy + PIL; in the Hark sandbox: PYTHONPATH=/workspace/shorts/pylib):
#   python3 src/engine/tools/short_qa.py <video.mp4> <outdir> [--timeline src/videos/<id>/timeline.ts]
#                                        [--shots shots.json] [--flash 1544,1548] [--lufs -14] [--no-sheets]
#   --timeline  reads SHOT_START from the story's timeline.ts: every shot start is a planned cut
#   --shots     CAS format: {"shots":[{"id":1,"a":0,"b":130},...], "flash":[a,b], "xfade":[[a,b],...], "planned":[[a,b],...]}
#   --flash     extra planned frames a,b (inclusive range; repeatable) e.g. the takes.ts FLASHES / white flashes
# Exit code 1 when a hard check fails (specs, loudness, black, white, frozen, pops), else 0. Report: <outdir>/report.md
import argparse, json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("video"); ap.add_argument("out")
ap.add_argument("--timeline"); ap.add_argument("--shots")
ap.add_argument("--flash", action="append", default=[])
ap.add_argument("--lufs", type=float, default=-14.0); ap.add_argument("--lufs-tol", type=float, default=1.0)
ap.add_argument("--width", type=int, default=1080); ap.add_argument("--height", type=int, default=1920); ap.add_argument("--fps", type=float, default=30.0)
ap.add_argument("--no-sheets", action="store_true")
A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
R, FAIL = [], []

# ---- planned edits ----
shots, planned = [], set()
if A.shots:
    meta = json.load(open(A.shots))
    shots = meta.get("shots", [])
    for a, b in meta.get("xfade", []) + meta.get("planned", []) + ([meta["flash"]] if "flash" in meta else []):
        planned.update(range(a - 1, b + 1))
if A.timeline:
    src = open(A.timeline, encoding="utf-8").read()
    m = re.search(r"SHOT_START[^=]*=\s*(\{[^}]*\})", src)
    if m:
        st = sorted(((k, int(float(v))) for k, v in re.findall(r"[\"']?([A-Za-z_$][\w$]*)[\"']?\s*:\s*(-?[\d.]+)", m.group(1))), key=lambda kv: kv[1])
        for i, (name, a) in enumerate(st):
            b = st[i + 1][1] if i + 1 < len(st) else 10 ** 9
            shots.append({"id": name, "a": int(a), "b": int(b)})
for s in shots:
    planned.update((s["a"] - 1, s["a"], s["a"] + 1))
for fl in A.flash:
    a, b = (int(x) for x in fl.split(","))
    planned.update(range(a - 1, b + 2))

# ---- specs + audio ----
pr = json.loads(run("ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration", "-of", "json", A.video).stdout)
v = next(s for s in pr["streams"] if s["codec_type"] == "video")
au = [s for s in pr["streams"] if s["codec_type"] == "audio"]
num, den = (int(x) for x in v["r_frame_rate"].split("/"))
fps = num / den
R.append(f"SPECS {v['width']}x{v['height']} {fps:g} fps, {v.get('nb_frames')} frames, {float(pr['format']['duration']):.3f} s; audio: "
         + (", ".join(f"{s['codec_name']} {s['sample_rate']} Hz {s['channels']}ch" for s in au) if au else "NONE"))
if (v["width"], v["height"]) != (A.width, A.height) or abs(fps - A.fps) > 0.01:
    FAIL.append(f"specs {v['width']}x{v['height']}@{fps:g} != {A.width}x{A.height}@{A.fps:g}")
if au:
    e = run("ffmpeg", "-nostats", "-i", A.video, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-").stderr
    tail = e[e.rfind("Summary:"):]
    I = [l.strip() for l in tail.splitlines() if l.strip().startswith(("I:", "LRA:", "Peak:"))]
    R.append("LOUDNESS " + " | ".join(I))
    mI = re.search(r"I:\s*(-?[\d.]+)\s*LUFS", tail)
    if mI and abs(float(mI.group(1)) - A.lufs) > A.lufs_tol:
        FAIL.append(f"loudness {mI.group(1)} LUFS != {A.lufs:g} +-{A.lufs_tol:g}")
    e = run("ffmpeg", "-nostats", "-i", A.video, "-map", "0:a:0", "-af", "silencedetect=n=-45dB:d=0.3", "-f", "null", "-").stderr
    R.append("SILENCES " + ("; ".join(l.split("] ")[-1] for l in e.splitlines() if "silence_" in l) or "none"))
else:
    R.append("LOUDNESS no audio stream"); FAIL.append("no audio")

# ---- frames (streamed) ----
W, H = 180, 320
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", A.video, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
FS = W * H * 3
Wl = np.array([0.2126, 0.7152, 0.0722], np.float32)
stats = {k: [] for k in ("mean", "std", "p2", "p98", "sat")}
diff, prev, sheet, n = [], None, [], 0
cw, chh = 108, 192
def flush_sheet(k0, fr):
    if A.no_sheets or not fr: return
    S = Image.new("RGB", (cw * 10, chh * 6), "black"); d = ImageDraw.Draw(S)
    for j, im in enumerate(fr):
        x, y = (j % 10) * cw, (j // 10) * chh
        S.paste(Image.fromarray(im).resize((cw, chh)), (x, y))
        d.rectangle([x, y, x + 34, y + 12], fill="black"); d.text((x + 2, y + 1), str(k0 + j), fill="yellow")
    S.save(os.path.join(A.out, f"sheet_{k0:04d}.jpg"), quality=85)
while True:
    b = p.stdout.read(FS)
    if len(b) < FS: break
    F = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    f32 = F.astype(np.float32) / 255
    L = f32 @ Wl
    mx, mn = f32.max(-1), f32.min(-1)
    sat = np.where(mx > 0.06, (mx - mn) / np.maximum(mx, 1e-6), 0)
    stats["mean"].append(L.mean()); stats["std"].append(L.std()); stats["p2"].append(np.percentile(L, 2)); stats["p98"].append(np.percentile(L, 98)); stats["sat"].append(sat.mean())
    if prev is not None: diff.append(np.abs(F.astype(np.int16) - prev).mean())
    prev = F.astype(np.int16)
    sheet.append(F.copy())
    if len(sheet) == 60: flush_sheet(n - 59, sheet); sheet = []
    n += 1
flush_sheet(n - len(sheet), sheet)
p.wait()
stats = {k: np.array(v_) for k, v_ in stats.items()}
diff = np.array(diff)
med = np.array([np.median(diff[max(0, i - 8):i + 9]) for i in range(len(diff))])
pops = [i + 1 for i in range(len(diff)) if diff[i] > 3 * med[i] + 1.0 and (i + 1) not in planned]
black = [i for i in range(n) if stats["mean"][i] < 0.04 and i not in planned]
white = [i for i in range(n) if stats["mean"][i] > 0.93 and i not in planned]
frozen, rs = [], None
for i in range(len(diff)):
    if diff[i] < 0.02: rs = i if rs is None else rs
    else:
        if rs is not None and i - rs >= 12: frozen.append((rs, i))
        rs = None
if rs is not None and len(diff) - rs >= 12: frozen.append((rs, len(diff)))
R.append(f"FRAMES {n}; black {black[:20]}; unplanned white {white[:20]}; frozen spans >=12f {frozen[:20]}")
R.append(f"POPS (unplanned frame-diff spikes > 3x local median): {pops[:40]}")
if len(diff): R.append(f"MOTION mean diff {diff.mean():.2f}; frames with diff<0.3 (held): {int((diff < 0.3).sum())} ({(diff < 0.3).mean() * 100:.0f}%)")
for name, lst in (("black", black), ("white", white), ("frozen", frozen), ("pops", pops)):
    if lst: FAIL.append(f"{name}: {len(lst)} ({lst[:6]})")

R.append("\nPER SHOT  (luma mean / std / p2 / p98 / saturation mean, medians over the shot)")
for s in shots or [{"id": 0, "a": 0, "b": n}]:
    a, b = s["a"], min(s["b"], n)
    if a >= b: continue
    R.append(f"  shot {str(s['id']):>9} f{a}-{b - 1}: " + " / ".join(f"{np.median(stats[k][a:b]):.3f}" for k in ("mean", "std", "p2", "p98", "sat")))
np.savez(os.path.join(A.out, "perframe.npz"), diff=diff, **stats)
R.append("\nRESULT " + ("PASS" if not FAIL else "FAIL: " + "; ".join(FAIL)))
open(os.path.join(A.out, "report.md"), "w", encoding="utf-8").write("\n".join(R) + "\n")
print("\n".join(R))
sys.exit(1 if FAIL else 0)
