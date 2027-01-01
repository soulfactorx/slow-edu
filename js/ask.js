// 놀이 속 부탁의 규칙. 화면과 분리되어 있어 test/에서 바로 확인한다.
export const ITEMS = [
  { word: '사과', en: 'apple', food: true }, { word: '우유', en: 'milk', food: true },
  { word: '빵', en: 'bread', food: true }, { word: '딸기', en: 'berry', food: true },
  { word: '당근', en: 'carrot', food: true }, { word: '공', en: 'ball' },
  { word: '모자', en: 'hat' }, { word: '컵', en: 'cup' },
];
export const FREE_TURNS = 3; // 자유롭게 세 번 놀면 부탁 한 번

export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 직전과 다른 것을 부탁하고, 답의 자리는 매번 섞는다. */
export function makeAsk(items, { count = 2, previous = null, rnd = Math.random } = {}) {
  const target = shuffle(items.filter(i => i.word !== previous), rnd)[0];
  const others = shuffle(items.filter(i => i !== target), rnd).slice(0, count - 1);
  return { target, choices: shuffle([target, ...others], rnd), misses: 0 };
}

/** right: 맞음, again: 다시 부탁, show: 곰이 가리켜 줌 */
export function answer(ask, word) {
  if (word === ask.target.word) return 'right';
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
