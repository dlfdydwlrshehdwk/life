// 옷: 옷감을 재단해 두르는 도구와 그것으로 지은 옷들(CLOTHES). guise.js의 WEARS에 들어가고, 몸에 붙이는 것은 그 파일의 FIGURE가 한다. 처음부터 있던 옷과 나라 옷은 guise.js에 있다.
// 길이는 키가 1. 몸통은 허리가 원점이고 목이 0.31, 치마와 자락은 허리에서 아래로, 팔은 어깨에서 손(-0.26)까지, 다리는 엉덩이에서 바닥(-0.3)까지다.

/* ---------- 재단 도구 ---------- */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// hairs.js의 toned와 같지만 색을 글자로 바꾸지 않는다. 옷은 면마다 색이 달라서 글자로 바꾸면 오래 걸린다.
const hues = new Map();
function shade(color, tone) {
  if (color.isColor) return color.clone().multiplyScalar(tone);
  if (!hues.has(color)) hues.set(color, new THREE.Color(color));
  return hues.get(color).clone().multiplyScalar(tone);
}
// 면 하나. grid[위에서 아래][왼쪽에서 오른쪽]의 자리들, loop: 양 끝을 이을지
function sheetOn(kit, paint, grid, loop = false) {
  const wide = grid[0].length;
  const [at, index, colors] = [[], [], []];
  grid.forEach((row) => row.forEach((p) => at.push(p.x, p.y, p.z)));
  for (let i = 0; i < grid.length - 1; i += 1) for (let j = 0; j < (loop ? wide : wide - 1); j += 1) {
    const n = (j + 1) % wide;
    const [a, b, c, d] = [i * wide + j, (i + 1) * wide + j, (i + 1) * wide + n, i * wide + n];
    index.push(a, b, c, a, c, d);
    if (typeof paint === 'function') {
      const [p, q] = [grid[i][j], grid[i + 1][n]];
      const color = paint((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2);
      colors.push(color, color);
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  shape.setIndex(index);
  shape.computeVertexNormals();
  kit.add(shape, colors.length ? paintInTurn(colors) : paint);
}
const partsOf = (n) => Array.from({ length: n + 1 }, (_, i) => i / n);
// 옷감 한 통. profile [[높이, 반지름], …], x·z 가운데, flat 앞뒤로 눌린 정도, folds(각도, 높이): 주름의 깊이
// 돌려주는 것으로 겉면(shell)을 두르고 그 위에 판(panel), 띠(strip), 단추(dot)를 붙인다. 각도는 앞이 0, 오른쪽이 +
function cutOf(profile, { x = 0, z = 0, flat = 1, folds = null } = {}) {
  const line = curveOf([...profile].sort((a, b) => a[0] - b[0]), 40);
  const [low, high] = [line[0][0], line[line.length - 1][0]];
  const wide = Float32Array.from({ length: 121 }, (_, i) => pickAt(line, mix(low, high, i / 120))); // 고른 높이마다 적어 두고 바로 읽는다.
  const girth = (y) => { const t = Math.min(Math.max((y - low) / (high - low), 0), 1) * 120; const k = Math.min(Math.floor(t), 119); return wide[k] + (wide[k + 1] - wide[k]) * (t - k); };
  const far = (deg, y) => girth(y) + (folds ? folds(deg, y) : 0);
  const at = (deg, y, lift = 0) => { const r = far(deg, y) + lift; return V3(x + Math.sin(degOf(deg)) * r, y, z + Math.cos(degOf(deg)) * r * flat); };
  // 색은 한 가지거나 (각도, 높이) → 색
  const paintOf = (color) => (typeof color === 'function' ? (px, py, pz) => color((Math.atan2(px - x, (pz - z) / flat) * 180) / Math.PI, py) : folds
    ? (px, py, pz) => { const deg = (Math.atan2(px - x, (pz - z) / flat) * 180) / Math.PI; return shade(color, 1 + Math.max(Math.min(folds(deg, py) * 9, 0.08), -0.14)); }
    : color);
  const cut = { at, low, high };
  // 겉면과 안감. from·to 두르는 각도, rows·cols 촘촘한 정도, thick 두께, lift 띄우는 정도. lining: 안감을 겉에서 그만큼 안쪽에 성기게 댄다(0이면 안 댄다). 주름이 깊고 촘촘한 천에 적는다.
  cut.shell = (kit, color, { from = -180, to = 180, top = high, foot = low, rows = 14, cols = 28, thick = 0.007, lift = 0, lining = thick } = {}) => {
    const full = to - from >= 360;
    const degs = partsOf(cols).slice(0, full ? -1 : undefined).map((t) => mix(from, to, t));
    const ys = partsOf(rows).map((t) => mix(top, foot, t));
    const [out, back] = [lift, lift - (lining || thick)].map((up) => ys.map((y) => degs.map((deg) => at(deg, y, up))));
    const paint = paintOf(color);
    sheetOn(kit, paint, out, full);
    if (lining) {
      // 안쪽은 거의 안 보이니 성기게 짠다. 주름이 얕은 천은 성기면 겉을 뚫고 나오니 그대로 둔다.
      const loose = !folds || lining > thick;
      const few = (list, most, closed) => { const step = loose ? Math.max(Math.floor(list.length / most), 1) : 1; return list.filter((_, i) => i % step === 0 || (!closed && i === list.length - 1)); };
      sheetOn(kit, paint, few(back, 9).map((row) => few(row, 22, full).reverse()), full);
    }
    sheetOn(kit, paint, [out[rows], back[rows]], full); // 밑단
    sheetOn(kit, paint, [back[0], out[0]], full);
    if (!full) {
      sheetOn(kit, paint, out.map((row, i) => [back[i][0], row[0]]));
      sheetOn(kit, paint, out.map((row, i) => [row[cols], back[i][cols]]));
    }
    return cut;
  };
  // rows [[높이, 왼쪽 각도, 오른쪽 각도], …] 위에서 아래로
  cut.panel = (kit, color, rows, { lift = 0.006, thick = 0.009, cols = 5, per = 3 } = {}) => {
    const list = rows.slice(0, -1).flatMap((row, i) => partsOf(per).slice(0, -1).map((t) => row.map((v, k) => mix(v, rows[i + 1][k], t)))).concat([rows[rows.length - 1]]);
    const [out, back] = [lift, lift - thick].map((up) => list.map(([y, a, b]) => partsOf(cols).map((t) => at(mix(a, b, t), y, up))));
    const paint = paintOf(color);
    sheetOn(kit, paint, out);
    sheetOn(kit, paint, [out[out.length - 1], back[back.length - 1]]);
    sheetOn(kit, paint, [back[0], out[0]]);
    sheetOn(kit, paint, out.map((row, i) => [back[i][0], row[0]]));
    sheetOn(kit, paint, out.map((row, i) => [row[cols], back[i][cols]]));
    return cut;
  };
  // path [[각도, 높이], …]를 따라가는 띠
  cut.strip = (kit, color, path, wide, { lift = 0.007, thick = 0.008, per = 4 } = {}) => {
    const list = path.length > 2 ? curveOf(path, per * (path.length - 1)) : partsOf(per).map((t) => path[0].map((v, k) => mix(v, path[1][k], t)));
    const mid = list.map(([deg, y]) => ({ p: at(deg, y, lift), n: at(deg, y, lift + 0.01).sub(at(deg, y, lift)).normalize() }));
    const edge = mid.map(({ p, n }, i) => {
      const way = mid[Math.min(i + 1, mid.length - 1)].p.clone().sub(mid[Math.max(i - 1, 0)].p).normalize();
      const side = n.clone().cross(way).normalize().multiplyScalar(wide / 2);
      return [p.clone().add(side), p.clone().sub(side)].map((q) => [q, q.clone().addScaledVector(n, -thick)]);
    });
    // 어느 쪽으로 그리든 겉이 바깥을 보게
    const [a, b] = [edge[0], edge[1]];
    const facing = b[0][0].clone().sub(a[0][0]).cross(a[1][0].clone().sub(a[0][0])).dot(mid[0].n) > 0;
    const put = (rows) => sheetOn(kit, paintOf(color), facing ? rows : rows.map((row) => [...row].reverse()));
    put(edge.map(([l, r]) => [l[0], r[0]]));
    put(edge.map(([l]) => [l[1], l[0]]));
    put(edge.map(([, r]) => [r[0], r[1]]));
    const ends = [edge[0], edge[edge.length - 1]];
    put([[ends[0][0][1], ends[0][1][1]], [ends[0][0][0], ends[0][1][0]]]);
    put([[ends[1][0][0], ends[1][1][0]], [ends[1][0][1], ends[1][1][1]]]);
    return cut;
  };
  cut.dot = (kit, color, deg, y, r = 0.01, { lift = 0.006, high: tall = 0.6 } = {}) => {
    const n = V3(Math.sin(degOf(deg)), 0, Math.cos(degOf(deg)));
    const p = at(deg, y, lift);
    kit.add(new THREE.CylinderGeometry(r * 0.86, r, r * tall, 10).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), n)), color, p.x, p.y, p.z);
    return cut;
  };
  return cut;
}
// 목이나 허리에 두르는 통통한 고리. shape(각도) → [가운데에서의 거리, 높이, 두께, 높이의 절반]
function rollOn(kit, color, shape, { from = -180, to = 180, cols = 28, sides = 9 } = {}) {
  const full = to - from >= 360;
  const degs = partsOf(cols).slice(0, full ? -1 : undefined).map((t) => mix(from, to, t));
  const grid = partsOf(sides).map((t) => degs.map((deg) => {
    const [r, y, w, h] = shape(deg);
    const b = -t * Math.PI * 2 + Math.PI / 2;
    const out = r + Math.cos(b) * w;
    return V3(Math.sin(degOf(deg)) * out, y + Math.sin(b) * h, Math.cos(degOf(deg)) * out);
  }));
  sheetOn(kit, color, grid, full);
}
const backness = (deg) => (1 - Math.cos(degOf(deg))) / 2; // 앞이 0, 뒤가 1
// 헐렁한 옷의 주름. depth 깊이, [낮은 쪽, 높은 쪽] 사이에서 가장 깊다.
const creases = (depth, [a, b], seed = 1, many = 5) => (deg, y) => {
  const t = Math.min(Math.max((y - a) / (b - a), 0), 1);
  const w = degOf(deg);
  return depth * Math.sin(t * Math.PI) * (0.6 * Math.sin(w * many + seed + t * 2.2) + 0.4 * Math.sin(w * (many + 3) - seed * 2 - t * 3.4));
};
/* ---------- 옷본 ---------- */
const hipsOn = (kit, color, top = 0.03) => { cutOf([[-0.05, 0.13], [-0.044, 0.158], [-0.03, 0.168], [top, girthOf(top) + 0.001]]).shell(kit, color, { rows: 6 }); kit.tube(0.14, 0.14, 0.004, 0, -0.05, 0, color, 20); };
const TEE = [[-0.03, 0.166], [0.1, 0.149], [0.22, 0.13], [0.28, 0.118], [0.312, 0.094]];
const teeOn = (kit, color) => cutOf(TEE).shell(kit, color);
// 소매. kind: 모양, x: 팔의 가운데
const SLEEVES = {
  loose: [[0.03, 0.004], [0.024, 0.026], [0.006, 0.043], [-0.05, 0.05], [-0.12, 0.052], [-0.165, 0.054], [-0.186, 0.048], [-0.194, 0.038]],
  fit: [[0.026, 0.004], [0.02, 0.026], [0.002, 0.041], [-0.06, 0.044], [-0.13, 0.042], [-0.205, 0.04]],
  short: [[0.026, 0.004], [0.02, 0.026], [0.002, 0.043], [-0.05, 0.05], [-0.095, 0.054]],
  puff: [[0.045, 0.004], [0.04, 0.03], [0.015, 0.058], [-0.03, 0.064], [-0.07, 0.054], [-0.086, 0.04]],
};
function sleeveOn(kit, color, side, kind, { cuff = '', cuffLow = 0.03, under = '', folds = 0.0022 } = {}) {
  const list = SLEEVES[kind];
  const end = Math.min(...list.map(([y]) => y));
  const cut = cutOf(list, { x: side * 0.01, folds: folds ? (deg, y) => folds * Math.sin(y * 95 + Math.sin(degOf(deg)) * 1.6) * Math.min(Math.max(-y / 0.08, 0), 1) : null });
  cut.shell(kit, color, { rows: 16, cols: 14 });
  if (cuff) cutOf([[end + 0.006, 0.041], [end - cuffLow * 0.5, 0.042], [end - cuffLow, 0.039]], { x: side * 0.01 }).shell(kit, cuff, { rows: 3, cols: 14 });
  if (under) cutOf([[end + 0.01, 0.036], [end - 0.014, 0.036]], { x: side * 0.01 }).shell(kit, under, { rows: 2, cols: 12 });
  return cut;
}
// 바지 한 짝. 관절은 [±0.07, 0.3], 바닥이 -0.3
const PANTS = {
  slim: [[0.0, 0.062], [-0.08, 0.055], [-0.16, 0.05], [-0.235, 0.046]],
  straight: [[0.0, 0.064], [-0.1, 0.059], [-0.2, 0.057], [-0.258, 0.058]],
  wide: [[0.0, 0.066], [-0.1, 0.067], [-0.2, 0.072], [-0.272, 0.077]],
  jogger: [[0.0, 0.066], [-0.1, 0.066], [-0.18, 0.066], [-0.215, 0.058], [-0.228, 0.046]],
};
function pantsOn(kit, color, kind, { side = 1, cuff = '', seam = '', folds = 0.0024 } = {}) {
  const cut = cutOf(PANTS[kind], { folds: (deg, y) => folds * Math.sin(y * 80 + Math.sin(degOf(deg)) * 2) * Math.min(Math.max((-y - 0.05) / 0.12, 0), 1) });
  cut.shell(kit, color, { rows: 14, cols: 16 });
  if (cuff) cutOf([[cut.low + 0.008, PANTS[kind][PANTS[kind].length - 1][1] + 0.001], [cut.low - 0.008, 0.039], [cut.low - 0.022, 0.033]]).shell(kit, cuff, { rows: 3, cols: 14 });
  if (seam) cut.strip(kit, seam, [[side * 90, 0], [side * 90, cut.low + 0.004]], 0.012, { lift: 0.003, thick: 0.004, per: 8 });
  return cut;
}
// 신. 발바닥이 -0.3. 뒤꿈치에서 코까지의 [z, 너비의 절반, 높이]
const SHOES = {
  sneaker: { body: [[-0.054, 0.03, 0.05], [-0.046, 0.038, 0.066], [0.0, 0.041, 0.066], [0.03, 0.044, 0.05], [0.07, 0.044, 0.036], [0.092, 0.034, 0.028], [0.1, 0.02, 0.02]], sole: 0.02, grow: 0.005 },
  chunky: { body: [[-0.058, 0.034, 0.044], [-0.05, 0.043, 0.062], [0.0, 0.046, 0.062], [0.03, 0.049, 0.05], [0.074, 0.049, 0.038], [0.098, 0.039, 0.03], [0.108, 0.024, 0.02]], sole: 0.034, grow: 0.007 },
  loafer: { body: [[-0.05, 0.028, 0.044], [-0.042, 0.036, 0.052], [0.0, 0.038, 0.046], [0.03, 0.041, 0.038], [0.07, 0.041, 0.03], [0.094, 0.03, 0.022], [0.102, 0.016, 0.016]], sole: 0.012, grow: 0.003 },
  boot: { body: [[-0.054, 0.034, 0.1], [-0.044, 0.044, 0.104], [0.0, 0.046, 0.1], [0.026, 0.047, 0.062], [0.07, 0.046, 0.042], [0.094, 0.035, 0.034], [0.103, 0.02, 0.024]], sole: 0.02, grow: 0.004 },
};
function shoeOn(kit, kind, color, sole = '#fbf8f0', { lace = '', band = '' } = {}) {
  const { body, sole: thick, grow } = SHOES[kind];
  const loft = (list, low, tint) => {
    const ring = [[1, 0], [1, 0.62], [0.62, 1], [-0.62, 1], [-1, 0.62], [-1, 0]];
    sheetOn(kit, tint, [...ring, ring[0]].map(([u, v]) => list.map(([z, w, h]) => V3(u * w, low + v * h, z)))); // 발을 들면 보이는 바닥까지
    [[list[0], 1], [list[list.length - 1], -1]].forEach(([[z, w, h], way]) => {
      const row = ring.map(([u, v]) => V3(u * w, low + v * h, z));
      sheetOn(kit, tint, way > 0 ? [[row[2], row[3]], [row[1], row[4]], [row[0], row[5]]] : [[row[3], row[2]], [row[4], row[1]], [row[5], row[0]]]);
    });
  };
  loft(body.map(([z, w]) => [z * 1.02, w + grow, thick]), -0.3, sole);
  loft(body, -0.3 + thick, color);
  if (lace) [0.026, 0.042, 0.058].forEach((z, i) => kit.beam([-0.02, -0.3 + thick + 0.053 - i * 0.008, z], [0.02, -0.3 + thick + 0.053 - i * 0.008, z], 0.007, lace));
  if (band) kit.box(0.05, 0.008, 0.016, 0, -0.3 + thick + 0.037, 0.034, band);
}
// 치마. list [[높이, 반지름]], pleats 주름의 수, deep 깊이
const skirtCut = (list, { pleats = 0, deep = 0.008, soft = false } = {}) => cutOf(list, { folds: pleats ? (deg, y) => {
  const t = Math.min(Math.max(-y / 0.1, 0.15), 1);
  const u = (((deg + 360) / 360) * pleats) % 1;
  return deep * t * (soft ? Math.sin(u * Math.PI * 2) : (u < 0.72 ? u / 0.72 : (1 - u) / 0.28) - 0.5);
} : null });
// 재킷의 앞깃 한 쌍. low 여민 자리의 높이, wide 깃의 너비(도)
function lapelsOn(kit, cut, color, { low = 0.1, wide = 15, notch = 0.225, shut = 2, neck = 30, lift = 0.012 } = {}) {
  [-1, 1].forEach((side) => {
    const row = (y, a, b) => (side > 0 ? [y, a, b] : [y, -b, -a]);
    const edge = (y) => mix(shut, neck, Math.min(Math.max((y - low) / (0.3 - low), 0), 1));
    // 아랫깃과 윗깃 사이에 홈을 판다.
    cut.panel(kit, color, [row(notch, edge(notch) - 1, edge(notch) + wide), row(mix(low, notch, 0.55), edge(mix(low, notch, 0.55)) - 1, edge(mix(low, notch, 0.55)) + wide * 0.72), row(low, shut - 1, shut + 1.5)], { lift: side > 0 ? lift + 0.002 : lift, thick: 0.012 });
    cut.panel(kit, color, [row(0.306, neck, neck + 26), row(0.27, edge(0.27), edge(0.27) + wide + 4), row(notch + 0.008, edge(notch + 0.008) - 1, edge(notch + 0.008) + wide * 0.62)], { lift: lift + 0.002, thick: 0.013 });
  });
  // 목 뒤로 도는 깃
  rollOn(kit, color, () => [0.121, 0.298, 0.009, 0.021], { from: neck + 14, to: 346 - neck, cols: 20, sides: 6 });
}
const tieOnBody = (kit, cut, color, { low = 0.06, dark = 0.86 } = {}) => {
  cut.panel(kit, color, [[0.252, -4, 4], [low + 0.03, -8, 8], [low, -0.5, 0.5]], { lift: 0.011, thick: 0.01, cols: 2 });
  cut.panel(kit, shade(color, dark), [[0.288, -7.5, 7.5], [0.254, -4, 4]], { lift: 0.017, thick: 0.016, cols: 2 });
};
// 셔츠의 접힌 깃
const shirtCollarOn = (kit, cut, color, { wide = 34, low = 0.244 } = {}) => {
  [-1, 1].forEach((side) => cut.panel(kit, color, [side > 0 ? [0.308, 5, wide + 16] : [0.308, -wide - 16, -5], side > 0 ? [0.276, 9, wide] : [0.276, -wide, -9], side > 0 ? [low, 17, 21] : [low, -21, -17]], { lift: 0.013, thick: 0.012 }));
  rollOn(kit, color, () => [0.108, 0.302, 0.007, 0.018], { from: wide, to: 360 - wide, cols: 20, sides: 6 });
};
const skinArm = (kit, side, skin, low = 0) => fleshOn(kit, () => {
  if (low) cutOf([[0.024, 0.004], [0.018, 0.024], [0, 0.036], [-0.12, 0.033], [-0.25, 0.028]], { x: side * 0.01 }).shell(kit, skin, { cols: 12, rows: 10 });
  else kit.box(0.05, 0.06, 0.055, side * 0.01, -0.25, 0, skin);
  kit.ball(0.038, side * 0.01, -0.26, 0, skin, 8);
});
// 치마 밑의 다리. sock 양말과 그 높이(high), tights 스타킹의 색. 타고 앉으면 치마를 감추니 속바지를 꼭 입힌다.
const bareLeg = (kit, { skin, skirt }, { sock = '', high = -0.2, tights = '' } = {}) => {
  const draw = () => cutOf([[0, 0.05], [-0.12, 0.045], [-0.28, 0.036]]).shell(kit, tights || skin, { cols: 14, rows: 8 });
  if (tights) draw();
  else fleshOn(kit, draw);
  cutOf([[0, 0.058], [-0.06, 0.056], [-0.115, 0.053]]).shell(kit, skirt, { cols: 14, rows: 4 });
  if (sock) cutOf([[high, 0.047], [high - 0.03, 0.046], [-0.28, 0.041]]).shell(kit, sock, { cols: 14, rows: 6 });
};


// 안에서 만든 조각에 윤기를 준다(가죽, 새틴).
function shinyOn(kit, shine, make) {
  const from = kit.parts.length;
  make();
  kit.parts.slice(from).forEach((part) => { part.shine = shine; });
}
// 줄에 꿴 사슬. path [[각도, 높이], …]
function chainOn(kit, cut, color, path, { lift = 0.009, many = 0, size = 0.0052 } = {}) {
  const line = curveOf(path, 60);
  const spots = line.map(([deg, y]) => cut.at(deg, y, lift));
  const far = spots.map((p, i) => (i ? p.distanceTo(spots[i - 1]) : 0)).reduce((list, d) => [...list, (list[list.length - 1] || 0) + d], []);
  const total = far[far.length - 1];
  const count = many || Math.max(Math.round(total / 0.0105), 4);
  shinyOn(kit, 0.8, () => partsOf(count).forEach((t, i) => {
    const k = Math.max(far.findIndex((d) => d >= total * t), 0);
    const p = spots[k];
    kit.add(new THREE.OctahedronGeometry(i % 2 ? size : size * 0.8, 0), i % 2 ? color : shade(color, 0.82), p.x, p.y, p.z);
  }));
}
// 다섯 갈래 별
function starOn(kit, cut, color, deg, y, size, lift = 0.003) {
  const wide = (size / Math.max(cut.at(deg, y).length(), 0.1)) * 57.3;
  const heart = cut.at(deg, y, lift);
  const ring = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 - (i / 10) * Math.PI * 2; const r = i % 2 ? 0.45 : 1; return cut.at(deg + Math.cos(a) * r * wide, y + Math.sin(a) * r * size, lift); });
  solid(kit, ring.flatMap((p, i) => [heart, ring[(i + 1) % 10], p].flatMap((v) => v.toArray())), color);
}
// 리본 매듭. wide 한쪽 고리의 폭(도), high 높이의 절반
function bowOn(kit, cut, color, deg, y, wide, high, { lift = 0.012 } = {}) {
  [-1, 1].forEach((side) => {
    const grid = partsOf(10).map((t) => {
      const h = high * (0.35 + 0.65 * Math.sin(Math.min(t * 1.25, 1) * Math.PI * 0.5)) * (t > 0.85 ? 1 - (t - 0.85) * 3.2 : 1);
      const deep = 0.004 + 0.009 * Math.sin(t * Math.PI);
      return Array.from({ length: 10 }, (_, i) => { const a = side * (i / 10) * Math.PI * 2; return cut.at(deg + side * wide * t, y + Math.sin(a) * h + 0.004 * t, lift + Math.cos(a) * deep); });
    });
    sheetOn(kit, color, grid.map((row) => row), true);
    sheetOn(kit, color, [grid[10], grid[10].map(() => cut.at(deg + side * wide, y + 0.004, lift))], true);
  });
  cut.panel(kit, shade(color, 0.88), [[y + high * 0.5, deg - wide * 0.13, deg + wide * 0.13], [y - high * 0.5, deg - wide * 0.13, deg + wide * 0.13]], { lift: lift + 0.012, thick: 0.018, cols: 2, per: 2 });
}
const rollRing = (kit, color, x, y, r) => kit.add(new THREE.TorusGeometry(r, 0.005, 6, 18).rotateX(Math.PI / 2), color, x, y, 0);
// 보는 자리마다 빛깔이 도는 천
const AURORA = ['#bcd8ff', '#d9c6ff', '#ffd3ec', '#e6f4ff'];
const auroraOf = (color) => {
  const base = new THREE.Color(color);
  const tones = AURORA.map((tint) => new THREE.Color(tint));
  return (a, b, c) => {
    // 통은 (각도, 높이)로, 고리는 (x, y, z)로 부른다.
    const [deg, y] = c === undefined ? [a, b] : [(Math.atan2(a, c) * 180) / Math.PI, b];
    const u = (((Math.sin(degOf(deg) * 2 + y * 14) + Math.sin(degOf(deg) * 3 - y * 30) * 0.5) / 3 + 0.5) * 3.999) % 4;
    const k = Math.floor(u);
    return base.clone().lerp(tones[k].clone().lerp(tones[(k + 1) % 4], u - k), 0.72).getStyle();
  };
};
// 굵은 실로 짠 트위드
const tweedOf = (color) => (deg, y) => {
  const [n, m] = [dice(Math.round(deg * 1.1) * 3.1 + Math.round(y * 230) * 7.7), dice(Math.round(deg * 1.1) * 5.3 + Math.round(y * 230) * 1.9)];
  const line = (((deg + 360) % 22.5) < 3.2) + (((y + 1) % 0.047) < 0.007);
  return shade(line ? '#a9aec0' : color, (line === 2 ? 1.25 : 0.8) + 0.42 * n + (m > 0.86 && !line ? 0.75 : 0));
};
// 겉면에 얹는 얼룩. 둘레가 조금씩 울퉁불퉁하다.
function blotOn(kit, cut, color, deg, y, wide, high, { lift = 0.002, seed = 1 } = {}) {
  const heart = cut.at(deg, y, lift);
  const ring = Array.from({ length: 8 }, (_, i) => { const a = -(i / 8) * Math.PI * 2; const k = 0.78 + 0.44 * dice(seed * 3.7 + i * 1.9); return cut.at(deg + Math.cos(a) * wide * k, y + Math.sin(a) * high * k, lift); });
  const at = ring.flatMap((p, i) => [heart, ring[(i + 1) % 8], p].flatMap((v) => v.toArray()));
  solid(kit, at, color);
}
// 풀이나 털처럼 늘어진 가닥들. spots [[각도, 높이]], long 길이, out 벌어지는 정도
function strandsOn(kit, cut, spots, { long = 0.07, wide = 0.012, out = 0.03, colors, seed = 1 }) {
  const [at, paint] = [[], []];
  spots.forEach(([deg, y], i) => {
    const [a, b, c] = [1.3, 2.9, 4.7].map((k) => dice(seed * 11 + i * k));
    const root = cut.at(deg, y, 0.002);
    const n = cut.at(deg, y, 0.02).sub(root).normalize();
    const side = V3(n.z, 0, -n.x).normalize();
    const own = long * (0.65 + 0.7 * a);
    const mid = root.clone().addScaledVector(n, out * (0.5 + 0.5 * b)).addScaledVector(side, (c - 0.5) * own * 0.5).add(V3(0, -own * 0.42, 0));
    const tip = root.clone().addScaledVector(n, out * (0.7 + 0.9 * c)).addScaledVector(side, (c - 0.5) * own * 1.1).add(V3(0, -own, 0));
    const [l, r, ml, mr] = [root.clone().addScaledVector(side, -wide / 2), root.clone().addScaledVector(side, wide / 2), mid.clone().addScaledVector(side, -wide * 0.42), mid.clone().addScaledVector(side, wide * 0.42)];
    [[l, ml, mr], [l, mr, r], [ml, tip, mr], [mr, ml, l], [r, mr, l], [mr, tip, ml]].forEach((tri) => tri.forEach((v) => at.push(v.x, v.y, v.z)));
    const color = shade(colors[Math.floor(b * colors.length)], 0.85 + 0.3 * c);
    for (let k = 0; k < 6; k += 1) paint.push(color);
  });
  solid(kit, at, paintInTurn(paint));
}
const sprinkled = (many, low, high, seed = 1) => Array.from({ length: many }, (_, i) => [((i * 0.7548777 + seed * 0.31) % 1) * 360 - 180, mix(low, high, (i * 0.5698403 + seed * 0.37) % 1)]);
const WEEDS = ['#6f7f3a', '#8a8f4a', '#59692f', '#a39a5c', '#7d6b3f', '#4c5a2b'];
// 호피 무늬
const leopardOn = (kit, cut, many, low, high, seed, skip = 0) => sprinkled(many, low, high, seed).forEach(([deg, y], i) => {
  if (Math.abs(deg) < skip) return;
  const size = 0.72 + 0.6 * dice(seed + i * 2.3);
  blotOn(kit, cut, '#3b2417', deg, y, 7.5 * size, 0.0165 * size, { lift: 0.003, seed: i + seed });
  blotOn(kit, cut, '#a8692f', deg + 0.6, y - 0.001, 4 * size, 0.0085 * size, { lift: 0.0045, seed: i * 2 + seed });
});
// 털 깃: 바탕을 두르고 짧은 털을 촘촘히 심는다. open 앞이 트인 각도
const FUR = ['#f0d6a4', '#e6bd7c', '#d9a862', '#f7e6c4'];
const furRollOn = (kit, cut, [low, high], open, seed, many = 520) => {
  cut.shell(kit, FUR[1], open ? { from: open, to: 360 - open, rows: 5, cols: 40, thick: 0.02 } : { rows: 4, cols: 18, thick: 0.01 });
  strandsOn(kit, cut, sprinkled(many, low, high, seed).filter(([deg]) => Math.abs(deg) > open), { long: 0.034, wide: 0.0095, out: 0.021, colors: FUR, seed });
};
const furEdgeOn = (kit, cut, low, high, seed) => [-1, 1].forEach((side) => {
  cut.panel(kit, FUR[1], side > 0 ? [[high, 15, 27], [low, 15, 27]] : [[high, -27, -15], [low, -27, -15]], { lift: 0.012, thick: 0.02, per: 5, cols: 3 });
  const spots = sprinkled(Math.round((high - low) * 560), low + 0.01, high, seed + side).map(([deg, y]) => [side * (14 + ((deg + 180) / 360) * 14), y]);
  strandsOn(kit, { at: (deg, y, lift = 0) => cut.at(deg, y, lift + 0.01) }, spots, { long: 0.034, wide: 0.0095, out: 0.019, colors: FUR, seed: seed + side * 2 });
});
const ribOn = (kit, color, stripe, y, r, high, lines = [0.35, 0.65]) => {
  const cut = cutOf([[y, r - 0.002], [y + high, r + 0.002]]);
  cut.shell(kit, color, { rows: 2 });
  lines.forEach((t) => cut.strip(kit, stripe, [[-180, y + high * t], [180, y + high * t]], high * 0.17, { lift: 0.002, thick: 0.004, per: 30 }));
};

// 풀숲 위장복의 두건(guise.js의 MORE_HATS)
function weedHood(kit, hat) {
  const cut = cutOf([[0.655, 0.158], [0.7, 0.178], [0.76, 0.188], [0.83, 0.192], [0.9, 0.18], [0.96, 0.142], [1.0, 0.085], [1.018, 0.02]]);
  cut.shell(kit, hat, { from: 52, to: 308, rows: 14, cols: 26 }); // 옆과 뒤는 어깨까지
  cut.shell(kit, hat, { foot: 0.9, rows: 6, cols: 28 });
  strandsOn(kit, cut, sprinkled(560, 0.69, 1.012, 4).filter(([deg, y]) => Math.abs(deg) > 50 || y > 0.915), { long: 0.09, wide: 0.014, out: 0.034, colors: WEEDS, seed: 15 });
}

/* ---------- 옷 ---------- */

// 옷 한 벌. colors: [윗옷, 아래옷, 띠]의 본래 색, shoe: 신의 색, mall: 백화점에서만 파는 옷이면 그 값, hat·hatColor: 같이 생기는 모자(MORE_HATS), bare: 맨팔이 다 보이는지, apart: 팔을 바깥으로 옮기는 정도
// 조각을 만드는 것은 저마다 (kit, 모습, 왼쪽 -1·오른쪽 1): top 몸통, sleeve 소매, leg 다리(바지든 치마 밑이든), skirt 치마, tail 바지에도 내려오는 옷자락, foot 신. 모습은 figureOf가 준 값(coat, skirt, trim, shoe, skin, skirted)이다.
const CLOTHES = {
  hoodie: { name: '오버핏 후드티', colors: ['#c9c4ba', '#4f6f96', '#f7f3ea'], shoe: '#f3efe4',
    top(kit, { coat, skirt, trim }) {
      hipsOn(kit, skirt, 0.02);
      const cut = cutOf([[-0.026, 0.176], [-0.012, 0.187], [0.03, 0.19], [0.12, 0.178], [0.2, 0.16], [0.26, 0.14], [0.3, 0.112]], { folds: creases(0.0045, [-0.02, 0.17], 2) });
      cut.shell(kit, coat, { rows: 18, cols: 36 });
      cutOf([[-0.05, 0.172], [-0.02, 0.177]]).shell(kit, shade(coat, 0.93), { rows: 2 });
      cut.panel(kit, shade(coat, 0.89), [[0.092, -24, 24], [0.045, -38, 38], [-0.006, -38, 38]], { lift: 0.007, cols: 8 });
      // 뒤로 젖힌 모자
      rollOn(kit, (x, y, z) => shade(coat, 0.9 + 0.5 * (y - 0.27)), (deg) => { const b = backness(deg); return [0.112 + 0.026 * b, 0.292 - 0.012 * b, 0.018 + 0.034 * b, 0.024 + 0.03 * b]; }, { cols: 32 });
      rollOn(kit, shade(coat, 0.7), (deg) => { const b = backness(deg); return [0.104 + 0.018 * b, 0.306 + 0.004 * b, 0.01 + 0.02 * b, 0.012 + 0.012 * b]; }, { cols: 32 });
      [-1, 1].forEach((side) => { cut.strip(kit, trim, [[side * 13, 0.272], [side * 15, 0.22], [side * 13, 0.165]], 0.0085, { lift: 0.012, thick: 0.009 }); cut.dot(kit, trim, side * 13, 0.162, 0.0075, { lift: 0.01, high: 1 }); });
    },
    sleeve(kit, { coat }, side) { sleeveOn(kit, coat, side, 'loose', { cuff: shade(coat, 0.93) }); },
    leg(kit, f, side) { if (f.skirted) bareLeg(kit, f, { sock: f.trim }); else pantsOn(kit, f.skirt, 'wide', { side, seam: shade(f.skirt, 0.86) }); },
    skirt(kit, { skirt }) { skirtCut([[0.0, 0.16], [-0.05, 0.176], [-0.17, 0.198]], { pleats: 0 }).shell(kit, skirt, { cols: 32 }).panel(kit, shade(skirt, 0.86), [[-0.02, -1.5, 1.5], [-0.168, -1.5, 1.5]], { lift: 0.003, thick: 0.005, cols: 1 }); },
    foot(kit, { shoe }) { shoeOn(kit, 'sneaker', shoe, '#fbf8f0', { lace: '#fbf8f0' }); },
  },
  school: { name: '교복', colors: ['#2c3a5a', '#7d8290', '#b33a45'], shoe: '#3a2a24',
    top(kit, { coat, skirt, trim }) {
      hipsOn(kit, skirt, 0.03);
      const shirt = teeOn(kit, '#fbf8f0');
      tieOnBody(kit, shirt, trim, { low: 0.09 });
      shirtCollarOn(kit, shirt, '#fffdf6', { wide: 30, low: 0.25 });
      const cut = cutOf([[-0.04, 0.19], [0.03, 0.176], [0.12, 0.161], [0.2, 0.148], [0.26, 0.135], [0.3, 0.114]]);
      cut.shell(kit, coat, { from: 5, to: 355, cols: 36 });
      cut.panel(kit, coat, [[0.105, -7, 5], [0.03, -7, 5], [-0.038, -4, 1]], { lift: 0.003, thick: 0.01, cols: 3 });
      lapelsOn(kit, cut, shade(coat, 1.16), { low: 0.095, wide: 15, neck: 32 });
      [0.07, 0.015].forEach((y) => cut.dot(kit, '#e3bd62', -1, y, 0.0105, { lift: 0.008 }));
      [-1, 1].forEach((side) => cut.panel(kit, shade(coat, 0.8), side > 0 ? [[0.03, 28, 52], [0.016, 28, 52]] : [[0.03, -52, -28], [0.016, -52, -28]], { lift: 0.005, thick: 0.007 }));
      // 가슴의 학교 표시
      cut.panel(kit, '#e3bd62', [[0.186, 31, 45], [0.162, 31, 45], [0.146, 37, 39]], { lift: 0.006 });
      cut.panel(kit, trim, [[0.181, 33.5, 42.5], [0.164, 33.5, 42.5], [0.153, 37, 39]], { lift: 0.008 });
    },
    sleeve(kit, { coat }, side) { sleeveOn(kit, coat, side, 'fit', { under: '#fbf8f0', folds: 0.0012 }); },
    leg(kit, { skirt, skin, skirted }, side) { if (skirted) bareLeg(kit, { skin, skirt }, { sock: '#fbf8f0', high: -0.2 }); else pantsOn(kit, skirt, 'straight', { side, folds: 0.0012 }); },
    skirt(kit, { skirt, trim }) {
      const plaid = (deg, y) => { const u = (((deg + 360) / 360) * 20) % 1; return shade(skirt, (u > 0.72 ? 0.7 : 1) * (Math.abs(((y + 0.2) % 0.05) - 0.02) < 0.008 ? 0.78 : 1)); };
      const cut = skirtCut([[0.0, 0.166], [-0.05, 0.186], [-0.17, 0.232]], { pleats: 20, deep: 0.014 });
      cut.shell(kit, plaid, { cols: 120, rows: 12, lining: 0.02 });
      cut.strip(kit, trim, partsOf(1).map((t) => [mix(-179.5, 180, t), -0.148]), 0.006, { lift: 0.002, thick: 0.004, per: 120 });
    },
    foot(kit, { shoe }) { shoeOn(kit, 'loafer', shoe, '#2a201c', { band: shade(shoe, 1.3) }); },
  },
  varsity: { name: '과잠', colors: ['#27406b', '#3a3d46', '#f1e8d2'], shoe: '#f3efe4',
    top(kit, { coat, skirt, trim }) {
      hipsOn(kit, skirt, 0.03);
      teeOn(kit, '#fbf8f0');
      const cut = cutOf([[-0.01, 0.182], [0.02, 0.19], [0.1, 0.18], [0.2, 0.158], [0.26, 0.14], [0.3, 0.114]], { folds: creases(0.003, [0, 0.16], 4) });
      cut.shell(kit, coat, { from: 9, to: 351, cols: 40, rows: 18 });
      ribOn(kit, coat, trim, -0.045, 0.176, 0.04);
      rollOn(kit, coat, () => [0.112, 0.302, 0.01, 0.018], { from: 16, to: 344 });
      rollOn(kit, trim, () => [0.114, 0.304, 0.0095, 0.0035], { from: 16, to: 344 });
      cut.strip(kit, shade(coat, 0.8), [[-10, 0.285], [-10, 0]], 0.016, { lift: 0.004, per: 12 });
      [0.25, 0.19, 0.13, 0.07, 0.015].forEach((y) => cut.dot(kit, trim, -10, y, 0.0085, { lift: 0.006 }));
      // 가슴의 글자
      [[[26, 0.213], [26, 0.145]], [[26, 0.21], [44, 0.21]], [[26, 0.179], [40, 0.179]], [[26, 0.148], [44, 0.148]]].forEach((path) => cut.strip(kit, trim, path, 0.0135, { lift: 0.008, thick: 0.009 }));
      [-1, 1].forEach((side) => cut.strip(kit, trim, [[side * 34, 0.082], [side * 48, 0.03]], 0.011, { lift: 0.004 }));
    },
    sleeve(kit, { coat, trim }, side) {
      sleeveOn(kit, trim, side, 'loose', { cuff: coat });
      cutOf([[-0.204, 0.043], [-0.213, 0.043]], { x: side * 0.01 }).shell(kit, trim, { rows: 1, cols: 14 });
    },
    leg(kit, { skirt, skin, skirted }, side) { if (skirted) bareLeg(kit, { skin, skirt }, { sock: '#fbf8f0', high: -0.21 }); else pantsOn(kit, skirt, 'jogger', { side, cuff: shade(skirt, 0.9) }); },
    skirt(kit, { skirt }) { skirtCut([[0.0, 0.166], [-0.05, 0.186], [-0.165, 0.228]], { pleats: 22, deep: 0.013 }).shell(kit, skirt, { cols: 110, rows: 8, lining: 0.02 }); },
    foot(kit, { shoe }) { shoeOn(kit, 'sneaker', shoe, '#fbf8f0', { lace: '#c9c4ba' }); },
  },
  knit: { name: '니트 조끼', colors: ['#7f9c86', '#d8c7a6', '#f4eee0'], shoe: '#4a342a',
    top(kit, { coat, skirt, trim }) {
      hipsOn(kit, skirt, 0.03);
      const shirt = teeOn(kit, '#fbf8f0');
      shirtCollarOn(kit, shirt, '#fffdf6', { wide: 36, low: 0.24 });
      [0.27, 0.235].forEach((y) => shirt.dot(kit, '#d8d2c4', 0, y, 0.006, { lift: 0.003 }));
      const cut = cutOf([[-0.03, 0.178], [0.0, 0.184], [0.1, 0.17], [0.2, 0.15], [0.262, 0.135], [0.29, 0.122]], { folds: creases(0.0025, [-0.02, 0.15], 3) });
      // 앞은 V자로 파였다.
      cut.shell(kit, coat, { from: 34, to: 326, cols: 34, rows: 16 });
      [-1, 1].forEach((side) => {
        const row = (y, a, b) => (side > 0 ? [y, a, b] : [y, -b, -a]);
        cut.panel(kit, coat, [row(0.29, 30, 36), row(0.17, 0, 36), row(-0.03, 0, 36)], { lift: 0, thick: 0.007, per: 6, cols: 6 });
        cut.strip(kit, trim, [[side * 31, 0.288], [side * 1, 0.17]], 0.012, { lift: 0.004, per: 6 });
      });
      // 아가일 무늬
      [-54, -18, 18, 54].forEach((deg, i) => {
        cut.panel(kit, i % 2 ? trim : shade(coat, 0.72), [[0.15, deg - 0.5, deg + 0.5], [0.095, deg - 17, deg + 17], [0.04, deg - 0.5, deg + 0.5]], { lift: 0.002, thick: 0.003 });
        [-1, 1].forEach((way) => cut.strip(kit, i % 2 ? shade(coat, 0.6) : trim, [[deg - way * 17, 0.15], [deg + way * 17, 0.04]], 0.003, { lift: 0.0035, thick: 0.003 }));
      });
      ribOn(kit, shade(coat, 0.9), trim, -0.045, 0.176, 0.03, [0.5]);
    },
    sleeve(kit, f, side) { sleeveOn(kit, '#fbf8f0', side, 'loose', { cuff: '#f1ece0' }); },
    leg(kit, { skirt, skin, skirted }, side) { if (skirted) bareLeg(kit, { skin, skirt }, { sock: '#fbf8f0', high: -0.19 }); else pantsOn(kit, skirt, 'wide', { side }); },
    skirt(kit, { skirt, coat }) {
      skirtCut([[0.0, 0.166], [-0.05, 0.186], [-0.175, 0.236]], { pleats: 18, deep: 0.015 }).shell(kit, (deg, y) => { const u = (((deg + 360) / 360) * 18) % 1; return shade(Math.abs(((y + 0.2) % 0.055) - 0.03) < 0.007 ? coat : skirt, u > 0.72 ? 0.74 : 1); }, { cols: 108, rows: 14, lining: 0.02 });
    },
    foot(kit, { shoe }) { shoeOn(kit, 'loafer', shoe, '#2a201c', { band: shade(shoe, 1.35) }); },
  },
  longpad: { name: '롱패딩', colors: ['#26282e', '#5b6270', '#f3efe4'], shoe: '#e8e4da', apart: 0.018, // 품이 커서 팔을 그만큼 바깥에 단다
    // 0.104마다 한 칸. 칸은 판판하고 박은 줄만 얕게 팬다(볼록하면 근육처럼 보인다). 소매의 줄도 몸통의 줄과 높이를 맞춘다.
    quilt: (y) => Math.min(Math.abs(Math.sin(((y + 0.222) / 0.104) * Math.PI)) * 1.9, 1) ** 0.6,
    puff: (deep) => (deg, y) => { const q = CLOTHES.longpad.quilt(y); return deep * q + 0.002 * Math.sin(degOf(deg) * 15 + Math.floor((y + 0.222) / 0.104) * 2.1) * Math.max(1 - q, 0.12); },
    tint: (coat) => (deg, y) => shade(coat, 0.62 + 0.5 * CLOTHES.longpad.quilt(y)),
    top(kit, { coat, skirt, trim }) {
      hipsOn(kit, skirt, 0);
      const { puff, tint } = CLOTHES.longpad;
      const cut = cutOf([[-0.05, 0.196], [0.03, 0.19], [0.12, 0.18], [0.2, 0.164], [0.255, 0.144], [0.285, 0.124], [0.3, 0.11]], { folds: puff(0.009) });
      cut.shell(kit, tint(coat), { rows: 48, cols: 40, lining: 0 });
      // 턱까지 올린 깃과 뒤로 젖힌 큰 모자
      rollOn(kit, shade(coat, 1.12), () => [0.114, 0.312, 0.014, 0.03], { cols: 28 });
      rollOn(kit, shade(coat, 1.05), (deg) => { const b = backness(deg) ** 1.3; return [0.126 + 0.03 * b, 0.288 - 0.004 * b, 0.006 + 0.044 * b, 0.006 + 0.046 * b]; }, { from: 42, to: 318, cols: 30 });
      rollOn(kit, shade(coat, 0.6), (deg) => { const b = backness(deg) ** 1.3; return [0.12 + 0.024 * b, 0.302 + 0.018 * b, 0.004 + 0.026 * b, 0.004 + 0.02 * b]; }, { from: 100, to: 260, cols: 20 });
      cut.strip(kit, shade(coat, 0.8), [[0, 0.3], [0, -0.05]], 0.026, { lift: 0.004, thick: 0.01, per: 24 });
      cut.strip(kit, '#c9ced6', [[0, 0.3], [0, -0.05]], 0.0055, { lift: 0.007, thick: 0.006, per: 24 });
      kit.box(0.0055, 0.05, 0.006, 0, 0.286, 0.126, '#c9ced6');
      cut.panel(kit, trim, [[0.162, 30, 46], [0.146, 30, 46]], { lift: 0.004 });
    },
    sleeve(kit, { coat }, side) {
      const { puff, tint } = CLOTHES.longpad;
      const down = 0.27; // 팔의 관절이 몸통에서 그만큼 위에 있다
      cutOf([[0.034, 0.004], [0.028, 0.026], [0.008, 0.044], [-0.06, 0.05], [-0.15, 0.052], [-0.205, 0.05], [-0.226, 0.043]], { x: side * 0.01, folds: (deg, y) => puff(0.005)(deg, y + down) * Math.min(Math.max((0.03 - y) / 0.05, 0), 1) })
        .shell(kit, (deg, y) => tint(coat)(deg, y + down), { rows: 34, cols: 16, lining: 0 });
      cutOf([[-0.218, 0.041], [-0.242, 0.039]], { x: side * 0.01 }).shell(kit, shade(coat, 0.7), { rows: 2, cols: 14 });
    },
    leg(kit, { skirt, skin, skirted }, side) { if (skirted) bareLeg(kit, { skin, skirt }); else pantsOn(kit, skirt, 'jogger', { side, cuff: shade(skirt, 0.9) }); },
    tail(kit, { coat }) {
      const { puff, tint } = CLOTHES.longpad;
      const cut = cutOf([[0.0, 0.193], [-0.08, 0.2], [-0.17, 0.207], [-0.222, 0.208]], { folds: puff(0.009) });
      cut.shell(kit, tint(coat), { rows: 34, cols: 40, lining: 0.02 });
      cut.strip(kit, shade(coat, 0.8), [[0, 0], [0, -0.218]], 0.026, { lift: 0.004, thick: 0.01, per: 20 });
      cut.strip(kit, '#c9ced6', [[0, 0], [0, -0.206]], 0.0055, { lift: 0.007, thick: 0.006, per: 20 });
      // 옆구리의 비스듬한 주머니
      [-1, 1].forEach((side) => cut.strip(kit, '#0f1013', [[side * 34, 0.0], [side * 44, -0.074]], 0.009, { lift: 0.003, thick: 0.006, per: 8 }));
    },
    foot(kit, { shoe }) { shoeOn(kit, 'sneaker', shoe, '#fbf8f0', { lace: '#c9c4ba' }); },
  },
  coat: { name: '롱코트', colors: ['#b98d5a', '#4a4540', '#a8323e'], shoe: '#3a2a24',
    top(kit, { coat, skirt, trim }) {
      hipsOn(kit, skirt, 0.03);
      const knit = cutOf(TEE, { folds: (deg) => 0.0016 * Math.sin(degOf(deg) * 30) });
      knit.shell(kit, '#efe6d4', { cols: 90, rows: 6 });
      const cut = cutOf([[-0.05, 0.19], [0.05, 0.179], [0.14, 0.168], [0.22, 0.151], [0.27, 0.136], [0.3, 0.116]]);
      cut.shell(kit, coat, { from: 11, to: 349, cols: 36 });
      lapelsOn(kit, cut, shade(coat, 1.1), { low: 0.04, wide: 20, shut: 12, neck: 36, notch: 0.215 });
      [-1, 1].forEach((side) => cut.panel(kit, shade(coat, 0.88), side > 0 ? [[-0.002, 32, 60], [-0.024, 32, 60]] : [[-0.002, -60, -32], [-0.024, -60, -32]], { lift: 0.006 }));
      // 목에 두 번 두르고 한쪽이 앞으로 내려오는 목도리
      const ribs = (x, y, z) => shade(trim, 0.9 + 0.12 * (Math.floor(((Math.atan2(x, z) * 180) / Math.PI + 360) / 7.5) % 2));
      rollOn(kit, ribs, (deg) => [0.124, 0.288 + 0.008 * Math.sin(degOf(deg)), 0.03, 0.021], { cols: 48 });
      rollOn(kit, ribs, (deg) => [0.112, 0.318 - 0.008 * Math.sin(degOf(deg)), 0.026, 0.019], { cols: 48 });
      const tail = cutOf([[0.02, 0.196], [0.14, 0.176], [0.22, 0.164], [0.28, 0.15]]);
      tail.panel(kit, trim, [[0.282, 8, 28], [0.15, 9, 29], [0.055, 8, 27]], { lift: 0.012, thick: 0.014 });
      [0.112, 0.094, 0.076].forEach((y) => tail.panel(kit, '#f0dcc0', [[y, 8.6, 28.2], [y - 0.008, 8.5, 28]], { lift: 0.0135, thick: 0.004, per: 1 }));
      for (let i = 0; i < 7; i += 1) tail.strip(kit, i % 2 ? trim : '#f0dcc0', [[9.5 + i * 2.8, 0.057], [9 + i * 2.9, 0.034]], 0.0055, { lift: 0.007, thick: 0.006 });
    },
    sleeve(kit, { coat }, side) { sleeveOn(kit, coat, side, 'fit', { under: '#efe6d4', folds: 0.0014 }); },
    leg(kit, { skirt, skin, skirted }, side) { if (skirted) bareLeg(kit, { skin, skirt }, { tights: shade(skirt, 0.8) }); else pantsOn(kit, skirt, 'straight', { side }); },
    skirt(kit, { skirt }) { skirtCut([[0.0, 0.16], [-0.06, 0.166], [-0.15, 0.172]]).shell(kit, skirt, { cols: 30 }); },
    tail(kit, { coat }) { cutOf([[0.0, 0.184], [-0.08, 0.193], [-0.2, 0.212]], { folds: (deg, y) => 0.005 * Math.min(-y / 0.15, 1) * Math.sin(degOf(deg) * 7) }).shell(kit, coat, { from: 12, to: 348, cols: 60 }); },
    foot(kit, { shoe }) { shoeOn(kit, 'boot', shoe, '#241a16'); },
  },
  suit: { mall: 200, name: '정장', colors: ['#2b3650', '#2b3650', '#a8323e'], hat: '중절모', hatColor: '#2f3440', shoe: '#26211f',
    top(kit, { coat, skirt, trim }) {
      hipsOn(kit, skirt, 0.03);
      const shirt = teeOn(kit, '#fbf8f0');
      tieOnBody(kit, shirt, trim, { low: 0.075 });
      shirtCollarOn(kit, shirt, '#fffdf6', { wide: 32, low: 0.246 });
      const cut = cutOf([[-0.05, 0.192], [0.03, 0.17], [0.09, 0.16], [0.18, 0.153], [0.255, 0.139], [0.3, 0.115]]);
      cut.shell(kit, coat, { from: 4, to: 356, cols: 36 });
      cut.panel(kit, coat, [[0.088, -7, 4], [0.03, -7, 4], [-0.046, -3, -1]], { lift: 0.003, thick: 0.01, cols: 3 });
      lapelsOn(kit, cut, shade(coat, 1.2), { low: 0.078, wide: 19, neck: 33 });
      [0.056, 0.004].forEach((y) => cut.dot(kit, shade(coat, 0.55), -1.5, y, 0.0095, { lift: 0.008 }));
      cut.panel(kit, shade(coat, 0.82), [[0.178, 32, 50], [0.168, 32, 50]], { lift: 0.005, thick: 0.007 });
      cut.panel(kit, '#fbf8f0', [[0.198, 36, 40], [0.19, 34, 47], [0.176, 34, 47]], { lift: 0.004, thick: 0.006 });
      [-1, 1].forEach((side) => cut.panel(kit, shade(coat, 0.82), side > 0 ? [[0.022, 28, 54], [0.006, 28, 54]] : [[0.022, -54, -28], [0.006, -54, -28]], { lift: 0.005, thick: 0.007 }));
    },
    sleeve(kit, { coat }, side) { const cut = sleeveOn(kit, coat, side, 'fit', { under: '#fbf8f0', folds: 0.001 }); [0, 1, 2].forEach((i) => cut.dot(kit, shade(coat, 0.55), side * 130, -0.165 - i * 0.013, 0.005, { lift: 0.002 })); },
    leg(kit, { skirt, skin, skirted }, side) { if (skirted) bareLeg(kit, { skin, skirt }); else { const cut = pantsOn(kit, skirt, 'straight', { side, folds: 0.0008 }); cut.strip(kit, shade(skirt, 1.18), [[0, -0.02], [0, -0.25]], 0.005, { lift: 0.002, thick: 0.004, per: 8 }); } },
    skirt(kit, { skirt }) { skirtCut([[0.0, 0.166], [-0.06, 0.18], [-0.13, 0.178], [-0.19, 0.17]]).shell(kit, skirt, { cols: 32 }); },
    foot(kit, { shoe }) { shoeOn(kit, 'loafer', shoe, '#17120f'); },
  },
  rider: { mall: 180, name: '가죽 재킷', colors: ['#2b2b31', '#2d3038', '#c9ced6'], shoe: '#1f1f22',
    top(kit, { coat, skirt, trim }) {
      hipsOn(kit, skirt, 0.05);
      teeOn(kit, '#f3efe4');
      const belt = cutOf([[-0.02, 0.174], [0.012, 0.168]]);
      belt.shell(kit, '#3a2a20', { rows: 2 });
      belt.panel(kit, trim, [[0.012, -7, 7], [-0.02, -7, 7]], { lift: 0.007 });
      shinyOn(kit, 0.75, () => {
        const cut = cutOf([[0.012, 0.18], [0.05, 0.177], [0.12, 0.168], [0.2, 0.152], [0.26, 0.137], [0.3, 0.114]], { folds: creases(0.0025, [0.01, 0.16], 7, 6) });
        cut.shell(kit, coat, { from: 14, to: 350, cols: 40, rows: 16 });
        const lapel = shade(coat, 1.75);
        // 한쪽이 더 넓게 젖혀지는 깃
        cut.panel(kit, lapel, [[0.232, 26, 56], [0.17, 20, 46], [0.09, 13, 16]], { lift: 0.014, thick: 0.013 });
        cut.panel(kit, lapel, [[0.232, -58, -28], [0.17, -50, -22], [0.085, -20, -14]], { lift: 0.014, thick: 0.013 });
        cut.panel(kit, lapel, [[0.306, 32, 62], [0.268, 24, 56], [0.24, 26, 42]], { lift: 0.017, thick: 0.014 });
        cut.panel(kit, lapel, [[0.306, -62, -32], [0.268, -56, -24], [0.24, -42, -26]], { lift: 0.017, thick: 0.014 });
        rollOn(kit, lapel, () => [0.122, 0.298, 0.01, 0.021], { from: 48, to: 312, cols: 20, sides: 6 });
        cutOf([[0.004, 0.182], [0.034, 0.181]]).shell(kit, shade(coat, 1.2), { from: 14, to: 350, rows: 2 });
      });
      const zip = cutOf([[0.0, 0.183], [0.12, 0.17], [0.2, 0.154], [0.26, 0.139]]);
      zip.strip(kit, trim, [[14, 0.09], [14, 0.006]], 0.007, { lift: 0.004 });
      zip.strip(kit, trim, [[-10.5, 0.085], [-10.5, 0.006]], 0.007, { lift: 0.004 });
      zip.strip(kit, trim, [[36, 0.105], [52, 0.062]], 0.007, { lift: 0.005 });
      zip.strip(kit, trim, [[-36, 0.105], [-52, 0.062]], 0.007, { lift: 0.005 });
      zip.strip(kit, trim, [[-28, 0.155], [-46, 0.14]], 0.007, { lift: 0.005 });
      [[-52, 0.248], [52, 0.248], [-46, 0.216], [44, 0.216]].forEach(([deg, y]) => zip.dot(kit, trim, deg, y, 0.006, { lift: 0.019, high: 0.9 }));
      // 목걸이
      const tee = cutOf(TEE);
      tee.strip(kit, trim, [[-26, 0.29], [-14, 0.236], [0, 0.215], [14, 0.236], [26, 0.29]], 0.005, { lift: 0.007, thick: 0.006 });
      tee.dot(kit, trim, 0, 0.207, 0.011, { lift: 0.007 });
    },
    sleeve(kit, { coat, trim }, side) {
      shinyOn(kit, 0.75, () => sleeveOn(kit, coat, side, 'fit', { folds: 0.0026 }));
      cutOf([[-0.12, 0.044], [-0.2, 0.042]], { x: side * 0.01 }).strip(kit, trim, [[side * 120, -0.14], [side * 120, -0.2]], 0.006, { lift: 0.003 });
    },
    leg(kit, { skirt, skin, skirted }, side) { if (skirted) { bareLeg(kit, { skin, skirt }, { tights: shade(skirt, 0.62) }); return; } pantsOn(kit, skirt, 'slim', { side, folds: 0.0016 }); },
    skirt(kit, { coat, trim }) { shinyOn(kit, 0.75, () => skirtCut([[0.0, 0.166], [-0.05, 0.18], [-0.15, 0.196]]).shell(kit, coat, { cols: 32 }).strip(kit, trim, [[24, -0.02], [24, -0.146]], 0.007, { lift: 0.003, thick: 0.005 })); },
    foot(kit, { shoe, trim }) { shinyOn(kit, 0.6, () => shoeOn(kit, 'boot', shoe, '#17171a')); kit.box(0.1, 0.012, 0.012, 0, -0.232, 0.03, trim); },
  },
  leopard: { mall: 280, name: '호피 코트', colors: ['#d39a4e', '#26262b', '#e0b04a'], shoe: '#1f1f22',
    top(kit, { coat, skirt, trim }) {
      hipsOn(kit, skirt, 0.05);
      const knit = teeOn(kit, '#1f1f24');
      rollOn(kit, '#1f1f24', () => [0.104, 0.31, 0.012, 0.024], { sides: 7 });
      knit.strip(kit, trim, [[-30, 0.285], [-16, 0.21], [0, 0.18], [16, 0.21], [30, 0.285]], 0.009, { lift: 0.009, thick: 0.009, per: 6 });
      knit.dot(kit, trim, 0, 0.17, 0.019, { lift: 0.009 });
      const cut = cutOf([[-0.05, 0.194], [0.05, 0.188], [0.14, 0.178], [0.22, 0.16], [0.27, 0.142], [0.3, 0.118]], { folds: (deg, y) => 0.0022 * Math.sin(deg * 0.9 + y * 130) });
      cut.shell(kit, coat, { from: 17, to: 343, cols: 70, rows: 16 });
      leopardOn(kit, cut, 74, -0.03, 0.26, 4, 24);
      // 풍성한 털 깃과 앞단
      furRollOn(kit, cutOf([[0.215, 0.168], [0.25, 0.166], [0.285, 0.142], [0.306, 0.122]]), [0.222, 0.3], 24, 3);
      furEdgeOn(kit, cut, -0.045, 0.24, 5);
    },
    sleeve(kit, { coat }, side) {
      const cut = sleeveOn(kit, coat, side, 'loose', { folds: 0.0012 });
      leopardOn(kit, cut, 26, -0.16, 0.0, 9 + side);
      furRollOn(kit, cutOf([[-0.21, 0.048], [-0.196, 0.056], [-0.176, 0.054], [-0.168, 0.05]], { x: side * 0.01 }), [-0.2, -0.166], 0, 6, 90);
    },
    leg(kit, { skirt, skin, skirted }, side) { if (skirted) bareLeg(kit, { skin, skirt }, { tights: shade(skirt, 0.9) }); else shinyOn(kit, 0.5, () => pantsOn(kit, skirt, 'slim', { side })); },
    skirt(kit, { skirt }) { shinyOn(kit, 0.5, () => skirtCut([[0.0, 0.16], [-0.06, 0.168], [-0.14, 0.172]]).shell(kit, skirt, { cols: 30 })); },
    tail(kit, { coat }) {
      const cut = cutOf([[0.0, 0.189], [-0.08, 0.2], [-0.17, 0.216]], { folds: (deg, y) => 0.0022 * Math.sin(deg * 0.9 + y * 130) });
      cut.shell(kit, coat, { from: 17, to: 343, cols: 70 });
      leopardOn(kit, cut, 44, -0.15, -0.02, 12, 24);
      furEdgeOn(kit, cut, -0.165, 0.0, 8);
    },
    foot(kit, { shoe }) { shinyOn(kit, 0.6, () => shoeOn(kit, 'boot', shoe, '#17171a')); },
  },
  gown: { mall: 300, name: '드레스', colors: ['#8fa9dc', '#a9bfe8', '#f3f6ff'], shoe: '#dfe6f7', bare: true,
    top(kit, { coat, skirt, trim, skirted }) {
      hipsOn(kit, skirted ? coat : skirt, 0.03);
      const cut = cutOf([[-0.03, 0.166], [0.02, 0.157], [0.08, 0.152], [0.16, 0.146], [0.23, 0.132], [0.27, 0.12], [0.295, 0.104]]);
      shinyOn(kit, 0.65, () => {
        cut.shell(kit, coat, { cols: 32 });
        // 허리를 묶은 새틴 띠와 등의 큰 리본
        cutOf([[-0.02, 0.171], [0.01, 0.166], [0.028, 0.162]]).shell(kit, trim, { rows: 3 });
        bowOn(kit, cut, trim, 180, 0.004, 30, 0.03, { lift: 0.022 });
      });
      // 가슴의 레이스와 보석
      const lace = (y, wide) => cut.strip(kit, trim, partsOf(18).map((t) => [mix(-wide, wide, t), y + 0.007 * Math.abs(Math.sin(t * Math.PI * 9))]), 0.006, { lift: 0.003, thick: 0.004, per: 3 });
      lace(0.262, 92); lace(0.232, 74);
      sprinkled(60, 0.05, 0.22, 5).forEach(([deg, y], i) => cut.dot(kit, i % 3 ? '#ffffff' : trim, deg, y, 0.0045, { lift: 0.002, high: 1 }));
      rollOn(kit, trim, () => [0.104, 0.294, 0.006, 0.006], { sides: 6 });
    },
    sleeve(kit, { trim, coat }, side) { shinyOn(kit, 0.5, () => sleeveOn(kit, shade(coat, 1.08), side, 'puff', { cuff: trim, cuffLow: 0.012, folds: 0.002 })); },
    leg(kit, { skirt, skin, skirted }, side) { if (skirted) bareLeg(kit, { skin, skirt }); else shinyOn(kit, 0.65, () => pantsOn(kit, skirt, 'wide', { side })); },
    skirt(kit, { coat, skirt, trim }) {
      // 층층이 퍼지는 치마. 바닥에 끌리지 않을 만큼만 내린다.
      [[[0.0, 0.14], [-0.06, 0.172], [-0.17, 0.236], [-0.288, 0.292], coat, 11, 0.01], [[0.0, 0.156], [-0.06, 0.2], [-0.14, 0.25], [-0.21, 0.28], skirt, 10, 0.01], [[0.0, 0.171], [-0.05, 0.217], [-0.09, 0.246], [-0.128, 0.264], shade(skirt, 1.1), 9, 0.01]].forEach(([a, b, c, d, color, many, deep], i) => {
        const cut = skirtCut([a, b, c, d], { pleats: many, deep, soft: true });
        shinyOn(kit, 0.4, () => cut.shell(kit, color, { cols: 72, rows: 10, lining: i ? 0 : 0.02 }));
        cut.strip(kit, trim, [[-180, d[0] + 0.006], [180, d[0] + 0.006]], 0.008, { lift: 0.002, thick: 0.004, per: 72 });
        sprinkled(44, d[0] + 0.02, -0.03, 7 + i).forEach(([deg, y]) => cut.dot(kit, '#ffffff', deg, y, 0.0045, { lift: 0.002, high: 1 }));
      });
    },
    foot(kit, { shoe }) { shinyOn(kit, 0.6, () => shoeOn(kit, 'loafer', shoe, '#c9d3ee')); },
  },
  idol: { mall: 340, name: '아이돌 무대옷', colors: ['#dfe4f4', '#24252c', '#cfd6e2'], shoe: '#f4f4f7',
    top(kit, { coat, skirt, trim, skirted }) {
      hipsOn(kit, skirt, 0.07);
      const tee = teeOn(kit, '#1c1c22');
      rollOn(kit, '#1c1c22', () => [0.104, 0.312, 0.01, 0.022], { sides: 7 });
      starOn(kit, tee, '#ffffff', 0, 0.175, 0.034);
      chainOn(kit, tee, trim, [[-26, 0.285], [-13, 0.245], [0, 0.232], [13, 0.245], [26, 0.285]]);
      // 두 줄로 찬 허리띠
      [[0.05, 0.158, '#101014'], [0.012, 0.166, '#f4f4f7']].forEach(([y, r, color], i) => {
        const belt = cutOf([[y - 0.011, r + 0.004], [y + 0.011, r + 0.001]]);
        belt.shell(kit, color, { rows: 1 });
        shinyOn(kit, 0.8, () => belt.panel(kit, trim, [[y + 0.013, i * 16 - 7, i * 16 + 7], [y - 0.013, i * 16 - 7, i * 16 + 7]], { lift: 0.007, per: 1 }));
      });
      if (skirted) chainOn(kit, cutOf([[-0.05, 0.178], [0.05, 0.166]]), trim, [[24, 0.03], [48, -0.03], [76, 0.03]], { lift: 0.012 });
      // 배 위에서 끊기는 짧은 점퍼
      const cut = cutOf([[0.088, 0.176], [0.104, 0.193], [0.14, 0.195], [0.2, 0.178], [0.255, 0.154], [0.3, 0.12]], { folds: creases(0.004, [0.09, 0.24], 3, 6) });
      shinyOn(kit, 0.75, () => cut.shell(kit, auroraOf(coat), { from: 25, to: 335, cols: 44, rows: 14 }));
      const hem = cutOf([[0.074, 0.177], [0.1, 0.182]]);
      hem.shell(kit, '#1c1c22', { from: 24, to: 336, rows: 2, cols: 36 });
      shinyOn(kit, 0.8, () => [-1, 1].forEach((side) => cut.strip(kit, trim, [[side * 25.5, 0.292], [side * 25.5, 0.09]], 0.01, { lift: 0.004, per: 10 })));
      // 세운 깃
      shinyOn(kit, 0.75, () => rollOn(kit, auroraOf(shade(coat, 0.96)), (deg) => [0.126 + 0.008 * backness(deg), 0.302, 0.013, 0.028], { from: 33, to: 327, cols: 26, sides: 8 }));
      // 한쪽 가슴에만 두른 끈
      [[0.215, 0.205], [0.165, 0.15]].forEach(([a, b]) => { cut.strip(kit, '#1c1c22', [[-28, a], [-78, b]], 0.015, { lift: 0.006, per: 6 }); shinyOn(kit, 0.8, () => cut.dot(kit, trim, -36, a - 0.002, 0.011, { lift: 0.009 })); });
      cut.panel(kit, '#1c1c22', [[0.21, 36, 58], [0.196, 36, 58]], { lift: 0.006 });
      starOn(kit, cut, '#1c1c22', 48, 0.16, 0.017, 0.004);
    },
    sleeve(kit, { coat, trim }, side) {
      const cut = cutOf(SLEEVES.loose.map(([y, r]) => [y, r + (y < 0 && y > -0.17 ? 0.005 : 0)]), { x: side * 0.01, folds: (deg, y) => 0.0034 * Math.sin(y * 80 + Math.sin(degOf(deg)) * 1.8) * Math.min(Math.max(-y / 0.06, 0), 1) });
      shinyOn(kit, 0.75, () => cut.shell(kit, auroraOf(coat), { rows: 18, cols: 18 }));
      [-7, 7].forEach((off) => cut.strip(kit, '#1c1c22', [[side * 90 + off * 1.6, 0.0], [side * 90 + off * 1.6, -0.17]], 0.009, { lift: 0.003, thick: 0.005, per: 12 }));
      cutOf([[-0.182, 0.047], [-0.196, 0.047], [-0.21, 0.042]], { x: side * 0.01 }).shell(kit, '#1c1c22', { rows: 3, cols: 14 });
      // 한 손에만 낀 장갑
      if (side > 0) cutOf([[-0.21, 0.038], [-0.24, 0.041], [-0.268, 0.041]], { x: side * 0.01 }).shell(kit, '#1c1c22', { rows: 3, cols: 14 });
      else shinyOn(kit, 0.8, () => rollRing(kit, trim, side * 0.01, -0.222, 0.036));
    },
    leg(kit, { skirt, skin, trim, skirted }, side) {
      if (skirted) {
        bareLeg(kit, { skin, skirt });
        // 발목에 흘러내린 레그워머
        const warmer = cutOf([[-0.135, 0.051], [-0.15, 0.058], [-0.2, 0.062], [-0.245, 0.071], [-0.272, 0.069]], { folds: (deg, y) => 0.0042 * Math.sin(y * 210 + Math.sin(degOf(deg) + side) * 1.2) * Math.min((-y - 0.13) / 0.05, 1) });
        warmer.shell(kit, (deg, y) => shade('#f4f4f7', 0.95 + 0.05 * Math.sin(y * 210)), { rows: 26, cols: 22 });
        return;
      }
      const cut = pantsOn(kit, skirt, 'wide', { side, folds: 0.0036 });
      // 옆주머니와 늘어진 끈, 사슬
      cut.panel(kit, shade(skirt, 1.35), side > 0 ? [[-0.09, 58, 122], [-0.165, 58, 122]] : [[-0.09, -122, -58], [-0.165, -122, -58]], { lift: 0.01, thick: 0.013, cols: 6 });
      cut.panel(kit, shade(skirt, 1.7), side > 0 ? [[-0.084, 56, 124], [-0.106, 56, 124]] : [[-0.084, -124, -56], [-0.106, -124, -56]], { lift: 0.014, thick: 0.009, cols: 6 });
      cut.strip(kit, '#f4f4f7', [[side * 40, -0.03], [side * 40, -0.262]], 0.006, { lift: 0.003, thick: 0.005, per: 14 });
      if (side > 0) shinyOn(kit, 0.8, () => { chainOn(kit, cut, trim, [[-10, -0.015], [30, -0.085], [78, -0.03]], { lift: 0.012 }); chainOn(kit, cut, trim, [[-10, -0.015], [34, -0.12], [82, -0.03]], { lift: 0.014 }); });
      else [-0.07, -0.19].forEach((y) => { cut.strip(kit, '#101014', [[-170, y], [170, y]], 0.015, { lift: 0.005, per: 26 }); shinyOn(kit, 0.8, () => cut.panel(kit, trim, [[y + 0.012, -30, -8], [y - 0.012, -30, -8]], { lift: 0.009, per: 1 })); });
    },
    skirt(kit, { skirt, coat }) {
      const cut = skirtCut([[0.0, 0.168], [-0.05, 0.192], [-0.155, 0.238]], { pleats: 16, deep: 0.016 });
      cut.shell(kit, (deg, y) => { const u = (((deg + 360) / 360) * 16) % 1; return shade(skirt, u > 0.72 ? 0.7 : 1.12); }, { cols: 112, rows: 10, lining: 0.02 });
      shinyOn(kit, 0.75, () => cut.strip(kit, auroraOf(coat), [[-180, -0.138], [180, -0.138]], 0.013, { lift: 0.002, thick: 0.004, per: 112 }));
    },
    foot(kit, { shoe, skirt }) { shoeOn(kit, 'chunky', shoe, '#ffffff', { lace: skirt }); },
  },
  tweed: { mall: 340, name: '아이돌 트위드', colors: ['#2a2a33', '#24242c', '#dfe4ec'], shoe: '#1c1c20',
    top(kit, { coat, skirt, trim, skirted }) {
      hipsOn(kit, skirt, 0.07);
      const shirt = teeOn(kit, '#fbfaf6');
      // 가슴의 주름 장식과 목의 리본
      [-1, 1].forEach((side) => { for (let i = 0; i < 5; i += 1) shirt.panel(kit, shade('#fbfaf6', 0.94 + 0.03 * (i % 2)), side > 0 ? [[0.262 - i * 0.032, 1, 13], [0.236 - i * 0.032, 1, 10 + 3 * (i % 2)]] : [[0.262 - i * 0.032, -13, -1], [0.236 - i * 0.032, -10 - 3 * (i % 2), -1]], { lift: 0.01, thick: 0.009, per: 1, cols: 3 }); });
      rollOn(kit, '#fbfaf6', () => [0.1, 0.306, 0.009, 0.018], { sides: 7 });
      shinyOn(kit, 0.6, () => {
        bowOn(kit, shirt, '#17171c', 0, 0.278, 26, 0.021, { lift: 0.022 });
        [-1, 1].forEach((side) => shirt.panel(kit, '#17171c', side > 0 ? [[0.272, 0.5, 5], [0.17, 5, 13]] : [[0.272, -5, -0.5], [0.15, -13, -5]], { lift: 0.018, thick: 0.007, cols: 2, per: 5 }));
      });
      // 은빛 사슬 허리띠
      const waist = cutOf(skirted ? [[-0.05, 0.198], [0.0, 0.172], [0.05, 0.16]] : [[-0.03, 0.17], [0.0, 0.167], [0.05, 0.16]]);
      shinyOn(kit, 0.8, () => {
        chainOn(kit, waist, trim, [[-180, 0.042], [0, 0.034], [180, 0.042]], { lift: 0.004, many: 96 });
        chainOn(kit, waist, trim, [[-4, 0.034], [-26, -0.012], [-52, 0.036]], { lift: 0.005 });
        starOn(kit, waist, trim, -2, 0.026, 0.024, 0.01);
      });
      const cut = cutOf([[0.068, 0.184], [0.12, 0.181], [0.18, 0.17], [0.245, 0.15], [0.3, 0.116]]);
      cut.shell(kit, tweedOf(coat), { from: 15, to: 345, cols: 105, rows: 34 });
      // 앞단과 밑단, 주머니를 두르는 밝은 테
      const edge = (path, per = 12) => { cut.strip(kit, trim, path, 0.0125, { lift: 0.006, per }); };
      [-1, 1].forEach((side) => {
        edge([[side * 16, 0.296], [side * 16, 0.07]]);
        [0.175, 0.105].forEach((y) => { cut.panel(kit, tweedOf(shade(coat, 1.2)), side > 0 ? [[y, 32, 62], [y - 0.036, 32, 62]] : [[y, -62, -32], [y - 0.036, -62, -32]], { lift: 0.006, cols: 9, per: 4 }); edge([[side * 32, y], [side * 62, y]], 8); shinyOn(kit, 0.8, () => cut.dot(kit, trim, side * 47, y - 0.012, 0.0085, { lift: 0.009 })); });
        shinyOn(kit, 0.8, () => [0.235, 0.18, 0.125, 0.082].forEach((y) => cut.dot(kit, '#ffffff', side * 21.5, y, 0.0085, { lift: 0.007, high: 1 })));
      });
      edge([[16, 0.075], [180, 0.075], [344, 0.075]], 40);
      rollOn(kit, trim, () => [0.122, 0.3, 0.009, 0.009], { from: 18, to: 342, sides: 6 });
      // 가슴에 단 장식
      shinyOn(kit, 0.8, () => { starOn(kit, cut, '#ffffff', 42, 0.222, 0.024, 0.008); chainOn(kit, cut, trim, [[42, 0.212], [52, 0.186], [62, 0.212]], { lift: 0.008, many: 9 }); });
    },
    sleeve(kit, { coat, trim }, side) {
      const cut = cutOf([[0.034, 0.004], [0.028, 0.03], [0.008, 0.05], [-0.05, 0.05], [-0.13, 0.046], [-0.196, 0.048]], { x: side * 0.01 });
      cut.shell(kit, tweedOf(coat), { rows: 30, cols: 32 });
      [-0.19, -0.155].forEach((y) => cut.strip(kit, trim, [[-180, y], [180, y]], 0.01, { lift: 0.004, per: 20 }));
      cutOf([[-0.19, 0.04], [-0.202, 0.046], [-0.216, 0.05]], { x: side * 0.01, folds: (deg) => 0.004 * Math.sin(degOf(deg) * 8) }).shell(kit, '#fbfaf6', { rows: 3, cols: 48, thick: 0.004 });
    },
    leg(kit, { skirt, skin, trim, skirted }, side) {
      if (skirted) { bareLeg(kit, { skin, skirt }, { sock: '#fbfaf6', high: -0.15 }); return; }
      const cut = pantsOn(kit, skirt, 'wide', { side, folds: 0.0016 });
      cut.strip(kit, shade(skirt, 1.5), [[0, -0.02], [0, -0.265]], 0.005, { lift: 0.002, thick: 0.004, per: 8 });
      shinyOn(kit, 0.6, () => cut.strip(kit, trim, [[side * 90, 0], [side * 90, -0.268]], 0.014, { lift: 0.003, thick: 0.004, per: 10 }));
    },
    skirt(kit, { skirt, coat, trim }) {
      const under = skirtCut([[0.0, 0.15], [-0.06, 0.182], [-0.14, 0.213], [-0.168, 0.236]], { pleats: 26, deep: 0.009, soft: true });
      under.shell(kit, '#fbfaf6', { cols: 110, rows: 6, lining: 0.016 });
      const cut = skirtCut([[0.0, 0.17], [-0.05, 0.198], [-0.142, 0.24]], { pleats: 14, deep: 0.013, soft: true });
      cut.shell(kit, tweedOf(coat), { cols: 126, rows: 22, lining: 0 }); // 속치마가 안을 가린다
      cut.strip(kit, trim, [[-180, -0.133], [180, -0.133]], 0.01, { lift: 0.003, thick: 0.004, per: 112 });
    },
    foot(kit, { shoe, skirted, trim }) {
      shinyOn(kit, 0.6, () => shoeOn(kit, skirted ? 'loafer' : 'boot', shoe, '#101012', { band: skirted ? trim : '' }));
    },
  },
  ghillie: { mall: 240, name: '풀숲 위장복', colors: ['#59632f', '#4e582b', '#8a8f4a'], hat: '풀 두건', hatColor: '#59632f', shoe: '#4a4028',
    top(kit, { coat }) {
      const cut = cutOf([[-0.045, 0.17], [0.05, 0.166], [0.15, 0.154], [0.24, 0.138], [0.29, 0.118]]);
      hipsOn(kit, coat, 0);
      cut.shell(kit, coat, { rows: 8 });
      strandsOn(kit, cut, sprinkled(420, 0.0, 0.3, 1), { long: 0.085, wide: 0.014, out: 0.034, colors: WEEDS, seed: 2 });
      // 목을 두른 풀: 두건과 어깨 사이를 메운다.
      const neck = cutOf([[0.27, 0.142], [0.3, 0.14], [0.33, 0.128], [0.352, 0.112]]);
      neck.shell(kit, coat, { rows: 5, thick: 0.03 });
      strandsOn(kit, neck, sprinkled(230, 0.29, 0.352, 8), { long: 0.075, wide: 0.014, out: 0.03, colors: WEEDS, seed: 21 });
      sprinkled(26, 0.04, 0.27, 6).forEach(([deg, y], i) => strandsOn(kit, cut, [[deg, y]], { long: 0.05, wide: 0.034, out: 0.05, colors: ['#5f8a3a', '#74a046', '#b98d4a'], seed: 30 + i }));
    },
    sleeve(kit, { coat }, side) { const cut = sleeveOn(kit, coat, side, 'loose'); strandsOn(kit, cut, sprinkled(130, -0.17, 0.02, side + 3), { long: 0.065, wide: 0.012, out: 0.026, colors: WEEDS, seed: 5 + side }); },
    leg(kit, { skirt }, side) { const cut = pantsOn(kit, skirt, 'straight', { side }); strandsOn(kit, cut, sprinkled(130, -0.2, 0, side + 5), { long: 0.07, wide: 0.012, out: 0.026, colors: WEEDS, seed: 9 + side }); },
    foot(kit, { shoe }) { shoeOn(kit, 'boot', shoe, '#2f2818'); },
  },
};
