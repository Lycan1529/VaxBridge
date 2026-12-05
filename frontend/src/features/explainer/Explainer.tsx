import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { CANTONS, swissDate, t } from '../../integration/engine';
import type { Lang } from '../../integration/types';
import type { ProtoOutcome } from '../../integration/v1';
import { Icon } from '../../components/Icon';
import { fill, LANGS, PATIENT_VERDICT, UI_TEXT } from '../../i18n/ui';
import type { Settings } from '../../state';
import { INFOVAC_PAGES, isInfoLang, PATIENT_INFO, SWISSMEDICINFO_URL, type InfoPage } from './patientInfo';
import { Paragraphs } from './Paragraphs';
import { openPatientWindow, opensFullScreen, PatientPortal, PatientSheet, type Talk } from './PatientWindow';
import { PATIENT_TEXT } from './patientText';
import { buildSheet } from './sheet';

/**
 * Patient handout: the answer per vaccine in plain words (from rules GSK approved for prototype testing), then the
 * disease and side-effect information verbatim from Infovac. While a question is still open, no answer is printed.
 */
export function Explainer({ uiLang, results, settings }: { uiLang: Lang; results: ProtoOutcome | null; settings: Settings }) {
  const [lang, setLang] = useState<Lang>(uiLang);
  const [patientLang, setPatientLang] = useState<Lang>(uiLang);
  const [talk, setTalk] = useState<Talk>({ qa: [], ended: false });
  const [pw, setPw] = useState<{ win: Window; root: HTMLElement } | null>(null);
  const [inline, setInline] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const u = UI_TEXT[uiLang];
  const p = UI_TEXT[lang];
  const ready = !!results && results.ok && !results.questions.length && !results.results.some(r => r.verdict === 'NEED_INFO');
  const sheet = useMemo(() => ready && results?.ok ? buildSheet(results, patientLang, settings.date, settings.canton) : null,
    [ready, results, patientLang, settings.date, settings.canton]);

  // a new consultation (new answers) starts a new conversation; the old one is gone (memory only)
  useEffect(() => { setTalk({ qa: [], ended: false }); }, [results]);
  useEffect(() => {
    if (!pw || pw.win === window) return;
    // only a really closed window ends it (Safari fires "pagehide" when merely switching tabs)
    const id = setInterval(() => { if (pw.win.closed) setPw(null); }, 1000);
    return () => clearInterval(id);
  }, [pw]);
  useEffect(() => () => { if (pw && pw.win !== window) pw.win.close(); }, [pw]);
  useEffect(() => { if (!sheet && pw) { if (pw.win !== window) pw.win.close(); else pw.root.remove(); setPw(null); } }, [sheet, pw]);
  useEffect(() => { if (pw && pw.win !== window) pw.win.document.title = PATIENT_TEXT[patientLang].windowTitle; }, [pw, patientLang]);

  function openWindow() {
    if (pw && pw.win !== window && !pw.win.closed) { pw.win.focus(); return; }
    if (opensFullScreen()) { setInline(true); setBlocked(false); return; }
    const w = openPatientWindow(PATIENT_TEXT[patientLang].windowTitle);
    setInline(!w); setBlocked(!w);
    setPw(w);
  }

  if (!results) return <section className="pane"><p className="empty">{u.explainerEmpty}</p></section>;
  if (!results.ok || results.questions.length || results.results.some(r => r.verdict === 'NEED_INFO')) {
    return <section className="pane"><p className="gate" role="status">{u.explainerIncomplete}</p></section>;
  }
  const cantonName = CANTONS.find(c => c.code === settings.canton)?.name ?? settings.canton;
  const approval = results.authorisation;

  return <section className="pane explainer" aria-labelledby="explainer-title">
    <div className="input-row no-print">
      <div className="lang" role="group" aria-label={u.explainerLang}>
        <span>{u.explainerLang}</span>
        {LANGS.map(l => <button key={l.code} type="button" aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>{l.label}</button>)}
      </div>
      <button type="button" onClick={() => window.print()}><Icon name="print" size={20} /> {u.print}</button>
      <button type="button" className="primary" data-testid="open-patient-window" onClick={openWindow}>{PATIENT_TEXT[uiLang].open}</button>
    </div>
    {sheet && (pw || inline) && (() => {
      const body = <PatientSheet sheet={sheet} lang={patientLang} setLang={setPatientLang} talk={talk} setTalk={setTalk}
        onPrint={() => (pw && pw.win !== window ? pw.win : window).print()} onClose={pw ? undefined : () => setInline(false)} />;
      return pw ? <PatientPortal target={pw.root}>{body}</PatientPortal>
        : <div className="patient-overlay" role="dialog" aria-modal="true" aria-label={PATIENT_TEXT[patientLang].windowTitle}>
          {blocked && <p className="gate no-print" role="status">{PATIENT_TEXT[uiLang].blocked}</p>}
          {body}
        </div>;
    })()}
    <article className="handout" lang={lang}>
      <p className="proto-label" data-testid="proto-label">{UI_TEXT[lang].prototypeBadge} · {UI_TEXT[lang].prototypeNote}</p>
      <h2 id="explainer-title">{p.explainerTitle}</h2>
      <p className="meta">{fill(p.explainerFor, { date: swissDate(settings.date), canton: cantonName })}</p>
      {results.results.map(r => <section key={r.vaccine} className={`hand-item verdict-${r.verdict}`}>
        <h3>{t(lang, 'vaccine', r.vaccine)}</h3>
        <p className="hand-verdict">{PATIENT_VERDICT[lang][r.verdict as Exclude<typeof r.verdict, 'NEED_INFO'>]}</p>
        {r.history?.due && r.verdict === 'NOT_DUE' && <p>{p.nextDose} {swissDate(r.history.due)}</p>}
        <DiseaseInfo vaccine={r.vaccine} lang={lang} />
      </section>)}
      {approval && <p className="srcs">{fill(p.explainerApproved, { date: swissDate(approval.date) })}</p>}
      <p className="disclaimer">{p.explainerDisclaimer}</p>
    </article>
  </section>;
}

const ext = { target: '_blank', rel: 'noreferrer noopener' } as const;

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
