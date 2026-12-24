"""Build the isolated administrator-only meerkat preview from the compiled widget."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parents[1]
src = root / 'integrations/wordpress/meerkat-test'
out = root / 'dist/gamepet-meerkat-test-prive-0.4.19.zip'
with ZipFile(out, 'w', ZIP_DEFLATED) as z:
    for f in sorted(src.iterdir()):
        z.write(f, 'gamepet-meerkat-test/' + f.name)
    z.write(root / 'dist/gamepet.js', 'gamepet-meerkat-test/gamepet.js')
    for f in sorted((root / 'public/gamepet-avatars').rglob('*.webp')):
        if f.stem in ('meerkat','meerkat-care','meerkat-needs') and 'poses' not in f.parts:
            z.write(f, 'gamepet-meerkat-test/' + f.relative_to(root/'public').as_posix())
print(out)
