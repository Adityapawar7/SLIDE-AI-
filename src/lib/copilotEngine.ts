import type { AIModelEngine, SlideContentItem } from '../store/slideStore';

export type CopilotActionType =
  | 'investor'
  | 'condense'
  | 'metrics'
  | 'split'
  | 'qa_notes'
  | 'custom'
  | 'generate_from_topic';

export type CopilotRunStatus = 'idle' | 'running' | 'success' | 'error';

export const COPILOT_ACTION_LABELS: Record<CopilotActionType, string> = {
  investor: 'Rewrite for Investor',
  condense: 'Tighten & Condense',
  metrics: 'Strengthen Hook + Metrics',
  split: 'Split into 2 Slides',
  qa_notes: 'Generate Speaker Q&A',
  custom: 'Apply with AI Copilot',
  generate_from_topic: 'Generate Slide from Topic',
};

export const SAMPLE_CHART_DATA: { label: string; value: number }[] = [
  { label: 'Sample data - edit me (1)', value: 42 },
  { label: 'Sample data - edit me (2)', value: 68 },
  { label: 'Sample data - edit me (3)', value: 94 },
  { label: 'Sample data - edit me (4)', value: 128 },
];

export const ARCHETYPE_PLACEHOLDERS: Record<
  string,
  { title: string; content: string[]; callout: string }
> = {
  content: {
    title: 'New Slide — Bento Cards (Placeholder)',
    content: [
      'Placeholder 01 · Core Driver — Click to edit this card with your primary insight',
      'Placeholder 02 · Key Mechanism — Click to edit this card with supporting evidence',
      'Placeholder 03 · Operational Impact — Click to edit this card with workflow outcomes',
      'Placeholder 04 · Next Milestone — Click to edit this card with action items',
    ],
    callout: 'Placeholder Takeaway — Click to edit your bottom summary takeaway',
  },
  image: {
    title: 'New Slide — Split Visual (Placeholder)',
    content: [
      'Placeholder 01 · Visual Context — Click to edit key point alongside the visual',
      'Placeholder 02 · Architectural Detail — Click to edit supporting explanation',
      'Placeholder 03 · Key Outcome — Click to edit measurable takeaway',
    ],
    callout: 'Placeholder Takeaway — Click to edit visual summary takeaway',
  },
  chart: {
    title: 'Sample data - edit me',
    content: [
      'Placeholder 01 · Metric Driver — Click to edit chart takeaway 1',
      'Placeholder 02 · Trend Analysis — Click to edit chart takeaway 2',
      'Placeholder 03 · Target Benchmark — Click to edit chart takeaway 3',
    ],
    callout: 'Sample data - edit me — Click any bar label or value above to customize',
  },
  comparison: {
    title: 'New Slide — Comparison Matrix (Placeholder)',
    content: [
      'Placeholder Baseline (Before) — Click to edit legacy or baseline state',
      'Placeholder Target (After) — Click to edit modern or target state',
      'Placeholder Criterion A — Click to edit comparison dimension 1',
      'Placeholder Criterion B — Click to edit comparison dimension 2',
    ],
    callout: 'Placeholder Takeaway — Click to edit comparison conclusion',
  },
  process: {
    title: 'New Slide — Execution Roadmap (Placeholder)',
    content: [
      'Phase 1 (Placeholder): Click to edit discovery & baseline milestone',
      'Phase 2 (Placeholder): Click to edit pilot implementation milestone',
      'Phase 3 (Placeholder): Click to edit validation & telemetry milestone',
      'Phase 4 (Placeholder): Click to edit full rollout milestone',
    ],
    callout: 'Placeholder Takeaway — Click to edit roadmap timeline summary',
  },
  quote: {
    title: 'New Slide — Pull-Quote (Placeholder)',
    content: [
      'Placeholder Quote — Click to edit this pull-quote with a real customer or leadership statement.',
      'Placeholder Attribution — Click to edit speaker name, role, and organization',
    ],
    callout: 'Placeholder Takeaway — Click to edit quote context',
  },
};

const PLACEHOLDER_TITLE_PATTERNS = [
  /^new slide$/i,
  /^new slide\s*[—–-].*\(placeholder\)$/i,
  /^untitled(\s+slide)?$/i,
  /^slide\s+\d+$/i,
  /^click to edit.*$/i,
  /^add (a )?title.*$/i,
  /^sample data\s*-\s*edit me$/i,
  /^placeholder.*$/i,
];

const PLACEHOLDER_BODY_PATTERNS = [
  /^add your content here\.?$/i,
  /^add content here\.?$/i,
  /^click to edit.*$/i,
  /placeholder/i,
  /sample data\s*-\s*edit me/i,
  /^type your .* here\.?$/i,
];

export function isPlaceholderTitle(rawTitle: unknown): boolean {
  const clean = String(rawTitle ?? '')
    .replace(/<[^>]*>?/gm, '')
    .trim();
  if (!clean) return true;
  return PLACEHOLDER_TITLE_PATTERNS.some((rx) => rx.test(clean));
}

export function isPlaceholderBodyItem(rawItem: unknown): boolean {
  const str =
    typeof rawItem === 'string'
      ? rawItem
      : rawItem && typeof rawItem === 'object'
      ? (rawItem as any).caption || (rawItem as any).prompt || ''
      : '';
  const clean = String(str ?? '')
    .replace(/<[^>]*>?/gm, '')
    .trim();
  if (!clean) return true;
  return PLACEHOLDER_BODY_PATTERNS.some((rx) => rx.test(clean));
}

/**
 * Empty slide guard predicate:
 * Returns true if the slide has no real title or no real body (only placeholders or empty strings).
 */
export function isSlideEmptyOrPlaceholder(
  slide:
    | {
        title?: string;
        content?: SlideContentItem[];
      }
    | null
    | undefined
): boolean {
  if (!slide) return true;
  const titleIsPlaceholder = isPlaceholderTitle(slide.title);
  const contentItems = Array.isArray(slide.content) ? slide.content : [];
  const realContentItems = contentItems.filter((item) => !isPlaceholderBodyItem(item));

  if (titleIsPlaceholder && realContentItems.length === 0) {
    return true;
  }
  if (realContentItems.length === 0) {
    return true;
  }
  return false;
}

export interface CopilotSlidePatch {
  title: string;
  content: string[];
  speakerNotes?: string;
  callout?: string;
  kicker?: string;
}

export interface CopilotSplitPayload {
  part1: CopilotSlidePatch;
  part2: CopilotSlidePatch;
}

export interface CopilotValidatedResponse {
  action: CopilotActionType;
  engineUsed: string;
  slide?: CopilotSlidePatch;
  split?: CopilotSplitPayload;
  summaryToast?: string;
}

function normalizeStringArray(arr: unknown): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => {
      if (typeof item === 'string') return item.trim();
      if (item && typeof item === 'object' && typeof (item as any).caption === 'string') {
        return (item as any).caption.trim();
      }
      return String(item ?? '').trim();
    })
    .filter((s) => s.length > 0);
}

/**
 * Validates the model/server response against the strict Copilot schema.
 */
export function validateCopilotResponseSchema(
  raw: unknown,
  action: CopilotActionType
): { valid: true; data: CopilotValidatedResponse } | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Model returned an empty or non-object payload.' };
  }

  const obj = raw as Record<string, any>;
  const engineUsed = String(obj.engineUsed || obj.model || 'Gemini 2.5 Flash').trim();

  if (action === 'split') {
    const p1 = obj.split?.part1 || obj.part1;
    const p2 = obj.split?.part2 || obj.part2;
    if (!p1 || typeof p1 !== 'object' || !p2 || typeof p2 !== 'object') {
      return {
        valid: false,
        error: 'Split response schema invalid: missing part1 and part2 slide objects.',
      };
    }
    const p1Title = String(p1.title ?? '').trim();
    const p2Title = String(p2.title ?? '').trim();
    const p1Content = normalizeStringArray(p1.content);
    const p2Content = normalizeStringArray(p2.content);

    if (!p1Title || p1Content.length === 0 || !p2Title || p2Content.length === 0) {
      return {
        valid: false,
        error: 'Split response schema invalid: part1 and part2 must each include a title and content array.',
      };
    }

    return {
      valid: true,
      data: {
        action,
        engineUsed,
        split: {
          part1: {
            title: p1Title,
            content: p1Content,
            speakerNotes: typeof p1.speakerNotes === 'string' ? p1.speakerNotes.trim() : undefined,
            callout: typeof p1.callout === 'string' ? p1.callout.trim() : undefined,
          },
          part2: {
            title: p2Title,
            content: p2Content,
            speakerNotes: typeof p2.speakerNotes === 'string' ? p2.speakerNotes.trim() : undefined,
            callout: typeof p2.callout === 'string' ? p2.callout.trim() : undefined,
          },
        },
        summaryToast: typeof obj.summaryToast === 'string' ? obj.summaryToast : undefined,
      },
    };
  }

  const slideContainer = obj.slide && typeof obj.slide === 'object' ? obj.slide : obj;
  const title = String(slideContainer.title ?? '').trim();
  const content = normalizeStringArray(slideContainer.content);
  const speakerNotes =
    typeof slideContainer.speakerNotes === 'string'
      ? slideContainer.speakerNotes.trim()
      : undefined;
  const callout =
    typeof slideContainer.callout === 'string' ? slideContainer.callout.trim() : undefined;

  if (!title) {
    return { valid: false, error: 'Response schema invalid: missing non-empty slide title.' };
  }
  if (content.length === 0) {
    return { valid: false, error: 'Response schema invalid: content array cannot be empty.' };
  }
  if (action === 'qa_notes' && (!speakerNotes || speakerNotes.length < 15)) {
    return {
      valid: false,
      error: 'Response schema invalid: Speaker Q&A action requires non-empty speakerNotes.',
    };
  }

  return {
    valid: true,
    data: {
      action,
      engineUsed,
      slide: {
        title,
        content,
        speakerNotes,
        callout,
      },
      summaryToast: typeof obj.summaryToast === 'string' ? obj.summaryToast : undefined,
    },
  };
}

/**
 * Compares the validated response with the existing slide to verify that content actually changed.
 */
export function hasSlideContentChanged(
  oldSlide: {
    title?: string;
    content?: SlideContentItem[];
    speakerNotes?: string;
    callout?: string;
  },
  validated: CopilotValidatedResponse
): boolean {
  if (validated.action === 'split' && validated.split) {
    return true;
  }
  if (!validated.slide) {
    return false;
  }

  const oldTitle = String(oldSlide.title ?? '').trim();
  const newTitle = String(validated.slide.title ?? '').trim();
  if (oldTitle !== newTitle) return true;

  const oldContent = normalizeStringArray(oldSlide.content);
  const newContent = normalizeStringArray(validated.slide.content);
  if (oldContent.length !== newContent.length) return true;
  for (let i = 0; i < oldContent.length; i++) {
    if (oldContent[i] !== newContent[i]) return true;
  }

  if (validated.slide.speakerNotes !== undefined) {
    const oldNotes = String(oldSlide.speakerNotes ?? '').trim();
    const newNotes = String(validated.slide.speakerNotes ?? '').trim();
    if (oldNotes !== newNotes) return true;
  }

  return false;
}

export function getEngineDisplayName(modelId: AIModelEngine | string): string {
  switch (modelId) {
    case 'gemini-2.5-pro':
      return 'Gemini 2.5 Pro';
    case 'claude-3.7-sonnet':
      return 'Claude 3.7 Sonnet';
    case 'deepseek-r1':
      return 'DeepSeek R1';
    case 'gemini-2.5-flash':
    default:
      return 'Gemini 2.5 Flash';
  }
}

export async function requestCopilotActionFromServer(params: {
  slideId: number;
  action: CopilotActionType;
  instruction?: string;
  model: AIModelEngine;
  topic: string;
  slide: {
    id: number;
    title: string;
    content: SlideContentItem[];
    speakerNotes?: string;
    type?: string;
    callout?: string;
  };
}): Promise<CopilotValidatedResponse> {
  const engineName = getEngineDisplayName(params.model);

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error(
      `${engineName} error: Network connection is offline. Your slide was kept unchanged.`
    );
  }

  let response: Response;
  try {
    response = await fetch('/api/copilot-action', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        slideId: params.slideId,
        action: params.action,
        instruction: params.instruction || '',
        model: params.model,
        engineName,
        topic: params.topic,
        slide: {
          id: params.slide.id,
          title: params.slide.title,
          content: normalizeStringArray(params.slide.content),
          speakerNotes: params.slide.speakerNotes || '',
          type: params.slide.type || 'content',
          callout: params.slide.callout || '',
        },
      }),
    });
  } catch (err: any) {
    throw new Error(
      `${engineName} network error: Failed to reach AI Copilot server (${
        err?.message || 'Connection failed'
      }).`
    );
  }

  if (!response.ok) {
    let serverMsg = `HTTP ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson?.error) serverMsg = errJson.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(`${engineName} request failed: ${serverMsg}`);
  }

  let rawData: unknown;
  try {
    rawData = await response.json();
  } catch {
    throw new Error(`${engineName} returned invalid JSON.`);
  }

  const validation = validateCopilotResponseSchema(rawData, params.action);
  if (!validation.valid) {
    throw new Error(`${engineName} validation failed: ${validation.error}`);
  }

  return validation.data;
}
