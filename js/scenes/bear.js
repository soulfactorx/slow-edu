// 곰의 하루. 밥을 먹고, 선물로 열린 일(씻기, 꾸미기, 잠자기)을 차례로 한 뒤 다시 밥을 먹는다.
import { kitchen, bear as drawBear, items, item, icon, svg } from '../art.js';
import { scene, showWord, isTall, timers, pick, fly, centre, replay, esc } from '../ui.js';
import { answer, isAskTurn } from '../ask.js';
import * as J from '../journey.js';
import { settings } from '../store.js';
import { say, munch, giggle, hooray, pop, whistle } from '../sound.js';
import { earButton, listen } from '../echo.js';

const INKED = 'stroke="#23303a" stroke-width="5" stroke-linejoin="round"';
const WIDE = { 2: [490, 790], 3: [400, 640, 880], 4: [310, 530, 750, 970], 5: [300, 470, 640, 810, 980] };
const TALL = { 2: [[450, 690], [830, 690]], 3: [[450, 690], [830, 690], [640, 930]], 4: [[450, 690], [830, 690], [450, 930], [830, 930]], 5: [[400, 690], [640, 690], [880, 690], [520, 930], [760, 930]] };
const MEAL = 6, ACTS = ['wash', 'dress', 'sleep'], CLOTHES = ['왕관', '안경', '리본', '망토'];
const MUD = [[-58, -236], [48, -190], [-34, -170], [34, -92], [-88, -84], [90, -98], [-22, -84]];
const desk = `<path d="M-400 560h2080v1300H-400z" fill="#a9623a" ${INKED}/><path d="M-400 560h2080v26H-400z" fill="#f7efe2" ${INKED}/>`;
const tub = `<path d="M-400 700h2080v1200H-400z" fill="#7fb9ad"/><path d="M200 560h880l-50 210q-10 50-60 50H310q-50 0-60-50z" fill="#fff" ${INKED}/><path d="M170 540h940v36H170z" fill="#bfe6f2" ${INKED}/><g fill="#fff" ${INKED}>${[240, 330, 410, 860, 950, 1040].map((x, i) => `<circle cx="${x}" cy="${534 - i % 2 * 14}" r="${30 + i % 3 * 7}"/>`).join('')}</g>`;
const sun = `<circle r="58" fill="#f2c14b" ${INKED}/>${Array.from({ length: 8 }, (_, i) => `<path d="M0-74v-26" transform="rotate(${i * 45})" stroke="#f2a52b" stroke-width="12" stroke-linecap="round"/>`).join('')}`;

export default function bearHouse(root, { go, state }) {
  const t = timers(), tall = isTall();
  if (!state.turned) { state.meal = 0; state.fed = 0; state.phase = state.act || 'feed'; state.act = null; }
  let kept = state.turned ? state.ask : null, ask = null, busy = false, last = null, idle, scrub = null;
  root.innerHTML = scene(`${kitchen}<g data-bubble transform="translate(${tall ? '-140 -200' : '0 0'})"></g><g data-bear></g><g data-front></g><g data-table></g><g data-over></g>`,
    `<button class="toy back" data-do="village">${svg(icon.train)}기차</button>${earButton('dock')}`, '250 -20 780 1060');
  const $ = s => root.querySelector(s), table = $('[data-table]'), bubble = $('[data-bubble]'), front = $('[data-front]'), over = $('[data-over]');
  const friend = () => $('.bear'), mouth = () => $('.mouth');
  const dress = asleep => { $('[data-bear]').innerHTML = drawBear(640, 640, 1.5, { wear: J.p().wear, asleep }); };

  const box = high => `<path d="M870 176h190q22 0 22 22v${high ? 130 : 66}q0 22-22 22H880l-62 4 30-34V198q0-22 22-22z" fill="#fff" ${INKED}/>`;
  function speech(list, picture) {
    if (!list?.length) bubble.innerHTML = '';
    else if (typeof list === 'string') bubble.innerHTML = `${box(false)}<text x="965" y="258" font-size="54">${esc(list)}</text>`;
    else if (list.length > 1) bubble.innerHTML = box(true) + list.map((i, n) => `${picture ? item(i.word, 910, 224 + n * 72, .58) : ''}<text x="${picture ? 1010 : 965}" y="${242 + n * 72}" font-size="50">${i.word}</text>`).join('');
    else bubble.innerHTML = `${box(picture)}${picture ? item(list[0].word, 965, 236, .8) : ''}<text x="965" y="${picture ? 332 : 258}" font-size="54">${list[0].word}</text>`;
  }
  const spot = (i, n) => tall ? `${TALL[n][i].join(' ')}) scale(${n > 4 ? 1.05 : 1.25}` : `${WIDE[n][i]} 640) scale(${n > 4 ? .9 : 1}`;
  const plate = (word, at, label) => `<g transform="translate(${at})" data-tap="item" data-item="${word}" role="button" aria-label="${word}"><g><circle class="halo" r="92" cy="4" fill="#ffe08a" opacity="0"/><ellipse cy="48" rx="88" ry="24" fill="#fff" ${INKED}/><g class="thing" transform="scale(1.3)"><g>${items[word]}</g></g>${label ? `<text y="102" font-size="34" style="fill:#fff4dc">${word}</text>` : ''}</g></g>`;
  const request = () => say(`${ask.left.map(i => i.word).join(', ')} 줘`);
  function waitAgain() { t.stop(idle); idle = t.later(10000, () => { if (ask && !busy) { request(); waitAgain(); } }); }

  /** 다음 일로 넘어간다. 아직 열린 일이 없으면 계속 밥을 먹는다. */
  function start(phase) {
    state.phase = phase; busy = false; scrub = null; ask = null; t.stop(idle);
    speech(''); over.innerHTML = ''; table.innerHTML = ''; front.innerHTML = phase === 'wash' ? tub : desk; dress();
    ({ feed: meal, wash, dress: clothes, sleep })[phase]();
  }
  function after(phase) {
    const open = ACTS.filter(a => J.opened('act').includes(a)), at = ACTS.indexOf(phase);
    const next = open.find(a => ACTS.indexOf(a) > at) || 'feed';
    if (next === 'feed') { state.meal = 0; state.fed = 0; }
    start(next);
  }

  function meal() {
    busy = false; t.stop(idle);
    ask = kept || (settings.asks && isAskTurn(state.fed) ? J.ask('bear', { previous: last }) : null);
    kept = null; state.ask = ask;
    const foods = ask ? ask.choices : J.free('bear', 4);
    if (ask) { speech(ask.left, ask.picture); request(); waitAgain(); } else speech(state.fed ? '더' : '');
    table.innerHTML = foods.map((f, i) => ask && ask.targets.includes(f) && !ask.left.includes(f) ? '' : plate(f.word, spot(i, foods.length), !ask || ask.label)).join('');
    table.querySelectorAll('[data-item]').forEach(el => pick(el, back => feed(el, back)));
  }
  async function feed(el, back) {
    if (busy) return back();
    const word = el.dataset.item, result = ask ? answer(ask, word) : 'right';
    if (result === 'again' || result === 'show') {
      back(); J.wrong(ask, ask.choices.find(c => c.word === word));
      waitAgain(); replay(friend(), 'no'); speech(ask.left, true); t.later(350, () => ask && request());
      if (result === 'show') { const h = table.querySelector(`[data-item="${ask.left[0].word}"] .halo`); h.setAttribute('opacity', 1); h.classList.add('glow'); }
      return;
    }
    busy = true;
    const asked = ask;
    if (!ask) J.touch(word); else if (result === 'right') { ask.over = true; J.finish(ask); ask = state.ask = null; }
    showWord(word, ...centre(el));
    const thing = el.querySelector('.thing g');
    await fly(thing, centre(mouth()));
    if (!root.contains(el)) return;
    el.style.display = 'none';
    replay(mouth(), 'chew'); munch();
    if (result === 'more') { speech(ask.left, ask.picture); t.later(1400, () => { busy = false; request(); waitAgain(); }); return; }
    speech(''); last = word; state.fed += 1; state.meal += 1;
    if (!asked) J.earn(.5);
    if (asked) t.later(1300, () => { hooray(); replay(friend(), 'joy'); });
    const full = state.meal >= MEAL && asked && J.opened('act').length;
    t.later(asked ? 3200 : 1700, () => { if (full) after('feed'); else { if (!asked) say('더'); meal(); } });
  }

  function wash() {
    say('씻어'); speech('씻어');
    over.innerHTML = MUD.map(([x, y], i) => `<g data-mud="${i}" transform="translate(${640 + x * 1.5} ${640 + y * 1.5})"><circle r="58" fill="transparent"/><path d="M-36 4q-8-26 14-28 12-20 30-4 30 0 24 24 8 26-20 26-20 18-34 0-20 2-14-18z" fill="#5f4028"/></g>`).join('');
    const sounds = ['쓱쓱', '뽀글', '싹싹'];
    scrub = mud => {
      const [, x, y] = mud.getAttribute('transform').match(/\(([\d.-]+) ([\d.-]+)/);
      mud.remove(); pop();
      const left = over.querySelectorAll('[data-mud]').length;
      over.insertAdjacentHTML('beforeend', `<g class="suds" transform="translate(${x} ${y})" pointer-events="none"><g fill="#fff" ${INKED}><circle cx="-20" r="20"/><circle cx="14" cy="-14" r="26"/><circle cx="22" cy="18" r="16"/></g></g>`);
      if (left) { showWord(sounds[left % 3], ...centre(friend()), left % 2 === 0); return; }
      scrub = null; J.touch('씻어'); J.earn(2);
      t.later(700, () => { over.innerHTML = ''; speech('깨끗'); say('깨끗'); hooray(); replay(friend(), 'joy'); });
      t.later(3200, () => after('wash'));
    };
  }

  function clothes() {
    say('골라'); speech('골라');
    let changes = 0, end;
    table.innerHTML = CLOTHES.map((w, i) => plate(w, spot(i, 4), true)).join('');
    const finish = () => { busy = true; speech('멋져'); say('멋져'); hooray(); replay(friend(), 'joy'); J.earn(2); t.later(2600, () => after('dress')); };
    table.querySelectorAll('[data-item]').forEach(el => pick(el, async back => {
      back();
      if (busy) return;
      const w = el.dataset.item, wear = J.p().wear, off = wear.includes(w);
      t.stop(end); J.touch(w); J.change({ wear: off ? wear.filter(x => x !== w) : [...wear, w] });
      dress(); pop(); replay(friend(), 'joy'); showWord(w, ...centre(el));
      end = t.later(++changes >= 5 ? 1500 : 6000, finish);
    }));
  }

  function sleep() {
    say('자'); speech('자');
    over.innerHTML = `<g data-lamp transform="translate(${tall ? 640 : 330} ${tall ? 780 : 680})"><circle r="100" fill="transparent"/><path d="M-8 20h16v50H-8zM-44 70h88v16h-88z" fill="#8a5a35" ${INKED}/><path d="M-34-50h68l26 74H-60z" fill="#ffe08a" ${INKED}/></g>`;
    replay(over.firstElementChild, 'nudge');
    scrub = null;
    over.onclick = e => {
      if (e.target.closest('[data-lamp]')) {
        speech(''); pop(); dress(true); J.touch('자'); J.earn(2);
        showWord('쿨쿨', ...centre(friend()));
        over.innerHTML = `<path d="M-400-900h2080v2800H-400z" fill="#101c44" opacity=".62"/><g transform="translate(${tall ? 420 : 265} 190) scale(1.1)">${items.달}</g><g fill="#ffe9a0">${[[500, 90], [820, 60], [960, 150], [420, 60], [700, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join('')}</g>`;
        t.later(3800, () => { over.insertAdjacentHTML('beforeend', `<g data-sun class="call" transform="translate(${tall ? 840 : 980} 200)"><circle r="110" fill="transparent"/>${sun}</g>`); });
        t.later(12000, wake);
      } else if (e.target.closest('[data-sun]')) wake();
    };
    let up = false;
    const wake = () => {
      if (up) return;
      up = true; over.onclick = null; over.innerHTML = ''; dress();
      speech('안녕'); say('안녕'); whistle(); replay(friend(), 'joy');
      t.later(2600, () => after('sleep'));
    };
  }

  const rub = e => { if (!scrub || (e.type === 'pointermove' && !e.buttons)) return; const m = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-mud]'); if (m) scrub(m); };
  root.addEventListener('pointermove', rub); root.addEventListener('pointerdown', rub);
  root.onclick = e => {
    const b = e.target.closest('[data-do]');
    if (b?.dataset.do === 'village') go('village');
    else if (b?.dataset.do === 'ear') listen(b, mouth());
    else if (e.target.closest('[data-tap=bear]')) { giggle(); replay(friend(), 'joy'); showWord('하하', e.clientX, e.clientY, false); }
  };
  if (state.phase === 'feed') { front.innerHTML = desk; dress(); meal(); } else start(state.phase);
  return () => { t.clear(); root.onclick = null; root.removeEventListener('pointermove', rub); root.removeEventListener('pointerdown', rub); if (!state.turned) J.abandon(ask); };
}
