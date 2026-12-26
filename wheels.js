// 땅에서 타는 바퀴: 자전거와 자동차, 포크레인의 모형, 바퀴 굴리기, 비탈에 맞춰 기울이기
//
// 빠르기와 앉는 자리는 rides.js의 RIDES(path: 'land'), 모는 느낌은 life.js의 drive에 있다.
// 배나 하늘 탈것과 달리 저마다 한 대씩 따로 가진다(game.bike, game.car, game.digger).

// 여기 숫자를 바꾸면 느낌이 달라진다.
const WHEELS = {
  gear: 3.4, // 자전거 바퀴가 이만큼 돌 때 페달이 한 번 돈다.
  steer: 0.5, // 앞바퀴가 꺾이는 정도(라디안)
  lean: 0.24, // 자전거가 도는 쪽으로 눕는 정도(라디안)
  rest: 0.13, // 세워둔 자전거가 받침대 쪽으로 기운 정도(라디안)
  beam: 0.3, // 밤에 전조등이 땅을 비추는 밝기
};

/* ---------- 모형. 사람 키가 1, 바퀴가 땅에 닿는 높이가 원점, 앞쪽이 +Z ---------- */

const [TIRE, STEEL, LEATHER] = ['#33302e', '#cfd6da', '#a8642f'];
// 옆으로 누운 원판. 바퀴처럼 X축을 따라 돈다.
const disc = (kit, r, wide, color, x = 0, y = 0, z = 0, around = 18) => kit.add(new THREE.CylinderGeometry(r, r, wide, around).rotateZ(Math.PI / 2), color, x, y, z);
const hoop = (kit, r, thick, color, x = 0) => kit.add(new THREE.TorusGeometry(r, thick, 6, 22).rotateY(Math.PI / 2), color, x, 0, 0);
// 옆모습 [z, y] 점들을 옆으로 두껍게 뽑은 것
function sideCut(kit, points, wide, x, color, bevel = 0.03) {
  const shape = new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(z, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: wide - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 10 });
  kit.add(geometry.translate(0, 0, bevel - wide / 2).rotateY(-Math.PI / 2), color, x);
}

const BIKE = { r: 0.27, back: -0.42, front: 0.44, head: [0, 0.62, 0.3], wood: '#b9793f', deep: '#8a5a30', mint: '#5fae9c' };
function bikeFrame(kit) {
  const { r, back, wood, deep, mint } = BIKE;
  const [crank, post, neck] = [[0, 0.29, 0], [0, 0.56, -0.14], [0, 0.6, 0.29]];
  kit.beam(post, neck, 0.042, wood);
  kit.beam(crank, [0, 0.5, 0.31], 0.046, wood);
  kit.beam(crank, [0, 0.62, -0.16], 0.04, wood);
  [-0.045, 0.045].forEach((x) => {
    kit.beam([x, r, back], [x * 0.6, 0.29, 0], 0.026, deep);
    kit.beam([x, r, back], [x * 0.6, 0.53, -0.13], 0.026, deep);
  });
  // 안장
  kit.add(new THREE.SphereGeometry(0.1, 10, 7).scale(0.85, 0.42, 1.15), LEATHER, 0, 0.635, -0.17);
  kit.add(new THREE.SphereGeometry(0.06, 8, 6).scale(0.7, 0.5, 1.5), LEATHER, 0, 0.632, -0.07);
  // 흙받이와 짐받이, 그 위의 담요
  for (let i = 0; i < 7; i += 1) {
    const [a, b] = [i, i + 1].map((n) => 0.5 + n * 0.32);
    kit.beam([0, r + Math.sin(a) * 0.32, back - Math.cos(a) * 0.32], [0, r + Math.sin(b) * 0.32, back - Math.cos(b) * 0.32], 0.05, mint);
  }
  kit.box(0.17, 0.025, 0.28, 0, 0.6, -0.45, wood);
  kit.beam([0.07, 0.6, -0.5], [0.05, r, back], 0.02, deep);
  kit.beam([-0.07, 0.6, -0.5], [-0.05, r, back], 0.02, deep);
  kit.add(new THREE.CylinderGeometry(0.07, 0.07, 0.24, 10).rotateZ(Math.PI / 2), (x) => (Math.abs(x) > 0.075 ? '#f1e4cb' : '#c8553d'), 0, 0.685, -0.45);
}
// 손잡이, 앞 포크, 꽃 바구니. 목(head)을 축으로 함께 돈다.
function bikeFront(kit) {
  const { r, front, head, wood, deep } = BIKE;
  const [y, z] = [-head[1], -head[2]];
  [-0.045, 0.045].forEach((x) => kit.beam([x, y + r, z + front], [x, 0.02, 0.01], 0.028, deep));
  kit.beam([0, -0.14, 0.03], [0, 0.17, -0.03], 0.045, wood);
  // 뒤로 굽은 손잡이
  [-1, 1].forEach((side) => {
    kit.beam([0, 0.165, -0.03], [side * 0.15, 0.19, -0.02], 0.03, STEEL);
    kit.beam([side * 0.15, 0.19, -0.02], [side * 0.165, 0.185, -0.13], 0.03, STEEL);
    kit.beam([side * 0.165, 0.187, -0.09], [side * 0.168, 0.184, -0.18], 0.044, LEATHER);
  });
  kit.ball(0.032, 0.07, 0.215, -0.02, '#f0c65c', 8); // 종
  // 바구니
  const [by, bz] = [0.0, 0.19];
  kit.add(new THREE.CylinderGeometry(0.15, 0.115, 0.17, 10, 3, true).scale(1, 1, 0.8), (x, h) => (Math.abs(h) < 0.03 ? '#c1914f' : '#dcb878'), 0, by + 0.085, bz);
  kit.add(new THREE.CylinderGeometry(0.148, 0.115, 0.165, 10, 1, true).scale(-1, 1, 0.8), '#b08347', 0, by + 0.085, bz);
  kit.add(new THREE.CylinderGeometry(0.135, 0.115, 0.1, 10).scale(1, 1, 0.8), '#6f9a4f', 0, by + 0.06, bz);
  kit.add(new THREE.TorusGeometry(0.15, 0.014, 5, 14).rotateX(Math.PI / 2).scale(1, 1, 0.8), '#a9763f', 0, by + 0.17, bz);
  [[0, 0, '#f2c33d'], [0.075, 0.03, '#f4f0e6'], [-0.07, 0.035, '#e2574c'], [0.03, -0.055, '#e98fb0'], [-0.05, -0.04, '#f4f0e6'], [0.09, -0.035, '#f2c33d'], [-0.005, 0.07, '#e98fb0']].forEach(([x, d, color], i) => {
    kit.ball(0.034, x, by + 0.185 + (i % 3) * 0.014, bz + d, color, 7);
  });
}
function bikeWheel(kit) {
  const { r, wood } = BIKE;
  hoop(kit, r - 0.018, 0.02, TIRE);
  hoop(kit, r - 0.045, 0.014, wood);
  for (let i = 0; i < 5; i += 1) {
    const [y, z] = [Math.sin(i * 0.628) * (r - 0.045), Math.cos(i * 0.628) * (r - 0.045)];
    kit.beam([0, -y, -z], [0, y, z], 0.011, '#e4e2da');
  }
  disc(kit, 0.032, 0.1, STEEL, 0, 0, 0, 9);
}
function bikeCrank(kit) {
  disc(kit, 0.062, 0.02, STEEL, 0.036, 0, 0, 12);
  [-1, 1].forEach((side) => {
    kit.beam([side * 0.05, 0, 0], [side * 0.06, side * 0.085, 0], 0.022, '#8d959b');
    kit.box(0.075, 0.022, 0.07, side * 0.095, side * 0.085 - 0.011, 0, TIRE);
  });
}

const CAR = { r: 0.25, axle: 0.74, wide: 0.5, mint: '#7fc4b2', deep: '#5fa594', cream: '#f5ecd6', dark: '#3a3f45' };
function carBody(kit) {
  const { r, axle, wide, mint, deep, cream, dark } = CAR;
  // 앞 덮개와 뒤 몸통
  sideCut(kit, [[0.24, 0.2], [0.24, 0.6], [0.5, 0.605], [0.86, 0.57], [1.05, 0.5], [1.11, 0.4], [1.11, 0.22]], 0.74, 0, mint, 0.05);
  sideCut(kit, [[-0.5, 0.2], [-0.5, 0.6], [-0.74, 0.59], [-1, 0.5], [-1.12, 0.37], [-1.12, 0.22]], 0.8, 0, mint, 0.05);
  // 문과 바닥
  kit.box(0.76, 0.06, 0.9, 0, 0.19, -0.1, dark);
  [-1, 1].forEach((side) => {
    kit.box(0.06, 0.36, 0.82, side * 0.38, 0.2, -0.12, mint);
    kit.box(0.075, 0.03, 0.84, side * 0.38, 0.555, -0.12, cream);
    kit.box(0.012, 0.29, 0.012, side * 0.413, 0.24, 0.16, deep);
    kit.box(0.012, 0.29, 0.012, side * 0.413, 0.24, -0.36, deep);
    kit.box(0.03, 0.02, 0.09, side * 0.42, 0.47, -0.27, STEEL); // 문고리
    kit.box(0.17, 0.035, 0.96, side * wide, 0.19, 0, dark); // 발판
    kit.box(0.02, 0.028, 0.6, side * 0.375, 0.47, 0.64, cream); // 옆줄
  });
  // 바퀴를 덮는 둥근 흙받이
  [-axle, axle].forEach((z) => [-1, 1].forEach((side) => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, r + 0.1, -0.12, Math.PI + 0.12, false);
    shape.absarc(0, 0, r + 0.045, Math.PI + 0.12, -0.12, true);
    const arch = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 14 });
    kit.add(arch.translate(0, 0, -0.09).rotateY(-Math.PI / 2), cream, side * wide, r, z);
  }));
  // 얼굴: 둥근 그릴, 범퍼, 번호판, 전조등 통
  kit.add(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 18).rotateX(Math.PI / 2).scale(1, 0.85, 1), STEEL, 0, 0.41, 1.1);
  kit.add(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 18).rotateX(Math.PI / 2).scale(1, 0.85, 1), dark, 0, 0.41, 1.112);
  [-0.08, -0.027, 0.027, 0.08].forEach((x) => kit.box(0.014, 0.21, 0.02, x, 0.305, 1.13, STEEL));
  kit.add(new THREE.CapsuleGeometry(0.035, 0.94, 3, 8).rotateZ(Math.PI / 2), STEEL, 0, 0.23, 1.17);
  kit.add(new THREE.CapsuleGeometry(0.035, 0.94, 3, 8).rotateZ(Math.PI / 2), STEEL, 0, 0.25, -1.17);
  kit.box(0.24, 0.09, 0.02, 0, 0.29, -1.145, cream);
  [-1, 1].forEach((side) => {
    kit.add(new THREE.SphereGeometry(0.1, 12, 9).scale(1, 1, 1.15), mint, side * 0.29, 0.535, 0.98);
    kit.add(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 14).rotateX(Math.PI / 2), STEEL, side * 0.29, 0.535, 1.06);
    kit.ball(0.035, side * 0.33, 0.42, -1.1, '#d8443a', 8); // 뒷등
  });
  kit.ball(0.026, 0, 0.585, 1.03, '#f0c65c', 8); // 앞 장식
  // 의자
  kit.box(0.68, 0.14, 0.34, 0, 0.23, -0.2, LEATHER);
  kit.add(new THREE.CapsuleGeometry(0.06, 0.58, 3, 8).rotateZ(Math.PI / 2), LEATHER, 0, 0.635, -0.44);
  kit.box(0.7, 0.36, 0.1, 0, 0.28, -0.44, '#bd7a3f');
  kit.box(0.02, 0.35, 0.02, 0, 0.29, -0.385, '#8c5326');
  // 계기판과 앞 유리 틀
  kit.box(0.72, 0.1, 0.05, 0, 0.5, 0.21, LEATHER);
  [0.12, 0.26].forEach((x) => kit.add(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 10).rotateX(Math.PI / 2), cream, x, 0.55, 0.183));
  [-1, 1].forEach((side) => kit.beam([side * 0.35, 0.58, 0.29], [side * 0.33, 0.86, 0.19], 0.028, STEEL));
  kit.beam([-0.33, 0.86, 0.19], [0.33, 0.86, 0.19], 0.028, STEEL);
  kit.beam([-0.35, 0.6, 0.285], [0.35, 0.6, 0.285], 0.024, STEEL);
  // 뒤에 실은 여행 가방과 돗자리
  [-0.2, 0.2].forEach((x) => kit.beam([x, 0.6, -0.62], [x, 0.53, -1.06], 0.025, STEEL));
  kit.within([0, 0.6, -0.8], 0, 1, () => {
    kit.box(0.44, 0.15, 0.26, 0, 0, 0, '#8c5a34');
    [-0.13, 0.13].forEach((x) => kit.box(0.035, 0.158, 0.268, x, -0.002, 0, '#e2bd77'));
    kit.box(0.1, 0.03, 0.03, 0, 0.15, 0, '#5f3a20');
  });
  kit.add(new THREE.CylinderGeometry(0.06, 0.06, 0.46, 10).rotateZ(Math.PI / 2), (x) => (Math.floor(Math.abs(x) * 12) % 2 ? '#f1e4cb' : '#d8574a'), 0, 0.81, -0.8);
}
function carWheel(kit) {
  const { r, cream } = CAR;
  disc(kit, r, 0.13, TIRE);
  [-1, 1].forEach((side) => {
    disc(kit, r * 0.76, 0.012, cream, side * 0.066); // 하얀 띠
    disc(kit, r * 0.58, 0.016, STEEL, side * 0.07);
    for (let i = 0; i < 5; i += 1) kit.box(0.012, 0.035, 0.035, side * 0.08, Math.sin(i * 1.257) * 0.09 - 0.017, Math.cos(i * 1.257) * 0.09, '#8d959b');
    disc(kit, 0.045, 0.03, '#f0c65c', side * 0.074, 0, 0, 10);
  });
}

const DIGGER = { yellow: '#f2b632', deep: '#d3922a', dark: '#3a3f45', grey: '#66707a', turn: 0.42, r: 0.18, half: 0.66 };
// 무한궤도와 그 사이의 몸통. 돌지 않는다.
function diggerTracks(kit) {
  const { dark, r, half } = DIGGER;
  const round = Array.from({ length: 9 }, (_, i) => Math.PI / 2 - (i * Math.PI) / 8);
  const outline = [...round.map((a) => [half + Math.cos(a) * r, r + Math.sin(a) * r]), ...round.map((a) => [-half - Math.cos(a) * r, r - Math.sin(a) * r])];
  [-1, 1].forEach((side) => {
    sideCut(kit, outline, 0.3, side * 0.5, TIRE, 0.015);
    // 궤도의 판
    for (let i = 0; i < 10; i += 1) [0.345, -0.005].forEach((y) => kit.box(0.33, 0.024, 0.07, side * 0.5, y, -half + 0.03 + (i * half * 2 - 0.06) / 9, '#4d4844'));
    for (let i = 1; i < 6; i += 1) [-1, 1].forEach((end) => {
      const a = Math.PI / 2 - (i * Math.PI) / 6;
      kit.add(new THREE.BoxGeometry(0.33, 0.07, 0.024).rotateX(-end * a), '#4d4844', side * 0.5, r + Math.sin(a) * (r + 0.005), end * (half + Math.cos(a) * (r + 0.005)));
    });
  });
  kit.box(0.76, 0.14, 0.86, 0, 0.2, 0, dark);
  kit.tube(0.3, 0.34, 0.1, 0, 0.33, 0, dark, 18);
}
// 궤도 안의 바퀴 한 쌍
function diggerRoller(kit) {
  [-1, 1].forEach((side) => {
    disc(kit, 0.12, 0.03, STEEL, side * 0.655, 0, 0, 14);
    disc(kit, 0.045, 0.05, '#f0c65c', side * 0.66, 0, 0, 8);
    for (let i = 0; i < 4; i += 1) kit.box(0.036, 0.026, 0.026, side * 0.66, Math.sin(i * 1.571) * 0.08 - 0.013, Math.cos(i * 1.571) * 0.08, TIRE);
  });
}
// 궤도 위에서 도는 몸통: 엔진 덮개, 균형추, 운전석
function diggerCab(kit) {
  const { yellow, deep, dark } = DIGGER;
  kit.box(1.02, 0.1, 1.34, 0, 0, -0.14, dark);
  sideCut(kit, [[-0.76, 0.1], [-0.76, 0.42], [-0.68, 0.52], [-0.3, 0.52], [-0.24, 0.46], [-0.24, 0.1]], 1, 0, yellow, 0.04);
  sideCut(kit, [[-0.93, 0.04], [-0.93, 0.32], [-0.86, 0.42], [-0.74, 0.42], [-0.74, 0.04]], 0.96, 0, dark, 0.04);
  [-0.6, -0.5, -0.4].forEach((z) => [-1, 1].forEach((side) => kit.box(0.02, 0.24, 0.045, side * 0.505, 0.18, z, dark))); // 바람구멍
  kit.tube(0.032, 0.036, 0.26, -0.32, 0.5, -0.6, dark, 9); // 굴뚝
  kit.box(0.34, 0.012, 0.06, 0, 0.525, -0.5, deep);
  // 왼팔 옆의 낮은 덮개
  sideCut(kit, [[-0.24, 0.1], [-0.24, 0.3], [0.2, 0.26], [0.3, 0.1]], 0.36, -0.32, yellow, 0.03);
  // 운전석: 의자, 계기판, 지붕을 받치는 기둥
  kit.box(0.34, 0.14, 0.32, 0.24, 0.1, -0.02, LEATHER);
  kit.box(0.34, 0.34, 0.08, 0.24, 0.2, -0.19, '#bd7a3f');
  kit.box(0.46, 0.2, 0.08, 0.24, 0.1, 0.45, yellow);
  [0.1, 0.38].forEach((x) => {
    kit.beam([x, 0.12, 0.34], [x, 0.4, 0.27], 0.022, STEEL);
    kit.ball(0.03, x, 0.41, 0.268, TIRE, 8);
  });
  [[0.02, 0.47], [0.47, 0.47], [0.02, -0.24], [0.47, -0.24]].forEach(([x, z]) => kit.beam([x, 0.1, z], [x, 1.12, z > 0 ? z - 0.05 : z], 0.036, deep));
  kit.box(0.56, 0.05, 0.84, 0.245, 1.12, 0.1, yellow);
  kit.box(0.6, 0.02, 0.88, 0.245, 1.108, 0.1, deep);
  kit.tube(0.05, 0.055, 0.07, 0.245, 1.17, -0.1, '#e8743c', 10); // 번쩍이는 등
}
// 팔의 첫 마디. 뿌리가 원점이고 앞(+Z)으로 뻗는다.
function diggerBoom(kit) {
  const { yellow, deep, grey } = DIGGER;
  kit.beam([0, 0, 0], [0, 0.56, 0.42], 0.15, yellow);
  kit.beam([0, 0.52, 0.38], [0, 0.72, 1.04], 0.13, yellow);
  disc(kit, 0.1, 0.2, deep, 0, 0, 0, 12);
  disc(kit, 0.095, 0.17, deep, 0, 0.54, 0.4, 12);
  [-0.1, 0.1].forEach((x) => {
    kit.beam([x, -0.06, 0.16], [x, 0.24, 0.34], 0.055, grey);
    kit.beam([x, 0.2, 0.31], [x, 0.5, 0.5], 0.03, STEEL);
  });
  kit.beam([0, 0.72, 0.42], [0, 0.86, 0.8], 0.055, grey);
  kit.beam([0, 0.84, 0.76], [0, 0.87, 0.95], 0.03, STEEL);
}
function diggerStick(kit) {
  const { yellow, deep } = DIGGER;
  kit.beam([0, 0.17, -0.1], [0, -0.66, 0.1], 0.11, yellow);
  disc(kit, 0.08, 0.17, deep, 0, 0, 0, 12);
  kit.beam([0.02, 0.04, 0.09], [0.02, -0.5, 0.17], 0.035, STEEL);
}
// 흙을 퍼 담는 바가지. 입이 운전석 쪽을 본다.
function diggerBucket(kit) {
  const { grey, dark } = DIGGER;
  sideCut(kit, [[-0.06, 0.03], [0.08, 0.05], [0.2, -0.06], [0.23, -0.2], [0.16, -0.33], [0.02, -0.38], [-0.14, -0.35], [-0.02, -0.18]], 0.52, 0, grey, 0.02);
  kit.add(new THREE.PlaneGeometry(0.46, 0.2).rotateX(Math.PI).rotateX(-0.6), dark, 0, -0.25, -0.092);
  [-0.2, -0.07, 0.07, 0.2].forEach((x) => kit.add(new THREE.ConeGeometry(0.035, 0.12, 5).rotateX(-1.75), STEEL, x, -0.355, -0.18));
  disc(kit, 0.05, 0.2, dark, 0, 0, 0, 10);
}

// piece(모형, { turret 몸통이 도는 자리인지, arm 팔의 마디('boom', 'stick', 'bucket'), at 자리, on 붙을 곳, part 재질, steers 앞바퀴처럼 꺾이는지, rolls 구르는 바퀴의 반지름, pedal 페달인지, helm 운전대인지, leg 세워둘 때만 보이는 받침대인지 })
const WHEEL_MODELS = {
  bike(piece) {
    const { r, back, front, head } = BIKE;
    piece(bikeFrame);
    piece((kit) => kit.beam([0.05, 0.25, -0.1], [0.15, 0.02, -0.16], 0.022, STEEL), { leg: true }); // 받침대
    piece(bikeWheel, { at: [0, r, back], rolls: r });
    piece(bikeCrank, { at: [0, 0.29, 0], pedal: true });
    const neck = piece(bikeFront, { at: head, steers: 1 });
    piece(bikeWheel, { at: [0, r - head[1], front - head[2]], on: neck, rolls: r });
    piece((kit) => {
      kit.add(new THREE.SphereGeometry(0.045, 9, 7), '#ffffff', 0, -0.055, 0.115);
    }, { on: neck, part: 'lamp' });
    piece((kit) => kit.add(lightOn(0.1, 0.55, 2.4), '#ffffff', 0, 0.05, 0.6), { part: 'beam' });
  },
  car(piece) {
    const { r, axle, wide } = CAR;
    piece(carBody);
    [-1, 1].forEach((side) => piece(carWheel, { at: [side * wide, r, -axle], rolls: r }));
    [-1, 1].forEach((side) => piece(carWheel, { at: [side * wide, r, axle], steers: 1, rolls: r }));
    // 운전대
    piece((kit) => {
      kit.add(new THREE.TorusGeometry(0.105, 0.014, 6, 18), '#5f3a20');
      kit.beam([-0.1, 0, 0], [0.1, 0, 0], 0.018, STEEL);
      kit.beam([0, 0, 0], [0, -0.1, 0], 0.018, STEEL);
      kit.ball(0.024, 0, 0, 0, '#f0c65c', 8);
      kit.add(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 6).rotateX(Math.PI / 2), TIRE, 0, 0, 0.08);
    }, { at: [0.19, 0.625, 0.07], tilt: 0.45, helm: true });
    piece((kit) => [-1, 1].forEach((side) => kit.add(new THREE.CircleGeometry(0.082, 16), '#ffffff', side * 0.29, 0.535, 1.077)), { part: 'lamp' });
    piece((kit) => {
      kit.add(new THREE.PlaneGeometry(0.67, 0.29).rotateX(-0.343), '#d8f2fa', 0, 0.725, 0.24);
    }, { part: 'glass' });
    piece((kit) => [-1, 1].forEach((side) => kit.add(lightOn(0.12, 1, 4.6), '#ffffff', side * 0.29, 0.06, 1.2)), { part: 'beam' });
  },
  digger(piece) {
    const { turn, r, half } = DIGGER;
    piece(diggerTracks);
    [-half, 0, half].forEach((z) => piece(diggerRoller, { at: [0, r, z], rolls: r }));
    const cab = piece(diggerCab, { at: [0, turn, 0], turret: true });
    const boom = piece(diggerBoom, { at: [-0.24, 0.24, 0.38], on: cab, arm: 'boom' });
    const stick = piece(diggerStick, { at: [0, 0.72, 1.04], on: boom, arm: 'stick' });
    piece(diggerBucket, { at: [0, -0.66, 0.1], on: stick, arm: 'bucket' });
    piece((kit) => [0.08, 0.42].forEach((x) => kit.add(new THREE.CircleGeometry(0.045, 12), '#ffffff', x, 1.085, 0.545)), { on: cab, part: 'lamp' });
    piece((kit) => kit.add(new THREE.PlaneGeometry(0.42, 0.62).rotateX(-0.05), '#d8f2fa', 0.245, 0.76, 0.46), { on: cab, part: 'glass' });
    piece((kit) => [-1, 1].forEach((side) => kit.add(lightOn(0.12, 1, 4.6), '#ffffff', side * 0.29, 0.06, 1.2)), { part: 'beam' });
  },
};
// 전조등이 땅에 비추는 빛. 멀어질수록 넓어지고 흐려진다(흐려지는 것은 색으로 정한다).
function lightOn(near, wide, long) {
  const shape = new THREE.PlaneGeometry(1, long, 6, 8).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0, long / 2);
  const { position } = shape.attributes;
  for (let i = 0; i < position.count; i += 1) position.setX(i, position.getX(i) * 2 * mix(near, wide, position.getZ(i) / long));
  return shape;
}

function buildWheels({ scene, mergeGeometries, paint, glass, heightAt }) {
  const lamps = new THREE.MeshBasicMaterial({ color: '#e8e4d6' }); // 낮에는 뿌연 유리, 밤에는 불빛
  const [DULL, LIT] = [new THREE.Color('#e8e4d6'), new THREE.Color(LAMP)];
  const beam = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
  Object.assign(glass, { transparent: true, opacity: 0.3, depthWrite: false, roughness: 0.15, side: THREE.DoubleSide });
  const models = Object.fromEntries(Object.entries(WHEEL_MODELS).map(([kind, make]) => {
    const object = new THREE.Group();
    object.visible = false;
    scene.add(object);
    const model = { object, pieces: [], steers: [], rolls: [], pedal: null, helm: null, leg: null, beam: null, turret: null, arm: {}, built: 1, turned: 0, pitch: 0, roll: 0 };
    make((shape, { at = [0, 0, 0], on = object, part, steers, rolls, pedal, helm, leg, tilt, turret, arm } = {}) => {
      const kit = landmarkKit(THREE);
      shape(kit);
      const mesh = new THREE.Mesh(mergeGeometries(kit.parts), { lamp: lamps, glass, beam }[part] || paint);
      Object.assign(mesh, { castShadow: !part, receiveShadow: !part });
      const joint = new THREE.Group();
      joint.position.set(...at);
      if (tilt) joint.rotation.x = tilt;
      joint.add(mesh);
      on.add(joint);
      if (part === 'beam') {
        // 가운데가 밝고 가장자리와 먼 쪽이 어둡다.
        const { position, color } = mesh.geometry.attributes;
        const { heavy } = RIDES[kind]; // 전조등이 둘
        const middle = heavy ? 0.29 : 0;
        for (let i = 0; i < position.count; i += 1) {
          const [x, z] = [Math.abs(position.getX(i)) - middle, position.getZ(i)];
          const [near, long] = heavy ? [1.2, 4.6] : [0.6, 2.4];
          const k = clamp01((z - near) / long);
          const light = (1 - k) ** 1.5 * clamp01(1 - (Math.abs(x) / mix(0.13, heavy ? 1 : 0.55, k)) ** 2);
          color.setXYZ(i, light, light * 0.86, light * 0.58);
        }
        model.beam = mesh;
        return joint;
      }
      if (steers) model.steers.push(joint);
      if (rolls) model.rolls.push({ mesh, r: rolls });
      if (pedal) model.pedal = mesh;
      if (helm) model.helm = mesh;
      if (leg) model.leg = mesh;
      if (turret) {
        model.turret = joint;
        model.perch = new THREE.Object3D();
        model.perch.position.y = -at[1];
        joint.add(model.perch);
      }
      if (arm) model.arm[arm] = joint;
      model.pieces.push(joint);
      return joint;
    });
    return [kind, model];
  }));

  const [side, probe] = [new THREE.Vector3(), new THREE.Vector3()];
  const basis = new THREE.Matrix4();
  const lay = new THREE.Quaternion();
  const tilt = new THREE.Euler();
  // up에서 way 쪽으로 far(사람 키의 몇 배)만큼 간 땅의 높이. 바다면 without
  const highAt = (up, way, far, without) => heightAt(probe.copy(up).addScaledVector(way, (far * BODY) / RADIUS).normalize()) || without;
  return {
    objectOf: (kind) => models[kind].object,
    seatOf: (kind) => models[kind].perch || models[kind].object, // 사람이 앉은 부분. 포크레인은 몸통이 따로 돈다. 원점은 둘 다 땅이다.
    pedal: () => models.bike.turned / WHEELS.gear, // 페달이 돈 각도
    show(kind, visible) { models[kind].object.visible = visible; },
    // 0이면 아무것도 없고 1이면 다 만든 것
    build(kind, k) {
      const { pieces } = models[kind];
      models[kind].built = k;
      pieces.forEach((joint, i) => {
        const size = ease(i / pieces.length, (i + 1) / pieces.length, k);
        joint.visible = size > 0;
        joint.scale.setScalar(Math.max(size, 0.001));
      });
    },
    // ground: 지구 중심에서 바퀴 밑까지, moved: 움직인 거리(사람 키의 몇 배), steer: 도는 쪽(-1~1, 왼쪽이 +), pace: 빠른 정도(0~1), rest: 세워두었는지, hung: 헬리콥터에 매달렸는지, night: 밤이면 1
    // dig: 포크레인이 한 바퀴 돌며 미는 중이면 얼마나 돌았는지(0~1)
    place({ kind, up, way, ground, scale, moved = 0, steer = 0, pace = 0, rest, hung, night, seconds, dig = 0 }) {
      const model = models[kind];
      const { object } = model;
      side.crossVectors(up, way).normalize();
      // 앞뒤와 양옆 땅의 높이에 맞춰 기울인다. 멀리서 크게 그릴 때는 그대로 세운다.
      let [pitch, roll] = [0, 0];
      if (!hung && scale < BODY * 1.6) {
        const [long, wide] = RIDES[kind].heavy ? [0.8, 0.5] : [0.42, 0];
        pitch = Math.atan((highAt(up, way, -long, ground) - highAt(up, way, long, ground)) / (2 * long * BODY));
        if (wide) roll = Math.atan((highAt(up, side, wide, ground) - highAt(up, side, -wide, ground)) / (2 * wide * BODY));
      }
      model.pitch += (pitch - model.pitch) * follow(12, seconds);
      model.roll += (roll - model.roll) * follow(12, seconds);
      const lean = kind === 'bike' ? (rest && !hung && WHEELS.rest) || -steer * pace * WHEELS.lean : steer * pace * 0.05;
      object.position.copy(up).multiplyScalar(ground);
      object.quaternion.setFromRotationMatrix(basis.makeBasis(side, up, way));
      object.quaternion.multiply(lay.setFromEuler(tilt.set(model.pitch, 0, model.roll + lean)));
      object.scale.setScalar(scale);
      model.steers.forEach((joint) => { joint.rotation.y = rest && kind === 'bike' ? 0.35 : steer * WHEELS.steer; });
      model.rolls.forEach(({ mesh, r }) => { mesh.rotation.x += moved / r; });
      if (model.helm) model.helm.rotation.z = steer * 1.5;
      if (model.turret) {
        // 팔을 내리고 한 바퀴 돈다. 타고 다닐 때는 바가지를 낮게 들고, 세워두면 땅에 내려놓는다.
        const low = Math.max(ease(0, 0.12, dig) * (1 - ease(0.88, 1, dig)), rest && !hung ? 0.8 : 0.35);
        model.low = (model.low ?? low) + (low - (model.low ?? low)) * follow(9, seconds);
        model.turret.rotation.y = Math.PI * 2 * ease(0.1, 0.9, dig);
        const { boom, stick, bucket } = model.arm;
        boom.rotation.x = 0.3 * model.low - 0.04;
        stick.rotation.x = -0.24 * model.low + 0.05;
        bucket.rotation.x = 0.35 * (dig ? Math.sin(dig * 40) * 0.35 : 0) - 0.1;
      }
      if (model.leg) model.leg.visible = Boolean(rest) && !hung;
      if (model.pedal) {
        model.turned += moved / BIKE.r;
        model.pedal.rotation.x = model.turned / WHEELS.gear;
      }
      lamps.color.copy(DULL).lerp(LIT, night);
      beam.opacity = WHEELS.beam * night;
      model.beam.visible = !rest && model.built === 1 && night > 0.05;
      object.updateMatrixWorld();
    },
  };
}
