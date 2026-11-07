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
import {
  MAX_UNDO_HISTORY,
  pushUndoSnapshot,
  popUndoSnapshot,
  cloneSlidesSnapshot,
} from './undoHistory';
import {
  buildThemeAwareImagePrompt,
  resolveSmartDiagramLayout,
  parseCycleLoopSteps,
  parseLayeredStackTiers,
  parseMultiPillarCards,
  parseBentoMetricsCards,
} from './smartDiagramUtils';
import { useSlideStore } from '../store/slideStore';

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
  assert.match(callout, /Takeaway: Intent-Aware Scoping/);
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
  assert.equal(slides[4].type, 'multi_pillar_pastel');
  assert.equal(slides[5].type, 'cycle_loop');
  assert.equal(slides[6].type, 'layered_stack');
  const textOnlySlides = slides.map(({ image: _img, ...rest }) => rest);
  const serialized = JSON.stringify(textOnlySlides);
  assert.doesNotMatch(serialized, /Unifying .* delivers 3\.4x/i);
  assert.doesNotMatch(serialized, /Anchoring .* around 01/i);
  assert.doesNotMatch(serialized, /execution execution schedule/i);
  assert.doesNotMatch(serialized, /3\.8x|99\.98%|64%/);
});

test('getFontPairConfig, getCardVariantClasses, and getDensityClasses return valid configurations', () => {
  const mono = getFontPairConfig('mono-technical', 'aesthetics');
  assert.equal(mono.id, 'mono-technical');
  assert.equal(mono.pptxHeadingFont, 'Consolas');

  assert.match(getCardVariantClasses('solid', 'glass', false), /bg-\[#FFFFFF\]/);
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

test('PPTX buildThemeAwareChartOptions detects Aesthetics light theme by luminance and sets high-contrast chart labels', () => {
  assert.equal(getThemeBgHex('aesthetics'), '#F8FAFC');
  assert.equal(isDarkThemeByLuminance('#0A101D'), true);
  assert.equal(isDarkThemeByLuminance('aesthetics'), false);
  assert.ok(getRelativeLuminance('#0A101D') < 0.05);
  assert.ok(getRelativeLuminance('#F8FAFC') > 0.85);

  const darkChartOpts = buildThemeAwareChartOptions('#0A101D');
  assert.equal(darkChartOpts.dataLabelColor, 'F8FAFC');
  assert.equal(darkChartOpts.valAxisLabelColor, '94A3B8');
  assert.equal(darkChartOpts.catAxisLabelColor, 'E2E8F0');
  assert.deepEqual(darkChartOpts.valGridLine, { color: '1E293B', size: 0.5 });
  assert.equal(darkChartOpts.dataLabelPosition, 'outEnd');
  assert.equal(darkChartOpts.dataLabelFontBold, true);

  const lightChartOpts = buildThemeAwareChartOptions('aesthetics');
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

  const svg3 = buildDynamicSlideSvgMarkup(slide3, 'aesthetics', 2);
  const svg8 = buildDynamicSlideSvgMarkup(slide8, 'aesthetics', 7);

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

test('undoHistory pure helpers enforce a 10-action FIFO cap and deep-clone slide snapshots', () => {
  assert.equal(MAX_UNDO_HISTORY, 10);
  const baseSlide = {
    id: 1,
    title: 'Original Title',
    content: ['Point A', 'Point B'],
    type: 'content' as const,
    layout: 'left',
  };
  const cloned = cloneSlidesSnapshot([baseSlide]);
  baseSlide.content[0] = 'Mutated In Place';
  assert.equal(cloned[0].content[0], 'Point A');

  let stack = [] as ReturnType<typeof pushUndoSnapshot>;
  for (let i = 1; i <= 14; i++) {
    stack = pushUndoSnapshot(stack, {
      label: `Action ${i}`,
      category: 'content',
      slides: [{ ...baseSlide, title: `Title ${i}` }],
      currentSlide: 0,
      topic: 'Deck',
      selectedTemplate: 'editorial',
    });
  }

  // Strictly capped at the last 10 actions (Actions 5..14)
  assert.equal(stack.length, 10);
  assert.equal(stack[0].label, 'Action 5');
  assert.equal(stack[9].label, 'Action 14');

  const popped = popUndoSnapshot(stack);
  assert.equal(popped.entry?.label, 'Action 14');
  assert.equal(popped.remaining.length, 9);
});

test('useSlideStore Global Undo reverts content changes, layout morphs, and slide deletions up to 10 actions', () => {
  const store = useSlideStore.getState();
  store.reset();
  store.setSlides([
    {
      id: 101,
      title: 'Slide One Original',
      content: ['Bullet 1.1', 'Bullet 1.2'],
      type: 'title',
      layout: 'left',
    },
    {
      id: 102,
      title: 'Slide Two Original',
      content: ['Bullet 2.1', 'Bullet 2.2'],
      type: 'content',
      layout: 'bento-grid',
    },
    {
      id: 103,
      title: 'Slide Three To Delete',
      content: ['Bullet 3.1', 'Bullet 3.2'],
      type: 'bullet',
      layout: 'left',
    },
  ]);
  store.clearUndoHistory();

  // 1. Content change (title + bullet)
  useSlideStore.getState().updateSlideTitle(101, 'Slide One Updated Title');
  useSlideStore.getState().updateSlideContentItem(102, 0, 'Bullet 2.1 Edited');
  assert.equal(useSlideStore.getState().undoHistory.length, 2);
  assert.equal(useSlideStore.getState().slides[0].title, 'Slide One Updated Title');
  assert.equal(useSlideStore.getState().slides[1].content[0], 'Bullet 2.1 Edited');

  // 2. Layout morph
  useSlideStore.getState().morphSlideLayout(102, 'comparison');
  assert.equal(useSlideStore.getState().undoHistory.length, 3);
  assert.equal(useSlideStore.getState().slides[1].type, 'comparison');

  // 3. Slide deletion
  useSlideStore.getState().deleteSlide(2);
  assert.equal(useSlideStore.getState().undoHistory.length, 4);
  assert.equal(useSlideStore.getState().slides.length, 2);

  // Undo #1: Revert slide deletion -> Slide 3 is restored!
  const undoneDelete = useSlideStore.getState().undo();
  assert.match(undoneDelete?.label || '', /Deleted Slide 3/);
  assert.equal(useSlideStore.getState().slides.length, 3);
  assert.equal(useSlideStore.getState().slides[2].title, 'Slide Three To Delete');

  // Undo #2: Revert layout morph -> Slide 2 returns to 'content'
  const undoneMorph = useSlideStore.getState().undo();
  assert.match(undoneMorph?.label || '', /Morphed layout to comparison/);
  assert.equal(useSlideStore.getState().slides[1].type, 'content');

  // Undo #3: Revert bullet content edit -> Slide 2 bullet returns to 'Bullet 2.1'
  const undoneBullet = useSlideStore.getState().undo();
  assert.match(undoneBullet?.label || '', /Edited slide point/);
  assert.equal(useSlideStore.getState().slides[1].content[0], 'Bullet 2.1');

  // Undo #4: Revert title edit -> Slide 1 title returns to 'Slide One Original'
  const undoneTitle = useSlideStore.getState().undo();
  assert.match(undoneTitle?.label || '', /Edited slide title/);
  assert.equal(useSlideStore.getState().slides[0].title, 'Slide One Original');
  assert.equal(useSlideStore.getState().undoHistory.length, 0);

  // Perform 12 consecutive edits and verify the store keeps strictly the last 10
  for (let step = 1; step <= 12; step++) {
    useSlideStore.getState().updateSlideTitle(101, `Iterative Title ${step}`);
  }
  assert.equal(useSlideStore.getState().undoHistory.length, 10);
});

test('buildThemeAwareImagePrompt appends active theme palette and required studio modifiers', () => {
  const prompt = buildThemeAwareImagePrompt(
    'Autonomous multi-agent orchestration core',
    'Abstract Glass Art',
    'ocean',
    '16:9'
  );

  assert.match(prompt, /Autonomous multi-agent orchestration core/);
  assert.match(prompt, /refractive glass art sculpture/i);
  assert.match(prompt, /#0A101D/);
  assert.match(prompt, /#00A3FF/);
  assert.match(
    prompt,
    /clean composition, text-free, no watermarks, studio lighting, 16:9 aspect ratio/
  );
});

test('Smart Diagram parsers produce structured CYCLE_LOOP, LAYERED_STACK, MULTI_PILLAR_PASTEL, and BENTO_METRICS models', () => {
  assert.equal(resolveSmartDiagramLayout({ type: 'cycle_loop' }), 'CYCLE_LOOP');
  assert.equal(resolveSmartDiagramLayout({ layout: 'layered-stack' }), 'LAYERED_STACK');
  assert.equal(resolveSmartDiagramLayout({ type: 'multi_pillar_pastel' }), 'MULTI_PILLAR_PASTEL');
  assert.equal(resolveSmartDiagramLayout({ layout: 'bento-metrics' }), 'BENTO_METRICS');
  assert.equal(resolveSmartDiagramLayout({ type: 'content', layout: 'bento-grid' }), null);

  const cycleSteps = parseCycleLoopSteps({
    title: 'Agent Loop',
    content: [
      '01 · Set a Goal — Define target outcome and guardrails',
      '02 · Plan — Break objective into verifiable execution steps',
      '03 · Use Tools — Invoke APIs, code runners, and search',
      '04 · Inspect — Audit outputs against quality criteria',
      '05 · Continue — Loop until completion criteria are met',
    ],
  });
  assert.equal(cycleSteps.length, 5);
  assert.equal(cycleSteps[0].stepNumber, '01');
  assert.equal(cycleSteps[0].title, 'Set a Goal');
  assert.equal(cycleSteps[2].iconName, 'Wrench');

  const stackTiers = parseLayeredStackTiers({
    title: 'System Stack',
    content: [
      'End-User Copilots — Interactive workspace canvases and live editors',
      'Agentic Orchestration — Multi-step planning and tool routing',
      'Domain Knowledge Graph — Hybrid vector retrieval and policy guardrails',
      'Foundation Compute — High-throughput GPU inference and telemetry',
    ],
  });
  assert.equal(stackTiers.length, 4);
  assert.equal(stackTiers[0].tierNumber, '01');
  assert.equal(stackTiers[3].tierNumber, '04');
  assert.ok(stackTiers[0].chips.length >= 2);

  const pillars = parseMultiPillarCards({
    title: 'Five Pillars',
    content: [
      '01 · Discovery — Normalize raw user prompts and intent',
      '02 · Architecture — Select optimal visual topology per slide',
      '03 · Synthesis — Generate grounded copy and bespoke visuals',
      '04 · Verification — Validate contrast and layout bounds',
      '05 · Export — Deliver native PPTX shapes and 16:9 PDF',
    ],
  });
  assert.equal(pillars.length, 5);
  assert.equal(pillars[0].number, '01');
  assert.equal(pillars[4].number, '05');
  assert.match(pillars[0].pastelBgHex, /^#/);

  const bentoCards = parseBentoMetricsCards({
    title: 'Telemetry',
    content: [
      '3.8x · Faster Deck Creation — Automated scoping and layout synthesis',
      '99.4% · Export Fidelity — Native vector shapes and zero clipped labels',
      '42% · Higher Engagement — Interactive diagrams outperform static text',
      '1.8s · Visual Latency — Parallel image and diagram synthesis',
    ],
  });
  assert.equal(bentoCards.length, 4);
  assert.equal(bentoCards[0].metricValue, '3.8x');
  assert.equal(bentoCards[0].colSpan, 7);
  assert.equal(bentoCards[1].colSpan, 5);
  assert.equal(bentoCards[0].sparklinePoints.length, 7);

  // Also verify morphSlideLayout supports smart diagram layouts
  const store = useSlideStore.getState();
  store.morphSlideLayout(102, 'cycle_loop');
  assert.equal(useSlideStore.getState().slides[1].type, 'cycle_loop');
  assert.equal(useSlideStore.getState().slides[1].layout, 'cycle-loop');
});

test('copilotEngine detects empty/placeholder slides, validates schema, compares slide diffs, and preserves 4 sample chart points', async () => {
  const {
    SAMPLE_CHART_DATA,
    isSlideEmptyOrPlaceholder,
    validateCopilotResponseSchema,
    hasSlideContentChanged,
    COPILOT_ACTION_LABELS,
  } = await import('./copilotEngine');

  // 1. SAMPLE_CHART_DATA has 4 points labeled 'Sample data - edit me'
  assert.equal(SAMPLE_CHART_DATA.length, 4);
  for (const pt of SAMPLE_CHART_DATA) {
    assert.match(pt.label, /Sample data - edit me/i);
  }

  // 2. Empty slide detection
  assert.equal(
    isSlideEmptyOrPlaceholder({ title: 'New Slide', content: ['Add your content here'] }),
    true
  );
  assert.equal(
    isSlideEmptyOrPlaceholder({
      title: 'New Slide',
      content: ['01 — Placeholder Card 1: Sample placeholder - edit me'],
    }),
    true
  );
  assert.equal(
    isSlideEmptyOrPlaceholder({
      title: 'Enterprise AI Governance',
      content: ['Automated policy enforcement across 14 production clusters'],
    }),
    false
  );

  // 3. Schema validation & diff detection
  const validResult = validateCopilotResponseSchema(
    {
      title: 'Enterprise AI Governance — Investor Thesis',
      content: ['Defensible moat — Automated policy enforcement across 14 clusters'],
      summaryToast: 'Rewrote slide for Investor audience',
      engineUsed: 'Gemini 2.5 Flash',
    },
    'investor'
  );
  assert.equal(validResult.valid, true);
  if (!validResult.valid) throw new Error(validResult.error);
  assert.equal(validResult.data.slide?.title, 'Enterprise AI Governance — Investor Thesis');

  const oldSlide = {
    id: 1,
    title: 'Enterprise AI Governance',
    content: ['Automated policy enforcement across 14 production clusters'],
    type: 'content' as const,
    layout: 'bento-grid',
  };
  assert.equal(hasSlideContentChanged(oldSlide, validResult.data), true);

  const unchangedResult = validateCopilotResponseSchema(
    {
      title: 'Enterprise AI Governance',
      content: ['Automated policy enforcement across 14 production clusters'],
      summaryToast: 'No changes',
    },
    'custom'
  );
  assert.equal(unchangedResult.valid, true);
  if (!unchangedResult.valid) throw new Error(unchangedResult.error);
  assert.equal(hasSlideContentChanged(oldSlide, unchangedResult.data), false);

  // 4. Newly added slide stays empty (does not invent fake claims) and morphing to Live Chart provides 4 'Sample data - edit me' points
  const store = useSlideStore.getState();
  store.reset();
  store.setSlides([oldSlide]);
  store.clearUndoHistory();

  store.addSlide(0);
  const addedSlide = useSlideStore.getState().slides[1];
  assert.equal(addedSlide.title, 'New Slide');
  assert.deepEqual(addedSlide.content, ['Add your content here']);
  assert.equal(isSlideEmptyOrPlaceholder(addedSlide), true);

  store.morphSlideLayout(addedSlide.id, 'chart');
  const chartSlide = useSlideStore.getState().slides[1];
  assert.equal(chartSlide.type, 'chart');
  assert.equal(chartSlide.chartData?.length, 4);
  assert.match(chartSlide.chartData?.[0].label || '', /Sample data - edit me/i);

  // 5. Split action applies in 1 step with 1 undo entry named 'Split into 2 Slides'
  store.clearUndoHistory();
  store.applyCopilotSplitSlide(
    oldSlide.id,
    {
      part1: { title: 'Part 1: Core Strategy', content: ['Point 1A', 'Point 1B'] },
      part2: { title: 'Part 2: Execution Rollout', content: ['Point 2A', 'Point 2B'] },
    },
    COPILOT_ACTION_LABELS.split
  );
  assert.equal(useSlideStore.getState().slides.length, 3);
  assert.equal(useSlideStore.getState().undoHistory.length, 1);
  assert.equal(useSlideStore.getState().undoHistory[0].label, 'Split into 2 Slides');

  // Single Undo restores previous slide count and title
  useSlideStore.getState().undo();
  assert.equal(useSlideStore.getState().slides.length, 2);
  assert.equal(useSlideStore.getState().slides[0].title, 'Enterprise AI Governance');
});





