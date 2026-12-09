<?php
/**
 * Main magazine index template for Vallo Review
 *
 * @package Vallo_Review
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();
?>

<main class="vr-container vr-section">
	<?php if ( have_posts() ) : ?>
		<?php
		$all_posts = array();
		while ( have_posts() ) :
			the_post();
			$all_posts[] = get_post();
		endwhile;
		wp_reset_postdata();

		$top_strip     = array_slice( $all_posts, 0, 4 );
		$featured_lead = isset( $all_posts[0] ) ? $all_posts[0] : null;
		$sticky_ids    = get_option( 'sticky_posts' );
		if ( ! empty( $sticky_ids ) && is_array( $sticky_ids ) ) {
			foreach ( $all_posts as $candidate ) {
				if ( in_array( $candidate->ID, $sticky_ids, true ) ) {
					$featured_lead = $candidate;
					break;
				}
			}
		}

		$featured_grid = array();
		foreach ( $all_posts as $candidate ) {
			if ( $featured_lead && $candidate->ID === $featured_lead->ID ) {
				continue;
			}
			$featured_grid[] = $candidate;
			if ( count( $featured_grid ) >= 4 ) {
				break;
			}
		}
		?>

		<?php if ( ! is_paged() && count( $top_strip ) > 0 ) : ?>
			<!-- Top 4-Item Briefing Strip -->
			<section class="vr-top-strip" aria-label="<?php esc_attr_e( 'Latest editorial briefings', 'vallo-review' ); ?>">
				<?php foreach ( $top_strip as $item ) : ?>
					<?php
					$cats      = get_the_category( $item->ID );
					$cat_name  = ! empty( $cats ) ? $cats[0]->name : __( 'Industry', 'vallo-review' );
					$thumb_url = get_the_post_thumbnail_url( $item->ID, 'vallo-thumb' );
					?>
					<article class="vr-strip-card">
						<a class="vr-strip-thumb" href="<?php echo esc_url( get_permalink( $item->ID ) ); ?>">
							<?php if ( $thumb_url ) : ?>
								<img src="<?php echo esc_url( $thumb_url ); ?>" alt="<?php echo esc_attr( get_the_title( $item->ID ) ); ?>" width="240" height="240" loading="eager" decoding="async">
							<?php endif; ?>
						</a>
						<div>
							<div class="vr-meta">
								<span class="vr-kicker"><?php echo esc_html( $cat_name ); ?></span> ·
								<?php
								printf(
									/* translators: %d: reading time in minutes */
									esc_html__( '%d min', 'vallo-review' ),
									absint( vallo_review_read_time( $item->ID ) )
								);
								?>
							</div>
							<h2 class="vr-strip-title">
								<a href="<?php echo esc_url( get_permalink( $item->ID ) ); ?>"><?php echo esc_html( get_the_title( $item->ID ) ); ?></a>
							</h2>
							<div class="vr-meta">
								<time datetime="<?php echo esc_attr( get_the_date( 'c', $item->ID ) ); ?>"><?php echo esc_html( get_the_date( 'M j, Y', $item->ID ) ); ?></time>
							</div>
						</div>
					</article>
				<?php endforeach; ?>
			</section>

			<?php vallo_review_render_ad_slot( 'home-top' ); ?>
		<?php endif; ?>

		<?php if ( ! is_paged() && $featured_lead ) : ?>
			<?php
			$lead_cats     = get_the_category( $featured_lead->ID );
			$lead_cat_name = ! empty( $lead_cats ) ? $lead_cats[0]->name : __( 'Technical Analysis', 'vallo-review' );
			$lead_img      = get_the_post_thumbnail_url( $featured_lead->ID, 'vallo-lead' );
			$lead_full     = get_the_post_thumbnail_url( $featured_lead->ID, 'full' );
			$lead_exif     = get_post_meta( $featured_lead->ID, '_vallo_camera_exif', true );
			$lead_author   = get_post_meta( $featured_lead->ID, '_vallo_guest_author_name', true );
			$lead_role     = get_post_meta( $featured_lead->ID, '_vallo_author_role', true );
			if ( empty( $lead_author ) ) {
				$lead_author = get_the_author_meta( 'display_name', $featured_lead->post_author );
			}
			$lead_specs = array_slice( vallo_review_get_specs( $featured_lead->ID ), 0, 3 );
			?>
			<!-- Featured Section -->
			<section class="vr-section" style="padding-bottom: 12px;">
				<div class="vr-section-head">
					<h2 class="vr-section-title"><?php esc_html_e( 'Featured', 'vallo-review' ); ?></h2>
					<span class="vr-meta"><?php esc_html_e( 'Peer-Reviewed Guest Dispatches', 'vallo-review' ); ?></span>
				</div>

				<article class="vr-featured-split">
					<div class="vr-featured-media">
						<a href="<?php echo esc_url( get_permalink( $featured_lead->ID ) ); ?>" style="display:block;height:100%;">
							<?php if ( $lead_img ) : ?>
								<img src="<?php echo esc_url( $lead_img ); ?>" alt="<?php echo esc_attr( get_the_title( $featured_lead->ID ) ); ?>" width="1200" height="675" loading="eager" decoding="sync" fetchpriority="high">
							<?php endif; ?>
						</a>
						<?php if ( $lead_full ) : ?>
							<button
								type="button"
								class="vr-lightbox-trigger"
								data-lightbox-group="home-featured"
								data-lb-src="<?php echo esc_url( $lead_full ); ?>"
								data-lb-title="<?php echo esc_attr( get_the_title( $featured_lead->ID ) ); ?>"
								data-lb-caption="<?php echo esc_attr( wp_strip_all_tags( get_the_excerpt( $featured_lead ) ) ); ?>"
								data-lb-exif="<?php echo esc_attr( $lead_exif ); ?>"
							>
								<?php esc_html_e( 'Inspect Plate', 'vallo-review' ); ?>
							</button>
						<?php endif; ?>
					</div>

					<div class="vr-featured-body">
						<div>
							<div class="vr-meta">
								<span class="vr-kicker"><?php echo esc_html( $lead_cat_name ); ?></span> ·
								<time datetime="<?php echo esc_attr( get_the_date( 'c', $featured_lead->ID ) ); ?>"><?php echo esc_html( get_the_date( 'F j, Y', $featured_lead->ID ) ); ?></time> ·
								<?php
								printf(
									/* translators: %d: reading time in minutes */
									esc_html__( '%d min read', 'vallo-review' ),
									absint( vallo_review_read_time( $featured_lead->ID ) )
								);
								?>
							</div>
							<h1 class="vr-featured-title">
								<a href="<?php echo esc_url( get_permalink( $featured_lead->ID ) ); ?>"><?php echo esc_html( get_the_title( $featured_lead->ID ) ); ?></a>
							</h1>
							<p class="vr-card-excerpt" style="font-size:1rem;">
								<?php echo esc_html( wp_trim_words( wp_strip_all_tags( get_the_excerpt( $featured_lead ) ? get_the_excerpt( $featured_lead ) : $featured_lead->post_content ), 32 ) ); ?>
							</p>
						</div>

						<?php if ( ! empty( $lead_specs ) ) : ?>
							<div class="vr-quick-specs">
								<?php foreach ( $lead_specs as $spec ) : ?>
									<?php
									$m_val = isset( $spec['value'] ) ? $spec['value'] : '';
									$m_u   = isset( $spec['unit'] ) ? $spec['unit'] : '';
									$imp   = vallo_review_convert_imperial( $m_val, $m_u );
									?>
									<div>
										<div class="vr-quick-spec-label"><?php echo esc_html( isset( $spec['label'] ) ? $spec['label'] : '' ); ?></div>
										<div
											class="vr-quick-spec-val"
											data-spec-value
											data-metric-val="<?php echo esc_attr( $m_val ); ?>"
											data-metric-unit="<?php echo esc_attr( $m_u ); ?>"
											data-imp-val="<?php echo esc_attr( $imp['value'] ); ?>"
											data-imp-unit="<?php echo esc_attr( $imp['unit'] ); ?>"
										>
											<?php echo esc_html( trim( $m_val . ' ' . $m_u ) ); ?>
										</div>
									</div>
								<?php endforeach; ?>
							</div>
						<?php endif; ?>

						<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
							<div class="vr-meta">
								<strong style="color:var(--vr-ink);"><?php echo esc_html( $lead_author ); ?></strong>
								<?php if ( $lead_role ) : ?>
									<br><?php echo esc_html( $lead_role ); ?>
								<?php endif; ?>
							</div>
							<a class="vr-btn-dark" href="<?php echo esc_url( get_permalink( $featured_lead->ID ) ); ?>">
								<?php esc_html_e( 'Read Full Report', 'vallo-review' ); ?>
							</a>
						</div>
					</div>
				</article>

				<?php if ( ! empty( $featured_grid ) ) : ?>
					<div class="vr-grid-4">
						<?php foreach ( $featured_grid as $item ) : ?>
							<?php
							$cats     = get_the_category( $item->ID );
							$cat_name = ! empty( $cats ) ? $cats[0]->name : __( 'Industry', 'vallo-review' );
							$img      = get_the_post_thumbnail_url( $item->ID, 'vallo-card' );
							$author   = get_post_meta( $item->ID, '_vallo_guest_author_name', true );
							if ( empty( $author ) ) {
								$author = get_the_author_meta( 'display_name', $item->post_author );
							}
							?>
							<article class="vr-card">
								<a class="vr-card-media" href="<?php echo esc_url( get_permalink( $item->ID ) ); ?>">
									<?php if ( $img ) : ?>
										<img src="<?php echo esc_url( $img ); ?>" alt="<?php echo esc_attr( get_the_title( $item->ID ) ); ?>" width="800" height="600" loading="lazy" decoding="async">
									<?php endif; ?>
								</a>
								<div class="vr-meta">
									<span class="vr-kicker"><?php echo esc_html( $cat_name ); ?></span> · <time datetime="<?php echo esc_attr( get_the_date( 'c', $item->ID ) ); ?>"><?php echo esc_html( get_the_date( 'M j, Y', $item->ID ) ); ?></time>
								</div>
								<h3 class="vr-card-title-sm">
									<a href="<?php echo esc_url( get_permalink( $item->ID ) ); ?>"><?php echo esc_html( get_the_title( $item->ID ) ); ?></a>
								</h3>
								<p class="vr-card-excerpt">
									<?php echo esc_html( wp_trim_words( wp_strip_all_tags( get_the_excerpt( $item ) ? get_the_excerpt( $item ) : $item->post_content ), 18 ) ); ?>
								</p>
								<div class="vr-card-foot">
									<span><?php echo esc_html( $author ); ?></span>
									<span class="vr-mono"><?php echo absint( vallo_review_read_time( $item->ID ) ); ?>m</span>
								</div>
							</article>
						<?php endforeach; ?>
					</div>
				<?php endif; ?>
			</section>

			<!-- Photo Gallery Highlights Band -->
			<section class="vr-gallery-band" id="galleries">
				<div class="vr-section-head" style="margin-bottom:20px;">
					<h2 class="vr-section-title"><?php esc_html_e( 'Photo Gallery Highlights', 'vallo-review' ); ?></h2>
					<span class="vr-meta"><?php esc_html_e( 'Full-Frame Documentation & EXIF Telemetry', 'vallo-review' ); ?></span>
				</div>
				<div class="vr-grid-4">
					<?php
					$gallery_items = array_slice( $all_posts, 0, 4 );
					foreach ( $gallery_items as $g_item ) :
						$g_thumb = get_the_post_thumbnail_url( $g_item->ID, 'vallo-card' );
						$g_full  = get_the_post_thumbnail_url( $g_item->ID, 'full' );
						$g_exif  = get_post_meta( $g_item->ID, '_vallo_camera_exif', true );
						if ( ! $g_thumb ) {
							continue;
						}
						?>
						<div class="vr-gallery-tile">
							<div class="vr-card-media" style="border-radius:0;">
								<img src="<?php echo esc_url( $g_thumb ); ?>" alt="<?php echo esc_attr( get_the_title( $g_item->ID ) ); ?>" width="800" height="600" loading="lazy" decoding="async">
								<button
									type="button"
									class="vr-lightbox-trigger"
									data-lightbox-group="gallery-highlights"
									data-lb-src="<?php echo esc_url( $g_full ? $g_full : $g_thumb ); ?>"
									data-lb-title="<?php echo esc_attr( get_the_title( $g_item->ID ) ); ?>"
									data-lb-caption="<?php echo esc_attr( wp_trim_words( wp_strip_all_tags( get_the_excerpt( $g_item ) ), 22 ) ); ?>"
									data-lb-exif="<?php echo esc_attr( $g_exif ); ?>"
								>
									<?php esc_html_e( 'Expand', 'vallo-review' ); ?>
								</button>
							</div>
							<div class="vr-gallery-tile-body">
								<a href="<?php echo esc_url( get_permalink( $g_item->ID ) ); ?>" style="font-family:var(--vr-font-serif);font-weight:600;font-size:0.9375rem;line-height:1.3;">
									<?php echo esc_html( get_the_title( $g_item->ID ) ); ?>
								</a>
								<?php if ( $g_exif ) : ?>
									<div class="vr-meta vr-mono" style="font-size:0.6875rem;"><?php echo esc_html( $g_exif ); ?></div>
								<?php endif; ?>
							</div>
						</div>
					<?php endforeach; ?>
				</div>
			</section>

			<?php vallo_review_render_ad_slot( 'home-infeed' ); ?>
		<?php endif; ?>

		<!-- Latest Articles 3-Column Archive -->
		<section id="latest" class="vr-section" style="padding-top:8px;">
			<div class="vr-section-head">
				<?php if ( is_paged() || ! $featured_lead ) : ?>
					<h1 class="vr-section-title"><?php esc_html_e( 'Latest Articles', 'vallo-review' ); ?></h1>
				<?php else : ?>
					<h2 class="vr-section-title"><?php esc_html_e( 'Latest Articles', 'vallo-review' ); ?></h2>
				<?php endif; ?>
				<span class="vr-meta"><?php esc_html_e( 'Technical Briefings & Benchmark Notes', 'vallo-review' ); ?></span>
			</div>

			<div class="vr-grid-3">
				<?php foreach ( $all_posts as $item ) : ?>
					<?php
					$cats       = get_the_category( $item->ID );
					$cat_name   = ! empty( $cats ) ? $cats[0]->name : __( 'Industry', 'vallo-review' );
					$img        = get_the_post_thumbnail_url( $item->ID, 'vallo-card' );
					$author     = get_post_meta( $item->ID, '_vallo_guest_author_name', true );
					$specs_list = vallo_review_get_specs( $item->ID );
					if ( empty( $author ) ) {
						$author = get_the_author_meta( 'display_name', $item->post_author );
					}
					?>
					<article <?php post_class( 'vr-card', $item->ID ); ?>>
						<a class="vr-card-media" href="<?php echo esc_url( get_permalink( $item->ID ) ); ?>">
							<?php if ( $img ) : ?>
								<img src="<?php echo esc_url( $img ); ?>" alt="<?php echo esc_attr( get_the_title( $item->ID ) ); ?>" width="800" height="600" loading="lazy" decoding="async">
							<?php endif; ?>
						</a>
						<div class="vr-meta">
							<span class="vr-kicker"><?php echo esc_html( $cat_name ); ?></span> ·
							<time datetime="<?php echo esc_attr( get_the_date( 'c', $item->ID ) ); ?>"><?php echo esc_html( get_the_date( 'M j, Y', $item->ID ) ); ?></time> ·
							<?php
							printf(
								/* translators: %d: reading time in minutes */
								esc_html__( '%d min', 'vallo-review' ),
								absint( vallo_review_read_time( $item->ID ) )
							);
							?>
						</div>
						<h3 class="vr-card-title">
							<a href="<?php echo esc_url( get_permalink( $item->ID ) ); ?>"><?php echo esc_html( get_the_title( $item->ID ) ); ?></a>
						</h3>
						<p class="vr-card-excerpt">
							<?php echo esc_html( wp_trim_words( wp_strip_all_tags( get_the_excerpt( $item ) ? get_the_excerpt( $item ) : $item->post_content ), 24 ) ); ?>
						</p>
						<div class="vr-card-foot">
							<span><?php echo esc_html( $author ); ?></span>
							<span class="vr-mono">
								<?php
								printf(
									/* translators: %d: number of specification rows */
									esc_html__( '%d specs', 'vallo-review' ),
									count( $specs_list )
								);
								?>
							</span>
						</div>
					</article>
				<?php endforeach; ?>
			</div>

			<div style="margin-top:40px;display:flex;justify-content:center;">
				<?php
				the_posts_pagination(
					array(
						'mid_size'  => 2,
						'prev_text' => __( 'Previous', 'vallo-review' ),
						'next_text' => __( 'Next', 'vallo-review' ),
					)
				);
				?>
			</div>
		</section>
	<?php else : ?>
		<section style="text-align:center;padding:64px 24px;border:1px dashed var(--vr-border);border-radius:12px;">
			<h2 style="font-family:var(--vr-font-serif);font-size:1.75rem;margin-top:0;">
				<?php esc_html_e( 'No dispatches published yet', 'vallo-review' ); ?>
			</h2>
			<p class="vr-meta" style="font-size:0.9375rem;max-width:480px;margin:8px auto 20px;">
				<?php esc_html_e( 'Publish your first industry article from WordPress Admin or submit a guest report with technical specifications.', 'vallo-review' ); ?>
			</p>
			<a class="vr-btn-accent" href="<?php echo esc_url( vallo_review_submit_page_url() ); ?>">
				<?php esc_html_e( 'Submit Guest Post', 'vallo-review' ); ?>
			</a>
		</section>
	<?php endif; ?>
</main>

<?php
get_footer();
