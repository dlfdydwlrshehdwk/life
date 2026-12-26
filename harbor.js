// 항구: 바닷길 찾기, 항구와 화물선의 모형, 어느 항구가 어느 창고를 맡는지, 무엇을 어디로 보내는지, 배가 오가는 모습
//
// 항구는 바닷가에만 선다. 바다가 이어진 항구끼리는 길을 깔지 않아도 바닷길이 저절로 이어진다.
// 항구에도 창고(making.js의 keeps)가 있고, 가까운 창고와 차도로 이어진 창고까지 함께 맡는다. 이름은 건물의 label, 보낼 물건은 sends에 있다(차고와 같다).
// 물건을 옮기는 셈은 town.js의 ship이 한다. 달리는 배는 보여주기만 하는 것이라 저장하지 않는다.
// 사람이 타고 가는 일은 life.js의 '항구'에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리와 빠르기는 사람 키의 몇 배
const HARBOR = {
  carry: 60, // 배 한 척이 한 달에 나르는 양
  clear: 0.2, // 바닷길은 땅에서 이만큼(도) 떨어진다.
  berth: 5.5, // 배를 대는 자리. 항구 한가운데에서 바다 쪽으로
  out: 2.3, // 짐 싣는 배가 먼저 와 있으면 여객선은 이만큼 더 나가서 댄다.
  back: 1.7, // 항구 한가운데는 물가에서 이만큼 안쪽이다.
  speed: 7, // 화물선이 항구 가까이에서 가는 빠르기. 먼바다에서는 바닷길이 길수록 빨라진다.
  haste: 80, // 바닷길 길이를 이걸로 나눈 만큼 먼바다에서 더 빠르다.
  wait: 5, // 항구에 서 있는 시간(초)
  sail: 24, // 타고 갈 때 흐르는 시간을 재는 빠르기. 큰 범선보다 두 배 넘게 빠르다.
  trip: [4.5, 14], // 타고 가는 시간(초). 가까운 곳과 가장 먼 곳
  deck: 1.2, // 여객선 앞쪽 갑판의 높이
  stand: 1.65, // 사람이 서는 자리. 배 한가운데에서 앞으로
  ride: 1.5, // 타고 갈 때 멀리서 커지는 정도. 클수록 덜 커진다.
  view: 42, // 타고 갈 때의 카메라 거리
  hold: 13, // 자리가 빌 때까지 항구에서 이만큼 떨어져 기다린다.
  far: 0.6, // 멀리서 볼 때 배가 커지는 정도(건물은 1)
  car: [0.58, 0.55], // 차를 싣는 배에서 차가 서는 자리: 갑판의 높이, 배 한가운데에서 앞으로
};
const shipsIn = (item) => stepOf(item)?.ships || RECIPES[item.kind].ships || 0; // 항구에 있는 배의 수. 항구가 아니면 0

/* ---------- 바닷길 ---------- */

// 지도에서는 막혔지만 배가 지나다니는 좁은 바다. 앞뒤 끝은 가까운 큰바다에 이어진다. [위도, 경도]
const STRAITS = [
  [[25.9, 55], [26.45, 56.4], [25.6, 57]], // 호르무즈 해협
  [[13.95, 42.34], [13.2, 42.98], [12.5, 43.58], [12, 44.1]], // 바브엘만데브 해협
  [[39.7, 25.4], [40.2, 26.4], [40.7, 27.7], [41.1, 29.05], [41.7, 29.4]], // 다르다넬스와 보스포루스 해협
];
// opens(): 지금 열려 있는 운하들의 이름(canals.js). 열린 운하의 route도 좁은 바다로 친다.
// 돌려주는 것: { seaOf(자리) 어느 바다인지(닿는 바다가 없으면 -1), lane(자리, 자리) 바닷길을 이루는 점들(없으면 null), reset 운하가 열리거나 닫히면 다시 찾게 한다 }
function buildSeaways(coastAt, opens) {
  const ROWS = 180;
  const { clear } = HARBOR;
  const mid = new THREE.Vector3();
  let [nodes, cells, seas] = [null, null, null]; // 바다에 1도마다 찍은 점들, 칸 번호 → 점 번호, 점마다 어느 바다인지
  let wide = 0; // 큰바다에 찍은 점의 수. 그 뒤의 점은 좁은 바다의 것이다.
  const countOf = (row) => Math.max(Math.round(360 * Math.cos(THREE.MathUtils.degToRad(row - 90))), 4);
  // 두 자리 사이가 내내 바다인지
  function open(a, b, wide = clear * 0.8, step = 0.3) {
    const many = Math.ceil(THREE.MathUtils.radToDeg(a.distanceTo(b)) / step);
    for (let i = 1; i < many; i += 1) if (coastAt(mid.copy(a).lerp(b, i / many).normalize()) < wide) return false;
    return true;
  }
  // 그 자리 둘레 reach칸 안의 점들
  function around(up, reach, each) {
    const { lat, lon } = spotOf(up);
    const middle = Math.round(lat + 90);
    for (let row = Math.max(middle - reach, 1); row <= Math.min(middle + reach, ROWS - 1); row += 1) {
      const many = countOf(row);
      const at = Math.round(((lon + 180) / 360) * many);
      const side = Math.min(Math.ceil(reach / Math.max(Math.cos(THREE.MathUtils.degToRad(row - 90)), 0.05) / (360 / many)), many >> 1);
      for (let i = at - side; i <= at + side; i += 1) {
        const node = cells[row * 360 + (((i % many) + many) % many)];
        if (node >= 0) each(node);
      }
    }
  }
  function build() {
    nodes = [];
    cells = new Int32Array(ROWS * 360).fill(-1);
    for (let row = 1; row < ROWS; row += 1) {
      const many = countOf(row);
      for (let i = 0; i < many; i += 1) {
        const up = direction(row - 90, -180 + (i * 360) / many);
        const far = coastAt(up);
        if (far <= clear) continue;
        cells[row * 360 + i] = nodes.length;
        nodes.push({ up, near: far < 0.7, links: null });
      }
    }
    wide = nodes.length;
  }
  // 좁은 바다와 열린 운하를 잇고, 어디까지 한 바다인지 다시 센다.
  function wire() {
    if (!nodes) build();
    else {
      for (let node = 0; node < wide; node += 1) if (nodes[node].links) nodes[node].links = nodes[node].links.filter((to) => to < wide);
      nodes.length = wide;
    }
    const straits = [...STRAITS, ...opens().map((id) => CANALS[id].route)].map((list) => {
      const first = nodes.length;
      list.forEach(([lat, lon], i) => nodes.push({ up: direction(lat, lon), near: true, links: [i ? first + i - 1 : -1, i < list.length - 1 ? first + i + 1 : -1].filter((n) => n >= 0) }));
      return [first, nodes.length - 1];
    });
    straits.flat().forEach((end) => {
      const list = [];
      around(nodes[end].up, 2, (node) => list.push([node, nodes[node].up.distanceToSquared(nodes[end].up)]));
      list.sort((a, b) => a[1] - b[1]).slice(0, 4).forEach(([node]) => {
        nodes[end].links.push(node);
        linksOf(node).push(end);
      });
    });
    // 이어진 바다끼리 같은 번호를 준다.
    seas = new Int32Array(nodes.length).fill(-1);
    let sea = 0;
    for (let start = 0; start < nodes.length; start += 1) {
      if (seas[start] >= 0) continue;
      const left = [start];
      seas[start] = sea;
      while (left.length) linksOf(left.pop()).forEach((next) => {
        if (seas[next] >= 0) return;
        seas[next] = sea;
        left.push(next);
      });
      sea += 1;
    }
  }
  function linksOf(from) {
    const node = nodes[from];
    if (node.links) return node.links;
    node.links = [];
    around(node.up, 1, (to) => { if (to !== from && open(node.up, nodes[to].up)) node.links.push(to); });
    return node.links;
  }
  // 항구 앞에서 곧장 나갈 수 있는 가장 가까운 점
  const doors = new Map();
  function doorOf(up) {
    if (!seas) wire();
    const key = up.toArray().map((n) => n.toFixed(6)).join();
    if (!doors.has(key)) {
      const list = [];
      around(up, 3, (node) => list.push([node, nodes[node].up.distanceToSquared(up)]));
      list.sort((a, b) => a[1] - b[1]);
      const found = list.find(([node]) => open(up, nodes[node].up, 0.05, 0.12) && linksOf(node).length) || list.find(([node]) => linksOf(node).length);
      doors.set(key, found ? found[0] : -1);
    }
    return doors.get(key);
  }
  // 가까운 것부터 꺼내는 더미
  function buildHeap() {
    const [keys, costs] = [[], []];
    const swap = (a, b) => {
      [keys[a], keys[b]] = [keys[b], keys[a]];
      [costs[a], costs[b]] = [costs[b], costs[a]];
    };
    return {
      size: () => keys.length,
      push(key, cost) {
        let i = keys.push(key) - 1;
        costs.push(cost);
        while (i && costs[(i - 1) >> 1] > costs[i]) {
          swap(i, (i - 1) >> 1);
          i = (i - 1) >> 1;
        }
      },
      pop() {
        const top = keys[0];
        swap(0, keys.length - 1);
        keys.pop();
        costs.pop();
        for (let i = 0; ;) {
          const [a, b] = [2 * i + 1, 2 * i + 2];
          let least = i;
          if (a < keys.length && costs[a] < costs[least]) least = a;
          if (b < keys.length && costs[b] < costs[least]) least = b;
          if (least === i) return top;
          swap(i, least);
          i = least;
        }
      },
    };
  }
  function find(from, to) {
    const goal = nodes[to].up;
    const [cost, back] = [new Float32Array(nodes.length).fill(Infinity), new Int32Array(nodes.length).fill(-1)];
    const done = new Uint8Array(nodes.length);
    const heap = buildHeap();
    cost[from] = 0;
    heap.push(from, 0);
    while (heap.size()) {
      const at = heap.pop();
      if (at === to) break;
      if (done[at]) continue;
      done[at] = 1;
      linksOf(at).forEach((next) => {
        const sum = cost[at] + nodes[at].up.angleTo(nodes[next].up) * (nodes[next].near ? 1.25 : 1); // 되도록 땅에서 떨어져서 간다.
        if (sum >= cost[next]) return;
        cost[next] = sum;
        back[next] = at;
        heap.push(next, sum + nodes[next].up.angleTo(goal));
      });
    }
    if (back[to] < 0 && from !== to) return null;
    const list = [];
    for (let at = to; at >= 0; at = back[at]) list.push(nodes[at].up);
    return list.reverse();
  }
  return {
    reset() {
      doors.clear();
      if (seas) wire();
    },
    seaOf: (up) => (doorOf(up) < 0 ? -1 : seas[doorOf(up)]),
    // a와 b는 배를 대는 자리, outA와 outB는 거기서 곧게 나온 자리
    lane(a, outA, outB, b) {
      const [from, to] = [doorOf(a), doorOf(b)];
      if (from < 0 || to < 0 || seas[from] !== seas[to]) return null;
      const way = [outA, ...find(from, to), outB];
      // 곧게 갈 수 있는 데는 곧게 편다.
      const bends = [way[0]];
      for (let i = 0; i < way.length - 1;) {
        let next = Math.min(i + 48, way.length - 1);
        while (next > i + 1 && !open(way[i], way[next], clear * 0.7)) next = Math.max(i + 1, Math.min(next - 1, Math.floor(i + (next - i) * 0.8)));
        bends.push(way[next]);
        i = next;
      }
      // 반 도마다 점을 찍고, 꺾이는 데를 둥글게 다듬는다.
      let list = bends.slice(1).flatMap((up, i) => {
        const many = Math.max(Math.ceil(THREE.MathUtils.radToDeg(up.angleTo(bends[i])) / 0.5), 1);
        const angle = up.angleTo(bends[i]);
        return Array.from({ length: many }, (_, n) => {
          const k = (n + 1) / many;
          return angle < 1e-5 ? up.clone() : new THREE.Vector3().addScaledVector(bends[i], Math.sin((1 - k) * angle)).addScaledVector(up, Math.sin(k * angle)).normalize();
        });
      });
      list.unshift(bends[0].clone());
      for (let turn = 0; turn < 10; turn += 1) {
        list = list.map((up, i) => {
          if (!i || i === list.length - 1) return up;
          const soft = new THREE.Vector3().copy(up).multiplyScalar(2).add(list[i - 1]).add(list[i + 1]).normalize();
          return coastAt(soft) > Math.min(coastAt(up), clear * 0.6) ? soft : up;
        });
      }
      return [a, ...list, b];
    },
  };
}

/* ---------- 항구의 모형. 사람 키가 1, 땅이 원점, 바다가 +Z ---------- */

const [WATER, QUAY] = [-3.8, 1.5]; // 땅에서 물까지의 높이, 땅이 끝나는 곳
const [PLANK, POST, ROPE] = ['#b98a55', '#6b4c34', '#dcc79a'];
// 물속까지 박은 다리
const piles = (kit, list, thick, color, top = 0) => list.forEach(([x, z]) => kit.tube(thick, thick * 1.1, top - WATER + 0.9, x, WATER - 0.9, z, color, 8));
// 배를 묶는 말뚝
const bollard = (kit, x, z, y, color = '#3a3f4a') => {
  kit.tube(0.08, 0.1, 0.2, x, y, z, color, 8);
  kit.tube(0.12, 0.12, 0.05, x, y + 0.2, z, color, 8);
};
// 등대. bands: 위로 갈수록 번갈아 칠하는 색
function lighthouse(kit, x, z, high, r, bands) {
  const n = bands.length * 2;
  kit.tube(r * 1.5, r * 1.6, 0.3, x, -0.05, z, '#a5a6a5', 12);
  for (let i = 0; i < n; i += 1) kit.tube(mix(r, r * 0.7, (i + 1) / n), mix(r, r * 0.7, i / n), high / n + 0.005, x, 0.2 + (high * i) / n, z, bands[i % bands.length], 14);
  const y = 0.2 + high;
  kit.tube(r * 1.15, r * 1.05, 0.08, x, y, z, '#4a5360', 14);
  around(8, (a) => kit.box(0.03, 0.18, 0.03, x + Math.cos(a) * r * 1.08, y + 0.08, z + Math.sin(a) * r * 1.08, '#4a5360'));
  kit.tube(r * 0.55, r * 0.55, 0.36, x, y + 0.08, z, LAMP, 10);
  kit.tube(0.02, r * 0.85, 0.28, x, y + 0.44, z, bands[0], 12);
  kit.box(0.2, 0.42, 0.06, x, 0.2, z + r * 0.94, '#5f4129');
}
// 층층이 쌓은 상자들. list: [옆, 앞, 높이, 크기, 색, 돌린 각도]
const crates = (kit, list) => list.forEach(([x, z, y, size, color, turn = 0]) => {
  kit.box(size, size * 0.8, size, x, y, z, color, turn);
  [0.02, 0.68].forEach((k) => kit.box(size * 1.04, size * 0.1, size * 1.04, x, y + size * k, z, toneOf(color, -0.12), turn));
});
// 컨테이너
const container = (kit, x, y, z, color, turn = 0) => kit.within([x, y, z], turn, 1, () => {
  kit.box(1.16, 0.46, 0.48, 0, 0, 0, color);
  for (let i = 0; i < 6; i += 1) [-1, 1].forEach((s) => kit.box(0.05, 0.38, 0.02, -0.47 + i * 0.19, 0.04, s * 0.245, toneOf(color, -0.07)));
  [-1, 1].forEach((s) => kit.box(0.02, 0.4, 0.4, s * 0.585, 0.03, 0, toneOf(color, 0.06)));
});
const BOXES_PAINT = ['#c8503c', '#3f7fc0', '#e0a83a', '#4f8f6a', '#dfe3e6', '#8a5a9c'];

Object.assign(HOME_MODELS, {
  /* 항구: 나무 부두와 창고, 빨간 줄 등대 */
  harbor(kit) {
    kit.box(4.2, 0.5, 3.1, 0, -0.44, -0.05, '#a5a6a5');
    for (let i = 0; i < 7; i += 1) kit.box(0.58, 0.02, 0.06, -1.8 + i * 0.6, 0.06, 1.42, '#8d8f8f');
    // 부두: 곧게 나간 다리와 배를 대는 널판
    piles(kit, [[-0.6, 2.3], [0.6, 2.3], [-0.6, 3.4], [0.6, 3.4], [-2.2, 3.5], [2.2, 3.5], [-2.2, 4.3], [2.2, 4.3], [-0.75, 4.3], [0.75, 4.3]], 0.1, POST);
    [-0.6, 0.6].forEach((x) => kit.box(0.14, 0.14, 2.9, x, -0.16, 2.9, POST));
    [3.5, 4.3].forEach((z) => kit.box(4.7, 0.14, 0.14, 0, -0.16, z, POST));
    for (let i = 0; i < 9; i += 1) kit.box(1.44, 0.07, 0.22, 0, 0, 1.5 + i * 0.24, i % 2 ? PLANK : '#a97b48');
    for (let i = 0; i < 20; i += 1) kit.box(0.23, 0.07, 1.06, -2.28 + i * 0.24, 0, 3.92, i % 2 ? PLANK : '#a97b48');
    [-2.15, -0.8, 0.8, 2.15].forEach((x) => bollard(kit, x, 4.3, 0.07, POST));
    // 창고
    kit.within([-1.05, 0, -0.72], 0, 1, () => {
      kit.box(1.7, 1.02, 1.3, 0, 0.05, 0, '#b98449');
      for (let i = 0; i < 6; i += 1) kit.box(0.03, 1, 0.03, -0.72 + i * 0.288, 0.06, 0.655, '#8a5c34');
      kit.box(0.72, 0.8, 0.06, 0.12, 0.05, 0.66, '#c99a62');
      [-0.05, 0.29].forEach((x) => kit.box(0.31, 0.72, 0.05, x, 0.08, 0.69, '#a9763f'));
      windowAt(kit, -0.56, 0.5, 0.65, 0.26, 0.28, POST);
      gable(kit, 2, 1.72, 0.72, 1.07, '#8c4a36', '#6b4c34', [1.7, 1.3, 1.02]);
    });
    lighthouse(kit, 1.35, -0.72, 2.7, 0.42, ['#c8443a', '#f4f1ea']);
    // 부두의 기중기
    kit.within([1.55, 0.07, 3.75], 0.35, 1, () => {
      kit.tube(0.16, 0.2, 0.12, 0, 0, 0, '#4a5360', 10);
      kit.box(0.14, 1.25, 0.14, 0, 0.1, 0, POST);
      kit.beam([0, 0.75, 0], [0, 1.5, 0.95], 0.1, PLANK);
      kit.beam([0, 1.33, 0], [0, 1.5, 0.95], 0.03, ROPE);
      kit.beam([0, 1.48, 0.92], [0, 0.72, 0.92], 0.025, ROPE);
      kit.box(0.3, 0.24, 0.3, 0, 0.48, 0.92, '#c79a5b');
    });
    crates(kit, [[-1.7, 3.7, 0.07, 0.4, '#c79a5b', 0.2], [-1.25, 3.85, 0.07, 0.34, '#b5884c', -0.15], [-1.62, 3.72, 0.39, 0.3, '#cda566', 0.5], [0.2, 0.55, 0.06, 0.38, '#c79a5b', 0.3], [0.62, 0.72, 0.06, 0.3, '#b5884c', -0.2]]);
    [[-0.2, 0.75], [-0.45, 0.5]].forEach(([x, z]) => {
      kit.spun([[0.12, 0], [0.17, 0.12], [0.17, 0.26], [0.12, 0.38]], x, 0.06, z, '#a9763f', 10, 6);
      kit.tube(0.175, 0.175, 0.03, x, 0.24, z, '#4a5360', 10);
    });
    // 깃대와 널어둔 그물
    kit.box(0.06, 1.7, 0.06, 1.95, 0.05, 1.25, '#e9e6dc');
    kit.triangles([1.98, 1.72, 1.25, 2.5, 1.55, 1.25, 1.98, 1.36, 1.25, 1.98, 1.72, 1.24, 1.98, 1.36, 1.24, 2.5, 1.55, 1.24], '#3f7fc4');
    [0.95, 1.6].forEach((x) => kit.box(0.05, 0.62, 0.05, x, 0.05, 0.6, POST));
    kit.beam([0.95, 0.64, 0.6], [1.6, 0.64, 0.6], 0.04, POST);
    for (let i = 0; i < 5; i += 1) kit.beam([1 + i * 0.13, 0.64, 0.6], [1.04 + i * 0.13, 0.16, 0.66], 0.02, ROPE);
    [0.3, 0.48].forEach((y) => kit.beam([0.97, y, 0.63], [1.58, y, 0.63], 0.02, ROPE));
  },
  /* 큰 항구: 돌 부두와 벽돌 창고 두 채, 증기 기중기 */
  'harbor 1'(kit) {
    const [stone, brick, dark, pale] = ['#a9a79c', '#a8583f', '#4a5360', '#efe6cc'];
    kit.box(4.4, 0.5, 3.2, 0, -0.44, 0, '#9c9b94');
    // 돌 부두: 아치 모양으로 물에 선 다리
    [1.9, 2.75].forEach((z) => kit.box(1.5, -WATER + 0.9, 0.42, 0, WATER - 0.9, z, toneOf(stone, -0.06)));
    [-2.2, -0.75, 0.75, 2.2].forEach((x) => kit.box(0.5, -WATER + 0.9, 1.2, x, WATER - 0.9, 3.85, toneOf(stone, -0.04)));
    kit.box(1.7, 0.4, 2.1, 0, -0.33, 2.4, stone);
    kit.box(5, 0.4, 1.4, 0, -0.33, 3.85, stone);
    kit.box(5.06, 0.08, 0.16, 0, 0.05, 4.5, pale);
    for (let i = 0; i < 9; i += 1) kit.box(0.02, 0.014, 1.36, -2.2 + i * 0.55, 0.065, 3.82, '#8d8b82');
    [-2.2, -1.1, 0, 1.1, 2.2].forEach((x) => bollard(kit, x, 4.36, 0.07));
    // 벽돌 창고 두 채
    [-1.38, -0.2].forEach((x, i) => kit.within([x, 0, -0.62], 0, 1, () => {
      kit.box(1.1, 1.3, 1.6, 0, 0.05, 0, brick);
      kit.box(1.14, 0.08, 1.64, 0, 0.72, 0, pale);
      kit.box(0.62, 0.82, 0.06, 0, 0.05, 0.81, i ? '#3f6f9c' : '#4f7a5a');
      kit.box(0.72, 0.08, 0.08, 0, 0.88, 0.82, pale);
      kit.box(0.44, 0.24, 0.06, 0, 1.02, 0.81, LAMP);
      kit.within([0, 0, 0], Math.PI / 2, 1, () => gable(kit, 1.86, 1.34, 0.62, 1.32, '#5a5f6a', brick, [1.58, 1.1, 1.28]));
    }));
    lighthouse(kit, 1.55, -0.72, 3.2, 0.46, ['#f4f1ea', '#f4f1ea', '#c8443a']);
    // 바퀴 달린 증기 기중기
    kit.within([1.3, 0.07, 3.75], 0.2, 1, () => {
      kit.box(0.9, 0.16, 0.7, 0, 0.1, 0, dark);
      [-0.32, 0.32].forEach((x) => [-0.36, 0.36].forEach((z) => kit.add(alongZ(0.13, 0.13, 0.06, 12), '#2f3238', x, 0.13, z)));
      kit.box(0.7, 0.62, 0.62, 0, 0.26, -0.05, '#c8443a');
      kit.box(0.5, 0.26, 0.04, 0, 0.5, 0.27, LAMP);
      kit.box(0.8, 0.07, 0.74, 0, 0.88, -0.03, dark);
      kit.tube(0.09, 0.11, 0.55, -0.2, 0.92, -0.22, '#2f3238', 10);
      [-0.14, 0.14].forEach((x) => kit.beam([x, 0.4, 0.28], [x * 0.3, 1.95, 1.05], 0.07, '#e0a83a'));
      [0.35, 0.6, 0.85].forEach((k) => kit.box(0.26 * (1 - k * 0.6), 0.05, 0.05, 0, mix(0.4, 1.95, k), mix(0.28, 1.05, k), '#e0a83a'));
      kit.beam([0, 0.95, 0], [0, 1.95, 1.05], 0.025, dark);
      kit.beam([0, 1.93, 1.03], [0, 0.95, 1.03], 0.025, dark);
      kit.box(0.42, 0.3, 0.42, 0, 0.65, 1.03, '#c79a5b');
    });
    crates(kit, [[-1.9, 3.6, 0.07, 0.44, '#c79a5b', 0.1], [-1.4, 3.62, 0.07, 0.44, '#b5884c'], [-1.66, 3.62, 0.42, 0.4, '#cda566', 0.2], [-0.9, 3.72, 0.07, 0.36, '#c79a5b', -0.3], [0.62, 0.72, 0.06, 0.4, '#c79a5b', 0.2], [0.98, 0.95, 0.06, 0.32, '#b5884c', -0.1], [-1.75, 0.8, 0.06, 0.4, '#b5884c', 0.4]]);
    [[2.05, 0.85], [2.05, 0.45], [1.7, 0.72]].forEach(([x, z]) => {
      kit.spun([[0.12, 0], [0.17, 0.12], [0.17, 0.28], [0.12, 0.4]], x, 0.06, z, '#8a5c34', 10, 6);
      kit.tube(0.175, 0.175, 0.03, x, 0.25, z, dark, 10);
    });
    [-0.62, 0.62].forEach((x) => {
      kit.box(0.06, 0.8, 0.06, x, 0.07, 2.4, dark);
      kit.box(0.15, 0.17, 0.15, x, 0.87, 2.4, LAMP);
      kit.box(0.19, 0.05, 0.19, x, 1.04, 2.4, dark);
    });
  },
  /* 화물 항구: 콘크리트 부두와 커다란 크레인, 알록달록한 컨테이너 */
  'harbor 2'(kit) {
    const [deck, steel, dark] = ['#b9bab7', '#e8742e', '#3a3f4a'];
    kit.box(4.6, 0.5, 3.3, 0, -0.44, 0, '#a3a5a4');
    [-2.3, -1.15, 0, 1.15, 2.3].forEach((x) => [1.9, 3, 4.2].forEach((z) => kit.box(0.34, -WATER + 0.9, 0.34, x, WATER - 0.9, z, '#8f918f')));
    kit.box(5.3, 0.42, 3, 0, -0.35, 3.05, deck);
    kit.box(5.34, 0.09, 0.14, 0, 0.05, 4.5, '#e0a83a');
    [-2.35, -1.2, 0, 1.2, 2.35].forEach((x) => bollard(kit, x, 4.36, 0.07));
    [2.75, 4.05].forEach((z) => kit.box(5, 0.03, 0.06, 0, 0.07, z, '#6f7b8a')); // 크레인이 다니는 줄
    // 배 위까지 팔을 뻗는 크레인
    kit.within([1.05, 0.07, 3.4], 0, 1, () => {
      const high = 3.1;
      [-0.62, 0.62].forEach((x) => {
        [-0.65, 0.65].forEach((z) => {
          kit.beam([x, 0.1, z], [x * 0.92, high, z * 0.8], 0.13, steel);
          kit.box(0.3, 0.14, 0.2, x, 0, z, dark);
        });
        kit.beam([x, 0.85, -0.62], [x, 0.85, 0.62], 0.09, steel);
        kit.beam([x, 0.9, -0.6], [x * 0.92, high - 0.2, 0.5], 0.06, steel);
        kit.beam([x * 0.34, high, -1.5], [x * 0.34, high, 2.7], 0.13, steel);
        kit.beam([x * 0.34, high, 2.6], [0, high + 1.05, 0.35], 0.04, dark);
        kit.beam([x * 0.34, high, -1.4], [0, high + 1.05, 0.35], 0.04, dark);
        kit.beam([x * 0.9, high, 0.5], [0, high + 1.1, 0.35], 0.09, steel);
      });
      [-1.4, -0.6, 0.2, 1, 1.8, 2.6].forEach((z) => kit.box(0.44, 0.07, 0.08, 0, high - 0.03, z, steel));
      kit.box(1.3, 0.13, 0.13, 0, high - 0.05, -0.52, steel);
      kit.box(1.3, 0.13, 0.13, 0, high - 0.05, 0.52, steel);
      kit.box(0.6, 0.4, 0.6, 0, high + 0.05, -0.95, '#f1ede2'); // 기계실
      kit.box(0.32, 0.3, 0.34, 0, high - 0.42, 1.2, LAMP); // 운전실
      kit.box(0.36, 0.06, 0.38, 0, high - 0.12, 1.2, dark);
      [-0.3, 0.3].forEach((x) => kit.beam([x * 0.4, high - 0.1, 1.95], [x, 1.62, 1.95], 0.022, dark));
      kit.within([0, 1.14, 1.95], 0, 1, () => container(kit, 0, 0, 0, '#3f7fc0'));
    });
    // 컨테이너 더미
    [[-1.7, 0, 2.35], [-1.7, 0, 2.9], [-1.7, 0, 3.45], [-0.45, 0, 2.35], [-0.45, 0, 2.9], [-1.7, 1, 2.35], [-1.7, 1, 2.9], [-0.45, 1, 2.35], [-1.7, 2, 2.35]].forEach(([x, n, z], i) => container(kit, x, 0.08 + n * 0.48, z, BOXES_PAINT[(i * 5 + n) % BOXES_PAINT.length]));
    [[-1.55, 0, 0.75], [-0.3, 0, 0.75], [-1.55, 1, 0.75]].forEach(([x, n, z], i) => container(kit, x, 0.07 + n * 0.48, z, BOXES_PAINT[(i * 2 + 1) % BOXES_PAINT.length]));
    // 관리실과 창고
    kit.within([-0.95, 0, -0.75], 0, 1, () => {
      kit.box(2, 1.15, 1.25, 0, 0.05, 0, '#dfe3e6');
      kit.box(2.04, 0.2, 1.29, 0, 0.05, 0, '#3f7fc0');
      [-0.6, 0.1].forEach((x) => {
        kit.box(0.56, 0.78, 0.05, x, 0.06, 0.64, dark);
        kit.box(0.48, 0.7, 0.05, x, 0.08, 0.655, '#c3ccd6');
      });
      kit.box(0.34, 0.3, 0.05, 0.7, 0.55, 0.64, LAMP);
      const arc = Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI; return [Math.cos(a) * 0.68, 1.18 + Math.sin(a) * 0.4]; });
      prism(kit, arc, 1.05, () => '#8fa1ad');
    });
    kit.within([0.72, 0, -0.85], 0, 1, () => {
      kit.box(0.62, 2.05, 0.62, 0, 0.05, 0, '#f1ede2');
      kit.box(0.86, 0.42, 0.86, 0, 2.05, 0, '#3f4f5c');
      kit.box(0.88, 0.26, 0.88, 0, 2.13, 0, LAMP);
      [-0.3, 0, 0.3].forEach((d) => { kit.box(0.04, 0.28, 0.9, d, 2.12, 0, '#f1ede2'); kit.box(0.9, 0.28, 0.04, 0, 2.12, d, '#f1ede2'); });
      kit.box(0.98, 0.09, 0.98, 0, 2.47, 0, '#c8443a');
      kit.beam([0.2, 2.5, 0.2], [0.2, 3.15, 0.2], 0.03, dark);
    });
    lighthouse(kit, 1.72, -0.8, 3, 0.4, ['#f4f1ea', '#f4f1ea', '#c8443a']);
    // 기름통
    [[1.25, 0.62], [1.9, 0.72]].forEach(([x, z]) => {
      kit.tube(0.28, 0.28, 0.55, x, 0.05, z, '#f1ede2', 14);
      kit.tube(0.29, 0.29, 0.08, x, 0.34, z, '#c8443a', 14);
      kit.tube(0.05, 0.29, 0.08, x, 0.6, z, '#dfe3e6', 14);
    });
  },
});
const stacks = (list) => list.flatMap(([x, y, z]) => [[x, y, z], [x, y + 0.4, z]]); // 창고가 차면 쌓이는 상자. 두 층씩
Object.assign(HOME_SIZE, {
  harbor: { size: 2.2, tall: 3.4, rank: 1, block: 1.75, pile: stacks([[-0.38, 0.07, 3.74], [0.08, 0.07, 3.74], [0.54, 0.07, 3.74], [-1.15, 0.06, 0.42], [-1.6, 0.06, 0.46]]) },
  'harbor 1': { tall: 4, pile: stacks([[-0.36, 0.07, 3.62], [0.08, 0.07, 3.62], [0.52, 0.07, 3.62], [-0.95, 0.06, 0.66], [-0.5, 0.06, 0.66], [-0.05, 0.06, 0.66]]) },
  'harbor 2': { tall: 4.4, pile: stacks([[-2.1, 0.09, 3.98], [-1.62, 0.09, 3.98], [-1.14, 0.09, 3.98], [-0.66, 0.09, 3.98], [-0.18, 0.09, 3.98], [0.62, 0.06, 0.95]]) },
});
GROWN.harbor = ['harbor', 'harbor 1', 'harbor 2'];

/* ---------- 배의 모형. 물에 닿는 높이가 원점, 앞쪽이 +Z ---------- */

// 쇠로 만든 배의 몸. long: 길이, half: 너비의 반, top: 옆면의 높이. paint: 옆면, belly: 물에 잠기는 데, floor: 갑판, blunt: 차가 드나들게 뱃머리가 뭉툭한지
function shipHull(kit, { long, half, top, paint, belly, floor, stripe, blunt = false }) {
  const cuts = Array.from({ length: 15 }, (_, i) => {
    const k = i / 14;
    const wide = half * (k < 0.16 ? mix(0.74, 1, ease(0, 0.16, k)) : blunt ? 1 - 0.3 * Math.max((k - 0.8) / 0.2, 0) ** 2 : k < 0.66 ? 1 : 1 - ((k - 0.66) / 0.34) ** 2.1) + 0.015;
    return { z: long * (k - 0.5) + 0.35 * Math.max(k - 0.9, 0), half: wide, top: top + (blunt ? 0.1 : 0.42) * Math.max((k - 0.72) / 0.28, 0) ** 2 + 0.1 * Math.max(1 - k / 0.12, 0), mid: 0.1, low: -0.45 };
  });
  const { strip, line } = hullOf(cuts);
  strip(kit, belly, ({ half: wide, mid }) => [wide * 0.84, mid], ({ low }) => [0, low]);
  [[0, 0.22, belly], [0.22, 0.86, paint], [0.86, 1, stripe]].forEach(([a, b, color]) => {
    strip(kit, color, (cut) => line(cut, b), (cut) => line(cut, a));
    // 뒤를 막는다. 뱃머리가 뭉툭하면 앞도 막는다.
    [[cuts[0], 1], ...(blunt ? [[cuts.at(-1), -1]] : [])].forEach(([cut, face]) => {
      const [[p, q], [r, s]] = [line(cut, a), line(cut, b)].map(([x, y]) => [x * face, y]);
      const { z } = cut;
      kit.triangles([-p, q, z, -r, s, z, p, q, z, p, q, z, -r, s, z, r, s, z], color);
    });
  });
  // 갑판
  const high = (cut) => cut.top - 0.12;
  cuts.slice(1).forEach((cut, i) => {
    const old = cuts[i];
    kit.triangles([-old.half * 0.97, high(old), old.z, -cut.half * 0.97, high(cut), cut.z, old.half * 0.97, high(old), old.z, old.half * 0.97, high(old), old.z, -cut.half * 0.97, high(cut), cut.z, cut.half * 0.97, high(cut), cut.z], floor);
  });
  strip(kit, toneOf(stripe, -0.08), ({ half: wide, top: y }) => [wide * 0.96, y], (cut) => [cut.half * 0.95, high(cut) - 0.02], false);
}
// 배 위의 하얀 집. rows: [너비, 길이, 높이, 앞뒤 자리]를 아래층부터
function shipHouse(kit, y, rows, white = '#f4f1ea') {
  let at = y;
  rows.forEach(([w, d, h, z]) => {
    kit.box(w, h, d, 0, at, z, white);
    const n = Math.max(Math.round(d / 0.26), 2);
    [-1, 1].forEach((s) => { for (let i = 0; i < n; i += 1) kit.box(0.02, h * 0.36, 0.13, s * (w / 2 + 0.005), at + h * 0.4, z + ((i + 0.5) / n - 0.5) * d * 0.92, LAMP); });
    const m = Math.max(Math.round(w / 0.24), 2);
    for (let i = 0; i < m; i += 1) kit.box(0.14, h * 0.36, 0.02, ((i + 0.5) / m - 0.5) * w * 0.9, at + h * 0.4, z + d / 2 + 0.005, LAMP);
    kit.box(w + 0.1, 0.035, d + 0.1, 0, at + h, z, '#d9d5c8');
    at += h + 0.035;
  });
  return at;
}
const funnel = (kit, y, z, r, h, color, x = 0) => {
  kit.tube(r * 0.9, r, h, x, y, z, color, 14);
  kit.tube(r * 0.92, r * 0.92, h * 0.2, x, y + h * 0.68, z, '#f4f1ea', 14);
  kit.tube(r * 0.95, r * 0.93, h * 0.14, x, y + h * 0.9, z, '#2f3238', 14);
};
const lifeboat = (kit, x, y, z) => kit.add(new THREE.SphereGeometry(1, 10, 6).scale(0.09, 0.08, 0.24), '#e8742e', x, y, z);
const SHIP_MODELS = {
  // 굴뚝에서 연기를 뿜는 화물선. 색은 항구마다 다르게 칠한다(shipPaint).
  steamer(kit) {
    shipHull(kit, { long: 5.2, half: 0.74, top: 1, paint: '#33363d', belly: '#9c3b30', floor: '#a97b52', stripe: '#efe9dc' });
    const y = shipHouse(kit, 0.9, [[1.02, 1.15, 0.42, -1.35], [0.82, 0.8, 0.36, -1.25]]);
    kit.box(1.36, 0.05, 0.4, 0, y - 0.03, -1, '#d9d5c8');
    [0.35, 1.65].forEach((z) => {
      kit.box(0.09, 1.25, 0.09, 0, 0.88, z, '#c99a5c');
      [-1, 1].forEach((s) => kit.beam([0, 1.1, z], [0, 1.75, z + s * 0.62], 0.05, '#c99a5c'));
      kit.beam([0, 2.1, z], [0, 1.75, z + 0.6], 0.018, '#dcc79a');
      kit.beam([0, 2.1, z], [0, 1.75, z - 0.6], 0.018, '#dcc79a');
    });
    [-0.2, 1].forEach((z) => kit.box(0.72, 0.1, 0.62, 0, 0.88, z, '#6b4c34'));
    [-1, 1].forEach((s) => lifeboat(kit, s * 0.6, 1.5, -1.5));
    kit.beam([0, 1.3, 2.35], [0, 0.98, 2.9], 0.05, '#c99a5c');
  },
  steamerPaint(kit) { funnel(kit, 1.68, -1.35, 0.2, 0.72, '#ffffff'); },
  // 컨테이너를 실은 큰 화물선
  boxship(kit) {
    shipHull(kit, { long: 6.8, half: 0.92, top: 1.05, paint: '#2f4f7a', belly: '#9c3b30', floor: '#7f8a86', stripe: '#dfe3e6' });
    shipHouse(kit, 0.95, [[1.5, 0.72, 0.4, -2.55], [1.3, 0.66, 0.36, -2.55], [1.3, 0.62, 0.36, -2.52], [1.66, 0.5, 0.34, -2.46]]);
    kit.beam([0, 2.5, -2.5], [0, 3.05, -2.5], 0.04, '#e9e6dc');
    [-1, 1].forEach((s) => lifeboat(kit, s * 0.86, 1.62, -2.55));
  },
  boxshipPaint(kit) { funnel(kit, 1.7, -3, 0.18, 0.8, '#ffffff'); },
  // 사람이 타는 하얀 여객선
  liner(kit) {
    shipHull(kit, { long: 7, half: 0.92, top: 1.32, paint: '#f7f4ec', belly: '#2f6f8f', floor: '#c69a63', stripe: '#3f7fc4' });
    [-1, 1].forEach((s) => { for (let i = 0; i < 15; i += 1) kit.box(0.02, 0.1, 0.1, s * 0.915, 0.78, -2 + i * 0.21, LAMP); });
    const y = shipHouse(kit, 1.2, [[1.42, 3.2, 0.38, -0.75], [1.26, 2.6, 0.36, -0.85], [1.06, 0.8, 0.34, 0.05]], '#fbf9f3');
    [-0.75, -1.65].forEach((z) => funnel(kit, y - 0.38, z, 0.2, 0.74, '#e0533c'));
    kit.beam([0, y, 0.1], [0, y + 0.8, 0.02], 0.04, '#e9e6dc');
    [-1, 1].forEach((s) => [-1.7, -1.1, -0.5].forEach((z) => lifeboat(kit, s * 0.74, 1.78, z)));
    // 뱃머리의 난간과 줄에 매단 깃발
    [-1, 1].forEach((s) => kit.beam([s * 0.84, 1.62, 1.1], [0, 1.95, 3.35], 0.03, '#d9d5c8'));
    for (let i = 0; i < 9; i += 1) {
      const k = (i + 0.5) / 9;
      const [z, h] = [mix(0.1, 3.3, k), mix(y + 0.8, 1.95, k) - 0.24 * Math.sin(k * Math.PI)];
      kit.triangles([0, h, z - 0.09, 0, h, z + 0.09, 0, h - 0.2, z, 0, h, z - 0.09, 0, h - 0.2, z, 0, h, z + 0.09], ['#e0533c', '#f0c65c', '#3f7fc4'][i % 3]);
    }
  },
  // 차를 싣는 배: 섬을 오가는 배처럼 앞이 트인 갑판에 차가 서고, 뱃머리의 문을 접어 올렸다.
  roro(kit) {
    shipHull(kit, { long: 5.6, half: 0.98, top: 0.7, paint: '#f7f4ec', belly: '#a8443a', floor: '#5d7f74', stripe: '#dfe3e6', blunt: true });
    const y = shipHouse(kit, 0.58, [[1.66, 0.86, 0.46, -2.1], [1.4, 0.76, 0.38, -2.1], [1.06, 0.52, 0.34, -1.98]], '#fbf9f3');
    kit.beam([0, y, -2.05], [0, y + 0.62, -2.12], 0.035, '#e9e6dc');
    kit.box(0.5, 0.03, 0.05, 0, y + 0.42, -2.1, '#e9e6dc');
    // 갑판 양옆의 난간 벽과 바닥의 줄
    [-1, 1].forEach((s) => {
      kit.box(0.07, 0.34, 3.3, s * 0.92, 0.56, 0.06, '#fbf9f3');
      kit.box(0.09, 0.04, 3.3, s * 0.92, 0.9, 0.06, '#d9d5c8');
      for (let i = 0; i < 6; i += 1) kit.box(0.015, 0.08, 0.16, s * 0.962, 0.7, -1.2 + i * 0.52, LAMP);
      kit.box(0.04, 0.012, 3.2, s * 0.62, 0.575, 0.2, '#f1ede2');
      lifeboat(kit, s * 0.8, 1.2, -2.1);
      // 문을 당겨 올리는 기둥과 줄
      kit.box(0.1, 1.15, 0.12, s * 0.78, 0.6, 2.36, '#e0a83a');
      kit.beam([s * 0.78, 1.72, 2.36], [s * 0.62, 1.4, 3.04], 0.018, '#3a3f4a');
    });
    plateOf(kit, [[-0.66, 0.66, 2.8], [0.66, 0.66, 2.8], [0.62, 1.48, 3.08], [-0.62, 1.48, 3.08]], [0, 0, 0.06], '#8f969c');
  },
  roroPaint(kit) {
    [-1, 1].forEach((s) => funnel(kit, 1.1, -2.62, 0.13, 0.7, '#ffffff', s * 0.5));
    plateOf(kit, [[-0.6, 1.06, 2.965], [0.6, 1.06, 2.965], [0.59, 1.3, 3.05], [-0.59, 1.3, 3.05]], [0, 0, 0.05], '#ffffff');
    [-1, 1].forEach((s) => kit.box(0.02, 0.14, 4.1, s * 0.99, 0.42, -0.3, '#ffffff'));
  },
  // 갑판에 실은 짐: 화물선의 상자와 자루, 큰 화물선의 컨테이너 한 줄
  goods(kit) { crates(kit, [[-0.22, -0.16, 0, 0.4, '#ffffff', 0.1], [0.24, -0.1, 0, 0.36, '#f0ece2', -0.2], [0, 0.24, 0, 0.38, '#ffffff', 0.3], [0, 0, 0.32, 0.34, '#f7f4ec', 0.5]]); },
  box(kit) { container(kit, 0, 0, 0, '#ffffff', Math.PI / 2); },
  // 뱃머리에서 갈라지고 뒤로 남는 하얀 물결
  wake(kit) {
    const white = '#f4fbff';
    [-1, 1].forEach((s) => {
      const flat = (list) => kit.triangles(list.flatMap(([x, z]) => [x * s, 0.03, z]), white);
      flat(s > 0 ? [[0.1, 2.9], [1.5, -1.2], [1.25, -1.2]] : [[0.1, 2.9], [1.25, -1.2], [1.5, -1.2]]);
      flat(s > 0 ? [[0.5, -2.5], [0.9, -5.6], [0.62, -5.4]] : [[0.5, -2.5], [0.62, -5.4], [0.9, -5.6]]);
      flat(s > 0 ? [[0.12, -2.6], [0.4, -5], [0.12, -4.8]] : [[0.12, -2.6], [0.12, -4.8], [0.4, -5]]);
    });
  },
};
const shipPaint = (land) => TRUCK_PAINT[land] || '#d8743a';

// 돌려주는 것: { check 맡은 곳을 다시 센다, portsNow, portOf(항구), berthOf(항구) 배를 대는 자리, laneOf(항구, 항구) 바닷길, seaBy(자리) 배가 나갈 수 있는 바다인지, loadOn(보내는 길), place 배를 바닷길 위에 놓기, taken(항구) 짐 싣는 배가 자리를 쓰는지, outBy(항구, 배) 부두에서 떨어져 댈 거리, floorOf(자리), hides(자리) 배를 그리지 않는 좁은 해협인지, swell(카메라 거리) 배의 크기, sendOff 내려준 배를 돌려보낸다, clear, update }
// 항구마다 { garage 항구, many 배의 수, works, boxes, links, eats, sea 어느 바다인지, berth 배를 대는 자리, side 거기 댄 배가 보는 쪽, peers 바다로 이어진 항구들, routes }. 나머지 뜻은 haul.js의 yards와 같다.
// opens(): 지금 열려 있는 운하들의 이름
function buildHarbors({ scene, mergeGeometries, paint, heightAt, coastAt, homes, roads, opens }) {
  const SPAN = RADIUS / BODY;
  const seaways = buildSeaways(coastAt, opens);
  const mine = (fits) => homes.list.filter((item) => item.mine && item.built === 1 && fits(item));
  let clock = 0;
  // 배가 뜨는 높이. 지도에는 땅인 좁은 해협을 지날 때는 땅 위로 올려서 파묻히지 않게 한다.
  const floorOf = (up) => Math.max(seaAt(up, clock), wetAt(up) ? 0 : heightAt(up)); // 다리 밑은 물이다.
  const cars = buildCars({ scene, mergeGeometries, paint, floorOf }, SHIP_MODELS, { steamer: 24, steamerPaint: 24, boxship: 24, boxshipPaint: 24, liner: 4, roro: 10, roroPaint: 10, goods: 48, box: 240, wake: 50 });
  const spotAt = (item, far) => spotBy(new THREE.Vector3(), item, [0, far]);
  const berthOf = (item) => spotAt(item, HARBOR.berth);

  let ports = [];
  let checked = '';
  let routed = ''; // 지난번에 열려 있던 운하들
  function check() {
    // 운하가 열리거나 닫히면 바닷길을 다시 찾는다.
    if (routed !== opens().join()) {
      routed = opens().join();
      seaways.reset();
      lanes.clear();
      ships.clear();
      checked = '';
    }
    const list = mine(({ kind }) => RECIPES[kind].group === 'work');
    const key = `${roads.news()} ${homes.news()} ${list.map(({ herd, sends }) => `${herd?.length ? 1 : 0}${sends ? JSON.stringify(sends) : ''}`).join('')}`;
    if (key === checked) return;
    checked = key;
    const old = new Map(ports.flatMap(({ routes }) => routes).map((route) => [route.key, route]));
    ports = list.filter(shipsIn).map((garage) => ({ garage, many: shipsIn(garage), works: [], boxes: [garage], links: new Set([garage]), eats: new Set(), sea: seaways.seaOf(berthOf(garage)), berth: berthOf(garage), side: spotBy(new THREE.Vector3(), garage, [1, HARBOR.berth]).sub(berthOf(garage)).normalize() }));
    if (ports.length) shareOut(ports, list.filter((item) => !shipsIn(item) && !trucksIn(item)), roads);
    ports.forEach((port) => {
      port.peers = port.sea < 0 ? [] : ports.filter((other) => other !== port && other.sea === port.sea);
      port.routes = port.peers.flatMap((to) => (port.garage.sends?.[to.garage.no] || []).map((item) => {
        const route = `${port.garage.no}>${to.garage.no} ${item}`;
        return { part: 0, busy: 0, why: '', ...old.get(route), key: route, item, from: port, to, wide: 1 };
      }));
    });
  }

  // 바닷길은 처음 쓸 때 한 번 찾는다. 항구를 옮기면 자리가 달라져서 다시 찾는다.
  const lanes = new Map();
  const nameOf = (item) => `${item.no} ${item.up.x.toFixed(5)} ${item.up.y.toFixed(5)}`;
  function laneOf(a, b) {
    const key = `${nameOf(a)}>${nameOf(b)}`;
    if (!lanes.has(key)) {
      const points = seaways.lane(berthOf(a), spotAt(a, HARBOR.berth + 7), spotAt(b, HARBOR.berth + 7), berthOf(b));
      lanes.set(key, points && trackOf(points));
      lanes.set(`${nameOf(b)}>${nameOf(a)}`, points && trackOf([...points].reverse()));
    }
    return lanes.get(key);
  }

  /* 오가는 화물선 */
  const ships = new Map(); // 항구 → 배들 { turn 몇 번째인지, trip 몇 번 다녔는지, lane 가는 바닷길, ends [떠난 항구, 가는 항구], s 간 거리, home 돌아오는 중인지, load 실은 것, wait, pace, dock 자리를 차지한 항구, up, way }
  const all = () => [...ships.values()].flat();
  const taken = (item) => all().find(({ dock }) => dock === item);
  const portOf = (item) => ports.find(({ garage }) => garage === item);
  const [fore, aside, front, back, eye, spot] = Array.from({ length: 6 }, () => new THREE.Vector3());
  // 바닷길 위의 자리에 배를 놓고 앞을 돌린다. 부두에서는 물가와 나란히 댄다.
  // slip: 오른쪽으로 비켜 가는 거리, out: 부두에서 더 떨어져 대는 거리, far: 앞뒤로 이만큼을 보고 방향을 정한다, turn: 도는 빠르기
  function place(ship, { slip = 0, out = 0, far = 2.2, turn = 2.4, seconds }) {
    const { lane, ends, s, up, way } = ship;
    const near = Math.min(s, lane.long - s);
    const port = portOf(ends[s < lane.long / 2 ? 0 : 1]);
    const dock = port ? ease(7, 1.5, near) : 0;
    lane.at(up, s);
    fore.subVectors(lane.at(front, s + far), lane.at(back, s - far)).normalize();
    if (dock) fore.lerp(port.side, dock);
    fore.addScaledVector(up, -fore.dot(up)).normalize();
    way.addScaledVector(up, -way.dot(up)).normalize();
    way.applyAxisAngle(up, Math.atan2(aside.crossVectors(way, fore).dot(up), way.dot(fore)) * follow(turn, seconds)).normalize();
    if (slip) {
      const wide = Math.max(THREE.MathUtils.degToRad(coastAt(up)) * SPAN - 1.4, 0); // 물길이 좁으면 덜 비켜 간다.
      up.addScaledVector(aside.crossVectors(way, up).normalize(), (Math.min(slip, wide) * ease(3, 11, near)) / SPAN).normalize();
    }
    if (out && dock) up.addScaledVector(port.garage.way, (out * dock) / SPAN).normalize();
    return ship;
  }
  let liner = null; // 내가 타고 가는 여객선
  let parcels = []; // 내 차를 싣고 가는 배들
  let gone = []; // 손님이나 차를 내려주고 떠나는 배들. 조금 가다가 사라진다.
  const nearBy = (ship, item, far) => Boolean(portOf(item)) && ship.up.distanceTo(portOf(item).berth) * SPAN < far;
  const guests = () => [...(liner ? [liner] : []), ...parcels, ...gone];
  // 여객선이나 차를 실은 배가 드나드는 동안에는 짐 싣는 배가 기다려준다.
  const cleared = (item) => !guests().some((ship) => nearBy(ship, item, HARBOR.hold * 2));
  function sailOff(seconds) {
    gone.forEach((ship) => {
      ship.pace = Math.min(ship.pace + 2.4 * seconds, HARBOR.speed);
      ship.s += ship.pace * seconds;
    });
    gone = gone.filter(({ s, lane, ends }) => s < Math.min(64, lane.long * 0.9) && ends.every(portOf));
    gone.forEach((ship) => place(ship, { out: ship.out, seconds }));
  }
  // kind: 'liner' 여객선, 'roro' 차를 싣는 배
  function showGuest(ship, k) {
    const { up, way, s, lane, kind = 'liner', land } = ship;
    const at = (out, far) => out.copy(up).addScaledVector(way, (far * k) / SPAN).normalize();
    cars.seat(at(back, -2.4), at(front, 2.4), 0, k);
    cars.put(kind);
    if (kind === 'roro') cars.put('roroPaint', shipPaint(land));
    if (s > 3 && s < lane.long - 3) cars.put('wake', '#ffffff', [0, 0, 0], 0, 1.25);
  }
  // 다른 배 때문에 얼마나 늦춰야 하는지. 같은 쪽으로 가면 뒤의 배가 줄을 서고, 가로질러 만나면 뒤에 나온 배가 기다린다. 마주 오는 배와는 저마다 오른쪽으로 비켜 지나간다.
  function roomFor(ship) {
    if (ship.stuck > 5) return Infinity; // 서로 막혔으면 그냥 간다.
    return all().reduce((least, other) => {
      if (other === ship || !(other.lane || other.dock)) return least;
      const far = spot.subVectors(other.up, ship.up).length();
      if (far * SPAN > 16 || spot.dot(ship.way) < far * 0.45) return least;
      const same = other.way.dot(ship.way);
      const yields = same > 0.6 || (same > -0.6 && (other.wait > 0 || all().indexOf(other) < all().indexOf(ship)));
      return yields ? Math.min(least, Math.max(far * SPAN - 8, 0) * 0.8) : least;
    }, Infinity);
  }
  function drive(ship, port, seconds) {
    const { garage } = port;
    if (ship.wait > 0) {
      if (cleared(ship.dock)) ship.wait -= seconds;
      return;
    }
    if (ship.lane && ship.s >= ship.lane.long && !ship.home) {
      // 짐을 내리고 돌아온다.
      const [from, to] = ship.ends;
      Object.assign(ship, { lane: laneOf(to, from), ends: [to, from], s: 0, pace: 0, home: true, load: '', wait: HARBOR.wait });
      return;
    }
    if (!ship.lane || ship.s >= ship.lane.long) {
      const jobs = port.routes.filter(({ busy, to }) => busy > 0 && laneOf(garage, to.garage));
      const job = jobs[(ship.trip + ship.turn) % Math.max(jobs.length, 1)];
      const held = taken(garage);
      if (job && (!held || held === ship)) {
        Object.assign(ship, { trip: ship.trip + 1, lane: laneOf(garage, job.to.garage), ends: [garage, job.to.garage], load: job.item, s: 0, pace: 0, home: false, dock: garage, wait: HARBOR.wait });
        if (!held) ship.way.copy(port.side);
      } else if (!job) {
        // 할 일이 없으면 한 척만 부두에 매어둔다. 다른 항구의 배가 오가면 자리를 비워준다.
        const quiet = !ship.turn && !port.routes.length && !ports.some(({ routes }) => routes.some(({ to }) => to === port));
        if (quiet && !held) ship.way.copy(port.side);
        Object.assign(ship, { lane: null, load: '', dock: quiet && (held === ship || (!held && cleared(garage))) ? garage : null, wait: 0.5 });
      }
      return;
    }
    const { long } = ship.lane;
    const [goal, left] = [ship.ends[1], long - ship.s];
    if (ship.s > 7 && ship.dock === ship.ends[0]) ship.dock = null;
    if (left < HARBOR.hold && !ship.dock && !taken(goal) && cleared(goal)) ship.dock = goal;
    const near = Math.min(ship.s, left);
    let speed = Math.min(0.8 + near * 0.55, HARBOR.speed + Math.max(near - 40, 0) * 0.3, HARBOR.speed + long / HARBOR.haste);
    if (ship.dock !== goal && left < HARBOR.hold * 2.2 && (taken(goal) || !cleared(goal))) speed = Math.min(speed, Math.max(left - HARBOR.hold + 1, 0) * 0.5);
    speed = Math.min(speed, roomFor(ship));
    ship.stuck = speed < 0.3 && ship.dock !== goal && left > HARBOR.hold + 2 ? ship.stuck + seconds : 0;
    ship.pace += (speed - ship.pace) * follow(speed < ship.pace ? 4 : 1.6, seconds);
    ship.s = Math.min(ship.s + ship.pace * seconds, long);
    if (left < 0.05) ship.s = long;
  }
  function show(ship, port, k, seconds) {
    const big = (port.garage.tier || 0) > 1;
    if (ship.lane) place(ship, { slip: (2 + ship.turn * 1.4) * k, seconds });
    else if (ship.dock) ship.up.copy(port.berth);
    else return;
    if (ship.up.dot(eye) < 0 || (ship.lane && coastAt(ship.up) < 0)) return; // 지도에는 땅인 좁은 해협을 지나는 동안은 그리지 않는다.
    const at = (out, far) => out.copy(ship.up).addScaledVector(ship.way, (far * k) / SPAN).normalize();
    cars.seat(at(back, big ? -2.4 : -1.8), at(front, big ? 2.4 : 1.8), 0, k);
    const name = big ? 'boxship' : 'steamer';
    cars.put(name);
    cars.put(`${name}Paint`, shipPaint(port.garage.home));
    if (ship.lane && ship.pace > 2) cars.put('wake', '#ffffff', [0, 0, 0], 0, big ? 1.2 : 0.95);
    if (!ship.load) return;
    if (big) {
      for (let i = 0; i < 12; i += 1) cars.put('box', BOXES_PAINT[(i * 5 + ship.turn + ship.trip) % BOXES_PAINT.length], [i % 2 ? 0.4 : -0.4, 0.95 + Math.floor(i / 6) * 0.48, -1.1 + (Math.floor(i / 2) % 3) * 1.28]);
    } else [-0.2, 1].forEach((z) => cars.put('goods', loadOf(ship.load)[1], [0, 0.98, z]));
  }

  const swell = (away) => 1 + (Math.max(1, (away / HOME_LOOK.grow) ** HOME_LOOK.power) - 1) * HARBOR.far; // 멀리서 볼 때 배가 커지는 정도
  return {
    check,
    swell,
    // 부두에서 얼마나 떨어져 대야 다른 배와 겹치지 않는지. self: 대려는 배
    outBy: (item, self) => (taken(item) ? HARBOR.out : 0) + guests().filter((ship) => ship !== self && nearBy(ship, item, 6)).length * HARBOR.out * 1.1,
    hides: (up) => coastAt(up) < 0, // 지도에는 땅인 좁은 해협인지
    portsNow: () => ports,
    portOf,
    berthOf,
    laneOf,
    place,
    taken: (item) => Boolean(taken(item)),
    floorOf,
    ships: all,
    seaBy: (up) => seaways.seaOf(up) >= 0,
    loadOn: ({ from: { many } }) => HARBOR.carry * many * (1 + GRAND.port * opens().length), // 운하가 열리면 질러가서 더 나른다.
    // 손님이나 차를 내려준 배를 돌려보낸다.
    sendOff({ ends: [from, to], up, way, out, kind, land }) { gone.push({ kind, land, lane: laneOf(to, from), ends: [to, from], s: 0, pace: 0, up: up.clone(), way: way.clone(), out }); },
    clear() {
      ships.clear();
      gone = [];
      checked = '';
      ports = [];
    },
    // on: 보여줄지, film: 되감는 중이라 내가 탄 여객선만 보여줄지, away: 카메라 거리, at: 화면 한가운데의 자리, still: 움직이지 않을지, liner: 내가 타고 가는 여객선 { up, way, k 크기 }(없으면 null), parcels: 내 차를 싣고 가는 배들
    update({ on, film, away, at: middle, seconds, still, liner: mineNow, parcels: sent, clock: now }) {
      clock = now;
      [liner, parcels] = [mineNow, sent];
      eye.copy(middle);
      if (!on || (!ports.length && !liner) || (film && !liner)) {
        cars.hide();
        return;
      }
      const k = swell(away);
      cars.clear();
      if (film) {
        showGuest(liner, liner.k);
        cars.show();
        return;
      }
      ports.forEach((port) => {
        const list = ships.get(port.garage) || [];
        ships.set(port.garage, list);
        while (list.length < port.many) list.push({ turn: list.length, trip: list.length, lane: null, ends: [], s: 0, home: false, load: '', wait: list.length * 2, pace: 0, stuck: 0, dock: null, up: port.berth.clone(), way: port.side.clone() });
        list.length = port.many;
      });
      [...ships.keys()].forEach((item) => { if (!ports.some(({ garage }) => garage === item)) ships.delete(item); });
      ports.forEach((port) => ships.get(port.garage).forEach((ship) => {
        if (ship.lane && !ship.ends.every(portOf)) Object.assign(ship, { lane: null, s: 0, dock: null }); // 가던 항구를 허물었다.
        drive(ship, port, still ? 0 : seconds);
        if (away < HOME_LOOK.grow * 12) show(ship, port, k, seconds);
      }));
      sailOff(seconds);
      gone.forEach((ship) => showGuest(ship, k * ease(Math.min(64, ship.lane.long * 0.9), Math.min(44, ship.lane.long * 0.6), ship.s)));
      parcels.forEach((ship) => { if (coastAt(ship.up) >= 0) showGuest(ship, ship.k); });
      if (liner) showGuest(liner, liner.k);
      cars.show();
    },
  };
}
