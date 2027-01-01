import test from 'node:test';
import assert from 'node:assert/strict';
import { RIDES, nextRide } from '../js/words.js';

globalThis.localStorage = { getItem: () => null, setItem() {} };
const { vehicle } = await import('../js/vehicles.js');
const { worldOf, rise } = await import('../js/worlds.js');

test('어느 탈것이든 짐칸 세 개와 칠할 곳 네 군데가 있다', () => {
  for (const k of Object.keys(RIDES)) {
    const art = vehicle(k, ['사과', '둘', '소']);
    assert.equal(art.match(/data-wagon=/g).length, 3, k);
    assert.deepEqual([...art.matchAll(/data-part="(\d)"/g)].map(m => m[1]).sort(), ['0', '1', '2', '3'], k);
    assert.ok(!art.includes('undefined'), k);
  }
});

test('모든 탈것을 한 번씩 돌고 처음으로 온다', () => {
  let k = 'train'; const seen = new Set();
  for (let i = 0; i < 6; i++) { seen.add(k); k = nextRide(k); }
  assert.equal(seen.size, 6); assert.equal(k, 'train');
});

test('어느 세상에도 역, 곰, 영화와 열린 놀이터, 같은 자리의 터널이 있다', () => {
  for (const k of Object.keys(RIDES)) {
    const w = worldOf(k, ['새', 'farm'], ['farm']), art = w.layers.near.map(n => n.art).join('');
    for (const p of ['load', 'bear', 'cinema', 'farm']) assert.ok(art.includes(`data-tap="${p}"`), `${k} ${p}`);
    assert.equal(w.layers.front[0].x, 1300);
    assert.ok(!art.includes('undefined'), k);
  }
});

test('롤러코스터 길은 이어져 있고 터널에서는 평평하다', () => {
  for (const loop of [5600, 8260]) for (let x = 0; x < loop; x += 5) {
    assert.ok(Math.abs(rise(x + 5, loop) - rise(x, loop)) < 6, `${loop} ${x}`);
    if (x > 1000 && x < 2600) assert.equal(rise(x, loop), 0);
  }
});
