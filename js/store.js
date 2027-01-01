// 설정과 영상은 이 기기의 브라우저에만 저장한다.
import { parseWords } from './ask.js';

const KEY = 'train-village';
const defaults = { voice: true, asks: true, pictures: true, english: false, choices: 2, echo: false, words: '', seen: [], progress: null, ride: '', rides: true, days: {} };
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* 저장소를 못 쓰면 기본값으로 논다 */ }
export const settings = { ...defaults, ...saved };
export function save() { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* 저장하지 못해도 놀이는 계속 */ } }

const pad = n => String(n).padStart(2, '0');
export const today = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
/** 오늘 처음 켰으면 true */
export function countOpen() {
  const day = today(), first = !settings.days[day];
  settings.days[day] = (settings.days[day] || 0) + 1;
  settings.days = Object.fromEntries(Object.entries(settings.days).sort().slice(-14));
  save();
  return first;
}

let opening;
const open = () => opening ??= new Promise((ok, no) => {
  const r = indexedDB.open(KEY, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('clips', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
async function run(mode, work) {
  const db = await open();
  return new Promise((ok, no) => {
    const t = db.transaction('clips', mode), r = work(t.objectStore('clips'));
    t.oncomplete = () => ok(r.result);
    t.onerror = t.onabort = () => no(t.error);
  });
}
const memory = new Map(); // 저장 공간이 없을 때도 지금 켠 동안은 볼 수 있게
export async function clips() {
  let kept = [];
  try { kept = await run('readonly', s => s.getAll()); } catch { /* memory만 사용 */ }
  return [...kept.filter(c => c.id > 0 && !memory.has(c.id)).map(c => ({ ...c, words: c.words || parseWords(settings.words) })), ...memory.values()].sort((a, b) => a.id - b.id);
}
/** 저장되면 true, 이번에만 볼 수 있으면 false */
export async function putClip(clip, spare = true) {
  if (!memory.has(clip.id)) try { await run('readwrite', s => s.put(clip)); return true; } catch { /* 아래로 */ }
  if (spare) memory.set(clip.id, clip);
  return false;
}
// 이어 둔 폴더는 같은 저장소의 -1번 자리에 둔다.
export async function getFolder() { try { return (await run('readonly', s => s.get(-1)))?.dir || null; } catch { return null; } }
export const putFolder = dir => run('readwrite', s => dir ? s.put({ id: -1, dir }) : s.delete(-1));
export async function dropClip(id) {
  memory.delete(id);
  try { await run('readwrite', s => s.delete(id)); } catch { /* 이미 없음 */ }
}
