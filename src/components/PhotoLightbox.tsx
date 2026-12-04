import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { GalleryItem } from '../types/editorial';
import { EditorialImage } from './EditorialImage';
import { TechnicalPlateVisual } from './TechnicalPlateVisual';

interface PhotoLightboxProps {
  items: GalleryItem[];
  initialIndex: number;
  articleTitle: string;
  onClose: () => void;
}

export function PhotoLightbox({
  items,
  initialIndex,
  articleTitle,
  onClose,
}: PhotoLightboxProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);

  const current = items[activeIndex] ?? items[0];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % items.length);
        setZoomed(false);
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
        setZoomed(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [items.length, onClose]);

  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo gallery lightbox for ${articleTitle}`}
      className="fixed inset-0 z-50 bg-[#0C0D0B] text-[#F3F3EF] flex flex-col"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-4 sm:px-8 py-4 border-b border-white/10">
        <div className="min-w-0">
          <p className="text-xs font-mono uppercase tracking-widest text-[#D4DC7A]">
            {current.figureNumber} · {activeIndex + 1} / {items.length}
          </p>
          <h2 className="font-serif text-base sm:text-lg font-semibold truncate">
            {current.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {current.kind === 'photo' && (
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? 'Reset zoom' : 'Zoom in photo'}
              className="px-3 py-2 text-xs font-medium rounded-md border border-white/15 hover:bg-white/10 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              <span>{zoomed ? 'Fit Frame' : 'Inspect 1.35x'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo lightbox"
            className="p-2 rounded-md border border-white/15 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Viewport */}
      <div className="relative flex-1 flex items-center justify-center p-4 sm:p-8 overflow-hidden">
        {items.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
              setZoomed(false);
            }}
            aria-label="Previous gallery frame"
            className="absolute left-3 sm:left-6 z-10 p-3 rounded-full bg-black/60 border border-white/15 hover:bg-black/80 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="w-full max-w-5xl h-full max-h-[65vh] flex items-center justify-center overflow-auto">
          {current.kind === 'photo' ? (
            <EditorialImage
              src={current.src}
              alt={current.caption}
              title={current.title}
              className={`max-h-[62vh] w-auto object-contain rounded-lg transition-transform duration-200 ${
                zoomed ? 'scale-135 cursor-zoom-out' : 'scale-100'
              }`}
            />
          ) : (
            <div className="w-full max-w-3xl h-[420px] rounded-lg overflow-hidden">
              <TechnicalPlateVisual kind={current.schematicId} title={current.title} />
            </div>
          )}
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setActiveIndex((prev) => (prev + 1) % items.length);
              setZoomed(false);
            }}
            aria-label="Next gallery frame"
            className="absolute right-3 sm:right-6 z-10 p-3 rounded-full bg-black/60 border border-white/15 hover:bg-black/80 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Caption & EXIF Strip + Thumbnails */}
      <div className="border-t border-white/10 bg-black/40 px-4 sm:px-8 py-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-stone-200">{current.caption}</p>
            <p className="text-xs font-mono tabular-nums text-stone-400">
              {current.exif.camera} · {current.exif.lens} · {current.exif.focalLength} ·{' '}
              {current.exif.aperture} · {current.exif.shutter} · ISO {current.exif.iso}
            </p>
          </div>

          {items.length > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              {items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setZoomed(false);
                  }}
                  aria-label={`View ${item.figureNumber}: ${item.title}`}
                  className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                    idx === activeIndex
                      ? 'bg-[#D4DC7A] text-[#111210] border-[#D4DC7A] font-semibold'
                      : 'border-white/20 text-stone-300 hover:border-white/50'
                  }`}
                >
                  {item.figureNumber}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
