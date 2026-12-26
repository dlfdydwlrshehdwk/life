// 헬리콥터: 모형, 헬기장, 묶은 동물과 말을 줄에 매달기
//
// 헬리콥터는 만들기 화면에서 바로 만들지 않고, 헬기장 위에서 몸통, 엔진, 날개를 차례로 조립한다.
// 조립은 건물 키우기와 같은 길을 지난다(making.js의 GROWS.helipad). 헬기장의 tier가 조립한 만큼이고, 다 되면 0으로 돌아가면서 game.sky가 생긴다.
// 값(빠르기, 높이, 짐칸, 날개가 도는 데 걸리는 시간)은 rides.js의 RIDES.heli에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리는 사람 키의 몇 배
const HELI = {
  rest: 3.2, // 내린 다음 날개가 멎기까지(초)
  turns: 19, // 날개가 도는 빠르기
  rope: 2.3, // 동물을 매다는 줄의 길이
  apart: 0.95, // 매달린 동물끼리 떨어진 정도
  stand: 2.7, // 뜨고 내릴 때 동물이 서는 자리. 날개와 발판에 걸리지 않게 벌어진다.
  pad: 7, // 헬기장이 이만큼 가까우면 그 한가운데에 내린다. 헬기장이 있으면 다른 데에는 못 내린다.
  call: 16, // 부르면 이 높이에서 내려온다.
  far: 2, // 헬리콥터가 헬기장에서 이보다 멀면 그 위에 없는 것이다. 탈 수 없고, 부를 수 있다.
};

/* ---------- 모형. 사람 키가 1, 발판 바닥이 원점, 앞쪽이 +Z ---------- */

const HELI_PAINT = { red: '#d8443a', deep: '#a5302a', cream: '#f3ead2', steel: '#cbd2d8', dark: '#4a5360', gold: '#f0c65c' };
const HUB = [0, 2.14, -0.44]; // 큰 날개의 축
const TAIL = [0.13, 1.14, -3.02]; // 꼬리날개의 축
const BUBBLE = { x: 0, y: 1, z: 0.18, r: 0.66, open: 2.13 }; // 둥근 조종석. open: 앞에서부터 이만큼(라디안) 유리다.

// 몸통: 발판, 바닥, 유리를 두른 살, 뼈대만 있는 꼬리
function heliFrame(kit) {
  const { red, deep, cream, steel, dark, gold } = HELI_PAINT;
  const { y, z, r, open } = BUBBLE;
  [-0.6, 0.6].forEach((x) => {
    kit.beam([x, 0.045, -0.8], [x, 0.045, 0.72], 0.08, dark);
    kit.beam([x, 0.045, 0.7], [x, 0.2, 0.98], 0.075, dark);
    [-0.42, 0.42].forEach((at) => kit.beam([x, 0.05, at], [x * 0.45, 0.48, at], 0.065, dark));
    // 짐을 묶는 선반
    kit.box(0.36, 0.035, 0.82, x * 1.18, 0.33, -0.02, steel);
    [-0.4, 0.4].forEach((at) => kit.beam([x * 1.45, 0.35, at - 0.02], [x * 0.5, 0.42, at - 0.02], 0.035, steel));
  });
  // 배: 유리 아래쪽을 받치는 둥근 바닥
  kit.add(new THREE.SphereGeometry(r * 1.01, 20, 6, 0, Math.PI * 2, 2.05, Math.PI - 2.05), red, 0, y, z);
  kit.tube(0.585, 0.585, 0.05, 0, y - 0.33, z, dark, 20);
  // 뒤를 막는 벽과 문틀
  const back = z + Math.cos(open) * r;
  kit.add(new THREE.CylinderGeometry(0.57, 0.57, 0.06, 20).rotateX(Math.PI / 2), red, 0, y, back - 0.02);
  kit.add(new THREE.TorusGeometry(0.565, 0.035, 6, 24), cream, 0, y, back + 0.02);
  const arc = (thick) => new THREE.TorusGeometry(r, thick, 5, 26, open * 2).rotateZ(-open);
  kit.add(arc(0.022).rotateY(-Math.PI / 2), cream, 0, y, z);
  kit.add(arc(0.018).rotateX(Math.PI / 2).rotateY(-Math.PI / 2), cream, 0, y - 0.06, z);
  // 의자와 계기판, 조종간
  kit.box(0.84, 0.07, 0.36, 0, y - 0.29, z - 0.13, '#8a5c34');
  kit.box(0.84, 0.46, 0.07, 0, y - 0.27, back + 0.06, '#9a6a3c');
  kit.box(0.24, 0.3, 0.1, 0, y - 0.29, z + 0.42, dark);
  kit.box(0.32, 0.14, 0.11, 0, y - 0.06, z + 0.42, dark);
  [-0.08, 0.08].forEach((x) => kit.add(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 10).rotateX(Math.PI / 2), gold, x, y + 0.01, z + 0.36));
  kit.beam([0.15, y - 0.28, z + 0.24], [0.17, y - 0.02, z + 0.2], 0.03, steel);
  // 엔진을 얹을 뼈대
  kit.box(0.72, 0.07, 0.72, 0, 0.44, -0.5, deep);
  [-1, 1].forEach((side) => {
    kit.beam([side * 0.34, 0.48, -0.82], [side * 0.3, 1.2, back], 0.05, steel);
    kit.beam([side * 0.34, 0.46, -0.84], [side * 0.22, 1.12, -0.84], 0.05, steel);
    kit.beam([side * 0.22, 1.12, -0.84], [side * 0.3, 1.2, back], 0.05, steel);
  });
  // 꼬리: 세 줄기를 엇갈려 엮는다.
  const [from, to, bays] = [-0.84, -2.94, 6];
  const rib = (k) => {
    const at = mix(from, to, k);
    return [[-mix(0.22, 0.05, k), mix(1.12, 1.18, k), at], [mix(0.22, 0.05, k), mix(1.12, 1.18, k), at], [0, mix(0.5, 1.08, k), at]];
  };
  [0, 1, 2].forEach((i) => kit.beam(rib(0)[i], rib(1)[i], 0.045, steel));
  for (let bay = 0; bay <= bays; bay += 1) {
    const here = rib(bay / bays);
    [0, 1, 2].forEach((i) => kit.beam(here[i], here[(i + 1) % 3], 0.028, steel));
    if (bay === bays) break;
    const next = rib((bay + 1) / bays);
    [0, 1, 2].forEach((i) => kit.beam(here[(i + bay) % 3], next[(i + bay + 1) % 3], 0.026, steel));
  }
  // 꼬리 끝의 날개와 꼬리날개를 지키는 고리
  kit.box(0.92, 0.035, 0.24, 0, 1.13, -2.42, red);
  [-0.46, 0.46].forEach((x) => kit.box(0.035, 0.26, 0.24, x, 1.02, -2.42, cream));
  kit.box(0.12, 0.16, 0.24, 0, 1.06, -3, dark);
  kit.add(new THREE.TorusGeometry(0.52, 0.02, 5, 18, Math.PI).rotateZ(Math.PI).rotateY(Math.PI / 2), steel, 0, 1.12, -3.02);
}
// 엔진과 연료통, 큰 날개를 받치는 기둥
function heliEngine(kit) {
  const { red, cream, steel, dark, gold } = HELI_PAINT;
  kit.box(0.36, 0.5, 0.42, 0, 0.5, -0.5, dark);
  [-1, 1].forEach((side) => [0.6, 0.8].forEach((y) => [-0.62, -0.38].forEach((z) => {
    kit.add(new THREE.CylinderGeometry(0.075, 0.09, 0.17, 9).rotateZ(-side * Math.PI / 2), steel, side * 0.24, y, z);
  })));
  kit.tube(0.27, 0.27, 0.1, 0, 0.98, -0.47, steel, 16);
  kit.tube(0.2, 0.25, 0.12, 0, 1.08, -0.47, dark, 16);
  kit.tube(0.05, 0.065, 1, 0, 1.14, HUB[2], steel, 9);
  [-1, 1].forEach((side) => {
    kit.beam([side * 0.2, 1.12, -0.7], [side * 0.03, 1.78, HUB[2]], 0.035, steel);
    // 둥근 연료통
    kit.add(new THREE.CapsuleGeometry(0.2, 0.36, 5, 12).rotateX(Math.PI / 2), red, side * 0.42, 1.52, -0.52);
    kit.add(new THREE.CylinderGeometry(0.206, 0.206, 0.12, 12).rotateX(Math.PI / 2), cream, side * 0.42, 1.52, -0.52);
    kit.tube(0.05, 0.05, 0.05, side * 0.42, 1.71, -0.52, gold, 8);
    [-0.3, -0.74].forEach((z) => kit.beam([side * 0.24, 1.14, z], [side * 0.4, 1.38, z], 0.035, steel));
    // 배기통
    kit.beam([side * 0.2, 0.56, -0.72], [side * 0.26, 0.5, -1], 0.07, '#8c4433');
  });
}
// 큰 날개와 흔들림을 잡는 막대. 원점이 축
function heliRotor(kit) {
  const { gold, steel, dark } = HELI_PAINT;
  kit.tube(0.1, 0.12, 0.13, 0, -0.05, 0, dark, 10);
  [-1, 1].forEach((side) => {
    kit.beam([0, 0.02, 0], [side * 0.36, 0.02, 0], 0.09, steel);
    kit.box(1.86, 0.034, 0.21, side * 1.24, 0.004, 0, '#5d6876');
    kit.box(0.18, 0.036, 0.212, side * 2.24, 0.003, 0, gold);
    kit.beam([0, 0.05, 0], [0, -0.04, side * 0.72], 0.03, steel);
    kit.ball(0.065, 0, -0.045, side * 0.74, '#d8443a', 8);
  });
}
// 꼬리날개. 옆을 보고 돈다.
function heliTail(kit) {
  kit.add(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 8).rotateZ(Math.PI / 2), '#4a5360', 0, 0, 0);
  [-1, 1].forEach((side) => {
    kit.box(0.024, 0.36, 0.09, 0.02, side > 0 ? 0.03 : -0.39, 0, '#5d6876');
    kit.box(0.026, 0.09, 0.092, 0.02, side > 0 ? 0.36 : -0.45, 0, '#f0c65c');
  });
}

RIDE_MODELS.heli = (piece) => {
  piece(heliFrame);
  piece(heliEngine);
  piece((kit) => {
    const { y, z, r, open } = BUBBLE;
    kit.add(new THREE.SphereGeometry(r * 0.985, 22, 14, 0, Math.PI * 2, 0, open).rotateX(Math.PI / 2), '#d8f2fa', 0, y, z);
  }, 'glass');
  piece(heliRotor, 'rotor', HUB);
  piece(heliTail, 'tail', TAIL);
  piece((kit) => kit.tube(2.33, 2.33, 0.008, 0, 0.014, 0, '#e8eef2', 40), 'blur', HUB);
  // 배 밑의 등
  piece((kit) => kit.ball(0.085, 0, 0.42, 0.62, '#ffffff', 9), 'lamp');
  // 옆 선반에 실은 짐
  const box = (kit, x, z, turn) => kit.within([x, 0.365, z], turn, 1, () => {
    kit.box(0.26, 0.22, 0.27, 0, 0, 0, '#b98449');
    [-0.09, 0.09].forEach((at) => kit.box(0.03, 0.23, 0.28, at, 0, 0, '#6b4c34'));
  });
  [[0.72, 0.17, 0.1], [-0.72, 0.17, -0.1], [0.72, -0.2, -0.08], [-0.72, -0.2, 0.12]].forEach(([x, z, turn]) => piece((kit) => box(kit, x, z, turn), 'cargo'));
};

// 헬기장: 둥근 돌판에 H, 둘레의 등, 바람자루, 기름통
const DECK = 0.18; // 판의 높이. 땅이 조금 울퉁불퉁해서 이보다 낮으면 판이 땅에 묻힌다.
function padOf(kit) {
  const { red, cream, dark, gold } = HELI_PAINT;
  kit.tube(2.3, 2.38, 0.45, 0, DECK - 0.462, 0, '#c9c5ba', 40);
  kit.tube(2.12, 2.12, 0.02, 0, DECK - 0.024, 0, '#59616c', 40);
  kit.add(new THREE.RingGeometry(1.5, 1.66, 40).rotateX(-Math.PI / 2), gold, 0, DECK + 0.002, 0);
  [-0.42, 0.42].forEach((x) => kit.box(0.22, 0.012, 1.44, x, DECK - 0.008, 0, '#f7f2e6'));
  kit.box(0.7, 0.012, 0.22, 0, DECK - 0.008, 0, '#f7f2e6');
  // 올라가는 디딤돌
  kit.box(1.1, 0.34, 0.4, 0, -0.25, 2.42, '#b5b1a5');
  for (let i = 0; i < 10; i += 1) {
    const [x, z] = [Math.sin(i * 0.6283 + 0.314) * 2.2, Math.cos(i * 0.6283 + 0.314) * 2.2];
    kit.tube(0.05, 0.07, 0.07, x, DECK - 0.02, z, dark, 7);
    kit.ball(0.062, x, DECK + 0.08, z, LAMP, 7);
  }
  // 바람자루
  kit.within([-1.76, 0, -1.76], 0.7, 1, () => {
    kit.tube(0.12, 0.17, 0.32, 0, -0.2, 0, '#8d8577', 9);
    kit.tube(0.028, 0.036, 1.62, 0, 0.05, 0, cream, 7);
    kit.add(new THREE.TorusGeometry(0.13, 0.018, 5, 12).rotateY(Math.PI / 2), dark, 0.05, 1.56, 0);
    [0.135, 0.115, 0.095, 0.075].forEach((r, i) => kit.add(new THREE.CylinderGeometry(r - 0.02, r, 0.18, 10).rotateZ(-Math.PI / 2 - 0.12), i % 2 ? '#ffffff' : red, 0.14 + i * 0.178, 1.55 - i * 0.022, 0));
  });
  // 기름통
  [[1.78, -1.86, '#c8323c'], [2.12, -1.5, '#3f7fc4'], [2.16, -1.9, '#c8323c']].forEach(([x, z, color]) => {
    kit.tube(0.17, 0.17, 0.62, x, -0.2, z, color, 12);
    [0.12, 0.28].forEach((y) => kit.tube(0.18, 0.18, 0.025, x, y, z, dark, 12));
    kit.tube(0.15, 0.15, 0.01, x, 0.42, z, '#8d959e', 12);
  });
}
// 조립하는 동안 곁에 놓인 것: 연장통, 발판, 아직 안 단 날개
function toolsBy(kit, blades) {
  const { red, dark, gold } = HELI_PAINT;
  kit.within([1.28, DECK, 0.62], 0.5, 1, () => {
    kit.box(0.46, 0.2, 0.24, 0, 0, 0, red);
    kit.box(0.48, 0.04, 0.26, 0, 0.2, 0, dark);
    kit.box(0.2, 0.05, 0.05, 0, 0.25, 0, gold);
  });
  kit.within([-1.12, DECK, -0.62], 0.25, 1, () => {
    [-0.2, 0.2].forEach((z) => {
      kit.beam([-0.26, 0, z], [0, 0.82, z], 0.05, '#a9743f');
      kit.beam([0.26, 0, z], [0, 0.82, z], 0.05, '#a9743f');
    });
    [[0.17, 0.27], [0.08, 0.55]].forEach(([x, y]) => kit.box(0.08, 0.04, 0.44, -x, y, 0, '#d3a869'));
    kit.box(0.2, 0.05, 0.5, 0, 0.82, 0, '#d3a869');
  });
  if (!blades) return;
  kit.within([1.55, DECK - 0.04, -0.55], 0.12, 1, () => {
    [-0.7, 0.7].forEach((z) => kit.box(0.6, 0.16, 0.1, 0, 0.04, z, '#8a5c34'));
    [-0.13, 0.15].forEach((x) => {
      kit.box(0.21, 0.035, 1.9, x, 0.2, 0, '#5d6876');
      kit.box(0.212, 0.037, 0.18, x, 0.199, 0.92, gold);
    });
  });
}
const onPad = (kit, make) => kit.within([0, DECK, 0], 0, 1, make);
Object.assign(HOME_MODELS, {
  helipad: padOf,
  'helipad 1'(kit) {
    padOf(kit);
    onPad(kit, () => heliFrame(kit));
    toolsBy(kit, false);
  },
  'helipad 2'(kit) {
    padOf(kit);
    onPad(kit, () => {
      heliFrame(kit);
      heliEngine(kit);
    });
    toolsBy(kit, true);
  },
  'helipad 3'(kit) {
    padOf(kit);
    onPad(kit, () => {
      heliFrame(kit);
      heliEngine(kit);
      kit.within(HUB, 0.5, 1, () => heliRotor(kit));
      kit.within(TAIL, 0, 1, () => heliTail(kit));
    });
  },
});
// block: 걸어 다닐 때 부딪히는 크기. 빈 헬기장에는 걸어 올라갈 수 있다. deck: 판의 높이
Object.assign(HOME_SIZE, {
  helipad: { size: 2.3, tall: 0.6, rank: 1, block: 0, deck: DECK },
  'helipad 1': { tall: 1.9, block: 0.95 },
  'helipad 2': { tall: 2.3, block: 0.95 },
  'helipad 3': { tall: 2.5, block: 0.95 },
});

/* ---------- 줄에 매달기 ---------- */

// 헬리콥터에 태운 동물과 말은 줄에 매달려 같이 난다. 땅 가까이에서는 옆으로 벌어져 먼저 선다.
// 자리는 동물마다 hang { up, way, high 지구 중심에서 발밑까지, big 크기 }에 적는다. 저장하지 않는다.
function buildSling({ scene, mergeGeometries, paint, heightAt, beasts }) {
  const [MOST, LINES] = [8, 3]; // 말 한 마리, 크고 무거운 탈것 네 대, 묶은 동물 세 마리. 하나에 줄 셋
  const kit = landmarkKit(THREE);
  kit.tube(0.02, 0.02, 1, 0, 0, 0, '#e6d3a4', 5);
  const ropes = new THREE.InstancedMesh(mergeGeometries(kit.parts), paint, MOST * LINES);
  Object.assign(ropes, { count: 0, castShadow: true, frustumCulled: false, visible: false });
  scene.add(ropes);
  const [side, hook, knot, back, line, was] = Array.from({ length: 6 }, () => new THREE.Vector3());
  const [matrix, turnBy, long] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3()];
  const UP = new THREE.Vector3(0, 1, 0);
  let count = 0;
  const draw = (from, to, scale) => {
    line.subVectors(to, from);
    const size = line.length();
    ropes.setMatrixAt(count, matrix.compose(from, turnBy.setFromUnitVectors(UP, line.divideScalar(size || 1)), long.set(scale, size, scale)));
    count += 1;
  };
  function hide() {
    ropes.count = 0;
    ropes.visible = false;
  }
  return {
    // list: 태운 동물들과 자동차, air: 지구 중심에서 발판까지, pace: 나아가는 정도(0~1), scale: 크기. 매달린 동물들을 돌려준다.
    carry({ list, up, way, air, pace, scale, clock, seconds }) {
      count = 0;
      side.crossVectors(up, way).normalize();
      const apart = Math.max(HELI.apart, list.filter(({ kind }) => RIDES[kind]).length * 0.6); // 차가 여러 대면 부딪히지 않게 더 벌어진다.
      const free = ease(0.3, 3.2, (air - (heightAt(up) || RADIUS)) / scale); // 1이면 다 떠올랐다.
      list.slice(0, MOST).forEach((beast, i) => {
        const isCar = Boolean(RIDES[beast.kind]);
        const { tall, stride } = isCar ? { tall: RIDES[beast.kind].tall * 0.85, stride: 0 } : BEASTS[beast.kind || 'horse'];
        const angle = Math.PI * 0.5 + (i * Math.PI * 2) / list.length;
        const far = mix(HELI.stand, list.length > 1 ? apart : 0, free);
        const [x, z] = [Math.sin(angle) * far + Math.sin(clock * 1.2 + i * 2) * 0.09 * free, Math.cos(angle) * far - (0.15 + pace * 0.9) * free];
        if (!beast.hang) {
          // 서 있던 자리에서 끌려온다.
          line.subVectors(beast.up, up).multiplyScalar(RADIUS / scale);
          beast.hang = { x: line.dot(side), z: line.dot(way), up: beast.up.clone(), way: beast.way.clone(), high: 0 };
        }
        const { hang } = beast;
        hang.x += (x - hang.x) * follow(3.6, seconds);
        hang.z += (z - hang.z) * follow(3.6, seconds);
        was.copy(hang.up);
        hang.up.copy(up).addScaledVector(side, (hang.x * scale) / RADIUS).addScaledVector(way, (hang.z * scale) / RADIUS).normalize();
        const ground = heightAt(hang.up) || RADIUS;
        hang.high = Math.max(air - (HELI.rope + tall - 0.32) * scale, ground);
        hang.big = scale / BODY;
        const standing = hang.high === ground;
        hang.way.lerp(line.copy(way).applyAxisAngle(up, Math.sin(clock * 0.7 + i) * 0.25 * free), follow(3, seconds)).addScaledVector(hang.up, -hang.way.dot(hang.up)).normalize();
        if (!isCar) beasts.step(beast, standing ? Math.min(was.distanceTo(hang.up) * RADIUS / BODY, 6 * seconds) : 0, stride, seconds, false);
        // 줄: 배 밑에서 매듭까지 하나, 매듭에서 앞뒤로 둘
        hook.copy(up).multiplyScalar(air + 0.34 * scale).addScaledVector(way, -0.05 * scale);
        back.copy(hang.up).multiplyScalar(hang.high + tall * 0.72 * scale);
        knot.copy(back).addScaledVector(hang.up, 0.6 * scale);
        draw(hook, knot, scale);
        (isCar ? [0.8, -0.8] : [0.3, -0.3]).forEach((at) => draw(knot, was.copy(back).addScaledVector(hang.way, at * scale), scale));
      });
      ropes.count = count;
      ropes.visible = count > 0;
      if (count) ropes.instanceMatrix.needsUpdate = true;
      return list.filter(({ hang }) => hang);
    },
    hide,
  };
}
