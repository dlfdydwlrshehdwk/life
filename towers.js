// 빌딩의 모형: 5층 사무실 건물 → 유리로 덮은 고층 빌딩 → 그 나라에 실제로 있는 마천루.
//
// 유리벽은 창을 하나씩 붙이지 않고 면을 층과 칸으로 나눠 칠한다. 불이 켜진 칸은 LAMP라서 밤이면 저절로 빛난다.
// 모형은 사람 키가 1, 바닥이 원점, 앞(문)이 +Z다. 둘레는 가운데에서 2.3을 넘지 않는다.

const TOWER_NAMES = {
  대한민국: '63빌딩', 일본: '코쿤 타워', 중국: '상하이 타워', 우즈베키스탄: '네스트 원', 인도: '월드 원', 이집트: '아이코닉 타워', 프랑스: '그랑다르슈', 페루: '리마 나시온 타워',
  미국: '크라이슬러 빌딩', 러시아: '라흐타 센터', 영국: '거킨', 이탈리아: '보스코 베르티칼레', 호주: '유레카 타워', 캄보디아: '바타낙 타워', 아랍에미리트: '카얀 타워',
};

/* ---------- 같이 쓰는 조각 ---------- */

// 유리벽의 색. row: 아래에서 몇 번째 층, col: 몇 번째 칸. lit: 불이 켜진 창의 몫
const litBy = (row, col, seed, lit) => scatter(row * 7.3 + col * 3.1 + seed) < lit;
// 유리로 덮은 네모난 덩어리. floors: 층, cols와 ends: 앞뒤와 옆의 칸, glass: 유리의 색들, band: 층 사이의 띠
function glassBlock(kit, { w, d, h, x = 0, y = 0.05, z = 0, floors, cols = 6, ends = cols, glass, band, lit = 0.35, seed = 0, top = band }) {
  const rows = floors * 2;
  kit.add(new THREE.BoxGeometry(w, h, d, cols, rows, ends).translate(0, h / 2, 0), (px, py, pz) => {
    if (py > h - 0.001 || py < 0.001) return top;
    const row = Math.floor((py / h) * rows);
    if (row % 2 === 0) return band;
    const side = Math.abs(Math.abs(pz) - d / 2) < 0.001;
    const col = side ? Math.floor((px / w + 0.5) * cols) + (pz > 0 ? 0 : 20) : Math.floor((pz / d + 0.5) * ends) + (px > 0 ? 40 : 60);
    return litBy(row, col, seed, lit) ? LAMP : glass[(row + col) % glass.length];
  }, x, y, z);
}
// 고리를 층층이 이어 만든 몸통. rings: 아래에서 위로 [[x, y, z], …] 고리들(위에서 보아 시계 반대쪽), paint(층, 칸): 색
function loft(kit, rings, paint, { cap = '' } = {}) {
  const faces = new Map();
  const put = (color, ...spots) => { if (!faces.has(color)) faces.set(color, []); spots.forEach((spot) => faces.get(color).push(...spot)); };
  for (let i = 1; i < rings.length; i += 1) rings[i].forEach((b, j) => {
    const [a, c, d] = [rings[i - 1][j], rings[i][(j + 1) % rings[i].length], rings[i - 1][(j + 1) % rings[i].length]];
    put(paint(i - 1, j), a, b, d, d, b, c);
  });
  if (cap) {
    const last = rings.at(-1);
    const middle = [0, 1, 2].map((axis) => last.reduce((sum, spot) => sum + spot[axis], 0) / last.length);
    last.forEach((spot, j) => put(cap, middle, last[(j + 1) % last.length], spot));
  }
  faces.forEach((spots, color) => kit.triangles(spots, color));
}
// 높이마다 둘레의 모양을 셈해서 고리들을 만든다. shape(각도, 0~1 높이) → 반지름, turn(0~1): 비튼 각도, around: 둘레를 몇 칸으로 나누는지
const ringsOf = (h, rows, n, shape, { turn = () => 0, y = 0.05, x = 0, z = 0 } = {}) => Array.from({ length: rows + 1 }, (_, i) => {
  const k = i / rows;
  return Array.from({ length: n }, (__, j) => {
    const a = (j / n) * PI * 2;
    const [r, t] = [shape(a, k), -a + turn(k)];
    return [x + Math.sin(t) * r, y + h * k, z + cos(t) * r];
  });
});
// 유리 몸통의 색: 층마다 띠를 두르고 창에 드문드문 불을 켠다.
const skinBy = (glass, band, lit = 0.35, every = 2) => (row, col) => (row % every === 0 ? band : litBy(row, col, 5, lit) ? LAMP : glass[(row + col) % glass.length]);
// 건물 앞의 낮은 현관과 광장. glow: 유리문의 너비
function lobbyOf(kit, { stone = '#c9c5ba', roof = '#4a5360', z = 1.35, w = 1.5, r = 2.3, h = 0.9 } = {}) {
  kit.tube(r, r, 0.47, 0, -0.42, 0, stone, 28);
  kit.box(w, h, 0.5, 0, 0.05, z - 0.25, '#7fa6b8');
  rowOf(5, -w / 2 + 0.06, w / 2 - 0.06, (x) => kit.box(0.05, h, 0.04, x, 0.05, z + 0.01, roof));
  kit.box(w - 0.1, h * 0.78, 0.02, 0, 0.07, z, LAMP);
  kit.box(w + 0.5, 0.08, 0.95, 0, h + 0.04, z, roof);
}
const planters = (kit, z = 1.9, x = 1.3, leaf = '#4f8f4a') => [-1, 1].forEach((s) => { kit.box(0.5, 0.16, 0.3, s * x, 0.03, z, '#a9a6a0'); kit.ball(0.2, s * x - 0.1, 0.3, z, leaf, 7); kit.ball(0.16, s * x + 0.13, 0.27, z, toneOf(leaf, 0.05), 7); });
// 꼭대기의 붉은 등
const beaconOn = (kit, x, y, z, high, color = '#dfe3e6') => { kit.tube(0.015, 0.05, high, x, y, z, color, 6); kit.ball(0.05, x, y + high, z, '#ff5a4a', 6); };

/* ---------- 사무실 건물과 고층 빌딩 ---------- */

function officesOf(kit, land) {
  const { wall, beam, base, stone, cloth } = STYLES[land];
  const [w, d, h, z] = [2.9, 2.3, 4.4, -0.35];
  slab(kit, 3.3, 0.05, 3.5, 0, 0, 0, base);
  massOf(kit, { w, d, h, z, wall, trim: beam, rows: 5, cols: 5, ends: 4, win: [0.36, 0.5], pier: toneOf(wall, -0.05), foot: stone, skip: 0.6 });
  kit.box(1.1, 0.86, 0.08, 0, 0.05, z + d / 2 + 0.02, beam);
  [-0.25, 0.25].forEach((x) => kit.box(0.44, 0.74, 0.04, x, 0.07, z + d / 2 + 0.06, LAMP));
  kit.box(1.5, 0.07, 0.6, 0, 0.94, z + d / 2 + 0.28, cloth[0]);
  kit.box(1.9, 0.36, 0.08, 0, h - 0.34, z + d / 2 + 0.07, cloth[0]);
  [-0.66, -0.33, 0, 0.33, 0.66].forEach((x, i) => { kit.box(0.2, 0.05, 0.02, x, h - 0.1, z + d / 2 + 0.12, LAMP); kit.box(0.05, 0.2, 0.02, x + (i % 2 ? 0.06 : -0.06), h - 0.28, z + d / 2 + 0.12, LAMP); });
  railOf(kit, w, d, 0.22, 0, h + 0.09, z, stone, 0.3);
  tankOf(kit, -0.75, h + 0.05, z - 0.4, 0.3, 0.4, '#c3ccd6', '#5a6470');
  kit.box(0.8, 0.44, 0.6, 0.6, h + 0.05, z - 0.4, toneOf(wall, -0.06));
  kit.beam([0.9, h + 0.4, z - 0.5], [0.9, h + 1.2, z - 0.5], 0.03, '#8f969c');
  [-1.25, 1.25].forEach((x) => { kit.tube(0.2, 0.16, 0.24, x, 0.03, 1.3, stone, 9); bushOf(kit, x, 1.3, 0.22); });
}
function highriseOf(kit, land) {
  const { wall, tint, base, cloth, beam } = STYLES[land];
  const glass = [toneOf('#7fa9bd', 0), toneOf('#6f9ab0', 0)];
  slab(kit, 3.5, 0.05, 3.6, 0, 0, 0, base);
  kit.box(3.1, 1.15, 2.9, 0, 0.05, -0.2, wall); kit.box(3.2, 0.1, 3, 0, 1.18, -0.2, beam);
  showcases(kit, 2.9, 1.28, 5, beam, { h: 0.7, skip: 0.4 });
  mallDoor(kit, 1.27, 0.66, beam, cloth[0], 0.76);
  [-1, 1].forEach((s) => showcases(kit, 2.6, 0, 4, beam, { h: 0.7, x: s * 1.57, turn: (s * PI) / 2 }));
  glassBlock(kit, { w: 2.4, d: 2.2, h: 8.2, y: 1.2, z: -0.25, floors: 12, cols: 6, ends: 5, glass, band: toneOf(wall, 0.02), seed: land.length });
  [[-1.2, 0.85], [1.2, 0.85], [-1.2, -1.35], [1.2, -1.35]].forEach(([x, z]) => kit.box(0.16, 8.3, 0.16, x, 1.2, z, wall));
  kit.box(2.56, 0.2, 2.36, 0, 9.4, -0.25, wall);
  // 옥상의 정자 지붕이 그 나라의 색이다.
  kit.box(1.3, 0.7, 1.1, 0, 9.55, -0.35, toneOf(wall, -0.05)); [-1, 1].forEach((s) => kit.box(0.02, 0.36, 0.7, s * 0.66, 9.7, -0.35, LAMP)); kit.box(1.5, 0.12, 1.3, 0, 10.22, -0.35, tint);
  kit.box(1.7, 0.42, 0.08, 0, 9.62, 0.9, cloth[0]); [-0.5, 0, 0.5].forEach((x, i) => { kit.box(0.28, 0.06, 0.02, x, 9.92, 0.95, LAMP); kit.box(0.06, 0.26, 0.02, x + (i % 2 ? 0.08 : -0.08), 9.68, 0.95, LAMP); });
  beaconOn(kit, 0.3, 10.3, -0.5, 1);
  planters(kit, 1.55, 1.35);
}

/* ---------- 나라의 마천루 ---------- */

const SKYSCRAPERS = {
  // 여의도의 63빌딩: 해 질 무렵이면 금빛으로 물드는 유리
  대한민국(kit) {
    lobbyOf(kit, { roof: '#8a6a3a', z: 1.75, w: 1.6 });
    const h = 17; const [glass, band] = [['#e0a848', '#d69a3a', '#eab85a'], '#a8762c'];
    // 앞뒤 면이 아래에서 안으로 휘어 들어간다.
    const wide = (k) => 1.42 - 0.12 * k; const deep = (k) => 0.62 + 0.72 * (1 - k) ** 2.6;
    const rings = Array.from({ length: 43 }, (_, i) => { const k = i / 42; const [a, b] = [wide(k), deep(k)]; const edge = []; const put = (x, z) => edge.push([x, 0.05 + h * k, z]); for (let n = 0; n < 8; n += 1) put(a - (2 * a * n) / 8, b); for (let n = 0; n < 4; n += 1) put(-a, b - (2 * b * n) / 4); for (let n = 0; n < 8; n += 1) put(-a + (2 * a * n) / 8, -b); for (let n = 0; n < 4; n += 1) put(a, -b + (2 * b * n) / 4); return edge; });
    loft(kit, rings, skinBy(glass, band, 0.22), { cap: band });
    [-1, 1].forEach((s) => { kit.box(0.14, 17.3, 0.3, s * 1.36, 0.05, 0, '#c98f3a'); });
    kit.box(2.3, 0.4, 0.9, 0, 17.05, 0, '#8a6a3a'); beaconOn(kit, -0.5, 17.4, 0, 1.3); beaconOn(kit, 0.5, 17.4, 0, 0.8); planters(kit);
  },
  // 신주쿠의 코쿤 타워: 누에고치를 감은 흰 실
  일본(kit) {
    lobbyOf(kit, { roof: '#e9eef2', z: 1.6, w: 1.4 });
    const h = 15.5; const shape = (a, k) => (0.62 + 0.92 * Math.sin(PI * (0.17 + k * 0.76))) * (1 - 0.1 * Math.abs(Math.sin(a * 1.5)));
    const rows = 34; const n = 24; const rings = ringsOf(h, rows, n, shape);
    loft(kit, rings, skinBy(['#3f6a86', '#4a7a96', '#35607c'], '#2f5068', 0.32), { cap: '#e9eef2' });
    for (let s = 0; s < 9; s += 1) [1, -1].forEach((way) => { for (let i = 0; i < rows; i += 2) { const spot = (row) => { const k = row / rows; const a = (s / 9) * PI * 2 + way * k * 2.3; const r = shape(a, k) * 1.02 + 0.01; return [Math.sin(-a) * r, 0.05 + h * k, cos(-a) * r]; }; kit.beam(spot(i), spot(Math.min(i + 2, rows)), 0.055 + 0.02 * (s % 3 === 0), '#f1f4f5'); } });
    planters(kit, 1.95, 1.2, '#7fa04a');
  },
  // 상하이 타워: 한 바퀴 비틀며 올라가는 용
  중국(kit) {
    lobbyOf(kit, { roof: '#b8332b', z: 1.95, w: 1.4 });
    const h = 22; const shape = (a, k) => { const r = 1.72 - 0.98 * k; const lobe = 1 + 0.12 * cos(a * 3); const notch = Math.max(0, 1 - Math.abs(((a + PI) % (PI * 2)) - PI) / 0.22); return r * lobe * (1 - 0.16 * notch); };
    const rings = ringsOf(h, 52, 24, shape, { turn: (k) => k * 2.1 });
    loft(kit, rings, (row, col) => (row % 12 === 11 ? '#f1f4f5' : skinBy(['#a8c9d6', '#94b9c9', '#bcd8e2'], '#7f9fae', 0.26)(row, col)), { cap: '' });
    loft(kit, ringsOf(1.1, 4, 24, (a, k) => shape(a, 1) * (1 - 0.25 * k), { y: h + 0.05, turn: () => 2.1 }), () => '#dfe9ee', { cap: '#94b9c9' });
    kit.tube(0.012, 0.03, 0.6, 0, h + 1.1, 0, '#dfe3e6', 6); kit.ball(0.05, 0, h + 1.7, 0, '#ff5a4a', 6);
    planters(kit, 2.05, 1.15);
  },
  // 타슈켄트 시티의 네스트 원: 비스듬히 잘린 머리
  우즈베키스탄(kit) {
    lobbyOf(kit, { roof: '#2f8fae', z: 1.7, w: 1.6 });
    const h = 16;
    glassBlock(kit, { w: 2.5, d: 2.1, h, floors: 24, cols: 7, ends: 6, glass: ['#6fa6c4', '#5f96b8', '#7fb6d0'], band: '#e6edf0', lit: 0.3, seed: 3 });
    kit.within([0, h + 0.05, 0], PI / 2, 1, () => prism(kit, [[-1.05, 0], [1.05, 0], [-1.05, 1.9]], 1.25, (i) => (i === 1 ? '#7fb6d0' : '#e6edf0')));
    [-1.27, 1.27].forEach((x) => [-0.7, 0, 0.7].forEach((z) => kit.box(0.06, h, 0.12, x, 0.05, z, '#f1f4f5')));
    [-0.84, 0, 0.84].forEach((x) => kit.box(0.1, h, 0.06, x, 0.05, 1.07, '#f1f4f5'));
    for (let i = 0; i < 8; i += 1) kit.box(0.2, 0.2, 0.04, -0.88 + i * 0.25, 1.2, 1.12, i % 2 ? '#2f8fae' : '#e8b94a');
    beaconOn(kit, -0.8, h + 1.4, 0, 1.2); planters(kit, 1.95, 1.3);
  },
  // 뭄바이 바닷가의 월드 원: 꽃잎처럼 갈라진 세 기둥
  인도(kit) {
    lobbyOf(kit, { roof: '#b8864a', z: 1.75, w: 1.4 });
    const h = 18; const shape = (a, k) => (1.12 + 0.42 * Math.max(cos(a * 3), -0.35)) * (1 - 0.16 * k);
    loft(kit, ringsOf(h * 0.86, 44, 30, shape), skinBy(['#9fb8c4', '#b3c9d2', '#8fa9b8'], '#efe6d6', 0.32), { cap: '#efe6d6' });
    loft(kit, ringsOf(h * 0.14, 8, 30, (a, k) => shape(a, 1) * 0.74 * (1 - 0.1 * k), { y: h * 0.86 + 0.05 }), skinBy(['#9fb8c4', '#b3c9d2'], '#efe6d6', 0.5), { cap: '#c9a566' });
    around(3, (a) => { const [x, z] = [Math.sin(-a), cos(-a)]; kit.beam([x * 1.5, 0.05, z * 1.5], [x * 1.28, h * 0.86, z * 1.28], 0.12, '#c9a566'); });
    kit.tube(0.4, 0.5, 0.5, 0, h, 0, '#c9a566', 12); beaconOn(kit, 0, h + 0.5, 0, 1.1); planters(kit, 2, 1.2, '#e8862e');
  },
  // 이집트 새 수도의 아이코닉 타워: 파라오의 왕관을 닮은 머리
  이집트(kit) {
    lobbyOf(kit, { stone: '#d9c49a', roof: '#8a6a3a', z: 1.85, w: 1.5 });
    const h = 19; const flute = (a) => 1 + 0.05 * Math.abs(cos(a * 6)); const shape = (a, k) => (1.62 - 0.72 * k ** 0.8) * flute(a);
    loft(kit, ringsOf(h, 46, 24, shape), (row, col) => (col % 4 === 0 ? '#e6cfa0' : skinBy(['#8a9aa0', '#a8a48a', '#94a4a6'], '#d3b47c', 0.3)(row, col)), { cap: '#d3b47c' });
    // 연꽃처럼 벌어지는 머리
    loft(kit, ringsOf(2.4, 10, 24, (a, k) => (0.9 + 0.34 * Math.sin(k * PI * 0.62)) * flute(a) * (1 - 0.5 * Math.max(k - 0.72, 0) * 2), { y: h + 0.05 }), (row, col) => (col % 2 ? '#e8b94a' : row % 2 ? LAMP : '#c9943a'), { cap: '#e6cfa0' });
    kit.tube(0.02, 0.24, 1.5, 0, h + 2.4, 0, '#e6cfa0', 8); beaconOn(kit, 0, h + 3.8, 0, 0.5, '#e8b94a');
    [-1.5, 1.5].forEach((x) => { kit.tube(0.05, 0.08, 1.2, x, 0, 1.7, '#8a6a45', 7); around(7, (a) => kit.beam([x, 1.2, 1.7], [x + cos(a) * 0.4, 1.14, 1.7 + sin(a) * 0.4], 0.06, '#5f8f4a')); });
  },
  // 라데팡스의 그랑다르슈: 속이 빈 네모난 문
  프랑스(kit) {
    const [white, glass] = ['#f4f1ea', ['#7f9fb0', '#8fb0c0']]; const [w, h, d, t] = [4.1, 6.4, 3, 0.62];
    slab(kit, 4.6, 0.05, 4.4, 0, 0, 0, '#c9c5ba'); stairOf(kit, 3.4, 6, 0.09, 0.15, 0, 0.03, 1.25, '#dcd8cc'); kit.box(3.4, 0.54, 2.6, 0, 0.03, 0, '#dcd8cc');
    [-1, 1].forEach((s) => {
      glassBlock(kit, { w: t, d: d - 0.1, h, x: s * (w / 2 - t / 2), floors: 14, cols: 2, ends: 10, glass, band: '#dfe6e8', lit: 0.4, seed: s });
      [1, -1].forEach((f) => { kit.box(t + 0.1, h, 0.12, s * (w / 2 - t / 2), 0.05, f * (d / 2), white); [0.2, 0.4, 0.6, 0.8].forEach((k) => kit.box(t - 0.06, 0.02, 0.02, s * (w / 2 - t / 2), h * k, f * (d / 2 + 0.065), '#c3bfb4')); });
    });
    glassBlock(kit, { w: w - t * 2, d: d - 0.1, h: t, y: h - t + 0.05, floors: 2, cols: 10, ends: 8, glass, band: '#dfe6e8', lit: 0.45, seed: 9, top: white });
    [1, -1].forEach((f) => kit.box(w + 0.1, t + 0.05, 0.12, 0, h - t + 0.05, f * (d / 2), white)); kit.box(w + 0.1, 0.1, d + 0.1, 0, h + 0.05, 0, white);
    // 구름 천막과 승강기 탑
    kit.cover(2.2, 1.8, (x, z) => 0.22 * cos(x * 1.5) - 0.16 * cos(z * 3.2), 0.04, 1.7, '#fbfaf6', 8, 6); [[-0.95, 0.7], [0.95, 0.7], [-0.95, -0.7], [0.95, -0.7]].forEach(([x, z]) => kit.beam([x, 1.62, z], [x * 1.4, 3, z], 0.02, '#8f969c'));
    kit.box(0.34, 3.6, 0.34, 0.7, 0.5, -0.4, '#a8c4d0'); [0, 1, 2, 3].forEach((i) => kit.box(0.4, 0.04, 0.4, 0.7, 1.2 + i * 0.9, -0.4, white));
    [-1.7, 1.7].forEach((x) => treeOf(kit, x, 2, 0.9));
  },
  // 리마의 나시온 타워: 어긋나게 쌓은 유리 상자들
  페루(kit) {
    lobbyOf(kit, { roof: '#c8323c', z: 1.7, w: 1.6 });
    const glass = ['#5f8fa8', '#6fa0b8', '#527f98']; const parts = [[2.5, 2.1, 4.2, 0, 0], [2.2, 2.3, 3.9, 0.14, 0.06], [2.4, 1.9, 3.7, -0.12, -0.05], [2, 1.9, 2.6, 0.1, 0]]; let y = 0.05;
    parts.forEach(([w, d, h, x, z], i) => { glassBlock(kit, { w, d, h, x, y, z, floors: Math.round(h * 1.5), cols: 7, ends: 6, glass, band: '#e9edee', lit: 0.32, seed: i * 4 }); y += h; kit.box(w + 0.14, 0.12, d + 0.14, x, y - 0.06, z, '#f4f1ea'); });
    [-1, 1].forEach((s) => kit.beam([s * 1.2, 0.05, 1.08], [s * 0.2, 14.2, 1.0], 0.08, '#f4f1ea'));
    kit.box(1.2, 0.5, 1, 0.1, y, 0, '#c9c5ba'); kit.tube(0.5, 0.5, 0.05, 0.1, y + 0.5, 0, '#c8323c', 16); beaconOn(kit, 0.5, y + 0.5, -0.3, 1.1); planters(kit, 1.95, 1.3);
  },
  // 뉴욕의 크라이슬러 빌딩: 은빛 부챗살 왕관과 바늘 끝
  미국(kit) {
    const [brick, dark, steel, glass] = ['#dcd8cd', '#8d9096', '#d3dce2', ['#5a6a78', '#66788a']];
    slab(kit, 4.2, 0.05, 4.2, 0, 0, 0, '#a9a6a0');
    const blocks = [[3.6, 3.1, 1.9], [2.9, 2.7, 2.2], [2.1, 2.1, 9.6]]; let y = 0.05;
    blocks.forEach(([w, d, h], i) => {
      kit.box(w, h, d, 0, y, -0.1, brick);
      const strips = (wide, deep, turn, n) => kit.within([0, y, -0.1], turn, 1, () => rowOf(n, -(wide / 2 - 0.26), wide / 2 - 0.26, (x, c) => {
        const rows = Math.max(Math.round(h * 1.5), 1);
        kit.add(new THREE.PlaneGeometry(0.19, h - 0.2, 1, rows * 2).translate(0, h / 2, 0), (px, py) => { const row = Math.floor((py / (h - 0.2)) * rows * 2); return row % 2 ? (litBy(row, c + i * 9 + turn * 5, 2, 0.38) ? LAMP : glass[row % 4 === 1 ? 0 : 1]) : dark; }, x, 0, deep / 2 + 0.012);
      }));
      [[w, d, 0], [w, d, PI], [d, w, PI / 2], [d, w, -PI / 2]].forEach(([wide, deep, turn]) => strips(wide, deep, turn, Math.round(wide * 2.6)));
      y += h; kit.box(w + 0.06, 0.12, d + 0.06, 0, y - 0.1, -0.1, i ? steel : dark);
    });
    // 모서리에서 내려다보는 쇠 독수리
    around(4, (a) => kit.within([0, y - 0.16, -0.1], a + PI / 4, 1, () => { kit.add(new THREE.ConeGeometry(0.12, 0.62, 5).rotateX(PI / 2), steel, 0, 0, 1.7); kit.ball(0.13, 0, 0.02, 1.46, steel, 6); }));
    // 층층이 겹친 둥근 왕관. 부챗살마다 세모난 창에 불이 켜진다.
    for (let i = 0; i < 6; i += 1) {
      const [r, high, base] = [0.98 - i * 0.145, 1.5 - i * 0.1, y - 0.05 + i * 0.58];
      [0, PI / 2].forEach((turn) => kit.within([0, base, -0.1], turn, 1, () => kit.add(new THREE.CylinderGeometry(r, r, r * 2.04, 16, 1, false, PI / 2, PI).rotateX(PI / 2).scale(1, high, 1), i % 2 ? '#bcc8d0' : steel)));
      if (i < 5) around(4, (a) => kit.within([0, base, -0.1], a, 1, () => [-0.95, -0.48, 0, 0.48, 0.95].forEach((lean) => {
        const [x, up2, z] = [Math.sin(lean) * r * 0.8, cos(lean) * r * high * 0.8, r * 1.02 + 0.012];
        kit.triangles([x - 0.07, up2 - 0.09, z, x + 0.07, up2 - 0.09, z, x + Math.sin(lean) * 0.06, up2 + 0.1, z], LAMP);
      })));
    }
    kit.tube(0.02, 0.22, 3, 0, y + 2.9, -0.1, steel, 8); beaconOn(kit, 0, y + 5.7, -0.1, 0.9);
    kit.box(1, 1.5, 0.06, 0, 0.05, 1.46, '#2f2f33'); kit.triangles([-0.4, 0.1, 1.5, 0.4, 0.1, 1.5, 0, 1.4, 1.5], LAMP); kit.box(1.3, 0.1, 0.4, 0, 1.55, 1.6, steel);
  },
  // 상트페테르부르크의 라흐타 센터: 별 모양으로 비틀리며 하늘을 찌르는 바늘
  러시아(kit) {
    lobbyOf(kit, { roof: '#5f7f9a', z: 1.9, w: 1.4 });
    const h = 25; const shape = (a, k) => 1.75 * (1 - k ** 1.55) ** 0.9 * (1 + 0.16 * cos(a * 5)) * (0.86 + 0.24 * Math.sin(PI * Math.min(k * 1.6 + 0.2, 1))) + 0.02;
    loft(kit, ringsOf(h, 56, 25, shape, { turn: (k) => k * 1.55 }), (row, col) => (col % 5 === 0 ? '#dfe9ee' : skinBy(['#7fa0b8', '#8fb0c6', '#6f92ac'], '#aabfcc', 0.26)(row, col)));
    kit.tube(0.01, 0.03, 0.8, 0, h - 0.3, 0, '#dfe3e6', 5); planters(kit, 2.02, 1.15, '#3f6b50');
  },
  // 런던의 거킨: 오이 절임을 닮은 유리 총알
  영국(kit) {
    lobbyOf(kit, { roof: '#3a4a50', z: 1.75, w: 1.3 });
    const h = 13; const shape = (a, k) => 1.3 + 0.5 * Math.sin(PI * Math.min(k * 1.35, 1) * 0.94) - (k > 0.52 ? 1.76 * ((k - 0.52) / 0.48) ** 2.6 : 0);
    const [rows, n] = [36, 36];
    loft(kit, ringsOf(h, rows, n, (a, k) => Math.max(shape(a, k), 0.05)), (row, col) => { const spiral = (((col + row * 0.75) % 6) + 6) % 6; if (row > rows - 4) return '#a8c4d0'; return spiral < 2 ? '#35505c' : litBy(row, col, 4, 0.2) ? LAMP : ['#8fb8c4', '#a3c9d2'][(row + col) % 2]; }, { cap: '#3a4a50' });
    for (let s = 0; s < 12; s += 1) [1, -1].forEach((way) => { for (let i = 0; i < rows - 2; i += 3) { const spot = (row) => { const k = row / rows; const a = (s / 12) * PI * 2 + way * row * 0.1309; const r = Math.max(shape(a, k), 0.05) + 0.015; return [Math.sin(-a) * r, 0.05 + h * k, cos(-a) * r]; }; kit.beam(spot(i), spot(i + 3), 0.04, '#e9eef0'); } });
    planters(kit, 2, 1.2);
  },
  // 밀라노의 보스코 베르티칼레: 발코니마다 숲이 자라는 두 탑
  이탈리아(kit) {
    slab(kit, 4.6, 0.05, 4.2, 0, 0, 0, '#b9ab94');
    [[-0.95, -0.35, 1.7, 11, 12], [1.15, 0.35, 1.5, 7.6, 8]].forEach(([x, z, w, h, floors], t) => {
      const high = h / floors; kit.box(w, h, w, x, 0.05, z, '#5a5a5c');
      for (let row = 0; row < floors; row += 1) [0, PI / 2, PI, -PI / 2].forEach((turn, side) => kit.within([x, 0.05 + row * high, z], turn, 1, () => {
        rowOf(4, -w * 0.36, w * 0.36, (at, i) => kit.box(w * 0.18, high * 0.6, 0.02, at, high * 0.2, w / 2 + 0.005, litBy(row * 5 + side, i, t, 0.45) ? LAMP : '#8fa9b8'));
        const shift = ((row * 2 + side) % 3 - 1) * w * 0.16;
        kit.box(w * 0.62, 0.07, 0.4, shift, 0, w / 2 + 0.18, '#f1ede4'); kit.box(w * 0.62, 0.14, 0.04, shift, 0.05, w / 2 + 0.36, '#e6e0d3');
        [-0.2, 0.06, 0.24].forEach((a, i) => { const seed = scatter(row * 3 + side * 7 + i + t * 31); kit.ball(0.13 + 0.09 * seed, shift + a * w, 0.22 + 0.12 * seed, w / 2 + 0.24, ['#4f8f4a', '#6fa04a', '#3f7a4a', '#a9a04a'][Math.floor(seed * 4)], 5); });
      }));
      kit.box(w + 0.1, 0.1, w + 0.1, x, h + 0.05, z, '#e6e0d3'); [[-0.4, 0.3], [0.35, -0.3], [0, 0.45], [-0.1, -0.4], [0.45, 0.4]].forEach(([a, b], i) => kit.ball(0.24, x + a, h + 0.3, z + b, i % 2 ? '#4f8f4a' : '#6fa04a', 6));
    });
    kit.box(0.7, 0.8, 0.06, -0.95, 0.05, 0.56, '#3a3a3c'); kit.box(0.54, 0.7, 0.04, -0.95, 0.07, 0.59, LAMP); [[-1.9, 1.6], [0.1, 1.7], [1.9, 1.65]].forEach(([x, z]) => treeOf(kit, x, z, 0.9));
  },
  // 멜버른의 유레카 타워: 금빛 왕관과 붉은 줄
  호주(kit) {
    lobbyOf(kit, { roof: '#2f5f8a', z: 1.7, w: 1.5 });
    const h = 15;
    glassBlock(kit, { w: 2.3, d: 2.1, h, floors: 24, cols: 7, ends: 6, glass: ['#4f7fa8', '#5f8fb5', '#456f98'], band: '#f1f4f5', lit: 0.3, seed: 8 });
    glassBlock(kit, { w: 1.3, d: 2.5, h: h * 0.86, floors: 20, cols: 4, ends: 7, glass: ['#6f9fc0', '#7fafcc'], band: '#dfe9ee', lit: 0.3, seed: 2 });
    glassBlock(kit, { w: 2.4, d: 2.2, h: 2, y: h + 0.05, floors: 4, cols: 7, ends: 6, glass: ['#e8b94a', '#d9a53a'], band: '#f0cf72', lit: 0.25, seed: 5 });
    kit.box(1.2, 1, 1.4, 0.2, h + 2.05, 0, '#e8b94a'); kit.box(0.16, h + 2.2, 0.08, 0.86, 0.05, 1.13, '#c8323c'); [0.3, 0.5, 0.7, 0.9].forEach((k) => kit.box(2.36, 0.1, 2.16, 0, h * k, 0, '#f1f4f5'));
    beaconOn(kit, -0.6, h + 2, -0.5, 1.4); planters(kit, 1.95, 1.3, '#7a9a6a');
  },
  // 프놈펜의 바타낙 타워: 물결치는 용의 등
  캄보디아(kit) {
    lobbyOf(kit, { roof: '#c98a3a', z: 1.8, w: 1.4 });
    const h = 14; const bend = (k) => 0.5 * Math.sin(k * PI * 0.9) - 0.12; const rings = Array.from({ length: 41 }, (_, i) => { const k = i / 40; const big = 1.02 - 0.42 * k ** 1.7; return Array.from({ length: 24 }, (__, j) => { const a = -(j / 24) * PI * 2; const [sx, sz] = [Math.sin(a), cos(a)]; const ridge = sz < 0 ? 1.28 : 0.92; return [sx * big * 1.3, 0.05 + h * k + (k === 1 ? 0.9 * (0.5 - sz * 0.5) : 0), sz * big * ridge + bend(k) * -0.5]; }); });
    loft(kit, rings, (row, col) => (col === 12 || col === 11 ? '#dfe9ee' : skinBy(['#3f6f96', '#4a7fa6', '#5a8fb4'], '#8fb0c6', 0.3)(row, col)), { cap: '#8fb0c6' });
    for (let i = 0; i < 10; i += 1) { const k = 0.08 + i * 0.09; const big = 1.02 - 0.42 * k ** 1.7; kit.add(new THREE.ConeGeometry(0.2, 0.72, 4).rotateX(-1.15), '#e8b94a', 0, 0.05 + h * k, -big * 1.28 - bend(k) * 0.5 - 0.2); }
    beaconOn(kit, 0, h + 0.8, -0.5, 1); planters(kit, 2.02, 1.2);
  },
  // 두바이의 카얀 타워: 바닥에서 꼭대기까지 꼭 90도를 비튼 탑
  아랍에미리트(kit) {
    lobbyOf(kit, { stone: '#d9c49a', roof: '#c3ccd6', z: 1.95, w: 1.2 });
    const h = 17.4; const corner = (a) => { const t = ((a + PI / 4) % (PI / 2)) - PI / 4; return Math.min(1.3 / cos(t), 1.62); };
    loft(kit, ringsOf(h, 74, 32, (a) => corner(a), { turn: (k) => k * (PI / 2) }), (row, col) => (row % 2 === 0 ? '#eef0ec' : col % 4 === 0 ? '#d3d8d6' : litBy(row, col, 6, 0.26) ? LAMP : ['#8fb0c0', '#a3c0cd', '#7f9fb0'][(row + col) % 3]), { cap: '#d3d8d6' });
    kit.tube(0.5, 0.6, 0.5, 0, h, 0, '#c3ccd6', 12); beaconOn(kit, 0, h + 0.5, 0, 1);
    kit.tube(1, 1.04, 0.1, 0, 0.03, 1.55, '#7fc0dc', 24); [-1.6, 1.6].forEach((x) => { kit.tube(0.05, 0.08, 1.2, x, 0, 1.4, '#8a6a45', 7); around(7, (a) => kit.beam([x, 1.2, 1.4], [x + cos(a) * 0.4, 1.14, 1.4 + sin(a) * 0.4], 0.06, '#5f8f4a')); });
  },
};
const TOWER_TALLS = { 대한민국: 18.8, 일본: 15.6, 중국: 23.8, 우즈베키스탄: 18.6, 인도: 19.8, 이집트: 23.4, 프랑스: 6.6, 페루: 16.2, 미국: 20.4, 러시아: 25.6, 영국: 13.1, 이탈리아: 11.6, 호주: 18.5, 캄보디아: 15.9, 아랍에미리트: 19 };

Object.assign(HOME_SIZE, { hirise: { size: 2.3, tall: 5.6, rank: 0, slim: 0.8, stand: [0, 2.5] }, 'hirise 1': { tall: 11.4 }, 'hirise 2': { tall: 18.6 } });
Object.assign(HOME_MODELS, { hirise: (kit) => officesOf(kit, '프랑스'), 'hirise 1': (kit) => highriseOf(kit, '프랑스'), 'hirise 2': (kit) => SKYSCRAPERS.우즈베키스탄(kit) });
LANDS_STYLED.forEach((land) => {
  HOME_MODELS[`hirise ${land}`] = (kit) => officesOf(kit, land);
  HOME_MODELS[`hirise 1 ${land}`] = (kit) => highriseOf(kit, land);
  HOME_MODELS[`hirise 2 ${land}`] = (kit) => SKYSCRAPERS[land](kit);
  HOME_SIZE[`hirise 1 ${land}`] = { tall: 11.4 };
  HOME_SIZE[`hirise 2 ${land}`] = { tall: TOWER_TALLS[land] };
});
