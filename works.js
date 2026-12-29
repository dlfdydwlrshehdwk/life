// 모으는 시설: 키운 나무꾼 집·채석장·베 짜는 집·우물·창고·발전소, 시멘트 공장, 철광산, 석유 시추탑의 모형과 숲·돌산·유전의 자리
//
// 드는 재료와 모으는 양은 making.js의 RECIPES와 GROWS에, 재료를 꺼내 쓰는 셈은 town.js에 있다.
// 나무꾼 집은 이름난 숲(WOODS), 채석장은 이름난 돌산(QUARRIES), 철광산은 이름난 철산(nature.js의 IRON) 곁에만, 시추탑은 이름난 유전(OIL) 안에만 짓는다.
// 어디에 지었는지는 건물의 field(그곳의 이름)에 적히고 저장된다. 캔 양도 그 이름으로 적으니(game.dug) 이름은 넷을 통틀어 겹치지 않게 하고, 바꾸지 않는다.

// 이름난 숲. at: [위도, 경도], many: 벨 수 있는 나무의 개수, full: 지도에 적는 이름, tale: 자리를 고를 때 하는 말, tree: 자라는 나무(없으면 그 고장의 나무), tall: 나무가 몇 배로 큰지
// 실제로 이름난 숲만 넣고, 작은 나라의 숲은 작게, 밀림과 침엽수림은 크게 둔다. 그래야 배를 타고 나갈 까닭이 생긴다.
const WOODS = [
  { name: '청송', full: '청송 솔숲', at: [35.95, 128.65], many: 500, tree: 'pine', tale: '이름부터 푸른 소나무인 고장이에요. 숲이 아담해서 아껴 베어야 해요' },
  { name: '개마고원', full: '개마고원 잎갈나무숲', at: [40, 127.1], many: 1500, tree: 'pine', tale: '한반도의 지붕이라 불리는 높은 땅이에요. 곧은 나무가 빽빽해요' },
  { name: '요시노', full: '요시노 삼나무숲', at: [34.25, 136], many: 1200, tree: 'pine', tale: '일본에서 오백 년 동안 심고 가꾼 숲이에요' },
  { name: '다싱안링', full: '다싱안링 숲', at: [50.5, 122.5], many: 4000, tale: '중국에서 가장 큰 숲이에요. 겨울이면 나무까지 꽁꽁 얼어요' },
  { name: '시호테알린', full: '시호테알린 숲', at: [45.5, 136], many: 3000, tale: '호랑이가 사는 러시아 바닷가의 숲이에요. 도끼질은 조용히 해요' },
  { name: '서고츠', full: '서고츠 티크숲', at: [13.5, 75.7], many: 2500, tale: '배를 만들던 단단한 티크가 자라는 인도의 숲이에요' },
  { name: '보르네오', full: '보르네오 밀림', at: [1, 114], many: 6000, tall: 1.25, tale: '오랑우탄이 사는 밀림이에요. 나무가 하늘을 다 가려요' },
  { name: '시베리아', full: '시베리아 타이가', at: [60, 98], many: 9000, tale: '세상에서 가장 넓은 침엽수림이에요. 끝이 안 보여요' },
  { name: '핀란드', full: '핀란드 자작나무숲', at: [63, 27.5], many: 3500, tale: '호수마다 숲이 비치는 나라예요. 땅보다 나무가 더 많아 보여요' },
  { name: '검은숲', full: '독일 검은숲', at: [48.2, 8.3], many: 2000, tree: 'pine', tale: '한낮에도 어두워서 검은숲이래요. 뻐꾸기시계의 고향이에요' },
  { name: '콩고', full: '콩고 밀림', at: [0, 20], many: 9000, tall: 1.25, tale: '아마존 다음으로 큰 밀림이에요. 고릴라가 지켜보고 있을지도 몰라요' },
  { name: '아마존', full: '아마존 밀림', at: [-5, -63], many: 10000, tall: 1.3, tale: '세상에서 가장 큰 밀림이에요. 베고 또 베어도 숲이에요' },
  { name: '메인', full: '메인 소나무숲', at: [45.8, -69], many: 3000, tree: 'pine', tale: '돛대로 쓸 만큼 곧은 소나무가 자라는 미국의 숲이에요' },
  { name: '레드우드', full: '레드우드 숲', at: [41.2, -123.4], many: 4000, tree: 'pine', tall: 1.75, tale: '세상에서 키가 가장 큰 나무들이 사는 미국의 숲이에요. 목이 꺾이게 올려다봐요' },
  { name: '그레이트베어', full: '그레이트베어 숲', at: [53.5, -126.5], many: 6000, tale: '하얀 곰이 사는 캐나다 바닷가의 숲이에요' },
  { name: '발디비아', full: '발디비아 숲', at: [-40.6, -73.1], many: 2500, tale: '수천 살 먹은 나무가 자라는 칠레의 비 많은 숲이에요' },
  { name: '태즈메이니아', full: '태즈메이니아 숲', at: [-42, 146.5], many: 2500, tale: '호주 남쪽 섬의 숲이에요. 유칼립투스 냄새가 시원해요' },
];
// 이름난 돌산. 값의 뜻은 숲과 같다. stone: 돌의 색(crags.js의 CRAG_STONES. 없으면 잿빛 화강암). 산의 모습은 crags.js가 만들고, 많이 묻힌 산일수록 크다.
const QUARRIES = [
  { name: '익산', full: '익산 돌산', at: [36, 127], many: 500, stone: 'pink', tale: '한국에서 화강암으로 이름난 고장이에요. 곱지만 많지는 않아요' },
  { name: '슈옌', full: '슈옌 돌산', at: [41.8, 124], many: 1200, stone: 'green', tale: '옥돌로 이름난 중국의 고장이에요. 옥 말고 그냥 돌도 많아요' },
  { name: '라이저우', full: '라이저우 돌산', at: [37.1, 120.1], many: 2500, tale: '중국에서 돌의 고장이라 불려요. 화강암과 대리석이 나요' },
  { name: '이나다', full: '이나다 돌산', at: [36.3, 140.1], many: 1200, tale: '일본에서 이름난 흰 화강암이 나요' },
  { name: '마크라나', full: '마크라나 대리석산', at: [27, 74.7], many: 4000, stone: 'white', tale: '타지마할의 하얀 대리석이 여기서 나왔어요' },
  { name: '코엘가', full: '코엘가 대리석산', at: [54.6, 60.9], many: 4000, stone: 'white', tale: '러시아 우랄의 하얀 대리석이 나는 곳이에요' },
  { name: '아피온', full: '아피온 대리석산', at: [38.8, 30.6], many: 4000, stone: 'white', tale: '로마 사람들도 여기 대리석을 배에 실어 갔어요. 튀르키예의 돌산이에요' },
  { name: '함마마트', full: '함마마트 돌산', at: [25.9, 33.3], many: 5000, stone: 'sand', tale: '파라오가 돌을 캐러 원정대를 보내던 이집트의 골짜기예요' },
  { name: '카라라', full: '카라라 대리석산', at: [44.2, 10.3], many: 3500, stone: 'white', tale: '미켈란젤로가 돌을 고르러 오던 이탈리아의 하얀 산이에요' },
  { name: '이데피오르', full: '이데피오르 돌산', at: [59.3, 11.5], many: 3000, tale: '노르웨이의 단단한 화강암이 나요. 큰 조각상을 통째로 깎아낸 돌이에요' },
  { name: '러스텐버그', full: '러스텐버그 돌산', at: [-25.7, 27.3], many: 6000, stone: 'black', tale: '검고 반들반들한 화강암으로 이름난 남아프리카의 땅이에요' },
  { name: '배러', full: '배러 화강암산', at: [44.6, -72], many: 4000, tale: '세상의 화강암 수도라고 스스로 부르는 미국의 고장이에요' },
  { name: '카쇼에이루', full: '카쇼에이루 돌산', at: [-20.4, -41.3], many: 9000, stone: 'pink', tale: '온 세상에 돌을 실어 보내는 브라질의 고장이에요. 산이 통째로 돌이에요' },
  { name: '머루야', full: '머루야 화강암산', at: [-35.9, 149.8], many: 3000, tale: '시드니 하버브리지의 기둥을 쌓은 돌이 여기서 나왔어요' },
];
// 큰 숲일수록 넓게 뭉쳐 있다(사람 키의 몇 배).
const wideOf = ({ many }) => 2.3 + Math.sqrt(many) * 0.031;

// 이름난 유전. at: [위도, 경도], rich: 몇 배로 나오는지, tale: 시추탑 자리를 고를 때 하는 말. 실제로 석유로 이름난 곳만 넣는다.
const OIL = [
  { name: '가와르', at: [25.2, 49.3], rich: 2, tale: '사우디아라비아의 세상에서 가장 큰 유전이에요. 두 배로 나와요' },
  { name: '부르간', at: [29, 47.9], rich: 2, tale: '쿠웨이트의 모래밭 밑이 온통 석유예요. 두 배로 나와요' },
  { name: '키르쿠크', at: [35.5, 44.4], rich: 2, tale: '이라크의 오래된 유전이에요. 수천 년 동안 꺼지지 않은 불이 있어요. 두 배로 나와요' },
  { name: '후제스탄', at: [31.3, 49], rich: 2, tale: '중동에서 석유가 처음 솟은 이란의 땅이에요. 두 배로 나와요' },
  { name: '바쿠', at: [40.4, 49.5], rich: 1, tale: '땅에서 불이 솟는다고 불의 나라로 불리던 곳이에요' },
  { name: '삼틀로르', at: [61.2, 76.6], rich: 1, tale: '러시아 시베리아의 늪 밑에 있는 큰 유전이에요' },
  { name: '퍼미언', at: [31.9, -102], rich: 1, tale: '미국 텍사스의 들판마다 펌프가 끄덕이는 곳이에요' },
  { name: '마라카이보', at: [10, -71.3], rich: 1, tale: '베네수엘라의 호숫가에 있는 유전이에요' },
  { name: '니제르 삼각주', at: [5.3, 6.4], rich: 1, tale: '나이지리아의 강어귀에 있는 유전이에요' },
];
// 그것을 캘 수 있는 곳들. RECIPES의 field가 이 이름이다. far: 한가운데에서 이만큼까지 짓는다(사람 키의 몇 배. 곳마다 다르면 spots에 적는다), no: 벗어났을 때 하는 말, empty: 다 캔 곳을 골랐을 때 하는 말, low: 거의 다 캤을 때 하는 말, gone: 거기 지은 것이 멈췄을 때 하는 말
const FIELDS = {
  wood: { spots: WOODS.map((spot) => ({ ...spot, wide: wideOf(spot), far: wideOf(spot) + 8 })), no: '이름난 숲 곁에만 지을 수 있어요', empty: '여기 나무는 다 베었어요. 다른 숲을 찾아봐요', low: '숲이 듬성듬성해졌어요', gone: '숲을 다 베었어요. 허물고 다른 숲을 찾아가요', icon: 'wood' },
  stone: { spots: QUARRIES.map((spot) => ({ ...spot, wide: cragWide(spot.many), far: cragWide(spot.many) + CRAG.room })), no: '이름난 돌산 곁에만 지을 수 있어요', empty: '여기 돌은 다 캤어요. 다른 돌산을 찾아봐요', low: '돌산이 많이 낮아졌어요', gone: '돌산이 바닥났어요. 허물고 다른 돌산을 찾아가요', icon: 'stone' },
  iron: { spots: IRON.map(({ name, at }) => ({ name: name.replace(' 철산', ''), full: name, at, rich: 1, tale: '땅속에 철광석이 아직 많이 묻혀 있어요' })), far: 24, no: '이름난 철산 곁에만 지을 수 있어요', empty: '여기 묻힌 것은 다 캤어요. 다른 곳을 찾아봐요', gone: '밑바닥까지 텅 비었어요. 허물고 다른 곳을 찾아가요', icon: 'iron' },
  oil: { spots: OIL.map((spot) => ({ ...spot, full: `${spot.name} 유전` })), far: 40, no: '석유가 묻힌 곳에만 지을 수 있어요', empty: '여기 묻힌 것은 다 캤어요. 다른 곳을 찾아봐요', gone: '밑바닥까지 텅 비었어요. 허물고 다른 곳을 찾아가요', icon: 'oil' },
};
const placeFields = () => Object.values(FIELDS).forEach(({ spots }) => spots.forEach((spot) => { spot.up = direction(...spot.at); })); // 게임을 시작할 때 한 번 부른다.
// 그 자리에서 나는 곳. 벗어났으면 undefined
const fieldAt = (field, up) => FIELDS[field].spots.find((spot) => spot.up.distanceTo(up) * RADIUS < (spot.far || FIELDS[field].far) * BODY);
// 그 시설이 선 곳이 몇 배로 나오는지
const richOf = ({ kind, field }) => (field && FIELDS[RECIPES[kind].field]?.spots.find(({ name }) => name === field)?.rich) || 1;

/* ---------- 모형. 사람 키가 1, 바닥이 원점, 앞이 +Z. 이웃이 서는 자리와 쌓이는 자리는 키우기 전과 같게 둔다. ---------- */

const [GIRDER, CASTING, CHALK, RUBBER] = ['#4a5360', '#6f7b8a', '#cfccc2', '#3a3f4a'];
// 벽돌 기관실. front, side: 창의 자리, arch: 창 위가 둥근지
function hallOf(kit, { w, d, h, x = 0, z = 0, wall, line, front = [], side = [], tall = 0.62, wide = 0.42, sill = 0.55 }) {
  kit.box(w, h, d, x, 0, z, wall);
  [sill - 0.12, h - 0.14].forEach((y) => kit.box(w + 0.05, 0.08, d + 0.05, x, y, z, line));
  [-1, 1].forEach((a) => [-1, 1].forEach((b) => kit.box(0.14, h + 0.02, 0.14, x + a * (w / 2 - 0.04), 0, z + b * (d / 2 - 0.04), line)));
  front.forEach((at) => [1, -1].forEach((way) => windowAt(kit, x + at, sill, z + way * (d / 2 + 0.01), wide, tall, GIRDER, way > 0 ? 0 : Math.PI)));
  side.forEach((at) => [1, -1].forEach((hand) => windowAt(kit, x + hand * (w / 2 + 0.01), sill, z + at, wide, tall, GIRDER, (hand * Math.PI) / 2)));
}
// 벽돌 굴뚝. 띠를 두른다.
function chimneyOf(kit, x, z, from, top, r, color, band) {
  kit.tube(r * 0.72, r, top - from, x, from, z, color, 12);
  [0.55, 0.8, 0.98].forEach((k) => {
    const wide = mix(r, r * 0.72, k) + 0.035;
    kit.tube(wide, wide, 0.09, x, mix(from, top, k) - 0.03, z, band, 12);
  });
}
// 톱니 모양으로 겹친 지붕. 가파른 쪽은 유리라서 밤에 빛난다. many: 톱니 수
function sawRoof(kit, w, d, x, y, z, many, high, roof, wall) {
  const each = w / many;
  for (let i = 0; i < many; i += 1) {
    kit.within([x - w / 2 + each * (i + 0.5), 0, z], Math.PI / 2, 1, () => {
      const half = each / 2;
      prism(kit, [[half, y], [half, y + 0.05], [-half + 0.04, y + high], [-half, y + high], [-half, y]], d / 2 + 0.05, (side) => (side < 0 ? wall : [wall, roof, GIRDER, LAMP, wall][side]));
    });
    [-0.36, 0, 0.36].forEach((k) => kit.box(0.05, high, 0.05, x - w / 2 + each * i, y, z + d * k, GIRDER));
  }
}
// 비스듬히 올라가는 띠. 위에 실린 것은 colors로 얹는다.
function conveyorOf(kit, a, b, wide, colors) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const flat = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const middle = a.map((v, i) => (v + b[i]) / 2);
  const geometry = (w, h, up) => new THREE.BoxGeometry(w, h, long).translate(0, up, 0).rotateX(-Math.atan2(b[1] - a[1], flat));
  kit.within(middle, Math.atan2(b[0] - a[0], b[2] - a[2]), 1, () => {
    kit.add(geometry(wide, 0.05, 0), RUBBER);
    [-1, 1].forEach((hand) => kit.add(geometry(0.06, 0.14, 0).translate(hand * (wide / 2 + 0.02), 0, 0), CASTING));
  });
  colors.forEach((color, i) => {
    const k = (i + 0.6) / colors.length;
    const [x, y, z] = a.map((v, axis) => mix(v, b[axis], k));
    kit.add(new THREE.OctahedronGeometry(wide * 0.3, 0), color, x, y + 0.1, z, i * 1.3);
  });
  [0.35, 0.72].forEach((k) => {
    const [x, y, z] = a.map((v, axis) => mix(v, b[axis], k));
    if (y > 0.3) kit.box(0.07, y, 0.07, x, 0, z, GIRDER);
  });
}
// 둥근 통. 밑이 바닥에 닿는 저장 탑이나 기름통
function vatOf(kit, x, z, r, h, color, band, roof, y = 0) {
  kit.tube(r, r, h, x, y, z, color, 16);
  [0.1, 0.5, 0.9].forEach((k) => kit.tube(r + 0.02, r + 0.02, 0.05, x, y + h * k, z, band, 16));
  kit.tube(r * 0.12, r * 1.05, r * 0.45, x, y + h, z, roof, 16);
}
// 둥근 톱. 옆면이 X를 본다.
function sawOf(kit, x, y, z, r) {
  kit.add(new THREE.CylinderGeometry(r, r, 0.03, 20).rotateZ(Math.PI / 2), '#c9d0d8', x, y, z);
  for (let i = 0; i < 16; i += 1) kit.add(new THREE.ConeGeometry(r * 0.13, r * 0.22, 4).translate(0, r * 1.04, 0).rotateX((i * Math.PI) / 8), '#e9eef4', x, y, z);
  kit.add(new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.09, 10).rotateZ(Math.PI / 2), GIRDER, x, y, z);
}
// 긴 쪽이 X인 통나무
const trunkOf = (kit, long, r, x, y, z, color = '#a9763f') => kit.add(new THREE.CylinderGeometry(r, r, long, 8).rotateZ(Math.PI / 2), (a) => (Math.abs(a) > long / 2 - 0.02 ? '#e0bd86' : color), x, y, z);
// 켜놓은 널빤지 더미
function planksOf(kit, x, z, long, rows) {
  for (let row = 0; row < rows; row += 1) {
    [-0.16, 0, 0.16].forEach((d, i) => kit.box(long, 0.06, 0.14, x, 0.05 + row * 0.1, z + d, ['#e0bd86', '#d3a868', '#e6c890'][(row + i) % 3]));
    [-0.35, 0.35].forEach((k) => kit.box(0.06, 0.04, 0.46, x + long * k, 0.01 + row * 0.1, z, '#8a5c34'));
  }
}
// 땅 위로 나온 관. 꺾이는 데마다 둥근 이음매가 있다.
function pipeOf(kit, points, r, color) {
  points.forEach((point, i) => {
    kit.ball(r * 1.35, ...point, GIRDER, 8);
    if (i) kit.beam(points[i - 1], point, r * 1.7, color);
  });
}
// 돌리는 손잡이
const valveOf = (kit, x, y, z, r) => {
  kit.add(new THREE.TorusGeometry(r, r * 0.2, 6, 14), '#c8443a', x, y, z);
  [0, 1].forEach((i) => kit.box(i ? r * 0.25 : r * 2, i ? r * 2 : r * 0.25, 0.03, x, y - (i ? r : r * 0.12), z, '#c8443a'));
};

const REDROCK = ['#8a4a34', '#a65f42', '#7a3f2e', '#b07052'];
// 철광산의 바탕: 붉은 띠가 겹겹이 쌓인 땅을 계단으로 파낸 자리
function openPit(kit) {
  kit.tube(1.88, 1.96, 0.4, 0, -0.37, 0, '#9c6a52', 13);
  [[2.7, 1.75, 0.72, 0, -1.3], [2.3, 1.2, 0.66, 0.05, -0.72], [1.9, 0.62, 0.62, 0.02, -0.16]].forEach(([w, h, d, x, z], row) => {
    // 붉은 층과 잿빛 층이 번갈아 나온다.
    for (let layer = 0; layer < 5; layer += 1) {
      const thick = (h + 0.05) / 5;
      kit.box(w + 0.05 * scatter(row * 5 + layer), thick, d + 0.06 * scatter(row * 7 + layer + 0.3), x, -0.05 + layer * thick, z, layer % 2 ? '#7d6f6a' : REDROCK[(row + layer) % 4]);
    }
    kit.box(w - 0.02, 0.05, d - 0.02, x, h - 0.03, z, '#c08a6a');
  });
  [[0.7, 1.4, -0.95, 3], [0.62, -1.45, -0.9, 7], [0.4, -1.4, -0.15, 13]].forEach(([r, x, z, seed]) => boulderOf(kit, [r, r * 1.5, r], [x, 0, z], REDROCK, seed, r * 1.1));
  // 단마다 걸친 사다리
  [[-0.55, 0.2, 0.14, 0.62, 0.02], [0.5, 0.62, -0.32, 1.2, -0.46]].forEach(([x, low, z, top, back]) => {
    [-0.12, 0.12].forEach((d) => kit.beam([x + d, low - 0.2, z + 0.12], [x + d, top + 0.12, back], 0.045, '#8a5c34'));
    [0.2, 0.5, 0.8].forEach((k) => kit.beam([x - 0.12, mix(low - 0.2, top, k), mix(z + 0.12, back, k)], [x + 0.12, mix(low - 0.2, top, k), mix(z + 0.12, back, k)], 0.035, '#a9763f'));
  });
  // 깨던 광석과 곡괭이
  boulderOf(kit, [0.34, 0.28, 0.3], [-1, 0.1, 0.72], REDROCK, 23);
  kit.beam([-1.5, 0, 0.5], [-1.36, 0.74, 0.24], 0.045, '#8a5c34');
  kit.beam([-1.54, 0.64, 0.44], [-1.18, 0.68, 0.06], 0.05, CASTING);
}
// 건물에서 끄덕이는 것: 모형 이름 → 저마다 [옆, 앞, 도는 각도]. 들보(nodArm)만 homes.js가 따로 그려서 움직인다.
const NODS = { 'derrick 1': [[-1.28, 0.55, Math.PI * 0.62], [0.22, -0.3, 0.1]] };
const NOD = { high: 1.12, swing: 0.2, pace: 1.5 }; // 축의 높이(키), 끄덕이는 각도, 빠르기
// 끄덕이는 펌프에서 움직이지 않는 부분. 앞(+Z)으로 머리가 온다.
function pumpjackOf(kit, [x, z, turn], color) {
  kit.within([x, 0, z], turn, 1, () => {
    kit.box(0.42, 0.08, 1.5, 0, 0, -0.1, '#8d8b86');
    [-0.14, 0.14].forEach((d) => [-0.3, 0.3].forEach((e) => kit.beam([d * 1.3, 0.06, e], [d * 0.4, 1.06, 0], 0.07, color)));
    kit.beam([0, 1.08, 0.99], [0, 0.12, 0.99], 0.03, '#dfe6ee');
    kit.tube(0.07, 0.1, 0.26, 0, 0, 0.99, GIRDER, 8);
    // 바퀴와 전동기
    [-0.17, 0.17].forEach((d) => {
      kit.add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 12).rotateZ(Math.PI / 2), GIRDER, d, 0.42, -0.62);
    });
    kit.box(0.26, 0.24, 0.24, 0, 0.08, -0.62, CASTING);
  });
}
// 끄덕이는 들보. 축이 원점이다. 앞에 말머리, 뒤에 추와 바퀴로 이어지는 쇠막대가 달렸다.
function nodArm(kit, color = '#e0a83a') {
  kit.beam([0, 0, -0.66], [0, 0, 0.74], 0.12, color);
  kit.add(new THREE.CylinderGeometry(0.34, 0.34, 0.13, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2), color, 0, 0, 0.7);
  kit.box(0.3, 0.26, 0.24, 0, -0.16, -0.68, '#c8443a');
  [-0.17, 0.17].forEach((d) => kit.beam([d, -0.62, -0.62], [d * 0.7, 0, -0.6], 0.045, CASTING));
}
// 쇠나 나무로 짠 시추탑
function rigOf(kit, x, z, high, wide, color, brace) {
  kit.box(wide * 2.5, 0.1, wide * 2.5, x, 0.18, z, '#8a5c34');
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
    kit.box(0.14, 0.2, 0.14, x + a * wide, 0, z + b * wide, GIRDER);
    kit.beam([x + a * wide, 0.2, z + b * wide], [x + a * wide * 0.22, high, z + b * wide * 0.22], 0.09, color);
  });
  const at = (k) => wide * mix(1, 0.22, k);
  const rows = Math.round(high / 0.75);
  for (let i = 0; i < rows; i += 1) {
    const [low, top] = [i / rows, (i + 1) / rows];
    const [y, up] = [mix(0.2, high, low), mix(0.2, high, top)];
    [-1, 1].forEach((side) => {
      kit.beam([x - at(top), up, z + side * at(top)], [x + at(top), up, z + side * at(top)], 0.055, brace);
      kit.beam([x + side * at(top), up, z - at(top)], [x + side * at(top), up, z + at(top)], 0.055, brace);
      kit.beam([x - at(low), y, z + side * at(low)], [x + at(top), up, z + side * at(top)], 0.035, brace);
      kit.beam([x + side * at(low), y, z + at(low)], [x + side * at(top), up, z - at(top)], 0.035, brace);
    });
  }
  // 꼭대기의 도르래와 가운데로 내려오는 관
  kit.box(wide * 0.9, 0.12, wide * 0.9, x, high - 0.02, z, GIRDER);
  kit.ball(0.07, x, high + 0.2, z, LAMP, 8);
  kit.tube(0.05, 0.05, high - 0.3, x, 0.2, z, CASTING, 8);
  kit.box(0.24, 0.3, 0.2, x, high * 0.52, z, '#c8443a');
  kit.tube(0.16, 0.2, 0.34, x, 0.28, z, GIRDER, 10);
}

Object.assign(HOME_MODELS, {
  /* 제재소: 둥근 톱으로 통나무를 켠다. */
  'lumber 1'(kit) {
    const [wood, dark, cut] = ['#a9763f', '#6b4c34', '#e0bd86'];
    kit.box(3.3, 0.5, 2.5, 0, -0.44, -0.4, '#8d8577');
    // 널빤지 벽을 두른 긴 작업장
    kit.box(2.9, 1.5, 1.55, 0, 0.02, -0.75, '#8a5c34');
    for (let i = 0; i < 11; i += 1) [0.04, -1.54].forEach((z) => kit.box(0.25, 1.48, 0.06, -1.32 + i * 0.264, 0.04, z, i % 2 ? wood : '#b98449'));
    for (let i = 0; i < 6; i += 1) [-1.46, 1.46].forEach((x) => kit.box(0.06, 1.48, 0.25, x, 0.04, -1.4 + i * 0.262, i % 2 ? wood : '#9c6b38'));
    [-1.44, 0, 1.44].forEach((x) => kit.box(0.14, 1.56, 0.14, x, 0, 0.06, dark));
    kit.box(1.05, 1.12, 0.05, -0.72, 0.03, 0.07, '#3a2c20');
    windowAt(kit, 0.72, 0.66, 0.08, 0.72, 0.46, dark);
    [1, -1].forEach((hand) => windowAt(kit, hand * 1.5, 0.66, -0.75, 0.6, 0.46, dark, (hand * Math.PI) / 2));
    // 지붕과 볕창
    gable(kit, 3.4, 2.7, 0.95, 1.56, '#5d7350', dark, [2.9, 1.6, 1.46]);
    kit.box(1.5, 0.34, 0.5, 0, 2.3, -0.02, LAMP);
    [-0.76, -0.38, 0, 0.38, 0.76].forEach((x) => kit.box(0.06, 0.36, 0.54, x, 2.3, -0.02, dark));
    gable(kit, 1.8, 0.8, 0.22, 2.68, '#5d7350', dark, [1.6, 0.5, 2.62]);
    // 톱날 간판
    kit.within([0.72, 1.5, 0.2], Math.PI / 2, 1, () => sawOf(kit, 0, 0, 0, 0.3));
    // 톱 받침: 통나무를 밀어 넣는 틀
    kit.box(1.5, 0.34, 0.5, -0.4, 0, 1.1, dark);
    kit.box(1.62, 0.07, 0.62, -0.4, 0.34, 1.1, wood);
    trunkOf(kit, 0.72, 0.13, -0.98, 0.54, 1.1);
    sawOf(kit, -0.48, 0.46, 1.1, 0.34);
    [-0.09, 0.02, 0.13].forEach((d) => kit.box(0.6, 0.05, 0.09, -0.02, 0.42, 1.08 + d, cut));
    // 톱밥과 널빤지
    kit.tube(0.02, 0.34, 0.2, -0.5, 0, 1.62, '#ecd2a0', 9);
    planksOf(kit, -1.42, 0.62, 0.9, 5);
  },
  /* 기계 제재소: 증기 기관이 톱을 돌리고, 띠가 통나무를 안으로 나른다. */
  'lumber 2'(kit) {
    const [brick, line, dark, cut] = ['#a8573f', '#d3bf98', '#5a4a44', '#e0bd86'];
    kit.box(3.5, 0.5, 3, 0, -0.44, -0.2, '#8d8b86');
    hallOf(kit, { w: 3.1, d: 1.7, h: 1.62, z: -0.72, wall: brick, line, front: [-1.15, 0.45, 1.15], side: [-0.42, 0.42] });
    sawRoof(kit, 3.1, 1.7, 0, 1.6, -0.72, 3, 0.66, '#5d7350', brick);
    chimneyOf(kit, 1.24, -1.3, 1.4, 4.3, 0.24, brick, line);
    // 통나무가 들어가는 문
    kit.box(0.86, 1.2, 0.08, -0.42, 0, 0.14, dark);
    kit.box(0.7, 1.08, 0.1, -0.42, 0.02, 0.14, '#241c18');
    kit.box(0.98, 0.12, 0.3, -0.42, 1.2, 0.22, GIRDER);
    conveyorOf(kit, [-0.42, 0.24, 1.62], [-0.42, 0.62, 0.16], 0.5, []);
    [[1.4, 0.44], [0.98, 0.56]].forEach(([z, y]) => trunkOf(kit, 0.9, 0.13, -0.42, y, z));
    [-0.16, 0.16].forEach((d) => kit.box(0.09, 0.3, 0.09, -0.42 + d, 0, 1.5, GIRDER));
    // 큰 톱 두 장이 도는 틀
    kit.box(0.7, 0.4, 0.62, -1.42, 0, 0.78, GIRDER);
    [-1.56, -1.28].forEach((x) => sawOf(kit, x, 0.5, 0.78, 0.36));
    [-0.12, 0, 0.12].forEach((d) => kit.box(0.09, 0.05, 1, -1.42 + d, 0.46, 0.92, cut));
    kit.tube(0.02, 0.4, 0.26, -1.5, 0, 1.38, '#ecd2a0', 9);
    // 톱날 간판
    kit.within([0.45, 1.5, 0.22], Math.PI / 2, 1, () => sawOf(kit, 0, 0, 0, 0.27));
    planksOf(kit, 1.42, 0.5, 0.74, 7);
  },
  /* 큰 채석장: 나무 탑과 기중기 두 대 */
  'quarry 1'(kit) {
    HOME_MODELS.quarry(kit);
    const [wood, dark, rope] = ['#a9763f', '#6b4c34', '#e6d3a4'];
    // 맨 위 단에 선 기중기
    kit.box(0.8, 0.1, 0.7, -0.5, 1.6, -1.24, dark);
    kit.box(0.14, 1.7, 0.14, -0.5, 1.68, -1.24, wood);
    kit.beam([-0.86, 3.02, -1.24], [0.72, 3.38, -0.86], 0.1, dark);
    kit.beam([-0.5, 3.4, -1.24], [0.64, 3.4, -0.88], 0.03, rope);
    kit.beam([-0.5, 2.3, -1.24], [0.16, 3.2, -1], 0.08, wood);
    kit.beam([0.66, 3.34, -0.88], [0.66, 1.9, -0.88], 0.03, rope);
    kit.box(0.44, 0.32, 0.36, 0.66, 1.58, -0.88, '#c0beb6');
    kit.box(0.46, 0.33, 0.05, 0.66, 1.575, -0.88, rope);
    kit.box(0.34, 0.3, 0.3, -0.92, 2.78, -1.26, '#8f9294');
    // 다듬은 돌을 나르는 썰매
    [-1.76, -1.4].forEach((x) => kit.beam([x, 0.04, 0.1], [x, 0.04, 0.86], 0.07, wood));
    kit.box(0.44, 0.05, 0.6, -1.58, 0.08, 0.46, dark);
    kit.box(0.36, 0.26, 0.42, -1.58, 0.13, 0.46, '#b5b4af', 0.1);
  },
  /* 기계 채석장: 돌을 부수는 기계와 띠, 쌓아두는 통 */
  'quarry 2'(kit) {
    const greys = ['#a5a6a5', '#b5b4af', '#969899', '#c0beb6'];
    kit.tube(1.88, 1.96, 0.4, 0, -0.37, 0, '#a49b88', 13);
    [[2.4, 1.9, 0.7, 0.2, -1.3, 5], [1.7, 1.15, 0.6, 0.65, -0.72, 4]].forEach(([w, h, d, x, z, many], row) => {
      kit.box(w, h, d, x, -0.05, z, '#85878a');
      const wide = w / many;
      for (let i = 0; i < many; i += 1) [0, 1, 2].forEach((third) => kit.box(wide - 0.04, h / 3 - 0.03, d + 0.05 + 0.08 * scatter(row * 9 + i * 3 + third), x - w / 2 + wide * (i + 0.5), third * (h / 3) - 0.02, z, greys[(i * 3 + row + third) % 4]));
      kit.box(w + 0.03, 0.05, d + 0.05, x, h - 0.04, z, CHALK);
    });
    [[0.6, 1.5, -0.95, 7], [0.5, -1.05, -1.4, 11]].forEach(([r, x, z, seed]) => boulderOf(kit, [r, r * 1.6, r], [x, 0, z], greys, seed, r * 1.2));
    // 돌을 붓는 통과 부수는 기계
    kit.box(1.02, 1.05, 0.95, -1.15, 0, -0.35, '#e0a83a');
    kit.box(1.06, 0.1, 0.99, -1.15, 0.5, -0.35, GIRDER);
    kit.tube(0.78, 0.4, 0.55, -1.15, 1.05, -0.35, GIRDER, 4, Math.PI / 4);
    [[-0.2, -0.1, 0.2], [0.16, 0.1, 0.22], [0.02, -0.22, 0.17]].forEach(([x, z, r], i) => kit.add(new THREE.OctahedronGeometry(r, 0), greys[i], -1.15 + x, 1.62, -0.35 + z, i));
    gearOf(kit, -1.15, 0.5, 0.18, 0.3, CASTING);
    // 띠가 부순 돌을 통 위로 나른다.
    conveyorOf(kit, [-0.66, 0.42, 0.1], [0.62, 2.5, 0.2], 0.34, ['#b5b4af', '#a5a6a5', '#c0beb6', '#969899', '#b5b4af']);
    [[0.4, -0.06], [1, -0.06], [0.4, 0.5], [1, 0.5]].forEach(([x, z]) => kit.box(0.1, 1.2, 0.1, x, 0, z, GIRDER));
    kit.tube(0.42, 0.42, 0.95, 0.7, 1.5, 0.22, '#dfe3e6', 14);
    [1.62, 2.2].forEach((y) => kit.tube(0.45, 0.45, 0.07, 0.7, y, 0.22, '#e0a83a', 14));
    kit.tube(0.42, 0.14, 0.42, 0.7, 1.08, 0.22, CASTING, 14);
    kit.tube(0.1, 0.48, 0.2, 0.7, 2.45, 0.22, GIRDER, 14);
    // 증기 기관의 굴뚝
    chimneyOf(kit, -1.5, -0.86, 0, 2.9, 0.17, '#8c4433', '#d3bf98');
    // 다듬던 돌
    kit.box(0.56, 0.34, 0.42, -0.85, 0, 1.05, '#b5b4af', 0.2);
    kit.box(0.05, 0.22, 0.05, -0.8, 0.32, 1.05, GIRDER);
  },
  /* 방직소: 이층집에 물들이는 독과 옥상 빨랫줄 */
  'loom 1'(kit) {
    const [wood, dark, wall] = ['#8a5c34', '#5f4129', '#efe2c8'];
    const dyes = ['#c8443a', '#3f7fc4', '#f0c65c', '#4f9a6a'];
    kit.box(3.1, 0.5, 2.7, 0, -0.38, -0.25, '#8d8577');
    kit.box(2.7, 1.4, 1.4, 0, 0.1, -0.8, wall);
    kit.box(2.8, 0.1, 1.7, 0, 1.48, -0.72, wood);
    kit.box(2.5, 1.05, 1.2, 0, 1.58, -0.85, wall);
    [-1.33, -0.45, 0.45, 1.33].forEach((x) => kit.box(0.12, 1.42, 0.12, x, 0.1, -0.1, wood));
    [-1.24, -0.42, 0.42, 1.24].forEach((x) => kit.box(0.1, 1.06, 0.1, x, 1.58, -0.25, wood));
    [-0.84, 0, 0.84].forEach((x) => windowAt(kit, x, 1.8, -0.24, 0.5, 0.5, dark));
    kit.box(0.6, 1.04, 0.08, 0.88, 0.12, -0.09, dark);
    windowAt(kit, 0, 0.62, -0.09, 0.56, 0.46, dark);
    // 뒷벽의 기둥과 창
    [-1.33, 0, 1.33].forEach((x) => kit.box(0.12, 1.42, 0.12, x, 0.1, -1.5, wood));
    [-0.68, 0.68].forEach((x) => windowAt(kit, x, 0.62, -1.51, 0.5, 0.46, dark, Math.PI));
    [-0.62, 0.62].forEach((x) => windowAt(kit, x, 1.8, -1.46, 0.5, 0.46, dark, Math.PI));
    [1, -1].forEach((hand) => {
      windowAt(kit, hand * 1.36, 0.62, -0.8, 0.5, 0.46, dark, (hand * Math.PI) / 2);
      windowAt(kit, hand * 1.26, 1.8, -0.85, 0.5, 0.46, dark, (hand * Math.PI) / 2);
    });
    kit.within([0, 0, -0.82], 0, 1, () => gable(kit, 3.1, 1.9, 0.75, 2.66, '#b5694a', wood, [2.56, 1.2, 2.56]));
    // 이층에서 드리운 긴 천
    [[-1.22, 0], [-0.42, 1], [0.42, 2], [1.22, 3]].forEach(([x, i]) => {
      kit.box(0.34, 0.92, 0.04, x, 0.6, 0.18, dyes[i]);
      kit.box(0.36, 0.08, 0.05, x, 0.68, 0.18, '#f7f0de');
    });
    kit.beam([-1.5, 1.52, 0.18], [1.5, 1.52, 0.18], 0.06, wood);
    // 베틀
    [-0.86, -0.1].forEach((x) => {
      kit.beam([x, 0.12, 0.62], [x, 1.1, 0.34], 0.07, wood);
      kit.beam([x, 0.12, 0.3], [x, 0.62, 0.66], 0.06, dark);
    });
    [[1.06, 0.36], [0.55, 0.52], [0.32, 0.6]].forEach(([y, z]) => kit.beam([-0.92, y, z], [-0.04, y, z], 0.07, dark));
    for (let i = 0; i < 7; i += 1) kit.beam([-0.8, mix(0.36, 1.02, i / 7), mix(0.6, 0.38, i / 7)], [-0.16, mix(0.36, 1.02, i / 7), mix(0.6, 0.38, i / 7)], 0.1, i < 4 ? dyes[i % 4] : '#f7f0de');
    // 물들이는 독
    [[0.62, 0.86, 0], [1.16, 0.7, 1], [1.06, 1.24, 2]].forEach(([x, z, i]) => {
      kit.tube(0.24, 0.18, 0.38, x, 0, z, '#8a5c34', 12);
      kit.tube(0.27, 0.27, 0.05, x, 0.36, z, dark, 12);
      kit.tube(0.22, 0.22, 0.02, x, 0.4, z, dyes[i], 12);
    });
    kit.box(0.62, 0.07, 0.86, -1.32, 0.26, 1.02, wood);
    [[-1.55, 0.68], [-1.09, 0.68], [-1.55, 1.36], [-1.09, 1.36]].forEach(([x, z]) => kit.box(0.07, 0.27, 0.07, x, 0, z, dark));
  },
  /* 방직 공장: 창이 줄지은 삼층 벽돌 건물과 시계탑 */
  'loom 2'(kit) {
    const [brick, line, frame, wood] = ['#a35a48', '#e6d8bc', '#efe9dc', '#8a5c34'];
    const dyes = ['#c8443a', '#3f7fc4', '#f0c65c', '#4f9a6a'];
    kit.box(3.5, 0.5, 2.8, 0, -0.44, -0.2, '#8d8b86');
    blockOf(kit, { w: 2.9, d: 1.4, rows: 3, high: 0.95, z: -0.85, wall: brick, frame, front: [-1.1, -0.55, 0.55, 1.1], side: [-0.36, 0.36], size: [0.36, 0.56] });
    [0.95, 1.9, 2.85].forEach((y) => kit.box(2.98, 0.09, 1.48, 0, y - 0.04, -0.85, line));
    kit.within([0, 0, -0.85], 0, 1, () => gable(kit, 3.1, 1.7, 0.6, 2.98, '#5a6a80', brick, [2.8, 1.36, 2.86]));
    // 가운데로 나온 시계탑
    kit.box(0.72, 3.7, 0.5, 0, 0, -0.14, brick);
    [0.95, 1.9, 2.85, 3.66].forEach((y) => kit.box(0.8, 0.09, 0.58, 0, y - 0.04, -0.14, line));
    [1.2, 2.1].forEach((y) => windowAt(kit, 0, y, 0.12, 0.36, 0.5, frame));
    kit.add(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 18).rotateX(Math.PI / 2), '#fbf8f0', 0, 3.26, 0.13);
    kit.add(new THREE.TorusGeometry(0.25, 0.035, 6, 18), '#e0a83a', 0, 3.26, 0.15);
    kit.beam([0, 3.26, 0.17], [0, 3.42, 0.17], 0.03, GIRDER);
    kit.beam([0, 3.26, 0.17], [0.11, 3.2, 0.17], 0.03, GIRDER);
    kit.tube(0.02, 0.56, 0.66, 0, 3.72, -0.14, '#5a6a80', 4, Math.PI / 4);
    kit.ball(0.06, 0, 4.42, -0.14, '#e0a83a', 8);
    doorAt(kit, 0, 0.12, wood, 0.5, 0.78);
    chimneyOf(kit, 1.22, -1.4, 2.4, 4.7, 0.2, '#8c4433', line);
    // 갓 나온 천을 말리는 틀
    [[0.6, 0.62], [1.5, 0.62], [0.6, 1.3], [1.5, 1.3]].forEach(([x, z]) => kit.box(0.07, 1.05, 0.07, x, 0, z, wood));
    [0.62, 1.3].forEach((z) => kit.beam([0.56, 1.03, z], [1.54, 1.03, z], 0.06, wood));
    [0, 1, 2].forEach((i) => kit.box(0.26, 0.03, 0.74, 0.74 + i * 0.31, 1.06, 0.96, dyes[i]));
    [0, 1, 2].forEach((i) => kit.box(0.26, 0.5, 0.03, 0.74 + i * 0.31, 0.58, 1.33, dyes[i]));
    // 기계 베틀에서 감겨 나오는 천
    kit.box(0.86, 0.34, 0.44, -0.48, 0, 0.62, GIRDER);
    kit.add(new THREE.CylinderGeometry(0.17, 0.17, 0.72, 14).rotateZ(Math.PI / 2), dyes[0], -0.48, 0.46, 0.62);
    [-0.88, -0.08].forEach((x) => kit.box(0.06, 0.62, 0.34, x, 0, 0.62, '#e0a83a'));
    kit.box(0.62, 0.07, 0.86, -1.32, 0.26, 1.02, wood);
    [[-1.55, 0.68], [-1.09, 0.68], [-1.55, 1.36], [-1.09, 1.36]].forEach(([x, z]) => kit.box(0.07, 0.27, 0.07, x, 0, z, '#5f4129'));
  },
  /* 펌프 우물: 손잡이를 저으면 물이 나온다. */
  'well 1'(kit) {
    const stones = ['#a5a6a5', '#969899', '#b4b3ae', '#8d8f8f'];
    kit.tube(0.94, 0.98, 0.1, 0, -0.05, 0, '#c0b69f', 12);
    for (let i = 0; i < 13; i += 1) kit.within([Math.sin(i * 0.483) * 0.78, 0, Math.cos(i * 0.483) * 0.78], i * 0.483, 1, () => kit.box(0.36, 0.11, 0.22, 0, 0, 0, stones[(i * 7) % 4]));
    // 초록 쇠 펌프
    const green = '#3f8f78';
    kit.tube(0.24, 0.28, 0.12, -0.18, 0.05, -0.12, GIRDER, 12);
    kit.tube(0.12, 0.14, 0.85, -0.18, 0.15, -0.12, green, 12);
    [0.36, 0.72].forEach((y) => kit.tube(0.155, 0.155, 0.06, -0.18, y, -0.12, '#e0a83a', 12));
    kit.tube(0.17, 0.17, 0.2, -0.18, 1, -0.12, green, 12);
    kit.ball(0.1, -0.18, 1.24, -0.12, '#e0a83a', 10);
    kit.beam([-0.18, 1.06, -0.12], [0.16, 1.02, 0.1], 0.12, green);
    kit.beam([0.16, 1.05, 0.1], [0.18, 0.86, 0.12], 0.1, green);
    kit.beam([-0.3, 1.3, -0.2], [-0.72, 0.62, -0.44], 0.06, '#8a5c34');
    kit.beam([-0.18, 1.16, -0.12], [-0.34, 1.34, -0.22], 0.06, GIRDER);
    // 물이 떨어지는 돌 구유
    kit.box(0.86, 0.36, 0.56, 0.24, 0.02, 0.26, '#969899');
    kit.box(0.7, 0.03, 0.4, 0.24, 0.37, 0.26, '#6fc3de');
    kit.tube(0.035, 0.05, 0.48, 0.18, 0.39, 0.13, '#a9dcec', 7);
    kit.tube(0.13, 0.1, 0.22, 0.62, 0.05, -0.32, '#8a5c34', 9);
    kit.tube(0.11, 0.11, 0.012, 0.62, 0.265, -0.32, '#6fc3de', 9);
    [[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]].forEach(([x, z]) => kit.box(0.09, 1.62, 0.09, x, 0, z, '#8a5c34'));
    kit.tileRoof(1.7, 1.7, 0.5, 0.36, 0.1, 1.6, '#4a7a8c');
  },
  /* 급수탑: 높은 통에 물을 끌어 올리고 땅속 관으로 창고까지 보낸다. */
  'well 2'(kit) {
    const [leg, blue, band] = ['#5c6676', '#7fb6cc', '#e9eef4'];
    kit.tube(0.95, 1, 0.12, 0, -0.06, 0, '#b8b2a2', 14);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
      kit.box(0.24, 0.14, 0.24, a * 0.64, 0, b * 0.64, '#8d8f8f');
      kit.beam([a * 0.64, 0.1, b * 0.64], [a * 0.42, 2.5, b * 0.42], 0.1, leg);
    });
    [[0.62, 0.86], [0.5, 1.75]].forEach(([r, y]) => [-1, 1].forEach((side) => {
      kit.beam([-r, y, side * r], [r, y, side * r], 0.06, leg);
      kit.beam([side * r, y, -r], [side * r, y, r], 0.06, leg);
    }));
    [-1, 1].forEach((side) => {
      kit.beam([-0.6, 0.3, side * 0.6], [0.5, 1.72, side * 0.5], 0.035, leg);
      kit.beam([side * 0.6, 0.3, 0.6], [side * 0.5, 1.72, -0.5], 0.035, leg);
    });
    // 둥근 물통
    kit.tube(0.92, 0.92, 0.08, 0, 2.5, 0, GIRDER, 18);
    for (let i = 0; i < 12; i += 1) kit.box(0.03, 0.22, 0.03, Math.sin(i * 0.5236) * 0.9, 2.56, Math.cos(i * 0.5236) * 0.9, band);
    kit.add(new THREE.TorusGeometry(0.9, 0.02, 5, 24).rotateX(Math.PI / 2), band, 0, 2.78, 0);
    kit.tube(0.74, 0.74, 1.15, 0, 2.58, 0, blue, 18);
    [2.72, 3.12, 3.56].forEach((y) => kit.tube(0.76, 0.76, 0.05, 0, y, 0, band, 18));
    kit.tube(0.04, 0.86, 0.46, 0, 3.72, 0, '#4a7a8c', 18);
    kit.ball(0.07, 0, 4.22, 0, '#e0a83a', 8);
    // 물방울 그림
    kit.ball(0.15, 0, 3.24, 0.68, '#f7fbfd', 10);
    kit.add(new THREE.ConeGeometry(0.13, 0.26, 10), '#f7fbfd', 0, 3.42, 0.68);
    // 내려오는 관과 땅속으로 들어가는 관
    kit.tube(0.11, 0.11, 2.5, 0, 0.05, 0, CASTING, 10);
    pipeOf(kit, [[0, 0.3, 0], [0, 0.3, 0.62], [0, 0.02, 0.82]], 0.075, CASTING);
    pipeOf(kit, [[0, 0.3, 0], [0.62, 0.3, 0], [0.84, 0.02, 0]], 0.075, CASTING);
    valveOf(kit, 0, 0.52, 0.4, 0.12);
    kit.box(0.03, 0.2, 0.03, 0, 0.32, 0.4, GIRDER);
    // 사다리
    [-0.1, 0.1].forEach((d) => kit.beam([-0.68 + d, 0.02, 0.66], [-0.5 + d, 2.56, 0.56], 0.03, band));
    for (let i = 1; i < 8; i += 1) kit.beam([mix(-0.68, -0.5, i / 8) - 0.1, (i / 8) * 2.5, 0.65 - 0.1 * (i / 8)], [mix(-0.68, -0.5, i / 8) + 0.1, (i / 8) * 2.5, 0.65 - 0.1 * (i / 8)], 0.025, band);
  },
  /* 큰 창고: 지붕이 두 겹인 곳간 */
  'depot 1'(kit) {
    const [wall, dark, pale, roof] = ['#a8503c', '#f1eadb', '#e6d3a4', '#5a5f6a'];
    kit.box(3.3, 0.44, 2.6, 0, -0.38, -0.42, '#8d8577');
    kit.box(2.8, 1.5, 2.1, 0, 0.06, -0.5, wall);
    for (let i = 0; i < 12; i += 1) [0.565, -1.565].forEach((z) => kit.box(0.02, 1.5, 0.02, -1.3 + i * 0.236, 0.06, z, '#8c3f2f'));
    [-1.4, 1.4].forEach((x) => [0.55, -1.55].forEach((z) => kit.box(0.12, 1.52, 0.12, x, 0.05, z, dark)));
    // 꺾인 지붕: 세모난 쪽이 앞을 본다.
    kit.within([0, 0, -0.5], Math.PI / 2, 1, () => {
      const shell = [[1.62, 1.42], [1.12, 2.4], [0, 2.95], [-1.12, 2.4], [-1.62, 1.42]];
      prism(kit, [[1.4, 1.5], [1.08, 2.3], [0, 2.84], [-1.08, 2.3], [-1.4, 1.5]], 1.06, () => wall);
      shell.slice(1).forEach(([z, y], i) => {
        const [a, b] = shell[i];
        prism(kit, [[a, b], [z, y], [z, y - 0.12], [a - 0.03 * Math.sign(a + z), b - 0.1]], 1.24, () => roof);
      });
    });
    [[1.62, 1.42, 1.12, 2.4], [1.12, 2.4, 0, 2.95]].forEach(([a, b, c, d]) => [-1, 1].forEach((hand) => [0.74].forEach((z) => kit.beam([hand * a, b, z], [hand * c, d, z], 0.08, dark))));
    // 두 짝 미닫이문
    [-0.42, 0.42].forEach((x) => {
      kit.box(0.8, 1.22, 0.06, x, 0.06, 0.6, '#c25a44');
      [0.08, 1.2].forEach((y) => kit.box(0.8, 0.08, 0.05, x, y, 0.64, dark));
      [-0.37, 0.37].forEach((d) => kit.box(0.07, 1.2, 0.05, x + d, 0.08, 0.64, dark));
      kit.beam([x - 0.35, 0.14, 0.645], [x + 0.35, 1.2, 0.645], 0.06, dark);
    });
    kit.box(1.9, 0.07, 0.08, 0, 1.33, 0.63, GIRDER);
    // 다락문과 도르래
    kit.box(0.54, 0.5, 0.06, 0, 1.72, 0.57, LAMP);
    [-0.3, 0, 0.3].forEach((x) => kit.box(0.05, 0.52, 0.08, x, 1.71, 0.58, dark));
    kit.box(0.66, 0.06, 0.1, 0, 2.22, 0.58, dark);
    kit.beam([0, 2.72, 0.4], [0, 2.72, 1.3], 0.1, '#6b4c34');
    kit.beam([0, 2.68, 1.22], [0, 2.06, 1.22], 0.03, pale);
    kit.box(0.3, 0.26, 0.3, 0, 1.8, 1.22, '#b98449');
    [1, -1].forEach((hand) => [-0.95, -0.1].forEach((z) => windowAt(kit, hand * 1.41, 0.7, z, 0.4, 0.4, dark, (hand * Math.PI) / 2)));
  },
  /* 물류 창고: 둥근 양철 지붕에 짐 싣는 문 세 개 */
  'depot 2'(kit) {
    const [wall, tin, frame, bright] = ['#dfe3e6', '#8fa1ad', '#4a5360', '#e0a83a'];
    kit.box(3.6, 0.5, 3, 0, -0.44, -0.3, '#a5a6a5');
    kit.box(3.3, 0.2, 2.6, 0, 0.02, -0.42, '#8d8f8f');
    kit.box(3.1, 1.6, 2, 0, 0.2, -0.6, wall);
    kit.box(3.14, 0.22, 2.04, 0, 0.2, -0.6, '#3f7fc0');
    // 둥근 지붕
    kit.within([0, 0, -0.6], 0, 1, () => {
      const arc = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [Math.cos(a) * 1.62, 1.72 + Math.sin(a) * 1.05]; });
      kit.within([0, 0, 0], Math.PI / 2, 1, () => prism(kit, arc, 1.0, (side) => (side < 0 ? wall : tin)));
      [-1.02, -0.5, 0, 0.5, 1.02].forEach((z) => arc.slice(1).forEach(([x, y], i) => kit.beam([arc[i][0], arc[i][1], z], [x, y, z], 0.07, Math.abs(z) > 1 ? frame : '#a9b9c4')));
    });
    // 셔터 문
    [-1, 0, 1].forEach((x, i) => {
      kit.box(0.86, 1.2, 0.05, x, 0.2, 0.41, frame);
      kit.box(0.74, i === 1 ? 0.5 : 1.08, 0.06, x, i === 1 ? 0.8 : 0.22, 0.42, '#c3ccd6');
      for (let row = i === 1 ? 5 : 0; row < 9; row += 1) kit.box(0.74, 0.03, 0.03, x, 0.28 + row * 0.12, 0.455, '#8fa1ad');
      if (i === 1) kit.box(0.72, 0.56, 0.03, x, 0.22, 0.435, LAMP);
      kit.box(0.94, 0.06, 0.4, x, 1.44, 0.6, bright);
      kit.box(0.14, 0.12, 0.05, x, 1.62, 0.42, LAMP);
    });
    // 지붕 밑의 큰 표지
    kit.box(0.6, 0.5, 0.05, 0, 1.94, 0.41, bright);
    kit.box(0.36, 0.3, 0.04, 0, 2.03, 0.44, '#8a5c34');
    kit.box(0.36, 0.05, 0.05, 0, 2.16, 0.445, '#e6d3a4');
    [1, -1].forEach((hand) => [-1.1, -0.5, 0.1].forEach((z) => windowAt(kit, hand * 1.56, 1.2, z, 0.4, 0.34, frame, (hand * Math.PI) / 2)));
    // 짐 올리는 턱
    kit.box(3.1, 0.08, 0.5, 0, 0.16, 0.66, bright);
    [-1.5, -0.5, 0.5, 1.5].forEach((x) => kit.box(0.08, 0.2, 0.06, x, 0, 0.92, RUBBER));
  },
  /* 석유 발전소: 기름통과 흰 줄 두른 굴뚝, 철탑 */
  'dynamo 1'(kit) {
    const [wall, blue, copper, red] = ['#dfe3e6', '#3f6f9c', '#c8763a', '#c8443a'];
    kit.box(3.6, 0.5, 3.3, 0, -0.44, -0.1, '#8d8b86');
    kit.box(2.1, 1.75, 1.5, -0.55, 0.05, -0.85, wall);
    kit.box(2.14, 0.4, 1.54, -0.55, 0.05, -0.85, blue);
    kit.box(2.2, 0.1, 1.6, -0.55, 1.8, -0.85, GIRDER);
    for (let i = 0; i < 5; i += 1) kit.box(0.3, 0.72, 0.04, -1.35 + i * 0.4, 0.78, -0.09, LAMP);
    [-1.55, -1.15, -0.75, -0.35, 0.05, 0.45].forEach((x) => kit.box(0.07, 0.8, 0.07, x, 0.74, -0.08, GIRDER));
    [-1, -0.55, -0.1].forEach((x) => {
      kit.tube(0.16, 0.16, 0.16, x, 1.9, -0.6, GIRDER, 10);
      kit.tube(0.22, 0.22, 0.05, x, 2.06, -0.6, CASTING, 10);
    });
    // 굴뚝 둘. 붉은 띠와 흰 띠
    [-1.2, -0.35].forEach((x) => {
      for (let i = 0; i < 6; i += 1) kit.tube(0.27 - i * 0.02 - 0.02, 0.27 - i * 0.02, 0.6, x, 1.7 + i * 0.6, -1.3, i % 2 ? red : '#f4f1ea', 14);
      kit.tube(0.2, 0.2, 0.08, x, 5.28, -1.3, GIRDER, 14);
    });
    // 기름통 둘과 이어지는 관
    vatOf(kit, 1.12, -1.05, 0.62, 1.3, '#e9eef4', red, '#c3ccd6');
    vatOf(kit, 1.28, 0.12, 0.46, 0.95, '#e9eef4', red, '#c3ccd6');
    pipeOf(kit, [[1.12, 0.3, -0.3], [0.62, 0.3, -0.3], [0.62, 0.9, -0.3], [0.5, 0.9, -0.5]], 0.05, '#e0a83a');
    pipeOf(kit, [[1.28, 0.3, 0.62], [0.42, 0.3, 0.62], [0.42, 0.3, -0.04]], 0.05, '#e0a83a');
    valveOf(kit, 0.62, 0.62, -0.2, 0.11);
    // 변압기
    [-0.75, -0.2].forEach((x) => {
      kit.box(0.42, 0.34, 0.4, x, 0, 0.86, GIRDER);
      [-0.1, 0.1].forEach((d) => {
        kit.tube(0.05, 0.05, 0.4, x + d, 0.34, 0.86, '#e9e3d4', 8);
        [0.42, 0.54, 0.66].forEach((y) => kit.add(new THREE.TorusGeometry(0.075, 0.028, 5, 12).rotateX(Math.PI / 2), copper, x + d, y, 0.86));
      });
    });
    // 송전탑
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => kit.beam([-1.45 + a * 0.26, 0, 1.1 + b * 0.26], [-1.45 + a * 0.05, 3.1, 1.1 + b * 0.05], 0.05, CASTING));
    [0.7, 1.4, 2.1].forEach((y) => {
      const r = 0.26 - 0.21 * (y / 3.1);
      [-1, 1].forEach((side) => {
        kit.beam([-1.45 - r, y, 1.1 + side * r], [-1.45 + r, y, 1.1 + side * r], 0.035, CASTING);
        kit.beam([-1.45 + side * r, y, 1.1 - r], [-1.45 + side * r, y, 1.1 + r], 0.035, CASTING);
      });
    });
    [2.3, 2.75].forEach((y) => {
      kit.beam([-1.45, y, 0.66], [-1.45, y, 1.54], 0.05, CASTING);
      [0.7, 1.5].forEach((z) => kit.box(0.06, 0.14, 0.06, -1.45, y - 0.15, z, '#e9e3d4'));
    });
    [[2.18, 0.7, -0.85], [2.63, 0.7, -0.65], [2.18, 1.5, -0.3], [2.63, 1.5, -0.1]].forEach(([y, z, x]) => kit.beam([-1.45, y, z], [x, 0.76, 0.86], 0.018, RUBBER));
  },
  /* 시멘트 공장: 돌을 굽는 가마와 가루를 빻는 물레 */
  cement(kit) {
    const [stone, dark, wood, dust] = ['#c9c3b4', '#8d8577', '#8a5c34', '#dcd8cc'];
    kit.box(3.5, 0.5, 2.9, 0, -0.44, -0.2, '#a49b88');
    // 병처럼 생긴 가마
    kit.add(new THREE.LatheGeometry([[0.82, 0], [0.86, 0.5], [0.74, 1.2], [0.46, 1.9], [0.3, 2.5], [0.3, 3.1], [0.36, 3.12], [0.36, 3.24], [0.24, 3.24]].map(([r, h]) => new THREE.Vector2(r, h)), 16), (x, y) => (Math.floor(y / 0.22) % 2 ? '#b0644c' : '#a3573f'), 0.92, 0, -0.78);
    [0.3, 1.1].forEach((y) => kit.tube(y < 1 ? 0.88 : 0.79, 0.9, 0.09, 0.92, y, -0.78, GIRDER, 16));
    kit.box(0.52, 0.62, 0.2, 0.92, 0, 0.02, dark);
    kit.box(0.34, 0.44, 0.22, 0.92, 0.02, 0.02, '#ff8a2e');
    // 가루를 빻는 집
    kit.box(1.8, 1.35, 1.5, -0.85, 0, -0.8, stone);
    for (let i = 0; i < 4; i += 1) kit.box(1.82, 0.03, 1.52, -0.85, 0.28 + i * 0.3, -0.8, '#b0a998');
    windowAt(kit, -1.32, 0.6, -0.04, 0.4, 0.42, wood);
    kit.box(0.5, 0.95, 0.06, -0.55, 0, -0.04, wood);
    windowAt(kit, -1.76, 0.6, -0.8, 0.5, 0.42, wood, -Math.PI / 2);
    kit.within([-0.85, 0, -0.8], 0, 1, () => gable(kit, 2.1, 1.9, 0.62, 1.4, '#7f8a92', '#b0a998', [1.8, 1.4, 1.3]));
    // 맷돌: 두 바퀴가 굴러 돌을 빻는다.
    kit.tube(0.52, 0.56, 0.22, -0.85, 0, 1.05, dark, 16);
    kit.tube(0.46, 0.46, 0.03, -0.85, 0.21, 1.05, dust, 16);
    kit.box(0.09, 0.95, 0.09, -0.85, 0.2, 1.05, wood);
    kit.beam([-1.3, 0.48, 1.05], [-0.4, 0.48, 1.05], 0.07, wood);
    [-1.14, -0.56].forEach((x) => {
      kit.add(new THREE.CylinderGeometry(0.27, 0.27, 0.14, 16).rotateZ(Math.PI / 2), '#a5a6a5', x, 0.5, 1.05);
      kit.add(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 8).rotateZ(Math.PI / 2), GIRDER, x, 0.5, 1.05);
    });
    // 구울 돌과 물통
    [[0.2, 0.36, 0.2], [0.42, 0.5, 0.17], [0.1, 0.62, 0.15]].forEach(([x, z, r], i) => kit.add(new THREE.OctahedronGeometry(r, 0), ['#d8d2c4', '#c9c3b4', '#e3ded2'][i], x, 0.1, z, i));
    kit.tube(0.2, 0.17, 0.34, -1.62, 0, 0.36, wood, 10);
    kit.tube(0.17, 0.17, 0.02, -1.62, 0.32, 0.36, '#6fc3de', 10);
  },
  /* 큰 시멘트 공장: 비스듬히 누워 도는 긴 가마와 저장 탑 */
  'cement 1'(kit) {
    const [pale, blue, warm] = ['#d9d6cc', '#3f7fc0', '#b8744c'];
    kit.box(3.6, 0.5, 3.1, 0, -0.44, -0.2, '#a5a6a5');
    // 저장 탑 셋
    [-1.42, -0.72, -0.02].forEach((x, i) => {
      kit.tube(0.34, 0.34, 2.5 + (i === 1 ? 0.25 : 0), x, 0, -1.35, pale, 14);
      [0.4, 1.4, 2.3].forEach((y) => kit.tube(0.36, 0.36, 0.06, x, y, -1.35, '#b0a998', 14));
      kit.tube(0.08, 0.36, 0.2, x, 2.5 + (i === 1 ? 0.25 : 0), -1.35, GIRDER, 14);
    });
    kit.box(2.1, 0.1, 0.24, -0.72, 2.86, -1.35, blue);
    kit.box(0.34, 0.4, 0.4, -0.72, 2.92, -1.35, blue);
    // 누운 가마
    const [from, to] = [[1.42, 1.42, -0.42], [-1.3, 0.86, -0.42]];
    const lean = Math.atan2(from[1] - to[1], from[0] - to[0]);
    const long = Math.hypot(from[0] - to[0], from[1] - to[1]);
    const [mx, my] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    kit.add(new THREE.CylinderGeometry(0.33, 0.33, long, 18).rotateZ(-Math.PI / 2 + lean), warm, mx, my, -0.42);
    [-0.38, -0.1, 0.18, 0.4].forEach((k) => kit.add(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 18).rotateZ(-Math.PI / 2 + lean), GIRDER, mx + long * k * Math.cos(lean), my + long * k * Math.sin(lean), -0.42));
    [-0.38, 0.18].forEach((k) => {
      const [x, y] = [mx + long * k * Math.cos(lean), my + long * k * Math.sin(lean) - 0.36];
      kit.box(0.34, y, 0.56, x, 0, -0.42, pale);
    });
    kit.add(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 14).rotateZ(-Math.PI / 2 + lean), '#ff8a2e', to[0] - 0.03, to[1], -0.42);
    // 예열 탑과 굴뚝
    kit.box(0.72, 2.7, 0.72, 1.38, 0, -1.1, pale);
    [0.9, 1.75, 2.6].forEach((y) => kit.box(0.8, 0.08, 0.8, 1.38, y, -1.1, blue));
    [0.35, 1.2, 2.05].forEach((y) => windowAt(kit, 1.38, y, -0.73, 0.34, 0.34, GIRDER));
    chimneyOf(kit, 1.5, -1.62, 0, 4.4, 0.19, '#e9e6dc', '#c8443a');
    // 가루가 나오는 기계
    kit.box(0.86, 0.5, 0.56, -0.85, 0, 0.92, GIRDER);
    kit.tube(0.42, 0.2, 0.34, -0.85, 0.5, 0.92, '#e0a83a', 4, Math.PI / 4);
    gearOf(kit, -0.85, 0.28, 1.22, 0.2, '#e0a83a', 8);
    kit.tube(0.02, 0.26, 0.16, -0.3, 0, 1.14, pale, 9);
    conveyorOf(kit, [0.5, 0.2, 0.42], [1.3, 1.5, 0.02], 0.26, ['#c9c3b4', '#d8d2c4', '#b5b4af']);
    [[0.2, 0.36, 0.2], [0.4, 0.62, 0.17], [0.08, 0.6, 0.15]].forEach(([x, z, r], i) => kit.add(new THREE.OctahedronGeometry(r, 0), ['#d8d2c4', '#c9c3b4', '#e3ded2'][i], x, 0.1, z, i));
  },
  /* 제련소: 벽돌 용광로에서 철광석을 녹인다. 앞마당에서는 쇳물을 틀에 붓는다. */
  smelter(kit) {
    const [wood, dark, wall, hot] = ['#8a5c34', '#5f4129', '#e2d3b4', '#ff8a2e'];
    kit.box(3.6, 0.5, 2.9, 0, -0.44, -0.2, '#8d8577');
    // 용광로
    const wide = (y) => mix(0.93, 0.54, Math.max(y - 0.4, 0) / 2.2);
    for (let i = 0; i < 13; i += 1) kit.tube(wide(i * 0.2 + 0.2), wide(i * 0.2), 0.2, 0.78, i * 0.2, -0.72, i % 2 ? '#b0644c' : '#a3573f', 16);
    kit.tube(0.66, 0.54, 0.12, 0.78, 2.6, -0.72, '#8c4433', 16);
    kit.tube(0.66, 0.66, 0.2, 0.78, 2.72, -0.72, '#a3573f', 16);
    [0.42, 1.1, 1.9].forEach((y) => kit.tube(wide(y + 0.1) + 0.03, wide(y) + 0.03, 0.1, 0.78, y, -0.72, GIRDER, 16));
    kit.tube(0.52, 0.52, 0.02, 0.78, 2.915, -0.72, hot, 16);
    // 쇳물이 나오는 구멍과 도랑
    kit.box(0.72, 0.78, 0.26, 0.78, 0, 0.14, '#8d8577');
    kit.box(0.4, 0.46, 0.28, 0.78, 0.05, 0.15, hot);
    kit.box(0.34, 0.1, 0.42, 0.78, 0.04, 0.46, CASTING);
    kit.box(0.18, 0.1, 0.44, 0.78, 0.055, 0.46, hot);
    kit.box(1.02, 0.12, 0.3, 0.78, 0.04, 0.72, CASTING);
    [-0.33, 0, 0.33].forEach((x) => kit.box(0.22, 0.13, 0.17, 0.78 + x, 0.045, 0.72, hot));
    // 광석을 꼭대기까지 끌어 올리는 비탈길
    conveyorOf(kit, [1.72, 0.18, 0.62], [1.18, 2.96, -0.62], 0.26, [REDROCK[1], '#2c2d33', REDROCK[3], REDROCK[0], '#2c2d33']);
    // 풀무질하는 집
    kit.box(1.6, 1.25, 1.45, -0.92, 0, -0.82, wall);
    [-1.7, -0.92, -0.14].forEach((x) => [-0.1, -1.54].forEach((z) => kit.box(0.11, 1.27, 0.11, x, 0, z, wood)));
    windowAt(kit, -1.32, 0.52, -0.09, 0.42, 0.42, wood);
    kit.box(0.5, 0.95, 0.07, -0.52, 0, -0.09, dark);
    windowAt(kit, -1.73, 0.52, -0.82, 0.5, 0.42, wood, -Math.PI / 2);
    [-1.32, -0.52].forEach((x) => windowAt(kit, x, 0.52, -1.55, 0.42, 0.42, wood, Math.PI));
    kit.within([-0.92, 0, -0.82], 0, 1, () => gable(kit, 1.95, 1.85, 0.66, 1.28, '#5d6876', wood, [1.6, 1.25, 1.26]));
    pipeOf(kit, [[-0.12, 0.72, -1.05], [0.1, 0.72, -1.05]], 0.07, CASTING);
    // 쇳덩이를 두드려 펴는 받침
    kit.box(0.92, 0.22, 0.46, -0.85, 0, 1.05, dark);
    kit.box(0.84, 0.05, 0.38, -0.85, 0.2, 1.05, CASTING);
    kit.box(0.5, 0.09, 0.13, -0.8, 0.25, 1.05, hot);
    kit.box(0.16, 0.08, 0.13, -1.13, 0.25, 1.05, '#8fa3b5');
    // 광석과 석탄 무더기
    [[-1.62, 0.32, 0.2], [-1.4, 0.46, 0.17], [-1.66, 0.56, 0.14], [-1.5, 0.34, 0.16, 0.2]].forEach(([x, z, r, y = 0], i) => kit.add(new THREE.OctahedronGeometry(r, 0), REDROCK[i], x, 0.09 + y, z, i));
    [[-0.26, 0.34, 0.18], [-0.06, 0.48, 0.15], [-0.3, 0.56, 0.13], [-0.18, 0.42, 0.13, 0.17]].forEach(([x, z, r, y = 0], i) => kit.add(new THREE.OctahedronGeometry(r, 0), ['#2c2d33', '#3d3f47', '#55575f', '#33343b'][i], x, 0.09 + y, z, i));
  },
  /* 제철소: 쇠로 된 용광로와 열풍로 셋, 강철을 밀어 펴는 공장 */
  'smelter 1'(kit) {
    const [pale, red, amber, hot] = ['#c3ccd6', '#c8443a', '#e0a83a', '#ff8a2e'];
    kit.box(3.7, 0.5, 3.2, 0, -0.44, -0.15, '#a5a6a5');
    // 용광로와 둘레의 발판
    const [x, z] = [0.62, -0.78];
    kit.add(new THREE.LatheGeometry([[0.6, 0], [0.6, 0.72], [0.74, 0.96], [0.74, 1.24], [0.48, 2.7], [0.34, 3.1], [0.34, 3.5], [0.2, 3.62]].map(([r, h]) => new THREE.Vector2(r, h)), 18), GIRDER, x, 0, z);
    [[1.02, 0.9], [1.95, 0.8], [2.9, 0.62]].forEach(([y, r]) => {
      kit.tube(r, r, 0.06, x, y, z, amber, 18);
      for (let i = 0; i < 10; i += 1) kit.box(0.03, 0.24, 0.03, x + Math.sin(i * 0.628) * (r - 0.03), y + 0.05, z + Math.cos(i * 0.628) * (r - 0.03), amber);
      kit.add(new THREE.TorusGeometry(r - 0.03, 0.018, 5, 20).rotateX(Math.PI / 2), amber, x, y + 0.29, z);
    });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => kit.beam([x + a * 0.62, 0, z + b * 0.62], [x + a * 0.34, 2.9, z + b * 0.34], 0.09, CASTING));
    // 쇳물이 나오는 구멍과 도랑
    kit.box(0.5, 0.52, 0.2, x, 0, z + 0.62, CASTING);
    kit.box(0.3, 0.32, 0.22, x, 0.04, z + 0.63, hot);
    kit.box(0.34, 0.1, 0.66, x, 0.04, z + 1.02, CASTING);
    kit.box(0.17, 0.1, 0.68, x, 0.055, z + 1.02, hot);
    kit.tube(0.27, 0.22, 0.3, x, 0.02, z + 1.44, GIRDER, 14);
    kit.tube(0.21, 0.21, 0.02, x, 0.31, z + 1.44, hot, 14);
    // 꼭대기에서 내려오는 굵은 관과 먼지 거르는 통
    pipeOf(kit, [[x, 3.55, z], [x, 4.05, z], [-0.32, 3.05, -1.2], [-0.32, 1.7, -1.2]], 0.1, CASTING);
    kit.tube(0.3, 0.12, 0.4, -0.32, 0.72, -1.2, CASTING, 12);
    kit.tube(0.3, 0.3, 0.62, -0.32, 1.12, -1.2, CASTING, 12);
    [-1, 1].forEach((side) => kit.beam([-0.32 + side * 0.28, 0, -1.2], [-0.32 + side * 0.24, 1.2, -1.2], 0.06, GIRDER));
    // 바람을 데우는 둥근 탑 셋
    [-0.82, -1.24, -1.62].forEach((at, i) => {
      const [r, h] = [0.2, 2.3 - i * 0.18];
      kit.tube(r, r, h, at, 0, -1.42, pale, 14);
      kit.ball(r, at, h, -1.42, pale, 12);
      [0.5, h - 0.3].forEach((y) => kit.tube(r + 0.02, r + 0.02, 0.07, at, y, -1.42, red, 14));
    });
    pipeOf(kit, [[-1.62, 0.36, -1.16], [-0.3, 0.36, -1.16], [0.02, 0.5, -0.8]], 0.06, amber);
    // 강철을 밀어 펴는 공장
    hallOf(kit, { w: 1.7, d: 0.98, h: 0.98, x: -0.92, z: -0.42, wall: '#a8573f', line: '#d9c9a8', front: [-0.56, 0, 0.56], side: [0], tall: 0.36, wide: 0.34, sill: 0.42 });
    sawRoof(kit, 1.72, 1, -0.92, 0.98, -0.42, 3, 0.34, '#5d6876', '#a8573f');
    // 굴림대 위로 밀려 나오는 달군 강철
    kit.box(1.36, 0.16, 0.42, -0.85, 0, 1.05, GIRDER);
    [-0.54, -0.27, 0, 0.27, 0.54].forEach((d) => kit.add(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 10).rotateX(Math.PI / 2), pale, -0.85 + d, 0.19, 1.05));
    kit.box(0.82, 0.07, 0.24, -1.02, 0.25, 1.05, hot);
    kit.box(0.3, 0.07, 0.24, -0.44, 0.25, 1.05, '#8fa3b5');
    // 광석을 꼭대기까지 싣고 오르는 비탈길과 굴뚝
    conveyorOf(kit, [1.74, 0.18, 0.66], [0.96, 3.44, -0.6], 0.26, [REDROCK[1], '#2c2d33', REDROCK[3], REDROCK[0], '#2c2d33', REDROCK[1]]);
    chimneyOf(kit, 1.56, -1.5, 0, 4.5, 0.17, '#e9e6dc', red);
  },
  /* 철광산: 붉은 땅을 계단으로 파 내려간다. */
  ironmine(kit) {
    openPit(kit);
    railsOf(kit, 0.24, 1.7);
    cartOf(kit, 0.95);
  },
  'ironmine 1'(kit) {
    openPit(kit);
    railsOf(kit, 0.24, 1.7);
    [0.62, 1.26].forEach((z) => cartOf(kit, z));
    towerOf(kit, 1.2, -0.3, 2.9, '#a9763f', '#6b4c34', [0]);
  },
  /* 기계 철광산: 증기 삽이 퍼 올린다. */
  'ironmine 2'(kit) {
    openPit(kit);
    railsOf(kit, 0.24, 1.7);
    [0.62, 1.26].forEach((z) => cartOf(kit, z));
    // 맨 위 단에 올라앉은 증기 삽
    kit.within([-0.55, 1.74, -1.28], 0.5, 1, () => {
      [-0.3, 0.3].forEach((x) => {
        kit.box(0.2, 0.24, 1.05, x, 0, 0, RUBBER);
        [-0.36, 0, 0.36].forEach((z) => kit.add(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 10).rotateZ(Math.PI / 2), CASTING, x, 0.12, z));
      });
      kit.box(0.86, 0.72, 0.9, 0, 0.28, -0.1, '#e0a83a');
      kit.box(0.92, 0.07, 0.98, 0, 1, -0.1, GIRDER);
      kit.box(0.34, 0.34, 0.03, 0.18, 0.56, 0.36, LAMP);
      kit.tube(0.08, 0.1, 0.62, -0.24, 1.04, -0.34, GIRDER, 9);
      kit.tube(0.12, 0.12, 0.08, -0.24, 1.62, -0.34, CASTING, 9);
      kit.beam([-0.08, 0.5, 0.32], [-0.08, 1.75, 1.3], 0.12, '#c8443a');
      kit.beam([-0.08, 1.12, 0.8], [-0.08, 0.62, 1.62], 0.09, GIRDER);
      kit.beam([-0.08, 1.75, 1.3], [-0.08, 0.7, 1.62], 0.025, RUBBER);
      kit.box(0.42, 0.34, 0.34, -0.08, 0.36, 1.66, CASTING);
      [-0.22, -0.08, 0.06].forEach((x) => kit.box(0.05, 0.12, 0.06, x, 0.3, 1.84, CHALK));
    });
    towerOf(kit, 1.2, -0.3, 3.5, '#5c6676', GIRDER, [-0.13, 0.13]);
  },
  /* 석유 시추탑: 나무로 짠 탑이 땅속 깊이 구멍을 뚫는다. */
  derrick(kit) {
    kit.box(3.3, 0.4, 3, 0, -0.36, -0.1, '#c9b48c');
    rigOf(kit, 0.2, -0.55, 4.6, 0.72, '#a9763f', '#6b4c34');
    // 기관과 굴뚝
    kit.box(0.7, 0.62, 0.8, -1.3, 0, -0.75, '#b5513a');
    kit.box(0.8, 0.08, 0.9, -1.3, 0.62, -0.75, GIRDER);
    kit.tube(0.1, 0.13, 1.4, -1.42, 0.66, -0.95, GIRDER, 9);
    kit.add(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 16).rotateX(Math.PI / 2), CASTING, -1.2, 0.52, -0.3);
    kit.beam([-0.9, 0.52, -0.5], [-0.05, 0.5, -0.55], 0.06, RUBBER);
    // 솟은 기름을 받는 나무통
    vatOf(kit, 1.35, -0.9, 0.42, 0.7, '#8a5c34', GIRDER, '#6b4c34');
    pipeOf(kit, [[0.2, 0.42, -0.4], [0.2, 0.42, 0.5], [-0.72, 0.42, 0.5]], 0.05, CASTING);
    valveOf(kit, -0.3, 0.62, 0.52, 0.12);
    kit.box(0.03, 0.18, 0.03, -0.3, 0.44, 0.52, GIRDER);
    kit.box(0.5, 0.36, 0.44, -0.85, 0, 0.72, '#8a5c34');
    kit.box(0.4, 0.02, 0.34, -0.85, 0.35, 0.72, '#1f1d22');
    kit.tube(0.3, 0.34, 0.015, 0.55, 0.05, 0.5, '#26242a', 12);
  },
  /* 유전: 끄덕이는 펌프 둘과 쇠 시추탑, 큰 기름통, 가스를 태우는 불 */
  'derrick 1'(kit) {
    kit.box(3.6, 0.44, 3.3, 0, -0.4, -0.1, '#c9b48c');
    rigOf(kit, -0.98, -1.02, 4.9, 0.52, '#c8443a', '#e9eef4');
    NODS['derrick 1'].forEach((spot) => pumpjackOf(kit, spot, '#e0a83a'));
    vatOf(kit, 1.22, -1.08, 0.56, 1.35, '#e9eef4', '#3f7fc0', '#c3ccd6');
    vatOf(kit, 1.36, 0.02, 0.38, 0.8, '#e9eef4', '#3f7fc0', '#c3ccd6');
    pipeOf(kit, [[0.24, 0.16, 0.72], [0.8, 0.16, 0.72], [0.8, 0.16, -0.6]], 0.045, CASTING);
    // 가스를 태우는 굴뚝
    kit.tube(0.05, 0.07, 3.1, 0.26, 0, -1.5, CASTING, 9);
    kit.tube(0.1, 0.07, 0.14, 0.26, 3.08, -1.5, GIRDER, 9);
    kit.add(new THREE.ConeGeometry(0.15, 0.5, 8), '#ff8a2e', 0.26, 3.46, -1.5);
    kit.add(new THREE.ConeGeometry(0.08, 0.3, 8), LAMP, 0.26, 3.4, -1.46);
  },
});

const STONE_YARD = { craft: [-0.85, 1.05], post: [-0.85, 1.65] };
const [CEMENT_PILE, STEEL_PILE, OIL_PILE] = [
  [[0.72, 0, 0.82], [1.18, 0, 0.8], [1.6, 0, 0.7], [0.72, 0, 1.18], [1.18, 0, 1.16], [0.95, 0.19, 1], [1.4, 0.19, 0.92], [1.18, 0.38, 0.98]],
  [[0.2, 0, 1.12], [0.72, 0, 1.12], [1.24, 0, 1.12], [0.2, 0, 1.46], [0.72, 0, 1.46], [1.24, 0, 1.46], [0.46, 0.25, 1.28], [0.98, 0.25, 1.28], [0.72, 0.5, 1.28]],
  [[0.5, 0, 1.1], [0.86, 0, 1.02], [1.22, 0, 0.94], [1.56, 0, 0.78], [0.62, 0, 1.46], [0.98, 0, 1.38], [1.34, 0, 1.28], [0.72, 0.42, 1.16], [1.08, 0.42, 1.08]],
];
// 키운 시설은 원래 건물의 크기와 자리를 그대로 쓴다(homes.js의 shapeOf). 여기에는 달라진 것만 적는다.
Object.assign(HOME_SIZE, {
  'lumber 1': { tall: 3.1, craft: [-0.4, 1.1], post: [-0.4, 1.78] },
  'lumber 2': { tall: 4.5, craft: [-1.42, 0.8], post: [-1.1, 1.66], smoke: [1.24, 4.5, -1.3] },
  'quarry 1': { tall: 3.6, ...STONE_YARD },
  'quarry 2': { tall: 3.1, ...STONE_YARD, smoke: [-1.5, 3.1, -0.86] },
  'loom 1': { tall: 3.6 },
  'loom 2': { tall: 4.8, craft: [-0.48, 0.62], post: [-0.48, 1.24], smoke: [1.22, 4.9, -1.4] },
  'well 1': { tall: 2.3 }, 'well 2': { tall: 4.4 },
  'depot 1': { tall: 3.1 }, 'depot 2': { tall: 2.9 },
  'dynamo 1': { tall: 5.4, smoke: [-0.35, 5.5, -1.3] },
  cement: { size: 2, tall: 3.4, rank: 1, craft: [-0.85, 1.05], post: [-0.85, 1.76], pile: CEMENT_PILE, smoke: [0.92, 3.4, -0.78] },
  'cement 1': { tall: 4.6, craft: [-0.85, 0.92], post: [-0.85, 1.62], smoke: [1.5, 4.6, -1.62] },
  smelter: { size: 2, tall: 3.2, rank: 1, craft: [-0.85, 1.05], post: [-0.85, 1.76], pile: STEEL_PILE, smoke: [0.78, 3.1, -0.72] },
  'smelter 1': { tall: 4.6, smoke: [1.56, 4.6, -1.5] },
  ironmine: { size: 1.98, tall: 2.1, rank: 1, craft: [-1, 0.75], post: [-0.95, 1.4], pile: PIT_PILE },
  'ironmine 1': { tall: 3.5 },
  'ironmine 2': { tall: 4.1, smoke: [-0.95, 3.5, -1.5] },
  derrick: { size: 2, tall: 4.9, rank: 0, craft: [-0.85, 0.72], post: [-0.85, 1.42], pile: OIL_PILE, smoke: [-1.42, 2.2, -0.95] },
  'derrick 1': { tall: 5.2, craft: [-0.6, 0.9], post: [-0.5, 1.5], smoke: [0.26, 3.8, -1.5] },
});
Object.assign(GROWN, {
  lumber: ['lumber', 'lumber 1', 'lumber 2'], quarry: ['quarry', 'quarry 1', 'quarry 2'], loom: ['loom', 'loom 1', 'loom 2'], well: ['well', 'well 1', 'well 2'], depot: ['depot', 'depot 1', 'depot 2'],
  dynamo: ['dynamo', 'dynamo 1'], cement: ['cement', 'cement 1'], smelter: ['smelter', 'smelter 1'], ironmine: ['ironmine', 'ironmine 1', 'ironmine 2'], derrick: ['derrick', 'derrick 1'],
});
// 문 앞에 쌓이는 것
const WORK_PILES = {
  // 끈으로 묶은 시멘트 자루
  cement(kit) {
    kit.add(new THREE.SphereGeometry(0.2, 9, 6).scale(1.05, 0.5, 0.8), '#d9d6cc', 0, 0.1, 0);
    kit.box(0.2, 0.03, 0.24, 0, 0.185, 0, '#3f7fc0');
    [-0.2, 0.2].forEach((x) => kit.box(0.05, 0.06, 0.16, x, 0.07, 0, '#b0a998'));
  },
  // 단면이 I자인 강철 기둥
  steel(kit) {
    [[-0.08, 0], [0.08, 0], [0, 0.115]].forEach(([z, y], i) => {
      [0, 0.085].forEach((d) => kit.box(0.46, 0.022, 0.13, 0, y + d, z, ['#a9bccb', '#9db1c2', '#b9cad7'][i]));
      kit.box(0.46, 0.066, 0.03, 0, y + 0.02, z, '#7d91a3');
    });
  },
  // 기름통
  oil(kit) {
    kit.tube(0.15, 0.15, 0.4, 0, 0, 0, '#c8443a', 12);
    [0, 0.13, 0.26, 0.38].forEach((y) => kit.tube(0.162, 0.162, 0.025, 0, y, 0, GIRDER, 12));
    kit.tube(0.13, 0.13, 0.01, 0, 0.4, 0, '#8c2f28', 12);
    kit.tube(0.03, 0.03, 0.025, 0.07, 0.405, 0, '#e9eef4', 7);
  },
  iron(kit) {
    kit.box(0.44, 0.13, 0.38, 0, 0, 0, '#8a5c34');
    kit.box(0.38, 0.02, 0.32, 0, 0.12, 0, '#5f4129');
    [[-0.11, -0.07, 0.11], [0.1, -0.08, 0.1], [0.02, 0.08, 0.12], [-0.13, 0.09, 0.08], [0.14, 0.07, 0.08]].forEach(([x, z, r], i) => kit.add(new THREE.OctahedronGeometry(r, 0), i % 2 ? '#8d9cb0' : REDROCK[i], x, 0.17, z, i * 1.3));
  },
};
