import { kitchen, bear as drawBear, items, item, icon, svg } from '../art.js';
import { scene, showWord, isTall, timers, pick, fly, centre, replay, esc } from '../ui.js';
import { ITEMS, makeAsk, answer, isAskTurn, shuffle } from '../ask.js';
import { settings } from '../store.js';
import { say, munch, giggle, hooray } from '../sound.js';
import { earButton, listen } from '../echo.js';

const FOODS = ITEMS.filter(i => i.food);
const spots = { 2: [490, 790], 3: [400, 640, 880], 4: [310, 530, 750, 970] };

export default function bearHouse(root, { go, state }) {
  const t = timers(), tall = isTall();
  let turn = state.turned ? state.fed : 0, kept = state.turned ? state.ask : null, ask = null, busy = false, last = null, idle;
  root.innerHTML = scene(`${kitchen}<g data-bubble transform="translate(${tall ? '-140 -200' : '0 0'})"></g>${drawBear(640, 640, 1.5)}<path d="M-400 560h2080v1300H-400z" fill="#a9623a" stroke="#23303a" stroke-width="5"/><path d="M-400 560h2080v26H-400z" fill="#f7efe2" stroke="#23303a" stroke-width="5"/><g data-table></g>`,
    `<button class="toy back" data-do="village">${svg(icon.train)}기차</button>${earButton('dock')}`, '250 -20 780 1060');
  const $ = s => root.querySelector(s), friend = $('.bear'), mouth = $('.mouth'), table = $('[data-table]'), bubble = $('[data-bubble]');
  const speech = (word, picture) => { bubble.innerHTML = word ? `<path d="M870 176h190q22 0 22 22v${picture ? 130 : 66}q0 22-22 22H880l-62 4 30-34V198q0-22 22-22z" fill="#fff" stroke="#23303a" stroke-width="5" stroke-linejoin="round"/>${picture ? item(word, 965, 236, .8) : ''}<text x="965" y="${picture ? 332 : 258}" font-size="54">${esc(word)}</text>` : ''; };
  // 세로 화면에서는 먹을 것을 두 줄로 놓는다.
  const place = (i, n) => !tall ? `${spots[n][i]} 640` : `${i === 2 && n === 3 ? 640 : i % 2 ? 830 : 450} ${i < 2 ? 690 : 900}) scale(1.25`;
  function waitAgain() { t.stop(idle); idle = t.later(10000, () => { if (ask && !busy) { say(ask.target.word); waitAgain(); } }); }

  function next() {
    busy = false; t.stop(idle);
    ask = kept || (settings.asks && isAskTurn(turn) ? makeAsk(FOODS, { count: settings.choices, previous: last }) : null);
    kept = null; state.ask = ask; state.fed = turn;
    const foods = ask ? ask.choices : shuffle(FOODS).slice(0, 4);
    if (ask) { speech(ask.target.word, settings.pictures); say(`${ask.target.word} 줘`); waitAgain(); }
    else speech(turn ? '더' : '');
    table.innerHTML = foods.map((f, i) => `<g transform="translate(${place(i, foods.length)})" data-tap="item" data-item="${f.word}" role="button" aria-label="${f.word}"><g><circle class="halo" r="92" cy="4" fill="#ffe08a" opacity="0"/><ellipse cy="48" rx="88" ry="24" fill="#fff" stroke="#23303a" stroke-width="5"/><g class="thing" transform="scale(1.3)"><g>${items[f.word]}</g></g></g></g>`).join('');
    table.querySelectorAll('[data-item]').forEach(el => pick(el, back => feed(el, back)));
  }
  async function feed(el, back) {
    if (busy) return back();
    const word = el.dataset.item, result = ask ? answer(ask, word) : 'right';
    if (result !== 'right') {
      back();
      waitAgain(); replay(friend, 'no'); speech(ask.target.word, true); t.later(350, () => say(ask.target.word));
      if (result === 'show') { const h = table.querySelector(`[data-item="${ask.target.word}"] .halo`); h.setAttribute('opacity', 1); h.classList.add('glow'); }
      return;
    }
    busy = true;
    showWord(word, ...centre(el));
    const thing = el.querySelector('.thing g');
    await fly(thing, centre(mouth));
    if (!root.contains(el)) return;
    thing.style.display = 'none';
    speech(''); replay(mouth, 'chew'); munch();
    const asked = ask; ask = null; last = word; turn += 1; state.ask = null; state.fed = turn;
    if (asked) t.later(1300, () => { hooray(); replay(friend, 'joy'); });
    t.later(asked ? 3200 : 1700, () => { if (!asked) say('더'); next(); });
  }
  root.onclick = e => {
    const b = e.target.closest('[data-do]');
    if (b?.dataset.do === 'village') go('village');
    else if (b?.dataset.do === 'ear') listen(b, mouth);
    else if (e.target.closest('[data-tap=bear]')) { giggle(); replay(friend, 'joy'); showWord('하하', e.clientX, e.clientY, false); }
  };
  next();
  return () => { t.clear(); root.onclick = null; };
}
