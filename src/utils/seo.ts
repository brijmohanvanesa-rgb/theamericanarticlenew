import type { ActivePage } from '../components/Header';
import type { GuestPost } from '../types/editorial';

export const SITE_NAME = 'The American Article';
export const DEFAULT_SEO_TITLE = 'The American Article — Industry News & Tech Specs';
export const DEFAULT_SEO_DESCRIPTION =
  'Read technical industry briefings, explore high-resolution photo galleries, and inspect verified performance specs at The American Article.';
export const DEFAULT_HERO_IMAGE = '/src/assets/images/hero_ev_powertrain_1796278656539.jpg';

export interface SeoMetaPayload {
  title: string;
  description: string;
  canonicalUrl: string;
  markdownUrl?: string;
  ogType: 'website' | 'article';
  ogImage: string;
  jsonLd: Record<string, unknown>;
}

function toAbsoluteUrl(pathOrUrl: string, baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${cleanBase}${normalized}`;
}

function clampLength(text: string, maxChars: number): string {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

export function buildPageSeoMeta(params: {
  activePage: ActivePage;
  selectedPost: GuestPost | null;
  selectedCategory: string;
  baseUrl: string;
  posts?: GuestPost[];
}): SeoMetaPayload {
  const { activePage, selectedPost, selectedCategory, baseUrl, posts = [] } = params;
  const cleanBase = baseUrl.replace(/\/+$/, '');

  const publisher = {
    '@type': 'Organization',
    '@id': `${cleanBase || ''}/#organization`,
    name: SITE_NAME,
    url: cleanBase || '/',
    publishingPrinciples: `${cleanBase}/?view=policy`,
  };

  if (selectedPost) {
    const canonicalUrl = `${cleanBase}/?article=${encodeURIComponent(selectedPost.slug)}`;
    const markdownUrl = `${cleanBase}/api/posts/${encodeURIComponent(selectedPost.slug)}.md`;
    const ogImage = toAbsoluteUrl(selectedPost.heroImage || DEFAULT_HERO_IMAGE, cleanBase);
    const title = `${clampLength(selectedPost.title, 48)} | ${SITE_NAME}`;
    const description = clampLength(selectedPost.summary || selectedPost.subtitle, 158);

    const variableMeasured = selectedPost.specs.map((spec) => ({
      '@type': 'PropertyValue',
      propertyID: spec.group,
      name: spec.label,
      value: spec.metricValue,
      unitText: spec.metricUnit || undefined,
      description:
        [
          spec.imperialValue ? `${spec.imperialValue} ${spec.imperialUnit}`.trim() : '',
          spec.baselineLabel ? `Baseline: ${spec.baselineLabel}` : '',
          spec.note || '',
        ]
          .filter(Boolean)
          .join(' · ') || undefined,
    }));

    const associatedMedia = selectedPost.gallery
      .filter((item) => item.kind === 'photo' && item.src)
      .map((item) => ({
        '@type': 'ImageObject',
        name: item.title,
        caption: item.caption,
        contentUrl: toAbsoluteUrl(item.src as string, cleanBase),
        exifData: `${item.exif.camera} · ${item.exif.lens} · ${item.exif.aperture} · ${item.exif.shutter} · ISO ${item.exif.iso}`,
      }));

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'TechArticle',
          '@id': `${canonicalUrl}#article`,
          headline: selectedPost.title,
          alternativeHeadline: selectedPost.subtitle,
          description,
          image: [ogImage],
          datePublished: selectedPost.publishedIso,
          dateModified: selectedPost.publishedIso,
          articleSection: selectedPost.category,
          keywords: [selectedPost.category, ...selectedPost.specs.slice(0, 6).map((s) => s.label)].join(', '),
          isAccessibleForFree: true,
          about: {
            '@type': 'Thing',
            name: `${selectedPost.category} Engineering & Performance Benchmarks`,
          },
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', 'article p:first-of-type'],
          },
          variableMeasured,
          ...(associatedMedia.length > 0 ? { associatedMedia } : {}),
          encoding: {
            '@type': 'MediaObject',
            encodingFormat: 'text/markdown',
            contentUrl: markdownUrl,
          },
          author: {
            '@type': 'Person',
            name: selectedPost.authorName,
            jobTitle: selectedPost.authorRole,
            worksFor: {
              '@type': 'Organization',
              name: selectedPost.authorOrg,
            },
          },
          publisher,
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalUrl,
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonicalUrl}#breadcrumb`,
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Magazine',
              item: `${cleanBase}/`,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: selectedPost.category,
              item: `${cleanBase}/?category=${encodeURIComponent(selectedPost.category)}`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: selectedPost.title,
              item: canonicalUrl,
            },
          ],
        },
      ],
    };

    return {
      title,
      description,
      canonicalUrl,
      markdownUrl,
      ogType: 'article',
      ogImage,
      jsonLd,
    };
  }

  let title = DEFAULT_SEO_TITLE;
  let description = DEFAULT_SEO_DESCRIPTION;
  let canonicalUrl = `${cleanBase}/`;

  if (activePage === 'galleries') {
    title = `Photo Galleries & EXIF Plates | ${SITE_NAME}`;
    description =
      'Inspect high-resolution industrial photo galleries, camera EXIF telemetry, and orthographic engineering plates across every report.';
    canonicalUrl = `${cleanBase}/?view=galleries`;
  } else if (activePage === 'specs') {
    title = `Technical Spec Comparator | ${SITE_NAME}`;
    description =
      'Compare measured engineering performance telemetry, SI and Imperial conversions, and baseline benchmark gains side-by-side.';
    canonicalUrl = `${cleanBase}/?view=specs`;
  } else if (activePage === 'policy') {
    title = `Guest Contributor Guidelines | ${SITE_NAME}`;
    description =
      'Review editorial standards, photography resolution requirements, and performance specification submission guidelines.';
    canonicalUrl = `${cleanBase}/?view=policy`;
  } else if (activePage === 'contact') {
    title = `Editorial Desk & Contact | ${SITE_NAME}`;
    description =
      'Reach the editorial desk at The American Article for industry guest submissions, technical corrections, or press inquiries.';
    canonicalUrl = `${cleanBase}/?view=contact`;
  } else if (selectedCategory && selectedCategory !== 'All') {
    title = `${selectedCategory} Briefings & Specs | ${SITE_NAME}`;
    description = `Explore peer-reviewed ${selectedCategory.toLowerCase()} industry briefings, photo galleries, and technical performance specifications.`;
    canonicalUrl = `${cleanBase}/?category=${encodeURIComponent(selectedCategory)}`;
  }

  const ogImage = toAbsoluteUrl(posts[0]?.heroImage || DEFAULT_HERO_IMAGE, cleanBase);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${cleanBase}/#website`,
        name: SITE_NAME,
        url: `${cleanBase}/`,
        description,
        publisher,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${cleanBase}/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#webpage`,
        name: title,
        url: canonicalUrl,
        description,
        isPartOf: {
          '@id': `${cleanBase}/#website`,
        },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: posts.length,
          itemListElement: posts.slice(0, 8).map((post, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: post.title,
            url: `${cleanBase}/?article=${encodeURIComponent(post.slug)}`,
          })),
        },
      },
    ],
  };

  return {
    title,
    description,
    canonicalUrl,
    ogType: 'website',
    ogImage,
    jsonLd,
  };
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyDocumentSeo(meta: SeoMetaPayload): void {
  if (typeof document === 'undefined') return;

  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:type', meta.ogType);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:url', meta.canonicalUrl);
  upsertMeta('property', 'og:image', meta.ogImage);
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
  upsertMeta('name', 'twitter:image', meta.ogImage);

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', meta.canonicalUrl);

  let mdAlternate = document.head.querySelector('link[rel="alternate"][type="text/markdown"]');
  if (meta.markdownUrl) {
    if (!mdAlternate) {
      mdAlternate = document.createElement('link');
      mdAlternate.setAttribute('rel', 'alternate');
      mdAlternate.setAttribute('type', 'text/markdown');
      mdAlternate.setAttribute('title', 'Markdown Article & Telemetry');
      document.head.appendChild(mdAlternate);
    }
    mdAlternate.setAttribute('href', meta.markdownUrl);
  } else if (mdAlternate) {
    mdAlternate.remove();
  }

  let jsonLdEl = document.getElementById('aa-jsonld');
  if (!jsonLdEl) {
    jsonLdEl = document.createElement('script');
    jsonLdEl.id = 'aa-jsonld';
    jsonLdEl.setAttribute('type', 'application/ld+json');
    document.head.appendChild(jsonLdEl);
  }
  jsonLdEl.textContent = JSON.stringify(meta.jsonLd);
}
