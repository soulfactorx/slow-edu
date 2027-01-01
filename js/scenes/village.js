import { ground, icon, svg, items, face } from '../art.js';
import { worldOf, rise } from '../worlds.js';
import { vehicle, track, cover, ride, rideIcon } from '../vehicles.js';
import { scene, showWord, isTall } from '../ui.js';
import { horn, chug, pop, say } from '../sound.js';
import { settings, save } from '../store.js';
import * as J from '../journey.js';
import { GIFTS, NAMES, RIDES, nextRide } from '../words.js';

const PLACE_ICONS = { farm: '소', paint: '빨강', bells: '종', sea: '둘', abc: '책' };

const SPEEDS = [0, 210, 520];
const layer = (list, name) => `<g data-layer="${name}">${list.map(i => `<g>${i.art}</g>`).join('')}</g>`;
const NOSE = 980;
const STAY = 70000; // 이만큼 탄 뒤 만나는 첫 터널에서 다음 탈것으로 바뀐다.
const DROPS = { 눈: ['#fff', '#a9cfdd', 1, 1, 1], 비: ['#9fd3ee', '#58b3dc', .5, 3.4, 8], 꽃: ['#f8b4c8', '#e78aa8', 1.5, .9, 1], 별: ['#ffe9a0', '#f2c14b', 1, 1, .6] };
let at = 0, since = Date.now(); // 다른 장면에 다녀와도 달리던 곳에서 이어진다.

export default function village(root, { go, state }) {
  let speed = state.depart ? 2 : state.speed ?? (matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1), now = SPEEDS[speed] / 2, kind = ride(), its = RIDES[kind], snowing = state.snowing ?? ['눈', '별'].includes(its.weather), raf, last = performance.now(), beat = 0, puff = 0;
  state.depart = false;
  const found = GIFTS.slice(0, J.p().gifts), opened = k => found.filter(g => k.includes(g.kind)).map(g => g.id), here = worldOf(kind, opened(['thing', 'place']), opened(['place'])), world = here.layers, LOOP = here.loop;
  const places = J.opened('place'), sky2 = J.opened('sky'), tall = isTall();
  if (state.show) { const n = world.near.find(i => i.id === state.show); if (n) at = n.x - (tall ? 860 : 1080); state.show = null; }
  const [top, bottom] = tall ? [-400, 1300] : [-50, 850];
  const drop = DROPS[its.weather];
  const flakes = Array.from({ length: tall ? 60 : 46 }, (_, i) => ({ x: (i * 197) % 1700 - 200, y: (i * 131) % (bottom - top) + top, r: 3 + i % 4, v: 50 + (i * 17) % 60 }));
  root.innerHTML = scene(`${here.sky}<g data-light></g><g>${layer(world.clouds, 'clouds')}${layer(world.far, 'far')}${here.ground}<g data-spring>${ground.replace('#f7fbfd', '#a5d284').replace('#dbeaf0', '#8cc46a')}</g>${layer(world.near, 'near')}${kind === 'coaster' ? '<g data-hills></g>' : track(kind)}<g data-smoke></g><g data-train transform="translate(${NOSE} 600)">${vehicle(kind, state.cargo, J.p().colors)}</g>${cover(kind)}${layer(world.front, 'front')}</g><g data-night></g><g data-snow pointer-events="none" fill="${drop[0]}" stroke="${drop[1]}">${flakes.map(f => `<ellipse rx="${f.r * drop[2]}" ry="${f.r * drop[3]}"/>`).join('')}</g>`,
    `<div class="dock${places.length > 1 ? ' many' : ''}"><div><button class="toy main" data-do="go"></button><button class="toy" data-do="whistle">${svg(icon.whistle)}${its.cry}</button><button class="toy" data-do="snow"></button><button class="toy" data-do="rides" aria-expanded="false">${rideIcon(kind)}타</button></div>
     <div><button class="toy" data-do="load">${svg(items['사과'], '-60 -60 120 114')}역</button><button class="toy" data-do="bear">${svg(face, '-110 -330 220 215')}곰</button>${places.map(p => `<button class="toy" data-do="${p}">${svg(items[PLACE_ICONS[p]], '-58 -58 116 112')}${NAMES[p]}</button>`).join('')}<button class="toy" data-do="cinema">${svg(icon.film)}영화</button></div></div><div class="rides" hidden>${Object.entries(RIDES).map(([k, r]) => `<button class="toy" data-ride="${k}" aria-pressed="${k === kind}">${rideIcon(k)}${r.word}</button>`).join('')}</div>`, '250 -100 790 1000');
  const $ = s => root.querySelector(s), groups = Object.fromEntries(Object.keys(world).map(k => [k, [...$(`[data-layer=${k}]`).children]]));
  const wheels = [...root.querySelectorAll('.wheel')], drops = [...$('[data-snow]').children], engine = $('[data-train]'), smoke = $('[data-smoke]'), ties = $('.ties'), waves = root.querySelectorAll('[data-wave]'), cars = [...root.querySelectorAll('[data-train] [data-car]')].map(el => ({ el, x: +el.dataset.car }));
  const goButton = $('[data-do=go]');

  const place = (name, rate, loop) => groups[name].forEach((g, i) => {
    const { x, w } = world[name][i];
    const px = (((x - at * rate) % loop) + loop + w) % loop - w;
    g.style.display = px > 1700 ? 'none' : '';
    g.setAttribute('transform', `translate(${px.toFixed(1)} 0)`);
  });
  const high = x => kind === 'coaster' ? rise(at + x, LOOP) : 0;
  /** 롤러코스터는 길이 오르내리고, 칸마다 길을 따라 기운다. */
  function ramp() {
    let d = '', legs = '';
    for (let x = -420; x <= 1700; x += 30) d += `${d ? 'L' : 'M'}${x} ${(618 - high(x)).toFixed(1)}`;
    for (let x = -420 - at % 120; x <= 1700; x += 120) legs += `M${x.toFixed(1)} 660V${(622 - high(x)).toFixed(1)}`;
    $('[data-hills]').innerHTML = `<path d="${legs}" stroke="#f7fbfd" stroke-width="10"/><path d="${d}" fill="none" stroke="#23303a" stroke-width="17"/><path d="${d}" fill="none" stroke="#f2c14b" stroke-width="9"/>`;
    cars.forEach(({ el, x }) => {
      const y = high(NOSE + x), a = Math.atan2(high(NOSE + x - 20) - high(NOSE + x + 20), 40) * 180 / Math.PI;
      el.setAttribute('transform', `translate(0 ${-y.toFixed(1)}) rotate(${a.toFixed(1)} ${x} 0)`);
    });
  }
  function change(next, place) { at = place; since = Date.now(); settings.ride = next; save(); delete state.snowing; go('village'); }
  function paint() {
    place('clouds', .08, 2100); place('far', .2, 2300); place('near', 1, LOOP); place('front', 1, LOOP);
    wheels.forEach(w => { w.style.transform = `rotate(${at * 2.2 % 360}deg)`; });
    ties?.setAttribute('stroke-dashoffset', at % 48);
    waves.forEach(w => w.setAttribute('transform', `translate(${-(at % 100)} 0)`));
    if (cars.length) ramp();
  }
  const tunnelAt = () => (((1300 - at) % LOOP) + LOOP) % LOOP;
  function setSpeed(n) {
    speed = state.speed = n;
    goButton.innerHTML = svg(speed ? icon.stop : icon.go) + (speed ? '멈춰' : '가');
  }
  function tick(t) {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    now += (SPEEDS[speed] - now) * Math.min(1, dt * 1.8);
    if (now < 1 && !speed) now = 0;
    const before = tunnelAt(), slope = (high(NOSE - 300) - high(NOSE - 340)) / 40;
    at = (at + now * dt * (1 - slope * .6)) % (LOOP * 2100 * 2300);
    // 터널 안에 완전히 숨은 순간에 다음 탈것으로 바꾼다.
    if (settings.rides && before > 120 && tunnelAt() <= 120 && before < 400 && Date.now() - since > STAY) { change(nextRide(kind), 1180); return; }
    beat += now * dt; puff += now * dt;
    if (beat > 95) { beat = 0; if (kind === 'train') chug(); }
    if (puff > 130 && (kind === 'train' || kind === 'boat') && smoke.childElementCount < 8) {
      puff = 0;
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', NOSE - (kind === 'boat' ? 150 : 60)); c.setAttribute('cy', kind === 'boat' ? 380 : 440); c.setAttribute('r', 20); c.setAttribute('fill', '#fff'); c.setAttribute('class', 'smoke');
      c.addEventListener('animationend', () => c.remove());
      smoke.append(c);
    }
    engine.setAttribute('transform', `translate(${NOSE} ${600 + (kind === 'boat' ? Math.sin(t / 600) * 7 : kind === 'rocket' ? Math.sin(t / 700) * 14 + 10 : now ? Math.sin(at / 22) * 1.6 : 0)})`);
    flakes.forEach((f, i) => {
      f.y += f.v * drop[4] * dt; f.x -= now * dt * .35;
      if (f.y > bottom) f.y = top;
      if (f.x < -220) f.x += 1720;
      drops[i].setAttribute('cx', f.x); drops[i].setAttribute('cy', f.y);
    });
    paint();
    raf = requestAnimationFrame(tick);
  }
  const spring = kind === 'train' && sky2.includes('spring');
  function showSnow() {
    const b = $('[data-do=snow]');
    $('[data-snow]').style.display = snowing ? '' : 'none'; $('[data-spring]').style.display = spring && !snowing ? '' : 'none';
    b.setAttribute('aria-pressed', snowing); b.innerHTML = svg(spring && !snowing ? icon.sun : icon[its.weather]) + (spring && !snowing ? '봄' : its.weather);
  }
  /** 밤이 열린 뒤에는 해와 달을 눌러 낮과 밤을 바꾼다. */
  function showSky() {
    if (here.space || !sky2.includes('night')) return;
    const night = J.p().night, put = art => `<g transform="translate(${tall ? 420 : 330} 110)" data-do="sky" data-tap="sky"><circle r="90" fill="transparent"/>${art}</g>`;
    $('[data-light]').innerHTML = '';
    $('[data-night]').innerHTML = night ? `<g pointer-events="none"><path d="M-900-900h3080v2900H-900z" fill="#101c44" opacity=".55"/><g fill="#ffe9a0">${Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 223) % 1700 - 200}" cy="${(i * 89) % 420 - (tall ? 260 : 20)}" r="${3 + i % 4}"/>`).join('')}</g></g>${put(`<g transform="scale(1.3)">${items.달}</g>`)}` : put('<circle r="50" fill="#f2c14b" stroke="#23303a" stroke-width="5"/>');
  }

  root.onclick = e => {
    const b = e.target.closest('[data-do]'), thing = e.target.closest('[data-tap]'), p = [e.clientX, e.clientY];
    const pickRide = e.target.closest('[data-ride]');
    if (pickRide) { const k = pickRide.dataset.ride; showWord(RIDES[k].word, ...p); J.touch(RIDES[k].word); horn(k); change(k, 0); return; }
    if (b) {
      const what = b.dataset.do;
      if (what === 'go') { const next = speed ? 0 : 1; setSpeed(next); showWord(next ? '가' : '멈춰', ...p); }
      else if (what === 'whistle') { horn(kind); showWord(its.cry, ...p, false); }
      else if (what === 'snow') { snowing = state.snowing = !snowing; showSnow(); const w = spring && !snowing ? '봄' : its.weather; showWord(w, ...p); J.touch(w); }
      else if (what === 'rides') { const box = $('.rides'); box.hidden = !box.hidden; b.setAttribute('aria-expanded', !box.hidden); pop(); if (!box.hidden) say('타'); }
      else if (what === 'sky') { const night = !J.p().night; J.change({ night }); showSky(); showWord(night ? '달' : '해', ...p); J.touch(night ? '달' : '해'); }
      else go(what);
    } else if (thing) {
      showWord(thing.dataset.word, ...p); J.touch(thing.dataset.word);
      if (thing.dataset.tap === 'ride') { setSpeed(speed === 2 ? 1 : speed + 1); horn(kind); }
      else if (thing.dataset.tap !== 'thing') go(thing.dataset.tap, 500);
    }
  };
  setSpeed(speed); showSnow(); showSky(); paint();
  raf = requestAnimationFrame(tick);
  const call = setTimeout(() => settings.asks && $('[data-do=load]').classList.add('call'), 25000); // 한참 논 뒤에만 살짝 부른다
  return () => { cancelAnimationFrame(raf); clearTimeout(call); root.onclick = null; };
}
