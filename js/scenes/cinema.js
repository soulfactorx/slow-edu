import { sky, ground, rails, train, bear, icon, svg, world } from '../art.js';
import { showWord, replay, esc } from '../ui.js';
import { clips, putClip } from '../store.js';
import { keepStorage } from '../install.js';
import { earButton, listen } from '../echo.js';
import { whistle, hooray } from '../sound.js';

const SAMPLE = { id: 0, words: ['기차', '눈', '구름', '터널', '산', '눈 와', '기차 가'] };
const snow = Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 173) % 1280}" cy="${(i * 97) % 800}" r="${3 + i % 4}"><animateTransform attributeName="transform" type="translate" from="0 -${200 + i % 5 * 40}" to="-60 ${300 + i % 5 * 40}" dur="${3 + i % 4}s" repeatCount="indefinite"/></circle>`).join('');
const film = `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">${sky}<g transform="translate(300 0)">${world.far[0].art}</g><g transform="translate(900 0)">${world.far[1].art}</g><g transform="translate(260 0)">${world.clouds[0].art}</g><g transform="translate(980 0)">${world.clouds[1].art}</g>${ground}${rails}<g transform="translate(0 600)"><g><animateTransform attributeName="transform" type="translate" from="-100 0" to="2300 0" dur="9s" repeatCount="indefinite"/>${train(['사과', '우유', '공'])}</g></g><g transform="translate(700 0)">${world.front[0].art}</g><g fill="#fff" stroke="#a9cfdd">${snow}</g></svg>`;

export default function cinema(root, { go, state }) {
  let list = [], urls = [], alive = true, now = SAMPLE;
  root.innerHTML = `<div class="cinema"><div class="screen"></div><div class="words"></div><div class="reel"></div></div><input type="file" accept="video/*" hidden>`;
  const $ = s => root.querySelector(s), screen = $('.screen'), file = $('input');
  const free = () => { urls.forEach(URL.revokeObjectURL); urls = []; };

  function play(clip) {
    now = clip; state.clip = clip.id;
    if (clip === SAMPLE) screen.innerHTML = film;
    else {
      const v = document.createElement('video');
      v.src = clip.url; v.playsInline = true; v.autoplay = true;
      v.onclick = () => v.paused ? v.play() : v.pause();
      v.onplay = () => $('.again')?.remove();
      v.onended = () => { hooray(); screen.insertAdjacentHTML('beforeend', `<button class="toy again" data-do="again">${svg(icon.again)}또</button>`); };
      v.onerror = () => { screen.innerHTML = `<button class="toy" data-do="add">${svg(icon.film)}다른 영상</button>`; };
      screen.replaceChildren(v);
      v.play().catch(() => screen.insertAdjacentHTML('beforeend', `<button class="toy again" data-do="again">${svg(icon.go.replace('#fff', '#23303a'))}봐</button>`));
    }
    $('.words').innerHTML = `<div class="friend">${svg(bear(0, 0), '-130 -330 260 240')}</div>${clip.words.map(w => `<button data-say="${esc(w)}">${esc(w)}</button>`).join('')}${earButton('')}`;
    root.querySelectorAll('[data-clip]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.clip === clip.id));
  }
  async function refresh(open) {
    list = await clips();
    if (!alive) return;
    free();
    list.forEach(c => { c.url = URL.createObjectURL(c.blob); urls.push(c.url); });
    $('.reel').innerHTML = `<button class="toy" data-do="village">${svg(icon.train)}기차</button><button class="toy" data-do="add">${svg(icon.plus)}내 영상</button><button class="toy" data-clip="0">${svg(icon.train)}눈 기차</button>${list.map((c, i) => `<button class="toy" data-clip="${c.id}"><video src="${c.url}#t=0.5" muted playsinline preload="metadata"></video>${i + 1}</button>`).join('')}`;
    play(list.find(c => c.id === open) || SAMPLE);
  }
  file.onchange = async () => {
    const blob = file.files[0];
    file.value = '';
    if (!blob) return;
    const clip = { id: Date.now(), name: blob.name, blob, words: [] };
    keepStorage();
    await putClip(clip);
    if (alive) refresh(clip.id);
  };
  root.onclick = e => {
    const word = e.target.closest('[data-say]'), b = e.target.closest('[data-do]'), c = e.target.closest('[data-clip]'), thing = e.target.closest('.screen [data-word]');
    const p = [e.clientX, e.clientY];
    if (word) { showWord(word.dataset.say, ...p); const m = $('.friend .mouth'); if (m) replay(m, 'chew'); if (word.dataset.say.startsWith('기차')) whistle(); }
    else if (c) play(list.find(x => x.id === +c.dataset.clip) || SAMPLE);
    else if (thing) showWord(thing.dataset.word, ...p);
    else if (b?.dataset.do === 'add') file.click();
    else if (b?.dataset.do === 'again') screen.querySelector('video').play().catch(() => {});
    else if (b?.dataset.do === 'ear') listen(b, $('.friend .mouth'));
    else if (b) go('village');
  };
  refresh(state.clip);
  return () => { alive = false; free(); root.onclick = null; };
}
