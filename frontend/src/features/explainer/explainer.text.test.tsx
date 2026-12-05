import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../App';

// Fixed stand-in for the fetched Infovac file, so the test does not depend on the build machine.
vi.mock('./patientInfo', async orig => {
  const real = await orig<typeof import('./patientInfo')>();
  const page = (lang: string) => ({
    url: `https://www.infovac.ch/${lang}/grippe`, title: `Grippe ${lang}`, modified: '2026-10-06',
    disease: [{ text: `Krankheitstext ${lang}`, list: false }, { text: 'Fieber', list: true }, { text: 'Husten', list: true }],
    sideHeading: `Nebenwirkungen ${lang}`, sideEffects: [{ text: `Nebenwirkungstext ${lang}`, list: false }],
  });
  return { ...real, PATIENT_INFO: { source: 'Infovac', retrieved: '2026-12-04', notice: '', vaccines: { influenza: [{ de: page('de'), fr: page('fr'), it: page('it') }] } } };
});

function openExplainer() {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Datum'), { target: { value: '2027-01-15' } });
  fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '55' } });
  fireEvent.click(screen.getByRole('button', { name: 'Grippe (Influenza)' }));
  for (const g of [/Schwanger/, /Immun/, /Impfausweis/]) fireEvent.click(within(screen.getByRole('radiogroup', { name: g })).getByRole('radio', { name: 'Nein' }));
  fireEvent.click(screen.getByRole('button', { name: 'Keine bekannt' }));
  for (let i = 0; i < 5 && document.querySelector('.question'); i++) {
    fireEvent.click(within(document.querySelector<HTMLElement>('.question')!).getByRole('button', { name: 'Nein' }));
  }
  fireEvent.click(screen.getByRole('tab', { name: 'Patienten-Info' }));
}

describe('patient explainer with fetched Infovac texts', () => {
  it('shows disease and side effects verbatim with source, date and link, in the chosen language', () => {
    openExplainer();
    const handout = document.querySelector<HTMLElement>('.handout')!;
    expect(within(handout).getByText('Krankheitstext de')).toBeInTheDocument();
    expect(within(handout).getByRole('heading', { name: 'Nebenwirkungen de' })).toBeInTheDocument();
    expect(within(handout).getByText('Nebenwirkungstext de')).toBeInTheDocument();
    expect(handout.querySelectorAll('.info ul li')).toHaveLength(2);
    expect(within(handout).getByText(/Quelle: Infovac .*Stand 06\.10\.2026, abgerufen am 04\.12\.2026\. Text unverändert übernommen\./)).toBeInTheDocument();
    expect(within(handout).getByRole('link', { name: 'infovac.ch/de/grippe' })).toHaveAttribute('href', 'https://www.infovac.ch/de/grippe');
    expect(within(handout).getByRole('link', { name: 'swissmedicinfo.ch' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Sprache der Information:/ })); fireEvent.click(screen.getByRole('menuitemradio', { name: 'Italiano' }));
    expect(within(handout).getByText('Krankheitstext it')).toBeInTheDocument();
    expect(within(handout).queryByText('Krankheitstext de')).toBeNull();
  });

  it('writes no English text of its own: English shows the DE/FR/IT links only', () => {
    openExplainer();
    fireEvent.click(screen.getByRole('button', { name: /^Sprache der Information:/ })); fireEvent.click(screen.getByRole('menuitemradio', { name: 'English' }));
    const handout = document.querySelector<HTMLElement>('.handout')!;
    expect(within(handout).queryByText(/Krankheitstext/)).toBeNull();
    expect(within(handout).getByText(/German, French and Italian only/)).toBeInTheDocument();
    expect(within(handout).getAllByRole('link', { name: /^(DE|FR|IT)$/ })).toHaveLength(3);
  });
});
