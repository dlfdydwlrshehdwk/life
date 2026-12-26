// 큰 공사: 땅의 모양을 바꾸는 일곱 가지. 바다와 바다를 잇는 운하, 바다 밑을 지나는 터널, 강을 막는 댐.
// 명소(wonders.js)와 같은 길을 지난다: 정해진 터에, 여러 번에 나눠 짓고, 터의 표지판(signs.js)을 읽으면 의뢰에 나온다. 이 파일은 wonders.js보다 먼저 불러오고, 거기서 WONDERS에 합친다.
// work가 있으면 명소로 세지 않는다: 'canal' 운하(canals.js가 땅을 판다), 'sea' 해저터널(gates: 두 문의 자리, soil: 파낸 흙벽의 색. 다 지으면 canals.js가 문을 놓고 tunnels.js가 속을 보여준다), 'dam' 댐(town.js의 powerOf가 전기를 보낸다)

// 여기 숫자를 바꾸면 느낌이 달라진다.
const GRAND = {
  port: 0.25, // 운하 하나를 열 때마다 화물선이 이만큼 더 나른다. 질러가서 남는 시간이다.
  power: 300, // 댐의 전기가 닿는 거리(키)
  boost: 1.5, // 전기가 닿는 일터가 몇 배로 모으는지. 석탄을 때는 발전소와 같다.
};
const LAKE = '#3f9fbe'; // 댐에 고인 물. 이 색의 면으로는 걸어 들어가지 못한다(halls.js).
const stagesOf = (names) => names.map(([verb, go, done, gift, needs, months, takes, story]) => ({ verb, go, done, gift, needs, months, takes, seconds: 8, story }));

/* ---------- 같이 쓰는 조각 ---------- */

// 줄지어 선 텐트와 재는 도구. 첫 삽을 뜬 날의 모습
function campOf(kit, x, z, turn = 0) {
  kit.within([x, 0, z], turn, 1, () => {
    [[0, 0, 0.1], [0.95, 0.2, -0.2]].forEach(([tx, tz, a], i) => kit.within([tx, 0, tz], a, 1, () => {
      const cloth = i ? '#e9dcc0' : '#f3ead2';
      kit.triangles([-0.4, 0, 0.45, 0, 0.62, 0.45, 0, 0.62, -0.45, -0.4, 0, 0.45, 0, 0.62, -0.45, -0.4, 0, -0.45], cloth);
      kit.triangles([0.4, 0, 0.45, 0, 0.62, -0.45, 0, 0.62, 0.45, 0.4, 0, 0.45, 0.4, 0, -0.45, 0, 0.62, -0.45], toneOf(cloth, -0.05));
      kit.triangles([-0.4, 0, -0.45, 0, 0.62, -0.45, 0.4, 0, -0.45], toneOf(cloth, -0.1));
      kit.triangles([-0.4, 0, 0.45, -0.08, 0, 0.45, 0, 0.62, 0.45, 0.08, 0, 0.45, 0.4, 0, 0.45, 0, 0.62, 0.45], toneOf(cloth, -0.08));
      kit.triangles([-0.08, 0, 0.44, 0.08, 0, 0.44, 0, 0.62, 0.44], '#5d4a38');
      kit.box(0.03, 0.78, 0.03, 0, 0, 0.45, '#7f5a38');
    }));
    // 삼각대에 올린 망원경
    around(3, (a) => kit.beam([-0.75, 0.62, 0.5], [-0.75 + sin(a) * 0.2, 0, 0.5 + cos(a) * 0.2], 0.03, '#a9763f'));
    kit.box(0.09, 0.08, 0.2, -0.75, 0.62, 0.5, '#c9a24a');
  });
}
// 흙이나 돌을 쌓은 무더기
const heapOf = (kit, x, z, r, h, [a, b], seed = 1) => kit.within([x, 0, z], seed, 1, () => {
  const high = (k, i) => h * (1 - k) ** 1.15 * (0.8 + 0.4 * scatter(i * 3.1 + k * 17 + seed));
  const at = (k, i) => { const turn = ((i % 11) / 11) * PI * 2; return [sin(turn) * r * k * (0.88 + 0.24 * scatter(i % 11 + seed)), k === 1 ? -0.1 : high(k, i % 11), cos(turn) * r * k * (0.88 + 0.24 * scatter(i % 11 + seed))]; };
  for (let i = 0; i < 11; i += 1) [[0, 0.35], [0.35, 0.68], [0.68, 1]].forEach(([k, next], j) => kit.triangles([...(k ? at(k, i) : [0, h, 0]), ...at(next, i), ...at(next, i + 1), ...(k ? [...at(k, i), ...at(next, i + 1), ...at(k, i + 1)] : [])], scatter(i * 9 + j * 17 + seed) > 0.5 ? a : b));
});
// 철골로 엮은 기중기. 멀리서도 보이게 높다.
function hoistOf(kit, x, z, high, turn, paint = '#e2a63a') {
  kit.within([x, 0, z], turn, 1, () => {
    kit.box(0.7, 0.16, 0.7, 0, 0, 0, '#9a9890');
    [-1, 1].forEach((s) => [-1, 1].forEach((t) => kit.box(0.05, high, 0.05, s * 0.15, 0.1, t * 0.15, paint)));
    for (let i = 0; i < Math.round(high / 0.4); i += 1) [-1, 1].forEach((s) => {
      kit.beam([-0.15, 0.14 + i * 0.4, s * 0.15], [0.15, 0.5 + i * 0.4, s * 0.15], 0.03, paint);
      kit.beam([s * 0.15, 0.14 + i * 0.4, 0.15], [s * 0.15, 0.5 + i * 0.4, -0.15], 0.03, paint);
    });
    kit.box(0.36, 0.3, 0.34, 0, high, 0.1, '#f3ead2');
    kit.box(0.3, 0.14, 0.02, 0, high + 0.1, 0.28, '#4d6a80');
    kit.box(0.14, 0.14, high * 0.95, 0, high + 0.32, high * 0.28, paint);
    kit.beam([0, high + 0.86, 0], [0, high + 0.44, high * 0.7], 0.025, '#5a5f66');
    kit.beam([0, high + 0.86, 0], [0, high + 0.44, -high * 0.17], 0.025, '#5a5f66');
    kit.box(0.08, 0.56, 0.08, 0, high + 0.32, 0, paint);
    kit.box(0.3, 0.26, 0.24, 0, high + 0.14, -high * 0.16, '#7d8288');
    kit.beam([0, high + 0.34, high * 0.6], [0, high * 0.5, high * 0.6], 0.02, '#4a4f57');
    kit.box(0.3, 0.16, 0.3, 0, high * 0.5 - 0.16, high * 0.6, '#b5b4af');
  });
}
// 벽에 난 네모난 창 한 줄. put으로 자리를 옮겨 쓴다.
const panesOf = (kit, n, wide, y, z, [w, h], frame) => rowOf(n, -wide, wide, (x) => {
  kit.box(w + 0.05, h + 0.05, 0.03, x, y - 0.025, z, frame);
  kit.box(w, h, 0.03, x, y, z + 0.012, LAMP);
});
// 깃대와 깃발
function flagOf(kit, x, z, high, colors) {
  kit.tube(0.02, 0.03, high, x, 0, z, '#d8dadb', 6);
  kit.ball(0.04, x, high + 0.02, z, GOLD, 6);
  colors.forEach((color, i) => kit.box(0.46 / colors.length, 0.28, 0.02, x + 0.03 + (0.46 / colors.length) * (i + 0.5), high - 0.32, z, color));
}
// 송전탑
function pylonOf(kit, x, z, high, turn = 0) {
  kit.within([x, 0, z], turn, 1, () => {
    const steel = '#8f989e';
    const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    legs.forEach(([s, t], i) => {
      kit.beam([s * 0.24, -0.2, t * 0.24], [s * 0.05, high, t * 0.05], 0.04, steel);
      const [a, b] = legs[(i + 1) % 4];
      for (let k = 0; k < 4; k += 1) {
        const [low, top] = [mix(0.24, 0.05, k / 4), mix(0.24, 0.05, (k + 1) / 4)];
        kit.beam([s * low, (high * k) / 4, t * low], [a * top, (high * (k + 1)) / 4, b * top], 0.022, steel);
      }
    });
    [0.72, 0.86, 1].forEach((k, i) => {
      kit.box(1.15 - i * 0.22, 0.04, 0.05, 0, high * k - 0.04, 0, steel);
      [-1, 1].forEach((s) => kit.box(0.04, 0.12, 0.04, s * (0.55 - i * 0.11), high * k - 0.16, 0, '#d9e4e8'));
    });
  });
}
// 송전탑 사이에 늘어진 전깃줄. a와 b: 줄이 걸린 두 자리
function wireOf(kit, a, b, sag = 0.5) {
  const at = (k) => [mix(a[0], b[0], k), mix(a[1], b[1], k) - sag * 4 * k * (1 - k), mix(a[2], b[2], k)];
  for (let i = 0; i < 6; i += 1) kit.beam(at(i / 6), at((i + 1) / 6), 0.018, '#3f444b');
}
// 뿜어 나오는 물줄기. from에서 to까지 포물선으로 떨어진다.
function jetOf(kit, from, to, wide, lift = 0.3) {
  const n = 7;
  const at = (k) => [mix(from[0], to[0], k), from[1] + lift * 4 * k * (1 - k) * 0.5 + (to[1] - from[1]) * k * k, mix(from[2], to[2], k)];
  const [dx, dz] = [to[0] - from[0], to[2] - from[2]];
  const long = Math.hypot(dx, dz) || 1;
  const [sx, sz] = [-dz / long, dx / long];
  for (let i = 0; i < n; i += 1) {
    const [p, q] = [at(i / n), at((i + 1) / n)];
    const [a, b] = [wide * (0.5 + 0.5 * (i / n)), wide * (0.5 + 0.5 * ((i + 1) / n))];
    const quad = [p[0] - sx * a, p[1], p[2] - sz * a, p[0] + sx * a, p[1], p[2] + sz * a, q[0] + sx * b, q[1], q[2] + sz * b, p[0] - sx * a, p[1], p[2] - sz * a, q[0] + sx * b, q[1], q[2] + sz * b, q[0] - sx * b, q[1], q[2] - sz * b];
    const back = [];
    for (let j = 0; j < quad.length; j += 9) back.push(...quad.slice(j, j + 3), ...quad.slice(j + 6, j + 9), ...quad.slice(j + 3, j + 6));
    const color = i % 2 ? '#f4fbff' : '#dcf0f8';
    kit.triangles(quad, color);
    kit.triangles(back, color);
  }
  for (let i = 0; i < 4; i += 1) kit.ball(wide * (0.5 + 0.4 * scatter(i + from[0] * 7)), to[0] + (scatter(i * 3 + from[0]) - 0.5) * wide * 2.4, to[1] + 0.03, to[2] + (scatter(i * 5 + from[0]) - 0.5) * wide * 2, '#f7fcff', 6);
}

/* ---------- 댐의 골짜기 ---------- */

// 강이 흐르는 골짜기. r: 반지름, half(z, 쪽): 골짜기의 반너비, high: 산등성이의 높이, back: 뒤쪽이 막히는 자리, rise: 비탈의 너비, tones(x, y, z, 기울기 없는 0~1 얼룩): 색
function gorgeOf(kit, { r, half, high, back, rise = 1.2, tones }) {
  const bump = (x, z) => 0.5 + 0.5 * sin(x * 1.25 + sin(z * 0.85) * 1.7) * cos(z * 1.1 + x * 0.35);
  kit.land(r, (x, z) => {
    const d = Math.hypot(x, z) / r;
    const wall = Math.max(ease(0, rise, Math.abs(x) - half(z, x > 0 ? 1 : -1)), ease(0, rise, -z - back));
    const bank = 0.34 * (ease(0.72, 0.8, d) - ease(0.84, 0.98, d)) * (z > 0 ? 1 : 0); // 강이 땅속으로 스며드는 둑
    return Math.max(wall * high * (0.7 + 0.3 * bump(x, z)) * (1 - ease(0.7, 0.98, d)), bank) - 0.05 - 0.3 * ease(0.97, 1, d);
  }, (x, y, z) => tones(x, y, z, scatter(Math.round(x * 2.3) * 13 + Math.round(z * 2.3) * 7)));
}
// 고인 물이나 강. 가장자리는 골짜기의 비탈에 묻힌다. r: 이 밖으로는 나가지 않는다.
function poolOf(kit, r, wide, [from, to], y, color = LAKE) {
  const geometry = new THREE.PlaneGeometry(wide, to - from, 6, Math.ceil(to - from)).rotateX(-PI / 2).translate(0, 0, (from + to) / 2);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i += 1) {
    const most = sqrt(Math.max((r * 0.79) ** 2 - position.getZ(i) ** 2, 0));
    if (Math.abs(position.getX(i)) > most) position.setX(i, Math.sign(position.getX(i)) * most);
  }
  kit.add(geometry, (px, py, pz) => toneOf(color, (scatter(Math.round(px * 3) + Math.round(pz * 3) * 9) - 0.5) * 0.035), 0, y, 0);
}
// 둑. line: [[x, z, 아래쪽을 보는 방향의 x, z], …], high: 높이, thick: 꼭대기의 두께, toe와 heel: 아래로 갈수록 앞뒤로 넓어지는 만큼
function barrageOf(kit, line, { high, thick, toe, heel = 0, rows = 5, tone, curve = 1.25 }) {
  const at = (i, k, front) => {
    const [x, z, nx, nz] = line[i];
    const out = front ? thick + toe * (1 - k) ** curve : -heel * (1 - k);
    return [x + nx * out, high * k - (k ? 0 : 0.3), z + nz * out];
  };
  const quad = (a, b, c, d, color) => kit.triangles([...a, ...b, ...c, ...a, ...c, ...d], color);
  for (let i = 0; i < line.length - 1; i += 1) {
    for (let r = 0; r < rows; r += 1) {
      const [k, up] = [r / rows, (r + 1) / rows];
      quad(at(i, k, true), at(i + 1, k, true), at(i + 1, up, true), at(i, up, true), tone(i, r, true));
      quad(at(i + 1, k, false), at(i, k, false), at(i, up, false), at(i + 1, up, false), tone(i, r, false));
    }
    quad(at(i, 1, true), at(i + 1, 1, true), at(i + 1, 1, false), at(i, 1, false), tone(i, rows, true));
  }
  return at;
}
// 둑 위의 난간과 등
function crestOf(kit, line, high, thick, { rail = '#e6e2d6', lamp = 2 } = {}) {
  const at = (i, out) => [line[i][0] + line[i][2] * out, high, line[i][1] + line[i][3] * out];
  for (let i = 0; i < line.length - 1; i += 1) [0.05, thick - 0.05].forEach((out) => {
    const [a, b] = [at(i, out), at(i + 1, out)];
    kit.beam([a[0], high + 0.2, a[2]], [b[0], high + 0.2, b[2]], 0.06, rail);
    kit.box(0.06, 0.2, 0.06, a[0], high, a[2], rail);
    if (i % lamp === 0 && out > 0.05) {
      kit.box(0.035, 0.75, 0.035, a[0], high, a[2], '#4a4f57');
      kit.box(0.11, 0.1, 0.11, a[0], high + 0.72, a[2], LAMP);
    }
  });
}
const straight = (from, to, n, z = 0, bow = 0) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [mix(from, to, k), z - bow * (1 - (2 * k - 1) ** 2), 0, 1]; });
const arched = (r, a, n, z) => Array.from({ length: n + 1 }, (_, i) => { const t = mix(-a, a, i / n); return [sin(t) * r, z - (cos(t) - cos(a)) * r, -sin(t), cos(t)]; });
// 강물을 돌리고 바닥을 파는 첫 모습: 돌무더기로 막은 둑과 천막
function turnedOf(kit, half, colors) {
  [-2.6, 2.4].forEach((z, j) => { for (let i = 0; i <= Math.ceil(half * 2); i += 1) heapOf(kit, -half + i * (half / Math.ceil(half)), z + (scatter(i + j * 9) - 0.5) * 0.3, 0.95, 0.7, colors, i + j * 7); });
  campOf(kit, -half * 0.45, 0.9, 0.3);
  heapOf(kit, half * 0.5, 0.2, 1, 0.8, colors, 4);
}

/* ---------- 공사 일곱. 사람 키가 1, 바닥이 원점, 앞이 +Z ---------- */

// 값의 뜻은 WONDERS(wonders.js)와 같다. start: 터를 닦은 다음 건물 창에 나오는 말
// 운하는 단계마다 물길이 길어지고(canals.js의 CANALS), 터에는 그 곁의 사무소가 선다.
const GRANDS = {
  suez: {
    work: 'canal', land: '이집트', name: '수에즈 운하', called: '수에즈 운하를', gain: ['port'], at: [30.9, 33.56], big: 2, size: 2.1, tall: 2.9,
    effect: '사막 한가운데로 배가 지나가요. 지중해와 홍해가 드디어 인사를 나눠요', done: '사막 위로 돛이 지나가요! 배가 아프리카를 돌지 않아도 되니 화물선이 짐을 더 날라요',
    start: '깃발을 따라 삽질할 준비를 마쳤어요. 이제 바다부터 불러와요', needs: { stone: 100, wood: 120, money: 1200 },
    stages: stagesOf([
      ['지중해 쪽 물길 파기', '파기', '첫 물길 완성', '바닷물이 사막으로 살금살금 들어와요', { wood: 140, iron: 40, coal: 100, water: 60, money: 1800 }, 7, '일곱 달', '수에즈 운하의 첫 물길을 팠어요'],
      ['사막 가운데까지 파기', '파기', '사막 가운데까지 완성', '낙타들이 줄을 서서 구경해요', { stone: 180, iron: 50, coal: 140, cement: 60, money: 2200 }, 8, '여덟 달', '수에즈 운하를 사막 가운데까지 팠어요'],
      ['홍해까지 뚫고 다리 놓기', '완성하기', '수에즈 운하 완성', '바다와 바다가 만나는 날이에요. 걸어서 건널 다리도 놓아요', { stone: 140, brick: 80, cement: 120, iron: 90, copper: 20, money: 2800 }, 10, '열 달', '수에즈 운하를 열어 지중해와 홍해를 이었어요'],
    ]),
    icon: '<path d="M1 6h26v18H1z" fill="#e2bb83"/><path d="M11 6h6l3 18H8z" fill="#3f9fbe"/><path d="M11 6 8 24M17 6l3 18" stroke="#b98a52" stroke-width="1.200"/><path d="M11.500 15h5.500l-1 3h-3.500z" fill="#8a4b32"/><path d="M14 8.500V15l3-1.200z" fill="#f3ead2"/><path d="m4 9 2 2.500H2zM24 14l2 2.500h-4z" fill="#c98a4a"/>',
    // 초록 지붕 셋을 얹은 운하 사무소
    build(kit, step) {
      const [wall, trim, green] = ['#f1ead8', '#d9caa4', '#3f8f72'];
      slab(kit, 4, 0.05, 3.7, 0, 0, 0, '#d8c79c');
      kit.box(0.7, 0.012, 1.5, 0, 0.05, 1.05, '#c6b48a');
      if (!step) {
        campOf(kit, -1.05, 0.7, 0.25);
        heapOf(kit, 1.05, -0.8, 0.75, 0.7, ['#e0c08a', '#d2ae74'], 3);
        heapOf(kit, 0.3, -1.1, 0.55, 0.5, ['#e0c08a', '#d2ae74'], 6);
        rowOf(5, -1.7, 1.7, (x) => { kit.box(0.04, 0.6, 0.04, x, 0, 1.6, '#a9763f'); kit.box(0.2, 0.12, 0.02, x + 0.1, 0.46, 1.6, '#d8443a'); });
        [0, 1, 2].forEach((i) => kit.box(1, 0.08, 0.14, 1, 0.05 + (i === 2 ? 0.08 : 0), 0.6 + (i === 2 ? 0.08 : i * 0.16), '#c08a52'));
        return;
      }
      slab(kit, 3.3, 0.16, 1.5, 0, 0.05, -0.55, trim);
      [0, 1, 2].forEach((i) => kit.box(0.9, 0.055 * (3 - i), 0.1, 0, 0.05, 0.24 + i * 0.1, trim));
      kit.within([0, 0.21, -0.55], 0, 1, () => {
        const floors = step > 1 ? 2 : 1;
        for (let f = 0; f < floors; f += 1) {
          const y = f * 0.62;
          kit.box(2.9, 0.6, 1.02, 0, y, 0, toneOf(wall, -0.04));
          kit.box(3.12, 0.07, 1.36, 0, y + 0.57, 0, trim);
          // 아치가 이어진 회랑
          [-1, 1].forEach((s) => rowOf(10, -1.45, 1.45, (x) => kit.tube(0.035, 0.042, 0.42, x, y, s * 0.61, wall, 7)));
          [-1, 1].forEach((s) => rowOf(9, -1.29, 1.29, (x) => kit.archWall(0.325, 0.2, 0.05, 0.24, 0.16, wall, toneOf(wall, -0.3), x, y + 0.38, s * 0.61 - 0.025)));
          [-1, 1].forEach((s) => kit.within([0, 0, 0], s > 0 ? 0 : PI, 1, () => panesOf(kit, 9, 1.29, y + 0.1, 0.515, [0.13, 0.26], green)));
          [-1, 1].forEach((s) => kit.within([0, 0, 0], (s * PI) / 2, 1, () => panesOf(kit, 3, 0.32, y + 0.12, 1.455, [0.14, 0.26], green)));
        }
        const top = floors * 0.62 + 0.02;
        // 가운데와 두 날개가 조금 더 높다.
        [[0, 0.95, 0.34], [-1.12, 0.62, 0.2], [1.12, 0.62, 0.2]].forEach(([x, w, h]) => {
          kit.box(w, h, 1.06, x, top, 0, wall);
          kit.box(w + 0.08, 0.05, 1.14, x, top + h, 0, trim);
          if (step < 3) return;
          const r = w * 0.44;
          kit.tube(r * 0.94, r * 0.98, 0.2, x, top + h + 0.05, 0, wall, 16);
          around(10, (a) => kit.box(0.07, 0.12, 0.03, x + sin(a) * r * 0.97, top + h + 0.09, cos(a) * r * 0.97, LAMP, a));
          kit.spun([[r * 1.04, 0], [r * 1.05, r * 0.3], [r * 0.78, r * 0.85], [r * 0.3, r * 1.18], [0.012, r * 1.3]], x, top + h + 0.24, 0, (px, py, pz) => (Math.floor((Math.atan2(pz, px) / (PI * 2)) * 16 + 16) % 2 ? green : toneOf(green, 0.035)), 24, 12);
          kit.tube(0.012, 0.02, 0.3, x, top + h + 0.22 + r * 1.3, 0, GOLD, 5);
        });
        kit.box(0.34, 0.44, 0.06, 0, 0, 0.6, '#6b4c34');
        kit.box(0.6, 0.08, 0.2, 0, 0.5, 0.66, green);
      });
      if (step < 3) {
        hoistOf(kit, 1.55, 0.55, 1.9, -0.7);
        heapOf(kit, -1.4, 0.95, 0.6, 0.5, ['#e0c08a', '#d2ae74'], 3);
        [0, 1, 2].forEach((i) => kit.box(0.34, 0.16, 0.22, 0.9 + i * 0.12, 0.05 + (i === 2 ? 0.16 : 0), 1.1 + (i % 2) * 0.24, trim, i * 0.2));
        return;
      }
      [-1.55, 1.55].forEach((x, i) => {
        palmOf(kit, x, 0.75, 1.5 + i * 0.15, 0.8);
        kit.box(0.7, 0.05, 0.5, x * 0.72, 0.05, 1.25, '#7f9a4a');
      });
      flagOf(kit, -0.62, 0.6, 1.8, ['#c8443a', '#f3efe6', '#33302f']);
      // 마당의 작은 등대
      kit.within([1.62, 0.05, -1.35], 0, 1, () => {
        kit.tube(0.13, 0.2, 1.7, 0, 0, 0, (x, y) => (Math.floor(y / 0.34) % 2 ? '#f3efe6' : '#c8443a'), 12);
        kit.tube(0.2, 0.2, 0.05, 0, 1.7, 0, trim, 12);
        kit.tube(0.11, 0.11, 0.2, 0, 1.75, 0, LAMP, 10);
        kit.tube(0.01, 0.16, 0.16, 0, 1.95, 0, '#c8443a', 10);
      });
    },
  },
  panama: {
    work: 'canal', land: '파나마', name: '파나마 운하', called: '파나마 운하를', gain: ['port'], at: [8.97, -80.21], big: 1.6, size: 2.1, tall: 2.7,
    effect: '배가 물 계단을 밟고 산을 넘어요. 두 바다가 손을 맞잡아요', done: '배가 계단을 오르내려요! 대륙을 빙 돌지 않아도 되니 화물선이 짐을 더 날라요',
    start: '밀림에 길을 냈어요. 모기장부터 치고 물길을 파요', needs: { wood: 160, stone: 80, money: 1500 },
    stages: stagesOf([
      ['카리브해 쪽 물길 파기', '파기', '첫 물길 완성', '삽 소리에 앵무새가 따라 외쳐요. 영차!', { wood: 120, iron: 60, coal: 140, water: 80, money: 2000 }, 8, '여덟 달', '파나마 운하의 첫 물길을 팠어요'],
      ['산등성이를 깎아 물길 내기', '깎기', '산등성이 물길 완성', '산이 드디어 옆으로 비켜줬어요', { stone: 140, cement: 160, iron: 70, coal: 120, money: 2600 }, 9, '아홉 달', '파나마 운하를 산등성이 너머까지 팠어요'],
      ['갑문을 달고 태평양까지 뚫기', '완성하기', '파나마 운하 완성', '물 계단에 문을 달아요. 문이 닫히면 배가 둥실 떠올라요', { cement: 200, iron: 110, copper: 30, oil: 40, money: 3400 }, 12, '한 해', '파나마 운하를 열어 태평양과 대서양을 이었어요'],
    ]),
    icon: '<path d="M1 5h26v19H1z" fill="#5f9a5a"/><path d="M9 5h10v5h-1.500v5H20v9H8v-9h2.500v-5H9z" fill="#3f9fbe"/><path d="M8 15h12M9 10h10" stroke="#d9d4c4" stroke-width="1.600"/><path d="M11 18.500h6l-1 3h-4z" fill="#c8443a"/><path d="M12.500 16h3v2.500h-3z" fill="#f3ead2"/><path d="M3 9h3v4H3zM22 17h3v4h-3z" fill="#f1ece0"/>',
    // 붉은 기와를 얹은 갑문 관제소와 배를 끄는 기관차
    build(kit, step) {
      const [wall, roof, trim] = ['#f3efe2', '#b5533a', '#c9c2ab'];
      slab(kit, 4, 0.05, 3.7, 0, 0, 0, '#a9a898');
      if (!step) {
        kit.box(4, 0.02, 3.7, 0, 0.05, 0, '#8c7a54');
        campOf(kit, 0.6, 0.7, -0.3);
        heapOf(kit, -1.05, -0.75, 0.85, 0.75, ['#8a5a3c', '#a06a45'], 2);
        [0, 1, 2, 3, 4].forEach((i) => kit.box(1.5, 0.15, 0.15, 0.9, 0.05 + (i > 2 ? 0.15 : 0), -1 + (i % 3) * 0.17 + (i > 2 ? 0.08 : 0), i % 2 ? '#8a6038' : '#7a5230'));
        [-1.7, 1.75].forEach((x) => { kit.tube(0.09, 0.12, 0.24, x, 0.05, 1.2, '#8a6038', 8); });
        return;
      }
      // 배를 끄는 기관차가 다니는 철길
      [1.18, 1.46].forEach((z) => kit.box(3.9, 0.05, 0.05, 0, 0.09, z, '#6f7a80'));
      rowOf(15, -1.85, 1.85, (x) => kit.box(0.1, 0.05, 0.46, x, 0.05, 1.32, '#6b5a44'));
      kit.within([step > 2 ? 1.05 : -1.1, 0.12, 1.32], 0, 1, () => {
        kit.box(0.82, 0.2, 0.32, 0, 0.05, 0, '#d8a03a');
        [-1, 1].forEach((s) => {
          kit.box(0.24, 0.2, 0.3, s * 0.27, 0.25, 0, '#e2b24a');
          kit.box(0.18, 0.1, 0.32, s * 0.27, 0.31, 0, '#4d6a80');
          kit.box(0.28, 0.03, 0.36, s * 0.27, 0.45, 0, '#f3efe2');
          [-1, 1].forEach((t) => kit.add(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 10).rotateX(PI / 2), '#4a4f57', s * 0.24, 0.05, t * 0.15));
        });
      });
      slab(kit, 3.2, 0.14, 1.5, 0, 0.05, -0.6, trim);
      kit.within([0, 0.19, -0.6], 0, 1, () => {
        kit.box(2.7, 0.62, 1.1, 0, 0, 0, wall);
        [-1, 1].forEach((s) => kit.within([0, 0, 0], s > 0 ? 0 : PI, 1, () => panesOf(kit, 8, 1.15, 0.16, 0.555, [0.19, 0.28], '#6b7a72')));
        [-1, 1].forEach((s) => kit.within([0, 0, 0], (s * PI) / 2, 1, () => panesOf(kit, 3, 0.34, 0.16, 1.355, [0.19, 0.28], '#6b7a72')));
        kit.box(3.0, 0.07, 1.4, 0, 0.62, 0, trim);
        if (step < 2) return;
        kit.box(2.5, 0.5, 0.96, 0, 0.69, 0, wall);
        [-1, 1].forEach((s) => {
          kit.within([0, 0, 0], s > 0 ? 0 : PI, 1, () => panesOf(kit, 7, 1.02, 0.8, 0.485, [0.2, 0.25], '#6b7a72'));
          rowOf(9, -1.42, 1.42, (x) => kit.box(0.05, 0.5, 0.05, x, 0.69, s * 0.64, wall));
          kit.box(2.9, 0.04, 0.03, 0, 0.88, s * 0.64, wall);
        });
        kit.tileRoof(3.3, 1.75, 0.34, 1.9, 0.02, 1.2, roof);
        if (step < 3) return;
        // 갑문을 여닫는 방
        kit.box(1.15, 0.42, 0.74, 0, 1.42, 0, wall);
        [0, 1, 2, 3].forEach((i) => kit.within([0, 0, 0], (i * PI) / 2, 1, () => panesOf(kit, i % 2 ? 2 : 4, i % 2 ? 0.16 : 0.4, 1.52, i % 2 ? 0.58 : 0.375, [0.2, 0.22], '#6b7a72')));
        kit.tileRoof(1.7, 1.24, 0.32, 0.5, 0.02, 1.86, roof);
        kit.tube(0.012, 0.02, 0.5, 0, 2.14, 0, '#d8dadb', 5);
      });
      if (step < 3) {
        hoistOf(kit, 1.5, 0.45, 2.1, -0.9, '#d2603f');
        heapOf(kit, -1.55, 0.6, 0.5, 0.42, ['#8a5a3c', '#a06a45'], 5);
        return;
      }
      flagOf(kit, -1.75, 0.35, 1.9, ['#f3efe6', '#c8443a', '#2f5fa8']);
      [-1.45, -0.75, 0.75, 1.45].forEach((x, i) => palmOf(kit, x, 0.55, 1.1 + 0.18 * (i % 2), 0.62));
      kit.box(1.9, 0.04, 0.32, 0, 0.05, 0.72, '#6f9a4a');
      rowOf(9, -0.85, 0.85, (x, i) => kit.ball(0.06, x, 0.12, 0.72, i % 2 ? '#e2574c' : '#f2cf4a', 6));
    },
  },
  channel: {
    work: 'sea', land: '프랑스', name: '채널 터널', called: '채널 터널을', gain: ['strait'], gates: [[51.216, 0.657], [50.514, 2.03]], soil: ['#f1ecdc', '#e2dcc8', '#d6cfba'], at: [50.4, 2.7], big: 2, size: 2.2, tall: 2.6,
    effect: '바다 밑으로 섬나라까지 걸어가요. 머리 위로 물고기가 지나가요', done: '바다 밑에서 두 나라 삽이 쨍 부딪혔어요! 이제 차도 기차도 바다 건너 섬나라까지 달려요',
    start: '바다 쪽으로 구덩이를 팠어요. 이제 커다란 두더지가 필요해요', needs: { stone: 110, cement: 50, iron: 30, money: 1400 },
    stages: stagesOf([
      ['굴 파는 기계 조립하기', '조립하기', '굴 파는 기계 완성', '집채만 한 강철 두더지예요. 이름은 직접 지어줘요', { iron: 110, copper: 24, coal: 90, oil: 40, money: 2300 }, 7, '일곱 달', '바다 밑을 팔 커다란 기계를 만들었어요'],
      ['바다 밑으로 파 들어가기', '파기', '바다 밑 굴 완성', '하얀 석회 흙이 산더미예요. 머리 위로 물고기가 헤엄치고 있어요', { cement: 220, iron: 60, coal: 130, money: 2000 }, 9, '아홉 달', '바다 밑으로 굴을 파 들어갔어요'],
      ['건너편과 만나 문 열기', '완성하기', '채널 터널 완성', '벽 너머에서 똑똑 소리가 나요. 거의 다 왔어요', { cement: 150, iron: 90, copper: 30, glass: 10, money: 3000 }, 10, '열 달', '채널 터널을 열어 바다 밑으로 섬나라까지 이었어요'],
    ]),
    icon: '<path d="M1 4h26v9H1z" fill="#3f9fbe"/><path d="M1 13h26v11H1z" fill="#d9d4c4"/><circle cx="14" cy="17.500" r="6" fill="#5a636d"/><circle cx="14" cy="17.500" r="4.300" fill="#2b2f36"/><path d="M11.500 20.500v-4.200a2.500 2.500 0 0 1 5 0v4.200z" fill="#f2cf4a"/><path d="M6 8c1.500-1.800 3.500-1.800 5 0-1.500 1.800-3.500 1.800-5 0l-1.800 1.300V6.700zM18.500 7.500c1-1.200 2.600-1.200 3.600 0-1 1.200-2.600 1.200-3.600 0l-1.300 1v-2z" fill="#f3a35a"/>',
    // 수직 갱과 굴 파는 기계, 다 지으면 유리로 덮은 역과 기념으로 세운 칼날
    build(kit, step) {
      const [pale, steel, dark] = ['#d5d2c6', '#8f9aa3', '#4a5058'];
      slab(kit, 4.1, 0.05, 3.9, 0, 0, 0, '#bdb9ac');
      const cutter = (x, y, z, r, turn) => kit.within([x, y, z], turn, 1, () => {
        kit.add(new THREE.CylinderGeometry(r, r, 0.16, 28).rotateX(PI / 2), steel, 0, 0, 0);
        kit.add(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.05, 28).rotateX(PI / 2), dark, 0, 0, 0.08);
        around(6, (a) => {
          kit.within([0, 0, 0.12], 0, 1, () => {
            const [sx, sy] = [sin(a), cos(a)];
            kit.beam([sx * 0.08, sy * 0.08, 0], [sx * r * 0.95, sy * r * 0.95, 0], r * 0.17, '#e2a63a');
            [0.35, 0.55, 0.75, 0.92].forEach((k) => kit.ball(r * 0.075, sx * r * k, sy * r * k, 0.08, '#c9d2d8', 6));
          });
        });
        kit.add(new THREE.TorusGeometry(r, r * 0.06, 6, 28), '#c8443a', 0, 0, 0.05);
        kit.ball(r * 0.2, 0, 0, 0.12, '#c8443a', 10);
      });
      // 네모난 갱 입구
      if (step < 3) {
        kit.within([0, 0.05, -0.65], 0, 1, () => {
          kit.box(2, 0.03, 1.3, 0, 0, 0, '#2b2f36');
          [-1, 1].forEach((s) => {
            kit.box(2.2, 0.2, 0.1, 0, 0, s * 0.65, pale);
            kit.box(0.1, 0.2, 1.4, s * 1.05, 0, 0, pale);
            rowOf(6, -1, 1, (x) => kit.box(0.04, 0.34, 0.04, x, 0.2, s * 0.65, '#e2a63a'));
            kit.box(2.1, 0.04, 0.04, 0, 0.52, s * 0.65, '#e2a63a');
          });
        });
        hoistOf(kit, -1.55, -1.1, 2.1, 0.9);
      }
      if (!step) {
        campOf(kit, 0.7, 1.05, -0.2);
        heapOf(kit, -0.9, 1.05, 0.7, 0.6, ['#efeade', '#dfd9c8'], 3);
        return;
      }
      if (step === 1) {
        // 받침대에 누운 굴 파는 기계
        kit.within([0.1, 0.05, 1.05], PI / 2, 1, () => {
          kit.box(0.9, 0.12, 2.1, 0, 0, 0, '#9a9890');
          kit.add(new THREE.CylinderGeometry(0.46, 0.46, 1.5, 24).rotateX(PI / 2), '#d8dcd9', 0, 0.62, -0.1);
          [-0.7, -0.3, 0.1, 0.5].forEach((z) => kit.add(new THREE.TorusGeometry(0.465, 0.025, 6, 24), steel, 0, 0.62, z));
          kit.add(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 16).rotateX(PI / 2), dark, 0, 0.62, -0.98);
        });
        cutter(0.88, 0.67, 1.05, 0.5, PI / 2);
        return;
      }
      if (step === 2) {
        // 파낸 흰 흙을 실어 나르는 띠
        kit.beam([0.6, 0.2, -0.5], [1.15, 1.1, 0.75], 0.2, dark);
        [0.25, 0.6, 0.9].forEach((k) => kit.box(0.05, k * 0.95, 0.05, mix(0.6, 1.15, k), 0.05, mix(-0.5, 0.75, k), '#e2a63a'));
        heapOf(kit, 1.2, 1.05, 0.85, 0.95, ['#f3efe4', '#e4decf'], 3);
        heapOf(kit, 0.2, 1.3, 0.6, 0.6, ['#f3efe4', '#e4decf'], 8);
        kit.within([-1.1, 0.05, 1], 0.2, 1, () => {
          kit.box(0.9, 0.44, 0.5, 0, 0, 0, '#5f8fae');
          panesOf(kit, 3, 0.26, 0.17, 0.255, [0.14, 0.14], '#dfe6e8');
          kit.box(0.98, 0.05, 0.58, 0, 0.44, 0, '#e8e4da');
        });
        return;
      }
      // 유리 지붕을 덮은 역
      kit.within([0, 0.05, -0.55], 0, 1, () => {
        kit.box(3.5, 0.12, 1.7, 0, 0, 0, pale);
        kit.box(3.1, 0.7, 1.2, 0, 0.12, 0, '#e9e6dc');
        [-1, 1].forEach((s) => kit.within([0, 0, 0], s > 0 ? 0 : PI, 1, () => panesOf(kit, 7, 1.3, 0.22, 0.605, [0.32, 0.42], '#4d6a80')));
        const glassy = (x) => (Math.floor((x + 9) / 0.29) % 2 ? '#9cc9da' : '#86b8cc');
        const shape = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * PI; return [-cos(a) * 0.82, 0.8 + sin(a) * 0.78]; });
        shape.slice(1).forEach(([z, y], i) => {
          const [pz, py] = shape[i];
          for (let j = 0; j < 12; j += 1) {
            const [x, nx] = [-1.7 + (j * 3.4) / 12, -1.7 + ((j + 1) * 3.4) / 12];
            kit.triangles([x, py, pz, x, y, z, nx, y, z, x, py, pz, nx, y, z, nx, py, pz], glassy(x + i * 0.29));
          }
        });
        for (let j = 0; j <= 6; j += 1) shape.slice(1).forEach(([z, y], i) => kit.beam([-1.7 + (j * 3.4) / 6, shape[i][1], shape[i][0]], [-1.7 + (j * 3.4) / 6, y, z], 0.045, '#eef1f0'));
        [-1, 1].forEach((s) => {
          const face = [];
          shape.slice(1).forEach(([z, y], i) => { const [a, b] = s > 0 ? [shape[i], [z, y]] : [[z, y], shape[i]]; face.push(s * 1.69, 0.8, 0, s * 1.69, b[1], b[0], s * 1.69, a[1], a[0]); });
          kit.triangles(face, '#a9d3e0');
        });
        kit.box(1, 0.5, 0.1, 0, 0.12, 0.62, '#2f4a5c');
        kit.box(1.2, 0.07, 0.4, 0, 0.64, 0.75, '#c8443a');
      });
      cutter(-1.25, 0.95, 1.15, 0.62, 0.35);
      kit.box(0.7, 0.3, 0.45, -1.25, 0.05, 1.12, '#9a9890', 0.35);
      flagOf(kit, 0.95, 1.2, 1.9, ['#2f5fa8', '#f3efe6', '#c8443a']);
      flagOf(kit, 1.55, 1.2, 1.9, ['#22407f', '#c8443a', '#22407f']);
      kit.box(1.4, 0.04, 0.4, 1.1, 0.05, 1.5, '#7fa552');
    },
  },
  seikan: {
    work: 'sea', land: '일본', name: '세이칸 터널', called: '세이칸 터널을', gain: ['strait'], gates: [[41, 140.68], [42.05, 140.6]], soil: ['#6f655c', '#5f5750', '#7d7268'], at: [40.62, 140.93], big: 2, size: 2.1, tall: 3,
    effect: '폭풍이 불어도 바다 밑은 고요해요. 북쪽 섬까지 걸어가요', done: '바다 밑에서 북쪽 섬의 찬 바람이 솔솔 불어와요! 이제 차도 기차도 북쪽 섬까지 달려요',
    start: '바람막이부터 쳤어요. 곶 끝에서 비스듬히 파 내려가요', needs: { wood: 120, stone: 110, money: 1100 },
    stages: stagesOf([
      ['비스듬한 굴 파기', '파기', '비스듬한 굴 완성', '한 발 한 발 바다 밑으로 내려가요. 귀가 먹먹해요', { wood: 150, iron: 50, coal: 100, money: 1700 }, 7, '일곱 달', '바다 밑으로 내려가는 굴을 팠어요'],
      ['새는 물을 막으며 나아가기', '파기', '바다 밑 굴 완성', '물이 새면 시멘트로 얼른 틀어막아요. 물고기야, 미안!', { cement: 200, iron: 60, water: 60, coal: 110, money: 2000 }, 9, '아홉 달', '새는 물을 막아가며 바다 밑을 팠어요'],
      ['북쪽 섬까지 뚫기', '완성하기', '세이칸 터널 완성', '마지막 벽 하나예요. 건너편에서 게 굽는 냄새가 나요', { cement: 130, iron: 90, copper: 24, tatami: 10, money: 2700 }, 10, '열 달', '세이칸 터널을 열어 바다 밑으로 북쪽 섬까지 이었어요'],
    ]),
    icon: '<path d="M1 4h26v8H1z" fill="#2f6f9a"/><path d="M1 12h26v12H1z" fill="#8a7a66"/><path d="M2 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0 4 2 6 0" fill="none" stroke="#e8f4f8" stroke-width="1.400"/><path d="M7 24v-5a7 7 0 0 1 14 0v5z" fill="#d9d4c4"/><path d="M9.500 24v-5a4.500 4.500 0 0 1 9 0v5z" fill="#2b2f36"/><path d="M12 24v-4a2 2 0 0 1 4 0v4z" fill="#f2cf4a"/>',
    // 바람 부는 곶의 갱 탑과 기념관
    build(kit, step) {
      const [stone, red, tile] = ['#b9b5a8', '#c8443a', '#3f566e'];
      slab(kit, 4, 0.05, 3.7, 0, 0, 0, '#a9a797');
      if (!step) {
        campOf(kit, -0.7, 0.8, 0.2);
        heapOf(kit, 1, -0.6, 0.8, 0.7, ['#7d766a', '#8f887a'], 2);
        rowOf(6, -1.7, 1.7, (x) => kit.box(0.05, 0.9, 0.05, x, 0, -1.5, '#7f5a38'));
        kit.box(3.5, 0.5, 0.04, 0, 0.35, -1.5, '#e4dcc4');
        return;
      }
      // 비스듬히 내려가는 갱 입구
      kit.within([1.05, 0.05, -0.55], 0, 1, () => {
        kit.box(1.2, 0.9, 1.1, 0, 0, -0.2, stone);
        kit.box(1.3, 0.1, 1.2, 0, 0.9, -0.2, toneOf(stone, -0.08));
        kit.box(0.72, 0.6, 0.06, 0, 0, 0.34, '#2b2f36');
        kit.box(0.84, 0.08, 0.1, 0, 0.6, 0.36, '#e2a63a');
        [-0.14, 0.14].forEach((x) => kit.box(0.04, 0.03, 1.5, x, 0, 1.05, '#6f7a80'));
        rowOf(6, 0.4, 1.7, (z) => kit.box(0.46, 0.02, 0.08, 0, 0, z, '#6b5a44'));
        kit.box(0.4, 0.22, 0.5, 0, 0.08, 1.25, '#5f6b74');
        kit.box(0.32, 0.08, 0.42, 0, 0.28, 1.25, step > 2 ? '#c9b594' : '#8f887a');
      });
      // 붉은 갱 탑
      kit.within([1.05, 1.05, -0.75], 0, 1, () => {
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([s, t]) => kit.beam([s * 0.42, -0.05, t * 0.42], [s * 0.2, 1.35, t * 0.2], 0.08, red));
        [0.35, 0.8, 1.3].forEach((y) => { const w = mix(0.42, 0.2, y / 1.35); [-1, 1].forEach((s) => { kit.box(w * 2, 0.05, 0.05, 0, y, s * w, red); kit.box(0.05, 0.05, w * 2, s * w, y, 0, red); }); });
        [-0.12, 0.12].forEach((x) => kit.add(new THREE.TorusGeometry(0.24, 0.03, 6, 20).rotateY(PI / 2), '#4a4f57', x, 1.5, 0));
        around(4, (a) => kit.beam([0, 1.5, 0], [0, 1.5 + cos(a) * 0.23, sin(a) * 0.23], 0.025, '#4a4f57'), 0.4);
      });
      if (step === 1) {
        heapOf(kit, -1, -0.5, 0.75, 0.65, ['#7d766a', '#8f887a'], 2);
        campOf(kit, -0.9, 0.95, 0.2);
        return;
      }
      if (step === 2) {
        heapOf(kit, -1.05, -0.65, 0.95, 1.05, ['#7d766a', '#8f887a'], 2);
        heapOf(kit, -0.2, -1.1, 0.7, 0.6, ['#8a8374', '#746d61'], 7);
        // 새는 물을 퍼내는 관
        [0, 0.14].forEach((d) => { kit.beam([0.35, 0.14, -0.3 + d], [-1.8, 0.14, 0.55 + d], 0.09, '#4f7f9c'); });
        kit.within([-1, 0.05, 1.1], 0.15, 1, () => {
          kit.box(1, 0.4, 0.5, 0, 0, 0, '#c9b594');
          panesOf(kit, 3, 0.3, 0.14, 0.255, [0.16, 0.16], '#6b4c34');
          kit.box(1.14, 0.05, 0.62, 0, 0.4, 0, tile);
        });
        return;
      }
      // 기념관: 큰 기와지붕과 바다 그림
      kit.within([-0.85, 0.05, -0.5], 0, 1, () => {
        kit.box(1.9, 0.12, 1.6, 0, 0, 0, stone);
        kit.box(1.6, 0.72, 1.2, 0, 0.12, 0, '#efe8d8');
        rowOf(5, -0.78, 0.78, (x) => [-1, 1].forEach((s) => kit.box(0.07, 0.72, 0.06, x, 0.12, s * 0.61, '#6b4c34')));
        kit.box(0.5, 0.5, 0.05, 0, 0.12, 0.62, '#5d4a38');
        [-0.58, 0.58].forEach((x) => { kit.box(0.3, 0.34, 0.03, x, 0.3, 0.61, LAMP); [-0.05, 0.05].forEach((d) => kit.box(0.015, 0.34, 0.04, x + d, 0.3, 0.615, '#6b4c34')); });
        kit.tileRoof(2.4, 2, 0.66, 0.9, 0.12, 0.88, tile);
        kit.box(0.95, 0.09, 0.09, 0, 1.52, 0, '#e4dfd0');
      });
      // 물결을 새긴 비석과 바람개비
      kit.box(0.9, 0.66, 0.12, -0.9, 0.05, 1.2, '#5f6b74');
      [0.16, 0.32, 0.48].forEach((y, i) => rowOf(5, -0.32, 0.32, (x) => kit.add(new THREE.TorusGeometry(0.075, 0.016, 5, 10, PI), i % 2 ? '#8fc7dc' : '#e8f4f8', -0.9 + x + (i % 2) * 0.06, 0.05 + y, 1.27)));
      kit.within([-1.72, 0.05, 1.45], 0.4, 1, () => {
        kit.tube(0.03, 0.055, 2, 0, 0, 0, '#f3efe6', 8);
        kit.box(0.1, 0.1, 0.22, 0, 1.97, 0.02, '#f3efe6');
        around(3, (a) => kit.beam([0, 2.02, 0.15], [sin(a) * 0.75, 2.02 + cos(a) * 0.75, 0.15], 0.05, '#fbf9f3'), 0.5);
      });
    },
  },
  // 댐은 골짜기와 강, 둑이 모두 모형이다. 둑 위로 걸어 올라간다.
  sanxia: {
    work: 'dam', land: '중국', name: '싼샤댐', called: '싼샤댐을', gain: ['power'], at: [31.5, 111.6], turn: 30, size: 9, tall: 4.4, climb: 6,
    effect: '세상에서 가장 큰 물막이예요. 물이 돌리는 전기는 석탄이 없어도 멀리까지 가요', done: '강물이 전기를 돌려요! 석탄 한 덩이 없이도 멀리 떨어진 일터까지 힘이 나요',
    start: '강물을 옆으로 돌려놨어요. 바닥이 마르기 전에 서둘러요', needs: { stone: 180, wood: 120, money: 1800 },
    stages: stagesOf([
      ['둑의 아랫단 쌓기', '쌓기', '아랫단 완성', '시멘트를 부어요. 붓고, 또 부어요', { cement: 220, stone: 180, iron: 60, water: 60, money: 2800 }, 9, '아홉 달', '싼샤댐의 아랫단을 쌓았어요'],
      ['둑을 끝까지 쌓기', '쌓기', '둑 완성', '협곡이 병풍이고 둑이 문턱이에요. 이제 물만 기다려요', { cement: 260, stone: 140, iron: 90, money: 3400 }, 10, '열 달', '싼샤댐의 둑을 끝까지 쌓았어요'],
      ['물을 채우고 발전기 돌리기', '완성하기', '싼샤댐 완성', '협곡에 바다만 한 호수가 생겨요. 배는 물 계단으로 넘어가요', { iron: 120, copper: 60, cement: 100, oil: 40, money: 4500 }, 12, '한 해', '양쯔강을 막은 싼샤댐을 완성했어요'],
    ]),
    icon: '<path d="M1 11 6 4l5 6V24H1zM27 11l-5-7-5 6v14h10z" fill="#5f8a58"/><path d="M4 10h20v12H4z" fill="#d5d2c6"/><path d="M4 8h20v2.500H4z" fill="#3f9fbe"/><path d="M4 10h20v1.600H4z" fill="#b5b2a6"/><path d="M9.500 13v9M13 13v9M16.500 13v9" stroke="#eaf6fb" stroke-width="2"/><path d="M2 22h24v3H2z" fill="#7fc4d8"/>',
    build(kit, step) {
      const [r, high] = [9, 3.1];
      const rock = ['#7d8a6a', '#8b9678', '#6f7f62'];
      gorgeOf(kit, {
        r, high: 4.4, back: 5.6, rise: 1.5, half: (z, s) => (z < -0.3 ? 4.2 - z * -0.12 : (s > 0 ? 5.5 : 4.3)),
        tones: (x, y, z, n) => (y < 0.25 ? toneOf('#a39d84', (n - 0.5) * 0.05) : y > 2.2 ? (n > 0.5 ? '#5f8f50' : '#6d9a58') : n > 0.62 ? '#6f8f58' : rock[Math.floor(n * 9) % 3]),
      });
      const level = [0.12, 0.3, 0.7, 2.72][step];
      poolOf(kit, r, 10.6, [-6.3, 0.1], level);
      poolOf(kit, r, 11.6, [0.2, 7], 0.13, '#4fa6b8');
      const line = straight(-5.4, 5.4, 18);
      const lock = 4.75; // 물 계단의 한가운데
      if (!step) turnedOf(kit, 3.8, ['#a7a290', '#8f8b7a']);
      else {
        const top = step === 1 ? high * 0.42 : high;
        barrageOf(kit, line, { high: top, thick: step === 1 ? 1.5 : 0.62, toe: step === 1 ? 0.9 : 1.75, rows: 5, tone: (i, k) => toneOf('#d3d0c4', (scatter(i * 3 + k * 7) - 0.5) * 0.05 - (i % 3 ? 0 : 0.03)) });
        if (step === 1) {
          [[-3.4, 0.2], [0.6, 0.35], [3, -0.4]].forEach(([x, a], i) => kit.within([x, top, 0.4], 0, 1, () => hoistOf(kit, 0, 0, 2.6 + i * 0.3, a + i, i % 2 ? '#d2603f' : '#e2a63a')));
          rowOf(14, -4, 4, (x) => [0.3, 0.7, 1.1].forEach((z) => kit.box(0.03, 0.35, 0.03, x, top, z, '#8a5a3c')));
        } else crestOf(kit, line, high, 0.62, { lamp: 2 });
      }
      if (step > 1) {
        // 가운데 수문과 양옆의 발전소
        rowOf(8, -1.55, 1.55, (x) => {
          kit.box(0.12, 0.7, 1, x, high - 0.62, 0.55, '#dedbd0');
          kit.box(0.2, 0.3, 0.34, x, high + 0.02, 0.62, '#c9c6ba');
        });
        rowOf(7, -1.33, 1.33, (x, i) => {
          kit.box(0.31, 0.34, 0.1, x, 1.62, 0.96, '#2f3b44');
          if (step > 2 && i % 2 === 0) jetOf(kit, [x, 1.78, 1.02], [x, 0.16, 3.1 + 0.25 * scatter(i)], 0.17);
        });
        kit.box(3.4, 0.16, 0.5, 0, high + 0.3, 0.62, '#e2dfd4');
        [-1, 1].forEach((s) => {
          rowOf(5, 2.05, 3.85, (x) => kit.beam([s * x, 1.9, 0.98], [s * x, 0.65, 2.25], 0.26, '#c5c2b6'));
          kit.box(2.3, 0.75, 0.75, s * 2.95, 0.08, 2.4, '#e9e6dc');
          kit.box(2.44, 0.07, 0.9, s * 2.95, 0.83, 2.4, '#5f8fae');
          kit.within([s * 2.95, 0.08, 2.4], 0, 1, () => panesOf(kit, 8, 0.98, 0.3, 0.38, [0.18, 0.28], '#7d8a92'));
        });
        // 배가 오르내리는 물 계단
        rowOf(5, 0, 1, (k, i) => {
          const [y, z] = [mix(2.55, 0.35, k), mix(0.2, 4.4, k)];
          kit.box(0.94, y + 0.4, 0.98, lock, -0.3, z, toneOf('#cfccc0', i % 2 ? 0.02 : -0.01));
          if (step > 2) kit.box(0.56, 0.02, 0.8, lock, y + 0.09, z, '#4fa6b8');
          [-0.4, 0.4].forEach((x) => kit.box(0.14, 0.2, 0.98, lock + x, y + 0.08, z, '#dedbd0'));
          kit.box(0.6, 0.26, 0.05, lock, y + 0.06, z + 0.47, '#4c5a62');
        });
        if (step > 2) kit.within([lock, mix(2.55, 0.35, 0.5) + 0.12, 2.3], 0, 1, () => { kit.box(0.28, 0.14, 0.62, 0, 0, 0, '#c8443a'); kit.box(0.2, 0.18, 0.2, 0, 0.14, -0.14, '#f3efe6'); kit.box(0.2, 0.08, 0.26, 0, 0.14, 0.14, '#5f8fae'); });
      }
      if (step === 2) { hoistOf(kit, -3, 3.8, 2.2, 0.6); heapOf(kit, 1.2, 3.6, 0.9, 0.6, ['#a7a290', '#8f8b7a'], 3); }
      if (step < 3) return;
      const towers = [[-3.2, 3.9], [-3.9, 6.4]];
      towers.forEach(([x, z], i) => pylonOf(kit, x, z, 2.7 - i * 0.2, 0.25));
      [-0.5, 0.5].forEach((d) => { wireOf(kit, [-2.95 + d, 0.9, 2.6], [-3.2 + d, 2.1, 3.9], 0.15); wireOf(kit, [-3.2 + d, 2.1, 3.9], [-3.9 + d, 1.95, 6.4], 0.3); });
    },
  },
  hoover: {
    work: 'dam', land: '미국', name: '후버댐', called: '후버댐을', gain: ['power'], at: [36.02, -114.74], size: 8, tall: 6, climb: 7,
    effect: '붉은 협곡 사이에 끼운 커다란 활이에요. 물이 돌리는 전기는 석탄이 없어도 멀리까지 가요', done: '사막 한복판에 불이 켜졌어요! 석탄 한 덩이 없이도 멀리 떨어진 일터까지 힘이 나요',
    start: '강물이 옆 굴로 얌전히 지나가고 있어요. 이제 둑을 쌓아요', needs: { wood: 130, stone: 110, money: 1400 },
    stages: stagesOf([
      ['활처럼 휜 둑 쌓기', '쌓기', '아랫단 완성', '네모난 시멘트 덩이를 하나씩 포개요. 장난감 블록 같아요', { cement: 200, stone: 110, iron: 50, water: 60, money: 2200 }, 8, '여덟 달', '후버댐의 아랫단을 쌓았어요'],
      ['둑을 끝까지 쌓기', '쌓기', '둑 완성', '꼭대기에 서면 무릎이 저절로 떨려요', { cement: 240, iron: 70, copper: 20, money: 2500 }, 9, '아홉 달', '후버댐의 둑을 협곡 꼭대기까지 쌓았어요'],
      ['물을 채우고 발전기 돌리기', '완성하기', '후버댐 완성', '사막에 푸른 호수가 생겨요. 밤에는 별보다 전등이 많아져요', { iron: 100, copper: 50, marble: 8, money: 3200 }, 10, '열 달', '콜로라도강을 막은 후버댐을 완성했어요'],
    ]),
    icon: '<path d="M1 4h7l3 21H1zM27 4h-7l-3 21h10z" fill="#a85a3c"/><path d="M7 7c4 2 10 2 14 0l-2.500 16c-3 1-6 1-9 0z" fill="#dcd8ca"/><path d="M7 7c4 2 10 2 14 0v2c-4 2-10 2-14 0z" fill="#b5b2a6"/><path d="M9 4h10v2.600c-3 .8-7 .8-10 0z" fill="#3f9fbe"/><path d="M11 13c2 .6 4 .6 6 0M11.500 17c1.500.5 3.500.5 5 0" fill="none" stroke="#b5b2a6"/><path d="M9.500 23h9v2h-9z" fill="#7fc4d8"/>',
    build(kit, step) {
      const [r, high] = [8, 4.4];
      const bands = ['#a5563a', '#b8694a', '#8f4a34', '#c27c58', '#9c5038'];
      gorgeOf(kit, {
        r, high: 5.6, back: 5, rise: 0.95, half: (z) => (z < -0.6 ? 2.5 - (z + 0.6) * 0.35 : 2.35 + ease(1.5, 6, z) * 1.5),
        tones: (x, y, z, n) => (y < 0.2 ? toneOf('#b08a66', (n - 0.5) * 0.06) : toneOf(bands[Math.floor(y * 2.1 + Math.sin(x + z) * 0.35 + 9) % 5], (n - 0.5) * 0.05)),
      });
      poolOf(kit, r, 9, [-5.8, -0.6], [0.12, 0.35, 0.8, 3.75][step]);
      poolOf(kit, r, 8.4, [-0.6, 6.4], 0.13, '#4f9aa2');
      if (!step) {
        turnedOf(kit, 1.9, ['#a5704f', '#8f5a40']);
        // 강물을 돌린 굴
        [-1, 1].forEach((s) => kit.within([s * 2.55, 0, 3.4], -s * 1.2, 1, () => { kit.add(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 16).rotateX(PI / 2), '#c9c2ab', 0, 0.35, 0); kit.add(new THREE.CylinderGeometry(0.38, 0.38, 0.32, 16).rotateX(PI / 2), '#22282d', 0, 0.35, 0.02); }));
        return;
      }
      const line = arched(3.7, 1.0, 16, 0.2);
      const pale = '#dcd8ca';
      const low = step === 1;
      const top = low ? high * 0.42 : high;
      barrageOf(kit, line, { high: top, thick: low ? 1.2 : 0.55, toe: low ? 0.6 : 1.15, rows: low ? 3 : 7, tone: (i, k) => toneOf(pale, (scatter(i * 5 + k * 3) - 0.5) * 0.05 - (k % 2) * 0.015) });
      if (low) {
        [[-1.4, 0.4], [1.5, -0.6]].forEach(([x, a], i) => kit.within([x, top, -0.9], 0, 1, () => hoistOf(kit, 0, 0, 2.5 + i * 0.4, a, i ? '#e2a63a' : '#d2603f')));
        line.forEach(([x, z, nx, nz], i) => { if (i % 2 && i < 16) kit.box(0.42, 0.3 + 0.3 * scatter(i), 0.5, x + nx * 0.6, top - 0.02, z + nz * 0.6, toneOf(pale, (scatter(i) - 0.5) * 0.06)); });
        return;
      }
      crestOf(kit, line, high, 0.55, { rail: '#ece8da', lamp: 3 });
      // 물을 빨아들이는 탑 넷
      [[-1.75, -2.35], [-0.75, -3], [0.75, -3], [1.75, -2.35]].forEach(([x, z], i) => {
        kit.within([x, 0, z], 0, 1, () => {
          kit.tube(0.27, 0.33, 4.75, 0, -0.1, 0, toneOf(pale, 0.02), 12);
          around(8, (a) => kit.box(0.05, 4.5, 0.05, sin(a) * 0.29, 0, cos(a) * 0.29, toneOf(pale, -0.06), a));
          kit.tube(0.36, 0.3, 0.14, 0, 4.62, 0, pale, 12);
          kit.tube(0.19, 0.24, 0.42, 0, 4.76, 0, pale, 8);
          around(4, (a) => kit.box(0.12, 0.2, 0.03, sin(a) * 0.21, 4.86, cos(a) * 0.21, LAMP, a), PI / 4);
          kit.tube(0.02, 0.16, 0.2, 0, 5.18, 0, GOLD, 8);
        });
        const k = [-0.5, -0.2, 0.2, 0.5][i];
        kit.beam([x, high + 0.02, z], [sin(k) * 3.7, high + 0.02, 0.2 - (cos(k) - cos(1)) * 3.7], 0.16, pale);
      });
      // 협곡 바닥의 발전소. 양쪽 벽을 따라 놓인 두 채와 가운데
      [-1, 1].forEach((s) => {
        kit.box(0.62, 0.95, 2.7, s * 1.85, 0, 2.55, pale);
        kit.box(0.72, 0.07, 2.8, s * 1.85, 0.95, 2.55, toneOf(pale, -0.08));
        kit.within([s * 1.85, 0, 2.55], (-s * PI) / 2, 1, () => panesOf(kit, 7, 1.12, 0.34, 0.315, [0.13, 0.42], '#8a8f8c'));
      });
      kit.box(3.6, 0.8, 0.55, 0, 0, 1.2, pale);
      kit.within([0, 0, 1.2], 0, 1, () => panesOf(kit, 8, 1.3, 0.28, 0.28, [0.14, 0.34], '#8a8f8c'));
      if (step < 3) { heapOf(kit, 0.2, 4.4, 0.8, 0.5, ['#a5704f', '#8f5a40'], 3); return; }
      // 양쪽 벽에서 뿜는 물줄기
      [-1, 1].forEach((s) => [0, 0.5].forEach((d) => jetOf(kit, [s * 2.3, 1.9, 4.1 + d], [s * 0.35, 0.16, 4.9 + d * 1.6], 0.13, 0.8)));
      // 날개를 높이 든 청동 사람 둘
      kit.within([2.7, 3.5, 1.4], -0.5, 1, () => {
        kit.box(1.2, 0.9, 0.5, 0, -0.8, 0, '#26292c');
        [-0.3, 0.3].forEach((x) => {
          kit.box(0.17, 0.62, 0.14, x, 0.1, 0, '#5d8a72');
          kit.ball(0.08, x, 0.8, 0, '#6a9a80', 7);
          [-1, 1].forEach((s) => kit.beam([x + s * 0.09, 0.55, 0], [x + s * 0.13, 1.6, 0], 0.09, '#5d8a72'));
        });
      });
      [[-3.7, 2.5, 3.1], [-4.6, 5, 1.6]].forEach(([x, z, y]) => kit.within([x, y - 0.4, z], 0, 1, () => pylonOf(kit, 0, 0, 2.3, 0.35)));
      [-0.45, 0.45].forEach((d) => { wireOf(kit, [-1.85, 1, 3 + d * 0.5], [-3.7 + d, 4.3, 2.5], 0.1); wireOf(kit, [-3.7 + d, 4.3, 2.5], [-4.6 + d, 2.8, 5], 0.25); });
    },
  },
  aswan: {
    work: 'dam', land: '이집트', name: '아스완 하이댐', called: '아스완 하이댐을', gain: ['power'], at: [23.97, 32.88], size: 9, tall: 5, climb: 6,
    effect: '돌산 하나를 통째로 옮겨 막은 나일강이에요. 물이 돌리는 전기는 석탄이 없어도 멀리까지 가요', done: '나일강이 순한 고양이가 됐어요! 석탄 한 덩이 없이도 멀리 떨어진 일터까지 힘이 나요',
    start: '나일강에게 양해를 구했어요. 이제 돌을 와르르 부어요', needs: { stone: 200, wood: 90, money: 1100 },
    stages: stagesOf([
      ['돌과 모래 쏟아붓기', '쌓기', '둑의 바닥 완성', '피라미드 열일곱 개만큼 부어야 한대요. 벌써 팔이 아파요', { stone: 280, cement: 50, oil: 20, money: 1700 }, 8, '여덟 달', '아스완 하이댐의 바닥을 쌓았어요'],
      ['둑을 끝까지 쌓기', '쌓기', '둑 완성', '물에 잠길 신전은 높은 데로 옮겨 드렸어요. 이사 떡도 돌렸고요', { stone: 260, cement: 100, iron: 40, money: 2100 }, 9, '아홉 달', '아스완 하이댐의 둑을 끝까지 쌓고 옛 신전을 옮겼어요'],
      ['물을 채우고 발전기 돌리기', '완성하기', '아스완 하이댐 완성', '사막에 호수가 생겼어요. 악어들이 제일 먼저 이사 와요', { iron: 100, copper: 50, cement: 70, papyrus: 8, money: 2700 }, 10, '열 달', '나일강을 막은 아스완 하이댐을 완성했어요'],
    ]),
    icon: '<path d="M1 6h26v18H1z" fill="#e2bb83"/><path d="M1 6h26v6H1z" fill="#3f9fbe"/><path d="m1 12 4-2h18l4 2v7H1z" fill="#c2965c"/><path d="M5 10h18v1.500H5z" fill="#efe8d8"/><path d="M3 15h22M4 17.500h20" stroke="#a97f4a"/><path d="M12.500 9V4M15.500 9V4M11 9l1-5.500h4L17 9" fill="none" stroke="#f3efe6" stroke-width="1.300"/><path d="M1 20h26v4H1z" fill="#7fc4d8"/>',
    build(kit, step) {
      const [r, high] = [9, 2.5];
      const sand = ['#d9b27c', '#cfa56c', '#e2be8a'];
      gorgeOf(kit, {
        r, high: 3.4, back: 5.2, rise: 1.8, half: (z) => 4.6 + ease(0, 6, z) * 0.6,
        tones: (x, y, z, n) => (y < 0.2 ? toneOf('#d3b483', (n - 0.5) * 0.05) : toneOf(sand[Math.floor(y * 2.6 + 6 + n * 0.8) % 3], (n - 0.5) * 0.04)),
      });
      poolOf(kit, r, 12, [-6.1, -0.2], [0.12, 0.25, 0.45, 1.95][step]);
      poolOf(kit, r, 11.4, [0.4, 7], 0.13, '#4aa0ae');
      // 물가의 푸른 밭과 대추야자
      if (step !== 1) [-1, 1].forEach((s) => { kit.box(0.9, 0.24, 2.2, s * 4.4, 0, 4.4, '#7f9f4a'); palmOf(kit, s * 4.25, 4, 1.2, 0.7); palmOf(kit, s * 4.55, 5, 1, 0.6); });
      if (!step) { turnedOf(kit, 4.2, ['#c9a06a', '#b58c58']); return; }
      const line = straight(-5.8, 5.8, 20, 0, 0.7);
      const low = step === 1;
      const top = low ? high * 0.45 : high;
      barrageOf(kit, line, { high: top, thick: low ? 2 : 0.95, toe: low ? 0.9 : 1.9, heel: low ? 0.6 : 1.4, curve: 1, rows: 5, tone: (i, k) => (k === 5 ? '#8f887a' : toneOf(sand[(i * 7 + k * 3) % 3], (scatter(i * 3 + k * 11) - 0.7) * 0.1)) });
      if (low) {
        [-2.6, 0.4, 2.8].forEach((x, i) => { heapOf(kit, x, 3.1, 0.9, 0.7, ['#c9a06a', '#b58c58'], i + 2); });
        [-1.6, 2].forEach((x, i) => kit.within([x, top, 0.6], 0, 1, () => hoistOf(kit, 0, 0, 2.2, i * 2 + 0.5)));
        return;
      }
      crestOf(kit, line, high, 0.95, { rail: '#efe8d8', lamp: 3 });
      // 높은 데로 옮긴 옛 신전: 앉아 있는 네 임금
      kit.within([0.4, 1.7, -5.35], 0, 1, () => {
        const rock = '#cf9f66';
        kit.triangles([-2.2, -1.4, 0.1, 2.2, -1.4, 0.1, 1.85, 2, -0.35, -2.2, -1.4, 0.1, 1.85, 2, -0.35, -1.85, 2, -0.35], rock);
        kit.box(3.7, 0.16, 0.3, 0, 1.94, -0.4, toneOf(rock, 0.05));
        rowOf(13, -1.65, 1.65, (x) => kit.box(0.12, 0.13, 0.1, x, 2.1, -0.32, toneOf(rock, -0.05)));
        kit.box(4.2, 0.4, 0.9, 0, -0.1, 0.35, toneOf(rock, -0.04));
        kit.box(0.34, 0.8, 0.12, 0, 0.3, 0.06, '#4a3a2a');
        [-1.45, -0.65, 0.65, 1.45].forEach((x) => kit.within([x, 0.3, 0.2], 0, 1, () => {
          const skin = toneOf(rock, 0.07);
          kit.box(0.56, 0.5, 0.3, 0, 0, 0, rock);
          [-0.12, 0.12].forEach((d) => { kit.box(0.17, 0.48, 0.16, d, 0, 0.28, skin); kit.box(0.17, 0.15, 0.42, d, 0.42, 0.16, skin); });
          kit.box(0.46, 0.52, 0.26, 0, 0.5, -0.02, skin);
          kit.box(0.4, 0.34, 0.2, 0, 1, -0.02, toneOf(rock, -0.02));
          kit.box(0.24, 0.26, 0.2, 0, 1.02, 0.05, skin);
          kit.tube(0.1, 0.13, 0.24, 0, 1.33, 0, skin, 8);
        }));
      });
      // 연꽃 탑
      kit.within([-3.4, high, -0.02], 0, 1, () => {
        kit.tube(0.42, 0.46, 0.08, 0, 0, 0.42, '#e4dfd0', 14);
        around(5, (a) => {
          const p = (k) => [sin(a) * mix(0.34, 0.15, sin(k * PI)) * (k > 0.8 ? 1 + (k - 0.8) * 3 : 1), k * 2.5, 0.42 + cos(a) * mix(0.34, 0.15, sin(k * PI)) * (k > 0.8 ? 1 + (k - 0.8) * 3 : 1)];
          for (let i = 0; i < 7; i += 1) kit.beam(p(i / 7), p((i + 1) / 7), 0.13 - i * 0.008, PURE);
        });
        kit.add(new THREE.TorusGeometry(0.27, 0.05, 6, 20).rotateX(PI / 2), '#e4dfd0', 0, 2.02, 0.42);
      });
      // 오른쪽 물가의 발전소
      kit.within([2.9, 0, 2.75], 0, 1, () => {
        kit.box(3, 0.85, 0.85, 0, 0, 0, '#efe8d8');
        kit.box(3.12, 0.08, 0.98, 0, 0.85, 0, '#b58c58');
        panesOf(kit, 9, 1.3, 0.42, 0.43, [0.18, 0.28], '#8a7a5c');
        if (step > 2) rowOf(6, -1.2, 1.2, (x) => jetOf(kit, [x, 0.34, 0.46], [x, 0.15, 1.15], 0.12, 0.05));
      });
      if (step < 3) { hoistOf(kit, 1, 3.7, 2.2, -0.5); return; }
      [[3.5, 4.1], [2.9, 6.6]].forEach(([x, z], i) => pylonOf(kit, x, z, 2.7 - i * 0.2, -0.2));
      [-0.5, 0.5].forEach((d) => { wireOf(kit, [3.2 + d, 0.95, 2.9], [3.5 + d, 2.1, 4.1], 0.15); wireOf(kit, [3.5 + d, 2.1, 4.1], [2.9 + d, 1.95, 6.6], 0.3); });
    },
  },
};
const isGrand = ({ kind }) => Boolean(GRANDS[kind]);
