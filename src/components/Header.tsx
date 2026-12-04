import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export type ActivePage = 'magazine' | 'galleries' | 'specs' | 'policy' | 'contact';

interface HeaderProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onOpenSubmit: () => void;
}

const NAV_ITEMS: { id: ActivePage; label: string }[] = [
  { id: 'magazine', label: 'Magazine' },
  { id: 'galleries', label: 'Galleries' },
  { id: 'specs', label: 'Tech Specs' },
  { id: 'policy', label: 'Guidelines' },
  { id: 'contact', label: 'Contact' },
];

export function Header({ activePage, onNavigate, onOpenSubmit }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (page: ActivePage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#111210]/95 backdrop-blur-sm border-b border-stone-200 dark:border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#magazine"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('magazine');
          }}
          className="font-serif text-lg sm:text-xl lg:text-2xl font-bold tracking-tight text-[#141414] dark:text-[#F3F3EF] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6E7F26]"
        >
          The American Article
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6E7F26] ${
                  isActive
                    ? 'text-[#141414] dark:text-[#F3F3EF] border-[#B6C44E] dark:border-[#D4DC7A]'
                    : 'text-stone-600 dark:text-stone-400 border-transparent hover:text-[#141414] dark:hover:text-[#F3F3EF] hover:border-stone-300 dark:hover:border-stone-700'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSubmit}
            className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-md bg-[#DDE48E] text-[#141414] hover:bg-[#D1D975] dark:bg-[#D4DC7A] dark:text-[#111210] dark:hover:bg-[#C6CF67] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E7F26]"
          >
            Submit Post
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded-md text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-[#111210] px-4 py-3 flex flex-wrap gap-x-6 gap-y-2"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`py-2 text-sm font-medium whitespace-nowrap ${
                  isActive
                    ? 'text-[#141414] dark:text-[#F3F3EF] underline underline-offset-4 decoration-[#B6C44E]'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}
