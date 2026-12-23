"""Package the administrator-only WordPress preview. Run npm run build first."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
source = root / 'integrations' / 'wordpress'
dist = root / 'dist'
output = dist / 'gamepet-private-preview.zip'
with ZipFile(output, 'w', compression=ZIP_DEFLATED) as archive:
    def add(src, dst):
        archive.write(src, 'gamepet-private-preview/' + dst)
    add(source / 'gamepet-preview.php', 'gamepet-preview.php')
    add(source / 'preview.js', 'assets/preview.js')
    add(dist / 'gamepet.js', 'assets/gamepet.js')
    # Only the three fox resources used by the private pilot.
    for path in ('cartoon/fox.webp', 'poses/cartoon/fox.webp', 'animations/cartoon/fox-idle.webp'):
        add(dist / 'gamepet-avatars' / path, 'assets/gamepet-avatars/' + path)
print(output)
