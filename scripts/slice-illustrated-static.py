"""Extract raster fallback poses from reviewed animation cells, without deformation."""
import argparse
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[1] / 'public' / 'gamepet-avatars'
def extract(pet, style):
    if style == 'vector':
        return
    atlas = Image.open(ROOT / 'animations' / style / f'{pet}-care.webp').convert('RGBA')
    tiles = [atlas.crop((c*256, r*256, (c+1)*256, (r+1)*256)) for c,r in [(0,0),(1,1),(2,4)]]
    preview = tiles[0].resize((320,320), Image.Resampling.LANCZOS)
    preview.save(ROOT / style / f'{pet}.webp', 'WEBP', quality=85, alpha_quality=100)
    poses = Image.new('RGBA',(768,256))
    for i,tile in enumerate(tiles):
        poses.paste(tile,(i*256,0))
    poses.save(ROOT / 'poses' / style / f'{pet}.webp','WEBP',quality=82,alpha_quality=100)
if __name__ == '__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('pet')
    p.add_argument('style',choices=('vector','realistic','manga','cartoon'))
    a=p.parse_args()
    extract(a.pet,a.style)
