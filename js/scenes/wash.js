// 세차. 문질러 거품을 내고, 물을 뿌리면 탈것이 반짝인다.
import { sky, icon, svg } from '../art.js';
import { vehicle, track, cover, ride, homeButton } from '../vehicles.js';
import { scene, showWord, isTall, timers } from '../ui.js';
import * as J from '../journey.js';
import { pop, splash, hooray, whistle, say } from '../sound.js';

const NOSE = 1010, INKED = 'stroke="#23303a" stroke-width="5" stroke-linejoin="round"';
const SPOTS = [[-690, -50], [-610, -120], [-540, -40], [-460, -110], [-385, -45], [-300, -115], [-225, -50], [-150, -110], [-70, -45]];
const DROP = '<path d="M0-26q20 26 20 40a20 20 0 0 1-40 0q0-14 20-40z" fill="#58b3dc" stroke="#23303a" stroke-width="4"/>';

export default function wash(root, { go, state }) {
  const t = timers(), tall = isTall(), y = 600;
  let step = 0; // 0 문지르기, 1 물 뿌리기, 2 끝
  root.innerHTML = scene(`${sky}<path d="M-400-900h2080v2800H-400z" fill="#bfe6f2"/><g stroke="#9fd3ee" stroke-width="6">${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 160 - 400}-900v2800M-400 ${i * 160 - 800}h2080"/>`).join('')}</g><path d="M-400 590h2080v1300H-400z" fill="#8ea7ad"/>
    <g transform="translate(640 150)" data-tap="thing" data-word="물"><path d="M-330-16h660v34h-660z" fill="#3b78b8" ${INKED}/>${[-270, -135, 0, 135, 270].map(x => `<path d="M${x - 22} 18h44l10 30h-64z" fill="#f2c14b" ${INKED}/>`).join('')}</g>${track(ride())}
    <g class="leaving"><g transform="translate(${NOSE} ${y})">${vehicle(ride(), state.cargo, J.p().colors)}</g></g>${cover(ride())}<g data-over></g><g data-rain pointer-events="none"></g>`,
    `${homeButton()}<button class="toy spray" data-do="water" hidden>${svg(DROP, '-34 -34 68 72')}물</button>`, '255 40 790 980');
  const $ = s => root.querySelector(s), over = $('[data-over]');
  over.innerHTML = SPOTS.map(([x, dy], i) => `<g data-mud="${i}" transform="translate(${NOSE + x} ${y + dy})"><circle r="62" fill="transparent"/><path d="M-36 4q-8-26 14-28 12-20 30-4 30 0 24 24 8 26-20 26-20 18-34 0-20 2-14-18z" fill="#5f4028"/></g>`).join('');
  t.later(300, () => showWord('비누'));
  const suds = `<g fill="#fff" ${INKED}><circle cx="-24" r="24"/><circle cx="16" cy="-16" r="30"/><circle cx="26" cy="20" r="20"/></g>`;
  function rub(e) {
    if (step || (e.type === 'pointermove' && !e.buttons)) return;
    const mud = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-mud]');
    if (!mud) return;
    mud.removeAttribute('data-mud'); mud.innerHTML = suds; mud.dataset.foam = ''; pop();
    if (over.querySelector('[data-mud]')) return;
    step = 1; J.touch('비누');
    t.later(500, () => { const b = $('.spray'); b.hidden = false; b.classList.add('call'); say('물'); });
  }
  function water() {
    if (step !== 1) return;
    step = 2; $('.spray').hidden = true; splash(); showWord('물'); J.touch('물');
    $('[data-rain]').innerHTML = Array.from({ length: 34 }, (_, i) => `<g transform="translate(${320 + (i * 137) % 660} 210)"><g class="rain" style="animation-delay:${(i * 53) % 900}ms">${DROP}</g></g>`).join('');
    over.querySelectorAll('[data-foam]').forEach((f, i) => t.later(500 + i * 130, () => { f.remove(); pop(); }));
    t.later(2100, () => {
      $('[data-rain]').innerHTML = '';
      over.innerHTML = SPOTS.filter((_, i) => i % 2 === 0).map(([x, dy], i) => `<g transform="translate(${NOSE + x} ${y + dy - 30}) scale(1.5)"><g class="twinkle" style="animation-delay:${i * 120}ms"><g transform="translate(-24 -23)">${icon.별}</g></g></g>`).join('');
      hooray(); showWord('반짝'); J.touch('반짝'); J.earn(1);
    });
    t.later(3900, () => { over.innerHTML = ''; whistle(); $('.leaving').animate([{ transform: 'none' }, { transform: 'translateX(1900px)' }], { duration: 1900, easing: 'ease-in', fill: 'forwards' }); });
    t.later(5700, () => { state.depart = true; go('village'); });
  }
  root.onpointerdown = root.onpointermove = rub;
  root.onclick = e => { const b = e.target.closest('[data-do]'), thing = e.target.closest('[data-tap=thing]'); if (b?.dataset.do === 'water' || (thing && step === 1)) water(); else if (b) go('village'); else if (thing) showWord('물', e.clientX, e.clientY); };
  return () => { t.clear(); root.onclick = root.onpointerdown = root.onpointermove = null; };
}
