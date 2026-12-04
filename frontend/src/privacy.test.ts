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
