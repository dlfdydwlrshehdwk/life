// 만리장성: 자위관에서 산하이관까지 실제 길을 따라 다섯 구간으로 이어 짓는다. 단계와 재료는 wonders.js의 WONDERS.greatwall에 있다.
// 명소 건물(homes.list의 greatwall)은 지금 성벽이 끝난 관문이고, 한 구간을 이으면 다음 관문으로 옮겨간다(homes.js의 grown). 지나온 관문과 성벽은 여기서 그린다.
// 성벽은 사람과 탈것을 막는다. 관문과 망루 밑의 문으로 지나가고, 길이 지나는 데는 밑을 튼 다리가 된다. 망루 곁에서는 위로 올라가 걸을 수 있다(life.js의 me.atop).

const WALL = {
  // 지나는 자리 [위도, 경도]
  course: [[39.8, 98.3], [38.9, 100.6], [38, 102.7], [37.6, 104.7], [38.3, 106.5], [37.7, 108.4], [38.6, 110.1], [39.4, 111.6], [39.3, 113.2], [40.3, 114.6], [40.75, 116.1], [40.7, 117.6], [40.25, 119.4]],
  gates: [0, 2, 4, 7, 10, 12], // course에서 관문이 서는 자리의 차례
  names: ['자위관', '우웨이 관문', '인촨 관문', '피엔관', '바다링', '산하이관'],
  piece: 2.2, // 성벽 한 칸의 길이(키)
  tower: 6, // 몇 칸마다 망루가 서는지
  high: 2.05, // 성벽 위를 걷는 높이
  half: 0.62, // 성벽 두께의 절반
  lane: 0.4, // 성벽 위에서 옆으로 움직일 수 있는 폭의 절반
  keep: 1.7, // 성벽이 지나갈 자리에서 이만큼은 비워둔다.
  climb: 3.4, // 망루에서 이만큼 가까우면 올라갈 수 있다.
  big: 5, // 멀리서 볼 때 두께와 높이를 이만큼까지 키운다.
  tones: ['#ffdfae', '#e4e9ea'], // 서쪽의 흙빛과 동쪽의 벽돌빛
};

// 성벽이 지나는 자리들 { joints 칸과 칸 사이의 자리들, stops 관문이 서는 joints의 차례 }. 처음 쓸 때 한 번 셈한다.
let wallCourse = null;
function courseOfWall() {
  if (wallCourse) return wallCourse;
  const curve = new THREE.CatmullRomCurve3(WALL.course.map((at) => direction(...at)), false, 'centripetal');
  const last = WALL.course.length - 1;
  const [joints, stops] = [[], [0]];
  for (let k = 0; k < WALL.gates.length - 1; k += 1) {
    const [from, to] = [WALL.gates[k] / last, WALL.gates[k + 1] / last];
    const dense = Array.from({ length: 401 }, (_, i) => curve.getPoint(mix(from, to, i / 400)).normalize());
    const sums = [0];
    for (let i = 1; i < dense.length; i += 1) sums.push(sums[i - 1] + dense[i].distanceTo(dense[i - 1]));
    const n = Math.max(Math.round((sums[400] * RADIUS) / BODY / WALL.piece / WALL.tower), 1) * WALL.tower;
    for (let i = k ? 1 : 0, at = 0; i <= n; i += 1) {
      const far = (sums[400] * i) / n;
      while (at < 399 && sums[at + 1] < far) at += 1;
      joints.push(dense[at].clone().lerp(dense[at + 1], Math.min((far - sums[at]) / (sums[at + 1] - sums[at]), 1)).normalize());
    }
    stops.push(joints.length - 1);
  }
  wallCourse = { joints, stops };
  return wallCourse;
}
// 그 관문의 자리 { up, way 성벽의 남쪽 }
function gateOfWall(step) {
  const { joints, stops } = courseOfWall();
  const i = stops[Math.min(step, stops.length - 1)];
  const up = joints[i].clone();
  const along = new THREE.Vector3().subVectors(joints[Math.min(i + 1, joints.length - 1)], joints[Math.max(i - 1, 0)]);
  return { up, way: along.cross(up).normalize() };
}

/* ---------- 모형. 성벽이 뻗는 쪽이 X, 남쪽이 +Z ---------- */

const [WALL_STONE, WALL_PALE, WALL_DARK, WALL_BASE] = ['#b9ab93', '#cfc4ae', '#54483a', '#9d917c'];
// 성벽 한 칸. 길이는 1이고 그릴 때 늘린다. open: 밑을 튼 다리인지
function wallPiece(kit, open) {
  const { half, high } = WALL;
  if (open) kit.box(1.04, 0.42, half * 2, 0, high - 0.42, 0, WALL_STONE);
  else {
    kit.box(1.04, high + 0.7, half * 2, 0, -0.7, 0, WALL_STONE);
    kit.box(1.04, 1.25, half * 2 + 0.2, 0, -0.7, 0, WALL_BASE);
    [-1, 1].forEach((s) => [0.95, 1.45].forEach((y) => kit.box(1.04, 0.035, 0.02, 0, y, s * half, WALL_BASE)));
    [-1, 1].forEach((s) => kit.box(0.07, 0.09, 0.14, 0, high - 0.22, s * (half + 0.05), WALL_PALE)); // 빗물이 빠지는 돌
  }
  kit.box(1.04, 0.07, half * 2 + 0.12, 0, high - 0.06, 0, WALL_PALE);
  kit.box(1.04, 0.34, 0.13, 0, high, -half + 0.02, WALL_STONE); // 북쪽은 높고 톱니처럼 파여 있다.
  [-1, 0, 1].forEach((i) => kit.box(0.19, 0.3, 0.15, i / 3, high + 0.34, -half + 0.02, WALL_PALE));
  kit.box(1.04, 0.3, 0.12, 0, high, half - 0.02, WALL_STONE);
}
// 활 모양 문이 앞뒤로 뚫린 돌덩이. wide와 deep: 너비와 깊이의 절반, gate: 문 너비의 절반, top: 문의 높이
function wallGate(kit, wide, deep, gate, top, color) {
  const { high } = WALL;
  const shape = new THREE.Shape();
  shape.moveTo(-wide, -0.7).lineTo(-gate, -0.7).lineTo(-gate, top - gate);
  shape.absarc(0, top - gate, gate, PI, 0, true);
  shape.lineTo(gate, -0.7).lineTo(wide, -0.7).lineTo(wide, high).lineTo(-wide, high).closePath();
  kit.add(new THREE.ExtrudeGeometry(shape, { depth: deep * 2, bevelEnabled: false, curveSegments: 10 }), color, 0, 0, -deep);
  [-1, 1].forEach((s) => around(9, (a, i) => { if (i < 9) kit.within([-cos((i / 8) * PI) * (gate + 0.09), top - gate + sin((i / 8) * PI) * (gate + 0.09), s * deep], 0, 1, () => kit.box(0.2, 0.2, 0.05, 0, -0.1, 0, WALL_PALE)); }));
  kit.box(wide * 2 + 0.1, 0.08, deep * 2 + 0.14, 0, high - 0.07, 0, WALL_PALE);
}
// 둘레의 톱니 담. sides: 두를 쪽(남북만 두르면 성벽 위로 드나든다)
function wallTeeth(kit, wide, deep, y, high = 0.36) {
  [-1, 1].forEach((s) => {
    kit.box(wide * 2, high, 0.14, 0, y, s * (deep - 0.05), WALL_STONE);
    const n = Math.round(wide * 2.4);
    rowOf(n, -wide + 0.2, wide - 0.2, (x) => kit.box(0.34, 0.28, 0.16, x, y + high, s * (deep - 0.05), WALL_PALE));
  });
}
// 성벽 위로 오르는 돌계단. 남쪽 벽에 붙어 동쪽에서 올라온다. from: 다 올라간 자리
function wallStairs(kit, from, deep) {
  const n = 8;
  for (let i = 0; i < n; i += 1) kit.box(0.4, (WALL.high * (n - i)) / n + 0.7, 0.72, from + 0.2 + i * 0.38, -0.7, deep, i % 2 ? WALL_PALE : WALL_STONE);
}
// 망루. 가운데로 성벽 위를 지나가고 북쪽에 파수꾼의 방이 있다. fire: 방 대신 봉화를 올리는지
function wallTower(kit, fire) {
  const { high, half } = WALL;
  wallGate(kit, 2.2, 1.45, 1.02, 1.72, WALL_STONE);
  wallTeeth(kit, 2.2, 1.45, high);
  wallStairs(kit, 2.2, half + 0.36);
  if (fire) {
    kit.box(1.5, 0.5, 0.72, 0, high, -0.92, WALL_BASE);
    kit.tube(0.36, 0.26, 0.24, 0, high + 0.5, -0.92, '#5c5248', 10);
    around(5, (a) => kit.beam([cos(a) * 0.2, high + 0.68, -0.92 + sin(a) * 0.2], [cos(a + 2.6) * 0.16, high + 0.98, -0.92 + sin(a + 2.6) * 0.16], 0.06, '#7a5432'));
    return;
  }
  kit.box(2.3, 1.15, 0.78, 0, high, -0.95, WALL_PALE);
  rowOf(3, -0.72, 0.72, (x) => {
    kit.box(0.4, 0.62, 0.04, x, high + 0.22, -0.55, WALL_DARK);
    kit.box(0.24, 0.42, 0.03, x, high + 0.3, -0.53, LAMP);
  });
  kit.within([0, 0, -0.95], 0, 1, () => kit.tileRoof(2.9, 1.35, 0.5, 1.7, 0.12, high + 1.1, '#5f665f'));
}
// 관문: 큰 문이 뚫린 성채와 두 층짜리 문루. step: 몇 번째 관문인지(서쪽은 흙빛이다)
function wallFort(kit, step) {
  const { high, half } = WALL;
  const tone = new THREE.Color(WALL.tones[0]).lerp(new THREE.Color(WALL.tones[1]), step / 5);
  const whole = landmarkKit(THREE);
  wallGate(whole, 4.4, 2.7, 1.2, 1.78, WALL_STONE);
  wallTeeth(whole, 4.4, 2.7, high, 0.4);
  wallStairs(whole, 4.4, half + 0.36);
  // 벽과 돌만 고장의 빛깔로 물들인다.
  whole.parts.forEach((piece) => {
    const { color } = piece.attributes;
    for (let i = 0; i < color.count; i += 1) color.setXYZ(i, color.getX(i) * tone.r, color.getY(i) * tone.g, color.getZ(i) * tone.b);
    kit.parts.push(piece);
  });
  kit.within([0, high, -1.55], 0, 1, () => {
    const [red, jade, tile] = ['#a8382a', '#2f6d62', step > 2 ? '#c9962f' : '#5b625b'];
    const floorAtop = (w, d, h, y, n) => {
      kit.box(w, h, d, 0, y, 0, '#8f3024');
      [-1, 1].forEach((s) => rowOf(n, -w / 2 + 0.36, w / 2 - 0.36, (x) => {
        kit.box(0.46, h * 0.62, 0.04, x, y + h * 0.16, s * (d / 2 + 0.01), jade);
        kit.box(0.34, h * 0.42, 0.03, x, y + h * 0.26, s * (d / 2 + 0.03), LAMP);
      }));
      rowOf(n + 1, -w / 2 - 0.12, w / 2 + 0.12, (x) => [-1, 1].forEach((s) => kit.tube(0.075, 0.075, h, x, y, s * (d / 2 + 0.2), red, 8)));
      kit.box(w + 0.5, 0.12, d + 0.56, 0, y + h, 0, jade);
    };
    floorAtop(5.2, 1.3, 1.25, 0, 7);
    kit.tileRoof(6.5, 2.7, 0.62, 4.4, 0.22, 1.36, tile);
    floorAtop(4.1, 1, 0.95, 1.86, 5);
    kit.tileRoof(5.4, 2.3, 0.86, 3.3, 0.24, 2.9, tile);
    kit.box(3.3, 0.16, 0.14, 0, 3.7, 0, '#6b7268');
    [-1, 1].forEach((s) => kit.box(0.16, 0.34, 0.2, s * 1.66, 3.7, 0, '#6b7268'));
    // 이름을 적은 현판
    kit.box(1.7, 0.56, 0.08, 0, 1.36, 1.42, '#2b3a55');
    kit.box(1.86, 0.72, 0.05, 0, 1.28, 1.39, GOLD);
    rowOf(step > 4 ? 5 : 3, -0.56, 0.56, (x) => { kit.box(0.2, 0.05, 0.02, x, 1.72, 1.47, GOLD); kit.box(0.05, 0.3, 0.02, x, 1.49, 1.47, GOLD); kit.box(0.24, 0.05, 0.02, x, 1.5, 1.47, GOLD); });
  });
  // 깃발
  [-1, 1].forEach((s) => {
    kit.tube(0.035, 0.045, 2.5, s * 3.85, high, 1.9, '#6b4c34', 6);
    kit.triangles([s * 3.85, high + 2.45, 1.9, s * 3.85, high + 1.55, 1.9, s * 3.85 + 1.1, high + 2, 2, s * 3.85, high + 2.45, 1.9, s * 3.85 + 1.1, high + 2, 2, s * 3.85, high + 1.55, 1.9], step % 2 ? '#e2a53b' : '#d8443a');
  });
}
// 이어 지을 것이 남은 관문 곁의 공사터: 기중기와 쌓아둔 벽돌
function wallWorks(kit) {
  craneOf(kit, 3.2, 3.5, 3.4, 2.2);
  for (let i = 0; i < 12; i += 1) kit.box(0.42, 0.2, 0.26, 1.7 + (i % 3) * 0.44, 0.02 + Math.floor(i / 6) * 0.21, 3.5 + (Math.floor(i / 3) % 2) * 0.3, i % 2 ? '#b08a68' : '#a57c5a', (i % 5) * 0.02);
  [0, 1, 2, 3].forEach((i) => kit.box(1.5, 0.1, 0.16, -3.1, 0.02 + (i > 2 ? 0.1 : 0), 3.3 + (i % 3) * 0.2, '#c08a52', 0.06 * i));
}
// 아직 잇지 않은 데를 알려주는 말뚝
function wallStake(kit) {
  kit.box(0.1, 1.15, 0.1, 0, -0.35, 0, '#a9763f');
  kit.box(0.13, 0.14, 0.13, 0, 0.72, 0, '#d8443a');
  kit.box(0.46, 0.26, 0.03, 0.26, 0.5, 0, '#f3ead2');
}

/* ---------- 게임에서 쓰는 성벽 ---------- */

// roads: 지나가는 길, homes: 명소 건물과 앞을 막은 건물, 돌려주는 것은 아래에 적는다.
function buildWall({ scene, mergeGeometries, homes, heightAt, nature, roads }) {
  const { joints, stops } = courseOfWall();
  const many = joints.length - 1;
  const SPAN = RADIUS / BODY;
  joints.forEach((up) => nature.clear(up, (WALL.keep + 0.4) * BODY)); // 지나갈 길에는 처음부터 나무가 없다.
  const ground = joints.map((up) => heightAt(up) || RADIUS);
  const longOf = joints.slice(1).map((up, i) => up.distanceTo(joints[i]) * SPAN);
  const towers = Array.from({ length: many + 1 }, (_, i) => i).filter((i) => i % WALL.tower === 0 && !stops.includes(i));
  // 관문은 양쪽으로 두 칸, 망루는 한 칸씩 자리를 차지한다.
  const covered = new Map();
  stops.forEach((i) => [-2, -1, 0, 1].forEach((d) => covered.set(i + d, 'gate')));

  // 모형은 처음 그릴 때 만든다.
  const meshes = {};
  const MAKERS = { solid: (kit) => wallPiece(kit, false), bridge: (kit) => wallPiece(kit, true), tower: (kit) => wallTower(kit, false), fire: (kit) => wallTower(kit, true), stake: wallStake, ...Object.fromEntries(stops.map((_, k) => [`fort ${k}`, (kit) => wallFort(kit, k)])) };
  function meshOf(name) {
    if (!meshes[name]) {
      const kit = landmarkKit(THREE);
      MAKERS[name](kit);
      const mesh = new THREE.InstancedMesh(mergeGeometries(kit.parts), homes.paint, name.startsWith('fort') ? 1 : many + 1);
      Object.assign(mesh, { count: 0, castShadow: true, receiveShadow: true, frustumCulled: false });
      mesh.setColorAt(0, new THREE.Color('#ffffff'));
      scene.add(mesh);
      meshes[name] = mesh;
    }
    return meshes[name];
  }

  const itemNow = () => homes.list.find(({ kind, mine, relic, built }) => kind === 'greatwall' && (mine || relic) && built === 1);
  // 지금 상태를 보고 칸마다 무엇이 서는지 정한다. kinds: 칸마다 'solid' 성벽, 'bridge' 다리, '' 비었음, posts: 망루가 서는 joints의 차례
  let [counted, item, done, kinds, posts, blocks] = ['', null, -1, [], [], []];
  function plan() {
    const key = `${homes.news()} ${roads.news()}`;
    if (counted === key) return false;
    counted = key;
    item = itemNow();
    done = item ? item.tier || 0 : -1; // 몇 구간을 이었는지. 짓지 않았으면 -1
    const others = homes.list.filter((each) => (each.mine || each.relic) && each.kind !== 'greatwall');
    const middle = new THREE.Vector3();
    const crossed = (up, spare) => Boolean(roads.near(up, ({ wide }) => wide + spare * BODY));
    const [first, last] = done > 0 ? [stops[0], stops[done]] : [0, 0];
    posts = towers.filter((i) => i > first && i < last && !crossed(joints[i], 1.2));
    kinds = Array.from({ length: many }, (_, i) => {
      if (i < first || i >= last || covered.has(i) || posts.includes(i) || posts.includes(i + 1)) return '';
      middle.copy(joints[i]).add(joints[i + 1]).normalize();
      if (others.some(({ kind, up }) => up.distanceTo(middle) * SPAN < HOME_SIZE[kind].size + 1.1)) return ''; // 먼저 지은 건물이 막고 있으면 그 칸은 비운다.
      return crossed(middle, 0.7) ? 'bridge' : 'solid';
    });
    // 걸을 때 막는 것들
    blocks.forEach(nature.unblock);
    blocks = [];
    const block = (up, size) => blocks.push(Object.assign(nature.block(up, size * BODY), { wall: true }));
    kinds.forEach((kind, i) => { if (kind === 'solid') [1 / 6, 0.5, 5 / 6].forEach((k) => block(joints[i].clone().lerp(joints[i + 1], k).normalize(), WALL.half + 0.06)); });
    const sides = (i, list) => list.forEach(([x, z, size]) => block(spotBy(new THREE.Vector3(), frameAt(i), [x, z]), size));
    posts.forEach((i) => sides(i, [-1, 1].flatMap((s) => [[s * 1.75, -0.8, 0.62], [s * 1.75, 0, 0.62], [s * 1.75, 0.8, 0.62]])));
    if (item) stops.slice(0, done + 1).forEach((i) => { sides(i, [-1, 1].flatMap((s) => [-1.9, -0.65, 0.65, 1.9].flatMap((z) => [[s * 2.15, z, 0.85], [s * 3.6, z, 0.85]]))); });
    return true;
  }
  // i번째 joint에 서는 것의 { up, way 남쪽 }
  function frameAt(i) {
    const along = new THREE.Vector3().subVectors(joints[Math.min(i + 1, many)], joints[Math.max(i - 1, 0)]);
    return { up: joints[i], way: along.cross(joints[i]).normalize() };
  }

  /* 그리기 */
  const [matrix, x, y, z, from, to, tint] = [new THREE.Matrix4(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Color()];
  const tones = WALL.tones.map((color) => new THREE.Color(color));
  const moss = new THREE.Color('#b9c79c');
  const counts = {};
  const put = (name, i) => {
    const mesh = meshOf(name);
    const n = counts[name] || 0;
    counts[name] = n + 1;
    mesh.setMatrixAt(n, matrix);
    tint.copy(tones[0]).lerp(tones[1], i / many);
    if (name.startsWith('fort')) tint.set('#ffffff');
    if (item?.relic) tint.multiply(moss);
    mesh.setColorAt(n, tint);
  };
  // 한 칸을 놓는다. rise: 솟아오른 정도(0~1), big: 멀리서 두껍고 높게 그리는 정도
  function layPiece(name, i, rise, big) {
    from.copy(joints[i]).multiplyScalar(ground[i]);
    to.copy(joints[i + 1]).multiplyScalar(ground[i + 1]);
    y.copy(joints[i]).add(joints[i + 1]).normalize();
    x.subVectors(to, from);
    z.crossVectors(x, y).normalize().multiplyScalar(BODY * big);
    matrix.makeBasis(x, y.multiplyScalar(BODY * big * rise), z).setPosition(from.add(to).multiplyScalar(0.5));
    put(name, i);
  }
  function stand(name, i, rise, big) {
    const { up, way } = frameAt(i);
    x.crossVectors(up, way).normalize().multiplyScalar(BODY * big);
    matrix.makeBasis(x, y.copy(up).multiplyScalar(BODY * big * rise), z.copy(way).multiplyScalar(BODY * big)).setPosition(from.copy(up).multiplyScalar(ground[i]));
    put(name, i);
  }
  let drawn = '';
  function draw(grow) {
    const big = Math.min(grow, WALL.big);
    const rise = item?.rise || 0; // 잇는 중이면 지금 구간이 지어진 정도
    const key = `${counted} ${big.toFixed(2)} ${rise.toFixed(3)} ${item?.relic ? 1 : 0}`;
    if (key === drawn) return;
    drawn = key;
    Object.keys(counts).forEach((name) => { counts[name] = 0; });
    const near = big < 1.6;
    kinds.forEach((kind, i) => { if (kind) layPiece(kind, i, 1, big); });
    posts.forEach((i, k) => {
      if (!near && k % 2) return; // 멀리서는 망루가 커져서 겹치니 하나씩 건너뛴다.
      stand(k % 3 === 1 ? 'fire' : 'tower', i, 1, near ? 1 : Math.min(big, 3));
    });
    if (!near) posts.forEach((i) => [i - 1, i].forEach((each) => layPiece('solid', each, 1, big)));
    if (done > 0) stops.slice(0, done).forEach((i, k) => {
      stand(`fort ${k}`, i, 1, near ? 1 : Math.min(big, 2.6));
      if (!near) [-2, -1, 0, 1].forEach((d) => { if (kinds[i + d] !== undefined && i + d >= stops[0]) layPiece('solid', i + d, 1, big); });
    });
    // 지금 잇는 구간은 앞에서부터 한 칸씩 솟는다.
    const next = done >= 0 && done < stops.length - 1 ? [stops[done], stops[done + 1]] : [0, 0];
    const front = mix(next[0], next[1] + 3, rise);
    for (let i = next[0]; rise && i < next[1]; i += 1) {
      const up = Math.min(Math.max((front - i) / 3, 0), 1);
      if (up > 0 && !(covered.has(i) && i < next[0] + 2)) layPiece('solid', i, up, big);
      if (up > 0 && towers.includes(i) && near) stand('tower', i, up, 1);
    }
    // 아직 잇지 않은 데에는 말뚝만 박아둔다.
    if (near) for (let i = item ? stops[done] + 3 : 3; i < many; i += 3) if (i > front && !covered.has(i)) stand('stake', i, 1, 1);
    Object.entries(counts).forEach(([name, n]) => {
      const mesh = meshOf(name);
      Object.assign(mesh, { count: n, visible: n > 0 });
      if (!n) return;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    });
  }

  /* 성벽 위의 자리 셈. s: 처음 관문에서 몇 칸째인지(소수), t: 남쪽으로 벗어난 거리(키) */
  const [line, off] = [new THREE.Vector3(), new THREE.Vector3()];
  const found = { s: 0, t: 0, far: Infinity };
  function local(up) {
    Object.assign(found, { s: 0, t: 0, far: Infinity });
    for (let i = 0; i < many; i += 1) {
      line.subVectors(joints[i + 1], joints[i]);
      off.subVectors(up, joints[i]);
      const k = Math.min(Math.max(off.dot(line) / line.lengthSq(), 0), 1);
      off.addScaledVector(line, -k);
      const far = off.length() * SPAN;
      if (far >= found.far) continue;
      found.far = far;
      found.s = i + k;
      found.t = off.dot(z.crossVectors(line, joints[i])) > 0 ? far : -far;
    }
    return found;
  }
  function spot(out, s, t = 0) {
    const i = Math.min(Math.max(Math.floor(s), 0), many - 1);
    line.subVectors(joints[i + 1], joints[i]);
    z.crossVectors(line, joints[i]).normalize();
    return out.copy(joints[i]).addScaledVector(line, s - i).addScaledVector(z, t / SPAN).normalize();
  }
  const isWall = (i) => Boolean(kinds[i]) || posts.includes(i) || posts.includes(i + 1) || (covered.has(i) && done > 0 && i >= stops[0] && i < stops[done] + 2 && i < many);
  // 그 자리의 성벽 위 높이(지구 중심에서). 성벽이 없는 데면 0. film: 되감는 중이면 문으로 지나가는 자리도 0이다.
  function topAt(up, film) {
    if (done < 1) return 0;
    const { s, far } = local(up);
    const i = Math.min(Math.floor(s), many - 1);
    if (film && [...posts, ...stops].some((at) => Math.abs(at - s) * WALL.piece < 1.2)) return 0;
    return far < WALL.half + 0.1 && isWall(i) ? mix(ground[i], ground[i + 1], s - i) + WALL.high * BODY : 0;
  }
  return {
    courseBy: local,
    spot,
    topAt,
    long: longOf,
    // 성벽이 지나갈 자리에 걸리는지. far: 건물이나 길이 차지하는 반지름(키)
    keeps: (up, far) => up.distanceTo(joints[Math.round(many / 2)]) * SPAN < 260 && local(up).far < far + WALL.keep,
    // 성벽 위에서 s를 이어진 데까지만 옮긴다.
    along(s, next) {
      const step = next > s ? 1 : -1;
      let i = Math.min(Math.floor(s), many - 1);
      while (i !== Math.min(Math.max(Math.floor(next), 0), many - 1)) {
        if (!isWall(i + step)) return step > 0 ? i + 0.95 : i + 0.05;
        i += step;
      }
      return Math.min(Math.max(next, 0.05), many - 0.05);
    },
    // 올라갈 수 있는 망루나 관문. 없으면 null
    stairBy(up) {
      const { s, far } = local(up);
      if (far > WALL.climb || done < 1) return null;
      const at = [...posts, ...stops.slice(0, done + 1)].find((i) => Math.abs(i - s) * WALL.piece < WALL.climb);
      return at === undefined ? null : Math.min(Math.max(s, 0.3), many - 0.3);
    },
    // 다음 구간의 한가운데와 길이(다 이은 다음 한눈에 보여줄 때 쓴다)
    span(step) {
      const [a, b] = [stops[step - 1], stops[step]];
      return { up: joints[Math.round((a + b) / 2)], wide: longOf.slice(a, b).reduce((sum, long) => sum + long, 0) / 2 };
    },
    plan,
    update(away) {
      plan();
      draw(Math.max(1, (away / HOME_LOOK.grow) ** HOME_LOOK.power));
    },
  };
}
