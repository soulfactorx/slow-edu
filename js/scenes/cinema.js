import { sky, ground, rails, train, bear, icon, svg, world } from '../art.js';
import { showWord, replay, esc } from '../ui.js';
import { clips } from '../store.js';
import { addFiles, scan, boxClip } from '../library.js';
import { earButton, listen } from '../echo.js';
import { whistle, hooray, thud } from '../sound.js';

const SAMPLE = { id: 0, words: ['기차', '눈', '구름', '터널', '산', '눈 와', '기차 가'] };
const snow = Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 173) % 1280}" cy="${(i * 97) % 800}" r="${3 + i % 4}"><animateTransform attributeName="transform" type="translate" from="0 -${200 + i % 5 * 40}" to="-60 ${300 + i % 5 * 40}" dur="${3 + i % 4}s" repeatCount="indefinite"/></circle>`).join('');
const film = `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">${sky}<g transform="translate(300 0)">${world.far[0].art}</g><g transform="translate(900 0)">${world.far[1].art}</g><g transform="translate(260 0)">${world.clouds[0].art}</g><g transform="translate(980 0)">${world.clouds[1].art}</g>${ground}${rails}<g transform="translate(0 600)"><g><animateTransform attributeName="transform" type="translate" from="-100 0" to="2300 0" dur="9s" repeatCount="indefinite"/>${train(['사과', '우유', '공'])}</g></g><g transform="translate(700 0)">${world.front[0].art}</g><g fill="#fff" stroke="#a9cfdd">${snow}</g></svg>`;

export default function cinema(root, { go, state }) {
  let list = [], urls = [], alive = true, needAsk = false, inBox = false, moving = false, now = SAMPLE;
  root.innerHTML = `<div class="cinema"><div class="screen"></div><div class="words"></div><div class="shelf"><div class="tools"></div><div class="reel"></div></div></div><input type="file" accept="video/*" multiple hidden>`;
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
    mark();
  }
  function mark() {
    $('[data-do=out]').toggleAttribute('disabled', now === SAMPLE);
    root.querySelectorAll('[data-clip]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.clip === now.id));
  }
  const thumb = (c, kind) => `<button class="toy" data-${kind}="${c.id}"><video src="${c.url}#t=0.5" muted playsinline preload="metadata"></video>${c.no}</button>`;
  function draw() {
    const boxed = list.filter(c => c.box).reverse(), shown = list.filter(c => !c.box).reverse();
    if (!boxed.length) inBox = false;
    $('.tools').innerHTML = `<button class="toy" data-do="village">${svg(icon.train)}기차</button><button class="toy" data-do="add">${svg(icon.plus)}넣어</button><button class="toy" data-do="out">${svg(icon.minus)}빼</button>${boxed.length ? `<button class="toy" data-do="box" aria-pressed="${inBox}">${svg(icon.box)}상자</button>` : ''}${needAsk ? `<button class="toy" data-do="scan">${svg(icon.again)}새 영상</button>` : ''}`;
    $('.reel').classList.toggle('inbox', inBox);
    $('.reel').innerHTML = inBox ? boxed.map(c => thumb(c, 'box')).join('') : `${shown.map(c => thumb(c, 'clip')).join('')}<button class="toy" data-clip="0">${svg(icon.train)}눈 기차</button>`;
  }
  /** 보던 영상이 작아지며 상자로 들어간다. 바로 옆 영상이 이어서 나온다. */
  async function out() {
    if (now === SAMPLE || moving) return;
    moving = true;
    const clip = now, shown = list.filter(c => !c.box), i = shown.indexOf(clip), next = shown[i - 1] || shown[i + 1];
    const v = screen.firstElementChild, a = v.getBoundingClientRect(), b = ($('[data-do=box]') || $('[data-do=out]')).getBoundingClientRect();
    v.pause?.(); screen.style.overflow = 'visible'; screen.style.zIndex = 2;
    await v.animate([{ transform: 'none' }, { transform: `translate(${b.x + b.width / 2 - a.x - a.width / 2}px,${b.y + b.height / 2 - a.y - a.height / 2}px) scale(.06)` }], { duration: 550, easing: 'ease-in', fill: 'forwards' }).finished;
    thud();
    await boxClip(clip, true);
    moving = false; screen.style.overflow = ''; screen.style.zIndex = '';
    if (alive) refresh(next?.id);
  }
  async function back(clip) { hooray(); await boxClip(clip, false); inBox = false; if (alive) refresh(clip.id); }
  async function refresh(open) {
    list = await clips();
    if (!alive) return;
    free();
    list.forEach((c, i) => { c.no = i + 1; c.url = URL.createObjectURL(c.blob); urls.push(c.url); });
    draw();
    play(list.find(c => c.id === open && !c.box) || SAMPLE);
  }
  file.onchange = async () => {
    const files = [...file.files];
    file.value = '';
    if (!files.length) return;
    const { last } = await addFiles(files);
    if (alive) refresh(last);
  };
  async function look(ask) {
    const r = await scan(ask), before = needAsk;
    needAsk = r.state === 'ask';
    if (alive && (r.added || needAsk !== before)) refresh(r.added && ask ? (await clips()).filter(x => !x.box).at(-1)?.id : now.id);
  }
  root.onclick = e => {
    const word = e.target.closest('[data-say]'), b = e.target.closest('[data-do]'), c = e.target.closest('[data-clip]'), boxed = e.target.closest('[data-box]'), thing = e.target.closest('.screen [data-word]');
    const p = [e.clientX, e.clientY];
    if (word) { showWord(word.dataset.say, ...p); const m = $('.friend .mouth'); if (m) replay(m, 'chew'); if (word.dataset.say.startsWith('기차')) whistle(); }
    else if (c) play(list.find(x => x.id === +c.dataset.clip) || SAMPLE);
    else if (thing) showWord(thing.dataset.word, ...p);
    else if (boxed) back(list.find(x => x.id === +boxed.dataset.box));
    else if (b?.dataset.do === 'add') { showWord('넣어', ...p); file.click(); }
    else if (b?.dataset.do === 'out') { showWord('빼', ...p); out(); }
    else if (b?.dataset.do === 'box') { inBox = !inBox; if (inBox) showWord('상자', ...p); draw(); mark(); }
    else if (b?.dataset.do === 'scan') look(true);
    else if (b?.dataset.do === 'again') screen.querySelector('video').play().catch(() => {});
    else if (b?.dataset.do === 'ear') listen(b, $('.friend .mouth'));
    else if (b) go('village');
  };
  (async () => { if (state.shared) { state.shared = false; state.clip = (await clips()).filter(x => !x.box).at(-1)?.id; } await refresh(state.clip); look(false); })();
  return () => { alive = false; free(); root.onclick = null; };
}
