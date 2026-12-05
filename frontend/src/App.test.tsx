import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { readBookletPhoto } from './features/booklet/ocr';

// OCR runs in a Web Worker in the browser; in tests it is replaced by fixed text lines.
vi.mock('./features/booklet/ocr', () => ({
  readBookletPhoto: vi.fn(async () => ['Impfausweis Tetanus', '14.09.2006 Boostrix Polio', '?.06.2013 Dukor.. 2x']),
  warmUpOcr: vi.fn(),
  isSpread: (w: number, h: number) => w > h * 1.2,
}));

const verdicts = () => Array.from(document.querySelectorAll<HTMLElement>('[data-verdict]')).map(e => e.dataset.verdict);
const layersOf = (vaccine: string) => Array.from(document.querySelectorAll<HTMLElement>(`[aria-labelledby="v-${vaccine}"] [data-layer]`)).map(e => `${e.dataset.layer}=${e.dataset.value}`);
const card = (vaccine: string) => document.querySelector<HTMLElement>(`[aria-labelledby="v-${vaccine}"]`)!;
const recordAll = () => { answer(/Schwanger/, 'Nein'); answer(/Immun/, 'Nein'); answer(/Impfausweis/, 'Nein'); fireEvent.click(screen.getByRole('button', { name: 'Keine bekannt' })); };

function gskExample() {
  render(<App initialView="workspace" />);
  fireEvent.change(screen.getByLabelText('Datum'), { target: { value: '2027-01-15' } });
  fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '55' } });
  fireEvent.click(screen.getByRole('button', { name: 'Grippe (Influenza)' }));
  fireEvent.click(screen.getByRole('button', { name: /Herpes Zoster/ }));
}
/** Confirm a timeline row if it can be confirmed, else mark it "does not count" (the pharmacist's two ways to close a row). */
const closeRow = (row: HTMLElement) => {
  const c = within(row).queryByRole('button', { name: 'Bestätigen' }) as HTMLButtonElement | null;
  fireEvent.click(c && !c.disabled ? c : within(row).getByRole('button', { name: 'Zählt nicht' }));
};
const answer = (group: RegExp, option: string) => fireEvent.click(within(screen.getByRole('radiogroup', { name: group })).getByRole('radio', { name: option }));

describe('counter assistant (prototype: rules approved for prototype testing by GSK)', () => {
  it('asks instead of guessing while safety questions are open (GSK example 55, flu + shingles)', () => {
    gskExample();
    expect(verdicts()).toEqual(['NEED_INFO', 'NEED_INFO']);
    expect(screen.getByText('2/6')).toBeInTheDocument();
  });

  it('answers the GSK example once everything is recorded, with sources and who approved the rules', () => {
    gskExample();
    recordAll();
    expect(verdicts()).toEqual(['GIVE_SELFPAY', 'NOT_RECOMMENDED']);
    expect(layersOf('influenza')).toEqual(['recommended=optional', 'covered=no', 'canton=allowed', 'doctor=no']);
    expect(within(card('influenza')).getByText(/Für Prototyp-Tests freigegeben von GSK am 05\.12\.2026/)).toBeInTheDocument();
    expect(within(card('influenza')).getAllByRole('group').length + card('influenza').querySelectorAll('.cite').length).toBeGreaterThan(0);
    // once complete, the overview with all details opens by itself
    expect(screen.getByRole('tab', { name: 'Patienten-Info' })).toHaveAttribute('aria-selected', 'true');
    // the canton's own conditions are shown openly on the card, at the canton row, not folded away
    const cond = within(card('influenza')).getByTestId('canton-conditions');
    expect(cond.closest('[data-layer="canton"]')).not.toBeNull();
    expect(cond).toHaveTextContent(/Vor dem Impfen prüfen \(Bedingungen ZH\).*autoimmune disease/);
    // the counter keeps one line per vaccine, without the sources
    fireEvent.click(screen.getByRole('button', { name: 'Zurück zum Schalter' }));
    expect(screen.getByText('6/6')).toBeInTheDocument();
    expect(card('influenza')).toHaveClass('compact');
    expect(card('influenza').querySelector('[data-layer]')).toBeNull();
    // it does not jump to the overview again for the same person
    expect(screen.getByRole('tab', { name: /Schalter/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('one changed fact changes the answer: a flu risk condition makes it covered; pregnancy sends to the doctor', () => {
    gskExample();
    recordAll();
    fireEvent.click(screen.getByRole('tab', { name: /Schalter/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Grippe-Risikoerkrankung' }));
    expect(verdicts()[0]).toBe('GIVE_COVERED');
    answer(/Schwanger/, 'Ja');
    expect(verdicts()[0]).toBe('REFER_DOCTOR');
  });

  it('shows the same answers in German, French, English and Italian', () => {
    gskExample();
    recordAll();
    const de = verdicts();
    for (const [l, lang] of [['FR', 'fr'], ['EN', 'en'], ['IT', 'it']] as const) {
      fireEvent.click(screen.getByRole('button', { name: /^(Sprache|Langue|Language|Lingua):/ }));
      fireEvent.click(screen.getByRole('menuitemradio', { name: { FR: 'Français', EN: 'English', IT: 'Italiano' }[l] }));
      expect(document.documentElement.lang).toBe(lang);
      expect(verdicts()).toEqual(de);
    }
  });

  it('asks the engine follow-up question in the result column and uses the answer', () => {
    gskExample();
    answer(/Schwanger/, 'Nein'); answer(/Immun/, 'Nein'); answer(/Impfausweis/, 'Nein');
    const q = within(screen.getByRole('group', { name: /Offene Fragen/ }));
    expect(q.getByText(/Grippe-Risikoerkrankungen/)).toBeInTheDocument();
    q.getByRole('button', { name: 'Nein' }).click();
  });

  it('fills age, canton and vaccines from one typed line', () => {
    render(<App initialView="workspace" />);
    fireEvent.change(screen.getByLabelText('Schnelleingabe'), { target: { value: '66, Grippe + Zoster, NE' } });
    expect(screen.getByText(/Erkannt: Alter 66 · NE · Grippe/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Übernehmen' }));
    expect(screen.getByRole('spinbutton')).toHaveValue(66);
    expect(screen.getByRole('combobox', { name: 'Kanton' })).toHaveValue('NE');
    expect(document.querySelectorAll('[data-verdict]')).toHaveLength(2);
  });

  it('"New person" wipes the consultation', () => {
    gskExample();
    fireEvent.click(screen.getByRole('button', { name: 'Neue Person' }));
    expect(verdicts()).toEqual([]);
    expect(screen.getByRole('spinbutton')).toHaveValue(null);
  });
});

describe('booklet review', () => {
  function openBooklet(id: string) {
    render(<App initialView="workspace" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Impfausweis' }), { target: { value: id } });
  }
  const rows = () => Array.from(document.querySelectorAll<HTMLElement>('ol.timeline > li'));

  it('shows the entries as a timeline in date order; initials are optional and recorded when given', () => {
    openBooklet('B1');
    expect(screen.getByRole('heading', { name: 'Impfverlauf prüfen' })).toBeInTheDocument();
    expect(screen.getByTestId('no-images')).toHaveTextContent('Kein Foto');
    const dates = rows().map(r => r.querySelector('.tl-date')!.textContent);
    expect(dates.slice(0, 3)).toEqual(['16.06.1992', '20.08.1992', '22.10.1992']);
    expect(dates.indexOf('28.05.1993')).toBeLessThan(dates.indexOf('05.11.1993')); // MMR sorted in among the others
    fireEvent.click(within(rows()[0]).getByRole('button', { name: 'Bestätigen' }));
    expect(rows()[0].dataset.review).toBe('confirmed');
    expect(within(rows()[0]).getByTestId('tl-state')).toHaveTextContent('Bestätigt');
    fireEvent.change(screen.getByLabelText('Prüfende Person (Kürzel)'), { target: { value: 'AB' } });
    fireEvent.click(within(rows()[1]).getByRole('button', { name: 'Unklar' }));
    expect(rows()[1].dataset.state).toBe('unclear');
    expect(rows()[1].dataset.review).toBe('pending'); // unclear is not history
    fireEvent.click(within(rows()[1]).getByRole('button', { name: 'Quelle' }));
    expect(rows()[1].querySelector('.trace')!.textContent).toMatch(/Unklar \(von AB\)/);
  });

  it('a line outside the 8 assessed vaccines, or with only a year, cannot be confirmed: the reason is shown', () => {
    openBooklet('B4');
    const y1996 = rows().find(r => /1996/.test(r.textContent ?? ''))!;
    expect(within(y1996).getByRole('button', { name: 'Bestätigen' })).toBeDisabled();
    expect(within(y1996).getByTestId('tl-blockers')).toHaveTextContent('Datum unvollständig');
    expect(y1996.dataset.state).toBe('information_missing');
    const twinrix = rows().find(r => /Twinrix 720/.test(r.textContent ?? ''))!;
    expect(within(twinrix).getByTestId('tl-blockers')).toHaveTextContent('Keine der 8 geprüften Impfungen');
  });

  it('"information missing" holds the hand-over back; only confirmed and corrected lines go on', () => {
    openBooklet('B4');
    for (const row of rows()) closeRow(row);
    fireEvent.click(within(rows().find(r => /1996/.test(r.textContent ?? ''))!).getByRole('button', { name: 'Unklar' }));
    expect(screen.queryByRole('button', { name: /Schalter-Assistenten verwenden/ })).toBeNull();
    expect(screen.getByText(/müssen geprüft werden/)).toBeInTheDocument();
  });

  it('every line rejected: "no documented vaccination found", and absence of evidence is not absence of vaccination', () => {
    openBooklet('B2');
    for (const row of rows()) fireEvent.click(within(row).getByRole('button', { name: 'Zählt nicht' }));
    expect(screen.getByTestId('none-found')).toHaveTextContent('Keine dokumentierte Impfung gefunden');
    expect(screen.getByTestId('none-found')).toHaveTextContent('beweisen nicht');
    expect(screen.queryByRole('button', { name: /Schalter-Assistenten verwenden/ })).toBeNull();
  });

  it('every line stays pending until confirmed or marked "does not count"; then it can be used, with no status shown here', () => {
    openBooklet('B4');
    fireEvent.change(screen.getByLabelText('Prüfende Person (Kürzel)'), { target: { value: 'AB' } });
    expect(screen.getByText(/müssen geprüft werden/)).toBeInTheDocument();
    for (const row of rows()) closeRow(row);
    expect(screen.getByText('Alle Einträge sind geprüft.')).toBeInTheDocument();
    expect(document.querySelector('[data-status]')).toBeNull();          // no native status table
    expect(rows().every(r => r.dataset.review !== 'pending')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /Schalter-Assistenten verwenden/ }));
    expect(document.querySelector('.banner')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /FSME/ }));
    answer(/Schwanger/, 'Nein'); answer(/Immun/, 'Nein');
    fireEvent.click(screen.getByRole('button', { name: 'Keine bekannt' }));
    expect(card('tbe').dataset.verdict).toBe('GIVE_SELFPAY');
  });

  it('keeps the original reading and records a correction with initials', () => {
    openBooklet('B3');
    fireEvent.change(screen.getByLabelText('Prüfende Person (Kürzel)'), { target: { value: 'CD' } });
    const row = () => rows().find(r => /Tetanus/.test(r.textContent ?? ''))!;
    fireEvent.click(within(row()).getByRole('button', { name: 'Korrigieren' }));
    fireEvent.change(within(row()).getByLabelText('Datum'), { target: { value: '01.06.1968' } });
    fireEvent.click(within(row()).getByRole('button', { name: 'Korrektur bestätigen' }));
    expect(row().textContent).toMatch(/Ursprünglich gelesen1968 · Tetanus/);
    expect(row().querySelector('.trace')!.textContent).toMatch(/Korrigieren \(von CD\): 1968 · Tetanus → 1968-06-01 · Tetanus/);
    // a patient report has no stamp: even with the date corrected the line is not confirmed (the correction is kept)
    expect(row().dataset.state).toBe('needs_review');
    expect(within(row()).getByTestId('tl-blockers')).toHaveTextContent('Stempel/Unterschrift nicht erfasst');
  });

  it('a corrected line that has nothing left open becomes "corrected" (separate from "confirmed")', () => {
    openBooklet('B1');
    const row = () => rows().find(r => /2017/.test(r.textContent ?? ''))!;
    fireEvent.click(within(row()).getByRole('button', { name: 'Korrigieren' }));
    fireEvent.change(within(row()).getByLabelText('Datum'), { target: { value: '23.05.2017' } });
    fireEvent.click(within(row()).getByRole('button', { name: 'Korrektur bestätigen' }));
    const r = rows().find(x => /23\.05\.2017/.test(x.textContent ?? ''))!;
    expect(r.dataset.state).toBe('corrected');
    expect(r.dataset.review).toBe('confirmed');
  });
});

describe('handed-over history stays in step with the booklet (RT11)', () => {
  it('a row rejected after the hand-off no longer reaches the counter', () => {
    render(<App initialView="workspace" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Impfausweis' }), { target: { value: 'B4' } });
    fireEvent.change(screen.getByLabelText('Prüfende Person (Kürzel)'), { target: { value: 'AB' } });
    const rows = () => Array.from(document.querySelectorAll<HTMLElement>('ol.timeline > li'));
    for (const row of rows()) closeRow(row);
    fireEvent.click(screen.getByRole('button', { name: /Schalter-Assistenten verwenden/ }));
    fireEvent.click(screen.getByRole('button', { name: /FSME/ }));
    answer(/Schwanger/, 'Nein'); answer(/Immun/, 'Nein');
    fireEvent.click(screen.getByRole('button', { name: 'Keine bekannt' }));
    const before = card('tbe').textContent;
    // back to the booklet: both Encepur doses now "do not count"
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    for (const r of rows().filter(r => /Encepur/.test(r.textContent ?? ''))) fireEvent.click(within(r).getByRole('button', { name: 'Zählt nicht' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Schalter-Assistent' }));
    expect(card('tbe').textContent).not.toBe(before);
  });

  it('when the booklet holds the answers back, the counter says why and leads back to the booklet', () => {
    render(<App initialView="workspace" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Impfausweis' }), { target: { value: 'B1' } });
    fireEvent.change(screen.getByLabelText('Geburtsdatum'), { target: { value: '' } }); // as after a scan with no birth date read
    fireEvent.change(screen.getByLabelText('Prüfende Person (Kürzel)'), { target: { value: 'AB' } });
    for (const row of Array.from(document.querySelectorAll<HTMLElement>('ol.timeline > li'))) closeRow(row);
    fireEvent.click(screen.getByRole('button', { name: /Schalter-Assistenten verwenden/ }));
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '34' } });
    fireEvent.click(screen.getByRole('button', { name: /Zeckenenzephalitis|FSME/ }));
    answer(/Schwanger/, 'Nein'); answer(/Immun/, 'Nein');
    fireEvent.click(screen.getByRole('button', { name: 'Keine bekannt' }));
    const check = screen.getByTestId('booklet-check');
    expect(check).toHaveTextContent('Geburtsdatum fehlt');
    expect(card('tbe')).toHaveTextContent('Impfausweis zuerst prüfen'); // not "one more answer needed"
    fireEvent.click(within(check).getByRole('button', { name: 'Zum Impfausweis' }));
    fireEvent.change(screen.getByLabelText('Geburtsdatum'), { target: { value: '1992-03-14' } });
    fireEvent.click(screen.getByRole('tab', { name: 'Schalter-Assistent' }));
    expect(screen.queryByTestId('booklet-check')).toBeNull();
    expect(card('tbe').dataset.verdict).toBe('GIVE_SELFPAY'); // booster due since 19.01.2026, self-pay before 2027
    expect(within(card('tbe')).getByTestId('overdue')).toHaveTextContent('Überfällig seit 19.01.2026');
  });

  it('loading another booklet drops the handed-over history instead of keeping a stale copy', () => {
    render(<App initialView="workspace" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Impfausweis' }), { target: { value: 'B1' } });
    fireEvent.change(screen.getByLabelText('Prüfende Person (Kürzel)'), { target: { value: 'AB' } });
    for (const row of Array.from(document.querySelectorAll<HTMLElement>('ol.timeline > li'))) closeRow(row);
    fireEvent.click(screen.getByRole('button', { name: /Schalter-Assistenten verwenden/ }));
    expect(document.querySelector('.banner')).not.toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Impfausweis' }), { target: { value: 'B2' } });
    fireEvent.click(screen.getByRole('tab', { name: 'Schalter-Assistent' }));
    expect(document.querySelector('.banner')).toBeNull();
    expect(within(screen.getByRole('radiogroup', { name: /Impfausweis/ })).getByRole('radio', { name: 'Unbekannt' })).toHaveAttribute('aria-checked', 'true');
  });
});

describe('age and birth date', () => {
  it('a typed age that disagrees with the booklet birth date is flagged and age stays open until resolved (RT04)', () => {
    render(<App initialView="workspace" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Impfausweis' }), { target: { value: 'B1' } });
    fireEvent.change(screen.getByLabelText('Prüfende Person (Kürzel)'), { target: { value: 'AB' } });
    for (const row of Array.from(document.querySelectorAll<HTMLElement>('ol.timeline > li'))) closeRow(row);
    fireEvent.click(screen.getByRole('button', { name: /Schalter-Assistenten verwenden/ }));
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.change(screen.getByLabelText('Schnelleingabe'), { target: { value: '119' } });
    fireEvent.click(screen.getByRole('button', { name: 'Übernehmen' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/passt nicht zum Geburtsdatum/);
    fireEvent.click(screen.getByRole('button', { name: 'Grippe (Influenza)' }));
    expect(verdicts()).toEqual([]);   // no answer while the age is contradictory
    expect(screen.getByText(/Alter und Geburtsdatum widersprechen sich/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Geburtsdatum verwenden' }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(verdicts()).toHaveLength(1);
  });
});

describe('booklet photo reading', () => {
  it('discards a reading that finishes after "New person"', async () => {
    let finish!: (lines: { text: string; page: number; y: number }[]) => void;
    vi.mocked(readBookletPhoto).mockImplementationOnce(() => new Promise(r => { finish = r; }));
    render(<App initialView="workspace" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:photo');
    globalThis.URL.revokeObjectURL = vi.fn();
    fireEvent.change(screen.getByLabelText('Foto des Impfausweises'), { target: { files: [new File(['x'], 'b.png', { type: 'image/png' })] } });
    fireEvent.click(await screen.findByRole('button', { name: 'Foto lesen (auf dem Gerät)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Neue Person' }));
    await act(async () => { finish([{ text: '14.09.2006 Boostrix Polio', page: 0, y: 0.5 }]); });
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    expect(document.querySelectorAll('ol.timeline > li')).toHaveLength(0);
    expect(document.querySelector('figure.photo')).toBeNull();
  });

  it('turns photo text into pending rows with no invented stamp', async () => {
    render(<App initialView="workspace" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:photo');
    globalThis.URL.revokeObjectURL = vi.fn();
    const file = new File(['x'], 'booklet.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Foto des Impfausweises'), { target: { files: [file] } });
    fireEvent.click(await screen.findByRole('button', { name: 'Foto lesen (auf dem Gerät)' }));
    expect(await screen.findByText(/3 Zeile\(n\) erkannt/)).toBeInTheDocument();
    const rows = document.querySelectorAll<HTMLElement>('ol.timeline > li');
    expect(rows).toHaveLength(3);
    expect(Array.from(rows).every(r => within(r).queryByText('Aus Foto gelesen') && r.dataset.review === 'pending')).toBe(true);
    expect(Array.from(rows).some(r => within(r).queryByText('Ohne Stempel'))).toBe(false);
  });
});

describe('light and dark display', () => {
  it('switches the page between light and dark from the header (memory only)', () => {
    render(<App initialView="workspace" />);
    const group = screen.getByRole('radiogroup', { name: 'Darstellung' });
    fireEvent.click(within(group).getByRole('radio', { name: 'Dunkel' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(within(group).getByRole('radio', { name: 'Dunkel' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(within(group).getByRole('radio', { name: 'Hell' }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});

describe('timeline review with photos', () => {
  it('a photo row needs its place in the booklet: marked on the page, then confirmed as corrected and handed over through the timeline contract', async () => {
    render(<App initialView="workspace" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:photo');
    globalThis.URL.revokeObjectURL = vi.fn();
    fireEvent.change(screen.getByLabelText(/Impfausweis fotografieren/), { target: { files: [new File(['x'], 'p.jpg', { type: 'image/jpeg' })] } });
    expect(await screen.findByText(/3 Zeile\(n\) erkannt/)).toBeInTheDocument();
    expect(screen.queryByTestId('no-images')).toBeNull();
    const rows = () => Array.from(document.querySelectorAll<HTMLElement>('ol.timeline > li'));
    const boostrix = () => rows().find(r => /Boostrix/.test(r.textContent ?? ''))!;
    expect(within(boostrix()).getByRole('button', { name: 'Bestätigen' })).toBeDisabled();
    expect(within(boostrix()).getByTestId('tl-blockers')).toHaveTextContent('Stelle fehlt');
    // the reader saw no stamp: record it with a correction, then mark the place on the page
    fireEvent.click(within(boostrix()).getByRole('button', { name: 'Korrigieren' }));
    fireEvent.change(within(boostrix()).getByLabelText('Bestätigung'), { target: { value: 'stamp' } });
    fireEvent.click(within(boostrix()).getByRole('button', { name: 'Korrektur bestätigen' }));
    expect(boostrix().dataset.state).toBe('needs_review'); // the place is still missing
    fireEvent.click(within(boostrix()).getByRole('button', { name: 'Stelle markieren' }));
    const page = within(boostrix()).getByTestId('tl-page');
    fireEvent.pointerDown(page, { clientX: 0.1, clientY: 0.3, pointerId: 1 });
    fireEvent.pointerMove(page, { clientX: 0.7, clientY: 0.36, pointerId: 1 });
    fireEvent.pointerUp(page, { clientX: 0.7, clientY: 0.36, pointerId: 1 });
    expect(within(boostrix()).getByTestId('tl-crop')).toBeInTheDocument();
    expect(boostrix().textContent).toMatch(/von der Apotheke markiert/);
    // the source crop opens a zoomable full-page view at the marked place
    fireEvent.click(within(boostrix()).getByRole('button', { name: /Stelle im Impfausweis – Vergrössern/ }));
    const zoom = screen.getByTestId('tl-zoom');
    expect(zoom).toHaveTextContent('200 %');
    fireEvent.click(within(zoom).getByRole('button', { name: 'Hineinzoomen' }));
    expect(zoom).toHaveTextContent('250 %');
    fireEvent.click(within(zoom).getByRole('button', { name: 'Schliessen' }));
    expect(screen.queryByTestId('tl-zoom')).toBeNull();
    fireEvent.click(within(boostrix()).getByRole('button', { name: 'Bestätigen' }));
    expect(boostrix().dataset.state).toBe('corrected');
    for (const r of rows().filter(r => r !== boostrix())) fireEvent.click(within(r).getByRole('button', { name: 'Zählt nicht' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    fireEvent.click(screen.getByRole('button', { name: /Schalter-Assistenten verwenden/ }));
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    expect(screen.getByTestId('handoff-done')).toHaveTextContent('1 Einträge an die Beurteilung übergeben, 2 ausgeschlossen');
    expect(within(boostrix()).getByText('In Beurteilung verwendet')).toBeInTheDocument();
  });
});

describe('booklet camera', () => {
  it('opens the rear camera and reads each page straight away; every row stays pending', async () => {
    render(<App initialView="workspace" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:photo');
    globalThis.URL.revokeObjectURL = vi.fn();
    const camera = screen.getByLabelText(/Impfausweis fotografieren/) as HTMLInputElement;
    expect(camera.getAttribute('capture')).toBe('environment');
    expect(camera.accept).toBe('image/*');
    const calls = vi.mocked(readBookletPhoto).mock.calls.length;
    fireEvent.change(camera, { target: { files: [new File(['x'], 'page1.jpg', { type: 'image/jpeg' })] } });
    expect(await screen.findByText(/3 Zeile\(n\) erkannt/)).toBeInTheDocument();
    expect(vi.mocked(readBookletPhoto).mock.calls.length).toBe(calls + 1); // no extra "read" tap
    // a second page adds its rows to the first
    fireEvent.change(screen.getByLabelText(/Nächste Seite fotografieren/), { target: { files: [new File(['y'], 'page2.jpg', { type: 'image/jpeg' })] } });
    await screen.findByText(/3 Zeile\(n\) erkannt/);
    await act(async () => {});
    const rows = document.querySelectorAll<HTMLElement>('ol.timeline > li');
    expect(rows).toHaveLength(6);
    expect(Array.from(rows).every(r => r.dataset.review === 'pending')).toBe(true);
  });
});

describe('booklet pages read in parallel', () => {
  it('the next page can be photographed while the previous one is still being read; both pages are kept', async () => {
    const waiting: ((l: { text: string; page: number; y: number }[]) => void)[] = [];
    vi.mocked(readBookletPhoto).mockImplementationOnce(() => new Promise(r => { waiting.push(r); }))
      .mockImplementationOnce(() => new Promise(r => { waiting.push(r); }));
    render(<App initialView="workspace" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:photo');
    globalThis.URL.revokeObjectURL = vi.fn();
    const camera = () => screen.getByLabelText(/Impfausweis fotografieren|Nächste Seite fotografieren/) as HTMLInputElement;
    fireEvent.change(camera(), { target: { files: [new File(['x'], 'p1.jpg', { type: 'image/jpeg' })] } });
    expect(camera().disabled).toBe(false); // not locked while page 1 is read
    fireEvent.change(camera(), { target: { files: [new File(['y'], 'p2.jpg', { type: 'image/jpeg' })] } });
    await waitFor(() => expect(waiting).toHaveLength(2));
    await act(async () => { waiting[1]([{ text: '19.01.2016 FSME-Immun', page: 0, y: 0.5 }]); });
    expect(screen.getByText(/Foto wird gelesen/)).toBeInTheDocument(); // page 1 still being read
    await act(async () => { waiting[0]([{ text: '14.09.2006 Boostrix Polio', page: 0, y: 0.5 }]); });
    expect(await screen.findByText(/2 Zeile\(n\) erkannt/)).toBeInTheDocument();
    expect(document.querySelectorAll('ol.timeline > li')).toHaveLength(2);
  });
});

describe('booklet cross-check (Claude)', () => {
  it('shows the cross-check reading when it answers first and the device reader is still busy (no waiting for the slower reader)', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => url.endsWith('api/verify/status')
      ? new Response(JSON.stringify({ enabled: true, model: 'claude-opus-5-5' }))
      : new Response(JSON.stringify({ ok: true, model: 'claude-opus-5-5', birthDate: null, entries: [
        { date: '2021-03-02', product: 'Menveo', text: '02.03.21 Menveo', legible: true }] }))));
    vi.stubGlobal('createImageBitmap', async () => ({ width: 3000, height: 2000, close() {} }));
    const ctx = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage() {} } as never);
    const jpg = vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/jpeg;base64,QUJD');
    vi.mocked(readBookletPhoto).mockImplementationOnce(() => new Promise(() => {})); // the device never finishes
    try {
      render(<App initialView="workspace" />);
      fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
      globalThis.URL.createObjectURL = vi.fn(() => 'blob:photo');
      globalThis.URL.revokeObjectURL = vi.fn();
      await screen.findByText(/an einen KI-Dienst \(Anthropic\) übermittelt/);
      fireEvent.change(screen.getByLabelText(/Impfausweis fotografieren/), { target: { files: [new File(['x'], 'p.jpg', { type: 'image/jpeg' })] } });
      await waitFor(() => expect(document.querySelectorAll('ol.timeline > li')).toHaveLength(1), { timeout: 4000 });
      expect(screen.getByText(/02\.03\.2021/)).toBeInTheDocument();
      expect(screen.queryByText(/Foto wird gelesen/)).toBeNull(); // reading finished
      expect(screen.queryByTestId('scan-time')).toBeNull(); // no timing line
    } finally {
      vi.unstubAllGlobals(); ctx.mockRestore(); jpg.mockRestore();
    }
  });

  it('replaces a page the device misread with the cross-check reading, then reads later pages by cross-check alone; never confirms', async () => {
    const posts: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith('api/verify/status')) return new Response(JSON.stringify({ enabled: true, model: 'claude-opus-5-5' }));
      posts.push(String(init?.body));
      return new Response(JSON.stringify({ ok: true, model: 'claude-opus-5-5', birthDate: null, entries: [
        { date: '2006-09-14', product: 'Boostrix Polio', text: '14.09.06 Boostrix Polio', legible: true },
        { date: '2021-03-02', product: 'Menveo', text: '02.03.21 Menveo', legible: true },
      ] }));
    }));
    vi.stubGlobal('createImageBitmap', async () => ({ width: 3000, height: 2000, close() {} }));
    const ctx = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage() {} } as never);
    const jpg = vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/jpeg;base64,QUJD');
    try {
      render(<App initialView="workspace" />);
      fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
      globalThis.URL.createObjectURL = vi.fn(() => 'blob:photo');
      globalThis.URL.revokeObjectURL = vi.fn();
      // the photo hint says plainly that the photo is sent for the cross-check (the device-only sentence would be false)
      expect(await screen.findByText(/an einen KI-Dienst \(Anthropic\) übermittelt/)).toBeInTheDocument();
      expect(screen.queryByRole('checkbox')).toBeNull();
      fireEvent.change(screen.getByLabelText(/Impfausweis fotografieren/), { target: { files: [new File(['x'], 'p.jpg', { type: 'image/jpeg' })] } });
      // the device read 3 lines (one heading, one undated); the cross-check read 2: its reading is used
      await waitFor(() => expect(document.querySelectorAll('ol.timeline > li')).toHaveLength(2));
      expect(JSON.parse(posts[0])).toEqual({ image: 'QUJD', mediaType: 'image/jpeg' }); // the shape the laptop server reads
      const rows = () => Array.from(document.querySelectorAll<HTMLElement>('ol.timeline > li'));
      expect(rows()[0]).toHaveTextContent('Boostrix Polio');
      expect(rows()[0].querySelector('[data-second="agree"]')).not.toBeNull(); // both readers read this line the same
      expect(rows()[1]).toHaveTextContent('Menveo');
      expect(rows()[1]).toHaveTextContent('02.03.2021');
      expect(screen.queryByText(/Dukor/)).toBeNull(); // the misread line is gone
      expect(screen.queryByText(/Zweitprüfung|Claude/)).toBeNull(); // no AI branding or running/status lines
      expect(rows().every(r => r.dataset.review === 'pending')).toBe(true); // nothing is confirmed automatically
      // next page: the device reader is skipped, the cross-check alone reads it
      const ocrCalls = vi.mocked(readBookletPhoto).mock.calls.length;
      fireEvent.change(screen.getByLabelText(/Nächste Seite fotografieren/), { target: { files: [new File(['y'], 'p2.jpg', { type: 'image/jpeg' })] } });
      await waitFor(() => expect(rows()).toHaveLength(4));
      expect(vi.mocked(readBookletPhoto).mock.calls.length).toBe(ocrCalls);
      expect(posts).toHaveLength(2);
    } finally {
      vi.unstubAllGlobals(); ctx.mockRestore(); jpg.mockRestore();
    }
  });

  it('says so when the cross-check does not answer, and keeps the device rows', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => url.endsWith('api/verify/status')
      ? new Response(JSON.stringify({ enabled: true, model: 'claude-opus-5-5' }))
      : new Response(JSON.stringify({ ok: false, error: 'api_400' }), { status: 502 })));
    vi.stubGlobal('createImageBitmap', async () => ({ width: 3000, height: 2000, close() {} }));
    const ctx = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage() {} } as never);
    const jpg = vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/jpeg;base64,QUJD');
    try {
      render(<App initialView="workspace" />);
      fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
      globalThis.URL.createObjectURL = vi.fn(() => 'blob:photo');
      globalThis.URL.revokeObjectURL = vi.fn();
      await screen.findByText(/an einen KI-Dienst/);
      fireEvent.change(screen.getByLabelText(/Impfausweis fotografieren/), { target: { files: [new File(['x'], 'p.jpg', { type: 'image/jpeg' })] } });
      expect(await screen.findByTestId('cross-check-failed')).toHaveTextContent('api_400');
      expect(document.querySelectorAll('ol.timeline > li')).toHaveLength(3);
    } finally { vi.unstubAllGlobals(); ctx.mockRestore(); jpg.mockRestore(); }
  });

  it('without the laptop server (file:// or switched off) nothing changes and no photo is sent', async () => {
    const f = vi.fn(async (_url: string) => new Response(JSON.stringify({ enabled: false })));
    vi.stubGlobal('fetch', f);
    try {
      render(<App initialView="workspace" />);
      fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
      await act(async () => {});
      expect(screen.getByText(/nur auf diesem Gerät gelesen/)).toBeInTheDocument();
      expect(f.mock.calls.every(c => String(c[0]).endsWith('api/verify/status'))).toBe(true);
    } finally { vi.unstubAllGlobals(); }
  });
});

describe('30-second clock', () => {
  it('starts at the first input and stops when every vaccine has an answer', () => {
    render(<App initialView="workspace" />);
    const clock = () => document.querySelector<HTMLElement>('.timer')!;
    expect(clock().dataset.done).toBe('false');
    expect(clock()).toHaveTextContent('0 s');
    fireEvent.change(screen.getByLabelText('Datum'), { target: { value: '2027-01-15' } });
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '55' } });
    fireEvent.click(screen.getByRole('button', { name: 'Grippe (Influenza)' }));
    expect(clock().dataset.done).toBe('false');
    recordAll();
    expect(clock().dataset.done).toBe('true');
    expect(clock()).toHaveTextContent('fertig');
    fireEvent.click(screen.getByRole('button', { name: 'Neue Person' }));
    expect(clock().dataset.done).toBe('false');
    expect(clock()).toHaveTextContent('0 s');
  });
});

describe('patient explainer', () => {
  it('prints no answer while a question is open', () => {
    gskExample();
    fireEvent.click(screen.getByRole('tab', { name: 'Patienten-Info' }));
    expect(screen.getByText(/noch nicht vollständig/)).toBeInTheDocument();
    expect(screen.queryByText(/Kann heute in der Apotheke geimpft werden/)).toBeNull();
  });

  it('shows every vaccine in the overview; "Your options" explains only the possible ones in plain words', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    try {
      gskExample();
      recordAll();
      const overview = document.querySelector<HTMLElement>('.overview')!;
      expect(within(overview).getAllByRole('article')).toHaveLength(2);
      // the printed overview itself says prototype / not for patient care (header and footer are not printed)
      expect(screen.getByTestId('proto-label').closest('.no-print')).toBeNull();
      expect(screen.getByTestId('proto-label')).toHaveTextContent('Nicht für die Patientenversorgung');
      fireEvent.click(screen.getByRole('button', { name: 'Ihre Möglichkeiten' }));
      const sheet = within(screen.getByTestId('patient-sheet'));
      expect(sheet.getByText('Kann heute in der Apotheke geimpft werden – die Kosten tragen Sie selbst.')).toBeInTheDocument();
      expect(sheet.queryByTestId('possible-zoster')).toBeNull();
    } finally { open.mockRestore(); }
  });

  it('opens the patient window: only the possible vaccine is highlighted; questions are answered from the sheet or refused with the fixed sentence; print keeps the conversation; QR holds a summary', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => window); // jsdom has no second window
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith('api/explain/status')) return new Response(JSON.stringify({ enabled: true }));
      const body = JSON.parse(String(init!.body));
      expect(body.context).toMatch(/Grippe/);
      expect(body.lang).toBe('de');
      return new Response(JSON.stringify(body.question.includes('kostet')
        ? { ok: true, answerable: true, answer: 'Sie bezahlen die Grippeimpfung selbst.' }
        : { ok: true, answerable: false, answer: '' }));
    });
    vi.stubGlobal('fetch', fetchMock);
    try {
      gskExample();
      recordAll();
      fireEvent.click(screen.getByRole('tab', { name: 'Patienten-Info' }));
      fireEvent.click(screen.getByTestId('open-patient-window'));
      expect(open).toHaveBeenCalledOnce();
      const sheet = within(screen.getByTestId('patient-sheet'));
      expect(sheet.getByTestId('possible-influenza')).toHaveTextContent(/Kosten: bezahlen Sie selbst/);
      expect(sheet.getByTestId('possible-influenza')).toHaveTextContent(/Grippesaison.*Die Saison \(Herbst\/Winter\) ist jetzt/);
      expect(sheet.queryByTestId('possible-zoster')).toBeNull();
      expect(sheet.getByTestId('others')).toHaveTextContent(/Herpes Zoster/);
      expect(sheet.getByTestId('together')).toHaveTextContent('Heute ist nur eine Impfung möglich.');
      expect(sheet.getByTestId('no-advice')).toHaveTextContent(/empfiehlt keine bestimmte Impfung/);
      await waitFor(() => expect(document.querySelector('[data-testid="qr"] svg')).not.toBeNull());

      const input = await waitFor(() => { const i = sheet.getByLabelText('Ihre Frage'); expect(i).toBeEnabled(); return i; });
      fireEvent.change(input, { target: { value: 'Was kostet es?' } });
      fireEvent.click(sheet.getByRole('button', { name: 'Fragen' }));
      await waitFor(() => expect(sheet.getByTestId('transcript')).toHaveTextContent('Sie bezahlen die Grippeimpfung selbst.'));
      fireEvent.change(sheet.getByLabelText('Ihre Frage'), { target: { value: 'Welche Impfung soll ich nehmen?' } });
      fireEvent.click(sheet.getByRole('button', { name: 'Fragen' }));
      await waitFor(() => expect(sheet.getByTestId('refusal')).toHaveTextContent(/nicht genügend verlässliche Daten.*Sicherheit und der Transparenz.*Ärztin oder Ihren Arzt/));

      fireEvent.click(sheet.getByRole('button', { name: 'Gespräch beenden' }));
      expect(sheet.queryByLabelText('Ihre Frage')).toBeNull();
      expect(sheet.getByRole('status')).toHaveTextContent(/drucken/);
      // the transcript is part of the printed sheet (not marked no-print)
      expect(sheet.getByTestId('transcript').closest('.no-print')).toBeNull();
      const print = vi.spyOn(window, 'print').mockImplementation(() => {});
      fireEvent.click(sheet.getByRole('button', { name: 'Ganze Erklärung drucken' }));
      expect(print).toHaveBeenCalledOnce();
    } finally {
      open.mockRestore();
      vi.unstubAllGlobals();
      document.querySelectorAll('.patient-window-root').forEach(n => n.remove());
    }
  });

  it('shows the sheet in the page when the browser blocks the second window', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    try {
      gskExample();
      recordAll();
      fireEvent.click(screen.getByRole('tab', { name: 'Patienten-Info' }));
      fireEvent.click(screen.getByTestId('open-patient-window'));
      expect(screen.getByText(/Fenster wurde blockiert/)).toBeInTheDocument();
      expect(screen.getByTestId('patient-sheet').closest('.patient-overlay')).not.toBeNull();
      fireEvent.click(screen.getByRole('button', { name: 'Fenster schliessen' }));
      expect(screen.queryByTestId('patient-sheet')).toBeNull();
    } finally { open.mockRestore(); }
  });

  it('on an iPad opens full screen in the same tab (no background tab) and asks with the Enter key', async () => {
    const ua = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)');
    const open = vi.spyOn(window, 'open');
    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(JSON.stringify(url.endsWith('status') ? { enabled: true } : { ok: true, answerable: true, answer: 'Ein schmerzender Arm ist häufig.' }))));
    try {
      gskExample();
      recordAll();
      fireEvent.click(screen.getByRole('tab', { name: 'Patienten-Info' }));
      fireEvent.click(screen.getByTestId('open-patient-window'));
      expect(open).not.toHaveBeenCalled();
      expect(screen.getByRole('dialog')).toContainElement(screen.getByTestId('patient-sheet'));
      expect(screen.queryByText(/Fenster wurde blockiert/)).toBeNull();
      const input = await waitFor(() => { const i = screen.getByLabelText('Ihre Frage'); expect(i).toBeEnabled(); return i; });
      fireEvent.change(input, { target: { value: 'Tut es weh?' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      await waitFor(() => expect(screen.getByTestId('transcript')).toHaveTextContent('Ein schmerzender Arm ist häufig.'));
      // a starter question is asked like a typed one (same bounded answer path) and then leaves the list
      const starter = within(screen.getByRole('group', { name: 'Häufige Fragen' })).getByRole('button', { name: 'Ab wann wirkt die Impfung?' });
      fireEvent.click(starter);
      await waitFor(() => expect(screen.getByTestId('transcript')).toHaveTextContent('Ab wann wirkt die Impfung?'));
      expect(within(screen.getByRole('group', { name: 'Häufige Fragen' })).queryByRole('button', { name: 'Ab wann wirkt die Impfung?' })).toBeNull();
    } finally { ua.mockRestore(); open.mockRestore(); vi.unstubAllGlobals(); }
  });
});

describe('future vision entry', () => {
  it('opens the separate concept from the footer and returns to the unchanged prototype', async () => {
    render(<App initialView="workspace" />);
    fireEvent.click(screen.getByRole('button', { name: /Future vision/ }));
    expect(await screen.findByRole('dialog', { name: /Future vision/ })).toHaveTextContent('FICTIONAL DATA');
    fireEvent.click(screen.getByRole('button', { name: 'Back to the prototype' }));
    expect(screen.queryByRole('dialog', { name: /Future vision/ })).toBeNull();
    expect(screen.getByRole('tab', { selected: true })).toBeInTheDocument();
  });
});

describe('section feedback', () => {
  it('marks a finished counter section green and highlights the next open one', () => {
    render(<App initialView="workspace" />);
    const vaccines = document.getElementById('f-vaccines')!;
    expect(vaccines.className).toMatch(/sec-open/);
    fireEvent.click(screen.getByRole('button', { name: 'Grippe (Influenza)' }));
    expect(vaccines.className).toMatch(/sec-done/);
    expect(document.getElementById('f-safety')!.className).toMatch(/spotlight/);
  });
});

describe('patient conversation with a linked booklet', () => {
  it('keeps the answer on screen while the clock ticks (it used to vanish after a second)', async () => {
    const ua = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)');
    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(JSON.stringify(url.endsWith('status') ? { enabled: true } : { ok: true, answerable: true, answer: 'Ein schmerzender Arm ist häufig.' }))));
    try {
      render(<App initialView="workspace" />);
      fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
      fireEvent.change(screen.getByRole('combobox', { name: 'Impfausweis' }), { target: { value: 'B1' } });
      fireEvent.change(screen.getByLabelText('Prüfende Person (Kürzel)'), { target: { value: 'AB' } });
      for (const row of Array.from(document.querySelectorAll<HTMLElement>('ol.timeline > li'))) closeRow(row);
      fireEvent.click(screen.getByRole('button', { name: /Schalter-Assistenten verwenden/ }));
      fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '34' } });
      fireEvent.click(screen.getByRole('button', { name: /Zeckenenzephalitis|FSME/ }));
      answer(/Schwanger/, 'Nein'); answer(/Immun/, 'Nein');
      fireEvent.click(screen.getByRole('button', { name: 'Keine bekannt' }));
      fireEvent.click(screen.getByRole('tab', { name: 'Patienten-Info' }));
      fireEvent.click(screen.getByTestId('open-patient-window'));
      const input = await waitFor(() => { const i = screen.getByLabelText('Ihre Frage'); expect(i).toBeEnabled(); return i; });
      fireEvent.change(input, { target: { value: 'Tut es weh?' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      await waitFor(() => expect(screen.getByTestId('transcript')).toHaveTextContent('Ein schmerzender Arm ist häufig.'));
      await act(() => new Promise(r => setTimeout(r, 2200))); // two clock ticks
      expect(screen.getByTestId('transcript')).toHaveTextContent('Ein schmerzender Arm ist häufig.');
    } finally { ua.mockRestore(); vi.unstubAllGlobals(); }
  }, 10000);
});
