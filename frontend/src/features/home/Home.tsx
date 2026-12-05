/*
 * Welcome screen: an isolated entry component in front of the pharmacist's workspace. It decides nothing clinical
 * and holds no patient data; every button only navigates into the existing workflow (or the separate Future Vision).
 * It is a labelled demonstration workspace: there is no sign-in and it is not access control.
 */
import type { Lang } from '../../integration/types';
import { UI_TEXT } from '../../i18n/ui';
import { LangMenu } from '../../components/LangMenu';
import { ThemeToggle, type Theme } from '../../components/ThemeToggle';
import { HOME_TEXT } from './homeText';
import './home.css';

export function Home({ lang, setLang, theme, setTheme, inProgress, onStart, onResume, onChapter, onExplainer, onVision }: {
  lang: Lang; setLang: (l: Lang) => void; theme: Theme; setTheme: (t: Theme) => void; inProgress: boolean;
  onStart: () => void; onResume: () => void; onChapter: () => void; onExplainer: () => void; onVision: () => void;
}) {
  const h = HOME_TEXT[lang], u = UI_TEXT[lang];
  return <div className="home" data-testid="home">
    <header className="home-top">
      <div className="home-brand"><Logo /><div><strong>VaxBridge</strong><span>{h.workspace}</span></div></div>
      <div className="home-controls">
        <span className="home-demo">{h.demo}</span>
        <ThemeToggle value={theme} onChange={setTheme} label={u.theme} light={u.themeLight} dark={u.themeDark} />
        <LangMenu value={lang} onChange={setLang} label={u.language} />
      </div>
    </header>

    <main className="bento">
      <section className="b-hero glass" aria-labelledby="home-title">
        <h1 id="home-title"><span>{h.title1}</span><span className="grad">{h.title2}</span></h1>
        <p className="home-sub">{h.subtitle}</p>
        <div className="home-cta">
          <button type="button" className="cta-main" onClick={onStart}>{h.start}<Arrow /></button>
          {inProgress && <button type="button" className="cta-ghost" onClick={onResume}>{h.resume}</button>}
        </div>
        {inProgress && <p className="home-hint">{h.startHint}</p>}
      </section>

      <section className="b-network glass" aria-label={`${h.nodes.booklet} · ${h.nodes.evidence} · ${h.nodes.verification} · ${h.nodes.understanding}`}>
        <Network n={h.nodes} />
      </section>

      <button type="button" className="b-mod mod-chapter glass" onClick={onChapter}>
        <span className="mod-kicker">01</span>
        <h2>{h.chapterTitle}</h2>
        <p>{h.chapterText}</p>
        <div className="prev prev-scan" aria-hidden="true">
          <i className="scan-line" />
          {h.previewRows.map((r, i) => <span key={r} className="prev-row" style={{ animationDelay: `${0.6 + i * 0.5}s` }}><b />{r}</span>)}
        </div>
        <span className="mod-cta">{h.chapterCta}<Arrow /></span>
      </button>

      <button type="button" className="b-mod mod-copilot glass" onClick={onStart}>
        <span className="mod-kicker">02</span>
        <h2>{h.copilotTitle}</h2>
        <p>{h.copilotText}</p>
        <div className="prev prev-checks" aria-hidden="true">
          {h.previewChecks.map((c, i) => <span key={c} className="prev-check" style={{ animationDelay: `${0.4 + i * 0.6}s` }}><b>✓</b>{c}</span>)}
          <span className="prev-verdict"><i />·<i />·<i /></span>
        </div>
        <span className="mod-cta">{h.copilotCta}<Arrow /></span>
      </button>

      <button type="button" className="b-mod mod-explainer glass" onClick={onExplainer}>
        <span className="mod-kicker">03</span>
        <h2>{h.explainerTitle}</h2>
        <p>{h.explainerText}</p>
        <div className="prev prev-chat" aria-hidden="true">
          <span className="bub q">{h.previewQ}</span>
          <span className="bub a"><i /><i /><i /><em>{h.previewA}</em></span>
        </div>
        <span className="mod-cta">{h.explainerCta}<Arrow /></span>
      </button>

      <div className="b-stat glass stat-scan">
        <svg viewBox="0 0 64 64" aria-hidden="true" className="ring"><circle cx="32" cy="32" r="27" className="ring-bg" /><circle cx="32" cy="32" r="27" className="ring-fg" /></svg>
        <div><strong>{h.scanStat}</strong><span>{h.scanLabel}</span><small>{h.scanMax}</small></div>
      </div>
      <div className="b-stat glass stat-vacc">
        <span className="dots" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />)}</span>
        <div><strong>{h.vaccinesStat}</strong><span>{h.vaccinesLabel}</span></div>
      </div>
      <div className="b-stat glass stat-lang">
        <span className="langs" aria-hidden="true">{(['DE', 'FR', 'EN', 'IT'] as const).map((l, i) => <i key={l} style={{ animationDelay: `${i * 0.15}s` }}>{l}</i>)}</span>
        <div><strong>{h.langStat}</strong><span>{h.langLabel}</span></div>
      </div>
      <button type="button" className="b-stat b-vision glass" onClick={onVision}>
        <span className="vision-orb" aria-hidden="true" />
        <div><strong>{h.visionTitle}</strong><span>{h.visionText}</span><em>{h.visionCta} →</em></div>
      </button>
    </main>
    <footer className="home-foot">{h.footer}</footer>
  </div>;
}

const Arrow = () => <svg className="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

export const Logo = () => <svg className="vb-logo" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
  <defs><linearGradient id="vb-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#14b8a6" /><stop offset="1" stopColor="#0b5cad" /></linearGradient></defs>
  <rect width="40" height="40" rx="11" fill="url(#vb-g)" />
  <path d="M9 25c4-7 18-7 22 0" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
  <path d="M13 25v-4M20 25v-6M27 25v-4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
  <circle cx="20" cy="13" r="2.4" fill="#fff" />
</svg>;

/** The four sources the consultation brings together, drawn as a live network around one centre. */
function Network({ n }: { n: { booklet: string; evidence: string; verification: string; understanding: string } }) {
  const nodes = [
    { id: 'booklet', x: 90, y: 70, label: n.booklet, icon: 'M-8 -10h13a2 2 0 0 1 2 2v18H-6a2 2 0 0 1-2-2zM-4 -5h7M-4 0h7' },
    { id: 'evidence', x: 390, y: 70, label: n.evidence, icon: 'M-9 8V-2M-3 8V-8M3 8V0M9 8V-5' },
    { id: 'verification', x: 90, y: 270, label: n.verification, icon: 'M-8 0l5 5 11-11' },
    { id: 'understanding', x: 390, y: 270, label: n.understanding, icon: 'M-9 -6h18v10H0l-5 5v-5h-4z' },
  ];
  const cx = 240, cy = 170;
  const link = (x: number, y: number) => `M${x} ${y} C${(x + cx) / 2} ${y} ${(x + cx) / 2} ${cy} ${cx} ${cy}`;
  return <svg viewBox="0 0 480 340" className="net" role="img" aria-hidden="true">
    <defs>
      <radialGradient id="net-core" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#2dd4bf" stopOpacity=".55" /><stop offset="1" stopColor="#2dd4bf" stopOpacity="0" /></radialGradient>
    </defs>
    <g className="net-grid">{Array.from({ length: 9 }, (_, i) => <line key={i} x1={i * 60} y1="0" x2={i * 60} y2="340" />)}{Array.from({ length: 6 }, (_, i) => <line key={i} x1="0" y1={i * 68} x2="480" y2={i * 68} />)}</g>
    {nodes.map((p, i) => <g key={p.id}>
      <path d={link(p.x, p.y)} className="net-link" />
      <path d={link(p.x, p.y)} className="net-pulse" style={{ animationDelay: `${i * 0.7}s` }} />
    </g>)}
    <circle cx={cx} cy={cy} r="70" fill="url(#net-core)" className="net-halo" />
    <circle cx={cx} cy={cy} r="34" className="net-core" />
    <g transform={`translate(${cx} ${cy})`} className="net-core-mark"><path d="M-14 6c5-9 23-9 28 0" /><path d="M-9 6v-5M0 6v-7M9 6v-5" /><circle cy="-11" r="2.6" /></g>
    {nodes.map((p, i) => <g key={p.id} transform={`translate(${p.x} ${p.y})`}>
      <g className="net-node" style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
        <circle r="26" className="net-node-bg" />
        <path d={p.icon} className="net-icon" />
        <text y={p.y < cy ? -38 : 46} textAnchor="middle">{p.label}</text>
      </g>
    </g>)}
  </svg>;
}
