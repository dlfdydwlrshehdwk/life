// 내가 깐 길: 모양 그리기, 길끼리 이어졌는지, 길을 따라가는 차례, 길가의 등불
// 깔고 걷어내는 조작(돌 쓰기, 돌려받기)은 life.js의 '길 깔기'에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다.
const ROAD = {
  step: BODY, // 이만큼 걸을 때마다 한 토막
  stone: 0.5, // 한 토막에 드는 돌
  wide: 0.56 * BODY, // 길 가운데에서 가장자리까지
  on: 0.85 * BODY, // 길 가운데에서 이만큼 안이면 길 위로 친다.
  join: 1.3 * BODY, // 두 길이 이만큼 가까우면 이어진 것으로 친다.
  lift: 0.65 * BODY, // 걷어낼 때 이만큼 안을 지나간 토막이 걷힌다.
  touch: 2.6 * BODY, // 건물 벽에서 이만큼 안을 지나면 그 건물까지 이어진 것으로 친다.
  most: 40, // 길 하나의 토막 수. 더 길어지면 새 길로 이어 붙인다.
  walk: 1.5, // 길 위에서 걸으면 몇 배 빠른지
  ride: 1.3, // 말을 탔을 때
  far: 0.45, // 멀리서 볼 때 건물이 커지는 정도에 견줘 얼마나 넓어지는지
  lamp: 7, // 등불 사이의 토막 수
};

// 돌로 받친 가로등. 사람 키가 1, 바닥이 원점, 등은 +Z로 뻗는다.
function lampModel(kit) {
  kit.box(0.2, 0.14, 0.2, 0, -0.03, 0, '#a5a6a5');
  kit.box(0.07, 1.3, 0.07, 0, 0.08, 0, '#5f4129');
  kit.beam([0, 1.28, -0.04], [0, 1.34, 0.3], 0.05, '#5f4129');
  kit.box(0.17, 0.03, 0.17, 0, 1.24, 0.27, '#3f3129');
  kit.box(0.12, 0.17, 0.12, 0, 1.07, 0.27, LAMP);
  kit.box(0.16, 0.025, 0.16, 0, 1.045, 0.27, '#3f3129');
}

// 돌려주는 것: { list 길들 { no, points 지나는 자리들, from 걷어내고 남은 길이면 앞에서 없어진 토막 수, group 이어진 길끼리 같은 번호 }, add, extend, remove, cut, clear, near, pieceAt, linked, route, light, reveal, update }
function buildRoads({ scene, mergeGeometries, uniforms, heightAt, nature }) {
  const paint = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), uniforms, 'road');
  const list = [];
  const [along, side, up, spot, edge] = Array.from({ length: 5 }, () => new THREE.Vector3());
  const still = new THREE.Matrix4();
  const SLABS = ['#c6baa2', '#b5a98f', '#d3c8b2', '#a99d86', '#bdb3a0'].map((color) => new THREE.Color(color));
  const RIM = ['#94815e', '#a08d68'].map((color) => new THREE.Color(color));
  const LANES = [-1, -0.8, -0.27, 0.27, 0.8, 1]; // 가장자리 흙, 판돌 셋, 가장자리 흙
  const squared = (far) => (far / RADIUS) ** 2;

  // 지나는 자리들 사이를 부드럽게 이은 가운데 줄
  function middleOf(points) {
    if (points.length < 3) return points;
    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
    const many = (points.length - 1) * 2;
    return Array.from({ length: many + 1 }, (_, i) => curve.getPoint(i / many).normalize());
  }
  function shapeOf({ no, points, from = 0 }) {
    const middle = middleOf(points);
    const lift = (0.035 + 0.011 * (no % 4)) * BODY; // 겹치는 길끼리 얼룩지지 않게 높이를 조금씩 달리한다.
    const rows = middle.map((at, j) => {
      along.subVectors(middle[Math.min(j + 1, middle.length - 1)], middle[Math.max(j - 1, 0)]);
      side.crossVectors(at, along).normalize();
      const level = heightAt(at) || RADIUS;
      return LANES.map((lane, i) => {
        const wild = scatter(no * 7.3 + (j + from * 2) * 3.1 + i * 1.7) - 0.5;
        const out = (lane + wild * (Math.abs(lane) === 1 ? 0.3 : 0.12)) * ROAD.wide;
        up.copy(at).addScaledVector(side, out / RADIUS).addScaledVector(along.clone().normalize(), ((wild * 0.24 * BODY) / RADIUS) * (Math.abs(lane) === 1 ? 0 : 1)).normalize();
        return { at: up.clone().multiplyScalar((heightAt(up) || level) + lift), across: side.clone().multiplyScalar(lane * ROAD.wide).addScaledVector(at, 0.14 * BODY) };
      });
    });
    const quads = (rows.length - 1) * (LANES.length - 1);
    const [position, normal, color, across] = Array.from({ length: 4 }, () => new Float32Array(quads * 18));
    let n = 0;
    for (let j = 0; j < rows.length - 1; j += 1) {
      for (let i = 0; i < LANES.length - 1; i += 1) {
        const [a, b, c, d] = [rows[j][i], rows[j][i + 1], rows[j + 1][i], rows[j + 1][i + 1]];
        const rim = i === 0 || i === LANES.length - 2;
        const seed = scatter(no * 3.7 + (j + from * 2) * 1.9 + i * 5.3);
        const tint = rim ? RIM[Math.floor(seed * RIM.length)] : SLABS[Math.floor(seed * SLABS.length)];
        edge.subVectors(c.at, b.at).cross(spot.subVectors(d.at, a.at)).normalize();
        if (edge.dot(a.at) < 0) edge.negate();
        [a, c, b, b, c, d].forEach((corner) => {
          corner.at.toArray(position, n);
          edge.toArray(normal, n);
          tint.toArray(color, n);
          corner.across.toArray(across, n);
          n += 3;
        });
      }
    }
    const shape = new THREE.BufferGeometry();
    Object.entries({ position, normal, color, across }).forEach(([name, values]) => shape.setAttribute(name, new THREE.BufferAttribute(values, 3)));
    return shape;
  }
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

  // 어느 길끼리 이어졌는지. 길마다 이어진 길의 묶음(mates)을 적어두고 번호를 매긴다.
  function join(road, points) {
    const reach = squared(ROAD.join);
    list.forEach((other) => {
      if (other === road || road.mates.has(other) || !other.points.some((a) => points.some((b) => a.distanceToSquared(b) < reach))) return;
      road.mates.add(other);
      other.mates.add(road);
    });
  }
  let version = 0;
  function regroup() {
    version += 1;
    list.forEach((road) => { road.group = 0; });
    let groups = 0;
    list.forEach((road) => {
      if (road.group) return;
      groups += 1;
      const queue = [road];
      road.group = groups;
      for (let i = 0; i < queue.length; i += 1) queue[i].mates.forEach((mate) => {
        if (mate.group) return;
        mate.group = groups;
        queue.push(mate);
      });
    });
  }

  // up에서 far 안에 있는 가장 가까운 토막 { road, i, point }. skip(길, 차례)이면 건너뛴다.
  function near(at, far, skip) {
    let best = null;
    let least = squared(far);
    list.forEach((road) => {
      for (let i = 0; i < road.points.length; i += 1) {
        const distance = road.points[i].distanceToSquared(at);
        if (distance < least && !skip?.(road, i)) [best, least] = [{ road, i, point: road.points[i] }, distance];
      }
    });
    return best;
  }
  // at에서 far 안을 지나는 가장 가까운 토막 { road, i }. points의 i번째와 그다음 자리 사이가 한 토막이다.
  function pieceAt(at, far) {
    let best = null;
    let least = squared(far);
    list.forEach((road) => {
      for (let i = 0; i < road.points.length - 1; i += 1) {
        along.subVectors(road.points[i + 1], road.points[i]);
        const k = clamp01(spot.subVectors(at, road.points[i]).dot(along) / (along.lengthSq() || 1));
        const distance = spot.copy(road.points[i]).addScaledVector(along, k).distanceToSquared(at);
        if (distance < least) [best, least] = [{ road, i }, distance];
      }
    });
    return best;
  }
  // points: 지나는 자리들(둘 이상)
  function add({ no, points, from = 0 }) {
    const road = { no, points, from, mates: new Set(), group: 0, mesh: null };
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
  function groupsBy(place) {
    const known = touching.get(place);
    if (known?.version === version) return known.groups;
    const reach = squared(HOME_SIZE[place.kind].size * BODY + ROAD.touch);
    const groups = new Set(list.filter(({ points }) => points.some((point) => point.distanceToSquared(place.up) < reach)).map(({ group }) => group));
    touching.set(place, { version, groups });
    return groups;
  }

  // from에서 to까지 길을 따라가는 자리들. 길이 없거나 너무 돌아가면 []
  function route(from, to) {
    const [start, end] = [near(from, 5 * BODY), near(to, 5 * BODY)];
    if (!start || !end || start.road.group !== end.road.group) return [];
    const straight = from.distanceTo(to);
    const spots = [];
    list.forEach((road) => {
      if (road.group === start.road.group) road.points.forEach((point, i) => { if (point.distanceTo(from) < straight * 1.5 + (6 * BODY) / RADIUS) spots.push({ point, road, i, cost: Infinity, back: null, done: false }); });
    });
    const find = ({ road, i }) => spots.find((each) => each.road === road && each.i === i);
    const [first, last] = [find(start), find(end)];
    if (!first || !last) return [];
    first.cost = 0;
    const reach = ROAD.join / RADIUS;
    for (;;) {
      let now = null;
      spots.forEach((each) => { if (!each.done && each.cost < (now ? now.cost : Infinity)) now = each; });
      if (!now || now === last) break;
      now.done = true;
      spots.forEach((each) => {
        if (each.done) return;
        const beside = each.road === now.road && Math.abs(each.i - now.i) === 1;
        const gap = each.point.distanceTo(now.point);
        if (!beside && gap > reach) return;
        if (now.cost + gap < each.cost) Object.assign(each, { cost: now.cost + gap, back: now });
      });
    }
    if (last.cost > straight * 2) return [];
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
    list.filter(({ mesh }) => mesh.visible).forEach(({ points }) => {
      for (let i = 3; i < points.length - 1; i += 1) {
        const at = points[i];
        if (n >= 260 || stood.some((other) => other.distanceToSquared(at) < squared(ROAD.lamp * 0.9 * BODY)) || !bright(at)) continue;
        along.subVectors(points[i + 1], points[i - 1]);
        side.crossVectors(at, along).normalize().multiplyScalar(n % 2 ? -1 : 1);
        // 한쪽이 막혔으면 길 건너편에, 둘 다 막혔으면 세우지 않는다.
        const free = [1, -1].some(() => {
          side.negate();
          return open(spot.copy(at).addScaledVector(side, (ROAD.wide + 0.2 * BODY) / RADIUS).normalize());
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
      const { no, points, from } = road;
      remove(road);
      if (i > 0) add({ no, points: points.slice(0, i + 1), from });
      if (i < points.length - 2) add({ no, points: points.slice(i + 1), from: from + i + 1 });
    },
    clear() {
      list.forEach(({ mesh }) => {
        scene.remove(mesh);
        mesh.geometry.dispose();
      });
      list.length = 0;
      regroup();
    },
    near,
    pieceAt,
    // 두 건물이 길로 이어졌는지
    linked(a, b) {
      const groups = groupsBy(b);
      return [...groupsBy(a)].some((group) => groups.has(group));
    },
    route,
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
