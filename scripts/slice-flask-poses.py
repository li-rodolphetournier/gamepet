"""Slice a transparent nine-pose illustration into stable 256px GamePet tiles.
Projection minima find the real gaps rather than assuming exact cell boundaries.
"""
from pathlib import Path
from PIL import Image
import sys
import numpy as np
source,style,pet=sys.argv[1:]
assert style in ('cartoon','manga','realistic') and pet in ('flask-blue','flask-purple')
sheet=Image.open(source).convert('RGBA');alpha=sheet.getchannel('A')
assert alpha.getextrema()[0]==0 and sum(alpha.histogram()[:5])>sheet.width*sheet.height*.15
def cuts(mask,axis,n=3):
 length=mask.height if axis=='y' else mask.width
 a=np.asarray(mask)>90
 projection=np.sum(a,axis=1 if axis=='y' else 0)
 points=[0]
 for k in range(1,n):
  expected=int(k*length/n);window=int(length/n*.24)
  cut=min(range(expected-window,expected+window),key=lambda p:(sum(projection[max(0,p-3):p+4]),abs(p-expected)))
  points.append(cut)
 return points+[length]
ys=cuts(alpha,'y')
atlas=Image.new('RGBA',(768,768))
for y,(top,bottom) in enumerate(zip(ys,ys[1:])):
 row=sheet.crop((0,top,sheet.width,bottom));xs=cuts(row.getchannel('A'),'x')
 for x,(left,right) in enumerate(zip(xs,xs[1:])):
  cell=row.crop((left,0,right,row.height));b=cell.getchannel('A').point(lambda a:255 if a>35 else 0).getbbox()
  if not b:raise ValueError((style,pet,x,y,'missing sprite'))
  l,t,r,d=b; crop=cell.crop((max(l-4,0),max(t-4,0),min(r+4,cell.width),min(d+4,cell.height)))
  crop.thumbnail((236,236),Image.Resampling.LANCZOS)
  atlas.paste(crop,(x*256+(256-crop.width)//2,y*256+(256-crop.height)//2))
 print(pet,style,'row',y+1,'bounds',top,bottom,xs)
root=Path(__file__).resolve().parents[1]/'public'/'gamepet-avatars'
atlas.save(root/'poses'/style/(pet+'.webp'),'WEBP',quality=84,alpha_quality=100,method=6)
atlas.crop((0,0,256,256)).resize((320,320),Image.Resampling.LANCZOS).save(root/style/(pet+'.webp'),'WEBP',quality=90,alpha_quality=100,method=6)
