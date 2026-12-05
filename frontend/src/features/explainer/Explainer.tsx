import { useEffect, useMemo, useState } from 'react';
import { CANTONS, swissDate, t } from '../../integration/engine';
import type { Lang } from '../../integration/types';
import type { ProtoOutcome } from '../../integration/v1';
import { Icon } from '../../components/Icon';
import { fill, UI_TEXT } from '../../i18n/ui';
import { Citations } from '../../components/Citations';
import { ResultCard } from '../counter/ResultCard';
import type { Settings } from '../../state';
import { openPatientWindow, opensFullScreen, PatientPortal, PatientSheet, type Talk } from './PatientWindow';
import { PATIENT_TEXT } from './patientText';
import { buildSheet, generalItem } from './sheet';
import { CASE_VACCINES } from '../../integration/engine';
import { Item } from './PatientWindow';
import { LangMenu } from '../../components/LangMenu';

/**
 * Overview tab: every vaccine with its answer and all sourced details (opens by itself once the counter is complete).
 * "Your options" opens the patient view with ONLY the vaccines possible today, explained in plain words.
 * While a question is still open, nothing is shown.
 */
export function Explainer({ uiLang, results, settings, onBack }: { uiLang: Lang; results: ProtoOutcome | null; settings: Settings; onBack?: () => void }) {
  const [patientLang, setPatientLang] = useState<Lang>(uiLang);
  const [talk, setTalk] = useState<Talk>({ qa: [], ended: false });
  const [pw, setPw] = useState<{ win: Window; root: HTMLElement } | null>(null);
  const [inline, setInline] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const u = UI_TEXT[uiLang];
  const ready = !!results && results.ok && !results.questions.length && !results.results.some(r => r.verdict === 'NEED_INFO');
  const sheet = useMemo(() => ready && results?.ok ? buildSheet(results, patientLang, settings.date, settings.canton) : null,
    [ready, results, patientLang, settings.date, settings.canton]);

  // a new consultation (new answers) starts a new conversation; the old one is gone (memory only)
  // compared by content, not object identity, so a re-render with the same answers never wipes the conversation
  const consultation = useMemo(() => JSON.stringify(results), [results]);
  useEffect(() => { setTalk({ qa: [], ended: false }); }, [consultation]);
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

  // general education does not wait for the assessment: Infovac's texts per vaccine, no personal verdict or cost
  const general = <GeneralInfo lang={patientLang} setLang={setPatientLang} />;
  if (!results) return <section className="pane"><p className="empty">{u.explainerEmpty}</p>{general}</section>;
  if (!results.ok || results.questions.length || results.results.some(r => r.verdict === 'NEED_INFO')) {
    return <section className="pane"><p className="gate" role="status">{u.explainerIncomplete}</p>{general}</section>;
  }
  const cantonName = CANTONS.find(c => c.code === settings.canton)?.name ?? settings.canton;
  const possible = results.results.filter(r => r.verdict === 'GIVE_COVERED' || r.verdict === 'GIVE_SELFPAY').length;

  return <section className="pane overview" aria-labelledby="overview-title">
    <header className="overview-head">
      <div>
        <h2 id="overview-title">{u.overviewTitle}</h2>
        <p className="meta">{fill(u.explainerFor, { date: swissDate(settings.date), canton: cantonName })} · {fill(u.overviewCount, { n: String(results.results.length), k: String(possible) })}</p>
      </div>
      <div className="overview-actions no-print">
        {onBack && <button type="button" onClick={onBack}>{u.backToCounter}</button>}
        <button type="button" onClick={() => window.print()}><Icon name="print" size={18} /> {u.print}</button>
        <button type="button" className="primary" data-testid="open-patient-window" onClick={openWindow}>{u.yourOptions}</button>
      </div>
    </header>
    {sheet && (pw || inline) && (() => {
      const body = <PatientSheet sheet={sheet} lang={patientLang} setLang={setPatientLang} talk={talk} setTalk={setTalk}
        onPrint={() => (pw && pw.win !== window ? pw.win : window).print()} onClose={pw ? undefined : () => setInline(false)} />;
      return pw ? <PatientPortal target={pw.root}>{body}</PatientPortal>
        : <div className="patient-overlay" role="dialog" aria-modal="true" aria-label={PATIENT_TEXT[patientLang].windowTitle}>
          {blocked && <p className="gate no-print" role="status">{PATIENT_TEXT[uiLang].blocked}</p>}
          {body}
        </div>;
    })()}
    <p className="proto-label" data-testid="proto-label">{u.prototypeBadge} · {u.prototypeNote}</p>
    <div className="overview-grid">
      {results.results.map(r => <ResultCard key={r.vaccine} r={r} lang={uiLang} canton={settings.canton} date={settings.date} />)}
    </div>
    {results.together && <p className="together"><strong>{u.together}</strong> {t(uiLang, 'together', results.together.code)} <Citations ids={results.together.cite} lang={uiLang} /></p>}
  </section>;
}

function GeneralInfo({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  const p = PATIENT_TEXT[lang];
  const [vaccine, setVaccine] = useState<string>(CASE_VACCINES[0]);
  return <section className="general-info patient-sheet" aria-labelledby="general-title" data-testid="general-info" lang={lang}>
    <div className="general-head">
      <h2 id="general-title">{p.generalTitle}</h2>
      <LangMenu value={lang} onChange={setLang} label="Language / Sprache / Langue / Lingua" />
    </div>
    <p className="pw-intro">{p.generalIntro}</p>
    <div className="general-pick" role="tablist" aria-label={p.generalPick}>
      {CASE_VACCINES.map(v => <button key={v} type="button" role="tab" aria-selected={vaccine === v} className="chip" onClick={() => setVaccine(v)}>{t(lang, 'vaccine', v)}</button>)}
    </div>
    <div key={vaccine + lang} className="general-body" role="tabpanel"><Item item={generalItem(vaccine, lang)} lang={lang} /></div>
  </section>;
}
