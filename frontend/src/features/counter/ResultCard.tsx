import { t } from '../../integration/engine';
import type { Lang } from '../../integration/types';
import type { V1Result } from '../../integration/v1';
import type { V1Outcome } from '../../integration/v1-types';
import { UI_TEXT, v1Text } from '../../i18n/ui';

const DIMENSIONS = ['clinical', 'cantonal_permission', 'medical_order', 'doctor_required', 'insurance'] as const;

/**
 * One vaccine as the shared v1 adapter returns it: six separate outputs, each with its status, reason and
 * missing information. A card counts as answered only if no output is unknown; until then it is NEED_INFO.
 */
export function ResultCard({ r, lang }: { r: V1Result; lang: Lang }) {
  const u = UI_TEXT[lang];
  if (!r.ok) {
    return <article className="card verdict-NEED_INFO" data-verdict="NEED_INFO" aria-labelledby={`v-${r.vaccine}`}>
      <header className="card-head"><span className="ico" aria-hidden="true">?</span><div>
        <h3 id={`v-${r.vaccine}`} className="vname">{t(lang, 'vaccine', r.vaccine)}</h3>
        <div className="verdict">{u.assessmentFailed}</div>
      </div></header>
    </article>;
  }
  const a = r.assessment;
  const outputs: [string, V1Outcome][] = [...DIMENSIONS.map(k => [k, a[k]] as [string, V1Outcome]), ['safety', a.safety.decision]];
  const open = outputs.some(([, o]) => o.status === 'unknown' || o.status === 'contradictory');
  const missing = [...new Set(outputs.flatMap(([, o]) => o.missing_information))];
  return <article className="card verdict-NEED_INFO" aria-labelledby={`v-${r.vaccine}`} data-verdict={open ? 'NEED_INFO' : 'ANSWERED'}>
    <header className="card-head">
      <span className="ico" aria-hidden="true">?</span>
      <div>
        <h3 id={`v-${r.vaccine}`} className="vname">{t(lang, 'vaccine', r.vaccine)}</h3>
        <div className="verdict">{u.noDecision}</div>
      </div>
    </header>
    <table className="layers">
      <tbody>{outputs.map(([k, o]) => <tr key={k} data-dimension={k} data-status={o.status}>
        <th scope="row">{u.dimension[k as keyof typeof u.dimension]}</th>
        <td className={`val val-${o.status}`}>{u.v1Status[o.status as keyof typeof u.v1Status] ?? o.status}</td>
        <td className="reason">{v1Text(lang, o.reason)}</td>
      </tr>)}</tbody>
    </table>
    {missing.length > 0 && <div className="missing"><strong>{u.missingInfo}</strong>
      <ul>{missing.map(m => <li key={m}>{v1Text(lang, m)}</li>)}</ul></div>}
    {a.trace.citations.length === 0 && <p className="cond">{u.noVerifiedSources}</p>}
  </article>;
}
