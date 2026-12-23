"""Produce a six-frame transparent fox idle atlas at fixed scale and position.
Usage: python scripts/slice-fox-idle.py generated_sheet.png
Rows: open/half blink/closed; tail left/mid/right.
All frames use the SAME crop and resize transform to avoid sprite jitter.
"""
import sys
from pathlib import Path
from PIL import Image

source=Image.open(sys.argv[1]).convert('RGBA')
w,h=source.size
assert w%3==0 and h%2==0
cw,ch=w//3,h//2
cells=[source.crop((x*cw,y*ch,(x+1)*cw,(y+1)*ch)) for y in range(2) for x in range(3)]
bounds=[c.getchannel('A').point(lambda a:255 if a>35 else 0).getbbox() for c in cells]
if any(b is None for b in bounds): raise ValueError('Missing frame')
l=max(0,min(b[0] for b in bounds)-10);t=max(0,min(b[1] for b in bounds)-10)
r=min(cw,max(b[2] for b in bounds)+10);b=min(ch,max(b[3] for b in bounds)+10)
tile=256
atlas=Image.new('RGBA',(tile*3,tile*2),(0,0,0,0))
for i,cell in enumerate(cells):
    crop=cell.crop((l,t,r,b))
    crop.thumbnail((tile-12,tile-12),Image.Resampling.LANCZOS)
    x,y=i%3,i//3
    atlas.paste(crop,(x*tile+(tile-crop.width)//2,y*tile+(tile-crop.height)//2))
target=Path(__file__).resolve().parents[1]/'public'/'gamepet-avatars'/'animations'/'cartoon'/'fox-idle.webp'
target.parent.mkdir(parents=True,exist_ok=True)
atlas.save(target,'WEBP',quality=78,alpha_quality=94,method=6)
print(f'{target.name}: {target.stat().st_size} bytes')
