"""Render three-frame game motion atlases from GamePet's existing illustrated poses.

No external images, and no global breathing scale. A compact-support deformation
moves only the selected anatomy; pixels outside its mask are exactly preserved.
The original nine-state fox/raccoon poses retain their illustrated accessories.
"""
from pathlib import Path
import math
import json
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates

ROOT=Path(__file__).resolve().parents[1]/'public'/'gamepet-avatars'
PETS=('bear','boar','capybara','ermine','fox','giraffe','gorilla','lemming','lion','panther','raccoon')
CATEGORIES={
 'home':('cat','dog','hamster','mouse','rat'),'farm':('horse','pig'),
 'wild':PETS,'birds':('eagle','owl','snowy-owl','parrot','peacock'),
 'marine':('shark',),'reptiles':('alligator','axolotl','python','tortoise'),
 'prehistoric':('ankylosaurus','diplodocus','stegosaurus','trex','velociraptor'),
 'mini':('spider','snail','ant','ladybug','butterfly','tardigrade'),
 'fantasy':('dragon','unicorn'), 'original':('flask-blue','flask-purple','pixel'),
}
STYLES=('cartoon','manga','realistic')
GROUPS={'care':('idle','happy','eat','playing','sleeping'),'needs':('hungry','dirty','sick','tired','evolving')}
LEGACY=('fox','raccoon','dragon','flask-blue','flask-purple','pixel')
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
# Profiles for each remaining category, derived from the existing idle and sleep illustrations.
HEAD_X.update({
 'eagle':(.62,.60,.63),'owl':(.55,.53,.57),'snowy-owl':(.55,.56,.58),'parrot':(.30,.28,.25),'peacock':(.75,.28,.22),
 'shark':(.74,.26,.23),'alligator':(.72,.25,.71),'axolotl':(.68,.30,.67),'python':(.53,.56,.65),'tortoise':(.76,.25,.73),
 'ankylosaurus':(.26,.26,.21),'diplodocus':(.22,.23,.20),'stegosaurus':(.23,.25,.24),'trex':(.37,.32,.28),'velociraptor':(.28,.29,.26),
 'spider':(.53,.52,.52),'snail':(.22,.22,.78),'ant':(.28,.27,.25),'ladybug':(.74,.25,.68),'butterfly':(.50,.50,.53),'tardigrade':(.70,.27,.75),
 'dragon':(.62,.40,.34),'unicorn':(.32,.23,.28),'flask-blue':(.51,.50,.50),'flask-purple':(.51,.50,.50),'pixel':(.58,.50,.62),
})
HEAD_Y.update({'eagle':.21,'owl':.30,'snowy-owl':.30,'parrot':.24,'peacock':.20,'shark':.43,'alligator':.35,'axolotl':.35,'python':.19,'tortoise':.34,
 'ankylosaurus':.45,'diplodocus':.15,'stegosaurus':.43,'trex':.25,'velociraptor':.25,'spider':.35,'snail':.33,'ant':.29,'ladybug':.53,'butterfly':.40,'tardigrade':.38,
 'dragon':.25,'unicorn':.25,'flask-blue':.55,'flask-purple':.55,'pixel':.35})
SLEEP_HEAD.update({
 'eagle':(.75,.25,.78),'owl':(.77,.27,.75),'snowy-owl':(.76,.28,.75),'parrot':(.25,.25,.25),'peacock':(.76,.25,.76),
 'shark':(.73,.25,.24),'alligator':(.24,.24,.77),'axolotl':(.22,.25,.25),'python':(.52,.56,.55),'tortoise':(.78,.25,.25),
 'ankylosaurus':(.23,.24,.24),'diplodocus':(.24,.23,.25),'stegosaurus':(.25,.25,.24),'trex':(.24,.26,.23),'velociraptor':(.25,.25,.27),
 'spider':(.53,.54,.52),'snail':(.22,.22,.76),'ant':(.25,.25,.28),'ladybug':(.76,.25,.76),'butterfly':(.76,.25,.24),'tardigrade':(.26,.25,.28),
 'dragon':(.25,.26,.25),'unicorn':(.25,.25,.25),'flask-blue':(.48,.50,.50),'flask-purple':(.48,.50,.50),'pixel':(.25,.25,.74),
})
BIRDS=CATEGORIES['birds']
SWIMMERS=('shark','axolotl','alligator')
WINGS=(*BIRDS,'butterfly','dragon')
# Profiles whose sleeping flank was especially hard to see at 84 px.
WEAK_SLEEP={('panther', 'manga'), ('flask-purple', 'cartoon'), ('shark', 'manga'), ('ankylosaurus', 'cartoon'), ('spider', 'manga'), ('flask-purple', 'realistic'), ('spider', 'cartoon'), ('ankylosaurus', 'manga'), ('shark', 'realistic'), ('axolotl', 'realistic'), ('ankylosaurus', 'realistic'), ('spider', 'realistic'), ('butterfly', 'cartoon'), ('flask-blue', 'cartoon'), ('butterfly', 'manga'), ('pixel', 'realistic'), ('flask-blue', 'realistic'), ('tardigrade', 'cartoon'), ('ladybug', 'cartoon'), ('boar', 'manga'), ('tardigrade', 'manga'), ('tortoise', 'cartoon'), ('ladybug', 'manga'), ('tortoise', 'manga'), ('tardigrade', 'realistic'), ('ladybug', 'realistic'), ('tortoise', 'realistic'), ('capybara', 'cartoon'), ('capybara', 'manga'), ('snail', 'manga'), ('snail', 'cartoon'), ('capybara', 'realistic'), ('diplodocus', 'manga'), ('ermine', 'cartoon'), ('ermine', 'manga'), ('snail', 'realistic'), ('ant', 'cartoon'), ('ermine', 'realistic'), ('parrot', 'realistic'), ('ant', 'manga'), ('unicorn', 'realistic'), ('ant', 'realistic'), ('shark', 'cartoon')}
GRID_Y,GRID_X=np.mgrid[0:256,0:256].astype(np.float32)

def alpha_bbox(im):
 return im.getchannel('A').point(lambda a:255 if a>90 else 0).getbbox()

def fit_source(im, reserve=False, active=False):
 # Preserve the source proportions and register all frames to the same canvas.
 # For props, reserve a little bottom margin rather than shrinking per frame.
 bbox=alpha_bbox(im)
 if not bbox:raise ValueError('empty pose')
 crop=im.crop((max(0,bbox[0]-3),max(0,bbox[1]-3),min(256,bbox[2]+3),min(256,bbox[3]+3)))
 crop.thumbnail((208 if active else 220,198 if active else 210 if reserve else 230),Image.Resampling.LANCZOS)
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
 if motion in ('eat','hungry') and pet=='butterfly':
  d.line((x,y+12,x,y-13),fill='#679c61',width=3)
  for angle in range(0,360,72):
   cx=x+8*math.cos(math.radians(angle));cy=y-13+8*math.sin(math.radians(angle))
   d.ellipse((cx-6,cy-6,cx+6,cy+6),fill='#e59bc4')
  d.ellipse((x-5,y-18,x+5,y-8),fill='#f9cd5c' if motion=='eat' else '#c2a57a')
 elif motion in ('eat','hungry') and pet in ('snail','ant','spider','ladybug','tardigrade'):
  if motion=='eat':
   for i in range(3-frame):
    q=x-11+i*9;d.ellipse((q-5,y-5,q+6,y+2),fill='#8db34d' if pet in ('snail','ant','tardigrade') else '#a58063',outline='#687e4b',width=1)
  else:d.ellipse((x-12,y-4,x+12,y+4),outline='#a18d6a',width=2)
 elif motion in ('eat','hungry') and pet in SWIMMERS:
  # Underwater food, without a terrestrial trough.
  if motion=='eat':
   for i in range(3-frame):
    q=x-14+i*10;s=y-10+i%2*4;d.ellipse((q-5,s-3,q+5,s+3),fill='#84c5c4');d.polygon([(q-4,s),(q-11,s-4),(q-11,s+4)],fill='#669ba7')
  else:
   d.ellipse((x-8,y-10,x+8,y+6),outline='#92bfdf',width=2)
 elif motion in ('eat','hungry') and pet=='giraffe':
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
   food='#d79867' if pet in ('fox','ermine','lion','panther','eagle','owl','snowy-owl','shark','alligator','python','trex','velociraptor') else '#78a44f' if pet in ('capybara','giraffe','lemming','gorilla','parrot','peacock','tortoise','ankylosaurus','diplodocus','stegosaurus','unicorn','snail','butterfly') else '#ab6256'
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

def flask_frame(pet,style,motion,frame,pose):
 # A flask is a rigid piece of glass. Move the complete vessel as a rigid
 # object in action poses. In sleep, glass/cork stay pixel-aligned and only
 # bubbles inside the liquid move. Never stretch a glass wall or cork.
 im=fit_source(pose,active=motion in ('happy','playing','evolving'))
 l,t,r,b=alpha_bbox(im);w=r-l;h=b-t
 sleeping=motion=='sleeping'
 out=im.copy()
 layer=Image.new('RGBA',im.size);d=ImageDraw.Draw(layer)
 # Face and glass remain untouched by the bubbles at the lower inside edge.
 cx=.58 if sleeping and pet=='flask-blue' else (.57 if sleeping and style=='manga' else .45 if sleeping else .50)
 for i,(dx,dy) in enumerate(((-.14,.08),(.10,.18),(.02,.13))):
  x=l+(cx+dx)*w;y=t+(.64+dy)*h-frame*(8+i*2)
  rr=[3,5,4][i]+(1 if frame==1 else 0)
  if 0<=int(x)<256 and 0<=int(y)<256 and im.getpixel((int(x),int(y)))[3]>55:
   d.ellipse((x-rr,y-rr,x+rr,y+rr),outline=(225,249,255,180),width=2)
   d.ellipse((x-rr/2,y-rr/2,x,y),fill=(255,255,255,150))
 # Clip the interior bubbles to the existing glass opacity. Nothing outside
 # the character and no part of the cork or outer glass is displaced.
 la=np.asarray(layer).copy()
 la[:,:,3]=(la[:,:,3].astype(np.uint16)*np.asarray(im.getchannel('A')).astype(np.uint16)//255).astype(np.uint8)
 out.alpha_composite(Image.fromarray(la,'RGBA'))
 if sleeping:return out
 # Distinct states use their corresponding illustrated pose and different
 # rigid trajectories, so the cork follows the neck exactly.
 values={
 'idle':([0,-3,3],[0,-3,0],[0,2,-2]),
 'happy':([0,-4,4],[0,-10,-20],[0,-8,6]),
 'eat':([0,5,0],[0,3,-2],[0,9,3]),
 'playing':([0,8,-5],[0,-12,-23],[0,-9,7]),
 'hungry':([0,4,0],[0,2,4],[0,7,-4]),
 'dirty':([0,-5,5],[0,-1,1],[0,-10,10]),
 'sick':([0,3,-3],[0,0,2],[0,3,-3]),
 'tired':([0,1,2],[0,3,7],[0,4,9]),
 'evolving':([0,-3,4],[0,-12,-20],[0,-6,6])
 }[motion]
 if not frame:return out
 dx,dy,angle=[v[frame] for v in values]
 rotated=out.rotate(angle,Image.Resampling.BICUBIC,expand=False,center=(128,128))
 moved=Image.new('RGBA',out.size);moved.alpha_composite(rotated,(dx,dy))
 return moved

def frame_for(pet,style,motion,frame,pose):
 if pet in ('flask-blue','flask-purple'):return flask_frame(pet,style,motion,frame,pose)
 legacy=pet in LEGACY
 im=fit_source(pose,reserve=motion in ('eat','hungry','playing') and (not legacy or motion=='hungry'),active=motion in ('happy','playing','evolving'))
 l,t,r,b=alpha_bbox(im);w=r-l;h=b-t
 si=STYLES.index(style);hx=HEAD_X[pet][si];hy=HEAD_Y[pet]
 if motion=='sleeping':
  # Use a compact region on the opposite side from the head, above the paws.
  # Its radius is bounded and it never applies a global image transform.
  face=SLEEP_HEAD[pet][si];cx=.32 if face>.5 else .68
  cy=.45
  amp=[0,.65,1][frame]
  if (pet,style) in WEAK_SLEEP:
   # The original patch mostly warped pixels INSIDE the silhouette on these
   # illustrations. Move the soft contour itself, while preserving the rigid
   # shell/glass and keeping the face and extremities outside the patch.
   if pet in ('tortoise','snail','ankylosaurus','ladybug'):
    return warp(im,[(l+face*w,t+.74*h,.20*w,.25*h,0,-.10*h*amp,.04*amp,.15*amp)])
   if pet in ('flask-blue','flask-purple'):
    return warp(im,[(l+.50*w,t+.47*h,.28*w,.21*h,0,-.075*h*amp,0,.24*amp)])
   if pet in ('butterfly','ant','spider','tardigrade'):
    return warp(im,[(l+cx*w,t+.28*h,.26*w,.38*h,0,-.10*h*amp,.17*amp,.28*amp)])
   if pet=='parrot':cx=.46
   if pet=='shark':return warp(im,[(l+cx*w,t+.25*h,.28*w,.38*h,0,-.115*h*amp,.14*amp,.34*amp)])
   return warp(im,[(l+cx*w,t+.23*h,.28*w,.39*h,0,-.12*h*amp,.20*amp,.32*amp)])
  if pet in ('tortoise','snail','ankylosaurus','ladybug'):
   # Rigid shells/armor remain fixed: only the exposed soft neck/mantle/abdomen twitches.
   return warp(im,[(l+face*w,t+.73*h,.16*w,.18*h,0,-.060*h*amp,0,.12*amp)])
  if pet in ('flask-blue','flask-purple'):
   # Glass does not breathe; the liquid surface gently shifts within it.
   return warp(im,[(l+.50*w,t+.53*h,.20*w,.16*h,0,-.045*h*amp,0,.14*amp)])
  if pet in ('butterfly','ant','spider','tardigrade'):
   return warp(im,[(l+.51*w,t+.58*h,.16*w,.22*h,0,-.055*h*amp,.12*amp,.15*amp)])
  if pet=='shark':
   # Slight gill/flank pulsing rather than a global body bob.
   return warp(im,[(l+cx*w,t+.49*h,.25*w,.24*h,0,-.08*h*amp,.12*amp,.28*amp)])
  return warp(im,[(l+cx*w,t+cy*h,.25*w,.38*h,0,-.085*h*amp,.22*amp,.35*amp)])
 amp=float(frame)
 head=(hx,hy)
 head_x=l+hx*w;head_y=t+hy*h
 # Whole face/ears nod gently, with a compact taper into the neck.
 # Idle is a short ear/head flick; awake states use their own motion amplitudes.
 amount={
  'idle':([0,5,-4][frame],[0,-5,4][frame]),
  'happy':([0,-7,7][frame],[0,-10,-3][frame]),
  'eat':([0,4,0][frame],[0,21,9][frame]),
  'playing':([0,8,-5][frame],[0,-12,4][frame]),
  'hungry':([0,5,7][frame],[0,12,17][frame]),
  'dirty':([0,-11,9][frame],[0,5,-4][frame]),
  'sick':([0,4,-3][frame],[0,8,11][frame]),
  'tired':([0,3,4][frame],[0,10,19][frame]),
  'evolving':([0,-5,6][frame],[0,-9,-14][frame]),
 }[motion]
 # Motion direction follows profile; tall giraffe neck tapers below the face.
 sign=1 if hx>=.5 else -1
 scale=max(.7,min(1.1,h/180))
 # Broad head/neck patch avoids melting a single small feature. The neck tapers naturally.
 # In the tall giraffe and diplodocus the head moves, but the long neck is supported.
 if pet in ('giraffe','diplodocus'):
  amount=(amount[0],amount[1]*.70)
 patches=[(head_x,head_y,.40*w,.40*h,amount[0]*sign*scale,amount[1]*scale,0,0)]
 # Additional independent motion: shoulder/forepaw for play and joy; cheek/muzzle
 # for meals; back/ear on idle; small body tremor when unwell.
 if pet in WINGS and motion in ('happy','playing','evolving'):
  # Flex wing tips independently, leaving the central head and chest anchored.
  for side in (-1,1):
   patches.append((l+(.19 if side<0 else .81)*w,t+.46*h,.27*w,.42*h,side*[0,11,-8][frame],-[0,24,-10][frame],0,[0,.12,-.08][frame]))
 elif pet in SWIMMERS and motion in ('idle','happy','playing','evolving'):
  # Fins and tail swim; the snout keeps its own motion.
  back=.16 if hx>.5 else .84
  patches.append((l+back*w,t+.53*h,.29*w,.42*h,[0,8,-8][frame],-[0,17,-15][frame],0,0))
 elif motion in ('happy','playing','dirty'):
  patches.append((l+(.68 if hx>.5 else .32)*w,t+.77*h,.26*w,.27*h,sign*[0,8,12][frame],-[0,15,6][frame],0,0))
 if motion in ('eat','hungry'):
  patches.append((head_x,t+(hy+.18)*h,.23*w,.18*h,sign*[0,4,2][frame],[0,8,0][frame],0,[0,.12,-.05][frame]))
 if motion in ('idle','sick','evolving'):
  back=.28 if hx>.5 else .72
  patches.append((l+back*w,t+.58*h,w*.28,h*.30,[0,4,-3][frame],-[0,4,6][frame],[0,.06,.10][frame],[0,.06,.09][frame]))
 animated=warp(im,patches)
 if motion in ('happy','playing','evolving') and frame:
  # Actively jumping, swimming, flying or crawling is real spatial motion;
  # unlike the old idle bob, it occurs only in a defined action.
  if pet in SWIMMERS:
   dx,dy=sign*[0,13,-10][frame],[0,-8,2][frame]
  elif pet in ('snail','tortoise','python','ant','spider','ladybug','tardigrade'):
   dx,dy=sign*[0,9,17][frame],[0,-2,0][frame]
  elif pet in WINGS:
   dx,dy=sign*[0,6,-6][frame],[0,-12,-23][frame]
  else:
   dx,dy=sign*[0,5,-4][frame],[0,-13,-23][frame]
  moved=Image.new('RGBA',im.size);moved.alpha_composite(animated,(dx,dy));animated=moved
 return add_prop(animated,pet,motion,frame,head,legacy)

def main():
 category=sys.argv[1] if len(sys.argv)>1 else 'wild'
 if category in ('home','farm'):raise ValueError('These raster sprites are original illustrated sequences and must not be overwritten.')
 pets=sys.argv[2:] or CATEGORIES[category]
 assert all(pet in CATEGORIES[category] for pet in pets)
 manifest=ROOT.parents[1]/'artwork'/'illustrated-motion.json'
 approved=json.loads(manifest.read_text())['pets'] if manifest.exists() else {}
 for pet in pets:
  for style in STYLES:
   if approved.get(pet,{}).get('styles',{}).get(style,{}).get('status')=='redrawn':
    print('preserved illustrated',style,pet,flush=True);continue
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
