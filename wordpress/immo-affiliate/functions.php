<?php
/**
 * Immo Affiliate Network theme.
 *
 * Serves the landing page (front-page.php, a replica of immoaffiliate.de).
 * The partner portal (members' area) will be built on top of this theme.
 */

defined( 'ABSPATH' ) || exit;

define( 'IA_THEME_VERSION', '1.0.0' );

/** URL of a file in the theme's assets/ folder. */
function ia_asset( string $path ): string {
	return get_template_directory_uri() . '/assets/' . ltrim( $path, '/' );
}

add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style( 'immo-affiliate', ia_asset( 'site.css' ), array(), IA_THEME_VERSION );
	wp_enqueue_script( 'immo-affiliate', ia_asset( 'site.js' ), array(), IA_THEME_VERSION, true );
} );

// The page sets its own <title>, favicon and meta tags; keep wp_head() lean.
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'wp_print_styles', 'print_emoji_styles' );
remove_action( 'wp_head', 'wp_generator' );
remove_action( 'wp_head', 'wlwmanifest_link' );
remove_action( 'wp_head', 'rsd_link' );
remove_action( 'wp_head', 'wp_shortlink_wp_head' );
remove_action( 'wp_head', 'feed_links', 2 );
remove_action( 'wp_head', 'feed_links_extra', 3 );
remove_action( 'wp_head', 'wp_site_icon', 99 );
add_action( 'wp_enqueue_scripts', function () {
	wp_dequeue_style( 'wp-block-library' );
	wp_dequeue_style( 'global-styles' );
	wp_dequeue_style( 'classic-theme-styles' );
}, 100 );

/**
 * HTML pages must be revalidated so edits show up right away; static assets
 * keep their long cache lifetimes.
 */
add_action( 'send_headers', function () {
	if ( is_admin() || headers_sent() ) {
		return;
	}
	header( 'Cache-Control: no-cache, must-revalidate, max-age=0' );
	header_remove( 'Expires' );
} );

/**
 * No blog: posts, archives, feeds and search lead to the landing page, so
 * WordPress's default post list never shows up instead of the site.
 */
add_action( 'template_redirect', function () {
	if ( is_admin() ) {
		return;
	}
	if ( is_singular( 'post' ) || is_archive() || is_search() || is_feed() || ( is_home() && ! is_front_page() ) || is_paged() ) {
		wp_safe_redirect( home_url( '/' ), 301 );
		exit;
	}
}, 5 );
