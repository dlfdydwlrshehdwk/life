// 표정과 화장: 처음 얼굴 위에 납작하게 그린 그림. 두께가 없고 얼굴의 면을 그대로 따라간다. 고른 것만 붙는다. 붙이는 것은 guise.js의 FIGURE.head가 한다.

const FACE_INK = '#2b211c'; // 눈과 눈썹의 색

/* ---------- 그리는 법 ----------
   그림은 앞에서 본 [x, y]의 삼각형 목록이다. 머리의 가운데는 [0, 0.15], 눈은 [±0.06, 0.15] */

// 삼각형들을 이미 만든 조각(under)의 겉면에 붙인다. level: 겉면이 울퉁불퉁해도 가장 뜬 곳에 맞춰 반듯하게 붙인다.
function flatOn(kit, tris, color, under = kit.parts, level = false) {
  // 머리 가운데에서 보면 앞쪽의 자리는 [x / z, y / z]의 평면이 된다. 그 위에서 겹치는 면을 찾아 가장 바깥까지의 거리를 잰다.
  const spots = tris.flat().map(([x, y]) => {
    const way = new THREE.Vector3(x, y - HY, Math.sqrt(Math.max(HR ** 2 - x ** 2 - (y - HY) ** 2, 1e-4))).normalize();
    return { way, u: way.x / way.z, v: way.y / way.z, far: 0 };
  });
  const [left, right] = [Math.min(...spots.map(({ u }) => u)), Math.max(...spots.map(({ u }) => u))];
  const [low, high] = [Math.min(...spots.map(({ v }) => v)), Math.max(...spots.map(({ v }) => v))];
  under.forEach((part) => {
    const { array } = part.attributes.position;
    for (let i = 0; i < array.length; i += 9) {
      const [az, bz, cz] = [array[i + 2], array[i + 5], array[i + 8]];
      if (az < 0.02 || bz < 0.02 || cz < 0.02) continue;
      const [au, bu, cu] = [array[i] / az, array[i + 3] / bz, array[i + 6] / cz];
      if ((au < left && bu < left && cu < left) || (au > right && bu > right && cu > right)) continue;
      const [av, bv, cv] = [(array[i + 1] - HY) / az, (array[i + 4] - HY) / bz, (array[i + 7] - HY) / cz];
      if ((av < low && bv < low && cv < low) || (av > high && bv > high && cv > high)) continue;
      const whole = (bv - cv) * (au - cu) + (cu - bu) * (av - cv);
      if (Math.abs(whole) < 1e-9) continue;
      spots.forEach((spot) => {
        const a = ((bv - cv) * (spot.u - cu) + (cu - bu) * (spot.v - cv)) / whole;
        const b = ((cv - av) * (spot.u - cu) + (au - cu) * (spot.v - cv)) / whole;
        if (a < 0 || b < 0 || a + b > 1) return;
        spot.far = Math.max(spot.far, 1 / (a / az + b / bz + (1 - a - b) / cz) / spot.way.z);
      });
    }
  });
  const front = spots.reduce((sum, { way }) => sum.add(way), new THREE.Vector3()).setLength(Math.max(...spots.map(({ far }) => far)) - HR); // 그림의 가운데에서 가장 뜬 곳까지
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(spots.flatMap(({ way, far }) => { const p = way.clone().multiplyScalar((level ? HR : far || HR) + 0.0012); if (level) p.add(front); return [p.x, p.y + HY, p.z]; }), 3));
  shape.setAttribute('normal', new THREE.Float32BufferAttribute(spots.flatMap(({ way }) => way.toArray()), 3));
  kit.add(shape, color);
}
// 붓으로 그은 줄
function flatStroke(points, thick) {
  const steps = 14;
  const line = new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(steps);
  const edge = line.map((p, i) => {
    const way = line[Math.min(i + 1, steps)].clone().sub(line[Math.max(i - 1, 0)]).normalize();
    return [0.5, 0, -0.5].map((k) => [p.x - way.y * k * thick, p.y + way.x * k * thick]);
  });
  return edge.slice(1).flatMap((next, i) => [0, 1].flatMap((j) => [[edge[i][j], edge[i][j + 1], next[j + 1]], [edge[i][j], next[j + 1], next[j]]]));
}
// 가운데(x, y)와 둘레의 점들로 메운 모양. 얼굴의 굽은 면을 따라가게 반지름을 둘로 나눈다. 둘레는 시계 방향으로 적는다.
function flatFill(x, y, ring) {
  const half = ring.map(([p, q]) => [(p + x) / 2, (q + y) / 2]);
  return ring.flatMap((_, i) => {
    const n = (i + 1) % ring.length;
    return [[[x, y], half[n], half[i]], [half[i], ring[n], ring[i]], [half[i], half[n], ring[n]]];
  });
}
const faceRing = (n, make) => Array.from({ length: n }, (_, i) => make((i / n) * Math.PI * 2));
const flatDot = (x, y, r) => flatFill(x, y, faceRing(10, (a) => [x + Math.sin(a) * r, y + Math.cos(a) * r]));
const tearDrop = (x, y, r) => flatFill(x, y, [[x, y + r * 2.3], ...Array.from({ length: 15 }, (_, i) => { const a = 0.22 - (i / 14) * (Math.PI + 0.44); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; })]);
const heartShape = (x, y, r) => flatFill(x, y, faceRing(20, (a) => [x + r * Math.sin(a) ** 3, y + (r / 16) * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]));
const starShape = (x, y, r) => flatFill(x, y, faceRing(8, (a) => { const far = Math.round(a / (Math.PI / 4)) % 2 ? r * 0.36 : r; return [x + Math.sin(a) * far, y + Math.cos(a) * far]; }));
const mirrorTris = (tris) => tris.map((tri) => [...tri].reverse().map(([x, y]) => [-x, y]));
const flatPair = (kit, tris, color, ...more) => [tris, mirrorTris(tris)].forEach((side) => flatOn(kit, side, color, ...more)); // 오른쪽을 적으면 왼쪽도 그린다.
const blendOf = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getStyle();

/* ---------- 표정 ----------
   shut: 점 눈을 빼는 쪽(-1 왼쪽, 1 오른쪽), draw(kit): 머리카락 위에 그린다. 앞머리에 묻히면 묻힌 채로 둔다. */

const LIDS = [-1, 1]; // 두 눈 다
const smileEye = () => flatStroke([[0.038, 0.141], [0.06, 0.16], [0.082, 0.141]], 0.0095);
const tightEye = () => [...flatStroke([[0.08, 0.163], [0.0605, 0.1555], [0.042, 0.15]], 0.009), ...flatStroke([[0.042, 0.15], [0.0605, 0.1445], [0.08, 0.137]], 0.009)];
const TEAR = '#5fb2ea';
const MOODS = {
  '': { name: '처음 얼굴' },
  smile: { name: '웃음', shut: LIDS, draw: (kit) => flatPair(kit, smileEye(), FACE_INK) },
  wink: { name: '윙크', shut: [1], draw: (kit) => flatOn(kit, smileEye(), FACE_INK) },
  love: { name: '반했어요', shut: LIDS, draw: (kit) => flatPair(kit, heartShape(0.06, 0.15, 0.0215), '#e0405a', kit.parts, true) },
  spark: { name: '초롱초롱', shut: LIDS, draw: (kit) => flatPair(kit, starShape(0.06, 0.15, 0.0275), '#f0a91e', kit.parts, true) },
  calm: { name: '무심', shut: LIDS, draw: (kit) => flatPair(kit, [...flatStroke([[0.035, 0.1575], [0.06, 0.158], [0.085, 0.1575]], 0.007), ...flatFill(0.06, 0.15, Array.from({ length: 11 }, (_, i) => { const a = -0.42 + (i / 10) * (Math.PI + 0.84); return [0.06 + Math.cos(a) * 0.019, Math.min(0.15 - Math.sin(a) * 0.019, 0.1575)]; }))], FACE_INK, kit.parts, true) },
  doze: { name: '졸림', shut: LIDS, draw: (kit) => flatPair(kit, flatStroke([[0.037, 0.151], [0.06, 0.143], [0.083, 0.151]], 0.0085), FACE_INK) },
  tight: { name: '질끈', shut: LIDS, draw: (kit) => flatPair(kit, tightEye(), FACE_INK) },
  dizzy: { name: '어질어질', shut: LIDS, draw: (kit) => flatPair(kit, [...flatStroke([[0.044, 0.166], [0.06, 0.15], [0.076, 0.134]], 0.0085), ...flatStroke([[0.044, 0.134], [0.06, 0.15], [0.076, 0.166]], 0.0085)], FACE_INK) },
  angry: { name: '분노', draw: (kit) => flatPair(kit, flatStroke([[0.034, 0.177], [0.058, 0.186], [0.084, 0.196]], 0.0105), FACE_INK, kit.parts, true) },
  vein: { name: '빠직', draw: (kit) => flatOn(kit, [[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([p, q]) => flatStroke([[0.103 + p * 0.0185, 0.184 + q * 0.0056], [0.103 + p * 0.0082, 0.184 + q * 0.0073], [0.103 + p * 0.0056, 0.184 + q * 0.0185]], 0.0056)), '#d2302f', kit.parts, true) },
  sweat: { name: '식은땀', draw: (kit) => flatOn(kit, tearDrop(0.106, 0.172, 0.0105), TEAR, kit.parts, true) },
  tear: { name: '한쪽 눈물', draw: (kit) => flatOn(kit, tearDrop(0.068, 0.102, 0.0105), TEAR, kit.parts, true) },
  sob: { name: '울음', shut: LIDS, draw: (kit) => { flatPair(kit, tightEye(), FACE_INK); flatPair(kit, tearDrop(0.074, 0.1, 0.0105), TEAR, kit.parts, true); } },
};

/* ---------- 화장 ----------
   set: 같은 자리의 것은 하나만 고를 수 있다. draw(kit, face, skin): face는 맨얼굴의 조각이라 머리카락에는 묻지 않는다. */

const PAINT_KINDS = { eye: '눈', lip: '입술', dot: '점', ring: '피어싱' };
const lash = (x, y, u, v, thick) => flatStroke([[x, y], [(x + u) / 2, (y + v) / 2], [u, v]], thick);
function lipShape(y, w) {
  const top = [[-w, 0], [-w * 0.35, 0.0045], [0, 0.0035], [w * 0.35, 0.0045], [w, 0]];
  const bottom = [[w * 0.45, -0.006], [0, -0.0075], [-w * 0.45, -0.006]];
  return flatFill(0, y - 0.001, [...top, ...bottom].map(([x, up]) => [x, y + up]));
}
const lipsOf = (name, color, deep) => ({ name, set: 'lip', draw: (kit, face, skin) => flatOn(kit, lipShape(0.074, 0.0165), blendOf(skin, color, deep), face) });
// 눈두덩: 눈 위를 감싸고 바깥쪽이 두꺼운 초승달
function lidShape(wide) {
  const row = Array.from({ length: 13 }, (_, i) => { const a = 2.75 - (i / 12) * 2.65; return [a, Math.sin((i / 12) ** 1.25 * Math.PI) ** 0.75 * wide]; });
  const [low, high] = [() => 0.017, (grow) => 0.0205 + grow].map((far) => row.map(([a, grow]) => [0.06 + Math.cos(a) * far(grow), 0.15 + Math.sin(a) * far(grow)]));
  return row.slice(1).flatMap((_, i) => [[low[i], low[i + 1], high[i + 1]], [low[i], high[i + 1], high[i]]]);
}
const SILVER = '#e8ecf2';
// 앞에서 본 [x, y]의 얼굴 겉면. 머리카락의 browAt은 턱 쪽에서 곧게 내려오는 자리라 얼굴에 붙이는 것에는 쓰지 않는다. 얼굴은 각진 면이라 반지름보다 조금 안쪽에 둬야 뜨지 않는다.
const studOn = (kit, r, x, y) => {
  const p = new THREE.Vector3(x, y - HY, Math.sqrt(HR ** 2 - x ** 2 - (y - HY) ** 2)).setLength(HR - 0.0035);
  kit.ball(r, p.x, p.y + HY, p.z, SILVER, 6);
};
const loopAt = (kit, r, x, y, z, turn = 0) => kit.add(new THREE.TorusGeometry(r, 0.0028, 5, 14).rotateY(turn), SILVER, x, y, z);
const MAKEUPS = {
  liner: { name: '아이라인', set: 'eye', draw: (kit, face) => flatPair(kit, lash(0.0775, 0.1595, 0.0965, 0.1655, 0.0072), FACE_INK, face) },
  lash: { name: '속눈썹', set: 'eye', draw: (kit, face) => flatPair(kit, [...lash(0.0705, 0.1665, 0.0765, 0.1765, 0.0048), ...lash(0.0765, 0.1615, 0.0875, 0.17, 0.0048), ...lash(0.0795, 0.1545, 0.0935, 0.1595, 0.0048)], FACE_INK, face) },
  rosy: { name: '붉은 눈가', set: 'eye', draw: (kit, face, skin) => flatPair(kit, flatStroke([[0.0845, 0.158], [0.0835, 0.139], [0.071, 0.1275], [0.054, 0.1265]], 0.009), blendOf(skin, '#d4483f', 0.42), face) },
  shadow: { name: '아이섀도', set: 'eye', draw: (kit, face, skin) => flatPair(kit, lidShape(0.0155), blendOf(skin, '#a8456e', 0.5), face) },
  smoky: { name: '스모키', set: 'eye', draw: (kit, face, skin) => { flatPair(kit, lidShape(0.0165), blendOf(skin, '#3a2c33', 0.68), face); flatPair(kit, lash(0.0775, 0.1595, 0.0985, 0.1665, 0.0072), FACE_INK, face); } },
  gyaru: { name: '갸루', set: 'eye', draw: (kit, face) => {
    flatPair(kit, [...lash(0.0765, 0.1625, 0.0985, 0.173, 0.0075), ...lash(0.08, 0.1525, 0.0985, 0.155, 0.0048), ...lash(0.0785, 0.1425, 0.095, 0.1375, 0.0048)], FACE_INK, face);
    flatPair(kit, flatStroke([[0.047, 0.1275], [0.06, 0.1225], [0.074, 0.1285]], 0.0065), '#fbf6ee', face);
  } },
  lips: lipsOf('레드 립', '#c22f3a', 0.72),
  coral: lipsOf('코랄 립', '#ee6a4c', 0.7),
  rose: lipsOf('로즈 립', '#c9607a', 0.7),
  plum: lipsOf('플럼 립', '#6d2440', 0.78),
  mole: { name: '눈물점', set: 'dot', draw: (kit, face) => flatOn(kit, flatDot(0.081, 0.121, 0.0042), FACE_INK, face) },
  freckle: { name: '주근깨', set: 'dot', draw: (kit, face, skin) => flatPair(kit, [[0.036, 0.113], [0.052, 0.119], [0.066, 0.111], [0.05, 0.105], [0.08, 0.117]].flatMap(([x, y]) => flatDot(x, y, 0.0033)), blendOf(skin, '#7a3b1e', 0.55), face) },
  glitter: { name: '글리터', set: 'dot', draw: (kit, face) => flatPair(kit, [[0.045, 0.123, 0.0062], [0.064, 0.117, 0.0085], [0.083, 0.125, 0.0062]].flatMap(([x, y, r]) => starShape(x, y, r)), '#fff4d8', face) },
  pierce: { name: '귀 피어싱', set: 'ear', kind: 'ring', draw: (kit) => LIDS.forEach((side) => { kit.ball(0.0085, side * 0.18, 0.1165, 0.016, SILVER, 6); kit.ball(0.0065, side * 0.1905, 0.153, 0.014, SILVER, 6); }) },
  hoop: { name: '링 귀걸이', set: 'ear', kind: 'ring', draw: (kit) => LIDS.forEach((side) => loopAt(kit, 0.021, side * 0.176, 0.092, 0.006, 0.5 * side)) },
  brow: { name: '눈썹 피어싱', set: 'brow', kind: 'ring', draw: (kit) => [[0.091, 0.181], [0.099, 0.1695]].forEach(([x, y]) => studOn(kit, 0.0058, x, y)) },
  nose: { name: '코 피어싱', set: 'nose', kind: 'ring', draw: (kit) => kit.ball(0.0055, 0.0175, 0.1165, 0.1705, SILVER, 6) },
  snake: { name: '입술 피어싱', set: 'mouth', kind: 'ring', draw: (kit) => LIDS.forEach((side) => studOn(kit, 0.005, side * 0.0165, 0.066)) },
};
// 화장은 여러 개를 띄어 적는다. 하나를 붙이거나 떼고, 같은 자리의 것은 바꾼다. id가 비면 다 지운다.
function putPaint(worn, id) {
  const on = worn.split(' ').filter(Boolean);
  const rest = on.filter((other) => other !== id && MAKEUPS[other]?.set !== MAKEUPS[id]?.set);
  return (!id ? [] : on.includes(id) ? rest : [...rest, id]).join(' ');
}
