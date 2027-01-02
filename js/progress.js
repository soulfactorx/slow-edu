// 아이가 노는 모습을 보고 난이도와 새로 나올 것을 정하는 규칙. 화면과 저장소를 모른다.
import { PLACES, GIFTS, FOODS, ITEMS, wordOf } from './words.js';

/** n 고를 수, picture 부탁에 그림, label 물건에 글자, need 한 번에 부탁하는 수 */
export const LADDER = [
  { n: 2, picture: true, label: true, need: 1 },
  { n: 3, picture: true, label: true, need: 1 },
  { n: 4, picture: true, label: true, need: 1 },
  { n: 3, picture: false, label: false, need: 1 },
  { n: 4, picture: false, label: false, need: 1 },
  { n: 4, picture: false, label: false, need: 2 },
  { n: 5, picture: false, label: false, need: 2 },
];
export const BELLS = 6; // 종은 1개부터 6개까지 이어서 친다.
const UP = { bells: 2 }, DOWN = 2;
export const topLevel = play => play === 'bells' ? BELLS - 1 : LADDER.length - 1;
export const describe = (play, level) => {
  if (play === 'bells') return `종소리 ${level + 1}개를 이어서 따라 치기`;
  const s = LADDER[level];
  return `${s.n}개 중에서 ${s.need > 1 ? '두 가지' : '한 가지'} 찾기, ${s.picture ? '그림을 보며' : '그림 없이 말과 글자로'}`;
};

export const fresh = (level = 0) => ({ plays: level ? { load: { level, up: 0, down: 0 }, bear: { level, up: 0, down: 0 } } : {}, words: {}, mixed: {}, gifts: 0, points: 0, log: {}, steps: [], wear: [], colors: [], night: false });
const play = (p, name) => p.plays[name] ??= { level: 0, up: 0, down: 0 };
const word = (p, w) => p.words[w] ??= { touch: 0, right: 0, wrong: 0, row: 0 };
export const levelOf = (p, name) => p.plays[name]?.level ?? 0;
export function day(p, date) {
  const d = p.log[date] ??= { min: 0, visits: {}, asks: {}, gifts: [] };
  const dates = Object.keys(p.log).sort();
  dates.slice(0, -60).forEach(k => delete p.log[k]);
  return d;
}

/** 혼자 세 번 이상, 마지막 두 번을 이어서 맞힌 낱말은 익힌 것으로 본다. */
export const isKnown = (p, w) => { const s = p.words[w]; return !!s && s.right >= 3 && s.row >= 2; };
/** 지금 나올 낱말. 익힌 만큼 새 낱말이 더해진다. */
export function pool(p, name) {
  const { list, base } = { bear: { list: FOODS, base: 5 }, drive: { list: ITEMS, base: 5 } }[name] || PLACES[name];
  return list.slice(0, Math.max(LADDER[levelOf(p, name)].n, base + list.filter(i => isKnown(p, wordOf(name, i))).length));
}
/** 자주 나올수록 큰 수. 처음 보거나 어려운 낱말을 더 자주 부탁한다. */
export const weight = (p, w) => isKnown(p, w) ? 1 : 3;

function move(p, name, to, date) {
  const s = play(p, name), from = s.level;
  s.level = Math.max(0, Math.min(topLevel(name), to));
  s.up = s.down = 0;
  if (s.level !== from) p.steps = [...p.steps, { date, play: name, from, to: s.level }].slice(-60);
  return s.level - from;
}
export const setLevel = move;

/**
 * 부탁 하나가 끝났을 때. 첫 번에 혼자 해냈는지만 본다.
 * 네 번 이어서 혼자 하면 올리고(종은 두 번), 두 번 이어서 틀리면 내린다.
 */
export function judge(p, name, words, alone, date) {
  const s = play(p, name), d = day(p, date), a = d.asks[name] ??= { all: 0, alone: 0, left: 0 };
  a.all++; if (alone) a.alone++;
  for (const w of words) {
    const k = word(p, w);
    if (alone) { k.right++; k.row++; } else { k.wrong++; k.row = 0; }
  }
  earn(p, alone ? 2 : 1);
  if (alone) { s.up++; s.down = 0; } else { s.down++; s.up = 0; }
  if (s.up >= (UP[name] || 4)) return move(p, name, s.level + 1, date);
  if (s.down >= DOWN) return move(p, name, s.level - 1, date);
  return 0;
}
/** 부탁을 두고 떠난 것. 난이도는 바꾸지 않는다. */
export function leftAsk(p, name, date) { (day(p, date).asks[name] ??= { all: 0, alone: 0, left: 0 }).left++; }
export function mixUp(p, asked, chosen) { const k = `${asked}>${chosen}`; p.mixed[k] = (p.mixed[k] || 0) + 1; }
/** 자유롭게 만진 낱말. 새 낱말은 세 번까지 선물을 채운다. */
export function touch(p, w) { const k = word(p, w); k.touch++; if (k.touch <= 3) earn(p, 1); }

export const price = n => Math.min(15, Math.round(5 + n * .7));
export function earn(p, n) { p.points = Math.min(price(p.gifts), p.points + n); }
export const fill = p => p.points / price(p.gifts);
/** 다 열고 난 뒤에는 기차 색이 바뀌는 깜짝 선물이 이어진다. */
export const giftAt = n => GIFTS[n] || { kind: 'colors', id: 'colors', word: '기차' };
export function openGift(p, date) {
  if (fill(p) < 1) return null;
  const g = giftAt(p.gifts);
  p.gifts++; p.points = 0;
  day(p, date).gifts.push(g.word || g.id);
  return g;
}
export const opened = (p, kind) => GIFTS.slice(0, p.gifts).filter(g => g.kind === kind).map(g => g.id);
