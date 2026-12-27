// 가게와 백화점의 모형. 어디에 짓고 무엇을 어떻게 파는지는 city.js에 있다.
//
// 가게 일곱 가지는 벽과 지붕이 그 나라의 것(styles.js의 STYLES와 ROOFS)이고, 차양과 간판과 늘어놓은 물건이 가게마다 다르다. 길을 따라 나란히 붙여 짓게 폭이 좁다.
// 백화점은 처음에는 나라의 색을 입은 3층 건물이고, 크게 키우면 그 나라에 실제로 있거나 있었던 백화점의 모습이 된다.
// 모형은 사람 키가 1, 바닥이 원점, 앞(문)이 +Z다. 저녁이면 LAMP로 칠한 창과 간판에 불이 들어온다.

// 나라마다 부르는 이름
Object.assign(STYLE_NAMES, {
  fruiter: { 대한민국: '청과물 가게', 일본: '야오야', 중국: '수이궈 가게', 우즈베키스탄: '멜론 가게', 인도: '망고 가게', 이집트: '대추야자 가게', 프랑스: '프리뫼르', 페루: '감자 가게', 미국: '농산물 가게', 러시아: '오보시 가게', 영국: '그린그로서', 이탈리아: '오르토프루타', 호주: '열대 과일 가게', 캄보디아: '두리안 가게', 아랍에미리트: '대추야자 가게' },
  bakery: { 대한민국: '동네 빵집', 일본: '팡야', 중국: '만터우 가게', 우즈베키스탄: '논 가게', 인도: '난 가게', 이집트: '아이시 빵집', 프랑스: '블랑제리', 페루: '파나데리아', 미국: '도넛 가게', 러시아: '불로치나야', 영국: '스콘 가게', 이탈리아: '파니피초', 호주: '미트파이 가게', 캄보디아: '놈빵 가게', 아랍에미리트: '쿠브즈 빵집' },
  fishmonger: { 대한민국: '어물전', 일본: '사카나야', 중국: '해산물 가게', 우즈베키스탄: '아무다리야 생선 가게', 인도: '생선 가게', 이집트: '나일 생선 가게', 프랑스: '푸아소느리', 페루: '세비체 가게', 미국: '랍스터 가게', 러시아: '훈제 생선 가게', 영국: '피시몽거', 이탈리아: '페스케리아', 호주: '새우 가게', 캄보디아: '톤레사프 생선 가게', 아랍에미리트: '걸프 생선 가게' },
  butcher: { 대한민국: '정육점', 일본: '니쿠야', 중국: '러우푸', 우즈베키스탄: '양고기 가게', 인도: '탄두리 고기 가게', 이집트: '가자르 고깃집', 프랑스: '부셰리', 페루: '카르니세리아', 미국: '스테이크 가게', 러시아: '소시지 가게', 영국: '부처스', 이탈리아: '마첼레리아', 호주: '소시지 가게', 캄보디아: '고기 가게', 아랍에미리트: '케밥 고기 가게' },
  florist: { 대한민국: '꽃집', 일본: '하나야', 중국: '화뎬', 우즈베키스탄: '튤립 가게', 인도: '꽃목걸이 가게', 이집트: '연꽃 가게', 프랑스: '플뢰리스트', 페루: '칸투타 꽃집', 미국: '꽃다발 가게', 러시아: '츠베티', 영국: '플로리스트', 이탈리아: '피오라이오', 호주: '와틀 꽃집', 캄보디아: '롬둘 꽃집', 아랍에미리트: '장미 가게' },
  tailor: { 대한민국: '한복집', 일본: '고후쿠야', 중국: '치파오 가게', 우즈베키스탄: '아틀라스 비단집', 인도: '사리 가게', 이집트: '갈라비야 가게', 프랑스: '부티크', 페루: '알파카 옷가게', 미국: '청바지 가게', 러시아: '플라토크 가게', 영국: '새빌로 양복점', 이탈리아: '사르토리아', 호주: '양털 옷가게', 캄보디아: '크로마 가게', 아랍에미리트: '칸두라 양복점' },
  jeweler: { 대한민국: '금은방', 일본: '진주 가게', 중국: '옥 가게', 우즈베키스탄: '은세공 가게', 인도: '자이푸르 보석 가게', 이집트: '금세공 가게', 프랑스: '비주트리', 페루: '은 가게', 미국: '터키석 가게', 러시아: '호박 가게', 영국: '해턴가든 보석상', 이탈리아: '카메오 가게', 호주: '오팔 가게', 캄보디아: '루비 가게', 아랍에미리트: '황금 가게' },
});
const MALL_NAMES = {
  대한민국: '화신백화점', 일본: '긴자 시계탑 백화점', 중국: '융안백화점', 우즈베키스탄: '춤 백화점', 인도: '크로퍼드 마켓', 이집트: '오마르 에펜디 백화점', 프랑스: '오스만 대로 백화점', 페루: '리마 광장 백화점',
  미국: '헤럴드 스퀘어 백화점', 러시아: '굼 백화점', 영국: '나이츠브리지 백화점', 이탈리아: '밀라노 갤러리아', 호주: '퀸 빅토리아 빌딩', 캄보디아: '프사르 트메이', 아랍에미리트: '스키장 백화점',
};

/* ---------- 가게마다 다른 것: 차양의 색, 간판의 그림, 문 앞에 늘어놓은 것 ---------- */

const fishOn = (kit, x, y, z, color, k = 1, turn = 0) => kit.within([x, y, z], turn, k, () => {
  kit.add(new THREE.SphereGeometry(0.09, 7, 5).scale(1.7, 0.62, 0.62), color);
  kit.add(new THREE.ConeGeometry(0.07, 0.1, 4).rotateZ(-PI / 2).scale(1, 1, 0.35), color, -0.18);
  kit.ball(0.014, 0.1, 0.015, 0.045, '#1f2229', 4);
});
const loafAt = (kit, x, y, z, color, long = 1, turn = 0) => kit.within([x, y, z], turn, 1, () => kit.add(new THREE.SphereGeometry(0.075, 7, 5).scale(long * 1.5, 0.75, 1), color));
const crateAt = (kit, x, y, z, w, d, color = '#b98449') => {
  kit.box(w, 0.14, d, x, y, z, color);
  kit.box(w - 0.06, 0.02, d - 0.06, x, y + 0.135, z, '#5f4129');
};
const gemAt = (kit, x, y, z, r, color) => kit.add(new THREE.OctahedronGeometry(r).scale(1, 0.8, 1), color, x, y, z);
// mark(kit, 가로, 세로, 앞뒤): 간판의 그림, show(kit, 그 나라의 모습): 문 앞에 늘어놓은 것(가운데에서 왼쪽, 벽 앞)
const STORE_LOOKS = {
  fruiter: {
    awning: '#4f9a4a', board: '#2f5f3a',
    mark(kit, x, y, z) { kit.ball(0.11, x, y, z, '#e0483a', 9); kit.box(0.02, 0.07, 0.02, x, y + 0.09, z, '#5f4129'); kit.add(new THREE.SphereGeometry(0.05, 6, 4).scale(1.3, 0.5, 0.6), '#7fb84a', x + 0.06, y + 0.13, z); },
    show(kit) {
      [[-0.86, 0.3, '#e0483a'], [-0.44, 0.3, '#f0a02e'], [-0.02, 0.3, '#7fb84a'], [-0.86, 0.06, '#f0c65c'], [-0.44, 0.06, '#8a4a9a'], [-0.02, 0.06, '#d9776a']].forEach(([x, y, color], i) => {
        const z = i < 3 ? 0.78 : 1.06;
        kit.box(0.4, y, 0.28, x, 0.06, z, '#8a5c34');
        crateAt(kit, x, y + 0.02, z, 0.4, 0.28);
        [[-0.12, -0.06], [0, -0.06], [0.12, -0.06], [-0.06, 0.06], [0.07, 0.06]].forEach(([a, b]) => kit.ball(0.062, x + a, y + 0.19, z + b, color, 6));
      });
    },
  },
  bakery: {
    awning: '#c98a4a', board: '#6b4428',
    mark(kit, x, y, z) { loafAt(kit, x, y, z, '#e2a95c', 1.6); [-0.1, 0, 0.1].forEach((a) => kit.box(0.02, 0.09, 0.02, x + a, y - 0.03, z + 0.06, '#8a5c2e')); },
    show(kit) {
      [0.12, 0.42, 0.72].forEach((y, row) => {
        kit.box(1.16, 0.04, 0.3, -0.44, y, 0.84, '#8a5c34');
        for (let i = 0; i < 5; i += 1) loafAt(kit, -0.88 + i * 0.22, y + 0.09, 0.84, ['#e2a95c', '#c9853e', '#f0c98a'][(i + row) % 3], row === 1 ? 0.75 : 1, row ? 0.5 : PI / 2);
      });
      [-1, 1].forEach((s) => kit.box(0.05, 0.86, 0.3, -0.44 + s * 0.58, 0.06, 0.84, '#6b4428'));
      kit.tube(0.13, 0.1, 0.3, 0.34, 0.06, 1.05, '#c9a070', 9);
      [[0, 0.05], [0.05, -0.03], [-0.05, -0.02]].forEach(([a, b]) => kit.beam([0.34 + a, 0.2, 1.05 + b], [0.34 + a * 2.4, 0.66, 1.05 + b * 2], 0.055, '#dba050'));
    },
  },
  fishmonger: {
    awning: '#3f7fb5', board: '#234a6b',
    mark(kit, x, y, z) { fishOn(kit, x, y, z, '#c9dbe6', 1.15); },
    show(kit) {
      kit.box(1.24, 0.34, 0.5, -0.42, 0.06, 0.94, '#7fa6bf');
      kit.box(1.3, 0.07, 0.56, -0.42, 0.4, 0.94, '#eef6fa');
      ['#8fa6b8', '#c96f5a', '#6f8fa6', '#d9a08a', '#8fa6b8'].forEach((color, i) => fishOn(kit, -0.9 + i * 0.25, 0.51, 0.94 + (i % 2) * 0.1 - 0.05, color, 1, 1.2));
      kit.tube(0.14, 0.12, 0.24, 0.42, 0.06, 1.02, '#4a7a9a', 9);
      kit.tube(0.12, 0.12, 0.02, 0.42, 0.29, 1.02, '#a8d4e6', 9);
    },
  },
  butcher: {
    awning: '#b8443a', board: '#7a2a26',
    mark(kit, x, y, z) { kit.add(new THREE.SphereGeometry(0.1, 8, 6).scale(1.2, 0.9, 0.5), '#d96a5a', x, y, z); kit.beam([x + 0.08, y, z], [x + 0.21, y + 0.05, z], 0.035, '#f3efe4'); kit.ball(0.03, x + 0.22, y + 0.055, z, '#f3efe4', 5); },
    show(kit) {
      [-1.0, 0.1].forEach((x) => kit.box(0.05, 0.98, 0.05, x, 0.06, 0.86, '#6b4c34'));
      kit.box(1.16, 0.05, 0.05, -0.45, 1, 0.86, '#6b4c34');
      ['#c9584a', '#a8433a', '#d97a5a', '#b5503f'].forEach((color, i) => {
        const x = -0.86 + i * 0.27;
        kit.box(0.015, 0.12, 0.015, x, 0.88, 0.86, '#8f969c');
        kit.add(new THREE.SphereGeometry(0.1, 7, 6).scale(0.85, 1.7, 0.8), color, x, 0.7, 0.86);
        kit.tube(0.02, 0.02, 0.08, x, 0.47, 0.86, '#f3efe4', 5);
      });
      kit.tube(0.2, 0.2, 0.34, 0.4, 0.06, 1, '#c9a070', 10);
      kit.box(0.2, 0.05, 0.13, 0.4, 0.41, 1, '#d96a5a');
    },
  },
  florist: {
    awning: '#e08fa8', board: '#7a4a68',
    mark(kit, x, y, z) { around(6, (a) => kit.ball(0.05, x + cos(a) * 0.075, y + sin(a) * 0.075, z, '#f3a6bf', 6)); kit.ball(0.045, x, y, z + 0.03, '#f0c65c', 6); },
    show(kit) {
      [[-0.92, 0.9, '#e0483a'], [-0.6, 0.84, '#f3efe4'], [-0.28, 0.9, '#f0c65c'], [0.06, 0.84, '#b07fd0'], [-0.76, 1.14, '#f08fb0'], [-0.1, 1.14, '#f0a02e']].forEach(([x, z, color], i) => {
        kit.tube(0.12, 0.09, 0.22, x, 0.06, z, i % 2 ? '#8f969c' : '#c9d6dc', 8);
        around(5, (a) => {
          kit.beam([x, 0.24, z], [x + cos(a) * 0.09, 0.5, z + sin(a) * 0.09], 0.018, '#4f8f4a');
          kit.ball(0.05, x + cos(a) * 0.1, 0.52 + (i % 3) * 0.02, z + sin(a) * 0.1, color, 5);
        });
        kit.ball(0.06, x, 0.6, z, color, 6);
      });
    },
  },
  tailor: {
    awning: '#6a5fa8', board: '#3a3560',
    mark(kit, x, y, z) { kit.box(0.14, 0.18, 0.04, x, y - 0.1, z, '#f3efe4'); [-1, 1].forEach((s) => kit.beam([x + s * 0.05, y + 0.06, z], [x + s * 0.14, y - 0.02, z], 0.06, '#f3efe4')); kit.box(0.05, 0.03, 0.05, x, y + 0.055, z, '#3a3560'); },
    show(kit, { cloth }) {
      [[-0.84, cloth[0], cloth[1]], [-0.42, cloth[1], cloth[2]], [0, cloth[2], cloth[0]]].forEach(([x, coat, trim], i) => {
        kit.tube(0.1, 0.13, 0.03, x, 0.06, 0.96, '#4a5360', 8);
        kit.tube(0.02, 0.02, 0.4, x, 0.06, 0.96, '#8f969c', 5);
        kit.tube(0.09, i % 2 ? 0.2 : 0.15, 0.36, x, 0.32, 0.96, coat, 9);
        kit.tube(0.1, 0.09, 0.24, x, 0.66, 0.96, i % 2 ? coat : trim, 9);
        kit.tube(0.102, 0.102, 0.05, x, 0.65, 0.96, trim, 9);
        kit.ball(0.035, x, 0.93, 0.96, '#c9a070', 6);
      });
      kit.box(0.34, 0.3, 0.26, 0.42, 0.06, 0.98, '#6b4c34');
      cloth.forEach((color, i) => kit.add(new THREE.CylinderGeometry(0.05, 0.05, 0.32, 8).rotateZ(PI / 2), color, 0.42, 0.42, 0.9 + i * 0.09));
    },
  },
  jeweler: {
    awning: '#2f5f6f', board: '#1f2a3a',
    mark(kit, x, y, z) { gemAt(kit, x, y, z, 0.13, '#9fe0ea'); gemAt(kit, x - 0.2, y - 0.03, z, 0.06, GOLD); gemAt(kit, x + 0.2, y - 0.03, z, 0.06, GOLD); },
    show(kit) {
      kit.box(1.16, 0.4, 0.34, -0.42, 0.06, 0.88, '#4a2f38');
      kit.box(1.1, 0.03, 0.3, -0.42, 0.46, 0.88, '#8a2f4a');
      ['#e0483a', '#5fb88a', GOLD, '#6fa6e0', '#e9eef4', '#b07fd0'].forEach((color, i) => {
        kit.box(0.1, 0.05, 0.1, -0.84 + i * 0.17, 0.48, 0.88, '#2b2f38');
        gemAt(kit, -0.84 + i * 0.17, 0.58, 0.88, 0.055, color);
      });
      kit.box(0.5, 0.02, 0.62, 0.62, 0.075, 0.95, '#b8332b');
      [0.34, 0.9].forEach((x) => { kit.tube(0.02, 0.04, 0.42, x, 0.08, 1.18, GOLD, 6); kit.ball(0.04, x, 0.52, 1.18, GOLD, 6); });
    },
  },
};
const STORE_KINDS = Object.keys(STORE_LOOKS);

// 가게 한 채. grown: 3층으로 키운 가게인지
function storeOf(kit, land, kind, grown) {
  const { wall, beam, base, door, cloth, stone } = STYLES[land];
  const { awning, board, mark, show } = STORE_LOOKS[kind];
  const [w, d, z, low, floors, high] = [2.2, 1.72, -0.34, 1.86, grown ? 2 : 0, 0.92];
  const face = z + d / 2;
  const top = low + floors * high + 0.06;
  kit.box(w + 0.14, 0.5, 2.5, 0, -0.42, 0.02, base);
  kit.box(w, top - 0.06, d, 0, 0.06, z, wall);
  // 진열창과 문
  kit.box(w, 1.3, 0.08, 0, 0.06, face + 0.02, beam);
  kit.box(1.24, 0.24, 0.08, -0.4, 0.08, face + 0.06, door);
  [-0.71, -0.09].forEach((x) => kit.box(0.58, 0.78, 0.04, x, 0.36, face + 0.05, LAMP));
  doorBy(kit, 0.66, 0.07, face + 0.09, 0.5, 0.96, door, beam);
  // 줄무늬 차양
  for (let i = 0; i < 7; i += 1) {
    const [at, color] = [((i + 0.5) / 7 - 0.5) * (w + 0.06), i % 2 ? '#fbf8f0' : awning];
    kit.within([at, 1.29, face + 0.33], 0, 1, () => kit.add(new THREE.BoxGeometry(w / 7 + 0.012, 0.04, 0.66).rotateX(0.4), color));
    kit.box(w / 7 - 0.015, 0.1, 0.03, at, 1.05, face + 0.63, color);
  }
  // 간판: 가운데에 그림, 양옆에 글자처럼 빛나는 조각
  kit.box(w - 0.08, 0.38, 0.1, 0, 1.46, face + 0.04, toneOf(board, 0.1));
  kit.box(w - 0.18, 0.28, 0.06, 0, 1.51, face + 0.08, board);
  mark(kit, 0, 1.655, face + 0.15);
  [-1, 1].forEach((s) => [0.42, 0.6, 0.78].forEach((x, i) => {
    kit.box(0.11, 0.03, 0.02, s * x, 1.71, face + 0.12, LAMP);
    kit.box(0.03, 0.14, 0.02, s * x + (i % 2 ? 0.03 : -0.03), 1.58, face + 0.12, LAMP);
    kit.box(0.11, 0.03, 0.02, s * x, 1.6, face + 0.12, LAMP);
  }));
  show(kit, STYLES[land]);
  // 뒤와 옆의 창
  const rows = [0.7, ...(grown ? [low + 0.24, low + high + 0.24] : [])];
  rows.forEach((y, row) => {
    [-0.55, 0.55].forEach((x) => windowAt(kit, x, y, z - d / 2 - 0.01, 0.4, 0.5, beam, PI));
    [-1, 1].forEach((s) => windowAt(kit, s * (w / 2 + 0.01), y, z, 0.4, 0.5, beam, (s * PI) / 2));
    if (row) [-0.72, 0, 0.72].forEach((x) => windowAt(kit, x, y, face + 0.01, 0.44, 0.56, beam));
  });
  if (grown) {
    [0, 1].forEach((i) => kit.box(w + 0.08, 0.07, d + 0.08, 0, low + i * high, z, stone));
    balconyOf(kit, 0, low + 0.12, face, 0.8, 0.26, beam, beam, 3);
    // 세로로 긴 간판
    kit.box(0.09, 1.5, 0.42, w / 2 - 0.06, low + 0.14, face + 0.26, board);
    [-1, 1].forEach((s) => [0, 1, 2, 3].forEach((i) => {
      kit.box(0.02, 0.2, 0.05, w / 2 - 0.06 + s * 0.05, low + 0.26 + i * 0.35, face + 0.18, LAMP);
      kit.box(0.02, 0.05, 0.24, w / 2 - 0.06 + s * 0.05, low + 0.3 + i * 0.35 + (i % 2) * 0.08, face + 0.28, LAMP);
    }));
    kit.box(0.5, 0.26, 0.4, -0.5, low + high + 0.1, z - d / 2 - 0.18, '#c3ccd6'); // 뒤쪽의 바람 기계
  }
  kit.within([0, 0, z], 0, 1, () => roofBy(kit, land, w + 0.3, d + 0.44, 0.74, top, [w, d - 0.08, top - 0.08]));
  if (cloth && !grown) kit.beam([-w / 2 + 0.1, 1.9, face + 0.06], [-w / 2 + 0.1, 1.9, face + 0.5], 0.03, beam);
}

/* ---------- 백화점 ---------- */

// 아래층에 늘어선 진열창. n: 몇 칸인지, skip: 가운데에 문이 있어서 비워두는 반너비
function showcases(kit, w, z, n, frame, { h = 0.66, y = 0.14, skip = 0, turn = 0, x = 0 } = {}) {
  kit.within([x, 0, z], turn, 1, () => {
    for (let i = 0; i < n; i += 1) {
      const at = ((i + 0.5) / n - 0.5) * w;
      if (Math.abs(at) < skip) continue;
      kit.box(w / n - 0.06, h + 0.1, 0.05, at, y - 0.05, 0, frame);
      kit.box(w / n - 0.16, h, 0.03, at, y, 0.025, LAMP);
      kit.tube(0.035, 0.07, 0.3, at, y + 0.04, 0.05, ['#c8443a', '#3f6fae', '#f0c65c', '#5f9a6a'][i % 4], 6);
      kit.ball(0.035, at, y + 0.4, 0.05, '#e0b08a', 5);
    }
  });
}
// 유리문 두 짝과 돌출된 차양
function mallDoor(kit, z, w, frame, roof, h = 0.86) {
  kit.box(w + 0.16, h + 0.1, 0.07, 0, 0.06, z, frame);
  [-1, 1].forEach((s) => kit.box(w / 2 - 0.05, h, 0.05, s * (w / 4), 0.06, z + 0.03, LAMP));
  kit.box(w + 0.6, 0.07, 0.62, 0, h + 0.2, z + 0.28, roof);
  kit.box(w + 0.6, 0.1, 0.03, 0, h + 0.2, z + 0.59, GOLD);
}
// 지붕선을 따라 켜진 알전구들
const bulbsOn = (kit, a, b, n) => { for (let i = 0; i <= n; i += 1) kit.ball(0.03, ...a.map((v, axis) => mix(v, b[axis], i / n)), LAMP, 4); };
// 시계. turn: 어느 쪽을 보는지
const clockAt = (kit, x, y, z, r, turn = 0, rim = GOLD) => kit.within([x, y, z], turn, 1, () => {
  kit.add(new THREE.CylinderGeometry(r, r, 0.04, 16).rotateX(PI / 2), rim);
  kit.add(new THREE.CylinderGeometry(r * 0.84, r * 0.84, 0.05, 16).rotateX(PI / 2), LAMP);
  kit.beam([0, 0, 0.03], [0, r * 0.62, 0.03], r * 0.13, '#2b2f38');
  kit.beam([0, 0, 0.03], [r * 0.42, r * 0.2, 0.03], r * 0.13, '#2b2f38');
});
// 매끈한 돔. ribs: 살의 색
const domeOn = (kit, x, y, z, r, color, { tall = 1, tip = GOLD, ribs = '', n = 8 } = {}) => {
  kit.add(new THREE.SphereGeometry(r, 18, 8, 0, PI * 2, 0, PI / 2).scale(1, tall, 1), color, x, y, z);
  if (ribs) around(n, (a) => { for (let i = 0; i < 4; i += 1) { const [p, q] = [i, i + 1].map((k) => (k / 4) * PI * 0.48); kit.beam([x + cos(a) * cos(p) * r * 1.01, y + sin(p) * r * tall * 1.01, z + sin(a) * cos(p) * r * 1.01], [x + cos(a) * cos(q) * r * 1.01, y + sin(q) * r * tall * 1.01, z + sin(a) * cos(q) * r * 1.01], 0.035, ribs); } });
  kit.tube(0.01, 0.04, 0.24, x, y + r * tall - 0.02, z, tip, 6);
};
// 하늘에 띄운 광고 풍선
function adBalloon(kit, x, y, z, high, colors) {
  kit.beam([x, y, z], [x + 0.3, y + high, z], 0.012, '#e6d3a4');
  kit.ball(0.34, x + 0.32, y + high + 0.3, z, colors[0], 12);
  kit.tube(0.35, 0.35, 0.07, x + 0.32, y + high + 0.27, z, colors[1], 14);
  [0, 1, 2, 3].forEach((i) => kit.box(0.2, 0.2, 0.015, x + 0.24 - i * 0.03, y + high - 0.3 - i * 0.26, z, i % 2 ? '#fbf8f0' : colors[0]));
}

// 처음 짓는 백화점: 나라의 색을 입은 3층 건물에 옥상 간판과 광고 풍선
function mallOf(kit, land) {
  const { wall, beam, base, cloth, stone } = STYLES[land];
  const [w, d, h, z] = [4.6, 2.9, 3.05, -0.5];
  const face = z + d / 2;
  slab(kit, 5.3, 0.05, 4.5, 0, 0, 0.1, base);
  massOf(kit, { w, d, h, z, wall, trim: beam, rows: 3, cols: 7, ends: 4, win: [0.34, 0.5], pier: toneOf(wall, -0.05), foot: stone, skip: 9 });
  kit.box(w + 0.02, 0.92, 0.1, 0, 0.06, face + 0.01, toneOf(beam, -0.02));
  showcases(kit, w - 0.1, face + 0.07, 7, GOLD, { skip: 0.5 });
  mallDoor(kit, face + 0.08, 0.96, GOLD, cloth[0]);
  for (let i = 0; i < 8; i += 1) {
    const at = (i < 4 ? -1 : 1) * (0.98 + (i % 4) * 0.42);
    kit.within([at, 1.06, face + 0.22], 0, 1, () => kit.add(new THREE.BoxGeometry(0.4, 0.035, 0.42).rotateX(0.42), i % 2 ? '#fbf8f0' : cloth[0]));
  }
  [-1.95, 1.95].forEach((x, i) => { kit.box(0.46, 1.7, 0.04, x, 1.24, face + 0.1, cloth[(i + 1) % 3]); [0, 1, 2].forEach((k) => kit.box(0.24, 0.24, 0.02, x, 1.42 + k * 0.48, face + 0.13, i ? cloth[0] : '#fbf8f0')); });
  railOf(kit, w + 0.06, d + 0.06, 0.24, 0, h + 0.08, z, stone, 0.3);
  // 옥상 간판
  [-1.1, 0, 1.1].forEach((x) => kit.beam([x, h + 0.05, face - 0.7], [x, h + 0.9, face - 0.35], 0.05, '#5a6470'));
  kit.box(2.7, 0.62, 0.08, 0, h + 0.36, face - 0.3, cloth[0]);
  [-0.95, -0.32, 0.32, 0.95].forEach((x, i) => {
    kit.box(0.34, 0.07, 0.03, x, h + 0.76, face - 0.25, LAMP);
    kit.box(0.07, 0.4, 0.03, x + (i % 2 ? 0.1 : -0.1), h + 0.46, face - 0.25, LAMP);
    kit.box(0.34, 0.07, 0.03, x, h + 0.5 + (i % 3) * 0.06, face - 0.25, LAMP);
  });
  kit.box(0.9, 0.5, 0.8, -1.4, h + 0.05, z - 0.6, wall);
  adBalloon(kit, 1.5, h + 0.05, z - 0.5, 2.1, cloth);
  [-2.3, 2.3].forEach((x) => { treeOf(kit, x, 1.75, 0.95); kit.box(0.44, 0.16, 0.44, x, 0.03, 1.75, stone); });
}

const GRAND_MALLS = {
  // 종로의 화신백화점: 모서리가 둥근 6층 건물과 옥상의 전광 뉴스판
  대한민국(kit) {
    const [wall, trim, band] = ['#d8cdb8', '#8d8577', '#b9ad98'];
    slab(kit, 5.6, 0.05, 4.6, 0, 0, 0, '#c9c2b2');
    massOf(kit, { w: 4.4, d: 2.8, h: 4.5, x: 0.3, z: -0.55, wall, trim: band, rows: 6, cols: 9, ends: 5, win: [0.28, 0.4], foot: trim, skip: 9, eave: 0.12 });
    kit.box(4.4, 0.72, 0.08, 0.3, 0.06, 0.87, '#4a4238');
    showcases(kit, 3.4, 0.92, 6, '#b9a27a', { x: 0.8, h: 0.52 });
    // 둥근 모서리
    kit.tube(1.02, 1.02, 4.9, -1.9, 0.05, 0.05, wall, 28);
    for (let row = 0; row < 6; row += 1) {
      kit.tube(1.045, 1.045, 0.07, -1.9, 0.76 + row * 0.75, 0.05, band, 28);
      if (row) for (let i = 0; i < 9; i += 1) { const a = 0.25 + i * 0.4; kit.within([-1.9, 0.98 + (row - 1) * 0.75, 0.05], a - PI / 2 - 0.35, 1, () => { kit.box(0.28, 0.44, 0.04, 0, 0, 1.01, trim); kit.box(0.22, 0.38, 0.04, 0, 0.03, 1.02, scatter(i + row * 3) > 0.35 ? LAMP : DIM); }); }
    }
    kit.within([-1.9, 0, 0.05], -0.5, 1, () => { mallDoor(kit, 1.02, 0.7, GOLD, '#4a4238', 0.56); });
    kit.tube(1.12, 1.12, 0.1, -1.9, 4.92, 0.05, trim, 28);
    kit.tube(0.5, 0.56, 0.5, -1.9, 5, 0.05, wall, 18);
    kit.tube(0.62, 0.62, 0.08, -1.9, 5.5, 0.05, trim, 18);
    kit.tube(0.02, 0.05, 0.9, -1.9, 5.56, 0.05, '#dfe3e6', 6);
    // 전광 뉴스판
    [-0.7, 0.5, 1.7].forEach((x) => kit.beam([x, 4.5, -0.3], [x, 5.4, 0.1], 0.06, '#5a6470'));
    kit.box(3.1, 0.6, 0.12, 0.55, 4.86, 0.18, '#1f2229');
    for (let i = 0; i < 9; i += 1) { kit.box(0.2, 0.05, 0.02, -0.75 + i * 0.33, 5.26, 0.25, LAMP); kit.box(0.05, 0.3, 0.02, -0.75 + i * 0.33 + (i % 3 - 1) * 0.06, 4.98, 0.25, LAMP); if (i % 2) kit.box(0.2, 0.05, 0.02, -0.75 + i * 0.33, 5.06, 0.25, LAMP); }
    adBalloon(kit, 1.9, 4.5, -1.2, 1.3, ['#c8443a', '#3f6fae']);
  },
  // 긴자 네거리의 시계탑
  일본(kit) {
    const [wall, trim] = ['#dcd2bd', '#b5aa92'];
    slab(kit, 5.4, 0.05, 4.6, 0, 0, 0, '#a9a6a0');
    [-1, 1].forEach((s) => kit.within([s * 1.28, 0, -0.62], s * 0.42, 1, () => {
      massOf(kit, { w: 2.5, d: 2.3, h: 3.6, wall, trim, rows: 4, cols: 5, ends: 4, win: [0.26, 0.46], arch: 'low', pier: toneOf(wall, 0.03), foot: trim, eave: 0.18 });
      kit.box(2.5, 0.2, 2.3, 0, 3.7, 0, wall);
    }));
    kit.tube(1.24, 1.24, 3.86, 0, 0.05, 0.1, wall, 28);
    for (let i = 0; i < 7; i += 1) kit.within([0, 0, 0.1], (i - 3) * 0.36, 1, () => {
      paneOf(kit, 0, 0.14, 1.24, 0.34, 0.6, GOLD, { arch: true });
      [1.2, 2.1, 2.95].forEach((y) => paneOf(kit, 0, y, 1.24, 0.26, 0.5, trim, { arch: y < 1.3 }));
      kit.box(0.08, 2.7, 0.08, 0.225, 1, 1.23, toneOf(wall, 0.04));
    });
    [0.98, 3.72].forEach((y) => kit.tube(1.36, 1.36, 0.1, 0, y, 0.1, trim, 28));
    kit.tube(1.1, 1.24, 0.24, 0, 3.86, 0.1, wall, 24);
    // 시계탑
    kit.box(0.94, 1.1, 0.94, 0, 4.06, 0.1, wall);
    kit.box(1.06, 0.1, 1.06, 0, 5.14, 0.1, trim);
    [0, 1, 2, 3].forEach((i) => kit.within([0, 4.6, 0.1], (i * PI) / 2, 1, () => { clockAt(kit, 0, 0, 0.49, 0.34); [-1, 1].forEach((s) => kit.tube(0.05, 0.05, 0.96, s * 0.44, -0.5, 0.46, toneOf(wall, 0.05), 8)); }));
    domeOn(kit, 0, 5.22, 0.1, 0.42, '#7a8f8a', { tall: 0.8, tip: GOLD });
    treeOf(kit, -2.2, 1.75, 0.95, '#7fa04a'); treeOf(kit, 2.2, 1.75, 0.95, '#7fa04a');
  },
  // 상하이 난징로의 융안백화점: 모서리에 층층이 선 누각
  중국(kit) {
    const [wall, trim, red] = ['#ece2cc', '#b9ab94', '#b8332b'];
    slab(kit, 5.6, 0.05, 4.6, 0, 0, 0, '#bfb8aa');
    massOf(kit, { w: 4.9, d: 3, h: 4, z: -0.55, wall, trim, rows: 5, cols: 9, ends: 5, win: [0.28, 0.44], arch: 'low', pier: toneOf(wall, 0.03), foot: trim, skip: 0.7, eave: 0.2 });
    mallDoor(kit, 0.97, 1.1, GOLD, red, 0.72);
    [-1.6, 1.6].forEach((x) => [1.74, 2.54].forEach((y) => { balconyOf(kit, x, y, 0.95, 1.1, 0.26, trim, '#4a5360', 5); }));
    railOf(kit, 4.96, 3.06, 0.26, 0, 4.06, -0.55, trim, 0.32);
    // 기운각: 기둥으로 두른 누각을 세 층 얹는다
    [[0.74, 4.05, 0.86], [0.56, 5.05, 0.76], [0.4, 5.93, 0.6]].forEach(([r, y, h], i) => {
      kit.tube(r * 0.7, r * 0.7, h, -1.55, y, 0.1, wall, 12);
      around(8, (a) => { kit.tube(0.045, 0.05, h, -1.55 + cos(a) * r * 0.92, y, 0.1 + sin(a) * r * 0.92, '#fbf8f0', 6); });
      around(4, (a) => kit.within([-1.55, y + 0.14, 0.1], a + PI / 4, 1, () => kit.box(r * 0.5, h * 0.6, 0.03, 0, 0, r * 0.7, LAMP)));
      kit.tube(r + 0.1, r + 0.1, 0.09, -1.55, y + h, 0.1, trim, 16);
      if (i < 2) kit.tube(r * 0.9, r, 0.06, -1.55, y + h + 0.08, 0.1, wall, 16);
    });
    domeOn(kit, -1.55, 6.6, 0.1, 0.36, '#4f8f7a', { tall: 1.1 });
    kit.box(0.42, 2.3, 0.1, 2.2, 1.3, 1.05, red);
    [0, 1, 2, 3].forEach((i) => { kit.box(0.26, 0.06, 0.02, 2.2, 3.28 - i * 0.55, 1.11, LAMP); kit.box(0.06, 0.3, 0.02, 2.2 + (i % 2 ? 0.07 : -0.07), 3 - i * 0.55, 1.11, LAMP); kit.box(0.26, 0.06, 0.02, 2.2, 3.06 - i * 0.55, 1.11, LAMP); });
    [-0.9, 0.9].forEach((x) => { kit.beam([x, 1, 1.1], [x, 1, 1.5], 0.03, INKY); kit.add(new THREE.SphereGeometry(0.15, 10, 7).scale(1, 0.8, 1), '#e0483a', x, 0.8, 1.46); kit.tube(0.05, 0.05, 0.04, x, 0.9, 1.46, GOLD, 8); });
  },
  // 타슈켄트의 춤 백화점: 햇빛을 거르는 흰 격자벽과 푸른 모자이크
  우즈베키스탄(kit) {
    const [white, blue, glass] = ['#f1ede2', '#2f8fae', '#6fa6b8'];
    slab(kit, 5.8, 0.05, 4.7, 0, 0, 0, '#d9cdb4');
    stairOf(kit, 4.2, 3, 0.07, 0.14, 0, 0.03, 1.5, '#cfc4ae');
    kit.box(5.1, 0.86, 2.9, 0, 0.05, -0.35, '#c9d6d8');
    showcases(kit, 4.9, 1.12, 9, white, { skip: 0.4 });
    mallDoor(kit, 1.12, 0.9, white, blue, 0.7);
    kit.box(5.3, 2.5, 3.1, 0, 0.98, -0.35, glass);
    kit.box(5.4, 0.16, 3.24, 0, 0.92, -0.35, white);
    kit.box(5.4, 0.3, 3.24, 0, 3.42, -0.35, white);
    // 마름모 격자
    [[5.3, 1.21, 0, 13], [5.3, -1.91, PI, 13], [3.1, 2.66, PI / 2, 8], [3.1, 2.66, -PI / 2, 8]].forEach(([wide, at, turn, n], side) => kit.within([0, 0, side < 2 ? 0 : -0.35], side < 2 ? 0 : turn, 1, () => {
      const [z, s] = side < 2 ? [at, turn ? -1 : 1] : [at, 1];
      for (let i = 0; i < n; i += 1) {
        const [a, b] = [(i / n - 0.5) * wide, ((i + 1) / n - 0.5) * wide];
        [1.08, 1.86, 2.64].forEach((y) => { kit.beam([a, y, z + s * 0.02], [b, y + 0.78, z + s * 0.02], 0.05, white); kit.beam([b, y, z + s * 0.02], [a, y + 0.78, z + s * 0.02], 0.05, white); });
      }
      for (let i = 0; i <= n; i += 1) kit.box(0.05, 2.34, 0.09, (i / n - 0.5) * wide, 1.08, z, white);
    }));
    for (let i = 0; i < 16; i += 1) { kit.box(0.24, 0.2, 0.04, -2.48 + i * 0.33, 3.47, 1.29, i % 2 ? blue : '#e8b94a'); }
    kit.box(1.9, 0.5, 0.1, 0, 3.72, 0.7, blue);
    [-0.6, 0, 0.6].forEach((x) => { kit.box(0.34, 0.07, 0.03, x, 4.06, 0.77, LAMP); kit.box(0.07, 0.3, 0.03, x, 3.78, 0.77, LAMP); });
    sprayOf(kit, -2.1, 1.85, 0.34, white); sprayOf(kit, 2.1, 1.85, 0.34, white);
  },
  // 뭄바이의 크로퍼드 마켓: 알록달록한 아치와 시계탑
  인도(kit) {
    const [wall, red, roof] = ['#d9b98a', '#a8503c', '#8f4a38'];
    slab(kit, 5.6, 0.05, 4.6, 0, 0, 0, '#cfc4b0');
    kit.box(5, 1.7, 2.7, 0, 0.05, -0.55, wall);
    for (let i = 0; i < 7; i += 1) {
      const x = -2.1 + i * 0.7;
      if (Math.abs(x) < 0.1) continue;
      paneOf(kit, x, 0.16, 0.82, 0.42, 0.62, red, { arch: true });
      paneOf(kit, x, 0.16, -1.92, 0.42, 0.62, red, { arch: true, turn: PI });
      around(5, (a, k) => { const t = (k / 4) * PI; kit.box(0.09, 0.09, 0.05, x + cos(t) * 0.31, 0.76 + sin(t) * 0.31, 0.86, k % 2 ? '#e9dcc0' : red); });
    }
    kit.box(5.1, 0.1, 2.8, 0, 1.72, -0.55, red);
    kit.within([0, 1.8, -0.55], PI / 2, 1, () => prism(kit, [[1.5, 0], [0, 1], [-1.5, 0]], 2.62, (i) => (i === 0 || i === 1 ? roof : wall)));
    [-1.7, 1.7].forEach((x) => { kit.box(0.9, 1.9, 0.5, x, 0.05, 0.75, wall); peakOn(kit, 1.1, 0.7, 0.6, x, 1.95, 0.75, wall, roof); paneOf(kit, x, 1.05, 1.02, 0.36, 0.4, red, { arch: true }); paneOf(kit, x, 0.16, 1.02, 0.44, 0.52, red, { arch: true }); });
    kit.box(1.1, 0.34, 0.8, 0, 2.7, -0.55, '#e9dcc0'); around(4, (a, i) => kit.within([0, 2.74, -0.55], (i * PI) / 2, 1, () => [-0.28, 0, 0.28].forEach((x) => kit.box(0.18, 0.2, 0.02, x, 0, i % 2 ? 0.56 : 0.41, LAMP))));
    peakOn(kit, 1, 0.42, 1.3, 0, 3.02, -0.55, wall, roof);
    // 시계탑
    kit.box(0.98, 3.1, 0.98, 0, 0.05, 0.85, wall);
    kit.box(1.08, 0.1, 1.08, 0, 1.7, 0.85, red); kit.box(1.1, 0.12, 1.1, 0, 3.12, 0.85, red);
    kit.box(0.62, 0.9, 0.06, 0, 0.06, 1.35, red); kit.box(0.5, 0.82, 0.04, 0, 0.06, 1.38, LAMP);
    [0, 1, 2, 3].forEach((i) => kit.within([0, 0, 0.85], (i * PI) / 2, 1, () => { clockAt(kit, 0, 2.62, 0.5, 0.3, 0, red); paneOf(kit, 0, 1.84, 0.5, 0.24, 0.32, red, { arch: true }); }));
    kit.tube(0.02, 0.86, 1.2, 0, 3.22, 0.85, roof, 4, PI / 4);
    kit.tube(0.012, 0.03, 0.4, 0, 4.36, 0.85, GOLD, 5);
    [[-2.3, 1.5, '#e8862e'], [2.3, 1.5, '#c8328a']].forEach(([x, z, color]) => stallOf(kit, x, z, 0, [color, '#fbf8f0'], ['#e0a02e', '#7fb84a', '#e0483a'], { wide: 0.86 }));
  },
  // 카이로의 오마르 에펜디: 모서리 탑이 유리 지구본을 이고 있다
  이집트(kit) {
    const [wall, trim] = ['#e6cfa8', '#c9a578'];
    slab(kit, 5.5, 0.05, 4.6, 0, 0, 0, '#cdb48a');
    massOf(kit, { w: 4.8, d: 2.9, h: 4.1, z: -0.55, wall, trim, rows: 5, cols: 8, ends: 5, win: [0.32, 0.46], arch: true, pier: toneOf(wall, 0.04), foot: trim, skip: 0.6, eave: 0.22 });
    mallDoor(kit, 0.92, 1, GOLD, '#2f8f8a', 0.66);
    for (let i = 0; i < 8; i += 1) { const x = -2.06 + i * 0.59; if (i % 2) balconyOf(kit, x, 1.72, 0.9, 0.5, 0.22, trim, '#4a4238', 3); }
    around(10, (a, i) => { const x = -2.1 + (i % 10) * 0.467; kit.tube(0.04, 0.09, 0.22, x, 4.16, 0.86, trim, 6); kit.ball(0.06, x, 4.42, 0.86, trim, 6); });
    // 앞 모서리의 탑과 지구본
    kit.tube(0.82, 0.82, 4.6, 1.95, 0.05, 0.5, wall, 20);
    [0.86, 1.68, 2.5, 3.32, 4.14].forEach((y) => kit.tube(0.87, 0.87, 0.07, 1.95, y, 0.5, trim, 20));
    [0, 1, 2, 3, 4].forEach((row) => [-0.5, 0.15, 0.8, 1.45].forEach((a) => kit.within([1.95, 0.2 + row * 0.82, 0.5], a, 1, () => paneOf(kit, 0, 0, 0.82, 0.3, 0.38, trim, { arch: true }))));
    kit.tube(0.96, 0.9, 0.16, 1.95, 4.65, 0.5, trim, 20);
    around(8, (a) => kit.tube(0.05, 0.06, 0.62, 1.95 + cos(a) * 0.62, 4.8, 0.5 + sin(a) * 0.62, '#fbf3df', 6));
    kit.tube(0.42, 0.42, 0.62, 1.95, 4.8, 0.5, LAMP, 12);
    kit.tube(0.74, 0.74, 0.1, 1.95, 5.42, 0.5, trim, 18);
    around(6, (a) => kit.beam([1.95 + cos(a) * 0.5, 5.5, 0.5 + sin(a) * 0.5], [1.95 + cos(a) * 0.3, 5.86, 0.5 + sin(a) * 0.3], 0.06, trim));
    kit.ball(0.46, 1.95, 6.2, 0.5, (x, y) => (Math.abs(((Math.atan2(y, x) * 3) % 1)) > 0.5 ? '#7fc0d8' : '#9fd4e6'), 14);
    kit.tube(0.48, 0.48, 0.05, 1.95, 6.18, 0.5, GOLD, 18);
    kit.add(new THREE.TorusGeometry(0.48, 0.022, 5, 24), GOLD, 1.95, 6.2, 0.5);
    [-2.3, 2.45].forEach((x) => { kit.tube(0.05, 0.08, 1.3, x, 0, 1.85, '#8a6a45', 7); around(7, (a) => kit.beam([x, 1.3, 1.85], [x + cos(a) * 0.42, 1.24, 1.85 + sin(a) * 0.42], 0.06, '#5f8f4a')); });
  },
  // 파리 오스만 대로: 두 모서리의 푸른 돔과 한가운데의 유리 돔
  프랑스(kit) {
    const [wall, trim, slate, teal] = ['#efe3cb', '#cbbd9f', '#5a6480', '#4f8f8f'];
    slab(kit, 5.6, 0.05, 4.6, 0, 0, 0, '#b9b4a6');
    massOf(kit, { w: 4.7, d: 2.9, h: 3.2, z: -0.5, wall, trim, rows: 4, cols: 9, ends: 5, win: [0.28, 0.46], arch: 'low', pier: toneOf(wall, 0.03), foot: trim, skip: 0.6, eave: 0.2 });
    mansard(kit, 4.6, 2.8, 0.62, 0, 3.3, -0.5, slate, trim, 7);
    mallDoor(kit, 0.97, 1, GOLD, '#3f5f9a', 0.62);
    [-2.05, 2.05].forEach((x) => {
      kit.tube(0.72, 0.72, 3.9, x, 0.05, 0.42, wall, 18);
      [0.82, 1.62, 2.42, 3.3, 3.86].forEach((y) => kit.tube(0.78, 0.78, 0.07, x, y, 0.42, trim, 18));
      [0, 1, 2, 3].forEach((row) => [-0.55, 0, 0.55].forEach((a) => kit.within([x, 0.2 + row * 0.8, 0.42], a + (x < 0 ? -0.4 : 0.4), 1, () => paneOf(kit, 0, 0, 0.72, 0.28, 0.36, trim, { arch: true }))));
      domeOn(kit, x, 3.93, 0.42, 0.66, teal, { tall: 1.35, ribs: GOLD });
      kit.tube(0.13, 0.15, 0.24, x, 4.8, 0.42, wall, 8); domeOn(kit, x, 5.04, 0.42, 0.14, teal, { tall: 1.2 });
    });
    // 색유리 돔
    kit.tube(1.18, 1.22, 0.36, 0, 3.86, -0.5, trim, 24);
    kit.add(new THREE.SphereGeometry(1.1, 20, 7, 0, PI * 2, 0, PI / 2).scale(1, 0.86, 1), (x, y, z) => { const k = Math.floor(((Math.atan2(z, x) + PI) / (PI * 2)) * 10); return y < 0.3 ? ['#e8a86a', '#7fb8c9'][k % 2] : (y > 0.72 && '#f0d98a') || LAMP; }, 0, 4.2, -0.5);
    around(10, (a) => { for (let i = 0; i < 4; i += 1) { const [p, q] = [i, i + 1].map((k) => (k / 4) * PI * 0.5); kit.beam([cos(a) * cos(p) * 1.11, 4.2 + sin(p) * 0.95, -0.5 + sin(a) * cos(p) * 1.11], [cos(a) * cos(q) * 1.11, 4.2 + sin(q) * 0.95, -0.5 + sin(a) * cos(q) * 1.11], 0.045, '#8a6a3a'); } });
    kit.tube(0.02, 0.05, 0.5, 0, 5.12, -0.5, GOLD, 6);
    [-1, 1].forEach((s) => treeOf(kit, s * 1.5, 1.85, 0.95));
  },
  // 리마 광장의 노란 건물과 나무 발코니
  페루(kit) {
    const [wall, white, wood] = ['#e8b94f', '#f7f0de', '#6b3f26'];
    slab(kit, 5.6, 0.05, 4.6, 0, 0, 0, '#c3bcae');
    kit.box(5, 3.1, 2.7, 0, 0.05, -0.6, wall);
    // 아래층의 아케이드
    kit.box(5.1, 0.12, 0.7, 0, 1.12, 0.98, white);
    for (let i = 0; i <= 7; i += 1) { const x = -2.45 + i * 0.7; kit.box(0.16, 1.08, 0.16, x, 0.05, 1.24, white); if (i < 7) kit.archWall(0.7, 0.42, 0.1, 0.5, 0.26, white, '#3a322c', x + 0.35, 0.72, 1.24); }
    showcases(kit, 4.8, 0.76, 7, wood, { skip: 0.3, h: 0.6 }); mallDoor(kit, 0.76, 0.7, GOLD, wood, 0.62);
    // 닫힌 나무 발코니
    [-1.7, 0, 1.7].forEach((x) => {
      kit.box(1.24, 0.16, 0.5, x, 1.24, 0.98, wood); kit.box(1.16, 0.82, 0.44, x, 1.4, 0.98, wood);
      [-0.42, -0.14, 0.14, 0.42].forEach((a) => { kit.box(0.2, 0.36, 0.02, x + a, 1.76, 1.21, LAMP); kit.box(0.2, 0.2, 0.02, x + a, 1.48, 1.21, '#8a5a3a'); });
      kit.box(1.32, 0.09, 0.56, x, 2.2, 0.98, toneOf(wood, 0.06));
      paneOf(kit, x, 2.4, 0.76, 0.4, 0.36, white, { arch: true });
    });
    [-0.85, 0.85].forEach((x) => paneOf(kit, x, 1.5, 0.76, 0.3, 0.6, white));
    [-2.1, -1.05, 0, 1.05, 2.1].forEach((x) => [0.4, 1.4, 2.35].forEach((y) => paneOf(kit, x, y, -1.96, 0.34, 0.46, white, { turn: PI })));
    [-1, 1].forEach((s) => [-0.8, 0, 0.8].forEach((z) => [0.4, 1.4, 2.35].forEach((y) => paneOf(kit, s * 2.51, y, -0.6 + z, 0.34, 0.46, white, { turn: (s * PI) / 2 }))));
    kit.box(5.2, 0.14, 2.9, 0, 3.12, -0.6, white); railOf(kit, 5.1, 2.8, 0.26, 0, 3.24, -0.6, white, 0.3);
    [-2, 2].forEach((x) => { kit.box(0.9, 1, 0.9, x, 3.2, -0.1, wall); kit.box(1, 0.1, 1, x, 4.18, -0.1, white); [0, 1, 2, 3].forEach((i) => kit.within([x, 0, -0.1], (i * PI) / 2, 1, () => paneOf(kit, 0, 3.4, 0.45, 0.36, 0.4, white, { arch: true }))); domeOn(kit, x, 4.26, -0.1, 0.42, '#f7f0de', { tall: 0.9 }); });
    peakOn(kit, 1.7, 0.6, 0.3, 0, 3.24, 0.68, white, white); kit.ball(0.16, 0, 3.5, 0.86, '#c8323c', 10);
    sprayOf(kit, -2.2, 1.9, 0.32, '#8a7a5a');
  },
  // 헤럴드 스퀘어: 벽돌 건물 뒤로 층층이 물러선 큰 건물과 붉은 별
  미국(kit) {
    const [brick, stone, red] = ['#a8573f', '#d9ccb0', '#c8323c'];
    slab(kit, 5.6, 0.05, 4.6, 0, 0, 0, '#a9a6a0');
    massOf(kit, { w: 4.9, d: 1.9, h: 3.7, z: 0.05, wall: brick, trim: stone, rows: 5, cols: 11, ends: 4, win: [0.24, 0.42], pier: toneOf(brick, 0.05), foot: stone, skip: 9, eave: 0.26 });
    massOf(kit, { w: 4.5, d: 1.7, h: 4.7, z: -1.15, wall: toneOf(stone, -0.05), trim: stone, rows: 7, cols: 10, ends: 4, win: [0.22, 0.36], foot: stone, eave: 0.14 });
    massOf(kit, { w: 3, d: 1.2, h: 0.8, y: 4.75, z: -1.1, wall: toneOf(stone, -0.02), trim: stone, rows: 1, cols: 7, ends: 3, win: [0.22, 0.4], eave: 0.12 });
    kit.box(4.92, 0.78, 0.08, 0, 0.05, 1.01, stone);
    showcases(kit, 4.8, 1.06, 9, '#4a4238', { skip: 0.5, h: 0.52 }); mallDoor(kit, 1.06, 1, GOLD, red, 0.6);
    for (let i = 0; i < 9; i += 1) { const x = -2.13 + i * 0.533; if (Math.abs(x) > 0.5) kit.within([x, 0.84, 1.2], 0, 1, () => kit.add(new THREE.BoxGeometry(0.46, 0.03, 0.34).rotateX(0.5), red)); }
    // 옆벽의 붉은 별과 옥상 간판
    const star = (r, color, z) => { const spots = []; for (let i = 0; i < 10; i += 1) { const point = (k) => { const a = (k * PI) / 5 + PI / 2; const far = k % 2 ? r * 0.4 : r; return [cos(a) * far, sin(a) * far, z]; }; spots.push(0, 0, z + 0.03, ...point(i), ...point(i + 1)); } kit.triangles(spots, color); };
    kit.box(1.5, 1.5, 0.08, 1.4, 2.0, 1.04, '#f3efe4'); kit.within([1.4, 2.8, 1.1], 0, 1, () => star(0.6, red, 0));
    [-1.5, -0.3].forEach((x) => kit.beam([x, 3.8, 0.4], [x, 4.6, 0.75], 0.05, '#5a6470'));
    kit.box(2.4, 0.5, 0.08, -0.9, 4.08, 0.72, red); [0, 1, 2, 3, 4].forEach((i) => { kit.box(0.26, 0.06, 0.02, -1.8 + i * 0.45, 4.44, 0.78, LAMP); kit.box(0.06, 0.32, 0.02, -1.8 + i * 0.45, 4.16, 0.78, LAMP); });
    tankOf(kit, 1.5, 5.55, -1.1, 0.3, 0.42, '#8a5c34', '#5a4a44');
    ensignOf(kit, '미국', -1, 5.55, -1.1, { high: 0.9, k: 0.8 });
  },
  // 붉은 광장의 굼: 쌍둥이 탑과 길게 누운 유리 지붕 셋
  러시아(kit) {
    const [wall, trim, roof] = ['#e6d6b8', '#fbf6ea', '#7a8f9a'];
    slab(kit, 5.8, 0.05, 4.7, 0, 0, 0, '#b5aea2');
    massOf(kit, { w: 5.3, d: 3, h: 2.5, z: -0.5, wall, trim, rows: 3, cols: 11, ends: 5, win: [0.26, 0.42], arch: true, pier: toneOf(wall, 0.05), foot: '#c9b89a', skip: 0.7, eave: 0.18 });
    // 유리 지붕 셋
    [-1.45, 0, 1.45].forEach((x) => { kit.add(new THREE.CylinderGeometry(0.56, 0.56, 2.9, 14, 6, true, -PI / 2, PI).rotateX(-PI / 2), (a, b, c) => (Math.floor((c + 1.45) * 2.07) % 2 ? '#a8d4e0' : '#d3eaf0'), x, 2.5, -0.5); for (let i = 0; i <= 6; i += 1) kit.add(new THREE.TorusGeometry(0.565, 0.022, 4, 12, PI), '#f3efe4', x, 2.5, -1.95 + i * 0.483); });
    // 가운데 문과 두 탑
    kit.box(1.7, 3, 0.5, 0, 0.05, 1.1, wall); kit.box(1.8, 0.1, 0.6, 0, 3.02, 1.1, trim);
    kit.box(0.76, 1.1, 0.06, 0, 0.05, 1.37, trim); paneOf(kit, 0, 0.08, 1.39, 0.56, 0.76, trim, { arch: true }); paneOf(kit, 0, 1.7, 1.36, 0.7, 0.6, trim, { arch: true });
    [-0.95, 0.95].forEach((x) => { kit.box(0.6, 3.5, 0.6, x, 0.05, 1.05, wall); kit.box(0.7, 0.1, 0.7, x, 3.5, 1.05, trim); [0.3, 1.2, 2.1, 2.9].forEach((y) => paneOf(kit, x, y, 1.35, 0.22, 0.36, trim, { arch: true })); kit.tube(0.06, 0.5, 1.15, x, 3.6, 1.05, roof, 4, PI / 4); kit.tube(0.012, 0.03, 0.36, x, 4.7, 1.05, GOLD, 5); });
    [-2.35, 2.35].forEach((x) => { kit.box(0.7, 2.8, 0.7, x, 0.05, 0.85, wall); kit.tube(0.1, 0.56, 0.7, x, 2.85, 0.85, roof, 4, PI / 4); [0.3, 1.2, 2.05].forEach((y) => paneOf(kit, x, y, 1.21, 0.26, 0.4, trim, { arch: true })); });
    // 밤이면 건물의 가장자리를 따라 불이 켜진다
    [[[-2.65, 2.62, 1.02], [-1.3, 2.62, 1.02], 9], [[1.3, 2.62, 1.02], [2.65, 2.62, 1.02], 9], [[-0.8, 3.16, 1.42], [0.8, 3.16, 1.42], 10], [[-2.6, 0.9, 1.04], [-1.3, 0.9, 1.04], 9], [[1.3, 0.9, 1.04], [2.6, 0.9, 1.04], 9]].forEach(([a, b, n]) => bulbsOn(kit, a, b, n));
    [-0.95, 0.95].forEach((x) => [[-0.31, 0.31], [0.31, 0.31]].forEach(([a, b]) => bulbsOn(kit, [x + a, 0.5, 1.05 + b], [x + a, 3.4, 1.05 + b], 11)));
    [-1.9, 1.9].forEach((x) => cypressOf(kit, x, 1.8, 1.1, '#3f6b50'));
  },
  // 나이츠브리지: 붉은 흙벽돌과 가운데 돔, 초록 차양, 알전구로 두른 밤
  영국(kit) {
    const [wall, trim, green, roof] = ['#b8704c', '#d99a74', '#23563f', '#7a8f7f'];
    slab(kit, 5.8, 0.05, 4.6, 0, 0, 0, '#a9a6a0');
    massOf(kit, { w: 5.1, d: 2.9, h: 3.3, z: -0.55, wall, trim, rows: 4, cols: 11, ends: 5, win: [0.26, 0.44], arch: 'low', pier: toneOf(wall, 0.05), foot: '#8a5038', skip: 9, eave: 0.2 });
    kit.box(5.12, 0.8, 0.08, 0, 0.05, 0.92, '#3a322c'); showcases(kit, 5, 0.97, 9, GOLD, { skip: 0.5, h: 0.52 }); mallDoor(kit, 0.98, 1, GOLD, green, 0.6);
    for (let i = 0; i < 9; i += 1) { const x = -2.22 + i * 0.555; if (Math.abs(x) > 0.5) kit.within([x, 0.86, 1.14], 0, 1, () => kit.add(new THREE.BoxGeometry(0.5, 0.03, 0.4).rotateX(0.5), green)); }
    // 가운데 박공과 큰 돔
    kit.box(1.9, 3.9, 0.4, 0, 0.05, 0.82, wall); peakOn(kit, 2.1, 0.6, 0.5, 0, 3.95, 0.82, trim, trim); [-0.6, 0, 0.6].forEach((x) => [1.2, 2.05, 2.95].forEach((y) => paneOf(kit, x, y, 1.02, 0.32, 0.48, trim, { arch: y > 2.5 })));
    kit.tube(0.9, 0.95, 0.7, 0, 3.35, -0.5, wall, 20); around(12, (a) => kit.within([0, 3.55, -0.5], a, 1, () => kit.box(0.2, 0.34, 0.03, 0, 0, 0.93, LAMP))); kit.tube(1, 1, 0.08, 0, 4.05, -0.5, trim, 20);
    domeOn(kit, 0, 4.12, -0.5, 0.86, roof, { tall: 1.05, ribs: '#d9c48a', n: 10 }); kit.tube(0.16, 0.18, 0.3, 0, 5, -0.5, trim, 8); domeOn(kit, 0, 5.3, -0.5, 0.17, roof, { tall: 1.2 });
    [-2.3, 2.3].forEach((x) => { kit.tube(0.42, 0.42, 3.8, x, 0.05, 0.6, wall, 14); kit.tube(0.48, 0.48, 0.08, x, 3.82, 0.6, trim, 14); [1.2, 2.05, 2.95].forEach((y) => kit.within([x, y, 0.6], x < 0 ? -0.3 : 0.3, 1, () => paneOf(kit, 0, 0, 0.42, 0.24, 0.42, trim, { arch: true }))); domeOn(kit, x, 3.9, 0.6, 0.4, roof, { tall: 1.2 }); });
    [[[-2.5, 3.42, 0.96], [-1.05, 3.42, 0.96], 10], [[1.05, 3.42, 0.96], [2.5, 3.42, 0.96], 10], [[-2.5, 1.0, 0.98], [-0.8, 1.0, 0.98], 11], [[0.8, 1.0, 0.98], [2.5, 1.0, 0.98], 11], [[-1.02, 4, 1.1], [0, 4.62, 1.1], 7], [[0, 4.62, 1.1], [1.02, 4, 1.1], 7], [[-0.95, 1.1, 1.05], [-0.95, 3.9, 1.05], 13], [[0.95, 1.1, 1.05], [0.95, 3.9, 1.05], 13]].forEach(([a, b, n]) => bulbsOn(kit, a, b, n));
  },
  // 밀라노의 갤러리아: 개선문 같은 입구와 유리 돔
  이탈리아(kit) {
    const [wall, trim, glass] = ['#e8d3a8', '#cbb48c', '#a8cfd8'];
    slab(kit, 5.7, 0.05, 4.7, 0, 0, 0, '#c9b9a0');
    [-1, 1].forEach((s) => massOf(kit, { w: 1.55, d: 3.1, h: 3, x: s * 1.95, z: -0.45, wall, trim, rows: 4, cols: 3, ends: 6, win: [0.26, 0.42], arch: 'low', pier: toneOf(wall, 0.05), foot: trim, eave: 0.18 }));
    // 개선문
    [-1, 1].forEach((s) => { kit.box(0.56, 3.1, 0.8, s * 1, 0.05, 0.85, wall); [0.9, 1.75, 2.6].forEach((y) => paneOf(kit, s * 1, y - 0.5, 1.26, 0.22, 0.4, trim, { arch: true })); [-0.24, 0.24].forEach((a) => kit.tube(0.055, 0.065, 2.4, s * 1 + a, 0.05, 1.3, '#fbf3df', 8)); });
    kit.box(2.56, 0.7, 0.8, 0, 2.95, 0.85, wall); kit.box(2.76, 0.12, 0.96, 0, 3.62, 0.85, trim); kit.box(2.7, 0.1, 0.92, 0, 2.9, 0.85, trim);
    kit.add(new THREE.RingGeometry(0.72, 1.05, 20, 1, 0, PI), wall, 0, 2.15, 1.25); kit.add(new THREE.RingGeometry(0.68, 0.76, 20, 1, 0, PI), GOLD, 0, 2.15, 1.27); [-1, 1].forEach((s) => kit.box(0.32, 0.8, 0.5, s * 0.86, 2.15, 0.98, wall));
    peakOn(kit, 1.5, 0.42, 0.7, 0, 3.74, 0.85, trim, trim);
    // 안쪽 길과 유리 천장
    kit.box(1.4, 0.03, 3.4, 0, 0.05, -0.4, (x, y, z) => ((Math.floor(x * 3 + 9) + Math.floor(z * 3 + 9)) % 2 ? '#c8443a' : '#f3efe4'));
    kit.box(1.4, 2.2, 0.06, 0, 0.05, -1.95, wall); paneOf(kit, 0, 0.1, -1.99, 0.7, 1.1, trim, { arch: true, turn: PI }); [-1, 1].forEach((s) => showcases(kit, 2.8, 0, 5, GOLD, { x: s * 1.17, turn: (-s * PI) / 2, h: 0.6 }));
    const vault = (long, turn) => kit.within([0, 2.95, -0.45], turn, 1, () => { kit.add(new THREE.CylinderGeometry(0.78, 0.78, long, 12, 6, true, -PI / 2, PI).rotateX(-PI / 2), glass); for (let i = 0; i <= 6; i += 1) kit.add(new THREE.TorusGeometry(0.785, 0.025, 4, 12, PI), '#5a6470', 0, 0, (i / 6 - 0.5) * long); });
    vault(3.1, 0); vault(4.6, PI / 2);
    kit.tube(0.92, 0.98, 0.42, 0, 3.5, -0.45, trim, 16); domeOn(kit, 0, 3.92, -0.45, 0.9, glass, { tall: 0.95, ribs: '#5a6470', n: 12 }); kit.tube(0.16, 0.18, 0.2, 0, 4.76, -0.45, trim, 8);
    [-2.3, 2.3].forEach((x) => cypressOf(kit, x, 1.75, 1.3));
  },
  // 시드니의 퀸 빅토리아 빌딩: 사암 아치와 구리 돔
  호주(kit) {
    const [wall, trim, copper] = ['#d3ab74', '#b98a54', '#6fa892'];
    slab(kit, 5.8, 0.05, 4.6, 0, 0, 0, '#c3b59a');
    massOf(kit, { w: 5.2, d: 2.8, h: 2.9, z: -0.5, wall, trim, rows: 3, cols: 10, ends: 5, win: [0.3, 0.5], arch: true, pier: toneOf(wall, 0.05), foot: trim, skip: 0.6, eave: 0.2 });
    mallDoor(kit, 0.92, 0.96, GOLD, copper, 0.66); railOf(kit, 5.2, 2.8, 0.22, 0, 2.98, -0.5, trim, 0.3);
    kit.box(1.8, 0.5, 1.8, 0, 2.95, -0.5, wall); kit.tube(0.86, 0.9, 0.62, 0, 3.4, -0.5, wall, 20); around(10, (a) => kit.within([0, 3.5, -0.5], a, 1, () => paneOf(kit, 0, 0, 0.88, 0.22, 0.3, trim, { arch: true }))); kit.tube(0.98, 0.98, 0.08, 0, 4.02, -0.5, trim, 20);
    domeOn(kit, 0, 4.1, -0.5, 0.88, copper, { tall: 1.1, ribs: '#8fc4ae', n: 12 }); kit.tube(0.18, 0.2, 0.32, 0, 5.02, -0.5, wall, 8); domeOn(kit, 0, 5.34, -0.5, 0.2, copper, { tall: 1.2 });
    [[-2.35, 0.65], [2.35, 0.65], [-2.35, -1.65], [2.35, -1.65], [-1.3, 0.7], [1.3, 0.7]].forEach(([x, z]) => { kit.tube(0.3, 0.32, 0.5, x, 2.95, z, wall, 10); around(5, (a) => kit.within([x, 3.05, z], a, 1, () => kit.box(0.12, 0.28, 0.02, 0, 0, 0.3, LAMP))); kit.tube(0.38, 0.38, 0.05, x, 3.44, z, trim, 10); domeOn(kit, x, 3.48, z, 0.32, copper, { tall: 1.15 }); });
    kit.box(1.5, 0.5, 0.3, 0, 2.2, 1.0, wall); kit.add(new THREE.CircleGeometry(0.34, 18), '#7fb8c9', 0, 2.12, 0.94); [-2.2, 2.2].forEach((x) => { kit.tube(0.05, 0.09, 0.7, x, 0, 1.75, '#b9a58a', 6); [[0, 0.9, 0.34], [0.2, 0.72, 0.24]].forEach(([a, y, r]) => kit.ball(r, x + a, y, 1.75, '#7a9a6a', 8)); });
  },
  // 프놈펜의 프사르 트메이: 층층이 뜬 노란 돔과 네 갈래 날개
  캄보디아(kit) {
    const [wall, shade, dark] = ['#e8c878', '#d3a84f', '#7a6a3a'];
    slab(kit, 5.8, 0.05, 5, 0, 0, 0, '#c9b9a0');
    // 네 갈래 날개: 뒤로 갈수록 한 칸씩 높아진다
    [0.7, 0.7 + PI / 2, 0.7 + PI, 0.7 + PI * 1.5].forEach((turn) => kit.within([0, 0, -0.1], turn, 1, () => {
      [[1.5, 1.1, 1.75], [1.24, 1.5, 1.45], [0.96, 1.86, 1.2]].forEach(([w, h, far], i) => {
        kit.box(w, h, 1.3, 0, 0.05, far, i % 2 ? shade : wall); kit.box(w + 0.1, 0.07, 1.36, 0, h + 0.03, far, '#fbf3df');
        [-0.4, 0, 0.4].forEach((z) => [-1, 1].forEach((s) => kit.box(0.02, 0.2, 0.24, s * (w / 2 + 0.005), h - 0.3, far + z, dark)));
      });
      kit.box(0.62, 0.72, 0.04, 0, 0.05, 2.41, dark); [-0.52, 0.52].forEach((x) => paneOf(kit, x, 0.3, 2.41, 0.26, 0.4, '#fbf3df')); kit.box(1.1, 0.06, 0.4, 0, 0.84, 2.55, '#fbf3df');
    }));
    // 층층이 좁아지는 돔
    [[1.72, 0.05, 1.9], [1.56, 1.95, 0.42], [1.34, 2.37, 0.42], [1.08, 2.79, 0.42], [0.78, 3.21, 0.4]].forEach(([r, y, h], i) => {
      kit.tube(r * (i ? 0.94 : 1), r, h, 0, y, -0.1, i % 2 ? shade : wall, 8, PI / 8); kit.tube(r + 0.06, r + 0.06, 0.06, 0, y + h - 0.03, -0.1, '#fbf3df', 8, PI / 8);
      if (i) around(8, (a) => kit.within([0, y + 0.1, -0.1], a, 1, () => [-0.22, 0, 0.22].forEach((x) => kit.box(0.14 * r, 0.2, 0.03, x * r, 0, r * 0.93, LAMP))));
    });
    kit.add(new THREE.SphereGeometry(0.74, 8, 5, PI / 8, PI * 2, 0, PI / 2).scale(1, 0.7, 1), wall, 0, 3.6, -0.1); kit.tube(0.2, 0.26, 0.24, 0, 4.08, -0.1, shade, 8); kit.tube(0.01, 0.12, 0.5, 0, 4.3, -0.1, GOLD, 8);
    [[-0.2, 2.2, '#c8323c'], [0.95, 2.05, '#e8a02e'], [-1.2, 2.05, '#3f7f5a']].forEach(([x, z, color]) => kit.within([x, 0, z], 0, 1, () => { kit.tube(0.02, 0.02, 0.86, 0, 0, 0, '#8a5c34', 5); kit.tube(0.02, 0.44, 0.2, 0, 0.82, 0, color, 8); kit.box(0.42, 0.26, 0.26, 0, 0.03, 0.05, '#a9763f'); [-0.1, 0.02, 0.12].forEach((a) => kit.ball(0.06, a, 0.33, 0.05, '#e0a02e', 5)); }));
  },
  // 두바이: 실내 스키장이 딸린 백화점
  아랍에미리트(kit) {
    const [sand, glass, steel] = ['#e6d3ab', '#7fb0c4', '#c3ccd6'];
    slab(kit, 5.8, 0.05, 4.7, 0, 0, 0, '#d9c49a');
    kit.box(5.1, 2, 2.7, 0, 0.05, -0.55, sand); kit.box(5.24, 0.12, 2.84, 0, 2, -0.55, '#f3ead3');
    for (let i = 0; i < 9; i += 1) { const x = -2.2 + i * 0.55; if (Math.abs(x) < 0.6) continue; kit.box(0.36, 1.1, 0.04, x, 0.12, 0.81, '#b99a6a'); kit.box(0.28, 0.66, 0.04, x, 0.16, 0.83, LAMP); gemAt(kit, x, 1.36, 0.82, 0.13, '#2f8f8a'); }
    [-1, 1].forEach((s) => [-1.4, -0.7, 0, 0.7].forEach((z) => kit.box(0.04, 0.7, 0.4, s * 2.56, 0.6, z - 0.2, z % 1.4 ? glass : LAMP))); [-2, -1, 0, 1, 2].forEach((x) => kit.box(0.5, 0.7, 0.04, x, 0.6, -1.92, x % 2 ? glass : LAMP));
    // 유리 현관과 돔
    kit.add(new THREE.CylinderGeometry(0.86, 0.86, 1.9, 18, 5, false), (x, y, z) => (Math.floor((Math.atan2(z, x) + PI) * 2.87) % 2 ? glass : LAMP), 0, 1, 0.75); kit.tube(0.94, 0.94, 0.08, 0, 1.94, 0.75, steel, 20); domeOn(kit, 0, 2.02, 0.75, 0.84, glass, { tall: 0.8, ribs: steel, n: 10 }); mallDoor(kit, 1.58, 0.7, GOLD, '#8a2f3c', 0.7);
    // 비스듬히 솟은 스키장: 네모난 관이 기둥 위로 올라간다
    const [low, tip] = [[-1.9, 2.05, -0.9], [2.0, 5, -0.9]];
    const angle = Math.atan2(tip[1] - low[1], tip[0] - low[0]); const long = Math.hypot(tip[0] - low[0], tip[1] - low[1]);
    kit.add(new THREE.BoxGeometry(long, 0.92, 1.2).rotateZ(angle), steel, 0.05, 3.95, -0.9); kit.add(new THREE.BoxGeometry(long * 0.98, 0.1, 1.24).rotateZ(angle), '#e9eef4', 0.05 - Math.sin(angle) * 0.47, 3.95 + cos(angle) * 0.47, -0.9);
    for (let i = 0; i < 6; i += 1) { const k = (i + 0.5) / 6; kit.add(new THREE.BoxGeometry(0.36, 0.34, 1.23).rotateZ(angle), i % 2 ? '#a8d4e6' : LAMP, mix(low[0], tip[0], k) + 0.05, mix(low[1], tip[1], k) + 0.42, -0.9); }
    kit.box(1.1, 1.3, 1.4, 2.0, 4.55, -0.9, steel); kit.box(0.04, 0.8, 1, 2.57, 4.8, -0.9, LAMP); kit.box(0.9, 0.8, 0.04, 2.0, 4.8, -0.19, LAMP); kit.box(1.2, 0.08, 1.5, 2.0, 5.85, -0.9, '#e9eef4');
    [[1.55, -0.45], [2.3, -0.45], [1.55, -1.35], [2.3, -1.35]].forEach(([x, z]) => kit.box(0.12, 4.6, 0.12, x, 0.05, z, steel)); [[0.3, 3.2], [0.9, 3.7]].forEach(([x, h]) => kit.box(0.1, h, 0.1, x, 0.05, -0.9, steel));
    [[2.0, 5.95, -0.6], [2.3, 5.95, -1.2], [1.7, 5.95, -1.1]].forEach(([x, y, z]) => kit.tube(0.01, 0.16, 0.4, x, y, z, '#f7fbff', 6));
    [-2.3, 2.3].forEach((x) => { kit.tube(0.05, 0.08, 1.2, x, 0, 1.8, '#8a6a45', 7); around(7, (a) => kit.beam([x, 1.2, 1.8], [x + cos(a) * 0.4, 1.14, 1.8 + sin(a) * 0.4], 0.06, '#5f8f4a')); });
  },
};
const MALL_TALLS = { 대한민국: 6.4, 일본: 5.9, 중국: 7.2, 우즈베키스탄: 4.3, 인도: 4.8, 이집트: 6.7, 프랑스: 5.6, 페루: 4.9, 미국: 6.4, 러시아: 5, 영국: 5.7, 이탈리아: 5.1, 호주: 5.8, 캄보디아: 4.8, 아랍에미리트: 6.3 };

Object.assign(HOME_SIZE, {
  ...Object.fromEntries(STORE_KINDS.flatMap((kind) => [[kind, { size: 1.24, tall: 2.7, rank: 2, slim: 0.86, stand: [0.66, 1.42] }], [`${kind} 1`, { tall: 4.6 }]])),
  mall: { size: 3, tall: 5.6, rank: 0, slim: 0.86, stand: [0, 3.18] },
  'mall 1': { tall: 5.6 },
});
STORE_KINDS.forEach((kind) => [0, 1].forEach((tier) => { // HOME_SIZE도 나라마다의 모형 이름으로 찾는다.
  const name = tier ? `${kind} 1` : kind;
  HOME_MODELS[name] = (kit) => storeOf(kit, '이집트', kind, tier); // 이름 없는 땅에서는 흙벽돌 가게
  LANDS_STYLED.forEach((land) => { HOME_MODELS[`${name} ${land}`] = (kit) => storeOf(kit, land, kind, tier); if (tier) HOME_SIZE[`${name} ${land}`] = HOME_SIZE[name]; });
}));
HOME_MODELS.mall = (kit) => mallOf(kit, '프랑스');
HOME_MODELS['mall 1'] = (kit) => GRAND_MALLS.프랑스(kit);
LANDS_STYLED.forEach((land) => {
  HOME_MODELS[`mall ${land}`] = (kit) => mallOf(kit, land);
  HOME_MODELS[`mall 1 ${land}`] = (kit) => GRAND_MALLS[land](kit);
  HOME_SIZE[`mall 1 ${land}`] = { tall: MALL_TALLS[land] };
});
