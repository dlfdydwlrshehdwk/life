// 내가 깐 길: 어떤 길이 어디에 있는지, 길끼리 이어졌는지, 길을 따라가는 차례, 길가의 등불
// 길의 모양은 paving.js에, 깔고 걷어내는 조작(재료 쓰기, 돌려받기)은 life.js의 '길 깔기'에, 짐차와 기차는 haul.js에 있다.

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
// wide: 가운데에서 가장자리까지, on: 가운데에서 이만큼 안이면 길 위로 친다, high: 땅에서 떠 있는 높이
// walk, ride, wheel: 그 위에서 걸을 때, 말을 탈 때, 바퀴로 갈 때(RIDES의 paved에 곱한다) 몇 배 빠른지. meets: 만나면 새로 깔지 않고 이어 붙이는 길
// lanes: 차도이면 차로 수, haul: 이 길로만 이어졌을 때 짐차가 몇 배 더 나르고, 버스로 다니는 이웃이 더 모으는 몫이 몇 배가 되는지, pace: 그 위에서 짐차와 버스가 몇 배 빨리 달리는지
const WAYS = {
  path: { id: 'road', name: '도보길', wide: 0.56 * BODY, on: 0.85 * BODY, high: 0.035, walk: 1.5, ride: 1.3, wheel: 1, meets: ['path', 'street', 'avenue', 'boulevard'] },
  street: { id: 'street', name: '차도', wide: 1.2 * BODY, on: 1.25 * BODY, high: 0.12, walk: 1.5, ride: 1.4, wheel: 1.1, lanes: 2, haul: 1, pace: 1, meets: ['street', 'avenue', 'boulevard'] },
  avenue: { id: 'avenue', name: '4차선 차도', wide: 2.36 * BODY, on: 2.4 * BODY, high: 0.12, walk: 1.5, ride: 1.4, wheel: 1.3, lanes: 4, haul: 1.25, pace: 1.25, meets: ['avenue', 'boulevard'] },
  boulevard: { id: 'boulevard', name: '8차선 대로', wide: 4.68 * BODY, on: 4.7 * BODY, high: 0.12, walk: 1.5, ride: 1.4, wheel: 1.5, lanes: 8, haul: 1.5, pace: 1.5, meets: ['boulevard'] },
  rail: { id: 'rail', name: '기찻길', wide: 0.85 * BODY, on: 0.9 * BODY, high: 0.09, walk: 1.2, ride: 1.1, wheel: 0, meets: ['rail'] },
};
// 이어진 길을 따로 세는 갈래. walk: 사람이 다니는 길, street: 짐차가 다니는 길, avenue와 boulevard: 그만큼 넓은 차도로만 이어진 길, rail: 기차가 다니는 길. 터널은 모두 잇는다.
const NETS = { walk: ['path', 'street', 'avenue', 'boulevard'], street: ['street', 'avenue', 'boulevard'], avenue: ['avenue', 'boulevard'], boulevard: ['boulevard'], rail: ['rail'] };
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
// 돌려주는 것: { list 길들 { no, kind 종류(WAYS), points 지나는 자리들, cut 걷어내고 남은 길이면 앞에서 없어진 토막 수, groups 갈래(NETS)마다 이어진 길끼리 같은 번호 }, add, settle 여럿을 한꺼번에 더한 뒤에 부른다, extend, remove, cut, under 밟은 길, absorb 넓은 길에 덮이는 좁은 길을 걷는다, widen 넓은 길로 바꾼다, chain 한 줄로 이어진 길들, between 길 위의 두 자리 사이, tipBy 가까운 길 끝, mouthBy 가까운 터널과 다리의 어귀, openAt, clear, near, pieceAt, linked, route, sketch 놓을 길과 걷어낼 길을 미리 보여준다, light, reveal, tie 터널과 다리처럼 길을 이어주는 것, update }
function buildRoads({ scene, mergeGeometries, uniforms, heightAt, nature, landOf }) {
  const paint = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), uniforms, 'road');
  const list = [];
  let ties = []; // 길을 이어주기만 하는 것(터널, 운하의 다리). 그리거나 걷어내지 않지만 이어졌는지 셀 때는 길과 같이 친다.
  const every = () => [...list, ...ties];
  const [along, side, up, spot, edge] = Array.from({ length: 5 }, () => new THREE.Vector3());
  const still = new THREE.Matrix4();
  const squared = (far) => (far / RADIUS) ** 2;
  const paving = buildPaving({ heightAt, landOf });
  const sheetOf = (shape, look) => {
    const mesh = new THREE.InstancedMesh(shape, look, 1);
    mesh.setMatrixAt(0, still);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };
  function reshape(mesh, shape) {
    mesh.geometry.dispose();
    Object.assign(mesh, { geometry: shape, boundingSphere: null });
  }
  // 이음매와 갈림길은 만나는 길의 모양까지 같이 달라진다. 다시 그릴 길을 적어두고 한 장면에 한 번만 그린다.
  // at: 달라진 자리. 있으면 거기서 가까운 길만 다시 그린다.
  const worn = new Set();
  const later = new Set(); // 보도만 달라져서 급하지 않은 길. 한 장면에 하나씩 다시 그린다.
  function wear(road, at) {
    [road, ...road.mates].forEach((each) => {
      if (!each.kind || (at && each !== road && !each.points.some((point) => point.distanceToSquared(at) < squared(12 * BODY)))) return;
      paving.forget(each);
      worn.add(each);
    });
  }

  // 어느 길끼리 이어졌는지. 길마다 이어진 길의 묶음(mates)을 적어두고 갈래(NETS)마다 번호를 매긴다. 터널은 종류가 없고 어느 갈래에나 든다.
  const reachOf = (a, b) => squared(ROAD.join + Math.max(WAYS[a.kind]?.wide || 0, WAYS[b.kind]?.wide || 0, WAYS.path.wide));
  const inNet = (net) => (road) => !road.kind || NETS[net].includes(road.kind);
  // 넓은 길은 옆으로는 너비만큼 멀리 닿지만 끝에서 앞으로는 좁은 길만큼만 닿는다. other가 끝 너머에만 있으면 거짓
  function besides(road, other, reach) {
    if (!(WAYS[road.kind]?.lanes > 2)) return true;
    const last = road.points.length - 1;
    return other.points.some((point) => {
      let least = reach;
      let i = -1;
      road.points.forEach((each, k) => {
        const far = each.distanceToSquared(point);
        if (far < least) [least, i] = [far, k];
      });
      if (i < 0) return false;
      if (i && i < last) return true;
      const tip = road.points[i];
      const out = spot.subVectors(tip, road.points[i ? Math.max(i - 2, 0) : Math.min(2, last)]).normalize();
      return out.dot(point) - out.dot(tip) < (ROAD.join + WAYS.street.wide) / RADIUS;
    });
  }
  function join(road, points) {
    every().forEach((other) => {
      if (other === road || road.mates.has(other)) return;
      const reach = reachOf(road, other);
      if (points[0].distanceTo(other.points[0]) > Math.sqrt(reach) + ((points.length + other.points.length) * 1.2 * BODY) / RADIUS && other.kind) return; // 한참 먼 길
      if (!other.points.some((a) => points.some((b) => a.distanceToSquared(b) < reach))) return;
      if (!besides(road, other, reach) || !besides(other, road, reach)) return;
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

  // 미리 보여주는 길. able: 놓을 수 있는 데(노랗게), short: 재료가 모자란 데와 걷어낼 데(붉게)
  const GLASS = { able: '#ffc933', short: '#ff3b2a' };
  const ghosts = Object.fromEntries(Object.entries(GLASS).map(([tone, emissive]) => [tone, { look: shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, emissive, emissiveIntensity: 0.5, transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40 }), uniforms, 'road'), list: [] }])); // 깔린 길과 겹친 데서 얼룩지지 않게 조금 앞으로 당겨 그린다.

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
  function openAt(road, end) {
    paving.lineOf(road);
    return !road.joints[end];
  }
  // points: 지나는 자리들(둘 이상), cut: 앞에서 없어진 토막 수
  // quiet: 여럿을 더하는 중이면 참. 다 더한 다음 settle을 부른다.
  function add({ no, points, cut = 0, kind = 'path' }, quiet = false) {
    const road = { no, kind, points, cut, mates: new Set(), groups: {}, mesh: sheetOf(paving.blank(), paint) };
    join(road, points);
    list.push(road);
    wear(road);
    if (!quiet) regroup();
    return road;
  }
  function remove(road) {
    wear(road);
    worn.delete(road);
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
    const touched = every().filter(({ kind, points }) => {
      const reach = squared(HOME_SIZE[place.kind].size * BODY + ROAD.touch + Math.max((WAYS[kind]?.wide || 0) - WAYS.street.wide, 0)); // 넓은 길은 가운데가 더 멀다.
      return points.some((point) => point.distanceToSquared(place.up) < reach);
    });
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
      if (fits(road) && road.groups[net] === start.road.groups[net]) spots.set(road, (road.kind ? paving.lineOf(road) : road.points).map((point, i) => ({ point, road, i, cost: Infinity, back: null, done: !free && point.distanceTo(from) > far })));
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
  const stood = []; // 등불이 선 길의 자리들
  // bright(자리): 등불을 켤 만큼 큰 마을인지, key: 이 값이나 길이 바뀌면 다시 세운다.
  function light(bright, key) {
    if (lit === `${version} ${key}`) return;
    lit = `${version} ${key}`;
    let n = 0;
    stood.length = 0;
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

  // 도시를 지나는 차도에 보도를 깐다. fits(길): 도시의 길인지
  function pave(fits) {
    list.forEach((road) => {
      if (!WAYS[road.kind].lanes) return;
      const paved = fits(road);
      if (paved === Boolean(road.paved)) return;
      road.paved = paved;
      later.add(road);
    });
  }

  return {
    list,
    add,
    pave,
    open,
    lamps: () => stood,
    ready: () => !worn.size && !later.size, // 다시 그릴 길이 없는지
    farFrom: paving.farFrom,
    settle: regroup,
    // quiet: 잇달아 놓는 중이면 참. 다 놓은 다음 settle을 부른다.
    extend(road, at, quiet = false) {
      road.points.push(at);
      join(road, [at]);
      wear(road, at);
      if (!quiet) regroup();
    },
    remove,
    // 넓은 길을 from에서 at까지 깐 자리 밑에 깔린 더 좁은 차도를 걷는다. 가로지르던 길은 양쪽으로 나뉘어 갈림길이 된다. 걷은 토막 수를 종류마다 준다.
    absorb(from, at, kind) {
      const gone = {};
      // 그 자리가 넓은 길의 가운데에서 far 안에 있는지. 끝 너머의 길은 덮이지 않았다. 이어질 길이다.
      const covers = (point, far) => {
        if (point.distanceToSquared(at) > squared(far)) return false;
        const ahead = spot.subVectors(at, from).normalize().dot(side.subVectors(point, at)) * RADIUS;
        return ahead < 0.3 * BODY && ahead > -from.distanceTo(at) * RADIUS - 0.6 * BODY;
      };
      list.filter((road) => WAYS[road.kind].lanes < WAYS[kind].lanes).forEach((road) => {
        const under = road.points.map((point) => covers(point, WAYS[kind].wide * 0.8));
        if (!under.some(Boolean)) return;
        const { no, points, cut } = road;
        remove(road);
        let left = points.length - 1;
        // 덮이지 않고 남은 자리들을 잇달아 모은다. 덮인 자리는 길 가운데까지 이어지도록 하나씩 남긴다.
        for (let i = 0; i < points.length; i += 1) {
          if (under[i]) continue;
          const first = i;
          while (i + 1 < points.length && !under[i + 1]) i += 1;
          const part = points.slice(Math.max(first - 1, 0), i + 2);
          if (part.length < 2 || part.every((point) => covers(point, WAYS[kind].wide + 0.6 * BODY))) continue; // 넓은 길 밖으로 거의 나오지 않는 토막은 같이 걷는다.
          left -= part.length - 1;
          add({ no, kind: road.kind, points: part, cut: cut + Math.max(first - 1, 0) }, true);
        }
        gone[road.kind] = (gone[road.kind] || 0) + left;
      });
      regroup();
      return gone;
    },
    // 그 길을 넓은 길로 바꾼다. 넓은 길이 접히지 않게 모서리를 둥글게 편다.
    widen(road, kind) {
      const { no, cut, points } = road;
      const times = Math.round((WAYS[kind].wide / BODY) ** 2 * 1.6);
      let line = paving.lineOf(road).map((point) => point.clone());
      for (let turn = 0; turn < times; turn += 1) line = line.map((point, i) => (i && i < line.length - 1 ? point.clone().lerp(spot.addVectors(line[i - 1], line[i + 1]).multiplyScalar(0.5), 0.5).normalize() : point));
      remove(road);
      return add({ no, kind, cut, points: points.length > 2 ? line : points });
    },
    // 끝과 끝으로 이어진 같은 종류의 길들. 가까운 것부터
    chain(road) {
      const found = [road];
      for (let i = 0; i < found.length; i += 1) {
        paving.lineOf(found[i]);
        found[i].joints.forEach((joint) => { if (joint?.road && joint.road.kind === road.kind && !found.includes(joint.road)) found.push(joint.road); });
      }
      return found;
    },
    // 길 위의 두 자리(footOf가 준 것) 사이의 토막들 [{ road, a 첫 토막, b 끝 토막 }]. 끝과 끝으로 이어진 같은 종류의 길이 아니면 null
    between(from, to) {
      if (from.road === to.road) return [{ road: from.road, a: Math.min(from.i, to.i), b: Math.max(from.i, to.i) }];
      const queue = [{ road: from.road, back: null }];
      for (let i = 0; i < queue.length; i += 1) {
        const now = queue[i];
        paving.lineOf(now.road);
        for (const end of [0, 1]) {
          const joint = now.road.joints[end];
          if (!joint?.road || joint.road.kind !== now.road.kind || queue.some(({ road }) => road === joint.road)) continue;
          const next = { road: joint.road, back: now, out: end, into: joint.end }; // 앞 길의 out 끝으로 나와서 into 끝으로 들어간다.
          queue.push(next);
          if (joint.road !== to.road) continue;
          const parts = [{ road: to.road, a: joint.end ? to.i : 0, b: joint.end ? to.road.points.length - 2 : to.i }];
          for (let each = next; each.back; each = each.back) {
            const { road, back } = each.back;
            const last = road.points.length - 2;
            parts.unshift(back ? { road, a: 0, b: last } : { road, a: each.out ? from.i : 0, b: each.out ? last : from.i });
          }
          return parts;
        }
      }
      return null;
    },
    openAt, // 그 길의 끝(end: 뒤쪽이면 1)이 아무것과도 이어지지 않았는지
    // at에서 far 안에 있는, 아무것과도 이어지지 않은 길 끝 { road, end 뒤쪽 끝이면 1, point, next 그 앞의 자리 }. fits(길), from: 이 자리에서 세 걸음 안의 끝은 뺀다.
    tipBy(at, far, fits, from = null) {
      let best = null;
      list.filter(fits).forEach((road) => [0, 1].forEach((end) => {
        const [point, next] = end ? [road.points.at(-1), road.points.at(-2)] : road.points;
        const distance = point.distanceTo(at);
        if (distance > Math.min(far / RADIUS, best?.distance ?? Infinity) || (from && point.distanceToSquared(from) < squared(3 * BODY))) return;
        if (openAt(road, end)) best = { road, end, point, next, distance };
      }));
      return best;
    },
    // at에서 far 안에 있는, 터널이나 다리로 들어가는 자리. 없으면 null
    mouthBy: (at, far) => ties.flatMap(({ points }) => [points[0], points.at(-1)]).filter((point) => point.distanceTo(at) * RADIUS < far).sort((a, b) => a.distanceToSquared(at) - b.distanceToSquared(at))[0] || null,
    // at에서 가장 가까운 길 위의 자리 { road, i 몇 번째 토막, point, way 길이 가는 쪽 }. reach(길의 종류의 값과 길): 사람 키의 몇 배 안에 있는 길만
    footOf(at, fits, reach = null) {
      let best = null;
      let least = Infinity;
      list.forEach((road) => {
        if (!fits(road)) return;
        const { points } = road;
        const most = Math.min(reach ? squared(reach(road) * BODY) : Infinity, least);
        if (points[0].distanceToSquared(at) > (Math.sqrt(most) + (points.length * 1.2 * BODY) / RADIUS) ** 2) return; // 한참 먼 길
        for (let i = 0; i < points.length - 1; i += 1) {
          along.subVectors(points[i + 1], points[i]);
          const k = clamp01(spot.subVectors(at, points[i]).dot(along) / (along.lengthSq() || 1));
          const distance = spot.copy(points[i]).addScaledVector(along, k).distanceToSquared(at);
          if (distance < most && distance < least) [best, least] = [{ road, i, k }, distance];
        }
      });
      if (!best) return null;
      const [a, b] = best.road.points.slice(best.i);
      return { ...best, point: a.clone().lerp(b, best.k).normalize(), way: b.clone().sub(a).normalize() };
    },
    // 길의 한쪽 끝(end: 뒤쪽이면 1)에서 many 토막을 걷어낸다. 짧아진 길을 준다. 남는 것이 없으면 null
    clip(road, end, many) {
      const { no, kind, points, cut } = road;
      remove(road);
      if (points.length - many < 2) return null;
      return add({ no, kind, points: end ? points.slice(0, points.length - many) : points.slice(many), cut: cut + (end ? 0 : many) });
    },
    // 놓을 길이나 걷어낼 길을 미리 보여준다. parts: [{ kind, points, tone(GLASS의 이름) }]. 비었으면 지운다.
    sketch(parts = []) {
      Object.values(ghosts).forEach((ghost) => ghost.list.forEach((mesh) => { mesh.visible = false; }));
      parts.filter(({ points }) => points.length > 1).forEach(({ kind, points, tone }) => {
        const { look, list: meshes } = ghosts[tone];
        let mesh = meshes.find(({ visible }) => !visible);
        if (!mesh) meshes.push(mesh = Object.assign(sheetOf(paving.blank(), look), { receiveShadow: false }));
        const mates = new Set(list.filter((road) => road.kind !== 'rail' && !(WAYS[road.kind].wide < WAYS[kind].wide) && points.some((at, i) => (i < 2 || i > points.length - 3) && road.points.some((b) => b.distanceToSquared(at) < squared(WAYS[road.kind].wide + 2 * BODY)))));
        reshape(mesh, paving.shapeOf({ no: 3, kind, points, cut: 0, mates }));
        mesh.visible = true;
      });
    },
    // i번째부터 many 토막을 걷어낸다. 양쪽에 남은 길은 번호가 같은 두 길이 된다.
    cut(road, i, many = 1) {
      const { no, kind, points, cut } = road;
      remove(road);
      if (i > 0) add({ no, kind, points: points.slice(0, i + 1), cut });
      if (i + many < points.length - 1) add({ no, kind, points: points.slice(i + many), cut: cut + i + many });
    },
    clear() {
      list.forEach(({ mesh }) => {
        scene.remove(mesh);
        mesh.geometry.dispose();
      });
      list.length = 0;
      worn.clear();
      ties.forEach(({ mates }) => mates.clear());
      regroup();
    },
    // lines: 터널이나 다리마다 지나는 자리들. 같은 이름(by)으로 앞에 이은 것은 지우고 새로 잇는다.
    tie(lines, by = 'tunnel') {
      const olds = ties.filter((each) => each.by === by);
      every().forEach(({ mates }) => olds.forEach((old) => mates.delete(old)));
      const fresh = lines.map((points) => ({ no: 0, by, points, mates: new Set(), groups: {} }));
      ties = [...ties.filter((each) => each.by !== by), ...fresh];
      fresh.forEach((each) => join(each, each.points));
      regroup();
    },
    near,
    pieceAt,
    // 그 자리에 깔린 길의 종류. 겹쳤으면 빠른 길을 준다. 없으면 ''
    under: (at) => ['boulevard', 'avenue', 'street', 'path', 'rail'].find((kind) => near(at, WAYS[kind].on, (road) => road.kind === kind)) || '',
    news: () => version, // 길이 달라질 때마다 바뀌는 번호
    groupsBy,
    // 두 건물이 길로 이어졌는지. net: 어느 갈래의 길로(NETS)
    linked(a, b, net = 'walk') {
      const groups = groupsBy(b, net);
      return [...groupsBy(a, net)].some((group) => groups.has(group));
    },
    route,
    smooth: paving.smooth, // 그린 길과 똑같이 부드럽게 이은 자리들
    lanesAt: paving.lanesAt, // route가 준 자리가 몇 차선 길 위인지
    // route가 준 자리들을 차도에서는 길 가장자리로 옮긴다. 이웃은 차로가 아니라 길가로 걷는다.
    aside(path) {
      return path.map((point, i) => {
        const wide = Object.values(WAYS).find(({ lanes }) => lanes && lanes === paving.lanesAt(point))?.wide;
        if (!wide || path.length < 2) return point;
        along.subVectors(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)]);
        return point.clone().addScaledVector(side.crossVectors(along, point).normalize(), (wide - 0.12 * BODY) / RADIUS).normalize();
      });
    },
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
      worn.forEach((road) => reshape(road.mesh, paving.shapeOf(road)));
      const [next] = [...later].filter((road) => list.includes(road) && !worn.has(road));
      if (next) reshape(next.mesh, paving.shapeOf(next));
      [...later].forEach((road) => { if (road === next || worn.has(road) || !list.includes(road)) later.delete(road); });
      worn.clear();
      uniforms.uWide.value = (Math.max(1, (away / HOME_LOOK.grow) ** HOME_LOOK.power) - 1) * ROAD.far;
      lamps.visible = lamps.count > 0 && away < HOME_LOOK.grow * 3;
    },
  };
}
