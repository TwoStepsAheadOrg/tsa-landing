import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../public/research/crew-visit/'+path,import.meta.url),'utf8');
test('published totals are reproducible from the 83 unique observation keys',()=>{
  const [header,...rows]=read('sources.csv').trim().split('\n').map(line=>line.split(','));
  assert.equal(rows.length,83);
  assert.deepEqual(header.slice(3),['kmong.com','blog.naver.com','i-boss.co.kr','microwave.ai.kr']);
  assert.equal(new Set(rows.map(r=>r.slice(0,3).join('/'))).size,83);
  const contents=read('index.html');
  const totals={};
  for(const row of rows){
    assert.equal(row.length,7);
    assert.match(row[0],/^2026-12-1[4-8]$/);
    assert.ok(row.slice(3).every(s=>/^[01]$/.test(s)));
    const result=totals[row[1]]??=[0,0,0,0,0];
    result[0]++;
    row.slice(3).forEach((s,i)=>result[1+i]+=Number(s));
  }
  assert.deepEqual(totals,{
    '샤오홍슈 체험단 업체':[25,13,4,8,0],
    '왕홍 체험단 업체 추천':[30,15,10,11,1],
    '외국인 관광객 마케팅 업체 추천':[28,6,5,8,0]
  });
  for(const [question,[n,kmong,naver,iboss]] of Object.entries(totals)){
    const card=contents.split('<h3>'+question+'</h3>')[1].split('</article>')[0];
    assert.ok(card.includes('답변 '+n+'건'));
    assert.deepEqual(Array.from(card.matchAll(/<\/i>(\d+)건/g),m=>Number(m[1])),[kmong,iboss,naver]);
  }
  const data=JSON.parse(contents.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(data.distribution.contentUrl,data.url+'sources.csv');
});
