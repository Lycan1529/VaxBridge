import { useEffect, useId, useRef, useState } from 'react';
import type { Lang } from '../integration/types';

/** Languages with their flag and own name. Flags are emoji (no image requests); screen readers read the name. */
export const LANG_OPTIONS: { code: Lang; flag: string; name: string }[] = [
  { code: 'de', flag: '🇩🇪', name: 'Deutsch' },
  { code: 'fr', flag: '🇫🇷', name: 'Français' },
  { code: 'en', flag: '🇬🇧', name: 'English' },
  { code: 'it', flag: '🇮🇹', name: 'Italiano' },
];

/** Language picker: one button (flag + code) that opens a small menu. */
export function LangMenu({ value, onChange, label, className = '' }: { value: Lang; onChange: (l: Lang) => void; label: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  const current = LANG_OPTIONS.find(o => o.code === value) ?? LANG_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const doc = box.current?.ownerDocument ?? document;
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    doc.addEventListener('pointerdown', away);
    doc.addEventListener('keydown', esc);
    box.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    return () => { doc.removeEventListener('pointerdown', away); doc.removeEventListener('keydown', esc); };
  }, [open]);

  return <div className={`langmenu ${className}`} ref={box}>
    <button type="button" className="langmenu-btn" aria-haspopup="menu" aria-expanded={open} aria-controls={id}
      aria-label={`${label}: ${current.name}`} onClick={() => setOpen(o => !o)}>
      <span className="flag-emoji" aria-hidden="true">{current.flag}</span>
      <span aria-hidden="true">{current.code.toUpperCase()}</span>
      <svg className="chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
    </button>
    {open && <div className="langmenu-list" role="menu" id={id} aria-label={label}>
      {LANG_OPTIONS.map(o => <button key={o.code} type="button" role="menuitemradio" aria-checked={o.code === value} lang={o.code}
        onClick={() => { onChange(o.code); setOpen(false); }}>
        <span className="flag-emoji" aria-hidden="true">{o.flag}</span><span>{o.name}</span>
      </button>)}
    </div>}
  </div>;
}
