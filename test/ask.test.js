import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, makeAsk, answer, isAskTurn, parseWords, pickNew, keyOf } from '../js/ask.js';

test('부탁한 물건은 고를 것 안에 한 번만 있고 직전과 다르다', () => {
  let previous = null;
  for (let i = 0; i < 300; i++) {
    const count = 2 + (i % 2);
    const ask = makeAsk(ITEMS, { count, previous });
    assert.equal(ask.choices.length, count);
    assert.equal(new Set(ask.choices).size, count);
    assert.ok(ask.choices.includes(ask.target));
    assert.notEqual(ask.target.word, previous);
    previous = ask.target.word;
  }
});

test('답의 자리가 한쪽에 치우치지 않는다', () => {
  let left = 0;
  for (let i = 0; i < 2000; i++) { const a = makeAsk(ITEMS); if (a.choices[0] === a.target) left++; }
  assert.ok(left > 850 && left < 1150, `왼쪽 ${left}/2000`);
});

test('한 번 틀리면 다시 부탁하고 두 번째부터 가리켜 준다', () => {
  const ask = makeAsk(ITEMS);
  const other = ask.choices.find(c => c !== ask.target).word;
  assert.equal(answer(ask, other), 'again');
  assert.equal(answer(ask, other), 'show');
  assert.equal(answer(ask, ask.target.word), 'right');
});

test('자유 놀이 세 번 뒤에 부탁이 한 번 온다', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(isAskTurn), [false, false, false, true, false, false, false, true]);
});

test('낱말은 쉼표로 나누고 두 낱말 표현은 지킨다', () => {
  assert.deepEqual(parseWords(' 기차, 눈 와,기차,\n터널,, '), ['기차', '눈 와', '터널']);
});

test('폴더에서는 처음 보는 영상만 오래된 것부터 가져온다', () => {
  const f = (name, size, lastModified) => ({ name, size, lastModified });
  const files = [f('c', 1, 30), f('a', 1, 10), f('b', 1, 20), f('b', 2, 5)];
  assert.deepEqual(pickNew(files, [keyOf('a', 1)]).map(x => keyOf(x.name, x.size)), ['b|2', 'b|1', 'c|1']);
});
