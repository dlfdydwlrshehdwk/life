// 짐 나르기: 차고와 짐차, 기차역과 증기기관차. 모형, 어디와 어디가 이어졌는지, 길을 따라 달리는 모습
//
// 짐차는 차고에서 차고로만 다닌다. 차고마다 가까운 창고를 맡아서, 이쪽 창고의 물건을 저쪽 차고가 맡은 창고에 넣는다. 일터에는 들르지 않는다(일터에서 창고까지는 이웃이 나른다). 무엇을 보낼지는 차고의 sends에 { 받을 차고의 번호: [물건들] }로 있다.
// 기차는 기찻길(rail)로 이어진 역 사이를 오간다.
// 재료가 정말로 옮겨지는 셈은 town.js가 한다. 여기서는 이어졌는지(joined), 무엇을 어디로 보내는지(yardsNow의 routes), 얼마나 더 모으는지(gainOf)를 알려주고, 달리는 모습을 그린다.
// 짐차와 기차가 지금 어디를 달리는지는 저장하지 않는다. 몇 대인지는 건물을 키운 횟수(tier)에 있다(making.js의 GROWS).

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리와 빠르기는 사람 키의 몇 배
const HAUL = {
  truck: { speed: 8.5, ease: 4, room: 2.7, wait: 2.6, gain: 0.2, carry: 45, short: 1.7 }, // speed: 가장 빠를 때, ease: 1초에 빨라지거나 느려지는 정도, room: 앞차와 벌리는 거리, wait: 싣고 내리는 시간(초), gain: 한 대마다, 보내는 물건을 모으는 가까운 일터가 더 모으는 몫, carry: 한 대가 한 달에 다른 차고로 옮기는 개수, short: 차고 앞에 다 가지 않고 이만큼 앞에서 선다(양쪽에서 온 차가 한자리에 겹치지 않게)
  train: { speed: 12, ease: 3.2, wait: 4.5, gain: 0.3 }, // gain: 기관차를 들였을 때와 화차를 더 달았을 때마다
  lane: 0.56, // 두 차로짜리 차도 가운데에서 짐차가 비켜 달리는 거리
  lanes: { 2: [0.56], 4: [0.54, 1.62], 8: [0.87, 1.87, 2.87, 3.88] }, // 차로 수마다, 가운데에서 비켜 달리는 거리. 안쪽 차로부터
  focus: 1, // 보내는 물건을 모으는 일터가 하나뿐이면 이만큼(몇 배) 더 모은다. 일터가 늘수록 나눠 가진다.
  heed: 4.1, // 앞에 사람이 이만큼 가까우면 멈춘다.
  nose: 1.35, // 차의 한가운데에서 앞 범퍼까지. 정지선에 설 때 쓴다.
  swath: 0.8, // 차가 지나가는 자리의 너비(가운데에서 한쪽으로)
  far: 0.45, // 멀리서 볼 때 건물이 커지는 정도에 견줘 얼마나 커지는지. 길이 넓어지는 정도(ROAD.far)와 같다.
  puff: 0.13, // 연기 덩이 사이의 시간(초)
};
const LEFTIES = ['일본', '영국', '인도', '호주']; // 차가 왼쪽으로 다니는 나라
// 나라마다 다른 짐차와 기관차의 색
const TRUCK_PAINT = { 대한민국: '#3f7fc0', 일본: '#efe9dc', 중국: '#5f8f58', 미국: '#c04a3a', 인도: '#e0902c', 러시아: '#5f7f8a', 프랑스: '#8fa6b8', 호주: '#d9a53a' };
const LOCO_PAINT = { 대한민국: '#36546f', 일본: '#3c4148', 중국: '#2f6b4c', 미국: '#7a2f2a', 인도: '#2f74ad', 러시아: '#2f6644', 영국: '#3b7a3f', 프랑스: '#6a4a30', 페루: '#2a5c9c', 호주: '#8c3f22' };

/* ---------- 모형. 사람 키가 1, 바퀴가 닿는 높이가 원점, 앞쪽이 +Z ---------- */

const [COAL, SOOT, BRASS, RED] = ['#26282d', '#34373e', '#d0a24a', '#b5362c'];
const alongZ = (r1, r2, long, around = 16) => new THREE.CylinderGeometry(r1, r2, long, around).rotateX(Math.PI / 2);
const HAUL_MODELS = {
  // 증기기관차. 색을 입히는 데는 locoPaint에 따로 있다.
  loco(kit) {
    kit.box(0.5, 0.14, 2.7, 0, 0.3, 0, SOOT);
    kit.box(0.92, 0.05, 1.95, 0, 0.52, 0.48, SOOT); // 옆 발판
    kit.add(alongZ(0.33, 0.33, 1.7), COAL, 0, 0.9, 0.5);
    kit.add(alongZ(0.35, 0.35, 0.34), SOOT, 0, 0.9, 1.28); // 연실
    kit.add(alongZ(0.29, 0.33, 0.06), '#4a4e57', 0, 0.9, 1.47);
    kit.add(alongZ(0.05, 0.05, 0.05, 8), BRASS, 0, 0.9, 1.51);
    [-0.12, 0.42, 0.98].forEach((z) => kit.add(alongZ(0.34, 0.34, 0.045), BRASS, 0, 0.9, z)); // 놋쇠 띠
    // 굴뚝, 증기실, 모래 상자
    kit.tube(0.1, 0.12, 0.3, 0, 1.18, 1.26, COAL, 12);
    kit.tube(0.15, 0.1, 0.1, 0, 1.46, 1.26, SOOT, 12);
    kit.ball(0.16, 0, 1.22, 0.62, BRASS, 12);
    kit.tube(0.12, 0.13, 0.13, 0, 1.18, 0.14, SOOT, 12);
    // 전조등
    kit.box(0.17, 0.17, 0.12, 0, 1.22, 1.43, SOOT);
    kit.add(alongZ(0.07, 0.07, 0.03, 12), LAMP, 0, 1.305, 1.5);
    // 실린더와 앞 범퍼
    [-1, 1].forEach((side) => {
      kit.add(alongZ(0.12, 0.12, 0.42, 12), SOOT, side * 0.4, 0.36, 1.12);
      kit.add(alongZ(0.05, 0.05, 0.03, 8), BRASS, side * 0.4, 0.36, 1.34);
      kit.beam([side * 0.36, 0.55, 1.4], [side * 0.36, 0.93, 1.16], 0.03, BRASS);
      kit.add(alongZ(0.07, 0.07, 0.07, 10), SOOT, side * 0.27, 0.36, 1.53);
    });
    kit.box(0.92, 0.15, 0.07, 0, 0.28, 1.45, RED);
    // 앞에 걸린 것을 밀어내는 살
    [-0.36, -0.18, 0, 0.18, 0.36].forEach((x) => kit.beam([x, 0.28, 1.47], [x * 0.75, 0.05, 1.66], 0.045, SOOT));
    kit.box(0.6, 0.05, 0.06, 0, 0.03, 1.64, SOOT);
    // 운전실의 창과 지붕
    [-1, 1].forEach((side) => {
      kit.box(0.02, 0.28, 0.32, side * 0.43, 1.06, -0.78, LAMP);
      kit.box(0.03, 0.03, 0.4, side * 0.435, 1.03, -0.78, BRASS);
    });
    kit.box(0.18, 0.2, 0.02, -0.3, 1.14, -0.395, LAMP);
    kit.box(0.18, 0.2, 0.02, 0.3, 1.14, -0.395, LAMP);
    kit.add(new THREE.CylinderGeometry(0.62, 0.62, 1.02, 14, 1, false, -0.86, 1.72).rotateX(Math.PI / 2).scale(1, 0.55, 1), SOOT, 0, 1.2, -0.8);
    kit.box(0.7, 0.42, 0.04, 0, 0.6, -1.14, COAL);
    kit.box(0.5, 0.1, 0.24, 0, 0.32, -1.42, SOOT); // 이음쇠
  },
  // 하얗게 두고 나라마다 다른 색으로 물들이는 부분: 운전실, 발판 옆, 흙받이
  locoPaint(kit) {
    [-1, 1].forEach((side) => {
      kit.box(0.05, 0.92, 0.74, side * 0.405, 0.52, -0.78, '#ffffff');
      kit.box(0.03, 0.12, 1.95, side * 0.46, 0.46, 0.48, '#ffffff');
    });
    kit.box(0.82, 0.92, 0.05, 0, 0.52, -0.42, '#ffffff');
    [-1, 1].forEach((side) => kit.add(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).rotateY(Math.PI / 2).scale(1, 0.7, 1), '#eeeeee', side * 0.42, 0.5, 0.05));
  },
  // 석탄차
  tender(kit) {
    kit.box(0.5, 0.12, 1.3, 0, 0.3, 0, SOOT);
    [[-0.2, 0.8, -0.3, 0.2], [0.17, 0.83, -0.12, 0.22], [-0.12, 0.84, 0.18, 0.21], [0.18, 0.8, 0.34, 0.18], [0, 0.88, -0.02, 0.2], [-0.2, 0.78, 0.4, 0.16], [0.16, 0.78, -0.4, 0.17]].forEach(([x, y, z, r], i) => kit.add(new THREE.OctahedronGeometry(r, 1), ['#2c2d33', '#3d3f47', '#24252a'][i % 3], x, y, z, i));
    kit.box(0.4, 0.1, 0.2, 0, 0.32, -0.7, SOOT);
    kit.box(0.86, 0.035, 1.24, 0, 0.72, 0, BRASS);
  },
  tenderPaint: (kit) => kit.box(0.84, 0.5, 1.22, 0, 0.4, 0, '#ffffff'),
  // 옆이 낮은 나무 화차
  wagon(kit) {
    kit.box(0.46, 0.12, 1.85, 0, 0.3, 0, SOOT);
    kit.box(0.86, 0.06, 1.74, 0, 0.42, 0, '#8a5c34');
    [-1, 1].forEach((side) => {
      [0, 0.13].forEach((y, i) => kit.box(0.04, 0.115, 1.74, side * 0.43, 0.48 + y, 0, i ? '#b07a45' : '#a06c3a'));
      [0, 0.13].forEach((y, i) => kit.box(0.86, 0.115, 0.04, 0, 0.48 + y, side * 0.86, i ? '#b07a45' : '#a06c3a'));
      [-0.62, 0, 0.62].forEach((z) => kit.box(0.03, 0.3, 0.07, side * 0.455, 0.44, z, SOOT));
    });
    [-0.95, 0.95].forEach((z) => kit.box(0.2, 0.08, 0.14, 0, 0.33, z, SOOT));
  },
  // 바퀴. 옆으로 누운 원판이고 X축을 따라 돈다. 반지름 1
  driver(kit) {
    kit.add(new THREE.TorusGeometry(0.88, 0.12, 6, 20).rotateY(Math.PI / 2), '#8f969c');
    for (let i = 0; i < 5; i += 1) kit.beam([0, -Math.sin(i * 0.628) * 0.86, -Math.cos(i * 0.628) * 0.86], [0, Math.sin(i * 0.628) * 0.86, Math.cos(i * 0.628) * 0.86], 0.11, RED);
    kit.add(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 10).rotateZ(Math.PI / 2), '#8f969c');
  },
  tire(kit) {
    kit.add(new THREE.CylinderGeometry(1, 1, 0.56, 16).rotateZ(Math.PI / 2), TIRE);
    kit.add(new THREE.CylinderGeometry(0.58, 0.58, 0.6, 12).rotateZ(Math.PI / 2), '#efe6d2');
    kit.add(new THREE.CylinderGeometry(0.2, 0.2, 0.66, 8).rotateZ(Math.PI / 2), STEEL);
  },
  // 바퀴를 잇는 막대. 바퀴가 도는 대로 오르내린다.
  rod(kit) {
    kit.box(0.035, 0.05, 1.12, 0, -0.025, 0, '#c9ced2');
    [-0.5, 0, 0.5].forEach((z) => kit.add(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 8).rotateZ(Math.PI / 2), BRASS, 0, 0, z));
  },
  // 짐차. 앞 덮개가 튀어나온 옛 트럭이고, 색을 입히는 데는 truckPaint에 따로 있다.
  truck(kit) {
    kit.box(0.44, 0.1, 2.3, 0, 0.26, -0.05, SOOT);
    // 짐칸
    kit.box(0.86, 0.05, 1.28, 0, 0.42, -0.62, '#8a5c34');
    [-1, 1].forEach((side) => {
      [0.5, 0.63].forEach((y, i) => kit.box(0.035, 0.09, 1.28, side * 0.43, y, -0.62, i ? '#b98549' : '#a06c3a'));
      [-1.2, -0.62, -0.04].forEach((z) => kit.box(0.05, 0.32, 0.05, side * 0.435, 0.42, z, '#6b4a30'));
    });
    [-1.25, 0.02].forEach((z) => [0.5, 0.63].forEach((y, i) => kit.box(0.86, 0.09, 0.035, 0, y, z, i ? '#b98549' : '#a06c3a')));
    // 창, 그릴, 등, 범퍼
    [-1, 1].forEach((side) => {
      kit.box(0.02, 0.2, 0.3, side * 0.375, 0.8, 0.28, '#3f4f5c');
      kit.add(alongZ(0.075, 0.06, 0.07, 12), STEEL, side * 0.3, 0.55, 1.05);
      kit.add(alongZ(0.062, 0.062, 0.02, 12), LAMP, side * 0.3, 0.55, 1.09);
      kit.ball(0.035, side * 0.36, 0.38, -1.3, '#d8443a', 8);
      kit.box(0.1, 0.03, 0.5, side * 0.42, 0.24, 0.28, SOOT);
    });
    kit.box(0.58, 0.2, 0.02, 0, 0.8, 0.475, '#3f4f5c');
    kit.box(0.5, 0.2, 0.02, 0, 0.82, 0.105, '#3f4f5c');
    kit.box(0.36, 0.26, 0.03, 0, 0.34, 1.08, STEEL);
    [-0.12, -0.04, 0.04, 0.12].forEach((x) => kit.box(0.02, 0.22, 0.02, x, 0.36, 1.095, SOOT));
    kit.box(0.86, 0.08, 0.07, 0, 0.24, 1.18, STEEL);
  },
  truckPaint(kit) {
    sideCut(kit, [[0.46, 0.34], [0.46, 0.7], [0.9, 0.66], [1.05, 0.58], [1.08, 0.34]], 0.52, 0, '#ffffff', 0.04); // 덮개
    sideCut(kit, [[0.1, 0.34], [0.1, 1.06], [0.18, 1.12], [0.42, 1.1], [0.48, 1.02], [0.5, 0.34]], 0.74, 0, '#ffffff', 0.04); // 운전실
    // 흙받이
    [[0.76, 0.41], [-0.86, 0.44]].forEach(([z, x]) => [-1, 1].forEach((side) => kit.add(new THREE.CylinderGeometry(0.31, 0.31, 0.17, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), '#e8e8e8', side * x, 0.24, z)));
  },
  // 짐. 가로 0.74, 앞뒤 1.1쯤을 채운다.
  heap: (kit) => [[0, 0.02, 0, 0.3], [-0.2, 0, -0.34, 0.22], [0.2, 0, 0.36, 0.22], [0.2, 0, -0.32, 0.21], [-0.2, 0, 0.32, 0.23], [0.02, 0.06, 0.16, 0.24], [0, 0.05, -0.18, 0.23]].forEach(([x, y, z, r], i) => kit.add(new THREE.OctahedronGeometry(r, 1), ['#ffffff', '#dcdcdc', '#c4c4c4'][i % 3], x, y, z, i)),
  logs: (kit) => [[-0.24, 0.1], [0, 0.1], [0.24, 0.1], [-0.12, 0.29], [0.12, 0.29]].forEach(([x, y]) => kit.add(alongZ(0.12, 0.12, 1.12, 8), (px, py, z) => (Math.abs(z) > 0.55 ? '#e0bd86' : '#a9763f'), x, y, 0)),
  crates: (kit) => [[-0.19, 0, -0.32], [0.19, 0, -0.3], [-0.19, 0, 0.1], [0.19, 0, 0.12], [0, 0.32, -0.1], [-0.18, 0, 0.46]].forEach(([x, y, z], i) => {
    kit.box(0.34, 0.31, 0.36, x, y, z, i % 2 ? '#c79a5c' : '#b98549', i * 0.05);
    kit.box(0.36, 0.04, 0.38, x, y + 0.13, z, '#8a5c34', i * 0.05);
  }),
};
// 물건마다 싣는 모양. 적지 않은 것은 상자에 담는다.
const loadOf = (item) => (item === 'wood' && ['logs', '#ffffff']) || (item === 'stone' && ['heap', '#a5a6a5']) || (item === 'iron' && ['heap', '#8a4f3a']) || (item === 'cement' && ['heap', '#d9d6cc']) || (item === 'steel' && ['crates', '#b9c8d6']) || (ORES[item] && ['heap', ORES[item].colors[1]]) || ['crates', '#ffffff'];

/* ---------- 건물: 차고와 나라마다 다른 기차역 ---------- */

const STATIONS = { 대한민국: 'plain', 일본: 'dark', 중국: 'red', 캄보디아: 'red', 영국: 'brick', 프랑스: 'brick', 이탈리아: 'brick', 이집트: 'sand', 우즈베키스탄: 'sand', 아랍에미리트: 'sand', 인도: 'rose', 러시아: 'wood', 미국: 'wood', 페루: 'wood', 브라질: 'plain' };
const stationOf = ({ home, up }) => STATIONS[home] || (Math.abs(spotOf(up).lat) > 50 ? 'wood' : 'brick');
const STATION_LOOKS = {
  plain: { wall: '#f1e6cc', low: '#c9b48c', trim: '#5f8273', roof: '#5a6a80', top: 'gable' },
  dark: { wall: '#efe6d3', low: '#6a4a35', trim: '#5b4636', roof: '#4a5360', top: 'tile' },
  red: { wall: '#ecdcbc', low: '#a8362a', trim: '#a32f22', roof: '#c98f33', top: 'tile' },
  brick: { wall: '#ab513b', low: '#8c3f2e', trim: '#eadfca', roof: '#4d5a66', top: 'tower' },
  sand: { wall: '#e6c48b', low: '#cfa364', trim: '#f4e0b4', roof: '#2f9fae', top: 'dome' },
  rose: { wall: '#d98b72', low: '#b5654f', trim: '#fbf3e4', roof: '#fbf3e4', top: 'dome' },
  wood: { wall: '#94613c', low: '#6e4529', trim: '#f0e2c0', roof: '#7d3b30', top: 'gable' },
};
function stationModel(kit, style) {
  const { wall, low, trim, roof, top } = STATION_LOOKS[style];
  kit.box(4.6, 0.5, 3.6, 0, -0.44, 0.16, '#a39c90');
  // 승강장
  kit.box(4.6, 0.12, 1.1, 0, 0.06, 1.42, '#bdb5a6');
  kit.box(4.6, 0.02, 0.1, 0, 0.18, 1.86, '#f0c65c'); // 노란 안전선
  // 역사
  kit.box(3, 1.3, 1.5, 0, 0.06, -0.3, wall);
  kit.box(3.06, 0.4, 1.56, 0, 0.06, -0.3, low);
  [-1.5, 1.5].forEach((x) => [-1.05, 0.45].forEach((z) => kit.box(0.12, 1.3, 0.12, x, 0.06, z, trim)));
  kit.box(0.72, 0.96, 0.06, 0, 0.06, 0.46, trim);
  kit.box(0.56, 0.86, 0.07, 0, 0.06, 0.47, '#4b3a30');
  kit.box(0.44, 0.3, 0.08, 0, 0.56, 0.47, LAMP);
  [-0.95, 0.95].forEach((x) => {
    kit.box(0.6, 0.56, 0.05, x, 0.52, 0.455, trim);
    kit.box(0.48, 0.44, 0.06, x, 0.58, 0.46, LAMP);
    kit.box(0.04, 0.44, 0.07, x, 0.58, 0.46, trim);
    kit.box(0.48, 0.44, 0.04, x, 0.58, -1.06, LAMP);
  });
  if (top === 'tile') kit.tileRoof(3.9, 2.5, 0.8, 2.1, 0.3, 1.34, roof);
  else if (top === 'dome') {
    kit.box(3.16, 0.16, 1.66, 0, 1.36, -0.3, trim);
    kit.tube(0.5, 0.52, 0.26, 0, 1.5, -0.3, trim, 18);
    kit.spun([[0.5, 0], [0.56, 0.2], [0.4, 0.5], [0.12, 0.72], [0.001, 0.86]], 0, 1.74, -0.3, roof, 20, 16);
    kit.ball(0.05, 0, 2.62, -0.3, BRASS, 8);
    [-1.3, 1.3].forEach((x) => kit.spun([[0.2, 0], [0.23, 0.1], [0.14, 0.26], [0.001, 0.36]], x, 1.5, 0.3, roof, 14, 10));
  } else {
    kit.within([0, 0, -0.3], 0, 1, () => gable(kit, 3.6, 2.2, 0.86, 1.32, roof, trim, [2.96, 1.46, 1.3]));
    if (top === 'tower') {
      kit.box(0.86, 2.5, 0.86, -1.4, 0.06, -0.3, wall);
      [1.46, 2.5].forEach((y) => kit.box(0.94, 0.1, 0.94, -1.4, y, -0.3, trim));
      kit.add(new THREE.ConeGeometry(0.68, 0.86, 4).rotateY(Math.PI / 4), roof, -1.4, 3.02, -0.3);
    }
  }
  // 승강장 지붕과 기둥
  kit.within([0, 1.36, 1.2], 0, 1, () => kit.add(new THREE.BoxGeometry(4.3, 0.06, 1.24).rotateX(0.13), roof));
  [-1.95, -0.7, 0.7, 1.95].forEach((x) => {
    kit.box(0.08, 1.12, 0.08, x, 0.18, 1.62, trim);
    kit.beam([x, 1.04, 1.62], [x, 1.32, 1.34], 0.05, trim);
  });
  // 시계
  const [cx, cy, cz] = top === 'tower' ? [-1.4, 2.08, 0.14] : [0, 1.62, top === 'gable' ? 0.62 : 0.72];
  kit.add(alongZ(0.21, 0.21, 0.05, 18), trim, cx, cy, cz);
  kit.add(alongZ(0.17, 0.17, 0.06, 18), '#fffaf0', cx, cy, cz);
  kit.beam([cx, cy, cz + 0.035], [cx, cy + 0.12, cz + 0.035], 0.02, '#33302e');
  kit.beam([cx, cy, cz + 0.035], [cx + 0.08, cy + 0.03, cz + 0.035], 0.02, '#33302e');
  // 긴 의자, 짐 상자, 이름판, 등
  kit.box(0.7, 0.05, 0.2, -1.3, 0.36, 0.72, '#a9763f');
  [-1.55, -1.05].forEach((x) => kit.box(0.05, 0.18, 0.18, x, 0.18, 0.72, SOOT));
  [[1.35, 0.18, 0.76], [1.7, 0.18, 0.8], [1.5, 0.48, 0.78]].forEach(([x, y, z]) => {
    kit.box(0.32, 0.3, 0.3, x, y, z, '#c79a5c');
    kit.box(0.34, 0.04, 0.32, x, y + 0.13, z, '#8a5c34');
  });
  [-0.36, 0.36].forEach((x) => kit.box(0.04, 0.62, 0.04, 1.32 + x, 0.18, 1.74, SOOT));
  kit.box(0.86, 0.26, 0.04, 1.32, 0.56, 1.74, '#f7f0de');
  kit.box(0.86, 0.06, 0.05, 1.32, 0.56, 1.74, trim);
  [-2.14, 2.14].forEach((x) => {
    kit.box(0.06, 1.5, 0.06, x, 0.18, 1.72, SOOT);
    kit.ball(0.1, x, 1.76, 1.72, LAMP, 10);
  });
}
Object.keys(STATION_LOOKS).forEach((style) => { HOME_MODELS[`station ${style}`] = (kit) => stationModel(kit, style); });
HOME_MODELS.garage = (kit) => {
  const [wall, trim, roof] = ['#efe4c9', '#b5563c', '#5d6876'];
  kit.box(3.7, 0.5, 3.6, 0, -0.44, 0.1, '#9c968b');
  kit.box(3, 1.5, 2.2, 0, 0.06, -0.55, wall);
  kit.box(3.05, 0.3, 2.25, 0, 0.06, -0.55, trim);
  kit.within([0, 0, -0.55], Math.PI / 2, 1, () => gable(kit, 2.6, 3.5, 0.8, 1.54, roof, wall, [2.16, 2.96, 1.5]));
  // 활짝 열린 문
  kit.box(1.72, 1.32, 0.06, 0, 0.06, 0.54, trim);
  kit.box(1.5, 1.2, 0.07, 0, 0.06, 0.55, '#2b2a2c');
  kit.box(1.5, 0.05, 0.12, 0, 0.055, 0.6, '#c3bcab');
  [-1, 1].forEach((side) => {
    kit.box(0.72, 1.16, 0.05, side * 1.2, 0.08, 0.6, '#7f5a3a');
    kit.beam([side * 0.86, 0.12, 0.64], [side * 1.54, 1.2, 0.64], 0.05, '#a9763f');
    kit.box(0.03, 0.4, 0.5, side * 1.51, 0.7, -0.6, LAMP);
  });
  kit.box(0.5, 0.2, 0.02, 0, 0.84, 0.6, LAMP); // 안쪽에 켜둔 등
  // 바퀴 간판
  kit.add(new THREE.TorusGeometry(0.22, 0.07, 8, 18), TIRE, 0, 1.86, 0.62);
  kit.add(alongZ(0.13, 0.13, 0.06, 12), '#f0c65c', 0, 1.86, 0.62);
  // 기름 넣는 기둥
  kit.box(0.34, 0.08, 0.34, 1.52, 0.06, 1.3, '#c9c2b4');
  kit.box(0.24, 0.62, 0.2, 1.52, 0.14, 1.3, RED);
  kit.box(0.16, 0.16, 0.02, 1.52, 0.5, 1.41, '#fffaf0');
  kit.ball(0.11, 1.52, 0.87, 1.3, LAMP, 10);
  kit.beam([1.4, 0.6, 1.36], [1.36, 0.24, 1.44], 0.035, TIRE);
  // 쌓아둔 바퀴와 기름통
  [0, 1, 2].forEach((i) => kit.add(new THREE.TorusGeometry(0.17, 0.075, 7, 16).rotateX(Math.PI / 2), TIRE, -1.5, 0.14 + i * 0.14, 1.25));
  kit.tube(0.15, 0.15, 0.42, -1.52, 0.06, 0.82, '#3f7fa0', 12);
};
Object.assign(GROWN, { garage: ['garage', 'garage', 'garage'] }); // 짐차가 늘어도 차고의 모습은 그대로다.
Object.assign(HOME_SIZE, {
  garage: { size: 2.05, tall: 2.4, rank: 1 },
  station: { size: 2.35, tall: 2.5, rank: 1 },
  ...Object.fromEntries(Object.entries(STATION_LOOKS).map(([style, { top }]) => [`station ${style}`, { tall: { tower: 3.5, dome: 2.7 }[top] || 2.4 }])),
});

/* ---------- 길을 따라 달리는 것이 같이 쓰는 도구. 짐차와 기차, 그리고 버스(bus.js) ---------- */

// 넓은 길에서는 여러 차로로 나눠 달린다. row: 안쪽에서 몇 번째 차로를 좋아하는지
const wayBy = (lanes) => Object.values(WAYS).find((way) => way.lanes === lanes) || WAYS.street;
const laneFor = (lanes, row) => (HAUL.lanes[lanes] || HAUL.lanes[2])[Math.min(row, (HAUL.lanes[lanes] || HAUL.lanes[2]).length - 1)];
// 자리들을 이은 길 { list 자리들, long 길이(사람 키의 몇 배), at(담을 것, 첫머리에서 간 거리), lanesAt(간 거리) 거기가 몇 차선인지, nearest(자리) }. lanesBy(자리): 차도이면 몇 차선인지
function trackOf(points, lanesBy = () => 2) {
  const span = RADIUS / BODY;
  const list = points.filter((point, i) => !i || point.distanceTo(points[i - 1]) * span > 0.05);
  const sums = [0];
  for (let i = 1; i < list.length; i += 1) sums.push(sums[i - 1] + list[i].distanceTo(list[i - 1]) * span);
  let near = 1;
  function seek(s) {
    const far = Math.min(Math.max(s, 0), sums.at(-1));
    while (near < list.length - 1 && sums[near] < far) near += 1;
    while (near > 1 && sums[near - 1] > far) near -= 1;
    return far;
  }
  return {
    list,
    sums,
    long: sums.at(-1),
    lanesAt(s) {
      seek(s);
      return lanesBy(list[near]);
    },
    at(out, s) {
      const far = seek(s);
      return out.lerpVectors(list[near - 1], list[near], (far - sums[near - 1]) / (sums[near] - sums[near - 1] || 1)).normalize();
    },
    // 그 자리에서 가장 가까운 곳까지 간 거리
    nearest(up) {
      let best = 0;
      list.forEach((point, i) => { if (point.distanceToSquared(up) < list[best].distanceToSquared(up)) best = i; });
      return sums[best];
    },
  };
}
// 도시의 신호등과 건널목을 건너는 사람들. streets.js가 적고 짐차와 버스와 택시가 모두 이것을 본다.
// lights: { up 네거리의 한가운데, axis 큰길이 뻗은 쪽, stops [큰길, 옆길]의 정지선까지 거리(키), half [큰길, 옆길] 너비의 절반(키), red [큰길, 옆길]이 멈출 때인지 }, folk: { up }
const STREET = { lights: [], folk: [] };
// 달리는 것의 조각을 모아 그린다. models: 조각마다 모형, most: 조각마다 몇 개까지
// 달리는 차는 { up 자리, way 앞쪽, track 따라가는 길, s 간 거리, pace, row 좋아하는 차로, lane 가운데에서 비켜선 정도, aim 들어가려는 차로, line 길이 가는 쪽, yaw 차로를 바꾸느라 비스듬한 정도, spun 바퀴가 돈 각도, parked 세워둔 것인지 }를 가진다.
function buildCars({ scene, mergeGeometries, paint, floorOf }, models, most) {
  const span = RADIUS / BODY;
  const meshes = {};
  // 모형은 처음 그릴 때 만든다.
  function meshOf(name) {
    if (meshes[name]) return meshes[name];
    const kit = landmarkKit(THREE);
    models[name](kit);
    const mesh = new THREE.InstancedMesh(mergeGeometries(kit.parts), paint, most[name]);
    Object.assign(mesh, { count: 0, castShadow: true, receiveShadow: true, frustumCulled: false, visible: false });
    mesh.setColorAt(0, new THREE.Color('#ffffff'));
    scene.add(mesh);
    meshes[name] = mesh;
    return mesh;
  }
  const [front, back, fore, side, high, spot] = Array.from({ length: 6 }, () => new THREE.Vector3());
  const [body, part] = [new THREE.Matrix4(), new THREE.Matrix4()];
  const tint = new THREE.Color();
  return {
    body, // 지금 앉힌 차체의 자리
    // body에 놓인 것에 붙은 조각을 그린다. turn: 바퀴가 돈 각도, size: 조각의 크기
    // spin: 프로펠러처럼 앞을 보고 돈 각도
    put(name, color = '#ffffff', at = [0, 0, 0], turn = 0, size = 1, wide = size, spin = 0) {
      const mesh = meshOf(name);
      if (mesh.count >= mesh.instanceMatrix.count) return;
      (spin ? part.makeRotationZ(spin) : part.makeRotationX(turn)).scale(high.set(wide, size, size)).setPosition(...at).premultiply(body);
      mesh.setMatrixAt(mesh.count, part);
      mesh.setColorAt(mesh.count, tint.set(color));
      mesh.count += 1;
    },
    // 앞바퀴와 뒷바퀴가 닿는 두 자리에 차체를 앉힌다. lift: 땅에서 떠 있는 높이, k: 크기
    seat(from, to, lift, k) {
      const [a, b] = [floorOf(from), floorOf(to)];
      front.copy(to).multiplyScalar(b + lift * BODY * k);
      back.copy(from).multiplyScalar(a + lift * BODY * k);
      fore.subVectors(front, back).normalize();
      side.crossVectors(spot.addVectors(front, back).normalize(), fore).normalize();
      high.crossVectors(fore, side);
      body.makeBasis(side, high, fore).scale(high.setScalar(BODY * k)).setPosition(spot.addVectors(front, back).multiplyScalar(0.5));
    },
    // 앉힌 차체를 옆으로 기울인다. 날아가는 비행기가 돌 때 쓴다.
    tilt(angle) { body.multiply(part.makeRotationZ(angle)); },
    // 길을 따라 나아가고 남은 거리를 돌려준다. 앞에 사람이나 다른 차가 있으면 멈춰서 기다린다. room: 앞차와 벌리는 거리
    roll(car, { speed, ease: gain, room }, { me, seconds, all }) {
      const left = car.track.long - car.s;
      let limit = Math.min(speed * wayBy(car.track.lanesAt(car.s)).pace, Math.sqrt(2 * gain * Math.max(left, 0)) + 0.35);
      // 앞에 있으면 떨어진 거리, 아니면 Infinity. 가까운 것은 비스듬한 앞까지, 먼 것은 차가 지나갈 자리에 있는 것만 본다.
      const ahead = (up, close) => {
        const far = spot.subVectors(up, car.up).length();
        const on = spot.dot(car.way);
        return on > 0.5 * far && (far * span < close || far * far - on * on < (HAUL.swath / span) ** 2) ? far * span : Infinity;
      };
      // 사람은 정말로 차가 지나갈 자리에 있을 때만 기다린다. 길가에 서 있으면 그냥 지나간다.
      if (me && ahead(me.up, 0) < HAUL.heed) limit = 0;
      STREET.folk.forEach(({ up }) => { if (ahead(up, 0) < HAUL.heed) limit = 0; });
      // 빨간불이면 정지선 앞에 선다. 이미 넘어선 차는 그대로 지나간다.
      STREET.lights.forEach(({ up, axis, stops, half, red }) => {
        const far = spot.subVectors(up, car.up).lengthSq() * span * span;
        const on = spot.dot(car.way) * span;
        if (on < 0 || far > 200) return;
        const road = Math.abs(car.way.dot(axis)) > 0.7 ? 0 : 1;
        const gap = on - stops[road] - HAUL.nose;
        if (red[road] && gap > -0.7 && far - on * on < (half[road] + 0.3) ** 2) limit = Math.min(limit, Math.sqrt(2 * gain * Math.max(gap, 0)));
      });
      // 앞차가 가까울수록 천천히 가서 room만큼 떨어져 선다.
      all.forEach((other) => {
        if (other === car || other.parked || other.way.dot(car.way) < 0.4 || (Math.abs(other.lane - car.lane) > 0.75 && Math.abs(other.aim - car.aim) > 0.75)) return; // 옆 차로의 차는 앞을 막지 않는다.
        const gap = ahead(other.up, room) - room;
        if (gap < 9) limit = Math.min(limit, Math.sqrt(4 * gain * Math.max(gap, 0)));
      });
      // 차로를 바꿀 쪽에 나란히 가는 차가 있으면 바꾸지 않고 기다린다. 길가로 나가려던 차는 천천히 가서 그 차를 먼저 보낸다.
      car.aim = laneFor(car.track.lanesAt(car.s), left < 9 ? 9 : car.row);
      const turn = Math.sign(car.aim - car.lane);
      const beside = all.find((other) => {
        const aside = (other.lane - car.lane) * turn;
        return other !== car && !other.parked && aside > 0.1 && aside < 1.7 && other.way.dot(car.way) > 0.4 && Math.abs(spot.subVectors(other.up, car.up).dot(car.way)) * span < 2.5 && spot.lengthSq() * span * span < 9;
      });
      car.held = !!beside && Math.abs(car.aim - car.lane) > 0.05 && car.lane <= laneFor(car.track.lanesAt(car.s), 9) + 0.3;
      if (car.held && turn > 0) limit = Math.min(limit, Math.max(beside.pace * 0.6, 1.2));
      car.pace += Math.min(Math.max(limit - car.pace, -gain * 4 * seconds), gain * seconds);
      const moved = Math.min(car.pace * seconds, left);
      car.s += moved;
      car.moved = moved;
      car.spun += moved / 0.24;
      return left - moved;
    },
    // 돌아서려면 맞은편 차로로, 넓은 길에서는 여러 차로를 가로지른다. 오는 차가 있으면 참이고, 조금 뒤에 다시 묻는다. 차가 끊이지 않으면 열 번만 기다린다.
    crowded(car, all) {
      const wide = Math.abs(car.lane) > 1;
      const busy = (car.asked || 0) < 10 && all.some((other) => {
        const far = spot.subVectors(car.up, other.up).length() * span;
        return other !== car && other.track && other.pace > 0.5 && far < (wide ? 16 : 11) && spot.dot(other.way) * span > -2 && (wide || other.way.dot(car.way) < -0.3);
      });
      car.asked = busy ? (car.asked || 0) + 1 : 0;
      return busy;
    },
    // 길 위의 자기 차로에 놓고 길이 가는 쪽을 보게 한다. land: 어느 나라의 차인지(왼쪽으로 다니는 나라가 있다), half: 가운데에서 바퀴까지, k: 그리는 크기
    steer(car, { land, half, k, seconds }) {
      car.track.at(front, car.s + half);
      car.track.at(back, car.s - half);
      fore.subVectors(front, back);
      car.track.at(car.up, car.s);
      car.line ||= car.way.clone();
      if (fore.lengthSq() > 1e-16) {
        const angle = Math.atan2(side.crossVectors(car.line, fore.normalize()).dot(car.up), car.line.dot(fore));
        car.line.applyAxisAngle(car.up, angle * follow(7, seconds)).addScaledVector(car.up, -car.line.dot(car.up)).normalize();
      }
      // 차로는 나아가는 만큼만 비스듬히 바꾼다. 멈출 때가 가까우면 길가 차로로 나온다.
      const hand = LEFTIES.includes(land) ? 1 : -1;
      const [moved, most] = [car.moved || 0, (car.moved || 0) * 0.8 + 0.1 * seconds];
      car.aim ??= car.lane;
      const slip = car.held ? 0 : Math.min(Math.max(car.aim - car.lane, -most), most);
      car.lane += slip;
      car.moved = 0;
      car.yaw = (car.yaw || 0) + ((moved > 1e-4 ? hand * Math.atan2(slip, moved) : 0) - (car.yaw || 0)) * follow(6, seconds);
      car.way.copy(car.line).applyAxisAngle(car.up, car.yaw);
      side.crossVectors(car.up, car.line).normalize();
      car.up.addScaledVector(side, (hand * car.lane * k) / span).normalize();
    },
    clear: () => Object.values(meshes).forEach((mesh) => { mesh.count = 0; }),
    show: () => Object.values(meshes).forEach((mesh) => {
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) return;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    }),
    hide: () => Object.values(meshes).forEach((mesh) => { mesh.visible = false; }),
  };
}

/* ---------- 이어진 곳 ---------- */

// 두 건물이 얼마나 넓은 차도로 이어졌는지. 내내 4차선이나 8차선이면 그 몫(WAYS의 haul), 아니면 1
const wideBetween = (roads, a, b) => WAYS[['boulevard', 'avenue'].find((net) => roads.linked(a, b, net)) || 'street'].haul;
const trucksIn = (garage) => (stepOf(garage)?.trucks || RECIPES[garage.kind].trucks || 0);
// 창고와 일터를 어느 항구나 공항이 맡을지 나눈다. 건물마다 맡는 곳은 하나다. 차도로 이어진 곳이 먼저고, 그 가운데 가장 가까운 곳이다. 이어지지 않아도 가까우면 맡는다.
function shareOut(yards, list, roads) {
  list.forEach((item) => {
    const [first] = yards.map((yard) => ({ yard, far: yard.garage.up.distanceTo(item.up) * RADIUS, tied: roads.linked(yard.garage, item, 'street') })).filter(({ far, tied }) => tied || far < TOWN.near).sort((a, b) => b.tied - a.tied || a.far - b.far);
    if (!first) return;
    const [yields, { works, boxes, links, eats }] = [yieldsOf(item), first.yard];
    if (RECIPES[item.kind].keeps) boxes.push(item);
    else if (yields && !yields.alone && (!yields.herd || item.herd?.length)) works.push(item);
    if (first.tied) links.add(item);
    [burnsOf(item)?.item, ...Object.keys(yields?.uses || {})].filter(Boolean).forEach((id) => eats.add(id));
  });
}
const steamOf = (station) => stepOf(station)?.steam || 0; // 0이면 기관차가 없고, 1이면 있고, 2면 화차를 더 달았다.

// landAt(자리): 산을 뺀 땅 높이(터널 속), wind: 바람(연기가 흘러가는 쪽)
// onDrop(창고, 물건): 짐차가 짐을 내렸을 때
// 돌려주는 것: { check 이어진 곳을 다시 센다, joined(일터, 창고) 기차가 날라주는지, gainOf(일터) 몇 배로 모으는지, truckGain, trainGain, yardOf(차고), yardsNow, yardBy(창고) 그 창고를 맡은 차고, whyRoom(자리, 옮기는 차고) 그 자리에 차고를 못 두는 까닭('none'이나 거기 창고를 맡은 차고. 둘 수 있으면 ''), loadOn(보내는 길) 한 달에 몇 개를 옮기는지, lineOf(역), linesNow, sharing(자리) 그 자리에서 창고를 함께 쓰는 역들, trucks, trains, clear, update }
function buildHaul({ scene, mergeGeometries, uniforms, paint, heightAt, landAt, homes, roads, tunnels, wind, onDrop }) {
  const SPAN = RADIUS / BODY;
  const mine = (fits) => homes.list.filter((item) => item.mine && item.built === 1 && fits(item));
  const gap = (a, b) => a.up.distanceTo(b.up) * RADIUS;

  // 차고마다 { garage, many 짐차 수, boxes 맡은 창고, works 가까운 일터, eats 가까이에서 꺼내 쓰는 물건, peers 차도로 이어진 다른 차고들, routes 보내기로 한 것, quick 짐차 덕분에 더 모으는 일터 → 길 너비의 몫(WAYS의 haul) }
  // routes: { key, item, from 보내는 차고, to 받는 차고(둘 다 yards의 것), wide 길 너비의 몫, part 옮기다 만 것, busy 요즘 옮겼는지(0~1), why 못 옮기는 까닭 }. part, busy, why는 town.js가 적는다.
  let yards = [];
  const near = (a, b) => gap(a, b) < TOWN.near;
  // 창고마다 가장 가까운 차고 하나가 맡는다. 멀면 맡는 차고가 없다.
  const keeperOf = (depot, garages) => garages.filter((garage) => near(garage, depot)).sort((a, b) => gap(a, depot) - gap(b, depot))[0];
  function whyRoom(place, moving) {
    const garages = mine(trucksIn).filter((item) => item !== moving);
    const depots = mine(({ kind }) => RECIPES[kind].keeps);
    const around = depots.filter((depot) => near(depot, place));
    if (!around.length) return 'none';
    const taken = around.filter((depot) => keeperOf(depot, [...garages, place]) === place);
    if (!taken.length) return keeperOf(around[0], garages);
    // 다른 차고의 하나뿐인 창고를 빼앗지 않는다.
    return garages.find((garage) => {
      const own = depots.filter((depot) => keeperOf(depot, garages) === garage);
      return own.length && own.every((depot) => taken.includes(depot));
    }) || '';
  }
  let hauls = 1; // 큰 자동차 공장이 있으면 짐차가 몇 배로 싣는지
  let lines = []; // 기찻길로 이어진 역들 { stations, steam, running 기차가 다니는지, key }
  let checked = '';
  // 길이나 건물이 달라졌을 때만 다시 센다.
  function check() {
    const list = mine(({ kind }) => RECIPES[kind].group === 'work');
    const key = `${roads.news()} ${homes.news()} ${list.map(({ herd, sends }) => `${herd?.length ? 1 : 0}${sends ? JSON.stringify(sends) : ''}`).join('')}`;
    if (key === checked) return;
    checked = key;
    const old = new Map(yards.flatMap(({ routes }) => routes).map((route) => [route.key, route]));
    hauls = Math.max(1, ...list.map((item) => stepOf(item)?.hauls || 1));
    yards = list.filter(trucksIn).map((garage) => ({ garage, many: trucksIn(garage), works: [], boxes: [], eats: new Set([RECIPES.garage.burns.item]) }));
    const garages = yards.map(({ garage }) => garage);
    if (yards.length) list.filter((item) => RECIPES[item.kind].keeps).forEach((depot) => yards.find(({ garage }) => garage === keeperOf(depot, garages))?.boxes.push(depot));
    yards.forEach((yard) => {
      const { garage, works } = yard;
      list.filter((item) => near(item, garage) && !trucksIn(item)).forEach((item) => {
        const yields = yieldsOf(item);
        if (yields && !yields.alone && (!yields.herd || item.herd?.length)) works.push(item);
        [burnsOf(item)?.item, ...Object.keys(yields?.uses || {})].filter(Boolean).forEach((id) => yard.eats.add(id));
      });
      yard.peers = yards.filter((other) => other !== yard && roads.linked(garage, other.garage, 'street'));
      yard.routes = yard.peers.flatMap((to) => (garage.sends?.[to.garage.no] || []).map((item) => {
        const key = `${garage.no}>${to.garage.no} ${item}`;
        return { part: 0, busy: 0, why: '', ...old.get(key), key, item, from: yard, to, wide: wideBetween(roads, garage, to.garage) };
      }));
      // 다른 차고로 보낼 것을 모으는 가까운 일터가 더 바빠진다.
      yard.quick = new Map(works.map((work) => [work, Math.max(0, ...yard.routes.filter(({ item }) => item === yieldsOf(work).item).map(({ wide }) => wide))]).filter(([, wide]) => wide));
    });
    lines = [];
    const rails = roads.list.filter(({ kind }) => kind === 'rail').map(({ no, points }) => `${no}.${points.length}`).join(); // 기찻길이 달라지면 기차가 다시 떠난다.
    const left = new Set(list.filter(({ kind }) => RECIPES[kind].rail));
    left.forEach((first) => {
      left.delete(first);
      const stations = [first];
      for (let i = 0; i < stations.length; i += 1) left.forEach((other) => {
        if (!roads.linked(stations[i], other, 'rail')) return;
        stations.push(other);
        left.delete(other);
      });
      const steam = Math.max(...stations.map(steamOf));
      lines.push({ stations, steam, running: steam > 0 && stations.length > 1, key: `${rails} ${stations.map(({ no }) => no).join()}` });
    });
  }
  const lineOf = (station) => lines.find(({ stations }) => stations.includes(station));
  // 그 자리에서 가까운 역을 지나는, 기차가 다니는 기찻길들
  const linesBy = (place) => lines.filter(({ running, stations }) => running && stations.some((station) => gap(station, place) < TOWN.near));

  /* ---------- 그리기 ---------- */

  const floorOf = (up) => (tunnels.inside(up) ? landAt(up) : heightAt(up)) || RADIUS;
  const cars = buildCars({ scene, mergeGeometries, paint, floorOf }, HAUL_MODELS, { loco: 6, locoPaint: 6, tender: 6, tenderPaint: 6, wagon: 24, driver: 40, tire: 130, rod: 12, truck: 30, truckPaint: 30, heap: 54, logs: 54, crates: 54 });
  const { put, seat, body } = cars;
  const [front, back, high, spot, lane] = Array.from({ length: 5 }, () => new THREE.Vector3());

  /* ---------- 짐차 ---------- */

  const trucks = new Map(); // 차고 → 짐차들 { turn 몇 번째인지, trip 몇 번 다녔는지, at 지금 있는 건물, to 가는 건물, job 하는 일(jobsOf), stand 서 있는 길 위의 자리, track, s 간 거리, pace, wait, load 실은 것, lane 비켜선 정도, spun 바퀴가 돈 각도, up 자리, way 앞쪽, home 차고 }
  let seen = -1; // 건물이 달라졌는지 본 번호
  const doorOf = (garage) => spotBy(new THREE.Vector3(), garage, [0, 1.1]);
  const reachOf = (place) => (HOME_SIZE[place.kind].size + 5) * BODY + WAYS.boulevard.wide - WAYS.street.wide; // 넓은 길은 가운데가 그만큼 멀다.
  // 짐차가 할 일들: 고른 물건을 다른 차고로 보내기. { item, from 싣는 차고, to 내리는 차고 }
  const pick = (list, i) => list[i % Math.max(list.length, 1)];
  const jobsOf = ({ garage, routes }) => routes.filter(({ busy }) => busy > 0).map(({ item, to }) => ({ item, from: garage, to: to.garage }));
  // 다음에 갈 곳까지의 길. 제 차고에서는 문에서 나오고 문으로 들어간다. 갈 곳이 없으면 false
  function depart(truck, yard, all) {
    const { garage } = yard;
    if (!truck.load) {
      truck.job = pick(jobsOf(yard), truck.trip) || null;
      if (truck.job?.from === truck.at) truck.load = truck.job.item;
    }
    const to = (truck.load ? truck.job.to : truck.job?.from) || garage;
    if (to === truck.at) return false;
    // 차고 문에서는 한 대씩 나온다.
    if (truck.at === garage && trucks.get(garage).some((other) => other !== truck && other.track && other.at === garage && other.s < 3.2)) {
      truck.wait = 0.4;
      return true;
    }
    const [a, b] = [truck.at, to].map((place) => reachOf(place));
    const path = roads.route(truck.at === garage ? garage.up : truck.stand, to.up, { net: 'street', reach: Math.max(a, b), free: true });
    if (!path.length) return false;
    const points = [...(truck.at === garage ? [doorOf(garage)] : []), ...path, ...(to === garage ? [doorOf(garage)] : [])];
    if (points.length < 2) return false;
    const track = trackOf(points, roads.lanesAt);
    if (to !== garage && track.long > HAUL.truck.short * 2) track.long -= HAUL.truck.short;
    // 온 길로 돌아가면 반대쪽 차로로 넘어간다.
    const turns = track.at(front, 1.4).sub(track.at(back, 0)).dot(truck.way) < 0;
    if (turns && truck.at !== garage && cars.crowded(truck, all)) {
      truck.wait = 0.5;
      return true;
    }
    Object.assign(truck, { to, track, s: 0, pace: 0, line: null, lane: (truck.at === garage && 0) || (turns ? -truck.lane : truck.lane) });
    return true;
  }
  const parkAt = (truck, garage) => Object.assign(truck, { at: garage, to: null, track: null, job: null, load: '', wait: 1 });
  function drive(truck, yard, { me, seconds, all }) {
    const { wait } = HAUL.truck;
    if (!truck.track) {
      truck.wait -= seconds;
      if (truck.wait > 0 || depart(truck, yard, all)) return;
      // 갈 길이 없으면 차고로 돌려놓고 다음 일을 본다.
      parkAt(truck, yard.garage);
      truck.trip += 1;
      truck.wait = 2;
      return;
    }
    if (cars.roll(truck, HAUL.truck, { me, seconds, all }) > 0.02) return;
    // 다 왔다. 빈 차면 싣고, 실은 차면 내린다.
    const { to, job, load } = truck;
    truck.stand = truck.track.at(new THREE.Vector3(), truck.s); // 서 있는 자리(길 가운데)
    Object.assign(truck, { at: to, track: null, wait: wait * (0.8 + 0.4 * scatter(truck.trip + truck.turn * 3.1)), pace: 0 });
    if (load) {
      if (to !== yard.garage) onDrop(to, load);
      Object.assign(truck, { trip: truck.trip + 1, load: '', job: null });
    } else if (to === job?.from) truck.load = job.item;
  }
  function showTruck(truck, yard, i, seconds, k) {
    const { garage } = yard;
    truck.parked = truck.at === garage && !truck.track;
    if (!truck.up || truck.parked) {
      // 차고 앞에 나란히 세워둔다.
      spotBy(front, garage, [0.95 * (i - (yard.many - 1) / 2), 1.32]);
      (truck.up ||= new THREE.Vector3()).copy(front);
      (truck.way ||= new THREE.Vector3()).copy(garage.way);
    } else if (truck.track) cars.steer(truck, { land: garage.home, half: 0.7, k, seconds });
    if (tunnels.hides(truck.up, k)) return;
    const [a, b] = [-0.7, 0.7].map((far) => (far < 0 ? back : lane).copy(truck.up).addScaledVector(truck.way, (far * k) / SPAN).normalize());
    seat(a.clone(), b.clone(), (truck.track && wayBy(truck.track.lanesAt(truck.s)).high + 0.03) || (truck.at === garage ? 0.08 : truck.high || 0.1), k);
    if (truck.track) truck.high = wayBy(truck.track.lanesAt(truck.s)).high + 0.03;
    put('truck');
    put('truckPaint', TRUCK_PAINT[garage.home] || '#c8553d');
    [[-0.39, 0.76], [0.39, 0.76], [-0.39, -0.86], [0.39, -0.86]].forEach(([x, z]) => put('tire', '#ffffff', [x, 0.24, z], truck.spun, 0.24));
    if (truck.load) {
      const [name, color] = loadOf(truck.load);
      put(name, color, [0, 0.47, -0.62], 0, 1);
    }
  }

  /* ---------- 기차 ---------- */

  const trains = new Map(); // 기찻길(역들의 번호) → { track, stops 역마다 멈추는 곳, head 기관차의 자리, dir 가는 쪽, stop 다음 역, pace, wait, spun, turned 기관차를 돌려 다는 정도 }
  const [TENDER, WAGON, LONG] = [2.12, 3.82, 2.06]; // 기관차 가운데에서 석탄차와 첫 화차까지, 화차 사이
  const tailOf = (many, k) => (many ? WAGON + LONG * (many - 1) : TENDER) * k; // 기관차에서 맨 뒤 차까지
  const wagonsOf = ({ steam }, long, k) => Math.max(Math.min(steam > 1 ? 5 : 3, Math.floor((long - WAGON * 2 * k) / (LONG * k))), 0);
  function layLine(line) {
    // 가장 먼 두 역을 잇는 길. 사이에 있는 역에도 선다.
    const pairs = line.stations.flatMap((a, i) => line.stations.slice(i + 1).map((b) => [a, b])).sort((p, q) => gap(...q) - gap(...p));
    for (const [a, b] of pairs) {
      const path = roads.route(a.up, b.up, { net: 'rail', reach: reachOf(a), free: true });
      if (path.length > 5) {
        const track = trackOf(roads.smooth(path));
        const stops = line.stations.filter((station) => track.list.some((point) => point.distanceTo(station.up) * RADIUS < reachOf(station))).map((station) => ({ station, s: track.nearest(station.up) })).sort((p, q) => p.s - q.s);
        return { track, stops };
      }
    }
    return null;
  }
  function steam(train, line, { me, seconds, k }) {
    const { speed, ease: gain, wait } = HAUL.train;
    const { track, stops } = train;
    const many = wagonsOf(line, track.long, k);
    const tail = tailOf(many, k);
    // 기차가 길 밖으로 나가지 않게 역마다 멈추는 곳을 정한다.
    const [low, top] = train.dir > 0 ? [tail + 1 * k, track.long - 1.5 * k] : [1.5 * k, track.long - tail - 1 * k];
    const goal = Math.min(Math.max(stops[train.stop].s + train.dir * (tail / 2), low), Math.max(top, low));
    if (train.wait > 0) {
      train.wait -= seconds;
      const last = stops[train.stop + train.dir] === undefined;
      if (train.swapped) train.turned = Math.min(train.turned + seconds / 1.6, 1);
      else if (last) {
        // 끝에 닿으면 기관차를 떼어 반대쪽 끝에 단다.
        if (train.wait < wait - 1) train.turned += seconds / 1.6;
        if (train.turned >= 0.5) {
          train.head -= train.dir * (many ? tail + WAGON * k : TENDER * k);
          train.dir = -train.dir;
          train.stop += train.dir;
          Object.assign(train, { swapped: true, wait: Math.max(train.wait, 1.6) });
        }
      } else if (train.wait <= 0) train.stop += train.dir;
      return;
    }
    const left = (goal - train.head) * train.dir;
    let most = Math.min(speed, Math.sqrt(2 * gain * Math.max(left, 0)) + 0.4);
    // 기찻길 위에 사람이 있으면 멈춰서 기다린다.
    if (me && k < 1.3 && [1.9, 2.8, 3.8, 5, 6.2, 7.2].some((far) => track.at(spot, train.head + train.dir * far).distanceTo(me.up) * SPAN < 0.95)) most = 0;
    train.pace += Math.min(Math.max(most - train.pace, -gain * 3.5 * seconds), gain * seconds);
    const moved = Math.min(train.pace * seconds, Math.max(left, 0));
    train.head += moved * train.dir;
    train.spun += moved / 0.24;
    if (left - moved < 0.05) Object.assign(train, { wait, pace: 0, turned: 0, swapped: false });
  }
  function showTrain(train, line, { seconds, k, smoky }) {
    const { track, dir } = train;
    const many = wagonsOf(line, track.long, k);
    const color = LOCO_PAINT[line.stations.find(steamOf).home] || '#7a2f2a';
    const goods = line.goods;
    const place = (s, half) => {
      track.at(front, s + dir * half * k);
      track.at(back, s - dir * half * k);
      const inside = tunnels.hides(front, k);
      if (!inside) seat(back.clone(), front.clone(), WAYS.rail.high + 0.12, k);
      return !inside;
    };
    // 돌려 다는 동안 기관차는 잠깐 작아졌다가 반대쪽에서 다시 커진다.
    const size = train.turned > 0 && train.turned < 1 ? Math.max(Math.abs(train.turned - 0.5) * 2, 0.02) : 1;
    const shrink = () => body.scale(high.setScalar(size));
    if (place(train.head, 0.75)) {
      shrink();
      put('loco');
      put('locoPaint', color);
      [-0.42, 0.05, 0.52].forEach((z) => [-1, 1].forEach((x) => put('driver', '#ffffff', [x * 0.4, 0.24, z], train.spun, 0.24, 0.3)));
      [-1, 1].forEach((x) => {
        put('tire', '#8f969c', [x * 0.36, 0.14, 1.1], train.spun * 1.7, 0.14, 0.2);
        const turn = train.spun + (x > 0 ? Math.PI / 2 : 0); // 양쪽 막대는 어긋나게 돈다.
        put('rod', '#ffffff', [x * 0.48, 0.24 - Math.sin(turn) * 0.11, 0.05 + Math.cos(turn) * 0.11]);
      });
      // 굴뚝 연기
      train.puffed = (train.puffed || 0) + seconds * (train.pace > 0.5 ? 1 : 0.35);
      if (smoky && size > 0.6 && train.puffed > HAUL.puff) {
        train.puffed = 0;
        puff(spot.set(0, 1.6, 1.26).applyMatrix4(body), k, 0.5 + 0.5 * clamp01(train.pace / HAUL.train.speed));
      }
    }
    if (place(train.head - dir * TENDER * k, 0.45)) {
      shrink();
      put('tender');
      put('tenderPaint', color);
      [-0.36, 0.36].forEach((z) => [-1, 1].forEach((x) => put('tire', '#8f969c', [x * 0.36, 0.16, z], train.spun * 1.5, 0.16, 0.2)));
    }
    for (let i = 0; i < many; i += 1) {
      if (!place(train.head - dir * (WAGON + LONG * i) * k, 0.6)) continue;
      put('wagon');
      [-0.55, 0.55].forEach((z) => [-1, 1].forEach((x) => put('tire', '#8f969c', [x * 0.36, 0.16, z], train.spun * 1.5, 0.16, 0.2)));
      const [name, tone] = loadOf(goods[i % Math.max(goods.length, 1)]);
      put(name, tone, [0, 0.5, 0], 0, 1.05, 1.02);
    }
  }

  // 뒤로 흘러가는 연기
  const PUFFS = 64;
  const cloud = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.72, flatShading: true, depthWrite: false }), PUFFS);
  cloud.material.onBeforeCompile = (shader) => addAir(shader, uniforms);
  Object.assign(cloud, { count: 0, frustumCulled: false, visible: false });
  scene.add(cloud);
  const smoke = Array.from({ length: PUFFS }, () => ({ at: new THREE.Vector3(), up: new THREE.Vector3(), age: 9, size: 1, seed: 0 }));
  let turn = 0;
  function puff(at, k, thick) {
    const each = smoke[turn % PUFFS];
    each.at.copy(at);
    each.up.copy(at).normalize();
    Object.assign(each, { age: 0, size: k * thick, seed: turn });
    turn += 1;
  }
  const pose = new THREE.Object3D();
  function drift(seconds, light) {
    let n = 0;
    smoke.forEach((each) => {
      each.age += seconds;
      const t = each.age / 2.6;
      if (t >= 1) return;
      each.at.addScaledVector(each.up, BODY * each.size * (1.5 - 0.9 * t) * seconds).addScaledVector(wind.way, BODY * 0.5 * seconds);
      pose.position.copy(each.at);
      pose.rotation.set(each.seed, each.seed * 2 + t, 0);
      pose.scale.setScalar(BODY * each.size * (0.16 + 0.42 * t) * (1 - ease(0.45, 1, t)));
      pose.updateMatrix();
      cloud.setMatrixAt(n, pose.matrix);
      n += 1;
    });
    cloud.count = n;
    cloud.visible = n > 0;
    cloud.instanceMatrix.needsUpdate = n > 0;
    if (!n) return;
    cloud.material.color.setRGB(mix(0.22, 0.82, light), mix(0.25, 0.82, light), mix(0.36, 0.84, light));
    cloud.material.emissive.setRGB(mix(0.05, 0.4, light), mix(0.06, 0.4, light), mix(0.12, 0.42, light));
  }

  return {
    check,
    lineOf,
    linesNow: () => lines,
    yardOf: (garage) => yards.find((yard) => yard.garage === garage),
    yardsNow: () => yards,
    yardBy: (depot) => yards.find(({ boxes }) => boxes.includes(depot)),
    whyRoom,
    loadOn: ({ from: { garage, many }, wide }) => HAUL.truck.carry * many * wide * hauls * (garage.fuel > 0 ? RECIPES.garage.burns.boost : 1),
    // 멀리 있는 일터의 짐을 창고까지 날라주는지. 둘 다 기차가 다니는 역에서 가까우면 된다.
    joined: (work, depot) => linesBy(work).some(({ stations }) => stations.some((station) => near(station, depot))),
    // 짐차와 기차 덕분에 몇 배로 모으는지
    truckGain: (work) => HAUL.truck.gain * Math.max(...yards.filter(({ quick }) => quick.has(work)).map(({ garage, many, quick }) => many * quick.get(work) * (1 + HAUL.focus / quick.size) * (garage.fuel > 0 ? RECIPES.garage.burns.boost : 1)), 0),
    trainGain: (work) => HAUL.train.gain * Math.max(...linesBy(work).map((line) => line.steam), 0),
    gainOf(work) { return 1 + this.truckGain(work) + this.trainGain(work); },
    // 기차로 이어져서 여기서도 쓸 수 있는 자리인지. me에서 가까운 역과 이어진 역들
    sharing: (place) => linesBy(place).flatMap(({ stations }) => stations),
    clear() {
      trucks.clear();
      trains.clear();
      checked = '';
      yards = [];
      lines = [];
      smoke.forEach((each) => { each.age = 9; });
    },
    trains,
    trucks,
    cars: () => [...trucks.values()].flat(),
    // me: 놀이 중이면 나(되감는 동안에는 없다), on: 보여줄지, away: 카메라 거리, light: 낮이면 1, still: 움직이지 않을지, others: 같은 차도를 달리는 버스들
    update({ me, on, away, seconds, light, still, others }) {
      if (!on) {
        cars.hide();
        cloud.visible = false;
        return;
      }
      check();
      const grow = Math.max(1, (away / HOME_LOOK.grow) ** HOME_LOOK.power);
      const k = 1 + (grow - 1) * HAUL.far;
      cars.clear();
      // 짐차는 멀리서는 너무 작아서 그리지 않는다.
      yards.forEach((yard) => {
        const list = trucks.get(yard.garage) || [];
        trucks.set(yard.garage, list);
        while (list.length < yard.many) list.push({ turn: list.length, trip: list.length, at: yard.garage, to: null, track: null, s: 0, pace: 0, wait: 0.6 + list.length * 3, load: '', job: null, row: list.length, lane: HAUL.lane, spun: 0, up: null, way: null, home: yard.garage });
        list.length = yard.many;
      });
      [...trucks.keys()].forEach((garage) => { if (!yards.some((yard) => yard.garage === garage)) trucks.delete(garage); });
      // 가던 건물이 없어졌으면 차고로 돌아온다.
      if (seen !== homes.news()) {
        seen = homes.news();
        const alive = new Set(homes.list);
        trucks.forEach((list, garage) => list.filter(({ at, to, job }) => [at, to, job?.from, job?.to].some((place) => place && !alive.has(place))).forEach((truck) => parkAt(truck, garage)));
      }
      const all = [...[...trucks.values()].flat(), ...others].filter(({ up }) => up);
      yards.forEach((yard) => trucks.get(yard.garage).forEach((truck, i) => {
        if (truck.up && !still) drive(truck, yard, { me, seconds, all });
        if (away < HOME_LOOK.grow * 4) showTruck(truck, yard, i, seconds, k);
      }));
      [...trains.keys()].forEach((key) => { if (!lines.some((line) => line.key === key && line.running)) trains.delete(key); });
      lines.filter(({ running }) => running).forEach((line) => {
        if (!trains.has(line.key)) {
          const laid = layLine(line);
          trains.set(line.key, laid && { ...laid, head: 0, dir: 1, stop: 0, pace: 0, wait: 0, spun: 0, turned: 1, swapped: true });
          const train = trains.get(line.key);
          if (train) train.head = tailOf(wagonsOf(line, train.track.long, k), k) + k;
        }
        const train = trains.get(line.key);
        line.goods ||= [...new Set(mine((item) => yieldsOf(item) && !yieldsOf(item).alone && line.stations.some((station) => gap(station, item) < TOWN.near)).map((item) => yieldsOf(item).item))]; // 싣고 다니는 것
        if (!train || train.stops.length < 2) return;
        if (!still) steam(train, line, { me, seconds, k });
        if (away < HOME_LOOK.grow * 14) showTrain(train, line, { seconds, k, smoky: !still && away < HOME_LOOK.grow * 8 });
      });
      drift(seconds, light);
      cars.show();
    },
  };
}
