import { useState, type ReactNode } from 'react';
import { CANTONS, swissDate, t } from '../../integration/engine';
import type { Lang, VaccineId } from '../../integration/types';
import { fill, LANGS, UI_TEXT } from '../../i18n/ui';
import type { Settings } from '../../state';
import { INFOVAC_PAGES, isInfoLang, PATIENT_INFO, SWISSMEDICINFO_URL, type InfoPage, type InfoParagraph } from './patientInfo';

/**
 * Patient handout. While no rule is approved there is no vaccination decision to explain, so the handout
 * carries only the disease and side-effect information (verbatim from Infovac, or the links) for the vaccines
 * the person asked about, and says plainly that no decision has been made.
 */
export function Explainer({ uiLang, vaccines, settings }: { uiLang: Lang; vaccines: VaccineId[]; settings: Settings }) {
  const [lang, setLang] = useState<Lang>(uiLang);
  const u = UI_TEXT[uiLang];
  const p = UI_TEXT[lang];
  if (!vaccines.length) return <section className="pane"><p className="empty">{u.explainerEmpty}</p></section>;
  const cantonName = CANTONS.find(c => c.code === settings.canton)?.name ?? settings.canton;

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
      <p className="gate" role="status">{p.explainerNoDecision}</p>
      {vaccines.map(v => <section key={v} className="hand-item">
        <h3>{p.explainerTopics}: {t(lang, 'vaccine', v)}</h3>
        <DiseaseInfo vaccine={v} lang={lang} />
      </section>)}
      <p className="disclaimer">{p.explainerDisclaimer}</p>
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
