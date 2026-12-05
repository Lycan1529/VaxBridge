import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Vision from './Vision';

describe('Future vision (concept)', () => {
  it('is labelled as a fictional concept and closes with the button and Escape', () => {
    const close = vi.fn();
    render(<Vision onClose={close} />);
    expect(screen.getByRole('dialog', { name: /Future vision/ })).toHaveTextContent('CONCEPT · FICTIONAL DATA');
    fireEvent.click(screen.getByRole('button', { name: 'Back to the prototype' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(close).toHaveBeenCalledTimes(2);
  });

  it('keeps the typing focus when the parent re-renders (the iPad keyboard stays open)', () => {
    const { rerender } = render(<Vision onClose={() => {}} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Live simulation' }));
    const input = screen.getByLabelText('One-time code');
    input.focus();
    rerender(<Vision onClose={() => {}} />); // a new onClose each second, as the app clock does
    expect(document.activeElement).toBe(input);
  });

  it('opens the record only with the current one-time code, once, and documents a signed dose', () => {
    render(<Vision onClose={() => {}} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Live simulation' }));
    const input = screen.getByLabelText('One-time code');
    fireEvent.change(input, { target: { value: '000000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Open record' }));
    expect(screen.getByRole('alert')).toHaveTextContent('not valid');
    const code = screen.getByTestId('vz-code').textContent!.replace(/\s/g, '');
    fireEvent.change(input, { target: { value: code } });
    fireEvent.click(screen.getByRole('button', { name: 'Open record' }));
    expect(screen.getByText(/Lea Muster \(fictional\)/)).toBeInTheDocument();
    expect(screen.getByTestId('vz-code').textContent!.replace(/\s/g, '')).not.toBe(code); // single use
    fireEvent.click(screen.getByRole('button', { name: /One-tap documentation/ }));
    expect(screen.getByText(/Signed with the pharmacy key/)).toBeInTheDocument();
    expect(screen.getByLabelText('Patient phone (simulation)')).toHaveTextContent('Added Influenza dose (signed)');
  });

  it('refuses the code after the patient revokes access, and the clean sweep ends the session', () => {
    vi.useFakeTimers();
    try {
      render(<Vision onClose={() => {}} />);
      fireEvent.click(screen.getByRole('tab', { name: 'Live simulation' }));
      const code = screen.getByTestId('vz-code').textContent!.replace(/\s/g, '');
      const input = screen.getByLabelText('One-time code');
      fireEvent.click(screen.getByRole('button', { name: 'Revoke access' }));
      fireEvent.change(input, { target: { value: code } });
      fireEvent.click(screen.getByRole('button', { name: 'Open record' }));
      expect(screen.getByRole('alert')).toHaveTextContent('revoked');
      fireEvent.click(screen.getByRole('button', { name: 'Allow access again' }));
      fireEvent.change(input, { target: { value: screen.getByTestId('vz-code').textContent!.replace(/\s/g, '') } });
      fireEvent.click(screen.getByRole('button', { name: 'Open record' }));
      fireEvent.click(screen.getByRole('button', { name: 'End session' }));
      for (let i = 0; i < 40; i++) act(() => { vi.advanceTimersByTime(100); });
      expect(screen.getByLabelText('One-time code')).toHaveValue('');
      expect(screen.getByLabelText('Patient phone (simulation)')).toHaveTextContent('temporary data deleted');
    } finally { vi.useRealTimers(); }
  });

  it('radar picks the closest suitable pharmacy, the canton chart has a table, the calculator updates', () => {
    render(<Vision onClose={() => {}} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Pharmacy radar' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Herpes zoster' }));
    expect(screen.getByText('Closest suitable pharmacy').parentElement).toHaveTextContent('Bahnhof-Apotheke');
    fireEvent.click(screen.getByRole('tab', { name: 'Switzerland' }));
    fireEvent.click(screen.getByRole('button', { name: /^GE:/ }));
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(14);
    fireEvent.click(screen.getByRole('tab', { name: 'Business model' }));
    const before = screen.getByTestId('vz-yearly').textContent;
    fireEvent.change(screen.getByRole('slider', { name: /Participating pharmacies/ }), { target: { value: '1000' } });
    expect(screen.getByTestId('vz-yearly').textContent).not.toBe(before);
  });
});
