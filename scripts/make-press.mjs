// 언론보도 쪽(public/press/index.html)을 만든다. 새 기사는 ARTICLES 맨 앞에 넣는다.
// 순서: `node scripts/make-press.mjs` → `node scripts/make-rss.mjs` → sitemap.xml의 /press/ 날짜 → llms.txt의 「언론보도」 목록.
// 제목은 언론사 원문 그대로 두고, 요약은 우리가 쓴 한 문장만 싣는다(기사 본문은 옮기지 않는다).
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const HOST = 'https://twostepsahead.co.kr';
const URL_ = `${HOST}/press/`;
const PUBLISHED = '2026-12-31';
export const UPDATED = '2026-12-31';
const TITLE = '투스텝스어헤드 언론보도 | 플루랭크, 마이크로웨이브 기사 모음';
const DESCRIPTION =
  '동아일보, 한국경제, 뉴시스, 국민일보를 비롯한 언론이 다룬 투스텝스어헤드 기사를 모았습니다. AI 검색 분석 서비스 플루랭크 출시, 해외 마케팅 사업, 한국관광공사 사장상 소식을 언론사 원문으로 볼 수 있습니다.';
const LEAD = '투스텝스어헤드와 플루랭크, 마이크로웨이브, 다음화를 다룬 기사입니다. 제목을 누르면 언론사 원문이 열립니다.';

export const ARTICLES = [
  {
    date: '2026-12-17',
    outlet: '뉴시스',
    title: '무장애 여행부터 AI 항공 발권까지…올해 빛낸 관광벤처 37곳',
    url: 'https://www.newsis.com/view/NISX20261217_0003913404',
    summary: '2026 관광벤처의 날 수상 기업을 전하며, 투스텝스어헤드를 초기벤처 부문 한국관광공사 사장상 수상 기업으로 소개했습니다.',
    also: { outlet: '파이낸셜뉴스', url: 'https://www.fnnews.com/news/202612171803501391' },
  },
  {
    date: '2026-12-09',
    outlet: '피앤피뉴스',
    title: '더컬쳐앤·더웰니스앤, 11일 ‘제5회 글로벌 의료관광 포럼’ 개최…K-의료·AI·문화관광 연계 모색',
    url: 'https://www.gosiweek.com/article/1065573855660100',
    summary: '의료관광 포럼의 발표 가운데 하나로 투스텝스어헤드의 레딧 활용 해외 마케팅을 소개했습니다.',
  },
  {
    date: '2026-11-21',
    outlet: '국민일보',
    title: '배우도 촬영장도 필요 없다⋯ AI 드라마, 숏폼 넘어 빠르게 확산',
    url: 'https://www.kmib.co.kr/article/20261120500749',
    summary: 'AI로 만든 드라마가 퍼지는 흐름을 다루며, 회차별로 볼 수 있는 앱의 예로 다음화를 들었습니다.',
  },
  {
    date: '2026-11-06',
    outlet: '이넷뉴스',
    title: "투스텝스어헤드, 레딧·샤오홍슈 마케팅 계약 체결···'분석부터 판매까지' 해외 마케팅 강화",
    url: 'https://www.enetnews.co.kr/news/articleView.html?idxno=56065',
    summary: '국내 브랜드와 레딧, 샤오홍슈 마케팅 계약을 맺은 소식과 분석부터 판매 채널까지 맡는 사업을 전했습니다.',
  },
  {
    date: '2026-11-06',
    outlet: '비지니스코리아',
    title: '투스텝스어헤드, 북미 레딧부터 중국 샤오홍슈까지… 시장별 맞춤 마케팅 전개',
    url: 'https://www.businesskorea.co.kr/news/articleView.html?idxno=280569',
    summary: '북미는 레딧, 중국은 샤오홍슈, 일본은 X와 인스타그램처럼 시장마다 채널을 달리 쓰는 방식을 다뤘습니다.',
  },
  {
    date: '2026-11-06',
    outlet: '피앤피뉴스',
    title: '투스텝스어헤드, 국내 기업 해외 진출 전 과정 지원… 글로벌 그로스 파트너 입지 강화',
    url: 'https://www.gosiweek.com/article/1065591044229707',
    summary: '분석, 선택, 실행, 개선 순서로 국내 기업의 해외 진출을 처음부터 끝까지 돕는 방식을 소개했습니다.',
  },
  {
    date: '2026-11-05',
    outlet: '한국경제',
    title: '투스텝스어헤드, AI 검색 데이터 기반 해외 마케팅 지원',
    url: 'https://www.hankyung.com/article/202611058182O',
    summary: 'AI 답변 자료로 공략할 채널을 고른 뒤 마케팅과 해외 판매 채널 운영까지 한 팀이 맡는 사업을 전했습니다.',
  },
  {
    date: '2026-11-05',
    outlet: '한경잡앤조이',
    title: '투스텝스어헤드, 캐나다 현지 팀 기반 북미 시장 공략…국내 기업 해외 진출 지원',
    url: 'https://magazine.hankyung.com/job-joy/article/202611058280d',
    summary: '캐나다에 현지 팀을 두고 레딧을 중심으로 국내 기업의 북미 진출을 돕는 방식을 소개했습니다.',
  },
  {
    date: '2026-11-05',
    outlet: '하이뉴스',
    title: "투스텝스어헤드, '방한 인플루언서 체험단' 출시...외국인 크리에이터 활용한 글로벌 홍보 지원",
    url: 'https://www.hinews.co.kr/view.php?ud=2026110516092357249284fa285d_48',
    summary: '마이크로웨이브가 새로 내놓은 방한 인플루언서 체험단과 나라별 해외 마케팅 방식을 함께 다뤘습니다.',
  },
  {
    date: '2026-05-29',
    outlet: '에너지경제신문',
    title: '투스텝스어헤드, AI 검색 시대 브랜드 노출 전략 제시… ‘플루랭크’ 선봬',
    url: 'https://m.ekn.kr/view.php?key=20260529029358990',
    summary: '플루랭크가 AI 답변 속 브랜드의 자리를 분석하고, 그 결과에 맞춰 콘텐츠 방향도 제안한다고 전했습니다.',
  },
  {
    date: '2026-05-29',
    outlet: '비지니스코리아',
    title: '투스텝스어헤드, AI 검색 대응 솔루션 ‘플루랭크’ 출시',
    url: 'https://www.businesskorea.co.kr/news/articleView.html?idxno=270322',
    summary: '플루랭크가 나라와 언어별 질문 자료를 모아 달마다 보고서로 정리해 준다고 소개했습니다.',
  },
  {
    date: '2026-05-29',
    outlet: '경상일보',
    title: '투스텝스어헤드, 생성형 AI 검색 분석 서비스 플루랭크 출시',
    url: 'https://www.ksilbo.co.kr/news/articleView.html?idxno=1058104',
    summary: '플루랭크가 AI 검색과 SNS, 커뮤니티, 뉴스와 리뷰를 함께 살펴 브랜드가 얼마나 보이는지 분석한다고 소개했습니다.',
  },
  {
    date: '2026-05-28',
    outlet: '동아일보',
    title: '투스텝스어헤드, 생성형 AI 검색 대응 GEO 솔루션 ‘플루랭크’ 출시',
    url: 'https://www.donga.com/news/Economy/article/all/20260528/134007172/1',
    summary: '플루랭크가 여러 AI 답변에서 브랜드가 보이는 자리와 인용 출처, 경쟁사와의 차이를 분석한다고 소개했습니다.',
  },
  {
    date: '2026-05-28',
    outlet: '세계비즈',
    title: '투스텝스어헤드, GEO 플랫폼 ‘플루랭크’ 출시…글로벌 시장 공략',
    url: 'https://www.segyebiz.com/newsView/20260528504361',
    summary: '사람들이 AI에 물어 제품을 찾는 흐름을 조사 수치로 짚고, 여기에 맞춰 나온 플루랭크를 다뤘습니다.',
  },
  {
    date: '2026-05-28',
    outlet: '시선뉴스',
    title: '투스텝스어헤드, 글로벌 AI 검색 데이터 기반 GEO 서비스 ‘플루랭크’ 출시',
    url: 'https://www.sisunnews.co.kr/news/articleView.html?idxno=239418',
    summary: '플루랭크가 자체 모델 플루오라를 바탕으로 AI 검색과 SNS, 커뮤니티를 함께 분석한다는 설명을 전했습니다.',
  },
  {
    date: '2026-05-28',
    outlet: '데일리경제',
    title: "투스텝스어헤드, GEO 솔루션 ‘플루랭크' 선보여",
    url: 'https://www.kdpress.co.kr/news/articleView.html?idxno=205684',
    summary: '검색 결과 순위를 올리던 기존 방식과 AI 답변을 살피는 플루랭크가 어떻게 다른지 설명했습니다.',
  },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const day = (iso) => `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8))}일`;
const out = (url) => `href="${esc(url)}" target="_blank" rel="noopener"`;

function graph() {
  const org = { '@id': `${HOST}/#organization` };
  // 기사는 언론사의 글이므로 제목과 주소만 목록으로 알리고, 우리가 쓴 글처럼 표시하지 않는다
  const links = ARTICLES.flatMap((a) => [a, ...(a.also ? [{ ...a.also, title: a.title }] : [])]);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', ...org, name: '주식회사 투스텝스어헤드', alternateName: 'TwoStepsAhead', url: `${HOST}/`, logo: `${HOST}/logo-square.png` },
      {
        '@type': 'CollectionPage',
        '@id': `${URL_}#webpage`,
        url: URL_,
        name: '투스텝스어헤드 언론보도',
        description: DESCRIPTION,
        inLanguage: 'ko-KR',
        datePublished: PUBLISHED,
        dateModified: UPDATED,
        isPartOf: { '@id': `${HOST}/#website` },
        about: org,
        publisher: org,
        mainEntity: { '@id': `${URL_}#articles` },
      },
      {
        '@type': 'ItemList',
        '@id': `${URL_}#articles`,
        name: '투스텝스어헤드를 다룬 언론 기사',
        numberOfItems: links.length,
        itemListElement: links.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: `${a.title} (${a.outlet})`, url: a.url })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '투스텝스어헤드', item: `${HOST}/` },
          { '@type': 'ListItem', position: 2, name: '언론보도', item: URL_ },
        ],
      },
    ],
  };
}

function article(a) {
  return `    <li>
      <p class="from"><b>${esc(a.outlet)}</b> <time datetime="${a.date}">${day(a.date)}</time></p>
      <h3><a ${out(a.url)}>${esc(a.title)}</a></h3>
      <p>${esc(a.summary)}${a.also ? ` <a class="also" ${out(a.also.url)}>${esc(a.also.outlet)}에 실린 같은 기사</a>` : ''}</p>
    </li>`;
}

function months() {
  const by = new Map();
  for (const a of ARTICLES) by.set(a.date.slice(0, 7), [...(by.get(a.date.slice(0, 7)) ?? []), a]);
  return [...by]
    .map(([month, list]) => `<section>
  <h2><time datetime="${month}">${month.slice(0, 4)}년 ${Number(month.slice(5))}월</time></h2>
  <ul class="news">
${list.map(article).join('\n')}
  </ul>
</section>`)
    .join('\n');
}

export function press() {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${TITLE}</title>
<meta name="description" content="${DESCRIPTION}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<link rel="canonical" href="${URL_}">
<link rel="alternate" type="application/rss+xml" title="투스텝스어헤드 새 소식" href="${HOST}/rss.xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:site_name" content="TwoStepsAhead">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="투스텝스어헤드 언론보도">
<meta property="og:description" content="${DESCRIPTION}">
<meta property="og:url" content="${URL_}">
<meta property="og:image" content="${HOST}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="TwoStepsAhead">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="투스텝스어헤드 언론보도">
<meta name="twitter:description" content="${DESCRIPTION}">
<meta name="twitter:image" content="${HOST}/og-image.png">
<link rel="stylesheet" href="/research/crew-visit/report.css">
<style>
header{padding:clamp(48px,7vw,92px) 0 clamp(30px,4.5vw,56px)}header p{margin:0}h1{font-size:clamp(36px,5.4vw,64px)}
section{display:grid;grid-template-columns:210px minmax(0,1fr);gap:0 48px;padding:clamp(30px,4vw,48px) 0}
h2{font-size:clamp(22px,2.2vw,26px);letter-spacing:-.035em;margin:0}
.news{list-style:none;margin:0;padding:0}.news li{margin:0;padding:0 0 clamp(28px,3vw,36px)}.news li:last-child{padding-bottom:0}
.news p{margin:0}.news .from{font-size:16px;color:#516079;margin-bottom:4px}.from b{color:#0d0f14;margin-right:8px}
h3{font-size:clamp(19px,1.9vw,22px);line-height:1.45;letter-spacing:-.035em;min-height:0;margin:0 0 6px;text-wrap:pretty}
h3 a{color:#0d0f14;text-decoration:none}h3 a:hover{color:#244ce9;text-decoration:underline;text-decoration-thickness:2px}
.also{white-space:nowrap}.ask p{margin:0}
@media(max-width:760px){section{grid-template-columns:1fr;gap:20px}}
</style>
<script type="application/ld+json">
${JSON.stringify(graph(), null, 1)}
</script>
</head>
<body>
<nav><a href="/"><img src="/favicon.svg" alt="" width="26" height="26">TwoStepsAhead</a><a href="/#contact">문의하기</a></nav>
<main>
<header>
  <h1>언론보도</h1>
  <p>${LEAD}</p>
</header>
${months()}
<section class="ask">
  <h2>취재 문의</h2>
  <p>취재와 자료 요청은 <a href="mailto:glenn.kim@twostepsahead.co.kr">glenn.kim@twostepsahead.co.kr</a>로 보내 주세요. 회사의 한 해는 <a href="/results/2026/">2026년 성과</a>에 정리했습니다.</p>
</section>
</main>
<footer>주식회사 투스텝스어헤드, <a href="/">회사 홈페이지</a>, <a href="/results/2026/">2026년 성과</a></footer>
</body>
</html>
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(new URL('../public/press/index.html', import.meta.url), press());
