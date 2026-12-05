import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import { secondRead } from '../booklet/secondReader';

describe('welcome screen and navigation', () => {
  it('opens on the welcome screen, labelled as a demonstration (no sign-in), in four languages', () => {
    render(<App />);
    const home = screen.getByTestId('home');
    expect(within(home).getByRole('heading', { level: 1 })).toHaveTextContent('Geschichte verbinden.Vertrauen schaffen.');
    expect(home).toHaveTextContent('keine Anmeldung, kein Zugriffsschutz');
    expect(screen.queryByRole('textbox', { name: /Passwort|password/i })).toBeNull();
    fireEvent.click(within(home).getByRole('button', { name: /^Sprache:/ }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: /Français|FR/ }));
    expect(screen.getAllByRole('button', { name: /Démarrer la consultation/ }).length).toBeGreaterThan(0);
    // Headings follow the language too, not only the body text.
    expect(within(home).getByRole('heading', { level: 1 })).toHaveTextContent('Relier l’historique.Bâtir la confiance.');
    expect(within(home).getAllByRole('heading', { level: 2 }).map(h => h.textContent))
      .toEqual(['Scan du carnet de vaccination', 'Assistant du pharmacien', 'Explications pour le patient']);
    expect(home).not.toHaveTextContent(/Missing Chapter/);
  });

  it('"Start consultation" opens the counter; the logo leads back home; resume keeps the consultation', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: /Beratung starten/ })[0]);
    expect(screen.queryByTestId('home')).toBeNull();
    expect(screen.getByRole('tab', { name: 'Schalter-Assistent' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Grippe (Influenza)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Startseite' }));
    expect(screen.getByTestId('home')).toHaveTextContent('Zur laufenden Beratung');
    fireEvent.click(screen.getByRole('button', { name: 'Zur laufenden Beratung' }));
    expect(screen.getByRole('button', { name: 'Grippe (Influenza)' })).toHaveAttribute('aria-pressed', 'true');
    // starting again from home is a NEW consultation: the previous answers are gone
    fireEvent.click(screen.getByRole('button', { name: 'Startseite' }));
    fireEvent.click(screen.getAllByRole('button', { name: /Beratung starten/ })[0]);
    expect(screen.getByRole('button', { name: 'Grippe (Influenza)' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('The booklet scan opens the booklet scanner; the explainer shows general information before any assessment', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Impfausweis-Scan/ }));
    expect(screen.getByRole('tab', { name: 'Impfausweis' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Startseite' }));
    fireEvent.click(screen.getByRole('button', { name: /Patienten-Erklärung/ }));
    const general = screen.getByTestId('general-info');
    expect(general).toHaveTextContent('Allgemeine Informationen zu den Impfungen');
    fireEvent.click(within(general).getByRole('tab', { name: /Herpes Zoster/ }));
    expect(within(general).getByTestId('general-zoster')).toHaveTextContent('Die Kosten hängen von Alter, Risiko und Kanton ab');
    expect(general).not.toHaveTextContent(/Heute impfen|kassenpflichtig/); // no personal verdict here
  });

  it('opens the separate Future Vision from the welcome screen', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Zukunftsvision/ }));
    expect(await screen.findByRole('dialog', { name: /Future vision/ })).toBeInTheDocument();
  });
});

describe('processing deadline', () => {
  it('abandons the booklet cross-check after the deadline instead of waiting', async () => {
    vi.stubGlobal('fetch', vi.fn((_u: string, init?: RequestInit) => new Promise((_r, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
    })));
    const ctx = { drawImage: () => {}, } as unknown as CanvasRenderingContext2D;
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/jpeg;base64,AAAA');
    vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 10, height: 10, close: () => {} })));
    try {
      await expect(secondRead(new Blob(['x'], { type: 'image/jpeg' }), 50)).rejects.toThrow('timeout_60s');
    } finally { vi.unstubAllGlobals(); vi.restoreAllMocks(); }
  });
});

describe('pending question on a new consultation', () => {
  it('drops a late answer once the consultation changed', async () => {
    let release: (v: Response) => void = () => {};
    vi.stubGlobal('fetch', vi.fn((url: string, init?: RequestInit) => url.endsWith('status')
      ? Promise.resolve(new Response(JSON.stringify({ enabled: true })))
      : new Promise<Response>((res, rej) => { release = res; init?.signal?.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError'))); })));
    const ua = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)');
    try {
      render(<App initialView="workspace" />);
      fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '70' } });
      fireEvent.click(screen.getByRole('button', { name: 'Grippe (Influenza)' }));
      for (const [g, v] of [[/Schwanger/, 'Nein'], [/Immunschwäche/, 'Nein'], [/Impfausweis/, 'Ja']] as const)
        fireEvent.click(within(screen.getByRole('radiogroup', { name: g })).getByRole('radio', { name: v }));
      fireEvent.click(screen.getByRole('button', { name: 'Keine bekannt' }));
      fireEvent.click(screen.getByRole('tab', { name: 'Patienten-Info' }));
      fireEvent.click(screen.getByTestId('open-patient-window'));
      const input = await waitFor(() => { const i = screen.getByLabelText('Ihre Frage'); expect(i).toBeEnabled(); return i; });
      fireEvent.change(input, { target: { value: 'Tut es weh?' } });
      fireEvent.keyDown(input, { key: 'Enter' });
      fireEvent.click(screen.getByRole('button', { name: /Neue Person/ }));
      await act(async () => { release(new Response(JSON.stringify({ ok: true, answerable: true, answer: 'SPÄTE ANTWORT' }))); });
      fireEvent.click(screen.getByRole('tab', { name: 'Patienten-Info' }));
      expect(document.body).not.toHaveTextContent('SPÄTE ANTWORT');
    } finally { ua.mockRestore(); vi.unstubAllGlobals(); }
  });
});
