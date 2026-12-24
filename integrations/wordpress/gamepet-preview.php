<?php
/**
 * Plugin Name: GamePet — aperçu privé
 * Description: Configuration et test du compagnon GamePet, réservés aux administrateurs. Aucun affichage public.
 * Version: 0.4.19
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * License: MIT
 */
if (!defined('ABSPATH')) { exit; }

function gamepet_preview_defaults() {
    return array('version'=>1,'siteId'=>'onegame-private-preview','name'=>'Renard','enabled'=>true,'theme'=>'auto','accent'=>'#60a5fa','pack'=>'fox','avatarStyle'=>'cartoon','avatars'=>(object)array(),'avatarUrl'=>'','floating'=>true,'startMinimized'=>false,'corner'=>'bottom-right','width'=>224,'zIndex'=>10000,'showStats'=>true,'showActions'=>true,'rules'=>array('decay'=>array('satiety'=>4,'happiness'=>3,'energy'=>5,'cleanliness'=>2,'affection'=>1),'sleepRecovery'=>12,'maxOfflineHours'=>24));
}

// Validate all saved fields on the server. No HTML, arbitrary script, or server fetches.
function gamepet_preview_image($value) {
    if (!is_string($value)) { return ''; }
    $value = trim($value);
    if (strpos($value, 'data:') === 0) {
        if (strlen($value) > 240040 || !preg_match('~^data:image/(png|webp|jpeg);base64,([A-Za-z0-9+/]+={0,2})$~D', $value, $parts)) { return ''; }
        $bytes = base64_decode($parts[2], true);
        if ($bytes === false || strlen($bytes) > 180000) { return ''; }
        $size = @getimagesizefromstring($bytes);
        if (!$size || $size[0] > 2048 || $size[1] > 2048 || $size['mime'] !== 'image/' . $parts[1]) { return ''; }
        return $value;
    }
    if (!$value || strlen($value) > 2048 || preg_match('/[\x00-\x20\\\\]/', $value)) { return ''; }
    if ($value[0] === '/' && substr($value,0,2) !== '//') { $value = home_url($value); }
    $parts = wp_parse_url($value);
    if (!is_array($parts) || empty($parts['host']) || !in_array(strtolower($parts['scheme'] ?? ''), array('https','http'), true) || isset($parts['user']) || isset($parts['pass'])) { return ''; }
    return esc_url_raw($value, array('http','https'));
}
function gamepet_preview_config($raw) {
    $d = gamepet_preview_defaults();
    if (!is_array($raw)) { return $d; }
    $enum = array('theme'=>array('auto','light','dark'),'pack'=>array('pixel','fox','raccoon','flask-blue','flask-purple','dragon','capybara','cat','dog','horse','tortoise','shark','velociraptor','unicorn','parrot','mouse','hamster','rat','lemming','pig','boar','peacock','snowy-owl','ermine','owl','eagle','bear','lion','meerkat','panda','red-panda','panther','giraffe','gorilla','python','alligator','axolotl','tardigrade','stegosaurus','trex','diplodocus','ankylosaurus','snail','ant','butterfly','ladybug','spider'),'avatarStyle'=>array('vector','realistic','manga','cartoon'),'corner'=>array('bottom-right','bottom-left','top-right','top-left'));
    foreach ($enum as $key=>$values) { if (in_array($raw[$key] ?? null, $values, true)) { $d[$key] = $raw[$key]; } }
    foreach (array('enabled','floating','startMinimized','showStats','showActions') as $key) { if (is_bool($raw[$key] ?? null)) { $d[$key] = $raw[$key]; } }
    foreach (array('width'=>array(180,360),'zIndex'=>array(1,100000)) as $key=>$bound) { if (is_numeric($raw[$key] ?? null)) { $d[$key] = (int)max($bound[0], min($bound[1], round($raw[$key]))); } }
    if (is_string($raw['name'] ?? null)) { $name = wp_html_excerpt(sanitize_text_field($raw['name']), 24, ''); if ($name !== '') { $d['name'] = $name; } }
    if (is_string($raw['accent'] ?? null) && preg_match('/^#[0-9a-f]{6}$/iD', $raw['accent'])) { $d['accent'] = $raw['accent']; }
    $avatars = array();
    foreach (array('idle','happy','hungry','sleeping','playing','dirty','sick','tired','evolving') as $state) {
        $value = gamepet_preview_image($raw['avatars'][$state] ?? '');
        if ($value !== '') { $avatars[$state] = $value; }
    }
    $d['avatars'] = (object)$avatars;
    $d['avatarUrl'] = gamepet_preview_image($raw['avatarUrl'] ?? '');
    foreach ($d['rules']['decay'] as $key=>$value) { if (is_numeric($raw['rules']['decay'][$key] ?? null)) { $d['rules']['decay'][$key] = max(0, min(100, (float)$raw['rules']['decay'][$key])); } }
    foreach (array('sleepRecovery'=>array(0,100),'maxOfflineHours'=>array(1,168)) as $key=>$bound) { if (is_numeric($raw['rules'][$key] ?? null)) { $d['rules'][$key] = max($bound[0], min($bound[1], (float)$raw['rules'][$key])); } }
    return $d;
}
function gamepet_preview_saved() {
    $saved = get_option('gamepet_private_preview_config', null);
    return is_array($saved) ? $saved : gamepet_preview_defaults();
}
function gamepet_preview_url() {
    return add_query_arg(array('gamepet_preview'=>'1','_wpnonce'=>wp_create_nonce('gamepet_preview')), home_url('/'));
}
function gamepet_preview_allowed() {
    if (is_admin() || !is_user_logged_in() || !current_user_can('manage_options')) { return false; }
    if (!isset($_GET['gamepet_preview'], $_GET['_wpnonce']) || !is_string($_GET['_wpnonce']) || $_GET['gamepet_preview'] !== '1') { return false; }
    return (bool) wp_verify_nonce(sanitize_text_field(wp_unslash($_GET['_wpnonce'])), 'gamepet_preview');
}
add_action('template_redirect', function () {
    if (!gamepet_preview_allowed()) { return; }
    if (!defined('DONOTCACHEPAGE')) { define('DONOTCACHEPAGE', true); }
    nocache_headers(); header('X-Robots-Tag: noindex, nofollow', true);
}, 0);
add_filter('wp_robots', function ($robots) {
    if (!gamepet_preview_allowed()) { return $robots; }
    unset($robots['index'], $robots['follow']); $robots['noindex'] = true; $robots['nofollow'] = true; return $robots;
});
add_action('wp_enqueue_scripts', function () {
    if (!gamepet_preview_allowed() || !function_exists('wp_enqueue_script_module')) { return; }
    wp_enqueue_script_module('gamepet-private-preview', plugins_url('assets/preview.js', __FILE__), array(), '0.4.19');
});
add_action('wp_footer', function () {
    if (!gamepet_preview_allowed()) { return; }
    echo '<script type="application/json" id="gamepet-preview-config">' . wp_json_encode(gamepet_preview_saved(), JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT) . '</script>';
}, 1);
add_action('admin_menu', function () {
    add_management_page('GamePet — réglages', 'GamePet — aperçu privé', 'manage_options', 'gamepet-private-preview', 'gamepet_preview_admin');
});
function gamepet_preview_admin() {
    if (!current_user_can('manage_options')) { wp_die('Accès réservé à l’administration.'); }
    $studio = add_query_arg(array('action'=>'gamepet_preview_studio','_wpnonce'=>wp_create_nonce('gamepet_preview_studio')), admin_url('admin-post.php'));
    echo '<div class="wrap"><h1>GamePet — réglages</h1><p>Prépare ton compagnon et enregistre sa configuration. Le test reste réservé aux administrateurs ; aucun affichage sur le site public.</p>';
    echo '<p><a class="button button-primary" href="' . esc_url(gamepet_preview_url()) . '" target="_blank" rel="noopener">Tester GamePet sur l’accueil</a> <a class="button" href="' . esc_url($studio) . '" target="_blank" rel="noopener">Ouvrir les réglages en plein écran</a></p>';
    echo '<iframe title="Réglages et aperçu GamePet" src="' . esc_url($studio) . '" style="width:100%;height:85vh;min-height:600px;border:0;background:#f5f7fc;" loading="eager"></iframe></div>';
}
add_action('admin_post_gamepet_preview_studio', function () {
    if (!current_user_can('manage_options')) { wp_die('Accès réservé à l’administration.', '', array('response'=>403)); }
    check_admin_referer('gamepet_preview_studio');
    nocache_headers(); header('X-Robots-Tag: noindex, nofollow', true); header('Referrer-Policy: same-origin');
    header('Content-Type: text/html; charset=UTF-8');
    $bootstrap = array('config'=>gamepet_preview_saved(),'defaultConfig'=>gamepet_preview_defaults(),'ajaxUrl'=>admin_url('admin-ajax.php'),'nonce'=>wp_create_nonce('gamepet_preview_save'),'previewUrl'=>gamepet_preview_url(),'adminUrl'=>admin_url('tools.php?page=gamepet-private-preview'));
    $template = file_get_contents(__DIR__ . '/studio.html');
    echo strtr($template, array('__GAMEPET_WP_ASSETS__'=>esc_url(plugins_url('studio/', __FILE__)), '__GAMEPET_WP_CONFIG__'=>wp_json_encode($bootstrap, JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT)));
    exit;
});
add_action('wp_ajax_gamepet_preview_save', function () {
    if (!current_user_can('manage_options') || ($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { wp_send_json_error(array('message'=>'Accès refusé.'),403); }
    check_ajax_referer('gamepet_preview_save', 'nonce');
    if (!isset($_POST['config']) || !is_string($_POST['config']) || strlen($_POST['config']) > 3000000) { wp_send_json_error(array('message'=>'Configuration invalide ou trop volumineuse.'),400); }
    $raw = json_decode(wp_unslash($_POST['config']), true);
    if (!is_array($raw) || ($raw['version'] ?? null) !== 1) { wp_send_json_error(array('message'=>'Configuration invalide.'),400); }
    $saved = gamepet_preview_config($raw);
    update_option('gamepet_private_preview_config', $saved, false);
    if (get_option('gamepet_private_preview_config') != $saved) { wp_send_json_error(array('message'=>'La configuration n’a pas pu être enregistrée.'),500); }
    wp_send_json_success(array('config'=>$saved));
});
