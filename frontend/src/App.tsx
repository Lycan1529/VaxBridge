import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { CANTONS } from './integration/engine';
import type { Lang } from './integration/types';
import { UI_TEXT } from './i18n/ui';
import { defaultSettings, emptyBooklet, emptyPatient, withLinkedHistory, type BookletState, type Patient, type ReviewEntry, type Settings } from './state';
import { Counter, useAssessment } from './features/counter/Counter';
import { Booklet } from './features/booklet/Booklet';
import { warmUpOcr } from './features/booklet/ocr';
import { Explainer } from './features/explainer/Explainer';
import { Icon, type IconName } from './components/Icon';
import { LangMenu } from './components/LangMenu';
import { deviceTheme, ThemeToggle, type Theme } from './components/ThemeToggle';
import { DateField } from './components/DateField';
import { Home, Logo } from './features/home/Home';
import { HOME_TEXT } from './features/home/homeText';
// Separate concept simulation (fictional data, nothing stored); loaded only when opened, shares no state with the prototype.
const Vision = lazy(() => import('./features/vision/Vision'));

type Tab = 'counter' | 'booklet' | 'explainer';

export function App({ initialView = 'home' }: { initialView?: 'home' | 'workspace' } = {}) {
  const [lang, setLang] = useState<Lang>('de');
  const [view, setView] = useState(initialView);
  const [tab, setTab] = useState<Tab>('counter');
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [rawPatient, setPatient] = useState<Patient>(emptyPatient);
  const [booklet, setBooklet] = useState<BookletState>(emptyBooklet);
  // memoised: the clock below re-renders every second, and a new patient object would count as a new consultation
  const patient = useMemo(() => withLinkedHistory(rawPatient, booklet), [rawPatient, booklet]);
  const [now, setNow] = useState(Date.now());
  const u = UI_TEXT[lang];
  const results = useAssessment(patient, settings);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  // the booklet reader loads in the background from the start, so the first photo does not wait for it
  useEffect(() => { warmUpOcr(); }, []);
  const [theme, setTheme] = useState<Theme>(deviceTheme);
  const [vision, setVision] = useState(false);
  const closeVision = useCallback(() => setVision(false), []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);

  const newPatient = () => {
    if (booklet.photoUrl) URL.revokeObjectURL(booklet.photoUrl);
    booklet.photos.forEach(p => URL.revokeObjectURL(p.url)); // booklet photos are memory only and end with the person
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
  // The clock runs from the first input for this person until every selected vaccine has an answer
  // (no open question, no "information missing"). It then stays frozen until "Neue Person".
  const [clock, setClock] = useState<{ person: number; from: number | null; to: number | null }>({ person: patient.started, from: null, to: null });
  const touched = patient.age != null || patient.birthDate != null || patient.vaccines.length > 0;
  const complete = !!results && results.ok && results.questions.length === 0 && results.results.length > 0
    && results.results.every(r => r.verdict !== 'NEED_INFO');
  useEffect(() => {
    setClock(c => {
      if (c.person !== patient.started) return { person: patient.started, from: touched ? Date.now() : null, to: null };
      if (c.from == null) return touched ? { ...c, from: Date.now() } : c;
      if (c.to == null && complete) return { ...c, to: Date.now() };
      return c;
    });
  }, [patient.started, touched, complete]);
  // once the checklist is complete and every vaccine has an answer, the overview opens by itself
  // (once per person; going back to the counter stays possible)
  const [shown, setShown] = useState<number | null>(null);
  const onAllDone = () => { if (shown !== patient.started) { setShown(patient.started); setTab('explainer'); } };
  const seconds = clock.from == null ? 0 : Math.max(0, Math.floor(((clock.to ?? now) - clock.from) / 1000));
  // welcome screen: navigation only. Starting a consultation (or the booklet scanner) from it begins a NEW one,
  // which clears the previous person's answers, photos, results and conversation (newPatient)
  const inProgress = touched || booklet.entries.length > 0 || booklet.photos.length > 0;
  const enter = (t: Tab, fresh: boolean) => { if (fresh) newPatient(); setTab(t); setView('workspace'); };
  const visionLayer = vision && <Suspense fallback={null}><Vision onClose={closeVision} /></Suspense>;
  if (view === 'home') return <>
    <Home lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} inProgress={inProgress}
      onStart={() => enter('counter', true)} onResume={() => setView('workspace')} onChapter={() => enter('booklet', true)}
      onExplainer={() => enter('explainer', false)} onVision={() => setVision(true)} />
    {visionLayer}
  </>;

  return <div className="app">
    <nav className="rail no-print" aria-label="Module">
      <button type="button" className="mark-btn" onClick={() => setView('home')} aria-label={HOME_TEXT[lang].homeLabel} title={HOME_TEXT[lang].homeLabel}><Logo /></button>
      <div role="tablist" aria-orientation="vertical">
        {tabs.map(x => <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} id={`tab-${x.id}`}
          aria-controls={`panel-${x.id}`} onClick={() => setTab(x.id)}><Icon name={x.icon} size={24} /><span>{x.label}</span></button>)}
      </div>
      <div className="rail-foot">
        <Timer seconds={seconds} label={u.timer} target={clock.to != null ? u.timerDone : u.timerTarget} done={clock.to != null} />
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
            <DateField value={settings.date} required label={u.date} placeholder={u.datePlaceholder} onChange={d => d && setSettings({ ...settings, date: d })} />
          </label>
          <ThemeToggle value={theme} onChange={setTheme} label={u.theme} light={u.themeLight} dark={u.themeDark} />
          <LangMenu value={lang} onChange={setLang} label={u.language} />
        </div>
      </header>
      <main><div key={tab} className="tab-fade" id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === 'counter' && <Counter lang={lang} patient={patient} settings={settings} results={results} onChange={setPatient} onSettings={setSettings} onOpenBooklet={() => setTab('booklet')} onAllDone={onAllDone} onOpenOverview={() => setTab('explainer')} />}
        {tab === 'booklet' && <Booklet lang={lang} booklet={booklet} settings={settings} onChange={setBooklet} onUpdate={setBooklet}
          onCanton={c => setSettings(s => ({ ...s, canton: c }))} onReviewer={r => setSettings(s => ({ ...s, reviewer: r }))} onUseInCounter={useInCounter} />}
        {tab === 'explainer' && <Explainer key={lang} uiLang={lang} results={results} settings={settings} onBack={() => setTab('counter')} />}
      </div></main>
      <footer className="foot no-print">{u.prototypeNote} {u.footer}
        <button type="button" className="vision-btn" onClick={() => setVision(true)}>✦ Future vision · concept</button></footer>
      {visionLayer}
    </div>
  </div>;
}

/** Time since "New person" against the 30-second goal: green within, amber after. */
function Timer({ seconds, label, target, done }: { seconds: number; label: string; target: string; done: boolean }) {
  const over = seconds > 30;
  return <span className={`timer ${over ? 'over' : ''} ${done ? 'done' : ''}`} data-done={done} title={label} aria-label={`${label}: ${seconds} s (${target})`}>
    <span className="timer-num">{seconds} s</span><span className="timer-target">{target}</span>
  </span>;
}
