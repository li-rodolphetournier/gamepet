"""Plan bridges between source illustrations: no interpolation, warp or opacity blending.
Each selected bridge frame is an intact cell of an existing artist sprite sheet.
Only neighboring movements relevant to each destination are eligible.
"""
from pathlib import Path
from PIL import Image
import numpy as np, json, itertools
ROOT=Path(__file__).resolve().parents[1]
MOTIONS=['idle','happy','eat','playing','sleeping','hungry','dirty','sick','tired','evolving']
NEIGHBORS={'happy':[],'eat':['hungry'],'playing':['happy'],'sleeping':['tired'],'hungry':[],'dirty':['sick'],'sick':['tired'],'tired':['sleeping'],'evolving':['happy']}
BASE=ROOT/'public/gamepet-avatars/animations'
def cells(path,cols,rows):
 im=Image.open(path).convert('RGBA')
 w,h=im.width//cols,im.height//rows
 return [im.crop((i%cols*w,i//cols*h,(i%cols+1)*w,(i//cols+1)*h)) for i in range(cols*rows)]
def metric(im):
 a=np.asarray(im.resize((52,52),Image.Resampling.LANCZOS),dtype=np.float32)/255
 a[:,:,:3]*=a[:,:,3:4]
 return a
def plan(frames):
 pics={f:metric(im) for f,im in frames.items()}
 ds={}
 def dist(a,b):
  k=tuple(sorted((a,b)))
  if k not in ds:ds[k]=float(np.mean(np.abs(pics[a]-pics[b])))
  return ds[k]
 out={}
 for target in MOTIONS[1:]:
  a,b=('idle',0),(target,0);base=dist(a,b)
  candidates=[f for f in pics if f not in (a,b) and f[0] in ['idle',target,*NEIGHBORS[target]] and dist(a,f)<base*.98 and dist(f,b)<base*.98]
  best=(base,[]);bestscore=base
  for n in range(1,3):
   for middle in itertools.permutations(candidates,n):
    if any(dist(m,b)>=dist(k,b) for k,m in zip((a,*middle),middle)):continue
    seq=(a,*middle,b);cost=[dist(k,m) for k,m in zip(seq,seq[1:])]
    # Reward a smaller maximum jump, but discourage a long detour and tiny near-duplicates.
    if min(cost)<.004 or sum(cost)>base*1.65:continue
    score=max(cost)+.05*sum(cost)+.002*n
    if max(cost)<base*.94 and score<bestscore:bestscore=score;best=(max(cost),list(middle))
  out[target]=[[MOTIONS.index(m),f] for m,f in best[1]]
 return out
data={}; selected=0
for style in sorted(BASE.iterdir()):
 for p in sorted(style.glob('*-care.webp')):
  pet=p.stem.removesuffix('-care');frames={}
  for group,start in [('care',0),('needs',5)]:
   images=cells(style/(pet+'-'+group+'.webp'),3,5)
   for i,im in enumerate(images):frames[(MOTIONS[start+i//3],i%3)]=im
  plans=plan(frames);data[style.name+'/'+pet]=[plans[m] for m in MOTIONS[1:]]
  selected+=sum(map(len,plans.values()))
 if style.name=='cartoon':
  fox={'playing':'play','sleeping':'breathing'};frames={}
  for m in MOTIONS:
   for i,im in enumerate(cells(style/('fox-'+fox.get(m,m)+'.webp'),3,2)):frames[(m,i)]=im
  plans=plan(frames);data['cartoon/fox']=[plans[m] for m in MOTIONS[1:]];selected+=sum(map(len,plans.values()))
assert len(data)==204,len(data)
dest=ROOT/'packages/animations/src/natural-bridge-data.ts'
dest.write_text('// Generated from intact source illustrations by scripts/plan-natural-transitions.py.\nexport const NATURAL_BRIDGES: Record<string,number[][][]> = '+json.dumps(data,separators=(',',':'))+';\n')
print(f'{len(data)} variants, {len(data)*9} bridge pairs, {selected} selected intermediate source drawings, {dest.stat().st_size} bytes')
