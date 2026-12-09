=== The American Article ===
Contributors: theamericanarticle
Requires at least: 6.0
Tested up to: 6.7
Requires PHP: 7.4
Stable tag: 1.6.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Editorial industry magazine & guest-post WordPress theme featuring photo galleries, EXIF telemetry, technical performance specification sheets, SEO/Web Vitals speed optimizations, AI agent endpoints, and CLS-safe Google AdSense placements (hidden until approved).

== Installation ==

1. Log in to your WordPress Dashboard.
2. Navigate to Appearance -> Themes -> Add New -> Upload Theme.
3. Choose the-american-article-wp-theme-v1.6.0.zip and click Install Now.
4. Click Activate once installation finishes.

== Guest Post Submission Page Setup ==

1. In WordPress Admin, go to Pages -> Add New.
2. Title the page "Submit Guest Post".
3. Under Page Attributes -> Template, select "Submit Guest Post".
4. Publish the page. The "Submit Post" button in the site header automatically links to it.

== Adding Technical Performance Specifications to Any Post ==

1. Open any Post in the WordPress editor.
2. Scroll below the editor to "Vallo Review: Contributor & Technical Performance Specs".
3. Enter the Contributor Role, Organization, Camera EXIF line, and JSON array of performance parameters.
4. Readers can toggle between SI and Imperial units live and export the table to CSV.

== AI Platforms & Agent Interoperability ==

1. Built-in /llms.txt, /llms-full.txt, and /.well-known/ai-agent.json endpoints expose clean Markdown and structured JSON for AI search engines and research agents.
2. Single posts support ?format=md and HTTP Accept: text/markdown content negotiation, plus Schema.org TechArticle PropertyValue and SpeakableSpecification markup.
3. Virtual robots.txt includes allow directives for OAI-SearchBot, ChatGPT-User, GPTBot, ClaudeBot, PerplexityBot, Google-Extended, and Applebot-Extended.
4. After activating the theme, visit Settings -> Permalinks and click Save Changes once so WordPress registers custom /llms.txt rewrite rules.

== Google AdSense Placements ==

1. Before Approval: Go to Appearance -> Customize -> Google AdSense & Monetization and enter your Publisher ID (ca-pub-xxxxxxxxxxxxxxxx) so the head verification tag and /ads.txt work while all 5 ad areas stay hidden.
2. After Approval: Check "Activate Google AdSense Ad Areas", enter your Slot IDs for Homepage Leaderboard (728x90 / 320x100), Homepage In-Feed (970x90 / 300x250), Blog In-Article Fluid (after paragraph 2), Blog Sidebar Medium Rectangle (300x250), and End-of-Article Responsive (or add widgets under Appearance -> Widgets) to unhide and display live ads.


