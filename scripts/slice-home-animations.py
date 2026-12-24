"""Pack a 3×5 transparent sprite sheet as a game-ready 3×5 WebP atlas.
Each row has three frames; horizontal registration removes grid drift, with a shared vertical crop and scale to preserve movement.
Usage: python scripts/slice-home-animations.py SHEET PET care|needs [--style=cartoon|manga|realistic] [--rows=Y1,Y2,Y3,Y4]
"""
from pathlib import Path
import sys
from PIL import Image

source, pet, group, *options = sys.argv[1:]
assert pet in ('cat','dog','hamster','mouse','rat','horse','pig') and group in ('care','needs')
style=next((x.split('=',1)[1] for x in options if x.startswith('--style=')),'cartoon')
assert style in ('cartoon','manga','realistic')
sheet=Image.open(source).convert('RGBA')
w,h=sheet.size
alpha=sheet.getchannel('A')
if sum(alpha.histogram()[:5])<w*h*.15 or alpha.getextrema()[1]<245:
    raise ValueError(f'{source}: expected actual alpha transparency')

def cuts(mask,axis,n):
    length=mask.height if axis=='y' else mask.width
    opaque=mask.point(lambda a:255 if a>90 else 0)
    projection=[opaque.crop((0,i,mask.width,i+1) if axis=='y' else (i,0,i+1,mask.height)).histogram()[255] for i in range(length)]
    result=[0]
    for k in range(1,n):
        expected=int(length*k/n);window=max(5,int(length/n*.21))
        candidate=min(range(expected-window,expected+window+1),key=lambda p:(sum(projection[max(0,p-2):p+3]),abs(p-expected)))
        result.append(candidate)
    return result+[length]
manual=next((x for x in options if x.startswith('--rows=')),None)
rows=[0,*map(int,manual.split('=',1)[1].split(',')),h] if manual else cuts(alpha,'y',5)
assert len(rows)==6 and all(a<b for a,b in zip(rows,rows[1:]))
tile=256
atlas=Image.new('RGBA',(tile*3,tile*5))
for i,(y0,y1) in enumerate(zip(rows,rows[1:])):
    row=sheet.crop((0,y0,w,y1))
    cols=cuts(row.getchannel('A'),'x',3)
    raw=[row.crop((a,0,b,row.height)) for a,b in zip(cols,cols[1:])]
    width=max(c.width for c in raw)
    # Pad equally sized cells rather than resizing individual animal poses.
    cells=[]
    for c in raw:
        padded=Image.new('RGBA',(width,row.height))
        padded.paste(c,((width-c.width)//2,0));cells.append(padded)
    bounds=[c.getchannel('A').point(lambda a:255 if a>35 else 0).getbbox() for c in cells]
    if any(b is None for b in bounds): raise ValueError(f'{pet}/{group}: row {i} missing a frame')
    # Register each frame horizontally: AI-generated grid centres may drift. Keep
    # a shared scale and vertical crop to preserve paw, body and jump movement.
    common_width=max(b[2]-b[0] for b in bounds)+20
    top=max(0,min(b[1] for b in bounds)-10)
    bottom=min(row.height,max(b[3] for b in bounds)+10)
    for j,c in enumerate(cells):
        l,t,r,b=bounds[j]
        center=(l+r)//2
        crop=c.crop((center-common_width//2,top,center-common_width//2+common_width,bottom))
        crop.thumbnail((tile-12,tile-12),Image.Resampling.LANCZOS)
        atlas.paste(crop,(j*tile+(tile-crop.width)//2,i*tile+(tile-crop.height)//2))
    print('row',i+1,rows[i:i+2],cols,'bounds',bounds)
target=Path(__file__).resolve().parents[1]/'public'/'gamepet-avatars'/'animations'/style/f'{pet}-{group}.webp'
target.parent.mkdir(parents=True,exist_ok=True)
atlas.save(target,'WEBP',quality=78,alpha_quality=94,method=6)
print(target.name,target.stat().st_size)
