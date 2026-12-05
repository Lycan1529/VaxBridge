/* Light / dark display. Kept in memory for this window only (nothing stored); starts from the device setting. */
export type Theme = 'light' | 'dark';
export const deviceTheme = (): Theme => (typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

export function ThemeToggle({ value, onChange, label, light, dark }: { value: Theme; onChange: (t: Theme) => void; label: string; light: string; dark: string }) {
  return <div className="theme-toggle" role="radiogroup" aria-label={label}>
    {(['light', 'dark'] as const).map(t => <button key={t} type="button" role="radio" aria-checked={value === t} title={`${label}: ${t === 'light' ? light : dark}`}
      onClick={() => onChange(t)}>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {t === 'light' ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>
          : <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />}
      </svg>
      <span>{t === 'light' ? light : dark}</span>
    </button>)}
  </div>;
}
