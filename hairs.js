// 머리 모양: 가르마에서 끝까지 흐르는 결로 만든 요즘 머리와 처음부터 있던 옛날 머리, 아프로 같은 특이한 머리. 붙이는 것은 guise.js의 FIGURE.head가 한다.

const [HR, HY] = [0.165, 0.15]; // 머리통의 반지름과 가운데 높이
const HAIR_KINDS = { man: '남자 머리', woman: '여자 머리', odd: '특이한 머리' }; // 고르는 창의 묶음
// 지금 만드는 사람의 살색(앞머리 사이로 비친다)과, 모자나 털옷을 써서 머리를 눌러야 하는지
const hairNow = { skin: '#e9b98f', hatted: false };

/* ---------- 자리 ---------- */

const degOf = (deg) => (deg * Math.PI) / 180;
const toned = (tint, tone) => new THREE.Color(tint).multiplyScalar(tone).getStyle();
const dice = (n) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); }; // 늘 같은 값이 나오는 주사위
// [자리, 값] 목록에서 at의 값을 사이를 이어 읽는다.
function pickAt(list, at) {
  let k = list.findIndex(([x]) => x >= at);
  if (k < 0) k = list.length - 1;
  if (!k) return list[0][1];
  const [p, q] = [list[k - 1], list[k]];
  return mix(p[1], q[1], q[0] === p[0] ? 1 : (at - p[0]) / (q[0] - p[0]));
}
// 머리통의 자리 [x, y, z, 뜬 정도]. crownAt(x, z)은 위에서, sideAt(각도, 높이)은 옆에서(앞이 0, 뒤가 180), browAt(x, 높이)은 앞에서 짚는다.
const ringAt = (y) => (y > HY ? Math.sqrt(Math.max(HR ** 2 - (y - HY) ** 2, 0)) : HR);
const crownAt = (x, z, lift = 0.014) => [x, HY + Math.sqrt(Math.max(HR ** 2 - x ** 2 - z ** 2, 0)), z, lift];
const sideAt = (deg, y, lift = 0.014) => [Math.sin(degOf(deg)) * ringAt(y), y, Math.cos(degOf(deg)) * ringAt(y), lift];
const browAt = (x, y, lift = 0.014) => [x, y, Math.sqrt(Math.max(ringAt(y) ** 2 - x ** 2, 0)), lift];
function placed([x, y, z, lift]) {
  if (y > HY) {
    const p = new THREE.Vector3(x, y - HY, z).setLength(HR + lift);
    return p.setY(p.y + HY);
  }
  const r = Math.hypot(x, z) || 1;
  return new THREE.Vector3((x / r) * (HR + lift), y, (z / r) * (HR + lift));
}
const outOf = (p) => new THREE.Vector3(p.x, Math.max(p.y - HY, 0), p.z).normalize(); // 그 자리에서 바깥쪽
// 모자나 털옷을 쓰면 위쪽 머리카락을 눌러 삐져나오지 않게 한다. room 정수리 쪽에서 가장 많이 뜰 수 있는 정도
function pressed(p, room = 0.012) {
  if (!hairNow.hatted || p.y < 0.13) return p;
  const off = new THREE.Vector3(p.x, p.y - HY, p.z);
  const most = mix(HR + 0.05, HR + room, ease(0.13, 0.215, p.y));
  if (off.length() > most) p.copy(off.setLength(most)).setY(p.y + HY);
  return p;
}
const flip = (path) => path.map(([x, ...more]) => [-x, ...more]);
const mirrorOf = (guides) => guides.map(flip).reverse();
const both = (make) => [1, -1].forEach((way) => make(way, (guides) => (way < 0 ? mirrorOf(guides) : guides))); // 오른쪽을 적으면 왼쪽도 만든다.
const mirrored = (half) => [...half.filter(([a]) => a > 0).map(([a, ...more]) => [-a, ...more]).reverse(), ...half]; // 0~180도를 -180~180도로
const fullRound = (half) => [...half, ...half.filter(([a]) => a < 180).map(([a, ...more]) => [360 - a, ...more]).reverse()]; // 0~180도를 0~360도로
const wayOf = (a) => Math.sign(180 - a); // fullRound의 각도에서 바깥쪽이 어느 쪽인지
// 점들을 지나는 매끈한 줄
const curved = (a, b, c, d, u) => b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3));
function curveOf(points, n) {
  const at = (i) => points[Math.min(Math.max(i, 0), points.length - 1)];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * (points.length - 1);
    const k = Math.min(Math.floor(t), points.length - 2);
    return curved(at(k - 1), at(k), at(k + 1), at(k + 2), t - k);
  });
}

/* ---------- 붙이는 법 ---------- */

function solid(kit, at, color) {
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  shape.computeVertexNormals();
  kit.add(shape, color);
}
const paintInTurn = (colors) => { let n = 0; return () => colors[n++]; }; // 삼각형마다 차례로 칠할 색
const glossAt = (y, shine = 0.13) => 1 + shine * Math.max(1 - Math.abs(y - 0.252) / 0.03, 0); // 정수리 둘레의 윤기

// 머리통을 덮는 바탕. 결 사이로 살이 비치지 않게 한다.
// hem [각도, 끝의 높이], from 뿌리의 자리 [x, z], lift [높이, 뜬 정도], tone 어두운 정도, thick 두께
function shellOn(kit, tint, { hem, from = [0, -0.04], lift = [[0, 0.008], [0.3, 0.008]], rows = 9, tone = 0.72, thick = 0.004 }) {
  const count = 40;
  const heart = new THREE.Vector3(0, HY, 0);
  const a = new THREE.Vector3(...crownAt(...from)).sub(heart).normalize();
  const [outer, inner] = [0, thick].map((sink) => Array.from({ length: count + 1 }, (_, c) => {
    const deg = -180 + (360 * c) / count;
    const low = pickAt(hem, deg);
    const b = new THREE.Vector3(...sideAt(deg, Math.max(low, HY))).sub(heart).normalize();
    const angle = Math.max(a.angleTo(b), 0.001);
    const [arc, drop] = [angle * HR, Math.max(HY - low, 0)];
    return Array.from({ length: rows + 1 }, (_, i) => {
      const far = (i / rows) * (arc + drop);
      if (far <= arc) {
        const way = a.clone().multiplyScalar(Math.sin((1 - far / arc) * angle)).addScaledVector(b, Math.sin((far / arc) * angle)).divideScalar(Math.sin(angle));
        return pressed(way.clone().multiplyScalar(HR + pickAt(lift, HY + way.y * HR) - sink).add(heart));
      }
      const y = HY - (far - arc);
      const high = HR + pickAt(lift, y) - sink;
      return new THREE.Vector3(b.x * high, y, b.z * high);
    });
  }));
  const at = [];
  const quad = (p, q, r, s) => [p, q, r, p, r, s].forEach((v) => at.push(v.x, v.y, v.z));
  for (let c = 0; c < count; c += 1) {
    for (let i = 0; i < rows; i += 1) {
      quad(outer[c][i], outer[c][i + 1], outer[c + 1][i + 1], outer[c + 1][i]);
      quad(inner[c][i], inner[c + 1][i], inner[c + 1][i + 1], inner[c][i + 1]);
    }
    quad(outer[c][rows], inner[c][rows], inner[c + 1][rows], outer[c + 1][rows]);
  }
  solid(kit, at, toned(tint, tone));
}

// 길 몇 개 사이를 메우는 면. 돌려주는 at(u, t)의 u는 옆으로, t는 뿌리에서 끝으로 0~1. free: 머리통에 붙지 않은 자리로 적은 길
function clothOf(guides, close, free) {
  const lines = guides.map((path) => curveOf(path, 24).map((p) => (free ? new THREE.Vector3(p[0], p[1], p[2]) : placed(p))));
  return (u, t) => {
    const f = Math.min(Math.max(t, 0), 1) * 24;
    const i = Math.min(Math.floor(f), 23);
    const row = lines.map((line) => line[i].clone().lerp(line[i + 1], f - i).toArray());
    const g = Math.min(Math.max(u, 0), 1) * (row.length - 1);
    const k = Math.min(Math.floor(g), row.length - 2);
    const [a, b, c, d] = [k - 1, k, k + 1, k + 2].map((j) => row[Math.min(Math.max(j, 0), row.length - 1)]);
    const p = new THREE.Vector3(...curved(a, b, c, d, g - k));
    if (free) return p;
    // 머리통과 목 속으로 들어가지 않게
    const off = new THREE.Vector3(p.x, p.y - HY, p.z);
    if (off.length() < HR + close) p.copy(off.setLength(HR + close)).setY(p.y + HY);
    const flat = Math.hypot(p.x, p.z);
    if (p.y < 0.03 && flat < 0.128) p.set((p.x * 0.128) / flat, p.y, (p.z * 0.128) / flat);
    return pressed(p);
  };
}

// 결을 따라 흐르는 머리. guides(뿌리→끝 길 몇 개) 사이를 가닥으로 채운다.
// count 가닥 수, rows 마디 수, open 어디서부터 갈라지는지, tip 끝의 너비, tail 끝이 얼마나 갑자기 가늘어지는지, jag 끝의 들쭉날쭉한 정도, reach 어디까지 내려오는지
// cover 옆 가닥과 겹치는 정도, clump 몇 가닥씩 뭉치는 정도, deep 두께, tone 밝기, wave·turns·phase 물결의 크기와 굽이 수와 시작, seed 모양을 바꾸는 번호, heart 둥글게 말 때의 가운데
function flowOn(kit, tint, guides, { count = 10, rows = 11, open = 0.82, tip = 0.26, tail = 2.2, jag = 0.09, reach = 1, cover = 1.25, clump = 0.35, deep = 0.006, tone = 1, wave = 0, turns = 1.4, phase = 0, seed = 1, heart = null, free = Boolean(heart) } = {}) {
  const at = clothOf(guides, 0.004, free);
  const du = 0.5 / (count - 1);
  const heads = []; // 가닥마다 끝이 모이는 자리
  for (let k = 0, n = 0; k < count; n += 1) {
    const size = Math.min(2 + Math.floor(dice(seed * 13 + n * 4.7) * 2.4), count - k);
    for (let j = 0; j < size; j += 1) heads.push((k + (size - 1) / 2) / (count - 1));
    k += size;
  }
  for (let k = 0; k < count; k += 1) {
    const u = k / (count - 1);
    const long = reach - jag * dice(seed * 31 + k * 7.3);
    const split = Math.min(open + (dice(seed * 17 + k * 3.1) - 0.5) * 0.14, 0.95);
    const lean = (dice(seed * 11 + k * 5.7) - 0.5) * 0.5;
    const line = Array.from({ length: rows + 1 }, (_, i) => {
      const t = i / rows;
      const p = at(u + lean * du * ease(split * 0.6, 1, t) + (heads[k] - u) * clump * ease(split * 0.75, 1, t), t * long);
      if (!wave) return p;
      const beside = at(u + du, t * long).sub(at(u - du, t * long)).normalize();
      const [turn, size] = [(t * turns + phase + dice(seed * 3 + k * 1.9) * 0.16) * Math.PI * 2, wave * ease(0.15, 0.6, t)];
      const out = outOf(p);
      return pressed(p.addScaledVector(beside, Math.sin(turn) * size).addScaledVector(out, (0.5 + 0.5 * Math.cos(turn)) * size));
    });
    const rings = line.map((p, i) => {
      const t = i / rows;
      const way = line[Math.min(i + 1, rows)].clone().sub(line[Math.max(i - 1, 0)]).normalize();
      const out = heart ? p.clone().sub(heart).normalize() : free ? new THREE.Vector3(p.x, 0.06, p.z + 0.02).normalize() : outOf(p);
      const across = new THREE.Vector3().crossVectors(way, out).normalize();
      const up = new THREE.Vector3().crossVectors(across, way).normalize();
      const gap = at(u + du, t * long).distanceTo(at(u - du, t * long)) * (k === 0 || k === count - 1 ? 1.6 : 1) * cover;
      const thin = t < split ? 1 : mix(tip, 1, 1 - ((t - split) / (1 - split)) ** tail);
      const half = Math.max(gap * 0.5 * thin, 0.0008);
      const sag = free ? 0 : (half * half) / (2 * HR);
      const high = deep * mix(0.3, 1, thin) + (k % 2 ? 0.0024 : 0) * (1 - t * 0.4);
      return [[-1, 0], [0.05, 1], [1, 0], [0, -0.4]].map(([v, h]) => p.clone().addScaledVector(across, v * half).addScaledVector(up, (h ? h * high : 0) + (k % 2 ? 0.0012 : 0) - sag * v * v));
    });
    const own = tone * (0.94 + 0.12 * dice(seed * 5 + k * 2.3));
    const [tris, colors] = [[], []];
    const face = (core, a, b, c, color) => {
      const n = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a));
      const [p, q] = n.dot(a.clone().add(b).add(c).divideScalar(3).sub(core)) < 0 ? [c, b] : [b, c]; // 늘 바깥을 보게
      [a, p, q].forEach((v) => tris.push(v.x, v.y, v.z));
      colors.push(color);
    };
    for (let i = 0; i < rows; i += 1) {
      const core = line[i].clone().add(line[i + 1]).multiplyScalar(0.5);
      const color = toned(tint, own * glossAt(core.y));
      for (let j = 0; j < 4; j += 1) {
        const n = (j + 1) % 4;
        face(core, rings[i][j], rings[i][n], rings[i + 1][n], color);
        face(core, rings[i][j], rings[i + 1][n], rings[i + 1][j], color);
      }
    }
    solid(kit, tris, paintInTurn(colors));
  }
}

// 이마가 은은하게 비치는 앞머리. 위는 꽉 차 있고, 아래로 갈수록 굵기가 다른 가닥으로 갈라져 그 사이로 이마가 스며 보인다.
// see 가닥 끝에, gap 가닥 사이에 살색이 섞이는 정도, from 어디서부터 비치는지, locks 가닥의 수, uneven 굵기가 제각각인 정도, thin 끝에서 가늘어지는 정도, slant 끝이 비스듬한 정도, jag 길이가 제각각인 정도
// curl 끝이 바깥으로 도는 정도, lean 한쪽으로 넘기는 앞머리(-1 왼쪽, 1 오른쪽), clear 사이를 비워 밑의 머리나 이마를 그대로 보여준다.
function veilOn(kit, tint, guides, { see = 0.08, gap = 0.66, from = 0.6, locks = 17, uneven = 1.1, thin = 0.5, slant = 0.13, jag = 0.12, curl = 0.03, lean = 0, clear = false, rows = 14, seed = 1 } = {}) {
  const at = clothOf(guides, 0.0035, false);
  const skin = new THREE.Color(hairNow.skin);
  const [tris, colors] = [[], []];
  const cuts = Array.from({ length: locks + 1 }, (_, k) => (k === 0 || k === locks ? k / locks : (k + (dice(seed * 5 + k * 3.7) - 0.5) * uneven) / locks));
  const bunches = Array.from({ length: locks }, (_, k) => {
    const [u0, u1] = [cuts[k], cuts[k + 1]];
    const side = lean || Math.max(-1, Math.min(1, ((u0 + u1) / 2 - 0.5) * 5));
    const peak = 0.5 + side * 0.28 + (dice(seed * 9 + k * 2.3) - 0.5) * 0.36; // 가장 긴 자리: 바깥쪽이 길다.
    const heart = mix(u0, u1, peak);
    const [long, begin] = [1 - jag * dice(seed * 3 + k * 5.1), from + (dice(seed * 7 + k * 4.3) - 0.5) * 0.24];
    const [turn, slim] = [curl * (side + (dice(seed * 11 + k * 6.1) - 0.5) * 0.7), thin * (0.8 + 0.4 * dice(seed * 13 + k * 2.9))];
    const lines = [0, 0.28, 0.52, 0.76, 1].map((v, j) => Array.from({ length: rows + 1 }, (_, i) => {
      const t = (i / rows) * (long - slant * Math.abs(v - peak));
      const p = at(heart + (mix(u0, u1, v) - heart) * (1 - slim * ease(begin - 0.05, 1, t)) + turn * ease(begin - 0.1, 1.05, t), t);
      return p.addScaledVector(outOf(p), (j % 4 ? 0.0022 : 0) * (1 - t * 0.5) - 0.0012 * ease(0.3, 0.8, t));
    }));
    return { lines, begin };
  });
  const strip = (one, two, n, meltAt) => {
    for (let i = 0; i < rows; i += 1) {
      const melt = meltAt((i + 0.5) / rows);
      if (clear && melt > 0.3) break;
      const color = new THREE.Color(tint).multiplyScalar((0.95 + 0.09 * dice(seed * 7 + n * 0.9)) * glossAt(one[i].y)).lerp(skin, melt).getStyle();
      [[one[i], one[i + 1], two[i + 1]], [one[i], two[i + 1], two[i]]].forEach((tri) => {
        tri.forEach((v) => tris.push(v.x, v.y, v.z));
        colors.push(color);
      });
    }
  };
  bunches.forEach(({ lines, begin }, k) => {
    for (let j = 0; j < 4; j += 1) strip(lines[j], lines[j + 1], k * 5 + (j >> 1), (t) => see * ease(begin, 1.05, t));
    if (k < locks - 1) strip(lines[4], bunches[k + 1].lines[0], k * 5 + 3, (t) => mix(gap * ease(begin - 0.16, 0.9, t), 0.94, ease(0.8, 0.98, t)));
  });
  solid(kit, tris, paintInTurn(colors));
}

/* ---------- 자주 쓰는 조각 ---------- */

const NAPE = [[-0.02, -0.12], [0.02, -0.058], [0.04, -0.041], [0.06, -0.025], [0.08, -0.013], [0.1, -0.005], [0.15, 0.004], [0.3, 0.005]]; // 목덜미로 갈수록 붙는 정도 [높이, 뜬 정도]
const NECK = NAPE.map(([y, lift]) => [y, lift + 0.004]);
const napeAt = (y) => pickAt(NAPE, y);
// 짧게 다듬은 옆과 뒤
const tightOn = (kit, tint, low = 0.03) => shellOn(kit, tint, { hem: mirrored([[0, 0.302], [26, 0.292], [42, 0.248], [55, 0.19], [64, 0.13], [72, 0.112], [77, 0.12], [82, 0.165], [99, 0.168], [106, 0.105], [125, low + 0.03], [150, low + 0.006], [180, low]]), lift: NAPE, rows: 12, tone: 0.8 });
// 정수리에서 a쪽으로 흘러내리는 길들. list [각도, 끝의 높이, 끝이 뜬 정도], puff 정수리와 옆의 볼륨, mid 중간의 볼륨
const fallsOf = (list, { from = [0, -0.035], puff = 0.026, mid = 0.024 } = {}) => list.map(([a, y, lift]) => [crownAt(...from, 0.013), sideAt(a, 0.27, puff), sideAt(a, 0.22, puff + 0.003), sideAt(a, mix(0.22, y, 0.45), mid), sideAt(a, mix(0.22, y, 0.8), mix(mid, lift, 0.5)), sideAt(a, y, lift)]);
// 뒤통수에서 등으로 내려오는 아래층
const underOf = (list, out = 3) => list.map(([a, y, lift]) => [sideAt(a, 0.17, 0.012), sideAt(a, 0.09, 0.008), sideAt(a, mix(0.09, y, 0.45), 0.002), sideAt(a, mix(0.09, y, 0.8), 0.008), sideAt(a + wayOf(a) * out, y, lift)]);
// 목에 붙어 모였다가 끝만 바깥으로 빠지는 뒷목 머리. half [각도, 끝의 높이]
const napeOf = (half, flick = 0.03) => fullRound(half).map(([a, y]) => {
  const at = (t) => mix(0.1, y, t);
  return [sideAt(a, 0.18, 0.014), sideAt(a, 0.1, 0), sideAt(a, at(0.4), napeAt(at(0.4)) + 0.01), sideAt(a + wayOf(a) * 2, at(0.75), Math.max(napeAt(at(0.75)), -0.034) + 0.008), sideAt(a + wayOf(a) * 7, y, Math.max(napeAt(y), -0.034) + flick)];
});
// 시스루뱅. 가운데는 눈썹까지, 옆으로 갈수록 광대까지 길어진다. SHEER [끝의 x, 끝의 높이]
const SHEER = [[-0.128, 0.112], [-0.106, 0.142], [-0.07, 0.164], [-0.034, 0.172], [0, 0.174], [0.034, 0.172], [0.07, 0.164], [0.106, 0.142], [0.128, 0.112]];
const bangsOf = (ends, puff = 0.028) => ends.map(([x, y]) => [crownAt(x * 0.25, 0, 0.014), crownAt(x * 0.5, 0.082, puff), browAt(x * 0.68, 0.262, puff + 0.004), browAt(x * 0.82, 0.224, puff), browAt(x * 0.93, mix(0.224, y, 0.6), puff * 0.55), browAt(x, y, 0.008)]);
const sheerOn = (kit, tint, seed, { narrow = 1, puff, ...more } = {}) => veilOn(kit, tint, bangsOf(SHEER.map(([x, y]) => [x * narrow, y]), puff), { ...more, seed });
// 앞머리와 옆머리를 잇는 머리: 관자놀이에서 광대 옆으로 비스듬히 흘러 옆머리에 얹힌다.
const templeOn = (kit, tint, { low = 0.108, lift = 0.03, count = 9, seed = 1 } = {}) => both((way, m) => flowOn(kit, tint, m([
  [crownAt(0.018, 0.05, 0.016), crownAt(0.05, 0.09, lift), browAt(0.082, 0.252, lift + 0.004), browAt(0.103, 0.212, lift), browAt(0.113, 0.174, lift * 0.62), browAt(0.117, 0.146, 0.012)],
  [crownAt(0.014, 0.04, 0.016), crownAt(0.06, 0.08, lift + 0.003), browAt(0.1, 0.244, lift + 0.008), browAt(0.122, 0.198, lift + 0.004), browAt(0.13, mix(0.198, low, 0.55), lift * 0.72), browAt(0.131, low + 0.012, 0.014)],
  [crownAt(0.01, 0.03, 0.016), crownAt(0.07, 0.066, lift + 0.004), sideAt(52, 0.232, lift + 0.01), sideAt(57, 0.184, lift + 0.008), sideAt(60, mix(0.184, low, 0.55), lift * 0.85), sideAt(59, low - 0.008, 0.018)],
]), { count, rows: 12, open: 0.7, tip: 0.2, jag: 0.14, clump: 0.4, seed: seed + (way < 0 ? 3 : 0) }));
// 가르마에서 한쪽으로 넘긴 앞머리: 볼륨 있는 밑머리 위에 끝이 자연스러운 앞머리를 얹는다. way 넘기는 쪽
function sweepOn(kit, tint, guides, way, { count = 16, locks = 10, seed = 1, ...more } = {}) {
  flowOn(kit, tint, guides, { count, rows: 12, reach: 0.82, open: 0.8, tip: 0.3, jag: 0.06, tone: 0.93, seed });
  veilOn(kit, tint, guides.map((path) => path.map(([x, y, z, lift]) => [x, y, z, lift + 0.006])), { locks, lean: way, clear: true, see: 0, seed: seed + 1, ...more });
}
// 머리 끝에서 묶은 곳(tie)까지 두피를 따라 빗은 결. edges 머리가 시작하는 자리들
const HAIRLINE = [[0, 0.262], [28, 0.25], [48, 0.218], [62, 0.17], [80, 0.172], [100, 0.17], [116, 0.108], [142, 0.066], [180, 0.052]];
const COMBED = { lift: NAPE, rows: 12, tone: 0.78, hem: mirrored([[0, 0.255], [30, 0.245], [46, 0.215], [58, 0.17], [66, 0.128], [74, 0.12], [82, 0.166], [99, 0.17], [108, 0.12], [130, 0.075], [155, 0.055], [180, 0.05]]) }; // 묶은 머리의 바탕
const edgeAt = ([a, y]) => sideAt(a, y, y < 0.15 ? napeAt(y) + 0.003 : 0.007);
function combOn(kit, tint, edges, [x, y, z], { count = 37, high = 0.008, tone = 0.98, seed = 1 } = {}) {
  const goal = new THREE.Vector3(x, y - HY, z).normalize();
  flowOn(kit, tint, edges.map((edge) => {
    const from = placed(edge).setY(edge[1] - HY).normalize();
    return [0, 0.25, 0.5, 0.75, 1].map((t) => { const p = from.clone().lerp(goal, t).setLength(HR + high + Math.sin(t * Math.PI) * 0.008); return [p.x, HY + p.y, p.z, 0]; });
  }), { count, rows: 7, open: 0.98, tip: 0.9, jag: 0, cover: 1.2, deep: 0.004, tone, free: true, seed });
}
// 묶은 곳에서 늘어지는 꼬리. way 가운데 길 [x, y, z, 가로 굵기, 세로 굵기] (묶은 곳이 원점)
function tailOn(kit, tint, [kx, ky, kz], way, more = {}) {
  const guides = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return way.map(([x, y, z, w, d]) => [kx + x + Math.cos(a) * w, ky + y + (y > 0 ? Math.sin(a) * d * 0.7 : 0), kz + z + Math.sin(a) * d, 0]); });
  flowOn(kit, tint, guides, { count: 19, rows: 17, open: 0.86, tip: 0.3, jag: 0.1, cover: 2.1, wave: 0.005, turns: 1.4, deep: 0.014, clump: 0.2, free: true, ...more });
}
// 묶은 머리에서 귀 앞으로 빠져나온 잔머리
const wispOn = (kit, tint, seed) => both((way, m) => flowOn(kit, tint, m([
  [sideAt(44, 0.24, 0.012), sideAt(50, 0.2, 0.018), sideAt(54, 0.15, 0.017), sideAt(52, 0.1, 0.009), sideAt(47, 0.064, 0.005)],
  [sideAt(52, 0.232, 0.01), sideAt(57, 0.19, 0.014), sideAt(60, 0.142, 0.013), sideAt(59, 0.098, 0.008), sideAt(55, 0.07, 0.005)],
]), { count: 4, open: 0.3, jag: 0.13, cover: 0.9, deep: 0.005, seed }));
// 머리 끈
const tieOn = (kit, [x, y, z], tilt, roll = 0, color = '#2b2a33') => kit.add(new THREE.TorusGeometry(0.021, 0.01, 5, 9).rotateX(tilt + (roll ? Math.PI / 2 : 0)).rotateZ(-roll), color, x, y + 0.004, z - 0.002);
// 긴 머리의 뒤와 바탕: 매끈하게 등까지 내려온다.
function longBack(kit, tint, seed) {
  shellOn(kit, tint, { hem: mirrored([[0, 0.262], [34, 0.24], [48, 0.16], [60, 0.06], [74, -0.03], [96, -0.13], [180, -0.16]]), from: [0, 0], lift: [[-0.16, 0.014], [-0.06, 0.004], [0.02, -0.004], [0.08, 0.006], [0.2, 0.012], [0.3, 0.017]], rows: 12, tone: 0.7, thick: 0.006 });
  flowOn(kit, tint, underOf(fullRound([[102, -0.25, 0.026], [136, -0.264, 0.026], [180, -0.27, 0.026]]), 1), { count: 24, rows: 14, open: 0.9, tip: 0.45, jag: 0.05, clump: 0.2, cover: 1.5, deep: 0.007, tone: 0.88, seed });
  flowOn(kit, tint, fullRound([[78, -0.1, 0.022], [110, -0.14, 0.026], [180, -0.165, 0.028]]).map(([a, y, lift]) => [crownAt(0, -0.045, 0.016), sideAt(a, 0.266, 0.031), sideAt(a, 0.21, 0.036), sideAt(a, 0.13, 0.034), sideAt(a, 0.05, 0.022), sideAt(a, mix(0.05, y, 0.55), 0.016), sideAt(a, y, lift)]), { count: 30, rows: 14, open: 0.88, tip: 0.36, jag: 0.08, clump: 0.25, cover: 1.35, seed: seed + 2 });
}
// 볼 옆으로 매끈하게 흘러 가슴께까지 내려오는 옆머리
const sideFall = (kit, tint, seed) => both((way, m) => flowOn(kit, tint, m([
  [crownAt(0, 0.07, 0.014), browAt(0.06, 0.27, 0.03), browAt(0.104, 0.224, 0.034), browAt(0.133, 0.168, 0.029), browAt(0.141, 0.104, 0.021), sideAt(56, 0.03, 0.016), sideAt(53, -0.06, 0.018), sideAt(49, -0.13, 0.016)],
  [crownAt(0, 0.035, 0.016), crownAt(0.08, 0.056, 0.034), sideAt(60, 0.214, 0.038), sideAt(65, 0.15, 0.034), sideAt(67, 0.084, 0.024), sideAt(67, 0.01, 0.018), sideAt(65, -0.08, 0.024), sideAt(62, -0.16, 0.022)],
  [crownAt(0, -0.03, 0.016), sideAt(98, 0.266, 0.032), sideAt(98, 0.21, 0.038), sideAt(99, 0.144, 0.035), sideAt(100, 0.076, 0.024), sideAt(101, 0, 0.018), sideAt(101, -0.09, 0.028), sideAt(101, -0.185, 0.03)],
]), { count: 16, rows: 16, open: 0.93, tip: 0.5, jag: 0.06, clump: 0.2, cover: 1.45, seed: seed + (way < 0 ? 0 : 2) }));

/* ---------- 곱슬, 꼰 줄, 솟은 뭉치 ---------- */

// 고리들을 이어 도톰한 가닥의 겉면을 만든다. line 가운데 줄, rings 자리마다의 둘레, colorAt(몇 번째 마디, 둘레의 몇 번째)
function skinOn(kit, line, rings, colorAt) {
  const [tris, colors] = [[], []];
  const many = rings[0].length;
  for (let i = 0; i < rings.length - 1; i += 1) {
    const core = line[i].clone().add(line[i + 1]).multiplyScalar(0.5);
    for (let j = 0; j < many; j += 1) {
      const n = (j + 1) % many;
      const color = colorAt(i, j);
      [[rings[i][j], rings[i][n], rings[i + 1][n]], [rings[i][j], rings[i + 1][n], rings[i + 1][j]]].forEach(([a, b, c]) => {
        // 늘 바깥을 보게 뒤집는다.
        const normal = b.clone().sub(a).cross(c.clone().sub(a));
        const [p, q] = normal.dot(a.clone().add(b).add(c).divideScalar(3).sub(core)) < 0 ? [c, b] : [b, c];
        [a, p, q].forEach((v) => tris.push(v.x, v.y, v.z));
        colors.push(color);
      });
    }
  }
  solid(kit, tris, paintInTurn(colors));
}
const wayAt = (line, i) => line[Math.min(i + 1, line.length - 1)].clone().sub(line[Math.max(i - 1, 0)]).normalize(); // 줄이 그 자리에서 가는 쪽
// 뽀글뽀글한 곱슬: 납작한 공을 겉면에 촘촘히 올린다. spots [{ p 자리, n 바깥쪽 }], size 컬의 크기
function curlsOn(kit, tint, spots, { size = 0.036, seed = 1 } = {}) {
  spots.forEach(({ p, n }, i) => {
    const [a, b, c] = [1.3, 2.7, 4.9].map((k) => dice(seed * 7 + i * k));
    const r = size * (0.82 + 0.4 * a);
    const lean = n.clone().add(new THREE.Vector3(b - 0.5, c - 0.5, a - 0.5).multiplyScalar(0.6)).normalize();
    const ball = new THREE.SphereGeometry(r, 7, 5).scale(1, 1, 0.8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), lean));
    const at = p.clone().addScaledVector(n, -r * 0.35);
    // 모자 밑에서는 컬의 두께까지 셈해서 더 깊이 누른다.
    if (hairNow.hatted && at.y > HY) at.setY(at.y - HY).clampLength(0, HR - 0.006).setY(at.y + HY);
    const tone = 0.86 + 0.2 * b;
    kit.add(ball, (x, y, z) => toned(tint, tone * (0.78 + (0.2 * Math.max(x * n.x + y * n.y + z * n.z, 0) + 0.12 * y) / r)), at.x, at.y, at.z);
    kit.parts.at(-1).grain = 'curl'; // 물들일 때 알아본다(dyeOn).
  });
}
// 꼬아 만든 굵은 줄 하나. path 자리들, thick 굵기, bead 끝에 끼운 구슬의 색
function ropeOn(kit, tint, path, thick, { tone = 1, seed = 1, bead = '' } = {}) {
  const line = path.map((p) => pressed(placed(p), -0.004)); // 줄의 굵기만큼 더 누른다.
  const rows = line.length - 1;
  const rings = line.map((p, i) => {
    const way = wayAt(line, i);
    const side = new THREE.Vector3(0.31, 0.2, 0.93).cross(way).normalize();
    const up = side.clone().cross(way);
    const r = thick * (i % 2 ? 0.78 : 1.08) * (i / rows > 0.9 ? 0.7 : 1) * (0.9 + 0.2 * dice(seed * 3 + i * 1.7));
    return Array.from({ length: 6 }, (_, j) => { const a = (j / 6) * Math.PI * 2 + i * 0.5; return p.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r); });
  });
  skinOn(kit, line, rings, (i, j) => toned(tint, tone * (i % 2 ? 0.86 : 1.02) * (0.94 + 0.12 * dice(seed * 5 + i * 2.1 + j))));
  const [end, near] = [line[rows], line[rows - 2]];
  kit.ball(thick * 0.75, end.x, end.y, end.z, toned(tint, tone * 0.9), 5);
  kit.parts.at(-1).grain = 'end';
  if (bead) kit.ball(thick * 1.45, near.x, near.y, near.z, bead, 6);
}
// 끝이 가늘어지는 도톰한 깃. path [x, y, z] 길, wide 너비, out 납작한 쪽이 보는 방향, full 어디까지 통통한지(0~1)
function bladeOn(kit, tint, path, wide, out, { thick = 0.35, tone = 1, rows = 10, full = 0.35, taper = 1.7 } = {}) {
  const line = curveOf(path, rows).map((p) => new THREE.Vector3(...p));
  const face = new THREE.Vector3(...out).normalize();
  const rings = line.map((p, i) => {
    const t = i / rows;
    const way = wayAt(line, i);
    const across = way.clone().cross(face).normalize();
    const up = across.clone().cross(way).normalize();
    const half = wide * 0.5 * (t < full ? mix(0.7, 1, t / full) : Math.max(1 - ((t - full) / (1 - full)) ** taper, 0.02));
    return [[-1, 0], [-0.35, 0.8], [0.25, 1], [1, 0], [0, -0.7]].map(([v, h]) => p.clone().addScaledVector(across, v * half).addScaledVector(up, h * half * thick));
  });
  skinOn(kit, line, rings, (i, j) => toned(tint, tone * (0.9 + 0.08 * (j % 3)) * mix(0.94, 1.08, i / rows)));
}
// 하늘로 치솟는 뭉치들. 가운데에 모가 서서 양쪽의 밝기가 갈린다.
// list [뿌리의 옆 각도, 뿌리의 눕는 각도(0이 정수리), 뻗는 옆 각도, 뻗는 눕는 각도, 길이, 너비, 끝이 위로 휘는 정도]
const pointOf = (deg, tilt) => new THREE.Vector3(Math.sin(degOf(deg)) * Math.sin(degOf(tilt)), Math.cos(degOf(tilt)), Math.cos(degOf(deg)) * Math.sin(degOf(tilt)));
function flamesOn(kit, tint, list, tone = 1) {
  const [rows, full, thick] = [7, 0.3, 0.8];
  list.forEach(([deg, tilt, side, lean, long, wide, bend = 0], i) => {
    const [out, way] = [pointOf(deg, tilt), pointOf(side, lean)];
    const root = out.clone().multiplyScalar(HR - 0.035).setY(out.y * (HR - 0.035) + HY);
    const at = (t, puff, k) => root.clone().addScaledVector(way, long * t).addScaledVector(out, puff).add(new THREE.Vector3(-way.x * k, k * 0.6, -way.z * k)).toArray();
    const line = curveOf([at(0, 0, 0), at(0.35, 0.018, -bend * 0.25), at(0.7, 0.014, bend * 0.1), at(1, 0, bend)], rows).map((p) => new THREE.Vector3(...p));
    const face = out.clone().addScaledVector(way, -out.dot(way));
    if (face.length() < 0.15) face.set(0, 0, 1).addScaledVector(way, -way.z);
    const rings = line.map((p, k) => {
      const t = k / rows;
      const on = wayAt(line, k);
      const across = on.clone().cross(face).normalize();
      const up = across.clone().cross(on).normalize();
      const half = wide * 0.5 * (t < full ? mix(0.82, 1, t / full) : Math.max(1 - ((t - full) / (1 - full)) ** 1.25, 0.015));
      return [[-1, 0], [-0.5, 0.72], [0.12, 1], [1, 0], [0, -1]].map(([v, h]) => p.clone().addScaledVector(across, v * half).addScaledVector(up, h * half * thick));
    });
    const own = tone * (0.96 + 0.08 * dice(i * 3.1 + 2));
    skinOn(kit, line, rings, (k, j) => toned(tint, own * [1.06, 1.1, 0.93, 0.8, 0.8][j]));
  });
}

/* ---------- 무지개 염색 ---------- */

const RAINBOW = ['#f0444f', '#fb8b3c', '#f8d13c', '#4cc46a', '#38aeea', '#5a62e8', '#b050e0'];
const PASTEL = ['#ff9ec4', '#ffc3a0', '#fff0a6', '#a8ecc6', '#9fd6ff', '#c0b2ff', '#f3aef0'];
// 자리마다 색이 다른 염색. 모습의 tint에 '이름 본래 색'으로 적는다('tips #2b211c').
// band 색띠, ring: 색띠의 끝과 처음이 이어지는지, at(자리) 색띠의 어디인지(0~1), much(자리) 물든 정도(없으면 다 물든다. 덜 물든 데는 본래 색이다)
// 자리 { down 머리 전체에서 정수리 0, 맨 끝 1, along 그 가닥에서 뿌리 0, 끝 1, turn 앞이 0인 각도, own 가닥마다 다른 -0.5~0.5 }
const RAINBOWS = {
  down: { name: '무지개', band: RAINBOW, at: ({ down }) => down * 1.04 - 0.02 },
  locks: { name: '가닥마다 무지개', band: RAINBOW, at: ({ turn, own }) => (Math.abs(turn) > 100 ? (((turn + 360) % 360) - 100) / 160 : (turn + 100) / 200) + own * 0.12 },
  soft: { name: '파스텔 무지개', band: PASTEL, ring: true, at: ({ down, turn, own }) => down * 0.85 + Math.sin(degOf(turn)) * 0.17 + own * 0.16 + 0.1 },
  tips: { name: '끝만 무지개', band: RAINBOW, ring: true, at: ({ turn, own }) => (turn + 180) / 180 + own * 0.1, much: ({ along, own }) => ease(0.4, 0.68, along + own * 0.18) },
};
// tint를 나눈다. kind: RAINBOWS의 이름(한 가지 색이면 ''), plain: 본래 색
function dyeOf(tint) {
  const [kind, plain] = tint.split(' ');
  return RAINBOWS[kind] ? { kind, plain } : { kind: '', plain: tint };
}
// make(머리색)가 만드는 머리카락을 자리마다 다르게 물들인다.
// 머리는 빨강만, 비치는 살은 파랑만 든 색으로 만들게 해서 밝기와 살이 섞인 정도를 따로 읽는다. 초록이 든 것은 머리끈이나 구슬이라 그대로 둔다.
// 조각의 grain: 'curl' 뽀글뽀글한 알갱이, 'end' 앞 가닥의 끝마디, 'root' 끝이 안 보이는 가닥
function dyeOn(kit, { kind, plain }, make) {
  const { band, ring, at, much } = RAINBOWS[kind];
  const [code, from, skin] = ['#800000', kit.parts.length, new THREE.Color(hairNow.skin)];
  const own = hairNow.skin;
  hairNow.skin = '#0000ff';
  make(code);
  hairNow.skin = own;
  const [full, base, ink] = [new THREE.Color(code).r, new THREE.Color(plain), new THREE.Color()];
  const inks = band.map((color) => new THREE.Color(color));
  const last = ring ? inks.length : inks.length - 1;
  const locks = kit.parts.slice(from).filter(({ attributes: { color } }) => color.getY(0) < 0.001).map((part) => ({ part, ...strandOf(part) }));
  const [top, foot] = [Math.max(...locks.map(({ high }) => high)), Math.min(...locks.map(({ low }) => low))];
  const grainy = locks.filter(({ part }) => part.grain === 'curl').length > 40; // 알갱이로 덮은 머리는 가닥이 없으니 머리 전체에서의 자리로 친다.
  const few = locks.filter(({ lone, part }) => lone && !part.grain); // 날개나 벼슬처럼 가닥이 몇 없으면 차례대로 색을 나눠 갖는다.
  if (few.length > 3 && few.length < 14) few.forEach((lock, n) => { lock.angle = (n / (few.length - 1)) * 196 - 98; });
  const spot = { down: 0, along: 0, turn: 0, own: 0 };
  locks.forEach(({ part, high, low, lone, angle, rising, flat }, n) => {
    const { position, color } = part.attributes;
    if (part.grain !== 'end') spot.own = lone && !grainy ? dice(n * 3.1 + 1) - 0.5 : 0; // 가닥의 끝마디는 앞의 가닥과 같은 색으로 잇는다.
    if (part.grain !== 'end' && lone) spot.turn = angle;
    for (let i = 0; i < position.count; i += 1) {
      const y = position.getY(i);
      spot.down = (top - y) / (top - foot);
      spot.along = part.grain === 'end' ? 1 : part.grain === 'root' ? 0 : grainy ? Math.min(spot.down * 1.3, 1) : (rising ? y - low : high - y) / (high - low);
      if (flat) spot.along *= 1 - ease(0.21, 0.28, y); // 머리통에 붙은 가닥은 정수리에서 끝나도 그 자리는 뿌리다.
      if (!lone) spot.turn = (Math.atan2(position.getX(i), position.getZ(i)) * 180) / Math.PI;
      const t = at(spot);
      const far = (ring ? t - Math.floor(t) : Math.min(Math.max(t, 0), 1)) * last;
      const k = Math.min(Math.floor(far), last - 1);
      ink.copy(inks[k]).lerp(inks[(k + 1) % inks.length], far - k);
      if (much) ink.lerp(base, 1 - much(spot));
      const [bright, melt] = [color.getX(i) / full, color.getZ(i)];
      color.setXYZ(i, ink.r * bright + skin.r * melt, ink.g * bright + skin.g * melt, ink.b * bright + skin.b * melt);
    }
  });
}
// 머리카락 조각의 생김새. high 맨 위, low 맨 아래, lone: 가닥 하나인지(머리통을 둘러싼 조각이 아닌지), angle 그 가닥이 있는 쪽, rising: 위로 솟아서 위가 끝인지, flat: 머리통에 붙어 있는지
function strandOf({ grain, attributes: { position } }) {
  let [high, low, close, far, tall, x, z, left, right] = [-9, 9, 0, 0, 0, 0, 0, 9, -9];
  for (let i = 0; i < position.count; i += 1) {
    const y = position.getY(i);
    const off = Math.hypot(position.getX(i), y - HY, position.getZ(i));
    if (y < low) [low, close] = [y, off];
    if (off > far) [far, tall] = [off, y];
    high = Math.max(high, y);
    [left, right] = [Math.min(left, position.getX(i)), Math.max(right, position.getX(i))];
    x += position.getX(i) / position.count;
    z += position.getZ(i) / position.count;
  }
  const lone = Boolean(grain) || (right - left < HR * 1.3 && Math.hypot(x, z) > 0.05);
  return { high, low, lone, angle: (Math.atan2(x, z) * 180) / Math.PI, rising: far > HR + 0.09 && tall > high - 0.06 && close < HR + 0.07, flat: far < HR + 0.075 };
}

/* ---------- 머리들 ----------
   make(kit, tint, hatted): hatted면 모자나 털옷을 쓴 것. ears: false면 귀가 머리카락에 가려 그리지 않는다. tall: 정수리보다 얼마나 솟는지(창에서 그만큼 물러나 본다). kind: 고르는 창에서 묶이는 곳(HAIR_KINDS)
   name: 창에는 보이지 않고 화면을 읽어 주는 프로그램만 읽는다. */

const HAIRS = {
  // 짧은 머리
  comma: { name: '쉼표 머리', kind: 'man', make(kit, tint) {
    tightOn(kit, tint);
    shellOn(kit, tint, { hem: [[-180, 0.15], [-110, 0.18], [-80, 0.19], [-60, 0.2], [-35, 0.25], [-16, 0.3], [20, 0.302], [32, 0.285], [45, 0.25], [62, 0.2], [80, 0.19], [110, 0.18], [180, 0.15]], from: [0.012, 0], lift: [[0.1, 0.008], [0.3, 0.012]] });
    flowOn(kit, tint, fallsOf([[86, 0.166, 0.01], [108, 0.142, 0.008], [140, 0.095, 0], [180, 0.082, -0.004], [220, 0.095, 0], [252, 0.142, 0.008], [274, 0.166, 0.01]], { from: [0.012, -0.035], mid: 0.022 }), { count: 31, tip: 0.16, jag: 0.14, tone: 0.95, seed: 3 });
    // 넓은 쪽: 가르마에서 솟아 이마를 덮고, 안쪽 가닥일수록 눈썹 위에서 안으로 휜다.
    sweepOn(kit, tint, [
      [crownAt(0.012, -0.03, 0.014), crownAt(-0.07, -0.02, 0.034), sideAt(-88, 0.222, 0.034), sideAt(-88, 0.196, 0.027), sideAt(-88, 0.176, 0.018), sideAt(-85, 0.162, 0.01)],
      [crownAt(0.012, 0.01, 0.016), crownAt(-0.066, 0.03, 0.038), sideAt(-64, 0.226, 0.038), sideAt(-64, 0.193, 0.03), sideAt(-62, 0.166, 0.018), sideAt(-55, 0.146, 0.01)],
      [crownAt(0.012, 0.045, 0.018), crownAt(-0.05, 0.068, 0.042), browAt(-0.1, 0.236, 0.042), browAt(-0.118, 0.202, 0.031), browAt(-0.113, 0.175, 0.019), browAt(-0.091, 0.159, 0.01)],
      [crownAt(0.012, 0.075, 0.018), crownAt(-0.03, 0.096, 0.044), browAt(-0.064, 0.246, 0.044), browAt(-0.08, 0.21, 0.032), browAt(-0.073, 0.184, 0.02), browAt(-0.048, 0.17, 0.012)],
      [crownAt(0.012, 0.1, 0.016), browAt(-0.004, 0.282, 0.038), browAt(-0.026, 0.252, 0.042), browAt(-0.036, 0.216, 0.033), browAt(-0.028, 0.19, 0.022), browAt(0.002, 0.176, 0.014)],
    ], 1, { count: 18, locks: 14, from: 0.66, curl: 0.02, jag: 0.1, seed: 5 });
    // 좁은 쪽: 이마를 조금 드러내고 관자놀이로 둥글게 떨어진다.
    sweepOn(kit, tint, [
      [crownAt(0.012, 0.1, 0.016), browAt(0.02, 0.284, 0.034), browAt(0.044, 0.261, 0.039), browAt(0.074, 0.225, 0.033), browAt(0.097, 0.188, 0.021), browAt(0.097, 0.16, 0.01)],
      [crownAt(0.012, 0.07, 0.018), crownAt(0.05, 0.088, 0.042), browAt(0.094, 0.242, 0.04), sideAt(56, 0.202, 0.031), sideAt(60, 0.17, 0.018), sideAt(56, 0.143, 0.009)],
      [crownAt(0.012, 0.02, 0.016), crownAt(0.074, 0.03, 0.038), sideAt(72, 0.226, 0.037), sideAt(75, 0.192, 0.028), sideAt(75, 0.167, 0.017), sideAt(72, 0.15, 0.01)],
      [crownAt(0.012, -0.03, 0.014), crownAt(0.074, -0.02, 0.034), sideAt(90, 0.222, 0.034), sideAt(90, 0.196, 0.027), sideAt(90, 0.176, 0.018), sideAt(88, 0.162, 0.01)],
    ], 1, { count: 15, locks: 11, from: 0.66, curl: 0.02, jag: 0.1, seed: 9 });
  } },
  dandy: { name: '시스루 댄디컷', kind: 'man', make(kit, tint) {
    tightOn(kit, tint);
    shellOn(kit, tint, { hem: mirrored([[0, 0.25], [40, 0.225], [60, 0.19], [110, 0.18], [180, 0.15]]), lift: [[0.1, 0.008], [0.3, 0.012]] });
    // 가르마 없이 정수리에서 갈라져, 왼쪽은 왼쪽으로 오른쪽은 오른쪽으로 넘어간다.
    flowOn(kit, tint, fullRound([[44, 0.155, 0.008], [62, 0.143, 0.01], [84, 0.162, 0.013], [108, 0.138, 0.009], [140, 0.092, 0], [180, 0.08, -0.004]]).map(([a, y, lift]) => {
      const w = a > 180 ? a - 360 : a;
      const lead = Math.abs(w) < 100 ? 0.82 : 1;
      return [crownAt(0, -0.012, 0.014), sideAt(w * lead, 0.276, 0.032), sideAt(w * mix(lead, 1, 0.4), 0.232, 0.036), sideAt(w * mix(lead, 1, 0.8), mix(0.232, y, 0.45), 0.031), sideAt(w * 1.01, mix(0.232, y, 0.8), 0.018), sideAt(w * 1.03, y, lift)];
    }), { count: 38, tone: 0.97, seed: 13 });
    veilOn(kit, tint, [[-62, 0.134], [-46, 0.148], [-28, 0.16], [-10, 0.165], [10, 0.165], [28, 0.16], [46, 0.148], [62, 0.134]].map(([a, y]) => [crownAt(0, -0.012, 0.014), sideAt(a * 0.74, 0.288, 0.03), sideAt(a * 0.82, 0.254, 0.036), sideAt(a * 0.9, 0.216, 0.031), sideAt(a * 0.97, mix(0.216, y, 0.6), 0.018), sideAt(a * 1.05, y, 0.008)]), { locks: 16, seed: 17 });
  } },
  leaf: { name: '리프펌', kind: 'man', make(kit, tint) {
    tightOn(kit, tint, 0);
    shellOn(kit, tint, { hem: [[-180, 0.13], [-110, 0.18], [-78, 0.19], [-56, 0.21], [-32, 0.262], [-14, 0.284], [8, 0.286], [22, 0.274], [40, 0.24], [56, 0.21], [78, 0.19], [110, 0.18], [180, 0.13]], from: [0.012, -0.005], lift: [[0.1, 0.008], [0.3, 0.013]] });
    // 뒷목: 목선을 따라 붙으며 좁아지고 끝만 살짝 뜬다.
    flowOn(kit, tint, fullRound([[106, 0.03, -0.036], [124, -0.022, -0.05], [150, -0.058, -0.052], [180, -0.072, -0.05]]).map(([a, y, lift]) => {
      const w = 180 + (a - 180) * 0.86;
      const [high, low] = [mix(0.112, y, 0.38), mix(0.112, y, 0.72)];
      return [sideAt(a, 0.17, 0.016), sideAt(a, 0.112, 0.008), sideAt(mix(a, w, 0.4), high, napeAt(high) + 0.012), sideAt(mix(a, w, 0.8), low, Math.max(napeAt(low), -0.06) + 0.01), sideAt(w, y, lift + 0.012)];
    }), { count: 21, rows: 12, open: 0.76, tip: 0.2, tail: 1.8, jag: 0.14, cover: 1.5, tone: 0.86, seed: 43 });
    // 뒤통수: 부풀었다가 층이 지며 목덜미로 모인다.
    flowOn(kit, tint, fullRound([[84, 0.15, 0.016], [104, 0.118, 0.012], [130, 0.066, -0.004], [156, 0.04, -0.016], [180, 0.032, -0.02]]).map(([a, y, lift]) => {
      const w = a > 180 ? a - 360 : a;
      return [crownAt(0.012, -0.03, 0.024), sideAt(w, 0.278, 0.05), sideAt(w, 0.228, 0.048), sideAt(w * 1.01, mix(0.228, y, 0.42), 0.04), sideAt(w * 1.03, mix(0.228, y, 0.76), mix(0.028, lift, 0.5)), sideAt(Math.min(w * 1.05, 180), y, lift)];
    }), { count: 30, rows: 12, open: 0.78, tip: 0.2, tail: 1.8, jag: 0.16, clump: 0.4, tone: 0.95, seed: 45 });
    // 넓은 쪽: 뿌리가 높이 솟았다가 눈가까지 떨어지고, 끝은 귀 쪽으로 크게 휘어 넘어간다.
    sweepOn(kit, tint, [
      [crownAt(0.012, 0.085, 0.024), browAt(0.02, 0.288, 0.064), browAt(0.029, 0.264, 0.068), browAt(0.032, 0.228, 0.054), browAt(0.036, 0.19, 0.033), browAt(0.052, 0.16, 0.014), browAt(0.078, 0.142, 0.009)],
      [crownAt(0.012, 0.065, 0.026), crownAt(0.05, 0.084, 0.068), browAt(0.076, 0.252, 0.068), browAt(0.087, 0.213, 0.053), browAt(0.096, 0.178, 0.03), browAt(0.112, 0.154, 0.016), sideAt(60, 0.14, 0.012)],
      [crownAt(0.012, 0.03, 0.026), crownAt(0.072, 0.04, 0.062), sideAt(56, 0.238, 0.06), sideAt(60, 0.2, 0.046), sideAt(66, 0.172, 0.03), sideAt(76, 0.155, 0.02), sideAt(84, 0.15, 0.02)],
      [crownAt(0.012, -0.015, 0.02), sideAt(76, 0.274, 0.056), sideAt(80, 0.234, 0.054), sideAt(86, 0.2, 0.044), sideAt(94, 0.178, 0.032), sideAt(104, 0.16, 0.024), sideAt(112, 0.146, 0.018)],
    ], 1, { count: 18, locks: 14, from: 0.6, jag: 0.1, curl: 0.045, rows: 16, seed: 47 });
    // 좁은 쪽: 이마 옆으로 둥글게 떨어지는 커튼
    sweepOn(kit, tint, [
      [crownAt(0.012, -0.015, 0.02), sideAt(-76, 0.274, 0.056), sideAt(-80, 0.234, 0.054), sideAt(-86, 0.2, 0.044), sideAt(-94, 0.178, 0.032), sideAt(-104, 0.16, 0.024), sideAt(-112, 0.146, 0.018)],
      [crownAt(0.012, 0.03, 0.026), crownAt(-0.06, 0.044, 0.062), sideAt(-56, 0.238, 0.059), sideAt(-61, 0.198, 0.046), sideAt(-66, 0.166, 0.03), sideAt(-70, 0.142, 0.018), sideAt(-74, 0.126, 0.014)],
      [crownAt(0.012, 0.065, 0.026), crownAt(-0.03, 0.086, 0.068), browAt(-0.066, 0.254, 0.068), browAt(-0.094, 0.213, 0.055), browAt(-0.112, 0.175, 0.036), browAt(-0.122, 0.144, 0.018), browAt(-0.13, 0.12, 0.011)],
      [crownAt(0.012, 0.085, 0.024), browAt(0.001, 0.288, 0.06), browAt(-0.02, 0.265, 0.066), browAt(-0.048, 0.229, 0.055), browAt(-0.07, 0.191, 0.036), browAt(-0.084, 0.158, 0.017), browAt(-0.098, 0.134, 0.01)],
    ], -1, { count: 16, locks: 11, from: 0.56, jag: 0.1, curl: 0.06, rows: 16, seed: 53 });
  } },
  as: { name: '애즈펌', kind: 'man', make(kit, tint) {
    tightOn(kit, tint);
    shellOn(kit, tint, { hem: [[-180, 0.15], [-110, 0.18], [-60, 0.19], [-38, 0.24], [-20, 0.28], [-8, 0.288], [6, 0.276], [30, 0.24], [60, 0.19], [110, 0.18], [180, 0.15]], from: [-0.012, -0.01], lift: [[0.1, 0.008], [0.3, 0.014]], tone: 0.7 });
    flowOn(kit, tint, fallsOf(fullRound([[80, 0.16, 0.016], [108, 0.138, 0.012], [140, 0.096, 0.002], [180, 0.084, 0]]), { from: [-0.008, -0.035], puff: 0.038, mid: 0.034 }), { count: 24, rows: 15, open: 0.68, tip: 0.18, tail: 1.6, jag: 0.17, clump: 0.65, cover: 1.4, tone: 0.94, wave: 0.0065, turns: 1.6, deep: 0.008, seed: 23 });
    // 넓은 쪽: 둥글게 부풀어 이마를 덮고, 안쪽 끝은 미간에서 쉼표처럼 돌아 나온다.
    sweepOn(kit, tint, [
      [crownAt(-0.012, 0.1, 0.018), browAt(-0.013, 0.287, 0.046), browAt(-0.012, 0.258, 0.057), browAt(-0.014, 0.224, 0.051), browAt(-0.009, 0.192, 0.035), browAt(0.014, 0.168, 0.016)],
      [crownAt(-0.012, 0.075, 0.02), crownAt(0.03, 0.098, 0.052), browAt(0.044, 0.254, 0.062), browAt(0.05, 0.214, 0.055), browAt(0.05, 0.184, 0.036), browAt(0.066, 0.162, 0.016)],
      [crownAt(-0.012, 0.03, 0.02), crownAt(0.072, 0.05, 0.051), sideAt(48, 0.24, 0.062), sideAt(52, 0.202, 0.055), sideAt(52, 0.174, 0.036), sideAt(47, 0.152, 0.016)],
      [crownAt(-0.012, -0.02, 0.018), sideAt(76, 0.27, 0.046), sideAt(79, 0.234, 0.057), sideAt(81, 0.2, 0.052), sideAt(81, 0.172, 0.036), sideAt(76, 0.15, 0.02)],
    ], 1, { count: 15, locks: 10, from: 0.6, thin: 0.42, jag: 0.12, uneven: 1.3, curl: 0.035, seed: 27 });
    // 좁은 쪽: 눈썹을 덮고 끝이 안으로 말린다.
    sweepOn(kit, tint, [
      [crownAt(-0.012, -0.02, 0.018), sideAt(-77, 0.27, 0.046), sideAt(-80, 0.234, 0.057), sideAt(-82, 0.2, 0.052), sideAt(-82, 0.172, 0.036), sideAt(-77, 0.15, 0.02)],
      [crownAt(-0.012, 0.03, 0.02), crownAt(-0.078, 0.045, 0.05), sideAt(-55, 0.238, 0.061), sideAt(-60, 0.2, 0.054), sideAt(-59, 0.17, 0.036), sideAt(-51, 0.148, 0.016)],
      [crownAt(-0.012, 0.07, 0.02), crownAt(-0.056, 0.086, 0.052), browAt(-0.092, 0.25, 0.061), browAt(-0.108, 0.212, 0.054), browAt(-0.103, 0.178, 0.036), browAt(-0.078, 0.154, 0.016)],
      [crownAt(-0.012, 0.1, 0.018), browAt(-0.022, 0.287, 0.044), browAt(-0.044, 0.26, 0.055), browAt(-0.066, 0.224, 0.05), browAt(-0.068, 0.19, 0.034), browAt(-0.042, 0.166, 0.016)],
    ], 1, { count: 15, locks: 9, from: 0.6, thin: 0.42, jag: 0.12, uneven: 1.3, curl: 0.035, seed: 33 });
  } },
  guile: { name: '가일컷', kind: 'man', make(kit, tint) {
    tightOn(kit, tint);
    shellOn(kit, tint, { hem: [[-180, 0.15], [-110, 0.18], [-80, 0.19], [-60, 0.215], [-44, 0.25], [-28, 0.272], [-14, 0.28], [4, 0.28], [30, 0.24], [60, 0.2], [80, 0.19], [110, 0.18], [180, 0.15]], from: [-0.045, -0.02], lift: [[0.1, 0.008], [0.3, 0.012]] });
    flowOn(kit, tint, fallsOf([[86, 0.166, 0.01], [108, 0.142, 0.008], [140, 0.095, 0], [180, 0.082, -0.004], [220, 0.095, 0], [252, 0.142, 0.008], [274, 0.166, 0.01]], { from: [-0.03, -0.04], mid: 0.022 }), { count: 31, tip: 0.16, jag: 0.14, tone: 0.95, seed: 303 });
    // 넓은 쪽: 높이 솟아 이마를 비스듬히 지나 눈썹 끝으로 떨어진다.
    sweepOn(kit, tint, [
      [crownAt(-0.05, 0.085, 0.016), browAt(-0.04, 0.284, 0.048), browAt(-0.018, 0.262, 0.056), browAt(0.012, 0.228, 0.046), browAt(0.044, 0.196, 0.03), browAt(0.072, 0.174, 0.015), browAt(0.09, 0.16, 0.009)],
      [crownAt(-0.05, 0.065, 0.018), crownAt(-0.004, 0.092, 0.056), browAt(0.034, 0.266, 0.064), browAt(0.068, 0.23, 0.054), browAt(0.09, 0.198, 0.036), browAt(0.106, 0.172, 0.019), browAt(0.112, 0.15, 0.009)],
      [crownAt(-0.05, 0.02, 0.018), crownAt(0.046, 0.05, 0.054), sideAt(50, 0.25, 0.058), sideAt(57, 0.214, 0.047), sideAt(62, 0.186, 0.032), sideAt(65, 0.164, 0.019), sideAt(65, 0.146, 0.011)],
      [crownAt(-0.05, -0.03, 0.018), crownAt(0.06, -0.015, 0.046), sideAt(80, 0.25, 0.048), sideAt(84, 0.216, 0.04), sideAt(88, 0.19, 0.028), sideAt(92, 0.17, 0.018), sideAt(94, 0.156, 0.012)],
    ], 1, { count: 18, locks: 12, from: 0.62, jag: 0.1, rows: 16, seed: 305 });
    // 좁은 쪽: 이마선에서 솟아 옆으로 넘겨 이마를 드러낸다.
    flowOn(kit, tint, [
      [crownAt(-0.045, -0.03, 0.016), crownAt(-0.09, -0.03, 0.03), sideAt(-86, 0.238, 0.034), sideAt(-90, 0.208, 0.03), sideAt(-94, 0.182, 0.02), sideAt(-97, 0.162, 0.01)],
      [crownAt(-0.045, 0.02, 0.016), crownAt(-0.088, 0.03, 0.036), sideAt(-66, 0.244, 0.04), sideAt(-72, 0.212, 0.033), sideAt(-78, 0.184, 0.02), sideAt(-82, 0.162, 0.009)],
      [crownAt(-0.045, 0.065, 0.016), crownAt(-0.078, 0.076, 0.041), sideAt(-50, 0.25, 0.044), sideAt(-57, 0.22, 0.034), sideAt(-64, 0.19, 0.019), sideAt(-68, 0.162, 0.008)],
      [crownAt(-0.045, 0.09, 0.014), browAt(-0.058, 0.276, 0.04), browAt(-0.08, 0.256, 0.042), browAt(-0.106, 0.228, 0.032), browAt(-0.127, 0.196, 0.017), browAt(-0.138, 0.166, 0.007)],
    ], { count: 14, rows: 12, open: 0.8, tip: 0.22, jag: 0.12, seed: 309 });
  } },
  short: { name: '아이비리그컷', kind: 'man', make(kit, tint) {
    tightOn(kit, tint, 0.044);
    shellOn(kit, tint, { hem: mirrored([[0, 0.272], [24, 0.268], [40, 0.246], [54, 0.2], [66, 0.18], [110, 0.18], [180, 0.15]]), lift: [[0.1, 0.007], [0.3, 0.012]], tone: 0.76 });
    // 옆과 뒤는 짧게 붙인다.
    flowOn(kit, tint, fullRound([[48, 0.204, 0.007], [66, 0.174, 0.007], [84, 0.172, 0.008], [110, 0.146, 0.006], [146, 0.114, 0.003], [180, 0.108, 0.001]]).map(([a, y, lift]) => [crownAt(0, -0.03, 0.016), sideAt(a, 0.284, 0.022), sideAt(a, 0.25, 0.021), sideAt(a, mix(0.25, y, 0.5), 0.015), sideAt(a, y, lift)]), { count: 40, rows: 8, open: 0.78, tip: 0.3, jag: 0.14, cover: 1.4, deep: 0.005, tone: 0.9, seed: 311 });
    // 앞은 이마선에서 바로 세워 뒤로, 살짝 옆으로 넘긴다.
    [[0, 0.03, 1, 0.94, 317], [0.022, 0.036, 0.72, 1.02, 319]].forEach(([back, high, wide, tone, seed]) => flowOn(kit, tint, mirrored([[0.02, 0.26], [0.06, 0.254], [0.09, 0.236], [0.114, 0.206]]).map(([x, y]) => {
      const puff = high * (1 - (x / 0.16) ** 2);
      return [browAt(x * wide, y + back, 0.004), browAt(x * wide * 0.99 + 0.004, Math.min(y + back + 0.026, 0.31), 0.012 + puff), crownAt(x * wide * 0.88 + 0.014, 0.056 - back, 0.014 + puff), crownAt(x * wide * 0.74 + 0.026, 0.004 - back, 0.012 + puff * 0.5), crownAt(x * wide * 0.6 + 0.03, -0.05 - back, 0.012)];
    }), { count: 17, rows: 11, open: 0.66, tip: 0.24, tail: 1.6, jag: 0.24, clump: 0.55, cover: 1.4, deep: 0.007, tone, seed }));
  } },
  curly: { name: '빈티지펌', kind: 'man', make(kit, tint) {
    tightOn(kit, tint, 0);
    shellOn(kit, tint, { hem: mirrored([[0, 0.25], [40, 0.22], [58, 0.16], [76, 0.14], [104, 0.13], [140, 0.06], [180, 0.04]]), lift: [[0.04, 0.004], [0.1, 0.01], [0.3, 0.018]], tone: 0.66 });
    // 굵게 말린 컬이 층층이 쌓인다: 아래에서 위로
    flowOn(kit, tint, napeOf([[100, 0.02], [128, -0.026], [180, -0.046]], 0.026), { count: 17, rows: 14, open: 0.6, tip: 0.2, tail: 1.5, jag: 0.2, clump: 0.7, cover: 1.6, wave: 0.009, turns: 1.6, deep: 0.009, tone: 0.84, seed: 321 });
    flowOn(kit, tint, fallsOf(fullRound([[58, 0.122, 0.012], [82, 0.126, 0.018], [106, 0.106, 0.016], [140, 0.066, 0.006], [180, 0.054, 0]]), { puff: 0.036, mid: 0.034 }), { count: 27, rows: 20, open: 0.62, tip: 0.18, tail: 1.6, jag: 0.18, clump: 0.7, cover: 1.5, wave: 0.0095, turns: 2.2, deep: 0.011, tone: 0.95, seed: 325 });
    flowOn(kit, tint, fallsOf(fullRound([[60, 0.178, 0.034], [96, 0.176, 0.038], [140, 0.146, 0.034], [180, 0.136, 0.03]]), { puff: 0.044, mid: 0.045 }), { count: 23, rows: 18, open: 0.58, tip: 0.18, tail: 1.6, jag: 0.18, clump: 0.7, cover: 1.5, wave: 0.0095, turns: 1.9, phase: 0.4, deep: 0.011, tone: 1.02, seed: 331 });
    // 눈썹을 덮는 앞머리도 굵게 말린다.
    flowOn(kit, tint, [[-0.13, 0.126], [-0.098, 0.146], [-0.056, 0.154], [-0.014, 0.162], [0.03, 0.156], [0.07, 0.15], [0.106, 0.142], [0.134, 0.124]].map(([x, y]) => [crownAt(x * 0.3, -0.005, 0.02), crownAt(x * 0.6, 0.08, 0.046), browAt(x * 0.8, 0.258, 0.052), browAt(x * 0.92, 0.216, 0.044), browAt(x * 0.98, mix(0.216, y, 0.6), 0.028), browAt(x, y, 0.014)]), { count: 15, rows: 18, open: 0.56, tip: 0.18, tail: 1.5, jag: 0.2, clump: 0.85, cover: 1.5, wave: 0.0115, turns: 2, phase: 0.2, deep: 0.01, seed: 337 });
  } },
  dread: { name: '드레드', kind: 'man', make(kit, tint) {
    shellOn(kit, tint, { hem: mirrored([[0, 0.262], [30, 0.25], [48, 0.21], [62, 0.15], [78, 0.14], [100, 0.13], [130, 0.06], [180, 0.04]]), from: [0.01, 0], lift: [[0.04, 0.004], [0.3, 0.012]], tone: 0.6 });
    // 이마 위에서 넘어가 옆과 뒤로 떨어지는 줄들. 층마다 길이가 다르다.
    [[0.012, 0.05, 0], [0.034, 0.018, 1]].forEach(([lift, drop, layer]) => {
      const list = layer ? [[58, 0.075], [76, 0.05], [96, 0.01], [118, -0.04], [142, -0.07], [166, -0.09], [180, -0.09]] : [[88, 0.02], [106, -0.05], [128, -0.1], [150, -0.125], [172, -0.135]];
      fullRound(list).forEach(([a, y], i) => {
        const w = a > 180 ? a - 360 : a;
        const low = y + (dice(i * 3.3 + layer * 9) - 0.5) * 0.05;
        const guide = [crownAt(0.01 + Math.sin(degOf(w)) * 0.03, 0.03 - layer * 0.02 + Math.cos(degOf(w)) * 0.03, 0.02 + lift * 0.4), sideAt(w, 0.275, 0.02 + lift), sideAt(w, 0.215, 0.024 + lift), sideAt(w + 2, mix(0.2, low, 0.45), 0.02 + lift), sideAt(w + 3 * wayOf(a), mix(0.2, low, 0.78), 0.014 + lift), sideAt(w + 5 * wayOf(a), low, 0.02 + lift)];
        ropeOn(kit, tint, curveOf(guide, 15), 0.0215, { tone: layer ? 1.02 : 0.84, seed: 7 + i * 3 + layer * 41, bead: layer && i % 4 === 1 ? '#e8b84a' : '' });
      });
    });
    // 이마 위로 비스듬히 넘어온 몇 가닥
    [[-0.098, 0.168], [-0.062, 0.196], [0.052, 0.2], [0.09, 0.172], [0.118, 0.13], [-0.124, 0.12]].forEach(([x, y], i) => ropeOn(kit, tint, curveOf([crownAt(0.01, 0.02, 0.03), crownAt(x * 0.55, 0.075, 0.046), browAt(x * 0.85, 0.262, 0.05), browAt(x * 1.02, mix(0.262, y, 0.55), 0.04), browAt(x * 1.06, y, 0.024)], 10), 0.02, { tone: 1.05, seed: 91 + i * 5 }));
  } },
  pixie: { name: '픽시컷', kind: 'woman', make(kit, tint) {
    tightOn(kit, tint);
    shellOn(kit, tint, { hem: mirrored([[0, 0.25], [40, 0.22], [60, 0.18], [110, 0.17], [180, 0.12]]), lift: [[0.1, 0.008], [0.3, 0.014]] });
    // 뒤통수는 둥글게 부풀었다가 목덜미에서 착 붙는다.
    flowOn(kit, tint, fullRound([[70, 0.128, 0.008], [88, 0.15, 0.016], [108, 0.12, 0.01], [142, 0.056, -0.016], [180, 0.036, -0.03]]).map(([a, y, lift]) => {
      const w = a > 180 ? a - 360 : a;
      return [crownAt(0.012, -0.02, 0.016), sideAt(w, 0.274, 0.038), sideAt(w, 0.228, 0.044), sideAt(w, mix(0.228, y, 0.42), 0.04), sideAt(w, mix(0.228, y, 0.76), mix(0.03, lift, 0.55)), sideAt(w, y, lift)];
    }), { count: 36, rows: 12, jag: 0.14, tone: 0.97, seed: 131 });
    // 귀 앞으로 가늘게 내려오는 옆머리
    both((way, m) => flowOn(kit, tint, m([
      [crownAt(0.012 * way, 0.03, 0.016), browAt(0.09, 0.246, 0.036), browAt(0.127, 0.192, 0.031), browAt(0.142, 0.142, 0.017), browAt(0.14, 0.1, 0.007), browAt(0.13, 0.074, 0.005)],
      [crownAt(0.012 * way, 0.01, 0.016), sideAt(62, 0.236, 0.038), sideAt(66, 0.19, 0.033), sideAt(69, 0.146, 0.018), sideAt(69, 0.112, 0.008), sideAt(66, 0.09, 0.005)],
    ]), { count: 7, rows: 12, jag: 0.13, seed: way < 0 ? 133 : 135 }));
    // 살짝 옆으로 흐르는 앞머리
    veilOn(kit, tint, [[-0.13, 0.13], [-0.102, 0.152], [-0.066, 0.166], [-0.026, 0.172], [0.014, 0.174], [0.054, 0.17], [0.094, 0.156], [0.126, 0.132]].map(([x, y]) => [crownAt(0.012 + x * 0.2, -0.01, 0.015), crownAt(0.012 + x * 0.52, 0.078, 0.034), browAt(0.008 + x * 0.72, 0.262, 0.039), browAt(0.004 + x * 0.86, 0.224, 0.034), browAt(x * 0.96, mix(0.224, y, 0.6), 0.019), browAt(x - 0.006, y, 0.008)]), { seed: 137 });
    templeOn(kit, tint, { low: 0.128, lift: 0.034, count: 8, seed: 151 });
  } },

  // 긴 머리
  wolf: { name: '울프컷', kind: 'man', ears: false, make(kit, tint) {
    shellOn(kit, tint, { hem: mirrored([[0, 0.25], [40, 0.22], [56, 0.16], [72, 0.12], [96, 0.08], [130, 0.03], [180, 0.01]]), lift: NECK, rows: 11 });
    flowOn(kit, tint, napeOf([[92, 0.024], [116, -0.03], [148, -0.07], [180, -0.082]], 0.036), { count: 26, rows: 12, tip: 0.32, jag: 0.12, cover: 1.5, tone: 0.86, seed: 61 });
    // 볼륨 있는 짧은 윗층: 귀를 덮고 끝이 밖으로 뻗는다.
    flowOn(kit, tint, fullRound([[56, 0.122, 0.01], [74, 0.106, 0.016], [96, 0.098, 0.018], [124, 0.084, 0.012], [152, 0.072, 0.004], [180, 0.068, 0.002]]).map(([a, y, lift]) => [crownAt(0, -0.03, 0.016), sideAt(a, 0.272, 0.036), sideAt(a, 0.225, 0.04), sideAt(a, mix(0.225, y, 0.45), 0.033), sideAt(a + wayOf(a), mix(0.225, y, 0.8), 0.014), sideAt(a + wayOf(a) * 7, y, lift)]), { count: 36, jag: 0.13, seed: 67 });
    veilOn(kit, tint, [[-64, 0.106], [-48, 0.13], [-30, 0.158], [-10, 0.168], [10, 0.17], [30, 0.158], [48, 0.13], [64, 0.106]].map(([a, y]) => [crownAt(0, -0.02, 0.014), sideAt(a * 0.78, 0.286, 0.033), sideAt(a * 0.86, 0.25, 0.039), sideAt(a * 0.92, 0.21, 0.032), sideAt(a * 0.98, mix(0.21, y, 0.6), 0.018), sideAt(a * 1.05, y, 0.009)]), { seed: 73 });
  } },
  hush: { name: '숏 허쉬컷', kind: 'woman', ears: false, make(kit, tint) {
    shellOn(kit, tint, { hem: mirrored([[0, 0.262], [34, 0.24], [48, 0.17], [60, 0.1], [76, 0.06], [100, 0.045], [130, 0.02], [180, 0.005]]), from: [0, 0], lift: NECK, rows: 11 });
    flowOn(kit, tint, napeOf([[74, 0.004], [104, -0.034], [142, -0.056], [180, -0.062]], 0.036), { count: 24, rows: 12, open: 0.86, tip: 0.36, clump: 0.25, cover: 1.5, tone: 0.88, seed: 121 });
    // 둥근 볼륨 아래로 볼을 감싸며 안으로 모이는 층
    both((way, m) => flowOn(kit, tint, m([
      [crownAt(-0.004, 0.06, 0.016), browAt(0.06, 0.272, 0.034), browAt(0.103, 0.226, 0.038), browAt(0.13, 0.186, 0.032), browAt(0.14, 0.15, 0.024), browAt(0.137, 0.118, 0.012), browAt(0.127, 0.096, 0.007)],
      [crownAt(-0.004, 0.03, 0.018), crownAt(0.078, 0.05, 0.038), sideAt(60, 0.218, 0.041), sideAt(63, 0.17, 0.037), sideAt(64, 0.126, 0.027), sideAt(62, 0.086, 0.012), sideAt(58, 0.06, 0.007)],
      [crownAt(-0.004, -0.01, 0.018), sideAt(84, 0.27, 0.038), sideAt(84, 0.22, 0.042), sideAt(85, 0.162, 0.038), sideAt(85, 0.108, 0.024), sideAt(83, 0.064, 0.006), sideAt(81, 0.036, 0)],
      [crownAt(0, -0.04, 0.018), sideAt(118, 0.27, 0.036), sideAt(118, 0.22, 0.042), sideAt(118, 0.156, 0.039), sideAt(118, 0.102, 0.022), sideAt(118, 0.058, -0.002), sideAt(120, 0.03, -0.012)],
      [crownAt(0, -0.05, 0.018), sideAt(180, 0.27, 0.036), sideAt(180, 0.22, 0.043), sideAt(180, 0.156, 0.041), sideAt(180, 0.1, 0.022), sideAt(180, 0.056, -0.006), sideAt(180, 0.028, -0.02)],
    ]), { count: 24, rows: 13, jag: 0.14, seed: way < 0 ? 123 : 125 }));
    sheerOn(kit, tint, 127, { narrow: 0.98, puff: 0.032 });
    templeOn(kit, tint, { low: 0.106, lift: 0.034, seed: 147 });
  } },
  bob: { name: 'C컬 단발', kind: 'woman', ears: false, make(kit, tint) {
    shellOn(kit, tint, { hem: mirrored([[0, 0.262], [34, 0.24], [48, 0.14], [58, 0.05], [80, 0.03], [180, 0.02]]), lift: [[0, -0.004], [0.08, 0.012], [0.2, 0.012], [0.3, 0.017]], rows: 10, tone: 0.7, thick: 0.006 });
    // 볼 옆이 가장 넓고 끝이 턱선에서 안으로 말린다.
    both((way, m) => flowOn(kit, tint, m([
      [crownAt(-0.004, 0.07, 0.014), browAt(0.06, 0.27, 0.03), browAt(0.104, 0.222, 0.034), browAt(0.134, 0.164, 0.034), browAt(0.142, 0.104, 0.03), browAt(0.13, 0.05, 0.018), browAt(0.104, 0.026, 0.006)],
      [crownAt(-0.004, 0.03, 0.016), crownAt(0.08, 0.05, 0.034), sideAt(64, 0.216, 0.038), sideAt(66, 0.152, 0.042), sideAt(66, 0.092, 0.038), sideAt(65, 0.038, 0.022), sideAt(60, 0.012, 0.002)],
      [crownAt(-0.004, -0.02, 0.016), sideAt(92, 0.266, 0.032), sideAt(92, 0.212, 0.038), sideAt(92, 0.148, 0.041), sideAt(92, 0.088, 0.036), sideAt(92, 0.034, 0.02), sideAt(91, 0.006, -0.004)],
      [crownAt(0, -0.05, 0.016), sideAt(135, 0.266, 0.03), sideAt(135, 0.212, 0.037), sideAt(135, 0.146, 0.04), sideAt(135, 0.086, 0.034), sideAt(135, 0.03, 0.016), sideAt(135, 0.002, -0.012)],
      [crownAt(0, -0.06, 0.016), sideAt(180, 0.266, 0.03), sideAt(180, 0.212, 0.037), sideAt(180, 0.146, 0.04), sideAt(180, 0.086, 0.034), sideAt(180, 0.03, 0.016), sideAt(180, 0.002, -0.012)],
    ]), { count: 23, rows: 13, open: 0.84, tip: 0.3, jag: 0.05, seed: way < 0 ? 91 : 93 }));
    sheerOn(kit, tint, 95);
    templeOn(kit, tint, { low: 0.112, seed: 145 });
  } },
  layered: { name: '레이어드컷', kind: 'woman', ears: false, make(kit, tint) {
    shellOn(kit, tint, { hem: mirrored([[0, 0.262], [34, 0.24], [48, 0.16], [60, 0.06], [74, -0.03], [100, -0.05], [180, -0.06]]), from: [0, 0], lift: [[-0.08, -0.004], [0, -0.008], [0.08, 0.004], [0.2, 0.012], [0.3, 0.017]], rows: 11, tone: 0.7, thick: 0.006 });
    // 아래층: 목에서 좁아졌다가 어깨 위에서 바깥으로 빠진다.
    flowOn(kit, tint, fullRound([[54, -0.082, 0.028], [76, -0.076, 0.044], [104, -0.08, 0.046], [142, -0.098, 0.036], [180, -0.106, 0.034]]).map(([a, y, lift]) => [sideAt(a, 0.17, 0.014), sideAt(a, 0.1, 0.006), sideAt(a, 0.042, -0.01), sideAt(a + wayOf(a) * 2, mix(0.042, y, 0.55), 0.012), sideAt(a + wayOf(a) * 8, y, lift)]), { count: 30, rows: 13, open: 0.86, tip: 0.34, clump: 0.25, cover: 1.5, tone: 0.86, seed: 21 });
    // 위층: 앞은 짧고 뒤로 갈수록 길다. 앞은 볼을 감싸고 뒤는 끝이 살짝 뜬다.
    both((way, m) => flowOn(kit, tint, m([
      [crownAt(-0.004, 0.07, 0.014), browAt(0.058, 0.27, 0.03), browAt(0.1, 0.224, 0.033), browAt(0.127, 0.172, 0.027), browAt(0.134, 0.126, 0.018), browAt(0.13, 0.086, 0.01), browAt(0.122, 0.052, 0.008)],
      [crownAt(-0.004, 0.045, 0.016), crownAt(0.075, 0.07, 0.034), sideAt(54, 0.214, 0.037), sideAt(58, 0.15, 0.031), sideAt(58, 0.092, 0.019), sideAt(55, 0.042, 0.009), sideAt(51, 0.004, 0.008)],
      [crownAt(-0.004, 0.01, 0.016), crownAt(0.085, 0.025, 0.034), sideAt(74, 0.212, 0.038), sideAt(77, 0.138, 0.034), sideAt(77, 0.076, 0.018), sideAt(74, 0.02, 0.002), sideAt(71, -0.018, 0.008)],
      [crownAt(-0.004, -0.03, 0.016), sideAt(100, 0.266, 0.032), sideAt(100, 0.208, 0.036), sideAt(101, 0.134, 0.033), sideAt(102, 0.074, 0.015), sideAt(103, 0.024, 0), sideAt(107, -0.012, 0.016)],
      [crownAt(-0.004, -0.05, 0.016), sideAt(138, 0.266, 0.03), sideAt(138, 0.208, 0.035), sideAt(138, 0.13, 0.032), sideAt(139, 0.07, 0.013), sideAt(141, 0.024, -0.002), sideAt(146, -0.006, 0.018)],
      [crownAt(0, -0.06, 0.016), sideAt(180, 0.266, 0.03), sideAt(180, 0.208, 0.035), sideAt(180, 0.128, 0.032), sideAt(180, 0.068, 0.012), sideAt(180, 0.022, -0.004), sideAt(180, -0.008, 0.018)],
    ]), { count: 24, rows: 13, jag: 0.13, seed: way < 0 ? 31 : 37 }));
    sheerOn(kit, tint, 41);
    templeOn(kit, tint, { low: 0.1, lift: 0.031, seed: 141 });
    // 광대에서 바깥으로 뜨는 짧은 층
    both((way, m) => flowOn(kit, tint, m([
      [crownAt(0, 0.03, 0.018), browAt(0.1, 0.25, 0.04), browAt(0.13, 0.19, 0.038), browAt(0.14, 0.134, 0.027), browAt(0.138, 0.094, 0.016), sideAt(61, 0.062, 0.02)],
      [crownAt(0, 0, 0.018), sideAt(70, 0.24, 0.043), sideAt(73, 0.186, 0.043), sideAt(74, 0.12, 0.034), sideAt(73, 0.074, 0.024), sideAt(76, 0.038, 0.032)],
      [crownAt(0, -0.03, 0.018), sideAt(96, 0.24, 0.042), sideAt(97, 0.186, 0.043), sideAt(98, 0.114, 0.036), sideAt(99, 0.064, 0.027), sideAt(104, 0.026, 0.038)],
    ]), { count: 13, rows: 13, open: 0.84, tip: 0.24, jag: 0.12, clump: 0.4, seed: way < 0 ? 153 : 155 }));
  } },
  build: { name: '빌드펌', kind: 'woman', ears: false, make(kit, tint) {
    shellOn(kit, tint, { hem: mirrored([[0, 0.302], [18, 0.296], [34, 0.262], [50, 0.16], [66, 0.02], [80, -0.05], [110, -0.13], [180, -0.16]]), from: [0, 0], lift: [[-0.16, 0.014], [-0.08, 0.006], [0, -0.004], [0.08, 0.004], [0.2, 0.012], [0.3, 0.017]], rows: 12, tone: 0.7, thick: 0.006 });
    // 등으로 내려오는 긴 물결
    flowOn(kit, tint, underOf(fullRound([[96, -0.19, 0.036], [124, -0.215, 0.038], [180, -0.235, 0.04]])), { count: 20, rows: 17, open: 0.7, jag: 0.12, tone: 0.86, cover: 1.7, wave: 0.014, turns: 1.5, deep: 0.013, seed: 81 });
    both((way, m) => {
      // 어깨 앞으로 넘어온 긴 물결
      flowOn(kit, tint, m([[86, 60, 46, -0.205], [92, 72, 60, -0.19], [100, 86, 76, -0.175]].map(([a, b, c, y]) => [sideAt(a - 14, 0.17, 0.01), sideAt(a - 14, 0.08, 0.008), sideAt(b, 0, 0.012), sideAt(c + 4, -0.07, 0.026), sideAt(c, mix(-0.07, y, 0.6), 0.034), sideAt(c - 8, y, 0.018)])), { count: 11, rows: 18, open: 0.74, jag: 0.12, cover: 2, tone: 0.92, wave: 0.016, turns: 1.6, phase: way < 0 ? 0.5 : 0, deep: 0.012, seed: way < 0 ? 83 : 85 });
      // 볼 옆에서 바깥으로 한 번 넘어가는 옆머리에서 뒤쪽 층까지
      flowOn(kit, tint, m([
        [crownAt(0.002, 0.1, 0.016), browAt(0, 0.286, 0.032), browAt(0.006, 0.258, 0.042), browAt(0.036, 0.214, 0.038), browAt(0.094, 0.162, 0.024), browAt(0.124, 0.102, 0.012), sideAt(60, 0.066, 0.026)],
        [crownAt(0.002, 0.07, 0.018), crownAt(0.044, 0.09, 0.038), browAt(0.088, 0.24, 0.041), browAt(0.13, 0.18, 0.035), sideAt(58, 0.112, 0.018), sideAt(64, 0.054, 0.014), sideAt(73, 0.02, 0.034)],
        [crownAt(0.002, 0.02, 0.016), crownAt(0.08, 0.03, 0.036), sideAt(76, 0.22, 0.04), sideAt(79, 0.15, 0.033), sideAt(81, 0.076, 0.014), sideAt(84, 0.012, 0.014), sideAt(92, -0.024, 0.036)],
        [crownAt(0.002, -0.03, 0.016), sideAt(108, 0.266, 0.032), sideAt(108, 0.21, 0.037), sideAt(109, 0.134, 0.031), sideAt(111, 0.056, 0.015), sideAt(114, -0.012, 0.018), sideAt(121, -0.05, 0.046)],
        [crownAt(0, -0.05, 0.016), sideAt(180, 0.266, 0.03), sideAt(180, 0.21, 0.035), sideAt(180, 0.13, 0.03), sideAt(180, 0.05, 0.014), sideAt(180, -0.02, 0.018), sideAt(180, -0.06, 0.044)],
      ]), { count: 22, rows: 14, jag: 0.1, wave: 0.004, seed: way < 0 ? 87 : 89 });
    });
  } },
  long: { name: '긴 생머리', kind: 'woman', ears: false, make(kit, tint) {
    longBack(kit, tint, 341);
    sideFall(kit, tint, 345);
    sheerOn(kit, tint, 349);
    templeOn(kit, tint, { low: 0.09, seed: 351 });
  } },
  hime: { name: '히메컷', kind: 'woman', ears: false, make(kit, tint) {
    longBack(kit, tint, 361);
    // 귀 앞에서 광대 길이로 뚝 자른 옆머리
    both((way, m) => flowOn(kit, tint, m([
      [crownAt(0, 0.06, 0.016), browAt(0.078, 0.262, 0.032), browAt(0.118, 0.212, 0.036), browAt(0.139, 0.158, 0.028), browAt(0.143, 0.1, 0.02), browAt(0.141, 0.05, 0.017)],
      [crownAt(0, 0.03, 0.018), crownAt(0.082, 0.05, 0.037), sideAt(62, 0.214, 0.041), sideAt(66, 0.156, 0.037), sideAt(67, 0.098, 0.03), sideAt(67, 0.046, 0.026)],
      [crownAt(0, 0, 0.018), sideAt(76, 0.268, 0.036), sideAt(78, 0.214, 0.042), sideAt(80, 0.156, 0.039), sideAt(81, 0.098, 0.032), sideAt(81, 0.044, 0.028)],
    ]), { count: 13, rows: 11, open: 0.95, tip: 0.86, jag: 0.012, clump: 0.1, cover: 1.4, deep: 0.007, seed: way < 0 ? 365 : 367 }));
    // 눈썹 아래에서 일자로 자른 앞머리
    flowOn(kit, tint, mirrored([[0.02, 0.17], [0.062, 0.168], [0.1, 0.163], [0.128, 0.156]]).map(([x, y]) => [crownAt(x * 0.25, 0, 0.016), crownAt(x * 0.55, 0.082, 0.034), browAt(x * 0.78, 0.262, 0.037), browAt(x * 0.92, 0.224, 0.032), browAt(x * 0.98, mix(0.224, y, 0.6), 0.02), browAt(x, y, 0.012)]), { count: 24, rows: 10, open: 0.95, tip: 0.8, jag: 0.03, clump: 0.2, cover: 1.4, deep: 0.005, seed: 371 });
  } },
  hippie: { name: '히피펌', kind: 'woman', ears: false, make(kit, tint) {
    shellOn(kit, tint, { hem: mirrored([[0, 0.262], [34, 0.24], [48, 0.16], [62, 0.02], [80, -0.06], [110, -0.12], [180, -0.14]]), from: [0, 0], lift: [[-0.14, 0.02], [-0.06, 0.014], [0.04, 0.012], [0.12, 0.016], [0.3, 0.019]], rows: 12, tone: 0.64, thick: 0.006 });
    // 아래로 갈수록 넓게 부푸는 잔물결
    flowOn(kit, tint, underOf(fullRound([[84, -0.16, 0.06], [118, -0.185, 0.054], [180, -0.195, 0.05]]), 3), { count: 25, rows: 24, open: 0.72, tip: 0.3, tail: 1.8, jag: 0.1, clump: 0.5, cover: 1.9, wave: 0.011, turns: 3, deep: 0.011, tone: 0.86, seed: 381 });
    both((way, m) => {
      flowOn(kit, tint, m([
        [crownAt(0, 0.08, 0.016), browAt(0.05, 0.272, 0.036), browAt(0.098, 0.222, 0.042), browAt(0.13, 0.164, 0.038), sideAt(58, 0.09, 0.034), sideAt(56, 0.01, 0.036), sideAt(50, -0.07, 0.036), sideAt(46, -0.13, 0.026)],
        [crownAt(0, 0.05, 0.018), crownAt(0.078, 0.066, 0.04), sideAt(60, 0.21, 0.048), sideAt(66, 0.148, 0.05), sideAt(70, 0.076, 0.05), sideAt(71, 0, 0.056), sideAt(67, -0.08, 0.056), sideAt(62, -0.145, 0.046)],
        [crownAt(0, -0.02, 0.018), sideAt(94, 0.268, 0.042), sideAt(97, 0.21, 0.052), sideAt(100, 0.144, 0.056), sideAt(102, 0.072, 0.058), sideAt(103, -0.005, 0.064), sideAt(102, -0.09, 0.064), sideAt(100, -0.155, 0.056)],
      ]), { count: 17, rows: 26, open: 0.7, tip: 0.28, tail: 1.8, jag: 0.12, clump: 0.55, cover: 1.75, wave: 0.0125, turns: 3.4, phase: way < 0 ? 0.4 : 0, deep: 0.01, tone: 0.95, seed: way < 0 ? 385 : 387 });
      flowOn(kit, tint, m([
        [crownAt(0, -0.01, 0.018), sideAt(100, 0.268, 0.042), sideAt(102, 0.21, 0.052), sideAt(104, 0.14, 0.056), sideAt(105, 0.066, 0.056), sideAt(106, -0.01, 0.062), sideAt(107, -0.09, 0.062)],
        [crownAt(0, -0.04, 0.018), sideAt(140, 0.268, 0.04), sideAt(141, 0.21, 0.05), sideAt(142, 0.138, 0.054), sideAt(143, 0.062, 0.052), sideAt(144, -0.02, 0.058), sideAt(145, -0.11, 0.058)],
        [crownAt(0, -0.055, 0.018), sideAt(180, 0.268, 0.04), sideAt(180, 0.21, 0.05), sideAt(180, 0.136, 0.054), sideAt(180, 0.06, 0.052), sideAt(180, -0.024, 0.056), sideAt(180, -0.12, 0.058)],
      ]), { count: 17, rows: 24, open: 0.7, tip: 0.28, tail: 1.8, jag: 0.16, clump: 0.55, cover: 1.7, wave: 0.0125, turns: 3, phase: way < 0 ? 0.2 : 0.6, deep: 0.01, seed: way < 0 ? 391 : 393 });
    });
    // 앞머리까지 잔물결
    flowOn(kit, tint, SHEER.map(([x, y]) => [crownAt(x * 0.25, 0, 0.018), crownAt(x * 0.52, 0.082, 0.038), browAt(x * 0.74, 0.26, 0.044), browAt(x * 0.88, 0.22, 0.038), browAt(x * 0.96, mix(0.22, y, 0.6), 0.024), browAt(x, y - 0.008, 0.012)]), { count: 16, rows: 20, open: 0.55, tip: 0.18, tail: 1.5, jag: 0.18, clump: 0.7, cover: 1.4, wave: 0.0085, turns: 2.4, deep: 0.007, seed: 397 });
    templeOn(kit, tint, { low: 0.1, lift: 0.036, seed: 399 });
  } },

  // 묶은 머리
  pony: { name: '포니테일', kind: 'woman', make(kit, tint, hatted) {
    const knot = hatted ? [0, 0.12, -0.17] : [0.012, 0.318, -0.08];
    shellOn(kit, tint, { ...COMBED, from: [0.012, -0.08] });
    combOn(kit, tint, mirrored(HAIRLINE).map(edgeAt), knot, { seed: 111 });
    sheerOn(kit, tint, 113, { narrow: 0.94, puff: 0.022 });
    wispOn(kit, tint, 115);
    // 높이 묶어 한 번 솟았다가 물결치며 떨어지는 꼬리. 모자를 쓰면 뒤통수에 낮게 묶는다.
    tailOn(kit, tint, knot, hatted
      ? [[0, 0, 0.004, 0.014, 0.014], [0.004, 0.006, -0.04, 0.034, 0.028], [0.01, -0.06, -0.066, 0.046, 0.034], [0.014, -0.16, -0.062, 0.046, 0.034], [0.02, -0.27, -0.05, 0.028, 0.02]]
      : [[0, -0.004, 0.004, 0.013, 0.013], [0.024, 0.046, -0.02, 0.03, 0.026], [0.078, 0.052, -0.056, 0.042, 0.036], [0.136, -0.012, -0.082, 0.05, 0.042], [0.164, -0.11, -0.084, 0.052, 0.042], [0.168, -0.225, -0.074, 0.047, 0.036], [0.19, -0.345, -0.07, 0.03, 0.022]], { seed: 117 });
    tieOn(kit, knot, hatted ? 0 : 0.95);
  } },
  tails: { name: '양갈래', kind: 'woman', make(kit, tint, hatted) {
    shellOn(kit, tint, { ...COMBED, from: [0, -0.02] });
    both((way, m) => {
      const knot = hatted ? [0.168 * way, 0.09, -0.075] : [0.132 * way, 0.268, -0.045];
      // 가운데 가르마에서 양쪽으로 빗어 묶는다.
      const half = [...HAIRLINE.map(edgeAt), ...[0.11, 0.17, 0.23].map((y) => sideAt(179.6, y, 0.006)), crownAt(0.001, -0.1, 0.006), crownAt(0.001, -0.03, 0.006), crownAt(0.001, 0.05, 0.006), browAt(0.001, 0.268, 0.006)];
      combOn(kit, tint, way < 0 ? flip(half) : half, knot, { count: 40, seed: way < 0 ? 403 : 405 });
      tailOn(kit, tint, knot, (hatted
        ? [[0, 0, 0, 0.012, 0.014], [0.03, 0.004, 0, 0.026, 0.026], [0.054, -0.07, 0.004, 0.034, 0.034], [0.056, -0.17, 0.012, 0.034, 0.034], [0.054, -0.27, 0.016, 0.02, 0.02]]
        : [[0, 0, 0, 0.012, 0.014], [0.034, 0.03, -0.002, 0.026, 0.028], [0.082, 0.014, -0.004, 0.036, 0.038], [0.112, -0.07, 0, 0.042, 0.044], [0.118, -0.18, 0.008, 0.043, 0.044], [0.114, -0.29, 0.014, 0.037, 0.036], [0.124, -0.39, 0.018, 0.02, 0.02]]).map(([x, ...more]) => [x * way, ...more]), { count: 17, wave: 0.007, seed: way < 0 ? 407 : 409 });
      tieOn(kit, knot, 0, 0.9 * way);
    });
    sheerOn(kit, tint, 411, { narrow: 0.94, puff: 0.022 });
    wispOn(kit, tint, 413);
  } },
  half: { name: '반묶음', kind: 'woman', ears: false, make(kit, tint, hatted) {
    const knot = [0, 0.332, -0.075];
    longBack(kit, tint, 421);
    sideFall(kit, tint, 425);
    // 귀 위의 머리만 정수리로 빗어 묶는다.
    const from = kit.parts.length;
    if (!hatted) combOn(kit, tint, mirrored([[36, 0.262], [52, 0.232], [72, 0.21], [100, 0.2], [130, 0.196], [160, 0.194], [180, 0.194]]).map(([a, y]) => sideAt(a, y, 0.04)), knot, { count: 31, high: 0.038, tone: 1.04, seed: 429 });
    kit.parts.slice(from).forEach((part) => { part.grain = 'root'; }); // 끝이 묶음 속에 있어서 물들일 때 뿌리로 친다.
    sheerOn(kit, tint, 433);
    templeOn(kit, tint, { low: 0.09, seed: 435 });
    if (hatted) return;
    tailOn(kit, tint, knot, [[0, 0.02, 0, 0.014, 0.014], [0.004, 0.066, -0.022, 0.032, 0.026], [0.014, 0.072, -0.07, 0.046, 0.034], [0.024, 0.006, -0.112, 0.052, 0.036], [0.03, -0.09, -0.12, 0.048, 0.032], [0.036, -0.18, -0.112, 0.026, 0.02]], { count: 17, rows: 15, seed: 437 });
    tieOn(kit, [0, 0.352, -0.077], 1.35, 0, '#e8dccb');
  } },
  topknot: { name: '당고머리', kind: 'woman', make(kit, tint, hatted) {
    const knot = hatted ? [0, 0.1, -0.175] : [0, 0.33, -0.03];
    shellOn(kit, tint, { ...COMBED, from: [0, -0.03] });
    combOn(kit, tint, mirrored(HAIRLINE).map(edgeAt), knot, { seed: 441 });
    // 실타래처럼 여러 방향으로 감아 올린 똥머리. 모자를 쓰면 뒤통수에 낮게 만다.
    const heart = new THREE.Vector3(...knot).add(new THREE.Vector3(0, hatted ? 0 : 0.044, hatted ? -0.03 : 0));
    kit.add(new THREE.SphereGeometry(0.062, 14, 10).scale(1, 0.9, 1), toned(tint, 0.72), ...heart.toArray());
    [[0.12, 0, 0], [1.15, 0.5, 0.003], [-0.95, -0.6, 0.006]].forEach(([roll, pitch, out], i) => {
      const lay = new THREE.Euler(pitch, 0, roll);
      flowOn(kit, tint, [-0.62, -0.32, 0, 0.32, 0.62].map((a) => Array.from({ length: 13 }, (_, k) => {
        const turn = (k / 12) * Math.PI * 2.2 + i * 1.9;
        const p = new THREE.Vector3(Math.cos(turn) * Math.cos(a), Math.sin(a), Math.sin(turn) * Math.cos(a)).multiplyScalar(0.0625 + out).applyEuler(lay);
        return [p.x + heart.x, p.y * 0.9 + heart.y, p.z + heart.z, 0];
      })), { count: 6, rows: 18, open: 0.85, tip: 0.3, jag: 0.14, cover: 1.3, clump: 0.2, deep: 0.007, tone: 0.92 + i * 0.05, heart, seed: 443 + i * 2 });
    });
    sheerOn(kit, tint, 451, { narrow: 0.94, puff: 0.022 });
    wispOn(kit, tint, 453);
  } },
  buns: { name: '양쪽 당고', kind: 'woman', make(kit, tint, hatted) {
    shellOn(kit, tint, { ...COMBED, from: [0, -0.02] });
    both((way) => {
      const knot = hatted ? [0.15 * way, 0.085, -0.1] : [0.108 * way, 0.29, -0.035];
      const half = [...HAIRLINE.map(edgeAt), ...[0.11, 0.17, 0.23].map((y) => sideAt(179.6, y, 0.006)), crownAt(0.001, -0.1, 0.006), crownAt(0.001, -0.03, 0.006), crownAt(0.001, 0.05, 0.006), browAt(0.001, 0.268, 0.006)];
      combOn(kit, tint, way < 0 ? flip(half) : half, knot, { count: 34, seed: way < 0 ? 551 : 553 });
      const out = new THREE.Vector3(knot[0], knot[1] - HY, knot[2]).normalize();
      const heart = new THREE.Vector3(...knot).addScaledVector(out, hatted ? 0.02 : 0.034);
      kit.add(new THREE.SphereGeometry(0.05, 12, 9), toned(tint, 0.72), ...heart.toArray());
      const lay = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), out);
      [[0.1, 0, 0], [1.1, 0.5, 0.003], [-0.9, -0.6, 0.005]].forEach(([roll, pitch, more], i) => flowOn(kit, tint, [-0.62, -0.32, 0, 0.32, 0.62].map((a) => Array.from({ length: 11 }, (_, k) => {
        const turn = ((k / 10) * Math.PI * 2.2 + i * 1.9) * way;
        const p = new THREE.Vector3(Math.cos(turn) * Math.cos(a), Math.sin(a), Math.sin(turn) * Math.cos(a)).multiplyScalar(0.051 + more).applyEuler(new THREE.Euler(pitch, 0, roll * way)).applyQuaternion(lay).add(heart);
        return [p.x, p.y, p.z, 0];
      })), { count: 5, rows: 14, open: 0.85, tip: 0.3, jag: 0.14, cover: 1.3, clump: 0.2, deep: 0.006, tone: 0.92 + i * 0.05, heart, seed: 561 + i * 2 + (way < 0 ? 7 : 0) }));
    });
    sheerOn(kit, tint, 571, { narrow: 0.94, puff: 0.022 });
    wispOn(kit, tint, 573);
  } },

  // 옛날 머리
  bun: { name: '상투', kind: 'man', make(kit, tint, hatted) {
    capOf(kit, tint);
    if (!hatted) kit.ball(0.07, 0, 0.33, -0.06, tint, 7);
  } },
  braid: { name: '땋은 머리', kind: 'woman', make(kit, tint) {
    capOf(kit, tint);
    [0.09, 0.02, -0.05, -0.12, -0.18].forEach((y, i) => kit.ball(0.055 - i * 0.005, 0, y, -0.18 - i * 0.01, tint, 6));
    kit.box(0.09, 0.05, 0.03, 0, -0.25, -0.22, '#c8323c');
    kit.box(0.035, 0.09, 0.022, 0, -0.32, -0.22, '#c8323c');
  } },

  // 특이한 머리
  afro: { name: '아프로', kind: 'odd', ears: false, tall: 0.14, make(kit, tint, hatted) {
    const hem = mirrored([[0, 0.232], [30, 0.224], [48, 0.19], [60, 0.13], [74, 0.09], [92, 0.07], [125, 0.03], [180, 0]]);
    const big = hatted ? 0.02 : 0.112;
    // 얼굴 둘레에서는 얇게 시작해서 금세 부푼다. 그래야 얼굴 옆에 빈 굴이 안 생긴다.
    const reach = (n) => {
      const y = HY + n.y * HR;
      const rise = y - pickAt(hem, (Math.atan2(n.x, n.z) * 180) / Math.PI);
      return rise < 0 ? HR - 0.012 : HR + 0.006 + big * (1 + 0.28 * Math.max(n.y, 0) ** 1.5) * Math.sin((Math.min(rise / 0.085, 1) * Math.PI) / 2) * mix(0.8, 1, Math.min(Math.max((y - 0.04) / 0.12, 0), 1));
    };
    const base = new THREE.IcosahedronGeometry(1, 6);
    const at = base.attributes.position;
    for (let i = 0; i < at.count; i += 1) {
      const n = new THREE.Vector3().fromBufferAttribute(at, i).normalize();
      n.multiplyScalar(reach(n) - 0.004);
      at.setXYZ(i, n.x, n.y, n.z);
    }
    base.computeVertexNormals();
    kit.add(base, toned(tint, 0.6), 0, HY, 0);
    // 겉면에 고르게 흩은 자리(해바라기 씨처럼 돌려 놓는다)
    const many = hatted ? 300 : 400;
    const spots = Array.from({ length: many }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / many;
      const n = new THREE.Vector3(Math.sin(i * 2.39996) * Math.sqrt(1 - y * y), y, Math.cos(i * 2.39996) * Math.sqrt(1 - y * y));
      return { n, p: n.clone().multiplyScalar(reach(n)).setY(n.y * reach(n) + HY) };
    }).filter(({ n }) => reach(n) > HR);
    curlsOn(kit, tint, spots, { size: hatted ? 0.024 : 0.031, seed: 3 });
  } },
  tower: { name: '탑 뽀글머리', kind: 'odd', tall: 0.58, make(kit, tint, hatted) {
    // 기둥의 [높이, 반지름]. 모자를 쓰면 밑동만 남긴다.
    const post = hatted ? [[0.17, 0.186], [0.24, 0.186], [0.31, 0.12]] : [[0.17, 0.18], [0.25, 0.2], [0.36, 0.196], [0.5, 0.186], [0.64, 0.178], [0.76, 0.166], [0.845, 0.132], [0.885, 0.07]];
    const [top] = post[post.length - 1];
    shellOn(kit, tint, { hem: mirrored([[0, 0.236], [36, 0.226], [54, 0.19], [66, 0.165], [84, 0.175], [104, 0.16], [130, 0.09], [180, 0.06]]), lift: [[0.06, 0.006], [0.18, 0.016], [0.3, 0.02]], tone: 0.6 });
    kit.spun([...post.map(([y, r]) => [r * 0.9, y]), [0.001, top]], 0, 0, -0.018, toned(tint, 0.55), 16, 14);
    const spots = [];
    // 벽돌처럼 줄마다 반 칸씩 어긋나게 쌓는다.
    for (let y = 0.205, row = 0; y < Math.min(top, hatted ? 0.24 : 1); y += 0.057, row += 1) {
      const r = pickAt(post, y);
      const slope = (pickAt(post, y + 0.02) - pickAt(post, y - 0.02)) / 0.04;
      const many = Math.max(Math.round((r * Math.PI * 2) / 0.064), 5);
      for (let i = 0; i < many; i += 1) {
        const a = ((i + (row % 2) * 0.5) / many) * Math.PI * 2;
        const p = new THREE.Vector3(Math.sin(a) * r, y + 0.01 * Math.sin(a * 3 + row), Math.cos(a) * r - 0.018);
        const brow = p.z > 0.05 && p.y < (Math.abs(p.x) > 0.1 ? 0.196 : 0.246); // 이마는 비운다.
        if (!brow) spots.push({ p, n: new THREE.Vector3(Math.sin(a), -slope * 0.8, Math.cos(a)).normalize() });
      }
    }
    // 꼭대기
    if (!hatted) [[0, 1], [0.05, 6], [0.1, 11]].forEach(([r, many]) => {
      for (let i = 0; i < many; i += 1) {
        const a = ((i + r * 5) / many) * Math.PI * 2;
        spots.push({ p: new THREE.Vector3(Math.sin(a) * r, 0.888 - r * r * 3.6, Math.cos(a) * r - 0.018), n: new THREE.Vector3(Math.sin(a) * r * 6, 1, Math.cos(a) * r * 6).normalize() });
      }
    });
    // 관자놀이와 목덜미
    [[60, 0.2], [74, 0.17], [92, 0.185], [100, 0.2], [110, 0.15], [120, 0.17], [128, 0.115], [140, 0.15], [146, 0.1], [160, 0.14], [164, 0.09], [180, 0.14], [180, 0.088]].forEach(([a, y]) => (a === 180 ? [a] : [a, -a]).forEach((deg) => {
      const p = placed(sideAt(deg, y, 0.012));
      spots.push({ p, n: outOf(p) });
    }));
    curlsOn(kit, tint, spots, { size: hatted ? 0.036 : 0.044, seed: 11 });
  } },
  kappa: { name: '갓파머리', kind: 'odd', ears: false, make(kit, tint) {
    // 정수리는 접시처럼 비우고, 그 둘레에서 사방으로 흘러내린다.
    const ends = [[0, 0.176], [22, 0.172], [40, 0.15], [54, 0.098], [70, 0.06], [92, 0.036], [120, 0.018], [150, 0.008], [180, 0.004]];
    const layer = (rim, list, puff, flick) => fullRound(list).map(([a, y]) => {
      const w = degOf(a);
      return [crownAt(Math.sin(w) * rim, Math.cos(w) * rim, 0.002), crownAt(Math.sin(w) * (rim + 0.012), Math.cos(w) * (rim + 0.012), 0.01), sideAt(a, 0.246, puff * 0.8), sideAt(a, 0.22, puff + 0.004), sideAt(a, mix(0.22, y, 0.55), puff - 0.002), sideAt(a, y, flick)];
    });
    flowOn(kit, tint, layer(0.118, ends.map(([a, y]) => [a, y + 0.012]), 0.014, 0.008), { count: 56, rows: 10, open: 0.94, tip: 0.6, jag: 0.02, cover: 1.6, tone: 0.72, seed: 501 });
    flowOn(kit, tint, layer(0.114, ends, 0.028, 0.03), { count: 44, rows: 12, open: 0.7, tip: 0.12, tail: 1.5, jag: 0.12, clump: 0.6, cover: 1.4, deep: 0.009, seed: 503 });
    // 접시 둘레의 깃
    flowOn(kit, tint, fullRound([[0, 0.24], [60, 0.232], [120, 0.225], [180, 0.222]]).map(([a, y]) => { const w = degOf(a); return [crownAt(Math.sin(w) * 0.108, Math.cos(w) * 0.108, 0.002), crownAt(Math.sin(w) * 0.122, Math.cos(w) * 0.122, 0.016), sideAt(a, mix(0.262, y, 0.5), 0.034), sideAt(a, y - 0.012, 0.046)]; }), { count: 30, rows: 7, open: 0.4, tip: 0.1, tail: 1.3, jag: 0.25, clump: 0.5, cover: 1.4, deep: 0.009, tone: 1.06, seed: 507 });
  } },
  wing: { name: '날개머리', kind: 'odd', tall: 0.12, make(kit, tint, hatted) {
    // 머리카락은 날개뿐이다. 귀 위에서 새 날개처럼 펼쳐진다. 모자를 쓰면 챙 밑으로 눕힌다.
    const low = hatted ? 0.35 : 1;
    [-1, 1].forEach((way) => [[72, 0.215, 0.05], [54, 0.205, 0.05], [36, 0.18, 0.047], [18, 0.152, 0.043], [0, 0.12, 0.039], [-18, 0.09, 0.034]].forEach(([deg, long, wide], i) => {
      const a = degOf(deg * low);
      const root = [way * 0.138, 0.226 - i * 0.0095 - (hatted ? 0.03 : 0), -0.012 - i * 0.004];
      const at = (t, bend) => [root[0] + way * Math.cos(a - bend) * long * t, root[1] + Math.sin(a - bend) * long * t, root[2] - 0.04 * t - 0.01 * i * t];
      bladeOn(kit, tint, [root, at(0.35, 0.34), at(0.7, 0.12), at(1, -0.2)], wide, [0, 0, 1], { tone: 1.08 - i * 0.03, thick: 0.42, full: 0.4 });
    }));
  } },
  spike: { name: '뾰족머리', kind: 'odd', tall: 0.3, make(kit, tint, hatted) {
    tightOn(kit, tint);
    shellOn(kit, tint, { hem: mirrored([[0, 0.262], [30, 0.25], [46, 0.22], [58, 0.18], [76, 0.17], [104, 0.16], [140, 0.09], [180, 0.06]]), lift: [[0.06, 0.006], [0.3, 0.016]], tone: 0.7 });
    if (hatted) {
      flowOn(kit, tint, fallsOf(fullRound([[50, 0.18, 0.02], [90, 0.17, 0.02], [140, 0.1, 0.012], [180, 0.08, 0.01]])), { count: 30, seed: 531 });
      return;
    }
    flowOn(kit, tint, fallsOf(fullRound([[92, 0.15, 0.01], [120, 0.095, 0.002], [150, 0.066, -0.006], [180, 0.056, -0.012]]), { puff: 0.016, mid: 0.014 }), { count: 30, jag: 0.14, tone: 0.82, seed: 533 });
    // [옆 각도, 눕는 각도(0이 위), 길이, 너비]. 앞은 위로, 뒤로 갈수록 눕는다.
    const half = [[24, 30, 0.19, 0.1], [52, 40, 0.18, 0.1], [80, 48, 0.19, 0.1], [108, 44, 0.22, 0.11], [140, 48, 0.23, 0.12], [98, 68, 0.17, 0.1], [122, 66, 0.19, 0.12], [154, 64, 0.2, 0.13], [110, 86, 0.13, 0.1], [140, 84, 0.15, 0.12], [166, 88, 0.15, 0.12]];
    const list = [[0, 24, 0.21, 0.11], [90, 14, 0.25, 0.12], [-90, 14, 0.25, 0.12], [180, 16, 0.27, 0.13], [180, 42, 0.25, 0.13], ...half, ...half.map(([a, ...rest]) => [-a - 4, ...rest])];
    list.forEach(([deg, tilt, long, wide], i) => {
      const n = pointOf(deg, tilt);
      const root = n.clone().multiplyScalar(HR - 0.02).add(new THREE.Vector3(0, HY, 0));
      const lift = new THREE.Vector3(0, 0.045 + 0.05 * Math.sin(degOf(tilt)), -0.02);
      const own = long * (0.9 + 0.2 * dice(i * 5.3));
      const at = (t, k) => root.clone().addScaledVector(n, own * t).addScaledVector(lift, k).toArray();
      // 너비의 방향은 뻗는 쪽과 늘 직각이 되게 잡는다. 나란하면 면이 깨진다.
      const flat = Math.abs(n.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
      flat.addScaledVector(n, -flat.dot(n));
      bladeOn(kit, tint, [root.toArray(), at(0.35, 0.1), at(0.7, 0.5), at(1, 1.2)], wide, flat.toArray(), { tone: 0.94 + 0.12 * dice(i * 3.1), thick: 0.7, full: 0.1, rows: 9 });
    });
  } },
  // 굵은 뭉치가 부채처럼 위로 벌어지고, 앞머리 세 뭉치가 이마로 내려온다.
  saiyan: { name: '초사이언 머리', kind: 'odd', tall: 0.38, make(kit, tint, hatted) {
    shellOn(kit, tint, { hem: mirrored([[0, 0.262], [24, 0.262], [40, 0.236], [54, 0.19], [62, 0.15], [76, 0.165], [100, 0.16], [128, 0.09], [180, 0.055]]), from: [0, -0.02], lift: [[0.05, 0.005], [0.3, 0.012]], tone: 0.8, rows: 12 });
    flowOn(kit, tint, fallsOf(fullRound([[92, 0.15, 0.01], [120, 0.095, 0.002], [150, 0.066, -0.006], [180, 0.056, -0.012]]), { puff: 0.016, mid: 0.014 }), { count: 30, jag: 0.1, tone: 0.86, seed: 535 });
    // 이마로 내려온 앞머리 두세 뭉치
    [[-0.03, -0.07, 0.186, 0.06], [0.004, -0.012, 0.17, 0.062], [0.034, 0.066, 0.204, 0.05]].forEach(([from, x, y, wide], i) => {
      const at = (p) => pressed(placed(p)).toArray();
      bladeOn(kit, tint, [at(crownAt(from, 0.05, 0.004)), at(browAt(mix(from, x, 0.35), 0.276, 0.026)), at(browAt(mix(from, x, 0.8), 0.234, 0.026)), at(browAt(x * 1.08, y, 0.01))], wide, [x * 3, 0.3, 1], { tone: 1.04 - i * 0.03, thick: 0.5, full: 0.3, rows: 7, taper: 1.25 });
    });
    if (hatted) return;
    // 가운데 큰 뭉치를 두고 양옆으로 부채처럼 벌어진다. 좌우가 똑같지 않아야 자연스럽다.
    flamesOn(kit, tint, [
      [8, 28, 70, 7, 0.4, 0.15, 0.02], [-30, 30, -78, 17, 0.37, 0.14, 0.05], [44, 34, 80, 24, 0.35, 0.14, 0.06], [-58, 42, -86, 34, 0.32, 0.135, 0.07], [68, 50, 88, 42, 0.29, 0.13, 0.07], [-82, 60, -92, 50, 0.25, 0.12, 0.07], [92, 66, 96, 58, 0.22, 0.11, 0.06],
    ]);
    flamesOn(kit, tint, [
      [180, 8, -160, 6, 0.44, 0.18, 0.02], [90, 22, 104, 18, 0.4, 0.16, 0.05], [-100, 24, -108, 25, 0.38, 0.16, 0.05], [165, 36, 165, 20, 0.4, 0.18, 0.04], [-140, 44, -138, 32, 0.35, 0.16, 0.05], [130, 48, 130, 36, 0.34, 0.16, 0.06], [-170, 60, -174, 38, 0.33, 0.17, 0.05], [-114, 64, -114, 48, 0.26, 0.13, 0.06], [146, 72, 148, 50, 0.27, 0.14, 0.06], [112, 74, 112, 60, 0.21, 0.12, 0.05], [-146, 78, -146, 56, 0.23, 0.13, 0.05], [178, 84, 180, 60, 0.2, 0.13, 0.04],
    ], 0.95);
  } },
  apple: { name: '사과머리', kind: 'odd', tall: 0.06, make(kit, tint, hatted) {
    tightOn(kit, tint);
    shellOn(kit, tint, { hem: mirrored([[0, 0.24], [36, 0.226], [54, 0.19], [66, 0.16], [100, 0.155], [140, 0.09], [180, 0.06]]), lift: [[0.06, 0.006], [0.3, 0.012]], tone: 0.86 });
    // 머리를 모두 정수리로 빗어 올려 한 줌으로 묶는다.
    flowOn(kit, tint, fullRound([[0, 0.238], [36, 0.224], [54, 0.188], [66, 0.158], [100, 0.153], [140, 0.088], [180, 0.058]]).map(([a, y]) => {
      const w = degOf(a);
      return [sideAt(a, y, 0.006), sideAt(a, mix(y, 0.29, 0.5), 0.016), crownAt(Math.sin(w) * 0.07, Math.cos(w) * 0.07, 0.016), crownAt(Math.sin(w) * 0.02, Math.cos(w) * 0.02, 0.02)];
    }), { count: 40, rows: 9, open: 0.96, tip: 0.6, jag: 0.02, cover: 1.4, seed: 541 });
    if (hatted) return;
    const knot = HR + HY + 0.02;
    kit.add(new THREE.TorusGeometry(0.017, 0.009, 7, 12).rotateX(Math.PI / 2), '#e2574c', 0, knot, 0);
    // 짧은 꽁지가 분수처럼 살짝 벌어진다. [가닥 수, 처음 각도, 길이, 벌어지는 정도, 끝의 높이]
    [[9, 0, 0.092, 0.052, 0.62], [7, 0.5, 0.092, 0.03, 0.86], [4, 0.2, 0.09, 0.012, 1]].forEach(([many, turn, long, wide, drop], layer) => {
      for (let i = 0; i < many; i += 1) {
        const a = ((i + turn) / many) * Math.PI * 2;
        const own = long * (0.88 + 0.24 * dice(i * 4.7 + layer * 13));
        const at = (k, h) => [Math.sin(a) * (0.006 + wide * k), knot + h * own, Math.cos(a) * (0.006 + wide * k)];
        bladeOn(kit, tint, [at(0, -0.1), at(0.3, 0.5), at(0.75, layer ? 0.84 : 0.76), at(1.1, drop)], 0.034, [Math.sin(a), 0.25, Math.cos(a)], { tone: 0.92 + 0.07 * layer + 0.1 * dice(i * 2.3 + layer), thick: 0.5, full: 0.35, rows: 7 });
      }
    });
  } },
  crest: { name: '닭벼슬 머리', kind: 'odd', make(kit, tint, hatted) {
    if (!hatted) for (let i = 0; i < 6; i += 1) kit.within([0, 0.15, 0], 0, 1, () => kit.beam([0, Math.cos(i * 0.42 - 0.75) * 0.15, -Math.sin(i * 0.42 - 0.75) * 0.15], [0, Math.cos(i * 0.42 - 0.75) * (0.27 - i * 0.008), -Math.sin(i * 0.42 - 0.75) * (0.27 - i * 0.008)], 0.062, tint));
  } },
  bald: { name: '민머리', kind: 'odd', make() {} },
};
