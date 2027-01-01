// 탈것. 모두 기차와 같은 자리에 짐칸 세 개(data-wagon)와 칠할 곳 네 군데(data-part)가 있어 어느 놀이에서나 바꿔 탈 수 있다.
import { train, cargoArt, WAGONS, wheel, rails, svg } from './art.js';
import { INKS, RIDES } from './words.js';
import { settings } from './store.js';

const INK = '#23303a', line = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const GLASS = '#dff4fb';
const paint = (colors, i, base) => `data-part="${i}" fill="${INKS[colors[i]] || base}"`;
const hold = (cargo, i) => `<g data-wagon="${i}">${cargo[i] ? cargoArt(cargo[i], i) : ''}</g>`;
const all = f => WAGONS.map(f).join('');
const lamp = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#fff1b8" ${line}/>`;

const draw = {
  train,
  bus: (cargo, c) => `<path d="M-726-40V-168q0-24 26-24H-40q30 0 40 90v62z" fill="#fff4dc" ${line}/>
    ${all((x, i) => `<rect x="${x - 68}" y="-172" width="136" height="102" rx="10" fill="${GLASS}" ${line}/>${hold(cargo, i)}<path d="M${x - 80}-72h160V-6h-160z" ${paint(c, i, '#4b9e5e')} ${line}/>`)}
    <path d="M-726-72h171V-6h-171z" fill="none"/><path d="M-235-72H4q8 24 4 66H-235z" ${paint(c, 3, '#4b9e5e')} ${line}/>
    <rect x="-216" y="-172" width="88" height="160" rx="8" fill="${GLASS}" ${line}/><path d="M-172-172v160" ${line}/><path d="M-108-172h66q22 6 32 84h-98z" fill="${GLASS}" ${line}/>${lamp(-10, -40)}
    ${wheel(-600, 30)}${wheel(-395, 30)}${wheel(-70, 30)}`,
  car: (cargo, c) => `${all((x, i) => `<path d="M${x + 66}-12h34" ${line}/>${hold(cargo, i)}<path d="M${x - 72}-74h144v44q0 20-20 20h-104q-20 0-20-20z" ${paint(c, i, ['#f2c14b', '#e58a4a', '#6ba8dc'][i])} ${line}/><path d="M${x - 56}-50h112" stroke="#fff" stroke-width="6"/>${wheel(x, 24)}`)}
    <path d="M-232-8v-50q0-14 26-18l34-62q6-10 18-10h66q12 0 20 10l32 58q36 6 36 30v42z" ${paint(c, 3, '#3b78b8')} ${line}/><path d="M-182-78l26-48h32v48zM-108-78v-48h16q8 0 12 8l22 40z" fill="${GLASS}" ${line}/>${lamp(-12, -48)}<path d="M-130-50h20" ${line}/>${wheel(-178, 28)}${wheel(-56, 28)}`,
  coaster: (cargo, c) => `${all((x, i) => `<g data-car="${x}"><path d="M${x + 60}-4h44" ${line}/>${hold(cargo, i)}<path d="M${x - 74}-112q-10 0-8 14l10 88h136q16 0 14-20l-4-44h-112z" ${paint(c, i, ['#f08fb0', '#8a5bb0', '#f2c14b'][i])} ${line}/><path d="M${x - 44}-84q40-22 90 0" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${x - 50}-40h104" stroke="#fff" stroke-width="8"/>${wheel(x - 42, 13)}${wheel(x + 42, 13)}</g>`)}
    <g data-car="-120"><path d="M-226-112q-10 0-8 14l10 88H-30q36-4 36-24-4-46-90-56h-110z" ${paint(c, 3, '#d93a2b')} ${line}/><path d="M-150-78q10-50 60-40l34 46z" fill="${GLASS}" ${line}/><path d="M-210-40h170" stroke="#fff" stroke-width="8"/><path d="M-22-60l6 0" ${line}/>${lamp(-14, -40)}${wheel(-180, 13)}${wheel(-60, 13)}</g>`,
  boat: (cargo, c) => `${all((x, i) => `${hold(cargo, i)}<path d="M${x - 70}-74h140v60h-140z" ${paint(c, i, ['#f2c14b', '#4b9e8e', '#e58a4a'][i])} ${line}/><path d="M${x - 24}-74v60M${x + 24}-74v60" stroke="#fff" stroke-width="5"/>`)}
    <path d="M-170-150v-54h40v54z" fill="#3b4750" ${line}/><path d="M-226-18v-134h134l22 60v74z" ${paint(c, 3, '#d93a2b')} ${line}/><rect x="-206" y="-130" width="42" height="40" rx="6" fill="${GLASS}" ${line}/><path d="M-148-130h44l12 40h-56z" fill="${GLASS}" ${line}/>
    <path d="M-726-20H24q-10 62-66 78H-680q-40-20-46-78z" fill="#2f5d8a" ${line}/><path d="M-712 12H6" stroke="#fff" stroke-width="8"/>`,
  rocket: (cargo, c) => `<g class="flame"><path d="M-730-130q-120 10-150 46 30 34 150 44z" fill="#f2a52b" ${line}/><path d="M-730-106q-62 8-80 22 18 14 80 20z" fill="#fff1b8"/></g><path d="M-700-150l-50-60h110l60 60zM-700-16l-50 60h110l60-60z" fill="#d93a2b" ${line}/><path d="M-738-132h20v96h-20z" fill="#3b4750" ${line}/>
    ${all((x, i) => `<path d="M${x - 80}-158h160v150h-160z" ${paint(c, i, ['#f7fbfd', '#dfe6ea', '#f7fbfd'][i])} ${line}/><circle cx="${x}" cy="-88" r="60" fill="#2f4a75" ${line}/>${hold(cargo, i)}<circle cx="${x}" cy="-88" r="60" fill="none" stroke="#f2c14b" stroke-width="9"/>`)}
    <path d="M-235-158h70Q-40-150 20-83-40-16-165-8h-70z" ${paint(c, 3, '#d93a2b')} ${line}/><path d="M-170-130q66 4 104 40h-104z" fill="${GLASS}" ${line}/><path d="M-716-158l8 0" ${line}/>`,
};
export const ride = () => RIDES[settings.ride] ? settings.ride : 'train';
export const vehicle = (kind, cargo = [], colors = []) => `<g data-tap="ride" data-word="${RIDES[kind].word}">${draw[kind](cargo, colors)}</g>`;
export const rideIcon = kind => svg(kind === 'rocket' ? `<g transform="translate(0 0)">${draw.rocket([], [])}</g>` : draw[kind]([], []), '-250 -215 275 255');
/** 놀이에서 마을로 돌아가는 단추 */
export const homeButton = (cls = 'toy back') => `<button class="${cls}" data-do="village">${rideIcon(ride())}${RIDES[ride()].word}</button>`;

const road = `<path d="M-400 598h2080v72H-400z" fill="#66737b"/><path d="M-400 598h2080" ${line}/><path d="M-400 648h2080" stroke="#fff" stroke-width="7" stroke-dasharray="28 20" class="ties"/>`;
const wave = (y, color, edge) => `<g data-wave><path d="M-500 ${y}${'q25-22 50 0t50 0'.repeat(24)}V1900H-500z" fill="${color}" stroke="${edge}" stroke-width="5"/></g>`;
/** 탈것 아래에 까는 길과, 탈것 앞을 덮는 물 */
export const track = kind => ({ bus: road, car: road, boat: '', rocket: '' })[kind] ?? rails;
export const cover = kind => kind === 'boat' ? wave(626, '#3b9bc4', '#bfe6f2') : '';
