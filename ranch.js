// 기르는 동물: 목장과 마구간의 모형, 새끼 낳기, 울타리 안에서 지내기, 밧줄에 묶여 따라오기
//
// 따로 목록을 두지 않고 homes.list의 목장과 마구간에 붙여 적는다. 저장도 건물과 같이 된다.
//   herd: 거기 사는 동물들 [{ kind, breed, look, born 거기서 태어난 때(달). 데려온 것은 없다 }]   due: 종류마다 다음 새끼가 태어날 때까지 찬 정도 { cow: 0~1 }
// 밧줄에 묶여 따라오는 동물은 game.herd에 있다: { kind, breed, look, up, way, aboard 배에 실었는지 }
// 몇 마리까지 두는지는 making.js의 pens(목장)와 stalls(마구간)에, 종류마다 모이는 가죽과 새끼 낳는 빠르기는 beasts.js의 BEASTS에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리는 사람 키의 몇 배
const RANCH = {
  rope: 3, // 한 번에 묶어서 데려올 수 있는 수
  hits: 2, // 밧줄을 몇 번 던져야 묶이는지
  stay: 1.7, // 앞의 동물과 이만큼 떨어지면 따라온다.
  quick: 14, // 따라올 때 가장 빠를 때. 말을 타고 달려도 뒤처지지 않는다.
  reach: 3.4, // 목장이나 마구간에서 이만큼 가까우면 넣거나 꺼내는 단추가 나온다.
  near: 16, // 묶은 동물이 목장에서 이만큼 가까우면 안에 넣을 수 있다.
  young: 6, // 새끼가 다 자라는 데 걸리는 달
  baby: 0.5, // 막 태어났을 때의 크기
  hand: 0.5, // 이웃 한 명이 돌볼 때마다 가죽이 이만큼 더 모인다.
  cart: 0.1, // 마구간에 쉬는 말이 한 마리 있을 때마다 가까운 일터가 이만큼 더 모은다.
  see: 60, // 이만큼 가까운 목장의 동물만 움직인다.
};

/* ---------- 모형. 사람 키가 1, 바닥이 원점, 문이 +Z ---------- */

// 귀퉁이를 자른 네모 울타리. 앞 가운데는 드나드는 문이고, 뒤는 외양간이 막는다.
const FENCE = [[0.55, 2.42], [1.5, 2.42], [2.42, 1.5], [2.42, -0.95], [1.62, -1.75]];
function fenceOf(kit, rail, post, cap) {
  [-1, 1].forEach((side) => FENCE.slice(1).forEach(([x, z], i) => {
    const [a, b] = FENCE[i];
    const many = Math.max(Math.round(Math.hypot(x - a, z - b) / 0.62), 1);
    for (let k = i ? 1 : 0; k <= many; k += 1) {
      const [px, pz] = [side * mix(a, x, k / many), mix(b, z, k / many)];
      const gate = !i && !k; // 문기둥은 더 굵고 높다.
      kit.box(gate ? 0.15 : 0.1, gate ? 1 : 0.72, gate ? 0.15 : 0.1, px, -0.06, pz, post);
      kit.box(gate ? 0.19 : 0.13, 0.05, gate ? 0.19 : 0.13, px, gate ? 0.94 : 0.66, pz, cap);
    }
    [0.24, 0.5].forEach((y) => kit.beam([side * a, y, b], [side * x, y, z], 0.065, rail));
  }));
  // 바깥으로 열어둔 문짝
  kit.within([-0.55, 0, 2.42], 0.95, 1, () => {
    [0.2, 0.5].forEach((y) => kit.box(0.05, 0.07, 0.86, 0, y, 0.45, rail));
    [0.08, 0.84].forEach((z) => kit.box(0.06, 0.52, 0.07, 0, 0.12, z, post));
    kit.beam([0, 0.2, 0.1], [0, 0.54, 0.82], 0.05, rail);
  });
}
// 여물통과 물통, 가죽을 개어 두는 평상
function troughsOf(kit, wood, dark) {
  kit.box(1, 0.1, 0.36, -1.02, 0.12, 1.98, dark);
  [-0.17, 0.17].forEach((z) => kit.box(1, 0.2, 0.06, -1.02, 0.16, 1.98 + z, wood));
  [-0.49, 0.49].forEach((x) => kit.box(0.06, 0.22, 0.38, -1.02 + x, 0.14, 1.98, wood));
  [-0.4, 0.4].forEach((x) => kit.box(0.07, 0.16, 0.3, -1.02 + x, 0, 1.98, dark));
  [[-1.24, 0.13], [-0.98, 0.16], [-0.76, 0.12]].forEach(([x, r]) => kit.add(new THREE.SphereGeometry(r, 8, 6).scale(1.2, 0.6, 1), '#dcb95a', x, 0.33, 1.98));
  kit.tube(0.3, 0.27, 0.26, 2, 0, 0.62, wood, 12);
  kit.tube(0.31, 0.31, 0.04, 2, 0.08, 0.62, dark, 12);
  kit.tube(0.25, 0.25, 0.03, 2, 0.24, 0.62, '#4fb4d8', 12);
  kit.box(0.98, 0.06, 0.42, 1.05, 0.24, 2.02, wood);
  [-0.4, 0.4].forEach((x) => [-0.14, 0.14].forEach((z) => kit.box(0.07, 0.25, 0.07, 1.05 + x, 0, 2.02 + z, dark)));
}
const balesOf = (kit, list) => list.forEach(([x, y, z, turn = 0]) => kit.within([x, y, z], turn, 1, () => {
  kit.box(0.46, 0.28, 0.3, 0, 0, 0, '#dcb95a');
  [-0.12, 0.12].forEach((at) => kit.box(0.03, 0.29, 0.31, at, 0, 0, '#a9803a'));
}));
// 칸막이가 있는 마구간의 칸들. z: 문이 있는 앞쪽, back: 막힌 뒤쪽
function stallsOf(kit, z, back, high, wall, wood, dark) {
  const deep = z - back;
  [-1.56, -0.52, 0.52, 1.56].forEach((x, i) => {
    const outer = i % 3 === 0;
    kit.box(0.09, outer ? high : 0.8, deep, x, 0, (z + back) / 2, outer ? wall : wood);
    kit.box(0.13, high, 0.13, x, 0, z, dark);
  });
  [-1.04, 0, 1.04].forEach((x) => {
    // 고개를 내밀 수 있게 아래쪽만 막은 문
    kit.box(0.92, 0.4, 0.05, x, 0.03, z + 0.02, wood);
    [0.05, 0.36].forEach((y) => kit.box(0.92, 0.06, 0.08, x, y, z + 0.02, dark));
    kit.box(0.92, 0.05, deep - 0.1, x, 0, (z + back) / 2, '#cfae5c');
  });
  kit.box(3.25, 0.12, 0.14, 0, high - 0.1, z, dark);
}
// 양쪽 옆벽 위에 건 편자 간판
const horseshoesOf = (kit, y, z, color) => [-1, 1].forEach((side) => kit.add(new THREE.TorusGeometry(0.16, 0.045, 6, 14, Math.PI * 1.5).rotateZ(-Math.PI * 0.25), color, side * 1.63, y, z, (side * Math.PI) / 2));
Object.assign(HOME_MODELS, {
  // 목장: 울타리를 두른 풀밭과 외양간
  ranch(kit) {
    const [wood, dark, rail] = ['#a9743f', '#5f4129', '#d3a869'];
    fenceOf(kit, rail, '#8a5c34', '#e2bf85');
    kit.box(3.06, 0.4, 1.36, 0, -0.33, -1.6, '#8d8577');
    kit.box(2.8, 1.2, 1.14, 0, 0.05, -1.62, wood);
    for (let i = 0; i < 11; i += 1) [-1.03, -2.21].forEach((z) => kit.box(0.05, 1.16, 0.04, -1.3 + i * 0.26, 0.06, z, i % 2 ? '#96653a' : '#b98449'));
    [-1.4, 1.4].forEach((x) => [-1.05, -2.19].forEach((z) => kit.box(0.14, 1.24, 0.14, x, 0.03, z, dark)));
    // 짚을 깐 넓은 입구
    kit.box(1.34, 0.98, 0.1, 0, 0.05, -1.03, '#2f221a');
    [-0.7, 0.7].forEach((x) => kit.box(0.11, 1.06, 0.14, x, 0.03, -1.01, dark));
    kit.box(1.54, 0.12, 0.15, 0, 1.02, -1.01, dark);
    kit.box(1.24, 0.12, 0.22, 0, 0.03, -0.96, '#dcb95a');
    [-1.05, 1.05].forEach((x) => windowAt(kit, x, 0.52, -1.02, 0.36, 0.3, dark));
    kit.within([0, 0, -1.62], 0, 1, () => gable(kit, 3.2, 1.86, 0.86, 1.24, '#9c4432', dark, [2.76, 1.12, 1.15]));
    // 지붕 위의 바람개비
    kit.box(0.34, 0.24, 0.3, 0, 1.98, -1.62, '#efe2c8');
    kit.tube(0.001, 0.3, 0.2, 0, 2.2, -1.62, '#9c4432', 4, Math.PI / 4);
    kit.beam([0, 2.36, -1.62], [0, 2.66, -1.62], 0.03, dark);
    kit.beam([-0.16, 2.58, -1.62], [0.18, 2.58, -1.62], 0.035, '#e0a83a');
    troughsOf(kit, wood, dark);
    balesOf(kit, [[-1.86, 0, -0.98, 0.2], [-1.98, 0, -0.6, 1.5], [-1.9, 0.28, -0.82, 0.7]]);
  },
  // 큰 목장: 다락이 있는 붉은 헛간과 둥근 곳간
  farm(kit) {
    const [red, dark, white, rail] = ['#b23a2e', '#7d2a22', '#f3eee4', '#f3eee4'];
    fenceOf(kit, rail, '#e2dac8', '#c9c0ac');
    kit.box(2.62, 0.4, 1.5, -0.34, -0.33, -1.62, '#8d8577');
    // 앞에서 보이는 다섯 모서리 단면을 앞뒤로 길게 뽑는다.
    kit.within([-0.34, 0, -1.6], -Math.PI / 2, 1, () => {
      prism(kit, [[1.16, 0.04], [1.16, 1.42], [0.82, 2.12], [0, 2.52], [-0.82, 2.12], [-1.16, 1.42], [-1.16, 0.04]], 0.62, () => red);
      [1, -1].forEach((hand) => [[[1.24, 1.36], [0.86, 2.18]], [[0.88, 2.15], [0, 2.6]]].forEach(([low, high]) => {
        const [a, b] = hand > 0 ? [low, high] : [high, low];
        prism(kit, [[hand * a[0], a[1]], [hand * b[0], b[1]], [hand * b[0], b[1] - 0.1], [hand * a[0], a[1] - 0.1]], 0.76, (i) => (i === 0 ? '#5d6876' : white));
      }));
    });
    kit.within([-0.34, 0, -0.98], 0, 1, () => {
      // 엑스자 흰 띠를 두른 두 짝 문
      kit.box(1.16, 1.12, 0.05, 0, 0.05, 0, '#2f221a');
      [-0.86, 0.86].forEach((x) => {
        kit.box(0.5, 1.08, 0.07, x, 0.06, 0.02, dark);
        [0.06, 1.06].forEach((y) => kit.box(0.5, 0.07, 0.05, x, y, 0.06, white));
        [-0.22, 0.22].forEach((at) => kit.box(0.06, 1.06, 0.05, x + at, 0.06, 0.06, white));
        [[-0.2, 0.2], [0.2, -0.2]].forEach(([a, b]) => kit.beam([x + a, 0.12, 0.06], [x + b, 1.06, 0.06], 0.045, white));
      });
      kit.box(1.3, 0.08, 0.09, 0, 1.17, 0.03, white);
      windowAt(kit, 0, 1.52, 0.02, 0.44, 0.44, white);
      kit.beam([0, 2.3, -0.1], [0, 2.3, 0.5], 0.08, dark);
      kit.beam([0, 2.28, 0.42], [0, 1.94, 0.42], 0.025, '#e6d3a4');
    });
    // 둥근 곳간
    kit.tube(0.44, 0.46, 2.62, 1.44, -0.05, -1.72, '#d5d8d6', 14);
    [0.4, 1, 1.6, 2.2].forEach((y) => kit.tube(0.465, 0.465, 0.05, 1.44, y, -1.72, '#9aa3a8', 14));
    kit.add(new THREE.SphereGeometry(0.47, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), '#5d6876', 1.44, 2.55, -1.72);
    kit.box(0.16, 2.5, 0.06, 1.44, 0, -1.26, '#5d6876');
    troughsOf(kit, '#a9743f', '#5f4129');
    balesOf(kit, [[-2.02, 0, -0.66, 1.45], [1.94, 0, -0.86, 0.5], [1.98, 0.28, -0.82, 0.9]]);
  },
  // 마구간: 앞이 트인 칸이 셋
  stable(kit) {
    const [wall, wood, dark] = ['#b98449', '#a9743f', '#5f4129'];
    kit.box(3.5, 0.44, 2.1, 0, -0.44, -0.62, '#8d8577');
    kit.box(3.2, 1.62, 0.09, 0, 0, -1.5, wall);
    for (let i = 0; i < 12; i += 1) kit.box(0.05, 1.56, 0.04, -1.43 + i * 0.26, 0.03, -1.55, i % 2 ? '#96653a' : '#c99a62');
    stallsOf(kit, 0.22, -1.48, 1.62, wall, wood, dark);
    [-1.6, 1.6].forEach((x) => windowAt(kit, x, 0.72, -0.62, 0.42, 0.36, dark, (Math.sign(x) * Math.PI) / 2));
    kit.within([0, 0, -0.62], 0, 1, () => gable(kit, 3.7, 2.5, 0.84, 1.6, '#c2a05a', dark, [3.2, 1.7, 1.52]));
    horseshoesOf(kit, 1.84, -0.62, '#c0beb6');
    // 말 매는 가로대
    [-0.62, 0.62].forEach((x) => kit.box(0.1, 0.66, 0.1, x, -0.04, 1.42, dark));
    kit.beam([-0.8, 0.58, 1.42], [0.8, 0.58, 1.42], 0.08, wood);
    balesOf(kit, [[1.42, 0, 0.86, 0.3], [1.5, 0, 1.24, 0.1], [1.46, 0.28, 1.04, 0.5]]);
    kit.tube(0.27, 0.24, 0.26, -1.42, 0, 1.02, wood, 12);
    kit.tube(0.22, 0.22, 0.03, -1.42, 0.24, 1.02, '#4fb4d8', 12);
  },
  // 큰 마구간: 앞뒤로 세 칸씩, 지붕 위에 창이 있다.
  stud(kit) {
    const [wall, wood, dark] = ['#efe6d2', '#a9743f', '#4f3a2a'];
    kit.box(3.5, 0.44, 3.3, 0, -0.44, 0, '#a5a6a5');
    kit.box(3.12, 1.62, 0.09, 0, 0, 0, wall);
    [0, Math.PI].forEach((turn) => kit.within([0, 0, 0], turn, 1, () => stallsOf(kit, 1.46, 0.05, 1.62, wall, wood, dark)));
    [-1.6, 1.6].forEach((x) => [-0.75, 0.75].forEach((z) => windowAt(kit, x, 0.72, z, 0.42, 0.4, dark, (Math.sign(x) * Math.PI) / 2)));
    gable(kit, 3.76, 3.9, 1.06, 1.6, '#4f6f8a', dark, [3.2, 2.94, 1.52]);
    kit.box(1.9, 0.5, 0.7, 0, 2.28, 0, wall);
    [-0.6, 0, 0.6].forEach((x) => [0, Math.PI].forEach((turn) => kit.within([0, 0, 0], turn, 1, () => windowAt(kit, x, 2.46, 0.36, 0.36, 0.22, dark))));
    gable(kit, 2.16, 1.16, 0.38, 2.76, '#4f6f8a', dark, [1.9, 0.68, 2.7]);
    kit.beam([0, 3.1, 0], [0, 3.42, 0], 0.06, dark);
    kit.beam([-0.2, 3.36, 0], [0.22, 3.36, 0], 0.06, '#e0a83a');
    horseshoesOf(kit, 1.92, 0, '#e0a83a');
    balesOf(kit, [[1.94, 0, 0.3, 1.5], [1.94, 0, -0.3, 1.6], [1.95, 0.28, 0, 1.55]]);
  },
});
// yard: 동물이 돌아다니는 자리(가운데에서 옆, 뒤 끝, 앞 끝), stalls: 말이 서는 자리 [옆, 앞, 돌린 각도]
const YARD = { wide: 1.86, from: -0.5, to: 1.48, corner: 2.85 };
const HIDES = [0.3, 0.4, 0.5].flatMap((y) => [[0.8, y, 2.02], [1.28, y, 2.02]]);
const STALLS = [-1.04, 0, 1.04].map((x) => [x, -0.56, 0]);
Object.assign(HOME_SIZE, {
  ranch: { size: 2.9, tall: 2.5, rank: 1, slim: 0.9, stand: [0, 3.12], craft: [-1.02, 1.98], post: [-1.02, 2.76], pile: HIDES },
  farm: { tall: 3, stand: [0, 3.12], craft: [-1.02, 1.98], post: [-1.02, 2.76], pile: HIDES },
  stable: { size: 2.25, tall: 2.7, rank: 1, stand: [0, 2.46], stalls: STALLS },
  stud: { tall: 3.6, stand: [0, 2.46], stalls: [[0, 0.62, 0], [-1.04, 0.62, 0], [1.04, 0.62, 0], [0, -0.62, Math.PI], [-1.04, -0.62, Math.PI], [1.04, -0.62, Math.PI]] },
});

/* ---------- 기르기 ---------- */

const pensOf = (item) => stepOf(item)?.pens || RECIPES[item.kind].pens || 0; // 목장에 둘 수 있는 수
const stallsIn = (item) => stepOf(item)?.stalls || RECIPES[item.kind].stalls || 0; // 마구간에 둘 수 있는 말의 수
const spaceIn = (item) => pensOf(item) + stallsIn(item) - (item.herd?.length || 0); // 더 둘 수 있는 수
const isGrown = ({ born }, now) => born === undefined || now - born >= RANCH.young;
const hidesOf = (item, now) => (item.herd || []).reduce((sum, beast) => sum + (isGrown(beast, now) ? BEASTS[beast.kind].hides : 0), 0); // 돌보는 이웃 없이 한 달에 모이는 가죽
// 같은 동물 어른이 둘이면 새끼를 낳는다. passed: 흐른 달. 태어난 새끼들을 돌려준다.
function breedIn(item, passed, now) {
  if (!pensOf(item) || !item.herd?.length) return [];
  const due = (item.due ||= {});
  const kinds = [...new Set(item.herd.map(({ kind }) => kind))];
  return kinds.flatMap((kind) => {
    const parents = item.herd.filter((beast) => beast.kind === kind && isGrown(beast, now));
    if (parents.length < 2) return [];
    due[kind] = (due[kind] || 0) + passed / BEASTS[kind].breeds;
    if (due[kind] < 1) return [];
    due[kind] = Math.min(due[kind] - 1, 1);
    if (spaceIn(item) < 1) return [];
    const { breed, look } = parents[Math.floor(scatter(item.no + now) * parents.length)];
    const baby = { kind, breed, look, born: +now.toFixed(2) };
    item.herd.push(baby);
    return [baby];
  });
}
// 이름마다 묶어서 센다. [{ breed, kind, many, young 새끼 수 }]
function breedsIn(herd = [], now = 0) {
  const rows = new Map();
  herd.forEach((beast) => {
    const row = rows.get(beast.breed) || { breed: beast.breed, kind: beast.kind, many: 0, young: 0 };
    row.many += 1;
    if (!isGrown(beast, now)) row.young += 1;
    rows.set(beast.breed, row);
  });
  return [...rows.values()];
}
// 여럿을 한마디로: 한 종류면 '한우', '한우 2마리', 여러 종류면 '동물 3마리'
const crowdOf = (list) => {
  const name = new Set(list.map(({ breed }) => breed)).size === 1 ? list[0].breed : '동물';
  return list.length === 1 ? name : `${name} ${list.length}마리`;
};

/* ---------- 그리기와 움직이기 ---------- */

// 돌려주는 것: { follow 묶인 동물을 데리고 가기, guests 지금 그릴 동물들, enter 넣은 동물이 문으로 걸어 들어가게 하기, placeOf 울타리 안 동물이 선 자리, clear }
function buildRanch({ scene, mergeGeometries, paint, heightAt, homes, beasts, game }) {
  const [side, fore, from, to, at, way] = Array.from({ length: 6 }, () => new THREE.Vector3());
  const [matrix, turnBy, long] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3()];
  const UP = new THREE.Vector3(0, 1, 0);
  const gap = (a, b) => (a.distanceTo(b) * RADIUS) / BODY;
  let bodies = new WeakMap(); // 동물 → 지금 어디에 어떻게 서 있는지
  let made = 0;

  // 건물에서 본 자리 [옆, 앞]
  function localOf(item, up) {
    side.crossVectors(item.up, item.way).normalize();
    at.subVectors(up, item.up).multiplyScalar(RADIUS / BODY);
    return [at.dot(side), at.dot(item.way)];
  }
  const inYard = (x, z) => {
    const wide = Math.min(Math.max(x, -YARD.wide), YARD.wide);
    const deep = Math.min(Math.max(z, YARD.from), YARD.to);
    const over = Math.max(Math.abs(wide) + Math.max(deep, 0) - YARD.corner, 0); // 잘라낸 귀퉁이로 나가지 않게
    return [wide - Math.sign(wide) * over * 0.5, deep - over * 0.5];
  };
  const spotIn = (n) => inYard((scatter(n) * 2 - 1) * YARD.wide, mix(YARD.from, YARD.to, scatter(n + 0.41)));
  function bodyOf(item, beast) {
    let body = bodies.get(beast);
    if (body) return body;
    made += 1;
    const [x, z] = spotIn(item.no + made * 0.73);
    body = { ...beast, seed: made * 1.7, x, z, angle: scatter(made + 0.2) * 6.28, path: [], time: scatter(made) * 4, up: new THREE.Vector3(), way: new THREE.Vector3(), stride: scatter(made + 0.6) * 6, going: 0, nod: 0, shown: 1, big: 1 };
    bodies.set(beast, body);
    return body;
  }
  // 울타리 안에서 어슬렁거리고 풀을 뜯는다. 막 들어온 것은 문을 지나 안으로 걸어간다.
  function graze(list, seconds) {
    list.forEach((body, i) => {
      const { stroll, stride, girth } = BEASTS[body.kind];
      body.time -= seconds;
      let moved = 0;
      if (body.path.length) {
        const [x, z, brisk] = body.path[0];
        const [dx, dz] = [x - body.x, z - body.z];
        const far = Math.hypot(dx, dz);
        const turn = Math.atan2(Math.sin(Math.atan2(dx, dz) - body.angle), Math.cos(Math.atan2(dx, dz) - body.angle));
        body.angle += turn * follow(brisk ? 8 : 3, seconds);
        moved = Math.min(far, (brisk ? 2.6 : stroll) * Math.max(Math.cos(turn), 0.15) * seconds);
        if (far > 0.001) {
          body.x += (dx / far) * moved;
          body.z += (dz / far) * moved;
        }
        if (far < 0.12 || body.time < -9) body.path.shift();
      } else if (body.time < 0) {
        body.seed += 1.37;
        body.time = 3 + scatter(body.seed) * 6;
        if (scatter(body.seed + 0.5) < 0.55) body.path = [spotIn(body.seed)];
      }
      // 서로 겹치지 않게 조금씩 비켜선다.
      if (!body.path[0]?.[2]) {
        list.forEach((other, k) => {
          if (k === i || other.path[0]?.[2]) return;
          const [dx, dz] = [body.x - other.x, body.z - other.z];
          const room = (girth * body.big + BEASTS[other.kind].girth * other.big) * 0.82;
          const far = Math.hypot(dx, dz) || 0.01;
          if (far >= room) return;
          const push = (room - far) * follow(2.4, seconds);
          body.x += (dx / far) * push;
          body.z += (dz / far) * push;
        });
        [body.x, body.z] = inYard(body.x, body.z);
      }
      beasts.step(body, moved, stride, seconds, !body.path.length && body.seed % 3 > 0.7);
    });
  }
  // 칸 안에 서서 가끔 고개만 숙인다.
  function rest(item, list, seconds) {
    const { stalls } = shapeOf(item);
    list.forEach((body, i) => {
      [body.x, body.z, body.angle] = stalls[i % stalls.length];
      body.time -= seconds;
      if (body.time < 0) Object.assign(body, { time: 2 + scatter(body.seed + body.time) * 5, bowed: !body.bowed });
      body.going = 0;
      body.nod += ((body.bowed ? 0.24 : 0) - body.nod) * follow(2, seconds);
    });
  }

  // 밧줄: 사람 손에서 첫 동물의 목으로, 그다음 동물의 목으로 늘어진다.
  const PIECES = 7;
  const kit = landmarkKit(THREE);
  kit.tube(0.02, 0.02, 1, 0, 0, 0, '#e6d3a4', 5);
  const rope = new THREE.InstancedMesh(mergeGeometries(kit.parts), paint, RANCH.rope * PIECES);
  Object.assign(rope, { count: 0, castShadow: true, frustumCulled: false, visible: false });
  scene.add(rope);
  const neckOf = (out, { kind, look, up, way: ahead }) => {
    const [, y, z] = BEAST_MODELS[look].neck;
    return out.copy(up).multiplyScalar((heightAt(up) || RADIUS) + BODY * (y + 0.06)).addScaledVector(ahead, BODY * (z + BEASTS[kind].girth * 0.2));
  };
  function tie(tied, me, clock) {
    let count = 0;
    from.copy(me.up).multiplyScalar(me.ground + BODY * (me.mounted ? 0.36 + (RIDES[me.mounted]?.seat ?? HORSE.seat) : 0.42)).addScaledVector(me.forward, BODY * (me.mounted ? -0.3 : 0.05));
    tied.forEach((beast) => {
      neckOf(to, beast);
      const far = from.distanceTo(to) / BODY;
      const sag = BODY * Math.max(0.42 - far * 0.09, 0.06) * (1 + 0.08 * Math.sin(clock * 2.1));
      const point = (out, k) => out.lerpVectors(from, to, k).addScaledVector(beast.up, -sag * 4 * k * (1 - k));
      for (let i = 0; i < PIECES; i += 1) {
        point(at, i / PIECES);
        point(way, (i + 1) / PIECES).sub(at);
        const size = way.length();
        matrix.compose(at, turnBy.setFromUnitVectors(UP, way.normalize()), long.set(BODY, size * 1.04, BODY));
        rope.setMatrixAt(count, matrix);
        count += 1;
      }
      from.copy(to);
    });
    rope.count = count;
    rope.visible = count > 0;
    if (count) rope.instanceMatrix.needsUpdate = true;
  }

  const waits = (beast, me) => beast.aboard || gap(beast.up, me.up) > HORSE.hear; // 배에 있거나 멀리서 기다리는 동물
  return {
    waits,
    // 묶인 동물을 한 줄로 데리고 간다. still: 배를 타거나 뛰는 중이라 기다리는지, guide(동물, 앞선 것의 자리): 터널 문으로 돌아갈 때 향할 자리
    follow({ me, still, seconds, guide = (beast, up) => up }) {
      let lead = me.up;
      game.herd.forEach((beast, i) => {
        if (beast.aboard) beast.up.copy(me.up);
        if (waits(beast, me)) return;
        const far = gap(beast.up, lead);
        const goal = guide(beast, lead);
        const moved = still ? 0 : beasts.trail(beast, goal, seconds, (goal !== lead && 0.4) || (i ? RANCH.stay : 2), RANCH.quick);
        // 산이나 집에 걸려 못 따라오면 내 뒤로 데려온다.
        beast.caught = !still && far > 7 && moved < seconds ? (beast.caught || 0) + seconds : 0;
        if (beast.caught > 1.2) {
          const back = [0, 0.7, -0.7, 1.4, -1.4].map((turn) => side.copy(me.forward).negate().applyAxisAngle(me.up, turn).multiplyScalar((3.4 * BODY) / RADIUS).add(me.up).normalize().clone()).find((up) => beasts.open(up, 0.3));
          if (back) {
            beast.up.copy(back);
            beast.way.copy(me.forward).addScaledVector(back, -me.forward.dot(back)).normalize();
          }
          beast.caught = 0;
        }
        beast.rest = moved ? 0 : (beast.rest || 0) + seconds;
        beasts.step(beast, moved, BEASTS[beast.kind].stride, seconds, beast.rest > 2.5);
        lead = beast.up;
      });
    },
    // 지금 그릴 동물들: 묶인 동물과, 가까운 목장과 마구간의 동물. film: 되감는 중인지(묶인 동물은 빼고 보여준다), out(말): 짐을 나르러 나가 있는지(packs.js가 그린다)
    guests({ me, away, film, out, clock, seconds }) {
      const tied = film || away > LIFE.reach ? [] : game.herd.filter((beast) => !beast.aboard && gap(beast.up, me.up) < RANCH.see);
      tie(me.flying ? [] : tied.filter((beast) => !waits(beast, me)), me, clock); // 하늘에 있으면 땅에서 기다리는 동물의 밧줄은 놓는다.
      if (away > LIFE.reach) return tied;
      const grow = Math.max(1, (away / HOME_LOOK.grow) ** HOME_LOOK.power); // 멀리서는 건물과 같이 커진다.
      return [...tied, ...homes.list.filter((item) => item.herd?.length && item.built === 1 && item.shown === 1 && gap(item.up, me.up) < RANCH.see).flatMap((item) => {
        const list = item.herd.map((beast) => bodyOf(item, beast));
        list.forEach((body, i) => { body.big = isGrown(item.herd[i], game.months) ? 1 : mix(RANCH.baby, 1, clamp01((game.months - item.herd[i].born) / RANCH.young)); });
        if (stallsIn(item)) rest(item, list, seconds);
        else graze(list, seconds);
        const here = list.filter((body, i) => !out(item.herd[i]));
        fore.copy(item.way).addScaledVector(item.up, -item.way.dot(item.up)).normalize();
        here.forEach((body) => {
          spotBy(body.up, item, [body.x * grow, body.z * grow]);
          body.way.copy(fore).applyAxisAngle(item.up, body.angle).addScaledVector(body.up, -body.way.dot(body.up)).normalize();
          body.big *= grow;
        });
        return here;
      })];
    },
    // 묶여 있던 자리에서 문을 지나 안으로 걸어 들어간다.
    enter(item, beast, up, i) {
      const body = bodyOf(item, beast);
      const [x, z] = localOf(item, up);
      Object.assign(body, { x, z, angle: Math.atan2(-x, 2.4 - z), time: 0 });
      const around = z < 2.6 ? [[Math.sign(x || 1) * 3.6, Math.min(z, 0), true], [Math.sign(x || 1) * 3.4, 3.4, true]] : []; // 옆이나 뒤에서는 돌아서 온다.
      body.path = [...(z < -1 && Math.abs(x) < 3 ? [[Math.sign(x || 1) * 3.6, z, true]] : []), ...around, [0, 3.5 + i * 0.4, true], [0, 1.3, true], [...spotIn(body.seed), true]];
    },
    // 울타리 안의 그 동물이 지금 선 자리. 아직 그린 적이 없으면 문 앞
    placeOf: (item) => spotBy(new THREE.Vector3(), item, [0, shapeOf(item).size + 0.8]),
    clear() {
      bodies = new WeakMap();
      rope.visible = false;
    },
  };
}
