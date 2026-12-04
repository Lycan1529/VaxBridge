import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

const verdicts = () => Array.from(document.querySelectorAll<HTMLElement>('[data-verdict]')).map(e => e.dataset.verdict);
const statuses = () => Array.from(document.querySelectorAll<HTMLElement>('[data-status]')).map(e => e.dataset.status);

function gskExample() {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Datum'), { target: { value: '2027-01-15' } });
  fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '55' } });
  fireEvent.click(screen.getByRole('button', { name: 'Grippe (Influenza)' }));
  fireEvent.click(screen.getByRole('button', { name: /Herpes Zoster/ }));
}

describe('counter assistant', () => {
  it('asks instead of guessing for the GSK example (55, flu + shingles)', () => {
    gskExample();
    expect(verdicts()).toEqual(['NEED_INFO', 'NEED_INFO']);
    expect(screen.getByRole('group', { name: /Offene Fragen/ })).toBeInTheDocument();
  });

  it('gives the engine verdicts once the questions are answered', () => {
    gskExample();
    for (let i = 0; i < 5 && document.querySelector('.question'); i++) {
      fireEvent.click(within(document.querySelector<HTMLElement>('.question')!).getByRole('button', { name: 'Nein' }));
    }
    expect(verdicts()).toEqual(['GIVE_SELFPAY', 'NOT_RECOMMENDED']);
  });

  it('shows the same decisions in German, French and English', () => {
    gskExample();
    const de = verdicts();
    const deCites = Array.from(document.querySelectorAll('.cite summary')).length;
    fireEvent.click(screen.getByRole('button', { name: 'FR' }));
    expect(document.documentElement.lang).toBe('fr');
    expect(verdicts()).toEqual(de);
    expect(document.querySelectorAll('.cite summary').length).toBe(deCites);
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(verdicts()).toEqual(de);
  });

  it('opens a citation with document, page and the original quote', () => {
    gskExample();
    const chip = document.querySelector<HTMLElement>('.cite summary')!;
    fireEvent.click(chip);
    const body = chip.parentElement!.querySelector('.cite-body')!;
    expect(body.textContent).toMatch(/Seite \d+/);
    expect(body.querySelector('blockquote')?.textContent).toMatch(/^«.+»$/);
  });

  it('"New patient" wipes the consultation', () => {
    gskExample();
    fireEvent.click(screen.getByRole('button', { name: 'Neue Person' }));
    expect(verdicts()).toEqual([]);
    expect(screen.getByRole('spinbutton')).toHaveValue(null);
  });
});

describe('quick entry and "what changed"', () => {
  it('fills age, canton and vaccines from one typed line', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Datum'), { target: { value: '2027-01-15' } });
    fireEvent.change(screen.getByLabelText('Schnelleingabe'), { target: { value: '66, Grippe + Zoster, NE' } });
    expect(screen.getByText(/Erkannt: Alter 66 · NE · Grippe/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Übernehmen' }));
    expect(screen.getByRole('spinbutton')).toHaveValue(66);
    expect(screen.getByRole('combobox', { name: 'Kanton' })).toHaveValue('NE');
    expect(document.querySelectorAll('[data-verdict]')).toHaveLength(2);
  });

  it('highlights exactly what changed when one fact changes (55 -> 66)', () => {
    gskExample();
    for (let i = 0; i < 5 && document.querySelector('.question'); i++) {
      fireEvent.click(within(document.querySelector<HTMLElement>('.question')!).getByRole('button', { name: 'Nein' }));
    }
    const marks = () => Array.from(document.querySelectorAll<HTMLElement>('[data-changed]')).map(e => `${e.dataset.verdict}:${e.dataset.changed}`);
    const beforeLang = marks();
    expect(beforeLang.length).toBeGreaterThan(0);          // answering the questions changed the verdicts
    fireEvent.click(screen.getByRole('button', { name: 'FR' }));
    expect(marks()).toEqual(beforeLang);                     // switching language changes no decision
    fireEvent.click(screen.getByRole('button', { name: 'DE' }));
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '66' } });
    const changed = Array.from(document.querySelectorAll<HTMLElement>('[data-changed]')).map(e => e.dataset.changed);
    expect(changed.length).toBe(2);
    expect(changed.every(c => c!.includes('verdict'))).toBe(true);
  });
});

describe('booklet reader', () => {
  function openBooklet(id: string) {
    render(<App />);
    fireEvent.click(screen.getByRole('tab', { name: 'Impfausweis' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Impfausweis' }), { target: { value: id } });
  }

  it('does not use an uncertain entry until the pharmacist reviews it (B1)', () => {
    openBooklet('B1');
    expect(screen.getByText(/müssen geprüft werden/)).toBeInTheDocument();
    expect(statuses()).toEqual([]);
    const row = document.querySelector<HTMLElement>('tr.needs-review')!;
    fireEvent.click(within(row).getByRole('button', { name: 'Bestätigen' }));
    expect(screen.getByText('Alle unsicheren Einträge sind geprüft.')).toBeInTheDocument();
    expect(statuses()).toHaveLength(8);
  });

  it('never fills in an unreadable entry and shows the engine statuses (B4)', () => {
    openBooklet('B4');
    const row = document.querySelector<HTMLElement>('tr.needs-review')!;
    expect(within(row).getByText('Nicht lesbar')).toBeInTheDocument();
    fireEvent.click(within(row).getByRole('button', { name: 'Bestätigen' }));
    // engine order: influenza, covid19, tbe, zoster, dtp, pneumo, meningo, rsv (reference date 2026-12-05)
    expect(statuses()).toEqual(['NOT_ROUTINE', 'NOT_ROUTINE', 'CATCH_UP', 'NOT_ROUTINE', 'BOOSTER_DUE', 'NOT_ROUTINE', 'NOT_ROUTINE', 'NOT_ROUTINE']);
    expect(screen.getByText(/Eintrag nicht sicher lesbar/)).toBeInTheDocument();
  });

  it('flags year-only dates and entries without a stamp (B3)', () => {
    openBooklet('B3');
    expect(screen.getAllByText('Nur Jahr').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Ohne Stempel').length).toBeGreaterThan(0);
  });
});

describe('patient explainer', () => {
  it('stays closed while the assessment has open questions', () => {
    gskExample();
    fireEvent.click(screen.getByRole('tab', { name: 'Patienten-Info' }));
    expect(screen.getByText(/noch nicht vollständig/)).toBeInTheDocument();
  });
});
