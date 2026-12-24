<?php
/**
 * Plugin Name: GamePet — test privé des pandas
 * Description: Aperçu administrateur uniquement des deux nouveaux pandas et de leurs 80 animations. Aucun réglage du GamePet principal n'est modifié.
 * Version: 0.4.18
 * Requires at least: 6.5
 * Requires PHP: 7.4
 */
if (!defined('ABSPATH')) { exit; }
add_action('admin_menu', function () {
    $hook = add_management_page('GamePet — test des pandas', 'GamePet — test des pandas', 'manage_options', 'gamepet-pandas-test', 'gamepet_pandas_test_page');
    add_action('admin_enqueue_scripts', function ($current) use ($hook) {
        if ($current !== $hook || !current_user_can('manage_options')) { return; }
        wp_enqueue_style('gamepet-pandas-test', plugins_url('preview.css', __FILE__), array(), '0.4.18');
        wp_enqueue_script_module('gamepet-pandas-test', plugins_url('preview.js', __FILE__), array(), '0.4.18');
    });
});
function gamepet_pandas_test_page() {
    if (!current_user_can('manage_options')) { wp_die('Accès réservé à l’administration.', '', array('response'=>403)); }
    ?>
    <div class="wrap gp-pandas">
      <h1>GamePet — test des pandas 🐼</h1>
      <p>Deux nouveaux compagnons sauvages · 4 styles · 10 animations par style. Images illustrées successives, sans déformation. Test indépendant : aucun changement sur le site public ou la configuration principale.</p>
      <div class="gp-controls">
        <label>Compagnon <select id="gp-pet"><option value="panda">Panda géant</option><option value="red-panda">Panda roux</option></select></label>
        <label>Style graphique <select id="gp-style"><option value="vector">Original</option><option value="realistic">Hyperréaliste</option><option value="manga">Manga</option><option value="cartoon" selected>Dessin animé</option></select></label>
        <label>Animation <select id="gp-state"><option value="idle">Repos / clignement</option><option value="happy">Heureux</option><option value="feeding">Manger (bambou)</option><option value="playing">Jeu</option><option value="sleeping">Sommeil</option><option value="hungry">Faim</option><option value="dirty">Sale</option><option value="sick">Malade</option><option value="tired">Fatigué</option><option value="evolving">Évolution</option></select></label>
        <label><input id="gp-motion" type="checkbox"> Tester les animations même en mouvement réduit</label>
      </div>
      <div class="gp-stage"><div id="gp-preview"></div></div>
      <p id="gp-status" role="status">Aperçu privé, progression non enregistrée.</p>
      <a href="<?php echo esc_url(admin_url('tools.php?page=gamepet-private-preview')); ?>">Retour au GamePet principal</a>
    </div>
    <?php
}
