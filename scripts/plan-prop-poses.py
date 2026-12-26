"""Analyze existing transparent sprite cells; no image files are changed.
Candidate masks only cover separate, round, saturated toy components with an
empty margin from the main body. Review candidate crops before committing.
"""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
from scipy.ndimage import label,find_objects,binary_dilation
import json,math
ROOT=Path(__file__).resolve().parents[1]
BASE=ROOT/'public/gamepet-avatars/animations'
styles=['cartoon','manga','realistic','vector']
# These newly drawn animals have prop-free play rows (verify in the contact sheet).
# Visually inspected prop-free source keys. Contact poses are intentionally not cut.
clean={
 'elephant':{'vector':[0,1,2],'manga':[0,1,2],'realistic':[0,1,2],'cartoon':[0,1,2]},
 'tanuki':{'vector':[0],'manga':[0,1],'realistic':[0,1,2],'cartoon':[0,1,2]},
 'tarantula':{'vector':[0,1,2],'manga':[0,1,2],'realistic':[0,1,2],'cartoon':[]},
 'leopard':{'vector':[0,1,2],'manga':[0,1],'realistic':[0,1,2],'cartoon':[0,1]},
 'pangolin':{'vector':[0,1],'manga':[0,1,2],'realistic':[0,1,2],'cartoon':[0,1,2]},
}
# Manually rejected regions: effects, detached marks, not the toy.
reject={'cartoon/butterfly':[1],'cartoon/pixel':[0],'manga/butterfly':[1],'manga/clownfish':[0],'manga/gorilla':[0],'manga/lemming':[2],'manga/parrotfish':[0],'manga/raccoon':[0,1,2],'vector/pixel':[1],'vector/fox':[2],'vector/lemming':[2],'vector/lion':[1,2],'vector/spider':[1],'vector/tarantula':[2]}
result={}; reviews=[]
for style in styles:
 paths=[(p.stem.removesuffix('-care'),p,3,5,9) for p in sorted((BASE/style).glob('*-care.webp'))]
 if style=='cartoon':paths.append(('fox',BASE/style/'fox-play.webp',3,2,0))
 for pet,path,cols,rows,offset in paths:
  im=Image.open(path).convert('RGBA');w,h=im.width//cols,im.height//rows; plans=[]
  for i in range(cols if rows==5 else 6):
   n=offset+i; img=im.crop((n%cols*w,n//cols*h,(n%cols+1)*w,(n//cols+1)*h)); rgba=np.array(img);alpha=rgba[:,:,3];ls,num=label(alpha>24,structure=np.ones((3,3)));counts=np.bincount(ls.ravel());counts[0]=0;main=counts.argmax();boxes=find_objects(ls);main_px=counts[main]; main_mask=ls==main
   options=[]
   for idx in np.argsort(counts)[::-1]:
    if idx==main:continue
    size=counts[idx]
    if size<130:break
    ys,xs=boxes[idx-1];x0,x1,y0,y1=xs.start,xs.stop,ys.start,ys.stop;bw,bh=x1-x0,y1-y0
    if not (20<=bw<=85 and 20<=bh<=85 and .65<=bw/bh<=1.5 and .34<=size/(bw*bh)<=.94 and size/main_px<.32):continue
    # Must be distinct and entirely outside the character silhouette.
    pad=2; x0=max(0,x0-pad);y0=max(0,y0-pad);x1=min(w,x1+pad);y1=min(h,y1+pad)
    if np.any(main_mask[y0:y1,x0:x1]):continue
    pixels=rgba[ls==idx,:3].astype(float);mx=pixels.max(1);mn=pixels.min(1);sat=(mx-mn)/np.maximum(mx,1)
    if np.mean(sat>.45)<.25:continue
    options.append((int(size),[int(x0),int(y0),int(x1-x0),int(y1-y0)]))
   box=max(options,default=(0,None))[1]
   if i in clean.get(pet,{}).get(style,[]):plans.append([])
   elif box and i not in reject.get(style+'/'+pet,[]):plans.append(box);reviews.append((style,pet,i,img,box))
   else:plans.append(None)
  result[style+'/'+pet]=plans
# Second pass: visually reviewed balls connected only by a translucent shadow.
# These rectangles exclude all opaque animal pixels.
for key,frame,rect in [['cartoon/butterfly', 2, [170, 152, 76, 75]], ['cartoon/flask-purple', 2, [179, 162, 69, 70]], ['manga/giraffe', 0, [173, 180, 65, 61]], ['manga/unicorn', 0, [12, 171, 66, 64]], ['realistic/butterfly', 2, [174, 175, 72, 69]], ['realistic/dolphin', 0, [33, 162, 47, 50]], ['realistic/dolphin', 2, [32, 165, 46, 45]], ['realistic/ermine', 0, [9, 173, 53, 52]], ['realistic/flask-purple', 2, [178, 174, 69, 71]], ['realistic/shark', 0, [18, 156, 44, 46]], ['realistic/stegosaurus', 2, [187, 174, 50, 49]], ['realistic/unicorn', 2, [183, 180, 63, 61]]]:
 result[key][frame]=rect
# V10: each new crop was visually reviewed at full 256px; reject possible remnants.
for key,frame,rect in [['cartoon/ant', 0, [12, 150, 80, 78]], ['cartoon/dragon', 2, [176, 152, 71, 69]], ['manga/fox', 0, [24, 178, 57, 52]], ['manga/mouse', 2, [10, 170, 63, 61]], ['manga/snowy-owl', 0, [177, 177, 55, 54]], ['manga/snowy-owl', 2, [187, 171, 61, 60]], ['manga/spider', 2, [184, 165, 63, 62]], ['realistic/butterfly', 1, [148, 166, 82, 78]], ['realistic/ermine', 1, [14, 170, 51, 51]], ['realistic/fox', 0, [16, 185, 44, 43]], ['realistic/horse', 2, [194, 197, 47, 47]], ['realistic/peacock', 1, [10, 166, 54, 53]], ['realistic/pig', 0, [17, 177, 54, 52]], ['realistic/pig', 2, [10, 177, 54, 53]], ['realistic/snowy-owl', 0, [177, 178, 47, 45]], ['realistic/snowy-owl', 2, [205, 174, 43, 43]]]:
 result[key][frame]=rect
for key,frame in [['manga/dolphin', 2], ['cartoon/pangolin', 2]]:
 result[key][frame]=None
# Vector pig: first detached ball is separated from the body shadow.
result['vector/pig'][0]=[13,169,54,55]
# A deterministic, reviewable table, never auto-erasing a contacting body part.
(ROOT/'packages/animations/src/prop-pose-data.ts').write_text('// Candidate isolated toy rectangles, from intact transparent source poses.\nexport const PROP_POSES:Record<string,(number[]|null)[]>= '+json.dumps(result,separators=(',',':'))+';\n')
for start in range(0,len(reviews),84):
 sheet=Image.new('RGB',(7*110,12*112),'#d9e8f4');d=ImageDraw.Draw(sheet)
 for j,(style,pet,i,im,box) in enumerate(reviews[start:start+84]):
  x=j%7*110;y=j//7*112;th=im.resize((84,84));sheet.paste(th,(x+13,y),th);bx,by,bw,bh=box;d.rectangle((x+13+bx*84/256,y+by*84/256,x+13+(bx+bw)*84/256,y+(by+bh)*84/256),outline='#d80089');d.text((x+2,y+84),f'{style[:3]} {pet[:12]} {i}',fill='black')
 sheet.save(f'/tmp/props-safe-{start}.png')
print('variants',len(result),'safe masks',len(reviews),'clean',sum(x==[] for p in result.values() for x in p),'variants no safe',sum(not any(x is not None for x in p) for p in result.values()))
