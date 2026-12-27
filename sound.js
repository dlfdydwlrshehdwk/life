/* 소리. 소리 파일 없이 모두 숫자로 만든다. 그래서 파일로 열어도(file://) 나고 내려받을 것이 없다. 음악의 악보는 tunes.js에 있다. */

const SOUND_KEY = 'life-globe-sound';
const SOUND = {
  start: { music: 6, sound: 7, hush: false }, // 처음 크기. 막대는 0~10
  music: 1.3, // 막대를 끝까지 올렸을 때 음악과 소리의 크기
  sound: 0.6,
  air: 1.8, // 바람과 파도, 엔진처럼 이어지는 소리의 크기
  room: 0.32, // 음악이 울리는 정도
  ahead: 0.6, // 음악을 이만큼(초) 앞서 적어둔다. 화면이 잠깐 멈칫해도 끊기지 않는다.
  rest: [11, 24], // 한 곡이 끝나면 이만큼(초) 쉰다. 그동안은 바람과 새소리만 들린다.
  settle: 4, // 다른 고장에 이만큼(초) 머물면 그 고장의 음악으로 바뀐다.
  far: 7, // 소리가 이만큼(키) 떨어지면 반으로 준다.
  step: 1.12, // 이만큼(키) 걸을 때마다 발소리가 난다.
  gallop: 3.4, // 말발굽 '다그닥' 한 번에 달리는 거리(키)
  most: 26, // 한꺼번에 나는 짧은 소리의 수
};

/* ---------- 두드리는 소리 ---------- */

// long: 길이(초), modes: 울리는 음 [높이(Hz), 세기, 잦아드는 시간, 늦게 시작하는 시간], hiss: 거친 소리 [세기, 잦아드는 시간, 낮은 끝, 높은 끝, 늦게 시작하는 시간]
// drop: 칠 때 음이 얼마나 높았다가 내려오는지(-면 올라간다), glide: 그 시간, loud: 크기
const HITS = {
  chop: { long: 0.3, modes: [[172, 0.8, 0.05], [430, 0.5, 0.03], [820, 0.3, 0.018]], hiss: [[0.5, 0.012, 800, 5000]], drop: 0.3, loud: 0.56 },
  stone: { long: 0.35, modes: [[240, 0.5, 0.03], [1350, 0.3, 0.045], [2480, 0.36, 0.035], [3720, 0.2, 0.025]], hiss: [[0.5, 0.012, 1500, 7000], [0.25, 0.06, 500, 3000]], loud: 0.39 },
  iron: { long: 0.6, modes: [[300, 0.4, 0.03], [980, 0.3, 0.1], [2310, 0.42, 0.14], [3980, 0.26, 0.1], [5400, 0.12, 0.07]], hiss: [[0.4, 0.012, 2000, 8000]], loud: 0.21 },
  anvil: { long: 1, modes: [[620, 0.3, 0.2], [1730, 0.45, 0.3], [3150, 0.3, 0.22], [4720, 0.15, 0.14]], hiss: [[0.3, 0.01, 2000, 8000]], loud: 0.13 },
  hammer: { long: 0.2, modes: [[245, 0.7, 0.035], [610, 0.5, 0.025], [1180, 0.25, 0.015]], hiss: [[0.4, 0.008, 1000, 5000]], loud: 0.42 },
  reap: { long: 0.3, hiss: [[0.5, 0.05, 700, 2600], [0.35, 0.06, 500, 2000, 0.07]], loud: 0.24 }, // 낫으로 거둔다.
  // 낚시와 요리: 낚싯대를 휘두르고, 찌가 떨어지고, 물고기가 물고 들어가고, 줄을 감고, 지글지글 익고, 먹는다.
  whip: { long: 0.4, hiss: [[0.5, 0.07, 450, 1900], [0.3, 0.05, 700, 2300, 0.06]], loud: 0.17 },
  plop: { long: 0.35, modes: [[430, 0.6, 0.05], [610, 0.3, 0.04, 0.05]], hiss: [[0.15, 0.05, 350, 1700]], drop: -0.5, glide: 0.06, loud: 0.2 },
  gulp: { long: 0.55, modes: [[250, 0.9, 0.08], [390, 0.5, 0.07, 0.11]], hiss: [[0.25, 0.08, 250, 1700]], drop: -0.6, glide: 0.08, loud: 0.4 },
  reel: { long: 0.75, hiss: Array.from({ length: 9 }, (_, i) => [0.4 + 0.2 * scatter(i + 0.2), 0.006, 900, 3400, i * 0.062 + 0.034 * scatter(i + 0.7)]), loud: 0.2 },
  sizzle: { long: 1.8, hiss: [[0.3, 0.7, 500, 1900], ...Array.from({ length: 12 }, (_, i) => [0.35 * scatter(i + 0.1) + 0.12, 0.012, 700, 2600, i * 0.12 + 0.1 * scatter(i + 0.6)])], loud: 0.2 },
  munch: { long: 0.6, modes: [[170, 0.3, 0.03], [160, 0.3, 0.03, 0.2]], hiss: [[0.5, 0.03, 350, 1700], [0.45, 0.03, 300, 1500, 0.2], [0.3, 0.02, 400, 1700, 0.38]], loud: 0.24 },
  hide: { long: 0.25, modes: [[115, 0.8, 0.045]], hiss: [[0.5, 0.03, 200, 1500]], loud: 0.53 },
  water: { long: 0.4, modes: [[640, 0.6, 0.06], [860, 0.35, 0.05, 0.09]], hiss: [[0.25, 0.09, 400, 2500]], drop: -0.45, glide: 0.05, loud: 0.21 },
  splash: { long: 1.1, modes: [[150, 0.4, 0.07]], hiss: [[0.8, 0.16, 300, 4000], [0.45, 0.32, 800, 6000, 0.05]], loud: 0.25 },
  oar: { long: 0.7, modes: [[420, 0.25, 0.05, 0.05]], hiss: [[0.5, 0.14, 300, 2200]], drop: -0.3, glide: 0.06, loud: 0.12 },
  crack: { long: 0.9, modes: [[210, 0.5, 0.03], [330, 0.4, 0.03, 0.16], [260, 0.5, 0.03, 0.29], [390, 0.5, 0.03, 0.38]], hiss: [[0.5, 0.02, 700, 4000], [0.4, 0.02, 800, 4000, 0.16], [0.5, 0.02, 700, 4000, 0.29], [0.6, 0.03, 600, 4000, 0.38], [0.3, 0.25, 1500, 6000, 0.4]], loud: 0.3 },
  thud: { long: 1.1, modes: [[62, 1, 0.16], [96, 0.5, 0.1]], hiss: [[0.5, 0.12, 60, 700], [0.35, 0.28, 1500, 6000, 0.02]], drop: 0.4, loud: 0.66 },
  crumble: { long: 1, modes: [[58, 0.6, 0.18]], hiss: [[0.7, 0.07, 80, 900], [0.6, 0.06, 100, 1300, 0.09], [0.5, 0.08, 80, 800, 0.2], [0.35, 0.06, 200, 1600, 0.33], [0.25, 0.25, 80, 600, 0.02]], loud: 0.56 },
  thunder: { long: 3.4, modes: [[41, 1, 0.5], [58, 0.6, 0.5, 0.25], [36, 0.8, 0.8, 0.7]], hiss: [[0.8, 0.05, 200, 4200], [0.8, 0.3, 50, 700, 0.04], [0.6, 0.7, 40, 320, 0.45]], loud: 0.79 },
  // 잇달아 터지는 폭죽, 하늘에서 터지는 불꽃, 불꽃이 올라가는 소리, 여럿이 치는 손뼉
  cracker: { long: 0.9, modes: [[180, 0.3, 0.02], [240, 0.3, 0.02, 0.21]], hiss: [0, 0.07, 0.12, 0.21, 0.25, 0.34, 0.45, 0.52, 0.66].map((at, i) => [0.75 - (i % 3) * 0.14, 0.014, 500, 6500, at]), loud: 0.32 },
  burst: { long: 1.9, modes: [[64, 1, 0.2], [101, 0.5, 0.12]], hiss: [[0.7, 0.05, 80, 1400], [0.32, 0.4, 1800, 8000, 0.14]], drop: 0.3, loud: 0.62 },
  fuse: { long: 0.95, modes: [[620, 0.3, 0.4]], hiss: [[0.12, 0.4, 2500, 7000]], drop: -1.1, glide: 0.75, loud: 0.13 },
  claps: { long: 1.7, hiss: Array.from({ length: 16 }, (_, i) => [0.42 + 0.16 * scatter(i), 0.016, 900, 5200, i * 0.088 + 0.05 * scatter(i + 0.4)]), loud: 0.32 },
  soil: { long: 0.3, modes: [[130, 0.4, 0.03]], hiss: [[0.6, 0.05, 250, 1800], [0.3, 0.05, 400, 2600, 0.07]], loud: 0.27 },
  loom: { long: 0.3, modes: [[330, 0.5, 0.02], [420, 0.5, 0.02, 0.11]], hiss: [[0.3, 0.01, 900, 4000], [0.35, 0.012, 900, 4000, 0.11]], loud: 0.19 },
  coin: { long: 0.7, modes: [[2093, 0.5, 0.09], [4186, 0.12, 0.05], [2794, 0.5, 0.15, 0.075], [5588, 0.12, 0.08, 0.075]], loud: 0.12 },
  gain: { long: 0.45, modes: [[523, 0.5, 0.06], [784, 0.6, 0.11, 0.06], [1568, 0.12, 0.05, 0.06]], loud: 0.16 },
  tick: { long: 0.07, modes: [[1450, 0.4, 0.008], [900, 0.4, 0.012]], hiss: [[0.2, 0.004, 2000, 7000]], loud: 0.17 },
  page: { long: 0.35, hiss: [[0.5, 0.05, 1500, 6000], [0.5, 0.07, 1200, 5000, 0.1]], loud: 0.11 },
  door: { long: 0.35, modes: [[120, 0.8, 0.05], [260, 0.3, 0.03]], hiss: [[0.4, 0.02, 300, 2500]], loud: 0.47 },
  bell: { long: 1, modes: [[2350, 0.5, 0.2], [4700, 0.2, 0.12], [2350, 0.5, 0.22, 0.16], [4700, 0.2, 0.12, 0.16]], loud: 0.092 }, // 자전거 종
  chain: { long: 0.05, modes: [[3100, 0.4, 0.005]], hiss: [[0.2, 0.004, 2000, 7000]], loud: 0.13 },
  chuff: { long: 0.45, hiss: [[0.9, 0.07, 200, 2600], [0.25, 0.1, 800, 5000]], loud: 0.17 },
  flap: { long: 0.8, hiss: [[0.5, 0.03, 200, 2200], [0.5, 0.03, 200, 2200, 0.13], [0.4, 0.03, 200, 2200, 0.27], [0.3, 0.03, 200, 2200, 0.42]], loud: 0.21 },
  // 발밑: 풀, 길과 돌, 모래, 눈, 나무 바닥, 말발굽
  grass: { long: 0.16, hiss: [[0.5, 0.035, 300, 2200], [0.25, 0.02, 1500, 5000, 0.03]], loud: 0.11 },
  road: { long: 0.14, modes: [[190, 0.4, 0.02]], hiss: [[0.5, 0.015, 700, 3500], [0.2, 0.02, 1500, 6000, 0.035]], loud: 0.2 },
  sand: { long: 0.2, hiss: [[0.5, 0.05, 600, 3800]], loud: 0.11 },
  snow: { long: 0.24, hiss: [[0.5, 0.03, 900, 4500], [0.5, 0.03, 1200, 5000, 0.04], [0.3, 0.03, 900, 4000, 0.075]], loud: 0.11 },
  deck: { long: 0.16, modes: [[150, 0.7, 0.03], [330, 0.3, 0.02]], hiss: [[0.3, 0.012, 500, 3000]], loud: 0.32 },
  hoof: { long: 0.16, modes: [[210, 0.7, 0.03], [520, 0.35, 0.018]], hiss: [[0.4, 0.02, 300, 2500]], loud: 0.32 },
  // 악기: 장구의 북편과 채편, 큰북, 손북 둘, 타블라 둘, 나무 막대, 방울, 징
  kung: { long: 0.8, modes: [[84, 1, 0.2], [168, 0.3, 0.09]], hiss: [[0.12, 0.02, 100, 900]], drop: 0.5, loud: 0.5 },
  duk: { long: 0.25, modes: [[340, 0.35, 0.04], [780, 0.4, 0.03]], hiss: [[0.55, 0.018, 900, 6000]], loud: 0.4 },
  taiko: { long: 1.3, modes: [[70, 1, 0.36], [118, 0.35, 0.18]], hiss: [[0.12, 0.03, 100, 700]], drop: 0.35, loud: 0.5 },
  dum: { long: 0.6, modes: [[108, 1, 0.16], [216, 0.25, 0.07]], hiss: [[0.12, 0.02, 200, 1200]], drop: 0.25, loud: 0.5 },
  tek: { long: 0.15, modes: [[900, 0.35, 0.02], [1800, 0.2, 0.012]], hiss: [[0.4, 0.014, 2000, 7000]], loud: 0.4 },
  tabla: { long: 0.5, modes: [[370, 0.6, 0.12], [740, 0.4, 0.08], [1110, 0.22, 0.05]], hiss: [[0.2, 0.008, 1000, 5000]], loud: 0.4 },
  bayan: { long: 0.8, modes: [[96, 1, 0.22], [192, 0.2, 0.08]], drop: -0.25, glide: 0.09, loud: 0.5 },
  sticks: { long: 0.12, modes: [[1900, 0.6, 0.025], [2900, 0.3, 0.018]], loud: 0.4 },
  shaker: { long: 0.1, hiss: [[0.5, 0.022, 3500, 9000]], loud: 0.3 },
  gong: { long: 4, modes: [[98, 0.5, 1.4], [147, 0.35, 1.1], [213, 0.3, 0.9], [305, 0.18, 0.6], [421, 0.1, 0.45]], loud: 0.5 },
};

/* ---------- 울음소리와 고동 ---------- */

// pitch: 시간마다의 높이 [[초, Hz], …], gate: 소리가 나는 동안들, vib: 떨림 [1초에 몇 번, 폭], rough: 거친 정도 [1초에 몇 번, 깊이]
// forms: 목청이 울리는 데 [Hz, 좁은 정도, 세기], breath: 숨소리의 몫, pure: 휘파람처럼 맑은 소리, chord: 한꺼번에 우는 음들, deep: 낮은 소리라 성기게 만들어도 된다
// slip: 나무가 걸렸다 미끄러지며 삐걱대는 소리. pitch가 1초에 몇 번 걸리는지이고, slip만큼 그 사이가 들쭉날쭉하다.
// rough를 1초에 30번쯤으로 깊게 주면 모터가 도는 소리처럼 들린다. 숨이 있는 것은 얕게 준다.
const CRIES = {
  cow: { long: 1.6, deep: true, pitch: [[0, 105], [0.25, 148], [1.1, 140], [1.6, 96]], rough: [27, 0.15], forms: [[320, 4, 1], [700, 5, 0.6], [1900, 5, 0.12]], breath: 0.05, loud: 0.25 },
  bison: { long: 1.1, deep: true, pitch: [[0, 62], [0.4, 84], [1.1, 56]], rough: [21, 0.6], forms: [[220, 3, 1], [520, 3, 0.6]], breath: 0.25, loud: 0.47 },
  pig: { long: 0.55, pitch: [[0, 95], [0.1, 122], [0.22, 86], [0.3, 100], [0.4, 128], [0.55, 82]], gate: [[0, 0.21], [0.29, 0.54]], rough: [38, 0.7], forms: [[420, 3, 1], [1100, 4, 0.7], [2600, 4, 0.25]], breath: 0.4, loud: 0.28 },
  horse: { long: 1.5, pitch: [[0, 680], [0.15, 1020], [0.7, 790], [1.5, 380]], vib: [11, 0.08], rough: [22, 0.35], forms: [[900, 2, 1], [1800, 3, 0.6], [3000, 3, 0.22]], breath: 0.22, loud: 0.12 },
  deer: { long: 0.45, pitch: [[0, 520], [0.12, 730], [0.45, 430]], vib: [9, 0.03], forms: [[900, 3, 1], [2100, 4, 0.45]], breath: 0.3, loud: 0.1 },
  antelope: { long: 0.32, pitch: [[0, 240], [0.32, 160]], rough: [40, 0.5], forms: [[600, 2, 1], [1500, 3, 0.5]], breath: 0.5, loud: 0.2 },
  gull: { long: 1.7, pitch: [[0, 900], [0.1, 1480], [0.35, 1220], [0.5, 950], [0.6, 900], [0.68, 1420], [0.9, 1200], [1.1, 940], [1.2, 880], [1.27, 1340], [1.7, 900]], gate: [[0, 0.5], [0.6, 1.08], [1.2, 1.68]], vib: [7, 0.02], forms: [[1600, 2, 1], [3200, 3, 0.4]], breath: 0.08, loud: 0.066 },
  crow: { long: 1.1, pitch: [[0, 520], [0.1, 600], [0.4, 480], [0.6, 520], [0.7, 590], [1.1, 470]], gate: [[0, 0.42], [0.6, 1.05]], rough: [68, 0.5], forms: [[1200, 2, 1], [1900, 2, 0.7]], breath: 0.3, loud: 0.11 },
  rooster: { long: 1.7, pitch: [[0, 480], [0.12, 700], [0.22, 700], [0.3, 900], [0.42, 660], [0.55, 1000], [1.2, 900], [1.7, 560]], gate: [[0, 0.18], [0.22, 0.46], [0.5, 1.68]], rough: [55, 0.28], forms: [[1000, 2, 1], [2200, 3, 0.6]], breath: 0.1, loud: 0.084 },
  kookaburra: { long: 2.3, pitch: [[0, 420], [0.8, 860], [1.5, 940], [2.3, 520]], rough: [8.5, 0.95], forms: [[900, 2, 1], [1900, 3, 0.6]], breath: 0.12, loud: 0.061 },
  parrot: { long: 0.7, pitch: [[0, 1300], [0.12, 1900], [0.3, 1500], [0.4, 1400], [0.52, 2000], [0.7, 1400]], gate: [[0, 0.3], [0.4, 0.68]], rough: [48, 0.6], forms: [[1900, 2, 1], [3300, 3, 0.5]], breath: 0.15, loud: 0.059 },
  cuckoo: { long: 0.75, deep: true, pure: true, pitch: [[0, 690], [0.2, 680], [0.3, 560], [0.7, 548]], gate: [[0, 0.21], [0.33, 0.66]], loud: 0.056 },
  owl: { long: 1.6, deep: true, pure: true, pitch: [[0, 392], [0.3, 380], [0.6, 400], [1, 396], [1.6, 360]], gate: [[0, 0.28], [0.62, 1.45]], vib: [8, 0.008], loud: 0.071 },
  warbler: { long: 1.7, pure: true, pitch: [[0, 1480], [1, 1500], [1.08, 2700], [1.17, 1900], [1.24, 3000], [1.55, 1750]], gate: [[0, 1], [1.05, 1.16], [1.22, 1.55]], swell: true, loud: 0.03 }, // 휘파람새
  chirp: { long: 0.5, pure: true, pitch: [[0, 3400], [0.06, 4600], [0.1, 3600], [0.16, 3500], [0.22, 4700], [0.27, 3700], [0.34, 3600], [0.4, 4500], [0.46, 3400]], gate: [[0, 0.09], [0.16, 0.26], [0.34, 0.45]], loud: 0.045 },
  tweet: { long: 0.7, pure: true, pitch: [[0, 2900], [0.14, 2500], [0.2, 3300], [0.3, 2700], [0.36, 3600], [0.62, 2600]], gate: [[0, 0.13], [0.19, 0.3], [0.36, 0.62]], vib: [22, 0.04], loud: 0.032 },
  frog: { long: 0.95, pitch: [[0, 150], [0.07, 270], [0.17, 190], [0.3, 150], [0.37, 285], [0.5, 200], [0.62, 145], [0.69, 255], [0.95, 170]], gate: [[0, 0.17], [0.3, 0.49], [0.62, 0.8]], rough: [74, 0.4], forms: [[560, 3, 1], [1250, 4, 0.5]], breath: 0.14, loud: 0.09 },
  creak: { long: 0.9, slip: 0.4, pitch: [[0, 16], [0.3, 62], [0.55, 44], [0.9, 13]], forms: [[390, 9, 1], [870, 10, 0.7], [1640, 9, 0.3]], loud: 0.17 }, // 배의 나무가 삐걱거리는 소리
  horn: { long: 2.4, deep: true, chord: [1, 1.26], pitch: [[0, 92], [0.15, 98], [2.1, 98], [2.4, 94]], forms: [[200, 1, 1], [420, 2, 0.6], [800, 3, 0.2]], breath: 0.03, loud: 0.53 }, // 뱃고동
  whistle: { long: 1.7, deep: true, chord: [1, 1.19, 1.5], pitch: [[0, 330], [0.12, 392], [1.4, 392], [1.7, 340]], forms: [[900, 1, 1], [1800, 2, 0.4]], breath: 0.2, loud: 0.19 }, // 기적
};

/* ---------- 이어지는 소리 ---------- */

// 거친 소리를 잘라서 만드는 것. low, high: 어디부터 어디까지(Hz), sway: 커졌다 작아졌다 하는 것 [1초에 몇 번, 깊이], loud: 크기
// airy: 바람처럼 둥근 소리. 높은 소리를 두 번 깎고, 커질 때 소리가 이만큼(센트) 열렸다 닫힌다. 2,000Hz 위가 남으면 바람막이를 비비는 소리처럼 귀에 거슬린다.
// 엔진은 tone(밑음, Hz)과 waves(배수, 모양, 세기)까지 있고, 빨리 달리면 음이 올라간다.
const BEDS = {
  sea: { low: 70, high: 520, sway: [0.11, 0.6], loud: 0.3 },
  foam: { airy: 500, low: 500, high: 1900, sway: [0.11, 0.95], loud: 0.18 },
  wind: { airy: 1100, low: 70, high: 300, sway: [0.07, 0.75], loud: 0.49 },
  gust: { airy: 1300, low: 160, high: 520, sway: [0.12, 0.95], loud: 0.24 },
  pour: { airy: 300, low: 160, high: 1300, sway: [0.17, 0.4], loud: 0.16 }, // 세차게 쏟아지는 비의 낮은 소리. 빗방울 소리(rain)에 겹친다.
  howl: { airy: 900, low: 110, high: 520, sway: [0.21, 0.8], loud: 0.38 }, // 폭풍과 모래바람
  leaves: { airy: 600, low: 380, high: 1250, sway: [0.13, 0.9], loud: 0.084 },
  wake: { low: 350, high: 2600, sway: [0.6, 0.35], loud: 0.04 }, // 뱃전을 스치는 물
  burner: { low: 90, high: 900, sway: [5, 0.25], loud: 0.13 }, // 열기구의 불
  rotor: { low: 60, high: 1100, sway: [11, 0.95], loud: 0.15 },
  jet: { low: 180, high: 2200, sway: [0.3, 0.2], loud: 0.065 },
  car: { low: 60, high: 420, sway: [19, 0.3], loud: 0.088, tone: 58, waves: [[1, 'sawtooth', 0.5], [0.5, 'square', 0.35], [2.01, 'sawtooth', 0.12]] },
  diesel: { low: 60, high: 420, sway: [13, 0.6], loud: 0.088, tone: 37, waves: [[1, 'sawtooth', 0.55], [0.5, 'square', 0.4], [1.5, 'sawtooth', 0.15]] },
  other: { low: 60, high: 420, sway: [13, 0.5], loud: 0.08, tone: 41, waves: [[1, 'sawtooth', 0.55], [0.5, 'square', 0.4]] }, // 곁을 지나는 짐차와 버스
  prop: { low: 100, high: 900, sway: [23, 0.4], loud: 0.071, tone: 82, waves: [[1, 'sawtooth', 0.5], [2, 'sawtooth', 0.2]] },
  steamer: { low: 50, high: 240, sway: [3, 0.4], loud: 0.13, tone: 29, waves: [[1, 'sawtooth', 0.5], [2.01, 'triangle', 0.3]] },
  // 미리 만들어둔 소리를 돌린다(LOOPS).
  rain: { loop: true, loud: 0.13 },
  crickets: { loop: true, loud: 0.16 },
  cicada: { loop: true, loud: 0.09 },
  fire: { loop: true, loud: 0.4 },
};

/* ---------- 악기 ---------- */

// 줄(string): ring 울리는 시간, dull 빨리 무뎌지는 정도(0~0.5), soft 뜯는 손끝의 날카로움(작으면 둥글다), pick 줄의 어디를 뜯는지, body 울림통, buzz 떨리는 줄, sway 농현 [1초에 몇 번, 반음, 언제부터], trill 1초에 몇 번 떨어 치는지
// 막대(bars): [배수, 세기, 잦아드는 시간]. 숨(wind)과 떨림판(reed): shape 배음, breath 숨소리, in 소리가 차오르는 시간, beat 두 소리의 어긋남(센트)
const VOICES = {
  gayageum: { kind: 'string', ring: 1.8, dull: 0.32, soft: 0.5, pick: 0.13, body: [260, 3, 0.5], sway: [5.2, 0.28, 0.2], loud: 0.5 },
  koto: { kind: 'string', ring: 1.6, dull: 0.24, soft: 0.75, pick: 0.09, body: [420, 3, 0.3], loud: 0.64 },
  guzheng: { kind: 'string', ring: 2.4, dull: 0.24, soft: 0.65, pick: 0.1, body: [330, 3, 0.3], sway: [5.6, 0.2, 0.22], loud: 0.66 },
  sitar: { kind: 'string', ring: 2.2, dull: 0.16, soft: 0.8, pick: 0.07, buzz: 2.4, sway: [4.6, 0.35, 0.25], slide: 1, loud: 0.3 },
  tanpura: { kind: 'string', ring: 4, dull: 0.28, soft: 0.45, pick: 0.2, buzz: 2, loud: 0.2 },
  oud: { kind: 'string', ring: 1, dull: 0.42, soft: 0.42, pick: 0.17, body: [190, 3, 0.6], loud: 0.58 },
  dutar: { kind: 'string', ring: 1.1, dull: 0.34, soft: 0.55, pick: 0.12, body: [300, 3, 0.4], loud: 0.5 },
  guitar: { kind: 'string', ring: 2, dull: 0.4, soft: 0.42, pick: 0.16, body: [205, 3, 0.4], loud: 0.5 },
  banjo: { kind: 'string', ring: 0.6, dull: 0.2, soft: 0.85, pick: 0.07, body: [430, 3, 0.5], loud: 0.58 },
  balalaika: { kind: 'string', ring: 0.7, dull: 0.28, soft: 0.7, pick: 0.1, body: [380, 3, 0.4], trill: 9.5, loud: 0.66 },
  mandolin: { kind: 'string', ring: 0.8, dull: 0.24, soft: 0.75, pick: 0.09, body: [420, 3, 0.35], trill: 11, loud: 0.6 },
  charango: { kind: 'string', ring: 0.9, dull: 0.26, soft: 0.7, pick: 0.1, body: [430, 3, 0.3], loud: 0.3 },
  lute: { kind: 'string', ring: 1.5, dull: 0.38, soft: 0.5, pick: 0.14, body: [230, 3, 0.4], loud: 0.66 },
  harp: { kind: 'string', ring: 2.8, dull: 0.44, soft: 0.3, pick: 0.3, loud: 0.46 },
  roneat: { kind: 'bar', bars: [[1, 1, 0.24], [3.93, 0.28, 0.06], [9.2, 0.08, 0.02]], loud: 0.4 },
  kalimba: { kind: 'bar', bars: [[1, 1, 0.5], [2.02, 0.12, 0.3], [5.9, 0.16, 0.05]], loud: 0.36 },
  box: { kind: 'bar', bars: [[1, 1, 0.9], [2, 0.12, 0.5], [5.4, 0.14, 0.14]], loud: 0.24 },
  piano: { kind: 'bar', bars: [[1, 1, 0.8], [2.001, 0.45, 0.6], [3.004, 0.24, 0.42], [4.01, 0.13, 0.3], [5.02, 0.07, 0.2], [6.05, 0.04, 0.14]], loud: 0.36 },
  daegeum: { kind: 'wind', shape: [1, 0.36, 0.22, 0.1, 0.05], breath: 0.16, in: 0.07, sway: [5.3, 0.42, 0.28], loud: 0.12 },
  shaku: { kind: 'wind', shape: [1, 0.26, 0.14, 0.05], breath: 0.22, in: 0.09, sway: [4.4, 0.36, 0.35], loud: 0.13 },
  dizi: { kind: 'wind', shape: [1, 0.5, 0.36, 0.2, 0.1], breath: 0.08, in: 0.04, sway: [5.6, 0.2, 0.22], loud: 0.09 },
  flute: { kind: 'wind', shape: [1, 0.24, 0.1, 0.03], breath: 0.08, in: 0.05, sway: [5, 0.18, 0.26], loud: 0.1 },
  ney: { kind: 'wind', shape: [1, 0.42, 0.24, 0.1], breath: 0.24, in: 0.08, sway: [4.8, 0.28, 0.28], loud: 0.11 },
  pan: { kind: 'wind', shape: [1, 0.06, 0.16, 0.03], breath: 0.3, in: 0.025, sway: [5, 0.12, 0.3], loud: 0.12 },
  accordion: { kind: 'reed', shape: [1, 0.7, 0.55, 0.4, 0.3, 0.2, 0.14, 0.08], beat: 9, in: 0.04, out: 0.08, high: 3000, loud: 0.085 },
  harmonica: { kind: 'reed', shape: [1, 0.55, 0.62, 0.32, 0.34, 0.16, 0.14], beat: 4, in: 0.05, out: 0.09, high: 3200, sway: [5.2, 0.14, 0.24], loud: 0.085 },
  pad: { kind: 'reed', shape: [1, 0.3, 0.12, 0.05], beat: 7, in: 1, out: 1.4, high: 1100, loud: 0.06 },
  didgeridoo: { kind: 'reed', shape: [1, 0.7, 0.8, 0.5, 0.6, 0.35, 0.3, 0.2, 0.14], beat: 3, in: 0.12, out: 0.2, high: 520, wah: [1.25, 340], loud: 0.16 },
};

/* ---------- 소리 만들기 ---------- */

// -1~1의 거친 소리. 늘 같은 차례로 나온다.
function noisy(seed) {
  let s = seed | 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) | 0;
    return s / 2147483648;
  };
}
// 가장 큰 데를 0.9로 맞추고 끝을 부드럽게 줄인다.
function levelWave(wave, rate) {
  let most = 0;
  for (let i = 0; i < wave.length; i += 1) most = Math.max(most, Math.abs(wave[i]));
  const tail = Math.min(Math.round(rate * 0.02), wave.length);
  for (let i = 0; i < wave.length; i += 1) wave[i] *= (0.9 / (most || 1)) * Math.min((wave.length - i) / tail, 1);
  return wave;
}
const slowBy = (tone, rate) => 1 - Math.exp((-Math.PI * 2 * tone) / rate);
function hitWave(rate, { long, modes = [], hiss = [], drop = 0, glide = 0.03 }) {
  const wave = new Float32Array(Math.ceil(rate * long));
  const noise = noisy(7);
  modes.forEach(([tone, loud, fade, late = 0]) => {
    const [step, less, back] = [(tone * Math.PI * 2) / rate, Math.exp(-1 / (fade * rate)), Math.exp(-1 / (glide * rate))];
    if (!drop) {
      // 높이가 그대로인 음은 앞의 두 값으로 다음 값을 셈한다. 사인을 매번 구하는 것보다 훨씬 빠르다.
      const turn = 2 * Math.cos(step);
      let [a, b, power] = [Math.sin(step), Math.sin(step * 2), loud];
      for (let i = Math.round(late * rate); i < wave.length && power > 1e-5; i += 1) {
        wave[i] += a * power;
        const next = turn * b - a;
        a = b;
        b = next;
        power *= less;
      }
      return;
    }
    let [turn, power, bend] = [0, loud, drop];
    for (let i = Math.round(late * rate); i < wave.length && power > 1e-5; i += 1) {
      turn += step * (1 + bend);
      wave[i] += Math.sin(turn) * power;
      power *= less;
      bend *= back;
    }
  });
  hiss.forEach(([loud, fade, low, high, late = 0]) => {
    const [a, b] = [slowBy(low, rate), slowBy(high, rate)];
    const boost = loud * Math.sqrt(rate / 2 / (high - low + 300));
    const less = Math.exp(-1 / (fade * rate));
    const from = Math.round(late * rate);
    let [under, over, soft, power] = [0, 0, 0, boost];
    for (let i = from; i < wave.length && power > 1e-5; i += 1) {
      over += (noise() - over) * b;
      soft += (over - soft) * b;
      under += (soft - under) * a;
      wave[i] += (soft - under) * power * Math.min(((i - from) * 900) / rate, 1);
      power *= less;
    }
  });
  return levelWave(wave, rate);
}
// 한 음만 통과시키는 거르개
function ringer(rate, tone, narrow) {
  const w = (Math.PI * 2 * tone) / rate;
  const a = Math.sin(w) / (2 * narrow);
  const [b0, a1, a2] = [a / (1 + a), (-2 * Math.cos(w)) / (1 + a), (1 - a) / (1 + a)];
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  return (x) => {
    const y = b0 * (x - x2) - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  };
}
function cryWave(rate, { long, pitch, gate = [[0, long]], vib = [0, 0], rough = [0, 0], forms, breath = 0, pure, chord = [1], swell, slip }) {
  const wave = new Float32Array(Math.ceil(rate * long));
  const noise = noisy(11);
  const throat = (forms || []).map(([tone, narrow, loud]) => [ringer(rate, tone, narrow), loud]);
  const turns = chord.map((_, i) => i * 0.37);
  let [k, on, tone, shiver, wait, grit, uneven] = [0, null, 0, 0, 0, 0, 1];
  for (let i = 0; i < wave.length; i += 1) {
    const t = i / rate;
    if (!(i % 24)) {
      // 높이는 1초에 천 번만 다시 정해도 매끄럽다.
      while (k < pitch.length - 2 && t > pitch[k + 1][0]) k += 1;
      const [[t0, f0], [t1, f1]] = [pitch[k], pitch[k + 1]];
      const part = clamp01((t - t0) / (t1 - t0));
      shiver += (noise() * 0.13 - shiver) * 0.12; // 목소리가 자로 그은 듯하면 기계 같다.
      tone = f0 * (f1 / f0) ** (part * part * (3 - 2 * part)) * (1 + vib[1] * Math.sin(Math.PI * 2 * vib[0] * t) + (pure ? 0.15 : 1) * shiver);
      on = gate.find(([a, b]) => t >= a && t < b);
    }
    let x = 0;
    if (slip) {
      wait -= tone / rate;
      if (wait < 0) {
        wait += 1 + slip * noise();
        x = 0.55 + 0.45 * noise();
      }
    } else for (let n = 0; n < turns.length; n += 1) {
      turns[n] = (turns[n] + (tone * chord[n]) / rate) % 1;
      x += pure ? Math.sin(turns[n] * Math.PI * 2) + 0.12 * Math.sin(turns[n] * Math.PI * 4) : turns[n] * 2 - 1;
    }
    const open = on ? Math.max(Math.min((t - on[0]) / 0.03, (on[1] - t) / 0.07, 1), 0) * (swell ? 0.35 + 0.65 * clamp01((t - on[0]) / 0.7 + (on[0] ? 1 : 0)) : 1) : 0;
    x = ((x / chord.length) * (1 - breath) + noise() * breath) * open * (rough[1] ? 1 - rough[1] * (0.5 + 0.5 * Math.sin(Math.PI * 2 * grit)) : 1);
    // 거칠게 떠는 빠르기도 한 번마다 조금씩 다르다. 자로 잰 듯하면 모터 소리가 된다.
    grit += (rough[0] * uneven) / rate;
    if (grit > 1) {
      grit -= 1;
      uneven = 1 + 0.35 * noise();
    }
    if (throat.length) for (let n = 0; n < throat.length; n += 1) wave[i] += throat[n][0](x) * throat[n][1];
    else wave[i] = x;
  }
  return levelWave(wave, rate);
}
// 줄을 뜯는 소리: 짧은 잡음이 줄의 길이만큼 돌면서 조금씩 무뎌진다. 음이 꼭 맞지 않아서 정말 나는 음(tone)을 같이 돌려준다.
function pluckWave(rate, note, { ring, dull, soft, pick, body, buzz }) {
  const aim = 440 * 2 ** ((note - 69) / 12);
  const size = Math.max(Math.round(rate / aim - dull), 4);
  const tone = rate / (size + dull);
  const hold = ring * (220 / tone) ** 0.35; // 낮은 음이 더 오래 울린다.
  const wave = new Float32Array(Math.round(rate * Math.min(hold * 1.25 + 0.2, 4.5)));
  const noise = noisy(note * 31 + 5);
  const seed = new Float32Array(size);
  let last = 0;
  for (let i = 0; i < size; i += 1) {
    last += (noise() - last) * soft;
    seed[i] = last;
  }
  const middle = seed.reduce((a, b) => a + b, 0) / size;
  const gap = Math.max(Math.round(size * pick), 1);
  for (let i = 0; i < size; i += 1) wave[i] = seed[i] - middle - (seed[(i - gap + size) % size] - middle);
  const keep = 10 ** (-3 / (tone * hold));
  for (let i = size + 1; i < wave.length; i += 1) wave[i] += keep * ((1 - dull) * wave[i - size] + dull * wave[i - size - 1]);
  if (buzz) {
    levelWave(wave, rate);
    for (let i = 0; i < wave.length; i += 1) wave[i] = Math.tanh(wave[i] * buzz * 2.2 + 0.25 * wave[i] * wave[i]);
  }
  if (body) {
    const pass = ringer(rate, body[0], body[1]);
    for (let i = 0; i < wave.length; i += 1) wave[i] += pass(wave[i]) * body[2] * 2;
  }
  // 뜯는 순간이 딱 끊기지 않게 아주 조금 둥글린다.
  for (let i = 0; i < 24; i += 1) wave[i] *= i / 24;
  return { wave: levelWave(wave, rate), tone };
}
function barWave(rate, note, { bars }) {
  const tone = 440 * 2 ** ((note - 69) / 12);
  const slow = (262 / tone) ** 0.45;
  const wave = new Float32Array(Math.round(rate * Math.min(Math.max(...bars.map(([, , fade]) => fade)) * slow * 5, 4.5)));
  bars.filter(([times]) => tone * times < rate * 0.42).forEach(([times, loud, fade]) => {
    const turn = 2 * Math.cos((Math.PI * 2 * tone * times) / rate);
    const less = Math.exp(-1 / (fade * slow * rate));
    let [a, b, power] = [0, Math.sin((Math.PI * 2 * tone * times) / rate), loud];
    for (let i = 0; i < wave.length; i += 1) {
      wave[i] += a * power;
      const next = turn * b - a;
      a = b;
      b = next;
      power *= less;
    }
  });
  for (let i = 0; i < 60; i += 1) wave[i] *= i / 60;
  return { wave: levelWave(wave, rate), tone };
}
// 돌려 쓰는 소리들. 시작과 끝이 이어지게 만든다. 돌려주는 것: [왼쪽, 오른쪽]
// 오른쪽은 같은 소리를 반 바퀴 밀어서 쓴다. 한 번만 만들어도 양쪽이 다르게 들린다.
function halved(wave) {
  const [other, half] = [new Float32Array(wave.length), wave.length / 2];
  other.set(wave.subarray(half));
  other.set(wave.subarray(0, half), half);
  return [wave, other];
}
const LOOPS = {
  // 비: 멀리서 뭉개지는 빗소리에 가까이 떨어지는 빗방울. 거친 소리만 내면 텔레비전 잡음처럼 들린다.
  rain(rate) {
    const [wave, noise] = [new Float32Array(rate * 5), noisy(41)];
    const [high, low, seam] = [slowBy(2300, rate), slowBy(420, rate), rate / 4];
    let [a, b, under] = [0, 0, 0];
    for (let i = 0; i < wave.length + seam; i += 1) {
      a += (noise() - a) * high;
      b += (a - b) * high;
      under += (b - under) * low;
      const x = (b - under) * 0.5;
      // 이어지는 데가 튀지 않게 끝에 남은 것을 처음과 섞는다.
      if (i < wave.length) wave[i] = i < seam ? x * Math.sqrt(i / seam) : x;
      else wave[i - wave.length] += x * Math.sqrt(1 - (i - wave.length) / seam);
    }
    for (let k = 0; k < 420; k += 1) {
      const from = Math.floor(Math.abs(noise()) * wave.length);
      const [tone, fade, loud] = [650 + 1500 * noise() ** 2, 0.003 + 0.005 * Math.abs(noise()), 0.05 + 0.3 * Math.abs(noise()) ** 3];
      const [step, less, size] = [(Math.PI * 2 * tone) / rate, Math.exp(-1 / rate / fade), Math.round(fade * 5 * rate)];
      const turn = 2 * Math.cos(step);
      let [now, next, power] = [0, Math.sin(step), loud];
      for (let i = 0; i < size; i += 1) {
        wave[(from + i) % wave.length] += now * power;
        [now, next] = [next, turn * next - now];
        power *= less;
      }
    }
    return halved(wave);
  },
  // 귀뚜라미 여럿이 저마다의 빠르기로 운다. 울 때마다 세기와 사이가 조금씩 다르다. 똑같이 되풀이하면 전자시계 소리처럼 들린다.
  crickets(rate) {
    const make = (list) => {
      const wave = new Float32Array(rate * 10);
      const noise = noisy(29);
      list.forEach(([tone, every, pulses, loud, late]) => {
        for (let at = late; at < 10; at += every * (1 + 0.22 * noise())) {
          const hard = loud * (0.6 + 0.4 * noise()) * (0.55 + 0.45 * Math.sin(at * 0.63 + tone));
          for (let k = 0; k < pulses; k += 1) {
            const from = Math.round((at + k * 0.031) * rate);
            const size = Math.round(0.029 * rate);
            const slide = tone * (1 + 0.012 * noise());
            // 한 번 비빌 때마다 음이 조금 내려간다. 날개의 거친 소리도 섞인다.
            for (let i = 0; i < size; i += 1) wave[(from + i) % wave.length] += (Math.sin((Math.PI * 2 * slide * (i - (0.02 * i * i) / size)) / rate) * 0.8 + noise() * 0.12) * Math.sin((Math.PI * i) / size) ** 2 * hard * ((k + 1.5) / (pulses + 1));
          }
        }
      });
      return wave;
    };
    return [make([[3900, 0.83, 4, 0.7, 0], [3450, 1.1, 3, 0.25, 0.2], [4300, 1.9, 9, 0.22, 0.5], [3650, 1.4, 5, 0.3, 0.8]]), make([[3900, 0.83, 4, 0.25, 0.1], [3450, 1.1, 3, 0.7, 0.3], [4300, 1.9, 9, 0.3, 1.1], [3700, 1.6, 6, 0.35, 0.6]])];
  },
  // 매미: 맴맴맴 하다가 길게 맺는다.
  cicada(rate) {
    const wave = new Float32Array(rate * 9);
    const noise = noisy(23);
    const [a, b] = [ringer(rate, 3500, 2.6), ringer(rate, 4700, 3)];
    let [pulse, turn] = [0, 0];
    for (let i = 0; i < rate * 8; i += 1) {
      if (!(i % 16)) {
        const t = i / rate;
        pulse = t < 5.6 ? Math.max(Math.sin((t % 0.4) / 0.4 * Math.PI), 0) ** 0.7 * Math.min(t / 1.5, 1) : Math.max(1 - (t - 5.6) / 2.3, 0) * Math.min((t - 5.6) * 8, 1);
      }
      // 배의 울림판이 떠는 것. 떠는 빠르기가 들쭉날쭉해야 전깃줄 소리 같지 않다.
      if (!(i % 60)) turn = 0.72 + 0.28 * noise();
      const x = noise() * turn * pulse;
      wave[i] = a(x) + b(x) * 0.6;
    }
    return [levelWave(wave, rate)];
  },
  // 모닥불: 낮게 타는 소리에 타닥타닥 튀는 소리
  fire(rate) {
    const wave = new Float32Array(rate * 6);
    const noise = noisy(3);
    const [slow, slower] = [slowBy(420, rate), slowBy(70, rate)];
    let [soft, under, swell] = [0, 0, 0];
    for (let i = 0; i < wave.length; i += 1) {
      if (!(i % 24)) swell = 0.44 + 0.11 * Math.sin((Math.PI * 2 * 2 * i) / wave.length);
      soft += (noise() - soft) * slow;
      under += (soft - under) * slower;
      wave[i] = (soft - under) * swell;
    }
    for (let k = 0; k < 46; k += 1) {
      const from = Math.floor(Math.abs(noise()) * wave.length);
      const [loud, fade] = [0.12 + 0.8 * Math.abs(noise()) ** 4, 0.001 + 0.004 * Math.abs(noise())];
      const size = Math.round(fade * 7 * rate);
      const less = Math.exp(-1 / rate / fade);
      let [hold, power] = [0, loud * 1.6];
      for (let i = 0; i < size; i += 1) {
        hold += (noise() - hold) * 0.55;
        wave[(from + i) % wave.length] += hold * power;
        power *= less;
      }
    }
    return halved(wave);
  },
};


// 악기와 소리를 내는 곳. ctx: 소리판(검사할 때는 OfflineAudioContext도 된다)
function buildBand(ctx) {
  const { sampleRate: rate } = ctx;
  const LOW = 24000; // 높은 소리가 적은 것은 성기게 만들어 빨리 끝낸다.
  const made = new Map();
  const keep = (key, make) => {
    if (!made.has(key)) made.set(key, make());
    return made.get(key);
  };
  const bufferOf = (waves, each = rate) => {
    const buffer = ctx.createBuffer(waves.length, waves[0].length, each);
    waves.forEach((wave, i) => buffer.copyToChannel(wave, i));
    return buffer;
  };
  const gainOf = (value) => {
    const node = ctx.createGain();
    node.gain.value = value;
    return node;
  };
  const filterOf = (type, tone, narrow = 0.7) => {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = tone;
    node.Q.value = narrow;
    return node;
  };
  const sides = new WeakMap(); // 악기는 자리가 정해져 있어서 같은 쪽으로 가는 길을 같이 쓴다.
  const seatOf = (side, to) => {
    if (!sides.has(to)) sides.set(to, new Map());
    const seats = sides.get(to);
    if (!seats.has(side)) seats.set(side, sideOf(side, to));
    return seats.get(side);
  };
  const sideOf = (side, to) => {
    const node = ctx.createStereoPanner();
    node.pan.value = Math.min(Math.max(side, -1), 1);
    node.connect(to);
    return node;
  };
  const queue = []; // 급하지 않아서 하나씩 만들 것들 [이름, 만들기]. ready가 이것부터 만든다.
  const hush = () => keep('hush', () => bufferOf([3, 4].map((seed) => Float32Array.from({ length: LOW * 5 }, noisy(seed))), LOW));
  // 낮은 소리가 많은 부드러운 거친 소리. 바람의 바탕이다.
  const breeze = () => keep('breeze', () => bufferOf([5, 6].map((seed) => {
    const noise = noisy(seed);
    let [slow, mid] = [0, 0];
    const wave = Float32Array.from({ length: LOW * 7 }, () => {
      const x = noise();
      slow += (x - slow) * 0.02;
      mid += (x - mid) * 0.16;
      return slow * 2.6 + mid * 0.7;
    });
    // 이어지는 데가 튀지 않게 끝을 처음과 섞는다.
    const seam = LOW / 2;
    for (let i = 0; i < seam; i += 1) wave[wave.length - seam + i] = wave[wave.length - seam + i] * Math.sqrt(1 - i / seam) + wave[i] * Math.sqrt(i / seam);
    return wave.slice(seam);
  }), LOW));
  const waveOf = (name, shape) => keep(`shape ${name}`, () => ctx.createPeriodicWave(new Float32Array(shape.length + 1), Float32Array.from([0, ...shape])));

  // 만들어둔 소리를 한 번 낸다. until: 그때부터 잦아든다, bend(소스): 음을 흔들 때
  function ring(buffer, when, { loud, pitch = 1, side = 0, until = Infinity, to, bend, seat = seatOf }) {
    const node = ctx.createBufferSource();
    node.buffer = buffer;
    node.playbackRate.value = pitch;
    const gain = gainOf(loud);
    node.connect(gain);
    gain.connect(seat(side, to));
    bend?.(node);
    node.start(when);
    if (when + buffer.duration / pitch > until) {
      gain.gain.setValueAtTime(loud, until);
      gain.gain.setTargetAtTime(0, until, 0.07);
      node.stop(until + 0.45);
    }
    return node;
  }
  // 농현과 떨림. param을 when부터 long초 동안 base를 가운데로 흔든다. times면 곱으로(재생 빠르기), 아니면 센트로 적는다.
  function sway(param, base, when, long, [speed, deep, late], times) {
    const left = long - late;
    if (left < 0.2) return;
    const many = Math.ceil(left * 30);
    const curve = Float32Array.from({ length: many }, (_, i) => {
      const t = (i / (many - 1)) * left;
      const bend = Math.sin(Math.PI * 2 * speed * t) * deep * Math.min(t / 0.35, 1);
      return times ? base * 2 ** (bend / 12) : base + bend * 100;
    });
    param.setValueCurveAtTime(curve, when + late, left);
  }
  const PLAYS = {
    string(name, look, { when, note, long, hard, side, to }) {
      const spot = Math.round(note / 5) * 5;
      const { buffer, tone } = keep(`${name} ${spot}`, () => {
        const { wave, tone: real } = pluckWave(rate, spot, look);
        return { buffer: bufferOf([wave]), tone: real };
      });
      const pitch = (440 * 2 ** ((note - 69) / 12)) / tone;
      const times = look.trill && long > 0.3 ? Math.round(long * look.trill) : 1;
      for (let i = 0; i < times; i += 1) {
        const at = when + (i * long) / times;
        ring(buffer, at, {
          loud: hard * look.loud * (i ? 0.62 + 0.14 * (i % 2) : 1), pitch, side, to, until: times > 1 ? at + long / times + 0.03 : when + long + Math.min(look.ring * 0.5, 0.9),
          bend: (node) => {
            if (look.slide && long > 0.4) {
              node.playbackRate.setValueAtTime(pitch * 2 ** (-look.slide / 12), at);
              node.playbackRate.linearRampToValueAtTime(pitch, at + 0.08);
            }
            if (look.sway && times === 1) sway(node.playbackRate, pitch, at, Math.min(long, 2.5), look.sway, true);
          },
        });
      }
    },
    bar(name, look, { when, note, long, hard, side, to }) {
      const spot = Math.round(note / 5) * 5;
      const { buffer, tone } = keep(`${name} ${spot}`, () => {
        const { wave, tone: real } = barWave(rate, spot, look);
        return { buffer: bufferOf([wave]), tone: real };
      });
      ring(buffer, when, { loud: hard * look.loud, pitch: (440 * 2 ** ((note - 69) / 12)) / tone, side, to, until: when + long + 0.7 });
    },
    wind(name, look, { when, note, long, hard, side, to }) {
      const tone = 440 * 2 ** ((note - 69) / 12);
      const end = when + Math.max(long * 0.95, look.in + 0.06);
      const pipe = ctx.createOscillator();
      pipe.setPeriodicWave(waveOf(name, look.shape));
      pipe.frequency.value = tone;
      if (look.sway) sway(pipe.detune, 0, when, long * 0.95, look.sway);
      const air = ctx.createBufferSource();
      air.buffer = hush();
      air.loop = true;
      const gap = filterOf('bandpass', Math.min(tone * 2, 5000), 1.6);
      const [mouth, breath] = [gainOf(0), gainOf(look.breath * 2.2)];
      const top = hard * look.loud;
      mouth.gain.setValueAtTime(0, when);
      mouth.gain.linearRampToValueAtTime(top, when + look.in);
      mouth.gain.linearRampToValueAtTime(top * 0.82, end);
      mouth.gain.setTargetAtTime(0, end, 0.035);
      pipe.connect(mouth);
      air.connect(gap).connect(breath).connect(mouth);
      mouth.connect(seatOf(side, to));
      pipe.start(when);
      air.start(when, (note * 0.37) % 4);
      pipe.stop(end + 0.3);
      air.stop(end + 0.3);
    },
    reed(name, look, { when, note, long, hard, side, to }) {
      const end = when + Math.max(long * 0.97, look.in + 0.03);
      const mouth = gainOf(0);
      const soft = filterOf('lowpass', look.high);
      const top = hard * look.loud;
      mouth.gain.setValueAtTime(0, when);
      mouth.gain.linearRampToValueAtTime(top, when + look.in);
      mouth.gain.setValueAtTime(top, end);
      mouth.gain.setTargetAtTime(0, end, look.out / 3);
      [-look.beat, look.beat].forEach((cent) => {
        const plate = ctx.createOscillator();
        plate.setPeriodicWave(waveOf(name, look.shape));
        plate.frequency.value = 440 * 2 ** ((note - 69) / 12);
        if (look.sway) sway(plate.detune, cent, when, long * 0.95, look.sway);
        else plate.detune.value = cent;
        plate.connect(soft);
        plate.start(when);
        plate.stop(end + look.out * 1.5);
      });
      if (look.wah) {
        const [turn, deep] = [ctx.createOscillator(), gainOf(look.wah[1])];
        turn.frequency.value = look.wah[0];
        turn.connect(deep).connect(soft.frequency);
        turn.start(when);
        turn.stop(end + look.out * 1.5);
      }
      soft.connect(mouth).connect(seatOf(side, to));
    },
  };
  const hitOf = (name) => keep(`hit ${name}`, () => bufferOf([hitWave(rate, HITS[name])]));
  const cryOf = (name) => keep(`cry ${name}`, () => {
    const each = CRIES[name].deep ? LOW / 2 : LOW;
    return bufferOf([cryWave(each, CRIES[name])], each);
  });
  const loopOf = (name) => keep(`loop ${name}`, () => bufferOf(LOOPS[name](LOW), LOW));
  return {
    gainOf, sideOf,
    // 음악의 한 음(composeTune이 주는 것)을 when에 낸다.
    sing(note, when, to) {
      if (note.hit) ring(hitOf(note.hit), when, { loud: note.hard * HITS[note.hit].loud, side: note.side, to });
      else PLAYS[VOICES[note.voice].kind](note.voice, VOICES[note.voice], { ...note, when, to });
    },
    // 짧은 소리나 울음소리
    strike(name, when, { loud, pitch, side, to }) {
      const look = HITS[name] || CRIES[name];
      return ring(HITS[name] ? hitOf(name) : cryOf(name), when, { loud: loud * look.loud, pitch, side, to, seat: sideOf });
    },
    // 이어지는 소리에 쓸 바탕이 벌써 있는지. 아직이면 다음 차례에 만든다.
    has(name) {
      const [key, make] = (BEDS[name].loop && [`loop ${name}`, () => loopOf(name)]) || (BEDS[name].airy ? ['breeze', breeze] : ['hush', hush]);
      if (made.has(key)) return true;
      if (!queue.some(([other]) => other === key)) queue.push([key, make]);
      return false;
    },
    // 다음에 쓸 소리를 하나 미리 만든다. 다 만들었으면 false
    ready() {
      if (queue.length) {
        queue.shift()[1]();
        return true;
      }
      const left = [['hush', hush], ['breeze', breeze], ...[['hit', HITS, hitOf], ['loop', LOOPS, loopOf], ['cry', CRIES, cryOf]].flatMap(([kind, list, make]) => Object.keys(list).map((name) => [`${kind} ${name}`, () => make(name)]))];
      const next = left.find(([key]) => !made.has(key));
      next?.[1]();
      return Boolean(next);
    },
    // 이어지는 소리 하나를 켠다. set(세기 0~1, 빠르기, 옆)으로 바꾼다.
    bed(name, to) {
      const { low, high, sway: beat, loud, tone, waves, loop, airy } = BEDS[name];
      const level = gainOf(0);
      const side = sideOf(0, to);
      level.connect(side);
      const air = ctx.createBufferSource();
      air.loop = true;
      const plates = [];
      let soft = null;
      if (loop) {
        air.buffer = loopOf(name);
        air.connect(level);
      } else {
        air.buffer = airy ? breeze() : hush();
        soft = filterOf('lowpass', high);
        const swell = gainOf(1 - beat[1] / 2);
        const under = filterOf('highpass', low);
        const second = airy ? filterOf('lowpass', high * 1.3) : null;
        // 바람은 두 박자로 흔들려서 언제 불어올지 모른다.
        (airy ? [[1, 0.3], [0.37, 0.2]] : [[1, 0.5]]).forEach(([times, share]) => {
          const [turn, deep] = [ctx.createOscillator(), gainOf(beat[1] * share)];
          turn.frequency.value = beat[0] * times;
          turn.connect(deep).connect(swell.gain);
          if (airy) {
            const open = gainOf(airy * share);
            turn.connect(open);
            [soft, second].forEach((each) => open.connect(each.detune));
          }
          turn.start();
        });
        air.connect(under).connect(soft);
        (second ? soft.connect(second) : soft).connect(swell).connect(level);
        if (tone) {
          waves.forEach(([times, shape, strong]) => {
            const [plate, gain] = [ctx.createOscillator(), gainOf(strong)];
            plate.type = shape;
            plate.frequency.value = tone * times;
            plate.connect(gain).connect(soft);
            plate.start();
            plates.push([plate, tone * times]);
          });
        }
      }
      air.start(0, (name.length * 0.7) % 4);
      let was = '';
      return {
        set(strong, pace = 1, aside = 0) {
          const now = `${strong.toFixed(2)} ${pace.toFixed(2)} ${aside.toFixed(1)}`;
          if (now === was) return;
          was = now;
          level.gain.setTargetAtTime(strong * loud, ctx.currentTime, 0.35);
          side.pan.setTargetAtTime(aside, ctx.currentTime, 0.2);
          plates.forEach(([plate, base]) => plate.frequency.setTargetAtTime(base * pace, ctx.currentTime, 0.18));
          if (tone) soft.frequency.setTargetAtTime(high * (0.6 + 0.7 * pace), ctx.currentTime, 0.18);
        },
      };
    },
    // 넓은 방의 울림. later면 울림은 조금 뒤에 만든다(ready). 그때까지는 울리지 않을 뿐이다.
    room(later) {
      const wet = ctx.createConvolver();
      const size = Math.round(rate * 1.9);
      const echoOf = (seed) => {
        const [noise, wave] = [noisy(seed), new Float32Array(size)];
        let soft = 0;
        for (let i = 0; i < size; i += 1) {
          const t = i / size;
          soft += (noise() - soft) * (0.34 - 0.24 * t); // 오래 남을수록 둥글어진다.
          wave[i] = soft * (1 - t) ** 3.2 * Math.min(i / (rate * 0.012), 1);
        }
        return wave;
      };
      const fill = () => { wet.buffer = bufferOf([5, 6].map(echoOf)); };
      if (later) queue.push(['room', fill]);
      else fill();
      return wet;
    },
  };
}

/* ---------- 언제 무엇이 나는지 ---------- */

// 낮에 우는 새들. when(지금의 값들): 나올 만한 정도(0이면 안 나온다). month는 그 고장의 철(0이 한겨울 1월, 6이 한여름)
const BIRDS = {
  gull: ({ coast }) => (coast > -0.5 && coast < 2 ? 3 : 0),
  chirp: ({ trees, warm }) => (0.4 + trees) * (0.3 + warm),
  tweet: ({ trees, warm }) => (0.2 + trees) * warm,
  warbler: ({ place, month, trees }) => (['대한민국', '일본'].includes(place) && month > 1.8 && month < 5.6 ? 0.6 * trees : 0), // 휘파람새는 봄에 운다.
  cuckoo: ({ place, month, trees }) => (['대한민국', '일본', '중국', '러시아', '영국', '프랑스', '이탈리아'].includes(place) && month > 3.8 && month < 6.6 ? 0.8 * trees : 0),
  crow: ({ place, warm }) => (['대한민국', '일본', '영국', '러시아'].includes(place) ? 0.2 + 0.3 * (1 - warm) : 0.05),
  kookaburra: ({ place, trees }) => (place === '호주' ? 0.7 * trees + 0.15 : 0),
  parrot: ({ ground, trees }) => (ground === 'jungle' ? 1.2 * trees : 0),
};
const NIGHT_BIRDS = {
  owl: ({ trees }) => trees * 0.8,
  frog: ({ warm, coast, trees, ground }) => (warm > 0.7 && ground !== 'sand' && coast < -0.2 ? 0.6 + trees * 0.4 : 0),
};
const STEPS = { grass: 'grass', jungle: 'grass', sand: 'sand', snow: 'snow', road: 'road', deck: 'deck' };

// place(자리): 그 자리의 소리가 어떻게 들리는지 { near 0~1, side -1~1 }
function buildSound({ place }) {
  const set = { ...SOUND.start, ...readSound() };
  let ctx = null;
  let band = null;
  let mix = null; // 소리가 지나는 곳들 { music, tune, sound, air, cave }
  let live = 0; // 지금 나고 있는 짧은 소리의 수
  const beds = new Map();
  const last = new Map(); // 소리마다 마지막으로 난 때
  const now = { place: '길', on: false, near: 1, night: 0, month: 6, trees: 0, coast: -9, high: 0, ground: 'grass', warm: 1, cave: false, ride: 'walk', speed: 0, burn: 0, spin: 0, fire: null, passing: null, village: false };
  const song = { piece: null, from: 0, next: 0, out: null, place: null, turn: {}, wait: 0.6, stay: 0, want: null };
  const pace = { walk: 0, gallop: 0, chain: 0, oar: 0, chuff: 0, bird: 3, creak: 5, make: 0.5, bright: null };

  function readSound() {
    try {
      return JSON.parse(localStorage.getItem(SOUND_KEY)) || {};
    } catch {
      return {};
    }
  }
  const loudOf = (n, top) => (set.hush ? 0 : (n / 10) ** 1.7 * top);
  function level() {
    if (!ctx) return;
    mix.music.gain.setTargetAtTime(loudOf(set.music, SOUND.music), ctx.currentTime, 0.06);
    mix.sound.gain.setTargetAtTime(loudOf(set.sound, SOUND.sound), ctx.currentTime, 0.06);
  }
  // 브라우저는 처음 누르거나 자판을 친 다음에야 소리를 내게 해준다. 그래서 그때 소리판을 만든다.
  function wake() {
    if (document.hidden || (set.hush && !ctx)) return;
    if (!ctx) {
      const Board = window.AudioContext || window.webkitAudioContext;
      if (!Board) return;
      ctx = new Board();
      band = buildBand(ctx);
      const guard = ctx.createDynamicsCompressor(); // 여러 소리가 겹쳐도 찢어지지 않게 누른다.
      guard.threshold.value = -9;
      guard.ratio.value = 12;
      guard.attack.value = 0.003;
      guard.release.value = 0.2;
      guard.connect(ctx.destination);
      const [music, sound, tune, air, cave] = [0, 0, 1, SOUND.air, 1].map((value) => band.gainOf(value));
      const [hall, wet, echo] = [band.room(true), band.gainOf(SOUND.room), band.gainOf(0.5)];
      music.connect(guard);
      sound.connect(guard);
      tune.connect(music);
      tune.connect(wet);
      wet.connect(hall).connect(music);
      air.connect(sound);
      // 터널 속의 소리와 해냈을 때의 가락은 울린다.
      const cavern = band.room(true);
      cave.connect(sound);
      cave.connect(echo).connect(cavern).connect(sound);
      mix = { music, sound, tune, air, cave };
      level();
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((name) => window.addEventListener(name, wake, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else wake();
  });
  const awake = () => ctx?.state === 'running';

  // 짧은 소리(HITS나 CRIES의 이름). up: 나는 자리(없으면 내 곁), loud와 pitch: 크기와 빠르기의 배수, late: 몇 초 뒤에, gap: 같은 소리가 이만큼(초) 안에 또 나지 않는다.
  function play(name, { up, loud = 1, pitch = 1, late = 0, side = 0, gap = 0.045 } = {}) {
    if (!awake() || set.hush || !set.sound || live >= SOUND.most) return;
    const when = ctx.currentTime + late;
    if (Math.abs(when - (last.get(name) ?? -9)) < gap) return;
    const spot = up ? place(up) : { near: 1, side };
    if (spot.near * loud < 0.03) return;
    last.set(name, when);
    // 늘 똑같으면 기계 같으니 조금씩 다르게 낸다. 종이나 동전처럼 음이 뚜렷한 것은 그대로 둔다.
    const node = band.strike(name, when, { loud: loud * spot.near, pitch: pitch * (['coin', 'gain', 'bell', 'tick'].includes(name) ? 1 : 0.95 + 0.1 * Math.random()), side: spot.side, to: now.cave ? mix.cave : mix.sound });
    live += 1;
    node.onended = () => { live -= 1; };
  }
  // 해냈을 때의 가락. big: 명소나 마을처럼 큰일
  function cheer(big) {
    if (!awake() || set.hush || !set.sound) return;
    cheerTune(now.place, big).forEach((note) => band.sing({ ...note, hard: note.hard * 0.8 }, ctx.currentTime + 0.02 + note.at, mix.cave));
    if (big) band.sing({ hit: 'gong', hard: 0.5, side: 0 }, ctx.currentTime + 0.02, mix.cave);
  }

  /* 음악. 한 곡을 짜두고 조금씩 앞서 적어 넣는다. */
  function stopTune(fade) {
    if (!song.piece) return;
    song.out.gain.cancelScheduledValues(ctx.currentTime);
    song.out.gain.setTargetAtTime(0, ctx.currentTime, fade / 3);
    song.piece = null;
  }
  function startTune() {
    const { want } = song;
    const turn = song.turn[want] || 0;
    song.turn[want] = turn + 1;
    song.place = want;
    const feast = want.endsWith('!'); // 축제의 음악은 고장 이름 뒤에 느낌표를 붙여 부른다.
    song.piece = composeTune(feast ? want.slice(0, -1) : want, { turn, feast, night: now.night > 0.6 && now.on && !feast });
    song.out = band.gainOf(1);
    song.out.connect(mix.tune);
    Object.assign(song, { next: 0, from: ctx.currentTime + 0.15 });
  }
  function playMusic(seconds) {
    if (set.hush || !set.music) {
      stopTune(0.3);
      song.wait = 1;
      return;
    }
    // 고장이 바뀌면 조금 머문 다음 그 고장의 음악으로 넘어간다.
    const place = now.feast ? `${now.place}!` : now.place;
    if (place !== song.want) {
      song.stay += seconds;
      if (song.want === null || song.stay > (now.feast ? 0.5 : SOUND.settle) || place === '길' || song.want === '길') {
        song.want = place;
        stopTune(now.feast ? 1 : 2.4);
        song.wait = now.feast ? 0.5 : 1.4;
      }
    } else song.stay = 0;
    if (!song.piece) {
      song.wait -= seconds;
      if (song.wait < 0 && song.want !== null) startTune();
      return;
    }
    const { notes, long } = song.piece;
    while (song.next < notes.length && song.from + notes[song.next].at < ctx.currentTime + SOUND.ahead) {
      const when = song.from + notes[song.next].at;
      if (when < ctx.currentTime) song.from += ctx.currentTime - when + 0.03; // 화면이 오래 멈췄으면 그만큼 미룬다.
      band.sing(notes[song.next], Math.max(when, ctx.currentTime), song.out);
      song.next += 1;
    }
    if (ctx.currentTime < song.from + long) return;
    song.piece = null;
    song.wait = TUNES[song.want]?.always || now.feast ? 1 : SOUND.rest[0] + Math.random() * (SOUND.rest[1] - SOUND.rest[0]);
  }

  /* 둘레의 소리 */
  function bed(name, strong, speed, side) {
    if (!beds.has(name)) {
      if (strong < 0.01 || !band.has(name)) return; // 누르자마자 한꺼번에 만들면 멈칫한다.
      beds.set(name, band.bed(name, mix.air));
    }
    beds.get(name).set(strong, speed, side);
  }
  // 이어지는 소리의 크기를 지금 자리에 맞춘다. 1초에 네 번 부른다. 값의 뜻은 life.js의 listen에 적혀 있다.
  function hear(next) {
    const { month: real, lat } = next;
    const month = lat < 0 ? (real + 6) % 12 : real; // 남반구는 철이 반대다.
    const heat = 27 - 0.0065 * lat * lat + Math.cos(((month - 6.5) / 6) * Math.PI) * Math.min(Math.abs(lat), 50) * 0.28; // 어림한 기온(℃)
    Object.assign(now, next, { month, warm: clamp01((heat - 8) / 12) });
    if (!awake()) return;
    const { on, near, night, coast, high, trees, ground, fire, ride, speed, burn, spin, passing, cave, rain = 0, gale = 0 } = now;
    if (!on) {
      beds.forEach((each) => each.set(0)); // 시작 화면과 되감기에는 음악만 있다.
      return;
    }
    const k = 0.16 + 0.84 * near; // 멀리서 내려다보면 아득해진다.
    const open = cave ? 0 : k;
    const aloft = ride === 'balloon' || ride === 'heli' || ride === 'plane' || ride === 'jet';
    const shore = (coast > 0 ? Math.max(1 - coast * 0.35, 0.4) : Math.exp(coast * 2.2)) * (aloft ? 0.35 : 1);
    const day = 1 - night;
    bed('sea', shore * open);
    bed('foam', shore * open);
    bed('wind', clamp01(0.14 + high * 0.06 + (aloft ? 0.55 : 0) + (coast > 0.3 ? 0.35 : 0) + (ground === 'snow' ? 0.35 : 0) + (ground === 'sand' ? 0.3 : 0) + 0.25 * (1 - near)) * open);
    bed('gust', clamp01(high * 0.08 + (ground === 'snow' ? 0.6 : 0) + (ground === 'sand' ? 0.5 : 0) + (coast > 1 ? 0.4 : 0)) * open);
    bed('rain', rain * open);
    bed('pour', clamp01(rain * 1.6 - 0.8) * open);
    bed('howl', gale * open);
    bed('leaves', trees * open * near * (1 + gale));
    bed('crickets', clamp01((heat - 12) / 7) * clamp01(night * 1.6 - 0.4) * clamp01(1 - rain * 1.4) * clamp01(-coast * 3) * (ground === 'sand' ? 0.25 : 1) * open * near * (aloft ? 0 : 1));
    bed('cicada', clamp01((heat - 24) / 3) * day * clamp01(1 - rain * 2) * clamp01(trees * 2) * (Math.abs(lat) > 20 && Math.abs(lat) < 45 ? 1 : 0) * open * near * (aloft ? 0 : 1));
    bed('fire', fire ? fire.near * near : 0, 1, fire?.side);
    bed('wake', (ride === 'boat' && 0.12 + 0.88 * speed) || (ride === 'ferry' && 0.35 + 0.65 * speed) || 0);
    bed('steamer', ride === 'ferry' ? 0.45 + 0.55 * speed : 0, 0.9 + 0.3 * speed);
    bed('burner', ride === 'balloon' ? burn ** 2 : 0);
    bed('rotor', (spin || 0) * (ride === 'heli' ? 1 : 0.7) * near, 1);
    bed('jet', ride === 'jet' || ride === 'plane' ? 0.35 + 0.65 * speed : 0);
    bed('prop', ride === 'plane' || ride === 'heli' ? (ride === 'heli' ? 0.35 * spin : 0.4 + 0.6 * speed) : 0, 0.8 + 0.4 * speed);
    bed('car', ride === 'car' ? 0.45 + 0.55 * speed : 0, 0.75 + 1.35 * speed);
    bed('diesel', ride === 'digger' || ride === 'truck' || ride === 'paver' ? 0.5 + 0.5 * speed : 0, 0.8 + 0.9 * speed);
    bed('other', passing && !passing.steam ? passing.near * near : 0, 0.9 + 0.6 * (passing?.speed || 0), passing?.side);
  }
  // 새와 개구리, 닭이 가끔 운다.
  function birds(seconds) {
    if (!now.on || now.cave || now.near < 0.4) return;
    pace.bird -= seconds;
    if (pace.bird > 0) return;
    pace.bird = 2.2 + Math.random() * 6;
    if (['heli', 'plane', 'jet', 'ferry', 'balloon'].includes(now.ride) || now.ground === 'snow') return;
    const wet = now.rain > 0.2;
    if (now.gale > 0.6 || (wet && Math.random() < 0.6)) return; // 비가 오면 새는 조용하고 개구리가 신이 난다.
    const [list, share] = now.night > 0.7 ? [NIGHT_BIRDS, 0.45] : now.night < 0.45 ? [wet ? { frog: NIGHT_BIRDS.frog } : BIRDS, 0.9] : [{}, 0];
    const odds = Object.entries(list).map(([name, test]) => [name, test(now)]).filter(([, n]) => n > 0.02);
    const all = odds.reduce((sum, [, n]) => sum + n, 0);
    if (!all || Math.random() > share * Math.min(0.35 + all, 1)) return;
    let left = Math.random() * all;
    const [name] = odds.find(([, n]) => (left -= n) <= 0) || odds[0];
    const [side, loud] = [Math.random() * 1.7 - 0.85, 0.35 + 0.65 * Math.random()];
    const times = ['chirp', 'tweet', 'cuckoo', 'frog'].includes(name) ? 1 + Math.floor(Math.random() * 3) : 1;
    for (let i = 0; i < times; i += 1) play(name, { side, loud: loud * now.near, late: i * ((CRIES[name].long || 0.5) + 0.12) });
  }
  // 발소리와 바퀴처럼 움직인 만큼 나는 소리. moved: 이번 장면에 간 거리(키)
  function tread(moved, seconds) {
    const { ride, near, ground, cave } = now;
    if (!moved || near < 0.5) return;
    const every = (name, far, then) => {
      pace[name] += moved / far;
      if (pace[name] < 1) return;
      pace[name] %= 1;
      then();
    };
    if (ride === 'walk') every('walk', SOUND.step, () => play(STEPS[now.foot || ground], { loud: near * (cave ? 1.6 : 1) }));
    if (ride === 'horse') every('gallop', SOUND.gallop, () => [0, 0.09, 0.19].forEach((late, i) => play('hoof', { late, loud: near * [0.7, 0.8, 1][i], pitch: [1.1, 1.18, 0.95][i] })));
    if (ride === 'bike') every('chain', 0.8, () => play('chain', { loud: near }));
    if (ride === 'boat' && now.row) every('oar', 4.2, () => play('oar', { loud: near }));
    if (ride === 'boat' && !now.row) {
      pace.creak -= seconds;
      if (pace.creak < 0) {
        pace.creak = 9 + Math.random() * 14;
        play('creak', { loud: near, side: Math.random() - 0.5 });
      }
    }
  }
  // 매 장면 부른다. moved: 간 거리(키)
  function update(seconds, moved) {
    if (!awake()) return;
    playMusic(seconds);
    birds(seconds);
    tread(moved, seconds);
    // 처음 쓸 때 멈칫하지 않게 하나씩 미리 만들어둔다.
    pace.make -= seconds;
    if (pace.make < 0) pace.make = band.ready() ? 0.15 : Infinity;
    // 기차가 곁을 지나면 칙칙폭폭 하고, 가까이 다가오면 기적을 울린다.
    const { passing } = now;
    if (now.on && passing?.steam && passing.speed > 0.05) {
      pace.chuff += seconds * (1.5 + 7 * passing.speed);
      if (pace.chuff > 1) {
        pace.chuff %= 1;
        play('chuff', { loud: passing.near * now.near, side: passing.side });
      }
      if (passing.near > 0.3 && !pace.blew) play('whistle', { loud: passing.near * now.near * 1.2, side: passing.side });
      if (passing.near > 0.3) pace.blew = true;
    }
    if (!(passing?.steam && passing.near > 0.12)) pace.blew = false;
    // 동이 트면 마을의 닭이 운다.
    const bright = now.night < 0.5;
    if (bright && pace.bright === false && now.village && now.on) [0, 2.1].forEach((late, i) => play('rooster', { late, loud: 0.7 - i * 0.35, side: 0.5 - i }));
    pace.bright = bright;
  }
  // 소리에 탈이 나도 게임은 멈추지 않는다. 까닭을 콘솔에 남기고 조용히 있는다.
  let broken = false;
  const safely = (job) => (...given) => {
    if (broken) return;
    try {
      job(...given);
    } catch (error) {
      broken = true;
      console.error('소리를 내다가 멈췄어요', error);
      ctx?.suspend().catch(() => {});
    }
  };
  return {
    set, play: safely(play), cheer: safely(cheer), hear: safely(hear), update: safely(update),
    // 막대를 움직이거나 끄고 켤 때
    change(more) {
      Object.assign(set, more);
      try {
        localStorage.setItem(SOUND_KEY, JSON.stringify(set));
      } catch {} // 저장이 막혀 있으면 다음에는 처음 크기로 나온다.
      wake();
      level();
    },
    look: () => ({ state: ctx?.state || '', song, now, live, beds: [...beds.keys()], mix, ctx }), // 검사할 때 들여다본다.
  };
}
