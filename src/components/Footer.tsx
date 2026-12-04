import type { ActivePage } from './Header';

interface FooterProps {
  onNavigate: (page: ActivePage) => void;
  onOpenSubmit: () => void;
}

export function Footer({ onNavigate, onOpenSubmit }: FooterProps) {
  return (
    <footer className="border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-[#111210] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-stone-500 dark:text-stone-400">
        <div className="text-center lg:text-left lg:whitespace-nowrap">
          Copyright © 2026 <span className="font-serif font-semibold text-[#141414] dark:text-[#F3F3EF]">The American Article</span>. Independent Industry Publication.
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={() => onNavigate('magazine')}
            className="hover:text-[#141414] dark:hover:text-[#F3F3EF] transition-colors cursor-pointer"
          >
            Magazine
          </button>
          <button
            type="button"
            onClick={() => onNavigate('galleries')}
            className="hover:text-[#141414] dark:hover:text-[#F3F3EF] transition-colors cursor-pointer"
          >
            Photo Galleries
          </button>
          <button
            type="button"
            onClick={() => onNavigate('specs')}
            className="hover:text-[#141414] dark:hover:text-[#F3F3EF] transition-colors cursor-pointer"
          >
            Tech Specs
          </button>
          <button
            type="button"
            onClick={() => onNavigate('policy')}
            className="hover:text-[#141414] dark:hover:text-[#F3F3EF] transition-colors cursor-pointer"
          >
            Guidelines
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hover:text-[#141414] dark:hover:text-[#F3F3EF] transition-colors cursor-pointer"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={onOpenSubmit}
            className="font-semibold text-[#4B5918] dark:text-[#D4DC7A] hover:underline cursor-pointer"
          >
            Submit Post
          </button>
        </nav>
      </div>
    </footer>
  );
}
