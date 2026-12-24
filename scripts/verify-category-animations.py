"""Validate all generated poses for a category: dimensions, alpha and distinct frames."""
import hashlib
from pathlib import Path
from PIL import Image
import sys
import runpy
renderer=runpy.run_path(str(Path(__file__).with_name("render-wild-animations.py")))
CATEGORIES,STYLES=renderer["CATEGORIES"],renderer["STYLES"]
root=Path(__file__).resolve().parents[1]/'public'/'gamepet-avatars'/'animations'
category=sys.argv[1]
n=0
for pet in CATEGORIES[category]:
 for style in ('vector',*STYLES):
  if pet=='fox' and style=='cartoon':continue
  for group in ('care','needs'):
   f=root/style/f'{pet}-{group}.webp';im=Image.open(f).convert('RGBA')
   assert im.size==(768,1280),(f,im.size)
   for y in range(5):
    frames=[im.crop((x*256,y*256,(x+1)*256,(y+1)*256)) for x in range(3)]
    assert len(set(hashlib.sha256(fr.tobytes()).hexdigest() for fr in frames))==3,(f,y,'duplicate frame')
    for fr in frames:
     a=fr.getchannel('A')
     assert a.getextrema()[0]==0 and a.getextrema()[1]>=240,(f,y,'alpha')
     assert sum(a.histogram()[:5])>=.1*256**2,(f,y,'transparent margin')
     n+=1
print(category,n,'distinct transparent frames')
