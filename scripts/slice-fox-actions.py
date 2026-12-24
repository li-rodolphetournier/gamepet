"""Pack an ImageGen 3×2 sequence into a transparent 768×512 WebP atlas.
Usage: python scripts/slice-fox-actions.py GENERATED_IMAGE eat|play|happy|hungry|dirty|sick|tired|evolving
Same crop and transform across all six frames (no individual auto-centering).
Optional geometry: append x y cell_width cell_height for a measured grid.
"""
import sys
from pathlib import Path
from PIL import Image
source=Image.open(sys.argv[1]).convert('RGBA')
motion=sys.argv[2]
assert motion in ('eat','play','happy','hungry','dirty','sick','tired','evolving','breathing')
w,h=source.size
alpha=source.getchannel('A')
if sum(alpha.histogram()[:5])<w*h*.15 or alpha.getextrema()[1]<245:
    raise ValueError('Sheet lacks actual transparent background.')
x0,y0,cw,ch=map(int,sys.argv[3:7]) if len(sys.argv)==7 else (0,0,w//3,h//2)
assert x0>=0 and y0>=0 and cw>0 and ch>0 and x0+3*cw<=w and y0+2*ch<=h
cells=[source.crop((x0+x*cw,y0+y*ch,x0+(x+1)*cw,y0+(y+1)*ch)) for y in range(2) for x in range(3)]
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
if motion=='breathing':
    # The six source images are separately illustrated by the artist. Lock
    # the face, paws and white curled tail to the first image; composite only
    # the redrawn upper back. No geometric warp or scaled body is created.
    base=atlas.crop((0,0,tile,tile))
    mask=Image.new('L',(tile,tile))
    def smooth(v):
        t=max(0,min(1,v));return t*t*(3-2*t)
    mask.putdata([round(255*smooth((x-151)/24)*smooth((146-y)/18)) for y in range(tile) for x in range(tile)])
    for i in range(1,6):
        x,y=i%3*tile,i//3*tile
        new=atlas.crop((x,y,x+tile,y+tile))
        atlas.paste(Image.composite(new,base,mask),(x,y))
    atlas.save(target,'WEBP',lossless=True,quality=80,method=6)
else:atlas.save(target,'WEBP',quality=80,alpha_quality=94,method=6)
print(f'{target.name}: {target.stat().st_size} bytes')
