/*
 * The patient explanation in its own browser window (a second tab/window the patient can read and ask in).
 * Content: only the vaccines possible today are highlighted; timing, cost, benefits and side effects (Infovac, word
 * for word), "two on one day", a word list and questions answered by Claude from this sheet only. Nothing is
 * recommended. The conversation lives in memory only; printing includes it; the QR code holds a short text summary
 * (no web address, nothing stored anywhere).
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import type { Lang } from '../../integration/types';
import { LangMenu } from '../../components/LangMenu';
import { swissDate } from '../../integration/engine';
import { ask, askAvailable } from './askClient';
import { Paragraphs } from './Paragraphs';
import { PATIENT_TEXT } from './patientText';
import { buildSheet, citeText, sheetText, type QA, type Sheet, type SheetItem } from './sheet';
import { readTakeHome, takeHomeLink } from './takeHome';

const ext = { target: '_blank', rel: 'noreferrer noopener' } as const;

/** iPad/iPhone: a "new window" is a background tab whose page Safari may pause or reload, so the patient view opens
 * full screen in the same tab instead. */
export const opensFullScreen = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Opens a real second window and renders into it; returns null (and the caller shows it inline) if blocked. */
export function openPatientWindow(title: string): { win: Window; root: HTMLElement } | null {
  const win = window.open('', 'impf-kompass-patient', 'popup=yes,width=920,height=1000');
  if (!win) return null;
  const doc = win.document;
  if (win !== window) {
    doc.title = title;
    doc.head.querySelectorAll('[data-copied]').forEach(n => n.remove());
    // the app's styles as text (a blank window does not reliably load linked sheets); font URLs made absolute
    const style = doc.createElement('style'); style.dataset.copied = '';
    style.textContent = Array.from(document.styleSheets).map(sh => {
      const from = sh.href ?? document.baseURI;
      try {
        return Array.from(sh.cssRules).map(r => r.cssText.replace(/url\("([^"]+)"\)/g, (_m, u: string) => `url("${new URL(u, from).href}")`)).join('\n');
      } catch { return ''; }
    }).join('\n');
    doc.head.appendChild(style);
    doc.documentElement.lang = document.documentElement.lang;
    if (document.documentElement.dataset.theme) doc.documentElement.dataset.theme = document.documentElement.dataset.theme;
    const vp = doc.createElement('meta'); vp.name = 'viewport'; vp.content = 'width=device-width, initial-scale=1'; vp.dataset.copied = ''; doc.head.appendChild(vp);
    doc.body.className = 'patient-window-body';
    doc.body.replaceChildren();
  }
  const root = doc.createElement('div');
  root.className = 'patient-window-root';
  doc.body.appendChild(root);
  return { win, root };
}

export function PatientPortal({ target, children }: { target: HTMLElement; children: ReactNode }) {
  return createPortal(children, target);
}

export interface Talk { qa: QA[]; ended: boolean }

export function PatientSheet({ sheet, lang, setLang, talk, setTalk, onPrint, onClose, takeHome = false }: {
  sheet: Sheet; lang: Lang; setLang: (l: Lang) => void;
  talk: Talk; setTalk: (f: (t: Talk) => Talk) => void; onPrint: () => void; onClose?: () => void;
  /** the page opened from the QR code on the patient's phone: read-only, no questions, no QR */
  takeHome?: boolean;
}) {
  const p = PATIENT_TEXT[lang];
  const [chatOn, setChatOn] = useState<boolean | null>(null);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [qr, setQr] = useState<{ svg: string; complete: boolean } | null>(null);
  const context = useMemo(() => sheetText(sheet), [sheet]);
  const live = useRef(true);
  // a question still waiting when the consultation changes (new answers, new person) or the view closes is cancelled,
  // and its late answer is dropped: it must never land in the next conversation
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => { pending.current?.abort(); pending.current = null; setBusy(false); }, [context]);

  useEffect(() => { if (takeHome) return; live.current = true; askAvailable().then(on => live.current && setChatOn(on)); return () => { live.current = false; }; }, [takeHome]);
  useEffect(() => {
    if (takeHome) return;
    const link = takeHomeLink(sheet, talk.qa);
    let on = true;
    QRCode.toString(link.url, { type: 'svg', errorCorrectionLevel: 'L', margin: 1 })
      .then(svg => on && setQr({ svg, complete: link.complete }))
      .catch(() => on && setQr(null));
    return () => { on = false; };
  }, [sheet, talk.qa, takeHome]);

  // no <form>: a native form submit would reload the window (seen on iPad Safari) and wipe the conversation
  async function submit(text?: string) {
    const q = (text ?? question).trim();
    if (!q || busy || talk.ended) return;
    setBusy(true); setFailed(false);
    try {
      const history = talk.qa.filter(x => x.answered).map(x => ({ q: x.q, a: x.a }));
      const ctrl = new AbortController(); pending.current = ctrl;
      const r = await ask(lang, q, context, history, ctrl.signal);
      if (ctrl.signal.aborted || pending.current !== ctrl) return;
      setTalk(t => ({ ...t, qa: [...t.qa, { q, a: r.answerable ? r.answer : '', answered: r.answerable }] }));
      setQuestion('');
    } catch {
      if (!pending.current?.signal.aborted) setFailed(true);
    } finally {
      if (pending.current && !pending.current.signal.aborted) { pending.current = null; setBusy(false); }
    }
  }

  return <article className="patient-sheet" lang={lang} data-testid="patient-sheet">
    <div className="pw-bar no-print">
      <span className="pw-bar-end">
        <button type="button" className="primary" onClick={onPrint}>{takeHome ? p.savePdf : p.print}</button>
        {onClose && <button type="button" onClick={onClose}>{p.close}</button>}
      </span>
      <LangMenu value={lang} onChange={setLang} label="Language / Sprache / Langue / Lingua" />
    </div>

    {takeHome && <p className="hint no-print">{p.takeHomeNote}</p>}
    <h1>{p.windowTitle}</h1>
    <p className="pw-meta">{swissDate(sheet.date)}</p>
    <p className="pw-intro">{p.intro}</p>
    <p className="pw-noadvice" data-testid="no-advice">{p.noAdvice}</p>

    <section aria-labelledby="pw-possible">
      <h2 id="pw-possible">{p.possibleTitle}</h2>
      {!sheet.possible.length && <p className="gate">{p.noneTitle}</p>}
      {sheet.possible.map(i => <Item key={i.vaccine} item={i} lang={lang} />)}
    </section>

    {sheet.together && <section className="pw-together" data-testid="together">
      <h2>{p.togetherTitle}</h2>
      <p>{sheet.together.text}</p>
      {sheet.together.cite && <p className="pw-src">{p.source}: {citeText(sheet.together.cite)}</p>}
    </section>}

    {sheet.others.length > 0 && <section className="pw-others" data-testid="others">
      <h2>{p.otherTitle}</h2>
      <ul>{sheet.others.map(i => <li key={i.vaccine}><strong>{i.name}:</strong> {i.verdict}</li>)}</ul>
    </section>}

    <section className="pw-glossary">
      <h2>{p.glossaryTitle}</h2>
      <dl>{p.glossary.map(([w, d]) => <div key={w}><dt>{w}</dt><dd>{d}</dd></div>)}</dl>
    </section>

    <section className="pw-chat" aria-labelledby="pw-chat">
      <h2 id="pw-chat">{p.chatTitle}</h2>
      {talk.qa.length > 0 && <ol className="pw-qa" data-testid="transcript">
        {talk.qa.map((x, i) => <li key={i} className={x.answered ? '' : 'refused'}>
          <p className="q"><strong>{p.you}:</strong> {x.q}</p>
          <p className="a"><strong>{p.answer}:</strong> {x.answered ? x.a : <span data-testid="refusal">{p.refusal}</span>}</p>
        </li>)}
        {busy && <li className="pw-typing no-print" aria-hidden="true"><span /><span /><span /></li>}
      </ol>}
      {takeHome ? null : talk.ended
        ? <p className="gate" role="status">{p.sessionEnded}</p>
        : chatOn === false
          ? <p className="gate no-print">{p.chatOff}</p>
          : <div className="pw-ask no-print">
            <p className="hint">{p.chatHint}</p>
            {/* fixed starter questions: they are asked like typed ones and answered only from this sheet (or refused) */}
            {chatOn === true && <div className="pw-suggest" role="group" aria-label={p.suggestTitle}>
              {p.suggestions.filter(x => !talk.qa.some(q => q.q === x)).map(x =>
                <button key={x} type="button" className="chip" disabled={busy} onClick={() => void submit(x)}>{x}</button>)}
            </div>}
            <div className="pw-ask-row">
              <input aria-label={p.chatPlaceholder} placeholder={p.chatPlaceholder} value={question} maxLength={500}
                onChange={e => setQuestion(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void submit(); } }} disabled={busy || chatOn !== true} autoComplete="off" />
              <button type="button" className="primary" onClick={() => void submit()} disabled={busy || chatOn !== true || !question.trim()}>{busy ? p.asking : p.ask}</button>
            </div>
            {failed && <p className="gate" role="alert">{p.chatFailed}</p>}
            {talk.qa.length > 0 && <button type="button" onClick={() => setTalk(t => ({ ...t, ended: true }))}>{p.endSession}</button>}
          </div>}
    </section>

    {!takeHome && <section className="pw-qr" data-testid="qr">
      <h2>{p.qrTitle}</h2>
      <div className="pw-qr-row">
        {qr && <div className="pw-qr-code" role="img" aria-label={p.qrTitle} dangerouslySetInnerHTML={{ __html: qr.svg }} />}
        <div><p>{p.qrHint}</p>{qr && !qr.complete && <p className="hint">{p.qrTooLong}</p>}
          {/^(localhost|127\.)/.test(location.hostname) && <p className="gate">{p.localOnly}</p>}</div>
      </div>
    </section>}
  </article>;
}

export function Item({ item, lang }: { item: SheetItem; lang: Lang }) {
  const p = PATIENT_TEXT[lang];
  return <section className="pw-item" data-testid={item.verdictCode ? `possible-${item.vaccine}` : `general-${item.vaccine}`}>
    <h3>{item.name}</h3>
    {item.verdict && <p className="pw-verdict">{item.verdict}</p>}
    <p className="pw-cost">{item.cost === 'covered' ? p.costCovered : item.cost === 'self' ? p.costSelf : p.generalCost}</p>
    {item.timing.length > 0 && <div className="pw-timing"><h4>{p.timingTitle}</h4>
      {item.timing.map((tl, i) => <p key={i}>{tl.text}{tl.cite && <span className="pw-src"> ({p.source}: {citeText(tl.cite)})</span>}</p>)}
    </div>}
    {item.info.length
      ? item.info.map(page => <div key={page.url} className="pw-info">
        {page.disease.length > 0 && <><h4>{p.benefitsTitle}</h4><Paragraphs items={page.disease} /></>}
        {page.sideEffects.length > 0 && <><h4>{p.downsidesTitle}</h4><Paragraphs items={page.sideEffects} /></>}
        <p className="pw-src">{p.benefitsFromInfovac}: <a href={page.url} {...ext}>{page.url.replace(/^https:\/\/www\./, '')}</a></p>
      </div>)
      : <p className="pw-src">{p.noInfoText} {item.links.map((l, i) => <span key={l}>{i ? ' · ' : ''}<a href={l} {...ext}>{l.replace(/^https:\/\/www\./, '')}</a></span>)}</p>}
  </section>;
}

/** The page the QR code opens on the patient's phone: the sheet rebuilt from the link, with "Save as PDF". */
export function TakeHomePage({ hash }: { hash: string }) {
  const read = useMemo(() => readTakeHome(hash), [hash]);
  const [lang, setLang] = useState<Lang>(read?.lang ?? 'de');
  const sheet = useMemo(() => read && buildSheet(
    { ok: true, results: [...read.sheet.possible, ...read.sheet.others].map(i => ({ vaccine: i.vaccine, verdict: i.verdictCode, history: i.due ? { due: i.due } : null })),
      questions: [], authorisation: null, together: read.sheet.together?.cite?.id ? { value: 'yes', code: 'TOGETHER_OK', cite: [read.sheet.together.cite.id] } : null } as never,
    lang, read.sheet.date, read.sheet.canton), [read, lang]);
  useEffect(() => { document.title = PATIENT_TEXT[lang].windowTitle; document.documentElement.lang = lang; }, [lang]);
  if (!read || !sheet) return <p className="gate" role="alert">{PATIENT_TEXT.de.badLink} / {PATIENT_TEXT.en.badLink}</p>;
  return <div className="take-home">
    <PatientSheet sheet={sheet} lang={lang} setLang={setLang} talk={{ qa: read.qa, ended: true }} setTalk={() => {}} onPrint={() => window.print()} takeHome />
  </div>;
}
