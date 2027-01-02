// 운전 놀이의 규칙. 길에 무엇을 놓을지와 어디에 설지만 정하고, 화면은 모른다.
export const SCALE = .62; // 앞이 잘 보이게 탈것을 줄인다.
export const NOSE = 560; // 탈것의 맨 앞이 놓이는 화면 자리
export const STOP = 620; // 놀이터가 여기 오면 도착
export const START = -700; // 처음에는 조금 달려야 역이 나온다.
export const STARS = 5; // 별을 이만큼 모으면 깜짝 놀이가 나온다.
export const mod = (x, n) => ((x % n) + n) % n;
/** b에서 a까지의 가장 짧은 거리. 뒤쪽이면 음수. */
export const gap = (a, b, loop) => mod(a - b + loop / 2, loop) - loop / 2;

const TUNNEL = [1150, 2400];
/** x부터 처음으로 비어 있는 자리. 터널 속과 놀이터 앞에는 아무것도 놓지 않는다. */
export function clear(x, loop, stages, room = 200) {
  for (let i = 0; i < 99; i++) {
    const at = mod(x, loop), s = stages.find(s => Math.abs(gap(s, at, loop)) < room);
    if (at > TUNNEL[0] && at < TUNNEL[1]) x += TUNNEL[1] - at;
    else if (s !== undefined) x += gap(s, at, loop) + room;
    else break;
  }
  return x;
}

// high는 땅에서의 높이. 낮은 별은 지나가기만 해도, 높은 별은 뛰어야 얻는다.
const PATTERNS = {
  stars: [['star', 0, 70], ['star', 230, 70], ['star', 460, 70]],
  box: [['box', 0, 0], ['star', 260, 70]],
  high: [['star', 0, 230], ['star', 150, 270], ['star', 300, 230]],
  spring: [['spring', 0, 0], ['star', 180, 290], ['star', 320, 350], ['star', 460, 290]],
};
export const ORDER = ['stars', 'box', 'ask', 'high', 'stars', 'ask', 'spring', 'box', 'ask'];
/** 길의 한 토막. end는 다음 토막이 시작할 자리. */
export function segment(name, x, loop, stages) {
  const list = PATTERNS[name], from = clear(x, loop, stages);
  // 터널 앞에서 끊기면 토막 전체를 터널 뒤로 옮긴다.
  const last = from + list.at(-1)[1], start = clear(last, loop, []) === last ? from : clear(clear(last, loop, []), loop, stages);
  return { things: list.map(([kind, dx, high]) => ({ kind, x: start + dx, high })), end: start + list.at(-1)[1] + 430 };
}
export const SPACE = 420; // 물방울 사이. 한 번 뛰어서 둘을 건드리지 않는다.
export function bubbles(items, x, loop, stages) {
  const things = items.map(i => { x = clear(x, loop, stages, 150); const t = { kind: 'ask', x, high: 262, item: i }; x += SPACE; return t; });
  return { things, end: x + 200 };
}
/** 지금 뛰면 고르게 될 물방울 */
export const focus = (things, nose) => things.filter(t => t.kind === 'ask' && Math.abs(t.x - nose + 30) < 190).sort((a, b) => Math.abs(a.x - nose + 30) - Math.abs(b.x - nose + 30))[0];

/** 뛰기. h는 높이, v는 올라가는 빠르기 */
export const GRAVITY = 1500, HOP = 800, SPRING = 1060;
export function fall(h, v, dt) { h += v * dt; v -= GRAVITY * dt; return h <= 0 ? { h: 0, v: 0 } : { h, v }; }

/** 지도에서의 자리(0~1). 놀이터는 고르게 놓고, 탈것은 그 사이를 움직인다. */
export function onMap(x, stages, loop) {
  const n = stages.length, at = mod(x, loop), next = stages.findIndex(s => s > at), i = next < 0 ? n - 1 : mod(next - 1, n);
  const a = stages[i], b = stages[(i + 1) % n], u = mod(at - a, loop) / (mod(b - a, loop) || loop);
  return mod(i + .5 + u, n) / n;
}
