"""Measure frame visibility at actual compact widget size (84 CSS pixels).
This is a numerical proxy, not a judgment of naturalness. Props count; sleep
is expected to be quieter, and the original cartoon fox uses a different atlas.
"""
from pathlib import Path
from PIL import Image
import numpy as np
import csv,sys,runpy
root=Path(__file__).resolve().parents[1]
renderer=runpy.run_path(str(Path(__file__).with_name('render-wild-animations.py')))
rows=[]
for category,pets in renderer['CATEGORIES'].items():
 for style in ('vector','cartoon','manga','realistic'):
  for pet in pets:
   if pet=='fox' and style=='cartoon':continue
   for group,motions in renderer['GROUPS'].items():
    im=Image.open(root/'public/gamepet-avatars/animations'/style/f'{pet}-{group}.webp').convert('RGBA')
    for y,motion in enumerate(motions):
     a=[]
     for x in range(3):
      tile=im.crop((x*256,y*256,(x+1)*256,(y+1)*256)).resize((84,84),Image.Resampling.LANCZOS)
      bg=Image.new('RGBA',(84,84),'#e7ebf0');bg.alpha_composite(tile);a.append(np.asarray(bg)[:,:,:3].astype(np.int16))
     movement=max(float(np.mean(np.max(np.abs(a[i]-a[j]),axis=2)>20))*100 for i,j in [(0,1),(1,2),(0,2)])
     rows.append([category,style,pet,motion,movement])
if len(sys.argv)>1:
 with open(sys.argv[1],'w') as f:
  w=csv.writer(f);w.writerow(['category','style','pet','motion','changed_px_percent']);w.writerows(rows)
for cat in renderer['CATEGORIES']:
 print(cat,' '.join(f'{st}: {np.median([r[4] for r in rows if r[:2]==[cat,st]]):.2f}% (<=2%: {sum(r[4]<=2 for r in rows if r[:2]==[cat,st])})' for st in ('vector','cartoon','manga','realistic')))
print('total',len(rows),'<=1%',sum(r[4]<=1 for r in rows),'<=2%',sum(r[4]<=2 for r in rows))
for group,motions in renderer['GROUPS'].items():
 for motion in motions:
  q=[r[4] for r in rows if r[3]==motion];print(motion,round(float(np.median(q)),2),sum(x<=2 for x in q),len(q))
