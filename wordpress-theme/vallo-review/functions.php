<?php
/**
 * Vallo Review Theme Functions
 *
 * @package Vallo_Review
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'VALLO_REVIEW_VERSION', '1.6.0' );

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
 * Ensure all core editorial industry & topic categories exist in WordPress.
 */
function vallo_review_register_default_categories() {
	$default_categories = array(
		'Automotive',
		'Energy',
		'Manufacturing',
		'Logistics',
		'Hospitality',
		'Audio Tech',
		'Construction',
		'Finance',
		'Health',
		'Business',
		'Law',
		'Lifestyle',
		'Sports',
		'Education',
		'E-commerce',
		'Blog',
	);

	foreach ( $default_categories as $cat_name ) {
		if ( ! term_exists( $cat_name, 'category' ) ) {
			wp_insert_term( $cat_name, 'category' );
		}
	}

	update_option( 'vallo_review_cats_version', VALLO_REVIEW_VERSION );
}
add_action( 'after_switch_theme', 'vallo_review_register_default_categories' );

function vallo_review_maybe_seed_categories() {
	if ( get_option( 'vallo_review_cats_version' ) !== VALLO_REVIEW_VERSION ) {
		vallo_review_register_default_categories();
	}
}
add_action( 'init', 'vallo_review_maybe_seed_categories', 20 );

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
		array(
			'strategy'  => 'defer',
			'in_footer' => true,
		)
	);
}
add_action( 'wp_enqueue_scripts', 'vallo_review_scripts' );

/**
 * Strip legacy WordPress head bloat (emojis, generator) for improved Core Web Vitals.
 */
function vallo_review_clean_head() {
	remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
	remove_action( 'admin_print_scripts', 'print_emoji_detection_script' );
	remove_action( 'wp_print_styles', 'print_emoji_styles' );
	remove_action( 'admin_print_styles', 'print_emoji_styles' );
	remove_action( 'wp_head', 'wp_generator' );
}
add_action( 'init', 'vallo_review_clean_head' );

/**
 * Output Technical SEO metadata, OpenGraph, Twitter Cards, and Schema.org JSON-LD.
 */
function vallo_review_seo_head() {
	$site_name = get_bloginfo( 'name' );
	$site_desc = get_bloginfo( 'description' );
	$fallback_desc = $site_desc ? $site_desc : __( 'Independent industry briefings, high-resolution photo galleries, and verified technical performance specifications.', 'vallo-review' );

	$title     = wp_get_document_title();
	$desc      = $fallback_desc;
	$canonical = home_url( '/' );
	$og_type   = 'website';
	$og_image  = get_template_directory_uri() . '/screenshot.png';

	if ( is_singular() ) {
		$post_id = get_queried_object_id();
		$excerpt = wp_strip_all_tags( get_the_excerpt( $post_id ) );
		if ( ! $excerpt ) {
			$excerpt = wp_trim_words( wp_strip_all_tags( get_post_field( 'post_content', $post_id ) ), 26 );
		}
		$desc      = $excerpt ? $excerpt : $fallback_desc;
		$canonical = get_permalink( $post_id );
		$og_type   = is_single() ? 'article' : 'website';
		$thumb     = get_the_post_thumbnail_url( $post_id, 'vallo-lead' );
		if ( $thumb ) {
			$og_image = $thumb;
		}
	} elseif ( is_category() || is_tag() ) {
		$term      = get_queried_object();
		$canonical = get_term_link( $term );
		if ( ! empty( $term->description ) ) {
			$desc = wp_strip_all_tags( $term->description );
		}
	} elseif ( is_search() ) {
		$canonical = get_search_link();
	}

	if ( is_wp_error( $canonical ) ) {
		$canonical = home_url( '/' );
	}
	?>
	<meta name="description" content="<?php echo esc_attr( wp_html_excerpt( $desc, 158, '...' ) ); ?>">
	<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
	<?php if ( ! function_exists( 'wp_get_canonical_url' ) || ! is_singular() ) : ?>
		<link rel="canonical" href="<?php echo esc_url( $canonical ); ?>">
	<?php endif; ?>
	<link rel="alternate" type="text/plain" title="LLMs.txt AI Index" href="<?php echo esc_url( home_url( '/llms.txt' ) ); ?>">
	<?php if ( is_single() ) : ?>
		<link rel="alternate" type="text/markdown" title="Markdown Article & Telemetry" href="<?php echo esc_url( add_query_arg( 'format', 'md', $canonical ) ); ?>">
	<?php endif; ?>
	<meta property="og:site_name" content="<?php echo esc_attr( $site_name ); ?>">
	<meta property="og:type" content="<?php echo esc_attr( $og_type ); ?>">
	<meta property="og:title" content="<?php echo esc_attr( $title ); ?>">
	<meta property="og:description" content="<?php echo esc_attr( wp_html_excerpt( $desc, 158, '...' ) ); ?>">
	<meta property="og:url" content="<?php echo esc_url( $canonical ); ?>">
	<meta property="og:image" content="<?php echo esc_url( $og_image ); ?>">
	<meta name="twitter:card" content="summary_large_image">
	<meta name="twitter:title" content="<?php echo esc_attr( $title ); ?>">
	<meta name="twitter:description" content="<?php echo esc_attr( wp_html_excerpt( $desc, 158, '...' ) ); ?>">
	<meta name="twitter:image" content="<?php echo esc_url( $og_image ); ?>">
	<?php
	$schema = array(
		'@context'        => 'https://schema.org',
		'@type'           => 'WebSite',
		'@id'             => home_url( '/#website' ),
		'name'            => $site_name,
		'url'             => home_url( '/' ),
		'potentialAction' => array(
			'@type'       => 'SearchAction',
			'target'      => home_url( '/?s={search_term_string}' ),
			'query-input' => 'required name=search_term_string',
		),
	);

	if ( is_single() ) {
		$pid         = get_queried_object_id();
		$author_name = get_post_meta( $pid, '_vallo_guest_author_name', true );
		$author_role = get_post_meta( $pid, '_vallo_author_role', true );
		$author_org  = get_post_meta( $pid, '_vallo_author_org', true );
		if ( ! $author_name ) {
			$author_name = get_the_author_meta( 'display_name', get_post_field( 'post_author', $pid ) );
		}
		$cats     = get_the_category( $pid );
		$cat_name = ! empty( $cats ) ? $cats[0]->name : 'Industry';
		$cat_url  = ! empty( $cats ) ? get_category_link( $cats[0]->term_id ) : home_url( '/' );
		$specs    = vallo_review_get_specs( $pid );

		$variable_measured = array();
		$keyword_list      = array( $cat_name );
		foreach ( $specs as $spec ) {
			$lbl    = isset( $spec['label'] ) ? $spec['label'] : '';
			$val    = isset( $spec['value'] ) ? $spec['value'] : '';
			$unit   = isset( $spec['unit'] ) ? $spec['unit'] : '';
			$grp    = isset( $spec['group'] ) ? $spec['group'] : 'Performance';
			$note   = isset( $spec['note'] ) ? $spec['note'] : '';
			$imp    = vallo_review_convert_imperial( $val, $unit );
			if ( '' !== $lbl ) {
				$keyword_list[]      = $lbl;
				$variable_measured[] = array(
					'@type'       => 'PropertyValue',
					'propertyID'  => $grp,
					'name'        => $lbl,
					'value'       => $val,
					'unitText'    => $unit,
					'description' => trim( $imp['value'] . ' ' . $imp['unit'] . ( $note ? ' · ' . $note : '' ) ),
				);
			}
		}

		$author_schema = array(
			'@type' => 'Person',
			'name'  => $author_name,
		);
		if ( $author_role ) {
			$author_schema['jobTitle'] = $author_role;
		}
		if ( $author_org ) {
			$author_schema['worksFor'] = array(
				'@type' => 'Organization',
				'name'  => $author_org,
			);
		}

		$md_url = add_query_arg( 'format', 'md', $canonical );
		$schema = array(
			'@context' => 'https://schema.org',
			'@graph'   => array(
				array(
					'@type'               => 'TechArticle',
					'@id'                 => $canonical . '#article',
					'headline'            => get_the_title( $pid ),
					'description'         => wp_html_excerpt( $desc, 158, '...' ),
					'image'               => array( $og_image ),
					'datePublished'       => get_the_date( 'c', $pid ),
					'dateModified'        => get_the_modified_date( 'c', $pid ),
					'articleSection'      => $cat_name,
					'keywords'            => implode( ', ', array_slice( $keyword_list, 0, 8 ) ),
					'isAccessibleForFree' => true,
					'speakable'           => array(
						'@type'       => 'SpeakableSpecification',
						'cssSelector' => array( 'h1.vr-article-title', '.vr-prose > p:first-of-type' ),
					),
					'variableMeasured'    => $variable_measured,
					'encoding'            => array(
						'@type'          => 'MediaObject',
						'encodingFormat' => 'text/markdown',
						'contentUrl'     => $md_url,
					),
					'author'              => $author_schema,
					'publisher'           => array(
						'@type' => 'Organization',
						'@id'   => home_url( '/#organization' ),
						'name'  => $site_name,
					),
					'mainEntityOfPage'    => array(
						'@type' => 'WebPage',
						'@id'   => $canonical,
					),
				),
				array(
					'@type'           => 'BreadcrumbList',
					'@id'             => $canonical . '#breadcrumb',
					'itemListElement' => array(
						array(
							'@type'    => 'ListItem',
							'position' => 1,
							'name'     => __( 'Magazine', 'vallo-review' ),
							'item'     => home_url( '/' ),
						),
						array(
							'@type'    => 'ListItem',
							'position' => 2,
							'name'     => $cat_name,
							'item'     => is_wp_error( $cat_url ) ? home_url( '/' ) : $cat_url,
						),
						array(
							'@type'    => 'ListItem',
							'position' => 3,
							'name'     => get_the_title( $pid ),
							'item'     => $canonical,
						),
					),
				),
			),
		);
	}
	?>
	<script type="application/ld+json"><?php echo wp_json_encode( $schema ); ?></script>
	<?php
}
add_action( 'wp_head', 'vallo_review_seo_head', 5 );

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

/**
 * Register AI Platform & Agent discovery endpoints (/llms.txt, /llms-full.txt, /.well-known/ai-agent.json).
 */
function vallo_review_register_ai_routes() {
	add_rewrite_rule( '^llms\.txt$', 'index.php?vallo_ai=llms', 'top' );
	add_rewrite_rule( '^llms-full\.txt$', 'index.php?vallo_ai=llms_full', 'top' );
	add_rewrite_rule( '^\.well-known/ai-agent\.json$', 'index.php?vallo_ai=agent', 'top' );
}
add_action( 'init', 'vallo_review_register_ai_routes' );

function vallo_review_flush_rewrites_on_activate() {
	vallo_review_register_ai_routes();
	flush_rewrite_rules();
}
add_action( 'after_switch_theme', 'vallo_review_flush_rewrites_on_activate' );

function vallo_review_ai_query_vars( $vars ) {
	$vars[] = 'vallo_ai';
	$vars[] = 'format';
	return $vars;
}
add_filter( 'query_vars', 'vallo_review_ai_query_vars' );

/**
 * Format a WordPress post + technical performance specs as clean Markdown for AI agents.
 */
function vallo_review_format_post_markdown( $post_obj ) {
	$pid         = $post_obj->ID;
	$title       = get_the_title( $pid );
	$permalink   = get_permalink( $pid );
	$cats        = get_the_category( $pid );
	$cat_name    = ! empty( $cats ) ? $cats[0]->name : 'Industry';
	$author_name = get_post_meta( $pid, '_vallo_guest_author_name', true );
	$author_role = get_post_meta( $pid, '_vallo_author_role', true );
	$author_org  = get_post_meta( $pid, '_vallo_author_org', true );
	$exif        = get_post_meta( $pid, '_vallo_camera_exif', true );
	$specs       = vallo_review_get_specs( $pid );

	if ( empty( $author_name ) ) {
		$author_name = get_the_author_meta( 'display_name', $post_obj->post_author );
	}

	$excerpt = wp_strip_all_tags( get_the_excerpt( $pid ) );
	$body    = trim( wp_strip_all_tags( str_replace( array( '</p>', '</h2>', '</h3>', '<br>', '<br />' ), "\n\n", $post_obj->post_content ) ) );

	$lines = array(
		'---',
		'title: "' . str_replace( '"', '\\"', $title ) . '"',
		'category: "' . str_replace( '"', '\\"', $cat_name ) . '"',
		'author: "' . str_replace( '"', '\\"', $author_name ) . '"',
		'published: "' . get_the_date( 'c', $pid ) . '"',
		'canonical_url: "' . esc_url_raw( $permalink ) . '"',
		'---',
		'',
		'# ' . $title,
		'',
		'- **Category**: ' . $cat_name,
		'- **Contributor**: ' . $author_name . ( $author_role ? ' (' . $author_role . ( $author_org ? ', ' . $author_org : '' ) . ')' : '' ),
		'- **Published**: ' . get_the_date( 'Y-m-d', $pid ),
		'- **URL**: ' . esc_url_raw( $permalink ),
		'',
	);

	if ( $excerpt ) {
		$lines[] = '## Executive Summary';
		$lines[] = '';
		$lines[] = $excerpt;
		$lines[] = '';
	}

	$lines[] = '## Full Technical Article';
	$lines[] = '';
	$lines[] = $body;
	$lines[] = '';

	if ( ! empty( $specs ) ) {
		$lines[] = '## Technical Performance Specifications';
		$lines[] = '';
		$lines[] = '| Group | Parameter | SI Value | Imperial Value | Baseline | Notes |';
		$lines[] = '| --- | --- | --- | --- | --- | --- |';
		foreach ( $specs as $spec ) {
			$grp  = isset( $spec['group'] ) ? $spec['group'] : 'Performance';
			$lbl  = isset( $spec['label'] ) ? $spec['label'] : '';
			$val  = isset( $spec['value'] ) ? $spec['value'] : '';
			$unit = isset( $spec['unit'] ) ? $spec['unit'] : '';
			$base = isset( $spec['baseline'] ) ? $spec['baseline'] : '—';
			$note = isset( $spec['note'] ) ? $spec['note'] : '—';
			$imp  = vallo_review_convert_imperial( $val, $unit );
			$si_s = trim( $val . ' ' . $unit );
			$im_s = trim( $imp['value'] . ' ' . $imp['unit'] );
			$lines[] = '| ' . str_replace( '|', '\|', $grp ) . ' | ' . str_replace( '|', '\|', $lbl ) . ' | ' . str_replace( '|', '\|', $si_s ) . ' | ' . str_replace( '|', '\|', $im_s ) . ' | ' . str_replace( '|', '\|', $base ? $base : '—' ) . ' | ' . str_replace( '|', '\|', $note ? $note : '—' ) . ' |';
		}
		$lines[] = '';
	}

	if ( $exif ) {
		$lines[] = '## Optical Telemetry / EXIF';
		$lines[] = '';
		$lines[] = '- ' . $exif;
		$lines[] = '';
	}

	return implode( "\n", $lines );
}

/**
 * Serve /llms.txt, /llms-full.txt, /.well-known/ai-agent.json, and ?format=md endpoints.
 */
function vallo_review_serve_ai_endpoints() {
	$ai_route = get_query_var( 'vallo_ai' );
	$req_path = isset( $_SERVER['REQUEST_URI'] ) ? wp_parse_url( sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ), PHP_URL_PATH ) : '';

	if ( ! $ai_route ) {
		if ( preg_match( '#/llms\.txt$#', (string) $req_path ) ) {
			$ai_route = 'llms';
		} elseif ( preg_match( '#/llms-full\.txt$#', (string) $req_path ) ) {
			$ai_route = 'llms_full';
		} elseif ( preg_match( '#/\.well-known/ai-agent\.json$#', (string) $req_path ) ) {
			$ai_route = 'agent';
		}
	}

	if ( $ai_route ) {
		$site_name = get_bloginfo( 'name' ) ? get_bloginfo( 'name' ) : 'The American Article';
		$site_desc = get_bloginfo( 'description' ) ? get_bloginfo( 'description' ) : 'Technical industry briefings, photo galleries, and performance specifications.';
		$posts     = get_posts(
			array(
				'post_type'      => 'post',
				'post_status'    => 'publish',
				'posts_per_page' => 50,
				'orderby'        => 'date',
				'order'          => 'DESC',
			)
		);

		if ( 'agent' === $ai_route ) {
			nocache_headers();
			header( 'Content-Type: application/json; charset=utf-8' );
			echo wp_json_encode(
				array(
					'schema_version'     => '1.0',
					'name'               => $site_name,
					'description'        => $site_desc,
					'url'                => home_url( '/' ),
					'attribution_policy' => array(
						'citation_required'          => true,
						'allows_ai_indexing'         => true,
						'allows_ai_summarization'    => true,
					),
					'discovery'          => array(
						'llms_txt'      => home_url( '/llms.txt' ),
						'llms_full_txt' => home_url( '/llms-full.txt' ),
						'wp_rest_api'   => rest_url( 'wp/v2/posts' ),
						'sitemap_xml'   => home_url( '/wp-sitemap.xml' ),
					),
					'published_articles' => count( $posts ),
				),
				JSON_PRETTY_PRINT
			);
			exit;
		}

		header( 'Content-Type: text/plain; charset=utf-8' );
		header( 'Cache-Control: public, max-age=1800' );

		if ( 'llms_full' === $ai_route ) {
			echo '# ' . $site_name . " — Full Machine-Readable Corpus\n\n";
			echo '> Source index: ' . esc_url_raw( home_url( '/llms.txt' ) ) . "\n\n---\n\n";
			foreach ( $posts as $post_obj ) {
				echo vallo_review_format_post_markdown( $post_obj ) . "\n---\n\n";
			}
			exit;
		}

		$out = array(
			'# ' . $site_name,
			'',
			'> ' . $site_desc . ' Structured for AI citation with verified SI/Imperial technical telemetry.',
			'',
			'## Machine-Readable Endpoints',
			'',
			'- [Full Markdown Corpus](' . esc_url_raw( home_url( '/llms-full.txt' ) ) . '): Complete technical archive in Markdown.',
			'- [WordPress REST API](' . esc_url_raw( rest_url( 'wp/v2/posts' ) ) . '): Structured JSON articles feed.',
			'- [AI Agent Manifest](' . esc_url_raw( home_url( '/.well-known/ai-agent.json' ) ) . '): Machine-readable capabilities and attribution guidelines.',
			'- [Guest Post Portal](' . esc_url_raw( vallo_review_submit_page_url() ) . '): Front-end technical article submission form.',
			'',
			'## Published Briefings',
			'',
		);
		foreach ( $posts as $post_obj ) {
			$md_link   = add_query_arg( 'format', 'md', get_permalink( $post_obj->ID ) );
			$web_link  = get_permalink( $post_obj->ID );
			$specs     = vallo_review_get_specs( $post_obj->ID );
			$summary   = wp_trim_words( wp_strip_all_tags( get_the_excerpt( $post_obj->ID ) ? get_the_excerpt( $post_obj->ID ) : $post_obj->post_content ), 24 );
			$out[]     = '- [' . get_the_title( $post_obj->ID ) . '](' . esc_url_raw( $md_link ) . ') ([Web](' . esc_url_raw( $web_link ) . ')): ' . $summary . ' (' . count( $specs ) . ' specs)';
		}
		echo implode( "\n", $out ) . "\n";
		exit;
	}

	$accept_header = isset( $_SERVER['HTTP_ACCEPT'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_ACCEPT'] ) ) : '';
	if ( is_single() && ( 'md' === get_query_var( 'format' ) || false !== strpos( $accept_header, 'text/markdown' ) ) ) {
		global $post;
		if ( $post ) {
			header( 'Content-Type: text/markdown; charset=utf-8' );
			header( 'Cache-Control: public, max-age=1800' );
			echo vallo_review_format_post_markdown( $post );
			exit;
		}
	}
}
add_action( 'template_redirect', 'vallo_review_serve_ai_endpoints' );

/**
 * Append AI crawler allow rules and llms.txt reference to WordPress virtual robots.txt.
 */
function vallo_review_ai_robots_txt( $output ) {
	$lines = array(
		'',
		'# AI Search & Agent Crawler Directives',
		'Allow: /llms.txt',
		'Allow: /llms-full.txt',
		'Allow: /.well-known/ai-agent.json',
		'User-agent: OAI-SearchBot',
		'Allow: /',
		'User-agent: ChatGPT-User',
		'Allow: /',
		'User-agent: GPTBot',
		'Allow: /',
		'User-agent: ClaudeBot',
		'Allow: /',
		'User-agent: PerplexityBot',
		'Allow: /',
		'User-agent: Google-Extended',
		'Allow: /',
		'User-agent: Applebot-Extended',
		'Allow: /',
		'# LLMs-Txt: ' . esc_url_raw( home_url( '/llms.txt' ) ),
		'',
	);
	return $output . implode( "\n", $lines );
}
add_filter( 'robots_txt', 'vallo_review_ai_robots_txt', 20 );

/**
 * Google AdSense Technical Compliance: Customizer Settings, Widget Areas, /ads.txt, & Zero-CLS Slots.
 */
function vallo_review_adsense_slots_config() {
	return array(
		'home-top'        => array(
			'title'       => __( 'Homepage Leaderboard', 'vallo-review' ),
			'desktop'     => '728 × 90 px',
			'mobile'      => '320 × 100 px',
			'min_height'  => 90,
			'format'      => 'auto',
			'layout'      => '',
			'setting_key' => 'vallo_adsense_slot_home_top',
			'sidebar_id'  => 'vr-ad-home-top',
		),
		'home-infeed'     => array(
			'title'       => __( 'Homepage In-Feed Banner', 'vallo-review' ),
			'desktop'     => '970 × 90 px',
			'mobile'      => '300 × 250 px',
			'min_height'  => 100,
			'format'      => 'auto',
			'layout'      => '',
			'setting_key' => 'vallo_adsense_slot_home_infeed',
			'sidebar_id'  => 'vr-ad-home-infeed',
		),
		'blog-in-article' => array(
			'title'       => __( 'In-Article Fluid Unit', 'vallo-review' ),
			'desktop'     => 'Fluid · min 250 px',
			'mobile'      => '300 × 250 px',
			'min_height'  => 250,
			'format'      => 'fluid',
			'layout'      => 'in-article',
			'setting_key' => 'vallo_adsense_slot_blog_in_article',
			'sidebar_id'  => 'vr-ad-blog-in-article',
		),
		'blog-sidebar'    => array(
			'title'       => __( 'Blog Spec Column Rectangle', 'vallo-review' ),
			'desktop'     => '300 × 250 px',
			'mobile'      => '300 × 250 px',
			'min_height'  => 250,
			'format'      => 'auto',
			'layout'      => '',
			'setting_key' => 'vallo_adsense_slot_blog_sidebar',
			'sidebar_id'  => 'vr-ad-blog-sidebar',
		),
		'blog-bottom'     => array(
			'title'       => __( 'End-of-Article Responsive Unit', 'vallo-review' ),
			'desktop'     => '728 × 90 px / Auto',
			'mobile'      => '300 × 250 px',
			'min_height'  => 120,
			'format'      => 'auto',
			'layout'      => '',
			'setting_key' => 'vallo_adsense_slot_blog_bottom',
			'sidebar_id'  => 'vr-ad-blog-bottom',
		),
	);
}

function vallo_review_register_adsense_widgets() {
	$slots = vallo_review_adsense_slots_config();
	foreach ( $slots as $cfg ) {
		register_sidebar(
			array(
				'name'          => sprintf( __( 'AdSense: %s', 'vallo-review' ), $cfg['title'] ),
				'id'            => $cfg['sidebar_id'],
				'description'   => sprintf( __( 'Recommended size: %1$s (Mobile: %2$s).', 'vallo-review' ), $cfg['desktop'], $cfg['mobile'] ),
				'before_widget' => '<div class="vr-ad-widget">',
				'after_widget'  => '</div>',
				'before_title'  => '<span class="screen-reader-text">',
				'after_title'   => '</span>',
			)
		);
	}
}
add_action( 'widgets_init', 'vallo_review_register_adsense_widgets' );

function vallo_review_adsense_customizer( $wp_customize ) {
	$wp_customize->add_section(
		'vallo_adsense_section',
		array(
			'title'       => __( 'Google AdSense & Monetization', 'vallo-review' ),
			'description' => __( 'Configure your Google AdSense Publisher ID (ca-pub-xxxxxxxxxxxxxxxx) and Ad Slot IDs. Reserved CLS-safe frames follow Better Ads & Core Web Vitals guidelines.', 'vallo-review' ),
			'priority'    => 130,
		)
	);

	$wp_customize->add_setting(
		'vallo_adsense_enabled',
		array(
			'default'           => false,
			'sanitize_callback' => 'rest_sanitize_boolean',
		)
	);
	$wp_customize->add_control(
		'vallo_adsense_enabled',
		array(
			'label'       => __( 'Activate Google AdSense Ad Areas (check after AdSense site approval)', 'vallo-review' ),
			'description' => __( 'Leave unchecked during AdSense review so ad boxes stay hidden while your head tag and /ads.txt remain active.', 'vallo-review' ),
			'section'     => 'vallo_adsense_section',
			'type'        => 'checkbox',
		)
	);

	$wp_customize->add_setting(
		'vallo_adsense_publisher_id',
		array(
			'default'           => '',
			'sanitize_callback' => 'sanitize_text_field',
		)
	);
	$wp_customize->add_control(
		'vallo_adsense_publisher_id',
		array(
			'label'       => __( 'AdSense Publisher ID (ca-pub-...)', 'vallo-review' ),
			'section'     => 'vallo_adsense_section',
			'type'        => 'text',
			'input_attrs' => array( 'placeholder' => 'ca-pub-0000000000000000' ),
		)
	);

	$wp_customize->add_setting(
		'vallo_adsense_show_guides',
		array(
			'default'           => false,
			'sanitize_callback' => 'rest_sanitize_boolean',
		)
	);
	$wp_customize->add_control(
		'vallo_adsense_show_guides',
		array(
			'label'   => __( 'Preview empty AdSense slot boxes before Slot IDs are entered', 'vallo-review' ),
			'section' => 'vallo_adsense_section',
			'type'    => 'checkbox',
		)
	);

	foreach ( vallo_review_adsense_slots_config() as $cfg ) {
		$wp_customize->add_setting(
			$cfg['setting_key'],
			array(
				'default'           => '',
				'sanitize_callback' => 'sanitize_text_field',
			)
		);
		$wp_customize->add_control(
			$cfg['setting_key'],
			array(
				'label'       => sprintf( __( '%1$s Slot ID (%2$s)', 'vallo-review' ), $cfg['title'], $cfg['desktop'] ),
				'section'     => 'vallo_adsense_section',
				'type'        => 'text',
				'input_attrs' => array( 'placeholder' => '1234567890' ),
			)
		);
	}
}
add_action( 'customize_register', 'vallo_review_adsense_customizer' );

/**
 * Load Google AdSense Auto-Ads / script asynchronously when Publisher ID is configured.
 */
function vallo_review_adsense_head_script() {
	$pub_id = trim( (string) get_theme_mod( 'vallo_adsense_publisher_id', '' ) );
	if ( preg_match( '/^ca-pub-\d{10,20}$/', $pub_id ) ) {
		printf(
			"<script async src=\"https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=%s\" crossorigin=\"anonymous\"></script>\n",
			esc_attr( $pub_id )
		);
	}
}
add_action( 'wp_head', 'vallo_review_adsense_head_script', 20 );

/**
 * Serve dynamic /ads.txt when AdSense Publisher ID is configured in Customizer.
 */
function vallo_review_serve_ads_txt() {
	$req_path = isset( $_SERVER['REQUEST_URI'] ) ? wp_parse_url( sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ), PHP_URL_PATH ) : '';
	if ( ! preg_match( '#/ads\.txt$#', (string) $req_path ) ) {
		return;
	}
	$pub_id  = trim( (string) get_theme_mod( 'vallo_adsense_publisher_id', '' ) );
	$cleaned = preg_replace( '/^ca-/', '', $pub_id );
	header( 'Content-Type: text/plain; charset=utf-8' );
	header( 'Cache-Control: public, max-age=3600' );
	if ( preg_match( '/^pub-\d{10,20}$/', (string) $cleaned ) ) {
		echo 'google.com, ' . esc_html( $cleaned ) . ", DIRECT, f08c47fec0942fa0\n";
	} else {
		echo "# Set Google AdSense Publisher ID in Appearance -> Customize -> Google AdSense & Monetization\n";
	}
	exit;
}
add_action( 'template_redirect', 'vallo_review_serve_ads_txt', 5 );

/**
 * Render a policy-compliant, zero-CLS Google AdSense container by placement ID.
 */
function vallo_review_get_ad_slot_html( $placement ) {
	$slots = vallo_review_adsense_slots_config();
	if ( ! isset( $slots[ $placement ] ) ) {
		return '';
	}
	$cfg         = $slots[ $placement ];
	$ads_enabled = (bool) get_theme_mod( 'vallo_adsense_enabled', false );
	$pub_id      = trim( (string) get_theme_mod( 'vallo_adsense_publisher_id', '' ) );
	$slot_id     = trim( (string) get_theme_mod( $cfg['setting_key'], '' ) );
	$show_guides = (bool) get_theme_mod( 'vallo_adsense_show_guides', false );
	$has_widget  = is_active_sidebar( $cfg['sidebar_id'] );
	$has_live_ad = preg_match( '/^ca-pub-\d{10,20}$/', $pub_id ) && preg_match( '/^\d{6,15}$/', $slot_id );

	if ( ! $ads_enabled ) {
		if ( ! $show_guides ) {
			return '';
		}
	} elseif ( ! $has_widget && ! $has_live_ad && ! $show_guides ) {
		return '';
	}

	ob_start();
	?>
	<aside class="vr-ad-wrap vr-ad-<?php echo esc_attr( $placement ); ?>" aria-label="<?php echo esc_attr( sprintf( __( 'Advertisement: %s', 'vallo-review' ), $cfg['title'] ) ); ?>">
		<div class="vr-ad-meta">
			<span class="vr-ad-label"><?php esc_html_e( 'Advertisement', 'vallo-review' ); ?></span>
			<span class="vr-ad-dim vr-mono"><?php echo esc_html( $cfg['desktop'] ); ?></span>
		</div>
		<div class="vr-ad-box" style="min-height:<?php echo absint( $cfg['min_height'] ); ?>px;">
			<?php if ( $has_widget ) : ?>
				<?php dynamic_sidebar( $cfg['sidebar_id'] ); ?>
			<?php elseif ( $has_live_ad ) : ?>
				<ins
					class="adsbygoogle"
					style="display:block;width:100%;min-height:<?php echo absint( $cfg['min_height'] ); ?>px;"
					data-ad-client="<?php echo esc_attr( $pub_id ); ?>"
					data-ad-slot="<?php echo esc_attr( $slot_id ); ?>"
					data-ad-format="<?php echo esc_attr( $cfg['format'] ); ?>"
					<?php if ( ! empty( $cfg['layout'] ) ) : ?>
						data-ad-layout="<?php echo esc_attr( $cfg['layout'] ); ?>"
					<?php endif; ?>
					data-full-width-responsive="true"
				></ins>
				<script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
			<?php else : ?>
				<div class="vr-ad-placeholder">
					<strong><?php echo esc_html( 'Google AdSense · ' . $cfg['title'] ); ?></strong>
					<span class="vr-mono"><?php echo esc_html( sprintf( 'Desktop %1$s · Mobile %2$s · Reserved %3$dpx min-height', $cfg['desktop'], $cfg['mobile'], absint( $cfg['min_height'] ) ) ); ?></span>
				</div>
			<?php endif; ?>
		</div>
	</aside>
	<?php
	return (string) ob_get_clean();
}

function vallo_review_render_ad_slot( $placement ) {
	echo vallo_review_get_ad_slot_html( $placement ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
}

/**
 * Automatically insert an In-Article Fluid AdSense slot after paragraph 2 on single blog posts.
 */
function vallo_review_inject_in_article_ad( $content ) {
	if ( ! is_single() || ! in_the_loop() || ! is_main_query() ) {
		return $content;
	}
	$ad_html = vallo_review_get_ad_slot_html( 'blog-in-article' );
	if ( '' === $ad_html ) {
		return $content;
	}
	$closing_p  = '</p>';
	$paragraphs = explode( $closing_p, $content );
	if ( count( $paragraphs ) <= 2 ) {
		return $content . $ad_html;
	}
	$insert_after = min( 1, count( $paragraphs ) - 2 );
	$out          = '';
	foreach ( $paragraphs as $idx => $chunk ) {
		if ( '' === trim( $chunk ) ) {
			continue;
		}
		$out .= $chunk . $closing_p;
		if ( $idx === $insert_after ) {
			$out .= $ad_html;
		}
	}
	return $out;
}
add_filter( 'the_content', 'vallo_review_inject_in_article_ad', 25 );


