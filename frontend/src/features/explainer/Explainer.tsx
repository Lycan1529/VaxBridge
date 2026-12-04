import { useState } from 'react';
import { CANTONS, engine, swissDate, t } from '../../integration/engine';
import type { CounterResult, Lang } from '../../integration/types';
import { fill, LANGS, PATIENT_VERDICT, UI_TEXT } from '../../i18n/ui';
import type { Outcome } from '../../integration/engine';
import type { Settings } from '../../state';

/**
 * Plain-language handout of the SAME counter result (no recalculation, no new claims).
 * Shown only once the assessment is complete (no open questions).
 */
export function Explainer({ uiLang, outcome, settings }: { uiLang: Lang; outcome: Outcome<CounterResult> | null; settings: Settings }) {
  const [lang, setLang] = useState<Lang>(uiLang);
  const u = UI_TEXT[uiLang];
  const p = UI_TEXT[lang];
  if (!outcome) return <section className="pane"><p className="empty">{u.explainerEmpty}</p></section>;
  if (!outcome.ok) return <section className="pane"><p className="error" role="alert">{u.engineError}</p></section>;
  const res = outcome.value;
  if (res.questions.length || res.results.some(r => r.verdict === 'NEED_INFO')) {
    return <section className="pane"><p className="gate" role="status">{u.explainerIncomplete}</p></section>;
  }
  const cantonName = CANTONS.find(c => c.code === settings.canton)?.name ?? settings.canton;
  const docs = [...new Set(res.results.flatMap(r => Object.values(r.layers).flatMap(l => l.cite || [])))]
    .map(id => engine.citation(id)).filter(Boolean)
    .map(c => c!.doc === 'T01' ? `T01 ${c!.title}` : `${c!.doc} ${c!.title} (${c!.version})`);

  return <section className="pane explainer" aria-labelledby="explainer-title">
    <div className="input-row no-print">
      <div className="lang" role="group" aria-label={u.explainerLang}>
        <span>{u.explainerLang}</span>
        {LANGS.map(l => <button key={l.code} type="button" aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>{l.label}</button>)}
      </div>
      <button type="button" className="primary" onClick={() => window.print()}>{u.print}</button>
    </div>
    <article className="handout" lang={lang}>
      <h2 id="explainer-title">{p.explainerTitle}</h2>
      <p className="meta">{fill(p.explainerFor, { date: swissDate(settings.date), canton: cantonName })}</p>
      {res.results.map(r => <section key={r.vaccine} className={`hand-item verdict-${r.verdict}`}>
        <h3>{t(lang, 'vaccine', r.vaccine)}</h3>
        <p className="hand-verdict">{PATIENT_VERDICT[lang][r.verdict as Exclude<typeof r.verdict, 'NEED_INFO'>]}</p>
        {r.reason && <p>{t(lang, 'reason', r.reason)}</p>}
        {r.history?.due && r.verdict === 'NOT_DUE' && <p>{p.nextDose} {swissDate(r.history.due)}</p>}
      </section>)}
      <p className="pending">{p.explainerPending}</p>
      <p className="disclaimer">{p.explainerDisclaimer}</p>
      <details className="srcs"><summary>{p.checkedSources}</summary><ul>{docs.map(d => <li key={d}>{d}</li>)}</ul></details>
    </article>
  </section>;
}
