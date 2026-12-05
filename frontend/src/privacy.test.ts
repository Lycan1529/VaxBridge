import { describe, expect, it } from 'vitest';
import indexHtml from '../index.html?raw';

// Every frontend source file (tests excluded), read as text through Vite. Comments are ignored.
const modules = import.meta.glob<string>(['./**/*.{ts,tsx,css}', '!./**/*.test.*'], { query: '?raw', import: 'default', eager: true });
const sources = [...Object.entries(modules), ['index.html', indexHtml] as const]
  .map(([p, s]) => [p, s.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '')] as const);

describe('privacy by design', () => {
  it('scans the frontend sources', () => { expect(sources.length).toBeGreaterThan(8); });
  it.each([
    ['browser storage', /localStorage|sessionStorage|indexedDB|document\.cookie/],
    ['network calls other than the second reader', /XMLHttpRequest|sendBeacon|WebSocket|EventSource/],
    ['external fonts or CDNs', /@import|fonts\.googleapis|<script[^>]+src="https?:|<link[^>]+href="https?:/],
    ['console logging', /console\.(log|info|debug)/],
  ])('frontend source contains no %s', (_name, re) => {
    expect(sources.filter(([, s]) => re.test(s)).map(([p]) => p)).toEqual([]);
  });
});

describe('the only network requests', () => {
  const targetsOf = (file: string) => {
    const src = sources.find(([p]) => p.endsWith(file))![1];
    expect(src).toMatch(/const api = \(path: string\) => new URL\(path, document\.baseURI\)\.href;/);
    return [...src.matchAll(/\bfetch\((api\('[^']*'\)|[^,)]*)/g)].map(m => m[1].trim());
  };
  it('go only to this app\'s own laptop server: ./api/verify (booklet cross-check) and ./api/explain (patient questions)', () => {
    const callers = sources.filter(([, s]) => /\bfetch\(/.test(s)).map(([p]) => p).sort();
    expect(callers).toEqual(['./features/booklet/secondReader.ts', './features/explainer/askClient.ts']);
    expect(targetsOf('secondReader.ts')).toEqual(["api('api/verify/status')", "api('api/verify')"]);
    expect(targetsOf('askClient.ts')).toEqual(["api('api/explain/status')", "api('api/explain')"]);
  });
});

describe('single assessment boundary', () => {
  it('only integration/v1.ts reaches the native engine: the shared adapter, plus one call in prototype mode', () => {
    const direct = sources.filter(([p, s]) => /\.(counter|booklet)\(|nativeEngineForAdapter/.test(s) && !/integration\/(v1|engine)\.ts$/.test(p)).map(([p]) => p);
    expect(direct).toEqual([]);
    const v1 = sources.find(([p]) => p.endsWith('integration/v1.ts'))![1];
    expect(v1).toMatch(/from '\.\.\/\.\.\/\.\.\/integration\/js-v1-adapter\.mjs'/);
    expect(v1).not.toMatch(/\.booklet\(/);
    // exactly one direct native call, inside prototypeAssess, and it always asks for prototype mode
    expect(v1.match(/\.counter\(/g)).toHaveLength(1);
    expect(v1.slice(v1.indexOf('export function prototypeAssess'))).toMatch(/\.counter\(\{[\s\S]{0,120}mode: 'prototype'/);
  });
});


describe('stable accessible names', () => {
  // Browsers add CSS-generated text to a button's accessible name (e.g. "✓Grippe"), which breaks
  // exact-name lookups in the QA runners and changes what screen readers announce. Draw icons instead.
  it('the stylesheet generates no text content', () => {
    const css = sources.filter(([p]) => p.endsWith('.css'));
    expect(css.length).toBeGreaterThan(0);
    expect(css.filter(([, s]) => /content:\s*(["'])(?!\1)/.test(s)).map(([p]) => p)).toEqual([]);
  });
});
