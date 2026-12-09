import { execFileSync } from 'child_process';
import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { SEED_POSTS } from './src/data/seedPosts';
import {
  convertMetricToImperial,
  estimateReadingTime,
  slugifyTitle,
  validateCommentInput,
  validateGuestPostInput,
} from './src/utils/editorial';
import {
  buildAiAgentManifest,
  buildArticleMarkdown,
  buildJsonFeed,
  buildLlmsFullTxt,
  buildLlmsTxt,
} from './src/utils/llms';
import { buildAdsTxtContent } from './src/utils/adsense';
import type { ArticleComment, GuestPost, GuestPostInput, TechnicalSpec } from './src/types/editorial';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');

function ensurePostsStore(): GuestPost[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(POSTS_FILE)) {
    fs.writeFileSync(POSTS_FILE, JSON.stringify(SEED_POSTS, null, 2), 'utf-8');
    return SEED_POSTS;
  }
  try {
    const raw = fs.readFileSync(POSTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const existingIds = new Set(parsed.map((p: GuestPost) => p.id));
      const missingSeeds = SEED_POSTS.filter((seed) => !existingIds.has(seed.id));
      if (missingSeeds.length > 0) {
        const merged = [...(parsed as GuestPost[]), ...missingSeeds];
        fs.writeFileSync(POSTS_FILE, JSON.stringify(merged, null, 2), 'utf-8');
        return merged;
      }
      return parsed as GuestPost[];
    }
  } catch {
    // Fallback to seed posts if file is malformed
  }
  fs.writeFileSync(POSTS_FILE, JSON.stringify(SEED_POSTS, null, 2), 'utf-8');
  return SEED_POSTS;
}

function savePostsStore(posts: GuestPost[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2), 'utf-8');
}

function buildCreatedPost(input: GuestPostInput): GuestPost {
  const now = new Date();
  const publishedAt = now.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const publishedIso = now.toISOString().slice(0, 10);
  const id = `post-${Date.now()}`;
  const paragraphs = input.body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const specs: TechnicalSpec[] = input.specs
    .filter((row) => row.label.trim() && row.metricValue.trim())
    .map((row, index) => {
      const converted = convertMetricToImperial(row.metricValue, row.metricUnit);
      const parsedMetric = Number(row.numericMetric);
      const parsedBase = Number(row.numericBaseline);
      return {
        id: `${id}-spec-${index + 1}`,
        group: row.group.trim() || 'Performance',
        label: row.label.trim(),
        metricValue: row.metricValue.trim(),
        metricUnit: row.metricUnit.trim(),
        imperialValue: converted.imperialValue,
        imperialUnit: converted.imperialUnit,
        numericMetric: Number.isFinite(parsedMetric) && row.numericMetric.trim() !== '' ? parsedMetric : undefined,
        numericBaseline: Number.isFinite(parsedBase) && row.numericBaseline.trim() !== '' ? parsedBase : undefined,
        baselineLabel: row.baselineLabel.trim() || undefined,
        higherIsBetter: row.higherIsBetter,
        note: row.note.trim() || undefined,
      };
    });

  return {
    id,
    slug: `${slugifyTitle(input.title)}-${Date.now().toString().slice(-4)}`,
    title: input.title.trim(),
    subtitle: input.subtitle.trim() || input.summary.trim(),
    category: input.category,
    authorName: input.authorName.trim(),
    authorRole: input.authorRole.trim(),
    authorOrg: input.authorOrg.trim() || 'Independent Contributor',
    publishedAt,
    publishedIso,
    readMinutes: estimateReadingTime(input.body),
    featuredTier: 'standard',
    heroImage: input.heroImage || '/src/assets/images/hero_ev_powertrain_1796278656539.jpg',
    heroAlt: input.title.trim(),
    summary: input.summary.trim(),
    paragraphs: paragraphs.length > 0 ? paragraphs : [input.body.trim()],
    pullQuote:
      input.pullQuote.trim() ||
      input.summary.trim(),
    gallery: [
      {
        id: `${id}-gal-1`,
        kind: 'photo',
        src: input.heroImage || '/src/assets/images/hero_ev_powertrain_1796278656539.jpg',
        title: input.title.trim(),
        caption:
          input.galleryCaption.trim() ||
          `Fig. 1.1 — Editorial documentation plate submitted by ${input.authorName.trim()}.`,
        figureNumber: 'Fig. 1.1',
        exif: {
          camera: input.cameraLabel.trim() || 'Guest Submission',
          lens: '35mm Documentary',
          focalLength: '35 mm',
          aperture: 'f/4.0',
          shutter: '1/250 s',
          iso: '200',
        },
      },
      {
        id: `${id}-gal-2`,
        kind: 'schematic',
        schematicId: 'axial-flux-cross-section',
        title: `${input.category} Performance Telemetry Plate`,
        caption: 'Fig. 1.2 — Structured specification baseline and operating envelope diagram.',
        figureNumber: 'Fig. 1.2',
        exif: {
          camera: 'Spec Vector Plate',
          lens: 'Telemetry Grid',
          focalLength: 'SI / Imperial',
          aperture: 'Calibrated',
          shutter: 'Verified',
          iso: 'Rev 1.0',
        },
      },
    ],
    specs,
    comments: [],
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.use('/src/assets', (_req, res, next) => {
    res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
    next();
  });

  const resolveOrigin = (req: express.Request): string => {
    const envUrl = process.env.APP_URL?.trim();
    if (envUrl && /^https?:\/\//i.test(envUrl)) {
      return envUrl.replace(/\/+$/, '');
    }
    const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
    return `${proto}://${host}`;
  };

  app.get('/robots.txt', (req, res) => {
    const origin = resolveOrigin(req);
    res.type('text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(
      [
        'User-agent: *',
        'Allow: /',
        'Allow: /ads.txt',
        'Allow: /llms.txt',
        'Allow: /llms-full.txt',
        'Allow: /feed.json',
        'Allow: /api/posts',
        'Allow: /.well-known/ai-agent.json',
        'Disallow: /api/download-',
        '',
        'User-agent: OAI-SearchBot',
        'Allow: /',
        '',
        'User-agent: ChatGPT-User',
        'Allow: /',
        '',
        'User-agent: GPTBot',
        'Allow: /',
        '',
        'User-agent: ClaudeBot',
        'Allow: /',
        '',
        'User-agent: PerplexityBot',
        'Allow: /',
        '',
        'User-agent: Google-Extended',
        'Allow: /',
        '',
        'User-agent: Applebot-Extended',
        'Allow: /',
        '',
        `Sitemap: ${origin}/sitemap.xml`,
        `# LLMs-Txt: ${origin}/llms.txt`,
        '',
      ].join('\n')
    );
  });

  app.get('/ads.txt', (_req, res) => {
    const pubId = process.env.ADSENSE_PUBLISHER_ID || process.env.VITE_ADSENSE_CLIENT;
    res.type('text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buildAdsTxtContent(pubId));
  });

  app.get('/llms.txt', (req, res) => {
    const origin = resolveOrigin(req);
    const posts = ensurePostsStore();
    res.type('text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=1800');
    res.send(buildLlmsTxt(posts, origin));
  });

  app.get('/llms-full.txt', (req, res) => {
    const origin = resolveOrigin(req);
    const posts = ensurePostsStore();
    res.type('text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=1800');
    res.send(buildLlmsFullTxt(posts, origin));
  });

  app.get('/feed.json', (req, res) => {
    const origin = resolveOrigin(req);
    const posts = ensurePostsStore();
    res.type('application/feed+json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=1800');
    res.json(buildJsonFeed(posts, origin));
  });

  app.get(['/.well-known/ai-agent.json', '/api/agent-manifest.json'], (req, res) => {
    const origin = resolveOrigin(req);
    const posts = ensurePostsStore();
    res.type('application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.json(buildAiAgentManifest(posts, origin));
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = resolveOrigin(req);
    const posts = ensurePostsStore();
    const xmlEscape = (value: string) =>
      value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');

    const staticUrls = [
      { loc: `${origin}/`, changefreq: 'daily', priority: '1.0' },
      { loc: `${origin}/?view=galleries`, changefreq: 'weekly', priority: '0.8' },
      { loc: `${origin}/?view=specs`, changefreq: 'weekly', priority: '0.8' },
      { loc: `${origin}/?view=policy`, changefreq: 'monthly', priority: '0.5' },
      { loc: `${origin}/?view=contact`, changefreq: 'monthly', priority: '0.5' },
    ];

    const urlNodes = [
      ...staticUrls.map(
        (u) =>
          `  <url>\n    <loc>${xmlEscape(u.loc)}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      ),
      ...posts.map(
        (p) =>
          `  <url>\n    <loc>${xmlEscape(`${origin}/?article=${encodeURIComponent(p.slug)}`)}</loc>\n    <lastmod>${xmlEscape(p.publishedIso)}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>`
      ),
    ];

    res.type('application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlNodes.join('\n')}\n</urlset>\n`
    );
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/download-theme', (_req, res) => {
    const tmpZip = path.join(os.tmpdir(), `vallo-review-theme-${Date.now()}.zip`);
    try {
      const pyScript = [
        'import os, sys, zipfile',
        'root = sys.argv[1]',
        'out_path = sys.argv[2]',
        'top_files = {"index.html", "package.json", "metadata.json", "tsconfig.json", "vite.config.ts", "server.ts", "README.md", ".env.example", ".gitignore"}',
        'include_dirs = {"src", "public"}',
        'with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED) as zf:',
        '  for name in sorted(top_files):',
        '    full = os.path.join(root, name)',
        '    if os.path.isfile(full):',
        '      zf.write(full, os.path.join("vallo-review-theme", name))',
        '  for d in sorted(include_dirs):',
        '    d_path = os.path.join(root, d)',
        '    if os.path.isdir(d_path):',
        '      for cur_root, _, files in os.walk(d_path):',
        '        for f in sorted(files):',
        '          full = os.path.join(cur_root, f)',
        '          rel = os.path.relpath(full, root)',
        '          zf.write(full, os.path.join("vallo-review-theme", rel))',
      ].join('\n');

      execFileSync('python3', ['-c', pyScript, process.cwd(), tmpZip]);
      res.download(tmpZip, 'vallo-review-theme.zip', () => {
        fs.rmSync(tmpZip, { force: true });
      });
    } catch {
      fs.rmSync(tmpZip, { force: true });
      res.status(500).json({ error: 'Unable to package theme archive.' });
    }
  });

  app.get('/api/download-wordpress-theme', (_req, res) => {
    const wpThemeDir = path.resolve(process.cwd(), 'wordpress-theme', 'vallo-review');
    if (!fs.existsSync(wpThemeDir)) {
      res.status(404).json({ error: 'WordPress theme directory not found.' });
      return;
    }

    const tmpZip = path.join(os.tmpdir(), `vallo-review-wp-theme-${Date.now()}.zip`);
    try {
      const pyScript = [
        'import os, sys, zipfile',
        'theme_dir = sys.argv[1]',
        'out_path = sys.argv[2]',
        'with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED) as zf:',
        '  for cur_root, _, files in os.walk(theme_dir):',
        '    for f in sorted(files):',
        '      full = os.path.join(cur_root, f)',
        '      rel = os.path.relpath(full, theme_dir)',
        '      zf.write(full, os.path.join("vallo-review", rel))',
      ].join('\n');

      execFileSync('python3', ['-c', pyScript, wpThemeDir, tmpZip]);
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.download(tmpZip, 'the-american-article-wp-theme-v1.6.0.zip', () => {
        fs.rmSync(tmpZip, { force: true });
      });
    } catch {
      fs.rmSync(tmpZip, { force: true });
      res.status(500).json({ error: 'Unable to package WordPress theme archive.' });
    }
  });

  app.get('/api/posts', (_req, res) => {
    const posts = ensurePostsStore();
    res.json({ posts });
  });

  app.get(/^\/api\/posts\/([^/]+)\.md$/, (req, res) => {
    const slug = decodeURIComponent(req.params[0] || '');
    const posts = ensurePostsStore();
    const post = posts.find((p) => p.slug === slug);
    if (!post) {
      res.status(404).type('text/plain; charset=utf-8').send('Article not found.');
      return;
    }
    const origin = resolveOrigin(req);
    res.type('text/markdown; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=1800');
    res.send(buildArticleMarkdown(post, origin));
  });

  app.get('/api/posts/:slug', (req, res) => {
    const { slug } = req.params;
    const posts = ensurePostsStore();
    const post = posts.find((p) => p.slug === slug);
    if (!post) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }
    const origin = resolveOrigin(req);
    if (req.headers.accept && req.headers.accept.includes('text/markdown')) {
      res.type('text/markdown; charset=utf-8');
      res.send(buildArticleMarkdown(post, origin));
      return;
    }
    res.json({ post });
  });

  app.post('/api/posts', (req, res) => {
    const input = req.body as GuestPostInput;
    const errors = validateGuestPostInput(input);
    if (Object.keys(errors).length > 0) {
      res.status(400).json({ error: 'Validation failed', errors });
      return;
    }

    const posts = ensurePostsStore();
    const created = buildCreatedPost(input);
    const updated = [created, ...posts];
    savePostsStore(updated);
    res.status(201).json({ post: created });
  });

  app.post('/api/posts/:id/comments', (req, res) => {
    const { id } = req.params;
    const { author, role, body } = req.body as {
      author: string;
      role: string;
      body: string;
    };
    const errors = validateCommentInput({ author, role, body });
    if (Object.keys(errors).length > 0) {
      res.status(400).json({ error: 'Validation failed', errors });
      return;
    }

    const posts = ensurePostsStore();
    const idx = posts.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }

    const comment: ArticleComment = {
      id: `comment-${Date.now()}`,
      author: author.trim(),
      role: role.trim(),
      body: body.trim(),
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    const updatedPost: GuestPost = {
      ...posts[idx],
      comments: [...posts[idx].comments, comment],
    };
    posts[idx] = updatedPost;
    savePostsStore(posts);
    res.status(201).json({ comment, post: updatedPost });
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Vallo Review server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
