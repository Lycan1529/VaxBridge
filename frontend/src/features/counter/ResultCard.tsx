import { Citations, CalcSteps, MsgList } from '../../components/Citations';
import { swissDate, t } from '../../integration/engine';
import type { CounterItem, Lang } from '../../integration/types';
import { UI_TEXT } from '../../i18n/ui';

const ICON: Record<string, string> = { GIVE_COVERED: '✓', GIVE_SELFPAY: '✓', REFER_DOCTOR: '→', NOT_RECOMMENDED: '–', NOT_DUE: '◷', NEED_INFO: '?' };
const LAYERS = ['recommended', 'covered', 'canton', 'doctor'] as const;

/** One vaccine: the engine's verdict and its four independently sourced layers. */
export function ResultCard({ r, lang, canton }: { r: CounterItem; lang: Lang; canton: string }) {
  const u = UI_TEXT[lang];
  const doctorReasons = r.layers.doctor.reasons || [];
  return <article className={`card verdict-${r.verdict}`} aria-labelledby={`v-${r.vaccine}`} data-verdict={r.verdict}>
    <header className="card-head">
      <span className="ico" aria-hidden="true">{ICON[r.verdict]}</span>
      <div>
        <h3 id={`v-${r.vaccine}`} className="vname">{t(lang, 'vaccine', r.vaccine)}</h3>
        <div className="verdict">{t(lang, 'verdict', r.verdict)}</div>
        {r.reason && <div className="reason">{t(lang, 'reason', r.reason)}</div>}
      </div>
    </header>
    <table className="layers">
      <tbody>
        {LAYERS.map(k => {
          const l = r.layers[k];
          return <tr key={k}>
            <th scope="row">{t(lang, 'layer', k)}</th>
            <td className={`val val-${l.value}`}>{t(lang, 'value', l.value)}</td>
            <td><Citations ids={l.cite} lang={lang} /></td>
          </tr>;
        })}
      </tbody>
    </table>
    {doctorReasons.length > 0 && <MsgList items={doctorReasons} group="reason" lang={lang} className="notes doctor" />}
    {r.history && <CalcSteps steps={r.history.calc} lang={lang}
      summary={t(lang, 'status', r.history.status) + (r.history.due ? ` · ${u.due} ${swissDate(r.history.due)}` : '')} />}
    {r.notes.length > 0 && <MsgList items={r.notes} group="note" lang={lang} />}
    {r.layers.canton.generalConditions && <p className="cond"><strong>{u.cantonConditions} {canton}:</strong> <span lang="en">{r.layers.canton.generalConditions}</span></p>}
  </article>;
}
