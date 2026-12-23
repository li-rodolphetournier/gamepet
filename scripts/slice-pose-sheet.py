"""Normalize a generated transparent 3×3 pose sheet to a compact client-side atlas.
Usage: python scripts/slice-pose-sheet.py SOURCE STYLE CREATURE
Rows: idle happy hungry / sleeping playing dirty / sick tired evolving.
Original alpha is preserved; only cell extraction, centering and resizing are performed.
"""
import sys
from pathlib import Path
from PIL import Image

source, style, creature = sys.argv[1:]
assert style in ('realistic', 'manga', 'cartoon')
assert creature in ('pixel','fox','raccoon','flask-blue','flask-purple','dragon')
states=('idle','happy','hungry','sleeping','playing','dirty','sick','tired','evolving')
sheet=Image.open(source).convert('RGBA')
w,h=sheet.size
tile=256
atlas=Image.new('RGBA',(tile*3,tile*3),(0,0,0,0))
for i,state in enumerate(states):
    x,y=i%3,i//3
    cell=sheet.crop((x*w//3,y*h//3,(x+1)*w//3,(y+1)*h//3))
    mask=cell.getchannel('A')
    bounds=mask.point(lambda a:255 if a>35 else 0).getbbox()
    if not bounds:
        raise ValueError(f'{style}/{creature}/{state}: empty pose')
    l,t,r,b=bounds
    if min(l,t,cell.width-r,cell.height-b)<2:
        print(f'WARN: {style}/{creature}/{state} touches the cell edge: {bounds}',file=sys.stderr)
    pad=8
    crop=cell.crop((max(0,l-pad),max(0,t-pad),min(cell.width,r+pad),min(cell.height,b+pad)))
    crop.thumbnail((tile-20,tile-20),Image.Resampling.LANCZOS)
    atlas.paste(crop,(x*tile+(tile-crop.width)//2,y*tile+(tile-crop.height)//2))
target=Path(__file__).resolve().parents[1]/'public'/'gamepet-avatars'/'poses'/style
target.mkdir(parents=True,exist_ok=True)
path=target/f'{creature}.webp'
atlas.save(path,'WEBP',quality=78,alpha_quality=90,method=6)
print(f'{style}/{creature}: {path.stat().st_size} bytes')
