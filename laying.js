// 시작할 곳과 끝날 곳 사이에 놓일 길 정하기: 어디서 갈라져 나올지, 어디에 붙일지, 모서리를 얼마나 둥글릴지, 막히면 어디로 돌아갈지
// 누른 대로 곧게 놓고 모서리만 둥글게 돌린다. 길의 끝에서 시작하면 그 끝에서 이어지고, 길의 옆에서 시작하면 거기서 갈라진다.
// 누르고 끌고 재료를 쓰는 일은 life.js의 '길 놓기'에, 길을 그리는 일은 paving.js에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리는 사람 키의 몇 배
const LAYING = {
  tip: 2.6, // 누른 자리가 끊긴 길 끝에서 이 안이면 거기에 붙인다.
  side: 0.9, // 누른 자리가 다른 길의 가장자리에서 이 안이면 그 옆구리에 붙인다.
  hook: 4.5, // 길 끝에서 이만큼 안쪽의 옆을 누르면 갈라지지 않고 끝을 당겨서 모퉁이를 만든다.
  square: 1.1, // 이보다 많이 꺾이면(라디안) 반듯한 직각으로 꺾는다.
  behind: 1.85, // 시작하는 길 끝에서 이보다 뒤쪽(라디안)을 누르면 그 끝이 아니라 가장 가까운 데서 갈라진다.
  neat: 1.3, // 곧은 앞에서 이만큼 벗어난 데를 누르면 그냥 곧게 깐다.
  least: 1.4, // 길 가장자리에서 이만큼은 떨어진 데를 눌러야 갈라진다.
  far: 120, // 한 번에 놓을 수 있는 거리
  grid: 1.1, // 멀리 돌아가는 길은 땅을 이만한 칸으로 나눠서 찾는다.
  wander: 50, // 곧은 길에서 이만큼 멀리까지 돌아가 본다.
  bend: { path: 1.3, street: 3.2, avenue: 4.8, boulevard: 8, rail: 7 }, // 모서리의 반지름
  view: 32, // 길을 놓는 동안 적어도 이만큼 물러나서 본다.
  tilt: 56, // 길을 놓는 동안 내려다보는 각도
  slack: 20, // 멀리서 볼 때는 누른 데가 이만큼(화면의 점) 빗나가도 길 끝과 길에 붙는다.
  grab: [16, 28], // 끝의 손잡이를 잡을 수 있는 거리(화면의 점). 마우스, 손가락
  pace: 46, // 1초에 몇 토막씩 놓이는지
  long: 2.2, // 아무리 길어도 이 시간(초) 안에 다 놓인다.
};

// openFor(종류, 자리): 그 자리에 길이 들어가는지, dry(자리, 종류): 길을 깔 수 있는 땅인지, wallsBy(자리, 거리, 종류, 살피기): 길을 막는 것들
// 돌려주는 것: { courseTo(종류, 시작할 곳, 끝날 곳, 지나갈 곳) }
function buildLaying({ roads, openFor, dry, wallsBy }) {
  const SPAN = RADIUS / BODY;
  const keys = (a, b) => a.distanceTo(b) * SPAN;
  const level = (way, up) => way.addScaledVector(up, -way.dot(up)).normalize();
  const toward = (from, to) => level(new THREE.Vector3().subVectors(to, from), from);
  const ahead = (from, way, far) => from.clone().addScaledVector(way, far / SPAN).normalize();
  const wideOf = (kind) => WAYS[kind].wide / BODY;
  const sideways = (from, way) => new THREE.Vector3().crossVectors(from, way).normalize();
  // from에서 way를 앞으로 보고 적은 자리 [앞으로, 옆으로]
  function flat(from, way, point) {
    const k = SPAN / point.dot(from);
    return [point.dot(way) * k, point.dot(sideways(from, way)) * k];
  }
  const placeOf = (from, way, [x, y]) => ahead(from, way, x).addScaledVector(sideways(from, way), y / SPAN).normalize();

  let kindNow = 'street';
  const ground = { radius: RADIUS, dry: (up) => dry(up, kindNow), walls: (up, far, visit) => wallsBy(up, far, kindNow, visit) };
  const far = { ...ground, far: LAYING.far + 10, most: 200000, wander: LAYING.wander };
  const near = buildPaths(ground); // 건물 사이를 누비는 짧은 길
  const wides = [buildPaths({ ...far, cell: LAYING.grid }), buildPaths({ ...far, room: 0 })]; // 산과 바다를 돌아가는 먼 길. 성기게 찾아보고, 없으면 좁은 틈까지 촘촘히 찾는다.

  // 모서리들을 곧게 잇고 꺾이는 데만 둥글게 편 자리들. 둘째 자리는 첫 모서리에서 휘기 시작하는 자리다.
  function roundOf(corners, radius) {
    const last = corners.length - 1;
    const line = [corners[0]];
    for (let i = 1; i < last; i += 1) {
      const [a, b, c] = corners.slice(i - 1, i + 2);
      const [back, fore] = [toward(b, a), toward(b, c)];
      const angle = Math.PI - Math.acos(Math.min(Math.max(back.dot(fore), -1), 1)); // 얼마나 꺾이는지
      if (angle < 0.03) {
        line.push(b);
        continue;
      }
      const half = Math.tan(Math.min(angle, 2.8) / 2);
      const long = Math.min(radius * half, keys(a, b) * (i === 1 ? 1 : 0.5), keys(b, c) * (i === last - 1 ? 0.95 : 0.5)); // 이웃한 모서리와 길이를 나눠 쓴다.
      if (long < 0.05) {
        line.push(b);
        continue;
      }
      const r = long / half;
      const heart = ahead(b, back.clone().add(fore).normalize(), r / Math.cos(angle / 2));
      const [from, to] = [back, fore].map((way) => ahead(b, way, long).sub(heart));
      const many = Math.max(Math.ceil(r * angle * 2), 4);
      for (let k = 0; k <= many; k += 1) line.push(heart.clone().addScaledVector(from, Math.sin((1 - k / many) * angle) / Math.sin(angle)).addScaledVector(to, Math.sin((k / many) * angle) / Math.sin(angle)).normalize());
    }
    line.push(corners[last]);
    return line;
  }
  // 줄을 한 걸음 간격으로 나눈다. 첫 자리는 뺀다.
  function stepsOf(line) {
    const sums = [0];
    for (let i = 1; i < line.length; i += 1) sums.push(sums[i - 1] + keys(line[i], line[i - 1]));
    const long = sums.at(-1);
    const many = Math.max(Math.round(long), 1);
    let j = 1;
    return Array.from({ length: many }, (_, i) => {
      const s = (long * (i + 1)) / many;
      while (j < line.length - 1 && sums[j] < s) j += 1;
      return i === many - 1 ? line.at(-1).clone() : new THREE.Vector3().lerpVectors(line[j - 1], line[j], (s - sums[j - 1]) / (sums[j] - sums[j - 1] || 1)).normalize();
    });
  }

  // 어디서 놓기 시작할지. pen: { last 시작할 곳, set 사람이 골랐는지(아니면 방금 놓은 길의 끝이다) }
  // { at 시작하는 자리, way 깔아온 쪽(새로 시작하거나 갈라지면 없다), side 갈라져 나올 길, road와 end 이어 깔 길과 그 끝, tail 끝에서부터 곧게 뒤로 이어진 자리들, drop 걷어낼 끝의 토막 수(모두면 자리 수만큼) }
  function rootOf(kind, pen, up) {
    const here = roads.list.filter((road) => familyOf(road.kind) === familyOf(kind) && road.points.some((point) => keys(point, pen.last) < 0.8));
    if (!here.length) return { at: pen.last.clone() };
    const mine = new Set(here.flatMap((road) => roads.chain(road)));
    // 길 끝의 앞이나 옆을 눌렀으면 그 끝에서 이어 놓고, 뒤쪽을 눌렀으면 가장 가까운 데서 갈라진다.
    const [tip] = here.flatMap((road) => [0, 1].filter((end) => keys(road.points[end ? road.points.length - 1 : 0], pen.last) < 0.1 && roads.openAt(road, end)).map((end) => ({ road, end })));
    if (tip) {
      const list = tip.end ? tip.road.points.slice(-2).reverse() : tip.road.points.slice(0, 2);
      const [x, y] = flat(list[0], level(toward(list[1], list[0]), list[0]), up);
      if (Math.atan2(Math.abs(y), x) < LAYING.behind) return endOf(kind, tip.road, tip.end, up);
    }
    let foot = roads.footOf(up, (road) => mine.has(road));
    if (pen.set) {
      // 길의 옆구리를 골라서 시작했으면 바로 거기서 갈라진다. 길을 따라가는 쪽을 눌렀으면 가장 가까운 데서 갈라진다. 이어진 길끼리 지름길을 놓는 것이면 그대로 둔다.
      const from = roads.footOf(pen.last, (road) => here.includes(road));
      if (keys(foot.point, up) < 3 || Math.abs(level(from.way.clone(), from.point).dot(toward(from.point, up))) < 0.8) return { at: from.point, side: from.road };
    }
    const gapsOf = ({ road: { points }, i, point }) => {
      const sum = (from, to) => points.slice(from, to).reduce((all, each, j) => all + keys(each, points[from + j + 1]), 0);
      return [sum(0, i) + keys(points[i], point), sum(i + 1, points.length - 1) + keys(points[i + 1], point)];
    };
    let gaps = gapsOf(foot);
    // 큰길에 닿은 끝 너머를 눌렀으면 그 큰길에서 갈라진다.
    const main = [0, 1].map((end) => gaps[end] < 0.6 && !roads.openAt(foot.road, end) && foot.road.joints[end].side).find(Boolean);
    if (main) {
      roads.chain(main).forEach((road) => mine.add(road));
      foot = roads.footOf(up, (road) => mine.has(road) && road !== foot.road);
      gaps = gapsOf(foot);
    }
    const [end] = [0, 1].filter((each) => gaps[each] < LAYING.hook && roads.openAt(foot.road, each)).sort((a, b) => gaps[a] - gaps[b]);
    // 다른 종류의 길은 끝을 당길 수 없으니 그 옆에서 갈라진다.
    const apart = end !== undefined && foot.road.kind !== kind && gaps[end] > wideOf(kind) + 0.3;
    return end === undefined || apart ? { at: foot.point, side: foot.road } : endOf(kind, foot.road, end, up);
  }
  // 길의 끝에서 이어 깔 때
  function endOf(kind, road, end, up) {
    let list = end ? road.points.slice().reverse() : road.points.slice(); // 끝에서부터
    let [at, way, drop] = [list[0].clone(), toward(list[1], list[0]), 0];
    way = level(way, at);
    const same = road.kind === kind;
    // 너무 짧게 깐 길은 둥글게 꺾을 자리가 없다. 걷어내고 처음 자리에서 곧게 다시 깐다.
    if (same && roads.openAt(road, 1 - end) && list.reduce((sum, point, j) => sum + (j ? keys(point, list[j - 1]) : 0), 0) < LAYING.bend[kind] * 0.8) return { at: list.at(-1).clone(), road, end, drop: list.length };
    const foot = roads.footOf(up, (each) => each === road);
    const { i, point } = foot;
    const pieces = end ? list.length - 1 - i : i + 1;
    if (same && list.length - pieces > 1 && keys(point, at) > 0.3 && keys(point, at) < LAYING.hook && pieces < LAYING.hook + 2) {
      // 끝보다 안쪽의 옆을 눌렀다. 거기까지 당겨서 꺾는다.
      [at, drop] = [point, pieces];
      list = list.slice(pieces);
      way = level(foot.way.clone().multiplyScalar(end ? 1 : -1), at);
    }
    const tail = [list[0]];
    if (same) {
      for (let j = 1; j < list.length - 1 && keys(list[j], at) < 16; j += 1) {
        const [x, y] = flat(at, way, list[j]);
        if (Math.abs(y) > 0.05 - x * 0.02) break;
        tail.push(list[j]);
      }
    }
    return { at, way, road, end, tail, drop };
  }
  // 시작하는 자리에서 모서리들을 지나 깔릴 자리들 { points, from 깔기 시작하는 자리, drop 먼저 걷어낼 토막 수 }
  function bendBy(root, corners, radius) {
    const { at, way, tail, drop = 0 } = root;
    if (!way) return { points: stepsOf(roundOf([at, ...corners], radius)), from: at, drop };
    const back = tail.at(-1);
    const [x, y] = flat(at, way, corners[0]);
    const all = [back, ...(x > 0 && Math.abs(y) < 0.05 ? [] : [at]), ...corners].filter((each, i, list) => !i || keys(each, list[i - 1]) > 0.02);
    const line = roundOf(all, radius);
    const lead = keys(back, line[1]); // 여기서부터 휜다. 그보다 앞까지 깔린 끝은 걷어낸다.
    let gone = 0;
    while (gone < tail.length - 1 && keys(back, tail[gone]) > lead - 0.3) gone += 1;
    if (keys(back, tail[0]) <= lead) gone = 0;
    const from = tail[gone].clone();
    const rest = line.slice(1);
    if (rest.length > 1 && keys(rest[0], from) < 0.3) rest.shift();
    return { points: stepsOf([from, ...rest]), from, drop: drop + gone };
  }
  // 막히면 돌아갈 모서리들. 끝까지 못 가면 null. quick: 오래 걸리는 먼 길은 찾지 않는다.
  function aroundTo(from, to, kind, quick) {
    kindNow = kind;
    for (const finder of [...(keys(from, to) < PATHS.far ? [near] : []), ...(quick ? [] : wides)]) {
      const corners = finder.find(from, to, 0.6);
      if (corners.length && keys(corners.at(-1), to) < 1.6) return [...corners.slice(0, -1), to];
    }
    return null;
  }
  // 칸을 따라 찾은 길이라 조금씩 꺾인다. 곧게 건너뛸 수 있는 모서리는 뺀다.
  function tighten(from, corners, kind) {
    const all = [from, ...corners];
    const clear = (a, b) => {
      const far = keys(a, b);
      const way = toward(a, b);
      const aside = sideways(a, way);
      for (let s = 0.7; s < far; s += 0.9) {
        const at = ahead(a, way, s);
        // 모서리를 둥글리면 조금 안쪽으로 들어가니 양옆도 본다.
        if (![0, 0.6, -0.6].every((t) => openFor(kind, at.clone().addScaledVector(aside, t / SPAN).normalize()))) return false;
      }
      return true;
    };
    const kept = [];
    for (let i = 0; i < all.length - 1;) {
      let next = all.length - 1;
      while (next > i + 1 && !clear(all[i], all[next])) next -= 1;
      kept.push(all[next]);
      i = next;
    }
    return kept;
  }

  // 시작할 곳(pen)에서 up까지 놓을 길. via: 사이에 지나갈 곳, quick: 마우스를 올려만 둔 것이라 오래 걸리는 것은 찾지 않는다. 놓을 것이 없으면(벌써 길이 있거나 너무 가까우면) null, 막혀서 못 놓으면 { blocked: true }
  // { steps 놓을 자리들 { at, from 있으면 거기서 새 길로 시작한다 }, line 미리 보여줄 자리들, at 시작하는 자리, to 끝나는 자리, from, drop, road와 end 이어 놓을 길, joins 다른 길에 붙는지 }
  function courseTo(kind, pen, up, via = null, quick = false) {
    const { meets } = WAYS[kind];
    const [wide, bend] = [wideOf(kind), LAYING.bend[kind]];
    const kin = (road) => familyOf(road.kind) === familyOf(kind);
    const root = rootOf(kind, pen, up);
    let to = up.clone();
    if (keys(root.at, to) > LAYING.far) to = ahead(root.at, toward(root.at, to), LAYING.far);

    // 끊긴 길 끝 가까이를 눌렀으면 그 끝에, 다른 길을 눌렀으면 그 옆구리에 붙인다.
    const tip = roads.tipBy(to, LAYING.tip * BODY, kin, root.at);
    const met = !tip && roads.footOf(to, (road) => meets.includes(road.kind) && road !== root.road, ({ kind: name }) => wideOf(name) + LAYING.side);
    if (tip) to = tip.point.clone();
    else if (met) {
      // 되도록 곧은 앞이나 직각으로 만나는 자리에 붙인다.
      const { points } = met.road;
      const hits = root.way && !via ? points.slice(1).flatMap((point, i) => {
        const [[x0, y0], [x1, y1]] = [flat(root.at, root.way, points[i]), flat(root.at, root.way, point)];
        return y0 * y1 <= 0 && Math.max(x0, x1) > 1 ? [points[i].clone().lerp(point, y0 / (y0 - y1 || 1)).normalize()] : [];
      }) : [];
      const square = roads.footOf(via || root.at, (road) => road === met.road).point;
      to = [...hits, square].find((point) => keys(point, up) < 4) || met.point;
    }
    const fixed = Boolean(tip || met);
    const gap = keys(root.at, to);
    if (gap < (root.side ? wideOf(root.side.kind) : 0) + (root.side ? LAYING.least : 1.2)) return null;
    let [x, y] = root.way ? flat(root.at, root.way, to) : [0, 0];
    if (root.way && x < 1 && Math.abs(y) < wide + LAYING.least) return null;
    if (root.way && !fixed && !via && x > 0 && (Math.abs(y) < LAYING.neat || Math.abs(Math.atan2(y, x)) < 0.1)) {
      y = 0;
      to = ahead(root.at, root.way, x);
    }
    // 건물 앞을 눌렀으면 길이 들어갈 수 있는 데까지만 깐다.
    if (!fixed) {
      const way = toward(to, via || (y && Math.abs(Math.atan2(y, x)) > LAYING.square ? placeOf(root.at, root.way, [x, 0]) : root.at));
      for (let i = 0; i < wide + 4 && !openFor(kind, to); i += 1) to = ahead(to, way, 1);
      if (!openFor(kind, to) || keys(root.at, to) < 1.2) return { blocked: true };
      if (root.way) [x, y] = flat(root.at, root.way, to);
    }

    // 깔아볼 모양들. 앞의 것부터 막히지 않은 것을 고른다.
    const tries = [];
    if (via) tries.push([via, to]);
    else if (root.way) {
      const place = (a, b) => placeOf(root.at, root.way, [a, b]);
      const angle = Math.atan2(Math.abs(y), x);
      const corner = place(x, 0);
      if (tip && Math.abs(y) > LAYING.neat) {
        // 끊긴 끝과 끝: 두 끝을 곧게 늘려서 만나는 데서 꺾거나, 나란히 어긋났으면 비스듬히 잇는다.
        const [px, py] = flat(root.at, root.way, ahead(to, toward(tip.next, to), 1));
        const [ox, oy] = [px - x, py - y];
        const b = -y / oy;
        const a = x + b * ox;
        if (Math.abs(oy) > 0.25 && b > 0.5 && a > 0.5 && Math.max(a, b) < gap * 1.8) tries.push([place(a, 0), to]);
        else if (ox < -0.9 && x > 6) tries.push([place(x * 0.25, 0), place(x * 0.75, y), to]);
      }
      if (angle < 0.02) tries.push([to]);
      else if (angle > LAYING.square) tries.push(x > 0.3 ? [corner, to] : [to]);
      else tries.push([to], [corner, to]);
      if (x > 1.5 && Math.abs(y) > 1.5) tries.push([place(0, y), to]);
    } else tries.push([to]);
    const near = (root.side && wideOf(root.side.kind) + 0.3) || (root.way ? 1.6 : wide + 2); // 시작하는 자리에서 이만큼은 막혔는지 보지 않는다.
    const free = ({ points }) => points.every((at, i) => keys(at, root.at) < near || (fixed && i > points.length - 3) || openFor(kind, at));
    const planOf = (corners, sizes) => {
      for (const size of sizes) {
        const plan = bendBy(root, corners, bend * size);
        if (free(plan)) return plan;
      }
      return null;
    };
    let plan = null;
    for (let i = 0; i < tries.length && !plan; i += 1) plan = planOf(tries[i], [1, 0.6]);
    if (!plan) {
      const legs = [root.at, ...(via ? [via] : []), to];
      const around = legs.slice(1).map((each, i) => aroundTo(legs[i], each, kind, quick));
      const sizes = [1, 0.6, 0.3, 0.1];
      if (around.every(Boolean)) plan = planOf(around.flatMap((corners, i) => tighten(legs[i], corners, kind)), sizes) || planOf(around.flat(), sizes);
    }
    if (!plan) return { blocked: true };

    // 이미 깔린 길과 나란히 겹치는 데는 깔지 않는다. 가로지르는 데는 그대로 깔면 네거리가 된다.
    const { points, from, drop } = plan;
    const steps = points.map((at) => ({ at }));
    const over = points.map((at, i) => {
      const way = toward(i ? points[i - 1] : from, at);
      const foot = roads.footOf(at, (road) => meets.includes(road.kind), ({ kind: name }) => wideOf(name) * 0.95);
      return foot && Math.abs(level(foot.way, at).dot(way)) > 0.85 ? foot.road : null;
    });
    if (over.filter(Boolean).length > points.length * 0.7) return null; // 거의 다 벌써 깔린 길 위다.
    // 갈라져 나오고 붙는 데는 겹쳐야 매끄럽게 이어진다.
    const meeting = (road, i) => (keys(points[i], root.at) < wide * 2 + 3 && [root.road, root.side].includes(road)) || (fixed && keys(points[i], to) < wide * 2 + 3 && [tip?.road, met?.road].includes(road));
    const beside = over.map((road, i) => Boolean(road) && !meeting(road, i));
    for (let a = 0; a < beside.length; a += 1) {
      if (!beside[a]) continue;
      let b = a;
      while (beside[b + 1]) b += 1;
      if (b - a > 1) {
        for (let i = a + 1; i <= b; i += 1) steps[i].skip = true;
        if (steps[b + 1]) steps[b + 1].from = points[b];
      }
      a = b;
    }
    // 건물에 붙어 서서 시작했으면 조금 떨어진 데부터 깐다.
    if (!root.way && !root.side) {
      for (let i = 0; i < steps.length - 1 && keys(points[i], root.at) < near && !openFor(kind, points[i]); i += 1) {
        steps[i].skip = true;
        steps[i + 1].from = points[i];
      }
    }
    const left = steps.filter(({ skip }) => !skip);
    return left.length ? { steps: left, at: root.at, to, from, drop, line: [from, ...points], road: root.road, end: root.end, joins: fixed } : null;
  }

  return { courseTo };
}
