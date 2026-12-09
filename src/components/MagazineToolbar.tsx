import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Moon, Search, Sun, X } from 'lucide-react';
import {
  OTHER_INDUSTRY_CATEGORIES,
  PRIMARY_INDUSTRY_CATEGORIES,
} from '../utils/editorial';
import type { SortOption, UnitSystem } from '../types/editorial';

interface MagazineToolbarProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  unitSystem: UnitSystem;
  onToggleUnitSystem: () => void;
  isDark: boolean;
  onToggleDark: () => void;
}

export function MagazineToolbar({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  unitSystem,
  onToggleUnitSystem,
  isDark,
  onToggleDark,
}: MagazineToolbarProps) {
  const [isOthersOpen, setIsOthersOpen] = useState(false);
  const othersContainerRef = useRef<HTMLDivElement>(null);

  const isOtherActive = (OTHER_INDUSTRY_CATEGORIES as readonly string[]).includes(
    selectedCategory
  );

  useEffect(() => {
    if (!isOthersOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        othersContainerRef.current &&
        !othersContainerRef.current.contains(event.target as Node)
      ) {
        setIsOthersOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOthersOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOthersOpen]);

  return (
    <section
      aria-label="Industry filters and reading preferences"
      className="border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-[#161714]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 xl:gap-2">
        <div className="min-w-0 flex-1 flex items-center gap-1">
          <div
            className="min-w-0 flex items-center gap-0 overflow-x-auto pb-1 xl:pb-0"
            role="tablist"
            aria-label="Filter articles by industry"
          >
            {PRIMARY_INDUSTRY_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onSelectCategory(category);
                    setIsOthersOpen(false);
                  }}
                  className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E7F26] ${
                    active
                      ? 'bg-[#141414] text-white dark:bg-[#D4DC7A] dark:text-[#111210]'
                      : 'text-stone-600 dark:text-stone-400 hover:text-[#141414] dark:hover:text-[#F3F3EF] hover:bg-stone-200/60 dark:hover:bg-stone-800'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div ref={othersContainerRef} className="relative shrink-0 pb-1 xl:pb-0">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={isOthersOpen}
              aria-label={
                isOtherActive
                  ? `Others categories (${selectedCategory} selected)`
                  : 'Others categories'
              }
              onClick={() => setIsOthersOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E7F26] ${
                isOtherActive
                  ? 'bg-[#141414] text-white dark:bg-[#D4DC7A] dark:text-[#111210]'
                  : 'text-stone-600 dark:text-stone-400 hover:text-[#141414] dark:hover:text-[#F3F3EF] hover:bg-stone-200/60 dark:hover:bg-stone-800'
              }`}
            >
              <span>{isOtherActive ? `Others: ${selectedCategory}` : 'Others'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  isOthersOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {isOthersOpen && (
              <div
                role="menu"
                aria-label="More editorial categories"
                className="absolute right-0 sm:left-0 sm:right-auto top-full mt-1.5 z-50 w-48 py-1.5 bg-white dark:bg-[#1E1F1C] border border-stone-200 dark:border-stone-700 rounded-lg shadow-lg"
              >
                {OTHER_INDUSTRY_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        onSelectCategory(category);
                        setIsOthersOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                        active
                          ? 'bg-stone-100 dark:bg-stone-800 text-[#141414] dark:text-[#D4DC7A]'
                          : 'text-stone-700 dark:text-stone-300 hover:bg-stone-100/80 dark:hover:bg-stone-800/70'
                      }`}
                    >
                      <span>{category}</span>
                      {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          <div className="relative w-full sm:w-40">
            <Search
              className="w-4 h-4 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="magazine-search" className="sr-only">
              Search articles and technical specifications
            </label>
            <input
              id="magazine-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search articles..."
              className="w-full pl-8 pr-6 py-1.5 text-xs bg-white dark:bg-[#1E1F1C] border border-stone-200 dark:border-stone-700 rounded-md text-[#141414] dark:text-[#F3F3EF] placeholder:text-stone-400 focus:outline-none focus:border-[#6E7F26] dark:focus:border-[#D4DC7A]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
            <label htmlFor="sort-articles" className="sr-only">
              Sort articles
            </label>
            <select
              id="sort-articles"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="flex-1 sm:flex-initial px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-[#1E1F1C] border border-stone-200 dark:border-stone-700 rounded-md text-stone-700 dark:text-stone-200 focus:outline-none focus:border-[#6E7F26] cursor-pointer"
            >
              <option value="latest">Latest Briefings</option>
              <option value="technical">Most Technical Specs</option>
              <option value="quick">Quickest Read</option>
            </select>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleUnitSystem}
                aria-label={`Switch specification units (currently ${unitSystem === 'metric' ? 'SI Metric' : 'Imperial'})`}
                className="px-2.5 py-1.5 text-xs font-mono font-medium bg-white dark:bg-[#1E1F1C] border border-stone-200 dark:border-stone-700 rounded-md text-stone-700 dark:text-stone-200 hover:border-stone-400 dark:hover:border-stone-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Units: {unitSystem === 'metric' ? 'SI' : 'IMP'}
              </button>

              <button
                type="button"
                onClick={onToggleDark}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="p-1.5 bg-white dark:bg-[#1E1F1C] border border-stone-200 dark:border-stone-700 rounded-md text-stone-700 dark:text-stone-200 hover:border-stone-400 dark:hover:border-stone-500 transition-colors cursor-pointer"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
