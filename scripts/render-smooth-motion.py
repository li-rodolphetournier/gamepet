"""Render additional in-between raster frames from existing *distinct* illustrated poses.
Requires numpy, Pillow, opencv-python-headless. Source atlases are never altered.
Each intermediate is a bidirectionally motion-compensated RGBA image, not a CSS
scale/rotation and not a newly hand-drawn pose. Uses a fixed tile size at 192px.
"""
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw
import cv2, numpy as np, json, hashlib, argparse, re, os

ROOT=Path(__file__).resolve().parents[1]
BASE=ROOT/'public/gamepet-avatars/animations'
OUT=ROOT/'public/gamepet-avatars/animations-smooth'
TILE=192
HOME_PAIRS=[(0,1),(1,2),(0,2)]
STEPS=(.25,.5,.75)
COLS=12
cv2.setNumThreads(1)
Y,X=np.mgrid[:TILE,:TILE].astype(np.float32)
GRID=np.stack((X,Y),axis=-1)

def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def rgba(im):
    p=np.asarray(im.resize((TILE,TILE),Image.Resampling.LANCZOS),np.float32)/255
    p[:,:,:3]*=p[:,:,3:4]
    return p

def as_image(p):
    a=np.clip(p[:,:,3:4],0,1)
    rgb=np.divide(p[:,:,:3],a,out=np.zeros_like(p[:,:,:3]),where=a>0.004)
    return Image.fromarray(np.uint8(np.clip(np.concatenate([rgb,a],axis=2)*255+.5,0,255)),'RGBA')

def gray(p):
    return np.uint8(np.clip((p[:,:,0]*.299+p[:,:,1]*.587+p[:,:,2]*.114+(1-p[:,:,3])*.65)*255,0,255))

def remap(img, xy):
    return cv2.remap(img,xy[:,:,0],xy[:,:,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)

def flows(a,b):
    a,b=gray(a),gray(b)
    model=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    model.setFinestScale(1)
    model.setUseSpatialPropagation(True)
    f=model.calc(a,b,None);g=model.calc(b,a,None)
    return cv2.GaussianBlur(f,(0,0),2),cv2.GaussianBlur(g,(0,0),2)

def between(a,b):
    f,g=flows(a,b)
    # Confidence using reciprocal flow. A newly appearing detail is taken from
    # the corresponding endpoint instead of averaging two unrelated silhouettes.
    cf=np.exp(-np.linalg.norm(f+remap(g,GRID+f),axis=2)/6)
    cg=np.exp(-np.linalg.norm(g+remap(f,GRID+g),axis=2)/6)
    for t in STEPS:
        ca=GRID-t*f;cb=GRID-(1-t)*g
        # Invert the interpolated flow at target coordinates.
        for _ in range(2):
            ca=GRID-t*remap(f,ca);cb=GRID-(1-t)*remap(g,cb)
        wa=remap(a,ca);wb=remap(b,cb)
        qa=(1-t)*(.15+.85*remap(cf,ca));qb=t*(.15+.85*remap(cg,cb))
        # Select a coherent silhouette in occluded/disagreeing regions. Blend
        # only visually aligned pixels, so props and eyes do not double.
        pa=qa/np.maximum(qa+qb,1e-6)
        pa=cv2.GaussianBlur(pa,(0,0),3)
        agreement=1-np.clip((np.max(np.abs(wa-wb),axis=2)-.08)*4,0,1)
        agreement=cv2.GaussianBlur(agreement,(0,0),1.2)
        chosen=wa if t<=.5 else wb
        blend=wa*pa[:,:,None]+wb*(1-pa[:,:,None])
        out=chosen*(1-agreement[:,:,None])+blend*agreement[:,:,None]
        yield as_image(out)

def tile(im,index,cols):
    x=index%cols*256;y=index//cols*256
    return im.crop((x,y,x+256,y+256))

def paste(canvas,img,index,cols):
    canvas.paste(img,((index%cols)*TILE,(index//cols)*TILE))

def fox_pairs():
    src=(ROOT/'src/fox-animation.ts').read_text()
    timelines={m:json.loads(v) for m,v in re.findall(r'(?m)^\s*(\w+):\s*(\[\[.*?\]\])[,\n]',src)}
    idle=re.search(r'FOX_IDLE_TIMELINE\s*=\s*(\[.*?\])\s*as const;',src,re.S)[1]
    timelines['idle']=json.loads(re.sub(r',\s*]',']',idle))
    assert len(timelines)==10,timelines.keys()
    return {m:sorted({tuple(sorted((a[1],b[1]))) for a,b in zip(t,t[1:]) if a[1]!=b[1]}) for m,t in timelines.items()}

FOX=fox_pairs()
def work(path):
    rel=path.relative_to(BASE); target=OUT/rel;target.parent.mkdir(parents=True,exist_ok=True)
    source=Image.open(path).convert('RGBA')
    is_fox=source.size==(768,512)
    if is_fox:
        assert path.parent.name=='cartoon' and path.stem.startswith('fox-')
        motion=path.stem.removeprefix('fox-');pairs=FOX[motion]
        cols=6;rows=(6+len(pairs)*3+cols-1)//cols
        canvas=Image.new('RGBA',(cols*TILE,rows*TILE))
        frames=[rgba(tile(source,i,3)) for i in range(6)]
        for i in range(6):paste(canvas,as_image(frames[i]),i,cols)
        for n,(a,b) in enumerate(pairs):
            for i,im in enumerate(between(frames[a],frames[b])):paste(canvas,im,6+n*3+i,cols)
        frame_count=6+len(pairs)*3
    else:
        assert source.size==(768,1280),(path,source.size)
        cols=COLS;rows=5;canvas=Image.new('RGBA',(cols*TILE,rows*TILE))
        frame_count=0
        for y in range(rows):
            frames=[rgba(tile(source,y*3+i,3)) for i in range(3)]
            for i,f in zip([0,4,8],frames):paste(canvas,as_image(f),y*cols+i,cols)
            for pair,(a,b) in enumerate(HOME_PAIRS):
                # 0↔2 is needed only for the eating timeline.
                if pair==2 and not(path.stem.endswith('-care') and y==2):continue
                start=[1,5,9][pair]
                for i,im in enumerate(between(frames[a],frames[b])):paste(canvas,im,y*cols+start+i,cols)
            frame_count+=12 if path.stem.endswith('-care') and y==2 else 9
    canvas.save(target,'WEBP',quality=85,method=4,alpha_quality=100)
    return rel.as_posix(),dict(source=sha(path),atlas=sha(target),width=cols*TILE,height=rows*TILE,frames=frame_count,bytes=target.stat().st_size)

def main():
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--workers',type=int,default=min(6,os.cpu_count() or 1));ap.add_argument('--sample',action='store_true');args=ap.parse_args()
    paths=sorted(BASE.rglob('*.webp'))
    if args.sample:paths=[p for p in paths if p.stem in ('meerkat-care','cat-care','flask-blue-care','dragon-care','fox-breathing')]
    else:assert len(paths)==384,len(paths)
    results={}
    with ProcessPoolExecutor(max_workers=args.workers) as pool:
        for i,(rel,data) in enumerate(pool.map(work,paths),1):
            results[rel]=data
            if i%20==0 or i==len(paths):print(f'{i}/{len(paths)} atlases',flush=True)
    if not args.sample:
        meta={'description':'Additional raster in-betweens rendered from distinct original illustrated poses; source atlases preserved. Not newly drawn key poses.','tile':TILE,'homeCols':COLS,'foxCols':6,'foxPairs':FOX,'atlases':results}
        (ROOT/'artwork/smooth-motion.json').write_text(json.dumps(meta,indent=2)+'\n')
        print('Total frames',sum(x['frames'] for x in results.values()),'bytes',sum(x['bytes'] for x in results.values()))
if __name__=='__main__':main()
