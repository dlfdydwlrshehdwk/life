// 터널: 산을 곧게 뚫고 지나가는 길. 문의 모형, 통로의 자리 셈, 속 모습, 뚫을 자리 미리 보기, 산기슭에 두르는 점
// 문 두 개는 homes.list에 건물(kind: 'tunnel')로 들어 있고 서로의 번호를 to에 적는다. 저장도 건물과 같이 된다.
// 바다 밑 터널(문에 sea가 있다)은 산 대신 땅과 바다를 길게 열어(canals.js의 ditches) 비스듬히 내려가는 길과 물속을 보여준다.
// 들어가면 지나는 산들의 윗부분을 잘라서(mountains.open) 속이 보이게 하고, 그동안 그 산들은 땅 높이로 다닌다.
// 뚫고 드나드는 조작은 life.js의 '터널'에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 길이는 사람 키의 몇 배
const TUNNEL = {
  half: 1.15, // 통로 가운데에서 벽까지
  low: 1.3, // 들어가면 산을 이 높이에서 잘라 보여준다.
  slice: 0.7, // 산이 잘리거나 다시 덮이는 데 걸리는 시간(초)
  least: 5, // 이보다 짧으면 뚫을 것이 없다.
  most: 130, // 이보다 길면 뚫지 못한다.
  out: 2, // 나가는 문 앞에 있어야 하는 빈 땅
  gap: 5, // 다른 터널과 떨어져야 하는 거리
  turns: [0, 0.26, 0.52, 0.79, -0.79, -0.52, -0.26], // '돌리기'를 누를 때마다 산 한가운데에서 비켜 가는 각도
  months: [2, 16], // 뚫는 데 드는 달: 처음에 드는 달, 한 달에 뚫는 길이
  stone: 0.5, // 한 칸을 뚫을 때 나오는 돌
  lamp: 6, // 등 사이의 거리
  walk: 0.75, // 곧장 넘어가는 것과 견줄 때 터널 속 거리를 이만큼만 센다.
  climb: 2.4, // 산비탈을 걷는 거리는 이만큼 더 멀게 센다.
  // 바다 밑 터널(grand.js)
  wide: 2.6, // 위에서 들여다보게 땅과 바다를 여는 반너비
  deep: 1.6, // 바다 위에서 바닥까지
  fish: 16, // 물속에 보이는 물고기의 수
};

/* ---------- 문의 모형. 사람 키가 1, 바닥이 원점, 밖이 +Z ---------- */

// 나라와 고장마다 다른 문의 모습
const GATES = { 대한민국: 'hong', 중국: 'guan', 캄보디아: 'plain', 일본: 'brick', 영국: 'castle', 프랑스: 'castle', 이탈리아: 'castle', 이집트: 'sand', 우즈베키스탄: 'tile', 아랍에미리트: 'sand', 인도: 'tile', 러시아: 'wood', 미국: 'wood', 페루: 'inca', 호주: 'plain' };
function gateOf({ home, up }) {
  const { lat, lon } = spotOf(up);
  if (lat > 26 && lat < 38 && lon > 69 && lon < 103) return 'flags'; // 히말라야 둘레
  if (GATES[home]) return GATES[home];
  if (lon > -82 && lon < -62 && lat < 12) return 'inca';
  return Math.abs(lat) > 52 ? 'wood' : 'plain';
}
const GATE_LOOKS = {
  plain: { wall: '#a8a296', ring: '#c4beb1', deep: '#7d776c' },
  hong: { wall: '#b3ada1', ring: '#d2ccbf', deep: '#7d776c' },
  guan: { wall: '#8f8a80', ring: '#c9c2b2', deep: '#6f6a61' },
  brick: { wall: '#a24a35', ring: '#e2d8c4', deep: '#6f3527' },
  castle: { wall: '#b9ab8c', ring: '#d8ccb0', deep: '#8a7f68' },
  sand: { wall: '#d0a565', ring: '#e8c78c', deep: '#a47c45' },
  tile: { wall: '#d6b27a', ring: '#2f9aa6', deep: '#a47c45' },
  flags: { wall: '#867d72', ring: '#a89f92', deep: '#5f584f' },
  wood: { wall: '#7b5638', ring: '#a9763f', deep: '#54402d' },
  inca: { wall: '#9a948a', ring: '#b8b1a4', deep: '#6d675e' },
};
// 반원 아치 구멍이 뚫린 앞벽
function archFace(kit, wide, high, deep, color, { half, rise }) {
  const shape = new THREE.Shape();
  shape.moveTo(-wide, 0).lineTo(wide, 0).lineTo(wide, high).lineTo(-wide, high).closePath();
  const hole = new THREE.Path();
  hole.moveTo(-half, 0.001).lineTo(-half, rise).absarc(0, rise, half, Math.PI, 0, true).lineTo(half, 0.001).closePath();
  shape.holes.push(hole);
  kit.add(new THREE.ExtrudeGeometry(shape, { depth: deep, bevelEnabled: false, curveSegments: 14 }), color, 0, 0, -deep);
}
// open: 안에 들어가 있을 때의 모습. 막아둔 어둠과 뒤로 이어진 지붕을 뺀다.
// down: 바다 밑으로 비스듬히 내려가는 문인지. 뒤로 이어진 지붕이 땅속으로 들어간다.
function gateModel(kit, style, open, down = false) {
  const { wall, ring, deep } = GATE_LOOKS[style];
  const [half, rise] = [TUNNEL.half, 1.08]; // 아치가 시작하는 높이
  const wide = style === 'wood' ? 1.75 : 2.05;
  const high = { wood: 2.5, tile: 3.2, inca: 2.75, flags: 2.7 }[style] || 2.65;
  const deepRing = 0.62;
  // 땅에 깐 돌
  kit.box(half * 2, 0.05, 1.5, 0, 0, 0.15, '#a79f8d');
  [-0.7, 0, 0.7].forEach((x, i) => kit.box(0.6, 0.02, 1.3, x, 0.05, 0.12, i % 2 ? '#beb49c' : '#b2a891'));
  if (style === 'wood') {
    // 나무로 짠 눈막이 문
    [-1, 1].forEach((side) => {
      kit.box(0.24, 2.2, 0.3, side * (half + 0.12), 0, -0.05, ring);
      kit.box(0.5, 2.3, 0.3, side * (half + 0.47), 0, -0.25, wall);
      kit.beam([side * (half + 0.02), 1.55, 0.02], [side * 0.55, 2.2, 0.02], 0.15, ring);
    });
    kit.box(half * 2 + 0.7, 0.26, 0.34, 0, 2.18, -0.05, ring);
    kit.box(half * 2 + 1.5, 0.32, 0.2, 0, 2.3, -0.25, wall);
    prismRoof(kit, 2.15, 0.75, 2.58, open ? 0.7 : 2.4, '#4d5a66', wall);
  } else if (style === 'inca') {
    // 위로 갈수록 좁아지는 돌문
    [-1, 1].forEach((side) => [0, 1, 2, 3].forEach((row) => {
      const inner = half + 0.02 - row * 0.05;
      kit.box(wide - inner, 0.52, deepRing - row * 0.02, side * (inner + wide) * 0.5, row * 0.53, -deepRing / 2, row % 2 ? wall : ring);
    }));
    kit.box(wide * 2 - 0.1, 0.42, deepRing, 0, 2.12, -deepRing / 2, ring);
    kit.box(wide * 2 - 0.5, 0.24, deepRing * 0.9, 0, 2.54, -deepRing / 2, wall);
    kit.add(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 16).rotateX(Math.PI / 2), '#e3b23c', 0, 2.33, 0.02);
    for (let i = 0; i < 8; i += 1) kit.add(new THREE.ConeGeometry(0.035, 0.12, 4).translate(0, 0.235, 0).rotateZ(i * 0.785), '#e3b23c', 0, 2.33, 0.02);
  } else {
    archFace(kit, wide, high, 0.42, wall, { half: half + 0.06, rise });
    // 아치를 두른 쐐기돌
    const many = 11;
    for (let i = 0; i < many; i += 1) {
      const angle = ((i + 0.5) / many) * Math.PI;
      const key = i === (many - 1) / 2;
      const stone = new THREE.BoxGeometry(((half + 0.13) * Math.PI) / many - 0.025, key ? 0.42 : 0.3, deepRing + (key ? 0.08 : 0)).translate(0, half + (key ? 0.21 : 0.15), 0).rotateZ(angle - Math.PI / 2);
      kit.add(stone, style === 'brick' && !key && i % 2 ? wall : ring, 0, rise, 0.06 - deepRing / 2);
    }
    [-1, 1].forEach((side) => [0, 1, 2].forEach((row) => kit.box(row % 2 ? 0.34 : 0.27, 0.345, deepRing, side * (half + (row % 2 ? 0.17 : 0.135)), row * 0.36, 0.06 - deepRing / 2, style === 'brick' && row % 2 ? wall : ring)));
    kit.box(wide * 2 + 0.16, 0.13, 0.56, 0, high, -0.19, ring);
    crownOf(kit, style, wide, high);
  }
  // 옆으로 낮아지는 날개벽
  [-1, 1].forEach((side) => [[0.55, 1.75], [0.5, 1.15], [0.45, 0.6]].forEach(([size, tall], i) => {
    const x = side * (wide + 0.26 + i * 0.48);
    kit.box(size, tall, 0.36, x, 0, -0.24 - i * 0.05, i % 2 ? ring : wall);
    kit.box(size + 0.06, 0.08, 0.44, x, tall, -0.24 - i * 0.05, ring);
  }));
  // 양옆의 등
  [-1, 1].forEach((side) => {
    kit.box(0.05, 0.05, 0.26, side * (half + 0.52), 1.72, 0.1, '#3f3129');
    kit.box(0.17, 0.03, 0.17, side * (half + 0.52), 1.63, 0.22, '#3f3129');
    kit.box(0.12, 0.17, 0.12, side * (half + 0.52), 1.46, 0.22, LAMP);
  });
  if (open) return;
  kit.box(half * 2 + 0.4, 2.3, 0.06, 0, 0, -0.47, '#0c0a0e'); // 안쪽의 어둠. 뒤로 이어진 지붕의 앞면까지 가린다.
  if (down) {
    const slant = new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, 0.8, 0.36, 0, 0, 1, 0, 0, 0, 0, 1); // 뒤로 갈수록 낮아진다. 바닷가까지 네 키쯤이라 그 앞에서 땅속으로 다 들어가야 한다.
    kit.add(new THREE.CylinderGeometry(half + 0.42, half + 0.42, 3.5, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(0, rise, -2.25).applyMatrix4(slant), deep);
    [1, 2, 3].forEach((i) => kit.add(new THREE.CylinderGeometry(half + 0.5, half + 0.5, 0.22, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(0, rise, 0.1 - i * 0.95).applyMatrix4(slant), ring));
    [-1, 1].forEach((side) => kit.add(new THREE.BoxGeometry(0.42, rise + 0.02, 3.5).translate(side * (half + 0.21), rise / 2, -2.25).applyMatrix4(slant), deep));
    return;
  }
  // 산기슭이 완만하면 뒤로 이어진 돌 지붕이 드러난다.
  kit.add(new THREE.CylinderGeometry(half + 0.42, half + 0.42, 3, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(0, rise, -2), deep);
  [-1, 1].forEach((side) => kit.box(0.42, rise + 0.02, 3, side * (half + 0.21), 0, -2, deep));
}
// 앞뒤가 세모난 널지붕
function prismRoof(kit, half, high, y, deep, color, end) {
  [-1, 1].forEach((side) => {
    const long = Math.hypot(half + 0.15, high);
    kit.add(new THREE.BoxGeometry(long, 0.1, deep + 0.4).translate(-long / 2, 0, 0).rotateZ(-Math.atan2(high, half + 0.15)).rotateY(side > 0 ? 0 : Math.PI), color, side * (half + 0.15), y, 0.1 - deep / 2);
  });
  kit.triangles([-half, y, 0, half, y, 0, 0, y + high * 0.95, 0], end);
}
// 문 위에 얹는 것
function crownOf(kit, style, wide, high) {
  if (style === 'hong' || style === 'guan') {
    const [beam, wall, roof] = style === 'hong' ? ['#3f8f77', '#a8402f', '#414b57'] : ['#2f6f8a', '#b5352a', '#c08f2c'];
    [-1.5, -0.5, 0.5, 1.5].forEach((x) => kit.box(0.14, 0.44, 0.14, x, high + 0.13, -0.19, wall));
    kit.box(3.2, 0.32, 0.07, 0, high + 0.13, -0.22, wall);
    kit.box(3.5, 0.13, 0.4, 0, high + 0.55, -0.19, beam);
    kit.tileRoof(4.3, 1.25, 0.5, 3.1, 0.22, high + 0.66, roof);
    kit.box(3.1, 0.1, 0.13, 0, high + 1.12, 0, roof);
    return;
  }
  if (style === 'brick') {
    [-1, 1].forEach((side) => {
      kit.box(0.4, high + 0.35, 0.56, side * (wide - 0.12), 0, -0.19, '#a24a35');
      kit.box(0.52, 0.12, 0.66, side * (wide - 0.12), high + 0.35, -0.19, '#e2d8c4');
      kit.box(0.42, 0.1, 0.58, side * (wide - 0.12), 1.1, -0.19, '#e2d8c4');
    });
    kit.box(1.2, 0.36, 0.3, 0, high + 0.13, -0.19, '#a24a35');
    kit.box(1.36, 0.1, 0.42, 0, high + 0.49, -0.19, '#e2d8c4');
    return;
  }
  if (style === 'castle') {
    [-1, 1].forEach((side) => {
      kit.tube(0.42, 0.46, high + 0.75, side * (wide + 0.02), 0, -0.16, '#b9ab8c', 12);
      kit.tube(0.5, 0.44, 0.16, side * (wide + 0.02), high + 0.75, -0.16, '#d8ccb0', 12);
      for (let i = 0; i < 6; i += 1) kit.box(0.17, 0.2, 0.17, side * (wide + 0.02) + Math.cos(i * 1.047) * 0.38, high + 0.91, -0.16 + Math.sin(i * 1.047) * 0.38, '#b9ab8c', -i * 1.047);
      kit.box(0.1, 0.42, 0.04, side * (wide + 0.02), 1.75, 0.27, '#2c2620');
    });
    [-1.2, -0.6, 0, 0.6, 1.2].forEach((x) => kit.box(0.34, 0.26, 0.4, x, high + 0.13, -0.19, '#b9ab8c'));
    return;
  }
  if (style === 'tile' || style === 'sand') {
    const colors = style === 'tile' ? ['#2f9aa6', '#e8dcb8', '#22638f', '#e8dcb8'] : ['#b5803f', '#e8c78c'];
    for (let i = 0; i < 12; i += 1) kit.box(0.27, 0.27, 0.06, (i - 5.5) * 0.31, high - 0.34, 0.01, colors[i % colors.length]);
    [-1, 1].forEach((side) => {
      if (style === 'tile') {
        kit.tube(0.2, 0.25, high + 0.7, side * (wide + 0.05), 0, -0.16, '#d6b27a', 10);
        kit.ball(0.27, side * (wide + 0.05), high + 0.78, -0.16, '#2f9aa6', 10);
      } else kit.add(new THREE.ConeGeometry(0.3, 0.55, 4, 1).rotateY(Math.PI / 4), '#e8c78c', side * (wide - 0.3), high + 0.4, -0.19);
    });
    return;
  }
  if (style === 'flags') {
    // 타르초: 바람이 불 때마다 기도가 퍼진다는 다섯 색 깃발
    const colors = ['#3b74c4', '#f1efe8', '#c8372f', '#3f8f4f', '#e2b231'];
    [-1, 1].forEach((side) => kit.tube(0.04, 0.05, high + 1.1, side * (wide + 0.5), 0, 0, '#6b4c34', 6));
    [[-1, 0], [1, 0.35]].forEach(([side, more]) => {
      const [from, to] = [[side * (wide + 0.5), high + 1.05], [-side * 0.4, high + 0.3 + more]];
      for (let i = 0; i < 9; i += 1) {
        const [a, b] = [i / 9, (i + 0.86) / 9];
        const at = (k) => [mix(from[0], to[0], k), mix(from[1], to[1], k) - 0.35 * 4 * k * (1 - k) * 0.5, 0.06 + more * 0.3];
        const [p, q] = [at(a), at(b)];
        const flag = [p[0], p[1], p[2], p[0], p[1] - 0.3, p[2], q[0], q[1] - 0.3, q[2], p[0], p[1], p[2], q[0], q[1] - 0.3, q[2], q[0], q[1], q[2]];
        kit.triangles(flag, colors[i % 5]);
        kit.triangles([0, 2, 1, 3, 5, 4].flatMap((n) => flag.slice(n * 3, n * 3 + 3)), colors[i % 5]);
      }
    });
    return;
  }
  [-1, 1].forEach((side) => kit.box(0.4, 0.3, 0.5, side * (wide - 0.15), high + 0.13, -0.19, GATE_LOOKS[style].ring));
}
Object.keys(GATE_LOOKS).forEach((style) => {
  HOME_MODELS[`tunnel ${style}`] = (kit) => gateModel(kit, style, false);
  HOME_SIZE[`tunnel ${style}`] = { tall: { hong: 3.9, guan: 3.9, castle: 3.7, tile: 4, flags: 3.8 }[style] || 3.2 };
  HOME_MODELS[`tunnel down ${style}`] = (kit) => gateModel(kit, style, false, true);
  HOME_SIZE[`tunnel down ${style}`] = HOME_SIZE[`tunnel ${style}`];
});
HOME_SIZE.tunnel = { size: 2.2, tall: 3.2, rank: 3, block: 0 };

/* ---------- 통로 ---------- */

// 두 문을 잇는 곧은 길. s: 들어가는 문에서 앞으로 간 거리, t: 옆으로 벗어난 거리(사람 키의 몇 배)
function laneOf(a, b) {
  const SPAN = RADIUS / BODY;
  const n = new THREE.Vector3().crossVectors(a, b).normalize();
  const w = new THREE.Vector3().crossVectors(n, a);
  return {
    a, b, n, w,
    length: a.angleTo(b) * SPAN,
    local: (up) => ({ s: Math.atan2(up.dot(w), up.dot(a)) * SPAN, t: Math.asin(Math.min(Math.max(up.dot(n), -1), 1)) * SPAN }),
    spot(out, s, t = 0) {
      out.copy(a).multiplyScalar(Math.cos(s / SPAN)).addScaledVector(w, Math.sin(s / SPAN));
      return out.multiplyScalar(Math.cos(t / SPAN)).addScaledVector(n, Math.sin(t / SPAN)).normalize();
    },
    // 그 자리에서 앞쪽
    way: (out, s) => out.copy(w).multiplyScalar(Math.cos(s / SPAN)).addScaledVector(a, -Math.sin(s / SPAN)),
  };
}

// 돌려주는 것: { list 터널들 { doors [문, 문], lane }, sync 문이 늘거나 줄었으면 다시 센다, survey 뚫을 자리 살피기, gate 문으로 들어서는지, inside 그 자리가 통로 속인지, open·close 산을 열고 덮기, preview 미리 보기, circle 산기슭의 점, short 질러갈 터널, hides 차를 그리지 않는 자리인지, glide 바다 밑 터널이 열리고 닫히는 모습과 물고기 }
function buildTunnels({ scene, mergeGeometries, uniforms, landAt, heightAt, mountains, homes, nature, roads, oreOf }) {
  const paint = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), uniforms, 'cave');
  scene.add(warmUp(new THREE.InstancedMesh(new THREE.BufferGeometry(), paint, 1)));
  const list = [];
  const [spot, near, line, away] = Array.from({ length: 4 }, () => new THREE.Vector3());
  const still = new THREE.Matrix4();
  const flat = (way, up) => way.addScaledVector(up, -way.dot(up)).normalize();
  const riseAt = (up) => (heightAt(up) - landAt(up)) / BODY;
  let opened = null; // 지금 열려 있는 터널
  let closing = false; // 다시 덮는 중인지
  let known = []; // 지난번에 센 문들

  /* 자리 */
  // 그 자리에 터널의 통로가 지나는지. 지나면 그 터널
  function inside(up, room = TUNNEL.half + 0.1) {
    return list.find(({ lane, middle, wide }) => {
      if (middle.distanceToSquared(up) > wide) return false;
      const { s, t } = lane.local(up);
      return Math.abs(t) < room && s > 0 && s < lane.length;
    });
  }
  // from에서 to로 걸으면 문을 지나 안으로 들어가는 터널
  function gate(from, to) {
    return list.find(({ lane, doors }) => {
      if (doors.every(({ up }) => up.distanceToSquared(to) > 4e-5)) return false;
      const [was, now] = [lane.local(from), lane.local(to)];
      const mouth = (before, after) => after > before && after > 0 && before < 1.2; // 안쪽으로 걷는 중인지. 문 옆에서 비스듬히 들어와도 된다.
      return Math.abs(now.t) < TUNNEL.half + 0.3 && (mouth(was.s, now.s) || mouth(lane.length - was.s, lane.length - now.s)) && now.s > 0 && now.s < lane.length;
    });
  }
  // 문이 늘거나 줄었으면 터널들을 다시 센다.
  function sync() {
    const doors = homes.list.filter(({ kind, relic, built }) => kind === 'tunnel' && !relic && built === 1);
    if (doors.length === known.length && doors.every((door, i) => door === known[i])) return;
    known = doors;
    const old = list.splice(0);
    doors.forEach((door) => {
      const other = doors.find(({ no, to }) => no === door.to && to === door.no && no > door.no);
      if (!other) return;
      const same = old.find((each) => each.doors[0] === door && each.doors[1] === other);
      const lane = same?.lane || laneOf(door.up, other.up);
      list.push(same || { doors: [door, other], sea: door.sea || '', lane, middle: lane.spot(new THREE.Vector3(), lane.length / 2), wide: ((lane.length / 2 + 2) / (RADIUS / BODY)) ** 2, room: null, posts: [] });
    });
    old.filter((each) => !list.includes(each)).forEach((each) => {
      each.posts.forEach(nature.unblock);
      if (each.room) {
        scene.remove(each.room);
        each.room.geometry.dispose();
      }
    });
    list.filter(({ sea }) => sea).forEach(prepare);
    // 문기둥은 뚫고 지나가지 못한다.
    list.forEach((each) => {
      if (!each.posts.length) each.posts = [0.1, each.lane.length - 0.1].flatMap((s) => [-1, 1].flatMap((side) => [0.52, 1.1].map((t) => nature.block(each.lane.spot(new THREE.Vector3(), s, side * (TUNNEL.half + t)), 0.36 * BODY))));
    });
    roads.tie(list.map(({ lane }) => {
      const many = Math.ceil(lane.length + 1.4);
      return Array.from({ length: many + 1 }, (_, i) => lane.spot(new THREE.Vector3(), -0.7 + ((lane.length + 1.4) * i) / many));
    }));
  }
  // 통로가 지나는 산들
  function hillsOn(lane) {
    const steps = Math.ceil(lane.length / 0.6);
    const spots = Array.from({ length: steps + 1 }, (_, i) => [-1.4, 0, 1.4].map((t) => lane.spot(new THREE.Vector3(), (lane.length * i) / steps, t))).flat();
    return [...mountains.ranges, ...mountains.peaks, ...mountains.crags].filter((m) => m.k && spots.some((up) => mountains.riseOf(m, up) > 0.05));
  }
  /* 뚫을 자리 */
  // near에서 가까운 산을 뚫는 길. turn: 몇 번 돌렸는지. { why 못 뚫는 까닭, m 산, a 들어가는 문, b 나가는 문, length }
  function survey(press, turn) {
    const m = mountains.at(press)?.m || mountains.closest(press, 12);
    if (!m) return { why: '산 쪽을 눌러요' };
    const step = (out, from, way, far) => out.copy(from).addScaledVector(way, (far * BODY) / RADIUS).normalize();
    // 누른 자리에서 산기슭을 찾는다. 산비탈을 눌렀으면 밖으로, 땅을 눌렀으면 산 쪽으로 간다.
    const a = press.clone();
    const free = (up) => landAt(up) > 0 && riseAt(up) < 0.12;
    const onHill = !free(a);
    for (let i = 0; i < 400; i += 1) {
      flat(line.subVectors(m.up, a), a);
      if (onHill) {
        step(a, a, line, -0.25);
        if (free(a)) break;
        if (!landAt(a)) return { why: '바다 쪽이라 문을 낼 자리가 없어요. 산의 다른 쪽을 눌러요', m };
      } else {
        step(spot, a, line, 0.25);
        if (!free(spot)) break;
        a.copy(spot);
        if (a.distanceTo(m.up) * RADIUS < 0.4 * BODY) return { why: '산 쪽을 눌러요' };
      }
    }
    flat(line.subVectors(m.up, a), a);
    const lane = laneOf(a, spot.copy(a).addScaledVector(line.applyAxisAngle(a, TUNNEL.turns[turn % TUNNEL.turns.length]), 0.1).normalize().clone());
    // 산을 다 지나서 빈 땅이 나올 때까지 곧게 간다.
    let end = 0;
    let deep = 0;
    for (let s = 0.3; s < TUNNEL.most + 6; s += 0.3) {
      lane.spot(spot, s);
      if (!landAt(spot)) return { why: '반대쪽이 바다예요. 돌리기로 방향을 바꿔요', m, a, way: lane.w.clone() };
      const rise = riseAt(spot);
      deep = Math.max(deep, rise);
      if (rise > 0.12) end = 0;
      else end ||= s;
      if (deep > 1.5 && end && s - end > TUNNEL.out) break;
    }
    const plan = { m, a, way: lane.w.clone(), length: end };
    if (!end || end > TUNNEL.most) return { ...plan, length: 0, why: '너무 길어요. 돌리기로 방향을 바꾸거나 산의 다른 쪽을 눌러요' };
    if (deep < 2.2 || end < TUNNEL.least) return { ...plan, length: 0, why: '산을 스치기만 해요. 돌리기로 방향을 바꿔요' };
    Object.assign(plan, { b: lane.spot(new THREE.Vector3(), end), lane });
    if (hillsOn(lane).some(({ crag }) => crag)) return { ...plan, why: '돌산은 뚫지 않아요. 캐다 보면 저절로 길이 나요' };
    // 다른 터널과 만나지 않게 한다.
    for (let s = 0; s <= end; s += 1) if (inside(lane.spot(spot, s), TUNNEL.gap)) return { ...plan, why: '다른 터널과 너무 가까워요' };
    return { ...plan, why: '' };
  }

  /* 속 모습 */
  const DARK = ['#3b332f', '#463c36', '#51463f'];
  function roomOf({ lane }, hills, ore) {
    const kit = landmarkKit(THREE);
    const { length } = lane;
    const steps = Math.ceil(length / 0.5);
    const many = Math.max(Math.round(length / TUNNEL.lamp), 1);
    const lamps = Array.from({ length: many }, (_, i) => ((i + 0.5) / many) * length);
    const side = (i) => (i % 2 ? 1 : -1);
    const [positions, colors] = [[], []];
    const tint = new THREE.Color();
    const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    // 등불이 번지는 정도. 가운데가 가장 밝다.
    const glow = (s, t, high) => lamps.reduce((sum, at, i) => sum + Math.exp(-((s - at) ** 2 + (t - side(i) * TUNNEL.half) ** 2 * 0.7 + (high - 0.9) ** 2) / 2.6), 0);
    const put = (corners, color, facing, light, seed) => {
      tint.set(color).offsetHSL(0, 0, (scatter(seed) - 0.5) * 0.05);
      const warm = Math.min(light, 1);
      tint.r = tint.r * (0.6 + 1.5 * warm) + 0.12 * warm;
      tint.g = tint.g * (0.6 + 1.1 * warm) + 0.055 * warm;
      tint.b *= 0.6 + 0.5 * warm;
      const [p, q, r, u] = corners;
      const flip = c.subVectors(q, p).cross(b.subVectors(r, p)).dot(facing) < 0;
      (flip ? [p, r, q, p, u, r] : [p, q, r, p, r, u]).forEach((v) => {
        positions.push(v.x, v.y, v.z);
        colors.push(tint.r, tint.g, tint.b);
      });
    };
    // 벽의 높이: 산의 겉면보다 높이 솟지 않게 한다.
    const tops = Array.from({ length: steps + 1 }, (_, i) => [-1, 1].map((t) => {
      lane.spot(spot, (length * i) / steps, t * (TUNNEL.half + 0.02));
      return Math.max(Math.min(TUNNEL.low, Math.max(...hills.map((m) => mountains.riseOf(m, spot)), 0)), 0.02);
    }));
    const at = (s, t, high) => {
      const up = lane.spot(new THREE.Vector3(), s, t);
      return up.multiplyScalar(landAt(up) + high * BODY);
    };
    const LANES = [-TUNNEL.half, -0.72, -0.24, 0.24, 0.72, TUNNEL.half];
    for (let i = 0; i < steps; i += 1) {
      const [s, next] = [(length * i) / steps, (length * (i + 1)) / steps];
      const middle = (s + next) / 2;
      lane.spot(a, middle);
      const up = a.clone();
      LANES.slice(1).forEach((right, j) => {
        const left = LANES[j];
        const edge = j === 0 || j === LANES.length - 2;
        put([at(s, left, 0.05), at(s, right, 0.05), at(next, right, 0.05), at(next, left, 0.05)], edge ? '#5a4c40' : ['#8d8373', '#7f7565', '#978d7c'][Math.floor(scatter(i * 3.1 + j * 7.7) * 3)], up, glow(middle, (left + right) / 2, 0.3), i * 5.3 + j);
      });
      [-1, 1].forEach((hand, h) => {
        const facing = lane.n.clone().multiplyScalar(-hand);
        const rows = 3;
        for (let r = 0; r < rows; r += 1) {
          const [low, high] = [r / rows, (r + 1) / rows];
          const t = hand * TUNNEL.half;
          const seed = i * 11.3 + r * 3.7 + h * 71;
          const rich = ore && scatter(seed + 0.4) < 0.09;
          put([at(s, t, tops[i][h] * low), at(next, t, tops[i + 1][h] * low), at(next, t, tops[i + 1][h] * high), at(s, t, tops[i][h] * high)], rich ? ore : DARK[Math.floor(scatter(seed) * 3)], facing, glow(middle, t, TUNNEL.low * (low + high) * 0.5), seed);
        }
      });
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    // 버팀목과 등
    const pose = new THREE.Matrix4();
    const way = new THREE.Vector3();
    const topAt = (s, hand) => tops[Math.min(Math.round((s / length) * steps), steps)][hand > 0 ? 1 : 0];
    const stand = (s, make) => {
      const kitHere = landmarkKit(THREE);
      make(kitHere);
      const up = lane.spot(new THREE.Vector3(), s);
      lane.way(way, s);
      pose.makeBasis(lane.n, up, new THREE.Vector3().crossVectors(lane.n, up)).scale(away.setScalar(BODY)).setPosition(up.clone().multiplyScalar(landAt(up)));
      kitHere.parts.forEach((part) => kit.parts.push(part.applyMatrix4(pose)));
    };
    for (let s = 1.6; s < length - 1; s += 3) stand(s, (post) => [-1, 1].forEach((hand) => {
      const high = topAt(s, hand);
      if (high > 0.8) post.box(0.16, high + 0.06, 0.2, hand * (TUNNEL.half - 0.05), 0, 0, '#7a5a3c');
    }));
    lamps.forEach((s, i) => stand(s, (post) => {
      const hand = side(i);
      if (topAt(s, hand) < 1) return;
      post.box(0.16, 0.05, 0.05, hand * (TUNNEL.half - 0.08), 1.06, 0, '#2c2620');
      post.box(0.15, 0.2, 0.15, hand * (TUNNEL.half - 0.16), 0.85, 0, LAMP);
      post.box(0.18, 0.03, 0.18, hand * (TUNNEL.half - 0.16), 1.05, 0, '#2c2620');
    }));
    const mesh = new THREE.InstancedMesh(mergeGeometries([geometry, ...kit.parts]), paint, 1);
    mesh.setMatrixAt(0, still);
    Object.assign(mesh, { receiveShadow: true, frustumCulled: false });
    scene.add(mesh);
    return mesh;
  }
  /* 바다 밑 터널 */
  const SEA = RADIUS - EARTH_LOOK.sea;
  // 처음과 끝에서만 부드럽게 휘고 가운데는 곧은 내리막. k: 0~1
  const slopeOf = (k) => (k < 0.14 ? k * k / 0.2408 : k > 0.86 ? 1 - (1 - k) ** 2 / 0.2408 : (k - 0.07) / 0.86);
  // 바닥의 높이: 문에서 물가까지 내려가고, 바다 밑은 평평하다.
  function floorBy({ lane }) {
    const wet = [];
    for (let s = 0; s <= lane.length; s += 0.1) if (!landAt(lane.spot(spot, s))) wet.push(s);
    const [from, to, low] = [wet[0], wet.at(-1), SEA - TUNNEL.deep * BODY];
    const [first, last] = [landAt(lane.a), landAt(lane.b)];
    return { from, to, high: (s) => (s < from ? mix(first, low, slopeOf(clamp01(s / from))) : mix(last, low, slopeOf(clamp01((lane.length - s) / (lane.length - to))))) };
  }
  const WATERS = ['#1d5f8a', '#2a7fa8', '#3f9fc2', '#7fcbdc'];
  function seaRoomOf(tunnel) {
    const { lane, sea } = tunnel;
    const { soil } = GRANDS[sea];
    const { from, to, high } = tunnel.dive;
    const { length } = lane;
    const [sheet, kit] = [buildSheet(), landmarkKit(THREE)];
    const steps = Math.ceil(length / 0.5);
    const tint = new THREE.Color();
    const at = (s, t, floor) => lane.spot(new THREE.Vector3(), s, t).multiplyScalar(floor);
    const put = (corners, color, facing, seed) => sheet.put(corners, tint.set(color).offsetHSL(0, 0, (scatter(seed) - 0.5) * 0.045).getStyle(), facing);
    const wetBy = (s) => s > from - 0.1 && s < to + 0.1;
    const brim = (s, t) => landAt(lane.spot(spot, s, t)) || SEA;
    // 바닥에는 차도와 기찻길이 함께 지난다.
    const strips = [[-TUNNEL.half, -0.86, '#c9c4b6', 0.12], [-0.86, 0.86, '#5a5f66', 0.05], [0.86, TUNNEL.half, '#c9c4b6', 0.12], [-0.05, 0.05, '#e8c25a', 0.06], [-0.42, -0.36, '#aeb6bd', 0.075], [0.36, 0.42, '#aeb6bd', 0.075]];
    for (let i = 0; i < steps; i += 1) {
      const [s, next] = [(length * i) / steps, (length * (i + 1)) / steps];
      const wet = wetBy((s + next) / 2);
      const up = lane.spot(new THREE.Vector3(), (s + next) / 2);
      strips.forEach(([a, b, color, lift], j) => {
        if (j === 3 && i % 2) return;
        put([at(s, a, high(s) + lift * BODY), at(s, b, high(s) + lift * BODY), at(next, b, high(next) + lift * BODY), at(next, a, high(next) + lift * BODY)], color, up, j < 3 ? i * 5.3 + j : 0);
      });
      [-1, 1].forEach((hand) => {
        const facing = lane.n.clone().multiplyScalar(-hand).addScaledVector(up, 0.6);
        put([at(s, hand * 0.86, high(s)), at(next, hand * 0.86, high(next)), at(next, hand * 0.86, high(next) + 0.12 * BODY), at(s, hand * 0.86, high(s) + 0.12 * BODY)], '#a9a496', facing, 0); // 길턱의 옆면
        const [low, top] = [[high(s), high(next)], [s, next].map((each) => (wet ? SEA : Math.max(brim(each, hand * (TUNNEL.wide + 0.05)), high(each))))];
        const rows = wet ? 4 : 5;
        const wallAt = (each, k, r) => {
          const rough = wet || r === 0 || r === rows ? 0 : (scatter(Math.round(each * 2) * 3.7 + r * 9.1 + hand) - 0.5) * 0.22;
          return at(each, hand * (r ? mix(TUNNEL.half, TUNNEL.wide, r / rows) + rough : TUNNEL.half - 0.04), mix(low[k] + 0.11 * BODY, top[k], r / rows)); // 바닥과 틈이 벌어지지 않게 조금 겹친다.
        };
        for (let r = 0; r < rows; r += 1) {
          const color = wet ? WATERS[r] : r === rows - 1 ? '#8a6a45' : soil[Math.floor(scatter(i * 2.3 + r * 7.7 + hand * 31) * 3)];
          put([wallAt(s, 0, r), wallAt(next, 1, r), wallAt(next, 1, r + 1), wallAt(s, 0, r + 1)], color, facing, i * 11.3 + r * 3.7 + hand);
        }
        // 가장자리의 난간돌. 바다에서는 흰 쇠테를 두른다.
        const [inner, outer, lift] = [TUNNEL.wide - 0.1, TUNNEL.wide + 0.16, (wet ? 0.2 : 0.1) * BODY];
        const edge = wet ? '#eef4f5' : '#cfc8b6';
        put([at(s, hand * inner, top[0] + lift), at(next, hand * inner, top[1] + lift), at(next, hand * outer, top[1] + lift), at(s, hand * outer, top[0] + lift)], edge, up, 0);
        put([at(s, hand * inner, top[0] + lift), at(next, hand * inner, top[1] + lift), at(next, hand * inner, top[1] - lift), at(s, hand * inner, top[0] - lift)], edge, facing, 0);
        put([at(s, hand * outer, top[0] + lift), at(next, hand * outer, top[1] + lift), at(next, hand * outer, top[1] - lift), at(s, hand * outer, top[0] - lift)], edge, facing.clone().negate().addScaledVector(up, 1.2), 0);
      });
    }
    // 물가의 두 끝: 땅에서 바다로 넘어가는 벽
    [[from, 1], [to, -1]].forEach(([s, way]) => [-1, 1].forEach((hand) => {
      const facing = lane.way(new THREE.Vector3(), s).multiplyScalar(way);
      const land = brim(s - way * 0.6, hand * TUNNEL.wide);
      put([at(s, hand * TUNNEL.half, high(s)), at(s, hand * TUNNEL.wide, SEA - 0.1 * BODY), at(s, hand * TUNNEL.wide, land), at(s, hand * (TUNNEL.half + 0.5), land)], soil[1], facing, s + hand);
    }));
    const stand = (s, make) => {
      const here = landmarkKit(THREE);
      make(here);
      const up = lane.spot(new THREE.Vector3(), s);
      const pose = new THREE.Matrix4().makeBasis(lane.n, up, new THREE.Vector3().crossVectors(lane.n, up)).scale(new THREE.Vector3(BODY, BODY, BODY)).setPosition(up.clone().multiplyScalar(high(s)));
      here.parts.forEach((part) => kit.parts.push(part.applyMatrix4(pose)));
    };
    // 바다 밑에는 둥근 뼈대와 물풀, 내리막에는 등불
    const many = Math.max(Math.round((to - from) / 1.3), 2);
    for (let i = 0; i <= many; i += 1) stand(mix(from + 0.1, to - 0.1, i / many), (arch) => {
      const spots = Array.from({ length: 9 }, (_, k) => [-Math.cos((k / 8) * Math.PI) * (TUNNEL.half + 0.08), Math.sin((k / 8) * Math.PI) * 1.95 + 0.02, 0]);
      spots.slice(1).forEach((each, k) => arch.beam(spots[k], each, 0.075, '#eef4f5'));
      [-1, 1].forEach((hand) => arch.box(0.2, 0.16, 0.12, hand * (TUNNEL.half - 0.14), 1.18, 0, LAMP));
    });
    for (let i = 0; i < (to - from) * 5; i += 1) stand(from + 0.2 + scatter(i * 4.7) * (to - from - 0.4), (weed) => {
      const hand = i % 2 ? 1 : -1;
      const tall = 0.35 + 0.5 * scatter(i * 9.1);
      const x = hand * (TUNNEL.half + 0.1);
      const lean = hand * 0.3 * tall;
      weed.beam([x, 0.1, 0], [x + lean * 0.6, tall * 0.55, 0.05], 0.05, ['#3f8f5a', '#2f7a4c', '#c8674a'][i % 3]);
      weed.beam([x + lean * 0.6, tall * 0.55, 0.05], [x + lean * 1.3, tall, -0.04], 0.035, ['#55a86c', '#3f8f5a', '#e08a62'][i % 3]);
    });
    [[1.4, from], [to, length - 1.4]].forEach(([a, b]) => {
      const lamps = Math.max(Math.round((b - a) / 2.4), 1);
      for (let i = 0; i < lamps; i += 1) stand(mix(a, b, (i + 0.5) / lamps), (post) => [-1, 1].forEach((hand) => {
        post.box(0.07, 1.05, 0.07, hand * (TUNNEL.half - 0.05), 0.1, 0, '#4a5058');
        post.box(0.17, 0.2, 0.17, hand * (TUNNEL.half - 0.1), 1.12, 0, LAMP);
      }));
    });
    const mesh = new THREE.InstancedMesh(mergeGeometries([sheet.geometry(), ...kit.parts]), paint, 1);
    mesh.setMatrixAt(0, still);
    Object.assign(mesh, { receiveShadow: true, frustumCulled: false });
    scene.add(mesh);
    return mesh;
  }
  // 물벽 곁을 헤엄치는 물고기. 가끔 큰 녀석도 지나간다.
  let shoal = null;
  function buildShoal() {
    const kit = landmarkKit(THREE);
    kit.add(new THREE.OctahedronGeometry(1, 1).scale(0.3, 0.55, 1), '#ffffff', 0, 0, 0.2);
    kit.triangles([0, 0, -0.65, 0, 0.55, -1.25, 0, -0.55, -1.25, 0, 0, -0.65, 0, -0.55, -1.25, 0, 0.55, -1.25], '#e4e4e4');
    kit.triangles([0, 0.45, 0.35, 0, 0.95, -0.15, 0, 0.4, -0.3, 0, 0.45, 0.35, 0, 0.4, -0.3, 0, 0.95, -0.15], '#d8d8d8');
    shoal = new THREE.InstancedMesh(mergeGeometries(kit.parts), paint, TUNNEL.fish);
    shoal.frustumCulled = false;
    const colors = ['#f2a33c', '#e8573f', '#f7e27a', '#dfe9ee', '#8fd0e8', '#f2a33c'];
    for (let i = 0; i < TUNNEL.fish; i += 1) {
      shoal.setColorAt(i, new THREE.Color(i % 8 === 7 ? '#5d7386' : colors[i % colors.length]));
      shoal.setMatrixAt(i, still.makeScale(1e-9, 1e-9, 1e-9));
    }
    still.identity();
    scene.add(shoal);
  }
  let swum = 0;
  function swimFish({ lane, dive: { from, to, high } }, seconds) {
    if (!shoal) buildShoal();
    swum += seconds;
    shoal.visible = true;
    for (let i = 0; i < TUNNEL.fish; i += 1) {
      const [hand, dir, big] = [i % 2 ? 1 : -1, scatter(i * 3.3) > 0.5 ? 1 : -1, i % 8 === 7 ? 2.6 : 0.8 + 0.6 * scatter(i * 5.9)];
      const span = to - from + 1.6;
      const k = (scatter(i * 7.7) + (swum * (0.28 + 0.4 * scatter(i * 2.1))) / span) % 1;
      const s = from - 0.8 + (dir > 0 ? k : 1 - k) * span;
      const deep = 0.45 + 0.75 * scatter(i * 11.9) + 0.06 * Math.sin(swum * 1.7 + i);
      const size = 0.15 * big * ease(0, 0.12, k) * ease(1, 0.88, k) * BODY;
      lane.spot(near, s, hand * (mix(TUNNEL.half, TUNNEL.wide, deep / TUNNEL.deep) - 0.1));
      lane.way(line, s).multiplyScalar(dir).addScaledVector(lane.n, Math.sin(swum * 7 + i * 2) * 0.16);
      flat(line, near);
      still.makeBasis(away.crossVectors(near, line), near, line).scale(spot.setScalar(Math.max(size, 1e-9))).setPosition(near.multiplyScalar(high(s) + deep * BODY));
      shoal.setMatrixAt(i, still);
    }
    still.identity();
    shoal.instanceMatrix.needsUpdate = true;
  }
  // 바다 밑 터널의 속은 처음 들어갈 때 멈칫하지 않게 문이 생길 때 미리 만들고, 땅속에 묻힌 채로 한 번 그려둔다.
  function prepare(tunnel) {
    if (tunnel.room) return;
    if (!shoal) buildShoal();
    tunnel.dive = floorBy(tunnel);
    tunnel.room = seaRoomOf(tunnel);
    [tunnel.room, shoal].forEach((mesh) => {
      mesh.onAfterRender = () => {
        if (!opened) mesh.visible = false;
        mesh.onAfterRender = () => {};
      };
    });
  }
  // 땅과 바다를 연다. 가운데부터 벌어진다.
  function dive(tunnel, now) {
    prepare(tunnel);
    tunnel.cut ||= { lane: tunnel.lane, half: 1, from: 0, to: tunnel.lane.length, sunk: tunnel.dive.high };
    if (!ditches.includes(tunnel.cut)) ditches.push(Object.assign(tunnel.cut, { half: 1 }));
    if (now) tunnel.cut.half = TUNNEL.wide;
    tellDug();
  }

  // 안에 들어가 있을 때의 문. 뒤로 이어진 지붕과 어둠이 없다.
  const faces = {};
  function showFaces(tunnel) {
    Object.values(faces).forEach((mesh) => { mesh.count = 0; });
    tunnel?.doors.forEach((door) => {
      const style = gateOf(door);
      if (!faces[style]) {
        const kit = landmarkKit(THREE);
        gateModel(kit, style, true);
        faces[style] = new THREE.InstancedMesh(mergeGeometries(kit.parts), homes.paint, 2);
        Object.assign(faces[style], { count: 0, castShadow: true, receiveShadow: true, frustumCulled: false });
        scene.add(faces[style]);
      }
      const mesh = faces[style];
      flat(line.copy(door.way), door.up);
      still.makeBasis(away.crossVectors(door.up, line), door.up, line).scale(spot.setScalar(BODY)).setPosition(near.copy(door.up).multiplyScalar(landAt(door.up)));
      mesh.setMatrixAt(mesh.count, still);
      mesh.count += 1;
      mesh.instanceMatrix.needsUpdate = true;
      still.identity();
    });
    Object.values(faces).forEach((mesh) => { mesh.visible = mesh.count > 0; });
  }
  const veil = (tunnel, on) => tunnel.doors.forEach((door) => {
    door.hollow = on;
    homes.build(door, door.built);
  });

  // 산이 다 덮인 다음 속을 치운다.
  function tidy() {
    const tunnel = opened;
    opened = null;
    closing = false;
    tunnel.room.visible = false;
    if (ditches.includes(tunnel.cut)) {
      ditches.splice(ditches.indexOf(tunnel.cut), 1);
      tellDug();
      if (shoal) shoal.visible = false;
    }
    showFaces(null);
    veil(tunnel, false);
  }

  /* 미리 보기 */
  const dots = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.9, depthTest: false }), 160);
  Object.assign(dots, { count: 0, visible: false, frustumCulled: false, renderOrder: 5 });
  scene.add(dots);
  const exit = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthTest: false, depthWrite: false }));
  Object.assign(exit, { matrixAutoUpdate: false, visible: false, frustumCulled: false, renderOrder: 4 });
  scene.add(exit);
  // 자리들에 점을 찍는다. 멀리서는 점도 커진다.
  function dot(spots, scale, color) {
    dots.count = Math.min(spots.length, 160);
    dots.visible = dots.count > 0;
    dots.material.color.set(color);
    for (let i = 0; i < dots.count; i += 1) {
      still.makeScale(scale, scale, scale).setPosition(near.copy(spots[i]).multiplyScalar(heightAt(spots[i]) + 0.12 * BODY));
      dots.setMatrixAt(i, still);
    }
    still.identity();
    dots.instanceMatrix.needsUpdate = true;
  }

  return {
    list, sync, inside, gate, survey, hillsOn,
    // 산을 열고 속을 보여준다. now: 움직임 없이 바로
    open(tunnel, now) {
      if (opened === tunnel && !closing) return;
      closing = false;
      if (opened && opened !== tunnel) tidy();
      opened = tunnel;
      if (tunnel.sea) {
        dive(tunnel, now);
        tunnel.room.visible = true;
        veil(tunnel, true);
        showFaces(tunnel);
        return;
      }
      const hills = hillsOn(tunnel.lane);
      const ore = hills.map(oreOf).find(Boolean);
      if (tunnel.news !== mountains.news() && tunnel.room) {
        scene.remove(tunnel.room);
        tunnel.room.geometry.dispose();
        tunnel.room = null;
      }
      tunnel.news = mountains.news();
      tunnel.room ||= roomOf(tunnel, hills, ore);
      tunnel.room.visible = true;
      veil(tunnel, true);
      showFaces(tunnel);
      mountains.open(hills, tunnel.lane, { half: TUNNEL.half, low: TUNNEL.low, whole: now ? 0 : TUNNEL.slice, ore });
    },
    // 산을 다시 덮는다.
    close(now) {
      if (!opened || closing) return;
      closing = true;
      if (opened.sea) {
        if (now) tidy();
        return;
      }
      mountains.close(now ? 0 : TUNNEL.slice, tidy);
    },
    // 하던 인생을 떠날 때처럼 바로 원래대로 돌린다.
    shut() {
      mountains.peel(null, null);
      if (opened) tidy();
    },
    opened: () => opened,
    glide(seconds) {
      if (!opened?.sea) return;
      const { cut } = opened;
      const goal = closing ? 0.9 : TUNNEL.wide;
      if (cut.half !== goal) {
        cut.half = closing ? Math.max(cut.half - (seconds * 2.4) / TUNNEL.slice, goal) : Math.min(cut.half + (seconds * 2.4) / TUNNEL.slice, goal);
        tellDug();
      }
      swimFish(opened, seconds);
      if (closing && cut.half === goal) tidy();
    },
    // 닫힌 바다 밑 터널 속의 차와 기차는 그리지 않는다. 멀리서는 크게 그리므로 산속에 있는 것도 뺀다. k: 차를 그리는 크기
    hides(up, k) {
      const tunnel = inside(up);
      return Boolean(tunnel) && (k > 1.05 || (Boolean(tunnel.sea) && opened !== tunnel));
    },
    // plan: survey가 준 것. 없으면 지운다. scale: 점의 크기, kind: 나가는 문의 모형을 고를 것
    preview(plan, scale, geometryOf) {
      exit.visible = Boolean(plan?.b);
      if (!plan?.lane) {
        dot([], 1, '#fff');
        return;
      }
      const { lane, length, b, why } = plan;
      const many = Math.min(Math.max(Math.round(length / 1.4), 4), 90);
      dot(Array.from({ length: many + 1 }, (_, i) => lane.spot(new THREE.Vector3(), (length * i) / many)), scale, why ? '#ff8a76' : '#fff3c4');
      lane.way(line, length);
      exit.geometry = geometryOf(b);
      exit.material.color.set(why ? '#ff6a5a' : '#c8ffd0');
      exit.matrix.makeBasis(away.crossVectors(b, line), b, line).scale(spot.setScalar(BODY)).setPosition(near.copy(b).multiplyScalar(heightAt(b) || RADIUS));
      exit.matrixWorldNeedsUpdate = true;
    },
    // 산기슭을 따라 점을 두른다.
    circle(m, scale, why) {
      exit.visible = false;
      dot(m ? mountains.footOf(m, Math.min(Math.max(Math.round(m.wide * m.k * 4), 24), 120)) : [], scale, why ? '#ff8a76' : '#fff3c4');
    },
    // from에서 to로 갈 때 터널로 가는 것이 other(다른 길의 거리)보다 가까우면 { tunnel, end 들어가는 문(0이나 1), far }. sea: 바다 밑 터널을 찾는지
    short(from, to, other, sea = false) {
      let best = null;
      list.filter((tunnel) => Boolean(tunnel.sea) === sea).forEach((tunnel) => [0, 1].forEach((end) => {
        const [door, leave] = [tunnel.doors[end], tunnel.doors[1 - end]];
        const far = (from.distanceTo(door.up) * RADIUS) / BODY + tunnel.lane.length * TUNNEL.walk + (leave.up.distanceTo(to) * RADIUS) / BODY;
        if (far < (best ? best.far : other)) best = { tunnel, end, far };
      }));
      return best;
    },
  };
}
