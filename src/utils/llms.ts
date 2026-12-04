import type { GuestPost } from '../types/editorial';
import { DEFAULT_SEO_DESCRIPTION, SITE_NAME } from './seo';

function normalizeBase(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

function escapeMdCell(value: string | undefined): string {
  if (!value) return '—';
  return value.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim() || '—';
}

export function buildArticleMarkdown(post: GuestPost, baseUrl: string): string {
  const cleanBase = normalizeBase(baseUrl);
  const articleUrl = `${cleanBase}/?article=${encodeURIComponent(post.slug)}`;
  const mdUrl = `${cleanBase}/api/posts/${encodeURIComponent(post.slug)}.md`;

  const lines: string[] = [
    '---',
    `title: "${post.title.replace(/"/g, '\\"')}"`,
    `slug: "${post.slug}"`,
    `category: "${post.category}"`,
    `author: "${post.authorName}"`,
    `role: "${post.authorRole}"`,
    `organization: "${post.authorOrg}"`,
    `published: "${post.publishedIso}"`,
    `read_minutes: ${post.readMinutes}`,
    `canonical_url: "${articleUrl}"`,
    `markdown_url: "${mdUrl}"`,
    '---',
    '',
    `# ${post.title}`,
    '',
    `> ${post.subtitle}`,
    '',
    `- **Publication**: ${SITE_NAME}`,
    `- **Category**: ${post.category}`,
    `- **Author**: ${post.authorName} (${post.authorRole}, ${post.authorOrg})`,
    `- **Published**: ${post.publishedIso}`,
    `- **Canonical URL**: ${articleUrl}`,
    '',
    '## Executive Summary',
    '',
    post.summary,
    '',
    '## Technical Briefing',
    '',
    ...post.paragraphs.flatMap((p) => [p, '']),
    `> "${post.pullQuote}"`,
    '',
  ];

  if (post.specs.length > 0) {
    lines.push(
      '## Technical Performance Specifications',
      '',
      '| Group | Parameter | SI Value | Imperial Value | Baseline | Notes |',
      '| --- | --- | --- | --- | --- | --- |',
      ...post.specs.map((spec) => {
        const si = `${spec.metricValue} ${spec.metricUnit}`.trim();
        const imp = `${spec.imperialValue} ${spec.imperialUnit}`.trim();
        return `| ${escapeMdCell(spec.group)} | ${escapeMdCell(spec.label)} | ${escapeMdCell(si)} | ${escapeMdCell(imp)} | ${escapeMdCell(spec.baselineLabel)} | ${escapeMdCell(spec.note)} |`;
      }),
      ''
    );
  }

  if (post.gallery.length > 0) {
    lines.push('## Photo Gallery & Optical EXIF Telemetry', '');
    for (const item of post.gallery) {
      const exifText = `${item.exif.camera} · ${item.exif.lens} · ${item.exif.focalLength} · ${item.exif.aperture} · ${item.exif.shutter} · ISO ${item.exif.iso}`;
      lines.push(`- **${item.figureNumber} — ${item.title}** (${item.kind}): ${item.caption} [${exifText}]`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function buildLlmsTxt(posts: GuestPost[], baseUrl: string): string {
  const cleanBase = normalizeBase(baseUrl);
  const categories = Array.from(new Set(posts.map((p) => p.category)));

  const lines: string[] = [
    `# ${SITE_NAME}`,
    '',
    `> ${DEFAULT_SEO_DESCRIPTION} Structured for AI retrieval, technical citation, and benchmark inspection with verified SI/Imperial metrics and optical EXIF metadata.`,
    '',
    `Industries covered: ${categories.join(', ')}.`,
    '',
    '## Machine-Readable Endpoints',
    '',
    `- [Full Markdown Corpus](${cleanBase}/llms-full.txt): Complete plain-text & Markdown archive of all briefings, EXIF telemetry, and specification tables.`,
    `- [JSON Feed v1.1](${cleanBase}/feed.json): Structured feed of published articles with embedded specification records.`,
    `- [Articles REST API](${cleanBase}/api/posts): Live JSON collection of all guest reports, specifications, and gallery plates.`,
    `- [AI Agent Manifest](${cleanBase}/.well-known/ai-agent.json): Machine-readable capabilities, citation guidelines, and guest submission schema.`,
    `- [XML Sitemap](${cleanBase}/sitemap.xml): Canonical route index for search and AI crawlers.`,
    '',
    '## Primary Application Views',
    '',
    `- [Magazine Home](${cleanBase}/): Latest technical dispatches and lead industry reports.`,
    `- [Photo Galleries](${cleanBase}/?view=galleries): High-resolution documentary photo plates with EXIF camera telemetry.`,
    `- [Technical Spec Comparator](${cleanBase}/?view=specs): Interactive side-by-side SI and Imperial performance benchmark desk.`,
    `- [Guest Contributor Guidelines](${cleanBase}/?view=policy): Editorial standards for engineering submissions.`,
    '',
    '## Technical Guest Briefings',
    '',
    ...posts.map((post) => {
      const mdUrl = `${cleanBase}/api/posts/${encodeURIComponent(post.slug)}.md`;
      const htmlUrl = `${cleanBase}/?article=${encodeURIComponent(post.slug)}`;
      return `- [${post.title}](${mdUrl}) ([Web](${htmlUrl})): ${post.summary} (${post.category} · ${post.authorName}, ${post.authorOrg} · ${post.publishedIso} · ${post.specs.length} specs)`;
    }),
    '',
  ];

  return lines.join('\n');
}

export function buildLlmsFullTxt(posts: GuestPost[], baseUrl: string): string {
  const cleanBase = normalizeBase(baseUrl);
  const header = [
    `# ${SITE_NAME} — Full Machine-Readable Corpus`,
    '',
    `> Source index: ${cleanBase}/llms.txt`,
    `> Total published briefings: ${posts.length}`,
    '',
    '---',
    '',
  ].join('\n');

  const body = posts.map((post) => buildArticleMarkdown(post, cleanBase)).join('\n---\n\n');
  return `${header}${body}`;
}

export function buildJsonFeed(posts: GuestPost[], baseUrl: string): Record<string, unknown> {
  const cleanBase = normalizeBase(baseUrl);
  return {
    version: 'https://jsonfeed.org/version/1.1',
    title: SITE_NAME,
    home_page_url: `${cleanBase}/`,
    feed_url: `${cleanBase}/feed.json`,
    description: DEFAULT_SEO_DESCRIPTION,
    language: 'en-US',
    items: posts.map((post) => ({
      id: `${cleanBase}/?article=${encodeURIComponent(post.slug)}`,
      url: `${cleanBase}/?article=${encodeURIComponent(post.slug)}`,
      title: post.title,
      summary: post.summary,
      content_text: buildArticleMarkdown(post, cleanBase),
      image: /^https?:\/\//i.test(post.heroImage)
        ? post.heroImage
        : `${cleanBase}${post.heroImage.startsWith('/') ? post.heroImage : `/${post.heroImage}`}`,
      date_published: `${post.publishedIso}T08:00:00Z`,
      tags: [post.category],
      authors: [
        {
          name: `${post.authorName} (${post.authorRole}, ${post.authorOrg})`,
        },
      ],
      _technical_specs: post.specs.map((spec) => ({
        group: spec.group,
        label: spec.label,
        si: `${spec.metricValue} ${spec.metricUnit}`.trim(),
        imperial: `${spec.imperialValue} ${spec.imperialUnit}`.trim(),
        baseline: spec.baselineLabel ?? null,
        note: spec.note ?? null,
      })),
    })),
  };
}

export function buildAiAgentManifest(posts: GuestPost[], baseUrl: string): Record<string, unknown> {
  const cleanBase = normalizeBase(baseUrl);
  return {
    schema_version: '1.0',
    name: SITE_NAME,
    description: DEFAULT_SEO_DESCRIPTION,
    url: `${cleanBase}/`,
    attribution_policy: {
      citation_required: true,
      canonical_citation_format: `${SITE_NAME} (<authorName>, <articleUrl>)`,
      allows_ai_indexing: true,
      allows_ai_summarization_with_citation: true,
    },
    discovery: {
      llms_txt: `${cleanBase}/llms.txt`,
      llms_full_txt: `${cleanBase}/llms-full.txt`,
      sitemap_xml: `${cleanBase}/sitemap.xml`,
      json_feed: `${cleanBase}/feed.json`,
      robots_txt: `${cleanBase}/robots.txt`,
    },
    endpoints: {
      list_articles: {
        method: 'GET',
        url: `${cleanBase}/api/posts`,
        content_type: 'application/json',
      },
      article_markdown: {
        method: 'GET',
        url_template: `${cleanBase}/api/posts/{slug}.md`,
        content_type: 'text/markdown',
      },
      submit_guest_article: {
        method: 'POST',
        url: `${cleanBase}/api/posts`,
        content_type: 'application/json',
        required_fields: ['title', 'category', 'authorName', 'summary', 'body', 'specs'],
      },
    },
    metrics_summary: {
      published_articles: posts.length,
      categories: Array.from(new Set(posts.map((p) => p.category))),
    },
  };
}
