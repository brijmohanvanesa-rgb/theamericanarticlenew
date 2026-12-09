export type IndustryCategory =
  | 'All'
  | 'Automotive'
  | 'Energy'
  | 'Manufacturing'
  | 'Logistics'
  | 'Hospitality'
  | 'Audio Tech'
  | 'Construction'
  | 'Finance'
  | 'Health'
  | 'Business'
  | 'Law'
  | 'Lifestyle'
  | 'Sports'
  | 'Education'
  | 'E-commerce'
  | 'Blog';

export type UnitSystem = 'metric' | 'imperial';

export type SortOption = 'latest' | 'technical' | 'quick';

export type TechnicalPlateKind =
  | 'axial-flux-cross-section'
  | 'bifacial-irradiance-curve'
  | 'impeller-aero-mesh'
  | 'gantry-throughput-diagram'
  | 'extraction-thermal-profile'
  | 'waveguide-dispersion-plot'
  | 'clt-load-distribution'
  | 'clearing-latency-topology';

export interface GalleryItem {
  id: string;
  kind: 'photo' | 'schematic';
  src?: string;
  schematicId?: TechnicalPlateKind;
  title: string;
  caption: string;
  figureNumber: string;
  exif: {
    camera: string;
    lens: string;
    focalLength: string;
    aperture: string;
    shutter: string;
    iso: string;
  };
}

export interface TechnicalSpec {
  id: string;
  group: string;
  label: string;
  metricValue: string;
  metricUnit: string;
  imperialValue: string;
  imperialUnit: string;
  numericMetric?: number;
  numericBaseline?: number;
  baselineLabel?: string;
  higherIsBetter?: boolean;
  note?: string;
}

export interface ArticleComment {
  id: string;
  author: string;
  role: string;
  body: string;
  createdAt: string;
}

export interface GuestPost {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: Exclude<IndustryCategory, 'All'>;
  authorName: string;
  authorRole: string;
  authorOrg: string;
  publishedAt: string;
  publishedIso: string;
  readMinutes: number;
  featuredTier: 'lead' | 'secondary' | 'standard';
  heroImage: string;
  heroAlt: string;
  summary: string;
  paragraphs: string[];
  pullQuote: string;
  gallery: GalleryItem[];
  specs: TechnicalSpec[];
  comments: ArticleComment[];
}

export interface GuestPostSpecDraft {
  group: string;
  label: string;
  metricValue: string;
  metricUnit: string;
  baselineLabel: string;
  numericMetric: string;
  numericBaseline: string;
  higherIsBetter: boolean;
  note: string;
}

export interface GuestPostInput {
  title: string;
  subtitle: string;
  category: Exclude<IndustryCategory, 'All'>;
  authorName: string;
  authorRole: string;
  authorOrg: string;
  summary: string;
  body: string;
  pullQuote: string;
  heroImage: string;
  cameraLabel: string;
  galleryCaption: string;
  specs: GuestPostSpecDraft[];
}
