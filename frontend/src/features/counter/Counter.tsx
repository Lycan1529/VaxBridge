import { useMemo } from 'react';
import { Citations } from '../../components/Citations';
import { applyAnswer, CASE_VACCINES, engine, safely, t } from '../../integration/engine';
import type { CounterResult, Facts, Lang, Tri, VaccineId } from '../../integration/types';
import { UI_TEXT } from '../../i18n/ui';
import { buildQuery, type Patient, type Settings } from '../../state';
import { ResultCard } from './ResultCard';

export function useCounterResult(patient: Patient, settings: Settings) {
  return useMemo(() => {
    const q = buildQuery(patient, settings);
    return q ? safely<CounterResult>(() => engine.counter(q)) : null;
  }, [patient, settings]);
}

const SAFETY: { key: 'pregnant' | 'immunodeficient' | 'hasBooklet'; label: 'pregnant' | 'immuno' | 'booklet' }[] = [
  { key: 'pregnant', label: 'pregnant' }, { key: 'immunodeficient', label: 'immuno' }, { key: 'hasBooklet', label: 'booklet' },
];

export function Counter({ lang, patient, settings, onChange }: {
  lang: Lang; patient: Patient; settings: Settings; onChange: (p: Patient) => void;
}) {
  const u = UI_TEXT[lang];
  const outcome = useCounterResult(patient, settings);
  const res = outcome?.ok ? outcome.value : null;

  const setFacts = (facts: Facts) => onChange({ ...patient, facts });
  const toggleVaccine = (v: VaccineId) => onChange({
    ...patient, vaccines: patient.vaccines.includes(v) ? patient.vaccines.filter(x => x !== v) : [...patient.vaccines, v],
  });
  const setTri = (key: 'pregnant' | 'immunodeficient' | 'hasBooklet', value: Tri) => setFacts({ ...patient.facts, [key]: value });

  return <section aria-labelledby="counter-title" className="pane">
    <h2 id="counter-title" className="sr-only">{u.tabCounter}</h2>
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
      {SAFETY.map(({ key, label }) => <TriToggle key={key} label={u[label]} value={patient.facts[key]} lang={lang}
        onChange={v => setTri(key, v)} />)}
    </fieldset>

    {patient.history && <div className="banner" role="status">
      {u.historyLoaded}: <strong>{patient.historyName}</strong>{' '}
      <button type="button" className="link" onClick={() => onChange({ ...patient, history: null, historyName: null, birthDate: null })}>{u.remove}</button>
    </div>}

    {!res && !outcome && <p className="empty">{u.emptyHint}</p>}
    {outcome && !outcome.ok && <p className="error" role="alert">{u.engineError}</p>}

    {res && <>
      {res.questions.length > 0 && <div className="questions" role="group" aria-label={u.openQuestions}>
        <h3>{u.openQuestions}</h3>
        {res.questions.map(q => <div key={q} className="question">
          <span>{t(lang, 'question', q)}</span>
          <span className="qbtns">
            <button type="button" onClick={() => setFacts(applyAnswer(patient.facts, q, true))}>{u.yes}</button>
            <button type="button" onClick={() => setFacts(applyAnswer(patient.facts, q, false))}>{u.no}</button>
          </span>
        </div>)}
      </div>}
      {res.assumptions.length > 0 && <p className="assume">{res.assumptions.map(a => t(lang, 'assumption', a)).join(' ')}</p>}
      {res.together && <p className="together"><strong>{u.together}</strong> {t(lang, 'together', res.together.code)} <Citations ids={res.together.cite} lang={lang} /></p>}
      <div className="results">
        {res.results.map(r => <ResultCard key={r.vaccine} r={r} lang={lang} canton={settings.canton} />)}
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
