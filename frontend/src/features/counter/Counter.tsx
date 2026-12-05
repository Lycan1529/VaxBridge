import { useMemo, useState } from 'react';
import { CASE_VACCINES, t } from '../../integration/engine';
import type { Lang, Tri, VaccineId } from '../../integration/types';
import { assess, type V1Result } from '../../integration/v1';
import { fill, RISK_FACTORS, UI_TEXT } from '../../i18n/ui';
import { parseQuick } from './quickInput';
import { contextInput, type Patient, type Settings } from '../../state';
import { ResultCard } from './ResultCard';

/** Assessments for the selected vaccines, only through the shared v1 adapter. */
export function useAssessment(patient: Patient, settings: Settings, lang: Lang): V1Result[] | null {
  return useMemo(() => patient.vaccines.length ? assess(contextInput(patient, settings), patient.vaccines, lang) : null,
    [patient, settings, lang]);
}

export function Counter({ lang, patient, settings, results, onChange, onSettings }: {
  lang: Lang; patient: Patient; settings: Settings; results: V1Result[] | null;
  onChange: (p: Patient) => void; onSettings: (s: Settings) => void;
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

  return <section aria-labelledby="counter-title" className="pane">
    <h2 id="counter-title" className="sr-only">{u.tabCounter}</h2>
    <form className="quick" onSubmit={e => { e.preventDefault(); applyQuick(); }}>
      <label><span>{u.quickLabel}</span>
        <input value={quick} onChange={e => setQuick(e.target.value)} placeholder={u.quickPlaceholder} autoComplete="off" />
      </label>
      <button type="submit" className="primary" disabled={!parsed || (!parsed.age && !parsed.canton && !parsed.vaccines.length)}>{u.quickApply}</button>
      {parsed && <p className="quick-preview" aria-live="polite">
        {u.quickRecognised}: {[parsed.age !== null ? `${u.age} ${parsed.age}` : null, parsed.canton,
          ...parsed.vaccines.map(v => t(lang, 'vaccine', v)), parsed.pregnant ? u.pregnant : null].filter(Boolean).join(' · ') || '—'}
        {parsed.unknownWords.length > 0 && <strong className="quick-unknown"> · {fill(u.quickUnknown, { words: parsed.unknownWords.join(', ') })}</strong>}
      </p>}
    </form>
    <div className="input-row">
      <label className="age">
        <span>{u.age}</span>
        <input type="number" inputMode="numeric" min={0} max={120} placeholder="55" autoComplete="off"
          value={patient.birthDate ? '' : patient.age ?? ''} disabled={!!patient.birthDate}
          onChange={e => { const v = parseInt(e.target.value, 10); onChange({ ...patient, age: Number.isNaN(v) ? null : v }); }} />
      </label>
      <fieldset className="chips">
        <legend>{u.vaccines}</legend>
        {CASE_VACCINES.map(v => <button key={v} type="button" className="chip" aria-pressed={patient.vaccines.includes(v)}
          onClick={() => toggleVaccine(v)}>{t(lang, 'vaccine', v)}</button>)}
      </fieldset>
    </div>

    <fieldset className="safety">
      <legend>{u.safety}</legend>
      <TriToggle label={u.pregnant} value={patient.pregnant} lang={lang} onChange={v => onChange({ ...patient, pregnant: v })} />
      <TriToggle label={u.immuno} value={patient.immunodeficient} lang={lang} onChange={v => onChange({ ...patient, immunodeficient: v })} />
      <TriToggle label={u.booklet} value={patient.hasBooklet} lang={lang} onChange={v => onChange({ ...patient, hasBooklet: v })} />
    </fieldset>
    <fieldset className="chips risks">
      <legend>{u.riskFactors}</legend>
      {RISK_FACTORS.map(k => <button key={k} type="button" className="chip" aria-pressed={!!patient.riskFactors?.includes(k)} onClick={() => toggleRisk(k)}>{u.risk[k]}</button>)}
      <button type="button" className="chip" aria-pressed={patient.riskFactors !== null && patient.riskFactors.length === 0}
        onClick={() => onChange({ ...patient, riskFactors: [] })}>{u.riskNone}</button>
      <button type="button" className="link" onClick={() => onChange({ ...patient, riskFactors: null })}>{u.unknown}</button>
    </fieldset>

    {patient.history && <div className="banner" role="status">
      {u.historyLoaded}: <strong>{patient.historyName}</strong>{' '}
      <button type="button" className="link" onClick={() => onChange({ ...patient, history: null, historyName: null, historyLink: null, birthDate: null })}>{u.remove}</button>
    </div>}

    {!results && <p className="empty">{u.emptyHint}</p>}
    {results && <>
      <p className="gate" role="status">{u.noDecisionYet}</p>
      <div className="results">
        {results.map(r => <ResultCard key={r.vaccine} r={r} lang={lang} />)}
      </div>
    </>}
  </section>;
}

function TriToggle({ label, value, onChange, lang }: { label: string; value: Tri; onChange: (v: Tri) => void; lang: Lang }) {
  const u = UI_TEXT[lang];
  const opts: { v: Tri; text: string }[] = [{ v: true, text: u.yes }, { v: false, text: u.no }, { v: undefined, text: u.unknown }];
  return <div className="tri" role="radiogroup" aria-label={label}>
    <span className="tri-label">{label}</span>
    {opts.map(o => <button key={String(o.v)} type="button" role="radio" aria-checked={value === o.v}
      className={`tri-opt tri-${String(o.v)}`} onClick={() => onChange(o.v)}>{o.text}</button>)}
  </div>;
}
