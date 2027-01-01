// sw.js의 VERSION을 파일 내용에서 만든다.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url), sw = new URL('sw.js', root);
const line = /const VERSION = '[^']*';/;
export function files() { return [...readFileSync(sw, 'utf8').match(/const FILES = \[([^]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]).filter(f => f !== './'); }
export function stamped() {
  const text = readFileSync(sw, 'utf8'), hash = createHash('sha256').update(text.replace(line, ''));
  files().forEach(f => hash.update(f).update(readFileSync(new URL(f, root))));
  return text.replace(line, `const VERSION = '${hash.digest('hex').slice(0, 12)}';`);
}
if (process.argv[1] === new URL(import.meta.url).pathname) writeFileSync(sw, stamped());
