// 축제. 마을마다 해마다 같은 철에 마당에서 축제가 열린다. 가까이 가면 사람들이 둥글게 춤을 추고, 빈자리에 끼어 함께 춤출 수 있다.
// 언제 어디서 열리는지는 저장하지 않고 달력으로 셈한다. 저장하는 것은 배운 춤(game.feasts)과 흥이 남은 모닥불(건물의 joy)뿐이고 둘 다 life.js가 적는다.
// 모형은 사람 키가 1, 축제 마당의 한가운데가 원점, 앞(+Z)이 남쪽이다.

const FEAST = {
  long: 2.4, // 한 번에 몇 달 동안 열리는지
  near: 90, // 이만큼(키) 가까워지면 마당을 차린다.
  ring: 2.9, // 춤추는 원의 반지름(키)
  yard: 4.5, // 기둥이 선 원의 반지름
  many: 11, // 춤추는 사람들. 한 자리는 언제나 비워둔다.
  join: 8, // 이만큼 가까우면 함께 춤출 수 있다.
  time: 8.5, // 한 번 추는 시간(초)
  dance: 0.03, // 배운 춤마다 모든 일터가 이만큼 더 모은다.
  joy: 1.5, // 내 마을에서 축제를 하면 둘레 일터가 몇 배로 모으는지
  after: 6, // 그 흥이 몇 달 가는지
  gift: 3, // 그해 처음 춤추면 받는 특산물
  view: 17, // 춤추는 동안 카메라가 물러나는 거리(키)
  dusk: 0.2, // 밤의 축제에서 춤추는 동안 1초에 해가 몇 바퀴 도는지
  low: 25, // 춤추는 동안 내려다보는 각도. 하늘이 잘 보이게 낮춘다.
};

/* ---------- 같이 쓰는 조각 ---------- */

const FEAST_INKS = ['#d8433c', '#f0b93a', '#3f8fc4', '#4f9f5f', '#e87fa8'];
const [GILDED, TIMBER, HAY, GOURD, LEAFY] = ['#e8b83e', '#7a5436', '#e0c070', '#e8862e', '#4f8a4a'];
const roundBy = (many, make) => { for (let i = 0; i < many; i += 1) make((i / many) * Math.PI * 2, i); };
// 둥근 등. wide: 반지름, flat: 납작한 정도, rim: 위아래 테의 색
function roundLamp(kit, x, y, z, wide, flat, color, rim) {
  kit.add(new THREE.SphereGeometry(wide, 10, 7).scale(1, flat, 1), (a, b) => (Math.abs(b) < wide * flat * 0.3 ? LAMP : color), x, y, z);
  [-1, 1].forEach((side) => kit.tube(wide * 0.42, wide * 0.42, wide * 0.2, x, y + side * wide * flat * 0.92 - wide * 0.1, z, rim, 8));
}
// 줄에 거는 것들. (x, y)에 매달리고 i는 몇 번째인지
const HANGS = {
  // 청사초롱
  silk(kit, x, y, z) {
    kit.box(0.19, 0.12, 0.19, x, y - 0.18, z, '#2f5f9f');
    kit.box(0.17, 0.05, 0.17, x, y - 0.22, z, LAMP);
    kit.box(0.19, 0.13, 0.19, x, y - 0.35, z, '#c8323c');
    kit.box(0.03, 0.14, 0.03, x, y - 0.5, z, GILDED);
  },
  paper(kit, x, y, z, i) { roundLamp(kit, x, y - 0.2, z, 0.13, 1.2, i % 2 ? '#f7f1e3' : '#d8433c', '#2f2a28'); },
  red(kit, x, y, z) {
    roundLamp(kit, x, y - 0.18, z, 0.16, 0.82, '#d0312d', GILDED);
    kit.box(0.03, 0.17, 0.03, x, y - 0.5, z, GILDED);
  },
  flag(kit, x, y, z, i) { kit.add(new THREE.ConeGeometry(0.14, 0.3, 3).rotateX(Math.PI).scale(1, 1, 0.16), FEAST_INKS[i % 5], x, y - 0.16, z); },
  marigold(kit, x, y, z, i) { for (let k = 0; k < 4; k += 1) kit.ball(0.055, x, y - 0.05 - k * 0.09, z, (i + k) % 2 ? '#f0a22e' : '#e8742a', 6); },
  // 라마단 등으로도 쓰는 색유리 등
  fanous(kit, x, y, z, i) {
    kit.tube(0.02, 0.1, 0.1, x, y - 0.14, z, GILDED, 6);
    kit.tube(0.1, 0.08, 0.16, x, y - 0.3, z, i % 2 ? '#d8433c' : '#2f8f8a', 6);
    kit.tube(0.085, 0.085, 0.07, x, y - 0.26, z, LAMP, 6);
    kit.tube(0.08, 0.05, 0.05, x, y - 0.35, z, GILDED, 6);
  },
  bulb(kit, x, y, z) {
    kit.tube(0.02, 0.03, 0.05, x, y - 0.05, z, '#3f3a36', 5);
    kit.ball(0.05, x, y - 0.09, z, LAMP, 6);
  },
  gourd(kit, x, y, z) {
    kit.add(new THREE.SphereGeometry(0.12, 9, 6).scale(1, 0.84, 1), GOURD, x, y - 0.17, z);
    [-0.045, 0.045].forEach((side) => kit.box(0.04, 0.04, 0.04, x + side, y - 0.16, z + 0.095, LAMP));
    kit.box(0.09, 0.025, 0.04, x, y - 0.215, z + 0.095, LAMP);
    kit.box(0.03, 0.06, 0.03, x, y - 0.07, z, LEAFY);
  },
  rose(kit, x, y, z, i) {
    kit.ball(0.085, x, y - 0.1, z, ['#d0314a', '#f29bb5', '#f7e3df'][i % 3], 7);
    [-0.09, 0.09].forEach((side) => kit.box(0.08, 0.03, 0.05, x + side, y - 0.08, z, LEAFY));
  },
  ribbon(kit, x, y, z, i) { [0, 1, 2].forEach((k) => kit.box(0.05, 0.42 - k * 0.07, 0.02, x + (k - 1) * 0.07, y - 0.43 + k * 0.07, z, FEAST_INKS[(i + k) % 5])); },
};
// 상에 차린 것. [모양, 색, 둘째 색]
function dishOn(kit, x, y, z, [shape, color, other = color]) {
  if (shape !== 'jar') kit.tube(0.15, 0.1, 0.03, x, y, z, '#f7f3ea', 10);
  if (shape === 'heap') {
    roundBy(5, (a, i) => kit.ball(0.05, x + Math.sin(a) * 0.075, y + 0.07, z + Math.cos(a) * 0.075, i % 2 ? color : other, 6));
    kit.ball(0.052, x, y + 0.13, z, color, 6);
  } else if (shape === 'stack') {
    for (let i = 0; i < 5; i += 1) kit.tube(0.115, 0.115, 0.026, x + (i % 2) * 0.012, y + 0.03 + i * 0.03, z, i % 2 ? other : color, 9);
  } else if (shape === 'bowl') {
    kit.tube(0.14, 0.08, 0.09, x, y + 0.02, z, other, 10);
    kit.tube(0.12, 0.12, 0.02, x, y + 0.1, z, color, 10);
  } else if (shape === 'cake') {
    kit.tube(0.11, 0.12, 0.1, x, y + 0.03, z, color, 10);
    kit.tube(0.09, 0.11, 0.03, x, y + 0.13, z, other, 10);
  } else {
    kit.spun([[0.05, 0], [0.09, 0.1], [0.07, 0.2], [0.035, 0.25], [0.045, 0.31]], x, y, z, color, 9, 8);
    kit.tube(0.04, 0.03, 0.06, x + 0.14, y, z + 0.05, other, 7);
  }
}
// 물을 채운 둥근 못. 배를 띄운다.
function pondOf(kit) {
  kit.tube(1.9, 1.96, 0.16, 0, -0.04, 0, '#a7a297', 28);
  kit.tube(1.74, 1.74, 0.03, 0, 0.1, 0, '#4fa9cf', 28);
  roundBy(16, (a, i) => kit.box(0.36, 0.09, 0.22, Math.sin(a) * 1.82, 0.1, Math.cos(a) * 1.82, i % 2 ? '#c2bcae' : '#b0aa9c', a));
}
// 옆으로 놓인 통나무배 모양. 머리가 -X
function skiffOf(kit, y, long, wide, color, trim) {
  kit.add(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(long, 0.42, wide), color, 0, y + 0.36, 0);
  kit.add(new THREE.CylinderGeometry(1, 1, 0.05, 16).scale(long, 1, wide), trim, 0, y + 0.36, 0);
  kit.add(new THREE.CylinderGeometry(1, 1, 0.02, 16).scale(long * 0.92, 1, wide * 0.8), toneOf(color, -0.1), 0, y + 0.39, 0);
}
const pumpkinAt = (kit, x, y, z, r, face = false) => {
  kit.add(new THREE.SphereGeometry(r, 14, 9).scale(1, 0.82, 1), (a) => (Math.round((a / r) * 5) % 2 ? GOURD : '#d6741f'), x, y + r * 0.8, z);
  kit.beam([x, y + r * 1.55, z], [x + r * 0.12, y + r * 1.95, z], r * 0.17, LEAFY);
  if (!face) return;
  [-0.36, 0.36].forEach((side) => kit.add(new THREE.ConeGeometry(r * 0.2, r * 0.3, 3).rotateX(Math.PI / 2).rotateZ(Math.PI), LAMP, x + side * r, y + r, z + r * 0.8));
  [-0.34, -0.12, 0.12, 0.34].forEach((side, i) => kit.box(r * 0.2, r * 0.13, r * 0.3, x + side * r, y + r * (i % 2 ? 0.52 : 0.58), z + r * 0.76, LAMP));
};
const sheafAt = (kit, x, z, turn, high = 1) => kit.within([x, 0, z], turn, high, () => {
  kit.tube(0.13, 0.26, 0.5, 0, 0, 0, HAY, 9);
  kit.tube(0.145, 0.145, 0.06, 0, 0.47, 0, '#a98440', 9);
  kit.tube(0.3, 0.12, 0.36, 0, 0.52, 0, '#ecd189', 9);
});
// 장작을 세워 쌓은 것
const woodpile = (kit, r, high) => roundBy(9, (a) => kit.beam([Math.sin(a) * r, 0, Math.cos(a) * r], [Math.sin(a) * -0.05, high, Math.cos(a) * -0.05], 0.13, '#6b4c34'));

/* ---------- 마당 한가운데에 서는 것 ---------- */

const FEAST_PROPS = {
  // 볏단 위로 뜬 보름달 등
  ganggang(kit) {
    kit.tube(1.25, 1.3, 0.14, 0, 0, 0, '#c9a06a', 22);
    kit.tube(1.1, 1.1, 0.02, 0, 0.14, 0, '#e2c08a', 22);
    roundBy(6, (a) => sheafAt(kit, Math.sin(a) * 0.72, Math.cos(a) * 0.72, a, 1.05));
    kit.tube(0.09, 0.12, 1.25, 0, 0.1, 0, TIMBER, 8);
    kit.ball(0.66, 0, 1.92, 0, LAMP, 20);
    // 달의 바다
    roundBy(11, (a, i) => {
      const [turn, tilt] = [a * 4 + 0.3, 0.75 * Math.sin(i * 2.3)];
      const way = new THREE.Vector3(Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt));
      kit.add(new THREE.CircleGeometry([0.17, 0.1, 0.13][i % 3], 12).lookAt(way), '#f4cf7a', way.x * 0.662, 1.92 + way.y * 0.662, way.z * 0.662);
    });
    roundBy(5, (a) => kit.ball(0.12, Math.sin(a + 0.6) * 0.42, 0.26, Math.cos(a + 0.6) * 0.42, '#e8742a', 8));
  },
  // 달집: 생솔가지와 볏짚을 원뿔로 쌓고 소원지를 달았다.
  daljip(kit) {
    kit.tube(0.1, 1.24, 2.5, 0, 0, 0, (x, y, z) => ['#4f7f45', '#3f6a3a', '#5f8f4a'][Math.floor(Math.abs(Math.sin(x * 13 + y * 9 + z * 11)) * 2.99)], 16);
    roundBy(12, (a, i) => kit.beam([Math.sin(a) * 1.34, 0, Math.cos(a) * 1.34], [Math.sin(a) * -0.16, 2.72 + (i % 3) * 0.1, Math.cos(a) * -0.16], 0.075, i % 2 ? '#8fa35a' : '#b9a45c'));
    [[0.5, 1.1], [1.15, 0.78], [1.75, 0.49]].forEach(([y, r]) => kit.add(new THREE.TorusGeometry(r, 0.05, 5, 22).rotateX(Math.PI / 2), HAY, 0, y, 0));
    roundBy(20, (a, i) => {
      const y = [0.42, 1.06, 1.66][i % 3];
      const r = 1.3 - y * 0.5;
      kit.box(0.09, 0.2, 0.02, Math.sin(a) * r, y - 0.12, Math.cos(a) * r, i % 5 ? '#fbf8f0' : '#f2c2b8', a);
    });
    kit.box(0.46, 0.6, 0.2, 0, 0, 1.1, '#2f2a24');
  },
  // 장식 야마카사: 인형과 성, 벚꽃과 물결을 층층이 올린 수레
  yamakasa(kit) {
    [-0.62, -0.22, 0.22, 0.62].forEach((x) => kit.beam([x, 0.34, -1.75], [x, 0.34, 1.75], 0.11, '#a5683a'));
    [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([x, z]) => kit.box(0.14, 0.3, 0.14, x, 0, z, TIMBER));
    kit.box(1.5, 0.34, 1.5, 0, 0.4, 0, '#b8332b');
    kit.box(1.54, 0.07, 1.54, 0, 0.52, 0, GILDED);
    [[1.3, 0.74, 0.6, '#2f5f9f'], [1.05, 1.34, 0.6, '#8a2b52'], [0.8, 1.94, 0.5, '#2f7f6a']].forEach(([w, y, h, color], i) => {
      kit.box(w, h, w, 0, y, 0, color);
      kit.box(w + 0.16, 0.07, w + 0.16, 0, y + h - 0.02, 0, GILDED);
      [-0.33, 0.33].forEach((side, k) => {
        const [x, z] = [side * w, w / 2 + 0.12];
        kit.tube(0.05, 0.15, 0.3, x, y + 0.02, z, FEAST_INKS[(i * 2 + k) % 5], 7);
        kit.ball(0.08, x, y + 0.39, z, '#f0cba6', 7);
        kit.tube(0.02, 0.09, 0.08, x, y + 0.44, z, '#2b211c', 7);
      });
      roundBy(10, (a, k) => kit.ball(0.09, Math.sin(a) * w * 0.66, y + h * 0.35 + (k % 3) * 0.1, Math.cos(a) * w * 0.66, k % 2 ? '#f7c6d6' : '#fbe3ea', 6));
    });
    kit.box(0.5, 0.3, 0.5, 0, 2.5, 0, '#fbf8f0');
    kit.tileRoof(0.95, 0.95, 0.36, 0.3, 0.1, 2.8, '#3f4a5c');
    kit.beam([0, 3.1, 0], [0, 3.75, 0], 0.04, TIMBER);
    kit.box(0.42, 0.3, 0.02, 0.22, 3.4, 0, '#d8433c');
    [-1, 1].forEach((side) => {
      kit.beam([side * 0.72, 0.7, -0.72], [side * 0.95, 2.9, -0.8], 0.05, TIMBER);
      kit.box(0.34, 1.15, 0.02, side * 0.98, 1.7, -0.78, side > 0 ? '#f7f1e3' : '#f0b93a');
    });
  },
  // 커다란 홍등과 폭죽 꾸러미
  spring(kit) {
    kit.tube(1.15, 1.22, 0.18, 0, 0, 0, '#a9a297', 20);
    [-0.95, 0.95].forEach((x) => {
      kit.tube(0.09, 0.1, 2.5, x, 0.15, 0, '#b8332b', 9);
      kit.box(0.26, 0.14, 0.26, x, 0.15, 0, GILDED);
    });
    kit.tileRoof(2.6, 0.9, 0.36, 1.7, 0.14, 2.62, '#3f7f5f');
    kit.box(2.2, 0.16, 0.16, 0, 2.46, 0, '#b8332b');
    kit.add(new THREE.SphereGeometry(0.62, 16, 11).scale(1, 0.84, 1), (x) => (Math.round(x * 9) % 3 ? '#d0312d' : '#e8483a'), 0, 1.62, 0);
    [2.1, 1.05].forEach((y) => kit.tube(0.27, 0.27, 0.1, 0, y, 0, GILDED, 12));
    kit.box(0.34, 0.06, 0.05, 0, 1.78, 0.6, LAMP);
    kit.box(0.3, 0.05, 0.05, 0, 1.64, 0.62, LAMP);
    kit.box(0.06, 0.36, 0.05, 0, 1.44, 0.6, LAMP);
    [-0.1, 0, 0.1].forEach((x) => kit.box(0.04, 0.34, 0.04, x, 0.72, 0, GILDED));
    [-0.95, 0.95].forEach((x) => { for (let i = 0; i < 9; i += 1) kit.tube(0.045, 0.045, 0.15, x + (i % 2 ? 0.17 : 0.24) * Math.sign(-x), 0.75 + i * 0.17, 0.14, i % 4 ? '#d0312d' : GILDED, 6); });
    [[-0.4, 0.75], [0.42, 0.72]].forEach(([x, z]) => roundBy(6, (a, i) => kit.ball(0.1, x + (i < 5 ? Math.sin(a) * 0.14 : 0), i < 5 ? 0.27 : 0.4, z + (i < 5 ? Math.cos(a) * 0.14 : 0), '#f0902e', 7)));
  },
  // 못에 띄운 용머리 배
  dano(kit) {
    pondOf(kit);
    skiffOf(kit, 0.02, 1.52, 0.4, '#c23f35', GILDED);
    for (let i = 0; i < 9; i += 1) kit.add(new THREE.CircleGeometry(0.13, 8, 0, Math.PI), i % 2 ? GILDED : '#2f8f6a', -1.05 + i * 0.26, 0.2, 0.4 - Math.abs(i - 4) * 0.022);
    kit.beam([-1.42, 0.34, 0], [-1.68, 0.86, 0], 0.22, '#c23f35');
    kit.box(0.44, 0.22, 0.27, -1.78, 0.84, 0, '#2f8f6a');
    kit.box(0.24, 0.08, 0.23, -1.96, 0.78, 0, '#c23f35');
    [-1, 1].forEach((side) => {
      kit.ball(0.05, -1.86, 1.06, side * 0.11, '#fbf8f0', 7);
      kit.beam([-1.66, 1.02, side * 0.08], [-1.42, 1.32, side * 0.17], 0.05, GILDED);
      kit.beam([-1.98, 0.92, side * 0.1], [-2.2, 1.06, side * 0.3], 0.025, GILDED);
    });
    for (let i = 0; i < 4; i += 1) kit.add(new THREE.ConeGeometry(0.07, 0.2, 4), GILDED, -1.62 + i * 0.09, 1.0 - i * 0.16, 0);
    kit.beam([1.42, 0.36, 0], [1.8, 0.96, 0], 0.13, '#c23f35');
    kit.add(new THREE.ConeGeometry(0.2, 0.42, 4).scale(0.4, 1, 1), GILDED, 1.86, 1.08, 0);
    kit.tube(0.17, 0.17, 0.24, -0.86, 0.4, 0, '#d8433c', 10);
    kit.tube(0.175, 0.175, 0.03, -0.86, 0.64, 0, '#f3e6c8', 10);
    kit.beam([0.95, 0.4, 0], [0.95, 1.7, 0], 0.05, TIMBER);
    kit.box(0.5, 0.34, 0.02, 1.2, 1.34, 0, '#f0b93a');
  },
  // 연꽃 등을 층층이 쌓은 등 탑
  lotus(kit) {
    kit.tube(1.2, 1.28, 0.2, 0, 0, 0, '#c9a877', 20);
    [[1.05, 0.22, 14, '#e87fa8'], [0.78, 0.82, 12, '#f2a65a'], [0.53, 1.36, 9, '#e87fa8']].forEach(([r, y, many, color], row) => {
      kit.add(new THREE.SphereGeometry(r * 0.62, 14, 8).scale(1, 0.7, 1), LAMP, 0, y + 0.3, 0);
      roundBy(many, (a, i) => kit.add(new THREE.ConeGeometry(r * 0.24, 0.62, 5).scale(1, 1, 0.4).rotateX(0.62).rotateY(a), i % 2 ? color : toneOf(color, 0.1), Math.sin(a) * r * 0.74, y + 0.26, Math.cos(a) * r * 0.74));
      if (row < 2) kit.tube(0.12, 0.16, 0.3, 0, y + 0.5, 0, GILDED, 8);
    });
    kit.add(new THREE.ConeGeometry(0.2, 0.5, 8), GILDED, 0, 2.16, 0);
    kit.ball(0.13, 0, 2.5, 0, LAMP, 9);
    // 비단길의 낙타 등
    [-1, 1].forEach((side) => kit.within([side * 1.45, 0, 0.75], side > 0 ? -0.5 : 0.5, 0.8, () => {
      kit.add(new THREE.SphereGeometry(0.34, 10, 7).scale(1.2, 0.8, 0.75), LAMP, 0, 0.66, 0);
      [-0.16, 0.16].forEach((x) => kit.ball(0.15, x, 0.94, 0, '#f2a65a', 8));
      [[-0.26, -0.12], [-0.26, 0.12], [0.26, -0.12], [0.26, 0.12]].forEach(([x, z]) => kit.tube(0.05, 0.05, 0.48, x, 0, z, '#e8a04a', 6));
      kit.beam([-0.36, 0.7, 0], [-0.62, 1.08, 0], 0.11, '#f2a65a');
      kit.box(0.26, 0.14, 0.15, -0.7, 1.04, 0, '#f2a65a');
    }));
  },
  // 수말락을 젓는 커다란 가마솥
  navruz(kit) {
    kit.tube(0.86, 0.98, 0.5, 0, 0, 0, (x, y, z) => (Math.sin(x * 17 + z * 13) > 0.2 ? '#b98a5c' : '#a5764a'), 14);
    kit.box(0.46, 0.32, 0.3, 0, 0, 0.82, '#2f2622');
    [[-0.08, 0.2], [0.09, 0.26], [0, 0.32]].forEach(([x, h], i) => kit.tube(0.001, 0.08, h, x, 0.02, 0.95, i % 2 ? LAMP : '#ff8a2e', 5));
    kit.spun([[0.2, 0.42], [0.62, 0.5], [0.84, 0.74], [0.9, 0.92], [0.98, 0.94]], 0, 0, 0, '#3a3f45', 20, 12);
    kit.tube(0.83, 0.83, 0.03, 0, 0.84, 0, '#a5713c', 20);
    roundBy(7, (a) => kit.ball(0.05, Math.sin(a) * 0.4, 0.87, Math.cos(a) * 0.4, '#d6a86a', 6));
    // 새싹 쟁반과 튤립
    roundBy(8, (a, i) => {
      const [x, z] = [Math.sin(a + 0.39) * 1.5, Math.cos(a + 0.39) * 1.5];
      if (i % 2) {
        kit.tube(0.22, 0.18, 0.06, x, 0, z, '#e8dcc2', 10);
        kit.tube(0.18, 0.18, 0.13, x, 0.05, z, '#7fb04a', 10);
        kit.tube(0.185, 0.185, 0.025, x, 0.11, z, '#d8433c', 10);
      } else [[-0.1, 0], [0.1, 0.05], [0, -0.1]].forEach(([dx, dz], k) => {
        kit.beam([x + dx, 0, z + dz], [x + dx, 0.24, z + dz], 0.025, LEAFY);
        kit.tube(0.055, 0.035, 0.11, x + dx, 0.23, z + dz, ['#d8433c', '#f0b93a', '#e87fa8'][k], 6);
      });
    });
  },
  // 연과 얼레를 늘어놓은 좌판
  kite(kit) {
    kit.box(1.9, 0.42, 0.8, 0, 0, 0, '#b9824c');
    kit.box(2, 0.06, 0.9, 0, 0.42, 0, '#e8dcc2');
    [-0.7, -0.35, 0, 0.35, 0.7].forEach((x, i) => {
      kit.tube(0.1, 0.1, 0.2, x, 0.5, 0.24, FEAST_INKS[i], 9);
      [0.48, 0.7].forEach((y) => kit.tube(0.14, 0.14, 0.03, x, y, 0.24, '#e0b070', 9));
      kit.beam([x, 0.44, 0.24], [x, 0.86, 0.24], 0.03, TIMBER);
    });
    kit.beam([-0.95, 0.45, -0.3], [-0.95, 2.3, -0.3], 0.07, TIMBER);
    kit.beam([0.95, 0.45, -0.3], [0.95, 2.3, -0.3], 0.07, TIMBER);
    kit.beam([-0.95, 2.26, -0.3], [0.95, 2.26, -0.3], 0.06, TIMBER);
    [[-0.6, 1.25], [0, 1.68], [0.6, 1.25], [-0.45, 1.98], [0.45, 1.98]].forEach(([x, y], i) => kit.within([x, y, -0.22 + i * 0.012], 0, 1, () => {
      kit.add(new THREE.BoxGeometry(0.44, 0.44, 0.02).rotateZ(Math.PI / 4), (a, b) => (a * b > 0 ? FEAST_INKS[i] : FEAST_INKS[(i + 2) % 5]));
      kit.beam([0, -0.3, 0.02], [0, 0.3, 0.02], 0.018, '#f3e6c8');
      kit.add(new THREE.ConeGeometry(0.08, 0.12, 3), FEAST_INKS[(i + 1) % 5], 0, -0.36, 0);
    }));
  },
  // 색가루를 산처럼 쌓은 쟁반들
  holi(kit) {
    kit.tube(0.62, 0.7, 0.4, 0, 0, 0, '#c9a877', 14);
    kit.tube(0.74, 0.62, 0.06, 0, 0.4, 0, GILDED, 16);
    kit.add(new THREE.ConeGeometry(0.62, 0.86, 16), '#e8468a', 0, 0.88, 0);
    roundBy(6, (a, i) => {
      const [x, z, color] = [Math.sin(a) * 1.34, Math.cos(a) * 1.34, ['#f7c62e', '#3fb06a', '#3f8fe0', '#f2772e', '#9a4fc4', '#e83f5a'][i]];
      kit.tube(0.4, 0.3, 0.1, x, 0, z, '#d8a84a', 13);
      kit.add(new THREE.ConeGeometry(0.33, 0.46, 13), color, x, 0.31, z);
    });
  },
  // 구멍마다 불빛이 새는 항아리 등과 꽃 양산
  garbo(kit) {
    kit.tube(0.95, 1.05, 0.16, 0, 0, 0, '#c9553a', 18);
    kit.tube(0.62, 0.7, 0.26, 0, 0.16, 0, '#f0b93a', 16);
    roundBy(16, (a, i) => kit.ball(0.08, Math.sin(a) * 0.92, 0.2, Math.cos(a) * 0.92, i % 2 ? '#f0a22e' : '#e8742a', 6));
    kit.spun([[0.26, 0.42], [0.5, 0.6], [0.54, 0.86], [0.36, 1.12], [0.26, 1.2], [0.32, 1.28]], 0, 0, 0, '#b8522f', 18, 16);
    [0.66, 0.84, 1].forEach((y, row) => roundBy(9, (a) => {
      const r = [0.525, 0.545, 0.47][row];
      kit.box(0.08, 0.08, 0.05, Math.sin(a + row * 0.35) * r, y, Math.cos(a + row * 0.35) * r, LAMP, a + row * 0.35);
    }));
    kit.tube(0.035, 0.035, 1.5, 0, 1.25, 0, GILDED, 7);
    kit.add(new THREE.ConeGeometry(1.05, 0.42, 12, 1), (x, y, z) => FEAST_INKS[Math.floor(((Math.atan2(x, z) + Math.PI) / (Math.PI * 2)) * 11.99) % 5], 0, 2.72, 0);
    kit.add(new THREE.ConeGeometry(1.02, 0.02, 12, 1).rotateX(Math.PI), '#a83a52', 0, 2.5, 0);
    roundBy(12, (a, i) => kit.box(0.07, 0.17, 0.02, Math.sin(a) * 1, 2.36, Math.cos(a) * 1, i % 2 ? GILDED : '#f7f1e3', a));
    roundBy(12, (a) => {
      kit.tube(0.09, 0.05, 0.05, Math.sin(a) * 1.42, 0, Math.cos(a) * 1.42, '#b8522f', 8);
      kit.tube(0.001, 0.035, 0.1, Math.sin(a) * 1.42, 0.05, Math.cos(a) * 1.42, LAMP, 5);
    });
  },
  // 끓어 넘치는 쌀 단지와 사탕수수
  pongal(kit) {
    [[-0.72, 0.3], [0, 0], [0.72, 0.3]].forEach(([x, z], i) => kit.within([x, 0, z], 0, i === 1 ? 1.15 : 0.9, () => {
      roundBy(3, (a) => kit.box(0.2, 0.2, 0.14, Math.sin(a) * 0.24, 0, Math.cos(a) * 0.24, '#a8553a', a));
      kit.tube(0.001, 0.1, 0.24, 0, 0.02, 0.1, '#ff8a2e', 5);
      kit.spun([[0.14, 0.2], [0.33, 0.34], [0.34, 0.5], [0.2, 0.64], [0.24, 0.72]], 0, 0, 0, '#b8653a', 15, 12);
      kit.add(new THREE.SphereGeometry(0.22, 12, 6).scale(1, 0.55, 1), '#fdfaf1', 0, 0.73, 0);
      [0.4, 2.2, 4.3].forEach((a) => kit.box(0.09, 0.26, 0.05, Math.sin(a) * 0.29, 0.46, Math.cos(a) * 0.29, '#fdfaf1', a));
      roundBy(9, (a, k) => kit.ball(0.035, Math.sin(a) * 0.24, 0.62, Math.cos(a) * 0.24, k % 2 ? '#f0b93a' : LEAFY, 5));
    }));
    roundBy(3, (a) => {
      const [x, z] = [Math.sin(a + 0.5) * 1.35, Math.cos(a + 0.5) * 1.35];
      for (let i = 0; i < 7; i += 1) kit.beam([x * (1 - i * 0.12), i * 0.36, z * (1 - i * 0.12)], [x * (1 - (i + 1) * 0.12), (i + 1) * 0.36, z * (1 - (i + 1) * 0.12)], 0.075, i % 2 ? '#8a4f6a' : '#7a6a3a');
    });
    roundBy(9, (a, i) => kit.beam([0, 2.5, 0], [Math.sin(a) * (0.6 + (i % 2) * 0.3), 2.75 - (i % 3) * 0.25, Math.cos(a) * (0.6 + (i % 2) * 0.3)], 0.05, i % 2 ? '#6aa84f' : LEAFY));
  },
  // 꽃을 가득 실은 배
  nile(kit) {
    pondOf(kit);
    skiffOf(kit, 0.02, 1.4, 0.46, '#f3ead6', '#2f8f8a');
    [-1, 1].forEach((side) => {
      kit.beam([side * 1.3, 0.36, 0], [side * 1.62, 0.9, 0], 0.12, '#f3ead6');
      roundBy(6, (a, i) => kit.add(new THREE.ConeGeometry(0.07, 0.26, 5).translate(0, 0.13, 0).rotateZ(-side * 0.5 + Math.sin(a) * 0.7).rotateX(Math.cos(a) * 0.7), i % 2 ? '#6fb7e0' : '#a9d6ee', side * 1.63, 0.88, 0));
    });
    for (let i = 0; i < 34; i += 1) kit.ball(0.1, (scatter(i) - 0.5) * 1.7, 0.45 + scatter(i + 0.3) * 0.26 * (1 - Math.abs(scatter(i) - 0.5)), (scatter(i + 0.6) - 0.5) * 0.5, ['#f7f1e3', '#e87fa8', '#f0b93a', '#d8433c'][i % 4], 6);
    kit.beam([0, 0.4, 0], [0, 2.3, 0], 0.06, TIMBER);
    kit.triangles([0.03, 2.25, 0, 0.03, 0.95, 0, 1, 0.95, 0.1, 0.03, 2.25, 0, 1, 0.95, 0.1, 0.03, 0.95, 0], '#fbf6e8');
    roundBy(7, (a, i) => {
      kit.tube(0.13, 0.13, 0.012, Math.sin(a) * 1.35, 0.13, Math.cos(a) * 1.35, LEAFY, 9);
      if (i % 2) kit.ball(0.06, Math.sin(a) * 1.35, 0.18, Math.cos(a) * 1.35, '#e6f0fb', 6);
    });
  },
  // 포도를 밟는 커다란 나무통
  harvest(kit) {
    kit.tube(1.3, 1.2, 0.56, 0, 0, 0, (x, y, z) => (Math.floor(((Math.atan2(x, z) + Math.PI) / (Math.PI * 2)) * 23.99) % 2 ? '#a9713f' : '#96622f'), 24);
    [0.1, 0.4].forEach((y) => kit.tube(1.3, 1.28, 0.06, 0, y, 0, '#4a4640', 24));
    kit.tube(1.2, 1.2, 0.02, 0, 0.55, 0, '#5f2447', 24);
    for (let i = 0; i < 46; i += 1) {
      const [a, r] = [i * 2.4, 1.1 * Math.sqrt(i / 46)];
      kit.ball(0.085, Math.sin(a) * r, 0.58, Math.cos(a) * r, ['#6b2a5a', '#4f2350', '#83396a'][i % 3], 6);
    }
    [[-1.55, 0.55], [1.55, 0.5]].forEach(([x, z]) => {
      kit.tube(0.27, 0.2, 0.28, x, 0, z, '#c9a066', 11);
      for (let i = 0; i < 12; i += 1) kit.ball(0.075, x + Math.sin(i * 2.4) * 0.14, 0.32 + (i % 3) * 0.05, z + Math.cos(i * 2.4) * 0.14, i % 3 ? '#5f2a5a' : '#83396a', 6);
      kit.box(0.14, 0.02, 0.12, x, 0.48, z, LEAFY, 0.5);
    });
  },
  // 돌단 위의 황금 해
  inti(kit) {
    [[1.55, 0.32], [1.18, 0.32], [0.82, 0.32]].forEach(([r, h], i) => kit.tube(r - 0.05, r, h, 0, i * 0.32, 0, (x, y, z) => ['#a79c8a', '#97897a', '#b5aa98'][Math.floor(Math.abs(Math.sin(x * 12 + z * 15 + i)) * 2.99)], 12));
    [0, 1, 2].forEach((i) => kit.box(0.6, 0.16 + i * 0.32, 0.22, 0, 0, 1.62 - i * 0.36, '#8f8474'));
    kit.tube(0.16, 0.24, 0.3, 0, 0.96, 0, GILDED, 8);
    kit.add(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 24).rotateX(Math.PI / 2), GILDED, 0, 1.92, 0);
    kit.add(new THREE.CylinderGeometry(0.48, 0.48, 0.15, 24).rotateX(Math.PI / 2), LAMP, 0, 1.92, 0);
    roundBy(16, (a, i) => kit.add(new THREE.ConeGeometry(0.1, i % 2 ? 0.44 : 0.3, 4).scale(1, 1, 0.5).translate(0, 0.78, 0).rotateZ(a), i % 2 ? GILDED : '#f2cf66', 0, 1.92, 0));
    [-0.17, 0.17].forEach((x) => kit.box(0.12, 0.05, 0.05, x, 1.98, 0.07, '#8a5a1f'));
    kit.box(0.07, 0.17, 0.07, 0, 1.84, 0.07, GILDED);
    kit.box(0.24, 0.05, 0.05, 0, 1.72, 0.07, '#8a5a1f');
    [[-0.95, 0.9], [0.95, 0.9], [-1.3, -0.2], [1.3, -0.2]].forEach(([x, z], i) => {
      kit.spun([[0.07, 0], [0.16, 0.12], [0.12, 0.27], [0.07, 0.34], [0.1, 0.4]], x, i < 2 ? 0.32 : 0.32, z, i % 2 ? '#b8452f' : '#c98a3a', 10, 9);
      kit.ball(0.06, x, 0.74, z, ['#f0b93a', '#7a3f6a'][i % 2], 6);
    });
  },
  // 짚으로 만든 겨울 아가씨 인형
  maslenitsa(kit) {
    woodpile(kit, 0.95, 0.62);
    kit.beam([0, 0, 0], [0, 1.4, 0], 0.12, TIMBER);
    kit.tube(0.2, 0.72, 1.05, 0, 0.5, 0, (x, y, z) => FEAST_INKS[Math.floor(((Math.atan2(x, z) + Math.PI) / (Math.PI * 2)) * 14.99) % 5], 15);
    kit.tube(0.73, 0.75, 0.09, 0, 0.48, 0, '#f7f1e3', 15);
    kit.tube(0.18, 0.24, 0.5, 0, 1.5, 0, '#c8323c', 10);
    kit.beam([-0.86, 1.86, 0], [0.86, 1.86, 0], 0.15, HAY);
    [-1, 1].forEach((side) => {
      roundBy(6, (a) => kit.beam([side * 0.84, 1.86, 0], [side * 1.06, 1.86 + Math.sin(a) * 0.12, Math.cos(a) * 0.12], 0.035, '#ecd189'));
      kit.box(0.34, 0.3, 0.2, side * 0.44, 1.74, 0, '#f3e6c8');
    });
    kit.ball(0.26, 0, 2.24, 0, '#ecd189', 12);
    kit.add(new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62).rotateX(-0.42), '#d8433c', 0, 2.26, -0.02);
    kit.tube(0.07, 0.2, 0.17, 0, 1.92, 0.12, '#d8433c', 6);
    [-0.09, 0.09].forEach((x) => kit.ball(0.028, x, 2.27, 0.24, '#2b211c', 5));
    [-0.15, 0.15].forEach((x) => kit.ball(0.045, x, 2.18, 0.21, '#e87f6a', 6));
    kit.box(0.12, 0.03, 0.04, 0, 2.12, 0.24, '#b8332b');
  },
  // 하지의 커다란 모닥불
  kupala(kit) {
    woodpile(kit, 0.8, 1.35);
    roundBy(14, (a, i) => kit.add(new THREE.DodecahedronGeometry(0.15).scale(1.1, 0.7, 1), i % 2 ? '#8f8f8a' : '#7d7e7b', Math.sin(a) * 1.08, 0.05, Math.cos(a) * 1.08));
    roundBy(5, (a, i) => kit.within([Math.sin(a + 0.4) * 1.55, 0.06, Math.cos(a + 0.4) * 1.55], a, 1, () => roundBy(9, (b, k) => kit.ball(0.055, Math.sin(b) * 0.17, 0, Math.cos(b) * 0.17, k % 3 ? LEAFY : ['#f7f1e3', '#f0b93a', '#6f8fe0'][(i + k) % 3], 6))));
  },
  // 커다란 호박등
  halloween(kit) {
    [[-0.95, -0.35, 0.2], [0.95, -0.35, -0.2]].forEach(([x, z, turn]) => kit.box(0.9, 0.46, 0.5, x, 0, z, (a, b) => (Math.round(b * 14) % 3 ? HAY : '#c9a552'), turn));
    kit.box(0.8, 0.44, 0.46, 0.9, 0.46, -0.4, HAY, 0.1);
    pumpkinAt(kit, 0, 0, 0, 0.86, true);
    pumpkinAt(kit, -0.98, 0.46, -0.3, 0.34, true);
    pumpkinAt(kit, 0.98, 0.9, -0.38, 0.3, true);
    pumpkinAt(kit, -1.12, 0, 0.6, 0.32);
    pumpkinAt(kit, 1.1, 0, 0.55, 0.38, true);
    pumpkinAt(kit, 0.62, 0, 1.12, 0.22);
    pumpkinAt(kit, -0.6, 0, 1.15, 0.25, true);
    // 마녀 모자
    kit.within([0.08, 1.42, 0], 0, 1, () => {
      kit.tube(0.62, 0.62, 0.05, 0, 0, 0, '#3a2f4a', 16);
      kit.tube(0.03, 0.36, 0.86, 0, 0.04, 0, '#3a2f4a', 12);
      kit.tube(0.345, 0.365, 0.1, 0, 0.05, 0, '#8a4fb0', 12);
    });
  },
  // 장미로 뒤덮은 꽃수레
  rose(kit) {
    [[-0.62, -0.72], [0.62, -0.72], [-0.62, 0.72], [0.62, 0.72]].forEach(([x, z]) => kit.add(new THREE.CylinderGeometry(0.25, 0.25, 0.12, 14).rotateZ(Math.PI / 2), '#8a6a4a', x * 1.12, 0.25, z));
    kit.box(1.3, 0.3, 2.3, 0, 0.3, 0, '#f7f1e3');
    const reds = ['#d0314a', '#e8627f', '#f7c0cc', '#fbeee6'];
    for (let i = 0; i < 92; i += 1) {
      const a = i * 2.4;
      const k = i / 92;
      const [x, z] = [Math.sin(a) * 0.74 * Math.sqrt(k), Math.cos(a) * 1.22 * Math.sqrt(k)];
      kit.ball(0.12, x, 0.62 + (1 - k) * 0.34, z, i % 6 ? reds[(i * 3 + (i >> 2)) % 4] : LEAFY, 6);
    }
    // 한가운데의 큰 장미
    kit.beam([0, 0.8, 0], [0, 1.6, 0], 0.13, LEAFY);
    [-1, 1].forEach((side) => kit.add(new THREE.SphereGeometry(0.24, 8, 5).scale(1.3, 0.25, 0.7).rotateZ(side * 0.5), LEAFY, side * 0.3, 1.3, 0));
    [[0.52, 7, 1.72, 0.3], [0.36, 6, 1.86, 0.27], [0.2, 4, 1.96, 0.22]].forEach(([r, many, y, wide], row) => roundBy(many, (a) => kit.add(new THREE.SphereGeometry(wide, 9, 6).scale(1, 0.95, 0.42).rotateX(-0.42 + row * 0.16).rotateY(a + row * 0.5), ['#e0465f', '#d0314a', '#b8263c'][row], Math.sin(a + row * 0.5) * r, y, Math.cos(a + row * 0.5) * r)));
    kit.ball(0.17, 0, 2.02, 0, '#a51f34', 9);
  },
  // 한여름의 크리스마스 나무와 서프보드
  summer(kit) {
    kit.tube(0.36, 0.28, 0.34, 0, 0, 0, '#b8332b', 12);
    kit.tube(0.08, 0.1, 0.4, 0, 0.3, 0, TIMBER, 8);
    [[0.98, 0.98, 0.5], [0.78, 0.86, 1.05], [0.56, 0.76, 1.56]].forEach(([r, h, y], row) => {
      kit.tube(0.06, r, h, 0, y, 0, ['#3f7f4a', '#4a8c54', '#569a5e'][row], 14);
      roundBy(9 - row * 2, (a, i) => kit.ball(0.075, Math.sin(a + row) * r * 0.95, y + 0.07, Math.cos(a + row) * r * 0.95, i % 3 ? FEAST_INKS[(i + row) % 5] : LAMP, 7));
    });
    roundBy(5, (a) => kit.add(new THREE.ConeGeometry(0.075, 0.26, 4).scale(1, 1, 0.5).translate(0, 0.13, 0).rotateZ(a), LAMP, 0, 2.42, 0));
    kit.ball(0.09, 0, 2.42, 0, LAMP, 8);
    [[-1.2, 0.5, '#d8433c', GILDED], [-0.85, 0.95, '#3f8fc4', '#f7f1e3'], [0.75, 0.95, '#4f9f5f', '#d8433c'], [1.1, 0.4, '#f0b93a', '#d8433c']].forEach(([x, z, color, tie], i) => {
      const h = 0.3 + (i % 2) * 0.12;
      kit.box(0.38, h, 0.38, x, 0, z, color, i * 0.5);
      kit.box(0.4, 0.05, 0.4, x, h * 0.5, z, tie, i * 0.5);
      kit.ball(0.07, x, h + 0.04, z, tie, 6);
    });
    kit.within([1.42, 0, -0.35], -0.35, 1, () => {
      kit.add(new THREE.SphereGeometry(1, 14, 8).scale(0.25, 0.92, 0.05), '#f7f1e3', 0, 0.86, 0);
      kit.box(0.07, 1.5, 0.11, 0, 0.12, 0, '#3f8fc4');
    });
  },
  // 열두 시를 가리키는 큰 시계와 다리 모양 불빛
  newyear(kit) {
    kit.box(2.7, 0.3, 1.5, 0, 0, 0, '#5a5f6a');
    kit.box(2.74, 0.06, 1.54, 0, 0.27, 0, '#8a8f9a');
    for (let i = 0; i < 9; i += 1) kit.ball(0.05, -1.2 + i * 0.3, 0.16, 0.77, LAMP, 6);
    const arc = (k, low) => [mix(-1.25, 1.25, k), 0.32 + (low ? 1.02 : 1.36) * Math.sin(k * Math.PI) ** 0.75, -0.5];
    for (let i = 0; i < 14; i += 1) {
      [false, true].forEach((low) => kit.beam(arc(i / 14, low), arc((i + 1) / 14, low), 0.07, '#6f7b8a'));
      if (i > 0) {
        kit.beam(arc(i / 14, false), arc(i / 14, true), 0.04, '#6f7b8a');
        kit.ball(0.055, ...arc(i / 14, false).map((v, k) => v + (k === 1 ? 0.06 : 0)), LAMP, 6);
      }
    }
    kit.box(0.3, 1.25, 0.24, 0, 0.3, 0.1, '#e8dcc2');
    kit.add(new THREE.CylinderGeometry(0.56, 0.56, 0.2, 26).rotateX(Math.PI / 2), GILDED, 0, 1.86, 0.1);
    kit.add(new THREE.CylinderGeometry(0.48, 0.48, 0.23, 26).rotateX(Math.PI / 2), LAMP, 0, 1.86, 0.1);
    roundBy(12, (a) => kit.box(0.04, 0.07, 0.03, Math.sin(a) * 0.4, 1.83 + Math.cos(a) * 0.4, 0.22, '#3a3f4a'));
    [[0.3, 0.05], [0.4, 0.03]].forEach(([h, w], i) => kit.box(w, h, 0.03, i * 0.02, 1.86, 0.23 + i * 0.01, '#3a3f4a'));
    [-1.05, 1.05].forEach((x) => {
      kit.box(0.42, 0.8, 0.36, x, 0.33, 0.25, '#2f3238');
      [0.52, 0.86].forEach((y) => kit.add(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 12).rotateX(Math.PI / 2), '#6f7b8a', x, y, 0.44));
    });
  },
};

/* ---------- 옷 ---------- */

// 나라의 모자 대신 머리에 쓰는 것. 바닥은 머리 꼭대기쯤(homes.js의 HATS와 같다)
const FEAST_TOPS = {
  none() {},
  // 댕기를 드린 땋은 머리
  braid(kit, hat) {
    kit.beam([0, 0.86, -0.17], [0, 0.5, -0.22], 0.085, '#3a2b24');
    kit.box(0.15, 0.09, 0.03, 0, 0.46, -0.23, hat);
    kit.box(0.05, 0.16, 0.025, 0, 0.32, -0.23, hat);
  },
  // 이마에 두른 띠
  band(kit, hat) {
    kit.tube(0.185, 0.185, 0.05, 0, 0.87, 0, hat, 12);
    kit.box(0.12, 0.05, 0.05, 0.03, 0.88, -0.2, hat);
  },
  wreath(kit) { roundBy(10, (a, i) => kit.ball(0.05, Math.sin(a) * 0.17, 0.95, Math.cos(a) * 0.17, i % 3 ? LEAFY : ['#f7f1e3', '#f0b93a', '#e87fa8'][(i / 3) % 3 | 0], 6)); },
  scarf(kit, hat, trim) {
    kit.add(new THREE.SphereGeometry(0.2, 11, 7, 0, Math.PI * 2, 0, Math.PI * 0.6).rotateX(-0.42), hat, 0, 0.84, -0.01);
    kit.tube(0.03, 0.12, 0.13, 0, 0.6, 0.09, hat, 6);
    kit.ball(0.03, 0, 0.7, 0.15, trim, 5);
  },
  jewel(kit, hat, trim) {
    kit.ball(0.09, 0, 0.94, -0.13, '#2b211c', 7);
    roundBy(6, (a) => kit.ball(0.03, Math.sin(a) * 0.1, 0.94, -0.15 + Math.cos(a) * 0.06, '#f7f1e3', 5));
    kit.ball(0.03, 0, 0.97, 0.13, trim, 5);
  },
  witch(kit, hat) {
    kit.tube(0.29, 0.29, 0.025, 0, 0.95, 0, hat, 13);
    kit.tube(0.02, 0.16, 0.36, 0, 0.96, 0, hat, 9);
    kit.tube(0.155, 0.165, 0.045, 0, 0.97, 0, '#e8862e', 9);
  },
  gourd(kit) { pumpkinAt(kit, 0, 0.64, 0, 0.22, true); },
  santa(kit) {
    kit.tube(0.185, 0.19, 0.06, 0, 0.91, 0, '#fbf8f0', 11);
    kit.tube(0.02, 0.17, 0.26, 0, 0.96, -0.02, '#d0312d', 9);
    kit.ball(0.05, 0, 1.23, -0.02, '#fbf8f0', 6);
  },
  party(kit, hat, trim) {
    kit.tube(0.01, 0.13, 0.3, 0, 0.95, 0, hat, 9);
    kit.ball(0.045, 0, 1.26, 0, trim, 6);
  },
};
// 손에 든 것. 팔의 모양(homes.js의 ARMS)에 맞춰 놓는다.
const FEAST_HELD = {
  sticks(kit) { [-1, 1].forEach((side) => kit.beam([side * 0.3, 0.9, 0.05], [side * 0.08, 1.24, 0.12], 0.035, side > 0 ? '#d8433c' : '#f0b93a')); },
  fans(kit) { [-1, 1].forEach((side) => kit.add(new THREE.CircleGeometry(0.2, 9, side > 0 ? 0 : Math.PI * 0.2, Math.PI * 0.8), side > 0 ? '#f7f1e3' : '#f0b93a', side * 0.33, 1, 0.06)); },
  ribbons(kit) { [-1, 1].forEach((side) => [0, 1, 2].forEach((k) => kit.beam([side * (0.3 + k * 0.13), 0.98 - k * k * 0.05, 0.04 - k * 0.1], [side * (0.43 + k * 0.13), 0.98 - (k + 1) ** 2 * 0.05, -0.06 - k * 0.1], 0.05, side > 0 ? '#e87fa8' : '#5fc0c8'))); },
  pole(kit) { kit.beam([0.09, 0.4, 0.27], [0, 1.42, 0.02], 0.045, TIMBER); },
  sparkler(kit) {
    [-1, 1].forEach((side) => {
      kit.beam([side * 0.3, 0.96, 0.05], [side * 0.36, 1.22, 0.07], 0.02, '#8a8f9a');
      kit.ball(0.05, side * 0.365, 1.25, 0.07, LAMP, 6);
    });
  },
  drumsticks(kit) { [-1, 1].forEach((side) => kit.beam([side * 0.09, 0.56, 0.27], [side * 0.07, 0.62, 0.52], 0.03, '#e0b070')); },
  balance(kit) { kit.beam([-1.15, 0.56, 0.27], [1.15, 0.56, 0.27], 0.035, '#d8433c'); },
  paddle(kit) {
    kit.beam([0.09, 0.66, 0.27], [0.34, 0.02, 0.44], 0.035, '#e0b070');
    kit.box(0.13, 0.26, 0.03, 0.37, -0.16, 0.46, '#e0b070');
  },
  spool(kit) { kit.add(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 8).rotateZ(Math.PI / 2), '#e87fa8', 0, 0.57, 0.31); },
  lamp(kit) { [-1, 1].forEach((side) => kit.within([side * 0.3, 1.36, 0.06], 0, 0.8, () => HANGS.red(kit, 0, 0, 0))); },
  torch(kit) {
    kit.beam([0.09, 0.5, 0.27], [0.12, 1.02, 0.3], 0.045, TIMBER);
    kit.tube(0.001, 0.07, 0.2, 0.12, 1.02, 0.3, LAMP, 6);
  },
};

/* ---------- 축제들 ---------- */

// seat: 여는 마을, name과 dance: 축제와 거기서 배우는 춤, from: 열리는 때(1이면 1월 초, 6.5면 6월 중순), long: 몇 달 동안, night: 함께 춤추기 시작하면 해가 지는지
// step: 춤추는 모양(FEAST_STEPS), arms와 held: 팔과 손에 든 것, wear: 두 가지 옷 { coat, skirt, trim, hat 색, top 머리(FEAST_TOPS, 없으면 그 나라의 모자), wide 치마폭 }
// prop: 한가운데에 서는 것(FEAST_PROPS), size와 tall: 그 크기, hang: 줄에 거는 것(HANGS), food: 상에 차린 것, cloth: 상보, air: 흩날리는 것(FEAST_AIRS)
// fire: 불꽃 [바닥의 높이, 퍼진 반지름, 크기, 어디까지 타오르는지]. 밤이거나 함께 춤출 때 타오른다, show: 그 밖의 볼거리(rockets 불꽃놀이, rise 하늘로 오르는 등, kites 연, bats 박쥐, wheels 돌리는 불, dragon 용, rope 줄타기)
// crew: 따로 움직이는 사람들 { spots: [[x, y, z, 바라보는 쪽]], way 움직임(CREW_WAYS), arms, held }, hint: 그 마을에서 온 이웃이 들려주는 말, done: 처음 배웠을 때의 말
const FEASTS = {
  daljip: {
    seat: 'han', name: '정월대보름', dance: '지신밟기', from: 2.1, long: 1.8, night: true, step: 'march', arms: 'up',
    wear: [{ coat: '#fbf8f0', skirt: '#fbf8f0', trim: '#c8323c', hat: '#e8b83e', top: 'band' }, { coat: '#fbf8f0', skirt: '#e8e2d2', trim: '#2f5f9f', hat: '#c8323c', top: 'band' }],
    prop: 'daljip', size: 1.35, tall: 2.9, hang: 'silk', cloth: '#f3efe4', food: [['heap', '#6a4630', '#c9a066'], ['bowl', '#c9804a', '#5f4632'], ['heap', '#8a5a3a']], air: 'spark', fire: [0.05, 1.3, 1.05, 2.2], show: ['wheels'],
    drum: ['#8a4a2f', '#f3e6c8'], hint: '달이 가장 큰 날엔 달집을 태워요. 다 같이 땅을 밟으며 놀아요', done: '달집 둘레를 돌며 지신밟기를 배웠어요',
  },
  ganggang: {
    seat: 'han', name: '추석', dance: '강강술래', from: 9.2, night: true, step: 'ring', arms: 'wide',
    wear: [{ coat: '#f7d6de', skirt: '#c8323c', trim: '#fbf8f0', hat: '#c8323c', top: 'braid', wide: 1.18 }, { coat: '#f3dc86', skirt: '#3f6fb5', trim: '#c8323c', hat: '#c8323c', top: 'braid', wide: 1.18 }],
    prop: 'ganggang', size: 1.3, tall: 2.6, hang: 'silk', cloth: '#f3efe4', food: [['heap', '#fbf8f0', '#9cc48a'], ['heap', '#e8742a'], ['heap', '#c23f35', '#d9a05a']], air: 'firefly', show: [],
    drum: ['#b8332b', '#f3e6c8'], hint: '한가위 보름달이 뜨면 손을 잡고 강강술래를 돌아요', done: '보름달 아래에서 강강술래를 배웠어요',
  },
  yamakasa: {
    seat: 'kyushu', name: '하카타 야마카사', dance: '본오도리', from: 6.9, night: true, step: 'spin', arms: 'up', held: 'fans',
    wear: [{ coat: '#2f4f8a', skirt: '#f7f1e3', trim: '#d8433c', hat: '#f7f1e3', top: 'band' }, { coat: '#f7f1e3', skirt: '#4a5a8c', trim: '#3f8fc4', hat: '#d8433c', top: 'band' }],
    prop: 'yamakasa', size: 1.75, tall: 3.8, hang: 'paper', cloth: '#d8433c', food: [['heap', '#f7c6d6', '#a9cf8f'], ['bowl', '#d6a86a', '#2f2a28'], ['heap', '#9a5f2f']], air: '', show: ['rockets'],
    drum: ['#a5342c', '#f3e6c8'], hint: '여름이면 산만 한 수레가 나와요. 밤하늘엔 불꽃이 펑펑!', done: '불꽃 아래에서 본오도리를 배웠어요',
  },
  spring: {
    seat: 'hwangha', name: '춘절', dance: '용춤', from: 1.9, step: 'dragon', arms: 'front', held: 'pole',
    wear: [{ coat: '#d0312d', skirt: '#e8b83e', trim: '#f7d77a', hat: '#f0c65c', top: 'band' }, { coat: '#e8b83e', skirt: '#d0312d', trim: '#d0312d', hat: '#d0312d', top: 'band' }],
    prop: 'spring', size: 1.3, tall: 3.1, hang: 'red', cloth: '#d0312d', food: [['heap', '#f0902e'], ['heap', '#f7efdc', '#fbf8f0'], ['cake', '#e8c070', '#d0312d']], air: 'crackers', show: ['dragon', 'rockets'],
    drum: ['#d0312d', '#f3e6c8'], hint: '새봄이 오면 기다란 용이 마당을 돌아요. 폭죽 소리에 귀를 막게 될걸요', done: '용 꼬리를 잡고 용춤을 배웠어요',
  },
  dano: {
    seat: 'janggang', name: '단오', dance: '용선 북춤', from: 5.9, step: 'march', arms: 'up', held: 'ribbons',
    wear: [{ coat: '#2f8f6a', skirt: '#f7f1e3', trim: '#f0b93a', hat: '#d8433c', top: 'band' }, { coat: '#f0b93a', skirt: '#2f6f8a', trim: '#d8433c', hat: '#2f8f6a', top: 'band' }],
    prop: 'dano', size: 1.95, tall: 1.7, hang: 'red', cloth: '#2f8f6a', food: [['heap', '#6f8f3f', '#87a552'], ['heap', '#f7efdc'], ['jar', '#8a4a2f', '#f7f1e3']], air: '', show: [],
    crew: { spots: [[-0.42, 0.24, 0.2, -1.57], [-0.02, 0.24, -0.2, -1.57], [0.38, 0.24, 0.2, -1.57], [0.72, 0.24, -0.2, -1.57]], way: 'row', arms: 'front', held: 'paddle' },
    drum: ['#d0312d', '#f3e6c8'], hint: '초여름엔 용머리 배를 띄우고 북을 쳐요. 쭝쯔도 빚고요', done: '북소리에 맞춰 용선 북춤을 배웠어요',
  },
  lotus: {
    seat: 'dunhuang', name: '등불 축제', dance: '비천무', from: 2.8, night: true, step: 'spin', arms: 'up', held: 'ribbons',
    wear: [{ coat: '#5fb0a5', skirt: '#e8a06a', trim: '#f0c65c', hat: '#f0c65c', top: 'jewel', wide: 1.12, skin: '#ecc4a0' }, { coat: '#d9776a', skirt: '#5f9fb5', trim: '#f0c65c', hat: '#f0c65c', top: 'jewel', wide: 1.12, skin: '#ecc4a0' }],
    prop: 'lotus', size: 1.75, tall: 2.7, hang: 'red', cloth: '#a8452f', food: [['heap', '#f3e6c8'], ['heap', '#d9a05a', '#7fa552'], ['jar', '#3f7f8a', '#f7f1e3']], air: '', show: ['rise'],
    drum: ['#a8452f', '#f3e6c8'], hint: '이른 봄밤이면 사막 하늘에 등을 날려 보내요', done: '등불 사이에서 비천무를 배웠어요',
  },
  navruz: {
    seat: 'samarkand', name: '나브루즈', dance: '라즈기', from: 3.2, step: 'jump', arms: 'up',
    wear: [{ coat: '#d8433c', skirt: '#f0b93a', trim: '#2f7fa8', hat: '#26344f', wide: 1.1 }, { coat: '#2f7fa8', skirt: '#9a4fa0', trim: '#f0b93a', hat: '#26344f', wide: 1.1 }],
    prop: 'navruz', size: 1.7, tall: 1.1, hang: 'ribbon', cloth: '#2f7fa8', food: [['stack', '#d9a05a', '#e8b878'], ['bowl', '#a5713c', '#2f7fa8'], ['heap', '#7a3f6a', '#a9c46a']], air: 'petal', show: ['rope'],
    crew: { spots: [[-1.02, 0, 0.2, 1.4], [1.02, 0, 0.1, -1.4]], way: 'stir', arms: 'front', held: 'paddle' },
    drum: ['#8a5a34', '#f3e6c8'], hint: '낮과 밤이 같아지는 날, 밤새 수말락을 저어요. 줄타기꾼도 와요', done: '새봄을 맞으며 라즈기를 배웠어요',
  },
  kite: {
    seat: 'gujarat', name: '우타라얀', dance: '연날리기', from: 1.2, long: 1.8, step: 'sway', arms: 'up',
    wear: [{ coat: '#f0b93a', skirt: '#f7f1e3', trim: '#d8433c', hat: '#d8433c', skin: '#b97f54' }, { coat: '#e87fa8', skirt: '#3f8fc4', trim: '#f0b93a', hat: '#2b211c', top: 'jewel', skin: '#b97f54' }],
    prop: 'kite', size: 1.25, tall: 2.4, hang: 'flag', cloth: '#f0b93a', food: [['heap', '#d9a05a', '#b9824c'], ['heap', '#f7f1e3'], ['bowl', '#e0a83a', '#a86a3a']], air: '', show: ['kites'],
    drum: ['#c9553a', '#f3e6c8'], hint: '해가 길어지기 시작하면 온 하늘이 연으로 덮여요', done: '바람 읽는 법과 연날리기를 배웠어요',
  },
  holi: {
    seat: 'gujarat', name: '홀리', dance: '색가루 춤', from: 3.1, step: 'jump', arms: 'up',
    wear: [{ coat: '#fbf8f0', skirt: '#f3d6e2', trim: '#e8468a', hat: '#e8468a', skin: '#c98a78' }, { coat: '#f7f1d0', skirt: '#d6e8f0', trim: '#3fb06a', hat: '#2b211c', top: 'jewel', skin: '#a98a68' }],
    prop: 'holi', size: 1.75, tall: 1.4, hang: 'marigold', cloth: '#e87fa8', food: [['heap', '#d9a05a', '#e8c08a'], ['jar', '#f7f1e3', '#7fb0d6'], ['heap', '#f0902e']], air: 'powder', show: [],
    drum: ['#d8433c', '#f3e6c8'], hint: '봄이 오면 색가루를 뿌리며 놀아요. 흰옷은 각오하고 오세요', done: '온몸이 알록달록해지도록 색가루 춤을 배웠어요',
  },
  garba: {
    seat: 'gujarat', name: '나브라트리', dance: '가르바', from: 9.9, night: true, step: 'spin', arms: 'up', held: 'sticks',
    wear: [{ coat: '#a82a5a', skirt: '#e8862e', trim: '#f0c65c', hat: '#f0c65c', top: 'jewel', wide: 1.3, skin: '#b97f54' }, { coat: '#2f8f6a', skirt: '#c8323c', trim: '#f0c65c', hat: '#e8b83e', skin: '#b97f54', wide: 1.1 }],
    prop: 'garbo', size: 1.5, tall: 3, hang: 'marigold', cloth: '#a82a5a', food: [['heap', '#f0a22e'], ['heap', '#f7f1e3', '#f3dcb0'], ['bowl', '#e0a83a', '#a86a3a']], air: '', show: [],
    drum: ['#b8522f', '#f3e6c8'], hint: '가을 아홉 밤 내내 막대를 맞부딪치며 빙글빙글 돌아요', done: '막대 소리에 맞춰 가르바를 배웠어요',
  },
  pongal: {
    seat: 'tamil', name: '퐁갈', dance: '쿰미', from: 1.2, step: 'ring', arms: 'up',
    wear: [{ coat: '#c8323c', skirt: '#f0b93a', trim: '#e8b83e', hat: '#e8b83e', top: 'jewel', wide: 1.12, skin: '#a06a44' }, { coat: '#f7f1e3', skirt: '#f7f1e3', trim: '#e8b83e', hat: '#f7f1e3', top: 'band', skin: '#a06a44' }],
    prop: 'pongal', size: 1.5, tall: 2.8, hang: 'marigold', cloth: '#f0b93a', food: [['bowl', '#f3dcb0', '#b8653a'], ['heap', '#f0b93a', '#6a9f3f'], ['heap', '#8a5a3a', '#e0c070']], air: 'petal', show: ['mat', 'cow'],
    drum: ['#8a5a34', '#f3e6c8'], hint: '햅쌀이 끓어 넘치면 다 같이 퐁갈로 퐁갈! 소도 예쁘게 꾸며줘요', done: '손뼉 치며 도는 쿰미를 배웠어요',
  },
  nile: {
    seat: 'nile', name: '나일강 축제', dance: '탄누라', from: 7.9, night: true, step: 'whirl', arms: 'up',
    wear: [{ coat: '#f7f1e3', skirt: '#2f8f8a', trim: '#d8433c', hat: '#f8f3e6', wide: 2.1, skin: '#c08a5a' }, { coat: '#f7f1e3', skirt: '#d8433c', trim: '#f0b93a', hat: '#f8f3e6', wide: 2.1, skin: '#c08a5a' }],
    prop: 'nile', size: 1.95, tall: 2.4, hang: 'fanous', cloth: '#2f8f8a', food: [['heap', '#8a4a2f', '#6a3520'], ['stack', '#d9a05a', '#e8c08a'], ['jar', '#c98a3a', '#c8323c']], air: 'petal', show: [],
    drum: ['#c98a3a', '#f3e6c8'], hint: '강물이 차오르는 여름밤엔 꽃배를 띄우고 치마를 활짝 펴고 돌아요', done: '어지러움을 참고 탄누라를 배웠어요',
  },
  harvest: {
    seat: 'bordeaux', name: '포도 수확제', dance: '포도 밟기', from: 8.9, step: 'ring', arms: 'wide',
    wear: [{ coat: '#f7f1e3', skirt: '#7a2f5a', trim: '#4a6a3a', hat: '#b8332b' }, { coat: '#5f7f4a', skirt: '#6b4c34', trim: '#f7f1e3', hat: '#e0c070', top: 'scarf' }],
    prop: 'harvest', size: 1.75, tall: 0.9, hang: 'flag', cloth: '#7a2f5a', food: [['heap', '#5f2a5a', '#83396a'], ['stack', '#f0d487', '#e8c060'], ['jar', '#3f5f3a', '#7a2447']], air: 'leaf', show: ['barrels'],
    crew: { spots: [[-0.45, 0.42, 0.1, 0.5], [0.42, 0.42, -0.12, -0.4]], way: 'stomp', arms: 'up' },
    drum: ['#96622f', '#f3e6c8'], hint: '포도가 익으면 커다란 통에 들어가 맨발로 밟아요', done: '발이 보랏빛이 되도록 포도 밟기를 배웠어요',
  },
  inti: {
    seat: 'nazca', name: '태양제', dance: '우아이노', from: 6.3, step: 'march', arms: 'up', held: 'ribbons',
    wear: [{ coat: '#c8323c', skirt: '#2f3a5a', trim: '#f0b93a', hat: '#e8b83e', skin: '#c48c5e', wide: 1.1 }, { coat: '#e8862e', skirt: '#8a2b52', trim: '#5fc0c8', hat: '#2f8f8a', skin: '#c48c5e', wide: 1.1 }],
    prop: 'inti', size: 1.6, tall: 3, hang: 'ribbon', cloth: '#e8862e', food: [['heap', '#f0c65c', '#8a4f6a'], ['heap', '#b9824c', '#e0b070'], ['jar', '#b8452f', '#f0b93a']], air: 'gold', show: [],
    drum: ['#b8452f', '#f3e6c8'], hint: '해가 가장 짧은 날, 태양에게 돌아와달라고 춤을 춰요', done: '해님에게 인사하며 우아이노를 배웠어요',
  },
  maslenitsa: {
    seat: 'volga', name: '마슬레니차', dance: '호로보드', from: 2.3, night: true, step: 'ring', arms: 'wide',
    wear: [{ coat: '#f7f1e3', skirt: '#c8323c', trim: '#e8b83e', hat: '#c8323c', top: 'scarf', wide: 1.12 }, { coat: '#3f6fb5', skirt: '#6b4c34', trim: '#f7f1e3', hat: '#7a5a42' }],
    prop: 'maslenitsa', size: 1.05, tall: 2.6, hang: 'ribbon', cloth: '#c8323c', food: [['stack', '#e8b45a', '#d9953a'], ['bowl', '#8a2432', '#f7f1e3'], ['jar', '#e8b83e', '#f7f1e3']], air: 'spark', fire: [0.1, 0.95, 0.95, 0.5], show: [],
    drum: ['#c8323c', '#f3e6c8'], hint: '겨울을 보내는 날엔 블리니를 산처럼 부쳐요. 짚 아가씨도 배웅하고요', done: '겨울을 배웅하며 호로보드를 배웠어요',
  },
  kupala: {
    seat: 'karelia', name: '이반 쿠팔라', dance: '모닥불 뛰어넘기', from: 6.4, night: true, step: 'ring', arms: 'wide',
    wear: [{ coat: '#fbf8f0', skirt: '#fbf8f0', trim: '#c8323c', top: 'wreath', hat: '#fff', wide: 1.12 }, { coat: '#fbf8f0', skirt: '#4a6a9a', trim: '#c8323c', top: 'wreath', hat: '#fff' }],
    prop: 'kupala', size: 1.15, tall: 1.6, hang: 'ribbon', cloth: '#fbf8f0', food: [['heap', '#c8323c', '#3f4f9a'], ['stack', '#7a5436', '#8f6a48'], ['jar', '#c9a066', '#f0c65c']], air: 'firefly', fire: [0.1, 0.75, 1.25, 1], show: [],
    crew: { spots: [[0, 0, 0, 0]], way: 'leap', arms: 'up' },
    drum: ['#6b4c34', '#f3e6c8'], hint: '한여름 밤, 화관을 쓰고 모닥불을 훌쩍 뛰어넘어요', done: '용감하게 모닥불 뛰어넘기를 배웠어요',
  },
  halloween: {
    seat: 'hudson', name: '호박등 축제', dance: '도깨비 행진', from: 10.1, night: true, step: 'march', arms: 'up',
    wear: [{ coat: '#4a3a5f', skirt: '#2f2838', trim: '#e8862e', hat: '#2f2838', top: 'witch', skin: '#b9d6a0' }, { coat: '#e8862e', skirt: '#4a3a5f', trim: '#2f2838', hat: '#e8862e', top: 'gourd' }],
    prop: 'halloween', size: 1.55, tall: 2.4, hang: 'gourd', cloth: '#4a3a5f', food: [['cake', '#d9953a', '#e8742a'], ['heap', '#d8433c', '#f0b93a'], ['bowl', '#7fb04a', '#3a2f4a']], air: 'leaf', show: ['bats'],
    drum: ['#4a3a5f', '#e8862e'], hint: '낙엽이 질 때쯤 호박마다 불이 켜져요. 놀라지 마세요, 다 이웃이에요', done: '으스스하게 걷는 도깨비 행진을 배웠어요',
  },
  rose: {
    seat: 'oregon', name: '장미 축제', dance: '스퀘어 댄스', from: 5.7, step: 'square', arms: 'wide',
    wear: [{ coat: '#e0465f', skirt: '#f7f1e3', trim: '#f7f1e3', hat: '#e0c070', wide: 1.3, top: 'wreath' }, { coat: '#3f5f9a', skirt: '#4a4640', trim: '#e0465f', hat: '#b98449' }],
    prop: 'rose', size: 1.35, tall: 2.3, hang: 'rose', cloth: '#f7c0cc', food: [['cake', '#f7f1e3', '#e0465f'], ['stack', '#d9953a', '#8a2432'], ['jar', '#f7c0cc', '#e0465f']], air: 'petal', show: [],
    drum: ['#3f5f9a', '#f3e6c8'], hint: '초여름엔 온 마을이 장미로 뒤덮여요. 꽃수레도 지나가고요', done: '짝을 바꿔가며 스퀘어 댄스를 배웠어요',
  },
  summer: {
    seat: 'darling', name: '한여름 크리스마스', dance: '부시 댄스', from: 12.1, step: 'square', arms: 'wide',
    wear: [{ coat: '#d0312d', skirt: '#f7f1e3', trim: '#fbf8f0', hat: '#d0312d', top: 'santa' }, { coat: '#2f7f4a', skirt: '#d9b45a', trim: '#d0312d', hat: '#9a6a3c' }],
    prop: 'summer', size: 1.6, tall: 2.7, hang: 'bulb', cloth: '#d0312d', food: [['heap', '#e8627f', '#f0902e'], ['cake', '#fbf8f0', '#7fb04a'], ['heap', '#a9713f', '#d9a05a']], air: 'gold', show: [],
    drum: ['#2f7f4a', '#f3e6c8'], hint: '우리 크리스마스는 한여름이에요. 산타도 반바지를 입어요', done: '땀을 뻘뻘 흘리며 부시 댄스를 배웠어요',
  },
  newyear: {
    seat: 'murray', name: '새해맞이', dance: '새해 만세', from: 12.7, long: 2, night: true, step: 'jump', arms: 'up', held: 'sparkler',
    wear: [{ coat: '#5f4fa0', skirt: '#2f3a5a', trim: '#f0c65c', hat: '#f0c65c', top: 'party' }, { coat: '#3fa0a8', skirt: '#f7f1e3', trim: '#e87fa8', hat: '#e87fa8', top: 'party' }],
    prop: 'newyear', size: 1.5, tall: 2.5, hang: 'bulb', cloth: '#2f3a5a', food: [['cake', '#f7f1e3', '#f0c65c'], ['jar', '#3f6f4a', '#f7e3a0'], ['heap', '#d8433c', '#7fb04a']], air: 'confetti', show: ['rockets'],
    drum: ['#5f4fa0', '#f3e6c8'], hint: '남쪽 나라는 새해를 먼저 맞아요. 불꽃으로 하늘이 꽉 차요', done: '불꽃을 세며 새해 만세를 배웠어요',
  },
};
Object.entries(FEASTS).forEach(([id, feast]) => {
  Object.assign(feast, { id, long: feast.long || FEAST.long, home: VILLAGES[feast.seat].home });
  HOME_MODELS[`feast ${id}`] = FEAST_PROPS[feast.prop];
  // 상 두 개와 북도 같이 막는다.
  HOME_SIZE[`feast ${id}`] = { size: feast.size, tall: feast.tall, rank: 6, still: true, slim: 0.95, posts: [[3.65, 0.42, 2.37], [-3.65, 0.42, 2.37], [4.22, 0.34, 1.37]] };
});

// 흩날리는 것. 값의 뜻은 weather.js의 FLURRIES와 같다. fall이 음수면 위로 오른다. much: 얼마나 많이, glow: 밤에도 환한지
const FEAST_AIRS = {
  spark: { fall: -1.7, blow: 0.5, long: 0.05, thin: 0.05, round: 1, sway: 0.5, inks: ['#ffb04a', '#ff7a2e', '#ffd98a'], clear: 1, much: 0.5, glow: true, wide: 4, tall: 6 },
  firefly: { fall: -0.06, blow: 0.05, long: 0.075, thin: 0.075, round: 1, sway: 1.1, inks: ['#d8ff8a', '#f2ffb0'], clear: 1, much: 0.32, glow: true, wide: 13, tall: 4.5, dark: true },
  petal: { fall: 0.75, blow: 0.6, long: 0.13, thin: 0.085, round: 0.5, sway: 0.7, inks: ['#e8627f', '#f7c0cc', '#fbeee6', '#f0b93a'], clear: 0.95, much: 0.5, wide: 12, tall: 7 },
  crackers: { fall: 0.9, blow: 0.4, long: 0.1, thin: 0.075, round: 0.2, sway: 0.5, inks: ['#d0312d', '#e8483a', '#f0c65c'], clear: 1, much: 0.6, wide: 11, tall: 6 },
  confetti: { fall: 1, blow: 0.5, long: 0.1, thin: 0.075, round: 0.2, sway: 0.6, inks: ['#f0c65c', '#5fc0c8', '#e87fa8', '#9a7fe0'], clear: 1, much: 0.7, wide: 12, tall: 7 },
  gold: { fall: 0.5, blow: 0.3, long: 0.075, thin: 0.06, round: 0.5, sway: 0.5, inks: ['#ffd98a', '#f0c65c', '#fff3c4'], clear: 1, much: 0.4, wide: 11, tall: 6 },
  leaf: { fall: 0.7, blow: 0.9, long: 0.15, thin: 0.1, round: 0.5, sway: 0.8, inks: ['#d8742a', '#b8432a', '#e0a83a'], clear: 0.95, much: 0.4, wide: 13, tall: 7 },
  powder: { fall: -0.35, blow: 0.7, long: 0.62, thin: 0.62, round: 1, sway: 0.7, inks: ['#e8468a', '#f7c62e', '#3fb06a', '#3f8fe0'], clear: 0.27, much: 0.8, wide: 9, tall: 3.4 },
};

/* ---------- 춤 ---------- */

// 춤추는 사람 하나의 자리와 몸짓. t: 흐른 시간(초), b: 몇 박째인지, i: 몇 번째 사람인지, n: 모두 몇 자리인지, s: 지금 선 자리(비켜서는 중이면 두 자리의 사이)
// 돌려주는 것: [원에서의 각도(남쪽이 0, 동쪽으로 커진다), 반지름, 뛰는 높이, 안쪽에서 얼마나 돌아서는지, 옆으로 기울기, 앞으로 기울기]
const hopOf = (b) => Math.abs(Math.sin(b * Math.PI));
const FEAST_STEPS = {
  // 손을 잡고 돌며 원이 좁아졌다 넓어진다.
  ring: (t, b, i, n, s) => [(s / n) * Math.PI * 2 + t * 0.2, FEAST.ring - 0.28 + 0.42 * Math.sin(t * 0.85), hopOf(b / 2) * 0.07, 0.3, 0.06 * Math.sin(b * Math.PI * 0.5), 0],
  // 앞을 보고 줄지어 돈다.
  march: (t, b, i, n, s) => [(s / n) * Math.PI * 2 + t * 0.27, FEAST.ring + 0.1 * Math.sin(t + i), hopOf(b / 2 + (i % 2) * 0.5) * 0.1, Math.PI / 2, 0.09 * Math.sin(b * Math.PI * 0.5 + i), 0.05],
  // 제자리에서 껑충껑충 뛴다.
  jump: (t, b, i, n, s) => [(s / n) * Math.PI * 2 + 0.12 * Math.sin(t * 0.5), FEAST.ring + 0.18 * Math.sin(t * 0.9 + i * 2), hopOf(b / 2 + (i % 3) * 0.33) * 0.27, 0.7 * Math.sin(t * 0.8 + i * 1.7), 0.07 * Math.sin(b * Math.PI * 0.5 + i), 0],
  // 네 박마다 한 바퀴 돈다.
  spin: (t, b, i, n, s) => [(s / n) * Math.PI * 2 + t * 0.17, FEAST.ring + 0.24 * Math.sin(b * Math.PI * 0.25 + (i % 2) * Math.PI), hopOf(b / 2) * 0.08, Math.PI * 2 * ease(0, 0.55, (b / 4 + (i % 2) * 0.5) % 1) + 0.5, 0.08 * Math.sin(b * Math.PI * 0.5), 0],
  // 쉬지 않고 팽이처럼 돈다.
  whirl: (t, b, i, n, s) => [(s / n) * Math.PI * 2 + t * 0.12, FEAST.ring, 0.02, t * (i % 2 ? 4.4 : 3.8) + i, 0.05, 0.04],
  // 하늘을 보며 줄을 당긴다.
  sway: (t, b, i, n, s) => [(s / n) * Math.PI * 2 + 0.16 * Math.sin(t * 0.4 + i), FEAST.ring + 0.2 * Math.sin(t * 0.6 + i * 2), 0, Math.PI + 0.5 * Math.sin(t * 0.5 + i * 1.3), 0.1 * Math.sin(t * 1.4 + i), -0.16],
  // 둘씩 짝지어 마주 보고 다가섰다 물러난다.
  square: (t, b, i, n, s) => [((s + (i % 2 ? -1 : 1) * 0.24 * (0.5 + 0.5 * Math.sin(b * Math.PI * 0.25))) / n) * Math.PI * 2 + t * 0.13, FEAST.ring, hopOf(b / 2) * 0.1, (i % 2 ? -1 : 1) * 1.35, 0.08 * Math.sin(b * Math.PI * 0.5), 0],
  // 용의 마디를 하나씩 들고 한 줄로 돈다.
  dragon: (t, b, i, n, s) => [t * 0.36 - s * 0.5, FEAST.ring + 0.22 * Math.sin(t * 1.2 - i * 0.7), hopOf(b / 2 + i * 0.25) * 0.05, Math.PI / 2, 0.07 * Math.sin(t * 2 - i), 0],
};
// 따로 움직이는 사람들. at: [x, 높이, z, 바라보는 쪽]을 고친다.
const CREW_WAYS = {
  row: ([x, y, z, yaw], t, i) => [x, y, z, yaw, 0, 0.16 * Math.sin(t * 2.6), i],
  stir: ([x, y, z, yaw], t, i) => [x, y, z, yaw + 0.35 * Math.sin(t * 1.4 + i * 3), 0, 0.08 + 0.05 * Math.sin(t * 1.4)],
  stomp: ([x, y, z, yaw], t, i) => [x + 0.12 * Math.sin(t * 0.8 + i * 3), y + Math.abs(Math.sin(t * 3.4 + i)) * 0.16, z + 0.12 * Math.cos(t * 0.7 + i), yaw + Math.sin(t * 0.9 + i), 0.1 * Math.sin(t * 3.4 + i), 0],
  // 한 사람씩 달려와 불을 뛰어넘는다.
  leap(at, t) {
    const k = (t / 3.2) % 1;
    const turn = Math.floor(t / 3.2) * 1.1;
    const s = mix(-2.6, 2.6, k);
    const high = Math.max(1 - (s / 1.35) ** 2, 0) * 1.95;
    return [Math.sin(turn) * s, high, Math.cos(turn) * s, turn, 0, high ? -0.2 : 0.12];
  },
};

/* ---------- 마당 ---------- */

const FEAST_POSTS = [30, 85, 150, 210, 275, 330]; // 기둥이 선 쪽(도, 남쪽이 0). 남쪽은 들어오는 길로 비워둔다.
// 줄을 맨 기둥, 상 두 개, 북, 그 축제만의 것. high(x, z): 한가운데보다 땅이 얼마나 높은지(키)
function feastYard({ hang, cloth, food, drum, show }, high) {
  const kit = landmarkKit(THREE);
  const spot = (degree, r) => [Math.sin((degree * Math.PI) / 180) * r, Math.cos((degree * Math.PI) / 180) * r];
  const tops = FEAST_POSTS.map((degree) => {
    const [x, z] = spot(degree, FEAST.yard);
    const y = high(x, z);
    kit.tube(0.05, 0.07, 2.6, x, y - 0.25, z, TIMBER, 7);
    kit.ball(0.09, x, y + 2.38, z, GILDED, 7);
    return [x, y + 2.24, z];
  });
  tops.slice(1).forEach((b, i) => {
    const a = tops[i];
    const line = (k) => [mix(a[0], b[0], k), mix(a[1], b[1], k) - 0.44 * Math.sin(k * Math.PI), mix(a[2], b[2], k)];
    const [long, turn] = [Math.hypot(b[0] - a[0], b[2] - a[2]), Math.atan2(a[2] - b[2], b[0] - a[0])];
    for (let k = 0; k < 8; k += 1) kit.beam(line(k / 8), line((k + 1) / 8), 0.022, '#e6d3a4');
    const many = Math.round(long / 0.58);
    for (let k = 0; k < many; k += 1) kit.within(line((k + 0.5) / many), turn, 1, () => HANGS[hang](kit, 0, 0, 0, k + i));
  });
  [-1, 1].forEach((side) => {
    const [x, z] = [side * 3.65, 2.37];
    kit.within([x, high(x, z) - 0.05, z], Math.atan2(-x, -z), 1, () => {
      kit.box(1.3, 0.49, 0.54, 0, 0, 0, cloth);
      kit.box(1.36, 0.04, 0.6, 0, 0.49, 0, toneOf(cloth, 0.12));
      [-0.42, 0, 0.42].forEach((at, i) => dishOn(kit, at, 0.53, 0, food[side > 0 ? i : (i + 1) % 3]));
    });
  });
  kit.within([4.22, high(4.22, 1.37), 1.37], Math.atan2(-4.22, -1.37), 1, () => {
    [[-0.2, -0.2], [0.2, -0.2], [0, 0.24]].forEach(([x, z]) => kit.beam([x * 1.2, -0.05, z * 1.2], [x * 0.7, 0.3, z * 0.7], 0.05, TIMBER));
    kit.tube(0.27, 0.24, 0.34, 0, 0.2, 0, drum[0], 14);
    kit.tube(0.25, 0.25, 0.03, 0, 0.54, 0, drum[1], 14);
    roundBy(10, (a) => kit.ball(0.022, Math.sin(a) * 0.27, 0.51, Math.cos(a) * 0.27, GILDED, 5));
  });
  FEAST_EXTRAS.forEach(([name, make]) => { if (show.includes(name)) make(kit, high); });
  return kit.parts;
}
// 그 축제의 마당에만 있는 것
const FEAST_EXTRAS = [
  // 줄타기 줄을 맨 작수목
  ['rope', (kit, high) => {
    const top = high(0, -4.7) + 2.9;
    [-3, 3].forEach((x) => {
      [-0.42, 0.42].forEach((side) => kit.beam([x + side * 0.4, high(x, -4.7) - 0.1, -4.7 + side], [x, top + 0.18, -4.7 - side * 0.12], 0.08, TIMBER));
      kit.beam([x, top, -4.7], [x * 1.42, high(x * 1.42, -4.7), -4.7], 0.025, '#e6d3a4');
    });
    kit.beam([-3, top, -4.7], [3, top, -4.7], 0.04, '#f0e2b8');
    for (let i = 0; i < 9; i += 1) kit.box(0.05, 0.3, 0.02, -2.4 + i * 0.6, top - 0.32, -4.7, FEAST_INKS[i % 5]);
  }],
  // 쌀가루로 그린 콜람
  ['mat', (kit) => {
    roundBy(16, (a, i) => {
      kit.add(new THREE.BoxGeometry(0.34, 0.012, 0.34).rotateY(Math.PI / 4).scale(0.6, 1, 1.15), i % 2 ? '#f7f3ea' : '#e87fa8', Math.sin(a) * 1.95, 0.015, Math.cos(a) * 1.95, a);
      kit.tube(0.05, 0.05, 0.014, Math.sin(a + 0.2) * 2.3, 0.012, Math.cos(a + 0.2) * 2.3, i % 2 ? '#f0b93a' : '#f7f3ea', 8);
    });
  }],
  // 뿔을 칠하고 꽃목걸이를 건 소
  ['cow', (kit, high) => kit.within([-4.3, high(-4.3, 1.5), 1.5], 1.1, 0.95, () => {
    kit.add(new THREE.SphereGeometry(0.42, 12, 8).scale(0.72, 0.78, 1.28), '#f3ece0', 0, 0.78, 0);
    kit.ball(0.17, 0, 1.12, 0.26, '#e6dccb', 8);
    [[-0.17, -0.34], [0.17, -0.34], [-0.17, 0.32], [0.17, 0.32]].forEach(([x, z]) => kit.tube(0.075, 0.06, 0.56, x, 0, z, '#e6dccb', 7));
    kit.beam([0, 0.92, 0.42], [0, 1.16, 0.68], 0.23, '#f3ece0');
    kit.box(0.23, 0.24, 0.4, 0, 1.06, 0.78, '#f3ece0');
    kit.box(0.17, 0.11, 0.09, 0, 1.08, 0.97, '#c9a89a');
    [-1, 1].forEach((side) => {
      kit.beam([side * 0.09, 1.28, 0.66], [side * 0.22, 1.62, 0.6], 0.06, side > 0 ? '#3f8fc4' : '#d8433c');
      kit.ball(0.045, side * 0.225, 1.64, 0.6, GILDED, 6);
      kit.box(0.17, 0.07, 0.04, side * 0.2, 1.18, 0.66, '#e6dccb');
      kit.ball(0.024, side * 0.118, 1.22, 0.86, '#2b211c', 5);
    });
    roundBy(12, (a, i) => kit.ball(0.06, Math.sin(a) * 0.25, 0.94 + Math.cos(a) * 0.25, 0.54 - Math.cos(a) * 0.1, i % 2 ? '#f0a22e' : '#e8742a', 6));
    kit.box(0.5, 0.03, 0.5, 0, 1.09, -0.1, '#a82a5a');
    kit.beam([0, 0.92, -0.52], [0, 0.4, -0.6], 0.04, '#e6dccb');
  })],
  // 포도주 통
  ['barrels', (kit, high) => {
    [[-4.45, 0, 1.2], [-4.1, 0, 1.9], [-4.3, 0.44, 1.55]].forEach(([x, y, z]) => kit.within([x, high(-4.3, 1.5) + y + 0.23, z], 1.15, 1, () => {
      kit.add(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 12, 1).rotateZ(Math.PI / 2), '#a9713f', 0, 0, 0);
      kit.add(new THREE.CylinderGeometry(0.235, 0.235, 0.32, 12, 1).rotateZ(Math.PI / 2), '#96622f', 0, 0, 0);
      [-0.2, 0.2].forEach((side) => kit.add(new THREE.CylinderGeometry(0.225, 0.225, 0.05, 12, 1).rotateZ(Math.PI / 2), '#4a4640', side, 0, 0));
    }));
  }],
];

/* ---------- 하늘에 뜨는 것과 용 ---------- */

// 모두 한 번 만들어 여러 번 그린다. 앞이 +Z
const FEAST_BITS = {
  flame: (kit) => kit.spun([[0.07, 0], [0.19, 0.16], [0.2, 0.34], [0.12, 0.6], [0.05, 0.84], [0.001, 1]], 0, 0, 0, (x, y) => (y > 0.1 && y < 0.5 ? LAMP : y > 0.82 ? '#ff8f36' : '#ffb452'), 6, 8),
  ember: (kit) => kit.ball(0.07, 0, 0, 0, LAMP, 6),
  // 하늘로 날리는 종이 등
  rise(kit) {
    kit.tube(0.15, 0.11, 0.3, 0, 0, 0, LAMP, 8);
    kit.tube(0.05, 0.15, 0.08, 0, 0.3, 0, '#f2a65a', 8);
    kit.tube(0.12, 0.12, 0.03, 0, -0.02, 0, '#d8742a', 8);
  },
  kite(kit) {
    kit.add(new THREE.BoxGeometry(0.62, 0.62, 0.02).rotateZ(Math.PI / 4), (x, y) => (x * y > 0 ? '#ffffff' : '#d9d9d9'));
    kit.beam([0, -0.43, 0], [0, 0.43, 0], 0.02, '#8a6a4a');
    for (let i = 0; i < 4; i += 1) kit.box(0.13 - i * 0.02, 0.07, 0.015, i % 2 ? 0.05 : -0.05, -0.6 - i * 0.16, 0, i % 2 ? '#ffffff' : '#c9c9c9');
  },
  line: (kit) => kit.box(1, 1, 1, 0, 0, 0, '#f3ecd8'),
  // 박쥐 날개 한쪽. 두 면을 모두 그린다.
  bat(kit) {
    const wing = [[0, 0, 0.16], [0.52, 0.05, 0.08], [0.4, 0, -0.14], [0.26, 0, -0.06], [0.14, 0, -0.17], [0, 0, -0.1]];
    for (let i = 1; i < 5; i += 1) kit.triangles([...wing[0], ...wing[i], ...wing[i + 1], ...wing[0], ...wing[i + 1], ...wing[i]], '#2f2838');
    kit.ball(0.07, 0, 0, 0.08, '#3a3148', 6);
  },
  // 용의 머리
  dragonHead(kit) {
    kit.box(0.46, 0.32, 0.5, 0, 0.02, 0.12, '#d0312d');
    kit.box(0.38, 0.17, 0.42, 0, 0.06, 0.5, '#e8483a');
    kit.box(0.34, 0.09, 0.4, 0, -0.12, 0.44, GILDED);
    kit.box(0.3, 0.05, 0.36, 0, -0.03, 0.48, '#8a1f1c');
    [-1, 1].forEach((side) => {
      kit.ball(0.09, side * 0.17, 0.34, 0.3, '#fbf8f0', 8);
      kit.ball(0.045, side * 0.185, 0.36, 0.375, '#1f1a18', 6);
      kit.beam([side * 0.14, 0.34, 0.06], [side * 0.3, 0.74, -0.22], 0.07, GILDED);
      kit.beam([side * 0.2, 0.52, -0.08], [side * 0.42, 0.62, -0.1], 0.045, GILDED);
      kit.beam([side * 0.17, 0.12, 0.7], [side * 0.5, 0.3, 0.86], 0.03, '#f7f1e3');
      kit.ball(0.055, side * 0.09, 0.2, 0.72, GILDED, 6);
      [0, 1].forEach((k) => kit.beam([side * 0.23, 0.1 - k * 0.14, -0.06], [side * 0.42, 0.18 - k * 0.2, -0.36], 0.08, k ? '#2f8f6a' : GILDED));
    });
    [0, 1, 2, 3].forEach((k) => kit.box(0.045, 0.08, 0.04, -0.12 + k * 0.08, -0.01, 0.68, '#fbf8f0'));
    kit.beam([0, -0.14, 0.56], [0, -0.42, 0.5], 0.09, '#f7f1e3');
    kit.add(new THREE.ConeGeometry(0.11, 0.34, 4).scale(0.4, 1, 1), GILDED, 0, 0.42, -0.04);
  },
  // 용의 마디
  dragonBody(kit) {
    kit.add(new THREE.CylinderGeometry(0.24, 0.24, 0.8, 12, 4).rotateX(Math.PI / 2), (x, y, z) => (y < -0.1 ? '#f3d98a' : (Math.floor((z + 1) * 7) + Math.floor((Math.atan2(x, y) + 4) * 2.2)) % 2 ? '#d0312d' : '#e8b83e'));
    [-0.24, 0, 0.24].forEach((z) => kit.add(new THREE.ConeGeometry(0.09, 0.22, 4).scale(0.4, 1, 1), '#2f8f6a', 0, 0.31, z));
  },
  dragonTail(kit) {
    kit.add(new THREE.CylinderGeometry(0.06, 0.23, 0.9, 10, 3).rotateX(-Math.PI / 2), (x, y, z) => (Math.floor((z + 1) * 7) % 2 ? '#d0312d' : '#e8b83e'));
    [-0.35, 0, 0.35].forEach((side) => kit.beam([0, 0, -0.4], [side * 0.7, 0.24, -0.92], 0.07, side ? GILDED : '#2f8f6a'));
  },
  // 용이 쫓는 구슬
  pearl(kit) {
    kit.ball(0.17, 0, 0, 0, LAMP, 10);
    roundBy(6, (a) => kit.add(new THREE.ConeGeometry(0.06, 0.2, 4).translate(0, 0.22, 0).rotateZ(a), '#d0312d', 0, 0, 0));
  },
};

/* ---------- 불꽃놀이 ---------- */

const FLAMES = 26; // 모닥불 하나를 이루는 불꽃의 수
const SHELLS = 7; // 한꺼번에 떠 있는 불꽃의 수
const SHELL_INKS = ['#ff6a5a', '#ffd35a', '#7fd6ff', '#9dff8a', '#ff9ad6', '#c9a6ff', '#fff3d0'];
function buildRockets(scene, onBoom) {
  const EACH = 110;
  const [RISE, STAY] = [0.9, 2.1]; // 올라가는 시간, 피어 있는 시간(초)
  const geometry = new THREE.BufferGeometry();
  const spark = new Float32Array(SHELLS * EACH * 4);
  const shell = new Float32Array(SHELLS * EACH);
  for (let i = 0; i < SHELLS * EACH; i += 1) {
    const [n, k] = [Math.floor(i / EACH), (i % EACH) / EACH];
    const y = 1 - 2 * k;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    const fast = n % 3 === 1 ? 1 : 0.78 + 0.3 * scatter(i + 0.2); // 어떤 불꽃은 껍질처럼, 어떤 것은 속까지 찬다.
    spark.set([Math.cos(a) * r * fast, y * fast, Math.sin(a) * r * fast, scatter(i + 0.9)], i * 4);
    shell[i] = n;
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SHELLS * EACH * 3), 3));
  geometry.setAttribute('spark', new THREE.BufferAttribute(spark, 4));
  geometry.setAttribute('shell', new THREE.BufferAttribute(shell, 1));
  const own = {
    uAt: { value: Array.from({ length: SHELLS }, () => new THREE.Vector3()) }, uInk: { value: Array.from({ length: SHELLS }, () => new THREE.Color()) },
    uAge: { value: new Array(SHELLS).fill(9) }, uBig: { value: new Array(SHELLS).fill(0) }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uPx: { value: 1000 },
  };
  const mesh = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms: own, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec4 spark;
      attribute float shell;
      uniform vec3 uAt[${SHELLS}];
      uniform vec3 uInk[${SHELLS}];
      uniform float uAge[${SHELLS}];
      uniform float uBig[${SHELLS}];
      uniform vec3 uUp;
      uniform float uPx;
      varying vec4 vInk;
      void main() {
        int i = int(shell + 0.5);
        float age = uAge[i];
        vec3 at = uAt[i];
        float size = 0.0;
        float clear = 0.0;
        if (age < 0.0) {
          float k = -age / ${RISE.toFixed(2)};
          at -= uUp * (k * k * ${bodies(4.2)} + spark.w * ${bodies(0.9)});
          clear = step(spark.w, 0.22) * (1.0 - spark.w * 4.2) * step(k, 1.0);
          size = ${bodies(0.1)};
        } else if (age < ${STAY.toFixed(2)}) {
          float fall = age / ${STAY.toFixed(2)};
          at += spark.xyz * uBig[i] * (1.0 - exp(-age * 3.2)) - uUp * age * age * ${bodies(0.24)};
          float blink = 0.65 + 0.35 * sin(age * 26.0 + spark.w * 40.0);
          clear = (1.0 - fall * fall) * mix(1.0, blink, smoothstep(0.35, 0.7, fall));
          size = ${bodies(0.15)} * (1.0 - 0.55 * fall);
        }
        vInk = vec4(mix(uInk[i], vec3(1.0), clamp(0.55 - age * 1.4, 0.0, 0.55)), clear);
        vec4 seen = modelViewMatrix * vec4(at, 1.0);
        gl_Position = projectionMatrix * seen;
        gl_PointSize = clear > 0.0 ? max(uPx * size / -seen.z, 1.5) : 0.0;
      }`,
    fragmentShader: `
      varying vec4 vInk;
      void main() {
        float far = length(gl_PointCoord - 0.5) * 2.0;
        float glow = clamp(1.0 - far, 0.0, 1.0);
        gl_FragColor = vec4(vInk.rgb, vInk.a * glow * glow * 1.6);
      }`,
  }));
  Object.assign(mesh, { frustumCulled: false, visible: false, renderOrder: 4 });
  scene.add(mesh);
  let next = 0;
  return {
    // 한가운데의 자리(센 것은 지구 한가운데에서). at: 거기서 떨어진 자리, big: 펼쳐지는 크기(키), late: 몇 초 뒤에
    launch(at, big, late = 0) {
      own.uAt.value[next].copy(at);
      own.uInk.value[next].set(SHELL_INKS[Math.floor(Math.random() * SHELL_INKS.length)]).convertLinearToSRGB();
      own.uBig.value[next] = big * BODY;
      own.uAge.value[next] = -RISE - late;
      next = (next + 1) % SHELLS;
    },
    update(center, up, pixels, seconds) {
      const ages = own.uAge.value;
      mesh.visible = ages.some((age) => age < STAY);
      if (!mesh.visible) return;
      mesh.position.copy(center);
      own.uUp.value.copy(up);
      own.uPx.value = pixels;
      ages.forEach((age, i) => {
        ages[i] = age + seconds;
        if (age < 0 && ages[i] >= 0) onBoom();
      });
    },
    clear: () => own.uAge.value.fill(9),
  };
}

/* ---------- 축제 열기 ---------- */

// 축제가 열린 마을의 이름표에 다는 등
const FEAST_ICON = '<path d="M14 1v5" stroke="#e6d3a4" stroke-width="1.600"/><path d="M10 5h8v2.500h-8zM10 21h8v2.500h-8z" fill="#e8b83e"/><ellipse cx="14" cy="14.200" rx="8.500" ry="7" fill="#e2453b"/><path d="M14 7.200c-3.200 2-3.200 12 0 14 3.200-2 3.200-12 0-14z" fill="#ffd98a"/><path d="M14 23.500v4" stroke="#e8b83e" stroke-width="2"/>';
// 그 축제가 몇 번째 해의 것인지와, 이번 것이 시작하고 몇 달 지났는지
const feastTurn = ({ from }, months) => {
  const since = LIFE.startMonth + months + 1 - from;
  return { year: Math.floor(since / 12), past: since - Math.floor(since / 12) * 12 };
};
// 그 마을에서 지금 열린 축제. 없으면 undefined
const feastOpen = (seat, months) => Object.values(FEASTS).find((feast) => feast.seat === seat && feastTurn(feast, months).past < feast.long);
const feastsOf = (seat) => Object.values(FEASTS).filter((feast) => feast.seat === seat);

// fits(자리, 길까지 볼지): 마당을 차릴 만큼 빈 땅인지, yards(): 내가 지은 놀이마당들, quiet(마을 이름): 저절로 열리지 않는 마을인지(태어난 마을과 내가 맡은 마을. 거기서는 놀이마당을 지어야 열린다), hush: 움직임을 줄일지, onSound(이름, 자리): 폭죽과 불꽃 소리
function buildFeasts({ scene, mergeGeometries, paint, homes, villages, heightAt, fits, yards, quiet, hush, onSound }) {
  const flurry = buildFlurry(scene, 340);
  const glow = lightSprite(THREE, '#ff9c4a', 1);
  glow.visible = false;
  scene.add(glow);
  const white = new THREE.Color('#ffffff');
  const kept = new Map(); // 한 번 만든 모형. 다음 해에도 쓴다.
  let stage = null; // 지금 차린 마당
  let beat = 1;
  let [months, next, pop] = [0, 0, 0];
  const [spot, right, fore, size, basis, turned] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Matrix4(), new THREE.Matrix4()];
  const euler = new THREE.Euler();
  const center = new THREE.Vector3();
  const rockets = buildRockets(scene, () => onSound('burst', stage?.up));
  // 마당 뒤쪽 하늘로 하나 쏘아 올린다. late: 몇 초 뒤에
  function shoot(late = 0) {
    const roll = (low, high) => mix(low, high, Math.random()) * BODY;
    right.crossVectors(stage.up, stage.way).normalize();
    spot.copy(stage.up).multiplyScalar(roll(3.9, 5.6)).addScaledVector(right, roll(-4.4, 4.4)).addScaledVector(stage.way, -roll(1.5, 6.5));
    rockets.launch(spot, mix(1.1, 1.8, Math.random()), late);
    onSound('fuse', stage.up, late);
  }

  const instanced = (geometry, many) => {
    const mesh = new THREE.InstancedMesh(geometry, paint, many);
    Object.assign(mesh, { castShadow: true, receiveShadow: true, frustumCulled: false, count: many });
    mesh.setColorAt(0, white); // 건물과 같은 셰이더를 쓰게 한다.
    scene.add(mesh);
    return mesh;
  };
  const copiesBy = (key, many, make) => {
    if (!kept.has(key)) kept.set(key, mergeGeometries(make()));
    return instanced(kept.get(key), many);
  };
  const bitsBy = (name, many) => copiesBy(name, many, () => {
    const kit = landmarkKit(THREE);
    FEAST_BITS[name](kit);
    return kit.parts;
  });
  // 마당에서 (x, z)인 자리에 세운다. y: 땅에서 높이(키), yaw: 바라보는 쪽(남쪽이 0, 동쪽으로), lean과 tip: 옆과 앞으로 기울기
  function put(mesh, i, x, y, z, yaw = 0, lean = 0, tip = 0, wide = 1, high = wide) {
    spotBy(spot, stage, [x, z]);
    fore.copy(stage.way).addScaledVector(spot, -stage.way.dot(spot)).normalize();
    right.crossVectors(spot, fore);
    const ground = heightAt(spot) || stage.level;
    basis.makeBasis(right, spot, fore);
    turned.makeRotationFromEuler(euler.set(tip, yaw, lean, 'YXZ'));
    basis.multiply(turned).scale(size.set(wide * BODY, high * BODY, wide * BODY)).setPosition(spot.multiplyScalar(ground + y * BODY));
    mesh.setMatrixAt(i, basis);
  }
  const flush = (mesh) => { mesh.instanceMatrix.needsUpdate = true; };

  const folksIn = ({ step }) => (step === 'dragon' ? 8 : FEAST.many);
  // i번째 사람이 지금 어디서 무엇을 하는지. 마지막(folksIn)은 나를 위해 비워둔 자리다.
  const stepNow = (i) => FEAST_STEPS[stage.feast.step](stage.clock, stage.clock * 1.9, i, folksIn(stage.feast) + 1, stage.seats[i].now);

  // 마을의 남쪽 빈 땅부터 살피고, 빈 땅이 없으면 모닥불 둘레에서 춤만 춘다.
  function groundBy(seat) {
    const core = villages.list.find(({ id }) => id === seat).up;
    const east = new THREE.Vector3(0, 1, 0).cross(core).normalize();
    const north = core.clone().cross(east);
    const south = (up) => north.clone().negate().addScaledVector(up, north.dot(up)).normalize();
    const tries = [[0, 5], ...[7.5, 10, 13, 16].flatMap((far) => [0, 25, -25, 55, -55, 90, -90, 180, 135, -135].map((degree) => [degree, far]))];
    for (const strict of [true, false]) {
      for (const [degree, far] of tries) {
        const a = (degree * Math.PI) / 180;
        const up = core.clone().addScaledVector(east, (Math.sin(a) * far * BODY) / RADIUS).addScaledVector(north, (-Math.cos(a) * far * BODY) / RADIUS).normalize();
        if (fits(up, strict)) return { up, way: south(up), bare: false };
      }
    }
    return { up: core.clone(), way: south(core), bare: true };
  }

  function raise(feast, place) {
    const ground = place.item ? { up: place.item.up.clone(), way: place.item.way.clone(), bare: true } : groundBy(feast.seat);
    const { id, home, wear, arms, held, show, crew, prop } = feast;
    stage = { ...ground, key: place.key, host: place.item || null, feast, level: heightAt(ground.up), show: 0, leaving: false, clock: scatter(months) * 20, fire: 0, item: null, meshes: {}, own: [], seats: Array.from({ length: folksIn(feast) + 1 }, (_, i) => ({ now: i, goal: i })) };
    const { meshes } = stage;
    const dressed = (name, many, look) => { meshes[name] = copiesBy(`${id} ${name}`, many, () => folkParts(home, look)); };
    const [first, second] = [Math.ceil(folksIn(feast) / 2), Math.floor(folksIn(feast) / 2)];
    dressed('one', first + (show.includes('wheels') ? 2 : 0), { wear: wear[0], arms, held: FEAST_HELD[held] });
    dressed('two', second, { wear: wear[1], arms, held: FEAST_HELD[held] });
    if (!stage.bare) {
      stage.item = homes.add({ kind: `feast ${id}`, up: ground.up.clone(), way: ground.way.clone(), home: '', built: 0.01 });
      const high = (x, z) => ((heightAt(spotBy(spot, stage, [x, z])) || stage.level) - stage.level) / BODY;
      meshes.yard = instanced(mergeGeometries(feastYard(feast, high)), 1);
      stage.own.push(meshes.yard.geometry); // 땅의 높이에 맞춘 것이라 다시 쓰지 않는다.
      dressed('drummer', 1, { wear: wear[1], arms: 'front', held: FEAST_HELD.drumsticks });
      if (crew) dressed('crew', crew.spots.length, { wear: wear[0], arms: crew.arms, held: FEAST_HELD[crew.held] });
      if (show.includes('rope')) dressed('walker', 1, { wear: wear[0], arms: 'front', held: FEAST_HELD.balance });
      if (feast.fire) meshes.flame = bitsBy('flame', FLAMES);
    }
    if (show.includes('wheels')) meshes.ember = bitsBy('ember', 32);
    if (show.includes('rise')) meshes.rise = bitsBy('rise', 18);
    if (show.includes('bats')) meshes.bat = bitsBy('bat', 18);
    if (show.includes('kites')) {
      meshes.kite = bitsBy('kite', 8);
      meshes.line = bitsBy('line', 8);
      meshes.line.castShadow = false;
      for (let i = 0; i < 8; i += 1) meshes.kite.setColorAt(i, new THREE.Color(FEAST_INKS[i % 5]).multiplyScalar(1.35));
    }
    if (show.includes('dragon')) {
      meshes.dragonHead = bitsBy('dragonHead', 1);
      meshes.dragonBody = bitsBy('dragonBody', 14);
      meshes.dragonTail = bitsBy('dragonTail', 1);
      meshes.pearl = bitsBy('pearl', 1);
    }
  }
  function fold() {
    if (!stage) return;
    if (stage.item) homes.remove(stage.item);
    Object.values(stage.meshes).forEach((mesh) => {
      scene.remove(mesh);
      mesh.dispose();
    });
    stage.own.forEach((geometry) => geometry.dispose());
    rockets.clear();
    glow.visible = false;
    stage = null;
  }

  // 1초에 네 번: 가까이에서 열린 축제를 찾는다. 놀이마당에서는 그 나라에서 가장 가까운 마을의 축제가 열린다. 태어난 마을과 맡은 마을에서는 놀이마당이 있어야 열리고, 허물면 다시는 열리지 않는다.
  function think(up) {
    const far = (at) => (at.distanceTo(up) * RADIUS) / BODY;
    const places = villages.list.filter(({ id }) => !quiet(id)).map(({ id, up: at }) => ({ key: id, seat: id, up: at }));
    yards().forEach((item) => {
      const seat = villages.list.filter(({ home }) => home === item.home).sort((a, b) => a.up.distanceTo(item.up) - b.up.distanceTo(item.up))[0];
      if (seat) places.push({ key: `yard ${item.no}`, seat: seat.id, up: item.up, item });
    });
    const open = places.map((place) => ({ ...place, feast: feastOpen(place.seat, months), far: far(place.up) })).filter(({ feast }) => feast);
    const near = open.filter((place) => place.far < FEAST.near).sort((a, b) => a.far - b.far)[0];
    if (stage) {
      const same = open.find(({ key, feast }) => key === stage.key && feast === stage.feast);
      // 축제가 끝났거나, 멀리 떠나왔거나, 훨씬 가까운 데서도 열렸으면 치운다.
      stage.leaving = !same || same.far > FEAST.near + 25 || Boolean(near && near.key !== same.key && near.far + 10 < same.far);
      return;
    }
    if (near) raise(near.feast, near);
  }

  /* 볼거리 */
  const SHOWS = {
    // 원 밖에서 두 사람이 돌리는 쥐불
    wheels({ one, ember }, t, shown) {
      const first = one.count - 2;
      [-1, 1].forEach((side, w) => {
        const [x, z] = [side * 3.1, -2.75];
        put(one, first + w, x, 0, z, 0, 0.06 * Math.sin(t * 7 + w), 0, shown);
        for (let i = 0; i < 16; i += 1) {
          const a = -side * (t * 7.2 - i * 0.17);
          const big = shown * stage.fire * (1 - i / 17);
          put(ember, w * 16 + i, x + side * 0.42 + Math.sin(a) * 0.62, 1.05 + Math.cos(a) * 0.62, z + 0.12, 0, 0, 0, Math.max(big, 0.001) * 1.25);
        }
      });
      flush(ember);
    },
    // 하늘로 오르는 등
    rise({ rise }, t, shown) {
      for (let i = 0; i < 18; i += 1) {
        const k = (t * 0.032 + i / 18) % 1;
        const [a, r] = [i * 2.4 + t * 0.03, 1.2 + (i % 5) * 0.7 + k * 3];
        const big = ease(0, 0.06, k) * (1 - ease(0.86, 1, k)) * shown * (1.1 + 0.4 * scatter(i));
        put(rise, i, Math.sin(a) * r + 0.3 * Math.sin(t * 0.4 + i), 1.2 + k * 11, Math.cos(a) * r, t * 0.2 + i, 0.08 * Math.sin(t + i), 0, Math.max(big, 0.001));
      }
      flush(rise);
    },
    // 춤추는 사람마다 하나씩 날리는 연
    kites({ kite, line }, t, shown) {
      for (let i = 0; i < 8; i += 1) {
        const [angle, r] = stepNow(i);
        const [x, z] = [Math.sin(angle) * r, Math.cos(angle) * r];
        const [kx, kz] = [x * 1.25 + 1.5 * Math.sin(t * 0.33 + i * 1.7), z * 0.8 - 2.2 + 1.1 * Math.cos(t * 0.27 + i * 2.3)];
        const ky = (3.5 + (i % 4) * 0.55 + 0.45 * Math.sin(t * 0.8 + i * 1.3)) * mix(0.3, 1, shown);
        put(kite, i, kx, ky, kz, 0.35 * Math.sin(t * 0.7 + i), 0.45 * Math.sin(t * 1.1 + i * 2), -0.35, shown * 1.15);
        // 손에서 연까지 이은 실
        const [dx, dy, dz] = [kx - x, ky - 1, kz - z];
        const long = Math.hypot(dx, dy, dz);
        spotBy(spot, stage, [x, z]);
        const from = spot.clone().multiplyScalar((heightAt(spot) || stage.level) + BODY);
        spotBy(spot, stage, [kx, kz]);
        const to = spot.multiplyScalar((heightAt(spot) || stage.level) + ky * BODY);
        fore.subVectors(to, from);
        const real = fore.length();
        turned.makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(size.set(0, 1, 0), fore.divideScalar(real)));
        line.setMatrixAt(i, turned.scale(size.set(0.014 * BODY, long ? real : 0.0001, 0.014 * BODY)).setPosition(from));
      }
      flush(kite);
      flush(line);
    },
    // 둘레를 맴도는 박쥐
    bats({ bat }, t, shown) {
      for (let i = 0; i < 9; i += 1) {
        const a = t * (0.5 + (i % 3) * 0.12) + i * 2.1;
        const r = 2 + (i % 4) * 0.8 + 0.5 * Math.sin(t * 0.9 + i);
        const y = 2.6 + (i % 5) * 0.42 + 0.3 * Math.sin(t * 1.6 + i * 2);
        const flap = 0.75 * Math.sin(t * 13 + i * 1.7);
        const yaw = a + Math.PI / 2;
        put(bat, i * 2, Math.sin(a) * r, y, Math.cos(a) * r - 1, yaw, flap, 0, shown);
        put(bat, i * 2 + 1, Math.sin(a) * r, y, Math.cos(a) * r - 1, yaw + Math.PI, flap, 0, shown);
      }
      flush(bat);
    },
    // 춤꾼들이 든 용. 구슬을 쫓아 물결친다.
    dragon({ dragonHead, dragonBody, dragonTail, pearl }, t, shown) {
      const at = (j) => {
        const [angle, r] = FEAST_STEPS.dragon(t, 0, 1 + j * 0.42, 0, 1 + j * 0.42);
        return [Math.sin(angle) * r, 1.62 + 0.26 * Math.sin(t * 2.6 - j * 0.75), Math.cos(angle) * r];
      };
      const [angle, r] = FEAST_STEPS.dragon(t, 0, 0, 0, 0);
      put(pearl, 0, Math.sin(angle) * r, 1.72 + 0.16 * Math.sin(t * 4), Math.cos(angle) * r, t * 2, 0, 0, shown);
      for (let j = 0; j < 16; j += 1) {
        const [a, b] = [at(j - 0.4), at(j + 0.4)];
        const [x, y, z] = at(j);
        const yaw = Math.atan2(a[0] - b[0], a[2] - b[2]);
        const tip = -Math.atan2(a[1] - b[1], Math.hypot(a[0] - b[0], a[2] - b[2]));
        if (!j) put(dragonHead, 0, x, y + 0.1, z, yaw, 0.08 * Math.sin(t * 3), tip, shown * 1.35);
        else if (j === 15) put(dragonTail, 0, x, y, z, yaw, 0, tip, shown);
        else put(dragonBody, j - 1, x, y, z, yaw, 0.12 * Math.sin(t * 2 - j), tip, shown * (1.02 - j * 0.012));
      }
      [dragonHead, dragonBody, dragonTail, pearl].forEach(flush);
    },
    // 줄 위를 오가는 사람
    rope({ walker }, t, shown) {
      const k = Math.sin(t * 0.32);
      put(walker, 0, k * 2.6, 2.9 + (Math.abs(Math.cos(t * 0.32)) < 0.35 ? hopOf(t * 1.2) * 0.2 : 0), -4.7, Math.cos(t * 0.32) > 0 ? Math.PI / 2 : -Math.PI / 2, 0.12 * Math.sin(t * 2.1), 0, shown);
      flush(walker);
    },
  };

  return {
    // 지금 열려 있어서 함께할 수 있는 축제 { feast, up, … }. 없으면 null
    now: () => (stage && !stage.leaving && stage.show > 0.6 ? stage : null),
    // 날씨를 맑게 할 만큼 가까운 축제가 있는지
    fair: () => Boolean(stage && !stage.leaving),
    year: () => feastTurn(stage.feast, months).year,
    // 나와 가장 가까운 데에 자리를 낸다. 그 자리부터 비어 있던 자리까지의 사람들이 한 칸씩 비켜선다. 용춤은 언제나 꼬리다.
    welcome(up) {
      const { seats, feast } = stage;
      if (feast.step === 'dragon') return;
      const me = seats[seats.length - 1];
      const near = seats.reduce((best, seat, i) => {
        const [angle, r] = stepNow(i);
        const far = spotBy(spot, stage, [Math.sin(angle) * r, Math.cos(angle) * r]).distanceTo(up);
        return far < best.far ? { far, at: seat.goal } : best;
      }, { far: Infinity, at: me.goal }).at;
      seats.forEach((seat) => { if (seat !== me && seat.goal >= near && seat.goal < me.goal) seat.goal += 1; else if (seat !== me && seat.goal <= near && seat.goal > me.goal) seat.goal -= 1; });
      Object.assign(me, { goal: near, now: near });
    },
    // 내가 들어갈 빈자리. 자리와 바라보는 쪽을 적고, 뛰는 높이를 돌려준다.
    slot(up, way) {
      const [angle, r, hop, inward] = stepNow(folksIn(stage.feast));
      spotBy(up, stage, [Math.sin(angle) * r, Math.cos(angle) * r]);
      const yaw = angle + Math.PI + inward;
      right.crossVectors(up, stage.way).normalize();
      fore.copy(stage.way).addScaledVector(up, -stage.way.dot(up)).normalize();
      way.copy(fore).multiplyScalar(Math.cos(yaw)).addScaledVector(right, Math.sin(yaw));
      return hop;
    },
    // 다 추었을 때 한꺼번에 터지는 불꽃
    cheer() {
      for (let i = 0; i < 4; i += 1) shoot(i * 0.28);
    },
    clear() {
      fold();
      beat = 1;
    },
    // on: 놀고 있는지, up: 내 자리, light: 낮이면 1, away: 카메라 거리, dancing: 함께 추는 중인지, wind: 바람이 불어가는 쪽, pixels: 화면의 높이(점)를 시야로 나눈 값
    update({ on, up, months: passed, light, away, dancing, wind, pixels, clock, seconds }) {
      months = passed;
      if (!on) {
        fold();
        flurry.update({ much: 0 });
        return;
      }
      beat += seconds * 4;
      if (beat >= 1 && !dancing) {
        beat %= 1;
        think(up);
      }
      if (stage) stage.show = clamp01(stage.show + ((stage.leaving ? -1 : 1) * seconds) / 1.3);
      if (stage?.leaving && !stage.show) fold();
      if (!stage) {
        flurry.update({ much: 0 });
        rockets.update(spot, spot, pixels, seconds);
        return;
      }
      const { feast, meshes, item } = stage;
      const shown = Math.max(ease(0, 1, stage.show), 0.001);
      stage.clock += seconds * (hush ? 0.45 : 1);
      const t = stage.clock;
      stage.seats.forEach((seat) => { seat.now += (seat.goal - seat.now) * follow(3, seconds); });
      if (item && item.built !== Math.min(stage.show + 0.01, 1)) homes.build(item, Math.min(stage.show + 0.01, 1));
      const seen = away < 130 * BODY;
      Object.values(meshes).forEach((mesh) => { mesh.visible = seen; });
      const dark = light < 0.45;
      stage.fire += ((dark || dancing ? 1 : 0) - stage.fire) * follow(1.6, seconds);
      if (seen) {
        // 춤추는 사람들
        for (let i = 0; i < folksIn(feast); i += 1) {
          const [angle, r, hop, inward, lean, tip] = stepNow(i);
          put(i % 2 ? meshes.two : meshes.one, i >> 1, Math.sin(angle) * r, hop, Math.cos(angle) * r, angle + Math.PI + inward, lean, tip, shown);
        }
        feast.show.forEach((name) => { if (SHOWS[name] && (name !== 'rope' || meshes.walker)) SHOWS[name](meshes, t, shown); });
        flush(meshes.one);
        flush(meshes.two);
        if (meshes.yard) {
          put(meshes.yard, 0, 0, 0, 0, 0, 0, 0, 1, shown);
          flush(meshes.yard);
          put(meshes.drummer, 0, 4.74, hopOf(t * 0.95) * 0.05, 1.54, Math.atan2(-4.22, -1.37), 0.05 * Math.sin(t * 6), 0.1 + 0.09 * Math.sin(t * 12), shown);
          flush(meshes.drummer);
        }
        if (meshes.crew) {
          feast.crew.spots.forEach((at, i) => {
            const [x, y, z, yaw, lean, tip] = CREW_WAYS[feast.crew.way](at, t, i);
            put(meshes.crew, i, x, y, z, yaw, lean, tip, shown * 0.94);
          });
          flush(meshes.crew);
        }
        if (meshes.flame) {
          // 장작 겉을 따라 아래에서 위로 갈수록 좁게 타오른다.
          const [low, wide, big, high] = feast.fire;
          for (let i = 0; i < FLAMES; i += 1) {
            const k = i / (FLAMES - 1);
            const [a, r] = [i * 2.4, wide * (1 - k * 0.92)];
            const lick = 0.8 + 0.3 * Math.sin(t * (7 + (i % 4)) + i * 2) + 0.16 * Math.sin(t * 17 + i);
            const size1 = big * stage.fire * shown * (0.75 + 0.5 * scatter(i));
            put(meshes.flame, i, Math.sin(a) * r, low + k * high, Math.cos(a) * r, t + i, 0.14 * Math.sin(t * 5 + i), 0, Math.max(size1 * 0.9, 0.001), Math.max(size1 * lick, 0.001));
          }
          flush(meshes.flame);
        }
      }
      // 밤에 마당을 밝히는 불빛
      const [low, , big] = feast.fire || [0.9, 0, 0];
      glow.visible = seen && !stage.bare && light < 0.8;
      glow.position.copy(stage.up).multiplyScalar(stage.level + (low + 1) * BODY);
      glow.scale.setScalar((big ? 9 + 0.5 * Math.sin(t * 9) : 6) * BODY * shown * (big ? Math.max(stage.fire, 0.05) : 1));
      glow.material.opacity = (1 - light) * (big ? 0.62 : 0.3);

      // 흩날리는 것
      const air = FEAST_AIRS[feast.air];
      const much = air && seen && (!air.dark || light < 0.5) && (feast.air !== 'spark' || stage.fire > 0.1) ? air.much * shown * (hush ? 0.5 : 1) * (feast.air === 'spark' ? stage.fire : 1) : 0;
      flurry.update({ look: air, up: stage.up, ground: stage.level + (feast.air === 'spark' ? 1.2 * BODY : 0), wide: air?.wide, tall: air?.tall, much, light: air?.glow ? 1 : Math.max(light, 0.45), wind, clock, seconds: hush ? seconds * 0.4 : seconds });

      // 불꽃놀이와 폭죽
      next -= seconds;
      if (feast.show.includes('rockets') && (dark || (dancing && light < 0.7)) && !stage.leaving && next < 0) {
        next = mix(0.35, 1.5, Math.random());
        shoot();
      }
      pop -= seconds;
      if (feast.air === 'crackers' && !stage.leaving && pop < 0) {
        pop = mix(0.8, 3.2, Math.random());
        onSound('cracker', stage.up);
      }
      rockets.update(center.copy(stage.up).multiplyScalar(stage.level), stage.up, pixels, hush ? seconds * 0.6 : seconds);
    },
  };
}
