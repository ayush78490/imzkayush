"""
Turn a photo (or an existing piece of pixel art) into a sprite for AYUSH_OS.

    python scripts/pixelize.py <image> [--crop l,t,r,b] [--width 48]
                                      [--colors 16] [--tol 26] [--outline]

Sources with an alpha channel use it directly. Sources without one get their
background removed by flood-filling from the frame edges (tolerance = --tol),
keeping only the largest connected blob.

Prints the sprite rows + palette to paste into src/components/art/sprites.ts,
and writes previews (transparent, and composited on the desktop green) next to
the image.
"""
import argparse
import os
from collections import deque

import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('image')
ap.add_argument('--crop', help='l,t,r,b in source pixels')
ap.add_argument('--width', type=int, default=48)
ap.add_argument('--colors', type=int, default=16)
ap.add_argument('--tol', type=float, default=26, help='background flood-fill tolerance (no-alpha sources)')
ap.add_argument('--outline', action='store_true', help='add a 1px dark outline (art that has none)')
ap.add_argument('--grade', action='store_true', help='warm up purple indoor lighting')
ap.add_argument('--out', default=None)
args = ap.parse_args()

im = Image.open(args.image)
has_alpha = im.mode in ('RGBA', 'LA') or 'transparency' in im.info
im = im.convert('RGBA')
if args.crop:
    im = im.crop(tuple(int(v) for v in args.crop.split(',')))

if has_alpha:  # trim empty margins so the subject fills the sprite
    bbox = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if bbox:
        im = im.crop(bbox)

W = args.width
H = max(1, round(W * im.height / im.width))

rgb = im.convert('RGB').resize((W, H), Image.Resampling.BOX)
a = np.asarray(rgb).astype(int)

if has_alpha:
    alpha = np.asarray(im.getchannel('A').resize((W, H), Image.Resampling.BOX))
    fg = alpha > 128
else:
    # flood fill the background from the top and the upper part of the sides
    seeds = [(0, x) for x in range(W)]
    seeds += [(y, 0) for y in range(int(H * 0.62))]
    seeds += [(y, W - 1) for y in range(int(H * 0.62))]
    bg = np.zeros((H, W), bool)
    q = deque()
    for y, x in seeds:
        if not bg[y, x]:
            bg[y, x] = True
            q.append((y, x))
    while q:
        y, x = q.popleft()
        c = a[y, x]
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and not bg[ny, nx] and np.sqrt(((a[ny, nx] - c) ** 2).sum()) <= args.tol:
                bg[ny, nx] = True
                q.append((ny, nx))
    fg = ~bg
    for _ in range(2):  # drop stray pixels, fill single-pixel holes
        n = np.zeros((H, W), int)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n += np.roll(np.roll(fg, dy, 0), dx, 1).astype(int)
        fg = np.where(n <= 1, False, np.where(n >= 4, True, fg))
    # keep only the largest blob (drops things like screen icons behind the subject)
    seen = np.zeros((H, W), bool)
    best = []
    for sy in range(H):
        for sx in range(W):
            if fg[sy, sx] and not seen[sy, sx]:
                comp, qq = [], deque([(sy, sx)])
                seen[sy, sx] = True
                while qq:
                    y, x = qq.popleft()
                    comp.append((y, x))
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < H and 0 <= nx < W and fg[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True
                            qq.append((ny, nx))
                if len(comp) > len(best):
                    best = comp
    fg = np.zeros((H, W), bool)
    for y, x in best:
        fg[y, x] = True

print('foreground px', int(fg.sum()), 'of', H * W)

graded = a.astype(float)
if args.grade:
    graded *= np.array([1.10, 1.02, 0.86])
    graded = (graded - 128) * 1.14 + 128
graded = np.clip(graded, 0, 255)

pal = Image.fromarray(np.where(fg[..., None], graded, 0).astype('uint8')).convert(
    'P', palette=Image.Palette.ADAPTIVE, colors=args.colors
)
idx = np.asarray(pal)
palette = np.asarray(pal.getpalette()[: args.colors * 3]).reshape(-1, 3)

outline = np.zeros((H, W), bool)
if args.outline:
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        outline |= np.roll(np.roll(fg, dy, 0), dx, 1) & ~fg
    outline[0, :] = outline[-1, :] = False
    outline[:, 0] = outline[:, -1] = False  # never outline against the frame edge

CHARS = 'abcdefghijlmnopqrstuvwxyz0123456789'
rows, used = [], {}
for y in range(H):
    line = ''
    for x in range(W):
        if outline[y, x]:
            line += 'k'
        elif fg[y, x]:
            line += used.setdefault(int(idx[y, x]), CHARS[len(used)])
        else:
            line += '.'
    rows.append(line.rstrip('.') or '.')

body = ''.join(f"  '{r}',\n" for r in rows)
colours = ("  k: '#101512',\n" if args.outline else '') + ''.join(
    f"  {ch}: '#{palette[i][0]:02x}{palette[i][1]:02x}{palette[i][2]:02x}',\n" for i, ch in used.items()
)
ts = f'export const AVATAR: SpriteRows = [\n{body}];\n\nexport const AVATAR_PALETTE: Palette = {{\n{colours}}};\n'

out = args.out or os.path.join(os.path.dirname(os.path.abspath(args.image)), 'sprite')
with open(out + '.ts', 'w', encoding='utf8') as f:
    f.write(ts)

prev = Image.new('RGBA', (W, H), (0, 0, 0, 0))
px = prev.load()
for y in range(H):
    for x in range(W):
        if outline[y, x]:
            px[x, y] = (16, 21, 18, 255)
        elif fg[y, x]:
            r, g, b = palette[int(idx[y, x])]
            px[x, y] = (int(r), int(g), int(b), 255)
big = prev.resize((W * 10, H * 10), Image.Resampling.NEAREST)
big.save(out + '_preview.png')
green = Image.new('RGB', big.size, (47, 158, 99))
green.paste(big, (0, 0), big)
green.save(out + '_on_green.png')
print(f'{W}x{H}, {len(used)} colours -> {out}.ts')
