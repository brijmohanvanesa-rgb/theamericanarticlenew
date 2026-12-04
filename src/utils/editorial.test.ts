import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBenchmarkDelta,
  convertMetricToImperial,
  estimateReadingTime,
  exportSpecsAsCsv,
  filterAndSortPosts,
  formatSpecDisplay,
  paginatePosts,
  slugifyTitle,
  validateCommentInput,
  validateGuestPostInput,
} from './editorial';
import type { GuestPost, GuestPostInput, TechnicalSpec } from '../types/editorial';

const sampleSpec: TechnicalSpec = {
  id: 'spec-1',
  group: 'Powertrain',
  label: 'Peak Output',
  metricValue: '640',
  metricUnit: 'kW',
  imperialValue: '858',
  imperialUnit: 'hp',
  numericMetric: 640,
  numericBaseline: 500,
  baselineLabel: '500 kW class standard',
  higherIsBetter: true,
};

const samplePosts: GuestPost[] = [
  {
    id: 'post-1',
    slug: 'axial-flux-drive',
    title: 'Axial-Flux Dual Inverter Architecture in Track Chassis',
    subtitle: 'Thermal dissipation and torque vectoring benchmarks',
    category: 'Automotive',
    authorName: 'Elena Vance',
    authorRole: 'Principal Powertrain Engineer',
    authorOrg: 'Korsakov Mobility',
    publishedAt: 'December 2, 2026',
    publishedIso: '2026-12-02',
    readMinutes: 7,
    featuredTier: 'lead',
    heroImage: '/src/assets/images/hero_ev_powertrain_1796278656539.jpg',
    heroAlt: 'EV powertrain chassis',
    summary: 'Deep dive into 800V silicon-carbide thermal efficiency.',
    paragraphs: ['Paragraph one.'],
    pullQuote: 'Torque density dictates packaging.',
    gallery: [],
    specs: [sampleSpec, { ...sampleSpec, id: 'spec-2', label: 'Mass', metricValue: '24' }],
    comments: [],
  },
  {
    id: 'post-2',
    slug: 'bifacial-solar-canopy',
    title: 'Bifacial Solar Canopies for Commercial Timber Facilities',
    subtitle: 'Albedo yield telemetry across four seasons',
    category: 'Energy',
    authorName: 'Marcus Lindqvist',
    authorRole: 'Grid Micro-Storage Architect',
    authorOrg: 'Nordic Watt',
    publishedAt: 'December 1, 2026',
    publishedIso: '2026-12-01',
    readMinutes: 4,
    featuredTier: 'secondary',
    heroImage: '/src/assets/images/solar_microgrid_roof_1796278656352.jpg',
    heroAlt: 'Solar canopy',
    summary: 'Measuring rear-side irradiance gains on commercial rooftops.',
    paragraphs: ['Paragraph one.'],
    pullQuote: 'Albedo surfaces raise net kWh yield.',
    gallery: [],
    specs: [sampleSpec],
    comments: [],
  },
];

test('estimateReadingTime enforces minimum 2 minutes and scales by word count', () => {
  assert.equal(estimateReadingTime('short blurb'), 2);
  const longText = Array(650).fill('engineering').join(' ');
  assert.equal(estimateReadingTime(longText), 4);
});

test('filterAndSortPosts filters by category, search query, and sorts reliably', () => {
  const energyOnly = filterAndSortPosts(samplePosts, {
    category: 'Energy',
    query: '',
    sort: 'latest',
  });
  assert.equal(energyOnly.length, 1);
  assert.equal(energyOnly[0].id, 'post-2');

  const queryMatch = filterAndSortPosts(samplePosts, {
    category: 'All',
    query: 'silicon-carbide',
    sort: 'latest',
  });
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].id, 'post-1');

  const quickSort = filterAndSortPosts(samplePosts, {
    category: 'All',
    query: '',
    sort: 'quick',
  });
  assert.equal(quickSort[0].id, 'post-2');

  const techSort = filterAndSortPosts(samplePosts, {
    category: 'All',
    query: '',
    sort: 'technical',
  });
  assert.equal(techSort[0].id, 'post-1');
});

test('paginatePosts slices visible count and computes remaining items', () => {
  const page1 = paginatePosts(samplePosts, 1);
  assert.equal(page1.items.length, 1);
  assert.equal(page1.remainingCount, 1);
  assert.equal(page1.hasMore, true);

  const page2 = paginatePosts(samplePosts, 5);
  assert.equal(page2.items.length, 2);
  assert.equal(page2.remainingCount, 0);
  assert.equal(page2.hasMore, false);
});

test('formatSpecDisplay and convertMetricToImperial switch SI and Imperial values accurately', () => {
  assert.deepEqual(formatSpecDisplay(sampleSpec, 'metric'), {
    value: '640',
    unit: 'kW',
  });
  assert.deepEqual(formatSpecDisplay(sampleSpec, 'imperial'), {
    value: '858',
    unit: 'hp',
  });

  const convertedTorque = convertMetricToImperial('100', 'Nm');
  assert.equal(convertedTorque.imperialUnit, 'lb-ft');
  assert.equal(convertedTorque.imperialValue, '73.8');

  const convertedMass = convertMetricToImperial('500', 'kg');
  assert.equal(convertedMass.imperialUnit, 'lbs');
  assert.equal(convertedMass.imperialValue, '1,102');
});

test('calculateBenchmarkDelta handles higher-is-better and lower-is-better specs', () => {
  const delta = calculateBenchmarkDelta(sampleSpec);
  assert.ok(delta);
  assert.equal(delta.percent, 28);
  assert.equal(delta.isAdvantage, true);

  const latencySpec: TechnicalSpec = {
    ...sampleSpec,
    numericMetric: 12,
    numericBaseline: 20,
    higherIsBetter: false,
  };
  const latencyDelta = calculateBenchmarkDelta(latencySpec);
  assert.ok(latencyDelta);
  assert.equal(latencyDelta.percent, -40);
  assert.equal(latencyDelta.isAdvantage, true);
});

test('validateGuestPostInput catches empty required fields and passes valid payloads', () => {
  const emptyInput: GuestPostInput = {
    title: '',
    subtitle: '',
    category: 'Automotive',
    authorName: '',
    authorRole: '',
    authorOrg: '',
    summary: '',
    body: '',
    pullQuote: '',
    heroImage: '/src/assets/images/hero_ev_powertrain_1796278656539.jpg',
    cameraLabel: '',
    galleryCaption: '',
    specs: [],
  };

  const invalidErrors = validateGuestPostInput(emptyInput);
  assert.ok(invalidErrors.title);
  assert.ok(invalidErrors.authorName);
  assert.ok(invalidErrors.summary);
  assert.ok(invalidErrors.body);
  assert.ok(invalidErrors.specs);

  const validInput: GuestPostInput = {
    ...emptyInput,
    title: 'Modular Timber Truss Tolerances in Cold Climates',
    authorName: 'Dr. Henrik Solberg',
    authorRole: 'Structural Lead',
    authorOrg: 'Oslo Timber Lab',
    summary: 'Field instrumentation across 14 months of freeze-thaw loading cycles.',
    body: 'Cross-laminated spruce panels demonstrated less than 0.4 mm seasonal deflection when bonded with moisture-cured polyurethane adhesives under sustained snow load.',
    specs: [
      {
        group: 'Structure',
        label: 'Bending Stiffness',
        metricValue: '14200',
        metricUnit: 'MPa',
        baselineLabel: '11500 MPa standard',
        numericMetric: '14200',
        numericBaseline: '11500',
        higherIsBetter: true,
        note: 'EN 408 four-point test',
      },
    ],
  };

  const validErrors = validateGuestPostInput(validInput);
  assert.deepEqual(validErrors, {});
});

test('validateCommentInput, slugifyTitle, and exportSpecsAsCsv work reliably', () => {
  assert.ok(validateCommentInput({ author: '', role: '', body: 'hi' }).author);
  assert.deepEqual(
    validateCommentInput({
      author: 'Priya Nair',
      role: 'Thermal Engineer',
      body: 'Impressive silicon-carbide junction temperature curve at 800V.',
    }),
    {}
  );

  assert.equal(
    slugifyTitle('5-Axis Titanium Impellers: Fatigue & Tolerance!'),
    '5-axis-titanium-impellers-fatigue-tolerance'
  );

  const csv = exportSpecsAsCsv(samplePosts[0], 'imperial');
  assert.ok(csv.includes('"Powertrain","Peak Output","858","hp"'));
});
