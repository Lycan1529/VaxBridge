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
    ['network calls', /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/],
    ['external fonts or CDNs', /@import|fonts\.googleapis|<script[^>]+src="https?:|<link[^>]+href="https?:/],
    ['console logging', /console\.(log|info|debug)/],
  ])('frontend source contains no %s', (_name, re) => {
    expect(sources.filter(([, s]) => re.test(s)).map(([p]) => p)).toEqual([]);
  });
});

describe('single assessment boundary', () => {
  it('only integration/v1.ts reaches the native engine, and only through the shared adapter', () => {
    const direct = sources.filter(([p, s]) => /\.(counter|booklet)\(|nativeEngineForAdapter/.test(s) && !/integration\/(v1|engine)\.ts$/.test(p)).map(([p]) => p);
    expect(direct).toEqual([]);
    const v1 = sources.find(([p]) => p.endsWith('integration/v1.ts'))![1];
    expect(v1).toMatch(/from '\.\.\/\.\.\/\.\.\/integration\/js-v1-adapter\.mjs'/);
    expect(v1).not.toMatch(/\.(counter|booklet)\(/);
  });
});

