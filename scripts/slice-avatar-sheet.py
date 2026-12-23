"""Extract the six cells of a transparent generated sprite sheet into optimized WebP assets.
No background removal: generated alpha is preserved. Usage: python scripts/slice-avatar-sheet.py SHEET STYLE.
Requires Pillow only for asset preparation (not runtime/build).
"""
import sys
from pathlib import Path
from PIL import Image

source, style = sys.argv[1:]
assert style in ('realistic', 'manga', 'cartoon'), 'Unknown raster style'
names = ('pixel', 'fox', 'raccoon', 'flask-blue', 'flask-purple', 'dragon')
sheet = Image.open(source).convert('RGBA')
w, h = sheet.size
target = Path(__file__).resolve().parents[1] / 'public' / 'gamepet-avatars' / style
target.mkdir(parents=True, exist_ok=True)
for idx, name in enumerate(names):
    x, y = idx % 3, idx // 3
    cell = sheet.crop((x*w//3, y*h//2, (x+1)*w//3, (y+1)*h//2))
    bounds = cell.getchannel('A').point(lambda a: 255 if a > 32 else 0).getbbox()
    if not bounds:
        raise ValueError(f'No opaque content for {name}')
    l,t,r,b = bounds
    if min(l,t,cell.width-r,cell.height-b)<2:
        raise ValueError(f'Character may be clipped: {name}, {bounds}')
    padding = 12
    crop = cell.crop((max(0,l-padding),max(0,t-padding),min(cell.width,r+padding),min(cell.height,b+padding)))
    crop.thumbnail((288,288), Image.Resampling.LANCZOS)
    canvas = Image.new('RGBA',(320,320),(0,0,0,0))
    canvas.paste(crop,((320-crop.width)//2,(320-crop.height)//2))
    path = target / f'{name}.webp'
    canvas.save(path,'WEBP',quality=84,alpha_quality=94,method=6)
    print(f'{style}/{name}: {path.stat().st_size} bytes')
