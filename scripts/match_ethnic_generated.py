from pathlib import Path
import json
import colorsys
from PIL import Image

ROOT = Path(r"C:\Users\aruns\Downloads\Meesho\Meesho")
GENERATED = Path(r"C:\Users\aruns\.codex\generated_images\01a22baa-2c5d-7ef0-8b81-9dc9d1e5787b")
OUT = ROOT / "public" / "assets" / "products"

seeds = json.loads((ROOT / "src" / "data" / "productSeeds.json").read_text())
ids = [s["id"] for s in seeds if s["category"] == "women-ethnic"]
sheets = sorted(GENERATED.glob("*.png"), key=lambda p: p.stat().st_mtime)[-len(ids):]
if len(sheets) != len(ids):
    raise SystemExit(f"expected {len(ids)} generated sheets, found {len(sheets)}")

def signature(path, layout):
    image = Image.open(path).convert("RGB")
    w, h = image.size
    if layout == "cover":
        boxes = [(0, 0, w // 3, h), (w // 3, 0, 2 * w // 3, h), (2 * w // 3, 0, w, h)]
    else:
        boxes = [(0, 0, w // 2, h // 2), (w // 2, 0, w, h // 2), (0, h // 2, w // 2, h)]
    output = []
    for box in boxes:
        crop = image.crop(box).resize((48, 48))
        pixels = []
        for r, g, b in crop.getdata():
            hvalue, saturation, value = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if saturation > 0.18 and value < 0.96:
                pixels.append((r, g, b))
        if not pixels:
            pixels = list(crop.getdata())
        output.append(tuple(sum(pixel[i] for pixel in pixels) / len(pixels) for i in range(3)))
    return output

cover_sigs = {pid: signature(OUT / f"{pid}-1.jpg", "cover") for pid in ids}
sheet_sigs = {str(path): signature(path, "sheet") for path in sheets}

def score(a, b):
    return sum(abs(a[i][j] - b[i][j]) for i in range(3) for j in range(3))

pairs = sorted((score(cover_sigs[pid], sig), pid, path) for pid in ids for path, sig in sheet_sigs.items())
used_ids, used_paths, matches = set(), set(), {}
for value, pid, path in pairs:
    if pid not in used_ids and path not in used_paths:
        matches[pid] = path
        used_ids.add(pid)
        used_paths.add(path)
if len(matches) != len(ids):
    raise SystemExit(f"matched {len(matches)} of {len(ids)} products")

for pid in ids:
    image = Image.open(matches[pid]).convert("RGB")
    w, h = image.size
    boxes = [(0, 0, w // 2 - 6, h // 2 - 6), (w // 2 + 6, 0, w - 6, h // 2 - 6), (0, h // 2 + 6, w // 2 - 6, h - 6)]
    for index, box in enumerate(boxes, 1):
        image.crop(box).save(OUT / f"{pid}-detail-{index}.jpg", quality=94)

print(f"matched and installed {len(ids) * 3} generated ethnic detail photos for {len(ids)} products")
