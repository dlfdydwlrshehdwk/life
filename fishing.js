// 낚시: 물고기와 조개, 이름난 어장, 찌를 던져서 낚아 올리는 순서, 물고기 떼와 갈매기

// 물고기가 물에서 나왔을 때의 가방 속 이름은 갈래(ITEMS)이고, 그 고장에서 부르는 이름은 종류(BREEDS)다.
const FISHING = {
  far: [2.8, 2.3, 3.3, 1.8], // 찌가 떨어지는 거리(키). 앞의 것부터 살펴본다.
  shore: 3.2, // 물가에서 이만큼(키) 안이면 낚싯대를 던질 수 있다.
  cast: 0.8, // 던지는 시간(초)
  wait: [1.7, 4.8], // 물 때까지 기다리는 시간. 물고기 떼 가까이면 더 짧다.
  bite: 1.05, // 찌가 잠긴 뒤 이 안에 낚아채야 한다.
  reel: 0.75, // 물에서 나와 손까지 오는 시간
  show: 1.25, // 들어 보이는 시간
  big: 0.11, // 월척이 물 확률
  pulls: 8, // 월척은 이만큼 당겨야 올라온다.
  fight: 5, // 그동안 버티는 시간
  shoal: 6, // 물고기 떼에서 이만큼(키) 안이면 떼 한가운데로 친다.
  see: 46, // 물고기 떼와 갈매기가 보이는 거리(키)
  flat: 2.8, // 갯벌은 물가에서 이만큼(키)까지다.
  heal: 12, // 다 잡은 바다가 다시 차는 데 걸리는 달
  many: 70, // 한 어장에서 잇달아 낚을 수 있는 마릿수
  odd: [0.03, 0.055], // 낡은 장화, 유리병 편지가 걸리는 확률(앞의 것까지 더한 값)
  view: 10, // 낚는 동안 카메라가 이만큼(키) 가까이 온다.
  pitch: 41, // 내려다보는 각도
  side: 1.85, // 그동안 화면 위쪽에서 찌까지의 각도. 1.57이면 바로 옆이고, 크면 바다 쪽에서 본다(벼랑이 찌를 가리지 않는다).
  lazy: 3, // 이만큼 잇달아 놓치도록 가만히 있으면 저절로 찌를 거둔다.
};

// 갈래: 가방에 담기는 이름과 그림, 하나 값(냥)
const CATCHES = {
  bluefish: ['등푸른생선', 2, '<path d="M2.500 13.500c4-6.500 12-7.500 17-1.500l6-4.500-1.500 6.500 1.500 6-6-4c-5 5.500-13 4.500-17-2.500z" fill="#3f7f9f"/><path d="M2.500 13.500c4 2 11 2.500 17 0.500l5-0.500 1 6.500-6-4c-5 5.500-13 4.500-17-2.500z" fill="#dfe8ea"/><path d="M9 10.500l1.500 2.500M12.500 9.500l1.500 3M16 10l1 2.500" stroke="#26546c" stroke-width="1.300" stroke-linecap="round"/><circle cx="6.500" cy="12.500" r="1.100" fill="#1f2a30"/>'],
  whitefish: ['흰살생선', 3, '<path d="M2.500 14c3.500-8 12-9.500 17.500-2.500l5.500-4-1.200 6.500 1.200 6.500-5.500-4c-5.500 7-14 5.500-17.500-2.500z" fill="#c9a888"/><path d="M2.500 14c5 2.500 12 3 17.500 1l4.300-1 1.200 6.500-5.500-4c-5.500 7-14 5.500-17.500-2.500z" fill="#f4ece0"/><path d="M9 7.500c3-2.500 7-2 9 1.500z" fill="#a98564"/><circle cx="6.800" cy="12.500" r="1.200" fill="#2a211c"/>'],
  salmon: ['연어', 5, '<path d="M2 13.500c4.500-6.500 13-7 18-1l5.500-4-1.300 5.500 1.300 5.500-5.500-3.500c-5 5.500-13.500 4.500-18-2.500z" fill="#d2584a"/><path d="M2 13.500c5 2.500 12.500 3 18 1l4.200-0.500 1.300 5.500-5.500-3.500c-5 5.500-13.500 4.500-18-2.500z" fill="#f2a58e"/><path d="M2 13.500c1.500-2.200 3.300-3.700 5.300-4.700-0.600 3-0.500 6 0.500 8.700-2.200-0.700-4.200-2-5.800-4z" fill="#5d6b52"/><circle cx="5.300" cy="12.500" r="1" fill="#20261e"/>'],
  tuna: ['참치', 7, '<path d="M2 14c4-8.500 14-9 18.500-1.200L25.500 6l-1.800 8 1.800 8-5-6.500C16 23 6 22.500 2 14z" fill="#24406b"/><path d="M2 14c6 2.500 13 2.800 18.500 0.500l3.200-0.500 1.800 8-5-6.500C16 23 6 22.500 2 14z" fill="#d5dde4"/><path d="M12 7.500l3-4 1 4.500zM15 9.500l1-1.500 1 2z" fill="#f0c447"/><circle cx="6" cy="12.500" r="1.200" fill="#0f1a2a"/>'],
  squid: ['오징어', 3, '<path d="M14 2l6 6-2.500 1.500v8h-7v-8L8 8z" fill="#d98a72"/><path d="M10.500 17h7l1 3.500h-9z" fill="#f0c6b2"/><path d="M10.500 20c-1 2-1.500 4-3 5M13 20.500c0 2-0.500 3.500-1 5.500M15.500 20.500c0 2 0.500 3.500 1 5.500M17.500 20c1 2 1.500 4 3 5" fill="none" stroke="#d98a72" stroke-width="1.700" stroke-linecap="round"/><circle cx="12" cy="18.700" r="0.900" fill="#2b1c1a"/><circle cx="16" cy="18.700" r="0.900" fill="#2b1c1a"/>'],
  octopus: ['문어', 5, '<path d="M14 3c5 0 7.500 4 6.500 8.500-0.500 2.300-1.500 3.500-1.500 5H9c0-1.500-1-2.700-1.500-5C6.500 7 9 3 14 3z" fill="#b8453a"/><path d="M9 15.500c-1 3-3 4.500-5.500 4M11 16.500c-0.500 4-2 6.500-4.500 7.500M14 16.500V25M17 16.500c0.500 4 2 6.500 4.500 7.500M19 15.500c1 3 3 4.500 5.500 4" fill="none" stroke="#b8453a" stroke-width="2.500" stroke-linecap="round"/><circle cx="11.300" cy="12" r="1.400" fill="#fff3e0"/><circle cx="16.700" cy="12" r="1.400" fill="#fff3e0"/><circle cx="11.300" cy="12.200" r="0.700" fill="#2b1210"/><circle cx="16.700" cy="12.200" r="0.700" fill="#2b1210"/>'],
  shrimp: ['새우', 4, '<path d="M21 6c-8-2.500-15 2-15 9 0 4.500 3.500 8 8 8l3-1-1.500-3c-2.500 0.500-4.500-1.200-4.500-4 0-3 3.500-4.800 8-4z" fill="#f08a5d"/><path d="M8.500 9.500l3.500 2.300M6.500 13.500l4.500 1M7.500 18.500l4-1.500M12 5.700l1.200 4" stroke="#d2643a" stroke-width="1.300" stroke-linecap="round"/><path d="M17 22l3.500 3 0.500-4z" fill="#d2643a"/><path d="M20.500 7c3 0 5 2 5.500 5M20 9c2 0.500 3 2 3 4" fill="none" stroke="#d2643a" stroke-width="1.100" stroke-linecap="round"/><circle cx="18" cy="7.700" r="1" fill="#2b1a14"/>'],
  crab: ['게', 4, '<path d="M7 9.500C3.500 9.500 2 7 3 3.500c1.500 0.500 2 1.500 2.200 2.500C6 4.800 7 4 8.500 4 9.500 7 8.800 8.800 7 9.500zM21 9.500c3.500 0 5-2.500 4-6-1.500 0.500-2 1.500-2.200 2.500C22 4.800 21 4 19.500 4c-1 3-0.300 4.800 1.500 5.500z" fill="#e0603a"/><path d="M6 16l-4 1.500M7 19l-3.500 3M9.500 21l-2 3.500M22 16l4 1.500M21 19l3.500 3M18.500 21l2 3.500" stroke="#c94a2a" stroke-width="1.900" stroke-linecap="round"/><path d="M14 9.500c5.500 0 9 2.500 9 6 0 4-4 7-9 7s-9-3-9-7c0-3.500 3.500-6 9-6z" fill="#e0603a"/><circle cx="11.300" cy="12.500" r="1.100" fill="#2b1410"/><circle cx="16.700" cy="12.500" r="1.100" fill="#2b1410"/>'],
  lobster: ['바닷가재', 9, '<path d="M8.500 11C4 11 2 7.500 4 3c1.700 0.800 2.200 2 2.300 3.200C7.300 5 8.500 4.500 10 5c0.700 3 0 5-1.500 6zM19.500 11c4.500 0 6.500-3.500 4.500-8-1.700 0.800-2.200 2-2.300 3.200C20.700 5 19.500 4.500 18 5c-0.700 3 0 5 1.500 6z" fill="#c22f2a"/><path d="M14 8c3 0 4.500 2.500 4.500 6 0 5-1.500 9-4.500 9s-4.500-4-4.500-9c0-3.500 1.500-6 4.500-6z" fill="#d43c33"/><path d="M10 15h8M10.300 18h7.400M11.500 21h5" stroke="#962320" stroke-width="1.200"/><path d="M14 21.500l4.500 4.500h-9z" fill="#c22f2a"/><path d="M9.500 13L5 14.500M9.500 16L5 18.500M18.500 13l4.500 1.500M18.500 16l4.500 2.500" stroke="#c22f2a" stroke-width="1.400" stroke-linecap="round"/><circle cx="12.300" cy="10.500" r="0.900" fill="#25100e"/><circle cx="15.700" cy="10.500" r="0.900" fill="#25100e"/>'],
  clam: ['조개', 2, '<path d="M14 23C7 23 3 18 3 12.500 5 7 9.500 5 14 5s9 2 11 7.500C25 18 21 23 14 23z" fill="#e6d3b0"/><path d="M14 22.500V6M14 22.500L8 7.500M14 22.500L20 7.500M14 22.500L4 13M14 22.500L24 13" stroke="#b1916a" stroke-width="1.300" stroke-linecap="round"/><path d="M10.500 22.500h7l-1 2.500h-5z" fill="#c9ad83"/>'],
};
Object.entries(CATCHES).forEach(([id, [name, worth, icon]]) => {
  ITEMS[id] = { name, icon };
  PRICES.worth[id] = worth;
});

// 종류: 이름 → [갈래, [작은 것, 큰 것](cm), 모습]
// 모습. back: 등, belly: 배, deep: 몸의 높이(길이 1에), mark: 무늬 [모양, 색]('bars' 세로줄, 'dots' 점, 'line' 옆줄), tone: 게와 오징어의 색
const BREEDS = {
  고등어: ['bluefish', [18, 48], { back: '#2f7f86', belly: '#e4ebe8', deep: 0.22, mark: ['bars', '#1d4a55'] }],
  멸치: ['bluefish', [7, 17], { back: '#4f7f95', belly: '#e9eef0', deep: 0.17, mark: ['line', '#a9c4cf'] }],
  정어리: ['bluefish', [12, 27], { back: '#2f6489', belly: '#dfe7ea', deep: 0.2, mark: ['dots', '#1c3a52'] }],
  청어: ['bluefish', [18, 42], { back: '#31566f', belly: '#dde4e8', deep: 0.23, mark: ['line', '#8fb0bf'] }],
  방어: ['bluefish', [40, 120], { back: '#3a6f86', belly: '#e6ebe6', deep: 0.25, mark: ['line', '#e3b93f'] }],
  전갱이: ['bluefish', [15, 42], { back: '#5d8a6f', belly: '#e8ebe0', deep: 0.26, mark: ['line', '#c9b25a'] }],
  안초비: ['bluefish', [8, 19], { back: '#3a6d80', belly: '#e6ecee', deep: 0.17, mark: ['line', '#9fc0cc'] }],
  흑해멸치: ['bluefish', [7, 18], { back: '#4a6f86', belly: '#e4eaee', deep: 0.17, mark: ['line', '#b0c8d4'] }],
  힐사: ['bluefish', [25, 58], { back: '#4f6f7a', belly: '#edf0ea', deep: 0.32, mark: ['line', '#d9b7a8'] }],
  갈치: ['bluefish', [60, 150], { back: '#c9d2d8', belly: '#eef2f4', deep: 0.09, mark: ['line', '#9fb0ba'] }],
  참조기: ['whitefish', [16, 38], { back: '#b99a5f', belly: '#f0cf62', deep: 0.27 }],
  부세: ['whitefish', [25, 70], { back: '#c08a4a', belly: '#f2c24f', deep: 0.27 }],
  참돔: ['whitefish', [25, 95], { back: '#d8604f', belly: '#f3d3c9', deep: 0.4, mark: ['dots', '#6fa8d8'] }],
  가자미: ['whitefish', [18, 48], { back: '#8a7350', belly: '#a58d66', deep: 0.5, flat: true, mark: ['dots', '#c98a4a'] }],
  숭어: ['whitefish', [28, 80], { back: '#6f7f86', belly: '#e6e9e6', deep: 0.23, mark: ['line', '#4f5f68'] }],
  대구: ['whitefish', [45, 140], { back: '#8a7a4f', belly: '#efe8d6', deep: 0.27, mark: ['dots', '#5f5230'] }],
  명태: ['whitefish', [30, 80], { back: '#6b6a4a', belly: '#eee9d8', deep: 0.21, mark: ['dots', '#47472f'] }],
  쏨뱅이: ['whitefish', [18, 50], { back: '#c2452f', belly: '#f0b79a', deep: 0.36, mark: ['dots', '#7d2a1f'] }],
  하무르: ['whitefish', [35, 110], { back: '#8a6a4a', belly: '#dccab0', deep: 0.33, mark: ['dots', '#d0702f'] }],
  코르비나: ['whitefish', [30, 85], { back: '#7d8f98', belly: '#eceff0', deep: 0.27, mark: ['line', '#c9a24f'] }],
  바라문디: ['whitefish', [45, 130], { back: '#7f8a6f', belly: '#e9e6cf', deep: 0.31 }],
  붉돔: ['whitefish', [20, 65], { back: '#c94f4a', belly: '#f5c9bd', deep: 0.4 }],
  연어: ['salmon', [50, 95], { back: '#5f7f8f', belly: '#e9e4e0', deep: 0.25, mark: ['dots', '#33474f'] }],
  홍연어: ['salmon', [45, 82], { back: '#c23f33', belly: '#d8604f', deep: 0.28, head: '#5d7a4f' }],
  가다랑어: ['tuna', [40, 95], { back: '#2f3f78', belly: '#dfe5ea', deep: 0.27, mark: ['line', '#3f4f80'] }],
  참다랑어: ['tuna', [120, 290], { back: '#1f355f', belly: '#cdd6dd', deep: 0.3, fin: '#f0c447' }],
  남방참다랑어: ['tuna', [100, 230], { back: '#243a55', belly: '#d0d8da', deep: 0.3, fin: '#e8b93f' }],
  황다랑어: ['tuna', [70, 200], { back: '#2a4a6a', belly: '#e6e3cf', deep: 0.27, fin: '#ffd23f' }],
  살오징어: ['squid', [18, 38], { tone: '#c96f55', pale: '#f0c0aa' }],
  화살오징어: ['squid', [14, 28], { tone: '#d99a8a', pale: '#f6dccf' }],
  일렉스오징어: ['squid', [18, 40], { tone: '#b8604f', pale: '#ecb7a2' }],
  갑오징어: ['squid', [15, 42], { tone: '#8f6f4f', pale: '#e6cfae' }],
  참문어: ['octopus', [40, 110], { tone: '#b04a35', pale: '#e8b28f' }],
  보리새우: ['shrimp', [12, 26], { tone: '#d99a5f', pale: '#7d4f3a' }],
  흰새우: ['shrimp', [10, 20], { tone: '#e8cdb6', pale: '#c99a82' }],
  타이거새우: ['shrimp', [15, 33], { tone: '#7d8f86', pale: '#2f3f42' }],
  꽃게: ['crab', [12, 25], { tone: '#5f7f6a', pale: '#4f7fb5' }],
  대게: ['crab', [25, 75], { tone: '#c97a45', pale: '#f0d0a0', long: 1.5 }],
  털게: ['crab', [15, 40], { tone: '#b5793f', pale: '#e6c08a' }],
  왕게: ['crab', [60, 170], { tone: '#a8352f', pale: '#e6a08a', long: 1.55 }],
  푸른꽃게: ['crab', [12, 24], { tone: '#3f6f9f', pale: '#8fc0e0' }],
  바닷가재: ['lobster', [22, 62], { tone: '#2f4f68', pale: '#c9603a' }],
  닭새우: ['lobster', [20, 48], { tone: '#a83f2f', pale: '#e8b04f' }],
  바지락: ['clam', [3, 6], { tone: '#b9a98a' }],
  굴: ['clam', [6, 17], { tone: '#8f8f86' }],
  홍합: ['clam', [5, 12], { tone: '#2f3550' }],
  초록홍합: ['clam', [8, 22], { tone: '#3f8a5f' }],
  모시조개: ['clam', [3, 6], { tone: '#6f665a' }],
  대합: ['clam', [6, 14], { tone: '#cfc4b0' }],
};

// 이름난 어장: [이름, [위도, 경도, 남북 반지름, 동서 반지름], { 종류: 얼마나 흔한지 }, 그 밖의 값]. 앞의 것부터 보므로 좁은 바다를 앞에 둔다.
// 이름은 저장되니 바꾸지 않는다. many: 잇달아 낚을 수 있는 마릿수(넓고 이름난 바다일수록 많다)
const GROUNDS = [
  ['영덕 대게', [36.4, 129.7, 0.8, 0.9], { 대게: 6, 가자미: 2, 방어: 1 }],
  ['울릉도 오징어', [37.7, 130.2, 1.8, 2], { 살오징어: 6, 고등어: 2, 방어: 1 }],
  ['연평도 꽃게', [37.3, 125.6, 1.4, 1.5], { 꽃게: 5, 참조기: 4 }],
  ['제주 갈치', [33.2, 126.5, 0.9, 1.6], { 갈치: 5, 참돔: 2, 고등어: 2 }],
  ['남해 멸치', [34.5, 128.2, 0.9, 1.7], { 멸치: 6, 참돔: 2, 고등어: 1 }],
  ['홋카이도 연어', [43.4, 145.4, 2, 2.6], { 연어: 5, 털게: 3, 청어: 2 }],
  ['도사 가다랑어', [32.8, 133.4, 1, 1.9], { 가다랑어: 5, 정어리: 2, 참돔: 1 }],
  ['아카시 문어', [34.1, 135, 0.9, 1.5], { 참문어: 5, 참돔: 3, 갑오징어: 1 }],
  ['저우산 갈치', [30.2, 122.6, 1.9, 1.6], { 갈치: 4, 부세: 3, 보리새우: 4 }, { many: 110 }],
  ['캄차카 연어', [52.5, 158.8, 3.6, 3.8], { 홍연어: 5, 왕게: 3, 명태: 2 }, { many: 120 }],
  ['바렌츠해 왕게', [69.6, 33, 1.6, 6], { 왕게: 4, 대구: 4 }],
  ['브리스톨만 연어', [57.6, -159.4, 2.2, 4.4], { 홍연어: 6, 왕게: 2, 명태: 2 }, { many: 130 }],
  ['몬터레이 정어리', [36.5, -122.3, 1.6, 1.4], { 정어리: 5, 화살오징어: 3 }],
  ['메인 바닷가재', [43.5, -69.3, 1.2, 2.2], { 바닷가재: 6, 대구: 1, 청어: 2 }],
  ['그랜드뱅크스 대구', [46.2, -51.8, 2.4, 3], { 대구: 7, 청어: 2 }, { many: 150 }],
  ['멕시코만 새우', [28.8, -90.6, 1.7, 4], { 흰새우: 6, 꽃게: 1, 숭어: 1 }, { many: 100 }],
  ['로포텐 대구', [68.2, 13.8, 1.4, 3], { 대구: 7, 청어: 2 }, { many: 130 }],
  ['북해 청어', [56, 2.8, 3.6, 4.4], { 청어: 6, 대구: 3, 가자미: 2 }, { many: 130 }],
  ['마르세유 쏨뱅이', [43, 5.2, 0.9, 1.8], { 쏨뱅이: 5, 정어리: 2, 참문어: 1 }],
  ['시칠리아 참다랑어', [37.7, 12.2, 1.3, 2.4], { 참다랑어: 4, 정어리: 3, 참문어: 2 }],
  ['알렉산드리아 정어리', [31.5, 30, 0.9, 2.2], { 정어리: 5, 숭어: 3, 흰새우: 1 }],
  ['페르시아만 하무르', [25.4, 54.3, 1.2, 2.4], { 하무르: 6, 타이거새우: 2 }],
  ['구자라트 새우', [21, 69.7, 1.6, 1.8], { 타이거새우: 5, 붉돔: 2, 갑오징어: 1 }],
  ['팔크 해협 꽃게', [9.9, 79.5, 1.3, 1.3], { 푸른꽃게: 5, 갑오징어: 3 }],
  ['벵골만 힐사', [21.2, 89.6, 1.3, 3], { 힐사: 6, 타이거새우: 3 }, { many: 100 }],
  ['깹 꽃게', [10.3, 103.6, 0.9, 1], { 푸른꽃게: 6, 화살오징어: 2 }],
  ['몰디브 가다랑어', [4, 73.2, 3.4, 2.6], { 가다랑어: 5, 황다랑어: 3 }, { many: 120 }],
  ['미크로네시아 참치', [7.3, 151.6, 4, 6], { 황다랑어: 5, 가다랑어: 4 }, { many: 150 }],
  ['페루 안초비', [-10.8, -77.9, 4, 1.8], { 안초비: 6, 코르비나: 4 }, { many: 170 }],
  ['파타고니아 오징어', [-46, -62.6, 3.6, 3.8], { 일렉스오징어: 7, 가자미: 1 }, { many: 130 }],
  ['산호초 바라문디', [-18, 147, 3.4, 1.8], { 바라문디: 4, 붉돔: 3, 타이거새우: 3 }],
  ['태즈메이니아 닭새우', [-42.7, 148.2, 1.5, 1.4], { 닭새우: 5, 갑오징어: 2, 화살오징어: 1 }],
  ['포트링컨 참다랑어', [-35.3, 136, 1.4, 1.9], { 남방참다랑어: 4, 정어리: 3 }],
  ['뤼데리츠 정어리', [-27.5, 15, 3, 1.6], { 정어리: 6, 닭새우: 2 }, { many: 120 }],
  ['모리타니 문어', [20.3, -17.4, 2.2, 1.6], { 참문어: 7, 숭어: 1 }, { many: 100 }],
  ['흑해 멸치', [42.4, 38.5, 1.8, 4.6], { 흑해멸치: 7, 가자미: 1, 전갱이: 2 }, { many: 100 }],
  // 갯벌과 굴밭. 낚싯대 없이 손으로 줍는다.
  ['서해 갯벌', [36.9, 126.5, 1, 1], { 바지락: 7, 굴: 2 }, { mud: true }],
  ['아르카숑 굴밭', [44.7, -1.1, 0.7, 0.7], { 굴: 8, 홍합: 1 }, { mud: true }],
  ['베네치아 석호', [45.2, 12.3, 0.8, 0.9], { 모시조개: 7, 홍합: 2 }, { mud: true }],
  ['와덴해 갯벌', [53.7, 7.6, 0.8, 2.2], { 홍합: 6, 굴: 2 }, { mud: true }],
  ['케이프코드 갯벌', [41.9, -70.8, 0.8, 1], { 대합: 7, 굴: 1 }, { mud: true }],
  ['말버러 홍합', [-41.2, 173.8, 0.9, 1], { 초록홍합: 8 }, { mud: true }],
].map(([name, area, fish, more]) => ({ name, area, fish, ...more }));

// 어장이 아닌 바다에서 낚이는 것. 얼마나 북쪽이나 남쪽인지로 나눈다. [위도의 끝, { 종류: 몫 }]
const PLAIN_SEAS = [[24, { 전갱이: 5, 붉돔: 3, 화살오징어: 1 }], [48, { 고등어: 6, 숭어: 3, 가자미: 1 }], [90, { 청어: 5, 가자미: 2, 명태: 2 }]];

// 어장 한가운데에서 얼마나 떨어졌는지. 1이면 가장자리
function groundGap({ area: [a, o, tall, wide] }, lat, lon) {
  return Math.hypot((lat - a) / tall, (((lon - o + 540) % 360) - 180) / wide);
}
// 그 자리의 어장이나(mud가 참이면) 갯벌. 없으면 undefined
function fishAt(up, mud = false) {
  const { lat, lon } = spotOf(up);
  return GROUNDS.find((ground) => Boolean(ground.mud) === mud && groundGap(ground, lat, lon) <= 1);
}
// 엉뚱한 것이 걸렸을 때의 말. boot: 낡은 장화, letter: 유리병 속의 편지
const ODD_WORDS = {
  boot: ['낡은 장화가 올라왔어요. 한 짝뿐이라 더 아쉬워요', '장화예요. 다른 한 짝은 물고기가 신고 있나 봐요', '구멍 난 장화가 걸렸어요. 바다도 가끔 정리를 하나 봐요'],
  letter: [
    "유리병 속에 편지가 있어요. '이걸 읽는 사람, 오늘 하루도 잘 보내요'", "유리병 속에 편지가 있어요. '살려주세요. 아니, 이제 괜찮아요. 여기 과일이 맛있어요'",
    "유리병 속에 편지가 있어요. '바다 건너에도 달이 하나인가요?'", "유리병 속에 편지가 있어요. '열 살의 나에게. 편지는 물에 던지면 늦게 와요'",
  ],
};
// { 이름: 몫 } 가운데에서 하나를 고른다. k: 0~1
function pickOne(parts, k) {
  let left = k * Object.values(parts).reduce((sum, n) => sum + n, 0);
  return Object.keys(parts).find((name) => (left -= parts[name]) < 0) || Object.keys(parts)[0];
}

/* ---------- 모형. 길이 1, 한가운데가 원점, 머리가 +Z ---------- */

const CATCH_SHAPES = {
  // 물고기: 앞뒤로 갸름한 몸, 꼬리와 지느러미, 눈
  fish(kit, { back, belly, deep, mark: [shape, ink] = [], fin = back, head = back, flat }) {
    const [high, thick] = flat ? [0.09, deep] : [deep, deep * 0.52];
    const body = new THREE.SphereGeometry(0.5, 14, 12);
    const { position } = body.attributes;
    for (let i = 0; i < position.count; i += 1) {
      const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
      const slim = z < 0 ? 1 - 0.62 * (z / 0.5) ** 2 * 0.9 : 1 - 0.18 * (z / 0.5) ** 2; // 꼬리로 갈수록 가늘다.
      position.setXYZ(i, x * thick * slim * 2, y * high * slim * 2, z * 0.86 + 0.07);
    }
    body.computeVertexNormals();
    const skin = (x, y, z) => {
      const top = flat ? y > -0.01 : y > high * 0.08;
      if (z > 0.33) return top ? head : belly;
      if (shape === 'line' && Math.abs(y - high * 0.12) < high * 0.17) return ink;
      if (shape === 'bars' && top && Math.floor((z + 1) * 17) % 2 === 0) return ink;
      if (shape === 'dots' && top && scatter(Math.floor(z * 23) + Math.floor(y * 40) * 5) > 0.72) return ink;
      return top ? back : belly;
    };
    kit.add(body, skin);
    const wing = (points, color) => { // 납작한 지느러미. 앞뒤로 다 보이게 두 장을 겹친다.
      [points, [...points].reverse()].forEach((list) => {
        const sheet = new THREE.BufferGeometry();
        sheet.setAttribute('position', new THREE.BufferAttribute(new Float32Array(list.flat()), 3));
        kit.add(sheet, color);
      });
    };
    const side = flat ? (y, z) => [y, 0.01, z] : (y, z) => [0, y, z]; // 넙치는 옆으로 누웠다.
    const fork = Math.max(deep, 0.14) * (deep < 0.12 ? 0.5 : 0.95);
    wing([side(0, -0.3), side(fork * 0.62, -0.56), side(fork * 0.1, -0.44)], fin);
    wing([side(0, -0.3), side(fork * 0.1, -0.44), side(-fork * 0.62, -0.56)], fin);
    const crest = deep * (flat ? 0.95 : 0.9);
    wing([side(crest * 0.8, 0.16), side(crest * 1.35, -0.02), side(crest * 0.62, -0.17)], fin);
    wing([side(-crest * 0.7, -0.02), side(-crest * 1.2, -0.14), side(-crest * 0.5, -0.2)], fin);
    if (!flat) [-1, 1].forEach((x) => wing([[x * thick * 0.86, -0.01, 0.2], [x * thick * 1.7, -deep * 0.35, 0.05], [x * thick * 0.86, -deep * 0.24, 0.12]], fin));
    [-1, 1].forEach((x) => {
      const [ex, ey] = flat ? [x * 0.05, 0.075] : [x * thick * 0.68, high * 0.2];
      kit.ball(0.034, ex, ey, 0.37, '#f4f1e6', 7);
      kit.ball(0.021, flat ? ex : ex * 1.2, flat ? ey + 0.022 : ey, 0.382, '#1a1c20', 6);
    });
  },
  squid(kit, { tone, pale }) {
    kit.add(new THREE.ConeGeometry(0.13, 0.62, 10).rotateX(Math.PI / 2), tone, 0, 0, 0.2);
    kit.add(new THREE.ConeGeometry(0.24, 0.24, 4).scale(1, 1, 0.16).rotateX(Math.PI / 2), tone, 0, 0.02, 0.4);
    kit.ball(0.1, 0, 0, -0.13, pale, 9);
    [-1, 1].forEach((x) => kit.ball(0.034, x * 0.09, 0.02, -0.13, '#1a1c20', 6));
    for (let i = 0; i < 8; i += 1) {
      const [x, y] = [Math.cos(i * 0.785) * 0.05, Math.sin(i * 0.785) * 0.05];
      kit.beam([x, y, -0.18], [x * 2.6, y * 2.6, -0.4 - 0.1 * (i % 2)], 0.028, i % 2 ? tone : pale);
    }
  },
  octopus(kit, { tone, pale }) {
    kit.add(new THREE.SphereGeometry(0.2, 12, 9).scale(1, 0.95, 1.25), tone, 0, 0.03, 0.24);
    [-1, 1].forEach((x) => {
      kit.ball(0.045, x * 0.12, 0.1, 0.06, pale, 7);
      kit.ball(0.024, x * 0.145, 0.115, 0.045, '#1a1c20', 6);
    });
    for (let i = 0; i < 8; i += 1) {
      const turn = i * 0.785 + 0.39;
      const [x, y] = [Math.cos(turn), Math.sin(turn)];
      kit.beam([x * 0.08, y * 0.08, 0.04], [x * 0.2, y * 0.2, -0.2], 0.06, tone);
      kit.beam([x * 0.2, y * 0.2, -0.19], [x * (i % 2 ? 0.12 : 0.3), y * (i % 2 ? 0.12 : 0.3), -0.46], 0.04, i % 2 ? pale : tone);
    }
  },
  shrimp(kit, { tone, pale }) {
    for (let i = 0; i < 8; i += 1) { // 등이 굽은 마디들
      const turn = 0.35 + i * 0.33;
      const r = 0.12 - i * 0.009;
      kit.add(new THREE.SphereGeometry(r, 9, 7).scale(0.8, 1, 0.9), i % 2 ? pale : tone, 0, Math.sin(turn) * 0.3 - 0.12, Math.cos(turn) * 0.34);
    }
    kit.beam([0, 0.02, 0.36], [0, 0.1, 0.6], 0.03, pale);
    [-1, 1].forEach((x) => {
      kit.ball(0.026, x * 0.07, 0.03, 0.42, '#1a1c20', 6);
      kit.beam([x * 0.03, -0.02, 0.42], [x * 0.16, 0.24, 0.66], 0.012, pale);
      for (let i = 0; i < 4; i += 1) kit.beam([x * 0.05, -0.08, 0.26 - i * 0.1], [x * 0.1, -0.22, 0.24 - i * 0.12], 0.018, pale);
      kit.add(new THREE.SphereGeometry(0.07, 7, 5).scale(0.7, 0.3, 1.2), tone, x * 0.05, -0.1, -0.38);
    });
  },
  crab(kit, { tone, pale, long = 1 }) {
    const wide = 0.26 / (long > 1 ? 1.35 : 1);
    kit.add(new THREE.SphereGeometry(wide, 12, 8).scale(1.25, 0.42, 0.9), (x, y) => (y > -0.02 ? tone : pale));
    [-1, 1].forEach((x) => {
      kit.ball(0.026, x * 0.07, 0.07, wide * 0.86, '#1a1c20', 6);
      for (let i = 0; i < 4; i += 1) {
        const back = 0.1 - i * 0.09;
        const [mid, tip] = [wide * 1.2 + 0.1 * long, wide * 1.2 + 0.24 * long];
        kit.beam([x * wide * 0.95, 0, back], [x * mid, 0.09, back * 1.6], 0.045, tone);
        kit.beam([x * mid, 0.09, back * 1.6], [x * tip, -0.1, back * 2.2], 0.032, pale);
      }
      kit.beam([x * wide * 0.85, 0, 0.14], [x * (wide + 0.12), 0.03, 0.3], 0.055, tone);
      kit.add(new THREE.SphereGeometry(0.08, 8, 6).scale(0.8, 0.6, 1.4), pale, x * (wide + 0.1), 0.03, 0.4);
    });
  },
  lobster(kit, { tone, pale }) {
    kit.add(new THREE.SphereGeometry(0.12, 10, 7).scale(0.9, 0.85, 1.7), tone, 0, 0, 0.1);
    for (let i = 0; i < 5; i += 1) kit.add(new THREE.SphereGeometry(0.1 - i * 0.009, 9, 6).scale(1, 0.7, 0.62), i % 2 ? pale : tone, 0, -0.01, -0.12 - i * 0.075);
    [-1, 0, 1].forEach((x) => kit.add(new THREE.SphereGeometry(0.07, 7, 5).scale(0.7, 0.24, 1.2), tone, x * 0.09, 0, -0.5 + Math.abs(x) * 0.03));
    [-1, 1].forEach((x) => {
      kit.ball(0.02, x * 0.05, 0.07, 0.28, '#1a1c20', 6);
      kit.beam([x * 0.04, 0.03, 0.28], [x * 0.24, 0.2, 0.62], 0.012, pale);
      kit.beam([x * 0.08, 0, 0.2], [x * 0.2, 0.02, 0.32], 0.05, tone);
      kit.add(new THREE.SphereGeometry(0.09, 8, 6).scale(0.75, 0.5, 1.6), tone, x * 0.21, 0.02, 0.44);
      for (let i = 0; i < 3; i += 1) kit.beam([x * 0.09, -0.02, 0.14 - i * 0.09], [x * 0.24, -0.09, 0.16 - i * 0.11], 0.024, pale);
    });
  },
  clam(kit, { tone }) {
    [1, -1].forEach((y) => kit.add(new THREE.SphereGeometry(0.4, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.05, y * 0.5, 0.82), (x, h, z) => (Math.floor(Math.atan2(x, z + 0.45) * 9) % 2 ? tone : '#e8dcc4'), 0, y * 0.015, 0));
  },
};
const shapeKind = (breed) => (CATCH_SHAPES[BREEDS[breed][0]] ? BREEDS[breed][0] : 'fish');
// 갈매기: 몸과 한쪽 날개. 날개는 어깨가 원점이고 +X로 뻗는다.
function gullParts(kit, wing) {
  if (!wing) {
    kit.add(new THREE.SphereGeometry(0.11, 9, 7).scale(0.85, 0.8, 2), '#f7f7f4', 0, 0, 0);
    kit.ball(0.075, 0, 0.05, 0.22, '#ffffff', 8);
    kit.add(new THREE.ConeGeometry(0.025, 0.11, 6).rotateX(Math.PI / 2), '#f0a93a', 0, 0.04, 0.33);
    kit.add(new THREE.ConeGeometry(0.08, 0.16, 4).scale(1, 1, 0.3).rotateX(Math.PI / 2), '#e4e6e6', 0, 0, -0.27);
    return;
  }
  [[0, 0.3, '#dfe3e6'], [0.3, 0.32, '#c3cbd2'], [0.6, 0.16, '#33383e']].forEach(([x, long, color], i) => kit.box(long + 0.01, 0.018, 0.17 - i * 0.035, x + long / 2, 0, -0.02 * i, color));
}

/* ---------- 낚시 ---------- */

// caught: 저장되는 것 { 종류: [가장 큰 것(cm), 어디에서] }, fished: { 어장: [잇달아 낚은 마릿수, 그때(달)] }
// lucky(): 음식 덕에 잘 무는지, free(갈래): 가방에 몇 개 더 담을 수 있는지, onSound(이름, 자리, 더 줄 것), onCatch({ breed, item, n, cm, big, fresh 처음 낚은 종류인지, ground }), onMiss(왜), onOdd('boot' 또는 'bottle')
// 돌려주는 것: { here(자리) 그 자리의 어장, shoalBy(자리) 가까운 물고기 떼, left(어장) 남은 마릿수, use(어장, 마릿수), breedBy(어장), start, step, pull, stop, update, spots }
function buildFishing({ scene, mergeGeometries, paint, flock, heightAt, coastAt, tipOf, game, lucky, still, onSound, onCatch, onMiss, onOdd }) {
  GROUNDS.forEach((ground) => { ground.up = direction(ground.area[0], ground.area[1]); });
  const mesh = (geometry, material, shade = false) => {
    const thing = new THREE.Mesh(geometry, material);
    Object.assign(thing, { visible: false, castShadow: shade, frustumCulled: false });
    scene.add(thing);
    return thing;
  };
  const shaped = (make) => {
    const kit = landmarkKit(THREE);
    make(kit);
    return mergeGeometries(kit.parts);
  };
  // 찌, 줄, 물에 번지는 고리
  const bob = mesh(shaped((kit) => {
    kit.add(new THREE.SphereGeometry(0.1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#e2402f', 0, 0, 0);
    kit.add(new THREE.SphereGeometry(0.1, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#fbf7ea', 0, 0, 0);
    kit.tube(0.014, 0.02, 0.2, 0, 0.09, 0, '#f0c65c', 6);
  }), paint);
  const DOTS = 14;
  const string = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(DOTS * 3), 3)), new THREE.LineBasicMaterial({ color: '#9aa7ae', transparent: true, opacity: 0.75 }));
  Object.assign(string, { visible: false, frustumCulled: false });
  scene.add(string);
  const water = (opacity) => new THREE.MeshBasicMaterial({ color: '#79b3cb', transparent: true, opacity, depthWrite: false });
  const rings = Array.from({ length: 3 }, () => Object.assign(mesh(new THREE.RingGeometry(0.86, 1, 28).rotateX(-Math.PI / 2), water(0.6)), { renderOrder: 3, left: 0, wide: 1 }));
  // 처음 던질 때 멈칫하지 않게 줄과 물결의 셰이더를 시작할 때 준비해 둔다.
  scene.add(warmUp(new THREE.Line(new THREE.BufferGeometry(), string.material)), warmUp(new THREE.Mesh(new THREE.BufferGeometry(), water(0.6))));
  const prize = mesh(new THREE.BufferGeometry(), paint, true); // 낚아 올린 것
  const shapes = new Map();
  const shapeOf = (breed) => {
    if (!shapes.has(breed)) shapes.set(breed, shaped((kit) => CATCH_SHAPES[shapeKind(breed)](kit, BREEDS[breed][2])));
    return shapes.get(breed);
  };
  // 물고기 떼: 물속의 그림자, 뛰어오르는 물고기, 맴도는 갈매기
  const many = (geometry, material, count) => {
    const thing = new THREE.InstancedMesh(geometry, material, count);
    Object.assign(thing, { visible: false, frustumCulled: false });
    scene.add(thing);
    return thing;
  };
  const SCHOOL = { shades: 16, leaps: 3, gulls: 6 };
  const GULL = 0.6; // 갈매기의 크기
  const shades = Object.assign(many(shaped((kit) => {
    kit.add(new THREE.CircleGeometry(0.5, 12).scale(0.3, 1, 1).rotateX(-Math.PI / 2), '#ffffff', 0, 0, 0);
    kit.add(new THREE.CircleGeometry(0.2, 3).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), '#ffffff', 0, 0, 0.5);
  }), new THREE.MeshBasicMaterial({ color: '#0c3448', transparent: true, opacity: 0.42, depthWrite: false }), SCHOOL.shades), { renderOrder: 2 });
  const leaps = many(shapeOf('고등어'), flock, SCHOOL.leaps);
  const gulls = many(shaped((kit) => gullParts(kit, false)), flock, SCHOOL.gulls);
  const wings = many(shaped((kit) => gullParts(kit, true)), flock, SCHOOL.gulls * 2);
  const flying = [shades, leaps, gulls, wings];

  const [x, y, z, at, to, size] = Array.from({ length: 6 }, () => new THREE.Vector3());
  const [matrix, turned] = [new THREE.Matrix4(), new THREE.Matrix4()];
  const flat = (v, up) => v.addScaledVector(up, -v.dot(up)).normalize();
  const gap = (a, b) => (a.distanceTo(b) * RADIUS) / BODY;
  // up에서 앞쪽을 way로 한 자리. high: 지구 중심에서의 거리
  function seat(out, up, way, high, grow) {
    x.crossVectors(up, way).normalize();
    y.crossVectors(way, x);
    return out.makeBasis(x, y, way).scale(size.setScalar(grow * BODY)).setPosition(at.copy(up).multiplyScalar(high));
  }
  function put(thing, up, way, high, grow) {
    seat(matrix, up, way, high, grow).decompose(thing.position, thing.quaternion, thing.scale);
  }

  /* 어장의 물고기 떼 */
  // 바닷가에서 던져도 닿는 데에 몇 떼, 먼바다에 몇 떼. 처음 가까이 갔을 때 한 번만 찾는다.
  function spotsOf(ground) {
    if (ground.spots) return ground.spots;
    const [lat, lon, tall, wide] = ground.area;
    const found = [];
    for (let i = 0; i < 220; i += 1) {
      const [r, turn] = [Math.sqrt(scatter(i * 1.7 + lat)) * 0.95, i * 2.4];
      const up = direction(lat + Math.sin(turn) * r * tall, lon + Math.cos(turn) * r * wide);
      const coast = coastAt(up);
      if (!heightAt(up) && coast > 0.07) found.push({ up, coast });
    }
    ground.spots = [];
    const add = (list, most) => list.forEach(({ up }) => { if (ground.spots.length < most && ground.spots.every((spot) => gap(spot, up) > 9)) ground.spots.push(up); });
    add(found.filter(({ coast }) => coast < 0.26), 5);
    add(found.filter(({ coast }) => coast >= 0.26), 8);
    return ground.spots;
  }
  const here = (up) => fishAt(up);
  // 지금 몇 마리 더 낚을 수 있는지. 쉬게 두면 다시 찬다.
  function left(ground) {
    const [used, when] = game.fished[ground.name] || [0, 0];
    const most = ground.many || FISHING.many;
    return most - Math.max(used - ((game.months - when) * most) / FISHING.heal, 0);
  }
  function use(ground, n) {
    const most = ground.many || FISHING.many;
    game.fished[ground.name] = [+(most - left(ground) + n).toFixed(1), +game.months.toFixed(2)];
  }
  const shoalBy = (up, ground = here(up)) => (ground && left(ground) > 0 && spotsOf(ground).find((spot) => gap(spot, up) < FISHING.shoal)) || null;
  // 처음 잡는 종류나 더 큰 것이면 적어둔다. 돌려주는 것: 처음인지
  function keep(breed, cm, where) {
    const fresh = !(breed in game.caught);
    if (fresh || game.caught[breed][0] < cm) game.caught[breed] = [cm, where];
    return fresh;
  }

  /* 낚는 순서 */
  const busy = { fish: null };
  const sizeNow = ({ cm }) => Math.min(Math.max(0.34 + cm / 210, 0.34), 1.25); // 들고 있을 때의 길이(키). 작은 것은 보이게 조금 크게
  function ripple(up, wide) {
    const ring = rings.reduce((a, b) => (b.left < a.left ? b : a));
    Object.assign(ring, { left: 1, wide });
    ring.up0 = up.clone();
  }
  function nextBite(fish) {
    const near = shoalBy(fish.spot);
    const [least, most] = FISHING.wait;
    const long = mix(least, most, Math.random()) * (near ? 0.62 : 1) * (lucky() ? 0.6 : 1);
    Object.assign(fish, { stage: 'wait', time: 0, long, near: Boolean(near), dip: 0, dips: [0.35, 0.62, 0.82].filter(() => Math.random() < 0.5).map((k) => k * long) });
  }
  // spot: 찌가 떨어질 자리. 돌려주는 것이 me.fish가 된다.
  // stage: 'cast' 던지기, 'wait' 기다리기, 'bite' 물었다, 'fight' 월척과 힘겨루기, 'reel' 끌어 올리기, 'show' 들어 보이기
  function start(spot) {
    const fish = { stage: 'cast', time: 0, spot: spot.clone(), arm: 0.75, crank: 0, dip: 0, pulled: 0, flown: false };
    busy.fish = fish;
    return fish;
  }
  function stop() {
    busy.fish = null;
    [bob, string, prize].forEach((thing) => { thing.visible = false; });
  }
  // 무엇이 물었는지 정한다.
  function hook(fish) {
    const ground = here(fish.spot);
    const rich = ground && left(ground) > 0;
    const luck = Math.random();
    if (luck < FISHING.odd[1] && Object.keys(game.caught).length > 1) {
      fish.odd = luck < FISHING.odd[0] ? 'boot' : 'bottle';
      Object.assign(fish, { breed: '', cm: 40, big: false });
      return;
    }
    const breed = pickOne(rich ? ground.fish : PLAIN_SEAS.find(([edge]) => Math.abs(spotOf(fish.spot).lat) <= edge)[1], Math.random());
    const big = Math.random() < FISHING.big * (lucky() ? 2.2 : 1) * (fish.near ? 1.4 : 1);
    const [small, large] = BREEDS[breed][1];
    const cm = mix(small, large, big ? 0.72 + 0.28 * Math.random() : 0.62 * Math.random() ** 1.2);
    Object.assign(fish, { odd: '', breed, big, cm: cm < 10 ? +cm.toFixed(1) : Math.round(cm), ground: rich ? ground : null });
  }
  function land(fish) {
    Object.assign(fish, { stage: 'reel', time: 0, from: fish.spot.clone() });
    ripple(fish.spot, 1.3);
    onSound('splash', fish.spot, { loud: 0.7, pitch: 1.3 });
    onSound('reel', fish.spot, { late: 0.05 });
    if (fish.odd) prize.geometry = shapes.get(fish.odd) || shapes.set(fish.odd, shaped(fish.odd === 'boot' ? bootParts : bottleParts)).get(fish.odd);
    else prize.geometry = shapeOf(fish.breed);
  }
  // 낚아챈다. 너무 이르면 다시 기다린다.
  function pull(fish) {
    if (fish.stage === 'bite') {
      if (!fish.big) {
        land(fish);
        return;
      }
      Object.assign(fish, { stage: 'fight', time: 0, pulled: 1 });
      onSound('splash', fish.spot, { loud: 0.9 });
    } else if (fish.stage === 'fight') {
      fish.pulled += 1;
      onSound('reel', fish.spot, { pitch: 0.9 + fish.pulled * 0.03, loud: 0.7 });
      ripple(fish.spot, 1.1);
      if (fish.pulled >= FISHING.pulls) land(fish);
    } else if (fish.stage === 'wait' && fish.time > 0.25) {
      onMiss('early');
      nextBite(fish);
      fish.jerk = 0.35;
      ripple(fish.spot, 0.7);
    }
  }
  // 한 장면 나아간다. 다 들어 보였으면 다시 던진다. 가방이 찼거나 해서 그만해야 하면 참을 준다.
  function step(fish, seconds) {
    fish.time += seconds;
    const { stage, time } = fish;
    fish.jerk = Math.max((fish.jerk || 0) - seconds, 0);
    if (stage === 'cast') {
      if (time > FISHING.cast * 0.5 && !fish.flown) {
        fish.flown = true;
        onSound('whip', fish.spot);
      }
      if (time < FISHING.cast + 0.15) return false;
      ripple(fish.spot, 0.9);
      onSound('plop', fish.spot);
      nextBite(fish);
    } else if (stage === 'wait') {
      if (fish.dips.length && time > fish.dips[0]) { // 툭툭 건드려 보기만 한다.
        fish.dips.shift();
        fish.dip = 0.35;
        ripple(fish.spot, 0.45);
        onSound('plop', fish.spot, { loud: 0.35, pitch: 1.4 });
      }
      if (time < fish.long) return false;
      hook(fish);
      Object.assign(fish, { stage: 'bite', time: 0, dip: 1 });
      ripple(fish.spot, 1.2);
      onSound('gulp', fish.spot);
    } else if (stage === 'bite') {
      if (Math.floor(time * 4) !== Math.floor((time - seconds) * 4)) ripple(fish.spot, 1.5); // 찌가 잠긴 자리에서 물결이 퍼진다.
      if (time < FISHING.bite * (lucky() ? 1.3 : 1)) return false;
      onMiss('late');
      nextBite(fish);
    } else if (stage === 'fight') {
      if (Math.floor(time * 2.2) !== Math.floor((time - seconds) * 2.2)) {
        ripple(fish.spot, 1.4);
        onSound('splash', fish.spot, { loud: 0.5, pitch: 0.9 + 0.3 * Math.random() });
      }
      if (time < FISHING.fight * (lucky() ? 1.3 : 1)) return false;
      onMiss('lost');
      nextBite(fish);
    } else if (stage === 'reel') {
      if (time < FISHING.reel) return false;
      Object.assign(fish, { stage: 'show', time: 0 });
      if (fish.odd) onOdd(fish.odd);
      else {
        const { breed, cm, big, ground, near } = fish;
        const n = (1 + (ground ? 1 : 0) + (near ? 1 : 0)) * (big ? 2 : 1);
        if (ground) use(ground, n);
        const best = game.caught[breed]?.[0] || 0;
        onCatch({ breed, item: BREEDS[breed][0], n, cm, big, record: Boolean(best) && cm > best, fresh: keep(breed, cm, ground?.name || ''), ground, spent: Boolean(ground) && left(ground) <= 0 });
      }
    } else if (stage === 'show' && time > FISHING.show + (fish.big ? 0.7 : 0)) {
      Object.assign(fish, { stage: 'cast', time: 0, flown: false });
      return true;
    }
    return false;
  }
  // 낚싯대를 든 팔의 각도(앞으로 뻗으면 0, 위로 들면 1.57, 뒤로 젖히면 그보다 크다)와 줄을 감는 정도
  function poseOf(fish) {
    const { stage, time, jerk } = fish;
    let [arm, crank] = [0.72, 0];
    if (stage === 'cast') {
      const k = time / FISHING.cast;
      arm = mix(mix(0.72, 2.35, ease(0, 0.42, k)), mix(0.42, 0.72, ease(0.8, 1.2, k)), ease(0.45, 0.68, k));
    } else if (stage === 'wait') arm += jerk * 1.6 + Math.sin(time * 1.7) * 0.02;
    else if (stage === 'bite') arm = 0.5 + Math.sin(time * 34) * 0.05;
    else if (stage === 'fight') {
      arm = 1.05 + Math.sin(time * 5) * 0.1 + Math.sin(time * 23) * 0.03;
      crank = time * 9;
    } else if (stage === 'reel') {
      arm = mix(1.1, 1.6, ease(0, 0.5, time));
      crank = time * 14;
    }
    return { arm, crank, lean: stage === 'fight' ? -0.24 : 0, up: stage === 'show' };
  }

  // 낚싯대 끝에서 찌까지의 줄과 찌, 낚아 올린 것을 그린다. hand: 낚싯대를 쥔 손의 자리를 담는 함수
  function draw(fish, me, clock, seconds) {
    const { stage, time, spot } = fish;
    const tip = tipOf(to, 1.24);
    const surface = seaAt(spot, clock);
    const flying = stage === 'cast' && time > FISHING.cast * 0.55 ? ease(0, 1, (time - FISHING.cast * 0.55) / (FISHING.cast * 0.45 + 0.15)) : 0;
    const wet = !['cast', 'reel', 'show'].includes(stage);
    const out = wet || flying > 0;
    bob.visible = out;
    fish.dip = stage === 'bite' || stage === 'fight' ? 1 : Math.max(fish.dip - seconds * 1.6, 0);
    if (out) {
      const sway = stage === 'fight' ? [Math.sin(time * 3.1) * 0.7, Math.cos(time * 2.3) * 0.4] : [0, 0]; // 월척은 이리저리 끌고 다닌다.
      flat(z.copy(spot).sub(me.up), me.up);
      x.crossVectors(spot, z);
      at.copy(spot).addScaledVector(x, (sway[0] * BODY) / RADIUS).addScaledVector(z, ((sway[1] - (stage === 'fight' ? fish.pulled / FISHING.pulls : 0)) * BODY) / RADIUS).normalize();
      bob.up0 = (bob.up0 || new THREE.Vector3()).copy(at);
      put(bob, bob.up0, flat(z, bob.up0), surface + (Math.sin(clock * 2.4) * 0.02 - fish.dip * 0.2 + 0.02) * BODY, 1);
      if (flying && flying < 1) bob.position.lerpVectors(tip, y.copy(spot).multiplyScalar(surface), flying).addScaledVector(spot, Math.sin(flying * Math.PI) * 0.9 * BODY);
    }
    // 끌어 올린 것은 물에서 포물선을 그리며 손으로 온다.
    const held = stage === 'reel' || stage === 'show';
    prize.visible = held;
    if (held) {
      const grip = stage === 'show' ? tipOf(y, 0) : tip.clone();
      const big = sizeNow(fish);
      const k = stage === 'show' ? 1 : ease(0, FISHING.reel, time);
      // 코를 위로 하고 매달린 모습. 넓은 옆면이 나를 보는 쪽에서 보인다.
      const front = flat(z.copy(me.forward), me.up);
      const side = new THREE.Vector3().crossVectors(me.up, front);
      const wag = stage === 'reel' ? Math.sin(time * 26) * 0.5 : Math.sin(time * 17) * 0.34 * Math.exp(-time * 1.6);
      const nose = me.up.clone().addScaledVector(side, wag).normalize();
      const wide = shapeKind(fish.breed || '고등어') === 'fish' && !fish.odd ? front.clone().negate() : side.clone();
      flat(wide, nose);
      matrix.makeBasis(wide, new THREE.Vector3().crossVectors(nose, wide), nose).scale(size.setScalar(big * BODY));
      at.copy(spot).multiplyScalar(surface);
      grip.addScaledVector(me.up, -big * 0.5 * BODY);
      matrix.setPosition(at.lerp(grip, k).addScaledVector(me.up, Math.sin(k * Math.PI) * 1.1 * BODY));
      matrix.decompose(prize.position, prize.quaternion, prize.scale);
    }
    string.visible = out || stage === 'reel';
    if (string.visible) {
      const end = out ? bob.position : prize.position;
      const { position } = string.geometry.attributes;
      const slack = wet && stage === 'wait' ? 0.5 : 0.06;
      for (let i = 0; i < DOTS; i += 1) {
        const k = i / (DOTS - 1);
        x.lerpVectors(tip, end, k).addScaledVector(me.up, -Math.sin(k * Math.PI) * slack * BODY);
        position.setXYZ(i, x.x, x.y, x.z);
      }
      position.needsUpdate = true;
    }
  }
  function drawSchool({ up, clock, away }) {
    const ground = here(up) || GROUNDS.find((each) => !each.mud && gap(each.up, up) < 90);
    const spot = away < LIFE.reach && ground && left(ground) > 0 ? spotsOf(ground).reduce((best, each) => (gap(each, up) < (best ? gap(best, up) : FISHING.see) ? each : best), null) : null;
    flying.forEach((thing) => { thing.visible = Boolean(spot); });
    if (!spot) return;
    const north = flat(new THREE.Vector3(0, 1, 0.01), spot);
    const east = new THREE.Vector3().crossVectors(north, spot);
    const around = (out, turn, far) => out.copy(spot).addScaledVector(north, (Math.cos(turn) * far * BODY) / RADIUS).addScaledVector(east, (Math.sin(turn) * far * BODY) / RADIUS).normalize();
    const ahead = new THREE.Vector3();
    const place = new THREE.Vector3();
    const now = still ? 0 : clock;
    for (let i = 0; i < SCHOOL.shades; i += 1) {
      const [far, turn] = [0.7 + 2.1 * scatter(i + 0.4), i * 1.9 + now * (0.32 + 0.16 * scatter(i))];
      around(place, turn, far);
      flat(around(ahead, turn + 0.1, far).sub(place), place);
      shades.setMatrixAt(i, seat(matrix, place, ahead, seaAt(place, clock) + 0.035 * BODY, 0.4 + 0.25 * scatter(i + 0.8)));
    }
    for (let i = 0; i < SCHOOL.leaps; i += 1) {
      const beat = now * 0.34 + i * 0.37;
      const [round, k] = [Math.floor(beat), (beat % 1) / 0.24]; // 넷 가운데 하나쯤만 물 밖에 있다.
      const [far, turn] = [0.6 + 1.9 * scatter(round * 1.3 + i), scatter(round + i * 7) * 6.28];
      around(place, turn, far);
      flat(around(ahead, turn + 0.4, far).sub(place), place);
      const high = still || k > 1 ? -1 : Math.sin(k * Math.PI) * 0.85;
      place.addScaledVector(ahead, ((Math.min(k, 1) - 0.5) * 0.9 * BODY) / RADIUS).normalize();
      ahead.addScaledVector(place, Math.cos(Math.min(k, 1) * Math.PI) * 1.1).normalize();
      leaps.setMatrixAt(i, seat(matrix, place, ahead, seaAt(place, clock) + (high < 0 ? -1.5 : high) * BODY, 0.55));
    }
    for (let i = 0; i < SCHOOL.gulls; i += 1) {
      const way = i % 2 ? 1 : -1;
      const turn = i * 1.05 + way * now * (0.5 + 0.14 * scatter(i));
      const far = 1.5 + 1.7 * scatter(i + 0.2);
      around(place, turn, far);
      flat(around(ahead, turn + 0.1 * way, far).sub(place), place);
      const high = seaAt(place, clock) + (3.4 + 1.5 * scatter(i + 0.6) + 0.3 * Math.sin(now * 0.9 + i)) * BODY;
      gulls.setMatrixAt(i, seat(matrix, place, ahead, high, GULL));
      const beat = still ? 0.1 : Math.sin(now * 5.5 + i * 1.7) * 0.42 * ease(-0.3, 0.5, Math.sin(now * 0.7 + i * 2)) + 0.12; // 날갯짓을 하다가 미끄러지듯 난다.
      [0, 1].forEach((side) => {
        turned.makeRotationZ(side ? beat : Math.PI - beat);
        if (!side) turned.multiply(new THREE.Matrix4().makeRotationX(Math.PI)); // 왼쪽 날개는 뒤집어서 윗면이 위로 오게 한다.
        wings.setMatrixAt(i * 2 + side, seat(matrix, place, ahead, high + 0.03 * GULL * BODY, GULL).multiply(turned));
      });
    }
    flying.forEach((thing) => { thing.instanceMatrix.needsUpdate = true; });
  }
  return {
    here, left, use, shoalBy, keep, spotsOf, start, stop, pull, step, poseOf,
    // me: { up, forward }, on: 놀고 있는지, away: 카메라까지
    update({ me, on, away, clock, seconds }) {
      const { fish } = busy;
      if (fish && on) draw(fish, me, clock, seconds);
      else if (bob.visible || string.visible || prize.visible) stop();
      rings.forEach((ring) => {
        ring.left = Math.max(ring.left - seconds * 1.1, 0);
        ring.visible = on && ring.left > 0;
        if (!ring.visible) return;
        put(ring, ring.up0, flat(z.set(0, 1, 0.01), ring.up0), seaAt(ring.up0, clock) + 0.05 * BODY, (1.15 - ring.left) * ring.wide);
        ring.material.opacity = ring.left * 0.8;
      });
      if (on) drawSchool({ up: me.up, clock, away });
      else flying.forEach((thing) => { thing.visible = false; });
    },
    // 처음 낚을 때 멈칫하지 않게 미리 그려둘 것
  };
}
// 낡은 장화와 편지가 든 유리병. 머리(+Z)가 위로 매달린다.
function bootParts(kit) {
  kit.add(new THREE.CylinderGeometry(0.17, 0.15, 0.6, 10).rotateX(Math.PI / 2), '#5f4129', 0, 0, 0.18);
  kit.add(new THREE.TorusGeometry(0.17, 0.035, 6, 12), '#8a6a45', 0, 0, 0.47);
  kit.add(new THREE.SphereGeometry(0.17, 10, 8).scale(0.95, 1.9, 0.85), '#5f4129', 0, 0.16, -0.2);
  kit.box(0.3, 0.6, 0.06, 0, -0.14, -0.36, '#33241a');
}
function bottleParts(kit) {
  kit.add(new THREE.CylinderGeometry(0.15, 0.15, 0.5, 12).rotateX(Math.PI / 2), '#7fc4a8', 0, 0, -0.12);
  kit.add(new THREE.CylinderGeometry(0.055, 0.15, 0.16, 12).rotateX(Math.PI / 2), '#7fc4a8', 0, 0, 0.21);
  kit.add(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 10).rotateX(Math.PI / 2), '#8fd4b8', 0, 0, 0.35);
  kit.add(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 10).rotateX(Math.PI / 2), '#b98449', 0, 0, 0.45);
  kit.add(new THREE.CylinderGeometry(0.06, 0.06, 0.36, 8).rotateX(Math.PI / 2 + 0.2), '#f4e7c8', 0, 0.115, -0.1);
}
