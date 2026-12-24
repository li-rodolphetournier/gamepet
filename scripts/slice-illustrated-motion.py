"""Pack an illustrated 6×5 key-pose sheet into the existing 3×5 WebP atlases.

There is deliberately no artificial warp, rotation, or deformation: every
frame is a different cell of the original artist sheet, resampled only once.
Row pairs follow the published motion ordering.
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]/'public'/'gamepet-avatars'/'animations'
SLOTS=(('care',0,'idle'),('care',1,'happy'),('care',2,'eat'),('care',3,'playing'),
       ('care',4,'sleeping'),('needs',0,'hungry'),('needs',1,'dirty'),('needs',2,'sick'),
       ('needs',3,'tired'),('needs',4,'evolving'))

def cuts(alpha,axis,n):
    length=alpha.shape[axis]; projection=(alpha>100).sum(axis=1-axis)
    result=[0]
    for k in range(1,n):
        expected=round(length*k/n); window=round(length/n*.20)
        lo=max(result[-1]+1,expected-window);hi=min(length-1,expected+window)
        result.append(min(range(lo,hi+1),key=lambda p:(int(projection[max(0,p-2):p+3].sum()),abs(p-expected))))
    return result+[length]

def pack(source,pet,style,output=ROOT,alpha_floor=15,layout="sequential"):
    sheet=Image.open(source).convert('RGBA'); a=np.array(sheet.getchannel('A'))
    if (a<=alpha_floor).mean()<.15 or a.max()<245: raise ValueError('Missing actual transparency')
    # Some image generators leave near-invisible noise in the transparent matte.
    # Clamp alpha only; preserve all visible drawing pixels and soft edge detail.
    a=np.clip((a.astype(np.float32)-alpha_floor)*255/(245-alpha_floor),0,255).astype(np.uint8)
    sheet.putalpha(Image.fromarray(a))
    rows=cuts(a,0,5); atlases={g:Image.new('RGBA',(768,1280)) for g in ('care','needs')}
    for row,(y0,y1) in enumerate(zip(rows,rows[1:])):
        block=sheet.crop((0,y0,sheet.width,y1))
        cols=cuts(np.array(block.getchannel('A')),1,6)
        for half in range(2):
            slot = row*2+half if layout=='sequential' else row+5*half
            group,atlasrow,label=SLOTS[slot]
            cells=[block.crop((cols[k],0,cols[k+1],block.height)) for k in range(half*3,half*3+3)]
            bounds=[c.getchannel('A').point(lambda p:255 if p>30 else 0).getbbox() for c in cells]
            if any(not b for b in bounds): raise ValueError(f'{pet}/{style}/{label}: missing frame')
            # One scale per motion; anchor common grid row, preserve real pose-height differences.
            widths=[b[2]-b[0] for b in bounds]; common_w=max(widths)+12
            top=min(b[1] for b in bounds)-6; bottom=max(b[3] for b in bounds)+6
            common_h=bottom-top
            factor=min(244/common_w,244/common_h)
            for i,(c,b) in enumerate(zip(cells,bounds)):
                center=(b[0]+b[2])//2
                crop=c.crop((center-common_w//2,top,center-common_w//2+common_w,bottom))
                crop=crop.resize((max(1,round(common_w*factor)),max(1,round(common_h*factor))),Image.Resampling.LANCZOS)
                tile=Image.new('RGBA',(256,256));tile.alpha_composite(crop,((256-crop.width)//2,(256-crop.height)//2))
                atlases[group].alpha_composite(tile,(256*i,256*atlasrow))
    for group,im in atlases.items():
        dest=output/style/f'{pet}-{group}.webp'; dest.parent.mkdir(parents=True,exist_ok=True)
        im.save(dest,'WEBP',quality=78,alpha_quality=100,method=4)
        print(dest, dest.stat().st_size)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('sheet',type=Path);parser.add_argument('pet');parser.add_argument('style',choices=('vector','manga','realistic','cartoon'));parser.add_argument('--output',type=Path,default=ROOT)
    parser.add_argument('--alpha-floor',type=int,choices=range(0,231),default=15,help='Normalize an independently inspected noisy alpha matte; never used to invent a silhouette')
    parser.add_argument('--layout',choices=('sequential','paired-rows'),default='sequential',help='Paired rows place care actions in columns 1–3 and needs in 4–6.')
    args=parser.parse_args();pack(args.sheet,args.pet,args.style,args.output,args.alpha_floor,args.layout)
