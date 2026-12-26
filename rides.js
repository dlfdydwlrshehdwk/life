// 탈것: 종류마다의 성능과 모형, 물결을 타고 흔들리기, 뒤에 남는 물거품. 자전거와 자동차의 모형은 wheels.js, 헬리콥터의 모형은 heli.js에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리는 사람 키의 몇 배
// path: 'sea'면 바다로만 간다. rank: 같은 길에서 몇 번째로 좋은지. 한 단계 아래 것이 있어야 만들 수 있다.
// speed 1초에 가는 거리, start·stop 빨라지고 멈추는 빠르기, turn 도는 빠르기, wide 땅에서 떨어져 뜨는 거리
// deck 물에서 바닥까지의 높이, stand 사람이 서는 자리(뒤쪽이 -), board 올라타거나 내릴 수 있는 거리
// calm 땅에서 이만큼(도) 멀어지면 파도가 세지고, limit 이만큼 멀어지면 더 나아가지 못한다.
// path가 'land'면 땅으로 다니고, 배나 하늘 탈것과 따로 하나씩 가진다. paved: 길 위에서 몇 배 빠른지, hill: 다닐 수 있는 기울기, room: 나무나 벽에서 떨어지는 거리, seat·stand·side: 앉는 자리(높이, 앞뒤, 옆), off: 내려서 서는 거리, tall: 눌러서 고를 때의 높이, heavy: 크고 무거워서 뗏목이나 열기구에 못 싣고 세워두면 길을 막는지, digs: 단추를 누르면 이 안의 나무와 바위를 싹 민다(포크레인), lays: 타고 있으면 차고의 재료로 길을 깐다(길 까는 차), sits: 앉은 모습이 같은 탈것(없으면 제 이름, walker.js)
// path가 'sky'면 어디로든 날아간다. wind: 바람에 밀리는 빠르기, high: 땅에서 떠 있는 높이, wide: 내려앉는 데 필요한 자리, limit: 땅에서 이만큼(도) 멀어지면 더 못 간다. 없으면 어디까지든 간다.
// spool: 이만큼(초) 날개가 돌아야 뜬다, climb: 뜨고 내리는 빠르기, scout: 이만큼 앞의 산까지 보고 미리 올라간다, tight: 넓은 자리(wide)가 없으면 이만큼만 비어도 내린다. 헬리콥터에만 있다.
// sway: 파도에 흔들리는 정도(1이 보통), far: 지도에서 볼 때 덜 커지는 정도(1이 보통)
// hold 짐칸 수(한 칸에 STACK개), view 탔을 때 카메라 거리, pose 타고 있을 때의 동작, trail 물거품이 생기는 자리 [옆, 뒤, 크기]
const RIDES = {
  bike: {
    path: 'land', rank: 1, name: '자전거', called: '자전거를', by: '자전거로', speed: 6.4, start: 4, stop: 4.5, turn: 8, wide: 0.5, tall: 1, paved: 1.6, hill: 0.75, room: 0.18, seat: 0.33, stand: -0.15, side: 0, off: 0.9, view: 14,
  },
  car: {
    path: 'land', rank: 1, name: '자동차', called: '자동차를', by: '자동차로', speed: 14, start: 1.5, stop: 2.8, turn: 4.4, wide: 1.1, tall: 0.95, heavy: true, paved: 1.3, hill: 0.6, room: 0.3, seat: 0.09, stand: -0.2, side: 0.19, off: 1.35, view: 22,
  },
  digger: {
    path: 'land', rank: 1, name: '포크레인', called: '포크레인을', by: '포크레인으로', speed: 5.4, start: 2.2, stop: 4, turn: 3, wide: 1.4, tall: 1.5, heavy: true, digs: 7, paved: 1.2, hill: 0.75, room: 0.42, seat: 0.38, stand: 0.04, side: 0.24, off: 1.5, view: 20,
  },
  truck: {
    path: 'land', rank: 1, name: '화물차', called: '화물차를', by: '화물차로', speed: 10.5, start: 1.2, stop: 2.6, turn: 3.7, wide: 1.5, tall: 1.55, heavy: true, sits: 'car', hold: 20, board: 2.7, paved: 1.4, hill: 0.6, room: 0.42, seat: 0.42, stand: 0.7, side: 0.22, off: 1.65, view: 25,
  },
  paver: {
    path: 'land', rank: 1, name: '길 까는 차', called: '길 까는 차를', by: '길 까는 차로', speed: 7.5, start: 1.8, stop: 3.4, turn: 3.4, wide: 1.4, tall: 1.6, heavy: true, sits: 'digger', lays: true, paved: 1.2, hill: 0.6, room: 0.42, seat: 0.5, stand: -0.12, side: 0, off: 1.5, view: 22,
  },
  raft: {
    path: 'sea', rank: 1, name: '뗏목', called: '뗏목을', by: '뗏목으로', speed: 3, start: 1.8, stop: 1.1, turn: 2.8, wide: 1.15, deck: 0.27, stand: -0.3, board: 4.4,
    calm: 1.6, limit: 2.2, hold: 0, view: 21, pose: 'row', trail: [0.62, 1.25, 0.2],
  },
  sail: {
    path: 'sea', rank: 2, name: '돛단배', called: '돛단배를', by: '돛단배로', speed: 6.2, start: 0.9, stop: 0.7, turn: 2, wide: 1.6, deck: 0.31, stand: -1.12, board: 5.4,
    calm: 5, limit: 6.6, hold: 8, view: 27, pose: 'steer', trail: [0.5, 1.7, 0.3],
  },
  galleon: {
    path: 'sea', rank: 3, name: '큰 범선', called: '큰 범선을', by: '큰 범선으로', speed: 9.2, start: 0.55, stop: 0.75, turn: 1.25, wide: 3.2, deck: 1.25, stand: -2.58, board: 8, sway: 0.4, far: 1.8,
    calm: 26, limit: 40, hold: 20, view: 38, pose: 'helm', trail: [0.95, 3.5, 0.46],
  },
  balloon: {
    path: 'sky', rank: 1, name: '열기구', called: '열기구를', by: '열기구로', speed: 6.4, wind: 2.4, high: 8, start: 0.8, stop: 0.7, turn: 1.3, wide: 0.85, deck: 0.1, stand: 0, board: 3.6,
    calm: 4.5, limit: 6, hold: 0, view: 32, pose: 'fly',
  },
  heli: {
    path: 'sky', rank: 2, name: '헬리콥터', called: '헬리콥터를', by: '헬리콥터로', speed: 20, wind: 0, high: 9.5, start: 1, stop: 1.7, turn: 2.4, wide: 2.4, tight: 1.1, deck: 0.47, stand: 0.06, board: 4.4,
    hold: 6, view: 34, pose: 'pilot', spool: 1.3, climb: [14, 8], scout: 14,
  },
};

// 그 자리 바다의 높이. earth.js의 물결 셰이더와 같은 식이라 물 위에 딱 붙어 떠 있다.
function seaAt({ x, y, z }, time) {
  const t = time * EARTH_LOOK.waveSpeed;
  const crest = 0.45 * Math.sin(x * 31 + y * 12 + z * 19 + t * 1.1) + 0.33 * Math.sin(x * -22 + y * 41 + z * 13 - t * 0.9) + 0.22 * Math.sin(x * 37 - y * 29 + z * 52 + t * 1.5);
  return RADIUS - EARTH_LOOK.sea + crest * EARTH_LOOK.wave;
}

/* ---------- 모형. 사람 키가 1, 물에 닿는 높이가 원점, 앞쪽이 +Z ---------- */

// 바람을 받아 앞으로 부푼 돛. 앞뒤 두 장을 겹친다.
function cloth(kit, wide, high, [x, y, z], bulge, front, back = front) {
  const sheet = new THREE.PlaneGeometry(wide, high, 6, 10);
  const { position } = sheet.attributes;
  for (let i = 0; i < position.count; i += 1) {
    const [a, b] = [position.getX(i) / (wide / 2), position.getY(i) / (high / 2)];
    position.setZ(i, bulge * (1 - a * a) * (1 - b * b * 0.8));
  }
  sheet.deleteAttribute('normal');
  const near = sheet.toNonIndexed();
  near.computeVertexNormals();
  kit.add(near, front, x, y, z);
  // 옆으로 뒤집은 면은 뒤를 본다.
  const far = sheet.clone().scale(-1, 1, 1).toNonIndexed();
  const flipped = far.attributes.position;
  for (let i = 0; i < flipped.count; i += 1) flipped.setZ(i, flipped.getZ(i) - 0.012);
  far.computeVertexNormals();
  kit.add(far, back, x, y, z);
}

// 배 옆면. cuts: 뒤(-Z)에서 앞(+Z)까지 자른 단면들 { z, half 반 너비, top 난간, mid 옆면이 꺾이는 곳, low 배 밑 }
function hullOf(cuts) {
  return {
    // 단면마다 두 점씩 이은 띠. out이면 바깥을, 아니면 안쪽을 본다.
    strip(kit, color, a, b, out = true) {
      const points = [];
      [1, -1].forEach((side) => cuts.slice(1).forEach((cut, i) => {
        const at = (find, one) => { const [x, y] = find(one); return [x * side, y, one.z]; };
        const [p, q, r, s] = [at(a, cuts[i]), at(a, cut), at(b, cuts[i]), at(b, cut)];
        points.push(...((side > 0) === out ? [p, q, r, q, s, r] : [p, r, q, q, r, s]).flat());
      }));
      kit.triangles(points, color);
    },
    // 옆면에서 k(0 아래, 1 위)만큼 올라간 점
    line: ({ half, top, mid }, k) => [half * mix(0.84, 1, k), mix(mid, top, k)],
  };
}
// 짐칸에 실은 만큼 늘어나는 짐
const crate = (x, z, size, y = 0.3) => (kit) => {
  kit.box(size, size * 0.86, size, x, y, z, '#c79a5b', x);
  kit.box(size * 1.04, 0.05, size * 1.04, x, y + size * 0.4, z, '#8a5c34', x);
};
const jar = (x, z, y = 0.3) => (kit) => {
  kit.spun([[0.11, 0], [0.17, 0.12], [0.15, 0.25], [0.09, 0.32], [0.11, 0.35]], x, y, z, '#6e4a36', 10, 8);
  kit.tube(0.1, 0.1, 0.03, x, y + 0.34, z, '#d9c9a0', 10);
};

// 돌려주는 것: 만드는 동안 하나씩 나타나는 조각들. part가 있으면 움직이는 조각이다.
const RIDE_MODELS = {
  raft(piece) {
    const woods = ['#a9763f', '#b98449', '#9c6b38'];
    for (let i = 0; i < 7; i += 1) {
      piece((kit) => {
        const long = 2.1 + 0.24 * scatter(i + 0.2);
        const log = new THREE.CylinderGeometry(0.115, 0.125, long, 8).rotateX(Math.PI / 2);
        kit.add(log, woods[i % 3], (i - 3) * 0.235, 0.12, 0);
        [-1, 1].forEach((end) => kit.add(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 8).rotateX(Math.PI / 2), '#e6c48c', (i - 3) * 0.235, 0.12, (end * long) / 2));
      });
    }
    piece((kit) => {
      [-0.72, 0.72].forEach((z) => {
        kit.box(1.72, 0.07, 0.1, 0, 0.225, z, '#8a5c34');
        for (let i = 0; i < 7; i += 1) kit.box(0.05, 0.28, 0.13, (i - 3) * 0.235, 0.02, z, '#e6d3a4');
      });
    });
    piece((kit) => {
      kit.tube(0.035, 0.05, 1.75, 0, 0.2, 0.55, '#8a5c34', 7);
      kit.beam([-0.5, 1.78, 0.56], [0.5, 1.78, 0.56], 0.05, '#8a5c34');
    });
    piece((kit) => cloth(kit, 0.94, 0.95, [0, 1.29, 0.6], 0.2, '#efe3c4', '#e2d3ac'));
  },
  sail(piece) {
    const cuts = Array.from({ length: 11 }, (_, i) => {
      const k = i / 10;
      const half = 0.68 * (k < 0.4 ? mix(0.76, 1, ease(0, 0.4, k)) : 1 - ((k - 0.4) / 0.6) ** 2.5) + 0.015;
      return { z: -1.72 + 3.7 * k, half, top: 0.5 + 0.42 * k ** 3 + 0.2 * (1 - k) ** 2.5, mid: 0.1 + 0.4 * k ** 5, low: -0.24 + 0.86 * k ** 6 };
    });
    const { strip, line } = hullOf(cuts);
    const [rail, wood, belly, pale] = ['#7a4d2b', '#b17b42', '#8c5b30', '#cf9f62'];
    piece((kit) => {
      strip(kit, belly, ({ half, mid }) => [half * 0.84, mid], ({ low }) => [0, low]);
      const { z, half, mid, low } = cuts[0];
      kit.triangles([0, low, z, -half * 0.84, mid, z, half * 0.84, mid, z], belly);
    });
    piece((kit) => {
      strip(kit, wood, (cut) => line(cut, 0.55), (cut) => line(cut, 0));
      strip(kit, pale, (cut) => line(cut, 1), (cut) => line(cut, 0.55));
      const [[a, b], [c, d]] = [line(cuts[0], 0), line(cuts[0], 1)];
      const { z } = cuts[0];
      kit.triangles([-a, b, z, -c, d, z, a, b, z, a, b, z, -c, d, z, c, d, z], wood);
    });
    piece((kit) => {
      // 안쪽 벽과 널을 깐 바닥
      strip(kit, belly, ({ half, top }) => [half * 0.93, top], ({ half }) => [half * 0.9, 0.29], false);
      const boards = 6;
      for (let n = 0; n < boards; n += 1) {
        const [from, to] = [n, n + 1].map((v) => (v / boards) * 2 - 1);
        const points = cuts.slice(1).flatMap((cut, i) => {
          const old = cuts[i];
          const at = (one, k) => [one.half * 0.92 * k, 0.3, one.z];
          return [at(old, from), at(cut, from), at(old, to), at(old, to), at(cut, from), at(cut, to)].flat();
        });
        kit.triangles(points, n % 2 ? '#c08d52' : '#b4814a');
      }
      cuts.slice(1).forEach((cut, i) => [-1, 1].forEach((side) => kit.beam([side * cuts[i].half * 0.98, cuts[i].top, cuts[i].z], [side * cut.half * 0.98, cut.top, cut.z], 0.075, rail)));
      kit.beam([-cuts[0].half, cuts[0].top, cuts[0].z], [cuts[0].half, cuts[0].top, cuts[0].z], 0.075, rail);
      [2, 7].forEach((i) => kit.box(cuts[i].half * 1.86, 0.06, 0.16, 0, 0.42, cuts[i].z, rail));
      kit.beam([0, 0.2, 1.93], [0, 1.06, 2.06], 0.1, rail);
    });
    piece((kit) => {
      kit.tube(0.045, 0.075, 3, 0, 0.2, 0.36, rail, 8);
      kit.tube(0.1, 0.12, 0.14, 0, 0.28, 0.36, '#e6d3a4', 8);
      kit.beam([0, 3.02, 0.36], [0, 0.95, 1.98], 0.018, '#e6d3a4');
      [-1, 1].forEach((side) => kit.beam([0, 3.02, 0.36], [side * 0.58, 0.55, -0.75], 0.018, '#e6d3a4'));
    });
    // 다다미를 이어 붙인 돛. 테두리는 짙은 풀색
    piece((kit) => {
      const [wide, high, rows] = [1.72, 1.92, 5];
      cloth(kit, wide, high, [0, 1.12, 0.05], 0.32, (x, y) => {
        const row = ((y + high / 2) / high) * rows;
        const edge = Math.abs(x) > wide * 0.42 || row % 1 < 0.1 || row % 1 > 0.9;
        return edge ? '#6f8450' : (Math.floor(row) % 2 && '#dccd97') || '#d2c188';
      });
      for (let i = 0; i <= rows; i += 1) kit.beam([-wide / 2 - 0.05, 0.16 + (i * high) / rows, 0.05], [wide / 2 + 0.05, 0.16 + (i * high) / rows, 0.05], i % rows ? 0.025 : 0.06, '#9a7440');
    }, 'sail', [0, 0.72, 0.4]);
    piece((kit) => kit.triangles([0, 0.13, 0, 0, -0.13, 0, 0, 0, -0.62, 0, -0.13, 0, 0, 0.13, 0, 0, 0, -0.62], '#d8443a'), 'flag', [0, 3.2, 0.36]);
    piece((kit) => {
      kit.box(0.06, 0.66, 0.24, 0, -0.62, -0.13, belly);
      kit.beam([0, 0.02, -0.05], [0, 0.18, 0.72], 0.05, pale);
    }, 'rudder', [0, 0.66, -1.76]);
    [crate(-0.32, -0.42, 0.36), jar(0.34, -0.3), crate(0.28, 0.98, 0.32), jar(-0.26, 1), crate(0.36, -0.66, 0.26)].forEach((make) => piece(make, 'cargo'));
  },
  // 큰 범선: 나무 몸통, 비단 돛, 다다미를 깐 갑판, 기와를 얹은 선실
  galleon(piece) {
    const [rail, wood, belly, pale, gold] = ['#6a3f25', '#9d6638', '#5d3420', '#c08d52', '#dba63c'];
    const [LONG, BACK] = [7.3, -3.6];
    const cutAt = (k) => ({
      z: BACK + LONG * k,
      half: 1.15 * (k < 0.35 ? mix(0.74, 1, ease(0, 0.35, k)) : 1 - ((k - 0.35) / 0.65) ** 2.6) + 0.02,
      top: 1 + 0.66 * k ** 4 + 0.95 * (1 - k) ** 3,
      mid: 0.15 + 0.78 * k ** 5 + 0.3 * (1 - k) ** 4,
      low: -0.6 + 1.52 * k ** 7 + 0.4 * (1 - k) ** 6,
    });
    const kOf = (z) => (z - BACK) / LONG;
    const cuts = Array.from({ length: 17 }, (_, i) => cutAt(i / 16));
    const { strip, line } = hullOf(cuts);
    const [MAIN, HIGH, FRONT] = [0.62, 1.25, 1.06]; // 갑판 높이: 가운데, 뒤(키 잡는 곳), 앞
    const [AFT, FORE] = [-1.75, 2.15]; // 뒤 갑판과 앞 갑판이 시작하는 곳
    // 옆면에 딱 맞는 갑판
    const deck = (kit, y, from, to, colors) => {
      const [boards, steps] = [8, 8];
      const rows = Array.from({ length: steps + 1 }, (_, i) => {
        const cut = cutAt(mix(kOf(from), kOf(to), i / steps));
        return { z: cut.z, half: line(cut, clamp01((y - cut.mid) / (cut.top - cut.mid)))[0] * 0.97 };
      });
      for (let n = 0; n < boards; n += 1) {
        const [a, b] = [n, n + 1].map((v) => (v / boards) * 2 - 1);
        const points = rows.slice(1).flatMap((cut, i) => {
          const at = (one, k) => [one.half * k, y, one.z];
          return [at(rows[i], a), at(cut, a), at(rows[i], b), at(rows[i], b), at(cut, a), at(cut, b)].flat();
        });
        kit.triangles(points, colors[n % colors.length]);
      }
    };
    const halfAt = (z, y) => { const cut = cutAt(kOf(z)); return line(cut, clamp01((y - cut.mid) / (cut.top - cut.mid)))[0]; };
    piece((kit) => {
      strip(kit, belly, ({ half, mid }) => [half * 0.84, mid], ({ low }) => [0, low]);
      const { z, half, mid, low } = cuts[0];
      kit.triangles([0, low, z, -half * 0.84, mid, z, half * 0.84, mid, z], belly);
    });
    piece((kit) => {
      [[0, 0.34, wood], [0.34, 0.46, gold], [0.46, 0.84, '#8a5630'], [0.84, 1, pale]].forEach(([a, b, color]) => {
        strip(kit, color, (cut) => line(cut, b), (cut) => line(cut, a));
        const { z } = cuts[0];
        const [[p, q], [r, s]] = [line(cuts[0], a), line(cuts[0], b)];
        kit.triangles([-p, q, z, -r, s, z, p, q, z, p, q, z, -r, s, z, r, s, z], color);
      });
    });
    piece((kit) => {
      strip(kit, belly, ({ half, top }) => [half * 0.95, top], ({ half }) => [half * 0.9, MAIN - 0.06], false);
      const { z, half, top } = cuts[0];
      kit.triangles([-half, MAIN, z + 0.05, half, MAIN, z + 0.05, -half, top, z + 0.05, half, MAIN, z + 0.05, half, top, z + 0.05, -half, top, z + 0.05], belly);
      deck(kit, MAIN, AFT, FORE, ['#cfc78a', '#c4bb7c']);
      deck(kit, HIGH, BACK + 0.03, AFT, ['#c08d52', '#b4814a']);
      deck(kit, FRONT, FORE, 3.55, ['#c08d52', '#b4814a']);
      // 갑판이 높아지는 곳을 막는 벽
      kit.box(halfAt(AFT, 1) * 1.92, HIGH - MAIN, 0.08, 0, MAIN, AFT - 0.04, wood);
      kit.box(halfAt(FORE, 0.9) * 1.86, FRONT - MAIN, 0.08, 0, MAIN, FORE + 0.04, wood);
      kit.box(0.36, 0.52, 0.04, 0, MAIN, AFT + 0.02, rail);
      for (let i = 0; i < 4; i += 1) kit.box(0.42, 0.155 * (4 - i), 0.17, -0.66, MAIN, AFT + 0.1 + i * 0.17, i % 2 ? '#b17b42' : pale);
    });
    piece((kit) => {
      cuts.slice(1).forEach((cut, i) => [-1, 1].forEach((side) => kit.beam([side * cuts[i].half * 0.98, cuts[i].top, cuts[i].z], [side * cut.half * 0.98, cut.top, cut.z], 0.1, rail)));
      kit.beam([-cuts[0].half, cuts[0].top, BACK], [cuts[0].half, cuts[0].top, BACK], 0.1, gold);
      // 뒤 갑판 앞쪽 난간. 계단 자리는 비워둔다.
      const wide = halfAt(AFT, 1.3) * 0.95;
      kit.beam([-0.42, HIGH + 0.34, AFT], [wide, HIGH + 0.34, AFT], 0.06, rail);
      for (let i = 0; i < 6; i += 1) kit.box(0.05, 0.34, 0.05, mix(-0.42, wide, i / 5), HIGH, AFT, pale);
      // 뱃머리에 비스듬히 뻗은 돛대와 금빛 장식
      kit.beam([0, 1.4, 3.1], [0, 2.25, 5.2], 0.12, rail);
      kit.beam([0, 0.75, 3.62], [0, 1.72, 3.86], 0.13, rail);
      kit.ball(0.15, 0, 1.42, 4, gold, 8);
    });
    // 기와를 얹은 선실
    piece((kit) => {
      kit.box(1.06, 0.62, 0.92, 0, MAIN, -0.86, '#efe6d2');
      [-1, 1].forEach((x) => [-1, 1].forEach((z) => kit.box(0.09, 0.66, 0.09, x * 0.52, MAIN, -0.86 + z * 0.45, '#7c4a2c')));
      kit.box(0.34, 0.5, 0.04, 0, MAIN, -0.39, '#7c4a2c');
      kit.within([0, 0, -0.86], 0, 1, () => kit.tileRoof(1.62, 1.42, 0.4, 0.8, 0.13, MAIN + 0.62, '#4a5360'));
      kit.beam([-0.42, MAIN + 1.04, -0.86], [0.42, MAIN + 1.04, -0.86], 0.09, '#5d6876');
    });
    // 밤에 켜지는 창문과 등
    piece((kit) => {
      [-0.46, 0, 0.46].forEach((x) => kit.box(0.27, 0.25, 0.04, x, 1.28, BACK - 0.01, LAMP));
      [-1, 1].forEach((side) => {
        kit.box(0.03, 0.2, 0.3, side * 0.535, MAIN + 0.24, -0.86, LAMP);
        kit.box(0.19, 0.2, 0.03, side * 0.52, MAIN + 0.22, AFT + 0.01, LAMP);
        kit.tube(0.09, 0.07, 0.2, side * 0.66, 2.32, BACK, LAMP, 6);
      });
    }, 'lamp');
    piece((kit) => {
      [-0.46, 0, 0.46].forEach((x) => {
        [-0.155, 0.155].forEach((off) => kit.box(0.045, 0.33, 0.07, x + off, 1.24, BACK - 0.01, gold));
        [1.23, 1.53].forEach((y) => kit.box(0.35, 0.045, 0.07, x, y, BACK - 0.01, gold));
      });
      [-1, 1].forEach((side) => {
        kit.beam([side * 0.66, 1.9, BACK], [side * 0.66, 2.34, BACK], 0.05, rail);
        kit.tube(0.02, 0.13, 0.09, side * 0.66, 2.52, BACK, gold, 6);
      });
      // 키 바퀴
      const wheel = [0, HIGH + 0.52, -2.2];
      kit.box(0.12, 0.42, 0.12, 0, HIGH, -2.12, rail);
      kit.add(new THREE.TorusGeometry(0.24, 0.032, 5, 12), rail, ...wheel);
      for (let i = 0; i < 4; i += 1) {
        const [c, s] = [Math.cos(i * 0.785) * 0.34, Math.sin(i * 0.785) * 0.34];
        kit.beam([-c, wheel[1] - s, wheel[2]], [c, wheel[1] + s, wheel[2]], 0.035, pale);
      }
    });
    // 돛대 셋: [앞뒤 자리, 밑, 꼭대기, 줄을 매는 너비]
    const masts = [[2.05, FRONT - 0.4, 4.95, 0.86], [0.3, MAIN, 6.15, 1.12], [-3.1, HIGH, 4.35, 0.86]];
    masts.forEach(([z, foot, head, side]) => piece((kit) => {
      kit.tube(0.045, 0.1, head - foot, 0, foot, z, rail, 8);
      [-1, 1].forEach((hand) => [-0.42, -0.72].forEach((back) => {
        if (z > -3) kit.beam([0, head - 0.75, z], [hand * side, 1.08, z + back], 0.022, '#e6d3a4');
      }));
      if (head > 6) kit.tube(0.3, 0.2, 0.26, 0, 5.18, z, pale, 9); // 망보는 자리
    }));
    piece((kit) => {
      kit.beam([0, 4.85, 2.05], [0, 2.22, 5.12], 0.022, '#e6d3a4');
      kit.beam([0, 6, 0.3], [0, 4.8, 2.05], 0.022, '#e6d3a4');
      kit.beam([0, 4.25, -3.1], [0, 5.2, 0.3], 0.022, '#e6d3a4');
      // 뱃머리의 세모 돛
      const [a, b, c] = [[0, 4.35, 2.68], [0, 2.4, 4.92], [0.16, 2.1, 2.95]];
      kit.triangles([...a, ...b, ...c], '#f3e6c6');
      kit.triangles([...a, ...c, ...b], '#fff4d8');
    });
    // 비단 돛. 위아래 활대까지 같이 돈다.
    const silk = (z, y, wide, high, bulge, colors) => piece((kit) => {
      cloth(kit, wide, high, [0, 0, 0.1], bulge, (x, h) => {
        const row = Math.min(Math.floor(((h + high / 2) / high) * 5), 4);
        return colors[row % colors.length];
      });
      [[1, wide / 2 + 0.16, 0.085], [-1, wide / 2 + 0.06, 0.05]].forEach(([end, half, thick]) => kit.beam([-half, (end * high) / 2, 0.1], [half, (end * high) / 2, 0.1], thick, rail));
    }, 'sail', [0, y, z]);
    const [red, cream] = [['#d8443a', '#c93b32'], ['#f8efd9', '#efe2c4']];
    silk(2.05, 2.62, 2.2, 1.45, 0.46, cream);
    silk(2.05, 4.02, 1.66, 1.08, 0.34, red);
    silk(0.3, 2.86, 2.76, 1.72, 0.56, cream);
    silk(0.3, 4.5, 2.1, 1.28, 0.42, red);
    silk(-3.1, 3.3, 1.7, 1.3, 0.34, cream);
    [[2.05, 4.95, '#f0c65c'], [0.3, 6.15, '#d8443a'], [-3.1, 4.35, '#4f84b8']].forEach(([z, y, color]) => piece((kit) => {
      kit.triangles([0, 0.15, 0, 0, -0.15, 0, 0, 0, -0.8, 0, -0.15, 0, 0, 0.15, 0, 0, 0, -0.8], color);
    }, 'flag', [0, y - 0.05, z]));
    piece((kit) => kit.box(0.08, 1.15, 0.4, 0, -0.95, -0.2, belly), 'rudder', [0, 0.6, BACK]);
    [
      crate(-0.5, 1.72, 0.42, MAIN), jar(0.62, 1.7, MAIN), crate(0.42, 1.2, 0.36, MAIN), jar(-0.72, 1.22, MAIN), crate(-0.4, 0.98, 0.34, MAIN),
      crate(0.76, 0.72, 0.32, MAIN), jar(-0.78, 0.66, MAIN), crate(0.8, -0.3, 0.28, MAIN), crate(0, 2.62, 0.4, FRONT), jar(0.36, 2.5, FRONT),
    ].forEach((make) => piece(make, 'cargo'));
  },
};

/* ---------- 바다에 띄우기 ---------- */

// glow: 풍선처럼 불빛에 속이 비치는 것에 칠하는 재질
function buildFleet({ scene, mergeGeometries, paint, glow, glass }) {
  const lamps = new THREE.MeshBasicMaterial({ color: '#8fb0b5' }); // 큰 범선의 창문과 등. 낮에는 유리, 밤에는 불빛
  const [GLASS, LIT] = [new THREE.Color('#8fb0b5'), new THREE.Color(LAMP)];
  const blur = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }); // 빠르게 도는 날개의 잔상
  Object.assign(glass, { transparent: true, opacity: 0.32, depthWrite: false, roughness: 0.15 });
  const models = Object.fromEntries(Object.entries(RIDE_MODELS).map(([kind, make]) => {
    const object = new THREE.Group();
    object.visible = false;
    scene.add(object);
    const model = { object, pieces: [], parts: { cargo: [], sails: [], flags: [] }, built: 1 };
    make((shape, part, at) => {
      const kit = landmarkKit(THREE);
      shape(kit);
      const mesh = new THREE.Mesh(mergeGeometries(kit.parts), { envelope: glow, lamp: lamps, glass, blur }[part] || paint);
      const clear = part === 'glass' || part === 'blur';
      Object.assign(mesh, { castShadow: !clear, receiveShadow: !clear });
      if (at) mesh.position.set(...at);
      object.add(mesh);
      if (part === 'cargo') {
        mesh.visible = false;
        model.parts.cargo.push(mesh);
        return;
      }
      if (part === 'sail' || part === 'flag') model.parts[`${part}s`].push(mesh);
      else if (part) model.parts[part] = mesh;
      model.pieces.push(mesh);
    });
    return [kind, model];
  }));

  // 열기구의 불꽃
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.62, 7).translate(0, 0.31, 0), new THREE.MeshBasicMaterial({ color: '#ffb03a' }));
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.36, 6).translate(0, 0.18, 0), new THREE.MeshBasicMaterial({ color: '#fff0b0' }));
  core.scale.setScalar(1.05);
  flame.add(core);
  flame.position.set(0, 1.5, 0);
  models.balloon.object.add(flame);
  glow.emissive.set('#ff8a30');

  // 뒤에 남는 물거품. 퍼졌다가 사라진다.
  const COUNT = 60;
  const foam = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial(), COUNT);
  foam.frustumCulled = false;
  foam.visible = false; // 자리를 정하기 전에는 지구 한가운데에 커다란 원으로 그려지므로 숨겨둔다.
  scene.add(foam);
  const spots = Array.from({ length: COUNT }, () => ({ left: 0, up: new THREE.Vector3(0, 1, 0), size: 0 }));
  const pose = new THREE.Object3D();
  const [side, away] = [new THREE.Vector3(), new THREE.Vector3()];
  const skyward = new THREE.Vector3(0, 1, 0);
  const basis = new THREE.Matrix4();
  const rock = new THREE.Quaternion();
  const tilt = new THREE.Euler();
  let turned = 0; // 헬리콥터 날개가 돈 각도
  let next = 0;
  let trail = 0;
  const drip = (up, way, right, back, size) => {
    const spot = spots[next];
    spot.up.copy(up).addScaledVector(side.crossVectors(up, way), (right * BODY) / RADIUS).addScaledVector(way, (back * BODY) / RADIUS).normalize();
    Object.assign(spot, { left: 1, size });
    next = (next + 1) % COUNT;
  };

  return {
    objectOf: (kind) => models[kind].object,
    // 적은 것만 보여준다.
    show(...kinds) {
      Object.entries(models).forEach(([id, { object }]) => { object.visible = kinds.includes(id); });
    },
    // 0이면 아무것도 없고 1이면 다 만든 것
    build(kind, k) {
      models[kind].built = k;
      const { pieces } = models[kind];
      pieces.forEach((mesh, i) => {
        const size = ease(i / pieces.length, (i + 1) / pieces.length, k);
        mesh.visible = size > 0;
        mesh.scale.setScalar(Math.max(size, 0.001));
      });
    },
    // rough: 파도가 센 정도(0~1), scale: 크기, pace: 나아가는 정도(0~1), lean: 도는 쪽(-1~1), load: 짐칸이 찬 정도(0~1), night: 밤이면 1
    place({ kind, up, way, clock, rough, scale, pace = 0, lean = 0, load = 0, night = 0 }) {
      const { object, parts, built } = models[kind];
      object.position.copy(up).multiplyScalar(seaAt(up, clock) - scale * 0.06);
      object.quaternion.setFromRotationMatrix(basis.makeBasis(side.crossVectors(up, way), up, way));
      const { sway = 1 } = RIDES[kind];
      const sailing = parts.sails.length > 0;
      const swing = (0.035 + 0.16 * rough) * sway;
      const heel = sailing ? lean * 0.16 * sway : 0;
      object.quaternion.multiply(rock.setFromEuler(tilt.set(Math.sin(clock * (1.4 + rough)) * swing - (sailing ? pace * 0.035 * sway : 0), 0, Math.sin(clock * (1.1 + rough) + 1) * swing + heel)));
      object.scale.setScalar(scale);
      lamps.color.copy(GLASS).lerp(LIT, night);
      if (sailing) {
        // 달릴수록 돛이 부풀고, 도는 쪽으로 돌아간다.
        parts.sails.forEach((sail, i) => {
          if (built === 1) sail.scale.z = 0.35 + 0.85 * pace + 0.06 * Math.sin(clock * 3.1 + i * 1.7);
          sail.rotation.y = 0.22 - lean * 0.5 + 0.03 * Math.sin(clock * 1.3);
        });
        parts.flags.forEach((flag, i) => { flag.rotation.y = Math.sin(clock * 5 + i) * 0.22 + (1 - pace) * 0.7; });
        parts.rudder.rotation.y = lean * 0.55;
      }
      parts.cargo.forEach((mesh, i) => { mesh.visible = built === 1 && load > i / parts.cargo.length; });
      object.updateMatrixWorld();
    },
    // 하늘에 뜬 것. high: 지구 중심에서 바구니 바닥까지, fire: 불을 세게 피우는 정도(0~1), wind: 바람 방향, night: 밤이면 1
    // 헬리콥터만 쓰는 것. spin: 날개가 도는 정도(0~1), lean: 도는 쪽(-1~1), load: 짐칸이 찬 정도(0~1)
    float({ kind, up, way, high, clock, seconds, scale, pace = 0, fire = 0, wind, night, spin = 0, lean = 0, load = 0 }) {
      const { object, parts, built } = models[kind];
      object.position.copy(up).multiplyScalar(high + (fire ? Math.sin(clock * 1.3) * scale * 0.09 : 0));
      object.quaternion.setFromRotationMatrix(basis.makeBasis(side.crossVectors(up, way), up, way));
      object.scale.setScalar(scale);
      if (parts.rotor) {
        // 나아가는 쪽으로 고개를 숙이고, 도는 쪽으로 기운다.
        const shake = fire * 0.014;
        object.quaternion.multiply(rock.setFromEuler(tilt.set(pace * 0.19 + Math.sin(clock * 1.7) * shake, 0, -lean * 0.3 * pace + Math.sin(clock * 1.3 + 1) * shake)));
        turned += spin * HELI.turns * seconds;
        parts.rotor.rotation.y = turned;
        parts.tail.rotation.x = turned * 1.7;
        blur.opacity = 0.16 * spin * spin * mix(1, 0.35, night);
        parts.blur.visible = spin > 0.05;
        lamps.color.copy(GLASS).lerp(LIT, night);
        parts.cargo.forEach((mesh, i) => { mesh.visible = built === 1 && load > i / parts.cargo.length; });
        object.updateMatrixWorld();
        return;
      }
      // 나아갈 때 바구니가 조금 뒤처진다.
      object.quaternion.multiply(rock.setFromEuler(tilt.set(Math.sin(clock * 1.1) * 0.02 + pace * 0.07, 0, Math.sin(clock * 0.9 + 1) * 0.02)));
      parts.flags[0].rotation.y = Math.atan2(side.dot(wind), way.dot(wind)) + Math.PI + Math.sin(clock * 5) * 0.2;
      flame.visible = built === 1 && fire > 0;
      flame.scale.set(1, (0.45 + 0.75 * fire) * (1 + 0.18 * Math.sin(clock * 23) + 0.1 * Math.sin(clock * 37)), 1);
      glow.emissiveIntensity = night * (0.15 + 0.5 * fire) * (built === 1 && fire > 0 ? 1 + 0.08 * Math.sin(clock * 19) : 0);
      object.updateMatrixWorld();
    },
    splash(up, way) {
      for (let i = 0; i < 9; i += 1) drip(up, way, Math.cos(i * 0.7) * 1.2, Math.sin(i * 0.7) * 1.3, 0.34);
    },
    // light: 낮이면 1, 밤이면 0
    wake(kind, up, way, moved, seconds, clock, light) {
      foam.material.color.setRGB(mix(0.09, 0.9, light), mix(0.15, 0.97, light), mix(0.32, 1, light));
      trail += moved / BODY;
      if (kind && trail > 0.42 * Math.max(RIDES[kind].speed / 6.2, 1)) {
        trail = 0;
        away.copy(way);
        const [wide, back, size] = RIDES[kind].trail;
        [-1, 1].forEach((hand) => drip(up, away, hand * wide, -back, size + 0.14 * scatter(clock * 9 + hand)));
      }
      spots.forEach((spot, i) => {
        spot.left = Math.max(spot.left - seconds / 2.2, 0);
        const size = spot.size * BODY * (0.6 + 1.3 * (1 - spot.left)) * ease(0, 0.55, spot.left);
        pose.position.copy(spot.up).multiplyScalar(seaAt(spot.up, clock) + BODY * 0.05);
        pose.quaternion.setFromUnitVectors(skyward, spot.up);
        pose.scale.setScalar(size);
        pose.updateMatrix();
        foam.setMatrixAt(i, pose.matrix);
      });
      foam.instanceMatrix.needsUpdate = true;
      foam.visible = spots.some(({ left }) => left > 0);
    },
    clear() {
      spots.forEach((spot) => { spot.left = 0; });
      foam.visible = false;
    },
  };
}
