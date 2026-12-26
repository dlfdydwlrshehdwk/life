// 공항: 활주로와 터미널, 비행기의 모형, 하늘길 내기, 무엇을 어디로 보내는지, 비행기가 뜨고 내리는 모습
//
// 공항끼리는 바다도 산도 상관없이 어디든 이어진다. 다른 규칙은 항구(harbor.js)와 같다: 공항에도 창고(making.js의 keeps)가 있고, 가까운 창고와 차도로 이어진 창고까지 함께 맡는다.
// 이름은 건물의 label, 보낼 물건은 sends에 있다. 물건을 옮기는 셈은 town.js의 ship이 한다. 석유가 있으면 두 배로 나른다(making.js의 burns).
// 날아다니는 비행기는 보여주기만 하는 것이라 저장하지 않는다. 사람이 타고 가는 일은 life.js의 '항구와 공항'에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리와 빠르기는 사람 키의 몇 배
const AIRPORT = {
  carry: [20, 26, 50], // 비행기 한 대가 한 달에 나르는 양. 키운 횟수마다
  strip: 1.95, // 활주로 한가운데. 공항 한가운데에서 앞으로
  half: 3.9, // 활주로 길이의 반
  start: 3.1, // 달리기 시작하는 자리. 활주로 한가운데에서 옆으로
  stop: 2.4, // 내려서 멈추는 자리
  gates: [-1.75, 1.75], // 비행기를 세워두는 자리들
  gate: [0, -0.28, -0.14], // 세워두는 자리의 앞뒤. 키운 횟수마다
  lift: 0.18, // 울퉁불퉁한 땅에 풀이 뚫고 나오지 않게 공항을 통째로 올린 높이
  floor: 0.08, // 거기서 활주로 바닥까지의 높이
  bump: [0.2, 0.75], // 땅이 공항 한가운데보다 이만큼 높거나 낮으면 활주로를 못 놓는다.
  roll: 4.8, // 이만큼 달리면 뜬다.
  land: 5.4, // 멈추는 자리에서 이만큼 앞에 바퀴가 닿는다.
  high: 13, // 나는 높이
  climb: 5, // 높이의 이만큼 배를 나아가며 떠오른다.
  over: 2.6, // 산보다 이만큼 위로 난다.
  steep: 0.6, // 산을 넘을 때 올라가는 기울기
  turn: 9, // 하늘에서 도는 크기
  taxi: 2.3, // 땅에서 천천히 갈 때
  speed: 14, // 짐 나르는 비행기의 빠르기. 하늘길이 길수록 빨라진다.
  haste: 36, // 하늘길 길이를 이걸로 나눈 만큼 더 빠르다.
  wait: 4.5, // 짐을 싣고 내리는 시간(초)
  hold: 30, // 활주로가 비었는지 이만큼 앞에서 살핀다.
  sail: 70, // 타고 갈 때 흐르는 시간을 재는 빠르기. 여객선보다 세 배 빠르다.
  gain: [0.85, 1, 1.12], // 타고 갈 때 빨라지는 정도. 키운 횟수마다
  most: [260, 350, 450], // 타고 갈 때 가장 빠른 빠르기
  ride: 1.5, // 타고 갈 때 멀리서 커지는 정도. 클수록 덜 커진다.
  view: 30, // 타고 갈 때의 카메라 거리
  far: 0.6, // 멀리서 볼 때 비행기가 커지는 정도(건물은 1)
};
// 공항에서 밟고 서는 바닥이 땅보다 얼마나 높은지(사람 키의 몇 배). 공항 밖이면 0
function apronOf(item, up) {
  const span = RADIUS / BODY;
  if (item.up.distanceTo(up) * span > 4.8) return 0;
  const side = new THREE.Vector3().crossVectors(item.up, item.way).normalize();
  const [x, z] = [Math.abs(up.dot(side)) * span, up.dot(item.way) * span];
  const { half, strip, lift, floor } = AIRPORT;
  return (x < half && Math.abs(z - strip) < 0.75) || (x < 2.9 && z > -1.7 && z < strip) ? lift + floor : 0;
}
const planesIn = (item) => (RECIPES[item.kind]?.planes ? stepOf(item)?.planes || RECIPES[item.kind].planes : 0); // 공항에 있는 비행기의 수. 공항이 아니면 0

/* ---------- 공항의 모형. 사람 키가 1, 바닥이 원점, 활주로가 +Z ---------- */

const [TARMAC, APRON, LINE] = ['#5d5f66', '#b9bab7', '#f1ede2'];
// 네모난 판. list: 모서리들, thick: 두께의 방향과 크기
function plateOf(kit, list, thick, color) {
  const [a, b, c] = list.map((spot) => new THREE.Vector3(...spot));
  const ring = b.sub(a).cross(c.sub(a)).dot(new THREE.Vector3(...thick)) < 0 ? [...list].reverse() : list;
  const [top, low] = [0.5, -0.5].map((k) => ring.map((spot) => spot.map((v, i) => v + thick[i] * k)));
  const out = [];
  for (let i = 1; i < ring.length - 1; i += 1) out.push(top[0], top[i], top[i + 1], low[0], low[i + 1], low[i]);
  ring.forEach((_, i) => {
    const j = (i + 1) % ring.length;
    out.push(low[i], low[j], top[j], low[i], top[j], top[i]);
  });
  kit.triangles(out.flat(), color);
}
// 바람 자루
function windsock(kit, x, z, high) {
  kit.box(0.05, high + 0.6, 0.05, x, -0.55, z, '#e9e6dc');
  for (let i = 0; i < 4; i += 1) kit.add(new THREE.CylinderGeometry(0.11 - i * 0.018, 0.128 - i * 0.018, 0.15, 10).rotateZ(-Math.PI / 2 - 0.16), i % 2 ? '#f4f1ea' : '#e0533c', x + 0.12 + i * 0.147, high - 0.02 - i * 0.024, z);
}
// 활주로. dirt: 흙을 다진 것인지
function stripOf(kit, dirt, lights) {
  const { half, strip, floor } = AIRPORT;
  kit.box(half * 2, 1.1, 1.5, 0, floor - 1.1, strip, dirt ? '#b79a6b' : TARMAC);
  const paint = (w, d, x, z, color = LINE) => kit.box(w, 0.012, d, x, floor, z, color);
  if (dirt) {
    // 바퀴 자국과 가장자리에 하얗게 칠한 돌
    [-0.32, 0.32].forEach((z) => paint(half * 1.8, 0.13, 0, strip + z, '#a5895c'));
    for (let i = 0; i < 9; i += 1) [-1, 1].forEach((s) => kit.ball(0.09, (i / 8 - 0.5) * half * 1.94, floor + 0.02, strip + s * 0.8, LINE, 7));
  } else {
    [-0.68, 0.68].forEach((z) => paint(half * 1.96, 0.05, 0, strip + z));
    for (let i = 0; i < 7; i += 1) paint(0.5, 0.08, (i - 3) * 0.86, strip);
    [-1, 1].forEach((s) => [-0.48, -0.24, 0, 0.24, 0.48].forEach((z) => paint(0.42, 0.1, s * (half - 0.36), strip + z)));
  }
  if (lights) for (let i = 0; i < 11; i += 1) [-1, 1].forEach((s) => kit.tube(0.035, 0.05, 0.09, (i / 10 - 0.5) * half * 1.96, floor, strip + s * 0.81, LAMP, 7));
}
// 관제탑. 위가 넓은 유리방
function controlTower(kit, x, z, high, r, wall, trim) {
  kit.tube(r * 0.62, r * 0.8, high, x, 0.04, z, wall, 12);
  kit.tube(r * 0.82, r * 0.95, 0.9, x, -0.8, z, trim, 12);
  kit.tube(r * 1.12, r * 0.66, 0.2, x, high, z, trim, 12);
  kit.tube(r * 1.2, r * 0.98, 0.34, x, high + 0.2, z, LAMP, 12);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    kit.beam([x + Math.cos(a) * r, high + 0.2, z + Math.sin(a) * r], [x + Math.cos(a) * r * 1.21, high + 0.55, z + Math.sin(a) * r * 1.21], 0.035, trim);
  }
  kit.tube(r * 0.5, r * 1.32, 0.16, x, high + 0.54, z, trim, 12);
  kit.box(0.04, 0.5, 0.04, x, high + 0.66, z, '#e9e6dc');
  kit.ball(0.05, x, high + 1.18, z, '#e0533c', 8);
}
const oilDrum = (kit, x, z, color) => {
  kit.tube(0.13, 0.13, 0.34, x, 0.05, z, color, 10);
  [0.12, 0.28].forEach((y) => kit.tube(0.138, 0.138, 0.025, x, y, z, toneOf(color, -0.12), 10));
};

const raised = (make) => (kit) => kit.within([0, AIRPORT.lift, 0], 0, 1, () => make(kit));
Object.assign(HOME_MODELS, {
  /* 비행장: 흙 활주로와 나무 격납고, 바람 자루 */
  airport: raised((kit) => {
    stripOf(kit, true, false);
    kit.box(5.4, 0.95, 2.6, 0, -0.9, -0.05, '#c2a877');
    // 격납고. 문이 활짝 열려 있다.
    kit.within([-0.85, 0, -2.35], 0, 1, () => {
      kit.box(3, 0.96, 1.8, 0, -0.9, 0, '#8d8577');
      kit.box(2.8, 1.35, 0.1, 0, 0.05, -0.75, '#b98449');
      [-1, 1].forEach((s) => {
        kit.box(0.1, 1.35, 1.55, s * 1.35, 0.05, 0, '#b98449');
        kit.box(0.62, 1.22, 0.06, s * 1.08, 0.06, 0.8, '#c99a62');
        kit.box(0.62, 0.07, 0.08, s * 1.08, 0.62, 0.82, '#6b4c34');
      });
      kit.box(2.8, 0.2, 0.1, 0, 1.2, 0.74, '#a9763f');
      kit.box(2.6, 0.03, 1.4, 0, 0.05, 0, '#6b5a48');
      for (let i = 0; i < 9; i += 1) kit.box(0.04, 1.3, 0.03, -1.28 + i * 0.32, 0.06, -0.815, '#8a5c34');
      gable(kit, 3.1, 2, 0.75, 1.42, '#8c4a36', '#6b4c34', [2.8, 1.6, 1.36]);
      kit.box(0.7, 0.36, 0.6, 0.55, 0.06, -0.35, '#8a5c34');
      kit.beam([-0.9, 0.06, -0.6], [-0.8, 0.95, -0.68], 0.05, '#c79a5b');
    });
    // 관제 오두막
    kit.within([1.75, 0, -2.1], 0, 1, () => {
      [-0.36, 0.36].forEach((x) => [-0.36, 0.36].forEach((z) => kit.beam([x * 1.25, -0.7, z * 1.25], [x, 1.1, z], 0.08, '#6b4c34')));
      kit.box(0.98, 0.07, 0.98, 0, 1.08, 0, '#8a5c34');
      kit.box(0.8, 0.62, 0.8, 0, 1.12, 0, '#b98449');
      [0, 1, 2, 3].forEach((i) => kit.within([0, 0, 0], (i * Math.PI) / 2, 1, () => windowAt(kit, 0, 1.32, 0.39, 0.46, 0.28, '#6b4c34')));
      gable(kit, 1.15, 1.1, 0.4, 1.74, '#8c4a36', '#6b4c34', [0.8, 0.8, 1.7]);
      for (let i = 0; i < 6; i += 1) kit.box(0.34, 0.035, 0.05, 0, 0.16 + i * 0.17, 0.66 - i * 0.035, '#8a5c34');
      [-0.17, 0.17].forEach((x) => kit.beam([x, 0, 0.7], [x, 1.12, 0.47], 0.045, '#6b4c34'));
    });
    windsock(kit, 2.75, -0.75, 1.6);
    [[2.35, -0.55, '#c8443a'], [2.56, -0.28, '#3f7fc4'], [2.3, -0.2, '#c8443a']].forEach((drum) => oilDrum(kit, ...drum));
  }),
  /* 공항: 아스팔트 활주로와 벽돌 터미널, 관제탑 */
  'airport 1': raised((kit) => {
    const [brick, pale, dark] = ['#efe2c8', '#fbf6e9', '#4a5360'];
    stripOf(kit, false, true);
    kit.box(5.9, 1, 3, 0, -0.94, -0.3, APRON);
    for (let i = 0; i < 5; i += 1) kit.box(0.02, 0.012, 2.9, -2.4 + i * 1.2, 0.06, -0.3, '#a3a49f');
    AIRPORT.gates.forEach((x) => {
      kit.box(0.06, 0.014, 1.9, x, 0.06, 0, '#f0c65c');
      kit.box(0.5, 0.014, 0.06, x, 0.06, -0.9, '#f0c65c');
    });
    // 터미널: 가운데가 높고 앞면에 큰 유리창
    kit.within([-0.5, 0, -2.6], 0, 1, () => {
      kit.box(4.2, 0.95, 1.7, 0, -0.9, 0, '#8d8577');
      kit.box(4, 0.95, 1.3, 0, 0.05, 0, brick);
      kit.box(1.5, 1.5, 1.44, 0, 0.05, 0, brick);
      kit.box(1.1, 1.06, 0.06, 0, 0.16, 0.71, LAMP);
      for (let i = 0; i < 4; i += 1) kit.box(0.04, 1.06, 0.08, -0.55 + i * 0.367, 0.16, 0.72, dark);
      [0.5, 0.86].forEach((y) => kit.box(1.14, 0.04, 0.08, 0, y, 0.72, dark));
      [-1.65, -1.1, 1.1, 1.65].forEach((x) => windowAt(kit, x, 0.36, 0.645, 0.34, 0.36, dark));
      [-1.37, 1.37].forEach((x) => gable(kit, 1.36, 1.6, 0.42, 1.02, '#8c4a36', '#6b4c34', [1.26, 1.3, 0.96]));
      gable(kit, 1.76, 1.8, 0.56, 1.58, '#8c4a36', '#6b4c34', [1.5, 1.44, 1.5]);
      kit.box(1.7, 0.06, 0.42, 0, 1.24, 0.92, pale); // 문 위의 차양
      [-0.78, 0.78].forEach((x) => kit.beam([x, 0.05, 1.08], [x, 1.26, 1.08], 0.05, dark));
      kit.tube(0.2, 0.2, 0.05, 0, 1.36, 0.74, '#fffaf0', 16);
    });
    controlTower(kit, 2.25, -2.3, 2.1, 0.44, pale, dark);
    windsock(kit, 2.85, -1.05, 1.5);
    // 짐수레
    kit.within([0, 0.06, -0.75], 0.3, 1, () => {
      kit.box(0.6, 0.08, 0.36, 0, 0.12, 0, '#e0a83a');
      [-0.2, 0.2].forEach((x) => [-0.17, 0.17].forEach((z) => kit.add(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10).rotateX(Math.PI / 2), '#2f3238', x, 0.07, z)));
      crates(kit, [[-0.14, 0, 0.2, 0.24, '#c79a5b', 0.1], [0.15, 0.02, 0.2, 0.22, '#8a5a3c', -0.1]]);
    });
  }),
  /* 국제공항: 물결 지붕을 얹은 유리 터미널, 높은 관제탑, 탑승교 */
  'airport 2': raised((kit) => {
    const [white, dark, steel, glass] = ['#f4f1ea', '#4a5360', '#cbd2d8', '#7fb4cc'];
    stripOf(kit, false, true);
    kit.box(6.2, 1, 3.1, 0, -0.94, -0.35, APRON);
    for (let i = 0; i < 6; i += 1) kit.box(0.02, 0.012, 3, -2.7 + i * 1.08, 0.06, -0.35, '#a3a49f');
    AIRPORT.gates.forEach((x) => {
      kit.box(0.06, 0.014, 2, x, 0.06, 0, '#f0c65c');
      kit.box(0.6, 0.014, 0.06, x, 0.06, -0.95, '#f0c65c');
      // 탑승교: 터미널에서 비행기 문까지
      const s = Math.sign(x);
      kit.beam([x - s * 1.25, 0.62, -2], [x - s * 1.05, 0.62, 0.42], 0.26, white);
      kit.beam([x - s * 1.25, 0.65, -2], [x - s * 1.05, 0.65, 0.42], 0.275, glass);
      kit.beam([x - s * 1.1, 0.62, 0.42], [x - s * 0.52, 0.62, 0.52], 0.27, white);
      kit.box(0.24, 0.34, 0.34, x - s * 0.42, 0.45, 0.52, '#c8443a');
      kit.box(0.09, 0.5, 0.09, x - s * 1.05, 0.06, 0.4, dark);
    });
    // 터미널: 유리벽 위로 물결치는 지붕
    kit.within([-0.35, 0, -2.62], 0, 1, () => {
      const wave = (x) => 0.2 * Math.cos((x / 2.3) * Math.PI * 2) + 0.12 * Math.cos((x / 2.3) * Math.PI);
      kit.box(4.6, 0.95, 1.6, 0, -0.9, 0, '#8d8577');
      kit.box(4.3, 1.2, 1.2, 0, 0.05, 0, glass);
      kit.box(4.36, 0.12, 1.26, 0, 0.05, 0, white);
      kit.box(4.36, 0.07, 1.26, 0, 0.62, 0, white);
      kit.box(4.1, 0.3, 0.05, 0, 0.22, 0.6, LAMP);
      kit.box(4.1, 0.26, 0.05, 0, 0.8, 0.6, LAMP);
      for (let i = 0; i < 13; i += 1) [-1, 1].forEach((s) => kit.box(0.045, 1.2, 0.05, -2.1 + i * 0.35, 0.05, s * 0.62, white));
      kit.cover(5, 1.66, (x, z) => wave(x) + 0.16 * (z / 0.83) ** 2, 0.08, 1.52, white, 40, 8);
      [-1.7, -0.57, 0.57, 1.7].forEach((x) => [-1, 1].forEach((s) => kit.beam([x, 0.05, s * 0.7], [x, 1.46 + wave(x), s * 0.8], 0.06, steel)));
      kit.box(0.9, 0.5, 0.08, 0, 0.05, 0.63, dark);
    });
    controlTower(kit, 2.5, -2.3, 3.1, 0.46, white, dark);
    windsock(kit, 3.02, -0.95, 1.5);
    // 기름통과 기름차
    kit.tube(0.32, 0.32, 0.5, 2.55, 0.05, -1.22, '#f1ede2', 14);
    kit.tube(0.33, 0.33, 0.08, 2.55, 0.32, -1.22, '#c8443a', 14);
    kit.within([0, 0.06, -0.3], 0, 1, () => {
      kit.box(0.34, 0.1, 0.86, 0, 0.1, 0, dark);
      kit.add(alongZ(0.17, 0.17, 0.54, 12), white, 0, 0.36, -0.14);
      kit.box(0.36, 0.34, 0.24, 0, 0.14, 0.32, '#e0a83a');
      kit.box(0.32, 0.14, 0.02, 0, 0.3, 0.445, '#3f4f5c');
      [-0.17, 0.17].forEach((x) => [-0.26, 0.3].forEach((z) => kit.add(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 10).rotateZ(Math.PI / 2), '#2f3238', x, 0.09, z)));
    });
  }),
});
// posts의 마지막 값은 걸을 때 부딪히는 크기다. 활주로에는 다른 것을 못 짓지만 사람은 걸어서 지나간다.
const sacksOn = (list) => stacks(list.map(([x, y, z]) => [x, y + AIRPORT.lift, z]));
const RUNWAY_POSTS = [-3.1, -1.55, 0, 1.55, 3.1].map((x) => [x, 0.95, AIRPORT.strip, 0]);
Object.assign(HOME_SIZE, {
  airport: { size: 3.4, tall: 2.4, rank: 1, block: 0, posts: [[-1.75, 0.95, -2.4], [-0.1, 0.95, -2.4], [1.85, 0.75, -2.15], [0, 1.6, -0.3, 0], ...RUNWAY_POSTS], pile: sacksOn([[0.95, 0.05, -1.1], [0.5, 0.05, -1.1], [1.4, 0.05, -1.1], [1.85, 0.05, -1.1], [2.3, 0.05, -1.1]]) },
  'airport 1': { tall: 3.3, pile: sacksOn([[-2.55, 0.06, -1.2], [-2.1, 0.06, -1.2], [-1.65, 0.06, -1.2], [-1.2, 0.06, -1.2], [1.35, 0.06, -1.2], [1.8, 0.06, -1.2]]) },
  'airport 2': { tall: 4.3, pile: sacksOn([[-2.9, 0.06, -1.35], [-2.9, 0.06, -0.9], [-2.9, 0.06, -0.45], [0.45, 0.06, -1.2], [-0.45, 0.06, -1.2], [2.95, 0.06, -0.4]]) },
});
GROWN.airport = ['airport', 'airport 1', 'airport 2'];

/* ---------- 비행기의 모형. 바퀴가 닿는 높이가 원점, 앞쪽이 +Z ---------- */

const [HULL, BELLY, PANE, TYRE] = ['#f7f4ec', '#d5d9dc', '#3f4f5c', '#2f3238'];
// 둥근 몸통. list: [반지름, 앞뒤] 뒤에서 앞으로
function hullAlong(kit, list, y, color, around = 18) {
  const points = new THREE.SplineCurve(list.map(([r, z]) => new THREE.Vector2(r, z))).getPoints(26).map(({ x, y: z }) => new THREE.Vector2(Math.max(x, 0.001), z));
  kit.add(new THREE.LatheGeometry(points, around).rotateX(Math.PI / 2), color, 0, y, 0);
}
// 좌우 대칭인 날개. root와 tip: [옆, 높이, 뒤, 앞]
const wingsOf = (kit, [x0, y0, back0, front0], [x1, y1, back1, front1], thick, color) => [-1, 1].forEach((s) => plateOf(kit, [[s * x0, y0, back0], [s * x0, y0, front0], [s * x1, y1, front1], [s * x1, y1, back1]], [0, thick, 0], color));
// 꼬리의 세로 날개. low와 top: [높이, 뒤, 앞]
const finOf = (kit, [y0, back0, front0], [y1, back1, front1], thick, color) => plateOf(kit, [[0, y0, back0], [0, y0, front0], [0, y1, front1], [0, y1, back1]], [thick, 0, 0], color);
const wheelAt = (kit, x, z, r, from) => {
  kit.add(new THREE.CylinderGeometry(r, r, 0.08, 12).rotateZ(Math.PI / 2), TYRE, x, r, z);
  kit.beam([x, r, z], from, 0.05, '#8f969c');
};
const portholes = (kit, r, y, from, to, many, size = 0.09) => {
  for (let i = 0; i < many; i += 1) [-1, 1].forEach((s) => kit.box(0.03, size * 1.25, size, s * r, y, mix(from, to, i / (many - 1)), LAMP));
};
// Paint로 끝나는 것은 하얗게 만들어두고 그릴 때 그 나라 항공사의 색을 입힌다.
const PLANE_MODELS = {
  // 경비행기: 날개가 지붕 위에 붙은 것
  prop(kit) {
    hullAlong(kit, [[0.03, -1.3], [0.13, -0.9], [0.27, -0.25], [0.31, 0.2], [0.27, 0.72], [0.2, 0.86]], 0.56, HULL);
    kit.box(0.5, 0.26, 0.72, 0, 0.7, 0.12, PANE);
    kit.box(0.54, 0.05, 0.74, 0, 0.94, 0.1, HULL);
    [-1, 1].forEach((s) => [-0.12, 0.2, 0.46].forEach((z) => kit.box(0.03, 0.28, 0.035, s * 0.25, 0.69, z, HULL)));
    wingsOf(kit, [0, 0.99, -0.16, 0.36], [1.42, 1.04, -0.1, 0.3], 0.06, HULL);
    [-1, 1].forEach((s) => kit.beam([s * 0.24, 0.5, 0.12], [s * 0.86, 0.99, 0.1], 0.035, '#8f969c'));
    wingsOf(kit, [0.04, 0.66, -1.28, -0.98], [0.52, 0.67, -1.26, -1.06], 0.035, HULL);
    [-1, 1].forEach((s) => wheelAt(kit, s * 0.36, 0.32, 0.12, [s * 0.14, 0.42, 0.24]));
    wheelAt(kit, 0, -1.08, 0.06, [0, 0.5, -1.04]);
    [-1, 1].forEach((s) => kit.ball(0.035, s * 1.44, 1.04, 0.1, LAMP, 6));
  },
  propPaint(kit) {
    hullAlong(kit, [[0.272, 0.6], [0.252, 0.78], [0.19, 0.93], [0.05, 0.99]], 0.56, '#ffffff', 16);
    finOf(kit, [0.6, -1.32, -0.86], [1.14, -1.36, -1.14], 0.05, '#ffffff');
    wingsOf(kit, [1.16, 1.032, -0.12, 0.33], [1.44, 1.042, -0.11, 0.31], 0.07, '#ffffff');
    [-1, 1].forEach((s) => plateOf(kit, [[s * 0.3, 0.5, -0.1], [s * 0.3, 0.58, -0.1], [s * 0.275, 0.58, 0.64], [s * 0.275, 0.5, 0.64]], [0.03, 0, 0], '#ffffff'));
  },
  // 쌍발 프로펠러기
  twin(kit) {
    hullAlong(kit, [[0.03, -1.72], [0.16, -1.2], [0.31, -0.5], [0.35, 0.3], [0.33, 0.95], [0.21, 1.34], [0.04, 1.48]], 0.68, HULL, 20);
    kit.box(0.42, 0.13, 0.24, 0, 0.84, 1.1, PANE);
    portholes(kit, 0.335, 0.72, -0.5, 0.78, 7);
    wingsOf(kit, [0.1, 0.52, -0.24, 0.5], [1.68, 0.72, -0.12, 0.16], 0.075, HULL);
    [-1, 1].forEach((s) => kit.add(alongZ(0.13, 0.05, 0.72, 12), BELLY, s * 0.72, 0.6, 0.24));
    wingsOf(kit, [0.05, 0.78, -1.66, -1.22], [0.72, 0.82, -1.62, -1.38], 0.045, HULL);
    [-1, 1].forEach((s) => wheelAt(kit, s * 0.72, 0.34, 0.14, [s * 0.72, 0.56, 0.3]));
    wheelAt(kit, 0, -1.3, 0.07, [0, 0.6, -1.26]);
    [-1, 1].forEach((s) => kit.ball(0.035, s * 1.69, 0.72, 0.04, LAMP, 6));
  },
  twinPaint(kit) {
    finOf(kit, [0.76, -1.74, -1.08], [1.5, -1.76, -1.44], 0.055, '#ffffff');
    [-1, 1].forEach((s) => {
      kit.add(alongZ(0.14, 0.155, 0.28, 14), '#ffffff', s * 0.72, 0.6, 0.62);
      plateOf(kit, [[s * 0.342, 0.55, -0.55], [s * 0.342, 0.62, -0.55], [s * 0.35, 0.62, 0.92], [s * 0.35, 0.55, 0.92]], [0.02, 0, 0], '#ffffff');
    });
  },
  // 제트기
  jet(kit) {
    hullAlong(kit, [[0.03, -2.02], [0.15, -1.65], [0.32, -1], [0.37, -0.2], [0.37, 0.9], [0.3, 1.5], [0.16, 1.82], [0.03, 1.94]], 0.76, HULL, 22);
    kit.box(0.42, 0.11, 0.24, 0, 0.93, 1.48, PANE);
    portholes(kit, 0.362, 0.82, -1, 1.2, 12, 0.075);
    wingsOf(kit, [0.12, 0.56, -0.42, 0.52], [1.72, 0.7, -0.92, -0.66], 0.07, HULL);
    wingsOf(kit, [0.05, 0.86, -1.96, -1.52], [0.76, 0.92, -2.1, -1.86], 0.045, HULL);
    [-1, 1].forEach((s) => {
      kit.add(alongZ(0.1, 0.06, 0.28, 12), '#8f969c', s * 0.74, 0.42, -0.1);
      kit.box(0.05, 0.14, 0.4, s * 0.74, 0.48, 0.08, BELLY);
      wheelAt(kit, s * 0.3, -0.14, 0.13, [s * 0.24, 0.5, -0.1]);
      kit.ball(0.035, s * 1.73, 0.7, -0.76, LAMP, 6);
    });
    wheelAt(kit, 0, 1.34, 0.1, [0, 0.46, 1.32]);
  },
  jetPaint(kit) {
    finOf(kit, [0.88, -1.98, -1.18], [1.72, -2.14, -1.82], 0.06, '#ffffff');
    [-1, 1].forEach((s) => {
      kit.add(alongZ(0.155, 0.14, 0.44, 14), '#ffffff', s * 0.74, 0.42, 0.22);
      kit.add(alongZ(0.115, 0.115, 0.03, 12), TYRE, s * 0.74, 0.42, 0.436);
      plateOf(kit, [[s * 1.71, 0.7, -0.92], [s * 1.71, 0.7, -0.68], [s * 1.8, 0.98, -0.92], [s * 1.8, 0.98, -1.02]], [0.03, 0, 0], '#ffffff');
      plateOf(kit, [[s * 0.372, 0.6, -0.9], [s * 0.372, 0.68, -1.1], [s * 0.378, 0.68, 1.1], [s * 0.378, 0.6, 1.1]], [0.02, 0, 0], '#ffffff');
    });
  },
  // 차를 싣는 비행기: 등이 불룩하게 솟은 커다란 화물기
  belly(kit) {
    hullAlong(kit, [[0.03, -2.2], [0.17, -1.75], [0.38, -0.95], [0.46, -0.1], [0.46, 0.8], [0.36, 1.34], [0.19, 1.62], [0.03, 1.72]], 0.64, HULL, 22);
    hullAlong(kit, [[0.02, -1.78], [0.28, -1.28], [0.58, -0.6], [0.66, 0.05], [0.63, 0.68], [0.46, 1.06], [0.02, 1.26]], 1.04, HULL, 26);
    kit.box(0.42, 0.11, 0.22, 0, 0.8, 1.36, PANE);
    portholes(kit, 0.452, 0.62, 0.3, 1.02, 4, 0.075);
    wingsOf(kit, [0.1, 0.56, -0.36, 0.54], [1.95, 0.74, -0.16, 0.18], 0.08, HULL);
    [[0.98, 0.64], [1.52, 0.69]].forEach(([x, y]) => [-1, 1].forEach((s) => kit.add(alongZ(0.12, 0.05, 0.66, 12), BELLY, s * x, y, 0.24)));
    wingsOf(kit, [0.05, 0.92, -2.12, -1.62], [0.86, 0.98, -2.08, -1.8], 0.05, HULL);
    [-1, 1].forEach((s) => {
      [-0.16, 0.14].forEach((z) => wheelAt(kit, s * 0.34, z, 0.12, [s * 0.28, 0.42, z]));
      kit.ball(0.035, s * 1.96, 0.74, 0.02, LAMP, 6);
    });
    wheelAt(kit, 0, 1.3, 0.1, [0, 0.4, 1.28]);
  },
  bellyPaint(kit) {
    finOf(kit, [1.02, -2.2, -1.36], [2.02, -2.3, -1.9], 0.065, '#ffffff');
    // 불룩한 등에 두른 띠
    hullAlong(kit, [[0.664, -0.14], [0.672, 0.04], [0.668, 0.22]], 1.04, '#ffffff', 26);
    hullAlong(kit, [[0.24, 1.55], [0.17, 1.66], [0.03, 1.735]], 0.64, '#ffffff', 16);
    [[0.98, 0.64], [1.52, 0.69]].forEach(([x, y]) => [-1, 1].forEach((s) => kit.add(alongZ(0.13, 0.145, 0.26, 14), '#ffffff', s * x, y, 0.58)));
  },
  // 프로펠러. 도는 가운데가 원점
  blades(kit) {
    kit.add(alongZ(0.02, 0.06, 0.12, 10), '#4a5360', 0, 0, 0.03);
    [0, 1].forEach((i) => kit.add(new THREE.BoxGeometry(0.075, 0.78, 0.025).rotateZ((i * Math.PI) / 2), '#5d6066', 0, 0, 0.02));
    [0, 1, 2, 3].forEach((i) => kit.add(new THREE.BoxGeometry(0.08, 0.09, 0.03).translate(0, 0.37, 0).rotateZ((i * Math.PI) / 2), '#f0c65c', 0, 0, 0.02));
  },
  goods: SHIP_MODELS.goods,
  // 높이 날 때 뒤로 남는 하얀 구름줄
  streak(kit) {
    [-0.74, 0.74].forEach((x) => [[0, 0.055, 0], [0.055, 0, 0]].forEach(([a, b]) => {
      const list = [[x - a, 0.42 - b, -0.4], [x + a, 0.42 + b, -0.4], [x, 0.42, -9]];
      kit.triangles([...list, list[0], list[2], list[1]].flat(), '#ffffff');
    }));
  },
};
const PLANE_KINDS = ['prop', 'twin', 'jet'];
const PROPS_AT = { prop: [[0, 0.56, 0.98]], twin: [[-0.72, 0.6, 0.78], [0.72, 0.6, 0.78]], jet: [], belly: [[-1.52, 0.69, 0.73], [-0.98, 0.64, 0.73], [0.98, 0.64, 0.73], [1.52, 0.69, 0.73]] }; // 프로펠러가 도는 자리
const PLANE_LONG = { prop: 1, twin: 1.3, jet: 1.6, belly: 1.6 }; // 가운데에서 앞뒤로 재는 거리
const PLANE_SIZE = { prop: 1, twin: 0.86, jet: 0.8, belly: 0.86 }; // 공항에 알맞게 줄인 크기
// 나라마다 항공사의 색
const AIRLINES = {
  대한민국: '#4f9fd0', 일본: '#c8323c', 중국: '#d2452f', 우즈베키스탄: '#2f8fa5', 인도: '#e08a2c', 이집트: '#2f4f8a', 프랑스: '#3554a8', 페루: '#b8323c', 미국: '#3a5fa8', 러시아: '#3f7fb8', 영국: '#2c4675', 이탈리아: '#3f8a55', 호주: '#d8502f', 캄보디아: '#7a5fa8', 아랍에미리트: '#b08a3a',
};
const planePaint = (land) => AIRLINES[land] || '#d8743a';

// 돌려주는 것: { check 맡은 곳을 다시 센다, portsNow, portOf(공항), laneOf(공항, 공항) 하늘길, loadOn(보내는 길), kindOf(공항) 어떤 비행기인지, place 비행기를 하늘길 위에 놓기, held(공항) 활주로를 쓰는 비행기가 있는지, spotAt(공항, [옆, 앞]), planes, sendOff, clear, update }
// 공항마다 { garage 공항, many 비행기 수, works, boxes, links, eats, peers 다른 공항들, routes }. 뜻은 haul.js의 yards와 같다.
function buildAirports({ scene, mergeGeometries, paint, heightAt, homes, roads }) {
  const SPAN = RADIUS / BODY;
  const { strip, start, stop, gates, roll, land } = AIRPORT;
  const gateOf = (item) => AIRPORT.gate[item.tier || 0];
  const mine = (fits) => homes.list.filter((item) => item.mine && item.built === 1 && fits(item));
  const cars = buildCars({ scene, mergeGeometries, paint, floorOf: ({ high }) => high }, PLANE_MODELS, { prop: 24, propPaint: 24, twin: 24, twinPaint: 24, jet: 24, jetPaint: 24, belly: 10, bellyPaint: 10, blades: 100, goods: 24, streak: 24 });
  const spotAt = (item, at, out = new THREE.Vector3()) => spotBy(out, item, at);
  const kindOf = (item) => PLANE_KINDS[item.tier || 0];
  const groundOf = (item) => heightAt(item.up) + (AIRPORT.lift + AIRPORT.floor) * BODY;

  let ports = [];
  let checked = '';
  function check() {
    const list = mine(({ kind }) => RECIPES[kind].group === 'work');
    const key = `${roads.news()} ${homes.news()} ${list.map(({ herd, sends }) => `${herd?.length ? 1 : 0}${sends ? JSON.stringify(sends) : ''}`).join('')}`;
    if (key === checked) return;
    checked = key;
    const old = new Map(ports.flatMap(({ routes }) => routes).map((route) => [route.key, route]));
    ports = list.filter(planesIn).map((garage) => ({ garage, many: planesIn(garage), works: [], boxes: [garage], links: new Set([garage]), eats: new Set() }));
    if (ports.length) shareOut(ports, list.filter((item) => !planesIn(item) && !trucksIn(item)), roads);
    ports.forEach((port) => {
      port.peers = ports.filter((other) => other !== port);
      port.routes = port.peers.flatMap((to) => (port.garage.sends?.[to.garage.no] || []).map((item) => {
        const route = `${port.garage.no}>${to.garage.no} ${item}`;
        return { part: 0, busy: 0, why: '', ...old.get(route), key: route, item, from: port, to, wide: 1 };
      }));
    });
  }
  const portOf = (item) => ports.find(({ garage }) => garage === item);

  /* 하늘길: 활주로를 달려서 뜨고, 돌아서 곧게 날고, 돌아서 저쪽 활주로에 내린다. */
  const [fore, aside, front, back, eye, spot] = Array.from({ length: 6 }, () => new THREE.Vector3());
  const flat = (way, up) => way.addScaledVector(up, -way.dot(up)).normalize();
  const angleTo = (way, wish, up) => Math.atan2(aside.crossVectors(way, wish).dot(up), way.dot(wish));
  // 공항에서 옆(side: 1이나 -1)으로 활주로를 벗어나는 자리와 방향
  function endOf(item, side) {
    const up = spotAt(item, [side * 7.5, strip]);
    return { up, way: flat(new THREE.Vector3().subVectors(up, spotAt(item, [side * 6.5, strip])), up) };
  }
  // 어느 쪽으로 뜨고 내릴지. 덜 돌고 앞에 산이 없는 쪽
  function sideOf(item, other) {
    const cost = (side) => {
      const { up, way } = endOf(item, side);
      const turn = Math.abs(angleTo(way, flat(spot.subVectors(other.up, up), up), up));
      let rise = 0;
      for (let far = 5; far < 24; far += 2) rise = Math.max(rise, (heightAt(spotAt(item, [side * far, strip], spot)) - heightAt(item.up)) / BODY - (far - 4) * 0.5);
      return turn + rise * 0.4;
    };
    return cost(1) <= cost(-1) ? 1 : -1;
  }
  // up에서 way를 보고 나아가다가 goal 쪽으로 천천히 돌아선다. 지나는 자리들
  function bendTo({ up, way }, goal) {
    const list = [up.clone()];
    const [at, to] = [up.clone(), way.clone()];
    for (let i = 0; i < 64; i += 1) {
      const angle = angleTo(to, flat(spot.subVectors(goal, at), at), at);
      if (Math.abs(angle) < 0.03) break;
      to.applyAxisAngle(at, Math.min(Math.max(angle, -1 / AIRPORT.turn), 1 / AIRPORT.turn));
      at.addScaledVector(to, 1 / SPAN).normalize();
      flat(to, at);
      list.push(at.clone());
    }
    return list;
  }
  const lanes = new Map();
  const nameOf = (item) => `${item.no} ${item.up.x.toFixed(5)} ${item.up.y.toFixed(5)} ${item.way.x.toFixed(3)}`;
  // 하늘길 { long, at(담을 것, 간 거리), highAt(간 거리) 지구 한가운데에서 잰 높이, out 뜨는 쪽, into 내리는 쪽 }
  function laneOf(a, b) {
    const key = `${nameOf(a)}>${nameOf(b)}`;
    if (lanes.has(key)) return lanes.get(key);
    const [out, into] = [sideOf(a, b), -sideOf(b, a)]; // into: 내릴 때 나아가는 쪽
    const [leave, reach] = [endOf(a, out), endOf(b, -into)];
    const rise = bendTo(leave, reach.up);
    const sink = bendTo(reach, rise.at(-1)).reverse();
    const [from, to] = [rise.at(-1), sink[0]];
    const angle = from.angleTo(to);
    const many = Math.min(Math.max(Math.ceil((angle * SPAN) / 2), 1), 1500);
    const middle = Array.from({ length: many - 1 }, (_, i) => {
      const k = (i + 1) / many;
      return new THREE.Vector3().addScaledVector(from, Math.sin((1 - k) * angle)).addScaledVector(to, Math.sin(k * angle)).normalize();
    });
    const track = trackOf([spotAt(a, [-out * start, strip]), spotAt(a, [0, strip]), spotAt(a, [out * 4, strip]), ...rise, ...middle, ...sink, spotAt(b, [-into * 4, strip]), spotAt(b, [0, strip]), spotAt(b, [into * stop, strip])]);
    // 높이: 떠올라서 고르게 날다가 내려앉는다. 산이 있으면 미리 올라가서 넘는다.
    const { long } = track;
    const high = Math.min(AIRPORT.high, Math.max((long - roll - land) / 2 / AIRPORT.climb, 1.6));
    const steps = Math.ceil(long / 1.5);
    const gap = long / steps;
    const [low, last] = [groundOf(a), groundOf(b)];
    const [rests, needs] = [[], []];
    for (let i = 0; i <= steps; i += 1) {
      const s = i * gap;
      const lift = high * ease(roll, roll + high * AIRPORT.climb, s) * ease(land, land + high * AIRPORT.climb, long - s);
      rests.push(mix(low, last, s / long) + lift * BODY);
      needs.push(s > roll + 1.5 && long - s > land + 1.5 ? (heightAt(track.at(spot, s)) || RADIUS) + AIRPORT.over * BODY : 0);
    }
    const slope = AIRPORT.steep * gap * BODY;
    for (let i = 1; i <= steps; i += 1) needs[i] = Math.max(needs[i], needs[i - 1] - slope);
    for (let i = steps - 1; i >= 0; i -= 1) needs[i] = Math.max(needs[i], needs[i + 1] - slope);
    let highs = rests.map((rest, i) => Math.max(rest, Math.min(needs[i], low + Math.max(i * gap - roll, 0) * BODY, last + Math.max(long - i * gap - land, 0) * BODY)));
    for (let turn = 0; turn < 4; turn += 1) highs = highs.map((h, i) => (i * gap < roll || long - i * gap < land ? h : (highs[i - 1] + h * 2 + highs[i + 1]) / 4));
    const lane = {
      ...track, out, into,
      highAt(s) {
        const at = Math.min(Math.max(s / gap, 0), steps - 1e-6);
        const i = Math.floor(at);
        return mix(highs[i], highs[i + 1], at - i);
      },
    };
    lanes.set(key, lane);
    return lane;
  }
  // 하늘길 위의 자리에 비행기를 놓는다. slip: 오른쪽으로 비켜 나는 거리, rise: 더 높이 나는 정도, seconds: 기울기를 천천히 바꾸게 흐른 시간
  function place(plane, { slip = 0, rise = 0, seconds = 0 } = {}) {
    const { lane, s, up, way } = plane;
    lane.at(up, s);
    flat(way.subVectors(lane.at(front, s + 0.8), lane.at(back, s - 0.8)), up);
    const aloft = ease(roll + 4, roll + 26, s) * ease(land + 4, land + 26, lane.long - s);
    if (slip && aloft) up.addScaledVector(aside.crossVectors(way, up).normalize(), (slip * aloft) / SPAN).normalize();
    plane.high = lane.highAt(s) + rise * aloft * BODY;
    plane.pitch = (lane.highAt(s + 1.2) - lane.highAt(s - 1.2)) / (2.4 * BODY);
    // 도는 쪽으로 몸을 기울인다.
    flat(fore.subVectors(lane.at(front, s + 3.4), lane.at(back, s + 2.6)), up);
    const lean = plane.high - heightAt(up) > BODY ? Math.min(Math.max(angleTo(way, fore, up) * AIRPORT.turn * 0.17, -0.6), 0.6) : 0;
    plane.lean = mix(plane.lean || 0, lean, seconds ? follow(3, seconds) : 1);
    return plane;
  }

  /* 오가는 비행기 */
  const planes = new Map(); // 공항 → 비행기들 { turn 몇 번째인지, trip 몇 번 다녔는지, stage 'gate' 세워둠, 'taxi' 땅에서 옮겨감, 'fly' 하늘길, 'drop' 저쪽에서 짐 내리는 중, at 지금 있는 공항, x, z, a 거기서의 자리와 방향, path 지나갈 자리들, face 다 가서 볼 쪽, next 그다음 단계, lane, ends, s, pace, home 돌아가는 중인지, load, strip 활주로를 차지한 공항, wait, up, way, high }
  let guests = []; // 손님을 내려주고 돌아가는 비행기
  let liner = null; // 내가 타고 가는 비행기
  let parcels = []; // 내 차를 싣고 가는 비행기들
  const all = () => [...planes.values(), guests].flat();
  // 그 활주로를 쓰는 다른 비행기
  const guestsNow = () => [...(liner ? [liner] : []), ...parcels];
  const heldBy = (item, self) => all().find((plane) => plane !== self && plane.strip === item) || guestsNow().find((plane) => plane !== self && ((plane.ends[0] === item && plane.s < 12) || (plane.ends[1] === item && plane.lane.long - plane.s < AIRPORT.hold * 2)));
  const facing = (side) => (side * Math.PI) / 2; // 활주로에서 옆을 볼 때의 방향
  // 땅에서의 자리(x, z, a)를 지구 위의 자리로 옮긴다.
  function settle(plane) {
    const { at, x, z, a } = plane;
    spotAt(at, [x, z], plane.up);
    flat(plane.way.subVectors(spotAt(at, [x + Math.sin(a), z + Math.cos(a)], front), plane.up), plane.up);
    Object.assign(plane, { high: groundOf(at), pitch: 0, lean: 0 });
  }
  // 땅에서 천천히 옮겨간다. 다 가서 face를 보면 참
  function taxi(plane, seconds) {
    const [next] = plane.path;
    const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
    const [dx, dz] = next ? [next[0] - plane.x, next[1] - plane.z] : [0, 0];
    const turn = wrap((next ? Math.atan2(dx, dz) : plane.face) - plane.a);
    plane.a += Math.min(Math.max(turn, -2.1 * seconds), 2.1 * seconds);
    if (!next) return Math.abs(turn) < 0.02;
    const far = Math.hypot(dx, dz);
    const pace = AIRPORT.taxi * Math.max(Math.cos(turn), 0) ** 3 * Math.min(0.3 + far, 1);
    plane.pace += (pace - plane.pace) * follow(4, seconds);
    const step = Math.min(plane.pace * seconds, far);
    plane.x += Math.sin(plane.a) * step;
    plane.z += Math.cos(plane.a) * step;
    if (far < 0.2) plane.path.shift();
    return false;
  }
  // 활주로 끝으로 가서 뜬다.
  const depart = (plane, from, to, path) => {
    const lane = laneOf(from, to);
    Object.assign(plane, { stage: 'taxi', next: 'fly', lane, ends: [from, to], s: 0, strip: from, path: [...path, [-lane.out * start, strip]], face: facing(lane.out) });
  };
  const parked = (port, turn) => ({ stage: 'gate', at: port.garage, x: gates[turn % gates.length], z: gateOf(port.garage), a: 0, pace: 0, load: '', strip: null, lane: null, home: false });
  function drive(plane, seconds, port) {
    if (plane.stage === 'gate' || plane.stage === 'drop') {
      plane.wait -= seconds;
      if (plane.wait > 0) return;
    }
    if (plane.stage === 'gate') {
      const { garage, routes } = port;
      const jobs = routes.filter(({ busy, to }) => busy > 0 && portOf(to.garage));
      const job = jobs[(plane.trip + plane.turn) % Math.max(jobs.length, 1)];
      plane.load = job?.item || '';
      plane.wait = 0.5;
      if (!job || heldBy(garage, plane)) return;
      Object.assign(plane, { trip: plane.trip + 1, home: false });
      depart(plane, garage, job.to.garage, [[plane.x, 1.4]]);
      return;
    }
    if (plane.stage === 'drop') {
      const [from, to] = plane.ends;
      Object.assign(plane, { load: '', home: true });
      depart(plane, to, from, []);
      return;
    }
    if (plane.stage === 'taxi') {
      if (!taxi(plane, seconds)) return;
      Object.assign(plane, { stage: plane.next, a: plane.face, pace: 0, ...(plane.next === 'gate' && { strip: null, wait: AIRPORT.wait }) });
      return;
    }
    // 하늘길: 달려서 뜨고, 가까워지면 천천히 내린다. 저쪽 활주로를 누가 쓰고 있으면 더 천천히 다가간다.
    const { long } = plane.lane;
    const goal = plane.ends[1];
    const left = long - plane.s;
    if (plane.s > 11 && plane.strip === plane.ends[0]) plane.strip = null;
    if (left < AIRPORT.hold && plane.strip !== goal && !heldBy(goal, plane)) plane.strip = goal;
    let speed = Math.min(1.6 + plane.s * 0.75, 0.7 + left * 0.8, AIRPORT.speed + long / AIRPORT.haste);
    if (plane.strip !== goal && left < AIRPORT.hold * 1.4) speed = Math.min(speed, Math.max((left - 12) * 0.4, 2.4));
    plane.pace += (speed - plane.pace) * follow(speed < plane.pace ? 5 : 2.2, seconds);
    plane.s = Math.min(plane.s + plane.pace * seconds, long);
    if (left > 0.04) return;
    const { into } = plane.lane;
    Object.assign(plane, { at: goal, x: into * stop, z: strip, a: facing(into), pace: 0, strip: goal });
    if (plane.home) {
      const x = gates[plane.turn % gates.length];
      Object.assign(plane, { stage: 'taxi', next: 'gate', path: [[x, 1.3], [x, gateOf(goal)]], face: 0 });
    } else Object.assign(plane, { stage: 'drop', wait: AIRPORT.wait });
  }
  let spun = 0;
  // 비행기 하나를 그린다. kind: 모형, land: 어느 나라의 색인지, k: 크기, fast: 프로펠러가 도는지
  function draw(plane, kind, tint, grow, fast) {
    const k = grow * PLANE_SIZE[kind];
    const long = PLANE_LONG[kind] * k;
    const at = (out, side) => {
      out.copy(plane.up).addScaledVector(plane.way, (side * long) / SPAN).normalize();
      return Object.assign(out, { high: plane.high + side * plane.pitch * long * BODY });
    };
    cars.seat(at(back, -1), at(front, 1), 0, k);
    if (plane.lean) cars.tilt(-plane.lean);
    cars.put(kind);
    cars.put(`${kind}Paint`, tint);
    PROPS_AT[kind].forEach((spots, i) => cars.put('blades', '#ffffff', spots, 0, kind === 'prop' ? 1.1 : 1, undefined, (fast ? spun * 23 : 0) + i));
    if (kind === 'jet' && plane.stage !== 'taxi' && plane.s > 60 && plane.lane.long - plane.s > 60) cars.put('streak');
  }
  function show(plane, k, grown, seconds, port) {
    if (plane.stage === 'fly') place(plane, { slip: 1.6 + plane.turn, rise: plane.turn * 1.3, seconds });
    else settle(plane);
    // 땅에 있는 비행기는 멀리서 건물에 가려지니 사라지고, 손님을 내려준 비행기는 조금 날아가다가 사라진다.
    const big = k * (plane.stage === 'fly' ? 1 : 1 - ease(1.5, 2.2, grown)) * (plane.guest && plane.stage === 'fly' ? 1 - ease(46, 64, plane.s) : 1);
    if (plane.up.dot(eye) < 0 || big < 0.05) return;
    draw(plane, plane.kind || kindOf(port.garage), planePaint(plane.guest ? plane.land : port.garage.home), big, plane.stage !== 'gate' && plane.stage !== 'drop');
    // 짐을 싣고 내리는 동안에는 곁에 짐이 놓인다.
    if (plane.load && (plane.stage === 'gate' || plane.stage === 'drop')) cars.put('goods', loadOf(plane.load)[1], [0.62, AIRPORT.floor * -0.3, -0.7], 0, 0.62);
  }

  const swell = (away) => 1 + (Math.max(1, (away / HOME_LOOK.grow) ** HOME_LOOK.power) - 1) * AIRPORT.far; // 멀리서 볼 때 비행기가 커지는 정도
  return {
    check,
    swell,
    portsNow: () => ports,
    portOf,
    laneOf,
    place,
    kindOf,
    spotAt,
    planes: all,
    held: (item, self = liner) => Boolean(heldBy(item, self)), // self: 그 활주로를 쓰려는 비행기
    loadOn: ({ from: { garage, many } }) => AIRPORT.carry[garage.tier || 0] * many * (garage.fuel > 0 ? burnsOf(garage)?.boost || 1 : 1),
    sendOff({ ends: [from, to], lane, kind, land: home }) {
      guests.push({ guest: true, kind, land: home, turn: 0, trip: 0, stage: 'drop', wait: 1.6, load: '', at: to, x: lane.into * stop, z: strip, a: facing(lane.into), path: [], pace: 0, lane, ends: [from, to], s: 0, home: false, strip: to, up: new THREE.Vector3(), way: new THREE.Vector3() });
    },
    clear() {
      planes.clear();
      guests = [];
      checked = '';
      ports = [];
    },
    // on: 보여줄지, film: 되감는 중이라 내가 탄 비행기만 보여줄지, away: 카메라 거리, at: 화면 한가운데의 자리, still: 움직이지 않을지, liner: 내가 타고 가는 비행기(없으면 null), parcels: 내 차를 싣고 가는 비행기들
    update({ on, film, away, at: middle, seconds, still, liner: mineNow, parcels: sent }) {
      [liner, parcels] = film ? [null, []] : [mineNow, sent];
      eye.copy(middle);
      if (!on || (!ports.length && !mineNow) || (film && !mineNow)) {
        cars.hide();
        return;
      }
      spun += still ? 0 : seconds;
      const grown = Math.max(1, (away / HOME_LOOK.grow) ** HOME_LOOK.power);
      const k = swell(away);
      cars.clear();
      if (!film) {
        ports.forEach((port) => {
          const list = planes.get(port.garage) || [];
          planes.set(port.garage, list);
          while (list.length < port.many) list.push({ turn: list.length, trip: list.length, ends: [], s: 0, wait: list.length * 2.5, path: [], up: new THREE.Vector3(), way: new THREE.Vector3(), ...parked(port, list.length) });
          list.length = port.many;
        });
        [...planes.keys()].forEach((item) => { if (!portOf(item)) planes.delete(item); });
        guests = guests.filter(({ stage, s, ends }) => ends.every(portOf) && !(stage === 'fly' && s > 64));
        const seen = away < HOME_LOOK.grow * 12;
        ports.forEach((port) => planes.get(port.garage).forEach((plane) => {
          if (plane.stage !== 'gate' && !plane.ends.every(portOf)) Object.assign(plane, parked(port, plane.turn), { wait: 1 }); // 가던 공항을 허물었다.
          drive(plane, still ? 0 : seconds, port);
          if (seen) show(plane, k, grown, seconds, port);
        }));
        guests.forEach((plane) => {
          drive(plane, seconds, null);
          if (seen) show(plane, k, grown, seconds, null);
        });
        parcels.forEach((plane) => draw(plane, plane.kind, planePaint(plane.land), plane.k, plane.stage === 'go'));
      }
      if (mineNow) draw(mineNow, mineNow.kind, planePaint(mineNow.land), mineNow.k, true);
      cars.show();
    },
  };
}
