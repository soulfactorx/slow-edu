import { settings, save, clips, putClip, getFolder } from './store.js';
import { canFolder, connect, disconnect, scan, removeClip, boxClip } from './library.js';
import { parseWords } from './ask.js';
import { esc } from './ui.js';
import { say } from './sound.js';
import { pack, unpack } from './backup.js';
import { keepStorage } from './install.js';
import { reportHtml, reportText } from './report.js';
import * as J from './journey.js';

const panel = document.getElementById('panel'), key = document.getElementById('parent');
const check = (id, label) => `<label for="s-${id}">${label}<input type="checkbox" id="s-${id}" data-set="${id}" ${settings[id] ? 'checked' : ''}></label>`;

const today = () => new Date().toLocaleDateString('sv');
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
/** 보관 파일의 영상을 더하고 낱말과 설정을 되돌린다. 지금 있는 다른 영상은 지우지 않는다. */
async function restore(file) {
  const got = await unpack(file);
  keepStorage();
  let kept = true;
  for (const c of got.clips) kept = await putClip(c) && kept;
  for (const k of Object.keys(settings)) if (k !== 'days' && typeof got.settings?.[k] === typeof settings[k]) settings[k] = got.settings[k];
  for (const [d, n] of Object.entries(got.settings?.days || {})) settings.days[d] = Math.max(settings.days[d] || 0, +n || 0);
  save();
  return `영상 ${got.clips.length}개와 낱말을 되살렸습니다.${kept ? '' : ' 저장 공간이 모자라 이번에만 볼 수 있습니다.'}`;
}

const SCAN = { ok: '새 영상을 모두 확인했습니다.', ask: '폴더를 볼 수 있게 허락해 주세요.', full: '저장 공간이 모자라 일부만 넣었습니다.', lost: '폴더를 열지 못했습니다. 다시 골라 주세요.', none: '' };
const told = r => r ? `${r.added ? `영상 ${r.added}개를 넣었습니다. ` : ''}${SCAN[r.state]}` : '';
let urls = [], tab = 'report';
const TABS = { report: '기록', library: '영상', backup: '설정' };
const part = (id, html) => `<section data-tab="${id}" ${tab === id ? '' : 'hidden'}>${html}</section>`;
async function open(onClose, note = '', at = 'report') {
  tab = at;
  const list = await clips(), folder = canFolder && await getFolder();
  urls.forEach(URL.revokeObjectURL);
  urls = list.map(c => URL.createObjectURL(c.blob));
  const days = Object.entries(settings.days).reverse();
  panel.innerHTML = `<h2 id="panel-title">부모 화면</h2><p>놀이를 바꾸면 바로 적용됩니다. 영상과 기록은 이 기기에만 남습니다.</p>
  <div class="tabs" role="tablist">${Object.entries(TABS).map(([id, name]) => `<button role="tab" data-open="${id}" aria-selected="${tab === id}">${name}</button>`).join('')}</div>
  ${part('report', reportHtml(J.p(), esc))}
  ${part('library', `<h3>영상 넣기</h3><p>영화 화면의 ‘넣어’에서 여러 개를 한꺼번에 고를 수 있습니다. 설치한 뒤에는 갤러리에서 영상을 고르고 공유, 기차 마을을 눌러도 됩니다.</p>
  ${!canFolder ? '' : folder ? `<p><b>${esc(folder.name)}</b> 폴더의 새 영상을 가져옵니다.</p><p class="row"><button data-scan>지금 확인</button><button data-link>폴더 바꾸기</button><button data-unlink>그만 가져오기</button></p>` : '<p>폴더를 한 번 고르면 새 영상을 저절로 가져옵니다. 폴더의 모든 영상이 아이에게 보이니, 보여도 되는 영상만 모은 폴더를 고르세요. 처음에는 최근 20개만 가져옵니다.</p><p class="row"><button data-link>폴더 고르기</button></p>'}
  <p role="status" data-library>${esc(at === 'library' ? note : '')}</p>
  <div class="clip"><label for="s-words">새 영상에 처음 붙일 낱말</label><input type="text" id="s-words" value="${esc(settings.words)}" placeholder="기차, 눈, 터널" maxlength="160" autocomplete="off"></div>
  <h3>영상에 나오는 낱말</h3><p>아이가 ‘빼’를 누른 영상은 지워지지 않고 상자에 들어갑니다. 완전히 지우는 것은 여기서만 됩니다.</p>${list.some(c => c.box) ? '<p class="row"><button data-unbox="all">상자에서 모두 꺼내기</button></p>' : ''}${list.length ? list.map((c, i) => `<div class="clip has"><video src="${urls[i]}#t=0.5" muted playsinline preload="metadata"></video><div><label for="w-${c.id}">${i + 1}번 영상 ${esc(c.name)}${c.box ? ' (상자에 있음)' : ''}</label><input type="text" id="w-${c.id}" data-clip="${c.id}" value="${esc(c.words.join(', '))}" placeholder="기차, 구름, 눈 와" maxlength="160" autocomplete="off"><p>${c.box ? `<button data-unbox="${c.id}">상자에서 꺼내기</button> ` : ''}<button data-drop="${c.id}">완전히 지우기</button></p></div></div>`).reverse().join('') : '<p>아직 넣은 영상이 없습니다. 영화 화면의 ‘넣어’를 눌러 넣어 주세요.</p>'}
`)}
  ${part('backup', `<h3>놀이</h3>${check('voice', '낱말을 소리로 들려주기')}${check('asks', '가끔 부탁하기')}${check('rides', '탈것을 저절로 바꾸기')}${check('english', '영어도 함께 보여 주기')}
  ${check('echo', '곰이 소리를 듣고 따라 하기')}<p>마이크를 씁니다. 녹음은 들려준 뒤 지웁니다.</p>
  <p><button data-test>목소리 들어 보기</button></p>
  <h3>보관하기</h3><p>영상, 낱말, 설정을 파일 하나로 저장해 둡니다. 모두 지워졌을 때 그 파일을 고르면 되살아납니다.</p>
  <p class="row"><button data-keep>파일로 보관</button><button data-restore>파일에서 되살리기</button><input type="file" hidden></p><p role="status" data-backup>${esc(at === 'backup' ? note : '')}</p>
  <h3>앱을 켠 횟수</h3>${days.map(([d, n]) => `<p>${+d.slice(5, 7)}월 ${+d.slice(8)}일: ${n}번</p>`).join('')}`)}
  <button class="done">놀이로 돌아가기</button>`;
  panel.onchange = async e => {
    const el = e.target;
    if (el.type === 'file') {
      const file = el.files[0];
      if (!file) return;
      let text;
      try { text = await restore(file); } catch { text = '이 파일은 보관 파일이 아니거나 일부가 잘렸습니다.'; }
      open(onClose, text, 'backup');
      return;
    }
    if (el.dataset.set) settings[el.dataset.set] = el.checked;
    else if (el.id === 's-words') { settings.words = parseWords(el.value).join(', '); el.value = settings.words; }
    else if (el.dataset.clip) { const c = list.find(x => x.id === +el.dataset.clip); c.words = parseWords(el.value); el.value = c.words.join(', '); await putClip(c); }
    save();
  };
  panel.onclick = async e => {
    const drop = e.target.closest('[data-drop]');
    if (drop?.dataset.sure) { await removeClip(list.find(c => c.id === +drop.dataset.drop)); drop.closest('.clip').remove(); }
    else if (drop) { drop.dataset.sure = 1; drop.textContent = '한 번 더 누르면 지웁니다'; }
    else if (e.target.closest('[data-unbox]')) { for (const c of list) if (c.box && ['all', String(c.id)].includes(e.target.dataset.unbox)) await boxClip(c, false); open(onClose, '상자에서 꺼냈습니다.', 'library'); }
    else if (e.target.closest('[data-link],[data-scan]')) {
      const line = panel.querySelector('[data-library]');
      line.textContent = '영상을 가져오는 중입니다.';
      let r;
      try { r = e.target.closest('[data-link]') ? await connect() : await scan(true); } catch { r = { state: 'lost', added: 0 }; }
      if (panel.open) open(onClose, told(r), 'library');
    }
    else if (e.target.closest('[data-unlink]')) { await disconnect(); open(onClose, '이제 폴더에서 가져오지 않습니다. 넣어 둔 영상은 그대로 있습니다.', 'library'); }
    else if (e.target.closest('[data-keep]')) {
      download(pack(await clips(), settings), `train-village-${today()}.train`);
      panel.querySelector('[data-backup]').textContent = '다운로드 폴더에 저장했습니다.';
    }
    else if (e.target.closest('[data-restore]')) panel.querySelector('input[type=file]').click();
    else if (e.target.dataset.open) {
      tab = e.target.dataset.open;
      panel.querySelectorAll('section').forEach(s => { s.hidden = s.dataset.tab !== tab; });
      panel.querySelectorAll('[role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.open === tab));
      panel.scrollTop = 0;
    }
    else if (e.target.dataset.nudge) { const top = panel.scrollTop; J.nudge(e.target.dataset.nudge, +e.target.dataset.by); await open(onClose); panel.scrollTop = top; }
    else if (e.target.closest('[data-fill]')) { J.fillGift(); panel.close(); }
    else if (e.target.closest('[data-reset]')) {
      const b = e.target;
      if (b.dataset.sure) { J.reset(); await open(onClose); }
      else { b.dataset.sure = 1; b.textContent = '한 번 더 누르면 수준과 선물이 모두 처음으로 돌아갑니다'; }
    }
    else if (e.target.closest('[data-copy]')) {
      const text = reportText(J.p()), line = panel.querySelector('[data-report]');
      try { await navigator.clipboard.writeText(text); line.textContent = '복사했습니다.'; }
      catch { line.innerHTML = `길게 눌러 복사하세요.<textarea readonly>${esc(text)}</textarea>`; line.querySelector('textarea').select(); }
    }
    else if (e.target.closest('[data-test]')) say('기차');
    else if (e.target.closest('.done')) panel.close();
  };
  panel.onclose = () => { urls.forEach(URL.revokeObjectURL); urls = []; onClose(); };
  if (!panel.open) panel.showModal();
  if (note) panel.querySelector(`p[data-${at}]`).scrollIntoView({ block: 'center' });
}

export function parentGate(onClose) {
  let timer;
  const stop = () => { clearTimeout(timer); key.classList.remove('hold'); };
  const start = () => { stop(); key.classList.add('hold'); timer = setTimeout(() => { stop(); open(onClose); }, 3000); };
  key.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach(n => key.addEventListener(n, stop));
  key.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat) start(); });
  key.addEventListener('contextmenu', e => e.preventDefault());
}
