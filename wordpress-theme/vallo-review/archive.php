<?php
/**
 * Archive template for categories, tags, and authors in Vallo Review
 *
 * @package Vallo_Review
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();
?>

<main class="vr-container vr-section">
	<div class="vr-section-head">
		<div>
			<div class="vr-meta vr-kicker"><?php esc_html_e( 'Editorial Archive', 'vallo-review' ); ?></div>
			<h1 class="vr-section-title" style="margin-top:4px;"><?php the_archive_title(); ?></h1>
		</div>
		<?php if ( get_the_archive_description() ) : ?>
			<div class="vr-meta" style="max-width:460px;text-align:right;"><?php the_archive_description(); ?></div>
		<?php endif; ?>
	</div>

	<?php if ( have_posts() ) : ?>
		<div class="vr-grid-3">
			<?php
			while ( have_posts() ) :
				the_post();
				$pid    = get_the_ID();
				$cats   = get_the_category( $pid );
				$cname  = ! empty( $cats ) ? $cats[0]->name : __( 'Industry', 'vallo-review' );
				$img    = get_the_post_thumbnail_url( $pid, 'vallo-card' );
				$author = get_post_meta( $pid, '_vallo_guest_author_name', true );
				$specs  = vallo_review_get_specs( $pid );
				if ( empty( $author ) ) {
					$author = get_the_author();
				}
				?>
				<article <?php post_class( 'vr-card' ); ?>>
					<a class="vr-card-media" href="<?php the_permalink(); ?>">
						<?php if ( $img ) : ?>
							<img src="<?php echo esc_url( $img ); ?>" alt="<?php the_title_attribute(); ?>" width="800" height="600" loading="lazy" decoding="async">
						<?php endif; ?>
					</a>
					<div class="vr-meta">
						<span class="vr-kicker"><?php echo esc_html( $cname ); ?></span> ·
						<time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date( 'M j, Y' ) ); ?></time> ·
						<?php echo absint( vallo_review_read_time( $pid ) ); ?> min
					</div>
					<h2 class="vr-card-title">
						<a href="<?php the_permalink(); ?>"><?php the_title(); ?></a>
					</h2>
					<p class="vr-card-excerpt">
						<?php echo esc_html( wp_trim_words( wp_strip_all_tags( get_the_excerpt() ), 22 ) ); ?>
					</p>
					<div class="vr-card-foot">
						<span><?php echo esc_html( $author ); ?></span>
						<span class="vr-mono"><?php echo count( $specs ); ?> <?php esc_html_e( 'specs', 'vallo-review' ); ?></span>
					</div>
				</article>
			<?php endwhile; ?>
		</div>

		<?php vallo_review_render_ad_slot( 'home-infeed' ); ?>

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
	<?php else : ?>
		<section style="text-align:center;padding:56px 24px;border:1px dashed var(--vr-border);border-radius:12px;">
			<h2 style="font-family:var(--vr-font-serif);margin-top:0;"><?php esc_html_e( 'No reports filed under this topic yet', 'vallo-review' ); ?></h2>
			<a class="vr-btn-outline" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Return to Magazine', 'vallo-review' ); ?></a>
		</section>
	<?php endif; ?>
</main>

<?php
get_footer();
