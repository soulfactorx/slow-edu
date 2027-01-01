// 종. 세 번 마음대로 치면 곰이 짧은 가락을 들려주고, 똑같이 치면 조금씩 길어진다.
import { sky, items, icon, svg, bear } from '../art.js';
import { scene, showWord, isTall, timers, centre, replay } from '../ui.js';
import { INKS } from '../words.js';
import * as J from '../journey.js';
import { levelOf } from '../progress.js';
import { settings } from '../store.js';
import { ring, thud, hooray } from '../sound.js';

const BELLS = [['빨강', 523], ['노랑', 659], ['초록', 784], ['파랑', 1047]];

export default function bells(root, { go, state }) {
  const t = timers(), tall = isTall();
  const at = i => tall ? [i % 2 ? 830 : 450, i < 2 ? 250 : 510] : [260 + i * 253, 300];
  const beams = tall ? [110, 370] : [150];
  root.innerHTML = scene(`${sky}<path d="M-400-900h2080v2800H-400z" fill="#2f4a75"/><g fill="#ffe9a0">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 211) % 1900 - 300}" cy="${(i * 137) % 900 - 200}" r="${3 + i % 3}"/>`).join('')}</g><path d="M-400 720q520-90 1040-30t1040-20v1300H-400z" fill="#f7fbfd"/>${beams.map(y => `<path d="M-400 ${y}h2080v26H-400z" fill="#8a5a35" stroke="#23303a" stroke-width="5"/>`).join('')}
    ${BELLS.map(([c], i) => `<g transform="translate(${at(i).join(' ')})" data-bell="${i}" data-tap="bell" role="button" aria-label="${c} 종"><circle r="120" fill="transparent"/><circle class="halo" r="118" fill="#ffe08a" opacity="0"/><path d="M0-170v70" stroke="#23303a" stroke-width="6"/><g class="swing" transform="scale(2.1)"><g>${items.종.replace('#f2c14b', INKS[c])}</g></g></g>`).join('')}${bear(640, tall ? 1000 : 830, tall ? 1 : .95, { wear: J.p().wear })}`,
    `<button class="toy back" data-do="village">${svg(icon.train)}기차</button>`, '250 0 780 1040');
  const $ = s => root.querySelector(s), bell = i => $(`[data-bell="${i}"]`), friend = $('.bear');
  let free = 0, song = null, step = 0, misses = 0, deaf = false, idle;

  function hit(i) { ring(BELLS[i][1]); replay(bell(i).querySelector('.swing>g'), 'ding'); const h = bell(i).querySelector('.halo'); h.setAttribute('opacity', .8); t.later(330, () => h.setAttribute('opacity', 0)); }
  function play() {
    deaf = true; step = 0; t.stop(idle); replay($('.mouth'), 'chew');
    song.forEach((i, n) => t.later(500 + n * 620, () => hit(i)));
    t.later(600 + song.length * 620, () => { deaf = false; hint(); idle = t.later(12000, play); });
  }
  const hint = () => root.querySelectorAll('[data-bell]').forEach((b, i) => b.classList.toggle('call', misses > 1 && song?.[step] === i));
  function begin() {
    const n = levelOf(J.p(), 'bells') + 1;
    song = Array.from({ length: n }, () => Math.floor(Math.random() * 4)); misses = 0;
    play();
  }
  function tap(i) {
    if (deaf) return;
    hit(i);
    if (!song) { if (++free <= 3) J.earn(.5); if (settings.asks && free >= 3) { deaf = true; t.later(1000, begin); } return; }
    t.stop(idle); idle = t.later(12000, play);
    if (song[step] !== i) { misses++; deaf = true; t.later(350, () => { thud(); replay(friend, 'no'); }); t.later(900, play); return; }
    step++; hint();
    if (step < song.length) return;
    J.judgeBells(misses === 0);
    song = null; free = 0; t.stop(idle); hint();
    t.later(450, () => { hooray(); replay(friend, 'joy'); showWord('짝짝', ...centre(friend)); });
  }
  root.onclick = e => {
    const b = e.target.closest('[data-bell]');
    if (b) tap(+b.dataset.bell);
    else if (e.target.closest('[data-do]')) go('village');
    else if (e.target.closest('[data-tap=bear]')) { replay(friend, 'joy'); if (song && !deaf) play(); }
  };
  return () => { t.clear(); root.onclick = null; if (song && !state.turned) J.abandon({ play: 'bells' }); };
}
