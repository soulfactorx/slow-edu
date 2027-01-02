// 화면 위의 선물 상자. 놀수록 차고, 다 차면 열어서 새로운 것이 나온다.
import { icon, svg, items, scenery, house, HOUSES } from './art.js';
import { vehicle, ride } from './vehicles.js';
import { fill, giftAt } from './progress.js';
import * as J from './journey.js';
import { COLORS, RIDES } from './words.js';
import { shuffle } from './ask.js';
import { say, whistle, hooray, giggle, pop } from './sound.js';
import { replay } from './ui.js';
import { settings, save } from './store.js';

const PICTURES = { wash: '비누', dress: '왕관', sleep: '달', night: '달' };
function picture(g) {
  if (g.kind === 'thing') return svg(scenery[g.id], ['새', '연'].includes(g.id) ? '-140 90 280 300' : '-200 250 400 340');
  if (g.kind === 'place') return svg(house(0, ...HOUSES[g.id], g.id, ''), '-190 290 380 290');
  if (g.kind === 'colors') return svg(`<g transform="translate(0 0)">${vehicle(ride(), [], J.p().colors)}</g>`, '-900 -260 940 340');
  if (g.id === 'spring') return svg(scenery.꽃, '-150 400 300 190');
  return svg(items[PICTURES[g.id]], '-60 -60 120 120');
}

export function gifts({ go, state }) {
  const button = document.getElementById('gift'), reveal = document.getElementById('reveal');
  button.innerHTML = svg(icon.gift);
  const draw = () => { const f = fill(J.p()); button.style.setProperty('--fill', f); button.classList.toggle('ready', f >= 1); };
  J.onJourney(draw); draw();

  button.onclick = () => {
    const g = J.openGift();
    if (!g) { giggle(); replay(button, 'no'); return; }
    if (g.kind === 'colors') J.change({ colors: shuffle(COLORS).slice(0, 4).map(c => c.word) });
    const word = g.kind === 'colors' ? RIDES[ride()].word : g.word || g.id;
    reveal.hidden = false; reveal.onclick = null;
    reveal.innerHTML = `<div class="box">${svg(icon.gift)}</div>`;
    pop(); whistle();
    setTimeout(() => {
      reveal.innerHTML = `<div class="out">${picture(g)}</div><b>${word}</b>`;
      hooray(); say(word);
      const close = setTimeout(next, 6000);
      setTimeout(() => { reveal.onclick = next; }, 700);
      function next() {
        clearTimeout(close); reveal.onclick = null; reveal.hidden = true;
        if (g.kind === 'place') { state.show = g.id; go(g.id); }
        else if (g.kind === 'act') { state.act = g.id; go('bear'); }
        else {
          if (!['train', 'bus', 'car'].includes(ride()) || (g.id === 'spring')) { settings.ride = 'train'; save(); }
          if (g.id === 'night') J.change({ night: true }); if (g.id === 'spring') state.snowing = false; state.show = g.id; go('village');
        }
      }
    }, 1100);
  };
}
export const nextGift = () => { const g = giftAt(J.p().gifts); return g.word || g.id; };
