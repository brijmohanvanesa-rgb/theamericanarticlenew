<?php
/**
 * Template Name: Submit Guest Post
 * Description: Front-end editorial guest post and technical specification submission portal for Vallo Review.
 *
 * @package Vallo_Review
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

$guest_status = isset( $_GET['guest_status'] ) ? sanitize_key( wp_unslash( $_GET['guest_status'] ) ) : '';
?>

<main class="vr-container vr-section" style="max-width:900px;">
	<header style="margin-bottom:28px;border-bottom:1px solid var(--vr-border);padding-bottom:16px;">
		<div class="vr-meta vr-kicker"><?php esc_html_e( 'Contributor Portal', 'vallo-review' ); ?></div>
		<h1 class="vr-article-title" style="text-align:left;font-size:2.25rem;margin:6px 0;">
			<?php esc_html_e( 'Submit a Technical Guest Post', 'vallo-review' ); ?>
		</h1>
		<p class="vr-meta" style="font-size:0.9375rem;margin:0;">
			<?php esc_html_e( 'Publish industry analyses, teardown notes, high-resolution documentation photos, and verifiable SI performance metrics directly into WordPress.', 'vallo-review' ); ?>
		</p>
	</header>

	<?php if ( 'published' === $guest_status ) : ?>
		<div class="vr-specs-box" style="margin-bottom:24px;border-color:#b6c44e;">
			<strong><?php esc_html_e( 'Dispatch Published:', 'vallo-review' ); ?></strong>
			<?php esc_html_e( 'Your guest article and performance specification table have been published live.', 'vallo-review' ); ?>
		</div>
	<?php elseif ( 'pending' === $guest_status ) : ?>
		<div class="vr-specs-box" style="margin-bottom:24px;border-color:#b6c44e;">
			<strong><?php esc_html_e( 'Submission Received:', 'vallo-review' ); ?></strong>
			<?php esc_html_e( 'Your guest dispatch has been queued as Pending Review in WordPress Admin → Posts.', 'vallo-review' ); ?>
		</div>
	<?php elseif ( 'error' === $guest_status ) : ?>
		<div class="vr-specs-box" style="margin-bottom:24px;border-color:#c2410c;">
			<strong><?php esc_html_e( 'Incomplete Submission:', 'vallo-review' ); ?></strong>
			<?php esc_html_e( 'Please enter a valid headline (8+ chars), contributor name, and full article body (40+ chars).', 'vallo-review' ); ?>
		</div>
	<?php endif; ?>

	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" enctype="multipart/form-data" class="vr-specs-box vr-form-grid">
		<input type="hidden" name="action" value="vallo_submit_guest_post">
		<?php wp_nonce_field( 'vallo_guest_post_submit', 'vallo_guest_nonce' ); ?>

		<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;">
			<div>
				<label class="vr-label" for="guest_author"><?php esc_html_e( 'Contributor Full Name *', 'vallo-review' ); ?></label>
				<input class="vr-input" type="text" id="guest_author" name="guest_author" required placeholder="Elena Vance">
			</div>
			<div>
				<label class="vr-label" for="guest_role"><?php esc_html_e( 'Engineering / Industry Role', 'vallo-review' ); ?></label>
				<input class="vr-input" type="text" id="guest_role" name="guest_role" placeholder="Principal Powertrain Architect">
			</div>
			<div>
				<label class="vr-label" for="guest_org"><?php esc_html_e( 'Company or Lab', 'vallo-review' ); ?></label>
				<input class="vr-input" type="text" id="guest_org" name="guest_org" placeholder="Vance Motorsport Systems">
			</div>
		</div>

		<div style="display:grid;grid-template-columns:2fr 1fr;gap:16px;">
			<div>
				<label class="vr-label" for="guest_title"><?php esc_html_e( 'Article Headline *', 'vallo-review' ); ?></label>
				<input class="vr-input" type="text" id="guest_title" name="guest_title" required minlength="8" placeholder="800V Silicon-Carbide Inverter Thermal Soak Analysis">
			</div>
			<div>
				<label class="vr-label" for="guest_category"><?php esc_html_e( 'Industry Category', 'vallo-review' ); ?></label>
				<?php
				wp_dropdown_categories(
					array(
						'name'            => 'guest_category',
						'id'              => 'guest_category',
						'class'           => 'vr-select',
						'hide_empty'      => 0,
						'show_option_all' => __( 'General Industry', 'vallo-review' ),
					)
				);
				?>
			</div>
		</div>

		<div>
			<label class="vr-label" for="guest_summary"><?php esc_html_e( 'Executive Summary / Excerpt', 'vallo-review' ); ?></label>
			<textarea class="vr-textarea" id="guest_summary" name="guest_summary" rows="2" placeholder="Concise technical takeaway for the front-page briefing strip..."></textarea>
		</div>

		<div>
			<label class="vr-label" for="guest_body"><?php esc_html_e( 'Full Technical Article Body *', 'vallo-review' ); ?></label>
			<textarea class="vr-textarea" id="guest_body" name="guest_body" rows="8" required minlength="40" placeholder="Provide full engineering methodology, field results, and competitive analysis..."></textarea>
		</div>

		<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;">
			<div>
				<label class="vr-label" for="guest_photo"><?php esc_html_e( 'Featured Lead Photograph (JPG/PNG/WebP)', 'vallo-review' ); ?></label>
				<input class="vr-input" type="file" id="guest_photo" name="guest_photo" accept="image/*">
			</div>
			<div>
				<label class="vr-label" for="guest_exif"><?php esc_html_e( 'Camera / Optical EXIF Telemetry', 'vallo-review' ); ?></label>
				<input class="vr-input" type="text" id="guest_exif" name="guest_exif" placeholder="Leica SL3 · 35mm f/2 · f/4.0 · 1/250 s · ISO 200">
			</div>
		</div>

		<div style="padding-top:12px;border-top:1px solid var(--vr-border);">
			<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;">
				<div>
					<h2 style="font-family:var(--vr-font-serif);font-size:1.2rem;margin:0;">
						<?php esc_html_e( 'Technical Performance Specifications', 'vallo-review' ); ?>
					</h2>
					<span class="vr-meta"><?php esc_html_e( 'Enter SI values (kW, Nm, kg, mm, km/h, °C, bar) for automatic Imperial conversion.', 'vallo-review' ); ?></span>
				</div>
				<button type="button" class="vr-btn-outline" id="vr-add-spec-row">
					+ <?php esc_html_e( 'Add Spec Row', 'vallo-review' ); ?>
				</button>
			</div>

			<div id="vr-spec-rows" class="vr-form-grid" style="gap:10px;">
				<div class="vr-spec-input-row" style="display:grid;grid-template-columns:1fr 1.2fr 0.8fr 0.6fr 1.2fr auto;gap:8px;align-items:center;">
					<input class="vr-input" type="text" name="spec_group[]" placeholder="Group (e.g. Power)">
					<input class="vr-input" type="text" name="spec_label[]" placeholder="Metric Label (Peak Output)">
					<input class="vr-input" type="text" name="spec_value[]" placeholder="Value (680)">
					<input class="vr-input" type="text" name="spec_unit[]" placeholder="Unit (kW)">
					<input class="vr-input" type="text" name="spec_note[]" placeholder="Test note">
					<button type="button" class="vr-btn-outline vr-remove-spec-row" aria-label="<?php esc_attr_e( 'Remove row', 'vallo-review' ); ?>">&times;</button>
				</div>
			</div>
		</div>

		<div style="display:flex;justify-content:flex-end;gap:12px;padding-top:8px;">
			<button type="submit" class="vr-btn-accent" style="padding:12px 24px;font-size:0.9375rem;">
				<?php esc_html_e( 'Submit Dispatch to WordPress', 'vallo-review' ); ?>
			</button>
		</div>
	</form>
</main>

<?php
get_footer();
