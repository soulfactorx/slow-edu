import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { pack, unpack } from '../js/backup.js';
import { files, stamped } from '../tools/stamp.mjs';

const clips = [
  { id: 1, name: 'a.mp4', words: ['기차', '눈 와'], blob: new Blob([new Uint8Array([1, 2, 3])], { type: 'video/mp4' }) },
  { id: 2, name: 'b.webm', words: [], box: true, blob: new Blob([new Uint8Array(5000).fill(7)], { type: 'video/webm' }) },
];

test('보관했다가 되살리면 영상, 낱말, 설정이 그대로다', async () => {
  const got = await unpack(pack(clips, { choices: 3 }));
  assert.equal(got.settings.choices, 3);
  for (const [i, c] of got.clips.entries()) {
    assert.deepEqual([c.id, c.name, c.words, c.box, c.blob.type], [clips[i].id, clips[i].name, clips[i].words, !!clips[i].box, clips[i].blob.type]);
    assert.deepEqual(await c.blob.arrayBuffer(), await clips[i].blob.arrayBuffer());
  }
});

test('다른 파일이나 잘린 파일은 받지 않는다', async () => {
  await assert.rejects(unpack(new Blob(['아무 파일'])));
  const whole = pack(clips, {});
  await assert.rejects(unpack(whole.slice(0, whole.size - 10)));
});

test('인터넷 없이 켤 파일 목록이 실제 파일과 같다', () => {
  const root = new URL('../', import.meta.url), js = readdirSync(new URL('js', root), { recursive: true }).filter(f => f.endsWith('.js')).map(f => `js/${f}`);
  assert.deepEqual(files().filter(f => f.startsWith('js/')).sort(), js.sort());
});

test('파일을 고쳤으면 sw.js의 VERSION도 바뀌어 있다 (npm run stamp)', () => {
  assert.equal(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), stamped());
});
