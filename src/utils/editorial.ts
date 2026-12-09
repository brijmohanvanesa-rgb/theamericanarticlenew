import type {
  GuestPost,
  GuestPostInput,
  SortOption,
  TechnicalSpec,
  UnitSystem,
} from '../types/editorial';

export const PRIMARY_INDUSTRY_CATEGORIES = [
  'All',
  'Automotive',
  'Energy',
  'Manufacturing',
  'Logistics',
  'Hospitality',
  'Audio Tech',
  'Construction',
  'Finance',
] as const;

export const OTHER_INDUSTRY_CATEGORIES = [
  'Health',
  'Business',
  'Lifestyle',
  'Sports',
  'Education',
  'E-commerce',
  'Law',
  'Blog',
] as const;

export const INDUSTRY_CATEGORIES = [
  ...PRIMARY_INDUSTRY_CATEGORIES,
  ...OTHER_INDUSTRY_CATEGORIES,
] as const;

export function estimateReadingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 210));
}

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72);
}

export function filterAndSortPosts(
  posts: GuestPost[],
  options: { category: string; query: string; sort: SortOption }
): GuestPost[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  const filtered = posts.filter((post) => {
    const matchesCategory =
      options.category === 'All' || post.category === options.category;

    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      post.title,
      post.subtitle,
      post.category,
      post.authorName,
      post.authorOrg,
      post.summary,
      ...post.specs.map((s) => `${s.label} ${s.group} ${s.metricValue}`),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  return [...filtered].sort((a, b) => {
    if (options.sort === 'technical') {
      return b.specs.length - a.specs.length || b.publishedIso.localeCompare(a.publishedIso);
    }
    if (options.sort === 'quick') {
      return a.readMinutes - b.readMinutes || b.publishedIso.localeCompare(a.publishedIso);
    }
    return b.publishedIso.localeCompare(a.publishedIso);
  });
}

export function paginatePosts(
  posts: GuestPost[],
  visibleCount: number
): { items: GuestPost[]; remainingCount: number; hasMore: boolean } {
  const safeCount = Math.max(0, visibleCount);
  const items = posts.slice(0, safeCount);
  const remainingCount = Math.max(0, posts.length - items.length);
  return {
    items,
    remainingCount,
    hasMore: remainingCount > 0,
  };
}

export function formatSpecDisplay(
  spec: TechnicalSpec,
  unitSystem: UnitSystem
): { value: string; unit: string } {
  if (unitSystem === 'imperial') {
    return {
      value: spec.imperialValue || spec.metricValue,
      unit: spec.imperialUnit || spec.metricUnit,
    };
  }
  return {
    value: spec.metricValue,
    unit: spec.metricUnit,
  };
}

export function calculateBenchmarkDelta(
  spec: TechnicalSpec
): { percent: number; label: string; isAdvantage: boolean } | null {
  if (
    spec.numericMetric === undefined ||
    spec.numericBaseline === undefined ||
    spec.numericBaseline === 0
  ) {
    return null;
  }

  const rawRatio =
    ((spec.numericMetric - spec.numericBaseline) / Math.abs(spec.numericBaseline)) * 100;
  const rounded = Math.round(rawRatio * 10) / 10;
  const higherIsBetter = spec.higherIsBetter !== false;
  const isAdvantage = higherIsBetter ? rounded >= 0 : rounded <= 0;
  const sign = rounded > 0 ? '+' : '';

  return {
    percent: rounded,
    label: `${sign}${rounded}% vs baseline`,
    isAdvantage,
  };
}

export function convertMetricToImperial(
  metricValueRaw: string,
  metricUnitRaw: string
): { imperialValue: string; imperialUnit: string } {
  const numeric = Number(metricValueRaw.replace(/,/g, ''));
  const unit = metricUnitRaw.trim();

  if (!Number.isFinite(numeric)) {
    return { imperialValue: metricValueRaw, imperialUnit: unit };
  }

  const formatNum = (val: number) =>
    Math.abs(val) >= 100 ? Math.round(val).toLocaleString('en-US') : (Math.round(val * 10) / 10).toString();

  switch (unit) {
    case 'kW':
      return { imperialValue: formatNum(numeric * 1.34102), imperialUnit: 'hp' };
    case 'Nm':
      return { imperialValue: formatNum(numeric * 0.737562), imperialUnit: 'lb-ft' };
    case 'kg':
      return { imperialValue: formatNum(numeric * 2.20462), imperialUnit: 'lbs' };
    case 'mm':
      return { imperialValue: formatNum(numeric * 0.0393701), imperialUnit: 'in' };
    case 'km/h':
      return { imperialValue: formatNum(numeric * 0.621371), imperialUnit: 'mph' };
    case '°C':
      return { imperialValue: formatNum((numeric * 9) / 5 + 32), imperialUnit: '°F' };
    case 'bar':
      return { imperialValue: formatNum(numeric * 14.5038), imperialUnit: 'psi' };
    case 'm²':
      return { imperialValue: formatNum(numeric * 10.7639), imperialUnit: 'sq ft' };
    default:
      return { imperialValue: metricValueRaw, imperialUnit: unit };
  }
}

export function validateGuestPostInput(
  input: GuestPostInput
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.title || input.title.trim().length < 10) {
    errors.title = 'Please provide an editorial headline of at least 10 characters.';
  }
  if (!input.authorName || input.authorName.trim().length < 2) {
    errors.authorName = 'Author full name is required.';
  }
  if (!input.authorRole || input.authorRole.trim().length < 2) {
    errors.authorRole = 'Author role or engineering discipline is required.';
  }
  if (!input.summary || input.summary.trim().length < 24) {
    errors.summary = 'Executive summary must be at least 24 characters.';
  }
  if (!input.body || input.body.trim().length < 80) {
    errors.body = 'Full industry briefing must be at least 80 characters.';
  }

  const validSpecs = input.specs.filter(
    (s) => s.label.trim().length > 0 && s.metricValue.trim().length > 0
  );
  if (validSpecs.length === 0) {
    errors.specs = 'Include at least one technical performance specification row.';
  }

  return errors;
}

export function validateCommentInput(input: {
  author: string;
  role: string;
  body: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.author || input.author.trim().length < 2) {
    errors.author = 'Please enter your name.';
  }
  if (!input.role || input.role.trim().length < 2) {
    errors.role = 'Please include your industry role or discipline.';
  }
  if (!input.body || input.body.trim().length < 10) {
    errors.body = 'Technical comment must be at least 10 characters.';
  }
  return errors;
}

export function exportSpecsAsCsv(post: GuestPost, unitSystem: UnitSystem): string {
  const header = ['System Group', 'Parameter', 'Value', 'Unit', 'Baseline Reference', 'Note'];
  const rows = post.specs.map((spec) => {
    const formatted = formatSpecDisplay(spec, unitSystem);
    return [
      spec.group,
      spec.label,
      formatted.value,
      formatted.unit,
      spec.baselineLabel ?? '',
      spec.note ?? '',
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',');
  });
  return [header.join(','), ...rows].join('\n');
}
