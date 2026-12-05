/*
 * "Future vision" — a SEPARATE concept simulation, opened from the footer. It imitates the Navigator as it could be
 * if vaccination data could be stored safely. Everything is fictional and simulated in memory: no network request,
 * nothing stored, nothing shared with the counter assistant, booklet reader or patient explainer.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { CANTON_TILES, demandIndex, HOME, PATIENT, PHARMACIES, pharmacyCount, SERVICES, seeded, weeklyDemand, type Service } from './data';
import './vision.css';

type Tab = 'overview' | 'security' | 'simulation' | 'radar' | 'switzerland' | 'business' | 'roadmap';
const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' }, { id: 'security', label: 'Security' }, { id: 'simulation', label: 'Live simulation' },
  { id: 'radar', label: 'Pharmacy radar' }, { id: 'switzerland', label: 'Switzerland' }, { id: 'business', label: 'Business model' }, { id: 'roadmap', label: 'Roadmap' },
];

export default function Vision({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('overview');
  const box = useRef<HTMLDivElement>(null);
  // The parent re-renders every second (its clock) and passes a new onClose each time. Keep it in a ref so this
  // effect runs once: re-running it moved focus to the dialog every second, which closed the iPad keyboard.
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    box.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, []);
  useEffect(() => { box.current?.querySelector('.vz-body')?.scrollTo?.({ top: 0 }); }, [tab]);
  return <div className="vz" role="dialog" aria-modal="true" aria-label="Future vision (concept)" ref={box} tabIndex={-1} data-testid="vision">
    <div className="vz-ribbon">CONCEPT · FICTIONAL DATA · not part of the GSK prototype · nothing is stored or sent</div>
    <header className="vz-head">
      <div className="vz-brand"><span className="vz-logo" aria-hidden="true">VB</span><div><strong>VaxBridge · Beyond the case</strong><small>What if vaccination data could be stored safely?</small></div></div>
      <button type="button" className="vz-close" onClick={onClose}>Back to the prototype</button>
    </header>
    <nav className="vz-tabs" role="tablist" aria-label="Vision sections">
      {TABS.map(t => <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</button>)}
    </nav>
    <div className="vz-body">
      {tab === 'overview' && <Overview go={setTab} />}
      {tab === 'security' && <Security />}
      {tab === 'simulation' && <Simulation />}
      {tab === 'radar' && <Radar />}
      {tab === 'switzerland' && <SwissMap />}
      {tab === 'business' && <Business />}
      {tab === 'roadmap' && <Roadmap />}
    </div>
  </div>;
}

/* ---------------- Overview ---------------- */
function Overview({ go }: { go: (t: Tab) => void }) {
  return <section className="vz-sec">
    <div className="vz-hero">
      <p className="vz-kicker">Future potential · concept simulation</p>
      <h2>What if vaccination data could be <em>stored safely</em>?</h2>
      <p>Today the Navigator stores nothing, because health data is hard to protect. If storage were safe, the same trusted rules
        could remind patients, keep records current, guide them to the right pharmacy and help plan vaccine supply by region.</p>
      <div className="vz-hero-actions">
        <button type="button" className="vz-primary" onClick={() => go('simulation')}>Try the live simulation</button>
        <button type="button" onClick={() => go('security')}>How the data stays safe</button>
      </div>
    </div>
    <div className="vz-lesson">
      <span className="vz-lesson-year">2021</span>
      <div><strong>The lesson: meineimpfungen.ch</strong>
        <p>Switzerland’s first digital vaccination booklet was shut down after researchers found that about 450,000 records could be
          manipulated and fake “professionals” could register. Trust in digital vaccination records has to be won back, with a
          different architecture, not just “a database with a password”.</p></div>
    </div>
    <div className="vz-grid3">
      <Pillar title="The patient holds the key" text="An encrypted record on the patient’s phone. A pharmacy reads it only with a one-time code the patient shows." onClick={() => go('security')} />
      <Pillar title="Certified security, licensed" text="Pharmacies join with a certified security key and a licence; records are hosted encrypted on a secured Swiss server." onClick={() => go('business')} />
      <Pillar title="Features that grow trust" text="Reminders, visit preparation, a pharmacy radar and regional supply planning, all on top of the same sourced rules." onClick={() => go('radar')} />
    </div>
    <div className="vz-stats">
      <Stat value="0" label="readable patient records on any central server (zero-knowledge)" />
      <Stat value="30 s" label="one-time code lifetime, single use" />
      <Stat value="≥ 20" label="people per cell before any statistic is shown" />
    </div>
  </section>;
}
const Pillar = ({ title, text, onClick }: { title: string; text: string; onClick: () => void }) =>
  <button type="button" className="vz-pillar" onClick={onClick}><strong>{title}</strong><span>{text}</span><em>Explore →</em></button>;
const Stat = ({ value, label }: { value: string; label: string }) => <div className="vz-stat"><strong>{value}</strong><span>{label}</span></div>;

/* ---------------- Security ---------------- */
const STEPS = [
  { t: 'Record on the patient’s phone', d: 'Encrypted on the device. Only the patient’s phone can unlock it (end-to-end encryption).', node: 'phone' },
  { t: 'Encrypted backup in Switzerland', d: 'Hosted on a certified, secured Swiss server (operated by GSK or an accredited partner). The host stores only scrambled data and never the key (zero-knowledge).', node: 'vault' },
  { t: 'One-time code at the pharmacy', d: 'The patient shows a 6-digit code that changes every 30 seconds and works once (like a banking app code).', node: 'code' },
  { t: 'Only what the visit needs', d: 'The pharmacist sees the vaccination history and the relevant risk answers, not the full health record (data minimisation).', node: 'pharmacy' },
  { t: 'Signed new dose', d: 'The new dose is added and signed with the pharmacy’s certified security key, so it cannot be forged later.', node: 'sign' },
  { t: 'Access log and revoke', d: 'The patient sees who read or added what and when, and can revoke access at any time.', node: 'log' },
  { t: 'Connect to the E-GD', d: 'Later, log in with the state e-ID and let the record flow into the national electronic health record.', node: 'egd' },
];
function Security() {
  const [step, setStep] = useState(0);
  const active = STEPS[step].node;
  const node = (id: string, x: number, y: number, label: string) =>
    <g className={`vz-node${active === id ? ' on' : ''}`} transform={`translate(${x} ${y})`}><rect x={-58} y={-24} width={116} height={48} rx={12} /><text textAnchor="middle" y={5}>{label}</text></g>;
  return <section className="vz-sec">
    <h2>The patient holds the key</h2>
    <p className="vz-lead">No central readable database for attackers to target. Step through the flow:</p>
    <div className="vz-flow">
      <svg viewBox="0 0 640 260" role="img" aria-label="Data flow between patient phone, encrypted backup, pharmacy and national record">
        <g className="vz-links">
          <path d="M120 70 H260" /><path d="M120 70 V190 H260" /><path d="M380 190 H520" /><path d="M320 94 V166" /><path d="M520 166 V94" />
        </g>
        {node('phone', 70, 70, 'Patient phone')}
        {node('vault', 320, 70, 'Swiss vault')}
        {node('code', 70, 190, 'One-time code')}
        {node('pharmacy', 320, 190, 'Pharmacy')}
        {node('sign', 570, 190, 'Signed dose')}
        {node('log', 570, 70, 'Access log')}
        {node('egd', 320, 240 - 4, 'E-GD (later)')}
      </svg>
      <ol className="vz-steps">
        {STEPS.map((s, i) => <li key={s.t}><button type="button" aria-current={i === step} onClick={() => setStep(i)}><span>{i + 1}</span><div><strong>{s.t}</strong>{i === step && <p>{s.d}</p>}</div></button></li>)}
      </ol>
    </div>
    <h3>Risks and how the design answers them</h3>
    <table className="vz-table"><thead><tr><th>Risk</th><th>Answer</th></tr></thead><tbody>
      <tr><td>Central database breach</td><td>No central readable database; backups are encrypted with keys only the patient holds</td></tr>
      <tr><td>Fake health professionals (the 2021 weakness)</td><td>Pharmacies verified against official registers; every entry signed with a certified security key</td></tr>
      <tr><td>Stolen or shared code</td><td>Single use, expires within seconds</td></tr>
      <tr><td>Lost phone</td><td>Encrypted backup plus recovery via e-ID</td></tr>
      <tr><td>Data used without consent</td><td>Every access needs the patient’s code; full access log; revocation</td></tr>
    </tbody></table>
    <p className="vz-note">We say “privacy by design”, not “we fixed data security”. An independent security audit comes before any launch.</p>
  </section>;
}

/* ---------------- Live simulation: patient phone + pharmacy terminal ---------------- */
const sixDigits = () => String(Math.floor(100000 + Math.random() * 900000));
/** A short simulated signature (not cryptography, just for display). */
const fakeSignature = (s: string) => { let h = 0x811c9dc5; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0') + '…' + Math.floor(seeded(s) * 0xffff).toString(16); };
const now = () => new Date().toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
interface LogLine { at: string; who: string; what: string }

function Simulation() {
  const [code, setCode] = useState(sixDigits);
  const [left, setLeft] = useState(30);
  const [shared, setShared] = useState(true);
  const [reminders, setReminders] = useState(true);
  const [prepared, setPrepared] = useState(false);
  const [entered, setEntered] = useState('');
  const [error, setError] = useState('');
  const [opened, setOpened] = useState(false);
  const [doses, setDoses] = useState(PATIENT.history);
  const [log, setLog] = useState<LogLine[]>([{ at: '09:12:04', who: 'You', what: 'Record unlocked on this phone' }]);
  const [signed, setSigned] = useState<string | null>(null);
  const [sweep, setSweep] = useState<number | null>(null);
  const addLog = (who: string, what: string) => setLog(l => [{ at: now(), who, what }, ...l]);

  useEffect(() => {
    const id = setInterval(() => setLeft(s => { if (s <= 1) { setCode(sixDigits()); return 30; } return s - 1; }), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (sweep === null) return;
    if (sweep >= 100) {
      const t = setTimeout(() => {
        setSweep(null); setOpened(false); setEntered(''); setSigned(null); setError(''); setPrepared(false); setCode(sixDigits()); setLeft(30);
        addLog('Pharmacy', 'Session ended: temporary data deleted');
      }, 900);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setSweep(s => (s ?? 0) + 4), 40);
    return () => clearTimeout(t);
  }, [sweep]);

  const unlock = () => {
    if (!shared) { setError('Access revoked by the patient.'); return; }
    if (entered !== code) { setError('Code not valid or expired. Codes change every 30 seconds and work once.'); return; }
    setError(''); setOpened(true); setCode(sixDigits()); setLeft(30); // single use
    addLog('Bahnhof-Apotheke (fictional)', 'Read vaccination history and risk answers (one-time code)');
  };
  const documentDose = () => {
    const entry = { date: new Date().toISOString().slice(0, 10), vaccine: 'Influenza', by: 'Bahnhof-Apotheke (fictional)' };
    setDoses(d => [entry, ...d]);
    setSigned(fakeSignature(JSON.stringify(entry)));
    addLog('Bahnhof-Apotheke (fictional)', 'Added Influenza dose (signed)');
  };

  return <section className="vz-sec">
    <h2>Live simulation</h2>
    <p className="vz-lead">Left: the patient’s phone. Right: the pharmacy. Type the one-time code from the phone into the pharmacy terminal.</p>
    <div className="vz-sim">
      <div className="vz-phone" aria-label="Patient phone (simulation)">
        <div className="vz-phone-notch" />
        <div className="vz-phone-screen">
          <p className="vz-phone-hi">Grüezi {PATIENT.name.split(' ')[0]} <small>(fictional, {PATIENT.age})</small></p>
          <div className="vz-code-card">
            <span>Show this code at the pharmacy</span>
            <strong data-testid="vz-code">{shared ? code.replace(/(\d{3})(\d{3})/, '$1 $2') : '— — —'}</strong>
            <div className="vz-countdown"><i style={{ width: `${(left / 30) * 100}%` }} /></div>
            <small>{shared ? `New code in ${left} s · works once` : 'Access revoked'}</small>
          </div>
          <h4>My vaccination status</h4>
          <ul className="vz-status">{PATIENT.status.map(s => <li key={s.vaccine} className={`st-${s.state}`}><span>{s.vaccine}</span><small>{s.text}</small></li>)}</ul>
          <label className="vz-switch"><input type="checkbox" checked={reminders} onChange={e => setReminders(e.target.checked)} /> Remind me when a dose is due</label>
          {reminders && <p className="vz-push">🔔 Reminder (simulated): “Your flu dose is due from October. 3 pharmacies near you have slots.”</p>}
          <button type="button" className={prepared ? 'vz-done' : ''} onClick={() => { setPrepared(true); addLog('You', 'Answered visit questions at home'); }}>{prepared ? '✓ Visit prepared at home' : 'Prepare my visit (risk questions)'}</button>
          <h4>Access log</h4>
          <ul className="vz-log">{log.slice(0, 5).map((l, i) => <li key={i}><time>{l.at}</time> <b>{l.who}</b>: {l.what}</li>)}</ul>
          <button type="button" className="vz-danger" onClick={() => { setShared(s => !s); addLog('You', shared ? 'Revoked pharmacy access' : 'Allowed pharmacy access again'); }}>{shared ? 'Revoke access' : 'Allow access again'}</button>
        </div>
      </div>

      <div className="vz-terminal" aria-label="Pharmacy terminal (simulation)">
        <div className="vz-term-bar"><span>Pharmacy terminal · Bahnhof-Apotheke (fictional)</span><span className="vz-key">🔐 Certified security key connected</span></div>
        {!opened ? <div className="vz-term-body">
          <h4>Scan or type the patient’s one-time code</h4>
          <div className="vz-code-input">
            <input inputMode="numeric" maxLength={6} aria-label="One-time code" placeholder="000000" value={entered} onChange={e => setEntered(e.target.value.replace(/\D/g, ''))}
              onKeyDown={e => { if (e.key === 'Enter') unlock(); }} />
            <button type="button" className="vz-primary" onClick={unlock} disabled={entered.length !== 6}>Open record</button>
          </div>
          {error && <p className="vz-error" role="alert">{error}</p>}
          <p className="vz-note">Instead of reading a paper booklet: the code opens only what this visit needs, once.</p>
        </div> : <div className="vz-term-body">
          <h4>{PATIENT.name} (fictional) · {PATIENT.age} · {PATIENT.canton}</h4>
          <p className="vz-chip-row"><span className={`vz-chip${prepared ? ' ok' : ''}`}>Visit prepared: {prepared ? 'yes' : 'no'}</span><span className="vz-chip">Risk answers: from home</span></p>
          <table className="vz-table"><thead><tr><th>Date</th><th>Vaccine</th><th>Documented by</th></tr></thead>
            <tbody>{doses.map((d, i) => <tr key={i}><td>{d.date}</td><td>{d.vaccine}</td><td>{d.by}</td></tr>)}</tbody></table>
          <p className="vz-note">The counter assistant would now give its usual sourced answer, without reading a booklet.</p>
          <div className="vz-row">
            <button type="button" className="vz-primary" onClick={documentDose} disabled={!!signed}>{signed ? '✓ Dose documented' : 'One-tap documentation: Influenza'}</button>
            <button type="button" className="vz-danger" onClick={() => setSweep(0)}>End session</button>
          </div>
          {signed && <p className="vz-signed">Signed with the pharmacy key · signature {signed} (simulated) · added to the patient’s record and log</p>}
        </div>}
        {sweep !== null && <div className="vz-sweep" role="status">
          <div className="vz-bin" aria-hidden="true">🗑️</div>
          <strong>Deleting temporary data</strong>
          <div className="vz-sweep-bar"><i style={{ width: `${Math.min(100, sweep)}%` }} /></div>
          <ul>
            <li className={sweep > 30 ? 'ok' : ''}>Visit view closed</li>
            <li className={sweep > 60 ? 'ok' : ''}>One-time code invalidated</li>
            <li className={sweep > 90 ? 'ok' : ''}>Nothing left on this terminal (verified)</li>
          </ul>
        </div>}
      </div>
    </div>
  </section>;
}

/* ---------------- Pharmacy radar ---------------- */
function Radar() {
  const [service, setService] = useState<Service>('Herpes zoster');
  const [picked, setPicked] = useState<string | null>(null);
  const dist = (p: { x: number; y: number }) => Math.hypot(p.x - HOME.x, p.y - HOME.y) / 100;
  const ranked = useMemo(() => [...PHARMACIES].sort((a, b) => dist(a) - dist(b)), []);
  const suitable = ranked.filter(p => p.services.includes(service));
  const closest = ranked[0], best = suitable[0];
  const sel = PHARMACIES.find(p => p.id === (picked ?? best?.id));
  return <section className="vz-sec">
    <h2>Pharmacy radar</h2>
    <p className="vz-lead">Not just the closest pharmacy: the closest pharmacy verified to offer the service the patient needs. In a real product this would use the pharmaSuisse directory impfapotheke.ch, not its own data.</p>
    <div className="vz-filter" role="radiogroup" aria-label="Vaccination service">
      {SERVICES.map(s => <button key={s} type="button" role="radio" aria-checked={service === s} onClick={() => { setService(s); setPicked(null); }}>{s}</button>)}
    </div>
    <div className="vz-radar">
      <svg viewBox="0 0 640 380" className="vz-map" role="img" aria-label="Fictional map with pharmacies">
        <rect width="640" height="380" className="vz-land" />
        <path className="vz-lake" d="M0 200 C80 170 150 230 240 215 C330 200 380 240 470 228 C550 218 600 250 640 240 L640 270 C560 290 500 262 430 275 C340 290 300 255 220 262 C140 270 60 236 0 250 Z" />
        <g className="vz-roads"><path d="M0 110 C160 100 300 120 640 95" /><path d="M300 0 C305 120 290 220 320 380" /><path d="M60 0 C120 140 160 300 140 380" /><path d="M640 330 C480 320 380 340 200 330" /></g>
        <circle cx={HOME.x} cy={HOME.y} r={90} className="vz-ring" />
        <circle cx={HOME.x} cy={HOME.y} r={40} className="vz-ring" />
        <g transform={`translate(${HOME.x} ${HOME.y})`} className="vz-home"><circle r={9} /><circle r={4} className="dot" /></g>
        {PHARMACIES.map(p => {
          const ok = p.services.includes(service);
          return <g key={p.id} transform={`translate(${p.x} ${p.y})`} className={`vz-pin${ok ? ' ok' : ''}${sel?.id === p.id ? ' sel' : ''}`} onClick={() => setPicked(p.id)} role="button" tabIndex={0} aria-label={`${p.name} (fictional)`}
            onKeyDown={e => { if (e.key === 'Enter') setPicked(p.id); }}>
            <path d="M0 0 C-10 -14 -12 -20 -12 -26 A12 12 0 1 1 12 -26 C12 -20 10 -14 0 0 Z" />
            <text y={-22} textAnchor="middle">{ok ? '✚' : '·'}</text>
            <title>{`${p.name} (fictional) · ${dist(p).toFixed(1)} km`}</title>
          </g>;
        })}
      </svg>
      <div className="vz-radar-side">
        <div className="vz-compare">
          <div><small>Closest pharmacy</small><strong>{closest.name}</strong><span>{dist(closest).toFixed(1)} km · {closest.services.includes(service) ? 'offers it' : `does not offer ${service}`}</span></div>
          <div className="best"><small>Closest suitable pharmacy</small><strong>{best ? best.name : 'none nearby'}</strong><span>{best ? `${dist(best).toFixed(1)} km · ${best.slots} slots today · open ${best.open}` : ''}</span></div>
        </div>
        {sel && <div className="vz-card">
          <strong>{sel.name} <small>(fictional)</small></strong>
          <p>{dist(sel).toFixed(1)} km · open {sel.open}</p>
          <p className="vz-chip-row">{sel.services.map(s => <span key={s} className={`vz-chip${s === service ? ' ok' : ''}`}>{s}</span>)}</p>
          <button type="button" className="vz-primary" disabled={!sel.services.includes(service)}>Book a slot (simulated)</button>
        </div>}
        <ol className="vz-list">{suitable.map(p => <li key={p.id}><button type="button" onClick={() => setPicked(p.id)}><span>{p.name}</span><small>{dist(p).toFixed(1)} km</small></button></li>)}</ol>
      </div>
    </div>
  </section>;
}

/* ---------------- Switzerland map + season planner ---------------- */
const SEQ = ['#e7f0fd', '#c4dafa', '#93bbf3', '#5c97e8', '#2b6fd6', '#1a4fa3']; // one hue, light → dark
const seqColor = (v: number) => SEQ[Math.min(SEQ.length - 1, Math.floor((v / 101) * SEQ.length))];
function SwissMap() {
  const [service, setService] = useState<Service>('Influenza');
  const [canton, setCanton] = useState('ZH');
  const [hover, setHover] = useState<number | null>(null);
  const weeks = weeklyDemand(canton, service);
  const max = Math.max(...weeks.map(w => w.doses));
  const total = weeks.reduce((a, w) => a + w.doses, 0);
  const W = 560, H = 200, bw = W / weeks.length;
  return <section className="vz-sec">
    <h2>Switzerland: demand and supply planning</h2>
    <p className="vz-lead">Opted-in, anonymised due dates show when and where demand rises. Pharmacies and suppliers order the right amount: fewer shortages, less waste. Click a canton.</p>
    <div className="vz-filter" role="radiogroup" aria-label="Vaccine">
      {SERVICES.map(s => <button key={s} type="button" role="radio" aria-checked={service === s} onClick={() => setService(s)}>{s}</button>)}
    </div>
    <div className="vz-swiss">
      <div>
        <svg viewBox="0 0 470 268" className="vz-tiles" role="img" aria-label="Canton tile map, demand index">
          {CANTON_TILES.map(([c, x, y]) => {
            const v = demandIndex(c, service);
            return <g key={c} transform={`translate(${x * 52 + 2} ${y * 52 + 2})`} className={`vz-tile${canton === c ? ' sel' : ''}`} onClick={() => setCanton(c)} role="button" tabIndex={0} aria-label={`${c}: demand index ${v}`}
              onKeyDown={e => { if (e.key === 'Enter') setCanton(c); }}>
              <rect width={48} height={48} rx={8} fill={seqColor(v)} />
              <text x={24} y={22} textAnchor="middle" className={v > 66 ? 'light' : ''}>{c}</text>
              <text x={24} y={38} textAnchor="middle" className={`small${v > 66 ? ' light' : ''}`}>{v}</text>
              <title>{`${c} · demand index ${v} (fictional)`}</title>
            </g>;
          })}
        </svg>
        <div className="vz-legend"><span>Demand index (fictional)</span><span className="vz-ramp">{SEQ.map(c => <i key={c} style={{ background: c }} />)}</span><span>low → high</span></div>
      </div>
      <div className="vz-card">
        <div className="vz-kpis">
          <div><small>Canton</small><strong>{canton}</strong></div>
          <div><small>Vaccinating pharmacies</small><strong>{pharmacyCount(canton)}</strong></div>
          <div><small>Expected doses W40–W52</small><strong>{total.toLocaleString('de-CH')}</strong></div>
        </div>
        <p className="vz-chart-title">Season planner · {service} · expected doses per week (fictional)</p>
        <svg viewBox={`0 0 ${W} ${H + 24}`} className="vz-bars" role="img" aria-label={`Expected ${service} doses per week in ${canton}`} onMouseLeave={() => setHover(null)}>
          {[0.5, 1].map(f => <line key={f} x1={0} x2={W} y1={H - (H - 10) * f} y2={H - (H - 10) * f} className="grid" />)}
          <line x1={0} x2={W} y1={H} y2={H} className="axis" />
          {weeks.map((w, i) => {
            const h = (w.doses / max) * (H - 10);
            return <g key={w.week} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={0}>
              <rect x={i * bw} y={0} width={bw} height={H} className="hit" />
              <path d={`M${i * bw + 4} ${H} V${H - h + 4} Q${i * bw + 4} ${H - h} ${i * bw + 8} ${H - h} H${i * bw + bw - 8} Q${i * bw + bw - 4} ${H - h} ${i * bw + bw - 4} ${H - h + 4} V${H} Z`}
                className={`bar${hover === i ? ' on' : ''}`} />
              {(i % 3 === 0) && <text x={i * bw + bw / 2} y={H + 16} textAnchor="middle" className="tick">{w.week}</text>}
            </g>;
          })}
        </svg>
        <p className="vz-tip">{hover !== null ? `${weeks[hover].week}: ${weeks[hover].doses.toLocaleString('de-CH')} expected doses` : 'Hover a week for its value.'}</p>
        <details><summary>Show as table</summary><table className="vz-table"><thead><tr><th>Week</th><th>Expected doses</th></tr></thead>
          <tbody>{weeks.map(w => <tr key={w.week}><td>{w.week}</td><td>{w.doses.toLocaleString('de-CH')}</td></tr>)}</tbody></table></details>
        <p className="vz-note">Only aggregates with at least 20 people per region and age group. Offered to every manufacturer on equal terms.</p>
      </div>
    </div>
  </section>;
}

/* ---------------- Business model ---------------- */
function Business() {
  const [pharmacies, setPharmacies] = useState(600);
  const [licence, setLicence] = useState(149);
  const [hardware, setHardware] = useState(390);
  const yearly = pharmacies * licence * 12;
  const once = pharmacies * hardware;
  const fmt = (n: number) => `CHF ${Math.round(n).toLocaleString('de-CH')}`;
  return <section className="vz-sec">
    <h2>Business model: security that pays for itself</h2>
    <p className="vz-lead">Safe storage costs money. Each pharmacy that wants to store or read patient-held records joins with certified security
      hardware and a licence agreement with GSK. GSK provides and operates the secured Swiss hosting (or an accredited partner does). That revenue
      funds the security, and the security unlocks every feature in this vision.</p>
    <div className="vz-grid3">
      <div className="vz-card"><span className="vz-step">1</span><strong>Certified security key</strong><p>A hardware security key (or secure terminal) per pharmacy signs every new dose and proves the pharmacy is real. One-off purchase.</p></div>
      <div className="vz-card"><span className="vz-step">2</span><strong>Licence with GSK</strong><p>Monthly licence for the counter assistant, booklet reader, recall list and season planner, including audits, updates and support.</p></div>
      <div className="vz-card"><span className="vz-step">3</span><strong>Secured Swiss hosting</strong><p>Encrypted backups on a certified server in Switzerland, operated by GSK or a partner. Zero-knowledge: the host, GSK included, cannot read records.</p></div>
    </div>
    <div className="vz-calc">
      <div className="vz-calc-in">
        <h3>Revenue calculator (illustrative assumptions, not a forecast)</h3>
        <Slider label="Participating pharmacies" value={pharmacies} min={50} max={1800} step={50} onChange={setPharmacies} unit="" />
        <Slider label="Licence per pharmacy and month" value={licence} min={49} max={399} step={10} onChange={setLicence} unit="CHF " />
        <Slider label="Security key per pharmacy (one-off)" value={hardware} min={0} max={1200} step={10} onChange={setHardware} unit="CHF " />
      </div>
      <div className="vz-calc-out">
        <div><small>Recurring licence revenue per year</small><strong data-testid="vz-yearly">{fmt(yearly)}</strong></div>
        <div><small>One-off hardware revenue</small><strong>{fmt(once)}</strong></div>
        <div><small>Year 1 total</small><strong>{fmt(yearly + once)}</strong></div>
      </div>
    </div>
    <h3>Who else gains</h3>
    <table className="vz-table"><thead><tr><th>Who</th><th>What they get</th><th>Model</th></tr></thead><tbody>
      <tr><td>Pharmacies and chains</td><td>Counter assistant, booklet reader, recall lists, season planner; patients who come back</td><td>Licence + security key</td></tr>
      <tr><td>Pharmacy software providers</td><td>The rules engine and cantonal data inside their systems</td><td>Licence / API fee</td></tr>
      <tr><td>Health insurers</td><td>Higher prevention uptake; opt-in reminders</td><td>Prevention programme contract</td></tr>
      <tr><td>Cantons and BAG</td><td>Anonymised coverage dashboards by region and age</td><td>Public-health contract</td></tr>
      <tr><td>All vaccine manufacturers equally</td><td>Anonymised regional demand forecasts for supply planning</td><td>Data service, same offer to all</td></tr>
    </tbody></table>
    <div className="vz-trust">
      <strong>Coming back from the 2021 breach</strong>
      <p>Verified pharmacies, signed entries, patient-held keys and a visible access log answer exactly what went wrong with meineimpfungen.ch.
        Trust brings patients back; more patients bring more pharmacies; more pharmacies fund more security. Patient data is never used for
        marketing and never favours any brand: the tool stays neutral, as GSK asked.</p>
    </div>
  </section>;
}
const Slider = ({ label, value, min, max, step, onChange, unit }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; unit: string }) =>
  <label className="vz-slider"><span>{label}<b>{unit}{value.toLocaleString('de-CH')}</b></span><input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} /></label>;

/* ---------------- Roadmap ---------------- */
function Roadmap() {
  return <section className="vz-sec">
    <h2>Roadmap</h2>
    <ol className="vz-road">
      <li className="now"><span>Phase 1 · this weekend</span><strong>Pharmacist Navigator as required</strong><p>Offline, nothing stored, every answer sourced. The judged prototype.</p></li>
      <li><span>Phase 2</span><strong>Patient app + certified pharmacies</strong><p>Patient-held encrypted record, one-time codes, reminders, pharmacy radar; security keys and GSK licences; pilot in one canton.</p></li>
      <li><span>Phase 3</span><strong>National connection</strong><p>Connect to the E-GD and e-ID; anonymised regional dashboards and demand planning for cantons and all manufacturers.</p></li>
    </ol>
    <h3>Rules we keep</h3>
    <table className="vz-table"><thead><tr><th>Risk</th><th>Rule</th></tr></thead><tbody>
      <tr><td>GSK’s “nothing stored” rule today</td><td>This vision is a separate, labelled concept; the judged demo stores nothing</td></tr>
      <tr><td>Neutrality</td><td>No brand promotion, no ads; patient data never used for marketing; forecasts offered to every manufacturer equally</td></tr>
      <tr><td>Re-identification</td><td>Only aggregates with at least 20 people per cell</td></tr>
      <tr><td>Health data law</td><td>Separate explicit opt-in for storage, reminders and statistics; data stays in Switzerland</td></tr>
      <tr><td>Overclaiming security</td><td>Privacy by design, named measures, independent audit before launch</td></tr>
      <tr><td>Medical decisions</td><td>Same as today: facts and sources only; the pharmacist decides</td></tr>
    </tbody></table>
    <p className="vz-close-line">Today: a trusted answer in 30 seconds with nothing stored. Tomorrow: the same trust, with the patient holding the key.</p>
  </section>;
}
