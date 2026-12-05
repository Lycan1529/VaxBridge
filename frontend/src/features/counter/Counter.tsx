import { useMemo, useRef, useState, useEffect } from 'react';
import { CASE_VACCINES, swissDate, t } from '../../integration/engine';
import type { Lang, Tri, VaccineId } from '../../integration/types';
import { ageFromBirthDate, ageInput, prototypeAssess, type ProtoOutcome } from '../../integration/v1';
import { Citations } from '../../components/Citations';
import { Icon } from '../../components/Icon';
import { fill, RISK_FACTORS, UI_TEXT } from '../../i18n/ui';
import { parseQuick } from './quickInput';
import { contextInput, type Patient, type Settings } from '../../state';
import { ResultCard } from './ResultCard';
import { needsReview } from '../booklet/review';

/** Answers for the selected vaccines (prototype mode: rules approved for prototype testing by GSK). */
export function useAssessment(patient: Patient, settings: Settings): ProtoOutcome | null {
  return useMemo(() => patient.vaccines.length ? prototypeAssess(contextInput(patient, settings), patient.answers, patient.vaccines) : null,
    [patient, settings]);
}

/** Questions the form itself asks; any other engine question is asked in the result column. */
const FORM_QUESTIONS = new Set(['PREGNANT', 'IMMUNODEFICIENT', 'HAS_BOOKLET']);

export function Counter({ lang, patient, settings, results, onChange, onSettings, onOpenBooklet, onAllDone, onOpenOverview }: {
  lang: Lang; patient: Patient; settings: Settings; results: ProtoOutcome | null;
  onChange: (p: Patient) => void; onSettings: (s: Settings) => void; onOpenBooklet?: () => void; onAllDone?: () => void; onOpenOverview?: () => void;
}) {
  const u = UI_TEXT[lang];
  const [quick, setQuick] = useState('');
  const parsed = quick.trim() ? parseQuick(quick) : null;
  const applyQuick = () => {
    if (!parsed) return;
    if (parsed.canton) onSettings({ ...settings, canton: parsed.canton });
    onChange({
      ...patient,
      age: parsed.age ?? patient.age,
      vaccines: parsed.vaccines.length ? parsed.vaccines : patient.vaccines,
      pregnant: parsed.pregnant ? true : patient.pregnant,
    });
    setQuick('');
  };
  const toggleVaccine = (v: VaccineId) => onChange({
    ...patient, vaccines: patient.vaccines.includes(v) ? patient.vaccines.filter(x => x !== v) : [...patient.vaccines, v],
  });
  const toggleRisk = (k: string) => {
    const cur = patient.riskFactors ?? [];
    onChange({ ...patient, riskFactors: cur.includes(k) ? cur.filter(x => x !== k) : [...cur, k] });
  };

  const ctx = contextInput(patient, settings);
  const ageState = ageInput(ctx);
  const birthAge = ageFromBirthDate(patient.birthDate, settings.date);
  const ageConflict = ageState.state === 'unknown' && ageState.reason === 'AGE_CONFLICTS_WITH_BIRTH_DATE';
  // what the pharmacist still has to record; each item jumps to its control
  const steps: { id: string; label: string; done: boolean }[] = [
    { id: 'f-age', label: u.age, done: ageState.state === 'known' },
    { id: 'f-vaccines', label: u.vaccines, done: patient.vaccines.length > 0 },
    { id: 'f-pregnant', label: u.pregnant, done: patient.pregnant !== undefined },
    { id: 'f-immuno', label: u.immuno, done: patient.immunodeficient !== undefined },
    { id: 'f-booklet', label: u.bookletShort, done: patient.hasBooklet !== undefined },
    // risk factors: recorded on the left, or every risk question the engine asked was answered on the right
    { id: 'f-risk', label: u.riskShort, done: patient.riskFactors !== null || (Object.keys(patient.answers).some(k => k.startsWith('RISK_'))
      && !(results && results.ok && results.questions.some(q => q.startsWith('RISK_')))) },
  ];
  const doneCount = steps.filter(x => x.done).length;
  const allDone = doneCount === steps.length && !!results && results.ok && results.questions.length === 0
    && results.results.length > 0 && results.results.every(r => r.verdict !== 'NEED_INFO');
  useEffect(() => { if (allDone) onAllDone?.(); }, [allDone]); // eslint-disable-line react-hooks/exhaustive-deps
  const extra = results && results.ok ? results.questions.filter(q => !FORM_QUESTIONS.has(q)) : [];
  // a section that has just been completed glows green; the next open section is gently highlighted and brought into view
  const sections = [
    { id: 'f-age', done: steps[0].done }, { id: 'f-vaccines', done: steps[1].done },
    { id: 'f-safety', done: steps[2].done && steps[3].done && steps[4].done }, { id: 'f-risk', done: steps[5].done },
  ];
  const doneKey = sections.map(x => (x.done ? 1 : 0)).join('');
  const prevDone = useRef(doneKey);
  const [spot, setSpot] = useState<string | null>(null);
  useEffect(() => {
    const before = prevDone.current; prevDone.current = doneKey;
    const justDone = sections.findIndex((x, i) => x.done && before[i] === '0');
    if (justDone < 0) return;
    const next = [...sections.slice(justDone + 1), ...sections.slice(0, justDone)].find(x => !x.done);
    if (!next) { setSpot(null); return; }
    setSpot(next.id);
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(next.id)?.scrollIntoView?.({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    const t = setTimeout(() => setSpot(s => (s === next.id ? null : s)), 1600);
    return () => clearTimeout(t);
  }, [doneKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const sec = (id: string) => `${sections.find(x => x.id === id)?.done ? ' sec-done' : ' sec-open'}${spot === id ? ' spotlight' : ''}`;
  const jump = (id: string) => { const el = document.getElementById(id); el?.scrollIntoView({ block: 'center', behavior: 'smooth' }); el?.querySelector<HTMLElement>('input, button')?.focus({ preventScroll: true }); };

  return <section aria-labelledby="counter-title" className="pane counter">
    <h2 id="counter-title" className="sr-only">{u.tabCounter}</h2>
    <div className="workspace">
      <div className="intake">
        <div className="row-1">
          <div className={`panel age-panel${sec('f-age')}`}>
            <div id="f-age" className={`age-box ${steps[0].done ? 'is-done' : ''}`}>
              <label className="age">
                <span>{u.age}</span>
                <input type="number" inputMode="numeric" min={0} max={120} placeholder="–" autoComplete="off"
                  value={patient.birthDate ? (birthAge ?? '') : patient.age ?? ''} disabled={!!patient.birthDate}
                  onChange={e => { const v = parseInt(e.target.value, 10); onChange({ ...patient, age: Number.isNaN(v) ? null : v }); }} />
              </label>
              {patient.birthDate && <span className="age-src">{fill(u.ageFromBirth, { date: swissDate(patient.birthDate) })}</span>}
            </div>
          </div>
          <form className="quick panel" onSubmit={e => { e.preventDefault(); applyQuick(); }}>
            <label><span>{u.quickLabel}</span>
              <input value={quick} onChange={e => setQuick(e.target.value)} placeholder={u.quickPlaceholder} autoComplete="off" enterKeyHint="done" />
            </label>
            <button type="submit" className="primary" disabled={!parsed || (!parsed.age && !parsed.canton && !parsed.vaccines.length)}>{u.quickApply}</button>
            {parsed && <p className="quick-preview" aria-live="polite">
              {u.quickRecognised}: {[parsed.age !== null ? `${u.age} ${parsed.age}` : null, parsed.canton,
                ...parsed.vaccines.map(v => t(lang, 'vaccine', v)), parsed.pregnant ? u.pregnant : null].filter(Boolean).join(' · ') || '—'}
              {parsed.unknownWords.length > 0 && <strong className="quick-unknown"> · {fill(u.quickUnknown, { words: parsed.unknownWords.join(', ') })}</strong>}
            </p>}
          </form>
        </div>
        <fieldset id="f-vaccines" className={`panel tiles${sec('f-vaccines')}`}>
          <legend>{u.vaccines}</legend>
          {CASE_VACCINES.map(v => <button key={v} type="button" className="tile" aria-pressed={patient.vaccines.includes(v)}
            onClick={() => toggleVaccine(v)}>{t(lang, 'vaccine', v)}</button>)}
        </fieldset>
        {ageConflict && <div className="alert" role="alert">
          {fill(u.ageConflict, { typed: String(patient.age), age: String(birthAge) })}{' '}
          <button type="button" className="primary small" onClick={() => onChange({ ...patient, age: null })}>{u.ageUseBirth}</button>
        </div>}

        <fieldset id="f-safety" className={`panel safety${sec('f-safety')}`}>
          <legend>{u.safety}</legend>
          <TriToggle id="f-pregnant" label={u.pregnant} value={patient.pregnant} lang={lang} onChange={v => onChange({ ...patient, pregnant: v })} />
          <TriToggle id="f-immuno" label={u.immuno} value={patient.immunodeficient} lang={lang} onChange={v => onChange({ ...patient, immunodeficient: v })} />
          <TriToggle id="f-booklet" label={u.booklet} value={patient.hasBooklet} lang={lang} onChange={v => onChange({ ...patient, hasBooklet: v })} />
        </fieldset>
        <fieldset id="f-risk" className={`panel chips risks${sec('f-risk')}`}>
          <legend>{u.riskFactors}</legend>
          <button type="button" className="chip chip-none" aria-pressed={patient.riskFactors !== null && patient.riskFactors.length === 0}
            onClick={() => onChange({ ...patient, riskFactors: [] })}>{u.riskNone}</button>
          {RISK_FACTORS.map(k => <button key={k} type="button" className="chip" aria-pressed={!!patient.riskFactors?.includes(k)} onClick={() => toggleRisk(k)}>{u.risk[k]}</button>)}
          <button type="button" className="link" onClick={() => onChange({ ...patient, riskFactors: null })}>{u.unknown}</button>
        </fieldset>
      </div>

      <button type="button" className="to-results primary" aria-hidden="true" tabIndex={-1}
        onClick={() => document.getElementById('results-anchor')?.scrollIntoView({ behavior: 'smooth' })}>
        {u.resultsTitle} · {doneCount}/{steps.length} ↓
      </button>
      <aside className="summary" id="results-anchor" aria-label={u.resultsTitle}>
        <div className="progress panel">
          <div className="progress-head">
            <strong>{u.recorded}</strong>
            <span className="progress-count">{doneCount}/{steps.length}</span>
          </div>
          <div className="bar" aria-hidden="true"><span style={{ width: `${(doneCount / steps.length) * 100}%` }} /></div>
          <ul className="steps">
            {steps.map(x => <li key={x.id}><button type="button" className={`step ${x.done ? 'done' : ''}`} onClick={() => jump(x.id)}>
              <span className="tick" aria-hidden="true">{x.done ? '✓' : ''}</span>{x.label}<span className="sr-only">{x.done ? ` – ${u.stepDone}` : ` – ${u.stepOpen}`}</span>
            </button></li>)}
          </ul>
        </div>

        {patient.history && <div className="banner" role="status">
          {u.historyLoaded}: <strong>{patient.historyName}</strong>{' '}
          <button type="button" className="link" onClick={() => onChange({ ...patient, history: null, historyName: null, historyLink: null, birthDate: null })}>{u.remove}</button>
        </div>}

        {!results && <div className="empty"><p>{u.emptyHint}</p></div>}
        {results && !results.ok && <div className="alert" role="status">{v1AgeText(u, results.reason)}</div>}
        {results && results.ok && <>
          {extra.length > 0 && <div className="questions" role="group" aria-label={u.openQuestions}>
            <h3>{u.openQuestions}</h3>
            {extra.map(q => <div key={q} className="question">
              <span>{t(lang, 'question', q)}</span>
              <span className="qbtns">
                <button type="button" onClick={() => onChange({ ...patient, answers: { ...patient.answers, [q]: true } })}>{u.yes}</button>
                <button type="button" onClick={() => onChange({ ...patient, answers: { ...patient.answers, [q]: false } })}>{u.no}</button>
              </span>
            </div>)}
          </div>}
          {results.results.some(r => r.reason === 'HISTORY_UNRESOLVED') && <BookletCheck lang={lang} patient={patient} onOpenBooklet={onOpenBooklet} />}
          <div className="results">
            {results.results.map(r => <ResultCard key={r.vaccine} r={r} lang={lang} canton={settings.canton} date={settings.date} compact />)}
          </div>
          {allDone && onOpenOverview && <button type="button" className="primary" onClick={onOpenOverview}>{u.showOverview}</button>}
          {results.together && <div className="together"><strong>{u.together}</strong> {t(lang, 'together', results.together.code)} <Citations ids={results.together.cite} lang={lang} /></div>}
        </>}
      </aside>
    </div>
  </section>;
}

/** Why the booklet holds the answers back, in plain words, with the way to fix it. */
function BookletCheck({ lang, patient, onOpenBooklet }: { lang: Lang; patient: Patient; onOpenBooklet?: () => void }) {
  const u = UI_TEXT[lang];
  const h = patient.history ?? [];
  const live = h.filter(e => e.review !== 'rejected');
  const pending = h.filter(needsReview).length;
  const unreadable = live.filter(e => e.legible === false).length;
  const unstamped = live.filter(e => e.review === 'confirmed' && e.verified !== 'stamp' && e.verified !== 'signature').length;
  const causes = [
    !patient.birthDate && u.bookletNoBirth,
    pending > 0 && fill(u.bookletPending, { n: pending }),
    unreadable > 0 && fill(u.bookletUnreadable, { n: unreadable }),
    unstamped > 0 && fill(u.bookletUnstamped, { n: unstamped }),
  ].filter(Boolean) as string[];
  return <div className="alert booklet-check" role="status" data-testid="booklet-check">
    <strong>{u.bookletCheckTitle}</strong>
    <ul>{(causes.length ? causes : [u.bookletOther]).map(c => <li key={c}>{c}</li>)}</ul>
    {onOpenBooklet && <button type="button" className="primary" onClick={onOpenBooklet}>{u.openBooklet}</button>}
  </div>;
}

function v1AgeText(u: (typeof UI_TEXT)[Lang], reason: string) {
  return reason === 'AGE_CONFLICTS_WITH_BIRTH_DATE' ? u.ageConflictShort : reason === 'ASSESSMENT_FAILED' ? u.assessmentFailed : u.needAge;
}

function TriToggle({ id, label, value, onChange, lang }: { id: string; label: string; value: Tri; onChange: (v: Tri) => void; lang: Lang }) {
  const u = UI_TEXT[lang];
  const opts: { v: Tri; text: string }[] = [{ v: true, text: u.yes }, { v: false, text: u.no }, { v: undefined, text: u.unknown }];
  return <div id={id} className={`tri ${value === undefined ? '' : 'is-done'}`} role="radiogroup" aria-label={label}>
    <span className="tri-label">{label}</span>
    {opts.map(o => <button key={String(o.v)} type="button" role="radio" aria-checked={value === o.v}
      className={`tri-opt tri-${String(o.v)}`} onClick={() => onChange(o.v)}>{o.text}</button>)}
  </div>;
}
