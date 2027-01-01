// 놀이 속 부탁의 규칙. 화면과 분리되어 있어 test/에서 바로 확인한다.
export const FREE_TURNS = 3; // 자유롭게 세 번 놀면 부탁 한 번

export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function draw(list, weight, rnd) {
  let at = rnd() * list.reduce((n, i) => n + weight(i), 0);
  return list.find(i => (at -= weight(i)) < 0) || list.at(-1);
}

/** 직전과 다른 것을 부탁하고, 답의 자리는 매번 섞는다. */
export function makeAsk(items, { n = 2, need = 1, previous = null, weight = () => 1, rnd = Math.random } = {}) {
  const targets = [];
  while (targets.length < need) targets.push(draw(items.filter(i => i.word !== previous && !targets.includes(i)), weight, rnd));
  const others = shuffle(items.filter(i => !targets.includes(i)), rnd).slice(0, n - need);
  return { targets, left: [...targets], choices: shuffle([...targets, ...others], rnd), misses: 0 };
}

/** right: 모두 맞힘, more: 맞았고 하나 더, again: 다시 부탁, show: 곰이 가리켜 줌 */
export function answer(ask, word) {
  const i = ask.left.findIndex(x => x.word === word);
  if (i >= 0) { ask.left.splice(i, 1); return ask.left.length ? 'more' : 'right'; }
  ask.misses += 1;
  return ask.misses > 1 ? 'show' : 'again';
}

export const isAskTurn = turn => turn % (FREE_TURNS + 1) === FREE_TURNS;

/** "눈 와"처럼 띄어 쓴 말은 그대로 두고 쉼표와 줄바꿈으로만 나눈다. */
export function parseWords(text) {
  return [...new Set(text.split(/[,，\n]/).map(w => w.trim().slice(0, 12)).filter(Boolean))].slice(0, 12);
}

export const keyOf = (name, size) => `${name}|${size}`;
/** 아직 본 적 없는 영상만, 오래된 것부터 */
export function pickNew(files, seen) {
  const known = new Set(seen);
  return files.filter(f => !known.has(keyOf(f.name, f.size))).sort((a, b) => a.lastModified - b.lastModified);
}
