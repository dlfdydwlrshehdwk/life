// 내가 깐 길: 도보길, 차도, 기찻길의 모양 그리기, 길끼리 이어졌는지, 길을 따라가는 차례, 길가의 등불
// 깔고 걷어내는 조작(재료 쓰기, 돌려받기)은 life.js의 '길 깔기'에, 짐차와 기차는 haul.js에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다.
const ROAD = {
  step: BODY, // 이만큼 걸을 때마다 한 토막
  join: 0.75 * BODY, // 두 길의 너비에 이만큼을 더한 것보다 가까우면 이어진 것으로 친다.
  touch: 2.6 * BODY, // 건물 벽에서 이만큼 안을 지나면 그 건물까지 이어진 것으로 친다.
  most: 40, // 길 하나의 토막 수. 더 길어지면 새 길로 이어 붙인다.
  far: 0.45, // 멀리서 볼 때 건물이 커지는 정도에 견줘 얼마나 넓어지는지
  lamp: 7, // 등불 사이의 토막 수
};

// 길의 종류. RECIPES의 lay가 이 이름이고, 저장된 길에 종류가 없으면 도보길이다. 드는 재료(needs)와 몇 토막마다 드는지(span)는 RECIPES에 있다.
// wide: 가운데에서 가장자리까지, on: 가운데에서 이만큼 안이면 길 위로 친다, turn: 한 토막에 꺾이는 한도(라디안, 없으면 걸은 그대로), high: 땅에서 떠 있는 높이
// walk, ride, wheel: 그 위에서 걸을 때, 말을 탈 때, 바퀴로 갈 때(RIDES의 paved에 곱한다) 몇 배 빠른지. meets: 만나면 새로 깔지 않고 이어 붙이는 길
const WAYS = {
  path: { id: 'road', name: '도보길', wide: 0.56 * BODY, on: 0.85 * BODY, high: 0.035, walk: 1.5, ride: 1.3, wheel: 1, meets: ['path', 'street'] },
  street: { id: 'street', name: '차도', wide: 1.2 * BODY, on: 1.25 * BODY, high: 0.075, turn: 0.45, walk: 1.5, ride: 1.4, wheel: 1.1, meets: ['street'] },
  rail: { id: 'rail', name: '기찻길', wide: 0.85 * BODY, on: 0.9 * BODY, high: 0.09, turn: 0.26, walk: 1.2, ride: 1.1, wheel: 0, meets: ['rail'] },
};
// 이어진 길을 따로 세는 갈래. walk: 사람이 다니는 길, street: 짐차가 다니는 길, rail: 기차가 다니는 길. 터널은 모두 잇는다.
const NETS = { walk: ['path', 'street'], street: ['street'], rail: ['rail'] };
const YELLOW = ['대한민국', '중국', '미국', '브라질', '페루']; // 차도 가운데 줄이 노란 나라. 나머지는 흰 줄이다.

// 돌로 받친 가로등. 사람 키가 1, 바닥이 원점, 등은 +Z로 뻗는다.
function lampModel(kit) {
  kit.box(0.2, 0.14, 0.2, 0, -0.03, 0, '#a5a6a5');
  kit.box(0.07, 1.3, 0.07, 0, 0.08, 0, '#5f4129');
  kit.beam([0, 1.28, -0.04], [0, 1.34, 0.3], 0.05, '#5f4129');
  kit.box(0.17, 0.03, 0.17, 0, 1.24, 0.27, '#3f3129');
  kit.box(0.12, 0.17, 0.12, 0, 1.07, 0.27, LAMP);
  kit.box(0.16, 0.025, 0.16, 0, 1.045, 0.27, '#3f3129');
}

// landOf(자리): 어느 나라인지
// 돌려주는 것: { list 길들 { no, kind 종류(WAYS), points 지나는 자리들, from 걷어내고 남은 길이면 앞에서 없어진 토막 수, groups 갈래(NETS)마다 이어진 길끼리 같은 번호 }, add, extend, remove, cut, clear, near, pieceAt, linked, route, light, reveal, tie 터널처럼 길을 이어주는 것, update }
function buildRoads({ scene, mergeGeometries, uniforms, heightAt, nature, landOf }) {
  const paint = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), uniforms, 'road');
  const list = [];
  let ties = []; // 길을 이어주기만 하는 것(터널). 그리거나 걷어내지 않지만 이어졌는지 셀 때는 길과 같이 친다.
  const every = () => [...list, ...ties];
  const [along, side, up, spot, edge] = Array.from({ length: 5 }, () => new THREE.Vector3());
  const still = new THREE.Matrix4();
  const SLABS = ['#c6baa2', '#b5a98f', '#d3c8b2', '#a99d86', '#bdb3a0'].map((color) => new THREE.Color(color));
  const RIM = ['#94815e', '#a08d68'].map((color) => new THREE.Color(color));
  const LANES = [-1, -0.8, -0.27, 0.27, 0.8, 1]; // 가장자리 흙, 판돌 셋, 가장자리 흙
  const colors = (...list) => list.map((color) => new THREE.Color(color));
  const [TAR, CURB, GRAVEL, TIE, IRON_TOP, IRON_SIDE] = [colors('#5d5f66', '#595b62', '#616369'), colors('#c3bcab', '#b4ad9c'), colors('#8f887c', '#a09889', '#7f796e', '#98907f'), colors('#6b4a30', '#7a5637', '#5f412a'), colors('#d3d8db'), colors('#77706a')];
  const LINE = { white: new THREE.Color('#f1ede2'), yellow: new THREE.Color('#eebf4d') };
  const squared = (far) => (far / RADIUS) ** 2;

  // 지나는 자리들 사이를 부드럽게 이은 가운데 줄
  function middleOf(points) {
    if (points.length < 3) return points;
    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
    const many = (points.length - 1) * 2;
    return Array.from({ length: many + 1 }, (_, i) => curve.getPoint(i / many).normalize());
  }
  // 삼각형을 모은다. quad(네 귀퉁이 { at, across }, 색): a와 b가 한쪽 끝, c와 d가 다른 쪽 끝이다.
  function sheets() {
    const arrays = { position: [], normal: [], color: [], across: [] };
    return {
      quad(a, b, c, d, tint) {
        edge.subVectors(c.at, b.at).cross(spot.subVectors(d.at, a.at)).normalize();
        if (edge.dot(a.at) < 0) edge.negate();
        [a, c, b, b, c, d].forEach((corner) => {
          arrays.position.push(corner.at.x, corner.at.y, corner.at.z);
          arrays.normal.push(edge.x, edge.y, edge.z);
          arrays.color.push(tint.r, tint.g, tint.b);
          arrays.across.push(corner.across.x, corner.across.y, corner.across.z);
        });
      },
      done() {
        const shape = new THREE.BufferGeometry();
        Object.entries(arrays).forEach(([name, values]) => shape.setAttribute(name, new THREE.Float32BufferAttribute(values, 3)));
        return shape;
      },
    };
  }
  // 차도와 기찻길. 가운데 줄을 따라가며 옆으로 out, 앞으로 ahead, 위로 high(사람 키의 몇 배)만큼 떨어진 자리를 준다.
  function framesOf(middle, wide) {
    return middle.map((at, j) => {
      const way = new THREE.Vector3().subVectors(middle[Math.min(j + 1, middle.length - 1)], middle[Math.max(j - 1, 0)]).normalize();
      const right = new THREE.Vector3().crossVectors(at, way).normalize();
      const level = heightAt(at) || RADIUS;
      const [left, other] = [-1, 1].map((k) => heightAt(up.copy(at).addScaledVector(right, (k * wide) / RADIUS).normalize()) || level);
      return (out, high, ahead = 0) => {
        const k = (out * BODY) / wide;
        const floor = k < 0 ? mix(level, left, -k) : mix(level, other, k);
        return {
          at: at.clone().addScaledVector(right, (out * BODY) / RADIUS).addScaledVector(way, (ahead * BODY) / RADIUS).normalize().multiplyScalar(floor + high * BODY),
          across: right.clone().multiplyScalar(out * BODY).addScaledVector(at, 0.14 * BODY),
        };
      };
    });
  }
  function streetOf({ no, points, from = 0 }) {
    const middle = middleOf(points);
    const wide = WAYS.street.wide / BODY;
    const high = WAYS.street.high + 0.006 * (no % 4);
    const line = YELLOW.includes(landOf(points[0])) ? LINE.yellow : LINE.white;
    const lanes = [-1, -0.88, -0.045, 0.045, 0.88, 1];
    const rows = framesOf(middle, WAYS.street.wide).map((put) => lanes.map((lane) => put(lane * wide, high)));
    const { quad, done } = sheets();
    for (let j = 0; j < rows.length - 1; j += 1) {
      const step = j + from * 2;
      for (let i = 0; i < lanes.length - 1; i += 1) {
        const seed = scatter(no * 3.7 + Math.floor(step / 2) * 1.9 + i * 5.3);
        const dash = i === 2 && step % 5 < 3;
        const curb = i === 0 || i === lanes.length - 2;
        const tints = curb ? CURB : TAR;
        quad(rows[j][i], rows[j][i + 1], rows[j + 1][i], rows[j + 1][i + 1], dash ? line : tints[Math.floor((curb ? scatter(step + i) : seed) * tints.length)]);
      }
    }
    return done();
  }
  function railOf({ no, points, from = 0 }) {
    const middle = middleOf(points);
    const wide = WAYS.rail.wide / BODY;
    const high = WAYS.rail.high + 0.004 * (no % 4);
    const frames = framesOf(middle, WAYS.rail.wide);
    const { quad, done } = sheets();
    const bed = [[-1, 0.01], [-0.8, high], [0, high], [0.8, high], [1, 0.01]];
    const gauge = 0.4; // 레일 사이의 절반
    for (let j = 0; j < frames.length - 1; j += 1) {
      const [a, b] = [frames[j], frames[j + 1]];
      const step = j + from * 2;
      bed.slice(1).forEach(([k, h], i) => {
        const [k0, h0] = bed[i];
        quad(a(k0 * wide, h0), a(k * wide, h), b(k0 * wide, h0), b(k * wide, h), GRAVEL[Math.floor(scatter(no * 5.1 + step * 2.3 + i * 7.7) * GRAVEL.length)]);
      });
      // 침목
      const [half, thick, top] = [0.62, 0.1, high + 0.045];
      const tie = TIE[Math.floor(scatter(no + step * 1.7) * TIE.length)];
      const [back, front] = [-thick, thick].map((ahead) => [-half, half].map((out) => [a(out, top, ahead), a(out, high - 0.01, ahead)]));
      quad(back[0][0], back[1][0], front[0][0], front[1][0], tie);
      [back, front].forEach((ends) => quad(ends[0][0], ends[1][0], ends[0][1], ends[1][1], TIE[2]));
      // 레일
      [-gauge, gauge].forEach((at) => {
        const [low, tall, t] = [top - 0.01, top + 0.065, 0.032];
        quad(a(at - t, tall), a(at + t, tall), b(at - t, tall), b(at + t, tall), IRON_TOP[0]);
        [-t, t].forEach((d) => quad(a(at + d, tall), a(at + d * 1.6, low), b(at + d, tall), b(at + d * 1.6, low), IRON_SIDE[0]));
      });
    }
    return done();
  }
  function pathOf({ no, points, from = 0 }) {
    const middle = middleOf(points);
    const { wide, high } = WAYS.path;
    const lift = (high + 0.011 * (no % 4)) * BODY; // 겹치는 길끼리 얼룩지지 않게 높이를 조금씩 달리한다.
    const rows = middle.map((at, j) => {
      along.subVectors(middle[Math.min(j + 1, middle.length - 1)], middle[Math.max(j - 1, 0)]);
      side.crossVectors(at, along).normalize();
      const level = heightAt(at) || RADIUS;
      return LANES.map((lane, i) => {
        const wild = scatter(no * 7.3 + (j + from * 2) * 3.1 + i * 1.7) - 0.5;
        const out = (lane + wild * (Math.abs(lane) === 1 ? 0.3 : 0.12)) * wide;
        up.copy(at).addScaledVector(side, out / RADIUS).addScaledVector(along.clone().normalize(), ((wild * 0.24 * BODY) / RADIUS) * (Math.abs(lane) === 1 ? 0 : 1)).normalize();
        return { at: up.clone().multiplyScalar((heightAt(up) || level) + lift), across: side.clone().multiplyScalar(lane * wide).addScaledVector(at, 0.14 * BODY) };
      });
    });
    const { quad, done } = sheets();
    for (let j = 0; j < rows.length - 1; j += 1) {
      for (let i = 0; i < LANES.length - 1; i += 1) {
        const rim = i === 0 || i === LANES.length - 2;
        const seed = scatter(no * 3.7 + (j + from * 2) * 1.9 + i * 5.3);
        quad(rows[j][i], rows[j][i + 1], rows[j + 1][i], rows[j + 1][i + 1], rim ? RIM[Math.floor(seed * RIM.length)] : SLABS[Math.floor(seed * SLABS.length)]);
      }
    }
    return done();
  }
  const shapeOf = (road) => ({ path: pathOf, street: streetOf, rail: railOf })[road.kind](road);
  function draw(road) {
    const shape = shapeOf(road);
    if (!road.mesh) {
      road.mesh = new THREE.InstancedMesh(shape, paint, 1);
      road.mesh.setMatrixAt(0, still);
      road.mesh.receiveShadow = true;
      scene.add(road.mesh);
      return;
    }
    road.mesh.geometry.dispose();
    Object.assign(road.mesh, { geometry: shape, boundingSphere: null });
  }

  // 어느 길끼리 이어졌는지. 길마다 이어진 길의 묶음(mates)을 적어두고 갈래(NETS)마다 번호를 매긴다. 터널은 종류가 없고 어느 갈래에나 든다.
  const reachOf = (a, b) => squared(ROAD.join + Math.max(WAYS[a.kind]?.wide || 0, WAYS[b.kind]?.wide || 0, WAYS.path.wide));
  const inNet = (net) => (road) => !road.kind || NETS[net].includes(road.kind);
  function join(road, points) {
    every().forEach((other) => {
      if (other === road || road.mates.has(other)) return;
      const reach = reachOf(road, other);
      if (!other.points.some((a) => points.some((b) => a.distanceToSquared(b) < reach))) return;
      road.mates.add(other);
      other.mates.add(road);
    });
  }
  let version = 0;
  function regroup() {
    version += 1;
    every().forEach((road) => { road.groups = {}; });
    let groups = 0;
    Object.keys(NETS).forEach((net) => every().filter(inNet(net)).forEach((road) => {
      if (road.groups[net]) return;
      groups += 1;
      const queue = [road];
      road.groups[net] = groups;
      for (let i = 0; i < queue.length; i += 1) queue[i].mates.forEach((mate) => {
        if (mate.groups[net] || !inNet(net)(mate)) return;
        mate.groups[net] = groups;
        queue.push(mate);
      });
    }));
  }

  // at에서 far 안에 있는 가장 가까운 토막 { road, i, point }. far: 거리, 또는 (길의 종류의 값) → 거리. fits(길)이 거짓인 길은 건너뛴다.
  function near(at, far, fits) {
    let best = null;
    let least = Infinity;
    list.forEach((road) => {
      if (fits && !fits(road)) return;
      const reach = Math.min(squared(typeof far === 'function' ? far(WAYS[road.kind]) : far), least);
      if (road.points[0].distanceToSquared(at) > (Math.sqrt(reach) + (road.points.length * 1.2 * BODY) / RADIUS) ** 2) return; // 한참 먼 길
      for (let i = 0; i < road.points.length; i += 1) {
        const distance = road.points[i].distanceToSquared(at);
        if (distance < reach && distance < least) [best, least] = [{ road, i, point: road.points[i] }, distance];
      }
    });
    return best;
  }
  // at에 깔린 길의 토막 { road, i }. points의 i번째와 그다음 자리 사이가 한 토막이다. part: 길 너비의 얼마 안쪽까지 볼지. 겹쳤으면 위에 있는 길을 준다.
  function pieceAt(at, part = 1, fits = null) {
    let best = null;
    let least = Infinity;
    list.forEach((road) => {
      if (fits && !fits(road)) return;
      const { on, high } = WAYS[road.kind];
      const reach = squared(on * part);
      for (let i = 0; i < road.points.length - 1; i += 1) {
        along.subVectors(road.points[i + 1], road.points[i]);
        const k = clamp01(spot.subVectors(at, road.points[i]).dot(along) / (along.lengthSq() || 1));
        const distance = spot.copy(road.points[i]).addScaledVector(along, k).distanceToSquared(at);
        if (distance >= reach) continue;
        const score = distance / reach - high * 100;
        if (score < least) [best, least] = [{ road, i }, score];
      }
    });
    return best;
  }
  // points: 지나는 자리들(둘 이상)
  function add({ no, points, from = 0, kind = 'path' }) {
    const road = { no, kind, points, from, mates: new Set(), groups: {}, mesh: null };
    join(road, points);
    list.push(road);
    draw(road);
    regroup();
    return road;
  }
  function remove(road) {
    list.splice(list.indexOf(road), 1);
    road.mates.forEach((mate) => mate.mates.delete(road));
    scene.remove(road.mesh);
    road.mesh.geometry.dispose();
    regroup();
  }

  // 그 건물에 닿는 길의 묶음 번호들. 길이 바뀔 때만 다시 센다.
  const touching = new WeakMap();
  function groupsBy(place, net) {
    const known = touching.get(place);
    if (known?.version === version && known.up === place.up) return known.sets[net]; // 옮긴 건물은 다시 센다.
    const reach = squared(HOME_SIZE[place.kind].size * BODY + ROAD.touch);
    const touched = every().filter(({ points }) => points.some((point) => point.distanceToSquared(place.up) < reach));
    const sets = Object.fromEntries(Object.keys(NETS).map((name) => [name, new Set(touched.map(({ groups }) => groups[name]).filter(Boolean))]));
    touching.set(place, { version, up: place.up, sets });
    return sets[net];
  }

  // from에서 to까지 길을 따라가는 자리들. 길이 없거나 너무 돌아가면 []
  // net: 어느 갈래의 길로 갈지, reach: 두 자리에서 이만큼 안에 있는 길을 찾는다, free: 아무리 돌아가도 되는지
  function route(from, to, { net = 'walk', reach = 5 * BODY, free = false } = {}) {
    const fits = inNet(net);
    const [start, end] = [near(from, reach, fits), near(to, reach, fits)];
    if (!start || !end || start.road.groups[net] !== end.road.groups[net]) return [];
    const straight = from.distanceTo(to);
    const far = straight * 1.5 + (6 * BODY) / RADIUS;
    const spots = new Map(); // 길 → 자리마다 { point, road, i, cost, back, done }
    every().forEach((road) => {
      if (fits(road) && road.groups[net] === start.road.groups[net]) spots.set(road, road.points.map((point, i) => ({ point, road, i, cost: Infinity, back: null, done: !free && point.distanceTo(from) > far })));
    });
    const [first, last] = [start, end].map(({ road, i }) => spots.get(road)[i]);
    if (first.done || last.done) return [];
    first.cost = 0;
    const open = new Set([first]);
    while (open.size) {
      let now = null;
      open.forEach((each) => { if (!now || each.cost < now.cost) now = each; });
      open.delete(now);
      if (now === last) break;
      now.done = true;
      const step = (each, more = 1) => {
        const cost = now.cost + each.point.distanceTo(now.point) * more;
        if (each.done || cost >= each.cost) return;
        Object.assign(each, { cost, back: now });
        open.add(each);
      };
      const mine = spots.get(now.road);
      [mine[now.i - 1], mine[now.i + 1]].forEach((each) => { if (each) step(each); });
      now.road.mates.forEach((mate) => {
        const gap = reachOf(now.road, mate);
        spots.get(mate)?.forEach((each) => { if (each.point.distanceToSquared(now.point) < gap) step(each, 3); }); // 갈림길에서 길을 가로지르지 않게 조금 더 멀게 센다.
      });
    }
    if (last !== first && (!last.back || (!free && last.cost > straight * 2))) return [];
    const path = [];
    for (let each = last; each; each = each.back) path.unshift(each.point);
    return path;
  }

  // 길가의 등불
  const kit = landmarkKit(THREE);
  lampModel(kit);
  const lamps = new THREE.InstancedMesh(mergeGeometries(kit.parts), shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }), uniforms, 'home'), 260);
  Object.assign(lamps, { count: 0, visible: false, castShadow: true, frustumCulled: false });
  scene.add(lamps);
  const pose = new THREE.Matrix4();
  // 나무나 건물에 걸리지 않는 자리인지
  function open(at) {
    let free = heightAt(at) > 0;
    nature.around(at, 0.012, (node, distance) => { free &&= distance > (TREE_KINDS.includes(node.kind) ? node.size * 0.12 : node.size * 0.9) + 0.25 * BODY; });
    return free;
  }
  let lit = '';
  // bright(자리): 등불을 켤 만큼 큰 마을인지, key: 이 값이나 길이 바뀌면 다시 세운다.
  function light(bright, key) {
    if (lit === `${version} ${key}`) return;
    lit = `${version} ${key}`;
    let n = 0;
    const stood = [];
    list.filter(({ mesh, kind }) => mesh.visible && kind !== 'rail').forEach(({ points, kind }) => {
      const { wide } = WAYS[kind];
      for (let i = 3; i < points.length - 1; i += 1) {
        const at = points[i];
        if (n >= 260 || stood.some((other) => other.distanceToSquared(at) < squared(ROAD.lamp * 0.9 * BODY)) || !bright(at)) continue;
        along.subVectors(points[i + 1], points[i - 1]);
        side.crossVectors(at, along).normalize().multiplyScalar(n % 2 ? -1 : 1);
        // 한쪽이 막혔으면 길 건너편에, 둘 다 막혔으면 세우지 않는다.
        const free = [1, -1].some(() => {
          side.negate();
          return open(spot.copy(at).addScaledVector(side, (wide + 0.2 * BODY) / RADIUS).normalize());
        });
        if (!free) continue;
        side.negate().addScaledVector(spot, -side.dot(spot)).normalize(); // 등은 길 쪽으로 뻗는다.
        along.crossVectors(spot, side);
        pose.makeBasis(along, spot, side).scale(edge.setScalar(BODY)).setPosition(up.copy(spot).multiplyScalar(heightAt(spot) || heightAt(at)));
        lamps.setMatrixAt(n, pose);
        stood.push(at);
        n += 1;
      }
    });
    lamps.count = n;
    lamps.instanceMatrix.needsUpdate = true;
  }

  return {
    list,
    add,
    extend(road, at) {
      road.points.push(at);
      join(road, [at]);
      draw(road);
      regroup();
    },
    remove,
    // i번째 토막을 걷어낸다. 양쪽에 남은 길은 번호가 같은 두 길이 된다.
    cut(road, i) {
      const { no, kind, points, from } = road;
      remove(road);
      if (i > 0) add({ no, kind, points: points.slice(0, i + 1), from });
      if (i < points.length - 2) add({ no, kind, points: points.slice(i + 1), from: from + i + 1 });
    },
    clear() {
      list.forEach(({ mesh }) => {
        scene.remove(mesh);
        mesh.geometry.dispose();
      });
      list.length = 0;
      ties.forEach(({ mates }) => mates.clear());
      regroup();
    },
    // lines: 터널마다 지나는 자리들. 앞에 이은 것은 지우고 새로 잇는다.
    tie(lines) {
      every().forEach(({ mates }) => ties.forEach((old) => mates.delete(old)));
      ties = lines.map((points) => ({ no: 0, points, mates: new Set(), groups: {} }));
      ties.forEach((each) => join(each, each.points));
      regroup();
    },
    near,
    pieceAt,
    // 그 자리에 깔린 길의 종류. 겹쳤으면 빠른 길을 준다. 없으면 ''
    under: (at) => ['street', 'path', 'rail'].find((kind) => near(at, WAYS[kind].on, (road) => road.kind === kind)) || '',
    news: () => version, // 길이 달라질 때마다 바뀌는 번호
    groupsBy,
    // 두 건물이 길로 이어졌는지. net: 어느 갈래의 길로(NETS)
    linked(a, b, net = 'walk') {
      const groups = groupsBy(b, net);
      return [...groupsBy(a, net)].some((group) => groups.has(group));
    },
    route,
    smooth: middleOf, // 그린 길과 똑같이 부드럽게 이은 자리들
    light,
    // 되감기에서 그때까지 깐 길만 보여준다. fits(번호)
    reveal(fits) {
      list.forEach(({ no, mesh }) => {
        if (mesh.visible === fits(no)) return;
        mesh.visible = !mesh.visible;
        version += 1;
      });
    },
    update(away) {
      uniforms.uWide.value = (Math.max(1, (away / HOME_LOOK.grow) ** HOME_LOOK.power) - 1) * ROAD.far;
      lamps.visible = lamps.count > 0 && away < HOME_LOOK.grow * 3;
    },
  };
}
