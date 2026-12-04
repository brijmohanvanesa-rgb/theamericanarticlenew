<?php
/**
 * Technical discussion comments template for Vallo Review
 *
 * @package Vallo_Review
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( post_password_required() ) {
	return;
}
?>

<section id="comments" style="margin-top:56px;padding-top:32px;border-top:1px solid var(--vr-border);">
	<div class="vr-section-head" style="margin-bottom:24px;">
		<h2 class="vr-section-title" style="font-size:1.35rem;"><?php esc_html_e( 'Technical Peer Discussion', 'vallo-review' ); ?></h2>
		<span class="vr-meta vr-mono">
			<?php
			printf(
				/* translators: %d: comment count */
				esc_html( _n( '%d response', '%d responses', get_comments_number(), 'vallo-review' ) ),
				absint( get_comments_number() )
			);
			?>
		</span>
	</div>

	<?php if ( have_comments() ) : ?>
		<ol style="list-style:none;margin:0 0 32px;padding:0;display:grid;gap:16px;">
			<?php
			wp_list_comments(
				array(
					'style'       => 'ol',
					'short_ping'  => true,
					'avatar_size' => 36,
				)
			);
			?>
		</ol>
	<?php endif; ?>

	<div class="vr-specs-box">
		<?php
		comment_form(
			array(
				'title_reply'         => __( 'Add Technical Note or Question', 'vallo-review' ),
				'class_submit'        => 'vr-btn-accent',
				'comment_notes_after' => '',
			)
		);
		?>
	</div>
</section>
