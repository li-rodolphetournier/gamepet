"""Crop generated 3×3 transparent sheets into three animals × three poses.
Usage: python scripts/slice-extended-pets.py SOURCE STYLE ANIMAL1 ANIMAL2 ANIMAL3
Rows = creatures; columns = calm, happy, resting. The standalone icon uses calm.
Only extraction, resizing, placement in an atlas and WebP encoding; alpha retained.
"""
from pathlib import Path
import sys
from PIL import Image

source, style, *names = sys.argv[1:]
assert style in ('cartoon','manga','realistic') and len(names)==3
assert all(n in ('capybara','cat','dog','horse','tortoise','shark','velociraptor','unicorn','parrot') for n in names)
sheet = Image.open(source).convert('RGBA')
w,h = sheet.size
alpha = sheet.getchannel('A')
hist=alpha.histogram()
if sum(hist[:5])<w*h*.15 or max(alpha.getextrema())<245:
    raise ValueError(f'{source}: no genuine transparent background')

def cuts(mask,axis):
    length=mask.height if axis=='y' else mask.width
    projection=[]
    opaque=mask.point(lambda a: 255 if a>90 else 0)
    for i in range(length):
        strip=opaque.crop((0,i,mask.width,i+1) if axis=='y' else (i,0,i+1,mask.height))
        projection.append(strip.histogram()[255])
    result=[0]
    for frac in (1/3,2/3):
        expected=int(length*frac);window=max(5,int(length*.035))
        candidate=min(range(expected-window,expected+window+1),key=lambda p:(sum(projection[max(0,p-2):p+3]),abs(p-expected)))
        result.append(candidate)
    return result+[length]

root=Path(__file__).resolve().parents[1]/'public'/'gamepet-avatars'
rows=cuts(alpha,'y')
for i,name in enumerate(names):
    row=sheet.crop((0,rows[i],w,rows[i+1]))
    cols=cuts(row.getchannel('A'),'x')
    atlas=Image.new('RGBA',(768,256),(0,0,0,0))
    for j in range(3):
        cell=row.crop((cols[j],0,cols[j+1],row.height))
        bounds=cell.getchannel('A').point(lambda a:255 if a>35 else 0).getbbox()
        if not bounds: raise ValueError(f'{name} pose {j} empty')
        l,t,r,b=bounds; pad=8
        crop=cell.crop((max(0,l-pad),max(0,t-pad),min(cell.width,r+pad),min(cell.height,b+pad)))
        if j==0:
            icon=Image.new('RGBA',(320,320),(0,0,0,0));base=crop.copy();base.thumbnail((294,294),Image.Resampling.LANCZOS);icon.paste(base,((320-base.width)//2,(320-base.height)//2));target=root/style/f'{name}.webp';target.parent.mkdir(parents=True,exist_ok=True);icon.save(target,'WEBP',quality=82,alpha_quality=90,method=6)
        crop.thumbnail((236,236),Image.Resampling.LANCZOS);atlas.paste(crop,(256*j+(256-crop.width)//2,(256-crop.height)//2))
    target=root/'poses'/style/f'{name}.webp';target.parent.mkdir(parents=True,exist_ok=True);atlas.save(target,'WEBP',quality=80,alpha_quality=90,method=6);print(name,style,target.stat().st_size)
