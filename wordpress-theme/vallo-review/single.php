<?php
/**
 * Single technical article template for Vallo Review
 *
 * @package Vallo_Review
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

while ( have_posts() ) :
	the_post();
	$post_id     = get_the_ID();
	$cats        = get_the_category( $post_id );
	$cat_name    = ! empty( $cats ) ? $cats[0]->name : __( 'Technical Report', 'vallo-review' );
	$author_name = get_post_meta( $post_id, '_vallo_guest_author_name', true );
	$author_role = get_post_meta( $post_id, '_vallo_author_role', true );
	$author_org  = get_post_meta( $post_id, '_vallo_author_org', true );
	$camera_exif = get_post_meta( $post_id, '_vallo_camera_exif', true );
	$specs       = vallo_review_get_specs( $post_id );
	if ( empty( $author_name ) ) {
		$author_name = get_the_author();
	}

	$thumb_lead = get_the_post_thumbnail_url( $post_id, 'vallo-lead' );
	$thumb_full = get_the_post_thumbnail_url( $post_id, 'full' );
	$attached   = get_attached_media( 'image', $post_id );
	?>

	<main class="vr-container vr-section">
		<nav class="vr-breadcrumb" aria-label="<?php esc_attr_e( 'Breadcrumb', 'vallo-review' ); ?>">
			<a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php echo esc_html( get_bloginfo( 'name' ) ? get_bloginfo( 'name' ) : 'The American Article' ); ?></a>
			<?php if ( ! empty( $cats ) ) : ?>
				<span aria-hidden="true">/</span>
				<a href="<?php echo esc_url( get_category_link( $cats[0]->term_id ) ); ?>"><?php echo esc_html( $cat_name ); ?></a>
			<?php endif; ?>
			<span aria-hidden="true">/</span>
			<span aria-current="page" style="color:var(--vr-ink);font-weight:500;"><?php the_title(); ?></span>
		</nav>

		<header class="vr-article-header">
			<div class="vr-meta">
				<span class="vr-kicker"><?php echo esc_html( $cat_name ); ?></span> ·
				<time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date( 'F j, Y' ) ); ?></time> ·
				<?php
				printf(
					/* translators: %d: reading time in minutes */
					esc_html__( '%d min read', 'vallo-review' ),
					absint( vallo_review_read_time( $post_id ) )
				);
				?>
			</div>

			<h1 class="vr-article-title"><?php the_title(); ?></h1>

			<?php if ( has_excerpt() ) : ?>
				<p class="vr-card-excerpt" style="font-size:1.125rem;max-width:680px;margin:0 auto 20px;">
					<?php echo esc_html( wp_strip_all_tags( get_the_excerpt() ) ); ?>
				</p>
			<?php endif; ?>

			<div class="vr-meta" style="border-top:1px solid var(--vr-border);border-bottom:1px solid var(--vr-border);padding:12px 0;display:inline-flex;flex-wrap:wrap;gap:12px;justify-content:center;">
				<strong style="color:var(--vr-ink);"><?php echo esc_html( $author_name ); ?></strong>
				<?php if ( $author_role ) : ?>
					<span>— <?php echo esc_html( $author_role ); ?></span>
				<?php endif; ?>
				<?php if ( $author_org ) : ?>
					<span>(<?php echo esc_html( $author_org ); ?>)</span>
				<?php endif; ?>
			</div>
		</header>

		<?php if ( $thumb_lead ) : ?>
			<div class="vr-featured-media" style="margin-bottom:36px;max-height:560px;">
				<img src="<?php echo esc_url( $thumb_lead ); ?>" alt="<?php echo esc_attr( get_the_title() ); ?>" width="1200" height="675" loading="eager" decoding="sync" fetchpriority="high">
				<button
					type="button"
					class="vr-lightbox-trigger"
					data-lightbox-group="article-gallery"
					data-lb-src="<?php echo esc_url( $thumb_full ? $thumb_full : $thumb_lead ); ?>"
					data-lb-title="<?php echo esc_attr( get_the_title() ); ?>"
					data-lb-caption="<?php echo esc_attr( wp_strip_all_tags( get_the_excerpt() ) ); ?>"
					data-lb-exif="<?php echo esc_attr( $camera_exif ); ?>"
				>
					<?php esc_html_e( 'Open Fullscreen Lightbox', 'vallo-review' ); ?>
				</button>
			</div>
		<?php endif; ?>

		<?php if ( ! empty( $attached ) && count( $attached ) > 1 ) : ?>
			<section style="margin-bottom:40px;">
				<div class="vr-section-head" style="margin-bottom:16px;">
					<h2 class="vr-section-title" style="font-size:1.25rem;"><?php esc_html_e( 'Article Photo Gallery', 'vallo-review' ); ?></h2>
					<span class="vr-meta"><?php esc_html_e( 'High-Resolution Documentation Plates', 'vallo-review' ); ?></span>
				</div>
				<div class="vr-grid-4">
					<?php foreach ( $attached as $att_id => $att_post ) : ?>
						<?php
						$att_card = wp_get_attachment_image_url( $att_id, 'vallo-card' );
						$att_full = wp_get_attachment_image_url( $att_id, 'full' );
						if ( ! $att_card ) {
							continue;
						}
						$att_caption = wp_get_attachment_caption( $att_id );
						?>
						<div class="vr-gallery-tile">
							<div class="vr-card-media" style="border-radius:0;">
								<img src="<?php echo esc_url( $att_card ); ?>" alt="<?php echo esc_attr( get_the_title( $att_id ) ); ?>" width="800" height="600" loading="lazy" decoding="async">
								<button
									type="button"
									class="vr-lightbox-trigger"
									data-lightbox-group="article-gallery"
									data-lb-src="<?php echo esc_url( $att_full ? $att_full : $att_card ); ?>"
									data-lb-title="<?php echo esc_attr( get_the_title( $att_id ) ); ?>"
									data-lb-caption="<?php echo esc_attr( $att_caption ? $att_caption : get_the_title() ); ?>"
									data-lb-exif="<?php echo esc_attr( $camera_exif ); ?>"
								>
									<?php esc_html_e( 'Expand', 'vallo-review' ); ?>
								</button>
							</div>
						</div>
					<?php endforeach; ?>
				</div>
			</section>
		<?php endif; ?>

		<div class="vr-article-grid">
			<article class="vr-prose">
				<?php
				the_content();
				wp_link_pages(
					array(
						'before' => '<div class="vr-meta" style="margin-top:24px;">' . esc_html__( 'Pages:', 'vallo-review' ),
						'after'  => '</div>',
					)
				);
				?>
			</article>

			<div class="vr-sidebar-stack">
				<aside class="vr-specs-box" id="vr-specs-sheet" data-post-title="<?php echo esc_attr( get_the_title() ); ?>">
				<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;">
					<div>
						<span class="vr-spec-group"><?php esc_html_e( 'Verified Telemetry', 'vallo-review' ); ?></span>
						<h2 style="font-family:var(--vr-font-serif);font-size:1.35rem;margin:2px 0 0;">
							<?php esc_html_e( 'Technical Performance Specs', 'vallo-review' ); ?>
						</h2>
					</div>
					<?php if ( ! empty( $specs ) ) : ?>
						<button type="button" class="vr-btn-outline vr-mono" id="vr-export-csv">
							<?php esc_html_e( 'Export CSV', 'vallo-review' ); ?>
						</button>
					<?php endif; ?>
				</div>

				<?php if ( ! empty( $specs ) ) : ?>
					<div>
						<?php foreach ( $specs as $spec ) : ?>
							<?php
							$group    = isset( $spec['group'] ) ? $spec['group'] : 'Performance';
							$label    = isset( $spec['label'] ) ? $spec['label'] : '';
							$m_val    = isset( $spec['value'] ) ? $spec['value'] : '';
							$m_unit   = isset( $spec['unit'] ) ? $spec['unit'] : '';
							$baseline = isset( $spec['baseline'] ) ? $spec['baseline'] : '';
							$note     = isset( $spec['note'] ) ? $spec['note'] : '';
							$imp      = vallo_review_convert_imperial( $m_val, $m_unit );
							?>
							<div class="vr-spec-row" data-spec-row data-spec-group="<?php echo esc_attr( $group ); ?>" data-spec-label="<?php echo esc_attr( $label ); ?>" data-spec-note="<?php echo esc_attr( $note ); ?>">
								<div class="vr-spec-top">
									<div>
										<span class="vr-spec-group"><?php echo esc_html( $group ); ?></span>
										<strong style="font-size:0.875rem;"><?php echo esc_html( $label ); ?></strong>
									</div>
									<div
										class="vr-mono"
										style="font-weight:600;font-size:0.9375rem;text-align:right;"
										data-spec-value
										data-metric-val="<?php echo esc_attr( $m_val ); ?>"
										data-metric-unit="<?php echo esc_attr( $m_unit ); ?>"
										data-imp-val="<?php echo esc_attr( $imp['value'] ); ?>"
										data-imp-unit="<?php echo esc_attr( $imp['unit'] ); ?>"
									>
										<?php echo esc_html( trim( $m_val . ' ' . $m_unit ) ); ?>
									</div>
								</div>
								<?php if ( $baseline || $note ) : ?>
									<div class="vr-meta" style="margin-top:4px;font-size:0.75rem;">
										<?php if ( $baseline ) : ?>
											<span class="vr-mono"><?php echo esc_html( $baseline ); ?></span>
										<?php endif; ?>
										<?php if ( $baseline && $note ) : ?>
											·
										<?php endif; ?>
										<?php if ( $note ) : ?>
											<span><?php echo esc_html( $note ); ?></span>
										<?php endif; ?>
									</div>
								<?php endif; ?>
							</div>
						<?php endforeach; ?>
					</div>
				<?php else : ?>
					<p class="vr-meta" style="margin:0;">
						<?php esc_html_e( 'Add technical performance parameters in the Vallo Review Meta Box when editing this post in WP Admin.', 'vallo-review' ); ?>
					</p>
				<?php endif; ?>

				<?php if ( $camera_exif ) : ?>
					<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--vr-border);">
						<span class="vr-spec-group"><?php esc_html_e( 'Optical Telemetry / EXIF', 'vallo-review' ); ?></span>
						<div class="vr-meta vr-mono" style="margin-top:4px;"><?php echo esc_html( $camera_exif ); ?></div>
					</div>
				<?php endif; ?>
			</aside>

			<?php vallo_review_render_ad_slot( 'blog-sidebar' ); ?>
		</div>
	</div>

	<?php vallo_review_render_ad_slot( 'blog-bottom' ); ?>

	<?php
		if ( comments_open() || get_comments_number() ) :
			comments_template();
		endif;
		?>
	</main>

<?php
endwhile;

get_footer();
