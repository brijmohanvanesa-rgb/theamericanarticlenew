import { Expand } from 'lucide-react';
import { useState } from 'react';
import type { GalleryItem, GuestPost } from '../types/editorial';
import { EditorialImage } from './EditorialImage';
import { TechnicalPlateVisual } from './TechnicalPlateVisual';

interface GalleriesViewProps {
  posts: GuestPost[];
  onOpenLightbox: (items: GalleryItem[], index: number, title: string) => void;
  onSelectPost: (post: GuestPost) => void;
}

export function GalleriesView({
  posts,
  onOpenLightbox,
  onSelectPost,
}: GalleriesViewProps) {
  const [kindFilter, setKindFilter] = useState<'all' | 'photo' | 'schematic'>('all');

  const allPlates = posts.flatMap((post) =>
    post.gallery.map((item, idx) => ({
      post,
      item,
      indexInPost: idx,
    }))
  );

  const visiblePlates = allPlates.filter((entry) =>
    kindFilter === 'all' ? true : entry.item.kind === kindFilter
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-widest text-[#4B5918] dark:text-[#D4DC7A]">
            Visual &amp; Telemetry Archive
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#141414] dark:text-[#F3F3EF] [text-wrap:balance]">
            High-Resolution Industry Photo Galleries
          </h1>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400">
            Every guest briefing is paired with documentary field photography, camera EXIF data, and orthographic engineering plates.
          </p>
        </div>

        <div
          className="inline-flex max-w-full overflow-x-auto items-center gap-1 p-1 rounded-lg bg-stone-100 dark:bg-[#1A1B18] border border-stone-200 dark:border-stone-800 shrink-0"
          role="tablist"
          aria-label="Filter gallery plates"
        >
          {(
            [
              { id: 'all', label: `All Plates (${allPlates.length})` },
              { id: 'photo', label: 'Photography' },
              { id: 'schematic', label: 'CAD & Curves' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={kindFilter === tab.id}
              onClick={() => setKindFilter(tab.id)}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                kindFilter === tab.id
                  ? 'bg-white dark:bg-[#262823] text-[#141414] dark:text-[#F3F3EF] shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-[#141414] dark:hover:text-[#F3F3EF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {visiblePlates.map(({ post, item, indexInPost }) => (
          <article
            key={item.id}
            className="cv-card border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white dark:bg-[#171815] flex flex-col"
          >
            <div className="relative aspect-[4/3] bg-stone-100 dark:bg-stone-900 overflow-hidden group">
              {item.kind === 'photo' ? (
                <EditorialImage
                  src={item.src}
                  alt={item.caption}
                  title={item.title}
                  category={post.category}
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={600}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              ) : (
                <TechnicalPlateVisual
                  kind={item.schematicId}
                  title={item.title}
                  compact
                />
              )}

              <button
                type="button"
                onClick={() => onOpenLightbox(post.gallery, indexInPost, post.title)}
                aria-label={`Inspect ${item.title} in lightbox`}
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded bg-black/80 text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-black transition-colors cursor-pointer"
              >
                <Expand className="w-3.5 h-3.5" />
                <span>Lightbox</span>
              </button>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                  <span className="font-semibold text-[#4B5918] dark:text-[#D4DC7A]">
                    {post.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{item.figureNumber}</span>
                </div>
                <h2 className="font-serif text-lg font-bold text-[#141414] dark:text-[#F3F3EF] leading-snug">
                  {item.title}
                </h2>
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                  {item.caption}
                </p>
              </div>

              <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2">
                <p className="text-[11px] font-mono tabular-nums text-stone-500 dark:text-stone-400">
                  {item.exif.camera} · {item.exif.lens} · {item.exif.aperture} ·{' '}
                  {item.exif.shutter}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectPost(post)}
                  className="text-xs font-semibold text-[#141414] dark:text-[#D4DC7A] hover:underline underline-offset-4 cursor-pointer"
                >
                  Open Source Briefing →
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
