#!/usr/bin/env python3
# ENGINE tools/sbs_sheet.py - side-by-side review sheet (ported from claude-animated-shorts templates/scripts/sbs_sheet.py, MIT).
# Rows of frames scaled to the same height, each row labelled. Use it for before/after (same frames in both rows) and
# ours-vs-reference sheets. The kit's older tools/sbs.py (one row, 480 px) still works.
# Usage:
#   python3 src/engine/tools/sbs_sheet.py out.jpg --ours a.png b.png --ref r1.jpg r2.jpg [--h 640]
#   python3 src/engine/tools/sbs_sheet.py out.jpg --row "kit post" a.png b.png --row "CAS post" c.png d.png [--h 640] [--cols "f0,f900"]
#   --cols "label1,label2,..."   column captions drawn on every image (e.g. frame numbers)
import sys
from PIL import Image, ImageDraw, ImageFont

args = sys.argv[1:]
if not args or args[0].startswith("--"):
    sys.exit(__doc__ or "usage: sbs_sheet.py out.jpg --ours ... --ref ... | --row LABEL files ...")
out, rows, cur, h, cols = args[0], [], None, 640, []
i = 1
while i < len(args):
    a = args[i]
    if a in ("--ours", "--ref"): rows.append(["OURS" if a == "--ours" else "REF", []]); cur = rows[-1]
    elif a == "--row": rows.append([args[i + 1], []]); cur = rows[-1]; i += 1
    elif a == "--h": h = int(args[i + 1]); i += 1
    elif a == "--cols": cols = args[i + 1].split(","); i += 1
    else: cur[1].append(a)
    i += 1
rows = [r for r in rows if r[1]]
try: font = ImageFont.truetype("DejaVuSans-Bold.ttf", max(14, h // 26))
except Exception: font = ImageFont.load_default()

def row(label, paths):
    ims = [Image.open(p).convert("RGB") for p in paths]
    ims = [im.resize((round(im.width * h / im.height), h), Image.LANCZOS) for im in ims]
    r = Image.new("RGB", (sum(im.width for im in ims) + 8 * (len(ims) - 1), h), "white")
    d = ImageDraw.Draw(r); x = 0
    for j, im in enumerate(ims):
        r.paste(im, (x, 0))
        t = label + (f"  {cols[j]}" if j < len(cols) else "")
        tw = d.textlength(t, font=font)
        d.rectangle([x, 0, x + tw + 12, font.size + 10], fill="black"); d.text((x + 6, 4), t, fill="white", font=font)
        x += im.width + 8
    return r

rs = [row(l, p) for l, p in rows]
W = max(r.width for r in rs)
S = Image.new("RGB", (W, sum(r.height for r in rs) + 16 * (len(rs) - 1)), "white")
y = 0
for r in rs:
    S.paste(r, (0, y)); y += r.height + 16
S.save(out, quality=88)
print(out, S.size)
