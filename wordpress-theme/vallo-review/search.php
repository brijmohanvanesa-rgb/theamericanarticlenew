<?php
/**
 * Search results template for Vallo Review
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
			<div class="vr-meta vr-kicker"><?php esc_html_e( 'Search Results', 'vallo-review' ); ?></div>
			<h1 class="vr-section-title" style="margin-top:4px;">
				<?php
				printf(
					/* translators: %s: search query */
					esc_html__( 'Results for "%s"', 'vallo-review' ),
					esc_html( get_search_query() )
				);
				?>
			</h1>
		</div>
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
						<span class="vr-kicker"><?php echo esc_html( $cname ); ?></span> · <time datetime="<?php echo esc_attr( get_the_date( 'c' ) ); ?>"><?php echo esc_html( get_the_date( 'M j, Y' ) ); ?></time>
					</div>
					<h2 class="vr-card-title">
						<a href="<?php the_permalink(); ?>"><?php the_title(); ?></a>
					</h2>
					<p class="vr-card-excerpt">
						<?php echo esc_html( wp_trim_words( wp_strip_all_tags( get_the_excerpt() ), 22 ) ); ?>
					</p>
					<div class="vr-card-foot">
						<span><?php echo esc_html( $author ); ?></span>
						<span class="vr-mono"><?php echo absint( vallo_review_read_time( $pid ) ); ?> min</span>
					</div>
				</article>
			<?php endwhile; ?>
		</div>

		<div style="margin-top:40px;display:flex;justify-content:center;">
			<?php the_posts_pagination(); ?>
		</div>
	<?php else : ?>
		<section style="text-align:center;padding:56px 24px;border:1px dashed var(--vr-border);border-radius:12px;">
			<h2 style="font-family:var(--vr-font-serif);margin-top:0;"><?php esc_html_e( 'No matching articles or specs found', 'vallo-review' ); ?></h2>
			<p class="vr-meta"><?php esc_html_e( 'Try another keyword or browse industry categories above.', 'vallo-review' ); ?></p>
		</section>
	<?php endif; ?>
</main>

<?php
get_footer();
