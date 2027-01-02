import { settings } from './store.js';

let ctx;
const audio = () => { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };

function tone(freq, at, length, { type = 'sine', volume = .12, to = freq } = {}) {
  const c = audio(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volume, t + .03);
  g.gain.exponentialRampToValueAtTime(.001, t + length);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + length);
}
const quiet = play => () => { try { play(); } catch { /* 소리가 없어도 놀이는 계속 */ } };
export const whistle = quiet(() => [0, .38].forEach((at, i) => [523, 659, 784].forEach(f => tone(f, at, i ? .8 : .28, { type: 'triangle', volume: .07 }))));
export const chug = quiet(() => tone(95, 0, .09, { type: 'square', volume: .025, to: 55 }));
export const pop = quiet(() => tone(420, 0, .12, { to: 780 }));
export const thud = quiet(() => tone(190, 0, .16, { volume: .2, to: 70 }));
/** 별을 모을 때마다 조금씩 높아진다. */
export const pling = n => quiet(() => { tone(587 * 2 ** (n / 6), 0, .3, { type: 'triangle', volume: .13 }); tone(1174 * 2 ** (n / 6), .07, .3, { volume: .06 }); })();
export const hop = quiet(() => tone(260, 0, .22, { type: 'triangle', to: 620 }));
export const boing = quiet(() => [0, .12, .24].forEach((t, i) => tone(200 + i * 90, t, .16, { type: 'triangle', to: 480 + i * 160 })));
export const crash = quiet(() => [0, .05, .1].forEach((t, i) => tone(240 - i * 50, t, .14, { type: 'square', volume: .05, to: 60 })));
export const splash = quiet(() => [0, .1, .2, .3, .4].forEach((t, i) => tone(900 - i * 90, t, .12, { volume: .05, to: 500 })));
/** 탈것마다 다른 경적 */
const horns = {
  train: whistle,
  bus: quiet(() => [0, .26].forEach(t => [311, 392].forEach(f => tone(f, t, .2, { type: 'square', volume: .035 })))),
  car: quiet(() => [0, .2].forEach(t => [440, 554].forEach(f => tone(f, t, .14, { type: 'square', volume: .03 })))),
  coaster: quiet(() => { tone(300, 0, .5, { type: 'triangle', to: 1100 }); tone(1100, .5, .5, { type: 'triangle', to: 400 }); }),
  boat: quiet(() => [131, 165].forEach(f => tone(f, 0, 1.1, { type: 'sawtooth', volume: .07 }))),
  rocket: quiet(() => { tone(120, 0, 1, { type: 'sawtooth', volume: .06, to: 900 }); }),
};
export const horn = kind => horns[kind]();
export const ring = f => quiet(() => { tone(f, 0, 1.3, { volume: .16 }); tone(f * 2.76, 0, .5, { volume: .04 }); })();
export const munch = quiet(() => [0, .28, .56, .84].forEach(t => tone(240, t, .09, { type: 'sawtooth', volume: .05, to: 110 })));
export const giggle = quiet(() => [0, .12, .24, .36].forEach((t, i) => tone(500 + i * 60, t, .1, { type: 'triangle', to: 720 })));
export const hooray = quiet(() => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .3, { type: 'triangle' })));

// 기기의 한국어 목소리를 먼저 쓰고, 없으면 Claude 페이지의 목소리를 쓴다.
let claudeVoice = null;
window.claude?.use?.('tts').then(t => { claudeVoice = t; }).catch(() => {});
const synth = window.speechSynthesis;
synth?.getVoices();
export function say(text) {
  if (!settings.voice) return;
  const english = /^[a-z ]+$/i.test(text), lang = english ? 'en' : 'ko';
  const voice = synth?.getVoices().find(v => v.lang.toLowerCase().startsWith(lang));
  if (!voice && claudeVoice) return void claudeVoice.speak(text, { rate: .85, language: lang }).catch(() => {});
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = english ? 'en-US' : 'ko-KR';
  if (voice) u.voice = voice;
  u.rate = .8; u.pitch = 1.1;
  synth.speak(u);
}

/** 짧게 듣고 조금 높은 소리로 되돌려 준다. 녹음은 저장하지 않는다. */
export async function echo(onState) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  try {
    onState('live');
    const rec = new MediaRecorder(stream), parts = [];
    rec.ondataavailable = e => parts.push(e.data);
    const ended = new Promise(ok => { rec.onstop = ok; });
    rec.start();
    setTimeout(() => rec.state !== 'inactive' && rec.stop(), 2500);
    await ended;
    onState('play');
    const c = audio(), buffer = await c.decodeAudioData(await new Blob(parts, { type: rec.mimeType }).arrayBuffer());
    const source = c.createBufferSource();
    source.buffer = buffer; source.playbackRate.value = 1.3;
    source.connect(c.destination);
    const played = new Promise(ok => { source.onended = ok; });
    source.start();
    await played;
  } finally {
    stream.getTracks().forEach(t => t.stop());
    onState('idle');
  }
}
