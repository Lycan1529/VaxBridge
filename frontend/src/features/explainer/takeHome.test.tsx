import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { buildSheet } from './sheet';
import { readTakeHome, takeHomeLink, TAKE_HOME } from './takeHome';
import { TakeHomePage } from './PatientWindow';

const item = (vaccine: string, verdict: string, due: string | null = null) => ({ vaccine, verdict, history: due ? { due } : null }) as never;
const sheet = buildSheet({ ok: true, results: [item('influenza', 'GIVE_SELFPAY'), item('tbe', 'GIVE_SELFPAY', '2026-01-19'), item('zoster', 'NOT_RECOMMENDED')],
  questions: [], authorisation: null, together: { value: 'yes', code: 'TOGETHER_OK', cite: ['coadmin'] } } as never, 'de', '2026-12-05', 'ZH');
const qa = [{ q: 'Tut es weh?', a: 'Der Arm kann schmerzen.', answered: true }, { q: 'Welche soll ich nehmen?', a: '', answered: false }];

describe('take-home link (QR code)', () => {
  it('carries only codes and the conversation after "#", and rebuilds the same sheet', () => {
    const { url, complete } = takeHomeLink(sheet, qa, 'http://172.20.10.2:4173/');
    expect(complete).toBe(true);
    expect(url.startsWith(`http://172.20.10.2:4173/${TAKE_HOME}`)).toBe(true);
    expect(new URL(url).search).toBe(''); // nothing in the part a server would see
    const back = readTakeHome(new URL(url).hash)!;
    expect(back.sheet.possible.map(i => i.vaccine)).toEqual(['influenza', 'tbe']);
    expect(back.sheet.others.map(i => i.vaccine)).toEqual(['zoster']);
    expect(back.sheet.possible[1].timing.map(t => t.text).join(' ')).toMatch(/Überfällig seit 19\.01\.2026/);
    expect(back.sheet.together?.text).toMatch(/keine Lebendimpfstoffe/);
    expect(back.qa).toEqual(qa);
  });

  it('leaves out questions that would make the code too big, and rejects broken or made-up links', () => {
    const many = Array.from({ length: 20 }, () => ({ q: 'x'.repeat(200), a: 'y'.repeat(400), answered: true }));
    const { url, complete } = takeHomeLink(sheet, many, 'http://172.20.10.2:4173/');
    expect(complete).toBe(false);
    expect(url.length).toBeLessThanOrEqual(1800);
    expect(readTakeHome(`${TAKE_HOME}not-json`)).toBeNull();
    const fake = btoa(JSON.stringify({ v: 1, l: 'de', d: '2026-12-05', c: 'ZH', r: [['made_up', 'GIVE_COVERED', null], ['tbe', 'BEST_CHOICE', null]], t: null, q: [] }));
    expect(readTakeHome(`${TAKE_HOME}${fake}`)!.sheet.possible).toEqual([]);
  });

  it('the page on the phone shows the sheet and the conversation, with "Save as PDF" and no questions box or QR', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    render(<TakeHomePage hash={new URL(takeHomeLink(sheet, qa, 'http://x/').url).hash} />);
    expect(screen.getByTestId('possible-tbe')).toBeInTheDocument();
    expect(screen.getByTestId('transcript')).toHaveTextContent('Der Arm kann schmerzen.');
    expect(screen.getByTestId('refusal')).toBeInTheDocument();
    expect(screen.queryByLabelText('Ihre Frage')).toBeNull();
    expect(screen.queryByTestId('qr')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Als PDF speichern' }));
    expect(print).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: /^Language/ }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'English' }));
    expect(screen.getByRole('button', { name: 'Save as PDF' })).toBeInTheDocument();
    print.mockRestore();
  });
});
