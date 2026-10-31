import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseCardKpiAndHeading,
  convertContentToKpiCards,
  synthesizeSlideCallout,
  getFontPairConfig,
  getCardVariantClasses,
  getDensityClasses,
} from './slideFormatUtils';
import {
  normalizeTopicAndSuggestAngles,
  buildDomainGroundedOutline,
  synthesizeDeckFromOutlinePlan,
} from '../api/generate';
import {
  PDF_EXPORT_WIDTH,
  PDF_EXPORT_HEIGHT,
  PDF_SLIDE_PADDING,
  shouldIgnoreExportElement,
} from './exportPdf';
import {
  PPTX_VISUAL_CANVAS_WIDTH,
  PPTX_VISUAL_CANVAS_HEIGHT,
  getThemeBgHex,
  getRelativeLuminance,
  isDarkThemeByLuminance,
  buildThemeAwareChartOptions,
  selectSlideSvgTopology,
  buildDynamicSlideSvgMarkup,
  resolveSlideSpeakerNotes,
} from './exportToPptx';

test('parseCardKpiAndHeading extracts explicit KPI metric, heading, and body', () => {
  const res = parseCardKpiAndHeading(
    '42% · Cycle Compression — Teams adopting AI workflows cut iteration time from weeks to hours'
  );
  assert.equal(res.metric, '42%');
  assert.equal(res.heading, 'Cycle Compression');
  assert.equal(res.body, 'Teams adopting AI workflows cut iteration time from weeks to hours');
});

test('parseCardKpiAndHeading never treats list index numbers like 01 as metrics', () => {
  const res = parseCardKpiAndHeading(
    '01 · Foundation — Standardized building blocks that guarantee reliability'
  );
  assert.equal(res.metric, null);
  assert.equal(res.heading, 'Foundation');
  assert.match(res.body, /Standardized building blocks/);
});

test('convertContentToKpiCards formats bullets without injecting static 3.8x/99.98%/64% numbers', () => {
  const cards = convertContentToKpiCards(
    [
      'Automated anomaly detection reduces resolution time by 48% across production services',
      'Standardized governance and transparent telemetry',
    ],
    'Cloud Observability'
  );
  assert.equal(cards.length, 2);
  assert.match(cards[0], /^48% · /);
  assert.doesNotMatch(cards[1], /3\.8x|99\.9%|64%/);
});

test('synthesizeSlideCallout produces a grounded takeaway without interpolating 01', () => {
  const callout = synthesizeSlideCallout(
    'Three Core Pillars',
    '01 · Intent-Aware Scoping: Normalizes ambiguous inputs before generating assets',
    'AI Generation Tools'
  );
  assert.doesNotMatch(callout, /around 01 validated/);
  assert.match(callout, /Takeaway — Intent-Aware Scoping/);
});

test('normalizeTopicAndSuggestAngles normalizes misspelled prompts like "ai generaation tool"', () => {
  const scoped = normalizeTopicAndSuggestAngles('ai generaation tool');
  assert.match(scoped.normalizedTopic, /AI Generation Tools/i);
  assert.doesNotMatch(scoped.normalizedTopic, /generaation/i);
  assert.equal(scoped.suggestedAngles.length, 3);
});

test('buildDomainGroundedOutline and synthesizeDeckFromOutlinePlan produce structured slides with zero Mad-Libs', () => {
  const plan = buildDomainGroundedOutline({
    rawPrompt: 'ai generaation tool',
    audience: 'Beginners & Curious Professionals',
    angle: 'Practical Capabilities & Workflow Transformation',
    deckDepth: 8,
  });
  assert.equal(plan.outline.length, 8);
  assert.equal(plan.outline[0].layoutType, 'HERO_TITLE');

  const slides = synthesizeDeckFromOutlinePlan({
    topic: plan.normalizedTopic,
    normalizedTopic: plan.normalizedTopic,
    audience: 'Beginners & Curious Professionals',
    angle: plan.suggestedAngles[0],
    deckDepth: 8,
    outline: plan.outline,
    template: 'editorial',
  });
  assert.equal(slides.length, 8);
  const textOnlySlides = slides.map(({ image: _img, ...rest }) => rest);
  const serialized = JSON.stringify(textOnlySlides);
  assert.doesNotMatch(serialized, /Unifying .* delivers 3\.4x/i);
  assert.doesNotMatch(serialized, /Anchoring .* around 01/i);
  assert.doesNotMatch(serialized, /execution execution schedule/i);
  assert.doesNotMatch(serialized, /3\.8x|99\.98%|64%/);
});

test('getFontPairConfig, getCardVariantClasses, and getDensityClasses return valid configurations', () => {
  const mono = getFontPairConfig('mono-technical', 'editorial');
  assert.equal(mono.id, 'mono-technical');
  assert.equal(mono.pptxHeadingFont, 'Consolas');

  assert.match(getCardVariantClasses('solid', 'glass', false), /bg-white/);
  assert.equal(getDensityClasses('compact').slidePadding, 'p-7');
});

test('PDF export stage constants and shouldIgnoreExportElement predicate enforce 1920x1080 and filter data-export-ignore controls', () => {
  assert.equal(PDF_EXPORT_WIDTH, 1920);
  assert.equal(PDF_EXPORT_HEIGHT, 1080);
  assert.equal(PDF_SLIDE_PADDING, '64px 80px');

  const ignoredBtn = {
    dataset: { exportIgnore: 'true' },
    getAttribute: (attr: string) => (attr === 'data-export-ignore' ? 'true' : null),
  } as unknown as Element;

  const visibleNode = {
    dataset: {},
    getAttribute: () => null,
  } as unknown as Element;

  assert.equal(shouldIgnoreExportElement(ignoredBtn), true);
  assert.equal(shouldIgnoreExportElement(visibleNode), false);
});

test('PPTX buildThemeAwareChartOptions detects dark vs light themes by luminance and sets high-contrast chart labels', () => {
  assert.equal(getThemeBgHex('ocean'), '#0A101D');
  assert.equal(isDarkThemeByLuminance('#0A101D'), true);
  assert.equal(isDarkThemeByLuminance('royale'), true);
  assert.equal(isDarkThemeByLuminance('aurora'), true);
  assert.equal(isDarkThemeByLuminance('editorial'), false);
  assert.equal(isDarkThemeByLuminance('arctic'), false);
  assert.ok(getRelativeLuminance('#0A101D') < 0.05);
  assert.ok(getRelativeLuminance('#F8FAFC') > 0.85);

  const darkChartOpts = buildThemeAwareChartOptions('#0A101D');
  assert.equal(darkChartOpts.dataLabelColor, 'F8FAFC');
  assert.equal(darkChartOpts.valAxisLabelColor, '94A3B8');
  assert.equal(darkChartOpts.catAxisLabelColor, 'E2E8F0');
  assert.deepEqual(darkChartOpts.valGridLine, { color: '1E293B', size: 0.5 });
  assert.equal(darkChartOpts.dataLabelPosition, 'outEnd');
  assert.equal(darkChartOpts.dataLabelFontBold, true);

  const lightChartOpts = buildThemeAwareChartOptions('editorial');
  assert.equal(lightChartOpts.dataLabelColor, '0F172A');
  assert.equal(lightChartOpts.valAxisLabelColor, '475569');
  assert.equal(lightChartOpts.catAxisLabelColor, '1E293B');
  assert.deepEqual(lightChartOpts.valGridLine, { color: 'E2E8F0', size: 0.5 });
  assert.equal(lightChartOpts.dataLabelPosition, 'outEnd');
  assert.equal(lightChartOpts.dataLabelFontBold, true);
});

test('PPTX buildDynamicSlideSvgMarkup produces unique 1600x1200 SVG diagrams for Slide 3 and Slide 8', () => {
  assert.equal(PPTX_VISUAL_CANVAS_WIDTH, 1600);
  assert.equal(PPTX_VISUAL_CANVAS_HEIGHT, 1200);

  const slide3 = {
    id: 3,
    title: 'How AI Generation Tools Works Under the Hood',
    type: 'image' as const,
    layout: 'split-right',
    kicker: '03 · ARCHITECTURAL TOPOLOGY',
    content: [
      'Context Ingestion & Intent Parsing: Converts raw prompts into semantic plans',
      'Multi-Stage Synthesis Engine: Separates planning from rendering',
      'Human-in-the-Loop Refinement: Granular editing before publishing',
    ],
  };

  const slide8 = {
    id: 8,
    title: 'High-Impact Use Cases for Beginners & Curious Professionals',
    type: 'image' as const,
    layout: 'split-left',
    kicker: '08 · EXECUTIVE APPLICATIONS',
    content: [
      'Strategic Briefings & Board Decks: Transform memos into narratives',
      'Technical & Product Enablement: Standardize architecture reviews',
      'Client & Investor Proposals: Tailor messaging to decision-makers',
    ],
  };

  const top3 = selectSlideSvgTopology(slide3, 2);
  const top8 = selectSlideSvgTopology(slide8, 7);
  assert.notEqual(top3, top8);

  const svg3 = buildDynamicSlideSvgMarkup(slide3, 'ocean', 2);
  const svg8 = buildDynamicSlideSvgMarkup(slide8, 'ocean', 7);

  assert.notEqual(svg3, svg8);
  assert.match(svg3, /width="1600" height="1200"/);
  assert.match(svg8, /width="1600" height="1200"/);
  assert.match(svg3, /How AI Generation Tools Works Under the Hood/);
  assert.match(svg8, /High-Impact Use Cases/);
});

test('PPTX resolveSlideSpeakerNotes preserves full speaker scripts and Investor Q&A notes', () => {
  const slideWithNotes = {
    id: 4,
    title: 'Empirical Performance & Productivity Benchmarks',
    speakerNotes:
      'Walk stakeholders through our 4 maturity stages. Anticipated Q&A: Explain how schema validation eliminates manual formatting.',
  };
  assert.equal(
    resolveSlideSpeakerNotes(slideWithNotes),
    'Walk stakeholders through our 4 maturity stages. Anticipated Q&A: Explain how schema validation eliminates manual formatting.'
  );
  assert.equal(resolveSlideSpeakerNotes({ id: 1, title: 'Empty' }), '');
  assert.equal(resolveSlideSpeakerNotes(null), '');
});


