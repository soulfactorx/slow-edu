import { sky, station, rails, train, bear, item, items, icon, svg, WAGONS } from '../art.js';
import { scene, showWord, isTall, timers, pick, fly, centre, replay, esc } from '../ui.js';
import { ITEMS, makeAsk, answer } from '../ask.js';
import { settings } from '../store.js';
import { say, thud, whistle, hooray } from '../sound.js';

const NOSE = 1040;
const spots = { 2: [720, 980], 3: [660, 860, 1060] };
const tallSpots = { 2: [500, 880], 3: [430, 690, 950] };

export default function load(root, { go, state }) {
  const t = timers(), tall = isTall(), cargo = state.turned ? state.cargo : state.cargo = [];
  let kept = state.turned ? state.ask : null, ask, busy = false, idle;
  root.innerHTML = scene(`${sky}<path d="M-400 400h2080v1500H-400z" fill="#dbeaf0"/>${station}<g data-bubble transform="translate(${tall ? 165 : 0} 0)"></g>${bear(tall ? 430 : 270, 486, .86)}${tall ? '' : '<g data-crates></g>'}${rails}<g class="leaving"><g transform="translate(${NOSE} 600)">${train(cargo)}</g></g>${tall ? '<g data-crates></g>' : ''}`,
    `<button class="toy back" data-do="village">${svg(icon.train)}기차</button>`, '295 60 790 980');
  const $ = s => root.querySelector(s), friend = $('.bear'), crates = $('[data-crates]'), bubble = $('[data-bubble]');

  function waitAgain() {
    t.stop(idle);
    idle = t.later(10000, () => { if (ask && !busy) { say(ask.target.word); replay(friend, 'joy'); waitAgain(); } });
  }
  function speech(word, picture) {
    bubble.innerHTML = word ? `<path d="M390 176h190q22 0 22 22v${picture ? 120 : 60}q0 22-22 22H412l-46 22 4-40V198q0-22 20-22z" fill="#fff" stroke="#23303a" stroke-width="5" stroke-linejoin="round"/>${picture ? item(word, 486, 232, .8) : ''}<text x="486" y="${picture ? 326 : 252}" font-size="52">${esc(word)}</text>` : '';
  }
  function next() {
    busy = false;
    const count = kept?.choices.length || settings.choices;
    if (settings.asks) {
      ask = kept || makeAsk(ITEMS, { count, previous: cargo.at(-1) });
      kept = null;
      state.ask = ask;
      speech(ask.target.word, settings.pictures);
      say(`${ask.target.word} 줘`);
      waitAgain();
    } else { ask = null; speech(''); }
    const choices = ask ? ask.choices : makeAsk(ITEMS, { count, previous: cargo.at(-1) }).choices;
    crates.innerHTML = choices.map((c, i) => `<g transform="translate(${tall ? `${tallSpots[count][i]} 850) scale(${count > 2 ? 1.25 : 1.5}` : `${spots[count][i]} 320`})" data-tap="item" data-item="${c.word}" role="button" aria-label="${c.word}"><g><g class="halo" opacity="0"><circle r="104" fill="#ffe08a"/></g><rect x="-84" y="-92" width="168" height="192" rx="22" fill="#fff4dc" stroke="#23303a" stroke-width="5"/><g class="thing" transform="translate(0 -18) scale(1.15)"><g>${items[c.word]}</g></g><text y="82" font-size="44">${c.word}</text></g></g>`).join('');
    crates.querySelectorAll('[data-item]').forEach(el => pick(el, back => choose(el, back)));
  }
  async function choose(el, back) {
    if (busy) return back();
    const word = el.dataset.item, result = ask ? answer(ask, word) : 'right';
    if (ask) waitAgain();
    if (result !== 'right') {
      back();
      // 틀린 쪽은 작고 조용하게. 다시 부탁하고, 두 번째부터 맞는 것을 가리킨다.
      replay(friend, 'no');
      speech(ask.target.word, true);
      t.later(350, () => say(ask.target.word));
      if (result === 'show') {
        const halo = crates.querySelector(`[data-item="${ask.target.word}"] .halo`);
        halo.setAttribute('opacity', 1); halo.classList.add('glow');
      }
      return;
    }
    busy = true;
    showWord(word, ...centre(el));
    const wagon = $(`[data-wagon="${cargo.length}"]`), i = cargo.length, m = wagon.getScreenCTM();
    await fly(el.querySelector('.thing g'), [m.a * WAGONS[i] + m.e, m.d * -92 + m.f]);
    if (!root.contains(wagon)) return;
    wagon.innerHTML = item(word, WAGONS[i], -92, .9);
    cargo.push(word); state.ask = null; thud(); replay(friend, 'joy');
    if (cargo.length < 3) return t.later(900, next);
    leave();
  }
  function leave() {
    busy = true; ask = null; t.stop(idle); crates.innerHTML = ''; speech('가'); hooray();
    t.later(700, () => { whistle(); say('가'); $('.leaving').animate([{ transform: 'none' }, { transform: 'translateX(1900px)' }], { duration: 2400, easing: 'ease-in', fill: 'forwards' }); });
    t.later(3000, () => { state.depart = true; go('village'); });
  }
  root.onclick = e => { if (e.target.closest('[data-do]')) go('village'); else if (e.target.closest('[data-tap=bear]')) { replay(friend, 'joy'); if (ask) { say(ask.target.word); waitAgain(); } } };
  if (cargo.length < 3) next(); else leave();
  return () => { t.clear(); root.onclick = null; };
}
