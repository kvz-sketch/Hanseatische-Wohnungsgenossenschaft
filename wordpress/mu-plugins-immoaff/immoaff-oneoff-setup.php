<?php
/**
 * One-time setup for immoaff.gerlach-group.de, then deletes itself:
 * asks search engines not to index the staging copy, removes WordPress's
 * sample content, shows the theme's front page and sets pretty permalinks
 * (needed for the partner portal's URLs later).
 */

defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	if ( ! add_option( 'immoaff_oneoff_setup_lock', time(), '', 'no' ) ) {
		return;
	}
	update_option( 'blog_public', '0' );
	update_option( 'show_on_front', 'posts' );
	update_option( 'timezone_string', 'Europe/Berlin' );
	update_option( 'users_can_register', 0 );
	foreach ( get_posts( array( 'post_type' => array( 'post', 'page' ), 'post_status' => 'any', 'numberposts' => -1 ) ) as $post ) {
		if ( in_array( $post->post_name, array( 'hello-world', 'hallo-welt', 'sample-page', 'beispiel-seite' ), true ) ) {
			wp_delete_post( $post->ID, true );
		}
	}
	foreach ( get_comments( array( 'number' => 0 ) ) as $c ) {
		wp_delete_comment( $c->comment_ID, true );
	}
	update_option( 'permalink_structure', '/%postname%/' );
	flush_rewrite_rules( false );
	delete_option( 'immoaff_oneoff_setup_lock' );
	@unlink( __FILE__ );
}, 20 );
