import { grow, sky, ground, rails, train, icon, svg, items, face } from '../art.js';
import { scene, showWord, isTall } from '../ui.js';
import { whistle, chug } from '../sound.js';
import { settings } from '../store.js';
import * as J from '../journey.js';
import { GIFTS, NAMES } from '../words.js';

const PLACE_ICONS = { farm: '소', paint: '빨강', bells: '종', sea: '둘', abc: '책' };

const SPEEDS = [0, 210, 520];
const layer = (list, name) => `<g data-layer="${name}">${list.map(i => `<g>${i.art}</g>`).join('')}</g>`;
const NOSE = 980;
let at = 0; // 다른 장면에 다녀와도 달리던 곳에서 이어진다.

export default function village(root, { go, state }) {
  let speed = state.depart ? 2 : state.speed ?? (matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1), now = SPEEDS[speed] / 2, snowing = state.snowing ?? true, raf, last = performance.now(), beat = 0, puff = 0;
  state.depart = false;
  const found = GIFTS.slice(0, J.p().gifts), world = grow(found.filter(g => g.kind === 'thing' || g.kind === 'place').map(g => g.id)), LOOP = world.loop;
  const places = J.opened('place'), sky2 = J.opened('sky'), tall = isTall();
  if (state.show) { const n = world.near.find(i => i.id === state.show); if (n) at = n.x - (tall ? 860 : 1080); state.show = null; }
  const { loop, ...layers } = world;
  const [top, bottom] = tall ? [-400, 1300] : [-50, 850];
  const flakes = Array.from({ length: tall ? 60 : 46 }, (_, i) => ({ x: (i * 197) % 1700 - 200, y: (i * 131) % (bottom - top) + top, r: 3 + i % 4, v: 50 + (i * 17) % 60 }));
  root.innerHTML = scene(`${sky}<g data-light></g><g>${layer(world.clouds, 'clouds')}${layer(world.far, 'far')}${ground}<g data-spring>${ground.replace('#f7fbfd', '#a5d284').replace('#dbeaf0', '#8cc46a')}</g>${layer(world.near, 'near')}${rails}<g data-smoke></g><g data-train transform="translate(${NOSE} 600)">${train(state.cargo, J.p().colors)}</g>${layer(world.front, 'front')}</g><g data-night></g><g data-snow pointer-events="none" fill="#fff" stroke="#a9cfdd">${flakes.map(f => `<circle r="${f.r}"/>`).join('')}</g>`,
    `<div class="dock${places.length > 1 ? ' many' : ''}"><div><button class="toy main" data-do="go"></button><button class="toy" data-do="whistle">${svg(icon.whistle)}빵빵</button><button class="toy" data-do="snow"></button></div>
     <div><button class="toy" data-do="load">${svg(items['사과'], '-60 -60 120 114')}역</button><button class="toy" data-do="bear">${svg(face, '-110 -330 220 215')}곰</button>${places.map(p => `<button class="toy" data-do="${p}">${svg(items[PLACE_ICONS[p]], '-58 -58 116 112')}${NAMES[p]}</button>`).join('')}<button class="toy" data-do="cinema">${svg(icon.film)}영화</button></div></div>`, '250 -100 790 1000');
  const $ = s => root.querySelector(s), groups = Object.fromEntries(Object.keys(layers).map(k => [k, [...$(`[data-layer=${k}]`).children]]));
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
  const spring = sky2.includes('spring');
  function showSnow() {
    const b = $('[data-do=snow]');
    $('[data-snow]').style.display = snowing ? '' : 'none'; $('[data-spring]').style.display = spring && !snowing ? '' : 'none';
    b.setAttribute('aria-pressed', snowing); b.innerHTML = svg(spring && !snowing ? icon.sun : icon.snow) + (spring && !snowing ? '봄' : '눈');
  }
  /** 밤이 열린 뒤에는 해와 달을 눌러 낮과 밤을 바꾼다. */
  function showSky() {
    if (!sky2.includes('night')) return;
    const night = J.p().night, put = art => `<g transform="translate(${tall ? 420 : 330} 110)" data-do="sky" data-tap="sky"><circle r="90" fill="transparent"/>${art}</g>`;
    $('[data-light]').innerHTML = '';
    $('[data-night]').innerHTML = night ? `<g pointer-events="none"><path d="M-900-900h3080v2900H-900z" fill="#101c44" opacity=".55"/><g fill="#ffe9a0">${Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 223) % 1700 - 200}" cy="${(i * 89) % 420 - (tall ? 260 : 20)}" r="${3 + i % 4}"/>`).join('')}</g></g>${put(`<g transform="scale(1.3)">${items.달}</g>`)}` : put('<circle r="50" fill="#f2c14b" stroke="#23303a" stroke-width="5"/>');
  }

  root.onclick = e => {
    const b = e.target.closest('[data-do]'), thing = e.target.closest('[data-tap]'), p = [e.clientX, e.clientY];
    if (b) {
      const what = b.dataset.do;
      if (what === 'go') { const next = speed ? 0 : 1; setSpeed(next); showWord(next ? '가' : '멈춰', ...p); }
      else if (what === 'whistle') { whistle(); showWord('빵빵', ...p, false); }
      else if (what === 'snow') { snowing = state.snowing = !snowing; showSnow(); showWord(spring && !snowing ? '봄' : '눈', ...p); J.touch(spring && !snowing ? '봄' : '눈'); }
      else if (what === 'sky') { const night = !J.p().night; J.change({ night }); showSky(); showWord(night ? '달' : '해', ...p); J.touch(night ? '달' : '해'); }
      else go(what);
    } else if (thing) {
      showWord(thing.dataset.word, ...p); J.touch(thing.dataset.word);
      if (thing.dataset.tap === 'train') { setSpeed(speed === 2 ? 1 : speed + 1); whistle(); }
      else if (thing.dataset.tap !== 'thing') go(thing.dataset.tap, 500);
    }
  };
  setSpeed(speed); showSnow(); showSky(); paint();
  raf = requestAnimationFrame(tick);
  const call = setTimeout(() => settings.asks && $('[data-do=load]').classList.add('call'), 25000); // 한참 논 뒤에만 살짝 부른다
  return () => { cancelAnimationFrame(raf); clearTimeout(call); root.onclick = null; };
}
