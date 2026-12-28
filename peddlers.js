// 떠돌이 상인: 나라마다 실제로 있던 장수의 이름과 모습, 펼친 좌판, 파는 것과 찾는 것, 낡은 보물 지도
// 언제 어디에 오는지는 chance.js가, 사고파는 일은 life.js가 맡는다. 사람 모형은 homes.js의 folkParts, 짐 나르는 동물은 beasts.js의 모형을 빌려 쓴다.

// 여기 숫자를 바꾸면 느낌이 달라진다.
const PEDDLE = {
  on: false, // 떠돌이 상인이 오는지. 너무 자주 만나서 꺼두었다. 나중에 부탁이나 귀한 물건과 함께 쓸 때 true로 바꾼다.
  dear: 1.8, // 다른 나라 특산물을 그 나라에서 사는 값의 몇 배에 파는지
  rare: 2, // 귀한 광물을 상인에게 파는 값의 몇 배에 파는지
  want: 4, // 찾는 물건은 제값의 몇 배에 사주는지
  purse: [110, 1.4], // 그가 가진 돈 [처음, 한 달 지날 때마다 더]. 찾는 물건을 이만큼까지만 산다.
  most: 30, // 찾는 물건은 많아도 이만큼
};

/* ---------- 모형. 사람 키가 1, 바닥이 원점, 손님은 앞쪽(+Z)에 선다 ---------- */

// 짐 나르는 동물 가운데 들판에는 없는 것. 짜임은 beasts.js의 BEAST_MODELS와 같다.
const PORTERS = {
  camel: {
    neck: [0, 0.98, 0.42],
    hips: [[-0.13, 0.74, 0.34], [0.13, 0.74, 0.34], [-0.13, 0.74, -0.34], [0.13, 0.74, -0.34]],
    body(kit) {
      roundPart(kit, 0.44, 0.46, 1.02, 0, 0.92, 0, '#c99a5e');
      roundPart(kit, 0.3, 0.44, 0.42, 0, 1.15, -0.06, '#bd8d50');
      pillar(kit, [0, 1, -0.48], [0, 0.66, -0.56], 0.028, 0.016, '#b08048');
      kit.ball(0.04, 0, 0.64, -0.56, '#7a5530', 6);
    },
    head(kit) {
      pillar(kit, [0, -0.08, -0.06], [0, 0.02, 0.24], 0.13, 0.1, '#c99a5e');
      pillar(kit, [0, 0, 0.22], [0, 0.46, 0.34], 0.1, 0.075, '#c99a5e');
      roundPart(kit, 0.17, 0.18, 0.3, 0, 0.52, 0.42, '#cfa268');
      roundPart(kit, 0.12, 0.11, 0.14, 0, 0.47, 0.56, '#ddb884');
      eyes(kit, 0.078, 0.56, 0.42);
      ears(kit, 0.05, 0.58, 0.32, '#bd8d50', 0.03);
      kit.beam([0, 0.42, 0.53], [0, 0.6, 0.35], 0.02, '#b8332b');
    },
    leg: legOf(0.74, 0.042, '#c0904f', '#7a5a38'),
  },
  llama: {
    neck: [0, 0.68, 0.24],
    hips: [[-0.09, 0.46, 0.22], [0.09, 0.46, 0.22], [-0.09, 0.46, -0.24], [0.09, 0.46, -0.24]],
    body(kit) {
      roundPart(kit, 0.38, 0.4, 0.72, 0, 0.62, 0, '#f1e6d2');
      roundPart(kit, 0.36, 0.34, 0.34, 0, 0.62, -0.2, '#8a5f3c');
      kit.ball(0.08, 0, 0.72, -0.37, '#8a5f3c', 7);
    },
    head(kit) {
      pillar(kit, [0, -0.1, -0.04], [0, 0.44, 0.08], 0.13, 0.095, '#f1e6d2');
      roundPart(kit, 0.16, 0.17, 0.22, 0, 0.5, 0.12, '#f1e6d2');
      roundPart(kit, 0.1, 0.09, 0.12, 0, 0.47, 0.24, '#c9a884');
      eyes(kit, 0.07, 0.53, 0.17);
      [-1, 1].forEach((side) => {
        pillar(kit, [side * 0.045, 0.57, 0.06], [side * 0.065, 0.72, 0.05], 0.028, 0.008, '#8a5f3c');
        kit.ball(0.022, side * 0.075, 0.69, 0.05, side > 0 ? '#e2453b' : '#f0b93a', 5); // 귀에 다는 색실
      });
    },
    leg: legOf(0.46, 0.034, '#efe2cb', '#3a2f28'),
  },
};
// 가만히 선 동물 한 마리. load(kit)이 있으면 등에 얹는다. 원점은 동물의 발밑이다.
function standBeast(kit, look, [x, z], turn, load) {
  const { neck, hips, body, head, leg } = PORTERS[look] || BEAST_MODELS[look];
  kit.within([x, 0, z], turn, 1, () => {
    body(kit);
    kit.within(neck, 0, 1, () => head(kit));
    hips.forEach((hip) => kit.within(hip, 0, 1, () => leg(kit)));
    load?.(kit);
  });
}

// 좌판에 놓는 것들. 저마다 바닥의 한가운데가 원점
const WARES = {
  // 바닥에 깐 천
  mat(kit, [one, two], w = 1.5, d = 0.74) {
    kit.box(w, 0.022, d, 0, 0, 0, one);
    [-0.42, 0.42].forEach((k) => kit.box(w * 0.05, 0.026, d, w * k, 0, 0, two));
    for (let i = 0; i < 12; i += 1) kit.box(0.02, 0.012, 0.06, w * (-0.46 + i * 0.0836), 0, d * 0.53, i % 2 ? one : two);
  },
  // 돌돌 만 옷감
  bolts(kit, colors) {
    colors.forEach((color, i) => {
      const [x, y] = i < 3 ? [i * 0.11 - 0.11, 0.05] : [(i - 3) * 0.11 - 0.055, 0.14];
      kit.add(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 9).rotateX(Math.PI / 2), color, x, y, 0);
    });
  },
  jars(kit, colors) {
    colors.forEach((color, i) => kit.spun([[0.05, 0], [0.09, 0.06], [0.085, 0.13], [0.045, 0.17], [0.06, 0.2]], i * 0.19 - 0.19 * (colors.length - 1) * 0.5, 0, 0.05 * (i % 2), color, 10, 7));
  },
  box(kit, wood, trim, w = 0.34, h = 0.22, d = 0.24) {
    kit.box(w, h, d, 0, 0, 0, wood);
    kit.box(w * 1.04, h * 0.14, d * 1.05, 0, h * 0.72, 0, trim);
    kit.box(0.045, 0.055, 0.02, 0, h * 0.5, d * 0.51, '#e8b84a');
  },
  // 서랍이 층층이 달린 궤
  drawers(kit, wood, face, floors = 3, w = 0.4, d = 0.28) {
    kit.box(w, floors * 0.15 + 0.05, d, 0, 0, 0, wood);
    for (let i = 0; i < floors; i += 1) {
      kit.box(w * 0.86, 0.11, 0.02, 0, 0.04 + i * 0.15, d * 0.5, face);
      kit.ball(0.016, 0, 0.095 + i * 0.15, d * 0.5 + 0.018, '#e8b84a', 5);
    }
  },
  sack(kit, color, r = 0.13) {
    kit.spun([[r * 0.8, 0], [r * 1.1, r * 0.8], [r * 0.85, r * 1.6], [r * 0.32, r * 1.95], [r * 0.5, r * 2.25]], 0, 0, 0, color, 10, 8);
    kit.tube(r * 0.36, r * 0.38, 0.02, 0, r * 1.9, 0, '#8a5c34', 8);
  },
  books(kit, colors) {
    colors.forEach((color, i) => kit.box(0.2, 0.045, 0.15, 0.012 * (i % 3) - 0.01, i * 0.048, 0, color, (i % 3) * 0.16 - 0.14));
  },
  // 세워둔 그림
  prints(kit, colors) {
    colors.forEach((color, i) => kit.within([i * 0.26 - 0.13 * (colors.length - 1), 0, 0], 0, 1, () => {
      kit.add(new THREE.BoxGeometry(0.22, 0.29, 0.018).translate(0, 0.145, 0).rotateX(-0.24), '#7a4f2e');
      kit.add(new THREE.BoxGeometry(0.18, 0.25, 0.02).translate(0, 0.146, 0.004).rotateX(-0.24), '#f3e6c8');
      kit.add(new THREE.BoxGeometry(0.12, 0.13, 0.022).translate(0, 0.16, 0.006).rotateX(-0.24), color);
    }));
  },
  spices(kit, colors) {
    colors.forEach((color, i) => {
      const [x, z] = [(i % 3) * 0.19 - 0.19, Math.floor(i / 3) * 0.19 - 0.09];
      kit.tube(0.085, 0.07, 0.07, x, 0, z, '#a97a48', 9);
      kit.tube(0.004, 0.078, 0.08, x, 0.065, z, color, 9);
    });
  },
  kettles(kit, color, many = 3) {
    for (let i = 0; i < many; i += 1) {
      const x = i * 0.2 - 0.1 * (many - 1);
      kit.tube(0.06, 0.085, 0.12, x, 0, 0, color, 10);
      kit.tube(0.012, 0.062, 0.035, x, 0.12, 0, color, 10);
      kit.beam([x + 0.07, 0.06, 0], [x + 0.13, 0.12, 0], 0.022, color);
      kit.add(new THREE.TorusGeometry(0.055, 0.009, 5, 10, Math.PI), '#4a3a30', x, 0.13, 0);
    }
  },
  // 알이 든 접시
  beads(kit, dish, bead, many = 9) {
    kit.tube(0.14, 0.11, 0.03, 0, 0, 0, dish, 12);
    for (let i = 0; i < many; i += 1) kit.ball(0.021, Math.sin(i * 2.4) * 0.034 * Math.sqrt(i), 0.042, Math.cos(i * 2.4) * 0.034 * Math.sqrt(i), bead, 6);
  },
  basket(kit, color, fill) {
    kit.tube(0.15, 0.115, 0.14, 0, 0, 0, color, 11);
    kit.tube(0.156, 0.154, 0.024, 0, 0.13, 0, '#8a5c34', 11);
    for (let i = 0; i < 7; i += 1) kit.ball(0.045, Math.sin(i * 2.4) * 0.036 * Math.sqrt(i), 0.145, Math.cos(i * 2.4) * 0.036 * Math.sqrt(i), fill, 6);
  },
  // 두루마리로 만 낡은 지도
  scroll(kit) {
    kit.add(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 9).rotateZ(Math.PI / 2).rotateY(0.35), '#e6d3a4', 0, 0.035, 0);
    kit.add(new THREE.CylinderGeometry(0.037, 0.037, 0.045, 9).rotateZ(Math.PI / 2).rotateY(0.35), '#b8332b', 0, 0.035, 0);
  },
};
const setWare = (kit, x, z, make, turn = 0, y = 0.02) => kit.within([x, y, z], turn, 1, make);
// 등 양쪽으로 짐을 나눠 실은 모습. high: 등의 높이, wide: 몸통의 반너비
const loadOn = (high, wide, cloth, trim, bags) => (kit) => {
  kit.box(wide * 2.1, 0.05, 0.5, 0, high, -0.04, cloth);
  [-1, 1].forEach((side) => {
    kit.box(0.035, 0.34, 0.5, side * wide * 1.06, high - 0.31, -0.04, cloth);
    kit.box(0.04, 0.05, 0.5, side * wide * 1.07, high - 0.3, -0.04, trim);
    kit.within([side * (wide + 0.12), high - 0.34, -0.04], 0, 1, () => kit.spun([[0.1, 0], [0.15, 0.1], [0.12, 0.24], [0.04, 0.29]], 0, 0, 0, bags, 9, 7));
  });
  kit.box(wide * 1.5, 0.13, 0.36, 0, high + 0.05, -0.04, bags);
  kit.box(wide * 1.56, 0.03, 0.05, 0, high + 0.17, -0.04, trim);
};
// 바퀴 둘 달린 손수레나 포장마차
function cartOn(kit, wood, trim, top) {
  kit.box(0.72, 0.06, 1, 0, 0.42, 0, wood);
  [[0, 0.5], [0, -0.5]].forEach(([, z]) => kit.box(0.72, 0.2, 0.045, 0, 0.46, z, trim));
  [-1, 1].forEach((side) => {
    kit.box(0.045, 0.2, 1, side * 0.36, 0.46, 0, trim);
    kit.within([side * 0.44, 0.34, 0], 0, 1, () => {
      kit.add(new THREE.TorusGeometry(0.3, 0.032, 6, 18).rotateY(Math.PI / 2), '#4a3a30');
      for (let i = 0; i < 4; i += 1) kit.add(new THREE.BoxGeometry(0.025, 0.58, 0.03).rotateX(i * 0.785), trim);
      kit.ball(0.055, 0, 0, 0, '#4a3a30', 7);
    });
  });
  if (!top) return;
  kit.add(new THREE.CylinderGeometry(0.4, 0.4, 1.02, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), top, 0, 0.66, 0);
  [-0.5, 0, 0.5].forEach((z) => kit.add(new THREE.TorusGeometry(0.402, 0.018, 5, 14, Math.PI), wood, 0, 0.66, z));
}
// 등에 지는 지게나 궤를 받침대로 세워둔 것
function frameOn(kit, wood) {
  [-1, 1].forEach((side) => {
    kit.beam([side * 0.2, 0, 0.08], [side * 0.11, 1.02, -0.08], 0.045, wood);
    kit.beam([side * 0.17, 0.34, 0.03], [side * 0.17, 0.4, 0.34], 0.04, wood);
  });
  [0.3, 0.62, 0.9].forEach((y) => kit.beam([-0.16, y, 0.03 - y * 0.1], [0.16, y, 0.03 - y * 0.1], 0.035, wood));
  kit.beam([0.02, 0, -0.34], [0, 0.78, -0.05], 0.035, wood); // 지겟작대기
}

// 나라마다 실제로 있던 떠돌이 장수. name: 부르는 이름, from: 어떤 사람인지, say: 인사, cap(kit, 색, 띠): 머리에 쓴 것(없으면 그 나라의 모자), wear: 옷의 색, held: 손에 든 것
// stall(kit): 좌판과 짐. 사람은 [0, -0.1]에 선다.
const PEDDLERS = {
  대한민국: {
    name: '보부상', from: '지게에 온갖 것을 지고 장에서 장으로 걷는 장수', say: '장날도 아닌데 웬 장수냐고요? 제가 서는 데가 장이랍니다',
    wear: { coat: '#f3efe4', skirt: '#e9e2d0', trim: '#4f7fb5' },
    // 목화송이를 단 패랭이
    cap(kit) {
      kit.tube(0.28, 0.29, 0.018, 0, 0.95, 0, '#c9a566', 14);
      kit.tube(0.12, 0.15, 0.13, 0, 0.955, 0, '#c9a566', 10);
      [-1, 1].forEach((side) => kit.ball(0.062, side * 0.13, 1.07, 0.05, '#fdfbf4', 7));
    },
    stall(kit) {
      WARES.mat(kit, ['#e9ddc4', '#4f7fb5']);
      setWare(kit, -0.48, 0, () => WARES.jars(kit, ['#5a3f30', '#7a5238', '#4a3428']));
      setWare(kit, 0.02, 0, () => WARES.bolts(kit, ['#d2554b', '#e8b83e', '#4f8f6a', '#f3efe4', '#4f7fb5']));
      setWare(kit, 0.46, -0.1, () => WARES.beads(kit, '#8a5c34', '#e2453b', 7));
      kit.within([-0.72, 0, -0.62], 0.5, 1, () => {
        frameOn(kit, '#9a6f42');
        [0, 1, 2].forEach((i) => setWare(kit, 0, 0.14, () => kit.spun([[0.1, 0], [0.15, 0.1], [0.13, 0.2], [0.09, 0.24]], 0, 0, 0, ['#5a3f30', '#6b4a36', '#4a3428'][i], 10, 7), 0, 0.42 + i * 0.22));
      });
    },
  },
  일본: {
    name: '도야마의 약장수', from: '버들고리에 약을 지고 집집이 도는 장수', say: '약은 먼저 놓고 갑니다. 값은 쓰신 만큼만, 다음에 와서 받지요',
    wear: { coat: '#3f5170', skirt: '#4a5a8c', trim: '#e9e2d0' },
    stall(kit) {
      WARES.mat(kit, ['#3a6a5a', '#e9e2d0']);
      setWare(kit, -0.44, -0.05, () => WARES.drawers(kit, '#a9763f', '#c9965a', 2, 0.42));
      // 아이들에게 주는 종이풍선
      [[0.04, 0.1, 0.09], [0.24, -0.05, 0.075], [0.2, 0.2, 0.06]].forEach(([x, z, r]) => setWare(kit, x, z, () => kit.add(new THREE.SphereGeometry(r, 12, 8), (a, b, c) => ['#e2453b', '#f7f1e3', '#4f8fc4', '#f0b93a'][Math.floor((Math.atan2(a, c) / (Math.PI * 2) + 1) * 8) % 4], 0, r, 0)));
      // 큰 보자기로 싸서 지는 고리짝 다섯 층
      kit.within([-0.7, 0, -0.6], 0.35, 1, () => {
        [0, 1, 2, 3, 4].forEach((i) => kit.box(0.5 - i * 0.03, 0.17, 0.36 - i * 0.02, 0, i * 0.175, 0, i % 2 ? '#d6b06c' : '#caa05a'));
        kit.box(0.06, 0.9, 0.38, 0, 0, 0, '#3f7a5a');
        [-1, 1].forEach((side) => kit.beam([0, 0.88, 0], [side * 0.15, 1.02, 0.05], 0.07, '#3f7a5a'));
      });
    },
  },
  중국: {
    name: '화랑', from: '멜대 양쪽에 가게를 메고 딸랑북을 흔드는 장수', say: '딸랑딸랑! 바늘에서 비단까지, 없는 건 내일 갖다드려요',
    held(kit) {
      // 딸랑북
      kit.beam([0.09, 0.5, 0.25], [0.12, 0.8, 0.27], 0.022, '#8a5c34');
      kit.add(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 12).rotateX(Math.PI / 2), '#d0312d', 0.12, 0.82, 0.27);
      [-1, 1].forEach((side) => kit.ball(0.018, 0.12 + side * 0.12, 0.8, 0.27, '#e8b94a', 5));
    },
    stall(kit) {
      WARES.mat(kit, ['#a8322b', '#e8b94a']);
      setWare(kit, -0.46, 0, () => WARES.bolts(kit, ['#d0312d', '#2f7f6a', '#e8b94a', '#7a3f9a', '#e87fa8']));
      setWare(kit, 0.02, 0, () => WARES.jars(kit, ['#f1f4f4', '#4f7fb5', '#f1f4f4']));
      setWare(kit, 0.45, -0.1, () => WARES.beads(kit, '#33302f', '#5fae7a', 8));
      // 멜대와 두 채의 궤
      [-1, 1].forEach((side) => kit.within([side * 0.82, 0, -0.55], 0, 1, () => {
        WARES.drawers(kit, '#8a2f28', '#b8453a', 4, 0.42, 0.34);
        kit.tube(0.05, 0.3, 0.12, 0, 0.66, 0, '#33302f', 4, Math.PI / 4);
        ['#e2453b', '#f0b93a', '#5fae7a', '#e87fa8'].forEach((color, i) => kit.beam([-0.15 + i * 0.1, 0.66, 0.2], [-0.15 + i * 0.1, 0.45, 0.22], 0.03, color));
        [-0.16, 0.16].forEach((x) => kit.beam([x, 0.66, 0], [0, 1.08, 0], 0.014, '#c9a566'));
      }));
      kit.beam([-0.95, 1.05, -0.55], [0, 1.13, -0.55], 0.04, '#c9a566');
      kit.beam([0, 1.13, -0.55], [0.95, 1.05, -0.55], 0.04, '#c9a566');
    },
  },
  우즈베키스탄: {
    name: '비단길의 대상', from: '낙타에 짐을 싣고 사막을 건너온 장수', say: '사막을 두 번 건넜더니 낙타가 먼저 앉자고 하네요. 구경이나 하세요',
    stall(kit) {
      WARES.mat(kit, ['#8a2f3c', '#e8a02e']);
      setWare(kit, -0.44, 0, () => WARES.spices(kit, ['#d9a53a', '#b8432e', '#7a4a2a', '#c8862e', '#8f9a3a', '#e8c86a']));
      setWare(kit, 0.12, 0, () => WARES.bolts(kit, ['#2f7fa8', '#7a3f9a', '#c8323c', '#e8a02e', '#2f8f8a']));
      setWare(kit, 0.5, -0.1, () => WARES.jars(kit, ['#2f8fb5', '#e9e2d0']));
      standBeast(kit, 'camel', [-0.95, -0.85], 0.9, loadOn(1.17, 0.23, '#a8322b', '#e8a02e', '#c9a566'));
    },
  },
  인도: {
    name: '반자라', from: '소 떼에 소금과 곡식을 싣고 떠도는 사람들', say: '우리는 길에서 태어나 길에서 살아요. 소금 냄새 나죠? 천 리를 지고 왔어요',
    wear: { coat: '#c8323c', skirt: '#2f6f8a', trim: '#f0c65c' },
    stall(kit) {
      WARES.mat(kit, ['#c8323c', '#f0c65c']);
      // 거울을 박은 수
      for (let i = 0; i < 9; i += 1) kit.box(0.045, 0.028, 0.045, -0.6 + i * 0.15, 0, 0.27, i % 2 ? '#e8f1f4' : '#f0b93a', 0.785);
      setWare(kit, -0.45, -0.05, () => WARES.sack(kit, '#f3efe4', 0.12));
      setWare(kit, -0.17, -0.05, () => WARES.sack(kit, '#e6d3a4', 0.1));
      setWare(kit, 0.16, 0, () => WARES.bolts(kit, ['#2f6f8a', '#d9782e', '#7a3f9a', '#f0b93a', '#c8323c']));
      setWare(kit, 0.52, -0.08, () => WARES.beads(kit, '#c98a3a', '#e8eef2', 9));
      standBeast(kit, 'zebu', [-0.95, -0.75], 0.85, loadOn(0.83, 0.25, '#2f6f8a', '#f0c65c', '#f3efe4'));
    },
  },
  이집트: {
    name: '사막의 대상', from: '별을 보고 오아시스를 건너다니는 장수', say: '모래 언덕은 밤마다 자리를 옮겨요. 그래도 별은 안 속이죠',
    stall(kit) {
      WARES.mat(kit, ['#2f6f7a', '#f0c65c']);
      setWare(kit, -0.45, 0, () => WARES.basket(kit, '#c9a566', '#7a3f22'));
      setWare(kit, -0.06, 0, () => WARES.spices(kit, ['#b8432e', '#d9a53a', '#5f7a3a', '#7a4a2a', '#e8c86a', '#9a3f5a']));
      setWare(kit, 0.42, -0.06, () => WARES.jars(kit, ['#c98a4a', '#a8522f', '#c98a4a']));
      standBeast(kit, 'camel', [-0.95, -0.85], 0.9, loadOn(1.17, 0.23, '#2f6f7a', '#f0c65c', '#e6d3a4'));
    },
  },
  프랑스: {
    name: '콜포르퇴르', from: '목에 건 상자에 책과 달력을 담아 시골을 도는 장수', say: '파란 표지 이야기책 있어요! 마지막 장은 저도 아직 못 읽었어요',
    held(kit) {
      kit.box(0.34, 0.06, 0.2, 0, 0.47, 0.3, '#8a5c34');
      [-1, 1].forEach((side) => kit.beam([side * 0.15, 0.53, 0.3], [side * 0.07, 0.68, 0.06], 0.018, '#5f3b27'));
      ['#4f7fb5', '#5f8fc4', '#3f6fa5'].forEach((color, i) => kit.box(0.08, 0.05, 0.12, -0.1 + i * 0.1, 0.53, 0.3, color));
    },
    stall(kit) {
      WARES.mat(kit, ['#4a5a8c', '#f3efe4']);
      setWare(kit, -0.5, 0, () => WARES.books(kit, ['#4f7fb5', '#5f8fc4', '#3f6fa5', '#4f7fb5', '#6f9fd0']));
      setWare(kit, -0.2, 0.05, () => WARES.books(kit, ['#b8332b', '#4f7fb5', '#e6d3a4']));
      setWare(kit, 0.24, -0.08, () => WARES.prints(kit, ['#e8b83e', '#5f8f4a', '#b8332b']));
      kit.within([-0.72, 0, -0.55], 0.4, 1, () => {
        WARES.box(kit, '#7a4f2e', '#5f3b27', 0.52, 0.36, 0.34);
        setWare(kit, 0, 0, () => WARES.box(kit, '#8a5c34', '#5f3b27', 0.44, 0.28, 0.3), 0.12, 0.36);
      });
    },
  },
  페루: {
    name: '라마 상인', from: '라마 등에 소금을 싣고 안데스를 넘는 장수', say: '이 친구는 짐이 무거우면 그 자리에 앉아버려요. 그래서 흥정도 짧게 해요',
    stall(kit) {
      WARES.mat(kit, ['#c8323c', '#2f8f8a']);
      kit.box(1.36, 0.028, 0.07, 0, 0, 0.12, '#e8a02e');
      setWare(kit, -0.44, 0, () => kit.within([0, 0, 0], 0, 1, () => [[-0.1, 0], [0.09, 0.03], [0, 0.17]].forEach(([x, y]) => kit.box(0.17, 0.16, 0.17, x, y, 0, '#f1e8e4', 0.2)))); // 소금 덩이
      setWare(kit, 0.02, 0, () => WARES.basket(kit, '#c9a566', '#8a5a7a'));
      setWare(kit, 0.42, 0, () => WARES.bolts(kit, ['#c8323c', '#2f8f8a', '#e8a02e', '#7a3f9a', '#e87fa8']));
      standBeast(kit, 'llama', [-0.9, -0.6], 0.8, loadOn(0.82, 0.2, '#c8323c', '#e8a02e', '#e6d3a4'));
      standBeast(kit, 'llama', [0.95, -0.95], -0.5, loadOn(0.82, 0.2, '#2f8f8a', '#e8a02e', '#e6d3a4'));
    },
  },
  러시아: {
    name: '코로베이니크', from: '자작나무 상자를 메고 노래하며 다니는 장수', say: '아, 상자가 가득 찼네, 가득 찼어! 이 노래 어디서 들어보셨죠?',
    wear: { coat: '#5f7a4a', skirt: '#4a3a30', trim: '#c8323c' },
    stall(kit) {
      WARES.mat(kit, ['#c8323c', '#f3efe4']);
      setWare(kit, -0.46, 0, () => WARES.bolts(kit, ['#c8323c', '#2f4f8a', '#f0b93a', '#5f8f4a', '#f3efe4']));
      // 마트료시카
      [[0, 0.2], [0.16, 0.16], [0.29, 0.12], [0.39, 0.09]].forEach(([x, high], i) => setWare(kit, x, 0, () => {
        kit.spun([[high * 0.3, 0], [high * 0.42, high * 0.32], [high * 0.26, high * 0.64], [high * 0.27, high * 0.82], [0.001, high]], 0, 0, 0, i % 2 ? '#f0b93a' : '#c8323c', 11, 9);
        kit.ball(high * 0.17, 0, high * 0.76, high * 0.14, '#f3d9b8', 7);
      }));
      // 자작나무 껍질로 짠 상자
      kit.within([-0.72, 0, -0.55], 0.4, 1, () => {
        kit.box(0.5, 0.62, 0.36, 0, 0, 0, (x, y, z) => ((Math.floor((x + z) * 9) + Math.floor(y * 9)) % 2 ? '#e3c08a' : '#cfa468'));
        kit.box(0.54, 0.07, 0.4, 0, 0.62, 0, '#a9763f');
        [-0.13, 0.13].forEach((x) => kit.beam([x, 0.6, 0.19], [x, 0.1, 0.2], 0.04, '#5f3b27'));
      });
    },
  },
  미국: {
    name: '양키 페들러', from: '양철 그릇과 시계를 싣고 개척지를 도는 장수', say: '안 가는 시계는 하나도 없어요! 하루에 두 번은 꼭 맞거든요',
    wear: { coat: '#3f4a5f', skirt: '#6b5a3c', trim: '#c04a3a' },
    // 높다란 모자
    cap(kit) {
      kit.tube(0.24, 0.24, 0.02, 0, 0.95, 0, '#33302f', 14);
      kit.tube(0.16, 0.145, 0.24, 0, 0.955, 0, '#33302f', 12);
      kit.tube(0.15, 0.149, 0.05, 0, 0.97, 0, '#c04a3a', 12);
    },
    stall(kit) {
      WARES.mat(kit, ['#5f7a8a', '#f3efe4']);
      setWare(kit, -0.4, 0, () => WARES.kettles(kit, '#c3ccd2', 3));
      // 나무 시계
      [0.08, 0.34].forEach((x, i) => setWare(kit, x, -0.05, () => {
        kit.box(0.19, 0.27, 0.1, 0, 0, 0, i ? '#7a4a2a' : '#94623a');
        kit.tube(0.001, 0.15, 0.09, 0, 0.27, 0, '#5f3b27', 4, Math.PI / 4);
        kit.add(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 14).rotateX(Math.PI / 2), '#fbf8f0', 0, 0.17, 0.055);
        kit.beam([0, 0.17, 0.069], [0.02, 0.21, 0.069], 0.01, '#2b211c');
        kit.beam([0, 0.17, 0.069], [-0.035, 0.18, 0.069], 0.01, '#2b211c');
      }));
      kit.within([-0.95, 0, -0.85], 0.9, 1, () => {
        cartOn(kit, '#8a5c34', '#3f6f5a', '#f1e8d4');
        [0, 1, 2].forEach((i) => setWare(kit, 0.42, -0.28 + i * 0.26, () => kit.add(new THREE.CylinderGeometry(0.09, 0.075, 0.05, 11).rotateZ(Math.PI / 2), '#c3ccd2'), 0, 0.72)); // 옆구리에 매단 냄비
      });
    },
  },
  호주: {
    name: '아프간 낙타꾼', from: '철길이 없던 사막에 낙타로 짐을 나르던 사람들', say: '여기 사막은 끝이 없어요. 그래서 물은 안 팔아요, 나눠 마시는 거죠',
    wear: { coat: '#f3efe4', skirt: '#c9b48a', trim: '#5f3b27', hat: '#e6d3a4', skin: '#b97f54' },
    cap: (kit, hat, trim) => HATS.인도(kit, hat, trim),
    stall(kit) {
      WARES.mat(kit, ['#b8623a', '#e6d3a4']);
      setWare(kit, -0.44, 0, () => WARES.kettles(kit, '#5f6a70', 2));
      setWare(kit, 0, 0, () => WARES.box(kit, '#a9763f', '#5f3b27', 0.32, 0.18, 0.24));
      setWare(kit, 0.42, 0, () => WARES.bolts(kit, ['#b8332b', '#e8b83e', '#2f6f8a']));
      standBeast(kit, 'camel', [-0.95, -0.85], 0.9, loadOn(1.17, 0.23, '#7a3a2a', '#e6d3a4', '#c9b48a'));
      standBeast(kit, 'camel', [1.05, -1.2], -0.4, loadOn(1.17, 0.23, '#5f6a4a', '#e6d3a4', '#c9b48a'));
    },
  },
  영국: {
    name: '챕맨', from: '얇은 이야기책과 리본을 팔러 다니는 장수', say: '로빈 후드 이야기 한 권에 동전 하나! 활은 안 팔아요, 요즘 숲이 시끄러워서',
    wear: { coat: '#6f5a3c', skirt: '#4a4640', trim: '#b8332b' },
    stall(kit) {
      WARES.mat(kit, ['#5f7a4a', '#e6d3a4']);
      setWare(kit, -0.48, 0, () => WARES.books(kit, ['#e6d3a4', '#d9c08a', '#e6d3a4', '#c9a566', '#e6d3a4', '#d9c08a']));
      setWare(kit, -0.14, 0, () => WARES.bolts(kit, ['#b8332b', '#2f4f8a', '#e8b83e', '#e87fa8', '#5f8f4a']));
      setWare(kit, 0.38, -0.06, () => WARES.prints(kit, ['#5f8f4a', '#b8332b']));
      kit.within([-0.74, 0, -0.55], 0.4, 1, () => {
        frameOn(kit, '#7a5a3c');
        setWare(kit, 0, 0.12, () => WARES.box(kit, '#8a5c34', '#5f3b27', 0.4, 0.34, 0.26), 0, 0.4);
        setWare(kit, 0, 0.1, () => WARES.sack(kit, '#b8a888', 0.13), 0, 0.75);
      });
    },
  },
  이탈리아: {
    name: '테시노의 판화 장수', from: '알프스 산골에서 그림을 지고 온 유럽을 걷는 장수', say: '이 그림 한 장이면 벽에 창문이 하나 더 생기는 셈이에요',
    wear: { coat: '#5a4636', skirt: '#3a3340', trim: '#c8323c', hat: '#4a5a3a' },
    // 깃을 꽂은 산골 모자
    cap(kit, hat) {
      kit.tube(0.25, 0.27, 0.022, 0, 0.945, 0, hat, 14);
      kit.tube(0.1, 0.152, 0.17, 0, 0.96, 0, hat, 10);
      kit.beam([0.14, 0.98, 0], [0.19, 1.24, -0.08], 0.022, '#c8323c');
    },
    stall(kit) {
      WARES.mat(kit, ['#5f6a4a', '#e6d3a4']);
      setWare(kit, -0.3, -0.1, () => WARES.prints(kit, ['#4f8fc4', '#c8323c', '#e8b83e']));
      setWare(kit, 0.34, -0.1, () => WARES.prints(kit, ['#5f8f4a', '#7a3f9a']));
      setWare(kit, 0, 0.2, () => WARES.books(kit, ['#f3e6c8', '#e6d3a4']));
      kit.within([-0.74, 0, -0.55], 0.4, 1, () => {
        frameOn(kit, '#8a6a42');
        setWare(kit, 0, 0.14, () => WARES.drawers(kit, '#7a4f2e', '#a9763f', 4, 0.42, 0.24), 0, 0.4);
      });
    },
  },
  캄보디아: {
    name: '소달구지 항아리 장수', from: '달구지 가득 항아리를 싣고 마을을 도는 장수', say: '캄퐁치낭 흙으로 빚었어요. 두드려보세요, 맑은 소리가 나죠',
    wear: { coat: '#f3efe4', skirt: '#7a3f9a', trim: '#c8323c', hat: '#c8323c', skin: '#c08a5a' },
    stall(kit) {
      WARES.mat(kit, ['#a9543a', '#f0b93a']);
      setWare(kit, -0.4, 0, () => WARES.jars(kit, ['#c9703f', '#b8602f', '#d98a52']));
      setWare(kit, 0.2, 0, () => WARES.jars(kit, ['#b8602f', '#c9703f']));
      setWare(kit, 0.52, -0.05, () => WARES.basket(kit, '#c9a566', '#7fae4a'));
      kit.within([-1, 0, -0.95], 0.9, 1, () => {
        cartOn(kit, '#8a5c34', '#a9763f', '');
        [[-0.16, -0.26], [0.16, -0.26], [-0.16, 0.05], [0.16, 0.05], [0, 0.32]].forEach(([x, z], i) => setWare(kit, x, z, () => kit.spun([[0.09, 0], [0.16, 0.12], [0.14, 0.24], [0.08, 0.29], [0.1, 0.33]], 0, 0, 0, ['#c9703f', '#b8602f', '#d98a52'][i % 3], 10, 8), 0, 0.48));
      });
      standBeast(kit, 'white', [0.95, -0.95], -0.7);
    },
  },
  아랍에미리트: {
    name: '진주 장수 타와시', from: '붉은 보따리에 진주를 싸 들고 배에서 배로 다니는 장수', say: '이 저울은 눈썹 한 올도 알아채요. 숨 참으세요, 잽니다',
    stall(kit) {
      WARES.mat(kit, ['#a8322b', '#f3efe4']);
      setWare(kit, -0.48, 0, () => WARES.beads(kit, '#a8322b', '#f7f4ee', 12));
      setWare(kit, -0.14, 0.06, () => WARES.beads(kit, '#33507f', '#f3e3ea', 9));
      // 진주 저울
      setWare(kit, 0.26, -0.06, () => {
        kit.tube(0.02, 0.09, 0.03, 0, 0, 0, '#e8b84a', 10);
        kit.beam([0, 0, 0], [0, 0.34, 0], 0.02, '#e8b84a');
        kit.beam([-0.16, 0.33, 0], [0.16, 0.33, 0], 0.016, '#e8b84a');
        [-1, 1].forEach((side) => {
          [-0.05, 0.05].forEach((x) => kit.beam([side * 0.16, 0.33, 0], [side * 0.16 + x, 0.14, 0], 0.007, '#c9b48a'));
          kit.tube(0.065, 0.045, 0.022, side * 0.16, 0.12, 0, '#e8b84a', 10);
        });
      });
      kit.within([-0.74, 0, -0.5], 0.4, 1, () => {
        WARES.box(kit, '#5f3b27', '#c98a3a', 0.62, 0.36, 0.38);
        for (let i = 0; i < 7; i += 1) kit.ball(0.017, -0.25 + i * 0.083, 0.06, 0.2, '#e8b84a', 5);
      });
    },
  },
  '': {
    name: '떠돌이 장수', from: '지도에 없는 길로만 다니는 장수', say: '어디서 왔냐고요? 저쪽이요. 어디로 가냐고요? 아마 이쪽이요',
    wear: { coat: '#7a6a4a', skirt: '#5f4a38', trim: '#c8862e', hat: '#c9a566' },
    cap: (kit, hat, trim) => PLAIN_HATS.straw.make(kit, hat, trim),
    stall(kit) {
      WARES.mat(kit, ['#7a5f8a', '#e8c86a']);
      setWare(kit, -0.46, 0, () => WARES.jars(kit, ['#4f8f8a', '#c9703f', '#e8c86a']));
      setWare(kit, 0, 0, () => WARES.box(kit, '#8a5c34', '#5f3b27', 0.32, 0.2, 0.24));
      setWare(kit, 0.42, 0, () => WARES.bolts(kit, ['#7a3f9a', '#e8862e', '#2f8f8a']));
      kit.within([-0.74, 0, -0.55], 0.4, 1, () => {
        frameOn(kit, '#7a5a3c');
        setWare(kit, 0, 0.12, () => WARES.sack(kit, '#b8a888', 0.2), 0, 0.4);
      });
    },
  },
};
const peddlerIn = (land) => (land in PEDDLERS ? land : '');
Object.entries(PEDDLERS).forEach(([land, { stall }]) => {
  HOME_MODELS[`peddler ${land}`] = (kit) => kit.within([0, 0, 0.55], 0, 1, () => stall(kit));
});
HOME_SIZE.peddler = { size: 1.35, tall: 1.4, rank: 5, still: true, slim: 0.8 };
// 상인 한 사람. 좌판과 따로 그려서 까딱까딱 움직인다.
function peddlerParts(land) {
  const { wear, cap, held } = PEDDLERS[land];
  const { colors: [coat, skirt, trim] = [], hatColor } = WEARS[land] || {};
  return folkParts(land, { wear: { ...(coat && { coat, skirt, trim, hat: hatColor }), ...FOLK[land], ...wear }, arms: held ? 'front' : 'down', cap: cap || (land in HATS ? null : MORE_HATS[land]), held });
}

/* ---------- 파는 것과 찾는 것 ---------- */

const RARITIES = [['silver', 6], ['jade', 4], ['gem', 3], ['copper', 8], ['oil', 6], ['salt', 10], ['iron', 6], ['opal', 2]]; // 특산물 말고 가끔 가져오는 것 [물건, 개수]
const plainWorth = (item) => {
  const from = sourceOf(item);
  return from ? COUNTRIES[from].cost * PRICES.abroad : PRICES.worth[item] || PRICES.plain;
};
// 이번에 가져온 것들. land: 만난 나라, have(물건): 내가 지금 쓸 수 있는 개수
// 돌려주는 것: { goods: [{ item, left, cost }], want: { item, left, pay } }
function packOf({ land, months, have }) {
  const pick = (list) => list.splice(Math.floor(Math.random() * list.length), 1)[0];
  const afar = Object.keys(COUNTRIES).filter((name) => name !== land);
  const goods = [pick(afar), pick(afar)].map((name) => ({ item: COUNTRIES[name].special, left: 2 + Math.floor(Math.random() * 3), cost: Math.round(COUNTRIES[name].cost * PEDDLE.dear) }));
  const [item, left] = pick([...RARITIES].filter(([id]) => !goods.some((row) => row.item === id)));
  goods.push({ item, left, cost: Math.round(plainWorth(item) * PEDDLE.rare) });
  // 내가 많이 가진 것 가운데에서 하나를 찾는다. 가진 것이 없으면 나무다.
  const [low, more] = PEDDLE.purse;
  const wants = Object.keys(ITEMS).filter((id) => id !== 'charred' && id !== 'water' && id !== 'seed' && !goods.some((row) => row.item === id)).map((id) => [id, have(id)]).filter(([, n]) => n > 4).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const wish = wants.length ? pick(wants)[0] : 'wood';
  const pay = Math.max(Math.round(plainWorth(wish) * PEDDLE.want), 3);
  return { goods, want: { item: wish, left: Math.min(Math.max(Math.round((low + more * months) / pay), 2), PEDDLE.most), pay } };
}

const PEDDLER_ICON = '<path d="M7 10h14l2 15H5z" fill="#b8863f"/><path d="M7 10h14l.5 4h-15z" fill="#8a5c34"/><path d="M10 10c0-9 8-9 8 0" fill="none" stroke="#e6d3a4" stroke-width="2"/><circle cx="14" cy="18" r="3" fill="#f0c65c"/>';

/* ---------- 낡은 보물 지도 ---------- */

// 실제로 보물 이야기가 전해오는 곳. name: 지도에 적힌 이름, where: 어디인지, at: 보물이 묻힌 자리, map: 지도를 끼워둔 돌탑의 자리(산의 이름이면 그 꼭대기, 아니면 [위도, 경도]. 가기 어려운 데로 한다), clue: 지도가 어디 있는지 이웃이 전하는 소문, tale: 전해오는 이야기, found: 파냈을 때의 글, loot: 나온 것, money: 돈
// 이름은 저장되니 바꾸지 않는다. 새로 넣을 때는 땅 위인지, 마을과 명소의 터와 이름난 산에 걸리지 않는지 본다.
const HOARDS = {
  akagi: { name: '도쿠가와의 황금', where: '일본 아카기산 기슭', at: [36.45, 139.1], map: 'halla', clue: '한라산 꼭대기에 누가 돌탑을 쌓고 종이를 끼워뒀대요. 그 바람에 안 날아간 게 신기하죠', tale: '막부가 무너지던 날, 금 상자 수백 개가 밤길로 아카기산에 들어갔대요. 나온 사람은 있는데 나온 상자는 없고요', found: '백 년 넘게 온 산을 파헤쳐도 안 나오더니, 다들 한 뼘 옆을 팠나 봐요', loot: { gold: 8, silver: 10 }, money: 260 },
  jiangkou: { name: '장헌충의 은', where: '중국 쓰촨의 강가', at: [30.1, 103.9], map: 'zhangjiajie', clue: '장자제 돌기둥 꼭대기에서 붉은 천이 펄럭인대요. 거기까지 누가 어떻게 올라갔을까요', tale: '쫓기던 장헌충이 은을 가득 실은 배를 강에 가라앉혔대요. 돌소와 돌북이 마주 보는 데를 찾으라는 노래가 남아 있어요', found: '돌소와 돌북이 정말로 마주 보고 있었어요. 노래는 거짓말을 안 했네요', loot: { silver: 24, jade: 4 }, money: 320 },
  yamashita: { name: '야마시타의 금괴', where: '필리핀 바기오의 산골', at: [16.6, 120.7], map: 'fuji', clue: '후지산 꼭대기에서 돌탑 하나를 봤다는 사람이 있어요. 숨이 차서 들여다보지는 못했다죠', tale: '전쟁 끝 무렵 산속 굴에 금괴를 숨기고 입구를 무너뜨렸대요. 그 뒤로 온 섬이 삽을 들고 다녀요', found: '금괴는 정말 있었어요. 생각보다 훨씬 무거워요', loot: { gold: 16, gem: 3 }, money: 380 },
  khan: { name: '칭기즈 칸의 무덤', where: '몽골 헨티의 초원', at: [48.4, 109.4], map: [43.04, 79.85], clue: '톈산에는 말도 길을 잃는 골짜기가 있대요. 돌탑 하나가 거기를 지키고 있다던데요', tale: '무덤 위로 말 천 마리를 달리게 해서 흔적을 지웠대요. 자리를 아는 이는 아무도 남지 않았고요', found: '무덤은 그대로 덮어두고 곁에 떨어진 것만 주웠어요. 단잠을 깨우면 안 되니까요', loot: { gold: 10, jade: 6, silver: 10 }, money: 420 },
  jaigarh: { name: '자이가르 성의 보물', where: '인도 자이푸르의 언덕', at: [26.9, 75.6], map: [33.34, 77.81], clue: '히말라야 너머 라다크에는 산이 빙 둘러서서 감춰둔 골짜기가 있대요. 뭘 감춘 걸까요', tale: '만 싱 장군이 가져온 보물이 자이가르 성의 물탱크 밑에 있대요. 나라에서 다섯 달을 팠는데 빈손이었다죠', found: '다섯 달 동안 옆을 판 거였어요. 보석이 물처럼 쏟아졌어요', loot: { gem: 8, gold: 8 }, money: 480 },
  baikal: { name: '콜차크의 황금 열차', where: '러시아 바이칼 호숫가', at: [51.6, 103.9], map: [65.21, 138.57], clue: '시베리아 베르호얀스크에는 입김도 얼어서 떨어지는 골짜기가 있대요. 돌탑도 꽁꽁 얼었겠죠', tale: '황제의 금을 실은 열차가 바이칼 곁에서 사라졌대요. 호수가 삼켰다는 사람도, 땅에 묻었다는 사람도 있어요', found: '땅에 묻었다는 쪽이 맞았네요. 궤짝에 쌍머리독수리가 찍혀 있어요', loot: { gold: 20, silver: 8 }, money: 560 },
  zerzura: { name: '사라진 오아시스 자르주라', where: '이집트 서쪽 사막', at: [23.6, 27.2], map: 'sinai', clue: '시나이산 꼭대기에서 해돋이를 기다리다가 이상한 돌탑을 봤다는 사람이 있어요', tale: '비둘기처럼 흰 도시 자르주라에는 왕과 왕비가 보물 곁에 잠들어 있대요. 문에 새겨진 새의 부리에서 열쇠를 꺼내야 하고요', found: '새의 부리에 정말 열쇠가 있었어요. 문은 모래에 덮여 이제 아무도 못 찾아요', loot: { gold: 12, gem: 6 }, money: 620 },
  alaric: { name: '알라리크의 무덤', where: '이탈리아 코센차의 강바닥', at: [39.4, 16.4], map: 'montblanc', clue: '몽블랑 꼭대기 눈 속에서 붉은 천이 펄럭인대요. 누가 빨래를 널었을 리는 없고요', tale: '로마를 턴 고트족의 왕 알라리크. 강물을 돌려 바닥에 무덤을 파고, 다시 물을 흘려 덮었대요', found: '로마가 잃어버린 것들이 천육백 년 만에 바람을 쐬었어요', loot: { gold: 18, silver: 12, gem: 2 }, money: 680 },
  rennes: { name: '렌르샤토의 비밀', where: '프랑스 남쪽 끝 언덕 마을', at: [43, 2.4], map: [32.71, -4.2], clue: '모로코의 아틀라스산맥을 넘던 상인이 산에 가린 골짜기에서 돌탑을 봤대요. 당나귀가 놀라서 그냥 왔다네요', tale: '가난한 신부가 어느 날부터 부자처럼 살았대요. 성당 기둥 속에서 무엇을 봤는지는 끝까지 말하지 않았고요', found: '신부님이 다 쓰지는 않으셨네요. 편지도 한 장 있는데 이건 읽지 않기로 해요', loot: { gold: 12, gem: 4 }, money: 720 },
  wash: { name: '존 왕의 보물', where: '영국 워시만의 갯벌', at: [52.7, -0.1], map: [78.5, 16], clue: '북쪽 끝 스발바르섬에 누가 다녀갔대요. 곰밖에 없는 데에 돌탑이 서 있다던데요', tale: '지름길로 갯벌을 건너던 존 왕의 짐수레가 밀물에 통째로 잠겼대요. 왕관까지요', found: '왕관은 조금 찌그러졌지만 보석은 그대로예요. 밀물 시간표를 봤어야죠', loot: { gem: 7, silver: 14 }, money: 760 },
  oak: { name: '오크섬의 구덩이', where: '캐나다 동쪽 바닷가', at: [44.9, -64.6], map: 'denali', clue: '알래스카의 데날리 꼭대기에 돌탑이 있대요. 구름이 걷히는 날에만 보인다고 해요', tale: '소년들이 땅이 움푹 꺼진 데를 팠더니 열 자마다 참나무 판이 나왔대요. 이백 년을 팠는데 아직도 파는 중이에요', found: '옆 언덕에 있었어요. 이백 년 판 분들께는 비밀로 해요', loot: { gold: 14, gem: 5, silver: 8 }, money: 860 },
  dutchman: { name: '길 잃은 네덜란드인의 금광', where: '미국 애리조나의 사막', at: [33.3, -111.4], map: [44.53, -112.13], clue: '로키산맥 깊은 골짜기에서 길을 잃으면 돌탑이 나온대요. 찾으려고 하면 또 안 나온다네요', tale: '금광을 찾은 월츠는 자리를 침대 밑에 적어두고 눈을 감았대요. 해 질 녘 바늘 바위의 그림자가 가리키는 데래요', found: '바늘 바위의 그림자가 정말 여기를 가리켰어요. 누군가 파다 만 삽도 있네요', loot: { gold: 24 }, money: 900 },
  guatavita: { name: '엘도라도의 호수', where: '콜롬비아 과타비타', at: [5.1, -73.6], map: [-9.86, -75.2], clue: '페루의 안데스에는 라마도 모르는 골짜기가 있대요. 돌탑을 봤다는 목동이 딱 한 명 있어요', tale: '온몸에 금가루를 바른 왕이 뗏목을 타고 호수에 금을 던졌대요. 그래서 엘도라도, 금칠한 사람이에요', found: '호수의 것은 호수에 두고, 물가에 밀려온 것만 주웠어요. 그것만으로도 한 자루예요', loot: { gold: 20, gem: 6 }, money: 960 },
  paititi: { name: '잃어버린 도시 파이티티', where: '페루 동쪽 밀림', at: [-12.4, -71.4], map: [-47.22, -70.93], clue: '파타고니아 끝자락, 바람이 시작되는 골짜기에 돌탑이 서 있대요', tale: '잉카의 마지막 사람들이 금을 메고 밀림으로 들어가 도시를 세웠대요. 돌아온 탐험가는 다들 길을 잊어버렸고요', found: '덩굴을 걷으니 돌계단이 나왔어요. 지도는 여기서 태워버리기로 했어요', loot: { gold: 22, silver: 16, gem: 4 }, money: 1000 },
  kruger: { name: '크루거의 금화', where: '남아프리카의 크고 붉은 들판', at: [-25.3, 30.3], map: 'kilimanjaro', clue: '킬리만자로 꼭대기 눈밭에 누가 돌탑을 쌓아뒀대요. 적도에 눈이 있는 것만 해도 신기한데 말이에요', tale: '크루거 대통령이 나라를 떠나며 금화 상자를 들판 어딘가에 묻었대요. 파수꾼은 바오바브나무뿐이고요', found: '바오바브나무 뿌리 밑이었어요. 나무는 끝까지 모르는 척하네요', loot: { gold: 26, silver: 6 }, money: 1040 },
  lasseter: { name: '래시터의 금맥', where: '호주 한가운데 붉은 사막', at: [-24.6, 129.4], map: 'everest', clue: '에베레스트 꼭대기에 종이 한 장이 끼워져 있대요. 제일 큰 비밀이라 제일 높은 데에 뒀다죠', tale: '사막에서 십 리나 뻗은 금맥을 봤다는 래시터. 다시 찾으러 갔다가 일기장만 남겼어요', found: '일기장의 말이 맞았어요. 십 리는 조금 부풀렸지만요', loot: { gold: 40, gem: 8 }, money: 1800 },
};
Object.entries(HOARDS).forEach(([id, hoard]) => Object.assign(hoard, { id }));
const MAP_ICON = '<path d="M3 5l7-2 8 2 7-2v20l-7 2-8-2-7 2z" fill="#e6d3a4"/><path d="M10 3v20M18 5v20" stroke="#b89a62" stroke-width="1.200"/><path d="M6 18c3-6 6 0 9-5" fill="none" stroke="#8a5c34" stroke-width="1.600" stroke-dasharray="2 2"/><path d="m17 8 5 5m0-5-5 5" stroke="#c8323c" stroke-width="2.400"/>';
