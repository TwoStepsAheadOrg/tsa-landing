// 새 소식 RSS를 만든다. 새 공개 쪽을 올리면 PAGES 맨 앞에 넣고 `node scripts/make-rss.mjs` 를 실행한 뒤 sitemap.xml에도 같은 주소를 넣는다.
// 네이버 서치어드바이저는 본문 전체가 든 RSS를 권하므로 각 쪽의 <main> 본문을 그대로 담는다.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const HOST = 'https://twostepsahead.co.kr';
const PAGES = [
  { url: '/press/', file: 'public/press/index.html', title: '투스텝스어헤드 언론보도', date: '2026-12-31T23:30:00+09:00' },
  { url: '/results/2026/', file: 'public/results/2026/index.html', title: '투스텝스어헤드의 2026년 성과', date: '2026-12-31T19:45:00+09:00' },
  { url: '/research/crew-visit/', file: 'public/research/crew-visit/index.html', title: '외국인 체험단을 물었을 때 AI는 어디를 인용했을까?', date: '2026-12-18T09:00:00+09:00' },
  { url: '/ownnext/', file: 'ownnext/index.html', title: 'OWNNEXT, 콘텐츠 다음은 당신의 사업', date: '2026-10-10T09:00:00+09:00' },
];

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const esc = (s) => s.replace(/&(?!amp;|lt;|gt;|quot;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rfc822 = (iso) => new Date(iso).toUTCString().replace('GMT', '+0000');

function item({ url, file, title, date }) {
  const html = read(file);
  const link = HOST + url;
  const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"/)[1];
  const body = html
    .match(/<main[^>]*>([\s\S]*?)<\/main>/)[1]
    .replace(/<(nav|style|script)[\s\S]*?<\/\1>/g, '')
    .replace(/\s(class|style)="[^"]*"/g, '')
    .replace(/<\/?i>/g, '')
    .replace(/href="(?!https?:|mailto:|tel:|#)([^"]+)"/g, (_, h) => `href="${new URL(h, link).href}"`)
    .replace(/href="#/g, `href="${link}#`)
    .replace(/\s+/g, ' ')
    .trim();
  return `    <item>
      <title>${esc(title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rfc822(date)}</pubDate>
      <description>${esc(description)}</description>
      <content:encoded><![CDATA[${body}]]></content:encoded>
    </item>`;
}

export function rss() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>투스텝스어헤드 새 소식</title>
    <link>${HOST}/</link>
    <description>해외 마케팅 전문기업 투스텝스어헤드의 성과와 공개 조사 자료</description>
    <language>ko</language>
    <lastBuildDate>${rfc822(PAGES[0].date)}</lastBuildDate>
    <atom:link href="${HOST}/rss.xml" rel="self" type="application/rss+xml" />
${PAGES.map(item).join('\n')}
  </channel>
</rss>
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(new URL('../public/rss.xml', import.meta.url), rss());
