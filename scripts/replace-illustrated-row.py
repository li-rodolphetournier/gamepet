"""Replace a single faulty sequence with three independently illustrated frames.
Use a 3-cell transparent strip or --half 0/1 to select a 3-cell sequence from a
6-cell strip. The only image processing is transparent matte cleanup, cropping
and common resampling. Other rows are retained.
"""
import argparse,runpy
from pathlib import Path
import numpy as np
from PIL import Image
module=runpy.run_path(str(Path(__file__).with_name('slice-illustrated-motion.py')))
cuts,ROOT,SLOTS=module['cuts'],module['ROOT'],module['SLOTS']
p=argparse.ArgumentParser(description=__doc__);p.add_argument('sheet',type=Path);p.add_argument('pet');p.add_argument('style');p.add_argument('motion');p.add_argument('--half',type=int,choices=(0,1))
args=p.parse_args()
group,row,_=next(s for s in SLOTS if s[2]==args.motion)
sheet=Image.open(args.sheet).convert('RGBA');a=np.array(sheet.getchannel('A'))
assert (a<16).mean()>=.15 and a.max()>=245,'true alpha missing'
a[a<16]=0;a[a>=245]=255;sheet.putalpha(Image.fromarray(a))
xs=cuts(a,1,6 if args.half is not None else 3);start=3*args.half if args.half is not None else 0
cells=[sheet.crop((xs[i],0,xs[i+1],sheet.height)) for i in range(start,start+3)]
bounds=[c.getchannel('A').point(lambda p:255 if p>30 else 0).getbbox() for c in cells]
assert all(bounds),'missing cells'
w=max(b[2]-b[0] for b in bounds)+12;top=min(b[1] for b in bounds)-6;bottom=max(b[3] for b in bounds)+6;h=bottom-top
scale=min(244/w,244/h)
path=ROOT/args.style/f'{args.pet}-{group}.webp';atlas=Image.open(path).convert('RGBA')
for i,(c,b) in enumerate(zip(cells,bounds)):
    cx=(b[0]+b[2])//2
    crop=c.crop((cx-w//2,top,cx-w//2+w,bottom)).resize((round(w*scale),round(h*scale)),Image.Resampling.LANCZOS)
    tile=Image.new('RGBA',(256,256));tile.alpha_composite(crop,((256-crop.width)//2,(256-crop.height)//2))
    atlas.paste(tile,(256*i,256*row))
atlas.save(path,'WEBP',quality=78,alpha_quality=100,method=4)
print(path)
