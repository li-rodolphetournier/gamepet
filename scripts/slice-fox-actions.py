"""Pack an ImageGen 3×2 sequence into a transparent 768×512 WebP atlas.
Usage: python scripts/slice-fox-actions.py GENERATED_IMAGE eat|play|happy
Same crop and transform across all six frames (no individual auto-centering).
"""
import sys
from pathlib import Path
from PIL import Image
source=Image.open(sys.argv[1]).convert('RGBA')
motion=sys.argv[2]
assert motion in ('eat','play','happy')
w,h=source.size
alpha=source.getchannel('A')
if sum(alpha.histogram()[:5])<w*h*.15 or alpha.getextrema()[1]<245:
    raise ValueError('Sheet lacks actual transparent background.')
cw,ch=w//3,h//2
cells=[source.crop((x*cw,y*ch,(x+1)*cw,(y+1)*ch)) for y in range(2) for x in range(3)]
bounds=[c.getchannel('A').point(lambda a:255 if a>35 else 0).getbbox() for c in cells]
if any(b is None for b in bounds): raise ValueError('Missing frame')
left=max(0,min(b[0] for b in bounds)-10);top=max(0,min(b[1] for b in bounds)-10)
right=min(cw,max(b[2] for b in bounds)+10);bottom=min(ch,max(b[3] for b in bounds)+10)
tile=256
atlas=Image.new('RGBA',(tile*3,tile*2),(0,0,0,0))
for i,cell in enumerate(cells):
    crop=cell.crop((left,top,right,bottom))
    crop.thumbnail((tile-12,tile-12),Image.Resampling.LANCZOS)
    x,y=i%3,i//3
    atlas.paste(crop,(x*tile+(tile-crop.width)//2,y*tile+(tile-crop.height)//2))
target=Path(__file__).resolve().parents[1]/'public'/'gamepet-avatars'/'animations'/'cartoon'/f'fox-{motion}.webp'
target.parent.mkdir(parents=True,exist_ok=True)
atlas.save(target,'WEBP',quality=80,alpha_quality=94,method=6)
print(f'{target.name}: {target.stat().st_size} bytes')
