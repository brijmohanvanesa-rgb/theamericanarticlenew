export type AdPlacementId =
  | 'home-top'
  | 'home-infeed'
  | 'blog-in-article'
  | 'blog-sidebar'
  | 'blog-bottom';

export interface AdSlotSpec {
  id: AdPlacementId;
  title: string;
  adFormat: 'horizontal' | 'fluid' | 'rectangle' | 'auto';
  desktopSize: string;
  mobileSize: string;
  minHeightPx: number;
  maxWidthPx: number;
  maxWidthClass: string;
  minHeightClass: string;
  envSlotKey: string;
  wpOptionKey: string;
  guidelineNote: string;
}

export const ADSENSE_SLOTS: Record<AdPlacementId, AdSlotSpec> = {
  'home-top': {
    id: 'home-top',
    title: 'Homepage Leaderboard',
    adFormat: 'horizontal',
    desktopSize: '728 × 90 px',
    mobileSize: '320 × 100 px',
    minHeightPx: 90,
    maxWidthPx: 728,
    maxWidthClass: 'max-w-[728px]',
    minHeightClass: 'min-h-[100px] sm:min-h-[90px]',
    envSlotKey: 'VITE_ADSENSE_SLOT_HOME_TOP',
    wpOptionKey: 'vallo_adsense_slot_home_top',
    guidelineNote: 'Fixed 90px desktop / 100px mobile min-height reserves space to prevent CLS.',
  },
  'home-infeed': {
    id: 'home-infeed',
    title: 'Homepage In-Feed Banner',
    adFormat: 'horizontal',
    desktopSize: '970 × 90 px',
    mobileSize: '300 × 250 px',
    minHeightPx: 100,
    maxWidthPx: 970,
    maxWidthClass: 'max-w-[970px]',
    minHeightClass: 'min-h-[250px] sm:min-h-[100px]',
    envSlotKey: 'VITE_ADSENSE_SLOT_HOME_INFEED',
    wpOptionKey: 'vallo_adsense_slot_home_infeed',
    guidelineNote: 'Placed between editorial sections with clear visual boundary per Better Ads rules.',
  },
  'blog-in-article': {
    id: 'blog-in-article',
    title: 'In-Article Fluid Unit',
    adFormat: 'fluid',
    desktopSize: 'Fluid · min 250 px',
    mobileSize: '300 × 250 px',
    minHeightPx: 250,
    maxWidthPx: 728,
    maxWidthClass: 'max-w-[728px]',
    minHeightClass: 'min-h-[250px]',
    envSlotKey: 'VITE_ADSENSE_SLOT_BLOG_IN_ARTICLE',
    wpOptionKey: 'vallo_adsense_slot_blog_in_article',
    guidelineNote: 'Injected after paragraph 2 with clear editorial separation.',
  },
  'blog-sidebar': {
    id: 'blog-sidebar',
    title: 'Blog Spec Column Rectangle',
    adFormat: 'rectangle',
    desktopSize: '300 × 250 px',
    mobileSize: '300 × 250 px',
    minHeightPx: 250,
    maxWidthPx: 336,
    maxWidthClass: 'max-w-[336px]',
    minHeightClass: 'min-h-[250px]',
    envSlotKey: 'VITE_ADSENSE_SLOT_BLOG_SIDEBAR',
    wpOptionKey: 'vallo_adsense_slot_blog_sidebar',
    guidelineNote: 'IAB Medium Rectangle positioned beneath Technical Performance Specs.',
  },
  'blog-bottom': {
    id: 'blog-bottom',
    title: 'End-of-Article Responsive Unit',
    adFormat: 'auto',
    desktopSize: '728 × 90 px / Auto',
    mobileSize: '300 × 250 px',
    minHeightPx: 120,
    maxWidthPx: 970,
    maxWidthClass: 'max-w-[970px]',
    minHeightClass: 'min-h-[250px] sm:min-h-[120px]',
    envSlotKey: 'VITE_ADSENSE_SLOT_BLOG_BOTTOM',
    wpOptionKey: 'vallo_adsense_slot_blog_bottom',
    guidelineNote: 'Positioned between article pull-quote and reader comments.',
  },
};

export function getAdSlotSpec(placement: AdPlacementId): AdSlotSpec {
  return ADSENSE_SLOTS[placement];
}

export function hasValidAdSensePublisher(publisherIdRaw?: string): boolean {
  return /^ca-pub-\d{10,20}$/.test((publisherIdRaw || '').trim());
}

export function isAdSenseSlotActive(options: {
  clientId?: string;
  slotId?: string;
  approvedFlag?: string;
}): boolean {
  const flag = (options.approvedFlag || '').trim().toLowerCase();
  if (flag === 'false' || flag === '0' || flag === 'off') {
    return false;
  }
  return (
    hasValidAdSensePublisher(options.clientId) &&
    /^\d{6,15}$/.test((options.slotId || '').trim())
  );
}

export function buildAdsTxtContent(publisherIdRaw?: string): string {
  const cleaned = (publisherIdRaw || '').trim().replace(/^ca-/, '');
  if (!/^pub-\d{10,20}$/.test(cleaned)) {
    return [
      '# Google AdSense ads.txt',
      '# Set ADSENSE_PUBLISHER_ID=ca-pub-xxxxxxxxxxxxxxxx in environment variables to enable live authorization.',
      '',
    ].join('\n');
  }
  return `google.com, ${cleaned}, DIRECT, f08c47fec0942fa0\n`;
}
