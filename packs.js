// 짐말: 마구간에서 쉬는 말이 등에 짐을 지고 다른 마구간까지 걸어간다. 차고를 짓기 전, 처음부터 할 수 있는 짐 나르기다.
//
// 보내는 법은 차고(haul.js)와 똑같다. 마구간마다 가까운 창고를 맡고, 이쪽 창고의 물건을 저쪽 마구간이 맡은 창고에 넣는다. 이름은 건물의 label, 보낼 것은 sends에 있다.
// 다른 것은 셋이다: 길이 없어도 땅으로 이어져 있으면 걸어가고(산과 바다는 돌아간다), 조금씩만 나르고, 쉬는 말이 많을수록 많이 나른다.
// 재료가 정말로 옮겨지는 셈은 town.js의 ship이 한다. 여기서는 이어졌는지, 한 달에 얼마나 옮기는지를 알려주고 걸어가는 모습을 그린다. 말이 지금 어디를 걷는지는 저장하지 않는다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리와 빠르기는 사람 키의 몇 배
const PACK = {
  carry: 5, // 말 한 마리가 한 달에 나르는 개수. 짐차는 45개다(haul.js의 HAUL).
  road: 1.8, // 도보길이나 차도로 이어져 있으면 이만큼(몇 배) 더 나른다.
  far: 300, // 길이 없을 때는 걸어서 이만큼까지만 다닌다. 한강 마을에서 다싱안링까지 갈 만하다.
  cell: 3, // 길을 찾을 때 땅을 나누는 칸
  spend: 1.5, // 길 찾는 데 한 장면에 쓰는 시간(1000분의 1초). 한꺼번에 찾으면 멈칫한다.
  speed: 3.3, // 짐을 지고 걷는 빠르기
  wait: 2.6, // 짐을 싣고 내리는 시간(초)
  see: 70, // 이만큼 가까운 말만 그린다.
  aside: 0.3, // 나무나 집을 이만큼 비켜 간다.
};

/* ---------- 짐 모형. 말의 발치가 원점, 앞이 +Z ---------- */

const PACK_MODELS = {
  // 등에 얹는 길마와 깔개
  frame(kit) {
    kit.box(0.36, 0.035, 0.5, 0, 0.935, -0.04, '#8c5a3c');
    [-1, 1].forEach((side) => kit.box(0.03, 0.2, 0.5, side * 0.2, 0.75, -0.04, '#8c5a3c'));
    [-0.22, 0.14].forEach((z) => [-1, 1].forEach((side) => kit.beam([side * 0.24, 0.86, z], [side * -0.05, 1.12, z], 0.035, '#b98a52')));
    [-1, 1].forEach((side) => kit.beam([side * 0.17, 0.95, -0.27], [side * 0.17, 0.95, 0.19], 0.032, '#a5763f'));
    [-0.17, 0.09].forEach((z) => [-1, 1].forEach((side) => kit.beam([side * 0.12, 1.02, z], [side * 0.42, 0.72, z], 0.02, '#e6d3a4')));
  },
  // 옆구리 양쪽에 묶은 통나무
  logs(kit) {
    [-1, 1].forEach((side) => [[0.3, 0.7], [0.4, 0.78], [0.29, 0.83], [0.4, 0.63]].forEach(([x, y], i) => {
      const long = 0.72 + (i % 2) * 0.08;
      kit.add(new THREE.CylinderGeometry(0.056, 0.056, long, 8).rotateX(Math.PI / 2).toNonIndexed(), i % 2 ? '#8a5a34' : '#9a683c', side * x, y, -0.03);
      [-1, 1].forEach((end) => kit.add(new THREE.CylinderGeometry(0.047, 0.047, 0.012, 8).rotateX(Math.PI / 2).toNonIndexed(), '#dcb47c', side * x, y, -0.03 + end * (long / 2 + 0.004)));
    }));
  },
  // 물건의 색이 입혀지는 것: 바구니에 담긴 돌과 광석
  heap(kit) {
    [-1, 1].forEach((side) => [[0.33, 0.88, -0.14, 0.11], [0.36, 0.9, 0.05, 0.12], [0.31, 0.95, -0.04, 0.09]].forEach(([x, y, z, r], i) => kit.add(new THREE.IcosahedronGeometry(r, 0).rotateY(i * 1.3), '#ffffff', side * x, y, z)));
  },
  baskets(kit) {
    [-1, 1].forEach((side) => {
      kit.box(0.24, 0.27, 0.44, side * 0.34, 0.58, -0.04, '#b98a4c');
      [0.62, 0.72, 0.82].forEach((y) => kit.box(0.26, 0.025, 0.46, side * 0.34, y, -0.04, '#8f6430'));
    });
  },
  // 물건의 색이 입혀지는 것: 나무 상자
  crates(kit) {
    [-1, 1].forEach((side) => kit.box(0.24, 0.34, 0.46, side * 0.34, 0.58, -0.04, '#ffffff'));
  },
  ropes(kit) {
    [-1, 1].forEach((side) => [-0.18, 0.1].forEach((z) => kit.box(0.26, 0.36, 0.035, side * 0.34, 0.57, z, '#6d4a28')));
  },
};

/* ---------- 걸어갈 길 ---------- */

// 땅으로 이어진 길을 칸으로 나눠 조금씩 찾는다. open(자리): 말이 다닐 만한 땅인지, dry(자리): 바다가 아닌지
// 돌려주는 것: { step(언제까지) 다 찾았으면 참, points 지나는 자리들. 갈 수 없으면 null }
function seekLand(from, to, open, dry) {
  const span = RADIUS / BODY;
  const middle = from.clone().add(to).normalize();
  const east = new THREE.Vector3(0, 1, 0).cross(middle).normalize();
  const north = middle.clone().cross(east);
  const wide = PACK.cell / span;
  const indexOf = (up) => [east, north].map((axis) => Math.round(up.dot(axis) / up.dot(middle) / wide));
  const cells = new Map();
  const [start, end] = [indexOf(from), indexOf(to)];
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  function cellAt(x, y) {
    const key = (x + 512) * 1024 + y + 512;
    if (!cells.has(key)) {
      const at = [x, y];
      const ends = (same(at, start) && from) || (same(at, end) && to);
      const up = ends ? ends.clone() : middle.clone().addScaledVector(east, x * wide).addScaledVector(north, y * wide).normalize();
      cells.set(key, { key, x, y, up, open: Boolean(ends) || open(up), cost: Infinity, back: null, done: false });
    }
    return cells.get(key);
  }
  const [first, last] = [cellAt(...start), cellAt(...end)];
  const heap = buildHeap();
  first.cost = 0;
  heap.push(first, 0);
  const probe = new THREE.Vector3();
  const clear = (a, b, gap = 1) => {
    const many = Math.ceil((a.distanceTo(b) * span) / gap);
    for (let i = 1; i < many; i += 1) if (!open(probe.lerpVectors(a, b, i / many).normalize())) return false;
    return true;
  };
  // 칸을 따라간 길을 곧게 펴고, 꺾이는 데를 둥글린다.
  function smooth(cell) {
    const path = [];
    for (let each = cell; each; each = each.back) path.unshift(each.up);
    const bends = [path[0]];
    for (let i = 0; i < path.length - 1;) {
      let next = i + 1;
      while (next < path.length - 1 && next - i < 14 && clear(path[i], path[next + 1])) next += 1;
      bends.push(path[next]);
      i = next;
    }
    let points = [bends[0]];
    bends.slice(1).forEach((up, i) => {
      const many = Math.max(Math.round((up.distanceTo(bends[i]) * span) / 0.8), 1);
      for (let k = 1; k <= many; k += 1) points.push(new THREE.Vector3().lerpVectors(bends[i], up, k / many).normalize());
    });
    for (let turn = 0; turn < 5; turn += 1) points = points.map((up, i) => (i && i < points.length - 1 ? up.clone().multiplyScalar(2).add(points[i - 1]).add(points[i + 1]).normalize() : up));
    return points;
  }
  const seek = {
    points: null,
    step(until) {
      while (heap.size()) {
        if (performance.now() > until) return false;
        const now = heap.pop();
        if (now === last) {
          seek.points = smooth(last);
          return true;
        }
        if (now.done) continue;
        now.done = true;
        for (let x = -1; x <= 1; x += 1) for (let y = -1; y <= 1; y += 1) {
          const cell = (x || y) && cellAt(now.x + x, now.y + y);
          if (!cell || cell.done || !cell.open) continue;
          const cost = now.cost + cell.up.distanceTo(now.up) * span;
          if (cost >= cell.cost || cost + cell.up.distanceTo(to) * span > PACK.far || !dry(probe.lerpVectors(now.up, cell.up, 0.5).normalize())) continue;
          Object.assign(cell, { cost, back: now });
          heap.push(cell, cost + cell.up.distanceTo(to) * span);
        }
      }
      return true;
    },
  };
  return seek;
}

/* ---------- 나르기 ---------- */

// gentle(자리): 동물이 다닐 만한지, wallOf(자연물이나 건물): 비켜 갈 크기, hides(자리): 산속 터널이라 안 보이는지, opens: 지금 뚫린 물길들, onDrop(마구간, 물건): 말이 짐을 내렸을 때
// 돌려주는 것: { check 다시 센다, yardsNow, yardOf(마구간), loadOn(보내는 길) 한 달에 옮기는 개수, out(말) 지금 나가 있는지, seeking 아직 길을 찾는 중인지, update, guests 지금 그릴 말들, clear }
function buildPacks({ scene, mergeGeometries, paint, heightAt, gentle, nature, homes, roads, beasts, wallOf, hides, opens, onDrop }) {
  const SPAN = RADIUS / BODY;
  const mine = (fits) => homes.list.filter((item) => item.mine && item.built === 1 && fits(item));
  const gap = (a, b) => a.up.distanceTo(b.up) * RADIUS;
  // 마구간마다 { garage 그 마구간, many 쉬는 말의 수, boxes 맡은 창고, works 가까운 일터, eats 가까이에서 꺼내 쓰는 물건, peers 걸어서 갈 수 있는 다른 마구간들, routes 보내기로 한 것 }. 차고(haul.js의 yards)와 같은 모양이다.
  let yards = [];
  let checked = '';
  let found = 0; // 길을 새로 찾을 때마다 하나씩 커진다.
  const lands = new Map(); // 두 마구간의 자리 → 땅으로 걸어가는 길 { seek 찾는 중이면, points }
  const landBy = (a, b) => {
    const key = [a, b].map(({ up }) => up.toArray().map((v) => v.toFixed(5)).join()).join('>');
    return { key, land: lands.get(key) };
  };
  // 늘 번호가 작은 마구간에서 찾는다. 그래야 가는 길과 오는 길이 같다.
  const paired = (a, b) => (a.no < b.no ? [a, b] : [b, a]);
  function reaches(a, b) {
    if (roads.linked(a, b, 'walk')) return true;
    if (gap(a, b) > PACK.far * BODY) return false;
    const [from, to] = paired(a, b);
    const { key, land } = landBy(from, to);
    if (!land) lands.set(key, { seek: seekLand(from.up, to.up, (up) => heightAt(up) > 0 && gentle(up), (up) => heightAt(up) > 0), points: null });
    return Boolean(land?.points);
  }
  function check() {
    const ways = opens().join();
    const list = mine(({ kind }) => RECIPES[kind].group === 'work');
    const key = `${roads.news()} ${homes.news()} ${found} ${ways} ${list.filter(stallsIn).map(({ herd = [], sends }) => `${herd.length}${sends ? JSON.stringify(sends) : ''}`).join('|')}`;
    if (key === checked) return;
    if (!checked.includes(` ${ways} `)) lands.clear(); // 운하가 열리면 땅길이 달라진다.
    checked = key;
    const old = new Map(yards.flatMap(({ routes }) => routes).map((route) => [route.key, route]));
    yards = list.filter(stallsIn).map((garage) => ({ garage, many: garage.herd?.length || 0, works: [], boxes: [], eats: new Set() }));
    if (!yards.length) return;
    const near = (a, b) => gap(a, b) < TOWN.near;
    list.filter(({ kind }) => RECIPES[kind].keeps).forEach((depot) => {
      const [first] = yards.filter(({ garage }) => near(garage, depot)).sort((a, b) => gap(a.garage, depot) - gap(b.garage, depot));
      first?.boxes.push(depot);
    });
    yards.forEach((yard) => {
      const { garage, works, eats } = yard;
      list.filter((item) => near(item, garage)).forEach((item) => {
        const yields = yieldsOf(item);
        if (yields && !yields.alone && (!yields.herd || item.herd?.length)) works.push(item);
        [burnsOf(item)?.item, ...Object.keys(yields?.uses || {})].filter(Boolean).forEach((id) => eats.add(id));
      });
      yard.peers = yards.filter((other) => other !== yard && reaches(garage, other.garage));
      yard.routes = !yard.many ? [] : yard.peers.flatMap((to) => (garage.sends?.[to.garage.no] || []).map((item) => {
        const name = `${garage.no}>${to.garage.no} ${item}`;
        return { part: 0, busy: 0, why: '', ...old.get(name), key: name, item, from: yard, to, paved: roads.linked(garage, to.garage, 'walk') };
      }));
    });
  }

  /* ---------- 걸어가는 모습 ---------- */

  const cars = buildCars({ scene, mergeGeometries, paint, floorOf: (up) => heightAt(up) || RADIUS }, PACK_MODELS, { frame: 40, logs: 40, heap: 40, baskets: 40, crates: 40, ropes: 40 });
  // 마구간의 말(herd에 있는 것) → { beast, at 지금 있는 마구간, to 가는 마구간, load 진 것, track, s 간 거리, wait, trip 몇 번 다녔는지, aside 비켜선 정도, body 그릴 동물 }
  const walkers = new Map();
  const doorOf = (place, i = 0) => spotBy(new THREE.Vector3(), place, [((i % 3) - 1) * 0.5, shapeOf(place).size + 0.5]);
  const [side, probe, back, front] = Array.from({ length: 4 }, () => new THREE.Vector3());
  function trackFrom(a, b, i) {
    const paved = roads.linked(a, b, 'walk') && roads.route(a.up, b.up, { net: 'walk', reach: (HOME_SIZE.stable.size + 5) * BODY, free: true });
    let points = paved?.length > 1 ? paved : null;
    if (!points) {
      const [from, to] = paired(a, b);
      points = landBy(from, to).land?.points;
      if (points && from !== a) points = [...points].reverse();
      if (points) points = points.filter((up) => [a, b].every((place) => up.distanceTo(place.up) * SPAN > shapeOf(place).size + 1)); // 문 앞에서 드나든다.
    }
    return points ? trackOf([doorOf(a, i), ...points, doorOf(b, i)]) : null;
  }
  // 나무, 바위, 집을 비켜 간다. 지나가는 자리의 옆으로 얼마나 벗어날지(사람 키의 몇 배)
  function asideOf(up, way) {
    let push = 0;
    side.crossVectors(up, way).normalize();
    nature.around(up, 0.012, (node) => {
      if (walkersFrom.has(node)) return;
      const room = (TREE_KINDS.includes(node.kind) ? (node.size / BODY) * 0.1 : wallOf(node) / BODY) + PACK.aside;
      probe.subVectors(node.up, up).multiplyScalar(SPAN);
      const [along, off] = [probe.dot(way), probe.dot(side)];
      if (Math.abs(along) >= room) return;
      const need = Math.sqrt(room * room - along * along) - Math.abs(off);
      if (need > Math.abs(push)) push = (off > 0 ? -1 : 1) * need;
    });
    return push;
  }
  let walkersFrom = new Set(); // 드나드는 마구간의 막힌 자리. 비켜 가지 않는다.
  function walk(walker, yard, i, jobs, { me, seconds, near }) {
    const { garage } = yard;
    if (!walker.track) {
      walker.wait -= seconds;
      if (near) beasts.step(walker.body, 0, 0, seconds, false);
      if (walker.wait > 0) return;
      const job = jobs.length && jobs[(i + walker.trip) % jobs.length];
      const to = walker.at === garage ? job && job.to.garage : garage;
      const track = to && trackFrom(walker.at, to, i);
      if (!track || track.long < 1) {
        Object.assign(walker, { at: garage, wait: 2 });
        return;
      }
      Object.assign(walker, { to, track, s: 0, load: to === garage ? '' : job.item, aside: 0 });
    }
    const { track, body } = walker;
    // 나와 부딪히지 않게 앞에서 기다린다.
    const ahead = near && me && probe.subVectors(me.up, body.up).multiplyScalar(SPAN).length() < 1 && probe.dot(body.way) > 0.2;
    const moved = ahead ? 0 : Math.min(PACK.speed * seconds, track.long - walker.s);
    walker.s += moved;
    if (near) beasts.step(body, moved, BEASTS.horse.stride * 0.8, seconds, false);
    if (track.long - walker.s > 0.01) return;
    if (walker.load) onDrop(walker.to, walker.load);
    if (walker.to === garage) walker.trip += 1;
    Object.assign(walker, { at: walker.to, track: null, load: '', wait: PACK.wait * (0.7 + 0.6 * scatter(walker.trip + i * 3.1)) });
  }
  // 길 위의 자리에 세우고 가는 쪽을 보게 한다.
  function stand(walker, seconds, big) {
    const { track, body } = walker;
    if (!track) return;
    const ends = Math.min(walker.s, track.long - walker.s, 1); // 문 앞에서는 비켜서지 않는다.
    track.at(back, walker.s - 0.35);
    track.at(front, walker.s + 0.35);
    track.at(body.up, walker.s);
    front.sub(back).addScaledVector(body.up, -front.dot(body.up));
    if (front.lengthSq() > 1e-14) body.way.lerp(front.normalize(), follow(6, seconds)).addScaledVector(body.up, -body.way.dot(body.up)).normalize();
    walker.aside += (asideOf(body.up, body.way) * ends - walker.aside) * follow(7, seconds);
    side.crossVectors(body.up, body.way).normalize();
    body.up.addScaledVector(side, walker.aside / SPAN).normalize();
    body.big = big;
  }
  function carry({ load, body }) {
    const [name, color] = loadOf(load);
    const k = body.big;
    cars.seat(back.copy(body.up).addScaledVector(body.way, (-0.3 * k) / SPAN).normalize().clone(), front.copy(body.up).addScaledVector(body.way, (0.3 * k) / SPAN).normalize().clone(), Math.abs(Math.sin(body.stride)) * 0.06 * body.going, k);
    cars.put('frame');
    cars.put(name, color);
    if (name === 'heap') cars.put('baskets');
    if (name === 'crates') cars.put('ropes');
  }

  let shown = []; // 이번 장면에 그릴 말들
  return {
    check,
    yardsNow: () => yards,
    yardOf: (item) => yards.find(({ garage }) => garage === item),
    loadOn: ({ from: { many }, paved }) => PACK.carry * many * (paved ? PACK.road : 1),
    // 마구간의 그 말이 지금 짐을 나르러 나가 있는지
    out: (beast) => Boolean(walkers.get(beast) && (walkers.get(beast).track || walkers.get(beast).at !== walkers.get(beast).home)),
    guests: () => shown,
    seeking: () => [...lands.values()].some(({ seek }) => seek),
    // on: 걷는 모습을 보여줄지(되감는 동안에는 아니다), away: 카메라까지의 거리
    update({ me, on, away, seconds }) {
      const until = performance.now() + PACK.spend;
      for (const land of lands.values()) {
        if (!land.seek) continue;
        if (land.seek.step(until)) {
          Object.assign(land, { points: land.seek.points, seek: null });
          found += 1;
        }
        break;
      }
      cars.clear();
      shown = [];
      if (!on) {
        cars.hide();
        walkers.clear();
        return;
      }
      const alive = new Set();
      const big = Math.max(1, (away / HOME_LOOK.grow) ** HOME_LOOK.power);
      yards.forEach((yard) => {
        const { garage, routes } = yard;
        const jobs = routes.filter(({ busy }) => busy > 0);
        (garage.herd || []).forEach((beast, i) => {
          if (!walkers.has(beast)) {
            if (!jobs.length) return;
            walkers.set(beast, { home: garage, at: garage, to: null, track: null, s: 0, load: '', trip: 0, wait: 1 + i * 2.2, aside: 0, body: { kind: 'horse', breed: beast.breed, look: beast.look, up: doorOf(garage, i), way: garage.way.clone(), stride: i * 2, going: 0, nod: 0, shown: 1, big: 1 } });
          }
          alive.add(beast);
          const walker = walkers.get(beast);
          const near = away < LIFE.reach && walker.body.up.distanceTo(me.up) * SPAN < PACK.see;
          walkersFrom = new Set([walker.at, walker.to].map((place) => place?.node).filter(Boolean));
          walk(walker, yard, i, jobs, { me, seconds, near });
          if (walker.track) {
            if (near) stand(walker, seconds, big);
            else walker.track.at(walker.body.up, walker.s);
          }
          if (!near || (!walker.track && walker.at === garage) || hides(walker.body.up)) return;
          shown.push(walker.body);
          if (walker.load) carry(walker);
        });
      });
      walkers.forEach((walker, beast) => { if (!alive.has(beast)) walkers.delete(beast); });
      cars.show();
    },
    clear() {
      walkers.clear();
      lands.clear();
      checked = '';
      shown = [];
      cars.hide();
    },
  };
}
