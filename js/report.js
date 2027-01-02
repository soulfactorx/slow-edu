// 부모 화면의 학습 기록. 화면용 표와, 복사해서 보낼 글을 만든다.
import { topLevel, describe, levelOf, isKnown, pool, fill, opened } from './progress.js';
import { NAMES } from './words.js';
import { nextGift } from './gift.js';

const date = d => `${+d.slice(5, 7)}월 ${+d.slice(8)}일`, mins = m => m < 1 ? '1분 미만' : `${Math.round(m)}분`;
const sum = (list, f) => list.reduce((n, x) => n + (f(x) || 0), 0);
const rate = (a, n) => n ? `${n}번 중 ${a}번` : '아직 없음';

export function collect(p) {
  const days = Object.entries(p.log).sort().reverse(), week = days.slice(0, 7).map(d => d[1]);
  const asksOf = d => Object.values(d.asks), total = (list, k) => sum(list, d => sum(asksOf(d), a => a[k]));
  const plays = ['drive', 'load', 'bear', ...opened(p, 'place')].map(name => {
    const a = days.map(d => d[1].asks[name]).filter(Boolean);
    return { name, level: levelOf(p, name), top: topLevel(name), text: describe(name, levelOf(p, name)), all: sum(a, x => x.all), alone: sum(a, x => x.alone), left: sum(a, x => x.left) };
  });
  const words = Object.entries(p.words), asked = words.filter(([, s]) => s.right + s.wrong);
  const known = asked.filter(([w]) => isKnown(p, w)).map(w => w[0]);
  const hard = asked.filter(([, s]) => s.wrong >= 2 && s.row < 2).sort((a, b) => b[1].wrong - a[1].wrong);
  const learning = asked.filter(([w]) => !known.includes(w) && !hard.some(h => h[0] === w)).map(w => w[0]);
  const loved = words.filter(w => w[1].touch).sort((a, b) => b[1].touch - a[1].touch).slice(0, 8);
  const mixed = Object.entries(p.mixed).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => [...k.split('>'), n]);
  const time = {};
  days.forEach(([, d]) => Object.entries(d.time || {}).forEach(([k, m]) => { time[k] = (time[k] || 0) + m; }));
  return {
    days, plays, known, hard, learning, loved, mixed, steps: [...p.steps].reverse().slice(0, 10), time: Object.entries(time).sort((a, b) => b[1] - a[1]),
    week: { days: week.length, min: sum(week, d => d.min), all: total(week, 'all'), alone: total(week, 'alone'), left: total(week, 'left') },
    row: d => ({ min: d.min, all: total([d], 'all'), alone: total([d], 'alone'), left: total([d], 'left'), gifts: d.gifts }),
  };
}

export function reportHtml(p, esc) {
  const r = collect(p), none = '<p class="quiet">아직 없습니다.</p>', words = l => l.length ? `<p>${l.map(esc).join(', ')}</p>` : none;
  return `<h3>최근에 논 날 ${r.week.days}일</h3><p>${mins(r.week.min)} 놀았고, 곰의 부탁은 ${r.week.all ? `${r.week.all}번 중 <b>${r.week.alone}번을 혼자</b> 해냈습니다.` : '아직 받지 않았습니다.'}${r.week.left ? ` 부탁을 두고 다른 놀이로 간 적은 ${r.week.left}번입니다.` : ''}</p>
  <p class="quiet">‘혼자’는 첫 번에 맞힌 것입니다. 2개 중 고르기는 우연히도 절반은 맞으니 여러 날을 함께 보세요.</p>
  <h3>지금 수준</h3>${r.plays.map(x => `<div class="level"><p><b>${NAMES[x.name]} ${x.level + 1}단계</b> (모두 ${x.top + 1}단계)<br>${x.text}<br><span class="quiet">혼자 해낸 부탁: ${rate(x.alone, x.all)}</span></p><span class="row"><button data-nudge="${x.name}" data-by="-1" ${x.level ? '' : 'disabled'}>쉽게</button><button data-nudge="${x.name}" data-by="1" ${x.level < x.top ? '' : 'disabled'}>어렵게</button></span></div>`).join('')}
  <p class="quiet">네 번 이어서 혼자 하면 올라가고(종은 두 번), 두 번 이어서 틀리면 내려갑니다. 그대로 두셔도 됩니다.</p>
  <h3>익힌 낱말 ${r.known.length}개</h3>${words(r.known)}
  <h3>배우는 중</h3>${words(r.learning)}
  <h3>어려워하는 낱말</h3>${r.hard.length ? `<p>${r.hard.map(([w, s]) => `${esc(w)} (혼자 ${s.right}번, 도움 ${s.wrong}번)`).join(', ')}</p>` : none}
  <h3>자주 헷갈리는 것</h3>${r.mixed.length ? r.mixed.map(([a, b, n]) => `<p>‘${esc(a)}’ 부탁에 ‘${esc(b)}’ 고름: ${n}번</p>`).join('') : none}
  <h3>스스로 많이 만진 것</h3>${r.loved.length ? `<p>${r.loved.map(([w, s]) => `${esc(w)} ${s.touch}번`).join(', ')}</p>` : none}
  <h3>놀이별 시간</h3>${r.time.length ? `<p>${r.time.map(([k, m]) => `${NAMES[k]} ${mins(m)}`).join(', ')}</p>` : none}
  <h3>수준이 바뀐 때</h3>${r.steps.length ? r.steps.map(s => `<p>${date(s.date)}: ${NAMES[s.play]} ${s.from + 1}단계에서 ${s.to + 1}단계로</p>`).join('') : none}
  <h3>날짜별</h3>${r.days.length ? `<table><tr><th>날짜</th><th>시간</th><th>부탁</th><th>혼자</th><th>새로 나온 것</th></tr>${r.days.slice(0, 14).map(([d, x]) => { const v = r.row(x); return `<tr><td>${date(d)}</td><td>${mins(v.min)}</td><td>${v.all}</td><td>${v.alone}</td><td>${esc(v.gifts.join(', '))}</td></tr>`; }).join('')}</table>` : none}
  <h3>다음 선물</h3><p>${nextGift()}: ${Math.floor(fill(p) * 100)}% 참</p><p class="row"><button data-fill>바로 채우기</button></p>
  <h3>기록 나누기</h3><p>복사해서 Claude에게 붙여 주시면 다음에 무엇을 고칠지 정하는 데 쓸 수 있습니다. 영상과 이름은 들어 있지 않습니다.</p>
  <p class="row"><button data-copy>기록 복사</button><button data-reset>기록 처음으로</button></p><p role="status" data-report></p>`;
}

export function reportText(p) {
  const r = collect(p);
  return [`기차 마을 기록`, `최근에 논 ${r.week.days}일: ${mins(r.week.min)}, 부탁 ${r.week.all}번, 혼자 ${r.week.alone}번, 두고 감 ${r.week.left}번`, '',
    '[수준]', ...r.plays.map(x => `${NAMES[x.name]} ${x.level + 1}/${x.top + 1}단계 (${x.text}), 부탁 ${x.all}, 혼자 ${x.alone}, 두고 감 ${x.left}`), '',
    `[익힌 낱말] ${r.known.join(', ')}`, `[배우는 중] ${r.learning.join(', ')}`, `[어려움] ${r.hard.map(([w, s]) => `${w} 혼자${s.right}/도움${s.wrong}`).join(', ')}`,
    `[헷갈림] ${r.mixed.map(([a, b, n]) => `${a}→${b} ${n}`).join(', ')}`, `[많이 만짐] ${r.loved.map(([w, s]) => `${w} ${s.touch}`).join(', ')}`, `[놀이별 시간] ${r.time.map(([k, m]) => `${NAMES[k]} ${mins(m)}`).join(', ')}`,
    `[수준 변화] ${r.steps.map(s => `${s.date} ${NAMES[s.play]} ${s.from + 1}→${s.to + 1}`).join(', ')}`, `[선물] ${p.gifts}개 열림, 다음 ${nextGift()}`, '',
    '[날짜별] 날짜 | 시간 | 부탁 | 혼자 | 두고 감 | 새로 나온 것', ...r.days.slice(0, 30).map(([d, x]) => { const v = r.row(x); return `${d} | ${mins(v.min)} | ${v.all} | ${v.alone} | ${v.left} | ${v.gifts.join(', ')}`; })].join('\n');
}
