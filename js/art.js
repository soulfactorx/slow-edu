import { things, scenery, grounds } from './art-more.js';
import { INKS } from './words.js';

// 직접 그린 그림. 모두 SVG 문자열을 돌려주고, 물건은 가운데가 (0,0)이다.
const INK = '#23303a', line = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

export const items = {
  사과: `<path d="M0-24C-16-40-46-30-44 2c2 30 24 46 44 36 20 10 42-6 44-36 2-32-28-42-44-26z" fill="#e0402f" ${line}/><path d="M0-24q0-16 10-24" fill="none" ${line}/><path d="M8-34q20-20 34-6-16 16-34 6z" fill="#5fae4b" ${line}/><path d="M-28-4q0-14 10-18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  우유: `<path d="M-28-18L-14-44H14L28-18V46H-28z" fill="#fff" ${line}/><path d="M-28-18H28V46H-28z" fill="#fff" ${line}/><path d="M-26 8q13-12 26 0t26 0V44H-26z" fill="#58b3dc"/><path d="M-14-44h28v-10h-28z" fill="#d93a2b" ${line}/>`,
  빵: `<path d="M-46 30V0c-16-22 4-40 24-36h44c20-4 40 14 24 36v30q0 8-8 8h-76q-8 0-8-8z" fill="#d98e43" ${line}/><path d="M-34 26V-2c-10-14 2-24 14-22h40c12-2 24 8 14 22v28z" fill="#ffe3ae"/>`,
  딸기: `<path d="M0 46C-30 30-46 0-36-18q36-20 72 0C46 0 30 30 0 46z" fill="#e63950" ${line}/><path d="M-34-20q16-6 20-20 10 8 14 0 4 8 14 0 4 14 20 20-34 16-68 0z" fill="#5fae4b" ${line}/><g fill="#ffe08a"><circle cx="-16" cy="4" r="3"/><circle cx="2" cy="10" r="3"/><circle cx="18" cy="2" r="3"/><circle cx="-6" cy="26" r="3"/><circle cx="12" cy="24" r="3"/></g>`,
  당근: `<path d="M-38 40C-40 10-20-24 4-26 28-26 30-6 20 6 6 24-16 36-38 40z" fill="#f0842c" ${line}/><path d="M10-24q-6-22 6-28 4 12 6 16 12-16 22-8-4 14-16 20 14 2 14 12-14 6-26-2z" fill="#5fae4b" ${line}/><path d="M-16 4l12 8M-26 22l10 6" ${line} fill="none"/>`,
  공: `<circle r="42" fill="#fff" ${line}/><path d="M0-42a42 42 0 0 1 36 21L0 0z" fill="#d93a2b"/><path d="M36 21A42 42 0 0 1 0 42V0z" fill="#58b3dc"/><path d="M-36 21a42 42 0 0 1 0-42L0 0z" fill="#f2c14b"/><circle r="42" fill="none" ${line}/><circle r="8" fill="#fff" ${line}/>`,
  모자: `<path d="M-34 14C-34-50 34-50 34 14z" fill="#3b78b8" ${line}/><path d="M-44 10h88v20h-88z" fill="#fff" ${line}/><circle cy="-42" r="12" fill="#fff" ${line}/><path d="M-26-6h52" stroke="#fff" stroke-width="8"/>`,
  컵: `<path d="M26-16h10a18 18 0 0 1 0 36H24" fill="none" ${line}/><path d="M-34-30h62l-6 62q-1 8-10 8h-30q-9 0-10-8z" fill="#f2c14b" ${line}/><path d="M-31-4h56" stroke="#fff" stroke-width="10"/>`,
};
Object.assign(items, things);
export const item = (word, x = 0, y = 0, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${items[word]}</g>`;

export const wheel = (x, r = 21) => `<g transform="translate(${x} 0)"><g class="wheel"><circle r="${r}" fill="#3b4750" ${line}/><path d="M0-${r - 5}V${r - 5}M-${r - 5} 0H${r - 5}" stroke="#c9d3d8" stroke-width="5"/></g></g>`;
const COUNTS = ['하나', '둘', '셋', '넷', '다섯'];
/** 짐칸에 실린 것. 물고기는 수가 다 보이게 조금 위에 싣는다. */
export const cargoArt = (word, i) => COUNTS.includes(word) ? item(word, WAGONS[i], -124, .9) : item(word, WAGONS[i], -92, .9);
/** 기차의 바퀴 중심이 y=0, 맨 앞이 x=0이고 왼쪽으로 이어진다. */
export const WAGONS = [-315, -475, -635];
export function train(cargo = [], colors = []) {
  const wagon = (x, i) => `<path d="M${x + 66} -18h28" ${line}/><g data-wagon="${i}">${cargo[i] ? cargoArt(cargo[i], i) : ''}</g><path d="M${x - 68}-74h136l-8 62h-120z" data-part="${i}" fill="${INKS[colors[i]] || ['#f2c14b', '#4b9e8e', '#3b78b8'][i]}" ${line}/><path d="M${x - 56}-44h112" stroke="#fff" stroke-width="6"/>${wheel(x - 38)}${wheel(x + 38)}`;
  return `<g data-tap="train" data-word="기차">${WAGONS.map(wagon).join('')}
  <path d="M-222-18h-30" ${line}/><path d="M-224-10V-138h92v62h94q22 0 22 24v42z" data-part="3" fill="${INKS[colors[3]] || '#d93a2b'}" ${line}/>
  <path d="M-236-138h116v-16h-116z" fill="#7d1f1b" ${line}/><rect x="-206" y="-122" width="54" height="40" rx="6" fill="#fff1b8" ${line}/>
  <path d="M-74-76v-44h-8v-14h44v14h-8v44z" fill="#3b4750" ${line}/><path d="M-118-76v-10q12-18 24 0v10z" fill="#f2c14b" ${line}/>
  <path d="M-132-40h116" stroke="#ffd9b0" stroke-width="7"/><circle cx="-18" cy="-52" r="11" fill="#fff1b8" ${line}/><path d="M-20-8h22l14 22h-46z" fill="#3b4750" ${line}/>
  ${wheel(-188, 27)}${wheel(-118, 27)}${wheel(-54)}</g>`;
}

/** 곰의 발끝이 y=0 */
const at = (word, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${items[word]}</g>`;
export const bear = (x, y, s = 1, { wear = [], asleep = false } = {}) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="bear" data-tap="bear">${wear.includes('망토') ? `<path d="M-50-140H50L120 0H-120z" fill="#8a5bb0" ${line}/>` : ''}
  <path d="M-74 0c-20-90-6-150 74-150s94 60 74 150z" fill="#9a6541" ${line}/><ellipse cy="-54" rx="44" ry="50" fill="#e5bd8d"/>
  <path d="M-58-120q-40 20-44 60M58-120q40 20 44 60" fill="none" stroke="${INK}" stroke-width="38" stroke-linecap="round"/><path d="M-58-120q-40 20-44 60M58-120q40 20 44 60" fill="none" stroke="#9a6541" stroke-width="28" stroke-linecap="round"/>
  <circle cx="-62" cy="-262" r="25" fill="#9a6541" ${line}/><circle cx="62" cy="-262" r="25" fill="#9a6541" ${line}/><circle cx="-62" cy="-260" r="11" fill="#e5bd8d"/><circle cx="62" cy="-260" r="11" fill="#e5bd8d"/>
  <ellipse cy="-208" rx="86" ry="74" fill="#9a6541" ${line}/><ellipse cy="-184" rx="42" ry="33" fill="#f0d3aa"/>
  ${asleep ? `<path d="M-46-222q12 12 24 0M22-222q12 12 24 0" fill="none" ${line}/>` : `<circle cx="-34" cy="-222" r="8" fill="${INK}"/><circle cx="34" cy="-222" r="8" fill="${INK}"/><circle cx="-31" cy="-225" r="2.6" fill="#fff"/><circle cx="37" cy="-225" r="2.6" fill="#fff"/>`}
  <path d="M-12-204h24q-2 13-12 14-10-1-12-14z" fill="${INK}"/><ellipse class="mouth" cy="-172" rx="15" ry="9" fill="#a33a35" ${line}/>
  ${wear.includes('왕관') ? at('왕관', 0, -290, 1.25) : `<path d="M-74-256q74-34 148 0l-8-44q-66-28-132 0z" fill="#2f5d8a" ${line}/><path d="M-78-252q78-36 156 0-78-14-156 0z" fill="${INK}" ${line}/><circle cy="-290" r="11" fill="#f2c14b" ${line}/>`}
  <path d="M-46-134q46 22 92 0l-4 22q-42 16-84 0z" fill="#d93a2b" ${line}/>${wear.includes('리본') ? at('리본', 0, -118, .9) : ''}${wear.includes('안경') ? at('안경', 0, -222, 1.35).replace(/fill="#bfe6f2"/g, 'fill="#bfe6f280"') : ''}</g></g>`;

const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" data-tap="thing" data-word="나무"><path d="M-8 0h16v-26h-16z" fill="#6b4a34"/><path d="M0-170l56 74H32l40 72H-72l40-72h-24z" fill="#2f7a62"/><path d="M0-170l26 34q-14 10-26 0-12 10-26 0zM-40-82q20 12 40 0 20 12 40 0l10 18q-26 12-50 0-24 12-50 0z" fill="#f7fbfd"/></g>`;
export const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" data-tap="thing" data-word="구름"><path d="M-90 30c-50 0-46-58-4-56 6-50 78-58 98-16 40-18 76 14 62 42 34 2 30 30 0 30z" fill="#fff"/></g>`;
export const mountain = (x, w, h, c) => `<g data-tap="thing" data-word="산"><path d="M${x - w} 520L${x} ${520 - h}L${x + w} 520z" fill="${c}"/><path d="M${x} ${520 - h}l${w * .34} ${h * .34}q-${w * .12} ${h * .1}-${w * .2} 0-${w * .1} ${h * .12}-${w * .2} 0-${w * .12} ${h * .1}-${w * .28} 0z" fill="#f7fbfd"/></g>`;
export const house = (x, color, sign, tap, icon) => `<g transform="translate(${x} 560)" data-tap="${tap}" data-word="${sign}"><path d="M-130 0V-150H130V0z" fill="${color}" ${line}/><path d="M-164-142L0-250 164-142z" fill="#f7fbfd" ${line}/><path d="M-30 0v-84h60V0z" fill="#6b4a34" ${line}/><rect x="-106" y="-112" width="50" height="46" fill="#ffe08a" ${line}/><rect x="56" y="-112" width="50" height="46" fill="#ffe08a" ${line}/><rect x="-62" y="-168" width="124" height="50" rx="8" fill="#fff4dc" ${line}/><text y="-132" font-size="36">${sign}</text>${icon}</g>`;
/** 기차를 앞에서 가리는 터널 산. 폭이 기차보다 넓어 완전히 숨었다 나온다. */
export const TUNNEL = 1000;
export const tunnel = `<g data-tap="thing" data-word="터널"><path d="M0 660V430q20-60 90-70 90-150 250-170 190-60 350 60 170 40 220 130 80 20 90 80v200z" fill="#8ea7ad" ${line}/><path d="M92 352q80-150 250-164 190-58 348 60 130 30 192 104-60-20-96 10-50-40-110 0-60-60-130-10-80-50-140 10-70-50-140 0-70-50-174-10z" fill="#f7fbfd"/><path d="M0 660V450q0-26 26-26h24v236zM1000 660V450q0-26-26-26h-24v236z" fill="#5d6b73" ${line}/><path d="M2 500h46M2 550h46M2 600h46M952 500h46M952 550h46M952 600h46" stroke="#c9d3d8" stroke-width="4"/><text x="500" y="420" font-size="64" fill="#fff">터널</text></g>`;

export const LOOP = 5600;
export const HOUSES = { wash: ['#9fd3ee', '세차'], farm: ['#d93a2b', '농장'], paint: ['#b79ad0', '색칠'], bells: ['#f2c14b', '종'], sea: ['#58b3dc', '바다'], abc: ['#8fb7e0', 'ABC'] };
export const world = {
  clouds: [[200, 120, 1], [760, 190, .7], [1250, 100, 1.1], [1750, 170, .8]].map(([x, y, s]) => ({ x, w: 300, art: cloud(0, y, s) })),
  far: [[200, 330, 330, '#7fb0c4'], [760, 400, 420, '#6ba0b8'], [1330, 330, 300, '#7fb0c4'], [1850, 420, 390, '#6ba0b8']].map(([x, w, h, c]) => ({ x, w: 900, art: mountain(0, w, h, c) })),
  near: [
    ...[120, 330, 980, 1900, 2260, 3080, 3260, 3900, 4160, 4700, 5300].map((x, i) => ({ x, w: 240, art: pine(0, 566, .8 + (i % 3) * .2) })),
    { x: 640, w: 420, art: house(0, '#f2c14b', '역', 'load', item('사과', 196, -40, .9)) },
    { x: 2640, w: 420, art: house(0, '#d98e6a', '곰', 'bear', '') },
    { x: 4420, w: 420, art: house(0, '#b9566a', '영화', 'cinema', '') },
  ],
  front: [{ x: 1300, w: TUNNEL * 2, art: tunnel }],
};

export const sky = `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#7fcbe0"/><stop offset=".62" stop-color="#ffe2c4"/></linearGradient></defs><rect x="-400" y="-900" width="2080" height="1000" fill="#7fcbe0"/><rect x="-400" width="2080" height="800" fill="url(#sky)"/>`;
export const ground = `<path d="M-400 520q300-34 640 0t700-6 740 0v1400H-400z" fill="#f7fbfd"/><path d="M-400 640h2080v1300H-400z" fill="#dbeaf0"/>`;
export const rails = `<path d="M-400 634h2080" stroke="#8b6a50" stroke-width="18" stroke-dasharray="26 22" class="ties"/><path d="M-400 624h2080" stroke="#3b4750" stroke-width="8"/>`;
export const station = `<path d="M-400 470h2080v80H-400z" fill="#c98a5b" ${line}/><path d="M-400 470h2080v16H-400z" fill="#f2c14b"/><path d="M-400 96h2080v44H-400z" fill="#7d1f1b" ${line}/>${[120, 640, 1160].map(x => `<path d="M${x - 9} 140h18v330h-18z" fill="#7d1f1b"/>`).join('')}<rect x="560" y="110" width="160" height="62" rx="10" fill="#fff4dc" ${line}/><text x="640" y="155" font-size="42">역</text>`;
export const kitchen = `<rect x="-400" y="-900" width="2080" height="2700" fill="#8ccab9"/><path d="M-400 420h2080v1400H-400z" fill="#d8a067"/><g transform="translate(40 50)"><g ${line}><rect x="150" y="90" width="230" height="200" rx="14" fill="#cdeaf5"/><path d="M265 90v200M150 190h230" fill="none"/></g><path d="M153 262q60-40 110-10 60-30 114 10v24H153z" fill="#fff"/></g><g ${line}><path d="M890 150h260v18H890z" fill="#7d4a2c"/><path d="M930 150v-56h48v56z" fill="#d93a2b"/><circle cx="1060" cy="122" r="27" fill="#f2c14b"/></g><path d="M-400 620h2080v1300H-400z" fill="#a9623a" ${line}/><path d="M-400 620h2080v26H-400z" fill="#f7efe2" ${line}/>`;

export { grounds, scenery };
export const icon = {
  gift: `<rect x="8" y="20" width="32" height="22" fill="#8a5bb0" stroke="${INK}" stroke-width="3"/><rect x="5" y="12" width="38" height="10" fill="#b79ad0" stroke="${INK}" stroke-width="3"/><path d="M24 12v30" stroke="#f2c14b" stroke-width="6"/><path d="M24 12q-14-12-14-4t14 4q14 4 14-4t-14 4" fill="none" stroke="#f2c14b" stroke-width="5"/>`,
  sun: `<circle cx="24" cy="23" r="11" fill="#f2c14b" stroke="${INK}" stroke-width="3"/><path d="M24 2v6M24 38v6M3 23h6M39 23h6M9 8l4 4M35 34l4 4M39 8l-4 4M13 34l-4 4" stroke="#f2a52b" stroke-width="4" stroke-linecap="round"/>`,
  go: '<path d="M14 6l26 18-26 18z" fill="#fff"/>', stop: '<rect x="10" y="8" width="28" height="30" rx="4" fill="#fff"/>',
  whistle: `<path d="M6 16h22l12-8v28l-12-8H6z" fill="#f2c14b" stroke="${INK}" stroke-width="3"/>`,
  비: `<path d="M8 24q-8-14 8-16 6-10 18-4 12 2 8 18z" fill="#dfe6ea" stroke="${INK}" stroke-width="3"/><path d="M14 30l-4 10M25 30l-4 10M36 30l-4 10" stroke="#3b78b8" stroke-width="5" stroke-linecap="round"/>`,
  꽃: `<g fill="#f08fb0" stroke="${INK}" stroke-width="3"><circle cx="24" cy="12" r="8"/><circle cx="35" cy="21" r="8"/><circle cx="31" cy="34" r="8"/><circle cx="17" cy="34" r="8"/><circle cx="13" cy="21" r="8"/></g><circle cx="24" cy="24" r="6" fill="#fff1b8"/>`,
  별: `<path d="M24 3l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 18l14-2z" fill="#f2c14b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  눈: `<path d="M24 4v38M7 13l34 20M41 13L7 33" stroke="#3b78b8" stroke-width="5" stroke-linecap="round"/>`,
  film: `<rect x="4" y="8" width="40" height="30" rx="5" fill="#b9566a" stroke="${INK}" stroke-width="3"/><path d="M20 15l12 8-12 8z" fill="#fff"/>`,
  train: `<path d="M4 34V10h16v10h20v14z" fill="#d93a2b" stroke="${INK}" stroke-width="3"/><circle cx="14" cy="37" r="6" fill="#3b4750"/><circle cx="34" cy="37" r="6" fill="#3b4750"/>`,
  plus: `<circle cx="24" cy="23" r="19" fill="#4b9e8e" stroke="${INK}" stroke-width="3"/><path d="M24 13v20M14 23h20" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  minus: `<circle cx="24" cy="23" r="19" fill="#d93a2b" stroke="${INK}" stroke-width="3"/><path d="M14 23h20" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  box: `<path d="M6 18h36v22H6z" fill="#d98e43" stroke="${INK}" stroke-width="3"/><path d="M6 18L2 8h18l4 10 4-10h18l-4 10z" fill="#f2c14b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  again: `<path d="M38 24a14 14 0 1 1-5-11" fill="none" stroke="${INK}" stroke-width="6"/><path d="M27 15h13V3z" fill="${INK}"/>`,
  ear: `<path d="M14 20a10 10 0 0 1 21 0c0 10-10 10-10 18-2 5-9 4-9-1" fill="#e5bd8d" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
};
export const svg = (art, box = '0 0 48 46') => `<svg viewBox="${box}" aria-hidden="true">${art}</svg>`;
export const face = bear(0, 0, 1);
