import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import type { GuestPost, UnitSystem } from '../types/editorial';
import { calculateBenchmarkDelta, formatSpecDisplay } from '../utils/editorial';

interface SpecComparatorViewProps {
  posts: GuestPost[];
  initialPrimaryId?: string | null;
  unitSystem: UnitSystem;
  onToggleUnitSystem: () => void;
  onSelectPost: (post: GuestPost) => void;
}

export function SpecComparatorView({
  posts,
  initialPrimaryId,
  unitSystem,
  onToggleUnitSystem,
  onSelectPost,
}: SpecComparatorViewProps) {
  const [primaryId, setPrimaryId] = useState<string>(
    initialPrimaryId && posts.some((p) => p.id === initialPrimaryId)
      ? initialPrimaryId
      : posts[0]?.id ?? ''
  );
  const [secondaryId, setSecondaryId] = useState<string>(
    posts[1]?.id ?? posts[0]?.id ?? ''
  );

  const primaryPost = posts.find((p) => p.id === primaryId) ?? posts[0];
  const secondaryPost = posts.find((p) => p.id === secondaryId) ?? posts[1] ?? posts[0];

  if (!primaryPost) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-widest text-[#4B5918] dark:text-[#D4DC7A]">
            Engineering Benchmark Desk
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#141414] dark:text-[#F3F3EF] [text-wrap:balance]">
            Technical Performance Specifications
          </h1>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400">
            Compare verified operating metrics, tolerances, and baseline gains side-by-side across published guest reports.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleUnitSystem}
          className="px-4 py-2 text-xs font-mono font-semibold rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] hover:border-[#6E7F26] shrink-0 cursor-pointer"
        >
          Display Units: {unitSystem === 'metric' ? 'SI Metric' : 'Imperial'}
        </button>
      </div>

      {/* Side-by-Side System Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {[
          {
            slotLabel: 'System A',
            selectedId: primaryPost.id,
            onChange: setPrimaryId,
            post: primaryPost,
          },
          {
            slotLabel: 'System B',
            selectedId: secondaryPost?.id ?? '',
            onChange: setSecondaryId,
            post: secondaryPost ?? primaryPost,
          },
        ].map((slot) => (
          <div
            key={slot.slotLabel}
            className="border border-stone-200 dark:border-stone-800 rounded-xl bg-stone-50/70 dark:bg-[#171815] p-4 sm:p-6 space-y-5"
          >
            <div className="space-y-2">
              <label
                htmlFor={`select-${slot.slotLabel}`}
                className="block text-xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400"
              >
                {slot.slotLabel}
              </label>
              <select
                id={`select-${slot.slotLabel}`}
                value={slot.selectedId}
                onChange={(e) => slot.onChange(e.target.value)}
                className="w-full px-3 py-2 text-sm font-medium rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
              >
                {posts.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.category}] {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-3">
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {slot.post.authorName} · {slot.post.authorOrg}
              </div>
              <button
                type="button"
                onClick={() => onSelectPost(slot.post)}
                className="text-xs font-semibold text-[#4B5918] dark:text-[#D4DC7A] hover:underline inline-flex items-center gap-1 shrink-0 min-h-[36px] cursor-pointer"
              >
                <span>Read Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 dark:border-stone-800 text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    <th className="py-2 pr-2 sm:pr-3 font-medium">Parameter</th>
                    <th className="py-2 px-2 sm:px-3 font-medium text-right">Measured</th>
                    <th className="py-2 pl-2 sm:pl-3 font-medium text-right">Baseline Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-stone-800 text-xs sm:text-sm">
                  {slot.post.specs.map((spec) => {
                    const formatted = formatSpecDisplay(spec, unitSystem);
                    const delta = calculateBenchmarkDelta(spec);
                    return (
                      <tr key={spec.id}>
                        <td className="py-3 pr-2 sm:pr-3">
                          <div className="font-medium text-[#141414] dark:text-[#F3F3EF]">
                            {spec.label}
                          </div>
                          <div className="text-[11px] sm:text-xs text-stone-500 dark:text-stone-400">
                            {spec.group}
                          </div>
                        </td>
                        <td className="py-3 px-2 sm:px-3 text-right font-mono tabular-nums font-semibold text-[#141414] dark:text-[#F3F3EF] whitespace-nowrap">
                          {formatted.value} {formatted.unit}
                        </td>
                        <td className="py-3 pl-2 sm:pl-3 text-right font-mono tabular-nums text-[11px] sm:text-xs sm:whitespace-nowrap">
                          {delta ? (
                            <span
                              className={
                                delta.isAdvantage
                                  ? 'text-[#4B5918] dark:text-[#D4DC7A] font-semibold'
                                  : 'text-stone-500 dark:text-stone-400'
                              }
                            >
                              {delta.label}
                            </span>
                          ) : (
                            <span className="text-stone-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
