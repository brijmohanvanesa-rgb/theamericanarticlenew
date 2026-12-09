<?php
/**
 * Header template for Vallo Review
 *
 * @package Vallo_Review
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
	<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
	<meta name="theme-color" content="#111210" media="(prefers-color-scheme: dark)">
	<link rel="preconnect" href="https://fonts.googleapis.com">
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
	<script>(function(){try{if(localStorage.getItem('vallo-dark-mode')==='true'){document.documentElement.classList.add('dark');}}catch(e){}})();</script>
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<header class="vr-header">
	<div class="vr-container vr-header-inner">
		<a class="vr-brand" href="<?php echo esc_url( home_url( '/' ) ); ?>">
			<?php
			if ( has_custom_logo() ) {
				the_custom_logo();
			} else {
				bloginfo( 'name' );
			}
			?>
		</a>

		<nav class="vr-nav" id="vr-primary-nav" aria-label="<?php esc_attr_e( 'Primary Navigation', 'vallo-review' ); ?>">
			<?php
			if ( has_nav_menu( 'primary' ) ) {
				wp_nav_menu(
					array(
						'theme_location' => 'primary',
						'container'      => false,
						'depth'          => 1,
					)
				);
			} else {
				?>
				<ul>
					<li class="<?php echo is_front_page() ? 'current-menu-item' : ''; ?>"><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Magazine', 'vallo-review' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/#galleries' ) ); ?>"><?php esc_html_e( 'Galleries', 'vallo-review' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/#latest' ) ); ?>"><?php esc_html_e( 'Latest Reports', 'vallo-review' ); ?></a></li>
					<li><a href="<?php echo esc_url( vallo_review_submit_page_url() ); ?>"><?php esc_html_e( 'Contributors', 'vallo-review' ); ?></a></li>
				</ul>
				<?php
			}
			?>
		</nav>

		<div class="vr-header-actions">
			<a class="vr-btn-accent" href="<?php echo esc_url( vallo_review_submit_page_url() ); ?>">
				<?php esc_html_e( 'Submit Post', 'vallo-review' ); ?>
			</a>
			<button type="button" class="vr-btn-outline vr-mobile-toggle" id="vr-mobile-toggle" aria-expanded="false" aria-controls="vr-primary-nav">
				<?php esc_html_e( 'Menu', 'vallo-review' ); ?>
			</button>
		</div>
	</div>
</header>

<section class="vr-toolbar" aria-label="<?php esc_attr_e( 'Industry categories and reading tools', 'vallo-review' ); ?>">
	<div class="vr-container vr-toolbar-inner">
		<div class="vr-cat-bar">
			<div class="vr-cat-strip">
				<a class="vr-cat-link <?php echo is_home() || is_front_page() ? 'is-active' : ''; ?>" href="<?php echo esc_url( home_url( '/' ) ); ?>">
					<?php esc_html_e( 'All', 'vallo-review' ); ?>
				</a>
				<?php
				$primary_names = array(
					'Automotive',
					'Energy',
					'Manufacturing',
					'Logistics',
					'Hospitality',
					'Audio Tech',
					'Construction',
					'Finance',
				);
				$categories    = get_categories(
					array(
						'orderby'    => 'name',
						'order'      => 'ASC',
						'number'     => 40,
						'hide_empty' => false,
					)
				);
				$primary_cats  = array();
				$other_cats    = array();
				$active_other  = null;

				foreach ( $categories as $cat ) {
					if ( 'uncategorized' === $cat->slug ) {
						continue;
					}
					if ( in_array( $cat->name, $primary_names, true ) ) {
						$primary_cats[ $cat->name ] = $cat;
					} else {
						$other_cats[] = $cat;
						if ( is_category( $cat->term_id ) ) {
							$active_other = $cat;
						}
					}
				}

				foreach ( $primary_names as $p_name ) :
					if ( ! isset( $primary_cats[ $p_name ] ) ) {
						continue;
					}
					$cat    = $primary_cats[ $p_name ];
					$is_cat = is_category( $cat->term_id );
					?>
					<a class="vr-cat-link <?php echo $is_cat ? 'is-active' : ''; ?>" href="<?php echo esc_url( get_category_link( $cat->term_id ) ); ?>">
						<?php echo esc_html( $cat->name ); ?>
					</a>
				<?php endforeach; ?>
			</div>

			<?php if ( ! empty( $other_cats ) ) : ?>
				<div class="vr-cat-dropdown" id="vr-others-dropdown">
					<button
						type="button"
						class="vr-cat-link vr-cat-dropdown-btn <?php echo $active_other ? 'is-active' : ''; ?>"
						id="vr-others-toggle"
						aria-haspopup="true"
						aria-expanded="false"
						aria-controls="vr-others-menu"
					>
						<span>
							<?php
							if ( $active_other ) {
								/* translators: %s: active category name */
								echo esc_html( sprintf( __( 'Others: %s', 'vallo-review' ), $active_other->name ) );
							} else {
								esc_html_e( 'Others', 'vallo-review' );
							}
							?>
						</span>
						<span class="vr-caret" aria-hidden="true">&#9662;</span>
					</button>
					<div class="vr-cat-menu" id="vr-others-menu" role="menu" aria-label="<?php esc_attr_e( 'More categories', 'vallo-review' ); ?>">
						<?php
						foreach ( $other_cats as $o_cat ) :
							$is_o_active = is_category( $o_cat->term_id );
							?>
							<a
								role="menuitem"
								class="vr-cat-menu-item <?php echo $is_o_active ? 'is-active' : ''; ?>"
								href="<?php echo esc_url( get_category_link( $o_cat->term_id ) ); ?>"
							>
								<?php echo esc_html( $o_cat->name ); ?>
							</a>
						<?php endforeach; ?>
					</div>
				</div>
			<?php endif; ?>
		</div>

		<div class="vr-toolbar-controls">
			<form role="search" method="get" class="vr-search-form" action="<?php echo esc_url( home_url( '/' ) ); ?>">
				<label class="screen-reader-text" for="vr-search-input"><?php esc_html_e( 'Search articles', 'vallo-review' ); ?></label>
				<input id="vr-search-input" type="search" class="vr-search-input" placeholder="<?php esc_attr_e( 'Search articles, specs...', 'vallo-review' ); ?>" value="<?php echo esc_attr( get_search_query() ); ?>" name="s">
			</form>

			<button type="button" class="vr-btn-outline vr-mono" id="vr-unit-toggle">
				<?php esc_html_e( 'Units: SI', 'vallo-review' ); ?>
			</button>

			<button type="button" class="vr-btn-outline" id="vr-theme-toggle" aria-label="<?php esc_attr_e( 'Toggle dark mode', 'vallo-review' ); ?>">
				<?php esc_html_e( 'Dark', 'vallo-review' ); ?>
			</button>
		</div>
	</div>
</section>
