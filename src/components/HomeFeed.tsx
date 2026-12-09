import { ArrowRight, Camera, Expand } from 'lucide-react';
import type { GalleryItem, GuestPost, UnitSystem } from '../types/editorial';
import { formatSpecDisplay, paginatePosts } from '../utils/editorial';
import { AdSenseSlot } from './AdSenseSlot';
import { EditorialImage } from './EditorialImage';
import { TechnicalPlateVisual } from './TechnicalPlateVisual';

interface HomeFeedProps {
  allPosts: GuestPost[];
  filteredPosts: GuestPost[];
  selectedCategory: string;
  searchQuery: string;
  visibleCount: number;
  unitSystem: UnitSystem;
  onLoadMore: () => void;
  onSelectPost: (post: GuestPost) => void;
  onOpenLightbox: (items: GalleryItem[], index: number, title: string) => void;
  onResetFilters: () => void;
  onOpenGalleries: () => void;
}

export function HomeFeed({
  allPosts,
  filteredPosts,
  selectedCategory,
  searchQuery,
  visibleCount,
  unitSystem,
  onLoadMore,
  onSelectPost,
  onOpenLightbox,
  onResetFilters,
  onOpenGalleries,
}: HomeFeedProps) {
  const isUnfiltered = selectedCategory === 'All' && searchQuery.trim() === '';
  const topStripPosts = allPosts.slice(0, 4);
  const leadPost = allPosts.find((p) => p.featuredTier === 'lead') ?? allPosts[0];
  const secondaryPosts = allPosts
    .filter((p) => p.id !== leadPost?.id)
    .slice(0, 4);

  const highlightPlates = allPosts
    .flatMap((post) =>
      post.gallery.slice(0, 1).map((item) => ({
        post,
        item,
      }))
    )
    .slice(0, 4);

  const { items: latestItems, remainingCount, hasMore } = paginatePosts(
    filteredPosts,
    visibleCount
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      {/* 1. Top 4-Item Compact Briefing Strip (Vallo Magazine signature top strip) */}
      {isUnfiltered && topStripPosts.length > 0 && (
        <section aria-label="Recent industry briefings" className="border-b border-stone-200 dark:border-stone-800 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {topStripPosts.map((post) => (
              <article key={post.id} className="group flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => onSelectPost(post)}
                  aria-label={`Read ${post.title}`}
                  className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-stone-100 dark:bg-stone-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E7F26]"
                >
                  <EditorialImage
                    src={post.heroImage}
                    alt={post.heroAlt}
                    title={post.title}
                    category={post.category}
                    loading="eager"
                    decoding="async"
                    width={80}
                    height={80}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                </button>
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-serif text-sm font-semibold leading-snug text-[#141414] dark:text-[#F3F3EF] line-clamp-3">
                    <button
                      type="button"
                      onClick={() => onSelectPost(post)}
                      className="text-left hover:underline underline-offset-2 cursor-pointer"
                    >
                      {post.title}
                    </button>
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    <time dateTime={post.publishedIso}>{post.publishedAt}</time>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* AdSense Zone 1: Homepage Editorial Leaderboard (728x90 Desktop / 320x100 Mobile) */}
      {isUnfiltered && <AdSenseSlot placement="home-top" />}

      {/* 2. Featured Section: Lead 2-Col Split + 4-Col Secondary Strip */}
      {isUnfiltered && leadPost && (
        <section aria-labelledby="featured-heading" className="space-y-8">
          <div className="flex items-end justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
            <h2
              id="featured-heading"
              className="font-serif text-2xl font-bold text-[#141414] dark:text-[#F3F3EF] relative pb-2 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-14 after:h-0.5 after:bg-[#B6C44E]"
            >
              Featured
            </h2>
            <span className="text-xs font-mono text-stone-500 dark:text-stone-400">
              {leadPost.specs.length} Technical Benchmarks Attached
            </span>
          </div>

          {/* Lead Story Split */}
          <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 relative rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-900 min-h-[300px]">
              <button
                type="button"
                onClick={() => onSelectPost(leadPost)}
                aria-label={`Open featured report: ${leadPost.title}`}
                className="block w-full h-full cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E7F26]"
              >
                <EditorialImage
                  src={leadPost.heroImage}
                  alt={leadPost.heroAlt}
                  title={leadPost.title}
                  category={leadPost.category}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  width={1200}
                  height={675}
                  className="w-full h-full lg:min-h-[390px] object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(leadPost.gallery, 0, leadPost.title)
                }
                aria-label={`Inspect photo gallery for ${leadPost.title}`}
                className="absolute bottom-4 right-4 px-3 py-2 rounded-md bg-black/75 text-white text-xs font-medium flex items-center gap-1.5 hover:bg-black transition-colors cursor-pointer"
              >
                <Expand className="w-3.5 h-3.5" />
                <span>{leadPost.gallery.length} Gallery Plates</span>
              </button>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between py-1 space-y-5">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-stone-600 dark:text-stone-400">
                  <span className="text-[#4B5918] dark:text-[#D4DC7A] font-semibold">
                    {leadPost.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{leadPost.readMinutes} min read</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{leadPost.specs.length} specs</span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-[#141414] dark:text-[#F3F3EF] [text-wrap:balance]">
                  <button
                    type="button"
                    onClick={() => onSelectPost(leadPost)}
                    className="text-left hover:underline underline-offset-4 decoration-[#B6C44E] cursor-pointer"
                  >
                    {leadPost.title}
                  </button>
                </h1>

                <div className="text-xs text-stone-500 dark:text-stone-400">
                  by <span className="font-medium text-stone-800 dark:text-stone-200">{leadPost.authorName}</span>{' '}
                  · {leadPost.authorRole} — <time dateTime={leadPost.publishedIso}>{leadPost.publishedAt}</time>
                </div>

                <p className="text-sm sm:text-base text-stone-700 dark:text-stone-300 leading-relaxed">
                  {leadPost.summary}
                </p>
              </div>

              {/* Quick Spec Strip inside lead panel */}
              <div className="border-t border-b border-stone-200 dark:border-stone-800 py-3.5 grid grid-cols-3 gap-2.5 sm:gap-4">
                {leadPost.specs.slice(0, 3).map((spec) => {
                  const formatted = formatSpecDisplay(spec, unitSystem);
                  return (
                    <div key={spec.id} className="min-w-0">
                      <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                        {spec.label}
                      </div>
                      <div className="font-mono tabular-nums text-sm sm:text-base font-semibold text-[#141414] dark:text-[#F3F3EF] mt-0.5">
                        {formatted.value}{' '}
                        <span className="text-xs font-normal text-stone-500 dark:text-stone-400">
                          {formatted.unit}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSelectPost(leadPost)}
                  className="min-h-[44px] px-5 py-2.5 rounded-md bg-[#141414] text-white dark:bg-[#D4DC7A] dark:text-[#111210] text-sm font-semibold hover:opacity-90 transition-opacity inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Read Full Briefing</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>

          {/* 4-Column Secondary Feature Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
            {secondaryPosts.map((post) => (
              <article key={post.id} className="group flex flex-col space-y-3">
                <button
                  type="button"
                  onClick={() => onSelectPost(post)}
                  aria-label={`Read ${post.title}`}
                  className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E7F26]"
                >
                  <EditorialImage
                    src={post.heroImage}
                    alt={post.heroAlt}
                    title={post.title}
                    category={post.category}
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={600}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                </button>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                    <span className="font-semibold text-[#4B5918] dark:text-[#D4DC7A]">
                      {post.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readMinutes} min read</span>
                  </div>
                  <h3 className="font-serif text-base font-bold leading-snug text-[#141414] dark:text-[#F3F3EF]">
                    <button
                      type="button"
                      onClick={() => onSelectPost(post)}
                      className="text-left hover:underline underline-offset-2 cursor-pointer"
                    >
                      {post.title}
                    </button>
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    by {post.authorName} — <time dateTime={post.publishedIso}>{post.publishedAt}</time>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 3. Highlights & Photo Galleries Showcase */}
      {isUnfiltered && highlightPlates.length > 0 && (
        <section
          aria-labelledby="highlights-heading"
          className="bg-stone-50 dark:bg-[#171815] border border-stone-200 dark:border-stone-800 rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-3">
            <div>
              <h2
                id="highlights-heading"
                className="font-serif text-2xl font-bold text-[#141414] dark:text-[#F3F3EF]"
              >
                Photo Gallery Highlights
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
                Documentary field photography and CAD inspection plates with camera EXIF telemetry.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenGalleries}
              className="text-sm font-semibold text-[#4B5918] dark:text-[#D4DC7A] hover:underline underline-offset-4 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore All Galleries</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {highlightPlates.map(({ post, item }) => (
              <div
                key={item.id}
                className="group bg-white dark:bg-[#1E1F1C] border border-stone-200 dark:border-stone-800 rounded-lg overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-stone-100 dark:bg-stone-900">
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
                    onClick={() => onOpenLightbox(post.gallery, 0, post.title)}
                    aria-label={`Open lightbox for ${item.title}`}
                    className="absolute bottom-2.5 right-2.5 px-2.5 py-1.5 rounded bg-black/75 text-white text-[11px] font-medium inline-flex items-center gap-1 hover:bg-black transition-colors cursor-pointer"
                  >
                    <Camera className="w-3 h-3" />
                    <span>Inspect</span>
                  </button>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <div className="text-[11px] font-mono text-stone-500 dark:text-stone-400">
                      {post.category} · {item.figureNumber}
                    </div>
                    <h3 className="font-serif text-sm font-semibold text-[#141414] dark:text-[#F3F3EF] mt-1 line-clamp-2">
                      <button
                        type="button"
                        onClick={() => onSelectPost(post)}
                        className="text-left hover:underline cursor-pointer"
                      >
                        {item.title}
                      </button>
                    </h3>
                  </div>
                  <p className="text-[11px] font-mono tabular-nums text-stone-500 dark:text-stone-400 truncate">
                    {item.exif.camera} · {item.exif.focalLength} · {item.exif.aperture}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* AdSense Zone 2: Homepage In-Feed Banner (970x90 Desktop / 300x250 Mobile) */}
      {isUnfiltered && <AdSenseSlot placement="home-infeed" />}

      {/* 4. Latest Industry Briefings (3-Col Grid + Load More) */}
      <section aria-labelledby="latest-heading" className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200 dark:border-stone-800 pb-3">
          <div>
            <h2
              id="latest-heading"
              className="font-serif text-2xl font-bold text-[#141414] dark:text-[#F3F3EF] relative pb-2 inline-block after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-14 after:h-0.5 after:bg-[#B6C44E]"
            >
              {isUnfiltered ? 'Latest Articles' : `${selectedCategory} Briefings`}
            </h2>
          </div>
          <p className="text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400">
            Showing {latestItems.length} of {filteredPosts.length} guest reports
          </p>
        </div>

        {latestItems.length === 0 ? (
          <div className="border border-stone-200 dark:border-stone-800 rounded-xl p-12 text-center space-y-4">
            <h3 className="font-serif text-xl font-semibold text-[#141414] dark:text-[#F3F3EF]">
              No matching industry articles
            </h3>
            <p className="text-sm text-stone-600 dark:text-stone-400 max-w-md mx-auto">
              Try broadening your search query or switching back to all industry categories.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="px-4 py-2 rounded-md bg-[#141414] text-white dark:bg-[#D4DC7A] dark:text-[#111210] text-xs font-semibold cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
              {latestItems.map((post) => {
                const headlineSpec = post.specs[0];
                const formattedSpec = headlineSpec
                  ? formatSpecDisplay(headlineSpec, unitSystem)
                  : null;
                return (
                  <article key={post.id} className="cv-card group flex flex-col space-y-3.5">
                    <button
                      type="button"
                      onClick={() => onSelectPost(post)}
                      aria-label={`Open article: ${post.title}`}
                      className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E7F26]"
                    >
                      <EditorialImage
                        src={post.heroImage}
                        alt={post.heroAlt}
                        title={post.title}
                        category={post.category}
                        loading="lazy"
                        decoding="async"
                        width={800}
                        height={600}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </button>

                    <div className="flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                          <span className="font-semibold text-[#4B5918] dark:text-[#D4DC7A]">
                            {post.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{post.readMinutes} min read</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {post.gallery.length} plates
                          </span>
                        </div>

                        <h3 className="font-serif text-xl font-bold leading-snug text-[#141414] dark:text-[#F3F3EF]">
                          <button
                            type="button"
                            onClick={() => onSelectPost(post)}
                            className="text-left hover:underline underline-offset-2 cursor-pointer"
                          >
                            {post.title}
                          </button>
                        </h3>

                        <p className="text-sm text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                          {post.summary}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2 text-xs">
                        <span className="text-stone-500 dark:text-stone-400 truncate">
                          by <strong className="font-medium text-stone-700 dark:text-stone-300">{post.authorName}</strong> — <time dateTime={post.publishedIso}>{post.publishedAt}</time>
                        </span>
                        {formattedSpec && headlineSpec && (
                          <span className="font-mono tabular-nums text-stone-700 dark:text-stone-300 shrink-0">
                            {formattedSpec.value} {formattedSpec.unit}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {hasMore && (
              <div className="flex justify-center pt-4">
                <button
                  type="button"
                  onClick={onLoadMore}
                  className="min-h-[44px] px-6 py-2.5 rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-sm font-semibold text-[#141414] dark:text-[#F3F3EF] hover:border-[#6E7F26] dark:hover:border-[#D4DC7A] transition-colors cursor-pointer"
                >
                  Load More ({remainingCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {!isUnfiltered && filteredPosts.length > 0 && (
        <AdSenseSlot placement="home-infeed" />
      )}
    </div>
  );
}
