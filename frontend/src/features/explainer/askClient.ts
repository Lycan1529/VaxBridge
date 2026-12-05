/*
 * Patient questions, sent to this app's own laptop server (./api/explain), which asks Claude with the sheet as
 * the only basis. The API key never reaches this page. Nothing is stored.
 */
import type { Lang } from '../../integration/types';

const api = (path: string) => new URL(path, document.baseURI).href;

export async function askAvailable(): Promise<boolean> {
  try {
    const r = await fetch(api('api/explain/status'), { cache: 'no-store' });
    return r.ok && (await r.json())?.enabled === true;
  } catch {
    return false; // file://, no server or offline: questions are off, the sheet still works
  }
}

export async function ask(lang: Lang, question: string, context: string, history: { q: string; a: string }[], signal?: AbortSignal): Promise<{ answerable: boolean; answer: string }> {
  const r = await fetch(api('api/explain'), {
    method: 'POST', signal, headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ lang, question, context, history }),
  });
  const json = await r.json().catch(() => null);
  if (!r.ok || !json?.ok) throw new Error(json?.error ?? `http_${r.status}`);
  return { answerable: json.answerable === true, answer: String(json.answer ?? '') };
}
