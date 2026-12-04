<?php
/**
 * Standard WordPress page template for Vallo Review
 *
 * @package Vallo_Review
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

while ( have_posts() ) :
	the_post();
	?>
	<main class="vr-container vr-section" style="max-width:860px;">
		<header style="margin-bottom:32px;border-bottom:1px solid var(--vr-border);padding-bottom:16px;">
			<h1 class="vr-article-title" style="text-align:left;margin:0;"><?php the_title(); ?></h1>
		</header>

		<div class="vr-prose">
			<?php the_content(); ?>
		</div>
	</main>
	<?php
endwhile;

get_footer();
