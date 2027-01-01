import { settings } from './store.js';
import { say, pop } from './sound.js';
import { ITEMS } from './words.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const box = document.getElementById('word');

/** 만진 자리에 낱말을 크게 띄우고 읽어 준다. */
export function showWord(word, x = innerWidth / 2, y = innerHeight / 2, sound = true) {
  box.textContent = word;
  const en = settings.english && ITEMS.find(i => i.word === word)?.en;
  if (en) { const s = document.createElement('small'); s.textContent = en; box.append(s); }
  box.classList.remove('on');
  const w = box.offsetWidth, h = box.offsetHeight;
  box.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, x - w / 2))}px`;
  box.style.top = `${Math.max(8, Math.min(innerHeight - h - 8, y - h - 24))}px`;
  box.classList.add('on');
  if (sound) { pop(); say(word); }
}

/** 화면 비율이 태블릿과 비슷하면 꽉 채우고, 아니면 전체가 보이게 한다. */
export const isTall = () => innerHeight > innerWidth;
/** tall은 세로 화면에서 보여 줄 범위. 위아래로 남는 곳은 하늘과 바닥이 채운다. */
export function scene(art, extra = '', tall = '0 0 1280 800') {
  if (isTall()) return `<svg viewBox="${tall}" preserveAspectRatio="xMidYMid meet" overflow="visible">${art}</svg>${extra}`;
  const ratio = innerWidth / innerHeight, fit = ratio > 1.3 && ratio < 1.85 ? 'slice' : 'meet';
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid ${fit}" overflow="visible">${art}</svg>${extra}`;
}

/** 장면을 떠나면 예약한 일이 모두 멈추는 타이머 */
export function timers() {
  const ids = new Set();
  return {
    later(ms, fn) { const id = setTimeout(() => { ids.delete(id); fn(); }, ms); ids.add(id); return id; },
    stop(id) { clearTimeout(id); ids.delete(id); },
    clear() { ids.forEach(clearTimeout); ids.clear(); },
  };
}
/** 누르거나 끌어 놓아도 똑같이 고른 것으로 본다. onPick은 제자리로 돌려놓는 함수를 받는다. */
export function pick(el, onPick) {
  let start = null;
  const inner = el.firstElementChild;
  el.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; try { el.setPointerCapture(e.pointerId); } catch { /* 포인터가 이미 끝남 */ } });
  el.addEventListener('pointermove', e => {
    if (!start) return;
    const k = 1 / el.getScreenCTM().a;
    inner.style.transform = `translate(${(e.clientX - start[0]) * k}px,${(e.clientY - start[1]) * k}px)`;
  });
  const end = chosen => e => { if (!start) return; start = null; const back = () => { inner.style.transform = ''; }; chosen ? onPick(back) : back(); };
  el.addEventListener('pointerup', end(true));
  el.addEventListener('pointercancel', end(false));
}
export const centre = el => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
/** el을 화면 좌표 to까지 날려 보낸다. */
export function fly(el, to, ms = 650) {
  const [x, y] = centre(el), k = 1 / el.getScreenCTM().a, dx = (to[0] - x) * k, dy = (to[1] - y) * k;
  return el.animate([{ transform: 'none' }, { transform: `translate(${dx / 2}px,${Math.min(0, dy) / 2 - 90}px)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px)` }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' }).finished;
}
export const replay = (el, cls) => { el.classList.remove(cls); el.getBoundingClientRect(); el.classList.add(cls); };
