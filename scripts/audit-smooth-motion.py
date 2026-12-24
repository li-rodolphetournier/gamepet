"""Check every stored frame, alpha, provenance, source preservation, and
compact-widget motion continuity. Metrics are proxies, not visual certification.
"""
from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib,collections,csv,sys
root=Path(__file__).resolve().parents[1]
meta=json.loads((root/'artwork/smooth-motion.json').read_text())
base=root/'public/gamepet-avatars'
track=[];total=0;identical=0
source_count=0

def compact(frame):
    frame=frame.resize((84,84),Image.Resampling.LANCZOS)
    bg=Image.new('RGBA',(84,84),'#e7ebf0');bg.alpha_composite(frame)
    return np.asarray(bg)[:,:,:3].astype(np.int16)
def cut(im,i,cols,tile):
    x=i%cols*tile;y=i//cols*tile
    return im.crop((x,y,x+tile,y+tile))
def diff(a,b):return float(np.mean(np.abs(a-b)))
def check_sequence(frames,pairs,style,pet,motion):
    global total,identical
    for frame in frames:
        a=np.asarray(frame)[:,:,3];assert (a==0).any() and a.max()>=240,(style,pet,motion,'alpha')
    comp=[compact(f) for f in frames]
    for first,last,indices in pairs:
        orig=diff(comp[first],comp[last]);smooth=[diff(comp[a],comp[b]) for a,b in zip(indices,indices[1:])]
        track.append((style,pet,motion,orig,max(smooth),float(np.mean(smooth))))
        identical+=sum(x<.01 for x in smooth)
    total+=len(frames)
for rel,record in meta['atlases'].items():
    style,name=rel.split('/');pet,motion=name.removesuffix('.webp').rsplit('-',1)
    p=base/'animations-smooth'/rel;old=base/'animations'/rel
    assert hashlib.sha256(p.read_bytes()).hexdigest()==record['atlas']
    assert hashlib.sha256(old.read_bytes()).hexdigest()==record['source']
    im=Image.open(p).convert('RGBA');assert im.size==(record['width'],record['height'])
    if style=='cartoon' and pet=='fox':
        cols=6;frames=[cut(im,n,cols,192) for n in range(record['frames'])];source_count+=6
        pairs=[(a,b,[a,6+i*3,7+i*3,8+i*3,b]) for i,(a,b) in enumerate(meta['foxPairs'][motion])]
        check_sequence(frames,pairs,style,pet,motion)
    else:
        cols=12
        for y in range(5):
            count=12 if motion=='care' and y==2 else 9;source_count+=3
            frames=[cut(im,y*cols+i,cols,192) for i in range(count)]
            pairs=[(0,4,[0,1,2,3,4]),(4,8,[4,5,6,7,8])]
            if count==12:pairs.append((0,8,[0,9,10,11,8]))
            check_sequence(frames,pairs,style,pet,f'{motion}/{y}')
assert total==17628 and source_count==5670,(total,source_count)
orig=np.array([r[3] for r in track]);sm=np.array([r[4] for r in track]);mean=np.array([r[5] for r in track]);
print('Frames',total,'original anchors',source_count,'in-betweens',total-source_count,'transitions',len(track))
print('Median compact original jump',round(float(np.median(orig)),3),'smooth max step',round(float(np.median(sm)),3),'smooth mean step',round(float(np.median(mean)),3))
print('Transitions with lower maximum step',int(np.sum(sm<orig)), '/',len(track),'near-identical steps',identical)
if len(sys.argv)>1:
    with open(sys.argv[1],'w') as f:w=csv.writer(f);w.writerow(['style','pet','motion','original_step','largest_intermediate_step','mean_intermediate_step']);w.writerows(track)
