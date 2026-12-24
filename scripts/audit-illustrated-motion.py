"""Audit art provenance separately from pixel difference (which can be a warp).
Record only reviewed source sheets using --approve PET STYLE SHEET.
"""
from pathlib import Path
import argparse,hashlib,json
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
META=ROOT/'artwork'/'illustrated-motion.json'
MANIFEST=json.loads(META.read_text())
ATLAS=ROOT/'public'/'gamepet-avatars'/'animations'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def verify(pet,style):
    result={}
    for group in ('care','needs'):
        p=ATLAS/style/f'{pet}-{group}.webp'
        im=Image.open(p).convert('RGBA')
        assert im.size==(768,1280),(pet,style,group,im.size)
        for row in range(5):
            frames=[im.crop((n*256,row*256,n*256+256,row*256+256)) for n in range(3)]
            assert len({hashlib.sha256(f.tobytes()).hexdigest() for f in frames})==3,(pet,style,group,row,'duplicate')
            for frame in frames:
                a=frame.getchannel('A')
                assert a.getextrema()[0]==0 and a.getextrema()[1]>=240,(pet,style,group,row,'alpha')
                assert sum(a.histogram()[:5])>=.10*256**2,(pet,style,group,row,'margin')
        assert p.stat().st_size<500_000,(pet,style,group,'size')
        result[group]=sha(p)
    return result
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--approve',nargs=3,action='append',default=[])
args=parser.parse_args()
for pet,style,source in args.approve:
    atlases=verify(pet,style)
    MANIFEST['pets'][pet]['styles'][style]={'status':'redrawn','source_sha256':sha(Path(source)),'frames':30,'atlases':atlases}
if args.approve:META.write_text(json.dumps(MANIFEST,indent=2)+'\n')
categories={}
for pet,details in MANIFEST['pets'].items():
    cat=details['category'];counts=categories.setdefault(cat,{'illustrated':0,'pending':0})
    for style,data in details['styles'].items():
        if data['status']=='pending-redraw':counts['pending']+=1
        else:
            counts['illustrated']+=1
            if data['status']=='redrawn':assert data['atlases']==verify(pet,style),(pet,style,'atlas changed')
            if data.get('sleep_redrawn'):
                import numpy as np
                path=ATLAS/style/'fox-breathing.webp'
                assert sha(path)==data['sleep_redrawn']['atlas_sha256']
                im=Image.open(path).convert('RGBA');assert im.size==(768,512)
                frames=[np.asarray(im.crop((i%3*256,i//3*256,i%3*256+256,i//3*256+256))) for i in range(6)]
                for frame in frames[1:]:
                    visible=(frame[:,:,3]>0)|(frames[0][:,:,3]>0)
                    diff=(frame!=frames[0]).any(2)&visible
                    assert diff.any() and not diff[:,:152].any() and not diff[146:,:].any(),'sleep head or paws moved'
print(json.dumps(categories,indent=2))
print('Total:',sum(c['illustrated'] for c in categories.values()),'illustrated /',sum(len(p['styles']) for p in MANIFEST['pets'].values()))
