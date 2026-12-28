// 산: 산줄기마다 다른 모습, 땅에 세우기, 그 자리의 높이 찾기, 꼭대기의 깃발. 이름난 산의 모양은 peaks.js에 있다.
// 산은 벽이 아니라 땅의 일부다. 그래서 heightAt이 산비탈의 높이까지 알려주고, 사람도 나무도 그 위에 선다.

// 여기 숫자를 바꾸면 느낌이 달라진다.
const MOUNTAIN_LOOK = {
  curve: 1.25, // 클수록 꼭대기 쪽을 잘게 나눈다.
  rough: 0.045, // 비탈이 울퉁불퉁한 정도(산 높이의 몇 배)
  rag: 0.24, // 면의 모서리가 흐트러진 정도
  foot: 0.6, // 산 가장자리가 땅에 묻히는 깊이(사람 키의 몇 배)
  least: 0.35, // 건물에 밀려서 이보다 작아지면 산을 세우지 않는다.
  hidden: 0.95, // 이름난 산의 이만큼 안쪽에 있는 작은 산은 그 산의 일부가 된다.
};

// 산을 오르는 규칙. 기울기는 1이 45도다.
const CLIMB = {
  look: 0.35, // 이만큼(사람 키의 몇 배) 앞의 비탈을 본다.
  bare: 1.5, // 맨손으로 다닐 수 있는 기울기. 밧줄이 있거나 산길 위면 얼마든지 가파른 데도 간다.
  trail: 0.55, // 산길 위에서는 비탈이 이만큼만 가파른 것으로 친다.
  horse: 0.9, // 말이 다닐 수 있는 기울기
  gentle: 0.7, // 동물이 다니는 기울기
  slow: 0.9, // 클수록 오르막에서 느려진다.
  rise: 0.42, // 가파른 데를 오르는 빠르기(걷는 빠르기의 몇 배)
  grip: [1, 1.4], // 이보다 가파르면 두 손으로 붙어 오르고, 이보다 완만해지면 일어나 걷는다.
  flag: 2.4, // 꼭대기가 이만큼(사람 키의 몇 배) 가까우면 깃발을 꽂을 수 있다.
  plant: 1.5, // 깃발을 꽂는 시간(초)
  tall: 18, // 이보다 높은 산을 오를 때는 화면이 view만큼 물러난다(사람 키의 몇 배).
  view: 24,
  meet: [1.1, 2.6], // 이름난 산을 처음 만나면 물러나서 산 전체를 보여준다: [물러나거나 돌아오는 시간, 머무는 시간](초)
  frame: 2, // 그때 산 크기의 몇 배만큼 떨어져서 보는지
};

// 산줄기의 모습. high와 wide: 원래 크기의 몇 배인지(원래 크기는 earth.js의 RANGES), form: 생김새
// 색과 trees, grow, cold는 PEAKS와 같다(peaks.js).
const RANGE_LOOKS = {
  himal: { form: 'sharp', high: 1.35, wide: 1.25, deep: 0.65, low: '#8f8c6c', mid: '#84786c', rock: '#6b6059', line: 0.4, tree: 0.14, grow: 0.14, cold: 0.5 }, // 히말라야
  kunlun: { form: 'sharp', high: 1, wide: 1.2, deep: 0.45, low: '#a8966e', mid: '#94826a', rock: '#7d6d5c', line: 0.6, tree: 0.2, grow: 0.05, cold: 0.65 }, // 메마른 티베트 고원
  tian: { form: 'sharp', high: 1.05, wide: 1.15, deep: 0.5, low: '#86a85c', mid: '#9a907e', rock: '#7f776c', line: 0.58, tree: 0.32, grow: 0.34, cold: 0.66 },
  taiga: { form: 'round', high: 0.85, wide: 1.15, low: '#5f8f62', mid: '#7d8473', rock: '#6d6c66', line: 0.76, tree: 0.55, grow: 0.5, cold: 0.8, trees: [['pine', 5, 0.35, 0.95]] },
  andes: { form: 'sharp', high: 1.15, wide: 1.15, deep: 0.45, low: '#9a8a5c', mid: '#a3704f', rock: '#8a5a44', line: 0.72, tree: 0.18, grow: 0.12, cold: 0.78, bands: ['#a8744f', '#8f5c47', '#c09262', '#9c6a50'], band: 1.7 }, // 띠를 두른 안데스
  rocky: { form: 'sharp', high: 1.05, wide: 1.1, deep: 0.5, low: '#5f8f56', mid: '#8a8782', rock: '#6f7076', line: 0.66, tree: 0.36, grow: 0.36, cold: 0.74, trees: [['pine', 6, 0.55, 0.96]] },
  sierra: { form: 'round', high: 0.9, wide: 1.1, low: '#8f9a58', mid: '#a88f62', rock: '#94784f', tree: 0.45, grow: 0.45, trees: [['round', 4, 0.4, 0.95]] },
  green: { form: 'round', high: 0.8, wide: 1.15, low: '#5a9148', mid: '#6b9a50', rock: '#8a8474', tree: 1, grow: 1, trees: [['round', 9, 0.15, 0.95]] }, // 단풍이 드는 애팔래치아
  alps: { form: 'sharp', high: 1.25, wide: 1.1, deep: 0.45, bend: 1.25, low: '#79a857', mid: '#8d857b', rock: '#6f6862', line: 0.52, tree: 0.28, grow: 0.28, cold: 0.6, trees: [['pine', 5, 0.62, 0.96]] },
  old: { form: 'round', high: 0.65, wide: 1.2, low: '#6f9360', mid: '#8a8c72', rock: '#77746c', tree: 0.6, grow: 0.55, trees: [['pine', 6, 0.35, 0.95]] }, // 닳아서 낮아진 우랄
  atlas: { form: 'sharp', high: 0.95, wide: 1.15, deep: 0.4, low: '#c39a62', mid: '#b0764c', rock: '#965e40', line: 0.86, tree: 0.2, grow: 0.12, bands: ['#b67c50', '#a26946', '#c48f60'], band: 1.5 },
  zagros: { form: 'fold', high: 0.9, wide: 1.2, low: '#c8a873', mid: '#b1905f', rock: '#99784f', line: 0.9, tree: 0.15, grow: 0.08, bands: ['#bc9a68', '#a58557', '#cdb07e', '#b18f60'], band: 1 }, // 주름진 자그로스
  fjord: { form: 'round', high: 0.85, wide: 1.1, low: '#6f9164', mid: '#7f8580', rock: '#666a6c', line: 0.6, tree: 0.3, grow: 0.3, cold: 0.72 },
  amba: { form: 'mesa', high: 0.85, wide: 1.1, low: '#8f9c54', mid: '#9c8a5c', rock: '#8a6a4c', tree: 0.9, grow: 1, trees: [['round', 4, 0.1, 0.95]] }, // 꼭대기가 평평한 에티오피아 고원
  berg: { form: 'mesa', high: 0.95, wide: 1.1, low: '#7fa355', mid: '#8a9a58', rock: '#6f665c', tree: 1, grow: 0.3 },
  korea: { form: 'sharp', high: 0.95, wide: 1.2, deep: 0.4, bend: 1, low: '#558d46', mid: '#66964c', rock: '#b9b3a4', bare: 1.75, tree: 0.86, grow: 0.86, trees: [['round', 11, 0.2, 0.96], ['pine', 5, 0.15, 0.96]] }, // 단풍 숲에 바위 봉우리가 드러난 한국의 산
  gum: { form: 'round', high: 0.7, wide: 1.2, low: '#7d9a62', mid: '#8fa06c', rock: '#a08a6a', tree: 1, grow: 1, trees: [['round', 7, 0.15, 0.95]] },
  japan: { form: 'sharp', high: 0.8, wide: 1.05, deep: 0.45, low: '#4f8748', mid: '#7f8a6a', rock: '#7a7772', line: 0.8, tree: 0.6, grow: 0.55, trees: [['pine', 14, 0.3, 0.96], ['round', 8, 0.5, 0.96]] },
  volcano: { form: 'crater', high: 1.15, wide: 1.1, low: '#6f8f5f', mid: '#6f6763', rock: '#575050', line: 0.55, tree: 0.18, grow: 0.16, rag: 0.12, rough: 0.012, cold: 0.66 },
};
// RANGES와 같은 순서
const RANGE_STYLES = ['himal', 'kunlun', 'tian', 'taiga', 'andes', 'rocky', 'sierra', 'green', 'alps', 'alps', 'green', 'alps', 'old', 'atlas', 'zagros', 'fjord', 'amba', 'berg', 'korea', 'gum', 'alps', 'taiga', 'japan', 'volcano'];

// 산줄기의 산이 서는 자리. 나무의 번호가 여기에 맞춰져 있어서 순서와 크기를 바꾸면 하던 인생이 이어지지 않는다(life.js의 SAVE_KEY를 올려야 한다).
function rangeSpots() {
  const spots = [];
  RANGES.forEach(([size, ...line], r) => line.forEach((to, i) => {
    const from = line[Math.max(i - 1, 0)];
    const steps = i ? Math.ceil(Math.hypot(to[0] - from[0], (to[1] - from[1]) * Math.cos((to[0] * Math.PI) / 180)) / 1.4) : 1;
    for (let k = 1; k <= steps; k += 1) {
      const seed = r * 100 + i * 20 + k;
      const at = [0, 1].map((n) => from[n] + ((to[n] - from[n]) * k) / steps + (scatter(seed + n * 0.5) - 0.5) * 1.3 * Math.min(size, 1));
      spots.push({ up: direction(...at), size: size * (0.75 + 0.5 * scatter(seed + 0.3)) * NATURE_LOOK.mountain, range: r, seed });
    }
  }));
  return spots;
}

// 산줄기에 있는 산 하나의 모양. PEAKS의 shape와 같다.
function rangeShape({ form, deep = 0.5, bend = 1.12 }, high, wide, seed) {
  const [a, b, c, d] = [0.11, 0.23, 0.37, 0.59].map((n) => scatter(seed + n));
  const main = { ridges: 3 + Math.floor(a * 3), turn: b * 6.283, bend, deep };
  const near = [Math.cos(c * 6.283) * wide * 0.44, Math.sin(c * 6.283) * wide * 0.44, high * (0.5 + 0.22 * d), wide * 0.54]; // 곁에 딸린 봉우리
  const other = [Math.cos(c * 6.283 + 2.4) * wide * 0.4, Math.sin(c * 6.283 + 2.4) * wide * 0.4, high * (0.34 + 0.2 * a), wide * 0.56];
  if (form === 'round') return (x, z) => Math.max(domeAt(x, z, [0, 0, high, wide], 1.7, 1.35), domeAt(x, z, near, 1.8, 1.2), domeAt(x, z, other, 1.8, 1.2));
  if (form === 'crater') return (x, z) => craterAt(x, z, { high, wide, rim: wide * 0.1, floor: high * 0.95, bend: 1.32 });
  if (form === 'mesa') return (x, z) => Math.max(bluffAt(x * (0.88 + 0.24 * a), z, [0, 0, high, wide], { top: wide * 0.4, cliff: wide * 0.56, low: high * 0.46 }), domeAt(x, z, near, 5, 0.8) * 0.8);
  if (form === 'fold') {
    const [sin, cos] = [Math.sin(b * 3.14), Math.cos(b * 3.14)];
    return (x, z) => high * Math.max(1 - Math.hypot(x, z) / wide, 0) ** 0.8 * (0.62 + 0.38 * Math.abs(Math.cos(((x * cos + z * sin) / wide) * 5)));
  }
  const small = { ridges: 3 + Math.floor(d * 2), turn: a * 6.283, bend: 1.12, deep: deep * 0.8 };
  return (x, z) => Math.max(coneAt(x, z, [0, 0, high, wide], main), coneAt(x, z, near, small), coneAt(x, z, other, small));
}

// 면 하나의 색. y: 땅에서 솟은 높이, k: 산 높이의 몇 배인지, steep: 가파른 정도, far와 angle: 가운데에서 본 자리, s: 면마다 다른 난수
function rockColor(look, face) {
  const { y, k, steep, s } = face;
  const { low, mid, rock, line = 2, tree = 0.3, bare = 1.5, bands, band } = look;
  const special = look.over?.(face);
  if (special) return special;
  const rough = k + (s - 0.5) * 0.1;
  if (rough > line && steep < 2.3 + s * 1.2) return s > 0.55 ? '#f3f6f8' : '#e6edf2';
  if (rough < tree && steep < bare + 0.3 * s) return low;
  if (bands) return bands[Math.floor(Math.max(y / band + s * 0.5, 0)) % bands.length];
  return steep > bare ? rock : mid;
}

// 돌려주는 것: { peaks 이름난 산들, heightAt(산까지 센 높이), at(그 자리의 산), steepAt(가파른 정도), groves(산에 심을 나무), fit(건물을 피해 세우기), meet(자연과 잇기), flags(깃발 세우기), update }
function buildMountains({ scene, mergeGeometries, radius, uniforms, landAt }) {
  const SPAN = radius / BODY;
  const TURN = Math.PI * 2;
  const spots = rangeSpots();
  const stone = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), uniforms, 'mountain');
  const built = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }), uniforms, 'home');
  // 터널에 들어가거나 산을 깎을 때 윗부분을 잘라 속을 보여준다. 값의 뜻은 earth.js의 CUT_CHUNK에 있다.
  const saw = { uCut: { value: 1e4 }, uBoreL: { value: 0 }, uBoreHalf: { value: 0 }, uBoreA: { value: new THREE.Vector3(1, 0, 0) }, uBoreN: { value: new THREE.Vector3(0, 1, 0) }, uBoreW: { value: new THREE.Vector3(0, 0, 1) }, uOre: { value: new THREE.Color() } };
  const [split, cap] = ['split', 'cap'].map((kind) => shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: kind === 'cap' ? 1 : 0.92 }), { ...uniforms, ...saw }, kind));
  [split, cap].forEach((material) => scene.add(warmUp(new THREE.Mesh(new THREE.BufferGeometry(), material))));
  let nature = null;

  const stand = (base) => {
    const side = new THREE.Vector3(0, 1, 0).cross(base.up).normalize();
    return Object.assign(base, { side, south: side.clone().cross(base.up), k: 1, most: 1, open: false, cut: false, tops: null }); // most: 내가 깎아서 남은 크기, open: 터널 속이라 땅 높이로 다니는 산, cut: 위를 잘라서 그리는 산
  };
  const ranges = spots.map(({ up, size, range, seed }) => {
    const look = RANGE_LOOKS[RANGE_STYLES[range]];
    const [high, wide] = [(size / BODY) * look.high, (size / BODY) * look.wide];
    return stand({ up, look, high, wide, seed, range, rings: 8, spokes: 13, shape: rangeShape(look, high, wide, seed) });
  });
  const peaks = Object.entries(PEAKS).map(([id, look], i) => stand({
    id, look, up: direction(...look.at), high: look.high, wide: look.wide, seed: 9000 + i * 40, shape: look.shape,
    rings: look.rings || Math.round(Math.min(Math.max(8 + look.wide * 0.36, 12), 27)), spokes: look.spokes || Math.round(Math.min(Math.max(20 + look.wide * 0.55, 22), 48)),
  }));
  const crags = QUARRIES.map((spot, i) => stand(Object.assign(cragOf(spot, 12000 + i * 40), { up: direction(...spot.at) }))); // 이름난 돌산(crags.js)
  const all = [...ranges, ...peaks, ...crags];

  /* ---------- 모양 만들기 ---------- */

  const spot = new THREE.Vector3();
  // 산 안의 자리(사람 키의 몇 배) → 지구 중심에서 그 자리를 향하는 방향
  const toward = ({ up, side, south }, x, z, out = new THREE.Vector3()) => out.copy(up).addScaledVector(side, x / SPAN).addScaledVector(south, z / SPAN).normalize();
  // 바다를 만나면 그 앞에서 끝나게, 쪽마다 어디까지 뻗는지
  function measure(m) {
    const { spokes, wide } = m;
    const reach = Array.from({ length: spokes }, (_, i) => {
      const [x, z] = [Math.cos((i / spokes) * TURN), Math.sin((i / spokes) * TURN)];
      for (let far = 0.5; far < wide + 0.6; far += Math.max(wide / 40, 0.25)) if (!landAt(toward(m, x * far, z * far, spot))) return Math.max(far - 0.7, 0.3);
      return wide;
    });
    // 옆과 너무 차이 나지 않게 고른다.
    for (let turn = 0; turn < 3; turn += 1) reach.forEach((_, i) => { reach[i] = Math.min(reach[i], reach[(i + 1) % spokes] * 1.25 + 0.4, reach[(i + spokes - 1) % spokes] * 1.25 + 0.4); });
    m.reach = reach;
  }
  // turn: 몇 번째 쪽인지(소수까지)
  const reachAt = ({ reach, spokes, k }, turn) => {
    const i = Math.floor(turn);
    return mix(reach[((i % spokes) + spokes) % spokes], reach[(((i + 1) % spokes) + spokes) % spokes], turn - i) * k;
  };
  // 고리와 쪽마다 꼭짓점을 놓는다.
  function raise(m) {
    const { rings, spokes, seed, look, high, wide, shape, k: size } = m;
    const { rough = MOUNTAIN_LOOK.rough, rag = MOUNTAIN_LOOK.rag } = look;
    const count = (rings + 1) * spokes;
    Object.assign(m, { tops: new Float64Array(count * 3), xs: new Float32Array(count), zs: new Float32Array(count), ys: new Float32Array(count) });
    for (let j = 0; j <= rings; j += 1) {
      for (let i = 0; i < spokes; i += 1) {
        const n = j * spokes + i;
        const loose = j > 0 && j < rings ? rag : 0;
        const turn = i + (j % 2) * 0.5 + (scatter(seed + n * 0.713) - 0.5) * loose * 1.8;
        const t = ((j + (scatter(seed + n * 0.317 + 0.5) - 0.5) * loose * 1.6) / rings) ** MOUNTAIN_LOOK.curve;
        const [far, angle] = [t * reachAt(m, turn), (turn / spokes) * TURN];
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
        // 바다에 막혀 좁아진 쪽은 모양을 그만큼 눌러 담는다.
        const squeeze = (reachAt(m, turn) / size) / wide;
        let y = shape(cos * t * wide, sin * t * wide) * (1 - (1 - squeeze) * 0.6 * t);
        y += (scatter(seed + n * 0.531 + 0.2) - 0.5) * 2 * rough * high * Math.min(4 * t * (1 - t), 1) * squeeze;
        y = j === rings || (j && shape(cos * t * wide, sin * t * wide) <= 0) ? -MOUNTAIN_LOOK.foot : y * size; // 산이 아닌 데는 땅에 묻는다.
        const [x, z] = [cos * far, sin * far];
        toward(m, x, z, spot);
        const top = (landAt(spot) || radius) + y * BODY;
        m.tops.set([spot.x * top, spot.y * top, spot.z * top], n * 3);
        [m.xs[n], m.zs[n], m.ys[n]] = [x, z, y];
      }
    }
    // 꼭대기는 가장 높은 데와 비슷하게 높은 자리 가운데 산 한가운데에 가까운 곳
    const crown = Math.max(...m.ys) - 0.3 * size;
    let best = -1;
    m.ys.forEach((y, n) => { if (y >= crown && (best < 0 || Math.hypot(m.xs[n], m.zs[n]) < Math.hypot(m.xs[best], m.zs[best]))) best = n; });
    m.top = { up: toward(m, m.xs[best], m.zs[best]), high: m.ys[best] };
    m.far = Math.max(...m.reach) * size;
  }
  // 산 하나를 이루는 삼각형의 꼭짓점 번호를 하나씩 준다.
  const corner = (spokes, j, i) => j * spokes + ((i % spokes) + spokes) % spokes;
  const cellFaces = (spokes, j, i) => (j % 2
    ? [[corner(spokes, j, i), corner(spokes, j, i + 1), corner(spokes, j + 1, i + 1)], [corner(spokes, j, i), corner(spokes, j + 1, i), corner(spokes, j + 1, i + 1)]]
    : [[corner(spokes, j, i), corner(spokes, j, i + 1), corner(spokes, j + 1, i)], [corner(spokes, j, i + 1), corner(spokes, j + 1, i), corner(spokes, j + 1, i + 1)]]);

  /* ---------- 높이 찾기 ---------- */

  const cells = new Map();
  const CELL = 0.05;
  const cellOf = (v) => Math.floor(v / CELL) + 30;
  function register() {
    cells.clear();
    all.filter(({ k }) => k).forEach((m) => {
      const far = m.far / SPAN + 0.002;
      const [low, high] = [-far, far].map((d) => ['x', 'y', 'z'].map((axis) => cellOf(m.up[axis] + d)));
      for (let a = low[0]; a <= high[0]; a += 1) for (let b = low[1]; b <= high[1]; b += 1) for (let c = low[2]; c <= high[2]; c += 1) {
        const key = (a * 64 + b) * 64 + c;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(m);
      }
    });
  }
  const TINY = 1e-13;
  // 지구 중심에서 (x, y, z) 쪽으로 뻗은 선이 삼각형을 지나는 거리. 지나지 않으면 0
  function through(p, [i, j, k], x, y, z) {
    const [ax, ay, az, bx, by, bz, cx, cy, cz] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2], p[j * 3], p[j * 3 + 1], p[j * 3 + 2], p[k * 3], p[k * 3 + 1], p[k * 3 + 2]];
    const [nx, ny, nz] = [by * cz - bz * cy, bz * cx - bx * cz, bx * cy - by * cx];
    const u = x * nx + y * ny + z * nz;
    const v = x * (cy * az - cz * ay) + y * (cz * ax - cx * az) + z * (cx * ay - cy * ax);
    const w = x * (ay * bz - az * by) + y * (az * bx - ax * bz) + z * (ax * by - ay * bx);
    if (!((u >= -TINY && v >= -TINY && w >= -TINY) || (u <= TINY && v <= TINY && w <= TINY))) return 0;
    const sum = u + v + w;
    return sum ? (ax * nx + ay * ny + az * nz) / sum : 0;
  }
  const NEAR = [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [-1, 1], [1, -1], [1, 1], [-2, 0], [2, 0], [-2, -1], [-2, 1], [2, -1], [2, 1], [0, -2], [0, 2]];
  // 산 m의 겉면이 그 방향에서 지구 중심과 얼마나 떨어져 있는지. 산 밖이면 0
  function surfaceOf(m, { x, y, z }) {
    const { up, side, south, rings, spokes, tops } = m;
    const d = (up.x * x + up.y * y + up.z * z) / SPAN;
    if (d <= 0) return 0;
    const [a, b] = [(side.x * x + side.y * y + side.z * z) / d, (south.x * x + south.y * y + south.z * z) / d];
    const far = Math.hypot(a, b);
    if (far > m.far) return 0;
    const turn = ((Math.atan2(b, a) / TURN + 1) % 1) * spokes;
    const t = far / reachAt(m, turn);
    if (t > 1.06) return 0;
    const ring = Math.min(Math.floor(rings * t ** (1 / MOUNTAIN_LOOK.curve)), rings - 1);
    for (let n = 0; n < NEAR.length; n += 1) {
      const j = ring + NEAR[n][0];
      if (j < 0 || j >= rings) continue;
      const [first, second] = cellFaces(spokes, j, Math.floor(turn - (j % 2) * 0.5) + NEAR[n][1]);
      const hit = through(tops, first, x, y, z) || through(tops, second, x, y, z);
      if (hit) return hit;
    }
    return 0;
  }
  const found = { m: null, high: 0, land: 0 };
  function look(up) {
    found.m = null;
    found.land = landAt(up);
    found.high = found.land;
    if (!found.land) return found;
    const near = cells.get((cellOf(up.x) * 64 + cellOf(up.y)) * 64 + cellOf(up.z));
    if (near) near.forEach((m) => {
      if (m.open) return;
      const high = surfaceOf(m, up);
      if (high > found.high) Object.assign(found, { m, high });
    });
    return found;
  }
  const heightAt = (up) => look(up).high;
  // 그 자리의 산: { m, rise 땅에서 솟은 높이(사람 키의 몇 배), k 산 높이의 몇 배인지 }. 산이 아니면 null
  function at(up) {
    const { m, high, land } = look(up);
    const rise = (high - land) / BODY;
    return m && rise > 0.02 ? { m, rise, k: rise / (m.high * m.k) } : null;
  }
  const [east, north, beside] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  // 가파른 정도(1이면 45도). uphill을 주면 오르막이 어느 쪽인지 담아준다.
  function steepAt(up, far = 0.35, uphill = null) {
    if (!at(up)) return 0;
    const level = heightAt(up); // 바다에 걸린 쪽은 평평한 것으로 친다.
    east.set(0, 1, 0).cross(up).normalize();
    north.crossVectors(up, east);
    const step = far / SPAN;
    const tilt = (way) => ((heightAt(beside.copy(up).addScaledVector(way, step).normalize()) || level) - (heightAt(beside.copy(up).addScaledVector(way, -step).normalize()) || level)) / (2 * far * BODY);
    const [a, b] = [tilt(east), tilt(north)];
    const steep = Math.hypot(a, b);
    if (uphill && steep) uphill.copy(east).multiplyScalar(a / steep).addScaledVector(north, b / steep);
    return steep;
  }
  // 산길 위인지
  const onTrail = (up) => Boolean(at(up)?.m.paths?.some((spot) => spot.up.distanceToSquared(up) < spot.far ** 2));
  // 동물이 다닐 만한 데인지
  function gentle(up) {
    const here = at(up);
    return !here || (here.k < Math.min(here.m.look.cold ?? 1, 0.6) && steepAt(up) < CLIMB.gentle);
  }

  /* ---------- 그리기 ---------- */

  const WHOLE_HILL = -99; // 자르지 않는 산의 꼭짓점에 적는 높이
  const tint = new THREE.Color();
  const inks = new Map(); // 색의 글자를 읽어둔 것. 면마다 다시 읽지 않는다.
  const inkOf = (color) => {
    if (!inks.has(color)) inks.set(color, new THREE.Color(color));
    return inks.get(color);
  };
  // 산들을 한 덩어리로 굽는다.
  function bake(list) {
    const [positions, colors, rises] = [[], [], []];
    list.forEach((m) => { m.part = null; });
    list.filter(({ k }) => k).forEach((m) => {
      const from = rises.length;
      const { rings, spokes, look: style, tops, xs, ys, zs, high, k, seed } = m;
      let n = 0;
      for (let j = 0; j < rings; j += 1) for (let i = 0; i < spokes; i += 1) cellFaces(spokes, j, i).forEach((face, half) => {
        if (!j && !half) return; // 한가운데는 점 하나로 모인다.
        n += 1;
        let [a, b, c] = face;
        const [ux, uz, vx, vz] = [xs[b] - xs[a], zs[b] - zs[a], xs[c] - xs[a], zs[c] - zs[a]];
        const flat = uz * vx - ux * vz; // 위에서 봤을 때의 넓이. 뒤집혔으면 음수
        if (flat < 0) [b, c] = [c, b];
        const [uy, vy] = [ys[face[1]] - ys[face[0]], ys[face[2]] - ys[face[0]]];
        const steep = Math.hypot(uy * vz - uz * vy, ux * vy - uy * vx) / Math.max(Math.abs(flat), 1e-6);
        const [x, y, z] = [xs, ys, zs].map((v) => (v[a] + v[b] + v[c]) / 3);
        const s = scatter(seed + n * 1.31);
        // 돌산의 캔 자리인지는 세모 둘을 묶어서 정한다. 따로 정하면 가장자리가 톱니처럼 보인다.
        const four = style.fresh ? [corner(spokes, j, i), corner(spokes, j, i + 1), corner(spokes, j + 1, i), corner(spokes, j + 1, i + 1)] : null;
        const fresh = Boolean(four && style.fresh(four.reduce((sum, p) => sum + xs[p], 0) / 4 / k, four.reduce((sum, p) => sum + zs[p], 0) / 4 / k));
        tint.copy(inkOf(rockColor(style, { fresh, x: x / k, y: y / k, z: z / k, k: y / (high * k), steep, far: Math.hypot(x, z) / k, angle: Math.atan2(z, x), s })));
        tint.offsetHSL(0, 0, (scatter(seed + n * 0.77) - 0.5) * 0.045);
        // 산기슭은 둘레 땅의 색에 섞여 든다.
        const edge = (j + 0.5) / rings;
        const blend = fresh ? 0.93 : 0.7; // 돌산의 캔 바닥은 끝에서만 섞인다.
        const low = style.fresh ? 1 - ease(0.6, 2.4, y) : 1; // 돌산은 바위가 바로 솟아서 땅에 가까운 데만 섞인다.
        if (style.foot !== false && edge > blend + 0.02) {
          const { lat, lon } = spotOf(toward(m, x, z, spot));
          tint.lerp(inkOf(biomeAt(lat, lon).color), ease(blend, fresh ? 1 : 0.97, edge) * 0.9 * low);
        }
        [a, b, c].forEach((p) => {
          positions.push(tops[p * 3], tops[p * 3 + 1], tops[p * 3 + 2]);
          colors.push(tint.r, tint.g, tint.b);
          rises.push(ys[p]);
        });
      });
      m.part = [from, rises.length];
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('rise', new THREE.Float32BufferAttribute(new Float32Array(rises.length).fill(WHOLE_HILL), 1));
    geometry.userData.rises = rises;
    geometry.computeVertexNormals();
    return geometry;
  }

  // 산에 두는 것들을 비탈 위에 세워 한 덩어리로 굽는다.
  const [pose, turned] = [new THREE.Matrix4(), new THREE.Matrix4()];
  const CORNERS = [-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => [a, b]));
  // 비탈에 세울 것의 돌 축대와 계단. highAt(a, b): 건물에서 본 그 자리의 땅 높이. 돌려주는 것은 건물을 얼마나 들어 올리는지
  function footing(kit, [w, d, color = '#9a948a'], highAt, level, stairs) {
    const at = (a, b) => (highAt(a, b) - level) / BODY;
    const under = CORNERS.map(([a, b]) => at(a * w, b * d));
    const low = Math.min(...under);
    const lift = Math.min(Math.max(...under), low + 0.8); // 아주 가파른 데서는 뒤쪽이 비탈에 조금 묻힌다.
    if (lift - low < 0.16) return lift;
    kit.box(w * 2 + 0.24, lift - low + 0.3, d * 2 + 0.24, 0, low - lift - 0.3, 0, color);
    // 몇 단이면 땅에 닿는 데만 계단을 낸다.
    const steps = Array.from({ length: 6 }, (_, i) => ({ z: d + 0.23 + i * 0.22, top: -0.16 * (i + 1), ground: at(0, d + 0.23 + i * 0.22) - lift }));
    const end = steps.findIndex(({ top, ground }) => ground > top - 0.02);
    if (stairs && end > 0) steps.slice(0, end).forEach(({ z, top, ground }, i) => kit.box(0.5, top - ground + 0.3, 0.24, 0, ground - 0.3, z, i % 2 ? '#b3ada1' : '#a7a195'));
    return lift;
  }
  function furnish(m) {
    const { props, ponds = [] } = m.look;
    const lakes = ponds.filter(([, , , level]) => level && m.k === 1);
    m.seats = []; // 평평한 자리를 찾아 옮긴 것들 [적어둔 자리 x, z, 옮긴 자리 x, z]
    m.busy = []; // 산에 둔 것들의 자리. 여기에는 나무가 없다.
    m.sights = []; // 누르면 무엇인지 말해주는 것들 { up, way 앞쪽, say, size 반너비, tall 키, stand 앞에 서는 자리 }
    m.paths = []; // 산길이 지나는 자리들 { up, far 산길로 치는 거리(지구 반지름이 1) }
    if (!props && !lakes.length) return null;
    const parts = [];
    const topOf = (x, z) => heightAt(toward(m, x, z, beside));
    // 둘레에서 가장 평평한 자리. 다른 것이나 산길과 겹치지 않고 바다에 걸리지 않는 곳만 본다.
    function seat(x, z, [w, d], near, around) {
      let best = [Infinity, x, z];
      for (let i = 0; i < 40; i += 1) {
        const far = near * Math.sqrt(i / 39);
        const [px, pz] = [x + Math.cos(i * 2.4) * far, z + Math.sin(i * 2.4) * far];
        const highs = CORNERS.map(([a, b]) => around(px, pz)(a * (w + 0.2), b * (d + 0.3)));
        if (highs.some((high) => !high)) continue;
        toward(m, px, pz, spot);
        const room = Math.max(w, d);
        if (i && (m.busy.some((place) => place.distanceTo(spot) * SPAN < room + 0.9) || m.paths.some((place) => place.up.distanceTo(spot) * SPAN < room + 0.3))) continue;
        const score = (Math.max(...highs) - Math.min(...highs)) / BODY + far * 0.12;
        if (score < best[0]) best = [score, px, pz];
      }
      return best.slice(1);
    }
    const topAt = (x, z) => heightAt(toward(m, x * m.k, z * m.k, spot));
    const set = {
      highAt: (x, z) => (topAt(x, z) - landAt(spot)) / BODY,
      // base: [반너비, 반깊이, 돌 색]을 주면 비탈에 파묻히지 않게 돌 축대를 쌓아 그 위에 세우고, 앞에 계단을 낸다.
      // say: 눌렀을 때 하는 말, tall: 키(누르는 크기), wide: 반너비(누르는 크기)
      // stairs: 앞에 계단을 낼지, near: 이만큼까지는 평평한 자리를 찾아 옮긴다(사람 키의 몇 배).
      put(x, z, turn, make, { base, say, tall = 1.6, wide = base ? base[0] : 0.7, near = 2.6, stairs = true } = {}) {
        const kit = landmarkKit(THREE);
        const around = (px, pz) => (a, b) => topOf(px + a * Math.cos(turn) + b * Math.sin(turn), pz - a * Math.sin(turn) + b * Math.cos(turn));
        const [px, pz] = base ? seat(x * m.k, z * m.k, base, near, around) : [x * m.k, z * m.k];
        if (base) m.seats.push([x, z, px, pz]);
        const level = heightAt(toward(m, px, pz, spot));
        if (!level) return;
        const up = spot.clone();
        const lift = base ? footing(kit, base, (a, b) => around(px, pz)(a, b) || level, level, stairs) : 0;
        make(kit);
        const high = level + lift * BODY;
        m.busy.push(up.clone());
        const right = m.side.clone().addScaledVector(up, -m.side.dot(up)).normalize();
        if (say) m.sights.push({ up: up.clone(), way: right.clone().cross(up).applyAxisAngle(up, turn), say, size: wide, tall: tall + lift, stand: base && stairs ? [0, base[1] + 0.8] : null });
        pose.makeBasis(right, up, right.clone().cross(up)).multiply(turned.makeRotationY(turn)).scale(new THREE.Vector3(BODY, BODY, BODY)).setPosition(up.multiplyScalar(high));
        kit.parts.forEach((part) => parts.push(part.applyMatrix4(pose)));
      },
      // 비탈을 따라 난 길
      trail(points, wide, color) {
        const rows = [];
        const line = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
        const steps = Math.ceil(line.getLength() / 0.24);
        for (let i = 0; i <= steps; i += 1) {
          if (i % 6 === 0) m.busy.push(toward(m, line.getPointAt(i / steps).x * m.k, line.getPointAt(i / steps).z * m.k));
          const here = line.getPointAt(i / steps);
          m.paths.push({ up: toward(m, here.x * m.k, here.z * m.k), far: (wide / 2 + 0.4) / SPAN });
          const way = line.getTangentAt(i / steps);
          rows.push([-0.5, 0, 0.5].map((k) => {
            const [x, z] = [here.x - way.z * wide * k, here.z + way.x * wide * k];
            return toward(m, x * m.k, z * m.k).multiplyScalar(topAt(x, z) + 0.07 * BODY);
          }));
        }
        const corners = [];
        rows.slice(1).forEach((row, i) => [0, 1].forEach((n) => corners.push(rows[i][n], row[n], row[n + 1], rows[i][n], row[n + 1], rows[i][n + 1])));
        const kit = landmarkKit(THREE);
        const flip = new THREE.Vector3().subVectors(corners[1], corners[0]).cross(new THREE.Vector3().subVectors(corners[2], corners[0])).dot(m.up) < 0;
        for (let i = 0; flip && i < corners.length; i += 3) [corners[i + 1], corners[i + 2]] = [corners[i + 2], corners[i + 1]];
        kit.triangles(corners.flatMap((v) => v.toArray()), color);
        parts.push(...kit.parts);
      },
    };
    props?.(set);
    // 넓은 호수. 물가는 비탈과 만나는 데서 저절로 생긴다.
    lakes.forEach(([x, z, size, level]) => set.put(x, z, 0, (kit) => {
      [[0.95, '#5cb8d6'], [0.72, '#3c97c8'], [0.46, '#2873ab']].forEach(([wide, color], i) => kit.tube(size * wide, size * wide, 0.02, 0, level + i * 0.012, 0, color, 26));
    }));
    return parts.length ? mergeGeometries(parts) : null;
  }

  // 한꺼번에 그리는 묶음. 산줄기는 열 개씩, 이름난 산은 하나씩
  const groups = [];
  ranges.forEach((m, i) => {
    const last = groups[groups.length - 1];
    if (last && ranges[i - 1].range === m.range && last.list.length < 10) last.list.push(m);
    else groups.push({ list: [m] });
  });
  [...peaks, ...crags].forEach((m) => groups.push({ list: [m], peak: m }));
  groups.forEach((group) => {
    const middle = group.list.reduce((sum, { up }) => sum.add(up), new THREE.Vector3()).normalize();
    group.mesh = new THREE.Mesh(new THREE.BufferGeometry(), stone);
    Object.assign(group.mesh, { castShadow: true, receiveShadow: true });
    Object.assign(group, { middle, wide: Math.max(...group.list.map((m) => m.up.angleTo(middle) + m.wide / SPAN)), high: Math.max(...group.list.map((m) => m.high)) * BODY });
    scene.add(group.mesh);
  });
  // 자르는 산의 꼭짓점에만 높이를 적고, 단면을 그릴 메시를 겹쳐 둔다.
  function mark(group) {
    const { geometry } = group.mesh;
    const { rise } = geometry.attributes;
    group.split = group.list.some(({ cut, part }) => cut && part);
    group.list.forEach(({ cut, part }) => { if (part) for (let i = part[0]; i < part[1]; i += 1) rise.array[i] = cut ? geometry.userData.rises[i] : WHOLE_HILL; });
    rise.needsUpdate = true;
    Object.assign(group.mesh, { material: group.split ? split : stone, castShadow: !group.split });
    if (group.split && !group.cap) {
      group.cap = new THREE.Mesh(geometry, cap);
      group.cap.receiveShadow = true;
      scene.add(group.cap);
    }
    if (group.cap) Object.assign(group.cap, { geometry, visible: group.split });
  }
  function draw(group) {
    group.old = false;
    group.mesh.geometry.dispose();
    group.mesh.geometry = bake(group.list);
    group.empty = !group.mesh.geometry.attributes.position.count;
    mark(group);
  }
  // 모양이 바뀐 산은 적어두기만 하고, 그리기 바로 앞에서 한 번만 굽는다. 켤 때 마을마다 다시 굽지 않게 한다.
  const freshen = () => groups.forEach((group) => { if (group.old) draw(group); });
  // 산에 둔 것들을 다시 세운다. 부딪힘과 나무가 이 자리를 보니 미루지 않는다.
  function adorn(group) {
    if (!group.peak) return;
    if (group.extra) {
      scene.remove(group.extra);
      group.extra.geometry.dispose();
      group.extra = null;
    }
    const geometry = group.peak.k ? furnish(group.peak) : null;
    if (!geometry) return;
    group.extra = new THREE.InstancedMesh(geometry, built, 1); // 집과 같은 색칠을 쓰려고 하나짜리 묶음으로 만든다.
    group.extra.setMatrixAt(0, new THREE.Matrix4());
    Object.assign(group.extra, { castShadow: true, receiveShadow: true });
    scene.add(group.extra);
  }

  /* ---------- 건물을 피해 세우기 ---------- */

  // 산에 둔 큰 것을 뚫고 지나가지 않게 막는다.
  function block(m) {
    m.blocks?.forEach(nature.unblock);
    m.blocks = m.k ? (m.look.solids || []).map(([x, z, size]) => {
      const [, , px, pz] = m.seats.find((seat) => seat[0] === x && seat[1] === z) || [x, z, x * m.k, z * m.k];
      return nature.block(toward(m, px, pz), size * BODY);
    }) : [];
  }
  const always = []; // 마을처럼 언제나 비워둘 곳
  let kept = []; // 지금 인생의 건물과 유적
  let news = 0; // 산의 크기가 바뀐 횟수
  // 비워둘 곳에 산비탈이 솟아 있는지
  function touches(m, { up, far }) {
    const [a, b] = [new THREE.Vector3().subVectors(m.up, up).addScaledVector(up, -m.up.dot(up)).normalize(), new THREE.Vector3()];
    b.crossVectors(up, a);
    const reach = far / radius - 0.25 / SPAN;
    const high = (x, z) => surfaceOf(m, spot.copy(up).addScaledVector(a, x * reach).addScaledVector(b, z * reach).normalize()) - landAt(spot);
    if (high(0, 0) > 0.4 * BODY) return true;
    for (let i = 0; i < 12; i += 1) if ([0.5, 1].some((k) => high(Math.cos(i * 0.5236) * k, Math.sin(i * 0.5236) * k) > 0.4 * BODY)) return true;
    return false;
  }
  // 둘레의 산기슭들: { away 산에서 멀어지는 쪽, room 산기슭까지의 거리(사람 키의 몇 배) }. 멀리서 크게 그린 건물이 산에 파묻히지 않게 비켜 세울 때 쓴다.
  function hillsBy(up, within) {
    return all.filter((m) => m.k && up.distanceTo(m.up) * SPAN < m.far + within).map((m) => {
      const away = new THREE.Vector3().subVectors(up, m.up);
      const turn = ((Math.atan2(away.dot(m.south), away.dot(m.side)) / TURN + 1) % 1) * m.spokes;
      const room = away.length() * SPAN - reachAt(m, turn) * 0.94;
      return { away: away.addScaledVector(up, -away.dot(up)).normalize(), room: Math.max(room, 0) };
    }).filter(({ room }) => room < within);
  }
  // 가장 가까운 산. 산기슭에서 within(사람 키의 몇 배)보다 멀면 null
  function closest(up, within) {
    const gap = (m) => up.distanceTo(m.up) * SPAN - m.wide * m.k;
    return all.reduce((best, m) => (m.k && gap(m) < (best ? gap(best) : within) ? m : best), null);
  }
  // 비워둘 곳(list: [{ up, far 반지름(지구 단위) }])에 걸리는 산은 그만큼 작게 세운다.
  function fit(list = kept) {
    kept = list;
    const was = new Map(all.map((m) => [m, m.tops ? m.k : null]));
    const fresh = new Set(); // 크기는 그대로인데 새로 파인 돌산
    const setUp = (m, k) => {
      if (m.k === k && m.tops && !m.stale) return;
      if (!m.reach) measure(m);
      m.k = k;
      if (m.stale) fresh.add(m);
      m.stale = false;
      if (k) raise(m);
    };
    const roomBy = (m, list) => list.reduce((least, { up, far }) => Math.min(least, (up.distanceTo(m.up) * radius - far) / BODY / m.wide), 1);
    const sizeOf = (m) => {
      if (!m.most) return 0;
      let k = Math.min(roomBy(m, always), m.most);
      const close = kept.filter((place) => roomBy(m, [place]) < k);
      // 건물 곁의 산은 정말 닿는지 세워 보고, 닿을 때만 줄인다. 산기슭에 새로 지은 건물 때문에 산이 작아지지 않는다.
      if (close.length && k >= MOUNTAIN_LOOK.least) {
        setUp(m, k);
        k = Math.min(k, roomBy(m, close.filter((place) => touches(m, place))));
      }
      return k < MOUNTAIN_LOOK.least ? 0 : k;
    };
    const sizes = new Map([...peaks, ...crags].map((m) => [m, sizeOf(m)]));
    ranges.forEach((m) => {
      const inside = peaks.some((peak) => sizes.get(peak) && peak.up.distanceTo(m.up) * SPAN < peak.wide * sizes.get(peak) * MOUNTAIN_LOOK.hidden);
      sizes.set(m, inside || !landAt(m.up) ? 0 : sizeOf(m));
    });
    all.forEach((m) => setUp(m, sizes.get(m)));
    const changed = all.filter((m) => was.get(m) !== m.k || fresh.has(m));
    if (!changed.length) return;
    news += 1;
    register();
    groups.filter(({ list: some }) => some.some((m) => changed.includes(m))).forEach((group) => {
      group.old = true;
      adorn(group);
    });
    if (!nature) return;
    changed.forEach((m) => {
      if (m.id || m.crag) block(m);
      nature.settle(m.up, (m.wide + 1) / SPAN);
    });
  }

  /* ---------- 자르기와 깎기 ---------- */

  const riseOf = (m, up) => (surfaceOf(m, up) - landAt(up)) / BODY; // 산 하나가 그 자리에서 솟은 높이. 산 밖이면 음수
  let sliced = []; // 지금 잘라서 보여주는 산들
  let slide = null; // 자르는 높이가 움직이는 중이면 { from, to, time, whole, then }
  // 잘라낸 산의 땅인지. 여기에는 나무가 보이지 않는다.
  function covered(up) {
    return sliced.length > 0 && landAt(up) > 0 && sliced.some((m) => riseOf(m, up) > 0.05);
  }
  function mend() {
    slide = null;
    const list = sliced;
    sliced = [];
    list.forEach((m) => { m.cut = m.open = false; });
    groups.filter(({ split: some }) => some).forEach(mark);
    saw.uCut.value = 1e4;
    saw.uBoreL.value = 0;
    list.forEach((m) => nature.settle(m.up, (m.wide + 1) / SPAN));
  }
  const topOf = (list) => Math.max(...list.map((m) => m.high * m.k * 1.05 + 1), 3);
  // 산들의 위를 잘라낸 것으로 바꾼다. ore: 속에 보일 광물의 색
  function slice(list, ore) {
    freshen();
    if (sliced.length) mend();
    sliced = list;
    list.forEach((m) => { m.cut = true; });
    groups.filter(({ list: some }) => some.some(({ cut }) => cut)).forEach(mark);
    saw.uCut.value = topOf(list);
    saw.uOre.value.set(ore || '#6d6660');
    list.forEach((m) => nature.settle(m.up, (m.wide + 1) / SPAN));
  }

  /* ---------- 산에 심는 나무와 호수 ---------- */

  // 그 자리에 나무나 바위가 있을 수 없는지. 너무 높거나 가파르거나 산에 둔 것과 겹치는 곳이다.
  function barren({ kind, up, pond }) {
    if (covered(up)) return true;
    const here = at(up);
    if (pond) return Boolean(here) && here.m.k < 1; // 작아진 산에는 호수가 없다.
    if (!here) return false;
    const steep = steepAt(up);
    if (kind === 'spring') return steep > 0.25 || here.k > 0.3; // 산 위에 옹달샘이 올라앉지 않게 한다.
    if (here.m.busy?.some((place) => place.distanceTo(up) * SPAN < 1.7)) return true;
    if (kind === 'rock' || kind === 'iron') return steep > 1 || here.k > 0.45;
    return here.k > (here.m.look.grow ?? 0.5) || steep > 1.7;
  }
  // 언제나 같은 순서로 같은 수만큼 준다. 그래야 나무 번호가 이어진다.
  function groves() {
    const list = [];
    all.forEach((m) => {
      (m.look.ponds || []).forEach(([x, z, size, level]) => list.push({ kind: 'spring', up: toward(m, x, z), size: size * BODY, pond: true, lake: Boolean(level), ok: m.k === 1 }));
      (m.look.trees || []).forEach(([kind, count, from, to], t) => {
        for (let i = 0; i < count; i += 1) {
          const seed = m.seed * 1.7 + t * 71 + i * 3.1;
          const turn = scatter(seed) * m.spokes;
          const far = (m.reach ? reachAt({ ...m, k: 1 }, turn) : 0) * mix(from, to, scatter(seed + 0.3));
          const angle = (turn / m.spokes) * TURN;
          list.push({ kind, up: toward(m, Math.cos(angle) * far, Math.sin(angle) * far), size: NATURE_LOOK.tree * (0.72 + 0.45 * scatter(seed + 0.6)), ok: m.k === 1 && far > 0 });
        }
      });
    });
    return list;
  }

  /* ---------- 꼭대기의 깃발 ---------- */

  const flagKit = landmarkKit(THREE);
  cairnOf(flagKit, 1);
  flagKit.tube(0.035, 0.045, 2.1, 0, 0.3, 0, '#8a6a4c', 6);
  flagKit.ball(0.07, 0, 2.42, 0, '#d9a53a', 7);
  [[0, '#d8443a'], [1, '#f4f1e8'], [2, '#d8443a']].forEach(([i, color]) => {
    const [a, b] = [i * 0.36, (i + 1) * 0.36];
    const wave = (x) => 0.09 * Math.sin(x * 5);
    const [top, low] = [(x) => 2.34 - x * 0.12, (x) => 1.66 + x * 0.12];
    const quad = [a, top(a), wave(a), a, low(a), wave(a), b, low(b), wave(b), a, top(a), wave(a), b, low(b), wave(b), b, top(b), wave(b)];
    flagKit.triangles(quad, color);
    flagKit.triangles([0, 2, 1, 3, 5, 4].flatMap((n) => quad.slice(n * 3, n * 3 + 3)), color);
  });
  const flagMesh = new THREE.InstancedMesh(mergeGeometries(flagKit.parts), built, peaks.length);
  Object.assign(flagMesh, { count: 0, visible: false, castShadow: true, frustumCulled: false });
  scene.add(flagMesh);
  // ids: 깃발을 꽂은 산들, rising: 지금 꽂는 중인 마지막 깃발이 솟은 정도(0~1), wind: 깃발이 날리는 쪽
  function flags(ids, wind, rising = 1) {
    const list = ids.map((id) => peaks.find((m) => m.id === id)).filter((m) => m?.k && !m.cut);
    flagMesh.count = list.length;
    flagMesh.visible = list.length > 0;
    list.forEach((m, i) => {
      const { up } = m.top;
      spot.copy(wind).addScaledVector(up, -wind.dot(up)).normalize();
      const size = BODY * (i === list.length - 1 ? rising : 1);
      pose.makeBasis(spot, up, spot.clone().cross(up)).scale(beside.setScalar(Math.max(size, 1e-9))).setPosition(up.clone().multiplyScalar(heightAt(up) - 0.1 * BODY));
      flagMesh.setMatrixAt(i, pose);
    });
    flagMesh.instanceMatrix.needsUpdate = true;
  }

  fit([]);
  return {
    peaks, heightAt, at, steepAt, onTrail, gentle, barren, groves, fit, flags, spots, hillsBy, closest,
    ranges, // 산줄기에 있는 산들
    crags, // 이름난 돌산들
    covered, riseOf,
    // 터널이 지나는 산들을 열어서 안으로 다니게 한다. 열린 산은 heightAt에서 빠진다.
    // lane: { a 들어가는 문의 자리, n 옆쪽, w 앞쪽, length }, half: 통로 반너비, low: 이 높이까지 잘라낸다, whole: 걸리는 시간(초)
    open(list, lane, { half, low, whole, ore }) {
      if (sliced.length !== list.length || !list.every((m) => sliced.includes(m))) slice(list, ore); // 덮이던 산이면 거기서부터 다시 연다.
      list.forEach((m) => { m.open = true; });
      saw.uBoreA.value.copy(lane.a);
      saw.uBoreN.value.copy(lane.n);
      saw.uBoreW.value.copy(lane.w);
      saw.uBoreL.value = lane.length;
      saw.uBoreHalf.value = half;
      slide = { from: Math.min(saw.uCut.value, topOf(list)), to: low, time: 0, whole };
    },
    // 나오면 산이 다시 덮인다. 높이는 바로 돌아온다. then: 다 덮은 다음 할 일
    close(whole, then) {
      sliced.forEach((m) => { m.open = false; });
      slide = { from: saw.uCut.value, to: topOf(sliced), time: 0, whole, then };
    },
    // 깎는 동안 산을 위에서부터 high(사람 키의 몇 배)까지 잘라 보여준다. null이면 원래대로
    peel(m, high, ore) {
      if (high === null) { // 깎기를 그만두거나 다 깎았다.
        if (sliced.length) mend();
        return;
      }
      if (!m.cut) slice([m], ore);
      saw.uCut.value = high;
    },
    // 깎아서 남은 크기를 정한다. hills: { 산줄기의 산 번호: 남은 크기(0이면 없음) }. 다시 세우는 것은 fit이 한다.
    shave(hills) {
      ranges.forEach((m, i) => { m.most = hills[i] ?? 1; });
    },
    // 그 돌산에서 up이 어느 쪽인지. 남쪽에서 몇 바퀴 돌았는지로 준다. 조금 어긋난 것으로는 다시 파지 않게 24쪽으로 나눈다.
    sideOf(name, up) {
      const m = crags.find(({ crag }) => crag === name);
      beside.subVectors(up, m.up);
      return Math.round((Math.atan2(beside.dot(m.side), beside.dot(m.south)) / TURN) * 24) / 24;
    },
    // 돌산을 캔 만큼(share 0~1) turn 쪽(sideOf가 준 것)부터 판다. 달라졌으면 참이고, 다시 세우는 것은 fit이 한다.
    quarry(name, share, turn = 0) {
      const m = crags.find(({ crag }) => crag === name);
      const carved = share >= 1 ? CRAG.steps : Math.min(Math.floor(share * CRAG.steps), CRAG.steps - 1);
      const most = share >= 1 ? 0 : 1;
      if (m.carved === carved && m.turn === turn && m.most === most) return false;
      Object.assign(m, { carved, dug: m.dugBy(carved), turn, most, way: [Math.sin(turn * TURN), Math.cos(turn * TURN)], stale: true });
      return true;
    },
    // 산기슭을 따라 한 바퀴 도는 자리들
    footOf: (m, many) => Array.from({ length: many }, (_, i) => toward(m, Math.cos((i / many) * TURN) * reachAt(m, (i / many) * m.spokes), Math.sin((i / many) * TURN) * reachAt(m, (i / many) * m.spokes))),
    news: () => news,
    // 언제나 비워둘 곳들을 더한다.
    spare(list, far) {
      always.push(...list.map((up) => ({ up, far })));
      fit();
    },
    meet(world) {
      nature = world;
      [...peaks, ...crags].forEach(block);
      all.filter(({ k }) => k).forEach((m) => nature.settle(m.up, (m.wide + 1) / SPAN));
    },
    // 지구 뒤쪽에 있는 산은 그리지 않는다. 높은 산은 지평선 너머에서도 머리가 보인다.
    update(eye, seconds) {
      freshen();
      if (slide) {
        slide.time += seconds;
        const { from, to, time, whole, then } = slide;
        const k = whole ? clamp01(time / whole) : 1;
        // 높은 산도 끝에 가서 천천히 멈추게 비율로 줄인다.
        saw.uCut.value = Math.exp(mix(Math.log(from), Math.log(to), 1 - (1 - k) ** 2));
        if (k === 1) {
          slide = null;
          if (then) {
            mend();
            then();
          }
        }
      }
      const far = eye.length();
      const horizon = Math.acos(Math.min(radius / far, 1));
      groups.forEach(({ mesh, extra, middle, wide, high, empty, cap: flat, split: some, peak }) => {
        const angle = Math.acos(Math.min(Math.max(middle.dot(eye) / far, -1), 1));
        mesh.visible = !empty && angle < horizon + Math.acos(radius / (radius + high)) + wide;
        if (flat) flat.visible = mesh.visible && some;
        if (extra) extra.visible = mesh.visible && angle < 0.35 + wide && !peak.cut;
      });
    },
  };
}
