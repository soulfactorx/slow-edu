// 기차가 서는 곳. 역, 농장, 색칠, 바다, ABC가 모두 이 장면을 쓴다.
import { sky, station, grounds, rails, train, bear, item, items, cargoArt, icon, svg, WAGONS } from '../art.js';
import { scene, showWord, isTall, timers, pick, fly, centre, replay, esc } from '../ui.js';
import { answer } from '../ask.js';
import { PLACES, CRIES, INKS, NUMBERS, wordOf } from '../words.js';
import * as J from '../journey.js';
import { settings } from '../store.js';
import { say, thud, whistle, hooray } from '../sound.js';

const NOSE = 1040, INKED = 'stroke="#23303a" stroke-width="5" stroke-linejoin="round"';
/** 고를 것의 자리 [x, y, 크기] */
const row = (xs, y, s) => xs.map(x => [x, y, s]);
const WIDE = { 2: row([720, 980], 320, 1), 3: row([692, 880, 1068], 320, 1), 4: row([677, 816, 955, 1094], 335, .78), 5: row([665, 775, 885, 995, 1105], 345, .62) };
const TALL = { 2: row([500, 880], 850, 1.5), 3: row([430, 690, 950], 850, 1.25), 4: [...row([500, 880], 795, 1.05), ...row([500, 880], 1005, 1.05)], 5: [...row([430, 690, 950], 795, 1), ...row([560, 820], 1005, 1)] };
const fit = (word, size) => Math.min(size, Math.round((/[a-z]/.test(word) ? 8 : 4) * size / Math.max(word.length, 1) * .8));

export default id => function stop(root, { go, state }) {
  const place = PLACES[id], painting = id === 'paint', total = place.total || 3;
  const t = timers(), tall = isTall(), spots = tall ? TALL : WIDE;
  const done = state.turned ? state.done : state.done = [];
  if (!painting) state.cargo = done;
  let kept = state.turned ? state.ask : null, ask = null, busy = false, idle;
  const key = i => wordOf(id, i);
  root.innerHTML = scene(`${sky}<path d="M-400 400h2080v1500H-400z" fill="#dbeaf0"/>${grounds[id] || station}<g data-bubble transform="translate(${tall ? 165 : 0} 0)"></g>${bear(tall ? 430 : 270, 486, .86, { wear: J.p().wear })}${tall ? '' : '<g data-crates></g>'}${rails}<g class="leaving"><g transform="translate(${NOSE} 600)">${train(state.cargo, J.p().colors)}</g></g>${tall ? '<g data-crates></g>' : ''}`,
    `<button class="toy back" data-do="village">${svg(icon.train)}기차</button>`, '295 60 790 980');
  const $ = s => root.querySelector(s), friend = $('.bear'), crates = $('[data-crates]'), bubble = $('[data-bubble]');

  const request = () => say(place.ask(ask.left.map(key).join(', ')));
  function waitAgain() {
    t.stop(idle);
    idle = t.later(10000, () => { if (ask && !busy) { request(); replay(friend, 'joy'); waitAgain(); } });
  }
  const box = high => `<path d="M390 176h190q22 0 22 22v${high ? 120 : 60}q0 22-22 22H412l-46 22 4-40V198q0-22 20-22z" fill="#fff" ${INKED}/>`;
  function speech(list, picture) {
    if (!list?.length) { bubble.innerHTML = ''; return; }
    if (typeof list === 'string') bubble.innerHTML = `${box(false)}<text x="486" y="252" font-size="52">${list}</text>`;
    else if (list.length > 1) bubble.innerHTML = box(true) + list.map((i, n) => `${picture ? item(i.word, 430, 222 + n * 68, .55) : ''}<text x="${picture ? 528 : 486}" y="${240 + n * 68}" font-size="${fit(key(i), 50)}">${esc(key(i))}</text>`).join('');
    else bubble.innerHTML = `${box(picture)}${picture ? item(list[0].word, 486, 232, .8) : ''}<text x="486" y="${picture ? 326 : 252}" font-size="${fit(key(list[0]), 52)}">${esc(key(list[0]))}</text>`;
  }
  function next() {
    busy = false;
    const asking = settings.asks && done.length >= (place.free || 0);
    if (asking) {
      ask = kept || J.ask(id, { previous: done.at(-1), most: total - done.length });
      speech(ask.left, ask.picture); request(); waitAgain();
    } else { ask = null; speech(painting ? '골라' : ''); }
    kept = null; state.ask = ask;
    const choices = ask ? ask.choices : J.free(id, painting ? 4 : 3), label = ask ? ask.label : true;
    crates.innerHTML = choices.map((c, i) => {
      const [x, y, s] = spots[choices.length][i], gone = ask && ask.targets.includes(c) && !ask.left.includes(c);
      return `<g transform="translate(${x} ${y}) scale(${s})" data-tap="item" data-item="${c.word}" role="button" aria-label="${key(c)}"${gone ? ' style="display:none"' : ''}><g><g class="halo" opacity="0"><circle r="104" fill="#ffe08a"/></g><rect x="-84" y="-92" width="168" height="192" rx="22" fill="#fff4dc" ${INKED}/><g class="thing" transform="translate(0 ${label ? -18 : 4}) scale(${label ? 1.15 : 1.45})"><g>${items[c.word]}</g></g>${label ? `<text y="82" font-size="${fit(key(c), 44)}">${key(c)}</text>` : ''}</g></g>`;
    }).join('');
    crates.querySelectorAll('[data-item]').forEach(el => pick(el, back => choose(el, back)));
  }
  /** 실은 뒤에 들려줄 말과 기다릴 시간 */
  function after(word) {
    if (id === 'farm') { t.later(650, () => say(CRIES[word])); return 1700; }
    if (id === 'sea') { const n = NUMBERS.findIndex(i => i.word === word) + 1; if (n > 1) t.later(500, () => say(NUMBERS.slice(0, n).map(i => i.word).join(', '))); return 1000 + n * 550; }
    return 900;
  }
  async function choose(el, back) {
    if (busy) return back();
    const word = el.dataset.item, chosen = ask?.choices.find(c => c.word === word), result = ask ? answer(ask, word) : 'right';
    if (ask) waitAgain();
    if (result === 'again' || result === 'show') {
      back();
      // 틀린 쪽은 작고 조용하게. 다시 부탁하고, 두 번째부터 맞는 것을 가리킨다.
      J.wrong(ask, chosen);
      replay(friend, 'no');
      speech(ask.left, true);
      t.later(350, () => ask && request());
      if (result === 'show') {
        const halo = crates.querySelector(`[data-item="${ask.left[0].word}"] .halo`);
        halo.setAttribute('opacity', 1); halo.classList.add('glow');
      }
      return;
    }
    busy = true;
    const i = done.length, shown = place.en ? chosen ? key(chosen) : word : word, part = $(`[data-part="${i}"]`), wagon = $(`[data-wagon="${i}"]`);
    done.push(word);
    if (ask && result === 'right') { ask.over = true; J.finish(ask); state.ask = null; } else if (!ask) J.touch(shown);
    if (painting) { const colors = [...J.p().colors]; colors[i] = word; J.change({ colors }); }
    showWord(shown, ...centre(el));
    const m = part.getScreenCTM(), x = i === 3 ? -120 : WAGONS[i], y = painting ? -50 : -92;
    await fly(el.querySelector('.thing g'), [m.a * x + m.e, m.d * y + m.f]);
    if (!root.contains(part)) return;
    el.style.display = 'none';
    if (painting) part.setAttribute('fill', INKS[word]); else wagon.innerHTML = cargoArt(word, i);
    thud(); replay(friend, 'joy');
    const wait = after(word);
    if (result === 'more') { speech(ask.left, ask.picture); t.later(wait, () => { busy = false; request(); }); return; }
    ask = null;
    t.later(wait, done.length < total ? next : leave);
  }
  function leave() {
    busy = true; ask = null; t.stop(idle); crates.innerHTML = ''; speech('가'); hooray();
    t.later(700, () => { whistle(); say('가'); $('.leaving').animate([{ transform: 'none' }, { transform: 'translateX(1900px)' }], { duration: 2400, easing: 'ease-in', fill: 'forwards' }); });
    t.later(3000, () => { state.depart = true; go('village'); });
  }
  root.onclick = e => { if (e.target.closest('[data-do]')) go('village'); else if (e.target.closest('[data-tap=bear]')) { replay(friend, 'joy'); if (ask) { request(); waitAgain(); } } };
  if (done.length < total) next(); else leave();
  return () => { t.clear(); root.onclick = null; if (!state.turned) J.abandon(ask); };
};
