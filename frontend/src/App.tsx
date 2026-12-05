import { useEffect, useState } from 'react';
import { CANTONS } from './integration/engine';
import type { Lang } from './integration/types';
import { LANGS, UI_TEXT } from './i18n/ui';
import { defaultSettings, emptyBooklet, emptyPatient, withLinkedHistory, type BookletState, type Patient, type ReviewEntry, type Settings } from './state';
import { Counter, useAssessment } from './features/counter/Counter';
import { Booklet } from './features/booklet/Booklet';
import { Explainer } from './features/explainer/Explainer';
import { Icon, type IconName } from './components/Icon';

type Tab = 'counter' | 'booklet' | 'explainer';

export function App() {
  const [lang, setLang] = useState<Lang>('de');
  const [tab, setTab] = useState<Tab>('counter');
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [rawPatient, setPatient] = useState<Patient>(emptyPatient);
  const [booklet, setBooklet] = useState<BookletState>(emptyBooklet);
  const patient = withLinkedHistory(rawPatient, booklet);
  const [now, setNow] = useState(Date.now());
  const u = UI_TEXT[lang];
  const results = useAssessment(patient, settings);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);

  const newPatient = () => {
    if (booklet.photoUrl) URL.revokeObjectURL(booklet.photoUrl);
    setPatient(emptyPatient()); setBooklet(emptyBooklet()); setTab('counter');
  };
  const useInCounter = (_entries: ReviewEntry[]) => {
    // the vaccines already chosen stay selected; the history and birth date are LINKED to this booklet, not copied,
    // so later corrections, rejections and deletions reach the counter; an empty birth date stays empty
    setPatient({ ...emptyPatient(), started: patient.started, vaccines: patient.vaccines, historyLink: booklet.id,
      historyName: booklet.label || u.bookletStart, hasBooklet: true });
    setTab('counter');
  };
  const tabs: { id: Tab; label: string; icon: IconName }[] = [
    { id: 'counter', label: u.tabCounter, icon: 'counter' }, { id: 'booklet', label: u.tabBooklet, icon: 'booklet' }, { id: 'explainer', label: u.tabExplainer, icon: 'info' },
  ];
  const seconds = Math.max(0, Math.floor((now - patient.started) / 1000));

  return <div className="app">
    <nav className="rail no-print" aria-label="Module">
      <div className="mark" aria-hidden="true"><span /></div>
      <div role="tablist" aria-orientation="vertical">
        {tabs.map(x => <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} id={`tab-${x.id}`}
          aria-controls={`panel-${x.id}`} onClick={() => setTab(x.id)}><Icon name={x.icon} size={24} /><span>{x.label}</span></button>)}
      </div>
      <div className="rail-foot">
        <Timer seconds={seconds} label={u.timer} target={u.timerTarget} />
        <button type="button" className="new-person" onClick={newPatient}><Icon name="plus" size={24} /><span>{u.newPatient}</span></button>
      </div>
    </nav>
    <div className="main-col">
      <header className="top no-print">
        <div className="brand">
          <h1 className="title">{u.appName}</h1>
          <span className="badge" title={u.prototypeNote}>{u.prototypeBadge}</span>
          <span className="subtitle">{u.tagline}</span>
        </div>
        <div className="controls">
          <label className="ctl"><span>{u.canton}</span>
            <select value={settings.canton} onChange={e => setSettings({ ...settings, canton: e.target.value })}>
              {CANTONS.map(c => <option key={c.code} value={c.code}>{c.code} – {c.name}</option>)}
            </select>
          </label>
          <label className="ctl"><span>{u.date}</span>
            <input type="date" value={settings.date} required onChange={e => e.target.value && setSettings({ ...settings, date: e.target.value })} />
          </label>
          <div className="lang" role="group" aria-label={u.language}>
            {LANGS.map(l => <button key={l.code} type="button" lang={l.code} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>{l.label}</button>)}
          </div>
        </div>
      </header>
      <main><div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'counter' && <Counter lang={lang} patient={patient} settings={settings} results={results} onChange={setPatient} onSettings={setSettings} />}
        {tab === 'booklet' && <Booklet lang={lang} booklet={booklet} settings={settings} onChange={setBooklet} onUpdate={setBooklet}
          onCanton={c => setSettings(s => ({ ...s, canton: c }))} onReviewer={r => setSettings(s => ({ ...s, reviewer: r }))}
          onSecondReader={v => setSettings(s => ({ ...s, secondReader: v }))} onUseInCounter={useInCounter} />}
        {tab === 'explainer' && <Explainer key={lang} uiLang={lang} results={results} settings={settings} />}
      </div></main>
      <footer className="foot no-print">{u.prototypeNote} · {u.footer}</footer>
    </div>
  </div>;
}

/** Time since "New person" against the 30-second goal: green within, amber after. */
function Timer({ seconds, label, target }: { seconds: number; label: string; target: string }) {
  const over = seconds > 30;
  return <span className={`timer ${over ? 'over' : ''}`} title={label} aria-label={`${label}: ${seconds} s (${target})`}>
    <span className="timer-ring" aria-hidden="true" style={{ ['--p' as string]: `${Math.min(seconds, 30) / 30 * 360}deg` }} />
    <span className="timer-num">{seconds} s</span><span className="timer-target">{target}</span>
  </span>;
}
