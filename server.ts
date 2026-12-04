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
      res.download(tmpZip, 'vallo-review-wp-theme.zip', () => {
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
