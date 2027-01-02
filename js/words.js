// 놀이에 나오는 낱말. 앞에 있는 것부터 나오고, 익힌 만큼 뒤의 것이 더해진다. 모두 1~2글자.
const list = text => text.trim().split(/\s+/).map(t => { const [word, en, food] = t.split(':'); return { word, en, ...(food && { food: true }) }; });

export const ITEMS = list(`사과:apple:f 공:ball 우유:milk:f 모자:hat 빵:bread:f 컵:cup 딸기:berry:f 당근:carrot:f
  책:book 포도:grape:f 신발:shoes 우산:umbrella 귤:orange:f 시계:clock 수박:melon:f 가방:bag 달걀:egg:f 의자:chair 치즈:cheese:f 생선:fish:f`);
export const FOODS = ITEMS.filter(i => i.food);
export const ANIMALS = list('소:cow 개:dog 닭:chicken 토끼:rabbit 돼지:pig 오리:duck 말:horse 양:sheep');
export const CRIES = { 소: '음매', 개: '멍멍', 닭: '꼬꼬', 토끼: '깡충', 돼지: '꿀꿀', 오리: '꽥꽥', 말: '히힝', 양: '매애' };
export const COLORS = list('빨강:red 파랑:blue 노랑:yellow 초록:green 하양:white 보라:purple 분홍:pink 검정:black');
export const INKS = { 빨강: '#d93a2b', 파랑: '#3b78b8', 노랑: '#f2c14b', 초록: '#4b9e5e', 하양: '#f7fbfd', 보라: '#8a5bb0', 분홍: '#f08fb0', 검정: '#3b4750' };
export const NUMBERS = list('하나:one 둘:two 셋:three 넷:four 다섯:five');

/** 기차가 서는 곳. base는 처음 나오는 낱말 수, ask는 부탁하는 말. */
export const PLACES = {
  load: { sign: '역', list: ITEMS, base: 8, ask: w => `${w} 줘` },
  farm: { sign: '농장', list: ANIMALS, base: 4, ask: w => `${w} 와` },
  paint: { sign: '색칠', list: COLORS, base: 4, ask: w => w, free: 2, total: 4 },
  sea: { sign: '바다', list: NUMBERS, base: 3, ask: w => `${w} 줘` },
  abc: { sign: 'ABC', list: ITEMS, base: 4, ask: w => w, en: true },
};
export const NAMES = { village: '운전', drive: '운전', wash: '세차', load: '역', bear: '곰', cinema: '영화', farm: '농장', paint: '색칠', bells: '종', sea: '바다', abc: 'ABC' };
export const wordOf = (place, item) => PLACES[place]?.en ? item.en : item.word;

/** 선물 상자에서 차례로 나오는 것. thing 마을 풍경, act 곰과 할 일, place 새 놀이터, sky 하늘과 계절 */
export const GIFTS = [
  { kind: 'thing', id: '새' }, { kind: 'act', id: 'wash', word: '씻어' }, { kind: 'thing', id: '꽃' }, { kind: 'place', id: 'farm', word: '농장' },
  { kind: 'thing', id: '버스' }, { kind: 'act', id: 'dress', word: '멋져' }, { kind: 'thing', id: '배' }, { kind: 'place', id: 'paint', word: '색칠' },
  { kind: 'sky', id: 'night', word: '밤' }, { kind: 'thing', id: '집' }, { kind: 'place', id: 'bells', word: '종' }, { kind: 'act', id: 'sleep', word: '자' },
  { kind: 'thing', id: '연' }, { kind: 'place', id: 'sea', word: '바다' }, { kind: 'thing', id: '차' }, { kind: 'sky', id: 'spring', word: '봄' },
  { kind: 'thing', id: '등대' }, { kind: 'place', id: 'abc', word: 'ABC' }, { kind: 'thing', id: '탑' },
];

/** 마을을 달리는 탈것. cry는 경적, weather는 하늘에서 내리는 것. 이 차례로 저절로 바뀐다. */
export const RIDES = {
  train: { word: '기차', cry: '빵빵', weather: '눈' },
  bus: { word: '버스', cry: '빵빵', weather: '비' },
  coaster: { word: '코스터', cry: '야호', weather: '꽃' },
  car: { word: '차', cry: '빵빵', weather: '비' },
  boat: { word: '배', cry: '뿌우', weather: '비' },
  rocket: { word: '로켓', cry: '슝', weather: '별' },
};
export const nextRide = kind => { const all = Object.keys(RIDES); return all[(all.indexOf(kind) + 1) % all.length]; };
