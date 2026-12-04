import { Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { EDITORIAL_GALLERY_ASSETS } from '../data/seedPosts';
import type { GuestPostInput, GuestPostSpecDraft, IndustryCategory } from '../types/editorial';
import { INDUSTRY_CATEGORIES, validateGuestPostInput } from '../utils/editorial';

interface GuestPostModalProps {
  onClose: () => void;
  onPublish: (input: GuestPostInput) => Promise<void>;
}

const EMPTY_SPEC_ROW = (): GuestPostSpecDraft => ({
  group: 'Performance',
  label: '',
  metricValue: '',
  metricUnit: '',
  baselineLabel: '',
  numericMetric: '',
  numericBaseline: '',
  higherIsBetter: true,
  note: '',
});

export function GuestPostModal({ onClose, onPublish }: GuestPostModalProps) {
  const selectableCategories = INDUSTRY_CATEGORIES.filter(
    (c): c is Exclude<IndustryCategory, 'All'> => c !== 'All'
  );

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<Exclude<IndustryCategory, 'All'>>('Automotive');
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState('');
  const [authorOrg, setAuthorOrg] = useState('');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [pullQuote, setPullQuote] = useState('');
  const [heroImage, setHeroImage] = useState<string>(EDITORIAL_GALLERY_ASSETS[0].src);
  const [cameraLabel, setCameraLabel] = useState('Leica SL3 · 35mm APO');
  const [galleryCaption, setGalleryCaption] = useState('');
  const [specs, setSpecs] = useState<GuestPostSpecDraft[]>([EMPTY_SPEC_ROW()]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const updateSpecRow = (
    index: number,
    patch: Partial<GuestPostSpecDraft>
  ) => {
    setSpecs((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: GuestPostInput = {
      title,
      subtitle,
      category,
      authorName,
      authorRole,
      authorOrg,
      summary,
      body,
      pullQuote,
      heroImage,
      cameraLabel,
      galleryCaption,
      specs,
    };

    const validationErrors = validateGuestPostInput(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitError('Please fix the highlighted fields before publishing.');
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);
    try {
      await onPublish(payload);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to publish guest post right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-guest-post-title"
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white dark:bg-[#171815] border border-stone-200 dark:border-stone-800 rounded-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-stone-200 dark:border-stone-800">
          <div>
            <h2
              id="submit-guest-post-title"
              className="font-serif text-xl sm:text-2xl font-bold text-[#141414] dark:text-[#F3F3EF]"
            >
              Submit Industry Guest Post
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Publish professional briefings with verified gallery plates and technical specifications.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close submission form"
            className="p-2 rounded-md text-stone-500 hover:text-[#141414] dark:hover:text-[#F3F3EF] hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} noValidate className="flex-1 overflow-y-auto p-6 space-y-6">
          {submitError && (
            <div
              role="alert"
              className="p-3 rounded-md bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs font-medium text-red-700 dark:text-red-300"
            >
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="gp-title"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Editorial Headline *
              </label>
              <input
                id="gp-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Silicon-Carbide Traction Inverters in Commercial Fleets"
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
              />
              {errors.title && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.title}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="gp-category"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Industry Category *
              </label>
              <select
                id="gp-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Exclude<IndustryCategory, 'All'>)
                }
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
              >
                {selectableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="gp-subtitle"
              className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
            >
              Technical Deck / Subtitle
            </label>
            <input
              id="gp-subtitle"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Benchmarked thermal efficiency and duty-cycle telemetry"
              className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="gp-author"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Contributor Name *
              </label>
              <input
                id="gp-author"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Dr. Henrik Solberg"
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
              />
              {errors.authorName && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.authorName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="gp-role"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Title / Discipline *
              </label>
              <input
                id="gp-role"
                type="text"
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                placeholder="Lead Structural Engineer"
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
              />
              {errors.authorRole && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.authorRole}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="gp-org"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Organization
              </label>
              <input
                id="gp-org"
                type="text"
                value={authorOrg}
                onChange={(e) => setAuthorOrg(e.target.value)}
                placeholder="Oslo Timber Lab"
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="gp-summary"
              className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
            >
              Executive Summary *
            </label>
            <textarea
              id="gp-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Concise 1–2 sentence finding summarizing key performance gains..."
              className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
            />
            {errors.summary && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.summary}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="gp-body"
              className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
            >
              Full Industry Analysis (separate paragraphs with blank line) *
            </label>
            <textarea
              id="gp-body"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Detail test methodology, industry context, operational ROI, and measured outcomes..."
              className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
            />
            {errors.body && (
              <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.body}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="gp-photo"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Editorial Gallery Plate
              </label>
              <select
                id="gp-photo"
                value={heroImage}
                onChange={(e) => setHeroImage(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
              >
                {EDITORIAL_GALLERY_ASSETS.map((asset) => (
                  <option key={asset.src} value={asset.src}>
                    {asset.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="gp-exif"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Camera / Instrumentation Credit
              </label>
              <input
                id="gp-exif"
                type="text"
                value={cameraLabel}
                onChange={(e) => setCameraLabel(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="gp-caption"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Figure Caption
              </label>
              <input
                id="gp-caption"
                type="text"
                value={galleryCaption}
                onChange={(e) => setGalleryCaption(e.target.value)}
                placeholder="Fig. 1.1 — Bench test assembly under load"
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
              />
            </div>
            <div>
              <label
                htmlFor="gp-quote"
                className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1"
              >
                Editorial Pull Quote
              </label>
              <input
                id="gp-quote"
                type="text"
                value={pullQuote}
                onChange={(e) => setPullQuote(e.target.value)}
                placeholder="Key takeaway sentence..."
                className="w-full px-3 py-2 text-sm rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1E1F1C] text-[#141414] dark:text-[#F3F3EF]"
              />
            </div>
          </div>

          {/* Technical Performance Specifications Builder */}
          <div className="space-y-3 border-t border-stone-200 dark:border-stone-800 pt-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[#141414] dark:text-[#F3F3EF]">
                  Technical Performance Specifications *
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  SI Metric inputs automatically generate Imperial conversions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSpecs((prev) => [...prev, EMPTY_SPEC_ROW()])}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-stone-300 dark:border-stone-700 hover:border-[#6E7F26] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Spec Row</span>
              </button>
            </div>

            {errors.specs && (
              <p className="text-xs text-red-600 dark:text-red-400">{errors.specs}</p>
            )}

            <div className="space-y-3">
              {specs.map((row, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-[#1E1F1C] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  <div className="sm:col-span-3">
                    <label
                      htmlFor={`spec-group-${idx}`}
                      className="block text-[11px] font-medium text-stone-600 dark:text-stone-400 mb-1"
                    >
                      System Group
                    </label>
                    <input
                      id={`spec-group-${idx}`}
                      type="text"
                      value={row.group}
                      onChange={(e) => updateSpecRow(idx, { group: e.target.value })}
                      placeholder="Powertrain"
                      className="w-full px-2.5 py-1.5 text-xs rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171815]"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label
                      htmlFor={`spec-label-${idx}`}
                      className="block text-[11px] font-medium text-stone-600 dark:text-stone-400 mb-1"
                    >
                      Parameter Label *
                    </label>
                    <input
                      id={`spec-label-${idx}`}
                      type="text"
                      value={row.label}
                      onChange={(e) => updateSpecRow(idx, { label: e.target.value })}
                      placeholder="Peak Efficiency"
                      className="w-full px-2.5 py-1.5 text-xs rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171815]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`spec-val-${idx}`}
                      className="block text-[11px] font-medium text-stone-600 dark:text-stone-400 mb-1"
                    >
                      Value *
                    </label>
                    <input
                      id={`spec-val-${idx}`}
                      type="text"
                      value={row.metricValue}
                      onChange={(e) =>
                        updateSpecRow(idx, {
                          metricValue: e.target.value,
                          numericMetric: e.target.value,
                        })
                      }
                      placeholder="420"
                      className="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171815]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`spec-unit-${idx}`}
                      className="block text-[11px] font-medium text-stone-600 dark:text-stone-400 mb-1"
                    >
                      SI Unit
                    </label>
                    <input
                      id={`spec-unit-${idx}`}
                      type="text"
                      value={row.metricUnit}
                      onChange={(e) => updateSpecRow(idx, { metricUnit: e.target.value })}
                      placeholder="kW"
                      className="w-full px-2.5 py-1.5 text-xs font-mono rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#171815]"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    {specs.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSpecs((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label={`Remove specification row ${idx + 1}`}
                        className="p-1.5 text-stone-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-stone-200 dark:border-stone-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-md border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-sm font-semibold rounded-md bg-[#DDE48E] text-[#141414] hover:bg-[#D1D975] dark:bg-[#D4DC7A] dark:text-[#111210] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Publishing...' : 'Publish Guest Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
