// 영상을 넣는 길: 직접 고르기, 갤러리에서 공유하기(sw.js), 폴더에서 저절로 가져오기.
import { settings, save, clips, putClip, dropClip, getFolder, putFolder } from './store.js';
import { parseWords, keyOf, pickNew } from './ask.js';
import { keepStorage } from './install.js';

export const canFolder = 'showDirectoryPicker' in window && window.self === window.top;
const FIRST = 20; // 폴더를 처음 이을 때는 최근 것만 가져온다.

/** 고른 영상을 넣고 마지막으로 넣은 영상의 id를 돌려준다. */
export async function addFiles(files, { spare = true } = {}) {
  keepStorage();
  const have = await clips(), keys = new Map(have.map(c => [keyOf(c.name, c.blob.size), c]));
  let id = Math.max(Date.now(), (have.at(-1)?.id || 0) + 1), last = null, added = 0, full = false;
  for (const f of files) {
    const key = keyOf(f.name, f.size);
    if (keys.has(key)) {
      const c = keys.get(key);
      if (c.box) await boxClip(c, false); // 상자에 있던 영상을 다시 고르면 꺼낸다.
      last = c.id;
      continue;
    }
    const clip = { id, name: f.name, blob: f, words: parseWords(settings.words) };
    if (!await putClip(clip, spare)) {
      full = true;
      if (!spare) break;
    }
    keys.set(key, clip); last = id++; added++;
  }
  return { last, added, full };
}

const remember = keys => { settings.seen = [...new Set([...settings.seen, ...keys])].slice(-3000); save(); };
/** 아이가 뺀 영상은 지우지 않고 상자에 넣어 둔다. 낱말도 그대로 남는다. */
export const boxClip = ({ id, name, blob, words }, box) => putClip({ id, name, blob, words, box });
/** 부모가 완전히 지울 때만 쓴다. 지운 영상은 폴더에 남아 있어도 다시 들어오지 않는다. */
export async function removeClip(clip) { remember([keyOf(clip.name, clip.blob.size)]); await dropClip(clip.id); }

async function videos(dir) {
  const list = [];
  for await (const h of dir.values()) {
    if (h.kind !== 'file') continue;
    try { const f = await h.getFile(); if (f.size && (f.type.startsWith('video/') || /\.(mp4|m4v|mov|webm|3gp|mkv)$/i.test(f.name))) list.push(f); } catch { /* 읽지 못하는 파일은 건너뛴다 */ }
  }
  return list;
}

let busy = null;
/** 이어 둔 폴더에서 새 영상을 가져온다. ask는 손으로 눌렀을 때만 true. */
export function scan(ask = false) { return busy ??= work(ask).finally(() => { busy = null; }); }
async function work(ask) {
  const dir = await getFolder();
  if (!dir) return { state: 'none', added: 0 };
  try {
    let allowed = await dir.queryPermission({ mode: 'read' });
    if (allowed !== 'granted' && ask) allowed = await dir.requestPermission({ mode: 'read' });
    if (allowed !== 'granted') return { state: 'ask', added: 0 };
    remember((await clips()).map(c => keyOf(c.name, c.blob.size)));
    const fresh = pickNew(await videos(dir), settings.seen);
    let added = 0;
    for (const f of fresh) {
      const r = await addFiles([f], { spare: false });
      if (r.full) return { state: 'full', added };
      added += r.added;
      remember([keyOf(f.name, f.size)]);
    }
    return { state: 'ok', added };
  } catch { return { state: 'lost', added: 0 }; }
}

/** 폴더를 고르고 최근 영상부터 가져온다. 고르지 않으면 null */
export async function connect() {
  let dir;
  try { dir = await showDirectoryPicker({ id: 'videos', mode: 'read', startIn: 'videos' }); } catch (e) { if (e.name === 'AbortError') return null; throw e; }
  const all = pickNew(await videos(dir), []);
  remember(all.slice(0, Math.max(0, all.length - FIRST)).map(f => keyOf(f.name, f.size)));
  await putFolder(dir);
  return scan();
}
export const disconnect = () => putFolder(null);
