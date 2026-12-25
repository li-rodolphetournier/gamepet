<?php
/**
 * Plugin Name: GamePet Hybrid (prototype opt-in)
 * Description: Shortcode opt-in for the shared guest widget. No public activation or rewards by default.
 * Version: 0.1.0
 */
if (!defined('ABSPATH')) exit;
add_shortcode('gamepet', function($attrs) {
    $atts = shortcode_atts(array('animal'=>'pixel', 'style'=>'cartoon'), $attrs);
    $animal = sanitize_key($atts['animal']);
    $style = in_array($atts['style'], array('vector','realistic','manga','cartoon'), true) ? $atts['style'] : 'cartoon';
    // The operator must explicitly configure a trusted HTTPS widget URL.
    $src = defined('GAMEPET_WIDGET_URL') ? esc_url_raw(GAMEPET_WIDGET_URL, array('https')) : '';
    if (!$src || !wp_http_validate_url($src)) return '';
    wp_enqueue_script_module('gamepet-hybrid-widget', $src, array(), '0.1.0');
    wp_enqueue_script('gamepet-hybrid-dedupe', plugins_url('dedupe.js', __FILE__), array(), '0.1.0', true);
    return '<game-pet data-gamepet-site avatar-pack="'.esc_attr($animal).'" avatar-style="'.esc_attr($style).'"></game-pet>';
});
