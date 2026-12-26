// 나라마다 다른 집: 같은 나무집과 돌집도 서 있는 나라에 따라 모습과 이름이 다르다.
// 모형의 이름은 '종류 나라'다: 'cabin 대한민국'. 고르는 것은 homes.js의 lookOf, 이름은 STYLE_NAMES
// 집은 homes.js의 집과 같은 차례(ground, each, above, top)로 적는다. 한 층의 높이는 아래의 STOREY에 있다.

// 나라의 색과 지붕. 일터와 편의시설의 벽과 지붕을 이걸로 바꿔 칠한다.
// wall 벽, beam 기둥과 들보, base 바닥 돌, stone 쌓은 돌, tint 지붕, end 지붕 끝, door 문, cloth 천과 간판(셋), roof: 지붕 모양(아래의 ROOFS)
const STYLES = {
  대한민국: { wall: '#f0e6cf', beam: '#7c4a2c', base: '#b9b3a5', stone: '#a9a498', tint: '#4a5360', end: '#39414c', door: '#8d6239', cloth: ['#c8443a', '#3f6fae', '#f0c65c'], roof: 'tile', lift: 0.3 },
  일본: { wall: '#efe8d8', beam: '#4a382c', base: '#8d8577', stone: '#8f9294', tint: '#434b57', end: '#2f3640', door: '#5b4636', cloth: ['#33406b', '#e9e2d0', '#b8332b'], roof: 'tile', lift: 0.12 },
  중국: { wall: '#f3efe6', beam: '#a32f22', base: '#c9c2b2', stone: '#9a9c9e', tint: '#3f4a4a', end: '#c98f33', door: '#8a2a1e', cloth: ['#d8372a', '#e8b94a', '#3f7d6a'], roof: 'tile', lift: 0.5 },
  우즈베키스탄: { wall: '#dcb97f', beam: '#8a5c34', base: '#b39b74', stone: '#cfae78', tint: '#2f9fae', end: '#24608f', door: '#6b4c34', cloth: ['#2f9fae', '#c8443a', '#f0c65c'], roof: 'dome' },
  인도: { wall: '#e0967a', beam: '#b8604a', base: '#cfc4b0', stone: '#c98a6c', tint: '#f3eee4', end: '#c97b5c', door: '#2f6f9f', cloth: ['#e8862e', '#c8328a', '#f0c65c'], roof: 'deck' },
  이집트: { wall: '#e2bb83', beam: '#8a5c34', base: '#a98a5e', stone: '#d6b27a', tint: '#cf9f66', end: '#b8492f', door: '#2f8f8a', cloth: ['#2f8f8a', '#b8492f', '#f0c65c'], roof: 'deck' },
  프랑스: { wall: '#f2e6cf', beam: '#6a4630', base: '#9a9a98', stone: '#c9b89a', tint: '#5a6480', end: '#e8dcc4', door: '#3f6f9f', cloth: ['#3f5f9a', '#f3efe4', '#c8443a'], roof: 'steep' },
  페루: { wall: '#e9d2ae', beam: '#7a4d2b', base: '#8f8d88', stone: '#9b9a94', tint: '#c9a45c', end: '#a98543', door: '#2f8f8a', cloth: ['#c8323c', '#2f8f8a', '#e8a02e'], roof: 'straw' },
  미국: { wall: '#b5523e', beam: '#f3efe4', base: '#8d8577', stone: '#a5a6a5', tint: '#6d7278', end: '#f3efe4', door: '#f3efe4', cloth: ['#b8332b', '#f3efe4', '#33507f'], roof: 'barn' },
  러시아: { wall: '#94613c', beam: '#f0e2c0', base: '#77797b', stone: '#b5b4af', tint: '#4f7f5f', end: '#f0e2c0', door: '#3f7fc4', cloth: ['#c8323c', '#f3efe4', '#3f7fc4'], roof: 'steep' },
  영국: { wall: '#f4eee0', beam: '#2f2a28', base: '#a5624a', stone: '#b9a27a', tint: '#8c4a36', end: '#2f2a28', door: '#23563f', cloth: ['#23563f', '#e8d9b0', '#b8332b'], roof: 'steep' },
  이탈리아: { wall: '#eab676', beam: '#a5683c', base: '#b9ab94', stone: '#cbb48c', tint: '#c96f45', end: '#e8c79a', door: '#3f7f5a', cloth: ['#3f8f5a', '#f3efe4', '#c8443a'], roof: 'low' },
  호주: { wall: '#e8ddc0', beam: '#f3efe4', base: '#b08a5e', stone: '#d3ab74', tint: '#a8503c', end: '#f3efe4', door: '#2f6f6a', cloth: ['#e0a02e', '#2f6f4a', '#f3efe4'], roof: 'low' },
  캄보디아: { wall: '#c58a55', beam: '#6b4326', base: '#a8705a', stone: '#b5765c', tint: '#d9782e', end: '#8c3f22', door: '#7a3f26', cloth: ['#e8a02e', '#c8323c', '#f3efe4'], roof: 'khmer' },
  아랍에미리트: { wall: '#ecdcb8', beam: '#8a6a4a', base: '#cdb48a', stone: '#dcc49a', tint: '#e2cda2', end: '#b99a6a', door: '#7a4d2b', cloth: ['#8a2f3c', '#f3efe4', '#2f6f4a'], roof: 'deck' },
};
// 건물들이 몇 나라의 모습인지. 어느 나라에 지어도 모습이 같은 것은 세지 않는다.
const dressesOf = (homes) => [...new Set(homes.filter((item) => dressOf(item) && `${item.kind} ${dressOf(item)}` in HOME_MODELS && RECIPES[item.kind].group !== 'work').map(dressOf))];
const LANDS_STYLED = Object.keys(STYLES);

// 그 나라에 지으면 붙는 이름
const STYLE_NAMES = {
  cabin: {
    대한민국: '초가집', 일본: '마치야', 중국: '조각루', 우즈베키스탄: '유르트', 인도: '붕가', 이집트: '누비아 집', 프랑스: '노르망디 초가집', 페루: '우로스 갈대집', 미국: '통나무집', 러시아: '이즈바', 영국: '튜더 목골집', 이탈리아: '돌로미티 산장집', 호주: '퀸즐랜더', 캄보디아: '크메르 고상집', 아랍에미리트: '야자잎집',
  },
  stone: {
    대한민국: '제주 돌집', 일본: '흰벽 도조', 중국: '후이저우 흰벽집', 우즈베키스탄: '흙벽돌집', 인도: '분홍 사암집', 이집트: '석회암집', 프랑스: '프로방스 돌집', 페루: '쿠스코 돌집', 미국: '어도비집', 러시아: '양파 지붕집', 영국: '코츠월드 돌집', 이탈리아: '트룰로', 호주: '사암집', 캄보디아: '라테라이트집', 아랍에미리트: '바람탑집',
  },
};

/* ---------- 여러 집이 같이 쓰는 조각 ---------- */

// 여러 색을 섞어 칠하는 색 함수. 지푸라기, 잎, 돌처럼 얼룩진 면에 쓴다.
const speckle = (colors) => (x, y, z) => colors[Math.floor(scatter(x * 9.1 + z * 5.3 + y * 3.7) * colors.length)];
const STRAW = ['#d8b264', '#cda455', '#e0bf76', '#c59a4c'];
const REED = ['#d9bb62', '#c9a94e', '#e6cc7c'];

// 문짝과 문틀
const doorBy = (kit, x, y, z, w, h, color, frame, turn = 0) => kit.within([x, y, z], turn, 1, () => {
  kit.box(w + 0.16, h + 0.08, 0.12, 0, 0, -0.04, frame);
  kit.box(w, h, 0.08, 0, 0, 0.02, color);
  kit.ball(0.035, w * 0.32, h * 0.48, 0.08, '#e6c48c', 6);
});
// 덧문이 달린 창
const shutterBy = (kit, x, y, z, w, h, frame, shutter, turn = 0) => {
  windowAt(kit, x, y, z, w, h, frame, turn);
  kit.within([x, y, z], turn, 1, () => [-1, 1].forEach((side) => kit.box(w * 0.46, h + 0.06, 0.05, side * (w * 0.74 + 0.05), -0.03, 0.03, shutter)));
};
// 벽을 따라 늘어선 기둥. across: 앞뒤 기둥 수, deep: 옆 기둥 수
function postsBy(kit, w, d, h, y, thick, color, across = 2, deep = 2) {
  for (let i = 0; i < across; i += 1) [-1, 1].forEach((side) => kit.box(thick, h, thick, (i / (across - 1) - 0.5) * w, y, (side * d) / 2, color));
  for (let i = 1; i < deep - 1; i += 1) [-1, 1].forEach((side) => kit.box(thick, h, thick, (side * w) / 2, y, (i / (deep - 1) - 0.5) * d, color));
}
// 돌을 층층이 쌓은 벽. 속은 채운다.
function stonesBy(kit, w, d, h, y, colors, rows = 5, many = 4, seed = 0) {
  kit.box(w - 0.1, h, d - 0.1, 0, y - 0.02, 0, colors[0]);
  const high = h / rows;
  for (let row = 0; row < rows; row += 1) {
    [[w, 0, d / 2, 0], [w, 0, -d / 2, Math.PI], [d - 0.1, w / 2, 0, Math.PI / 2], [d - 0.1, -w / 2, 0, -Math.PI / 2]].forEach(([long, x, z, turn], side) => kit.within([x, y + row * high, z], turn, 1, () => {
      const n = side < 2 ? many : many - 1;
      for (let i = 0; i < n; i += 1) {
        const wide = long / n;
        kit.box(wide - 0.025, high - 0.02, 0.18 + 0.05 * scatter(row * 9 + i + side * 31 + seed), -long / 2 + wide * (i + 0.5) + (row % 2 ? 0.05 : -0.05), 0, -0.06, colors[Math.floor(scatter(row * 7 + i * 3 + side * 13 + seed) * colors.length)]);
      }
    }));
  }
}
// 통나무를 엇갈려 쌓은 벽
function logsBy(kit, w, d, rows, y, woods, r = 0.125) {
  kit.box(w - 0.3, rows * r * 1.8, d - 0.3, 0, y - 0.05, 0, '#6e4a28');
  for (let i = 0; i < rows; i += 1) {
    const at = y + r + i * r * 1.8;
    [-1, 1].forEach((side) => {
      kit.add(new THREE.CylinderGeometry(r, r, w + 0.24, 7).rotateZ(Math.PI / 2), woods[i % woods.length], 0, at, side * (d / 2 - r));
      kit.add(new THREE.CylinderGeometry(r, r, d + 0.24, 7).rotateX(Math.PI / 2), woods[(i + 1) % woods.length], side * (w / 2 - r), at + r * 0.9, 0);
    });
  }
}
// 모서리가 둥근 이엉 지붕. bend가 클수록 가운데가 평평하다.
const thatchBy = (kit, w, d, h, y, colors = STRAW, bend = 2.2, thick = 0.2) => kit.cover(w, d, (x, z) => {
  const k = ((Math.abs(x) / (w / 2)) ** 4 + (Math.abs(z) / (d / 2)) ** 4) ** 0.25;
  return h * Math.max(1 - k ** bend, -0.16);
}, thick, y, speckle(colors), 20, 16);
// 골이 진 박공지붕. 골함석이나 둥근 기와
function ribGable(kit, w, d, h, y, color, rib, end, attic, ribs = 9) {
  gable(kit, w, d, h, y, color, end, attic);
  for (let i = 0; i < ribs; i += 1) {
    const x = (i / (ribs - 1) - 0.5) * (w - 0.1);
    [-1, 1].forEach((side) => kit.beam([x, y + 0.02, side * (d / 2 - 0.02)], [x, y + h + 0.02, 0], 0.06, rib));
  }
  kit.beam([-w / 2, y + h + 0.02, 0], [w / 2, y + h + 0.02, 0], 0.13, rib);
}
// 네 면이 비스듬한 지붕. ridge: 용마루의 길이, rib를 주면 앞뒤로 골함석의 골을 넣는다.
function hipBy(kit, w, d, h, ridge, y, color, under, rib = '', ribs = 15) {
  const [x, z, r, top] = [w / 2, d / 2, ridge / 2, y + h];
  [1, -1].forEach((s) => {
    kit.triangles([-x * s, y, z * s, x * s, y, z * s, r * s, top, 0, -x * s, y, z * s, r * s, top, 0, -r * s, top, 0], color);
    kit.triangles([x * s, y, z * s, x * s, y, -z * s, r * s, top, 0], color);
  });
  kit.box(w, 0.08, d, 0, y - 0.08, 0, under);
  if (rib) for (let i = 0; i < ribs; i += 1) {
    const at = ((i + 0.5) / ribs - 0.5) * w;
    const k = Math.min((x - Math.abs(at)) / (x - r) - 0.05, 1); // 골이 어디까지 올라가는지. 모서리를 넘지 않게 조금 짧다.
    [-1, 1].forEach((s) => kit.beam([at, y + 0.01, s * z], [at, y + h * k + 0.01, s * z * (1 - k)], 0.05, rib));
  }
  if (ridge) kit.beam([-r, top + 0.01, 0], [r, top + 0.01, 0], 0.11, rib || under);
}
// 평평한 지붕을 두른 낮은 담. teeth: 'step' 톱니, 'post' 모서리 기둥
function deckBy(kit, w, d, y, color, floor, high = 0.24, teeth = '') {
  kit.box(w, 0.08, d, 0, y, 0, floor);
  [-1, 1].forEach((side) => {
    kit.box(w, high, 0.12, 0, y, side * (d / 2 - 0.06), color);
    kit.box(0.12, high, d, side * (w / 2 - 0.06), y, 0, color);
  });
  if (teeth === 'step') {
    const n = Math.round(w / 0.36);
    for (let i = 0; i < n; i += 1) [-1, 1].forEach((side) => kit.box(0.17, 0.14, 0.13, ((i + 0.5) / n - 0.5) * w, y + high, side * (d / 2 - 0.06), color));
    const m = Math.round(d / 0.36);
    for (let i = 0; i < m; i += 1) [-1, 1].forEach((side) => kit.box(0.13, 0.14, 0.17, side * (w / 2 - 0.06), y + high, ((i + 0.5) / m - 0.5) * d, color));
  }
  if (teeth === 'post') [-1, 1].forEach((x) => [-1, 1].forEach((z) => kit.box(0.2, high + 0.2, 0.2, x * (w / 2 - 0.08), y, z * (d / 2 - 0.08), color)));
}
// 둥근 지붕. tall: 반지름의 몇 배로 높은지, onion: 아래가 불룩한 양파 모양
const domeBy = (kit, r, x, y, z, color, tall = 1, onion = false) => kit.spun(onion ? [[r * 0.72, 0], [r * 1.06, r * 0.42 * tall], [r * 0.86, r * 0.95 * tall], [r * 0.3, r * 1.45 * tall], [r * 0.07, r * 1.8 * tall], [0.001, r * 2.1 * tall]] : [[r, 0], [r * 0.94, r * 0.4 * tall], [r * 0.62, r * 0.8 * tall], [r * 0.2, r * 0.98 * tall], [0.001, r * tall]], x, y, z, color, 16, 9);
// 창턱에 놓은 꽃
const flowersOn = (kit, x, y, z, w, petals, turn = 0) => kit.within([x, y, z], turn, 1, () => {
  kit.box(w, 0.1, 0.13, 0, 0, 0, '#7a4d2b');
  for (let i = 0; i < Math.round(w / 0.11); i += 1) kit.ball(0.06, -w / 2 + 0.06 + i * 0.11, 0.13 + 0.03 * (i % 2), 0.02, i % 3 ? petals[i % petals.length] : '#5f9450', 5);
});
const potBy = (kit, x, z, k = 1, color = '#a8542f', y = 0) => kit.spun([[0.09 * k, 0], [0.19 * k, 0.16 * k], [0.17 * k, 0.32 * k], [0.08 * k, 0.42 * k], [0.11 * k, 0.48 * k]], x, y, z, color, 9, 7);

/* ---------- 나무집 ---------- */

Object.assign(HOME_MODELS, {
  // 흙벽에 둥근 이엉 지붕, 툇마루와 장독
  'cabin 대한민국'(kit) {
    const [clay, wood] = ['#e2cda0', '#7a5232'];
    kit.box(2.9, 0.5, 2.1, 0, -0.42, 0, '#a89f8d');
    kit.box(2.4, 0.07, 0.42, 0, 0.17, 0.98, '#a9763f');
    [-1.1, 0, 1.1].forEach((x) => kit.box(0.08, 0.17, 0.08, x, 0.02, 1.12, wood));
    doorBy(kit, 0, 0.2, 0.77, 0.52, 0.8, '#efe2c4', wood);
    [[1.42, 0.92, 0.9], [1.2, 1.22, 0.7], [1.56, 0.5, 0.75]].forEach(([x, z, k]) => {
      potBy(kit, x, z, k, '#5a3a2a');
      kit.tube(0.02, 0.13 * k, 0.06, x, 0.46 * k, z, '#6b4634', 9);
    });
    kit.part('each');
    kit.box(2.44, 1.15, 1.5, 0, 0.08, 0, clay);
    postsBy(kit, 2.44, 1.5, 1.15, 0.08, 0.11, wood, 4, 2);
    kit.box(2.5, 0.1, 1.56, 0, 1.12, 0, wood);
    [-0.82, 0.82].forEach((x) => windowAt(kit, x, 0.42, 0.77, 0.46, 0.5, wood));
    [-1, 1].forEach((side) => windowAt(kit, side * 1.23, 0.5, 0, 0.42, 0.42, wood, (side * Math.PI) / 2));
    kit.part('above');
    windowAt(kit, 0, 0.42, 0.77, 0.46, 0.5, wood);
    galleryOf(kit, 0.12, 0.78, 2.4, 0.26, '#a9763f', wood, 9);
    kit.part('top');
    thatchBy(kit, 3.3, 2.5, 0.86, 1.2);
    kit.beam([-0.62, 2.03, 0], [0.62, 2.03, 0], 0.14, '#b58d43');
    [-0.9, -0.3, 0.3, 0.9].forEach((x) => [-1, 1].forEach((side) => kit.beam([x, 1.98 - Math.abs(x) * 0.05, side * 0.35], [x, 1.42, side * 1.08], 0.035, '#a07c3c')));
  },
  // 촘촘한 나무 창살과 쪽빛 천을 드리운 거리의 집
  'cabin 일본'(kit) {
    const [dark, plaster, tile] = ['#4a382c', '#efe8d8', '#434b57'];
    kit.box(2.8, 0.5, 2.2, 0, -0.42, 0, '#8d8577');
    doorBy(kit, 0.68, 0.08, 0.93, 0.56, 0.88, '#6b4c34', dark);
    [-0.19, 0, 0.19].forEach((x) => kit.box(0.17, 0.32, 0.03, 0.68 + x, 0.66, 1.04, '#33406b'));
    kit.ball(0.05, 0.68, 0.8, 1.06, '#e9e2d0', 8);
    kit.box(2.7, 0.06, 0.5, 0, 1.06, 1.08, tile);
    potBy(kit, 1.42, 1.1, 0.6, '#8a5c34');
    kit.ball(0.17, 1.42, 0.4, 1.1, '#4f8250', 7);
    kit.part('each');
    kit.box(2.44, 1.25, 1.84, 0, 0.08, 0, plaster);
    postsBy(kit, 2.44, 1.84, 1.25, 0.08, 0.1, dark, 4, 3);
    [0.08, 1.18].forEach((y) => kit.box(2.5, 0.1, 1.9, 0, y, 0, dark));
    windowAt(kit, -0.52, 0.28, 0.93, 1.1, 0.66, dark);
    for (let i = 0; i < 11; i += 1) kit.box(0.045, 0.7, 0.05, -1.04 + i * 0.104, 0.27, 1, dark);
    [-1, 1].forEach((side) => windowAt(kit, side * 1.23, 0.46, 0.1, 0.6, 0.42, dark, (side * Math.PI) / 2));
    kit.part('above');
    kit.box(0.66, 0.82, 0.04, 0.68, 0.2, 0.93, plaster);
    windowAt(kit, 0.68, 0.28, 0.93, 0.6, 0.66, dark);
    kit.tileRoof(3, 2.5, 0.22, 2.4, 0.06, 0, tile);
    kit.part('top');
    kit.tileRoof(3.24, 2.72, 0.86, 2.4, 0.12, 1.3, tile);
    kit.beam([-1.2, 2.17, 0], [1.2, 2.17, 0], 0.13, '#2f3640');
    [-1.2, 1.2].forEach((x) => kit.box(0.1, 0.24, 0.2, x, 2.1, 0, '#2f3640'));
  },
  // 비탈에 기둥을 세우고 난간을 두른 누각
  'cabin 중국'(kit) {
    const [wood, dark, tile] = ['#9a5f3a', '#5f3522', '#3f4a4a'];
    [-1.15, 0, 1.15].forEach((x) => [-0.95, 1].forEach((z) => kit.tube(0.08, 0.1, 0.6, x, -0.1, z, dark, 7)));
    kit.box(1.9, 0.6, 1.2, 0, -0.3, -0.25, '#8f9294');
    kit.box(2.7, 0.09, 2.3, 0, 0.44, 0, '#8a5c34');
    for (let i = 0; i < 4; i += 1) kit.box(0.56, 0.08, 0.18, 0.7, 0.06 + i * 0.11, 1.62 - i * 0.14, '#8a5c34');
    doorBy(kit, 0.02, 0.53, 0.74, 0.54, 0.86, '#8a2a1e', dark);
    kit.box(1.8, 0.04, 0.05, -0.36, 0.82, 1.1, dark);
    for (let i = 0; i < 9; i += 1) kit.box(0.045, 0.32, 0.045, -1.24 + i * 0.22, 0.52, 1.1, dark);
    [-1.2, 1.2].forEach((x) => {
      kit.beam([x, 1.62, 1.1], [x, 1.34, 1.1], 0.025, dark);
      kit.ball(0.12, x, 1.24, 1.1, '#d8372a', 8);
      kit.tube(0.04, 0.04, 0.22, x, 1.13, 1.1, LAMP, 6);
    });
    kit.part('each');
    kit.box(2.2, 1.2, 1.44, 0, 0.5, 0, wood);
    postsBy(kit, 2.2, 1.44, 1.2, 0.5, 0.1, dark, 4, 3);
    for (let i = 0; i < 4; i += 1) kit.box(2.26, 0.025, 1.5, 0, 0.72 + i * 0.26, 0, '#7a4a2c');
    [-0.76, 0.76].forEach((x) => windowAt(kit, x, 0.86, 0.74, 0.44, 0.5, dark));
    [-1, 1].forEach((side) => windowAt(kit, side * 1.11, 0.86, 0, 0.5, 0.46, dark, (side * Math.PI) / 2));
    [-1.24, 1.24].forEach((x) => kit.tube(0.06, 0.06, 1.24, x, 0.5, 1.06, dark, 7));
    kit.part('above');
    windowAt(kit, 0, 0.86, 0.74, 0.44, 0.5, dark);
    galleryOf(kit, 0.52, 0.74, 2.5, 0.4, '#8a5c34', dark, 11);
    kit.part('top');
    kit.tileRoof(3.3, 2.8, 0.95, 1.9, 0.5, 1.68, tile);
    kit.beam([-0.95, 2.66, 0], [0.95, 2.66, 0], 0.13, '#2f3838');
    [-1, 1].forEach((side) => kit.beam([side * 0.9, 2.66, 0], [side * 1.14, 2.86, 0], 0.09, '#c98f33'));
  },
  // 흰 펠트를 두른 둥근 천막집
  'cabin 우즈베키스탄'(kit) {
    const [felt, red, gold, wood] = ['#f1e8d6', '#b8332b', '#e8a02e', '#8a4a2c'];
    kit.tube(1.55, 1.6, 0.1, 0, -0.06, 0, '#c9a877', 20);
    doorBy(kit, 0, 0.05, 1.36, 0.56, 0.84, '#2f7fa8', wood);
    [[-0.13, 0.22], [0.13, 0.22], [-0.13, 0.55], [0.13, 0.55]].forEach(([x, y]) => kit.box(0.17, 0.2, 0.03, x, y, 1.42, gold));
    kit.box(0.7, 0.03, 0.5, 0, 0.03, 1.5, red);
    kit.box(0.5, 0.035, 0.34, 0, 0.03, 1.5, gold);
    kit.part('each');
    kit.tube(1.38, 1.4, 1.05, 0, 0.04, 0, felt, 20);
    // 무늬를 짜 넣은 띠
    [0.16, 0.86].forEach((y, row) => {
      kit.tube(1.415, 1.415, 0.17, 0, y, 0, red, 20);
      for (let i = 0; i < 22; i += 1) kit.within([Math.sin(i * 0.2856) * 1.41, y + 0.03, Math.cos(i * 0.2856) * 1.41], i * 0.2856, 1, () => kit.box(0.12, 0.11, 0.04, 0, 0, 0, (i + row) % 2 ? gold : felt));
    });
    [1.1, -1.1, 2.3, -2.3].forEach((a) => windowAt(kit, Math.sin(a) * 1.39, 0.4, Math.cos(a) * 1.39, 0.34, 0.32, wood, a));
    kit.part('above');
    kit.tube(1.46, 1.46, 0.08, 0, 0, 0, wood, 20);
    windowAt(kit, 0, 0.38, 1.4, 0.44, 0.36, wood);
    kit.part('top');
    kit.spun([[1.48, 0], [1.3, 0.34], [0.86, 0.68], [0.42, 0.86], [0.3, 0.9]], 0, 1.06, 0, felt, 20, 10);
    kit.tube(1.5, 1.5, 0.08, 0, 1.03, 0, red, 20);
    for (let i = 0; i < 8; i += 1) kit.beam([Math.sin(i * 0.785) * 1.44, 1.12, Math.cos(i * 0.785) * 1.44], [Math.sin(i * 0.785) * 0.84, 1.77, Math.cos(i * 0.785) * 0.84], 0.07, i % 2 ? red : '#2f7fa8');
    kit.tube(0.32, 0.34, 0.09, 0, 1.93, 0, wood, 14);
    kit.tube(0.25, 0.25, 0.1, 0, 1.935, 0, LAMP, 12);
    [0, Math.PI / 2].forEach((a) => kit.beam([Math.sin(a) * 0.32, 2.02, Math.cos(a) * 0.32], [-Math.sin(a) * 0.32, 2.02, -Math.cos(a) * 0.32], 0.05, wood));
  },
  // 거울 조각과 흰 무늬로 꾸민 둥근 흙집
  'cabin 인도'(kit) {
    const [mud, white, blue] = ['#c8794a', '#f6eedd', '#2f6f9f'];
    kit.tube(1.55, 1.62, 0.22, 0, -0.1, 0, '#b0683f', 20);
    kit.tube(1.56, 1.56, 0.05, 0, 0.08, 0, white, 20);
    doorBy(kit, 0, 0.12, 1.2, 0.54, 0.84, blue, white);
    [-0.52, 0.52].forEach((x) => kit.box(0.09, 0.7, 0.05, x, 0.2, 1.12, white));
    potBy(kit, 1.3, 0.72, 0.8, '#c05f35', 0.1);
    potBy(kit, 1.1, 1.02, 0.62, '#a8492f', 0.1);
    kit.part('each');
    kit.tube(1.18, 1.26, 1.1, 0, 0.1, 0, mud, 20);
    // 지그재그 무늬와 거울
    for (let i = 0; i < 24; i += 1) {
      const [a, b] = [i * 0.2618, (i + 1) * 0.2618];
      const at = (angle, y) => [Math.sin(angle) * 1.24, y, Math.cos(angle) * 1.24];
      if (Math.abs(Math.sin(a + 0.13)) > 0.34 || Math.cos(a) < 0) kit.beam(at(a, i % 2 ? 0.34 : 0.5), at(b, i % 2 ? 0.5 : 0.34), 0.045, white);
      kit.ball(0.04, ...at(a + 0.13, 0.98), i % 2 ? '#e8b94a' : white, 5);
    }
    [1.25, -1.25, 2.5, -2.5].forEach((a) => windowAt(kit, Math.sin(a) * 1.21, 0.58, Math.cos(a) * 1.21, 0.32, 0.28, blue, a));
    kit.part('above');
    kit.tube(1.34, 1.34, 0.08, 0, 0.06, 0, white, 20);
    windowAt(kit, 0, 0.5, 1.22, 0.4, 0.34, blue);
    kit.part('top');
    kit.tube(0.06, 1.72, 1.34, 0, 1.08, 0, speckle(STRAW), 18);
    [[1.42, 1.32], [0.98, 1.67], [0.54, 2.01]].forEach(([r, y]) => kit.tube(r - 0.03, r, 0.04, 0, y, 0, '#a07c3c', 18));
    kit.tube(0.05, 0.15, 0.24, 0, 2.36, 0, '#a07c3c', 8);
  },
  // 하늘빛 벽에 무늬를 그리고 둥근 지붕을 얹은 나일강 상류의 집
  'cabin 이집트'(kit) {
    const [sky, white, sun, red] = ['#6fb7d6', '#f6f1e4', '#f0b84a', '#c8583a'];
    kit.box(2.9, 0.5, 2.2, 0, -0.42, 0, '#cdae7c');
    kit.box(2.3, 0.24, 0.34, 0, 0.06, 1.06, white);
    kit.box(0.7, 0.26, 0.36, 0, 0.055, 1.06, '#cdae7c');
    kit.archWall(0.98, 1.24, 0.14, 0.56, 0.96, white, '#24608f', 0, 0.08, 0.92);
    [-0.62, 0.62].forEach((x) => kit.box(0.16, 1.3, 0.16, x, 0.08, 0.98, sun));
    for (let i = 0; i < 3; i += 1) kit.box(0.7 - i * 0.2, 0.12, 0.14, 0, 1.32 + i * 0.12, 0.98, i % 2 ? red : white);
    kit.part('each');
    kit.box(2.56, 1.26, 1.86, 0, 0.08, 0, sky);
    kit.box(2.6, 0.3, 1.9, 0, 0.08, 0, white);
    kit.box(2.6, 0.06, 1.9, 0, 0.38, 0, sun);
    // 벽에 그린 세모와 해
    for (let i = 0; i < 9; i += 1) [-1, 1].forEach((side) => kit.within([side * 1.3, 0.12, (i - 4) * 0.2], (side * Math.PI) / 2, 1, () => kit.triangles([-0.08, 0, 0.02, 0.08, 0, 0.02, 0, 0.2, 0.02], i % 2 ? red : '#24608f')));
    [-0.94, 0.94].forEach((x) => {
      windowAt(kit, x, 0.66, 0.94, 0.32, 0.36, white);
      kit.add(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 12).rotateX(Math.PI / 2), sun, x, 1.18, 0.94);
    });
    [-1, 1].forEach((side) => windowAt(kit, side * 1.29, 0.66, 0, 0.36, 0.36, white, (side * Math.PI) / 2));
    kit.part('above');
    windowAt(kit, 0, 0.6, 0.94, 0.42, 0.42, white);
    kit.part('top');
    deckBy(kit, 2.7, 2, 1.34, white, '#e2cda2', 0.2, 'step');
    kit.tube(0.78, 0.82, 0.14, 0, 1.4, -0.1, white, 18);
    domeBy(kit, 0.78, 0, 1.52, -0.1, sky, 0.95);
    kit.tube(0.02, 0.05, 0.3, 0, 2.22, -0.1, sun, 6);
  },
  // 굵은 이엉을 얹고 용마루에 붓꽃을 심은 목골집
  'cabin 프랑스'(kit) {
    const [plaster, timber] = ['#f4ead2', '#7a5236'];
    kit.box(2.9, 0.5, 2.2, 0, -0.42, 0, '#b3a88f');
    doorBy(kit, 0.42, 0.08, 0.96, 0.54, 0.9, '#3f6f9f', timber);
    kit.box(2.5, 0.26, 1.92, 0, 0.06, 0, '#c9b89a');
    [-1.2, -1].forEach((x, i) => kit.ball(0.2 - i * 0.03, x - 0.1, 0.2, 1.05 + i * 0.12, i ? '#7f6fc0' : '#8a7fd0', 7));
    kit.part('each');
    kit.box(2.44, 1.2, 1.86, 0, 0.08, 0, plaster);
    [-1.2, -0.96, -0.72, -0.48, 0, 0.84, 1.02, 1.2].forEach((x) => [-1, 1].forEach((side) => kit.box(0.07, 1.14, 0.06, x, 0.1, side * 0.94, timber)));
    [-0.9, -0.45, 0, 0.45, 0.9].forEach((z) => [-1, 1].forEach((side) => kit.box(0.06, 1.14, 0.07, side * 1.23, 0.1, z, timber)));
    [0.32, 1.18].forEach((y) => kit.box(2.52, 0.08, 1.94, 0, y, 0, timber));
    windowAt(kit, -0.42, 0.52, 0.95, 0.56, 0.42, timber);
    flowersOn(kit, -0.42, 0.38, 1.05, 0.62, ['#c8443a', '#f2a0b8']);
    windowAt(kit, 1.24, 0.52, 0.2, 0.44, 0.42, timber, Math.PI / 2);
    kit.part('above');
    windowAt(kit, 0.42, 0.52, 0.95, 0.46, 0.42, timber);
    kit.part('top');
    kit.cover(3.24, 2.9, (x, z) => 1.42 * Math.max(1 - Math.max(Math.abs(z) / 1.45, (Math.abs(x) - 1.02) / 0.7, 0) ** 1.12, 0), 0.24, 1.3, speckle(['#a98d5c', '#9c8050', '#b59a68', '#8f7547']), 22, 16);
    kit.beam([-1, 2.72, 0], [1, 2.72, 0], 0.15, '#7d6643');
    for (let i = 0; i < 11; i += 1) {
      kit.beam([-0.95 + i * 0.19, 2.76, 0], [-0.95 + i * 0.19 + (i % 2 ? 0.05 : -0.05), 2.95, 0], 0.03, '#5f9450');
      if (i % 2) kit.ball(0.045, -0.9 + i * 0.19, 2.97, 0, '#7f6fc0', 5);
    }
    // 이엉 사이로 난 작은 창
    kit.box(0.5, 0.46, 0.5, -0.4, 1.72, 0.72, plaster);
    windowAt(kit, -0.4, 1.78, 0.98, 0.3, 0.3, timber);
    kit.within([-0.4, 0, 0.7], 0, 1, () => thatchBy(kit, 0.86, 0.9, 0.26, 2.2, ['#a98d5c', '#9c8050', '#b59a68'], 2.4, 0.14));
    kit.box(0.36, 1.2, 0.36, 0.86, 1.9, -0.34, '#b5694a');
    kit.box(0.44, 0.1, 0.44, 0.86, 3.08, -0.34, '#8c4a36');
  },
  // 호수에 띄운 갈대 섬 위의 갈대집
  'cabin 페루'(kit) {
    const [rope, red, teal] = ['#a98543', '#c8323c', '#2f8f8a'];
    kit.tube(1.6, 1.66, 0.2, 0, -0.12, 0, speckle(REED), 16);
    kit.box(0.58, 0.84, 0.05, 0.2, 0.08, 0.9, red);
    [0.24, 0.46, 0.68].forEach((y, i) => kit.box(0.6, 0.07, 0.06, 0.2, y, 0.905, i % 2 ? '#f0c65c' : teal));
    // 해를 엮은 장식
    kit.tube(0.05, 0.05, 1.5, -1.3, 0.05, 0.95, rope, 6);
    kit.add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 12).rotateX(Math.PI / 2), '#e6cc7c', -1.3, 1.62, 0.95);
    for (let i = 0; i < 8; i += 1) kit.beam([-1.3 + Math.cos(i * 0.785) * 0.2, 1.62 + Math.sin(i * 0.785) * 0.2, 0.95], [-1.3 + Math.cos(i * 0.785) * 0.34, 1.62 + Math.sin(i * 0.785) * 0.34, 0.95], 0.04, rope);
    [[1.2, 0.95], [1.38, 0.72]].forEach(([x, z], i) => kit.beam([x, 0.06, z], [x - 0.1, 0.36 + i * 0.1, z + 0.1], 0.13, '#7fae62'));
    kit.part('each');
    kit.box(2.1, 1.02, 1.66, 0, 0.08, 0, '#c9a94e');
    for (let i = 0; i < 14; i += 1) [-1, 1].forEach((side) => kit.tube(0.075, 0.075, 1.02, -0.98 + i * 0.15, 0.08, side * 0.83, REED[i % 3], 6));
    for (let i = 0; i < 11; i += 1) [-1, 1].forEach((side) => kit.tube(0.075, 0.075, 1.02, side * 1.05, 0.08, -0.75 + i * 0.15, REED[(i + 1) % 3], 6));
    [0.3, 0.8].forEach((y) => kit.box(2.3, 0.05, 1.86, 0, y, 0, rope));
    windowAt(kit, -0.62, 0.44, 0.9, 0.36, 0.34, rope);
    windowAt(kit, 1.12, 0.44, 0, 0.36, 0.34, rope, Math.PI / 2);
    kit.part('above');
    windowAt(kit, 0.24, 0.44, 0.9, 0.36, 0.34, rope);
    kit.part('top');
    gable(kit, 2.9, 2.6, 1.36, 1.1, '#d9bb62', '#c9a94e', [2.1, 1.7, 1]);
    for (let i = 0; i < 12; i += 1) [-1, 1].forEach((side) => kit.beam([-1.36 + i * 0.247, 1.1, side * 1.3], [-1.36 + i * 0.247, 2.48, side * 0.01], 0.07, REED[i % 3]));
    kit.beam([-1.45, 2.5, 0], [1.45, 2.5, 0], 0.16, rope);
    [-1.45, 1.45].forEach((x) => [-1, 1].forEach((side) => kit.beam([x, 2.4, 0], [x, 2.84, side * 0.22], 0.06, '#e6cc7c')));
  },
  // 앞에 흔들의자를 둔 개척지의 통나무집
  'cabin 미국'(kit) {
    HOME_MODELS.cabin(kit);
    kit.part('ground');
    kit.box(2.6, 0.08, 0.62, 0, 0, 1.36, '#9c6b38');
    [-1.2, 1.2].forEach((x) => kit.box(0.1, 1.2, 0.1, x, 0.06, 1.6, '#8a5c34'));
    prism(kit, [[1.76, 1.18], [1.02, 1.42], [1.02, 1.34], [1.76, 1.1]], 1.36, () => '#7f5a3a');
    // 흔들의자
    kit.box(0.34, 0.05, 0.3, -0.75, 0.3, 1.38, '#c99a62');
    kit.box(0.34, 0.42, 0.05, -0.75, 0.32, 1.24, '#c99a62');
    [-0.9, -0.6].forEach((x) => {
      kit.beam([x, 0.1, 1.18], [x, 0.1, 1.6], 0.045, '#6b4c34');
      [1.26, 1.5].forEach((z) => kit.box(0.04, 0.22, 0.04, x, 0.1, z, '#6b4c34'));
    });
    // 벽에 기대 쌓은 장작과 문 위의 별
    for (let i = 0; i < 6; i += 1) kit.add(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 7).rotateX(Math.PI / 2), (x, y, z) => (Math.abs(z) > 0.19 ? '#e0bd86' : '#a9763f'), 1.05 + (i % 3) * 0.16 + (i > 2 ? 0.08 : 0) - 0.1, 0.16 + Math.floor(i / 3) * 0.14, 1.34);
    for (let i = 0; i < 5; i += 1) kit.beam([0.45, 1.24, 1.13], [0.45 + Math.sin(i * 1.257) * 0.13, 1.24 + Math.cos(i * 1.257) * 0.13, 1.13], 0.05, '#b8332b');
  },
  // 레이스처럼 깎은 창틀의 통나무집
  'cabin 러시아'(kit) {
    const [wood, white, blue] = [['#8a5634', '#7a4a2c', '#96603a'], '#f6efe0', '#3f7fc4'];
    kit.box(2.7, 0.5, 2.2, 0, -0.42, 0, '#8d8f8f');
    doorBy(kit, 0.72, 0.08, 1.04, 0.5, 0.92, blue, white);
    kit.box(0.8, 0.1, 0.44, 0.72, -0.02, 1.32, '#8a5c34');
    // 사모바르를 올린 작은 탁자
    kit.tube(0.2, 0.2, 0.05, -1.22, 0.34, 1.16, '#c99a62', 10);
    kit.tube(0.04, 0.06, 0.34, -1.22, 0, 1.16, '#6b4c34', 6);
    kit.spun([[0.05, 0], [0.1, 0.06], [0.12, 0.18], [0.07, 0.26], [0.03, 0.32]], -1.22, 0.39, 1.16, '#e0a83a', 9, 7);
    const lacy = (x, y, z, turn = 0) => {
      windowAt(kit, x, y, z, 0.36, 0.44, white, turn);
      kit.within([x, y, z], turn, 1, () => {
        kit.triangles([-0.32, 0.52, 0.06, 0.32, 0.52, 0.06, 0, 0.78, 0.06], blue);
        kit.box(0.66, 0.06, 0.12, 0, 0.5, 0.02, white);
        kit.box(0.6, 0.07, 0.12, 0, -0.14, 0.02, white);
        [-1, 1].forEach((side) => kit.box(0.12, 0.44, 0.05, side * 0.3, 0, 0.03, blue));
        kit.ball(0.04, 0, 0.6, 0.08, white, 6);
      });
    };
    kit.part('each');
    logsBy(kit, 2.4, 2, 6, 0.04, wood);
    [-0.78, -0.02].forEach((x) => lacy(x, 0.46, 1.04));
    [-1, 1].forEach((side) => lacy(side * 1.24, 0.46, 0, (side * Math.PI) / 2));
    kit.part('above');
    lacy(0.74, 0.46, 1.04);
    kit.box(2.62, 0.1, 2.2, 0, 0, 0, white);
    kit.part('top');
    gable(kit, 2.98, 2.72, 1.5, 1.42, '#4f7f5f', '#8a5634', [2.3, 1.94, 1.3]);
    // 처마에 단 레이스 판
    [-1, 1].forEach((side) => {
      for (let i = 0; i < 13; i += 1) kit.within([(i - 6) * 0.235, 1.3, side * 1.37], side > 0 ? 0 : Math.PI, 1, () => kit.triangles([-0.11, 0.06, 0, 0, -0.1, 0, 0.11, 0.06, 0], white));
      kit.beam([-1.5, 1.38, side * 1.36], [1.5, 1.38, side * 1.36], 0.07, white);
      [-1, 1].forEach((hand) => kit.beam([hand * 1.5, 1.36, side * 1.36], [hand * 1.5, 2.92, 0], 0.08, white));
    });
    [-1, 1].forEach((side) => windowAt(kit, side * 1.17, 1.76, 0, 0.32, 0.36, white, (side * Math.PI) / 2));
    kit.beam([-1.5, 2.96, 0], [1.66, 2.96, 0], 0.1, '#7a4a2c');
    kit.beam([1.6, 2.96, 0], [1.72, 3.24, 0], 0.11, blue);
    kit.box(0.34, 1.1, 0.34, -0.6, 2.1, -0.5, white);
    kit.box(0.42, 0.08, 0.42, -0.6, 3.18, -0.5, '#8c4a36');
  },
  // 까만 나무 뼈대와 하얀 벽
  'cabin 영국'(kit) {
    const [white, black, brick] = ['#f6f0e2', '#2f2a28', '#a5523c'];
    kit.box(2.8, 0.5, 2.2, 0, -0.42, 0, '#8d8577');
    kit.box(2.42, 0.3, 1.86, 0, 0.06, 0, brick);
    doorBy(kit, 0.5, 0.08, 0.96, 0.54, 0.9, '#23563f', black);
    [[-1.1, 1.12], [-0.72, 1.18], [1.18, 1.1]].forEach(([x, z], i) => {
      kit.ball(0.19, x, 0.16, z, '#4f8250', 7);
      [0, 1, 2].forEach((k) => kit.ball(0.05, x + Math.sin(k * 2.1 + i) * 0.14, 0.28, z + Math.cos(k * 2.1 + i) * 0.14, i % 2 ? '#f2a0b8' : '#c8443a', 5));
    });
    kit.part('each');
    kit.box(2.44, 1.2, 1.88, 0, 0.08, 0, white);
    [-1.2, -0.72, -0.05, 1, 1.2].forEach((x) => kit.box(0.09, 1.2, 0.07, x, 0.08, 0.95, black));
    [-1.2, -0.4, 0.4, 1.2].forEach((x) => kit.box(0.09, 1.2, 0.07, x, 0.08, -0.95, black));
    [-0.92, -0.3, 0.3, 0.92].forEach((z) => [-1, 1].forEach((side) => kit.box(0.07, 1.2, 0.09, side * 1.23, 0.08, z, black)));
    [0.34, 0.8, 1.2].forEach((y) => kit.box(2.5, 0.08, 1.94, 0, y, 0, black));
    [-1, 1].forEach((side) => {
      kit.beam([-1.16, 0.4, side * 0.96], [-0.76, 1.2, side * 0.96], 0.07, black);
      [-1, 1].forEach((hand) => kit.beam([side * 1.24, 0.4, hand * 0.88], [side * 1.24, 1.2, hand * 0.36], 0.07, black));
    });
    windowAt(kit, -0.38, 0.5, 0.96, 0.5, 0.44, black);
    [-1, 1].forEach((side) => windowAt(kit, side * 1.24, 0.5, 0, 0.42, 0.42, black, (side * Math.PI) / 2));
    kit.part('above');
    windowAt(kit, 0.5, 0.5, 0.96, 0.5, 0.44, black);
    kit.box(2.62, 0.12, 2.06, 0, -0.02, 0, black);
    kit.part('top');
    gable(kit, 2.9, 2.6, 1.5, 1.32, '#8c4a36', white, [2.44, 1.88, 1.2]);
    // 앞으로 난 작은 박공
    kit.within([-0.42, 0, 0.62], Math.PI / 2, 1, () => gable(kit, 1.36, 1.36, 0.92, 1.42, '#8c4a36', white, [1.1, 1, 1.3]));
    windowAt(kit, -0.42, 1.52, 1.18, 0.34, 0.34, black);
    [-1, 1].forEach((side) => kit.beam([-0.42 + side * 0.56, 1.42, 1.2], [-0.42, 2.18, 1.2], 0.07, black));
    [-1, 1].forEach((side) => [-1, 1].forEach((hand) => kit.beam([side * 1.24, 1.38, hand * 0.9], [side * 1.24, 2.62, 0], 0.08, black)));
    [0.72, 0.98].forEach((x) => kit.box(0.2, 1.5, 0.3, x, 1.95, -0.36, brick));
    kit.box(0.56, 0.12, 0.42, 0.85, 3.4, -0.36, '#7a3a2a');
  },
  // 돌 위에 나무를 얹고 발코니마다 꽃을 단 산골 집
  'cabin 이탈리아'(kit) {
    const [wood, dark, plaster] = ['#a5683c', '#6b4326', '#f4eee0'];
    kit.box(2.8, 0.5, 2.3, 0, -0.42, 0, '#9b9a94');
    kit.box(2.46, 0.9, 1.92, 0, 0, 0, plaster);
    doorBy(kit, 0.62, 0.06, 0.98, 0.54, 0.84, '#7a4d2b', dark);
    shutterBy(kit, -0.56, 0.3, 0.98, 0.36, 0.38, dark, '#3f7f5a');
    [-1, 1].forEach((side) => windowAt(kit, side * 1.24, 0.3, 0, 0.36, 0.36, dark, (side * Math.PI) / 2));
    kit.box(0.5, 0.36, 0.24, -1.2, 0, 1.16, '#a5a6a5');
    kit.box(0.4, 0.04, 0.16, -1.2, 0.34, 1.16, '#4fb4d8');
    kit.part('each');
    kit.box(2.5, 0.88, 1.96, 0, 0.86, 0, wood);
    for (let i = 0; i < 5; i += 1) kit.box(2.56, 0.03, 2.02, 0, 0.92 + i * 0.17, 0, dark);
    galleryOf(kit, 0.9, 1, 2.7, 0.34, '#8a5c34', dark, 13);
    [-0.72, 0, 0.72].forEach((x) => flowersOn(kit, x, 1.12, 1.4, 0.6, ['#d8372a', '#f2718c']));
    [-0.66, 0.66].forEach((x) => shutterBy(kit, x, 1.2, 0.99, 0.32, 0.4, dark, '#3f7f5a'));
    [-1, 1].forEach((side) => windowAt(kit, side * 1.26, 1.16, 0, 0.38, 0.38, dark, (side * Math.PI) / 2));
    kit.part('top');
    kit.within([0, 0, 0], Math.PI / 2, 1, () => gable(kit, 2.96, 3.24, 0.86, 1.72, '#7b7a76', wood, [1.96, 2.5, 1.66]));
    for (let i = 0; i < 12; i += 1) kit.ball(0.08, (i % 2 ? 1 : -1) * (0.3 + (i % 6) * 0.2), 1.76 + 0.86 * (1 - (0.3 + (i % 6) * 0.2) / 1.62), -1.2 + Math.floor(i / 2) * 0.48, i % 3 ? '#a5a6a5' : '#8f9294', 5);
    windowAt(kit, 0, 1.92, 1, 0.34, 0.3, dark);
    kit.box(0.34, 0.9, 0.34, 0.7, 2.1, -0.5, plaster);
    kit.box(0.46, 0.08, 0.46, 0.7, 3.02, -0.5, '#7b7a76');
  },
  // 기둥 위에 띄우고 넓은 베란다를 두른 집
  'cabin 호주'(kit) {
    const [board, trim, roof, green] = ['#dfe6d2', '#f8f5ea', '#9fb0b4', '#5f7f6a'];
    [-1.2, 0, 1.2].forEach((x) => [-0.95, 0.1, 1.15].forEach((z) => kit.box(0.11, 0.62, 0.11, x, -0.14, z, trim)));
    for (let i = 0; i < 11; i += 1) [1, -1].forEach((s) => kit.beam([-1.2 + i * 0.22, 0, 1.13], [-1.2 + i * 0.22 + s * 0.2, 0.42, 1.13], 0.025, trim));
    kit.box(2.62, 0.09, 2.4, 0, 0.46, 0.08, '#b98449');
    for (let i = 0; i < 4; i += 1) kit.box(0.62, 0.07, 0.17, 0, 0.06 + i * 0.12, 1.74 - i * 0.13, trim);
    doorBy(kit, 0, 0.55, 0.62, 0.5, 0.86, green, trim);
    kit.part('each');
    kit.box(2.3, 1.18, 1.5, 0, 0.52, -0.16, board);
    for (let i = 0; i < 7; i += 1) kit.box(2.34, 0.02, 1.54, 0, 0.62 + i * 0.15, -0.16, '#c3ccb4');
    [-0.74, 0.74].forEach((x) => shutterBy(kit, x, 0.84, 0.6, 0.3, 0.46, trim, green));
    [-1, 1].forEach((side) => windowAt(kit, side * 1.16, 0.84, -0.16, 0.44, 0.44, trim, (side * Math.PI) / 2));
    [-1.24, -0.42, 0.42, 1.24].forEach((x) => kit.box(0.08, 1.16, 0.08, x, 0.54, 1.2, trim));
    [-0.83, 0.83].forEach((x) => {
      kit.box(0.76, 0.05, 0.05, x, 0.92, 1.2, trim);
      for (let i = 0; i < 6; i += 1) kit.box(0.035, 0.36, 0.035, x - 0.31 + i * 0.125, 0.56, 1.2, trim);
    });
    [-1.24, -0.42, 0.42, 1.24].forEach((x) => [-1, 1].forEach((s) => Math.abs(x + s * 0.2) < 1.3 && kit.beam([x, 1.42, 1.2], [x + s * 0.2, 1.66, 1.2], 0.04, trim)));
    kit.part('above');
    kit.box(2.62, 0.08, 2.4, 0, 0.46, 0.08, '#b98449');
    windowAt(kit, 0, 0.84, 0.6, 0.4, 0.5, trim);
    kit.part('top');
    hipBy(kit, 3, 2.9, 0.98, 1.1, 1.76, roof, trim, '#8597a0');
  },
  // 물이 차도 걱정 없게 기둥 위에 높이 올린 집
  'cabin 캄보디아'(kit) {
    const [wood, dark, tile] = ['#b57a48', '#6b4326', '#d9782e'];
    [-1.05, 0, 1.05].forEach((x) => [-0.78, 0.78].forEach((z) => kit.tube(0.075, 0.09, 1.16, x, -0.12, z, dark, 7)));
    kit.box(2.5, 0.1, 2, 0, 0.98, 0, dark);
    for (let i = 0; i < 7; i += 1) kit.box(0.5, 0.06, 0.16, 0.5, 0.08 + i * 0.14, 1.72 - i * 0.12, wood);
    [0.24, 0.76].forEach((x) => kit.beam([x, 0, 1.78], [x, 1.02, 0.94], 0.06, dark));
    doorBy(kit, 0.5, 1.08, 0.76, 0.46, 0.76, '#8c3f22', dark);
    // 기둥 사이의 해먹과 물항아리
    for (let i = 0; i < 8; i += 1) {
      const [a, b] = [i / 8, (i + 1) / 8];
      const sag = (k) => 0.72 - 0.34 * Math.sin(k * Math.PI);
      kit.beam([mix(-1.02, -0.04, a), sag(a), 0.3], [mix(-1.02, -0.04, b), sag(b), 0.3], 0.13, i % 2 ? '#c8323c' : '#f0c65c');
    }
    potBy(kit, 1.3, 1, 0.95, '#8a4a2c');
    kit.part('each');
    kit.box(2.2, 0.98, 1.5, 0, 1.06, 0, wood);
    for (let i = 0; i < 12; i += 1) [-1, 1].forEach((side) => kit.box(0.03, 0.98, 0.04, -1 + i * 0.18, 1.06, side * 0.755, '#94602f'));
    postsBy(kit, 2.2, 1.5, 0.98, 1.06, 0.1, dark, 3, 2);
    shutterBy(kit, -0.52, 1.32, 0.77, 0.4, 0.42, dark, '#3f7f8a');
    [-1, 1].forEach((side) => windowAt(kit, side * 1.11, 1.32, 0, 0.44, 0.42, dark, (side * Math.PI) / 2));
    kit.part('above');
    windowAt(kit, 0.5, 1.32, 0.77, 0.4, 0.42, dark);
    kit.box(2.4, 0.08, 1.7, 0, 1.02, 0, dark);
    kit.part('top');
    gable(kit, 2.9, 2.5, 0.62, 1.98, '#c8692a', dark, [2.2, 1.5, 1.9]);
    gable(kit, 2.5, 1.6, 1.16, 2.24, tile, wood, [1.96, 1.1, 2.1]);
    [-1.26, 1.26].forEach((x) => {
      kit.beam([x, 3.38, 0], [x + Math.sign(x) * 0.16, 3.72, 0], 0.07, '#e8b94a');
      [-1, 1].forEach((side) => kit.beam([x, 2.26, side * 0.8], [x + Math.sign(x) * 0.12, 2.46, side * 0.98], 0.06, '#e8b94a'));
    });
  },
  // 야자잎을 엮어 바람이 솔솔 드는 집
  'cabin 아랍에미리트'(kit) {
    const [wood, rope, red] = ['#8a6a4a', '#b99a6a', '#8a2f3c'];
    const PALM = ['#c2a56a', '#b3955a', '#d0b67c', '#a88a50'];
    kit.tube(1.6, 1.66, 0.12, 0, -0.08, 0, '#e2cda2', 18);
    kit.box(0.9, 0.03, 0.62, 0, 0.04, 1.24, red);
    kit.box(0.66, 0.035, 0.4, 0, 0.04, 1.24, '#f3efe4');
    // 커피 주전자와 방석
    kit.spun([[0.07, 0], [0.09, 0.08], [0.05, 0.17], [0.06, 0.21], [0.001, 0.28]], 0, 0.07, 1.24, '#e0b04c', 9, 7);
    [-0.62, 0.62].forEach((x) => kit.box(0.26, 0.12, 0.3, x, 0.04, 1.2, '#2f6f4a'));
    kit.box(0.54, 0.84, 0.06, 0, 0.05, 0.83, '#3a2b24');
    [-0.2, 0.2].forEach((x) => kit.box(0.16, 0.82, 0.05, x, 0.06, 0.87, red));
    kit.part('each');
    kit.box(2.3, 1.04, 1.6, 0, 0.04, 0, '#b3955a');
    for (let i = 0; i < 20; i += 1) [-1, 1].forEach((side) => (side < 0 || Math.abs(-1.1 + i * 0.116) > 0.3) && kit.box(0.09, 1.04, 0.07, -1.1 + i * 0.116, 0.04, side * 0.81, PALM[i % 4]));
    for (let i = 0; i < 14; i += 1) [-1, 1].forEach((side) => kit.box(0.07, 1.04, 0.09, side * 1.16, 0.04, -0.75 + i * 0.116, PALM[(i + 2) % 4]));
    [0.3, 0.78].forEach((y) => [-1, 1].forEach((side) => {
      kit.box(0.84, 0.05, 0.05, side * 0.74, y, 0.86, rope);
      kit.box(0.05, 0.05, 1.7, side * 1.2, y, 0, rope);
    }));
    kit.box(2.4, 0.05, 0.05, 0, 0.5, -0.86, rope);
    postsBy(kit, 2.36, 1.66, 1.1, 0.02, 0.1, wood, 2, 2);
    [-0.74, 0.74].forEach((x) => windowAt(kit, x, 0.44, 0.86, 0.32, 0.26, wood));
    kit.part('above');
    windowAt(kit, 0, 0.4, 0.86, 0.36, 0.34, wood);
    kit.part('top');
    gable(kit, 2.86, 2.36, 0.78, 1.08, '#b3955a', '#a88a50', [2.3, 1.6, 0.98]);
    for (let i = 0; i < 16; i += 1) [-1, 1].forEach((side) => kit.beam([-1.36 + i * 0.181, 1.04, side * 1.22], [-1.36 + i * 0.181, 1.9, side * 0.02], 0.065, PALM[i % 4]));
    kit.beam([-1.46, 1.92, 0], [1.46, 1.92, 0], 0.11, wood);
    for (let i = 0; i < 9; i += 1) kit.beam([-1.3 + i * 0.32, 1.92, 0], [-1.3 + i * 0.32 + (i % 2 ? 0.1 : -0.1), 2.14, 0], 0.045, '#7f8f4a');
  },
});

/* ---------- 돌집 ---------- */

Object.assign(HOME_MODELS, {
  // 구멍 숭숭 난 검은 돌벽, 바람에 날리지 않게 줄로 묶은 지붕
  'stone 대한민국'(kit) {
    const basalt = ['#4f5356', '#5b5f62', '#45494c', '#666a6c'];
    kit.box(2.9, 0.5, 2.2, 0, -0.42, 0, '#5f6365');
    doorBy(kit, 0.1, 0.08, 0.96, 0.56, 0.86, '#a9763f', '#6b4c34');
    // 정낭: 구멍 뚫린 돌기둥에 걸친 나무 셋
    [[-1.42, 0.95], [-0.62, 1.42]].forEach(([x, z]) => kit.box(0.2, 0.74, 0.18, x, -0.02, z, basalt[1], 0.5));
    [0.16, 0.36, 0.56].forEach((y) => kit.beam([-1.42, y, 0.95], [-0.62, y, 1.42], 0.065, '#a9763f'));
    // 감귤나무 한 그루
    kit.tube(0.04, 0.05, 0.4, 1.36, 0, 1, '#6b4c34', 6);
    kit.ball(0.27, 1.36, 0.56, 1, '#3f7a45', 8);
    for (let i = 0; i < 8; i += 1) kit.ball(0.055, 1.36 + Math.sin(i * 2.4) * 0.24, 0.42 + (i % 4) * 0.1, 1 + Math.cos(i * 2.4) * 0.24, '#f09a2e', 5);
    kit.part('each');
    stonesBy(kit, 2.5, 1.86, 1.14, 0.06, basalt, 5, 5, 3);
    [-0.74, 0.86].forEach((x) => windowAt(kit, x, 0.46, 0.97, 0.38, 0.42, '#8a5c34'));
    [-1, 1].forEach((side) => windowAt(kit, side * 1.27, 0.46, 0, 0.42, 0.42, '#8a5c34', (side * Math.PI) / 2));
    kit.part('above');
    windowAt(kit, 0.1, 0.46, 0.97, 0.42, 0.44, '#8a5c34');
    kit.part('top');
    const [w, d, h] = [3.2, 2.6, 0.72];
    const roofAt = (x, z) => 1.18 + h * Math.max(1 - (((Math.abs(x) / (w / 2)) ** 4 + (Math.abs(z) / (d / 2)) ** 4) ** 0.25) ** 2.6, -0.16);
    thatchBy(kit, w, d, h, 1.18, ['#c9a85e', '#bb994f', '#d6b76e', '#ad8c47'], 2.6);
    // 바둑판처럼 얽은 줄
    const rope = (at) => { for (let i = 0; i < 10; i += 1) kit.beam([at(i / 10)[0], roofAt(...at(i / 10)) + 0.02, at(i / 10)[1]], [at((i + 1) / 10)[0], roofAt(...at((i + 1) / 10)) + 0.02, at((i + 1) / 10)[1]], 0.035, '#8f7440'); };
    [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].forEach((x) => rope((k) => [x, (k - 0.5) * d]));
    [-0.9, -0.45, 0, 0.45, 0.9].forEach((z) => rope((k) => [(k - 0.5) * w, z]));
  },
  // 아래는 바둑판무늬 타일, 위는 하얀 회벽
  'stone 일본'(kit) {
    const [white, tile, dark] = ['#f4f1e8', '#3a424d', '#2f3640'];
    kit.box(2.8, 0.5, 2.3, 0, -0.42, 0, '#8f9294');
    kit.box(0.9, 1.04, 0.16, 0, 0.06, 0.98, '#d9d5ca');
    doorBy(kit, 0, 0.06, 1.06, 0.6, 0.86, dark, '#7d8288');
    [-0.15, 0.15].forEach((x) => kit.box(0.05, 0.8, 0.03, x, 0.09, 1.115, '#7d8288'));
    kit.box(0.7, 0.1, 0.3, 0, -0.02, 1.26, '#a5a6a5');
    // 아래쪽 바둑판 타일
    kit.box(2.44, 0.56, 1.94, 0, 0.06, 0, tile);
    const lines = (long, x, z, turn) => kit.within([x, 0.06, z], turn, 1, () => {
      const n = Math.round(long / 0.24);
      for (let i = 0; i < n; i += 1) [-1, 1].forEach((side) => kit.beam([((i + 0.5) / n - 0.5) * long - side * 0.12, 0.02, 0], [((i + 0.5) / n - 0.5) * long + side * 0.12, 0.27, 0], 0.035, white));
      for (let i = 0; i < n; i += 1) [-1, 1].forEach((side) => kit.beam([((i + 0.5) / n - 0.5) * long - side * 0.12, 0.27, 0], [((i + 0.5) / n - 0.5) * long + side * 0.12, 0.54, 0], 0.035, white));
    });
    [[2.4, 0, 0.98, 0], [2.4, 0, -0.98, Math.PI], [1.9, 1.23, 0, Math.PI / 2], [1.9, -1.23, 0, -Math.PI / 2]].forEach((side) => lines(...side));
    kit.part('each');
    kit.box(2.36, 1.42, 1.86, 0, 0.06, 0, white);
    kit.box(2.46, 0.1, 1.96, 0, 1.36, 0, '#d9d5ca');
    // 두꺼운 여닫이 덧문
    const vault = (x, y, z, turn = 0) => {
      windowAt(kit, x, y, z, 0.32, 0.36, dark, turn);
      kit.within([x, y, z], turn, 1, () => [-1, 1].forEach((side) => {
        kit.box(0.24, 0.5, 0.12, side * 0.34, -0.06, 0.03, dark);
        kit.box(0.18, 0.42, 0.13, side * 0.34, -0.02, 0.035, white);
      }));
    };
    [-0.78, 0.78].forEach((x) => vault(x, 0.8, 0.94));
    [-1, 1].forEach((side) => vault(side * 1.19, 0.8, 0, (side * Math.PI) / 2));
    kit.part('above');
    vault(0, 0.5, 0.94);
    kit.part('top');
    kit.tileRoof(3, 2.6, 0.92, 2.5, 0.08, 1.48, tile);
    kit.beam([-1.25, 2.42, 0], [1.25, 2.42, 0], 0.18, dark);
    [-1.25, 1.25].forEach((x) => {
      kit.box(0.12, 0.34, 0.3, x, 2.32, 0, dark);
      kit.ball(0.07, x, 2.46, 0.16, '#d9d5ca', 6);
    });
  },
  // 흰 벽에 층층이 높아지는 담, 거울 같은 연못이 어울리는 집
  'stone 중국'(kit) {
    const [white, tile, grey] = ['#f3f1ea', '#343c3f', '#9a9c9e'];
    kit.box(2.9, 0.5, 2.3, 0, -0.42, 0, '#a5a6a5');
    kit.box(1, 1.12, 0.16, 0, 0.06, 0.98, grey);
    doorBy(kit, 0, 0.06, 1.05, 0.56, 0.84, '#2f2a28', '#77797b');
    kit.tileRoof(1.3, 0.5, 0.14, 0.9, 0.1, 1.2, tile);
    [-0.13, 0.13].forEach((x) => kit.ball(0.035, x, 0.5, 1.14, '#e0b04c', 6));
    [-0.62, 0.62].forEach((x) => kit.ball(0.1, x, 1.02, 1.08, '#d8372a', 7));
    [-0.62, 0.62].forEach((x) => kit.tube(0.035, 0.035, 0.18, x, 0.93, 1.08, LAMP, 6));
    kit.part('each');
    kit.box(2.4, 1.42, 1.9, 0, 0.06, 0, white);
    kit.box(2.44, 0.18, 1.94, 0, 0.06, 0, grey);
    [-0.86, 0.86].forEach((x) => windowAt(kit, x, 0.86, 0.95, 0.28, 0.32, tile));
    [-1, 1].forEach((side) => [-0.45, 0.45].forEach((z) => windowAt(kit, side * 1.21, 0.86, z, 0.26, 0.3, tile, (side * Math.PI) / 2)));
    kit.part('above');
    windowAt(kit, 0, 0.6, 0.95, 0.5, 0.44, tile);
    kit.box(2.48, 0.07, 1.98, 0, 0.02, 0, tile);
    kit.part('top');
    gable(kit, 2.5, 2.2, 0.72, 1.5, tile, white, [2.3, 1.86, 1.36]);
    // 말머리처럼 층진 양쪽 담
    [-1.26, 1.26].forEach((x) => [[2.3, 0.2, 0], [1.42, 0.52, 0], [0.62, 0.86, 0]].forEach(([long, up]) => {
      kit.box(0.16, up + 0.14, long, x, 1.4, 0, white);
      kit.box(0.3, 0.07, long + 0.14, x, 1.54 + up, 0, tile);
      [-1, 1].forEach((side) => kit.beam([x, 1.6 + up, side * (long / 2 - 0.02)], [x, 1.74 + up, side * (long / 2 + 0.12)], 0.08, tile));
    }));
  },
  // 앞에 깎은 나무 기둥을 세운 서늘한 툇마루
  'stone 우즈베키스탄'(kit) {
    const [clay, pale, blue, wood] = ['#d3ac72', '#e8cc98', '#2f9fae', '#8a4f2c'];
    kit.box(3, 0.5, 2.5, 0, -0.4, 0.05, '#b39b74');
    kit.box(2.7, 0.12, 0.72, 0, 0.06, 0.92, '#c9a877');
    doorBy(kit, 0, 0.16, 0.6, 0.52, 0.86, '#6b4c34', blue);
    kit.box(0.76, 0.04, 0.5, -0.82, 0.18, 0.92, '#b8332b');
    kit.box(0.6, 0.045, 0.34, -0.82, 0.18, 0.92, '#f0c65c');
    potBy(kit, 1.18, 1.14, 0.7, '#2f7fa8', 0.16);
    kit.part('each');
    stonesBy(kit, 2.6, 1.56, 1.3, 0.08, [clay, '#c9a067', '#dbb67e', '#cfa66d'], 6, 6, 5);
    [-0.86, 0.86].forEach((x) => windowAt(kit, x, 0.5, 0.8, 0.42, 0.46, blue));
    [-1, 1].forEach((side) => windowAt(kit, side * 1.32, 0.52, 0, 0.42, 0.42, blue, (side * Math.PI) / 2));
    [-1.22, -0.42, 0.42, 1.22].forEach((x) => {
      kit.tube(0.08, 0.11, 0.18, x, 0.16, 1.18, '#a5a6a5', 8);
      kit.spun([[0.04, 0], [0.09, 0.12], [0.055, 0.3], [0.05, 0.72], [0.1, 0.86], [0.14, 0.96]], x, 0.32, 1.18, wood, 8, 9);
    });
    kit.box(2.72, 0.12, 0.62, 0, 1.28, 0.98, wood);
    kit.part('above');
    windowAt(kit, 0, 0.5, 0.8, 0.44, 0.5, blue);
    kit.box(2.72, 0.08, 0.66, 0, 0.06, 0.98, '#c9a877');
    kit.part('top');
    kit.box(2.86, 0.12, 2.36, 0, 1.38, 0.22, pale);
    for (let i = 0; i < 12; i += 1) kit.box(0.12, 0.12, 0.04, (i - 5.5) * 0.235, 1.38, 1.41, i % 2 ? blue : '#24608f');
    deckBy(kit, 2.76, 2.2, 1.5, clay, '#e2c48e', 0.2);
    // 지붕에 말리는 살구와 멜론
    kit.box(0.8, 0.04, 0.56, 0.6, 1.58, 0.1, '#8a6a4a');
    for (let i = 0; i < 12; i += 1) kit.ball(0.05, 0.3 + (i % 4) * 0.2, 1.64, -0.08 + Math.floor(i / 4) * 0.18, '#f09a3e', 5);
    [[-0.7, 0.3], [-0.95, 0], [-0.6, -0.2]].forEach(([x, z]) => kit.add(new THREE.SphereGeometry(0.13, 8, 6).scale(1.3, 1, 1), '#d9c24a', x, 1.68, z));
  },
  // 벌집 창과 내민 창이 줄지은 분홍 도시의 집
  'stone 인도'(kit) {
    const [pink, white, deep] = ['#d9866c', '#fbf3e6', '#b8604a'];
    kit.box(2.9, 0.5, 2.3, 0, -0.42, 0, '#c9b09a');
    kit.archWall(0.94, 1.18, 0.14, 0.58, 0.96, white, '#2f6f9f', 0, 0.06, 0.96);
    [-0.13, 0.13].forEach((x) => kit.ball(0.035, x, 0.5, 1.06, '#e8b94a', 6));
    [[-1.2, 1.12], [1.2, 1.12]].forEach(([x, z]) => {
      potBy(kit, x, z, 0.72, '#a8492f');
      kit.ball(0.14, x, 0.44, z, '#f09a2e', 6);
    });
    kit.part('each');
    kit.box(2.5, 1.32, 1.94, 0, 0.06, 0, pink);
    [0.06, 1.26].forEach((y) => kit.box(2.58, 0.08, 2.02, 0, y, 0, white));
    // 내민 창
    const bay = (x, y, z, turn = 0) => kit.within([x, y, z], turn, 1, () => {
      kit.tube(0.27, 0.08, 0.2, 0, -0.2, 0.02, white, 8);
      kit.tube(0.27, 0.27, 0.46, 0, 0, 0.02, pink, 8);
      [-0.62, 0, 0.62].forEach((a) => kit.within([Math.sin(a) * 0.26, 0.08, 0.02 + Math.cos(a) * 0.26], a, 1, () => {
        kit.box(0.17, 0.32, 0.04, 0, 0, 0, white);
        kit.box(0.11, 0.26, 0.06, 0, 0.03, 0, LAMP);
      }));
      kit.tube(0.33, 0.33, 0.05, 0, 0.46, 0.02, white, 10);
      domeBy(kit, 0.25, 0, 0.5, 0.02, white, 0.9);
      kit.ball(0.03, 0, 0.75, 0.02, '#e8b94a', 5);
    });
    [-0.84, 0.84].forEach((x) => bay(x, 0.5, 0.98));
    [-1, 1].forEach((side) => bay(side * 1.26, 0.5, 0, (side * Math.PI) / 2));
    for (let i = 0; i < 5; i += 1) kit.box(0.05, 1.12, 0.03, (i - 2) * 0.62, 0.14, -0.98, white);
    kit.part('above');
    windowAt(kit, 0, 0.42, 0.98, 0.44, 0.56, white);
    kit.part('top');
    deckBy(kit, 2.66, 2.1, 1.36, pink, '#e8b8a0', 0.26);
    for (let i = 0; i < 9; i += 1) kit.box(0.13, 0.17, 0.03, (i - 4) * 0.28, 1.41, 1.06, white);
    [[-1.18, 0.9], [1.18, 0.9], [-1.18, -0.9], [1.18, -0.9]].forEach(([x, z]) => {
      kit.tube(0.14, 0.15, 0.34, x, 1.4, z, white, 8);
      domeBy(kit, 0.16, x, 1.74, z, deep, 1);
    });
    for (let i = 0; i < 6; i += 1) kit.tube(0.035, 0.035, 0.5, Math.cos(i * 1.047) * 0.36, 1.42, Math.sin(i * 1.047) * 0.36, white, 6);
    kit.tube(0.48, 0.5, 0.07, 0, 1.92, 0, deep, 12);
    domeBy(kit, 0.42, 0, 1.98, 0, white, 1);
    kit.ball(0.05, 0, 2.44, 0, '#e8b94a', 6);
  },
  // 석회암 벽에 나무 격자창을 내밀고, 옆에 비둘기 탑을 둔 집
  'stone 이집트'(kit) {
    const [lime, pale, wood] = ['#dcc08c', '#efdcb0', '#7a4d2b'];
    kit.box(2.9, 0.5, 2.3, 0, -0.42, 0, '#b99c6a');
    kit.box(0.92, 1.1, 0.14, 0.42, 0.06, 0.98, pale);
    doorBy(kit, 0.42, 0.06, 1.05, 0.54, 0.86, '#2f8f8a', wood);
    kit.triangles([0.02, 1.16, 1.06, 0.82, 1.16, 1.06, 0.42, 1.36, 1.06], '#b8492f');
    [[-1.3, 1.06, 0.8], [-1.05, 1.22, 0.62]].forEach(([x, z, k]) => potBy(kit, x, z, k));
    kit.part('each');
    stonesBy(kit, 2.5, 1.94, 1.36, 0.06, [lime, '#d2b47e', '#e4cb9a', '#d8ba86'], 4, 4, 9);
    // 밖이 보이지만 안은 안 보이는 격자창
    const lattice = (x, y, z, turn = 0) => kit.within([x, y, z], turn, 1, () => {
      kit.box(0.62, 0.62, 0.28, 0, 0, 0.1, wood);
      kit.box(0.5, 0.46, 0.3, 0, 0.09, 0.1, LAMP);
      [-0.18, -0.06, 0.06, 0.18].forEach((at) => kit.box(0.03, 0.5, 0.31, at, 0.07, 0.1, wood));
      [0.16, 0.28, 0.4].forEach((at) => kit.box(0.54, 0.03, 0.31, 0, at, 0.1, wood));
      kit.box(0.7, 0.06, 0.36, 0, 0.62, 0.1, wood);
      prism(kit, [[0.24, 0], [-0.04, 0], [-0.04, -0.22]], 0.26, () => wood);
    });
    lattice(-0.6, 0.52, 0.98);
    [-1, 1].forEach((side) => windowAt(kit, side * 1.27, 0.62, 0.3, 0.36, 0.42, wood, (side * Math.PI) / 2));
    kit.part('above');
    lattice(0.5, 0.52, 0.98);
    kit.box(2.62, 0.08, 2.06, 0, 0.02, 0, pale);
    kit.part('top');
    deckBy(kit, 2.64, 2.08, 1.42, pale, '#d9b98a', 0.24, 'step');
    kit.tube(0.2, 0.4, 1.2, -0.72, 1.46, -0.42, '#e4cb9a', 10);
    domeBy(kit, 0.2, -0.72, 2.64, -0.42, '#f3efe4', 1.2);
    for (let row = 0; row < 3; row += 1) for (let i = 0; i < 8; i += 1) kit.within([-0.72 + Math.sin(i * 0.785 + row * 0.39) * (0.38 - row * 0.055), 1.74 + row * 0.28, -0.42 + Math.cos(i * 0.785 + row * 0.39) * (0.38 - row * 0.055)], i * 0.785 + row * 0.39, 1, () => kit.box(0.08, 0.1, 0.03, 0, 0, 0, '#5f4129'));
    kit.box(0.74, 0.05, 0.5, 0.66, 1.5, -0.2, '#c8443a');
    kit.box(0.74, 0.06, 0.12, 0.66, 1.5, -0.2, '#f0c65c');
  },
  // 꿀빛 돌벽과 라벤더빛 덧문
  'stone 프랑스'(kit) {
    const [frame, shutter, tile] = ['#e8dcc4', '#8f93c8', '#cf7d4f'];
    kit.box(2.9, 0.5, 2.3, 0, -0.42, 0, '#b3a88f');
    kit.box(0.84, 1.08, 0.14, 0.1, 0.06, 0.99, frame);
    doorBy(kit, 0.1, 0.06, 1.05, 0.54, 0.88, shutter, frame);
    // 라벤더 두 줄과 올리브 항아리
    for (let i = 0; i < 9; i += 1) {
      const [x, z] = [-1.42 + (i % 3) * 0.24, 1.02 + Math.floor(i / 3) * 0.17];
      kit.ball(0.09, x, 0.08, z, '#7f9a6a', 5);
      [-0.04, 0.04].forEach((at) => kit.beam([x + at, 0.1, z], [x + at * 2, 0.34, z], 0.045, i % 2 ? '#8a6fc4' : '#9f86d6'));
    }
    potBy(kit, 1.18, 1.14, 0.8, '#b5694a');
    kit.ball(0.17, 1.18, 0.5, 1.14, '#8fa57a', 7);
    kit.part('each');
    stonesBy(kit, 2.5, 1.94, 1.34, 0.06, ['#d8c094', '#e2cfa8', '#c9ae80', '#dbc59c'], 6, 5, 2);
    shutterBy(kit, -0.72, 0.52, 1, 0.34, 0.52, frame, shutter);
    shutterBy(kit, 0.88, 0.52, 1, 0.26, 0.52, frame, shutter);
    [-1, 1].forEach((side) => shutterBy(kit, side * 1.28, 0.52, 0, 0.32, 0.48, frame, shutter, (side * Math.PI) / 2));
    kit.part('above');
    shutterBy(kit, 0.1, 0.52, 1, 0.3, 0.5, frame, shutter);
    kit.part('top');
    ribGable(kit, 3, 2.64, 0.72, 1.44, tile, '#b9683f', '#dbc59c', [2.46, 1.94, 1.3], 13);
    kit.box(0.4, 0.86, 0.4, 0.8, 1.66, -0.4, '#d8c094');
    kit.box(0.5, 0.1, 0.5, 0.8, 2.5, -0.4, tile);
  },
  // 아래는 빈틈없는 잉카의 돌, 위는 하얀 벽에 파란 발코니
  'stone 페루'(kit) {
    const [white, blue, tile] = ['#f4eee0', '#2f6fae', '#b8603c'];
    kit.box(2.9, 0.5, 2.3, 0, -0.42, 0, '#77797b');
    stonesBy(kit, 2.56, 2, 0.66, 0.04, ['#8f9294', '#a5a6a5', '#7f8284', '#9a9b98'], 3, 5, 8);
    // 위가 좁은 잉카의 문
    const slab = (half, high, z, color, narrow) => kit.triangles([-half, 0.06, z, half, 0.06, z, half * narrow, 0.06 + high, z, -half, 0.06, z, half * narrow, 0.06 + high, z, -half * narrow, 0.06 + high, z], color);
    kit.box(0.74, 0.98, 0.14, 0, 0.06, 0.98, '#a5a6a5');
    slab(0.34, 0.9, 1.06, '#5f6365', 0.76);
    slab(0.28, 0.82, 1.07, blue, 0.76);
    kit.box(0.86, 0.14, 0.18, 0, 1, 0.99, '#b5b4af');
    [[-1.24, 1.08], [1.28, 1.02]].forEach(([x, z], i) => {
      potBy(kit, x, z, 0.8, i ? '#c8583a' : '#2f8f8a');
      kit.ball(0.13, x, 0.46, z, '#5f9450', 6);
      kit.ball(0.06, x, 0.6, z + 0.03, '#d8372a', 5);
    });
    kit.part('each');
    kit.box(2.42, 1.4, 1.88, 0, 0.04, 0, white);
    kit.box(2.5, 0.08, 1.96, 0, 1.36, 0, '#d9cfba');
    [-0.78, 0.78].forEach((x) => windowAt(kit, x, 0.78, 0.95, 0.38, 0.42, blue));
    [-1, 1].forEach((side) => windowAt(kit, side * 1.22, 0.78, 0, 0.42, 0.4, blue, (side * Math.PI) / 2));
    kit.part('above');
    windowAt(kit, 0, 0.42, 0.95, 0.5, 0.66, blue);
    galleryOf(kit, 0.3, 0.94, 2.1, 0.3, blue, '#24578c', 10);
    kit.part('top');
    ribGable(kit, 3, 2.66, 0.94, 1.48, tile, '#9c4c2e', white, [2.4, 1.88, 1.36], 13);
    // 복을 부르는 황소 한 쌍
    [-0.16, 0.16].forEach((x) => {
      kit.add(new THREE.SphereGeometry(0.1, 8, 6).scale(0.8, 0.9, 1.5), '#c8583a', x, 2.66, 0);
      kit.ball(0.055, x, 2.74, 0.15, '#c8583a', 6);
      [-1, 1].forEach((side) => kit.beam([x + side * 0.03, 2.78, 0.16], [x + side * 0.07, 2.87, 0.17], 0.02, '#f4eee0'));
      [-0.08, 0.08].forEach((z) => kit.box(0.09, 0.1, 0.03, x, 2.5, z, '#a8452c'));
    });
    kit.beam([0, 2.5, -0.02], [0, 2.92, -0.02], 0.035, '#e8b94a');
    kit.beam([-0.09, 2.8, -0.02], [0.09, 2.8, -0.02], 0.035, '#e8b94a');
  },
  // 모서리를 둥글린 흙벽을 층층이 쌓고 사다리를 걸친 집
  'stone 미국'(kit) {
    const [clay, dark, teal, wood] = ['#cc8f62', '#b57a50', '#2f8f9a', '#8a5c34'];
    kit.box(2.9, 0.5, 2.3, 0, -0.42, 0, '#b98a5e');
    doorBy(kit, 0.2, 0.06, 0.96, 0.52, 0.86, teal, wood);
    // 말린 고추 타래와 선인장
    for (let i = 0; i < 8; i += 1) kit.ball(0.05, 0.66 + (i % 2) * 0.05, 1 - i * 0.075, 1, '#c8281e', 5);
    kit.tube(0.1, 0.11, 0.66, -1.36, 0, 1.02, '#5f8f4a', 8);
    kit.ball(0.1, -1.36, 0.66, 1.02, '#5f8f4a', 7);
    kit.beam([-1.36, 0.3, 1.02], [-1.14, 0.34, 1.02], 0.09, '#5f8f4a');
    kit.beam([-1.14, 0.3, 1.02], [-1.14, 0.56, 1.02], 0.09, '#5f8f4a');
    kit.ball(0.05, -1.36, 0.76, 1.02, '#f2718c', 5);
    kit.part('each');
    kit.box(2.44, 1.24, 1.88, 0, 0.06, 0, clay);
    [-1, 1].forEach((x) => [-1, 1].forEach((z) => kit.tube(0.14, 0.17, 1.24, x * 1.16, 0.06, z * 0.88, clay, 8)));
    for (let i = 0; i < 8; i += 1) kit.add(new THREE.CylinderGeometry(0.055, 0.055, 0.3, 7).rotateX(Math.PI / 2), wood, (i - 3.5) * 0.3, 1.14, 0.98);
    windowAt(kit, -0.6, 0.52, 0.96, 0.4, 0.4, teal);
    [-1, 1].forEach((side) => windowAt(kit, side * 1.23, 0.52, 0, 0.4, 0.4, teal, (side * Math.PI) / 2));
    kit.part('above');
    windowAt(kit, 0.44, 0.5, 0.96, 0.4, 0.42, teal);
    kit.part('top');
    deckBy(kit, 2.6, 2.04, 1.28, clay, dark, 0.2);
    [-1, 1].forEach((x) => [-1, 1].forEach((z) => kit.tube(0.13, 0.15, 0.26, x * 1.2, 1.26, z * 0.92, clay, 8)));
    // 지붕 위의 작은 방
    kit.box(1.3, 0.86, 1.2, -0.42, 1.32, -0.28, '#d39a6e');
    deckBy(kit, 1.42, 1.32, 2.14, '#d39a6e', dark, 0.14);
    windowAt(kit, -0.42, 1.62, 0.33, 0.32, 0.32, teal);
    [0.56, 0.84].forEach((x) => kit.beam([x, 1.34, 0.5], [x - 0.02, 2.62, -0.5 + 0.3], 0.05, wood));
    for (let i = 0; i < 6; i += 1) kit.beam([0.54, 1.5 + i * 0.18, 0.41 - i * 0.098], [0.84, 1.5 + i * 0.18, 0.41 - i * 0.098], 0.04, wood);
  },
  // 하얀 벽돌에 초록 지붕, 꼭대기에 작은 양파 지붕
  'stone 러시아'(kit) {
    const [white, red, green, gold] = ['#f4efe4', '#b5523e', '#4f8f6a', '#e8b94a'];
    kit.box(2.9, 0.5, 2.3, 0, -0.42, 0, '#8d8f8f');
    kit.archWall(0.94, 1.26, 0.16, 0.56, 0.98, red, '#3f6fae', 0, 0.06, 0.95);
    [-0.46, 0.46].forEach((x) => kit.spun([[0.05, 0], [0.09, 0.16], [0.05, 0.32], [0.09, 0.56], [0.05, 0.86], [0.09, 1.1]], x, 0.06, 1.14, white, 8, 10));
    kit.box(1, 0.1, 0.4, 0, -0.02, 1.24, '#a5a6a5');
    [[-1.22, 1.1], [1.22, 1.1]].forEach(([x, z]) => {
      kit.tube(0.02, 0.24, 0.7, x, 0.08, z, '#3f6f52', 8);
      kit.tube(0.02, 0.17, 0.4, x, 0.46, z, '#4a7d5d', 8);
    });
    kit.part('each');
    kit.box(2.46, 1.4, 1.9, 0, 0.06, 0, white);
    [0.06, 1.32].forEach((y) => kit.box(2.54, 0.1, 1.98, 0, y, 0, red));
    for (let i = 0; i < 4; i += 1) [-1, 1].forEach((x) => [-1, 1].forEach((z) => kit.box(0.2, 0.14, 0.2, x * 1.2, 0.22 + i * 0.29, z * 0.92, red)));
    // 뾰족하게 솟은 창 장식
    const crest = (x, y, z, turn = 0) => {
      windowAt(kit, x, y, z, 0.34, 0.48, red, turn);
      kit.within([x, y, z], turn, 1, () => {
        prism(kit, [[0.08, 0.52], [0.08, 0.6], [-0.02, 0.6], [-0.02, 0.52]], 0.3, () => white);
        kit.triangles([-0.28, 0.58, 0.07, 0.28, 0.58, 0.07, 0, 0.84, 0.07], red);
        kit.ball(0.04, 0, 0.67, 0.08, gold, 5);
      });
    };
    [-0.82, 0.82].forEach((x) => crest(x, 0.46, 0.96));
    [-1, 1].forEach((side) => crest(side * 1.24, 0.46, 0, (side * Math.PI) / 2));
    kit.part('above');
    crest(0, 0.46, 0.96);
    kit.part('top');
    hipBy(kit, 2.9, 2.44, 0.86, 0.8, 1.48, green, white);
    kit.tube(0.3, 0.34, 0.5, 0, 2.14, 0, white, 10);
    [0.785, 2.356, 3.927, 5.498].forEach((a) => kit.within([Math.sin(a) * 0.31, 2.28, Math.cos(a) * 0.31], a, 1, () => kit.box(0.12, 0.24, 0.03, 0, 0, 0, LAMP)));
    kit.tube(0.38, 0.38, 0.06, 0, 2.62, 0, gold, 12);
    domeBy(kit, 0.34, 0, 2.66, 0, (x, y, z) => (Math.floor((Math.atan2(z, x) / Math.PI + 1) * 8 + y * 4) % 2 ? '#3f6fae' : gold), 0.72, true);
    kit.tube(0.015, 0.03, 0.24, 0, 3.12, 0, gold, 6);
  },
  // 꿀빛 돌담에 가파른 돌지붕, 문가에 장미
  'stone 영국'(kit) {
    const [honey, frame, slab] = [['#d9bb82', '#cfae74', '#e2c894', '#c7a56a'], '#efe2c0', '#8f8468'];
    kit.box(2.9, 0.5, 2.3, 0, -0.42, 0, '#a5946f');
    kit.box(0.8, 1.06, 0.14, -0.1, 0.06, 0.99, frame);
    doorBy(kit, -0.1, 0.06, 1.05, 0.5, 0.86, '#3f6f8a', frame);
    prism(kit, [[1.36, 1.12], [0.98, 1.34], [0.98, 1.2], [1.36, 1.02]], 0.46, () => slab);
    // 문을 타고 오른 장미
    for (let i = 0; i < 16; i += 1) {
      const a = Math.PI * (i / 15);
      const [x, y] = [-0.1 - Math.cos(a) * 0.52, 0.2 + Math.sin(a) * 1.02];
      kit.ball(0.1, x, y, 1.08, '#5f8f50', 5);
      if (i % 2) kit.ball(0.055, x, y + 0.03, 1.16, i % 4 === 1 ? '#f2a0b8' : '#fbeef0', 5);
    }
    [-1.2, 1.1].forEach((x) => [0, 1, 2].forEach((i) => kit.ball(0.13 - i * 0.02, x + i * 0.17, 0.08, 1.16 + (i % 2) * 0.1, ['#b58be0', '#5f8f50', '#f2718c'][i], 6)));
    kit.part('each');
    stonesBy(kit, 2.5, 1.94, 1.34, 0.06, honey, 6, 5, 6);
    const mullion = (x, y, z, turn = 0) => {
      windowAt(kit, x, y, z, 0.52, 0.42, frame, turn);
      kit.within([x, y, z], turn, 1, () => [-0.09, 0.09].forEach((at) => kit.box(0.035, 0.42, 0.1, at, 0, 0, frame)));
    };
    [-0.82, 0.72].forEach((x) => mullion(x, 0.52, 1));
    [-1, 1].forEach((side) => mullion(side * 1.28, 0.52, 0, (side * Math.PI) / 2));
    kit.part('above');
    mullion(-0.05, 0.52, 1);
    kit.part('top');
    gable(kit, 2.8, 2.56, 1.56, 1.44, slab, honey[0], [2.46, 1.92, 1.3]);
    [0.36, 0.7, 1.04].forEach((k) => [-1, 1].forEach((side) => kit.beam([-1.4, 1.46 + 1.56 * (k / 1.56) + 0.01, side * 1.28 * (1 - k / 1.56)], [1.4, 1.46 + 1.56 * (k / 1.56) + 0.01, side * 1.28 * (1 - k / 1.56)], 0.035, '#7a7056')));
    [-0.62, 0.62].forEach((x) => {
      kit.within([x, 0, 0.66], Math.PI / 2, 1, () => gable(kit, 0.98, 0.84, 0.62, 1.96, slab, honey[2], [0.84, 0.66, 1.5]));
      windowAt(kit, x, 1.74, 1.09, 0.3, 0.3, frame);
    });
    [-1.14, 1.14].forEach((x) => {
      kit.box(0.34, 1.1, 0.34, x, 2.3, 0, honey[1]);
      kit.tube(0.08, 0.1, 0.2, x, 3.4, 0, '#b5694a', 8);
    });
  },
  // 회칠한 둥근 벽에 고깔 같은 돌지붕
  'stone 이탈리아'(kit) {
    const [white, greys] = ['#f8f4ea', ['#8f9294', '#a5a6a5', '#7f8284', '#97999a']];
    const cone = (x, z, r, h, y) => {
      for (let i = 0; i < 9; i += 1) kit.tube(r * (1 - (i + 0.86) / 9.4), r * (1 - i / 9.4), h / 9, x, y + (i * h) / 9, z, greys[(i * 3) % 4], 16);
      kit.tube(0.05, 0.08, 0.12, x, y + h - 0.02, z, white, 8);
      kit.ball(0.08, x, y + h + 0.16, z, white, 7);
    };
    kit.tube(1.6, 1.64, 0.14, 0, -0.08, 0, '#d3cfc3', 18);
    kit.box(0.76, 1.02, 0.36, 0.1, 0.06, 1.02, white);
    kit.triangles([-0.34, 1.06, 1.21, 0.54, 1.06, 1.21, 0.1, 1.44, 1.21], white);
    prism(kit, [[1.21, 1.06], [0.8, 1.06], [0.8, 1.12], [1.21, 1.12]], 0.3, () => white);
    doorBy(kit, 0.1, 0.06, 1.2, 0.44, 0.8, '#7a4d2b', '#d3cfc3');
    // 옆에 붙은 작은 방
    kit.tube(0.62, 0.66, 0.86, -0.98, 0.02, 0.5, white, 14);
    cone(-0.98, 0.5, 0.74, 0.9, 0.86);
    windowAt(kit, -1.16, 0.4, 1.12, 0.22, 0.26, '#b5b4af', -0.3);
    [[1.18, 1.04], [1.36, 0.78]].forEach(([x, z], i) => {
      potBy(kit, x, z, 0.72 - i * 0.12, '#b5694a');
      kit.ball(0.14, x, 0.44, z, i ? '#5f9450' : '#d8372a', 6);
    });
    kit.part('each');
    kit.tube(1.12, 1.18, 1.1, 0.16, 0.02, -0.16, white, 20);
    [1, 2.4, -2].forEach((a) => windowAt(kit, 0.16 + Math.sin(a) * 1.14, 0.46, -0.16 + Math.cos(a) * 1.14, 0.28, 0.32, '#b5b4af', a));
    kit.part('above');
    windowAt(kit, 0.16, 0.44, 0.98, 0.34, 0.36, '#b5b4af');
    kit.tube(1.2, 1.2, 0.07, 0.16, 0, -0.16, '#d3cfc3', 20);
    kit.part('top');
    cone(0.16, -0.16, 1.3, 1.74, 1.1);
    // 지붕에 하얗게 그린 표시
    kit.within([0.16 + 0, 1.72, 0.7], 0, 1, () => {
      kit.beam([0, -0.08, 0.02], [0, 0.26, -0.2], 0.05, white);
      kit.beam([-0.13, 0.1, -0.08], [0.13, 0.1, -0.08], 0.05, white);
    });
  },
  // 금빛 사암 벽에 빨간 골함석 지붕, 앞에는 넓은 그늘
  'stone 호주'(kit) {
    const [trim, red] = ['#f8f5ea', '#b0503a'];
    kit.box(3, 0.5, 2.6, 0, -0.42, 0.1, '#b08a5e');
    kit.box(2.7, 0.06, 0.74, 0, 0.06, 1.02, '#a9763f');
    doorBy(kit, 0, 0.1, 0.72, 0.52, 0.88, '#2f6f5a', trim);
    // 양털을 담는 우유통과 긴 의자
    kit.box(0.7, 0.05, 0.24, -0.82, 0.32, 0.94, '#8a5c34');
    [-1.1, -0.54].forEach((x) => kit.box(0.05, 0.24, 0.22, x, 0.1, 0.94, '#6b4c34'));
    kit.spun([[0.1, 0], [0.11, 0.2], [0.06, 0.28], [0.08, 0.34]], 1.02, 0.12, 0.94, '#c9d0d4', 9, 7);
    kit.part('each');
    stonesBy(kit, 2.5, 1.6, 1.32, 0.06, ['#d9b070', '#cfa460', '#e2bd82', '#c9985a'], 4, 4, 4);
    [-0.82, 0.82].forEach((x) => windowAt(kit, x, 0.44, 0.83, 0.4, 0.62, trim));
    [-1, 1].forEach((side) => windowAt(kit, side * 1.28, 0.48, -0.05, 0.4, 0.5, trim, (side * Math.PI) / 2));
    [-1.24, -0.42, 0.42, 1.24].forEach((x) => {
      kit.tube(0.045, 0.045, 1.08, x, 0.1, 1.32, trim, 7);
      [-1, 1].forEach((s) => Math.abs(x + s * 0.24) < 1.3 && kit.triangles(s > 0 ? [x, 0.94, 1.32, x + 0.26, 1.18, 1.32, x, 1.18, 1.32, x, 0.94, 1.32, x, 1.18, 1.32, x + 0.26, 1.18, 1.32] : [x, 0.94, 1.32, x, 1.18, 1.32, x - 0.26, 1.18, 1.32, x, 0.94, 1.32, x - 0.26, 1.18, 1.32, x, 1.18, 1.32], trim));
    });
    prism(kit, [[1.44, 1.14], [0.74, 1.42], [0.74, 1.34], [1.44, 1.06]], 1.4, () => red);
    kit.part('above');
    windowAt(kit, 0, 0.44, 0.83, 0.42, 0.62, trim);
    galleryOf(kit, 0.12, 0.8, 2.6, 0.5, '#a9763f', trim, 13);
    kit.part('top');
    hipBy(kit, 2.9, 2.1, 0.92, 1.24, 1.44, red, trim, '#94402f');
    [-0.9, 0.9].forEach((x) => {
      kit.box(0.3, 1, 0.3, x, 1.7, -0.34, '#cfa460');
      kit.box(0.4, 0.1, 0.4, x, 2.68, -0.34, '#e2bd82');
    });
  },
  // 붉은 돌벽에 겹겹이 얹은 뾰족지붕
  'stone 캄보디아'(kit) {
    const [stone, sand, tile, gold] = [['#a8583f', '#b8664a', '#984c36', '#ad6047'], '#d8b98a', '#d9782e', '#e8b94a'];
    kit.box(2.9, 0.5, 2.3, 0, -0.42, 0, '#8c4f3a');
    kit.box(1, 0.12, 0.5, 0, -0.02, 1.22, sand);
    kit.box(0.9, 1.08, 0.16, 0, 0.06, 0.99, sand);
    doorBy(kit, 0, 0.06, 1.07, 0.5, 0.82, '#6b2f22', '#c9a574');
    kit.triangles([-0.5, 1.14, 1.08, 0.5, 1.14, 1.08, 0, 1.62, 1.08], sand);
    kit.ball(0.09, 0, 1.3, 1.1, gold, 7);
    // 연꽃을 띄운 돌확
    [[-1.18, 1.12], [1.18, 1.12]].forEach(([x, z]) => {
      kit.tube(0.22, 0.15, 0.26, x, 0, z, sand, 10);
      kit.tube(0.18, 0.18, 0.02, x, 0.25, z, '#3f8f7a', 10);
      for (let i = 0; i < 5; i += 1) kit.beam([x, 0.27, z], [x + Math.sin(i * 1.257) * 0.09, 0.4, z + Math.cos(i * 1.257) * 0.09], 0.05, '#f2a0b8');
    });
    kit.part('each');
    stonesBy(kit, 2.46, 1.9, 1.3, 0.06, stone, 5, 5, 7);
    kit.box(2.56, 0.1, 2, 0, 1.28, 0, sand);
    // 돌로 깎은 창살
    const balusters = (x, y, z, turn = 0) => {
      windowAt(kit, x, y, z, 0.44, 0.46, sand, turn);
      kit.within([x, y, z], turn, 1, () => [-0.15, -0.05, 0.05, 0.15].forEach((at) => kit.spun([[0.03, 0], [0.045, 0.1], [0.028, 0.23], [0.045, 0.36], [0.03, 0.46]], at, 0, 0.06, sand, 6, 8)));
    };
    [-0.8, 0.8].forEach((x) => balusters(x, 0.5, 0.98));
    [-1, 1].forEach((side) => balusters(side * 1.26, 0.5, 0, (side * Math.PI) / 2));
    kit.part('above');
    balusters(0, 0.5, 0.98);
    kit.part('top');
    gable(kit, 2.9, 2.5, 0.56, 1.38, '#c8692a', sand, [2.46, 1.9, 1.28]);
    gable(kit, 2.44, 1.7, 0.96, 1.66, tile, sand, [2, 1.2, 1.5]);
    gable(kit, 1.7, 1.1, 0.82, 2.18, tile, sand, [1.4, 0.7, 1.9]);
    [[1.2, 2.62], [0.84, 3]].forEach(([x, y]) => [-1, 1].forEach((side) => kit.beam([side * x, y, 0], [side * (x + 0.16), y + 0.34, 0], 0.07, gold)));
    [-1, 1].forEach((side) => [-1, 1].forEach((hand) => kit.beam([side * 1.42, 1.4, hand * 1.2], [side * 1.54, 1.62, hand * 1.32], 0.08, gold)));
  },
  // 바람을 잡아 집 안으로 내려보내는 탑이 선 산호돌집
  'stone 아랍에미리트'(kit) {
    const [coral, pale, wood] = ['#e2cda2', '#f1e2c2', '#7a4d2b'];
    kit.box(2.9, 0.5, 2.3, 0, -0.42, 0, '#cdb48a');
    kit.box(0.94, 1.16, 0.14, 0.36, 0.06, 0.98, pale);
    doorBy(kit, 0.36, 0.06, 1.05, 0.58, 0.88, wood, '#9c6b38');
    [-0.17, 0, 0.17].forEach((x) => [0.2, 0.46, 0.72].forEach((y) => kit.ball(0.028, 0.36 + x, y, 1.12, '#e0b04c', 5)));
    // 문 앞의 대추야자
    kit.tube(0.05, 0.08, 1.1, -1.34, 0, 1.02, '#8a6a4a', 7);
    for (let i = 0; i < 8; i += 1) {
      const a = i * 0.785;
      kit.beam([-1.34, 1.1, 1.02], [-1.34 + Math.sin(a) * 0.24, 1.22, 1.02 + Math.cos(a) * 0.24], 0.055, '#5f8f50');
      kit.beam([-1.34 + Math.sin(a) * 0.24, 1.22, 1.02 + Math.cos(a) * 0.24], [-1.34 + Math.sin(a) * 0.42, 1.04, 1.02 + Math.cos(a) * 0.42], 0.045, '#6f9f5a');
    }
    [-0.09, 0.09].forEach((x) => kit.ball(0.06, -1.34 + x, 1.02, 1.1, '#c8762e', 5));
    kit.part('each');
    kit.box(2.44, 1.36, 1.88, 0, 0.06, 0, coral);
    for (let i = 0; i < 26; i += 1) {
      const side = i % 4;
      const [a, y] = [scatter(i * 3.1) - 0.5, 0.2 + scatter(i * 1.7) * 1.1];
      kit.box(side < 2 ? 0.16 : 0.03, 0.08, side < 2 ? 0.03 : 0.16, side < 2 ? a * 2.2 : (side === 2 ? 1 : -1) * 1.225, y, side < 2 ? (side ? 1 : -1) * 0.945 : a * 1.6, i % 3 ? '#d2ba8a' : pale);
    }
    [-0.72, 1].forEach((x) => kit.within([x, 0.44, 0.95], 0, 1, () => {
      kit.box(0.34, 0.6, 0.08, 0, 0, -0.01, pale);
      kit.box(0.22, 0.44, 0.1, 0, 0.06, 0, LAMP);
      [0.16, 0.3, 0.44].forEach((y) => kit.box(0.24, 0.04, 0.12, 0, y, 0, wood));
      kit.box(0.03, 0.46, 0.12, 0, 0.05, 0, wood);
    }));
    [-1, 1].forEach((side) => windowAt(kit, side * 1.23, 0.54, 0.2, 0.3, 0.46, wood, (side * Math.PI) / 2));
    kit.part('above');
    windowAt(kit, 0.36, 0.44, 0.95, 0.34, 0.5, wood);
    kit.part('top');
    deckBy(kit, 2.56, 2, 1.4, pale, '#dcc49a', 0.24, 'post');
    // 바람탑
    kit.box(0.86, 1.6, 0.86, -0.62, 1.42, -0.42, coral);
    kit.box(0.96, 0.08, 0.96, -0.62, 1.96, -0.42, pale);
    [0, 1, 2, 3].forEach((i) => kit.within([-0.62, 2.12, -0.42], (i * Math.PI) / 2, 1, () => {
      [-0.2, 0.2].forEach((x) => kit.box(0.24, 0.64, 0.04, x, 0, 0.42, '#5f4a34'));
      [-0.2, 0.2].forEach((x) => [0.2, 0.42].forEach((y) => kit.box(0.24, 0.035, 0.06, x, y, 0.42, pale)));
    }));
    kit.box(1, 0.1, 1, -0.62, 2.84, -0.42, pale);
    [2.2, 2.6].forEach((y) => {
      kit.beam([-1.22, y, -0.42], [-0.02, y, -0.42], 0.045, wood);
      kit.beam([-0.62, y, -1.02], [-0.62, y, 0.18], 0.045, wood);
    });
    [-1, 1].forEach((x) => [-1, 1].forEach((z) => kit.triangles([-0.62 + x * 0.44 - 0.08, 2.94, -0.42 + z * 0.44, -0.62 + x * 0.44 + 0.08, 2.94, -0.42 + z * 0.44, -0.62 + x * 0.44, 3.14, -0.42 + z * 0.44, -0.62 + x * 0.44 + 0.08, 2.94, -0.42 + z * 0.44, -0.62 + x * 0.44 - 0.08, 2.94, -0.42 + z * 0.44, -0.62 + x * 0.44, 3.14, -0.42 + z * 0.44], pale)));
  },
});

// 한 층의 높이와 한 층일 때의 높이. 차지하는 땅은 나무집, 돌집과 같다.
Object.entries({
  cabin: { 대한민국: [1.15, 2.3], 일본: [1.25, 2.5], 중국: [1.24, 3], 우즈베키스탄: [1.05, 2.3], 인도: [1.06, 2.8], 이집트: [1.3, 2.7], 프랑스: [1.2, 3.3], 페루: [1, 2.9], 미국: [1.35, 3.1], 러시아: [1.35, 3.3], 영국: [1.24, 3.5], 이탈리아: [0.88, 3.1], 호주: [1.2, 2.9], 캄보디아: [1.02, 3.8], 아랍에미리트: [1.04, 2.2] },
  stone: { 대한민국: [1.14, 2.1], 일본: [1.4, 2.7], 중국: [1.44, 2.5], 우즈베키스탄: [1.32, 1.9], 인도: [1.3, 2.6], 이집트: [1.38, 2.9], 프랑스: [1.36, 2.7], 페루: [1.42, 3], 미국: [1.24, 2.5], 러시아: [1.4, 3.4], 영국: [1.36, 3.6], 이탈리아: [1.1, 3.1], 호주: [1.34, 2.8], 캄보디아: [1.32, 3.4], 아랍에미리트: [1.38, 3.2] },
}).forEach(([kind, rows]) => Object.entries(rows).forEach(([land, [storey, tall]]) => {
  STOREY[`${kind} ${land}`] = storey;
  HOME_SIZE[`${kind} ${land}`] = { tall };
}));

/* ---------- 나라의 지붕 ---------- */

// 색을 조금 밝게(+)나 어둡게(-) 한다.
const toneOf = (color, k) => `#${new THREE.Color(color).offsetHSL(0, 0, k).getHexString()}`;

// 처마가 안으로 휜 박공지붕. 세모난 벽도 휜 모양 그대로 막는다.
function curvedRoof(kit, w, d, h, y, color, wall, [atticWide, atticDeep, bottom], lift = 0, bend = 1.22, thick = 0.09) {
  const heightOf = (x, z) => h * Math.max(1 - Math.abs(z) / (d / 2), 0) ** bend + lift * ((Math.abs(x) / (w / 2)) * (Math.abs(z) / (d / 2))) ** 4;
  kit.cover(w, d, heightOf, thick, y, color, 14, 12);
  const z = atticDeep / 2;
  const line = Array.from({ length: 9 }, (_, i) => z - (i / 8) * atticDeep).map((at) => [at, y + heightOf(0, at) - thick * 0.5]);
  prism(kit, [[z, bottom], ...line, [-z, bottom]], atticWide / 2, () => wall);
}
// 지붕 모양마다 얹는 법. w, d: 처마까지의 너비와 깊이, h: 용마루 높이, y: 처마 높이, attic: 지붕 밑을 채우는 벽(homes.js의 gable), look: STYLES의 값
// 받는 h는 원래 모형의 지붕 높이라, 굴뚝이나 간판과 맞게 크게 벗어나지 않는다.
const ROOFS = {
  // 기와: 휜 지붕면에 골을 넣고 용마루를 얹는다.
  tile(kit, w, d, h, y, attic, { tint, end, wall, lift }) {
    curvedRoof(kit, w + 0.1, d + 0.1, h, y, tint, wall, attic, lift * Math.min(w / 4, 0.8), 1.24);
    const ribs = Math.round(w / 0.36);
    for (let i = 0; i <= ribs; i += 1) [-1, 1].forEach((s) => {
      const x = (i / ribs - 0.5) * (w - 0.06);
      const at = (k) => [x, y + h * k ** 1.24 + 0.025, s * (1 - k) * (d / 2 + 0.03)];
      [[0.04, 0.5], [0.5, 1]].forEach(([a, b]) => kit.beam(at(a), at(b), 0.05, end));
    });
    kit.box(w + 0.02, 0.14, 0.17, 0, y + h - 0.02, 0, end);
    [-1, 1].forEach((s) => kit.box(0.13, 0.26, 0.2, s * (w / 2), y + h - 0.02, 0, end));
  },
  // 평평한 지붕에 하늘색 둥근 지붕
  dome(kit, w, d, h, y, [aw, ad, bottom], { wall, tint, end }) {
    const up = h > 1.2 ? 0.66 : 0.1; // 다락문이 있는 곳간은 벽을 더 올린다.
    kit.box(aw, y + up - bottom, ad, 0, bottom, 0, wall);
    deckBy(kit, w - 0.14, d - 0.14, y + up - 0.02, wall, toneOf(wall, 0.05), 0.2, w > 2 ? 'step' : '');
    kit.box(w - 0.1, 0.07, d - 0.1, 0, y + up - 0.05, 0, end);
    const r = Math.min(w, d) * 0.27;
    kit.tube(r * 1.02, r * 1.06, 0.16, 0, y + up + 0.04, 0, end, 14);
    domeBy(kit, r, 0, y + up + 0.2, 0, tint, 1.05);
    kit.tube(0.001, 0.035, 0.24, 0, y + up + 0.2 + r * 1.02, 0, LAMP, 6);
  },
  // 평평한 지붕에 낮은 담
  deck(kit, w, d, h, y, [aw, ad, bottom], { wall, tint, end, cloth }) {
    const up = h > 1.2 ? 0.66 : 0.1;
    kit.box(aw, y + up - bottom, ad, 0, bottom, 0, wall);
    deckBy(kit, w - 0.14, d - 0.14, y + up - 0.02, end, toneOf(tint, 0.04), 0.24, w > 2 ? 'step' : '');
    if (w < 2.4) return;
    // 지붕 위에 친 그늘막
    const [x, z] = [w * 0.24, -d * 0.12];
    [-0.42, 0.42].forEach((a) => [-0.3, 0.3].forEach((b) => kit.box(0.05, 0.62, 0.05, x + a, y + up, z + b, toneOf(end, -0.12))));
    for (let i = 0; i < 4; i += 1) kit.box(0.25, 0.05, 0.8, x - 0.375 + i * 0.25, y + up + 0.6, z, cloth[i % 2]);
  },
  // 가파른 지붕
  steep(kit, w, d, h, y, attic, { tint, end, wall }) {
    const high = Math.min(h * 1.3, h + 0.34);
    gableBy(kit, w, d, high, y, tint, wall, attic);
    kit.box(w + 0.02, 0.1, 0.14, 0, y + high - 0.04, 0, end);
    [-1, 1].forEach((x) => [-1, 1].forEach((s) => kit.beam([x * (w / 2 - 0.02), y - 0.05, s * (d / 2)], [x * (w / 2 - 0.02), y + high - 0.05, 0], 0.09, end)));
  },
  // 짚이나 갈대를 두껍게 이은 지붕
  straw(kit, w, d, h, y, attic) {
    curvedRoof(kit, w, d, h, y + 0.08, speckle(STRAW), STYLES.페루.wall, attic, 0, 0.92, 0.18);
    kit.beam([-w / 2 + 0.06, y + h + 0.1, 0], [w / 2 - 0.06, y + h + 0.1, 0], 0.16, '#a98543');
    const ribs = Math.round(w / 0.62);
    for (let i = 0; i <= ribs; i += 1) [-1, 1].forEach((s) => {
      const x = (i / ribs - 0.5) * (w - 0.2);
      kit.beam([x - 0.1 * s, y + h + 0.14, s * -0.2], [x + 0.1 * s, y + h + 0.14, s * 0.2], 0.05, '#8a5c34');
    });
  },
  // 두 번 꺾인 헛간 지붕
  barn(kit, w, d, h, y, [aw, ad, bottom], { tint, end, wall }) {
    const [z, top] = [d / 2, y + h * 1.12];
    const shell = [[z, y], [z * 0.62, y + h * 0.76], [0, top], [-z * 0.62, y + h * 0.76], [-z, y]];
    const a = ad / 2;
    const rise = y + h * 0.76 * clamp01((z - a) / (z * 0.38));
    prism(kit, [[a, bottom], [a, rise - 0.06], [Math.min(z * 0.62, a) - 0.01, y + h * 0.76 - 0.06], [0, top - 0.06], [-Math.min(z * 0.62, a) + 0.01, y + h * 0.76 - 0.06], [-a, rise - 0.06], [-a, bottom]], aw / 2, () => wall);
    shell.slice(1).forEach(([bz, by], i) => {
      const [az, ay] = shell[i];
      prism(kit, [[az, ay], [bz, by], [bz, by - 0.11], [az - 0.03 * Math.sign(az + bz), ay - 0.11]], w / 2, (side) => (side === 0 ? tint : end));
    });
  },
  // 완만한 골지붕. 둥근 기와나 골함석
  low(kit, w, d, h, y, [aw, ad, bottom], { tint, wall }) {
    const high = h * 0.78;
    gableBy(kit, w, d, high, y, tint, wall, [aw, ad, bottom]);
    const ribs = Math.round(w / 0.3);
    for (let i = 0; i <= ribs; i += 1) [-1, 1].forEach((s) => {
      const x = (i / ribs - 0.5) * (w - 0.08);
      kit.beam([x, y + 0.02, s * (d / 2 - 0.02)], [x, y + high + 0.02, 0], 0.06, toneOf(tint, i % 2 ? 0.05 : -0.05));
    });
    kit.beam([-w / 2, y + high + 0.02, 0], [w / 2, y + high + 0.02, 0], 0.13, toneOf(tint, 0.05));
  },
  // 두 겹으로 겹친 뾰족한 지붕
  khmer(kit, w, d, h, y, [aw, ad, bottom], { tint, end, wall }) {
    const gold = '#e8b94a';
    curvedRoof(kit, w, d, h * 0.86, y, tint, wall, [aw, ad, bottom], 0.05, 1.2, 0.09);
    if (w < 2.4) {
      [-1, 1].forEach((s) => kit.beam([s * (w / 2 - 0.05), y + h * 0.84, 0], [s * (w / 2 + 0.12), y + h * 0.84 + 0.26, 0], 0.06, gold));
      return;
    }
    curvedRoof(kit, w * 0.68, d * 0.72, h * 0.8, y + h * 0.42, toneOf(tint, 0.04), end, [w * 0.6, d * 0.4, y + h * 0.42], 0.04, 1.2, 0.09);
    [[w, y + h * 0.84], [w * 0.68, y + h * 1.2]].forEach(([wide, top]) => [-1, 1].forEach((s) => kit.beam([s * (wide / 2 - 0.06), top - 0.02, 0], [s * (wide / 2 + 0.14), top + 0.3, 0], 0.07, gold)));
  },
};
// kit.roofed를 비켜서 보통 박공지붕을 얹는다.
function gableBy(kit, ...rest) {
  const { roofed } = kit;
  kit.roofed = null;
  gable(kit, ...rest);
  kit.roofed = roofed;
}
const roofBy = (kit, land, w, d, h, y, attic) => ROOFS[STYLES[land].roof](kit, w, d, h, y, attic, STYLES[land]);

/* ---------- 일터 ---------- */

// 같은 일터도 벽과 지붕은 그 나라의 것이다. 모형에 칠한 색을 그 나라의 색으로 바꾸고(PAINTS), 박공지붕은 그 나라의 지붕으로 바꿔 얹는다.
// PAINTS: { 원래 색: [STYLES의 이름, 밝기] }
const GREYS = { '#a5a6a5': ['stone', 0], '#b5b4af': ['stone', 0.05], '#b4b3ae': ['stone', 0.05], '#969899': ['stone', -0.05], '#8a8b8c': ['stone', -0.09], '#8d8f8f': ['stone', -0.08], '#c0beb6': ['stone', 0.08], '#cfccc2': ['stone', 0.12], '#85878a': ['stone', -0.12], '#6f7070': ['stone', -0.2] };
const PAINTS = {
  forge: { ...GREYS, '#8a5c34': ['beam', 0], '#e6d3a4': ['cloth', 0, 1] },
  smithy: { '#a9614a': ['stone', 0], '#c98a6e': ['stone', 0.08], '#c0beb6': ['stone', 0.1], '#5a4a44': ['beam', 0] },
  carworks: { '#e6dcc4': ['wall', 0], '#c9b88f': ['beam', 0], '#8f6a4c': ['base', 0], '#4a5f6e': ['tint', 0], '#5f7a8c': ['tint', 0.06] },
  'carworks 1': { '#b5654a': ['stone', 0], '#96503a': ['stone', -0.1], '#e6dcc4': ['wall', 0], '#4a5f6e': ['tint', 0] },
  lumber: { '#6b4c34': ['beam', 0], '#5f4129': ['door', 0], '#8d8577': ['base', 0] },
  'lumber 1': { '#6b4c34': ['beam', 0], '#8d8577': ['base', 0] },
  quarry: GREYS,
  'quarry 1': GREYS,
  loom: { '#efe2c8': ['wall', 0], '#8a5c34': ['beam', 0], '#8d8577': ['base', 0], '#c8443a': ['cloth', 0, 0], '#3f7fc4': ['cloth', 0, 1], '#f0c65c': ['cloth', 0, 2] },
  'loom 1': { '#efe2c8': ['wall', 0], '#8a5c34': ['beam', 0], '#8d8577': ['base', 0], '#c8443a': ['cloth', 0, 0], '#3f7fc4': ['cloth', 0, 1], '#f0c65c': ['cloth', 0, 2] },
  depot: { '#b98449': ['wall', 0], '#a9763f': ['wall', -0.04], '#8a5c34': ['wall', -0.14], '#6b4c34': ['beam', 0], '#c99a62': ['door', 0] },
  harbor: { '#b98449': ['wall', 0], '#a9763f': ['wall', -0.04], '#8a5c34': ['wall', -0.14], '#6b4c34': ['beam', 0], '#c99a62': ['door', 0] },
  airport: { '#b98449': ['wall', 0], '#a9763f': ['wall', -0.04], '#8a5c34': ['wall', -0.14], '#6b4c34': ['beam', 0], '#c99a62': ['door', 0], '#8d8577': ['base', 0] },
  'airport 1': { '#efe2c8': ['wall', 0], '#4a5360': ['beam', 0], '#8d8577': ['base', 0] },
  well: { ...GREYS, '#8a5c34': ['beam', 0], '#5f4129': ['beam', -0.06] },
  hearth: { '#8a5c34': ['beam', 0], '#c8443a': ['cloth', 0, 0], '#f0c65c': ['cloth', 0, 1], '#3f7fc4': ['cloth', 0, 2] },
  plaza: { ...GREYS, '#8a5c34': ['beam', 0], '#c8443a': ['cloth', 0, 0], '#f0c65c': ['cloth', 0, 1], '#3f7fc4': ['cloth', 0, 2] },
  fountain: { ...GREYS, '#8a5c34': ['beam', 0], '#c8443a': ['cloth', 0, 0], '#f0c65c': ['cloth', 0, 1], '#3f7fc4': ['cloth', 0, 2] },
  stable: { '#b98449': ['wall', 0], '#c99a62': ['wall', 0.03], '#96653a': ['wall', -0.06], '#5f4129': ['beam', 0], '#8d8577': ['base', 0] },
  stud: { '#efe6d2': ['wall', 0], '#4f3a2a': ['beam', 0], '#a5a6a5': ['base', 0] },
};
function dressUp(kit, name, land) {
  const [look, plain, seen] = [STYLES[land], kit.add, new Map()];
  const swap = (color) => {
    const paint = PAINTS[name][color];
    if (!paint) return color;
    if (!seen.has(color)) {
      const [part, k, i] = paint;
      const base = i === undefined ? look[part] : look[part][i];
      seen.set(color, k ? toneOf(base, k) : base);
    }
    return seen.get(color);
  };
  const tinted = (source, color, ...rest) => plain(source, typeof color === 'function' ? (...at) => swap(color(...at)) : swap(color), ...rest);
  const roofed = (...roof) => {
    Object.assign(kit, { add: plain, roofed: null }); // 지붕은 벌써 그 나라의 색이라 다시 바꾸지 않는다.
    roofBy(kit, land, ...roof);
    Object.assign(kit, { add: tinted, roofed });
  };
  Object.assign(kit, { add: tinted, roofed });
  HOME_MODELS[name](kit);
  Object.assign(kit, { add: plain, roofed: null });
}
LANDS_STYLED.forEach((land) => {
  Object.keys(PAINTS).forEach((name) => {
    HOME_MODELS[`${name} ${land}`] = (kit) => dressUp(kit, name, land);
    HOME_SIZE[`${name} ${land}`] = HOME_SIZE[name];
  });
  // 마을의 작은 집도 그 나라의 나무집이다.
  HOME_MODELS[`hut ${land}`] = (kit) => kit.within([0, 0, 0], 0, 0.86, () => HOME_MODELS[`cabin ${land}`](kit));
  HOME_SIZE[`hut ${land}`] = { tall: HOME_SIZE[`cabin ${land}`].tall * 0.86 };
});
