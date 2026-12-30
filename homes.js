// 땅 위에 세우는 것: 집과 꾸밀 거리의 모형, 놓고 허물기, 멀리서 볼 때 크게 그리기

const LAMP = '#ffd98a'; // 이 색으로 칠한 곳은 밤에 빛난다.

// 여기 숫자를 바꾸면 느낌이 달라진다.
const HOME_LOOK = {
  grow: 50 * BODY, // 카메라가 이보다 멀어지면 집을 점점 크게 그려서 지구 전체에서도 보이게 한다.
  power: 0.74, // 커지는 정도
  edge: 0.02, // 지평선 너머로 이만큼(라디안) 더 그린다.
  rise: 0.7, // 옮긴 건물이 새 자리에서 솟아오르는 시간(초)
};

/* ---------- 모형. 사람 키가 1, 바닥이 원점, 문이 +Z ---------- */

// 단면(z, y)을 X 방향으로 길게 뽑아 속이 막힌 덩어리를 만든다. 단면은 +X 쪽에서 보아 시계 방향으로 적는다.
function prism(kit, outline, half, colorOf) {
  const at = (x, [z, y]) => [x, y, z];
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    kit.triangles([at(-half, a), at(half, a), at(half, b), at(-half, a), at(half, b), at(-half, b)].flat(), colorOf(i));
  });
  for (let i = 1; i < outline.length - 1; i += 1) {
    const [a, b, c] = [outline[0], outline[i], outline[i + 1]];
    kit.triangles([at(half, a), at(half, c), at(half, b)].flat(), colorOf(-1));
    kit.triangles([at(-half, a), at(-half, b), at(-half, c)].flat(), colorOf(-1));
  }
}
// 세모 지붕. 용마루는 X 방향. attic: 지붕 밑을 채우는 벽 [너비, 깊이, 아래 끝 높이]. 벽 윗부분에 겹치게 넣어야 틈이 없다.
// kit.roofed가 있으면 그 나라의 지붕으로 바꿔 얹는다(styles.js).
function gable(kit, wide, deep, high, y, color, end, attic) {
  if (kit.roofed) {
    kit.roofed(wide, deep, high, y, attic);
    return;
  }
  const [atticWide, atticDeep, bottom] = attic;
  const [d, t] = [deep / 2, 0.12];
  const under = (z) => y - t + high * (1 - Math.abs(z) / d); // 지붕 밑면의 높이
  // 앞뒤 지붕판. 순서대로 윗면, 용마루 쪽, 밑면, 처마 끝
  prism(kit, [[d, y], [0, y + high], [0, y + high - t], [d, y - t]], wide / 2, (i) => (i === 0 ? color : end));
  prism(kit, [[0, y + high], [-d, y], [-d, y - t], [0, y + high - t]], wide / 2, (i) => (i === 0 ? color : end));
  const z = atticDeep / 2;
  prism(kit, [[z, bottom], [z, under(z) + 0.02], [0, under(0) + 0.02], [-z, under(z) + 0.02], [-z, bottom]], atticWide / 2, () => end);
}
const windowAt = (kit, x, y, z, w, h, frame, turn = 0) => kit.within([x, y, z], turn, 1, () => {
  kit.box(w + 0.1, h + 0.1, 0.16, 0, -0.05, -0.055, frame); // 울퉁불퉁한 벽에서도 뜨지 않게 벽 속까지 넣는다.
  kit.box(w, h, 0.07, 0, 0, 0, LAMP);
  kit.box(0.04, h, 0.09, 0, 0, 0, frame);
  kit.box(w, 0.04, 0.09, 0, h / 2 - 0.02, 0, frame);
});

// 위층 앞에 난간을 두른 마루. 앞쪽 벽(z)에서 deep만큼 나온다.
function galleryOf(kit, y, z, wide, deep, floor, rail, bars) {
  kit.box(wide, 0.07, deep, 0, y - 0.05, z + deep / 2, floor);
  kit.box(wide, 0.05, 0.05, 0, y + 0.3, z + deep - 0.03, rail);
  for (let i = 0; i < bars; i += 1) kit.box(0.045, 0.32, 0.045, (i / (bars - 1) - 0.5) * (wide - 0.05), y, z + deep - 0.03, rail);
}

// 사람이 사는 집은 kit.part로 네 부분을 나눠 적는다. 그러면 층을 올린 모습이 저절로 나온다.
//   ground 1층에만 있는 것(적지 않으면 이것)   each 층마다 되풀이되는 것
//   above 2층부터 있는 것(1층 자리에 맞춰 적는다)   top 지붕처럼 맨 위로 올라가는 것
// 크게 키운 아파트와 공장은 flats.js에, 목장과 마구간은 ranch.js에 있다.
const HOME_MODELS = {
  // 초가집: 마을 사람들이 사는 집
  hut(kit) {
    kit.box(2.3, 0.5, 1.8, 0, -0.42, 0, '#8d8577');
    kit.box(2.1, 1.05, 1.6, 0, 0.08, 0, '#d9bd8f');
    [-1, 1].forEach((x) => [-1, 1].forEach((z) => kit.box(0.12, 1.05, 0.12, x * 1.03, 0.08, z * 0.78, '#75543a')));
    kit.box(0.52, 0.86, 0.06, 0.35, 0.08, 0.8, '#6b4c34');
    windowAt(kit, -0.5, 0.45, 0.8, 0.42, 0.36, '#6b4c34');
    const thatch = new THREE.SphereGeometry(1, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.6, 0.95, 1.32);
    kit.add(thatch, (x, y, z) => ['#d8b264', '#cda455', '#e0bf76'][Math.floor(scatter(x * 9 + z * 5 + y) * 3)], 0, 1.02, 0);
    kit.tube(1.55, 1.6, 0.1, 0, 0.95, 0, '#b58d43', 12);
    [-1, 1].forEach((x) => kit.beam([x * 0.78, 1.83, 0], [x * -0.03, 1.985, 0], 0.13, '#b58d43')); // 둥근 지붕을 따라 가운데가 솟은 용마루
  },
  cabin(kit) {
    kit.box(2.7, 0.5, 2.2, 0, -0.44, 0, '#8d8577');
    kit.box(0.6, 1, 0.12, 0.45, 0.06, 1.04, '#5f4129');
    kit.ball(0.04, 0.65, 0.55, 1.12, '#e6c48c', 6);
    kit.box(0.9, 0.1, 0.5, 0.45, -0.04, 1.35, '#8d8577');
    kit.part('each');
    const woods = ['#a9763f', '#b98449', '#9c6b38'];
    kit.box(2.32, 1.5, 1.9, 0, 0, 0, '#6e4a28'); // 통나무 사이로 속이 비치지 않게 채운다.
    for (let i = 0; i < 6; i += 1) {
      const y = 0.18 + i * 0.225;
      [-0.95, 0.95].forEach((z) => kit.add(new THREE.CylinderGeometry(0.125, 0.125, 2.7, 7).rotateZ(Math.PI / 2), woods[i % 3], 0, y, z));
      [-1.16, 1.16].forEach((x) => kit.add(new THREE.CylinderGeometry(0.125, 0.125, 2.2, 7).rotateX(Math.PI / 2), woods[(i + 1) % 3], x, y + 0.11, 0));
    }
    windowAt(kit, -0.5, 0.55, 1.05, 0.5, 0.42, '#5f4129');
    windowAt(kit, 1.28, 0.55, 0, 0.5, 0.42, '#5f4129', Math.PI / 2);
    kit.part('above');
    windowAt(kit, 0.5, 0.55, 1.05, 0.5, 0.42, '#5f4129');
    galleryOf(kit, 0.06, 1.06, 2.5, 0.38, '#8a5c34', '#6b4c34', 9);
    kit.part('top');
    gable(kit, 3.1, 2.8, 1.15, 1.5, '#7f5a3a', '#a57a4a', [2.4, 2, 1.34]);
    kit.box(0.42, 1.5, 0.42, -0.85, 1.45, -0.45, '#9a9a98');
    kit.box(0.52, 0.12, 0.52, -0.85, 2.92, -0.45, '#7f8082');
  },
  stone(kit) {
    kit.box(2.8, 0.5, 2.3, 0, -0.44, 0, '#77797b');
    kit.box(0.66, 1.05, 0.12, 0, 0.06, 1.07, '#5f4129');
    kit.box(0.86, 0.16, 0.2, 0, 1.1, 1.06, '#d3cfc3');
    kit.part('each');
    kit.box(2.5, 1.55, 2, 0, 0, 0, '#7d7e7d'); // 돌 틈으로 속이 비치지 않게 채운다.
    // 크기가 다른 돌을 층층이 쌓은 벽
    const greys = ['#a5a6a5', '#b5b4af', '#969899', '#c0beb6'];
    for (let row = 0; row < 5; row += 1) {
      [[2.6, 0, 1.02, 0], [2.6, 0, -1.02, Math.PI], [2.05, 1.27, 0, Math.PI / 2], [2.05, -1.27, 0, -Math.PI / 2]].forEach(([long, x, z, turn], side) => kit.within([x, 0.06 + row * 0.31, z], turn, 1, () => {
        for (let i = 0; i < 4; i += 1) {
          const w = long / 4;
          kit.box(w - 0.02, 0.3, 0.2 + 0.07 * scatter(row * 9 + i + side * 31), -long / 2 + w * (i + 0.5) + (row % 2 ? 0.06 : -0.06), 0, -0.06, greys[Math.floor(scatter(row * 7 + i * 3 + side * 13) * 4)]);
        }
      }));
    }
    [-0.86, 0.86].forEach((x) => windowAt(kit, x, 0.6, 1.08, 0.36, 0.46, '#4d5156'));
    windowAt(kit, 1.38, 0.6, 0, 0.5, 0.46, '#4d5156', Math.PI / 2);
    kit.part('above');
    kit.box(2.84, 0.12, 2.34, 0, -0.03, 0, '#d3cfc3');
    windowAt(kit, 0, 0.6, 1.08, 0.36, 0.46, '#4d5156');
    kit.part('top');
    gable(kit, 3.05, 2.75, 1.25, 1.62, '#56708a', '#d3cfc3', [2.56, 2.06, 1.5]);
    kit.box(0.46, 1.55, 0.46, 0.85, 1.55, -0.45, '#a5a6a5');
    kit.box(0.58, 0.13, 0.58, 0.85, 3.06, -0.45, '#77797b');
  },
  hanok(kit) {
    kit.box(4, 0.62, 2.5, 0, -0.4, 0, '#b9b3a5');
    kit.box(1, 0.12, 0.4, 0, -0.02, 1.4, '#a39d90');
    kit.box(0.68, 0.95, 0.05, 0, 0.24, 0.88, '#8d6239');
    kit.box(0.62, 0.9, 0.07, 0, 0.26, 0.86, '#59402b');
    kit.part('each');
    kit.box(3.3, 1.12, 1.75, 0, 0.22, 0, '#f1eadb');
    for (let i = 0; i < 5; i += 1) [-1, 1].forEach((z) => kit.box(0.14, 1.2, 0.14, -1.64 + i * 0.82, 0.22, z * 0.88, '#7c4a2c'));
    kit.box(3.45, 0.13, 0.12, 0, 1.28, 0.9, '#7c4a2c');
    // 창호지 문
    [-0.82, 0.82].forEach((x) => windowAt(kit, x, 0.42, 0.89, 0.52, 0.72, '#7c4a2c'));
    windowAt(kit, 1.66, 0.5, 0, 0.6, 0.6, '#7c4a2c', Math.PI / 2);
    // 위층은 누각처럼 처마 위에 난간을 두른다.
    kit.part('above');
    windowAt(kit, 0, 0.42, 0.89, 0.52, 0.72, '#7c4a2c');
    kit.tileRoof(4.3, 3, 0.36, 3.1, 0.3, -0.14, '#4a5360');
    kit.box(3.9, 0.1, 2.5, 0, -0.17, 0, '#7c4a2c');
    galleryOf(kit, 0.2, 0.96, 3.3, 0.2, '#8d6239', '#7c4a2c', 11);
    kit.part('top');
    kit.tileRoof(4.5, 3.2, 1.05, 2.5, 0.34, 1.36, '#4a5360');
    kit.box(4.1, 0.1, 2.7, 0, 1.33, 0, '#7c4a2c');
    kit.beam([-1.3, 2.42, 0], [1.3, 2.42, 0], 0.15, '#39414c');
  },
  minka(kit) {
    kit.box(3.3, 0.5, 2.5, 0, -0.4, 0, '#8d8577');
    kit.box(0.56, 0.92, 0.08, 0.35, 0.1, 1.01, '#5b4636');
    kit.box(3.4, 0.08, 0.55, 0, 0.08, 1.35, '#8a6a4a');
    kit.part('each');
    kit.box(2.9, 1.05, 2, 0, 0.1, 0, '#efe8d8');
    for (let i = 0; i < 5; i += 1) [-1, 1].forEach((z) => kit.box(0.1, 1.05, 0.1, -1.42 + i * 0.71, 0.1, z * 1, '#3f3129'));
    kit.box(3, 0.12, 2.1, 0, 0.1, 0, '#3f3129');
    [-1.06, -0.35, 1.06].forEach((x) => windowAt(kit, x, 0.34, 1.01, 0.5, 0.66, '#3f3129'));
    windowAt(kit, 1.46, 0.4, 0, 0.6, 0.5, '#3f3129', Math.PI / 2);
    kit.part('above');
    windowAt(kit, 0.35, 0.34, 1.01, 0.5, 0.66, '#3f3129');
    galleryOf(kit, 0.1, 1.02, 3, 0.36, '#8a6a4a', '#5b4636', 13);
    [-1, 1].forEach((side) => kit.beam([-1.6, 0.02, side * 1.3], [1.6, 0.02, side * 1.3], 0.1, '#7d6643'));
    kit.part('top');
    // 손을 모은 듯 가파른 이엉지붕
    gable(kit, 3.7, 3.1, 2.15, 1.2, '#a58a5c', '#7d6643', [3.34, 2.5, 1.08]);
    kit.beam([-1.75, 3.36, 0], [1.75, 3.36, 0], 0.2, '#6b5538');
    for (let i = 0; i < 5; i += 1) kit.beam([-1.5 + i * 0.75, 3.2, 0.24], [-1.5 + i * 0.75, 3.52, -0.1], 0.07, '#4d3d2a');
    windowAt(kit, 1.72, 1.55, 0, 0.6, 0.45, '#3f3129', Math.PI / 2);
    windowAt(kit, -1.72, 1.55, 0, 0.6, 0.45, '#3f3129', -Math.PI / 2);
  },
  pavilion(kit) {
    kit.box(3.7, 0.66, 2.9, 0, -0.4, 0, '#c9c2b2');
    kit.box(1.1, 0.14, 0.45, 0, -0.02, 1.62, '#b3ac9c');
    kit.box(0.72, 1.02, 0.1, 0, 0.26, 0.94, '#6e2219');
    [-0.12, 0.12].forEach((x) => kit.ball(0.035, x, 0.78, 1.01, '#e8b94a', 6));
    // 붉은 등
    [-1.45, 1.45].forEach((x) => {
      kit.ball(0.17, x, 1.06, 1.42, '#d8372a', 8);
      kit.tube(0.05, 0.05, 0.36, x, 0.88, 1.42, LAMP, 6);
      kit.beam([x, 1.2, 1.42], [x, 1.5, 1.3], 0.03, '#5b2a1c');
    });
    kit.part('each');
    kit.box(2.7, 1.2, 1.9, 0, 0.26, 0, '#c2543c');
    [-1.45, -0.5, 0.5, 1.45].forEach((x) => [-1.08, 1.08].forEach((z) => kit.tube(0.075, 0.085, 1.25, x, 0.26, z, '#a32f22', 8)));
    [-0.92, 0.92].forEach((x) => windowAt(kit, x, 0.5, 0.96, 0.56, 0.62, '#8a2a1e'));
    kit.box(3.3, 0.12, 2.5, 0, 1.48, 0, '#3f7d6a');
    kit.part('above');
    windowAt(kit, 0, 0.5, 0.96, 0.56, 0.62, '#8a2a1e');
    kit.tileRoof(4, 3.2, 0.38, 2.9, 0.42, -0.1, '#c98f33');
    galleryOf(kit, 0.24, 1.0, 2.9, 0.2, '#a32f22', '#e0b04c', 9);
    kit.part('top');
    kit.tileRoof(4.1, 3.3, 0.72, 2.1, 0.46, 1.56, '#c98f33');
    kit.box(1.75, 0.6, 1.15, 0, 1.98, 0, '#c2543c');
    [-0.45, 0.45].forEach((x) => windowAt(kit, x, 2.12, 0.58, 0.42, 0.32, '#8a2a1e'));
    kit.tileRoof(2.7, 2.1, 0.72, 1.2, 0.36, 2.56, '#c98f33');
    kit.beam([-0.65, 3.3, 0], [0.65, 3.3, 0], 0.13, '#e0b04c');
  },
  // 우즈베크 전통집: 모랫빛 벽에 하늘색 타일과 둥근 지붕
  madrasa(kit) {
    const [sand, pale, blue, deep] = ['#dcb97f', '#ecd3a0', '#2f9fae', '#24608f'];
    kit.box(3.7, 0.5, 3, 0, -0.4, 0, '#b39b74');
    // 앞에 높이 선 아치문
    kit.box(1.62, 2.02, 0.34, 0, 0.1, 0.98, pale);
    kit.archWall(1.62, 2.02, 0.16, 0.94, 1.5, pale, '#6b4c34', 0, 0.1, 1.15);
    kit.box(1.72, 0.12, 0.56, 0, 2.1, 1.07, blue);
    for (let i = 0; i < 7; i += 1) {
      [-1, 1].forEach((side) => kit.box(0.17, 0.17, 0.04, side * 0.65, 0.24 + i * 0.255, 1.31, i % 2 ? deep : blue));
      kit.box(0.17, 0.17, 0.04, (i - 3) * 0.217, 1.86, 1.31, i % 2 ? blue : deep);
    }
    kit.box(0.5, 0.86, 0.05, 0, 0.1, 1.2, '#4d3524');
    // 양쪽 탑
    [-1.5, 1.5].forEach((x) => {
      kit.tube(0.17, 0.24, 2.3, x, 0.1, 0.95, sand, 10);
      [0.7, 1.4, 2.1].forEach((y) => kit.tube(0.235 - y * 0.026, 0.245 - y * 0.026, 0.1, x, y, 0.95, blue, 10));
    });
    kit.part('each');
    kit.box(3.2, 1.35, 2.3, 0, 0.1, -0.15, sand);
    kit.box(3.3, 0.14, 2.4, 0, 1.42, -0.15, blue);
    [-1.18, 1.18].forEach((x) => windowAt(kit, x, 0.5, 1.02, 0.4, 0.56, deep));
    [1, -1].forEach((side) => windowAt(kit, side * 1.62, 0.5, -0.15, 0.5, 0.56, deep, (side * Math.PI) / 2));
    // 위층 가운데는 타일을 붙인 띠
    kit.part('above');
    for (let i = 0; i < 7; i += 1) [0, 1, 2].forEach((row) => kit.box(0.2, 0.2, 0.04, (i - 3) * 0.21, 0.74 + row * 0.21, 1.01, [deep, blue, '#e8b94a'][(i + row) % 3]));
    [-1.5, 1.5].forEach((x) => {
      kit.tube(0.17, 0.17, 1.48, x, 0.92, 0.95, sand, 10);
      kit.tube(0.185, 0.185, 0.1, x, 1.5, 0.95, blue, 10);
    });
    kit.part('top');
    // 하늘색 둥근 지붕
    kit.tube(0.84, 0.88, 0.36, 0, 1.52, -0.3, pale, 16);
    for (let i = 0; i < 16; i += 1) kit.box(0.17, 0.17, 0.05, Math.sin(i * 0.3927) * 0.86, 1.62, -0.3 + Math.cos(i * 0.3927) * 0.86, i % 2 ? deep : blue, i * 0.3927);
    kit.spun([[0.84, 0], [0.98, 0.26], [0.9, 0.66], [0.5, 1.06], [0.12, 1.3], [0.001, 1.4]], 0, 1.86, -0.3, (x, y, z) => (Math.floor((Math.atan2(z, x) / (Math.PI * 2) + 1) * 20) % 2 ? '#38b0bb' : '#2b93a8'), 20, 12);
    kit.ball(0.07, 0, 3.3, -0.3, '#e8b94a', 7);
    [-1.5, 1.5].forEach((x) => {
      kit.tube(0.27, 0.19, 0.16, x, 2.38, 0.95, pale, 10);
      kit.spun([[0.2, 0], [0.22, 0.1], [0.12, 0.28], [0.001, 0.38]], x, 2.54, 0.95, '#38b0bb', 10, 8);
    });
  },
  // 인도 전통집: 흰 대리석 이층집, 지붕 귀퉁이마다 작은 정자
  haveli(kit) {
    const [white, cream, rose, gold] = ['#f3eee4', '#e2d8c6', '#c97b5c', '#d9a53a'];
    kit.box(3.9, 0.55, 3.1, 0, -0.4, 0, cream);
    kit.box(1.1, 0.14, 0.45, 0, -0.02, 1.7, '#cfc4b0');
    kit.box(3.1, 1.12, 2.3, 0, 0.15, 0, white);
    kit.box(3.4, 0.12, 2.6, 0, 1.25, 0, rose);
    // 아치가 늘어선 앞쪽 회랑
    [-1.02, 0, 1.02].forEach((x, i) => kit.archWall(1.02, 1.12, 0.13, 0.66, 0.96, white, i === 1 ? '#6e2f22' : '#d8c7a8', x, 0.15, 1.16));
    [-1.53, -0.51, 0.51, 1.53].forEach((x) => kit.tube(0.075, 0.095, 1.12, x, 0.15, 1.32, cream, 8));
    [-0.12, 0.12].forEach((x) => kit.ball(0.035, x, 0.62, 1.22, gold, 6));
    [1, -1].forEach((side) => windowAt(kit, side * 1.57, 0.5, 0, 0.55, 0.5, rose, (side * Math.PI) / 2));
    kit.part('each');
    kit.box(2.6, 0.92, 1.8, 0, 1.36, 0, white);
    kit.box(3.02, 0.12, 2.2, 0, 2.26, 0, rose);
    [-0.82, 0, 0.82].forEach((x) => windowAt(kit, x, 1.56, 0.92, 0.42, 0.52, rose));
    [1, -1].forEach((side) => windowAt(kit, side * 1.32, 1.56, 0, 0.5, 0.48, rose, (side * Math.PI) / 2));
    // 베란다 난간
    for (let i = 0; i < 9; i += 1) kit.box(0.07, 0.24, 0.07, (i - 4) * 0.36, 1.37, 1.04, white);
    kit.box(3, 0.06, 0.1, 0, 1.6, 1.04, rose);
    kit.part('top');
    // 지붕 위의 정자. 가운데가 가장 크다.
    const kiosk = (x, z, r) => {
      kit.tube(r * 1.06, r * 1.06, 0.06, x, 2.37, z, cream, 8);
      for (let i = 0; i < 6; i += 1) kit.tube(0.035, 0.035, r * 1.35, x + Math.cos(i * 1.047) * r * 0.82, 2.42, z + Math.sin(i * 1.047) * r * 0.82, white, 5);
      const top = 2.42 + r * 1.35;
      kit.tube(r * 1.16, r * 1.24, 0.06, x, top, z, rose, 12);
      kit.spun([[r, 0], [r * 1.08, r * 0.3], [r * 0.8, r * 0.78], [r * 0.2, r * 1.12], [0.001, r * 1.25]], x, top + 0.06, z, white, 12, 9);
      kit.ball(r * 0.13, x, top + 0.08 + r * 1.28, z, gold, 6);
    };
    kiosk(0, 0, 0.52);
    [[-1.12, 0.72], [1.12, 0.72], [-1.12, -0.72], [1.12, -0.72]].forEach(([x, z]) => kiosk(x, z, 0.27));
  },
  // 이집트 전통집: 비스듬한 흙벽과 평평한 지붕, 파피루스 기둥
  nile(kit) {
    const [mud, light, reed, red, teal] = ['#cf9f66', '#e2bb83', '#c9b974', '#b8492f', '#2f8f8a'];
    const slope = (w, d, h, x, y, z, color) => kit.add(new THREE.CylinderGeometry(Math.SQRT1_2 * 0.88, Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0).scale(w, h, d).toNonIndexed(), color, x, y, z);
    kit.box(3.9, 0.5, 3.1, 0, -0.4, 0, '#a98a5e');
    slope(3.4, 2.2, 1.45, 0, 0.1, -0.3, mud);
    // 위층
    kit.part('above');
    slope(3, 1.96, 1.32, 0, 0.5, -0.3, light);
    kit.box(3.04, 0.1, 2, 0, 0.47, -0.3, red);
    [-0.86, 0, 0.86].forEach((x) => windowAt(kit, x, 0.88, 0.61, 0.38, 0.42, '#8a5c34'));
    [1, -1].forEach((side) => windowAt(kit, side * 1.42, 0.9, -0.3, 0.42, 0.42, '#8a5c34', (side * Math.PI) / 2));
    kit.part('top');
    [[0.12, red], [0.1, light], [0.12, teal]].reduce((y, [h, color], i) => {
      kit.box(3.02 + i * 0.09, h, 1.98 + i * 0.09, 0, y, -0.3, color);
      return y + h;
    }, 1.53);
    kit.box(2.92, 0.03, 1.88, 0, 1.865, -0.3, '#d9b07a');
    // 지붕 위의 작은 방과 그늘막
    slope(1.3, 1.1, 0.8, -0.72, 1.86, -0.45, light);
    kit.box(1.24, 0.1, 1.06, -0.72, 2.66, -0.45, red);
    windowAt(kit, -0.72, 2.08, 0.03, 0.3, 0.34, teal);
    [[0.3, 0.42], [1.25, 0.42], [0.3, -0.95], [1.25, -0.95]].forEach(([x, z]) => kit.beam([x, 1.8, z], [x, 2.58, z], 0.07, '#8a5c34'));
    kit.within([0.78, 2.56, -0.26], 0, 1, () => { for (let i = 0; i < 8; i += 1) kit.box(0.16, 0.07, 1.62, (i - 3.5) * 0.155, 0, 0, i % 2 ? reed : '#b3a25e'); });
    kit.part('ground');
    // 문 앞의 파피루스 기둥과 처마
    [-1.35, -0.55, 0.55, 1.35].forEach((x) => {
      kit.tube(0.09, 0.12, 0.92, x, 0.1, 1.2, '#6f9a58', 8);
      kit.tube(0.115, 0.115, 0.06, x, 0.86, 1.2, red, 8);
      kit.tube(0.2, 0.09, 0.26, x, 1, 1.2, '#7fae62', 8);
    });
    kit.box(3.3, 0.14, 0.72, 0, 1.25, 1, light);
    for (let i = 0; i < 11; i += 1) kit.box(0.16, 0.1, 0.03, (i - 5) * 0.29, 1.27, 1.37, i % 2 ? teal : red);
    kit.box(0.62, 0.95, 0.1, 0, 0.1, 0.8, '#6b4c34');
    kit.box(0.82, 0.12, 0.14, 0, 1.05, 0.79, teal);
    [-1.02, 1.02].forEach((x) => windowAt(kit, x, 0.55, 0.77, 0.38, 0.42, '#8a5c34'));
    [1, -1].forEach((side) => windowAt(kit, side * 1.6, 0.6, -0.3, 0.42, 0.42, '#8a5c34', (side * Math.PI) / 2));
    // 물항아리
    [[1.72, 0.72, 1], [1.5, 1.42, 0.8]].forEach(([x, z, k]) => kit.spun([[0.09 * k, 0], [0.19 * k, 0.16 * k], [0.17 * k, 0.32 * k], [0.08 * k, 0.42 * k], [0.11 * k, 0.48 * k]], x, 0.06, z, '#a8542f', 10, 8));
  },
  // 프랑스 전통집: 나무 뼈대가 드러난 벽, 가파른 지붕, 색유리 창
  maison(kit) {
    const [plaster, timber, slate] = ['#f2e6cf', '#6a4630', '#5a6480'];
    kit.box(3, 0.5, 2.4, 0, -0.42, 0, '#9a9a98');
    kit.box(2.6, 1.15, 2, 0, 0.08, 0, '#b9b3a5');
    kit.part('each');
    kit.box(2.78, 0.98, 2.2, 0, 1.2, 0, plaster);
    [1.18, 2.1].forEach((y) => kit.box(2.88, 0.12, 2.3, 0, y, 0, timber));
    // 드러난 나무 뼈대
    [1, -1].forEach((side) => {
      [-1.38, -0.46, 0.46, 1.38].forEach((x) => kit.box(0.1, 0.94, 0.08, x, 1.22, side * 1.1, timber));
      [-1, 1].forEach((hand) => kit.beam([hand * 1.32, 1.28, side * 1.11], [hand * 0.54, 2.08, side * 1.11], 0.08, timber));
      [-1.02, 0, 1.02].forEach((z) => kit.box(0.08, 0.94, 0.1, side * 1.39, 1.22, z, timber));
      kit.beam([side * 1.4, 1.28, 0.94], [side * 1.4, 2.08, 0.1], 0.08, timber);
      kit.beam([side * 1.4, 1.28, -0.94], [side * 1.4, 2.08, -0.1], 0.08, timber);
    });
    // 색유리: 가운데는 밤에 빛나고 둘레는 알록달록하다.
    const glass = ['#d8443a', '#3f7fc4', '#46a06a', '#e0a83a', '#9a5fc0'];
    const pane = (x, y, z, w, h, turn = 0) => kit.within([x, y, z], turn, 1, () => {
      kit.box(w + 0.12, h + 0.12, 0.14, 0, -0.06, -0.045, timber);
      kit.box(w * 0.5, h * 0.56, 0.075, 0, h * 0.22, 0, LAMP);
      for (let i = 0; i < 4; i += 1) {
        kit.box(w * 0.23, h * 0.24, 0.07, (i - 1.5) * w * 0.25, 0, 0, glass[i]);
        kit.box(w * 0.23, h * 0.2, 0.07, (i - 1.5) * w * 0.25, h * 0.8, 0, glass[(i + 2) % 5]);
      }
      [-1, 1].forEach((side) => [0, 1].forEach((row) => kit.box(w * 0.22, h * 0.26, 0.07, side * w * 0.385, h * (0.24 + row * 0.28), 0, glass[(row + side + 3) % 5])));
    });
    pane(0, 1.42, 1.12, 0.6, 0.58);
    // 창 밑의 꽃 상자
    kit.box(0.84, 0.12, 0.2, 0, 1.26, 1.24, timber);
    for (let i = 0; i < 6; i += 1) kit.ball(0.07, (i - 2.5) * 0.135, 1.42, 1.26, ['#f2718c', '#ffffff', '#e8455a'][i % 3], 5);
    kit.part('ground');
    pane(-0.75, 0.42, 1.02, 0.56, 0.6);
    [1, -1].forEach((side) => pane(side * 1.31, 0.42, 0, 0.6, 0.56, (side * Math.PI) / 2));
    kit.box(0.6, 0.98, 0.1, 0.62, 0.08, 1.01, '#3f6a5a');
    kit.ball(0.04, 0.8, 0.55, 1.08, '#e8b94a', 6);
    kit.box(0.84, 0.12, 0.2, 0.62, 1.04, 1.02, '#d3cfc3');
    kit.part('top');
    gable(kit, 3.3, 2.95, 1.75, 2.06, slate, timber, [2.74, 2.2, 1.98]);
    windowAt(kit, 1.38, 2.42, 0, 0.36, 0.42, timber, Math.PI / 2);
    windowAt(kit, -1.38, 2.42, 0, 0.36, 0.42, timber, -Math.PI / 2);
    kit.box(0.4, 1.5, 0.4, -0.8, 2.5, -0.5, '#a8604a');
    kit.box(0.5, 0.12, 0.5, -0.8, 3.98, -0.5, '#8a4c3a');
  },
  // 페루 전통집: 큰 돌을 맞물려 쌓은 벽, 두꺼운 이엉지붕, 무늬를 짠 천
  andes(kit) {
    const stones = ['#a29a8c', '#b3aa9a', '#958d80', '#bdb5a5'];
    kit.box(3.4, 0.5, 2.7, 0, -0.42, 0, '#857d70');
    kit.part('each');
    kit.box(2.7, 1.3, 2, 0, 0.04, 0, '#8d8577');
    for (let row = 0; row < 4; row += 1) {
      const lean = 0.05 * (3 - row); // 위로 갈수록 좁아진다.
      [[2.8, 0, 1.04 + lean, 0], [2.8, 0, -1.04 - lean, Math.PI], [2.2, 1.38 + lean, 0, Math.PI / 2], [2.2, -1.38 - lean, 0, -Math.PI / 2]].forEach(([long, x, z, turn], side) => kit.within([x, 0.06 + row * 0.33, z], turn, 1, () => {
        const many = row % 2 ? 4 : 5;
        for (let i = 0; i < many; i += 1) kit.box(long / many - 0.02, 0.32, 0.22 + 0.06 * scatter(row * 11 + i + side * 29), -long / 2 + (long / many) * (i + 0.5), 0, -0.07, stones[Math.floor(scatter(row * 5 + i * 3 + side * 17) * 4)]);
      }));
    }
    [-0.92, 0.92].forEach((x) => windowAt(kit, x, 0.62, 1.18, 0.3, 0.38, '#5f4129'));
    kit.part('above');
    kit.box(3.16, 0.1, 2.5, 0, 0, 0, '#cfc6b4');
    windowAt(kit, 0, 0.5, 1.2, 0.34, 0.5, '#5f4129');
    kit.part('ground');
    // 위가 좁은 문
    kit.beam([-0.42, 0.04, 1.24], [-0.3, 1.1, 1.24], 0.14, '#cfc6b4');
    kit.beam([0.42, 0.04, 1.24], [0.3, 1.1, 1.24], 0.14, '#cfc6b4');
    kit.box(0.86, 0.16, 0.18, 0, 1.08, 1.24, '#cfc6b4');
    kit.box(0.66, 1.04, 0.1, 0, 0.05, 1.19, '#4d3524');
    kit.part('top');
    gable(kit, 3.5, 3.1, 1.65, 1.36, '#c2a05a', '#9a7a42', [2.72, 2.1, 1.24]);
    [0.34, 0.68].forEach((k) => [-1, 1].forEach((side) => kit.beam([-1.72, 1.39 + 1.65 * (1 - k), side * 1.55 * k], [1.72, 1.39 + 1.65 * (1 - k), side * 1.55 * k], 0.06, '#8a6a34')));
    kit.beam([-1.72, 3.02, 0], [1.72, 3.02, 0], 0.18, '#8a6a34');
    [1.42, -1.42].forEach((x) => kit.ball(0.1, x, 1.3, 1.62, '#c8323c', 6));
    kit.part('ground');
    // 알파카 털로 짠 천: 지그재그 무늬
    const cloths = ['#c8323c', '#e8a02e', '#2f8f8a', '#7a3f9a', '#f0e2c4'];
    [[-0.92, 1.33, 0], [0.92, 1.33, 0]].forEach(([x, z]) => {
      kit.beam([x - 0.34, 0.56, z], [x + 0.34, 0.56, z], 0.05, '#6b4c34');
      for (let i = 0; i < 5; i += 1) for (let k = 0; k < 5; k += 1) kit.box(0.13, 0.11, 0.03, x + (i - 2) * 0.13, k * 0.1 + 0.03, z + 0.02, cloths[(k + Math.abs(i - 2)) % 5]);
    });
  },
  // 러시아 전통집(테렘): 레이스처럼 오린 창틀, 배불뚝이 기둥의 현관, 양파꼴 지붕과 뾰족탑
  terem(kit) {
    const [wood, light, white, green, blue, gold] = ['#c27a3c', '#d99650', '#f6f0e2', '#2f7f5f', '#2f5fa8', '#e8b94a'];
    // 양파를 반으로 자른 모양의 판. 두껍게 뽑으면 그대로 둥근 지붕이 된다. z: 앞면이 있는 자리
    const keel = (x, y, z, half, high, thick, color) => {
      const shape = new THREE.Shape();
      shape.moveTo(-half, 0);
      shape.bezierCurveTo(-half * 1.35, high * 0.5, -half * 0.42, high * 0.66, 0, high);
      shape.bezierCurveTo(half * 0.42, high * 0.66, half * 1.35, high * 0.5, half, 0);
      kit.add(new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 7 }).translate(0, 0, -thick), color, x, y, z);
    };
    const lace = (x, y, z, turn = 0) => kit.within([x, y, z], turn, 1, () => {
      windowAt(kit, 0, 0, 0, 0.36, 0.46, white);
      [-1, 1].forEach((side) => kit.box(0.08, 0.6, 0.1, side * 0.27, -0.08, 0, green));
      [[0.7, white], [0.5, green], [0.28, white]].forEach(([w, color], i) => kit.box(w, 0.07, 0.11 - i * 0.01, 0, 0.52 + i * 0.07, 0, color));
      kit.ball(0.045, 0, 0.75, 0.01, gold, 5);
    });
    kit.box(3.3, 0.5, 2.5, 0, -0.4, -0.05, '#8f8d88');
    kit.part('each');
    kit.box(2.7, 1.3, 1.96, 0, 0.1, -0.1, '#9a5a2a');
    for (let row = 0; row < 5; row += 1) kit.box(2.78, 0.18, 2.04, 0, 0.36 + row * 0.215, -0.1, row % 2 ? light : wood);
    [-1, 1].forEach((x) => [-1, 1].forEach((z) => kit.box(0.17, 1.32, 0.17, x * 1.36, 0.1, z * 0.99 - 0.1, white)));
    // 창 밑에 두른 파랗고 하얀 도자기 타일
    kit.box(2.84, 0.22, 2.1, 0, 0.1, -0.1, white);
    [[0, 0.96, 0, 9], [0, -1.16, Math.PI, 9], [1.43, -0.1, Math.PI / 2, 7], [-1.43, -0.1, -Math.PI / 2, 7]].forEach(([x, z, turn, many]) => kit.within([x, 0.21, z], turn, 1, () => {
      for (let i = 0; i < many; i += 1) kit.add(new THREE.CylinderGeometry(i % 2 ? 0.06 : 0.085, i % 2 ? 0.06 : 0.085, 0.03, i % 2 ? 6 : 4).rotateX(Math.PI / 2), blue, (i - (many - 1) / 2) * 0.28, 0, 0);
    }));
    [0.2, 0.92].forEach((x) => lace(x, 0.52, 0.95));
    [-0.7, 0.7].forEach((x) => lace(x, 0.52, -1.15, Math.PI));
    [1, -1].forEach((side) => lace(side * 1.41, 0.52, -0.1, (side * Math.PI) / 2));
    kit.part('above');
    lace(-0.72, 0.6, 0.95);
    kit.part('ground');
    // 현관
    kit.box(1.5, 0.12, 0.9, -0.72, 0.04, 1.35, '#a86a36');
    kit.box(1.02, 0.1, 0.24, -0.72, -0.05, 1.88, '#a86a36');
    kit.box(0.76, 1.02, 0.12, -0.72, 0.14, 0.9, white);
    kit.box(0.58, 0.94, 0.1, -0.72, 0.14, 0.94, '#b8332b');
    [[0, 0.72], [-0.14, 0.46], [0.14, 0.46], [0, 0.2]].forEach(([x, y]) => kit.ball(0.05, -0.72 + x, 0.14 + y, 0.985, gold, 5));
    [-1.3, -0.14].forEach((x) => {
      kit.spun([[0.07, 0], [0.06, 0.1], [0.15, 0.36], [0.06, 0.62], [0.1, 0.7], [0.06, 0.78], [0.08, 0.96]], x, 0.16, 1.68, (px, y) => (y > 0.24 && y < 0.5 ? light : white), 8, 11);
      kit.box(0.06, 0.07, 0.72, x, 0.5, 1.32, white);
    });
    kit.box(1.5, 0.1, 0.94, -0.72, 1.1, 1.36, white);
    keel(-0.72, 1.2, 1.78, 0.62, 0.72, 0.88, green);
    keel(-0.72, 1.2, 1.84, 0.7, 0.8, 0.1, white);
    keel(-0.72, 1.2, 1.87, 0.52, 0.58, 0.06, light);
    kit.ball(0.1, -0.72, 1.4, 1.87, blue, 8);
    kit.ball(0.05, -0.72, 2.02, 1.79, gold, 6);
    kit.part('top');
    // 처마 끝의 레이스
    kit.box(3.02, 0.12, 2.28, 0, 1.4, -0.1, white);
    for (let i = 0; i < 15; i += 1) [-1, 1].forEach((side) => kit.box(0.1, 0.1, 0.03, (i - 7) * 0.2, 1.31, side * 1.12 - 0.1, i % 2 ? green : white));
    for (let i = 0; i < 11; i += 1) [-1, 1].forEach((side) => kit.box(0.03, 0.1, 0.1, side * 1.49, 1.31, (i - 5) * 0.2 - 0.1, i % 2 ? green : white));
    kit.within([0, 0, -0.1], 0, 1, () => hipBy(kit, 3.24, 2.5, 1.15, 0.9, 1.56, green, white, '#276a50', 13));
    // 앞지붕의 양파꼴 다락
    keel(-0.62, 1.54, 1.0, 0.56, 1.02, 1.2, green);
    keel(-0.62, 1.52, 1.06, 0.64, 1.12, 0.1, white);
    keel(-0.62, 1.52, 1.09, 0.48, 0.84, 0.06, light);
    windowAt(kit, -0.62, 1.72, 1.11, 0.28, 0.32, white);
    kit.ball(0.06, -0.62, 2.66, 1.01, gold, 6);
    // 오른쪽의 뾰족탑
    kit.tube(0.47, 0.47, 1.2, 0.82, 1.5, 0.22, light, 8, Math.PI / 8);
    for (let i = 0; i < 8; i += 1) {
      const [a, b] = [i * 0.7854, (i + 0.5) * 0.7854];
      kit.box(0.09, 1.2, 0.09, 0.82 + Math.sin(b) * 0.46, 1.5, 0.22 + Math.cos(b) * 0.46, white, b);
      if (i % 2 === 0) windowAt(kit, 0.82 + Math.sin(a) * 0.44, 2.18, 0.22 + Math.cos(a) * 0.44, 0.2, 0.34, white, a);
      kit.box(0.42, 0.08, 0.06, 0.82 + Math.sin(a) * 0.45, 1.98, 0.22 + Math.cos(a) * 0.45, i % 2 ? blue : green, a);
    }
    kit.tube(0.62, 0.56, 0.1, 0.82, 2.68, 0.22, white, 8, Math.PI / 8);
    kit.tube(0.05, 0.62, 1.35, 0.82, 2.78, 0.22, green, 8, Math.PI / 8);
    kit.spun([[0.05, 0], [0.11, 0.08], [0.09, 0.17], [0.03, 0.27], [0.001, 0.4]], 0.82, 4.08, 0.22, gold, 8, 9);
  },
  // 미국 전통집: 하늘빛 판자벽에 하얀 장식, 모서리의 뾰족탑, 흔들의자가 있는 현관
  victorian(kit) {
    const [sky, pale, white, plum, rose, brick] = ['#86b2cc', '#a6cadb', '#f7f3ea', '#75688f', '#d98a86', '#a8553f'];
    const TOWER = [1.02, 0.62];
    const [bx, bz] = [-0.12, -0.28];
    kit.box(2.7, 0.52, 2.1, bx, -0.4, bz, '#a4a19a');
    kit.tube(0.62, 0.62, 0.52, TOWER[0], -0.4, TOWER[1], '#a4a19a', 8, Math.PI / 8);
    kit.part('each');
    kit.box(2.5, 1.22, 1.9, bx, 0.1, bz, '#6f9cb8');
    for (let row = 0; row < 6; row += 1) kit.box(2.55, 0.155, 1.95, bx, 0.12 + row * 0.185, bz, sky);
    [-1, 1].forEach((x) => [-1, 1].forEach((z) => kit.box(0.14, 1.2, 0.14, bx + x * 1.25, 0.1, bz + z * 0.95, white)));
    kit.box(2.68, 0.1, 2.08, bx, 1.22, bz, white);
    // 모서리의 팔각 방
    kit.tube(0.54, 0.54, 1.14, TOWER[0], 0.1, TOWER[1], pale, 8, Math.PI / 8);
    kit.tube(0.6, 0.6, 0.1, TOWER[0], 1.22, TOWER[1], white, 8, Math.PI / 8);
    kit.tube(0.57, 0.57, 0.09, TOWER[0], 0.36, TOWER[1], white, 8, Math.PI / 8);
    [-1, 0, 1, 2].forEach((i) => windowAt(kit, TOWER[0] + Math.sin(i * 0.7854) * 0.5, 0.52, TOWER[1] + Math.cos(i * 0.7854) * 0.5, 0.26, 0.54, white, i * 0.7854));
    windowAt(kit, -0.98, 0.5, 0.69, 0.36, 0.52, white);
    [-0.7, 0.45].forEach((x) => windowAt(kit, x, 0.5, -1.25, 0.4, 0.5, white, Math.PI));
    [-0.72, 0.1].forEach((z) => windowAt(kit, -1.39, 0.5, z, 0.36, 0.5, white, -Math.PI / 2));
    windowAt(kit, 1.15, 0.5, -0.72, 0.36, 0.5, white, Math.PI / 2);
    kit.part('above');
    windowAt(kit, -0.28, 0.5, 0.69, 0.36, 0.52, white);
    kit.part('ground');
    kit.box(0.72, 1.04, 0.1, -0.22, 0.12, 0.69, white);
    kit.box(0.52, 0.94, 0.1, -0.22, 0.12, 0.72, '#b8332b');
    kit.box(0.3, 0.26, 0.11, -0.22, 0.66, 0.725, LAMP);
    kit.ball(0.03, -0.04, 0.56, 0.79, '#e8b94a', 5);
    // 현관마루와 난간
    kit.box(1.86, 0.52, 0.98, -0.52, -0.4, 1.16, '#a4a19a');
    kit.box(1.94, 0.07, 1.04, -0.52, 0.09, 1.17, '#cbb99a');
    kit.box(0.66, 0.1, 0.26, -0.22, -0.04, 1.78, '#cbb99a');
    [-1.41, -0.6, 0.16, 0.37].forEach((x) => {
      kit.spun([[0.05, 0], [0.05, 0.12], [0.075, 0.2], [0.045, 0.42], [0.045, 0.8], [0.08, 0.98]], x, 0.14, 1.6, white, 7, 8);
      if (x < 0.1) [-1, 1].forEach((side) => kit.beam([x, 0.92, 1.6], [x + side * 0.18, 1.1, 1.6], 0.05, white));
    });
    kit.box(0.82, 0.05, 0.06, -1, 0.5, 1.6, white);
    for (let i = 0; i < 6; i += 1) kit.box(0.04, 0.36, 0.04, -1.3 + i * 0.12, 0.15, 1.6, white);
    kit.box(0.06, 0.05, 0.88, -1.41, 0.5, 1.18, white);
    for (let i = 0; i < 6; i += 1) kit.box(0.04, 0.36, 0.04, -1.41, 0.15, 0.82 + i * 0.13, white);
    kit.box(1.98, 0.09, 1.08, -0.52, 1.1, 1.18, white);
    prism(kit, [[1.76, 1.17], [0.66, 1.46], [0.66, 1.14], [1.76, 1.12]], 1.02, () => plum);
    // 붉은 방석을 얹은 흔들의자
    [-1.16, -0.76].forEach((x, i) => kit.within([x, 0.16, 1.2], i ? -0.16 : 0.16, 1, () => {
      const cane = '#8a5530';
      [-1, 1].forEach((side) => {
        kit.beam([side * 0.13, 0.03, -0.2], [side * 0.13, 0, 0.02], 0.03, cane);
        kit.beam([side * 0.13, 0, 0.02], [side * 0.13, 0.05, 0.24], 0.03, cane);
        kit.box(0.03, 0.34, 0.03, side * 0.13, 0.02, 0.13, cane);
        kit.box(0.03, 0.03, 0.3, side * 0.13, 0.35, 0, cane);
        kit.beam([side * 0.13, 0.02, -0.12], [side * 0.13, 0.66, -0.22], 0.035, cane);
      });
      kit.box(0.28, 0.06, 0.28, 0, 0.18, 0.01, '#c8323c');
      kit.beam([0, 0.26, -0.16], [0, 0.62, -0.215], 0.2, cane);
    }));
    kit.part('top');
    // 큰 지붕과 앞의 세모 지붕
    kit.within([bx, 0, bz], 0, 1, () => hipBy(kit, 2.86, 2.26, 1.2, 0.7, 1.4, plum, white, '#695d82', 13));
    const front = -0.62;
    kit.within([front, 0, 0.1], Math.PI / 2, 1, () => gable(kit, 1.5, 1.5, 1.02, 1.42, plum, white, [1.32, 1.16, 1.3]));
    for (let row = 0; row < 4; row += 1) {
      const many = 6 - row;
      for (let i = 0; i < many; i += 1) kit.add(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 8).rotateX(Math.PI / 2), [rose, white, pale][(i + row) % 3], front + (i - (many - 1) / 2) * 0.16, 1.44 + row * 0.13, 0.76);
    }
    kit.add(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 12).rotateX(Math.PI / 2), white, front, 1.94, 0.78);
    kit.add(new THREE.CylinderGeometry(0.12, 0.12, 0.09, 12).rotateX(Math.PI / 2), LAMP, front, 1.94, 0.785);
    [-1, 1].forEach((side) => {
      kit.beam([front + side * 0.78, 1.4, 0.88], [front, 2.45, 0.88], 0.07, white);
      for (let i = 0; i < 5; i += 1) kit.ball(0.045, front + side * (0.68 - i * 0.13), 1.45 + i * 0.176, 0.88, white, 5);
    });
    kit.beam([front, 2.2, 0.88], [front, 2.66, 0.88], 0.06, white);
    // 뾰족탑의 지붕
    kit.tube(0.52, 0.52, 0.42, TOWER[0], 1.3, TOWER[1], rose, 8, Math.PI / 8);
    for (let i = 0; i < 8; i += 1) kit.box(0.24, 0.2, 0.05, TOWER[0] + Math.sin(i * 0.7854) * 0.475, 1.42, TOWER[1] + Math.cos(i * 0.7854) * 0.475, white, i * 0.7854);
    kit.tube(0.68, 0.62, 0.09, TOWER[0], 1.7, TOWER[1], white, 8, Math.PI / 8);
    kit.tube(0.03, 0.7, 1.45, TOWER[0], 1.78, TOWER[1], plum, 8, Math.PI / 8);
    kit.ball(0.07, TOWER[0], 3.25, TOWER[1], '#e8b94a', 6);
    kit.tube(0.008, 0.02, 0.3, TOWER[0], 3.28, TOWER[1], '#e8b94a', 5);
    // 벽돌 굴뚝
    kit.box(0.36, 1.55, 0.36, -0.95, 1.5, -0.62, brick);
    kit.box(0.46, 0.12, 0.46, -0.95, 3.03, -0.62, '#8a4334');
  },
  // 호주 전통집(쿠버페디 땅속집): 붉은 사암 언덕을 파고 들어간 집. 벽에 오팔 줄기가 지나간다.
  dugout(kit) {
    const strata = ['#c9784a', '#dba068', '#b8603a', '#e2b07a'];
    // 층무늬 언덕. levels: 아래부터 [높이, 크기, 그 위의 색]. 앞은 집을 내려고 평평하게 깎여 있다(face).
    const hill = (levels, face = 0.95) => {
      const rings = levels.map(([y, k]) => Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const r = k * (0.98 + 0.2 * scatter(i * 3.7) + 0.07 * scatter(i * 5.1 + y * 7));
        return [Math.cos(a) * 1.6 * r, y, Math.min(Math.sin(a) * 1.4 * r, face)];
      }));
      rings.slice(1).forEach((over, n) => over.forEach((_, i) => {
        const [a, b, c, d] = [rings[n][i], rings[n][(i + 1) % 16], over[(i + 1) % 16], over[i]];
        kit.triangles([a, d, b, b, d, c].flat(), levels[n][2]);
      }));
      [[rings[rings.length - 1], levels[levels.length - 1][2], 1], [rings[0], levels[0][2], 0]].forEach(([ring, color, up]) => {
        for (let i = 1; i < 15; i += 1) kit.triangles((up ? [ring[0], ring[i + 1], ring[i]] : [ring[0], ring[i], ring[i + 1]]).flat(), color);
      });
    };
    hill([[-0.42, 1.12, '#a8573a'], [0.08, 1.06, '#a8573a']], 1.05);
    kit.part('each');
    hill([[0.08, 1.05, strata[0]], [0.42, 1.01, strata[1]], [0.62, 1.02, strata[2]], [1.08, 0.96, strata[3]], [1.35, 0.94, strata[3]]]);
    // 오팔 줄기
    const opals = ['#58d6c8', '#7aa0f4', '#f07aa8', '#9aea86', '#f4b062', '#b48af0'];
    for (let i = 0; i < 26; i += 1) kit.add(new THREE.OctahedronGeometry(0.045 + 0.035 * scatter(i * 2.3), 0), opals[i % 6], (i - 12.5) * 0.1, 1.21 + Math.sin(i * 0.55) * 0.045, 0.95, i);
    [-0.98, 0.98].forEach((x) => windowAt(kit, x, 0.5, 0.97, 0.42, 0.42, '#f3efe4'));
    kit.part('above');
    windowAt(kit, 0, 0.44, 0.97, 0.46, 0.54, '#f3efe4');
    galleryOf(kit, 0.26, 0.94, 2.7, 0.4, '#8a5c34', '#6b4326', 9);
    kit.part('ground');
    // 바위를 파고 단 문
    kit.box(0.98, 1.12, 0.1, 0, 0.06, 0.93, '#8f4a2e');
    kit.box(0.74, 1.02, 0.1, 0, 0.06, 0.96, '#6b4326');
    kit.box(0.58, 0.94, 0.1, 0, 0.06, 0.99, '#2f8f8a');
    kit.box(0.26, 0.24, 0.11, 0, 0.62, 0.995, LAMP);
    kit.ball(0.03, 0.2, 0.5, 1.06, '#e8b94a', 5);
    // 골함석 차양
    prism(kit, [[1.86, 0.98], [0.9, 1.18], [0.9, 1.12], [1.86, 0.92]], 1.42, () => '#b4b9bb');
    for (let i = 0; i < 15; i += 1) kit.beam([(i - 7) * 0.2, 1, 1.87], [(i - 7) * 0.2, 1.2, 0.9], 0.05, i === 4 || i === 5 || i === 11 ? '#b0704c' : '#cfd3d4');
    kit.box(2.9, 0.08, 0.08, 0, 0.86, 1.76, '#7a5232');
    [-1.34, -0.5, 0.5, 1.34].forEach((x) => kit.tube(0.045, 0.055, 1.3, x, -0.4, 1.76, '#8a6240', 6));
    // 차양 밑: 의자와 오팔이 든 양동이
    kit.box(0.62, 0.06, 0.24, -0.98, 0.3, 1.32, '#a87446');
    [-1.22, -0.74].forEach((x) => kit.box(0.06, 0.72, 0.2, x, -0.4, 1.32, '#8a5c34'));
    kit.tube(0.15, 0.11, 0.24, 0.92, 0.04, 1.36, '#8f979b', 9);
    for (let i = 0; i < 6; i += 1) kit.add(new THREE.OctahedronGeometry(0.065, 0), opals[i], 0.92 + Math.cos(i) * 0.075, 0.3 + (i % 2) * 0.04, 1.36 + Math.sin(i) * 0.075, i);
    kit.part('ground');
    // 언덕에서 굴러 내린 바위와, 굴에서 퍼낸 하얀 흙더미
    [[1.72, 0.1, -0.7, 0.34], [-1.8, 0.05, -0.35, 0.3], [-0.9, 0.05, -1.62, 0.36], [0.9, 0.02, -1.66, 0.24]].forEach(([x, y, z, r], i) => kit.add(new THREE.DodecahedronGeometry(r, 0), strata[i % 3], x, y, z, i));
    [[1.62, 1.28, 0.42, 0.44], [1.34, 1.62, 0.26, 0.24], [-1.66, 1.2, 0.32, 0.3]].forEach(([x, z, r, h], i) => kit.tube(0.05, r, h + 0.4, x, -0.4, z, i % 2 ? '#e6d2b4' : '#efe0c8', 9, i));
    kit.part('top');
    // 언덕의 꼭대기와 숨구멍
    hill([[1.35, 0.94, strata[0]], [1.62, 0.86, strata[1]], [1.84, 0.7, strata[2]], [2.02, 0.46, strata[0]], [2.1, 0.2, strata[1]]]);
    [[-0.72, 1.7, 0.3, 0.62], [0.62, 1.8, -0.12, 0.66], [0.1, 2, -0.62, 0.42]].forEach(([x, y, z, h]) => {
      kit.tube(0.075, 0.075, h, x, y, z, '#f3efe4', 9);
      kit.tube(0.02, 0.15, 0.1, x, y + h + 0.05, z, '#b4b9bb', 9);
      kit.tube(0.085, 0.085, 0.06, x, y + h - 0.02, z, '#b0704c', 9);
    });
    [[1.12, 1.72, -0.42, 0.2], [1.3, 1.6, -0.12, 0.14], [-1.1, 1.72, -0.5, 0.22], [-0.42, 1.9, 0.5, 0.13], [-1.34, 1.6, -0.1, 0.14], [0.3, 1.74, -0.95, 0.17]].forEach(([x, y, z, r]) => kit.add(new THREE.IcosahedronGeometry(r, 0), '#8f9a5e', x, y, z));
  },
  // 앞이 트인 대장간. 왼쪽 안에 화덕이 있고, 모루는 앞마당에 있다.
  forge(kit) {
    const [wood, dark] = ['#8a5c34', '#5f4129'];
    const greys = ['#a5a6a5', '#b5b4af', '#969899', '#8a8b8c'];
    kit.box(3.1, 0.5, 2.6, 0, -0.44, -0.1, '#77797b');
    // 뒤와 왼쪽만 돌벽이다.
    kit.box(2.76, 1.5, 0.22, 0, 0, -1.2, '#6f7070');
    kit.box(0.22, 1.5, 1.7, -1.28, 0, -0.4, '#6f7070');
    for (let row = 0; row < 5; row += 1) {
      const shift = row % 2 ? 0.1 : -0.1;
      for (let i = 0; i < 6; i += 1) kit.box(0.43, 0.27, 0.3, -1.15 + i * 0.46 + shift * 0.6, 0.07 + row * 0.29, -1.2, greys[(i * 3 + row * 2) % 4]);
      for (let i = 0; i < 4; i += 1) kit.box(0.3, 0.27, 0.42, -1.28, 0.07 + row * 0.29, -1 + i * 0.45 + shift * 0.6, greys[(i + row * 3) % 4]);
    }
    // 기둥과 들보
    [[-1.28, 0.95], [1.28, 0.95], [1.28, -1.12]].forEach(([x, z]) => kit.box(0.17, 1.55, 0.17, x, 0.05, z, wood));
    [[1.28, 0.95, -0.5], [-1.28, 0.95, 0.5]].forEach(([x, z, lean]) => kit.beam([x, 1.05, z], [x + lean, 1.52, z], 0.09, dark));
    gable(kit, 3.3, 2.9, 0.95, 1.62, '#5a4a44', wood, [2.76, 2.1, 1.5]);
    // 화덕과 굴뚝
    kit.box(1.06, 0.82, 0.86, -0.66, 0.05, -0.66, '#8a8b8c');
    kit.box(1.16, 0.1, 0.96, -0.66, 0.82, -0.66, '#a5a6a5');
    kit.box(0.8, 0.06, 0.6, -0.66, 0.9, -0.62, '#ff8a2e');
    [[-0.86, -0.7, 0.13], [-0.62, -0.52, 0.15], [-0.44, -0.72, 0.12]].forEach(([x, z, r], i) => kit.add(new THREE.OctahedronGeometry(r, 0), LAMP, x, 0.99, z, i));
    kit.box(0.52, 0.36, 0.05, -0.66, 0.24, -0.24, LAMP);
    kit.tube(0.36, 0.72, 0.4, -0.66, 1.24, -0.7, '#6a6c6e', 4, Math.PI / 4);
    kit.box(0.5, 1.5, 0.5, -0.66, 1.5, -0.7, '#9a9a98');
    kit.box(0.62, 0.12, 0.62, -0.66, 3, -0.7, '#7f8082');
    // 숫돌
    kit.box(0.09, 0.62, 0.09, 0.62, 0.05, -0.7, wood);
    kit.box(0.09, 0.62, 0.09, 1, 0.05, -0.7, wood);
    kit.add(new THREE.CylinderGeometry(0.3, 0.3, 0.13, 14).rotateZ(Math.PI / 2), '#c0beb6', 0.81, 0.62, -0.7);
    kit.beam([0.55, 0.62, -0.7], [1.08, 0.62, -0.7], 0.05, dark);
    // 벽에 건 연장
    kit.box(1.3, 0.07, 0.06, 0.6, 1.22, -1.03, dark);
    [[0.1, 0.42], [0.42, 0.5], [0.78, 0.36], [1.1, 0.46]].forEach(([x, long], i) => {
      kit.box(0.05, long, 0.05, x, 1.24 - long, -1, i % 2 ? '#8d9cb0' : wood);
      kit.box(0.17, 0.09, 0.08, x, 1.2 - long, -1, '#4a5360');
    });
    // 나무 밑동에 올린 모루
    kit.tube(0.19, 0.23, 0.42, 0.4, 0, 1.45, wood, 9);
    kit.tube(0.15, 0.15, 0.425, 0.4, 0, 1.45, '#c99a62', 9);
    kit.box(0.32, 0.08, 0.2, 0.4, 0.42, 1.45, '#4a5360');
    kit.box(0.17, 0.12, 0.14, 0.4, 0.5, 1.45, '#4a5360');
    kit.box(0.46, 0.13, 0.22, 0.36, 0.61, 1.45, '#5c6676');
    kit.box(0.46, 0.02, 0.22, 0.36, 0.74, 1.45, '#a9b4c0');
    kit.add(new THREE.ConeGeometry(0.09, 0.26, 8).rotateZ(-Math.PI / 2), '#5c6676', 0.71, 0.68, 1.45);
    kit.box(0.3, 0.03, 0.07, 0.34, 0.76, 1.45, LAMP);
    // 물통
    kit.tube(0.24, 0.21, 0.5, 1.12, 0, 1.2, wood, 10);
    [0.08, 0.36].forEach((y) => kit.tube(0.245, 0.24, 0.05, 1.12, y, 1.2, '#4a5360', 10));
    kit.tube(0.2, 0.2, 0.02, 1.12, 0.49, 1.2, '#4fb4d8', 10);
    // 처마에 건 간판
    [0.58, 0.98].forEach((x) => kit.box(0.03, 0.2, 0.03, x, 1.34, 1.06, '#4a5360'));
    kit.box(0.56, 0.34, 0.06, 0.78, 1.02, 1.06, '#e6d3a4');
    kit.box(0.3, 0.09, 0.03, 0.78, 1.2, 1.1, '#4a5360');
    kit.box(0.06, 0.16, 0.03, 0.78, 1.06, 1.1, '#7a4d2b');
  },
  // 나무꾼 집: 왼쪽은 통나무 방, 오른쪽은 장작을 쌓는 트인 헛간, 앞마당에 모탕
  lumber(kit) {
    const [wood, dark, cut] = ['#a9763f', '#6b4c34', '#e0bd86'];
    const woods = [wood, '#b98449', '#9c6b38'];
    // 긴 쪽이 Z인 통나무. 양 끝은 잘린 면이다.
    const log = (r, long, x, y, z, color) => kit.add(new THREE.CylinderGeometry(r, r, long, 7).rotateX(Math.PI / 2), (a, b, c) => (Math.abs(c) > long / 2 - 0.01 ? cut : color), x, y, z);
    kit.box(3, 0.5, 2.1, 0, -0.44, -0.4, '#8d8577');
    kit.box(1.4, 1.5, 1.6, -0.68, 0.02, -0.42, '#6e4a28');
    for (let i = 0; i < 6; i += 1) {
      const y = 0.17 + i * 0.235;
      [-1.22, 0.38].forEach((z) => kit.add(new THREE.CylinderGeometry(0.13, 0.13, 1.72, 7).rotateZ(Math.PI / 2), woods[i % 3], -0.68, y, z));
      [-1.38, 0.02].forEach((x) => log(0.13, 1.86, x, y + 0.11, -0.42, woods[(i + 1) % 3]));
    }
    kit.box(0.54, 1, 0.1, -0.62, 0.05, 0.48, '#5f4129');
    kit.ball(0.04, -0.44, 0.55, 0.55, cut, 6);
    windowAt(kit, -1.5, 0.6, -0.45, 0.44, 0.38, '#5f4129', -Math.PI / 2);
    // 헛간: 기둥, 뒷벽, 장작
    [[1.36, 0.42], [1.36, -1.24], [0.2, 0.42]].forEach(([x, z]) => kit.box(0.15, 1.6, 0.15, x, 0, z, dark));
    for (let i = 0; i < 6; i += 1) kit.box(0.2, 1.5, 0.08, 0.28 + i * 0.205, 0.04, -1.26, woods[i % 3]);
    for (let row = 0; row < 4; row += 1) for (let i = 0; i < 4 - (row % 2); i += 1) log(0.13, 1.1, 0.34 + i * 0.26 + (row % 2) * 0.13, 0.19 + row * 0.225, -0.55, woods[(row + i) % 3]);
    kit.within([0, 0, -0.4], 0, 1, () => gable(kit, 3.3, 2.5, 0.95, 1.58, '#5d7350', '#8a5c34', [2.86, 1.66, 1.46]));
    // 모탕에 꽂힌 도끼
    kit.tube(0.25, 0.28, 0.34, -0.4, 0, 1.25, dark, 10);
    kit.tube(0.22, 0.22, 0.345, -0.4, 0, 1.25, cut, 10);
    kit.beam([-0.36, 0.42, 1.25], [0.02, 0.72, 1.3], 0.05, '#8a5c34');
    kit.box(0.2, 0.17, 0.06, -0.4, 0.3, 1.25, '#6f7b8a');
    // 켜다 만 통나무를 얹은 톱질대
    [-1.62, -1.14].forEach((x) => [-1, 1].forEach((s) => kit.beam([x, 0, 1.2 + s * 0.2], [x, 0.52, 1.2 - s * 0.13], 0.06, dark)));
    kit.add(new THREE.CylinderGeometry(0.11, 0.11, 0.95, 8).rotateZ(Math.PI / 2), (a) => (Math.abs(a) > 0.46 ? cut : wood), -1.38, 0.5, 1.2);
    kit.box(0.02, 0.1, 0.56, -1.24, 0.56, 1.24, '#c9d0d8');
    kit.box(0.05, 0.16, 0.06, -1.24, 0.54, 1.52, dark);
  },
  // 채석장: 계단처럼 깎아낸 바위와 돌을 들어 올리는 기중기
  quarry(kit) {
    const greys = ['#a5a6a5', '#b5b4af', '#969899', '#c0beb6'];
    const [wood, dark, rope] = ['#a9763f', '#6b4c34', '#e6d3a4'];
    kit.tube(1.85, 1.95, 0.4, 0, -0.37, 0, '#a49b88', 13);
    // 깎아낸 단. 단마다 결이 다른 돌덩이로 나눈다.
    [[2.5, 1.62, 0.7, -0.1, -1.25, 5], [2.1, 1.08, 0.62, -0.25, -0.62, 4], [1.5, 0.56, 0.6, -0.5, -0.04, 3]].forEach(([w, h, d, x, z, many], row) => {
      kit.box(w, h, d, x, -0.05, z, '#85878a');
      for (let i = 0; i < many; i += 1) {
        const wide = w / many;
        [0, 1].forEach((half) => kit.box(wide - 0.04, h / 2 - 0.03, d + 0.06 + 0.07 * scatter(row * 9 + i * 3 + half), x - w / 2 + wide * (i + 0.5), half * (h / 2) - 0.03, z, greys[(i * 3 + row + half * 2) % 4]));
      }
      kit.box(w + 0.03, 0.05, d + 0.05, x, h - 0.04, z, '#cfccc2');
    });
    // 깎지 않은 바위
    [[0.72, 1.25, 0.1, -1.05, '#8f9294', 3], [0.5, 1.5, -0.05, -0.5, '#a3a5a7', 7], [0.55, -1.45, 0.05, -0.95, '#9a9c9e', 11], [0.42, -0.6, 1.6, -1.3, '#a3a5a7', 13], [0.34, 0.35, 1.6, -1.35, '#8f9294', 17]].forEach(([r, x, y, z, color, turn]) => kit.add(new THREE.DodecahedronGeometry(r, 0), color, x, y, z, turn));
    // 기중기
    [[0.62, 0.62], [1.42, 0.62], [1.02, -0.1]].forEach(([x, z]) => kit.beam([x, -0.02, z], [1.02, 2.2, 0.32], 0.1, wood));
    kit.beam([0.74, 0.8, 0.5], [1.3, 0.8, 0.5], 0.07, dark);
    kit.beam([1.22, 1.95, 0.12], [-0.1, 2.42, 1], 0.1, dark);
    kit.beam([-0.1, 2.4, 1], [-0.1, 1.24, 1], 0.03, rope);
    kit.beam([-0.1, 2.4, 1], [1.02, 1.02, 0.52], 0.03, rope);
    kit.add(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 10).rotateZ(Math.PI / 2), wood, 1.02, 0.95, 0.52);
    kit.box(0.42, 0.3, 0.34, -0.1, 0.9, 1, '#c0beb6');
    kit.box(0.44, 0.31, 0.05, -0.1, 0.895, 1, rope);
    // 다듬던 돌과 정
    kit.box(0.56, 0.34, 0.42, -0.85, 0, 1.05, '#b5b4af', 0.2);
    kit.box(0.05, 0.22, 0.05, -0.8, 0.32, 1.05, '#4a5360');
  },
  // 베 짜는 집: 앞마루에 베틀이 있고, 마당에 물들인 천을 널어둔다.
  loom(kit) {
    const [wood, dark, wall] = ['#8a5c34', '#5f4129', '#efe2c8'];
    const dyes = ['#c8443a', '#3f7fc4', '#f0c65c', '#4f9a6a'];
    kit.box(2.9, 0.5, 2.4, 0, -0.38, -0.3, '#8d8577');
    kit.box(2.4, 1.45, 1.25, 0, 0.1, -0.78, wall);
    [-1.2, -0.05, 1.2].forEach((x) => kit.box(0.12, 1.45, 0.12, x, 0.1, -0.16, wood));
    [-1.2, 1.2].forEach((x) => kit.box(0.12, 1.45, 0.12, x, 0.1, -1.4, wood));
    kit.box(2.5, 0.09, 0.1, 0, 1.4, -0.15, wood);
    kit.box(0.52, 1, 0.08, 0.55, 0.12, -0.14, dark);
    windowAt(kit, -0.62, 0.62, -0.14, 0.62, 0.42, dark);
    windowAt(kit, 1.21, 0.62, -0.78, 0.46, 0.4, dark, Math.PI / 2);
    windowAt(kit, -1.21, 0.62, -0.78, 0.46, 0.4, dark, -Math.PI / 2);
    [-1.2, 1.2].forEach((x) => kit.box(0.13, 1.45, 0.13, x, 0.1, 0.68, wood));
    kit.within([0, 0, -0.32], 0, 1, () => gable(kit, 3, 2.7, 1, 1.55, '#b5694a', wood, [2.46, 1.5, 1.45]));
    // 베틀: 비스듬히 건 날실에 줄무늬 천이 반쯤 짜였다.
    [-0.86, -0.1].forEach((x) => {
      kit.beam([x, 0.12, 0.62], [x, 1.18, 0.22], 0.07, wood);
      kit.beam([x, 0.12, 0.14], [x, 0.62, 0.62], 0.06, dark);
    });
    [[1.14, 0.24], [0.55, 0.47], [0.32, 0.56]].forEach(([y, z]) => kit.beam([-0.92, y, z], [-0.04, y, z], 0.07, dark));
    for (let i = 0; i < 7; i += 1) {
      const k = i / 7;
      kit.beam([-0.8, mix(0.36, 1.1, k), mix(0.57, 0.29, k)], [-0.16, mix(0.36, 1.1, k), mix(0.57, 0.29, k)], 0.1, i < 4 ? dyes[i % 4] : '#f7f0de');
    }
    // 빨랫줄에 넌 천
    [[0.4, 1.62], [1.62, 1.08]].forEach(([x, z]) => kit.box(0.08, 1.35, 0.08, x, 0, z, wood));
    kit.beam([0.4, 1.28, 1.62], [1.62, 1.28, 1.08], 0.025, '#e6d3a4');
    kit.within([1.01, 0, 1.35], Math.atan2(0.54, 1.22), 1, () => [[-0.42, 0.82, 0], [0, 0.95, 1], [0.41, 0.74, 2]].forEach(([x, long, i]) => {
      kit.box(0.34, long, 0.035, x, 1.29 - long, 0, dyes[i]);
      kit.box(0.35, 0.06, 0.045, x, 1.29 - long + 0.1, 0, '#f7f0de');
    }));
    // 짠 옷감을 올려두는 평상
    kit.box(0.62, 0.07, 0.86, -1.32, 0.26, 1.02, wood);
    [[-1.55, 0.68], [-1.09, 0.68], [-1.55, 1.36], [-1.09, 1.36]].forEach(([x, z]) => kit.box(0.07, 0.27, 0.07, x, 0, z, dark));
  },
  // 창고: 바닥을 띄운 큰 헛간. 앞에 비탈길과 두 짝 문이 있다.
  depot(kit) {
    const [wood, dark, pale] = ['#b98449', '#6b4c34', '#e6d3a4'];
    [-1.08, 0, 1.08].forEach((x) => [-1.16, -0.35, 0.44].forEach((z) => kit.tube(0.16, 0.2, 0.7, x, -0.4, z, '#a5a6a5', 7)));
    kit.box(2.62, 0.14, 2.02, 0, 0.26, -0.36, dark);
    kit.box(2.4, 1.6, 1.8, 0, 0.38, -0.36, '#8a5c34');
    for (let i = 0; i < 9; i += 1) [0.56, -1.28].forEach((z) => kit.box(0.25, 1.55, 0.07, -1.08 + i * 0.27, 0.4, z, i % 2 ? wood : '#a9763f'));
    for (let i = 0; i < 7; i += 1) [-1.22, 1.22].forEach((x) => kit.box(0.07, 1.55, 0.24, x, 0.4, -1.13 + i * 0.257, i % 2 ? wood : '#a9763f'));
    [-1.22, 1.22].forEach((x) => [0.56, -1.28].forEach((z) => kit.box(0.14, 1.62, 0.14, x, 0.38, z, dark)));
    // 두 짝 문
    [-0.31, 0.31].forEach((x) => {
      kit.box(0.6, 1.16, 0.06, x, 0.4, 0.61, '#c99a62');
      [0.42, 1.44].forEach((y) => kit.box(0.6, 0.1, 0.05, x, y, 0.64, dark));
      kit.beam([x - 0.25, 0.54, 0.65], [x + 0.25, 1.44, 0.65], 0.07, dark);
      kit.ball(0.04, x * 0.3, 0.98, 0.69, pale, 6);
    });
    // 세모난 쪽이 앞을 본다.
    kit.within([0, 0, -0.36], Math.PI / 2, 1, () => gable(kit, 2.5, 3, 1.35, 1.98, '#8c4a36', dark, [1.9, 2.44, 1.9]));
    // 지붕 밑 다락문과 도르래
    kit.box(0.5, 0.44, 0.06, 0, 1.98, 0.58, LAMP);
    kit.box(0.62, 0.06, 0.1, 0, 2.42, 0.58, dark);
    [-0.28, 0.28].forEach((x) => kit.box(0.06, 0.46, 0.09, x, 1.97, 0.58, dark));
    kit.beam([0, 2.68, 0.2], [0, 2.68, 1.24], 0.1, dark);
    kit.beam([0, 2.66, 1.16], [0, 2.02, 1.16], 0.03, pale);
    kit.ball(0.17, 0, 1.9, 1.16, '#dcc79a', 8);
    // 비탈길
    prism(kit, [[1.55, 0], [0.66, 0.38], [0.6, 0.38], [0.6, -0.1], [1.55, -0.1]], 0.5, () => '#9c6b38');
    for (let i = 0; i < 4; i += 1) kit.box(0.9, 0.05, 0.06, 0, 0.3 - i * 0.093, 0.86 + i * 0.2, dark);
  },
  // 우물: 돌로 두른 둥근 우물에 작은 지붕과 두레박
  well(kit) {
    const [wood, dark, stones] = ['#8a5c34', '#5f4129', ['#a5a6a5', '#969899', '#b4b3ae', '#8d8f8f']];
    kit.tube(0.9, 0.95, 0.1, 0, -0.05, 0, '#c0b69f', 12);
    for (let i = 0; i < 22; i += 1) {
      const [row, angle] = [i < 11 ? 0 : 1, (i % 11) * 0.5712 + (i < 11 ? 0 : 0.2856)];
      kit.within([Math.sin(angle) * 0.53, 0.02 + row * 0.23, Math.cos(angle) * 0.53], angle, 1, () => kit.box(0.35, 0.24, 0.2, 0, 0, 0, stones[(i * 7) % 4]));
    }
    kit.tube(0.48, 0.48, 0.3, 0, 0, 0, '#3f7f9c', 14);
    kit.tube(0.36, 0.36, 0.012, 0.04, 0.3, 0.03, '#6fc3de', 12);
    [-0.66, 0.66].forEach((x) => kit.box(0.11, 1.5, 0.11, x, 0, 0, wood));
    kit.beam([-0.74, 1.24, 0], [0.86, 1.24, 0], 0.09, dark);
    kit.beam([0.86, 1.24, 0], [0.86, 1.05, 0.12], 0.05, dark);
    kit.beam([0.1, 1.24, 0], [0.1, 0.84, 0], 0.025, '#e6d3a4');
    kit.tube(0.13, 0.1, 0.2, 0.1, 0.64, 0, wood, 9);
    kit.tube(0.11, 0.11, 0.012, 0.1, 0.835, 0, '#6fc3de', 9);
    gable(kit, 1.75, 1.3, 0.48, 1.5, '#b5694a', dark, [1.3, 0.8, 1.42]);
  },
  flowers(kit) {
    kit.tube(0.78, 0.84, 0.16, 0, -0.1, 0, '#7a5a3c', 11);
    for (let i = 0; i < 9; i += 1) kit.ball(0.12, Math.cos(i * 0.698) * 0.8, 0.02, Math.sin(i * 0.698) * 0.8, i % 2 ? '#b4b6b8' : '#9a9a98', 6);
    const petals = ['#f2718c', '#ffd24d', '#ffffff', '#b58be0', '#ff9a5c'];
    for (let i = 0; i < 17; i += 1) {
      const [r, a] = [0.64 * Math.sqrt((i + 0.5) / 17), i * 2.4];
      const [x, z, h] = [Math.cos(a) * r, Math.sin(a) * r, 0.24 + 0.16 * scatter(i)];
      kit.beam([x, 0, z], [x, h, z], 0.03, '#4f9450');
      kit.ball(0.09, x, h, z, petals[i % 5], 6);
      kit.ball(0.04, x, h + 0.07, z, i % 5 === 1 ? '#c9762c' : '#ffd24d', 5);
    }
  },
  tower(kit) {
    kit.tube(0.7, 0.78, 0.2, 0, -0.12, 0, '#8d8f8f', 9);
    [[0.52, 0.34], [0.43, 0.3], [0.34, 0.26], [0.26, 0.22], [0.17, 0.18]].reduce((y, [r, h], i) => {
      const stone = new THREE.IcosahedronGeometry(r, 1).scale(1, (h / r) * 0.62, 0.92);
      kit.add(stone, ['#a5a6a5', '#b9b7b0', '#97999a', '#adaca7', '#c3c1ba'][i], (scatter(i) - 0.5) * 0.08, y + h * 0.5, (scatter(i + 0.4) - 0.5) * 0.08, i);
      return y + h;
    }, 0.06);
  },
  fire(kit) {
    for (let i = 0; i < 8; i += 1) kit.ball(0.13, Math.cos(i * 0.785) * 0.5, 0.02, Math.sin(i * 0.785) * 0.5, i % 2 ? '#9a9a98' : '#7f8082', 6);
    for (let i = 0; i < 4; i += 1) kit.beam([Math.cos(i * 1.57) * 0.36, 0.02, Math.sin(i * 1.57) * 0.36], [Math.cos(i * 1.57) * -0.06, 0.4, Math.sin(i * 1.57) * -0.06], 0.1, '#6b4c34');
    kit.tube(0.001, 0.2, 0.62, 0, 0.12, 0, '#ff8a2e', 6);
    kit.tube(0.001, 0.12, 0.4, 0.02, 0.14, 0.12, LAMP, 5);
  },
};

// 마을 사람. 나라마다 옷이 다르다.
const FOLK = {
  대한민국: { coat: '#f3efe4', skirt: '#4f7fb5', trim: '#d2554b', hat: '#2f2a28' },
  일본: { coat: '#4a5a8c', skirt: '#33406b', trim: '#e9e2d0', hat: '#c9a566' },
  중국: { coat: '#c23f35', skirt: '#7d2a26', trim: '#e8b94a', hat: '#33302f' },
  우즈베키스탄: { coat: '#2f7fa8', skirt: '#7a3f9a', trim: '#e8a02e', hat: '#26344f' },
  인도: { coat: '#f3e3c0', skirt: '#d9782e', trim: '#b8332b', hat: '#c8323c', skin: '#b97f54' },
  이집트: { coat: '#f5efe0', skirt: '#efe6d0', trim: '#2f8f8a', hat: '#f8f3e6', skin: '#c08a5a' },
  프랑스: { coat: '#3f5f9a', skirt: '#5a4a3f', trim: '#f3efe4', hat: '#b8332b' },
  페루: { coat: '#c8323c', skirt: '#3a3340', trim: '#e8a02e', hat: '#2f8f8a', skin: '#c48c5e' },
  러시아: { coat: '#c8323c', skirt: '#2f4f8a', trim: '#f3efe4', hat: '#7a5a42' },
  미국: { coat: '#c04a3a', skirt: '#3f5f9a', trim: '#f3efe4', hat: '#b98449' },
  호주: { coat: '#d9b45a', skirt: '#6b5a3c', trim: '#2f6f4a', hat: '#9a6a3c' },
};
// 머리에 쓴 것. 바닥은 머리 꼭대기쯤
const HATS = {
  대한민국(kit, hat) {
    kit.tube(0.28, 0.28, 0.02, 0, 0.98, 0, hat, 14);
    kit.tube(0.11, 0.13, 0.16, 0, 0.98, 0, hat, 10);
  },
  일본: (kit, hat) => kit.tube(0.001, 0.32, 0.17, 0, 0.93, 0, hat, 12),
  중국(kit, hat, trim) {
    kit.tube(0.12, 0.17, 0.1, 0, 0.95, 0, hat, 10);
    kit.ball(0.04, 0, 1.07, 0, trim, 6);
  },
  우즈베키스탄(kit, hat, trim) {
    kit.tube(0.13, 0.175, 0.13, 0, 0.91, 0, hat, 4);
    kit.tube(0.178, 0.182, 0.035, 0, 0.905, 0, trim, 4);
  },
  인도(kit, hat, trim) {
    kit.add(new THREE.TorusGeometry(0.135, 0.062, 6, 12).rotateX(Math.PI / 2), hat, 0, 0.945, 0);
    kit.ball(0.13, 0, 0.965, 0, hat, 8);
    kit.ball(0.035, 0, 0.98, 0.18, trim, 6);
  },
  이집트(kit, hat, trim) {
    kit.add(new THREE.SphereGeometry(0.195, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5).rotateX(-0.3), hat, 0, 0.84, -0.02);
    kit.box(0.34, 0.26, 0.05, 0, 0.62, -0.16, hat);
    kit.tube(0.187, 0.192, 0.03, 0, 0.93, -0.02, trim, 12);
  },
  프랑스(kit, hat) {
    kit.add(new THREE.SphereGeometry(0.2, 10, 6).scale(1, 0.34, 1).rotateZ(0.18), hat, 0.03, 0.985, 0);
    kit.beam([0.03, 1.02, 0], [0.04, 1.09, 0], 0.025, hat);
  },
  페루(kit, hat, trim) {
    kit.tube(0.05, 0.178, 0.22, 0, 0.88, 0, hat, 9);
    kit.tube(0.172, 0.182, 0.045, 0, 0.88, 0, trim, 9);
    kit.ball(0.05, 0, 1.12, 0, trim, 6);
    [-1, 1].forEach((side) => kit.box(0.05, 0.2, 0.1, side * 0.165, 0.7, 0, hat));
  },
  // 귀를 덮는 털모자
  러시아(kit, hat) {
    kit.tube(0.18, 0.2, 0.14, 0, 0.9, 0, hat, 10);
    kit.add(new THREE.SphereGeometry(0.18, 10, 5).scale(1, 0.4, 1), hat, 0, 1.03, 0);
    kit.box(0.27, 0.12, 0.05, 0, 0.92, 0.175, '#a07e60');
    [-1, 1].forEach((side) => kit.box(0.055, 0.24, 0.15, side * 0.18, 0.69, -0.01, '#a07e60'));
  },
  // 챙이 말려 올라간 카우보이 모자
  미국(kit, hat, trim) {
    kit.add(new THREE.CylinderGeometry(0.28, 0.28, 0.025, 14).scale(0.86, 1, 1.12), hat, 0, 0.955, 0);
    [-1, 1].forEach((side) => kit.beam([side * 0.235, 0.985, -0.17], [side * 0.235, 0.985, 0.17], 0.06, hat));
    kit.tube(0.115, 0.15, 0.19, 0, 0.955, 0, hat, 10);
    kit.tube(0.152, 0.156, 0.04, 0, 0.965, 0, trim, 10);
    kit.box(0.05, 0.03, 0.17, 0, 1.135, 0, '#94683a');
  },
  // 파리를 쫓는 코르크를 매단 모자
  호주(kit, hat, trim) {
    kit.tube(0.27, 0.3, 0.03, 0, 0.945, 0, hat, 14);
    kit.tube(0.12, 0.155, 0.15, 0, 0.96, 0, hat, 10);
    kit.tube(0.157, 0.16, 0.04, 0, 0.97, 0, trim, 10);
    for (let i = 0; i < 9; i += 1) kit.tube(0.02, 0.02, 0.045, Math.sin(i * 0.698 + 0.35) * 0.28, 0.85, Math.cos(i * 0.698 + 0.35) * 0.28, '#ecd3a4', 5);
  },
};
// 팔의 모양: 오른손이 가는 자리. 왼손은 마주 본다. down 내린 것, wide 손을 잡으려고 벌린 것, up 든 것, front 앞으로 모은 것
const ARMS = { down: [0.2, 0.42, 0.1], wide: [0.42, 0.52, 0.03], up: [0.3, 0.94, 0.05], front: [0.09, 0.56, 0.25] };
// 마을 사람 한 명의 조각들. wear: 나라의 옷 대신 입을 것과 머리(FEAST_TOPS의 이름)와 치마폭, held(kit): 손에 든 것. 축제의 사람들도 이것으로 만든다(feasts.js).
function folkParts(country, { wear = {}, arms = 'down', cap, held } = {}) {
  const { coat, skirt, trim, hat, skin = '#e9b98f', top, wide = 1 } = { ...FOLK[country], ...wear };
  const kit = landmarkKit(THREE);
  kit.tube(0.14, 0.24 * wide, 0.42, 0, 0, 0, skirt, 9);
  kit.tube(0.11, 0.165, 0.3, 0, 0.36, 0, coat, 9);
  kit.tube(0.17, 0.17, 0.045, 0, 0.38, 0, trim, 9);
  kit.beam([-0.09, 0.64, 0.08], [0.05, 0.42, 0.165], 0.035, trim);
  [-1, 1].forEach((side) => {
    const [x, y, z] = ARMS[arms];
    kit.beam([side * 0.12, 0.62, 0], [side * x, y, z], 0.085, coat);
    kit.ball(0.04, side * x, y + (arms === 'up' ? 0.03 : -0.02), z + 0.02, skin, 6);
    kit.ball(0.02, side * 0.06, 0.83, 0.152, '#2b211c', 6);
  });
  kit.ball(0.165, 0, 0.82, 0, skin, 12);
  kit.add(new THREE.SphereGeometry(0.18, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5).rotateX(-0.38), '#3a2b24', 0, 0.835, -0.012);
  (cap || (top ? FEAST_TOPS[top] : HATS[country]))(kit, hat, trim);
  held?.(kit);
  return kit.parts;
}
function buildFolk(mergeGeometries, paint, country) {
  const mesh = new THREE.Mesh(mergeGeometries(folkParts(country)), paint);
  Object.assign(mesh, { castShadow: true, visible: false });
  return mesh;
}

/* ---------- 놓기 ---------- */

// 집마다 한 층의 높이. 층을 올리면 이만큼씩 높아진다.
const STOREY = { cabin: 1.35, stone: 1.55, hanok: 1.5, minka: 1.1, pavilion: 1.66, madrasa: 1.46, haveli: 1.02, nile: 1.3, maison: 0.92, andes: 1.32, terem: 1.3, victorian: 1.22, dugout: 1.27 };
// 일터가 자란 모습. 처음 것부터
const GROWN = { forge: ['forge', 'smithy', 'factory'], ranch: ['ranch', 'farm'], stable: ['stable', 'stud'], helipad: ['helipad', 'helipad 1', 'helipad 2', 'helipad 3'] };
// 어느 나라의 모습인지. style: 내가 골라준 나라의 모습. 고르지 않았으면 서 있는 나라
const dressOf = ({ style, home }) => style || home;
// 그 건물을 어떤 모형으로 그리는지. tier: 몇 번 키웠는지. 집은 두 층까지 올리고, 그다음은 나라마다 다른 아파트가 된다.
// 나라마다 모습이 다른 것은 '종류 나라'라는 모형이 있다(styles.js, decors.js).
function lookOf(item, more = 0) {
  const { kind, home, up, tier = 0, sea } = item;
  if (kind === 'tunnel') return `${sea ? 'tunnel down' : 'tunnel'} ${gateOf({ home, up })}`; // 문의 모습은 고장마다 다르다(tunnels.js).
  if (kind === 'station') return `station ${stationOf({ home, up })}`; // 역도 나라마다 다르다(haul.js). 키워도 모습은 그대로다.
  const now = tier + more;
  const dressed = (name) => (`${name} ${dressOf(item)}` in HOME_MODELS ? `${name} ${dressOf(item)}` : name);
  if (item.show) return `${kind} show ${dressOf(item)}`; // 심을 것을 고르는 동안에는 다 익은 모습으로(crops.js)
  if (!now) return dressed(kind);
  if (GROWN[kind]) return dressed(GROWN[kind][now]);
  if (now < 3) return `${dressed(kind)} ${now}`;
  return dressed('flat');
}
// 층을 올린 집의 이름을 나눈다: 'cabin 대한민국 1' → ['cabin 대한민국', 1]
function floorsOf(look) {
  if (look in HOME_MODELS) return [look, 0];
  const at = look.lastIndexOf(' ');
  return [look.slice(0, at), Number(look.slice(at + 1))];
}
// 그 건물의 크기와 자리들(HOME_SIZE). 키워도 차지하는 땅(size)은 그대로다.
const shapes = new Map();
function shapeOf(item, more = 0) {
  const look = lookOf(item, more);
  const key = `${item.kind} ${look}`;
  if (!shapes.has(key)) {
    const base = { ...HOME_SIZE[item.kind], ...HOME_SIZE[floorsOf(look)[0]] };
    const [name, added] = floorsOf(look);
    shapes.set(key, { ...base, ...(added && { tall: base.tall + added * STOREY[name] }), size: HOME_SIZE[item.kind].size });
  }
  return shapes.get(key);
}
// 모형 조각들. 층을 올린 집은 each와 above를 한 층씩 쌓고 그 위에 top을 얹는다.
function piecesOf(look) {
  const [kind, added] = floorsOf(look);
  const kit = landmarkKit(THREE);
  const cuts = [['ground', 0]];
  kit.part = (name) => cuts.push([name, kit.parts.length]);
  HOME_MODELS[kind](kit);
  const floors = Array.from({ length: added + 1 }, (_, i) => i);
  const spread = { ground: [0], each: floors, above: floors.slice(1), top: [added] };
  return cuts.flatMap(([name, from], i) => {
    const pieces = kit.parts.slice(from, cuts[i + 1]?.[1]);
    return spread[name].flatMap((floor) => pieces.map((piece) => (floor ? piece.clone().translate(0, floor * STOREY[kind], 0) : piece)));
  });
}

// size: 차지하는 반지름(사람 키의 몇 배), tall: 높이, rank: 멀리서 볼 때 먼저 보이는 순서
// 일터에는 stand: 일할 때 서는 자리 [옆, 앞], craft: 두드리는 자리 [옆, 앞], smoke: 연기가 나는 자리 [옆, 위, 앞], post: 이웃이 일하는 자리 [옆, 앞]도 있다.
// pile: 쌓인 만큼 하나씩 나타나는 더미의 자리들 [옆, 위, 앞]. 무엇이 쌓이는지는 town.js의 PILE_MODELS
const HOME_SIZE = {
  hut: { size: 1.45, tall: 2, rank: 3 }, cabin: { size: 1.7, tall: 2.9, rank: 1 }, stone: { size: 1.75, tall: 3, rank: 1 },
  hanok: { size: 2.2, tall: 2.5, rank: 0 }, minka: { size: 2, tall: 3.5, rank: 0 }, pavilion: { size: 2.15, tall: 3.4, rank: 0 },
  madrasa: { size: 2.1, tall: 3.3, rank: 0 }, haveli: { size: 2.2, tall: 3.7, rank: 0 }, nile: { size: 2.2, tall: 2.8, rank: 0 }, maison: { size: 1.85, tall: 4, rank: 0 }, andes: { size: 2, tall: 3.1, rank: 0 },
  terem: { size: 2.1, tall: 4.4, rank: 0 }, victorian: { size: 2.05, tall: 3.6, rank: 0 }, dugout: { size: 2.1, tall: 2.5, rank: 0 },
  forge: { size: 1.9, tall: 3.1, rank: 1, stand: [0.4, 2.08], craft: [0.4, 1.45], smoke: [-0.66, 3.15, -0.7] },
  lumber: { size: 1.95, tall: 2.6, rank: 1, craft: [-0.4, 1.25], post: [-0.4, 1.85], pile: [[0.84, 0.12, 1.05], [1.09, 0.12, 1.05], [1.34, 0.12, 1.05], [1.59, 0.12, 1.05], [0.965, 0.33, 1.05], [1.215, 0.33, 1.05], [1.465, 0.33, 1.05], [1.09, 0.54, 1.05], [1.34, 0.54, 1.05], [1.215, 0.75, 1.05]] },
  quarry: { size: 1.95, tall: 2.5, rank: 1, craft: [-0.85, 1.05], post: [-0.85, 1.65], pile: [[0.62, 0, 1.36], [1.08, 0, 1.3], [1.5, 0, 0.98], [0.86, 0.3, 1.34], [1.3, 0.3, 1.14], [1.08, 0.6, 1.24]] },
  loom: { size: 1.95, tall: 2.6, rank: 1, craft: [-0.48, 0.5], post: [-0.48, 1.16], pile: [[-1.32, 0.43, 0.8], [-1.32, 0.43, 1.02], [-1.32, 0.43, 1.24], [-1.32, 0.61, 0.91], [-1.32, 0.61, 1.13], [-1.32, 0.79, 1.02]] },
  depot: { size: 1.95, tall: 3.3, rank: 1, pile: [[-1.42, 0, 0.98], [-0.95, 0, 1.12], [1.42, 0, 0.98], [0.95, 0, 1.12], [-1.2, 0.4, 1.02], [1.2, 0.4, 1.02], [-0.92, 0, 1.56], [0.92, 0, 1.56], [-0.94, 0.4, 1.36], [0.94, 0.4, 1.36]] },
  well: { size: 1, tall: 2, rank: 3 },
  flowers: { size: 0.85, tall: 0.6, rank: 4, slim: 0.35 }, tower: { size: 0.75, tall: 1.5, rank: 4 }, fire: { size: 0.6, tall: 0.7, rank: 5 },
};

// 건물에 붙은 자리를 땅 위의 자리로 바꾼다. x: 옆, z: 앞
function spotBy(out, { up, way }, [x, z]) {
  const side = new THREE.Vector3().crossVectors(up, way).normalize();
  return out.copy(up).addScaledVector(side, (x * BODY) / RADIUS).addScaledVector(way, (z * BODY) / RADIUS).normalize();
}

// 일터의 굴뚝에서 오르는 연기
function buildSmoke(scene, heightAt, uniforms) {
  const [MOST, PUFFS] = [5, 12]; // 한꺼번에 연기가 나는 굴뚝 수, 굴뚝마다 덩이 수
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.8, flatShading: true }), MOST * PUFFS);
  mesh.material.onBeforeCompile = (shader) => addAir(shader, uniforms);
  Object.assign(mesh, { count: 0, frustumCulled: false, visible: false });
  scene.add(mesh);
  const [side, spot, pose] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Object3D()];
  return {
    // list: 연기가 날 건물이나 화산(big: 굴뚝 연기의 몇 배인지), wind: 바람이 불어가는 쪽, light: 낮이면 1
    update({ list, wind, clock, light }) {
      const works = list.slice(0, MOST);
      mesh.count = works.length * PUFFS;
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) return;
      mesh.material.color.setRGB(mix(0.2, 0.75, light), mix(0.23, 0.75, light), mix(0.34, 0.77, light));
      mesh.material.emissive.setRGB(mix(0.05, 0.42, light), mix(0.06, 0.42, light), mix(0.12, 0.44, light)); // 그늘진 쪽도 연기답게 옅다.
      works.forEach((item, w) => {
        const { up, way, big = 1 } = item;
        const [x, y, z] = item.smoke || shapeOf(item).smoke;
        side.crossVectors(up, way).normalize();
        for (let i = 0; i < PUFFS; i += 1) {
          const k = (clock * 0.16 + i / PUFFS + scatter(w + 0.4)) % 1;
          spot.copy(up).multiplyScalar(heightAt(up) + BODY * (y + 2.6 * k * big)).addScaledVector(side, BODY * (x + 0.16 * Math.sin(i * 2.3 + k * 5) * big)).addScaledVector(way, BODY * z).addScaledVector(wind, BODY * 1.5 * k * k * big);
          pose.position.copy(spot);
          pose.rotation.set(i, clock * 0.3 + i * 2, 0);
          pose.scale.setScalar(BODY * big * (0.1 + 0.26 * k) * (0.75 + 0.5 * scatter(i + 0.3)) * ease(0, 0.12, k) * (1 - ease(0.55, 1, k)));
          pose.updateMatrix();
          mesh.setMatrixAt(w * PUFFS + i, pose.matrix);
        }
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

function buildHomes({ scene, mergeGeometries, uniforms, heightAt, nature, mountains }) {
  const paint = shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }), uniforms, 'home');
  const ROOM = 100; // 모형마다 처음에 마련하는 자리. 모자라면 두 배로 늘린다.
  const SHADE = 2.2; // 그림자는 건물 높이의 몇 배까지 뻗는지. 해는 이보다 낮게 비추지 않는다(life.js의 placeLights).
  const SMALL = 2.2; // 작은 꾸미기(still)는 집이 이보다 크게 그려질 만큼 멀어지면 그리지 않는다.
  // 모형은 처음 그릴 때 만든다. 한 번도 안 지은 것까지 미리 만들지 않는다.
  const meshes = {};
  function meshOf(look) {
    if (!meshes[look]) {
      meshes[look] = copiesOf(mergeGeometries(piecesOf(look)), ROOM, look.startsWith('patch') ? -1 : 0); // 넓은 밭은 땅보다 먼저 그려서 가려진 땅을 셈하지 않게 한다.
    }
    return meshes[look];
  }
  // 같은 모형을 many개까지 한 번에 그리는 메시
  function copiesOf(geometry, many, renderOrder = 0) {
    const mesh = new THREE.InstancedMesh(geometry, paint, many);
    Object.assign(mesh, { count: 0, castShadow: true, receiveShadow: true, frustumCulled: false, visible: false, renderOrder });
    mesh.setColorAt(0, new THREE.Color('#ffffff')); // 유적만 이끼 낀 색으로 물들인다.
    scene.add(mesh);
    return mesh;
  }
  // 자리를 many개보다 넉넉하게 늘린 메시로 바꾼다. 앞에 적어둔 자리와 색은 옮겨 담는다. 이미 넉넉하면 그대로 준다.
  function widen(mesh, many) {
    let room = mesh.instanceMatrix.count;
    if (many <= room) return mesh;
    while (room < many) room *= 2;
    const wide = copiesOf(mesh.geometry, room, mesh.renderOrder);
    wide.instanceMatrix.array.set(mesh.instanceMatrix.array);
    wide.instanceColor.array.set(mesh.instanceColor.array);
    Object.assign(wide, { count: mesh.count, visible: mesh.visible, userData: mesh.userData });
    scene.remove(mesh);
    mesh.dispose(); // 모형은 같이 쓰므로 그대로 둔다.
    return wide;
  }
  const [side, fore, matrix, big, push] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Matrix4(), new THREE.Vector3(), new THREE.Vector3()];
  const lean = new THREE.Matrix4().makeRotationZ(0.09).multiply(new THREE.Matrix4().makeRotationX(-0.05)); // 유적은 기울고 조금 가라앉았다.
  const [fresh, mossy, bright] = [new THREE.Color('#ffffff'), new THREE.Color('#b9c79c'), new THREE.Color(1.4, 1.34, 1.12)];
  let glowing = null; // 눌러서 고른 건물. 조금 밝게 그린다.
  const poseAt = (out, { kind, up, way, relic, lift = 0 }, wide, high) => {
    fore.copy(way).addScaledVector(up, -way.dot(up)).normalize();
    out.makeBasis(side.crossVectors(up, fore), up, fore).scale(big.set(wide, high, wide));
    const sunk = relic && !HOME_SIZE[kind].hall && !HOME_SIZE[kind].moves; // 명소의 유적은 커서 기울이지 않고 이끼만 낀다.
    if (sunk) out.multiply(lean);
    return out.setPosition(side.copy(up).multiplyScalar((heightAt(up) || RADIUS) + lift - (sunk ? high * 0.16 : 0)));
  };
  // 멀리서 크게 그린 건물은 산에 파묻히지 않게 산 반대쪽으로 비켜 세운다. out에는 비켜선 거리가 담긴다.
  const shift = new THREE.Vector3();
  function shiftOf(item, size) {
    shift.set(0, 0, 0);
    if (item.seen !== mountains.news()) Object.assign(item, { seen: mountains.news(), hills: mountains.hillsBy(item.up, 30) });
    item.hills.forEach(({ away, room }) => { if (size > room) shift.addScaledVector(away, Math.min(size - room, 6) * BODY); }); // 너무 비켜서면 바다로 나간다.
    return shift;
  }
  const list = [];
  const blockOf = (item) => (shapeOf(item).block ?? HOME_SIZE[item.kind].size) * BODY; // 차지하는 크기
  // 걸을 때 부딪히는 크기. 차지하는 크기보다 작아서 바싹 붙여 지은 건물 사이로도 지나갈 수 있다.
  const slimOf = (item) => blockOf(item) * (HOME_SIZE[item.kind].slim ?? 0.8);
  let dirty = true;
  let hills = 0; // 산의 모양이 이 번호일 때 건물들의 높이를 셈했다. 돌산이 파이면 발치에 선 채석장도 같이 내려앉는다.
  let lastGrow = 0;
  let news = 0; // 건물이 생기거나 없어지거나 자랄 때마다 하나씩 는다.
  // 멀리서는 내가 지은 것이 마을 집보다 먼저, 크게 키운 것이 더 먼저 보인다.
  const sortByRank = (item) => {
    item.rank = HOME_SIZE[item.kind].rank - (item.mine ? 2 : 0) - (item.relic ? 1 : 0) - (item.tier || 0) * 0.2;
    list.sort((a, b) => a.rank - b.rank);
    dirty = true;
  };

  // 건물이 땅을 차지하게 한다.
  function anchor(item) {
    if (HOME_SIZE[item.kind].level) item.lift = liftOf(item, heightAt);
    item.node = Object.assign(nature.block(item.up, blockOf(item)), { slim: slimOf(item) });
    item.poles = (HOME_SIZE[item.kind].posts || []).map(([x, r, z = 0, slim = r]) => Object.assign(nature.block(spotBy(new THREE.Vector3(), item, [x, z]), r * BODY), { slim: slim * BODY }));
  }

  // 내 밭들. 밭은 땅보다 조금 높아서, 그 위에 서는 것은 흙의 높이에 맞춘다.
  let fields = { news: -1, list: [] };
  const fieldsNow = () => {
    if (fields.news !== news) fields = { news, list: list.filter((item) => isPatch(item) && item.built === 1) };
    return fields.list;
  };
  const bedOf = (item) => (heightAt(item.up) || RADIUS) + item.lift + PATCH.top * BODY;

  // 지을 자리를 보여주는 반투명한 모형
  const ghost = new THREE.Mesh(meshOf('cabin').geometry, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false }));
  ghost.matrixAutoUpdate = false;
  ghost.visible = false;
  scene.add(ghost);

  // 그리는 건물마다 { look 모형, pose 자리와 크기, foot 바닥의 한가운데, reach 거기서 벽과 지붕 끝까지, cast 그림자가 더 뻗는 길이, wide 지구 가운데에서 본 넓이(라디안), seen 지금 화면에 들어오는지 }
  const places = new Map();
  let stale = new Set(); // 다시 적어야 하는 모형들
  // 모형의 끝까지와 꼭대기까지의 길이(사람 키의 몇 배)
  const spans = {};
  function spanOf(look) {
    if (!spans[look]) {
      const { geometry } = meshOf(look);
      geometry.computeBoundingSphere();
      geometry.computeBoundingBox();
      spans[look] = { reach: geometry.boundingSphere.center.length() + geometry.boundingSphere.radius, high: geometry.boundingBox.max.y };
    }
    return spans[look];
  }

  // 멀리서 몇 배로 그리는지. 나라의 명소는 벌써 크게(big) 지어서 그만큼 덜 키운다.
  const growBy = ({ kind }, grow) => Math.max(grow / (HOME_SIZE[kind].big || 1), 1);

  // 담장이 꺾이는 자리와 문에 닿는 자리마다 저절로 서는 모서리 기둥(decors.js의 FENCE_POSTS). 저장하지 않고, 건물이 달라졌을 때만 다시 찾는다.
  // { of 어느 담장의 것인지, pair 만나는 둘, look 모형, up, way }
  const bends = { news: -1, list: [] };
  function bendsNow() {
    if (bends.news === news) return bends.list;
    Object.assign(bends, { news, list: [] });
    const ends = list.filter((item) => HOME_SIZE[item.kind].long && item.built === 1).flatMap((item) => [1, -1].map((s) => {
      const up = spotBy(new THREE.Vector3(), item, [(s * shapeOf(item).long) / 2, 0]);
      return { item, up, out: new THREE.Vector3().crossVectors(item.up, item.way).multiplyScalar(s).normalize() }; // out: 끝에서 바깥으로 나가는 쪽
    }));
    ends.forEach((a, i) => ends.slice(i + 1).forEach((b) => {
      if (a.item === b.item || a.up.distanceTo(b.up) * RADIUS > 0.3 * BODY) return;
      const [wall] = [a, b].filter(({ item }) => item.kind === 'fence');
      if (!wall || (a.item.kind === b.item.kind && a.out.dot(b.out) < -0.995)) return; // 곧게 이어진 담장
      const up = a.up.clone().add(b.up).normalize();
      if (bends.list.some((each) => each.up.distanceTo(up) * RADIUS < 0.3 * BODY)) return;
      const way = new THREE.Vector3().crossVectors(push.subVectors(a.out, b.out), up);
      const look = `corner ${dressOf(wall.item)}`;
      bends.list.push({ kind: 'fence', of: wall.item, pair: [a.item, b.item], look: look in HOME_MODELS ? look : 'corner', up, way: way.lengthSq() > 0.01 ? way.normalize() : wall.item.way.clone(), built: 1 });
    }));
    return bends.list;
  }

  // 모든 건물의 모형과 자리를 정한다. 달라진 것이 있을 때만 부른다. 그리는 것은 showSeen이 한다.
  // key: places의 열쇠(건물. 명소에서 새로 솟는 부분은 건물의 bud), wide와 high: 옆과 위로 몇 배인지, own: 멀리서 크게 그리는 배수
  function setPlace(key, item, look, wide, high, own) {
    const { size, still } = HOME_SIZE[item.kind];
    if (!places.has(key)) places.set(key, { look, pose: new THREE.Matrix4(), foot: new THREE.Vector3(), seen: false });
    const place = places.get(key);
    stale.add(place.look).add(look);
    poseAt(place.pose, item, wide * (0.88 + 0.12 * item.built), wide * high);
    place.foot.setFromMatrixPosition(place.pose);
    if (own > 1 && !still) place.pose.setPosition(place.foot.add(shiftOf(item, size * own * 0.9)));
    const span = spanOf(look);
    Object.assign(place, { look, reach: span.reach * wide * 1.05, cast: span.high * wide * SHADE });
    place.wide = (place.reach + place.cast) / RADIUS;
  }
  function arrange(grow, seconds) {
    dirty = false;
    lastGrow = grow;
    const seen = [];
    const before = new Set(places.keys());
    list.forEach((item) => {
      const { size, still, moves, buds, flat } = HOME_SIZE[item.kind];
      const own = flat ? 1 : growBy(item, grow); // 밭은 땅처럼 멀리서도 제 크기다.
      const covered = flat ? false : still ? grow > SMALL : grow > 1.05 && (item.rank > 3 && grow > 6 ? true : seen.some((other) => other.up.distanceTo(item.up) * RADIUS < (size * own + HOME_SIZE[other.kind].size * growBy(other, grow)) * BODY * 0.8));
      const goal = covered ? 0 : 1;
      item.shown += (goal - item.shown) * follow(9, seconds);
      if (Math.abs(item.shown - goal) < 0.01) item.shown = goal;
      else dirty = true;
      if (!covered && !still && !flat) seen.push(item);
      if (item.rising) {
        item.sunk = Math.max(item.sunk - seconds / HOME_LOOK.rise, 0);
        item.rising = item.sunk > 0;
        dirty = true;
      }
      const more = item.rise && !moves && !buds ? 1 : 0; // 만리장성은 성벽이 이어지는 동안 관문이 그대로다.
      const look = lookOf(item, more);
      if (item.shown === 0 || item.built === 0 || item.hollow) return;
      before.delete(item);
      const wide = BODY * (still ? 1 : own) * item.shown;
      // 키우는 동안에는 새 모습이 앞의 높이에서부터 자라난다.
      const high = more ? mix(shapeOf(item).tall / shapeOf(item, 1).tall, 1, item.rise) : Math.max(item.built * (1 - ease(0, 1, item.sunk || 0)), 0.02);
      setPlace(item, item, look, wide, high, own);
      if (!item.rise || !buds) return;
      // 피라미드는 서 있는 것은 그대로 두고 새 것만 땅에서 솟는다.
      item.bud ||= { of: item };
      before.delete(item.bud);
      setPlace(item.bud, item, `${item.kind} new ${(item.tier || 0) + 1}`, wide, Math.max(item.rise, 0.02), own);
    });
    bendsNow().forEach((corner) => {
      const [seen, high] = [Math.min(...corner.pair.map(({ shown }) => shown)), Math.min(...corner.pair.map(({ sunk = 0 }) => 1 - ease(0, 1, sunk)))];
      if (seen < 0.01) return;
      before.delete(corner);
      setPlace(corner, corner, corner.look, BODY * seen, Math.max(high, 0.02), 1);
    });
    before.forEach((item) => {
      stale.add(places.get(item).look);
      places.delete(item);
    });
  }
  // 화면에 들어오는 건물만 모형마다 모아 그린다. 화면 밖에 있어도 그림자가 들어올 수 있으면 그린다.
  const sight = new THREE.Frustum();
  const [view, ball, from] = [new THREE.Matrix4(), new THREE.Sphere(), new THREE.Vector3()];
  function showSeen(camera) {
    sight.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const far = camera.position.length();
    from.copy(camera.position).divideScalar(far);
    const horizon = Math.acos(Math.min(RADIUS / far, 1)) + HOME_LOOK.edge;
    places.forEach((place) => {
      const { foot, reach, cast, wide, look, seen } = place;
      const spare = seen ? reach * 0.5 : 0; // 가장자리에 걸친 건물이 들락날락하지 않게 나갈 때는 조금 늦게 뺀다.
      ball.set(foot, reach + cast + spare);
      place.seen = from.dot(foot) / foot.length() > Math.cos(Math.min(horizon + wide + Math.sqrt((2 * reach) / RADIUS) + spare / RADIUS, Math.PI)) && sight.intersectsSphere(ball);
      if (place.seen !== seen) stale.add(look);
    });
    if (!stale.size) return;
    const counts = {};
    places.forEach(({ look, pose, seen }, key) => {
      const item = key.of || key;
      if (!seen || !stale.has(look)) return;
      const i = counts[look] || 0;
      counts[look] = i + 1;
      const mesh = (meshes[look] = widen(meshOf(look), i + 1));
      (mesh.userData.items ||= [])[i] = item;
      mesh.setMatrixAt(i, pose);
      mesh.setColorAt(i, (item.relic && mossy) || (item === glowing && bright) || fresh);
    });
    stale.forEach((look) => {
      const mesh = meshOf(look);
      mesh.count = counts[look] || 0;
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) return;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
    });
    stale = new Set();
  }
  // 유전의 펌프처럼 끄덕이는 것. 건물의 자리를 그대로 빌려 쓰므로 자라는 중이거나 멀리서 크게 그릴 때도 따라간다.
  const arms = {};
  const [turned, tilted] = [new THREE.Matrix4(), new THREE.Matrix4()];
  let nodded = 0;
  function nod(grow, seconds) {
    nodded += seconds * NOD.pace;
    Object.entries(NODS).forEach(([look, spots]) => {
      const mesh = meshes[look];
      if (!arms[look]) {
        if (!mesh?.visible) return;
        const kit = landmarkKit(THREE);
        nodArm(kit);
        arms[look] = copiesOf(mergeGeometries(kit.parts), ROOM);
      }
      arms[look] = widen(arms[look], mesh.count * spots.length);
      const arm = arms[look];
      arm.visible = mesh.visible;
      if (!arm.visible) return;
      arm.count = mesh.count * spots.length;
      for (let i = 0; i < mesh.count; i += 1) {
        const item = mesh.userData.items[i];
        mesh.getMatrixAt(i, matrix);
        spots.forEach(([x, z, turn], k) => {
          const swing = item.relic || item.dry || item.off ? 0.8 : Math.sin(nodded * (1 + 0.13 * k) + (item.no % 97) * 2.1 + k * 2.4); // 유적과 다 퍼냈거나 꺼둔 유전은 멈춰 있다.
          tilted.makeRotationX(NOD.swing * swing);
          turned.makeRotationY(turn).setPosition(x, NOD.high, z).multiply(tilted).premultiply(matrix);
          arm.setMatrixAt(i * spots.length + k, turned);
          arm.setColorAt(i * spots.length + k, (item.relic && mossy) || (item === glowing && bright) || fresh);
        });
      }
      arm.instanceMatrix.needsUpdate = true;
      arm.instanceColor.needsUpdate = true;
    });
  }

  return {
    list,
    paint,
    fieldsNow,
    // 그 자리를 덮은 밭의 흙 높이(지구 중심에서). 밭이 아니면 0
    bedAt(up) {
      const field = fieldsNow().find((item) => overPatch(item, up));
      return field ? bedOf(field) : 0;
    },
    news: () => news, // 이 값이 그대로면 건물도 그대로다. 건물을 고르는 셈을 기억해둘 때 본다.
    shapeBy: (item) => meshOf(lookOf(item)).geometry, // 그 건물의 모형
    placeBy: (item) => places.get(item), // 지금 그리는 자리와 크기(pose)와 화면에 들어오는지(seen). 밭 위에 작물을 얹을 때 쓴다(crops.js).
    // item: { kind, up, way, mine 내가 지은 것인지, relic 지난 생의 유적인지, home 나라, tier 몇 번 키웠는지(없으면 0), hollow 그리지 않을지(들어가 있는 터널의 문) }
    add(item) {
      Object.assign(item, { built: item.built ?? 1, shown: 1 });
      anchor(item);
      list.push(item);
      news += 1;
      sortByRank(item);
      return item;
    },
    remove(item) {
      const i = list.indexOf(item);
      if (i < 0) return;
      list.splice(i, 1);
      news += 1;
      [item.node, ...item.poles].forEach(nature.unblock);
      dirty = true;
    },
    build(item, k) {
      if ((item.built === 1) !== (k === 1)) news += 1;
      item.built = k;
      dirty = true;
    },
    // 옮기려고 걷어내는 모습. k: 0이면 그대로, 1이면 다 걷어낸 것
    sink(item, k) {
      Object.assign(item, { sunk: k, rising: false });
      dirty = true;
    },
    // 지어둔 건물을 다른 자리로 옮긴다. 사는 이웃과 쌓인 것은 그대로 따라간다. 새 자리에서는 땅에서 솟아오른다.
    move(item, up, way, home) {
      [item.node, ...item.poles].forEach(nature.unblock);
      Object.assign(item, { up: up.clone(), way: way.clone(), home, seen: -1, mates: null, door: null, sunk: 1, rising: true });
      anchor(item);
      news += 1;
      dirty = true;
    },
    // 다음 단계로 자라는 모습. k: 0이면 그대로, 1에 가까울수록 다 자란 것. 그동안에도 사는 이웃과 쌓인 것은 그대로다.
    raise(item, k) {
      item.rise = k;
      dirty = true;
    },
    // 다 자라면 단계를 바꾼다.
    grown(item, tier) {
      Object.assign(item, { tier, rise: 0 });
      news += 1;
      if (HOME_SIZE[item.kind].moves) {
        // 만리장성은 이은 데의 끝으로 관문이 옮겨간다.
        [item.node, ...item.poles].forEach(nature.unblock);
        Object.assign(item, plotAt(item.kind, tier), { seen: -1 });
        anchor(item);
      }
      Object.assign(item.node, { size: blockOf(item), wide: blockOf(item) * 2, slim: slimOf(item) });
      sortByRank(item);
    },
    // 다른 나라의 모습으로 바꾼다. 서 있는 나라의 모습으로 돌리려면 ''
    restyle(item, style) {
      if (style) item.style = style;
      else delete item.style;
      news += 1;
      dirty = true;
    },
    ghost(plan) {
      ghost.visible = Boolean(plan) && floorsOf(lookOf(plan))[0] in HOME_MODELS;
      if (!ghost.visible) return;
      ghost.geometry = meshOf(lookOf(plan)).geometry;
      ghost.material.color.set(plan.why ? '#ff6a5a' : '#c8ffd0');
      poseAt(ghost.matrix, plan, BODY, BODY);
      ghost.matrixWorldNeedsUpdate = true;
    },
    // 그 건물만 밝게 그린다. 없으면 null
    glow(item) {
      if (glowing === item) return;
      glowing = item;
      dirty = true;
    },
    // 시선(Raycaster)이 처음 닿는 건물. 벽과 지붕에 정말 닿은 것만 센다. { item, point 닿은 자리, distance 눈에서의 거리 }
    hitBy(ray) {
      const hits = [];
      // 밭은 땅처럼 눌려서 그 위로 걸어 들어간다.
      Object.entries(meshes).forEach(([look, mesh]) => {
        if (!mesh.visible || look.startsWith('patch')) return;
        mesh.boundingSphere = null; // 건물이 늘거나 커졌을 수 있으니 다시 잰다.
        ray.intersectObject(mesh, false, hits);
      });
      const [first] = hits.sort((a, b) => a.distance - b.distance);
      return first ? { item: first.object.userData.items[first.instanceId], point: first.point, distance: first.distance } : null;
    },
    // 멀어질수록 크게 그린다. 서로 겹치면 중요한 것만 남긴다. camera: 이번 장면을 그릴 카메라. 자리를 다 옮긴 다음에 부른다.
    update(away, seconds, camera) {
      const grow = Math.max(1, (away / HOME_LOOK.grow) ** HOME_LOOK.power);
      if (Math.abs(grow / lastGrow - 1) > 0.002 || hills !== mountains.news()) dirty = true;
      hills = mountains.news();
      if (dirty) arrange(grow, seconds);
      showSeen(camera);
      nod(grow, seconds);
    },
  };
}
