"""Build the isolated administrator-only panda preview from the compiled widget."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parents[1]
src = root / 'integrations/wordpress/pandas-test'
out = root / 'dist/gamepet-pandas-test-prive-0.4.18.zip'
with ZipFile(out, 'w', ZIP_DEFLATED) as z:
    for f in sorted(src.iterdir()):
        z.write(f, 'gamepet-pandas-test/' + f.name)
    z.write(root / 'dist/gamepet.js', 'gamepet-pandas-test/gamepet.js')
    for f in sorted((root / 'public/gamepet-avatars').rglob('*.webp')):
        if f.stem in ('panda','red-panda','panda-care','panda-needs','red-panda-care','red-panda-needs') and 'poses' not in f.parts:
            z.write(f, 'gamepet-pandas-test/' + f.relative_to(root/'public').as_posix())
print(out)
