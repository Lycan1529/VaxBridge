import { useState, type ReactNode } from 'react';
import { CANTONS, engine, swissDate, t } from '../../integration/engine';
import type { CounterResult, Lang } from '../../integration/types';
import { fill, LANGS, PATIENT_VERDICT, UI_TEXT } from '../../i18n/ui';
import type { Outcome } from '../../integration/engine';
import type { Settings } from '../../state';
import { INFOVAC_PAGES, isInfoLang, PATIENT_INFO, SWISSMEDICINFO_URL, type InfoPage, type InfoParagraph } from './patientInfo';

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
        <DiseaseInfo vaccine={r.vaccine} lang={lang} />
      </section>)}
      <p className="disclaimer">{p.explainerDisclaimer}</p>
      <details className="srcs"><summary>{p.checkedSources}</summary><ul>{docs.map(d => <li key={d}>{d}</li>)}</ul></details>
    </article>
  </section>;
}

const ext = { target: '_blank', rel: 'noreferrer noopener' } as const;

function Paragraphs({ items }: { items: InfoParagraph[] }) {
  // consecutive list items become one list; text is shown exactly as fetched
  const groups: InfoParagraph[][] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (item.list && last?.[0].list) last.push(item); else groups.push([item]);
  }
  return <>{groups.map((g, i) => g[0].list
    ? <ul key={i}>{g.map((x, j) => <li key={j}>{x.text}</li>)}</ul>
    : <p key={i}>{g[0].text}</p>)}</>;
}

/** Disease + known side effects, verbatim from Infovac when fetched; otherwise (or in English) the links only. */
function DiseaseInfo({ vaccine, lang }: { vaccine: string; lang: Lang }) {
  const p = UI_TEXT[lang];
  const links = INFOVAC_PAGES[vaccine] ?? [];
  const pages = isInfoLang(lang) ? (PATIENT_INFO?.vaccines[vaccine] ?? []).map(x => x[lang]).filter((x): x is InfoPage => !!x) : [];
  const product = <p className="info-src">{p.productInfo} <a href={SWISSMEDICINFO_URL} {...ext}>swissmedicinfo.ch</a></p>;
  if (!pages.length) {
    return <div className="info">
      {isInfoLang(lang)
        ? <p className="info-src">{p.infoLinks} {links.map(l => <a key={l[lang]} href={l[lang]} {...ext}>{l[lang].replace(/^https:\/\/www\./, '')}</a>).reduce<ReactNode[]>((a, x) => a.length ? [...a, ' · ', x] : [x], [])}</p>
        : <p className="info-src">{p.infoOnlyDeFrIt} {links.flatMap(l => (['de', 'fr', 'it'] as const).map(k => <a key={l[k]} href={l[k]} {...ext}>{k.toUpperCase()}</a>)).reduce<ReactNode[]>((a, x) => a.length ? [...a, ' · ', x] : [x], [])}</p>}
      {product}
    </div>;
  }
  return <div className="info">
    {pages.map(page => <details key={page.url} open>
      <summary>{page.title}</summary>
      {page.disease.length > 0 && <><h4>{p.infoDisease}</h4><Paragraphs items={page.disease} /></>}
      {page.sideHeading && page.sideEffects.length > 0 && <><h4>{page.sideHeading}</h4><Paragraphs items={page.sideEffects} /></>}
      <p className="info-src">{fill(p.infoSource, { title: page.title, modified: page.modified ? swissDate(page.modified) : '—', retrieved: swissDate(PATIENT_INFO!.retrieved) })}{' '}
        <a href={page.url} {...ext}>{page.url.replace(/^https:\/\/www\./, '')}</a></p>
    </details>)}
    {product}
  </div>;
}
