import { defineConfig, type Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { claudeVerify } from './server/claude-verify.mjs';

/**
 * The counter app must open offline straight from the file system (file://, no server).
 * Browsers block module scripts and crossorigin requests on file://, so the build emits one classic
 * script (IIFE) loaded at the end of <body>, with relative paths.
 */
function fileProtocolHtml(): Plugin {
  return {
    name: 'file-protocol-html',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml(html) {
      let script = '';
      html = html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>\s*/, (_m, src) => {
        script = `<script defer src="${src}"></script>`;
        return '';
      });
      return html.replace(/ crossorigin/g, '').replace('</body>', `${script}</body>`);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), fileProtocolHtml(), claudeVerify()],
  server: { host: '127.0.0.1', fs: { allow: ['..'] } },
  preview: { host: '127.0.0.1' },
  build: {
    modulePreload: false,
    cssCodeSplit: false,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true } },
  },
  test: { environment: 'jsdom', setupFiles: './src/test-setup.ts' },
});
