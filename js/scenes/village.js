import { world, LOOP, sky, ground, rails, train, icon, svg, items, face } from '../art.js';
import { scene, showWord, isTall } from '../ui.js';
import { whistle, chug } from '../sound.js';
import { settings } from '../store.js';

const SPEEDS = [0, 210, 520];
const layer = (list, name) => `<g data-layer="${name}">${list.map(i => `<g>${i.art}</g>`).join('')}</g>`;
const NOSE = 980;
let at = 0; // 다른 장면에 다녀와도 달리던 곳에서 이어진다.

export default function village(root, { go, state }) {
  let speed = state.depart ? 2 : state.speed ?? (matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1), now = SPEEDS[speed] / 2, snowing = state.snowing ?? true, raf, last = performance.now(), beat = 0, puff = 0;
  state.depart = false;
  const [top, bottom] = isTall() ? [-400, 1300] : [-50, 850];
  const flakes = Array.from({ length: isTall() ? 60 : 46 }, (_, i) => ({ x: (i * 197) % 1700 - 200, y: (i * 131) % (bottom - top) + top, r: 3 + i % 4, v: 50 + (i * 17) % 60 }));
  root.innerHTML = scene(`${sky}<g>${layer(world.clouds, 'clouds')}${layer(world.far, 'far')}${ground}${layer(world.near, 'near')}${rails}<g data-smoke></g><g data-train transform="translate(${NOSE} 600)">${train(state.cargo)}</g>${layer(world.front, 'front')}</g><g data-snow pointer-events="none" fill="#fff" stroke="#a9cfdd">${flakes.map(f => `<circle r="${f.r}"/>`).join('')}</g>`,
    `<div class="dock"><div><button class="toy main" data-do="go"></button><button class="toy" data-do="whistle">${svg(icon.whistle)}빵빵</button><button class="toy" data-do="snow">${svg(icon.snow)}눈</button></div>
     <div><button class="toy" data-do="load">${svg(items['사과'], '-60 -60 120 114')}역</button><button class="toy" data-do="bear">${svg(face, '-110 -330 220 215')}곰</button><button class="toy" data-do="cinema">${svg(icon.film)}영화</button></div></div>`, '250 -100 790 1000');
  const $ = s => root.querySelector(s), groups = Object.fromEntries(Object.keys(world).map(k => [k, [...$(`[data-layer=${k}]`).children]]));
  const wheels = [...root.querySelectorAll('.wheel')], drops = [...$('[data-snow]').children], engine = $('[data-train]'), smoke = $('[data-smoke]'), ties = $('.ties');
  const goButton = $('[data-do=go]');

  const place = (name, rate, loop) => groups[name].forEach((g, i) => {
    const { x, w } = world[name][i];
    const px = (((x - at * rate) % loop) + loop + w) % loop - w;
    g.style.display = px > 1700 ? 'none' : '';
    g.setAttribute('transform', `translate(${px.toFixed(1)} 0)`);
  });
  function paint() {
    place('clouds', .08, 2100); place('far', .2, 2300); place('near', 1, LOOP); place('front', 1, LOOP);
    wheels.forEach(w => { w.style.transform = `rotate(${at * 2.2 % 360}deg)`; });
    ties.setAttribute('stroke-dashoffset', at % 48);
  }
  function setSpeed(n) {
    speed = state.speed = n;
    goButton.innerHTML = svg(speed ? icon.stop : icon.go) + (speed ? '멈춰' : '가');
  }
  function tick(t) {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    now += (SPEEDS[speed] - now) * Math.min(1, dt * 1.8);
    if (now < 1 && !speed) now = 0;
    at = (at + now * dt) % (LOOP * 2100 * 2300);
    beat += now * dt; puff += now * dt;
    if (beat > 95) { beat = 0; chug(); }
    if (puff > 130 && smoke.childElementCount < 8) {
      puff = 0;
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', NOSE - 60); c.setAttribute('cy', 440); c.setAttribute('r', 20); c.setAttribute('fill', '#fff'); c.setAttribute('class', 'smoke');
      c.addEventListener('animationend', () => c.remove());
      smoke.append(c);
    }
    engine.setAttribute('transform', `translate(${NOSE} ${600 + (now ? Math.sin(at / 22) * 1.6 : 0)})`);
    flakes.forEach((f, i) => {
      f.y += f.v * dt; f.x -= now * dt * .35;
      if (f.y > bottom) f.y = top;
      if (f.x < -220) f.x += 1720;
      drops[i].setAttribute('cx', f.x); drops[i].setAttribute('cy', f.y);
    });
    paint();
    raf = requestAnimationFrame(tick);
  }
  const showSnow = () => { $('[data-snow]').style.display = snowing ? '' : 'none'; $('[data-do=snow]').setAttribute('aria-pressed', snowing); };

  root.onclick = e => {
    const b = e.target.closest('[data-do]'), thing = e.target.closest('[data-tap]'), p = [e.clientX, e.clientY];
    if (b) {
      const what = b.dataset.do;
      if (what === 'go') { const next = speed ? 0 : 1; setSpeed(next); showWord(next ? '가' : '멈춰', ...p); }
      else if (what === 'whistle') { whistle(); showWord('빵빵', ...p, false); }
      else if (what === 'snow') { snowing = state.snowing = !snowing; showSnow(); showWord('눈', ...p); }
      else go(what);
    } else if (thing) {
      showWord(thing.dataset.word, ...p);
      if (thing.dataset.tap === 'train') { setSpeed(speed === 2 ? 1 : speed + 1); whistle(); }
      else if (thing.dataset.tap !== 'thing') go(thing.dataset.tap, 500);
    }
  };
  setSpeed(speed); showSnow(); paint();
  raf = requestAnimationFrame(tick);
  const call = setTimeout(() => settings.asks && $('[data-do=load]').classList.add('call'), 25000); // 한참 논 뒤에만 살짝 부른다
  return () => { cancelAnimationFrame(raf); clearTimeout(call); root.onclick = null; };
}
