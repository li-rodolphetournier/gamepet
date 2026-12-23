<?php
/**
 * Plugin Name: GamePet — aperçu privé
 * Description: Test du compagnon GamePet sur le thème WordPress, uniquement pour les administrateurs via un lien signé. Aucun affichage public.
 * Version: 0.1.0
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * License: MIT
 */
if (!defined('ABSPATH')) { exit; }

function gamepet_preview_allowed() {
    if (is_admin() || !is_user_logged_in() || !current_user_can('manage_options')) { return false; }
    if (!isset($_GET['gamepet_preview'], $_GET['_wpnonce']) || !is_string($_GET['_wpnonce']) || $_GET['gamepet_preview'] !== '1') { return false; }
    return (bool) wp_verify_nonce(sanitize_text_field(wp_unslash($_GET['_wpnonce'])), 'gamepet_preview');
}

add_action('template_redirect', function () {
    if (!gamepet_preview_allowed()) { return; }
    if (!defined('DONOTCACHEPAGE')) { define('DONOTCACHEPAGE', true); }
    nocache_headers();
    header('X-Robots-Tag: noindex, nofollow', true);
}, 0);

add_filter('wp_robots', function ($robots) {
    if (!gamepet_preview_allowed()) { return $robots; }
    unset($robots['index'], $robots['follow']);
    $robots['noindex'] = true;
    $robots['nofollow'] = true;
    return $robots;
});

add_action('wp_enqueue_scripts', function () {
    if (!gamepet_preview_allowed() || !function_exists('wp_enqueue_script_module')) { return; }
    wp_enqueue_script_module('gamepet-private-preview', plugins_url('assets/preview.js', __FILE__), array(), '0.1.0');
});

add_action('admin_menu', function () {
    add_management_page('GamePet — aperçu privé', 'GamePet — aperçu privé', 'manage_options', 'gamepet-private-preview', 'gamepet_preview_admin');
});

function gamepet_preview_admin() {
    if (!current_user_can('manage_options')) { wp_die('Accès réservé à l’administration.'); }
    $url = wp_nonce_url(add_query_arg('gamepet_preview', '1', home_url('/')), 'gamepet_preview');
    echo '<div class="wrap"><h1>GamePet — aperçu privé</h1><p>Le compagnon n’apparaît que pour un administrateur connecté utilisant ce lien signé. Le site public, les articles et le thème restent inchangés.</p>';
    echo '<p><a class="button button-primary" href="' . esc_url($url) . '" target="_blank" rel="noopener">Tester GamePet sur l’accueil</a></p>';
    echo '<p>Déplacez ou minimisez le renard, testez ses actions puis Dormir. Actualisez pour vérifier la sauvegarde locale. Le respect du mouvement réduit reste actif.</p></div>';
}
