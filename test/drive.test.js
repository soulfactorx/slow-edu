import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../js/drive.js';
import * as R from '../js/progress.js';
import { ITEMS } from '../js/words.js';

const LOOP = 6180, STAGES = [640, 2640, 4420, 5660], many = [...STAGES, 6180, 6700, 7220, 7740], BIG = 8260;
const inTunnel = (x, loop) => { const m = D.mod(x, loop); return m > 1150 && m < 2400; };

test('길에 놓인 것은 터널 속에 숨지 않고, 길은 늘 앞으로 이어진다', () => {
  for (const [loop, stages] of [[LOOP, STAGES], [BIG, many]]) {
    let x = -300;
    for (let i = 0; i < 400; i++) {
      const name = D.ORDER[i % D.ORDER.length], s = name === 'ask' ? D.bubbles(ITEMS.slice(0, 2 + i % 4), x, loop, stages) : D.segment(name, x, loop, stages);
      for (const t of s.things) { assert.ok(!inTunnel(t.x, loop), `${name} ${t.x}`); assert.ok(t.x >= x - 1); }
      assert.ok(s.end > x && s.end - x < 9000); x = s.end;
    }
  }
});

test('물방울은 한 번에 하나만 고를 수 있다', () => {
  const { things } = D.bubbles(ITEMS.slice(0, 5), 2600, BIG, many);
  for (let i = 1; i < 5; i++) assert.ok(things[i].x - things[i - 1].x >= D.SPACE);
  for (let nose = 2000; nose < 6000; nose += 10) assert.ok(things.filter(t => Math.abs(t.x - nose + 30) < 190).length < 2);
});

test('뛰면 높은 별과 물방울에 닿고, 용수철은 더 높이 오른다', () => {
  const top = v => { let h = 0, max = 0; do { ({ h, v } = D.fall(h, v, 1 / 60)); max = Math.max(max, h); } while (h > 0); return max; };
  assert.ok(top(D.HOP) > 180 && top(D.HOP) < 240); assert.ok(top(D.SPRING) > 320);
});

test('지도는 놀이터를 차례로 지나고 한 바퀴를 돌면 제자리다', () => {
  STAGES.forEach((s, i) => assert.ok(Math.abs(D.onMap(s, STAGES, LOOP) - (i + .5) / 4) < 1e-9));
  for (let x = 0; x < LOOP; x += 10) { const d = D.mod(D.onMap(x + 10, STAGES, LOOP) - D.onMap(x, STAGES, LOOP), 1); assert.ok(d >= 0 && d < .01, String(x)); }
  assert.equal(D.gap(100, LOOP - 100, LOOP), 200); assert.equal(D.gap(LOOP - 100, 100, LOOP), -200);
});

test('운전 중의 부탁도 같은 규칙으로 어려워진다', () => {
  const p = R.fresh(), n = R.pool(p, 'drive').length;
  assert.ok(n >= 2);
  for (let i = 0; i < 4; i++) R.judge(p, 'drive', ['사과'], true, '2027-01-02');
  assert.equal(R.levelOf(p, 'drive'), 1); assert.equal(R.levelOf(p, 'load'), 0);
  assert.equal(R.pool(p, 'drive').length, n + 1);
});
