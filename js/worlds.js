// 탈것마다 다른 풍경. 터널은 모두 같은 자리(x=1300)에 있어서, 터널 안에서 다른 세상으로 이어진다.
import { sky, ground, world, LOOP, HOUSES, TUNNEL, house, cloud, mountain, tunnel, items, scenery } from './art.js';

const INK = '#23303a', line = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const tap = (word, art) => `<g data-tap="thing" data-word="${word}">${art}</g>`;
const on = (y, art) => `<g transform="translate(0 ${y})">${art}</g>`;
const skyOf = (a, b) => sky.replaceAll('#7fcbe0', a).replaceAll('#ffe2c4', b);
const groundOf = (a, b) => ground.replace('#f7fbfd', a).replace('#dbeaf0', b);
const grid = (x, y, cols, rows, w, h, dx, dy, fill) => Array.from({ length: cols * rows }, (_, i) => `<rect x="${x + i % cols * dx}" y="${y + (i / cols | 0) * dy}" width="${w}" height="${h}" rx="3" fill="${fill}" ${line}/>`).join('');
const board = (y, text, w = 120) => `<rect x="${-w / 2}" y="${y}" width="${w}" height="50" rx="8" fill="#fff4dc" ${line}/><text y="${y + 37}" font-size="34">${text}</text>`;

const tree = s => tap('나무', on(566, `<g transform="scale(${s})"><path d="M-12 0v-80h24V0z" fill="#8a5a35" ${line}/><path d="M0-210c40-10 66 20 58 46 30 14 22 66-18 66h-80c-40 0-48-52-18-66-8-26 18-56 58-46z" fill="#5fae4b" ${line}/></g>`));
const art = {
  빌딩: tap('빌딩', on(562, `<path d="M-90 0v-330H90V0z" fill="#8fb7e0" ${line}/>${grid(-66, -250, 3, 4, 34, 34, 49, 52, '#fff1b8')}<path d="M-20 0v-36h40V0z" fill="#3b4750" ${line}/>${board(-318, '빌딩')}`)),
  가게: tap('가게', on(562, `<path d="M-130 0v-150H130V0z" fill="#ffe2c4" ${line}/><path d="M-110 0v-90h70V0z" fill="#8a5a35" ${line}/><rect x="-20" y="-90" width="130" height="62" fill="#dff4fb" ${line}/>${items.사과 && `<g transform="translate(20 -56) scale(.5)">${items.사과}</g><g transform="translate(74 -56) scale(.5)">${items.빵}</g>`}${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${-150 + i * 50}-150h50l-4 44h-42z" fill="${i % 2 ? '#fff' : '#d93a2b'}" ${line}/>`).join('')}${board(-206, '가게')}`)),
  병원: tap('병원', on(562, `<path d="M-130 0v-210H130V0z" fill="#fff" ${line}/>${grid(-106, -126, 4, 1, 36, 40, 59, 0, '#bfe6f2')}<path d="M-28 0v-62h56V0z" fill="#58b3dc" ${line}/><path d="M-12-286h24v24h24v24h-24v24h-24v-24h-24v-24h24z" fill="#d93a2b" ${line}/>${board(-196, '병원')}`)),
  학교: tap('학교', on(562, `<path d="M-170 0v-150h340V0z" fill="#e58a6a" ${line}/><path d="M-60-150v-60L0-256l60 46v60z" fill="#e58a6a" ${line}/><circle cy="-186" r="22" fill="#fff" ${line}/><path d="M0-200v14h10" fill="none" ${line}/>${grid(-150, -116, 2, 2, 34, 32, 50, 50, '#fff1b8')}${grid(66, -116, 2, 2, 34, 32, 50, 50, '#fff1b8')}<path d="M-26 0v-60h52V0z" fill="#8a5a35" ${line}/>${board(-136, '학교')}`)),
  풍차: tap('풍차', on(562, `<path d="M-60 0l26-190h68L60 0z" fill="#fff4dc" ${line}/><path d="M-44-186Q0-250 44-186z" fill="#d93a2b" ${line}/><path d="M-18 0v-54h36V0z" fill="#8a5a35" ${line}/><g transform="translate(0 -180)"><g class="sails">${[0, 90, 180, 270].map(a => `<path d="M-6-8h40v-110h-40z" transform="rotate(${a})" fill="#fff" ${line}/>`).join('')}<circle r="10" fill="${INK}"/></g></g>`)),
  성: tap('성', on(562, `<path d="M-120 0v-130h240V0z" fill="#dcc8ea" ${line}/><path d="M-160 0v-210h70V0zM90 0v-210h70V0zM-40-130v-110h80v110z" fill="#efe2f6" ${line}/><path d="M-174-206l49-90 49 90zM76-206l49-90 49 90zM-56-236L0-340l56 104z" fill="#8a5bb0" ${line}/><path d="M-34 0v-50a34 34 0 0 1 68 0V0z" fill="#8a5a35" ${line}/><path d="M0-340v-40l34 12-34 12" fill="#f2c14b" ${line}/>`)),
  풍선: tap('풍선', on(562, `<path d="M0 0Q-50-110-60-190M0 0q6-120 4-230M0 0q50-110 66-180" fill="none" stroke="${INK}" stroke-width="3"/>${[[-62, -236, '#d93a2b'], [6, -280, '#f2c14b'], [70, -226, '#3b78b8']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><ellipse rx="38" ry="46" fill="${c}" ${line}/><path d="M-16-18q4-12 14-14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`).join('')}`)),
  천막: tap('천막', on(562, `<path d="M-130 0v-110h260V0z" fill="#fff" ${line}/><path d="M-130 0v-110h52V0zM-26 0v-110h52V0zM78 0v-110h52V0z" fill="#d93a2b"/><path d="M-130 0v-110h260V0z" fill="none" ${line}/><path d="M-160-106L0-226l160 120z" fill="#f2c14b" ${line}/><path d="M0-226v-44l36 14-36 14" fill="#3b78b8" ${line}/><path d="M-26 0q26-40 26-90 0 50 26 90z" fill="${INK}"/>`)),
  사탕: tap('사탕', on(562, `${[[-50, 1, '#f08fb0'], [54, .8, '#58b3dc']].map(([x, s, c]) => `<g transform="translate(${x} 0) scale(${s})"><path d="M0 0v-140" stroke="#fff" stroke-width="14"/><circle cy="-190" r="58" fill="${c}" ${line}/><path d="M0-190q20-16 24 8t-34 22-34-46 64-24 34 62" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g>`).join('')}`)),
  섬: tap('섬', on(560, `<path d="M-170 30q30-76 170-76t170 76z" fill="#f2d79a" ${line}/><path d="M-10-40q-6-90 30-150" fill="none" stroke="#8a5a35" stroke-width="18" stroke-linecap="round"/><path d="M20-190q-70-50-110 10 60-20 110-10zM20-190q10-80 80-60-50 20-80 60zM20-190q80-10 90 50-40-40-90-50zM20-190q-50 20-50 80 20-50 50-80z" fill="#5fae4b" ${line}/>`)),
  고래: tap('고래', on(520, `<path d="M-30-130q-40-50-70-20M-30-130q30-50 66-24M-30-130v46" fill="none" stroke="#dff4fb" stroke-width="12" stroke-linecap="round"/><path d="M-150 40q-10-124 110-124 90 0 130 74 20-4 30-50 10-26 44-30-4 22-8 34 22 4 32 26-40 16-56 8-10 50-40 62z" fill="#3b78b8" ${line}/><path d="M-146 20q60 20 150 20H-148z" fill="#dff4fb"/><circle cx="-100" cy="-12" r="7" fill="${INK}"/>`)),
  지구: tap('지구', on(300, `<circle r="120" fill="#58b3dc" ${line}/><path d="M-80-60q30-40 70-30 20 30-10 50-10 40-40 30-30-10-20-50zM20 10q40-20 70 10 0 50-50 70-30-30-20-80z" fill="#5fae4b" ${line}/><path d="M-90 40q30 6 40 40-30-10-40-40z" fill="#5fae4b"/>`)),
  토성: tap('토성', on(330, `<path d="M-150 40Q0-60 150-40" fill="none" stroke="#d99a2b" stroke-width="16"/><circle r="82" fill="#f2c98a" ${line}/><path d="M-78-20q80 24 156 0M-76 26q76 24 152 0" fill="none" stroke="#d9a25a" stroke-width="10"/><path d="M-150 40Q-20 90 150-40" fill="none" stroke="#f2c14b" stroke-width="18" stroke-linecap="round"/>`)),
  로봇: tap('로봇', on(480, `<path d="M0-150v-30" ${line}/><circle cy="-186" r="10" fill="#d93a2b" ${line}/><rect x="-56" y="-150" width="112" height="84" rx="18" fill="#c9d3d8" ${line}/><circle cx="-22" cy="-112" r="13" fill="#58b3dc" ${line}/><circle cx="22" cy="-112" r="13" fill="#58b3dc" ${line}/><path d="M-20-84h40" ${line}/><rect x="-46" y="-60" width="92" height="90" rx="12" fill="#8ea7ad" ${line}/><path d="M-46-40l-40-40M46-40l40 30" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M-24 30v40M24 30v40" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><circle cy="-18" r="14" fill="#f2c14b" ${line}/>`)),
  별: tap('별', on(260, `<path d="M0-80l24 50 54 8-40 38 10 54L0 44l-48 26 10-54-40-38 54-8z" fill="#f2c14b" ${line}/><circle cx="-16" cy="-4" r="6" fill="${INK}"/><circle cx="16" cy="-4" r="6" fill="${INK}"/><path d="M-12 14q12 12 24 0" fill="none" ${line}/>`)),
  달: tap('달', on(250, `<g transform="scale(2.2)">${items.달}</g>`)),
  새: scenery.새, 꽃: scenery.꽃, 집: scenery.집, 차: scenery.차, 등대: scenery.등대, 배: scenery.배, 연: scenery.연,
};
for (const w of ['소', '양', '말']) art[w] = tap(w, on(562, `<g transform="translate(0 -96) scale(1.7)">${items[w]}</g><path d="M-140-70h280M-140-34h280M-110 0v-90M0 0v-90M110 0v-90" stroke="#fff4dc" stroke-width="14"/><path d="M-140-77h280" stroke="${INK}" stroke-width="3"/>`));

const blocks = (x, c) => ({ x, w: 900, art: tap('도시', `<path d="M-320 540V330h110v-90h100v140h80V180h120v130h90v-70h110v300z" fill="${c}"/>${Array.from({ length: 24 }, (_, i) => `<rect x="${-300 + (i * 83) % 560}" y="${400 + (i % 4) * 30}" width="14" height="14" fill="#fff1b8" opacity=".7"/>`).join('')}`) });
const ferris = x => ({ x, w: 700, art: tap('바퀴', `<path d="M0 290L-110 530M0 290l110 240" stroke="#8a5bb0" stroke-width="16"/><circle cy="290" r="170" fill="none" stroke="#f08fb0" stroke-width="12"/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, px = 170 * Math.cos(a), py = 290 + 170 * Math.sin(a); return `<path d="M0 290L${px.toFixed(0)} ${py.toFixed(0)}" stroke="#f08fb0" stroke-width="7"/><circle cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" r="26" fill="${['#f2c14b', '#58b3dc', '#d93a2b', '#4b9e5e'][i % 4]}" stroke="#fff" stroke-width="5"/>`; }).join('')}`) });
const hill = (x, w, h, c) => ({ x, w: 1100, art: tap('산', `<path d="M${-w} 540Q${-w * .5} ${540 - h} 0 ${540 - h}T${w} 540z" fill="${c}"/>`) });
const isle = (x, w, c) => ({ x, w: 700, art: tap('섬', `<path d="M${-w} 506q${w * .5}-120 ${w}-110t${w} 110z" fill="${c}"/>`) });
const dots = x => ({ x, w: 900, art: `<g fill="#ffe9a0" pointer-events="none">${Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 173) % 800 - 400}" cy="${(i * 211) % 1500 - 400}" r="${2 + i % 4}"/>`).join('')}</g>` });

const island = '<path d="M-210 590q20-44 210-44t210 44z" fill="#f2d79a" stroke="#23303a" stroke-width="5"/>';
const rock = '<path d="M-200 556q200-26 400 0-20 100-200 104T-200 556z" fill="#a79bb8" stroke="#23303a" stroke-width="5"/><ellipse cx="-70" cy="600" rx="30" ry="12" fill="#8a7d9e"/><ellipse cx="60" cy="620" rx="22" ry="9" fill="#8a7d9e"/>';
const cave = (word, body, cap) => tunnel.replaceAll('#8ea7ad', body).replaceAll('#f7fbfd', cap).replaceAll('터널', word);

/** 역 640, 터널 1300~2300, 곰 2640, 영화 4420을 뺀 자리 */
const SPOTS = [130, 1020, 3030, 3400, 3780, 4060, 4800, 5200];
const WORLDS = {
  bus: { sky: ['#9fd3ee', '#fdf1dc'], land: ['#cfd8d2', '#b8c4be'], far: [blocks(200, '#9db4c6'), blocks(980, '#89a3b8'), blocks(1700, '#9db4c6')], things: ['나무', '가게', '빌딩', '병원', '나무', '학교', '집', '나무'], front: cave('터널', '#9aa5ab', '#7fb36a'), gifts: true },
  car: { sky: ['#8fd4ec', '#fff3cf'], land: ['#b5d98a', '#8cc46a'], far: [hill(200, 460, 210, '#9ccf86'), hill(1000, 520, 280, '#86bf78'), hill(1750, 460, 230, '#9ccf86')], things: ['나무', '꽃', '소', '풍차', '양', '나무', '말', '꽃'], front: cave('터널', '#b39a78', '#7fb36a'), gifts: true },
  coaster: { sky: ['#b9a7e0', '#ffd9e4'], land: ['#a9dca0', '#8cc98a'], far: [ferris(300), hill(1050, 480, 180, '#c9b5e6'), ferris(1750)], things: ['풍선', '사탕', '성', '풍선', '천막', '사탕', '성', '풍선'], front: cave('동굴', '#a487bd', '#f3c6da') },
  boat: { sky: ['#8fd8f0', '#fff0d0'], far: [isle(200, 260, '#9fd0b0'), isle(1000, 330, '#8bc2a6'), isle(1750, 240, '#9fd0b0')], things: ['새', '섬', '고래', '배', '등대', '새', '섬', '고래'], front: cave('동굴', '#7d95a5', '#8fc7a0'), base: island },
  rocket: { sky: ['#1b2350', '#3b2a66'], far: [dots(300), dots(1070), dots(1840)], things: ['별', '달', '지구', '로봇', '별', '토성', '로봇', '달'], front: cave('동굴', '#7a6c94', '#b7a6d6'), base: rock, space: true },
};
const sea = '<path d="M-400 500h2080v1400H-400z" fill="#58b3dc"/>';

/** 집을 섬이나 돌 위에 세운다. 우주에서는 로켓에 가리지 않게 띄운다. */
const stand = (w, art) => !w?.base ? art : w.space ? on(-150, w.base + art) : w.base + art;

/** 세차는 처음부터 있다. things는 선물로 열린 풍경과 놀이터, places는 그중 놀이터. 바다와 우주에는 놀이터만 섬이나 돌 위에 놓는다. */
export function worldOf(kind, things, places, locked = false) {
  const w = WORLDS[kind], found = !w || w.gifts ? things : places;
  const near = !w ? [...world.near] : [
    ...w.things.map((t, i) => ({ x: SPOTS[i], w: 420, art: t === '나무' ? tree(.9 + i % 3 * .15) : art[t] })),
    ...[[640, '#f2c14b', '역', 'load', `<g transform="translate(196 -40) scale(.9)">${items.사과}</g>`], [2640, '#d98e6a', '곰', 'bear', ''], [4420, '#b9566a', '영화', 'cinema', '']].map(([x, ...h]) => ({ x, w: 420, art: stand(w, house(0, ...h)) })),
  ];
  let x = LOOP + 60;
  const wash = `<g transform="translate(0 -270)" fill="#dff4fb" ${line}><circle cx="-24" cy="6" r="20"/><circle cx="8" cy="-14" r="28"/><circle cx="38" cy="10" r="15"/></g>`;
  near.push({ x, w: 420, art: stand(w, house(0, ...HOUSES.wash, 'wash', wash)) }); x += 520;
  for (const id of found) { near.push({ id, x, w: 420, art: HOUSES[id] ? stand(w, house(0, ...HOUSES[id], id, '')) : scenery[id] }); x += 520; }
  // 다음에 열릴 놀이터는 선물로 싸여 있다.
  if (locked) { near.push({ x, w: 420, art: stand(w, `<g transform="translate(0 560)" data-tap="locked" data-word="선물"><path d="M-110 0v-130h220V0z" fill="#8a5bb0" ${line}/><path d="M-130-130h260v-46h-260z" fill="#b79ad0" ${line}/><path d="M-18 0v-176h36V0z" fill="#f2c14b" ${line}/><path d="M0-176q-80-80-84-24t84 24q80 32 84-24t-84 24" fill="none" stroke="#f2c14b" stroke-width="20"/><text x="-62" y="-42" font-size="76" style="fill:#fff">?</text><text x="64" y="-42" font-size="76" style="fill:#fff">?</text></g>`) }); x += 520; }
  const stages = near.flatMap(n => { const id = n.art.match(/data-tap="(?!thing|locked)(\w+)"/)?.[1]; return id ? [{ id, x: n.x }] : []; }).sort((a, b) => a.x - b.x);
  const layers = !w ? { clouds: world.clouds, far: world.far, near, front: world.front } : { clouds: w.space ? [] : world.clouds, far: w.far, near, front: [{ x: 1300, w: TUNNEL * 2, art: w.front }] };
  return { layers, loop: x, stages, space: !!w?.space, sky: w ? skyOf(...w.sky) : sky, ground: !w ? ground : w.land ? groundOf(...w.land) : w.space ? '<path d="M-400 790h2080v1200H-400z" fill="#3b2a66"/>' : sea };
}

/** 롤러코스터 길의 높이. 터널과 처음 부분은 평평하다. */
const HILL = 900, FIRST = 2650;
export function rise(x, loop) {
  const at = ((x % loop) + loop) % loop - FIRST, n = Math.floor(at / HILL);
  if (at < 0 || n >= Math.floor((loop - FIRST) / HILL)) return 0;
  return (1 - Math.cos(at / HILL * 2 * Math.PI)) / 2 * [150, 230, 110, 200][n % 4];
}
