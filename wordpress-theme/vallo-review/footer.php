<?php
/**
 * Footer template and Photo Lightbox modal for Vallo Review
 *
 * @package Vallo_Review
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>

<footer class="vr-footer">
	<div class="vr-container vr-footer-inner">
		<div>
			<?php
			printf(
				/* translators: %1$s: year, %2$s: site name */
				esc_html__( 'Copyright © %1$s %2$s. Independent Industry & Technical Publication.', 'vallo-review' ),
				esc_html( gmdate( 'Y' ) ),
				esc_html( get_bloginfo( 'name' ) )
			);
			?>
		</div>

		<div class="vr-footer-links">
			<?php
			if ( has_nav_menu( 'footer' ) ) {
				wp_nav_menu(
					array(
						'theme_location' => 'footer',
						'container'      => false,
						'depth'          => 1,
					)
				);
			} else {
				?>
				<a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Magazine', 'vallo-review' ); ?></a>
				<a href="<?php echo esc_url( home_url( '/#galleries' ) ); ?>"><?php esc_html_e( 'Photo Galleries', 'vallo-review' ); ?></a>
				<a href="<?php echo esc_url( vallo_review_submit_page_url() ); ?>"><?php esc_html_e( 'Submit Guest Post', 'vallo-review' ); ?></a>
				<?php
			}
			?>
		</div>
	</div>
</footer>

<div class="vr-lightbox" id="vr-lightbox" role="dialog" aria-modal="true" aria-label="<?php esc_attr_e( 'Photo Gallery Lightbox', 'vallo-review' ); ?>">
	<div class="vr-lightbox-bar">
		<div>
			<div class="vr-mono" id="vr-lb-counter" style="font-size:0.75rem;color:#d4dc7a;"></div>
			<div id="vr-lb-title" style="font-family:var(--vr-font-serif);font-size:1.125rem;font-weight:600;"></div>
		</div>
		<div style="display:flex;gap:8px;">
			<button type="button" class="vr-btn-outline" id="vr-lb-prev"><?php esc_html_e( 'Prev', 'vallo-review' ); ?></button>
			<button type="button" class="vr-btn-outline" id="vr-lb-next"><?php esc_html_e( 'Next', 'vallo-review' ); ?></button>
			<button type="button" class="vr-btn-outline" id="vr-lb-close"><?php esc_html_e( 'Close', 'vallo-review' ); ?></button>
		</div>
	</div>
	<div class="vr-lightbox-stage">
		<img id="vr-lb-img" src="" alt="">
	</div>
	<div class="vr-lightbox-foot">
		<div id="vr-lb-caption" style="font-size:0.875rem;"></div>
		<div id="vr-lb-exif" class="vr-mono" style="font-size:0.75rem;color:#9e9e94;"></div>
	</div>
</div>

<?php wp_footer(); ?>
</body>
</html>
