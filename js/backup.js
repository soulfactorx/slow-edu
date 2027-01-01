// 영상, 낱말, 설정을 파일 하나로 묶고 푼다. [표시 8바이트][목록 길이 4바이트][목록 JSON][영상들]
const MARK = 'TRAINBK1';

export function pack(clips, settings) {
  const list = clips.map(({ id, name, words, blob, box }) => ({ id, name, words, box: !!box, type: blob.type, size: blob.size }));
  const head = new TextEncoder().encode(JSON.stringify({ settings, clips: list }));
  const size = new DataView(new ArrayBuffer(4));
  size.setUint32(0, head.length);
  return new Blob([MARK, size, head, ...clips.map(c => c.blob)], { type: 'application/octet-stream' });
}

/** 보관 파일이 아니거나 중간에 잘렸으면 오류를 낸다. */
export async function unpack(file) {
  if (await file.slice(0, 8).text() !== MARK) throw new Error('not a backup');
  const length = new DataView(await file.slice(8, 12).arrayBuffer()).getUint32(0);
  const head = JSON.parse(await file.slice(12, 12 + length).text());
  let at = 12 + length;
  const clips = head.clips.map(({ size, type, id, name, words, box }) => {
    const blob = file.slice(at, at += size, type);
    return { id: Number(id), name: String(name), words: words.map(String), blob, box: !!box };
  });
  if (at !== file.size) throw new Error('truncated');
  return { settings: head.settings, clips };
}
