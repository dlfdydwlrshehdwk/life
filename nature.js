// 땅 위에 자라는 것: 나무, 바위, 옹달샘, 철광맥. 멀리서 보이는 나무와 캐릭터가 베는 나무가 같은 나무라서, 베면 지구에서 사라진다.

// 여기 숫자를 바꾸면 느낌이 달라진다.
const NATURE_LOOK = {
  tree: 2.15 * BODY, // 나무 키
  rock: 0.9 * BODY, // 바위 크기
  iron: 1.05 * BODY, // 철광맥 크기
  spring: 1.1 * BODY, // 옹달샘 크기
  mountain: 0.0085, // 산줄기에 있는 산의 크기. 산은 땅의 일부라 사람 키를 따라가지 않는다. 모습은 mountains.js에 있다.
  // 사람 키를 한 변으로 하는 네모 땅 하나에 몇 개씩 있는지
  trees: 0.075 / BODY ** 2,
  rocks: 0.0045 / BODY ** 2,
  springs: 0.00014 / BODY ** 2,
  stones: 0.36, // 놓은 바위 가운데 남기는 몫. 위의 수를 바꾸면 번호가 밀리니 바위의 양은 이것으로 고친다. 나무는 고장마다 다르다(earth.js의 biomeAt에 있는 keep).
  // 이름난 숲(works.js의 WOODS). gap: 나무 사이, room: 이보다 가까이 붙지 않는다, blur: 줄이 안 보이게 흩는 정도(모두 사람 키의 몇 배), big: 다른 데 나무의 몇 배인지 [한가운데, 가장자리]
  woods: { gap: 0.56, room: 0.82, blur: 0.5, big: [1.6, 0.95] },
  shut: { cell: 0.25, trunk: 0.6, close: 0.8 }, // 이름난 숲을 못 지나가게 막는 칸의 크기, 줄기에서 이만큼 안과 이 둘을 더한 것의 두 배보다 좁은 틈은 막힌다.
  cradle: [55, 0.85, 0.7], // 태어난 자리에서 이만큼(키) 안에서는 덜 솎는다 [거리, 남기는 나무, 남기는 바위]. 처음에는 모두 손으로 모아야 한다.
  planted: 300, // 종류마다 심을 수 있는 나무 수
  chunks: 600, // 지구를 몇 조각으로 나눠 그릴지. 안 보이는 조각은 그리지 않는다.
  detail: 130 * BODY, // 이보다 멀리 있는 조각은 간단한 모형으로 그린다.
  dots: 0.24, // 이보다 높이 올라가면 나무를 몇 그루씩 뭉쳐 큰 나무 하나로 그린다.
  clump: 0.4, // 뭉쳤을 때 남기는 나무의 비율
};

// 철광석이 나는 곳. 실제로 이름난 철산 자리이고, 이 밖의 땅에서는 한 덩이도 나지 않는다. many: 광맥 수. 캐면 다시 생기지 않는다.
// 가까운 재령에서 대장간을 짓고 쇠도구를 갖추고, 더 넉넉히 캐려면 멀리 가야 한다.
// late: 나중에 더한 철산. 예전 저장의 번호가 밀리지 않게 모든 것을 놓은 다음 맨 뒤에 놓는다. 앞으로 더하는 철산에도 꼭 적는다.
const IRON = [
  { name: '랴오둥 철산', at: [41, 123], many: 6 },
  { name: '싱부름 철산', at: [22.3, 85.6], many: 10 }, // 인도
  { name: '필바라 철산', at: [-22.6, 118.4], many: 16 }, // 호주
  { name: '쿠르스크 철산', at: [51.5, 37], many: 10 }, // 러시아
  { name: '키루나 철산', at: [67.8, 20.3], many: 12 }, // 스웨덴
  { name: '메사비 철산', at: [47.4, -92.6], many: 12 }, // 미국
  { name: '이타비라 철산', at: [-19.8, -43.5], many: 14 }, // 브라질
  { name: '재령 철산', at: [38.4, 125.65], many: 10, late: true }, // 황해도. 한국에서 태어나면 가장 가깝다.
];

// 모으는 것마다: 무엇이 나오는지, 몇 번 휘둘러야 하는지, 몇 개가 나오는지. tool이 있으면 quick번만 휘두르고 하나 더 나온다.
// best: 더 좋은 도구. 있으면 swift번만 휘두르고 more개 더 나온다. finest: 가장 좋은 도구. fast번만 휘두르고 rich개 더 나온다.
// meat: 사냥하면 같이 나오는 고기
// must: 이 도구가 없으면 아예 못 한다. 동물의 움직임과 모형은 beasts.js에 있다.
const GATHER = {
  tree: { item: 'wood', name: '나무', verb: '나무 베기', hits: 5, amount: [2, 3], tool: 'axe', quick: 3, best: 'ironaxe', swift: 2, more: 2, finest: 'goldaxe', fast: 1, rich: 4, pose: 'chop' },
  rock: { item: 'stone', name: '돌', verb: '돌 캐기', hits: 6, amount: [2, 3], tool: 'pick', quick: 3, best: 'ironpick', swift: 2, more: 2, finest: 'gempick', fast: 1, rich: 4, pose: 'dig' },
  crag: { item: 'stone', name: '돌', verb: '돌 캐기', hits: 7, amount: [2, 3], tool: 'pick', quick: 4, best: 'ironpick', swift: 3, more: 2, finest: 'gempick', fast: 2, rich: 4, pose: 'dig', endless: true }, // 돌산(crags.js)
  spring: { item: 'water', name: '물', verb: '물 뜨기', hits: 2, amount: [1, 1], pose: 'scoop', endless: true },
  clam: { item: 'clam', name: '조개', verb: '조개 줍기', hits: 3, amount: [2, 3], pose: 'scoop', endless: true }, // 갯벌(fishing.js)
  iron: { item: 'iron', name: '철광석', verb: '철광석 캐기', hits: 5, amount: [2, 3], must: 'pick', best: 'ironpick', swift: 3, more: 1, finest: 'gempick', fast: 2, rich: 2, pose: 'dig' },
  deer: { item: 'hide', name: '가죽', verb: '사슴 잡기', hits: 2, amount: [1, 2], meat: 2, must: 'knife', pose: 'stab' },
  antelope: { item: 'hide', name: '가죽', verb: '영양 잡기', hits: 2, amount: [1, 2], meat: 2, must: 'knife', pose: 'stab' },
  bison: { item: 'hide', name: '가죽', verb: '들소 잡기', hits: 4, amount: [3, 4], meat: 5, must: 'knife', pose: 'stab' },
  cow: { item: 'hide', name: '가죽', verb: '소 잡기', hits: 3, amount: [2, 3], meat: 4, must: 'knife', pose: 'stab' },
  pig: { item: 'hide', name: '가죽', verb: '돼지 잡기', hits: 2, amount: [1, 2], meat: 4, must: 'knife', pose: 'stab' },
  horse: { item: 'hide', name: '가죽', verb: '말 잡기', hits: 3, amount: [2, 3], meat: 2, must: 'knife', pose: 'stab' },
  tame: { name: '말', verb: '말 길들이기', hits: 4, must: 'saddle', pose: 'tame' }, // 말을 잡지 않고 길들일 때
};
const MUST = { pick: '돌곡괭이가 있어야 철광석을 캘 수 있어요', knife: '쇠칼이 있어야 사냥할 수 있어요', saddle: '안장이 있어야 말을 길들일 수 있어요' };
const TREE_KINDS = ['pine', 'snowy', 'round', 'palm'];
// how: 동물에게 무엇을 하는지('hunt', 'rope', 'tame'). 동물이 아니면 없다.
const gatherOf = (node, how) => GATHER[(how === 'tame' && 'tame') || (TREE_KINDS.includes(node.kind) ? 'tree' : node.kind)];

/* ---------- 모형. 키 1, 바닥이 원점 ---------- */

function natureModels(mergeGeometries) {
  const model = (make) => {
    const kit = landmarkKit(THREE);
    make(kit);
    return mergeGeometries(kit.parts);
  };
  // 울퉁불퉁한 덩어리
  const lump = (kit, r, x, y, z, color, seed, squash = 1) => {
    const geometry = new THREE.IcosahedronGeometry(r, 1);
    const { position } = geometry.attributes;
    for (let i = 0; i < position.count; i += 1) {
      const [a, b, c] = [position.getX(i), position.getY(i), position.getZ(i)];
      const k = 0.86 + 0.28 * scatter(Math.round(a * 97 / r) + Math.round(b * 57 / r) * 3 + Math.round(c * 31 / r) * 7 + seed);
      position.setXYZ(i, a * k, b * k * squash, c * k);
    }
    geometry.deleteAttribute('normal');
    geometry.computeVertexNormals();
    kit.add(geometry, color, x, y, z);
  };
  const pine = (colors) => model((kit) => {
    kit.tube(0.05, 0.08, 0.3, 0, 0, 0, '#75543a', 6);
    [[0.32, 0.42, 0.2, 0], [0.26, 0.38, 0.42, 1], [0.18, 0.36, 0.64, 2]].forEach(([r, h, y, i]) => kit.tube(0.001, r, h, 0, y, 0, colors[i], 7, i * 0.5));
  });
  return {
    pine: pine(['#2f6444', '#3a7450', '#46855c']),
    snowy: pine(['#4c7a66', '#7fa396', '#eef3f5']),
    round: model((kit) => {
      kit.tube(0.05, 0.085, 0.42, 0, 0, 0, '#75543a', 6);
      kit.beam([0, 0.3, 0], [0.16, 0.5, 0.06], 0.045, '#75543a');
      lump(kit, 0.29, 0, 0.68, 0, '#4f8f46', 1);
      lump(kit, 0.2, 0.2, 0.55, 0.08, '#5fa050', 2);
      lump(kit, 0.18, -0.18, 0.58, -0.08, '#468540', 3);
    }),
    palm: model((kit) => {
      kit.beam([0, 0, 0], [0.05, 0.4, 0], 0.08, '#9b7650');
      kit.beam([0.05, 0.4, 0], [0.14, 0.76, 0], 0.065, '#a98458');
      for (let i = 0; i < 6; i += 1) {
        const [x, z] = [Math.cos(i * 1.047), Math.sin(i * 1.047)];
        kit.beam([0.14, 0.77, 0], [0.14 + x * 0.24, 0.84, z * 0.24], 0.07, i % 2 ? '#4f9450' : '#418246');
        kit.beam([0.14 + x * 0.23, 0.845, z * 0.23], [0.14 + x * 0.42, 0.68, z * 0.42], 0.05, i % 2 ? '#4f9450' : '#418246');
      }
    }),
    rock: model((kit) => {
      lump(kit, 0.55, 0, 0.3, 0, '#9a9a98', 5, 0.85);
      lump(kit, 0.32, 0.5, 0.15, 0.2, '#8a8b8c', 8, 0.8);
      lump(kit, 0.22, -0.42, 0.1, 0.34, '#adaca7', 11, 0.8);
    }),
    // 붉게 녹슨 바위 사이로 검은 쇳덩이가 번쩍인다.
    iron: model((kit) => {
      lump(kit, 0.52, 0, 0.3, 0, '#7d4a37', 31, 0.95);
      lump(kit, 0.36, 0.46, 0.18, 0.16, '#9a5a3f', 34, 0.85);
      lump(kit, 0.3, -0.42, 0.16, 0.2, '#6a3f33', 37, 0.85);
      [[0.1, 0.72, 0.16, 0.17], [-0.26, 0.55, 0.3, 0.14], [0.3, 0.5, 0.36, 0.13], [0.52, 0.42, 0.24, 0.12], [-0.05, 0.34, 0.5, 0.14], [-0.34, 0.5, -0.24, 0.14], [0.26, 0.56, -0.34, 0.14]].forEach(([x, y, z, r], i) => {
        kit.add(new THREE.OctahedronGeometry(r, 0), i % 2 ? '#3c4452' : '#8d9cb0', x, y, z, i);
      });
    }),
    spring: model((kit) => {
      kit.tube(0.62, 0.62, 0.05, 0, 0, 0, '#4fb4d8', 14);
      kit.tube(0.4, 0.4, 0.054, 0.05, 0, 0.03, '#7fd0e8', 12);
      for (let i = 0; i < 9; i += 1) lump(kit, 0.17 + 0.05 * scatter(i), Math.cos(i * 0.698) * 0.7, 0.05, Math.sin(i * 0.698) * 0.7, i % 2 ? '#9a9a98' : '#87898b', i + 20, 0.75);
    }),
  };
}

// 멀리서 쓰는 간단한 모형
function farModels(mergeGeometries) {
  const model = (make) => {
    const kit = landmarkKit(THREE);
    make(kit);
    return mergeGeometries(kit.parts);
  };
  return {
    pine: model((kit) => kit.tube(0.001, 0.3, 0.86, 0, 0.14, 0, '#3a7450', 5)),
    snowy: model((kit) => {
      kit.tube(0.14, 0.3, 0.5, 0, 0.14, 0, '#5f8a78', 5);
      kit.tube(0.001, 0.16, 0.38, 0, 0.62, 0, '#eef3f5', 5);
    }),
    round: model((kit) => {
      kit.tube(0.06, 0.08, 0.4, 0, 0, 0, '#75543a', 3);
      kit.add(new THREE.IcosahedronGeometry(0.34, 0), '#4f8f46', 0, 0.64, 0);
    }),
    rock: model((kit) => kit.add(new THREE.OctahedronGeometry(0.62, 0), '#98989a', 0, 0.2, 0)),
    iron: model((kit) => {
      kit.add(new THREE.OctahedronGeometry(0.62, 0), '#7d4a37', 0, 0.22, 0);
      kit.add(new THREE.OctahedronGeometry(0.3, 0), '#5c6676', 0.1, 0.66, 0.2);
    }),
    spring: model((kit) => kit.tube(0.7, 0.8, 0.08, 0, 0, 0, '#5fbcdc', 6)),
  };
}

// 지구 전체를 볼 때 여러 그루를 대신하는 큰 나무
function dotModels(mergeGeometries) {
  const model = (color, wide, high) => {
    const kit = landmarkKit(THREE);
    kit.tube(0.001, wide, high, 0, 0, 0, color, 4);
    return mergeGeometries(kit.parts);
  };
  return { pine: model('#35704a', 0.62, 1.9), snowy: model('#a9c2b8', 0.62, 1.9), round: model('#4b8a43', 0.8, 1.5), palm: model('#478c4b', 0.8, 1.3) };
}

/* ---------- 심을 자리 ---------- */

// 바다로 막힌 나라에서도 물을 뜰 수 있게 꼭 두는 옹달샘
const FIRST_SPRINGS = [[36.1, 127.3], [37.3, 127.2], [35.1, 135.9], [36.6, 140], [33.8, 113.2]];

// 가까이 있는 것을 빨리 찾는 칸
function buildBuckets(wide, radius) {
  const cells = new Map();
  const giants = new Map(); // 산은 칸보다 커서 걸치는 칸마다 적어둔다. 처음 자리를 정할 때만 쓴다.
  let widest = 0; // 칸에 넣은 것 가운데 가장 넓은 것
  const index = (v) => Math.floor(v / wide) + 512;
  const keyOf = (a, b, c) => (a * 1024 + b) * 1024 + c;
  // up에서 far 안에 걸치는 칸들. visit가 참을 주면 그만두고 참을 준다.
  const sweep = ({ x, y, z }, far, visit) => {
    const [a1, a2, b1, b2, c1, c2] = [index(x - far), index(x + far), index(y - far), index(y + far), index(z - far), index(z + far)];
    for (let a = a1; a <= a2; a += 1) for (let b = b1; b <= b2; b += 1) for (let c = c1; c <= c2; c += 1) if (visit(keyOf(a, b, c))) return true;
    return false;
  };
  return {
    cells,
    giants,
    add(node) {
      if (node.kind === 'mountain') {
        sweep(node.up, node.wide / 2 / radius + wide, (key) => {
          if (!giants.has(key)) giants.set(key, []);
          giants.get(key).push(node);
        });
        return;
      }
      widest = Math.max(widest, node.wide);
      const key = keyOf(index(node.up.x), index(node.up.y), index(node.up.z));
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(node);
    },
    remove(node) {
      const cell = cells.get(keyOf(index(node.up.x), index(node.up.y), index(node.up.z)));
      if (cell?.includes(node)) cell.splice(cell.indexOf(node), 1);
    },
    // 너비가 size인 것을 up에 놓으면 벌써 있는 것에 걸리는지. 십만 번 넘게 물으니 닿을 만한 칸만 본다.
    taken(up, size) {
      const { x, y, z } = up;
      const hits = ({ up: spot, wide: other }) => ((spot.x - x) ** 2 + (spot.y - y) ** 2 + (spot.z - z) ** 2) * radius * radius <= ((size + other) / 2) ** 2;
      return Boolean(giants.get(keyOf(index(x), index(y), index(z)))?.some(hits)) || sweep(up, (size + widest) / 2 / radius, (key) => cells.get(key)?.some(hits));
    },
    // up에서 wide 안쪽에 있을 만한 것들
    each(up, visit) {
      const [x, y, z] = [index(up.x), index(up.y), index(up.z)];
      for (let a = x - 1; a <= x + 1; a += 1) for (let b = y - 1; b <= y + 1; b += 1) for (let c = z - 1; c <= z + 1; c += 1) cells.get(keyOf(a, b, c))?.forEach(visit);
    },
  };
}

// 숲이 우거진 곳과 트인 풀밭이 번갈아 나오게 하는 무늬. 0.15~1
function groveAt({ x, y, z }) {
  const k = RADIUS / (9 * BODY);
  const wave = Math.sin(x * k + 1.7 * Math.sin(y * k * 0.6)) + Math.sin(y * k * 0.9 + 1.3 * Math.sin(z * k * 0.7)) + Math.sin(z * k * 1.1 + 1.5 * Math.sin(x * k * 0.5));
  return 0.15 + 0.85 * ease(-0.7, 0.9, wave);
}

// 이름난 숲(works.js의 WOODS)에 나무를 빽빽하게 모아 심는다. 그 안에 있던 다른 것은 빼고, 솎으려던 것은 남긴다. 한가운데로 갈수록 크고 촘촘해서 멀리서도 한 덩어리로 보인다.
// 앞의 번호가 밀리지 않게 모든 것을 놓은 다음에 부른다. 숲의 나무에는 wood에 숲의 이름이 있다. 돌려주는 것: Map(이름 → { at 한가운데, tall 나무가 몇 배로 큰지, nodes 거기 있는 나무들, fresh 새로 심은 것들, last 몇 그루까지 베어서 없앴는지 })
function plantStands({ nodes, buckets, put, spare, room, radius, heightAt }) {
  const stands = new Map();
  const [side, other] = [new THREE.Vector3(), new THREE.Vector3()];
  // 그 안에 있는 것을 모두 준다.
  const within = (start, wide) => {
    const inside = [];
    buckets.each(start, (node) => { if (node.up.distanceTo(start) * radius < wide && !['iron', 'spring', 'mountain'].includes(node.kind)) inside.push(node); });
    return inside;
  };
  const drop = (node) => {
    node.never = true;
    buckets.remove(node);
  };
  // 돌산은 산이라서(crags.js) 거기 있던 나무와 바위를 치우기만 한다.
  QUARRIES.forEach(({ at, many }) => within(direction(...at), (cragWide(many) + 0.4) * BODY).forEach(drop));
  WOODS.forEach((spot, site) => {
    const { name, at, tree = biomeAt(...at).tree || 'pine', tall = 1 } = spot;
    const start = direction(...at);
    const wide = wideOf(spot) * BODY;
    const inside = within(start, wide);
    const stay = inside.filter((node) => node.kind !== 'rock');
    inside.filter((node) => !stay.includes(node)).forEach(drop);
    stay.forEach((node) => spare.delete(node));
    const first = nodes.length;
    side.set(0, 1, 0).cross(start).normalize();
    other.crossVectors(start, side);
    const { gap, big, blur, room: near } = NATURE_LOOK.woods;
    for (let i = 0; ; i += 1) {
      const seed = site * 300 + i * 1.31;
      const far = (gap * Math.sqrt(tall) * Math.sqrt(i) + blur * scatter(seed + 0.2)) * BODY;
      if (far > wide) break;
      const up = start.clone().addScaledVector(side, (Math.cos(i * 2.4) * far) / radius).addScaledVector(other, (Math.sin(i * 2.4) * far) / radius).normalize();
      if (!heightAt(up)) continue;
      const edge = far / wide; // 가장자리로 갈수록 성기고 작다.
      if (scatter(seed + 0.5) < edge ** 6 * 0.6) continue;
      const kind = tree === 'mixed' ? ['round', 'round', 'pine'][Math.floor(scatter(seed + 0.7) * 3)] : tree;
      const size = mix(big[0], big[1], edge * edge) * (0.84 + 0.32 * scatter(seed + 0.9)) * tall;
      put(kind, up, NATURE_LOOK.tree * size, near * BODY * Math.sqrt(tall));
    }
    const fresh = nodes.slice(first);
    [...stay, ...fresh].forEach((node) => { node.wood = name; });
    stands.set(name, { at, tall, nodes: [...stay, ...fresh], fresh, last: 0 });
  });
  return stands;
}

// 언제나 같은 순서로 만들어서, 번호만 저장해도 어느 나무를 벴는지 알 수 있다.
function plantNodes({ land, points }, radius, heightAt, mountains) {
  const nodes = [];
  const buckets = buildBuckets(0.02, radius);
  const room = { tree: 0.62 * NATURE_LOOK.tree, rock: 0.7 * NATURE_LOOK.tree, iron: 0.8 * NATURE_LOOK.tree, spring: 1.1 * NATURE_LOOK.tree };
  const put = (kind, up, size, wide) => {
    if (buckets.taken(up, wide)) return;
    const node = { id: nodes.length, kind, up, size, wide };
    nodes.push(node);
    buckets.add(node);
  };
  // 산이 번호의 맨 앞을 차지한다. 그리거나 막는 것은 mountains.js가 하고, 여기서는 나무가 비켜 서게만 한다.
  mountains.spots.forEach(({ up, size }) => {
    const node = { id: nodes.length, kind: 'mountain', up, size, wide: size * 1.9 };
    nodes.push(node);
    buckets.add(node);
  });
  FIRST_SPRINGS.forEach((spot) => put('spring', direction(...spot), NATURE_LOOK.spring, room.spring));
  const [side, other] = [new THREE.Vector3(), new THREE.Vector3()];
  const spare = new Set(); // 너무 빽빽하지 않게 솎아낼 것
  const cradle = direction(...HOMES.대한민국);
  land.forEach(({ corners, lat, lon }, i) => {
    const first = nodes.length;
    const { tree, many = 0, color, keep = 1 } = biomeAt(lat, lon);
    const [a, b, c] = corners.map((k) => points[k]);
    const area = side.subVectors(b, a).cross(other.subVectors(c, a)).length() / 2;
    const sow = (much, salt, plant) => {
      const count = Math.floor(area * much + scatter(i + salt));
      for (let k = 0; k < count; k += 1) {
        const seed = i * 7 + k * 1.37 + salt;
        // 해안 절벽에 걸치지 않게 삼각형 가장자리는 조금 비운다.
        const [u, v] = [Math.sqrt(scatter(seed)) * 0.94, 0.04 + 0.92 * scatter(seed + 0.4)];
        plant(a.clone().multiplyScalar(1 - u).addScaledVector(b, u * (1 - v)).addScaledVector(c, u * v).normalize(), seed);
      }
    };
    const icy = color === SNOW;
    sow(icy ? 0 : NATURE_LOOK.springs, 0.31, (up) => put('spring', up, NATURE_LOOK.spring, room.spring));
    sow(NATURE_LOOK.rocks * (tree === 'palm' ? 1.4 : 1), 0.62, (up, seed) => put('rock', up, NATURE_LOOK.rock * (0.75 + 0.6 * scatter(seed + 0.9)), room.rock));
    if (tree) {
      sow(NATURE_LOOK.trees * Math.min(many, 0.55), 0.2, (up, seed) => {
        if (scatter(seed + 0.5) > groveAt(up)) return;
        const kind = tree === 'mixed' ? ['round', 'round', 'pine'][Math.floor(scatter(seed + 0.7) * 3)] : tree;
        const size = 0.75 + 0.5 * scatter(seed + 0.9);
        put(kind, up, size * NATURE_LOOK.tree, room.tree * size);
      });
    }
    // 숲은 숲대로 두고 트인 데를 더 솎는다. 그래야 듬성듬성해지지 않고 숲과 풀밭이 나뉜다.
    nodes.slice(first).forEach((node) => {
      const [far, wood, stone] = NATURE_LOOK.cradle;
      const born = node.up.distanceTo(cradle) * radius < far * BODY;
      const share = node.kind === 'rock' ? (born ? stone : NATURE_LOOK.stones) : keep === 1 ? 1 : born ? wood : keep * (0.35 + groveAt(node.up));
      if (scatter(node.id + 0.63) > share) spare.add(node);
    });
  });
  // 철광맥은 맨 뒤에 놓는다. 그래야 앞의 나무와 바위 번호가 그대로라서 예전 저장이 이어진다.
  const veinsOf = (late) => IRON.forEach(({ at, many, late: added = false }, site) => {
    if (added !== late) return;
    const start = direction(...at);
    side.set(0, 1, 0).cross(start).normalize();
    other.crossVectors(start, side);
    const last = nodes.length + many;
    for (let i = 0; i < 700 && nodes.length < last; i += 1) {
      const far = (2.7 * Math.sqrt(i) * BODY) / radius;
      const up = start.clone().addScaledVector(side, Math.cos(i * 2.4) * far).addScaledVector(other, Math.sin(i * 2.4) * far).normalize();
      if (!heightAt(up)) continue;
      const before = nodes.length;
      put('iron', up, NATURE_LOOK.iron * (0.85 + 0.35 * scatter(i + site * 50)), room.iron);
      if (nodes.length > before) nodes[before].site = site;
    }
  });
  veinsOf(false);
  // 산에 심는 나무와 분화구의 호수. 자리가 안 맞는 것도 번호는 차지하게 해서 언제나 같은 번호가 되게 한다.
  buckets.giants.clear();
  mountains.groves().forEach(({ kind, up, size, pond, lake, ok }) => {
    const wide = kind === 'spring' ? size * 2 : room.tree * 0.8;
    let free = ok && heightAt(up) > 0 && !mountains.barren({ kind, up, pond });
    const inTheWay = [];
    if (free) buckets.each(up, (other) => { if (other.up.distanceTo(up) * radius <= (wide + other.wide) / 2) inTheWay.push(other); });
    // 이름난 호수는 먼저 있던 것을 밀어내고 들어선다. 밀려난 것은 번호만 남는다.
    if (pond) inTheWay.forEach((other) => {
      other.never = true;
      buckets.remove(other);
    });
    else free &&= !inTheWay.length;
    const node = { id: nodes.length, kind, up, size, wide, pond, lake, never: !free }; // lake: 물은 mountains.js가 그리는 큰 호수
    nodes.push(node);
    if (free) buckets.add(node);
  });
  // 들판의 옹달샘은 없앴다. 물은 우물에서 얻고, 산꼭대기의 호수만 남는다. 다른 것의 번호와 자리가 밀리지 않게 자리만 잡았다가 뺀다.
  nodes.forEach((node) => {
    if (node.kind !== 'spring' || node.pond || node.never) return;
    node.never = true;
    buckets.remove(node);
  });
  veinsOf(true);
  // 앞으로 새로 더하는 자연물은 이 숲과 돌산보다 뒤에 놓는다. 숲을 더할 때도 목록의 맨 끝이 아니면 뒤의 번호가 밀린다.
  const from = nodes.length;
  const stands = plantStands({ nodes, buckets, put, spare, room, radius, heightAt });
  // 솎는 것도 자리와 번호는 그대로 두고 맨 나중에 뺀다. 먼저 빼면 다른 것이 그 자리에 들어서서 번호가 모두 달라진다.
  spare.forEach((node) => {
    node.never = true;
    buckets.remove(node);
  });
  return { nodes, buckets, stands, from };
}

/* ---------- 그리기 ---------- */

// 돌려주는 것: { nodes, near(자리, 거리) → 가까운 것들, remove(번호), show/hide, update }
function buildNature({ scene, mergeGeometries, radius, uniforms, map, heightAt, mountains }) {
  const models = natureModels(mergeGeometries);
  const simple = farModels(mergeGeometries);
  const dots = dotModels(mergeGeometries);
  const paints = Object.fromEntries(['leafy', 'green', 'stone'].map((kind) => [kind, shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), uniforms, kind)]));
  const paintOf = { round: paints.leafy, pine: paints.green, snowy: paints.green, palm: paints.green, rock: paints.stone, iron: paints.stone, spring: paints.stone };
  const { nodes, buckets, stands, from } = plantNodes(map, radius, heightAt, mountains);
  const skyward = new THREE.Vector3(0, 1, 0);
  const pose = new THREE.Object3D();
  const nothing = new THREE.Matrix4().makeScale(0, 0, 0);
  // shake: 기울어진 정도, way: 기우는 쪽
  const matrixOf = ({ id, up, size }, out, lean) => {
    // 비탈에서는 아래쪽이 뜨지 않게 조금 더 묻는다.
    pose.position.copy(up).multiplyScalar((heightAt(up) || radius) - size * (0.02 + 0.08 * Math.min(mountains.steepAt(up), 2)));
    pose.quaternion.setFromUnitVectors(skyward, up);
    pose.rotateY(scatter(id + 0.1) * 6.28);
    if (lean) pose.quaternion.premultiply(lean);
    pose.scale.setScalar(size);
    pose.updateMatrix();
    return out.copy(pose.matrix);
  };

  // 가까운 것끼리 한 조각으로 묶는다.
  const hubs = Array.from({ length: NATURE_LOOK.chunks }, (_, i) => {
    const y = 1 - ((i + 0.5) / NATURE_LOOK.chunks) * 2;
    const wide = Math.sqrt(1 - y * y);
    return { up: new THREE.Vector3(Math.cos(i * 2.39996) * wide, y, Math.sin(i * 2.39996) * wide), wide: 0, lists: {}, meshes: [] };
  });
  const matrix = new THREE.Matrix4();
  const sortInto = (list) => {
    if (!list.length) return; // 옹달샘만 있던 칸
    let best = null;
    let closest = -2;
    hubs.forEach((hub) => {
      const dot = hub.up.dot(list[0].up);
      if (dot > closest) [best, closest] = [hub, dot];
    });
    list.forEach((node) => (best.lists[node.kind] ||= []).push(node));
  };
  buckets.cells.forEach(sortInto);
  const dice = Float64Array.from(nodes, ({ id }) => scatter(id + 0.4)); // 줄 세울 때마다 다시 셈하지 않는다.
  hubs.forEach((hub) => Object.entries(hub.lists).forEach(([kind, list]) => {
    list.sort((a, b) => dice[a.id] - dice[b.id]); // 앞에서부터 일부만 그려도 고루 남게 섞는다.
    const mesh = new THREE.InstancedMesh(models[kind], paintOf[kind], list.length);
    list.forEach((node, i) => {
      hub.wide = Math.max(hub.wide, node.up.distanceTo(hub.up));
      Object.assign(node, { mesh, slot: i });
      mesh.setMatrixAt(i, node.lake ? nothing : matrixOf(node, matrix));
    });
    mesh.computeBoundingSphere();
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    hub.meshes.push({ mesh, near: models[kind], far: simple[kind] || models[kind], dot: dots[kind], many: list.length });
    scene.add(mesh);
  }));

  // 지금 손대고 있는 것은 따로 그려서 흔들고 쓰러뜨린다.
  const actors = Object.fromEntries([...TREE_KINDS, 'rock', 'iron'].map((kind) => {
    const mesh = new THREE.InstancedMesh(models[kind], paintOf[kind], 1);
    Object.assign(mesh, { castShadow: true, frustumCulled: false, visible: false });
    scene.add(mesh);
    return [kind, mesh];
  }));
  const place = (node, value) => {
    if (!node.mesh) return; // 자리가 안 맞아 번호만 있는 것
    node.mesh.setMatrixAt(node.slot, value);
    node.mesh.instanceMatrix.needsUpdate = true;
  };
  // 캐릭터가 심은 나무. 처음부터 있던 나무와 따로 둔다.
  const planted = [];
  const groves = Object.fromEntries(['round', 'pine'].map((kind) => {
    const mesh = new THREE.InstancedMesh(models[kind], paintOf[kind], NATURE_LOOK.planted);
    Object.assign(mesh, { frustumCulled: false, castShadow: true, receiveShadow: true, visible: false });
    for (let i = 0; i < NATURE_LOOK.planted; i += 1) mesh.setMatrixAt(i, nothing);
    scene.add(mesh);
    return [kind, { mesh, free: Array.from({ length: NATURE_LOOK.planted }, (_, i) => NATURE_LOOK.planted - 1 - i) }];
  }));
  let sown = 0;
  let held = null; // 지금 손대고 있는 것
  const lean = new THREE.Quaternion();
  const squash = new THREE.Vector3();
  const spot = new THREE.Vector3();

  /* 이름난 숲은 나무가 빽빽해서 지나가지 못한다. 땅을 작은 칸으로 나눠 남은 나무 둘레를 칠해 두고, 나무가 없어지면 다음에 물어볼 때 다시 칠한다. */
  const SPAN = radius / BODY;
  const { cell, trunk, close } = NATURE_LOOK.shut;
  const thickets = [...stands].map(([name, { at, tall, nodes: list }]) => {
    const up = direction(...at);
    const side = new THREE.Vector3(0, 1, 0).cross(up).normalize();
    const half = Math.ceil((Math.max(...list.map((node) => node.up.distanceTo(up))) * SPAN + trunk * tall + close * 2 + 1) / cell);
    return { name, up, side, fore: new THREE.Vector3().crossVectors(up, side), half, near: Math.cos((half * cell) / SPAN), wide: half * 2 + 1, tall, list, cells: null };
  });
  // 남은 나무 둘레를 넉넉히 칠하고, 바깥에서부터 칠하지 않은 데로 번져 나간 다음, 넉넉히 칠한 만큼 다시 다가간다. 그래서 나무 사이의 좁은 틈과 숲속의 빈터는 막힌 채로 남는다.
  function paintWood(wood) {
    const { up, side, fore, half, wide, tall, list } = wood;
    const [thick, shut] = [new Uint8Array(wide * wide), new Uint8Array(wide * wide).fill(1)];
    const stamp = (cells, x, z, size, value) => {
      for (let q = Math.max(Math.ceil(z - size), 0); q <= Math.min(z + size, wide - 1); q += 1) for (let p = Math.max(Math.ceil(x - size), 0); p <= Math.min(x + size, wide - 1); p += 1) if ((p - x) ** 2 + (q - z) ** 2 <= size * size) cells[q * wide + p] = value;
    };
    list.forEach((node) => { if (!node.gone && !node.never && !node.bald) stamp(thick, (node.up.dot(side) * SPAN) / cell + half, (node.up.dot(fore) * SPAN) / cell + half, (trunk * Math.sqrt(tall) + close) / cell, 1); });
    const line = [0];
    const seen = new Uint8Array(wide * wide);
    seen[0] = 1;
    while (line.length) {
      const n = line.pop();
      const [x, z] = [n % wide, Math.floor(n / wide)];
      shut[n] = 0;
      let rim = false; // 칠한 칸과 맞닿았는지
      [[x - 1, z], [x + 1, z], [x, z - 1], [x, z + 1]].forEach(([p, q]) => {
        const next = q * wide + p;
        if (p < 0 || q < 0 || p >= wide || q >= wide || seen[next]) return;
        if (thick[next]) {
          rim = true;
          return;
        }
        seen[next] = 1;
        line.push(next);
      });
      if (rim) stamp(shut, x, z, close / cell, 0);
    }
    wood.cells = shut;
  }
  const repaint = ({ wood }) => { if (wood) thickets.find(({ name }) => name === wood).cells = null; };
  const veins = nodes.filter(({ kind }) => kind === 'iron');
  const nature = {
    nodes,
    planted,
    gentle: (up) => mountains.gentle(up) && !nature.woodAt(up), // 동물이 다닐 만한 데인지. 산비탈이 가파르거나 너무 높거나 이름난 숲이면 아니다.
    // 나무가 빽빽해서 못 지나가는 자리면 그 숲의 이름, 아니면 ''. 다 벤 데는 보통 땅이다.
    woodAt(up) {
      const wood = thickets.find((each) => up.dot(each.up) > each.near);
      if (!wood) return '';
      if (!wood.cells) paintWood(wood);
      const [x, z] = [wood.side, wood.fore].map((way) => Math.round((up.dot(way) * SPAN) / cell) + wood.half);
      return wood.cells[z * wood.wide + x] ? wood.name : '';
    },
    late: [...veins.filter(({ site }) => IRON[site].late), ...[...stands.values()].flatMap(({ fresh }) => fresh)], // 나중에 더한 철산의 광맥과 이름난 숲의 나무
    from, // 이름난 숲의 나무는 이 번호부터다. 숲을 고치면 여기부터 번호가 달라진다.
    // 이름난 숲을 벤 만큼(share 0~1) 비운다. camps: 나무꾼 집의 자리들. 거기서 가까운 나무부터, 없으면 숲의 가장자리부터 없앤다.
    // 벤 양은 mines.js가 센다. 달라졌을 때만 고치고, 한번 없앤 나무는 restore를 부를 때까지 그대로 둔다.
    thin(name, share, camps = []) {
      const stand = stands.get(name);
      const { nodes: list } = stand;
      const last = Math.floor(list.length * share);
      if (stand.last === last || (held && list.includes(held))) return;
      const more = last - stand.last;
      stand.last = last;
      repaint(list[0]);
      if (more < 0) {
        list.filter(({ thin }) => thin).forEach((node) => {
          node.thin = false;
          if (node.was) return; // 마을이나 터에서 치운 것은 건드리지 않는다.
          node.never = false;
          node.bald = mountains.barren(node);
          if (!node.bald) buckets.add(node);
          if (!node.gone) place(node, node.bald ? nothing : matrixOf(node, matrix));
        });
        return;
      }
      const start = direction(...stand.at);
      const far = (node) => (camps.length ? Math.min(...camps.map((up) => up.distanceTo(node.up))) : -node.up.distanceTo(start)) + (1.4 * BODY * scatter(node.id + 0.77)) / radius;
      const order = new Map(list.filter(({ thin }) => !thin).map((node) => [node, far(node)]));
      [...order.keys()].sort((a, b) => order.get(a) - order.get(b)).slice(0, more).forEach((node) => {
        Object.assign(node, { thin: true, was: Boolean(node.never) });
        if (node.was) return;
        node.never = true;
        if (!node.bald) buckets.remove(node);
        if (!node.gone) place(node, nothing);
      });
    },
    // 철산마다 남은 광맥 수
    veinsAt: (site) => veins.filter((node) => node.site === site && !node.gone).length,
    // 집이 선 자리를 못 지나가게 막는다.
    block(up, size) {
      const node = { id: -1, kind: 'house', up, size, wide: size * 2 };
      buckets.add(node);
      return node;
    },
    unblock: (node) => buckets.remove(node),
    // 마을이 들어설 자리의 나무와 바위를 처음부터 없앤다. 번호는 그대로라서 저장에는 영향이 없다.
    clear(up, far) {
      const inside = [];
      nature.around(up, far, (node) => { if (node.kind !== 'house') inside.push(node); });
      inside.forEach((node) => {
        node.never = true;
        buckets.remove(node);
        place(node, nothing);
        repaint(node);
      });
    },
    // 산의 모양이 정해지면 둘레의 나무와 바위를 비탈에 맞춰 다시 세운다. 너무 높거나 가파른 데 있는 것은 없앤다.
    settle(up, far) {
      nature.within(up, far, (node) => {
        if (node.never) return;
        const bald = mountains.barren(node);
        if (bald !== Boolean(node.bald)) {
          node.bald = bald;
          repaint(node);
          if (bald) buckets.remove(node);
          else buckets.add(node);
        }
        if (!node.gone) place(node, bald || node.lake ? nothing : matrixOf(node, matrix));
      });
    },
    // 심을 자리가 남지 않았으면 null
    plant(kind, up) {
      const grove = groves[kind];
      if (!grove.free.length) return null;
      sown += 1;
      const node = { id: 500000 + sown, kind, up, size: 0, full: NATURE_LOOK.tree * (0.85 + 0.3 * scatter(sown + 0.9)), wide: 0, planted: true, mesh: grove.mesh, slot: grove.free.pop() };
      grove.mesh.visible = true;
      planted.push(node);
      buckets.add(node);
      return node;
    },
    // k: 자란 정도 0~1
    grow(node, k) {
      const size = node.full * (0.16 + 0.84 * k);
      if (Math.abs(size - node.size) < node.full * 0.004 && node.grown === k >= 1) return;
      Object.assign(node, { size, grown: k >= 1 });
      place(node, matrixOf(node, matrix));
    },
    uproot(node) {
      if (!planted.includes(node)) return;
      planted.splice(planted.indexOf(node), 1);
      buckets.remove(node);
      place(node, nothing);
      groves[node.kind].free.push(node.slot);
    },
    // up에서 far 안쪽에 있는 것을 하나씩 살핀다.
    around(up, far, visit) {
      buckets.each(up, (node) => {
        if (node.gone) return;
        const distance = node.up.distanceTo(up) * radius;
        if (distance < far) visit(node, distance);
      });
    },
    // around보다 훨씬 넓게 볼 때. up에서 far(지구 반지름이 1) 안쪽에 있는 것을 하나씩 살핀다. 심은 나무는 빠진다.
    within(up, far, visit) {
      hubs.forEach((hub) => {
        if (hub.up.distanceTo(up) > far + hub.wide) return;
        Object.values(hub.lists).forEach((list) => list.forEach((node) => { if (node.up.distanceToSquared(up) < far * far) visit(node); }));
      });
    },
    // 따로 그리기 시작하거나 끝낸다.
    pick(node) {
      if (!actors[node.kind]) return;
      held = node;
      place(node, nothing);
      actors[node.kind].visible = true;
      nature.bend(node, skyward, 0, 1);
    },
    drop(node) {
      if (!actors[node.kind]) return;
      actors[node.kind].visible = false;
      held = null;
      place(node, node.gone ? nothing : matrixOf(node, matrix));
    },
    // axis를 축으로 angle만큼 기울이고, 크기를 big배로
    bend(node, axis, angle, big) {
      const actor = actors[node.kind];
      if (!actor) return;
      matrixOf(node, matrix, lean.setFromAxisAngle(axis, angle)).scale(squash.setScalar(Math.max(big, 0.0001)));
      actor.setMatrixAt(0, matrix);
      actor.instanceMatrix.needsUpdate = true;
    },
    // 밑동도 남기지 않고 평평한 땅으로 되돌린다.
    remove(node) {
      node.gone = true;
      place(node, nothing);
      repaint(node);
    },
    restore() {
      [...planted].forEach(nature.uproot);
      stands.forEach((stand, name) => nature.thin(name, 0));
      nodes.filter(({ gone }) => gone).forEach((node) => {
        node.gone = false;
        place(node, node.never || node.bald ? nothing : matrixOf(node, matrix));
        repaint(node);
      });
    },
    // 지구 뒤쪽에 있는 조각은 그리지 않고, 멀리 있는 조각은 간단하게 그린다. high: 카메라가 얼마나 높은지
    update(eye, high) {
      const far = eye.length();
      spot.copy(eye).normalize();
      const small = high > NATURE_LOOK.dots;
      const horizon = Math.acos(Math.min(radius / far, 1)) + 0.26;
      hubs.forEach(({ up, meshes }) => {
        const visible = up.dot(eye) / far > Math.cos(Math.min(horizon, Math.PI));
        const close = high < NATURE_LOOK.detail && up.distanceTo(spot) * radius < NATURE_LOOK.detail + 0.05;
        meshes.forEach(({ mesh, near, far: rough, dot, many }) => {
          // 지구 전체를 볼 때 바위와 샘은 점보다 작아서 뺀다.
          mesh.visible = visible && (!small || Boolean(dot));
          mesh.geometry = close ? near : (small && dot) || rough;
          mesh.count = small && dot ? Math.ceil(many * NATURE_LOOK.clump) : many;
        });
      });
    },
  };
  return nature;
}
