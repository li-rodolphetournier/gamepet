"""Pack twelve independently drawn transition poses, never morph or stretch them."""
from PIL import Image
from pathlib import Path
import argparse, numpy as np
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('style');p.add_argument('pet');args=p.parse_args()
root=Path(__file__).resolve().parents[1]
im=Image.open(args.source).convert('RGBA'); a=np.asarray(im.getchannel('A')); assert (a<20).mean()>.12
tiles=[]
for r in range(4):
 for c in range(3):
  tile=im.crop((round(c*im.width/3),round(r*im.height/4),round((c+1)*im.width/3),round((r+1)*im.height/4)))
  bbox=tile.getchannel('A').point(lambda a:255 if a>35 else 0).getbbox(); assert bbox, (r,c)
  tiles.append(tile.crop(bbox))
# Use one uniform scale for the entire sheet. Register to a fixed ground line, not arbitrary crops.
scale=min(232/max(t.width for t in tiles),232/max(t.height for t in tiles))
out=Image.new('RGBA',(768,1024))
for i,t in enumerate(tiles):
 n=t.resize((round(t.width*scale),round(t.height*scale)),Image.Resampling.LANCZOS)
 out.alpha_composite(n,((i%3)*256+(256-n.width)//2,(i//3)*256+242-n.height))
dest=root/'public/gamepet-avatars/transitions'/args.style/(args.pet+'.webp');dest.parent.mkdir(parents=True,exist_ok=True)
out.save(dest,'WEBP',quality=84,alpha_quality=100,method=4);print(dest,dest.stat().st_size)
