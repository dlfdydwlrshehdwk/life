// 길의 모양: 끊겼다 다시 이은 끝을 매끄럽게 잇기, 갈림길의 둥근 모서리와 횡단보도, 차로, 중앙분리대, 건널목
// 어디에 어떤 길이 있는지와 이어졌는지는 roads.js에 있다. 저장된 자리(points)는 건드리지 않고, 그리고 달릴 때 쓰는 가운데 줄(line)만 여기서 다듬는다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리는 사람 키의 몇 배
const PAVING = {
  tips: 2.1, // 두 길의 끝이 이보다 가까우면 매끄럽게 잇는다.
  back: 8, // 앞에 깐 길의 끝에서 이만큼 뒤에서 다시 깔았으면 남은 꼬리는 그리지 않고 잇는다.
  ease: 6, // 이음매 양쪽으로 이만큼의 자리를 부드럽게 휜다.
  row: 0.5, // 이만큼마다 한 줄씩 그린다.
  dash: 2.5, // 점선 하나와 빈칸 하나를 더한 길이
};
// 차도마다의 모습. curb: 가장자리 돌의 너비, round: 갈림길 모서리의 반지름, middle: 가운데 줄, lanes: 차로를 나누는 점선의 자리, median: 중앙분리대 너비의 절반
const TAR_LOOKS = {
  street: { curb: 0.14, round: 1, middle: 'dash', lanes: [] },
  avenue: { curb: 0.2, round: 1.4, middle: 'double', lanes: [1.08] },
  boulevard: { curb: 0.3, round: 1.9, middle: 'median', median: 0.36, lanes: [1.37, 2.37, 3.37] },
};
const familyOf = (kind) => (WAYS[kind].lanes ? 'street' : kind); // 차도는 몇 차선이든 한 갈래로 친다.

// 돌려주는 것: { courseOf 깔 길을 부드럽게 정하기, lineOf(길) 달릴 때 따라가는 자리들(points와 같은 차례), forget(길) 다시 다듬게 한다, shapeOf(길) 그릴 모양, smooth(자리들), lanesAt(자리) 그 자리의 차로 수, blank 빈 모양 }
function buildPaving({ heightAt, landOf }) {
  const [side, up, spot, edge] = Array.from({ length: 4 }, () => new THREE.Vector3());
  const colors = (...list) => list.map((color) => new THREE.Color(color));
  const SLABS = colors('#c6baa2', '#b5a98f', '#d3c8b2', '#a99d86', '#bdb3a0');
  const RIM = colors('#94815e', '#a08d68');
  const LANES = [-1, -0.8, -0.27, 0.27, 0.8, 1]; // 도보길: 가장자리 흙, 판돌 셋, 가장자리 흙
  const [TAR, CURB, GRAVEL, TIE, IRON_TOP, IRON_SIDE, GRASS, HEDGE] = [colors('#5d5f66', '#595b62', '#616369'), colors('#c3bcab', '#b4ad9c'), colors('#8f887c', '#a09889', '#7f796e', '#98907f'), colors('#6b4a30', '#7a5637', '#5f412a'), colors('#d3d8db'), colors('#77706a'), colors('#7fae55', '#76a44e'), colors('#4f8a41', '#5a9648', '#477d3b')];
  const LINE = { white: new THREE.Color('#f1ede2'), yellow: new THREE.Color('#eebf4d') };
  const SPAN = RADIUS / BODY;
  const keys = (a, b) => a.distanceTo(b) * SPAN; // 사람 키의 몇 배 떨어졌는지
  const wideOf = (kind) => WAYS[kind].wide / BODY;

  /* ---------- 가운데 줄 다듬기 ---------- */

  const tipOf = ({ points }, end, back = 0) => points[end ? points.length - 1 - back : back];
  // 그 끝에서 길 밖으로 나가는 쪽
  const outOf = (road, end, back = 0) => new THREE.Vector3().subVectors(tipOf(road, end, back), tipOf(road, end, Math.min(back + 2, road.points.length - 1))).normalize();
  // 두 길의 끝이 이어지는지. { road, end, aligned 1이면 곧게 이어진다, cut 겹쳐 깔려서 덜어낼 길이, score }
  function tieOf(road, end, other, last) {
    const [a, b] = [tipOf(road, end), tipOf(other, last)];
    const far = keys(a, b);
    if (far > PAVING.back + 1) return null;
    const [out, facing] = [outOf(road, end), outOf(other, last)];
    const aligned = -out.dot(facing);
    const over = spot.subVectors(a, b).dot(out) * SPAN; // 서로 지나쳐 겹친 길이
    const aside = Math.sqrt(Math.max(far * far - over * over, 0));
    if (aligned < -0.4) return null; // 거의 되돌아가는 것은 이은 것으로 치지 않는다.
    if (over > 0.4 && aligned > 0.5) {
      if (over > PAVING.back || aside > PAVING.tips) return null;
      return { road: other, end: last, aligned, cut: over + 1, score: aligned - far * 0.05 };
    }
    return far < PAVING.tips ? { road: other, end: last, aligned, cut: 0, score: aligned - far * 0.2 } : null;
  }
  function bestOf(road, end) {
    let best = null;
    road.mates.forEach((other) => {
      if (!other.kind || familyOf(other.kind) !== familyOf(road.kind)) return;
      [0, 1].forEach((last) => {
        const tie = tieOf(road, end, other, last);
        if (tie && tie.score > (best?.score ?? -Infinity)) best = tie;
      });
    });
    return best;
  }
  // 차도의 끝이 다른 차도의 옆구리에 닿았으면 그 길 { side 길, at 닿은 자리 }
  function sideOf(road, end) {
    if (!WAYS[road.kind].lanes) return null;
    const tip = tipOf(road, end);
    let best = null;
    let least = Infinity;
    road.mates.forEach((other) => {
      if (!other.kind || !WAYS[other.kind].lanes) return;
      for (let i = 0; i < other.points.length - 1; i += 1) {
        const [a, b] = [other.points[i], other.points[i + 1]];
        side.subVectors(b, a);
        const k = clamp01(spot.subVectors(tip, a).dot(side) / (side.lengthSq() || 1));
        const far = spot.copy(a).addScaledVector(side, k).distanceTo(tip) * SPAN;
        if (far > Math.min(least, wideOf(other.kind) + 1)) continue;
        if (Math.abs(side.normalize().dot(tip) - side.dot(spot)) * SPAN > wideOf('street') + 1) continue; // 길 끝 너머로 떨어져 있다.
        [best, least] = [{ side: other, at: spot.clone().normalize() }, far];
      }
    });
    return best;
  }
  // 두 끝이 다른 길 하나의 가운데에서 만나면 가로지르는 네거리다. 한 길로 잇지 않고 양쪽에서 갈림길로 만난다.
  function crossOf(road, end, tie) {
    const [mine, theirs] = [sideOf(road, end), sideOf(tie.road, tie.end)];
    if (!mine || mine.side === tie.road || mine.side !== theirs?.side) return null;
    // 가로지르는 길이 거기서 끝나면 네거리가 아니다. 끝이 다른 길로 곧게 이어지면 끝난 것이 아니다.
    const goesOn = (last) => {
      const next = bestOf(mine.side, last);
      return next && next.road !== road && next.road !== tie.road && next.aligned > 0.8;
    };
    return [0, 1].every((last) => keys(tipOf(mine.side, last), mine.at) > wideOf(road.kind) + 1.5 || goesOn(last)) ? mine : null;
  }
  // 길의 한쪽 끝이 무엇과 어떻게 만나는지. 서로 가장 곧게 이어지는 짝끼리만 한 길처럼 잇고, 남은 것은 갈림길이다.
  function jointOf(road, end) {
    const tie = bestOf(road, end);
    const back = tie && bestOf(tie.road, tie.end);
    if (back && back.road === road && back.end === end) return crossOf(road, end, tie) || tie;
    return sideOf(road, end);
  }
  // 이음매 둘레의 자리들. 앞의 것부터 이 길, 그다음 저쪽 길이고 { list, mine 이 길의 것이 몇 개인지 }를 준다. 어느 쪽에서 셈해도 같은 모양이 나온다.
  function seamOf(road, end, tie) {
    const trim = (one, last) => {
      const many = one.points.length;
      const cut = Math.min(Math.round(tie.cut / 2), many - 2);
      const list = Array.from({ length: Math.min(PAVING.ease, Math.max(Math.floor((many - cut) / 2), 1)) }, (_, i) => tipOf(one, last, cut + i).clone());
      return { cut, list };
    };
    const [a, b] = [trim(road, end), trim(tie.road, tie.end)];
    const heart = a.list[0].clone().add(b.list[0]).normalize();
    // 끝과 끝이 붙어 있으면 한 자리로 합친다.
    if (keys(a.list[0], b.list[0]) < 1.1) [a.list[0], b.list[0]] = [heart, heart];
    const list = [...a.list.slice().reverse(), ...(a.list[0] === b.list[0] ? b.list.slice(1) : [heart, ...b.list])];
    const middle = a.list[0] === b.list[0] ? a.list.length - 1 : a.list.length;
    const wide = Math.max(wideOf(road.kind), wideOf(tie.road.kind));
    const times = Math.round(10 * Math.max(wide / 1.2, 1));
    for (let turn = 0; turn < times; turn += 1) {
      const old = list.map((point) => point.clone());
      for (let i = 1; i < list.length - 1; i += 1) {
        const rest = Math.min(i, list.length - 1 - i);
        list[i].lerp(spot.addVectors(old[i - 1], old[i + 1]).multiplyScalar(0.5), rest > 1 ? 0.6 : 0.3).normalize();
      }
    }
    return { cut: a.cut, list, middle, merged: a.list[0] === b.list[0] };
  }
  const laneCount = new WeakMap(); // 자리 → 차로 수
  // 다듬은 가운데 줄을 길에 붙여둔다. line: points마다 하나씩, joints: [앞, 뒤]의 이음, track: 이음매 너머까지 이은 촘촘한 줄, from과 to: 그 가운데 이 길의 몫
  function trim(road) {
    if (road.line) return;
    const { points, kind } = road;
    const line = points.map((point) => point.clone());
    const joints = [0, 1].map((end) => jointOf(road, end));
    const [heads, tails] = [[], []]; // 길 앞과 뒤에 더 붙는 자리들. 앞의 것이 이음매에 가깝다.
    const skip = [0, 0];
    joints.forEach((joint, end) => {
      const more = end ? tails : heads;
      const at = (i) => (end ? points.length - 1 - i : i);
      if (joint?.road) {
        const { cut, list, middle, merged } = seamOf(road, end, joint);
        skip[end] = cut;
        const near = list.slice(0, merged ? middle + 1 : middle).reverse(); // 이 길의 것을 끝에서부터
        near.forEach((point, i) => line[at(cut + i)].copy(point));
        for (let i = 0; i < cut; i += 1) line[at(i)].copy(near[0]); // 그리지 않는 꼬리는 이음매에 모아둔다.
        more.push(...list.slice(merged ? middle + 1 : middle, middle + 4));
        joint.tail = more.length - (merged ? 0 : 1); // 이음매 너머의 자리 수
      } else if (joint) {
        if (keys(line[at(0)], joint.at) < 0.6) line[at(0)].copy(joint.at);
        else more.push(joint.at);
        joint.tail = 0;
      }
    });
    const body = line.slice(skip[0], line.length - skip[1]);
    const all = [...heads.slice().reverse(), ...body, ...tails];
    const dense = middleOf(all);
    const each = (dense.length - 1) / Math.max(all.length - 1, 1);
    const track = trackOf(dense);
    const reach = (i) => dense.slice(1, Math.round(i * each) + 1).reduce((sum, point, j) => sum + keys(point, dense[j]), 0);
    Object.assign(road, { line, joints, track, from: reach(joints[0]?.tail || 0), to: reach(all.length - 1 - (joints[1]?.tail || 0)) });
    line.forEach((point) => laneCount.set(point, WAYS[kind].lanes || 0));
  }
  // 지나는 자리들 사이를 부드럽게 이은 줄
  function middleOf(points) {
    if (points.length < 3) return points;
    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
    const many = (points.length - 1) * 2;
    return Array.from({ length: many + 1 }, (_, i) => curve.getPoint(i / many).normalize());
  }

  /* ---------- 깔 길 정하기 ---------- */

  // from에서 to까지 부드럽게 가는 자리들(한 걸음 간격, from은 뺀다). 앞에 깐 쪽으로 둥글게 돈 다음 곧게 간다.
  // way: from까지 깔아온 쪽(없으면 어느 쪽으로든 나간다), aside: from이 다른 길의 옆구리면 그 길의 방향, into: to에 닿을 때의 방향(없으면 아무렇게나), fixed: to를 옮기면 안 되는지
  // 돌려주는 것: { points, fresh 너무 많이 꺾여서 새 길로 시작해야 하는지 }
  const NEAT = { aside: 1.3, angle: 0.06, most: 1.9 }; // 이만큼(키나 라디안) 안쪽으로 벗어났으면 반듯하게 맞춘다. most: 이보다 많이 돌아서면 꺾는다.
  function courseOf(kind, { from, way, aside, to, into, fixed }) {
    const { turn = 0 } = WAYS[kind];
    const toward = (point) => new THREE.Vector3().subVectors(point, from).addScaledVector(from, -point.dot(from) + 1);
    const level = (each) => each.addScaledVector(from, -each.dot(from)).normalize();
    const fore = level(way ? way.clone() : toward(to));
    if (!way && aside) {
      // 옆길은 큰길에서 반듯하게 갈라져 나온다.
      const square = level(new THREE.Vector3().crossVectors(from, aside));
      const gap = level(toward(to));
      const off = gap.dot(level(aside.clone()));
      if (!fixed && (Math.abs(off) * keys(from, to) < NEAT.aside || Math.abs(off) < NEAT.angle)) fore.copy(square).multiplyScalar(Math.sign(square.dot(gap)) || 1);
    }
    const right = new THREE.Vector3().crossVectors(from, fore);
    const flat = (each, k = SPAN / each.dot(from)) => [each.dot(fore) * k, each.dot(right) * k];
    let [x, y] = flat(to);
    if (!fixed && x > 0 && (Math.abs(y) < NEAT.aside || Math.abs(Math.atan2(y, x)) < NEAT.angle)) y = 0;
    const far = Math.hypot(x, y);
    const least = turn ? Math.max(wideOf(kind) * 1.1, 0.6 / turn) : 0; // 이보다 작게 돌면 길 안쪽이 접힌다.
    const straight = [[0, 0], [x, y]];
    let line = null;
    let fresh = false;
    if (into) {
      // 끝과 끝을 잇는 곡선
      const [a, b] = flat(level(into.clone()), 1);
      const pull = way ? far : 0;
      const [m0, m1] = [way ? [pull, 0] : [x, y], [a * far, b * far]];
      line = Array.from({ length: 41 }, (_, i) => {
        const t = i / 40;
        const [h1, h2, h3] = [t ** 3 - 2 * t * t + t, 3 * t * t - 2 * t ** 3, t ** 3 - t * t];
        return [h1 * m0[0] + h2 * x + h3 * m1[0], h1 * m0[1] + h2 * y + h3 * m1[1]];
      });
      const sharp = line.some((point, i) => {
        if (!turn || !i || i === 40) return false;
        const [p, q] = [[point[0] - line[i - 1][0], point[1] - line[i - 1][1]], [line[i + 1][0] - point[0], line[i + 1][1] - point[1]]];
        return Math.abs(Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1])) / (Math.hypot(...q) || 1) > 1 / least;
      });
      if (sharp) line = null;
    }
    if (!line) {
      line = straight;
      const angle = Math.atan2(y, x);
      if (turn && way && Math.abs(angle) > 0.001) {
        const own = (far * far) / (2 * Math.abs(y)); // 이 반지름으로 돌면 to에 꼭 닿는다.
        const r = Math.min(1 / turn, own);
        fresh = Math.abs(angle) > NEAT.most || r < least;
        if (!fresh) {
          const s = Math.sign(y);
          // 원을 따라 돌다가 to를 향하면 곧게 간다.
          const [cx, cy] = [x, s * y - r];
          const reach = Math.hypot(cx, cy);
          const spin = Math.atan2(cx, -cy);
          const round = spin + (spin < 0 ? Math.PI * 2 : 0) - Math.acos(Math.min(r / reach, 1));
          const many = Math.max(Math.ceil(Math.abs(round) * 8), 2);
          line = Array.from({ length: many + 1 }, (_, i) => [r * Math.sin((round * i) / many), s * r * (1 - Math.cos((round * i) / many))]);
          line.push([x, y]);
        }
      }
    }
    // 한 걸음 간격으로 나눈다.
    const sums = line.reduce((list, point, i) => [...list, i ? list[i - 1] + Math.hypot(point[0] - line[i - 1][0], point[1] - line[i - 1][1]) : 0], []);
    const long = sums.at(-1);
    const many = Math.max(Math.round(long), 1);
    let j = 1;
    const points = Array.from({ length: many }, (_, i) => {
      const s = (long * (i + 1)) / many;
      while (j < line.length - 1 && sums[j] < s) j += 1;
      const k = clamp01((s - sums[j - 1]) / (sums[j] - sums[j - 1] || 1));
      return from.clone().addScaledVector(fore, mix(line[j - 1][0], line[j][0], k) / SPAN).addScaledVector(right, mix(line[j - 1][1], line[j][1], k) / SPAN).normalize();
    });
    if (fixed) points[many - 1].copy(to);
    return { points, fresh };
  }

  /* ---------- 그리기 ---------- */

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
  // 길의 앞에서 s만큼 간 곳. put(옆으로, 위로, 앞으로)이 거기서 그만큼(사람 키의 몇 배) 떨어진 자리를 준다.
  function frameAt(track, s, wide) {
    const at = track.at(new THREE.Vector3(), s);
    const way = track.at(new THREE.Vector3(), s + 0.35).sub(track.at(spot, s - 0.35)).normalize();
    const right = new THREE.Vector3().crossVectors(at, way).normalize();
    const level = heightAt(at) || RADIUS;
    const parts = wide > 1.5 ? 2 : 1; // 넓은 길은 땅의 높이를 더 촘촘히 잰다.
    const floors = Array.from({ length: parts * 2 + 1 }, (_, i) => (i === parts ? level : heightAt(up.copy(at).addScaledVector(right, ((i / parts - 1) * wide) / SPAN).normalize()) || level));
    const put = (out, high, ahead = 0) => {
      const k = Math.min(Math.max((out / wide + 1) * parts, 0), parts * 2);
      const i = Math.min(Math.floor(k), parts * 2 - 1);
      return {
        at: at.clone().addScaledVector(right, out / SPAN).addScaledVector(way, ahead / SPAN).normalize().multiplyScalar(mix(floors[i], floors[i + 1], k - i) + high * BODY),
        across: right.clone().multiplyScalar(out * BODY).addScaledVector(at, 0.14 * BODY),
      };
    };
    return Object.assign(put, { up: at, way, right, s });
  }
  const liftOf = ({ kind, no }) => WAYS[kind].high + 0.004 * (no % 4); // 겹치는 길끼리 얼룩지지 않게 높이를 조금씩 달리한다.
  // 그 자리가 길 가운데에서 옆으로 얼마나 떨어졌는지 { far, at 가장 가까운 가운데, s 거기까지 간 거리 }. 길의 앞뒤로 벗어났으면 null
  function besideOf(road, point) {
    trim(road);
    const { list } = road.track;
    let best = null;
    let sum = 0;
    for (let i = 0; i < list.length - 1; i += 1) {
      side.subVectors(list[i + 1], list[i]);
      const long = side.length();
      const k = spot.subVectors(point, list[i]).dot(side) / (long * long || 1);
      const held = clamp01(k);
      const far = spot.copy(list[i]).addScaledVector(side, held).distanceTo(point) * SPAN;
      if (far < (best?.far ?? Infinity)) best = { far, at: spot.clone().normalize(), s: sum + held * long * SPAN, off: held !== k };
      sum += long * SPAN;
    }
    return best && best.s >= road.from - 0.05 && best.s <= road.to + 0.05 ? best : null;
  }
  const insideOf = (road) => wideOf(road.kind) - TAR_LOOKS[road.kind].curb; // 가운데에서 가장자리 돌까지

  // 갈림길에서 옆길이 큰길에 닿는 곳. { s 큰길의 가장자리에 닿는 곳, dir 옆길에서 멀어지는 쪽(1이나 -1), slide(옆으로) 비스듬히 만날 때 앞뒤로 밀리는 거리, round, high }
  function mouthOf(road, end) {
    const { side: main } = road.joints[end] || {};
    if (!main) return null;
    const { track, from, to } = road;
    const dir = end ? -1 : 1;
    const inner = insideOf(main);
    const start = end ? to : from;
    for (let gone = 0; gone < Math.min(to - from, inner * 3 + 2); gone += 0.05) {
      const at = track.at(new THREE.Vector3(), start + dir * gone);
      const met = besideOf(main, at);
      if (!met || met.far < inner) continue;
      const frame = frameAt(track, start + dir * gone, wideOf(road.kind));
      const out = new THREE.Vector3().subVectors(at, met.at).normalize(); // 큰길에서 나가는 쪽
      const lean = frame.way.dot(out) * dir;
      const left = to - from - gone;
      if (lean < 0.4 || left < 0.6) return { s: start + dir * gone, dir, lean: Math.max(lean, 0.4), slide: () => 0, round: 0, high: liftOf(main) + 0.012, main };
      return { s: start + dir * gone, dir, lean, slide: (x) => (-x * frame.right.dot(out)) / (lean * dir), round: Math.min(TAR_LOOKS[road.kind].round, TAR_LOOKS[main.kind].round, left * 0.6), high: liftOf(main) + 0.012, main };
    }
    return { s: start + (dir * (to - from)), dir, slide: () => 0, round: 0, high: 0, main, gone: true }; // 통째로 큰길 안에 있다.
  }
  function streetOf(road) {
    const { no, points, kind } = road;
    const look = TAR_LOOKS[kind];
    const { quad, done } = sheets();
    const wide = wideOf(kind);
    const inner = wide - look.curb;
    const own = liftOf(road);
    const tone = YELLOW.includes(landOf(points[0])) ? LINE.yellow : LINE.white;
    const lefty = LEFTIES.includes(landOf(points[0]));
    const { track, joints } = road;
    const mouths = [0, 1].map((end) => mouthOf(road, end));
    if (mouths.some((mouth) => mouth?.gone)) return blank();
    const [first, last] = [mouths[0]?.s ?? road.from, mouths[1]?.s ?? road.to];
    // 이 길로 들어오는 옆길들. 그 앞에서는 가운데 줄과 중앙분리대를 연다.
    const gates = [...road.mates].filter((other) => other.kind && WAYS[other.kind].lanes).flatMap((other) => {
      trim(other);
      return other.joints.flatMap((joint, end) => {
        if (joint?.side !== road) return [];
        const mouth = mouthOf(other, end);
        const at = other.track.at(new THREE.Vector3(), mouth.s);
        const met = !mouth.gone && besideOf(road, at);
        if (!met) return [];
        const hand = Math.sign(frameAt(track, met.s, wide).right.dot(side.subVectors(at, met.at))); // 어느 쪽 옆구리인지
        const half = wideOf(other.kind) / mouth.lean;
        return [{ s: met.s, half, hand, mouth: half + (mouth.round * 0.4) / mouth.lean }];
      });
    });
    // 너비가 다른 차도와 곧게 이어지면 좁은 쪽이 점점 넓어진다.
    const flares = joints.map((joint) => (joint?.road ? Math.max(wideOf(joint.road.kind) - wide, 0) : 0));
    const flareAt = (s) => [s - road.from, road.to - s].reduce((sum, far, end) => {
      const long = 2.2 + flares[end] * 1.8;
      return sum + (flares[end] && far < long ? flares[end] * (0.5 + 0.5 * Math.cos((Math.max(far, 0) / long) * Math.PI)) : 0);
    }, 0);
    const endOf = (s) => mouths.find((mouth) => mouth && (s - mouth.s) * mouth.dir < mouth.round + 1.2) || null;
    // 이음매에서는 두 길의 높이를 똑같이 맞춰 금이 보이지 않게 한다.
    const seamed = (s) => joints.reduce((high, joint, end) => (joint?.road ? mix(Math.max(WAYS[kind].high, WAYS[joint.road.kind].high) + 0.006, high, ease(0, 1.5, end ? road.to - s : s - road.from)) : high), own);
    // 한 줄: 바깥 가장자리, 안쪽 가장자리, 가운데
    const rowOf = (s) => {
      const mouth = endOf(s);
      const far = mouth ? (s - mouth.s) * mouth.dir : Infinity;
      const frame = frameAt(track, s, wide);
      const extra = flareAt(s);
      const high = mouth ? mix(mouth.high, own, ease(mouth.round, mouth.round + 1.2, far)) : seamed(s);
      let [i, o] = [inner + extra, wide + extra];
      if (mouth && far < mouth.round) {
        const r = mouth.round;
        const deep = r - far;
        const thick = Math.min(look.curb, r * 0.5);
        i = inner + r - Math.sqrt(Math.max(r * r - deep * deep, 0));
        o = deep < r - thick ? inner + r - Math.sqrt((r - thick) ** 2 - deep * deep) : inner + r;
      }
      const slide = mouth ? (x) => mouth.slide(x) * (1 - clamp01(far / Math.max(mouth.round, 0.01))) : () => 0;
      const at = (x) => frame(x, high, slide(x));
      return { s, high, outs: [at(-o), at(-i), at(-0.02), at(0.02), at(i), at(o)] };
    };
    const stops = new Set();
    mouths.forEach((mouth) => { if (mouth?.round) [0, 0.04, 0.1, 0.18, 0.28, 0.42, 0.6, 0.8, 1].forEach((k) => stops.add(mouth.s + mouth.dir * k * mouth.round)); });
    const [low, top] = [first + (mouths[0]?.round || 0), last - (mouths[1]?.round || 0)];
    const many = Math.max(Math.ceil((top - low) / PAVING.row), 1);
    for (let i = 0; i <= many; i += 1) stops.add(low + ((top - low) * i) / many);
    gates.forEach((gate) => [-1, 1].forEach((k) => stops.add(gate.s + k * gate.mouth)));
    const rows = [...stops].filter((s) => s >= first - 1e-6 && s <= last + 1e-6).sort((a, b) => a - b).filter((s, i, all) => !i || s - all[i - 1] > 1e-4).map(rowOf);
    for (let j = 0; j < rows.length - 1; j += 1) {
      const [a, b] = [rows[j].outs, rows[j + 1].outs];
      const step = Math.floor(rows[j].s + (road.cut || 0));
      for (let i = 0; i < 5; i += 1) {
        const middle = (rows[j].s + rows[j + 1].s) / 2;
        const curb = (i === 0 || i === 4) && !gates.some((gate) => gate.hand === (i ? 1 : -1) && Math.abs(middle - gate.s) < gate.mouth); // 옆길이 들어오는 곳은 가장자리 돌을 튼다.
        const seed = scatter(no * 3.7 + step * 1.9 + (i > 2 ? 5.3 : 0) + (curb ? j * 2.3 + i : 0));
        quad(a[i], a[i + 1], b[i], b[i + 1], (curb ? CURB : TAR)[Math.floor(seed * (curb ? CURB : TAR).length)]);
      }
    }
    // 아무것과도 이어지지 않은 끝은 가장자리 돌로 마무리한다.
    joints.forEach((joint, end) => {
      if (joint) return;
      const frame = frameAt(track, end ? last : first, wide);
      const ahead = look.curb * (end ? 1 : -1);
      quad(frame(-wide, own), frame(wide, own), frame(-wide, own, ahead), frame(wide, own, ahead), CURB[0]);
    });

    // 줄 긋기. 길 위에 살짝 띄워 그린다. half: 줄 너비의 절반
    const stripe = (x, half, from, to, tint, lift = 0.012) => {
      const parts = Math.max(Math.ceil((to - from) / 0.6), 1);
      let old = null;
      for (let i = 0; i <= parts; i += 1) {
        const s = from + ((to - from) * i) / parts;
        const frame = frameAt(track, s, wide);
        const high = (endOf(s)?.high ?? seamed(s)) + lift;
        const now = [frame(x - half, high), frame(x + half, high)];
        if (old) quad(old[0], old[1], now[0], now[1], tint);
        old = now;
      }
    };
    const clearOf = (s, more = 0) => gates.every((gate) => Math.abs(s - gate.s) > gate.half + more);
    // 횡단보도와 정지선이 들어갈 만큼 긴 길에만 긋는다.
    const zebra = mouths.map((mouth) => (mouth?.round && last - first > 5 ? mouth.round * 0.72 : 0));
    const [head, tail] = [first + (zebra[0] ? zebra[0] + 1.05 : mouths[0] ? 0.5 : 0), last - (zebra[1] ? zebra[1] + 1.05 : mouths[1] ? 0.5 : 0)];
    mouths.forEach((mouth, end) => {
      if (!zebra[end]) return;
      const [near, far] = [zebra[end], zebra[end] + 0.62].map((d) => mouth.s + mouth.dir * d);
      const bars = Math.floor((inner * 2 - 0.12) / 0.4);
      for (let i = 0; i < bars; i += 1) stripe((i - (bars - 1) / 2) * 0.4, 0.105, Math.min(near, far), Math.max(near, far), LINE.white);
      // 정지선은 큰길로 나가는 차로에만 긋는다.
      const line = mouth.s + mouth.dir * (zebra[end] + 0.86);
      const lane = (lefty ? -1 : 1) * -mouth.dir;
      stripe((lane * inner) / 2, inner / 2 - 0.08, line - 0.05, line + 0.05, LINE.white);
    });
    const dashes = (x, half, tint) => {
      const count = Math.max(Math.round((tail - head) / PAVING.dash), 1);
      const each = (tail - head) / count;
      if (each < 0.8) return;
      for (let i = 0; i < count; i += 1) {
        const [from, to] = [head + each * (i + 0.2), head + each * (i + 0.8)];
        if (clearOf((from + to) / 2, 0.3)) stripe(x, half, from, to, tint);
      }
    };
    // 갈림길이 아닌 곳을 잇달아 잘라서 준다.
    const openings = (more) => {
      const list = gates.map(({ s, half }) => [s - half - more, s + half + more]).sort((a, b) => a[0] - b[0]);
      const parts = [];
      let from = head;
      list.forEach(([a, b]) => {
        if (a > from + 0.3) parts.push([from, Math.min(a, tail)]);
        from = Math.max(from, b);
      });
      if (tail > from + 0.3) parts.push([from, tail]);
      return parts.filter(([a, b]) => b - a > 0.3);
    };
    if (tail - head > 0.5) {
      if (look.middle === 'dash') dashes(0, 0.05, tone);
      if (look.middle === 'double') openings(0.2).forEach(([a, b]) => [-0.085, 0.085].forEach((x) => stripe(x, 0.035, a, b, tone)));
      look.lanes.forEach((x) => [-x, x].forEach((each) => dashes(each, 0.04, LINE.white)));
      if (look.median) openings(1).forEach(([a, b]) => median(road, a, b, look.median, own, quad));
    }
    return done();
  }
  // 풀과 낮은 나무 울타리를 심은 중앙분리대
  function median({ track, kind, no }, from, to, half, high, quad) {
    const wide = wideOf(kind);
    const many = Math.max(Math.ceil((to - from) / PAVING.row), 1);
    const [top, leaf] = [high + 0.09, high + 0.34];
    const rows = Array.from({ length: many + 1 }, (_, i) => frameAt(track, from + ((to - from) * i) / many, wide));
    const thin = half * 0.5;
    const cap = (frame) => quad(frame(-half, high), frame(half, high), frame(-half, top), frame(half, top), CURB[1]);
    cap(rows[0]);
    cap(rows[many]);
    for (let j = 0; j < many; j += 1) {
      const [a, b] = [rows[j], rows[j + 1]];
      const strip = ([x0, h0], [x1, h1], tint) => quad(a(x0, h0), a(x1, h1), b(x0, h0), b(x1, h1), tint);
      strip([-half, high], [-half, top], CURB[0]);
      strip([half, top], [half, high], CURB[0]);
      strip([-half, top], [-half + 0.07, top], CURB[1]);
      strip([half - 0.07, top], [half, top], CURB[1]);
      strip([-half + 0.07, top], [half - 0.07, top], GRASS[j % 2]);
      // 울타리는 네 줄마다 한 번씩 끊는다.
      if (j % 5 === 4 || many < 3) continue;
      const tint = HEDGE[Math.floor(scatter(no * 2.1 + j * 1.3) * HEDGE.length)];
      strip([-thin, top], [-thin, leaf], tint);
      strip([thin, leaf], [thin, top], tint);
      strip([-thin, leaf], [thin, leaf], HEDGE[1]);
      [a, b].forEach((frame) => quad(frame(-thin, top), frame(thin, top), frame(-thin, leaf), frame(thin, leaf), tint));
    }
  }
  function railOf(road) {
    const { no, track, from, to } = road;
    const wide = wideOf('rail');
    const high = liftOf(road);
    const { quad, done } = sheets();
    const many = Math.max(Math.round((to - from) / PAVING.row), 1);
    const frames = Array.from({ length: many + 1 }, (_, i) => frameAt(track, from + ((to - from) * i) / many, wide));
    const streets = [...road.mates].filter(({ kind }) => kind && WAYS[kind].lanes);
    // 차도와 만나는 건널목에서는 자갈과 침목을 걷고 레일만 길에 묻는다.
    const levels = frames.map(({ up: at }) => streets.reduce((most, street) => {
      const met = besideOf(street, at);
      return met && !met.off && met.far < wideOf(street.kind) + 0.1 ? Math.max(most, liftOf(street)) : most;
    }, 0));
    const bed = [[-1, 0.01], [-0.8, high], [0, high], [0.8, high], [1, 0.01]];
    const gauge = 0.4; // 레일 사이의 절반
    for (let j = 0; j < frames.length - 1; j += 1) {
      const [a, b] = [frames[j], frames[j + 1]];
      const step = j + (road.cut || 0) * 2;
      const level = Math.max(levels[j], levels[j + 1]);
      if (level) {
        [-gauge, gauge].forEach((at) => {
          quad(a(at - 0.09, level + 0.014), a(at + 0.09, level + 0.014), b(at - 0.09, level + 0.014), b(at + 0.09, level + 0.014), COAL_LINE);
          quad(a(at - 0.035, level + 0.028), a(at + 0.035, level + 0.028), b(at - 0.035, level + 0.028), b(at + 0.035, level + 0.028), IRON_TOP[0]);
        });
        continue;
      }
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
        const [bottom, tall, t] = [top - 0.01, top + 0.065, 0.032];
        quad(a(at - t, tall), a(at + t, tall), b(at - t, tall), b(at + t, tall), IRON_TOP[0]);
        [-t, t].forEach((d) => quad(a(at + d, tall), a(at + d * 1.6, bottom), b(at + d, tall), b(at + d * 1.6, bottom), IRON_SIDE[0]));
      });
    }
    return done();
  }
  const COAL_LINE = new THREE.Color('#3d3f45');
  function pathOf(road) {
    const { no, track, from, to } = road;
    const wide = wideOf('path');
    const lift = WAYS.path.high + 0.011 * (no % 4);
    const many = Math.max(Math.round((to - from) / PAVING.row), 1);
    const rows = Array.from({ length: many + 1 }, (_, j) => {
      const frame = frameAt(track, from + ((to - from) * j) / many, wide * 1.2);
      // 이음매에서는 판돌이 어긋나지 않게 흩뜨리지 않는다.
      const loose = (j === 0 && road.joints[0]) || (j === many && road.joints[1]) ? 0 : 1;
      return LANES.map((lane, i) => {
        const wild = (scatter(no * 7.3 + (j + (road.cut || 0) * 2) * 3.1 + i * 1.7) - 0.5) * loose;
        return frame((lane + wild * (Math.abs(lane) === 1 ? 0.3 : 0.12)) * wide, lift, Math.abs(lane) === 1 ? 0 : wild * 0.24);
      });
    });
    const { quad, done } = sheets();
    for (let j = 0; j < rows.length - 1; j += 1) {
      for (let i = 0; i < LANES.length - 1; i += 1) {
        const rim = i === 0 || i === LANES.length - 2;
        const seed = scatter(no * 3.7 + (j + (road.cut || 0) * 2) * 1.9 + i * 5.3);
        quad(rows[j][i], rows[j][i + 1], rows[j + 1][i], rows[j + 1][i + 1], rim ? RIM[Math.floor(seed * RIM.length)] : SLABS[Math.floor(seed * SLABS.length)]);
      }
    }
    return done();
  }
  // 아직 그리지 않은 길에 채워두는 빈 모양
  function blank() {
    const { quad, done } = sheets();
    const none = { at: new THREE.Vector3(0, 0, 1e-9), across: new THREE.Vector3() };
    quad(none, none, none, none, CURB[0]);
    return done();
  }
  function shapeOf(road) {
    trim(road);
    if (road.to - road.from < 0.05) return blank();
    return (WAYS[road.kind].lanes ? streetOf : { path: pathOf, rail: railOf }[road.kind])(road);
  }

  return {
    courseOf,
    lineOf(road) {
      trim(road);
      return road.line;
    },
    forget(road) { road.line = null; },
    shapeOf,
    blank,
    smooth: middleOf,
    lanesAt: (point) => laneCount.get(point) ?? 2,
  };
}
