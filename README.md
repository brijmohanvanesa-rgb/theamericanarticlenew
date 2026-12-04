# Vallo Review — Industry Guest-Post & Technical Specification Theme

Editorial magazine and guest-post publishing theme built with React, TypeScript, Tailwind CSS v4, Vite, and Express.

## Features
- Multi-tier editorial front page (Top Briefing Strip, Featured Lead Split + Secondary Grid, Photo Gallery Highlights, Latest Articles with Load More)
- Industry category filtering, search, sorting, and Light/Dark mode
- Multi-frame Photo & CAD Schematic Galleries with EXIF telemetry and Fullscreen Lightbox
- Detailed Technical Performance Specifications with SI Metric / Imperial unit toggle, baseline deltas, CSV export, and side-by-side Benchmark Comparator
- End-to-end Guest Post submission and reader Technical Discussion persisted to `data/posts.json`

## Local Setup
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
NODE_ENV=production npm start
```
