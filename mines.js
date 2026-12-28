// 광산: 산맥마다 나는 것이 다르다. 산기슭에 붙여 지으면 이웃이 캐서 쌓아둔다. 캔 것으로 짓는 발전소, 종탑, 옥 사자상의 모형도 여기에 있다.
//
// 무엇이 나는지는 지을 때 정해져서 건물의 ore에 적힌다(저장된다). 값과 짓는 법은 making.js의 RECIPES와 GROWS에 있다.
// 이름난 산(PEAKS)은 파지 않고, 철광석은 광산에서 나지 않는다(철산은 nature.js의 IRON, 거기에 짓는 철광산은 works.js).
// 땅속의 것에는 끝이 있다(아래의 LODE). 산이나 유전마다 캔 만큼이 game.dug에 적히고, 다 캐면 광산이 멈춘다. 건물이 아니라 땅에 적으니 허물고 다시 지어도 늘어나지 않는다.
// 석탄은 발전소가, 소금은 목장이 가까운 창고에서 조금씩 꺼내 쓴다. 남은 정도는 그 건물의 fuel에 적힌다(town.js의 feed).

// month: 이웃 한 명이 한 달에 캐는 개수. 귀할수록 적다. colors: 쌓인 것과 바위에 박힌 것의 색
const ORES = {
  coal: { month: 8, colors: ['#2c2d33', '#3d3f47', '#55575f'] },
  salt: { month: 6, colors: ['#f4f1ee', '#f0d5cd', '#ffffff'] },
  copper: { month: 5, colors: ['#c8763a', '#e09a5c', '#4f9a86'] },
  silver: { month: 3, colors: ['#c3ccd6', '#e9eef4', '#97a3b0'] },
  jade: { month: 2, colors: ['#4f9f7a', '#86cfa6', '#3b7f62'] },
  gold: { month: 2, colors: ['#e0a92e', '#ffd968', '#b8811e'] },
  gem: { month: 1.5, colors: ['#3fb27f', '#d8443a', '#6fa8ee'] },
};

// 산맥마다 [이름, 나는 것, 지을 때 하는 말, 이 위도보다 북쪽일 때만]. earth.js의 RANGES와 같은 순서이고, 한 산맥에서 여럿이 나면 북쪽부터 적는다.
// 실제로 그것으로 이름난 곳만 넣는다.
const VEINS = [
  [['히말라야산맥', 'salt', '옛 바다가 솟아올라서 분홍 소금이 나요']],
  [['쿤룬산맥', 'jade', '예부터 이름난 호탄의 옥이 나요']],
  [['톈산산맥', 'copper', '먼 옛날 비단길 때부터 구리를 캐던 곳이에요']],
  [['알타이산맥', 'gold', '이름부터 금의 산이라는 뜻이에요']],
  [['안데스산맥', 'gem', '초록빛 에메랄드가 나요', 2], ['안데스산맥', 'silver', '은의 도시 포토시가 여기 있어요', -22], ['안데스산맥', 'copper', '구리가 세계에서 가장 많이 묻혀 있어요', -90]],
  [['유콘 산지', 'gold', '금을 찾는 사람들이 몰려들던 클론다이크예요', 56], ['로키산맥', 'silver', '은광 마을이 줄지어 있던 곳이에요', -90]],
  [['시에라마드레산맥', 'silver', '멕시코는 세계에서 은이 가장 많이 나는 나라예요']],
  [['애팔래치아산맥', 'coal', '산등성이마다 석탄이 묻혀 있어요']],
  [['알프스산맥', 'salt', '소금의 성 잘츠부르크가 여기 있어요']],
  [['피레네산맥', 'salt', '산 하나가 통째로 소금인 곳이 있어요']],
  [['카르파티아산맥', 'gold', '로마 사람들도 금을 캐러 왔어요']],
  [['캅카스산맥', 'copper', '아주 먼 옛날부터 구리를 녹이던 곳이에요']],
  [['우랄산맥', 'gem', '온갖 보석이 나는 러시아의 보물 창고예요']],
  [['아틀라스산맥', 'silver', '사막 끝에 오래된 은광이 있어요']],
  [['자그로스산맥', 'salt', '땅에서 솟은 소금이 빙하처럼 흘러내려요']],
  [['스칸디나비아산맥', 'copper', '구리로 큰 마을 뢰로스가 있어요']],
  [['에티오피아 고원', 'gem', '무지갯빛 오팔이 나요']],
  [['드라켄즈버그산맥', 'gem', '굵은 다이아몬드가 나요']],
  [['태백산맥', 'coal', '태백과 정선에 이름난 탄광이 있어요']],
  [['그레이트디바이딩산맥', 'coal', '배에 실어 나를 만큼 석탄이 많아요', -32], ['그레이트디바이딩산맥', 'gold', '금덩이를 주우러 온 세상 사람이 모였던 곳이에요', -90]],
  [['서던알프스산맥', 'jade', '마오리 사람들이 아끼는 초록 돌이 나요']],
  [['베르호얀스크산맥', 'silver', '꽁꽁 언 땅 밑에 은이 묻혀 있어요']],
  [['일본 알프스', 'jade', '이토이가와의 비취가 나요']],
  [['캄차카산맥', 'gold', '화산 둘레에 금이 묻혀 있어요']],
];
// 그 산(mountains.js의 산줄기)에서 나는 것 { name 산맥 이름, ore, tale }. 이름난 산이나 돌산이면 null
function veinOf({ id, crag, range, up }) {
  if (id || crag) return null;
  const { lat } = spotOf(up);
  const [name, ore, tale] = VEINS[range].find(([, , , north = -90]) => lat >= north);
  return { name, ore, tale };
}
// 땅에 묻힌 양. 여기 숫자를 바꾸면 느낌이 달라진다.
const LODE = {
  // 키운 횟수마다 얼마나 깊이 닿는지: 이웃 한 명이 처음 모습의 광산에서 몇 달을 캘 만큼인지. 더 깊이 파면 그만큼 더 나온다.
  reach: { pit: [25, 60, 140], ironmine: [50, 120, 280], derrick: [50, 130] },
  vein: { ironmine: 2, derrick: 3 }, // 철산과 유전에 묻힌 양을 셈할 때의 한 달 치. 캐는 빠르기(making.js의 yields)를 바꿔도 묻힌 양은 그대로다. 광산은 ORES의 month
  wide: 18.4, // 산줄기 산의 보통 너비. 이보다 큰 산에는 그만큼 많이 묻혀 있다.
  size: [0.7, 1.5], // 그래도 작은 산과 큰 산의 차이는 이 안에서
  low: 0.25, // 지금 깊이에서 이만큼 남으면 바닥이 보인다고 말해준다.
  old: 500, // 숲과 돌산이 정해지기 전에 아무 데나 지은 나무꾼 집과 채석장마다, 둘레에 남은 개수
  // 캐는 빠르기. 이웃과 보탬이 늘어서 처음 이웃 한 명의 calm배가 될 때까지는 그대로 빨라지고, 그 위로는 slow만큼 완만해진다(1이면 그대로, 0이면 calm에서 멈춤).
  // 마을이 크든 작든 어디나 같다. 그대로 두면 이웃이 많은 마을에서 이름난 숲 하나가 몇 분 만에 사라진다.
  calm: 2,
  slow: 0.435,
};
// 땅에 끝이 있는 것을 캐는 빠르기. times: 이웃과 보탬을 모두 셈하면 처음 이웃 한 명의 몇 배인지
const digPace = (times) => (times <= LODE.calm ? times : LODE.calm * (times / LODE.calm) ** LODE.slow);
// 묻힌 곳은 광산이면 산줄기 산의 번호(건물의 lode), 철광산과 시추탑, 나무꾼 집과 채석장이면 그곳의 이름(건물의 field)으로 적는다.
// 숲과 돌산은 깊이와 상관없이 곳마다 정해진 개수(works.js의 many)가 있다.
// 돌려주는 것: { leftOf(건물) 지금 깊이에서 남은 개수, allOf(건물) 거기 처음부터 있던 개수, leftAt(종류, 묻힌 곳) 끝까지 파면 남은 개수, shareAt(종류, 묻힌 곳) 그 가운데 얼마를 캤는지(0~1), spent(건물) 다 캤는지, low(건물) 바닥이 보이는지, take(건물, 개수) 캔 만큼 적기, holds(건물) 끝이 있는 것을 캐는지, grove(종류) 숲과 돌산에 짓는 것인지, has(종류, 묻힌 곳) 끝까지 파면 아직 나올 것이 있는지, lodeBy(자리) 가장 가까운 산의 번호 }
// deep: 더 깊이 닿게 하는 명소(wonders.js)가 있으면 몇 배로 캘 수 있는지
function buildLodes({ mountains, game, deep }) {
  const { ranges } = mountains;
  const bases = new Map(); // 묻힌 곳 → 한 달 치 개수. 자리가 바뀌지 않으니 한 번만 센다.
  function baseOf(kind, place) {
    const key = `${kind} ${place}`;
    if (!bases.has(key)) bases.set(key, kind === 'pit' ? ORES[veinOf(ranges[place]).ore].month * Math.min(Math.max(ranges[place].wide / LODE.wide, LODE.size[0]), LODE.size[1]) : LODE.vein[kind] * richOf({ kind, field: place }));
    return bases.get(key);
  }
  const counted = (kind) => Boolean(RECIPES[kind].field) && !LODE.reach[kind];
  const placeOf = ({ kind, no, field, lode }) => (LODE.reach[kind] ? field ?? lode : counted(kind) ? field ?? `뒷산 ${no}` : undefined);
  const manyAt = (kind, place) => FIELDS[RECIPES[kind].field].spots.find(({ name }) => name === place)?.many ?? LODE.old;
  const allAt = (kind, place, tier) => (counted(kind) ? manyAt(kind, place) : LODE.reach[kind].at(tier) * baseOf(kind, place)) * deep();
  const allOf = (item) => allAt(item.kind, placeOf(item), item.tier || 0);
  const leftAt = (kind, place) => Math.max(allAt(kind, place, -1) - (game.dug[place] || 0), 0);
  const leftOf = (item) => (placeOf(item) === undefined ? Infinity : Math.max(allOf(item) - (game.dug[placeOf(item)] || 0), 0));
  return {
    leftOf,
    allOf,
    leftAt,
    // 숲이 얼마나 비고 돌산이 얼마나 파였는지(0~1). 스페이스 니들로 더 깊이 캐는 것은 땅 밑의 것이라 치지 않는다. 그래야 한 번 비워진 땅에 산이 다시 솟지 않는다.
    wornAt: (kind, place) => Math.min((game.dug[place] || 0) / manyAt(kind, place), 1),
    // 손으로 캔 것도 땅에서 줄어든다.
    dig(place, n) { game.dug[place] = +((game.dug[place] || 0) + n).toFixed(2); },
    holds: (item) => placeOf(item) !== undefined,
    grove: counted,
    spent: (item) => leftOf(item) < 1,
    low: (item) => placeOf(item) !== undefined && leftOf(item) < allOf(item) * LODE.low,
    take(item, n) {
      if (placeOf(item) !== undefined) game.dug[placeOf(item)] = +((game.dug[placeOf(item)] || 0) + n).toFixed(2);
    },
    has: (kind, place) => leftAt(kind, place) >= 1,
    lodeBy: (up) => ranges.reduce((best, m, i) => (up.distanceTo(m.up) - (m.wide * BODY) / RADIUS < up.distanceTo(ranges[best].up) - (ranges[best].wide * BODY) / RADIUS ? i : best), 0),
  };
}
// 광산에서 모으는 것. 다른 일터의 yields와 같은 모양으로 바꾼다. plus: 광산을 키우면 몇 배로 캐는지
const dug = new Map();
function digOf(ore, { plus, keep, self }) {
  const key = `${ore} ${plus}`;
  if (!dug.has(key)) dug.set(key, { item: ORES[ore] ? ore : 'stone', month: (ORES[ore]?.month || 0) * plus, keep, self });
  return dug.get(key);
}

/* ---------- 모형. 사람 키가 1, 바닥이 원점, 앞이 +Z. 광산의 뒤쪽은 산비탈에 붙는다. ---------- */

// 울퉁불퉁한 바위. [a, b, c]: 옆, 위, 앞뒤 반지름, colors: 면마다 돌아가며 칠할 색, turf: 이 높이보다 위를 보는 면은 풀빛
function boulderOf(kit, [a, b, c], [x, y, z], colors, seed, turf = 9) {
  const geometry = new THREE.IcosahedronGeometry(1, 2);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i += 1) {
    const [p, q, r] = [position.getX(i), position.getY(i), position.getZ(i)];
    const k = 0.88 + 0.24 * scatter(Math.round(p * 31) + Math.round(q * 17) * 3 + Math.round(r * 23) * 7 + seed);
    position.setXYZ(i, p * a * k, q * b * k, r * c * k);
  }
  geometry.deleteAttribute('normal');
  geometry.computeVertexNormals();
  kit.add(geometry, (p, q, r) => (q > turf ? ['#6f9a52', '#64904a'] : colors)[Math.floor(scatter(seed + p * 7 + q * 5 + r * 3) * (q > turf ? 2 : colors.length))], x, y, z);
}
const CLIFF = ['#8d857b', '#9a9288', '#7f776e', '#a39b90'];
// 나무로 받친 갱도 입구. 안은 캄캄하다.
function portalOf(kit, wood, dark) {
  kit.box(1.14, 1.34, 0.9, 0, 0, -0.62, dark);
  kit.box(0.84, 1.14, 0.03, 0, 0, -0.16, '#17151a');
  [-0.5, 0.5].forEach((x) => {
    kit.box(0.17, 1.24, 0.17, x, 0, -0.1, wood);
    kit.box(0.23, 0.12, 0.23, x, 0, -0.1, '#8d8577');
  });
  kit.box(1.4, 0.19, 0.2, 0, 1.22, -0.1, wood);
  [-1, 1].forEach((side) => kit.beam([side * 0.48, 0.92, -0.06], [side * 0.22, 1.24, -0.06], 0.09, dark));
  // 들보에 건 등
  kit.box(0.03, 0.12, 0.03, 0.3, 1.1, 0.03, '#4a5360');
  kit.box(0.13, 0.17, 0.13, 0.3, 0.94, 0.03, LAMP);
  kit.box(0.17, 0.04, 0.17, 0.3, 1.1, 0.03, '#4a5360');
}
function railsOf(kit, from, to) {
  for (let z = from; z <= to; z += 0.27) kit.box(0.62, 0.05, 0.1, 0, 0.01, z, '#6b4c34');
  [-0.2, 0.2].forEach((x) => kit.box(0.045, 0.06, to - from + 0.2, x, 0.05, (from + to) / 2, '#6f7b8a'));
}
// 돌을 실은 수레
function cartOf(kit, z) {
  [-0.2, 0.2].forEach((x) => [-0.16, 0.16].forEach((d) => kit.add(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 9).rotateZ(Math.PI / 2), '#3a3f4a', x, 0.17, z + d)));
  kit.tube(0.36, 0.27, 0.34, 0, 0.2, z, '#5c6676', 4, Math.PI / 4);
  kit.tube(0.38, 0.37, 0.05, 0, 0.51, z, '#7d8998', 4, Math.PI / 4);
  [[-0.1, 0.05, 0.13], [0.1, -0.04, 0.14], [0, 0.1, 0.1], [0.02, -0.12, 0.11]].forEach(([x, d, r], i) => kit.add(new THREE.OctahedronGeometry(r, 0), CLIFF[i], x, 0.56, z + d, i));
}
// 둥근 바퀴. 밧줄을 감아 올린다.
function wheelOf(kit, x, y, z, r, color) {
  kit.add(new THREE.TorusGeometry(r, 0.045, 5, 18), color, x, y, z);
  [0, 1, 2].forEach((i) => {
    const [a, b] = [Math.cos(i * 1.047) * r, Math.sin(i * 1.047) * r];
    kit.beam([x - a, y - b, z], [x + a, y + b, z], 0.04, color);
  });
  kit.add(new THREE.CylinderGeometry(0.07, 0.07, 0.24, 8).rotateX(Math.PI / 2), '#3a3f4a', x, y, z);
}
// 땅속에서 끌어 올리는 탑. high: 높이
function towerOf(kit, x, z, high, wood, dark, wheels) {
  kit.box(1.06, 0.14, 0.96, x, -0.03, z, '#8d8577');
  kit.box(0.5, 0.05, 0.42, x, 0.1, z, '#17151a');
  [[-0.42, -0.36], [0.42, -0.36], [-0.42, 0.36], [0.42, 0.36]].forEach(([a, b]) => kit.beam([x + a, 0, z + b], [x + a * 0.4, high, z + b * 0.4], 0.1, wood));
  [0.3, 0.62].forEach((k) => {
    const [a, b] = [0.42 - 0.25 * k, 0.36 - 0.22 * k];
    [-1, 1].forEach((side) => {
      kit.beam([x - a, high * k, z + side * b], [x + a, high * k, z + side * b], 0.07, dark);
      kit.beam([x + side * a, high * k, z - b], [x + side * a, high * k, z + b], 0.07, dark);
      kit.beam([x - a, high * k, z + side * b], [x + a, high * (k + 0.24), z + side * b * 0.8], 0.05, dark);
    });
  });
  kit.box(0.6, 0.1, 0.6, x, high - 0.05, z, dark);
  wheels.forEach((dx) => {
    wheelOf(kit, x + dx, high + 0.32, z, 0.3, '#4a5360');
    kit.beam([x + dx + 0.28, high + 0.3, z], [x + 0.06, 0.1, z], 0.025, '#e6d3a4');
  });
}
// 광산의 바탕. 뒤쪽은 산비탈에 이어지는 바위이고, 입구에서 앞마당까지 철길이 나온다.
function pitOf(kit) {
  kit.tube(1.86, 1.95, 0.4, 0, -0.37, 0, '#9d917d', 13);
  boulderOf(kit, [1.6, 1.95, 1.3], [0, 0, -1.3], CLIFF, 3, 1.15);
  boulderOf(kit, [0.85, 1.15, 0.8], [-1.35, -0.05, -0.95], CLIFF, 11, 0.8);
  boulderOf(kit, [0.9, 1.3, 0.85], [1.35, -0.05, -1.05], CLIFF, 17, 0.9);
  portalOf(kit, '#a9763f', '#6b4c34');
  railsOf(kit, -0.05, 1.66);
  // 깨고 있는 원석과 연장
  boulderOf(kit, [0.34, 0.3, 0.3], [-1, 0.1, 0.7], ['#8d857b', '#c9c3b8', '#6f7b8a'], 23);
  kit.beam([-1.55, 0, 0.42], [-1.42, 0.72, 0.16], 0.045, '#8a5c34');
  kit.beam([-1.6, 0.62, 0.36], [-1.24, 0.66, -0.02], 0.05, '#6f7b8a');
  kit.box(0.36, 0.24, 0.3, -1.5, 0, 1.02, '#8a5c34', 0.4);
}
Object.assign(HOME_MODELS, {
  pit(kit) {
    pitOf(kit);
    cartOf(kit, 0.95);
  },
  // 큰 광산: 나무로 짠 탑이 땅속 깊은 데서 끌어 올린다.
  'pit 1'(kit) {
    pitOf(kit);
    [0.55, 1.22].forEach((z) => cartOf(kit, z));
    towerOf(kit, 1.12, -0.32, 2.7, '#a9763f', '#6b4c34', [0]);
  },
  // 기계 광산: 쇠탑과 증기 기관
  'pit 2'(kit) {
    pitOf(kit);
    [0.55, 1.22].forEach((z) => cartOf(kit, z));
    towerOf(kit, 1.12, -0.32, 3.7, '#5c6676', '#4a5360', [-0.13, 0.13]);
    // 기관실과 굴뚝
    kit.box(1, 1.05, 0.95, -1.2, 0, -0.5, '#b5513a');
    kit.box(1.02, 0.07, 0.97, -1.2, 0.42, -0.5, '#8c3a28');
    kit.box(1.14, 0.1, 1.08, -1.2, 1.05, -0.5, '#4a5360');
    kit.box(0.4, 0.42, 0.04, -1.2, 0.42, -0.01, LAMP);
    kit.box(0.05, 0.42, 0.05, -1.2, 0.42, 0, '#4a5360');
    kit.tube(0.13, 0.19, 2.1, -1.46, 1.1, -0.72, '#8c4433', 9);
    kit.tube(0.17, 0.17, 0.1, -1.46, 3.14, -0.72, '#d3bf98', 9);
    // 기관실에서 탑으로 이어지는 쇠줄
    kit.beam([-0.8, 1.1, -0.45], [0.95, 3.98, -0.32], 0.03, '#3a3f4a');
  },
  // 발전소: 벽돌 기관실과 굴뚝 둘, 앞마당에 구리 코일과 전봇대
  dynamo(kit) {
    const [brick, line, steel, copper] = ['#a8503c', '#8c3a28', '#4a5360', '#c8763a'];
    kit.box(3.5, 0.5, 3.1, 0, -0.44, -0.1, '#8d8b86');
    kit.box(2.7, 1.62, 1.5, -0.2, 0.05, -0.82, brick);
    [0.5, 1.5].forEach((y) => kit.box(2.74, 0.08, 1.54, -0.2, y, -0.82, line));
    [-1.55, -0.65, 0.25, 1.15].forEach((x) => kit.box(0.13, 1.66, 0.1, x, 0.05, -0.05, line));
    [-1.1, -0.2, 0.7].forEach((x) => {
      kit.box(0.5, 0.72, 0.04, x, 0.62, -0.05, LAMP);
      kit.add(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 14, 1, false, Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), LAMP, x, 1.34, -0.05);
      kit.box(0.04, 0.94, 0.05, x, 0.62, -0.03, steel);
      kit.box(0.5, 0.04, 0.05, x, 0.96, -0.03, steel);
    });
    // 두 줄로 솟은 유리 지붕
    [-0.86, 0.46].forEach((x) => kit.within([x, 1.67, -0.82], Math.PI / 2, 1, () => {
      kit.triangles([-0.8, 0, 0.66, 0.8, 0, 0.66, 0.8, 0.46, 0, -0.8, 0, 0.66, 0.8, 0.46, 0, -0.8, 0.46, 0], '#5d6876');
      kit.triangles([0.8, 0, -0.66, -0.8, 0, -0.66, -0.8, 0.46, 0, 0.8, 0, -0.66, -0.8, 0.46, 0, 0.8, 0.46, 0], '#4f5966');
      kit.triangles([0.8, 0, 0.66, 0.8, 0, -0.66, 0.8, 0.46, 0], brick);
      kit.triangles([-0.8, 0, -0.66, -0.8, 0, 0.66, -0.8, 0.46, 0], brick);
    }));
    [-1.15, -0.45].forEach((x) => {
      kit.tube(0.19, 0.29, 3.3, x, 1.4, -1.25, '#a2503c', 12);
      [2.6, 4.2].forEach((y) => kit.tube(0.24, 0.25, 0.12, x, y, -1.25, '#d3bf98', 12));
    });
    // 구리 코일을 감은 변압기 셋
    [0.35, 0.95, 1.55].forEach((x) => {
      kit.box(0.42, 0.2, 0.42, x, 0, 0.78, steel);
      kit.tube(0.1, 0.1, 0.86, x, 0.2, 0.78, '#e9e3d4', 10);
      [0.28, 0.42, 0.56, 0.7].forEach((y) => kit.add(new THREE.TorusGeometry(0.15, 0.05, 6, 14).rotateX(Math.PI / 2), y % 0.28 < 0.01 ? copper : '#e09a5c', x, y, 0.78));
      kit.ball(0.08, x, 1.1, 0.78, copper, 8);
    });
    kit.beam([0.35, 1.12, 0.78], [1.55, 1.12, 0.78], 0.035, copper);
    // 전봇대와 전깃줄
    kit.box(0.13, 2.6, 0.13, -1.45, 0, 1.12, '#6b4c34');
    [2.05, 2.4].forEach((y) => kit.box(0.09, 0.08, 0.9, -1.45, y, 1.12, '#8a5c34'));
    [2.13, 2.48].forEach((y) => [-0.36, 0.36].forEach((z) => kit.ball(0.055, -1.45, y + 0.04, 1.12 + z, '#e9e3d4', 8)));
    [[2.17, -0.36], [2.52, 0.36]].forEach(([y, z]) => kit.beam([-1.45, y, 1.12 + z], [0.35, 1.14, 0.78], 0.02, '#3a3f4a'));
    kit.box(0.05, 0.05, 0.3, -1.45, 1.72, 1.32, steel);
    kit.ball(0.12, -1.45, 1.66, 1.48, LAMP, 10);
    // 석탄 더미
    [[-0.75, 0.8, 0.26], [-0.45, 0.98, 0.22], [-0.86, 1.12, 0.2], [-0.6, 0.94, 0.24]].forEach(([x, z, r], i) => kit.add(new THREE.OctahedronGeometry(r, 1), ORES.coal.colors[i % 3], x, i === 3 ? 0.24 : 0.08, z, i));
  },
  // 종탑: 네 기둥 정자에 은으로 만든 종
  bell(kit) {
    kit.box(1.7, 0.4, 1.7, 0, -0.1, 0, '#a5a6a5');
    kit.box(1.5, 0.14, 1.5, 0, 0.3, 0, '#c0beb6');
    kit.box(0.6, 0.14, 0.3, 0, -0.02, 0.96, '#b5b4af');
    [[-0.58, -0.58], [0.58, -0.58], [-0.58, 0.58], [0.58, 0.58]].forEach(([x, z]) => {
      kit.tube(0.075, 0.085, 1.5, x, 0.44, z, '#a8402f', 10);
      kit.tube(0.13, 0.13, 0.08, x, 0.42, z, '#8d8f8f', 10);
    });
    [[0, 0.58, 1.4, 0.12], [0, -0.58, 1.4, 0.12], [0.58, 0, 0.12, 1.4], [-0.58, 0, 0.12, 1.4]].forEach(([x, z, w, d]) => {
      kit.box(w, 0.13, d, x, 1.8, z, '#3f8f78');
      kit.box(w, 0.05, d, x, 1.93, z, '#c8443a');
    });
    kit.box(1.36, 0.1, 0.14, 0, 1.76, 0, '#6b4c34');
    kit.tileRoof(2.1, 2.1, 0.62, 0.42, 0.16, 1.98, '#4a5360');
    // 종과 종을 치는 나무
    kit.tube(0.05, 0.05, 0.12, 0, 1.66, 0, '#97a3b0', 8);
    kit.spun([[0.02, 0.72], [0.2, 0.68], [0.27, 0.5], [0.29, 0.24], [0.34, 0.03], [0.35, 0]], 0, 0.95, 0, (x, y) => ((y > 0.03 && y < 0.09) || (y > 0.5 && y < 0.55) ? '#97a3b0' : '#dfe6ee'), 18);
    kit.ball(0.05, 0, 1.2, 0.29, '#f0c65c', 8);
    kit.beam([0.42, 1.18, 0], [0.98, 1.18, 0], 0.09, '#8a5c34');
    [0.52, 0.86].forEach((x) => kit.beam([x, 1.2, 0], [x, 1.86, 0], 0.02, '#e6d3a4'));
  },
  // 옥 사자상: 받침 위에 앉아 앞발로 공을 누른 사자
  lion(kit) {
    const [jade, pale, deep] = ['#5fae86', '#8fd4ac', '#3f8767'];
    kit.box(1.05, 0.2, 1.05, 0, -0.06, 0, '#8d8f8f');
    kit.box(0.86, 0.3, 0.86, 0, 0.14, 0, '#b5b4af');
    kit.box(0.94, 0.07, 0.94, 0, 0.42, 0, '#cfccc2');
    // 앉은 몸과 뒷다리
    kit.add(new THREE.SphereGeometry(0.29, 12, 9).scale(0.9, 1.25, 1).rotateX(-0.35), jade, 0, 0.8, -0.08);
    [-0.21, 0.21].forEach((x) => {
      kit.add(new THREE.SphereGeometry(0.17, 10, 7).scale(0.75, 1, 1.25), jade, x, 0.62, -0.13);
      kit.box(0.13, 0.08, 0.24, x, 0.49, 0.07, pale);
    });
    // 앞다리. 한 발은 공을 누른다.
    kit.beam([-0.13, 0.9, 0.12], [-0.14, 0.5, 0.29], 0.13, jade);
    kit.box(0.15, 0.09, 0.2, -0.14, 0.49, 0.33, pale);
    kit.beam([0.13, 0.9, 0.12], [0.15, 0.68, 0.3], 0.13, jade);
    kit.ball(0.13, 0.15, 0.61, 0.33, '#f0c65c', 12);
    // 곱슬곱슬한 갈기와 얼굴
    for (let i = 0; i < 15; i += 1) {
      const [a, row] = [(i % 5) * 0.72 - 1.44, Math.floor(i / 5)];
      kit.ball(0.095, Math.sin(a) * 0.25, 1.2 + 0.13 * Math.cos(a * 1.1) - row * 0.03, -0.02 - row * 0.12, row % 2 ? deep : '#4c9a74', 7);
    }
    kit.ball(0.235, 0, 1.17, 0.12, jade, 12);
    kit.box(0.26, 0.15, 0.17, 0, 1.03, 0.27, pale);
    kit.box(0.2, 0.05, 0.03, 0, 1.06, 0.355, '#a8402f');
    kit.box(0.12, 0.07, 0.07, 0, 1.17, 0.33, deep);
    [-0.1, 0.1].forEach((x) => {
      kit.ball(0.045, x, 1.24, 0.3, '#fbf8f0', 8);
      kit.ball(0.024, x, 1.24, 0.34, '#22302a', 6);
      kit.box(0.09, 0.03, 0.05, x, 1.3, 0.3, deep);
      kit.ball(0.07, x * 1.9, 1.35, 0.05, pale, 7);
    });
    [0, 1, 2].forEach((i) => kit.ball(0.09 - i * 0.012, 0, 0.72 + i * 0.13, -0.38 - i * 0.02, i % 2 ? deep : pale, 7)); // 꼬리
  },
});
// 쌓이는 자리는 오른쪽 앞마당. 나무 상자에 담겨 있다(ORE_PILES).
const PIT_PILE = [[0.95, 0, 0.62], [1.42, 0, 0.56], [0.95, 0, 1.04], [1.42, 0, 0.98], [0.95, 0, 1.46], [1.18, 0.2, 0.6], [1.18, 0.2, 1.02], [1.06, 0.4, 0.8]];
Object.assign(HOME_SIZE, {
  pit: { size: 1.95, tall: 2, rank: 1, craft: [-1, 0.75], post: [-0.95, 1.4], stand: [0.35, 2.2], pile: PIT_PILE },
  'pit 1': { tall: 3.3, craft: [-1, 0.75], post: [-0.95, 1.4], stand: [0.35, 2.2], pile: PIT_PILE },
  'pit 2': { tall: 4.3, craft: [-1, 0.75], post: [-0.95, 1.4], stand: [0.35, 2.2], pile: PIT_PILE, smoke: [-1.46, 3.3, -0.72] },
  dynamo: { size: 2.1, tall: 4.7, rank: 1, stand: [0, 2.35], smoke: [-0.45, 4.8, -1.25] },
  bell: { size: 1.1, tall: 2.7, rank: 3 },
  lion: { size: 0.7, tall: 1.5, rank: 4 },
});
Object.assign(GROWN, { pit: ['pit', 'pit 1', 'pit 2'] });
// 캔 것을 담은 나무 상자
const ORE_PILES = Object.fromEntries(Object.entries(ORES).map(([ore, { colors }]) => [ore, (kit) => {
  kit.box(0.44, 0.13, 0.38, 0, 0, 0, '#8a5c34');
  kit.box(0.38, 0.02, 0.32, 0, 0.12, 0, '#5f4129');
  [[-0.11, -0.07, 0.11], [0.1, -0.08, 0.1], [0.02, 0.08, 0.12], [-0.13, 0.09, 0.08], [0.14, 0.07, 0.08]].forEach(([x, z, r], i) => kit.add(new THREE.OctahedronGeometry(r, 0), colors[i % 3], x, 0.17, z, i * 1.3));
}]));
