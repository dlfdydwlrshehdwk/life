// 크게 키운 건물의 모형: 나라마다 다른 아파트, 대장간이 자란 철공소와 공장
//
// 아파트는 그 나라에 실제로 있는, 여럿이 함께 사는 집의 모습이다. 이름은 'flat 나라', 나라 이름이 없는 땅에는 'flat'을 쓴다.
// 크기는 homes.js의 모형과 같다: 사람 키가 1, 바닥이 원점, 문이 +Z. 원래 있던 집터에 그대로 서야 하므로 가운데에서 1.75를 넘지 않게 한다.

// 나라마다 부르는 이름
const FLAT_NAMES = {
  대한민국: '판상형 아파트', 일본: '맨션', 중국: '토루', 우즈베키스탄: '모자이크 아파트', 인도: '파란 집', 이집트: '비둘기탑 아파트', 프랑스: '오스만식 아파트', 페루: '나무 발코니 아파트',
  미국: '벽돌 아파트', 러시아: '첨탑 아파트', 영국: '붉은 벽돌 맨션', 이탈리아: '알록달록 바닷가 집', 호주: '테라스 하우스', 캄보디아: '크메르 아파트', 아랍에미리트: '바람탑 집',
};

const FLOOR = 0.95; // 아파트 한 층의 높이
const BLACK = '#2b2f38';

// 창이 층마다 늘어선 네모난 몸통. front: 앞뒤 창의 자리(x), side: 옆창의 자리(z), size: 창의 [너비, 높이], from: 창을 내기 시작하는 층
function blockOf(kit, { w, d, rows, high = FLOOR, y = 0, x = 0, z = 0, wall, frame, front = [], side = [], size = [0.32, 0.46], from = 0, back = true }) {
  kit.box(w, rows * high, d, x, y, z, wall);
  for (let row = from; row < rows; row += 1) {
    const at = y + row * high + (high - size[1]) * 0.55;
    front.forEach((each) => {
      windowAt(kit, x + each, at, z + d / 2 + 0.01, ...size, frame);
      if (back) windowAt(kit, x + each, at, z - d / 2 - 0.01, ...size, frame, Math.PI);
    });
    side.forEach((each) => [1, -1].forEach((hand) => windowAt(kit, x + hand * (w / 2 + 0.01), at, z + each, ...size, frame, (hand * Math.PI) / 2)));
  }
}
const doorAt = (kit, x, z, color, w = 0.56, h = 0.84) => {
  kit.box(w + 0.14, h + 0.08, 0.1, x, 0, z, '#d3cfc3');
  kit.box(w, h, 0.14, x, 0, z, color);
  kit.ball(0.035, x + w * 0.32, h * 0.5, z + 0.08, '#e8b94a', 5);
};
// 난간이 있는 발코니
function balconyOf(kit, x, y, z, w, deep, floor, rail, bars = 0) {
  kit.box(w, 0.06, deep, x, y, z + deep / 2, floor);
  kit.box(w, 0.04, 0.04, x, y + 0.3, z + deep - 0.02, rail);
  [-1, 1].forEach((hand) => kit.box(0.04, 0.32, 0.04, x + hand * (w / 2 - 0.02), y + 0.02, z + deep - 0.02, rail));
  for (let i = 1; i <= bars; i += 1) kit.box(0.025, 0.28, 0.025, x - w / 2 + (w * i) / (bars + 1), y + 0.04, z + deep - 0.02, rail);
}
// 줄에 넌 빨래
function washingOf(kit, a, b, colors) {
  kit.beam(a, b, 0.018, '#e6d3a4');
  colors.forEach((color, i) => {
    const k = (i + 0.5) / colors.length;
    const [x, y, z] = a.map((v, axis) => mix(v, b[axis], k));
    const long = 0.2 + 0.12 * scatter(i + a[1]);
    kit.box(0.16, long, 0.025, x, y - long, z, color);
  });
}
// 물통: 다리 위의 둥근 통
function tankOf(kit, x, y, z, r, h, color, roof) {
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => kit.box(0.06, 0.36, 0.06, x + a * r * 0.62, y, z + b * r * 0.62, '#5a4a44'));
  kit.tube(r, r, h, x, y + 0.34, z, color, 12);
  [0.12, 0.6].forEach((k) => kit.tube(r + 0.015, r + 0.015, 0.03, x, y + 0.34 + h * k, z, '#5a4a44', 12));
  kit.tube(0.001, r * 1.15, r * 0.7, x, y + 0.34 + h, z, roof, 12);
}
// 획으로 쓴 숫자. 옆벽에 크게 쓴 동 번호에 쓴다.
const STROKES = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd' };
function numberOf(kit, text, size, color) {
  const places = { a: [0, 1, 1], g: [0, 0.5, 1], d: [0, 0, 1], f: [-0.5, 0.5, 0], b: [0.5, 0.5, 0], e: [-0.5, 0, 0], c: [0.5, 0, 0] };
  [...text].forEach((digit, i) => [...STROKES[digit]].forEach((stroke) => {
    const [x, y, flat] = places[stroke];
    const at = (i - (text.length - 1) / 2) * size * 0.95;
    kit.box(flat ? size * 0.62 : size * 0.16, flat ? size * 0.16 : size * 0.62, 0.05, at + x * size * 0.46, y * size - (flat ? size * 0.08 : 0) + (flat ? 0 : size * 0.02), 0, color);
  }));
}
// 동그란 고리 모양 벽이나 지붕. points: [반지름, 높이]를 아래에서 위로
const ringOf = (kit, points, color, around = 28) => kit.add(new THREE.LatheGeometry(points.map(([r, h]) => new THREE.Vector2(r, h)), around), color);
// 톱니바퀴. 앞(+Z)을 본다.
function gearOf(kit, x, y, z, r, color, teeth = 10) {
  kit.add(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.09, 18).rotateX(Math.PI / 2), color, x, y, z);
  for (let i = 0; i < teeth; i += 1) {
    const angle = (i / teeth) * Math.PI * 2;
    kit.add(new THREE.BoxGeometry(r * 0.26, r * 0.36, 0.09).translate(0, r * 0.86, 0).rotateZ(angle), color, x, y, z);
  }
  kit.add(new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.13, 12).rotateX(Math.PI / 2), '#e6d3a4', x, y, z);
}
// 모루. 도구를 만들 때 이 앞에 서므로 대장간과 같은 자리에 둔다.
function anvilOf(kit) {
  kit.tube(0.19, 0.23, 0.42, 0.4, 0, 1.45, '#8a5c34', 9);
  kit.box(0.32, 0.08, 0.2, 0.4, 0.42, 1.45, '#4a5360');
  kit.box(0.17, 0.12, 0.14, 0.4, 0.5, 1.45, '#4a5360');
  kit.box(0.46, 0.15, 0.22, 0.36, 0.61, 1.45, '#5c6676');
  kit.box(0.46, 0.02, 0.22, 0.36, 0.755, 1.45, '#a9b4c0');
  kit.add(new THREE.ConeGeometry(0.09, 0.26, 8).rotateZ(-Math.PI / 2), '#5c6676', 0.71, 0.68, 1.45);
  kit.box(0.3, 0.03, 0.07, 0.34, 0.775, 1.45, LAMP);
}

Object.assign(HOME_MODELS, {
  // 나라 이름이 없는 땅: 소박한 벽돌집
  flat(kit) {
    kit.box(3.1, 0.5, 2, 0, -0.44, 0, '#8d8577');
    blockOf(kit, { w: 2.8, d: 1.7, rows: 4, wall: '#b98a6a', frame: '#f1eadb', front: [-1, 0, 1], side: [0], from: 1 });
    for (let row = 1; row < 4; row += 1) kit.box(2.86, 0.07, 1.76, 0, row * FLOOR, 0, '#d9c4a0');
    [-1, 1].forEach((x) => windowAt(kit, x, 0.3, 0.86, 0.4, 0.44, '#f1eadb'));
    doorAt(kit, 0, 0.86, '#5f4129');
    kit.within([0, 0, 0], 0, 1, () => gable(kit, 3.1, 2.1, 0.8, 3.9, '#8c4a36', '#b98a6a', [2.8, 1.7, 3.7]));
    kit.box(0.34, 0.9, 0.34, -0.8, 4.2, -0.3, '#a5a6a5');
  },
  // 옆벽에 동 번호를 크게 쓴 긴 판 모양. 앞에는 유리를 끼운 베란다가 층층이 있다.
  'flat 대한민국'(kit) {
    const [wall, pale, blue, line] = ['#ece7da', '#dfe5e6', '#4f8fb0', '#c9c3b4'];
    kit.box(3.3, 0.5, 1.9, 0, -0.44, 0, '#a5a6a5');
    blockOf(kit, { w: 2.9, d: 1.2, rows: 5, z: -0.12, wall, frame: '#8b9298', front: [], side: [] });
    for (let row = 0; row < 5; row += 1) {
      const y = row * FLOOR;
      // 베란다: 아래는 벽, 위는 유리
      [-1.08, -0.4, 0.4, 1.08].forEach((x) => {
        if (row === 0 && Math.abs(x) < 0.5) return;
        kit.box(0.62, 0.3, 0.3, x, y + 0.08, 0.58, row % 2 ? pale : wall);
        kit.box(0.58, 0.42, 0.26, x, y + 0.38, 0.58, '#9fc6d6');
        kit.box(0.24, 0.36, 0.28, x + (scatter(row * 4 + x) - 0.5) * 0.26, y + 0.4, 0.58, LAMP);
        kit.box(0.64, 0.05, 0.32, x, y + 0.8, 0.58, line);
        windowAt(kit, x, y + 0.34, -0.73, 0.34, 0.34, '#8b9298', Math.PI);
      });
      if (row) windowAt(kit, 0, y + 0.1, 0.49, 0.14, 0.4, line); // 계단참의 창
    }
    // 1층 현관
    kit.box(0.9, 0.08, 0.6, 0, 0.96, 0.72, blue);
    kit.box(0.62, 0.86, 0.1, 0, 0, 0.5, '#7f8a92');
    kit.box(0.5, 0.74, 0.12, 0, 0.04, 0.5, LAMP);
    [-0.38, 0.38].forEach((x) => kit.box(0.08, 0.96, 0.08, x, 0, 0.96, line));
    // 색 띠와 동 번호
    [1, -1].forEach((hand) => {
      kit.box(0.03, 4.75, 0.2, hand * 1.46, 0, -0.58, blue);
      kit.box(0.03, 0.22, 1.2, hand * 1.46, 2.9, -0.12, blue);
      kit.within([hand * 1.47, 3.5, 0], (hand * Math.PI) / 2, 1, () => numberOf(kit, hand > 0 ? '101' : '102', 0.29, '#23465c'));
    });
    // 옥상: 난간, 옥탑, 세모 지붕 장식
    kit.box(3, 0.16, 1.3, 0, 4.75, -0.12, line);
    [-0.9, 0.9].forEach((x) => {
      kit.box(0.6, 0.5, 0.6, x, 4.88, -0.15, wall);
      kit.within([x, 0, -0.15], 0, 1, () => gable(kit, 0.78, 0.8, 0.32, 5.42, blue, line, [0.6, 0.6, 5.3]));
    });
  },
  // 발코니마다 이불을 널고, 옆에 철계단, 1층에는 자판기가 있다.
  'flat 일본'(kit) {
    const [wall, tile, rail] = ['#dccfb9', '#b98e72', '#f1eee6'];
    kit.box(3.3, 0.5, 2, 0, -0.44, 0, '#9a9a98');
    blockOf(kit, { w: 2.4, d: 1.3, rows: 5, x: -0.2, z: -0.15, wall, frame: '#6f7b8a', side: [] });
    kit.box(0.44, 4.75, 1.32, -0.2, 0, -0.15, tile);
    const cloths = ['#f2a7b4', '#8fb8d8', '#f7f0de', '#a9cf9a', '#f0c65c'];
    for (let row = 0; row < 5; row += 1) {
      const y = row * FLOOR;
      [-0.85, 0.45].forEach((x, i) => {
        windowAt(kit, x, y + 0.12, 0.51, 0.62, 0.62, '#6f7b8a');
        windowAt(kit, x, y + 0.3, -0.81, 0.34, 0.36, '#6f7b8a', Math.PI);
        if (!row) return;
        balconyOf(kit, x, y, 0.5, 1.02, 0.4, '#c9bda6', rail, 6);
        // 난간에 넌 이불
        if (scatter(row * 3 + i * 7) < 0.7) {
          const color = cloths[(row * 2 + i) % 5];
          kit.box(0.42, 0.36, 0.05, x + (i ? 0.16 : -0.14), y + 0.02, 0.92, color);
          kit.box(0.42, 0.04, 0.14, x + (i ? 0.16 : -0.14), y + 0.36, 0.88, color);
        }
      });
    }
    doorAt(kit, -0.2, 0.52, '#7f9aa8', 0.36, 0.8);
    // 바깥 철계단
    for (let row = 0; row < 5; row += 1) {
      const [from, to] = row % 2 ? [-0.7, 0.35] : [0.35, -0.7];
      kit.box(0.42, 0.05, 1.3, 1.24, (row + 1) * FLOOR - 0.05, -0.18, '#7f8a92');
      kit.beam([1.24, row * FLOOR + 0.02, from], [1.24, (row + 1) * FLOOR - 0.03, to], 0.1, '#5f6a72');
      kit.box(0.03, 0.3, 1.3, 1.45, (row + 1) * FLOOR, -0.18, '#9fb0b8');
    }
    [[1.44, 0.45], [1.44, -0.8]].forEach(([x, z]) => kit.box(0.06, 5, 0.06, x, 0, z, '#5f6a72'));
    // 자판기
    [['#d8372a', 0.62], ['#f1eee6', 0.96]].forEach(([color, x]) => {
      kit.box(0.3, 0.7, 0.24, x, 0, 0.92, color);
      kit.box(0.24, 0.3, 0.04, x, 0.32, 1.04, LAMP);
    });
    kit.box(2.5, 0.12, 1.4, -0.2, 4.75, -0.15, '#b7ab96');
    kit.box(0.6, 0.5, 0.6, -0.95, 4.85, -0.3, wall);
    tankOf(kit, 0.4, 4.85, -0.2, 0.3, 0.44, '#cfd8dc', '#b4c0c6');
  },
  // 푸젠의 둥근 흙집. 두꺼운 흙벽 안쪽으로 나무 복도가 둘러 있고 가운데가 마당이다.
  'flat 중국'(kit) {
    const [mud, wood, tile, dark] = ['#cda873', '#8a5c34', '#4a4f55', '#5f4129'];
    const [out, inner, high] = [1.62, 0.98, 3.15];
    kit.tube(1.74, 1.78, 0.5, 0, -0.44, 0, '#8d8577', 28);
    ringOf(kit, [[out + 0.08, 0], [out + 0.05, 0.5]], '#a5a196');
    ringOf(kit, [[out + 0.05, 0.5], [out, high]], mud);
    ringOf(kit, [[inner, high], [inner, 0]], wood);
    kit.tube(inner + 0.02, inner + 0.02, 0.05, 0, 0.04, 0, '#c2b79f', 24);
    // 층마다 도는 안쪽 복도
    [0.8, 1.56, 2.32].forEach((y) => {
      ringOf(kit, [[inner - 0.16, y - 0.05], [inner - 0.16, y + 0.24]], dark);
      ringOf(kit, [[inner - 0.16, y + 0.24], [inner - 0.16, y - 0.05]], dark);
      ringOf(kit, [[inner - 0.16, y], [inner, y - 0.001]].reverse(), '#a9763f');
    });
    for (let i = 0; i < 12; i += 1) {
      const a = i * 0.5236;
      kit.tube(0.035, 0.035, high, Math.sin(a) * (inner - 0.16), 0, Math.cos(a) * (inner - 0.16), dark, 5);
      [0.36, 1.1, 1.86, 2.6].forEach((y) => kit.within([Math.sin(a + 0.26) * (inner - 0.01), y, Math.cos(a + 0.26) * (inner - 0.01)], a + 0.26 + Math.PI, 1, () => kit.box(0.2, 0.28, 0.04, 0, 0, 0, i % 3 ? LAMP : dark)));
    }
    // 바깥 창은 위쪽 두 층에만 있다.
    for (let i = 0; i < 14; i += 1) {
      const a = (i + 0.5) * 0.4488;
      [1.72, 2.48].forEach((y) => windowAt(kit, Math.sin(a) * (out + 0.03), y, Math.cos(a) * (out + 0.03), 0.2, 0.28, dark, a));
    }
    // 기와지붕: 바깥으로 넓게, 안쪽으로 짧게 흘러내린다.
    ringOf(kit, [[out - 0.02, high - 0.02], [out + 0.36, high - 0.14]], dark);
    ringOf(kit, [[out + 0.36, high - 0.14], [out + 0.36, high - 0.08], [1.24, high + 0.52]], tile);
    ringOf(kit, [[1.24, high + 0.52], [inner - 0.3, high + 0.02], [inner - 0.3, high - 0.05]], tile);
    ringOf(kit, [[inner - 0.3, high - 0.05], [inner, high - 0.02]], dark);
    ringOf(kit, [[1.32, high + 0.44], [1.3, high + 0.58], [1.18, high + 0.58], [1.16, high + 0.44]], '#383c42');
    // 대문: 흰 테두리와 붉은 글씨 종이, 등
    kit.archWall(1.06, 1.24, 0.12, 0.62, 0.98, '#f1eadb', dark, 0, 0, out - 0.02);
    [-0.42, 0.42].forEach((x) => kit.box(0.14, 0.78, 0.03, x, 0.16, out + 0.12, '#c8323c'));
    kit.box(0.6, 0.18, 0.05, 0, 1.03, out + 0.12, '#3a2b24');
    [-0.66, 0.66].forEach((x) => {
      kit.ball(0.13, x, 1.02, out + 0.1, '#d8372a', 8);
      kit.tube(0.045, 0.045, 0.28, x, 0.88, out + 0.1, LAMP, 6);
    });
    // 마당 가운데의 사당
    kit.box(0.62, 0.42, 0.5, 0, 0.06, -0.12, '#c2543c');
    kit.within([0, 0, -0.12], 0, 1, () => gable(kit, 0.86, 0.78, 0.28, 0.5, tile, wood, [0.62, 0.5, 0.42]));
  },
  // 타슈켄트의 조립식 아파트. 벽 가득 타일 그림이 있고, 볕을 가리는 창살 발코니가 있다.
  'flat 우즈베키스탄'(kit) {
    const [wall, blue, deep, gold, white] = ['#e6dcc8', '#2f9fae', '#24608f', '#e0a83a', '#f7f3ea'];
    kit.box(3.3, 0.5, 2, 0, -0.44, 0, '#b39b74');
    blockOf(kit, { w: 2.9, d: 1.4, rows: 5, z: -0.12, wall, frame: '#a08a68', side: [] });
    for (let row = 0; row < 5; row += 1) {
      const y = row * FLOOR;
      [-1, 1].forEach((hand) => {
        windowAt(kit, hand * 0.96, y + 0.24, 0.59, 0.56, 0.5, '#a08a68');
        [0.4, 1.02].forEach((x) => windowAt(kit, hand * x, y + 0.3, -0.83, 0.36, 0.42, '#a08a68', Math.PI));
        if (!row) return;
        // 창살을 짠 발코니
        kit.box(0.86, 0.06, 0.36, hand * 0.96, y, 0.74, white);
        kit.box(0.86, 0.05, 0.05, hand * 0.96, y + 0.42, 0.9, white);
        for (let i = 0; i < 5; i += 1) {
          kit.beam([hand * 0.96 - 0.4 + i * 0.16, y + 0.05, 0.9], [hand * 0.96 - 0.24 + i * 0.16, y + 0.42, 0.9], 0.03, white);
          kit.beam([hand * 0.96 - 0.24 + i * 0.16, y + 0.05, 0.9], [hand * 0.96 - 0.4 + i * 0.16, y + 0.42, 0.9], 0.03, white);
        }
      });
    }
    // 가운데를 따라 올라가는 타일 그림
    const tints = [deep, blue, white, gold];
    for (let row = 0; row < 25; row += 1) for (let i = 0; i < 5; i += 1) {
      const far = Math.abs(i - 2) + Math.abs((row % 6) - 3);
      kit.box(0.16, 0.14, 0.05, (i - 2) * 0.17, 1.02 + row * 0.148, 0.6, tints[far % 4]);
    }
    doorAt(kit, 0, 0.6, deep, 0.5, 0.82);
    kit.box(0.9, 0.06, 0.4, 0, 0.94, 0.78, blue);
    // 옆벽 가득한 여덟 모 별
    [1, -1].forEach((hand) => kit.within([hand * 1.46, 2.5, -0.12], (hand * Math.PI) / 2, 1, () => {
      kit.box(1.2, 4.1, 0.03, 0, -2.1, 0, blue);
      [-1.25, 0, 1.25].forEach((y) => [[0.92, 0, deep, 0.02], [0.92, Math.PI / 4, deep, 0.02], [0.56, 0, white, 0.04], [0.56, Math.PI / 4, white, 0.04], [0.28, Math.PI / 4, gold, 0.06]].forEach(([size, turn, color, z]) => kit.add(new THREE.BoxGeometry(size, size, 0.03).rotateZ(turn), color, 0, y, z)));
    }));
    kit.box(3, 0.2, 1.5, 0, 4.75, -0.12, blue);
    kit.box(3.04, 0.06, 1.54, 0, 4.95, -0.12, white);
  },
  // 파란 도시 조드푸르처럼 파란 집을 층층이 쌓았다. 옥상마다 난간이 있고 정자가 얹혔다.
  'flat 인도'(kit) {
    const [blues, white, wood] = [['#4a86c8', '#6aa3dc', '#3d72b4', '#86b8e6'], '#f3f1ea', '#7a4d2b'];
    kit.box(3.3, 0.5, 2.6, 0, -0.44, 0, '#b39b84');
    // [너비, 깊이, 층, 옆, 앞뒤, 아래 끝, 색]
    const cubes = [[1.7, 1.5, 3, -0.66, -0.28, 0, 0], [1.3, 1.7, 2, 0.82, -0.1, 0, 1], [1.2, 1.1, 2, -0.8, -0.4, 3, 2], [1.1, 1.1, 2, 0.62, -0.4, 2, 3], [0.9, 0.8, 1, 0.45, 0.42, 0, 2]];
    cubes.forEach(([w, d, rows, x, z, low, tint]) => {
      const front = w > 1.2 ? [-w * 0.26, w * 0.26] : [0];
      blockOf(kit, { w, d, rows, x, z, y: low * 0.85, high: 0.85, wall: blues[tint], frame: white, front, side: [0], size: [0.26, 0.4], from: low ? 0 : 1 });
      const top = (low + rows) * 0.85;
      kit.box(w + 0.08, 0.07, d + 0.08, x, top - 0.02, z, white);
      [[0, d / 2, w, 0.05], [0, -d / 2, w, 0.05], [w / 2, 0, 0.05, d], [-w / 2, 0, 0.05, d]].forEach(([a, b, wide, deep]) => kit.box(wide, 0.16, deep, x + a, top + 0.04, z + b, blues[(tint + 1) % 4]));
    });
    // 튀어나온 창과 문
    [[-0.66, 1.0], [-0.66, 1.85]].forEach(([x, y]) => {
      kit.box(0.56, 0.52, 0.2, x, y, 0.55, white);
      kit.box(0.36, 0.34, 0.24, x, y + 0.08, 0.56, LAMP);
      kit.spun([[0.3, 0], [0.32, 0.08], [0.16, 0.24], [0.001, 0.32]], x, y + 0.52, 0.54, blues[3], 10, 6);
    });
    doorAt(kit, -0.9, 0.48, wood, 0.5, 0.78);
    doorAt(kit, 0.45, 0.83, '#c97b5c', 0.42, 0.68);
    windowAt(kit, 1.12, 0.26, 0.76, 0.26, 0.36, white);
    // 옥상으로 오르는 계단
    for (let i = 0; i < 6; i += 1) kit.box(0.16, 0.14 * (i + 1), 0.36, 0.98 + i * 0.09 - 0.1, 0, 0.98, i % 2 ? white : blues[1]);
    // 꼭대기 정자와 빨래
    const top = 5 * 0.85;
    for (let i = 0; i < 6; i += 1) kit.tube(0.03, 0.03, 0.46, -0.8 + Math.cos(i * 1.047) * 0.3, top, -0.4 + Math.sin(i * 1.047) * 0.3, white, 5);
    kit.tube(0.4, 0.42, 0.05, -0.8, top + 0.46, -0.4, white, 12);
    kit.spun([[0.34, 0], [0.37, 0.12], [0.24, 0.32], [0.001, 0.48]], -0.8, top + 0.5, -0.4, blues[3], 12, 8);
    washingOf(kit, [0.2, 4 * 0.85 + 0.62, -0.1], [1.1, 4 * 0.85 + 0.62, -0.1], ['#e8455a', '#f0c65c', '#f3f1ea', '#e87f3a']);
    [0.2, 1.1].forEach((x) => kit.box(0.04, 0.64, 0.04, x, 4 * 0.85, -0.1, wood));
  },
  // 카이로: 콘크리트 기둥 사이를 붉은 벽돌로 채우고, 옥상에 나무로 짠 비둘기집을 올렸다.
  'flat 이집트'(kit) {
    const [brick, frame, green, sand] = ['#b8694a', '#c2b6a2', '#3f7a62', '#d9b07a'];
    kit.box(3.2, 0.5, 2.1, 0, -0.44, 0, '#a98a5e');
    blockOf(kit, { w: 2.6, d: 1.5, rows: 5, z: -0.1, wall: brick, frame: '#7a5a42', front: [-0.86, 0, 0.86], side: [-0.1], size: [0.3, 0.44], from: 1 });
    for (let row = 0; row <= 5; row += 1) kit.box(2.7, 0.1, 1.6, 0, row * FLOOR - 0.05, -0.1, frame);
    [-1.3, -0.43, 0.43, 1.3].forEach((x) => [0.67, -0.87].forEach((z) => kit.box(0.12, 4.75, 0.12, x, 0, z, frame)));
    for (let row = 1; row < 5; row += 1) {
      [-0.86, 0.86].forEach((x) => [-1, 1].forEach((hand) => kit.box(0.12, 0.46, 0.04, x + hand * 0.24, row * FLOOR + 0.27, 0.69, green))); // 덧문
      if (row % 2) {
        balconyOf(kit, 0, row * FLOOR, 0.66, 0.8, 0.36, frame, '#5a4a44', 5);
        washingOf(kit, [-0.36, row * FLOOR + 0.3, 1.04], [0.36, row * FLOOR + 0.3, 1.04], ['#f3f1ea', '#3f7fc4', '#e8455a']);
      }
    }
    // 1층 가게와 차양
    doorAt(kit, 0, 0.68, '#6b4c34', 0.5, 0.8);
    [-0.86, 0.86].forEach((x, i) => {
      kit.box(0.6, 0.62, 0.06, x, 0.06, 0.66, LAMP);
      for (let k = 0; k < 6; k += 1) kit.beam([x - 0.3 + k * 0.12, 0.82, 0.68], [x - 0.3 + k * 0.12, 0.64, 1.02], 0.12, k % 2 ? '#f3f1ea' : ['#b8492f', '#2f8f8a'][i]);
    });
    // 비둘기집: 가는 나무로 높이 짠 탑
    [[-0.26, -0.26], [0.26, -0.26], [-0.26, 0.26], [0.26, 0.26]].forEach(([a, b]) => kit.beam([-0.6 + a * 1.3, 4.75, -0.2 + b * 1.3], [-0.6 + a, 6.05, -0.2 + b], 0.06, '#8a5c34'));
    [5.1, 5.45].forEach((y) => kit.box(0.7, 0.05, 0.7, -0.6, y, -0.2, '#a9763f'));
    ['#c8323c', '#f3f1ea', '#3f7a62', '#f0c65c'].forEach((color, i) => kit.box(0.74, 0.13, 0.74, -0.6, 5.66 + i * 0.13, -0.2, color));
    kit.box(0.84, 0.05, 0.84, -0.6, 6.18, -0.2, '#8a5c34');
    [[-0.8, 6.23, 0.05], [-0.42, 6.23, -0.3], [-0.2, 4.8, 0.3]].forEach(([x, y, z]) => {
      kit.ball(0.07, x, y + 0.07, z, '#f3f1ea', 6);
      kit.ball(0.04, x, y + 0.14, z + 0.06, '#c9d0d8', 5);
    });
    kit.box(0.7, 0.5, 0.6, 0.72, 4.75, -0.4, sand);
    kit.add(new THREE.SphereGeometry(0.24, 10, 5, 0, Math.PI * 2, 0, 1.1).rotateX(2.2), '#d3d6d9', 0.2, 5.0, 0.2);
  },
  // 파리의 돌집: 2층과 꼭대기 층을 두르는 쇠 난간, 아연 지붕, 줄지은 굴뚝
  'flat 프랑스'(kit) {
    const [stone, pale, zinc] = ['#e8dcc0', '#f5eedd', '#6f7f92'];
    kit.box(3.2, 0.5, 2.2, 0, -0.44, 0, '#a5a196');
    blockOf(kit, { w: 2.8, d: 1.7, rows: 4, wall: stone, frame: pale, front: [-1.05, -0.35, 0.35, 1.05], side: [-0.4, 0.4], size: [0.28, 0.6], from: 1 });
    [1, 2, 3, 4].forEach((row) => kit.box(2.88, 0.07, 1.78, 0, row * FLOOR - 0.04, 0, pale));
    for (let row = 1; row < 4; row += 1) [-1.05, -0.35, 0.35, 1.05].forEach((x) => {
      kit.box(0.42, 0.07, 0.1, x, row * FLOOR + 0.84, 0.87, pale);
      if (row === 2) balconyOf(kit, x, row * FLOOR + 0.04, 0.85, 0.44, 0.12, pale, BLACK, 4);
    });
    [1, 3].forEach((row) => balconyOf(kit, 0, row * FLOOR + 0.02, 0.85, 2.8, 0.22, pale, BLACK, 24));
    // 1층 가게: 아치 창과 차양
    [-1.02, 1.02].forEach((x) => {
      kit.box(0.62, 0.68, 0.08, x, 0.04, 0.85, '#2f4a3f');
      kit.box(0.5, 0.52, 0.12, x, 0.1, 0.85, LAMP);
      kit.beam([x, 0.84, 0.9], [x, 0.66, 1.24], 0.02, BLACK);
      for (let i = 0; i < 5; i += 1) kit.beam([x - 0.28 + i * 0.14, 0.84, 0.88], [x - 0.28 + i * 0.14, 0.66, 1.24], 0.14, i % 2 ? pale : '#c8323c');
    });
    doorAt(kit, 0, 0.86, '#2f5f7c', 0.5, 0.8);
    // 꺾인 아연 지붕과 다락창
    const top = 4 * FLOOR;
    prism(kit, [[1, top], [0.72, top + 0.82], [0, top + 1.08], [-0.72, top + 0.82], [-1, top]], 1.4, (i) => (i < 0 ? zinc : ['#7a8a9d', '#8b9bab', '#8b9bab', '#7a8a9d', pale][i]));
    [-0.9, 0, 0.9].forEach((x) => {
      windowAt(kit, x, top + 0.2, 0.94, 0.28, 0.4, pale);
      kit.box(0.44, 0.07, 0.36, x, top + 0.68, 0.84, zinc);
      kit.box(0.4, 0.5, 0.28, x, top + 0.16, 0.78, pale);
    });
    [-1.18, 1.18].forEach((x) => {
      kit.box(0.3, 0.66, 0.9, x, top + 0.7, 0, stone);
      [-0.3, -0.1, 0.1, 0.3].forEach((z) => kit.tube(0.05, 0.06, 0.2, x, top + 1.36, z, '#b8694a', 7));
    });
  },
  // 리마: 노란 벽에 짙은 나무로 짠 상자 발코니가 층마다 튀어나왔다.
  'flat 페루'(kit) {
    const [wall, wood, white, dark] = ['#e6b245', '#7a4527', '#f5eedd', '#4d2c1a'];
    kit.box(3.3, 0.5, 2.2, 0, -0.44, 0, '#857d70');
    blockOf(kit, { w: 2.8, d: 1.5, rows: 4, high: 1.05, z: -0.12, wall, frame: white, front: [], side: [-0.12], size: [0.34, 0.56] });
    [1, 2, 3, 4].forEach((row) => kit.box(2.88, 0.08, 1.58, 0, row * 1.05 - 0.05, -0.12, white));
    [-1.36, 1.36].forEach((x) => [0.6, -0.84].forEach((z) => kit.box(0.14, 4.2, 0.12, x, 0, z, white)));
    for (let row = 1; row < 4; row += 1) {
      const y = row * 1.05;
      [-0.78, 0.78].forEach((x) => {
        // 나무로 짠 상자 발코니
        kit.box(0.94, 0.8, 0.4, x, y + 0.02, 0.78, wood);
        kit.box(1, 0.07, 0.46, x, y - 0.02, 0.78, dark);
        kit.box(1.02, 0.08, 0.5, x, y + 0.8, 0.78, dark);
        [-0.3, 0, 0.3].forEach((at) => {
          kit.box(0.22, 0.3, 0.03, x + at, y + 0.42, 0.98, LAMP);
          kit.box(0.22, 0.22, 0.03, x + at, y + 0.12, 0.98, '#93562f');
        });
        [-0.45, -0.15, 0.15, 0.45].forEach((at) => kit.box(0.05, 0.74, 0.04, x + at, y + 0.05, 0.99, dark));
        [-0.36, 0.36].forEach((at) => kit.beam([x + at, y - 0.24, 0.64], [x + at, y, 0.92], 0.06, dark));
      });
      windowAt(kit, 0, y + 0.18, 0.64, 0.26, 0.6, white);
      [-0.8, 0, 0.8].forEach((x) => windowAt(kit, x, y + 0.26, -0.88, 0.34, 0.5, white, Math.PI));
    }
    // 돌로 깎은 대문
    kit.archWall(0.98, 1.02, 0.16, 0.6, 0.88, white, dark, 0, 0, 0.6);
    [-0.56, 0.56].forEach((x) => kit.tube(0.06, 0.07, 1, x, 0, 0.8, white, 8));
    [-1, 1].forEach((x) => windowAt(kit, x, 0.26, 0.64, 0.36, 0.5, dark));
    // 지붕 난간과 꼭대기 장식
    kit.box(2.9, 0.08, 1.6, 0, 4.2, -0.12, white);
    for (let i = 0; i < 13; i += 1) kit.tube(0.035, 0.045, 0.2, (i - 6) * 0.225, 4.28, 0.62, white, 6);
    kit.box(2.9, 0.06, 0.1, 0, 4.48, 0.62, white);
    kit.spun([[0.42, 0], [0.4, 0.2], [0.2, 0.42], [0.001, 0.5]], 0, 4.28, -0.3, wall, 12, 8);
    ['#c8323c', '#f5eedd', '#c8323c'].forEach((color, i) => kit.box(0.14, 0.24, 0.02, 0.6 + i * 0.14, 4.92, -0.3, color));
    kit.box(0.04, 0.9, 0.04, 0.5, 4.28, -0.3, dark);
  },
  // 뉴욕: 붉은 벽돌 앞면에 쇠로 된 비상계단, 옥상에 나무 물탱크
  'flat 미국'(kit) {
    const [brick, stone, dark] = ['#a2503c', '#d3bf98', '#6e3428'];
    kit.box(3.2, 0.5, 2.2, 0, -0.44, 0, '#8d8577');
    blockOf(kit, { w: 2.7, d: 1.6, rows: 5, z: -0.15, wall: brick, frame: stone, front: [-0.98, -0.33, 0.33, 0.98], side: [-0.15], size: [0.28, 0.48], from: 1 });
    for (let row = 1; row < 5; row += 1) [-0.98, -0.33, 0.33, 0.98].forEach((x) => kit.box(0.42, 0.08, 0.08, x, row * FLOOR + 0.82, 0.67, stone));
    kit.box(2.76, 0.94, 1.66, 0, 0, -0.15, '#b98a6a');
    [-0.92, 0.92].forEach((x) => windowAt(kit, x, 0.26, 0.69, 0.5, 0.46, dark));
    // 문 앞 계단
    [0, 1, 2].forEach((i) => kit.box(0.76, 0.08 * (3 - i), 0.16, 0, 0, 0.78 + i * 0.16, stone));
    kit.box(0.5, 0.78, 0.12, 0, 0.16, 0.68, '#2f4a3f');
    kit.box(0.74, 0.1, 0.2, 0, 0.96, 0.72, stone);
    // 비상계단
    for (let row = 1; row < 5; row += 1) {
      const y = row * FLOOR + 0.1;
      kit.box(1.5, 0.04, 0.34, 0.1, y, 0.84, BLACK);
      kit.box(1.5, 0.035, 0.035, 0.1, y + 0.3, 1, BLACK);
      for (let i = 0; i < 8; i += 1) kit.box(0.02, 0.3, 0.02, -0.63 + i * 0.208, y, 1, BLACK);
      if (row < 4) kit.beam([row % 2 ? -0.5 : 0.7, y + 0.02, 0.9], [row % 2 ? 0.62 : -0.42, y + FLOOR, 0.9], 0.07, BLACK);
    }
    kit.beam([-0.5, 0.34, 0.92], [-0.5, FLOOR + 0.12, 0.92], 0.05, BLACK);
    // 처마 장식과 물탱크
    kit.box(2.9, 0.16, 1.8, 0, 4.75, -0.12, stone);
    for (let i = 0; i < 9; i += 1) kit.box(0.1, 0.14, 0.12, (i - 4) * 0.32, 4.62, 0.72, stone);
    kit.box(0.5, 0.5, 0.5, -0.86, 4.88, -0.4, brick);
    tankOf(kit, 0.62, 4.88, -0.3, 0.4, 0.66, '#9c6b38', '#6b4c34');
  },
  // 모스크바: 가운데로 갈수록 높아지고 꼭대기에 별을 단 첨탑이 선다.
  'flat 러시아'(kit) {
    const [wall, white, roof] = ['#e3c793', '#f7f0de', '#8a5a48'];
    kit.box(3.3, 0.5, 2.3, 0, -0.44, 0, '#8d8577');
    const tiers = [[2.9, 1.7, 3, 0, [-1.1, -0.66, 0.66, 1.1], [-0.4, 0.4]], [1.76, 1.36, 2, 3, [-0.56, 0, 0.56], [0]], [0.98, 0.98, 1, 5, [0], [0]]];
    tiers.forEach(([w, d, rows, low, front, side]) => {
      blockOf(kit, { w, d, rows, y: low * 0.88, high: 0.88, z: -0.08, wall, frame: white, front, side, size: [0.24, 0.46] });
      const top = (low + rows) * 0.88;
      kit.box(w + 0.12, 0.1, d + 0.12, 0, top - 0.02, -0.08, white);
      // 귀퉁이마다 뾰족한 장식
      [-1, 1].forEach((a) => [-1, 1].forEach((b) => {
        kit.box(0.16, 0.2, 0.16, a * (w / 2 - 0.1), top + 0.06, -0.08 + b * (d / 2 - 0.1), white);
        kit.tube(0.001, 0.1, 0.26, a * (w / 2 - 0.1), top + 0.26, -0.08 + b * (d / 2 - 0.1), roof, 6);
      }));
    });
    // 가운데 튀어나온 앞면과 문
    kit.box(0.92, 2.64, 0.2, 0, 0, 0.82, white);
    [1, 2].forEach((row) => [-0.2, 0.2].forEach((x) => windowAt(kit, x, row * 0.88 + 0.22, 0.93, 0.22, 0.46, wall)));
    kit.archWall(0.7, 0.86, 0.08, 0.44, 0.74, white, '#5f4129', 0, 0, 0.92);
    // 첨탑
    kit.tube(0.34, 0.44, 0.4, 0, 5.32, -0.08, white, 8);
    kit.tube(0.02, 0.3, 1.1, 0, 5.72, -0.08, roof, 8);
    [0, Math.PI / 5].forEach((turn) => kit.add(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 5).rotateX(Math.PI / 2).rotateZ(turn), '#d8372a', 0, 6.9, -0.08));
  },
  // 런던: 흰 띠를 두른 붉은 벽돌, 내민창, 굴뚝마다 줄지은 작은 연통
  'flat 영국'(kit) {
    const [brick, white, slate] = ['#ab4a37', '#f3efe6', '#4f5a66'];
    kit.box(3.2, 0.5, 2.3, 0, -0.44, 0, '#8d8577');
    blockOf(kit, { w: 2.8, d: 1.5, rows: 4, z: -0.15, wall: brick, frame: white, front: [0], side: [-0.15], size: [0.3, 0.52], from: 1 });
    [1, 2, 3, 4].forEach((row) => kit.box(2.86, 0.09, 1.56, 0, row * FLOOR - 0.05, -0.15, white));
    kit.box(2.84, 0.86, 1.54, 0, 0, -0.15, '#e8e0cf');
    // 아래에서 위까지 이어진 내민창
    [-0.92, 0.92].forEach((x) => {
      kit.tube(0.44, 0.44, 4 * FLOOR + 0.1, x, 0, 0.62, brick, 8, Math.PI / 8);
      for (let row = 0; row < 4; row += 1) {
        kit.tube(0.46, 0.46, 0.12, x, row * FLOOR + 0.84, 0.62, white, 8, Math.PI / 8);
        [0, 0.785, -0.785].forEach((turn) => windowAt(kit, x + Math.sin(turn) * 0.41, row * FLOOR + 0.22, 0.62 + Math.cos(turn) * 0.41, 0.2, 0.52, white, turn));
      }
      kit.tube(0.001, 0.5, 0.42, x, 4 * FLOOR + 0.1, 0.62, slate, 8, Math.PI / 8);
      [-0.8, 0.8].forEach((back) => windowAt(kit, back, 0.3, -0.92, 0.3, 0.44, white, Math.PI));
    });
    for (let row = 1; row < 4; row += 1) [-0.9, 0.9].forEach((x) => windowAt(kit, x, row * FLOOR + 0.22, -0.92, 0.3, 0.52, white, Math.PI));
    // 검은 문과 계단, 쇠 난간
    [0, 1].forEach((i) => kit.box(0.7, 0.08 * (2 - i), 0.18, 0, 0, 0.72 + i * 0.18, white));
    kit.box(0.46, 0.76, 0.12, 0, 0.12, 0.62, BLACK);
    kit.box(0.46, 0.14, 0.13, 0, 0.88, 0.62, LAMP);
    [-0.32, 0.32].forEach((x) => kit.tube(0.05, 0.06, 0.9, x, 0.08, 0.76, white, 8));
    kit.box(0.84, 0.1, 0.3, 0, 0.98, 0.74, white);
    kit.within([0, 0, -0.15], 0, 1, () => gable(kit, 2.96, 1.86, 0.82, 3.86, slate, brick, [2.8, 1.5, 3.7]));
    [-1.1, 0, 1.1].forEach((x) => {
      kit.box(0.4, 0.96, 0.34, x, 4.2, -0.3, brick);
      kit.box(0.46, 0.08, 0.4, x, 5.12, -0.3, white);
      [-0.12, 0, 0.12].forEach((at) => kit.tube(0.04, 0.05, 0.2, x + at, 5.2, -0.3, '#c98a5c', 7));
    });
  },
  // 친퀘테레: 좁고 높은 집들이 색색으로 어깨를 맞대고 섰다. 초록 덧문과 빨래
  'flat 이탈리아'(kit) {
    const [green, tile] = ['#3f7a62', '#c2694a'];
    kit.box(3.3, 0.5, 2.1, 0, -0.44, 0, '#a5a196');
    // [너비, 층, 옆, 앞뒤, 벽 색]
    const homes = [[0.8, 4, -1.12, 0.02, '#e8927c'], [0.72, 5, -0.36, -0.16, '#f0c65c'], [0.8, 4, 0.4, 0.06, '#e6b0a0'], [0.7, 5, 1.15, -0.14, '#d9794f']];
    homes.forEach(([w, rows, x, z, wall], i) => {
      blockOf(kit, { w, d: 1.4, rows, x, z, wall, frame: '#f5eedd', front: [0], side: i % 3 ? [] : [0], size: [0.24, 0.44], from: 1 });
      for (let row = 1; row < rows; row += 1) [-1, 1].forEach((hand) => kit.box(0.11, 0.48, 0.04, x + hand * 0.2, row * FLOOR + 0.26, z + 0.73, green));
      const top = rows * FLOOR;
      kit.within([x, 0, z], 0, 1, () => gable(kit, w + 0.14, 1.66, 0.36, top + 0.08, tile, wall, [w, 1.4, top - 0.06]));
      if (i % 2) doorAt(kit, x, z + 0.71, green, 0.36, 0.72);
      else kit.archWall(w - 0.1, 0.9, 0.05, 0.42, 0.74, '#f5eedd', '#5f4129', x, 0, z + 0.7);
    });
    [[-0.36, 2, '#f0c65c'], [0.4, 1, 0], [0.4, 3, 0]].forEach(([x, row]) => balconyOf(kit, x, row * FLOOR + 0.06, x < 0 ? 0.54 : 0.76, 0.58, 0.24, '#d3cfc3', BLACK, 5));
    washingOf(kit, [-1.4, 2.72, 0.86], [-0.1, 2.9, 0.72], ['#f3f1ea', '#e8455a', '#3f7fc4', '#f3f1ea', '#f0c65c']);
    washingOf(kit, [0.1, 1.86, 1.02], [1.4, 1.98, 0.74], ['#a9cf9a', '#f3f1ea', '#e8927c', '#8fb8d8']);
    kit.box(0.2, 0.5, 0.2, -0.36, 5, -0.3, '#d3cfc3');
    // 화분
    [[-1.4, 0.92], [-0.78, 0.92], [0.78, 0.96]].forEach(([x, z]) => {
      kit.tube(0.1, 0.07, 0.14, x, 0, z, '#a8542f', 8);
      kit.ball(0.12, x, 0.22, z, '#5fa050', 6);
    });
  },
  // 시드니: 층마다 레이스처럼 짠 쇠 난간과 둥근 양철 차양
  'flat 호주'(kit) {
    const [wall, lace, tin, sand] = ['#d9b59a', '#f6f3ea', '#7f9aa0', '#c98f6a'];
    kit.box(3.3, 0.5, 2.3, 0, -0.44, 0, '#a98a6e');
    blockOf(kit, { w: 2.8, d: 1.4, rows: 3, high: 1.12, z: -0.24, wall, frame: lace, front: [-1.02, -0.34, 0.34, 1.02], side: [-0.24], size: [0.28, 0.66] });
    [-1.4, 0, 1.4].forEach((x) => kit.box(0.12, 3.9, 1.5, x, 0, -0.22, sand)); // 집과 집 사이의 벽
    for (let row = 0; row < 3; row += 1) {
      const y = row * 1.12;
      kit.box(2.8, 0.06, 0.62, 0, y, 0.76, '#b98a6a');
      [-1.32, -0.68, 0, 0.68, 1.32].forEach((x) => kit.tube(0.035, 0.035, 1.08, x, y, 1.02, lace, 6));
      if (row) for (let i = 0; i < 19; i += 1) kit.box(0.045, 0.3, 0.025, (i - 9) * 0.145, y + 0.06, 1.02, lace);
      if (row) kit.box(2.7, 0.04, 0.04, 0, y + 0.36, 1.02, lace);
      for (let i = 0; i < 14; i += 1) kit.add(new THREE.BoxGeometry(0.15, 0.15, 0.025).rotateZ(Math.PI / 4), lace, (i - 6.5) * 0.2, y + 1.0, 1.02);
    }
    // 둥근 차양
    prism(kit, [[1.16, 3.36], [1.1, 3.5], [0.82, 3.62], [0.46, 3.66], [0.46, 3.36]], 1.42, (i) => (i < 0 ? tin : ['#8fa9ae', tin, '#93adb2', tin, '#6d868c'][i]));
    // 지붕 앞의 장식벽과 굴뚝
    kit.box(2.92, 0.5, 0.14, 0, 3.4, 0.44, wall);
    kit.box(3, 0.08, 0.2, 0, 3.9, 0.44, lace);
    [-0.7, 0.7].forEach((x) => {
      kit.add(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), wall, x, 3.96, 0.44);
      kit.ball(0.08, x, 4.36, 0.44, lace, 7);
    });
    [-1.4, 0, 1.4].forEach((x) => kit.ball(0.1, x, 4.06, 0.44, lace, 7));
    kit.within([0, 0, -0.3], 0, 1, () => gable(kit, 2.9, 1.5, 0.4, 3.44, tin, wall, [2.8, 1.3, 3.3]));
    [-0.7, 0.7].forEach((x) => kit.box(0.34, 0.7, 0.3, x, 3.6, -0.5, sand));
    [-0.7, 0.7].forEach((x) => kit.box(0.4, 0.06, 0.18, x, 0, 1.18, '#d3cfc3'));
  },
  // 프놈펜: 노란 벽에 트인 1층, 처마 끝이 뿔처럼 솟은 겹지붕
  'flat 캄보디아'(kit) {
    const [wall, white, tile, gold, wood] = ['#e8c76a', '#f7f0de', '#c8553d', '#e0a83a', '#6b4c34'];
    kit.box(3.3, 0.5, 2.3, 0, -0.44, 0, '#b39b74');
    // 1층은 기둥만 있는 그늘
    [-1.24, -0.42, 0.42, 1.24].forEach((x) => [0.68, -0.7].forEach((z) => kit.box(0.16, 0.95, 0.16, x, 0, z, white)));
    kit.box(1.5, 0.95, 0.9, 0, 0, -0.3, wall);
    doorAt(kit, 0, 0.17, wood, 0.5, 0.78);
    blockOf(kit, { w: 2.7, d: 1.56, rows: 3, y: FLOOR, z: 0, wall, frame: white, front: [-0.88, 0, 0.88], side: [0], size: [0.36, 0.54] });
    for (let row = 1; row < 4; row += 1) {
      kit.box(2.8, 0.09, 1.66, 0, row * FLOOR - 0.04, 0, white);
      balconyOf(kit, 0, row * FLOOR + 0.03, 0.78, 2.6, 0.32, white, white, 15);
      if (row % 2) [-1.1, 0.42].forEach((x, i) => kit.box(0.3, 0.26, 0.03, x, row * FLOOR + 0.08, 1.11, ['#c8323c', '#3f7fc4'][i]));
    }
    // 겹지붕과 뿔처럼 솟은 끝
    const top = 4 * FLOOR;
    [[3.2, 2.1, 0.72, 0], [2.3, 1.5, 0.8, 0.5], [1.3, 0.96, 0.84, 1.08]].forEach(([w, d, h, up]) => {
      gable(kit, w, d, h, top + 0.06 + up, tile, gold, [w - 0.3, d - 0.4, top - 0.06 + up]);
      [-1, 1].forEach((hand) => {
        kit.beam([hand * (w / 2 - 0.04), top + h + up, 0], [hand * (w / 2 + 0.2), top + h + 0.34 + up, 0], 0.08, gold);
        [-1, 1].forEach((side) => kit.beam([hand * (w / 2 - 0.04), top + 0.06 + up, side * (d / 2 - 0.03)], [hand * (w / 2 + 0.12), top + 0.24 + up, side * (d / 2 + 0.06)], 0.06, gold));
      });
    });
    kit.tube(0.012, 0.1, 0.7, 0, top + 1.96, 0, gold, 8);
  },
  // 두바이의 옛 마을: 모랫빛 벽 위로 바람을 받아 집을 식히는 탑이 솟았다.
  'flat 아랍에미리트'(kit) {
    const [sand, pale, wood, dark] = ['#dcbd8d', '#f1e4c8', '#7a5330', '#8a6a48'];
    kit.box(3.3, 0.5, 2.4, 0, -0.44, 0, '#c2a676');
    blockOf(kit, { w: 2.8, d: 1.8, rows: 3, wall: sand, frame: pale, front: [-1, 1], side: [-0.45, 0.45], size: [0.3, 0.5], from: 1 });
    blockOf(kit, { w: 1.5, d: 1.3, rows: 1, y: 3 * FLOOR, x: 0.5, z: -0.16, wall: sand, frame: pale, front: [-0.36, 0.36], side: [0], size: [0.28, 0.48] });
    // 톱니 난간
    [[3 * FLOOR, 2.8, 1.8, 0, 0], [4 * FLOOR, 1.5, 1.3, 0.5, -0.16]].forEach(([y, w, d, x, z]) => {
      kit.box(w + 0.06, 0.08, d + 0.06, x, y - 0.02, z, pale);
      const many = Math.round(w / 0.28);
      for (let i = 0; i < many; i += 1) [-1, 1].forEach((side) => kit.box(0.15, 0.16, 0.07, x - w / 2 + (w * (i + 0.5)) / many, y + 0.05, z + side * (d / 2 - 0.03), sand));
      const deep = Math.round(d / 0.28);
      for (let i = 0; i < deep; i += 1) [-1, 1].forEach((side) => kit.box(0.07, 0.16, 0.15, x + side * (w / 2 - 0.03), y + 0.05, z - d / 2 + (d * (i + 0.5)) / deep, sand));
    });
    // 흰 석고를 뚫어 만든 가운데 창과 문
    kit.box(0.94, 1.7, 0.08, 0, 1.02, 0.9, pale);
    for (let row = 0; row < 6; row += 1) for (let i = 0; i < 3; i += 1) kit.add(new THREE.BoxGeometry(0.17, 0.17, 0.05).rotateZ(Math.PI / 4), (row + i) % 2 ? LAMP : dark, (i - 1) * 0.27, 1.2 + row * 0.26, 0.93);
    kit.archWall(0.94, 0.96, 0.1, 0.56, 0.82, pale, wood, 0, 0, 0.88);
    [-1, 1].forEach((x) => windowAt(kit, x, 0.28, 0.91, 0.3, 0.4, pale));
    // 바람탑: 네 면에 길게 트인 틈, 벽에서 튀어나온 나무 막대
    [[-0.9, -0.36, 3 * FLOOR, 2.3], [0.92, 0.1, 4 * FLOOR, 1.5]].forEach(([x, z, y, h]) => {
      kit.box(0.72, h, 0.72, x, y, z, sand);
      [0, 1, 2, 3].forEach((turn) => kit.within([x, y, z], (turn * Math.PI) / 2, 1, () => {
        [-0.2, 0, 0.2].forEach((at) => kit.box(0.11, h * 0.52, 0.04, at, h * 0.38, 0.35, dark));
        kit.box(0.66, 0.05, 0.06, 0, h * 0.64, 0.36, pale);
      }));
      [0.3, 0.68].forEach((k) => [-0.2, 0.2].forEach((at) => {
        kit.beam([x - 0.52, y + h * k, z + at], [x + 0.52, y + h * k, z + at], 0.05, wood);
        kit.beam([x + at, y + h * k + 0.06, z - 0.52], [x + at, y + h * k + 0.06, z + 0.52], 0.05, wood);
      }));
      kit.box(0.82, 0.1, 0.82, x, y + h, z, pale);
      [-1, 1].forEach((a) => [-1, 1].forEach((b) => kit.box(0.14, 0.16, 0.14, x + a * 0.33, y + h + 0.1, z + b * 0.33, pale)));
    });
  },
  // 철공소: 벽돌 벽에 큰 창, 물레 대신 큰 바퀴로 돌리는 망치. 앞마당의 모루는 대장간 때와 같다.
  smithy(kit) {
    const [brick, dark, wood, iron] = ['#a9614a', '#5a4a44', '#8a5c34', '#4a5360'];
    kit.box(3.4, 0.5, 2.7, 0, -0.44, -0.1, '#77797b');
    kit.box(2.9, 1.7, 0.2, 0, 0, -1.24, brick);
    kit.box(0.2, 1.7, 1.9, -1.36, 0, -0.3, brick);
    kit.box(0.2, 1.7, 1.9, 1.36, 0, -0.3, brick);
    for (let row = 0; row < 5; row += 1) {
      kit.box(2.94, 0.03, 0.24, 0, 0.28 + row * 0.32, -1.24, '#c98a6e');
      [-1.36, 1.36].forEach((x) => kit.box(0.24, 0.03, 1.94, x, 0.28 + row * 0.32, -0.3, '#c98a6e'));
    }
    [1, -1].forEach((hand) => windowAt(kit, hand * 1.47, 0.6, -0.3, 0.9, 0.62, iron, (hand * Math.PI) / 2));
    [-0.7, 0.7].forEach((x) => windowAt(kit, x, 0.66, -1.35, 0.62, 0.56, iron, Math.PI));
    [-1.36, 1.36].forEach((x) => kit.box(0.24, 1.76, 0.24, x, 0, 0.62, '#c0beb6'));
    kit.box(2.96, 0.2, 0.2, 0, 1.64, 0.62, iron);
    // 볕이 드는 지붕창을 얹은 지붕
    gable(kit, 3.3, 3, 0.9, 1.8, '#5d6876', brick, [2.9, 2.2, 1.64]);
    kit.box(1.7, 0.4, 0.62, 0, 2.5, 0, LAMP);
    [-0.86, -0.43, 0, 0.43, 0.86].forEach((x) => kit.box(0.07, 0.42, 0.66, x, 2.5, 0, iron));
    kit.within([0, 0, 0], 0, 1, () => gable(kit, 1.95, 0.9, 0.24, 2.92, '#5d6876', iron, [1.76, 0.62, 2.86]));
    // 화덕과 굴뚝 두 개
    kit.box(1.02, 0.84, 0.8, -0.72, 0.05, -0.74, '#8a8b8c');
    kit.box(0.8, 0.07, 0.6, -0.72, 0.9, -0.7, '#ff8a2e');
    [[-0.92, -0.76, 0.13], [-0.66, -0.6, 0.15], [-0.5, -0.8, 0.12]].forEach(([x, z, r], i) => kit.add(new THREE.OctahedronGeometry(r, 0), LAMP, x, 1.0, z, i));
    [[-0.92, 3.7], [-0.46, 3.4]].forEach(([x, top]) => {
      kit.box(0.36, top - 1.5, 0.36, x, 1.5, -0.86, brick);
      kit.box(0.46, 0.12, 0.46, x, top, -0.86, '#c0beb6');
    });
    // 큰 바퀴로 들어 올렸다 떨구는 망치
    gearOf(kit, 0.98, 0.86, -0.72, 0.46, iron);
    kit.box(0.1, 1.2, 0.1, 0.5, 0.05, -0.86, wood);
    kit.beam([0.98, 0.92, -0.5], [0.24, 1.08, -0.3], 0.09, wood);
    kit.box(0.24, 0.3, 0.24, 0.24, 0.86, -0.3, iron);
    kit.box(0.4, 0.42, 0.36, 0.24, 0.05, -0.3, '#7f8082');
    kit.box(0.26, 0.06, 0.14, 0.24, 0.47, -0.3, LAMP);
    // 앞에 건 톱니바퀴 간판
    gearOf(kit, 0, 1.76, 0.76, 0.24, '#e0a83a', 8);
    anvilOf(kit);
    // 쇠막대를 세워둔 틀
    kit.box(0.7, 0.07, 0.3, -1.05, 0.02, 1.3, wood);
    [-1.3, -1.12, -0.96, -0.8].forEach((x, i) => kit.beam([x, 0.05, 1.36], [x + 0.03, 0.82 + (i % 2) * 0.16, 1.18], 0.05, i % 2 ? '#8d9cb0' : iron));
    kit.box(0.7, 0.06, 0.06, -1.05, 0.5, 1.22, dark);
  },
  // 공장: 톱니 지붕과 높은 굴뚝. 왼쪽 앞에서 벽돌을 찍고, 모루는 그대로 앞마당에 있다.
  factory(kit) {
    const [brick, band, iron, dark] = ['#a2503c', '#d3bf98', '#4a5360', '#5a4a44'];
    kit.box(3.6, 0.5, 3, 0, -0.44, 0, '#77797b');
    kit.box(3.1, 1.8, 1.9, 0, 0, -0.42, brick);
    [0.62, 1.7].forEach((y) => kit.box(3.16, 0.09, 1.96, 0, y, -0.42, band));
    [-1.55, -0.78, 0, 0.78, 1.55].forEach((x) => [0.54, -1.38].forEach((z) => kit.box(0.14, 1.84, 0.08, x, 0, z, '#8c4433')));
    // 큰 창
    [-1.16, 1.16].forEach((x) => windowAt(kit, x, 0.78, 0.55, 0.5, 0.72, iron));
    windowAt(kit, -0.39, 0.78, 0.55, 0.46, 0.72, iron);
    [-1.16, -0.39, 0.39, 1.16].forEach((x) => windowAt(kit, x, 0.78, -1.39, 0.5, 0.72, iron, Math.PI));
    [1, -1].forEach((hand) => [-0.9, 0.04].forEach((z) => windowAt(kit, hand * 1.57, 0.78, z, 0.6, 0.72, iron, (hand * Math.PI) / 2)));
    // 톱니 지붕: 가파른 쪽은 유리
    [-1.04, 0, 1.04].forEach((x) => {
      kit.within([x, 0, -0.42], Math.PI / 2, 1, () => prism(kit, [[0.52, 1.8], [0.52, 1.86], [-0.5, 2.62], [-0.52, 2.62], [-0.52, 1.8]], 0.99, (i) => (i < 0 ? brick : [iron, '#5d6876', iron, LAMP, brick][i])));
      [-0.8, -0.27, 0.27, 0.8].forEach((z) => kit.box(0.06, 0.8, 0.06, x - 0.52, 1.82, -0.42 + z, iron));
      kit.box(0.08, 0.06, 2, x - 0.52, 2.6, -0.42, iron);
    });
    // 높은 굴뚝과 낮은 굴뚝
    kit.tube(0.2, 0.32, 4.7, 1.2, 0.2, -1.1, brick, 12);
    [3, 3.9, 4.8].forEach((y) => kit.tube(0.3 - y * 0.018, 0.31 - y * 0.018, 0.12, 1.2, y, -1.1, band, 12));
    kit.tube(0.15, 0.2, 3.4, 0.7, 0.2, -1.12, '#8c4433', 10);
    kit.tube(0.18, 0.18, 0.1, 0.7, 3.56, -1.12, band, 10);
    // 큰 문과 톱니바퀴 간판
    kit.box(0.84, 1.24, 0.1, 0.4, 0, 0.55, dark);
    kit.box(0.7, 1.12, 0.12, 0.4, 0.02, 0.55, '#ff8a2e');
    [0.2, 0.6].forEach((x) => kit.box(0.05, 1.12, 0.14, x, 0.02, 0.55, iron));
    gearOf(kit, 0.4, 1.62, 0.66, 0.3, '#e0a83a');
    gearOf(kit, 0.02, 1.4, 0.64, 0.18, '#c0beb6', 8);
    // 벽돌 찍는 틀과 가마
    kit.box(0.8, 0.3, 0.5, -0.95, 0, 1.1, iron);
    kit.box(0.5, 0.12, 0.34, -0.95, 0.3, 1.1, '#7f8a92');
    [-1.26, -0.64].forEach((x) => kit.box(0.08, 0.9, 0.08, x, 0, 0.94, iron));
    kit.box(0.74, 0.12, 0.14, -0.95, 0.86, 0.94, iron);
    kit.tube(0.05, 0.05, 0.34, -0.95, 0.52, 1.04, '#c0beb6', 8);
    kit.box(0.34, 0.1, 0.24, -0.95, 0.42, 1.12, '#c2694a');
    anvilOf(kit);
  },
  // 자동차 공장: 둥근 지붕 아래 활짝 열린 문 안으로 만들다 만 차가 보인다. 앞마당에는 바퀴를 끼울 뼈대가 받침 위에 올라 있다.
  carworks(kit) {
    const [wall, trim, roof, iron] = ['#e6dcc4', '#c9b88f', '#4a5f6e', '#4a5360'];
    kit.box(4.3, 0.5, 4.1, 0, -0.44, 0.1, '#8f9294');
    kit.box(3.7, 1.7, 2.3, 0, 0.04, -0.75, wall);
    kit.box(3.76, 0.36, 2.36, 0, 0.04, -0.75, '#8f6a4c');
    vaultOver(kit, 3.9, 2.5, 0.72, 1.72, -0.75, roof, trim);
    [-1.85, 1.85].forEach((x) => [0.4, -0.75, -1.9].forEach((z) => kit.box(0.12, 1.72, 0.14, x, 0.04, z, trim)));
    [1, -1].forEach((hand) => [-0.18, -1.3].forEach((z) => windowAt(kit, hand * 1.87, 0.82, z, 0.62, 0.52, iron, (hand * Math.PI) / 2)));
    [-1.1, 0, 1.1].forEach((x) => windowAt(kit, x, 0.82, -1.92, 0.62, 0.52, iron, Math.PI));
    carworksDoor(kit, 0, 0.42, 2.5, 1.28, iron);
    halfCar(kit, -0.62, 0.2, 0.52, '#7fc4b2', 1);
    halfCar(kit, 0.62, 0.2, 0.52, '#d8574a', 0);
    // 처마 밑의 큰 바퀴 간판
    kit.add(new THREE.TorusGeometry(0.27, 0.085, 8, 22), TIRE, 0, 1.98, 0.62);
    kit.add(alongZ(0.18, 0.18, 0.07, 14), '#e0a83a', 0, 1.98, 0.62);
    kit.add(alongZ(0.06, 0.06, 0.1, 10), iron, 0, 1.98, 0.62);
    carworksYard(kit);
  },
  // 큰 자동차 공장: 벽돌 공장에 톱니 지붕과 굴뚝이 서고, 문이 둘이라 차가 줄지어 나온다.
  'carworks 1'(kit) {
    const [brick, band, roof, iron] = ['#b5654a', '#e6dcc4', '#4a5f6e', '#4a5360'];
    kit.box(4.3, 0.5, 4.1, 0, -0.44, 0.1, '#8f9294');
    kit.box(3.9, 1.95, 2.4, 0, 0.04, -0.78, brick);
    [0.66, 1.88].forEach((y) => kit.box(3.96, 0.1, 2.46, 0, y, -0.78, band));
    [-1.95, 0, 1.95].forEach((x) => kit.box(0.16, 1.98, 0.12, x, 0.04, 0.42, '#96503a'));
    [-1.3, 0, 1.3].forEach((x) => {
      kit.within([x, 0, -0.78], Math.PI / 2, 1, () => prism(kit, [[0.65, 1.98], [0.65, 2.05], [-0.62, 2.78], [-0.65, 2.78], [-0.65, 1.98]], 1.25, (i) => (i < 0 ? brick : [iron, roof, iron, LAMP, brick][i])));
      [-0.98, -0.33, 0.33, 0.98].forEach((z) => kit.box(0.06, 0.78, 0.06, x - 0.65, 2, -0.78 + z, iron));
      kit.box(0.09, 0.06, 2.5, x - 0.65, 2.76, -0.78, iron);
    });
    kit.tube(0.17, 0.26, 3.9, 1.62, 0.2, -1.62, '#96503a', 12);
    [3.2, 4].forEach((y) => kit.tube(0.2, 0.2, 0.1, 1.62, y, -1.62, band, 12));
    [1, -1].forEach((hand) => [-0.2, -1.36].forEach((z) => windowAt(kit, hand * 1.97, 0.9, z, 0.62, 0.7, iron, (hand * Math.PI) / 2)));
    [-1.2, 0, 1.2].forEach((x) => windowAt(kit, x, 0.9, -2, 0.66, 0.7, iron, Math.PI));
    [-0.98, 0.98].forEach((x) => carworksDoor(kit, x, 0.45, 1.5, 1.3, iron));
    halfCar(kit, -0.98, 0.2, 0.54, '#7fc4b2', 1);
    halfCar(kit, 0.98, 0.2, 0.54, '#3f7fb5', 1);
    gearOf(kit, 0, 1.52, 0.52, 0.3, '#e0a83a');
    kit.add(new THREE.TorusGeometry(0.19, 0.055, 8, 20), TIRE, 0, 1.52, 0.6);
    carworksYard(kit);
  },
});
// 활짝 열린 넓은 문. 안은 어둡고 위에 등이 켜져 있다.
function carworksDoor(kit, x, z, wide, high, iron) {
  kit.box(wide + 0.16, high + 0.08, 0.06, x, 0.04, z, iron);
  kit.box(wide, high, 0.08, x, 0.04, z, '#26282c');
  kit.box(wide * 0.7, 0.09, 0.09, x, high - 0.14, z, LAMP);
  // 말아 올린 문
  kit.add(new THREE.CylinderGeometry(0.1, 0.1, wide + 0.1, 12).rotateZ(Math.PI / 2), '#a9b4bb', x, high + 0.06, z + 0.06);
}
// 만들다 만 차의 앞모습. on: 바퀴를 끼웠는지
function halfCar(kit, x, y, z, color, on) {
  kit.box(0.74, 0.26, 0.3, x, y + 0.1, z, color);
  kit.box(0.6, 0.12, 0.24, x, y + 0.36, z - 0.04, color);
  kit.box(0.5, 0.2, 0.05, x, y + 0.46, z - 0.06, '#d8f2fa');
  kit.box(0.3, 0.1, 0.02, x, y + 0.17, z + 0.15, '#f5ecd6');
  [-0.27, 0.27].forEach((side) => {
    kit.add(alongZ(0.065, 0.065, 0.04, 10), LAMP, x + side, y + 0.24, z + 0.16);
    if (on) kit.add(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 14).rotateZ(Math.PI / 2), TIRE, x + side * 1.3, y + 0.02, z + 0.02);
    else kit.box(0.14, 0.2, 0.14, x + side, y - 0.12, z, '#8a5c34');
  });
}
// 앞마당: 받침에 올린 뼈대와 엔진을 든 작은 기중기, 쌓아둔 바퀴, 공구 상자. 만들기는 오른쪽 앞에서 한다.
function carworksYard(kit) {
  const [iron, steel] = ['#4a5360', '#c9d0d6'];
  // 뼈대
  [-0.2, 0.2].forEach((z) => kit.box(1.24, 0.07, 0.08, -0.95, 0.42, 1.46 + z, iron));
  [-0.5, 0, 0.5].forEach((x) => kit.box(0.07, 0.07, 0.44, -0.95 + x, 0.42, 1.46, iron));
  [-0.44, 0.44].forEach((x) => kit.box(0.12, 0.36, 0.5, -0.95 + x, 0.06, 1.46, '#8a5c34'));
  [-0.3, 0.3].forEach((z) => kit.add(alongZ(0.18, 0.18, 0.1, 16), TIRE, -1.4, 0.4, 1.46 + z));
  // 엔진을 매단 기중기
  kit.beam([-1.75, 0.05, 0.86], [-1.75, 1.5, 0.86], 0.09, '#e0a83a');
  kit.beam([-1.75, 1.46, 0.86], [-0.72, 1.62, 1.4], 0.08, '#e0a83a');
  kit.beam([-1.75, 1, 0.86], [-1.3, 1.52, 1.1], 0.05, '#e0a83a');
  kit.beam([-0.74, 1.6, 1.39], [-0.74, 1.08, 1.39], 0.025, iron);
  kit.box(0.3, 0.24, 0.24, -0.74, 0.84, 1.39, '#6f7b8a');
  [-0.08, 0.08].forEach((x) => kit.tube(0.045, 0.045, 0.1, -0.74 + x, 1.08, 1.39, steel, 8));
  // 쌓아둔 바퀴와 공구 상자, 기름통
  [0, 1, 2, 3].forEach((i) => kit.add(new THREE.TorusGeometry(0.18, 0.08, 7, 16).rotateX(Math.PI / 2), TIRE, 1.72, 0.14 + i * 0.15, 1.72));
  [0, 1].forEach((i) => kit.add(new THREE.TorusGeometry(0.18, 0.08, 7, 16).rotateX(Math.PI / 2), TIRE, 1.72, 0.14 + i * 0.15, 1.3));
  kit.box(0.46, 0.5, 0.3, 0.86, 0.06, 1.24, '#c8443a');
  [0.2, 0.36].forEach((y) => kit.box(0.4, 0.03, 0.31, 0.86, y, 1.24, steel));
  kit.beam([0.74, 0.58, 1.22], [1, 0.58, 1.3], 0.035, steel);
  kit.tube(0.14, 0.14, 0.4, 1.78, 0.06, 0.86, '#3f7fa0', 12);
}
// 앞뒤가 막힌 둥근 지붕. 가로가 넓고(wide), 반달 모양의 앞뒤 벽에는 wall 색을 칠한다.
function vaultOver(kit, wide, deep, high, y, z, color, wall) {
  const round = (w, h) => Array.from({ length: 13 }, (_, i) => [Math.cos((i * Math.PI) / 12) * (w / 2), y + Math.sin((i * Math.PI) / 12) * h]);
  const shapeOver = (points, long) => new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b))), { depth: long, bevelEnabled: false }).translate(0, 0, -long / 2);
  kit.add(shapeOver(round(wide - 0.14, high - 0.06), deep - 0.1), wall, 0, 0, z);
  const [outer, inner] = [round(wide, high), round(wide - 0.16, high - 0.09).reverse()];
  kit.add(shapeOver([...outer, ...inner], deep), color, 0, 0, z);
  [-0.8, 0, 0.8].forEach((side) => {
    const [a, b] = [round(wide + 0.05, high + 0.03), round(wide - 0.06, high - 0.04).reverse()];
    kit.add(shapeOver([...a, ...b], 0.09), '#5f7a8c', 0, 0, z + side);
  });
}

// 크기는 원래 집의 size를 그대로 쓴다(homes.js의 shapeOf). 여기에는 높이와 일하는 자리만 적는다.
Object.assign(GROWN, { carworks: ['carworks', 'carworks 1'] });
Object.assign(HOME_SIZE, {
  carworks: { size: 2.3, tall: 2.6, rank: 1, stand: [0.3, 2.52], craft: [0.3, 1.9] }, 'carworks 1': { tall: 4.2, stand: [0.3, 2.52], craft: [0.3, 1.9], smoke: [1.62, 4.25, -1.62] },
  flat: { tall: 4.8 }, 'flat 대한민국': { tall: 5.7 }, 'flat 일본': { tall: 5.8 }, 'flat 중국': { tall: 3.7 }, 'flat 우즈베키스탄': { tall: 5 }, 'flat 인도': { tall: 5.2 }, 'flat 이집트': { tall: 6.2 }, 'flat 프랑스': { tall: 5.2 }, 'flat 페루': { tall: 5 },
  'flat 미국': { tall: 6 }, 'flat 러시아': { tall: 7 }, 'flat 영국': { tall: 5.3 }, 'flat 이탈리아': { tall: 5.2 }, 'flat 호주': { tall: 4.4 }, 'flat 캄보디아': { tall: 6 }, 'flat 아랍에미리트': { tall: 5.4 },
  smithy: { tall: 3.7, stand: [0.4, 2.08], craft: [0.4, 1.45], smoke: [-0.92, 3.85, -0.86] },
  factory: { tall: 4.9, stand: [0.4, 2.08], craft: [0.4, 1.45], smoke: [1.2, 4.95, -1.1], post: [-0.95, 1.72], press: [-0.95, 1.1], pile: [[1.12, 0, 1.1], [1.5, 0, 1.02], [1.12, 0.26, 1.1], [1.5, 0.26, 1.02], [1.12, 0.52, 1.1], [1.5, 0.52, 1.02], [1.3, 0.78, 1.06], [1.3, 1.04, 1.06]] },
});
