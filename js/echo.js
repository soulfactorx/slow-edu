import { settings, save } from './store.js';
import { echo } from './sound.js';
import { icon, svg } from './art.js';
import { replay } from './ui.js';

const can = () => settings.echo && navigator.mediaDevices && window.MediaRecorder;
export const earButton = wrap => can() ? `<div class="${wrap}"><div></div><div><button class="toy ear" data-do="ear">${svg(icon.ear)}듣기</button></div></div>` : '';
let active = false;
export async function listen(button, mouth) {
  if (active) return;
  active = true;
  try { await echo(s => { button.classList.toggle('live', s === 'live'); if (s === 'play' && mouth) replay(mouth, 'chew'); }); }
  catch (e) { if (['NotAllowedError', 'NotFoundError'].includes(e.name)) { settings.echo = false; save(); button.remove(); } }
  finally { active = false; }
}
