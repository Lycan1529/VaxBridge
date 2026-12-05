import { describe, expect, it } from 'vitest';
import type { BookletState, Photo } from '../../state';
import { blockers, categoriesOf, corrected, fromPhoto, fromReader, reviewed } from './review';
import { handoff, pagesOf } from './timelineHandoff';

const photo: Photo = { id: 1, url: 'blob:x', width: 2000, height: 1400, spread: true };
const box = { x: 0.1, y: 0.4, width: 0.5, height: 0.05 };
const at = (n: number) => new Date(Date.UTC(2026, 11, 5, 10, 0, n)).toISOString();
const book = (entries: BookletState['entries'], photos: Photo[] = [photo]): BookletState =>
  ({ id: 7, source: 'empty', label: '', birthDate: '1980-01-01', entries, photoUrl: null, photo: null, photos, handoff: null });

describe('timeline mapping onto the shared timeline contract', () => {
  it('a spread is two pages; categories come from the engine\'s antigens', () => {
    expect(pagesOf([photo]).map(p => [p.id, p.index])).toEqual([['photo1-0', 1], ['photo1-1', 2]]);
    expect(categoriesOf('Boostrix')).toEqual(['dtp_polio_booster']);
    expect(categoriesOf('Priorix')).toEqual([]); // MMR is not one of the eight
    expect(categoriesOf('Twinrix')).toEqual([]);
  });

  it('only confirmed rows with a real region on a real page are handed over; rejected rows are excluded', () => {
    const [a, b] = fromPhoto([
      { date: '2015-04-03', product: 'FSME-Immun', raw: '3.4.15 FSME-Immun', verified: 'stamp', legible: 'uncertain', photoPage: 0, photoY: 0.4, box, confidence: 0.82 },
      { date: '2016-01-19', product: 'Priorix', raw: '19.1.16 Priorix', verified: 'stamp', legible: 'uncertain', photoPage: 1, photoY: 0.5, box, confidence: null },
    ], 1, 'device');
    const out = handoff(book([reviewed(a, 'confirmed', 'AB', at(1)), reviewed(b, 'rejected', '', at(2), 'MMR, not assessed')]), 's1', '2026-12-05');
    expect(out.refused).toEqual({});
    expect(out.result.ready_for_assessment).toBe(true);
    expect(out.result.history.map(h => [h.date, h.product, h.verified])).toEqual([['2015-04-03', 'FSME-Immun', 'stamp']]);
    expect(out.result.exclusions).toEqual([{ entry_id: `entry-${b.id}`, reasons: ['REJECTED'], review_state: 'rejected' }]);
    expect(out.result.review_metadata.find(e => e.id === `entry-${b.id}`)?.review?.notes).toBe('MMR, not assessed');
    expect(out.result.clinical_approval).toBe('not_approved');
  });

  it('a row without a region cannot be confirmed; marking the region is a correction, then "corrected" hands over', () => {
    const [a] = fromPhoto([{ date: '2015-04-03', product: 'FSME-Immun', raw: '3.4.15 FSME-Immun', verified: 'stamp', legible: true, photoPage: 0, photoY: null, box: null }], 1, 'claude');
    expect(blockers(a, true)).toEqual(['region']);
    expect(blockers(a, false)).toEqual([]); // typed demo transcription: no image to point to
    // forced through anyway: the contract refuses it and the handoff stays blocked
    const forced = handoff(book([{ ...reviewed(a, 'confirmed', '', at(1)) }]), 's2', '2026-12-05');
    expect(forced.refused[a.id]).toMatch(/SOURCE_REGION_MISSING/);
    expect(forced.result.ready_for_assessment).toBe(false);
    expect(forced.result.history).toEqual([]);
    const marked = corrected(a, { date: a.date, product: a.product, verified: a.verified, photoId: 1, photoPage: 0, box }, 'AB', at(2), true, false);
    expect(marked.state).toBe('needs_review');
    const done = reviewed(marked, 'confirmed', 'AB', at(3));
    expect(done.state).toBe('corrected'); // a correction is never hidden as a plain confirmation
    const out = handoff(book([done]), 's3', '2026-12-05');
    expect(out.refused).toEqual({});
    expect(out.result.ready_for_assessment).toBe(true);
    expect(out.result.review_metadata[0].review_state).toBe('corrected');
    expect(out.result.review_metadata[0].corrections).toHaveLength(1);
  });

  it('any unresolved row (unclear, information missing, needs review) blocks the whole history handoff', () => {
    const rows = fromPhoto([
      { date: '2015-04-03', product: 'FSME-Immun', raw: 'a', verified: 'stamp', legible: true, photoPage: 0, photoY: 0.4, box },
      { date: '2016', product: 'FSME-Immun', raw: 'b', verified: 'stamp', legible: true, photoPage: 0, photoY: 0.5, box },
    ], 1, 'device');
    expect(rows[1].state).toBe('information_missing');
    const out = handoff(book([reviewed(rows[0], 'confirmed', '', at(1)), rows[1]]), 's4', '2026-12-05');
    expect(out.result.ready_for_assessment).toBe(false);
    expect(out.result.has_unresolved).toBe(true);
    expect(out.result.history).toEqual([]);
  });

  it('every row rejected: no documented vaccination found, with the absence-of-evidence warning', () => {
    const [a] = fromPhoto([{ date: '2015-04-03', product: 'FSME-Immun', raw: 'a', verified: 'stamp', legible: true, photoPage: 0, photoY: 0.4, box }], 1, 'device');
    const out = handoff(book([reviewed(a, 'rejected', '', at(1))]), 's5', '2026-12-05');
    expect(out.result.no_documented_vaccination_found).toBe(true);
    expect(out.result.warnings).toEqual(['ABSENCE_OF_EVIDENCE_IS_NOT_ABSENCE_OF_VACCINATION']);
  });

  it('a typed demo transcription starts in the contract\'s initial states', () => {
    const rows = fromReader([{ date: '1968', product: 'Tetanus', verified: 'patient_report' }, { date: '2010-03-16', product: 'Revaxis', verified: 'stamp' }, { date: '2013', product: '', legible: false }]);
    expect(rows.map(r => r.state)).toEqual(['information_missing', 'needs_review', 'information_missing']);
    expect(rows.every(r => r.review === 'pending')).toBe(true);
  });
});
