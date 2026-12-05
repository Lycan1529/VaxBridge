import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../../App';

// As on a machine where the Infovac texts were not fetched: links only.
vi.mock('./patientInfo', async orig => ({ ...await orig<typeof import('./patientInfo')>(), PATIENT_INFO: null }));

describe('patient view without fetched texts', () => {
  it('links the Infovac page and writes no medical text of its own', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    try {
      render(<App initialView="workspace" />);
      fireEvent.change(screen.getByLabelText('Datum'), { target: { value: '2027-01-15' } });
      fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '55' } });
      fireEvent.click(screen.getByRole('button', { name: 'Grippe (Influenza)' }));
      for (const g of [/Schwanger/, /Immun/, /Impfausweis/]) fireEvent.click(within(screen.getByRole('radiogroup', { name: g })).getByRole('radio', { name: 'Nein' }));
      fireEvent.click(screen.getByRole('button', { name: 'Keine bekannt' }));
      fireEvent.click(screen.getByRole('button', { name: 'Ihre Möglichkeiten' }));
      const item = screen.getByTestId('possible-influenza');
      expect(Array.from(item.querySelectorAll('a')).map(a => a.getAttribute('href')))
        .toEqual(['https://www.infovac.ch/de/impfunge/nach-krankheiten-geordnet/grippe']);
      expect(item.querySelector('.pw-info')).toBeNull();
    } finally { open.mockRestore(); }
  });
});
