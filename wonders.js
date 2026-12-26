// 나라의 명소: 이름난 특별한 건물. 실제로 있는 자리(at)에만, 한 인생에 한 채씩만 짓는다. 그 터는 처음부터 말뚝을 박아 비워두고, 다른 건물과 길은 들어가지 못한다.
// 세 번에 나눠 짓는다: 터 닦기(making.js의 RECIPES) → 뼈대 세우기 → 완성하기(GROWS). 피라미드와 만리장성은 더 여러 번에 나눠 짓고(stages), 한 단계마다 조금씩 좋아진다. 다 지으면 온 세상이 좋아진다(town.js의 blessed와 blessOf).
// 명소의 수는 땅의 넓이를 따른다: 작은 나라는 하나, 넓은 나라(인도, 러시아, 미국, 호주)는 둘, 중국은 셋. 마을마다 바라는 명소가 있다(asks.js의 TALES). 부탁을 TRUST.after번 들어주면 설계도를 주며 지어달라고 하고, 다 지으면 마을을 맡긴다.
// 바라는 마을이 없는 명소는 터(asks.js의 SIGHTS)의 표지판(signs.js)을 읽으면 알게 된다. 아는지는 따로 저장하지 않는다(life.js의 drawnFor).
// 터와 뼈대의 모형은 다 지은 모형을 잘라서 만든다(cutAt). 그래서 build 하나만 만들면 된다.

// 여기 숫자를 바꾸면 느낌이 달라진다.
const WONDER = {
  more: 1.5, // 다 지으면 그 건물이 돕는 재료가 몇 배로 모이는지
  price: 1.25, // 레기스탄: 물건을 파는 값
  fun: 2, // 에펠탑: 편의시설과 꾸미기가 보태는 몫
  folks: 2, // 엠파이어 스테이트 빌딩: 이웃이 이사 오는 빠르기
  fuel: 0.5, // 성 바실리 대성당: 태우는 석탄과 소금
  haste: 2 / 3, // 빅벤: 짓고 키우는 데 걸리는 시간
  sail: 1.25, // 오페라 하우스: 배와 하늘 탈것의 빠르기
  haul: 1.5, // 황학루: 짐차와 화물선, 화물기가 나르는 양
  keep: 1.5, // 만리장성: 창고의 칸 수. 이은 만큼 나눠서 좋아진다.
  breed: 2, // 미낙시 사원: 새끼가 태어나는 빠르기
  deep: 1.3, // 스페이스 니들: 광산, 철광산, 시추탑에서 캘 수 있는 양
  ride: 1.2, // 플린더스 스트리트 역: 말, 자전거, 자동차, 포크레인의 빠르기
  months: [6, 10, 12], // 터, 뼈대, 완성에 걸리는 시간(달)
  low: 0.3, // 터를 닦았을 때의 높이
};

/* ---------- 같이 쓰는 조각 ---------- */

const { PI, cos, sin, sqrt } = Math;
const around = (n, put, turn = 0) => { for (let i = 0; i < n; i += 1) put(turn + (i / n) * PI * 2, i); };
// 땅이 고르지 않아도 뜨지 않게 아래로 깊이 묻은 바닥. 모형은 LIFT에 배율(big)을 곱한 만큼 땅에서 올려놓는다.
const LIFT = 0.07;
const slab = (kit, w, h, d, x, y, z, color) => kit.box(w, h + 0.45, d, x, y - 0.45, z, color);
// 네모뿔대. wide와 top: 아래와 위의 한 변
const block = (kit, wide, top, h, x, y, z, color, turn = 0) => kit.tube(top / sqrt(2), wide / sqrt(2), h, x, y, z, color, 4, PI / 4 + turn);
// 기둥을 한 줄로. from에서 to까지 n개
const rowOf = (n, from, to, put) => { for (let i = 0; i < n; i += 1) put(from + ((to - from) * i) / (n - 1), i); };
// 뾰족한 양파 지붕. r: 가장 넓은 데의 반지름, h: 높이
const onion = (kit, r, h, x, y, z, color, sides = 16) => kit.spun([[r * 0.72, 0], [r, h * 0.26], [r * 0.82, h * 0.52], [r * 0.3, h * 0.78], [0.012, h]], x, y, z, color, sides, 16);
// 양파 지붕의 무늬. 돌아가는 줄(twist)이나 세로줄
const swirl = (a, b, n, twist) => (x, y, z) => (Math.floor(((Math.atan2(z, x) / (PI * 2)) * n + y * twist + 40)) % 2 ? a : b);

const GOLD = '#e8b94a';
const [WHITE, PURE] = ['#f3efe6', '#fbf9f3'];

/* ---------- 모형. 사람 키가 1, 바닥이 원점, 앞이 +Z ---------- */

// land: 어느 나라에 짓는지, work: 큰 공사인지(grand.js), gone: 작은 나라에 명소가 둘이던 때의 것. 새로 짓지는 못하고, 그때 짓던 것은 이어 짓고 덕도 그대로 본다. gain: 다 지으면 좋아지는 것(물건의 이름이거나 'gift', 'price', 'fun', 'folks', 'fuel', 'haste', 'sail', 'quiet', 'haul', 'keep', 'breed', 'deep', 'ride')
// at: 지을 자리 [위도, 경도](gone은 없다), climb: 걸어서 오를 수 있는 높이(없으면 7), big: 모형을 몇 배로 키우는지(없으면 1), turn: 앞이 보는 쪽(남쪽에서 동쪽으로 도는 각도. 없으면 남쪽)
// effect: 소개와 좋아지는 점, done: 다 지었을 때 하는 말, needs: 세 번에 나눠 드는 재료, size: 차지하는 반지름, tall: 높이, cut: 뼈대만 섰을 때의 높이(셋 다 big을 곱하기 전)
// buds: 한 단계마다 새로 생기는 것만 땅에서 솟는지(피라미드. build(kit, 단계, true)가 그것만 만든다)
// moves: 한 단계마다 다음 자리로 옮겨가는지(만리장성. 자리는 greatwall.js의 WALL.gates)
// stages: 터를 닦은 다음의 단계들. 있으면 needs는 터에 드는 재료이고, 모형은 build(kit, 몇 번째 단계인지)로 만든다. [{ verb, go, name, gift, needs, months, takes, story, tall }](making.js의 GROWS와 같다)
const WONDERS = {
  gyeongbok: {
    land: '대한민국', name: '경복궁 근정전', called: '경복궁 근정전을', gain: ['gift'], at: [38.17, 126.94], big: 2, size: 3.3, tall: 4.3, cut: 2,
    effect: '해치가 지키는 임금님의 마당이에요. 모닥불마다 특산물이 더 모여요', done: '박석 위로 달빛이 쏟아져요. 온 세상 모닥불에 특산물이 더 모여요',
    needs: [{ stone: 90, wood: 60 }, { wood: 140, stone: 40, iron: 6 }, { tile: 20, jade: 6, money: 300 }],
    icon: '<path d="M2 25h24v-3H2zM5 22h18v-2H5z" fill="#cfcabb"/><path d="M7 14h14v6H7z" fill="#8f3a2a"/><path d="M9 14v6M12.500 14v6M15.500 14v6M19 14v6" stroke="#d8a03a"/><path d="M1 15c3-.5 4-2 5.500-4h15C23 13 24 14.500 27 15l-2.500 1.500h-21z" fill="#4a5360"/><path d="M9 8.500h10V11H9z" fill="#8f3a2a"/><path d="M4 9c3-.5 4-2 6-5h8c2 3 3 4.500 6 5l-2 1.300H6z" fill="#39414c"/>',
    build(kit) {
      const [stone, pale, red, tile, green] = ['#c9c4b5', '#e4dfd1', '#8f3a2a', '#4a5360', '#3f7d6a'];
      slab(kit, 5.2, 0.05, 5, 0, 0, 0, '#b9b3a2');
      for (let i = 0; i < 9; i += 1) for (let j = 0; j < 4; j += 1) kit.box(0.5, 0.012, 0.36, -2.2 + i * 0.55, 0.05, 1.62 + j * 0.26 - (i % 2) * 0.05, (i + j) % 2 ? '#c6c0ae' : '#aca692');
      slab(kit, 4.7, 0.3, 3.5, 0, 0.05, -0.45, stone);
      slab(kit, 3.9, 0.3, 2.75, 0, 0.35, -0.5, toneOf(stone, 0.04));
      // 월대의 돌난간
      [[2.3, 1.7, -0.45, 0.35, 11], [1.9, 1.32, -0.5, 0.65, 9]].forEach(([w, d, z, y, n]) => {
        rowOf(n, -w, w, (x) => [-1, 1].forEach((s) => { if (s < 0 || Math.abs(x) > 0.6) kit.box(0.07, 0.24, 0.07, x, y, z + s * d, pale); }));
        rowOf(n - 3, -d, d, (at) => [-1, 1].forEach((s) => kit.box(0.07, 0.24, 0.07, s * w, y, z + at, pale)));
        [-1, 1].forEach((s) => {
          kit.box(0.05, 0.05, d * 2, s * w, y + 0.13, z, pale);
          kit.box(w - 0.55, 0.05, 0.05, s * (0.55 + (w - 0.55) / 2), y + 0.13, z + d, pale);
        });
        kit.box(w * 2, 0.05, 0.05, 0, y + 0.13, z - d, pale);
      });
      [0, 1, 2, 3].forEach((i) => kit.box(1.05, 0.075 * (4 - i), 0.13, 0, 0.05, 1.32 + i * 0.13, i % 2 ? pale : stone));
      [0, 1, 2, 3].forEach((i) => kit.box(1.05, 0.075 * (4 - i), 0.12, 0, 0.35, 0.92 + i * 0.12, i % 2 ? pale : stone));
      // 아래층: 붉은 기둥과 창살문
      kit.within([0, 0.65, -0.5], 0, 1, () => {
        kit.box(3, 1.15, 1.75, 0, 0, 0, red);
        rowOf(6, -1.5, 1.5, (x) => [-1, 1].forEach((s) => kit.tube(0.075, 0.085, 1.15, x, 0, s * 0.92, '#a8432e', 9)));
        rowOf(4, -0.92, 0.92, (z) => [-1, 1].forEach((s) => kit.tube(0.075, 0.085, 1.15, s * 1.56, 0, z, '#a8432e', 9)));
        rowOf(5, -1.2, 1.2, (x) => [-1, 1].forEach((s) => {
          kit.box(0.44, 0.8, 0.05, x, 0.02, s * 0.89, green);
          kit.box(0.36, 0.5, 0.03, x, 0.26, s * 0.915, LAMP);
          [-0.12, 0, 0.12].forEach((d) => kit.box(0.02, 0.5, 0.04, x + d, 0.26, s * 0.92, green));
          [0.36, 0.52, 0.66].forEach((y) => kit.box(0.36, 0.02, 0.04, x, y, s * 0.922, green));
        }));
        // 단청
        kit.box(3.3, 0.13, 2.05, 0, 1.1, 0, green);
        kit.box(3.42, 0.09, 2.17, 0, 1.22, 0, '#c8443a');
        kit.box(3.56, 0.08, 2.3, 0, 1.3, 0, '#3f6fae');
        rowOf(17, -1.7, 1.7, (x) => [-1, 1].forEach((s) => kit.box(0.09, 0.09, 0.22, x, 1.3, s * 1.2, GOLD)));
        kit.tileRoof(4.5, 3.3, 0.8, 2, 0.3, 1.42, tile);
        // 위층
        kit.box(2.3, 0.62, 1.16, 0, 1.86, 0, red);
        rowOf(5, -1.12, 1.12, (x) => [-1, 1].forEach((s) => kit.box(0.09, 0.62, 0.09, x, 1.86, s * 0.6, '#a8432e')));
        rowOf(4, -0.84, 0.84, (x) => [-1, 1].forEach((s) => {
          kit.box(0.4, 0.3, 0.04, x, 2.02, s * 0.6, green);
          kit.box(0.32, 0.22, 0.03, x, 2.06, s * 0.615, LAMP);
        }));
        kit.box(2.5, 0.1, 1.36, 0, 2.44, 0, green);
        kit.box(2.62, 0.08, 1.48, 0, 2.53, 0, '#c8443a');
        rowOf(13, -1.24, 1.24, (x) => [-1, 1].forEach((s) => kit.box(0.08, 0.08, 0.18, x, 2.53, s * 0.78, GOLD)));
        kit.tileRoof(3.65, 2.55, 1, 1.7, 0.32, 2.63, '#434c58');
        kit.box(1.75, 0.13, 0.13, 0, 3.55, 0, '#e8e4da');
        [-1, 1].forEach((s) => kit.box(0.16, 0.26, 0.14, s * 0.86, 3.55, 0, '#e8e4da'));
        // 현판
        kit.box(0.5, 0.26, 0.05, 0, 2.06, 0.66, '#1f2229');
        kit.box(0.34, 0.12, 0.02, 0, 2.13, 0.69, GOLD);
      });
      // 품계석과 해치
      [-1, 1].forEach((s) => {
        [0, 1, 2].forEach((i) => kit.box(0.1, 0.22, 0.07, s * 0.72, 0.05, 1.8 + i * 0.3, pale));
        kit.within([s * 1.75, 0.05, 2.1], -s * 0.2, 1, () => {
          kit.box(0.36, 0.16, 0.44, 0, 0, 0, stone);
          kit.box(0.24, 0.26, 0.32, 0, 0.16, -0.02, pale);
          kit.ball(0.15, 0, 0.5, 0.1, pale, 9);
          kit.box(0.06, 0.12, 0.05, 0, 0.6, 0.08, pale);
          [-0.05, 0.05].forEach((x) => kit.ball(0.028, x, 0.54, 0.23, '#33302f', 5));
        });
      });
    },
  },
  cheomseong: {
    land: '대한민국', gone: true, name: '첨성대', called: '첨성대를', gain: ['sail'], size: 1.9, tall: 3.6, cut: 1.9,
    effect: '밤마다 별을 세던 돌탑이에요. 별길을 읽게 되어 배도 하늘길도 더 빨라요', done: '별들이 하나둘 이름을 말해줘요. 이제 바다에서도 하늘에서도 더 빨리 가요',
    needs: [{ stone: 60, wood: 20 }, { stone: 90, wood: 20 }, { stone: 30, tile: 8, money: 150 }],
    icon: '<path d="M4 26h20v-2.500H4z" fill="#9c9684"/><path d="M8 23.500c.3-6 2.500-8 2.700-15.500h6.600c.2 7.500 2.400 9.500 2.700 15.500z" fill="#c9c1ab"/><path d="M9 20.500h10M9.600 17.500h8.800M10.300 14.500h7.400M10.600 11.500h6.800" stroke="#a39b85"/><path d="M12.500 12.700h3v3h-3z" fill="#4a4038"/><path d="M8.500 5.500h11V8h-11z" fill="#b5ad97"/><path d="m22.500 2 .8 1.900 2 .2-1.500 1.300.5 2-1.800-1.100-1.800 1.100.5-2-1.500-1.300 2-.2z" fill="#f0c65c"/>',
    build(kit) {
      const [stone, dark] = ['#c9c1ab', '#8f8874'];
      slab(kit, 3.3, 0.05, 3.3, 0, 0, 0, '#a9b878');
      kit.box(0.7, 0.012, 1.1, 0, 0.05, 1.1, '#c6b894');
      slab(kit, 2.15, 0.15, 2.15, 0, 0.05, -0.1, toneOf(stone, -0.05));
      slab(kit, 1.95, 0.15, 1.95, 0, 0.2, -0.1, toneOf(stone, 0.02));
      // 스물일곱 단으로 쌓은 몸통. 아래는 볼록하고 위로 갈수록 곧아진다.
      const [rows, high] = [27, 0.1];
      const wide = (k) => mix(0.92, 0.52, ease(0, 0.88, k));
      kit.within([0, 0.35, -0.1], 0, 1, () => {
        kit.spun([[0.9, 0], [wide(0.25) - 0.02, rows * high * 0.25], [wide(0.5) - 0.02, rows * high * 0.5], [wide(0.75) - 0.02, rows * high * 0.75], [0.5, rows * high]], 0, 0, 0, dark, 24, 14);
        for (let i = 0; i < rows; i += 1) {
          const tone = (x, y, z) => toneOf(stone, (scatter(Math.floor((Math.atan2(z, x) / (PI * 2)) * 12 + 12.01 + (i % 2) * 0.5) + i * 17) - 0.55) * 0.1);
          kit.tube(wide((i + 1) / rows), wide(i / rows) + 0.004, high * 0.9, 0, i * high, 0, tone, 24, (i % 2) * 0.13);
        }
        // 가운데의 네모난 창과 사다리
        const [y, z] = [rows * high * 0.46, wide(0.46)];
        kit.box(0.46, 0.44, 0.2, 0, y - 0.06, z - 0.12, toneOf(stone, 0.05));
        kit.box(0.31, 0.31, 0.03, 0, y, z - 0.02, '#3b342c');
        kit.box(0.2, 0.2, 0.02, 0, y + 0.03, z, LAMP);
        [-0.13, 0.13].forEach((x) => kit.beam([x, -0.3, z + 0.62], [x, y + 0.06, z + 0.03], 0.045, '#a9763f'));
        for (let i = 1; i < 8; i += 1) kit.box(0.26, 0.035, 0.035, 0, mix(-0.3, y, i / 8), mix(z + 0.62, z + 0.04, i / 8), '#c08a52');
        // 꼭대기의 우물 정 자 돌
        [0, 1].forEach((i) => [-1, 1].forEach((s) => {
          kit.box(1.26, 0.13, 0.17, 0, rows * high + i * 0.26, s * 0.42, toneOf(stone, 0.03 - i * 0.03));
          kit.box(0.17, 0.13, 1.26, s * 0.42, rows * high + 0.13 + i * 0.26, 0, toneOf(stone, i * 0.03 - 0.02));
        }));
      });
      // 별의 자리를 재는 혼천의
      kit.within([1.15, 0.05, 1.05], 0.5, 1, () => {
        kit.box(0.42, 0.28, 0.42, 0, 0, 0, toneOf(stone, -0.08));
        [0, PI / 2, PI].forEach((a) => kit.beam([cos(a) * 0.16, 0.28, sin(a) * 0.16], [cos(a) * 0.2, 0.52, sin(a) * 0.2], 0.03, '#a8742f'));
        kit.add(new THREE.TorusGeometry(0.24, 0.022, 6, 22).rotateX(PI / 2), GOLD, 0, 0.62, 0);
        kit.add(new THREE.TorusGeometry(0.24, 0.022, 6, 22), GOLD, 0, 0.62, 0);
        kit.add(new THREE.TorusGeometry(0.2, 0.018, 6, 22).rotateY(PI / 2).rotateZ(0.4), '#c98a3a', 0, 0.62, 0);
        kit.ball(0.07, 0, 0.62, 0, '#3f7fa8', 8);
      });
      // 둘레의 유채꽃밭과 청사초롱
      [[-1.2, 0.95], [-1.3, -0.9], [1.3, -0.85]].forEach(([x, z], i) => {
        kit.box(0.62, 0.05, 0.9, x, 0.04, z, '#6f9a4a');
        for (let j = 0; j < 14; j += 1) kit.ball(0.055 + 0.02 * scatter(j + i), x + (scatter(j * 3 + i) - 0.5) * 0.55, 0.14 + 0.06 * scatter(j + 0.4), z + (scatter(j * 7 + i) - 0.5) * 0.8, j % 5 ? '#f2cf4a' : '#f7e27e', 5);
      });
      [-0.62, 0.62].forEach((x) => {
        kit.box(0.05, 0.85, 0.05, x, 0.05, 1.42, '#6b4c34');
        kit.box(0.05, 0.04, 0.24, x, 0.86, 1.5, '#6b4c34');
        kit.box(0.13, 0.1, 0.13, x, 0.7, 1.58, '#2f5fa8');
        kit.box(0.13, 0.1, 0.13, x, 0.6, 1.58, '#c8443a');
        kit.box(0.1, 0.05, 0.1, x, 0.55, 1.58, LAMP);
      });
    },
  },
  himeji: {
    land: '일본', name: '히메지성', called: '히메지성을', gain: ['iron'], at: [34.87, 134.67], big: 2.2, size: 3.2, tall: 6.6, cut: 3.1,
    effect: '백로가 날개를 편 듯 하얀 성이에요. 철광산마다 철이 더 나와요', done: '하얀 성벽이 눈부셔요. 온 세상 철광산이 신나게 캐요',
    needs: [{ stone: 120, wood: 40 }, { wood: 120, cement: 30, iron: 8 }, { tatami: 20, gold: 6, money: 300 }],
    icon: '<path d="m3 26 3-7h16l3 7z" fill="#a9a598"/><path d="M7 14h14v5H7zM9 9h10v3H9zM11 5h6v2h-6z" fill="#fbf9f3"/><path d="M4 15c2-.3 3-1.500 4-3h12c1 1.500 2 2.700 4 3l-1.500 1h-17zM6.500 10c2-.3 2.500-1.500 3.500-3h8c1 1.500 1.500 2.700 3.500 3l-1.500.8h-12zM9 5.500c2-.3 2.500-1.500 3.300-3.500h3.400c.8 2 1.300 3.200 3.300 3.500l-1.500.8h-7z" fill="#5f6b78"/><path d="M10 15.500h2v2h-2zM16 15.500h2v2h-2z" fill="#33302f"/>',
    build(kit) {
      const [stone, tile] = ['#a9a598', '#5f6b78'];
      slab(kit, 4.9, 0.08, 4.7, 0, 0, 0, '#9fae78');
      block(kit, 4.1, 3.4, 1.15, -0.25, 0.05, -0.25, (x, y, z) => (Math.floor(y * 6) % 2 === Math.floor((x + z) * 3 + 40) % 2 ? stone : toneOf(stone, -0.06)));
      // 천수각의 한 층. w, d: 벽, h: 벽 높이, out: 처마
      const level = (w, d, h, x, y, z, out, roof, peak) => {
        kit.box(w, h, d, x, y, z, PURE);
        kit.box(w + 0.03, h * 0.3, d + 0.03, x, y, z, '#e6e2d6');
        const n = Math.max(Math.round(w / 0.42), 2);
        rowOf(n, -w / 2 + 0.24, w / 2 - 0.24, (at, i) => [-1, 1].forEach((s) => kit.box(0.15, 0.2, 0.03, x + at, y + h * 0.42, z + s * (d / 2 + 0.01), i % 2 ? '#4a4440' : LAMP)));
        const m = Math.max(Math.round(d / 0.46), 2);
        rowOf(m, -d / 2 + 0.24, d / 2 - 0.24, (at, i) => [-1, 1].forEach((s) => kit.box(0.03, 0.2, 0.15, x + s * (w / 2 + 0.01), y + h * 0.42, z + at, i % 2 ? LAMP : '#4a4440')));
        kit.within([x, 0, z], 0, 1, () => kit.tileRoof(w + out, d + out, roof, w * (peak ? 0.62 : 0.8), 0.15, y + h, tile));
        kit.box(w + 0.16, 0.06, d + 0.16, x, y + h - 0.05, z, '#f7f4ea');
      };
      // 처마 위에 얹은 세모 박공
      const crest = (x, y, z, w, h, turn = 0) => kit.within([x, y, z], turn, 1, () => {
        kit.triangles([-w / 2, 0, 0.3, w / 2, 0, 0.3, 0, h, 0.3], PURE);
        [-1, 1].forEach((s) => kit.beam([s * w * 0.6, -0.05, 0.32], [0, h + 0.04, 0.32], 0.09, tile));
        kit.triangles([-w * 0.62, -0.04, 0.34, 0, h + 0.05, 0.34, 0, h + 0.05, -0.3, -w * 0.62, -0.04, 0.34, 0, h + 0.05, -0.3, -w * 0.62, -0.04, -0.3], tile);
        kit.triangles([w * 0.62, -0.04, 0.34, 0, h + 0.05, -0.3, 0, h + 0.05, 0.34, w * 0.62, -0.04, 0.34, w * 0.62, -0.04, -0.3, 0, h + 0.05, -0.3], tile);
        kit.box(0.1, 0.12, 0.02, 0, h * 0.34, 0.31, GOLD);
      });
      const [cx, cz] = [-0.25, -0.25];
      level(3, 2.6, 0.75, cx, 1.18, cz, 0.85, 0.42);
      level(2.6, 2.2, 0.62, cx, 2.18, cz, 0.8, 0.42);
      crest(cx, 2.02, cz + 1.32, 1.3, 0.62);
      crest(cx, 2.02, cz - 1.32, 1.3, 0.62, PI);
      level(2.1, 1.75, 0.6, cx, 3.06, cz, 0.78, 0.42);
      [-1, 1].forEach((s) => crest(cx + s * 1.2, 2.88, cz, 1.1, 0.55, (s * PI) / 2));
      level(1.65, 1.35, 0.55, cx, 3.92, cz, 0.72, 0.4);
      crest(cx, 3.76, cz + 0.8, 0.8, 0.42);
      crest(cx, 3.76, cz - 0.8, 0.8, 0.42, PI);
      level(1.3, 1.02, 0.6, cx, 4.72, cz, 0.8, 0.72, true);
      kit.box(0.86, 0.1, 0.1, cx, 5.97, cz, '#4a5562');
      [-1, 1].forEach((s) => {
        kit.box(0.09, 0.26, 0.09, cx + s * 0.42, 6, cz, GOLD);
        kit.box(0.09, 0.09, 0.09, cx + s * 0.36, 6.2, cz, GOLD);
      });
      // 작은 천수각과 성벽, 벚나무
      block(kit, 1.75, 1.45, 0.7, 1.45, 0.05, 1.2, stone);
      level(1.2, 1.1, 0.6, 1.45, 0.75, 1.2, 0.6, 0.34);
      level(0.9, 0.8, 0.5, 1.45, 1.55, 1.2, 0.56, 0.5, true);
      kit.box(2.6, 0.5, 0.16, -0.95, 0.05, 2.05, PURE);
      kit.within([-0.95, 0, 2.05], 0, 1, () => kit.tileRoof(2.7, 0.44, 0.14, 2.5, 0.01, 0.56, tile));
      [[-2, 1.5], [-1.1, 1.6], [2.05, 0], [2, -1.3]].forEach(([x, z], i) => {
        kit.tube(0.04, 0.07, 0.5, x, 0.05, z, '#6b4c3f', 6);
        kit.ball(0.32, x, 0.72, z, '#f3b8cc', 8);
        kit.ball(0.22, x + 0.18, 0.62, z + 0.12, i % 2 ? '#f8d0dd' : '#eda5bf', 7);
      });
    },
  },
  daibutsu: {
    land: '일본', gone: true, name: '가마쿠라 대불', called: '가마쿠라 대불을', gain: ['quiet'], size: 2.6, tall: 4.7, cut: 2,
    effect: '비가 와도 눈이 와도 웃고 있는 청동 부처님이에요. 시끄러운 일터 곁에서도 이웃이 푹 자요', done: '부처님이 눈을 감으니 온 세상이 고요해졌어요. 이제 일터 곁에서도 이웃이 푹 자요',
    needs: [{ stone: 90, wood: 40 }, { copper: 30, coal: 30 }, { copper: 20, gold: 4, money: 300 }],
    icon: '<path d="M3 26h22v-3H3z" fill="#a9a598"/><path d="M4 23c-.5-4 4-5 10-5s10.500 1 10 5z" fill="#5f8f7c"/><path d="M8 19c-.5-5 2-8 6-8s6.500 3 6 8z" fill="#6fa08c"/><circle cx="14" cy="7.500" r="4.300" fill="#6fa08c"/><path d="M9.700 6.500C9.900 3.500 12 2.500 14 1.500c2 1 4.100 2 4.300 5-2.500-1.200-6.100-1.200-8.600 0z" fill="#3f6a5a"/><path d="M11.500 8h1.800M14.700 8h1.800M13 10.200h2" stroke="#2f4f44"/><path d="M11 19.500h6" stroke="#4a7565" stroke-width="1.500"/>',
    build(kit) {
      const [bronze, dark, pale, stone] = ['#6a9a86', '#446f5f', '#83b39e', '#aaa79b'];
      const aged = (x, y) => toneOf(bronze, 0.05 * Math.sin(y * 5 + x * 3) + 0.025);
      const lump = (a, b, c, x, y, z, color = aged, turn = 0) => kit.add(new THREE.SphereGeometry(1, 20, 14).scale(a, b, c), color, x, y, z, turn);
      slab(kit, 4.5, 0.05, 4.5, 0, 0, 0, '#b7b09c');
      slab(kit, 3.6, 0.32, 3.1, 0, 0.05, -0.35, stone);
      slab(kit, 3.3, 0.28, 2.8, 0, 0.37, -0.35, toneOf(stone, 0.05));
      rowOf(7, -1.5, 1.5, (x) => kit.box(0.03, 0.28, 0.02, x, 0.05, 1.21, toneOf(stone, -0.12)));
      [0, 1, 2].forEach((i) => kit.box(0.9, 0.1 * (3 - i), 0.14, 0, 0.05, 1.28 + i * 0.14, toneOf(stone, i % 2 ? 0.05 : -0.03)));
      kit.within([0, 0.65, -0.35], 0, 1, () => {
        // 가부좌한 다리와 옷자락
        lump(1.42, 0.42, 0.95, 0, 0.32, 0.12);
        [-1, 1].forEach((s) => {
          lump(0.56, 0.36, 0.52, s * 0.95, 0.3, 0.36);
          kit.beam([s * 1.2, 0.36, 0.62], [-s * 0.25, 0.3, 1], 0.3, aged);
          [0, 1, 2].forEach((i) => kit.beam([s * (1.28 - i * 0.2), 0.52 - i * 0.02, 0.5 + i * 0.1], [s * (0.4 - i * 0.05), 0.46 - i * 0.06, 0.86 + i * 0.08], 0.05, dark));
        });
        // 몸통과 어깨, 팔
        kit.add(new THREE.CylinderGeometry(0.72, 0.98, 1.5, 22).scale(1, 1, 0.72).translate(0, 0.75, 0), aged, 0, 0.4, -0.06);
        lump(0.98, 0.42, 0.62, 0, 1.8, -0.06);
        [-1, 1].forEach((s) => {
          kit.add(new THREE.CylinderGeometry(0.27, 0.36, 1.2, 12), aged, s * 0.93, 1.25, 0.02);
          lump(0.33, 0.3, 0.33, s * 0.95, 0.68, 0.1);
          kit.beam([s * 0.95, 0.68, 0.16], [s * 0.2, 0.66, 0.78], 0.36, aged);
          // 소매의 주름
          [0.95, 1.2, 1.45].forEach((y, i) => kit.beam([s * 1.2, y, 0.12], [s * 0.86, y - 0.16, 0.34], 0.045, i % 2 ? pale : dark));
          kit.beam([s * 0.52, 2.02, 0.42], [s * 0.1, 1.12, 0.62], 0.09, dark);
          kit.beam([s * 0.66, 1.98, 0.38], [s * 0.2, 0.98, 0.64], 0.06, pale);
        });
        lump(0.4, 0.5, 0.2, 0, 1.62, 0.42, pale);
        // 무릎 위에 포갠 두 손
        lump(0.34, 0.12, 0.22, 0, 0.66, 0.84, pale);
        [-1, 1].forEach((s) => lump(0.09, 0.13, 0.08, s * 0.07, 0.8, 0.86, pale));
        // 살짝 숙인 머리
        kit.tube(0.27, 0.34, 0.3, 0, 2.08, 0.04, aged, 14);
        kit.within([0, 2.78, 0.12], 0, 1, () => {
          lump(0.47, 0.56, 0.47, 0, 0, 0, bronze);
          lump(0.505, 0.44, 0.49, 0, 0.21, -0.06, dark);
          lump(0.24, 0.2, 0.24, 0, 0.62, -0.08, dark);
          // 소라처럼 말린 머리카락
          [[0.1, 0.5, 18], [0.24, 0.47, 17], [0.38, 0.41, 15], [0.5, 0.31, 12]].forEach(([y, r, n], k) => around(n, (a) => {
            if (sin(a) > 0.55 && k === 0) return;
            kit.ball(0.062, cos(a) * r, y, sin(a) * r * 0.97 - 0.06, k % 2 ? '#3b6353' : dark, 5);
          }, k * 0.17));
          around(7, (a) => kit.ball(0.055, cos(a) * 0.19, 0.68, sin(a) * 0.19 - 0.08, '#3b6353', 5));
          kit.ball(0.035, 0, 0.2, 0.44, '#e9f1ea', 6);
          [-1, 1].forEach((s) => {
            lump(0.07, 0.27, 0.1, s * 0.49, -0.09, 0, pale);
            kit.beam([s * 0.07, 0.03, 0.465], [s * 0.27, 0.05, 0.4], 0.034, '#2f4f44');
            kit.beam([s * 0.06, 0.13, 0.46], [s * 0.29, 0.14, 0.38], 0.028, dark);
          });
          kit.box(0.09, 0.22, 0.1, 0, -0.12, 0.44, pale);
          kit.box(0.19, 0.035, 0.05, 0, -0.26, 0.43, '#3f6a5a');
          kit.box(0.12, 0.03, 0.05, 0, -0.31, 0.42, pale);
        });
      });
      // 돌등과 청동 연꽃, 소나무
      [-1, 1].forEach((s) => {
        kit.within([s * 1.55, 0.05, 1.75], 0, 1, () => {
          kit.box(0.34, 0.1, 0.34, 0, 0, 0, stone);
          kit.tube(0.07, 0.09, 0.44, 0, 0.1, 0, stone, 8);
          kit.box(0.3, 0.06, 0.3, 0, 0.54, 0, toneOf(stone, 0.05));
          kit.box(0.2, 0.17, 0.2, 0, 0.6, 0, LAMP);
          block(kit, 0.46, 0.1, 0.16, 0, 0.77, 0, toneOf(stone, -0.06));
        });
        kit.tube(0.13, 0.09, 0.3, s * 0.78, 0.05, 1.86, dark, 10);
        around(6, (a) => kit.beam([s * 0.78, 0.34, 1.86], [s * 0.78 + cos(a) * 0.2, 0.62, 1.86 + sin(a) * 0.2], 0.08, pale));
        kit.beam([s * 1.95, 0, -1.6], [s * 1.85, 1, -1.65], 0.13, '#6b4c3a');
        [[0.95, 0.5], [1.25, 0.38], [1.5, 0.24]].forEach(([y, r]) => kit.tube(0.02, r, 0.4, s * 1.85, y - 0.12, -1.65, '#4a7a4a', 8));
      });
    },
  },
  heaven: {
    land: '중국', name: '톈탄', called: '톈탄을', gain: ['cloth'], at: [39.62, 116.5], big: 2.2, size: 3.3, tall: 5.4, cut: 2.3,
    effect: '하늘에 풍년을 비는 둥근 집이에요. 베틀이 바빠져서 옷감이 더 많이 나와요', done: '하늘이 고개를 끄덕였어요. 온 세상 베틀에서 옷감이 더 많이 나와요',
    needs: [{ stone: 90, wood: 60 }, { wood: 120, brick: 40, copper: 10 }, { silk: 20, gold: 8, money: 300 }],
    icon: '<path d="M1 26h26v-2.500H1zM4 23.500h20v-2H4zM6.500 21.500h15v-2h-15z" fill="#f3efe6"/><path d="M8.500 15h11v4.500h-11z" fill="#b8332b"/><path d="M11 15v4.500M14 15v4.500M17 15v4.500" stroke="#e8b94a"/><path d="M5 15.500 10 11h8l5 4.500zM7.500 11 11 7.500h6l3.500 3.500zM10 7.500 14 3l4 4.500z" fill="#2f5fa8"/><circle cx="14" cy="2.500" r="1.500" fill="#e8b94a"/>',
    build(kit) {
      const [pale, red, blue] = ['#f0ece2', '#b8332b', '#2f5fa8'];
      const tiled = (x, y, z) => (Math.floor((Math.atan2(z, x) / (PI * 2)) * 48 + 48) % 2 ? blue : '#274f8f');
      // 흰 돌 세 단과 난간
      [[3.05, 0.05], [2.55, 0.35], [2.08, 0.65]].forEach(([r, y], i) => {
        kit.tube(r, r + 0.03, 0.3 + (i ? 0 : 0.5), 0, y - (i ? 0 : 0.5), 0, i % 2 ? '#e4dfd1' : pale, 40);
        around(28 - i * 4, (a) => {
          if (Math.abs(Math.sin(a * 2)) < 0.24) return; // 계단이 있는 네 쪽
          kit.box(0.07, 0.24, 0.07, cos(a) * (r - 0.06), y + 0.3, sin(a) * (r - 0.06), pale, -a);
        });
      });
      around(4, (a) => kit.within([0, 0, 0], a, 1, () => {
        for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) kit.box(0.8, 0.1 * (3 - j), 0.1, 0, 0.05 + i * 0.3, 3.05 - i * 0.49 + 0.03 + j * 0.1, j % 2 ? '#d8d2c2' : pale);
        kit.box(0.24, 0.02, 0.5, 0, 0.95, 1.85, '#d8d2c2');
      }));
      kit.within([0, 0.95, 0], 0, 1, () => {
        kit.tube(1.28, 1.28, 1.05, 0, 0, 0, red, 24);
        around(12, (a) => kit.tube(0.075, 0.08, 1.05, cos(a) * 1.4, 0, sin(a) * 1.4, '#c8443a', 8));
        around(12, (a) => kit.within([cos(a) * 1.3, 0.1, sin(a) * 1.3], PI / 2 - a, 1, () => {
          kit.box(0.48, 0.72, 0.06, 0, 0, 0, '#2f6f5f');
          [-0.12, 0.12].forEach((x) => kit.box(0.18, 0.44, 0.03, x, 0.24, 0.035, LAMP));
          kit.box(0.02, 0.72, 0.05, 0, 0, 0.03, GOLD);
        }), PI / 12);
        // 지붕 세 겹. 사이마다 금빛 단청을 두른 벽
        [[2.12, 1.05, 0.62, 1.1], [1.72, 1.95, 0.6, 0.86], [1.34, 2.8, 1.15, 0.05]].forEach(([r, y, h, top], i) => {
          kit.tube(r * 0.72, r * 0.66, 0.16, 0, y - 0.03, 0, '#2f7f6a', 24);
          kit.tube(r * 0.8, r * 0.74, 0.07, 0, y + 0.1, 0, GOLD, 24);
          kit.spun([[r * 0.62, -0.02], [r, 0], [r, 0.07], [mix(r, top, 0.5), h * 0.42], [top, h]], 0, y + 0.15, 0, tiled, 48, 12);
          if (i < 2) {
            kit.tube(top * 0.98, top * 0.98, 0.34, 0, y + h + 0.05, 0, red, 24);
            around(12, (a) => kit.box(0.14, 0.18, 0.04, cos(a) * top, y + h + 0.14, sin(a) * top, LAMP, PI / 2 - a));
          }
        });
        kit.spun([[0.1, 0], [0.24, 0.1], [0.2, 0.28], [0.08, 0.36], [0.12, 0.44], [0.001, 0.56]], 0, 3.98, 0, GOLD, 14, 12);
        kit.box(0.34, 0.46, 0.05, 0, 1.98, 1.36, '#2f4f8f');
        kit.box(0.2, 0.32, 0.02, 0, 2.05, 1.39, GOLD);
      });
    },
  },
  huanghe: {
    land: '중국', name: '황학루', called: '황학루를', gain: ['haul'], at: [30.5, 114.3], big: 2.2, size: 3.1, tall: 6.8, cut: 2.7,
    effect: '노란 학이 구름을 타고 떠난 누각이에요. 짐차도 배도 비행기도 짐을 더 많이 날라요', done: '학이 돌아와 지붕 끝에 앉았어요. 이제 온 세상의 짐이 한결 가벼워요',
    needs: [{ stone: 90, wood: 60 }, { wood: 140, iron: 8 }, { silk: 16, tile: 16, money: 300 }],
    icon: '<path d="M3 26h22v-2.500H3z" fill="#cfc8b6"/><path d="M7.500 18.500h13v5h-13zM9 12.500h10v3H9zM10.500 7h7v2.500h-7z" fill="#a8372b"/><path d="M2.500 19c3-.3 4-1.600 5-3.500h13c1 1.900 2 3.200 5 3.500l-1.500 1h-20zM4.500 13c2.500-.3 3.500-1.500 4.500-3.500h10c1 2 2 3.200 4.500 3.500L22 14H6zM7 7.500C9.500 7 12.500 5 14 2c1.500 3 4.500 5 7 5.500l-1 1H8z" fill="#e6a832"/><path d="M12 20h4v3.500h-4z" fill="#f0d9a0"/>',
    build(kit) {
      const [pale, red, roof, edge] = ['#ded8c8', '#a8372b', '#e2a22e', '#c07f1e'];
      slab(kit, 4.8, 0.05, 4.8, 0, 0, 0, '#c2bba6');
      [[2.05, 0.05, 0.34], [1.72, 0.39, 0.3]].forEach(([w, y, h], k) => {
        slab(kit, w * 2, h, w * 2, 0, y, -0.15, k ? toneOf(pale, 0.03) : toneOf(pale, -0.05));
        around(4, (a) => kit.within([0, y + h, -0.15], a, 1, () => {
          rowOf(9 - k * 2, -w + 0.06, w - 0.06, (x) => { if (Math.abs(x) > 0.5) kit.box(0.07, 0.24, 0.07, x, 0, w - 0.06, PURE); });
          [-1, 1].forEach((s) => kit.box(w - 0.55, 0.05, 0.05, s * (0.55 + (w - 0.55) / 2), 0.14, w - 0.06, PURE));
        }));
      });
      [0, 1, 2, 3, 4].forEach((i) => kit.box(0.95, 0.128 * (5 - i), 0.13, 0, 0.05, 1.7 + i * 0.13 - 0.12, i % 2 ? PURE : pale));
      // 다섯 층. 층마다 기둥과 난간, 끝이 하늘로 솟은 노란 지붕
      const levels = [[2.5, 0.78], [2.2, 0.66], [1.92, 0.62], [1.64, 0.6], [1.34, 0.62]];
      let y = 0.69;
      levels.forEach(([w, h], k) => {
        const last = k === levels.length - 1;
        kit.within([0, y, -0.15], 0, 1, () => {
          kit.box(w * 0.8, h, w * 0.8, 0, 0, 0, '#7d2a22');
          around(4, (a) => kit.within([0, 0, 0], a, 1, () => {
            rowOf(5, -w / 2 + 0.07, w / 2 - 0.07, (x, i) => { if (i < 4) kit.tube(0.05, 0.055, h, x, 0, w / 2 - 0.07, red, 7); });
            rowOf(3, -w * 0.26, w * 0.26, (x) => {
              kit.box(w * 0.2, h * 0.6, 0.03, x, h * 0.12, w * 0.4 + 0.012, '#c9892e');
              kit.box(w * 0.15, h * 0.44, 0.03, x, h * 0.2, w * 0.4 + 0.024, LAMP);
              kit.box(0.02, h * 0.44, 0.03, x, h * 0.2, w * 0.4 + 0.034, '#7d2a22');
            });
            // 난간과 처마 밑의 단청
            if (k) kit.box(w, 0.045, 0.045, 0, 0.17, w / 2 - 0.02, '#d9b45a');
            if (k) rowOf(9, -w / 2 + 0.04, w / 2 - 0.04, (x) => kit.box(0.025, 0.17, 0.025, x, 0, w / 2 - 0.02, red));
            kit.box(w * 0.96, 0.11, 0.06, 0, h - 0.11, w / 2 - 0.05, '#2f6f8f');
            rowOf(7, -w * 0.42, w * 0.42, (x) => kit.box(0.06, 0.07, 0.03, x, h - 0.09, w / 2 - 0.012, GOLD));
          }));
          const [wide, top] = [w + 0.86, last ? 0.98 : 0.36];
          kit.tileRoof(wide, wide, top, last ? 0.03 : w * 0.72, last ? 0.32 : 0.36, h, roof);
          kit.box(w + 0.12, 0.05, w + 0.12, 0, h - 0.03, 0, edge);
          // 네 면에 하나씩 얹은 작은 박공
          if (!last) around(4, (a) => kit.within([0, h + 0.1, 0], a, 1, () => {
            const [s, z, r] = [0.34 - k * 0.02, wide / 2 - 0.2, 0.3];
            kit.triangles([-s, 0, z, s, 0, z, 0, r, z], '#7d2a22');
            kit.triangles([-s * 1.3, -0.05, z + 0.05, 0, r + 0.05, z + 0.05, 0, r + 0.05, z - 0.5, -s * 1.3, -0.05, z + 0.05, 0, r + 0.05, z - 0.5, -s * 1.3, -0.05, z - 0.5], roof);
            kit.triangles([s * 1.3, -0.05, z + 0.05, 0, r + 0.05, z - 0.5, 0, r + 0.05, z + 0.05, s * 1.3, -0.05, z + 0.05, s * 1.3, -0.05, z - 0.5, 0, r + 0.05, z - 0.5], roof);
            kit.beam([0, r + 0.06, z + 0.07], [0, r + 0.06, z - 0.5], 0.05, edge);
          }));
          // 추녀 끝의 풍경
          around(4, (a) => kit.ball(0.05, cos(a) * wide * 0.69, h + (last ? 0.24 : 0.28), sin(a) * wide * 0.69, GOLD, 6), PI / 4);
        });
        y += h + (last ? 0 : 0.3);
      });
      kit.spun([[0.1, 0], [0.17, 0.12], [0.1, 0.24], [0.14, 0.36], [0.06, 0.46], [0.001, 0.72]], 0, y + 0.92, -0.15, GOLD, 12, 12);
      kit.box(0.62, 0.24, 0.05, 0, 1.17, 1.13, '#2a4a6f');
      kit.box(0.46, 0.12, 0.02, 0, 1.23, 1.16, GOLD);
      // 마당에서 춤추는 학 두 마리
      [[-1.35, 0.4, 1], [1.4, -0.5, 0.9]].forEach(([x, turn, k]) => kit.within([x, 0.05, 2.05], turn, k, () => {
        kit.tube(0.2, 0.26, 0.14, 0, 0, 0, '#8f8a7c', 10);
        [-0.04, 0.05].forEach((d) => kit.beam([d, 0.14, 0], [d, 0.52, 0.02], 0.025, '#4a4038'));
        kit.add(new THREE.SphereGeometry(1, 12, 8).scale(0.12, 0.12, 0.22), PURE, 0, 0.6, 0);
        kit.beam([0, 0.64, 0.17], [0, 0.88, 0.28], 0.05, PURE);
        kit.beam([0, 0.88, 0.28], [0, 1.02, 0.24], 0.05, '#33302f');
        kit.ball(0.05, 0, 1.03, 0.26, '#c8443a', 7);
        kit.beam([0, 1.02, 0.28], [0, 1, 0.45], 0.022, '#d9a441');
        [-1, 1].forEach((s) => kit.triangles(s > 0 ? [0.06, 0.66, 0.1, 0.5, 0.95, -0.08, 0.08, 0.62, -0.18, 0.06, 0.66, 0.1, 0.08, 0.62, -0.18, 0.5, 0.95, -0.08] : [-0.06, 0.66, 0.1, -0.08, 0.62, -0.18, -0.5, 0.95, -0.08, -0.06, 0.66, 0.1, -0.5, 0.95, -0.08, -0.08, 0.62, -0.18], '#f3b93c'));
      }));
    },
  },
  greatwall: {
    land: '중국', name: '만리장성', called: '만리장성을', gain: ['keep'], at: [39.8, 98.3], size: 4.6, tall: 6.5, moves: true, start: '서쪽 끝의 관문을 세웠어요. 이제 동쪽으로 이어갈 차례예요',
    effect: '사막에서 바다까지 누운 돌용이에요. 이어질수록 창고마다 칸이 늘어요', done: '용이 드디어 바다에 머리를 담갔어요. 이제 성벽 위를 걸어서 사막까지 갈 수 있어요',
    needs: { stone: 90, wood: 40 },
    stages: [
      { verb: '우웨이까지 잇기', go: '잇기', done: '우웨이까지 이었어요', name: () => '만리장성', gift: '모래바람이 벽에 부딪혀 돌아가요. 낙타들이 벽 그늘에서 낮잠을 자요', needs: { stone: 120, wood: 40 }, months: 7, takes: '일곱 달', seconds: 8, story: '만리장성을 우웨이까지 이었어요' },
      { verb: '인촨까지 잇기', go: '잇기', done: '인촨까지 이었어요', name: () => '만리장성', gift: '황허를 만나는 데까지 가요. 벽 아래에서 포도가 익어요', needs: { stone: 140, water: 40 }, months: 7, takes: '일곱 달', seconds: 8, story: '만리장성을 인촨까지 이었어요' },
      { verb: '피엔관까지 잇기', go: '잇기', done: '피엔관까지 이었어요', name: () => '만리장성', gift: '봉화 하나를 올리면 다음 봉화가 대답해요. 심심할 틈이 없어요', needs: { stone: 100, brick: 90 }, months: 8, takes: '여덟 달', seconds: 8, story: '만리장성을 피엔관까지 이었어요' },
      { verb: '바다링까지 잇기', go: '잇기', done: '바다링까지 이었어요', name: () => '만리장성', gift: '벽돌이 제일 반듯한 데예요. 다들 여기서 사진을 찍어요', needs: { brick: 120, cement: 40 }, months: 8, takes: '여덟 달', seconds: 8, story: '만리장성을 바다링까지 이었어요' },
      { verb: '산하이관까지 잇기', go: '잇기', done: '산하이관까지 이었어요', name: () => '만리장성', gift: '바다가 보이면 다 온 거예요. 돌용이 물을 마시러 가요', needs: { brick: 140, cement: 40, copper: 16, money: 400 }, months: 9, takes: '아홉 달', seconds: 9, story: '중국의 명소, 만리장성을 바다까지 다 이었어요' },
    ],
    icon: '<path d="M0 26c4-5 7-3 10-8s8-4 11-1 5 5 7 9z" fill="#7f9a55"/><path d="M1 22c4-1 6-3 8-6h10c2 3 5 4 8 5v4H1z" fill="#b3a58c"/><path d="M1 20.500h2v2H1zM5 19h2v2H5zM21 18.500h2v2h-2zM25 19.500h2v2h-2z" fill="#cfc3a9"/><path d="M9 9h10v13H9z" fill="#c4b696"/><path d="M8 7h2v3H8zM11 7h2v3h-2zM15 7h2v3h-2zM18 7h2v3h-2z" fill="#cfc3a9"/><path d="M11 13h2v3h-2zM15 13h2v3h-2z" fill="#5a4a3a"/><path d="M12.500 22v-2.500c0-2 3-2 3 0V22z" fill="#5a4a3a"/><path d="M14 1c2 2 2.500 3.500 1.500 6h-3C11.500 4.500 13 3.500 14 1z" fill="#ff9b3a"/>',
    // 지금 끝난 관문만 여기서 그린다. 성벽과 지나온 관문은 greatwall.js가 그린다.
    build(kit, step) {
      wallFort(kit, step);
      if (step < 5) wallWorks(kit);
    },
  },
  registan: {
    land: '우즈베키스탄', name: '레기스탄', called: '레기스탄을', gain: ['price'], at: [38.83, 66.16], big: 2.3, size: 3.4, tall: 4.1, cut: 1.8,
    effect: '비단길 장사꾼이 다 모이는 푸른 광장이에요. 어느 마을에서나 물건값을 더 쳐줘요', done: '비단길이 다시 북적여요. 이제 어느 마을에서나 물건값을 더 쳐줘요',
    needs: [{ stone: 90, wood: 40 }, { brick: 120, cement: 30 }, { carpet: 12, copper: 16, money: 400 }],
    icon: '<path d="M2 26V13h24v13z" fill="#dcb97f"/><path d="M8 26V8h12v18z" fill="#2f9fae"/><path d="M10 26V15c0-3 2.500-4 4-5 1.500 1 4 2 4 5v11z" fill="#24608f"/><path d="M11.500 26V17c0-2 1.500-3 2.500-3.500 1 .5 2.500 1.500 2.500 3.500v9z" fill="#6b4c34"/><path d="M2 26V6h2.500v20zM23.500 26V6H26v20z" fill="#ecd3a0"/><path d="M2 6h2.500V4H2zM23.500 6H26V4h-2.500z" fill="#2f9fae"/><path d="M9 26h10" stroke="#b39b74"/>',
    build(kit) {
      const [sand, sky, deep] = ['#dcb97f', '#2f9fae', '#24608f'];
      const mosaic = (x, y, z) => [sky, deep, '#ecd3a0', sky, '#f3efe6', deep][Math.floor((Math.abs(x) + Math.abs(z)) * 9 + y * 11 + 60) % 6];
      slab(kit, 5.9, 0.06, 5.6, 0, 0, 0, '#cbb083');
      for (let i = 0; i < 6; i += 1) for (let j = 0; j < 6; j += 1) kit.box(0.4, 0.012, 0.4, -1 + i * 0.4, 0.06, 0.1 + j * 0.4, (i + j) % 2 ? '#e2cda2' : '#b9986a');
      // 학교 한 채: 커다란 아치 문, 양쪽 날개, 첨탑
      const school = (x, z, turn, size, domes) => kit.within([x, 0.06, z], turn, size, () => {
        kit.box(3.1, 1.3, 1.15, 0, 0, -0.55, sand);
        // 뒷벽의 아치 무늬
        rowOf(5, -1.2, 1.2, (at, i) => {
          kit.box(0.42, 0.86, 0.04, at, 0.14, -1.13, i % 2 ? sky : deep);
          kit.box(0.26, 0.6, 0.03, at, 0.2, -1.155, i % 2 ? deep : sky);
        });
        kit.box(3.12, 0.05, 0.05, 0, 1.12, -1.13, sky);
        kit.box(3.16, 0.12, 1.2, 0, 1.26, -0.55, deep);
        [-1, 1].forEach((s) => {
          [0.92, 1.32].forEach((at) => [0.14, 0.74].forEach((y) => {
            kit.box(0.32, 0.46, 0.05, s * at, y, 0.03, sky);
            kit.box(0.2, 0.34, 0.03, s * at, y + 0.02, 0.055, y > 0.5 ? LAMP : '#6b4c34');
          }));
          kit.tube(0.13, 0.18, 2.5, s * 1.68, 0, -0.1, mosaic, 12);
          kit.tube(0.2, 0.15, 0.16, s * 1.68, 2.5, -0.1, sand, 12);
          kit.tube(0.16, 0.16, 0.1, s * 1.68, 2.66, -0.1, deep, 12);
        });
        kit.floors(1.42, 2.15, 0.6, 0, 0, -0.32, mosaic);
        kit.archWall(1.36, 2.12, 0.16, 0.86, 1.6, deep, '#c99b5c', 0, 0.02, 0);
        [-1, 1].forEach((s) => kit.box(0.09, 2.08, 0.03, s * 0.6, 0.02, 0.165, sand));
        kit.box(1.3, 0.1, 0.03, 0, 1.98, 0.165, sand);
        [-1, 1].forEach((s) => rowOf(9, 0.12, 1.84, (y, i) => kit.box(0.07, 0.07, 0.02, s * 0.5, y, 0.17, i % 2 ? sky : '#f3efe6')));
        rowOf(9, -0.42, 0.42, (x, i) => kit.box(0.06, 0.06, 0.02, x, 1.88, 0.17, i % 2 ? '#f3efe6' : sky));
        kit.box(0.42, 0.8, 0.03, 0, 0.02, 0.06, '#6b4c34');
        kit.box(0.5, 0.3, 0.03, 0, 1, 0.06, LAMP);
        kit.box(1.5, 0.1, 0.72, 0, 2.12, -0.3, deep);
        // 해를 등진 호랑이가 있던 자리
        [-1, 1].forEach((s) => kit.tube(0.13, 0.13, 0.03, s * 0.46, 1.78, 0.17, '#f0a03a', 12));
        domes.forEach(([dx, r]) => {
          kit.tube(r * 0.86, r * 0.86, 0.36, dx, 1.3, -0.62, mosaic, 18);
          kit.spun([[r * 0.88, 0], [r, r * 0.4], [r * 0.82, r * 0.95], [r * 0.3, r * 1.36], [0.01, r * 1.52]], dx, 1.66, -0.62, (px, y, pz) => (Math.floor((Math.atan2(pz, px) / (PI * 2)) * 28 + 28) % 2 ? sky : '#3fb4c0'), 28, 12);
          kit.tube(0.015, 0.02, 0.26, dx, 1.62 + r * 1.5, -0.62, GOLD, 5);
        });
      });
      school(0, -1.45, 0, 1.2, [[-1.05, 0.44]]);
      school(-1.82, 0.72, PI / 2, 0.98, [[-1, 0.36], [1, 0.36]]);
      school(1.82, 0.72, -PI / 2, 0.98, [[-1, 0.42], [1, 0.42]]);
      [[-0.7, 2.3, '#c8443a'], [0.75, 2.2, '#f0c65c']].forEach(([x, z, cloth]) => {
        kit.box(0.5, 0.06, 0.34, x, 0.07, z, cloth);
        [-0.14, 0.04, 0.17].forEach((d, i) => kit.tube(0.05, 0.06, 0.12, x + d, 0.12, z, ['#2f9fae', '#e8862e', '#8a5c34'][i], 7));
      });
    },
  },
  taj: {
    land: '인도', name: '타지마할', called: '타지마할을', gain: ['silver', 'jade', 'gold', 'gem'], at: [27.2, 78], big: 2.5, size: 3.4, tall: 5.2, cut: 2,
    effect: '사랑을 대리석으로 지으면 이렇게 돼요. 광산마다 은과 옥, 금과 보석이 더 나와요', done: '달빛에 대리석이 숨을 쉬어요. 온 세상 광산에서 은, 옥, 금, 보석이 더 나와요',
    needs: [{ stone: 90, wood: 40 }, { marble: 24, cement: 40 }, { gem: 8, jade: 8, money: 500 }],
    icon: '<path d="M1 26h26v-3H1z" fill="#e2d8c6"/><path d="M6 13h16v10H6z" fill="#fbf9f3"/><path d="M11 23v-5c0-2 2-3 3-3.500 1 .5 3 1.500 3 3.500v5z" fill="#b8a98c"/><path d="M9 13c-2.500-5 3-7 5-11 2 4 7.500 6 5 11z" fill="#fbf9f3"/><path d="M9 13h10v1.200H9z" fill="#c9bda2"/><path d="M2 23V8h1.600v15zM24.400 23V8H26v15z" fill="#fbf9f3"/><circle cx="2.800" cy="7" r="1.300" fill="#fbf9f3"/><circle cx="25.200" cy="7" r="1.300" fill="#fbf9f3"/><path d="M14 0v3" stroke="#e8b94a"/>',
    build(kit) {
      const [pale, soft, dark] = [PURE, '#e9e2d3', '#b8a98c'];
      slab(kit, 5.7, 0.06, 5.7, 0, 0, 0, '#9fae78');
      slab(kit, 4.7, 0.42, 3.7, 0, 0.06, -0.85, '#efe9dc');
      kit.box(4.78, 0.07, 3.78, 0, 0.44, -0.85, pale);
      rowOf(9, -2, 2, (x) => kit.box(0.26, 0.24, 0.03, x, 0.14, 1.01, dark));
      [0, 1, 2].forEach((i) => kit.box(1, 0.15 * (3 - i), 0.13, 0, 0.04, 1.1 + i * 0.12, i % 2 ? pale : soft)); // 대리석 단으로 오르는 계단
      // 연못
      kit.box(1, 0.05, 1.5, 0, 0.06, 1.98, soft);
      kit.box(0.78, 0.02, 1.4, 0, 0.1, 1.98, '#4f9fb8');
      [-1, 1].forEach((s) => [1.45, 1.95, 2.45].forEach((z) => {
        kit.spun([[0.05, 0], [0.13, 0.18], [0.1, 0.5], [0.001, 0.8]], s * 0.75, 0.06, z, '#3f6b45', 8, 7);
        kit.box(1.05, 0.02, 0.36, s * 1.65, 0.06, z, '#7fae62');
      }));
      kit.within([0, 0.51, -0.85], 0, 1, () => {
        kit.tube(1.38, 1.38, 1.36, 0, 0, 0, pale, 8, PI / 8);
        kit.tube(1.43, 1.43, 0.08, 0, 1.34, 0, soft, 8, PI / 8);
        around(4, (a) => kit.within([sin(a) * 1.22, 0, cos(a) * 1.22], a, 1, () => {
          kit.box(1, 1.62, 0.2, 0, 0, -0.02, pale);
          kit.archWall(0.98, 1.62, 0.1, 0.62, 1.25, pale, dark, 0, 0, 0.08);
          kit.box(0.3, 0.62, 0.03, 0, 0, 0.14, '#7c6a4c');
          kit.box(0.36, 0.26, 0.03, 0, 0.74, 0.14, LAMP);
          kit.box(1.02, 0.05, 0.24, 0, 1.6, 0, soft);
          [-0.5, 0.5].forEach((x) => kit.tube(0.035, 0.035, 1.8, x, 0, 0.16, soft, 6));
        }));
        around(4, (a) => kit.within([sin(a) * 1.3, 0, cos(a) * 1.3], a, 1, () => [0.1, 0.74].forEach((y) => {
          kit.box(0.42, 0.5, 0.04, 0, y, 0, soft);
          kit.box(0.28, 0.38, 0.05, 0, y + 0.02, 0.01, y > 0.5 ? LAMP : dark);
        })), PI / 4);
        kit.tube(0.8, 0.84, 0.5, 0, 1.4, 0, pale, 28);
        kit.tube(0.84, 0.84, 0.05, 0, 1.6, 0, dark, 28);
        kit.spun([[0.8, 0], [0.98, 0.36], [0.94, 0.76], [0.6, 1.24], [0.2, 1.56], [0.03, 1.74]], 0, 1.9, 0, pale, 28, 18);
        kit.spun([[0.05, 0], [0.12, 0.06], [0.03, 0.14], [0.08, 0.24], [0.02, 0.32], [0.001, 0.52]], 0, 3.6, 0, GOLD, 10, 12);
        around(4, (a) => kit.within([cos(a) * 0.98, 1.42, sin(a) * 0.98], 0, 1, () => {
          around(6, (b) => kit.tube(0.025, 0.025, 0.36, cos(b) * 0.2, 0, sin(b) * 0.2, pale, 5));
          kit.tube(0.28, 0.28, 0.04, 0, 0.35, 0, soft, 12);
          onion(kit, 0.24, 0.44, 0, 0.38, 0, pale, 12);
        }), PI / 4);
      });
      [-1, 1].forEach((s) => [-2.5, 0.8].forEach((z) => {
        kit.tube(0.1, 0.17, 2.7, s * 2.13, 0.5, z, pale, 12);
        [1.3, 2.1, 2.9].forEach((y) => kit.tube(0.2, 0.16, 0.07, s * 2.13, y, z, soft, 12));
        around(6, (b) => kit.tube(0.02, 0.02, 0.24, s * 2.13 + cos(b) * 0.11, 3.2, z + sin(b) * 0.11, pale, 4));
        onion(kit, 0.17, 0.34, s * 2.13, 3.42, z, pale, 10);
      }));
    },
  },
  meenakshi: {
    land: '인도', name: '미낙시 사원', called: '미낙시 사원을', gain: ['breed'], at: [9.85, 78.1], big: 2.4, size: 3.4, tall: 6.4, cut: 2.2,
    effect: '탑마다 조각이 천오백 개, 같은 얼굴은 하나도 없대요. 목장마다 새끼가 더 빨리 태어나요', done: '조각들이 밤마다 춤을 춰요. 온 세상 목장에 새끼가 더 빨리 태어나요',
    needs: [{ stone: 120, wood: 40 }, { stone: 120, brick: 40, cement: 50 }, { marble: 14, gold: 8, glass: 6, money: 400 }],
    icon: '<path d="M1 27v-5h26v5z" fill="#c2503e"/><path d="M4 22h2v5H4zM9 22h2v5H9zM17 22h2v5h-2zM22 22h2v5h-2z" fill="#f3ead8"/><path d="M6 27v-6h16v6z" fill="#c9b08a"/><path d="M7 17h14v4H7z" fill="#3fa7a0"/><path d="M8 13h12v4H8z" fill="#e06c8a"/><path d="M9 9.500h10V13H9z" fill="#f0b93a"/><path d="M10 6.500h8v3h-8z" fill="#5b7fd0"/><path d="M9.500 6.500c0-4 9-4 9 0z" fill="#3fa7a0"/><path d="M11 3.500V1.500M14 3V1M17 3.500V1.500" stroke="#e8b94a" stroke-width="1.200"/><path d="M12 27v-4h4v4z" fill="#4a3426"/><path d="M9 18h1.500v2.500H9zM12 18h1.500v2.500H12zM15 18h1.500v2.500H15zM18 18h1.500v2.500H18zM10.500 14H12v2.500h-1.500zM13.500 14H15v2.500h-1.500zM16.500 14H18v2.500h-1.500z" fill="#fbf3df"/>',
    build(kit) {
      const cream = '#f3e6cf';
      const skins = ['#3fa7a0', '#e06c8a', '#f0b93a', '#5b7fd0', '#8fbf5a', '#e8833a', '#b86fc0', '#f7f0de'];
      const pick = (n) => skins[Math.floor(scatter(n) * skins.length)];
      slab(kit, 5.8, 0.1, 5.8, 0, 0, 0, '#d8c29c');
      for (let i = 0; i < 6; i += 1) for (let j = 0; j < 6; j += 1) if ((i + j) % 2) kit.box(0.9, 0.012, 0.9, -2.35 + i * 0.94, 0.1, -2.35 + j * 0.94, '#cdb58d');
      // 붉은 줄과 흰 줄을 칠한 담
      const fence = (long, x, z, turn) => kit.within([x, 0.1, z], turn, 1, () => {
        const n = Math.round(long / 0.2);
        for (let i = 0; i < n; i += 1) kit.box(long / n, 0.5, 0.16, -long / 2 + (i + 0.5) * (long / n), 0, 0, i % 2 ? '#c2503e' : '#f3ead8');
        kit.box(long, 0.06, 0.22, 0, 0.5, 0, '#e9d7b4');
      });
      [-1, 1].forEach((s) => { fence(1.3, s * 2.06, 2.62, 0); fence(5.2, s * 2.7, 0, PI / 2); fence(1.75, s * 1.85, -2.7, 0); });
      // 고푸람: 위로 갈수록 좁아지는 층마다 알록달록한 조각이 서 있다.
      const gopuram = (x, z, turn, big, levels, seed) => kit.within([x, 0.1, z], turn, big, () => {
        kit.box(2.1, 1, 1.3, 0, 0, 0, '#c9b08a');
        [-1, 1].forEach((s) => {
          rowOf(7, -0.96, 0.96, (at) => { if (Math.abs(at) > 0.35) kit.box(0.09, 0.9, 0.07, at, 0, s * 0.67, '#dcc6a0'); });
          kit.box(0.62, 0.86, 0.04, 0, 0, s * 0.66, '#e9d7b4');
          kit.box(0.42, 0.74, 0.05, 0, 0, s * 0.67, '#4a3426');
          kit.box(0.26, 0.4, 0.03, 0, 0, s * 0.695, LAMP);
        });
        kit.box(2.24, 0.1, 1.44, 0, 0.96, 0, '#e9d7b4');
        let y = 1.06;
        for (let k = 0; k < levels; k += 1) {
          const f = k / levels;
          const [w, d, h] = [2 - 1.02 * f, 1.18 - 0.52 * f, 0.5 - 0.17 * f];
          kit.box(w - 0.1, h, d - 0.1, 0, y, 0, skins[(k + seed) % 5]);
          kit.box(w + 0.08, 0.055, d + 0.08, 0, y + h - 0.055, 0, cream);
          kit.box(w + 0.02, 0.04, d + 0.02, 0, y, 0, pick(k * 3.3 + seed));
          const figure = (px, pz, n) => {
            kit.box(0.1, h * 0.42, 0.09, px, y + 0.04, pz, pick(n));
            kit.box(0.17, h * 0.1, 0.07, px, y + 0.04 + h * 0.28, pz, pick(n + 0.4));
            kit.box(0.075, h * 0.19, 0.075, px, y + 0.04 + h * 0.43, pz, '#d99b6c');
            kit.box(0.09, h * 0.09, 0.09, px, y + 0.04 + h * 0.62, pz, GOLD);
          };
          const many = Math.max(7 - Math.floor(k / 2), 5);
          rowOf(many, -w / 2 + 0.12, w / 2 - 0.12, (px, i) => [-1, 1].forEach((s) => {
            if (i !== (many - 1) / 2 || many % 2 === 0) return figure(px, s * (d / 2 - 0.02), i * 1.7 + k * 5.3 + s + seed);
            kit.box(0.2, h * 0.66, 0.05, px, y + 0.03, s * (d / 2 - 0.04), cream);
            return kit.box(0.12, h * 0.5, 0.05, px, y + 0.03, s * (d / 2 - 0.025), LAMP);
          }));
          rowOf(3, -d / 2 + 0.16, d / 2 - 0.16, (pz, i) => [-1, 1].forEach((s) => kit.within([s * (w / 2 - 0.02), 0, pz], PI / 2, 1, () => figure(0, 0, i * 2.9 + k * 3.7 + s + seed))));
          y += h;
        }
        // 배를 엎어놓은 듯한 지붕과 금빛 항아리들
        kit.box(0.94, 0.14, 0.62, 0, y, 0, '#e06c8a');
        kit.add(new THREE.CylinderGeometry(0.34, 0.34, 0.96, 18).rotateZ(PI / 2), '#3fa7a0', 0, y + 0.2, 0);
        rowOf(5, -0.36, 0.36, (px) => kit.add(new THREE.CylinderGeometry(0.352, 0.352, 0.05, 18).rotateZ(PI / 2), '#f0b93a', px, y + 0.2, 0));
        [-1, 1].forEach((s) => {
          kit.add(new THREE.CylinderGeometry(0.43, 0.43, 0.08, 18).rotateZ(PI / 2), '#e8833a', s * 0.5, y + 0.22, 0);
          kit.add(new THREE.CylinderGeometry(0.29, 0.29, 0.1, 16).rotateZ(PI / 2), '#f7f0de', s * 0.505, y + 0.22, 0);
          kit.add(new THREE.CylinderGeometry(0.13, 0.13, 0.13, 12).rotateZ(PI / 2), GOLD, s * 0.5, y + 0.22, 0);
          kit.tube(0.001, 0.07, 0.2, s * 0.5, y + 0.62, 0, '#e8833a', 6);
        });
        rowOf(5, -0.34, 0.34, (px) => kit.spun([[0.02, 0], [0.065, 0.06], [0.05, 0.12], [0.02, 0.15], [0.04, 0.2], [0.001, 0.32]], px, y + 0.52, 0, GOLD, 8, 7));
      });
      gopuram(0, 1.95, 0, 1.12, 8, 0);
      gopuram(0, -2.2, 0, 0.72, 6, 2);
      [-1, 1].forEach((s) => gopuram(s * 2.28, -0.5, PI / 2, 0.56, 5, 3 + s));
      // 금빛 연꽃이 뜬 못
      kit.within([-0.88, 0.1, -0.45], 0, 1, () => {
        [[1.4, 0.16], [1.2, 0.11], [1, 0.06]].forEach(([w, h], i) => kit.box(w, h, w * 1.1, 0, 0, 0, i % 2 ? '#c9b08a' : '#e9d7b4'));
        kit.box(1.12, 0.02, 1.24, 0, 0.155, 0, '#3f97a8');
        around(8, (a) => kit.add(new THREE.ConeGeometry(0.07, 0.26, 4).rotateX(0.7).rotateY(PI / 2 - a), GOLD, cos(a) * 0.13, 0.24, sin(a) * 0.13));
        kit.tube(0.05, 0.08, 0.16, 0, 0.17, 0, '#f7df94', 8);
        [[-0.36, 0.4], [0.38, -0.36], [0.34, 0.42]].forEach(([x, z]) => kit.tube(0.1, 0.1, 0.012, x, 0.175, z, '#6fae62', 9));
      });
      // 금을 입힌 안쪽 사당
      kit.within([0.95, 0.1, -0.45], 0, 1, () => {
        kit.box(1.2, 0.14, 1.2, 0, 0, 0, '#e9d7b4');
        kit.box(0.86, 0.6, 0.86, 0, 0.14, 0, '#c9b08a');
        around(4, (a) => { kit.box(0.24, 0.42, 0.04, sin(a) * 0.43, 0.14, cos(a) * 0.43, LAMP, a); kit.tube(0.05, 0.06, 0.6, sin(a + PI / 4) * 0.68, 0.14, cos(a + PI / 4) * 0.68, '#c2503e', 7); });
        kit.box(1.16, 0.08, 1.16, 0, 0.74, 0, cream);
        [[0.8, 0.2], [0.62, 0.2], [0.46, 0.18]].forEach(([w, h], i) => { kit.box(w, h, w, 0, 0.82 + i * 0.2, 0, i % 2 ? '#d8a63a' : GOLD); });
        kit.spun([[0.2, 0], [0.32, 0.14], [0.24, 0.32], [0.06, 0.44], [0.08, 0.5], [0.001, 0.68]], 0, 1.4, 0, GOLD, 14, 12);
      });
      // 문 앞을 지키는 소 난디
      [-1, 1].forEach((s) => kit.within([s * 1.86, 0.1, 2.05], 0, 1, () => {
        kit.box(0.56, 0.16, 0.8, 0, 0, 0, '#e9d7b4');
        kit.box(0.34, 0.24, 0.52, 0, 0.16, -0.06, '#8d8377');
        kit.ball(0.13, 0, 0.42, -0.02, '#8d8377', 8);
        kit.box(0.18, 0.2, 0.22, 0, 0.36, 0.26, '#978c80');
        [-0.08, 0.08].forEach((x) => kit.tube(0.005, 0.025, 0.12, x, 0.54, 0.22, cream, 5));
        kit.box(0.36, 0.05, 0.3, 0, 0.36, -0.1, '#e8833a');
      }));
    },
  },
  pyramid: {
    land: '이집트', name: '기자의 피라미드', called: '기자의 피라미드를', gain: ['stone'], at: [28.7, 31.6], size: 15.5, tall: 7.2, climb: 12, buds: true,
    effect: '사천 년을 버틴 돌쌓기 솜씨예요. 하나씩 솟을 때마다 채석장에 돌이 더 쌓여요', done: '금빛 꼭대기 셋이 나란히 반짝여요. 온 세상 채석장에 돌이 더 쌓여요',
    needs: { stone: 110, wood: 40 },
    stages: [
      { verb: '대피라미드 쌓기', go: '쌓기', done: '대피라미드 아랫단 완성', name: () => '기자의 피라미드', gift: '흙으로 비탈길을 내고 돌을 끌어 올려요. 영차, 영차!', needs: { stone: 150, wood: 30, water: 40 }, months: 7, takes: '일곱 달', seconds: 8, tall: 4.4, story: '대피라미드의 아랫단을 쌓았어요' },
      { verb: '대피라미드 끝까지 쌓기', go: '쌓기', done: '대피라미드 완성', name: () => '기자의 피라미드', gift: '꼭대기에 서면 사막이 한눈에 보여요. 걸어서 올라가 봐요', needs: { stone: 180, water: 40, papyrus: 10 }, months: 8, takes: '여덟 달', seconds: 8, tall: 7.2, story: '대피라미드를 꼭대기까지 쌓았어요' },
      { verb: '카프라의 피라미드와 스핑크스 세우기', go: '세우기', done: '스핑크스 완성', name: () => '기자의 피라미드', gift: '스핑크스가 문제를 내겠대요. 답은 늘 사람이에요', needs: { stone: 200, brick: 60, copper: 8 }, months: 8, takes: '여덟 달', seconds: 8, tall: 7.2, story: '카프라의 피라미드와 스핑크스를 세웠어요' },
      { verb: '멘카우라와 왕비들의 피라미드 세우기', go: '완성하기', done: '피라미드 완성', name: () => '기자의 피라미드', gift: '막내 피라미드까지 다 모였어요. 꼭대기마다 금을 씌워서 해가 두 번 떠요', needs: { stone: 160, papyrus: 12, gold: 12, money: 400 }, months: 8, takes: '여덟 달', seconds: 8, story: '이집트의 명소, 기자의 피라미드를 모두 완성했어요' },
    ],
    icon: '<path d="M14 3 27 25H1z" fill="#e2bb83"/><path d="M14 3 27 25h-9z" fill="#c2965c"/><path d="m14 3 3 5h-6z" fill="#e8b94a"/><path d="M8.500 13h10M6 17h14.500M3.500 21H23" stroke="#b98a52" stroke-width=".8"/><path d="M3 25v-3h5v-2.500h3V25z" fill="#d6a86c"/>',
    // 북동쪽부터 쿠푸(대피라미드), 카프라, 멘카우라. step: 몇 번째 단계까지 그릴지, only: 그 단계에서 새로 생기는 것만 그릴지(솟아오르는 모습에 쓴다)
    build(kit, step, only) {
      const has = (n) => (only ? step === n : step >= n);
      const sand = '#dcb27a';
      const worn = (i, k = 0.08) => toneOf(sand, (scatter(i) - 0.5) * k + 0.015 * (i % 2));
      // 층층이 쌓은 피라미드. rows: 층의 수, to: 거기까지만 쌓는다, paint(층): 그 층의 색
      const piled = (x, z, half, high, rows, { to = rows, paint = worn, cap } = {}) => kit.within([x, 0, z], 0, 1, () => {
        const h = high / rows;
        for (let i = 0; i < to; i += 1) {
          const wide = half * 2 * (1 - i / (rows + 0.55));
          kit.box(wide, h + 0.01 + (i ? 0 : 0.45), wide, 0, i ? i * h : -0.45, 0, paint(i));
          // 비바람에 닳은 돌이 조금씩 튀어나와 있다.
          const n = Math.round(wide * 0.9);
          if (i < rows - 2) around(4, (a, s) => kit.within([sin(a) * wide / 2, i * h, cos(a) * wide / 2], a, 1, () => {
            for (let j = 0; j < n; j += 1) kit.box(0.24 + 0.3 * scatter(i * 7 + j + s * 31), h * 0.92, 0.1, (scatter(i * 9 + j * 3 + s) - 0.5) * wide * 0.92, 0, -0.02, toneOf(paint(i), (scatter(i + j * 3 + s) - 0.55) * 0.09));
          }));
        }
        if (cap) block(kit, half * 0.36, 0.02, high * 0.2, 0, high * 0.86, 0, GOLD);
      });
      const king = [5.4, -5.6]; // 대피라미드의 한가운데
      if (has(1)) kit.tube(14.9, 15.3, 0.5, 0, -0.46, 0, '#dfbb80', 48); // 모래를 고른 넓은 마당
      // 흙으로 낸 비탈길과 기중기: 아랫단을 쌓는 동안에만 있다.
      if (step === 1) {
        piled(...king, 5.2, 6.8, 17, { to: 8 });
        kit.within([king[0], 0, king[1] + 2.75], 0, 1, () => {
          const [top, long, w] = [3.2, 9.4, 1.25];
          kit.triangles([-w, top, 0, -w, 0, long, w, 0, long, -w, top, 0, w, 0, long, w, top, 0, -w - 0.7, -0.3, 0, -w - 0.7, -0.3, long, -w, top, 0, -w, top, 0, -w - 0.7, -0.3, long, -w, 0, long, w, top, 0, w + 0.7, -0.3, long, w + 0.7, -0.3, 0, w, top, 0, w, 0, long, w + 0.7, -0.3, long], '#c79f66');
          rowOf(8, 1, long - 0.8, (z) => kit.box(1.9, 0.05, 0.14, 0, top * (1 - z / long) + 0.0, z, '#8a6a4a'));
          kit.within([0.1, top * (1 - 5 / long) + 0.05, 5], 0, 1, () => { kit.add(new THREE.BoxGeometry(0.8, 0.5, 0.7).rotateX(0.33), '#e6c795', 0, 0.3, 0); });
        });
        kit.within([king[0] - 1.6, 3.2, king[1] - 0.6], 0.5, 1, () => craneOf(kit, 0, 0, 2.1, 0));
        [[1.4, 1.2], [1.9, 0.9], [1.6, 0.4], [-1.9, 1.8]].forEach(([x, z], i) => kit.box(0.5, 0.36, 0.42, king[0] + x, 3.2, king[1] + z, worn(i + 40), i * 0.3));
        [[-1.4, 2.6], [-0.8, 2.7], [-1.1, 2.65], [-2.6, 4.4]].forEach(([x, z], i) => kit.box(0.52, 0.36, 0.42, x, i === 2 ? 0.36 : 0, z, worn(i + 50), i * 0.2));
      }
      if (has(2)) {
        piled(...king, 5.2, 6.8, 17);
        kit.within([king[0], 0, king[1] + 5.05], 0, 1, () => {
          kit.box(1.5, 1.25, 0.6, 0, -0.1, 0, toneOf(sand, 0.06));
          kit.box(0.62, 0.92, 0.08, 0, 0, 0.3, '#3b2d22');
          kit.beam([-0.62, 0.98, 0.33], [0, 1.4, 0.33], 0.12, toneOf(sand, 0.1));
          kit.beam([0.62, 0.98, 0.33], [0, 1.4, 0.33], 0.12, toneOf(sand, 0.1));
          [-0.62, 0.62].forEach((x) => { kit.tube(0.1, 0.06, 0.5, x, 0, 0.42, '#6a5f52', 8); kit.tube(0.001, 0.09, 0.26, x, 0.5, 0.42, LAMP, 6); });
        });
        // 서쪽 마당에 줄지어 선 신하들의 낮은 무덤
        for (let i = 0; i < 4; i += 1) for (let j = 0; j < 3; j += 1) kit.box(1.15, 0.7, 0.62, -7.4 + i * 1.75, -0.32, -10.4 + j * 1.35 + (i === 0 && j === 0 ? 0.5 : 0), worn(i * 3 + j + 60, 0.12));
      }
      if (has(3)) {
        // 카프라: 꼭대기에 하얀 겉돌이 남아 있다.
        piled(-5.3, 0.7, 4.9, 6.7, 17, { to: 13, paint: (i) => worn(i + 20) });
        block(kit, 2.62, 0.05, 2.02, -5.3, 4.92, 0.7, '#f1e4c8');
        // 피라미드에서 스핑크스 곁의 신전까지 내려가는 길
        kit.beam([-0.5, 0.0, 1.6], [4.1, 0.0, 6.3], 0.5, '#cfae7c');
        kit.within([5.4, 0, 6.9], 0, 1, () => {
          slab(kit, 2.6, 0.06, 2, 0, 0, 0, '#cdb084');
          rowOf(4, -1, 1, (x) => [-0.7, 0.1].forEach((z) => kit.box(0.24, 1.05, 0.24, x, 0.06, z, toneOf('#b98a6a', (x + z) * 0.03))));
          [-0.7, 0.1].forEach((z) => kit.box(2.35, 0.2, 0.3, 0, 1.11, z, '#c69a78'));
        });
        // 해가 뜨는 동쪽을 보는 스핑크스
        kit.within([6.4, 0, 3.7], PI / 2, 2.7, () => {
          kit.box(1.02, 0.5, 2.3, 0, -0.42, 0.1, toneOf(sand, -0.05));
          kit.box(0.52, 0.36, 1.2, 0, 0.08, -0.28, sand);
          [-0.27, 0.27].forEach((x) => { kit.ball(0.24, x, 0.26, -0.72, toneOf(sand, 0.02), 9); kit.box(0.15, 0.13, 0.5, x * 1.05, 0.08, -0.5, sand); });
          [-0.19, 0.19].forEach((x) => { kit.box(0.17, 0.15, 0.86, x, 0.08, 0.62, sand); kit.box(0.18, 0.12, 0.12, x, 0.08, 1.06, toneOf(sand, 0.04)); });
          kit.box(0.46, 0.5, 0.34, 0, 0.12, 0.2, toneOf(sand, 0.02));
          kit.box(0.56, 0.3, 0.32, 0, 0.58, 0.18, '#c99b5c');
          kit.box(0.48, 0.2, 0.34, 0, 0.84, 0.18, '#c99b5c');
          [0.62, 0.72, 0.82, 0.92].forEach((y) => kit.box(y > 0.85 ? 0.5 : 0.58, 0.035, 0.345, 0, y, 0.18, '#3f7fa8'));
          kit.box(0.3, 0.38, 0.12, 0, 0.6, 0.34, toneOf(sand, 0.06));
          [-0.075, 0.075].forEach((x) => kit.box(0.06, 0.04, 0.02, x, 0.82, 0.402, '#33302f'));
          kit.box(0.05, 0.06, 0.02, 0, 0.74, 0.402, '#b98a52');
          kit.box(0.12, 0.025, 0.02, 0, 0.68, 0.402, '#8a5f40');
          kit.beam([0.24, 0.14, -0.86], [0.36, 0.16, -0.3], 0.06, toneOf(sand, -0.04));
        });
        [[9.6, 6.6, 1.3], [10.5, 5.7, 1], [9.9, 7.9, 0.9]].forEach(([x, z, k]) => {
          kit.beam([x, -0.1, z], [x + 0.2, 1.7 * k, z], 0.15, '#8a6a4a');
          around(8, (a) => kit.beam([x + 0.2, 1.7 * k, z], [x + 0.2 + cos(a) * 0.85, 1.5 * k, z + sin(a) * 0.85], 0.12, '#5f8f4a'));
        });
      }
      if (has(4)) {
        // 멘카우라: 아랫단에 붉은 화강암을 둘렀다. 곁에는 왕비들의 작은 피라미드 셋
        piled(-6.4, 8.7, 2.5, 3.4, 9, { paint: (i) => (i < 2 ? toneOf('#b9795a', (i % 2) * 0.03) : worn(i + 30)), cap: true });
        [-2.2, 0.4, 3].forEach((x, i) => piled(x, 11.2, 1.1, 1.45, 4 + (i === 0), { paint: (n) => worn(n + 10 * i) }));
        block(kit, 1.9, 0.02, 1.3, king[0], 5.92, king[1], GOLD);
        block(kit, 1.5, 0.02, 1.18, -5.3, 5.86, 0.7, GOLD);
      }
    },
  },
  eiffel: {
    land: '프랑스', name: '에펠탑', called: '에펠탑을', gain: ['fun'], at: [48.86, 2.29], big: 2.6, size: 3, tall: 9, cut: 2.9,
    effect: '철로 뜬 레이스예요. 편의시설과 꾸미기가 이웃을 두 배로 신나게 해요', done: '저녁마다 탑이 반짝여요. 온 세상 이웃이 두 배로 신났어요',
    needs: [{ stone: 90, cement: 40 }, { iron: 30, coal: 40 }, { iron: 20, glass: 12, copper: 12, money: 400 }],
    icon: '<path d="M14 1v5" stroke="#8a6a4f" stroke-width="1.500"/><path d="M12.800 6h2.400l1.300 9h-5z" fill="#a5805f"/><path d="M11 15h6l3 7h-3.500c-.5-2-1.500-3-2.500-3s-2 1-2.500 3H8z" fill="#8a6a4f"/><path d="M8 22h3.500c-.8 1.500-1.500 2.800-2 4.500H5zM20 22h-3.500c.8 1.500 1.500 2.800 2 4.500H23z" fill="#8a6a4f"/><path d="M10 14.500h8V16h-8zM7.500 21h13v1.500h-13z" fill="#6b4f39"/><path d="M13 9h2M12.500 12h3" stroke="#ffd98a"/>',
    build(kit) {
      const [iron, dark, light] = ['#94724f', '#76593d', '#a98662'];
      slab(kit, 4.9, 0.05, 4.9, 0, 0, 0, '#c9bfa8');
      [-1, 1].forEach((a) => [-1, 1].forEach((b) => kit.box(1.5, 0.02, 1.5, a * 1.55, 0.05, b * 1.55, '#8fb06a')));
      [-1, 1].forEach((a) => [-1, 1].forEach((b) => slab(kit, 0.95, 0.26, 0.95, a * 1.62, 0.05, b * 1.62, '#b5a88e')));
      // 높이마다 탑의 가운데에서 다리 한가운데까지
      const halfAt = (y) => 0.075 + 1.6 * Math.max(1 - y / 7.6, 0) ** 2.35;
      const legAt = (y) => Math.max(0.36 * (1 - y / 7.2), 0.05); // 다리 하나의 굵기(절반)
      const joined = 3.6; // 이 위로는 다리 넷이 하나가 된다.
      const cuts = [0.31, 0.75, 1.2, 1.65, 2.05, 2.5, 2.95, 3.6, 4.2, 4.8, 5.4, 6, 6.6, 7.2, 7.7];
      const edge = 0.075;
      cuts.slice(0, -1).forEach((low, i) => {
        const high = cuts[i + 1];
        if (low < joined) {
          [-1, 1].forEach((a) => [-1, 1].forEach((b) => {
            const at = (y, u, v) => [a * (halfAt(y) + u * legAt(y)), y, b * (halfAt(y) + v * legAt(y))];
            const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
            corners.forEach(([u, v], j) => {
              const [nu, nv] = corners[(j + 1) % 4];
              kit.beam(at(low, u, v), at(high, u, v), edge, iron);
              kit.beam(at(low, u, v), at(high, nu, nv), 0.04, light);
              kit.beam(at(low, nu, nv), at(high, u, v), 0.04, light);
              kit.beam(at(high, u, v), at(high, nu, nv), 0.045, dark);
            });
          }));
        } else {
          const at = (y, u, v) => [u * (halfAt(y) + legAt(y)), y, v * (halfAt(y) + legAt(y))];
          const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
          corners.forEach(([u, v], j) => {
            const [nu, nv] = corners[(j + 1) % 4];
            kit.beam(at(low, u, v), at(high, u, v), edge * 0.9, iron);
            kit.beam(at(low, u, v), at(high, nu, nv), 0.035, light);
            kit.beam(at(low, nu, nv), at(high, u, v), 0.035, light);
            kit.beam(at(high, u, v), at(high, nu, nv), 0.04, dark);
          });
        }
      });
      // 전망대 셋
      const deck = (y, wide, h) => {
        kit.box(wide, h, wide, 0, y, 0, dark);
        kit.box(wide + 0.14, 0.06, wide + 0.14, 0, y + h, 0, light);
        around(4, (a) => kit.within([sin(a) * (wide / 2 + 0.01), y + h * 0.3, cos(a) * (wide / 2 + 0.01)], a, 1, () => rowOf(Math.max(Math.round(wide / 0.2), 3), -wide / 2 + 0.12, wide / 2 - 0.12, (x) => kit.box(0.09, h * 0.42, 0.03, x, 0, 0, LAMP))));
      };
      deck(2.05, (halfAt(2.05) + legAt(2.05)) * 2 + 0.24, 0.24);
      deck(3.6, (halfAt(3.6) + legAt(3.6)) * 2 + 0.2, 0.2);
      deck(7.7, 0.52, 0.2);
      // 다리 사이의 아치
      around(4, (a) => kit.within([0, 0, 0], a, 1, () => {
        const z = halfAt(1.4) + legAt(1.4) + 0.06;
        const spot = (k) => [cos(PI * k) * 1.12, 0.62 + sin(PI * k) * 1.36, z + 0.34 * (1 - sin(PI * k))];
        for (let i = 0; i < 12; i += 1) {
          kit.beam(spot(i / 12), spot((i + 1) / 12), 0.08, light);
          kit.beam(spot((i + 0.5) / 12), [spot((i + 0.5) / 12)[0], 2.05, z], 0.025, iron);
        }
      }));
      kit.tube(0.13, 0.2, 0.3, 0, 7.96, 0, iron, 10);
      kit.ball(0.11, 0, 8.3, 0, LAMP, 8);
      kit.tube(0.02, 0.04, 0.6, 0, 8.36, 0, dark, 6);
      ['#33508f', '#f3efe4', '#c8443a'].forEach((color, i) => kit.box(0.09, 0.18, 0.015, 0.06 + i * 0.09, 8.76, 0, color));
      // 밤에 반짝이는 불
      [0.95, 1.5, 2.7, 3.2, 4.4, 5, 5.6, 6.2, 6.8, 7.3].forEach((y, i) => {
        const r = halfAt(y) + legAt(y) + 0.03;
        [-1, 1].forEach((a) => [-1, 1].forEach((b) => kit.ball(0.035, a * r, y, b * r, LAMP, 5)));
        if (i > 3) around(4, (a) => kit.ball(0.028, cos(a) * r, y + 0.25, sin(a) * r, LAMP, 5));
      });
      [[-2.1, 0], [2.1, 0], [0, -2.1]].forEach(([x, z]) => {
        kit.tube(0.03, 0.05, 0.4, x, 0.05, z, '#6b4c3f', 6);
        kit.ball(0.26, x, 0.6, z, '#5f8f4a', 8);
      });
    },
  },
  inca: {
    land: '페루', name: '코리칸차', called: '코리칸차를', gain: ['coal', 'salt', 'copper'], at: [-13.24, -70.98], big: 2.2, size: 3.2, tall: 3.9, cut: 1.7,
    effect: '벽마다 금을 두른 태양의 집이에요. 광산마다 석탄과 소금, 구리가 더 나와요', done: '금빛 옥수수가 해를 보고 웃어요. 온 세상 광산에서 석탄, 소금, 구리가 더 나와요',
    needs: [{ stone: 120, wood: 40 }, { stone: 120, silver: 8, alpaca: 6 }, { gold: 16, alpaca: 8, money: 300 }],
    icon: '<path d="M1 26h26v-3H1zM4 23h20v-3H4z" fill="#9b9a94"/><path d="M6 13h16v7H6z" fill="#b3b1a8"/><path d="M6 12h16v2.500H6z" fill="#e8b94a"/><path d="M3 13 9 5h10l6 8z" fill="#c9a45c"/><path d="m12 20 .6-5h2.800l.6 5z" fill="#5a4a38"/><circle cx="14" cy="9.500" r="2.600" fill="#ffd98a"/><path d="M14 5.500v1M14 12.500v1M10 9.500h1M17 9.500h1M11.200 6.700l.7.700M16.800 6.700l-.7.700" stroke="#e8b94a"/>',
    build(kit) {
      const [stone, straw] = ['#9b9a94', '#c9a45c'];
      const fitted = (x, y, z) => toneOf(stone, (scatter(Math.floor(y * 7) * 5 + Math.floor((x + z) * 4 + (Math.floor(y * 7) % 2) * 0.5 + 40)) - 0.5) * 0.09);
      // 딱 맞춘 돌벽. 위로 갈수록 좁아진다.
      const wall = (w, h, d, x, y, z) => {
        const rows = Math.max(Math.round(h / 0.17), 1);
        for (let i = 0; i < rows; i += 1) kit.add(new THREE.BoxGeometry(w - i * 0.012, h / rows, d - i * 0.012, Math.max(Math.round(w / 0.3), 1), 1, Math.max(Math.round(d / 0.3), 1)).translate(0, h / rows / 2, 0), fitted, x, y + (i * h) / rows, z);
      };
      slab(kit, 5.6, 0.05, 5.4, 0, 0, 0, '#8fae62');
      // 계단밭 석 단
      [[5.1, 4.7, 0.05], [4.4, 3.9, 0.37], [3.7, 3.1, 0.69]].forEach(([w, d, y], i) => {
        wall(w, 0.32, d, 0, y, -0.25 - i * 0.12);
        kit.box(w - 0.12, 0.02, d - 0.12, 0, y + 0.31, -0.25 - i * 0.12, '#8fae62');
      });
      for (let i = 0; i < 8; i += 1) kit.box(0.8, 0.12 * (8 - i), 0.16, 0, 0.05, 1.18 + i * 0.16, i % 2 ? '#b3b1a8' : '#a5a39a');
      // 태양의 신전
      kit.within([0, 1, -0.55], 0, 1, () => {
        wall(2.7, 1.2, 1.7, 0, 0, 0);
        kit.box(2.74, 0.24, 1.74, 0, 0.86, 0, GOLD);
        rowOf(12, -1.25, 1.25, (x) => [-1, 1].forEach((s) => kit.box(0.09, 0.12, 0.02, x, 0.92, s * 0.88, '#c98f33')));
        const door = (x, z, w, h, turn) => kit.within([x, 0, z], turn, 1, () => {
          kit.triangles([-w * 0.62, 0, 0.02, w * 0.62, 0, 0.02, w * 0.46, h, 0.02, -w * 0.62, 0, 0.02, w * 0.46, h, 0.02, -w * 0.46, h, 0.02], '#3f3428');
          kit.box(w * 1.25, 0.11, 0.08, 0, h, 0, '#b3b1a8');
          kit.box(w * 0.5, h * 0.4, 0.02, 0, h * 0.36, 0.03, LAMP);
        });
        door(0, 0.86, 0.5, 0.78, 0);
        [-0.86, 0.86].forEach((x) => door(x, 0.86, 0.3, 0.5, 0));
        [-1, 1].forEach((s) => door(s * 1.37, 0, 0.34, 0.6, (s * PI) / 2));
        // 가파른 짚 지붕
        kit.cover(3.4, 2.5, (x, z) => 1.35 * Math.max(1 - Math.max(Math.abs(z) / 1.25, (Math.abs(x) - 0.75) / 0.95), 0), 0.16, 1.12, (x, y, z) => (Math.floor(y * 9) % 2 ? straw : '#b8924c'), 28, 16);
        kit.box(1.75, 0.14, 0.2, 0, 2.38, 0, '#a98543');
        rowOf(5, -0.7, 0.7, (x) => kit.beam([x - 0.1, 2.36, 0], [x + 0.1, 2.68, 0], 0.05, '#8a6a34'));
        // 해 얼굴
        kit.within([0, 1.66, 1.02], 0, 1, () => {
          kit.box(0.08, 0.6, 0.5, 0, -0.42, -0.32, '#8a6a34');
          kit.add(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 20).rotateX(PI / 2), GOLD);
          kit.add(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 18).rotateX(PI / 2), LAMP, 0, 0, 0.01);
          around(12, (a) => kit.beam([cos(a) * 0.34, sin(a) * 0.34, 0], [cos(a) * 0.52, sin(a) * 0.52, 0], 0.06, GOLD));
          [-0.09, 0.09].forEach((x) => kit.box(0.05, 0.05, 0.02, x, 0.04, 0.05, '#8a5a1e'));
          kit.box(0.16, 0.035, 0.02, 0, -0.1, 0.05, '#8a5a1e');
        });
      });
      // 금으로 만든 옥수수밭과 야마
      [-1, 1].forEach((s) => rowOf(5, 0.75, 2.15, (x, i) => {
        kit.tube(0.025, 0.035, 0.42, s * x, 0.36, 1.52, '#c98f33', 5);
        kit.spun([[0.05, 0], [0.075, 0.09], [0.001, 0.24]], s * x, 0.66, 1.52, GOLD, 7, 6);
        [-1, 1].forEach((d) => kit.beam([s * x, 0.46, 1.52], [s * x + d * 0.13, 0.66, 1.52 + (i % 2 ? 0.05 : -0.05)], 0.035, '#d8a03a'));
      }));
      const llama = (x, z, turn, color) => kit.within([x, 0.05, z], turn, 1, () => {
        kit.box(0.24, 0.22, 0.46, 0, 0.26, 0, color);
        [[-0.08, -0.16], [0.08, -0.16], [-0.08, 0.16], [0.08, 0.16]].forEach(([a, b]) => kit.box(0.06, 0.28, 0.06, a, 0, b, color));
        kit.box(0.11, 0.4, 0.11, 0, 0.4, 0.22, color);
        kit.box(0.12, 0.11, 0.22, 0, 0.74, 0.28, color);
        [-0.04, 0.04].forEach((d) => kit.box(0.025, 0.09, 0.03, d, 0.84, 0.22, color));
        kit.box(0.25, 0.09, 0.2, 0, 0.42, 0, '#c8323c');
      });
      llama(-1.55, 2.4, 0.5, GOLD);
      llama(1.5, 2.45, -0.8, GOLD);
      llama(2.15, 2.1, 2.6, '#f0ebdf');
    },
  },
  empire: {
    land: '미국', name: '엠파이어 스테이트 빌딩', called: '엠파이어 스테이트 빌딩을', gain: ['folks'], at: [41.05, -74.17], big: 2.4, size: 2.9, tall: 9.4, cut: 4,
    effect: '꼭대기에서 보면 내 집도 보여요. 이웃이 훨씬 빨리 이사 와요', done: '하늘을 긁는 집이 섰어요. 소문을 듣고 이웃들이 짐을 싸기 시작해요',
    needs: [{ stone: 90, cement: 40 }, { iron: 26, brick: 120 }, { cement: 60, glass: 10, oil: 20, money: 500 }],
    icon: '<path d="M14 0v5" stroke="#8f9aa8" stroke-width="1.500"/><path d="M12.500 4h3v3h-3zM11 7h6v3h-6zM9 10h10v11H9z" fill="#cfc4ae"/><path d="M6 17h16v9H6z" fill="#bdb199"/><path d="M4 22h20v4H4z" fill="#a99d86"/><path d="M11 11v9M13 8v12M15 8v12M17 11v9" stroke="#5c6676" stroke-width=".9"/><path d="M12 12v1M16 14v1M14 16v1M8 19v1M20 20v1M12 18v1" stroke="#ffd98a" stroke-width="1.400"/>',
    build(kit) {
      const [stone, dark, steel] = ['#cfc4ae', '#6a7382', '#aeb6bf'];
      slab(kit, 4.5, 0.07, 3.9, 0, 0, 0, '#a5a6a5');
      // 창이 세로로 늘어선 덩어리
      let seed = 0;
      const mass = (w, d, h, y, color = stone) => {
        kit.box(w, h, d, 0, y, 0, color);
        const side = (wide, deep, turn) => kit.within([0, y, 0], turn, 1, () => {
          const n = Math.max(Math.round(wide / 0.26), 2);
          rowOf(n, -wide / 2 + 0.15, wide / 2 - 0.15, (x) => {
            kit.box(0.12, h - 0.08, 0.025, x, 0.02, deep / 2 + 0.005, dark);
            const floors = Math.max(Math.floor((h - 0.1) / 0.19), 1);
            for (let i = 0; i < floors; i += 1) {
              seed += 1;
              if (scatter(seed) > 0.42) kit.box(0.08, 0.085, 0.012, x, 0.07 + i * 0.19, deep / 2 + 0.02, scatter(seed + 0.5) > 0.4 ? LAMP : '#93a7b8');
            }
          });
          rowOf(n + 1, -wide / 2 + 0.02, wide / 2 - 0.02, (x) => kit.box(0.05, h + 0.05, 0.05, x, 0, deep / 2 + 0.01, toneOf(color, 0.05)));
        });
        [[w, d, 0], [w, d, PI], [d, w, PI / 2], [d, w, -PI / 2]].forEach(([wide, deep, turn]) => side(wide, deep, turn));
        kit.box(w + 0.04, 0.05, d + 0.04, 0, y + h - 0.02, 0, toneOf(color, 0.06));
      };
      mass(3.9, 2.9, 0.8, 0.07, '#bdb199');
      mass(3.2, 2.3, 1.1, 0.87);
      mass(2.5, 1.9, 0.8, 1.97);
      mass(1.75, 1.4, 3.6, 2.77);
      mass(1.45, 1.15, 0.55, 6.37);
      mass(1.05, 0.88, 0.34, 6.92);
      // 탑과 안테나
      kit.tube(0.3, 0.36, 0.5, 0, 7.26, 0, steel, 12);
      around(4, (a) => kit.box(0.09, 0.72, 0.16, cos(a) * 0.33, 7.26, sin(a) * 0.33, toneOf(steel, 0.05), -a));
      around(8, (a) => kit.box(0.07, 0.3, 0.02, cos(a) * 0.315, 7.38, sin(a) * 0.315, LAMP, PI / 2 - a), PI / 8);
      kit.tube(0.2, 0.28, 0.24, 0, 7.76, 0, steel, 12);
      kit.spun([[0.2, 0], [0.17, 0.12], [0.07, 0.24]], 0, 8, 0, LAMP, 12, 6);
      kit.tube(0.018, 0.05, 1.2, 0, 8.2, 0, '#8f9aa8', 6);
      // 문과 거리
      [0, PI].forEach((turn) => kit.within([0, 0.07, 0], turn, 1, () => {
        kit.box(0.7, 0.66, 0.1, 0, 0, 1.47, '#e2d8c2');
        kit.box(0.46, 0.5, 0.05, 0, 0, 1.52, LAMP);
        kit.box(0.04, 0.5, 0.06, 0, 0, 1.53, '#8a6a34');
        kit.box(0.9, 0.05, 0.34, 0, 0.6, 1.62, '#8a6a34');
      }));
      [[-1.5, 1.76], [1.5, 1.76]].forEach(([x, z]) => {
        kit.box(0.32, 0.13, 0.6, x, 0.12, z, '#f0c03a', PI / 2);
        kit.box(0.26, 0.11, 0.3, x, 0.25, z, '#3a4552', PI / 2);
        [-0.18, 0.18].forEach((d) => [-0.13, 0.13].forEach((e) => kit.add(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 8).rotateX(PI / 2), '#26282c', x + d, 0.14, z + e)));
      });
      kit.tube(0.02, 0.03, 0.9, 1.95, 0.07, 1.5, '#8f9aa8', 6);
      [0, 1, 2, 3].forEach((i) => kit.box(0.4, 0.05, 0.02, 2.16, 0.72 + i * 0.05, 1.5, i % 2 ? '#f3efe4' : '#c8443a'));
    },
  },
  needle: {
    land: '미국', name: '스페이스 니들', called: '스페이스 니들을', gain: ['deep'], at: [47.6, -122.3], big: 2.3, size: 2.7, tall: 10.5, cut: 4.3,
    effect: '하늘만 찌르는 바늘이 아니에요. 광산도 유전도 더 깊이 닿아서 오래오래 나와요', done: '접시 위에 서면 바다 끝이 보여요. 온 세상 광산과 유전이 더 깊이 닿아요',
    needs: [{ stone: 60, cement: 80 }, { iron: 28, cement: 60 }, { glass: 14, copper: 20, oil: 20, money: 500 }],
    icon: '<path d="M4 25h20v2H4z" fill="#cfcabb"/><path d="M9 25c4-5 4-9 3.700-15h2.600c-.3 6-.3 10 3.700 15h-2c-2-3-2.500-5-3-8-.5 3-1 5-3 8z" fill="#f4f1ea"/><path d="M13.300 10h1.400v15h-1.400z" fill="#b9b4a6"/><path d="M4 8.500h20l-4 2.500H8z" fill="#f4f1ea"/><path d="M7 6.500h14v2H7z" fill="#7fb4cc"/><path d="M6 6.500c3-2 5-2.500 7-3h2c2 .5 4 1 7 3z" fill="#e8833a"/><path d="M13.500 0h1v4h-1z" fill="#e8833a"/>',
    build(kit) {
      const [white, shade, orange, glass] = ['#f4f1ea', '#d9d4c7', '#e8833a', '#6fa8c4'];
      kit.tube(2.55, 2.6, 0.5, 0, -0.44, 0, '#c9c4b5', 36);
      kit.tube(2.62, 2.66, 0.46, 0, -0.44, 0, '#8fae62', 36);
      around(18, (a) => kit.box(0.05, 0.012, 1.1, sin(a) * 1.92, 0.06, cos(a) * 1.92, '#b3ad9d', a));
      // 아래의 유리 전망소
      kit.tube(1.5, 1.42, 0.12, 0, 0.05, 0, shade, 30);
      kit.tube(1.24, 1.24, 0.42, 0, 0.17, 0, glass, 30);
      around(20, (a, i) => { kit.box(0.035, 0.42, 0.05, sin(a) * 1.25, 0.17, cos(a) * 1.25, white, a); if (i % 2) kit.box(0.24, 0.26, 0.03, sin(a + 0.157) * 1.235, 0.24, cos(a + 0.157) * 1.235, LAMP, a + 0.157); });
      kit.tube(1.36, 1.48, 0.1, 0, 0.59, 0, white, 30);
      kit.tube(0.7, 1.34, 0.12, 0, 0.69, 0, shade, 30);
      // 잘록한 허리로 모였다가 다시 벌어지는 세 쌍의 다리
      const ribs = [[1.32, 0], [0.98, 0.9], [0.72, 1.9], [0.52, 3], [0.4, 4.2], [0.36, 5.2], [0.42, 6.1], [0.6, 6.9], [0.95, 7.55]];
      around(3, (a) => [-1, 1].forEach((s) => ribs.slice(1).forEach(([r, y], i) => {
        const [r0, y0] = ribs[i];
        const spot = (far, high) => [sin(a) * far + cos(a) * s * (0.1 + far * 0.1), high, cos(a) * far - sin(a) * s * (0.1 + far * 0.1)];
        kit.beam(spot(r0, y0 + 0.05), spot(r, y + 0.09), 0.15 - i * 0.006, white);
        if (i % 2 === 0 && s > 0) kit.beam(spot(r, y), [2 * sin(a) * r - spot(r, y)[0], y, 2 * cos(a) * r - spot(r, y)[2]], 0.06, shade);
      })));
      // 가운데 기둥과 오르내리는 승강기
      kit.tube(0.2, 0.24, 7.5, 0, 0, 0, '#c9c4b5', 6);
      around(3, (a, i) => { kit.box(0.2, 0.34, 0.16, sin(a) * 0.26, 1.7 + i * 1.9, cos(a) * 0.26, i === 1 ? '#f0b93a' : orange, a); kit.box(0.13, 0.17, 0.03, sin(a) * 0.345, 1.8 + i * 1.9, cos(a) * 0.345, LAMP, a); }, PI / 3);
      [[2.35, 0.7], [4.7, 0.46]].forEach(([y, r]) => { kit.tube(r, r * 0.92, 0.12, 0, y, 0, white, 18); kit.tube(r * 0.94, r * 0.94, 0.05, 0, y + 0.12, 0, orange, 18); });
      // 접시: 갈비뼈 같은 살이 받치는 흰 테두리, 유리 식당, 주황 지붕
      kit.spun([[0.3, 0], [0.55, 0.22], [0.98, 0.42], [1.14, 0.5]], 0, 7.35, 0, shade, 30, 8);
      around(30, (a) => kit.beam([sin(a) * 0.8, 7.68, cos(a) * 0.8], [sin(a) * 1.72, 7.98, cos(a) * 1.72], 0.045, white));
      kit.tube(1.78, 1.68, 0.08, 0, 7.95, 0, white, 40);
      kit.tube(1.24, 1.12, 0.3, 0, 7.92, 0, '#4f7f9a', 32);
      around(16, (a) => kit.box(0.34, 0.16, 0.03, sin(a) * 1.215, 8.03, cos(a) * 1.215, LAMP, a));
      kit.tube(1.42, 1.34, 0.08, 0, 8.2, 0, white, 36);
      around(24, (a) => { kit.box(0.03, 0.22, 0.03, sin(a) * 1.37, 8.28, cos(a) * 1.37, shade, a); });
      kit.tube(1.39, 1.39, 0.03, 0, 8.48, 0, white, 36);
      kit.tube(0.92, 0.96, 0.32, 0, 8.26, 0, glass, 28);
      around(12, (a) => kit.box(0.26, 0.18, 0.03, sin(a) * 0.945, 8.32, cos(a) * 0.945, LAMP, a));
      kit.spun([[1.22, 0], [1.12, 0.07], [0.62, 0.24], [0.34, 0.42], [0.22, 0.62]], 0, 8.56, 0, orange, 32, 9);
      kit.tube(1.22, 1.16, 0.05, 0, 8.52, 0, white, 32);
      around(12, (a) => kit.beam([sin(a) * 1.17, 8.63, cos(a) * 1.17], [sin(a) * 0.3, 9.02, cos(a) * 0.3], 0.03, '#f5b27a'));
      kit.tube(0.16, 0.2, 0.2, 0, 9.16, 0, white, 12);
      kit.tube(0.025, 0.1, 1, 0, 9.34, 0, orange, 8);
      [9.56, 9.76, 9.94].forEach((y, i) => kit.tube(0.11 - i * 0.02, 0.11 - i * 0.02, 0.03, 0, y, 0, white, 10));
      kit.ball(0.055, 0, 10.36, 0, LAMP, 8);
      // 둘레의 나무와 긴 의자
      around(7, (a, i) => {
        if (i === 0) return;
        const [x, z] = [sin(a) * 2.18, cos(a) * 2.18];
        kit.tube(0.04, 0.05, 0.22, x, 0.04, z, '#6b4c34', 6);
        [[0.27, 0.46, 0.2], [0.2, 0.4, 0.46], [0.13, 0.32, 0.7]].forEach(([r, h, y]) => kit.tube(0.001, r, h, x, y, z, i % 2 ? '#3f7050' : '#4a7f5a', 7, i));
      });
      [-0.8, 0.8].forEach((x) => { kit.box(0.5, 0.05, 0.18, x, 0.2, 2.1, '#a9763f'); kit.box(0.42, 0.14, 0.08, x, 0.06, 2.1, shade); });
      [0, 1, 2].forEach((i) => kit.box(0.9, 0.05 * (3 - i), 0.12, 0, 0.05, 1.5 + i * 0.12, i % 2 ? white : shade));
      kit.box(0.46, 0.34, 0.03, 0, 0.18, 1.25, LAMP);
    },
  },
  basil: {
    land: '러시아', name: '성 바실리 대성당', called: '성 바실리 대성당을', gain: ['fuel'], at: [55.75, 37.6], big: 2.3, size: 3.1, tall: 5.8, cut: 2.2,
    effect: '양파 지붕이 아홉 개, 색은 셀 수가 없어요. 발전소와 목장이 석탄과 소금을 절반만 써요', done: '눈이 와도 미끄러지는 지붕이에요. 온 세상 발전소와 목장이 석탄과 소금을 아껴 써요',
    needs: [{ stone: 90, wood: 60 }, { brick: 120, cement: 40 }, { gold: 8, gzhel: 8, copper: 16, money: 400 }],
    icon: '<path d="M2 26v-9h24v9z" fill="#b5523e"/><path d="M2 20h24v1.500H2z" fill="#f3efe4"/><path d="M12 17V9h4v8z" fill="#b5523e"/><path d="m11 10 3-8 3 8z" fill="#c8443a"/><path d="M3.500 17v-4h4v4zM20.500 17v-4h4v4z" fill="#f3efe4"/><path d="M3 13c-1-3 2-3.500 2.500-6C6 9.500 9 10 8 13z" fill="#3f8f5a"/><path d="M20 13c-1-3 2-3.500 2.500-6 .5 2.500 3.500 3 2.500 6z" fill="#3f6fc4"/><path d="M12.700 3C12 1.500 13.700 1 14 0c.3 1 2 1.500 1.300 3z" fill="#e8b94a"/><path d="M11 26v-4c0-2 6-2 6 0v4z" fill="#5a2f26"/>',
    build(kit) {
      const [brick, trim] = ['#b5523e', '#f3efe4'];
      slab(kit, 5.3, 0.06, 5.3, 0, 0, 0, '#b5b4af');
      kit.tube(2.2, 2.26, 0.95, 0, 0.06, 0, brick, 8, PI / 8);
      kit.tube(2.27, 2.27, 0.09, 0, 0.98, 0, trim, 8, PI / 8);
      kit.tube(2.3, 2.3, 0.07, 0, 0.06, 0, '#8c4433', 8, PI / 8);
      // 여덟 면마다 아치
      around(8, (a) => kit.within([sin(a) * 2.06, 0.06, cos(a) * 2.06], a, 1, () => [-0.42, 0.42].forEach((x) => {
        kit.box(0.5, 0.62, 0.05, x, 0.08, 0.01, trim);
        kit.add(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 12), trim, x, 0.7, 0.01);
        kit.box(0.36, 0.56, 0.05, x, 0.08, 0.03, '#5a2f26');
        kit.box(0.2, 0.26, 0.03, x, 0.3, 0.05, LAMP);
      })));
      // 탑 하나. big: 굵기, h: 몸통 높이, dome: 양파 지붕의 색
      const tower = (x, z, big, h, r, high, dome, colors) => kit.within([x, 1.05, z], 0, 1, () => {
        kit.tube(big, big * 1.06, h, 0, 0, 0, brick, 8, PI / 8);
        [0.16, 0.6, 0.94].forEach((k) => kit.tube(big * 1.1, big * 1.1, 0.055, 0, h * k, 0, trim, 8, PI / 8));
        around(8, (a) => {
          kit.box(big * 0.42, h * 0.3, 0.03, sin(a) * big * 0.97, h * 0.24, cos(a) * big * 0.97, trim, a);
          kit.box(big * 0.24, h * 0.24, 0.04, sin(a) * big * 0.98, h * 0.27, cos(a) * big * 0.98, a % 2 < 1 ? LAMP : '#5a2f26', a);
          // 처마의 반달 장식
          kit.within([sin(a) * big * 0.98, h * 0.98, cos(a) * big * 0.98], a, 1, () => kit.add(new THREE.CylinderGeometry(big * 0.36, big * 0.36, 0.07, 10, 1, false, -PI / 2, PI).rotateX(PI / 2).rotateZ(PI / 2 + PI / 2), colors[0]));
        });
        kit.tube(big * 0.72, big * 0.8, 0.26, 0, h + 0.05, 0, colors[1], 14);
        kit.tube(big * 0.78, big * 0.78, 0.04, 0, h + 0.28, 0, trim, 14);
        onion(kit, r, high, 0, h + 0.3, 0, dome, 24);
        kit.tube(0.012, 0.016, 0.3, 0, h + high + 0.26, 0, GOLD, 5);
        kit.box(0.14, 0.025, 0.025, 0, h + high + 0.44, 0, GOLD);
      });
      const looks = [
        [swirl('#3f8f5a', '#f0c03a', 10, 6), ['#3f8f5a', brick]], [swirl('#3f6fc4', '#f3efe4', 10, 0), ['#3f6fc4', '#f3efe4']], [swirl('#c8443a', '#f3efe4', 8, 7), ['#f0c03a', '#3f8f5a']], [swirl('#2f8f8a', '#c8443a', 12, -6), ['#c8443a', '#f3efe4']],
        [swirl('#f0c03a', '#3f8f5a', 9, -7), ['#3f6fc4', brick]], [swirl('#3f6fc4', '#7fc4e8', 12, 5), ['#f3efe4', '#c8443a']], [swirl('#c8443a', '#3f8f5a', 10, 0), ['#3f8f5a', '#f3efe4']], [swirl('#f3efe4', '#2f8f8a', 9, 6), ['#f0c03a', '#3f6fc4']],
      ];
      around(8, (a, i) => {
        const big = i % 2 === 0;
        const r = big ? 1.42 : 1.36;
        tower(sin(a) * r, cos(a) * r, big ? 0.44 : 0.34, big ? 1.32 : 0.86, big ? 0.5 : 0.39, big ? 0.98 : 0.76, ...looks[i]);
      });
      // 한가운데의 높은 탑
      kit.within([0, 1.05, 0], 0, 1, () => {
        kit.tube(0.66, 0.72, 1.75, 0, 0, 0, brick, 8, PI / 8);
        [0.5, 1.15, 1.7].forEach((y) => kit.tube(0.76, 0.76, 0.07, 0, y, 0, trim, 8, PI / 8));
        around(8, (a) => {
          kit.box(0.3, 0.42, 0.04, sin(a) * 0.68, 1.22, cos(a) * 0.68, trim, a);
          kit.box(0.18, 0.34, 0.05, sin(a) * 0.685, 1.25, cos(a) * 0.685, LAMP, a);
          kit.within([sin(a) * 0.7, 1.76, cos(a) * 0.7], a, 1, () => kit.triangles([-0.24, 0, 0.02, 0.24, 0, 0.02, 0, 0.34, 0.02], '#3f8f5a'));
        });
        kit.tube(0.14, 0.68, 1.65, 0, 1.76, 0, (x, y, z) => (Math.floor(y * 6) % 2 ? '#c8443a' : Math.floor((Math.atan2(z, x) / PI) * 8 + 20) % 2 ? '#d8604a' : '#f0d9a8'), 8, PI / 8);
        kit.tube(0.15, 0.15, 0.2, 0, 3.4, 0, trim, 10);
        onion(kit, 0.24, 0.5, 0, 3.58, 0, GOLD, 14);
        kit.tube(0.014, 0.018, 0.42, 0, 4.04, 0, GOLD, 5);
        kit.box(0.2, 0.03, 0.03, 0, 4.3, 0, GOLD);
      });
      [0, 1, 2, 3].forEach((i) => kit.box(1.1, 0.12 * (4 - i), 0.14, 0, 0.06, 2.1 + i * 0.14, i % 2 ? '#c9c6bd' : '#aeaba2'));
      [[-2.1, 2.1], [2.1, 2.1]].forEach(([x, z]) => {
        kit.tube(0.001, 0.32, 0.9, x, 0.25, z, '#3f6b4f', 8);
        kit.tube(0.001, 0.2, 0.4, x, 0.77, z, '#f3f6fa', 8);
        kit.tube(0.05, 0.05, 0.22, x, 0.06, z, '#6b4c34', 6);
      });
    },
  },
  kizhi: {
    land: '러시아', name: '키지 목조 교회', called: '키지 목조 교회를', gain: ['wood'], at: [62.07, 35.2], big: 2.3, size: 3.1, tall: 6.4, cut: 2.2,
    effect: '못 하나 없이 나무로만 지붕 스물두 개를 얹었대요. 나무꾼 집마다 나무가 더 모여요', done: '은빛 지붕 스물두 개가 호수에 비쳐요. 온 세상 나무꾼 집에 나무가 더 모여요',
    needs: [{ stone: 60, wood: 120 }, { wood: 220 }, { wood: 160, silver: 8, money: 300 }],
    icon: '<path d="M0 27v-4h28v4z" fill="#5b9cb8"/><path d="M2 24c4-2 20-2 24 0v1H2z" fill="#86a35c"/><path d="M4 17h20v7H4zM9 11h10v6H9z" fill="#8a6242"/><path d="M4 19h20M4 21.500h20M9 13.500h10M9 15.500h10" stroke="#6f4c32"/><path d="M11.500 24v-4.500h5V24z" fill="#4a3426"/><path d="M4 17c-1.500-2.500 1.500-3 2-5 .5 2 3.500 2.500 2 5zM20 17c-1.500-2.500 1.500-3 2-5 .5 2 3.500 2.500 2 5zM8.500 11.500c-1.500-2.500 1.500-3 2-5 .5 2 3.500 2.500 2 5zM15.500 11.500c-1.500-2.500 1.500-3 2-5 .5 2 3.500 2.500 2 5z" fill="#bdbbb0"/><path d="M11 9c-2.500-3.500 2-4.500 3-7.500 1 3 5.500 4 3 7.500z" fill="#cfcdc2"/>',
    build(kit) {
      const [log, dark, frame] = ['#94694a', '#6f4c32', '#d9c6a2'];
      const logs = (x, y) => (Math.floor(y * 10) % 2 ? log : '#815a3d');
      const shingle = (x, y, z) => (Math.floor(y * 22 + Math.floor((Math.atan2(z, x) / PI) * 9 + 20) * 0.5) % 2 ? '#c3c1b6' : '#a5a398');
      // 섬: 풀밭과 돌 물가, 둘레의 호수
      kit.tube(3.08, 3.12, 0.46, 0, -0.43, 0, '#5b9cb8', 40);
      kit.tube(2.72, 2.86, 0.52, 0, -0.43, 0, '#b3ab98', 36);
      kit.tube(2.62, 2.7, 0.56, 0, -0.43, 0, '#86a35c', 36);
      // 목이 달린 은빛 양파 지붕
      const dome = (x, y, z, r) => {
        kit.tube(r * 0.5, r * 0.56, r * 1.3, x, y - r * 0.5, z, dark, 10);
        kit.tube(r * 0.7, r * 0.7, r * 0.12, x, y + r * 0.72, z, frame, 10);
        onion(kit, r, r * 1.9, x, y + r * 0.82, z, shingle, 14);
        kit.tube(0.012, 0.014, r * 1.1, x, y + r * 2.6, z, frame, 4);
        kit.box(r * 0.62, 0.025, 0.025, x, y + r * 3.25, z, frame);
      };
      // 뾰족하게 솟은 통지붕
      const barrel = (w, h, d, y, z) => {
        const shape = new THREE.Shape();
        shape.moveTo(-w * 0.42, 0).quadraticCurveTo(-w * 0.66, h * 0.34, -w * 0.3, h * 0.62).quadraticCurveTo(-w * 0.06, h * 0.8, 0, h).quadraticCurveTo(w * 0.06, h * 0.8, w * 0.3, h * 0.62).quadraticCurveTo(w * 0.66, h * 0.34, w * 0.42, 0).closePath();
        kit.add(new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 7 }), (x, at) => (Math.floor(at * 18) % 2 ? '#c3c1b6' : '#a5a398'), 0, y, z - d / 2);
        kit.add(new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false, curveSegments: 7 }).scale(0.8, 0.8, 1), log, 0, y + 0.03, z + d / 2);
      };
      const glow = (x, y, z, w = 0.16, h = 0.26) => { kit.box(w + 0.1, h + 0.1, 0.04, x, y - 0.05, z, frame); kit.box(w, h, 0.03, x, y, z + 0.02, LAMP); kit.box(0.02, h, 0.03, x, y, z + 0.03, frame); };
      kit.within([0, 0.13, -0.25], 0, 1, () => {
        kit.tube(1.36, 1.4, 0.16, 0, 0, 0, '#a39c8c', 8, PI / 8);
        kit.tube(1.2, 1.2, 1.95, 0, 0.12, 0, logs, 8, PI / 8);
        kit.tube(1.28, 1.24, 0.1, 0, 2.02, 0, frame, 8, PI / 8);
        // 네 쪽으로 뻗은 방. 두 단으로 지붕과 양파를 얹는다.
        around(4, (a) => kit.within([0, 0, 0], a, 1, () => {
          kit.floors(1.06, 1.3, 1, 0, 0.12, 1.42, logs);
          [-0.53, 0.53].forEach((x) => kit.box(0.1, 1.3, 0.1, x, 0.12, 1.9, dark));
          kit.box(1.2, 0.08, 1.06, 0, 1.4, 1.44, frame);
          glow(-0.27, 0.68, 1.92);
          glow(0.27, 0.68, 1.92);
          glow(0, 1.62, 1.33, 0.14, 0.18);
          barrel(1.1, 0.72, 0.52, 1.46, 1.66);
          dome(0, 2.08, 1.66, 0.25);
          kit.floors(0.8, 0.62, 0.5, 0, 1.44, 1.08, logs);
          barrel(0.92, 0.66, 0.5, 2.06, 1.08);
          dome(0, 2.68, 1.08, 0.25);
        }));
        // 여덟 모 둘째 층에 여덟 개, 셋째 층에 네 개, 꼭대기에 하나
        kit.tube(0.84, 0.84, 0.92, 0, 2.08, 0, logs, 8, PI / 8);
        kit.tube(0.92, 0.88, 0.08, 0, 2.94, 0, frame, 8, PI / 8);
        around(8, (a) => dome(sin(a) * 0.74, 3.02, cos(a) * 0.74, 0.2), PI / 8);
        kit.tube(0.5, 0.52, 1, 0, 2.98, 0, logs, 8, PI / 8);
        around(8, (a) => kit.box(0.1, 0.2, 0.03, sin(a) * 0.485, 3.42, cos(a) * 0.485, LAMP, a));
        kit.tube(0.58, 0.54, 0.07, 0, 3.94, 0, frame, 8, PI / 8);
        around(4, (a) => dome(sin(a) * 0.42, 4, cos(a) * 0.42, 0.19), PI / 4);
        kit.tube(0.28, 0.32, 0.7, 0, 3.96, 0, logs, 8, PI / 8);
        dome(0, 4.74, 0, 0.37);
        // 제단 쪽 낮은 방
        kit.floors(0.86, 0.9, 0.5, 0, 0.12, -2.1, logs);
        barrel(0.92, 0.56, 0.5, 1, -2.1);
        dome(0, 1.46, -2.1, 0.2);
        // 지붕을 씌운 계단
        kit.box(1.1, 0.3, 0.42, 0, 0, 2.12, log);
        [0, 1, 2, 3].forEach((i) => kit.box(0.72, 0.075 * (4 - i), 0.14, 0, 0, 2.38 + i * 0.13, i % 2 ? '#a9825e' : log));
        [-0.46, 0.46].forEach((x) => kit.box(0.08, 0.86, 0.08, x, 0.3, 2.28, dark));
        kit.box(0.42, 0.76, 0.04, 0, 0.3, 1.94, '#4a3426');
        kit.box(0.18, 0.2, 0.03, 0, 0.78, 1.965, LAMP);
        barrel(1.16, 0.5, 0.56, 1.14, 2.14);
      });
      // 종탑
      kit.within([1.86, 0.13, -1.35], 0.2, 1, () => {
        kit.floors(0.72, 1.1, 0.72, 0, 0, 0, logs);
        kit.box(0.84, 0.07, 0.84, 0, 1.1, 0, frame);
        kit.tube(0.36, 0.36, 0.7, 0, 1.14, 0, logs, 8, PI / 8);
        kit.tube(0.44, 0.44, 0.06, 0, 1.82, 0, frame, 8, PI / 8);
        around(8, (a) => kit.tube(0.03, 0.03, 0.42, cos(a) * 0.34, 1.86, sin(a) * 0.34, dark, 5), PI / 8);
        kit.spun([[0.05, 0.2], [0.08, 0.14], [0.14, 0]], 0, 1.98, 0, GOLD, 10, 5);
        kit.tube(0.05, 0.52, 0.86, 0, 2.26, 0, (x, y) => (Math.floor(y * 16) % 2 ? '#c3c1b6' : '#a5a398'), 8, PI / 8);
        dome(0, 3.14, 0, 0.13);
        kit.box(0.3, 0.6, 0.03, 0, 0, 0.37, '#4a3426');
      });
      // 통나무 울타리와 나무, 나룻배
      around(26, (a) => {
        if (cos(a) > 0.95) return;
        kit.beam([sin(a) * 2.5, 0.32, cos(a) * 2.5], [sin(a + 0.242) * 2.5, 0.32, cos(a + 0.242) * 2.5], 0.06, '#a08a6c');
        kit.box(0.09, 0.36, 0.09, sin(a) * 2.5, 0.1, cos(a) * 2.5, dark, a);
      });
      [[-1.9, -1.35, 1], [-2.1, 0.9, 0.8], [2.05, 0.7, 0.75]].forEach(([x, z, k]) => {
        kit.tube(0.05, 0.06, 0.4, x, 0.1, z, '#efece2', 6);
        kit.add(new THREE.IcosahedronGeometry(0.36 * k), '#8fae4e', x, 0.1 + 0.68 * k, z);
        kit.add(new THREE.IcosahedronGeometry(0.24 * k), '#a5bf5c', x + 0.08, 0.1 + 1.02 * k, z);
      });
      kit.within([1.5, 0.05, 2.5], 0.9, 1, () => { kit.box(0.24, 0.1, 0.72, 0, 0, 0, '#7a5432'); kit.box(0.16, 0.03, 0.6, 0, 0.09, 0, '#c9a06a'); });
    },
  },
  bigben: {
    land: '영국', name: '빅벤', called: '빅벤을', gain: ['haste'], at: [51.5, -0.12], big: 2.3, size: 3.1, tall: 7.8, cut: 3.2,
    effect: '이 시계 앞에서는 아무도 늦장을 못 부려요. 무엇이든 더 빨리 짓고 키워요', done: '댕! 온 세상이 시계를 맞췄어요. 이제 무엇이든 더 빨리 짓고 키워요',
    needs: [{ stone: 90, wood: 40 }, { stone: 90, iron: 16, cement: 30 }, { copper: 24, glass: 8, gold: 4, money: 400 }],
    icon: '<path d="M9 26V8h7v18z" fill="#cbb27e"/><path d="m8.500 8 4-7 4 7z" fill="#4f5d66"/><path d="M8.300 8h8.400v1.500H8.300z" fill="#e8b94a"/><circle cx="12.500" cy="12.800" r="2.700" fill="#fbf9f3" stroke="#33302f" stroke-width=".8"/><path d="M12.500 11v1.800l1.300.8" stroke="#33302f" fill="none"/><path d="M16 19h11v7H16z" fill="#bfa66f"/><path d="M16 19h11l-1.500-2.500H16z" fill="#4f5d66"/><path d="M18.500 21v3M21.500 21v3M24.500 21v3" stroke="#ffd98a" stroke-width="1.300"/><path d="M10.500 17v7M12.500 17v7M14.500 17v7" stroke="#a88f5c"/>',
    build(kit) {
      const [stone, pale, slate, shade] = ['#cbb27e', '#dcc794', '#4f5d66', '#a88f5c'];
      slab(kit, 5.5, 0.06, 4.3, 0, 0, 0, '#a5a6a5');
      kit.box(3, 0.02, 1.3, 0.95, 0.06, 1.35, '#7fae62');
      // 시계탑
      kit.within([-1.65, 0.06, 0.35], 0, 1, () => {
        kit.box(1.3, 0.42, 1.3, 0, 0, 0, shade);
        kit.box(1.1, 4.1, 1.1, 0, 0.42, 0, stone);
        const sides = (put) => around(4, (a) => kit.within([0, 0, 0], a, 1, put));
        sides(() => {
          rowOf(5, -0.44, 0.44, (x) => kit.box(0.06, 3.9, 0.06, x, 0.42, 0.55, pale));
          rowOf(4, -0.33, 0.33, (x) => [0.7, 1.5, 2.3, 3.1].forEach((y, i) => {
            kit.box(0.1, 0.52, 0.02, x, y, 0.555, (i * 2 + Math.round(x * 10)) % 3 ? '#5a4a34' : LAMP);
          }));
          [1.28, 2.08, 2.88, 3.68].forEach((y) => kit.box(1.16, 0.07, 0.05, 0, y, 0.55, pale));
          kit.box(0.36, 0.56, 0.05, 0, 0.02, 0.65, '#5a4a34');
        });
        [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => {
          kit.box(0.17, 4.9, 0.17, a * 0.54, 0.4, b * 0.54, pale);
          kit.tube(0.001, 0.11, 0.4, a * 0.6, 5.78, b * 0.6, GOLD, 4, PI / 4);
        });
        // 시계
        kit.box(1.32, 1.2, 1.32, 0, 4.5, 0, stone);
        kit.box(1.44, 0.09, 1.44, 0, 4.44, 0, pale);
        kit.box(1.46, 0.12, 1.46, 0, 5.68, 0, GOLD);
        sides(() => kit.within([0, 5.1, 0.665], 0, 1, () => {
          kit.box(1.14, 1.08, 0.02, 0, -0.54, 0, GOLD);
          const disc = (r, z, color) => kit.add(new THREE.CylinderGeometry(r, r, 0.03, 28).rotateX(PI / 2), color, 0, 0, z);
          disc(0.51, 0.015, '#2f4058');
          disc(0.46, 0.03, LAMP);
          disc(0.4, 0.04, PURE);
          around(12, (a) => kit.within([0, 0, 0.06], 0, 1, () => kit.beam([cos(a) * 0.32, sin(a) * 0.32, 0], [cos(a) * 0.39, sin(a) * 0.39, 0], 0.03, '#2f4058')));
          kit.beam([0, 0, 0.07], [0.02, 0.33, 0.07], 0.04, '#22262e');
          kit.beam([0, 0, 0.07], [0.2, 0.1, 0.07], 0.05, '#22262e');
        }));
        // 종탑과 뾰족지붕
        kit.box(1.05, 0.42, 1.05, 0, 5.8, 0, shade);
        sides(() => rowOf(5, -0.4, 0.4, (x) => {
          kit.box(0.11, 0.34, 0.05, x, 5.84, 0.52, x % 0.4 ? LAMP : '#3a3226');
          kit.box(0.05, 0.42, 0.08, x + 0.1, 5.8, 0.53, pale);
        }));
        block(kit, 1.26, 0.72, 0.5, 0, 6.2, 0, slate);
        block(kit, 0.62, 0.62, 0.22, 0, 6.68, 0, GOLD);
        sides(() => rowOf(3, -0.2, 0.2, (x) => kit.box(0.12, 0.14, 0.02, x, 6.72, 0.312, LAMP)));
        block(kit, 0.74, 0.02, 0.82, 0, 6.88, 0, slate);
        kit.tube(0.012, 0.02, 0.24, 0, 7.6, 0, GOLD, 5);
        kit.ball(0.05, 0, 7.72, 0, GOLD, 6);
      });
      // 의사당
      kit.within([0.95, 0.06, -0.55], 0, 1, () => {
        kit.box(3.3, 1.35, 1.6, 0, 0, 0, stone);
        gable(kit, 3.42, 1.76, 0.6, 1.35, slate, '#434f58', [3.2, 1.5, 1.2]);
        rowOf(9, -1.5, 1.5, (x, i) => [0, PI].forEach((turn) => kit.within([0, 0, 0], turn, 1, () => {
          kit.box(0.1, 1.56, 0.12, x - 0.18, 0, 0.82, pale);
          kit.tube(0.001, 0.07, 0.26, x - 0.18, 1.56, 0.82, pale, 4, PI / 4);
          if (i < 8) [0.14, 0.76].forEach((y) => {
            kit.box(0.2, 0.44, 0.03, x, y, 0.81, '#5a4a34');
            kit.box(0.14, 0.34, 0.03, x, y + 0.04, 0.82, (i + (y > 0.5)) % 2 ? LAMP : '#7f8f9a');
          });
        })));
        [0.06, 0.68, 1.28].forEach((y) => kit.box(3.36, 0.06, 1.68, 0, y, 0, pale));
        // 반대쪽 끝의 네모난 탑
        kit.box(0.95, 2.6, 0.95, 1.4, 0, -0.1, stone);
        kit.box(1.02, 0.08, 1.02, 1.4, 2.56, -0.1, pale);
        [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => {
          kit.box(0.17, 2.95, 0.17, 1.4 + a * 0.46, 0, -0.1 + b * 0.46, pale);
          kit.tube(0.001, 0.12, 0.3, 1.4 + a * 0.46, 2.95, -0.1 + b * 0.46, slate, 4, PI / 4);
        });
        [0, PI / 2, PI].forEach((turn) => kit.within([1.4, 0, -0.1], turn, 1, () => [1.5, 2.02].forEach((y) => [-0.18, 0.18].forEach((x) => kit.box(0.18, 0.4, 0.03, x, y, 0.48, LAMP)))));
        kit.tube(0.015, 0.02, 0.9, 1.4, 2.6, -0.1, '#5c6676', 5);
        kit.box(0.46, 0.28, 0.014, 1.64, 3.18, -0.1, '#33508f');
        [['#f3efe4', 0.09, 0.02], ['#c8443a', 0.045, 0.026]].forEach(([color, w, d]) => {
          kit.box(0.46, w, d, 1.64, 3.32 - w / 2, -0.1, color);
          kit.box(w, 0.28, d, 1.64, 3.18, -0.1, color);
        });
      });
      // 빨간 전화박스
      kit.within([0.3, 0.06, 1.75], 0, 1, () => {
        kit.box(0.34, 0.78, 0.34, 0, 0, 0, '#c8332b');
        around(4, (a) => kit.box(0.22, 0.46, 0.02, sin(a) * 0.17, 0.2, cos(a) * 0.17, LAMP, a));
        kit.box(0.38, 0.07, 0.38, 0, 0.78, 0, '#b02a24');
      });
    },
  },
  colosseum: {
    land: '이탈리아', name: '콜로세움', called: '콜로세움을', gain: ['cement', 'brick'], at: [42.07, 12.89], big: 2.6, size: 3.4, tall: 2.9, cut: 1.2,
    effect: '사자는 없으니 안심하세요. 공장마다 시멘트와 벽돌이 더 많이 나와요', done: '관중석에 바람이 앉았어요. 온 세상 공장에서 시멘트와 벽돌이 더 많이 나와요',
    needs: [{ stone: 120, wood: 40 }, { stone: 120, cement: 60 }, { marble: 14, brick: 60, money: 400 }],
    icon: '<path d="M1 25V9c4-3 8-4 13-4s9 1 13 4v16c-4 1.500-8 2-13 2S5 26.500 1 25z" fill="#d9c29a"/><path d="M1 9c4-3 8-4 13-4s9 1 13 4c-4 2-8 3-13 3S5 11 1 9z" fill="#8a7350"/><path d="M4 24v-3.500a1.300 1.300 0 0 1 2.600 0v4M9 25v-3.500a1.500 1.500 0 0 1 3 0V25M16 25v-3.500a1.500 1.500 0 0 1 3 0V25M21.400 24.500v-4a1.300 1.300 0 0 1 2.600 0V24M4 17v-2a1.300 1.300 0 0 1 2.600 0v2.500M9 18v-2.500a1.500 1.500 0 0 1 3 0V18M16 18v-2.500a1.500 1.500 0 0 1 3 0V18M21.400 17.500V15a1.300 1.300 0 0 1 2.600 0v2" fill="#6b5638"/><path d="M1 18.500c8 2.500 18 2.500 26 0" stroke="#b89c6c" fill="none"/>',
    build(kit) {
      const [stone, pale, dark] = ['#d2bb92', '#e2d0aa', '#6b5638'];
      const [rx, rz] = [2.95, 2.5];
      kit.within([0, 0, 0], 0, 1, () => {
        kit.add(new THREE.CylinderGeometry(3.25, 3.25, 0.5, 40).scale(1, 1, 0.86).translate(0, -0.2, 0), '#c9b48c');
        const n = 40;
        const wide = 0.44;
        around(n, (a, i) => {
          const [x, z] = [sin(a) * rx, cos(a) * rz];
          const turn = Math.atan2(sin(a) / rx, cos(a) / rz);
          const broken = i > 2 && i < 15; // 앞쪽 오른편은 지진에 무너졌다.
          const levels = broken ? 2 : 4;
          const back = broken ? 0.3 : 0;
          kit.within([x, 0.05, z], turn, 1, () => {
            for (let l = 0; l < levels; l += 1) {
              const y = l * 0.64;
              const tone = toneOf(stone, (scatter(i * 7 + l) - 0.5) * 0.05);
              if (l < 3) {
                [-1, 1].forEach((s) => kit.box(0.13, 0.56, 0.36, s * (wide / 2 - 0.03), y, -0.18 - back, tone));
                kit.box(0.24, 0.42, 0.05, 0, y, -0.28 - back, dark);
                if (scatter(i * 3 + l) > 0.55) kit.box(0.16, 0.2, 0.02, 0, y + 0.08, -0.25 - back, LAMP);
                // 아치 위쪽
                kit.box(wide, 0.16, 0.36, 0, y + 0.42, -0.18 - back, tone);
                [-1, 1].forEach((s) => kit.triangles(s < 0 ? [-0.13, y + 0.3, 0.001 - back, 0.0, y + 0.42, 0.001 - back, -0.13, y + 0.42, 0.001 - back] : [0.13, y + 0.3, 0.001 - back, 0.13, y + 0.42, 0.001 - back, 0.0, y + 0.42, 0.001 - back], tone));
                kit.tube(0.04, 0.045, 0.56, wide / 2, y, 0.01 - back, pale, 6);
              } else {
                kit.box(wide + 0.02, 0.6, 0.34, 0, y, -0.18, tone);
                if (i % 2) kit.box(0.13, 0.17, 0.02, 0, y + 0.24, 0, dark);
                kit.box(0.07, 0.5, 0.05, wide / 2, y, 0.01, pale);
                kit.box(0.05, 0.2, 0.05, 0.1, y + 0.6, 0, pale);
              }
              kit.box(wide + 0.05, 0.07, 0.44, 0, y + 0.57, -0.17 - back, pale);
            }
            if (broken) kit.box(wide * 0.9, 0.12 + 0.3 * scatter(i), 0.24, 0, 1.33, -0.52, toneOf(stone, -0.03));
          });
        });
        // 관중석: 안쪽으로 내려가는 고리들
        const rows = 9;
        const seat = [];
        for (let i = 0; i <= rows; i += 1) seat.push([2.55 - i * 0.155, 1.68 - i * 0.16], [2.55 - (i + 1) * 0.155 + 0.002, 1.68 - i * 0.16]);
        const bowl = new THREE.LatheGeometry(seat.reverse().map(([r, y]) => new THREE.Vector2(r, y)), 40).scale(1, 1, rz / rx);
        kit.add(bowl, (x, y, z) => (Math.floor((Math.atan2(z, x) / (PI * 2)) * 16 + 16) % 4 === 0 ? '#b89c6c' : Math.floor(y * 6.25) % 2 ? '#cdb68c' : '#dcc8a0'));
        kit.add(new THREE.CylinderGeometry(1.02, 1.02, 0.03, 32).scale(1, 1, rz / rx), '#c99f66', 0, 0.12, 0);
        // 무대 밑의 미로
        kit.box(1.5, 0.05, 0.62, -0.05, 0.12, -0.36, '#7a6444');
        rowOf(5, -0.62, 0.52, (x) => kit.box(0.06, 0.12, 0.6, x, 0.14, -0.36, '#b89c6c'));
      });
      // 무너진 돌과 우산소나무
      [[1.9, 2.25, 0.3], [2.35, 1.85, 0.22], [2.75, 1.35, 0.26], [1.5, 2.55, 0.18]].forEach(([x, z, r], i) => kit.box(r, r * 0.8, r * 0.9, x, 0.02, z, toneOf(stone, i % 2 ? -0.05 : 0.03), i));
      [[-2.35, 2.2], [-2.75, 1.75]].forEach(([x, z], i) => {
        kit.tube(0.04, 0.07, 1, x, 0, z, '#7a5a42', 6);
        kit.spun([[0.05, 0], [0.42, 0.06], [0.36, 0.2], [0.001, 0.3]], x, 0.92, z, i ? '#4f7f4a' : '#5a8a50', 12, 8);
      });
    },
  },
  opera: {
    land: '호주', name: '오페라 하우스', called: '오페라 하우스를', gain: ['hide', 'sail'], at: [-33.64, 150.72], big: 2.4, size: 3.3, tall: 3.9, cut: 1.5,
    effect: '조개껍데기가 노래를 불러요. 목장에 가죽이 더 모이고 배도 하늘길도 빨라져요', done: '첫 공연은 갈매기 합창이에요. 목장에 가죽이 더 모이고, 배도 하늘길도 더 빨라요',
    needs: [{ stone: 90, cement: 40 }, { cement: 90, iron: 16 }, { tile: 24, glass: 10, wood: 40, money: 500 }],
    icon: '<path d="M1 26v-3.500h26V26z" fill="#c9a98c"/><path d="M3 22.500h22V20H3z" fill="#b8937a"/><path d="M5 20c-1-6 2-12 8-15-1 6 0 11 2 15z" fill="#fbf9f3"/><path d="M11 20c0-5 2-9 7-11-1 4 0 8 1.500 11z" fill="#efe9dc"/><path d="M17 20c0-3 2-6 6-7-1 3 0 5 1 7z" fill="#fbf9f3"/><path d="M8 20c-.5-4 1-8 4.500-12-.5 5 .2 9 1.800 12z" fill="#e2d9c6"/><path d="M1 26.500h26" stroke="#4f9fb8" stroke-width="1.500"/>',
    build(kit) {
      const [granite, step, sail] = ['#c0987e', '#d2ae94', '#fbf9f3'];
      slab(kit, 5.8, 0.04, 5.4, 0, 0, 0, '#5fa8c0');
      kit.box(5.1, 0.42, 4.5, 0, 0.02, 0, granite);
      kit.box(4.7, 0.2, 3.7, 0, 0.44, -0.3, toneOf(granite, 0.04));
      rowOf(12, -2.3, 2.3, (x) => [-1, 1].forEach((s) => kit.box(0.24, 0.17, 0.03, x, 0.18, s * 2.25, LAMP)));
      rowOf(10, -2, 2, (z) => [-1, 1].forEach((s) => kit.box(0.03, 0.17, 0.24, s * 2.55, 0.18, z, LAMP)));
      [0, 1, 2, 3, 4].forEach((i) => kit.box(3.6, 0.085 * (5 - i), 0.13, 0, 0.04, 2.26 + i * 0.12, i % 2 ? step : granite));
      // 껍데기 하나. 뒤끝(z = 0)에서 부풀어 앞(z = long)에서 뾰족한 아치로 열린다. wide: 앞쪽의 절반 너비, high: 앞쪽의 높이, lean: 앞으로 기운 정도
      const shell = (x, z, turn, wide, high, long, lean) => kit.within([x, 0.62, z], turn, 1, () => {
        const [m, n] = [14, 9];
        const c = 0.55;
        const arch = (k) => sqrt(Math.max(1 - ((k + c) / (1 + c)) ** 2, 0)) / sqrt(1 - (c / (1 + c)) ** 2); // 옆으로 k(0~1)만큼 갔을 때의 높이
        const spot = (t, s, k) => {
          const grown = Math.max(1 - (1 - t) ** 2.1, 0.0001);
          const y = high * k * grown ** 0.85 * arch(Math.abs(s));
          return [s * wide * k * grown ** 0.75, y, t * long + (lean * y) / high * t];
        };
        const [skin, inside] = [[], []];
        for (let i = 0; i < m; i += 1) for (let j = -n; j < n; j += 1) {
          const quad = (k) => [spot(i / m, j / n, k), spot((i + 1) / m, j / n, k), spot((i + 1) / m, (j + 1) / n, k), spot(i / m, (j + 1) / n, k)];
          const [a, b, d, e] = quad(1);
          skin.push(...a, ...b, ...d, ...a, ...d, ...e);
          const [p, q, r, u] = quad(0.95);
          inside.push(...p, ...r, ...q, ...p, ...u, ...r);
        }
        const rim = [];
        for (let j = -n; j < n; j += 1) {
          const [a, b, d, e] = [spot(1, j / n, 1), spot(1, (j + 1) / n, 1), spot(1, (j + 1) / n, 0.95), spot(1, j / n, 0.95)];
          rim.push(...a, ...e, ...d, ...a, ...d, ...b);
        }
        kit.triangles(skin, (px, y, pz) => (Math.floor(pz * 7 + y * 3) % 2 ? sail : '#f1ece0'));
        kit.triangles(inside, '#d9c6a4');
        kit.triangles(rim, '#e6dcc6');
        // 앞을 막은 유리
        const glass = [];
        for (let j = -n; j < n; j += 1) {
          const [a, b] = [spot(0.8, j / n, 0.94), spot(0.8, (j + 1) / n, 0.94)];
          glass.push(...a, b[0], 0, b[2] - ((lean * b[1]) / high) * 0.8, ...b, ...a, a[0], 0, a[2] - ((lean * a[1]) / high) * 0.8, b[0], 0, b[2] - ((lean * b[1]) / high) * 0.8);
        }
        kit.triangles(glass, (px, y) => (Math.floor((px + 3) * 9) % 4 === 0 || Math.floor(y * 5) % 3 === 0 ? '#6b5344' : LAMP));
      });
      // 큰 음악당과 작은 극장, 식당
      [[-1.05, 1, 0], [1.1, 0.82, 0]].forEach(([x, k]) => {
        shell(x, -0.95, 0, 0.98 * k, 3.05 * k, 1.75 * k, 0.72 * k);
        shell(x, -0.05, 0, 0.86 * k, 2.25 * k, 1.45 * k, 0.62 * k);
        shell(x, 0.75, 0, 0.72 * k, 1.5 * k, 1.1 * k, 0.5 * k);
        shell(x, -0.55, PI, 0.9 * k, 1.95 * k, 1.35 * k, 0.6 * k);
      });
      shell(2.05, 1.05, 0, 0.36, 0.72, 0.62, 0.2);
      shell(2.05, 1.05, PI, 0.36, 0.62, 0.55, 0.2);
      // 돛단배
      kit.within([-2.45, 0.05, 2.35], 0.8, 1, () => {
        kit.box(0.2, 0.09, 0.5, 0, 0, 0, '#f3efe4');
        kit.triangles([0, 0.12, -0.2, 0, 0.12, 0.16, 0, 0.78, 0, 0, 0.12, -0.2, 0, 0.78, 0, 0, 0.12, 0.16], '#c8443a');
        kit.box(0.02, 0.76, 0.02, 0, 0.08, 0.17, '#8a5c34');
      });
    },
  },
  flinders: {
    land: '호주', name: '플린더스 스트리트 역', called: '플린더스 스트리트 역을', gain: ['ride'], at: [-37.75, 145.05], big: 2.2, size: 3.4, tall: 4.7, cut: 1.8,
    effect: '시계 밑에서 만나자는 약속이 백 년째예요. 말도 자전거도 자동차도 더 빨리 달려요', done: '첫 전차가 땡땡 들어와요. 이제 온 세상 땅길이 한결 빨라요',
    needs: [{ stone: 90, wood: 40 }, { brick: 140, iron: 18, cement: 30 }, { copper: 30, glass: 10, money: 400 }],
    icon: '<path d="M0 25h28v2H0z" fill="#a39c90"/><path d="M1 14h26v11H1z" fill="#e3b45a"/><path d="M1 20h26v1H1zM1 14h26v1.500H1z" fill="#a9553c"/><path d="M9 11h10v14H9z" fill="#ecc474"/><path d="M10 25v-5c0-5 8-5 8 0v5z" fill="#5a3a2a"/><path d="M11 18.500c1-2.500 5-2.500 6 0z" fill="#ffd98a"/><path d="M10 11V9h8v2z" fill="#a9553c"/><path d="M10.500 9c0-6 7-6 7 0z" fill="#5fa08a"/><path d="M13.300 1h1.400v3.500h-1.400z" fill="#5fa08a"/><path d="M3 16.500h1.500V19H3zM6 16.500h1.500V19H6zM20.500 16.500H22V19h-1.500zM23.500 16.500H25V19h-1.500zM3 22h1.500v3H3zM6 22h1.500v3H6zM20.500 22H22v3h-1.500zM23.500 22H25v3h-1.500z" fill="#fff3cf"/>',
    build(kit) {
      const [wall, soft, brick, trim, copper] = ['#e3b45a', '#ecc474', '#a9553c', '#f5e6c4', '#5fa08a'];
      slab(kit, 6.2, 0.07, 5, 0, 0, 0.1, '#b0aa9e');
      kit.box(6.2, 0.02, 1, 0, 0.07, 1.95, '#7c7a78');
      const bay = (x, y, z, w, h) => {
        kit.box(w + 0.1, h + 0.08, 0.05, x, y - 0.04, z, trim);
        kit.add(new THREE.CylinderGeometry(w / 2 + 0.05, w / 2 + 0.05, 0.05, 12).rotateX(PI / 2), trim, x, y + h, z + 0.025);
        kit.box(w, h, 0.04, x, y, z + 0.02, '#5a4434');
        kit.add(new THREE.CylinderGeometry(w / 2, w / 2, 0.04, 12).rotateX(PI / 2), LAMP, x, y + h, z + 0.045);
        kit.box(w * 0.7, h * 0.62, 0.03, x, y + h * 0.2, z + 0.035, LAMP);
        kit.box(0.02, h, 0.03, x, y, z + 0.05, trim);
      };
      // 양쪽으로 길게 뻗은 건물
      const wing = (from, to) => {
        const [mid, long] = [(from + to) / 2, to - from];
        kit.box(long, 0.62, 1.7, mid, 0.07, -0.75, brick);
        kit.box(long + 0.06, 0.07, 1.8, mid, 0.69, -0.75, trim);
        kit.box(long, 0.95, 1.62, mid, 0.76, -0.75, wall);
        kit.box(long, 0.12, 1.65, mid, 1.2, -0.75, soft);
        kit.box(long + 0.08, 0.09, 1.82, mid, 1.71, -0.75, trim);
        kit.box(long, 0.2, 1.66, mid, 1.8, -0.75, brick);
        kit.box(long + 0.06, 0.05, 1.74, mid, 2, -0.75, trim);
        kit.box(long - 0.2, 0.1, 1.4, mid, 2.02, -0.75, '#8d8a84');
        const n = Math.round(long / 0.56);
        for (let i = 0; i < n; i += 1) {
          const x = from + (i + 0.5) * (long / n);
          [[0, 0.1], [PI, 1.6]].forEach(([turn, deep]) => kit.within([x, 0, turn ? -1.6 : 0.1], turn, 1, () => {
            bay(0, 0.15, 0, 0.26, 0.28);
            bay(0, 0.88, -0.04, 0.24, 0.24);
            kit.box(0.15, 0.2, 0.04, 0, 1.4, -0.03, trim);
            kit.box(0.1, 0.15, 0.05, 0, 1.42, -0.025, LAMP);
          }));
          kit.box(0.07, 0.95, 0.06, from + i * (long / n), 0.76, 0.08, trim);
        }
        // 길가의 차양
        kit.box(long, 0.05, 0.5, mid, 0.72, 0.34, '#8f4433');
        rowOf(n + 1, from + 0.08, to - 0.08, (x) => kit.tube(0.02, 0.025, 0.66, x, 0.07, 0.55, '#3f5a50', 6));
      };
      wing(-2.95, -0.72);
      wing(0.98, 2.95);
      // 가운데 정문: 커다란 아치와 시계들, 그 위의 초록 지붕
      kit.within([0.13, 0.07, -0.5], 0, 1, () => {
        kit.box(1.7, 2.35, 1.9, 0, 0, -0.05, wall);
        [-0.84, 0.84].forEach((x) => { [0, 0.5, 1, 1.5].forEach((y, i) => kit.box(0.3, 0.44, 0.34, x, y, 0.84, i % 2 ? brick : soft)); kit.box(0.34, 0.12, 0.38, x, 2, 0.84, trim); kit.tube(0.02, 0.19, 0.3, x, 2.4, 0.84, copper, 8); kit.box(0.28, 0.3, 0.3, x, 2.12, 0.84, soft); });
        const arch = (r, d, color, z) => { const shape = new THREE.Shape(); shape.moveTo(-r, 0).lineTo(-r, 0.72).absarc(0, 0.72, r, PI, 0, true).lineTo(r, 0).closePath(); kit.add(new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 14 }), color, 0, 0, z); };
        arch(0.72, 0.1, brick, 0.88);
        arch(0.62, 0.1, trim, 0.9);
        arch(0.55, 0.08, '#4a3428', 0.94);
        kit.add(new THREE.CircleGeometry(0.5, 14, 0, PI), LAMP, 0, 0.8, 1.025);
        [-0.5, -0.25, 0, 0.25, 0.5].forEach((k) => kit.beam([0, 0.8, 1.03], [sin(k * PI) * 0.5, 0.8 + cos(k * PI) * 0.5, 1.03], 0.025, trim));
        kit.box(1.12, 0.2, 0.05, 0, 0.6, 1.01, '#33302e');
        rowOf(7, -0.46, 0.46, (x) => { kit.add(new THREE.CylinderGeometry(0.062, 0.062, 0.03, 12).rotateX(PI / 2), '#fbf9f3', x, 0.7, 1.04); kit.box(0.012, 0.045, 0.02, x, 0.7, 1.055, '#33302e'); kit.box(0.036, 0.012, 0.02, x + 0.014, 0.695, 1.055, '#33302e'); });
        rowOf(4, -0.4, 0.4, (x) => kit.box(0.2, 0.42, 0.03, x, 0.05, 1.01, '#8a5a3a'));
        for (let i = 0; i < 4; i += 1) kit.box(1.5, 0.05 * (4 - i), 0.14, 0, 0, 1.06 + i * 0.13, i % 2 ? '#c9c4b5' : '#b5ae9e');
        kit.box(1.9, 0.1, 2.06, 0, 2.35, -0.05, trim);
        kit.box(1.5, 0.16, 1.6, 0, 2.45, -0.05, brick);
        // 둥근 지붕
        kit.tube(0.68, 0.7, 0.5, 0, 2.58, 0, wall, 8, PI / 8);
        around(8, (a) => { kit.box(0.24, 0.32, 0.04, sin(a) * 0.65, 2.66, cos(a) * 0.65, trim, a); kit.box(0.16, 0.26, 0.05, sin(a) * 0.655, 2.68, cos(a) * 0.655, LAMP, a); });
        kit.tube(0.8, 0.74, 0.08, 0, 3.06, 0, trim, 24);
        kit.spun([[0.74, 0], [0.72, 0.24], [0.54, 0.54], [0.26, 0.74], [0.16, 0.78]], 0, 3.13, 0, copper, 24, 12);
        around(8, (a) => { for (let i = 0; i < 4; i += 1) { const at = (k) => { const b = (k / 4) * 1.38; return [sin(a) * cos(b) * 0.75, 3.15 + sin(b) * 0.77, cos(a) * cos(b) * 0.75]; }; kit.beam(at(i), at(i + 1), 0.035, '#7fbfa6'); } }, PI / 8);
        kit.tube(0.15, 0.17, 0.24, 0, 3.88, 0, trim, 8);
        kit.box(0.08, 0.14, 0.32, 0, 3.93, 0, LAMP);
        kit.tube(0.02, 0.2, 0.28, 0, 4.12, 0, copper, 10);
        kit.tube(0.012, 0.016, 0.26, 0, 4.36, 0, GOLD, 5);
      });
      // 끝의 시계탑
      kit.within([-2.62, 0, -0.72], 0, 1, () => {
        kit.box(0.72, 3.05, 0.72, 0, 0.07, 0.02, soft);
        [1.95, 2.25, 3.08].forEach((y) => kit.box(0.82, 0.07, 0.82, 0, y, 0.02, trim));
        [-0.3, 0.3].forEach((x) => [-0.28, 0.32].forEach((z) => kit.box(0.16, 0.75, 0.16, x, 2.32, z, brick)));
        around(4, (a) => { const spot = (far, y, h, make) => kit.within([sin(a) * far, y, 0.02 + cos(a) * far], a, 1, make); spot(0.37, 2.7, 0, () => { kit.add(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16).rotateX(PI / 2), '#33302e'); kit.add(new THREE.CylinderGeometry(0.185, 0.185, 0.06, 16).rotateX(PI / 2), LAMP, 0, 0, 0.005); kit.box(0.02, 0.15, 0.02, 0, 0, 0.035, '#33302e'); kit.box(0.1, 0.02, 0.02, 0.04, -0.01, 0.035, '#33302e'); }); });
        kit.tube(0.36, 0.44, 0.16, 0, 3.14, 0.02, trim, 8, PI / 8);
        kit.spun([[0.36, 0], [0.34, 0.16], [0.2, 0.34], [0.05, 0.44]], 0, 3.29, 0.02, copper, 16, 8);
        kit.tube(0.01, 0.03, 0.34, 0, 3.7, 0.02, copper, 6);
      });
      // 땡땡 달리는 초록 전차
      [-0.17, 0.17].forEach((d) => kit.box(6.2, 0.02, 0.035, 0, 0.09, 1.98 + d, '#c9c9c6'));
      kit.within([-1.35, 0.11, 1.98], 0, 1, () => {
        kit.box(1.75, 0.1, 0.42, 0, 0.05, 0, '#33302e');
        kit.box(1.9, 0.26, 0.5, 0, 0.13, 0, '#2f6b4a');
        kit.box(1.9, 0.05, 0.52, 0, 0.37, 0, '#e8b94a');
        kit.box(1.8, 0.28, 0.44, 0, 0.42, 0, '#f5e6c4');
        rowOf(7, -0.75, 0.75, (x) => [-1, 1].forEach((s) => kit.box(0.17, 0.19, 0.02, x, 0.46, s * 0.225, LAMP)));
        [-1, 1].forEach((s) => { kit.box(0.02, 0.2, 0.32, s * 0.905, 0.46, 0, '#7fb4cc'); kit.ball(0.045, s * 0.96, 0.24, 0, LAMP, 6); });
        kit.box(1.96, 0.07, 0.54, 0, 0.7, 0, '#2f6b4a');
        kit.box(1.2, 0.06, 0.3, 0, 0.77, 0, '#d9d4c7');
        kit.beam([0.2, 0.82, 0], [-0.45, 1.12, 0], 0.03, '#33302e');
      });
      [[-2.9, 1.3], [-1, 1.3], [1.4, 1.3], [2.9, 1.3]].forEach(([x, z]) => { kit.tube(0.025, 0.035, 0.85, x, 0.07, z, '#3f5a50', 6); kit.ball(0.08, x, 0.98, z, LAMP, 8); });
    },
  },
  angkorwat: {
    land: '캄보디아', name: '앙코르와트', called: '앙코르와트를', gain: ['water', 'quiet'], at: [12.12, 103.44], big: 2.5, size: 3.4, tall: 4.7, cut: 1.9,
    effect: '연꽃 봉오리 다섯이 물에 비쳐요. 우물마다 물이 더 모이고 이웃은 어디서나 푹 자요', done: '연못에 탑이 거꾸로 피었어요. 우물마다 물이 더 모이고 이웃은 일터 곁에서도 푹 자요',
    needs: [{ stone: 120, water: 40 }, { stone: 150, wood: 60 }, { gold: 10, silk: 10, copper: 12, money: 300 }],
    icon: '<path d="M1 26h26v-2.500H1z" fill="#4f9fb8"/><path d="M3 23.500h22V20H3zM6 20h16v-3H6z" fill="#a89478"/><path d="M12 17c-1-4 .5-8 2-13 1.500 5 3 9 2 13z" fill="#b8a486"/><path d="M6.500 17c-.8-3 .3-5.500 1.500-9 1.200 3.500 2.300 6 1.500 9zM18.500 17c-.8-3 .3-5.500 1.500-9 1.200 3.500 2.300 6 1.500 9z" fill="#998568"/><path d="M12 14.500h4M12.300 11h3.400M7 14.500h2.200M19 14.500h2.200" stroke="#7a684e"/><path d="M12.500 23.500V21h3v2.500z" fill="#4a3f30"/>',
    build(kit) {
      const [stone, pale, dark] = ['#a89478', '#bfab8c', '#7a684e'];
      slab(kit, 5.8, 0.1, 5.8, 0, 0, 0, '#4f9fb8');
      slab(kit, 5, 0.15, 4.7, 0, 0, -0.3, '#7fa55a');
      [-1.6, -0.9, 0.9, 1.6].forEach((x, i) => [2.35, 2.55].forEach((z, j) => {
        kit.tube(0.13, 0.13, 0.012, x + j * 0.2, 0.1, z, '#5f9a5a', 9);
        if ((i + j) % 2) kit.spun([[0.02, 0], [0.09, 0.06], [0.001, 0.13]], x + j * 0.2, 0.11, z, '#f0a0be', 7, 5);
      }));
      // 들어가는 돌길과 뱀 모양 난간
      kit.box(0.72, 0.2, 1.5, 0, 0, 2.15, pale);
      [-1, 1].forEach((s) => {
        kit.box(0.07, 0.07, 1.3, s * 0.32, 0.26, 2.15, dark);
        rowOf(5, 1.6, 2.7, (z) => kit.box(0.06, 0.12, 0.06, s * 0.32, 0.15, z, dark));
        kit.spun([[0.07, 0], [0.05, 0.12], [0.15, 0.26], [0.001, 0.42]], s * 0.32, 0.2, 2.8, pale, 7, 7);
      });
      const lotus = (x, y, z, r, h) => {
        kit.box(r * 1.9, h * 0.22, r * 1.9, x, y, z, stone);
        around(4, (a) => kit.within([x + sin(a) * r * 0.96, y, z + cos(a) * r * 0.96], a, 1, () => {
          kit.box(r * 0.9, h * 0.2, r * 0.3, 0, 0, 0, pale);
          kit.box(r * 0.4, h * 0.13, 0.03, 0, 0, r * 0.16, '#3f3428');
          kit.box(r * 0.26, h * 0.06, 0.03, 0, h * 0.05, r * 0.17, LAMP);
          kit.triangles([-r * 0.5, h * 0.2, r * 0.16, r * 0.5, h * 0.2, r * 0.16, 0, h * 0.34, r * 0.16], pale);
        }));
        // 층층이 좁아지는 연꽃 봉오리
        for (let i = 0; i < 9; i += 1) {
          const k = i / 9;
          const wide = r * (1.02 * Math.cos(k * 1.42) ** 0.72);
          kit.tube(wide * 0.93, wide, h * 0.076, x, y + h * (0.2 + k * 0.72), z, i % 2 ? stone : toneOf(stone, -0.04), 12);
          kit.tube(wide * 1.04, wide * 1.04, h * 0.016, x, y + h * (0.27 + k * 0.72), z, pale, 12);
          if (i < 7) around(8, (a) => kit.tube(0.001, r * 0.11, h * 0.07, x + cos(a) * wide, y + h * (0.275 + k * 0.72), z + sin(a) * wide, dark, 4), i % 2 ? PI / 8 : 0);
        }
        kit.spun([[r * 0.2, 0], [r * 0.26, h * 0.03], [0.001, h * 0.12]], x, y + h * 0.9, z, GOLD, 9, 6);
      };
      // 둘러선 회랑. half: 가운데에서 회랑까지, y: 바닥, h: 벽 높이
      const gallery = (hx, hz, y, h, gates) => {
        const run = (x, z, long, turn) => kit.within([x, y, z], turn, 1, () => {
          kit.box(long, h, 0.4, 0, 0, 0, dark);
          const n = Math.round(long / 0.24);
          rowOf(n, -long / 2 + 0.08, long / 2 - 0.08, (at, i) => {
            kit.box(0.08, h, 0.07, at, 0, 0.23, pale);
            if (i % 4 === 1 && i < n - 1) kit.box(0.1, h * 0.4, 0.02, at + long / n / 2, h * 0.2, 0.205, LAMP);
          });
          kit.box(long + 0.1, 0.06, 0.6, 0, h, 0, pale);
          kit.add(new THREE.CylinderGeometry(0.25, 0.25, long, 10, 1, false, 0, PI).rotateZ(PI / 2).rotateX(-PI / 2).translate(0, 0, 0), stone, 0, h + 0.04, 0);
          if (gates) {
            kit.box(0.6, h * 1.35, 0.6, 0, 0, 0.02, pale);
            kit.box(0.26, h * 0.9, 0.03, 0, 0, 0.33, '#3f3428');
            kit.triangles([-0.36, h * 1.35, 0.33, 0.36, h * 1.35, 0.33, 0, h * 1.35 + 0.34, 0.33], pale);
            kit.tube(0.05, 0.36, 0.42, 0, h * 1.35, 0, stone, 8);
          }
        });
        run(0, hz, hx * 2, 0);
        run(0, -hz, hx * 2, PI);
        run(hx, 0, hz * 2, PI / 2);
        run(-hx, 0, hz * 2, -PI / 2);
      };
      kit.within([0, 0.08, -0.35], 0, 1, () => {
        kit.box(4.6, 0.16, 4, 0, 0, 0, pale);
        gallery(2.05, 1.75, 0.16, 0.42, true);
        kit.box(3.1, 0.5, 2.7, 0, 0.16, 0, stone);
        kit.box(3.2, 0.06, 2.8, 0, 0.62, 0, pale);
        gallery(1.35, 1.15, 0.68, 0.4, false);
        kit.box(1.75, 0.95, 1.55, 0, 0.68, 0, stone);
        kit.box(1.85, 0.07, 1.65, 0, 1.6, 0, pale);
        around(4, (a) => kit.within([0, 0, 0], a, 1, () => [0, 1, 2, 3, 4, 5].forEach((i) => kit.box(0.36, 0.155 * (6 - i), 0.09, 0, 0.68, (a % PI < 0.1 ? 0.8 : 0.9) + i * 0.07, i % 2 ? pale : stone))));
        lotus(0, 1.66, 0, 0.5, 2.85);
        [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => {
          lotus(a * 0.72, 1.66, b * 0.64, 0.28, 1.45);
          lotus(a * 2.05, 0.3, b * 1.75, 0.3, 1.35);
        });
      });
    },
  },
  burj: {
    land: '아랍에미리트', name: '부르즈 할리파', called: '부르즈 할리파를', gain: ['oil'], at: [23.9, 54.57], big: 2.2, size: 3.1, tall: 11.4, cut: 4.4,
    effect: '구름이 발목을 간질이는 탑이에요. 시추탑마다 석유가 더 올라와요', done: '구름 위에서 해가 두 번 져요. 온 세상 시추탑에서 석유가 더 올라와요',
    needs: [{ stone: 60, cement: 60 }, { cement: 90, iron: 24 }, { glass: 14, iron: 16, oil: 30, money: 600 }],
    icon: '<path d="M14 0v6" stroke="#aeb9c4" stroke-width="1.200"/><path d="M12.700 5h2.600v21h-2.600z" fill="#b4c4d2"/><path d="M10 11h2.700v15H10zM15.300 9H18v17h-2.700z" fill="#93a9bb"/><path d="M7.500 17H10v9H7.500zM18 15h2.500v11H18z" fill="#7a92a6"/><path d="M8 19h2M10 13h2.700M12.700 8h2.600M15.300 12H18M18 18h2.500M10 17h2.700M15.300 17H18M12.700 13h2.600" stroke="#ffd98a" stroke-width=".9"/><path d="M3 26h22" stroke="#4f9fb8" stroke-width="2"/>',
    build(kit) {
      const [glass, deep, steel] = ['#a9bccb', '#7f97aa', '#dfe6ea'];
      slab(kit, 5.4, 0.05, 5.4, 0, 0, 0, '#dcc49a');
      kit.tube(2.45, 2.5, 0.06, 0, 0.05, 0, '#e9dcc0', 36);
      // 분수 연못
      kit.within([0, 0.1, 1.85], 0, 1, () => {
        kit.add(new THREE.CylinderGeometry(1.35, 1.35, 0.05, 28).scale(1, 1, 0.42), '#efe6d2');
        kit.add(new THREE.CylinderGeometry(1.25, 1.25, 0.03, 28).scale(1, 1, 0.4), '#4f9fb8', 0, 0.025, 0);
        rowOf(7, -0.9, 0.9, (x, i) => kit.spun([[0.05, 0], [0.025, 0.2], [0.07, 0.34 + (i % 2) * 0.14], [0.001, 0.42 + (i % 2) * 0.16]], x, 0.04, (i % 2) * 0.1 - 0.05, '#dff1f7', 6, 7));
      });
      // 유리 기둥 하나. 층마다 띠가 있고 드문드문 불이 켜져 있다.
      let seed = 0;
      const pipe = (x, z, r, y, h) => {
        kit.tube(r * 0.97, r, h, x, y, z, glass, 12);
        for (let at = y + 0.14; at < y + h - 0.04; at += 0.2) {
          kit.tube(r * 1.025, r * 1.025, 0.05, x, at, z, deep, 12);
          around(6, (a) => {
            seed += 1;
            if (scatter(seed) > 0.62) kit.box(r * 0.34, 0.07, 0.02, x + sin(a) * r * 0.985, at + 0.07, z + cos(a) * r * 0.985, LAMP, a);
          });
        }
        kit.tube(r * 1.05, r * 1.05, 0.05, x, y + h - 0.02, z, steel, 12);
        around(4, (a) => kit.box(0.02, h, 0.02, x + sin(a) * r * 1.03, y, z + cos(a) * r * 1.03, steel, a), PI / 4);
      };
      // 세 갈래 날개가 돌아가며 짧아진다.
      const wings = [[4.6, 3.1, 1.6], [5.6, 3.7, 2.1], [6.4, 4.2, 1.1]];
      around(3, (a, i) => wings[i].forEach((h, j) => pipe(sin(a) * (0.42 + j * 0.44), cos(a) * (0.42 + j * 0.44), 0.33 - j * 0.035, 0.1, h)), PI / 3);
      pipe(0, 0, 0.42, 0.1, 7.3);
      pipe(0, 0, 0.29, 7.4, 1.1);
      pipe(0, 0, 0.18, 8.5, 0.9);
      kit.tube(0.09, 0.13, 0.7, 0, 9.4, 0, steel, 10);
      kit.tube(0.012, 0.07, 1.3, 0, 10.1, 0, steel, 8);
      kit.ball(0.05, 0, 11.38, 0, '#ff6a5a', 6);
      around(3, (a) => kit.within([sin(a) * 1.7, 0.1, cos(a) * 1.7], a, 1, () => {
        kit.box(0.8, 0.26, 0.44, 0, 0, 0, steel);
        kit.box(0.6, 0.15, 0.03, 0, 0.04, 0.22, LAMP);
      }), PI / 3);
      [[-2.2, 1.5], [2.2, 1.5], [-2.3, -0.6], [2.3, -0.6], [-0.7, -2.4], [0.7, -2.4]].forEach(([x, z]) => {
        kit.tube(0.03, 0.05, 0.62, x, 0.05, z, '#8a6a4a', 6);
        around(6, (a) => kit.beam([x, 0.66, z], [x + cos(a) * 0.3, 0.58, z + sin(a) * 0.3], 0.055, '#5f8f4a'));
      });
    },
  },
};

/* ---------- 짓다 만 모습: 다 지은 모형을 잘라서 만든다 ---------- */

// 모형을 그 높이에서 자른다. 위쪽에만 있는 조각은 빼고, 걸친 조각은 눌러서 덮는다. raw: 아직 칠하지 않은 색, mixing: 그 색이 섞이는 정도
// 돌려주는 것: 남은 모형이 차지하는 땅 [너비 절반, 깊이 절반]
function cutAt(kit, id, high, raw, mixing) {
  const { big = 1, stages, build } = WONDERS[id];
  const lift = LIFT * big;
  const whole = landmarkKit(THREE);
  whole.within([0, lift, 0], 0, big, () => build(whole, stages?.length));
  const bare = new THREE.Color(raw);
  const mixed = new THREE.Color();
  const half = [0, 0];
  whole.parts.forEach((piece) => {
    const { position, color } = piece.attributes;
    let [low, top] = [Infinity, -Infinity];
    for (let i = 0; i < position.count; i += 1) {
      low = Math.min(low, position.getY(i));
      top = Math.max(top, position.getY(i));
    }
    if (low > high + lift - 0.06 || (top > high && high - low < 0.2 * (top - low))) return;
    for (let i = 0; i < position.count; i += 1) {
      if (position.getY(i) > high) position.setY(i, high);
      if (position.getY(i) > 0.12) {
        half[0] = Math.max(half[0], Math.abs(position.getX(i)));
        half[1] = Math.max(half[1], Math.abs(position.getZ(i)));
      }
      mixed.fromBufferAttribute(color, i).lerp(bare, mixing);
      color.setXYZ(i, mixed.r, mixed.g, mixed.b);
    }
    if (top > high) piece.computeVertexNormals();
    kit.parts.push(piece);
  });
  return half;
}
// 돌을 들어 올리는 나무 기중기
const craneOf = (kit, x, z, high, turn, wood = '#a9763f') => kit.within([x, 0, z], turn, 1, () => {
  kit.box(0.5, 0.1, 0.5, 0, 0, 0, '#7f5a38');
  kit.box(0.13, high, 0.13, 0, 0, 0, wood);
  kit.beam([0, high * 0.72, 0], [0, high * 1.12, 1.15], 0.1, wood);
  kit.beam([0, high, 0], [0, high * 1.12, 1.15], 0.035, '#e8dcc0');
  kit.beam([0, high * 1.1, 1.13], [0, high * 0.6, 1.13], 0.03, '#e8dcc0');
  kit.box(0.3, 0.2, 0.26, 0, high * 0.6 - 0.2, 1.13, '#b5b4af');
});
// 터만 닦은 모습: 바닥과 첫 돌, 줄을 친 말뚝, 쌓아둔 재료
function groundOf(kit, id) {
  const { size, big = 1 } = WONDERS[id];
  cutAt(kit, id, WONDER.low * (1 + (big - 1) * 0.7), '#c4bfb2', 0.7);
  const far = size * big * 0.8;
  const corners = [[-far, -far], [far, -far], [far, far], [-far, far]];
  const n = Math.max(Math.round(far / 1.3), 1); // 한 변에 말뚝을 몇 칸으로 박는지
  corners.forEach(([x, z], i) => {
    const [a, b] = corners[(i + 1) % 4];
    for (let j = 0; j < n; j += 1) {
      const [px, pz, qx, qz] = [mix(x, a, j / n), mix(z, b, j / n), mix(x, a, (j + 1) / n), mix(z, b, (j + 1) / n)];
      kit.box(0.09, 1, 0.09, px, -0.3, pz, '#a9763f');
      kit.box(0.1, 0.1, 0.1, px, 0.6, pz, '#d8443a');
      kit.beam([px, 0.55, pz], [qx, 0.55, qz], 0.025, '#f3ead2');
    }
  });
  const floor = 0.3 * (1 + (big - 1) * 0.7);
  [[0, 0], [0.42, 0.04], [0.2, 0.3]].forEach(([d, y], i) => kit.box(0.38, 0.26, 0.3, -far * 0.62 + d, floor + y, far * 0.5, i % 2 ? '#a5a6a5' : '#b5b4af', i * 0.2));
  [0, 1, 2].forEach((i) => kit.box(1.1, 0.09, 0.14, far * 0.45, floor + (i === 2 ? 0.09 : 0), far * 0.5 + (i === 2 ? 0.08 : i * 0.16), '#c08a52'));
  craneOf(kit, -far * 0.55, -far * 0.4, 1.9 * sqrt(big), 0.7);
}
// 뼈대만 선 모습: 아래쪽은 거의 다 되었고 둘레에 비계가 서 있다. 비계는 건물이 커도 사람에게 맞는 크기다.
function frameOf(kit, id) {
  const { cut, size, big = 1 } = WONDERS[id];
  const [hx, hz] = cutAt(kit, id, cut * big, '#c9b594', 0.35).map((n) => Math.min(n, size * big * 0.86) + 0.12);
  const [wood, plank] = ['#b07d45', '#caa069'];
  const high = cut * big + 0.55;
  const step = 0.5 * sqrt(big); // 기둥 사이
  const run = (long, deep, turn) => kit.within([0, 0, 0], turn, 1, () => {
    const n = Math.max(Math.round(long / step), 2);
    rowOf(n + 1, -long, long, (x) => kit.box(0.08, high + 0.3, 0.08, x, -0.3, deep, wood));
    for (let y = 0.75; y < high; y += 1.1) {
      kit.box(long * 2, 0.05, 0.3, 0, y, deep, plank);
      kit.box(long * 2, 0.035, 0.035, 0, y + 0.42, deep + 0.12, wood);
    }
    rowOf(n, -long + long / n, long - long / n, (x, i) => { if (i % 2 === 0) kit.beam([x - long / n, 0.05, deep + 0.04], [x + long / n, high - 0.3, deep + 0.04], 0.045, wood); });
  });
  run(hx, hz, 0);
  run(hx, hz, PI);
  run(hz, hx, PI / 2);
  run(hz, hx, -PI / 2);
  craneOf(kit, hx * 0.4, -hz * 0.3, high + 1, -0.6);
}

/* ---------- 비워둔 터 ---------- */

// 아직 아무것도 짓지 않은 터: 둘레를 두른 말뚝과 줄, 네 귀퉁이의 주춧돌, 표지판. 가운데는 비어 있어서 걸어 다닌다.
const SIGN_AT = [0.2, 0.86]; // 표지판의 자리(터의 반지름의 몇 배)
function plotOf(kit, size) {
  const n = Math.round((PI * 2 * size) / 2.4);
  const at = (i) => { const a = ((i + 0.5) / n) * PI * 2; return [sin(a) * size * 0.95, cos(a) * size * 0.95]; };
  for (let i = 0; i < n; i += 1) {
    const [[x, z], [a, b]] = [at(i), at(i + 1)];
    kit.box(0.09, 0.95, 0.09, x, -0.3, z, '#a9763f', (i / n) * PI * 2);
    kit.box(0.11, 0.11, 0.11, x, 0.56, z, i % 2 ? '#d8443a' : '#f3ead2', (i / n) * PI * 2);
    if (i < n - 1) kit.beam([x, 0.5, z], [a, 0.5, b], 0.025, '#f3ead2'); // 표지판 앞은 드나들게 터놓는다.
  }
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([s, t], i) => {
    kit.box(0.62, 0.44, 0.62, s * size * 0.56, -0.26, t * size * 0.56, i % 2 ? '#c4c1b8' : '#b5b4af', i * 0.13);
    kit.box(0.4, 0.12, 0.4, s * size * 0.56, 0.18, t * size * 0.56, '#d2cfc6', i * 0.13);
  });
  [[0, 0, 0], [0.44, 0, 0.1], [0.2, 0.27, 0.05]].forEach(([x, y, z], i) => kit.box(0.4, 0.27, 0.32, -size * 0.3 + x, y, size * 0.7 + z, i % 2 ? '#a5a6a5' : '#b5b4af', i * 0.2));
  // 표지판: 글씨만 적혀 있다. 무엇이 설지는 읽어도 다 알 수 없다(signs.js).
  kit.within([size * SIGN_AT[0], 0, size * SIGN_AT[1]], 0, 1.25, () => {
    [-0.62, 0.62].forEach((x) => kit.box(0.1, 1.5, 0.1, x, -0.3, 0, '#6b4c34'));
    kit.box(1.5, 0.92, 0.07, 0, 0.34, 0.02, '#a9763f');
    kit.box(1.36, 0.78, 0.03, 0, 0.41, 0.06, '#f3ead2');
    [[0.98, 0.5], [0.83, 0.42], [0.68, 0.5], [0.53, 0.26]].forEach(([y, wide]) => kit.beam([-0.52, y, 0.085], [-0.52 + wide * 2, y, 0.085], 0.032, '#7a6248'));
    kit.box(0.17, 0.17, 0.03, 0.46, 0.46, 0.075, '#c8443a');
    kit.box(1.74, 0.09, 0.3, 0, 1.28, 0.04, '#7f5630');
  });
}
// 명소가 설 자리 { up, way 앞이 보는 쪽 }. 아무 데나 짓던 때의 명소면 null. tier: 몇 번 키운 것인지(만리장성만 자리가 달라진다)
const plotSeats = {};
function plotAt(id, tier = 0) {
  const { at, turn = 0, moves } = WONDERS[id];
  if (!at) return null;
  if (moves) return gateOfWall(tier);
  if (!plotSeats[id]) {
    const up = direction(...at);
    const way = new THREE.Vector3(0, -1, 0).addScaledVector(up, up.y).normalize().applyAxisAngle(up, (turn * PI) / 180);
    plotSeats[id] = { up, way };
  }
  return plotSeats[id];
}
// 그 명소가 차지하는 터들 [{ step 몇 번째 단계의 자리인지, up, way }]. 만리장성만 여럿이다.
const plotsOf = (id) => (WONDERS[id].moves ? WALL.gates : [0]).map((_, step) => ({ step, ...plotAt(id, step) }));

/* ---------- 만들기와 키우기에 넣기 ---------- */

const [MONTHS, SPANS] = [WONDER.months, ['여섯 달', '열 달', '한 해']];
Object.assign(WONDERS, GRANDS); // 큰 공사(grand.js)도 명소와 같은 길을 지난다.
const wondersNow = Object.keys(WONDERS).filter((id) => !WONDERS[id].gone); // 새로 지을 수 있는 명소들
Object.entries(WONDERS).forEach(([id, { land, gone, name, called, needs, effect, icon, size, tall, cut, big = 1, climb, stages, moves, buds, work, build }]) => {
  const whole = (step, only) => (kit) => kit.within([0, LIFT * big, 0], 0, big, () => build(kit, step, only));
  RECIPES[id] = { group: 'wonder', land, ...(gone && { gone }), name, called, effect, needs: stages ? needs : needs[0], months: MONTHS[0], takes: SPANS[0], seconds: 6, icon };
  GROWS[id] = stages || [
    { verb: '뼈대 세우기', go: '세우기', name: () => `${name} 뼈대`, gift: '비계를 두르고 기중기를 돌려요. 반은 온 거예요', needs: needs[1], months: MONTHS[1], takes: SPANS[1], seconds: 7, story: `${name}의 뼈대를 세웠어요` },
    { verb: '마지막 손질하기', go: '완성하기', name: () => name, gift: effect, needs: needs[2], months: MONTHS[2], takes: SPANS[2], seconds: 8, story: `${land}의 명소, ${called} 완성했어요` },
  ];
  GROWN[id] = [id, ...GROWS[id].map((_, i) => `${id} ${i + 1}`)];
  HOME_MODELS[id] = moves || work ? whole(0) : (kit) => groundOf(kit, id);
  // big: 멀리서 덜 키워 그리는 정도, slim: 가운데의 둥근 벽 대신 halls.js가 벽을 막는다. 예전의 두 곳은 다른 건물과 같다.
  const wide = size * big;
  // 만리장성은 관문의 문으로 지나다니니 막는 자리를 greatwall.js가 따로 둔다.
  HOME_SIZE[id] = { size: wide, tall: 1.9 * sqrt(big), rank: -1, ...(!gone && (moves ? { big: 4, block: 0, moves, tall } : { big: wide / 3.2, hall: climb || 7, slim: 0, buds })) };
  GROWS[id].forEach((stage, i) => {
    const last = i === GROWS[id].length - 1;
    if (buds) HOME_MODELS[`${id} new ${i + 1}`] = whole(i + 1, true);
    HOME_MODELS[`${id} ${i + 1}`] = stages || last ? whole(i + 1) : (kit) => frameOf(kit, id);
    HOME_SIZE[`${id} ${i + 1}`] = { tall: ((last || moves || work) && tall * big) || stage.tall || cut * big + 1.6 };
  });
  if (gone) return;
  // 비워둔 터. 마을 집처럼 세워두기만 하고 걸을 때 막지 않는다.
  HOME_MODELS[`plot ${id}`] = (kit) => plotOf(kit, wide);
  HOME_SIZE[`plot ${id}`] = { size: wide, tall: 1.4, rank: 4, block: 0, big: wide / 3.2 };
});
Object.values(SIGHTS).filter(({ find }) => find).forEach((sight) => { sight.at = WONDERS[sight.find].at; }); // 표지판은 그 명소가 설 터에 있다.
// 다 지은 나라의 명소인지. 큰 공사도 들어 있으니, 명소만 셀 때는 isGrand(grand.js)를 뺀다.
const isWonder = ({ kind, tier = 0 }) => Boolean(RECIPES[kind].land) && tier >= GROWS[kind].length;
// 그 명소가 설 빈터의 볼거리 이름(asks.js의 SIGHTS). 볼거리로 적지 않은 터면 undefined
const lotOf = (id) => Object.keys(SIGHTS).find((sight) => SIGHTS[sight].find === id);
// 그 명소를 바라는 마을(asks.js의 TALES). 표지판만 읽으면 되는 것이면 undefined
const seatFor = (id) => Object.keys(TALES).find((seat) => TALES[seat].wish.build === id);
