// 농사: 고장마다 이름난 밭, 심고 자라고 거두는 때, 밭과 작물의 모형
//
// 밭(RECIPES의 patch)은 일터다. 무엇을 심었는지는 건물의 style에 SOILS의 이름으로 있다.
// 봄에 저절로 심고, 철이 되면 한꺼번에 익는다. 익은 것은 일하는 이웃이 거둬서 창고로 보내고, 내가 한 줄씩 거둘 수도 있다.
// 건물에 붙여 적는 것: sown 심은 때(달. 없으면 빈 밭), care 물을 잘 먹은 정도(0~1), full 다 익었을 때의 개수(없으면 아직 자라는 중), crop 그 가운데 밭에 남은 것, reaped 몇 번 거뒀는지
// 거둔 것은 팔거나, 창고에 두면 둘레의 편의시설과 목장과 베 짜는 집이 조금씩 꺼내 쓰고 더 잘 돌아간다(RECIPES의 treat).

// 여기 숫자를 바꾸면 느낌이 달라진다. 길이는 사람 키의 몇 배
const PATCH = {
  wide: 2.4, // 밭의 반너비. 나란히 놓으면 이만큼씩 붙는다.
  deep: 2.1, // 반깊이
  back: -1.92, // 심는 데의 뒤끝과 앞끝. 그 앞은 이웃이 다니는 흙길이다.
  front: 1.34,
  top: 0.08, // 흙의 높이
  bump: 0.95, // 땅이 이보다 울퉁불퉁하면 밭을 일구지 못한다. 그 안에서는 축대를 쌓아 반듯하게 한다.
  cold: 67, // 이 위도보다 추운 곳에서는 아무것도 자라지 않는다.
  thirst: [0.7, 0.5], // 물을 못 먹어도 이만큼은 익고, 잘 먹으면 이만큼 더 익는다.
  young: 1.5, // 새로 심으면 적어도 이만큼(달) 자라야 익는다.
  again: 0.8, // 한 번 거둔 나무는 이만큼 뒤부터 다시 익는다.
  tractor: 1.3, // 농기계를 들이면 몇 배로 거두는지
  tend: 16 * BODY, // 이만큼 가까운 밭끼리는 한 이웃이 같이 돌본다.
  each: 3, // 한 이웃이 돌보는 밭의 수
  hand: [0.12, 2.1], // 내가 한 줄을 거두는 데 드는 시간(달, 초)
  abroad: 1.6, // 그것이 나지 않는 나라에 팔면 몇 배를 받는지
  see: 62 * BODY, // 카메라가 이보다 멀어지면 작물 대신 색만 깐다.
};

// 작물. sow: 심는 때(0이 1월 1일. 없으면 해마다 다시 심지 않는 나무와 덤불), reaps: 익는 때들, many: 한 번에 나는 개수
// rows: 몇 줄로 심는지, verb: 거두는 말, stub: 거두고 남은 그루터기의 색(없으면 남지 않는다), wet: 물을 대는 논, sway: 바람에 흔들리는 정도
// dyes: 자란 정도마다 잎에 곱하는 색, ripes: 열매에 곱하는 색, from: 열매가 달리기 시작하는 정도, far: 멀리서 보이는 색 [자랄 때, 익었을 때], leaf: 잎이 지는 덩굴이면 철마다의 [달, 잎의 크기, 잎의 색]
const CROPS = {
  rice: { verb: '벼 베기', sow: 4.3, reaps: [8.4], many: 60, rows: 8, stub: '#c9a659', wet: true, sway: 0.2, dyes: [[0, '#a8d65c'], [0.5, '#6fae3c'], [0.8, '#a9b745'], [1, '#e3b541']], from: 0.55, ripes: [[0.55, '#a9c25a'], [1, '#f0bd45']], far: ['#7db04a', '#d9ad42'] },
  wheat: { verb: '밀 베기', sow: 9.2, reaps: [5.2], many: 60, rows: 8, stub: '#d2b56c', sway: 0.2, dyes: [[0, '#9ccf5a'], [0.6, '#7fb548'], [0.85, '#c3bd5a'], [1, '#e8c56a']], from: 0.6, ripes: [[0.6, '#b4c466'], [1, '#efcb74']], far: ['#86b552', '#dfbf68'] },
  corn: { verb: '옥수수 따기', sow: 3.6, reaps: [7.8], many: 54, rows: 6, stub: '#c7b06a', sway: 0.07, dyes: [[0, '#b6d968'], [0.6, '#7db443'], [1, '#a7ab4b']], from: 0.6, ripes: [[0.6, '#cfe08a'], [1, '#ffffff']], far: ['#6fa03f', '#a9a548'] },
  potato: { verb: '감자 캐기', sow: 3, reaps: [6.6], many: 60, rows: 6, sway: 0.05, dyes: [[0, '#b2d66f'], [0.6, '#74a94a'], [1, '#a3a853']], from: 0.5, ripes: [[0.5, '#ffffff'], [1, '#ffffff']], far: ['#6f9a4c', '#97994f'] },
  cotton: { verb: '목화 따기', sow: 3.4, reaps: [8.6], many: 36, rows: 6, stub: '#8f7350', sway: 0.04, dyes: [[0, '#b2d66f'], [0.6, '#6da04a'], [1, '#8a8f4e']], from: 0.72, ripes: [[0.7, '#d9e3b4'], [1, '#ffffff']], far: ['#648f48', '#dcdccb'] },
  sunflower: { verb: '해바라기 거두기', sow: 3.8, reaps: [8], many: 42, rows: 6, stub: '#a58d55', sway: 0.06, dyes: [[0, '#b6d968'], [0.6, '#74ab45'], [1, '#8aa54a']], from: 0.55, ripes: [[0.5, '#e6e36a'], [0.75, '#ffffff'], [1, '#ffffff']], far: ['#6fa046', '#e0b02e'] },
  tulip: { verb: '튤립 꺾기', sow: 9.6, reaps: [3.7], many: 30, rows: 8, sway: 0.08, dyes: [[0, '#b9dc86'], [1, '#79ad5b']], from: 0.6, ripes: [[0.6, '#d5e29a'], [0.9, '#ffffff'], [1, '#ffffff']], far: ['#7dab62', '#e06a6a'], bright: ['#e8413c', '#ffd23f', '#f58fb4', '#fbf7ee', '#f08a2c', '#8e4fae'] },
  tealeaf: { verb: '찻잎 따기', reaps: [3.3, 5.6, 7.7], many: 14, rows: 5, sway: 0.01, dyes: [[0, '#e8f0dc'], [1, '#ffffff']], from: 0.35, ripes: [[0.3, '#c9e07a'], [1, '#ffffff']], far: ['#4f8a45', '#8fbf4e'] },
  grape: { verb: '포도 따기', reaps: [8.1], many: 36, rows: 4, sway: 0.02, dyes: [[0, '#5f9a3f'], [1, '#5f9a3f']], from: 0.5, ripes: [[0.5, '#a9d07a'], [0.75, '#b58fc0'], [1, '#ffffff']], far: ['#6f9d49', '#6f9d49'], leaf: [[0, 0, '#a8623a'], [2.8, 0, '#a9d05c'], [4, 0.85, '#9bc955'], [5, 1, '#5f9a3f'], [8.6, 1, '#639a3f'], [9.6, 1, '#d9b23c'], [10.4, 0.9, '#cf7a35'], [11, 0, '#a8623a'], [12, 0, '#a8623a']] },
  mandarin: { verb: '귤 따기', reaps: [10], many: 36, rows: 3, sway: 0.012, dyes: [[0, '#ffffff'], [1, '#ffffff']], from: 0.45, ripes: [[0.45, '#6f9a3a'], [0.75, '#c9c24a'], [1, '#ffffff']], far: ['#4c8240', '#8f9440'] },
  olive: { verb: '올리브 따기', reaps: [9.7], many: 36, rows: 3, sway: 0.015, dyes: [[0, '#ffffff'], [1, '#ffffff']], from: 0.5, ripes: [[0.5, '#c4e07a'], [1, '#ffffff']], far: ['#8a9f73', '#7f9468'] },
  coffee: { verb: '커피콩 따기', reaps: [10.6], many: 30, rows: 5, sway: 0.012, dyes: [[0, '#ffffff'], [1, '#ffffff']], from: 0.5, ripes: [[0.5, '#7fae4a'], [0.75, '#e0b03c'], [1, '#ffffff']], far: ['#3f7a3f', '#6f6a3a'] },
  lavender: { verb: '라벤더 베기', reaps: [6.4], many: 30, rows: 6, sway: 0.1, dyes: [[0, '#ffffff'], [1, '#ffffff']], from: 0.55, ripes: [[0.55, '#9db884'], [0.75, '#c9b3ea'], [1, '#ffffff']], far: ['#8fa37c', '#8a6cc4'] },
  date: { verb: '대추야자 따기', reaps: [8.2], many: 36, rows: 2, sway: 0.02, dyes: [[0, '#ffffff'], [1, '#ffffff']], from: 0.45, ripes: [[0.45, '#a9c25a'], [0.75, '#f0c24a'], [1, '#ffffff']], far: ['#7f9a5a', '#a08a4a'] },
};

// 고장마다 이름난 밭: [부르는 이름, 작물, 나라(''는 이름 없는 땅), [위도, 경도, 남북 반지름, 동서 반지름], { wall 둘레에 쌓은 돌의 색, prop 세워둔 것, when 그 고장만 때가 다르면 [심는 때, 익는 때들] }]
// 그 자리를 덮는 것 가운데 앞의 것이 먼저 나온다. 하나도 덮지 않으면 가장 가까운 것이 된다. 이름은 저장되니 바꾸지 않는다. 실제로 그것으로 이름난 곳만 넣는다.
const [BASALT, ROUGH, PALE] = ['#4d4b4c', '#a09a8c', '#cdbf9d'];
const SOILS = [
  ['김제 논', 'rice', '대한민국', [35.8, 126.9, 9, 9], { prop: 'scarecrow' }],
  ['보성 차밭', 'tealeaf', '대한민국', [34.8, 127.1, 3.4, 4], { prop: 'cedars' }],
  ['제주 귤밭', 'mandarin', '대한민국', [33.4, 126.5, 3, 4], { wall: BASALT }],
  ['니가타 논', 'rice', '일본', [37.5, 139, 14, 14], { prop: 'scarecrow' }],
  ['시즈오카 차밭', 'tealeaf', '일본', [34.2, 136, 3.6, 7], { prop: 'fans' }],
  ['에히메 귤밭', 'mandarin', '일본', [33.6, 132.7, 2, 4], { wall: ROUGH }],
  ['후라노 라벤더밭', 'lavender', '일본', [43.3, 142.4, 2.6, 4], {}],
  ['창장 논', 'rice', '중국', [29.5, 113, 6.5, 14], { prop: 'scarecrow' }],
  ['위안양 다랑논', 'rice', '중국', [23.5, 102.5, 4, 7], { wall: ROUGH }],
  ['허난 밀밭', 'wheat', '중국', [35.5, 115, 7, 12], {}],
  ['룽징 차밭', 'tealeaf', '중국', [30.2, 120, 4, 6], { wall: ROUGH }],
  ['신장 목화밭', 'cotton', '중국', [41, 83, 8, 12], {}],
  ['페르가나 목화밭', 'cotton', '우즈베키스탄', [40.4, 68, 8, 12], {}],
  ['사마르칸트 포도밭', 'grape', '우즈베키스탄', [39.7, 67, 3, 4], { wall: PALE }],
  ['탄자부르 논', 'rice', '인도', [12, 79, 9, 8], { prop: 'palms' }],
  ['펀자브 밀밭', 'wheat', '인도', [29.5, 76, 5.5, 9], {}],
  ['다르질링 차밭', 'tealeaf', '인도', [26.9, 89.5, 3.5, 6.5], { wall: ROUGH }],
  ['구자라트 목화밭', 'cotton', '인도', [22, 73.5, 5, 6], {}],
  ['나일 밀밭', 'wheat', '이집트', [28, 31, 8, 8], { prop: 'shadoof', when: [10, [3.6]] }],
  ['나일 목화밭', 'cotton', '이집트', [30.5, 31, 3, 3], { prop: 'shadoof' }],
  ['시와 대추야자밭', 'date', '이집트', [28.5, 27, 5, 5], { wall: PALE }],
  ['보스 밀밭', 'wheat', '프랑스', [48.2, 1.8, 7, 8], {}],
  ['보르도 포도밭', 'grape', '프랑스', [45, 1.5, 2.6, 5], { prop: 'roses' }],
  ['프로방스 라벤더밭', 'lavender', '프랑스', [44, 5.5, 2, 3], { prop: 'hives' }],
  ['안데스 감자밭', 'potato', '페루', [-13.5, -73, 10, 9], { wall: ROUGH, when: [9.5, [4.2]] }],
  ['우루밤바 옥수수밭', 'corn', '페루', [-13.3, -73.5, 4, 5], { wall: ROUGH, when: [8.5, [3.4]] }],
  ['볼가 밀밭', 'wheat', '러시아', [54, 50, 9, 22], {}],
  ['쿠반 해바라기밭', 'sunflower', '러시아', [47, 42, 7, 10], {}],
  ['우랄 감자밭', 'potato', '러시아', [58, 60, 9, 45], {}],
  ['아이오와 옥수수밭', 'corn', '미국', [42, -88, 5.5, 16], { prop: 'windpump' }],
  ['캔자스 밀밭', 'wheat', '미국', [39, -100, 9, 8], { prop: 'windpump' }],
  ['텍사스 목화밭', 'cotton', '미국', [32.5, -97, 4.5, 14], { prop: 'windpump' }],
  ['나파 포도밭', 'grape', '미국', [39.5, -121, 7, 4.5], { prop: 'roses' }],
  ['서호주 밀밭', 'wheat', '호주', [-32, 125, 9, 24], { prop: 'windpump' }],
  ['바로사 포도밭', 'grape', '호주', [-35, 141, 3.5, 6], { prop: 'roses' }],
  ['태즈메이니아 라벤더밭', 'lavender', '호주', [-42, 147, 3, 4], { prop: 'hives' }],
  ['토스카나 포도밭', 'grape', '이탈리아', [43.5, 11.5, 3.5, 4], { prop: 'cypress' }],
  ['풀리아 올리브밭', 'olive', '이탈리아', [40.8, 16, 4, 5], { wall: PALE }],
  ['포강 논', 'rice', '이탈리아', [45.2, 9, 1.6, 4], {}],
  ['노퍽 밀밭', 'wheat', '영국', [52.6, 0, 8, 8], {}],
  ['코츠월드 라벤더밭', 'lavender', '영국', [51.8, -1.8, 2.5, 3], { prop: 'hives', wall: PALE }],
  ['바탐방 논', 'rice', '캄보디아', [12.8, 104, 6, 6], { prop: 'palms' }],
  ['리와 대추야자밭', 'date', '아랍에미리트', [24, 54, 6, 6], { wall: PALE }],
  ['네덜란드 튤립밭', 'tulip', '', [52.2, 5.5, 2.6, 4.5], { prop: 'mill' }],
  ['안달루시아 올리브밭', 'olive', '', [38, -4, 5, 6], { wall: PALE }],
  ['크레타 올리브밭', 'olive', '', [37.5, 23.5, 4.5, 5], { wall: PALE }],
  ['우크라이나 해바라기밭', 'sunflower', '', [48.5, 32, 5, 9], {}],
  ['폴란드 감자밭', 'potato', '', [52.5, 20, 4.5, 8], {}],
  ['아일랜드 감자밭', 'potato', '', [53.2, -8, 3, 4], { wall: ROUGH }],
  ['아나톨리아 밀밭', 'wheat', '', [39, 33, 4, 9], {}],
  ['바스라 대추야자밭', 'date', '', [31, 46, 6, 8], {}],
  ['드라 대추야자밭', 'date', '', [31, -5.5, 5, 8], { wall: PALE }],
  ['시다모 커피밭', 'coffee', '', [7, 39, 8, 8], {}],
  ['케리초 차밭', 'tealeaf', '', [-1, 35.5, 5, 5], {}],
  ['카두나 옥수수밭', 'corn', '', [9.5, 6, 8, 14], {}],
  ['잠비아 옥수수밭', 'corn', '', [-15, 28, 10, 10], {}],
  ['스텔렌보스 포도밭', 'grape', '', [-32.5, 20.5, 3.5, 5], { prop: 'roses' }],
  ['실론 차밭', 'tealeaf', '', [7, 80.7, 2.5, 2.5], { wall: ROUGH }],
  ['벵골 논', 'rice', '', [24, 90.3, 3.5, 3], { prop: 'palms' }],
  ['메콩 논', 'rice', '', [14, 104, 9, 7], { prop: 'palms' }],
  ['발리 다랑논', 'rice', '', [-7.5, 111, 4, 10], { wall: ROUGH, prop: 'palms' }],
  ['서스캐처원 밀밭', 'wheat', '', [53, -106, 8, 18], { prop: 'windpump' }],
  ['할리스코 옥수수밭', 'corn', '', [20.5, -102, 9, 12], {}],
  ['안티오키아 커피밭', 'coffee', '', [5.5, -74, 6, 6], {}],
  ['미나스 커피밭', 'coffee', '', [-19, -46, 9, 10], {}],
  ['멘도사 포도밭', 'grape', '', [-33, -67.5, 4, 4], { wall: ROUGH }],
  ['팜파스 밀밭', 'wheat', '', [-35.5, -61, 6, 6], {}],
].map(([name, crop, home, area, more]) => ({ name, crop, home, area, ...more }));
const SOIL_BY = Object.fromEntries(SOILS.map((soil) => [soil.name, soil]));

const isPatch = ({ kind }) => Boolean(RECIPES[kind]?.soil);
const soilOf = ({ style }) => SOIL_BY[style] || SOILS[0];
const cropOf = (item) => CROPS[soilOf(item).crop];
// 그 자리에서 심을 수 있는 것들의 이름. 하나도 없으면(이름난 데가 멀면) 그 나라에서 가장 가까운 것
function soilsAt(up, home) {
  const { lat, lon } = spotOf(up);
  const far = ({ area: [a, o, tall, wide] }) => Math.hypot((lat - a) / tall, (((lon - o + 540) % 360) - 180) / wide);
  const list = SOILS.filter((soil) => soil.home === home);
  const near = list.filter((soil) => far(soil) <= 1);
  return (near.length ? near : [list.reduce((a, b) => (far(b) < far(a) ? b : a))]).map(({ name }) => name);
}
// 그 작물이 나는 나라인지
const growsIn = (home, crop) => SOILS.some((soil) => soil.home === home && soil.crop === crop);

// 밭에서 이웃이 거두는 것(making.js의 yieldsOf). month: 일손 한 명이 한 달에 거두는 개수. 익었을 때만 거둔다.
const harvests = new Map();
function harvestOf(item, yields) {
  const { crop } = soilOf(item);
  const key = `${crop} ${yields.month}`;
  if (!harvests.has(key)) harvests.set(key, { ...yields, item: crop });
  return harvests.get(key);
}

/* ---------- 심고 자라고 익는 때 ---------- */

// 그 밭의 달력. 0이 1월 1일이고, 남반구는 반년 어긋난다. 그 고장의 달력으로 적은 것(when)은 그대로 읽는다.
const calendarAt = (item, months) => (LIFE.startMonth + months + (item.up.y < 0 && !soilOf(item).when ? 6 : 0)) % 12;
const seasonsOf = (item) => {
  const { when } = soilOf(item);
  const { sow, reaps } = cropOf(item);
  return when ? { sow: when[0], reaps: when[1] } : { sow, reaps };
};
// from 뒤로 그 철(at)이 처음 오는 때
const nextTime = (item, from, at) => from + ((at - calendarAt(item, from) + 24) % 12);
// 심은 것이 익는 때
const ripeAt = (item) => {
  const from = item.sown + (item.reaped && seasonsOf(item).sow === undefined ? PATCH.again : PATCH.young);
  return Math.min(...seasonsOf(item).reaps.map((at) => nextTime(item, from, at)));
};
// 빈 밭에 심는 때. 심을 철이 지났어도 익을 때까지 넉넉하면 바로 심는다.
function sowAt(item, from) {
  const { sow, reaps: [reap] } = seasonsOf(item);
  if (sow === undefined) return from;
  const ripe = nextTime(item, from, reap);
  const seeding = ripe - ((reap - sow + 12) % 12);
  return from >= seeding && ripe - from < PATCH.young ? seeding + 12 : Math.max(from, seeding);
}
// 얼마나 자랐는지 0~1. 빈 밭이면 0
const grownOf = (item, months) => (!item.sown ? 0 : item.full ? 1 : clamp01((months - item.sown) / (ripeAt(item) - item.sown)));
// 익은 것 가운데 몇 줄을 거뒀는지
const rowsCut = (item) => (item.full ? Math.min(Math.floor((1 - item.crop / item.full) * cropOf(item).rows + 1e-6), cropOf(item).rows) : 0);
// 다음에 거둘 줄에서 서는 자리
const rowSpot = (item) => {
  const { rows } = cropOf(item);
  const i = Math.min(rowsCut(item), rows - 1);
  return [(i % 2 ? 1 : -1) * 0.8, rowAt(rows, i) + Math.min((PATCH.front - PATCH.back) / rows / 2, 0.6)];
};
// 돌보는 이웃이 서는 자리. 다 익었으면 거둘 줄 앞에서, 자라는 동안에는 줄 사이를 천천히 오간다. 빈 밭이면 앞길에 있는다.
function farmSpot(item, clock, seed) {
  const x = 1.75 * Math.sin(clock * 0.19 + seed);
  if (!item.sown) return [x, HOME_SIZE.patch.post[1]];
  if (item.crop) return [x, rowSpot(item)[1]];
  const { rows } = cropOf(item);
  const row = Math.floor((clock / 17 + seed) % rows);
  return [x, rowAt(rows, row) + (0.5 * (PATCH.front - PATCH.back)) / rows];
}
// i번째 줄의 앞뒤 자리. 앞에서부터 센다.
const rowAt = (rows, i) => mix(PATCH.front, PATCH.back, (i + 0.5) / rows);

// 흐른 시간만큼 심고, 자라고, 익는다. wet: 지금 물을 먹고 있는지, amount(): 익는 순간에 몇 개가 되는지(care를 뺀 것). 익으면 true
function tendPatch(item, from, to, wet, amount) {
  let at = from;
  let ripened = false;
  for (let turn = 0; turn < 60 && at <= to; turn += 1) {
    if (!item.sown) {
      const seed = sowAt(item, at);
      if (seed > to) return ripened;
      Object.assign(item, { sown: Math.max(seed, 0.001), care: 0, crop: 0, full: 0 });
      at = item.sown;
    }
    if (!item.full) {
      const ripe = ripeAt(item);
      item.care = Math.min((item.care || 0) + ((Math.min(ripe, to) - at) / (ripe - item.sown)) * (wet ? 1 : 0), 1);
      if (ripe > to) return ripened;
      item.full = Math.max(Math.round(amount() * (PATCH.thirst[0] + PATCH.thirst[1] * item.care)), 1);
      [item.crop, at, ripened] = [item.full, ripe, true];
    }
    if (item.crop > 0) {
      // 다시 심을 철이 될 때까지 거두지 않으면 그대로 진다.
      const { sow, reaps } = seasonsOf(item);
      const gone = Math.min(...(sow === undefined ? reaps : [sow]).map((when) => nextTime(item, ripeAt(item) + 0.3, when)));
      if (gone > to) return ripened;
      at = gone;
      ripened = false;
    }
    clearPatch(item, at);
  }
  return ripened;
}
// 다 거둔 밭. 나무와 덤불은 바로 다시 자라고, 나머지는 심을 철을 기다린다.
function clearPatch(item, at) {
  Object.assign(item, { full: 0, crop: 0, care: 0, reaped: (item.reaped || 0) + 1, sown: seasonsOf(item).sow === undefined ? at : 0 });
}
// 다른 것을 심으려고 갈아엎는다.
const plowPatch = (item) => Object.assign(item, { full: 0, crop: 0, care: 0, reaped: 0, sown: 0 });

// 밭의 가로세로 안에 드는지. room: 이만큼(키) 넓게 본다.
function overPatch(item, up, room = 0) {
  const [a, b, c] = [up.x - item.up.x, up.y - item.up.y, up.z - item.up.z].map((n) => (n * RADIUS) / BODY);
  const far = a * a + b * b + c * c;
  if (far > (PATCH.wide + PATCH.deep + room) ** 2) return false;
  const z = a * item.way.x + b * item.way.y + c * item.way.z;
  const x = Math.sqrt(Math.max(far - z * z, 0));
  return Math.hypot(Math.max(x - PATCH.wide, 0), Math.max(Math.abs(z) - PATCH.deep, 0)) <= room;
}

// 밭 안의 땅을 골고루 짚어 본다. visit(높이)
function feelPatch(item, heightAt, visit) {
  const at = new THREE.Vector3();
  for (let x = -3; x <= 3; x += 1) for (let z = -3; z <= 3; z += 1) {
    spotBy(at, item, [(x / 3) * PATCH.wide, (z / 3) * PATCH.deep]);
    visit(heightAt(at), at);
  }
}
// 반듯하게 놓으려면 한가운데의 땅보다 얼마나 올려야 하는지(가장 높은 데까지)
function liftOf(item, heightAt) {
  const middle = heightAt(item.up) || RADIUS;
  let top = middle;
  feelPatch(item, heightAt, (high) => { top = Math.max(top, high); });
  return top - middle;
}

// 밭끼리 겹치는지. 맞붙은 것은 괜찮다. 네모끼리라서 저마다의 가로와 세로 방향에서 떨어져 있는지 본다.
function crossPatch(a, b) {
  const sideA = new THREE.Vector3().crossVectors(a.up, a.way).normalize();
  const sideB = new THREE.Vector3().crossVectors(b.up, b.way).normalize();
  const off = new THREE.Vector3().subVectors(b.up, a.up).multiplyScalar(RADIUS / BODY);
  const reach = (axis, side, way) => PATCH.wide * Math.abs(axis.dot(side)) + PATCH.deep * Math.abs(axis.dot(way));
  return [sideA, a.way, sideB, b.way].every((axis) => Math.abs(off.dot(axis)) < reach(axis, sideA, a.way) + reach(axis, sideB, b.way) - 0.08);
}
// 다른 밭 곁이면 나란히 맞붙는 자리. near: 누른 자리. 붙을 데가 없으면 null
function besidePatch(near, fields) {
  let best = null;
  fields.forEach((field) => {
    if (field.up.distanceTo(near) * RADIUS > (PATCH.wide * 2 + 2.6) * BODY) return;
    [[PATCH.wide * 2, 0], [-PATCH.wide * 2, 0], [0, PATCH.deep * 2], [0, -PATCH.deep * 2]].forEach((at) => {
      const up = spotBy(new THREE.Vector3(), field, at);
      const far = (up.distanceTo(near) * RADIUS) / BODY;
      if (far > (best?.far ?? 2.7) || fields.some((other) => other !== field && other.up.distanceTo(up) * RADIUS < PATCH.deep * BODY)) return;
      const way = field.way.clone().addScaledVector(up, -field.way.dot(up)).normalize();
      best = { up, way, far };
    });
  });
  return best;
}
// 창에 적는 말. 자란 만큼 달라진다.
function wordPatch(item, months) {
  const grown = grownOf(item, months);
  const { name } = ITEMS[soilOf(item).crop];
  if (item.crop) return `${name}${subjectOf(name)} 다 익었어요`;
  if (!item.sown) return '흙이 쉬고 있어요. 심을 철이 되면 저절로 씨를 뿌려요';
  if (cropOf(item).sow === undefined && item.reaped) return grown > 0.75 ? '열매가 익어가요. 조금만 참아요' : '거두고 나서 숨을 고르는 중이에요';
  return (grown < 0.3 && '이제 막 고개를 내밀었어요. 귀여워요') || (grown < 0.75 && '하루가 다르게 쑥쑥 자라요') || '거의 다 익었어요. 조금만 참아요';
}

/* ---------- 작물의 모형 ---------- */

// 한 줄씩 만든다. 줄은 옆(X)으로 뻗고 뿌리가 원점이다. dye(색): 칠하기 전에 색을 바꾼다. 게임에서는 그대로 두고 철마다 곱하고, 지을 자리를 보여줄 때는 다 익은 색으로 바로 칠한다.
const ROW = PATCH.wide - 0.24; // 줄의 반길이
const alongRow = (many, visit, seed = 0) => { for (let i = 0; i < many; i += 1) visit(mix(-ROW, ROW, (i + 0.5) / many) + (scatter(i * 3.7 + seed) - 0.5) * 0.08, i); };
// 밑동에서 휘어 올라가는 얇은 잎. 법선을 위로 세워서 어느 쪽에서 봐도 고르게 밝다. far: 옆으로 벌어지는 길이, droop: 끝이 처지는 정도
// 가는 줄기. 수백 포기를 심으므로 면을 아낀다.
const stalkAt = (kit, top, foot, high, x, color) => kit.add(new THREE.CylinderGeometry(top, foot, high, 4, 2, true).translate(0, high / 2, 0), color, x, 0, 0);
function leafAt(kit, [x, y, z], turn, far, high, wide, color, droop = 0.4, bends = 2) {
  const at = (t) => [far * t, y + high * (t - droop * t * t) / Math.max(1 - droop, 0.35)];
  const [points, normals] = [[], []];
  const put = (t, s) => {
    const [out, up] = at(t);
    const w = (wide / 2) * (1 - t * 0.6) * s;
    points.push(x + Math.cos(turn) * out - Math.sin(turn) * w, up, z + Math.sin(turn) * out + Math.cos(turn) * w);
    normals.push(Math.cos(turn) * 0.45, 0.85, Math.sin(turn) * 0.45);
  };
  for (let i = 0; i < bends; i += 1) {
    const [a, b] = [i / bends, (i + 1) / bends];
    if (i === bends - 1) [[a, -1], [a, 1], [1, 0]].forEach(([t, s]) => put(t, s));
    else [[a, -1], [a, 1], [b, 1], [a, -1], [b, 1], [b, -1]].forEach(([t, s]) => put(t, s));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  kit.add(geometry, color);
}
// 깎은 듯 둥근 덤불 한 줄. wide: 반너비, high: 높이, up: 땅에서 뜬 높이, rough: 우둘투둘한 정도
function hedgeAt(kit, wide, high, up, rough, color, cuts = 26) {
  const around = 7;
  const at = (i, k) => {
    const angle = (k / around) * Math.PI;
    const end = Math.sin((Math.min(i, cuts - i, 1.5) / 1.5) * Math.PI * 0.5);
    const swell = (0.92 + rough * (scatter(i * 7.3 + k * 2.9) - 0.5)) * (0.45 + 0.55 * end);
    return new THREE.Vector3(mix(-ROW, ROW, i / cuts), up + Math.sin(angle) ** 0.75 * high * swell, Math.cos(angle) * wide * swell);
  };
  const points = [];
  for (let i = 0; i < cuts; i += 1) for (let k = 0; k < around; k += 1) [at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k), at(i + 1, k + 1), at(i, k + 1)].forEach((p) => points.push(...p));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  kit.add(geometry, color);
}
// 잎이 뭉친 덩어리. 조금씩 찌그러뜨린다.
function clumpAt(kit, r, x, y, z, color, seed, squash = 0.85, detail = 1) {
  const geometry = new THREE.IcosahedronGeometry(r, detail);
  const { position } = geometry.attributes;
  const p = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 1) {
    p.fromBufferAttribute(position, i);
    const k = 0.86 + 0.26 * scatter(Math.round(p.x * 90) * 1.3 + Math.round(p.y * 90) * 2.7 + Math.round(p.z * 90) * 3.9 + seed);
    position.setXYZ(i, p.x * k, p.y * k * squash, p.z * k);
  }
  geometry.deleteAttribute('normal');
  kit.add(geometry, color, x, y, z);
}
const toneBy = (color, seed, wide = 0.08) => toneOf(color, (scatter(seed) - 0.5) * wide);
const shadedLeaf = (dye, high, low = 0.62) => (x, y) => dye(toneOf('#ffffff', -(1 - Math.min(y / high, 1)) * (1 - low)));

const CROP_BODIES = {
  rice(kit, dye) {
    const color = shadedLeaf(dye, 0.5);
    alongRow(17, (x, i) => { for (let k = 0; k < 7; k += 1) leafAt(kit, [x, 0, (scatter(i * 5 + k) - 0.5) * 0.16], k * 0.9 + i * 0.7, 0.13 + 0.14 * scatter(i + k * 3.1), 0.4 + 0.12 * scatter(i * 2.3 + k), 0.052, color, 0.42); });
  },
  wheat(kit, dye) {
    const color = shadedLeaf(dye, 0.55);
    alongRow(17, (x, i) => { for (let k = 0; k < 6; k += 1) leafAt(kit, [x + (k - 2.5) * 0.035, 0, (scatter(i * 5 + k) - 0.5) * 0.24], k * 1.05 + i * 0.9, 0.05 + 0.06 * scatter(i + k * 3.1), 0.48 + 0.1 * scatter(i * 2.3 + k), 0.032, color, 0.12); });
  },
  corn(kit, dye) {
    const color = shadedLeaf(dye, 1.2, 0.7);
    alongRow(10, (x, i) => {
      const high = 1.28 + 0.16 * scatter(i * 1.9);
      stalkAt(kit, 0.014, 0.026, high, x, color);
      for (let k = 0; k < 7; k += 1) leafAt(kit, [x, 0.16 + k * 0.15, 0], i * 1.1 + k * 2.45, 0.4 - k * 0.018, 0.2, 0.085, color, 0.85, 3);
    });
  },
  potato(kit, dye) {
    const color = shadedLeaf(dye, 0.3, 0.6);
    alongRow(9, (x, i) => { for (let k = 0; k < 9; k += 1) leafAt(kit, [x, 0.02, 0], k * 0.7 + i, 0.17 + 0.05 * scatter(i + k), 0.2 + 0.1 * scatter(i * 3 + k), 0.13, color, 0.6); });
  },
  cotton(kit, dye) {
    alongRow(8, (x, i) => {
      kit.tube(0.012, 0.02, 0.3, x, 0, 0, dye('#b9a28c'), 5);
      clumpAt(kit, 0.24, x, 0.36, 0, (a, b) => dye(toneOf('#f4f4f4', -0.3 + b * 0.55)), i * 7, 0.95);
    });
  },
  sunflower(kit, dye) {
    const color = shadedLeaf(dye, 1.1, 0.7);
    alongRow(10, (x, i) => {
      stalkAt(kit, 0.018, 0.026, 1.08 + 0.14 * scatter(i * 1.7), x, color);
      for (let k = 0; k < 5; k += 1) leafAt(kit, [x, 0.22 + k * 0.17, 0], i + k * 2.3, 0.27, 0.1, 0.19, color, 0.8);
    });
  },
  tulip(kit, dye) {
    const color = shadedLeaf(dye, 0.3, 0.72);
    alongRow(16, (x, i) => {
      stalkAt(kit, 0.012, 0.014, 0.3 + 0.05 * scatter(i * 1.7), x, color);
      for (let k = 0; k < 3; k += 1) leafAt(kit, [x, 0, 0], i * 1.3 + k * 2.1, 0.1, 0.22, 0.075, color, 0.3);
    });
  },
  tealeaf: (kit, dye) => hedgeAt(kit, 0.25, 0.42, 0, 0.16, (x, y, z) => dye(toneBy(y > 0.34 ? '#4f9a3f' : '#2f6e34', x * 37 + z * 91, 0.07))),
  grape(kit, dye) {
    hedgeAt(kit, 0.17, 0.52, 0.44, 0.75, (x, y, z) => dye(toneBy('#f2f2f2', x * 41 + y * 77 + z * 13, 0.16)), 30);
    alongRow(26, (x, i) => leafAt(kit, [x, 0.72 + 0.2 * scatter(i), 0], i * 2.4, 0.24, 0.12, 0.17, dye(toneBy('#ffffff', i, 0.14)), 0.9));
  },
  mandarin(kit, dye) {
    alongRow(4, (x, i) => {
      kit.tube(0.045, 0.07, 0.34, x, 0, 0, dye('#7c5a3e'), 6);
      [[0, 0.62, 0, 0.36], [0.17, 0.5, 0.1, 0.24], [-0.17, 0.52, -0.08, 0.24]].forEach(([a, y, z, r], k) => clumpAt(kit, r, x + a, y, z, (p, q) => dye(toneBy('#3f7f38', p * 31 + q * 57 + i, 0.09)), i * 5 + k, 0.84));
    });
  },
  olive(kit, dye) {
    alongRow(3, (x, i) => {
      kit.beam([x, 0, 0], [x + 0.06, 0.34, 0.03], 0.13, dye('#8a7a66'));
      kit.beam([x + 0.05, 0.3, 0.03], [x - 0.12, 0.62, -0.04], 0.08, dye('#8a7a66'));
      kit.beam([x + 0.05, 0.3, 0.03], [x + 0.22, 0.64, 0.05], 0.08, dye('#94846f'));
      [[-0.17, 0.78, -0.04, 0.28], [0.24, 0.8, 0.06, 0.29], [0.03, 0.98, 0, 0.25]].forEach(([a, y, z, r], k) => clumpAt(kit, r, x + a, y, z, (p, q) => dye(toneBy('#8fa680', p * 31 + q * 57 + i, 0.14)), i * 5 + k, 0.8));
    });
  },
  coffee(kit, dye) {
    alongRow(6, (x, i) => {
      kit.tube(0.02, 0.03, 0.2, x, 0, 0, dye('#6f5238'), 5);
      [[0.27, 0.26], [0.24, 0.46], [0.18, 0.64], [0.1, 0.8]].forEach(([r, y], k) => clumpAt(kit, r, x, y, 0, (p, q) => dye(toneBy('#2f6b37', p * 31 + q * 57 + i, 0.09)), i * 5 + k, 0.55));
    });
  },
  lavender(kit, dye) {
    alongRow(9, (x, i) => { for (let k = 0; k < 14; k += 1) leafAt(kit, [x, 0, 0], k * 0.449 + i, 0.16 + 0.05 * scatter(i + k), 0.17 + 0.06 * scatter(i * 3 + k), 0.036, dye(toneBy('#93a88a', i * 9 + k, 0.1)), 0.35); });
  },
  date(kit, dye) {
    alongRow(3, (x, i) => {
      const high = 1.5 + 0.25 * scatter(i * 2.7);
      kit.tube(0.075, 0.11, high, x, 0, 0, (p, y) => dye(Math.floor(y / 0.09) % 2 ? '#8d6f4c' : '#a5865c'), 7);
      for (let k = 0; k < 13; k += 1) leafAt(kit, [x, high, 0], k * 0.483 + i, 0.72, 0.3 + 0.3 * scatter(i + k * 1.7), 0.17, dye(toneBy('#6f9150', i * 9 + k, 0.1)), 0.95, 3);
    });
  },
};
// 열매, 이삭, 꽃. 잎과 같은 자리에 달린다.
const CROP_FRUITS = {
  rice(kit, dye) {
    alongRow(17, (x, i) => { for (let k = 0; k < 5; k += 1) leafAt(kit, [x, 0.34 + 0.08 * scatter(i + k), 0], k * 1.26 + i * 0.7, 0.2, 0.035, 0.06, dye(toneOf('#ffffff', -0.1 * scatter(i * 3 + k))), 1.4); });
  },
  wheat(kit, dye) {
    alongRow(17, (x, i) => { for (let k = 0; k < 5; k += 1) kit.add(new THREE.OctahedronGeometry(0.032).scale(0.8, 2.9, 0.8), dye(toneOf('#ffffff', -0.12 * scatter(i * 3 + k))), x + (k - 2) * 0.045, 0.53 + 0.09 * scatter(i * 2.3 + k), (scatter(i * 5 + k) - 0.5) * 0.24); });
  },
  corn(kit, dye) {
    alongRow(10, (x, i) => {
      [0.55, 0.74].forEach((y, k) => {
        const side = k ? -1 : 1;
        kit.add(new THREE.ConeGeometry(0.05, 0.24, 6).translate(0, 0.12, 0).rotateZ(-side * 0.42), dye('#f3c43c'), x + side * 0.05, y, 0.04);
        kit.add(new THREE.ConeGeometry(0.062, 0.12, 5, 1, true).rotateX(Math.PI).translate(0, 0.05, 0).rotateZ(-side * 0.42), dye('#a9c266'), x + side * 0.05, y, 0.04);
      });
      for (let k = 0; k < 4; k += 1) leafAt(kit, [x, 1.3 + 0.12 * scatter(i * 1.9), 0], k * 1.57 + i, 0.12, 0.12, 0.03, dye('#e0c27a'), 0.3);
    });
  },
  potato(kit, dye) {
    alongRow(9, (x, i) => { for (let k = 0; k < 4; k += 1) kit.add(new THREE.OctahedronGeometry(0.034).scale(1, 0.55, 1), dye(['#f7f4ff', '#b48fe0', '#f7f4ff', '#d7c2f0'][(i + k) % 4]), x + Math.cos(k * 1.6 + i) * 0.1, 0.27 + 0.05 * scatter(i + k), Math.sin(k * 1.6 + i) * 0.09); });
  },
  cotton(kit, dye) {
    alongRow(8, (x, i) => { for (let k = 0; k < 9; k += 1) clumpAt(kit, 0.062, x + Math.cos(k * 2.4 + i) * 0.19, 0.24 + k * 0.042, Math.sin(k * 2.4 + i) * 0.2, dye(k % 3 ? '#ffffff' : '#f3efe2'), i * 9 + k, 0.95, 0); });
  },
  sunflower(kit, dye) {
    alongRow(10, (x, i) => {
      const y = 1.12 + 0.14 * scatter(i * 1.7);
      kit.within([x, y, 0.03], (scatter(i * 4.1) - 0.5) * 0.5, 1, () => {
        const tip = (geometry) => geometry.rotateX(-0.28);
        for (let k = 0; k < 12; k += 1) kit.add(tip(new THREE.ConeGeometry(0.048, 0.17, 3).translate(0, 0.17, 0).rotateZ(k * 0.5236)), dye(k % 2 ? '#f7c32e' : '#efae1e'));
        kit.add(tip(new THREE.CylinderGeometry(0.1, 0.11, 0.06, 10).rotateX(Math.PI / 2)), dye('#5b3a22'));
      });
    });
  },
  tulip(kit, dye) {
    alongRow(16, (x, i) => {
      const y = 0.28 + 0.05 * scatter(i * 1.7);
      kit.add(new THREE.SphereGeometry(0.055, 6, 4).scale(1, 1.15, 1), dye('#f4f4f4'), x, y + 0.05, 0);
      for (let k = 0; k < 3; k += 1) kit.add(new THREE.ConeGeometry(0.032, 0.09, 3).translate(0, 0.045, 0), dye('#ffffff'), x + Math.cos(k * 2.1 + i) * 0.03, y + 0.07, Math.sin(k * 2.1 + i) * 0.03);
    });
  },
  tealeaf(kit, dye) {
    alongRow(40, (x, i) => { for (let k = 0; k < 3; k += 1) leafAt(kit, [x, 0.37, (k - 1) * 0.11], i * 2.4 + k, 0.05, 0.12, 0.06, dye(toneBy('#a9d650', i * 3 + k, 0.1)), 0.3); });
  },
  grape(kit, dye) {
    alongRow(11, (x, i) => {
      const side = i % 2 ? 1 : -1;
      [[0, 0.07], [-0.07, 0.055], [-0.13, 0.036]].forEach(([y, r], k) => clumpAt(kit, r, x, 0.5 + y, side * 0.14, dye(toneBy('#6a3f8c', i * 3 + k, 0.09)), i + k, 0.9, 0));
    });
  },
  mandarin(kit, dye) {
    alongRow(4, (x, i) => { for (let k = 0; k < 13; k += 1) kit.add(new THREE.IcosahedronGeometry(0.052, 0), dye(k % 3 ? '#f28a1e' : '#f7a13a'), x + Math.cos(k * 2.4 + i) * (0.35 - Math.abs(k - 5) * 0.012), 0.42 + k * 0.034, Math.sin(k * 2.4 + i) * (0.34 - Math.abs(k - 5) * 0.012)); });
  },
  olive(kit, dye) {
    alongRow(3, (x, i) => { for (let k = 0; k < 16; k += 1) kit.add(new THREE.OctahedronGeometry(0.03), dye(k % 3 ? '#4b3a55' : '#7d8a3f'), x + (k % 2 ? -0.17 : 0.24) + Math.cos(k * 2.4 + i) * 0.27, 0.66 + (k % 8) * 0.045, Math.sin(k * 2.4 + i) * 0.27); });
  },
  coffee(kit, dye) {
    alongRow(6, (x, i) => { for (let k = 0; k < 15; k += 1) kit.add(new THREE.OctahedronGeometry(0.03), dye(k % 4 ? '#c22f2a' : '#e0563a'), x + Math.cos(k * 2.4 + i) * (0.28 - k * 0.012), 0.24 + k * 0.038, Math.sin(k * 2.4 + i) * (0.28 - k * 0.012)); });
  },
  lavender(kit, dye) {
    alongRow(9, (x, i) => {
      for (let k = 0; k < 15; k += 1) {
        const [turn, far] = [k * 2.4 + i, 0.05 + 0.15 * Math.sqrt(k / 15)];
        kit.add(new THREE.OctahedronGeometry(0.026).scale(0.85, 2.7, 0.85), dye(toneBy(k % 3 ? '#7d5cc4' : '#9a7bdc', i * 9 + k, 0.08)), x + Math.cos(turn) * far, 0.33 + 0.07 * scatter(i + k * 1.3) - far * 0.25, Math.sin(turn) * far);
      }
    });
  },
  date(kit, dye) {
    alongRow(3, (x, i) => {
      const high = 1.5 + 0.25 * scatter(i * 2.7);
      for (let k = 0; k < 5; k += 1) clumpAt(kit, 0.1, x + Math.cos(k * 1.26 + i) * 0.17, high - 0.1, Math.sin(k * 1.26 + i) * 0.17, dye(k % 2 ? '#c9762a' : '#a5521e'), i * 5 + k, 1.5, 0);
    });
  },
};

/* ---------- 밭의 모형 ---------- */

const EARTH_TONES = { rice: '#7a5f43', wheat: '#9a7450', corn: '#8a6643', potato: '#7d5a3d', cotton: '#a5805a', sunflower: '#7a5a3f', tulip: '#8a6a4c', tealeaf: '#94704e', grape: '#a5835c', mandarin: '#8f6c4a', olive: '#b38f63', coffee: '#9a5a3c', lavender: '#b39a76', date: '#d3b47c' };
const GRASSY = ['tealeaf', 'grape', 'mandarin', 'olive', 'coffee', 'lavender'].reduce((all, crop) => ({ ...all, [crop]: { tealeaf: 0.12, grape: 0.5, mandarin: 0.75, olive: 0.35, coffee: 0.3, lavender: 0.05 }[crop] }), {}); // 줄 사이에 풀이 자라는 정도
// 세워둔 것들. 밭의 뒤쪽 구석이나 가운데
const PATCH_PROPS = {
  // 허수아비
  scarecrow(kit) {
    kit.within([-1.25, PATCH.top, -0.35], 0.35, 1, () => {
      kit.box(0.05, 1.15, 0.05, 0, 0, 0, '#8a6a48');
      kit.box(0.95, 0.045, 0.045, 0, 0.78, 0, '#8a6a48');
      kit.box(0.34, 0.4, 0.16, 0, 0.46, 0, '#3f6fae');
      [-1, 1].forEach((side) => {
        kit.box(0.3, 0.13, 0.12, side * 0.3, 0.72, 0, '#3f6fae');
        kit.box(0.07, 0.09, 0.07, side * 0.48, 0.74, 0, '#e3c27a');
      });
      kit.box(0.35, 0.05, 0.17, 0, 0.56, 0, '#c8443a');
      kit.ball(0.13, 0, 1.02, 0, '#efe0bd', 9);
      [-1, 1].forEach((side) => kit.ball(0.017, side * 0.05, 1.04, 0.12, '#2b211c', 5));
      kit.tube(0.02, 0.27, 0.15, 0, 1.08, 0, '#d9b45c', 12);
    });
  },
  // 바람막이 삼나무
  cedars(kit) {
    [[-2.12, 1], [-1.72, 0.82], [2.1, 0.92]].forEach(([x, k]) => {
      kit.tube(0.05, 0.07, 0.4, x, 0.02, -1.86, '#7a5238', 6);
      [[0.3, 0.3, 0.75], [0.25, 0.75, 0.7], [0.18, 1.18, 0.7]].forEach(([r, y, h], i) => kit.add(new THREE.ConeGeometry(r * k, h * k, 8).translate(0, (h * k) / 2, 0), toneOf('#2f6a44', i * 0.03), x, y * k, -1.86));
    });
  },
  // 서리를 막아주는 차밭 바람개비
  fans(kit) {
    [[-1.7, -1.5, 0.5], [1.5, 0.1, -0.3]].forEach(([x, z, turn]) => kit.within([x, 0, z], turn, 1, () => {
      kit.tube(0.03, 0.045, 1.9, 0, 0, 0, '#dfe3e6', 7);
      kit.box(0.1, 0.1, 0.26, 0, 1.86, 0, '#f3efe4');
      [0, 1].forEach((k) => kit.add(new THREE.BoxGeometry(0.09, 0.42, 0.015).translate(0, 0.22, 0).rotateZ(k * Math.PI + 0.5), '#c3ccd6', 0, 1.91, 0.15));
    }));
  },
  palms(kit) {
    [[-2.1, 1.7], [2.12, 1.35]].forEach(([x, high], i) => {
      kit.beam([x, 0, -1.85], [x + 0.12 * (i ? -1 : 1), high, -1.8], 0.09, '#8f7452');
      for (let k = 0; k < 9; k += 1) leafAt(kit, [x + 0.12 * (i ? -1 : 1), high, -1.8], k * 0.698 + i, 0.5, 0.22, 0.17, toneBy('#4f8f45', i * 9 + k, 0.1), 0.95, 3);
    });
  },
  // 이랑 끝마다 심는 장미
  roses(kit) {
    const { rows } = CROPS.grape;
    for (let i = 0; i < rows; i += 1) [-1, 1].forEach((side) => {
      clumpAt(kit, 0.11, side * 2.3, 0.16, rowAt(rows, i), '#4f8a40', i + side, 0.9, 0);
      for (let k = 0; k < 4; k += 1) kit.add(new THREE.OctahedronGeometry(0.036), i % 2 ? '#e8506a' : '#c8283a', side * 2.3 + Math.cos(k * 1.6 + i) * 0.08, 0.2 + 0.035 * k, rowAt(rows, i) + Math.sin(k * 1.6 + i) * 0.08);
    });
  },
  cypress(kit) {
    [[-2.14, 1.75], [-1.82, 1.45], [2.14, 1.6]].forEach(([x, high]) => {
      kit.tube(0.035, 0.04, 0.2, x, 0, -1.88, '#6b4c34', 6);
      kit.add(new THREE.SphereGeometry(1, 8, 9).scale(0.14, high / 2, 0.14), (p, y) => toneBy('#2f5a3a', p * 60 + y * 9, 0.06), x, 0.12 + high / 2, -1.88);
    });
  },
  // 꿀벌통
  hives(kit) {
    [-2.02, -1.7, -1.38].forEach((x, i) => {
      kit.box(0.24, 0.05, 0.22, x, 0.06, 1.86, '#8a6a48');
      kit.box(0.21, 0.24, 0.2, x, 0.11, 1.86, ['#f3efe4', '#7fb6cc', '#f0c65c'][i]);
      kit.box(0.26, 0.04, 0.25, x, 0.35, 1.86, '#9aa3ab');
      kit.box(0.12, 0.02, 0.02, x, 0.15, 1.97, '#3a2a20');
    });
  },
  // 물을 긷는 바람개비 펌프
  windpump(kit) {
    kit.within([2.05, 0, -1.78], -0.35, 1, () => {
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => kit.beam([x * 0.17, 0, z * 0.17], [x * 0.03, 1.75, z * 0.03], 0.03, '#9aa3ab'));
      [0.5, 1, 1.4].forEach((y) => [0, 1].forEach((k) => kit.box(0.3 - y * 0.15, 0.022, 0.022, 0, y, 0, '#9aa3ab', k * 1.57)));
      for (let k = 0; k < 12; k += 1) kit.add(new THREE.BoxGeometry(0.075, 0.26, 0.012).translate(0, 0.2, 0).rotateY(0.4).rotateZ(k * 0.5236), k % 2 ? '#dfe3e6' : '#c3ccd6', 0, 1.8, 0.12);
      kit.box(0.02, 0.2, 0.3, 0, 1.7, -0.28, '#c8443a');
    });
  },
  // 두레박을 매단 지렛대. 돌을 매달아 나일강의 물을 퍼 올린다.
  shadoof(kit) {
    kit.within([1.95, 0.05, 1.8], 0.5, 1, () => {
      [-0.12, 0.12].forEach((x) => kit.box(0.07, 0.75, 0.07, x, 0, 0, '#b8925c'));
      kit.box(0.36, 0.05, 0.06, 0, 0.72, 0, '#8a6a48');
      kit.beam([0, 0.55, -0.55], [0, 1.15, 0.75], 0.045, '#8a6a48');
      kit.ball(0.12, 0, 0.5, -0.58, '#a9855c', 8);
      kit.beam([0, 1.14, 0.74], [0, 0.42, 0.76], 0.012, '#e6d3a4');
      kit.tube(0.075, 0.055, 0.13, 0, 0.3, 0.76, '#8a5c34', 8);
    });
  },
  // 네덜란드 풍차
  mill(kit) {
    kit.within([-1.95, 0, -1.72], 0.45, 1, () => {
      kit.tube(0.21, 0.31, 0.5, 0, 0, 0, '#a8573f', 8);
      kit.tube(0.15, 0.24, 0.72, 0, 0.5, 0, '#4a3a30', 8);
      kit.tube(0.36, 0.36, 0.035, 0, 0.5, 0, '#f3efe4', 8);
      kit.add(new THREE.SphereGeometry(0.17, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), '#5f7a58', 0, 1.2, 0);
      for (let k = 0; k < 4; k += 1) {
        kit.add(new THREE.BoxGeometry(0.025, 0.66, 0.02).translate(0, 0.33, 0).rotateZ(k * 1.5708 + 0.5), '#8a5c34', 0, 1.24, 0.24);
        kit.add(new THREE.BoxGeometry(0.13, 0.52, 0.01).translate(0.07, 0.38, 0).rotateZ(k * 1.5708 + 0.5), '#f3efe4', 0, 1.24, 0.24);
      }
      kit.box(0.12, 0.22, 0.03, 0, 0, 0.29, '#2f6f4a');
    });
  },
};
// 밭 옆을 흐르는 도랑. 앞에 물꼬를 트는 나무 문이 있다.
function canalAt(kit, soil) {
  const x = -PATCH.wide + 0.17;
  [-0.13, 0.13].forEach((side) => kit.box(0.06, 0.16, 4.1, x + side, 0.02, 0, soil.wall || '#a5a6a5'));
  kit.box(0.21, 0.13, 4.06, x, 0.02, 0, '#6fb7d6');
  kit.box(0.05, 0.42, 0.06, x - 0.13, 0.05, 1.4, '#8a5c34');
  kit.box(0.05, 0.42, 0.06, x + 0.13, 0.05, 1.4, '#8a5c34');
  kit.box(0.34, 0.05, 0.07, x, 0.45, 1.4, '#6b4c34');
  kit.box(0.2, 0.2, 0.03, x, 0.2, 1.4, '#b98449');
}
// 앞길에 세워둔 농기계
function tractorAt(kit) {
  kit.within([1.42, PATCH.top, 1.76], Math.PI / 2, 0.92, () => {
    const wheel = (x, z, r, w) => {
      kit.add(new THREE.CylinderGeometry(r, r, w, 14).rotateZ(Math.PI / 2), '#2b2b2e', x, r, z);
      kit.add(new THREE.CylinderGeometry(r * 0.55, r * 0.55, w + 0.02, 10).rotateZ(Math.PI / 2), '#f0c65c', x, r, z);
    };
    [-1, 1].forEach((side) => {
      wheel(side * 0.26, -0.24, 0.27, 0.14);
      wheel(side * 0.21, 0.36, 0.16, 0.1);
      kit.box(0.17, 0.05, 0.42, side * 0.25, 0.5, -0.24, '#b8332b');
    });
    kit.box(0.24, 0.24, 0.6, 0, 0.26, 0.24, '#c8443a');
    kit.box(0.2, 0.16, 0.02, 0, 0.3, 0.54, '#3a3f4a');
    kit.tube(0.02, 0.024, 0.3, 0.07, 0.48, 0.36, '#4a5360', 6);
    kit.box(0.28, 0.1, 0.34, 0, 0.3, -0.24, '#3a3f4a');
    kit.box(0.22, 0.05, 0.2, 0, 0.42, -0.24, '#2b2b2e');
    kit.box(0.22, 0.2, 0.04, 0, 0.44, -0.36, '#2b2b2e');
    kit.beam([0, 0.42, 0], [0, 0.58, -0.08], 0.03, '#4a5360');
    kit.add(new THREE.TorusGeometry(0.075, 0.014, 5, 10).rotateX(1.1), '#2b2b2e', 0, 0.6, -0.08);
    // 뒤에 단 쟁기
    kit.box(0.5, 0.05, 0.06, 0, 0.22, -0.6, '#6f7b8a');
    [-0.18, 0, 0.18].forEach((x) => kit.beam([x, 0.22, -0.6], [x, 0.03, -0.7], 0.035, '#9aa3ab'));
  });
}
function patchModel(kit, soil, tier) {
  const { crop, wall, prop } = soil;
  const { rows, wet } = CROPS[crop];
  const { wide, deep, back, front, top } = PATCH;
  const [earth, grass] = [EARTH_TONES[crop], '#7fa850'];
  // 축대. 비탈에서는 이만큼 드러난다. 돌담이 있는 고장은 돌로 쌓는다.
  const side = wall || toneOf(earth, -0.05);
  kit.add(new THREE.BoxGeometry(wide * 2, 1.2, deep * 2, wall ? 14 : 6, 4, wall ? 12 : 6).translate(0, top - 0.6, 0), (x, y, z) => (y > top - 0.01 ? earth : toneBy(side, Math.floor(x * 4) * 3.1 + Math.floor(y * 6) * 7.7 + Math.floor(z * 4) * 5.3, 0.1)));
  // 앞길
  kit.box(wide * 2 - 0.12, 0.012, deep - front - 0.14, 0, top, (deep + front) / 2 - 0.02, toneOf(earth, 0.1));
  // 밭두렁
  const [rim, tall] = wall ? [0.17, 0.2] : [0.13, wet ? 0.13 : 0.06];
  const ring = [[wide * 2, rim, 0, -deep + rim / 2], [wide * 2, rim, 0, deep - rim / 2], [rim, deep * 2, -wide + rim / 2, 0], [rim, deep * 2, wide - rim / 2, 0]];
  if (wall) ring.forEach(([w, d, x, z], n) => {
    const long = Math.max(w, d);
    for (let i = 0, at = -long / 2; at < long / 2 - 0.05; i += 1) {
      const size = Math.min(0.2 + 0.18 * scatter(i * 1.7 + n * 13), long / 2 - at);
      const middle = at + size / 2;
      at += size;
      if (n === 1 && Math.abs(middle) < 0.55) continue; // 드나드는 데
      const [high, thick] = [tall * (0.8 + 0.45 * scatter(i * 2.9 + n)), rim * (0.85 + 0.3 * scatter(i * 4.3 + n))];
      kit.box(w > d ? size - 0.012 : thick, high, w > d ? thick : size - 0.012, w > d ? middle : x, top - 0.02, w > d ? z : middle, toneBy(wall, i * 5.1 + n * 17, 0.14));
    }
  });
  else ring.forEach(([w, d, x, z], n) => kit.box(w, tall, d, x, top - 0.02, z, toneBy(grass, n + rows, 0.05)));
  // 흙. 물을 대는 논은 평평하고, 밭은 줄마다 이랑을 세운다.
  if (wet) {
    kit.add(new THREE.BoxGeometry(wide * 2 - 0.26, 0.02, front - back + 0.2, 12, 1, 8), (x, y, z) => toneBy(earth, Math.floor(x * 3) * 3.3 + Math.floor(z * 3) * 7.1, 0.05), 0, top + 0.004, (front + back) / 2);
    kit.box(wide * 2 - 0.26, 0.12, 0.1, 0, top - 0.02, front + 0.06, grass);
  } else {
    if (GRASSY[crop]) kit.add(new THREE.BoxGeometry(wide * 2 - 0.3, 0.02, front - back, 16, 1, 14), (x, y, z) => (scatter(Math.floor(x * 5) * 3.3 + Math.floor(z * 5) * 7.1) < GRASSY[crop] ? toneBy(grass, x * 7 + z * 3, 0.07) : toneBy(earth, x * 5 + z * 9, 0.07)), 0, top + 0.004, (front + back) / 2);
    const [swell, across] = [{ potato: 0.12, tealeaf: 0.03, date: 0.02, mandarin: 0.025, olive: 0.02 }[crop] ?? 0.06, { date: 0.2, mandarin: 0.26, olive: 0.24, grape: 0.14 }[crop] ?? ((front - back) / rows) * 0.42];
    for (let i = 0; i < rows; i += 1) kit.add(new THREE.CylinderGeometry(1, 1, wide * 2 - 0.36, 7, 9, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2 + Math.PI).scale(1, swell, across), (x) => toneBy(toneOf(earth, -0.03), Math.floor(x * 3) * 3.3 + i * 7.1, 0.05), 0, top, rowAt(rows, i));
  }
  // 포도 덩굴이 타고 오르는 기둥과 철사, 밑동
  if (crop === 'grape') for (let i = 0; i < rows; i += 1) {
    const z = rowAt(rows, i);
    [-2.1, -0.7, 0.7, 2.1].forEach((x) => kit.box(0.055, 0.98, 0.055, x, top, z, '#a08463'));
    [0.5, 0.88].forEach((y) => kit.box(4.2, 0.012, 0.012, 0, top + y, z, '#c3ccd6'));
    alongRow(9, (x, k) => kit.beam([x, top, z], [x + 0.05 * (k % 2 ? 1 : -1), top + 0.52, z], 0.045, '#6b4c38'));
  }
  if (prop) PATCH_PROPS[prop](kit);
  if (tier > 0) canalAt(kit, soil);
  if (tier > 1) tractorAt(kit);
}
// 지을 자리를 보여줄 때는 다 익은 모습으로
function patchShow(kit, soil) {
  patchModel(kit, soil, 0);
  const { rows, dyes, ripes, bright } = CROPS[soil.crop];
  const dyeBy = (tint) => (color) => `#${new THREE.Color(color).multiply(new THREE.Color(tint)).getHexString()}`;
  for (let i = 0; i < rows; i += 1) kit.within([0, PATCH.top, rowAt(rows, i)], i % 2 ? Math.PI : 0, 1, () => {
    CROP_BODIES[soil.crop](kit, dyeBy(dyes.at(-1)[1]));
    CROP_FRUITS[soil.crop](kit, dyeBy(bright ? bright[i % bright.length] : ripes.at(-1)[1]));
  });
}
SOILS.forEach((soil) => {
  HOME_MODELS[`patch ${soil.name}`] = (kit) => patchModel(kit, soil, 0);
  HOME_MODELS[`patch 1 ${soil.name}`] = (kit) => patchModel(kit, soil, 1);
  HOME_MODELS[`patch 2 ${soil.name}`] = (kit) => patchModel(kit, soil, 2);
  HOME_MODELS[`patch show ${soil.name}`] = (kit) => patchShow(kit, soil);
});
GROWN.patch = ['patch', 'patch 1', 'patch 2'];
STYLE_NAMES.patch = Object.fromEntries(SOILS.map(({ name }) => [name, name]));
// flat: 멀리서도 크게 그리지 않고 제 크기로 남는다. level: 땅이 울퉁불퉁해도 가장 높은 데에 맞춰 반듯하게 놓는다.
HOME_SIZE.patch = { size: 2.55, tall: 0.95, rank: 4, block: 0, flat: true, level: true, stand: [0, 1.75], craft: [0, 1.2], post: [0.35, 1.76], pile: [-2, -1.74, -1.48, -1.22, -0.96, -1.87, -1.61, -1.35].map((x, i) => [x, i > 4 ? 0.3 : 0.09, i > 4 ? 1.8 : 1.78]) };

// 앞길에 쌓인 것. 이삭은 단으로 묶고, 나머지는 바구니에 담는다.
const sheaveAt = (color, tie) => (kit) => {
  kit.add(new THREE.CylinderGeometry(0.1, 0.075, 0.2, 8).translate(0, 0.1, 0), toneOf(color, -0.08));
  kit.add(new THREE.CylinderGeometry(0.17, 0.08, 0.2, 9).translate(0, 0.3, 0), (x, y, z) => toneBy(color, x * 50 + z * 70, 0.12));
  kit.tube(0.095, 0.095, 0.035, 0, 0.18, 0, tie, 8);
};
const basketAt = (colors, r = 0.05, many = 11) => (kit) => {
  kit.tube(0.19, 0.14, 0.2, 0, 0, 0, (x, y) => (Math.floor(y * 28) % 2 ? '#b98449' : '#a26f3a'), 10);
  kit.tube(0.2, 0.2, 0.025, 0, 0.19, 0, '#8a5c34', 10);
  for (let k = 0; k < many; k += 1) kit.add(new THREE.IcosahedronGeometry(r, 0), colors[k % colors.length], Math.cos(k * 2.4) * 0.036 * Math.sqrt(k + 0.3) * 1.25, 0.21 + 0.055 * (1 - k / many), Math.sin(k * 2.4) * 0.036 * Math.sqrt(k + 0.3) * 1.25);
};
const CROP_PILES = {
  rice: sheaveAt('#e3b541', '#b98449'),
  wheat: sheaveAt('#ecc873', '#a26f3a'),
  corn: basketAt(['#f3c43c', '#f7d668'], 0.055),
  potato: basketAt(['#b98d5a', '#8f5f7a', '#d0a56a'], 0.06),
  cotton: basketAt(['#ffffff', '#f1ede2'], 0.07),
  sunflower: basketAt(['#3a2f28', '#f0b52a', '#5b4a3c'], 0.045, 14),
  tulip: basketAt(['#e8413c', '#ffd23f', '#f58fb4', '#fbf7ee'], 0.055, 12),
  tealeaf: basketAt(['#8fbf4e', '#6fa63f', '#a9d650'], 0.05, 14),
  grape: basketAt(['#6a3f8c', '#7d4fa3', '#553070'], 0.045, 15),
  mandarin: basketAt(['#f28a1e', '#f7a13a'], 0.06),
  olive: basketAt(['#7d8a3f', '#4b3a55', '#94a04c'], 0.04, 15),
  coffee: basketAt(['#c22f2a', '#a3241f', '#e0563a'], 0.04, 15),
  lavender: basketAt(['#8a6cc4', '#a98be0', '#7d5cc4'], 0.05, 13),
  date: basketAt(['#8a4a1e', '#a5521e', '#c9762a'], 0.045, 14),
};

/* ---------- 작물 그리기 ---------- */

// 작물은 줄마다 하나씩, 같은 작물끼리 한 번에 그린다. 밭의 모형(homes.js) 위에 얹으므로 밭이 솟아오르는 동안에도 따라간다.
// 바람이 지나가면 잎이 물결친다. sway: 흔들리는 정도
function buildCrops({ scene, mergeGeometries, uniforms, homes }) {
  // 흔들리는 정도가 달라도 셰이더는 하나다. 키가 클수록 많이 휘게 모형을 만들 때 점마다 적어둔다(bend).
  const windy = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), uniforms, 'green');
  const shade = windy.onBeforeCompile;
  windy.onBeforeCompile = (shader) => {
    shade(shader);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n attribute float bend;\n uniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 stem = (instanceMatrix * vec4(position.x, 0.0, 0.0, 1.0)).xyz / ${BODY.toFixed(6)};
        float gust = sin(dot(stem, vec3(0.62, 0.4, 0.74)) * 1.15 - uTime * 1.5) + 0.45 * sin(dot(stem, vec3(-1.3, 0.8, 1.1)) * 1.9 - uTime * 2.7);
        transformed.x += gust * bend;
        transformed.z += gust * bend * 0.6;`);
  };
  windy.customProgramCacheKey = () => 'crop';
  const wavy = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.1 }), uniforms, 'green'); // 논물
  const flat = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), uniforms, 'green'); // 멀리서 보는 밭의 색
  const meshes = {};
  function meshOf(name, make, paint, sway = 0) {
    if (meshes[name]) return meshes[name];
    const kit = landmarkKit(THREE);
    make(kit);
    const geometry = mergeGeometries(kit.parts);
    const { position } = geometry.attributes;
    if (paint === windy) geometry.setAttribute('bend', new THREE.Float32BufferAttribute(Array.from({ length: position.count }, (_, i) => sway * Math.max(position.getY(i), 0) ** 2), 1));
    return (meshes[name] = copies(geometry, paint, 64));
  }
  function copies(geometry, paint, many) {
    const mesh = new THREE.InstancedMesh(geometry, paint, many);
    Object.assign(mesh, { count: 0, castShadow: paint === windy, receiveShadow: true, frustumCulled: false, visible: false, renderOrder: -2 }); // 밭과 땅보다 먼저 그린다.
    mesh.setColorAt(0, new THREE.Color('#ffffff'));
    scene.add(mesh);
    return mesh;
  }
  const same = (color) => color;
  const bodyOf = (crop) => meshOf(`${crop} body`, (kit) => CROP_BODIES[crop](kit, same), windy, CROPS[crop].sway);
  const fruitOf = (crop) => meshOf(`${crop} fruit`, (kit) => CROP_FRUITS[crop](kit, same), windy, CROPS[crop].sway);
  const long = PATCH.front - PATCH.back;
  const floodOf = () => meshOf('flood', (kit) => kit.add(new THREE.BoxGeometry(PATCH.wide * 2 - 0.26, 0.01, long + 0.1), '#ffffff', 0, 0, 0), wavy);
  const coverOf = () => meshOf('cover', (kit) => kit.add(new THREE.BoxGeometry(PATCH.wide * 2 - 0.3, 0.16, long, 1, 1, 1), '#ffffff', 0, 0.08, 0), flat);
  const [matrix, spot, tint, other] = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Color(), new THREE.Color()];
  function put(name, mesh, pose, [y, z, turn, wide, high], color) {
    let now = mesh;
    if (now.count >= now.instanceMatrix.count) {
      // 자리가 모자라면 두 배로 늘린다.
      now = copies(mesh.geometry, mesh.material, mesh.instanceMatrix.count * 2);
      now.instanceMatrix.array.set(mesh.instanceMatrix.array);
      now.instanceColor.array.set(mesh.instanceColor.array);
      Object.assign(now, { count: mesh.count, visible: mesh.visible });
      scene.remove(mesh);
      mesh.dispose();
      meshes[name] = now;
    }
    spot.makeRotationY(turn).scale(new THREE.Vector3(1, high, wide)).setPosition(0, y, z);
    now.setMatrixAt(now.count, matrix.multiplyMatrices(pose, spot));
    now.setColorAt(now.count, color);
    now.count += 1;
  }
  // [자리, 색]들 사이의 색
  function blend(out, list, k, at = 1) {
    const next = list.findIndex((stop) => stop[0] >= k);
    if (next <= 0) return out.set(list[next < 0 ? list.length - 1 : 0][at]);
    const [a, b] = [list[next - 1], list[next]];
    return out.set(a[at]).lerp(other.set(b[at]), (k - a[0]) / (b[0] - a[0]));
  }
  // 지금 모습 { grown 자란 정도, cut 거둔 줄, bare 빈 밭인지, old 다 자란 나무인지 }. 되감는 동안에는 달력만 보고 정한다.
  function stateAt(item, months, year) {
    if (year === null) return { grown: grownOf(item, months), cut: rowsCut(item), bare: !item.sown, stub: item.reaped > 0, old: item.reaped > 0 };
    const { sow = reapsBack(item), reaps } = seasonsOf(item);
    const month = (year * 12 + (item.up.y < 0 && !soilOf(item).when ? 6 : 0)) % 12;
    const past = (month - sow + 12) % 12;
    const whole = (reaps.at(-1) - sow + 12) % 12;
    if (past > whole + 1.6) return { grown: 0, cut: 0, bare: cropOf(item).sow !== undefined, stub: true, old: true };
    return { grown: Math.min(past / whole, 1), cut: Math.floor(clamp01((past - whole) / 1.6) * cropOf(item).rows), bare: false, stub: true, old: true };
  }
  const reapsBack = (item) => (seasonsOf(item).reaps.at(-1) + 6) % 12; // 나무는 거두기 여섯 달 앞부터 열매를 맺는다.
  function draw(item, pose, months, year, close) {
    const soil = soilOf(item);
    const { rows, dyes, ripes, from, stub, wet, far, leaf, bright } = CROPS[soil.crop];
    const now = stateAt(item, months, year);
    const calendar = year === null ? calendarAt(item, months) : (year * 12 + (item.up.y < 0 && !soil.when ? 6 : 0)) % 12;
    const tree = seasonsOf(item).sow === undefined;
    if (!close) {
      if (now.bare && !tree) return;
      if (now.cut >= rows && !tree) return;
      tint.set(far[0]).lerp(other.set(far[1]), ease(0.6, 1, now.grown));
      if (leaf) blend(tint, leaf, calendar, 2);
      put('cover', coverOf(), pose, [PATCH.top + 0.02, (PATCH.front + PATCH.back) / 2, 0, 1, 0.4 + 0.6 * now.grown], tint);
      return;
    }
    // 어린 싹은 물에 잠겨 있고, 익기 전에 물을 뺀다.
    const deep = wet && !now.bare ? 1 - ease(0.7, 0.88, now.grown) : 0;
    if (deep) put('flood', floodOf(), pose, [PATCH.top + 0.02 + 0.055 * deep, (PATCH.front + PATCH.back) / 2, 0, 1, 1], tint.set('#8fc3d6'));
    const size = tree ? (now.old ? 1 : mix(0.45, 1, now.grown)) : mix(0.16, 1, ease(0, 0.85, now.grown));
    for (let i = 0; i < rows; i += 1) {
      const place = (wide, high) => [PATCH.top + ({ potato: 0.1 }[soil.crop] ?? 0.02), rowAt(rows, i), i % 2 ? Math.PI : 0, wide, high];
      const done = i < now.cut;
      if (!tree && (now.bare || done)) {
        if (stub && (done || now.stub)) put(`${soil.crop} body`, bodyOf(soil.crop), pose, place(0.8, 0.17), tint.set(stub));
        continue;
      }
      let leafy = 1;
      blend(tint, dyes, now.grown);
      if (leaf) {
        const next = Math.max(leaf.findIndex(([at]) => at >= calendar), 1);
        const [a, b] = [leaf[next - 1], leaf[next]];
        leafy = mix(a[1], b[1], (calendar - a[0]) / (b[0] - a[0]));
        blend(tint, leaf, calendar, 2);
      }
      if (leafy > 0.04) put(`${soil.crop} body`, bodyOf(soil.crop), pose, place(leaf ? leafy : mix(0.6, 1, size), leaf ? mix(0.8, 1, leafy) : size), tint);
      if (done || now.grown < from || (tree && now.bare)) continue;
      // 이삭은 잎과 같은 높이에서 여물고, 열매는 조금씩 커진다.
      const swell = ease(from, Math.min(from + 0.25, 1), now.grown);
      blend(tint, ripes, now.grown);
      if (bright && now.grown > 0.8) tint.set(bright[(i + item.no) % bright.length]);
      put(`${soil.crop} fruit`, fruitOf(soil.crop), pose, place(mix(0.6, 1, swell), size * mix(0.75, 1, swell)), tint);
    }
  }
  let stamp = '';
  // 셰이더는 시작할 때 미리 준비해 둔다.
  const first = new THREE.InstancedMesh(new THREE.BufferGeometry(), windy, 1);
  first.setColorAt(0, new THREE.Color('#ffffff'));
  scene.add(warmUp(first));
  first.geometry.setAttribute('bend', new THREE.Float32BufferAttribute([0, 0, 0], 1));
  const pool = new THREE.InstancedMesh(new THREE.BufferGeometry(), wavy, 1);
  pool.setColorAt(0, new THREE.Color('#ffffff'));
  scene.add(warmUp(pool));
  return {
    // months: 지금 달, away: 카메라의 거리, year: 되감는 중이면 그때의 철(0~1), 아니면 null
    update({ months, away, year = null }) {
      const list = homes.list.filter((item) => item.kind === 'patch' && item.shown > 0);
      const close = away < PATCH.see;
      // 달라진 것이 있을 때만 다시 적는다.
      const words = list.map((item) => {
        const place = homes.placeBy(item);
        if (!place?.seen) return '';
        const { grown, cut, bare } = stateAt(item, months, year);
        return `${item.no} ${item.style} ${Math.round(grown * 90)} ${cut} ${bare} ${item.built} ${item.up.x}`;
      }).join() + close + (year === null ? Math.floor(months * 8) : Math.floor(year * 60));
      if (words === stamp) return;
      stamp = words;
      Object.values(meshes).forEach((mesh) => { mesh.count = 0; });
      list.forEach((item) => {
        const place = homes.placeBy(item);
        if (place?.seen && item.built > 0) draw(item, place.pose, months, year, close);
      });
      Object.values(meshes).forEach((mesh) => {
        mesh.visible = mesh.count > 0;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      });
    },
    meshes,
  };
}
