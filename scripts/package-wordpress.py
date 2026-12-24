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
    add(dist / 'gamepet.js', 'studio/gamepet.js')
    studio = dist / 'admin'
    for path in (studio / 'assets').glob('*.js'):
        add(path, 'studio/assets/' + path.name)
    # The existing studio bundles resolve atlas URLs from their module URL.
    # WordPress frontend and studio share the same-origin raster files.
    for path in (studio / 'gamepet-avatars').rglob('*.webp'):
        relative = path.relative_to(studio / 'gamepet-avatars').as_posix()
        # The complete animation atlas replaces the old static emotion atlas.
        # Keep the detailed fox sleep source; all originals remain in GitHub.
        if relative.startswith('poses/') and relative != 'poses/cartoon/fox.webp':
            continue
        add(path, 'studio/' + path.relative_to(studio).as_posix())
    add(studio / 'demo.css', 'studio/demo.css')
    html = (studio / 'index.html').read_text(encoding='utf-8')
    html = html.replace('href="./demo.css"','href="__GAMEPET_WP_ASSETS__demo.css"').replace('src="./assets/','src="__GAMEPET_WP_ASSETS__assets/').replace('href="./assets/','href="__GAMEPET_WP_ASSETS__assets/')
    html = html.replace('<body>','<body><script type="application/json" id="gamepet-wp-settings">__GAMEPET_WP_CONFIG__</script>')
    html = html.replace('Administration locale','Administration WordPress').replace('Configuration de site · Prototype','Configuration WordPress · Aperçu privé').replace('Enregistre tes réglages localement ou exporte un JSON pour ton site.','Enregistre tes réglages dans WordPress ou exporte un JSON.').replace('Activer le compagnon','Activer dans l’aperçu privé').replace('Enregistrer localement','Enregistrer dans WordPress').replace("Ce panneau fonctionne dans ton navigateur, sans authentification ni serveur. Ne pas l'exposer comme un back-office sécurisé ; pour WordPress ou Next.js, héberge le JSON exporté et protège ton espace d'administration.", 'Les réglages sont conservés dans WordPress. Le compagnon reste invisible aux visiteurs ; seuls les administrateurs peuvent ouvrir le test privé.')
    assert '__GAMEPET_WP_ASSETS__demo.css' in html and '__GAMEPET_WP_ASSETS__assets/' in html
    archive.writestr('gamepet-private-preview/studio.html', html)
print(output)
