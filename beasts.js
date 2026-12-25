// 들판의 동물: 종류와 모형, 돌아다니기, 사람을 대하는 태도, 길들인 내 말
// 잡거나 길들일 때 몇 번 휘두르고 무엇이 나오는지는 nature.js의 GATHER에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리는 사람 키의 몇 배
const HERD_LOOK = {
  most: 9, // 내 둘레에 한꺼번에 있는 동물 수
  every: 0.5, // 이 시간(초)마다 한 마리가 나타날지 정한다.
  from: 20, // 이만큼 떨어진 곳부터
  to: 44, // 이만큼 떨어진 곳까지에서 나타난다.
  gone: 60, // 이보다 멀어지면 사라진다.
  scare: 9, // 한 마리가 맞으면 이 안에 있는 동물이 같이 놀란다.
  bolt: 1.5, // 놀라서 달아나는 시간(초)
};
// calm: 사람이 다가가도 달아나지 않는다. 맞으면 그때 잠깐 달아난다. 없으면 겁이 많아서 다가가기만 해도 달아난다.
// notice: 이만큼 다가가면 알아챈다, run: 다가갔을 때 달아나는 빠르기(사람은 3.7로 걷는다), bolt: 맞고 놀라서 달아나는 빠르기, curious: 알아채면 나를 바라본다, stroll: 어슬렁거리는 빠르기, girth: 몸 둘레, tall: 키, stride: 다리를 젓는 빠르기
const BEASTS = {
  deer: { name: '사슴', called: '사슴을', notice: 5, run: 3, bolt: 3.4, stroll: 0.7, girth: 0.34, tall: 1.2, stride: 5.6 },
  antelope: { name: '영양', called: '영양을', notice: 6, run: 3.2, bolt: 3.5, stroll: 0.8, girth: 0.34, tall: 1.2, stride: 5.6 },
  bison: { name: '들소', called: '들소를', calm: true, notice: 3, bolt: 4.6, stroll: 0.5, girth: 0.52, tall: 1.2, stride: 4.4 },
  horse: { name: '야생마', called: '말을', calm: true, curious: true, notice: 4.5, bolt: 5, stroll: 0.8, girth: 0.42, tall: 1.5, stride: 4.2 },
};
// 야생마가 사는 초원 [위도, 경도, 남북 반지름, 동서 반지름]
const PLAINS = [
  { name: '몽골 초원', oval: [45.5, 114, 5.5, 13] }, { name: '카자흐 초원', oval: [48.5, 64, 6, 15] }, { name: '우크라이나 초원', oval: [48, 33, 4, 11] },
  { name: '북아메리카 대평원', oval: [41, -100, 8, 7] }, { name: '팜파스 초원', oval: [-35, -62, 5, 5] },
];
// 내 말. speed: 타고 달리는 빠르기, seat: 앉는 높이, stay: 이만큼 떨어지면 따라온다, hear: 이보다 멀면 못 따라온다, ship: 배에 탈 때 이 안에 있으면 같이 싣는다.
const HORSE = { speed: 8, seat: 0.56, stay: 3, hear: 40, ship: 16, trot: 5 };

// 그 땅에 사는 동물. 없으면 ''. pick: 0~1
function beastAt(lat, lon, pick) {
  if (PLAINS.some(({ oval }) => insideOval(lat, lon, oval))) return (pick < 0.62 && 'horse') || (pick < 0.86 && 'bison') || 'deer';
  const { tree } = biomeAt(lat, lon);
  if (!tree || tree === 'snowy') return '';
  if (tree === 'palm') return pick < 0.45 ? 'antelope' : ''; // 사막에는 드물다.
  if (tree === 'pine') return pick < 0.7 ? 'deer' : 'bison';
  return Math.abs(lat) < 20 ? (pick < 0.65 && 'antelope') || 'deer' : (pick < 0.85 && 'deer') || '';
}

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
  horse: {
    neck: [0, 0.86, 0.36],
    hips: [[-0.12, 0.58, 0.32], [0.12, 0.58, 0.32], [-0.12, 0.58, -0.34], [0.12, 0.58, -0.34]],
    body(kit) {
      roundPart(kit, 0.36, 0.42, 0.94, 0, 0.74, 0, '#a8693a');
      roundPart(kit, 0.385, 0.43, 0.42, 0, 0.76, -0.29, '#9d6034');
      roundPart(kit, 0.34, 0.42, 0.36, 0, 0.75, 0.3, '#9d6034');
      // 꼬리
      pillar(kit, [0, 0.9, -0.47], [0, 0.72, -0.62], 0.035, 0.06, '#3a2418');
      pillar(kit, [0, 0.73, -0.615], [0, 0.34, -0.62], 0.06, 0.015, '#3a2418');
    },
    head(kit) {
      pillar(kit, [0, -0.1, -0.06], [0, 0.42, 0.2], 0.155, 0.09, '#a8693a');
      roundPart(kit, 0.18, 0.21, 0.26, 0, 0.47, 0.25, '#a8693a');
      pillar(kit, [0, 0.45, 0.3], [0, 0.32, 0.5], 0.083, 0.062, '#a8693a');
      kit.ball(0.072, 0, 0.315, 0.5, '#6e4428', 7);
      kit.beam([0, 0.55, 0.33], [0, 0.4, 0.5], 0.045, '#f3e9d6'); // 이마의 흰 줄
      eyes(kit, 0.085, 0.49, 0.31);
      ears(kit, 0.05, 0.55, 0.19, '#9d6034', 0.025);
      // 갈기
      for (let i = 0; i < 6; i += 1) {
        const k = i / 5;
        kit.box(0.06, 0.17, 0.12, 0, mix(-0.02, 0.44, k), mix(-0.16, 0.1, k), i % 2 ? '#3a2418' : '#4a2f20');
      }
      kit.box(0.06, 0.1, 0.12, 0, 0.55, 0.26, '#3a2418');
    },
    leg: legOf(0.58, 0.042, '#8f5830', '#2f241d'),
  },
};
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
// 돌려주는 것: { list, update, clear, pick·drop·bend·remove(nature와 같은 이름), strike(맞은 동물, 때린 사람 자리), steed 내 말, roam }
function buildBeasts({ scene, mergeGeometries, uniforms, paint, heightAt, nature, villages, girth }) {
  const skin = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), uniforms, 'stone');
  const shapeOf = (make) => {
    const kit = landmarkKit(THREE);
    make(kit);
    return mergeGeometries(kit.parts);
  };
  const shapes = Object.fromEntries(Object.entries(BEAST_MODELS).map(([kind, { body, head, leg }]) => [kind, { body: shapeOf(body), head: shapeOf(head), leg: shapeOf(leg) }]));
  const flocks = Object.fromEntries(Object.entries(shapes).map(([kind, parts]) => [kind, Object.fromEntries(Object.entries(parts).map(([part, shape]) => {
    const mesh = new THREE.InstancedMesh(shape, skin, HERD_LOOK.most * (part === 'leg' ? 4 : 1) + 4);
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
    if (!heightAt(up)) return false;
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

  function appear(me) {
    if (list.length >= HERD_LOOK.most) return;
    sown += 1;
    const [a, b, c] = [0.1, 0.4, 0.7].map((n) => scatter(sown + n + me.up.x * 50));
    const start = flat(next.set(0.3, 1, 0.2), me.up).clone();
    const up = ahead(new THREE.Vector3(), me.up, start, a * Math.PI * 2, mix(HERD_LOOK.from, HERD_LOOK.to, b) * BODY);
    const { lat, lon } = spotOf(up);
    const kind = beastAt(lat, lon, c);
    if (!kind || !open(up, 0.6) || villages.list.some((village) => village.up.distanceTo(up) * RADIUS < 14 * BODY)) return;
    list.push({ id: 900000 + sown, kind, beast: true, up, way: flat(start.applyAxisAngle(up, b * 40), up), size: BODY, shown: 0, stride: c * 6, going: 0, nod: 0, mood: 'graze', time: 1 + b * 3, held: false, gone: false, tilt: null });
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
  const nodOf = ({ stride, going, nod }, kind, clock) => nod * (kind === 'bison' ? 0.5 : 1.75) + Math.sin(stride * 2) * 0.07 * going + (1 - going) * 0.03 * Math.sin(clock * 1.3 + stride);
  // 걸을 때는 엇갈려 젓고, 빠르면 앞뒤 다리를 모아 뛴다.
  const swingOf = ({ stride, going }, i) => Math.sin(stride + mix([0, Math.PI, Math.PI, 0][i], [0, 0.5, Math.PI, Math.PI + 0.5][i], ease(0.75, 1, going))) * 0.72 * going;

  function draw(clock) {
    const counts = {};
    list.forEach((beast) => {
      const { kind, up, way, tilt, shown } = beast;
      const i = counts[kind] || 0;
      counts[kind] = i + 1;
      const { neck, hips } = BEAST_MODELS[kind];
      const { body, head, leg } = flocks[kind];
      stand.makeBasis(side.crossVectors(up, way), up, way);
      if (tilt) stand.premultiply(turnBy.makeRotationFromQuaternion(lean.setFromAxisAngle(tilt.axis, tilt.angle)));
      stand.scale(size.setScalar(BODY * Math.max(shown * (tilt ? tilt.big : 1), 0.001)));
      stand.setPosition(next.copy(up).multiplyScalar((heightAt(up) || RADIUS) + bobOf(beast) * BODY));
      body.setMatrixAt(i, stand);
      head.setMatrixAt(i, part.copy(stand).multiply(moveBy.makeTranslation(...neck)).multiply(turnBy.makeRotationX(nodOf(beast, kind, clock))));
      hips.forEach((hip, k) => leg.setMatrixAt(i * 4 + k, part.copy(stand).multiply(moveBy.makeTranslation(...hip)).multiply(turnBy.makeRotationX(swingOf(beast, k)))));
    });
    Object.entries(flocks).forEach(([kind, parts]) => Object.entries(parts).forEach(([name, mesh]) => {
      mesh.count = (counts[kind] || 0) * (name === 'leg' ? 4 : 1);
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = true;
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
  pieceOf(shapes.horse.body);
  pieceOf(shapeOf(saddleModel));
  const reins = pieceOf(shapeOf(reinModel));
  const head = pieceOf(shapes.horse.head, neck);
  const legs = hips.map((hip) => pieceOf(shapes.horse.leg, hip));
  const gait = { stride: 0, going: 0, nod: 0 };
  const steed = {
    object,
    // horse: { up, way }, goal: 따라갈 사람 자리. 움직인 거리(사람 키의 몇 배)를 돌려준다.
    follow(horse, goal, seconds) {
      const far = (horse.up.distanceTo(goal) * RADIUS) / BODY;
      if (far < HORSE.stay || far > HORSE.hear) return 0;
      turnTo(horse, flat(push.subVectors(goal, horse.up), horse.up), 6, seconds);
      return roam(horse, Math.min(HORSE.trot, (far - HORSE.stay) * 2 + 0.4) * BODY * seconds, 0.2) / BODY;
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
    // me: { up, steps 움직이거나 일하는 중인지 }, seen: 동물이 보일 만큼 가까이 보고 있는지
    update({ me, seen, clock, seconds }) {
      if (!seen) {
        hide();
        return;
      }
      wait += seconds;
      if (wait > HERD_LOOK.every) {
        wait = 0;
        appear(me);
      }
      list.forEach((beast) => { if (!beast.tilt || !beast.gone) live(beast, me, seconds); });
      for (let i = list.length - 1; i >= 0; i -= 1) if (list[i].gone && !list[i].tilt) list.splice(i, 1);
      draw(clock);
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
