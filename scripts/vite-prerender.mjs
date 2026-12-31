import path from 'node:path';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';

/** 새해 창 판단 코드를 <head>에 넣고(개발, 빌드 모두), 빌드할 때는 src/prerender.tsx에 있는 쪽의 본문을 미리 그려 넣는다 */
export function prerender(root) {
  let building = false;
  let pages;
  const load = async () => {
    const server = await createServer({
      configFile: false,
      root,
      logLevel: 'error',
      appType: 'custom',
      plugins: [react()],
      resolve: { alias: { '@': path.resolve(root, 'src') } },
      server: { middlewareMode: true, hmr: false, watch: null },
      optimizeDeps: { noDiscovery: true, include: [] },
    });
    try {
      const { PAGES } = await server.ssrLoadModule('/src/prerender.tsx');
      return Object.fromEntries(Object.entries(PAGES).map(([file, render]) => [file, render()]));
    } finally {
      await server.close();
    }
  };
  return {
    name: 'tsa-prerender',
    configResolved(config) {
      building = config.command === 'build';
    },
    transformIndexHtml: {
      order: 'post',
      async handler(html, { path: file }) {
        const gate = readFileSync(path.resolve(root, 'src/app/newyear-gate.js'), 'utf8').replace(/^\/\/.*\n/gm, '');
        html = html.replace('<!-- newyear-gate -->', () => `<script>\n${gate}</script>`);
        if (!building) return html;
        pages ??= load();
        const body = (await pages)[file];
        if (!body) return html;
        const empty = '<div id="root"></div>';
        if (!html.includes(empty)) throw new Error(`본문을 넣을 자리가 없습니다: ${file}`);
        // 본문이 이미 들어 있으므로 스크립트가 꺼진 화면용 요약 글은 겹치지 않게 뺀다
        return html.replace(/<noscript>\s*<(main|div)[\s\S]*?<\/noscript>/, '').replace(empty, () => `<div id="root">${body}</div>`);
      },
    },
  };
}
