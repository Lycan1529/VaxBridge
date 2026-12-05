/*
 * The booklet timeline as the shared timeline contract sees it (integration/booklet-timeline.mjs, Codex-owned,
 * copied unchanged from 74c39be). This file only MAPS the review screen's rows onto that contract and replays the
 * pharmacist's recorded actions through it; the contract decides what may be handed to the assessment.
 * No clinical logic here; nothing is stored.
 */
import { createTimelineReview, type TimelineHandoff, type TimelineInputEntry, type TimelinePage, type TimelineCategory } from '../../../../integration/booklet-timeline.mjs';
import type { BookletState, Photo, ReviewEntry } from '../../state';
import { categoriesOf } from './review';

/** The pages of all photos: a spread is two pages (left, right). Page ids are stable for the consultation. */
export function pagesOf(photos: Photo[]): { id: string; photo: Photo; half: number; index: number }[] {
  return photos.flatMap(p => (p.spread ? [0, 1] : [0]).map(half => ({ id: `photo${p.id}-${half}`, photo: p, half }))).map((x, i) => ({ ...x, index: i + 1 }));
}
export const pageId = (photoId: number | null | undefined, half: number | null | undefined) => (photoId == null || half == null ? null : `photo${photoId}-${half}`);

const doc = (v: ReviewEntry['verified']) => (v ?? 'unknown') as TimelineInputEntry['documentation'];
/** Unreadable stays false; a line with text read from it counts as legible (an uncertain reading is checked on the crop by
 * the pharmacist before confirming); no text at all is unresolved. */
const legible = (l: ReviewEntry['legible'], text: string) => (l === false ? false : text.trim() ? true : null);
const reason = (e: ReviewEntry) => e.readBy === 'claude' ? 'read by the cross-check reader (Claude) from the photo'
  : e.readBy === 'device' ? 'read on the device (OCR line) from the photo' : e.readBy === 'pharmacist' ? 'typed by the pharmacist from the booklet' : 'demo transcription';

function input(e: ReviewEntry): TimelineInputEntry {
  const o = e.original;
  return {
    id: `entry-${e.id}`, confidence: e.confidence ?? null,
    display_label: o.product || o.raw || '', vaccine_categories: categoriesOf(o.product) as TimelineCategory[], date: o.date || null, product: o.product,
    documentation: doc(o.verified), legible: legible(o.legible, o.raw || o.product),
    source: { page_id: pageId(o.photoId, o.photoPage), raw_text: o.raw, creation_reason: reason(e), bbox: o.box ?? null },
  };
}

/**
 * Builds the contract's review for this booklet from the original readings and replays every recorded correction
 * and review action in time order. If an action is refused by the contract, that row stays unresolved and the reason
 * is returned (the handoff is then blocked by the contract itself).
 */
export function replay(b: BookletState, sessionId: string) {
  const pages: TimelinePage[] = pagesOf(b.photos).map(p => ({ page_id: p.id, document_id: `booklet-${b.id}`, page_index: p.index, asset_ref: `memory:${p.id}` }));
  const t = createTimelineReview({ session_id: sessionId, extraction_id: `booklet-${b.id}`, pages, entries: b.entries.map(input) });
  const refused: Record<number, string> = {};
  for (const e of b.entries) {
    const id = `entry-${e.id}`;
    const steps = [...e.corrections.map(c => ({ at: c.at, edit: c })), ...e.actions.map(a => ({ at: a.at, action: a }))]
      .sort((x, y) => x.at.localeCompare(y.at) || ('edit' in x ? -1 : 1));
    try {
      for (const s of steps) {
        if ('edit' in s && s.edit) {
          const { before, after, by } = s.edit;
          const patch: Record<string, unknown> = {};
          if (after.date !== before.date) patch.date = after.date || null;
          if (after.product !== before.product) { patch.product = after.product; patch.display_label = after.product; patch.vaccine_categories = categoriesOf(after.product); }
          if (after.verified !== before.verified) patch.documentation = doc(after.verified);
          if (legible(after.legible, e.original.raw || after.product) !== legible(before.legible, e.original.raw || before.product)) patch.legible = legible(after.legible, e.original.raw || after.product);
          if (after.box !== before.box || after.photoPage !== before.photoPage || after.photoId !== before.photoId) { patch.bbox = after.box ?? null; patch.page_id = pageId(after.photoId, after.photoPage); }
          if (Object.keys(patch).length) t.edit(id, patch as never, { at: s.at, initials: by || null });
        } else if ('action' in s && s.action) {
          t.review(id, { state: s.action.state, at: s.at, initials: s.action.by || null, notes: s.action.notes });
        }
      }
    } catch (err) {
      refused[e.id] = (err as Error).message;
    }
  }
  return { timeline: t, refused };
}

/** The handoff for this booklet: only confirmed/corrected, traceable entries; any unresolved row blocks it. */
export function handoff(b: BookletState, sessionId: string, assessmentDate: string): { result: TimelineHandoff; refused: Record<number, string> } {
  const { timeline, refused } = replay(b, sessionId);
  try {
    const result = timeline.prepareHandoff({ session_id: sessionId, revision: timeline.snapshot().revision, assessment_date: assessmentDate });
    return { result, refused };
  } finally {
    timeline.endSession(); // a fresh handle per handoff: nothing is kept beyond this call
  }
}

/** Contract entry id → screen row id. */
export const rowId = (entryId: string) => Number(entryId.replace(/^entry-/, ''));
