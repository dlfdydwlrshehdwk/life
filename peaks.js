// 이름난 산: 어디에 있고, 얼마나 높고, 어떻게 생겼고, 그 나라다운 것이 무엇이 있는지. 땅에 세우고 높이를 재는 일은 mountains.js에 있다.
// 길이는 모두 사람 키를 1로 적는다. x는 동쪽, z는 남쪽, 산의 한가운데가 (0, 0)이다.

/* ---------- 산의 모양을 만드는 도구. 그 자리의 높이를 돌려준다 ---------- */

// 뾰족한 산. ridges: 능선 수, turn: 능선이 뻗는 쪽, bend: 클수록 비탈이 오목하다, deep: 능선 사이 골짜기가 깊은 정도
const coneAt = (x, z, [cx, cz, high, wide], { ridges = 4, turn = 0, bend = 1.15, deep = 0.5 } = {}) => {
  const left = 1 - Math.hypot(x - cx, z - cz) / wide;
  if (left <= 0) return 0;
  return high * left ** (bend + deep * (0.5 - 0.5 * Math.cos(ridges * (Math.atan2(z - cz, x - cx) - turn))));
};
// 둥근 산. flat이 클수록 꼭대기가 평평하고 옆이 가파르다.
const domeAt = (x, z, [cx, cz, high, wide], flat = 2, bend = 1) => {
  const far = Math.hypot(x - cx, z - cz) / wide;
  return far >= 1 ? 0 : high * (1 - far ** flat) ** bend;
};
// 꼭대기가 움푹 파인 화산. rim: 분화구 반지름, floor: 분화구 바닥 높이, flat: 바닥이 분화구의 몇 배인지, jag: 테두리가 들쭉날쭉한 정도
const craterAt = (x, z, { high, wide, rim, floor, flat = 0.5, bend = 1.4, jag = 0 }) => {
  const far = Math.hypot(x, z);
  const top = high * (1 - jag * (0.5 + 0.5 * Math.sin(Math.atan2(z, x) * 3 + 1)));
  if (far < rim) return mix(floor, top, clamp01((far / rim - flat) / (1 - flat)));
  const left = 1 - (far - rim) / (wide - rim);
  return left <= 0 ? 0 : top * left ** bend;
};
// 절벽으로 둘러싸인 탁자 같은 산. top: 평평한 곳의 반지름, cliff: 절벽이 끝나는 반지름, low: 절벽 아래의 높이
const bluffAt = (x, z, [cx, cz, high, wide], { top, cliff, low }) => {
  const far = Math.hypot(x - cx, z - cz);
  if (far < top) return high;
  if (far < cliff) return mix(high, low, (far - top) / (cliff - top));
  return far >= wide ? 0 : low * (1 - (far - cliff) / (wide - cliff));
};

/* ---------- 산에 두는 것들. 앞이 +Z ---------- */

const tentOf = (kit, color, dark) => {
  const [w, h, d] = [0.55, 0.72, 0.75];
  kit.triangles([-w, 0, d, w, 0, d, 0, h, d, w, 0, -d, -w, 0, -d, 0, h, -d], dark);
  kit.triangles([w, 0, d, w, 0, -d, 0, h, -d, w, 0, d, 0, h, -d, 0, h, d, -w, 0, -d, -w, 0, d, 0, h, d, -w, 0, -d, 0, h, d, 0, h, -d], color);
  kit.triangles([-0.17, 0.02, d + 0.01, 0.17, 0.02, d + 0.01, 0, 0.5, d + 0.01], LAMP);
};
// 히말라야의 기도 깃발. 파랑, 하양, 빨강, 초록, 노랑 순서다.
const prayerFlags = (kit, high = 2, far = 3, lines = 4) => {
  const colors = ['#3f7fc4', '#f4f1e8', '#d8443a', '#4f9450', '#f0c65c'];
  kit.tube(0.04, 0.05, high, 0, 0, 0, '#8a6a4c', 6);
  for (let i = 0; i < lines; i += 1) {
    const [a, b] = [Math.cos((i / lines) * 6.283 + 0.4), Math.sin((i / lines) * 6.283 + 0.4)];
    const at = (k) => [a * far * k, mix(high * 0.96, 0.1, k) - 0.5 * k * (1 - k) * high * 0.6, b * far * k];
    for (let n = 0; n < 9; n += 1) {
      kit.beam(at(n / 9), at((n + 1) / 9), 0.02, '#cbb98f');
      const [x, y, z] = at((n + 0.5) / 9);
      kit.box(0.26, 0.2, 0.012, x, y - 0.22, z, colors[(n + i) % 5], -Math.atan2(b, a));
    }
  }
};
const cairnOf = (kit, size = 1) => [[0.42, 0], [0.33, 0.24], [0.24, 0.44], [0.15, 0.6]].forEach(([r, y], i) => kit.tube(r * 0.82 * size, r * size, 0.24 * size, 0, y * size, 0, ['#8d8f8f', '#a5a6a5', '#97999a', '#b9b7b0'][i], 6, i));
const hutOf = (kit, wall, roof, [w, h, d] = [1.5, 0.8, 1]) => {
  kit.box(w, h, d, 0, 0, 0, wall);
  const [a, b, top] = [w / 2 + 0.14, d / 2 + 0.14, h + d * 0.62];
  kit.triangles([-a, h, b, a, h, b, a, top, 0, -a, h, b, a, top, 0, -a, top, 0, a, h, -b, -a, h, -b, -a, top, 0, a, h, -b, -a, top, 0, a, top, 0], roof);
  kit.triangles([a, h, b, a, h, -b, a, top, 0, -a, h, -b, -a, h, b, -a, top, 0], wall);
  kit.triangles([-a, h, b, -a, h, -b, a, h, -b, -a, h, b, a, h, -b, a, h, b], roof);
  kit.box(0.3, 0.52, 0.03, 0, 0, d / 2, '#5f4129');
  [-0.45, 0.45].forEach((x) => kit.box(0.2, 0.2, 0.03, x * w * 0.7, h * 0.4, d / 2, LAMP));
};
const CAMP = { base: [0.6, 0.8, '#8d877b'], tall: 0.8, near: 2, stairs: false };
const CABLE = { base: [0.35, 0.3], near: 0, say: '케이블카를 타는 곳이에요. 두 봉우리 사이를 오가요', tall: 1.1 };
// 못 쓰게 된 돌담
const ruinOf = (kit, w, d, color) => {
  kit.box(w, 0.62, 0.16, 0, 0, -d / 2, color);
  kit.box(0.16, 0.5, d, -w / 2, 0, 0, color);
  kit.box(0.16, 0.7, d, w / 2, 0, 0, color);
  kit.box(w * 0.32, 0.55, 0.16, -w * 0.34, 0, d / 2, color);
  kit.box(w * 0.32, 0.42, 0.16, w * 0.34, 0, d / 2, color);
};
const yurtOf = (kit) => {
  kit.tube(0.95, 0.95, 0.62, 0, 0, 0, '#efe6d2', 14);
  kit.tube(0.97, 0.97, 0.1, 0, 0.36, 0, '#b8443a', 14);
  kit.tube(0.18, 1.04, 0.5, 0, 0.62, 0, '#d9ccae', 14);
  kit.tube(0.2, 0.2, 0.06, 0, 1.1, 0, '#8a5c34', 8);
  kit.box(0.36, 0.52, 0.06, 0, 0, 0.94, '#2f7fa8');
  kit.box(0.16, 0.16, 0.05, 0, 0.26, 0.97, LAMP);
};

/* ---------- 이름난 산 ---------- */

// name: 이름, land: 있는 나라, at: [위도, 경도], high와 wide: 높이와 반지름, tale: 처음 다가갔을 때 하는 말
// shape(x, z): 그 자리의 높이
// 색. low: 아래쪽, mid: 가운데, rock: 가파른 곳, snow: 눈(높이의 몇 배부터 눈인지는 line), tree: low가 어디까지 올라가는지, over(면): 따로 칠할 곳이면 색
// trees: 심는 나무 [종류, 몇 그루, 가운데에서 얼마나 떨어진 데부터, 어디까지], grow: 나무가 자라는 높이의 끝(1이면 꼭대기까지)
// cold: 높이의 몇 배부터 털옷이 있어야 하는지, ice: 몇 배부터 얼음벽이라 쇠곡괭이가 있어야 하는지, ponds: 샘이나 호수 [x, z, 크기, 물 높이. 적으면 샘 모형 대신 넓은 호수로 그린다], smoke: 연기 나는 자리
// closed: 오르지 않는 산이면 그 까닭, tall: 실제 높이(m). 이름표와 오르는 동안의 높이에 쓴다.
// props({ put(x, z, 돌린 각도, 만들기, { base 축대 [반너비, 반깊이, 돌 색], say 누르면 하는 말, tall 키, wide 반너비, near 평평한 자리를 찾아 옮겨도 되는 거리 }), trail(지나는 자리들, 폭, 색), block(x, z, 크기), highAt(x, z) }): 산에 두는 것
const PEAKS = {
  everest: {
    name: '에베레스트', land: '네팔', tall: 8849, at: [27.99, 86.93], high: 62, wide: 54, tale: '세계에서 가장 높은 산이에요',
    shape: (x, z) => Math.max(
      coneAt(x, z, [0, 0, 62, 54], { ridges: 3, turn: 0.5, bend: 1.12, deep: 0.75 }),
      coneAt(x, z, [13, 13, 49, 26], { ridges: 3, turn: 0.9, deep: 0.5 }),
      coneAt(x, z, [-8, 18, 42, 24], { ridges: 2, turn: 0.2, bend: 1.1, deep: 0.7 }),
      coneAt(x, z, [-24, -12, 30, 24], { ridges: 4, turn: 0.3, deep: 0.5 }),
    ),
    low: '#8f8c6c', mid: '#84786c', rock: '#6b6059', line: 0.4, tree: 0.12, grow: 0.12, cold: 0.42, ice: 0.8,
    over: ({ k, steep }) => (k > 0.845 && k < 0.885 && steep > 0.7 ? '#cfa65a' : ''), // 꼭대기 아래의 노란 띠
    props({ put }) {
      [[-21, 27, 0.3, '#f0a030'], [-19, 29, -0.4, '#d8443a'], [-22.5, 29.5, 0.9, '#f0c65c'], [-18.6, 26.6, 1.2, '#3f7fc4'], [-20.5, 31, 0, '#f0a030']].forEach(([x, z, turn, color]) => put(x, z, turn, (kit) => tentOf(kit, color, '#8a4a2a'), { ...CAMP, say: '에베레스트 베이스캠프예요. 등반대가 여기서 몸을 풀고 올라가요' }));
      put(-20.4, 28.7, 0, (kit) => {
        prayerFlags(kit, 2.6, 3.4, 5);
        cairnOf(kit, 1.1);
      }, { say: '타르초예요. 바람이 깃발에 적힌 기도문을 멀리 실어 나른대요', tall: 2.6 });
      // 산기슭의 흰 불탑
      put(-32, 40, 0.4, (kit) => {
        kit.box(1.9, 0.35, 1.9, 0, 0, 0, '#e9e3d4');
        kit.box(1.4, 0.35, 1.4, 0, 0.35, 0, '#f4f1e8');
        kit.ball(0.68, 0, 0.98, 0, '#fbf8f0', 14);
        kit.box(0.42, 0.36, 0.42, 0, 1.5, 0, '#f0c65c');
        [-0.09, 0.09].forEach((x) => kit.box(0.07, 0.05, 0.02, x, 1.68, 0.21, '#26425f'));
        kit.tube(0.02, 0.2, 0.75, 0, 1.86, 0, '#d9a53a', 8);
      }, { base: [0.95, 0.95, '#cfc7b6'], say: '흰 불탑이에요. 산에 오르기 전에 들러 무사하기를 빌어요', tall: 2.6 });
      put(-34.6, 40.8, 0, (kit) => prayerFlags(kit, 1.8, 2.4, 4), { say: '타르초예요. 바람이 깃발에 적힌 기도문을 멀리 실어 나른대요', tall: 1.8 });
    },
  },
  k2: {
    name: 'K2', land: '파키스탄', tall: 8611, at: [35.88, 76.51], high: 56, wide: 42, tale: '세계에서 두 번째로 높고, 오르기는 가장 어려운 산이에요',
    shape: (x, z) => Math.max(
      coneAt(x, z, [0, 0, 56, 42], { ridges: 4, turn: 0.4, bend: 1.2, deep: 0.6 }),
      coneAt(x, z, [-17, 9, 34, 23], { ridges: 3, turn: 0.2 }),
      coneAt(x, z, [15, -13, 31, 22], { ridges: 3, turn: 1.1 }),
      coneAt(x, z, [10, 19, 25, 19], { ridges: 4, turn: 0.7 }),
    ),
    low: '#8a8272', mid: '#7b7069', rock: '#5f5853', line: 0.38, tree: 0.08, grow: 0.08, cold: 0.4, ice: 0.74,
    props({ put }) {
      [[-6, 33, 0.2, '#d8443a'], [-4, 34.4, -0.5, '#f0c65c'], [-7.4, 35, 0.8, '#f0a030']].forEach(([x, z, turn, color]) => put(x, z, turn, (kit) => tentOf(kit, color, '#7a3a2a'), { ...CAMP, say: 'K2 베이스캠프예요. 세상에서 가장 오르기 힘든 산 앞이에요' }));
      put(-2, 32.5, 0, (kit) => cairnOf(kit, 1.5), { say: '돌아오지 못한 등반대를 기리는 돌탑이에요' }); // 먼저 간 사람들을 기리는 돌탑
    },
  },
  nandadevi: {
    name: '난다데비', land: '인도', tall: 7816, at: [30.38, 79.97], high: 48, wide: 42, tale: '인도 사람들이 여신으로 모시는 쌍둥이 봉우리예요',
    shape: (x, z) => Math.max(
      coneAt(x, z, [-4, 0, 48, 38], { ridges: 4, turn: 0.1, deep: 0.55 }),
      coneAt(x, z, [9, 2, 43, 33], { ridges: 3, turn: 0.2, deep: 0.5 }),
      coneAt(x, z, [-14, 20, 25, 20], { ridges: 3, turn: 0.6 }),
      coneAt(x, z, [18, -18, 27, 22], { ridges: 4, turn: 0.3 }),
    ),
    low: '#7f9558', mid: '#857a69', rock: '#6c625a', line: 0.44, tree: 0.24, grow: 0.22, cold: 0.46, trees: [['pine', 46, 0.55, 0.96]],
    props({ put }) {
      // 돌로 쌓은 작은 사원과 주황 깃발
      put(2, 34, 0, (kit) => {
        kit.box(2.2, 0.3, 2.2, 0, 0, 0, '#a89a84');
        kit.box(1.3, 0.95, 1.3, 0, 0.3, 0, '#b9aa92');
        [[0.66, 0.62, 0.4, 1.25], [0.58, 0.52, 0.45, 1.65], [0.48, 0.38, 0.45, 2.1], [0.34, 0.2, 0.4, 2.55]].forEach(([a, b, h, y]) => kit.tube(b, a, h, 0, y, 0, '#cbb79a', 8, 0.39));
        kit.tube(0.22, 0.24, 0.12, 0, 2.95, 0, '#d9a53a', 10);
        kit.box(0.42, 0.66, 0.05, 0, 0.3, 0.66, '#4a372c');
        kit.box(0.2, 0.3, 0.06, 0, 0.5, 0.67, LAMP);
        kit.tube(0.025, 0.025, 1.4, 0.2, 2.9, 0, '#8a6a4c', 5);
        kit.triangles([0.2, 4.2, 0, 0.2, 3.7, 0, 1, 3.95, 0, 0.2, 4.2, 0, 1, 3.95, 0, 0.2, 3.7, 0], '#f08a2c');
      }, { base: [1.1, 1.1], say: '돌로 쌓은 힌두교 사원이에요. 주황 깃발이 산바람에 날려요', tall: 3.4 });
    },
    solids: [[2, 34, 1.2]],
  },
  fuji: {
    name: '후지산', land: '일본', tall: 3776, at: [35.36, 138.73], high: 15, wide: 13, tale: '일본에서 가장 높고, 눈 모자를 쓴 고깔 모양 화산이에요',
    shape: (x, z) => craterAt(x, z, { high: 15, wide: 13, rim: 1.5, floor: 14, bend: 1.32, jag: 0.03 }),
    low: '#5f8f52', mid: '#6f6660', rock: '#655a58', line: 0.68, tree: 0.3, grow: 0.28, rough: 0.012, rag: 0.16, trees: [['pine', 26, 0.62, 0.98]],
    props({ put, trail }) {
      trail([[0.6, 12.4], [2.4, 10.4], [-0.6, 8.6], [1.8, 6.8], [-0.4, 5.2], [1, 3.6], [0.2, 1.7], [-0.8, 1.3], [-1.3, 0.5], [-1.15, -0.4]], 0.42, '#a98f74');
      put(0.6, 12.3, 0, (kit) => {
        [-0.8, 0.8].forEach((x) => kit.tube(0.09, 0.11, 1.9, x, 0, 0, '#d8443a', 10));
        kit.box(2.3, 0.16, 0.2, 0, 1.9, 0, '#d8443a');
        kit.box(2.6, 0.12, 0.28, 0, 2.05, 0, '#3a3336');
        kit.box(1.75, 0.12, 0.14, 0, 1.5, 0, '#d8443a');
        kit.box(0.2, 0.3, 0.1, 0, 1.62, 0, '#3a3336');
      }, { say: '신사의 도리이예요. 여기서부터 꼭대기까지 산길이 이어져요', tall: 2.2, wide: 1.1 });
      put(3, 7.2, 0.4, (kit) => hutOf(kit, '#8a6a4c', '#4a4f57', [1.3, 0.6, 0.8]), { base: [0.65, 0.4, '#6f6660'], say: '후지산 산장이에요. 밤에 쉬었다가 꼭대기에서 해돋이를 봐요', tall: 1.3 });
    },
  },
  baekdu: {
    name: '백두산', land: '한반도', tall: 2744, at: [41.99, 128.08], high: 24, wide: 25, tale: '한반도에서 가장 높은 산. 꼭대기에 하늘 호수 천지가 있어요',
    shape: (x, z) => craterAt(x, z, { high: 24, wide: 25, rim: 7.4, floor: 20.8, flat: 0.64, bend: 1.3, jag: 0.1 }),
    low: '#5d8f57', mid: '#8c8378', rock: '#77706a', line: 0.8, tree: 0.34, grow: 0.34, rough: 0.02, trees: [['pine', 60, 0.6, 0.98]], ponds: [[0, 0, 6.2, 0.4]],
  },
  halla: {
    name: '한라산', land: '대한민국', tall: 1947, at: [33.36, 126.53], high: 3.6, wide: 3.4, tale: '제주도 한가운데 솟은 화산. 꼭대기에 백록담이 있어요',
    shape: (x, z) => craterAt(x, z, { high: 3.6, wide: 3.4, rim: 0.85, floor: 3.25, bend: 1.15, jag: 0.03 }),
    low: '#5f9a4c', mid: '#7f9358', rock: '#5c5552', line: 2, tree: 0.55, grow: 0.4, rough: 0.012, ponds: [[0, 0, 0.62, 0.07]],
    props({ put }) {
      // 돌하르방
      [[-0.45, 0.1], [0.45, -0.1]].forEach(([x, turn]) => put(x, 1.6, turn, (kit) => {
        kit.tube(0.15, 0.19, 0.42, 0, 0, 0, '#57524f', 9);
        kit.ball(0.17, 0, 0.55, 0, '#625c58', 10);
        kit.tube(0.12, 0.17, 0.14, 0, 0.66, 0, '#4b4644', 9);
        [-0.06, 0.06].forEach((e) => kit.ball(0.035, e, 0.58, 0.15, '#3a3533', 6));
        kit.box(0.05, 0.1, 0.05, 0, 0.47, 0.16, '#4b4644');
        kit.beam([-0.17, 0.32, 0.05], [0.02, 0.26, 0.19], 0.06, '#4b4644');
        kit.beam([0.17, 0.22, 0.05], [-0.02, 0.16, 0.19], 0.06, '#4b4644');
      }, { say: '돌하르방이에요. 제주를 지켜주는 돌 할아버지예요', tall: 0.9, wide: 0.35 }));
    },
  },
  seorak: {
    name: '설악산', land: '대한민국', tall: 1708, at: [38.12, 128.44], high: 14, wide: 11, tale: '가을 단풍과 흰 바위 봉우리로 이름난 산이에요',
    shape: (x, z) => Math.max(
      coneAt(x, z, [-0.6, 0.4, 14, 11], { ridges: 5, turn: 0.5, bend: 1.08, deep: 0.55 }),
      coneAt(x, z, [-4.2, 3.4, 8.6, 5.6], { ridges: 4, turn: 0.2, bend: 1.1, deep: 0.4 }),
      coneAt(x, z, [-4.6, -3.2, 8, 5.6], { ridges: 4, turn: 0.9, bend: 1.1, deep: 0.4 }),
    ),
    low: '#5a9148', mid: '#75904f', rock: '#cbc6b8', line: 2, tree: 0.66, grow: 0.62, bare: 1.95, trees: [['round', 38, 0.35, 0.97], ['pine', 12, 0.3, 0.9]],
    props({ put }) {
      // 울산바위: 병풍처럼 늘어선 흰 바위. 등성이의 높이를 따라 한 덩어리로 깎아 세운다.
      put(-2.4, -7.6, 0.1, (kit) => {
        const ridge = [0, 1.1, 2, 1.5, 2.8, 2.5, 3.5, 3.1, 3.9, 2.7, 3, 1.8, 2.1, 0.9, 0];
        const slope = [[-1.1, 0], [-0.62, 0.62], [-0.2, 0.98], [0.2, 0.9], [0.66, 0.5], [1.2, 0]]; // [앞뒤, 등성이 높이의 몇 배]
        const spot = (i, j) => {
          const [z, k] = slope[j];
          const rough = (n) => scatter(i * 7.3 + j * 3.1 + n) - 0.5;
          return [(i - 7) * 0.4 + rough(0.2) * 0.26, k ? ridge[i] * (k + rough(0.5) * 0.22) : -0.7, z * (0.55 + ridge[i] * 0.16) + rough(0.8) * 0.2];
        };
        for (let i = 0; i < ridge.length - 1; i += 1) for (let j = 0; j < slope.length - 1; j += 1) {
          const [p, q, r, s] = [spot(i, j), spot(i, j + 1), spot(i + 1, j), spot(i + 1, j + 1)];
          kit.triangles([...p, ...q, ...r], ['#cbc6b8', '#bdb7a8', '#d8d3c6'][(i + j * 2) % 3]);
          kit.triangles([...r, ...q, ...s], ['#d3cec1', '#c4beb0', '#cbc6b8'][(i * 2 + j) % 3]);
        }
            }, { say: '울산바위예요. 흰 바위가 병풍처럼 늘어섰어요', tall: 4, wide: 2.4 });
      // 산기슭의 절
      put(-1.6, 9, 0, (kit) => {
        kit.box(2.3, 0.22, 1.6, 0, 0, 0, '#b9b3a5');
        kit.box(1.8, 0.72, 1.1, 0, 0.22, 0, '#e9dfc8');
        [-0.9, -0.3, 0.3, 0.9].forEach((x) => kit.tube(0.06, 0.06, 0.78, x, 0.22, 0.6, '#a8402f', 8));
        kit.box(2, 0.12, 1.3, 0, 0.94, 0, '#3f8f78');
        kit.tileRoof(2.9, 2.1, 0.62, 1.2, 0.2, 1.06, '#4a5360');
        kit.box(0.36, 0.5, 0.03, 0, 0.22, 0.56, '#6b4c34');
        [-0.6, 0.6].forEach((x) => kit.box(0.26, 0.3, 0.03, x, 0.42, 0.56, LAMP));
      }, { base: [1.2, 0.85], say: '신흥사예요. 설악산 기슭에 있는 오래된 절이에요', tall: 2 });
      put(0.5, 9.6, 0, (kit) => [0.42, 0.36, 0.3].forEach((r, i) => {
        kit.box(r, 0.22, r, 0, i * 0.32, 0, '#c9c4b8');
        kit.box(r * 1.5, 0.08, r * 1.5, 0, i * 0.32 + 0.22, 0, '#b5b0a4');
      }), { base: [0.3, 0.3], say: '절 앞의 석탑이에요. 돌을 얹고 소원을 비는 사람이 많아요', tall: 1.1, wide: 0.4 });
    },
    solids: [[-2.4, -7.6, 1.9], [-1.6, 9, 1.2]],
  },
  zhangjiajie: {
    name: '장자제', land: '중국', tall: 1080, at: [29.3, 110.45], high: 15, wide: 17, tale: '돌기둥 수천 개가 숲처럼 솟은 곳이에요',
    shape(x, z) {
      const base = domeAt(x, z, [0, 0, 3.4, 17], 2, 1.3);
      const pillars = [[0, 0, 15, 3], [-6.4, 2.6, 11.5, 2.1], [5.4, -5.2, 12.6, 2.2], [3.6, 6.8, 9.5, 1.9]];
      return Math.max(base, ...pillars.map(([a, b, high, r]) => (Math.hypot(x - a, z - b) < r ? high : base)));
    },
    low: '#5c9550', mid: '#6d9a58', rock: '#b09a80', line: 2, tree: 1, grow: 1, bare: 1.5, rough: 0.02, rings: 24, spokes: 46, trees: [['pine', 34, 0.3, 0.97]],
    props({ put }) {
      const spots = [[-3.6, -5.6, 9], [-8.6, -2.8, 8], [8.6, 1.4, 10], [-3.4, 8.2, 7.4], [9.6, -7, 7], [0.6, -9.4, 10.4], [-9.8, 6.4, 6.4], [7.4, 9.4, 6], [-6.6, -9.2, 7.2], [12.4, 4.6, 5], [1.2, 12, 5.6], [-12.6, 0.6, 5.4]];
      spots.forEach(([x, z, high], n) => put(x, z, n, (kit) => {
        const r = 0.78 + 0.34 * scatter(n + 0.2);
        // 가느다란 바위 기둥 네댓 개가 붙어 서 있고, 저마다 꼭대기에 풀과 소나무가 있다.
        for (let i = 0; i < 5; i += 1) {
          const [a, b] = i ? [Math.cos(i * 1.571 + n) * r * 0.55, Math.sin(i * 1.571 + n) * r * 0.55] : [0, 0];
          const top = high * (i ? 0.62 + 0.34 * scatter(n * 5 + i) : 1);
          const wide = r * (i ? 0.44 + 0.2 * scatter(n * 7 + i) : 0.66);
          const middle = top * (0.4 + 0.3 * scatter(n * 3 + i));
          kit.tube(wide * 0.96, wide * 1.1, middle + 1, a, -1, b, ['#ab957d', '#b8a388', '#a08a74'][(i + n) % 3], 6, i + n);
          kit.tube(wide * 0.84, wide * 0.99, top - middle, a, middle, b, ['#b8a388', '#a8927a', '#bfab90'][(i + n) % 3], 6, i + n);
          kit.tube(wide * 0.5, wide * 0.92, 0.2, a, top, b, i % 2 ? '#5c9550' : '#528a48', 6, i + n);
          if (i % 2) continue;
          kit.tube(0.03, 0.04, 0.3, a, top + 0.1, b, '#75543a', 5);
          kit.tube(0.001, 0.32, 0.8, a, top + 0.34, b, i ? '#2f6444' : '#3a7450', 6, i);
        }
      }));
    },
    solids: [[-3.6, -5.6, 1], [-8.6, -2.8, 1], [8.6, 1.4, 1], [-3.4, 8.2, 1], [9.6, -7, 1], [0.6, -9.4, 1], [-9.8, 6.4, 1], [7.4, 9.4, 1], [-6.6, -9.2, 1], [12.4, 4.6, 1], [1.2, 12, 1], [-12.6, 0.6, 1]],
  },
  huangshan: {
    name: '황산', land: '중국', tall: 1864, at: [30.13, 118.1], high: 15, wide: 12, tale: '바위틈에 선 소나무와 구름바다로 이름난 산이에요',
    shape: (x, z) => Math.max(
      coneAt(x, z, [0, 0, 15, 11.5], { ridges: 5, turn: 0.2, bend: 1.05, deep: 0.6 }),
      coneAt(x, z, [-4, -2.6, 12.4, 6.6], { ridges: 4, turn: 0.8, bend: 0.95, deep: 0.4 }),
      coneAt(x, z, [3.6, -3.8, 11, 6.4], { ridges: 4, turn: 0.1, bend: 0.95, deep: 0.4 }),
      coneAt(x, z, [3.4, 3.8, 8.6, 6], { ridges: 3, turn: 0.5, bend: 1, deep: 0.4 }),
    ),
    low: '#5c9150', mid: '#a9a192', rock: '#b9b1a2', line: 2, tree: 0.4, grow: 0.95, bare: 1.9, trees: [['pine', 44, 0.08, 0.95]],
    props({ put, trail }) {
      trail([[-0.6, 11.4], [-2.6, 9.6], [-0.2, 8], [-2, 6.2], [0.2, 4.6], [-1, 3], [0, 1.4], [0, 0.3]], 0.4, '#d6cfbf');
      // 손님을 맞는 소나무
      put(-1.9, 2.6, 0.3, (kit) => {
        kit.beam([0, 0, 0], [0.16, 1, 0], 0.12, '#75543a');
        kit.beam([0.16, 1, 0], [0.05, 1.6, 0], 0.09, '#75543a');
        [[0.75, 0.9, 0.7], [-0.45, 1.22, 0.55], [0.35, 1.5, 0.5], [0, 1.78, 0.36]].forEach(([x, y, r]) => {
          kit.beam([0.1, y - 0.12, 0], [x, y, 0], 0.05, '#75543a');
          kit.tube(r * 0.5, r, 0.14, x, y, 0, '#33694a', 9);
        });
      }, { say: '영객송이에요. 가지를 벌려 손님을 맞는 소나무예요', tall: 2 });
      // 산허리의 구름바다
      [[7.6, 2.4, 1.5], [-7.8, 1.6, 1.7], [-6.6, 6, 1.3], [6.4, -7, 1.5], [-1.6, -8.6, 1.7], [8.6, -2.4, 1.2], [-8.4, -4.2, 1.3], [5.4, 7, 1.2]].forEach(([x, z, size], n) => put(x, z, n, (kit) => {
        for (let i = 0; i < 11; i += 1) {
          const k = (i - 5) / 5;
          kit.add(new THREE.SphereGeometry(size * (0.5 - 0.3 * k * k) * (0.75 + 0.4 * scatter(n * 9 + i)), 10, 7).scale(1.15, 0.72, 1), '#ffffff', k * size * 1.7, 2 + 0.5 * scatter(n + i) * (1 - k * k), size * 0.55 * Math.sin(i * 2.4 + n));
        }
      }));
    },
  },
  chimgan: {
    name: '침간산', land: '우즈베키스탄', tall: 3309, at: [41.5, 70.05], high: 27, wide: 26, tale: '봄이면 튤립이 피는 풀밭에 유목민의 둥근 천막이 서요',
    shape: (x, z) => Math.max(
      coneAt(x, z, [0, 0, 27, 26], { ridges: 5, turn: 0.3, bend: 1.2, deep: 0.55 }),
      coneAt(x, z, [-10, -5, 19, 15], { ridges: 4, turn: 0.1 }),
      coneAt(x, z, [11, -4, 17, 15], { ridges: 4, turn: 0.6 }),
    ),
    low: '#83ab58', mid: '#a39a86', rock: '#b8ae9a', line: 0.62, tree: 0.3, grow: 0.3, cold: 0.72, trees: [['pine', 26, 0.55, 0.95]],
    props({ put }) {
      [[-3, 21, 0.2], [0.4, 22.6, -0.2], [3.4, 20.6, -0.5]].forEach(([x, z, turn]) => put(x, z, turn, yurtOf, { base: [0.95, 0.95, '#8d9a68'], say: '유르트예요. 유목민이 짐승을 따라 옮겨 다니며 사는 천막이에요', tall: 1.2 }));
      put(0.2, 19.6, 0, (kit) => {
        for (let i = 0; i < 26; i += 1) {
          const [x, z] = [(scatter(i) - 0.5) * 9, (scatter(i + 0.5) - 0.5) * 2.4];
          kit.tube(0.012, 0.012, 0.22, x, 0, z, '#4f9450', 4);
          kit.tube(0.07, 0.03, 0.1, x, 0.2, z, ['#d8443a', '#f0c65c', '#e8622c'][i % 3], 6);
        }
      });
    },
    solids: [[-3, 21, 1], [0.4, 22.6, 1], [3.4, 20.6, 1]],
  },
  sinai: {
    name: '시나이산', land: '이집트', tall: 2285, at: [28.62, 33.95], high: 17, wide: 13, tale: '붉은 화강암 산. 밤에 올라 해돋이를 보는 곳이에요',
    shape: (x, z) => Math.max(
      coneAt(x, z, [0, 0, 17, 13], { ridges: 5, turn: 0.4, bend: 1.05, deep: 0.55 }),
      coneAt(x, z, [-4.4, -3.4, 13, 8], { ridges: 4, turn: 0.2, bend: 1, deep: 0.4 }),
      coneAt(x, z, [4.8, -2.4, 11.6, 7.6], { ridges: 4, turn: 0.9, bend: 1, deep: 0.4 }),
    ),
    low: '#d0a274', mid: '#bb7d57', rock: '#a5654a', line: 2, tree: 0.22, grow: 0.1, bands: ['#bb7d57', '#a96a4b', '#c78d64', '#b27352'], band: 1.5,
    props({ put, trail }) {
      trail([[0.4, 11.6], [2.4, 9.8], [0, 8.2], [2, 6.6], [0.2, 5], [1.4, 3.4], [0.2, 1.4], [0, 0.3]], 0.4, '#e2c39a');
      // 성 카타리나 수도원
      put(-1.8, 11.2, 0, (kit) => {
        const wall = '#d9b483';
        kit.box(3, 0.95, 0.24, 0, 0, 1.1, wall);
        kit.box(3, 0.95, 0.24, 0, 0, -1.1, wall);
        [-1.4, 1.4].forEach((x) => kit.box(0.24, 0.95, 2.2, x, 0, 0, wall));
        kit.box(1.5, 1, 0.8, -0.2, 0, -0.2, '#e6c99a');
        kit.triangles([-0.95, 1, 0.2, 0.55, 1, 0.2, 0.55, 1.4, -0.2, -0.95, 1, 0.2, 0.55, 1.4, -0.2, -0.95, 1.4, -0.2, 0.55, 1, -0.6, -0.95, 1, -0.6, -0.95, 1.4, -0.2, 0.55, 1, -0.6, -0.95, 1.4, -0.2, 0.55, 1.4, -0.2, 0.55, 1, 0.2, 0.55, 1, -0.6, 0.55, 1.4, -0.2, -0.95, 1, -0.6, -0.95, 1, 0.2, -0.95, 1.4, -0.2], '#a8744c');
        kit.box(0.5, 1.7, 0.5, 0.85, 0, -0.5, '#e6c99a');
        kit.tube(0.02, 0.36, 0.34, 0.85, 1.7, -0.5, '#a8744c', 4, 0.785);
        kit.box(0.4, 0.55, 0.06, 0.3, 0, 1.21, '#5f4129');
        [-0.9, -0.45].forEach((x) => kit.box(0.16, 0.2, 0.05, x, 0.42, 1.21, LAMP));
        [[-0.95, 0.55], [0.95, 0.4], [0.5, 0.75]].forEach(([x, z]) => kit.tube(0.01, 0.15, 1.35, x, 0, z, '#3a6b45', 6));
      }, { base: [1.55, 1.25, '#b58a60'], say: '성 카타리나 수도원이에요. 천오백 년 가까이 이 산을 지켰어요', tall: 2 });
    },
    solids: [[-1.8, 11.2, 1.7]],
  },
  hafeet: {
    name: '하피트산', land: '아랍에미리트', tall: 1249, at: [24.06, 55.77], high: 11, wide: 15, tale: '사막에 길게 누운 바위산. 불 켜진 굽잇길이 꼭대기까지 이어져요',
    shape(x, z) {
      const along = 1 - (Math.abs(z) / 15) ** 2.2;
      const across = 1 - Math.abs(x) / 8.5;
      return along <= 0 || across <= 0 ? 0 : 11 * along * across ** 1.05 * (0.93 + 0.07 * Math.sin(z * 1.3));
    },
    low: '#dcb988', mid: '#c9a071', rock: '#b48a5e', line: 2, tree: 0.2, grow: 0.06, bands: ['#d0a878', '#bb9164', '#d9b487', '#c39a6c'], band: 1.1, rough: 0.02,
    props({ put, trail }) {
      const road = [[7.4, 8], [6.4, 1.6], [5.6, 6.6], [4.6, 0.4], [3.9, 5.4], [3, -0.8], [2.2, 3.6], [1.3, -1], [0.3, 1.8]];
      trail(road, 0.62, '#5d626b');
      road.slice(1, -1).forEach(([x, z], i) => put(x + 0.5, z + (i % 2 ? 0.55 : -0.55), 0, (kit) => {
        kit.tube(0.025, 0.035, 0.85, 0, 0, 0, '#4a5360', 5);
        kit.ball(0.09, 0, 0.9, 0, LAMP, 8);
      }));
      put(-1.1, 2.6, 0.6, (kit) => {
        kit.box(1.7, 0.75, 1, 0, 0, 0, '#efe6d2');
        kit.box(1.8, 0.1, 1.1, 0, 0.75, 0, '#c9a071');
        [-0.55, 0, 0.55].forEach((x) => kit.box(0.34, 0.3, 0.03, x, 0.24, 0.5, LAMP));
      }, { base: [0.9, 0.55, '#b48a5e'], say: '꼭대기 가까이에 있는 호텔이에요. 사막이 한눈에 내려다보여요', tall: 1 });
    },
  },
  elbrus: {
    name: '엘브루스산', land: '러시아', tall: 5642, at: [43.35, 42.44], high: 39, wide: 32, tale: '유럽에서 가장 높은 산. 봉우리 둘이 나란히 눈을 이고 있어요',
    shape: (x, z) => Math.max(
      coneAt(x, z, [-4.2, 0, 39, 29], { ridges: 3, turn: 0.4, bend: 1.12, deep: 0.25 }),
      coneAt(x, z, [5.4, 1.4, 37, 27], { ridges: 3, turn: 0.9, bend: 1.12, deep: 0.25 }),
      coneAt(x, z, [-14, 14, 18, 14], { ridges: 4, turn: 0.2 }),
    ),
    low: '#7b9a5a', mid: '#7f766c', rock: '#645b55', line: 0.36, tree: 0.18, grow: 0.17, rough: 0.03, cold: 0.42, trees: [['pine', 34, 0.6, 0.96]],
    props({ put }) {
      // 통 모양 대피소
      [[-2, 17.4], [0.2, 17.9], [2.4, 17.6], [4.4, 17]].forEach(([x, z], i) => put(x, z, 0.1 * i, (kit) => {
        kit.add(new THREE.CylinderGeometry(0.5, 0.5, 1.7, 12).rotateX(Math.PI / 2), i % 2 ? '#d8443a' : '#e8e2d2', 0, 0.55, 0);
        kit.box(0.34, 0.5, 0.04, 0, 0.18, 0.85, '#4a5360');
        kit.box(0.18, 0.18, 0.05, 0, 0.6, 0.86, LAMP);
      }, { base: [0.5, 0.85, '#7f766c'], say: '통 모양 대피소예요. 등반하는 사람들이 여기서 묵어 가요', tall: 1.1 }));
    },
    solids: [[-2, 17.4, 0.8], [0.2, 17.9, 0.8], [2.4, 17.6, 0.8], [4.4, 17, 0.8]],
  },
  klyuchi: {
    name: '클류쳅스카야 화산', land: '러시아', tall: 4754, at: [56.06, 160.5], high: 33, wide: 25, tale: '지금도 불을 뿜는, 유라시아에서 가장 높은 활화산이에요',
    shape: (x, z) => Math.max(
      craterAt(x, z, { high: 33, wide: 25, rim: 1.7, floor: 32, bend: 1.22, jag: 0.03 }),
      coneAt(x, z, [-10, 8, 14, 12], { ridges: 4, turn: 0.2 }),
    ),
    low: '#6f8f5f', mid: '#6a625e', rock: '#4f4846', line: 0.45, tree: 0.14, grow: 0.13, rough: 0.012, rag: 0.14, cold: 0.55, smoke: [[0, 0]], trees: [['snowy', 24, 0.66, 0.96]],
    over: ({ far, angle, k }) => (far < 1.5 && '#ff7a2a') || (k > 0.5 && [0.7, 2.6, 4.9].some((a, i) => Math.abs(((angle - a - Math.sin(far * 0.8) * 0.06 + 9.42) % 6.283) - 3.14) < 0.055 + 0.02 * i) && (k > 0.8 ? '#ff8a2e' : '#d8482a')) || '',
  },
  montblanc: {
    name: '몽블랑', land: '프랑스', tall: 4806, at: [45.83, 6.86], high: 36, wide: 31, tale: '흰 산이라는 뜻이에요. 알프스에서 가장 높고 바늘 같은 봉우리가 둘러섰어요',
    shape: (x, z) => Math.max(
      coneAt(x, z, [0, 0, 36, 30], { ridges: 4, turn: 0.2, bend: 1.05, deep: 0.45 }),
      coneAt(x, z, [-8, 3, 27, 17], { ridges: 3, turn: 0.3 }),
      coneAt(x, z, [9.4, -7.6, 28, 9], { ridges: 5, turn: 0.1, bend: 1.2, deep: 0.3 }),
      coneAt(x, z, [14.4, -10.6, 24, 7.4], { ridges: 5, turn: 0.8, bend: 1.25, deep: 0.3 }),
      coneAt(x, z, [5.6, -12.4, 22, 7], { ridges: 5, turn: 0.5, bend: 1.25, deep: 0.3 }),
    ),
    low: '#79a857', mid: '#8d857b', rock: '#6f6862', line: 0.45, tree: 0.27, grow: 0.25, rough: 0.03, cold: 0.5, trees: [['pine', 60, 0.55, 0.97]],
    props({ put }) {
      put(-6.6, 12.4, 0.3, (kit) => hutOf(kit, '#b98449', '#5a6480'), { base: [0.75, 0.5], say: '알프스 산장이에요. 걷다 지친 사람들이 수프를 먹고 가요', tall: 1.5 });
      // 산기슭 마을 샤모니의 통나무집들과 교회
      [[4, 26.4, -0.2, '#a9743f', '#7a4a34'], [7, 25, 0.3, '#c9a070', '#8c4a36'], [1.4, 27.4, 0.5, '#8a5c34', '#5d4a40']].forEach(([x, z, turn, wall, roof]) => put(x, z, turn, (kit) => hutOf(kit, wall, roof, [1.7, 0.95, 1.2]), { base: [0.85, 0.6], say: '몽블랑 아랫마을 샤모니의 통나무집이에요', tall: 1.7 }));
      put(4.6, 23.6, 0, (kit) => {
        kit.box(1, 0.9, 1.6, 0, 0, -0.5, '#efe6d2');
        kit.box(0.6, 1.9, 0.6, 0, 0, 0.5, '#f4ead6');
        kit.tube(0.01, 0.44, 1.2, 0, 1.9, 0.5, '#5a6480', 4, 0.785);
        kit.box(0.24, 0.42, 0.03, 0, 0, 0.8, '#5f4129');
        kit.box(0.16, 0.2, 0.03, 0, 1.1, 0.8, LAMP);
      }, { base: [0.5, 1.3], say: '샤모니의 교회예요. 종소리가 골짜기에 울려 퍼져요', tall: 3 });
    },
    solids: [[-6.6, 12.4, 0.9], [4, 26.4, 1.1], [7, 25, 1.1], [1.4, 27.4, 1.1], [4.6, 23.6, 1.1]],
  },
  vesuvius: {
    name: '베수비오산', land: '이탈리아', tall: 1281, at: [40.95, 14.62], high: 10, wide: 9, tale: '먼 옛날 폼페이를 재로 덮은 화산이에요',
    shape: (x, z) => Math.max(
      craterAt(x, z, { high: 10, wide: 9, rim: 1.35, floor: 9.1, bend: 1.2, jag: 0.06 }),
      Math.hypot(x, z) > 2.6 && z < 1 ? 6.4 * clamp01(1 - Math.abs(Math.hypot(x, z) - 4.4) / 2.6) * clamp01((1 - z) / 3) : 0, // 옛 분화구의 테두리
    ),
    low: '#7fa850', mid: '#8a6a5a', rock: '#6f5349', line: 2, tree: 0.42, grow: 0.4, rough: 0.02, smoke: [[0, 0]], trees: [['round', 20, 0.6, 0.97]],
    over: ({ far }) => (far < 0.9 ? '#c9482a' : ''),
    props({ put }) {
      // 폼페이의 부서진 기둥들
      put(0.4, 7.6, 0, (kit) => {
        kit.box(3.6, 0.14, 1.9, 0, 0, 0, '#cfc4ad');
        [[-1.5, 0.75, 1.5], [-0.75, 0.75, 0.8], [0, 0.75, 1.5], [0.75, 0.75, 1.5], [1.5, 0.75, 0.5], [-1.5, -0.75, 1.2], [0, -0.75, 0.6], [1.5, -0.75, 1.5]].forEach(([x, z, h]) => {
          kit.tube(0.11, 0.13, h, x, 0.14, z, '#e9dfc8', 9);
          if (h > 1.4) kit.box(0.34, 0.1, 0.34, x, h + 0.14, z, '#efe6d2');
        });
        kit.box(1.1, 0.16, 0.36, 0.38, 1.74, 0.75, '#e2d6bc');
        kit.add(new THREE.CylinderGeometry(0.12, 0.12, 1, 9).rotateZ(Math.PI / 2), '#ddd2ba', -0.5, 0.26, 0, 0.4);
      }, { base: [1.8, 0.95, '#b9ad96'], near: 7, say: '폼페이의 부서진 기둥이에요. 화산재에 묻혔던 옛 도시예요', tall: 1.8 });
    },
    solids: [[0.4, 7.6, 1.3]],
  },
  nevis: {
    name: '벤네비스', land: '영국', tall: 1345, at: [56.8, -4.9], high: 12, wide: 14, tale: '영국에서 가장 높은 산. 여름이면 보랏빛 헤더 꽃이 덮어요',
    shape: (x, z) => Math.max(
      domeAt(x, z, [0, 0, 12, 14], 1.8, 1.5) * (z < -1.5 && Math.abs(x) < 5 ? mix(1, 0.62, clamp01((-1.5 - z) / 1.6)) : 1), // 북쪽은 깎아지른 벼랑
      domeAt(x, z, [6.6, 3.4, 6.6, 7], 1.5, 1.2),
    ),
    low: '#6f9350', mid: '#7c7a5e', rock: '#6a6864', line: 2, tree: 0.3, grow: 0.12, rough: 0.03,
    over: ({ k, s, steep }) => (k > 0.12 && k < 0.6 && steep < 1.4 && s > 0.52 ? (s > 0.78 ? '#a07fa2' : '#8f7894') : ''),
    props({ put, trail }) {
      trail([[-3, 12.6], [-5, 10], [-3, 8.2], [-4.6, 6.4], [-2.4, 4.6], [-3, 2.8], [-0.6, 1.2]], 0.36, '#a59b86');
      [[-3.6, 9.2], [-3.4, 5.6], [-1.6, 2.4]].forEach(([x, z]) => put(x, z, 0, (kit) => cairnOf(kit, 0.8)));
      put(1.7, 1.1, 0.4, (kit) => kit.within([0, 0, 0], 0, 0.85, () => ruinOf(kit, 1.7, 1.2, '#8b8984')), { base: [0.72, 0.5, '#6a6864'], near: 0.8, say: '못 쓰게 된 옛 천문대 터예요', tall: 0.7 }); // 옛 천문대 터
    },
  },
  kilimanjaro: {
    name: '킬리만자로', land: '탄자니아', tall: 5895, at: [-3.07, 37.35], high: 33, wide: 41, tale: '아프리카에서 가장 높은 산. 적도 옆인데 꼭대기에는 눈이 있어요',
    shape: (x, z) => Math.max(
      craterAt(x, z, { high: 33, wide: 41, rim: 4.8, floor: 32, bend: 1.4, jag: 0.03 }),
      coneAt(x, z, [17, 3, 21, 12], { ridges: 5, turn: 0.3, bend: 1.15, deep: 0.4 }), // 옆에 선 뾰족한 마웬지 봉
    ),
    low: '#5f9a4e', mid: '#a08a68', rock: '#7a6654', line: 0.82, tree: 0.3, grow: 0.28, rough: 0.012, cold: 0.72, trees: [['round', 70, 0.6, 0.97]],
    props({ put }) {
      [[-3, 21, 0.3, '#f0a030'], [-1.2, 22, -0.4, '#4f9450'], [-4.4, 22.4, 0.9, '#d8443a']].forEach(([x, z, turn, color]) => put(x, z, turn, (kit) => tentOf(kit, color, '#7a4a2a'), { ...CAMP, say: '등반대의 천막이에요. 꼭대기까지 며칠을 두고 천천히 올라요' }));
      // 꼭대기의 나무 표지판
      put(1.2, 4.9, 0, (kit) => {
        [-0.8, 0.8].forEach((x) => kit.tube(0.05, 0.06, 1.5, x, 0, 0, '#6b4c34', 6));
        [0.4, 0.74, 1.08].forEach((y, i) => kit.box(1.9, 0.26, 0.06, 0, y, 0.05, i % 2 ? '#3f7d55' : '#4a8c60'));
      }, { say: '우후루 봉 표지판이에요. 여기가 아프리카의 꼭대기예요', tall: 1.5, wide: 1 });
    },
  },
  denali: {
    name: '데날리', land: '미국', tall: 6190, at: [63.07, -150.9], high: 46, wide: 42, tale: '북아메리카에서 가장 높은 산. 빙하가 강처럼 흘러내려요',
    shape: (x, z) => Math.max(
      coneAt(x, z, [0, 1, 46, 40], { ridges: 4, turn: 0.5, bend: 1.08, deep: 0.5 }),
      coneAt(x, z, [-3, -8, 43, 30], { ridges: 4, turn: 0.2, bend: 1.1, deep: 0.45 }),
      coneAt(x, z, [-19, 14, 30, 19], { ridges: 4, turn: 0.7 }),
      coneAt(x, z, [19, 9, 27, 19], { ridges: 3, turn: 0.1 }),
    ),
    low: '#6f8f62', mid: '#777069', rock: '#5b5653', line: 0.26, tree: 0.1, grow: 0.09, rough: 0.035, cold: 0.32, trees: [['snowy', 30, 0.75, 0.97]],
    over: ({ k, steep, angle }) => (k > 0.05 && k < 0.3 && steep < 1 && Math.abs(((angle - 1.35 + 9.42) % 6.283) - 3.14) < 0.16 ? '#cfe3ee' : ''),
    props({ put }) {
      // 빙하에 내려앉은 빨간 비행기
      put(8.4, 26, -0.6, (kit) => {
        kit.add(new THREE.CylinderGeometry(0.16, 0.34, 2.6, 8).rotateX(-Math.PI / 2), '#d8443a', 0, 0.75, -0.2);
        kit.box(3.6, 0.08, 0.6, 0, 1.12, 0.3, '#f4ead2');
        kit.box(1.2, 0.06, 0.34, 0, 0.86, -1.4, '#f4ead2');
        kit.box(0.06, 0.6, 0.4, 0, 0.85, -1.4, '#d8443a');
        kit.box(0.5, 0.3, 0.5, 0, 0.92, 0.55, '#bfe3ee');
        kit.box(0.09, 0.9, 0.04, 0, 0.32, 1.14, '#4a5360');
        [-0.4, 0.4].forEach((x) => {
          kit.box(0.14, 0.05, 1.7, x, 0.08, 0.2, '#8a5c34');
          kit.beam([x * 0.6, 0.6, 0.3], [x, 0.1, 0.3], 0.05, '#4a5360');
        });
      }, { base: [0.6, 1, '#dfe8ee'], say: '빙하에 내려앉은 비행기예요. 등반대를 산 앞까지 실어 날라요', tall: 1.3, wide: 1.6 });
      put(5.6, 27.6, 0.4, (kit) => tentOf(kit, '#f0a030', '#8a4a2a'), { ...CAMP, say: '데날리 등반대의 천막이에요' });
    },
    solids: [[8.4, 26, 1.2]],
  },
  devils: {
    name: '데블스 타워', land: '미국', tall: 1558, at: [44.59, -104.71], high: 14, wide: 11, tale: '들판에 우뚝 선 돌기둥. 곰이 발톱으로 긁었다는 옛이야기가 있어요',
    shape: (x, z) => bluffAt(x, z, [0, 0, 14, 11], { top: 2.3, cliff: 3.5, low: 4.4 }),
    low: '#8aa055', mid: '#a3986e', rock: '#8f8676', line: 2, tree: 0.24, grow: 0.3, rough: 0.012, rag: 0.05, rings: 20, spokes: 40, trees: [['pine', 32, 0.42, 0.97]],
    over: ({ k, far, angle, steep }) => (far < 3.7 && k > 0.33 && steep > 2 ? ['#8d8272', '#a99c85', '#7a7062'][Math.floor((angle + 7) * 6.4) % 3] : ''),
  },
  machu: {
    name: '마추픽추', land: '페루', tall: 2430, at: [-13.16, -72.55], high: 19, wide: 17, tale: '구름 위에 잉카 사람들이 지은 돌 도시와 계단밭이 있어요',
    shape(x, z) {
      const peak = coneAt(x, z, [0, -4.6, 19, 12], { ridges: 5, turn: 0.2, bend: 0.95, deep: 0.5 });
      // 봉우리 앞의 평평한 등성이. 여기에 돌 도시가 있다.
      const saddle = 9 * clamp01(1.5 - Math.hypot(x / 6.4, (z - 3.6) / 6.6) * 1.05);
      return Math.max(peak, Math.min(saddle, 8.2), coneAt(x, z, [0, 0, 6, 17], { ridges: 6, turn: 0.5 }));
    },
    low: '#5a9448', mid: '#6d9a50', rock: '#8a8474', line: 2, tree: 0.75, grow: 0.42, bare: 1.6, trees: [['round', 44, 0.55, 0.97]],
    props({ put, trail, highAt }) {
      trail([[-15.6, 5], [-12.4, 3.2], [-10.6, 5.2], [-8.4, 3], [-6.4, 4.2], [-4.6, 2.2], [-2.7, 0.7], [-0.4, 0.5], [1.7, -0.9], [-0.9, -2], [0.9, -3.3], [0, -4.3]], 0.4, '#c9bfa8'); // 잉카 길
      // 등성이 남쪽 비탈의 계단밭
      for (let row = 0; row < 7; row += 1) {
        for (let i = -3; i <= 3; i += 1) {
          const angle = 1.571 + i * 0.2;
          const far = 6.4 + row * 0.62;
          const [x, z] = [Math.cos(angle) * far * 0.9, 2.6 + Math.sin(angle) * far * 0.82];
          if (highAt(x, z) > 1.6) put(x, z, 1.571 - angle, (kit) => {
            kit.box(1.36, 0.95, 0.5, 0, -0.5, 0, '#a39c8c');
            kit.box(1.32, 0.08, 0.44, 0, 0.45, 0, row % 2 ? '#7fb055' : '#74a64c');
          }, { say: '잉카의 계단밭이에요. 층마다 옥수수와 감자를 길렀어요', tall: 0.6 });
        }
      }
      [[-2.2, 2.2, 1.5, 1.1, 0.1], [0.2, 1.6, 1.7, 1.2, 0], [2.4, 2.4, 1.4, 1.1, -0.1], [-1.2, 4.4, 1.6, 1, 0.05], [1.4, 4.6, 1.5, 1.1, -0.05]].forEach(([x, z, w, d, turn]) => put(x, z, turn, (kit) => {
        ruinOf(kit, w, d, '#aaa290');
        kit.triangles([-w / 2, 0.6, -d / 2 + 0.08, w / 2, 0.6, -d / 2 + 0.08, 0, 1.2, -d / 2 + 0.08, w / 2, 0.6, -d / 2 - 0.08, -w / 2, 0.6, -d / 2 - 0.08, 0, 1.2, -d / 2 - 0.08], '#b5ad9b');
      }, { base: [w / 2 + 0.08, d / 2 + 0.08, '#a39c8c'], near: 0.5, say: '마추픽추예요. 잉카 사람들이 산등성이에 지은 돌 도시예요', tall: 1.2 }));
      put(0, 3.2, 0.3, (kit) => {
        kit.box(1, 0.3, 0.8, 0, 0, 0, '#b9b1a0');
        kit.box(0.28, 0.55, 0.28, 0, 0.3, 0, '#c4bcab'); // 해를 묶는 돌
      }, { base: [0.5, 0.4, '#a39c8c'], near: 0.5, say: '인티와타나예요. 해를 묶어두는 돌이라는 뜻이에요', tall: 0.9 });
    },
  },
  aconcagua: {
    name: '아콩카과', land: '아르헨티나', tall: 6961, at: [-32.65, -70.01], high: 44, wide: 38, tale: '안데스에서 가장 높은 산. 붉은 바위 띠를 둘렀어요',
    shape: (x, z) => Math.max(
      coneAt(x, z, [0, 0, 44, 37], { ridges: 4, turn: 0.1, bend: 1.12, deep: 0.5 }),
      coneAt(x, z, [5, 5, 41, 27], { ridges: 3, turn: 0.7, bend: 1.1, deep: 0.4 }),
      coneAt(x, z, [-17, 7, 25, 18], { ridges: 4, turn: 0.4 }),
    ),
    low: '#a08560', mid: '#a06a4c', rock: '#8a5541', line: 0.72, tree: 0.1, grow: 0.05, cold: 0.6, bands: ['#a86e4e', '#8f5744', '#c08a5e', '#9a6048', '#7c4c40'], band: 2.3,
    props({ put }) {
      [[-7, 25, 0.4, '#f0c65c'], [-5, 26.2, -0.3, '#d8443a'], [-8.4, 27, 0.8, '#3f7fc4']].forEach(([x, z, turn, color]) => put(x, z, turn, (kit) => tentOf(kit, color, '#6a3a2a'), { ...CAMP, say: '아콩카과 등반대의 천막이에요' }));
    },
  },
  sugarloaf: {
    name: '팡지아수카르', land: '브라질', tall: 396, at: [-22.62, -43.5], high: 10, wide: 9, tale: '설탕 덩이를 닮은 바위산. 케이블카가 하늘을 건너요',
    shape: (x, z) => Math.max(
      domeAt(x, z, [3.2, 1.6, 10, 3.1], 3.4, 0.7),
      coneAt(x, z, [-4, -1.6, 8.6, 5.2], { ridges: 4, turn: 0.6, bend: 1, deep: 0.4 }),
      domeAt(x, z, [0, 0, 1.8, 9], 2, 1),
    ),
    low: '#4f9450', mid: '#5f9a55', rock: '#9b8d7f', line: 2, tree: 0.75, grow: 0.5, bare: 1.7, rings: 20, spokes: 38, trees: [['round', 16, 0.5, 0.97], ['palm', 8, 0.75, 0.98]],
    props({ put, highAt }) {
      // 두 팔 벌린 예수상
      put(-4, -1.6, 0.3, (kit) => {
        kit.box(0.5, 0.5, 0.5, 0, 0, 0, '#8d8f8f');
        kit.tube(0.14, 0.26, 1.5, 0, 0.5, 0, '#efece2', 8);
        kit.box(2, 0.2, 0.18, 0, 1.62, 0, '#efece2');
        kit.ball(0.15, 0, 2.12, 0, '#efece2', 9);
      }, { base: [0.4, 0.4], near: 0.8, say: '두 팔 벌린 예수상이에요. 바닷가 도시를 내려다봐요', tall: 2.3 });
      // 두 봉우리를 잇는 케이블카
      const [a, b] = [[2.6, highAt(2.6, 1.2) + 0.9, 1.2], [-2.6, highAt(-2.6, -0.4) + 1.1, -0.4]];
      put(2.6, 1.2, 0, (kit) => kit.box(0.7, 0.9, 0.6, 0, 0, 0, '#d9d5cc'), CABLE);
      put(-2.6, -0.4, 0, (kit) => kit.box(0.6, 1.1, 0.6, 0, 0, 0, '#d9d5cc'), CABLE);
      put(0, 0, 0, (kit) => {
        const base = highAt(0, 0);
        const at = (k) => [mix(a[0], b[0], k), mix(a[1], b[1], k) - base - 1.6 * k * (1 - k), mix(a[2], b[2], k)];
        for (let i = 0; i < 6; i += 1) kit.beam(at(i / 6), at((i + 1) / 6), 0.035, '#3a3f46');
        const [x, y, z] = at(0.45);
        kit.box(0.7, 0.42, 0.44, x, y - 0.62, z, '#d8443a', 0.3);
        kit.box(0.72, 0.18, 0.46, x, y - 0.46, z, LAMP, 0.3);
        kit.beam([x, y - 0.2, z], [x, y, z], 0.04, '#3a3f46');
      });
    },
  },
  uluru: {
    name: '울루루', land: '호주', tall: 863, at: [-25.34, 131.04], high: 6.5, wide: 13, tale: '해 질 녘이면 붉게 타오르는 커다란 바위예요',
    closed: '울루루는 이 땅의 아낭구 사람들이 신성하게 여겨요. 오르지 않고 둘레를 걸어요',
    shape(x, z) {
      const far = Math.hypot(x / 12.4, z / 7.4);
      const groove = 1 - 0.09 * ease(0.6, 0.95, far) * (0.5 + 0.5 * Math.sin(Math.atan2(z, x) * 22));
      return far >= 1 ? 0 : 6.5 * Math.min((1 - far ** 5) ** 0.6, 1) * (0.92 + 0.08 * Math.cos(x * 0.5)) * groove;
    },
    low: '#c4623a', mid: '#c4623a', rock: '#a94a2c', line: 2, tree: 0, grow: 0, rough: 0.01, rings: 18, spokes: 44, foot: false, bands: ['#c8663c', '#b95734', '#d0704a'], band: 1.4,
  },
  kulen: {
    name: '프놈쿨렌', land: '캄보디아', tall: 487, at: [13.6, 104.1], high: 8, wide: 16, tale: '앙코르 왕국이 시작된 신성한 산. 숲속에 폭포가 있어요',
    shape: (x, z) => Math.max(
      bluffAt(x, z, [0, -1, 8, 16], { top: 6.4, cliff: 9.4, low: 2.6 }) - 0.8 * domeAt(x, z, [2, 6, 1, 2.6]),
      domeAt(x, z, [-2, -3, 8.7, 5], 2, 0.4),
    ),
    low: '#4f9450', mid: '#579c52', rock: '#a08a6a', line: 2, tree: 1, grow: 1, bare: 1.3, rough: 0.02, trees: [['round', 56, 0.1, 0.97], ['palm', 10, 0.6, 0.97]], ponds: [[2, 10.6, 1.5]],
    props({ put }) {
      // 절벽에서 쏟아지는 폭포
      put(2, 8.4, 0, (kit) => {
        [[-0.46, 0.3, '#a9dcf0'], [-0.18, 0.36, '#e6f6fc'], [0.12, 0.32, '#c4e8f6'], [0.42, 0.34, '#eefafe']].forEach(([x, w, color], i) => kit.beam([x * 0.75, 5.5, -2.2], [x * 1.15, 0.05, 0.9 + 0.12 * Math.sin(i * 2)], w, color));
        for (let i = 0; i < 6; i += 1) kit.ball(0.2 + 0.1 * scatter(i), (i - 2.5) * 0.26, 0.05, 1 + 0.12 * Math.sin(i * 3), '#ffffff', 7);
        [-0.95, 1].forEach((x, i) => kit.add(new THREE.IcosahedronGeometry(0.62, 0), i ? '#94826a' : '#a08a6a', x, 0.3, 0.6, i));
      });
      // 꼭대기의 누운 부처와 작은 탑
      put(-2.6, -2.6, 0.2, (kit) => {
        kit.box(3, 0.3, 1.1, 0, 0, 0, '#a89a84');
        kit.add(new THREE.CapsuleGeometry(0.27, 1.5, 3, 8).rotateZ(Math.PI / 2), '#d9a53a', 0.1, 0.55, 0);
        kit.ball(0.27, -1.1, 0.68, 0, '#e6b64a', 10);
        kit.tube(0.02, 0.12, 0.2, -1.1, 0.92, 0, '#c98f33', 7);
        kit.box(0.5, 0.18, 0.7, -1.1, 0.3, 0, '#a8323a');
      }, { base: [1.5, 0.6], say: '누운 부처예요. 바위 하나를 통째로 깎아 만들었어요', tall: 1 });
      put(0.8, -4, 0, (kit) => {
        [[0.8, 0.3], [0.6, 0.3]].forEach(([r, h], i) => kit.tube(r * 0.92, r, h, 0, i * 0.3, 0, '#a8937a', 8));
        kit.spun([[0.42, 0], [0.5, 0.35], [0.4, 0.85], [0.2, 1.3], [0.02, 1.7]], 0, 0.6, 0, '#b89c7c', 10, 8);
      }, { base: [0.8, 0.8], say: '크메르 왕국의 벽돌 탑이에요. 앙코르가 여기서 시작됐어요', tall: 2.2 });
    },
    solids: [[-2.6, -2.6, 1.3], [0.8, -4, 0.8]],
  },
};
