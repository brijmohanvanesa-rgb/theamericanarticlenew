<?php
/**
 * Vallo Review Theme Functions
 *
 * @package Vallo_Review
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'VALLO_REVIEW_VERSION', '1.0.0' );

/**
 * Theme setup.
 */
function vallo_review_setup() {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support(
		'html5',
		array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' )
	);
	add_theme_support(
		'custom-logo',
		array(
			'height'      => 60,
			'width'       => 220,
			'flex-width'  => true,
			'flex-height' => true,
		)
	);

	register_nav_menus(
		array(
			'primary' => __( 'Primary Navigation', 'vallo-review' ),
			'footer'  => __( 'Footer Navigation', 'vallo-review' ),
		)
	);

	add_image_size( 'vallo-lead', 1200, 675, true );
	add_image_size( 'vallo-card', 800, 600, true );
	add_image_size( 'vallo-thumb', 240, 240, true );
}
add_action( 'after_setup_theme', 'vallo_review_setup' );

/**
 * Enqueue fonts, stylesheet, and interactive theme script.
 */
function vallo_review_scripts() {
	wp_enqueue_style(
		'vallo-review-fonts',
		'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
		array(),
		null
	);

	wp_enqueue_style(
		'vallo-review-style',
		get_stylesheet_uri(),
		array( 'vallo-review-fonts' ),
		VALLO_REVIEW_VERSION
	);

	wp_enqueue_script(
		'vallo-review-script',
		get_template_directory_uri() . '/assets/js/theme.js',
		array(),
		VALLO_REVIEW_VERSION,
		true
	);
}
add_action( 'wp_enqueue_scripts', 'vallo_review_scripts' );

/**
 * Estimate reading time in minutes.
 */
function vallo_review_read_time( $post_id = null ) {
	$content = get_post_field( 'post_content', $post_id ? $post_id : get_the_ID() );
	$words   = str_word_count( wp_strip_all_tags( $content ) );
	return max( 2, (int) ceil( $words / 210 ) );
}

/**
 * Convert a metric value & unit to Imperial for display attributes.
 */
function vallo_review_convert_imperial( $value, $unit ) {
	$num = floatval( str_replace( ',', '', (string) $value ) );
	$u   = trim( (string) $unit );
	if ( ! is_numeric( str_replace( ',', '', (string) $value ) ) ) {
		return array( 'value' => $value, 'unit' => $unit );
	}

	$fmt = function( $n ) {
		return abs( $n ) >= 100 ? number_format( round( $n ) ) : (string) round( $n, 1 );
	};

	switch ( $u ) {
		case 'kW':
			return array( 'value' => $fmt( $num * 1.34102 ), 'unit' => 'hp' );
		case 'Nm':
			return array( 'value' => $fmt( $num * 0.737562 ), 'unit' => 'lb-ft' );
		case 'kg':
			return array( 'value' => $fmt( $num * 2.20462 ), 'unit' => 'lbs' );
		case 'mm':
			return array( 'value' => $fmt( $num * 0.0393701 ), 'unit' => 'in' );
		case 'km/h':
			return array( 'value' => $fmt( $num * 0.621371 ), 'unit' => 'mph' );
		case '°C':
			return array( 'value' => $fmt( ( $num * 9 / 5 ) + 32 ), 'unit' => '°F' );
		case 'bar':
			return array( 'value' => $fmt( $num * 14.5038 ), 'unit' => 'psi' );
		default:
			return array( 'value' => $value, 'unit' => $unit );
	}
}

/**
 * Retrieve structured technical specifications for a post.
 */
function vallo_review_get_specs( $post_id = null ) {
	$pid = $post_id ? $post_id : get_the_ID();
	$raw = get_post_meta( $pid, '_vallo_specs_json', true );
	if ( empty( $raw ) ) {
		return array();
	}
	$decoded = json_decode( $raw, true );
	return is_array( $decoded ) ? $decoded : array();
}

/**
 * Register Meta Box in WP Admin for Technical Specs, Author Role, and Camera EXIF.
 */
function vallo_review_register_meta_boxes() {
	add_meta_box(
		'vallo_review_tech_specs',
		__( 'Vallo Review: Contributor & Technical Performance Specs', 'vallo-review' ),
		'vallo_review_meta_box_callback',
		'post',
		'normal',
		'high'
	);
}
add_action( 'add_meta_boxes', 'vallo_review_register_meta_boxes' );

function vallo_review_meta_box_callback( $post ) {
	wp_nonce_field( 'vallo_review_save_meta', 'vallo_review_meta_nonce' );
	$role   = get_post_meta( $post->ID, '_vallo_author_role', true );
	$org    = get_post_meta( $post->ID, '_vallo_author_org', true );
	$exif   = get_post_meta( $post->ID, '_vallo_camera_exif', true );
	$specs  = vallo_review_get_specs( $post->ID );
	$pretty = ! empty( $specs ) ? wp_json_encode( $specs, JSON_PRETTY_PRINT ) : "[\n  {\n    \"group\": \"Powertrain\",\n    \"label\": \"Peak Output\",\n    \"value\": \"680\",\n    \"unit\": \"kW\",\n    \"baseline\": \"520 kW baseline\",\n    \"note\": \"Measured at 800V DC link\"\n  }\n]";
	?>
	<p>
		<label for="vallo_author_role"><strong><?php esc_html_e( 'Guest Contributor Role / Title', 'vallo-review' ); ?></strong></label><br>
		<input type="text" id="vallo_author_role" name="vallo_author_role" value="<?php echo esc_attr( $role ); ?>" class="regular-text" placeholder="Principal Powertrain Architect">
	</p>
	<p>
		<label for="vallo_author_org"><strong><?php esc_html_e( 'Organization', 'vallo-review' ); ?></strong></label><br>
		<input type="text" id="vallo_author_org" name="vallo_author_org" value="<?php echo esc_attr( $org ); ?>" class="regular-text" placeholder="Vance Motorsport Systems">
	</p>
	<p>
		<label for="vallo_camera_exif"><strong><?php esc_html_e( 'Camera / EXIF Telemetry', 'vallo-review' ); ?></strong></label><br>
		<input type="text" id="vallo_camera_exif" name="vallo_camera_exif" value="<?php echo esc_attr( $exif ); ?>" class="large-text" placeholder="Leica SL3 · APO-Summicron 35mm f/2 · f/4.0 · 1/250 s · ISO 200">
	</p>
	<p>
		<label for="vallo_specs_json"><strong><?php esc_html_e( 'Technical Performance Specifications (JSON array)', 'vallo-review' ); ?></strong></label><br>
		<textarea id="vallo_specs_json" name="vallo_specs_json" rows="10" class="large-text code"><?php echo esc_textarea( $pretty ); ?></textarea>
	</p>
	<?php
}

function vallo_review_save_meta( $post_id ) {
	if ( ! isset( $_POST['vallo_review_meta_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['vallo_review_meta_nonce'] ) ), 'vallo_review_save_meta' ) ) {
		return;
	}
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}

	if ( isset( $_POST['vallo_author_role'] ) ) {
		update_post_meta( $post_id, '_vallo_author_role', sanitize_text_field( wp_unslash( $_POST['vallo_author_role'] ) ) );
	}
	if ( isset( $_POST['vallo_author_org'] ) ) {
		update_post_meta( $post_id, '_vallo_author_org', sanitize_text_field( wp_unslash( $_POST['vallo_author_org'] ) ) );
	}
	if ( isset( $_POST['vallo_camera_exif'] ) ) {
		update_post_meta( $post_id, '_vallo_camera_exif', sanitize_text_field( wp_unslash( $_POST['vallo_camera_exif'] ) ) );
	}
	if ( isset( $_POST['vallo_specs_json'] ) ) {
		$raw_json = wp_unslash( $_POST['vallo_specs_json'] );
		$decoded  = json_decode( $raw_json, true );
		if ( is_array( $decoded ) ) {
			update_post_meta( $post_id, '_vallo_specs_json', wp_json_encode( $decoded ) );
		}
	}
}
add_action( 'save_post', 'vallo_review_save_meta' );

/**
 * Front-end Guest Post Submission Handler (for logged-in or guest contributors).
 */
function vallo_review_handle_guest_submission() {
	if ( ! isset( $_POST['vallo_guest_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['vallo_guest_nonce'] ) ), 'vallo_guest_post_submit' ) ) {
		wp_die( esc_html__( 'Security check failed. Please go back and try again.', 'vallo-review' ) );
	}

	$title   = isset( $_POST['guest_title'] ) ? sanitize_text_field( wp_unslash( $_POST['guest_title'] ) ) : '';
	$summary = isset( $_POST['guest_summary'] ) ? sanitize_textarea_field( wp_unslash( $_POST['guest_summary'] ) ) : '';
	$body    = isset( $_POST['guest_body'] ) ? wp_kses_post( wp_unslash( $_POST['guest_body'] ) ) : '';
	$author  = isset( $_POST['guest_author'] ) ? sanitize_text_field( wp_unslash( $_POST['guest_author'] ) ) : '';
	$role    = isset( $_POST['guest_role'] ) ? sanitize_text_field( wp_unslash( $_POST['guest_role'] ) ) : '';
	$org     = isset( $_POST['guest_org'] ) ? sanitize_text_field( wp_unslash( $_POST['guest_org'] ) ) : '';
	$cat_id  = isset( $_POST['guest_category'] ) ? absint( $_POST['guest_category'] ) : 0;
	$exif    = isset( $_POST['guest_exif'] ) ? sanitize_text_field( wp_unslash( $_POST['guest_exif'] ) ) : '';

	if ( strlen( $title ) < 8 || strlen( $body ) < 40 || empty( $author ) ) {
		$redirect = add_query_arg( 'guest_status', 'error', wp_get_referer() ? wp_get_referer() : home_url( '/' ) );
		wp_safe_redirect( $redirect );
		exit;
	}

	$specs = array();
	if ( isset( $_POST['spec_label'], $_POST['spec_value'] ) && is_array( $_POST['spec_label'] ) ) {
		$groups = isset( $_POST['spec_group'] ) ? (array) wp_unslash( $_POST['spec_group'] ) : array();
		$labels = (array) wp_unslash( $_POST['spec_label'] );
		$values = (array) wp_unslash( $_POST['spec_value'] );
		$units  = isset( $_POST['spec_unit'] ) ? (array) wp_unslash( $_POST['spec_unit'] ) : array();
		$notes  = isset( $_POST['spec_note'] ) ? (array) wp_unslash( $_POST['spec_note'] ) : array();

		foreach ( $labels as $i => $lbl ) {
			$lbl_clean = sanitize_text_field( $lbl );
			$val_clean = isset( $values[ $i ] ) ? sanitize_text_field( $values[ $i ] ) : '';
			if ( '' !== $lbl_clean && '' !== $val_clean ) {
				$specs[] = array(
					'group'    => isset( $groups[ $i ] ) && '' !== trim( $groups[ $i ] ) ? sanitize_text_field( $groups[ $i ] ) : 'Performance',
					'label'    => $lbl_clean,
					'value'    => $val_clean,
					'unit'     => isset( $units[ $i ] ) ? sanitize_text_field( $units[ $i ] ) : '',
					'baseline' => '',
					'note'     => isset( $notes[ $i ] ) ? sanitize_text_field( $notes[ $i ] ) : '',
				);
			}
		}
	}

	$post_status = current_user_can( 'publish_posts' ) ? 'publish' : 'pending';
	$post_id     = wp_insert_post(
		array(
			'post_title'    => $title,
			'post_excerpt'  => $summary,
			'post_content'  => $body,
			'post_status'   => $post_status,
			'post_type'     => 'post',
			'post_category' => $cat_id ? array( $cat_id ) : array(),
		)
	);

	if ( ! is_wp_error( $post_id ) && $post_id ) {
		update_post_meta( $post_id, '_vallo_guest_author_name', $author );
		update_post_meta( $post_id, '_vallo_author_role', $role );
		update_post_meta( $post_id, '_vallo_author_org', $org );
		update_post_meta( $post_id, '_vallo_camera_exif', $exif );
		if ( ! empty( $specs ) ) {
			update_post_meta( $post_id, '_vallo_specs_json', wp_json_encode( $specs ) );
		}

		if ( ! empty( $_FILES['guest_photo']['name'] ) ) {
			require_once ABSPATH . 'wp-admin/includes/image.php';
			require_once ABSPATH . 'wp-admin/includes/file.php';
			require_once ABSPATH . 'wp-admin/includes/media.php';
			$attachment_id = media_handle_upload( 'guest_photo', $post_id );
			if ( ! is_wp_error( $attachment_id ) ) {
				set_post_thumbnail( $post_id, $attachment_id );
			}
		}
	}

	$redirect = add_query_arg(
		'guest_status',
		'publish' === $post_status ? 'published' : 'pending',
		wp_get_referer() ? wp_get_referer() : home_url( '/' )
	);
	wp_safe_redirect( $redirect );
	exit;
}
add_action( 'admin_post_vallo_submit_guest_post', 'vallo_review_handle_guest_submission' );
add_action( 'admin_post_nopriv_vallo_submit_guest_post', 'vallo_review_handle_guest_submission' );

/**
 * Helper to resolve Submit Guest Post page URL.
 */
function vallo_review_submit_page_url() {
	$pages = get_pages(
		array(
			'meta_key'   => '_wp_page_template',
			'meta_value' => 'page-submit-guest-post.php',
			'number'     => 1,
		)
	);
	if ( ! empty( $pages ) ) {
		return get_permalink( $pages[0]->ID );
	}
	return home_url( '/#guest-submit' );
}
