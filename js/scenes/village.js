// 첫 화면. 탈것을 직접 몰아 별을 모으고, 부탁받은 것을 싣고, 놀이터 앞에 세워 들어간다.
import { ground, icon, svg, items, face, cargoArt } from '../art.js';
import { worldOf, rise } from '../worlds.js';
import { vehicle, track, cover, ride, rideIcon } from '../vehicles.js';
import { scene, showWord, isTall, replay, esc } from '../ui.js';
import * as sound from '../sound.js';
import { settings, save } from '../store.js';
import * as J from '../journey.js';
import * as D from '../drive.js';
import { answer } from '../ask.js';
import { GIFTS, NAMES, NUMBERS, RIDES, nextRide } from '../words.js';

const { NOSE, STOP, SCALE, mod, gap } = D, { horn, chug, pop, say } = sound;
const INK = '#23303a', INKED = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
const SIGNS = { load: svg(items.사과, '-60 -60 120 114'), bear: svg(face, '-110 -330 220 215'), cinema: svg(icon.film), wash: svg(items.비누, '-58 -58 116 112'), ...Object.fromEntries(Object.entries({ farm: '소', paint: '빨강', bells: '종', sea: '둘', abc: '책' }).map(([k, i]) => [k, svg(items[i], '-58 -58 116 112')])) };
const CRUISE = 430, SLOW = 330, BACK = -300, TURBO = 760, PUSH = .45;
const STAY = 70000; // 이만큼 탄 뒤 만나는 첫 터널에서 다음 탈것으로 바뀐다.
const ENTER = 1.3; // 놀이터 앞에 이만큼(초) 서 있으면 들어간다.
const DROPS = { 눈: ['#fff', '#a9cfdd', 1, 1, 1], 비: ['#9fd3ee', '#58b3dc', .5, 3.4, 8], 꽃: ['#f8b4c8', '#e78aa8', 1.5, .9, 1], 별: ['#ffe9a0', '#f2c14b', 1, 1, .6] };
const STAR = `<g transform="translate(-36 -34) scale(1.5)">${icon.별}</g>`;
const HEART = `<path d="M0 30C-46 0-34-36-12-30q10 2 12 12 2-10 12-12C34-36 46 0 0 30z" fill="#e0402f" ${INKED}/>`;
const TREATS = [['불꽃', c => `<path d="M0-26V26M-26 0H26M-18-18L18 18M18-18L-18 18" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`], ['하트', () => HEART], ['꽃', () => `<g transform="translate(-34 -34) scale(1.4)">${icon.꽃}</g>`], ['별', () => STAR]];
const BOX = `<path d="M-46 0v-88h92V0z" fill="#d98e43" ${INKED}/><path d="M-46-88L46 0M46-88L-46 0" stroke="#8a5a35" stroke-width="10"/><path d="M-46 0v-88h92V0z" fill="none" ${INKED}/>`;
const SPRING = `<path d="M-50 0h100" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M-30-6l60-12-60-12 60-12" fill="none" stroke="#8ea7ad" stroke-width="8" stroke-linejoin="round"/><path d="M-54-60h108v18h-108z" fill="#d93a2b" ${INKED}/><path d="M0-112l26 30h-15v18h-22v-18h-15z" fill="#f2c14b" ${INKED}/>`;
const arrow = (d, w) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}" fill="${w}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`;
const KEYS = { left: ['M34 6v36L8 24z', '뒤'], right: ['M14 6v36l26-18z', '가'], up: ['M6 34h36L24 8z', '위'] };
const KEYBOARD = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ' ': 'up' };
let at = D.START, since = Date.now(), patterns = 0, drove = false; // 다른 장면에 다녀와도 달리던 곳에서 이어진다.

export default function village(root, { go, state }) {
  const kind = ride(), its = RIDES[kind], tall = isTall(), sky2 = J.opened('sky');
  const found = GIFTS.slice(0, J.p().gifts), opened = k => found.filter(g => k.includes(g.kind)).map(g => g.id);
  const here = worldOf(kind, opened(['thing', 'place']), opened(['place']), GIFTS.slice(J.p().gifts).some(g => g.kind === 'place')), world = here.layers, LOOP = here.loop, stages = here.stages, posts = stages.map(s => s.x);
  let snowing = state.snowing ?? ['눈', '별'].includes(its.weather), raf, last = performance.now(), beat = 0, puff = 0, gone = false;
  if (state.show) { const n = world.near.find(i => i.id === state.show); if (n) at = n.x - STOP; state.show = null; }
  at = mod(at - D.START, LOOP) + D.START;
  const nearest = () => stages.find(s => Math.abs(gap(s.x, at + STOP, LOOP)) < 180);
  /** 움직임 */
  let now = 0, h = 0, v = 0, push = 0, turbo = state.depart ? 1.6 : 0, dest = null, aim = null, dwell = 0, leftFrom = nearest(), idle = 0, squash = 0;
  const held = { left: false, right: false, up: false };
  /** 길에 놓인 것과 부탁 */
  let things = [], frontier = at + NOSE + 420, ask = null, wait = 0, said = 0;
  state.depart = false;

  const [top, bottom] = tall ? [-600, 1400] : [-50, 850], drop = DROPS[its.weather];
  const flakes = Array.from({ length: tall ? 60 : 46 }, (_, i) => ({ x: (i * 197) % 1700 - 200, y: (i * 131) % (bottom - top) + top, r: 3 + i % 4, v: 50 + (i * 17) % 60 }));
  const layer = (list, name) => `<g data-layer="${name}">${list.map(i => `<g>${i.art}</g>`).join('')}</g>`;
  root.innerHTML = scene(`${here.sky}<g data-light></g><g>${layer(world.clouds, 'clouds')}${layer(world.far, 'far')}${here.ground}<g data-spring>${ground.replace('#f7fbfd', '#a5d284').replace('#dbeaf0', '#8cc46a')}</g>${layer(world.near, 'near')}${kind === 'coaster' ? '<g data-hills></g>' : track(kind)}<g data-post pointer-events="none"><g class="bob"><path d="M0 62l-44-52h26v-46h36v46h26z" fill="#f2c14b" ${INKED}/></g><circle r="74" fill="none" stroke="#fff" stroke-width="16" opacity=".8" data-ring/><circle r="74" fill="none" stroke="#d93a2b" stroke-width="16" stroke-dasharray="465" stroke-dashoffset="465" transform="rotate(-90)" data-ring data-fill-ring/></g><g data-smoke></g><g data-things></g><g data-train><g data-turbo display="none"><g class="flame"><path d="M-740-120q-130 20-190 64 60 40 190 56z" fill="#f2a52b" ${INKED}/><path d="M-740-90q-70 14-100 34 30 20 100 28z" fill="#fff1b8"/></g></g>${vehicle(kind, state.cargo, J.p().colors)}</g>${cover(kind)}${layer(world.front, 'front')}</g><g data-night></g><g data-snow pointer-events="none" fill="${drop[0]}" stroke="${drop[1]}">${flakes.map(f => `<ellipse rx="${f.r * drop[2]}" ry="${f.r * drop[3]}"/>`).join('')}</g><g data-fx pointer-events="none"></g>`,
    `<div class="hud"><div class="stars" role="img"></div><div class="map">${stages.map((s, i) => `<button data-to="${s.id}" style="left:${(i + .5) / stages.length * 100}%" aria-label="${NAMES[s.id]}">${SIGNS[s.id]}</button>`).join('')}<i>${rideIcon(kind)}</i></div></div><div class="order" hidden></div>
     <div class="pad"><button class="key" data-key="left" aria-label="뒤로">${arrow(KEYS.left[0], '#fff')}</button><button class="key" data-key="right" aria-label="앞으로">${arrow(KEYS.right[0], '#fff')}</button></div>
     <div class="extras"><button class="toy" data-do="whistle">${svg(icon.whistle)}${its.cry}</button><button class="toy" data-do="snow"></button><button class="toy" data-do="rides" aria-expanded="false">${rideIcon(kind)}타</button></div>
     <div class="pad jump"><button class="key" data-key="up" aria-label="위로 뛰기">${arrow(KEYS.up[0], '#fff')}</button></div>
     <div class="rides" hidden>${Object.entries(RIDES).map(([k, r]) => `<button class="toy" data-ride="${k}" aria-pressed="${k === kind}">${rideIcon(k)}${r.word}</button>`).join('')}</div>`, '70 -60 900 1120');
  const $ = s => root.querySelector(s), groups = Object.fromEntries(Object.keys(world).map(k => [k, [...$(`[data-layer=${k}]`).children]]));
  const wheels = [...root.querySelectorAll('.wheel')], drops = [...$('[data-snow]').children], engine = $('[data-train]'), smoke = $('[data-smoke]'), ties = $('.ties'), waves = root.querySelectorAll('[data-wave]'), cars = [...engine.querySelectorAll('[data-car]')].map(el => ({ el, x: +el.dataset.car }));
  const board = $('[data-things]'), fx = $('[data-fx]'), post = $('[data-post]'), ring = $('[data-fill-ring]'), marker = $('.map i'), order = $('.order'), flame = $('[data-turbo]');

  const place = (name, rate, loop) => groups[name].forEach((g, i) => {
    const { x, w } = world[name][i], px = mod(x - at * rate + w, loop) - w;
    g.style.display = px > 1700 ? 'none' : '';
    g.setAttribute('transform', `translate(${px.toFixed(1)} 0)`);
  });
  const high = x => kind === 'coaster' ? rise(at + x, LOOP) : 0;
  /** 롤러코스터는 길이 오르내리고, 칸마다 길을 따라 기운다. */
  function ramp() {
    let d = '', legs = '';
    for (let x = -420; x <= 1700; x += 30) d += `${d ? 'L' : 'M'}${x} ${(612 - high(x)).toFixed(1)}`;
    for (let x = -420 - mod(at, 120); x <= 1700; x += 120) legs += `M${x.toFixed(1)} 660V${(616 - high(x)).toFixed(1)}`;
    $('[data-hills]').innerHTML = `<path d="${legs}" stroke="#f7fbfd" stroke-width="10"/><path d="${d}" fill="none" stroke="#23303a" stroke-width="17"/><path d="${d}" fill="none" stroke="#f2c14b" stroke-width="9"/>`;
    cars.forEach(({ el, x }) => {
      const sx = NOSE + x * SCALE, y = high(sx) / SCALE, a = Math.atan2(high(sx - 14) - high(sx + 14), 28) * 180 / Math.PI;
      el.setAttribute('transform', `translate(0 ${-y.toFixed(1)}) rotate(${a.toFixed(1)} ${x} 0)`);
    });
  }
  function paint() {
    place('clouds', .08, 2100); place('far', .2, 2300); place('near', 1, LOOP); place('front', 1, LOOP);
    wheels.forEach(w => { w.style.transform = `rotate(${at * 3.4 % 360}deg)`; });
    ties?.setAttribute('stroke-dashoffset', mod(at, 48));
    waves.forEach(w => w.setAttribute('transform', `translate(${-mod(at, 100)} 0)`));
    if (cars.length) ramp();
    for (const t of things) { t.el.style.display = t.x - at > 1700 ? 'none' : ''; t.el.setAttribute('transform', `translate(${(t.x - at).toFixed(1)} ${(600 - t.high - high(t.x - at)).toFixed(1)})`); }
    marker.style.left = `${(D.onMap(at + STOP, posts, LOOP) * 100).toFixed(2)}%`;
  }

  // ── 길에 놓인 것 ──
  const art = t => t.kind === 'star' ? `<g class="spin">${STAR}</g>` : t.kind === 'box' ? BOX : t.kind === 'spring' ? `<g class="boing">${SPRING}</g>`
    : `<g class="shake"><circle class="halo" r="92" fill="#ffe08a" opacity="0"/><circle r="68" fill="#dff4fb" fill-opacity=".92" ${INKED}/><path d="M-46-22q8-22 28-28" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><g transform="translate(0 ${ask.label ? -12 : 0}) scale(${ask.label ? .85 : 1.15})">${items[t.item.word]}</g>${ask.label ? `<text y="54" font-size="32" stroke="#fff" stroke-width="8" paint-order="stroke">${t.item.word}</text>` : ''}</g>`;
  function put(list) {
    for (const t of list) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      if (t.item) { el.dataset.item = t.item.word; el.dataset.tap = 'bubble'; el.setAttribute('role', 'button'); el.setAttribute('aria-label', t.item.word); }
      el.innerHTML = art(t); t.el = el; board.append(el); things.push(t);
    }
  }
  const take = t => { t.el.remove(); things = things.filter(x => x !== t); };
  function spawn() {
    if (ask || frontier > at + 1500) return;
    let name = D.ORDER[patterns++ % D.ORDER.length];
    if (name === 'ask' && !settings.asks) name = 'stars';
    if (name === 'ask') { ask = { ...J.ask('drive', { previous: state.asked }), pass: 0, on: false }; row(frontier); }
    else { const s = D.segment(name, frontier, LOOP, posts); put(s.things); frontier = s.end; }
  }
  function row(x) { const s = D.bubbles(ask.choices.filter(c => !ask.targets.includes(c) || ask.left.includes(c)), x, LOOP, posts); put(s.things); frontier = s.end; }
  function clearRow() { things.filter(t => t.kind === 'ask').forEach(take); ask = null; order.hidden = true; }
  const request = () => { say(`${ask.left.map(i => i.word).join(', ')} 줘`); wait = 0; replay(order, 'in'); };
  function showOrder() {
    order.hidden = false;
    order.innerHTML = `${svg(face, '-110 -330 220 215')}${ask.left.map(i => `<span>${ask.picture ? svg(items[i.word], '-56 -60 112 116') : ''}<b>${esc(i.word)}</b></span>`).join('')}`;
  }
  const glow = () => things.forEach(t => { if (t.item && ask.left.includes(t.item)) { const g = t.el.querySelector('.halo'); g.setAttribute('opacity', 1); g.classList.add('glow'); } });
  /** 부탁을 알리고, 지나쳐 버리면 앞에 다시 놓는다. 두 번 지나치면 맞는 것이 빛난다. */
  function mind(dt) {
    if (!ask) return;
    const nose = at + NOSE, rows = things.filter(t => t.item), first = rows[0], far = Math.min(...rows.map(t => t.x));
    if (far - nose > 4000) { if (ask.on) J.abandon(ask); clearRow(); frontier = nose + 700; return; } // 거꾸로 멀리 갔다.
    if (!ask.on && first && first.x - nose < 900) { ask.on = true; showOrder(); request(); }
    if (ask.on && (wait += dt) > 9) request();
    if (rows.length && rows.every(t => t.x < nose - 260)) {
      ask.pass++;
      if (ask.pass > 3) { J.abandon(ask); clearRow(); frontier = Math.max(frontier, nose + 800); return; }
      rows.forEach(take); row(nose + 620); request();
      if (ask.pass > 1) { ask.misses = Math.max(ask.misses, 1); glow(); }
    }
  }
  function choose(t) {
    if (!ask || !things.includes(t)) return;
    const result = answer(ask, t.item.word);
    if (result === 'again' || result === 'show') {
      J.wrong(ask, t.item); sound.thud(); replay(t.el.querySelector('.shake'), 'no'); v = Math.min(v, 0);
      ask.picture = true; showOrder(); setTimeout(() => !gone && ask && request(), 450);
      if (result === 'show') glow();
      return;
    }
    const [x, y] = [t.x - at, 600 - t.high - high(t.x - at)], full = (state.cargo || []).length >= 3;
    const cargo = state.cargo = full ? [t.item.word] : [...(state.cargo || []), t.item.word];
    for (let i = 0; i < 3; i++) engine.querySelector(`[data-wagon="${i}"]`).innerHTML = cargo[i] ? cargoArt(cargo[i], i) : '';
    take(t); burst(x, y, 10, TREATS[3][1]); sound.pling(6); replayHop();
    showWord(t.item.word, innerWidth / 2, innerHeight * .42); wait = 0;
    if (result === 'more') { showOrder(); return; }
    ask.over = true; state.asked = t.item.word; J.finish(ask); clearRow(); frontier = Math.max(at + NOSE + 700, Math.min(frontier, at + 1500));
    if (cargo.length === 3) setTimeout(() => !gone && treat(), 900); else sound.hooray();
  }
  const replayHop = () => { squash = 1; };

  // ── 보상 ──
  function burst(x, y, n, draw) {
    for (let i = 0; i < n && fx.childElementCount < 80; i++) {
      const a = i / n * 2 * Math.PI, r = 110 + (i * 67) % 150, g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${x} ${y})`);
      g.innerHTML = `<g class="spark" style="--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r).toFixed(0)}px"><g transform="scale(.6)">${draw(['#d93a2b', '#f2c14b', '#58b3dc', '#f08fb0'][i % 4])}</g></g>`;
      g.addEventListener('animationend', () => g.remove()); fx.append(g);
    }
  }
  /** 별 다섯 개나 짐 세 개를 채우면. 무엇이 터질지는 매번 다르다. */
  function treat() {
    const [word, draw] = TREATS[Math.floor(Math.random() * TREATS.length)];
    sound.hooray(); J.touch(word);
    if (!ask?.on) showWord(word, innerWidth / 2, innerHeight * .4); // 부탁을 가리거나 끊지 않는다.
    [[420, 260], [760, 200], [590, 360]].forEach(([x, y], i) => setTimeout(() => !gone && burst(x, y, 14, draw), i * 260));
    if (!ask && !dest) { turbo = 2.2; horn(kind); }
  }
  const showStars = () => { const n = J.p().stars || 0, el = $('.stars'); el.setAttribute('aria-label', `별 ${n}개`); el.innerHTML = Array.from({ length: D.STARS }, (_, i) => `<span class="${i < n ? 'on' : ''}">${svg(icon.별)}</span>`).join(''); };
  function star(x, y) {
    const n = (J.p().stars || 0) + 1, full = n >= D.STARS;
    J.change({ stars: full ? 0 : n }); sound.pling(n);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(${x} ${y - 60})`); g.innerHTML = `<text class="count" font-size="96" stroke="#fff" stroke-width="16" paint-order="stroke">${n}</text>`;
    g.addEventListener('animationend', () => g.remove()); fx.append(g);
    if (!ask?.on) say(NUMBERS[n - 1].word); // 별을 모으며 수를 센다.
    showStars();
    if (full) { $('.stars').classList.add('full'); J.earn(.5); setTimeout(() => { if (!gone) { $('.stars').classList.remove('full'); treat(); } }, 650); }
  }
  /** 탈것에 닿은 것 */
  function touch() {
    const nose = at + NOSE;
    for (const t of [...things]) {
      const dx = t.x - nose;
      if (t.kind === 'star') { if (dx < 30 && dx > -130 && t.high > h - 40 && t.high < h + 150) { take(t); star(t.x - at, 600 - t.high - high(t.x - at)); } }
      else if (t.kind === 'box') { if (dx < 40 && dx > -120 && h < 70 && now > 20) { take(t); sound.crash(); burst(t.x - at, 550, 8, () => `<path d="M-26-10h52v20h-52z" fill="#d98e43" ${INKED}/>`); now *= .6; star(t.x - at, 520); } }
      else if (t.kind === 'spring' && dx < 10 && dx > -110 && h === 0 && now > 20) { v = D.SPRING; h = 1; sound.boing(); replay(t.el.firstElementChild, 'sprung'); word('위'); }
    }
    if (aim && h > 100) { const t = aim; aim = null; choose(t); }
    for (const t of things) if (t.x < at - 1600) take(t);
  }

  // ── 운전 ──
  /** 움직임의 말은 가끔만 들려준다. 부탁을 듣는 중에는 조용하다. */
  function word(w) { if (ask?.on || Date.now() - said < 5000) return; said = Date.now(); say(w); }
  function jump() {
    if (h > 0) return;
    aim = settings.asks ? D.focus(things, at + NOSE) || null : null;
    v = D.HOP; h = 1; sound.hop(); word('위');
  }
  function press(k) {
    held[k] = true; idle = 0; dest = null; drove = true; $('[data-key=right]').classList.remove('call');
    if (k === 'up') jump();
    else { push = k === 'right' ? PUSH : -PUSH; if (k === 'left') turbo = 0; if (Math.abs(now) < 30) { pop(); word(KEYS[k][1]); } }
    $(`[data-key=${k}]`).classList.add('on');
  }
  function release(k) { held[k] = false; $(`[data-key=${k}]`)?.classList.remove('on'); }
  function enter(s) { if (gone) return; gone = true; horn(kind); showWord(NAMES[s.id], innerWidth / 2, innerHeight * .4); go(s.id, 650); }
  /** 지도나 놀이터를 누르면 저절로 찾아간다. */
  function drive(id, p) { const s = stages.find(s => s.id === id); if (!s || gone) return; showWord(NAMES[id], ...p); J.touch(NAMES[id]); leftFrom = null; dest = s; turbo = 0; idle = 0; }
  function change(next, to) { gone = true; at = to; since = Date.now(); settings.ride = next; save(); delete state.snowing; if (ask?.on) J.abandon(ask); ask = null; go('village'); }
  const tunnelAt = () => mod(1300 - at, LOOP);
  function move(dt) {
    let want = 0, pull = 1.7;
    // 톡톡 누르는 것만으로는 놀이터를 지나치지 않는다. 지나가려면 누르고 있으면 된다.
    const by = nearest();
    if (by && by !== leftFrom && !held.right && push > 0) push = 0;
    if (push) push = push > 0 ? Math.max(0, push - dt) : Math.min(0, push + dt);
    turbo = Math.max(0, turbo - dt);
    if (gone) pull = 6;
    else if (dest) {
      const d = gap(dest.x, at + STOP, LOOP);
      if (Math.abs(d) < 10) { enter(dest); return; }
      want = Math.sign(d) * Math.max(50, Math.min(900, Math.abs(d) * 1.8)); pull = 4;
    } else if (turbo) { want = TURBO; pull = 4; }
    else if (held.right || push > 0) { want = ask?.on ? SLOW : CRUISE; pull = 3; }
    else if (held.left || push < 0) { want = BACK; pull = 4; }
    else {
      // 손을 떼면 미끄러지다 선다. 놀이터가 가까우면 그 앞에 맞춰 세워 준다.
      const s = stages.find(s => { const d = gap(s.x, at + STOP, LOOP); return s !== leftFrom && d > 20 && d < 460; });
      if (s && now > 40) { want = Math.max(60, Math.min(now, gap(s.x, at + STOP, LOOP) * 1.5)); pull = 6; }
    }
    now += (want - now) * Math.min(1, dt * pull);
    if (!want && Math.abs(now) < 8) now = 0;
    const slope = (high(NOSE - 180) - high(NOSE - 210)) / 30;
    at += now * dt * (1 - slope * .5);
    if (h > 0) { const was = v; ({ h, v } = D.fall(h, v, dt)); if (!h) { squash = was < -500 ? 1 : .5; aim = null; } }
    else if (held.up) jump();
    squash = Math.max(0, squash - dt * 4);
  }
  /** 놀이터 앞에 서 있으면 동그라미가 차고 안으로 들어간다. 막 나온 놀이터는 한 번 벗어나야 한다. */
  function arrive(dt) {
    const s = nearest();
    if (s !== leftFrom) leftFrom = null;
    const still = s && !leftFrom && !gone && Math.abs(now) < 70 && !held.left && !held.right && h === 0;
    dwell = still ? dwell + dt : 0;
    const near = s && s !== leftFrom ? s : stages.find(s => { const d = gap(s.x, at + STOP, LOOP); return s !== leftFrom && d > 0 && d < 1000; });
    post.style.display = near ? '' : 'none';
    if (near) post.setAttribute('transform', `translate(${(gap(near.x, at + STOP, LOOP) + STOP).toFixed(1)} ${here.space ? 90 : near.id === 'wash' ? 190 : 215}) scale(.8)`);
    root.querySelectorAll('[data-ring]').forEach(r => { r.style.display = dwell ? '' : 'none'; });
    ring.setAttribute('stroke-dashoffset', 465 * (1 - Math.min(1, dwell / ENTER)));
    if (dwell > ENTER) enter(s);
  }
  function tick(t) {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    const before = tunnelAt(); move(dt);
    // 터널 안에 완전히 숨은 순간에 다음 탈것으로 바꾼다.
    if (settings.rides && !dest && !gone && before > 60 && before < 400 && tunnelAt() <= 60 && Date.now() - since > STAY) { change(nextRide(kind), 1240); return; }
    if (!gone) { touch(); mind(dt); spawn(); }
    arrive(dt);
    const lit = D.focus(things, at + NOSE); things.forEach(x => x.item && x.el.classList.toggle('focus', x === lit));
    $('[data-key=up]').classList.toggle('call', !!lit && h === 0);
    idle = now || h ? 0 : idle + dt;
    if (idle > (drove ? 9 : .6)) $('[data-key=right]').classList.add('call');
    flame.setAttribute('display', turbo ? 'inline' : 'none');
    beat += Math.abs(now) * dt; puff += Math.abs(now) * dt;
    if (beat > 95) { beat = 0; if (kind === 'train') chug(); }
    if (puff > 130 && (kind === 'train' || kind === 'boat') && smoke.childElementCount < 8) {
      puff = 0;
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', NOSE - (kind === 'boat' ? 150 : 60) * SCALE); c.setAttribute('cy', 600 - (kind === 'boat' ? 220 : 160) * SCALE - h); c.setAttribute('r', 13); c.setAttribute('fill', '#fff'); c.setAttribute('class', 'smoke');
      c.addEventListener('animationend', () => c.remove());
      smoke.append(c);
    }
    const sway = kind === 'boat' ? Math.sin(t / 600) * 5 : kind === 'rocket' ? Math.sin(t / 700) * 9 - 6 : now ? Math.sin(at / 22) * 1.2 : 0;
    engine.setAttribute('transform', `translate(${NOSE} ${(600 + sway - h).toFixed(1)}) rotate(${h && kind !== 'coaster' ? (-v / 130).toFixed(1) : 0}) scale(${SCALE} ${(SCALE * (1 - squash * .1)).toFixed(3)})`);
    flakes.forEach((f, i) => {
      f.y += f.v * drop[4] * dt; f.x -= now * dt * .35;
      if (f.y > bottom) f.y = top;
      if (f.x < -220) f.x += 1720; else if (f.x > 1500) f.x -= 1720;
      drops[i].setAttribute('cx', f.x); drops[i].setAttribute('cy', f.y);
    });
    paint();
    raf = requestAnimationFrame(tick);
  }

  // ── 하늘과 날씨 ──
  const spring = kind === 'train' && sky2.includes('spring');
  function showSnow() {
    const b = $('[data-do=snow]');
    $('[data-snow]').style.display = snowing ? '' : 'none'; $('[data-spring]').style.display = spring && !snowing ? '' : 'none';
    b.setAttribute('aria-pressed', snowing); b.innerHTML = svg(spring && !snowing ? icon.sun : icon[its.weather]) + (spring && !snowing ? '봄' : its.weather);
  }
  /** 밤이 열린 뒤에는 해와 달을 눌러 낮과 밤을 바꾼다. */
  function showSky() {
    if (here.space || !sky2.includes('night')) return;
    const night = J.p().night, put = art => `<g transform="translate(${tall ? 820 : 1100} ${tall ? 60 : 190})" data-do="sky" data-tap="sky"><circle r="80" fill="transparent"/>${art}</g>`;
    $('[data-light]').innerHTML = '';
    $('[data-night]').innerHTML = night ? `<g pointer-events="none"><path d="M-900-1200h3080v3400H-900z" fill="#101c44" opacity=".5"/><g fill="#ffe9a0">${Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 223) % 1700 - 200}" cy="${(i * 89) % 420 - (tall ? 300 : 20)}" r="${3 + i % 4}"/>`).join('')}</g></g>${put(`<g transform="scale(1.2)">${items.달}</g>`)}` : put('<circle r="46" fill="#f2c14b" stroke="#23303a" stroke-width="5"/>');
  }

  // ── 손가락과 글자판 ──
  const fingers = new Map();
  root.onpointerdown = e => {
    const b = e.target.closest('[data-key]');
    if (!b) return;
    e.preventDefault(); fingers.set(e.pointerId, b.dataset.key); press(b.dataset.key);
  };
  const lift = e => { const k = fingers.get(e.pointerId); if (k && fingers.delete(e.pointerId) && ![...fingers.values()].includes(k)) release(k); };
  const typed = e => { const k = KEYBOARD[e.key]; if (!k || document.querySelector('dialog[open]') || (e.key === ' ' && e.target.closest?.('button'))) return; e.preventDefault(); if (e.type === 'keyup') release(k); else if (!e.repeat) press(k); };
  const drop2 = () => { fingers.clear(); Object.keys(held).forEach(release); };
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift); addEventListener('keydown', typed); addEventListener('keyup', typed); addEventListener('blur', drop2);
  root.onclick = e => {
    const b = e.target.closest('[data-do]'), thing = e.target.closest('[data-tap]'), p = [e.clientX, e.clientY], to = e.target.closest('[data-to]'), key = e.target.closest('[data-key]');
    if (gone) return;
    if (key) { if (e.detail === 0) { press(key.dataset.key); release(key.dataset.key); } return; }
    const pickRide = e.target.closest('[data-ride]');
    if (pickRide) { const k = pickRide.dataset.ride; showWord(RIDES[k].word, ...p); J.touch(RIDES[k].word); horn(k); change(k, D.START); return; }
    if (to) { drive(to.dataset.to, p); return; }
    if (b) {
      const what = b.dataset.do;
      if (what === 'whistle') { horn(kind); showWord(its.cry, ...p, false); }
      else if (what === 'snow') { snowing = state.snowing = !snowing; showSnow(); const w = spring && !snowing ? '봄' : its.weather; showWord(w, ...p); J.touch(w); }
      else if (what === 'rides') { const box = $('.rides'); box.hidden = !box.hidden; b.setAttribute('aria-expanded', !box.hidden); pop(); if (!box.hidden) say('타'); }
      else if (what === 'sky') { const night = !J.p().night; J.change({ night }); showSky(); showWord(night ? '달' : '해', ...p); J.touch(night ? '달' : '해'); }
    } else if (thing) {
      const what = thing.dataset.tap;
      if (what === 'bubble') { const t = things.find(t => t.el === thing); if (t && t === D.focus(things, at + NOSE)) jump(); else { showWord(thing.dataset.item, ...p); wait = 0; } return; }
      if (stages.some(s => s.id === what)) { drive(what, p); return; }
      showWord(thing.dataset.word, ...p); J.touch(thing.dataset.word);
      if (what === 'ride' || what === 'train') { horn(kind); jump(); }
      else if (what === 'locked') { sound.giggle(); replay(document.getElementById('gift'), 'no'); }
    }
  };
  showSnow(); showSky(); showStars(); paint(); arrive(0);
  raf = requestAnimationFrame(tick);
  return () => {
    gone = true; cancelAnimationFrame(raf); root.onclick = root.onpointerdown = null;
    removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift); removeEventListener('keydown', typed); removeEventListener('keyup', typed); removeEventListener('blur', drop2);
    if (ask?.on && !state.turned) J.abandon(ask);
  };
}
