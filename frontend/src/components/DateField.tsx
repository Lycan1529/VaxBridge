import { useEffect, useState } from 'react';

/** "05.12.2026" ↔ "2026-12-05". Also accepts ISO and 8 digits (05122026). Returns null if not a real date. */
export function parseSwissDate(text: string): string | null {
  const t = text.trim();
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t) ?? /^(\d{2})(\d{2})(\d{4})$/.exec(t);
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  const [y, mo, d] = m ? [+m[3], +m[2], +m[1]] : iso ? [+iso[1], +iso[2], +iso[3]] : [0, 0, 0];
  if (!y) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
export const toSwiss = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : '');

/** Date typed as numbers only (DD.MM.YYYY); the value stays ISO. Dots are added while typing. */
export function DateField({ value, onChange, label, required = false, className = '', placeholder = 'TT.MM.JJJJ' }: {
  value: string; onChange: (iso: string) => void; label: string; required?: boolean; className?: string; placeholder?: string;
}) {
  const [text, setText] = useState(toSwiss(value));
  useEffect(() => { if (parseSwissDate(text) !== value) setText(toSwiss(value)); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const bad = text.length > 0 && !parseSwissDate(text);
  return <input className={`datefield ${className}`} type="text" inputMode="numeric" autoComplete="off" placeholder={placeholder}
    aria-label={label} aria-invalid={bad || undefined} value={text} maxLength={10}
    onChange={e => {
      let v = e.target.value.replace(/[^\d.-]/g, '');
      if (/^\d{3,8}$/.test(v) && v.length > text.replace(/\D/g, '').length) v = v.replace(/^(\d{2})(\d{1,2})?(\d{0,4})?$/, (_m, a, b, c) => [a, b, c].filter(Boolean).join('.'));
      setText(v);
      const iso = parseSwissDate(v);
      if (iso) onChange(iso); else if (!v && !required) onChange('');
    }}
    onBlur={() => { if (!parseSwissDate(text) && (required || text)) setText(toSwiss(value)); }} />;
}
