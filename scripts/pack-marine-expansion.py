"""Pack independently generated 6×5 sheets.
One shared uniform scale per sheet; preserve cell-relative coordinates, alpha, and pose differences.
No artificial warping, morphing or per-frame stretching.
Usage: python scripts/pack-marine-expansion.py <map.json> <source-dir>
The map maps pet/style to the generated image filename prefix (exec-...).
"""
from pathlib import Path
import json,sys,hashlib
import numpy as np
from PIL import Image
from importlib.machinery import SourceFileLoader
ROOT=Path(__file__).resolve().parents[1]
cuts=SourceFileLoader('slice_motion',str(ROOT/'scripts/slice-illustrated-motion.py')).load_module().cuts
BASE=ROOT/'public/gamepet-avatars'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
M=['idle','happy','eat','playing','sleeping','hungry','dirty','sick','tired','evolving']
def pack(source,pet,style):
 sheet=Image.open(source).convert('RGBA');orig=np.asarray(sheet.getchannel('A'))
 floor=125 if (orig<20).mean()<.15 else 15
 alpha=np.clip((orig.astype(np.float32)-floor)*255/(245-floor),0,255).astype(np.uint8)
 sheet.putalpha(Image.fromarray(alpha))
 assert (alpha==0).mean()>.15 and alpha.max()==255,(pet,style,'bad transparency')
 w,h=sheet.size;cw,ch=w/6,h/5
 rows=cuts(alpha,0,5);frame=[]
 for r,(y0,y1) in enumerate(zip(rows,rows[1:])):
  block=sheet.crop((0,y0,w,y1));cols=cuts(np.asarray(block.getchannel('A')),1,6)
  for c,(x0,x1) in enumerate(zip(cols,cols[1:])):
   tile=block.crop((x0,0,x1,block.height))
   b=tile.getchannel('A').point(lambda a:255 if a>35 else 0).getbbox()
   assert b and (b[2]-b[0])>40 and (b[3]-b[1])>25,(pet,style,r,c,b)
   x,y=(c+.5)*cw,(r+.5)*ch
   frame.append((tile.crop(b),(x0+b[0]-x,y0+b[1]-y,x0+b[2]-x,y0+b[3]-y)))
 # All 30 illustrations share one scale and the original sheet's cell alignment.
 half=max(max(abs(t) for t in bounds) for _,bounds in frame)
 factor=min(236/(2*half),244/max(cw,ch))
 canvases={g:Image.new('RGBA',(768,1280)) for g in ('care','needs')}
 for i,(tile,bounds) in enumerate(frame):
  col=i%6;row=i//6;group='care' if col<3 else 'needs'
  dst=tile.resize((round(tile.width*factor),round(tile.height*factor)),Image.Resampling.LANCZOS)
  im=Image.new('RGBA',(256,256));pos=(round(128+bounds[0]*factor),round(128+bounds[1]*factor))
  assert pos[0]>=0 and pos[1]>=0 and pos[0]+dst.width<=256 and pos[1]+dst.height<=256
  im.alpha_composite(dst,pos)
  canvases[group].alpha_composite(im,((col%3)*256,row*256))
 record={'status':'redrawn','source_sha256':sha(source),'frames':30,'atlases':{},'layout':'paired-rows','alpha_floor':floor,'method':'independently illustrated cells, uniform scale for whole sheet'}
 for g,im in canvases.items():
  p=BASE/'animations'/style/(pet+'-'+g+'.webp');p.parent.mkdir(parents=True,exist_ok=True)
  im.save(p,'WEBP',quality=82,alpha_quality=100,method=4);record['atlases'][g]=sha(p)
 if style!='vector':
  p=BASE/style/(pet+'.webp');p.parent.mkdir(parents=True,exist_ok=True)
  canvases['care'].crop((0,0,256,256)).resize((320,320),Image.Resampling.LANCZOS).save(p,'WEBP',quality=85,alpha_quality=100,method=4)
  p=BASE/'poses'/style/(pet+'.webp');p.parent.mkdir(parents=True,exist_ok=True)
  pose=Image.new('RGBA',(768,256))
  for col,row in enumerate((0,1,4)):pose.alpha_composite(canvases['care'].crop((0,row*256,256,(row+1)*256)),(col*256,0))
  pose.save(p,'WEBP',quality=82,alpha_quality=100,method=4)
 return record
def main():
 mapping=json.loads(Path(sys.argv[1]).read_text());source_dir=Path(sys.argv[2])
 meta_path=ROOT/'artwork/illustrated-motion.json';meta=json.loads(meta_path.read_text())
 for pet,styles in mapping.items():
  category={'corgi':'home','leopard':'wild','elephant':'wild','tarantula':'mini','tanuki':'wild','pangolin':'wild'}.get(pet,'marine')
  target=meta['pets'].setdefault(pet,{'category':category,'styles':{}})
  for style,prefix in styles.items():
   source=next(source_dir.glob('exec-'+prefix+'*'))
   target['styles'][style]=pack(source,pet,style)
   print(pet,style,'30 illustrated cells',flush=True)
 meta_path.write_text(json.dumps(meta,indent=2,ensure_ascii=False)+'\n')
if __name__=='__main__':main()
