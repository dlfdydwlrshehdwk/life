// 내 모습: 머리와 옷과 모자. 고를 수 있는 것들, 몸의 조각, 고르는 창. 캐릭터에 입히는 것은 walker.js의 dress가, 무엇을 가졌는지는 life.js가 맡는다.

// 여기 숫자를 바꾸면 느낌이 달라진다.
const GUISE = {
  cloth: 3, // 나라 옷 한 벌을 짓는 데 드는 옷감
  pitch: 9, // 거울 보듯 볼 때 내려다보는 각도
  frame: { face: [1.75, 0.84], hat: [1.95, 0.88], wear: [3, 0.56], dye: [2.7, 0.52] }, // 탭마다 카메라의 거리와 바라보는 높이(키)
};

/* ---------- 고를 수 있는 것 ---------- */

const SKINS = [['#f6d3b3', '밝은 살색'], ['#e9b98f', '살색'], ['#d39d6f', '그을린 살색'], ['#b97f54', '갈색'], ['#8d5a3a', '짙은 갈색'], ['#5f3b27', '아주 짙은 갈색']];
const HAIR_DYES = [['#2b211c', '검은색'], ['#4a3226', '짙은 갈색'], ['#7a4a2a', '갈색'], ['#b5703a', '밝은 갈색'], ['#e0b84e', '금색'], ['#b8433a', '붉은색'], ['#8f949c', '은색'], ['#f3f0e8', '흰색'], ['#3f6fb5', '파란색'], ['#e87fa8', '분홍색']];
const DYES = [['#f7f1e3', '흰색'], ['#2f3440', '먹색'], ['#8a5c34', '갈색'], ['#c8323c', '붉은색'], ['#e8862e', '주황색'], ['#f0b93a', '노란색'], ['#5f8f4a', '풀색'], ['#2f8f8a', '청록색'], ['#4f8fc4', '하늘색'], ['#33508f', '남색'], ['#7a4f9a', '보라색'], ['#e87fa8', '분홍색']];

// 태어날 때의 모습. coat 윗옷, skirt 아래옷, trim 띠의 색은 비어 있으면 그 옷의 본래 색이다. low: 바지인지 치마인지, hat: 비어 있으면 맨머리
const BARE = { skin: '#e9b98f', hair: 'bun', tint: '#4a3226', wear: 'hide', low: 'pants', coat: '', skirt: '', trim: '', hat: '' };

// 머리 모양. 머리의 가운데가 [0, 0.15, 0], 반지름 0.165. hatted: 모자를 썼으면 솟은 머리는 뺀다.
const capOf = (kit, tint) => kit.add(new THREE.SphereGeometry(0.18, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5).rotateX(-0.38), tint, 0, 0.165, -0.012);
// 얼굴만 남기고 머리를 둘러 low까지 내려온 머리카락
const sidesOf = (kit, tint, low) => kit.add(new THREE.CylinderGeometry(0.18, 0.19, 0.2 - low, 14, 1, true, 1, Math.PI * 2 - 2).translate(0, (0.2 + low) / 2, -0.01), tint);
const HAIRS = {
  bun: { name: '상투', make(kit, tint, hatted) {
    capOf(kit, tint);
    if (!hatted) kit.ball(0.07, 0, 0.33, -0.06, tint, 7);
  } },
  short: { name: '짧은 머리', make(kit, tint, hatted) {
    capOf(kit, tint);
    [-1, 1].forEach((side) => kit.box(0.03, 0.09, 0.1, side * 0.168, 0.1, -0.02, tint));
    if (!hatted) [[-0.085, 0.275, 0.1], [0, 0.295, 0.115], [0.085, 0.28, 0.095]].forEach(([x, y, z], i) => kit.ball(0.05, x, y, z, tint, 6 + (i % 2)));
  } },
  bob: { name: '단발', make(kit, tint, hatted) {
    capOf(kit, tint);
    sidesOf(kit, tint, 0.03);
    if (!hatted) kit.box(0.25, 0.055, 0.05, 0, 0.225, 0.13, tint);
  } },
  long: { name: '긴 머리', make(kit, tint, hatted) {
    capOf(kit, tint);
    sidesOf(kit, tint, 0.02);
    kit.box(0.27, 0.25, 0.06, 0, -0.2, -0.15, tint);
    kit.box(0.2, 0.09, 0.05, 0, -0.27, -0.15, tint);
    if (!hatted) kit.box(0.2, 0.05, 0.05, 0.03, 0.235, 0.13, tint);
  } },
  braid: { name: '땋은 머리', make(kit, tint) {
    capOf(kit, tint);
    [0.09, 0.02, -0.05, -0.12, -0.18].forEach((y, i) => kit.ball(0.055 - i * 0.005, 0, y, -0.18 - i * 0.01, tint, 6));
    kit.box(0.09, 0.05, 0.03, 0, -0.25, -0.22, '#c8323c');
    kit.box(0.035, 0.09, 0.022, 0, -0.32, -0.22, '#c8323c');
  } },
  tails: { name: '양갈래', make(kit, tint) {
    capOf(kit, tint);
    [-1, 1].forEach((side) => {
      kit.ball(0.035, side * 0.175, 0.2, -0.05, '#f0b93a', 6);
      kit.beam([side * 0.19, 0.2, -0.05], [side * 0.25, 0.02, -0.03], 0.075, tint);
      kit.ball(0.045, side * 0.25, 0.01, -0.03, tint, 6);
    });
  } },
  curly: { name: '곱슬머리', make(kit, tint, hatted) {
    capOf(kit, tint);
    for (let i = 0; i < 9; i += 1) if (Math.cos(i * 0.698) < 0.6) kit.ball(0.062, Math.sin(i * 0.698) * 0.165, 0.17, Math.cos(i * 0.698) * 0.165 - 0.02, tint, 6);
    if (!hatted) for (let i = 0; i < 11; i += 1) kit.ball(0.07, Math.sin(i * 2.4) * 0.11 * Math.sqrt(i / 4), 0.31 - i * 0.008, Math.cos(i * 2.4) * 0.1 * Math.sqrt(i / 4) - 0.015, tint, 6);
  } },
  crest: { name: '닭벼슬 머리', make(kit, tint, hatted) {
    if (!hatted) for (let i = 0; i < 6; i += 1) kit.within([0, 0.15, 0], 0, 1, () => kit.beam([0, Math.cos(i * 0.42 - 0.75) * 0.15, -Math.sin(i * 0.42 - 0.75) * 0.15], [0, Math.cos(i * 0.42 - 0.75) * (0.27 - i * 0.008), -Math.sin(i * 0.42 - 0.75) * (0.27 - i * 0.008)], 0.062, tint));
  } },
  bald: { name: '민머리', make() {} },
};

/* ---------- 옷 ---------- */

// 몸통의 y 높이에서의 반지름. 몸은 허리가 원점이고 목이 0.31이다.
const girthOf = (y) => 0.17 - (0.055 * (y + 0.03)) / 0.34;
// 몸통에 두르는 띠
const ringOn = (kit, y, high, color, out = 0.007, around = 12) => kit.tube(girthOf(y + high) + out, girthOf(y) + out, high, 0, y, 0, color, around);
// 앞에서 겹쳐 여미는 깃
const collarOn = (kit, color, thick = 0.038) => {
  kit.beam([0.065, 0.305, 0.07], [-0.03, 0.12, 0.148], thick, color);
  kit.beam([-0.065, 0.305, 0.07], [0.04, 0.17, 0.142], thick, color);
};
// 앞이 트인 조끼
const vestOn = (kit, color) => kit.add(new THREE.CylinderGeometry(0.124, 0.178, 0.31, 12, 1, true, 0.5, Math.PI * 2 - 1).translate(0, 0.142, 0), color);
const buttonsOn = (kit, color, x = 0, list = [0.22, 0.14, 0.02]) => list.forEach((y) => kit.ball(0.013, x, y, girthOf(y) + 0.004, color, 5));
// 어깨에서 허리로 비스듬히 두른 천
const drapeOn = (kit, color, thick = 0.08) => {
  kit.beam([0.09, 0.3, 0.03], [-0.1, 0.03, 0.135], thick, color);
  kit.beam([0.09, 0.3, -0.03], [0.09, 0.02, -0.15], thick * 1.2, color);
};
// 어깨에서 등으로 늘어뜨린 망토
const capeOn = (kit, color, inside) => {
  kit.add(new THREE.CylinderGeometry(0.13, 0.27, 0.56, 14, 1, true, Math.PI * 0.62, Math.PI * 0.76 + 0.7).translate(0, 0.02, -0.02), color);
  kit.add(new THREE.CylinderGeometry(0.268, 0.128, 0.56, 14, 1, true, Math.PI * 0.62, Math.PI * 0.76 + 0.7).rotateX(Math.PI).rotateY(Math.PI).translate(0, 0.02, -0.02), inside);
  kit.tube(0.1, 0.15, 0.05, 0, 0.27, 0, color, 12);
};
const checkOf = (one, two, many = 14, tall = 0.035) => (x, y, z) => ((Math.floor((Math.atan2(x, z) / (Math.PI * 2) + 1) * many) + Math.floor(y / tall)) % 2 ? one : two);

// 옷 한 벌. land: 어느 나라 옷인지(그 나라의 부탁을 들어준 다음 옷감으로 짓는다. 없으면 처음부터 입을 수 있다), colors: [윗옷, 아래옷, 띠]의 본래 색, hat: 같이 생기는 모자의 이름, hatColor: 그 색
// sleeve: 소매('cap' 짧은, 'long' 긴, 'wide' 넓은), leg: 바지('bare' 맨다리, 'slim', 'wide', 'short'), full: 치마의 아래폭, gown: 바지를 입어도 내려오는 옷자락의 길이(1이면 발목), shoe: 신의 색, secret: 비밀을 푼 다음에만 생기는 옷인지, mall: 백화점에서만 파는 옷이면 그 값(냥)
// more(kit, { coat, skirt, trim }, 치마인지): 몸통에 더하는 것
const WEARS = {
  hide: { name: '가죽옷', colors: ['#b9824a', '#8a5c34', '#e6d3a4'], sleeve: 'cap', leg: 'bare', full: 0.22, shoe: '#8a5c34', more(kit, { coat, skirt, trim }) {
    kit.tube(0.146, 0.152, 0.035, 0, 0.08, 0, trim, 9);
    for (let i = 0; i < 9; i += 1) kit.box(0.06, 0.07, 0.03, Math.sin(i * 0.698) * 0.155, -0.085, Math.cos(i * 0.698) * 0.155, i % 2 ? skirt : coat, i * 0.698);
    kit.beam([-0.1, 0.3, 0.06], [0.08, 0.1, 0.13], 0.035, skirt);
  } },
  shirt: { name: '셔츠', colors: ['#4f8fb5', '#4a5568', '#f3efe4'], sleeve: 'long', leg: 'slim', full: 0.21, shoe: '#6b4428', more(kit, { trim, skirt }) {
    [-1, 1].forEach((side) => kit.beam([side * 0.02, 0.275, 0.115], [side * 0.085, 0.3, 0.06], 0.035, trim));
    buttonsOn(kit, trim);
    ringOn(kit, -0.032, 0.05, skirt);
    kit.box(0.05, 0.05, 0.02, 0.07, 0.15, 0.115, trim);
  } },
  overall: { name: '멜빵옷', colors: ['#e8b83e', '#3f5f9a', '#f3efe4'], sleeve: 'cap', leg: 'slim', full: 0.24, shoe: '#6b4428', more(kit, { skirt, trim }) {
    ringOn(kit, -0.034, 0.14, skirt);
    kit.box(0.15, 0.13, 0.03, 0, 0.09, 0.135, skirt);
    [-1, 1].forEach((side) => {
      kit.beam([side * 0.06, 0.21, 0.13], [side * 0.075, 0.315, 0.03], 0.032, skirt);
      kit.beam([side * 0.075, 0.315, 0.03], [side * 0.05, 0.08, -0.15], 0.032, skirt);
      kit.ball(0.016, side * 0.055, 0.2, 0.155, trim, 5);
    });
    kit.box(0.07, 0.05, 0.02, 0, 0.115, 0.152, trim);
  } },
  hood: { name: '모자 달린 옷', colors: ['#d9776a', '#4a5568', '#f7f1e3'], sleeve: 'long', leg: 'slim', full: 0.22, shoe: '#f3efe4', more(kit, { coat, trim }) {
    kit.add(new THREE.SphereGeometry(0.115, 10, 7).scale(1.15, 0.75, 0.8), coat, 0, 0.29, -0.075);
    kit.tube(0.095, 0.125, 0.05, 0, 0.27, 0.01, coat, 10);
    [-1, 1].forEach((side) => kit.beam([side * 0.035, 0.275, 0.115], [side * 0.04, 0.17, 0.142], 0.014, trim));
    kit.box(0.15, 0.075, 0.03, 0, 0, 0.148, coat);
    kit.box(0.15, 0.012, 0.034, 0, 0.075, 0.147, trim);
  } },
  dots: { name: '점박이 옷', colors: ['#e87fa8', '#e87fa8', '#fbf8f0'], sleeve: 'cap', leg: 'slim', full: 0.27, shoe: '#c8323c', more(kit, { trim }) {
    kit.tube(0.075, 0.12, 0.035, 0, 0.275, 0, trim, 12);
    for (let i = 0; i < 16; i += 1) {
      const [y, a] = [0.02 + (i % 4) * 0.066, i * 1.57 + (i % 4) * 0.8];
      kit.ball(0.017, Math.sin(a) * girthOf(y), y, Math.cos(a) * girthOf(y), trim, 5);
    }
  } },
  // 백화점에서 사는 옷
  track: { mall: 60, name: '운동복', colors: ['#c8323c', '#2f3440', '#fbf8f0'], hat: '야구 모자', hatColor: '#33508f', sleeve: 'long', leg: 'slim', full: 0.21, shoe: '#fbf8f0', more(kit, { skirt, trim }) {
    kit.beam([0, 0.3, 0.11], [0, -0.02, 0.166], 0.014, trim);
    kit.tube(0.082, 0.112, 0.045, 0, 0.268, 0, skirt, 11);
    [-1, 1].forEach((side) => [0, 0.024].forEach((z) => kit.beam([side * 0.118, 0.27, 0.05 + z], [side * 0.166, -0.02, 0.03 + z], 0.011, trim)));
    ringOn(kit, -0.034, 0.035, skirt);
  } },
  denim: { mall: 80, name: '청재킷', colors: ['#5f8fb8', '#33507a', '#e8c86a'], hat: '헤드폰', hatColor: '#c8323c', sleeve: 'long', leg: 'slim', full: 0.22, shoe: '#c9a566', more(kit, { coat, trim }) {
    kit.box(0.09, 0.27, 0.03, 0, 0.02, 0.135, '#fbf8f0');
    [-1, 1].forEach((side) => {
      kit.beam([side * 0.028, 0.285, 0.1], [side * 0.09, 0.27, 0.075], 0.04, toneOf(coat, 0.07));
      kit.beam([side * 0.052, 0.26, 0.118], [side * 0.052, 0, 0.16], 0.014, trim);
      kit.box(0.055, 0.05, 0.02, side * 0.095, 0.15, 0.108, toneOf(coat, 0.07));
      kit.ball(0.009, side * 0.095, 0.185, 0.122, trim, 5);
    });
    ringOn(kit, -0.034, 0.035, toneOf(coat, -0.06));
  } },
  raincoat: { mall: 90, name: '노란 비옷', colors: ['#f0c63a', '#3f5f7a', '#fbf8f0'], hat: '비옷 모자', hatColor: '#f0c63a', sleeve: 'long', leg: 'slim', full: 0.24, gown: 0.62, shoe: '#c8323c', more(kit, { coat, trim }) {
    kit.tube(0.085, 0.128, 0.05, 0, 0.262, 0, toneOf(coat, -0.05), 11);
    [0.2, 0.11, 0.02].forEach((y) => kit.beam([-0.035, y, girthOf(y) + 0.008], [0.035, y, girthOf(y) + 0.008], 0.018, trim));
    [-1, 1].forEach((side) => kit.box(0.07, 0.06, 0.03, side * 0.085, -0.02, 0.142, toneOf(coat, -0.05)));
  } },
  trench: { mall: 160, name: '트렌치코트', colors: ['#cbab7a', '#4a4238', '#8a6238'], hat: '선글라스', hatColor: '#1f2229', sleeve: 'long', leg: 'slim', full: 0.24, gown: 0.78, shoe: '#3a2f28', more(kit, { coat, trim }) {
    kit.box(0.075, 0.09, 0.03, 0, 0.215, 0.113, '#fbf8f0');
    [-1, 1].forEach((side) => {
      kit.beam([side * 0.075, 0.3, 0.06], [side * 0.02, 0.12, 0.152], 0.05, toneOf(coat, 0.05));
      [0.13, 0.06].forEach((y) => kit.ball(0.013, side * 0.058, y, girthOf(y) - 0.006, trim, 5));
      kit.box(0.05, 0.022, 0.09, side * 0.115, 0.272, 0, toneOf(coat, -0.06));
    });
    ringOn(kit, -0.012, 0.036, trim, 0.011);
    kit.box(0.046, 0.044, 0.02, 0, -0.016, 0.178, '#e8c86a');
  } },
  suit: { mall: 200, name: '정장', colors: ['#2f3a52', '#2f3a52', '#c8323c'], hat: '중절모', hatColor: '#2f3440', sleeve: 'long', leg: 'slim', full: 0.19, shoe: '#1f2229', more(kit, { coat, trim }) {
    kit.box(0.08, 0.17, 0.03, 0, 0.135, 0.12, '#fbf8f0');
    kit.beam([0, 0.275, 0.122], [0, 0.12, 0.146], 0.03, trim);
    kit.ball(0.02, 0, 0.275, 0.12, trim, 6);
    [-1, 1].forEach((side) => kit.beam([side * 0.075, 0.3, 0.062], [side * 0.022, 0.1, 0.154], 0.046, toneOf(coat, 0.06)));
    buttonsOn(kit, '#e8c86a', 0, [0.07, 0.02]);
    kit.box(0.04, 0.022, 0.02, 0.09, 0.185, 0.106, '#fbf8f0');
  } },
  party: { mall: 260, name: '반짝이 옷', colors: ['#7a2f7a', '#7a2f7a', '#f0d98a'], hat: '깃털 머리띠', hatColor: '#f0d98a', sleeve: 'cap', leg: 'slim', full: 0.33, shoe: '#e8c86a', more(kit, { trim }) {
    for (let i = 0; i < 26; i += 1) {
      const [y, a] = [0.01 + (i % 5) * 0.055, i * 2.4];
      kit.ball(0.011, Math.sin(a) * girthOf(y), y, Math.cos(a) * girthOf(y), i % 3 ? trim : '#fbf8f0', 4);
    }
    ringOn(kit, -0.034, 0.045, trim);
    kit.tube(0.076, 0.104, 0.028, 0, 0.29, 0, trim, 12);
  } },
  // 그믐회와 달을 훔치면 받는 옷, 달을 지키면 받는 옷(chance.js)
  moonthief: { secret: true, name: '그믐회 망토', colors: ['#24273c', '#1c1e30', '#8f97b8'], hat: '그믐회 두건', hatColor: '#24273c', sleeve: 'wide', leg: 'slim', full: 0.24, gown: 0.55, shoe: '#17182a', more(kit, { coat, trim }) {
    capeOn(kit, coat, '#1c1e30');
    kit.add(new THREE.TorusGeometry(0.036, 0.012, 5, 10, 4).rotateZ(-2), '#e6ebee', 0, 0.21, 0.155);
    ringOn(kit, -0.034, 0.05, trim);
  } },
  moonlight: { secret: true, name: '달빛 망토', colors: ['#dfe6f7', '#8f9fd0', '#f0d98a'], hat: '초승달 머리띠', hatColor: '#f0d98a', sleeve: 'wide', leg: 'wide', full: 0.27, gown: 0.6, shoe: '#c9d3ee', more(kit, { coat, skirt, trim }) {
    capeOn(kit, coat, skirt);
    kit.add(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 14).rotateX(Math.PI / 2), trim, 0, 0.21, 0.15);
    ringOn(kit, -0.034, 0.05, trim);
    for (let i = 0; i < 12; i += 1) kit.ball(0.012, Math.sin(i * 2.4) * 0.17, -0.1 + 0.025 * i, -0.13 - 0.05 * Math.abs(Math.cos(i * 2.4)), '#fbf8f0', 4); // 등에 뿌린 별
  } },
  대한민국: { land: '대한민국', name: '한복', colors: ['#f3efe4', '#4f7fb5', '#d2554b'], hat: '갓', hatColor: '#2f2a28', sleeve: 'wide', leg: 'wide', full: 0.28, shoe: '#f7f1e3', more(kit, { skirt, trim }, skirted) {
    if (skirted) ringOn(kit, -0.034, 0.17, skirt, 0.008, 14); // 치마는 가슴까지 올려 입는다.
    collarOn(kit, '#fbf8f0');
    kit.box(0.085, 0.035, 0.03, 0.04, 0.15, 0.14, trim);
    kit.box(0.032, 0.2, 0.018, 0.03, -0.04, 0.17, trim);
    kit.box(0.03, 0.14, 0.018, 0.07, 0.015, 0.158, trim);
  } },
  일본: { land: '일본', name: '기모노', colors: ['#4a5a8c', '#33406b', '#e9e2d0'], hat: '삿갓', hatColor: '#c9a566', sleeve: 'wide', leg: 'wide', full: 0.19, shoe: '#c9a566', more(kit, { coat, trim }, skirted) {
    collarOn(kit, trim, 0.034);
    ringOn(kit, 0.02, skirted ? 0.11 : 0.05, trim, 0.009);
    if (skirted) kit.box(0.17, 0.1, 0.05, 0, 0.02, -0.17, coat);
  } },
  중국: { land: '중국', name: '치파오', colors: ['#c23f35', '#7d2a26', '#e8b94a'], hat: '비단 모자', hatColor: '#33302f', sleeve: 'long', leg: 'slim', full: 0.18, shoe: '#33302f', more(kit, { trim }) {
    kit.tube(0.07, 0.078, 0.045, 0, 0.29, 0, trim, 10);
    kit.beam([0, 0.295, 0.1], [0.1, 0.2, 0.085], 0.02, trim);
    kit.beam([0.1, 0.2, 0.085], [0.13, -0.02, 0.1], 0.02, trim);
    [[0.03, 0.27, 0.115], [0.085, 0.22, 0.1], [0.115, 0.12, 0.095]].forEach(([x, y, z]) => kit.ball(0.017, x, y, z, trim, 5));
    ringOn(kit, -0.034, 0.03, trim);
  } },
  우즈베키스탄: { land: '우즈베키스탄', name: '차판', colors: ['#2f7fa8', '#7a3f9a', '#e8a02e'], hat: '도피', hatColor: '#26344f', sleeve: 'long', leg: 'slim', full: 0.23, gown: 0.7, stripes: true, shoe: '#5f3b27', more(kit, { trim }) {
    collarOn(kit, trim, 0.03);
    ringOn(kit, 0.05, 0.05, trim, 0.01, 16);
    kit.box(0.06, 0.13, 0.025, -0.06, -0.07, 0.172, trim);
  } },
  인도: { land: '인도', name: '쿠르타와 사리', colors: ['#f3e3c0', '#d9782e', '#b8332b'], hat: '터번', hatColor: '#c8323c', sleeve: 'cap', leg: 'slim', full: 0.23, gown: 0.45, shoe: '#8a4f28', more(kit, { skirt, trim }, skirted) {
    if (skirted) {
      drapeOn(kit, skirt, 0.1);
      kit.beam([0.055, 0.3, 0.055], [-0.13, 0.05, 0.13], 0.022, trim);
      return;
    }
    kit.box(0.03, 0.16, 0.02, 0, 0.14, 0.125, trim);
    kit.tube(0.07, 0.08, 0.03, 0, 0.295, 0, trim, 10);
    buttonsOn(kit, '#f0c65c', 0, [0.27, 0.21, 0.16]);
  } },
  이집트: { land: '이집트', name: '갈라베야', colors: ['#f5efe0', '#efe6d0', '#2f8f8a'], hat: '두건', hatColor: '#f8f3e6', sleeve: 'wide', leg: 'slim', full: 0.25, gown: 0.95, shoe: '#a9743f', more(kit, { trim }) {
    kit.tube(0.075, 0.095, 0.03, 0, 0.285, 0, trim, 10);
    [-1, 1].forEach((side) => kit.beam([side * 0.035, 0.29, 0.105], [side * 0.008, 0.12, 0.146], 0.018, trim));
  } },
  프랑스: { land: '프랑스', name: '줄무늬 셔츠', colors: ['#f3efe4', '#33507f', '#c8323c'], hat: '베레모', hatColor: '#b8332b', sleeve: 'long', leg: 'slim', full: 0.22, shoe: '#3a2f28', more(kit, { skirt, trim }) {
    [0, 0.065, 0.13, 0.195].forEach((y) => ringOn(kit, y, 0.025, skirt, 0.004));
    kit.tube(0.075, 0.115, 0.05, 0, 0.265, 0, trim, 10);
    kit.beam([0.02, 0.27, 0.11], [0.05, 0.17, 0.142], 0.04, trim);
  } },
  페루: { land: '페루', name: '판초', colors: ['#c8323c', '#3a3340', '#e8a02e'], hat: '귀마개 모자', hatColor: '#2f8f8a', sleeve: 'long', leg: 'slim', full: 0.27, shoe: '#8a5c34', more(kit, { coat, skirt, trim }) {
    const at = (y) => 0.25 - (0.17 * (y - 0.06)) / 0.25;
    kit.tube(at(0.31), at(0.06), 0.25, 0, 0.06, 0, coat, 12);
    [[0.06, trim], [0.11, skirt], [0.135, trim], [0.2, '#2f8f8a']].forEach(([y, color]) => kit.tube(at(y + 0.022) + 0.005, at(y) + 0.005, 0.022, 0, y, 0, color, 12));
  } },
  러시아: { land: '러시아', name: '루바시카', colors: ['#c8323c', '#2f4f8a', '#f3efe4'], hat: '털모자', hatColor: '#7a5a42', sleeve: 'long', leg: 'wide', full: 0.28, gown: 0.3, shoe: '#33302f', more(kit, { skirt, trim }, skirted) {
    kit.tube(0.072, 0.082, 0.04, 0, 0.285, 0, trim, 10);
    if (skirted) {
      ringOn(kit, -0.034, 0.2, skirt, 0.008);
      [-1, 1].forEach((side) => kit.beam([side * 0.06, 0.17, 0.13], [side * 0.075, 0.315, 0.03], 0.03, skirt));
      kit.box(0.03, 0.2, 0.02, 0, -0.03, 0.17, trim);
      return;
    }
    kit.box(0.032, 0.17, 0.02, -0.05, 0.13, 0.118, trim);
    ringOn(kit, 0.045, 0.028, trim, 0.01);
    ringOn(kit, -0.034, 0.035, trim, 0.009);
  } },
  미국: { land: '미국', name: '카우보이 옷', colors: ['#c04a3a', '#3f5f9a', '#f3efe4'], hat: '카우보이 모자', hatColor: '#b98449', sleeve: 'long', leg: 'slim', full: 0.23, shoe: '#7a4f2e', more(kit, { trim }) {
    vestOn(kit, '#8a5c34');
    kit.tube(0.078, 0.115, 0.05, 0, 0.262, 0, trim, 10);
    kit.beam([0, 0.27, 0.105], [0, 0.17, 0.142], 0.055, trim);
    ringOn(kit, -0.02, 0.035, '#5f3b27', 0.012);
    kit.box(0.05, 0.04, 0.02, 0, -0.022, 0.18, '#f0c65c');
  } },
  호주: { land: '호주', name: '탐험가 옷', colors: ['#d9b45a', '#6b5a3c', '#2f6f4a'], hat: '코르크 모자', hatColor: '#9a6a3c', sleeve: 'cap', leg: 'short', full: 0.21, shoe: '#6b4428', more(kit, { coat, skirt, trim }) {
    [-1, 1].forEach((side) => {
      kit.beam([side * 0.015, 0.27, 0.118], [side * 0.085, 0.3, 0.06], 0.036, coat);
      kit.box(0.062, 0.062, 0.022, side * 0.062, 0.13, 0.118, skirt);
    });
    kit.tube(0.076, 0.1, 0.03, 0, 0.275, 0, trim, 10);
    ringOn(kit, -0.005, 0.034, skirt, 0.009);
    kit.box(0.04, 0.036, 0.02, 0, -0.006, 0.172, '#f0c65c');
  } },
  영국: { land: '영국', name: '트위드 재킷', colors: ['#6f7f5a', '#4a4640', '#b8332b'], hat: '중산모', hatColor: '#2f2a28', sleeve: 'long', leg: 'slim', full: 0.21, gown: 0.18, shoe: '#3a2f28', more(kit, { skirt, trim }) {
    kit.add(new THREE.CylinderGeometry(0.118, 0.142, 0.17, 12, 1, true, -0.42, 0.84).translate(0, 0.226, 0), '#fbf8f0');
    kit.beam([0, 0.29, 0.112], [0, 0.15, 0.148], 0.03, trim);
    [-1, 1].forEach((side) => kit.beam([side * 0.075, 0.3, 0.06], [side * 0.02, 0.13, 0.148], 0.036, skirt));
    buttonsOn(kit, '#f0c65c', 0, [0.09, 0.02]);
    kit.box(0.04, 0.03, 0.02, 0.075, 0.19, 0.105, trim);
  } },
  이탈리아: { land: '이탈리아', name: '곤돌라 사공 옷', colors: ['#f7f1e3', '#2b3a4f', '#c8323c'], hat: '리본 밀짚모자', hatColor: '#e6c67a', sleeve: 'wide', leg: 'slim', full: 0.26, shoe: '#3a2f28', more(kit, { skirt, trim }) {
    [0.12, 0.18].forEach((y) => ringOn(kit, y, 0.022, trim, 0.003));
    vestOn(kit, skirt);
    ringOn(kit, -0.02, 0.06, trim, 0.012);
    kit.box(0.045, 0.15, 0.022, -0.09, -0.12, 0.155, trim);
  } },
  캄보디아: { land: '캄보디아', name: '크메르 비단옷', colors: ['#c8323c', '#7a3f9a', '#f0b93a'], hat: '크라마', hatColor: '#c8323c', sleeve: 'cap', leg: 'wide', full: 0.2, shoe: '#c9a566', more(kit, { trim }) {
    drapeOn(kit, trim, 0.05);
    kit.tube(0.09, 0.132, 0.045, 0, 0.25, 0, trim, 12);
    ringOn(kit, 0, 0.045, trim, 0.012);
    kit.box(0.045, 0.2, 0.022, 0, -0.17, 0.175, trim);
  } },
  아랍에미리트: { land: '아랍에미리트', name: '칸두라', colors: ['#fbf8f0', '#f3efe4', '#8a2f3c'], hat: '구트라', hatColor: '#fbf8f0', sleeve: 'long', leg: 'slim', full: 0.23, gown: 0.95, shoe: '#8a5c34', more(kit, { trim }) {
    kit.tube(0.072, 0.08, 0.035, 0, 0.29, 0, trim, 10);
    kit.beam([0, 0.29, 0.1], [0, 0.03, 0.166], 0.016, trim);
    kit.tube(0.008, 0.022, 0.06, 0, -0.02, 0.172, trim, 6);
  } },
};

// 마을 사람이 쓰지 않는 모자들. 바닥은 머리 꼭대기쯤(homes.js의 HATS와 같다)
const MORE_HATS = {
  track(kit, hat, trim) {
    kit.add(new THREE.SphereGeometry(0.184, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.92, 1), hat, 0, 0.865, -0.01);
    kit.add(new THREE.CylinderGeometry(0.135, 0.135, 0.018, 12, 1, false, -Math.PI / 2, Math.PI).scale(1, 1, 1.15), hat, 0, 0.885, 0.135);
    kit.ball(0.02, 0, 1.03, -0.01, trim, 5);
    kit.box(0.07, 0.05, 0.02, 0, 0.93, 0.163, trim);
  },
  denim(kit, hat) {
    kit.add(new THREE.TorusGeometry(0.196, 0.018, 6, 16, Math.PI), '#2f3440', 0, 0.83, -0.01);
    [-1, 1].forEach((side) => {
      kit.add(new THREE.CylinderGeometry(0.055, 0.055, 0.045, 12).rotateZ(Math.PI / 2), hat, side * 0.19, 0.815, -0.005);
      kit.add(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 10).rotateZ(Math.PI / 2), '#fbf8f0', side * 0.193, 0.815, -0.005);
    });
  },
  raincoat(kit, hat) {
    kit.add(new THREE.SphereGeometry(0.19, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.9, 1), hat, 0, 0.87, -0.01);
    kit.add(new THREE.CylinderGeometry(0.19, 0.285, 0.05, 14).rotateX(0.16), hat, 0, 0.885, -0.03);
  },
  trench(kit, hat) {
    [-1, 1].forEach((side) => {
      kit.box(0.092, 0.058, 0.02, side * 0.056, 0.795, 0.166, hat);
      kit.beam([side * 0.1, 0.835, 0.155], [side * 0.172, 0.83, -0.02], 0.014, hat);
    });
    kit.box(0.03, 0.014, 0.02, 0, 0.83, 0.17, hat);
  },
  suit(kit, hat, trim) {
    kit.tube(0.265, 0.265, 0.018, 0, 0.94, 0, hat, 16);
    kit.tube(0.145, 0.165, 0.13, 0, 0.95, 0, hat, 12);
    kit.box(0.05, 0.02, 0.24, 0, 1.066, 0, toneOf(hat, -0.05));
    kit.tube(0.166, 0.169, 0.034, 0, 0.955, 0, trim, 12);
  },
  party(kit, hat) {
    kit.add(new THREE.TorusGeometry(0.184, 0.015, 5, 22).rotateX(Math.PI / 2 - 0.1), hat, 0, 0.9, -0.012);
    [-0.5, 0, 0.5].forEach((lean, i) => kit.within([0.12, 0.9, 0.1], 0.6, 1, () => kit.beam([0, 0, 0], [lean * 0.12, 0.26 - 0.04 * Math.abs(i - 1), -0.05], 0.035, i === 1 ? '#fbf8f0' : hat)));
    kit.ball(0.03, 0.12, 0.91, 0.12, '#e8413c', 6);
  },
  moonthief(kit, hat) {
    kit.add(new THREE.SphereGeometry(0.205, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.6).rotateX(-0.62), hat, 0, 0.835, -0.025);
    kit.add(new THREE.ConeGeometry(0.095, 0.19, 9).rotateX(-0.7), hat, 0, 1.03, -0.13);
  },
  moonlight(kit, hat) {
    kit.add(new THREE.TorusGeometry(0.184, 0.015, 5, 22).rotateX(Math.PI / 2 - 0.1), hat, 0, 0.885, -0.012);
    kit.add(new THREE.TorusGeometry(0.05, 0.017, 5, 12, 4).rotateZ(-0.45), '#fbf8f0', 0, 0.955, 0.17);
    [-1, 1].forEach((side) => [0.6, 1.2].forEach((a) => kit.ball(0.02, side * Math.sin(a) * 0.187, 0.904 - 0.012 * a, Math.cos(a) * 0.187 - 0.012, '#fbf8f0', 5)));
  },
  영국(kit, hat, trim) {
    kit.tube(0.225, 0.225, 0.02, 0, 0.94, 0, hat, 14);
    kit.add(new THREE.SphereGeometry(0.17, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.95, 1), hat, 0, 0.95, 0);
    kit.tube(0.171, 0.174, 0.035, 0, 0.955, 0, trim, 12);
  },
  이탈리아(kit, hat, trim) {
    kit.tube(0.27, 0.27, 0.02, 0, 0.945, 0, hat, 15);
    kit.tube(0.15, 0.156, 0.1, 0, 0.955, 0, hat, 12);
    kit.tube(0.158, 0.16, 0.045, 0, 0.965, 0, trim, 12);
    [-0.03, 0.03].forEach((x) => kit.beam([x, 0.97, -0.16], [x * 2, 0.78, -0.27], 0.03, trim));
  },
  캄보디아(kit, hat) {
    kit.tube(0.186, 0.19, 0.075, 0, 0.86, 0, checkOf(hat, '#fbf8f0', 14, 0.025), 28);
    kit.add(new THREE.SphereGeometry(0.183, 14, 6, 0, Math.PI * 2, 0, Math.PI * 0.4), checkOf(hat, '#fbf8f0', 10, 0.03), 0, 0.835, 0);
    [-1, 1].forEach((side) => kit.beam([side * 0.02, 0.87, -0.18], [side * 0.08, 0.72, -0.24], 0.045, hat));
  },
  아랍에미리트(kit, hat, trim) {
    kit.add(new THREE.SphereGeometry(0.193, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.5).rotateX(-0.25), hat, 0, 0.845, -0.015);
    kit.box(0.35, 0.29, 0.05, 0, 0.6, -0.15, hat);
    [-1, 1].forEach((side) => kit.box(0.045, 0.24, 0.15, side * 0.178, 0.63, -0.07, hat));
    [0.92, 0.945].forEach((y) => kit.add(new THREE.TorusGeometry(0.177, 0.014, 5, 16).rotateX(Math.PI / 2), trim === '#8a2f3c' ? '#2b211c' : trim, 0, y, -0.02));
  },
};
// 처음부터 쓸 수 있는 모자
const PLAIN_HATS = {
  straw: { name: '밀짚모자', color: '#e6c67a', make(kit, hat, trim) {
    kit.tube(0.31, 0.33, 0.02, 0, 0.94, 0, hat, 15);
    kit.tube(0.11, 0.16, 0.13, 0, 0.95, 0, hat, 11);
    kit.tube(0.157, 0.164, 0.035, 0, 0.96, 0, trim, 11);
  } },
  knit: { name: '털실 모자', color: '#c8443a', make(kit, hat, trim) {
    kit.add(new THREE.SphereGeometry(0.19, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5).rotateX(-0.2), hat, 0, 0.85, -0.01);
    kit.tube(0.194, 0.196, 0.055, 0, 0.855, 0, trim, 12);
    kit.ball(0.05, 0, 1.055, -0.03, trim, 7);
  } },
};
const TOP_NAMES = { band: '머리띠', braid: '댕기', wreath: '화관', scarf: '두건', jewel: '머리 장식', witch: '마녀 모자', gourd: '호박 탈', santa: '산타 모자', party: '고깔모자' };

// 축제 옷은 그 축제가 열리는 나라의 옷을 축제의 색으로 입은 것이다. 이름은 'feast 축제 이름'
const feastOf = (id) => (id.startsWith('feast ') ? FEASTS[id.slice(6)] : null);
const landOfFeast = ({ seat }) => VILLAGES[seat].home;
function wearOf(id) {
  const feast = feastOf(id);
  if (!feast) return WEARS[id] || WEARS.hide;
  const { coat, skirt, trim, wide = 1 } = feast.wear[0];
  const wear = WEARS[landOfFeast(feast)];
  return { ...wear, name: `${feast.name} 옷`, colors: [coat, skirt, trim], full: Math.min(wear.full * wide, 0.34) };
}
// 모자 하나: { name, color, make }. 없으면 null
function hatBy(id) {
  if (!id) return null;
  if (PLAIN_HATS[id]) return PLAIN_HATS[id];
  const feast = feastOf(id);
  const { hat, top } = feast?.wear[0] || {};
  if (top in TOP_NAMES) return { name: `${feast.name} ${TOP_NAMES[top]}`, color: hat, make: FEAST_TOPS[top] };
  const land = feast ? landOfFeast(feast) : id;
  if (!WEARS[land]?.hat) return null;
  return { name: feast ? `${feast.name} 모자` : WEARS[land].hat, color: hat || WEARS[land].hatColor, make: MORE_HATS[land] || HATS[land] };
}

/* ---------- 몸의 조각 ---------- */

// 고른 것을 그릴 수 있는 값으로 푼다. warm: 털옷을 껴입었으면 밖으로 튀어나오는 것을 뺀다.
function figureOf(guise, warm) {
  const wear = wearOf(guise.wear);
  const [coat, skirt, trim] = wear.colors.map((color, i) => guise[['coat', 'skirt', 'trim'][i]] || color);
  const skirted = guise.low === 'skirt';
  const flap = (!warm && ((skirted && { wide: wear.full, long: 0.92, color: skirt, hem: trim }) || (wear.gown && { wide: 0.17 + 0.07 * wear.gown, long: wear.gown, color: coat, hem: trim }))) || null; // 허리 아래로 내려오는 자락
  return { ...guise, wear, coat, skirt, trim, skirted, warm, flap, cap: warm ? null : hatBy(guise.hat) };
}
// 캐릭터의 관절마다 조각을 만든다. walker.js가 부른다. side: 왼쪽 -1, 오른쪽 1
const FIGURE = {
  body(kit, { wear, coat, skirt, trim, skirted, warm }) {
    kit.tube(0.115, 0.17, 0.34, 0, -0.03, 0, wear.stripes ? checkOf(coat, skirt, 9, 9) : coat, wear.stripes ? 18 : 9);
    if (!warm) wear.more(kit, { coat, skirt, trim }, skirted);
    // 등에 멘 자루
    kit.ball(0.105, 0, 0.17, -0.17, '#a58a5c', 8);
    kit.tube(0.03, 0.05, 0.05, 0, 0.26, -0.17, '#e6d3a4', 7);
  },
  head(kit, { skin, hair, tint, trim, cap, warm }) {
    kit.ball(0.165, 0, 0.15, 0, skin, 12);
    [-1, 1].forEach((side) => {
      kit.ball(0.02, side * 0.06, 0.15, 0.152, '#2b211c', 6);
      kit.ball(0.03, side * 0.165, 0.14, 0, skin, 6);
    });
    kit.ball(0.02, 0, 0.115, 0.165, new THREE.Color(skin).multiplyScalar(0.86).getStyle(), 6);
    (HAIRS[hair] || HAIRS.bun).make(kit, tint, Boolean(cap) || warm);
    if (cap) kit.within([0, 0.15 - 0.82, 0], 0, 1, () => cap.make(kit, cap.color, trim));
  },
  arm(kit, { wear, coat, trim, skin, warm }, side) {
    const sleeve = warm ? 'cap' : wear.sleeve;
    const x = side * 0.01;
    if (sleeve === 'cap') kit.box(0.07, 0.11, 0.08, x, -0.1, 0, coat);
    if (sleeve === 'long') {
      kit.box(0.072, 0.2, 0.08, x, -0.19, 0, coat);
      kit.box(0.078, 0.028, 0.086, x, -0.205, 0, trim);
    }
    if (sleeve === 'wide') {
      kit.box(0.076, 0.1, 0.084, x, -0.09, 0, coat);
      kit.tube(0.046, 0.082, 0.15, x, -0.215, 0, coat, 8);
      kit.tube(0.084, 0.086, 0.022, x, -0.222, 0, trim, 8);
    }
    kit.box(0.055, 0.17, 0.06, x, -0.25, 0, skin);
    kit.ball(0.038, x, -0.26, 0, skin, 6);
  },
  leg(kit, { wear, skirt, skin }) {
    kit.box(0.075, 0.24, 0.08, 0, -0.26, 0, skin);
    if (wear.leg === 'slim') kit.box(0.088, 0.23, 0.094, 0, -0.235, 0, skirt);
    if (wear.leg === 'wide') kit.tube(0.058, 0.08, 0.22, 0, -0.235, 0, skirt, 8);
    if (wear.leg === 'short') kit.box(0.094, 0.14, 0.1, 0, -0.14, 0, skirt);
    kit.box(0.09, 0.07, 0.14, 0, -0.3, 0.02, wear.shoe);
  },
  // 치마나 옷자락. 허리가 원점이다.
  flap(kit, { flap: { wide, long, color, hem }, wear, skirted, coat, skirt }) {
    const high = 0.3 * long;
    const around = wear.stripes ? 18 : 13;
    kit.tube(0.135, wide, high, 0, -high, 0, wear.stripes && !skirted ? checkOf(coat, skirt, 9, 9) : color, around);
    kit.tube(mix(wide, 0.135, 0.026 / high) + 0.004, wide + 0.004, 0.026, 0, -high, 0, hem, around); // 옷단
  },
};

/* ---------- 고르는 창 ---------- */

const GUISE_TABS = { face: '머리', wear: '옷', hat: '모자', dye: '옷 색' };
// now(): 지금 모습, wears(): 고를 수 있는 옷들 [{ id, made 지었는지 }], hats(): 고를 수 있는 모자들의 이름, costHtml(): 짓는 데 드는 옷감, enough(): 지을 만큼 있는지
// wear(모습): 갈아입기, tryOn(모습): 입어만 보기, sew(옷): 짓기(지었으면 참), focus(탭): 어디를 가까이 볼지, opened(): 열릴 때(못 열면 거짓), closed(): 닫힐 때
// 돌려주는 것: { open, close, shown() 열려 있는지 }
function buildGuise({ now, wears, hats, costHtml, enough, wear, tryOn, sew, focus, opened, closed }) {
  const find = (id) => document.getElementById(id);
  const [panel, body, bar] = ['guise', 'guiseBody', 'guiseSew'].map(find);
  let tab = 'wear';
  let trying = ''; // 아직 짓지 않고 입어보는 옷
  const chip = (part, to, name, on, tag = '') => `<button type="button" data-part="${part}" data-to="${to}" aria-pressed="${on}">${name}${tag}</button>`;
  const dyes = (part, list, picked) => list.map(([color, name]) => `<button type="button" class="dye" data-part="${part}" data-to="${color}" aria-pressed="${color === picked}" aria-label="${name}" title="${name}" style="--dye: ${color}"></button>`).join('');
  // 여기에 없는 색은 직접 고른다.
  const own = (part, list, picked) => `<label class="dye own" data-on="${Boolean(picked) && list.every(([color]) => color !== picked)}" title="직접 고르기"><input type="color" data-part="${part}" value="${picked || '#ffffff'}" aria-label="직접 고르기"></label>`;
  const PAGES = {
    face: ({ skin, hair, tint }) => `<h3>머리 모양</h3><div class="chips">${Object.entries(HAIRS).map(([id, { name }]) => chip('hair', id, name, id === hair)).join('')}</div>
      <h3>머리색</h3><div class="dyes">${dyes('tint', HAIR_DYES, tint)}${own('tint', HAIR_DYES, tint)}</div>
      <h3>살색</h3><div class="dyes">${dyes('skin', SKINS, skin)}</div>`,
    wear: ({ wear: on, low }) => `<div class="chips two">${chip('low', 'pants', '바지', low === 'pants')}${chip('low', 'skirt', '치마', low === 'skirt')}</div>
      <div class="chips">${wears().map(({ id, made }) => chip('wear', id, wearOf(id).name, id === (trying || on), made ? '' : '<small>짓기</small>')).join('')}</div>`,
    hat: ({ hat }) => `<div class="chips">${chip('hat', '', '맨머리', !hat)}${hats().map((id) => chip('hat', id, hatBy(id).name, id === hat)).join('')}</div>`,
    dye: (guise) => [['coat', '윗옷'], ['skirt', '아래옷'], ['trim', '띠와 깃']].map(([part, name]) => `<h3>${name}</h3><div class="dyes">${chip(part, '', '본래 색', !guise[part])}${dyes(part, DYES, guise[part])}${own(part, DYES, guise[part])}</div>`).join(''),
  };
  function show() {
    const held = document.activeElement?.closest?.('#guiseBody') && document.activeElement.dataset;
    body.innerHTML = PAGES[tab]({ ...now(), ...(trying && { wear: trying }) });
    [...find('guiseTabs').children].forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.tab === tab)));
    bar.hidden = !trying;
    if (trying) {
      find('guiseCost').innerHTML = costHtml();
      find('guiseMake').disabled = !enough();
    }
    // 다시 그려도 자판으로 고르던 자리를 잃지 않게 한다.
    if (held) [...body.querySelectorAll('button')].find(({ dataset }) => dataset.part === held.part && dataset.to === held.to)?.focus({ preventScroll: true });
  }
  function drop() {
    if (trying) tryOn(now());
    trying = '';
  }
  function turnTo(name) {
    drop();
    tab = name;
    body.scrollTop = 0;
    focus(tab);
    show();
  }
  find('guiseTabs').innerHTML = Object.entries(GUISE_TABS).map(([id, name]) => `<button type="button" data-tab="${id}">${name}</button>`).join('');
  find('guiseTabs').addEventListener('click', ({ target }) => { if (target.dataset.tab) turnTo(target.dataset.tab); });
  body.addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    const { part, to } = button.dataset;
    if (part === 'wear') {
      const { made } = wears().find(({ id }) => id === to);
      // 옷을 바꾸면 그 옷의 본래 색으로 돌아간다.
      const next = { ...now(), wear: to, coat: '', skirt: '', trim: '' };
      drop();
      if (made) wear(next);
      else {
        trying = to;
        tryOn(next);
      }
    } else {
      if (part !== 'low') drop();
      wear({ ...now(), [part]: to });
      if (trying) tryOn({ ...now(), wear: trying, coat: '', skirt: '', trim: '' });
    }
    show();
  });
  // 막대나 판을 끄는 동안에는 보여주기만 하고, 손을 떼면 정한다. 창을 다시 그리면 색을 고르던 판이 닫힌다.
  body.addEventListener('input', ({ target }) => tryOn({ ...now(), [target.dataset.part]: target.value }));
  body.addEventListener('change', ({ target }) => {
    wear({ ...now(), [target.dataset.part]: target.value });
    show();
  });
  find('guiseMake').addEventListener('click', () => {
    const id = trying;
    if (!sew(id)) return;
    trying = '';
    wear({ ...now(), wear: id, coat: '', skirt: '', trim: '' });
    show();
  });
  function open() {
    if (opened() === false) return;
    panel.hidden = false;
    turnTo(tab);
    find('guiseTitle').focus({ preventScroll: true });
  }
  function close() {
    if (panel.hidden) return;
    drop();
    panel.hidden = true;
    closed();
  }
  find('guiseClose').addEventListener('click', close);
  return { open, close, shown: () => !panel.hidden };
}
