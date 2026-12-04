import { useState } from 'react';

interface EditorialImageProps {
  src?: string;
  alt: string;
  title?: string;
  category?: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'sync' | 'async' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  width?: number;
  height?: number;
}

export function EditorialImage({
  src,
  alt,
  title,
  category,
  className = '',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority = 'auto',
  width,
  height,
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col justify-between bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="text-xs font-mono uppercase tracking-widest text-stone-500 dark:text-stone-400">
          {category || 'Editorial Plate'}
        </div>
        <div className="font-serif text-lg font-semibold text-stone-800 dark:text-stone-200 leading-snug line-clamp-3">
          {title || alt}
        </div>
        <div className="h-px w-12 bg-[#9AA53A] dark:bg-[#D4DC7A]" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
