import village from './scenes/village.js';
import stop from './scenes/stop.js';
import bells from './scenes/bells.js';
import bear from './scenes/bear.js';
import cinema from './scenes/cinema.js';
import wash from './scenes/wash.js';
import { parentGate } from './parent.js';
import { countOpen, settings, save } from './store.js';
import { PLACES, nextRide } from './words.js';
import * as J from './journey.js';
import { gifts } from './gift.js';
import { scan } from './library.js';
import { isTall } from './ui.js';
import { allowTurning, canInstall, install, onInstallChange } from './install.js';

const scenes = { village, bear, cinema, bells, wash, ...Object.fromEntries(Object.keys(PLACES).map(id => [id, stop(id)])) }, root = document.getElementById('stage');
const state = { cargo: [] };
let leave = () => {}, name, waiting;

function go(next, delay = 0, turned = false) {
  clearTimeout(waiting);
  if (delay) { waiting = setTimeout(go, delay, next); return; }
  state.turned = next === name && turned;
  leave();
  if (!state.turned) J.visit(next);
  document.body.dataset.scene = name = next;
  root.replaceChildren();
  leave = scenes[next](root, { go, state });
}
if (countOpen()) J.earn(3); // 날마다 처음 켜면 선물이 조금 차 있다.
// 켤 때마다 다른 탈것으로 시작한다.
if (settings.rides || !settings.ride) { settings.ride = settings.ride ? nextRide(settings.ride) : 'train'; save(); }
// 갤러리에서 공유로 들어오면 그 영상을 바로 튼다.
const shared = new URLSearchParams(location.search).has('shared');
if (shared) { state.shared = true; history.replaceState(null, '', './'); }
go(shared ? 'cinema' : 'village');
if (!shared) scan();
parentGate(() => go(name, 0, true));
gifts({ go, state });

// 실제로 논 시간만 센다. 1분 넘게 만지지 않으면 영상이 나올 때만 센다.
let touched = Date.now();
addEventListener('pointerdown', () => { touched = Date.now(); }, true);
setInterval(() => {
  const video = document.querySelector('.screen video'), playing = video && !video.paused;
  if (!document.hidden && !document.querySelector('dialog[open]') && (playing || Date.now() - touched < 60000)) J.spend(name, .25);
}, 15000);

const installKey = document.getElementById('install');
onInstallChange(() => { installKey.hidden = !canInstall(); });
installKey.onclick = install;

allowTurning();
let shape = isTall();
addEventListener('resize', () => { const s = isTall(); if (s !== shape) { shape = s; if (name !== 'cinema') go(name, 0, true); } });
document.addEventListener('contextmenu', e => { if (!e.target.closest('dialog')) e.preventDefault(); });
