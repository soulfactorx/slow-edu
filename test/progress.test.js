import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/progress.js';
import { ITEMS, GIFTS, PLACES } from '../js/words.js';

const D = '2027-01-01', times = (n, f) => { for (let i = 0; i < n; i++) f(i); };

test('네 번 이어서 혼자 하면 올라가고 두 번 이어서 틀리면 내려간다', () => {
  const p = R.fresh();
  times(3, () => assert.equal(R.judge(p, 'load', ['사과'], true, D), 0));
  assert.equal(R.judge(p, 'load', ['사과'], true, D), 1);
  assert.equal(R.judge(p, 'load', ['사과'], false, D), 0);
  assert.equal(R.judge(p, 'load', ['사과'], true, D), 0);
  assert.equal(R.judge(p, 'load', ['사과'], false, D), 0);
  assert.equal(R.judge(p, 'load', ['사과'], false, D), -1);
  assert.equal(R.levelOf(p, 'load'), 0);
  assert.equal(R.levelOf(p, 'bear'), 0);
  assert.equal(p.steps.length, 2);
});

test('가장 쉬운 단계와 가장 어려운 단계를 넘지 않는다', () => {
  const p = R.fresh();
  times(9, () => R.judge(p, 'load', [], false, D));
  assert.equal(R.levelOf(p, 'load'), 0);
  times(99, () => R.judge(p, 'load', [], true, D));
  assert.equal(R.levelOf(p, 'load'), R.topLevel('load'));
});

test('아무거나 누르면 쉬운 단계에 머문다', () => {
  const p = R.fresh(); let sum = 0;
  times(3000, () => { const s = R.LADDER[R.levelOf(p, 'load')]; sum += R.levelOf(p, 'load'); R.judge(p, 'load', [], Math.random() < 1 / s.n, D); });
  assert.ok(sum / 3000 < .5, String(sum / 3000));
});

test('떠난 것은 난이도를 바꾸지 않고 기록만 남는다', () => {
  const p = R.fresh(2);
  times(5, () => R.leftAsk(p, 'load', D));
  assert.equal(R.levelOf(p, 'load'), 2);
  assert.equal(p.log[D].asks.load.left, 5);
});

test('익힌 만큼 새 낱말이 더해지고, 어느 단계든 고를 낱말이 모자라지 않는다', () => {
  const p = R.fresh(), before = R.pool(p, 'load').length;
  times(3, () => R.judge(p, 'load', ['사과', '공'], true, D));
  assert.equal(R.pool(p, 'load').length, before + 2);
  R.judge(p, 'load', ['공'], false, D);
  assert.equal(R.pool(p, 'load').length, before + 1);
  for (const name of [...Object.keys(PLACES), 'bear']) assert.ok(R.pool(R.fresh(), name).length >= 3);
  assert.ok(ITEMS.every(i => i.word.length <= 2));
});

test('선물은 차례로 열리고 다 열어도 계속 나온다', () => {
  const p = R.fresh();
  assert.equal(R.openGift(p, D), null);
  const got = [];
  times(GIFTS.length + 2, () => { times(20, () => R.earn(p, 1)); got.push(R.openGift(p, D).id); });
  assert.deepEqual(got.slice(0, GIFTS.length), GIFTS.map(g => g.id));
  assert.equal(got.at(-1), 'colors');
  assert.deepEqual(R.opened(p, 'place'), ['farm', 'paint', 'bells', 'sea', 'abc']);
});

test('틀려도 선물은 조금씩 찬다. 같은 것만 계속 만지면 더 차지 않는다', () => {
  const p = R.fresh();
  R.judge(p, 'load', [], false, D);
  assert.equal(p.points, 1);
  times(10, () => R.touch(p, '산'));
  assert.equal(p.points, 4);
});
