import type { Slide } from '../store/slideStore';

export const MAX_UNDO_HISTORY = 10;

export type UndoActionCategory = 'content' | 'layout' | 'slide' | 'theme';

export interface UndoHistoryEntry {
  id: string;
  label: string;
  category: UndoActionCategory;
  timestamp: number;
  slides: Slide[];
  currentSlide: number;
  topic: string;
  selectedTemplate: string;
}

export interface UndoSnapshotInput {
  label: string;
  category: UndoActionCategory;
  slides: Slide[];
  currentSlide: number;
  topic: string;
  selectedTemplate: string;
}

/**
 * Deeply clones a slide array so in-place or subsequent updates never mutate
 * historical snapshots stored in the undo stack.
 */
export function cloneSlidesSnapshot(slides: Slide[]): Slide[] {
  if (!Array.isArray(slides)) return [];
  return slides.map((slide) => ({
    ...slide,
    content: Array.isArray(slide.content)
      ? slide.content.map((item) =>
          typeof item === 'object' && item !== null ? { ...item } : item
        )
      : [],
    cards: Array.isArray(slide.cards)
      ? slide.cards.map((card) => ({ ...card }))
      : undefined,
    chartData: Array.isArray(slide.chartData)
      ? slide.chartData.map((point) => ({ ...point }))
      : undefined,
  }));
}

/**
 * Pushes a new pre-mutation snapshot onto the undo stack and enforces a strict
 * FIFO cap of `maxEntries` (default: 10).
 */
export function pushUndoSnapshot(
  history: UndoHistoryEntry[],
  snapshot: UndoSnapshotInput,
  maxEntries: number = MAX_UNDO_HISTORY
): UndoHistoryEntry[] {
  const safeHistory = Array.isArray(history) ? history : [];
  const entry: UndoHistoryEntry = {
    id: `undo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label: snapshot.label || 'Editor change',
    category: snapshot.category || 'content',
    timestamp: Date.now(),
    slides: cloneSlidesSnapshot(snapshot.slides),
    currentSlide: snapshot.currentSlide,
    topic: snapshot.topic,
    selectedTemplate: snapshot.selectedTemplate,
  };

  const next = [...safeHistory, entry];
  if (next.length > maxEntries) {
    return next.slice(next.length - maxEntries);
  }
  return next;
}

/**
 * Pops the most recent snapshot (LIFO) from the undo stack.
 */
export function popUndoSnapshot(history: UndoHistoryEntry[]): {
  entry: UndoHistoryEntry | null;
  remaining: UndoHistoryEntry[];
} {
  if (!Array.isArray(history) || history.length === 0) {
    return { entry: null, remaining: [] };
  }
  const entry = history[history.length - 1];
  const remaining = history.slice(0, history.length - 1);
  return {
    entry: {
      ...entry,
      slides: cloneSlidesSnapshot(entry.slides),
    },
    remaining,
  };
}
