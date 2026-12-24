"""Reproducibly rasterize the selected category's original SVG animation atlas."""
from pathlib import Path
import runpy,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
repo=Path(__file__).resolve().parents[1]
renderer=runpy.run_path(str(Path(__file__).with_name('render-wild-animations.py')))
category=sys.argv[1]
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
  list(pool.map(render,[(pet,group) for pet in renderer['CATEGORIES'][category] for group in ('care','needs')]))
 print(category,'vector atlases built')
