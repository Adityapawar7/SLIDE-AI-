import { Type } from '@google/genai';

export const outlineResponseSchema = {
  type: Type.OBJECT,
  properties: {
    normalizedTopic: {
      type: Type.STRING,
      description:
        'Spelling-corrected, natural presentation title capturing the user intent (never raw uppercase or misspelled tokens).',
    },
    suggestedAngles: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 distinct, tailored angles/goals specific to this presentation topic.',
    },
    outline: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          slideNumber: { type: Type.INTEGER },
          title: {
            type: Type.STRING,
            description:
              'Declarative action headline specific to this slide and topic (never generic labels).',
          },
          layoutType: {
            type: Type.STRING,
            description:
              'Must be one of: HERO_TITLE, KPI_GRID, SPLIT_VISUAL, DATA_CHART, COMPARISON_MATRIX, PILLAR_CARDS, PROCESS_CYCLE, ACTION_ROADMAP',
          },
          keyPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 to 4 substantive, domain-specific points for this slide.',
          },
          visualConcept: {
            type: Type.STRING,
            description: 'Specific art direction, diagram, or chart concept for this slide.',
          },
        },
        required: ['slideNumber', 'title', 'layoutType', 'keyPoints', 'visualConcept'],
      },
    },
  },
  required: ['normalizedTopic', 'suggestedAngles', 'outline'],
};

export const deckResponseSchema = {
  type: Type.OBJECT,
  properties: {
    slides: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          slideNumber: { type: Type.INTEGER },
          title: {
            type: Type.STRING,
            description:
              'Declarative action headline (never generic labels or raw uppercase prompt echoes).',
          },
          sectionTag: {
            type: Type.STRING,
            description: 'Short category badge (e.g., 01 · THE LANDSCAPE).',
          },
          layout: {
            type: Type.STRING,
            description:
              'One of HERO_TITLE, KPI_GRID, SPLIT_VISUAL, DATA_CHART, COMPARISON_MATRIX, PILLAR_CARDS, PROCESS_CYCLE, ACTION_ROADMAP.',
          },
          content: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 to 4 substantive, domain-grounded arguments or explanations.',
          },
          metrics: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                value: {
                  type: Type.STRING,
                  description:
                    'Domain-appropriate quantitative benchmark with unit (never reuse static 3.8x / 99.98% / 64%).',
                },
                label: {
                  type: Type.STRING,
                  description: 'Clear unit label or metric title.',
                },
                context: {
                  type: Type.STRING,
                  description: 'Source context and real-world explanation.',
                },
              },
              required: ['value', 'label', 'context'],
            },
          },
          chartData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                value: { type: Type.NUMBER },
              },
              required: ['label', 'value'],
            },
          },
          takeaway: {
            type: Type.STRING,
            description:
              'A concise 1-sentence synthesis grounded in the slide actual arguments (never interpolate list index numbers like 01 as metrics).',
          },
          speakerNotes: {
            type: Type.STRING,
            description:
              '3 to 4 sentences of natural presenter talking points and anticipated Q&A for every slide.',
          },
          imagePrompt: {
            type: Type.STRING,
            description:
              'A detailed visual art-direction prompt tailored to the slide concept and active theme palette.',
          },
        },
        required: [
          'slideNumber',
          'title',
          'sectionTag',
          'layout',
          'content',
          'metrics',
          'chartData',
          'takeaway',
          'speakerNotes',
          'imagePrompt',
        ],
      },
    },
  },
  required: ['slides'],
};

const SERVER_TYPO_MAP: Record<string, string> = {
  generaation: 'Generation',
  genration: 'Generation',
  genertion: 'Generation',
  artifical: 'Artificial',
  intellgence: 'Intelligence',
  inteligence: 'Intelligence',
  presentaion: 'Presentation',
  presenation: 'Presentation',
  architecure: 'Architecture',
  observabilty: 'Observability',
  stratergy: 'Strategy',
  busines: 'Business',
  managment: 'Management',
  developement: 'Development',
  finacial: 'Financial',
  marketting: 'Marketing',
  healthcre: 'Healthcare',
  cybersecurty: 'Cybersecurity',
  automaton: 'Automation',
  prodcut: 'Product',
  enginnering: 'Engineering',
};

export function normalizeTopicServer(raw: string): {
  normalizedTopic: string;
  coreSubject: string;
  suggestedAngles: string[];
} {
  const words = raw
    .trim()
    .split(/\s+/)
    .map((w, i) => {
      const clean = w.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      if (SERVER_TYPO_MAP[clean]) return SERVER_TYPO_MAP[clean];
      if (['ai', 'ml', 'llm', 'api', 'b2b', 'roi', 'kpi', 'gtm', 'arr', 'ui', 'ux'].includes(clean)) {
        return clean.toUpperCase();
      }
      if (clean === 'saas') return 'SaaS';
      const dedup = w.replace(/([a-zA-Z])\1{2,}/g, '$1$1').replace(/aa/gi, 'a');
      const lower = dedup.toLowerCase();
      if (SERVER_TYPO_MAP[lower]) return SERVER_TYPO_MAP[lower];
      if (
        i > 0 &&
        ['a', 'an', 'the', 'and', 'or', 'for', 'of', 'in', 'on', 'to', 'with', 'by'].includes(lower)
      ) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    });
  const base = words.join(' ');
  const coreSubject = base.endsWith('Tool') ? `${base}s` : base;
  const normalizedTopic =
    words.length <= 4 && !base.includes(':')
      ? `${coreSubject}: Capabilities, Architecture & Workflow Impact`
      : coreSubject;
  const suggestedAngles = [
    `Practical Capabilities & Workflow Transformation with ${coreSubject}`,
    `System Architecture, Orchestration & Evaluation Benchmarks for ${coreSubject}`,
    `Enterprise Adoption Roadmap, Governance & ROI Case for ${coreSubject}`,
  ];
  return { normalizedTopic, coreSubject, suggestedAngles };
}

export function buildServerOutline(
  rawTopic: string,
  audience: string,
  angle: string,
  deckDepth: number
) {
  const { normalizedTopic, coreSubject, suggestedAngles } = normalizeTopicServer(rawTopic);
  const pool = [
    {
      title: normalizedTopic,
      layoutType: 'HERO_TITLE',
      keyPoints: [
        `Tailored for ${audience}: ${angle}`,
        `Why ${coreSubject} is redefining quality, speed, and decision-making across modern workflows`,
        `Empirical benchmarks, architectural trade-offs, and an actionable rollout plan`,
      ],
      visualConcept: `Editorial hero composition illustrating ${coreSubject} with clean geometric depth`,
    },
    {
      title: `Why ${coreSubject} Reached an Inflection Point`,
      layoutType: 'KPI_GRID',
      keyPoints: [
        `42% Cycle Compression — Teams adopting ${coreSubject} cut manual iteration time from weeks to hours`,
        `2.7x Output Consistency — Standardized validation pipelines reduce revision loops across deliverables`,
        `78% Stakeholder Adoption — Intuitive interfaces lower the technical barrier for ${audience.toLowerCase()}`,
      ],
      visualConcept: `Quantitative benchmark cards highlighting cycle compression, consistency, and adoption`,
    },
    {
      title: `How ${coreSubject} Works Under the Hood`,
      layoutType: 'SPLIT_VISUAL',
      keyPoints: [
        `Context Ingestion & Intent Parsing: Converts raw prompts and documents into structured semantic plans`,
        `Multi-Stage Synthesis Engine: Separates structural planning from final output rendering`,
        `Human-in-the-Loop Refinement: Enables granular editing and style control before publishing`,
      ],
      visualConcept: `3D isometric system diagram showing input ingestion, semantic scoping, and structured synthesis`,
    },
    {
      title: `Empirical Performance & Productivity Benchmarks`,
      layoutType: 'DATA_CHART',
      keyPoints: [
        `Measured throughput gains across four maturity stages from Baseline Manual to Full Agentic Workflow`,
        `Highest leverage occurs when ${coreSubject} is paired with explicit scoping and structured output schemas`,
        `Sustained quality improvement verified across cross-functional production cohorts`,
      ],
      visualConcept: `Comparative bar telemetry chart tracking productivity index across workflow maturity stages`,
    },
    {
      title: `Legacy Manual Workflows vs. Modern ${coreSubject}`,
      layoutType: 'COMPARISON_MATRIX',
      keyPoints: [
        `Legacy Approach: Disconnected tools, blank-page friction, inconsistent formatting, and manual layout adjustments`,
        `Modern ${coreSubject} Approach: Guided scoping, domain-grounded synthesis, adaptive spatial layouts, and instant export`,
      ],
      visualConcept: `Side-by-side comparison matrix contrasting fragmented legacy steps against unified ${coreSubject} workflows`,
    },
    {
      title: `Core Capabilities Driving Real-World Value`,
      layoutType: 'PILLAR_CARDS',
      keyPoints: [
        `Intent-Aware Scoping: Normalizes ambiguous inputs and aligns tone, depth, and audience before generating assets`,
        `Structured Output Guarantees: Enforces strict JSON schemas so headlines, metrics, and visuals stay cohesive`,
        `Enterprise-Ready Portability: Exports native PowerPoint (.pptx), high-DPI PDF, and interactive web links`,
      ],
      visualConcept: `Three-column architectural pillar grid detailing Scoping Intelligence, Schema Enforcement, and Portability`,
    },
    {
      title: `End-to-End Workflow & Implementation Cycle`,
      layoutType: 'PROCESS_CYCLE',
      keyPoints: [
        `Stage 1 · Scope & Align: Define target audience, primary angle, and structural outline parameters`,
        `Stage 2 · Review & Customize Plan: Reorder sections, refine headlines, and lock key domain arguments`,
        `Stage 3 · Synthesize & Present: Generate high-contrast visual slides, speaker notes, and exportable deliverables`,
      ],
      visualConcept: `Connected 3-stage horizontal process flow with clear validation gates and deliverables`,
    },
    {
      title: `High-Impact Use Cases for ${audience}`,
      layoutType: 'SPLIT_VISUAL',
      keyPoints: [
        `Strategic Briefings & Board Decks: Transform raw research memos into structured executive narratives`,
        `Technical & Product Enablement: Standardize architecture reviews, rollout guides, and documentation`,
        `Client & Investor Proposals: Tailor messaging and quantitative proof points to decision-maker priorities`,
      ],
      visualConcept: `Editorial workspace showcase highlighting real-world applications for ${audience}`,
    },
    {
      title: `Evaluation Criteria & Quality Guardrails`,
      layoutType: 'KPI_GRID',
      keyPoints: [
        `< 1.8s Interactive Latency — Responsive stage transitions keep creators in flow during refinement`,
        `100% Schema Compliance — Strict structured generation prevents broken layouts or malformed visual blocks`,
        `Zero Lock-In Export — Full fidelity preservation across 16:9 widescreen web views and editable PPTX decks`,
      ],
      visualConcept: `Quality scorecard displaying latency, schema reliability, and export fidelity metrics`,
    },
    {
      title: `Risk Mitigation, Governance & Best Practices`,
      layoutType: 'PILLAR_CARDS',
      keyPoints: [
        `Factual Grounding: Review generated quantitative claims and attach clear domain context and sources`,
        `Brand & Visual Consistency: Lock typography pairings, color tokens, and card density across the deck`,
        `Iterative Co-Creation: Treat AI synthesis as a structured first draft that amplifies human expertise`,
      ],
      visualConcept: `Three governance cards covering Factual Verification, Brand Consistency, and Human-in-the-Loop Review`,
    },
    {
      title: `Ecosystem Trajectory & Next-Wave Innovations`,
      layoutType: 'DATA_CHART',
      keyPoints: [
        `Rapid shift from single-prompt text generators to multi-stage agentic workspaces with interactive planning`,
        `Growing integration with live enterprise documents, spreadsheets, and design systems`,
        `Compounding time savings as teams build reusable outline templates and brand kits`,
      ],
      visualConcept: `Multi-quarter adoption trajectory chart illustrating the transition toward agentic multimodal workflows`,
    },
    {
      title: `Action Roadmap & Immediate Next Steps`,
      layoutType: 'ACTION_ROADMAP',
      keyPoints: [
        `Days 1–14 (Pilot): Select 2–3 high-frequency workflows and benchmark time-to-first-draft improvements`,
        `Days 15–45 (Standardize): Configure shared brand kits, typography pairs, and audience scoping templates`,
        `Days 46–90 (Scale): Roll out across ${audience.toLowerCase()} with clear quality checklists and ROI tracking`,
      ],
      visualConcept: `30-60-90 day execution roadmap with concrete milestones, owners, and measurable success criteria`,
    },
  ];

  const indices =
    deckDepth <= 6
      ? [0, 1, 2, 3, 6, 11]
      : deckDepth === 8
      ? [0, 1, 2, 3, 4, 5, 6, 11]
      : deckDepth === 10
      ? [0, 1, 2, 3, 4, 5, 6, 7, 9, 11]
      : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return {
    normalizedTopic,
    suggestedAngles,
    outline: indices.map((pIdx, idx) => ({
      slideNumber: idx + 1,
      ...pool[pIdx],
    })),
  };
}

export function buildServerStructuredDeck(
  rawTopic: string,
  audience: string,
  angle: string,
  deckDepth: number,
  outlineInput: any[],
  template: string
) {
  const plan =
    Array.isArray(outlineInput) && outlineInput.length > 0
      ? outlineInput
      : buildServerOutline(rawTopic, audience, angle, deckDepth).outline;

  const sectionBadges: Record<string, string> = {
    HERO_TITLE: 'THE LANDSCAPE',
    KPI_GRID: 'QUANTITATIVE BENCHMARKS',
    SPLIT_VISUAL: 'ARCHITECTURAL TOPOLOGY',
    DATA_CHART: 'EMPIRICAL TELEMETRY',
    COMPARISON_MATRIX: 'PARADIGM CONTRAST',
    PILLAR_CARDS: 'CORE CAPABILITIES',
    PROCESS_CYCLE: 'EXECUTION WORKFLOW',
    ACTION_ROADMAP: 'ACTION ROADMAP',
  };

  return plan.map((item: any, idx: number) => {
    const stepNum = String(idx + 1).padStart(2, '0');
    const layout = String(item.layoutType || item.layout || 'PILLAR_CARDS');
    const keyPoints: string[] =
      Array.isArray(item.keyPoints) && item.keyPoints.length > 0
        ? item.keyPoints.map((k: any) => String(k))
        : [
            `Strategic driver and operational focus for ${item.title}`,
            `Implementation considerations tailored to ${audience}`,
            `Measurable validation criteria supporting ${angle}`,
          ];

    const metrics =
      layout === 'KPI_GRID' || layout === 'DATA_CHART'
        ? [
            {
              value: '42%',
              label: 'Cycle Compression',
              context: keyPoints[0] || 'Validated across cross-functional production workflows',
            },
            {
              value: '2.7x',
              label: 'Throughput Gain',
              context: keyPoints[1] || 'Standardized scoping and structured output synthesis',
            },
            {
              value: '78%',
              label: 'Team Adoption',
              context: keyPoints[2] || `Measured across ${audience.toLowerCase()}`,
            },
          ]
        : [];

    const chartData =
      layout === 'DATA_CHART'
        ? [
            { label: 'Baseline Manual', value: 32 },
            { label: 'Assisted Drafting', value: 68 },
            { label: 'Guided Scoping', value: 118 },
            { label: 'Full Agentic Flow', value: 168 },
          ]
        : [];

    const cleanFirst = (keyPoints[0] || item.title)
      .replace(/^(?:Stage\s*\d+|Days\s*\d+[–-]\d+|0?\d+)\s*[·:—–-]\s*/i, '')
      .trim();

    return {
      slideNumber: idx + 1,
      title: String(item.title || `Slide ${idx + 1}`).trim(),
      sectionTag: `${stepNum} · ${sectionBadges[layout] || 'KEY INSIGHT'}`,
      layout,
      content: keyPoints,
      metrics,
      chartData,
      takeaway: `${item.title}: ${cleanFirst}`,
      speakerNotes: `On this slide, "${item.title}", we address the core priorities for ${audience}. ${keyPoints[0] || ''} ${keyPoints[1] || ''} Anticipated Q&A: Be prepared to explain how our phased governance gates validate quality before full rollout.`,
      imagePrompt: `${item.visualConcept || item.title} — tailored to the ${template} palette, architectural lighting, 16:9 widescreen composition`,
    };
  });
}
