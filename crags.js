// 돌산: 이름난 돌산(works.js의 QUARRIES)을 바위 한 덩어리로 세운다. 땅에 세우고 높이를 재는 것은 다른 산과 같이 mountains.js가 한다.
//
// 캔 만큼 앞쪽부터 계단처럼 파여 들어가고, 다 캐면 산이 없어져 평평한 땅이 된다. 앞쪽은 내 채석장이 선 쪽이고, 채석장이 없으면 남쪽이다.
// 얼마나 캤는지는 여기서 세지 않는다. mines.js의 buildLodes가 센 것을 life.js의 thinStands가 넘겨준다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 길이는 사람 키의 몇 배
const CRAG = {
  wide: [1.95, 0.013], // 산의 반지름: [처음, 묻힌 개수의 제곱근 하나마다 더]. 돌이 많이 묻힌 산일수록 크지만, 가장 큰 것도 한라산(peaks.js, 높이 3.6)보다 작게 둔다.
  high: [1.8, 0.0135], // 산의 높이
  room: 5, // 산기슭에서 이만큼 떨어진 데까지 채석장을 짓는다.
  steps: 14, // 다 캘 때까지 몇 번에 나눠 파이는지
  bench: 0.4, // 캔 자리의 계단 하나의 높이
  run: 0.33, // 계단 하나의 깊이
  bow: 0.42, // 캔 자리가 안쪽으로 둥글게 휜 정도
  from: 0.62, // 처음 모습에서 벌써 파여 있는 데(반지름의 몇 배). 산 앞쪽이 1이다.
  bite: [0.34, 2.4], // 계단이 산 높이의 어디까지 올라가 있는지: [처음, 파일수록 더]. 그 위는 아직 캐지 않은 바위다.
  floor: 0.05, // 캔 자리의 바닥 높이. 0.03보다 높아야 산으로 친다(life.js의 hilly).
  hand: 1.25, // 바위가 이만큼 앞에 있으면 손으로 캘 수 있다.
};
// 돌마다의 색. skin: 비바람을 맞은 겉, cut: 캐낸 자리의 [바닥, 벽, 벽의 다른 줄], foot: 산기슭의 돌부스러기
const CRAG_STONES = {
  granite: { skin: ['#8f8e8a', '#9d9b95', '#7f7f7d'], cut: ['#c9c6bd', '#b9b5ab', '#d3d0c8'], foot: '#a3a099' }, // 잿빛 화강암
  pink: { skin: ['#9c8a80', '#a99589', '#8a7a72'], cut: ['#dcc6b8', '#cfb4a4', '#e4d2c6'], foot: '#b39f93' }, // 분홍빛이 도는 화강암
  white: { skin: ['#b4b1a9', '#c3c0b8', '#a19f98'], cut: ['#f4f2ec', '#e6e4dd', '#fbfaf6'], foot: '#d5d2ca' }, // 하얀 대리석
  black: { skin: ['#55555a', '#626268', '#47474c'], cut: ['#7b7c84', '#6a6b73', '#8a8b93'], foot: '#6d6c6e' }, // 검은 화강암
  green: { skin: ['#7e8a78', '#8b9684', '#6e7a6a'], cut: ['#b9cfba', '#a5bfa8', '#c9dbc9'], foot: '#98a390' }, // 옥이 섞인 푸른 돌
  sand: { skin: ['#a08563', '#b09370', '#8c7456'], cut: ['#cfc19b', '#bfae85', '#dacdaa'], foot: '#b9a07a' }, // 사막의 돌
};
const cragWide = (many) => CRAG.wide[0] + CRAG.wide[1] * Math.sqrt(many);

// 평평한 면들로 깎인 바위 하나. 면마다 [도는 각, 산기슭까지의 거리, 가파른 정도]이고, 높이는 그 면들 가운데 가장 낮은 것이다.
function boulderShape(seed, [cx, cz], wide, high) {
  const many = 5 + Math.floor(scatter(seed) * 3);
  const sides = Array.from({ length: many }, (_, i) => {
    const angle = ((i + 0.7 * scatter(seed + i * 1.7 + 0.2)) / many) * Math.PI * 2;
    const slope = 1.5 + 2.6 * scatter(seed + i * 2.3 + 0.4);
    return [Math.cos(angle), Math.sin(angle), wide * (0.86 + 0.2 * scatter(seed + i * 3.1 + 0.6)), slope];
  });
  const [tx, tz] = [0.32 * (scatter(seed + 0.8) - 0.5), 0.32 * (scatter(seed + 0.9) - 0.5)]; // 꼭대기는 조금 기울었다.
  return (x, z) => sides.reduce((least, [cos, sin, far, slope]) => Math.min(least, (far - (x - cx) * cos - (z - cz) * sin) * slope), high + (x - cx) * tx + (z - cz) * tz);
}
// mountains.js가 세울 산 하나. look과 shape의 뜻은 PEAKS와 같다.
// carved: 몇 번 파였는지(0~CRAG.steps), dug: 그때 계단이 어디까지 들어갔는지(0~1), way: 앞쪽 [옆, 남쪽], turn: 그쪽이 남쪽에서 몇 바퀴 돌았는지
function cragOf({ name, many, stone = 'granite' }, seed) {
  const wide = cragWide(many);
  const high = CRAG.high[0] + CRAG.high[1] * Math.sqrt(many);
  const spin = scatter(seed + 0.5) * 6.283;
  const rocks = [boulderShape(seed, [0, 0], wide * 0.7, high)];
  for (let i = 0; i < 4; i += 1) {
    const [angle, far] = [spin + i * 1.571 + 0.7 * (scatter(seed + i + 0.1) - 0.5), wide * (0.36 + 0.14 * scatter(seed + i + 0.3))];
    rocks.push(boulderShape(seed + 7 + i * 5, [Math.cos(angle) * far, Math.sin(angle) * far], wide * 0.44, high * (0.36 + 0.42 * scatter(seed + i + 0.7))));
  }
  // 캐기 전의 바위산. 산기슭에는 돌부스러기가 완만하게 쌓여 있다.
  const whole = (x, z) => {
    const left = 1 - Math.hypot(x, z) / wide;
    return left <= 0 ? 0 : Math.max(high * 0.16 * left, Math.min(Math.max(...rocks.map((rock) => rock(x, z))), high * 3 * left));
  };
  const crag = { crag: name, wide, high, seed, carved: 0, dug: 0, turn: 0, way: [0, 1], rings: 16, spokes: 36 };
  // 캔 자리의 높이. 앞쪽은 바닥이고 안으로 들어갈수록 한 계단씩 높아진다.
  const cutAt = (x, z, dug = crag.dug) => {
    const [ahead, aside] = [x * crag.way[0] + z * crag.way[1], z * crag.way[0] - x * crag.way[1]];
    const edge = wide * mix(CRAG.from, -1, dug) + (CRAG.bow * aside * aside) / wide;
    const top = Math.max(Math.ceil((edge - ahead) / CRAG.run), 0) * CRAG.bench;
    return top > high * (CRAG.bite[0] + CRAG.bite[1] * dug) ? Infinity : CRAG.floor + top;
  };
  // 돌의 절반을 캤으면 산도 절반이 없어지게, 계단이 얼마나 들어가야 하는지 미리 재 둔다.
  const spots = Array.from({ length: 260 }, (_, i) => [Math.cos(i * 2.4) * wide * Math.sqrt(i / 260), Math.sin(i * 2.4) * wide * Math.sqrt(i / 260)]).map(([x, z]) => [x, z, whole(x, z)]);
  const restAt = (dug) => spots.reduce((sum, [x, z, tall]) => sum + Math.min(tall, cutAt(x, z, dug)), 0);
  const rests = Array.from({ length: 41 }, (_, i) => restAt(i / 40));
  crag.dugBy = (step) => Math.max(rests.findIndex((rest) => rest <= mix(rests[0], rests[40], step / CRAG.steps) + 1e-6), 0) / 40;
  const { skin, cut, foot } = CRAG_STONES[stone];
  return Object.assign(crag, {
    shape: (x, z) => {
      const natural = whole(x, z);
      return natural <= 0 ? 0 : Math.min(natural, cutAt(x, z));
    },
    look: {
      name, low: foot, mid: skin[0], rock: skin[1], line: 9, tree: 0, grow: 0, rough: 0.002, rag: 0.05,
      fresh: (x, z) => whole(x, z) > cutAt(x, z) + 0.05, // 캐낸 자리인지
      over({ fresh, y, k, steep, s }) {
        if (fresh) return steep < 0.9 ? cut[0] : cut[1 + (Math.floor(y / CRAG.bench) % 2)];
        if (k < 0.16 && steep < 0.8) return foot;
        return skin[Math.floor(s * 2.999)];
      },
    },
  });
}
