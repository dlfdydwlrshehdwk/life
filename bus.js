// 버스: 나라마다 다른 정류장과 버스의 모형, 어느 정류장끼리 이어졌는지, 정류장을 돌며 이웃을 태우는 모습
//
// 차도(roads.js의 street)로 이어진 정류장들이 한 노선이고, 그 가운데 한 곳에 버스를 들이면 다닌다. 몇 대인지는 정류장을 키운 횟수(tier)에 있다(making.js의 GROWS).
// 버스가 다니면 집과 일터가 아무리 멀어도 이웃이 출퇴근한다. 누가 어디로 일하러 가는지는 town.js가 trip을 물어서 정한다.
// 버스가 지금 어디를 달리는지, 누가 타고 있는지는 저장하지 않는다. 재료가 모이는 셈도 버스가 달리는 모습과는 따로다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리와 빠르기는 사람 키의 몇 배
const BUS = {
  speed: 9.5, // 가장 빠를 때
  ease: 3.6, // 1초에 빨라지거나 느려지는 정도
  room: 3.2, // 앞차와 벌리는 거리
  wait: 3.6, // 정류장에 서 있는 시간(초)
  walk: 14 * BODY, // 집이나 일터가 정류장에서 이만큼 가까우면 버스로 다닌다.
  gain: 0.1, // 버스로 다니는 이웃이 노선의 버스 한 대마다 더 모으는 몫
};

/* ---------- 버스. 사람 키가 1, 바퀴가 닿는 높이가 원점, 앞쪽이 +Z ---------- */

const [BUS_GLASS, BUS_DARK] = ['#3f4f5c', '#2f3238'];
// shape: 아래의 BUS_SHAPES, body 차체, top 지붕, band 띠. 나머지는 그 나라에서 볼 수 있는 것
const BUSES = {
  대한민국: { shape: 'box', body: '#3a6fc4', top: '#3a6fc4', band: '#eef2f7' }, // 파란 시내버스
  일본: { shape: 'nose', body: '#efe3c4', top: '#efe3c4', band: '#b8402f' }, // 코가 튀어나온 보닛 버스
  중국: { shape: 'box', body: '#c8392e', top: '#f1e6cf', band: '#f1e6cf', poles: true }, // 전깃줄에 막대를 대고 달리는 무궤도 전차
  우즈베키스탄: { shape: 'van', body: '#f1f2ee', top: '#f1f2ee', band: '#3f8fb5' }, // 작고 하얀 다마스
  인도: { shape: 'box', body: '#e0772a', top: '#2f7fb0', band: '#f0c65c', rack: true, garland: true }, // 알록달록 칠하고 꽃목걸이를 건 버스
  이집트: { shape: 'van', body: '#f0eee6', top: '#f0eee6', band: '#3f6fb0', rack: true }, // 하얀 마이크로버스
  프랑스: { shape: 'nose', body: '#3f7a55', top: '#efe6cc', band: '#efe6cc', deck: true }, // 뒤가 트인 옛 파리 버스
  페루: { shape: 'van', body: '#efe6d2', top: '#efe6d2', band: '#c8323c', stripes: ['#e8a02e', '#2f8f8a'], rack: true }, // 색동 띠를 두른 콤비
  미국: { shape: 'nose', body: '#f0b429', top: '#f0b429', band: '#2f2d2b' }, // 노란 스쿨버스
  러시아: { shape: 'box', body: '#4f86b8', top: '#f1ede2', band: '#f1ede2' }, // 시골길의 파즈 버스
  영국: { shape: 'double', body: '#c22f2a', top: '#c22f2a', band: '#f0e6cf' }, // 빨간 이층 버스
  이탈리아: { shape: 'box', body: '#e8782e', top: '#e8782e', band: '#4a4642' }, // 주황색 시내버스
  호주: { shape: 'box', body: '#2f7a4f', top: '#efe2b8', band: '#efe2b8', bar: true, rack: true }, // 캥거루 막이를 단 버스
  캄보디아: { shape: 'tuktuk', body: '#2f8f7a', top: '#c8323c', band: '#f0c65c' }, // 오토바이가 끄는 툭툭
  아랍에미리트: { shape: 'box', body: '#f4f1ea', top: '#f4f1ea', band: '#c23a32', cooler: true }, // 지붕에 냉방기를 얹은 버스
  '': { shape: 'box', body: '#efe2c0', top: '#d8743a', band: '#d8743a' },
};
const busLook = (land) => (BUSES[land] ? land : '');
// 바퀴의 자리 [옆, 앞, 반지름]
const fourWheels = (z, x = 0.4, r = 0.24) => [[-x, z, r], [x, z, r], [-x, -z, r], [x, -z, r]];
const BUS_WHEELS = { box: fourWheels(0.8), nose: fourWheels(0.82), double: fourWheels(0.84), van: fourWheels(0.55, 0.34, 0.19), tuktuk: [[0, 1.12, 0.19], [0, 0.5, 0.19], [-0.42, -0.5, 0.2], [0.42, -0.5, 0.2]] };

// 바퀴 자리의 검은 안쪽
const archesBy = (kit, shape, half) => BUS_WHEELS[shape].forEach(([x, z, r]) => kit.add(new THREE.CylinderGeometry(r * 1.2, r * 1.2, 0.03, 14).rotateZ(Math.PI / 2), BUS_DARK, Math.sign(x) * half, r, z));
// 옆으로 늘어선 창. 밤이면 불이 켜진다.
const sideWindows = (kit, half, y, high, from, to, many, frame) => [-1, 1].forEach((side) => {
  kit.box(0.02, high + 0.06, to - from + 0.04, side * half, y - 0.03, (from + to) / 2, frame);
  const wide = (to - from) / many;
  for (let i = 0; i < many; i += 1) kit.box(0.03, high, wide - 0.06, side * half, y, from + wide * (i + 0.5), LAMP);
});
// 앞의 큰 창, 전조등, 행선지판, 앞뒤 범퍼
function busFace(kit, z, half, { y = 0.78, high = 0.36, sign = 1.17, lights = 0.42, lightZ = z }) {
  kit.box(half * 1.7, high, 0.03, 0, y, z, BUS_GLASS);
  kit.box(0.03, high, 0.04, 0, y, z, '#dfe3e6');
  if (sign) kit.box(half * 1.1, 0.12, 0.04, 0, sign, z - 0.01, LAMP);
  [-1, 1].forEach((side) => {
    kit.add(alongZ(0.075, 0.075, 0.05, 12), STEEL, side * half * 0.72, lights, lightZ);
    kit.add(alongZ(0.058, 0.058, 0.02, 12), LAMP, side * half * 0.72, lights, lightZ + 0.03);
  });
  kit.box(half * 2.02, 0.08, 0.07, 0, 0.22, lightZ + 0.02, STEEL);
}
function busTail(kit, z, half, y = 0.78, high = 0.3) {
  kit.box(half * 1.5, high, 0.03, 0, y, z, LAMP);
  [-1, 1].forEach((side) => kit.box(0.1, 0.1, 0.03, side * half * 0.78, 0.42, z, '#d8443a'));
  kit.box(half * 2.02, 0.08, 0.06, 0, 0.22, z - 0.01, STEEL);
}
// 지붕 위의 짐
function rackBy(kit, y, long) {
  [-0.32, 0.32].forEach((x) => kit.beam([x, y + 0.08, -long / 2], [x, y + 0.08, long / 2], 0.03, STEEL));
  [-0.5, 0, 0.5].forEach((k) => kit.box(0.66, 0.03, 0.03, 0, y + 0.05, k * long, STEEL));
  [[-0.12, -0.26, 0.34, 0.2, '#b5793f'], [0.14, 0.06, 0.3, 0.26, '#8a5c34'], [-0.1, 0.32, 0.3, 0.16, '#c8443a']].forEach(([x, k, w, h, color], i) => kit.box(w, h, 0.3, x, y + 0.08, k * long, color, i * 0.2));
  kit.ball(0.13, 0.17, y + 0.17, -long * 0.36, '#d9c08c', 8);
}

const BUS_SHAPES = {
  // 네모난 버스
  box(kit, { body, top, band }) {
    sideCut(kit, [[-1.32, 0.24], [-1.34, 0.76], [1.33, 0.76], [1.32, 0.24]], 0.94, 0, body, 0.05);
    sideCut(kit, [[-1.33, 0.72], [-1.3, 1.2], [1.27, 1.2], [1.32, 0.72]], 0.9, 0, body, 0.04);
    sideCut(kit, [[-1.32, 1.16], [-1.24, 1.34], [1.2, 1.34], [1.3, 1.16]], 0.92, 0, top, 0.06);
    [-1, 1].forEach((side) => kit.box(0.02, 0.07, 2.58, side * 0.475, 0.6, 0, band));
    sideWindows(kit, 0.45, 0.8, 0.32, -1.18, 0.8, 5, toneOf(body, -0.12));
    [-1, 1].forEach((side) => {
      kit.box(0.02, 0.84, 0.3, side * 0.465, 0.28, 1.02, BUS_DARK); // 타는 문
      kit.box(0.03, 0.62, 0.12, side * 0.465, 0.44, 0.95, '#9fc4d0');
      kit.box(0.03, 0.62, 0.12, side * 0.465, 0.44, 1.09, '#9fc4d0');
    });
    archesBy(kit, 'box', 0.472);
    busFace(kit, 1.335, 0.45, {});
    busTail(kit, -1.35, 0.45);
  },
  // 앞 덮개가 튀어나온 버스. deck이면 뒤가 트여 있다.
  nose(kit, { body, top, band, deck }) {
    const back = deck ? -0.94 : -1.32;
    sideCut(kit, [[-1.32, 0.24], [-1.33, 0.42], [back, 0.44], [back, 0.76], [0.72, 0.76], [0.72, 0.24]], 0.94, 0, body, 0.05);
    sideCut(kit, [[back, 0.72], [back + 0.02, 1.18], [0.62, 1.18], [0.72, 0.72]], 0.88, 0, body, 0.04);
    sideCut(kit, [[-1.34, 1.16], [-1.26, 1.32], [0.58, 1.32], [0.76, 1.16]], 0.92, 0, top, 0.06);
    sideCut(kit, [[0.66, 0.26], [0.66, 0.76], [1.2, 0.7], [1.34, 0.6], [1.36, 0.26]], 0.6, 0, body, 0.07); // 앞 덮개
    [-1, 1].forEach((side) => {
      kit.box(0.02, 0.07, 0.72 - back - 0.06, side * 0.475, 0.58, (0.72 + back) / 2, band);
      kit.add(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), toneOf(body, -0.06), side * 0.38, 0.24, 0.82); // 흙받이
      kit.box(0.02, 0.82, 0.26, side * 0.465, 0.28, 0.5, BUS_DARK);
      kit.box(0.03, 0.56, 0.18, side * 0.465, 0.5, 0.5, '#9fc4d0');
    });
    sideWindows(kit, 0.44, 0.79, 0.31, back + 0.12, 0.32, deck ? 3 : 4, toneOf(body, -0.12));
    if (deck) {
      // 뒤의 난간과 기둥
      [-0.42, 0.42].forEach((x) => kit.box(0.04, 0.76, 0.04, x, 0.42, -1.3, STEEL));
      kit.box(0.86, 0.04, 0.04, 0, 0.78, -1.3, STEEL);
      kit.box(0.5, 0.7, 0.03, 0, 0.44, -0.97, BUS_DARK);
    } else busTail(kit, -1.35, 0.45);
    [[-0.41, 0.82], [0.41, 0.82], [-0.472, -0.82], [0.472, -0.82]].forEach(([x, z]) => kit.add(new THREE.CylinderGeometry(0.285, 0.285, 0.03, 14).rotateZ(Math.PI / 2), BUS_DARK, x, 0.24, z));
    busFace(kit, 0.735, 0.43, { y: 0.8, high: 0.32, lights: 0.56, lightZ: 1.36 });
    kit.box(0.38, 0.3, 0.03, 0, 0.32, 1.39, STEEL);
    [-0.12, -0.04, 0.04, 0.12].forEach((x) => kit.box(0.025, 0.26, 0.02, x, 0.34, 1.405, BUS_DARK));
  },
  // 이층 버스
  double(kit, { body, top, band }) {
    sideCut(kit, [[-1.32, 0.24], [-1.34, 0.76], [1.33, 0.76], [1.32, 0.24]], 0.94, 0, body, 0.05);
    sideCut(kit, [[-1.33, 0.72], [-1.32, 1.9], [1.24, 1.9], [1.32, 0.72]], 0.92, 0, body, 0.05);
    sideCut(kit, [[-1.32, 1.86], [-1.24, 1.99], [1.12, 1.99], [1.24, 1.86]], 0.92, 0, top, 0.06);
    [-1, 1].forEach((side) => {
      kit.box(0.02, 0.07, 2.54, side * 0.475, 1.2, -0.02, band);
      kit.box(0.02, 0.8, 0.34, side * 0.472, 0.28, -1.1, BUS_DARK); // 뒤로 오르는 문
      kit.box(0.04, 0.8, 0.04, side * 0.47, 0.28, -0.94, '#f0e6cf');
    });
    sideWindows(kit, 0.465, 0.8, 0.32, -0.86, 1.18, 4, toneOf(body, -0.1));
    sideWindows(kit, 0.465, 1.38, 0.32, -1.24, 1.16, 5, toneOf(body, -0.1));
    archesBy(kit, 'double', 0.476);
    busFace(kit, 1.335, 0.45, { sign: 1.2 });
    kit.box(0.76, 0.32, 0.03, 0, 1.4, 1.3, BUS_GLASS);
    kit.box(0.04, 0.32, 0.04, 0, 1.4, 1.3, band);
    busTail(kit, -1.36, 0.45, 1.38, 0.32);
  },
  // 작은 승합차
  van(kit, { body, top, band, stripes = [] }) {
    sideCut(kit, [[-0.9, 0.2], [-0.92, 0.66], [0.94, 0.62], [0.95, 0.2]], 0.8, 0, body, 0.05);
    sideCut(kit, [[-0.91, 0.6], [-0.86, 1.02], [0.62, 1.02], [0.93, 0.6]], 0.76, 0, body, 0.05);
    sideCut(kit, [[-0.88, 0.98], [-0.78, 1.1], [0.52, 1.1], [0.66, 0.98]], 0.77, 0, top, 0.05);
    [band, ...stripes].forEach((color, i) => [-1, 1].forEach((side) => kit.box(0.02, 0.06, 1.74, side * 0.405, 0.5 - i * 0.075, 0, color)));
    sideWindows(kit, 0.382, 0.68, 0.26, -0.78, 0.56, 3, toneOf(body, -0.14));
    [-1, 1].forEach((side) => kit.box(0.02, 0.6, 0.02, side * 0.405, 0.28, 0.18, toneOf(body, -0.2)));
    archesBy(kit, 'van', 0.402);
    kit.within([0, 0.64, 0.86], 0, 1, () => kit.add(new THREE.BoxGeometry(0.66, 0.4, 0.03).rotateX(-0.62), BUS_GLASS, 0, 0.18, -0.02));
    [-1, 1].forEach((side) => kit.add(alongZ(0.07, 0.07, 0.04, 12), LAMP, side * 0.27, 0.42, 0.98));
    kit.box(0.82, 0.08, 0.07, 0, 0.2, 0.97, STEEL);
    busTail(kit, -0.93, 0.38, 0.66, 0.26);
  },
  // 오토바이가 끄는 지붕 달린 수레
  tuktuk(kit, { body, top, band }) {
    // 오토바이와 모는 이
    sideCut(kit, [[0.52, 0.3], [0.46, 0.5], [0.72, 0.52], [0.98, 0.6], [1.06, 0.34], [0.86, 0.22]], 0.16, 0, '#b8332b', 0.03);
    kit.box(0.16, 0.06, 0.42, 0, 0.5, 0.56, BUS_DARK);
    [-1, 1].forEach((side) => kit.beam([side * 0.06, 0.2, 1.12], [side * 0.05, 0.72, 0.96], 0.035, STEEL));
    kit.beam([-0.22, 0.74, 0.92], [0.22, 0.74, 0.92], 0.035, BUS_DARK);
    kit.add(alongZ(0.06, 0.06, 0.05, 10), LAMP, 0, 0.66, 1.08);
    kit.box(0.24, 0.32, 0.17, 0, 0.55, 0.56, '#3f6fae');
    kit.ball(0.13, 0, 0.99, 0.58, '#c98f62', 10);
    kit.spun([[0.26, 0], [0.14, 0.05], [0.001, 0.12]], 0, 1.06, 0.58, '#e0bf76', 12, 5);
    [-1, 1].forEach((side) => {
      kit.beam([side * 0.12, 0.82, 0.6], [side * 0.18, 0.75, 0.9], 0.06, '#3f6fae');
      kit.beam([side * 0.08, 0.56, 0.62], [side * 0.12, 0.3, 0.76], 0.075, '#4a4642');
    });
    // 이음쇠와 수레
    kit.beam([0, 0.44, 0.4], [0, 0.34, 0.06], 0.05, STEEL);
    kit.box(0.92, 0.07, 1.2, 0, 0.32, -0.54, body);
    [-1, 1].forEach((side) => {
      kit.box(0.05, 0.24, 1.2, side * 0.46, 0.38, -0.54, body);
      kit.box(0.06, 0.05, 1.22, side * 0.46, 0.62, -0.54, band);
      [-1.12, 0.04].forEach((z) => kit.beam([side * 0.44, 0.38, z], [side * 0.44, 1.16, z], 0.04, '#d8b264'));
    });
    kit.box(0.92, 0.3, 0.05, 0, 0.38, -1.13, body);
    [-0.96, -0.14].forEach((z) => kit.box(0.8, 0.08, 0.26, 0, 0.5, z, '#8a2f3c')); // 마주 보는 자리
    kit.cover(1.12, 1.44, (x, z) => 0.13 * (1 - (x / 0.56) ** 2) + 0.03 * (1 - (z / 0.72) ** 2), 0.05, 1.18, top, 8, 6);
    for (let i = 0; i < 9; i += 1) [-1, 1].forEach((side) => kit.box(0.03, 0.09, 0.1, side * 0.55, 1.05, -1.2 + i * 0.165, i % 2 ? band : top));
    [-1, 1].forEach((side) => kit.ball(0.05, side * 0.36, 1.12, 0.16, LAMP, 8));
  },
};
function busModel(kit, land) {
  const look = BUSES[land];
  const { shape, body, band, poles, rack, garland, bar, cooler } = look;
  BUS_SHAPES[shape](kit, look);
  const roof = shape === 'van' ? 1.1 : 1.35;
  if (rack) rackBy(kit, roof, shape === 'van' ? 1.1 : 1.6);
  if (poles) [-0.12, 0.12].forEach((x) => kit.beam([x, roof, 0.1], [x * 2.4, roof + 0.62, -1.7], 0.03, BUS_DARK));
  if (cooler) kit.box(0.56, 0.14, 0.7, 0, roof, -0.5, '#cfd6da');
  if (garland) for (let i = 0; i < 9; i += 1) kit.ball(0.055, -0.36 + i * 0.09, 0.74 - 0.13 * Math.sin((i / 8) * Math.PI), 1.38, i % 2 ? '#f0a02e' : '#fff3d0', 6);
  if (bar) {
    [-0.3, 0.3].forEach((x) => kit.beam([x, 0.24, 1.46], [x, 0.66, 1.44], 0.045, STEEL));
    [0.36, 0.5, 0.64].forEach((y) => kit.box(0.72, 0.04, 0.04, 0, y, 1.45, STEEL));
  }
  if (land === '인도') sideDots(kit, body, band);
}
// 옆면에 그려 넣은 꽃무늬
const sideDots = (kit, body, band) => { for (let i = 0; i < 8; i += 1) [-1, 1].forEach((side) => kit.add(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 8).rotateZ(Math.PI / 2), i % 2 ? '#c8328a' : toneOf(band, 0.1), side * 0.478, 0.46, -1.1 + i * 0.26)); };
const BUS_MODELS = { tire: (kit) => HAUL_MODELS.tire(kit), ...Object.fromEntries(Object.keys(BUSES).map((land) => [`bus ${land}`, (kit) => busModel(kit, land)])) };

/* ---------- 나라마다 다른 정류장. 앞(+Z)이 차도 쪽이고, 앞마당은 기다리는 이웃이 서게 비워둔다. ---------- */

// 표지판에 그린 작은 버스
function busMark(kit, x, y, z, color, light) {
  kit.box(0.2, 0.12, 0.02, x, y - 0.05, z, color);
  [-0.06, 0, 0.06].forEach((at) => kit.box(0.04, 0.045, 0.025, x + at, y + 0.01, z, light));
  [-0.055, 0.055].forEach((at) => kit.add(alongZ(0.024, 0.024, 0.025, 8), color, x + at, y - 0.055, z));
}
// 기둥에 단 표지판. shape: 'round' 동그라미, 'square' 네모, 'diamond' 마름모
function busSign(kit, x, z, high, { shape = 'round', plate = '#3a6fc4', mark = '#ffffff', post = '#8f969c' } = {}) {
  kit.box(0.05, high, 0.05, x, 0.06, z, post);
  const y = high - 0.06;
  if (shape === 'round') {
    kit.add(alongZ(0.23, 0.23, 0.05, 20), mark, x, y, z + 0.03);
    kit.add(alongZ(0.205, 0.205, 0.06, 20), plate, x, y, z + 0.03);
  } else {
    const turn = shape === 'diamond' ? Math.PI / 4 : 0;
    [[0.4, 0.05, mark], [0.35, 0.06, plate]].forEach(([size, thick, color]) => kit.add(new THREE.BoxGeometry(size, size, thick).rotateZ(turn), color, x, y, z + 0.03));
  }
  busMark(kit, x, y, z + 0.065, mark, plate);
}
const stopBase = (kit, color, w = 2.3, d = 1.36) => kit.box(w, 0.5, d, 0, -0.42, -0.06, color);
const benchBy = (kit, z, w, top, leg, y = 0.4) => {
  kit.box(w, 0.06, 0.3, 0, y, z, top);
  [-1, 1].forEach((side) => kit.box(0.07, y - 0.06, 0.24, side * (w / 2 - 0.14), 0.08, z, leg));
};
// 둥근 창이 난 뒷벽
const archedWall = (kit, w, wall, inside, wide) => {
  kit.box(w, 1.3, 0.16, 0, 0.06, -0.6, wall);
  kit.box(wide, 0.4, 0.19, 0, 0.5, -0.6, inside);
  kit.add(alongZ(wide / 2, wide / 2, 0.19, 18), inside, 0, 0.9, -0.6);
};
// 네 기둥
const postsAt = (kit, w, d, h, z, thick, color) => [-1, 1].forEach((x) => [-1, 1].forEach((s) => kit.box(thick, h, thick, x * (w / 2), 0.06, z + s * (d / 2), color)));
const STOP_LOOKS = {
  // 돌담 위에 기와를 얹은 시골 정류장과 장독
  대한민국(kit, land) {
    const { beam, base, stone } = STYLES[land];
    stopBase(kit, base);
    kit.within([0, 0.06, -0.6], 0, 1, () => stonesBy(kit, 1.9, 0.22, 0.74, 0, [stone, '#bdb7a8', '#94908a'], 3, 6, 3));
    postsAt(kit, 1.84, 0.86, 1.34, -0.2, 0.11, beam);
    kit.box(1.95, 0.1, 0.1, 0, 1.3, 0.23, beam);
    kit.within([0, 0, -0.2], 0, 1, () => roofBy(kit, land, 2.24, 1.34, 0.44, 1.42, [1.8, 0.7, 1.38]));
    benchBy(kit, -0.34, 1.5, '#b98449', beam);
    [[-1.02, 0.12, 0.82], [-0.98, 0.42, 0.6]].forEach(([x, z, k]) => potBy(kit, x, z, k, '#5b3a2c', 0.08));
    busSign(kit, 1.02, 0.4, 1.5, { plate: '#3a6fc4' });
  },
  // 나무판으로 지은 대합실과 동그란 표지판
  일본(kit, land) {
    const { base } = STYLES[land];
    stopBase(kit, base);
    const [wood, deep] = ['#8a6443', '#4a382c'];
    kit.box(1.9, 1.28, 0.08, 0, 0.08, -0.62, wood);
    [-0.95, 0.95].forEach((x) => kit.box(0.08, 1.28, 0.8, x, 0.08, -0.24, wood));
    for (let i = 0; i < 9; i += 1) kit.box(0.03, 1.26, 0.03, -0.8 + i * 0.2, 0.08, -0.57, deep);
    [-0.95, 0.95].forEach((x) => kit.box(0.1, 1.34, 0.1, x, 0.06, 0.18, deep));
    kit.box(1.98, 0.16, 0.06, 0, 1.18, 0.2, '#e9e2d0');
    busMark(kit, 0, 1.27, 0.24, '#33406b', '#e9e2d0');
    kit.within([0, 0, -0.2], 0, 1, () => roofBy(kit, land, 2.3, 1.3, 0.36, 1.4, [1.9, 0.76, 1.34]));
    benchBy(kit, -0.4, 1.5, '#5f86a8', deep);
    // 콘크리트 받침에 꽂은 바스폴
    kit.tube(0.17, 0.2, 0.12, 1.02, 0.08, 0.42, '#b9b4a8', 12);
    busSign(kit, 1.02, 0.42, 1.46, { plate: '#c8392e', mark: '#fbf6ea', post: '#e9e2d0' });
  },
  // 붉은 기둥과 들린 처마, 등롱
  중국(kit, land) {
    const { beam, base, cloth: [red, gold] } = STYLES[land];
    stopBase(kit, base);
    postsAt(kit, 1.86, 0.84, 1.36, -0.2, 0.13, beam);
    kit.box(1.8, 0.44, 0.06, 0, 0.08, -0.62, '#e9dfc8');
    for (let i = 0; i < 7; i += 1) kit.box(0.05, 0.6, 0.05, -0.75 + i * 0.25, 0.52, -0.62, beam);
    kit.box(1.86, 0.05, 0.07, 0, 0.84, -0.62, beam);
    kit.box(1.98, 0.16, 0.08, 0, 1.24, 0.22, '#3f7d6a');
    [-0.6, 0, 0.6].forEach((x) => kit.box(0.3, 0.08, 0.1, x, 1.28, 0.22, gold));
    kit.within([0, 0, -0.2], 0, 1, () => roofBy(kit, land, 2.24, 1.34, 0.46, 1.44, [1.8, 0.7, 1.4]));
    benchBy(kit, -0.34, 1.4, beam, '#6b2a1e');
    [-0.62, 0.62].forEach((x) => {
      kit.ball(0.13, x, 1.04, 0.26, red, 10);
      [0.9, 1.15].forEach((y) => kit.tube(0.06, 0.06, 0.04, x, y, 0.26, gold, 8));
      kit.box(0.02, 0.12, 0.02, x, 0.8, 0.26, gold);
    });
    busSign(kit, 1.04, 0.42, 1.46, { shape: 'square', plate: '#2f8f6a' });
  },
  // 푸른 타일과 둥근 지붕
  우즈베키스탄(kit, land) {
    const { wall, tint, base } = STYLES[land];
    stopBase(kit, base);
    kit.floors(1.96, 1.32, 0.14, 0, 0.08, -0.6, (x, y) => ((Math.floor(x * 9 + 40) + Math.floor(y * 9)) % 3 ? [tint, '#24608f', '#5fb8c4'][Math.floor(scatter(Math.floor(x * 9) + Math.floor(y * 9) * 13) * 3)] : '#f0e2bc'));
    [-0.94, 0.94].forEach((x) => kit.box(0.16, 1.34, 0.9, x, 0.06, -0.24, wall));
    kit.within([0, 0, -0.22], 0, 1, () => roofBy(kit, land, 2.24, 1.3, 0.5, 1.4, [1.98, 0.86, 1.36]));
    benchBy(kit, -0.36, 1.5, '#c8443a', '#8a5c34');
    [-0.4, 0, 0.4].forEach((x) => kit.box(0.14, 0.065, 0.305, x, 0.4, -0.36, '#f0c65c'));
    busSign(kit, 1.04, 0.42, 1.44, { plate: '#2f9fae' });
  },
  // 알록달록 칠한 벽과 금잔화 꽃줄
  인도(kit, land) {
    const { wall, base } = STYLES[land];
    stopBase(kit, base);
    kit.box(1.96, 1.3, 0.14, 0, 0.08, -0.6, wall);
    [-0.9, 0.9].forEach((x) => kit.box(0.16, 1.32, 0.86, x, 0.06, -0.22, '#2f8fb0'));
    [[-0.5, '#f0c65c'], [0, '#c8328a'], [0.5, '#2f8f6a']].forEach(([x, color]) => {
      kit.add(alongZ(0.2, 0.2, 0.03, 8), color, x, 0.96, -0.52);
      kit.add(alongZ(0.09, 0.09, 0.04, 8), '#fff3d0', x, 0.96, -0.52);
    });
    kit.within([0, 0, -0.2], 0, 1, () => roofBy(kit, land, 2.24, 1.3, 0.5, 1.4, [1.98, 0.86, 1.36]));
    for (let i = 0; i < 17; i += 1) kit.ball(0.055, -0.88 + i * 0.11, 1.3 - 0.16 * Math.abs(Math.sin((i / 8) * Math.PI)), 0.32, i % 2 ? '#f0a02e' : '#e8662e', 6);
    benchBy(kit, -0.34, 1.4, '#e8a02e', '#b8604a');
    // 짜이 끓이는 화덕
    kit.box(0.34, 0.34, 0.34, -1, 0.08, 0.3, '#b8604a');
    kit.spun([[0.1, 0], [0.14, 0.08], [0.08, 0.2], [0.001, 0.24]], -1, 0.42, 0.3, '#c9ced2', 10, 6);
    busSign(kit, 1.02, 0.42, 1.46, { shape: 'square', plate: '#e0772a' });
  },
  // 흙벽과 갈대 지붕, 길손이 마시는 물항아리
  이집트(kit, land) {
    const { wall, base, beam } = STYLES[land];
    stopBase(kit, base);
    archedWall(kit, 1.96, wall, '#6b4c34', 0.5);
    [-0.9, 0.9].forEach((x) => kit.box(0.18, 1.3, 0.4, x, 0.06, -0.36, wall));
    [-0.88, 0.88].forEach((x) => kit.tube(0.05, 0.06, 1.3, x, 0.06, 0.34, beam, 8));
    for (let i = 0; i < 12; i += 1) kit.add(new THREE.CylinderGeometry(0.05, 0.05, 1.36, 6).rotateX(Math.PI / 2 - 0.08), REED[i % 3], -1.05 + i * 0.19, 1.4, -0.14);
    [-0.6, 0.28].forEach((z) => kit.add(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 7).rotateZ(Math.PI / 2), beam, 0, 1.3 - z * 0.08, z));
    benchBy(kit, -0.3, 1.1, '#cf9f66', wall);
    kit.box(0.76, 0.24, 0.32, -0.94, 0.08, 0.34, wall);
    [-1.12, -0.76].forEach((x) => potBy(kit, x, 0.34, 0.86, '#c98a5c', 0.3));
    busSign(kit, 1.02, 0.44, 1.42, { plate: '#2f8f8a' });
  },
  // 초록 쇠기둥의 유리 지붕과 포스터를 붙인 모리스 기둥
  프랑스(kit) {
    const green = '#2f5f4a';
    stopBase(kit, '#a8a49a');
    [-0.72, 0.52].forEach((x) => [-0.56, 0.16].forEach((z) => {
      kit.box(0.07, 1.32, 0.07, x, 0.08, z, green);
      kit.beam([x, 1.1, z], [x, 1.42, z + 0.24], 0.04, green);
    }));
    kit.box(1.26, 0.9, 0.03, -0.1, 0.3, -0.56, '#bfe0e4');
    kit.box(1.32, 0.05, 0.06, -0.1, 1.18, -0.56, green);
    kit.cover(1.8, 1.24, (x, z) => 0.16 - 0.14 * ((z + 0.1) / 0.62) ** 2, 0.03, 1.4, '#cfe8ea', 6, 8);
    for (let i = 0; i < 6; i += 1) kit.beam([-0.86 + i * 0.344, 1.43, -0.6], [-0.86 + i * 0.344, 1.57, 0], 0.03, green);
    benchBy(kit, -0.32, 1.1, '#b98449', green);
    // 모리스 기둥
    kit.tube(0.25, 0.27, 0.16, 0.98, 0.08, -0.2, green, 14);
    kit.add(new THREE.CylinderGeometry(0.23, 0.23, 1, 10, 5).translate(0, 0.5, 0), (x, y, z) => (Math.abs(y - 0.5) > 0.4 ? green : ['#efe3c4', '#d8743a', '#3f6f9f', '#f0c65c', '#c8443a'][Math.floor((Math.atan2(x, z) + Math.PI) / (Math.PI / 2.5)) % 5]), 0.98, 0.24, -0.2);
    kit.tube(0.3, 0.3, 0.06, 0.98, 1.24, -0.2, green, 14);
    kit.spun([[0.27, 0], [0.24, 0.12], [0.1, 0.26], [0.001, 0.38]], 0.98, 1.3, -0.2, green, 14, 8);
    busSign(kit, -1.02, 0.42, 1.44, { plate: '#2f6f9f', post: green });
  },
  // 흙벽돌 벽과 짚 지붕, 색동 담요
  페루(kit, land) {
    const { wall, stone, beam } = STYLES[land];
    stopBase(kit, '#8f8d88');
    kit.box(1.9, 0.42, 0.24, 0, 0.06, -0.6, stone);
    kit.box(1.86, 0.92, 0.18, 0, 0.44, -0.6, wall);
    [-0.86, 0.86].forEach((x) => kit.tube(0.055, 0.07, 1.36, x, 0.06, 0.24, beam, 7));
    kit.within([0, 0, -0.2], 0, 1, () => roofBy(kit, land, 2.24, 1.36, 0.46, 1.36, [1.8, 0.66, 1.32]));
    kit.box(1.5, 0.34, 0.34, 0, 0.08, -0.32, stone);
    for (let i = 0; i < 9; i += 1) kit.box(0.11, 0.05, 0.38, -0.44 + i * 0.11, 0.41, -0.31, ['#c8323c', '#e8a02e', '#2f8f8a', '#f3efe4', '#8a2f6c'][i % 5]);
    for (let i = 0; i < 5; i += 1) kit.box(0.11, 0.3, 0.03, -0.22 + i * 0.11, 0.13, -0.12, ['#c8323c', '#e8a02e', '#2f8f8a', '#f3efe4', '#8a2f6c'][i]);
    potBy(kit, -1, 0.3, 0.9, '#b5623c', 0.08);
    busSign(kit, 1.02, 0.42, 1.44, { shape: 'square', plate: '#c8323c' });
  },
  // 붉은 나무 정류장과 우편함
  미국(kit, land) {
    const { wall, beam } = STYLES[land];
    stopBase(kit, '#a39c90');
    kit.box(1.9, 1.22, 0.08, 0, 0.08, -0.6, wall);
    [-0.92, 0.92].forEach((x) => {
      kit.box(0.08, 1.22, 0.76, x, 0.08, -0.24, wall);
      kit.box(0.1, 1.3, 0.1, x, 0.06, 0.16, beam);
      kit.beam([x, 0.12, -0.56], [x, 1.2, 0.08], 0.05, beam);
    });
    for (let i = 0; i < 8; i += 1) kit.box(0.02, 1.2, 0.02, -0.8 + i * 0.23, 0.08, -0.55, toneOf(wall, -0.08));
    kit.within([0, 1.38, -0.14], 0, 1, () => kit.add(new THREE.BoxGeometry(2.24, 0.08, 1.28).rotateX(-0.16), '#6d7278'));
    kit.box(1.94, 0.2, 0.07, 0, 1.18, 0.2, beam);
    busMark(kit, 0, 1.29, 0.24, '#33507f', beam);
    benchBy(kit, -0.36, 1.5, '#c9a878', '#6b4c34');
    kit.box(0.07, 0.62, 0.07, -1.04, 0.06, 0.4, '#8a5c34');
    kit.add(new THREE.CylinderGeometry(0.12, 0.12, 0.36, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), '#5a6f9a', -1.04, 0.76, 0.4);
    kit.box(0.24, 0.1, 0.36, -1.04, 0.67, 0.4, '#5a6f9a');
    kit.box(0.02, 0.16, 0.05, -0.9, 0.78, 0.36, '#c8323c');
    busSign(kit, 1.04, 0.42, 1.5, { shape: 'diamond', plate: '#f0b429', mark: '#2f2d2b' });
  },
  // 접은 종이 같은 콘크리트 지붕과 해바라기 모자이크
  러시아(kit) {
    stopBase(kit, '#9fa19f');
    const tiles = ['#3f7fc4', '#5f9fd4', '#2f6fae', '#4f8fc8'];
    kit.floors(2, 1.3, 0.16, 0, 0.08, -0.6, (x, y) => {
      const far = Math.hypot(x, y - 0.74);
      if (far < 0.17) return '#8a5230';
      if (far < 0.4 && Math.cos(Math.atan2(y - 0.74, x) * 10) > -0.3) return '#f0b83a';
      return y < 0.22 ? '#5f9a5a' : tiles[Math.floor(scatter(Math.floor(x * 14) + Math.floor(y * 14) * 17) * 4)];
    });
    // 무늬가 또렷하게 보이는 조각들
    for (let i = 0; i < 14; i += 1) kit.add(new THREE.BoxGeometry(0.16, 0.11, 0.03).translate(0.27, 0, 0).rotateZ(i * 0.449), i % 2 ? '#f0b83a' : '#e89a2e', 0, 0.8, -0.51);
    kit.add(alongZ(0.19, 0.19, 0.05, 16), '#7a4a2c', 0, 0.8, -0.51);
    [[-0.7, 1.12], [0.72, 1.16], [0.6, 0.42], [-0.62, 0.46]].forEach(([x, y]) => kit.box(0.13, 0.13, 0.03, x, y, -0.51, '#f1ede2', 0));
    [-1, 1].forEach((side) => kit.beam([side * 0.96, 0.08, -0.5], [side * 0.96, 1.4, 0.26], 0.13, '#dcd8cc'));
    const fold = Array.from({ length: 9 }, (_, i) => [-1.16 + i * 0.29, 1.4 + (i % 2 ? 0.26 : 0)]);
    fold.slice(1).forEach(([x, y], i) => {
      const [ax, ay] = fold[i];
      kit.triangles([ax, ay, 0.6, x, y, 0.6, x, y, -0.76, ax, ay, 0.6, x, y, -0.76, ax, ay, -0.76], '#e9e4d6');
      kit.triangles([ax, ay - 0.07, 0.6, x, y - 0.07, -0.76, x, y - 0.07, 0.6, ax, ay - 0.07, 0.6, ax, ay - 0.07, -0.76, x, y - 0.07, -0.76], '#cfc9b9');
      [[0.6, 1], [-0.76, -1]].forEach(([z, s]) => kit.triangles(s > 0 ? [ax, ay - 0.07, z, x, y - 0.07, z, x, y, z, ax, ay - 0.07, z, x, y, z, ax, ay, z] : [ax, ay - 0.07, z, x, y, z, x, y - 0.07, z, ax, ay - 0.07, z, ax, ay, z, x, y, z], '#c8323c'));
    });
    [-1, 1].forEach((side) => kit.box(0.03, 0.07, 1.36, side * 1.16, 1.33, -0.08, '#c8323c'));
    benchBy(kit, -0.34, 1.5, '#b98449', '#8f918f');
    busSign(kit, 1.04, 0.42, 1.44, { shape: 'square', plate: '#3f7fc4' });
  },
  // 빨간 전화박스 곁의 정류장
  영국(kit, land) {
    const { beam } = STYLES[land];
    const red = '#c22f2a';
    stopBase(kit, '#a39c90');
    // 나무 뼈대에 흰 벽
    kit.box(1.4, 1.2, 0.08, -0.36, 0.08, -0.6, '#f4eee0');
    [-1.04, -0.36, 0.32].forEach((x) => kit.box(0.08, 1.26, 0.1, x, 0.08, -0.58, beam));
    [0.08, 0.66, 1.26].forEach((y) => kit.box(1.44, 0.07, 0.1, -0.36, y, -0.58, beam));
    [-1.04, 0.32].forEach((x) => kit.box(0.09, 1.26, 0.09, x, 0.06, 0.14, beam));
    kit.within([-0.36, 0, -0.22], 0, 1, () => roofBy(kit, land, 1.72, 1.24, 0.44, 1.36, [1.4, 0.7, 1.32]));
    kit.within([-0.36, 0, 0], 0, 1, () => benchBy(kit, -0.36, 1.1, '#7a5a3c', beam));
    // 전화박스
    kit.box(0.52, 0.1, 0.52, 0.86, 0.06, -0.3, toneOf(red, -0.08));
    kit.box(0.42, 1.24, 0.42, 0.86, 0.12, -0.3, LAMP);
    [-1, 1].forEach((x) => [-1, 1].forEach((z) => kit.box(0.07, 1.34, 0.07, 0.86 + x * 0.21, 0.12, -0.3 + z * 0.21, red)));
    [0.14, 0.42, 0.7, 0.98, 1.2].forEach((y) => {
      kit.box(0.45, 0.04, 0.45, 0.86, y, -0.3, red);
    });
    [-0.07, 0.07].forEach((at) => {
      kit.box(0.03, 1.1, 0.44, 0.86 + at, 0.14, -0.3, red);
      kit.box(0.44, 1.1, 0.03, 0.86, 0.14, -0.3 + at, red);
    });
    kit.box(0.5, 0.17, 0.5, 0.86, 1.3, -0.3, red);
    kit.box(0.32, 0.08, 0.52, 0.86, 1.34, -0.3, '#fbf6ea');
    kit.cover(0.52, 0.52, (x, z) => 0.1 * (1 - ((x / 0.26) ** 2 + (z / 0.26) ** 2) / 2), 0.05, 1.49, red, 6, 6);
    busSign(kit, 0.4, 0.46, 1.52, { plate: red, post: '#f0e6cf' });
  },
  // 붉은 기와와 담쟁이, 화분에 심은 사이프러스
  이탈리아(kit, land) {
    const { wall, base, beam } = STYLES[land];
    stopBase(kit, base);
    archedWall(kit, 1.7, wall, '#8fb6c4', 0.62);
    [-0.8, 0.8].forEach((x) => kit.tube(0.09, 0.1, 1.3, x, 0.06, 0.2, '#efe3cc', 10));
    [-0.8, 0.8].forEach((x) => kit.box(0.26, 0.08, 0.26, x, 1.3, 0.2, '#efe3cc'));
    kit.within([0, 0, -0.2], 0, 1, () => roofBy(kit, land, 2.1, 1.32, 0.46, 1.4, [1.74, 0.76, 1.34]));
    benchBy(kit, -0.34, 1.3, '#d8c8a8', '#b9ab94');
    kit.box(0.1, 0.1, 1.0, 0, 1.28, -0.2, beam);
    [[-1.04, 0.34], [1.04, -0.36]].forEach(([x, z]) => {
      kit.tube(0.16, 0.12, 0.26, x, 0.08, z, '#b5623c', 10);
      kit.spun([[0.08, 0], [0.17, 0.2], [0.13, 0.6], [0.001, 1.02]], x, 0.32, z, '#3f6b45', 9, 8);
    });
    for (let i = 0; i < 9; i += 1) kit.ball(0.1, -0.84 + 0.05 * Math.sin(i * 2.4), 0.3 + i * 0.11, -0.5 + 0.05 * Math.cos(i * 3), i % 2 ? '#5f9450' : '#4f8246', 6);
    busSign(kit, 1.02, 0.44, 1.44, { shape: 'square', plate: '#e8782e' });
  },
  // 골함석 그늘과 캥거루 표지판, 기대 세운 서핑 보드
  호주(kit, land) {
    const { tint, beam } = STYLES[land];
    stopBase(kit, '#b08a5e');
    postsAt(kit, 1.8, 0.86, 1.3, -0.2, 0.08, beam);
    for (let i = 0; i < 12; i += 1) kit.box(0.12, 0.76, 0.05, -0.83 + i * 0.151, 0.24, -0.62, i % 2 ? '#bcd0cc' : '#a8c2be');
    kit.within([0, 1.42, -0.16], 0, 1, () => kit.add(new THREE.BoxGeometry(2.2, 0.06, 1.34).rotateX(0.14), tint));
    for (let i = 0; i < 12; i += 1) kit.beam([-1.05 + i * 0.191, 1.54, -0.82], [-1.05 + i * 0.191, 1.36, 0.5], 0.05, toneOf(tint, i % 2 ? 0.05 : -0.04));
    benchBy(kit, -0.34, 1.4, '#c9a878', '#6b4c34');
    kit.within([-1, 0.1, -0.02], 0.5, 1, () => {
      kit.add(new THREE.SphereGeometry(0.5, 14, 10).scale(0.34, 1.24, 0.07).rotateX(-0.16), (x) => (Math.abs(x) < 0.03 ? '#2f6f6a' : '#f0a02e'), 0, 0.62, 0);
    });
    busSign(kit, 1.02, 0.42, 1.5, { shape: 'diamond', plate: '#f0b429', mark: '#2f2d2b' });
    // 캥거루 표지판
    kit.within([1.02, 0.92, 0.45], 0, 1, () => {
      kit.add(new THREE.BoxGeometry(0.3, 0.3, 0.04).rotateZ(Math.PI / 4), '#f0b429');
      kit.beam([-0.02, -0.06, 0.025], [0.04, 0.08, 0.025], 0.05, '#2f2d2b');
      kit.beam([-0.02, -0.05, 0.025], [-0.12, -0.08, 0.025], 0.025, '#2f2d2b');
      kit.beam([-0.01, -0.06, 0.025], [0.06, -0.11, 0.025], 0.03, '#2f2d2b');
      kit.ball(0.028, 0.06, 0.11, 0.025, '#2f2d2b', 6);
    });
  },
  // 다리를 높인 정자와 해먹
  캄보디아(kit, land) {
    const { beam, base, cloth: [gold, red] } = STYLES[land];
    stopBase(kit, base);
    postsAt(kit, 1.8, 0.84, 1.36, -0.2, 0.1, beam);
    kit.box(1.9, 0.08, 0.94, 0, 0.36, -0.2, '#b07a45');
    [-0.6, 0.6].forEach((x) => kit.box(0.1, 0.3, 0.8, x, 0.08, -0.2, beam));
    kit.box(0.5, 0.14, 0.2, 0, 0.08, 0.36, '#b07a45');
    kit.box(1.8, 0.06, 0.05, 0, 0.76, -0.6, beam);
    for (let i = 0; i < 9; i += 1) kit.box(0.04, 0.34, 0.04, -0.72 + i * 0.18, 0.44, -0.6, beam);
    kit.within([0, 0, -0.2], 0, 1, () => roofBy(kit, land, 2.2, 1.34, 0.52, 1.42, [1.76, 0.66, 1.38]));
    // 해먹
    for (let i = 0; i < 10; i += 1) {
      const at = (k) => [-0.84 + k * 0.168, 1.0 - 0.34 * Math.sin((k / 10) * Math.PI), -0.2];
      kit.within([0, 0, 0], 0, 1, () => kit.add(new THREE.BoxGeometry(0.18, 0.04, 0.12 + 0.24 * Math.sin(((i + 0.5) / 10) * Math.PI)), i % 2 ? red : gold, ...at(i + 0.5)));
    }
    busSign(kit, 1.04, 0.44, 1.44, { shape: 'square', plate: '#2f8f7a' });
  },
  // 문을 닫고 시원하게 기다리는 에어컨 정류장
  아랍에미리트(kit) {
    stopBase(kit, '#cdb48a');
    const [white, glass] = ['#f4f1ea', '#a8d4dc'];
    kit.box(2, 0.12, 0.96, 0, 0.06, -0.2, white);
    kit.box(1.9, 1.06, 0.86, 0, 0.16, -0.2, glass);
    kit.box(1.7, 0.4, 0.88, 0, 0.72, -0.2, LAMP);
    [-0.97, -0.33, 0.33, 0.97].forEach((x) => kit.box(0.07, 1.14, 0.92, x, 0.14, -0.2, white));
    [-0.03, 0.03].forEach((x) => kit.box(0.02, 0.96, 0.92, x, 0.16, -0.2, white));
    sideCut(kit, [[-0.74, 1.26], [-0.72, 1.38], [0.1, 1.46], [0.5, 1.38], [0.52, 1.26]], 2.2, 0, white, 0.04);
    kit.box(2.06, 0.06, 0.03, 0, 1.28, 0.51, '#c23a32');
    kit.box(0.6, 0.22, 0.44, -0.5, 1.4, -0.3, '#cfd6da');
    [-0.62, -0.38].forEach((x) => kit.add(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 12), BUS_DARK, x, 1.63, -0.3));
    // 대추야자 화분
    kit.tube(0.15, 0.11, 0.24, -1.06, 0.08, 0.4, '#b99a6a', 10);
    kit.tube(0.04, 0.06, 0.62, -1.06, 0.3, 0.4, '#8a6a4a', 7);
    for (let i = 0; i < 8; i += 1) kit.beam([-1.06, 0.92, 0.4], [-1.06 + Math.cos(i * 0.785) * 0.34, 0.84 + 0.12 * (i % 2), 0.4 + Math.sin(i * 0.785) * 0.34], 0.05, i % 2 ? '#5f9450' : '#4f8246');
    busSign(kit, 1.08, 0.46, 1.5, { shape: 'square', plate: '#c23a32', post: white });
  },
  // 나무 기둥에 널빤지 지붕
  ''(kit) {
    const [wood, deep] = ['#b98449', '#6b4c34'];
    stopBase(kit, '#a39c90');
    postsAt(kit, 1.8, 0.84, 1.3, -0.2, 0.1, deep);
    [0.5, 0.74, 0.98].forEach((y, i) => kit.box(1.8, 0.18, 0.05, 0, y, -0.62, i % 2 ? wood : '#a9763f'));
    kit.within([0, 0, -0.2], 0, 1, () => gable(kit, 2.24, 1.32, 0.42, 1.42, '#c2633f', '#e6d3a4', [1.8, 0.7, 1.36]));
    benchBy(kit, -0.34, 1.4, wood, deep);
    busSign(kit, 1.02, 0.42, 1.44, { plate: '#d8743a' });
  },
};
Object.entries(STOP_LOOKS).forEach(([land, make]) => { HOME_MODELS[land ? `stop ${land}` : 'stop'] = (kit) => make(kit, land); });
Object.assign(HOME_SIZE, { stop: { size: 1.35, tall: 1.9, rank: 2, slim: 0.7 } });
GROWN.stop = ['stop', 'stop', 'stop', 'stop']; // 버스가 늘어도 정류장의 모습은 그대로다.
STYLE_NAMES.stop = {
  대한민국: '돌담 정류장', 일본: '나무 대합실', 중국: '등롱 정류장', 우즈베키스탄: '푸른 타일 정류장', 인도: '꽃줄 정류장', 이집트: '물항아리 정류장', 프랑스: '유리 지붕 정류장', 페루: '색동 정류장', 미국: '우편함 정류장', 러시아: '모자이크 정류장', 영국: '전화박스 정류장', 이탈리아: '사이프러스 정류장', 호주: '캥거루 정류장', 캄보디아: '툭툭 정류장', 아랍에미리트: '에어컨 정류장',
};

/* ---------- 노선과 버스 ---------- */

const busesIn = (stop) => stepOf(stop)?.buses || 0; // 그 정류장에 들인 버스 수

// 돌려주는 것: { news 노선이 바뀔 때마다 바뀌는 번호, check 노선을 다시 센다, lineOf(정류장), linesNow, trip(집, 일터) 타고 다닐 노선과 정류장(없으면 null), same(건물, 건물) 버스가 다니는 같은 노선의 정류장들인지, at(정류장, 갈 정류장) 거기 서 있는 버스, cars, clear, update }
function buildBus({ scene, mergeGeometries, paint, heightAt, landAt, homes, roads, tunnels }) {
  const gap = (a, b) => a.up.distanceTo(b.up) * RADIUS;
  let lines = []; // 이어진 정류장들 { stops 도는 차례대로, buses 버스 수, running 버스가 다니는지, quick 얼마나 넓은 길로 이어졌는지(WAYS의 haul) }
  let checked = '';
  let version = 0;
  // 길이나 건물이 달라졌을 때만 다시 센다.
  function check() {
    const key = `${roads.news()} ${homes.news()}`;
    if (key === checked) return;
    checked = key;
    const before = lines.map(({ stops, buses }) => `${buses} ${stops.map(({ no }) => no)}`).join('|');
    const left = new Set(homes.list.filter(({ mine, built, kind }) => mine && built === 1 && RECIPES[kind].bus));
    lines = [];
    left.forEach((first) => {
      left.delete(first);
      const found = [first];
      for (let i = 0; i < found.length; i += 1) left.forEach((other) => {
        if (!roads.linked(found[i], other, 'street')) return;
        found.push(other);
        left.delete(other);
      });
      // 한쪽 끝의 정류장에서 시작해 가까운 곳부터 차례로 돈다.
      const [end] = [...found].sort((a, b) => Math.max(...found.map((other) => gap(b, other))) - Math.max(...found.map((other) => gap(a, other))) || a.no - b.no);
      const stops = [end];
      const rest = new Set(found.filter((stop) => stop !== end));
      while (rest.size) {
        const next = [...rest].reduce((a, b) => (gap(b, stops.at(-1)) < gap(a, stops.at(-1)) ? b : a));
        stops.push(next);
        rest.delete(next);
      }
      const buses = stops.reduce((sum, stop) => sum + busesIn(stop), 0);
      lines.push({ stops, buses, running: buses > 0 && stops.length > 1, quick: Math.min(...stops.slice(1).map((stop, i) => wideBetween(roads, stops[i], stop)), WAYS.boulevard.haul) });
    });
    legs.clear();
    if (before !== lines.map(({ stops, buses }) => `${buses} ${stops.map(({ no }) => no)}`).join('|')) version += 1;
  }
  const lineOf = (stop) => lines.find(({ stops }) => stops.includes(stop));
  const nearestStop = (line, place) => line.stops.reduce((best, stop) => (gap(stop, place) < BUS.walk && (!best || gap(stop, place) < gap(best, place)) ? stop : best), null);
  function trip(house, work) {
    for (const line of lines) {
      if (!line.running) continue;
      const from = nearestStop(line, house);
      const to = from && nearestStop(line, work);
      if (to && to !== from) return { line, from, to };
    }
    return null;
  }

  const floorOf = (up) => (tunnels.inside(up) ? landAt(up) : heightAt(up)) || RADIUS;
  const cars = buildCars({ scene, mergeGeometries, paint, floorOf }, BUS_MODELS, { tire: 100, ...Object.fromEntries(Object.keys(BUSES).map((land) => [`bus ${land}`, 12])) });
  const [front, back] = [new THREE.Vector3(), new THREE.Vector3()];
  const legs = new Map(); // 정류장에서 정류장까지의 길. 길이 그대로면 다시 찾지 않는다.
  const reach = (HOME_SIZE.stop.size + 5) * BODY + WAYS.boulevard.wide - WAYS.street.wide; // 넓은 길은 가운데가 그만큼 멀다.
  function legOf(a, b) {
    const key = `${a.no} ${b.no}`;
    if (!legs.has(key)) {
      const path = roads.route(a.up, b.up, { net: 'street', reach, free: true });
      legs.set(key, path.length > 1 ? path : null);
    }
    return legs.get(key);
  }
  // '정류장 번호.몇 번째' → 버스 { stop 들인 정류장, at 서 있거나 떠나온 정류장, to 가는 정류장, dir 도는 쪽, track, s, pace, wait, lane, spun, up, way }
  const buses = new Map();
  // 그 정류장 앞 차도에 세운다.
  function park(bus, stop) {
    const met = roads.near(stop.up, reach, ({ kind }) => WAYS[kind].lanes);
    if (!met) return;
    const { lanes, high } = WAYS[met.road.kind];
    const { points } = met.road;
    Object.assign(bus, { at: stop, track: null, pace: 0, high: high + 0.03, lane: laneFor(lanes, 9), up: met.point.clone(), way: new THREE.Vector3().subVectors(points[Math.min(met.i + 1, points.length - 1)], points[Math.max(met.i - 1, 0)]) });
    bus.way.addScaledVector(bus.up, -bus.way.dot(bus.up)).normalize();
    bus.up.addScaledVector(front.crossVectors(bus.up, bus.way), ((LEFTIES.includes(dressOf(bus.stop)) ? 1 : -1) * bus.lane * BODY) / RADIUS).normalize();
  }
  function drive(bus, { stops }, { me, seconds, all }) {
    if (!bus.track) {
      bus.wait -= seconds;
      if (bus.wait > 0) return;
      const i = stops.indexOf(bus.at);
      if (!stops[i + bus.dir]) bus.dir = -bus.dir;
      const to = stops[i + bus.dir];
      const path = legOf(bus.at, to);
      if (!path) {
        bus.wait = 2;
        return;
      }
      const track = trackOf(path, roads.lanesAt);
      const turns = track.at(front, 1.4).sub(track.at(back, 0)).dot(bus.way) < 0; // 온 길로 돌아가면 반대쪽 차로로 넘어간다.
      if (turns && cars.crowded(bus, all)) {
        bus.wait = 0.5;
        return;
      }
      Object.assign(bus, { to, track, s: 0, pace: 0, line: null, lane: turns ? -bus.lane : bus.lane });
    }
    if (cars.roll(bus, BUS, { me, seconds, all }) > 0.02) return;
    Object.assign(bus, { at: bus.to, track: null, wait: BUS.wait, pace: 0 });
    if (!stops[stops.indexOf(bus.at) + bus.dir]) bus.dir = -bus.dir;
  }
  const HALF = { van: 0.55, tuktuk: 0.8 };
  function show(bus, seconds, k) {
    const land = busLook(dressOf(bus.stop));
    const { shape } = BUSES[land];
    const half = HALF[shape] || 0.82;
    if (bus.track) {
      cars.steer(bus, { land: dressOf(bus.stop), half, k, seconds });
      bus.high = wayBy(bus.track.lanesAt(bus.s)).high + 0.03;
    }
    if (k > 1.05 && tunnels.inside(bus.up)) return;
    const [a, b] = [-half, half].map((far) => new THREE.Vector3().copy(bus.up).addScaledVector(bus.way, (far * k * BODY) / RADIUS).normalize());
    cars.seat(a, b, bus.high, k);
    cars.put(`bus ${land}`);
    BUS_WHEELS[shape].forEach(([x, z, r]) => cars.put('tire', '#ffffff', [x, r, z], (bus.spun * 0.24) / r, r, shape === 'tuktuk' ? r * 0.6 : r));
  }

  return {
    news: () => version,
    check,
    lineOf,
    linesNow: () => lines,
    trip,
    same: (a, b) => a !== b && RECIPES[a.kind].bus && RECIPES[b.kind].bus && lines.some(({ running, stops }) => running && stops.includes(a) && stops.includes(b)),
    // 그 정류장에 서서 to 쪽으로 떠나려는 버스
    at(stop, to) {
      const { stops } = lineOf(stop) || { stops: [] };
      const way = Math.sign(stops.indexOf(to) - stops.indexOf(stop));
      return [...buses.values()].find((bus) => bus.up && !bus.track && bus.at === stop && bus.dir === way && bus.wait > 0.3);
    },
    has: (bus) => [...buses.values()].includes(bus),
    cars: () => [...buses.values()],
    clear() {
      buses.clear();
      checked = '';
      lines = [];
    },
    // me: 놀이 중이면 나, on: 보여줄지, away: 카메라 거리, still: 움직이지 않을지, others: 같은 차도를 달리는 짐차들
    update({ me, on, away, seconds, still, others }) {
      if (!on) {
        cars.hide();
        return;
      }
      check();
      cars.clear();
      const k = 1 + (Math.max(1, (away / HOME_LOOK.grow) ** HOME_LOOK.power) - 1) * HAUL.far;
      const live = new Set();
      const running = lines.filter((line) => line.running);
      const all = [...buses.values(), ...others].filter(({ up }) => up);
      running.forEach((line) => {
        let turn = 0;
        line.stops.forEach((stop) => {
          for (let i = 0; i < busesIn(stop); i += 1) {
            const key = `${stop.no}.${i}`;
            live.add(key);
            if (!buses.has(key)) buses.set(key, { stop, at: null, to: null, dir: 1, track: null, s: 0, pace: 0, wait: 1.5 + turn, row: 9, lane: HAUL.lane, spun: 0, up: null, way: null });
            const bus = buses.get(key);
            if (!line.stops.includes(bus.at) || (bus.track && !line.stops.includes(bus.to))) park(bus, line.stops[turn % line.stops.length]); // 새로 들였거나 있던 정류장이 없어졌다.
            turn += 1;
            if (!bus.up) continue;
            bus.stop = stop;
            if (!still) drive(bus, line, { me, seconds, all });
            if (away < HOME_LOOK.grow * 4) show(bus, seconds, k);
          }
        });
      });
      [...buses.keys()].forEach((key) => { if (!live.has(key)) buses.delete(key); });
      cars.show();
    },
  };
}
