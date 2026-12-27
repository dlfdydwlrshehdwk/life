// 관저: 나라마다 하나씩 짓는, 나라 살림을 보는 집. 그 나라 안에서는 무엇이든 더 빨리 짓는다(life.js의 paceIn).
// 네 단계이고, 그 나라의 이야기(asks.js의 TALES)를 한 장 들어줄 때마다 한 단계씩 키울 수 있다: 한국이면 포도청 → 한성부 → 의정부 → 청와대.
// 마을이 없는 나라는 명소가 그 이야기다: 표지판 읽기 → 터 닦기 → 뼈대 → 완성(life.js의 chaptersIn).
// 모형의 이름은 '종류 나라'이고('office 대한민국', 'office 1 대한민국') 사람 키가 1, 바닥이 원점, 앞이 +Z다.

// 여기 숫자를 바꾸면 느낌이 달라진다.
const OFFICE = {
  pace: [0.8, 0.6, 0.5, 0.4], // 단계마다 그 나라에서 짓고 키우고 옮기는 데 걸리는 시간이 몇 배가 되는지. 바꾸면 PACE_WORDS도 고친다.
  size: 3.3, // 차지하는 반지름(키)
  lift: 0.2, // 울퉁불퉁한 땅에 풀이 뚫고 나오지 않게 마당을 통째로 올린 높이
};

// 나라마다 네 단계의 [이름, 소개하는 한마디]. 그 나라에 실제로 있는(있던) 관청과 관저다. 이름을 바꿔도 저장에는 단계만 남으니 괜찮다.
const OFFICES = {
  대한민국: [
    ['포도청', '도둑은 줄고 일손은 늘어요. 망치 소리도 덩달아 빨라져요'],
    ['한성부', '집터 문서에 도장이 쾅쾅. 짓겠다고 하면 바로 지어요'],
    ['의정부', '정승 셋이 고개를 끄덕이면 집 한 채가 뚝딱이에요'],
    ['청와대', '푸른 기와가 햇살에 반짝여요. 나라 안 목수가 다 모였어요'],
  ],
  일본: [
    ['반쇼', '밤새 불침번을 서요. 딱딱이 소리에 맞춰 일도 착착'],
    ['마치부교쇼', '벚꽃 문신을 한 나리가 공사 순서를 정리해줘요'],
    ['아카렌가 청사', '붉은 벽돌 지붕 밑에서 도면이 술술 나와요'],
    ['총리대신 관저', '유리 벽 너머로 대나무가 보여요. 회의는 짧고 공사는 빨라요'],
  ],
  중국: [
    ['현아', '북을 세 번 울리면 원님이 나와요. 공사 허락도 그 자리에서!'],
    ['부아', '문 앞의 가림벽을 돌면 일꾼 명부가 산더미예요'],
    ['총독서', '깃대가 하늘을 찔러요. 명령 한마디에 벽돌이 줄을 서요'],
    ['중난하이', '붉은 문 너머 호수가 잔잔해요. 손짓 한 번에 도시가 올라가요'],
  ],
  우즈베키스탄: [
    ['마할라 회관', '흰 수염 어르신이 부르면 온 골목이 벽돌을 날라요'],
    ['아르크 성', '아미르의 성문이 열리면 장인들이 줄지어 들어와요'],
    ['하키미야트', '푸른 타일 문 안에서 서류가 바람처럼 날아다녀요'],
    ['쿡사로이 궁전', '이름처럼 푸른 궁전이에요. 공사장마다 노래가 흘러요'],
  ],
  인도: [
    ['판차야트 회관', '반얀나무 그늘에 다섯 어른이 앉으면 못 정할 일이 없어요'],
    ['콧왈리', '콧수염 경관이 호루라기를 불면 수레가 착착 움직여요'],
    ['세크리터리엇', '붉은 사암 회랑이 길어도 결재는 금방이에요'],
    ['라슈트라파티 바반', '방이 삼백마흔 개래요. 목수가 쉴 방도 넉넉해요'],
  ],
  이집트: [
    ['움다의 집', '촌장님 댁 문은 늘 열려 있어요. 차 한 잔에 일꾼이 모여요'],
    ['무디리야', '줄무늬 돌벽 안에서 나일강 물때까지 다 적어둬요'],
    ['아브딘 궁전', '시계가 많기로 이름난 궁전이라 공사도 제시간에 끝나요'],
    ['이티하디야 궁전', '커다란 돔 아래에서는 속삭임도 명령이 돼요'],
  ],
  프랑스: [
    ['기마 헌병 초소', '말굽 소리가 들리면 다들 일하는 척, 아니 정말 일해요'],
    ['메리', '시청 시계가 정오를 치기 전에 허가가 나와요'],
    ['프레펙튀르', '창구가 이렇게 빠른 곳은 프랑스에 여기뿐이에요'],
    ['엘리제궁', '자갈 마당을 사각사각. 수요일 회의가 끝나면 온 나라가 바빠요'],
  ],
  페루: [
    ['탐보', '달리는 전령이 쉬어 가는 곳이에요. 소식이 빠르니 일도 빨라요'],
    ['카빌도', '긴 회랑 그늘에서 마을 일을 정해요. 종이 울리면 시작!'],
    ['토레 타글레 궁전', '나무 발코니에서 내려다보면 게으름 피울 틈이 없어요'],
    ['대통령궁', '정오의 근위병 교대식처럼 공사도 척척 맞아요'],
  ],
  미국: [
    ['보안관 사무소', '이 동네는 공사 중에 결투 금지예요'],
    ['카운티 법원', '땅땅땅! 판사님이 허가부터 내줘요'],
    ['주 의사당', '금빛 돔 아래에서 다수결로 빨리빨리를 정했어요'],
    ['백악관', '둥근 방에서 전화 한 통이면 온 나라 크레인이 돌아요'],
  ],
  러시아: [
    ['볼로스트 관청', '난로 곁에 도장이 있어요. 손이 녹으면 바로 찍어줘요'],
    ['시 두마', '의원들이 목소리를 높일수록 망치 소리도 커져요'],
    ['총독 관저', '겨울이 오기 전에 끝내라는 편지가 날아다녀요'],
    ['크렘린', '붉은 별이 켜지면 밤에도 공사가 멈추지 않아요'],
  ],
  영국: [
    ['보 스트리트 경찰서', '파란 등불 아래 줄을 서요. 새치기만 없어도 일이 빨라요'],
    ['길드홀', '장인들이 모여 솜씨를 겨뤄요. 지는 쪽이 차를 사요'],
    ['다우닝가 10번지', '검은 문 안쪽에 고양이가 살아요. 진짜 일은 고양이가 봐요'],
    ['버킹엄 궁전', '근위병이 꿈쩍도 않으니 일꾼들도 한눈을 못 팔아요'],
  ],
  이탈리아: [
    ['카라비니에리 초소', '붉고 푸른 깃털 모자가 지나가면 광장이 조용해져요'],
    ['팔라초 코무날레', '종탑에 오르면 온 동네 공사장이 한눈에 보여요'],
    ['키지 궁전', '원기둥에 새긴 이야기만큼 할 일이 빙글빙글 이어져요'],
    ['퀴리날레 궁전', '언덕 위의 노란 궁전이에요. 석공들이 솜씨를 아끼지 않아요'],
  ],
  호주: [
    ['기마경찰 초소', '양철 지붕에 비가 두두두. 비 그치면 바로 말에 올라요'],
    ['샤이어 홀', '시계탑 아래에서 춤추고, 투표하고, 공사도 정해요'],
    ['더 로지', '총리님 댁 마당에 왈라비가 놀러 와요. 일은 벌써 끝냈대요'],
    ['국회의사당', '지붕이 잔디 언덕이에요. 깃대가 워낙 높아서 어디서나 힘이 나요'],
  ],
  캄보디아: [
    ['살라 쿰', '바람이 통하는 마루에 둘러앉으면 품앗이가 정해져요'],
    ['살라 스록', '향을 피우고 시작한 공사는 비도 비켜가요'],
    ['살라 켓', '노란 벽에 긴 회랑. 더울 땐 그늘에서 일해요'],
    ['캄보디아 왕궁', '황금 첨탑이 빛나면 온 나라가 새벽부터 일어나요'],
  ],
  아랍에미리트: [
    ['마즐리스', '대추야자와 커피부터 한 잔. 이야기가 끝나면 집이 서 있어요'],
    ['알 파히디 요새', '산호돌로 쌓은 벽이 두툼해요. 한낮에도 일할 만해요'],
    ['카스르 알 호슨', '우물을 지키던 망루가 하얀 성이 됐어요. 이젠 도시를 지켜봐요'],
    ['카스르 알 와탄', '눈부신 흰 돔이에요. 사막에 하룻밤 새 도시가 서요'],
  ],
};

/* ---------- 같이 쓰는 조각 ---------- */

const [GRASS, GRAVEL, INKY] = ['#83b35e', '#e2d6bb', '#2b2f38'];
const DIM = '#8fa9b8'; // 불이 꺼진 창

// 마당의 바닥. path: 대문에서 문까지 난 길의 색, to: 길이 끝나는 앞뒤 자리
function groundsOf(kit, color, path = '', { w = 5.2, d = 4.6, z = 0, wide = 0.95, to = -0.4 } = {}) {
  slab(kit, w + 0.14, 0.02, d + 0.14, 0, 0, z, '#b9b4a6'); // 마당을 두른 돌
  slab(kit, w, 0.05, d, 0, 0, z, color);
  if (path) kit.box(wide, 0.02, d / 2 + z - to, 0, 0.045, (d / 2 + z + to) / 2, path);
}
// 층계. 위에서(y + rise × n) 앞으로 내려온다. z: 층계가 시작하는 앞뒤 자리
const stairOf = (kit, w, n, rise, run, x, y, z, color) => { for (let i = 0; i < n; i += 1) kit.box(w, rise * (n - i), run + 0.01, x, y, z + run * (i + 0.5), i % 2 ? color : toneOf(color, 0.03)); };
// 앞이 트인 네모난 담. cap: 담 위에 얹은 것의 색, gap: 트인 너비, bare: 앞쪽 담은 없는지
function rampart(kit, w, d, h, { wall, cap, gap = 1.3, z = 0, thick = 0.14, over = 0.12, bare = false }) {
  const run = (wide, x, at, turn = 0) => kit.within([x, 0.05, at], turn, 1, () => {
    kit.box(wide, h, thick, 0, 0, 0, wall);
    if (cap) kit.box(wide + 0.04, 0.07, thick + over, 0, h, 0, cap);
  });
  run(w, 0, z - d / 2);
  [-1, 1].forEach((s) => {
    run(d, s * (w / 2), z, PI / 2);
    if (!bare) run((w - gap) / 2, s * (gap / 2 + (w - gap) / 4), z + d / 2);
  });
}
// 창 하나. arch: 위가 둥근지
function paneOf(kit, x, y, z, w, h, frame, { arch = false, glass = LAMP, turn = 0 } = {}) {
  kit.within([x, y, z], turn, 1, () => {
    kit.box(w + 0.08, h + 0.08, 0.06, 0, -0.04, 0, frame);
    kit.box(w, h, 0.03, 0, 0, 0.025, glass);
    if (!arch) return;
    [[w / 2 + 0.04, 0.06, 0, frame], [w / 2, 0.03, 0.025, glass]].forEach(([r, thick, at, color]) => kit.add(new THREE.CylinderGeometry(r, r, thick, 9, 1, false, PI / 2, PI).rotateX(PI / 2), color, 0, h, at));
  });
}
// 창이 줄지은 건물 한 덩어리. rows: 층, cols와 ends: 앞뒤와 옆의 창 수, arch: 둥근 창(true 모두, 'low' 아래층만), pier: 창 사이 쪽기둥의 색, foot: 아래에 두른 돌, skip: 문이 있어서 아래층 창을 비워두는 너비
function massOf(kit, { w, d, h, x = 0, y = 0.05, z = 0, wall, trim, rows = 2, cols = 5, ends = 2, win = [0.18, 0.32], arch = false, pier = '', foot = '', skip = 0, eave = 0.14 }) {
  kit.box(w, h, d, x, y, z, wall);
  if (foot) kit.box(w + 0.08, 0.16, d + 0.08, x, y, z, foot);
  const high = h / rows;
  const side = (wide, deep, n, turn) => kit.within([x, y, z], turn, 1, () => {
    for (let i = 0; i < n; i += 1) {
      const at = ((i + 0.5) / n - 0.5) * (wide - 0.08);
      for (let row = 0; row < rows; row += 1) {
        if (!turn && !row && Math.abs(at) < skip) continue;
        const round = arch === true || (arch === 'low' && !row);
        paneOf(kit, at, row * high + (high - win[1] - (round ? win[0] / 2 : 0)) * 0.55, deep / 2, ...win, trim, { arch: round, glass: scatter(i * 7 + row * 3 + turn + w) > 0.4 ? LAMP : DIM });
      }
    }
    if (pier) for (let i = 0; i <= n; i += 1) kit.box(0.07, h, 0.06, (i / n - 0.5) * (wide - 0.08), 0, deep / 2 + 0.01, pier);
  });
  side(w, d, cols, 0);
  side(w, d, cols, PI);
  side(d, w, ends, PI / 2);
  side(d, w, ends, -PI / 2);
  for (let row = 1; row < rows; row += 1) kit.box(w + 0.06, 0.05, d + 0.06, x, y + row * high - 0.02, z, trim);
  if (eave) kit.box(w + eave, 0.09, d + eave, x, y + h - 0.03, z, trim);
}
// 앞을 보는 세모 박공
const peakOn = (kit, w, h, deep, x, y, z, face, roof) => kit.within([x, y, z], PI / 2, 1, () => prism(kit, [[w / 2, 0], [0, h], [-w / 2, 0]], deep / 2, (i) => (i === 0 || i === 1 ? roof : face)));
// 기둥이 늘어선 현관. z: 벽, deep: 벽에서 나온 깊이, peak: 박공의 높이(0이면 평평하다)
function porchOf(kit, { w, h, n = 4, deep = 0.45, x = 0, y = 0.05, z = 0, turn = 0, color, r = 0.06, peak = 0.32, roof = color }) {
  kit.within([x, y, z], turn, 1, () => {
    kit.box(w + 0.2, 0.08, deep + 0.12, 0, 0, deep / 2, toneOf(color, -0.05));
    rowOf(n, -w / 2, w / 2, (at) => {
      kit.tube(r * 0.85, r, h - 0.08, at, 0.08, deep - 0.05, color, 9);
      kit.box(r * 2.8, 0.05, r * 2.8, at, h - 0.05, deep - 0.05, color);
      kit.box(r * 2.8, 0.05, r * 2.8, at, 0.07, deep - 0.05, color);
    });
    kit.box(w + 0.24, 0.14, deep + 0.16, 0, h, deep / 2 + 0.02, color);
    if (peak) {
      peakOn(kit, w + 0.34, peak, deep + 0.2, 0, h + 0.14, deep / 2 + 0.03, color, roof);
      peakOn(kit, w - 0.1, peak * 0.62, 0.02, 0, h + 0.19, deep + 0.135, toneOf(color, -0.09), color);
    }
  });
}
// 위로 좁아지는 네모난 덩어리(두 겹 지붕의 아래, 비스듬한 성벽)
function taperOf(kit, w, d, w2, d2, h, x, y, z, color, top = color) {
  const [a, b, c, e] = [w / 2, d / 2, w2 / 2, d2 / 2];
  kit.within([x, y, z], 0, 1, () => {
    [1, -1].forEach((s) => {
      kit.triangles([-a * s, 0, b * s, a * s, 0, b * s, c * s, h, e * s, -a * s, 0, b * s, c * s, h, e * s, -c * s, h, e * s], color);
      kit.triangles([a * s, 0, b * s, a * s, 0, -b * s, c * s, h, -e * s, a * s, 0, b * s, c * s, h, -e * s, c * s, h, e * s], color);
    });
    kit.box(w2, 0.03, d2, 0, h - 0.02, 0, top);
  });
}
// 가파른 두 겹 지붕과 지붕창. n: 앞뒤의 지붕창 수
function mansard(kit, w, d, h, x, y, z, slate, trim, n = 3) {
  taperOf(kit, w + 0.1, d + 0.1, w - 0.42, d - 0.42, h, x, y, z, slate, toneOf(slate, -0.06));
  kit.box(w - 0.36, 0.05, d - 0.36, x, y + h, z, trim);
  [0, PI].forEach((turn) => kit.within([x, y, z], turn, 1, () => {
    for (let i = 0; i < n; i += 1) {
      const at = ((i + 0.5) / n - 0.5) * (w - 0.3);
      kit.box(0.22, h * 0.62, 0.24, at, h * 0.12, d / 2 - 0.1, trim);
      kit.box(0.13, h * 0.42, 0.03, at, h * 0.2, d / 2 + 0.02, LAMP);
      peakOn(kit, 0.3, 0.11, 0.3, at, h * 0.74, d / 2 - 0.1, trim, slate);
    }
  }));
}
// 난간. 네모를 빙 두른다.
function railOf(kit, w, d, h, x, y, z, color, gap = 0.22) {
  [[w, d, 0], [w, d, PI], [d, w, PI / 2], [d, w, -PI / 2]].forEach(([wide, deep, turn]) => kit.within([x, y, z], turn, 1, () => {
    kit.box(wide, 0.045, 0.07, 0, h - 0.045, deep / 2, color);
    const n = Math.max(Math.round(wide / gap), 2);
    rowOf(n, -wide / 2 + 0.03, wide / 2 - 0.03, (at) => kit.box(0.05, h - 0.03, 0.05, at, 0, deep / 2, color));
  }));
}
// 쇠창살 울타리. 앞쪽에 한 줄로 서고 가운데(gap)가 문이다. tip: 살 끝의 색
function grille(kit, w, z, { gap = 1.1, h = 0.72, post = '#e9e2d0', tip = GOLD, bar = INKY } = {}) {
  [-1, 1].forEach((s) => {
    const wide = (w - gap) / 2;
    const mid = s * (gap / 2 + wide / 2);
    kit.box(wide, 0.14, 0.12, mid, 0.05, z, post);
    [0.24, h - 0.1].forEach((y) => kit.box(wide, 0.03, 0.03, mid, y, z, bar));
    const n = Math.round(wide / 0.15);
    for (let i = 0; i < n; i += 1) {
      const at = mid + ((i + 0.5) / n - 0.5) * wide;
      kit.box(0.025, h - 0.1, 0.025, at, 0.1, z, bar);
      kit.box(0.04, 0.05, 0.04, at, h, z, tip);
    }
    [s * (gap / 2), s * (w / 2)].forEach((x) => {
      kit.box(0.2, h + 0.18, 0.2, x, 0.05, z, post);
      kit.box(0.26, 0.05, 0.26, x, h + 0.22, z, toneOf(post, 0.05));
      kit.ball(0.07, x, h + 0.33, z, LAMP, 7);
    });
  });
}
const bushOf = (kit, x, z, r = 0.2, color = '#4f8f4a') => kit.ball(r, x, r * 0.75, z, color, 7);
const hedgeOf = (kit, w, d, x, z, h = 0.2, color = '#4f8f4a') => kit.box(w, h, d, x, 0.04, z, color);
function treeOf(kit, x, z, k = 1, leaf = '#4f8f4a', trunk = '#6b4c34') {
  kit.tube(0.04 * k, 0.07 * k, 0.6 * k, x, 0, z, trunk, 6);
  [[0, 0.82, 0, 0.34], [0.2, 0.66, 0.1, 0.22], [-0.18, 0.7, -0.08, 0.24]].forEach(([a, y, b, r], i) => kit.ball(r * k, x + a * k, y * k, z + b * k, toneOf(leaf, i * 0.025), 8));
}
// 가지가 층층이 퍼진 소나무
function pineOf(kit, x, z, k = 1) {
  kit.beam([x, 0, z], [x + 0.12 * k, 0.95 * k, z], 0.09 * k, '#7a5038');
  [[0.02, 0.62, 0.32], [0.2, 0.82, 0.3], [0.1, 1.02, 0.24]].forEach(([a, y, r], i) => kit.add(new THREE.SphereGeometry(r * k, 9, 6).scale(1, 0.42, 1), i % 2 ? '#3f7a4a' : '#35683f', x + a * k, y * k, z + (i - 1) * 0.08 * k));
}
const cypressOf = (kit, x, z, h = 1.3, color = '#3f6b40') => {
  kit.tube(0.03, 0.04, 0.2, x, 0, z, '#6b4c34', 5);
  kit.spun([[0.05, 0], [0.17, h * 0.25], [0.12, h * 0.65], [0.01, h]], x, 0.14, z, color, 7, 6);
};
// 분수: 둥근 물통과 물줄기
function sprayOf(kit, x, z, r = 0.42, stone = '#d9d3c3') {
  kit.tube(r, r + 0.04, 0.16, x, 0.03, z, stone, 18);
  kit.tube(r - 0.07, r - 0.07, 0.02, x, 0.18, z, '#7fc0dc', 18);
  kit.tube(0.05, 0.08, 0.3, x, 0.16, z, stone, 8);
  kit.tube(r * 0.42, r * 0.2, 0.07, x, 0.42, z, stone, 12);
  kit.tube(0.02, 0.05, 0.24, x, 0.48, z, '#d8f0f8', 6);
  around(6, (a) => kit.beam([x + cos(a) * r * 0.38, 0.47, z + sin(a) * r * 0.38], [x + cos(a) * r * 0.68, 0.2, z + sin(a) * r * 0.68], 0.025, '#d8f0f8'));
}
const postLamp = (kit, x, z, h = 0.9, color = INKY) => {
  kit.tube(0.025, 0.045, h, x, 0.03, z, color, 6);
  kit.box(0.13, 0.17, 0.13, x, h, z, LAMP);
  kit.tube(0.01, 0.12, 0.08, x, h + 0.17, z, color, 4, PI / 4);
};
// 이름을 적은 현판
const plaqueOf = (kit, x, y, z, w = 0.62, h = 0.24, board = '#1f2229', ink = GOLD, n = 3) => {
  kit.box(w + 0.08, h + 0.08, 0.05, x, y - 0.04, z, toneOf(board, 0.12));
  kit.box(w, h, 0.03, x, y, z + 0.02, board);
  for (let i = 0; i < n; i += 1) {
    const at = x + ((i + 0.5) / n - 0.5) * w * 0.86;
    kit.box(0.09, 0.025, 0.02, at, y + h * 0.66, z + 0.035, ink);
    kit.box(0.025, h * 0.6, 0.02, at + (i % 2 ? 0.02 : -0.02), y + h * 0.18, z + 0.035, ink);
    kit.box(0.08, 0.025, 0.02, at, y + h * 0.3, z + 0.035, ink);
  }
};
// 문 앞의 돌사자
const lionOf = (kit, x, z, k = 1, color = '#c9c5ba') => kit.within([x, 0.03, z], 0, k, () => {
  kit.box(0.34, 0.2, 0.4, 0, 0, 0, toneOf(color, -0.08));
  kit.box(0.22, 0.28, 0.26, 0, 0.2, -0.03, color);
  kit.ball(0.15, 0, 0.56, 0.07, color, 8);
  [-0.07, 0.07].forEach((a) => kit.box(0.07, 0.2, 0.08, a, 0.2, 0.13, color));
  kit.box(0.12, 0.06, 0.06, 0, 0.48, 0.2, toneOf(color, -0.1));
});

/* ---------- 국기와 문지기 ---------- */

// put(왼쪽, 아래, 오른쪽, 위, 색, 겹), disc(가로, 세로, 반지름, 색, 겹, 반쪽만 'up' | 'down'). 자리는 깃발의 너비와 높이를 1로 본 것이고, 겹이 클수록 위에 온다.
const threeRows = (colors) => (put) => colors.forEach((color, i) => put(0, 1 - (i + 1) / 3, 1, 1 - i / 3, color));
const threeCols = (colors) => (put) => colors.forEach((color, i) => put(i / 3, 0, (i + 1) / 3, 1, color));
function unionOf(put, w = 1, h = 1, x = 0, y = 0) {
  put(x, y, x + w, y + h, '#23386f');
  for (let i = 0; i < 9; i += 1) [i, 8 - i].forEach((j) => { // 비스듬한 줄은 작은 네모를 층층이 이어 그린다
    const [a, b] = [x + ((i + 0.5) / 9) * w, y + ((j + 0.5) / 9) * h];
    put(a - w * 0.065, b - h * 0.075, a + w * 0.065, b + h * 0.075, '#f7f4ea', 1.4);
    put(a - w * 0.055, b - h * 0.028, a + w * 0.055, b + h * 0.028, '#c8323c', 1.8);
  });
  put(x, y + h * 0.36, x + w, y + h * 0.64, '#f7f4ea', 2);
  put(x + w * 0.41, y, x + w * 0.59, y + h, '#f7f4ea', 2);
  put(x, y + h * 0.42, x + w, y + h * 0.58, '#c8323c', 3);
  put(x + w * 0.45, y, x + w * 0.55, y + h, '#c8323c', 3);
}
const ENSIGNS = {
  대한민국(put, disc) {
    put(0, 0, 1, 1, '#fbfaf6');
    disc(0.5, 0.5, 0.27, '#c8323c', 2, 'up');
    disc(0.5, 0.5, 0.27, '#2f4f9a', 2, 'down');
    [[0.17, 0.78], [0.83, 0.22], [0.17, 0.22], [0.83, 0.78]].forEach(([x, y]) => put(x - 0.06, y - 0.08, x + 0.06, y + 0.08, '#2b2f38', 2));
  },
  일본(put, disc) {
    put(0, 0, 1, 1, '#fbfaf6');
    disc(0.5, 0.5, 0.3, '#c8263a', 2);
  },
  중국(put, disc) {
    put(0, 0, 1, 1, '#d8302a');
    disc(0.2, 0.7, 0.15, '#f7d94a', 2);
    [[0.38, 0.88], [0.45, 0.74], [0.45, 0.58], [0.38, 0.46]].forEach(([x, y]) => disc(x, y, 0.05, '#f7d94a', 2));
  },
  우즈베키스탄(put, disc) {
    put(0, 0.67, 1, 1, '#2f8fc0');
    put(0, 0.33, 1, 0.67, '#fbfaf6');
    put(0, 0, 1, 0.33, '#3f9a5a');
    [0.33, 0.67].forEach((y) => put(0, y - 0.025, 1, y + 0.025, '#c8323c', 2));
    disc(0.17, 0.84, 0.1, '#fbfaf6', 2);
  },
  인도(put, disc) {
    threeRows(['#ef8a3a', '#fbfaf6', '#3f8f4a'])(put);
    disc(0.5, 0.5, 0.13, '#2f4f9a', 2);
  },
  이집트(put, disc) {
    threeRows(['#c8323c', '#fbfaf6', '#2b2f38'])(put);
    disc(0.5, 0.5, 0.11, '#c9a04a', 2);
  },
  프랑스: threeCols(['#2f4f9a', '#fbfaf6', '#d2404a']),
  페루: threeCols(['#d2303a', '#fbfaf6', '#d2303a']),
  미국(put) {
    for (let i = 0; i < 7; i += 1) put(0, i / 7, 1, (i + 1) / 7, i % 2 ? '#fbfaf6' : '#c8323c');
    put(0, 3 / 7, 0.42, 1, '#2f3f7a', 2);
    [[0.1, 0.62], [0.3, 0.62], [0.2, 0.75], [0.1, 0.88], [0.3, 0.88]].forEach(([x, y]) => put(x - 0.025, y - 0.035, x + 0.025, y + 0.035, '#fbfaf6', 3));
  },
  러시아: threeRows(['#fbfaf6', '#2f5fb0', '#d2303a']),
  영국: (put) => unionOf(put),
  이탈리아: threeCols(['#3f8f5a', '#fbfaf6', '#d2404a']),
  호주(put, disc) {
    put(0, 0, 1, 1, '#23386f');
    unionOf((x, y, a, b, color, layer = 1) => put(x, y, a, b, color, layer + 1), 0.5, 0.5, 0, 0.5);
    [[0.25, 0.22, 0.1], [0.75, 0.82, 0.05], [0.62, 0.56, 0.05], [0.88, 0.6, 0.05], [0.75, 0.2, 0.05]].forEach(([x, y, r]) => disc(x, y, r, '#fbfaf6', 2));
  },
  캄보디아(put) {
    put(0, 0, 1, 1, '#2f4f9a');
    put(0, 0.25, 1, 0.75, '#d2303a', 2);
    [[0.34, 0.66, 0.34, 0.4], [0.38, 0.45, 0.4, 0.56], [0.46, 0.54, 0.4, 0.66], [0.55, 0.62, 0.4, 0.56]].forEach(([x, a, y, b]) => put(x, y, a, b, '#fbfaf6', 3));
  },
  아랍에미리트(put) {
    threeRows(['#3f8f4a', '#fbfaf6', '#2b2f38'])(put);
    put(0, 0, 0.26, 1, '#d2303a', 2);
  },
};
// 깃대와 국기. y: 깃대가 서는 높이, high: 깃대의 길이, k: 깃발의 크기
function ensignOf(kit, land, x, y, z, { high = 1.5, k = 1, pole = '#dfe3e6' } = {}) {
  const [w, h] = [0.54 * k, 0.36 * k];
  kit.tube(0.016 + 0.004 * k, 0.026 + 0.006 * k, high, x, y, z, pole, 6);
  kit.ball(0.045 * k, x, y + high + 0.02, z, GOLD, 6);
  const at = (u, v) => [x + 0.02 + u * w, y + high - 0.05 - h + v * h];
  const put = (l, b, r, t, color, layer = 1) => { const [ax, ay] = at((l + r) / 2, b); kit.box((r - l) * w, (t - b) * h, 0.012 + layer * 0.006, ax, ay, z, color); };
  const disc = (u, v, r, color, layer = 1, half = '') => { const [ax, ay] = at(u, v); kit.add(new THREE.CylinderGeometry(r * h, r * h, 0.012 + layer * 0.006, half ? 8 : 12, 1, false, half === 'down' ? -PI / 2 : PI / 2, half ? PI : PI * 2).rotateX(PI / 2), color, ax, ay, z); };
  ENSIGNS[land](put, disc);
}

// 머리에 쓴 것. 머리는 높이 0.86에 있는 반지름 0.12의 공이다.
const CAPS = {
  brim(kit, tint) { // 벙거지
    kit.tube(0.24, 0.24, 0.025, 0, 0.92, 0, tint, 12);
    kit.ball(0.115, 0, 0.95, 0, tint, 8);
    kit.box(0.03, 0.12, 0.1, 0, 1.03, -0.06, '#c8443a');
  },
  cone: (kit, tint) => kit.tube(0.001, 0.25, 0.14, 0, 0.92, 0, tint, 12),
  drum(kit, tint) { // 청나라 관모
    kit.tube(0.07, 0.17, 0.12, 0, 0.92, 0, tint, 10);
    kit.ball(0.045, 0, 1.06, 0, '#c8443a', 6);
  },
  fur: (kit, tint) => kit.tube(0.15, 0.16, 0.18, 0, 0.9, 0, tint, 10),
  bear: (kit, tint) => kit.spun([[0.13, 0], [0.165, 0.12], [0.13, 0.27], [0.001, 0.32]], 0, 0.88, 0, tint, 10, 7),
  turban(kit, tint) {
    kit.add(new THREE.TorusGeometry(0.1, 0.06, 6, 11).rotateX(PI / 2), tint, 0, 0.95, 0);
    kit.ball(0.09, 0, 0.98, 0, toneOf(tint, 0.06), 7);
    kit.box(0.09, 0.14, 0.02, 0, 0.98, 0.1, GOLD);
  },
  fez(kit, tint) {
    kit.tube(0.085, 0.115, 0.14, 0, 0.92, 0, tint, 10);
    kit.beam([0, 1.06, 0], [0.12, 0.98, -0.04], 0.02, '#2b2f38');
  },
  bicorne(kit, tint) {
    kit.add(new THREE.SphereGeometry(0.2, 10, 6).scale(1.15, 0.75, 0.4), tint, 0, 0.97, 0);
    kit.box(0.04, 0.14, 0.04, 0, 1.06, 0.02, '#c8323c');
  },
  plume(kit, tint) { // 깃털 달린 투구
    kit.ball(0.135, 0, 0.92, 0, tint, 9);
    kit.box(0.035, 0.16, 0.24, 0, 0.98, -0.03, '#c8323c');
  },
  cap(kit, tint) {
    kit.tube(0.15, 0.12, 0.08, 0, 0.94, 0, tint, 10);
    kit.box(0.17, 0.02, 0.1, 0, 0.93, 0.12, '#22262e');
  },
  bobby: (kit, tint) => kit.spun([[0.16, 0], [0.13, 0.06], [0.11, 0.17], [0.001, 0.22]], 0, 0.91, 0, tint, 10, 7),
  slouch(kit, tint) {
    kit.tube(0.23, 0.23, 0.02, 0, 0.93, 0, tint, 11);
    kit.tube(0.1, 0.12, 0.11, 0, 0.94, 0, tint, 9);
  },
  scarf(kit, tint) {
    kit.ball(0.135, 0, 0.9, -0.02, tint, 8);
    kit.box(0.24, 0.24, 0.06, 0, 0.66, -0.1, tint);
    kit.add(new THREE.TorusGeometry(0.12, 0.02, 5, 11).rotateX(PI / 2), '#22262e', 0, 0.97, 0);
  },
  band(kit, tint) {
    kit.tube(0.125, 0.125, 0.05, 0, 0.9, 0, tint, 9);
    kit.box(0.05, 0.16, 0.02, 0, 0.94, 0.1, GOLD);
  },
};
// 문 앞을 지키는 사람: [예전 옷, 마지막 단계의 옷(없으면 같다)]. robe: 발목까지 오는 긴 옷, held: 손에 든 것
const GUARDS = {
  대한민국: [{ coat: '#34507a', legs: '#f3efe4', sash: '#c8443a', cap: 'brim', tint: '#23262e', held: 'fork' }, { coat: '#c8443a', legs: '#f3efe4', sash: '#2f4f9a', cap: 'brim', tint: '#23262e', held: 'fork' }],
  일본: [{ coat: '#3a4258', legs: '#6b7080', sash: '#e9e2d0', cap: 'cone', tint: '#2b2f38', held: 'pole' }, { coat: '#2f4468', legs: '#2f4468', sash: '#e9e2d0', cap: 'cap', tint: '#2f4468', held: '' }],
  중국: [{ coat: '#a8322a', legs: '#2b2f38', sash: '#e8b94a', cap: 'drum', tint: '#23262e', held: 'spear', robe: true }, { coat: '#4f7a4a', legs: '#4f7a4a', sash: '#c8443a', cap: 'cap', tint: '#4f7a4a', held: 'gun' }],
  우즈베키스탄: [{ coat: '#b8323a', legs: '#6b4c34', sash: '#f0c65c', cap: 'fur', tint: '#3a2f2a', held: 'spear', robe: true }, { coat: '#2f7fa8', legs: '#2f7fa8', sash: '#f3efe4', cap: 'cap', tint: '#2f7fa8', held: 'gun' }],
  인도: [{ coat: '#c9a46a', legs: '#c9a46a', sash: '#7a4a28', cap: 'turban', tint: '#c8323c', held: 'pole', skin: '#a8714a' }, { coat: '#c8262b', legs: '#f3efe4', sash: '#f0c65c', cap: 'turban', tint: '#2f3f7a', held: 'spear', skin: '#a8714a' }],
  이집트: [{ coat: '#f3efe4', legs: '#f3efe4', sash: '#2f8f8a', cap: 'turban', tint: '#f8f3e6', held: 'pole', robe: true, skin: '#b88458' }, { coat: '#fbf9f3', legs: '#fbf9f3', sash: '#c8323c', cap: 'fez', tint: '#b8263a', held: 'gun', skin: '#b88458' }],
  프랑스: [{ coat: '#2f4f8a', legs: '#f3efe4', sash: '#c8323c', cap: 'bicorne', tint: '#23262e', held: 'gun' }, { coat: '#26386a', legs: '#f3efe4', sash: '#c8323c', cap: 'plume', tint: '#d8a83a', held: 'sword' }],
  페루: [{ coat: '#c8323c', legs: '#c48c5e', sash: '#e8a02e', cap: 'band', tint: '#2f8f8a', held: 'spear', robe: true, skin: '#c48c5e' }, { coat: '#26386a', legs: '#c8323c', sash: '#f3efe4', cap: 'plume', tint: '#d8a83a', held: 'spear', skin: '#c48c5e' }],
  미국: [{ coat: '#8a5c34', legs: '#3f5f9a', sash: '#22262e', cap: 'slouch', tint: '#a9763f', held: '' }, { coat: '#26304a', legs: '#5f86b8', sash: '#f3efe4', cap: 'cap', tint: '#f3efe4', held: 'gun' }],
  러시아: [{ coat: '#c8323c', legs: '#6b4c34', sash: '#f0c65c', cap: 'fur', tint: '#5a3f2e', held: 'spear', robe: true }, { coat: '#2f4f8a', legs: '#26386a', sash: '#f3efe4', cap: 'cap', tint: '#2f4f8a', held: 'gun' }],
  영국: [{ coat: '#26304a', legs: '#26304a', sash: '#d3d6d9', cap: 'bobby', tint: '#26304a', held: '' }, { coat: '#c8262b', legs: '#22262e', sash: '#f3efe4', cap: 'bear', tint: '#22201f', held: 'gun' }],
  이탈리아: [{ coat: '#26304a', legs: '#26304a', sash: '#f3efe4', cap: 'bicorne', tint: '#23262e', held: 'sword' }, { coat: '#26304a', legs: '#f3efe4', sash: '#f3efe4', cap: 'plume', tint: '#d8a83a', held: 'sword' }],
  호주: [{ coat: '#2f4468', legs: '#f3efe4', sash: '#8a5c34', cap: 'slouch', tint: '#b99a6a', held: 'gun' }, { coat: '#6b7a4a', legs: '#6b7a4a', sash: '#8a5c34', cap: 'slouch', tint: '#a88f5c', held: '' }],
  캄보디아: [{ coat: '#f3efe4', legs: '#2f4f9a', sash: '#e8a02e', cap: 'band', tint: '#c8323c', held: 'pole', robe: true, skin: '#c08a5a' }, { coat: '#c8323c', legs: '#2f4f9a', sash: '#e8b94a', cap: 'band', tint: '#e8b94a', held: 'spear', robe: true, skin: '#c08a5a' }],
  아랍에미리트: [{ coat: '#f7f3e8', legs: '#f7f3e8', sash: '#8a5c34', cap: 'scarf', tint: '#f3efe4', held: 'pole', robe: true, skin: '#b88458' }, { coat: '#fbf9f3', legs: '#fbf9f3', sash: GOLD, cap: 'scarf', tint: '#c8504a', held: 'sword', robe: true, skin: '#b88458' }],
};
function guardOf(kit, land, x, z, { late = false, turn = 0, y = 0.05 } = {}) {
  const { coat, legs, sash, cap, tint, held, robe, skin = '#e9b98f' } = GUARDS[land][late ? 1 : 0];
  kit.within([x, y, z], turn, 1, () => {
    if (robe) kit.tube(0.11, 0.17, 0.42, 0, 0, 0, coat, 8);
    else [-0.07, 0.07].forEach((a) => {
      kit.box(0.11, 0.42, 0.13, a, 0, 0, legs);
      kit.box(0.12, 0.09, 0.18, a, 0, 0.02, '#2b2420');
    });
    kit.tube(0.1, 0.145, 0.36, 0, 0.38, 0, coat, 8);
    kit.tube(0.15, 0.15, 0.05, 0, 0.4, 0, sash, 8);
    kit.beam([-0.1, 0.7, 0.07], [0.1, 0.46, 0.13], 0.035, sash);
    kit.ball(0.12, 0, 0.85, 0, skin, 8);
    [-0.045, 0.045].forEach((a) => kit.ball(0.014, a, 0.86, 0.112, '#2b211c', 4));
    kit.beam([0.12, 0.7, 0], [0.18, 0.4, 0.03], 0.075, coat);
    kit.beam([-0.12, 0.7, 0], [held ? -0.22 : -0.18, held ? 0.54 : 0.4, held ? 0.12 : 0.03], 0.075, coat);
    CAPS[cap](kit, tint);
    if (!held) return;
    const long = { sword: 0.5, gun: 0.72 }[held] || 1.35;
    kit.box(0.03, long, 0.03, -0.23, held === 'sword' ? 0.5 : 0, 0.14, { sword: '#d3d8de', gun: '#6b4c34' }[held] || '#8a5c34');
    if (held === 'gun') kit.box(0.02, 0.3, 0.02, -0.23, 0.7, 0.14, '#b9c0c7');
    if (held === 'spear') kit.tube(0.001, 0.045, 0.2, -0.23, 1.33, 0.14, '#d3d8de', 4);
    if (held === 'fork') [-0.07, 0, 0.07].forEach((a) => kit.box(0.02, a ? 0.18 : 0.26, 0.02, -0.23 + a, 1.32, 0.14, '#d3d8de'));
    if (held === 'fork') kit.box(0.16, 0.025, 0.025, -0.23, 1.31, 0.14, '#d3d8de');
  });
}
const pairOf = (kit, land, x, z, more) => [-1, 1].forEach((s) => guardOf(kit, land, s * x, z, more)); // 문 양쪽에 한 명씩

// 그 나라의 벽과 지붕으로 지은 단층집. posts: 앞의 기둥 수, out: 처마가 나온 만큼, deep: 앞 툇마루의 깊이
function courtHall(kit, land, { w, d, h = 1, x = 0, y = 0.05, z = 0, roof = 0.72, posts = 4, out = 0.6, wall, beam, door, foot = 0.2, tint }) {
  const style = { ...STYLES[land], ...(wall && { wall }), ...(beam && { beam }), ...(door && { door }), ...(tint && { tint }) };
  kit.within([x, y, z], 0, 1, () => {
    kit.box(w + 0.3, foot + 0.3, d + 0.36, 0, -0.3, 0, style.base);
    kit.within([0, foot, 0], 0, 1, () => {
      kit.box(w, h, d, 0, 0, 0, style.wall);
      [0, PI].forEach((turn) => kit.within([0, 0, 0], turn, 1, () => {
        rowOf(posts, -w / 2, w / 2, (at) => kit.tube(0.055, 0.06, h, at, 0, d / 2 + 0.05, style.beam, 7));
        for (let i = 0; i < posts - 1; i += 1) {
          const at = ((i + 0.5) / (posts - 1) - 0.5) * w;
          const middle = !turn && Math.abs(at) < w * 0.17;
          const wide = Math.min((w / (posts - 1)) * 0.62, 0.62);
          kit.box(wide + 0.08, middle ? h * 0.8 : h * 0.52, 0.05, at, middle ? 0 : h * 0.26, d / 2 + 0.01, style.beam);
          kit.box(wide, middle ? h * 0.76 : h * 0.44, 0.03, at, middle ? 0 : h * 0.3, d / 2 + 0.03, middle ? style.door : LAMP);
          [-0.25, 0, 0.25].forEach((k) => kit.box(0.02, middle ? h * 0.76 : h * 0.44, 0.02, at + k * wide, middle ? 0 : h * 0.3, d / 2 + 0.045, style.beam));
        }
      }));
      [-1, 1].forEach((s) => paneOf(kit, s * (w / 2), h * 0.36, 0, 0.3, h * 0.36, style.beam, { turn: (s * PI) / 2 }));
      kit.box(w + 0.16, 0.1, d + 0.2, 0, h - 0.05, 0, style.beam);
      ROOFS[style.roof](kit, w + out, d + out, roof, h + 0.04, [w, d - 0.1, h - 0.04], style);
    });
  });
}

/* ---------- 나라마다 네 단계의 모형 ---------- */

const COURTS = {
  대한민국: [
    // 포도청: 돌담에 삼문, 곤장 형틀, 창을 꽂아둔 틀
    (kit) => {
      groundsOf(kit, '#d9c9a2', '#e8dcbc');
      rampart(kit, 5, 4.4, 0.62, { wall: '#c9bfa8', cap: '#4a5360', gap: 1.5 });
      courtHall(kit, '대한민국', { w: 2.9, d: 1.35, h: 1.02, z: -1.05, posts: 5, roof: 0.78 });
      plaqueOf(kit, 0, 1.02, -0.22);
      [-0.86, 0.86].forEach((x) => kit.tube(0.075, 0.09, 1.35, x, 0.05, 2.2, '#7c4a2c', 8));
      kit.within([0, 0, 2.2], 0, 1, () => {
        kit.box(1.9, 0.12, 0.16, 0, 1.2, 0, '#7c4a2c');
        ROOFS.tile(kit, 2.3, 0.86, 0.34, 1.36, [1.7, 0.2, 1.3], STYLES.대한민국);
      });
      // 형틀과 곤장
      kit.within([-1.5, 0.05, 0.75], 0.25, 1, () => {
        kit.box(0.34, 0.08, 1.1, 0, 0.3, 0, '#a9763f');
        [-0.42, 0, 0.42].forEach((z) => kit.box(z ? 0.1 : 0.7, z ? 0.3 : 0.07, 0.1, 0, z ? 0 : 0.3, z, '#8a5c34'));
        kit.beam([0.4, 0.02, -0.4], [0.5, 0.5, 0.2], 0.05, '#c8443a');
        kit.beam([0.46, 0.02, -0.36], [0.62, 0.46, 0.24], 0.05, '#3f6fae');
      });
      [0, 1, 2, 3].forEach((i) => {
        kit.box(0.03, 1.3, 0.03, 1.2 + i * 0.2, 0.05, 0.35, '#8a5c34');
        kit.tube(0.001, 0.04, 0.18, 1.2 + i * 0.2, 1.33, 0.35, '#d3d8de', 4);
      });
      [0.4, 0.95].forEach((y) => kit.box(0.86, 0.05, 0.08, 1.5, y, 0.35, '#7c4a2c'));
      pairOf(kit, '대한민국', 0.62, 1.75);
      pineOf(kit, 2, -1.4, 1);
    },
    // 한성부: 솟을삼문 뒤로 ㄷ자로 앉은 집
    (kit) => {
      groundsOf(kit, '#d9c9a2', '#cfc9ba');
      rampart(kit, 5.1, 4.5, 0.6, { wall: '#c9bfa8', cap: '#4a5360', gap: 2.6 });
      courtHall(kit, '대한민국', { w: 3.1, d: 1.35, h: 1.2, z: -1.2, posts: 6, roof: 0.86, foot: 0.32 });
      plaqueOf(kit, 0, 1.36, -0.36, 0.7);
      stairOf(kit, 0.8, 2, 0.14, 0.14, 0, 0.05, -0.36, '#b9b3a5');
      [-1, 1].forEach((s) => kit.within([s * 1.95, 0, 0.35], (-s * PI) / 2, 1, () => courtHall(kit, '대한민국', { w: 1.6, d: 0.8, h: 0.85, posts: 4, roof: 0.52, out: 0.44, foot: 0.12 })));
      // 가운데가 솟은 세 칸 대문
      kit.within([0, 0.05, 2.2], 0, 1, () => {
        [-1.22, -0.6, 0.6, 1.22].forEach((x) => kit.tube(0.075, 0.085, Math.abs(x) < 1 ? 1.42 : 1, x, 0, 0, '#a8432e', 8));
        [-1, 1].forEach((s) => {
          kit.box(0.5, 0.86, 0.06, s * 0.92, 0, 0, '#8f3a2a');
          kit.within([s * 1.08, 0, 0], 0, 1, () => ROOFS.tile(kit, 0.88, 0.72, 0.28, 1.02, [0.6, 0.16, 0.95], STYLES.대한민국));
        });
        kit.box(1.32, 0.14, 0.16, 0, 1.3, 0, '#3f8c7d');
        ROOFS.tile(kit, 1.68, 0.88, 0.36, 1.48, [1.2, 0.2, 1.42], STYLES.대한민국);
        plaqueOf(kit, 0, 1.32, 0.12, 0.44, 0.14);
      });
      pairOf(kit, '대한민국', 0.95, 2.6);
      kit.tube(0.24, 0.24, 0.32, 1.1, 0.5, 0.75, '#c8443a', 14); // 북
      [0.5, 0.8].forEach((y) => kit.tube(0.25, 0.25, 0.03, 1.1, y, 0.75, '#2f6f9f', 14));
      [-0.2, 0.2].forEach((x) => kit.box(0.05, 0.5, 0.05, 1.1 + x, 0.05, 0.75, '#7c4a2c'));
    },
    // 의정부: 두 층짜리 정본당과 양옆의 집, 앞마당의 못
    (kit) => {
      groundsOf(kit, '#dcd2ba', '#c4beae', { wide: 1.1 });
      rampart(kit, 5.2, 4.6, 0.66, { wall: '#bfb49c', cap: '#4a5360', gap: 1.8 });
      slab(kit, 3.7, 0.24, 2.3, 0, 0.05, -1.05, '#b9b3a5');
      kit.within([0, 0.24, -1.1], 0, 1, () => {
        courtHall(kit, '대한민국', { w: 2.9, d: 1.5, h: 1.05, posts: 6, roof: 0.42, out: 0.72, foot: 0.14, wall: '#a8432e', beam: '#7a2f24', door: '#3f8c7d' });
        kit.box(2, 0.72, 0.95, 0, 1.55, 0, '#a8432e');
        [0, PI].forEach((turn) => kit.within([0, 0, 0], turn, 1, () => rowOf(4, -0.72, 0.72, (x) => {
          kit.box(0.4, 0.34, 0.04, x, 1.76, 0.48, '#3f8c7d');
          kit.box(0.32, 0.26, 0.03, x, 1.8, 0.5, LAMP);
        })));
        kit.box(2.16, 0.1, 1.12, 0, 2.2, 0, '#3f8c7d');
        ROOFS.tile(kit, 2.75, 1.75, 0.72, 2.32, [2, 0.9, 2.2], STYLES.대한민국);
        plaqueOf(kit, 0, 1.32, 0.88, 0.66, 0.22);
      });
      stairOf(kit, 0.9, 3, 0.09, 0.14, 0, 0.03, 0.08, '#cfc9ba');
      [-1, 1].forEach((s) => {
        kit.within([s * 2.08, 0, 0.5], (-s * PI) / 2, 1, () => courtHall(kit, '대한민국', { w: 1.7, d: 0.76, h: 0.9, posts: 4, roof: 0.52, out: 0.42, foot: 0.14 }));
        lionOf(kit, s * 0.75, 0.75, 0.8);
      });
      pineOf(kit, -1.15, 1.45, 1.1);
      kit.box(1.1, 0.05, 0.75, 1.15, 0.03, 1.55, '#8d8a80');
      kit.box(0.95, 0.02, 0.6, 1.15, 0.075, 1.55, '#7fb8c8');
      [[0.9, 1.45], [1.3, 1.7], [1.45, 1.42]].forEach(([x, z], i) => {
        kit.tube(0.1, 0.1, 0.015, x, 0.095, z, '#4f9450', 8);
        kit.ball(0.05, x, 0.13, z, i ? '#f3b8cc' : '#fbf8f0', 6);
      });
      pairOf(kit, '대한민국', 0.72, 2);
    },
    // 청와대 본관: 푸른 기와의 큰 집과 양옆의 별채, 너른 잔디밭
    (kit) => {
      const [wall, beam, blue] = ['#f1ece0', '#b98a5c', '#3f86b0'];
      const roofed = { ...STYLES.대한민국, tint: blue, end: '#2f6c94', wall, lift: 0.34 };
      groundsOf(kit, GRASS);
      kit.box(4.6, 0.02, 0.62, 0, 0.045, 0.35, GRAVEL);
      kit.box(1, 0.02, 1.7, 0, 0.045, 1.45, GRAVEL);
      kit.tube(0.62, 0.62, 0.03, 0, 0.05, 1.35, '#74a852', 24);
      around(14, (a) => bushOf(kit, cos(a) * 0.54, 1.35 + sin(a) * 0.54, 0.09, '#c8443a'));
      kit.box(2.9, 0.3, 2, 0, 0, -1.05, '#d8d2c4');
      // 본관: 기둥이 늘어선 두 층
      kit.within([0, 0.3, -1.05], 0, 1, () => {
        kit.box(2.4, 1.5, 1.5, 0, 0, 0, wall);
        [[1, 6, 2.4, 1.5, 0], [1, 6, 2.4, 1.5, PI], [1, 4, 1.5, 2.4, PI / 2], [1, 4, 1.5, 2.4, -PI / 2]].forEach(([, n, wide, deep, turn]) => kit.within([0, 0, 0], turn, 1, () => {
          rowOf(n, -wide / 2, wide / 2, (x) => kit.tube(0.06, 0.07, 1.5, x, 0, deep / 2 + 0.06, wall, 8));
          for (let i = 0; i < n - 1; i += 1) [0.12, 0.88].forEach((y, row) => {
            const x = ((i + 0.5) / (n - 1) - 0.5) * wide;
            if (!turn && !row && Math.abs(x) < 0.1) return;
            paneOf(kit, x, y, deep / 2 + 0.01, 0.26, 0.42, beam);
          });
          kit.box(wide + 0.1, 0.07, 0.14, 0, 0.72, deep / 2, beam);
        }));
        doorBy(kit, 0, 0, 0.8, 0.44, 0.62, '#6b4c34', beam);
        kit.box(2.62, 0.14, 1.72, 0, 1.46, 0, beam);
        kit.tileRoof(3.6, 2.7, 0.92, 1.5, 0.3, 1.62, blue);
        kit.box(1.55, 0.13, 0.15, 0, 2.48, 0, '#e8e4da');
        [-1, 1].forEach((s) => kit.box(0.15, 0.25, 0.16, s * 0.76, 2.48, 0, '#e8e4da'));
      });
      // 들어가는 문 위로 나온 지붕
      kit.within([0, 0.3, 0.1], 0, 1, () => {
        [-0.5, 0.5].forEach((x) => kit.tube(0.06, 0.07, 0.9, x, 0, 0.12, wall, 8));
        kit.tileRoof(1.5, 0.9, 0.3, 0.8, 0.12, 0.92, blue);
      });
      stairOf(kit, 1.3, 3, 0.09, 0.13, 0, 0.03, -0.08, '#e4dfd2');
      // 별채
      [-1, 1].forEach((s) => {
        kit.within([s * 2.02, 0, -0.75], 0, 1, () => {
          kit.box(0.98, 0.22, 1.2, 0, 0, 0, '#d8d2c4');
          kit.box(0.76, 0.72, 0.95, 0, 0.2, 0, wall);
          [-0.2, 0.2].forEach((x) => paneOf(kit, x, 0.38, 0.48, 0.2, 0.34, beam));
          [-0.25, 0.25].forEach((z) => paneOf(kit, s * 0.39, 0.38, z, 0.2, 0.34, beam, { turn: (s * PI) / 2 }));
          kit.box(0.9, 0.08, 1.1, 0, 0.9, 0, beam);
          kit.within([0, 0, 0], 0, 1, () => ROOFS.tile(kit, 1.12, 1.5, 0.5, 0.98, [0.76, 0.9, 0.9], roofed));
        });
        pineOf(kit, s * 1.95, 1.3, 1.1);
        [0.75, 1.75].forEach((z) => bushOf(kit, s * 1.05, z + 0.3, 0.16));
        ensignOf(kit, '대한민국', s * 1.05, 0.05, 0.85, { high: 1.7, k: 0.9 });
      });
      pairOf(kit, '대한민국', 0.75, 0.6, { late: true });
    },
  ],
  일본: [
    // 반쇼: 흰 벽의 작은 초소와 대나무 울타리, 길쭉한 등
    (kit) => {
      groundsOf(kit, '#cfc6ae', '#e2dac6');
      rampart(kit, 4.8, 4.2, 0.56, { wall: '#c2a868', cap: '#8a6a3a', gap: 1.6 });
      courtHall(kit, '일본', { w: 2.3, d: 1.3, h: 1, z: -0.95, posts: 4, roof: 0.72 });
      plaqueOf(kit, 0, 1, -0.14, 0.56, 0.2, '#e9d9b0', '#2b2f38');
      [-1, 1].forEach((s) => {
        kit.box(0.05, 1.25, 0.05, s * 1.05, 0.05, 0.4, '#4a382c');
        kit.box(0.26, 0.05, 0.05, s * 0.95, 1.2, 0.4, '#4a382c');
        kit.spun([[0.07, 0], [0.13, 0.1], [0.13, 0.28], [0.07, 0.38]], s * 0.85, 0.8, 0.4, LAMP, 9, 6);
        kit.box(0.1, 0.2, 0.02, s * 0.85, 0.9, 0.53, '#b8332b');
      });
      // 물통을 쌓은 탑과 도둑 잡는 긴 갈퀴들
      [[0, 0], [0.26, 0], [0.52, 0], [0.13, 0.25], [0.39, 0.25], [0.26, 0.5]].forEach(([x, y]) => kit.tube(0.13, 0.11, 0.24, 1.35 + x, 0.05 + y, 0.2, '#b98449', 9));
      [0, 1, 2].forEach((i) => {
        kit.beam([-1.75 + i * 0.2, 0.05, 0.3], [-1.7 + i * 0.2, 1.4, 0.05], 0.035, '#6b4c34');
        kit.beam([-1.82 + i * 0.2, 1.38, 0.05], [-1.58 + i * 0.2, 1.42 + 0.06 * i, 0.05], 0.03, '#5c6676');
      });
      pairOf(kit, '일본', 0.7, 1.5);
      treeOf(kit, 1.85, -1.4, 1.1, '#f3b8cc', '#5a4038');
    },
    // 마치부교쇼: 검은 판벽의 긴 대문과 흰 회칠 담
    (kit) => {
      groundsOf(kit, '#ddd6c4', '#b9b3a5');
      rampart(kit, 5, 4.4, 0.62, { wall: '#f1ede2', cap: '#434b57', gap: 3, over: 0.18 });
      courtHall(kit, '일본', { w: 3.2, d: 1.5, h: 1.1, z: -1.15, posts: 6, roof: 0.9, foot: 0.28 });
      kit.within([0, 0.05, 2.05], 0, 1, () => {
        [-1, 1].forEach((s) => {
          kit.box(1.05, 1.18, 0.62, s * 1.02, 0, 0, '#f1ede2');
          // 마름모꼴 기와를 붙인 아래쪽 벽
          kit.box(1.09, 0.46, 0.66, s * 1.02, 0, 0, '#3a4048');
          [-0.36, -0.12, 0.12, 0.36].forEach((x) => [1, -1].forEach((k) => kit.beam([s * 1.02 + x - 0.12, k > 0 ? 0.02 : 0.44, 0.34], [s * 1.02 + x + 0.12, k > 0 ? 0.44 : 0.02, 0.34], 0.028, '#f1ede2')));
          kit.box(0.34, 0.2, 0.05, s * 1.02, 0.72, 0.32, '#3a2f28');
          kit.box(0.07, 1.26, 0.12, s * 0.48, 0, 0.27, '#3a2f28');
          // 활짝 열어둔 문짝
          kit.box(0.05, 1.05, 0.42, s * 0.46, 0, -0.06, '#5b4636');
          [0.2, 0.55, 0.9].forEach((y) => kit.box(0.02, 0.04, 0.42, s * 0.43, y, -0.06, '#2b2f38'));
        });
        ROOFS.tile(kit, 3.3, 1.05, 0.44, 1.32, [3, 0.5, 1.22], STYLES.일본);
        plaqueOf(kit, 0, 1.24, 0.36, 0.42, 0.12, '#4a382c', '#e9e2d0');
      });
      // 흰 모래를 깐 재판 마당
      kit.box(2.6, 0.02, 1, 0, 0.05, 0.55, '#f3efe4');
      [0.2, 0.45, 0.7, 0.95].forEach((z) => kit.box(2.5, 0.012, 0.03, 0, 0.068, z, '#d8d2c2'));
      [-1, 1].forEach((s) => pineOf(kit, s * 2.02, 0.9, 1.05));
      pairOf(kit, '일본', 0.6, 2.6);
    },
    // 아카렌가 청사: 붉은 벽돌에 팔각 돔을 얹은 메이지 때의 관청
    (kit) => {
      const [brick, pale, slate] = ['#b0523c', '#eadfc8', '#4f5d66'];
      groundsOf(kit, GRASS, GRAVEL, { wide: 1.1, to: -0.2 });
      massOf(kit, { w: 4.3, d: 1.5, h: 1.5, z: -1, wall: brick, trim: pale, cols: 9, ends: 3, arch: 'low', foot: '#a5a6a5', skip: 0.5 });
      mansard(kit, 4.3, 1.5, 0.46, 0, 1.58, -1, slate, pale, 6);
      massOf(kit, { w: 1.3, d: 1.9, h: 1.75, z: -0.95, wall: brick, trim: pale, cols: 3, ends: 2, arch: true, skip: 0.25, foot: '#a5a6a5' });
      peakOn(kit, 1.44, 0.5, 2, 0, 1.86, -0.95, brick, pale);
      kit.add(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 12).rotateX(PI / 2), pale, 0, 2.02, 0.06);
      doorBy(kit, 0, 0.05, 0.05, 0.5, 0.72, '#5b4636', pale);
      // 팔각 돔
      kit.tube(0.52, 0.56, 0.5, 0, 2, -1, brick, 8, PI / 8);
      around(8, (a) => paneOf(kit, sin(a) * 0.5, 2.16, -1 + cos(a) * 0.5, 0.14, 0.22, pale, { turn: a }));
      kit.tube(0.62, 0.62, 0.07, 0, 2.48, -1, pale, 8, PI / 8);
      kit.spun([[0.56, 0], [0.52, 0.24], [0.26, 0.5], [0.1, 0.62]], 0, 2.54, -1, '#5f8f82', 8, 7);
      kit.tube(0.1, 0.12, 0.2, 0, 3.12, -1, pale, 8);
      ensignOf(kit, '일본', 0, 3.3, -1, { high: 0.7, k: 0.7 });
      [-1, 1].forEach((s) => {
        [0.7, 1.5].forEach((z) => treeOf(kit, s * (1.1 + z * 0.35), z, 0.95, '#e8c24a', '#6b4c34'));
        postLamp(kit, s * 0.72, 0.9);
        kit.box(0.24, 0.7, 0.24, s * 1.75, 1.7, -1.3, brick);
      });
      pairOf(kit, '일본', 0.55, 0.55);
    },
    // 총리대신 관저: 유리 벽 위에 넓은 처마를 얹은 요즘 집
    (kit) => {
      const [stone, glass, roof] = ['#b8b0a0', '#a8cfd8', '#565f68'];
      groundsOf(kit, GRASS);
      kit.box(2.2, 0.02, 1.9, 0.9, 0.05, 1.35, '#d9d6cc');
      kit.box(4.5, 0.55, 2, 0, 0.05, -1, stone);
      kit.within([0, 0.6, -1], 0, 1, () => {
        kit.box(4, 1.2, 1.55, 0, 0, 0, glass);
        // 층을 나누는 마루와 가는 살, 안에서 비치는 불빛
        [0, 0.4, 0.8, 1.2].forEach((y) => kit.box(4.1, 0.06, 1.65, 0, y - 0.03, 0, '#e6e3da'));
        [[4, 1.55, 19, 0], [4, 1.55, 19, PI], [1.55, 4, 8, PI / 2], [1.55, 4, 8, -PI / 2]].forEach(([wide, deep, n, turn], k) => kit.within([0, 0, 0], turn, 1, () => rowOf(n, -wide / 2, wide / 2, (x, i) => {
          kit.box(0.03, 1.2, 0.04, x, 0, deep / 2 + 0.02, '#8a6a4a');
          [0, 1, 2].forEach((row) => { if (i < n - 1 && scatter(i * 3 + row * 7 + k) > 0.45) kit.box(wide / (n - 1) - 0.05, 0.28, 0.02, x + wide / (n - 1) / 2, row * 0.4 + 0.06, deep / 2 + 0.005, LAMP); });
        })));
        kit.box(4.9, 0.09, 2.5, 0, 1.26, 0, roof);
        kit.box(4.6, 0.06, 2.2, 0, 1.35, 0, toneOf(roof, 0.07));
        kit.box(1.5, 0.05, 0.8, -0.7, 1.41, 0, '#3f5f7a');
      });
      kit.box(1.2, 0.95, 0.5, 0.9, 0.05, 0.18, '#d9d3c3');
      kit.box(0.9, 0.72, 0.06, 0.9, 0.05, 0.42, LAMP);
      [-0.15, 0.15].forEach((x) => kit.box(0.03, 0.72, 0.08, 0.9 + x, 0.05, 0.43, '#8a6a4a'));
      kit.box(1.6, 0.07, 0.95, 0.9, 0.98, 0.35, roof);
      // 대나무와 바위 뜰
      kit.box(1.7, 0.025, 1.3, -1.45, 0.05, 1.35, '#ece8dc');
      [[-1.8, 1.5, 0.2], [-1.2, 1.15, 0.14], [-1.5, 1.7, 0.1]].forEach(([x, z, r]) => {
        kit.ball(r, x, 0.08, z, '#8f9294', 7);
        kit.add(new THREE.TorusGeometry(r + 0.12, 0.012, 4, 16).rotateX(PI / 2), '#cfcabb', x, 0.08, z);
      });
      for (let i = 0; i < 9; i += 1) {
        const [x, z, h] = [-2.25 + (i % 3) * 0.17, 0.35 + Math.floor(i / 3) * 0.2, 1.1 + 0.4 * scatter(i)];
        kit.tube(0.018, 0.024, h, x, 0.05, z, '#7fa85a', 5);
        [0.6, 0.8, 1].forEach((k, j) => kit.beam([x, h * k, z], [x + (j % 2 ? 0.16 : -0.16), h * k + 0.08, z + 0.06], 0.05, '#6f9f52'));
      }
      ensignOf(kit, '일본', 2.05, 0.05, 0.75, { high: 1.9 });
      [0.25, 1.55].forEach((x) => guardOf(kit, '일본', x, 0.95, { late: true }));
    },
  ],
  중국: [
    // 현아: 원님이 앉는 동헌과 억울하면 두드리는 북
    (kit) => {
      groundsOf(kit, '#c4bfb2', '#aca79a');
      rampart(kit, 5, 4.4, 0.66, { wall: '#9a9c9e', cap: '#3f4a4a', gap: 1.6 });
      courtHall(kit, '중국', { w: 2.8, d: 1.4, h: 1.1, z: -1.05, posts: 5, roof: 0.82, foot: 0.26 });
      plaqueOf(kit, 0, 1.18, -0.18, 0.8, 0.22, '#23356f', GOLD, 4);
      kit.within([1.55, 0.05, 0.7], -0.4, 1, () => {
        [-0.34, 0.34].forEach((x) => kit.box(0.07, 1.2, 0.07, x, 0, 0, '#a32f22'));
        kit.box(0.86, 0.07, 0.09, 0, 1.16, 0, '#a32f22');
        kit.add(new THREE.CylinderGeometry(0.29, 0.29, 0.34, 16).rotateX(PI / 2), '#c8372a', 0, 0.72, 0);
        kit.add(new THREE.CylinderGeometry(0.25, 0.25, 0.37, 16).rotateX(PI / 2), '#f0dcae', 0, 0.72, 0);
      });
      [-1, 1].forEach((s) => {
        lionOf(kit, s * 1.05, 2.35, 0.95);
        kit.box(0.22, 1.32, 0.22, s * 0.8, 0.05, 2.2, '#a32f22');
        kit.box(0.3, 0.42, 0.04, s * 1.45, 0.5, 2.3, '#f3efe6');
      });
      kit.within([0, 0, 2.2], 0, 1, () => ROOFS.tile(kit, 2.3, 0.8, 0.34, 1.42, [1.7, 0.2, 1.33], STYLES.중국));
      pairOf(kit, '중국', 0.62, 1.5);
    },
    // 부아: 가림벽을 돌아 들어가는 마당과 양쪽의 북집, 종집
    (kit) => {
      groundsOf(kit, '#c4bfb2', '#aca79a');
      rampart(kit, 5.1, 4.5, 0.7, { wall: '#a8554a', cap: '#3f4a4a', gap: 2.6 });
      courtHall(kit, '중국', { w: 3.3, d: 1.5, h: 1.15, z: -1.15, posts: 6, roof: 0.92, foot: 0.32 });
      plaqueOf(kit, 0, 1.32, -0.28, 0.86, 0.24, '#23356f', GOLD, 4);
      stairOf(kit, 0.9, 2, 0.15, 0.15, 0, 0.05, -0.24, '#c9c2b2');
      [-1, 1].forEach((s) => kit.within([s * 2, 0.05, 1], 0, 1, () => {
        kit.box(0.9, 0.62, 0.9, 0, 0, 0, '#9a9c9e');
        kit.box(0.4, 0.4, 0.92, 0, 0, 0, '#4a4440');
        [-1, 1].forEach((a) => [-1, 1].forEach((b) => kit.tube(0.045, 0.05, 0.6, a * 0.34, 0.62, b * 0.34, '#a32f22', 7)));
        if (s > 0) kit.tube(0.18, 0.18, 0.3, 0, 0.76, 0, '#c8372a', 12);
        else kit.spun([[0.19, 0], [0.15, 0.14], [0.1, 0.32], [0.02, 0.36]], 0, 0.76, 0, '#8f8a4a', 10, 7);
        kit.box(0.86, 0.06, 0.86, 0, 1.2, 0, '#3f7d6a');
        kit.tileRoof(1.12, 1.12, 0.44, 0.05, 0.16, 1.26, '#3f4a4a');
        kit.ball(0.07, 0, 1.76, 0, GOLD, 6);
      }));
      // 가림벽
      kit.box(1, 0.2, 0.3, 0, 0.05, 1.3, '#9a9c9e');
      kit.box(0.92, 0.72, 0.16, 0, 0.2, 1.3, '#a8322a');
      kit.within([0, 0, 1.3], 0, 1, () => ROOFS.tile(kit, 1.08, 0.42, 0.18, 0.95, [0.84, 0.1, 0.9], STYLES.중국));
      kit.add(new THREE.CylinderGeometry(0.23, 0.23, 0.2, 14).rotateX(PI / 2), GOLD, 0, 0.56, 1.3);
      pairOf(kit, '중국', 0.62, 0.42);
      [-1, 1].forEach((s) => treeOf(kit, s * 2.15, 1.92, 0.72, '#5f8f4a'));
    },
    // 총독서: 하늘을 찌르는 깃대 한 쌍과 겹겹이 이어진 집
    (kit) => {
      groundsOf(kit, '#bdb8ab', '#a5a095');
      rampart(kit, 5.2, 4.6, 0.72, { wall: '#8f9294', cap: '#3f4a4a', gap: 3.2 });
      courtHall(kit, '중국', { w: 3.5, d: 1.25, h: 1.35, z: -1.45, posts: 6, roof: 0.95, foot: 0.4, wall: '#a8a59c' });
      courtHall(kit, '중국', { w: 2.9, d: 1, h: 1.05, z: 0.05, posts: 6, roof: 0.72, foot: 0.24, wall: '#b8b5ab' });
      [-1, 1].forEach((s) => kit.within([s * 2.12, 0, -0.35], (-s * PI) / 2, 1, () => courtHall(kit, '중국', { w: 1.9, d: 0.68, h: 0.82, posts: 4, roof: 0.46, out: 0.36, foot: 0.14, wall: '#a8a59c' })));
      // 세 칸짜리 대문
      kit.within([0, 0.05, 2], 0, 1, () => {
        kit.box(3.2, 0.14, 0.95, 0, -0.03, 0, '#c9c2b2');
        rowOf(4, -1.35, 1.35, (x) => kit.tube(0.07, 0.08, 1.28, x, 0.1, 0.24, '#26282c', 8));
        [-1, 1].forEach((s) => {
          kit.box(1.04, 1.24, 0.1, s * 0.93, 0.1, -0.1, '#3a3230');
          kit.box(0.7, 0.86, 0.06, s * 0.9, 0.1, -0.02, '#8a2a1e');
          [-0.14, 0.14].forEach((a) => kit.ball(0.03, s * 0.9 + a, 0.5, 0.03, GOLD, 5));
          kit.box(0.05, 1.1, 0.4, s * 0.4, 0.1, -0.34, '#a32f22'); // 활짝 열어둔 가운데 문
        });
        ROOFS.tile(kit, 3.5, 1.15, 0.52, 1.44, [2.9, 0.4, 1.34], STYLES.중국);
        plaqueOf(kit, 0, 1.36, 0.3, 0.8, 0.18, '#1f2229', GOLD, 4);
      });
      [-1, 1].forEach((s) => {
        lionOf(kit, s * 0.72, 2.75, 0.85);
        kit.box(0.34, 0.24, 0.34, s * 2.25, 0.05, 2, '#c9c2b2');
        kit.tube(0.035, 0.055, 4, s * 2.25, 0.2, 2, '#a32f22', 8);
        kit.tube(0.16, 0.1, 0.16, s * 2.25, 2.9, 2, GOLD, 8);
        kit.ball(0.07, s * 2.25, 4.24, 2, GOLD, 6);
        kit.beam([s * 2.25, 3.9, 2], [s * 2.25 - 0.5, 3.75, 2], 0.03, '#a32f22');
        kit.box(0.46, 0.8, 0.02, s * 2.25 - 0.28, 2.98, 2, '#e8b94a');
        kit.ball(0.12, s * 2.25 - 0.28, 3.4, 2, '#c8372a', 7);
      });
      pairOf(kit, '중국', 1.15, 2.6);
    },
    // 중난하이: 호숫가의 신화문과 붉은 담
    (kit) => {
      const [red, tile, green] = ['#a8322a', '#d9a23a', '#3f7d6a'];
      groundsOf(kit, '#b9b5aa');
      // 문 뒤의 호수와 버드나무, 흰 정자
      kit.box(4.8, 0.03, 2.1, 0, 0.04, -1.15, '#6fb0c0');
      kit.box(5, 0.09, 0.12, 0, 0.03, -2.22, '#d9d6cc');
      kit.box(1.3, 0.12, 1, -1, 0.04, -1.45, '#d9d6cc');
      kit.within([-1, 0.12, -1.45], 0, 1, () => {
        around(6, (a) => kit.tube(0.035, 0.04, 0.66, cos(a) * 0.38, 0, sin(a) * 0.38, red, 7));
        kit.tube(0.48, 0.48, 0.05, 0, 0.64, 0, green, 6);
        kit.spun([[0.62, 0], [0.34, 0.14], [0.12, 0.34], [0.01, 0.44]], 0, 0.68, 0, tile, 6, 7);
      });
      [[1.5, -1.9], [2.2, -1.1], [-2.2, -1.9]].forEach(([x, z], i) => {
        kit.beam([x, 0, z], [x + 0.08, 0.95, z], 0.09, '#6b4c34');
        around(9, (a) => kit.beam([x + 0.08, 1.02, z], [x + 0.08 + cos(a) * 0.36, 0.36 + 0.1 * scatter(i + a), z + sin(a) * 0.36], 0.07, '#7fae5a'));
        kit.ball(0.27, x + 0.08, 1.05, z, '#6f9f52', 8);
      });
      // 붉은 담. 문 양쪽에서 비스듬히 나온다.
      [-1, 1].forEach((s) => kit.within([s * 1.95, 0.05, 0.62], s * 0.28, 1, () => {
        kit.box(1.5, 0.82, 0.18, 0, 0, 0, red);
        kit.box(1.5, 0.14, 0.22, 0, 0, 0, '#8f9294');
        kit.within([0, 0, 0], 0, 1, () => ROOFS.tile(kit, 1.6, 0.44, 0.16, 0.84, [1.4, 0.1, 0.8], { ...STYLES.중국, tint: tile, end: '#b9832a' }));
        kit.box(1.05, 0.24, 0.02, 0, 0.36, 0.1, '#f3ead2');
        rowOf(5, -0.42, 0.42, (x) => kit.box(0.09, 0.15, 0.02, x, 0.4, 0.112, red));
      }));
      // 신화문: 두 층짜리 누각
      kit.within([0, 0.05, 0.35], 0, 1, () => {
        kit.box(2.5, 0.16, 1.4, 0, 0, 0, '#cfcabd');
        kit.box(2.05, 1, 0.85, 0, 0.16, 0, red);
        [-1, 1].forEach((s) => rowOf(6, -1.05, 1.05, (x) => kit.tube(0.05, 0.055, 1, x, 0.16, s * 0.55, red, 7)));
        [[0, 0.62, 0.82], [-0.72, 0.44, 0.66], [0.72, 0.44, 0.66]].forEach(([x, w, h]) => [1, -1].forEach((s) => kit.box(w, h, 0.05, x, 0.16, s * 0.43, x ? '#7a2a20' : '#4a2a20')));
        kit.box(2.36, 0.12, 1.24, 0, 1.12, 0, green);
        kit.tileRoof(3.05, 1.95, 0.36, 2, 0.2, 1.24, tile);
        kit.box(1.75, 0.62, 0.72, 0, 1.46, 0, red);
        [0, PI].forEach((turn) => kit.within([0, 0, 0], turn, 1, () => rowOf(5, -0.7, 0.7, (x) => {
          kit.box(0.26, 0.34, 0.04, x, 1.62, 0.37, green);
          kit.box(0.2, 0.26, 0.03, x, 1.66, 0.385, LAMP);
        })));
        kit.box(1.9, 0.1, 0.9, 0, 2.04, 0, green);
        kit.tileRoof(2.55, 1.6, 0.62, 1.5, 0.26, 2.13, tile);
        kit.box(1.5, 0.1, 0.12, 0, 2.7, 0, '#e8c05a');
        [-1, 1].forEach((s) => kit.box(0.12, 0.22, 0.12, s * 0.72, 2.7, 0, '#e8c05a'));
        plaqueOf(kit, 0, 1.72, 0.44, 0.52, 0.18, '#a8322a', GOLD);
      });
      kit.box(0.5, 0.26, 0.5, 0, 0.05, 2.05, '#e6e2d6');
      ensignOf(kit, '중국', 0, 0.3, 2.05, { high: 2.5, k: 1.35 });
      [-1, 1].forEach((s) => {
        lionOf(kit, s * 0.95, 1.4, 1.05, '#d3cfc3');
        [0, 1, 2].forEach((i) => bushOf(kit, s * (1.2 + i * 0.4), 1.75 + i * 0.12, 0.17, i % 2 ? '#c8443a' : '#4f8f4a'));
      });
      pairOf(kit, '중국', 0.55, 1.35, { late: true });
    },
  ],
  우즈베키스탄: [
    // 마할라 회관: 깎은 나무 기둥의 넓은 처마 마루, 뽕나무 밑의 평상
    (kit) => {
      const [mud, wood] = ['#dcb97f', '#8a5c34'];
      groundsOf(kit, '#cdb488', '#dcc79c');
      rampart(kit, 4.9, 4.3, 0.55, { wall: '#d3b078', gap: 1.7 });
      kit.box(3.2, 1.25, 1.2, 0, 0.05, -1.3, mud);
      kit.box(3.4, 0.2, 2.2, 0, 0.05, -0.8, '#b39b74');
      [-1.05, 1.05].forEach((x) => paneOf(kit, x, 0.55, -0.68, 0.4, 0.42, wood));
      doorBy(kit, 0, 0.25, -0.66, 0.52, 0.86, '#6b4c34', wood);
      rowOf(5, -1.5, 1.5, (x) => {
        kit.spun([[0.1, 0], [0.05, 0.12], [0.08, 0.3], [0.05, 0.9], [0.09, 1.02]], x, 0.25, 0.18, wood, 8, 8);
        kit.box(0.4, 0.08, 0.14, x, 1.25, 0.18, wood);
      });
      kit.box(3.5, 0.12, 2.3, 0, 1.33, -0.78, '#7a5030');
      kit.box(3.6, 0.1, 2.4, 0, 1.44, -0.78, mud);
      rowOf(12, -1.6, 1.6, (x) => kit.box(0.07, 0.08, 0.2, x, 1.34, 0.42, '#a9763f'));
      // 평상과 찻주전자
      kit.within([1.45, 0.05, 1.15], 0, 1, () => {
        [-0.5, 0.5].forEach((x) => [-0.4, 0.4].forEach((z) => kit.box(0.07, 0.5, 0.07, x, 0, z, wood)));
        kit.box(1.15, 0.07, 0.95, 0, 0.28, 0, wood);
        kit.box(1.02, 0.05, 0.84, 0, 0.35, 0, '#b8323a');
        [-0.3, 0, 0.3].forEach((x) => kit.box(0.12, 0.012, 0.8, x, 0.4, 0, '#f0c65c'));
        kit.box(0.42, 0.12, 0.3, 0, 0.4, 0, '#a9763f');
        kit.spun([[0.05, 0], [0.09, 0.06], [0.04, 0.14]], 0, 0.52, 0, '#2f7fa8', 8, 6);
      });
      treeOf(kit, 2, 1.6, 1.35, '#6f9a4a');
      guardOf(kit, '우즈베키스탄', -0.7, 1.5);
      guardOf(kit, '우즈베키스탄', 0.62, 1.7);
    },
    // 아르크 성: 비스듬한 흙벽과 둥근 탑 두 개, 문으로 오르는 비탈
    (kit) => {
      const [mud, dark] = ['#d9b67c', '#b8945c'];
      const layered = (x, y) => toneOf(mud, Math.floor(y * 7) % 2 ? 0.015 : -0.03);
      groundsOf(kit, '#cdb488');
      taperOf(kit, 4.7, 3, 4.3, 2.6, 1.9, 0, -0.1, -0.75, mud, dark);
      [-1.9, -1.4, 1.4, 1.9].forEach((x) => kit.tube(0.2, 0.3, 1.85, x, 0, 0.62, layered, 10));
      [-2.2, 2.2].forEach((x) => [-1.7, -0.9, -0.1].forEach((z) => kit.tube(0.2, 0.28, 1.85, x, 0, z, mud, 8)));
      [[4.3, 2.6, 0], [4.3, 2.6, PI], [2.6, 4.3, PI / 2], [2.6, 4.3, -PI / 2]].forEach(([wide, deep, turn]) => kit.within([0, 1.78, -0.75], turn, 1, () => rowOf(Math.round(wide / 0.3), -wide / 2 + 0.1, wide / 2 - 0.1, (x) => kit.tube(0.06, 0.09, 0.28, x, 0, deep / 2 - 0.05, mud, 5))));
      // 문루: 두 탑 사이의 뾰족한 문과 그 위의 회랑
      [-0.72, 0.72].forEach((x) => {
        kit.tube(0.34, 0.45, 2.35, x, 0, 0.72, layered, 14);
        kit.tube(0.4, 0.36, 0.14, x, 2.32, 0.72, dark, 14);
        around(8, (a) => kit.box(0.13, 0.14, 0.09, x + sin(a) * 0.34, 2.44, 0.72 + cos(a) * 0.34, mud, a));
      });
      kit.archWall(0.95, 1.7, 0.3, 0.52, 1.05, '#e6c890', '#5f4129', 0, 0.1, 0.66);
      kit.box(1, 0.34, 0.5, 0, 1.82, 0.72, '#8a5c34');
      rowOf(6, -0.42, 0.42, (x) => kit.box(0.05, 0.46, 0.05, x, 1.8, 0.99, '#a9763f'));
      kit.box(1.1, 0.08, 0.7, 0, 2.24, 0.75, '#7a5030');
      kit.box(0.26, 0.26, 0.04, 0, 1.38, 0.98, '#fbf9f3');
      kit.beam([0, 1.51, 1.01], [0.06, 1.58, 1.01], 0.025, '#2b2f38');
      for (let i = 0; i < 5; i += 1) kit.box(1.1, 0.035 * (5 - i) + 0.02, 0.27, 0, 0.03, 1.05 + i * 0.26, i % 2 ? '#c9b48a' : '#c0a97c');
      // 성 안의 푸른 돔과 깃발
      kit.box(1, 0.5, 0.9, -1.1, 1.75, -1.1, '#e6c890');
      domeBy(kit, 0.42, -1.1, 2.24, -1.1, '#2f9fae', 1.15);
      ensignOf(kit, '우즈베키스탄', 1.2, 1.8, -1.1, { high: 1.4, k: 1 });
      pairOf(kit, '우즈베키스탄', 0.72, 1.5);
      kit.within([1.75, 0, 1.6], 0, 1, () => standBeast(kit, 'camel', [0, 0], -0.7));
    },
    // 하키미야트: 푸른 타일의 큰 문을 세운 흰 청사
    (kit) => {
      const [wall, blue, deep] = ['#f0e8d6', '#2f9fae', '#24608f'];
      groundsOf(kit, GRASS, GRAVEL, { wide: 1.4, to: -0.2 });
      massOf(kit, { w: 4.4, d: 1.5, h: 1.6, z: -1.05, wall, trim: '#e2d2ac', cols: 10, ends: 3, rows: 2, arch: true, foot: '#cfae78', skip: 0.6, win: [0.2, 0.36] });
      rowOf(11, -2.1, 2.1, (x) => kit.box(0.06, 0.12, 0.06, x, 1.72, -0.34, blue));
      kit.box(4.4, 0.1, 0.05, 0, 1.36, -0.29, blue);
      // 한가운데의 큰 문
      kit.within([0, 0.05, -0.35], 0, 1, () => {
        kit.archWall(1.6, 2.3, 0.34, 0.96, 1.75, wall, '#2f6f8a', 0, 0, 0);
        [-0.66, 0.66].forEach((x) => kit.box(0.2, 2.2, 0.03, x, 0.04, 0.355, blue));
        [-0.66, 0.66].forEach((x) => rowOf(9, 0.14, 2.02, (y) => kit.box(0.1, 0.1, 0.02, x, y, 0.375, y > 1 ? '#f0c65c' : deep, PI / 4)));
        kit.box(1.5, 0.2, 0.03, 0, 1.98, 0.355, deep);
        rowOf(8, -0.6, 0.6, (x) => kit.box(0.08, 0.1, 0.02, x, 2.03, 0.375, '#f0c65c'));
        kit.box(0.42, 0.8, 0.05, 0, 0, 0.12, '#6b4c34');
        [-0.8, 0.8].forEach((x) => {
          kit.tube(0.075, 0.09, 2.5, x, 0, 0.26, wall, 9);
          domeBy(kit, 0.12, x, 2.5, 0.26, blue, 1.3);
        });
      });
      kit.tube(0.52, 0.55, 0.3, 0, 1.66, -1.2, wall, 14);
      domeBy(kit, 0.58, 0, 1.96, -1.2, blue, 1.1);
      ensignOf(kit, '우즈베키스탄', 0, 2.55, -1.2, { high: 0.8, k: 0.8 });
      sprayOf(kit, 0, 1.35, 0.4);
      [-1, 1].forEach((s) => {
        [0.5, 1.2, 1.9].forEach((z) => cypressOf(kit, s * 1.15, z, 1.1));
        kit.box(1, 0.05, 1.2, s * 1.95, 0.04, 1.2, '#4f8f4a');
        for (let i = 0; i < 9; i += 1) kit.ball(0.07, s * 1.95 + (i % 3 - 1) * 0.3, 0.16, 0.85 + Math.floor(i / 3) * 0.35, ['#c8443a', '#f0c65c', '#f3efe4'][i % 3], 5);
      });
      pairOf(kit, '우즈베키스탄', 0.62, 0.6);
    },
    // 쿡사로이 궁전: 흰 기둥에 푸른 지붕
    (kit) => {
      const [wall, blue, gold] = ['#f7f4ec', '#3f9fc4', GOLD];
      groundsOf(kit, GRASS);
      kit.box(3.6, 0.02, 1.1, 0, 0.045, 0.35, '#e9e5da');
      kit.box(1.5, 0.02, 1.5, 0, 0.045, 1.55, '#e9e5da');
      kit.box(4.6, 0.24, 2.1, 0, 0.03, -1.05, '#e2ddd0');
      massOf(kit, { w: 4.2, d: 1.4, h: 1.5, y: 0.27, z: -1.15, wall, trim: '#e6dcc2', cols: 10, ends: 3, rows: 2, win: [0.2, 0.44], pier: '#fdfbf5', skip: 0.7 });
      kit.within([0, 0, -1.15], 0, 1, () => {
        hipBy(kit, 4.6, 1.8, 0.4, 2.9, 1.84, blue, '#e6dcc2');
        kit.tube(0.66, 0.7, 0.4, 0, 1.9, 0, wall, 18);
        around(12, (a) => kit.box(0.12, 0.26, 0.03, sin(a) * 0.67, 1.97, cos(a) * 0.67, LAMP, a));
        kit.tube(0.74, 0.74, 0.06, 0, 2.3, 0, gold, 18);
        domeBy(kit, 0.7, 0, 2.35, 0, blue, 1.05);
        around(12, (a) => { for (let i = 0; i < 3; i += 1) kit.beam([sin(a) * 0.7 * cos(i * 0.4), 2.36 + sin(i * 0.4) * 0.72, cos(a) * 0.7 * cos(i * 0.4)], [sin(a) * 0.7 * cos((i + 1) * 0.4), 2.36 + sin((i + 1) * 0.4) * 0.72, cos(a) * 0.7 * cos((i + 1) * 0.4)], 0.025, '#cfe8f2'); });
        kit.tube(0.001, 0.05, 0.3, 0, 3.08, 0, gold, 6);
      });
      porchOf(kit, { w: 1.9, h: 1.62, n: 6, deep: 0.55, y: 0.27, z: -0.45, color: wall, peak: 0, r: 0.075 });
      kit.box(1.9, 0.09, 0.05, 0, 1.94, 0.2, blue);
      doorBy(kit, 0, 0.27, -0.42, 0.5, 0.86, '#7a4d2b', gold);
      stairOf(kit, 2, 3, 0.08, 0.14, 0, 0.03, 0.22, '#eeeade');
      sprayOf(kit, 0, 1.55, 0.5, '#e9e5da');
      grille(kit, 5, 2.25, { gap: 1.7 });
      [-1, 1].forEach((s) => {
        ensignOf(kit, '우즈베키스탄', s * 1.35, 0.05, 0.75, { high: 1.8, k: 0.9 });
        cypressOf(kit, s * 1.9, 0.5, 1.3);
        cypressOf(kit, s * 2.3, 1.2, 1.15);
        hedgeOf(kit, 1, 0.16, s * 1.7, 1.7, 0.18);
        [0, 1, 2, 3].forEach((i) => kit.ball(0.07, s * (1.35 + i * 0.24), 0.26, 1.7, i % 2 ? '#c8443a' : '#f3efe4', 5));
      });
      pairOf(kit, '우즈베키스탄', 0.8, 0.85, { late: true });
    },
  ],
  인도: [
    // 판차야트 회관: 반얀나무를 두른 단과 기와를 인 흙집
    (kit) => {
      groundsOf(kit, '#cda878', '#dcbc8e');
      kit.box(2.5, 0.2, 1.7, 0.95, 0.03, -1.05, '#c08a5c');
      kit.box(2.1, 0.95, 1.1, 0.95, 0.2, -1.25, '#e8d3a8');
      kit.box(2.14, 0.3, 1.14, 0.95, 0.2, -1.25, '#c0643c');
      doorBy(kit, 0.95, 0.23, -0.68, 0.44, 0.74, '#2f6f9f', '#f3eee4');
      [0.25, 1.65].forEach((x) => paneOf(kit, x, 0.58, -0.7, 0.3, 0.3, '#f3eee4'));
      rowOf(4, 0, 1.9, (x) => kit.tube(0.05, 0.06, 0.92, x, 0.2, -0.28, '#7a4d2b', 7));
      kit.within([0.95, 0, -1], 0, 1, () => ribGable(kit, 2.6, 2.1, 0.7, 1.12, '#b8603c', '#a5502f', '#e8d3a8', [2.1, 1.1, 1.05], 11));
      // 흰 무늬를 그린 벽
      [-0.02, 1.4].forEach((x) => [0, 0.14, 0.28].forEach((a) => kit.box(0.08, 0.08, 0.01, x + a + 0.14, 0.32, -0.67, '#f3eee4', PI / 4)));
      // 반얀나무: 넓은 우산 같은 잎과 땅까지 내려온 뿌리
      kit.within([-1.25, 0, 0.55], 0, 1, () => {
        kit.tube(0.95, 1, 0.24, 0, 0.03, 0, '#c97b5c', 18);
        kit.tube(0.88, 0.88, 0.03, 0, 0.26, 0, '#e0d0b4', 18);
        around(5, (a) => kit.beam([cos(a) * 0.24, 0.25, sin(a) * 0.24], [cos(a) * 0.1, 1.25, sin(a) * 0.1], 0.17, '#7a5a40'));
        around(9, (a, i) => kit.beam([cos(a) * 0.7, 0.27, sin(a) * 0.7], [cos(a) * 0.62, 1.4, sin(a) * 0.62], 0.035, i % 2 ? '#8a6a4c' : '#7a5a40'));
        [[0, 1.75, 0, 0.62], [0.62, 1.55, 0.1, 0.48], [-0.6, 1.55, 0.15, 0.5], [0.1, 1.55, 0.62, 0.48], [0, 1.55, -0.62, 0.5]].forEach(([x, y, z, r], i) => kit.add(new THREE.SphereGeometry(r, 10, 7).scale(1, 0.62, 1), toneOf('#4f8042', i * 0.018), x, y, z));
      });
      // 단에 둘러앉은 다섯 어른
      [-0.5, 0.1, 0.7, 1.3, 1.9].forEach((a, i) => kit.within([-1.25 + cos(a) * 0.72, 0.28, 0.55 + sin(a) * 0.72], PI / 2 - a, 1, () => {
        kit.tube(0.1, 0.17, 0.3, 0, 0, 0, '#f5efe0', 8);
        kit.ball(0.1, 0, 0.4, 0, '#a8714a', 7);
        kit.add(new THREE.TorusGeometry(0.075, 0.045, 5, 9).rotateX(PI / 2), ['#c8323c', '#e8862e', '#f3efe4', '#e8b94a', '#c8328a'][i], 0, 0.47, 0);
      }));
      kit.within([1.75, 0, 1.45], 0, 1, () => standBeast(kit, 'zebu', [0, 0], -1));
      ensignOf(kit, '인도', 0.35, 0.05, 0.6, { high: 1.7, k: 0.8 });
    },
    // 콧왈리: 붉은 벽돌에 노란 띠를 두른 경찰서, 네 귀퉁이의 정자
    (kit) => {
      const [red, cream] = ['#b0523c', '#f0dca8'];
      groundsOf(kit, '#cdb088', '#dcc7a0', { wide: 1.2 });
      massOf(kit, { w: 3.9, d: 1.9, h: 1.55, z: -0.9, wall: red, trim: cream, cols: 7, ends: 3, arch: true, win: [0.26, 0.4], foot: '#a5624a', skip: 0.55 });
      railOf(kit, 3.9, 1.9, 0.24, 0, 1.64, -0.9, cream, 0.26);
      [[-1.85, -0.02], [1.85, -0.02], [-1.85, -1.78], [1.85, -1.78]].forEach(([x, z]) => {
        kit.tube(0.27, 0.3, 1.7, x, 0.03, z, red, 8, PI / 8);
        [0.8, 1.6].forEach((y) => kit.tube(0.32, 0.32, 0.07, x, y, z, cream, 8, PI / 8));
        around(6, (a) => kit.box(0.045, 0.36, 0.045, x + cos(a) * 0.2, 1.7, z + sin(a) * 0.2, cream));
        kit.tube(0.32, 0.32, 0.05, x, 2.06, z, cream, 10);
        domeBy(kit, 0.24, x, 2.1, z, red, 1.05);
        kit.tube(0.001, 0.03, 0.14, x, 2.34, z, GOLD, 5);
      });
      // 가운데 문
      kit.within([0, 0.05, 0.02], 0, 1, () => {
        kit.archWall(1.3, 2.1, 0.36, 0.62, 1.2, red, '#7a4a28', 0, 0, 0);
        [-0.56, 0.56].forEach((x) => kit.box(0.12, 2.1, 0.05, x, 0, 0.36, cream));
        kit.box(1.44, 0.1, 0.46, 0, 2.06, 0.18, cream);
        kit.box(0.92, 0.2, 0.03, 0, 1.5, 0.37, '#26304a');
        rowOf(6, -0.34, 0.34, (x) => kit.box(0.07, 0.09, 0.02, x, 1.55, 0.39, '#f0c65c'));
        [-0.36, 0, 0.36].forEach((x) => kit.box(0.1, 0.42, 0.1, x, 2.14, 0.18, cream));
        kit.tube(0.62, 0.62, 0.05, 0, 2.54, 0.18, cream, 4, PI / 4);
        domeBy(kit, 0.32, 0, 2.58, 0.18, red, 0.9);
      });
      ensignOf(kit, '인도', 0, 2.85, 0.2, { high: 0.75, k: 0.75 });
      pairOf(kit, '인도', 0.62, 0.8);
      // 인력거와 파란 등
      [-1, 1].forEach((s) => {
        postLamp(kit, s * 0.75, 1.5);
        palmOf(kit, s * 2.1, 1.3, 1.6, 0.8);
      });
      kit.within([1.45, 0.05, 1.35], 0.7, 1, () => {
        [-0.24, 0.24].forEach((x) => kit.add(new THREE.TorusGeometry(0.22, 0.025, 5, 14).rotateY(PI / 2), INKY, x, 0.22, 0));
        kit.box(0.42, 0.24, 0.32, 0, 0.26, 0, '#2f7f5a');
        kit.box(0.44, 0.34, 0.05, 0, 0.44, -0.16, '#e8862e');
        kit.box(0.46, 0.04, 0.42, 0, 0.8, 0, '#e8862e');
        kit.add(new THREE.TorusGeometry(0.2, 0.022, 5, 14).rotateY(PI / 2), INKY, 0, 0.2, 0.62);
        kit.beam([0, 0.4, 0.1], [0, 0.42, 0.6], 0.04, INKY);
      });
    },
    // 세크리터리엇: 붉은 사암 기단과 크림빛 윗벽, 돔을 얹은 긴 회랑
    (kit) => {
      const [red, cream, dark] = ['#b8604a', '#ecd6ac', '#8a4634'];
      groundsOf(kit, '#d3b48c', '#e6d3ae', { wide: 1.3 });
      kit.box(4.8, 0.62, 2, 0, 0.03, -1.05, red);
      kit.within([0, 0.65, -1.05], 0, 1, () => {
        kit.box(4.3, 1.1, 1.2, 0, 0, 0, cream);
        // 앞의 열린 회랑
        [1, -1].forEach((s) => {
          rowOf(15, -2.1, 2.1, (x) => {
            kit.tube(0.05, 0.06, 0.82, x, 0.06, s * 0.78, cream, 7);
            if (x < 2) paneOf(kit, x + 0.15, 0.24, s * 0.61, 0.13, 0.42, dark, { turn: s > 0 ? 0 : PI });
          });
          kit.box(4.4, 0.06, 0.4, 0, 0, s * 0.76, red);
          kit.box(4.5, 0.12, 0.42, 0, 0.88, s * 0.74, cream);
          kit.box(4.6, 0.05, 0.56, 0, 1, s * 0.76, red); // 볕을 가리는 차양 돌
        });
        kit.box(4.4, 0.16, 1.5, 0, 1.06, 0, cream);
        // 양 끝의 탑과 정자
        [-1, 1].forEach((s) => {
          kit.box(0.7, 1.35, 1.9, s * 1.95, 0, 0, cream);
          kit.box(0.8, 0.07, 2, s * 1.95, 1.3, 0, red);
          [0.72, -0.72].forEach((z) => {
            [-0.18, 0.18].forEach((a) => [-0.18, 0.18].forEach((b) => kit.box(0.05, 0.3, 0.05, s * 1.95 + a, 1.36, z + b, cream)));
            kit.box(0.52, 0.05, 0.52, s * 1.95, 1.66, z, red);
            domeBy(kit, 0.2, s * 1.95, 1.7, z, cream, 0.9);
          });
          paneOf(kit, s * 1.95, 0.3, 0.96, 0.24, 0.62, dark, { arch: true });
        });
        // 가운데 돔
        kit.box(1.5, 1.5, 1.5, 0, 0, 0, cream);
        kit.tube(0.55, 0.58, 0.62, 0, 1.45, 0, cream, 16);
        around(12, (a) => kit.tube(0.035, 0.04, 0.5, sin(a) * 0.58, 1.5, cos(a) * 0.58, red, 6));
        kit.tube(0.66, 0.66, 0.06, 0, 2.05, 0, red, 16);
        domeBy(kit, 0.54, 0, 2.1, 0, cream, 1.12);
        kit.tube(0.08, 0.1, 0.2, 0, 2.66, 0, cream, 8);
        kit.tube(0.001, 0.06, 0.24, 0, 2.86, 0, GOLD, 6);
        kit.archWall(1.1, 1.36, 0.14, 0.66, 1.02, cream, '#6b4c34', 0, 0, 0.74);
      });
      stairOf(kit, 1.5, 5, 0.12, 0.15, 0, 0.05, -0.05, toneOf(red, 0.06));
      [-1, 1].forEach((s) => {
        // 자이살메르 기둥처럼 선 돌기둥과 물길
        kit.box(0.3, 0.2, 0.3, s * 1.15, 0.05, 1.05, red);
        kit.tube(0.05, 0.07, 1.4, s * 1.15, 0.25, 1.05, cream, 8);
        kit.box(0.16, 0.1, 0.16, s * 1.15, 1.64, 1.05, red);
        kit.box(0.6, 0.04, 1.5, s * 1.9, 0.04, 1.3, '#cfae86');
        kit.box(0.46, 0.02, 1.36, s * 1.9, 0.07, 1.3, '#7fb8c8');
        ensignOf(kit, '인도', s * 1.95, 2.3, -1.05, { high: 0.7, k: 0.6 });
      });
      pairOf(kit, '인도', 0.95, 0.95);
    },
    // 라슈트라파티 바반: 부처의 탑을 닮은 큰 돔과 줄지은 기둥
    (kit) => {
      const [red, cream, dome] = ['#b8604a', '#efdcb4', '#6f6a5c'];
      groundsOf(kit, GRASS);
      kit.box(1.5, 0.02, 2.4, 0, 0.045, 1.1, '#d98a5c');
      kit.box(4.9, 0.34, 2.3, 0, 0.03, -1.05, red);
      stairOf(kit, 2, 4, 0.085, 0.14, 0, 0.03, 0.08, toneOf(red, 0.05));
      kit.within([0, 0.37, -1.1], 0, 1, () => {
        kit.box(4.5, 1.3, 1.4, 0, 0, 0, cream);
        kit.box(4.56, 0.3, 1.46, 0, 0, 0, red);
        [-1, 1].forEach((s) => {
          kit.box(1, 1.42, 1.85, s * 1.78, 0, 0.1, cream);
          kit.box(1.06, 0.3, 1.9, s * 1.78, 0, 0.1, red);
          [-0.24, 0.24].forEach((x) => paneOf(kit, s * 1.78 + x, 0.48, 1.03, 0.2, 0.52, red));
          [-0.45, 0.15, 0.75].forEach((z) => paneOf(kit, s * 2.28, 0.48, z, 0.2, 0.52, red, { turn: (s * PI) / 2 }));
          paneOf(kit, s * 1.78, 0.48, -0.83, 0.3, 0.52, red, { turn: PI });
          // 지붕 위의 뒤집힌 접시 모양 분수
          kit.tube(0.05, 0.08, 0.16, s * 1.78, 1.52, 0.1, cream, 8);
          kit.tube(0.32, 0.1, 0.1, s * 1.78, 1.68, 0.1, cream, 14);
        });
        kit.box(4.8, 0.07, 1.75, 0, 1.3, 0.04, red);
        kit.box(4.6, 0.16, 1.6, 0, 1.36, 0.04, cream);
        rowOf(12, -1.2, 1.2, (x) => kit.tube(0.055, 0.065, 1.02, x, 0.28, 0.98, cream, 8));
        kit.box(2.6, 0.3, 0.5, 0, 0, 0.88, red);
        kit.box(2.66, 0.1, 0.56, 0, 1.28, 0.86, cream);
        rowOf(5, -1, 1, (x) => kit.box(0.24, 0.72, 0.04, x, 0.32, 0.71, x ? '#7a4a34' : '#5a3626'));
        rowOf(8, -1.8, 1.8, (x) => paneOf(kit, x, 0.5, -0.71, 0.2, 0.5, red, { turn: PI }));
        // 돔: 네모난 받침 위에 산치 대탑의 난간을 두른 둥근 지붕
        kit.box(1.5, 0.5, 1.3, 0, 1.5, 0, cream);
        kit.tube(0.7, 0.74, 0.42, 0, 1.98, 0, red, 22);
        around(22, (a) => kit.box(0.045, 0.34, 0.05, sin(a) * 0.73, 2.02, cos(a) * 0.73, cream, a));
        [2.06, 2.2, 2.34].forEach((y) => kit.tube(0.755, 0.755, 0.035, 0, y, 0, cream, 22));
        kit.spun([[0.72, 0], [0.7, 0.3], [0.5, 0.62], [0.22, 0.78], [0.02, 0.8]], 0, 2.4, 0, dome, 22, 11);
        [[-0.62, 0.5], [0.62, 0.5], [-0.62, -0.5], [0.62, -0.5]].forEach(([x, z]) => {
          kit.box(0.22, 0.26, 0.22, x, 2, z, cream);
          domeBy(kit, 0.13, x, 2.26, z, cream, 0.9);
        });
      });
      ensignOf(kit, '인도', 0, 3.55, -1.1, { high: 0.9, k: 1 });
      // 자이푸르 기둥과 네모난 물뜰
      kit.box(0.5, 0.2, 0.5, 0, 0.05, 1.6, red);
      kit.tube(0.075, 0.1, 1.7, 0, 0.25, 1.6, cream, 10);
      kit.ball(0.1, 0, 2.02, 1.6, '#c98a3a', 8);
      kit.tube(0.001, 0.09, 0.2, 0, 2.08, 1.6, '#e9f1f4', 6);
      [-1, 1].forEach((s) => {
        kit.box(1.1, 0.03, 1.3, s * 1.65, 0.035, 1.35, '#d98a5c');
        kit.box(0.94, 0.02, 1.14, s * 1.65, 0.055, 1.35, GRASS);
        kit.box(1.1, 0.03, 0.14, s * 1.65, 0.055, 1.35, '#7fb8c8');
        kit.box(0.14, 0.03, 1.3, s * 1.65, 0.055, 1.35, '#7fb8c8');
        [[-0.32, -0.38], [0.32, -0.38], [-0.32, 0.38], [0.32, 0.38]].forEach(([x, z], i) => bushOf(kit, s * 1.65 + x, 1.35 + z, 0.15, i % 2 ? '#e8862e' : '#4f8f4a'));
        kit.within([s * 0.95, 0, 1.15], 0, 1, () => {
          standBeast(kit, 'bay', [0, 0], 0);
        });
      });
      pairOf(kit, '인도', 0.55, 0.85, { late: true });
    },
  ],
  이집트: [
    // 움다의 집: 흰 회칠을 한 흙집과 비둘기 탑, 손님이 앉는 긴 돌의자
    (kit) => {
      const [mud, white] = ['#dcb27c', '#f3ead6'];
      groundsOf(kit, '#d9bd8c', '#e6d0a4');
      rampart(kit, 4.9, 4.3, 0.5, { wall: '#d0a56c', gap: 1.7 });
      kit.box(2.7, 1.1, 1.5, 0.3, 0.05, -1.15, white);
      kit.within([0.3, 0, -1.15], 0, 1, () => deckBy(kit, 2.7, 1.5, 1.13, white, mud, 0.16));
      kit.box(1.4, 0.95, 1.2, 0.85, 1.2, -1.2, white);
      kit.within([0.85, 0, -1.2], 0, 1, () => deckBy(kit, 1.4, 1.2, 2.13, mud, mud, 0.14, 'step'));
      doorBy(kit, 0.1, 0.05, -0.37, 0.52, 0.82, '#2f8f8a', mud);
      // 손님을 맞는 돌의자와 그늘막
      kit.box(1.1, 0.28, 0.34, 1, 0.05, -0.2, mud);
      kit.box(1.1, 0.04, 0.34, 1, 0.33, -0.2, '#b8492f');
      [0.42, 1.6].forEach((x) => kit.tube(0.04, 0.05, 1.05, x, 0.05, 0.28, '#8a5c34', 7));
      kit.box(1.5, 0.05, 0.85, 1, 1.08, -0.02, speckle(REED));
      // 나무를 짜 넣은 창
      kit.box(0.6, 0.66, 0.28, 0.85, 1.36, -0.55, '#8a5c34');
      for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) kit.box(0.09, 0.09, 0.02, 0.64 + i * 0.14, 1.44 + j * 0.14, -0.4, (i + j) % 2 ? LAMP : '#6b4426');
      kit.box(0.7, 0.06, 0.36, 0.85, 2.02, -0.55, '#7a4d2b');
      [-0.72, 1.35].forEach((x) => paneOf(kit, x, 0.55, -0.4, 0.26, 0.34, '#2f8f8a'));
      // 비둘기 탑
      kit.within([-1.7, 0.03, -1], 0, 1, () => {
        kit.spun([[0.46, 0], [0.42, 0.7], [0.3, 1.5], [0.14, 2.05], [0.02, 2.15]], 0, 0, 0, mud, 14, 12);
        [0.7, 1.05, 1.4].forEach((y, i) => around(7, (a) => kit.box(0.08, 0.1, 0.06, sin(a) * (0.41 - i * 0.055), y, cos(a) * (0.41 - i * 0.055), '#6b4c34', a), i * 0.4));
        around(6, (a, i) => kit.beam([sin(a) * 0.3, 1.1 + i * 0.1, cos(a) * 0.3], [sin(a) * 0.62, 1.12 + i * 0.1, cos(a) * 0.62], 0.03, '#8a5c34'));
        [[0.55, 1.2, 0.2], [-0.4, 1.4, 0.4]].forEach(([x, y, z]) => kit.ball(0.07, x, y, z, '#f7f3ea', 6));
      });
      palmOf(kit, 1.95, 0.9, 1.7, 0.95);
      palmOf(kit, -1.9, 1.1, 1.4, 0.85);
      guardOf(kit, '이집트', 0.62, 1.55);
      kit.within([-0.95, 0, 0.9], 0, 1, () => {
        kit.box(0.6, 0.05, 0.6, 0, 0.3, 0, '#c98f54', PI / 4);
        kit.tube(0.05, 0.08, 0.26, 0, 0.05, 0, '#8a5c34', 7);
        kit.spun([[0.05, 0], [0.08, 0.07], [0.03, 0.2]], 0, 0.35, 0, GOLD, 8, 6);
      });
    },
    // 무디리야: 밝고 어두운 돌을 번갈아 쌓은 청사와 아치 회랑
    (kit) => {
      const [pale, dark, wood] = ['#efdcb6', '#c08a5a', '#7a4d2b'];
      const striped = (x, y) => (Math.floor(y / 0.16) % 2 ? pale : dark);
      groundsOf(kit, '#d9bd8c', '#e9d8b2', { wide: 1.2 });
      kit.box(4.3, 0.2, 2.3, 0, 0.03, -0.95, '#b99868');
      kit.floors(3.9, 1.75, 1.4, 0, 0.23, -1.2, striped);
      [[0, 0], [0, PI]].forEach(([, turn]) => kit.within([0, 0.23, -1.2], turn, 1, () => rowOf(8, -1.7, 1.7, (x) => {
        if (turn || Math.abs(x) > 0.3) paneOf(kit, x, 1.12, 0.7, 0.2, 0.3, wood, { arch: true });
        if (turn) paneOf(kit, x, 0.3, 0.7, 0.2, 0.3, wood, { arch: true });
      })));
      [-1, 1].forEach((s) => rowOf(3, -1.65, -0.75, (z) => [0.55, 1.35].forEach((y) => paneOf(kit, s * 1.95, y, z, 0.2, 0.3, wood, { arch: true, turn: (s * PI) / 2 }))));
      // 아래층의 회랑
      rowOf(7, -1.8, 1.8, (x) => {
        kit.tube(0.06, 0.07, 0.62, x, 0.23, -0.02, '#f3ead6', 8);
        kit.box(0.2, 0.08, 0.2, x, 0.84, -0.02, '#f3ead6');
      });
      rowOf(6, -1.5, 1.5, (x) => kit.archWall(0.6, 0.46, 0.14, 0.42, 0.3, pale, '#5a4632', x, 0.9, -0.09));
      kit.box(4.05, 0.08, 0.75, 0, 1.34, -0.28, pale);
      railOf(kit, 3.95, 0.6, 0.2, 0, 1.4, -0.28, pale, 0.2);
      kit.within([0, 0, -1.2], 0, 1, () => deckBy(kit, 4, 1.5, 1.98, pale, '#d6b27a', 0.12, 'step'));
      // 가운데 시계탑
      kit.box(0.8, 2.7, 0.7, 0, 0.23, -0.55, striped);
      kit.archWall(0.72, 1.1, 0.12, 0.44, 0.85, pale, wood, 0, 0.23, -0.2);
      kit.add(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16).rotateX(PI / 2), PURE, 0, 2.4, -0.19);
      kit.beam([0, 2.4, -0.15], [0, 2.55, -0.15], 0.03, INKY);
      kit.beam([0, 2.4, -0.15], [0.1, 2.38, -0.15], 0.03, INKY);
      kit.box(0.92, 0.08, 0.82, 0, 2.93, -0.55, pale);
      domeBy(kit, 0.34, 0, 3, -0.55, '#3f8f8a', 1.2);
      kit.tube(0.001, 0.03, 0.2, 0, 3.4, -0.55, GOLD, 6);
      [-1, 1].forEach((s) => {
        palmOf(kit, s * 2, 1.35, 1.8, 0.95);
        palmOf(kit, s * 1.3, 0.75, 1.35, 0.75);
        ensignOf(kit, '이집트', s * 0.95, 0.05, 1.2, { high: 1.7, k: 0.8 });
      });
      pairOf(kit, '이집트', 0.5, 0.75);
    },
    // 아브딘 궁전: 길고 흰 궁전과 창살 울타리
    (kit) => {
      const [wall, trim] = ['#f3ead8', '#fbf7ec'];
      groundsOf(kit, '#dcc79c', '#eadcbc', { wide: 1.5 });
      massOf(kit, { w: 4.6, d: 1.3, h: 1.6, z: -1.3, wall, trim, cols: 12, ends: 2, rows: 3, win: [0.17, 0.26], pier: trim, foot: '#c9b48c', skip: 0.5 });
      railOf(kit, 4.6, 1.3, 0.2, 0, 1.7, -1.3, trim, 0.2);
      [-1, 1].forEach((s) => {
        massOf(kit, { w: 0.95, d: 1.9, h: 1.75, x: s * 1.95, z: -1.05, wall, trim, cols: 2, ends: 4, rows: 3, win: [0.17, 0.28], foot: '#c9b48c' });
        peakOn(kit, 1.05, 0.26, 1.96, s * 1.95, 1.84, -1.05, wall, trim);
      });
      massOf(kit, { w: 1.6, d: 1.75, h: 1.95, z: -1.1, wall, trim, cols: 3, ends: 2, rows: 3, win: [0.22, 0.32], foot: '#c9b48c', skip: 0.4 });
      porchOf(kit, { w: 1.3, h: 1.25, n: 4, deep: 0.36, z: -0.24, color: trim, peak: 0, r: 0.06 });
      railOf(kit, 1.4, 0.4, 0.2, 0, 1.46, -0.02, trim, 0.16);
      peakOn(kit, 1.75, 0.4, 1.85, 0, 2.04, -1.1, wall, trim);
      kit.box(0.34, 0.3, 0.03, 0, 2.1, -0.16, GOLD);
      ensignOf(kit, '이집트', 0, 2.4, -1.1, { high: 0.95, k: 0.9 });
      grille(kit, 5, 1.95, { gap: 1.5, post: '#e9dcc0' });
      [-1, 1].forEach((s) => {
        palmOf(kit, s * 1.05, 0.95, 1.7, 0.85);
        palmOf(kit, s * 2.05, 0.85, 1.55, 0.8);
        hedgeOf(kit, 1.2, 0.2, s * 1.65, 1.5, 0.2);
      });
      pairOf(kit, '이집트', 0.6, 2.25, { late: true });
    },
    // 이티하디야 궁전: 헬리오폴리스의 큰 돔과 아치 회랑
    (kit) => {
      const [wall, trim, shade] = ['#e8d3a8', '#f6ead0', '#b9975e'];
      groundsOf(kit, GRASS, '#ead9b0', { wide: 1.5, to: 0 });
      kit.box(4.9, 0.18, 2.4, 0, 0.03, -1, '#cbb083');
      massOf(kit, { w: 4.5, d: 1.5, h: 1.6, y: 0.2, z: -1.15, wall, trim, cols: 11, ends: 3, rows: 2, arch: true, win: [0.18, 0.4], pier: trim, foot: shade, skip: 0.8 });
      railOf(kit, 4.5, 1.5, 0.2, 0, 1.86, -1.15, trim, 0.2);
      [-1, 1].forEach((s) => {
        kit.tube(0.46, 0.48, 1.85, s * 2.05, 0.2, -0.55, wall, 12);
        around(7, (a) => [0.5, 1.25].forEach((y) => paneOf(kit, s * 2.05 + sin(a) * 0.46, y, -0.55 + cos(a) * 0.46, 0.14, 0.34, trim, { arch: true, turn: a })), -PI / 2);
        kit.tube(0.54, 0.54, 0.08, s * 2.05, 2.03, -0.55, trim, 12);
        domeBy(kit, 0.42, s * 2.05, 2.1, -0.55, shade, 0.85);
        kit.tube(0.001, 0.04, 0.22, s * 2.05, 2.44, -0.55, GOLD, 6);
      });
      // 문 앞의 세 아치
      kit.within([0, 0.2, -0.42], 0, 1, () => {
        [-0.62, 0, 0.62].forEach((x) => kit.archWall(0.62, 1.4, 0.4, 0.42, 1.1, wall, x ? '#7a5a38' : '#5f4129', x, 0, 0));
        rowOf(4, -0.92, 0.92, (x) => kit.tube(0.05, 0.06, 1.05, x, 0, 0.46, trim, 8));
        kit.box(2.05, 0.1, 0.6, 0, 1.38, 0.2, trim);
        railOf(kit, 1.95, 0.44, 0.18, 0, 1.46, 0.2, trim, 0.16);
      });
      stairOf(kit, 2, 2, 0.09, 0.16, 0, 0.03, 0.18, '#dcc79c');
      // 가운데 돔
      kit.box(1.7, 0.45, 1.45, 0, 1.85, -1.15, wall);
      kit.box(1.8, 0.07, 1.55, 0, 2.28, -1.15, trim);
      kit.tube(0.66, 0.68, 0.46, 0, 2.34, -1.15, wall, 18);
      around(14, (a) => paneOf(kit, sin(a) * 0.67, 2.42, -1.15 + cos(a) * 0.67, 0.12, 0.2, trim, { arch: true, turn: a }));
      kit.tube(0.74, 0.74, 0.07, 0, 2.78, -1.15, trim, 18);
      domeBy(kit, 0.7, 0, 2.84, -1.15, shade, 1.15);
      around(14, (a) => { for (let i = 0; i < 3; i += 1) kit.beam([sin(a) * 0.71 * cos(i * 0.42), 2.84 + sin(i * 0.42) * 0.82, -1.15 + cos(a) * 0.71 * cos(i * 0.42)], [sin(a) * 0.71 * cos((i + 1) * 0.42), 2.84 + sin((i + 1) * 0.42) * 0.82, -1.15 + cos(a) * 0.71 * cos((i + 1) * 0.42)], 0.03, trim); });
      ensignOf(kit, '이집트', 0, 3.6, -1.15, { high: 0.9, k: 0.95 });
      sprayOf(kit, 0, 1.4, 0.42, '#ead9b0');
      [-1, 1].forEach((s) => {
        [0.6, 1.3, 2].forEach((z) => palmOf(kit, s * 1.15, z, 1.45, 0.7));
        kit.box(0.9, 0.04, 1.3, s * 1.95, 0.04, 1.3, '#4f8f4a');
        for (let i = 0; i < 9; i += 1) kit.ball(0.07, s * 1.95 + (i % 3 - 1) * 0.27, 0.14, 0.9 + Math.floor(i / 3) * 0.4, ['#c8443a', '#f0c65c', '#f3efe4'][(i + Math.floor(i / 3)) % 3], 5);
      });
      pairOf(kit, '이집트', 0.62, 0.75, { late: true });
    },
  ],
  프랑스: [
    // 기마 헌병 초소: 돌집에 붙은 마구간, 세 가지 색을 칠한 보초막
    (kit) => {
      const [stone, slate] = ['#c9b89a', '#5a6480'];
      groundsOf(kit, '#c3bb9c', '#d8cfb4');
      massOf(kit, { w: 2.4, d: 1.5, h: 1.15, x: -0.6, z: -1.05, wall: stone, trim: '#e8dcc4', cols: 4, ends: 2, rows: 1, win: [0.26, 0.4], foot: '#a89878', skip: 0.35 });
      kit.within([-0.6, 0, -1.05], 0, 1, () => {
        gable(kit, 2.8, 2, 1, 1.24, slate, '#e8dcc4', [2.4, 1.5, 1.1]);
        [-0.6, 0.6].forEach((x) => {
          kit.box(0.3, 0.42, 0.4, x, 1.46, 0.6, '#e8dcc4');
          kit.box(0.18, 0.26, 0.03, x, 1.52, 0.81, LAMP);
          peakOn(kit, 0.42, 0.18, 0.5, x, 1.88, 0.6, '#e8dcc4', slate);
        });
        kit.box(0.26, 1, 0.26, 0.95, 1.6, -0.4, stone);
      });
      doorBy(kit, -0.6, 0.05, -0.26, 0.46, 0.8, '#3f6f9f', '#e8dcc4');
      // 마구간
      kit.box(1.5, 0.95, 1.3, 1.4, 0.05, -1.1, '#d8c8a8');
      kit.within([1.4, 0, -1.1], 0, 1, () => gable(kit, 1.7, 1.7, 0.66, 1, '#8c5a3c', '#d8c8a8', [1.5, 1.3, 0.9]));
      [1.1, 1.75].forEach((x) => {
        kit.box(0.46, 0.8, 0.05, x, 0.05, -0.44, '#4a3426');
        kit.box(0.46, 0.38, 0.06, x, 0.05, -0.42, '#3f6f9f');
      });
      kit.within([1.55, 0, 0.75], 0, 1, () => standBeast(kit, 'bay', [0, 0], -1.2));
      // 보초막
      kit.within([-1.85, 0.05, 0.75], 0.3, 1, () => {
        kit.box(0.5, 1.15, 0.5, 0, 0, 0, '#f3efe4');
        [-0.16, 0.18].forEach((x, i) => kit.box(0.14, 1.16, 0.51, x, 0, 0, i ? '#c8323c' : '#2f4f9a'));
        kit.box(0.3, 0.92, 0.06, 0, 0, 0.24, '#33302f');
        block(kit, 0.62, 0.02, 0.34, 0, 1.15, 0, slate);
      });
      kit.box(1, 0.24, 0.34, 0.45, 0.05, 1.6, '#a89878');
      kit.box(0.86, 0.02, 0.22, 0.45, 0.28, 1.6, '#7fb8c8');
      ensignOf(kit, '프랑스', -0.05, 0.05, 0.55, { high: 1.8, k: 0.9 });
      guardOf(kit, '프랑스', -1.35, 1.1);
      guardOf(kit, '프랑스', -0.55, 0.85);
    },
    // 메리(시청): 가운데 시계탑, 문 위의 세 국기, 수국 화분
    (kit) => {
      const [wall, trim, slate] = ['#f2e2c4', '#fbf4e2', '#5a6480'];
      groundsOf(kit, '#cfc7ae', '#ded6c0', { wide: 1.4 });
      massOf(kit, { w: 3.9, d: 1.6, h: 1.65, z: -1, wall, trim, cols: 7, ends: 3, rows: 2, arch: 'low', win: [0.24, 0.4], foot: '#b9ac90', skip: 0.4 });
      mansard(kit, 3.9, 1.6, 0.6, 0, 1.72, -1, slate, trim, 4);
      massOf(kit, { w: 1.2, d: 1.85, h: 2.15, z: -0.98, wall, trim, cols: 1, ends: 2, rows: 2, win: [0.4, 0.5], foot: '#b9ac90', skip: 0.4 });
      doorBy(kit, 0, 0.05, -0.02, 0.5, 0.78, '#3f6f9f', trim);
      railOf(kit, 0.9, 0.22, 0.22, 0, 1.12, 0.05, INKY, 0.12);
      peakOn(kit, 1.36, 0.36, 1.95, 0, 2.24, -0.98, wall, trim);
      // 시계탑
      kit.box(0.72, 0.75, 0.72, 0, 2.4, -1, trim);
      around(4, (a) => kit.within([0, 2.78, -1], a, 1, () => {
        kit.add(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16).rotateX(PI / 2), PURE, 0, 0, 0.37);
        kit.beam([0, 0, 0.4], [0, 0.16, 0.4], 0.03, INKY);
        kit.beam([0, 0, 0.4], [0.1, 0.04, 0.4], 0.03, INKY);
      }));
      taperOf(kit, 0.86, 0.86, 0.4, 0.4, 0.42, 0, 3.15, -1, slate, trim);
      [-0.14, 0.14].forEach((x) => [-0.14, 0.14].forEach((z) => kit.box(0.05, 0.32, 0.05, x, 3.57, -1 + z, trim)));
      kit.tube(0.08, 0.13, 0.15, 0, 3.66, -1, '#8f8a4a', 9);
      block(kit, 0.46, 0.02, 0.36, 0, 3.89, -1, slate);
      [-0.3, 0, 0.3].forEach((x) => kit.within([x, 1.5, 0.15], 0, 1, () => {
        kit.beam([0, 0, -0.1], [x * 0.7, 0.42, 0.24], 0.025, '#8a5c34');
        ['#2f4f9a', '#fbfaf6', '#d2404a'].forEach((color, i) => kit.box(0.09, 0.3, 0.015, x * 0.7 + (i - 1) * 0.09, 0.1, 0.24, color));
      }));
      [-1, 1].forEach((s) => {
        [0.75, 1.7].forEach((z) => treeOf(kit, s * 1.75, z, 1.05, '#6fa050', '#a89878'));
        kit.box(0.5, 0.24, 0.24, s * 0.78, 0.05, 0.35, '#b9ac90');
        [-0.15, 0, 0.15].forEach((x, i) => kit.ball(0.12, s * 0.78 + x, 0.36, 0.35, i % 2 ? '#7fa0dc' : '#c89ad0', 6));
        kit.box(0.7, 0.05, 0.22, s * 1.2, 0.3, 1.25, '#3f6f5a');
        [-0.26, 0.26].forEach((x) => kit.box(0.05, 0.26, 0.2, s * 1.2 + x, 0.05, 1.25, INKY));
      });
      pairOf(kit, '프랑스', 0.95, 1.95);
    },
    // 프레펙튀르: 벽돌과 돌을 섞은 제2제정 양식, 금빛 끝의 창살문
    (kit) => {
      const [brick, stone, slate] = ['#c07a5c', '#efe2c4', '#4f5a78'];
      groundsOf(kit, '#ddd2b6');
      massOf(kit, { w: 4.4, d: 1.4, h: 1.75, z: -1.3, wall: brick, trim: stone, cols: 10, ends: 3, rows: 2, win: [0.22, 0.5], pier: stone, foot: stone, skip: 0.6 });
      mansard(kit, 4.4, 1.4, 0.68, 0, 1.82, -1.3, slate, stone, 6);
      [-1, 1].forEach((s) => {
        massOf(kit, { w: 0.95, d: 2, h: 1.85, x: s * 1.9, z: -1, wall: brick, trim: stone, cols: 2, ends: 4, rows: 2, win: [0.2, 0.5], foot: stone });
        mansard(kit, 0.95, 2, 0.86, s * 1.9, 1.92, -1, slate, stone, 1);
        [0.75, -0.75].forEach((z) => kit.box(0.16, 0.95, 0.24, s * 2.2, 2.3, -1 + z * 0.5, brick));
      });
      massOf(kit, { w: 1.25, d: 1.75, h: 2, z: -1.25, wall: stone, trim: stone, cols: 3, ends: 2, rows: 2, arch: true, win: [0.2, 0.46], skip: 0.3 });
      taperOf(kit, 1.4, 1.9, 0.6, 0.9, 0.95, 0, 2.06, -1.25, slate, stone);
      railOf(kit, 0.6, 0.9, 0.16, 0, 3, -1.25, GOLD, 0.14);
      kit.add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 14).rotateX(PI / 2), PURE, 0, 2.38, -0.36);
      kit.box(0.56, 0.5, 0.2, 0, 2.12, -0.44, stone);
      doorBy(kit, 0, 0.05, -0.36, 0.44, 0.7, '#3f4f7a', stone);
      stairOf(kit, 1.1, 2, 0.08, 0.14, 0, 0.03, -0.32, stone);
      grille(kit, 5, 2.1, { gap: 1.2 });
      kit.box(1, 0.05, 0.05, 0, 1.15, 2.1, INKY);
      kit.beam([-0.5, 1.1, 2.1], [0, 1.42, 2.1], 0.04, INKY);
      kit.beam([0.5, 1.1, 2.1], [0, 1.42, 2.1], 0.04, INKY);
      kit.ball(0.07, 0, 1.45, 2.1, GOLD, 6);
      ensignOf(kit, '프랑스', 0, 3.02, -1.25, { high: 0.95, k: 0.9 });
      [-1, 1].forEach((s) => {
        kit.box(1.3, 0.03, 1.4, s * 1.55, 0.04, 1.05, GRASS);
        hedgeOf(kit, 1.3, 0.12, s * 1.55, 1.7, 0.16);
        hedgeOf(kit, 0.12, 1.3, s * 0.95, 1.05, 0.16);
        cypressOf(kit, s * 1.75, 0.8, 0.95, '#4f7f4a');
        [0, 1, 2].forEach((i) => kit.ball(0.09, s * (1.3 + i * 0.28), 0.14, 1.35, ['#c8443a', '#f3efe4', '#4f6fc0'][i], 6));
        postLamp(kit, s * 0.8, 1.7);
      });
      pairOf(kit, '프랑스', 0.85, 2.5);
    },
    // 엘리제궁: 개선문처럼 생긴 정문과 자갈 마당을 ㄷ자로 두른 궁전
    (kit) => {
      const [stone, pale, slate] = ['#e9dcc0', '#f7efdc', '#5f6a80'];
      groundsOf(kit, GRAVEL);
      massOf(kit, { w: 3.4, d: 1.1, h: 1.55, z: -1.55, wall: stone, trim: pale, cols: 9, ends: 2, rows: 2, arch: 'low', win: [0.2, 0.42], foot: pale, skip: 0.5 });
      mansard(kit, 3.4, 1.1, 0.42, 0, 1.64, -1.55, slate, pale, 6);
      massOf(kit, { w: 1.15, d: 1.3, h: 1.95, z: -1.5, wall: pale, trim: pale, cols: 3, ends: 1, rows: 2, arch: true, win: [0.2, 0.44] });
      rowOf(4, -0.5, 0.5, (x) => [0.05, 1].forEach((y) => kit.tube(0.05, 0.055, 0.86, x, y, -0.8, pale, 8)));
      peakOn(kit, 1.3, 0.34, 1.42, 0, 2.04, -1.5, pale, slate);
      kit.box(0.3, 0.2, 0.03, 0, 2.1, -0.78, GOLD);
      stairOf(kit, 1.4, 3, 0.07, 0.13, 0, 0.03, -0.76, pale);
      kit.box(0.7, 0.012, 0.75, 0, 0.055, 0.05, '#c8323c');
      // 양옆의 날개
      [-1, 1].forEach((s) => {
        kit.box(0.7, 0.95, 2.7, s * 2.05, 0.05, 0.15, stone);
        kit.box(0.8, 0.09, 2.8, s * 2.05, 0.98, 0.15, pale);
        railOf(kit, 0.72, 2.7, 0.15, s * 2.05, 1.06, 0.15, pale, 0.2);
        rowOf(7, -0.95, 1.25, (z) => paneOf(kit, s * 1.7, 0.22, z, 0.2, 0.42, pale, { arch: true, turn: (-s * PI) / 2 }));
        rowOf(5, -0.9, 1.2, (z) => paneOf(kit, s * 2.4, 0.28, z, 0.2, 0.42, pale, { turn: (s * PI) / 2 }));
        // 대문 옆의 담과 기둥
        kit.box(1.15, 0.85, 0.2, s * 1.4, 0.05, 2, stone);
        kit.box(1.2, 0.08, 0.28, s * 1.4, 0.88, 2, pale);
        rowOf(2, 0.6, 0.82, (x) => kit.tube(0.055, 0.065, 1.24, s * x, 0.05, 2.2, pale, 8));
        kit.box(0.42, 1.26, 0.36, s * 0.7, 0.05, 2, stone);
        [0.6, 1.4].forEach((z) => {
          kit.box(0.2, 0.2, 0.2, s * 1.35, 0.05, z, '#8fa08a');
          kit.ball(0.17, s * 1.35, 0.4, z, '#4f8f4a', 8);
        });
      });
      kit.box(2, 0.28, 0.5, 0, 1.3, 2.06, stone);
      kit.box(2.1, 0.08, 0.6, 0, 1.56, 2.06, pale);
      railOf(kit, 1.5, 0.3, 0.16, 0, 1.64, 2.06, pale, 0.18);
      ensignOf(kit, '프랑스', 0, 1.7, 2.06, { high: 1.1, k: 1 });
      // 뒤뜰의 잔디
      kit.box(3.2, 0.03, 0.3, 0, 0.04, -2.2, GRASS);
      [-1.2, -0.4, 0.4, 1.2].forEach((x) => bushOf(kit, x, -2.22, 0.14));
      pairOf(kit, '프랑스', 0.95, 2.45, { late: true });
      pairOf(kit, '프랑스', 0.62, -0.1, { late: true });
    },
  ],
  페루: [
    // 탐보: 맞물린 돌벽에 짚을 인 잉카의 역참과 둥근 곳간
    (kit) => {
      const [stone, pale, straw] = ['#9b9a94', '#b0aea6', speckle(STRAW)];
      groundsOf(kit, '#a9a870', '#c4b894');
      kit.within([0.3, 0, -1.1], 0, 1, () => {
        stonesBy(kit, 3, 1.3, 1.1, 0.05, [stone, pale, '#8f8d88', '#a6a49b'], 5, 7, 3);
        // 사다리꼴 문
        [-0.7, 0.7].forEach((x) => {
          taperOf(kit, 0.6, 0.12, 0.44, 0.12, 0.84, x, 0.05, 0.68, pale);
          taperOf(kit, 0.44, 0.12, 0.3, 0.12, 0.74, x, 0.05, 0.72, '#3a332c');
        });
        gable(kit, 3.5, 1.95, 1.15, 1.14, straw, '#a98543', [2.9, 1.2, 1.05]);
        kit.beam([-1.72, 2.32, 0], [1.72, 2.32, 0], 0.16, '#a98543');
        rowOf(6, -1.4, 1.4, (x) => [-1, 1].forEach((s) => kit.beam([x, 2.36, s * 0.12], [x + 0.06, 1.95, s * 0.42], 0.045, '#8a5c34')));
      });
      // 곳간 콜카
      [[-1.95, -0.9], [-1.95, 0.1]].forEach(([x, z], i) => kit.within([x, 0, z], i, 1, () => {
        kit.tube(0.4, 0.45, 0.8, 0, 0.03, 0, speckle([stone, pale]), 12);
        kit.tube(0.02, 0.56, 0.62, 0, 0.8, 0, straw, 12);
        kit.box(0.26, 0.4, 0.06, 0, 0.1, 0.42, '#3a332c');
      }));
      // 계단밭과 돌길, 라마
      [0, 1, 2].forEach((i) => {
        kit.box(1.5, 0.14 * (3 - i), 0.36, 1.75, 0.03, 0.3 + i * 0.34, stone);
        kit.box(1.44, 0.03, 0.28, 1.75, 0.02 + 0.14 * (3 - i), 0.3 + i * 0.34, '#6f9a4a');
        for (let j = 0; j < 7; j += 1) kit.box(0.05, 0.16, 0.05, 1.18 + j * 0.19, 0.04 + 0.14 * (3 - i), 0.3 + i * 0.34, j % 2 ? '#7fae52' : '#d8b24a');
      });
      kit.within([-0.9, 0, 0.85], 0, 1, () => standBeast(kit, 'llama', [0, 0], 0.9, loadOn(0.82, 0.2, '#c8323c', '#e8a02e', '#e6d3a4')));
      guardOf(kit, '페루', 0.6, 1.4);
      // 소라고둥을 부는 전령
      kit.within([-0.35, 0.05, 1.75], 0.4, 1, () => {
        dollOf(kit, 0, 0, 0, '#e8a02e', '#c8323c', 0.06);
        kit.tube(0.03, 0.09, 0.26, 0.05, 0.84, 0.2, '#f3ead6', 7);
      });
    },
    // 카빌도: 아치가 이어진 회랑과 종 벽
    (kit) => {
      const [wall, trim, wood, tile] = ['#f5ead2', '#e0b45c', '#7a4d2b', '#c0643c'];
      groundsOf(kit, '#bdb4a0', '#d3cab4', { wide: 1.2 });
      kit.box(3.9, 1.95, 1.4, 0, 0.05, -1.25, wall);
      rowOf(7, -1.68, 1.68, (x) => kit.archWall(0.56, 1, 0.16, 0.4, 0.78, wall, '#6b4c34', x, 0.05, -0.12));
      kit.box(4, 0.12, 0.62, 0, 1.02, -0.3, trim);
      rowOf(8, -1.96, 1.96, (x) => kit.box(0.09, 0.9, 0.09, x, 0.08, 0.06, trim));
      // 이층의 나무 마루
      kit.box(3.9, 0.06, 0.56, 0, 1.14, -0.28, wood);
      kit.box(3.9, 0.05, 0.05, 0, 1.44, -0.04, wood);
      rowOf(20, -1.9, 1.9, (x) => kit.box(0.035, 0.3, 0.035, x, 1.17, -0.04, wood));
      rowOf(6, -1.9, 1.9, (x) => kit.box(0.06, 0.8, 0.06, x, 1.17, -0.04, wood));
      rowOf(5, -1.5, 1.5, (x) => {
        kit.box(0.36, 0.62, 0.05, x, 1.17, -0.54, wood);
        kit.box(0.26, 0.52, 0.03, x, 1.2, -0.52, LAMP);
      });
      [-0.55, 0.55].forEach((z) => [-1, 1].forEach((s) => [0.4, 1.3].forEach((y) => paneOf(kit, s * 1.96, y, -1.25 + z * 0.6, 0.24, 0.36, trim, { turn: (s * PI) / 2 }))));
      rowOf(6, -1.5, 1.5, (x) => [0.4, 1.3].forEach((y) => paneOf(kit, x, y, -1.96, 0.24, 0.36, trim, { turn: PI })));
      kit.within([0, 0, -1], 0, 1, () => ribGable(kit, 4.3, 2.4, 0.66, 1.98, tile, toneOf(tile, 0.05), wall, [3.9, 1.4, 1.9], 15));
      // 세 종을 매단 벽
      kit.within([0, 2.35, -0.25], 0, 1, () => {
        kit.box(1.5, 0.75, 0.24, 0, 0, 0, wall);
        [-0.46, 0, 0.46].forEach((x) => {
          kit.box(0.26, 0.42, 0.26, x, 0.14, 0, '#5a4632');
          kit.tube(0.04, 0.1, 0.18, x, 0.22, 0.12, '#c98a3a', 8);
        });
        kit.box(1.6, 0.08, 0.32, 0, 0.74, 0, trim);
        peakOn(kit, 1.1, 0.34, 0.24, 0, 0.82, 0, wall, trim);
        kit.box(0.04, 0.3, 0.04, 0, 1.14, 0, INKY);
        kit.box(0.18, 0.04, 0.04, 0, 1.3, 0, INKY);
      });
      sprayOf(kit, 0, 1.35, 0.44, '#a9a698');
      [-1, 1].forEach((s) => {
        palmOf(kit, s * 1.9, 1.4, 1.5, 0.8);
        postLamp(kit, s * 0.95, 1);
        kit.box(0.6, 0.05, 0.22, s * 1.15, 0.28, 1.75, wood);
        [-0.22, 0.22].forEach((x) => kit.box(0.05, 0.24, 0.2, s * 1.15 + x, 0.05, 1.75, INKY));
      });
      pairOf(kit, '페루', 0.42, 0.6);
    },
    // 토레 타글레 궁전: 돌로 새긴 문과 양쪽의 검은 나무 발코니
    (kit) => {
      const [wall, stone, wood, dark] = ['#f0dcc0', '#d9b8a0', '#5a3424', '#3f2418'];
      groundsOf(kit, '#bdb4a0', '#d9d0ba', { wide: 1.2 });
      kit.box(3.9, 2.3, 2.1, 0, 0.05, -1.15, wall);
      kit.box(4, 0.2, 2.2, 0, 0.05, -1.15, '#a99f8c');
      kit.box(4.05, 0.1, 2.25, 0, 2.3, -1.15, stone);
      railOf(kit, 3.95, 2.1, 0.24, 0, 2.38, -1.15, stone, 0.22);
      rowOf(5, -1.9, 1.9, (x) => kit.tube(0.02, 0.07, 0.24, x, 2.62, -0.1, stone, 4, PI / 4));
      // 돌문: 두 층으로 기둥을 겹쳐 세웠다.
      kit.within([0, 0.05, -0.1], 0, 1, () => {
        kit.box(1.3, 2.5, 0.12, 0, 0, 0, stone);
        [-0.52, 0.52].forEach((x) => [0.12, 1.28].forEach((y) => {
          kit.box(0.18, 0.14, 0.2, x, y - 0.1, 0.08, toneOf(stone, 0.05));
          kit.spun([[0.05, 0], [0.07, 0.2], [0.045, 0.4], [0.065, 0.7], [0.05, 0.9]], x, y, 0.13, toneOf(stone, 0.04), 8, 9);
        }));
        [1.12, 2.24].forEach((y) => kit.box(1.44, 0.1, 0.32, 0, y, 0.06, toneOf(stone, 0.05)));
        kit.box(0.66, 1, 0.05, 0, 0.02, 0.06, dark);
        for (let i = 0; i < 4; i += 1) for (let j = 0; j < 5; j += 1) kit.ball(0.02, -0.23 + i * 0.155, 0.14 + j * 0.18, 0.1, GOLD, 4);
        paneOf(kit, 0, 1.34, 0.06, 0.4, 0.62, toneOf(stone, 0.06), { arch: true });
        peakOn(kit, 1.2, 0.34, 0.2, 0, 2.34, 0.02, stone, toneOf(stone, 0.06));
        kit.box(0.22, 0.24, 0.05, 0, 2.38, 0.14, '#c8443a');
        kit.box(0.7, 0.05, 0.26, 0, 1.24, 0.14, wood);
        kit.box(0.7, 0.05, 0.04, 0, 1.44, 0.26, INKY);
      });
      // 격자를 짜 넣은 나무 발코니
      [-1, 1].forEach((s) => kit.within([s * 1.3, 1.08, 0.08], 0, 1, () => {
        const wide = s > 0 ? 0.95 : 1.05;
        taperOf(kit, wide * 0.5, 0.18, wide, 0.42, 0.2, 0, -0.18, -0.04, dark);
        kit.box(wide, 0.98, 0.44, 0, 0, -0.02, wood);
        kit.box(wide + 0.08, 0.07, 0.52, 0, 0.96, -0.02, dark);
        kit.box(wide + 0.04, 0.05, 0.48, 0, 0.4, -0.02, dark);
        rowOf(5, -wide / 2 + 0.03, wide / 2 - 0.03, (x) => kit.box(0.045, 0.98, 0.05, x, 0, 0.21, dark));
        for (let i = 0; i < 4; i += 1) {
          const x = ((i + 0.5) / 4 - 0.5) * (wide - 0.06);
          kit.box(0.13, 0.42, 0.02, x, 0.5, 0.205, i % 2 ? LAMP : '#c89a5c');
          [0.08, 0.2].forEach((y) => kit.box(0.12, 0.08, 0.02, x, y, 0.208, '#7a4a30'));
          [0.6, 0.7, 0.8].forEach((y) => kit.box(0.13, 0.018, 0.02, x, y, 0.218, dark));
        }
      }));
      [-1.3, 1.3].forEach((x) => {
        paneOf(kit, x, 0.32, -0.1, 0.4, 0.5, stone);
        rowOf(5, -0.16, 0.16, (a) => kit.box(0.02, 0.5, 0.03, x + a, 0.32, -0.04, INKY));
      });
      [-1, 1].forEach((s) => [-1.7, -0.7].forEach((z) => [0.4, 1.4].forEach((y) => paneOf(kit, s * 1.96, y, z, 0.28, 0.46, stone, { turn: (s * PI) / 2 }))));
      rowOf(5, -1.4, 1.4, (x) => [0.4, 1.4].forEach((y) => paneOf(kit, x, y, -2.21, 0.28, 0.46, stone, { turn: PI })));
      ensignOf(kit, '페루', 0, 2.6, -0.4, { high: 1, k: 0.9 });
      // 마차
      kit.within([1.4, 0, 1.35], -0.9, 1, () => {
        kit.box(0.5, 0.42, 0.62, 0, 0.3, 0, '#7a2a2a');
        kit.box(0.54, 0.05, 0.68, 0, 0.72, 0, dark);
        kit.box(0.52, 0.22, 0.3, 0, 0.44, 0.02, LAMP);
        [[-0.3, 0.32], [0.3, 0.32], [-0.3, -0.32], [0.3, -0.32]].forEach(([x, z]) => kit.add(new THREE.TorusGeometry(0.2, 0.025, 5, 14).rotateY(PI / 2), GOLD, x, 0.22, z));
        kit.beam([0, 0.3, 0.3], [0, 0.34, 0.95], 0.04, wood);
      });
      [-1, 1].forEach((s) => postLamp(kit, s * 0.85, 0.75));
      cypressOf(kit, -2, 0.9, 1.1);
      pairOf(kit, '페루', 0.55, 0.85);
    },
    // 대통령궁: 피사로의 집터에 선 회백색 궁전과 넓은 창살 울타리
    (kit) => {
      const [wall, trim] = ['#dcd6c8', '#f1ece0'];
      groundsOf(kit, '#cfc8b6', '#e0dac8', { wide: 1.6 });
      massOf(kit, { w: 4.6, d: 1.5, h: 1.7, z: -1.25, wall, trim, cols: 11, ends: 3, rows: 2, arch: 'low', win: [0.2, 0.44], pier: trim, foot: '#b0a998', skip: 0.7 });
      railOf(kit, 4.6, 1.5, 0.22, 0, 1.8, -1.25, trim, 0.2);
      [-1, 1].forEach((s) => {
        massOf(kit, { w: 0.9, d: 1.8, h: 1.9, x: s * 1.95, z: -1.2, wall, trim, cols: 2, ends: 3, rows: 2, arch: 'low', win: [0.2, 0.44], foot: '#b0a998' });
        kit.within([s * 1.95, 1.98, -0.4], 0, 1, () => {
          kit.box(0.66, 0.36, 0.16, 0, 0, 0, trim);
          peakOn(kit, 0.74, 0.22, 0.2, 0, 0.36, 0, wall, trim);
        });
      });
      massOf(kit, { w: 1.7, d: 1.75, h: 2.15, z: -1.15, wall: trim, trim, cols: 3, ends: 2, rows: 2, arch: true, win: [0.3, 0.56], skip: 0.3 });
      rowOf(6, -0.8, 0.8, (x, i) => { if (i !== 2 && i !== 3) kit.tube(0.055, 0.065, 1.9, x, 0.05, -0.2, trim, 8); });
      kit.box(1.9, 0.12, 0.36, 0, 1.96, -0.22, trim);
      doorBy(kit, 0, 0.05, -0.25, 0.5, 0.86, '#5a3424', trim);
      kit.box(1, 0.06, 0.3, 0, 1.1, -0.14, trim);
      railOf(kit, 1, 0.26, 0.2, 0, 1.16, -0.14, trim, 0.12);
      kit.box(1.2, 0.42, 0.3, 0, 2.2, -0.35, wall);
      peakOn(kit, 1.34, 0.32, 0.36, 0, 2.62, -0.35, wall, trim);
      kit.box(0.26, 0.28, 0.04, 0, 2.3, -0.18, '#c8323c');
      kit.box(0.13, 0.28, 0.05, 0, 2.3, -0.178, '#fbfaf6');
      ensignOf(kit, '페루', 0, 2.85, -0.6, { high: 1.05, k: 1.1 });
      grille(kit, 5.1, 1.75, { gap: 1.4, h: 0.86, post: '#d3ccba' });
      [-1, 1].forEach((s) => {
        palmOf(kit, s * 1.6, 0.6, 1.6, 0.8);
        kit.box(1.3, 0.04, 0.9, s * 1.7, 0.04, 0.95, GRASS);
        [0, 1, 2].forEach((i) => bushOf(kit, s * (1.25 + i * 0.4), 1.3, 0.13, i % 2 ? '#c8443a' : '#4f8f4a'));
      });
      // 정오의 교대식
      pairOf(kit, '페루', 0.42, 0.75, { late: true });
      pairOf(kit, '페루', 0.42, 1.25, { late: true });
      pairOf(kit, '페루', 0.95, 2.2, { late: true });
    },
  ],
  미국: [
    // 보안관 사무소: 서부 마을의 높은 앞벽과 지붕 달린 마루, 창살 유치장
    (kit) => {
      const [wood, pale, dark] = ['#b98a5c', '#e8d9b8', '#6b4c34'];
      groundsOf(kit, '#d3b888', '#dfc89c');
      kit.box(2.8, 1.15, 1.8, 0, 0.2, -1.1, wood);
      kit.within([0, 0, -1.2], 0, 1, () => gable(kit, 2.9, 2, 0.6, 1.36, '#7d6a5a', wood, [2.7, 1.7, 1.25]));
      kit.box(3.3, 0.18, 2.9, 0, 0.02, -0.75, '#8a6a48');
      rowOf(9, -1.5, 1.5, (x) => kit.box(0.03, 0.01, 0.95, x, 0.2, 0.2, dark));
      // 높은 앞벽
      kit.box(3, 2, 0.12, 0, 0.2, -0.16, pale);
      kit.box(1.6, 0.36, 0.12, 0, 2.2, -0.16, pale);
      [[3.1, 2.16], [1.7, 2.54]].forEach(([w, y]) => kit.box(w, 0.09, 0.2, 0, y, -0.14, dark));
      kit.box(2.2, 0.36, 0.05, 0, 1.68, -0.08, '#3a2f28');
      rowOf(7, -0.86, 0.86, (x, i) => {
        kit.box(0.045, 0.2, 0.02, x, 1.76, -0.045, GOLD);
        kit.box(0.14, 0.04, 0.02, x + 0.03, i % 2 ? 1.76 : 1.92, -0.045, GOLD);
      });
      around(5, (a) => kit.beam([0, 2.33, -0.06], [sin(a) * 0.17, 2.33 + cos(a) * 0.17, -0.06], 0.07, GOLD));
      // 처마 마루
      rowOf(4, -1.5, 1.5, (x) => kit.box(0.08, 1.25, 0.08, x, 0.2, 0.62, dark));
      kit.box(3.3, 0.06, 0.95, 0, 1.45, 0.24, '#7d6a5a');
      doorBy(kit, -0.2, 0.2, -0.06, 0.48, 0.84, '#6b4c34', dark);
      paneOf(kit, -1.02, 0.6, -0.08, 0.5, 0.46, dark);
      paneOf(kit, 0.92, 0.66, -0.08, 0.56, 0.36, dark, { glass: '#4a4440' });
      rowOf(5, 0.7, 1.14, (x) => kit.box(0.03, 0.36, 0.04, x, 0.66, -0.03, '#aab2ba'));
      [-0.62, 0.38].forEach((x, i) => {
        kit.box(0.2, 0.28, 0.02, x, 0.72, -0.08, '#f3e4bc');
        kit.box(0.12, 0.1, 0.02, x, 0.82, -0.07, i ? '#8a5c34' : '#5a4632');
      });
      // 말 매는 데와 물통
      kit.box(1.4, 0.06, 0.06, 1.2, 0.5, 1.25, dark);
      [0.6, 1.8].forEach((x) => kit.box(0.08, 0.56, 0.08, x, 0.03, 1.25, dark));
      kit.box(0.8, 0.26, 0.32, -1.35, 0.05, 1.3, '#8a6a48');
      kit.box(0.7, 0.02, 0.22, -1.35, 0.3, 1.3, '#7fb8c8');
      kit.within([1.15, 0, 1.75], 0, 1, () => standBeast(kit, 'paint', [0, 0], 2.9));
      guardOf(kit, '미국', 0.35, 0.95);
      [[2.15, -1.2, 1], [-2.2, 0.2, 0.8]].forEach(([x, z, k]) => {
        kit.tube(0.1 * k, 0.11 * k, 1 * k, x, 0, z, '#5f8f5a', 8);
        [[-1, 0.4], [1, 0.55]].forEach(([s, y]) => {
          kit.beam([x, y * k, z], [x + s * 0.26 * k, y * k, z], 0.09 * k, '#5f8f5a');
          kit.tube(0.05 * k, 0.05 * k, 0.32 * k, x + s * 0.26 * k, y * k, z, '#5f8f5a', 7);
        });
      });
    },
    // 카운티 법원: 붉은 벽돌에 흰 기둥, 지붕 위의 시계 종루
    (kit) => {
      const [brick, white, slate] = ['#b0523c', '#f5f1e6', '#5f6670'];
      groundsOf(kit, GRASS, '#cfc8b6', { wide: 1.1, to: -0.3 });
      massOf(kit, { w: 3.4, d: 1.9, h: 1.6, z: -1, wall: brick, trim: white, cols: 6, ends: 3, rows: 2, win: [0.26, 0.44], foot: '#b9b4a8', skip: 0.8 });
      kit.within([0, 0, -1], 0, 1, () => hipBy(kit, 3.7, 2.2, 0.5, 1.6, 1.73, slate, white));
      porchOf(kit, { w: 1.6, h: 1.5, n: 4, deep: 0.6, y: 0.05, z: -0.05, color: white, roof: slate, peak: 0.42, r: 0.075 });
      doorBy(kit, 0, 0.13, -0.02, 0.5, 0.82, '#7a3a2a', white);
      stairOf(kit, 1.7, 2, 0.06, 0.13, 0, 0.03, 0.62, '#d3cfc3');
      // 종루
      kit.within([0, 2.1, -1], 0, 1, () => {
        kit.box(0.92, 0.42, 0.92, 0, 0, 0, white);
        kit.box(0.72, 0.52, 0.72, 0, 0.42, 0, white);
        around(4, (a) => kit.within([0, 0.68, 0], a, 1, () => {
          kit.add(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 16).rotateX(PI / 2), LAMP, 0, 0, 0.365);
          kit.beam([0, 0, 0.39], [0, 0.15, 0.39], 0.03, INKY);
          kit.beam([0, 0, 0.39], [-0.1, 0.03, 0.39], 0.03, INKY);
        }));
        kit.box(0.84, 0.07, 0.84, 0, 0.92, 0, white);
        around(8, (a) => kit.tube(0.03, 0.035, 0.42, cos(a) * 0.27, 0.98, sin(a) * 0.27, white, 6));
        kit.tube(0.06, 0.13, 0.18, 0, 1.08, 0, '#c98a3a', 8);
        kit.tube(0.35, 0.35, 0.05, 0, 1.4, 0, white, 12);
        domeBy(kit, 0.31, 0, 1.44, 0, '#4f7f6a', 0.95);
        kit.tube(0.008, 0.03, 0.4, 0, 1.72, 0, GOLD, 5);
      });
      // 잔디밭의 벤치와 대포, 국기
      ensignOf(kit, '미국', -1.35, 0.05, 0.8, { high: 2.1, k: 1 });
      [-1, 1].forEach((s) => {
        treeOf(kit, s * 2, 0.75, 1.15, s > 0 ? '#c8703a' : '#5f9a4a');
        bushOf(kit, s * 1.25, 0.18, 0.18);
        bushOf(kit, s * 1.6, 0.14, 0.15);
        kit.box(0.62, 0.05, 0.22, s * 0.98, 0.28, 1.35, '#3f6f5a');
        kit.box(0.62, 0.22, 0.04, s * 0.98, 0.34, 1.25, '#3f6f5a');
        [-0.22, 0.22].forEach((x) => kit.box(0.05, 0.25, 0.2, s * 0.98 + x, 0.05, 1.35, INKY));
      });
      kit.within([1.65, 0.05, 1.75], -0.7, 1, () => {
        [-0.14, 0.14].forEach((x) => kit.add(new THREE.TorusGeometry(0.16, 0.03, 5, 12).rotateY(PI / 2), '#6b4c34', x, 0.18, 0));
        kit.beam([0, 0.2, -0.24], [0, 0.34, 0.46], 0.1, '#3f4a4a');
      });
      guardOf(kit, '미국', -0.62, 1.1);
    },
    // 주 의사당: 금빛 큰 돔과 긴 계단
    (kit) => {
      const [white, shade, gold] = ['#ece8de', '#d8d2c4', '#d8a83a'];
      groundsOf(kit, GRASS, '#d9d3c5', { wide: 1.6, to: 0.4 });
      massOf(kit, { w: 4.6, d: 1.5, h: 1.45, y: 0.25, z: -1.15, wall: white, trim: '#f7f4ec', cols: 11, ends: 3, rows: 2, win: [0.2, 0.36], pier: '#f7f4ec', skip: 0.9 });
      kit.box(4.9, 0.27, 1.9, 0, 0.02, -1.1, shade);
      railOf(kit, 4.5, 1.4, 0.16, 0, 1.75, -1.15, white, 0.2);
      [-1, 1].forEach((s) => {
        massOf(kit, { w: 0.9, d: 1.85, h: 1.55, x: s * 1.9, y: 0.25, z: -1.05, wall: white, trim: '#f7f4ec', cols: 2, ends: 3, rows: 2, win: [0.2, 0.36] });
        peakOn(kit, 1.04, 0.28, 1.95, s * 1.9, 1.88, -1.05, white, shade);
      });
      kit.box(1.9, 1.7, 1.8, 0, 0.25, -1.1, white);
      porchOf(kit, { w: 1.7, h: 1.35, n: 6, deep: 0.5, y: 0.3, z: -0.22, color: '#f7f4ec', peak: 0.38, r: 0.065, roof: shade });
      [-0.5, 0, 0.5].forEach((x) => kit.box(0.3, 0.74, 0.04, x, 0.38, -0.18, x ? '#7a5a3c' : '#5f4129'));
      stairOf(kit, 1.9, 5, 0.06, 0.15, 0, 0.03, 0.34, '#e4dfd2');
      // 돔
      kit.box(1.4, 0.3, 1.4, 0, 1.95, -1.1, white);
      kit.tube(0.62, 0.66, 0.24, 0, 2.24, -1.1, white, 20);
      kit.tube(0.44, 0.44, 0.56, 0, 2.46, -1.1, shade, 20);
      around(16, (a) => kit.tube(0.035, 0.04, 0.54, sin(a) * 0.56, 2.47, -1.1 + cos(a) * 0.56, '#f7f4ec', 6));
      around(8, (a) => kit.box(0.1, 0.34, 0.02, sin(a) * 0.445, 2.55, -1.1 + cos(a) * 0.445, LAMP, a), PI / 16);
      kit.tube(0.64, 0.64, 0.07, 0, 3, -1.1, white, 20);
      kit.spun([[0.57, 0], [0.54, 0.26], [0.38, 0.56], [0.16, 0.74], [0.1, 0.78]], 0, 3.06, -1.1, gold, 20, 10);
      around(12, (a) => kit.beam([sin(a) * 0.575, 3.08, -1.1 + cos(a) * 0.575], [sin(a) * 0.4, 3.62, -1.1 + cos(a) * 0.4], 0.03, toneOf(gold, 0.1)));
      kit.tube(0.11, 0.13, 0.22, 0, 3.82, -1.1, white, 10);
      kit.tube(0.001, 0.12, 0.16, 0, 4.03, -1.1, gold, 10);
      kit.tube(0.008, 0.02, 0.3, 0, 4.16, -1.1, gold, 5);
      [-1, 1].forEach((s) => {
        ensignOf(kit, '미국', s * 1.3, 0.05, 0.95, { high: 1.8, k: 0.85 });
        treeOf(kit, s * 2.05, 1, 1, '#5f9a4a');
        hedgeOf(kit, 1, 0.2, s * 1.65, 0.2, 0.2);
        kit.tube(0.42, 0.42, 0.04, s * 1.6, 0.04, 1.6, '#4f8f4a', 14);
        around(8, (a, i) => kit.ball(0.07, s * 1.6 + cos(a) * 0.28, 0.13, 1.6 + sin(a) * 0.28, ['#c8443a', '#f3efe4', '#4f6fc0'][i % 3], 5));
      });
      pairOf(kit, '미국', 1.02, 1.25);
    },
    // 백악관: 둥글게 나온 남쪽 현관과 잔디밭, 양옆의 별관
    (kit) => {
      const [white, trim, roof] = ['#f3f1ea', '#fdfcf8', '#8d949a'];
      groundsOf(kit, '#7fb35a');
      massOf(kit, { w: 3.1, d: 1.6, h: 1.75, z: -1.05, wall: white, trim, cols: 9, ends: 4, rows: 3, win: [0.17, 0.3], pier: trim, skip: 0.6 });
      kit.within([0, 0, -1.05], 0, 1, () => {
        hipBy(kit, 2.9, 1.4, 0.24, 1.8, 1.88, roof, trim);
        railOf(kit, 3.1, 1.6, 0.2, 0, 1.86, 0, trim, 0.16);
        [-0.85, 0.85].forEach((x) => kit.box(0.2, 0.42, 0.4, x, 1.95, 0, trim));
      });
      // 둥근 현관: 기둥 여섯
      kit.tube(0.62, 0.62, 1.75, 0, 0.05, -0.3, white, 22);
      kit.tube(0.92, 0.96, 0.4, 0, 0.05, -0.3, trim, 24);
      [-1.35, -0.8, -0.27, 0.27, 0.8, 1.35].forEach((a) => kit.tube(0.055, 0.065, 1.3, sin(a) * 0.84, 0.45, -0.3 + cos(a) * 0.84, trim, 8));
      [-0.9, -0.3, 0.3, 0.9].forEach((a) => [0.55, 1.18].forEach((y) => paneOf(kit, sin(a) * 0.62, y, -0.3 + cos(a) * 0.62, 0.17, 0.36, trim, { turn: a })));
      kit.tube(0.9, 0.9, 0.06, 0, 1.08, -0.3, trim, 24);
      kit.tube(0.96, 0.92, 0.14, 0, 1.74, -0.3, trim, 24);
      around(20, (a) => kit.box(0.045, 0.17, 0.045, sin(a) * 0.88, 1.88, -0.3 + cos(a) * 0.88, trim, a));
      kit.tube(0.92, 0.92, 0.04, 0, 2.04, -0.3, trim, 24);
      ensignOf(kit, '미국', 0, 2.05, -1.05, { high: 1.05, k: 1.05 });
      // 두 갈래로 내려오는 계단
      [-1, 1].forEach((s) => [0, 1, 2, 3].forEach((i) => kit.box(0.17, 0.4 - i * 0.09, 0.42, s * (0.98 + i * 0.16), 0.05, 0.2, i % 2 ? trim : '#e6e2d6')));
      // 별관으로 가는 회랑
      [-1, 1].forEach((s) => {
        kit.box(0.6, 0.5, 0.5, s * 1.82, 0.05, -1.05, white);
        rowOf(4, 1.6, 2.04, (x) => kit.tube(0.03, 0.035, 0.46, s * x, 0.05, -0.72, trim, 6));
        kit.box(0.66, 0.07, 0.72, s * 1.82, 0.52, -0.98, trim);
        massOf(kit, { w: 0.62, d: 1.2, h: 0.75, x: s * 2.28, z: -0.95, wall: white, trim, cols: 2, ends: 3, rows: 1, win: [0.16, 0.36] });
      });
      sprayOf(kit, 0, 1.45, 0.5, '#e6e2d6');
      around(16, (a, i) => kit.ball(0.07, cos(a) * 0.74, 0.12, 1.45 + sin(a) * 0.74, i % 2 ? '#c8443a' : '#f3efe4', 5));
      // 장미 뜰과 큰 목련
      [-1, 1].forEach((s) => {
        treeOf(kit, s * 1.35, 0.02, 1.35, '#3f7a42');
        hedgeOf(kit, 0.9, 0.12, s * 1.95, 0.35, 0.14);
        rowOf(5, 1.6, 2.3, (x, i) => kit.ball(0.065, s * x, 0.16, 0.52, i % 2 ? '#e88a9a' : '#f3efe4', 5));
        treeOf(kit, s * 2.1, 1.45, 1, '#5f9a4a');
      });
      grille(kit, 5, 2.25, { gap: 1.1, post: '#f3f1ea', tip: INKY });
      pairOf(kit, '미국', 0.42, 0.95, { late: true });
    },
  ],
  러시아: [
    // 볼로스트 관청: 통나무로 지은 이층집과 문 앞의 종
    (kit) => {
      const [logs, lace, roof] = [['#a5683c', '#94613c', '#b0744a'], '#f0e2c0', '#4f7f5f'];
      groundsOf(kit, '#8fae6a', '#c4b088');
      kit.box(3, 0.5, 1.8, 0, 0.03, -1, '#8d8f8f');
      kit.within([0, 0, -1], 0, 1, () => {
        logsBy(kit, 2.9, 1.7, 7, 0.5, logs, 0.115);
        gable(kit, 3.4, 2.4, 1.15, 1.98, roof, lace, [2.8, 1.6, 1.9]);
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach((i) => [-1, 1].forEach((s) => kit.tube(0.001, 0.07, 0.14, -1.6 + i * 0.32, 1.76, s * 1.18, lace, 4)));
      });
      [-0.95, 0, 0.95].forEach((x) => kit.within([x, 1, -0.12], 0, 1, () => {
        paneOf(kit, 0, 0, 0, 0.32, 0.42, lace);
        peakOn(kit, 0.52, 0.18, 0.1, 0, 0.5, 0.02, '#3f7fc4', lace);
        [-1, 1].forEach((s) => kit.box(0.12, 0.44, 0.04, s * 0.27, -0.02, 0.01, '#3f7fc4'));
        kit.box(0.5, 0.06, 0.1, 0, -0.1, 0.02, lace);
      }));
      // 지붕을 얹은 바깥 계단
      kit.within([1.85, 0, -0.6], 0, 1, () => {
        kit.box(0.7, 0.5, 0.7, 0, 0.03, -0.4, logs[1]);
        stairOf(kit, 0.6, 4, 0.125, 0.18, 0, 0.03, -0.05, '#b98a5c');
        [[-0.3, 0.6, 0.03], [0.3, 0.6, 0.03], [-0.3, -0.7, 0.5], [0.3, -0.7, 0.5]].forEach(([x, z, y]) => kit.spun([[0.05, 0], [0.08, 0.3], [0.04, 0.55], [0.07, 0.9], [0.05, 1.7 - y]], x, y, z, lace, 7, 9));
        kit.within([0, 0, -0.05], PI / 2, 1, () => gable(kit, 1.7, 0.95, 0.4, 1.72, roof, lace, [1.4, 0.5, 1.7]));
      });
      // 종과 장작더미
      [-0.35, 0.35].forEach((x) => kit.box(0.08, 1.3, 0.08, -1.75 + x, 0.03, 0.7, '#6b4c34'));
      kit.box(0.95, 0.08, 0.12, -1.75, 1.3, 0.7, '#6b4c34');
      kit.within([-1.75, 0, 0.7], 0, 1, () => gable(kit, 1.15, 0.5, 0.22, 1.4, roof, lace, [0.8, 0.1, 1.38]));
      kit.spun([[0.2, 0], [0.16, 0.12], [0.11, 0.28], [0.03, 0.34]], -1.75, 0.92, 0.7, '#c98a3a', 11, 7);
      for (let i = 0; i < 3; i += 1) for (let j = 0; j < 4 - i; j += 1) kit.add(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 7).rotateX(PI / 2), logs[(i + j) % 3], 1.3 + j * 0.19 + i * 0.095, 0.13 + i * 0.16, 1.1);
      ensignOf(kit, '러시아', -0.75, 0.05, 0.85, { high: 1.9, k: 0.9 });
      [[-2.15, -1.4], [2.2, 1.5]].forEach(([x, z]) => {
        kit.tube(0.05, 0.07, 1.3, x, 0, z, (a, y) => (Math.floor(y * 12) % 3 ? '#f0ece2' : '#3a3a3a'), 7);
        kit.ball(0.34, x, 1.4, z, '#8fb85a', 8);
        kit.ball(0.24, x + 0.16, 1.15, z, '#7fa84e', 7);
      });
      guardOf(kit, '러시아', 0.35, 0.95);
    },
    // 시 두마: 붉은 벽돌에 뾰족지붕과 코코슈니크 박공
    (kit) => {
      const [brick, white, roof] = ['#a8432e', '#f3ead8', '#5f6a74'];
      groundsOf(kit, '#b5afa2', '#cbc4b4', { wide: 1.2 });
      massOf(kit, { w: 4.2, d: 1.6, h: 1.7, z: -1.1, wall: brick, trim: white, cols: 9, ends: 3, rows: 2, arch: true, win: [0.2, 0.4], pier: brick, foot: '#8d8f8f', skip: 0.5 });
      kit.within([0, 0, -1.1], 0, 1, () => hipBy(kit, 4.4, 1.8, 0.62, 3.2, 1.82, roof, white));
      // 처마를 따라 늘어선 둥근 박공
      rowOf(9, -1.85, 1.85, (x) => {
        kit.add(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 12, 1, false, PI / 2, PI).rotateX(PI / 2), white, x, 1.8, -0.26);
        kit.add(new THREE.CylinderGeometry(0.14, 0.14, 0.11, 12, 1, false, PI / 2, PI).rotateX(PI / 2), brick, x, 1.8, -0.25);
      });
      // 뾰족지붕을 인 탑들
      const tent = (x, z, w, h, high) => {
        kit.box(w, h, w, x, 0.05, z, brick);
        [0.5, 0.98].forEach((k) => kit.box(w + 0.08, 0.07, w + 0.08, x, 0.05 + h * k - 0.05, z, white));
        around(4, (a) => paneOf(kit, x + sin(a) * (w / 2), h * 0.62, z + cos(a) * (w / 2), w * 0.3, 0.36, white, { arch: true, turn: a }));
        block(kit, w + 0.06, 0.02, high, x, 0.05 + h, z, (a, y) => (Math.floor(y * 9) % 2 ? roof : toneOf(roof, 0.07)));
        kit.ball(0.05, x, h + high + 0.06, z, GOLD, 6);
        kit.tube(0.006, 0.016, 0.24, x, h + high + 0.08, z, GOLD, 5);
      };
      tent(-1.9, -0.45, 0.62, 2.05, 1.05);
      tent(1.9, -0.45, 0.62, 2.05, 1.05);
      tent(0, -0.35, 0.95, 2.3, 1.35);
      kit.within([0, 0.05, 0.14], 0, 1, () => {
        kit.archWall(0.84, 1.1, 0.24, 0.42, 0.86, brick, '#4a3426', 0, 0, 0);
        kit.box(0.94, 0.08, 0.32, 0, 1.08, 0.12, white);
        [-0.36, 0.36].forEach((x) => kit.spun([[0.06, 0], [0.09, 0.25], [0.05, 0.5], [0.08, 0.8], [0.06, 1.05]], x, 0, 0.27, white, 8, 9));
      });
      stairOf(kit, 1, 2, 0.06, 0.13, 0, 0.03, 0.4, '#c4c1b8');
      [-1, 1].forEach((s) => {
        ensignOf(kit, '러시아', s * 0.85, 0.05, 0.75, { high: 1.8, k: 0.8 });
        postLamp(kit, s * 0.75, 1.6, 1);
        kit.tube(0.03, 0.05, 0.4, s * 1.75, 0, 1.2, '#6b4c34', 6);
        [[0.3, 0.42], [0.7, 0.32], [1.05, 0.2]].forEach(([y, r]) => kit.tube(0.02, r, 0.46, s * 1.75, y, 1.2, '#3f6f4c', 9));
      });
      pairOf(kit, '러시아', 0.55, 1.05);
    },
    // 총독 관저: 붉은 벽에 흰 기둥
    (kit) => {
      const [red, white] = ['#a8362c', '#f7f1e4'];
      groundsOf(kit, '#bdb7aa', '#d3ccba', { wide: 1.4 });
      massOf(kit, { w: 4.4, d: 1.7, h: 2.3, z: -1.1, wall: red, trim: white, cols: 11, ends: 3, rows: 4, win: [0.17, 0.27], foot: '#c4bfb2', skip: 0.5 });
      kit.box(4.46, 0.12, 1.76, 0, 1.1, -1.1, white);
      kit.within([0, 0, -1.1], 0, 1, () => hipBy(kit, 4.6, 1.9, 0.4, 3.4, 2.42, '#5f7a68', white));
      kit.box(1.9, 2.4, 0.3, 0, 0.05, -0.2, red);
      rowOf(5, -0.72, 0.72, (x) => { if (x) paneOf(kit, x, 0.35, -0.05, 0.2, 0.36, white); });
      rowOf(5, -0.72, 0.72, (x) => [1.34, 1.9].forEach((y) => paneOf(kit, x, y, -0.05, 0.18, 0.3, white)));
      rowOf(6, -0.88, 0.88, (x) => kit.tube(0.055, 0.065, 1.16, x, 1.24, 0.04, white, 8));
      kit.box(2.1, 0.14, 0.4, 0, 2.38, -0.12, white);
      kit.box(2.1, 0.1, 0.4, 0, 1.15, -0.08, white);
      peakOn(kit, 2.1, 0.44, 0.44, 0, 2.52, -0.12, red, white);
      around(5, (a) => kit.beam([0, 2.72, 0.11], [sin(a) * 0.12, 2.72 + cos(a) * 0.12, 0.11], 0.04, GOLD));
      doorBy(kit, 0, 0.05, 0, 0.5, 0.8, '#4a3426', white);
      kit.box(0.84, 0.06, 0.4, 0, 1, 0.12, GOLD);
      ensignOf(kit, '러시아', 0, 2.92, -0.2, { high: 0.95, k: 0.95 });
      // 눈 쌓인 화단과 전나무, 썰매 마차
      [-1, 1].forEach((s) => {
        [[1.35, 0.6], [2.05, 0.8]].forEach(([x, z], i) => {
          kit.tube(0.03, 0.05, 0.3, s * x, 0, z, '#6b4c34', 6);
          [[0.24, 0.36], [0.56, 0.28], [0.86, 0.18]].forEach(([y, r]) => kit.tube(0.02, r, 0.42, s * x, y, z, i ? '#4a7a5a' : '#3f6f4c', 9));
        });
        postLamp(kit, s * 0.85, 1.3, 1);
      });
      kit.within([1.35, 0.05, 1.75], -1.2, 1, () => {
        kit.box(0.42, 0.24, 0.7, 0, 0.14, 0, '#8a2f2a');
        kit.box(0.42, 0.26, 0.08, 0, 0.34, -0.3, '#8a2f2a');
        [-0.19, 0.19].forEach((x) => {
          kit.box(0.04, 0.04, 0.95, x, 0, 0.05, GOLD);
          kit.beam([x, 0.02, 0.5], [x, 0.26, 0.66], 0.04, GOLD);
        });
      });
      pairOf(kit, '러시아', 0.6, 0.8);
    },
    // 크렘린: 제비꼬리 성벽과 붉은 별을 단 탑, 그 뒤의 노란 궁전
    (kit) => {
      const [brick, white, wall, green] = ['#a8432e', '#f3ead8', '#f0d9a0', '#4f8f6a'];
      groundsOf(kit, '#a9a79e');
      kit.box(4.7, 0.3, 1.9, 0, 0.03, -1.2, '#c9c4b6');
      // 궁전
      massOf(kit, { w: 3.8, d: 1.35, h: 1.75, y: 0.3, z: -1.35, wall, trim: white, cols: 11, ends: 3, rows: 3, arch: true, win: [0.15, 0.27], pier: white, foot: '#cfc4a4' });
      kit.within([0, 0, -1.35], 0, 1, () => hipBy(kit, 4, 1.55, 0.36, 2.9, 2.12, green, white));
      kit.box(1.2, 0.5, 1.2, 0, 2.05, -1.35, wall);
      rowOf(3, -0.36, 0.36, (x) => kit.add(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 12, 1, false, PI / 2, PI).rotateX(PI / 2), white, x, 2.54, -0.74));
      taperOf(kit, 1.2, 1.2, 0.55, 0.55, 0.52, 0, 2.54, -1.35, GOLD);
      ensignOf(kit, '러시아', 0, 3.05, -1.35, { high: 1.05, k: 1.1 });
      // 성벽
      const run = (wide, x, z, turn) => kit.within([x, 0.05, z], turn, 1, () => {
        kit.box(wide, 0.85, 0.24, 0, 0, 0, brick);
        kit.box(wide, 0.05, 0.3, 0, 0.62, 0, white);
        const n = Math.round(wide / 0.24);
        for (let i = 0; i < n; i += 1) {
          const at = ((i + 0.5) / n - 0.5) * wide;
          kit.box(0.14, 0.16, 0.12, at, 0.85, 0.05, brick);
          [-0.05, 0.05].forEach((a) => kit.box(0.045, 0.09, 0.12, at + a, 1.01, 0.05, brick));
        }
      });
      run(2.7, 1.1, 1.35, 0);
      run(0.85, -2.05, 1.35, 0);
      run(2.4, 2.45, 0.15, PI / 2);
      run(2.4, -2.45, 0.15, -PI / 2);
      // 시계와 별이 있는 탑
      kit.within([-0.95, 0.03, 1.35], 0, 1, () => {
        kit.box(1, 1.9, 0.9, 0, 0, 0, brick);
        [0.95, 1.86].forEach((y) => kit.box(1.08, 0.09, 0.98, 0, y, 0, white));
        [-0.44, 0.44].forEach((x) => [-0.4, 0.4].forEach((z) => kit.tube(0.001, 0.08, 0.34, x, 1.95, z, white, 4, PI / 4)));
        [0, PI].forEach((a) => kit.within([0, 0, 0], a, 1, () => {
          kit.archWall(0.62, 1, 0.08, 0.42, 0.82, white, '#3a2f28', 0, 0, 0.43);
          rowOf(4, -0.33, 0.33, (x) => kit.box(0.05, 0.62, 0.04, x, 1.12, 0.46, white));
        }));
        kit.box(0.7, 0.85, 0.7, 0, 1.95, 0, brick);
        around(4, (a) => kit.within([0, 2.42, 0], a, 1, () => {
          kit.add(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 18).rotateX(PI / 2), GOLD, 0, 0, 0.36);
          kit.add(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 18).rotateX(PI / 2), '#22262e', 0, 0, 0.365);
          kit.beam([0, 0, 0.4], [0, 0.18, 0.4], 0.03, GOLD);
          kit.beam([0, 0, 0.4], [0.12, 0.05, 0.4], 0.03, GOLD);
        }));
        kit.box(0.78, 0.08, 0.78, 0, 2.78, 0, white);
        [[0.46, 0.3], [0.32, 0.22]].forEach(([w, h], i) => around(4, (a) => paneOf(kit, sin(a) * (w / 2), 2.9 + i * 0.32, cos(a) * (w / 2), w * 0.4, h * 0.6, white, { turn: a })));
        kit.box(0.46, 0.34, 0.46, 0, 2.84, 0, brick);
        kit.tube(0.02, 0.33, 0.95, 0, 3.18, 0, green, 8, PI / 8);
        kit.tube(0.02, 0.03, 0.12, 0, 4.1, 0, GOLD, 6);
        around(5, (a) => kit.beam([0, 4.32, 0], [sin(a) * 0.17, 4.32 + cos(a) * 0.17, 0], 0.07, '#e0342c'));
        kit.ball(0.07, 0, 4.32, 0, LAMP, 6);
      });
      [[0.55, 2.05], [1.4, 2.05], [2.1, 2]].forEach(([x, z]) => {
        kit.tube(0.03, 0.05, 0.3, x, 0, z, '#6b4c34', 6);
        [[0.22, 0.3], [0.5, 0.24], [0.76, 0.16]].forEach(([y, r]) => kit.tube(0.02, r, 0.38, x, y, z, '#4a7a6a', 9));
      });
      guardOf(kit, '러시아', -1.4, 2.05, { late: true });
      guardOf(kit, '러시아', -0.5, 2.05, { late: true });
      [-1, 1].forEach((s) => bushOf(kit, s * 1.6, 0.4, 0.2));
    },
  ],
  영국: [
    // 보 스트리트 경찰서: 파란 등이 달린 돌집
    (kit) => {
      const [stone, white, brick] = ['#cfc6b2', '#f3efe4', '#a5624a'];
      groundsOf(kit, '#a9a79e', '#c4c1b8');
      massOf(kit, { w: 2.7, d: 1.6, h: 2, z: -1, wall: brick, trim: white, cols: 4, ends: 2, rows: 2, win: [0.28, 0.46], skip: 0.4 });
      kit.box(2.76, 0.98, 1.66, 0, 0.05, -1, stone);
      [-0.95, 0.95].forEach((x) => paneOf(kit, x, 0.36, -0.16, 0.36, 0.42, white, { arch: true }));
      kit.within([0, 0.05, -0.16], 0, 1, () => {
        kit.archWall(0.86, 1.02, 0.2, 0.48, 0.8, stone, '#26304a', 0, 0, 0);
        kit.box(0.96, 0.09, 0.3, 0, 1, 0.1, white);
      });
      kit.within([0, 0, -1], 0, 1, () => {
        hipBy(kit, 2.95, 1.85, 0.5, 1.5, 2.1, '#5f6670', white);
        [-1.1, 1.1].forEach((x) => {
          kit.box(0.34, 0.62, 0.42, x, 2.15, 0, brick);
          [-0.1, 0.1].forEach((z) => kit.tube(0.06, 0.07, 0.16, x, 2.77, z, '#c97b4a', 7));
        });
      });
      // 파란 등
      kit.beam([0, 1.32, 0.02], [0, 1.4, 0.36], 0.04, INKY);
      kit.box(0.24, 0.3, 0.24, 0, 1.02, 0.4, '#3f6fd0');
      kit.box(0.14, 0.2, 0.26, 0, 1.07, 0.4, '#a8c4f8');
      kit.tube(0.02, 0.2, 0.12, 0, 1.32, 0.4, INKY, 4, PI / 4);
      stairOf(kit, 0.9, 2, 0.06, 0.12, 0, 0.03, 0.04, '#d3cfc3');
      [-1, 1].forEach((s) => {
        rowOf(6, 0.62, 1.35, (x) => {
          kit.box(0.025, 0.5, 0.025, s * x, 0.05, 0.3, INKY);
          kit.tube(0.001, 0.03, 0.08, s * x, 0.55, 0.3, INKY, 4);
        });
        kit.box(0.78, 0.03, 0.03, s * 0.98, 0.45, 0.3, INKY);
        postLamp(kit, s * 1.75, 0.9, 1);
      });
      // 호송 마차
      kit.within([1.3, 0, 1.5], -1.1, 1, () => {
        kit.box(0.5, 0.56, 0.86, 0, 0.26, 0, '#26304a');
        kit.box(0.2, 0.18, 0.88, 0, 0.55, 0, '#e8e2d2');
        [[-0.28, 0.3], [0.28, 0.3], [-0.28, -0.28], [0.28, -0.28]].forEach(([x, z]) => kit.add(new THREE.TorusGeometry(0.17, 0.025, 5, 12).rotateY(PI / 2), INKY, x, 0.2, z));
      });
      guardOf(kit, '영국', -0.62, 0.8);
      guardOf(kit, '영국', -1.3, 1.6);
      treeOf(kit, -2, -0.9, 1.1, '#5f8f4a');
    },
    // 길드홀: 아래는 트인 장터, 위는 검은 나무 뼈대의 흰 방
    (kit) => {
      const [wall, beam, tile] = ['#f4eee0', '#2f2a28', '#8c4a36'];
      groundsOf(kit, '#a9a79e', '#c4c1b8', { wide: 1.2 });
      kit.box(3.6, 0.14, 2, 0, 0.03, -0.8, '#b9b4a8');
      rowOf(5, -1.55, 1.55, (x) => [-1.6, 0].forEach((z) => {
        kit.tube(0.085, 0.1, 0.92, x, 0.15, z, '#cfc6b2', 8);
        kit.box(0.24, 0.1, 0.24, x, 1.02, z, '#cfc6b2');
        [-1, 1].forEach((s) => kit.beam([x, 0.8, z], [x + s * 0.28, 1.1, z], 0.06, beam));
      }));
      kit.box(1.1, 0.9, 1, -0.9, 0.15, -1.1, '#b9a27a');
      // 위층
      kit.box(3.5, 1.15, 1.95, 0, 1.12, -0.8, wall);
      kit.box(3.62, 0.12, 2.07, 0, 1.08, -0.8, beam);
      [[3.5, 1.95, 0], [3.5, 1.95, PI], [1.95, 3.5, PI / 2], [1.95, 3.5, -PI / 2]].forEach(([wide, deep, turn], k) => kit.within([0, 1.12, -0.8], turn, 1, () => {
        const n = Math.round(wide / 0.5);
        for (let i = 0; i <= n; i += 1) kit.box(0.08, 1.15, 0.05, (i / n - 0.5) * (wide - 0.08), 0, deep / 2, beam);
        [0.34, 1.06].forEach((y) => kit.box(wide, 0.08, 0.05, 0, y, deep / 2, beam));
        for (let i = 0; i < n; i += 1) {
          const at = ((i + 0.5) / n - 0.5) * (wide - 0.08);
          if ((i + k) % 2) kit.beam([at - 0.18, 0.06, deep / 2 + 0.01], [at + 0.18, 0.34, deep / 2 + 0.01], 0.06, beam);
          else kit.beam([at + 0.18, 0.06, deep / 2 + 0.01], [at - 0.18, 0.34, deep / 2 + 0.01], 0.06, beam);
          if (i % 2 === 0 || turn) paneOf(kit, at, 0.5, deep / 2 + 0.01, 0.26, 0.42, beam);
        }
      }));
      kit.within([0, 0, -0.8], 0, 1, () => {
        gable(kit, 3.95, 2.5, 1.05, 2.28, tile, beam, [3.5, 1.9, 2.2]);
        // 종루와 풍향계
        kit.box(0.56, 0.5, 0.56, 0, 3.1, 0, wall);
        [-0.25, 0.25].forEach((x) => [-0.25, 0.25].forEach((z) => kit.box(0.07, 0.62, 0.07, x, 3.1, z, beam)));
        kit.add(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 14).rotateX(PI / 2), PURE, 0, 3.4, 0.29);
        kit.beam([0, 3.4, 0.31], [0, 3.53, 0.31], 0.025, beam);
        kit.beam([0, 3.4, 0.31], [0.08, 3.4, 0.31], 0.025, beam);
        kit.tube(0.02, 0.48, 0.5, 0, 3.7, 0, tile, 4, PI / 4);
        kit.tube(0.01, 0.015, 0.4, 0, 4.15, 0, INKY, 5);
        kit.box(0.24, 0.1, 0.015, 0.06, 4.38, 0, GOLD);
      });
      kit.within([0, 0, 0.35], PI / 2, 1, () => gable(kit, 0.6, 1.2, 0.6, 2.24, tile, beam, [0.5, 0.9, 2.2]));
      // 장터의 좌판과 장인의 간판들
      [[0.35, '#c8443a'], [1.1, '#3f6fae']].forEach(([x, color], i) => {
        kit.box(0.55, 0.36, 0.36, x, 0.15, -0.4, '#a9763f');
        [0, 1, 2, 3].forEach((j) => kit.ball(0.07, x - 0.18 + j * 0.12, 0.56, -0.38, i ? '#e8b94a' : color, 5));
      });
      [-1.5, 1.5].forEach((x, i) => {
        kit.beam([x, 1, 0.24], [x, 1, 0.62], 0.035, INKY);
        kit.box(0.04, 0.32, 0.3, x, 0.64, 0.46, i ? '#23563f' : '#b8332b');
        kit.box(0.05, 0.1, 0.1, x, 0.75, 0.46, GOLD);
      });
      [-1, 1].forEach((s) => {
        kit.tube(0.2, 0.16, 0.28, s * 0.7, 0.05, 1.1, '#8a5c34', 9);
        [0, 1, 2].forEach((i) => kit.ball(0.09, s * 0.7 + (i - 1) * 0.11, 0.38, 1.1, ['#c8443a', '#e8b94a', '#c86aa0'][i], 5));
      });
      guardOf(kit, '영국', 0.5, 1.5);
      ensignOf(kit, '영국', 2, 0.05, 1, { high: 2.1, k: 0.95 });
    },
    // 다우닝가 10번지: 검은 벽돌에 검은 문, 문 앞의 고양이
    (kit) => {
      const [dark, white, stone] = ['#3a3837', '#f3efe4', '#cfc6b2'];
      groundsOf(kit, '#a9a79e', '#bab7ad', { wide: 0.8 });
      massOf(kit, { w: 2.5, d: 1.7, h: 2.35, x: 0.35, z: -1.05, wall: dark, trim: white, cols: 4, ends: 2, rows: 3, win: [0.24, 0.42], skip: 0 });
      massOf(kit, { w: 1.5, d: 1.7, h: 2.1, x: -1.65, z: -1.05, wall: '#8a5a48', trim: white, cols: 2, ends: 2, rows: 3, win: [0.24, 0.4], foot: white });
      massOf(kit, { w: 0.85, d: 1.7, h: 2.15, x: 2.03, z: -1.05, wall: '#d8cfba', trim: white, cols: 1, ends: 2, rows: 3, win: [0.24, 0.4] });
      kit.box(2.56, 0.12, 1.76, 0.35, 0.98, -1.05, stone);
      [[-1.65, 1.5], [0.35, 2.5], [2.03, 0.85]].forEach(([x, w], i) => {
        const y = [2.15, 2.4, 2.2][i];
        taperOf(kit, w, 1.7, w * 0.8, 0.9, 0.42, x, y, -1.05, '#5f6670');
        kit.box(0.26, 0.72, 0.5, x + w * 0.32, y, -1.05, '#a5624a');
        [-0.14, 0.14].forEach((z) => kit.tube(0.05, 0.06, 0.16, x + w * 0.32, y + 0.72, -1.05 + z, '#c97b4a', 7));
      });
      // 문
      kit.within([0.02, 0.05, -0.18], 0, 1, () => {
        kit.box(0.72, 1.12, 0.1, 0, 0, 0, white);
        kit.box(0.46, 0.74, 0.06, 0, 0.06, 0.05, '#17181b');
        [[-0.11, 0.14], [0.11, 0.14], [-0.11, 0.46], [0.11, 0.46]].forEach(([x, y]) => kit.box(0.15, 0.22, 0.02, x, y, 0.09, '#2a2c31'));
        kit.add(new THREE.CylinderGeometry(0.23, 0.23, 0.05, 12, 1, false, PI / 2, PI).rotateX(PI / 2), LAMP, 0, 0.83, 0.05);
        [-0.7, 0, 0.7].forEach((a) => kit.beam([0, 0.83, 0.09], [sin(a) * 0.22, 0.83 + cos(a) * 0.22, 0.09], 0.02, white));
        kit.ball(0.035, 0, 0.36, 0.1, GOLD, 6);
        // 숫자 10
        kit.box(0.02, 0.09, 0.015, -0.04, 0.62, 0.1, white);
        kit.add(new THREE.TorusGeometry(0.036, 0.011, 4, 10).scale(0.8, 1.2, 1), white, 0.035, 0.665, 0.105);
        [-0.32, 0.32].forEach((x) => kit.box(0.09, 1, 0.12, x, 0.05, 0.05, stone));
        kit.box(0.86, 0.09, 0.26, 0, 1.12, 0.1, stone);
        stairOf(kit, 0.7, 2, 0.05, 0.12, 0, -0.02, 0.1, '#d3cfc3');
        // 문 위의 등
        [-0.42, 0.42].forEach((x) => kit.beam([x, 0.05, 0.42], [x * 0.3, 1.34, 0.42], 0.025, INKY));
        kit.box(0.14, 0.18, 0.14, 0, 1.16, 0.42, LAMP);
        kit.tube(0.02, 0.12, 0.08, 0, 1.34, 0.42, INKY, 4, PI / 4);
      });
      [[0.75, 1.55], [-0.75, -0.5]].forEach(([a, b]) => {
        rowOf(7, a, b, (x) => kit.box(0.025, 0.46, 0.025, x, 0.05, 0.22, INKY));
        kit.box(Math.abs(b - a), 0.03, 0.03, (a + b) / 2, 0.42, 0.22, INKY);
      });
      // 고양이
      kit.within([0.45, 0.05, 0.62], -0.5, 1, () => {
        kit.add(new THREE.SphereGeometry(0.13, 9, 7).scale(0.8, 1, 1.15), '#8a7a68', 0, 0.12, 0);
        kit.ball(0.085, 0, 0.3, 0.08, '#8a7a68', 8);
        kit.ball(0.05, 0, 0.27, 0.14, '#f7f3ea', 6);
        kit.ball(0.07, 0, 0.12, 0.1, '#f7f3ea', 6);
        [-0.045, 0.045].forEach((x) => kit.tube(0.001, 0.03, 0.06, x, 0.36, 0.07, '#8a7a68', 4));
        kit.beam([0.05, 0.04, -0.12], [0.22, 0.05, -0.04], 0.045, '#8a7a68');
      });
      guardOf(kit, '영국', -0.5, 0.6);
      // 기자들의 연단과 까만 차
      kit.box(0.34, 0.6, 0.24, 0.05, 0.05, 1.5, '#7a4d2b');
      kit.box(0.4, 0.04, 0.3, 0.05, 0.64, 1.48, '#5f3a20');
      kit.beam([0.05, 0.66, 1.48], [0.05, 0.84, 1.4], 0.02, INKY);
      kit.within([1.65, 0.05, 1.1], PI / 2, 1, () => {
        kit.box(0.5, 0.22, 1.15, 0, 0.12, 0, '#1f2229');
        kit.box(0.42, 0.2, 0.6, 0, 0.33, -0.05, '#7f93a4');
        kit.box(0.4, 0.03, 0.56, 0, 0.52, -0.05, '#1f2229');
        [[-0.24, 0.36], [0.24, 0.36], [-0.24, -0.36], [0.24, -0.36]].forEach(([x, z]) => kit.add(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 10).rotateZ(PI / 2), '#26282c', x, 0.13, z));
        [-0.16, 0.16].forEach((x) => kit.box(0.09, 0.07, 0.03, x, 0.2, 0.58, LAMP));
      });
      ensignOf(kit, '영국', 0.35, 2.8, -0.75, { high: 0.95, k: 0.95 });
      postLamp(kit, -1.6, 0.75, 1);
    },
    // 버킹엄 궁전: 발코니가 있는 긴 앞면과 금빛 여신이 선 기념비
    (kit) => {
      const [stone, pale, gold] = ['#d9d0bc', '#ece5d4', '#d8a83a'];
      groundsOf(kit, '#c8a08a');
      massOf(kit, { w: 4.8, d: 1.4, h: 1.85, z: -1.4, wall: stone, trim: pale, cols: 15, ends: 3, rows: 3, win: [0.14, 0.26], pier: pale, foot: '#b9b09c', skip: 0.3 });
      railOf(kit, 4.8, 1.4, 0.18, 0, 1.94, -1.4, pale, 0.18);
      [-1, 1].forEach((s) => {
        massOf(kit, { w: 0.85, d: 1.6, h: 1.95, x: s * 1.98, z: -1.38, wall: stone, trim: pale, cols: 2, ends: 3, rows: 3, win: [0.16, 0.28] });
        rowOf(4, -0.36, 0.36, (x) => kit.tube(0.04, 0.05, 1.24, s * 1.98 + x, 0.72, -0.54, pale, 7));
        peakOn(kit, 1, 0.3, 1.7, s * 1.98, 2.04, -1.38, stone, pale);
      });
      massOf(kit, { w: 1.4, d: 1.65, h: 2, z: -1.36, wall: stone, trim: pale, cols: 3, ends: 3, rows: 3, win: [0.2, 0.3], skip: 0.7 });
      rowOf(5, -0.6, 0.6, (x) => { if (x) kit.tube(0.045, 0.055, 1.24, x, 0.76, -0.48, pale, 7); });
      peakOn(kit, 1.56, 0.42, 1.75, 0, 2.08, -1.36, stone, pale);
      kit.ball(0.1, 0, 2.24, -0.48, gold, 7);
      [-0.42, 0, 0.42].forEach((x) => kit.archWall(0.34, 0.66, 0.1, 0.24, 0.54, pale, '#4a4034', x, 0.05, -0.54));
      kit.box(1.24, 0.07, 0.34, 0, 0.72, -0.38, pale); // 손 흔드는 발코니
      railOf(kit, 1.2, 0.3, 0.16, 0, 0.78, -0.38, pale, 0.1);
      ['#e88ab0', '#3f6fae'].forEach((color, i) => kit.within([i ? 0.14 : -0.14, 0.79, -0.42], 0, 0.62, () => dollOf(kit, 0, 0, 0, color, color)));
      ensignOf(kit, '영국', 0, 2.5, -1.36, { high: 1.1, k: 1.15 });
      grille(kit, 5.1, 0.72, { gap: 1.2, h: 0.8, post: '#d9d0bc' });
      // 빅토리아 기념비
      kit.within([0, 0.05, 1.72], 0, 1, () => {
        [[0.85, 0.08], [0.68, 0.16], [0.5, 0.24]].forEach(([r, h], i) => kit.tube(r, r + 0.02, h, 0, 0, 0, i % 2 ? '#e4ddcc' : '#f1ece0', 22));
        kit.box(0.42, 0.75, 0.42, 0, 0.2, 0, '#f1ece0');
        kit.spun([[0.17, 0], [0.14, 0.16], [0.08, 0.32], [0.001, 0.42]], 0, 0.42, 0.24, '#e4ddcc', 9, 7);
        kit.tube(0.1, 0.16, 0.4, 0, 0.95, 0, '#f1ece0', 9);
        kit.spun([[0.11, 0], [0.07, 0.2], [0.09, 0.32], [0.04, 0.42]], 0, 1.35, 0, gold, 8, 8);
        kit.ball(0.05, 0, 1.82, 0, gold, 7);
        [-1, 1].forEach((s) => kit.beam([s * 0.05, 1.66, -0.02], [s * 0.3, 1.94, -0.08], 0.075, gold));
      });
      [-1, 1].forEach((s) => {
        kit.tube(0.6, 0.6, 0.04, s * 1.85, 0.04, 1.65, '#5f9a4a', 16);
        around(14, (a) => kit.ball(0.075, s * 1.85 + cos(a) * 0.46, 0.12, 1.65 + sin(a) * 0.46, '#d8302a', 5));
        kit.box(0.24, 0.62, 0.26, s * 0.95, 0.05, 0.12, '#4a5360');
        block(kit, 0.32, 0.04, 0.18, s * 0.95, 0.67, 0.12, '#3a4048');
      });
      pairOf(kit, '영국', 0.95, 0.32, { late: true });
      pairOf(kit, '영국', 0.42, 0.95, { late: true });
    },
  ],
  이탈리아: [
    // 카라비니에리 초소: 황토색 벽과 기와, 덩굴이 기어오르는 시골 초소
    (kit) => {
      const [wall, white, tile, stone] = ['#e0a860', '#f3e8d2', '#c0643c', '#b9ad98'];
      groundsOf(kit, '#c8b890', '#dccfae');
      massOf(kit, { w: 2.9, d: 1.6, h: 1.95, z: -1.05, wall, trim: white, cols: 4, ends: 2, rows: 2, win: [0.24, 0.38], foot: stone, skip: 0.8 });
      kit.within([0, 0, -1.05], 0, 1, () => hipBy(kit, 3.25, 1.95, 0.48, 1.6, 2.06, tile, white, toneOf(tile, 0.06), 15));
      rowOf(4, -1, 1, (x, i) => {
        if (i < 3) kit.archWall(0.67, 0.98, 0.14, 0.46, 0.8, wall, '#6b4c34', x + 0.333, 0.05, 0.2);
      });
      kit.box(2.1, 0.08, 0.7, 0, 1.02, 0.02, white);
      doorBy(kit, 0, 0.05, -0.2, 0.42, 0.72, '#3f5f48', white);
      [-1, 1].forEach((s) => [-1.09, -0.36, 0.36, 1.09].forEach((x) => kit.box(0.1, 0.4, 0.03, x + s * 0.21, 1.28, -0.2, '#3f6f4c')));
      plaqueOf(kit, 0, 1.12, 0.38, 0.9, 0.16, '#26386a', '#f3efe4', 6);
      // 벽을 타는 덩굴
      for (let i = 0; i < 26; i += 1) {
        const [a, b] = [scatter(i * 3.1), scatter(i * 7.7)];
        kit.ball(0.09 + a * 0.05, -1.42 + a * 0.36, 0.1 + b * 1.7, -0.22, i % 5 ? toneOf('#4f8f4a', (a - 0.5) * 0.12) : '#c86aa0', 5);
      }
      cypressOf(kit, 1.95, -0.8, 1.9);
      cypressOf(kit, 2.2, -0.2, 1.5);
      ensignOf(kit, '이탈리아', -1.75, 0.05, 0.7, { high: 2, k: 0.95 });
      kit.within([1.4, 0, 1.2], -0.7, 1, () => standBeast(kit, 'bay', [0, 0], 0));
      potBy(kit, -1.05, 0.65, 1, '#b8653c', 0.05);
      potBy(kit, 1.05, 0.55, 1, '#b8653c', 0.05);
      [-1.05, 1.05].forEach((x, i) => kit.ball(0.17, x, 0.66, i ? 0.55 : 0.65, '#c8443a', 7));
      pairOf(kit, '이탈리아', 0.42, 0.85);
    },
    // 팔라초 코무날레: 총안을 두른 벽돌 궁전과 하늘을 찌르는 종탑
    (kit) => {
      const [brick, stone] = ['#b8674a', '#d8cbb4'];
      groundsOf(kit, '#c07a5a', '#d8cbb4', { wide: 0.5 });
      rowOf(5, -2, 2, (x) => kit.box(0.04, 0.015, 2, x, 0.05, 1.1, stone));
      const battle = (w, d, x, y, z) => {
        kit.box(w + 0.12, 0.1, d + 0.12, x, y, z, stone);
        [[w, d, 0], [w, d, PI], [d, w, PI / 2], [d, w, -PI / 2]].forEach(([wide, deep, turn]) => kit.within([x, y + 0.1, z], turn, 1, () => {
          const n = Math.max(Math.round(wide / 0.24), 3);
          for (let i = 0; i < n; i += 1) kit.box(0.13, 0.2, 0.1, ((i + 0.5) / n - 0.5) * wide, 0, deep / 2, brick);
        }));
      };
      massOf(kit, { w: 4, d: 1.5, h: 1.75, z: -1.2, wall: brick, trim: stone, cols: 8, ends: 2, rows: 2, arch: true, win: [0.24, 0.4], foot: stone, skip: 0, eave: 0 });
      kit.box(4.06, 0.62, 1.56, 0, 0.05, -1.2, stone);
      rowOf(6, -1.7, 1.7, (x) => kit.archWall(0.5, 0.78, 0.07, 0.34, 0.66, stone, x > 1.6 ? '#4a3426' : '#5f4129', x, 0.05, -0.43));
      massOf(kit, { w: 1.7, d: 1.6, h: 2.5, z: -1.2, wall: brick, trim: stone, cols: 3, ends: 1, rows: 3, arch: true, win: [0.24, 0.4], skip: 9, eave: 0 });
      battle(4, 1.5, 0, 1.8, -1.2);
      battle(1.7, 1.6, 0, 2.55, -1.2);
      kit.tube(0.2, 0.2, 0.04, 0, 0, 0, stone, 3);
      kit.within([0, 2.16, -0.38], 0, 1, () => {
        kit.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16).rotateX(PI / 2), '#3f6fae', 0, 0, 0);
        around(8, (a) => kit.beam([0, 0, 0.03], [cos(a) * 0.15, sin(a) * 0.15, 0.03], 0.025, GOLD));
      });
      // 종탑
      kit.within([-1.65, 0.05, -0.85], 0, 1, () => {
        kit.box(0.56, 4, 0.56, 0, 0, 0, brick);
        [1.1, 2, 2.9].forEach((y) => paneOf(kit, 0, y, 0.28, 0.09, 0.24, stone));
        kit.within([0, 2.5, 0.3], 0, 1, () => {
          kit.add(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 18).rotateX(PI / 2), PURE, 0, 0, 0);
          kit.beam([0, 0, 0.03], [0, 0.17, 0.03], 0.03, INKY);
          kit.beam([0, 0, 0.03], [0.1, -0.06, 0.03], 0.03, INKY);
        });
        taperOf(kit, 0.56, 0.56, 0.86, 0.86, 0.26, 0, 3.98, 0, stone);
        kit.box(0.86, 0.5, 0.86, 0, 4.22, 0, stone);
        around(4, (a) => paneOf(kit, sin(a) * 0.43, 4.28, cos(a) * 0.43, 0.24, 0.24, stone, { arch: true, turn: a, glass: '#4a3f38' }));
        rowOf(4, -0.36, 0.36, (x) => [-0.38, 0.38].forEach((z) => kit.box(0.13, 0.16, 0.1, x, 4.72, z, stone)));
        [-0.38, 0.38].forEach((x) => kit.box(0.1, 0.16, 0.13, x, 4.72, 0, stone));
        [-0.24, 0.24].forEach((x) => kit.box(0.05, 0.46, 0.05, x, 4.7, 0, INKY));
        kit.box(0.56, 0.05, 0.06, 0, 5.14, 0, INKY);
        kit.spun([[0.17, 0], [0.14, 0.1], [0.09, 0.24], [0.02, 0.3]], 0, 4.82, 0, '#c98a3a', 10, 7);
      });
      // 조개 모양 광장의 분수와 비둘기
      kit.box(1.1, 0.3, 0.12, 1.35, 0.05, 1.2, WHITE);
      [-0.55, 0.55].forEach((x) => kit.box(0.12, 0.3, 0.6, 1.35 + x, 0.05, 1.45, WHITE));
      kit.box(1.1, 0.16, 0.6, 1.35, 0.05, 1.5, WHITE);
      kit.box(0.94, 0.02, 0.48, 1.35, 0.2, 1.5, '#7fc0dc');
      [[-0.2, 1.7], [-0.55, 1.4], [0.35, 1.9], [-1, 1.95]].forEach(([x, z]) => {
        kit.ball(0.06, x, 0.12, z, '#9aa3ad', 6);
        kit.ball(0.035, x + 0.05, 0.19, z + 0.02, '#6f7a86', 5);
      });
      ensignOf(kit, '이탈리아', 0.95, 0.05, 0, { high: 2.2, k: 0.9 });
      pairOf(kit, '이탈리아', 0.4, 0.05);
    },
    // 키지 궁전: 층층이 창이 난 살구빛 궁전과 이야기를 감아 새긴 원기둥
    (kit) => {
      const [wall, stone] = ['#e2b48a', '#f1e6d2'];
      groundsOf(kit, '#b5afa2', '#cbc4b4', { wide: 1 });
      massOf(kit, { w: 4, d: 1.8, h: 2.75, z: -1.2, wall, trim: stone, cols: 9, ends: 4, rows: 4, win: [0.19, 0.32], foot: stone, skip: 0.36 });
      [[-2, 1], [2, 1]].forEach(([x]) => rowOf(11, 0.1, 2.6, (y, i) => kit.box(i % 2 ? 0.2 : 0.3, 0.2, 0.12, x * 0.965, y, -0.31, stone)));
      kit.within([0, 0, -1.2], 0, 1, () => {
        hipBy(kit, 4.2, 2, 0.3, 3, 2.86, '#b06a4a', stone);
        kit.box(3, 0.44, 1.2, 0, 2.86, 0, wall);
        rowOf(6, -1.2, 1.2, (x) => paneOf(kit, x, 2.96, 0.6, 0.18, 0.2, stone));
        hipBy(kit, 3.2, 1.4, 0.26, 2.2, 3.36, '#b06a4a', stone);
      });
      kit.within([0, 0.05, -0.28], 0, 1, () => {
        kit.archWall(0.86, 1.02, 0.16, 0.5, 0.84, stone, '#4a3426', 0, 0, 0);
        [-0.36, 0.36].forEach((x) => kit.tube(0.06, 0.07, 0.96, x, 0, 0.2, stone, 8));
        kit.box(1, 0.1, 0.36, 0, 1, 0.12, stone);
        railOf(kit, 0.94, 0.28, 0.2, 0, 1.1, 0.14, stone, 0.12);
      });
      // 옥상의 시계와 종
      kit.within([1.55, 2.75, -0.4], 0, 1, () => {
        kit.box(0.5, 0.52, 0.18, 0, 0.1, 0, stone);
        kit.add(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 16).rotateX(PI / 2), PURE, 0, 0.36, 0.1);
        kit.beam([0, 0.36, 0.13], [0, 0.49, 0.13], 0.025, INKY);
        kit.beam([0, 0.36, 0.13], [0.09, 0.32, 0.13], 0.025, INKY);
        peakOn(kit, 0.6, 0.2, 0.22, 0, 0.62, 0, stone, '#b06a4a');
      });
      ensignOf(kit, '이탈리아', 0.3, 1.3, 0.02, { high: 0.9, k: 0.8 });
      // 마르쿠스 아우렐리우스의 기둥: 감아 오르는 이야기
      kit.within([-1.6, 0.05, 1.25], 0, 1, () => {
        kit.box(0.72, 0.5, 0.72, 0, 0, 0, '#d8cfba');
        kit.box(0.82, 0.08, 0.82, 0, 0.5, 0, WHITE);
        kit.tube(0.21, 0.24, 2.7, 0, 0.58, 0, swirl('#efe6d2', '#cfc2a6', 1, 3), 18);
        kit.tube(0.32, 0.22, 0.12, 0, 3.26, 0, WHITE, 14);
        kit.box(0.5, 0.06, 0.5, 0, 3.38, 0, WHITE);
        kit.tube(0.12, 0.14, 0.16, 0, 3.44, 0, WHITE, 9);
        kit.tube(0.05, 0.08, 0.3, 0, 3.6, 0, '#8a7a5a', 7);
        kit.ball(0.05, 0, 3.94, 0, '#8a7a5a', 6);
      });
      sprayOf(kit, 1.4, 1.35, 0.5);
      [-0.75, 0.75].forEach((x) => postLamp(kit, x, 0.7, 1));
      pairOf(kit, '이탈리아', 0.42, 0.42);
    },
    // 퀴리날레 궁전: 노란 긴 궁전과 시계 종루, 말을 부리는 두 거인의 분수
    (kit) => {
      const [wall, stone, tile] = ['#e8c07a', '#f3ead8', '#b06a4a'];
      groundsOf(kit, '#bdb7aa', '#d3ccba', { wide: 1.2 });
      massOf(kit, { w: 4.7, d: 1.5, h: 1.95, z: -1.4, wall, trim: stone, cols: 13, ends: 3, rows: 3, win: [0.16, 0.28], foot: stone, skip: 0.4 });
      kit.within([0, 0, -1.4], 0, 1, () => hipBy(kit, 4.9, 1.7, 0.34, 3.8, 2.08, tile, stone));
      massOf(kit, { w: 1, d: 2.2, h: 1.95, x: 1.9, z: -1.05, wall, trim: stone, cols: 2, ends: 4, rows: 3, win: [0.16, 0.28], foot: stone });
      kit.within([1.9, 0, -1.05], PI / 2, 1, () => hipBy(kit, 2.4, 1.2, 0.34, 1.4, 2.08, tile, stone));
      // 마데르노의 문과 축복의 발코니
      kit.within([0, 0.05, -0.64], 0, 1, () => {
        kit.box(1.1, 2.08, 0.1, 0, 0, 0, stone);
        kit.archWall(0.72, 0.92, 0.12, 0.42, 0.78, stone, '#4a3426', 0, 0, 0.04);
        [-0.44, 0.44].forEach((x) => kit.tube(0.065, 0.075, 0.96, x, 0, 0.16, '#d9d0bc', 9));
        kit.box(1.2, 0.1, 0.36, 0, 0.96, 0.12, stone);
        railOf(kit, 1.1, 0.28, 0.18, 0, 1.06, 0.14, stone, 0.1);
        paneOf(kit, 0, 1.14, 0.06, 0.3, 0.5, stone, { arch: true });
        peakOn(kit, 1.2, 0.3, 0.24, 0, 2.06, 0.04, stone, stone);
        [-0.34, 0.34].forEach((x) => kit.spun([[0.11, 0], [0.08, 0.14], [0.09, 0.22], [0.001, 0.32]], x, 0.96, 0.24, WHITE, 7, 7));
      });
      // 토리노 탑: 시계와 종, 깃발 셋
      kit.within([-0.75, 2.05, -1.35], 0, 1, () => {
        kit.box(0.8, 0.95, 0.8, 0, 0, 0, wall);
        [0, PI].forEach((a) => kit.within([0, 0.56, 0], a, 1, () => {
          kit.add(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 18).rotateX(PI / 2), PURE, 0, 0, 0.41);
          kit.beam([0, 0, 0.44], [0, 0.18, 0.44], 0.03, INKY);
          kit.beam([0, 0, 0.44], [-0.12, 0.06, 0.44], 0.03, INKY);
        }));
        kit.box(0.92, 0.08, 0.92, 0, 0.92, 0, stone);
        [-0.24, 0.24].forEach((x) => kit.box(0.1, 0.5, 0.3, x, 1, 0, stone));
        kit.box(0.66, 0.08, 0.4, 0, 1.48, 0, stone);
        kit.spun([[0.15, 0], [0.12, 0.1], [0.08, 0.22], [0.02, 0.28]], 0, 1.12, 0, '#c98a3a', 10, 7);
        kit.tube(0.001, 0.05, 0.2, 0, 1.56, 0, GOLD, 5);
      });
      ensignOf(kit, '이탈리아', -0.75, 3.1, -1, { high: 1.05, k: 1 });
      // 디오스쿠리 분수: 오벨리스크와 두 필의 말
      kit.within([-1.3, 0, 1.15], 0, 1, () => {
        sprayOf(kit, 0, 0.72, 0.5);
        kit.box(0.5, 0.5, 0.5, 0, 0.05, 0, '#d8cfba');
        block(kit, 0.3, 0.17, 1.7, 0, 0.55, 0, '#c8a890');
        block(kit, 0.17, 0.005, 0.16, 0, 2.25, 0, '#c8a890');
        [-1, 1].forEach((s) => {
          kit.box(0.42, 0.4, 0.62, s * 0.62, 0.05, 0, '#d8cfba');
          kit.within([s * 0.62, 0.45, 0], s * 0.3, 0.6, () => {
            kit.beam([0, 0.42, -0.4], [0, 0.86, 0.2], 0.32, WHITE);
            kit.beam([0, 0.8, 0.14], [0, 1.24, 0.34], 0.17, WHITE);
            kit.beam([0, 1.24, 0.3], [0, 1.12, 0.56], 0.14, WHITE);
            [-0.09, 0.09].forEach((x) => {
              kit.beam([x, 0.4, -0.38], [x, 0, -0.32], 0.09, WHITE);
              kit.beam([x, 0.72, 0.2], [x, 0.62, 0.52], 0.08, WHITE);
            });
            kit.within([s * 0.3, 0, 0.15], 0, 1.1, () => dollOf(kit, 0, 0, 0, WHITE, '#e4ddcc'));
          });
        });
      });
      cypressOf(kit, 1.5, 0.75, 1.3);
      cypressOf(kit, 2.2, 0.75, 1.3);
      hedgeOf(kit, 1.1, 0.16, 1.8, 1.1, 0.18);
      [1.45, 1.8, 2.15].forEach((x, i) => kit.ball(0.12, x, 0.16, 1.6, i % 2 ? '#c8443a' : '#e8b94a', 6));
      postLamp(kit, 0.7, 1.7, 1);
      pairOf(kit, '이탈리아', 0.42, 0.1, { late: true });
      pairOf(kit, '이탈리아', 0.42, 0.7, { late: true });
    },
  ],
  호주: [
    // 기마경찰 초소: 골함석 지붕에 베란다를 두른 오지의 초소
    (kit) => {
      const [board, iron, post, red] = ['#e0cda4', '#a9b3b8', '#7a5a3c', '#c8743c'];
      groundsOf(kit, red, '#d98a50');
      kit.box(3, 0.16, 2.3, 0, 0.03, -0.75, '#8a6a48');
      kit.box(2.4, 1.1, 1.5, 0, 0.18, -1, board);
      rowOf(6, 0.36, 1.1, (y) => kit.box(2.44, 0.02, 1.54, 0, y, -1, toneOf(board, -0.08)));
      kit.within([0, 0, -1], 0, 1, () => hipBy(kit, 2.7, 1.8, 0.62, 1.2, 1.36, iron, '#8f999e', '#c3cbd0', 17));
      // 베란다 지붕
      kit.within([0, 1.02, 0.14], 0, 1, () => {
        kit.triangles([-1.6, 0, 0.36, 1.6, 0, 0.36, 1.6, 0.3, -0.45, -1.6, 0, 0.36, 1.6, 0.3, -0.45, -1.6, 0.3, -0.45], iron);
        kit.triangles([-1.6, -0.02, 0.36, 1.6, 0.28, -0.45, 1.6, -0.02, 0.36, -1.6, -0.02, 0.36, -1.6, 0.28, -0.45, 1.6, 0.28, -0.45], '#8f999e');
        rowOf(17, -1.55, 1.55, (x) => kit.beam([x, 0.02, 0.36], [x, 0.31, -0.45], 0.035, '#c3cbd0'));
      });
      rowOf(4, -1.45, 1.45, (x) => kit.box(0.08, 0.86, 0.08, x, 0.18, 0.34, post));
      [-1, 1].forEach((s) => kit.box(0.88, 0.05, 0.05, s * 0.96, 0.52, 0.34, post));
      doorBy(kit, 0, 0.18, -0.24, 0.44, 0.78, '#4f6f5a', post);
      [-0.8, 0.8].forEach((x) => paneOf(kit, x, 0.56, -0.24, 0.34, 0.38, post));
      kit.box(0.24, 0.9, 0.3, 0.85, 1.4, -1.2, '#a5624a');
      kit.box(0.8, 0.2, 0.04, 0, 1.12, 0.52, '#26386a');
      rowOf(5, -0.28, 0.28, (x) => kit.box(0.07, 0.1, 0.02, x, 1.17, 0.545, '#f3efe4'));
      // 빗물 통과 바람개비 우물
      kit.tube(0.32, 0.32, 0.72, 1.85, 0.05, -1.1, iron, 14);
      kit.tube(0.02, 0.35, 0.14, 1.85, 0.77, -1.1, '#8f999e', 14);
      kit.within([-1.95, 0, -1], 0, 1, () => {
        [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([x, z]) => kit.beam([x, 0, z], [x * 0.2, 2.1, z * 0.2], 0.045, '#8f999e'));
        [0.6, 1.2].forEach((y) => kit.box(0.3 - y * 0.1, 0.03, 0.3 - y * 0.1, 0, y, 0, '#8f999e'));
        around(12, (a) => kit.within([0, 2.15, 0.14], 0, 1, () => kit.beam([cos(a) * 0.08, sin(a) * 0.08, 0], [cos(a) * 0.42, sin(a) * 0.42, 0.03], 0.08, '#c3cbd0')));
        kit.box(0.02, 0.2, 0.36, 0, 2.06, -0.3, '#c8443a');
      });
      // 유칼립투스와 말
      [[2.05, 0.5, 1.15], [-2.15, 0.75, 1]].forEach(([x, z, k]) => {
        kit.beam([x, 0, z], [x + 0.14 * k, 1.35 * k, z], 0.11 * k, '#e4d8c4');
        kit.beam([x + 0.08 * k, 0.8 * k, z], [x - 0.24 * k, 1.35 * k, z + 0.08], 0.06 * k, '#d3c4ac');
        [[0.16, 1.6, 0.34], [-0.28, 1.5, 0.26], [0.4, 1.4, 0.24]].forEach(([a, y, r], i) => kit.ball(r * k, x + a * k, y * k, z, toneOf('#8aa574', i * 0.03), 8));
      });
      kit.box(1.1, 0.06, 0.06, -1.05, 0.52, 1.3, post);
      [-1.5, -0.6].forEach((x) => kit.box(0.07, 0.56, 0.07, x, 0.03, 1.3, post));
      kit.within([-1.05, 0, 1.85], 0, 1, () => standBeast(kit, 'bay', [0, 0], PI - 0.2));
      guardOf(kit, '호주', 0.5, 0.95);
    },
    // 샤이어 홀: 금을 캐서 지은 빅토리아풍 시계탑
    (kit) => {
      const [wall, trim, slate] = ['#e8d8b4', '#fbf6ea', '#6f7a84'];
      groundsOf(kit, '#9fae62', '#d8cbb0', { wide: 1.2 });
      massOf(kit, { w: 3.6, d: 1.6, h: 1.75, z: -1.1, wall, trim, cols: 7, ends: 3, rows: 2, arch: true, win: [0.24, 0.4], pier: trim, foot: '#8f98a0', skip: 0.5 });
      railOf(kit, 3.5, 1.5, 0.2, 0, 1.85, -1.1, trim, 0.2);
      // 아케이드
      rowOf(7, -1.62, 1.62, (x, i) => { if (i !== 3) kit.archWall(0.52, 0.94, 0.1, 0.38, 0.8, trim, '#a9835c', x, 0.05, 0.12); });
      kit.box(3.7, 0.08, 0.62, 0, 0.98, -0.04, trim);
      [-1, 1].forEach((s) => peakOn(kit, 0.86, 0.32, 0.2, s * 1.4, 1.84, -0.32, wall, trim));
      // 시계탑
      kit.within([0, 0.05, -0.3], 0, 1, () => {
        kit.box(0.92, 2.75, 0.92, 0, 0, 0, wall);
        [0.96, 1.78, 2.72].forEach((y) => kit.box(1.04, 0.1, 1.04, 0, y, 0, trim));
        [-0.44, 0.44].forEach((x) => [-0.44, 0.44].forEach((z) => kit.box(0.12, 2.75, 0.12, x, 0, z, trim)));
        kit.within([0, 0, 0.42], 0, 1, () => kit.archWall(0.8, 0.94, 0.1, 0.44, 0.8, trim, '#5f4129', 0, 0, 0));
        paneOf(kit, 0, 1.18, 0.46, 0.3, 0.4, trim, { arch: true });
        around(4, (a) => kit.within([0, 2.27, 0], a, 1, () => {
          kit.add(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 18).rotateX(PI / 2), LAMP, 0, 0, 0.47);
          kit.add(new THREE.TorusGeometry(0.28, 0.025, 5, 18), INKY, 0, 0, 0.49);
          kit.beam([0, 0, 0.51], [0, 0.2, 0.51], 0.03, INKY);
          kit.beam([0, 0, 0.51], [0.13, -0.04, 0.51], 0.03, INKY);
        }));
        mansard(kit, 0.96, 0.96, 0.62, 0, 2.82, 0, slate, trim, 1);
        kit.box(0.4, 0.3, 0.4, 0, 3.46, 0, trim);
        kit.box(0.24, 0.24, 0.42, 0, 3.49, 0, '#4a4440');
        domeBy(kit, 0.24, 0, 3.76, 0, '#5f8f7a', 1.1);
        kit.tube(0.008, 0.02, 0.34, 0, 4, 0, GOLD, 5);
      });
      ensignOf(kit, '호주', 1.35, 1.9, -1.1, { high: 1.1, k: 0.95 });
      [-1, 1].forEach((s) => {
        // 병 모양 나무
        kit.spun([[0.13, 0], [0.22, 0.3], [0.18, 0.62], [0.07, 0.84]], s * 1.85, 0, 1.1, '#a99a80', 9, 8);
        [[0, 1.05, 0.28], [0.18, 0.95, 0.2], [-0.18, 0.95, 0.2]].forEach(([a, y, r]) => kit.ball(r, s * 1.85 + a, y, 1.1, '#7fa05a', 7));
        postLamp(kit, s * 0.78, 0.9, 1);
        kit.box(0.6, 0.05, 0.22, s * 1.1, 0.28, 1.65, '#7a4d2b');
        [-0.22, 0.22].forEach((x) => kit.box(0.05, 0.24, 0.2, s * 1.1 + x, 0.05, 1.65, INKY));
      });
      pairOf(kit, '호주', 0.46, 0.72);
    },
    // 더 로지: 총리가 사는 흰 이층집과 놀러 온 왈라비
    (kit) => {
      const [white, trim, tile, green] = ['#f3efe4', '#fdfcf8', '#b0603f', '#4f6f5a'];
      groundsOf(kit, '#8fb35e', '#d9cdb0', { wide: 0.8, to: 0 });
      massOf(kit, { w: 2.9, d: 1.6, h: 1.75, z: -1.1, wall: white, trim, cols: 5, ends: 3, rows: 2, win: [0.24, 0.4], skip: 0.5 });
      kit.within([0, 0, -1.1], 0, 1, () => {
        hipBy(kit, 3.3, 2, 0.62, 1.4, 1.88, tile, trim, toneOf(tile, 0.05), 17);
        [-1, 0.95].forEach((x) => {
          kit.box(0.34, 0.95, 0.3, x, 1.95, -0.2, white);
          kit.box(0.4, 0.06, 0.36, x, 2.86, -0.2, trim);
        });
      });
      massOf(kit, { w: 0.9, d: 1.2, h: 0.95, x: 1.85, z: -1, wall: white, trim, cols: 2, ends: 2, rows: 1, win: [0.22, 0.42] });
      kit.within([1.85, 0, -1], 0, 1, () => hipBy(kit, 1.15, 1.45, 0.34, 0.1, 1.06, tile, trim));
      // 초록 덧문
      [-1.13, -0.56, 0.56, 1.13].forEach((x) => [0.05, 0.925].forEach((y, row) => [-1, 1].forEach((s) => { if (row || Math.abs(x) > 0.5) kit.box(0.1, 0.42, 0.03, x + s * 0.2, y + 0.26, -0.29, green); })));
      porchOf(kit, { w: 0.9, h: 0.95, n: 2, deep: 0.5, z: -0.3, color: trim, peak: 0.26, roof: tile, r: 0.06 });
      doorBy(kit, 0, 0.12, -0.27, 0.42, 0.72, green, trim);
      // 정원: 장미와 넓은 나무, 왈라비 둘
      [-1, 1].forEach((s) => {
        hedgeOf(kit, 0.9, 0.18, s * 1, 0.12, 0.22);
        rowOf(5, 0.62, 1.4, (x, i) => kit.ball(0.07, s * x, 0.2, 0.36, ['#e88a9a', '#f3efe4', '#c8443a'][i % 3], 5));
      });
      treeOf(kit, -2.05, 0.35, 1.35, '#7fa05a');
      treeOf(kit, 2.15, 1.35, 1.1, '#c8803a');
      kit.tube(0.02, 0.03, 0.5, 1.2, 0.05, 1.3, WHITE, 6);
      kit.spun([[0.06, 0], [0.24, 0.05], [0.26, 0.1], [0.2, 0.1]], 1.2, 0.5, 1.3, WHITE, 12, 5);
      kit.tube(0.18, 0.18, 0.02, 1.2, 0.56, 1.3, '#7fc0dc', 12);
      [[-1.15, 1.25, 0.7, 1], [-1.6, 1.75, -0.4, 0.72]].forEach(([x, z, turn, k]) => kit.within([x, 0.04, z], turn, k, () => {
        const fur = '#a87a54';
        kit.spun([[0.05, 0], [0.17, 0.14], [0.13, 0.36], [0.07, 0.56]], 0, 0.06, 0, fur, 9, 8);
        kit.add(new THREE.SphereGeometry(0.095, 8, 7).scale(0.85, 0.9, 1.3), fur, 0, 0.68, 0.05);
        [-0.05, 0.05].forEach((a) => {
          kit.beam([a, 0.74, 0], [a * 1.8, 0.92, -0.02], 0.045, toneOf(fur, -0.08));
          kit.beam([a * 2.2, 0.16, 0.02], [a * 2, 0.03, 0.2], 0.08, toneOf(fur, -0.06));
          kit.beam([a * 1.8, 0.46, 0.08], [a, 0.34, 0.2], 0.04, toneOf(fur, -0.06));
          kit.ball(0.013, a * 1.3, 0.71, 0.13, '#2b211c', 4);
        });
        kit.beam([0, 0.14, -0.1], [0, 0.04, -0.52], 0.07, fur);
        kit.ball(0.09, 0, 0.3, 0.09, '#d8c0a0', 6);
      }));
      ensignOf(kit, '호주', 0.75, 0.05, 1.4, { high: 2.3, k: 1 });
      guardOf(kit, '호주', -0.55, 0.75, { late: true });
      [-1, 1].forEach((s) => {
        kit.box(0.24, 0.62, 0.24, s * 0.62, 0.05, 2.1, white);
        kit.ball(0.1, s * 0.62, 0.76, 2.1, LAMP, 7);
        kit.box(1.75, 0.3, 0.14, s * 1.6, 0.05, 2.1, '#5f8f4a');
      });
    },
    // 국회의사당: 잔디 언덕을 지붕으로 인 흰 건물과 네 다리의 큰 깃대
    (kit) => {
      const [white, grey, red] = ['#f5f2ea', '#c9c9c4', '#b8654a'];
      groundsOf(kit, '#8fb35e');
      kit.box(3, 0.03, 1.9, 0, 0.04, 1.3, red);
      // 붉은 앞마당의 모자이크와 물
      kit.tube(0.72, 0.72, 0.02, 0, 0.065, 1.42, '#7fb8c8', 26);
      kit.tube(0.62, 0.62, 0.02, 0, 0.075, 1.42, '#d9a07a', 26);
      around(18, (a, i) => kit.box(0.05, 0.012, 0.05, cos(a) * (i % 2 ? 0.5 : 0.36), 0.092, 1.42 + sin(a) * (i % 2 ? 0.5 : 0.36), i % 3 ? '#f3efe4' : '#8a3f2a'));
      kit.tube(0.16, 0.16, 0.02, 0, 0.085, 1.42, '#f3efe4', 14);
      // 양쪽으로 휘어 오르는 언덕
      [-1, 1].forEach((s) => {
        const steps = 9;
        for (let i = 0; i < steps; i += 1) {
          const k = i / (steps - 1);
          const x = s * (2.35 - k * 1.35);
          const h = 0.18 + k * 0.92;
          kit.box(0.2, h, 2.5 - k * 0.5, x, 0.03, -1.05 + k * 0.05, i % 2 ? '#8fb35e' : '#86a956');
        }
        // 굽은 흰 담
        for (let i = 0; i < 8; i += 1) {
          const k = i / 7;
          kit.box(0.24, 1.1 - k * 0.72, 0.1, s * (0.98 + k * 1.3), 0.03, 0.22 + sin(k * PI) * 0.12, i % 2 ? white : toneOf(white, -0.03));
        }
      });
      kit.box(2, 1.1, 2.2, 0, 0.03, -1.05, white);
      kit.box(2.1, 0.08, 2.3, 0, 1.12, -1.05, '#8fb35e');
      kit.box(1.2, 0.24, 1.2, 0, 1.18, -1.05, white);
      kit.box(1.1, 0.2, 0.03, 0, 1.2, -0.44, '#8fc0d0');
      // 네모난 틀이 겹친 흰 현관
      rowOf(7, -1.05, 1.05, (x) => {
        kit.box(0.09, 1.16, 0.12, x, 0.03, 0.34, white);
        kit.box(0.09, 1.16, 0.12, x, 0.03, 0.62, white);
        kit.box(0.07, 0.07, 0.4, x, 1.12, 0.48, white);
      });
      [0.34, 0.62].forEach((z) => [0.76, 1.16].forEach((y) => kit.box(2.2, 0.09, 0.12, 0, y, z, white)));
      rowOf(6, -0.88, 0.88, (x, i) => kit.box(0.26, i === 2 || i === 3 ? 0.68 : 0.62, 0.03, x, 0.06, 0.08, i === 2 || i === 3 ? '#a9835c' : '#8fc0d0'));
      [-0.16, 0, 0.16].forEach((x) => kit.box(0.09, 0.2, 0.03, x, 0.86, 0.69, x ? '#a88f5c' : GOLD));
      // 여든한 미터 깃대: 네 다리가 하나로 모인다.
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => {
        kit.beam([a * 1, 1.1, -1.05 + b * 0.95], [a * 0.86, 1.95, -1.05 + b * 0.8], 0.1, grey);
        kit.beam([a * 0.86, 1.95, -1.05 + b * 0.8], [a * 0.05, 3.05, -1.05 + b * 0.05], 0.09, grey);
      });
      kit.tube(0.07, 0.1, 0.2, 0, 2.98, -1.05, grey, 8);
      ensignOf(kit, '호주', 0, 3.1, -1.05, { high: 1.5, k: 1.7 });
      [-1, 1].forEach((s) => {
        treeOf(kit, s * 2.15, 1.05, 0.9, '#8aa574', '#d3c4ac');
        treeOf(kit, s * 1.85, 1.85, 0.75, '#7f9d68', '#d3c4ac');
        bushOf(kit, s * 1.65, 1.3, 0.13, '#e8b94a');
      });
      pairOf(kit, '호주', 1.2, 0.95, { late: true });
    },
  ],
  캄보디아: [
    // 살라 쿰: 기둥 위에 올린 트인 마루
    (kit) => {
      const [wood, dark, roof] = ['#b9834f', '#6b4326', '#c9702e'];
      groundsOf(kit, '#a9b86a', '#d3b888');
      rowOf(4, -1.35, 1.35, (x) => [-1.8, -0.95, -0.1].forEach((z) => kit.tube(0.07, 0.08, 0.7, x, 0.03, z, dark, 7)));
      kit.box(3, 0.1, 2.1, 0, 0.7, -0.95, wood);
      rowOf(4, -1.35, 1.35, (x) => [-1.8, -0.1].forEach((z) => kit.box(0.09, 1.1, 0.09, x, 0.8, z, dark)));
      kit.box(2.9, 0.42, 0.05, 0, 0.8, -1.88, wood);
      [-1, 1].forEach((s) => {
        kit.box(0.05, 0.3, 1.8, s * 1.38, 0.8, -0.95, wood);
        kit.box(0.92, 0.05, 0.05, s * 0.92, 1.12, -0.1, dark);
        rowOf(6, 0.5, 1.34, (x) => kit.box(0.035, 0.32, 0.035, s * x, 0.8, -0.1, dark));
      });
      kit.within([0, 0, -0.95], 0, 1, () => ROOFS.khmer(kit, 3.5, 2.6, 1, 1.92, [2.6, 1.7, 1.86], { ...STYLES.캄보디아, tint: roof }));
      stairOf(kit, 0.7, 5, 0.14, 0.17, 0, 0.03, 0.12, '#a8703f');
      // 마루에 둘러앉은 어른들과 징
      kit.box(1.5, 0.02, 0.9, 0, 0.8, -0.95, '#c8443a');
      [[-0.55, -1.1, 0.8, '#f3efe4'], [0.55, -1.1, -0.8, '#e8a02e'], [0, -1.45, 0, '#2f4f9a']].forEach(([x, z, turn, coat]) => kit.within([x, 0.62, z], 0, 1, () => dollOf(kit, 0, 0, turn, coat, '#c8323c')));
      kit.add(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 14).rotateX(PI / 2), '#c98a3a', 1.05, 1.28, -0.35);
      kit.beam([1.05, 1.5, -0.35], [1.05, 1.9, -0.35], 0.025, dark);
      // 물항아리와 바나나, 사탕야자
      [-1.55, -1.95].forEach((x, i) => potBy(kit, x, 0.4 + i * 0.25, 1.5, '#8a4a30', 0.05));
      palmOf(kit, 2.1, 0.6, 2.3, 0.8);
      [[-2.15, -0.8]].forEach(([x, z]) => {
        kit.tube(0.07, 0.09, 0.8, x, 0, z, '#8aa05a', 7);
        around(6, (a) => {
          kit.beam([x, 0.78, z], [x + cos(a) * 0.32, 1.15, z + sin(a) * 0.32], 0.1, '#6fa84a');
          kit.beam([x + cos(a) * 0.32, 1.15, z + sin(a) * 0.32], [x + cos(a) * 0.62, 0.92, z + sin(a) * 0.62], 0.11, '#7fb85a');
        });
      });
      guardOf(kit, '캄보디아', 0.7, 0.95);
      ensignOf(kit, '캄보디아', -1, 0.05, 1.2, { high: 2, k: 0.95 });
    },
    // 살라 스록: 노란 벽에 여러 겹 지붕, 문 앞의 신줏집
    (kit) => {
      const [yellow, white, roof] = ['#eec76a', '#fbf4e2', '#c9702e'];
      groundsOf(kit, '#9fb35e', '#d9c79c', { wide: 1 });
      kit.box(3.7, 0.3, 2.1, 0, 0.03, -1.05, '#c9b48a');
      massOf(kit, { w: 3.3, d: 1.5, h: 1.15, y: 0.33, z: -1.1, wall: yellow, trim: white, cols: 7, ends: 3, rows: 1, win: [0.24, 0.5], skip: 0.6, eave: 0 });
      [-1.38, -0.92, 0.92, 1.38].forEach((x) => [-0.14, 0.14].forEach((s) => kit.box(0.05, 0.52, 0.03, x + s * 1.3, 0.62, -0.32, '#3f7a6a')));
      rowOf(6, -1.65, 1.65, (x) => kit.tube(0.055, 0.065, 1.12, x, 0.33, -0.12, white, 8));
      kit.within([0, 0, -1.02], 0, 1, () => {
        ROOFS.khmer(kit, 4, 2.4, 0.78, 1.48, [3.3, 1.6, 1.42], { ...STYLES.캄보디아, tint: roof });
        ROOFS.khmer(kit, 2, 2, 0.8, 2.02, [1.5, 1.2, 1.7], { ...STYLES.캄보디아, tint: '#4f8f5a' });
      });
      // 앞으로 나온 현관
      kit.within([0, 0, 0.02], PI / 2, 1, () => ROOFS.khmer(kit, 1.1, 1.5, 0.7, 1.46, [0.9, 1, 1.42], { ...STYLES.캄보디아, tint: roof }));
      [-0.5, 0.5].forEach((x) => kit.tube(0.065, 0.075, 1.12, x, 0.33, 0.5, white, 9));
      doorBy(kit, 0, 0.33, -0.31, 0.44, 0.78, '#8a3f2a', GOLD);
      stairOf(kit, 1.1, 2, 0.15, 0.17, 0, 0.03, 0.6, '#d9c79c');
      // 신줏집
      kit.within([1.75, 0, 1.15], -0.4, 1, () => {
        kit.tube(0.07, 0.1, 0.75, 0, 0.03, 0, GOLD, 8);
        kit.box(0.6, 0.06, 0.5, 0, 0.76, 0, GOLD);
        kit.box(0.34, 0.28, 0.28, 0, 0.82, -0.02, '#c8323c');
        kit.box(0.18, 0.2, 0.02, 0, 0.84, 0.13, LAMP);
        block(kit, 0.62, 0.02, 0.36, 0, 1.1, -0.02, '#e8a02e');
        kit.tube(0.001, 0.03, 0.3, 0, 1.44, -0.02, GOLD, 5);
        [-0.2, 0.2].forEach((x) => kit.ball(0.05, x, 0.86, 0.18, '#f3a0b8', 5));
      });
      // 연꽃 항아리와 프랑지파니
      [-1, 1].forEach((s) => {
        potBy(kit, s * 0.85, 1, 1.3, '#7a4a34', 0.05);
        [-0.08, 0.06].forEach((a, i) => kit.tube(0.09, 0.02, 0.12, s * 0.85 + a, 0.72 + i * 0.08, 1, '#f3a0b8', 7));
      });
      kit.beam([-1.85, 0, 0.9], [-1.7, 0.7, 0.9], 0.11, '#a99a80');
      [[-1.95, 0.95], [-1.5, 1], [-1.72, 1.12]].forEach(([x, y], i) => {
        kit.beam([-1.7, 0.66, 0.9], [x, y, 0.9 + (i - 1) * 0.2], 0.06, '#a99a80');
        kit.ball(0.22, x, y + 0.1, 0.9 + (i - 1) * 0.2, '#5f9a4a', 7);
        [0, 2, 4].forEach((a) => kit.ball(0.045, x + cos(a) * 0.18, y + 0.24, 0.9 + (i - 1) * 0.2 + sin(a) * 0.18, '#fbf4e2', 5));
      });
      ensignOf(kit, '캄보디아', -0.95, 0.05, 1.5, { high: 2.1, k: 0.95 });
      pairOf(kit, '캄보디아', 0.7, 0.75);
    },
    // 살라 켓: 프랑스풍 이층 청사
    (kit) => {
      const [yellow, white, tile, green] = ['#eebf5c', '#fbf4e2', '#b8653c', '#4f7f6a'];
      groundsOf(kit, '#9fb35e', '#dccfae', { wide: 1.4 });
      massOf(kit, { w: 4.2, d: 1.5, h: 1.95, z: -1.3, wall: yellow, trim: white, cols: 9, ends: 3, rows: 2, arch: true, win: [0.22, 0.4], foot: '#b9ad98', skip: 0 });
      // 두 층의 회랑
      [0.05, 1.02].forEach((y) => rowOf(8, -1.84, 1.84, (x, i) => { if (y > 1 || (i !== 3 && i !== 4)) kit.archWall(0.52, 0.9, 0.1, 0.36, 0.76, white, y > 1 ? '#d8a040' : '#c98f38', x, y, -0.36); }));
      kit.box(4.4, 0.1, 0.7, 0, 0.94, -0.5, white);
      kit.box(4.4, 0.12, 0.7, 0, 1.92, -0.5, white);
      railOf(kit, 4.2, 0.1, 0.24, 0, 1.04, -0.24, white, 0.14);
      kit.within([0, 0, -1.15], 0, 1, () => {
        hipBy(kit, 4.6, 2.1, 0.62, 2.8, 2.12, tile, white, toneOf(tile, 0.05), 23);
        [-1.3, 1.3].forEach((x) => {
          kit.box(0.4, 0.34, 0.6, x, 2.2, 0.55, white);
          kit.box(0.24, 0.2, 0.03, x, 2.28, 0.86, green);
          peakOn(kit, 0.52, 0.18, 0.66, x, 2.54, 0.55, white, tile);
        });
      });
      // 가운데 현관과 시계 박공
      massOf(kit, { w: 1.3, d: 0.9, h: 2.15, z: -0.4, wall: yellow, trim: white, cols: 1, ends: 1, rows: 2, arch: true, win: [0.4, 0.5], skip: 1 });
      kit.within([0, 0.05, 0.05], 0, 1, () => kit.archWall(1, 1, 0.12, 0.6, 0.84, white, '#6b3f26', 0, 0, 0));
      kit.box(1.36, 0.42, 0.2, 0, 2.2, -0.02, yellow);
      kit.add(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 16).rotateX(PI / 2), PURE, 0, 2.42, 0.1);
      kit.beam([0, 2.42, 0.13], [0, 2.54, 0.13], 0.025, INKY);
      kit.beam([0, 2.42, 0.13], [-0.08, 2.38, 0.13], 0.025, INKY);
      peakOn(kit, 1.5, 0.36, 0.28, 0, 2.62, -0.02, yellow, white);
      ensignOf(kit, '캄보디아', 0, 2.9, -0.1, { high: 0.95, k: 0.95 });
      [-1, 1].forEach((s) => {
        palmOf(kit, s * 1.95, 0.75, 1.8, 0.85);
        palmOf(kit, s * 1.95, 1.85, 1.6, 0.8);
        hedgeOf(kit, 0.9, 0.14, s * 1.4, 0.35, 0.18);
        lionOf(kit, s * 0.85, 0.8, 0.95, '#c9b48a');
      });
      // 시클로
      kit.within([1.05, 0.05, 1.6], -1, 1, () => {
        [[-0.2, 0.28], [0.2, 0.28], [0, -0.5]].forEach(([x, z]) => kit.add(new THREE.TorusGeometry(0.17, 0.02, 5, 14).rotateY(PI / 2), INKY, x, 0.18, z));
        kit.box(0.4, 0.1, 0.34, 0, 0.26, 0.2, '#c8323c');
        kit.box(0.4, 0.34, 0.07, 0, 0.32, 0.02, '#c8323c');
        kit.box(0.46, 0.03, 0.44, 0, 0.88, 0.18, '#3f7a6a');
        [-0.2, 0.2].forEach((x) => kit.box(0.025, 0.56, 0.025, x, 0.34, 0.02, INKY));
        kit.beam([0, 0.2, -0.5], [0, 0.3, 0.02], 0.035, INKY);
        kit.beam([0, 0.2, -0.48], [0, 0.52, -0.38], 0.035, INKY);
        kit.box(0.14, 0.05, 0.18, 0, 0.52, -0.4, '#4a3426');
      });
      pairOf(kit, '캄보디아', 0.5, 0.45);
    },
    // 왕궁: 여러 겹의 금빛 지붕과 하늘로 솟은 첨탑
    (kit) => {
      const [white, gold, green, base] = ['#fbf4e2', '#e0a42e', '#4f8f5a', '#e8dcc0'];
      const layer = (w, d, h, y, attic, tint = gold) => ROOFS.khmer(kit, w, d, h, y, attic, { ...STYLES.캄보디아, wall: white, tint, end: tint === gold ? '#c8862a' : '#3a7045' });
      groundsOf(kit, '#8fb35e', '#e0d4b4', { wide: 1.2 });
      [[4.7, 2.3, 0.16], [4.4, 2, 0.3]].forEach(([w, d, h]) => kit.box(w, h, d, 0, 0.03, -1.15, h > 0.2 ? white : base));
      kit.box(3.8, 1.2, 1.3, 0, 0.33, -1.15, white);
      [-1.5, -0.95, 0.95, 1.5].forEach((x) => [[-0.5, 0], [-1.8, PI]].forEach(([z, turn]) => {
        paneOf(kit, x, 0.62, z, 0.24, 0.52, GOLD, { turn });
        kit.tube(0.001, 0.17, 0.26, x, 1.18, z, GOLD, 4, PI / 4);
      }));
      [-1, 1].forEach((s) => paneOf(kit, s * 1.9, 0.62, -1.15, 0.3, 0.52, GOLD, { turn: (s * PI) / 2 }));
      rowOf(8, -2, 2, (x) => [-0.34, -1.96].forEach((z) => {
        kit.tube(0.05, 0.06, 1.15, x, 0.33, z, white, 8);
        kit.tube(0.09, 0.05, 0.1, x, 1.4, z, GOLD, 8);
      }));
      kit.within([0, 0, -1.15], 0, 1, () => {
        layer(4.7, 2.2, 0.7, 1.52, [3.9, 1.5, 1.48], green);
        layer(3.7, 1.9, 0.8, 1.86, [3, 1.2, 1.6]);
        layer(2.6, 1.6, 0.85, 2.2, [2, 1, 1.9], green);
        // 가로지르는 지붕
        kit.within([0, 0, 0], PI / 2, 1, () => {
          layer(2.6, 1.5, 0.75, 1.78, [2.1, 1.05, 1.5]);
          layer(1.9, 1.3, 0.8, 2.2, [1.5, 0.9, 1.9], green);
        });
        // 얼굴이 넷인 첨탑
        kit.box(0.72, 0.5, 0.72, 0, 2.8, 0, GOLD);
        around(4, (a) => kit.within([0, 0, 0], a, 1, () => {
          kit.add(new THREE.SphereGeometry(0.18, 10, 8).scale(1, 1.1, 0.5), WHITE, 0, 3.05, 0.35);
          [-0.06, 0.06].forEach((x) => kit.box(0.06, 0.015, 0.02, x, 3.09, 0.435, '#6b4326'));
          kit.box(0.09, 0.02, 0.02, 0, 2.97, 0.435, '#c8443a');
          kit.tube(0.001, 0.2, 0.3, 0, 3.26, 0.24, GOLD, 4, PI / 4);
        }));
        [[0.36, 3.3, 0.22], [0.28, 3.5, 0.22], [0.2, 3.7, 0.24], [0.13, 3.92, 0.26]].forEach(([r, y, h], i) => kit.tube(r * 0.72, r, h, 0, y, 0, i % 2 ? '#f0c65c' : GOLD, 12));
        kit.tube(0.004, 0.08, 0.85, 0, 4.16, 0, GOLD, 8);
        kit.tube(0.1, 0.1, 0.02, 0, 4.5, 0, GOLD, 10);
      });
      // 층계와 일곱 머리 나가
      stairOf(kit, 1.2, 3, 0.1, 0.17, 0, 0.03, -0.12, base);
      [-1, 1].forEach((s) => {
        kit.beam([s * 0.7, 0.42, -0.2], [s * 0.72, 0.16, 0.42], 0.11, gold);
        around(5, (a, i) => { const t = (i - 2) * 0.42; kit.beam([s * 0.72, 0.18, 0.44], [s * 0.72 + sin(t) * 0.2, 0.32 + cos(t) * 0.26, 0.48], 0.07, i === 2 ? GOLD : gold); });
        // 둥글게 다듬은 나무와 화분, 흰 담
        [1.35, 2].forEach((x) => {
          kit.tube(0.03, 0.04, 0.4, s * x, 0, 0.75, '#6b4c34', 6);
          [[0.4, 0.2], [0.68, 0.15], [0.9, 0.1]].forEach(([y, r]) => kit.ball(r, s * x, y, 0.75, '#4f8f4a', 8));
        });
        hedgeOf(kit, 1.2, 0.12, s * 1.65, 1.1, 0.12, '#e8a02e');
        kit.box(1.55, 0.44, 0.16, s * 1.75, 0.05, 2.15, '#eec76a');
        rowOf(8, 1.05, 2.45, (x) => kit.tube(0.001, 0.07, 0.16, s * x, 0.49, 2.15, white, 4, PI / 4));
        kit.box(0.28, 0.85, 0.28, s * 0.86, 0.05, 2.15, white);
        block(kit, 0.36, 0.02, 0.4, s * 0.86, 0.9, 2.15, gold);
        kit.tube(0.001, 0.03, 0.26, s * 0.86, 1.28, 2.15, GOLD, 5);
      });
      ensignOf(kit, '캄보디아', 1.35, 0.05, 1.55, { high: 2.3, k: 1 });
      pairOf(kit, '캄보디아', 0.42, 0.75, { late: true });
      pairOf(kit, '캄보디아', 0.42, 1.65, { late: true });
    },
  ],
  아랍에미리트: [
    // 마즐리스: 검은 염소털 천막과 야자잎 집
    (kit) => {
      const [tent, sand] = ['#3a322e', '#e2cda2'];
      groundsOf(kit, sand, '#ecdcb8');
      // 천막: 가운데가 높고 옆으로 처진다.
      const top = [[-1.5, 0.75], [-0.5, 1.45], [0.5, 1.45], [1.5, 0.75]];
      for (let i = 0; i < 3; i += 1) {
        const [[ax, ay], [bx, by]] = [top[i], top[i + 1]];
        [[0.1, -1.1, 0.12], [-1.1, -2.1, -0.5]].forEach(([z1, z2, drop]) => {
          const [y1, y2] = [ay - Math.abs(drop), by - Math.abs(drop)];
          const [front, back] = drop > 0 ? [[y1, y2], [ay, by]] : [[ay, by], [y1, y2]];
          const four = [[ax, front[0], z1], [bx, front[1], z1], [bx, back[1], z2], [ax, back[0], z2]];
          const color = i % 2 ? '#8a2f3c' : tent;
          kit.triangles([...four[0], ...four[1], ...four[2], ...four[0], ...four[2], ...four[3]], color);
          kit.triangles([...four[0], ...four[2], ...four[1], ...four[0], ...four[3], ...four[2]], toneOf(color, -0.05));
        });
      }
      [[-1.5, 0.63, 0.1], [1.5, 0.63, 0.1], [-0.5, 1.33, 0.1], [0.5, 1.33, 0.1], [-0.5, 1.45, -1.1], [0.5, 1.45, -1.1]].forEach(([x, h, z]) => kit.tube(0.03, 0.035, h, x, 0.02, z, '#a9763f', 6));
      [[-1.5, 0.1], [1.5, 0.1]].forEach(([x, z]) => kit.beam([x, 0.62, z], [x * 1.35, 0.03, z + 0.5], 0.015, '#d8c8a0'));
      kit.box(2.7, 0.9, 0.04, 0, 0.03, -2.02, '#c8b48a');
      kit.box(2.6, 0.03, 1.7, 0, 0.04, -1, '#a8323c');
      [-0.9, -0.3, 0.3, 0.9].forEach((x) => kit.box(0.14, 0.012, 1.66, x, 0.068, -1, '#f3e4bc'));
      // 방석과 팔걸이, 커피 화덕
      kit.box(2.4, 0.14, 0.34, 0, 0.07, -1.7, '#c8443a');
      rowOf(5, -1, 1, (x, i) => kit.box(0.4, 0.26, 0.1, x, 0.2, -1.84, i % 2 ? '#e8b94a' : '#2f6f4a'));
      [-1, 1].forEach((s) => kit.box(0.32, 0.14, 1, s * 1.1, 0.07, -1, '#c8443a'));
      kit.box(0.4, 0.06, 0.4, 0, 0.07, -0.75, '#6b5a4a');
      [-0.1, 0.1].forEach((x) => kit.spun([[0.07, 0], [0.09, 0.08], [0.04, 0.16], [0.05, 0.22], [0.001, 0.3]], x, 0.12, -0.75, GOLD, 8, 7));
      kit.ball(0.05, 0, 0.14, -0.62, LAMP, 5);
      [[-0.6, -1.55, 0], [0.55, -1.55, 0]].forEach(([x, z, turn]) => kit.within([x, -0.12, z], turn, 1, () => dollOf(kit, 0, 0, 0, '#f7f3e8', '#f3efe4')));
      // 야자잎 집과 매
      kit.within([1.95, 0, -0.9], -0.2, 1, () => {
        kit.box(0.75, 0.9, 1.1, 0, 0.03, 0, speckle(['#c9a86a', '#bd9a5a', '#d8ba7c']));
        kit.within([0, 0, 0], PI / 2, 1, () => gable(kit, 1.4, 1.05, 0.4, 0.98, speckle(['#b99a5c', '#a88a4e']), '#a88a4e', [1.05, 0.7, 0.9]));
        kit.box(0.3, 0.6, 0.03, 0, 0.03, 0.56, '#5f4129');
      });
      kit.tube(0.03, 0.04, 0.6, -1.7, 0.03, 0.9, '#a9763f', 6);
      kit.tube(0.1, 0.06, 0.08, -1.7, 0.6, 0.9, '#2f6f4a', 9);
      kit.within([-1.7, 0.68, 0.9], 0.5, 1, () => {
        kit.add(new THREE.SphereGeometry(0.09, 8, 7).scale(0.85, 1.3, 0.9), '#8a6a4a', 0, 0.12, 0);
        kit.ball(0.06, 0, 0.27, 0.02, '#e8dcc0', 7);
        kit.tube(0.001, 0.02, 0.05, 0, 0.24, 0.08, '#3a322e', 4);
        kit.box(0.08, 0.16, 0.03, 0, -0.06, -0.09, '#6b4c34');
      });
      palmOf(kit, -2.15, -0.5, 1.7, 0.85);
      palmOf(kit, 2.1, 1.1, 1.4, 0.75);
      kit.within([1.25, 0, 1.45], -0.7, 1, () => standBeast(kit, 'camel', [0, 0], 0, loadOn(1.36, 0.34, '#8a2f3c', '#e8b94a', '#d8c08a')));
      guardOf(kit, '아랍에미리트', 0.7, 0.6);
    },
    // 알 파히디 요새: 산호돌로 쌓은 네모난 성과 바람탑
    (kit) => {
      const [wall, pale, wood] = ['#d8bf94', '#e6d2aa', '#7a4d2b'];
      const teeth = (w, d, x, y, z) => [[w, d, 0], [w, d, PI], [d, w, PI / 2], [d, w, -PI / 2]].forEach(([wide, deep, turn]) => kit.within([x, y, z], turn, 1, () => {
        const n = Math.max(Math.round(wide / 0.3), 2);
        for (let i = 0; i < n; i += 1) kit.box(0.17, 0.14, 0.12, ((i + 0.5) / n - 0.5) * wide, 0, deep / 2 - 0.06, pale);
      }));
      groundsOf(kit, '#e2cda2', '#ecdcb8');
      kit.box(3.6, 1.25, 2.2, 0, 0.03, -0.95, (x, y, z) => (scatter(Math.floor(x * 5) + Math.floor(y * 7) * 3 + Math.floor(z * 5) * 7) > 0.7 ? pale : wall));
      teeth(3.6, 2.2, 0, 1.28, -0.95);
      // 둥근 탑과 네모난 탑
      kit.tube(0.58, 0.68, 2, -1.7, 0.03, 0.05, wall, 18);
      around(10, (a) => kit.box(0.16, 0.15, 0.1, -1.7 + sin(a) * 0.54, 2.03, 0.05 + cos(a) * 0.54, pale, a));
      [1.05, 1.55].forEach((y) => around(8, (a) => kit.box(0.05, 0.13, 0.06, -1.7 + sin(a) * (0.64 - y * 0.03), y, 0.05 + cos(a) * (0.64 - y * 0.03), '#4a3f38', a)));
      kit.box(1, 1.75, 1, 1.6, 0.03, -1.65, wall);
      teeth(1, 1, 1.6, 1.78, -1.65);
      // 바람탑
      kit.within([0.35, 1.25, -1.35], 0, 1, () => {
        kit.box(0.66, 0.6, 0.66, 0, 0, 0, pale);
        around(4, (a) => kit.within([0, 0.6, 0], a, 1, () => {
          rowOf(4, -0.27, 0.27, (x) => kit.box(0.06, 0.7, 0.06, x, 0, 0.3, pale));
          kit.box(0.5, 0.66, 0.03, 0, 0.02, 0.24, '#6b5a4a');
        }));
        kit.box(0.74, 0.1, 0.74, 0, 1.28, 0, pale);
        [0.35, 0.95].forEach((y) => [0, PI / 2].forEach((a) => kit.within([0, y, 0], a, 1, () => [-0.18, 0.18].forEach((x) => kit.beam([x, 0, -0.5], [x, 0, 0.5], 0.035, wood)))));
      });
      kit.within([0.35, 0.03, 0.15], 0, 1, () => {
        kit.box(1, 1.45, 0.16, 0, 0, 0, pale);
        kit.box(0.6, 0.92, 0.05, 0, 0, 0.09, wood);
        rowOf(4, 0.14, 0.8, (y) => rowOf(4, -0.22, 0.22, (x) => kit.ball(0.022, x, y, 0.125, GOLD, 4)));
        kit.box(0.24, 0.4, 0.03, 0.12, 0, 0.12, toneOf(wood, 0.06));
        kit.box(0.74, 0.07, 0.1, 0, 0.94, 0.09, wood);
        [-0.35, 0, 0.35].forEach((x) => kit.tube(0.001, 0.09, 0.18, x, 1.45, 0, pale, 4, PI / 4));
      });
      [-0.55, 1.2].forEach((x) => kit.box(0.14, 0.22, 0.03, x, 0.72, 0.165, '#4a3f38'));
      // 대포와 마당에 올려둔 배
      [-0.35, 1.05].forEach((x) => kit.within([x, 0.05, 0.75], 0, 1, () => {
        [-0.13, 0.13].forEach((a) => kit.add(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 10).rotateZ(PI / 2), wood, a, 0.13, 0));
        kit.beam([0, 0.2, -0.26], [0, 0.32, 0.42], 0.11, '#3f4448');
      }));
      kit.within([1.6, 0.1, 1.45], 1.95, 1, () => {
        const rib = (i) => { const k = i / 5 - 1; return { z: k * 0.85, wide: 0.29 * (1 - k * k) + 0.01, top: 0.3 + 0.24 * k ** 4, low: 0.02 + 0.2 * k ** 4 }; };
        for (let i = 0; i < 10; i += 1) {
          const [a, b] = [rib(i), rib(i + 1)];
          kit.triangles([a.wide, a.top, a.z, 0, b.low, b.z, 0, a.low, a.z, a.wide, a.top, a.z, b.wide, b.top, b.z, 0, b.low, b.z], '#8a5c34');
          kit.triangles([-a.wide, a.top, a.z, 0, a.low, a.z, 0, b.low, b.z, -a.wide, a.top, a.z, 0, b.low, b.z, -b.wide, b.top, b.z], '#8a5c34');
          kit.triangles([-a.wide, a.top, a.z, -b.wide, b.top, b.z, a.wide, a.top, a.z, a.wide, a.top, a.z, -b.wide, b.top, b.z, b.wide, b.top, b.z], '#c49a68');
          [-1, 1].forEach((s) => kit.beam([s * a.wide, a.top, a.z], [s * b.wide, b.top, b.z], 0.045, '#6b4326'));
        }
        kit.tube(0.025, 0.035, 1.25, 0, 0.3, 0.12, '#6b4326', 6);
        kit.beam([0, 1.05, 0.8], [0, 1.62, -0.55], 0.05, '#e6dcc2');
        [-0.42, 0.42].forEach((z) => kit.box(0.56, 0.09, 0.1, 0, -0.05, z, '#6b4c34'));
      });
      palmOf(kit, -0.95, 0.9, 1.5, 0.75);
      ensignOf(kit, '아랍에미리트', 1.6, 1.8, -1.65, { high: 1.15, k: 0.95 });
      guardOf(kit, '아랍에미리트', -0.02, 1.2);
      guardOf(kit, '아랍에미리트', 0.72, 1.2);
    },
    // 카스르 알 호슨: 둥근 망루에서 자란 하얀 성
    (kit) => {
      const [white, shade, wood] = ['#f7f3e8', '#e4dcc8', '#7a4d2b'];
      const teeth = (w, d, x, y, z) => [[w, d, 0], [w, d, PI], [d, w, PI / 2], [d, w, -PI / 2]].forEach(([wide, deep, turn]) => kit.within([x, y, z], turn, 1, () => {
        const n = Math.max(Math.round(wide / 0.24), 2);
        for (let i = 0; i < n; i += 1) kit.tube(0.02, 0.09, 0.2, ((i + 0.5) / n - 0.5) * wide, 0, deep / 2 - 0.06, white, 4, PI / 4);
      }));
      groundsOf(kit, '#e2cda2', '#ecdcb8', { wide: 1.2 });
      kit.box(3.9, 1.15, 2.1, 0, 0.03, -0.95, white);
      teeth(3.9, 2.1, 0, 1.18, -0.95);
      rowOf(9, -1.6, 1.6, (x) => { if (Math.abs(x) > 0.5) { kit.box(0.1, 0.3, 0.03, x, 0.55, 0.105, '#6b5a4a'); kit.box(0.28, 0.04, 0.03, x, 0.96, 0.105, shade); } });
      // 처음의 망루
      kit.tube(0.56, 0.7, 2.7, -1.55, 0.03, -0.15, white, 20);
      kit.tube(0.66, 0.58, 0.16, -1.55, 2.62, -0.15, shade, 20);
      around(12, (a) => kit.tube(0.02, 0.09, 0.22, -1.55 + sin(a) * 0.58, 2.76, -0.15 + cos(a) * 0.58, white, 4, a + PI / 4));
      around(9, (a) => kit.box(0.06, 0.18, 0.05, -1.55 + sin(a) * 0.6, 2.15, -0.15 + cos(a) * 0.6, '#6b5a4a', a));
      kit.box(0.24, 0.42, 0.24, -1.55, 1.35, 0.52, white);
      // 네모난 탑 둘과 안채
      [[1.6, -0.1, 1.95], [1.6, -1.75, 2.15]].forEach(([x, z, h]) => {
        kit.box(0.95, h, 0.95, x, 0.03, z, white);
        kit.box(1.02, 0.07, 1.02, x, h - 0.28, z, shade);
        teeth(0.95, 0.95, x, h + 0.02, z);
        [0.8, 1.4].forEach((y) => kit.box(0.12, 0.28, 0.03, x, y, z + 0.48, '#6b5a4a'));
      });
      kit.box(1.9, 0.75, 1, 0, 1.15, -1.4, white);
      teeth(1.9, 1, 0, 1.9, -1.4);
      rowOf(5, -0.72, 0.72, (x) => paneOf(kit, x, 1.36, -0.9, 0.17, 0.26, shade, { arch: true }));
      kit.within([0, 0.03, 0.1], 0, 1, () => {
        kit.box(1.1, 1.5, 0.2, 0, 0, 0, white);
        teeth(1.1, 0.2, 0, 1.5, 0);
        kit.archWall(0.84, 1.15, 0.1, 0.56, 0.94, shade, wood, 0, 0, 0.1);
        rowOf(4, 0.14, 0.7, (y) => rowOf(4, -0.2, 0.2, (x) => kit.ball(0.02, x, y, 0.16, GOLD, 4)));
      });
      ensignOf(kit, '아랍에미리트', -1.55, 2.75, -0.15, { high: 1.2, k: 1.05 });
      // 물길과 야자, 우물
      kit.box(0.34, 0.02, 1.5, 1.05, 0.045, 1.35, '#7fc8d0');
      [0.85, 1.25].forEach((x) => kit.box(0.06, 0.06, 1.5, x, 0.04, 1.35, white));
      [[-1.9, 1.2, 1.7], [-1, 1.7, 1.4], [1.85, 1.3, 1.8], [2.2, 0.75, 1.3]].forEach(([x, z, h]) => palmOf(kit, x, z, h, 0.8));
      kit.tube(0.22, 0.24, 0.3, -1.5, 0.05, 1.85, white, 12);
      pairOf(kit, '아랍에미리트', 0.5, 0.6);
    },
    // 카스르 알 와탄: 흰 대리석과 금, 물뜰 너머의 큰 돔
    (kit) => {
      const [white, shade] = ['#fbf8f0', '#e8e0ce'];
      const dome = (x, y, z, r) => {
        kit.tube(r * 1.02, r * 1.06, r * 0.5, x, y, z, white, 18);
        around(8, (a) => kit.box(r * 0.22, r * 0.3, 0.03, x + sin(a) * r * 1.03, y + r * 0.1, z + cos(a) * r * 1.03, LAMP, a));
        kit.tube(r * 1.1, r * 1.1, 0.05, x, y + r * 0.48, z, GOLD, 18);
        domeBy(kit, r, x, y + r * 0.5, z, white, 1.12, true);
        kit.tube(0.003, r * 0.07, r * 0.75, x, y + r * 2.8, z, GOLD, 6);
      };
      groundsOf(kit, '#dfd6bf');
      kit.box(4.9, 0.18, 2, 0, 0.03, -1.3, shade);
      massOf(kit, { w: 4.5, d: 1.5, h: 1.15, y: 0.2, z: -1.35, wall: white, trim: GOLD, cols: 11, ends: 3, rows: 1, arch: true, win: [0.22, 0.52], pier: shade, skip: 0.6, eave: 0 });
      kit.box(4.6, 0.12, 1.6, 0, 1.34, -1.35, white);
      rowOf(22, -2.2, 2.2, (x) => [-0.6, -2.1].forEach((z) => kit.tube(0.01, 0.07, 0.15, x, 1.45, z, white, 4, PI / 4)));
      // 가운데 문
      kit.box(1.5, 1.85, 1.75, 0, 0.2, -1.3, white);
      kit.within([0, 0.2, -0.42], 0, 1, () => {
        kit.archWall(1.3, 1.72, 0.14, 0.82, 1.42, white, '#c8a05a', 0, 0, 0);
        kit.box(1.4, 0.06, 0.06, 0, 1.72, 0.14, GOLD);
        [-0.62, 0.62].forEach((x) => kit.box(0.05, 1.72, 0.05, x, 0, 0.14, GOLD));
        rowOf(4, -0.27, 0.27, (x) => kit.box(0.03, 1.1, 0.03, x, 0, 0.09, GOLD));
        [0.36, 0.76].forEach((y) => kit.box(0.76, 0.03, 0.03, 0, y, 0.09, GOLD));
      });
      dome(0, 2.02, -1.35, 0.62);
      [-1, 1].forEach((s) => {
        dome(s * 1.25, 1.44, -1.35, 0.32);
        massOf(kit, { w: 0.85, d: 1.75, h: 1.4, x: s * 1.98, y: 0.2, z: -1.3, wall: white, trim: GOLD, cols: 2, ends: 3, rows: 1, arch: true, win: [0.2, 0.62], pier: shade, eave: 0.1 });
        dome(s * 1.98, 1.6, -1.3, 0.34);
        palmOf(kit, s * 1.15, 0.5, 1.3, 0.65);
        palmOf(kit, s * 1.15, 1.7, 1.3, 0.65);
        palmOf(kit, s * 2.15, 1.1, 1.5, 0.7);
        kit.box(0.7, 0.05, 1.6, s * 1.65, 0.04, 1.2, GRASS);
        rowOf(5, 0.5, 1.9, (z, i) => kit.ball(0.07, s * 1.35, 0.13, z, i % 2 ? '#c8443a' : '#f3a0b8', 5));
      });
      stairOf(kit, 1.5, 2, 0.08, 0.14, 0, 0.03, -0.28, white);
      // 물뜰
      kit.box(1, 0.08, 1.7, 0, 0.04, 1.2, white);
      kit.box(0.86, 0.02, 1.56, 0, 0.115, 1.2, '#7fc8d0');
      rowOf(4, 0.6, 1.8, (z) => [-0.24, 0.24].forEach((x) => {
        kit.tube(0.008, 0.025, 0.3, x, 0.12, z, '#e4f6fa', 6);
        kit.ball(0.035, x, 0.42, z, '#e4f6fa', 5);
      }));
      [-1, 1].forEach((s) => ensignOf(kit, '아랍에미리트', s * 0.72, 0.05, 2.1, { high: 1.9, k: 0.9 }));
      pairOf(kit, '아랍에미리트', 0.62, 0.2, { late: true });
      pairOf(kit, '아랍에미리트', 0.72, 1.3, { late: true });
    },
  ],
};
// 단계마다 모형의 꼭대기 높이(누르는 상자, 이름표, 카메라가 물러서는 거리에 쓴다)
const COURT_TALLS = {
  대한민국: [2.5, 2.9, 3.7, 3.2], 일본: [2.5, 2.8, 4.3, 2.3], 중국: [2.7, 2.9, 4.5, 3.2], 우즈베키스탄: [1.8, 3.5, 3.6, 3.6], 인도: [2.3, 3.9, 3.9, 4.7],
  이집트: [2.6, 3.8, 3.6, 4.8], 프랑스: [2.8, 4.4, 4.2, 3], 페루: [2.6, 4, 3.9, 4.2], 미국: [2.8, 4.4, 4.7, 3.4], 러시아: [3.3, 4.2, 4.1, 4.7],
  영국: [3.1, 4.8, 4, 3.9], 이탈리아: [2.8, 5.4, 4.2, 4.4], 호주: [2.8, 4.6, 3.1, 4.9], 캄보디아: [3.6, 3.2, 4.1, 5.2], 아랍에미리트: [2.1, 3.2, 4.2, 4.4],
};

/* ---------- 만들기와 키우기에 넣기 ---------- */

// 단계마다 얼마나 빨라지는지 알려주는 말(OFFICE.pace와 맞춘다)
const PACE_WORDS = ['여드레면', '엿새면', '닷새면', '나흘이면'].map((days) => `여기서는 열흘 걸릴 일이 ${days} 끝나요`);
const pitchOf = (land, tier) => `${OFFICES[land][tier][1]}. ${PACE_WORDS[tier]}`.replace('!.', '!');
// 걸리는 시간을 부르는 말. 관저나 빅벤 덕분에 줄어든 만큼 바꿔 적는다(lessOf).
const SPAN_WORDS = [[0.15, '며칠'], [0.33, '열흘'], [0.5, '보름'], [1, '한 달'], [1.5, '한 달 반'], [2, '두 달'], [3, '석 달'], [4, '넉 달'], [5, '다섯 달'], [6, '여섯 달'], [7, '일곱 달'], [8, '여덟 달'], [9, '아홉 달'], [10, '열 달'], [11, '열한 달'], [12, '한 해']];
// takes: 본래 적힌 말, months: 본래 걸리는 달, pace: 몇 배로 줄었는지. '길수록 오래 걸려요'처럼 시간이 아닌 말은 그대로 둔다.
const lessOf = (takes, months, pace) => (pace === 1 || !SPAN_WORDS.some(([, word]) => word === takes) ? takes : SPAN_WORDS.reduce((best, span) => (Math.abs(span[0] - months * pace) < Math.abs(best[0] - months * pace) ? span : best))[1]);
const isOffice = ({ kind }) => kind === 'office';

// 키울수록 커지는 그림: 기와를 인 관아 → 이층 관청 → 기둥이 늘어선 청사 → 깃발을 단 궁
const OFFICE_ICONS = [
  '<path d="M2 24h24v3H2z" fill="#b9b4a6"/><path d="M5 13h18v11H5z" fill="#f3ead8"/><path d="M5 13h2v11H5zM11 13h1.500v11H11zM15.500 13H17v11h-1.500zM21 13h2v11h-2z" fill="#a8483a"/><path d="M12.500 15h3v9h-3z" fill="#6b4326"/><path d="M0 13c4-1 6-4 7-7h14c1 3 3 6 7 7z" fill="#4a5360"/><path d="M6 5h16v2.200H6z" fill="#353c47"/>',
  '<path d="M1 24h26v3H1z" fill="#b9b4a6"/><path d="M4 16h20v8H4z" fill="#f3ead8"/><path d="M8 9h12v5H8z" fill="#f3ead8"/><path d="M4 16h2v8H4zM10 16h1.500v8H10zM16.500 16H18v8h-1.500zM22 16h2v8h-2z" fill="#a8483a"/><path d="M12 17h4v7h-4z" fill="#6b4326"/><path d="M10 10h2.500v3H10zM15.500 10H18v3h-2.500z" fill="#ffd98a"/><path d="M1 16c3-.500 5-1.500 6-3h14c1 1.500 3 2.500 6 3zM5 9c3-1 4-2.500 5-5h8c1 2.500 2 4 5 5z" fill="#4a5360"/><path d="M9 3h10v1.800H9z" fill="#353c47"/>',
  '<path d="M1 24.500h26V27H1z" fill="#b9b4a6"/><path d="M2 12h24v12.500H2z" fill="#e6dcc8"/><path d="M4 14.500h2.500v3H4zM4 19.500h2.500v3H4zM21.500 14.500H24v3h-2.500zM21.500 19.500H24v3h-2.500z" fill="#7fa8c0"/><path d="M8 12h12v12.500H8z" fill="#fbf7ec"/><path d="M8.500 12.500h1.800v12H8.500zM11.900 12.500h1.500v12h-1.500zM14.600 12.500h1.500v12h-1.500zM17.700 12.500h1.800v12h-1.800z" fill="#cfc4ac"/><path d="m6.500 12 7.500-6 7.500 6z" fill="#f3ead8" stroke="#b9ad94"/><path d="M1 10.500h26V12H1z" fill="#d3c8b0"/><circle cx="14" cy="9.500" r="1.400" fill="#e0a83a"/>',
  '<path d="M0 24.500h28V27H0z" fill="#8fb35e"/><path d="M1 14h26v10.500H1z" fill="#fbf7ec"/><path d="M3 16h2.500v3H3zM7 16h2.500v3H7zM18.500 16H21v3h-2.500zM22.500 16H25v3h-2.500zM3 20.500h2.500v3H3zM22.500 20.500H25v3h-2.500z" fill="#7fa8c0"/><path d="M0 14c4-.500 7-2.500 8-5h12c1 2.500 4 4.500 8 5z" fill="#3f7fb0"/><path d="M8 8h12v1.800H8z" fill="#2f6494"/><path d="M10 14h8v10.500h-8z" fill="#f3ead8"/><path d="M10.500 14H12v10.500h-1.500zM13.300 14h1.500v10.500h-1.500zM16 14h1.500v10.500H16z" fill="#cfc4ac"/><path d="M13.500 1h1v7h-1z" fill="#8a8f96"/><path d="M14.500 1.200c2-1 3.500 1 6 0v3.600c-2.500 1-4-1-6 0z" fill="#c8323c"/><path d="M12.800 20h2.500v4.500h-2.500z" fill="#6b4326"/>',
];
// about: 지은 다음 그 건물을 소개하는 말. 나라마다 달라서 건물을 받는 함수다.
RECIPES.office = {
  group: 'office', tab: 'place', name: '관저', called: '관저를', effect: '나라마다 하나예요. 그 나라에서는 무엇이든 더 빨리 지어요', about: ({ home }) => pitchOf(home, 0),
  needs: { wood: 40, stone: 40 }, months: 3, takes: '석 달', seconds: 5, clears: true, icon: OFFICE_ICONS[0],
};
GROWS.office = [
  { needs: { wood: 80, stone: 90, iron: 4 }, months: 5, takes: '다섯 달', seconds: 5.6 },
  { needs: { brick: 80, cement: 50, iron: 8 }, months: 7, takes: '일곱 달', seconds: 6.4 },
  { needs: { brick: 120, cement: 100, iron: 20, money: 300 }, months: 9, takes: '아홉 달', seconds: 7.4 },
].map((step, i) => ({ ...step, name: ({ home }) => OFFICES[home][i + 1][0], gift: ({ home }) => pitchOf(home, i + 1), icon: OFFICE_ICONS[i + 1] }));
GROWN.office = ['office', 'office 1', 'office 2', 'office 3'];
STYLE_NAMES.office = Object.fromEntries(Object.entries(OFFICES).map(([land, steps]) => [land, steps[0][0]]));
// hall: 마당과 층계로 걸어 들어갈 수 있다(halls.js). 이보다 높은 데는 오르지 않는다.
// tread: 이보다 높은 데에는 올라서지 않는다(정자 지붕이나 분수 위로 걸어 다니지 않게). 기둥 위의 마루와 잔디 지붕은 걸어 올라가는 데라서 더 높다.
HOME_SIZE.office = { size: OFFICE.size, tall: 2.6, rank: -0.5, slim: 0, hall: 1.6, tread: 0.95, big: 1.3 };
const HIGH_TREADS = { 'office 캄보디아': 1.35, 'office 3 호주': 1.6 };
Object.entries(COURTS).forEach(([land, steps]) => steps.forEach((make, i) => {
  const name = `${GROWN.office[i]} ${land}`;
  HOME_MODELS[name] = (kit) => kit.within([0, OFFICE.lift, 0], 0, 1, () => make(kit));
  HOME_SIZE[name] = { tall: COURT_TALLS[land][i], ...(name in HIGH_TREADS && { tread: HIGH_TREADS[name] }) };
}));
GROWN.office.forEach((name) => { HOME_MODELS[name] = HOME_MODELS[`${name} 대한민국`]; }); // 이름 없는 땅에 자리를 대볼 때 보이는 모형(짓지는 못한다)
