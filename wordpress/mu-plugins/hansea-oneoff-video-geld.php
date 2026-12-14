<?php
/**
 * One-time change, then deletes itself: the video in the section "Was
 * passiert mit Ihrem Geld?" on the live landing page plays the new upload
 * wj6RIZHIldA. The old video LN4jH5tXYwk is no longer on YouTube. Only video
 * widgets that point at the old video are touched; their other settings
 * (privacy mode, overlay image, lazy load) stay.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	if ( ! did_action( 'elementor/loaded' ) ) {
		return;
	}
	if ( ! add_option( 'hansea_oneoff_video_geld_lock', time(), '', 'no' ) ) {
		return;
	}

	$old = 'LN4jH5tXYwk';
	$new = 'https://www.youtube.com/watch?v=wj6RIZHIldA';

	$page_id = (int) get_option( 'page_on_front' );
	$raw     = $page_id ? (string) get_post_meta( $page_id, '_elementor_data', true ) : '';
	$data    = json_decode( $raw, true );

	if ( is_array( $data ) ) {
		$changed = 0;
		$walk    = function ( array &$elements ) use ( &$walk, $old, $new, &$changed ) {
			foreach ( $elements as &$el ) {
				if ( 'video' === ( $el['widgetType'] ?? '' ) && false !== strpos( (string) ( $el['settings']['youtube_url'] ?? '' ), $old ) ) {
					$el['settings']['youtube_url'] = $new;
					$changed++;
				}
				if ( ! empty( $el['elements'] ) && is_array( $el['elements'] ) ) {
					$walk( $el['elements'] );
				}
			}
		};
		$walk( $data );

		if ( $changed ) {
			$untouched = md5( $raw ) === get_post_meta( $page_id, 'hansea_landing_hash', true );
			$encoded   = wp_json_encode( $data );
			update_post_meta( $page_id, '_elementor_data', wp_slash( $encoded ) );
			if ( $untouched ) {
				update_post_meta( $page_id, 'hansea_landing_hash', md5( $encoded ) );
			}
			delete_post_meta( $page_id, '_elementor_css' );
		}
	}

	if ( class_exists( '\Elementor\Plugin' ) && isset( \Elementor\Plugin::$instance->files_manager ) ) {
		\Elementor\Plugin::$instance->files_manager->clear_cache();
	}
	// LiteSpeed page cache, if the plugin is active.
	do_action( 'litespeed_purge_all' );

	delete_option( 'hansea_oneoff_video_geld_lock' );
	@unlink( __FILE__ );
}, 20 );
