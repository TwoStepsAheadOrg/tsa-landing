import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rss } from '../scripts/make-rss.mjs';
import { ARTICLES, UPDATED, press } from '../scripts/make-press.mjs';

const HOST = 'https://twostepsahead.co.kr';
const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const FILES = { '/': 'index.html', '/careers/': 'careers/index.html', '/ownnext/': 'ownnext/index.html', '/development/': 'development/index.html' };
const pageOf = (path) => read(FILES[path] ?? `public${path}index.html`);
const paths = [...read('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
  assert.ok(m[1].startsWith(HOST + '/'), m[1]);
  return m[1].slice(HOST.length);
});
const graph = (html) => {
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  return data['@graph'] ?? [data];
};

test('사이트맵의 모든 쪽에 고유한 제목과 설명, 자기 주소의 표준 링크가 있다', () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const path of paths) {
    const html = pageOf(path);
    titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
    descriptions.add(html.match(/<meta\s+name="description"\s+content="([^"]+)"/)[1]);
    assert.ok(html.includes(`<link rel="canonical" href="${HOST}${path}"`), `canonical ${path}`);
    assert.ok(!/name="robots"\s+content="[^"]*noindex/.test(html), `noindex ${path}`);
    assert.ok(graph(html).length > 0, `구조화 데이터 ${path}`);
  }
  assert.equal(titles.size, paths.length);
  assert.equal(descriptions.size, paths.length);
});

test('사이트맵 날짜는 올바른 날짜이고 미래가 아니다', () => {
  const today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  const dates = [...read('public/sitemap.xml').matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  assert.equal(dates.length, paths.length);
  for (const date of dates) assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(date) && date <= today, date);
});

test('RSS는 지금 본문으로 만든 것이고, 우리 사이트맵에 있는 주소만 담는다', () => {
  const feed = read('public/rss.xml');
  assert.equal(feed, rss(), 'node scripts/make-rss.mjs 를 다시 실행하세요');
  const links = [...feed.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)].map((m) => m[1]);
  assert.ok(links.length >= 1);
  for (const link of links) assert.ok(paths.includes(link.slice(HOST.length)), link);
});

test('화면의 자주 묻는 질문, 구조화 데이터, llms.txt가 같다', () => {
  const source = read('src/app/global.ts').split('export const FAQ')[1].split('];')[0];
  const shown = [...source.matchAll(/q: ("(?:[^"\\]|\\.)*"),\s+a: ("(?:[^"\\]|\\.)*")/g)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]);
  const marked = graph(read('index.html')).find((x) => x['@type'] === 'FAQPage').mainEntity.map((x) => [x.name, x.acceptedAnswer.text]);
  assert.ok(shown.length >= 10);
  assert.deepEqual(marked, shown);
  const llms = read('public/llms.txt');
  for (const [q, a] of shown) assert.ok(llms.includes(`**${q}** ${a}`), q);
});

test('언론보도 쪽은 지금 기사 목록으로 만든 것이고, 사이트맵과 llms.txt에도 같은 기사가 있다', () => {
  assert.equal(read('public/press/index.html'), press(), 'node scripts/make-press.mjs 를 다시 실행하세요');
  const all = ARTICLES.flatMap((a) => [{ ...a }, ...(a.also ? [{ ...a, ...a.also }] : [])]);
  assert.equal(new Set(all.map((a) => a.url)).size, all.length);
  assert.deepEqual(ARTICLES.map((a) => a.date), ARTICLES.map((a) => a.date).sort().reverse(), '새 기사가 위');
  const llms = read('public/llms.txt');
  for (const a of all) assert.ok(a.url.startsWith('https://') && llms.includes(`- ${a.date} ${a.outlet}: [${a.title}](${a.url})`), a.url);
  assert.ok(read('public/sitemap.xml').includes(`<loc>${HOST}/press/</loc>\n    <lastmod>${UPDATED}</lastmod>`));
});
