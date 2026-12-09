import { ArrowLeft, Download, Expand, GitCompare, MessageSquare } from 'lucide-react';
import { Fragment, useState } from 'react';
import type { GalleryItem, GuestPost, UnitSystem } from '../types/editorial';
import {
  calculateBenchmarkDelta,
  exportSpecsAsCsv,
  formatSpecDisplay,
  validateCommentInput,
} from '../utils/editorial';
import { AdSenseSlot } from './AdSenseSlot';
import { EditorialImage } from './EditorialImage';
import { TechnicalPlateVisual } from './TechnicalPlateVisual';

interface ArticleReaderProps {
  post: GuestPost;
  unitSystem: UnitSystem;
  onToggleUnitSystem: () => void;
  onBack: () => void;
  onOpenLightbox: (items: GalleryItem[], index: number, title: string) => void;
  onComparePost: (postId: string) => void;
  onSubmitComment: (
    postId: string,
    payload: { author: string; role: string; body: string }
  ) => Promise<void>;
}

export function ArticleReader({
  post,
  unitSystem,
  onToggleUnitSystem,
  onBack,
  onOpenLightbox,
  onComparePost,
  onSubmitComment,
}: ArticleReaderProps) {
  const [activePlateIndex, setActivePlateIndex] = useState(0);
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentRole, setCommentRole] = useState('');
  const [commentBody, setCommentBody] = useState('');
  const [commentErrors, setCommentErrors] = useState<Record<string, string>>({});
  const [submittingComment, setSubmittingComment] = useState(false);

  const activePlate = post.gallery[activePlateIndex] ?? post.gallery[0];

  const handleDownloadCsv = () => {
    const csv = exportSpecsAsCsv(post, unitSystem);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${post.slug}-specs-${unitSystem}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateCommentInput({
      author: commentAuthor,
      role: commentRole,
      body: commentBody,
    });
    if (Object.keys(errors).length > 0) {
      setCommentErrors(errors);
      return;
    }

    setCommentErrors({});
    setSubmittingComment(true);
    try {
      await onSubmitComment(post.id, {
        author: commentAuthor,
        role: commentRole,
        body: commentBody,
      });
      setCommentAuthor('');
      setCommentRole('');
      setCommentBody('');
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <article className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 dark:border-stone-800 pb-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm text-stone-600 dark:text-stone-400 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-medium hover:text-[#141414] dark:hover:text-[#F3F3EF] transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Magazine</span>
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-[#4B5918] dark:text-[#D4DC7A] shrink-0">
            {post.category}
          </span>
          <span aria-hidden="true" className="hidden sm:inline">/</span>
          <span className="hidden sm:inline truncate text-stone-500 dark:text-stone-400">
            {post.title}
          </span>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onComparePost(post.id)}
            className="min-h-[40px] px-3.5 py-1.5 text-xs font-medium rounded-md border border-stone-300 dark:border-stone-700 hover:border-[#6E7F26] dark:hover:border-[#D4DC7A] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>Compare Benchmark</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="min-h-[40px] px-3.5 py-1.5 text-xs font-medium rounded-md border border-stone-300 dark:border-stone-700 hover:border-[#6E7F26] dark:hover:border-[#D4DC7A] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Article Header */}
      <header className="max-w-3xl mx-auto text-center space-y-4">
        <div className="flex items-center justify-center gap-2 text-xs font-medium text-stone-500 dark:text-stone-400">
          <span className="font-semibold text-[#4B5918] dark:text-[#D4DC7A]">
            {post.category}
          </span>
          <span aria-hidden="true">·</span>
          <time dateTime={post.publishedIso}>{post.publishedAt}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readMinutes} min read</span>
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight text-[#141414] dark:text-[#F3F3EF] [text-wrap:balance]">
          {post.title}
        </h1>

        <p className="text-base sm:text-lg text-stone-600 dark:text-stone-400 leading-relaxed">
          {post.subtitle}
        </p>

        <div className="pt-2 text-xs text-stone-500 dark:text-stone-400">
          Guest Contribution by{' '}
          <strong className="font-semibold text-stone-800 dark:text-stone-200">
            {post.authorName}
          </strong>{' '}
          · {post.authorRole}, {post.authorOrg}
        </div>
      </header>

      {/* Interactive Photo & Blueprint Gallery */}
      {activePlate && (
        <section aria-label="Article photo and technical schematic gallery" className="space-y-4">
          <div className="relative rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900">
            <div className="aspect-[16/9] max-h-[540px] w-full">
              {activePlate.kind === 'photo' ? (
                <EditorialImage
                  src={activePlate.src}
                  alt={activePlate.caption}
                  title={activePlate.title}
                  category={post.category}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  width={1200}
                  height={675}
                  className="w-full h-full object-cover"
                />
              ) : (
                <TechnicalPlateVisual
                  kind={activePlate.schematicId}
                  title={activePlate.title}
                />
              )}
            </div>

            <button
              type="button"
              onClick={() => onOpenLightbox(post.gallery, activePlateIndex, post.title)}
              aria-label="Expand photo gallery in fullscreen lightbox"
              className="absolute top-4 right-4 px-3.5 py-2 rounded-md bg-black/75 text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-black transition-colors cursor-pointer"
            >
              <Expand className="w-3.5 h-3.5" />
              <span>Fullscreen Lightbox</span>
            </button>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
            <div className="space-y-1">
              <p className="text-xs font-serif italic text-stone-700 dark:text-stone-300">
                {activePlate.caption}
              </p>
              <p className="text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400">
                {activePlate.exif.camera} · {activePlate.exif.lens} ·{' '}
                {activePlate.exif.focalLength} · {activePlate.exif.aperture} ·{' '}
                {activePlate.exif.shutter} · ISO {activePlate.exif.iso}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 overflow-x-auto">
              {post.gallery.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePlateIndex(idx)}
                  aria-label={`Show ${item.figureNumber}: ${item.title}`}
                  className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                    idx === activePlateIndex
                      ? 'bg-[#141414] text-white border-[#141414] dark:bg-[#D4DC7A] dark:text-[#111210] dark:border-[#D4DC7A] font-semibold'
                      : 'border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-stone-500'
                  }`}
                >
                  {item.figureNumber} · {item.kind === 'photo' ? 'Photo' : 'Schematic'}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Editorial Body + Technical Specifications Asymmetric Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Main Narrative Column */}
        <div className="lg:col-span-7 space-y-6">
          {post.paragraphs.map((paragraph, idx) => {
            const insertAfterIdx = post.paragraphs.length >= 2 ? 1 : 0;
            return (
              <Fragment key={idx}>
                <p
                  className={`text-base leading-[1.8] text-stone-800 dark:text-stone-200 ${
                    idx === 0 ? 'editorial-dropcap' : ''
                  }`}
                >
                  {paragraph}
                </p>
                {idx === insertAfterIdx && (
                  <div className="py-4 border-t border-b border-stone-200 dark:border-stone-800">
                    <AdSenseSlot placement="blog-in-article" className="my-0" />
                  </div>
                )}
              </Fragment>
            );
          })}

          <blockquote className="my-8 py-6 border-t border-b border-stone-200 dark:border-stone-800 font-serif italic text-xl sm:text-2xl leading-relaxed text-[#141414] dark:text-[#F3F3EF]">
            “{post.pullQuote}”
          </blockquote>
        </div>

        {/* Technical Performance Specifications + Sidebar Ad Column */}
        <div className="lg:col-span-5 space-y-6">
          <aside
            aria-labelledby="specs-sheet-heading"
            className="bg-stone-50 dark:bg-[#171815] border border-stone-200 dark:border-stone-800 rounded-xl p-6 space-y-5"
          >
          <div className="flex items-center justify-between gap-3 border-b border-stone-200 dark:border-stone-800 pb-3">
            <div>
              <h2
                id="specs-sheet-heading"
                className="font-serif text-xl font-bold text-[#141414] dark:text-[#F3F3EF]"
              >
                Technical Performance Specs
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Measured telemetry &amp; baseline comparison
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleUnitSystem}
              className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] hover:border-[#6E7F26] cursor-pointer whitespace-nowrap"
            >
              {unitSystem === 'metric' ? 'SI Metric' : 'Imperial'}
            </button>
          </div>

          <dl className="divide-y divide-stone-200 dark:divide-stone-800">
            {post.specs.map((spec) => {
              const formatted = formatSpecDisplay(spec, unitSystem);
              const delta = calculateBenchmarkDelta(spec);

              return (
                <div key={spec.id} className="py-3.5 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-sm font-medium text-stone-700 dark:text-stone-300">
                      <span className="block text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
                        {spec.group}
                      </span>
                      {spec.label}
                    </dt>
                    <dd className="font-mono tabular-nums text-base font-bold text-[#141414] dark:text-[#F3F3EF] shrink-0">
                      {formatted.value}{' '}
                      <span className="text-xs font-normal text-stone-500 dark:text-stone-400">
                        {formatted.unit}
                      </span>
                    </dd>
                  </div>

                  {delta && (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-stone-500 dark:text-stone-400 truncate">
                        {spec.baselineLabel}
                      </span>
                      <span
                        className={`font-mono tabular-nums font-medium shrink-0 ${
                          delta.isAdvantage
                            ? 'text-[#4B5918] dark:text-[#D4DC7A]'
                            : 'text-stone-600 dark:text-stone-400'
                        }`}
                      >
                        {delta.label}
                      </span>
                    </div>
                  )}

                  {spec.note && (
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      {spec.note}
                    </p>
                  )}
                </div>
              );
            })}
          </dl>
          </aside>

          <AdSenseSlot placement="blog-sidebar" />
        </div>
      </div>

      {/* End-of-Article Responsive AdSense Unit */}
      <AdSenseSlot placement="blog-bottom" />

      {/* Enthusiast Engineering Discussion */}
      <section
        aria-labelledby="discussion-heading"
        className="border-t border-stone-200 dark:border-stone-800 pt-10 max-w-3xl space-y-6"
      >
        <div className="flex items-center gap-2.5">
          <MessageSquare className="w-5 h-5 text-[#4B5918] dark:text-[#D4DC7A]" />
          <h2
            id="discussion-heading"
            className="font-serif text-2xl font-bold text-[#141414] dark:text-[#F3F3EF]"
          >
            Technical Discussion ({post.comments.length})
          </h2>
        </div>

        {post.comments.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-stone-400">
            No field notes yet. Share your engineering observations or benchmark questions below.
          </p>
        ) : (
          <div className="space-y-4">
            {post.comments.map((comment) => (
              <div
                key={comment.id}
                className="p-4 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-[#171815] space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#141414] dark:text-[#F3F3EF]">
                    {comment.author}{' '}
                    <span className="font-normal text-stone-500 dark:text-stone-400">
                      · {comment.role}
                    </span>
                  </span>
                  <span className="text-stone-500 dark:text-stone-400">
                    {comment.createdAt}
                  </span>
                </div>
                <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                  {comment.body}
                </p>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleCommentSubmit} className="space-y-4 pt-2" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="comment-author"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Your Name
              </label>
              <input
                id="comment-author"
                type="text"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                placeholder="e.g. Priya Nair"
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
              />
              {commentErrors.author && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  {commentErrors.author}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="comment-role"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Role or Discipline
              </label>
              <input
                id="comment-role"
                type="text"
                value={commentRole}
                onChange={(e) => setCommentRole(e.target.value)}
                placeholder="e.g. Thermal Systems Engineer"
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
              />
              {commentErrors.role && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  {commentErrors.role}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="comment-body"
              className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
            >
              Technical Note or Question
            </label>
            <textarea
              id="comment-body"
              rows={3}
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder="Ask about test conditions, tolerances, or share field telemetry..."
              className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
            />
            {commentErrors.body && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                {commentErrors.body}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submittingComment}
            className="px-4 py-2 rounded-md bg-[#141414] text-white dark:bg-[#D4DC7A] dark:text-[#111210] text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
          >
            {submittingComment ? 'Posting Note...' : 'Post Technical Comment'}
          </button>
        </form>
      </section>
    </article>
  );
}
