"""Render three-frame game motion atlases from GamePet's existing illustrated poses.

No external images, and no global breathing scale. A compact-support deformation
moves only the selected anatomy; pixels outside its mask are exactly preserved.
The original nine-state fox/raccoon poses retain their illustrated accessories.
"""
from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates

ROOT=Path(__file__).resolve().parents[1]/'public'/'gamepet-avatars'
PETS=('bear','boar','capybara','ermine','fox','giraffe','gorilla','lemming','lion','panther','raccoon')
STYLES=('cartoon','manga','realistic')
GROUPS={'care':('idle','happy','eat','playing','sleeping'),'needs':('hungry','dirty','sick','tired','evolving')}
LEGACY=('fox','raccoon')
LEGACY_TILE={'idle':0,'happy':1,'eat':2,'playing':4,'sleeping':3,'hungry':0,'dirty':5,'sick':6,'tired':7,'evolving':8}
BASE_TILE={'idle':0,'happy':1,'eat':0,'playing':1,'sleeping':2,'hungry':0,'dirty':0,'sick':0,'tired':0,'evolving':1}
# Head positions are relative to the visible animal's bounding box.
# Values follow the actual illustrated profile, not a one-size-fits-all center.
HEAD_X={
 'bear':(.70,.56,.63),'boar':(.72,.27,.25),'capybara':(.76,.25,.73),
 'ermine':(.75,.24,.25),'fox':(.62,.35,.37),'giraffe':(.67,.61,.66),
 'gorilla':(.51,.50,.48),'lemming':(.68,.27,.28),'lion':(.61,.51,.63),
 'panther':(.65,.55,.49),'raccoon':(.65,.41,.42),
}
HEAD_Y={'bear':.28,'boar':.32,'capybara':.32,'ermine':.31,'fox':.28,'giraffe':.16,
        'gorilla':.27,'lemming':.36,'lion':.30,'panther':.31,'raccoon':.30}
# Sleeping faces flip direction between some illustrated packs.
SLEEP_HEAD={
 'bear':(.76,.42,.76),'boar':(.76,.77,.78),'capybara':(.76,.29,.80),
 'ermine':(.75,.28,.75),'fox':(.25,.25,.25),'giraffe':(.78,.28,.75),
 'gorilla':(.27,.29,.74),'lemming':(.73,.73,.60),'lion':(.75,.26,.74),
 'panther':(.74,.36,.78),'raccoon':(.25,.22,.24)
}
GRID_Y,GRID_X=np.mgrid[0:256,0:256].astype(np.float32)

def alpha_bbox(im):
 return im.getchannel('A').point(lambda a:255 if a>90 else 0).getbbox()

def fit_source(im, reserve=False):
 # Preserve the source proportions and register all frames to the same canvas.
 # For props, reserve a little bottom margin rather than shrinking per frame.
 bbox=alpha_bbox(im)
 if not bbox:raise ValueError('empty pose')
 crop=im.crop((max(0,bbox[0]-3),max(0,bbox[1]-3),min(256,bbox[2]+3),min(256,bbox[3]+3)))
 crop.thumbnail((220,210 if reserve else 230),Image.Resampling.LANCZOS)
 out=Image.new('RGBA',(256,256));out.alpha_composite(crop,((256-crop.width)//2,(226 if reserve else 240)-crop.height))
 return out

def warp(im, patches):
 """Each patch: center x/y, radii, translation x/y and expansion x/y.
 A smooth finite support prevents head/paw/tail movement during breathing."""
 dx=np.zeros_like(GRID_X);dy=np.zeros_like(GRID_Y)
 for cx,cy,rx,ry,tx,ty,sx,sy in patches:
  xx=GRID_X-cx;yy=GRID_Y-cy
  w=np.maximum(0,1-(xx/max(rx,1))**2-(yy/max(ry,1))**2)**2
  dx+=w*(tx+sx*xx);dy+=w*(ty+sy*yy)
 src=np.asarray(im).astype(np.float32);alpha=src[:,:,3]/255
 premult=np.concatenate((src[:,:,:3]*alpha[:,:,None],src[:,:,3:4]),axis=2)
 coords=[GRID_Y-dy,GRID_X-dx]
 transformed=np.stack([map_coordinates(premult[:,:,i],coords,order=1,mode='constant',cval=0,prefilter=False) for i in range(4)],axis=2)
 a=transformed[:,:,3];rgb=np.divide(transformed[:,:,:3]*255,a[:,:,None],out=np.zeros_like(transformed[:,:,:3]),where=a[:,:,None]>0.01)
 result=np.dstack((rgb,a)).clip(0,255).round().astype(np.uint8)
 # Keep untouched pixels bitwise identical (including alpha).
 original=np.asarray(im)
 unchanged=(dx==0)&(dy==0);result[unchanged]=original[unchanged]
 return Image.fromarray(result,'RGBA')

def icon_star(d,x,y,r,color):
 pts=[]
 for i in range(8):
  a=-math.pi/2+i*math.pi/4;rr=r if i%2==0 else r*.32;pts.append((x+math.cos(a)*rr,y+math.sin(a)*rr))
 d.polygon(pts,fill=color)

def add_prop(im,pet,motion,frame,head,legacy):
 # Game props and effects are rendered as ordinary code-native UI shapes.
 # Legacy nine-pose artwork already includes its own food, ball, mud and effects.
 if legacy and motion!='hungry':return im
 layer=Image.new('RGBA',im.size);d=ImageDraw.Draw(layer)
 l,t,r,b=alpha_bbox(im);w=r-l;h=b-t
 fx=head[0];side=1 if fx>=.5 else -1
 x=int(np.clip(l+w*fx+side*22,28,228));y=min(235,b+5)
 if motion in ('eat','hungry') and pet=='giraffe':
  # Browse at the giraffe's head height instead of feeding from the floor.
  x=int(np.clip(l+w*fx+side*25,22,234));y=int(t+h*.23)
  d.line((x,y+24,x+side*11,y-15),fill='#85613d',width=4)
  if motion=='eat':
   for i in range(4-frame):
    q=y-8+i*8;d.ellipse((x-9,q-5,x+1,q+3),fill='#63964c');d.ellipse((x+1,q-6,x+12,q+2),fill='#82b85e')
 elif motion in ('eat','hungry'):
  d.ellipse((x-25,y-9,x+25,y+4),fill='#735139',outline='#583a2b',width=2)
  if motion=='eat':
   # Leaves for herbivores, berries for omnivores, protein for carnivores.
   food='#d79867' if pet in ('fox','ermine','lion','panther') else '#78a44f' if pet in ('capybara','giraffe','lemming','gorilla') else '#ab6256'
   for i in range(5-frame):
    q=x-17+i*8;d.ellipse((q-5,y-10,q+5,y-2),fill=food)
  d.polygon([(x-26,y),(x-20,y+13),(x+20,y+13),(x+26,y)],fill='#b58351',outline='#65462f')
 elif motion=='playing':
  x=int(np.clip(128+side*(42+frame*14),18,238));y=228-[0,8,2][frame]
  d.ellipse((x-13,y-13,x+13,y+13),fill='#608fdb',outline='#335c9f',width=2)
  d.arc((x-12,y-13,x+12,y+13),40,210,fill='#ffdc78',width=4)
 elif motion=='dirty':
  # Mud marks are constrained to the silhouette, not the transparent background.
  for u,v,rr in ((.33,.67,7),(.56,.78,5),(.72,.66,6)):
   q=l+u*w;s=t+v*h
   d.ellipse((q-rr,s-rr/2,q+rr,s+rr/2),fill=(115,77,49,135))
  a=np.asarray(layer).copy();a[:,:,3]=(a[:,:,3].astype(np.uint16)*np.asarray(im.getchannel('A')).astype(np.uint16)//255).astype(np.uint8);layer=Image.fromarray(a,'RGBA');d=ImageDraw.Draw(layer)
  if frame==1:
   d.ellipse((21,190,27,195),fill='#916945');d.ellipse((230,185,235,191),fill='#916945')
 elif motion=='sick':
  x=228 if fx<.5 else 26;y=max(24,int(t+10))
  d.rounded_rectangle((x-13,y-13,x+13,y+13),radius=6,fill='#dceffc',outline='#7196b4',width=2)
  d.line((x-7,y,x+7,y),fill='#ca6570',width=3);d.line((x,y-7,x,y+7),fill='#ca6570',width=3)
 elif motion=='tired':
  x=229 if fx<.5 else 25;y=27
  d.ellipse((x-12,y-12,x+12,y+12),fill=(241,195,91,255))
  # Transparent crescent cutout.
  d.ellipse((x-4,y-15,x+16,y+5),fill=(0,0,0,0))
 elif motion=='happy':
  x=24 if fx>.5 else 228;y=36-frame*6
  d.ellipse((x-9,y-7,x+2,y+5),fill='#f19aae');d.ellipse((x-2,y-7,x+9,y+5),fill='#f19aae');d.polygon([(x-9,y),(x+9,y),(x,y+12)],fill='#f19aae')
 elif motion=='evolving':
  for x,y,radius in [(25,48-frame*5,10),(226,45+frame*3,9),(224,170-frame*4,7)]:
   icon_star(d,x,y,radius,'#ffc34a')
 # Sleep has no moving decoration: only torso moves in its three frames.
 out=im.copy();out.alpha_composite(layer);return out

def frame_for(pet,style,motion,frame,pose):
 legacy=pet in LEGACY
 im=fit_source(pose,reserve=motion in ('eat','hungry','playing') and (not legacy or motion=='hungry'))
 l,t,r,b=alpha_bbox(im);w=r-l;h=b-t
 si=STYLES.index(style);hx=HEAD_X[pet][si];hy=HEAD_Y[pet]
 if motion=='sleeping':
  # Use a compact region on the opposite side from the head, above the paws.
  # Its radius is bounded and it never applies a global image transform.
  face=SLEEP_HEAD[pet][si];cx=.32 if face>.5 else .68
  cy=.45
  amp=[0,.65,1][frame]
  return warp(im,[(l+cx*w,t+cy*h,.25*w,.38*h,0,-.045*h*amp,.11*amp,.18*amp)])
 amp=float(frame)
 head=(hx,hy)
 head_x=l+hx*w;head_y=t+hy*h
 # Whole face/ears nod gently, with a compact taper into the neck.
 # Idle is a short ear/head flick; awake states use their own motion amplitudes.
 amount={
  'idle':([0,1,-1][frame],[-0.0,-2.5,1.8][frame]),
  'happy':([0,-2,2][frame],[0,-3.5,-1][frame]),
  'eat':([0,1.5,0][frame],[0,9,4][frame]),
  'playing':([0,3,-2][frame],[0,-4,1][frame]),
  'hungry':([0,1,2][frame],[0,6,9][frame]),
  'dirty':([0,-4,3][frame],[0,1,-1][frame]),
  'sick':([0,1,-1][frame],[0,3,4][frame]),
  'tired':([0,0,1][frame],[0,5,8][frame]),
  'evolving':([0,-1,1][frame],[0,-3,-5][frame]),
 }[motion]
 # Motion direction follows profile; tall giraffe neck tapers below the face.
 sign=1 if hx>=.5 else -1
 scale=max(.7,min(1.1,h/180))
 patches=[(head_x,head_y,.33*w,.32*h,amount[0]*sign*scale,amount[1]*scale,0,0)]
 # Additional independent motion: shoulder/forepaw for play and joy; cheek/muzzle
 # for meals; back/ear on idle; small body tremor when unwell.
 if motion in ('happy','playing','dirty'):
  patches.append((l+(.68 if hx>.5 else .32)*w,t+.77*h,.21*w,.20*h,sign*[0,3,5][frame],-[0,6,2][frame],0,0))
 if motion in ('eat','hungry'):
  patches.append((head_x,t+(hy+.18)*h,.20*w,.13*h,sign*[0,2,1][frame],[0,4,0][frame],0,[0,.08,-.03][frame]))
 if motion in ('idle','sick','evolving'):
  back=.28 if hx>.5 else .72
  patches.append((l+back*w,t+.58*h,w*.25,h*.25,[0,1,-1][frame],-[0,1,2][frame],[0,.03,.05][frame],[0,.03,.04][frame]))
 return add_prop(warp(im,patches),pet,motion,frame,head,legacy)

def main():
 for pet in PETS:
  for style in STYLES:
   if pet=='fox' and style=='cartoon':continue
   source=Image.open(ROOT/'poses'/style/(pet+'.webp')).convert('RGBA')
   for group,motions in GROUPS.items():
    out=Image.new('RGBA',(768,1280))
    for row,motion in enumerate(motions):
     tile=(LEGACY_TILE if pet in LEGACY else BASE_TILE)[motion]
     x,y=tile%3*256,tile//3*256
     pose=source.crop((x,y,x+256,y+256))
     for f in range(3):out.alpha_composite(frame_for(pet,style,motion,f,pose),(f*256,row*256))
    path=ROOT/'animations'/style/f'{pet}-{group}.webp'
    out.save(path,'WEBP',quality=78,alpha_quality=100,method=5)
   print(style,pet,flush=True)
if __name__=='__main__':main()
