import village from './scenes/village.js';
import load from './scenes/load.js';
import bear from './scenes/bear.js';
import cinema from './scenes/cinema.js';
import { parentGate } from './parent.js';
import { countOpen } from './store.js';

const scenes = { village, load, bear, cinema }, root = document.getElementById('stage');
const state = { cargo: [] };
let leave = () => {}, name, waiting;

function go(next, delay = 0) {
  clearTimeout(waiting);
  if (delay) { waiting = setTimeout(go, delay, next); return; }
  leave();
  name = next;
  root.replaceChildren();
  leave = scenes[next](root, { go, state });
}
countOpen();
go('village');
parentGate(() => go(name));

let shape = innerWidth > innerHeight;
addEventListener('resize', () => { const s = innerWidth > innerHeight; if (s !== shape) { shape = s; if (name !== 'cinema') go(name); } });
document.addEventListener('contextmenu', e => { if (!e.target.closest('dialog')) e.preventDefault(); });
