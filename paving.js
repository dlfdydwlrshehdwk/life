// 길의 모양: 끊겼다 다시 이은 끝을 매끄럽게 잇기, 갈림길의 둥근 모서리와 횡단보도, 차로, 중앙분리대, 건널목
// 어디에 어떤 길이 있는지와 이어졌는지는 roads.js에, 누른 자리까지 깔 길을 정하는 일은 laying.js에 있다. 저장된 자리(points)는 건드리지 않고, 그리고 달릴 때 쓰는 가운데 줄(line)만 여기서 다듬는다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리는 사람 키의 몇 배
const PAVING = {
  tips: 2.1, // 두 길의 끝이 이보다 가까우면 매끄럽게 잇는다.
  back: 8, // 앞에 깐 길의 끝에서 이만큼 뒤에서 다시 깔았으면 남은 꼬리는 그리지 않고 잇는다.
  ease: 6, // 이음매 양쪽으로 이만큼의 자리를 부드럽게 휜다.
  row: 0.5, // 이만큼마다 한 줄씩 그린다.
  dash: 2.5, // 점선 하나와 빈칸 하나를 더한 길이
  zebra: 7, // 갈림길에서 갈림길까지 이만큼은 되어야 횡단보도를 긋는다.
  walk: 0.75, // 도시의 차도 곁에 까는 보도의 너비(streets.js)
};
// 차도마다의 모습. curb: 가장자리 돌의 너비, round: 갈림길 모서리의 반지름, middle: 가운데 줄, lanes: 차로를 나누는 점선의 자리, median: 중앙분리대 너비의 절반
const TAR_LOOKS = {
  street: { curb: 0.14, round: 1.3, middle: 'dash', lanes: [] },
  avenue: { curb: 0.2, round: 1.7, middle: 'double', lanes: [1.08] },
  boulevard: { curb: 0.3, round: 2.2, middle: 'median', median: 0.36, lanes: [1.37, 2.37, 3.37] },
};
const familyOf = (kind) => (WAYS[kind].lanes ? 'street' : kind); // 차도는 몇 차선이든 한 갈래로 친다.

// 돌려주는 것: { farFrom(길, 자리), lineOf(길) 달릴 때 따라가는 자리들(points와 같은 차례), forget(길) 다시 다듬게 한다, shapeOf(길) 그릴 모양, smooth(자리들), lanesAt(자리) 그 자리의 차로 수, blank 빈 모양 }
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
        if (Math.abs(side.normalize().dot(tip) - side.dot(spot)) * SPAN > 0.6) continue; // 길 끝 너머로 떨어져 있다.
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
        // 큰길 가운데를 지나친 자리는 가운데에 모아둔다.
        const back = points[at(Math.min(5, points.length - 1))];
        const over = (point) => spot.subVectors(point, joint.at).dot(side.subVectors(back, joint.at)) <= 0;
        while (skip[end] < points.length - 2 && over(points[at(skip[end] + 1)])) skip[end] += 1;
        for (let i = 0; i <= skip[end]; i += 1) if (i < skip[end] || over(points[at(i)]) || keys(line[at(i)], joint.at) < 0.6) line[at(i)].copy(joint.at);
        if (keys(line[at(skip[end])], joint.at) > 0.01) more.push(joint.at);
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
      // 땅에 납작하게 까는 면. 빛을 받는 쪽을 땅의 위쪽으로 맞춰서 겹쳐도 밝기가 같다.
      flat(a, b, c, d, tint) {
        [[a, c, b], [b, c, d]].forEach((three) => {
          edge.subVectors(three[1].at, three[0].at).cross(spot.subVectors(three[2].at, three[0].at));
          if (edge.lengthSq() < 1e-24) return;
          (edge.dot(three[0].at) < 0 ? three.reverse() : three).forEach((corner) => {
            arrays.position.push(corner.at.x, corner.at.y, corner.at.z);
            up.copy(corner.at).normalize();
            arrays.normal.push(up.x, up.y, up.z);
            arrays.color.push(tint.r, tint.g, tint.b);
            arrays.across.push(corner.across.x, corner.across.y, corner.across.z);
          });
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
  const partsOf = (wide) => Math.max(Math.round(wide / 1.15), 1); // 땅의 높이를 한쪽에서 몇 번 재는지. 듬성듬성 재면 넓은 길로 풀이 뚫고 나온다.
  function frameAt(track, s, wide) {
    const at = track.at(new THREE.Vector3(), s);
    const way = track.at(new THREE.Vector3(), s + 0.35).sub(track.at(spot, s - 0.35)).normalize();
    const right = new THREE.Vector3().crossVectors(at, way).normalize();
    const level = heightAt(at) || RADIUS;
    const parts = partsOf(wide);
    const floors = Array.from({ length: parts * 2 + 1 }, (_, i) => (i === parts ? level : heightAt(up.copy(at).addScaledVector(right, ((i / parts - 1) * wide) / SPAN).normalize()) || level));
    const put = (out, high, ahead = 0) => {
      const k = Math.min(Math.max((out / wide + 1) * parts, 0), parts * 2);
      const i = Math.min(Math.floor(k), parts * 2 - 1);
      const place = at.clone().addScaledVector(right, out / SPAN).addScaledVector(way, ahead / SPAN).normalize();
      const floor = Math.abs(out) > wide * 1.05 ? heightAt(place) || level : mix(floors[i], floors[i + 1], k - i);
      return {
        at: place.multiplyScalar(floor + high * BODY),
        across: right.clone().multiplyScalar(out * BODY).addScaledVector(at, (0.1 + high * 0.6) * BODY), // 멀어질수록 층 사이도 벌어진다.
      };
    };
    // 길 끝의 둥근 마감. 앞으로 나간 곳은 땅의 높이를 다시 잰다.
    put.round = (out, high, ahead) => {
      const corner = put(out, high, ahead);
      corner.at.normalize().multiplyScalar((heightAt(corner.at) || level) + high * BODY);
      corner.across.addScaledVector(way, ahead * BODY);
      return corner;
    };
    return Object.assign(put, { up: at, way, right, s });
  }
  const liftOf = ({ kind, no }) => WAYS[kind].high + (WAYS[kind].lanes ? 0 : 0.004 * (no % 4)); // 겹치는 길끼리 얼룩지지 않게 높이를 조금씩 달리한다. 차도는 모두 같은 높이라야 한 덩어리로 보인다.
  // 길의 가운데 줄에서 그 자리와 가장 가까운 곳 { far 떨어진 거리, at 자리, s 거기까지 간 거리, i 몇 번째 토막인지, past 줄의 끝 너머인지 }
  function nearOn({ track: { list, sums } }, point) {
    let [close, least] = [0, Infinity];
    for (let j = 0; j < list.length; j += 1) {
      const far = list[j].distanceToSquared(point);
      if (far < least) [close, least] = [j, far];
    }
    let best = null;
    for (let j = Math.max(close - 1, 0); j <= Math.min(close, list.length - 2); j += 1) {
      side.subVectors(list[j + 1], list[j]);
      const long = side.length();
      const k = spot.subVectors(point, list[j]).dot(side) / (long * long || 1);
      const held = clamp01(k);
      const far = spot.copy(list[j]).addScaledVector(side, held).distanceTo(point) * SPAN;
      if (!best || far < best.far) best = { far, at: spot.clone().normalize(), s: sums[j] + held * long * SPAN, i: j, past: (j === 0 && k < -0.01) || (j === list.length - 2 && k > 1.01) };
    }
    return best;
  }
  const alongOf = ({ track: { list } }, i) => new THREE.Vector3().subVectors(list[Math.min(i + 1, list.length - 1)], list[Math.min(i, list.length - 2)]).normalize();
  // 두 길이 만나는 각도의 사인. 1이면 직각, 0이면 나란하다.
  const leanOf = (road, i, other, j) => side.crossVectors(alongOf(road, i), alongOf(other, j)).length();

  /* 차도는 세 층으로 그린다: 가장자리 돌, 그 위에 아스팔트, 맨 위에 줄. 아스팔트는 모두 같은 높이와 색이라 겹치면 한 덩어리가 되고, 겹친 곳의 가장자리 돌은 저절로 덮인다. 그래서 어떻게 만나도 찢어지지 않는다. */
  const LAYER = { walk: -0.041, curb: -0.027, line: 0.015 }; // 아스팔트에서 얼마나 위아래인지
  // 그 길과 만나는 차도들. 한 점으로 줄어든 토막은 뺀다.
  const tarsBy = (road) => [...road.mates].filter((other) => {
    if (!other.kind || !WAYS[other.kind].lanes) return false;
    trim(other);
    return other.track.list.length > 1;
  });
  // 두 줄이 가로지르는 곳들 [{ s 이 길에서 간 거리, i, j }]
  function crossesOf({ track: a }, { track: b }) {
    const found = [];
    const wall = new THREE.Vector3();
    for (let i = 0; i < a.list.length - 1; i += 1) {
      const [p, q] = [a.list[i], a.list[i + 1]];
      wall.crossVectors(p, q);
      let old = wall.dot(b.list[0]);
      for (let j = 1; j < b.list.length; j += 1) {
        const now = wall.dot(b.list[j]);
        if (old < 0 !== now < 0) {
          const k = spot.lerpVectors(b.list[j - 1], b.list[j], old / (old - now)).sub(p).dot(side.subVectors(q, p)) / side.lengthSq();
          if (k >= 0 && k < 1) found.push({ s: mix(a.sums[i], a.sums[i + 1], k), i, j: j - 1 });
        }
        old = now;
      }
    }
    return found;
  }
  // 이 차도가 다른 차도와 만나는 곳들 { other, how 'mouth' 내 끝이 큰길에 닿는 곳, 'gate' 옆길이 들어오는 곳(hand 어느 쪽에서), 'cross' 네거리, s 내 가운데 줄에서의 거리, there 저쪽 가운데 줄에서의 거리, lean, half 만나는 길이 덮는 길이의 절반, round 모서리의 반지름 }
  function meetsOf(road) {
    const meets = [];
    // 거기서 길이 양쪽으로 얼마나 더 가는지. 이어진 길이 있으면 끝없이 간다.
    const armsOf = (each, s) => [s - each.from, each.to - s].map((far, end) => {
      const joint = each.joints[end];
      return joint?.road ? Infinity : far - (joint ? wideOf(joint.side.kind) : 0);
    });
    const meet = (other, how, s, there, lean, arms, hand = 0) => {
      const half = wideOf(other.kind) / Math.max(lean, 0.4);
      const rest = Math.min(...arms.map(([far, wide]) => far - wide / Math.max(lean, 0.4)).filter((far) => far > 0), 99);
      meets.push({ other, how, hand, s, there, lean, half, round: Math.min(TAR_LOOKS[road.kind].round, TAR_LOOKS[other.kind].round, rest * 0.5) * ease(0.3, 0.55, lean) });
    };
    tarsBy(road).forEach((other) => {
      const [mine, theirs] = [wideOf(road.kind), wideOf(other.kind)];
      road.joints.forEach((joint, end) => {
        if (joint?.side !== other) return;
        const s = end ? road.to : road.from;
        const met = nearOn(other, joint.at);
        meet(other, 'mouth', s, met.s, leanOf(road, end ? road.track.list.length - 2 : 0, other, met.i), [[armsOf(road, s)[1 - end], theirs]]);
      });
      (other.joints || []).forEach((joint, end) => {
        if (joint?.side !== road) return;
        const s = end ? other.to : other.from;
        const met = nearOn(road, joint.at);
        const lean = leanOf(road, met.i, other, end ? other.track.list.length - 2 : 0);
        const far = other.track.at(new THREE.Vector3(), s + (end ? -1 : 1)).sub(met.at);
        meet(other, 'gate', met.s, s, lean, [[armsOf(other, s)[1 - end], mine]], Math.sign(far.dot(spot.crossVectors(met.at, alongOf(road, met.i)))));
      });
      const tied = road.joints.map((joint) => joint?.road === other);
      crossesOf(road, other).forEach(({ s, i, j }) => {
        const lean = leanOf(road, i, other, j);
        if (lean < 0.3 || meets.some((each) => each.other === other && Math.abs(each.s - s) < mine + theirs)) return;
        if ((tied[0] && s < road.from + 5) || (tied[1] && s > road.to - 5)) return;
        meet(other, 'cross', s, other.track.sums[j], lean, [...armsOf(road, s).map((far) => [far, theirs]), ...armsOf(other, other.track.sums[j]).map((far) => [far, mine])]);
      });
    });
    // 양쪽에서 마주 보고 들어오는 옆길은 네거리로 친다.
    meets.forEach((each) => { if (each.how === 'gate' && meets.some((other) => other.hand === -each.hand && other.hand && Math.abs(other.s - each.s) < 2)) each.facing = true; });
    meets.forEach((each) => { if (each.facing) each.how = 'cross'; });
    return meets;
  }
  // 나란히 겹친 차도. 줄은 한쪽만 긋는다: 넓은 길, 같으면 먼저 깐 길
  function coversOf(road) {
    const tied = road.joints.map((joint) => joint?.road);
    return tarsBy(road).filter((other) => !tied.includes(other) && (wideOf(other.kind) - wideOf(road.kind) || road.no - other.no) > 0);
  }
  function streetOf(road) {
    const { no, points, kind, track, joints, from, to } = road;
    const look = TAR_LOOKS[kind];
    const { quad, flat, done } = sheets();
    const wide = wideOf(kind);
    const inner = wide - look.curb;
    const [tar, curb, line] = [0, LAYER.curb, LAYER.line].map((more) => WAYS[kind].high + more);
    const tone = YELLOW.includes(landOf(points[0])) ? LINE.yellow : LINE.white;
    const lefty = LEFTIES.includes(landOf(points[0]));
    const meets = meetsOf(road);
    road.meets = meets; // 신호등을 세울 네거리를 찾을 때 본다(streets.js).
    // 너비가 다른 차도와 곧게 이어지면 좁은 쪽이 점점 넓어진다.
    const flares = joints.map((joint) => (joint?.road && wideOf(joint.road.kind) > wide ? { inner: wideOf(joint.road.kind) - TAR_LOOKS[joint.road.kind].curb - inner, wide: wideOf(joint.road.kind) - wide } : null));
    const flareAt = (s) => [s - from, to - s].reduce(([i, o], far, end) => {
      const flare = flares[end];
      const long = 2.2 + (flare?.wide || 0) * 1.8;
      if (!flare || far >= long) return [i, o];
      const k = 0.5 + 0.5 * Math.cos((Math.max(far, 0) / long) * Math.PI);
      return [i + flare.inner * k, o + flare.wide * k];
    }, [inner, wide]);
    // 만나는 길의 모서리를 둥글게 메운다. [아스팔트의 가장자리, 돌의 가장자리, 다른 차도에 덮였는지]를 준다. hand: 어느 쪽 가장자리인지(1이나 -1)
    // 두 길의 가장자리에서 떨어진 거리만 보고 정하므로, 어느 길에서 셈해도 같은 모서리가 나온다.
    const edgeOf = (frame, hand) => {
      const [base, brim] = flareAt(frame.s);
      let [i, o, hid] = [base, brim, false];
      meets.forEach(({ other, s, there, half, lean, round: r }) => {
        if (Math.abs(frame.s - s) > half + (r + inner) / Math.max(lean, 0.4) + 1) return;
        const reach = wideOf(other.kind) - TAR_LOOKS[other.kind].curb;
        const place = new THREE.Vector3();
        // 옆으로 x만큼 나간 자리가 저쪽 길의 가장자리에서 얼마나 떨어졌는지
        const beyond = (x) => {
          const met = nearOn(other, place.copy(frame.up).addScaledVector(frame.right, (hand * x) / SPAN).normalize());
          return met.past || Math.abs(met.s - there) > (wide + r) / Math.max(lean, 0.4) + 2 ? 99 : met.far - reach; // 다른 데서 또 만나는 곳은 따로 센다.
        };
        const gap = beyond(base);
        if (gap < -0.3) hid = true;
        if (r < 0.05 || gap >= r || gap < -0.8) return;
        const holds = (x, thin) => (r - x + base) ** 2 + Math.max(r - Math.max(beyond(x), 0), 0) ** 2 >= thin * thin;
        const solve = (low, thin) => {
          let [a, b] = [low, base + r];
          if (holds(b, thin)) return b;
          for (let turn = 0; turn < 7; turn += 1) {
            const middle = (a + b) / 2;
            if (holds(middle, thin)) a = middle;
            else b = middle;
          }
          return a;
        };
        const thick = Math.min(look.curb, r * 0.5);
        i = Math.max(i, solve(base, r));
        o = Math.max(o, solve(base + thick, r - thick));
      });
      return [i, o, hid];
    };
    const stops = new Set();
    const many = Math.max(Math.ceil((to - from) / PAVING.row), 1);
    for (let i = 0; i <= many; i += 1) stops.add(from + ((to - from) * i) / many);
    // 모서리에서는 촘촘히 그린다.
    meets.forEach(({ other, s, lean, round }) => {
      if (round < 0.05) return;
      const slant = (inner * Math.sqrt(Math.max(1 - lean * lean, 0))) / Math.max(lean, 0.4);
      const start = (wideOf(other.kind) - TAR_LOOKS[other.kind].curb) / Math.max(lean, 0.4);
      const far = slant * 2 + round / Math.max(lean, 0.4) + 0.4;
      [-1, 1].forEach((way) => { for (let more = -0.2; more < far; more += round / 9) stops.add(s + way * (start - slant + more)); });
    });
    const columns = Array.from({ length: partsOf(wide) * 2 - 1 }, (_, i) => (i + 1) / partsOf(wide) - 1); // 땅의 높이를 잰 자리(frameAt)와 맞춘다. 그래야 줄이 묻히지 않는다.
    const under = 0.15; // 가장자리 돌은 아스팔트 밑으로 조금 들어간다.
    // 도시를 지나는 데에는 가장자리 돌 바깥에 보도를 깐다(roads.js의 pave).
    const { paved } = road;
    const tiles = sidewalkOf(landOf(points[0]));
    const low = WAYS[kind].high + LAYER.walk;
    // 돌 밑에서 바깥 끝까지. 땅의 높이는 바깥 끝에서만 한 번 재고 사이는 곧게 잇는다.
    const walkOf = (frame, hand, o) => {
      const [a, b] = [frame(hand * (o - 0.06), low), frame(hand * (o + PAVING.walk), low)];
      return SIDE_CUTS.map((k) => ({ at: a.at.clone().lerp(b.at, k), across: a.across.clone().lerp(b.across, k) }));
    };
    const rowOf = (s) => {
      const frame = frameAt(track, s, wide);
      const [[i0, o0, h0], [i1, o1, h1]] = [edgeOf(frame, -1), edgeOf(frame, 1)];
      return { s, hid: [h0, h1], walks: paved ? [walkOf(frame, -1, o0), walkOf(frame, 1, o1)] : null, tars: [-i0, ...columns.map((k) => k * wide), i1].map((x) => frame(x, tar)), curbs: [[-o0, under - i0], [i1 - under, o1]].map((pair) => pair.map((x) => frame(x, curb))) };
    };
    const rows = [...stops].filter((s) => s >= from - 1e-6 && s <= to + 1e-6).sort((a, b) => a - b).filter((s, i, all) => !i || s - all[i - 1] > 0.01).map(rowOf);
    for (let j = 0; j < rows.length - 1; j += 1) {
      const [a, b] = [rows[j], rows[j + 1]];
      for (let i = 0; i < a.tars.length - 1; i += 1) flat(a.tars[i], a.tars[i + 1], b.tars[i], b.tars[i + 1], TAR[0]);
      a.curbs.forEach((pair, i) => (a.hid[i] && b.hid[i]) || flat(pair[0], pair[1], b.curbs[i][0], b.curbs[i][1], CURB[0]));
      if (a.walks && b.walks) a.walks.forEach((line, i) => {
        if (a.hid[i] && b.hid[i]) return;
        for (let k = 0; k < SIDE_CUTS.length - 1; k += 1) flat(line[k], line[k + 1], b.walks[i][k], b.walks[i][k + 1], tiles(k, Math.floor((a.s + b.s) / PAVING.row / 2)));
      });
    }
    // 아무것과도 이어지지 않은 끝은 둥글게 마무리한다. 이어진 데서 꺾였으면 벌어진 틈도 같은 모양으로 메운다.
    joints.forEach((joint, end) => {
      const tip = end ? to : from;
      const bent = () => [-0.8, 0.8].map((more) => track.at(new THREE.Vector3(), tip + more).sub(track.at(spot, tip)).normalize()).reduce((a, b) => -a.dot(b)) < 0.99;
      if (joint?.road && !bent()) return;
      const frame = frameAt(track, tip, wide);
      let [i, o] = edgeOf(frame, 1);
      // 큰길에 닿은 끝은 큰길보다 넓어지지 않게 하고, 큰길에 덮이는 돌은 그리지 않는다.
      const main = joint?.side && joint.side.track.list.length > 1 ? joint.side : null;
      if (main) [i, o] = [Math.min(i, wideOf(main.kind) - TAR_LOOKS[main.kind].curb), Math.min(o, wideOf(main.kind))];
      const covered = (corner) => {
        const met = main && nearOn(main, spot.copy(corner.at).normalize().clone());
        return met && !met.past && met.far < wideOf(main.kind) - TAR_LOOKS[main.kind].curb - 0.2;
      };
      const parts = wide > 1.5 ? 16 : 10;
      const ring = (r, high) => Array.from({ length: parts + 1 }, (_, k) => frame.round(r * Math.cos((k / parts) * Math.PI), high, (end ? 1 : -1) * r * Math.sin((k / parts) * Math.PI)));
      const [middle, ins, outs] = [frame(0, tar), ring(i - under, curb), ring(o, curb)];
      const tars = [...columns.filter((k) => k > 0 && k * wide < i - 0.1).map((k) => k * wide), i].map((r) => ring(r, tar)); // 가운데에서 가장자리로
      for (let k = 0; k < parts; k += 1) {
        tars.forEach((each, j) => flat(j ? tars[j - 1][k] : middle, each[k], j ? tars[j - 1][k + 1] : middle, each[k + 1], TAR[0]));
        if (!covered(outs[k]) || !covered(outs[k + 1])) flat(ins[k], outs[k], ins[k + 1], outs[k + 1], CURB[0]);
      }
      if (main || !paved) return;
      const rings = SIDE_CUTS.map((k) => ring(o - 0.06 + (PAVING.walk + 0.06) * k, low));
      for (let k = 0; k < parts; k += 1) for (let j = 0; j < rings.length - 1; j += 1) flat(rings[j][k], rings[j + 1][k], rings[j][k + 1], rings[j + 1][k + 1], tiles(j, k));
    });

    // 줄을 그을 곳. 다른 길과 만나는 데와 넓은 길에 덮인 데는 비운다. { a, b, tags 양 끝이 무엇인지 }
    const cuts = meets.map(({ s, half, how }) => ({ a: s - half - 0.25, b: s + half + 0.25, how }));
    const covers = coversOf(road);
    for (let s = from + 0.25; covers.length && s < to; s += 0.5) {
      const at = track.at(new THREE.Vector3(), s);
      if (covers.some((other) => {
        const met = nearOn(other, at);
        return !met.past && met.far < wideOf(other.kind) - 0.2;
      })) cuts.push({ a: s - 0.3, b: s + 0.3, how: 'cover' });
    }
    const runs = [];
    let [start, tag] = [from, joints[0]?.road ? 'seam' : 'end'];
    const push = (b, next) => { if (b - start > 0.4) runs.push({ a: start, b, tags: [tag, next] }); };
    cuts.sort((a, b) => a.a - b.a).forEach(({ a, b, how }) => {
      push(a, how);
      if (b > start) [start, tag] = [b, how];
    });
    push(to, joints[1]?.road ? 'seam' : 'end');
    // half: 줄 너비의 절반
    const stripe = (x, half, s0, s1, tint) => {
      const parts = Math.max(Math.ceil((s1 - s0) / 0.6), 1);
      let old = null;
      for (let i = 0; i <= parts; i += 1) {
        const frame = frameAt(track, s0 + ((s1 - s0) * i) / parts, wide);
        const now = [frame(x - half, line), frame(x + half, line)];
        if (old) flat(old[0], old[1], now[0], now[1], tint);
        old = now;
      }
    };
    runs.forEach(({ a, b, tags }) => {
      let ends = [a, b];
      // 횡단보도와 정지선은 넉넉히 긴 길에만 긋는다.
      const roomy = b - a > (tags.includes('seam') ? 4 : PAVING.zebra);
      ends = ends.map((s, end) => {
        const dir = end ? -1 : 1;
        if (!['mouth', 'cross'].includes(tags[end])) return s + dir * (tags[end] === 'end' ? 0.2 : 0);
        if (!roomy) return s + dir * 0.3;
        const [near, far] = [0.35, 0.97].map((d) => s + dir * d);
        const bars = Math.floor((inner * 2 - 0.12) / 0.4);
        for (let i = 0; i < bars; i += 1) stripe((i - (bars - 1) / 2) * 0.4, 0.105, Math.min(near, far), Math.max(near, far), LINE.white);
        // 정지선은 갈림길로 나가는 차로에만 긋는다.
        const stop = s + dir * 1.24;
        stripe(((lefty ? -1 : 1) * -dir * inner) / 2, inner / 2 - 0.08, stop - 0.05, stop + 0.05, LINE.white);
        return s + dir * 1.45;
      });
      const [head, tail] = ends;
      if (tail - head < 0.6) return;
      const dashes = (x, half, tint) => {
        const count = Math.max(Math.round((tail - head) / PAVING.dash), 1);
        const each = (tail - head) / count;
        for (let i = 0; i < count; i += 1) stripe(x, half, head + each * (i + 0.2), head + each * (i + 0.8), tint);
      };
      if (look.middle === 'dash') dashes(0, 0.05, tone);
      if (look.middle === 'double') [-0.085, 0.085].forEach((x) => stripe(x, 0.035, head, tail, tone));
      look.lanes.forEach((x) => [-x, x].forEach((each) => dashes(each, 0.04, LINE.white)));
      if (look.median) {
        const [m0, m1] = [head, tail].map((s, end) => s + (end ? -1 : 1) * (tags[end] === 'gate' || tags[end] === 'cross' ? 0.6 : 0));
        if (m1 - m0 > 0.6) median(road, m0, m1, look.median, tar, quad);
      }
    });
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
    const streets = tarsBy(road);
    // 차도와 만나는 건널목에서는 자갈과 침목을 걷고 레일만 길에 묻는다.
    const levels = frames.map(({ up: at }) => streets.reduce((most, street) => {
      const met = nearOn(street, at);
      return !met.past && met.far < wideOf(street.kind) + 0.1 ? Math.max(most, liftOf(street)) : most;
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
    if (road.to - road.from < 0.05 || road.track.list.length < 2) return blank();
    return (WAYS[road.kind].lanes ? streetOf : { path: pathOf, rail: railOf }[road.kind])(road);
  }

  return {
    lineOf(road) {
      trim(road);
      return road.line;
    },
    forget(road) { road.line = null; },
    shapeOf,
    // 그 자리가 차도의 가운데 줄에서 얼마나 떨어졌는지(키). 길의 끝 너머면 Infinity
    farFrom(road, point) {
      trim(road);
      if (road.track.list.length < 2) return Infinity;
      const met = nearOn(road, point);
      return met.past ? Infinity : met.far;
    },
    blank,
    smooth: middleOf,
    lanesAt: (point) => laneCount.get(point) ?? 2,
  };
}
