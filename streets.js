// 도시의 거리: 보도와 가로수, 네거리의 신호등, 택시, 걸어 다니는 사람들
//
// 마을이 '도시'가 되면(town.js의 STAGES) 차도 곁에 저절로 생긴다. 짓는 것이 아니라서 재료가 들지 않고, 저장하지도 않는다. 마을이 작아지면 같이 없어진다.
// 보도의 모양은 paving.js가 차도와 함께 그리고(roads.pave), 여기서는 어디에 어떤 무늬로 깔지만 정한다.
// 가로수와 신호등, 택시, 사람은 나와 가장 가까운 도시 한 곳에만 둔다. 모두 보여주기만 하는 것이라 재료나 돈은 달라지지 않는다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리는 사람 키의 몇 배, 시간은 초
const STREETS = {
  stage: 3, // STAGES의 '도시'부터
  near: 11, // 건물에서 이만큼 안을 지나는 차도만 거리로 친다.
  far: 260, // 이보다 먼 도시에는 가로수나 사람을 두지 않는다.
  lane: 0.45, // 차도의 가장자리에서 사람이 걷는 데까지
  aside: 0.13, // 마주 오는 사람과 부딪치지 않게 저마다 오른쪽으로 비켜 걷는다.
  tree: { gap: 4.2, out: 0.24, lamp: 1.7, most: 130 }, // 가로수 사이의 거리, 차도의 가장자리에서 나무까지, 등불에서 떨어지는 거리, 가장 많을 때
  light: { green: [6, 5], yellow: 1.2, rest: 0.8 }, // 큰길과 옆길의 파란불, 노란불, 모두 빨간불인 시간
  taxi: { speed: 8.6, ease: 4, room: 2.5, wait: [2, 5], many: [0, 0, 0, 2, 4, 6] }, // many: 마을의 단계마다 몇 대인지
  folk: { speed: [0.95, 1.4], many: [0, 0, 0, 8, 14, 20], look: 0.12, stay: [1.6, 3.6], night: 0.4 }, // look: 가게 앞을 지날 때 들여다볼 확률, stay: 들여다보는 시간, night: 밤에도 돌아다니는 몫
};

/* ---------- 보도 ---------- */

const SIDE_CUTS = [0, 0.4, 0.56, 1]; // 보도를 길게 셋으로 나눈 자리. 가운데 줄은 점자블록이나 무늬가 된다.
// 나라마다의 보도블록: [색 둘], dots 노란 점자블록, line 가운데 줄의 색, wave 물결무늬
const SIDEWALKS = {
  대한민국: { tones: ['#b9b2a8', '#c4bdb2'], dots: true },
  일본: { tones: ['#c2beb6', '#b6b2aa'], dots: true },
  중국: { tones: ['#b3a59a', '#a8998e'], dots: true },
  우즈베키스탄: { tones: ['#d2c3a2', '#c6b692'], line: '#8fb0b8' },
  인도: { tones: ['#c9a182', '#bd9374'], line: '#d9c39a' },
  이집트: { tones: ['#d8c69c', '#ccb98c'], line: '#c2a878' },
  프랑스: { tones: ['#aeb0b2', '#a5a7aa'], line: '#bcbdbd' },
  브라질: { tones: ['#ebe6da', '#e2dccf'], wave: '#3f4145' }, // 리우의 물결무늬
  페루: { tones: ['#b4aca0', '#a89f92'], line: '#b8785a' },
  미국: { tones: ['#c3c1ba', '#bab8b1'], line: '#c0beb7' },
  러시아: { tones: ['#a9aaa8', '#b5b5b2'], line: '#b98d7c' },
  영국: { tones: ['#bdb59f', '#b2a992'], line: '#b8af99' }, // 요크 돌
  이탈리아: { tones: ['#7f7d7c', '#8b8988'], line: '#c9c4b8' }, // 검은 현무암 조각
  호주: { tones: ['#8f979c', '#99a1a5'], line: '#949ca0' }, // 푸른 돌
  캄보디아: { tones: ['#c9a08a', '#d1b59a'], line: '#b98a72' },
  아랍에미리트: { tones: ['#d8c3a0', '#cbb28c'], dots: true },
  '': { tones: ['#bdb6aa', '#b2ab9e'], line: '#c6bfb2' },
};
const sideTiles = new Map();
// 보도블록의 색을 고르는 (몇 번째 줄, 몇 번째 칸) → 색
function sidewalkOf(land) {
  const name = SIDEWALKS[land] ? land : '';
  if (!sideTiles.has(name)) {
    const { tones, dots, line, wave } = SIDEWALKS[name];
    const [one, two, mid] = [tones[0], tones[1], dots ? '#e2b84a' : line || wave].map((color) => new THREE.Color(color));
    sideTiles.set(name, (column, i) => {
      if (wave) return Math.abs((((i + column * 1.4) % 4) + 4) % 4 - 2) < 0.9 ? mid : one;
      if (column === 1) return mid;
      return (i + (column ? 1 : 0)) % 2 ? one : two;
    });
  }
  return sideTiles.get(name);
}

/* ---------- 가로수 ---------- */

// 나라마다 길에 정말로 심는 나무
const STREET_TREES = {
  대한민국: 'ginkgo', 일본: 'cherry', 중국: 'plane', 우즈베키스탄: 'plane', 인도: 'flame', 이집트: 'date', 프랑스: 'plane', 브라질: 'ipe', 페루: 'molle', 미국: 'elm', 러시아: 'linden', 영국: 'plane', 이탈리아: 'stonepine', 호주: 'jacaranda', 캄보디아: 'flame', 아랍에미리트: 'date', '': 'elm',
};
// leaf: 잎의 덩어리들 [x, y, z, 크기, 납작한 정도], trunk: 줄기의 색, 갈라지는 높이, 굵기. tints: 철마다의 잎 [몇 월부터(1이 1월), 색(''이면 앙상하다)]
const TREE_LOOKS = {
  // 가을이면 노랗게 물드는 은행나무
  ginkgo: { trunk: ['#8d8272', 0.85, 0.075], leaf: [[0, 1.2, 0, 0.42, 0.9], [0.05, 1.62, 0.03, 0.36, 1], [-0.02, 2.02, 0, 0.25, 1.15]], tints: [[3.6, '#8fbb55'], [5.5, '#6f9f45'], [9.8, '#c9b83a'], [10.5, '#f0bf2c'], [12, '']] },
  // 봄이면 분홍빛 벚나무
  cherry: { trunk: ['#6f5a50', 0.62, 0.09], leaf: [[0, 1.42, 0, 0.5, 0.78], [0.38, 1.28, 0.1, 0.36, 0.8], [-0.36, 1.32, -0.08, 0.37, 0.8], [0.02, 1.3, -0.36, 0.32, 0.8]], tints: [[3.4, '#f7c3d4'], [4.7, '#8fb85a'], [6, '#5f9148'], [9.8, '#d98a3a'], [10.6, '#c9583a'], [11.8, '']] },
  // 줄기가 얼룩덜룩하고 잎이 넓은 플라타너스
  plane: { trunk: ['#bdb79c', 0.95, 0.1], leaf: [[0, 1.62, 0, 0.52, 0.95], [0.3, 1.38, 0.14, 0.36, 0.9], [-0.3, 1.42, -0.1, 0.38, 0.9], [0.02, 2.02, 0.02, 0.32, 1]], tints: [[3.6, '#86ad55'], [6, '#648f47'], [9.8, '#c99b45'], [10.8, '#b5703a'], [11.8, '']] },
  // 동글동글한 피나무
  linden: { trunk: ['#7d7263', 0.75, 0.08], leaf: [[0, 1.3, 0, 0.45, 1.05], [0, 1.78, 0, 0.34, 1.05]], tints: [[4.2, '#8fbb60'], [6.3, '#6f9b52'], [9, '#d9b440'], [10.4, '']] },
  // 부채처럼 위로 벌어지는 느릅나무
  elm: { trunk: ['#7a6552', 0.8, 0.08], leaf: [[0, 1.72, 0, 0.5, 0.8], [0.34, 1.62, 0, 0.36, 0.75], [-0.34, 1.62, 0.06, 0.36, 0.75], [0, 1.6, 0.34, 0.32, 0.75]], tints: [[3.6, '#8bb458'], [6, '#639048'], [9.8, '#dcae3e'], [11.2, '']] },
  // 더운 철에 새빨갛게 타오르는 불꽃나무
  flame: { trunk: ['#9a8a78', 0.78, 0.075], leaf: [[0, 1.45, 0, 0.6, 0.42], [0.36, 1.36, 0.16, 0.38, 0.45], [-0.36, 1.38, -0.12, 0.4, 0.45]], tints: [[1, '#6f9b4a'], [4, '#e2502c'], [7, '#6f9b4a']] },
  // 겨울 끝에 잎보다 꽃이 먼저 피는 브라질의 노란 이페
  ipe: { trunk: ['#8a7560', 0.9, 0.07], leaf: [[0, 1.55, 0, 0.44, 0.85], [0.26, 1.42, 0.1, 0.3, 0.85], [-0.26, 1.44, -0.08, 0.31, 0.85]], tints: [[1, '#5f9148'], [7, '#f4c51f'], [9.4, '#7fb050']] },
  // 봄(남반구의 10월)에 보랏빛으로 뒤덮이는 자카란다
  jacaranda: { trunk: ['#7b6a5c', 0.75, 0.08], leaf: [[0, 1.5, 0, 0.52, 0.72], [0.36, 1.4, 0.12, 0.36, 0.7], [-0.34, 1.42, -0.12, 0.38, 0.7]], tints: [[1, '#6fa052'], [10, '#a08ad8'], [12, '#7fae5a']] },
  // 가지가 늘어지는 후추나무
  molle: { trunk: ['#7a5f48', 0.62, 0.095], leaf: [[0, 1.4, 0, 0.44, 0.9], [0.34, 1.12, 0.06, 0.28, 1.35], [-0.34, 1.14, -0.05, 0.29, 1.35], [0.02, 1.1, 0.34, 0.27, 1.35]], tints: [[1, '#86a867']] },
  // 우산을 편 것 같은 로마의 소나무
  stonepine: { trunk: ['#93674c', 1.62, 0.075], leaf: [[0, 1.86, 0, 0.66, 0.3], [0.34, 1.8, 0.12, 0.4, 0.34], [-0.34, 1.8, -0.1, 0.42, 0.34]], tints: [[1, '#4f7d47']] },
  // 대추야자
  date: { trunk: ['#8f704f', 1.72, 0.075], palm: true, tints: [[1, '#6f9450']] },
};
// 나무를 심은 네모난 흙과 줄기. 잎은 따로 그려서 철마다 색을 바꾼다.
function treeTrunk(kit, { trunk: [bark, high, thick], leaf = [], palm }) {
  kit.box(0.46, 0.06, 0.46, 0, -0.03, 0, '#a9a59a');
  kit.box(0.38, 0.012, 0.38, 0, 0.03, 0, '#6b5340');
  kit.tube(thick * 0.72, thick, high, 0, 0, 0, bark, 7);
  if (palm) {
    for (let i = 0; i < 6; i += 1) kit.tube(thick * 1.02, thick * 0.84, 0.1, 0, 0.18 + i * 0.26, 0, toneOf(bark, i % 2 ? -0.06 : 0.04), 7);
    kit.ball(0.1, 0, high, 0, '#a9803f', 7);
    [-1, 1].forEach((side) => kit.ball(0.07, side * 0.12, high - 0.1, 0.07, '#b5622c', 6)); // 주렁주렁 열린 대추야자
    return;
  }
  // 잎이 진 겨울에도 앙상한 가지가 보인다.
  leaf.forEach(([x, y, z, size, flat]) => {
    kit.beam([0, high * 0.94, 0], [x * 0.9, y, z * 0.9], thick * 0.72, bark);
    [0, 1, 2].forEach((i) => {
      const a = i * 2.1 + x * 5;
      kit.beam([x * 0.6, mix(high, y, 0.6), z * 0.6], [x + Math.cos(a) * size * 0.62, y + size * flat * 0.35, z + Math.sin(a) * size * 0.62], thick * 0.36, bark);
    });
  });
}
function treeLeaf(kit, { trunk: [, high], leaf = [], palm }) {
  const shade = (x, y, z) => ['#ffffff', '#ededed', '#dadada', '#c9c9c9'][Math.floor(scatter(x * 91 + y * 57 + z * 33) * 4)];
  leaf.forEach(([x, y, z, size, flat]) => kit.add(new THREE.IcosahedronGeometry(size, 1).scale(1, flat, 1).rotateY(x * 9), shade, x, y, z));
  if (!palm) return;
  for (let i = 0; i < 9; i += 1) {
    const a = i * 0.698 + (i % 2) * 0.2;
    const [c, s, tip] = [Math.cos(a), Math.sin(a), i % 2 ? 0.02 : 0.2];
    const at = (r, y, wide) => [[c * r - s * wide, y, s * r + c * wide], [c * r + s * wide, y, s * r - c * wide]];
    const line = [at(0.02, high + 0.06, 0.03), at(0.32, high + 0.22 + tip * 0.5, 0.1), at(0.6, high + 0.12 + tip * 0.4, 0.085), at(0.82, high - 0.16 + tip, 0.02)];
    line.slice(1).forEach(([p, q], j) => {
      const [m, n] = line[j];
      const tint = ['#ffffff', '#e4e4e4', '#cfcfcf'][j];
      kit.triangles([...m, ...p, ...n, ...n, ...p, ...q], tint);
      kit.triangles([...n, ...p, ...m, ...q, ...p, ...n], toneOf(tint, -0.1));
    });
  }
}
// 그달의 잎 색. month: 1이 1월
const leafTint = (kind, month) => {
  const { tints } = TREE_LOOKS[kind];
  return (tints.findLast(([from]) => month >= from) || tints.at(-1))[1];
};

/* ---------- 신호등 ---------- */

// bar 가로로 누운 등(한국, 일본, 중국), hang 팔에 매달린 등, post 기둥에 붙은 등. shell: 등의 껍데기 색
const LIGHT_STYLES = {
  대한민국: ['bar', '#2f3238'], 일본: ['bar', '#d9d7cf'], 중국: ['bar', '#2f3238'], 미국: ['hang', '#e0a92c'], 브라질: ['hang', '#2f3238'], 호주: ['hang', '#2f3238'], 페루: ['hang', '#e0a92c'], 아랍에미리트: ['hang', '#2f3238'],
  우즈베키스탄: ['post', '#2f3238'], 인도: ['post', '#2f3238'], 이집트: ['post', '#2f3238'], 프랑스: ['post', '#2f3238'], 러시아: ['post', '#2f3238'], 영국: ['post', '#26282c'], 이탈리아: ['post', '#2f5f46'], 캄보디아: ['post', '#2f3238'], '': ['post', '#2f3238'],
};
// 빨강, 노랑, 파랑 등의 자리. side: 팔이 뻗은 쪽(오른쪽으로 다니는 나라는 -1). 운전하는 이가 보기에 빨간불은 길 가운데 쪽이나 맨 위에 있다.
const BULBS = {
  bar: (side) => [1.16, 0.96, 0.76].map((x) => [side * x, 1.95, 0.075]),
  hang: (side) => [1.98, 1.8, 1.62].map((y) => [side * 0.92, y, 0.095]),
  post: () => [1.62, 1.44, 1.26].map((y) => [0, y, 0.115]),
};
// 앞(+Z)이 다가오는 차 쪽이다.
function lightModel(kit, [style, shell], side) {
  const pole = style === 'post' && shell === '#26282c' ? '#26282c' : '#8b9196';
  kit.tube(0.085, 0.1, 0.12, 0, 0, 0, '#6f7478', 8);
  kit.tube(0.035, 0.045, style === 'post' ? 1.74 : 2.1, 0, 0, 0, pole, 8);
  if (style !== 'post') {
    kit.beam([0, 2.06, 0], [side * 1.2, 2.1, 0], 0.045, pole);
    kit.beam([0, 1.78, 0], [side * 0.3, 2.06, 0], 0.03, pole);
  }
  if (style === 'bar') kit.box(0.64, 0.23, 0.13, side * 0.96, 1.835, 0, shell);
  if (style === 'hang') kit.box(0.22, 0.6, 0.16, side * 0.92, 1.5, 0, shell);
  if (style === 'post') {
    if (shell === '#26282c') kit.box(0.3, 0.68, 0.03, 0, 1.1, 0.02, '#f1ede2'); // 영국의 흰 테
    kit.box(0.22, 0.6, 0.12, 0, 1.14, 0.04, shell);
  }
  // 등마다의 차양
  BULBS[style](side).forEach(([x, y, z]) => kit.add(new THREE.CylinderGeometry(0.078, 0.078, 0.09, 10, 1, true, Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), toneOf(shell, -0.05), x, y, z + 0.035));
  // 건너는 사람이 누르는 단추
  kit.box(0.08, 0.13, 0.07, 0, 0.62, 0.05, '#e0b23a');
}
const BULB_COLORS = [['#ff4a38', '#5a2320'], ['#ffc23c', '#5c4a20'], ['#3fe08a', '#1f4a36']]; // [켜졌을 때, 꺼졌을 때]
// 지금 무슨 불인지. [큰길, 옆길]에 0 빨강, 1 노랑, 2 파랑과 다음 불까지 남은 시간
function lightsAt(time) {
  const { green, yellow, rest } = STREETS.light;
  let left = time % (green[0] + green[1] + 2 * (yellow + rest));
  for (const road of [0, 1]) {
    const now = (color) => (road ? [0, color] : [color, 0]);
    if (left < green[road]) return { show: now(2), left: green[road] - left };
    left -= green[road];
    if (left < yellow) return { show: now(1), left: 0 };
    left -= yellow;
    if (left < rest) return { show: [0, 0], left: 0 };
    left -= rest;
  }
  return { show: [0, 0], left: 0 };
}

/* ---------- 택시. 사람 키가 1, 바퀴가 닿는 높이가 원점, 앞쪽이 +Z ---------- */

// 나라에서 정말로 볼 수 있는 택시. shape: sedan 승용차, cab 지붕이 높은 런던 택시, rickshaw 세 바퀴. body 차체, top 지붕, band 옆줄, check 바둑판무늬, sign 지붕 등의 색
const TAXIS = {
  대한민국: { shape: 'sedan', body: '#d97a34', top: '#d97a34', sign: '#4f7fc4' }, // 꽃담황토색 서울 택시
  일본: { shape: 'cab', body: '#28304f', top: '#28304f', sign: '#f3ead0' }, // 짙은 남색 재팬 택시
  중국: { shape: 'sedan', body: '#e6b93a', top: '#e6b93a', band: '#2f6f9f', sign: '#f3ead0' }, // 노랑과 파랑의 베이징 택시
  우즈베키스탄: { shape: 'sedan', body: '#f1f0ea', top: '#f1f0ea', check: ['#2f3238', '#e6b93a'], sign: '#e6b93a' },
  인도: { shape: 'rickshaw', body: '#2f7f4a', top: '#e8b93a', sign: '#e8b93a' }, // 초록과 노랑의 오토릭샤
  이집트: { shape: 'sedan', body: '#f3f1ea', top: '#f3f1ea', check: ['#2f3238', '#f3f1ea'], sign: '#e8c04a' }, // 바둑판무늬를 두른 카이로의 흰 택시
  프랑스: { shape: 'sedan', body: '#34383f', top: '#34383f', sign: '#7fc48a' }, // 초록 등을 단 파리 택시
  브라질: { shape: 'sedan', body: '#f0c62e', top: '#f0c62e', band: '#2f5fa8', sign: '#f3ead0' }, // 파란 줄을 두른 리우의 노란 택시
  페루: { shape: 'sedan', body: '#f0c62e', top: '#f0c62e', check: ['#2f3238', '#f0c62e'], sign: '#f3ead0' },
  미국: { shape: 'sedan', body: '#f2b52a', top: '#f2b52a', check: ['#2f3238', '#f2b52a'], sign: '#f3ead0' }, // 뉴욕의 노란 택시
  러시아: { shape: 'sedan', body: '#efc22f', top: '#efc22f', check: ['#2f3238', '#f3ead0'], sign: '#e08a2c' }, // 모스크바의 노란 택시
  영국: { shape: 'cab', body: '#26282c', top: '#26282c', sign: '#f0a02e' }, // 까만 런던 택시
  이탈리아: { shape: 'sedan', body: '#f4f2ec', top: '#f4f2ec', sign: '#e0483a' }, // 로마의 흰 택시
  호주: { shape: 'sedan', body: '#f3f1ea', top: '#f3f1ea', band: '#e0902c', sign: '#e8a02e' },
  캄보디아: { shape: 'rickshaw', body: '#3f7fb5', top: '#2f3f5c', sign: '#f0c65c' }, // 프놈펜 골목을 누비는 삼륜차
  아랍에미리트: { shape: 'sedan', body: '#dcc79c', top: '#c23a32', sign: '#c23a32' }, // 모래색 몸에 빨간 지붕을 얹은 두바이 택시
  '': { shape: 'sedan', body: '#f0c62e', top: '#f0c62e', sign: '#f3ead0' },
};
const taxiOf = (land) => (TAXIS[land] ? land : '');
const TAXI_WHEELS = { sedan: fourWheels(0.68, 0.35, 0.19), cab: fourWheels(0.68, 0.35, 0.2), rickshaw: [[0, 0.62, 0.16], [-0.34, -0.42, 0.17], [0.34, -0.42, 0.17]] };
function taxiModel(kit, land) {
  const { shape, body, top, band, check, sign } = TAXIS[land];
  const dark = toneOf(body, -0.1);
  if (shape === 'rickshaw') {
    sideCut(kit, [[-0.72, 0.16], [-0.74, 0.62], [-0.1, 0.62], [-0.06, 0.28], [0.36, 0.24], [0.44, 0.5], [0.66, 0.5], [0.8, 0.36], [0.76, 0.16]], 0.74, 0, body, 0.05);
    kit.box(0.6, 0.12, 0.3, 0, 0.42, -0.42, '#8a5c34'); // 뒷자리
    sideCut(kit, [[-0.76, 0.6], [-0.74, 1.02], [-0.66, 1.1], [0.32, 1.1], [0.42, 1.03], [0.4, 1], [-0.6, 0.98], [-0.62, 0.6]], 0.78, 0, top, 0.03);
    [-1, 1].forEach((side) => kit.beam([side * 0.34, 0.5, 0.6], [side * 0.34, 1.03, 0.36], 0.035, dark));
    kit.box(0.66, 0.34, 0.02, 0, 0.6, 0.5, BUS_GLASS);
    kit.add(alongZ(0.07, 0.07, 0.05, 12), LAMP, 0, 0.42, 0.81);
    [-1, 1].forEach((side) => kit.box(0.08, 0.07, 0.03, side * 0.28, 0.42, -0.77, '#d8443a'));
    // 모는 이
    kit.box(0.22, 0.3, 0.15, 0, 0.5, 0.1, '#c9a878');
    kit.ball(0.11, 0, 0.9, 0.12, '#b97f54', 9);
    kit.box(0.26, 0.09, 0.04, 0, 1.08, 0.3, LAMP);
    return;
  }
  const tall = shape === 'cab';
  sideCut(kit, tall
    ? [[-0.98, 0.17], [-1, 0.54], [0.5, 0.56], [0.92, 0.5], [1, 0.4], [1, 0.17]]
    : [[-1.04, 0.17], [-1.06, 0.44], [-0.66, 0.5], [0.42, 0.51], [0.96, 0.42], [1.03, 0.34], [1.03, 0.17]], 0.78, 0, body, 0.06);
  const [roof, back, front, foot] = tall ? [1.02, -0.86, 0.12, 0.5] : [0.86, -0.42, 0.1, 0.42];
  const [tail, nose] = tall ? [-0.94, 0.44] : [-0.72, 0.44];
  sideCut(kit, [[tail, foot], [back, roof], [front, roof], [nose, foot]], 0.66, 0, BUS_GLASS, 0.03); // 창
  sideCut(kit, [[back - 0.05, roof - 0.03], [back + 0.02, roof + 0.05], [front - 0.04, roof + 0.05], [front + 0.05, roof - 0.03]], 0.68, 0, top, 0.03);
  [-1, 1].forEach((side) => {
    kit.beam([side * 0.335, foot, tail + 0.02], [side * 0.325, roof, back], 0.045, body);
    kit.beam([side * 0.335, foot, nose - 0.02], [side * 0.325, roof, front], 0.04, body);
    kit.box(0.035, roof - foot, 0.05, side * 0.335, foot, (back + front) / 2 + 0.02, body);
    kit.box(0.012, 0.26, 0.012, side * 0.393, 0.2, (back + front) / 2 + 0.02, dark);
    kit.box(0.02, 0.022, 0.08, side * 0.395, 0.4, -0.08, STEEL);
    if (band) kit.box(0.02, 0.11, 1.7, side * 0.386, 0.25, 0, band);
    if (check) for (let i = 0; i < 24; i += 1) kit.box(0.02, 0.05, 0.075, side * 0.386, 0.3 + (i % 2) * 0.05, -0.86 + Math.floor(i / 2) * 0.15 + (i % 2) * 0.075, check[0]);
    kit.add(alongZ(0.065, 0.065, 0.05, 12), LAMP, side * 0.28, tall ? 0.42 : 0.35, tall ? 1.0 : 1.03);
    kit.box(0.13, 0.07, 0.03, side * 0.27, 0.36, tall ? -1.01 : -1.07, '#d8443a');
  });
  TAXI_WHEELS[shape].forEach(([x, z, r]) => kit.add(new THREE.CylinderGeometry(r * 1.2, r * 1.2, 0.03, 14).rotateZ(Math.PI / 2), BUS_DARK, Math.sign(x) * 0.388, r, z));
  if (tall) [-0.09, -0.03, 0.03, 0.09].forEach((x) => kit.box(0.025, 0.2, 0.02, x, 0.24, 1.01, STEEL));
  kit.box(0.7, 0.07, 0.06, 0, 0.18, tall ? 1.02 : 1.05, STEEL);
  kit.box(0.7, 0.07, 0.06, 0, 0.18, tall ? -1.01 : -1.07, STEEL);
  // 지붕 등
  kit.box(0.32, 0.1, 0.12, 0, roof + 0.05, back + (tall ? 0.8 : 0.24), LAMP);
  kit.box(0.34, 0.03, 0.14, 0, roof + 0.05, back + (tall ? 0.8 : 0.24), sign);
  kit.box(0.34, 0.02, 0.14, 0, roof + 0.15, back + (tall ? 0.8 : 0.24), sign);
}
const TAXI_MODELS = { tire: (kit) => HAUL_MODELS.tire(kit), ...Object.fromEntries(Object.keys(TAXIS).map((land) => [`taxi ${land}`, (kit) => taxiModel(kit, land)])) };

/* ---------- 걸어 다니는 사람들 ---------- */

// 살갗의 색. 여러 곳에서 모여 사는 나라는 여럿이다.
const CITY_SKINS = {
  인도: ['#b97f54', '#a86f48', '#c48c5e'], 이집트: ['#c08a5a', '#b07c4e'], 페루: ['#c48c5e', '#d09a6c'], 캄보디아: ['#c08a5a', '#cc9868'], 아랍에미리트: ['#c99a6a', '#b07c4e', '#d9a878'],
  브라질: ['#c48c5e', '#8a5a3c', '#e9b98f'], 미국: ['#e9b98f', '#8a5a3c', '#c48c5e'], 영국: ['#efc3a0', '#8a5a3c', '#e9b98f'], 프랑스: ['#e9b98f', '#a86f48', '#efc3a0'], 호주: ['#e9b98f', '#efc3a0', '#c48c5e'],
};
const bagsBy = (kit, sides, color) => sides.forEach((side) => {
  kit.box(0.15, 0.17, 0.1, side * 0.225, 0.17, 0.1, color);
  kit.box(0.152, 0.03, 0.102, side * 0.225, 0.24, 0.1, '#f7f1e3');
  kit.beam([side * 0.225, 0.33, 0.1], [side * 0.2, 0.41, 0.1], 0.012, '#f7f1e3');
});
const bareHead = () => {};
// 거리에서 만나는 차림들. land의 색을 조금 섞는다.
const CITIZENS = [
  // 서류 가방을 든 회사원
  ({ trim }) => ({ wear: { coat: '#3f4654', skirt: '#2f3542', trim: '#363c49', wide: 0.74 }, cap: bareHead, held: (kit) => { kit.box(0.09, 0.03, 0.02, 0, 0.64, 0.115, '#f3efe4'); kit.beam([0, 0.645, 0.125], [0, 0.47, 0.158], 0.035, trim); kit.box(0.07, 0.17, 0.26, 0.23, 0.2, 0.1, '#7a5236'); kit.box(0.03, 0.05, 0.1, 0.225, 0.37, 0.1, '#5f3d28'); } }),
  // 양손에 쇼핑백을 든 사람
  ({ trim, coat }) => ({ wear: { coat, skirt: toneOf(trim, -0.04), trim: '#f3efe4', wide: 1 }, cap: (kit) => kit.add(new THREE.SphereGeometry(0.185, 10, 7).scale(1, 1.1, 0.62), '#4a3226', 0, 0.78, -0.09), held: (kit) => { bagsBy(kit, [1], '#d2554b'); bagsBy(kit, [-1], '#3f8f8a'); } }),
  // 배낭을 멘 학생
  () => ({ wear: { coat: '#e0a23a', skirt: '#44618c', trim: '#c98a2c', wide: 0.72 }, cap: (kit) => { kit.add(new THREE.SphereGeometry(0.188, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), '#3f6f9f', 0, 0.85, -0.01); kit.box(0.2, 0.025, 0.14, 0, 0.875, 0.2, '#335c86'); }, held: (kit) => { kit.box(0.25, 0.28, 0.13, 0, 0.36, -0.2, '#4f8a6a'); kit.box(0.17, 0.12, 0.04, 0, 0.39, -0.28, '#3f7256'); } }),
  // 커피를 든 사람
  () => ({ wear: { coat: '#c9a878', skirt: '#4a4642', trim: '#8a5c34', wide: 0.82 }, arms: 'front', cap: (kit) => kit.ball(0.08, 0, 0.99, -0.1, '#3a2b24', 7), held: (kit) => { kit.tube(0.042, 0.034, 0.11, 0.07, 0.56, 0.29, '#f7f1e3', 9); kit.tube(0.045, 0.045, 0.018, 0.07, 0.67, 0.29, '#6b4430', 9); } }),
  // 그 나라의 옛 옷을 곱게 입은 사람
  null,
];

/* ---------- 거리 차리기 ---------- */

// 돌려주는 것: { cars 택시들, update, look 확인할 때 들여다보는 것 }
function buildStreets({ scene, mergeGeometries, paint, heightAt, landAt, homes, roads, town, tunnels, nature, landOf }) {
  const SPAN = RADIUS / BODY;
  const keys = (a, b) => a.distanceTo(b) * SPAN;
  const wideOf = (road) => WAYS[road.kind].wide / BODY;
  const isTar = (road) => WAYS[road.kind]?.lanes;
  const [spot, side, way, up, aim, edge] = Array.from({ length: 6 }, () => new THREE.Vector3());
  const [pose, bulb] = [new THREE.Matrix4(), new THREE.Matrix4()];
  const tint = new THREE.Color();
  const cities = () => town.hamlets().filter(({ stage }) => stage >= STREETS.stage);
  const nearBy = (items, at) => items.some((item) => keys(item.up, at) < STREETS.near + HOME_SIZE[item.kind].size);

  /* 모형은 처음 쓸 때 만든다. */
  const meshes = {};
  function meshOf(name, many, make, look = paint) {
    if (!meshes[name]) {
      const mesh = new THREE.InstancedMesh(make(), look, many);
      Object.assign(mesh, { count: 0, castShadow: true, receiveShadow: true, frustumCulled: false, visible: false });
      scene.add(mesh);
      meshes[name] = mesh;
    }
    return meshes[name];
  }
  const modelBy = (draw) => () => {
    const kit = landmarkKit(THREE);
    draw(kit);
    return mergeGeometries(kit.parts);
  };
  const glow = new THREE.MeshBasicMaterial();
  // up에 서서 fore를 바라보게 놓는다.
  function stand(at, fore, { size = 1, lift = 0, lean = 0 } = {}) {
    way.copy(fore).addScaledVector(at, -fore.dot(at)).normalize();
    side.crossVectors(at, way);
    pose.makeBasis(side, at, way);
    if (lean) pose.multiply(bulb.makeRotationX(lean));
    return pose.scale(edge.setScalar(BODY * size)).setPosition(edge.copy(at).multiplyScalar((heightAt(at) || RADIUS) + lift * BODY));
  }

  /* ---------- 어디에 무엇을 둘지. 길이나 건물이 달라지면 여러 장면에 나눠 다시 살핀다. ---------- */

  let place = null; // 지금 차려둔 거리 { land, stage, items, trees, lights, strips, stops }
  let known = '';
  let survey = null;
  let paved = '';
  // 차도 곁의 자리. s: 간 거리, hand: 어느 쪽(1이나 -1), out: 차도의 가장자리에서 떨어진 거리
  function besideOf(road, s, hand, out, to) {
    road.track.at(to, s);
    way.copy(road.track.at(spot, s + 0.35)).sub(road.track.at(spot, s - 0.35)).normalize();
    side.crossVectors(to, way).normalize();
    return to.addScaledVector(side, (hand * (wideOf(road) + out)) / SPAN).normalize();
  }
  // 건물에 막힌 자리인지. 벽이 아니라 땅의 크기로 본다.
  function shutAt(at, more) {
    let shut = !heightAt(at);
    nature.around(at, 0.012, (node, distance) => { if (!TREE_KINDS.includes(node.kind) && node.kind !== 'mountain') shut ||= distance < node.size * 0.9 + more * BODY; });
    return shut;
  }
  function* lookOver(city, land) {
    const items = city.items;
    const list = roads.list.filter((road) => isTar(road) && road.track?.list.length > 1 && road.to - road.from > 1 && road.paved && road.points.some((point) => nearBy(items, point)));
    const found = { land, stage: city.stage, items, trees: [], lights: [], strips: [], stops: [] };
    const lamps = roads.lamps();
    const stores = items.filter((item) => RECIPES[item.kind].group === 'city');
    // 네거리마다 신호등
    list.forEach((road) => (road.meets || []).filter(({ how }) => how === 'cross').forEach(({ other, s, half }) => {
      const at = road.track.at(new THREE.Vector3(), s);
      if (!nearBy(items, at)) return;
      const twin = found.lights.find((light) => keys(light.up, at) < wideOf(road) + wideOf(other) + 1);
      if (twin && twin.wide >= wideOf(road)) return;
      const axis = road.track.at(new THREE.Vector3(), s + 0.5).sub(road.track.at(spot, s - 0.5)).normalize();
      const light = { up: at, axis, wide: wideOf(road), half: [wideOf(road), wideOf(other)], stops: [half + 1.49, wideOf(road) * (half / wideOf(other)) + 1.49], red: [false, false], late: scatter(road.no * 3.7 + s) * 9 };
      if (twin) found.lights.splice(found.lights.indexOf(twin), 1);
      found.lights.push(light);
    }));
    yield;
    for (const road of list) {
      const others = [...road.mates].filter((other) => isTar(other) && other !== road);
      for (const hand of [1, -1]) {
        let strip = null;
        const close = () => {
          if (strip?.points.length > 3) found.strips.push(strip);
          strip = null;
        };
        let last = -9;
        const many = Math.max(Math.round((road.to - road.from) / 0.5), 1);
        for (let i = 0; i <= many; i += 1) {
          const s = mix(road.from, road.to, i / many);
          const at = besideOf(road, s, hand, STREETS.lane, new THREE.Vector3());
          const cut = others.some((other) => roads.farFrom(other, at) < wideOf(other) + 0.32);
          if (cut || shutAt(at, 0.12)) {
            close();
            continue;
          }
          strip ||= { road, points: [], shops: new Map(), ends: [[], []] };
          const shop = stores.find((item) => keys(item.up, at) < HOME_SIZE[item.kind].size + 1.1);
          if (shop) strip.shops.set(strip.points.length, shop);
          strip.points.push(at);
          // 가로수: 등불 사이에, 가게의 문을 가리지 않게
          const { gap, out, lamp, most } = STREETS.tree;
          if (s - last < gap || found.trees.length >= most || s - road.from < 1.4 || road.to - s < 1.4) continue;
          const root = besideOf(road, s, hand, out, new THREE.Vector3());
          const blocked = others.some((other) => roads.farFrom(other, root) < wideOf(other) + 2.2) || lamps.some((other) => keys(other, root) < lamp + wideOf(road)) || found.trees.some((other) => keys(other, root) < 1.6)
            || stores.some((item) => {
              aim.subVectors(root, item.up);
              const ahead = aim.dot(item.way) * SPAN;
              return ahead > 0 && ahead < HOME_SIZE[item.kind].size + 2.4 && Math.sqrt(Math.max(aim.lengthSq() * SPAN * SPAN - ahead * ahead, 0)) < 0.85;
            }) || !roads.open(root) || shutAt(root, 0.3);
          if (blocked) continue;
          found.trees.push(root);
          last = s;
        }
        close();
        yield;
      }
    }
    // 보도끼리 잇기. 사이에 차도가 없으면 모퉁이를 돌고, 차도 하나를 건너면 건널목이다.
    const ends = found.strips.flatMap((strip) => [0, 1].map((end) => ({ strip, end, at: strip.points[end ? strip.points.length - 1 : 0] })));
    ends.forEach((a) => ends.forEach((b) => {
      if (a === b || (a.strip === b.strip && a.strip.points.length < 8)) return;
      const far = keys(a.at, b.at);
      if (far > WAYS.boulevard.wide / BODY * 2 + 2.4) return;
      const middle = new THREE.Vector3().addVectors(a.at, b.at).normalize();
      const over = list.filter((road) => road.track.list.some((point) => keys(point, middle) < wideOf(road) - 0.1));
      if (over.some((one, i) => over.slice(i + 1).some((two) => !two.joints?.some((joint) => joint?.road === one)))) return; // 네거리를 비스듬히 가로지르지 않는다.
      if (over.length ? far > Math.max(...over.map(wideOf)) * 2 + 1.9 : far > 2) return;
      a.strip.ends[a.end].push({ strip: b.strip, end: b.end, at: b.at, middle: over.length ? middle : null });
    }));
    yield;
    // 택시가 들르는 곳. 건물 앞의 차도 여덟 군데까지
    const reach = (item) => (HOME_SIZE[item.kind].size + 4) * BODY + WAYS.boulevard.wide - WAYS.street.wide;
    const near = [];
    items.forEach((item) => {
      const met = roads.near(item.up, reach(item), ({ kind }) => WAYS[kind].lanes);
      if (met && !near.some(({ point }) => keys(point, met.point) < 3)) near.push({ no: item.no, up: item.up, reach: reach(item), point: met.point }); // 앞차와 나란히 겹쳐 서지 않게 떨어진 곳만
    });
    const step = Math.max(near.length / 8, 1);
    for (let i = 0; i < near.length && found.stops.length < 8; i += step) found.stops.push(near[Math.floor(i)]);
    return found;
  }

  /* ---------- 가로수와 신호등 ---------- */

  let dressed = null; // 지금 입힌 잎의 색. 앙상하면 ''
  function plant() {
    const kind = STREET_TREES[place.land] || STREET_TREES[''];
    const { most } = STREETS.tree;
    const [trunk, leaf] = [meshOf(`trunk ${kind}`, most, modelBy((kit) => treeTrunk(kit, TREE_LOOKS[kind]))), meshOf(`leaf ${kind}`, most, modelBy((kit) => treeLeaf(kit, TREE_LOOKS[kind])))];
    place.trees.forEach((at, i) => {
      const angle = scatter(i * 7.7) * 6.28;
      stand(at, aim.set(Math.sin(angle), 0.3, Math.cos(angle)), { size: 0.9 + scatter(i * 3.3) * 0.22 });
      trunk.setMatrixAt(i, pose);
      leaf.setMatrixAt(i, pose);
      leaf.setColorAt(i, tint.set('#ffffff'));
    });
    [trunk, leaf].forEach((mesh) => {
      mesh.count = place.trees.length;
      mesh.instanceMatrix.needsUpdate = true;
    });
    place.leaf = leaf;
    place.kind = kind;
    dressed = null;
  }
  function dressTrees(months) {
    const month = ((LIFE.startMonth + months) % 12) + 1;
    const color = leafTint(place.kind, month);
    if (dressed === color || !place.trees.length) return;
    dressed = color;
    place.bald = !color;
    if (color) place.trees.forEach((_, i) => place.leaf.setColorAt(i, tint.set(color).offsetHSL(0, 0, (scatter(i * 5.1) - 0.5) * 0.06)));
    if (place.leaf.instanceColor) place.leaf.instanceColor.needsUpdate = true;
  }
  const styleOf = (land) => (LIGHT_STYLES[land] ? land : '');
  function hangLights() {
    const land = styleOf(place.land);
    const hand = LEFTIES.includes(place.land) ? -1 : 1; // 오른쪽으로 다니면 1
    const [style] = LIGHT_STYLES[land];
    const posts = meshOf(`light ${land}`, 96, modelBy((kit) => lightModel(kit, LIGHT_STYLES[land], -hand)));
    const bulbs = meshOf(`bulb ${style}`, 288, () => new THREE.CircleGeometry(0.066, 14), glow);
    bulbs.castShadow = false;
    let n = 0;
    place.lights.forEach((light) => {
      light.slots = [];
      [0, 1].forEach((road) => [1, -1].forEach((sign) => {
        const out = new THREE.Vector3().copy(light.axis); // 한가운데에서 다가오는 차 쪽
        if (road) out.crossVectors(light.up, light.axis);
        out.multiplyScalar(sign).normalize();
        const line = light.up.clone().addScaledVector(out, (light.stops[road] + 0.4) / SPAN).normalize();
        if (n >= 96 || !roads.near(line, BODY * 1.2, ({ kind }) => WAYS[kind].lanes)) return;
        const at = line.addScaledVector(side.crossVectors(light.up, out), (hand * (light.half[road] + 0.26)) / SPAN).normalize();
        stand(at, out);
        posts.setMatrixAt(n, pose);
        BULBS[style](-hand).forEach(([x, y, z], i) => {
          bulb.makeTranslation(x, y, z + 0.004).premultiply(pose);
          bulbs.setMatrixAt(n * 3 + i, bulb);
          bulbs.setColorAt(n * 3 + i, tint.set(BULB_COLORS[i][1]));
        });
        light.slots.push([n, road]);
        n += 1;
      }));
      light.shown = '';
    });
    posts.count = n;
    bulbs.count = n * 3;
    [posts, bulbs].forEach((mesh) => { mesh.instanceMatrix.needsUpdate = true; });
    place.posts = posts;
    place.bulbs = bulbs;
  }
  function blink(clock) {
    let changed = false;
    place.lights.forEach((light) => {
      const { show, left } = lightsAt(clock + light.late);
      light.red[0] = show[0] !== 2;
      light.red[1] = show[1] !== 2;
      light.left = left;
      if (light.shown === show.join()) return;
      light.shown = show.join();
      light.slots.forEach(([n, road]) => BULB_COLORS.forEach(([on, off], i) => place.bulbs.setColorAt(n * 3 + i, tint.set(show[road] === i ? on : off))));
      changed = true;
    });
    if (changed) place.bulbs.instanceColor.needsUpdate = true;
  }

  /* ---------- 택시 ---------- */

  const floorOf = (at) => (tunnels.inside(at) ? landAt(at) : heightAt(at)) || RADIUS;
  const cars = buildCars({ scene, mergeGeometries, paint, floorOf }, TAXI_MODELS, { tire: 40, ...Object.fromEntries(Object.keys(TAXIS).map((land) => [`taxi ${land}`, 8])) });
  const [front, back] = [new THREE.Vector3(), new THREE.Vector3()];
  let taxis = []; // { no, at 서 있는 곳, to, track, s, pace, wait, row, lane, spun, up, way }
  let legs = new Map(); // 들르는 곳에서 곳까지의 길. 길이 그대로면 다시 찾지 않는다.
  let sought = false; // 이번 장면에 길을 찾았는지
  // 아직 찾지 않았으면 undefined, 길이 없으면 null
  function legOf(a, b) {
    const key = `${a.no} ${b.no}`;
    if (!legs.has(key)) {
      if (sought) return undefined;
      sought = true;
      const path = roads.route(a.up, b.up, { net: 'street', reach: Math.max(a.reach, b.reach), free: true });
      legs.set(key, path.length > 3 ? path : null);
    }
    return legs.get(key);
  }
  function park(taxi, stop) {
    const met = roads.near(stop.up, stop.reach, ({ kind }) => WAYS[kind].lanes);
    if (!met) return;
    const { points } = met.road;
    Object.assign(taxi, { at: stop, track: null, pace: 0, line: null, lane: laneFor(WAYS[met.road.kind].lanes, 9), up: met.point.clone(), way: new THREE.Vector3().subVectors(points[Math.min(met.i + 1, points.length - 1)], points[Math.max(met.i - 1, 0)]) });
    taxi.way.addScaledVector(taxi.up, -taxi.way.dot(taxi.up)).normalize();
    taxi.up.addScaledVector(front.crossVectors(taxi.up, taxi.way), ((LEFTIES.includes(place.land) ? 1 : -1) * taxi.lane * BODY) / RADIUS).normalize();
  }
  const waitOf = () => mix(...STREETS.taxi.wait, Math.random());
  function drive(taxi, { me, seconds, all }) {
    if (!taxi.track) {
      taxi.wait -= seconds;
      if (taxi.wait > 0) return;
      const { stops } = place;
      // 되도록 온 쪽으로 돌아서지 않아도 되는 곳으로 떠난다.
      taxi.next = (taxi.next + 1 + Math.floor(Math.random() * 3)) % stops.length;
      const to = stops[taxi.next];
      const taken = taxis.some((other) => other !== taxi && (other.track ? other.to : other.at) === to);
      const path = to === taxi.at || taken ? null : legOf(taxi.at, to);
      if (!path) {
        taxi.wait = path === null ? 0.05 : 0; // 아직 찾지 않은 길은 다음 장면에
        return;
      }
      const track = trackOf(path, roads.lanesAt);
      const turns = track.at(front, 1.4).sub(track.at(back, 0)).dot(taxi.way) < 0;
      taxi.tries = turns ? taxi.tries + 1 : 0;
      if (turns && (taxi.tries < 7 || cars.crowded(taxi, all))) {
        taxi.wait = taxi.tries < 7 ? 0 : 0.5;
        return;
      }
      Object.assign(taxi, { to, track, s: 0, pace: 0, line: null, tries: 0, lane: turns ? -taxi.lane : taxi.lane });
    }
    if (cars.roll(taxi, STREETS.taxi, { me, seconds, all }) > 0.02) return;
    Object.assign(taxi, { at: taxi.to, track: null, wait: waitOf(), pace: 0 });
  }
  function showTaxi(taxi, seconds, k) {
    const land = taxiOf(place.land);
    const wheels = TAXI_WHEELS[TAXIS[land].shape];
    if (taxi.track) cars.steer(taxi, { land: place.land, half: 0.68, k, seconds });
    if (tunnels.hides(taxi.up, k)) return;
    const [a, b] = [[back, -0.68], [front, 0.68]].map(([to, far]) => to.copy(taxi.up).addScaledVector(taxi.way, (far * k * BODY) / RADIUS).normalize().clone());
    cars.seat(a, b, WAYS.street.high + 0.03, k);
    cars.put(`taxi ${land}`);
    wheels.forEach(([x, z, r]) => cars.put('tire', '#ffffff', [x, r, z], (taxi.spun * 0.24) / r, r, r * 0.8));
  }
  function runTaxis({ me, away, seconds, still, others, k }) {
    sought = false;
    const many = place.stops.length > 1 ? STREETS.taxi.many[place.stage] : 0;
    while (taxis.length > many) taxis.pop();
    while (taxis.length < many) taxis.push({ no: taxis.length, at: null, track: null, s: 0, pace: 0, wait: 0.3 + taxis.length * 0.7, row: taxis.length % 3, next: taxis.length * 3, tries: 0, lane: HAUL.lane, spun: 0, up: null, way: null });
    cars.clear();
    const all = [...taxis, ...others].filter(({ up: at }) => at);
    taxis.forEach((taxi) => {
      if (!place.stops.includes(taxi.at) || (taxi.track && !place.stops.includes(taxi.to))) park(taxi, place.stops[taxi.next % place.stops.length]);
      if (!taxi.up) return;
      if (!still) drive(taxi, { me, seconds, all });
      if (away < HOME_LOOK.grow * 4) showTaxi(taxi, seconds, k);
    });
    cars.show();
  }

  /* ---------- 걸어 다니는 사람들 ---------- */

  const LOOKS = CITIZENS.length;
  const EACH = Math.ceil(Math.max(...STREETS.folk.many) / LOOKS) * 2;
  function crowdOf(land, n) {
    const home = { coat: '#c9583a', trim: '#3f6f9f', ...FOLK[land] };
    const skins = CITY_SKINS[land] || [FOLK[land]?.skin || '#e9b98f'];
    const look = CITIZENS[n]?.(home);
    if (!look && !FOLK[land]) return crowdOf('', 1); // 옛 옷을 따로 만들지 않은 나라
    return meshOf(`folk ${land} ${n}`, EACH, () => mergeGeometries(look
      ? folkParts('대한민국', { ...look, wear: { ...look.wear, skin: skins[n % skins.length] } })
      : folkParts(land, {})));
  }
  let folks = []; // { no, strip 걷는 보도, i 다음에 밟을 자리, dir 가는 쪽, up, way, size, cross 건너는 중이면 { at, middle }, wait, face, pace, step }
  const endOf = (folk) => (folk.dir > 0 ? 1 : 0);
  // 보도의 아무 데나 세운다.
  function settle(folk) {
    const total = place.strips.reduce((sum, { points }) => sum + points.length, 0);
    let at = Math.floor(Math.random() * total);
    const strip = place.strips.find(({ points }) => {
      at -= points.length;
      return at < 0;
    });
    const i = Math.min(Math.max(at + strip.points.length, 1), strip.points.length - 2);
    Object.assign(folk, { strip, i, dir: Math.random() < 0.5 ? 1 : -1, up: strip.points[i].clone(), cross: null, wait: 0, face: null, size: 0 });
    folk.way = new THREE.Vector3().subVectors(strip.points[i + folk.dir], strip.points[i]).normalize();
  }
  // 거리가 달라졌으면 서 있던 데에서 가장 가까운 보도로 옮긴다.
  function reseat(folk) {
    let [best, least] = [null, 1.2];
    place.strips.forEach((strip) => strip.points.forEach((point, i) => {
      const far = keys(point, folk.up);
      if (far < least) [best, least] = [{ strip, i }, far];
    }));
    if (best) Object.assign(folk, { ...best, cross: null, wait: 0, face: null });
    else settle(folk);
  }
  // 지금 건너도 되는지. 신호등이 있으면 넉넉히 남은 빨간불에만, 없으면 오는 차가 없을 때 건넌다.
  function clear(folk, { at, middle }, traffic) {
    const long = keys(folk.up, at);
    const light = place.lights.find((each) => keys(each.up, middle) < each.stops[0] + each.stops[1]);
    if (light) {
      aim.subVectors(at, folk.up).normalize();
      const road = Math.abs(aim.dot(light.axis)) > 0.7 ? 1 : 0; // 내가 가로지르는 길
      if (!light.red[road] || light.red[1 - road] || light.left < long / folk.pace - 1.5) return false;
    }
    return traffic.every((car) => {
      aim.subVectors(middle, car.up);
      const [far, on] = [aim.length() * SPAN, aim.dot(car.way) * SPAN];
      if (far < 1.5) return false;
      return !(car.pace > 0.6 && on > 0 && on < 7 && far * far - on * on < 4) || Boolean(light);
    });
  }
  function choose(folk) {
    const links = folk.strip.ends[endOf(folk)];
    const next = links[Math.floor(Math.random() * links.length)];
    if (!next || Math.random() < 0.06) {
      folk.dir = -folk.dir;
      folk.i += folk.dir * 2;
      return;
    }
    folk.cross = { ...next, ready: !next.middle };
    folk.wait = next.middle ? 0.4 + Math.random() * 0.5 : 0;
  }
  function stroll(folk, { me, seconds, traffic, night }) {
    // 밤에는 몇 사람만 남고 집으로 들어간다.
    const home = night && scatter(folk.no * 5.9) > STREETS.folk.night;
    folk.size += ((home ? 0 : 1) - folk.size) * follow(home ? 2 : 4, seconds);
    if (home && folk.size < 0.02) return 0;
    if (me && keys(me.up, folk.up) < 0.62 && aim.subVectors(me.up, folk.up).dot(folk.way) > 0) {
      // 앞에 서 있는 나와 부딪치면 잠깐 바라보다 돌아선다.
      folk.met = (folk.met || 0) + seconds;
      if (folk.met < 1.6 || folk.cross?.ready) {
        folk.way.lerp(aim.subVectors(me.up, folk.up).normalize(), follow(6, seconds)).normalize();
        return 0;
      }
      if (!folk.cross) folk.dir = -folk.dir;
      folk.i = Math.min(Math.max(folk.i + folk.dir, 0), folk.strip.points.length - 1);
    }
    folk.met = 0;
    if (folk.wait > 0) {
      folk.wait -= seconds;
      if (folk.face) folk.way.lerp(aim.subVectors(folk.face, folk.up).normalize(), follow(5, seconds)).normalize();
      return 0;
    }
    folk.face = null;
    if (folk.cross && !folk.cross.ready) {
      folk.way.lerp(aim.subVectors(folk.cross.at, folk.up).normalize(), follow(5, seconds)).normalize();
      if (!clear(folk, folk.cross, traffic)) return 0;
      folk.cross.ready = true;
    }
    const goal = folk.cross ? folk.cross.at : folk.strip.points[folk.i];
    if (!goal) {
      choose(folk);
      return 0;
    }
    const left = keys(goal, folk.up);
    const pace = folk.pace * (folk.cross?.middle ? 1.35 : 1);
    if (left < 0.12 || left < pace * seconds) {
      if (folk.cross) {
        const { strip, end } = folk.cross;
        Object.assign(folk, { strip, dir: end ? -1 : 1, i: end ? strip.points.length - 2 : 1, cross: null });
      } else {
        const shop = folk.strip.shops.get(folk.i);
        if (shop && folk.seen !== shop && Math.random() < STREETS.folk.look) Object.assign(folk, { wait: mix(...STREETS.folk.stay, Math.random()), face: shop.up, seen: shop });
        folk.i += folk.dir;
      }
      return pace;
    }
    aim.subVectors(goal, folk.up).normalize();
    folk.way.lerp(aim, follow(7, seconds)).addScaledVector(folk.up, -folk.way.dot(folk.up)).normalize();
    folk.up.addScaledVector(aim, (pace * seconds) / SPAN).normalize();
    folk.step += seconds * pace * 6.4;
    return pace;
  }
  function walkFolks({ me, seconds, still, others, night }) {
    const many = place.strips.length ? STREETS.folk.many[place.stage] : 0;
    while (folks.length > many) folks.pop();
    while (folks.length < many) {
      const no = folks.length;
      folks.push({ no, pace: mix(...STREETS.folk.speed, scatter(no * 2.7)), step: no });
      settle(folks[no]);
    }
    const crowd = Array.from({ length: LOOKS }, (_, n) => crowdOf(place.land, n));
    const counts = new Map(crowd.map((mesh) => [mesh, 0]));
    const traffic = [...taxis, ...others].filter(({ up: at }) => at);
    STREET.folk.length = 0;
    folks.forEach((folk) => {
      if (!place.strips.includes(folk.strip)) reseat(folk);
      const pace = still ? 0 : stroll(folk, { me, seconds, traffic, night });
      if (folk.cross?.ready && folk.cross.middle) STREET.folk.push(folk);
      if (folk.size < 0.02) return;
      const mesh = crowd[folk.no % LOOKS];
      const n = counts.get(mesh);
      if (n >= mesh.instanceMatrix.count) return;
      up.copy(folk.up).addScaledVector(side.crossVectors(folk.up, folk.way), -STREETS.aside / SPAN).normalize(); // 저마다 오른쪽으로
      const road = folk.cross?.ready && folk.cross.middle && !folk.wait ? WAYS.street.high : WAYS.street.high - 0.04;
      mesh.setMatrixAt(n, stand(up, folk.way, { size: folk.size, lift: road + (pace ? Math.abs(Math.sin(folk.step)) * 0.06 : 0), lean: pace ? 0.05 : 0 }));
      counts.set(mesh, n + 1);
    });
    counts.forEach((n, mesh) => {
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
      place.crowd.add(mesh);
    });
  }

  const hideAll = () => {
    Object.values(meshes).forEach((mesh) => { mesh.visible = false; });
    cars.hide();
    STREET.lights.length = 0;
    STREET.folk.length = 0;
  };
  let checked = -9;
  // 거리를 차릴 데가 달라졌는지 1초에 네 번 본다.
  function check(at, clock) {
    if (Math.abs(clock - checked) < 0.25) return;
    checked = clock;
    const list = cities();
    const now = `${roads.news()} ${homes.news()} ${list.map(({ items, stage }) => `${items[0].no}.${stage}`)}`;
    if (paved !== now) {
      paved = now;
      // 토막의 셋에 하나만 도시에 걸쳐도 그 길은 끝까지 깐다. 길 가운데에서 보도가 끊기지 않게
      roads.pave(({ points }) => points.filter((point) => list.some(({ items }) => nearBy(items, point))).length > points.length / 3);
    }
    const near = list.map((city) => ({ city, far: Math.min(...city.items.map((item) => keys(item.up, at))) })).filter(({ far }) => far < STREETS.far).sort((a, b) => a.far - b.far)[0]?.city;
    if (!near) {
      if (place) hideAll();
      [place, known, survey, taxis, folks] = [null, '', null, [], []];
      return;
    }
    const key = `${now} ${near.items[0].no}`;
    if (key === known || !roads.ready()) return; // 보도까지 다 그린 다음에 살핀다.
    known = key;
    survey = lookOver(near, landOf(near.items[0].up) || '');
  }
  function settleIn(found) {
    const old = place;
    place = { ...found, crowd: new Set() };
    Object.values(meshes).forEach((mesh) => { mesh.visible = false; });
    plant();
    hangLights();
    legs = new Map();
    if (old?.land !== place.land) [taxis, folks] = [[], []];
    STREET.lights.splice(0, STREET.lights.length, ...place.lights);
  }

  return {
    cars: () => taxis,
    look: () => ({ place, taxis, folks, legs }),
    // at: 카메라가 보는 자리, me: 놀이 중이면 나, on: 보여줄지, others: 같은 차도를 달리는 짐차와 버스, night: 밤인지
    update({ at, me, on, away, months, clock, seconds, still, night, others }) {
      if (!on) {
        if (place) hideAll();
        [place, known, survey] = [null, '', null];
        return;
      }
      check(at, clock);
      if (survey) {
        const { done, value } = survey.next();
        if (done) {
          survey = null;
          settleIn(value);
        }
      }
      if (!place) return;
      const [near, close] = [away < HOME_LOOK.grow * 3, away < HOME_LOOK.grow * 1.5];
      const k = 1 + (Math.max(1, (away / HOME_LOOK.grow) ** HOME_LOOK.power) - 1) * HAUL.far;
      dressTrees(months);
      if (!still) blink(clock);
      runTaxis({ me, away, seconds, still, others, k });
      const show = (mesh, fits) => { if (mesh) mesh.visible = fits && mesh.count > 0; };
      show(meshes[`trunk ${place.kind}`], near);
      show(place.leaf, near && !place.bald);
      show(place.posts, near);
      show(place.bulbs, near);
      if (close) walkFolks({ me, seconds, still, others, night });
      place.crowd.forEach((mesh) => show(mesh, close));
      if (!close) STREET.folk.length = 0;
    },
  };
}
