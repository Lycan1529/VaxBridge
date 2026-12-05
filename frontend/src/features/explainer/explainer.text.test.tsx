import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

let open: ReturnType<typeof vi.spyOn>;
beforeEach(() => { open = vi.spyOn(window, 'open').mockImplementation(() => null); }); // patient view shown in the page
afterEach(() => open.mockRestore());

function openOptions() {
  render(<App initialView="workspace" />);
  fireEvent.change(screen.getByLabelText('Datum'), { target: { value: '2027-01-15' } });
  fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '55' } });
  fireEvent.click(screen.getByRole('button', { name: 'Grippe (Influenza)' }));
  for (const g of [/Schwanger/, /Immun/, /Impfausweis/]) fireEvent.click(within(screen.getByRole('radiogroup', { name: g })).getByRole('radio', { name: 'Nein' }));
  fireEvent.click(screen.getByRole('button', { name: 'Keine bekannt' }));
  for (let i = 0; i < 5 && document.querySelector('.question'); i++) {
    fireEvent.click(within(document.querySelector<HTMLElement>('.question')!).getByRole('button', { name: 'Nein' }));
  }
  fireEvent.click(screen.getByRole('button', { name: 'Ihre Möglichkeiten' }));
  return within(screen.getByTestId('patient-sheet'));
}
const pickLang = (name: string) => {
  fireEvent.click(screen.getByRole('button', { name: /^Language/ }));
  fireEvent.click(screen.getByRole('menuitemradio', { name }));
};

describe('patient view with fetched Infovac texts', () => {
  it('shows disease (benefit) and side effects verbatim with the source link, in the chosen language', () => {
    const sheet = openOptions();
    const item = within(sheet.getByTestId('possible-influenza'));
    expect(item.getByText('Krankheitstext de')).toBeInTheDocument();
    expect(item.getByText('Nebenwirkungstext de')).toBeInTheDocument();
    expect(sheet.getByTestId('possible-influenza').querySelectorAll('.pw-info ul li')).toHaveLength(2);
    expect(item.getByRole('link', { name: 'infovac.ch/de/grippe' })).toHaveAttribute('href', 'https://www.infovac.ch/de/grippe');
    pickLang('Italiano');
    expect(screen.getByText('Krankheitstext it')).toBeInTheDocument();
    expect(screen.queryByText('Krankheitstext de')).toBeNull();
  });

  it('writes no English text of its own: English shows the Infovac link only', () => {
    openOptions();
    pickLang('English');
    expect(screen.queryByText(/Krankheitstext/)).toBeNull();
    expect(screen.getByTestId('possible-influenza').querySelector('a')).toHaveAttribute('href', expect.stringContaining('infovac.ch/de/'));
  });
});
