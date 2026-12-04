import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('foundation safety and language', () => {
  it('clearly identifies all three modules as planned, with no patient inputs', () => {
    render(<App />);
    expect(screen.getByRole('status')).toHaveTextContent('Keine medizinischen Empfehlungen');
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.getAllByText('Geplant')).toHaveLength(3);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
  it('switches all module labels and safety text to French, then back', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Français' }));
    expect(document.documentElement.lang).toBe('fr');
    expect(screen.getByRole('button', { name: 'Français' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Aucune recommandation médicale');
    expect(screen.getByRole('heading', { name: 'Assistant au comptoir' })).toBeInTheDocument();
    expect(screen.getAllByText('Prévu')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Deutsch' }));
    expect(document.documentElement.lang).toBe('de');
    expect(screen.getByRole('status')).toHaveTextContent('Nicht für die Patientenversorgung');
  });
});
