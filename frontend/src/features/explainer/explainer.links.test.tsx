import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../App';

// As on a machine where the Infovac texts were not fetched: links only.
vi.mock('./patientInfo', async orig => ({ ...await orig<typeof import('./patientInfo')>(), PATIENT_INFO: null }));

describe('patient explainer without fetched texts', () => {
  it('shows the Infovac page per disease and Swissmedicinfo, and no text of its own', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Datum'), { target: { value: '2027-01-15' } });
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '45' } });
    fireEvent.click(screen.getByRole('button', { name: /Diphtherie/ }));
    for (const g of [/Schwanger/, /Immun/, /Impfausweis/]) fireEvent.click(within(screen.getByRole('radiogroup', { name: g })).getByRole('radio', { name: 'Nein' }));
  fireEvent.click(screen.getByRole('button', { name: 'Keine bekannt' }));
  for (let i = 0; i < 6 && document.querySelector('.question'); i++) {
      fireEvent.click(within(document.querySelector<HTMLElement>('.question')!).getByRole('button', { name: 'Nein' }));
    }
    fireEvent.click(screen.getByRole('tab', { name: 'Patienten-Info' }));
    const handout = document.querySelector<HTMLElement>('.handout')!;
    const hrefs = Array.from(handout.querySelectorAll<HTMLAnchorElement>('.info a')).map(a => a.getAttribute('href'));
    expect(hrefs).toEqual([
      'https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/tetanus',
      'https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/diphtherie',
      'https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/keuchhusten-pertussis',
      'https://www.swissmedicinfo.ch/',
    ]);
    expect(handout.querySelector('.info details')).toBeNull();
  });
});
