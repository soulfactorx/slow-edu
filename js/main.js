import village from './scenes/village.js';
import load from './scenes/load.js';
import bear from './scenes/bear.js';
import cinema from './scenes/cinema.js';
import { parentGate } from './parent.js';
import { countOpen } from './store.js';
import { scan } from './library.js';
import { isTall } from './ui.js';
import { allowTurning, canInstall, install, onInstallChange } from './install.js';

const scenes = { village, load, bear, cinema }, root = document.getElementById('stage');
const state = { cargo: [] };
let leave = () => {}, name, waiting;

function go(next, delay = 0, turned = false) {
  clearTimeout(waiting);
  if (delay) { waiting = setTimeout(go, delay, next); return; }
  leave();
  state.turned = next === name && turned;
  name = next;
  root.replaceChildren();
  leave = scenes[next](root, { go, state });
}
countOpen();
// 갤러리에서 공유로 들어오면 그 영상을 바로 튼다.
const shared = new URLSearchParams(location.search).has('shared');
if (shared) { state.shared = true; history.replaceState(null, '', './'); }
go(shared ? 'cinema' : 'village');
if (!shared) scan();
parentGate(() => go(name));

const installKey = document.getElementById('install');
onInstallChange(() => { installKey.hidden = !canInstall(); });
installKey.onclick = install;

allowTurning();
let shape = isTall();
addEventListener('resize', () => { const s = isTall(); if (s !== shape) { shape = s; if (name !== 'cinema') go(name, 0, true); } });
document.addEventListener('contextmenu', e => { if (!e.target.closest('dialog')) e.preventDefault(); });
