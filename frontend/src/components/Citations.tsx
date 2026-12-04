import { engine } from '../integration/engine';
import type { Lang, Msg } from '../integration/types';
import { UI_TEXT } from '../i18n/ui';
import { t } from '../integration/engine';

/** Source chips: tap to see document, version, section/page and the exact original passage. */
export function Citations({ ids, lang }: { ids?: string[]; lang: Lang }) {
  const u = UI_TEXT[lang];
  const seen = new Set<string>();
  const chips = (ids || []).flatMap(id => {
    const c = engine.citation(id);
    if (!c) return [];
    const label = c.doc === 'T01' ? `T01 ${c.row ?? ''}` : `${c.doc} §${c.section} · ${u.page} ${c.page}`;
    if (seen.has(label)) return [];
    seen.add(label);
    return [{ id, c, label }];
  });
  if (!chips.length) return null;
  return <span className="cites">
    {chips.map(({ id, c, label }) => <details key={id} className="cite">
      <summary aria-label={`${u.source}: ${label}`}>{label}</summary>
      <div className="cite-body">
        <strong>{c.title}</strong>
        {c.doc === 'T01'
          ? <div>{c.date}{c.row ? ` · ${u.row} ${c.row}` : ''}</div>
          : <>
            <div>{u.version}: {c.version} · {u.section} {c.section} · {u.page} {c.page}</div>
            <blockquote lang="de" title={u.originalQuote}>«{c.quote}»</blockquote>
          </>}
        {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer">{u.openDocument} ↗</a>}
      </div>
    </details>)}
  </span>;
}

/** Engine messages (notes, problems) with their sources. */
export function MsgList({ items, group, lang, className = 'notes' }: { items: Msg[]; group: string; lang: Lang; className?: string }) {
  if (!items.length) return null;
  return <ul className={className}>
    {items.map((n, i) => <li key={n.code + i}>{t(lang, group, n.code, n.params)} <Citations ids={n.cite} lang={lang} /></li>)}
  </ul>;
}

/** "Show calculation": the engine's own step list. */
export function CalcSteps({ steps, lang, summary }: { steps: Msg[]; lang: Lang; summary?: string }) {
  if (!steps.length) return null;
  return <details className="calc">
    <summary>{UI_TEXT[lang].showCalc}{summary ? ` · ${summary}` : ''}</summary>
    <ol>{steps.map((c, i) => <li key={c.code + i}>{t(lang, 'calc', c.code, c.params)} <Citations ids={c.cite} lang={lang} /></li>)}</ol>
  </details>;
}
