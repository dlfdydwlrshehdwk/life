// 들판의 동물: 종류와 모형, 돌아다니기, 사람을 대하는 태도, 길들인 내 말
// 잡거나 길들일 때 몇 번 휘두르고 무엇이 나오는지는 nature.js의 GATHER에, 어느 고장에 무엇이 사는지는 lands.js에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리는 사람 키의 몇 배
const HERD_LOOK = {
  most: 10, // 내 둘레에 한꺼번에 있는 동물 수
  every: 0.5, // 이 시간(초)마다 한 마리가 나타날지 정한다.
  from: 16, // 이만큼 떨어진 곳부터
  to: 36, // 이만큼 떨어진 곳까지에서 나타난다.
  gone: 46, // 이보다 멀어지면 사라진다.
  home: 0.35, // 나타날 자리가 이름난 고장이 아니면, 나와 그 자리 사이의 이만큼에서 어느 고장인지 본다. 그래야 작은 고장에 서 있어도 그곳의 동물이 주로 나온다.
  isle: 2, // 가까운 작은 섬에 종류마다 사는 수
  crowd: { deer: 3, antelope: 3, horse: 3 }, // 이름난 고장이나 초원이 아니면 종류마다 한꺼번에 이만큼까지만 나타난다.
  scare: 9, // 한 마리가 맞으면 이 안에 있는 동물이 같이 놀란다.
  bolt: 1.5, // 놀라서 달아나는 시간(초)
};
// calm: 사람이 다가가도 달아나지 않는다. 맞으면 그때 잠깐 달아난다. 없으면 겁이 많아서 다가가기만 해도 달아난다.
// notice: 이만큼 다가가면 알아챈다, run: 다가갔을 때 달아나는 빠르기(사람은 3.7로 걷는다), bolt: 맞고 놀라서 달아나는 빠르기, curious: 알아채면 나를 바라본다, stroll: 어슬렁거리는 빠르기, girth: 몸 둘레, tall: 키, stride: 다리를 젓는 빠르기, nod: 풀을 뜯을 때 고개를 숙이는 정도, herd: 한꺼번에 나타나는 수(없으면 한 마리)
// 목장에서는 hides: 한 마리가 한 달에 주는 가죽, breeds: 새끼를 낳는 데 걸리는 달, young: 새끼를 부르는 이름
const BEASTS = {
  deer: { name: '사슴', called: '사슴을', notice: 5, run: 3, bolt: 3.4, stroll: 0.7, girth: 0.34, tall: 1.2, stride: 5.6, nod: 1.75, hides: 0.15, breeds: 4, young: '새끼 사슴' },
  antelope: { name: '영양', called: '영양을', notice: 6, run: 3.2, bolt: 3.5, stroll: 0.8, girth: 0.34, tall: 1.2, stride: 5.6, nod: 1.75, hides: 0.15, breeds: 4, young: '새끼 영양' },
  bison: { name: '들소', called: '들소를', calm: true, notice: 3, bolt: 4.6, stroll: 0.5, girth: 0.52, tall: 1.2, stride: 4.4, nod: 0.5, herd: 2, hides: 0.35, breeds: 6, young: '새끼 들소' },
  cow: { name: '소', called: '소를', calm: true, notice: 3, bolt: 4.3, stroll: 0.45, girth: 0.46, tall: 1, stride: 4.8, nod: 1.1, herd: 3, hides: 0.25, breeds: 5, young: '송아지' },
  pig: { name: '돼지', called: '돼지를', calm: true, notice: 3, bolt: 4.2, stroll: 0.6, girth: 0.34, tall: 0.65, stride: 9, nod: 0.75, herd: 3, hides: 0.18, breeds: 3, young: '새끼 돼지' },
  horse: { name: '야생마', called: '말을', calm: true, curious: true, notice: 4.5, bolt: 5, stroll: 0.8, girth: 0.42, tall: 1.5, stride: 4.2, nod: 1.75 },
};
// 내 말. speed: 타고 달리는 빠르기(초원마다 조금씩 다르다. lands.js의 swift), seat: 앉는 높이, loaf: 세워두면 이 안에서 풀을 뜯으며 어슬렁거린다, hear: 묶은 동물이 이보다 멀면 못 따라온다, ship: 배에 탈 때 이 안에 있으면 같이 싣는다.
const HORSE = { speed: 8, seat: 0.56, loaf: 1.8, hear: 40, ship: 16 };

/* ---------- 모형. 사람 키가 1, 발바닥이 원점, 앞쪽이 +Z ---------- */

// neck: 고개를 숙이는 축, hips: 다리가 붙은 곳 [옆, 높이, 앞뒤], body·head·leg: 조각. head는 neck이, leg는 hips가 원점이다.
const roundPart = (kit, wide, high, long, x, y, z, color, tilt = 0) => kit.add(new THREE.SphereGeometry(0.5, 9, 7).scale(wide, high, long).rotateX(tilt).toNonIndexed(), color, x, y, z);
const pillar = (kit, from, to, thick, thin, color) => {
  const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
  const way = b.sub(a);
  const shape = new THREE.CylinderGeometry(thin, thick, way.length(), 7).translate(0, way.length() / 2, 0);
  shape.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize()));
  kit.add(shape, color, ...from);
};
const eyes = (kit, x, y, z) => [-1, 1].forEach((side) => kit.ball(0.02, side * x, y, z, '#201815', 5));
const ears = (kit, x, y, z, color, out = 0.09) => [-1, 1].forEach((side) => pillar(kit, [side * x, y, z], [side * (x + out), y + 0.11, z - 0.02], 0.035, 0.006, color));
const legOf = (long, thick, color, hoof) => (kit) => {
  pillar(kit, [0, 0.03, 0], [0, -long * 0.52, 0.015], thick * 1.5, thick, color);
  pillar(kit, [0, -long * 0.48, 0.015], [0, -long + 0.05, 0], thick, thick * 0.8, color);
  kit.box(thick * 2.3, 0.07, thick * 2.6, 0, -long, 0.01, hoof);
};
// 몸 전체의 자리(x, y, z)로 색을 정하는 둥근 덩어리. color는 색 하나, 또는 (x, y, z) → 색
const dyedPart = (kit, wide, high, long, x, y, z, color) => kit.add(new THREE.SphereGeometry(0.5, 14, 10).scale(wide, high, long).toNonIndexed(), typeof color === 'function' ? (a, b, c) => color(a + x, b + y, c + z) : color, x, y, z);
// 목에 거는 줄과 방울
const bellOn = (kit) => {
  kit.add(new THREE.TorusGeometry(0.125, 0.016, 5, 12).scale(1, 1.2, 1).rotateX(-0.75), '#7a3b26', 0, 0, 0.09);
  kit.tube(0.028, 0.05, 0.085, 0, -0.22, 0.17, '#e8b84a', 8);
};
// 소의 뿔. 한쪽을 만들어 양쪽에 쓴다. [옆, 높이, 앞뒤, 굵기]를 이은 것
const HORNS = {
  short: [[0.06, 0.18, 0.23, 0.028], [0.15, 0.22, 0.24, 0.021], [0.18, 0.31, 0.28, 0.005]],
  wide: [[0.06, 0.17, 0.22, 0.035], [0.3, 0.2, 0.2, 0.031], [0.5, 0.25, 0.24, 0.023], [0.62, 0.4, 0.26, 0.005]], // 롱혼
  curl: [[0.06, 0.18, 0.22, 0.031], [0.25, 0.18, 0.24, 0.026], [0.36, 0.28, 0.27, 0.018], [0.38, 0.41, 0.24, 0.005]], // 하일랜드
  tower: [[0.05, 0.17, 0.2, 0.05], [0.22, 0.35, 0.15, 0.047], [0.31, 0.63, 0.11, 0.035], [0.22, 0.9, 0.12, 0.006]], // 앙콜레
};
// 소. coat: 털빛 또는 (x, y, z) → 색, face: 얼굴, legs: 다리, muzzle: 주둥이, horn: 뿔(HORNS), hump: 어깨에 혹과 늘어진 목살이 있는지, udder: 젖, bell: 방울, shaggy: 긴 털
const cowOf = ({ coat, face, legs, muzzle = '#e3b9a2', tuft = '#3a2a20', horn = 'short', hump, udder, bell, shaggy }) => ({
  neck: [0, 0.68, 0.36],
  hips: [[-0.13, 0.36, 0.28], [0.13, 0.36, 0.28], [-0.13, 0.36, -0.32], [0.13, 0.36, -0.32]],
  body(kit) {
    dyedPart(kit, 0.47, 0.51, 0.96, 0, 0.57, -0.02, coat);
    dyedPart(kit, 0.45, 0.45, 0.42, 0, 0.615, -0.27, coat);
    dyedPart(kit, 0.43, 0.5, 0.42, 0, 0.59, 0.23, coat);
    pillar(kit, [0, 0.77, -0.44], [0, 0.38, -0.53], 0.024, 0.014, legs);
    kit.ball(0.04, 0, 0.35, -0.535, tuft, 6);
    if (udder) roundPart(kit, 0.21, 0.15, 0.22, 0, 0.34, -0.2, '#f0b3a6');
    if (hump) {
      roundPart(kit, 0.18, 0.28, 0.3, 0, 0.82, 0.19, face, -0.35);
      roundPart(kit, 0.05, 0.3, 0.34, 0, 0.44, 0.36, legs, 0.3);
    }
    // 배 아래로 늘어진 긴 털
    if (shaggy) for (let i = 0; i < 15; i += 1) [-1, 1].forEach((side) => pillar(kit, [side * 0.2, 0.58, -0.4 + i * 0.056], [side * (0.2 + 0.02 * (i % 2)), 0.2 + 0.05 * (i % 3), -0.41 + i * 0.056], 0.05, 0.012, i % 2 ? legs : face));
  },
  head(kit) {
    roundPart(kit, 0.3, 0.36, 0.3, 0, -0.01, 0, face);
    pillar(kit, [0, -0.01, 0.02], [0, 0.07, 0.24], 0.145, 0.11, face);
    roundPart(kit, 0.23, 0.23, 0.26, 0, 0.09, 0.27, face);
    pillar(kit, [0, 0.07, 0.31], [0, -0.02, 0.47], 0.096, 0.08, face);
    roundPart(kit, 0.175, 0.135, 0.12, 0, -0.025, 0.49, muzzle);
    [-1, 1].forEach((side) => {
      kit.ball(0.015, side * 0.038, -0.01, 0.547, '#5a3a32', 5);
      pillar(kit, [side * 0.09, 0.13, 0.22], [side * (hump ? 0.18 : 0.24), hump ? -0.03 : 0.11, 0.19], 0.052, 0.016, legs);
      HORNS[horn]?.slice(1).forEach(([x, y, z, thin], i) => {
        const [a, b, c, thick] = HORNS[horn][i];
        pillar(kit, [side * a, b, c], [side * x, y, z], thick, thin, i ? '#a89878' : '#e2d5b6');
      });
    });
    eyes(kit, 0.1, 0.12, 0.34);
    if (bell) bellOn(kit);
    // 눈을 덮는 앞머리
    if (shaggy) [-0.07, -0.025, 0.025, 0.07].forEach((x, i) => pillar(kit, [x, 0.19, 0.25], [x * 1.3, 0.03 + 0.03 * (i % 2), 0.41], 0.034, 0.012, i % 2 ? legs : face));
  },
  leg: legOf(0.36, 0.047, legs, '#2b211c'),
});
// 둥근 얼룩 [가운데 자리, 반지름]들 안이면 그 색
const patched = (spots, inside, outside) => (x, y, z) => (spots.some(([a, b, c, r]) => Math.hypot(x - a, y - b, z - c) < r) ? inside : outside);
const COW_SPOTS = [[0.23, 0.68, 0.26, 0.18], [0.23, 0.56, -0.12, 0.15], [0.21, 0.7, -0.4, 0.14], [-0.23, 0.58, 0.32, 0.14], [-0.23, 0.7, 0.02, 0.2], [-0.22, 0.54, -0.38, 0.16], [0, 0.82, -0.12, 0.13]];
// 돼지. coat: 털빛 또는 (x, y, z) → 색
const pigOf = ({ coat, face, legs, snout, droop }) => ({
  neck: [0, 0.37, 0.25],
  hips: [[-0.09, 0.2, 0.2], [0.09, 0.2, 0.2], [-0.09, 0.2, -0.22], [0.09, 0.2, -0.22]],
  body(kit) {
    dyedPart(kit, 0.36, 0.37, 0.72, 0, 0.35, 0, coat);
    dyedPart(kit, 0.35, 0.36, 0.34, 0, 0.36, -0.18, coat);
    kit.add(new THREE.TorusGeometry(0.034, 0.012, 5, 9).rotateY(0.6), legs, 0, 0.45, -0.37); // 도르르 말린 꼬리
  },
  head(kit) {
    roundPart(kit, 0.27, 0.28, 0.3, 0, 0.02, 0.08, face);
    pillar(kit, [0, -0.02, 0.18], [0, -0.035, 0.31], 0.082, 0.07, face);
    pillar(kit, [0, -0.035, 0.305], [0, -0.037, 0.33], 0.076, 0.072, snout);
    [-1, 1].forEach((side) => {
      kit.ball(0.015, side * 0.028, -0.032, 0.328, '#5a2f2c', 5);
      if (droop) pillar(kit, [side * 0.08, 0.12, 0.1], [side * 0.13, 0.05, 0.24], 0.055, 0.012, legs);
      else pillar(kit, [side * 0.075, 0.11, 0.08], [side * 0.11, 0.23, 0.12], 0.05, 0.006, legs);
    });
    eyes(kit, 0.085, 0.07, 0.2);
  },
  leg: legOf(0.2, 0.038, legs, '#4a3630'),
});
// 말. coat: 털빛 또는 (x, y, z) → 색, dark: 엉덩이와 어깨, mane: 갈기와 꼬리, legs: 다리, blaze: 이마의 흰 줄, stripe: 등에 난 검은 줄
const horseOf = ({ coat, dark, mane, tuft, legs, nose, face = coat, blaze, stripe }) => ({
  neck: [0, 0.86, 0.36],
  hips: [[-0.12, 0.58, 0.32], [0.12, 0.58, 0.32], [-0.12, 0.58, -0.34], [0.12, 0.58, -0.34]],
  body(kit) {
    dyedPart(kit, 0.36, 0.42, 0.94, 0, 0.74, 0, coat);
    dyedPart(kit, 0.385, 0.43, 0.42, 0, 0.76, -0.29, dark);
    dyedPart(kit, 0.34, 0.42, 0.36, 0, 0.75, 0.3, dark);
    if (stripe) kit.beam([0, 0.945, 0.24], [0, 0.965, -0.36], 0.05, mane);
    // 꼬리
    pillar(kit, [0, 0.9, -0.47], [0, 0.72, -0.62], 0.035, 0.06, mane);
    pillar(kit, [0, 0.73, -0.615], [0, 0.34, -0.62], 0.06, 0.015, mane);
  },
  head(kit) {
    pillar(kit, [0, -0.1, -0.06], [0, 0.42, 0.2], 0.155, 0.09, face);
    roundPart(kit, 0.18, 0.21, 0.26, 0, 0.47, 0.25, face);
    pillar(kit, [0, 0.45, 0.3], [0, 0.32, 0.5], 0.083, 0.062, face);
    kit.ball(0.072, 0, 0.315, 0.5, nose, 7);
    if (blaze) kit.beam([0, 0.55, 0.33], [0, 0.4, 0.5], 0.045, '#f3e9d6'); // 이마의 흰 줄
    eyes(kit, 0.085, 0.49, 0.31);
    ears(kit, 0.05, 0.55, 0.19, typeof dark === 'function' ? face : dark, 0.025);
    // 갈기
    for (let i = 0; i < 6; i += 1) {
      const k = i / 5;
      kit.box(0.06, 0.17, 0.12, 0, mix(-0.02, 0.44, k), mix(-0.16, 0.1, k), i % 2 ? mane : tuft);
    }
    kit.box(0.06, 0.1, 0.12, 0, 0.55, 0.26, mane);
  },
  leg: legOf(0.58, 0.042, legs, '#2f241d'),
});
const BEAST_MODELS = {
  deer: {
    neck: [0, 0.66, 0.25],
    hips: [[-0.09, 0.44, 0.23], [0.09, 0.44, 0.23], [-0.09, 0.44, -0.25], [0.09, 0.44, -0.25]],
    body(kit) {
      roundPart(kit, 0.27, 0.32, 0.66, 0, 0.57, 0, '#b3743b');
      roundPart(kit, 0.29, 0.33, 0.32, 0, 0.58, -0.2, '#a96b34');
      roundPart(kit, 0.21, 0.2, 0.52, 0, 0.48, 0, '#e6cfa6');
      roundPart(kit, 0.1, 0.14, 0.09, 0, 0.62, -0.36, '#f6eedc', 0.4);
      [[-0.1, 0.68, -0.12], [0.1, 0.69, -0.2], [-0.09, 0.7, 0.04], [0.095, 0.69, 0.02], [-0.11, 0.63, -0.24], [0.11, 0.63, 0.12]].forEach(([x, y, z]) => kit.ball(0.024, x, y, z, '#f3e3c0', 5));
    },
    head(kit) {
      pillar(kit, [0, -0.06, -0.02], [0, 0.3, 0.15], 0.1, 0.065, '#b3743b');
      roundPart(kit, 0.15, 0.16, 0.22, 0, 0.36, 0.18, '#b3743b');
      roundPart(kit, 0.09, 0.09, 0.17, 0, 0.32, 0.3, '#d9b684');
      kit.ball(0.026, 0, 0.335, 0.385, '#2b211c', 5);
      eyes(kit, 0.07, 0.39, 0.22);
      ears(kit, 0.06, 0.41, 0.12, '#a96b34', 0.11);
      // 뿔
      [-1, 1].forEach((side) => {
        kit.beam([side * 0.04, 0.42, 0.12], [side * 0.15, 0.62, 0.04], 0.028, '#7a5a3c');
        kit.beam([side * 0.15, 0.61, 0.04], [side * 0.13, 0.82, 0.1], 0.024, '#8a6a48');
        kit.beam([side * 0.1, 0.53, 0.08], [side * 0.12, 0.62, 0.22], 0.022, '#8a6a48');
        kit.beam([side * 0.15, 0.68, 0.06], [side * 0.26, 0.77, 0.06], 0.02, '#8a6a48');
      });
    },
    leg: legOf(0.44, 0.032, '#a96b34', '#3a2a20'),
  },
  antelope: {
    neck: [0, 0.68, 0.24],
    hips: [[-0.08, 0.46, 0.22], [0.08, 0.46, 0.22], [-0.08, 0.46, -0.24], [0.08, 0.46, -0.24]],
    body(kit) {
      roundPart(kit, 0.25, 0.28, 0.64, 0, 0.6, 0, '#d79a52');
      roundPart(kit, 0.255, 0.13, 0.5, 0, 0.535, 0, '#4a3324');
      roundPart(kit, 0.22, 0.17, 0.5, 0, 0.485, 0, '#f6ecd6');
      roundPart(kit, 0.17, 0.2, 0.1, 0, 0.6, -0.31, '#f6ecd6');
      pillar(kit, [0, 0.68, -0.32], [0, 0.5, -0.39], 0.025, 0.012, '#4a3324');
    },
    head(kit) {
      pillar(kit, [0, -0.06, -0.02], [0, 0.3, 0.13], 0.09, 0.055, '#d79a52');
      roundPart(kit, 0.13, 0.15, 0.2, 0, 0.36, 0.16, '#d79a52');
      roundPart(kit, 0.085, 0.085, 0.16, 0, 0.32, 0.27, '#f6ecd6');
      kit.ball(0.024, 0, 0.33, 0.35, '#2b211c', 5);
      eyes(kit, 0.062, 0.385, 0.2);
      ears(kit, 0.055, 0.4, 0.1, '#d79a52', 0.1);
      // 뒤로 휜 길고 가는 뿔
      [-1, 1].forEach((side) => {
        pillar(kit, [side * 0.035, 0.42, 0.13], [side * 0.075, 0.62, 0.05], 0.024, 0.02, '#3f342c');
        pillar(kit, [side * 0.075, 0.61, 0.053], [side * 0.09, 0.82, 0.03], 0.02, 0.004, '#54463a');
      });
    },
    leg: legOf(0.46, 0.027, '#cf9450', '#2f241d'),
  },
  bison: {
    neck: [0, 0.7, 0.42],
    hips: [[-0.14, 0.38, 0.3], [0.14, 0.38, 0.3], [-0.13, 0.38, -0.32], [0.13, 0.38, -0.32]],
    body(kit) {
      roundPart(kit, 0.42, 0.48, 0.74, 0, 0.6, -0.14, '#7a4e2e');
      roundPart(kit, 0.52, 0.68, 0.58, 0, 0.72, 0.2, '#4f3120'); // 불룩한 어깨
      roundPart(kit, 0.4, 0.34, 0.42, 0, 0.46, 0.26, '#3f2719');
      pillar(kit, [0, 0.66, -0.48], [0, 0.4, -0.55], 0.022, 0.014, '#4f3120');
      kit.ball(0.04, 0, 0.38, -0.55, '#33200f', 5);
    },
    head(kit) {
      roundPart(kit, 0.34, 0.36, 0.34, 0, -0.04, 0.1, '#3f2719');
      roundPart(kit, 0.2, 0.2, 0.26, 0, -0.14, 0.26, '#5a3a26');
      kit.ball(0.034, 0, -0.14, 0.385, '#201815', 5);
      roundPart(kit, 0.12, 0.24, 0.1, 0, -0.26, 0.14, '#33200f'); // 수염
      eyes(kit, 0.135, -0.02, 0.21);
      [-1, 1].forEach((side) => {
        pillar(kit, [side * 0.13, 0.06, 0.1], [side * 0.27, 0.09, 0.12], 0.04, 0.03, '#d9c9a8');
        pillar(kit, [side * 0.265, 0.08, 0.12], [side * 0.3, 0.23, 0.12], 0.03, 0.006, '#8f8270');
      });
    },
    leg: legOf(0.38, 0.045, '#4f3120', '#241812'),
  },
};
// 고장마다 다른 말, 소, 돼지. 이름은 lands.js의 '모습'과 같다.
const HORSE_SPOTS = [[0.18, 0.8, 0.12, 0.17], [0.18, 0.72, -0.28, 0.18], [-0.18, 0.76, 0.3, 0.16], [-0.18, 0.8, -0.1, 0.17], [-0.17, 0.7, -0.42, 0.14], [0, 0.96, -0.3, 0.14]];
Object.assign(BEAST_MODELS, {
  horse: horseOf({ coat: '#a8693a', dark: '#9d6034', mane: '#3a2418', tuft: '#4a2f20', legs: '#8f5830', nose: '#6e4428', blaze: true }), // 카자흐말
  dun: horseOf({ coat: '#d3ae70', dark: '#c79f60', mane: '#3b2c20', tuft: '#54402c', legs: '#6b4c34', nose: '#7a5c40', stripe: true }), // 몽골말: 모랫빛 몸, 등에 검은 줄
  tarpan: horseOf({ coat: '#8d8b88', dark: '#7d7b79', mane: '#2b2826', tuft: '#4a4542', legs: '#4b4745', nose: '#3f3b39', stripe: true }), // 타르판: 쥣빛
  paint: horseOf({ coat: patched(HORSE_SPOTS, '#8a4a2a', '#f4ecdc'), dark: patched(HORSE_SPOTS, '#8a4a2a', '#f4ecdc'), face: '#8a4a2a', mane: '#f1e4cb', tuft: '#5a2f1c', legs: '#efe4d0', nose: '#d9a892', blaze: true }), // 무스탕: 흰 바탕에 큰 얼룩
  bay: horseOf({ coat: '#8a4b2a', dark: '#7c4225', mane: '#1f1815', tuft: '#2f2420', legs: '#2b201b', nose: '#4a2a1c' }), // 조랑말, 서러브레드: 붉은 갈색 몸에 검은 갈기와 다리
  raven: horseOf({ coat: '#34302f', dark: '#2c2928', mane: '#191716', tuft: '#24201f', legs: '#272423', nose: '#4b4442' }), // 프리슬란트말: 온몸이 검다
  snow: horseOf({ coat: '#ece8df', dark: '#e0dbd0', mane: '#f7f4ec', tuft: '#d8d2c6', legs: '#d3cdc1', nose: '#9a908a' }), // 아라비아말, 카마르그말
  gold: horseOf({ coat: '#dba24a', dark: '#d0953f', mane: '#f6ead0', tuft: '#f0dfbd', legs: '#c98f42', nose: '#c58f5a', blaze: true }), // 아할테케, 하플링거: 금빛 몸에 흰 갈기
  dapple: horseOf({ coat: (x, y, z) => (z < -0.05 && scatter(Math.round(x * 13) + Math.round(y * 13) * 7 + Math.round(z * 13) * 3) < 0.72 ? '#f1ebdf' : '#7a4a30'), dark: '#7a4a30', mane: '#33241c', tuft: '#4a3428', legs: '#5e3a27', nose: '#8a6450', blaze: true }), // 아팔루사: 흰 엉덩이에 점무늬
  buckskin: horseOf({ coat: '#dcae5c', dark: '#d2a04c', mane: '#1f1a17', tuft: '#38302a', legs: '#2c2420', nose: '#3a302a' }), // 크리오요: 금빛 몸에 검은 갈기
});
Object.assign(BEAST_MODELS, {
  brown: cowOf({ coat: '#bd7a3c', face: '#b8743a', legs: '#a86a34', muzzle: '#e8c9a4', bell: true }), // 한우, 황소
  black: cowOf({ coat: '#2f2b2c', face: '#35302f', legs: '#282425', muzzle: '#575052', horn: '' }), // 와규, 앵거스
  red: cowOf({ coat: (x, y, z) => (y < 0.4 || (y > 0.76 && z > 0.12) || z > 0.38 ? '#f3e9d8' : '#93432a'), face: '#f3e9d8', legs: '#a14e31', muzzle: '#e9b8a6' }), // 헤리퍼드: 붉은 몸에 흰 얼굴
  spotted: cowOf({ coat: patched(COW_SPOTS, '#2c2a2c', '#f5f1e8'), face: '#2f2c2e', legs: '#ece6da', muzzle: '#eab5a8', horn: '', udder: true }), // 젖소
  white: cowOf({ coat: '#efe6d2', face: '#eee4ce', legs: '#e4d8be', muzzle: '#e8b9a6' }), // 샤롤레, 키아니나
  zebu: cowOf({ coat: '#dcd8cf', face: '#c9c5bd', legs: '#d3cec4', muzzle: '#5a5452', hump: true }), // 흰 혹소: 브라만, 넬로르
  redzebu: cowOf({ coat: '#a2542f', face: '#94492a', legs: '#8a4427', muzzle: '#4e332a', hump: true }), // 붉은 혹소: 기르, 마사이
  longhorn: cowOf({ coat: patched([[0.22, 0.58, 0.2, 0.2], [0.22, 0.62, -0.32, 0.17], [-0.22, 0.62, 0.04, 0.22], [-0.21, 0.56, -0.4, 0.13]], '#a65a2e', '#efe3cd'), face: '#a65a2e', legs: '#e2d3b8', horn: 'wide' }), // 롱혼
  ankole: cowOf({ coat: '#7d3a22', face: '#77361f', legs: '#6c301c', muzzle: '#4a2a20', horn: 'tower' }), // 앙콜레
  shaggy: cowOf({ coat: '#c17a35', face: '#cb8640', legs: '#b36d2c', muzzle: '#e2b896', horn: 'curl', shaggy: true }), // 하일랜드
  pink: pigOf({ coat: '#f2b3a6', face: '#f2b3a6', legs: '#e79d90', snout: '#e58a80' }),
  sooty: pigOf({ coat: '#3a3436', face: '#3f383a', legs: '#322d2f', snout: '#6a5554', droop: true }), // 흑돼지
  banded: pigOf({ coat: (x, y, z) => (z < -0.2 || z > 0.22 ? '#35302f' : '#f3ddd0'), face: '#35302f', legs: '#ecd0c2', snout: '#e8a79c', droop: true }), // 머리와 엉덩이가 검은 돼지
});
// 고삐. 고개를 숙이면 숨긴다.
const reinModel = (kit) => [-1, 1].forEach((side) => kit.beam([side * 0.13, 1.12, 0.1], [side * 0.075, 1.19, 0.84], 0.014, '#5f3a20'));
// 내 말에 얹은 담요와 안장
function saddleModel(kit) {
  const over = (wide, long, color, y) => {
    kit.box(wide, 0.035, long, 0, y, -0.03, color);
    [-1, 1].forEach((side) => kit.beam([side * wide * 0.48, y + 0.015, -0.03], [side * (wide * 0.48 + 0.045), y - 0.2, -0.03], 0.03, color));
  };
  over(0.32, 0.46, '#c8323c', 0.93);
  [-1, 1].forEach((side) => {
    kit.box(0.025, 0.24, 0.46, side * 0.192, 0.7, -0.03, '#c8323c');
    kit.box(0.03, 0.03, 0.47, side * 0.195, 0.7, -0.03, '#f0c65c');
    kit.beam([side * 0.2, 0.88, 0.02], [side * 0.215, 0.6, 0.05], 0.025, '#5f3a20');
    kit.box(0.05, 0.02, 0.11, side * 0.215, 0.57, 0.05, '#a9b4c0'); // 쇠 등자
  });
  kit.box(0.25, 0.07, 0.36, 0, 0.955, -0.03, '#8a4f28');
  kit.box(0.17, 0.1, 0.05, 0, 1, 0.14, '#7a4322');
  kit.box(0.24, 0.11, 0.05, 0, 1, -0.2, '#7a4322');
}

/* ---------- 들판에 풀어놓기 ---------- */

// girth(것): 몸 둘레. life.js에서 받는다.
// 돌려주는 것: { list, update, clear, release 들판에 풀어놓기, trail 앞선 것을 따라가기, step 다리와 고개, pick·drop·bend·remove(nature와 같은 이름), strike(맞은 동물, 때린 사람 자리), steed 내 말 }
function buildBeasts({ scene, mergeGeometries, uniforms, paint, heightAt, nature, villages, girth }) {
  const skin = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), uniforms, 'stone');
  const shapeOf = (make) => {
    const kit = landmarkKit(THREE);
    make(kit);
    return mergeGeometries(kit.parts);
  };
  const shapes = Object.fromEntries(Object.entries(BEAST_MODELS).map(([look, { body, head, leg }]) => [look, { body: shapeOf(body), head: shapeOf(head), leg: shapeOf(leg) }]));
  const MANY = 72; // 모습마다 한꺼번에 그릴 수 있는 수. 목장과 마구간의 동물까지 센다.
  const flocks = Object.fromEntries(Object.entries(shapes).map(([look, parts]) => [look, Object.fromEntries(Object.entries(parts).map(([part, shape]) => {
    const mesh = new THREE.InstancedMesh(shape, skin, MANY * (part === 'leg' ? 4 : 1));
    Object.assign(mesh, { count: 0, visible: false, castShadow: true, receiveShadow: true, frustumCulled: false });
    scene.add(mesh);
    return [part, mesh];
  }))]));
  const list = [];
  const [side, next, east, push] = Array.from({ length: 4 }, () => new THREE.Vector3());
  const [stand, part, turnBy, moveBy] = Array.from({ length: 4 }, () => new THREE.Matrix4());
  const [lean, size] = [new THREE.Quaternion(), new THREE.Vector3()];
  let sown = 0;
  let wait = 0;
  const flat = (way, up) => way.addScaledVector(up, -way.dot(up)).normalize();
  // up에서 way 쪽으로 far만큼 간 자리
  const ahead = (out, up, way, angle, far) => out.copy(way).applyAxisAngle(up, angle).multiplyScalar(Math.sin(far / RADIUS)).addScaledVector(up, Math.cos(far / RADIUS)).normalize();
  const open = (up, room) => {
    if (!heightAt(up) || !nature.gentle(up)) return false;
    let free = true;
    nature.around(up, NATURE_LOOK.mountain * 1.3, (node, distance) => { free &&= distance > girth(node) + room * BODY; });
    return free;
  };
  // 앞이 막히면 비켜서 간다. 간 거리를 돌려준다.
  function roam(beast, far, room) {
    const angle = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3].find((turn) => open(ahead(next, beast.up, beast.way, turn, far + room * BODY * 0.5), room));
    if (angle === undefined) return 0;
    if (angle) beast.way.applyAxisAngle(beast.up, angle * 0.35);
    ahead(next, beast.up, beast.way, angle * 0.65, far);
    if (!heightAt(next)) return 0;
    beast.up.copy(next);
    flat(beast.way, beast.up);
    return far;
  }
  // 바라보는 쪽을 way로 천천히 돌린다.
  function turnTo(beast, way, speed, seconds) {
    const angle = Math.atan2(side.crossVectors(beast.way, way).dot(beast.up), beast.way.dot(way));
    beast.way.applyAxisAngle(beast.up, angle * follow(speed, seconds));
    flat(beast.way, beast.up);
  }

  // 들판에 한 마리를 놓는다.
  function release({ kind, breed, look, sacred, isle, up, way, no = (sown += 1), id = 900000 + sown * 4, shown = 1 }) {
    list.push({ id, kind, breed, look, sacred, isle, beast: true, up, way: flat(way, up), size: BODY, shown, stride: scatter(no) * 6, going: 0, nod: 0, mood: 'graze', time: 1 + scatter(no + 0.5) * 3, held: false, gone: false, tilt: null });
  }
  function appear(me) {
    sown += 1;
    // 작은 섬은 둘레를 아무리 살펴도 잘 걸리지 않아서, 다가가면 섬 안에 바로 놓는다. 섬에 서 있을 때는 눈앞에 불쑥 나오지 않게 가끔만 놓는다.
    const isle = ISLES.find(({ name, oval }) => {
      const far = (direction(oval[0], oval[1]).distanceTo(me.up) * RADIUS) / BODY;
      return far < HERD_LOOK.to && (far > 9 || scatter(sown + 0.2) < 0.05) && list.filter((beast) => beast.isle === name).length < HERD_LOOK.isle;
    });
    const most = HERD_LOOK.most + (isle ? HERD_LOOK.isle * 2 : 0);
    if (list.length >= most) return;
    const [a, b, c] = [0.1, 0.4, 0.7].map((n) => scatter(sown + n + me.up.x * 50));
    const start = flat(next.set(0.3, 1, 0.2), me.up).clone();
    const up = isle
      ? direction(isle.oval[0] + Math.sin(a * 6.283) * b * isle.oval[2], isle.oval[1] + Math.cos(a * 6.283) * b * isle.oval[3])
      : ahead(new THREE.Vector3(), me.up, start, a * Math.PI * 2, mix(HERD_LOOK.from, HERD_LOOK.to, b) * BODY);
    const there = spotOf(up);
    const { lat, lon } = spotOf(push.lerpVectors(me.up, up, HERD_LOOK.home).normalize());
    const found = beastAt(lat, lon, isle ? 0 : c, isle || landAt(there.lat, there.lon));
    if (!found) return;
    const { kind, breed, look, sacred, many } = found;
    if (!many && list.filter((beast) => beast.kind === kind).length >= (HERD_LOOK.crowd[kind] ?? most)) return;
    // 떼로 사는 동물은 둘레에 몇 마리 더 놓는다.
    for (let i = 0; i < (BEASTS[kind].herd || 1) && list.length < most; i += 1) {
      const at = i ? ahead(new THREE.Vector3(), up, flat(start, up), i * 2.4 + a * 6, (1.6 + 0.7 * i) * BODY) : up;
      if (open(at, 0.6) && !villages.list.some((village) => village.up.distanceTo(at) * RADIUS < 14 * BODY)) {
        release({ kind, breed, look, sacred, isle: isle?.name, up: at, way: start.clone().applyAxisAngle(up, b * 40 + i), no: sown + i * 0.13, id: 900000 + sown * 4 + i, shown: 0 });
      }
    }
  }
  function live(beast, me, seconds) {
    const { calm, curious, notice, run, bolt, stroll, girth: wide, stride } = BEASTS[beast.kind];
    const distance = (beast.up.distanceTo(me.up) * RADIUS) / BODY;
    if (distance > HERD_LOOK.gone) beast.gone = true;
    beast.shown = Math.min(beast.shown + seconds * 1.6, 1);
    beast.time -= seconds;
    let speed = 0;
    if (beast.held) beast.mood = 'held';
    else if (beast.mood === 'bolt' && beast.time > 0) speed = bolt;
    else if (!calm && distance < notice && me.steps) Object.assign(beast, { mood: 'flee', time: 1.4 });
    else if (calm && distance < wide + 0.6 && me.steps) Object.assign(beast, { mood: 'aside', time: 0.5 }); // 몸이 닿을 만큼 붙으면 슬쩍 비켜준다.
    else if (curious && distance < notice && beast.mood !== 'aside') Object.assign(beast, { mood: 'look', time: 0.6 });
    else if (beast.time < 0) {
      const walks = beast.mood === 'graze' || beast.mood === 'flee';
      Object.assign(beast, { mood: walks ? 'stroll' : 'graze', time: 1.5 + 3.5 * scatter(beast.id + beast.stride) });
      beast.bend = (scatter(beast.stride + 0.5) - 0.5) * 1.6;
    }
    const away = (rate) => turnTo(beast, flat(push.subVectors(beast.up, me.up), beast.up), rate, seconds);
    if (beast.mood === 'flee') {
      if (distance < notice * 1.4) away(7);
      speed = run;
    } else if (beast.mood === 'aside') {
      away(4);
      speed = stroll * 1.6;
    } else if (beast.mood === 'look') turnTo(beast, flat(push.subVectors(me.up, beast.up), beast.up), 2.5, seconds);
    else if (beast.mood === 'bolt') {
      if (distance < notice * 1.4) away(10);
    } else if (beast.mood === 'stroll') {
      beast.way.applyAxisAngle(beast.up, beast.bend * seconds * 0.4);
      speed = stroll;
    }
    const moved = speed ? roam(beast, speed * BODY * seconds, wide * 0.7) / BODY : 0;
    step(beast, moved, stride, seconds, beast.mood === 'graze');
  }
  // 놀라서 잠깐 달아난다.
  function startle(beast, from, time) {
    Object.assign(beast, { held: false, tilt: null, mood: 'bolt', time });
    if (beast.up.distanceTo(from) > 1e-6) flat(beast.way.lerp(flat(push.subVectors(beast.up, from), beast.up), 0.7), beast.up);
  }
  // 다리를 젓고 고개를 숙이는 정도를 맞춘다.
  function step(beast, moved, stride, seconds, eating) {
    beast.stride += moved * stride;
    const pace = seconds ? moved / seconds : 0;
    beast.going += ((pace > 0.05 ? Math.min(0.45 + pace * 0.14, 1) : 0) - beast.going) * follow(9, seconds);
    beast.nod += ((eating ? 1 : 0) - beast.nod) * follow(3, seconds);
  }
  const bobOf = ({ stride, going }) => Math.abs(Math.sin(stride)) * 0.06 * going;
  const nodOf = ({ stride, going, nod }, kind, clock) => nod * BEASTS[kind].nod + Math.sin(stride * 2) * 0.07 * going + (1 - going) * 0.03 * Math.sin(clock * 1.3 + stride);
  // 걸을 때는 엇갈려 젓고, 빠르면 앞뒤 다리를 모아 뛴다.
  const swingOf = ({ stride, going }, i) => Math.sin(stride + mix([0, Math.PI, Math.PI, 0][i], [0, 0.5, Math.PI, Math.PI + 0.5][i], ease(0.75, 1, going))) * 0.72 * going;

  // all: 들판의 동물과, 묶여 있거나 울타리 안에 있는 동물. big: 새끼라서 작거나 멀리서 크게 보이는 정도(없으면 1)
  function draw(all, clock) {
    const counts = {};
    all.forEach((beast) => {
      const { kind, look, tilt, shown, hang } = beast;
      const { up, way, big = 1 } = hang || beast; // hang: 헬리콥터에 매달린 자리(heli.js)
      const i = counts[look] || 0;
      if (i >= MANY) return;
      counts[look] = i + 1;
      const { neck, hips } = BEAST_MODELS[look];
      const { body, head, leg } = flocks[look];
      stand.makeBasis(side.crossVectors(up, way), up, way);
      if (tilt) stand.premultiply(turnBy.makeRotationFromQuaternion(lean.setFromAxisAngle(tilt.axis, tilt.angle)));
      stand.scale(size.setScalar(BODY * Math.max(shown * big * (tilt ? tilt.big : 1), 0.001)));
      stand.setPosition(next.copy(up).multiplyScalar((hang?.high || heightAt(up) || RADIUS) + bobOf(beast) * BODY * big));
      body.setMatrixAt(i, stand);
      head.setMatrixAt(i, part.copy(stand).multiply(moveBy.makeTranslation(...neck)).multiply(turnBy.makeRotationX(nodOf(beast, kind, clock))));
      hips.forEach((hip, k) => leg.setMatrixAt(i * 4 + k, part.copy(stand).multiply(moveBy.makeTranslation(...hip)).multiply(turnBy.makeRotationX(swingOf(beast, k)))));
    });
    Object.entries(flocks).forEach(([look, parts]) => Object.entries(parts).forEach(([name, mesh]) => {
      mesh.count = (counts[look] || 0) * (name === 'leg' ? 4 : 1);
      mesh.visible = mesh.count > 0;
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true;
    }));
  }
  const hide = () => Object.values(flocks).forEach((parts) => Object.values(parts).forEach((mesh) => { mesh.visible = false; }));

  /* 내 말 */
  const object = new THREE.Group();
  object.visible = false;
  scene.add(object);
  const pieceOf = (shape, at) => {
    const mesh = new THREE.Mesh(shape, paint);
    Object.assign(mesh, { castShadow: true, receiveShadow: true });
    if (at) mesh.position.set(...at);
    object.add(mesh);
    return mesh;
  };
  const { neck, hips } = BEAST_MODELS.horse;
  const trunk = pieceOf(shapes.horse.body);
  pieceOf(shapeOf(saddleModel));
  const reins = pieceOf(shapeOf(reinModel));
  const head = pieceOf(shapes.horse.head, neck);
  const legs = hips.map((hip) => pieceOf(shapes.horse.leg, hip));
  const gait = { stride: 0, going: 0, nod: 0 };
  // 묶인 동물이 앞선 것(goal)을 따라간다. stay: 이만큼 떨어지면 따라온다, quick: 가장 빠를 때. 움직인 거리(사람 키의 몇 배)를 돌려준다.
  function trail(beast, goal, seconds, stay, quick) {
    const far = (beast.up.distanceTo(goal) * RADIUS) / BODY;
    if (far < stay || far > HORSE.hear) return 0;
    turnTo(beast, flat(push.subVectors(goal, beast.up), beast.up), 6, seconds);
    return roam(beast, Math.min(quick, (far - stay) * 2 + 0.4) * BODY * seconds, 0.2) / BODY;
  }
  const steed = {
    object,
    // 나를 따라오지 않고, 세워둔 자리 둘레에서 풀을 뜯다가 가끔 몇 걸음 옮긴다. 움직인 거리(사람 키의 몇 배)를 돌려준다.
    // post: 세워둔 자리, rest: 지금 하는 것을 마칠 때까지 남은 시간, walks: 걷는 중인지. 저장하지 않는다.
    idle(horse, seconds) {
      const { stroll, girth: wide } = BEASTS.horse;
      if (!horse.post || horse.post.distanceTo(horse.up) * RADIUS > HORSE.loaf * 3 * BODY) Object.assign(horse, { post: horse.up.clone(), rest: 3, walks: false });
      horse.rest -= seconds;
      if (horse.rest < 0) {
        const chance = scatter(horse.up.x * 7919 + horse.rest);
        Object.assign(horse, { walks: !horse.walks, rest: horse.walks ? 4 + chance * 5 : 1 + chance * 1.6 });
        if (horse.walks) horse.way.applyAxisAngle(horse.up, (chance - 0.5) * 1.8);
      }
      if (!horse.walks) return 0;
      if (horse.post.distanceTo(horse.up) * RADIUS > HORSE.loaf * BODY) turnTo(horse, flat(push.subVectors(horse.post, horse.up), horse.up), 3, seconds);
      return roam(horse, stroll * BODY * seconds, wide * 0.7) / BODY;
    },
    // 고장마다 다른 말의 모습으로 바꾼다.
    wear(look) {
      if (trunk.geometry === shapes[look].body) return;
      trunk.geometry = shapes[look].body;
      head.geometry = shapes[look].head;
      legs.forEach((leg) => { leg.geometry = shapes[look].leg; });
    },
    // ground: 지구 중심에서 발밑까지, moved: 움직인 거리(사람 키의 몇 배), eating: 풀을 뜯는지
    place({ up, way, ground, scale, moved, clock, seconds, eating }) {
      step(gait, moved, BEASTS.horse.stride * 0.62, seconds, eating);
      object.position.copy(up).multiplyScalar(ground + bobOf(gait) * scale);
      object.quaternion.setFromRotationMatrix(stand.makeBasis(side.crossVectors(up, way), up, way));
      object.quaternion.multiply(lean.setFromAxisAngle(east.set(1, 0, 0), Math.sin(gait.stride + 0.6) * 0.05 * gait.going));
      object.scale.setScalar(scale);
      reins.visible = !eating;
      head.rotation.x = nodOf(gait, 'horse', clock) + 0.12 * gait.going;
      legs.forEach((leg, i) => { leg.rotation.x = swingOf(gait, i); });
      object.updateMatrixWorld();
    },
  };

  return {
    list,
    steed,
    open,
    release,
    trail,
    step,
    // me: { up, steps 움직이거나 일하는 중인지 }, seen: 들판의 동물이 보일 만큼 가까이 보고 있는지, guests: 같이 그릴 묶인 동물과 울타리 안의 동물(ranch.js)
    update({ me, seen, guests, clock, seconds }) {
      if (seen) {
        wait += seconds;
        if (wait > HERD_LOOK.every) {
          wait = 0;
          appear(me);
        }
        list.forEach((beast) => { if (!beast.tilt || !beast.gone) live(beast, me, seconds); });
        for (let i = list.length - 1; i >= 0; i -= 1) if (list[i].gone && !list[i].tilt) list.splice(i, 1);
      }
      if (seen || guests.length) draw(seen ? [...list, ...guests] : guests, clock);
      else hide();
    },
    clear() {
      list.forEach((beast) => { beast.gone = true; });
      list.length = 0;
      hide();
    },
    // 잡는 동안 멈춰 세우고, 흔들고, 넘어뜨린다. 쓰임은 nature와 같다.
    pick(node) {
      Object.assign(node, { held: true, tilt: { axis: new THREE.Vector3(1, 0, 0), angle: 0, big: 1 } });
    },
    drop(node) {
      Object.assign(node, { held: false, tilt: null });
    },
    bend(node, axis, angle, big) {
      if (!node.tilt) return;
      node.tilt.axis.copy(axis);
      Object.assign(node.tilt, { angle, big });
    },
    remove(node) {
      node.gone = true;
    },
    // 처음 맞았을 때. 둘레의 동물이 놀라고, 순한 동물은 맞고 나서야 달아난다. 달아났으면 true
    strike(node, from) {
      if (node.hurt) return false;
      node.hurt = true;
      list.forEach((other) => {
        if (other !== node && !other.held && !other.gone && (other.up.distanceTo(node.up) * RADIUS) / BODY < HERD_LOOK.scare) startle(other, from, HERD_LOOK.bolt * (0.8 + 0.6 * scatter(other.id)));
      });
      if (!BEASTS[node.kind].calm) return false;
      startle(node, from, HERD_LOOK.bolt);
      return true;
    },
  };
}
