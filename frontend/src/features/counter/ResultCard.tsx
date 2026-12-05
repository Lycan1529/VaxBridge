import { Citations, CalcSteps, MsgList } from '../../components/Citations';
import { swissDate, t } from '../../integration/engine';
import type { Lang } from '../../integration/types';
import type { ProtoItem } from '../../integration/v1';
import { fill, UI_TEXT } from '../../i18n/ui';
import { Icon, type IconName } from '../../components/Icon';

const ICON: Record<string, IconName> = {
  GIVE_COVERED: 'check', GIVE_SELFPAY: 'check', REFER_DOCTOR: 'doctor', NOT_RECOMMENDED: 'minus', NOT_DUE: 'clock', NEED_INFO: 'question',
};
const LAYERS = ['recommended', 'covered', 'canton', 'doctor'] as const;
/** a layer value that speaks for the vaccination today (green), against it (red), or open (amber) */
const TONE: Record<string, 'pos' | 'neg' | 'open' | 'neutral'> = {
  yes: 'pos', allowed: 'pos', optional: 'neutral', no: 'neg', not_allowed: 'neg', not_allowed_first_dose: 'neg', below_min_age: 'neg',
  ask: 'open', ask_followup: 'open', unknown: 'open', not_in_pharmacy_yet: 'neg',
};

/** One vaccine: the engine's answer, the four separately sourced rule layers, and who approved the rules. */
export function ResultCard({ r, lang, canton, date, compact = false }: { r: ProtoItem; lang: Lang; canton: string; date?: string; compact?: boolean }) {
  const u = UI_TEXT[lang];
  const doctorReasons = r.layers.doctor.reasons || [];
  const tone = (k: string, v: string) => (k === 'doctor' ? (v === 'yes' ? 'neg' : v === 'no' ? 'pos' : 'open') : TONE[v] ?? 'neutral');
  const overdue = !!(r.history?.due && date && r.history.due < date && ['BOOSTER_DUE', 'CATCH_UP', 'DUE'].includes(r.history.status));
  const overdueLine = overdue && <p className="overdue" data-testid="overdue" role="status"><Icon name="clock" size={16} /> {fill(u.overdue, { date: swissDate(r.history!.due!) })}</p>;
  // at the counter: one line per vaccine (name + answer); the full sources are on the overview tab
  if (compact) return <article className={`card compact verdict-${r.verdict}`} aria-labelledby={`v-${r.vaccine}`} data-verdict={r.verdict}>
    <header className="card-head">
      <span className="ico" aria-hidden="true"><Icon name={ICON[r.verdict] ?? 'question'} /></span>
      <div className="card-title">
        <h3 id={`v-${r.vaccine}`} className="vname">{t(lang, 'vaccine', r.vaccine)}</h3>
        <p className="verdict">{r.reason === 'HISTORY_UNRESOLVED' ? u.bookletCheckTitle : t(lang, 'verdict', r.verdict)}</p>
      </div>
    </header>
    {overdueLine}
  </article>;
  return <article className={`card verdict-${r.verdict}`} aria-labelledby={`v-${r.vaccine}`} data-verdict={r.verdict}>
    <header className="card-head">
      <span className="ico" aria-hidden="true"><Icon name={ICON[r.verdict] ?? 'question'} /></span>
      <div className="card-title">
        <h3 id={`v-${r.vaccine}`} className="vname">{t(lang, 'vaccine', r.vaccine)}</h3>
        <p className="verdict">{r.reason === 'HISTORY_UNRESOLVED' ? u.bookletCheckTitle : t(lang, 'verdict', r.verdict)}</p>
        {r.reason && <p className="reason">{t(lang, 'reason', r.reason)}</p>}
      </div>
    </header>
    <ul className="layers">
      {LAYERS.map(k => {
        const l = r.layers[k];
        return <li key={k} className={`layer tone-${tone(k, l.value)}`} data-layer={k} data-value={l.value}>
          <span className="dot" aria-hidden="true" />
          <span className="layer-name">{t(lang, 'layer', k)}</span>
          <span className="layer-val">{t(lang, 'value', l.value)}</span>
          <Citations ids={l.cite} lang={lang} />
          {/* the canton's own conditions sit where the permission is shown, not folded away: the pharmacist checks them before vaccinating */}
          {k === 'canton' && r.layers.canton.generalConditions && <p className="cond" data-testid="canton-conditions">
            <strong>{fill(u.cantonCheck, { canton })}</strong> <span lang="en">{r.layers.canton.generalConditions}</span>
          </p>}
        </li>;
      })}
    </ul>
    {/* display only: the due date comes from the rules; a date before today's consultation date is shown as overdue */}
    {overdueLine}
    {doctorReasons.length > 0 && <MsgList items={doctorReasons} group="reason" lang={lang} className="notes doctor" />}
    {r.history && <CalcSteps steps={r.history.calc} lang={lang}
      summary={t(lang, 'status', r.history.status) + (r.history.due ? ` · ${u.due} ${swissDate(r.history.due)}` : '')} />}
    {r.notes.length > 0 && <details className="more">
      <summary>{fill(u.moreNotes, { n: String(r.notes.length) })}</summary>
      <MsgList items={r.notes} group="note" lang={lang} />
    </details>}
    <footer className="approval">
      {r.approval
        ? <details>
          <summary data-approved="true"><Icon name="seal" />{fill(u.approvedBy, { org: r.approval.organisation, date: swissDate(r.approval.date) })}</summary>
          <p className="approval-basis">{r.approval.authorised_by} · {u.ruleSet} {r.approval.rule_set_version}<br /><span lang="en">{r.approval.basis}</span></p>
        </details>
        : r.blockedBy.length > 0 && <p className="not-approved" data-approved="false">{r.blockedBy.map(b => t(lang, 'reason', b)).join(' · ')}</p>}
    </footer>
  </article>;
}
