"""Reproducibly rasterize the selected category's original SVG animation atlas."""
from pathlib import Path
import runpy,subprocess,sys,tempfile,json
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
repo=Path(__file__).resolve().parents[1]
renderer=runpy.run_path(str(Path(__file__).with_name('render-wild-animations.py')))
category=sys.argv[1]
pets=tuple(p for group in renderer['CATEGORIES'].values() for p in group) if category=='all' else renderer['CATEGORIES'][category]
if len(sys.argv)>2:
 assert all(p in pets for p in sys.argv[2:]);pets=tuple(sys.argv[2:])
manifest=repo/'artwork'/'illustrated-motion.json'
if manifest.exists():
 approved=json.loads(manifest.read_text())['pets']
 pets=tuple(p for p in pets if approved.get(p,{}).get('styles',{}).get('vector',{}).get('status')!='redrawn')
if not pets:sys.exit(0)
with tempfile.TemporaryDirectory(prefix='gamepet-vector-') as tmp:
 directory=Path(tmp)
 subprocess.run(['node','--experimental-strip-types',str(repo/'scripts/render-home-vector.ts'),tmp],cwd=repo,check=True)
 def render(pair):
   pet,group=pair
   name=f'{pet}-{group}';target=directory/(name+'.png')
   subprocess.run(['inkscape',str(directory/(name+'.svg')),'--export-type=png',f'--export-filename={target}'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
   im=Image.open(target).convert('RGBA')
   im.save(repo/'public'/'gamepet-avatars'/'animations'/'vector'/(name+'.webp'),'WEBP',quality=85,alpha_quality=100,method=6)
 with ThreadPoolExecutor(max_workers=4) as pool:
  list(pool.map(render,[(pet,group) for pet in pets for group in ('care','needs')]))
 print(category,'vector atlases built')
