// progress.js의 규칙을 이 기기의 기록과 잇는다.
import { settings, save, today } from './store.js';
import * as rules from './progress.js';
import { PLACES, wordOf } from './words.js';
import { makeAsk } from './ask.js';

export const p = () => settings.progress ??= rules.fresh(settings.choices > 2 ? 1 : 0);
const listeners = new Set();
export const onJourney = f => listeners.add(f);
const done = r => { save(); listeners.forEach(f => f()); return r; };

export const touch = w => done(rules.touch(p(), w));
export const earn = n => done(rules.earn(p(), n));
export const visit = name => { const v = rules.day(p(), today()).visits; v[name] = (v[name] || 0) + 1; save(); };
export const spend = (name, min) => { const d = rules.day(p(), today()); d.min += min; (d.time ??= {})[name] = (d.time[name] || 0) + min; save(); };
export const openGift = () => done(rules.openGift(p(), today()));
export const nudge = (name, by) => done(rules.setLevel(p(), name, rules.levelOf(p(), name) + by, today()));
export const fillGift = () => done(rules.earn(p(), 99));
export const reset = () => { settings.progress = rules.fresh(); done(); };
export const change = patch => { Object.assign(p(), patch); done(); };
export const opened = kind => rules.opened(p(), kind);
export const judgeBells = alone => done(rules.judge(p(), 'bells', [], alone, today()));

/** 지금 수준에 맞는 부탁을 만든다. most는 남은 칸 수. */
export function ask(name, { previous, most = 2 } = {}) {
  const step = rules.LADDER[rules.levelOf(p(), name)], key = i => wordOf(name, i);
  const a = makeAsk(rules.pool(p(), name), { ...step, need: Math.min(step.need, most), previous, weight: i => rules.weight(p(), key(i)) });
  // 처음 부탁받는 낱말은 어려운 단계에서도 그림과 글자를 함께 보여 준다.
  const seen = a.targets.every(i => { const s = p().words[key(i)]; return s && s.right + s.wrong > 0; });
  return { ...a, play: name, picture: step.picture || !seen, label: step.label || !seen };
}
export const free = (name, n) => makeAsk(rules.pool(p(), name), { n, need: 1, weight: () => 1 }).choices;
export const finish = a => done(rules.judge(p(), a.play, a.targets.map(i => wordOf(a.play, i)), a.misses === 0, today()));
export const wrong = (a, item) => { rules.mixUp(p(), wordOf(a.play, a.left[0]), wordOf(a.play, item)); save(); };
export const abandon = a => { if (a && !a.over) { rules.leftAsk(p(), a.play, today()); save(); } };
export { PLACES };
