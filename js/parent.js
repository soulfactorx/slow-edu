import { settings, save, clips, putClip, dropClip } from './store.js';
import { parseWords } from './ask.js';
import { esc } from './ui.js';
import { say } from './sound.js';
import { pack, unpack } from './backup.js';
import { keepStorage } from './install.js';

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

async function open(onClose, note = '') {
  const list = await clips();
  const days = Object.entries(settings.days).reverse();
  panel.innerHTML = `<h2 id="panel-title">부모 화면</h2><p>놀이를 바꾸면 바로 적용됩니다. 영상과 기록은 이 기기에만 남습니다.</p>
  <h3>영상에 나오는 낱말</h3>${list.length ? list.map((c, i) => `<div class="clip"><label for="w-${c.id}">${i + 1}번 영상 ${esc(c.name)}</label><input type="text" id="w-${c.id}" data-clip="${c.id}" value="${esc(c.words.join(', '))}" placeholder="기차, 구름, 눈 와" maxlength="160" autocomplete="off"><p><button data-drop="${c.id}">이 영상 빼기</button></p></div>`).join('') : '<p>아직 넣은 영상이 없습니다. 영화 화면의 ‘내 영상’을 눌러 넣어 주세요.</p>'}
  <h3>놀이</h3>${check('voice', '낱말을 소리로 들려주기')}${check('asks', '가끔 부탁하기')}${check('pictures', '부탁에 그림도 보여 주기')}${check('english', '영어도 함께 보여 주기')}
  <label for="s-choices">고를 물건 수<select id="s-choices"><option ${settings.choices === 2 ? 'selected' : ''}>2</option><option ${settings.choices === 3 ? 'selected' : ''}>3</option></select></label>
  ${check('echo', '곰이 소리를 듣고 따라 하기')}<p>마이크를 씁니다. 녹음은 들려준 뒤 지웁니다.</p>
  <p><button data-test>목소리 들어 보기</button></p>
  <h3>보관하기</h3><p>영상, 낱말, 설정을 파일 하나로 저장해 둡니다. 모두 지워졌을 때 그 파일을 고르면 되살아납니다.</p>
  <p class="row"><button data-keep>파일로 보관</button><button data-restore>파일에서 되살리기</button><input type="file" hidden></p><p role="status">${esc(note)}</p>
  <h3>앱을 켠 횟수</h3>${days.map(([d, n]) => `<p>${+d.slice(5, 7)}월 ${+d.slice(8)}일: ${n}번</p>`).join('')}
  <button class="done">놀이로 돌아가기</button>`;
  panel.onchange = async e => {
    const el = e.target;
    if (el.type === 'file') {
      const file = el.files[0];
      if (!file) return;
      let text;
      try { text = await restore(file); } catch { text = '이 파일은 보관 파일이 아니거나 일부가 잘렸습니다.'; }
      open(onClose, text);
      return;
    }
    if (el.dataset.set) settings[el.dataset.set] = el.checked;
    else if (el.id === 's-choices') settings.choices = +el.value;
    else if (el.dataset.clip) { const c = list.find(x => x.id === +el.dataset.clip); c.words = parseWords(el.value); el.value = c.words.join(', '); await putClip(c); }
    save();
  };
  panel.onclick = async e => {
    const drop = e.target.closest('[data-drop]');
    if (drop?.dataset.sure) { await dropClip(+drop.dataset.drop); drop.closest('.clip').remove(); }
    else if (drop) { drop.dataset.sure = 1; drop.textContent = '한 번 더 누르면 뺍니다'; }
    else if (e.target.closest('[data-keep]')) {
      download(pack(await clips(), settings), `train-village-${today()}.train`);
      panel.querySelector('[role=status]').textContent = '다운로드 폴더에 저장했습니다.';
    }
    else if (e.target.closest('[data-restore]')) panel.querySelector('input[type=file]').click();
    else if (e.target.closest('[data-test]')) say('기차');
    else if (e.target.closest('.done')) panel.close();
  };
  panel.onclose = onClose;
  if (!panel.open) panel.showModal();
  if (note) panel.querySelector('[role=status]').scrollIntoView({ block: 'center' });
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
