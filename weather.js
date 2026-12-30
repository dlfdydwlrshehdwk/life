/* 날씨. 고장마다 실제 기후를 따라 비, 눈, 안개, 모래바람이 온다. 6월의 한국에는 장마가, 여름 인도에는 몬순이 오고, 나스카에는 비가 오지 않는다.
 *
 * 저장하지 않는다. 지구를 고장(WEATHER.towns)으로 나누고, 시간이 흐를 때마다(phase) 고장마다 날씨를 새로 뽑는다. 무엇이 얼마나 잘 나오는지는 CLIMATES에 있다.
 * 가까이에서는 내 둘레에만 비와 눈을 그리고(buildFlurry), 멀리서는 고장마다 비구름을 띄운다(fronts → clouds.js).
 * 땅과 하늘의 색은 셰이더의 값(uGloom 어둑함, uFog 안개, uWet 젖은 땅, uFresh 쌓인 눈, uFlash 번개)으로 바꾼다. */

// 여기 숫자를 바꾸면 느낌이 달라진다.
const WEATHER = {
  towns: 160, // 날씨가 따로 정해지는 고장의 수
  long: 95, // 한 날씨가 이어지는 시간. 1초에 1씩, 거기에 한 달이 흐를 때마다 month만큼 더 간다.
  month: 34,
  turn: 0.5, // 날씨가 바뀌는 빠르기
  drops: 1100, // 한꺼번에 떨어지는 빗방울의 수
  soak: [0.12, 0.028], // 땅이 젖는 빠르기와 마르는 빠르기(1초에)
  pile: [0.05, 0.012], // 눈이 쌓이는 빠르기와 녹는 빠르기
  thunder: [5, 13], // 번개와 번개 사이(초)
  bolt: 0.45, // 번개가 나무에 떨어질 때도 있다. 그 몫
  bow: 0.75, // 낮에 비가 그치면 무지개가 뜨는 몫
  bowLong: 50, // 무지개가 떠 있는 시간(초)
  pot: 77, // 무지개 끝의 금항아리에 든 돈
  well: 1.5, // 비가 오면 우물에 물이 이만큼 더 고인다.
  grow: 1, // 비를 맞는 동안 심은 나무가 이만큼 더 자란다.
  sail: 0.3, // 바람이 거세면 배가 이만큼 더 빨리 간다.
  fronts: 14, // 멀리서 볼 때 한꺼번에 그리는 비구름의 수
};

// 날씨마다의 값(0~1). rain 비, snow 눈, sand 모래, fog 안개, gloom 어둑함, wind 바람, thunder 번개가 치는지
const SKIES = {
  clear: {},
  cloudy: { gloom: 0.32, wind: 0.2 },
  drizzle: { rain: 0.4, gloom: 0.42, fog: 0.16 },
  rain: { rain: 0.8, gloom: 0.62, fog: 0.12, wind: 0.25 },
  storm: { rain: 1, gloom: 0.95, fog: 0.22, wind: 1, thunder: true },
  snow: { snow: 0.75, gloom: 0.22, fog: 0.16, wind: 0.1 },
  blizzard: { snow: 1, gloom: 0.4, fog: 0.3, wind: 1 },
  fog: { fog: 1, gloom: 0.08 },
  sand: { sand: 0.4, fog: 0.6, wind: 0.9 }, // 먼 데만 누렇고 모래는 조금만 날린다.
};
const CALM = { rain: 0, snow: 0, sand: 0, fog: 0, gloom: 0, wind: 0 };
// 추우면 비 대신 오는 것
const FROZEN = { rain: 'snow', drizzle: 'snow', storm: 'blizzard' };

/* ---------- 기후 ---------- */

// 그 달이 from월부터 to월 사이인지. 12월에서 2월처럼 해를 넘겨도 된다.
const inMonths = (m, from, to) => (from <= to ? m >= from && m <= to : m >= from || m <= to);
// [고장, [위도, 경도, 남북 반지름, 동서 반지름], 비 대신 눈이 오는 달(없으면 null), (달) => { 날씨: 오는 몫 }]. 나머지는 맑다. 앞의 것부터 보므로 좁은 고장을 앞에 둔다.
const CLIMATES = [
  ['한국', [37.5, 127.8, 5, 3.4], [12, 2], (m) => (inMonths(m, 6, 7) && { rain: 0.46, drizzle: 0.14, storm: 0.1 }) || (inMonths(m, 8, 9) && { rain: 0.18, storm: 0.16 }) || (inMonths(m, 3, 4) && { sand: 0.12, rain: 0.12, drizzle: 0.12 }) || (inMonths(m, 12, 2) && { rain: 0.32, cloudy: 0.14 }) || (inMonths(m, 10, 11) && { fog: 0.1, rain: 0.08 }) || { rain: 0.16 }],
  ['일본의 눈고장', [39.4, 139.2, 5, 2.6], [12, 3], (m) => (inMonths(m, 12, 2) && { rain: 0.55, storm: 0.1, cloudy: 0.1 }) || (inMonths(m, 6, 7) && { rain: 0.4, drizzle: 0.12 }) || { rain: 0.24 }],
  ['일본', [35, 135.5, 5.5, 7], [1, 2], (m) => (inMonths(m, 6, 7) && { rain: 0.46, drizzle: 0.16, storm: 0.06 }) || (inMonths(m, 8, 10) && { rain: 0.16, storm: 0.2 }) || (inMonths(m, 1, 2) && { rain: 0.14 }) || { rain: 0.2 }],
  ['강남', [30, 116, 4.5, 8], [1, 1], (m) => (inMonths(m, 6, 7) && { rain: 0.5, drizzle: 0.15, storm: 0.08 }) || (inMonths(m, 8, 9) && { storm: 0.14, rain: 0.12 }) || { drizzle: 0.22, rain: 0.14, fog: 0.08 }],
  ['황허', [36.5, 112, 5, 7], [11, 3], (m) => (inMonths(m, 7, 8) && { rain: 0.32, storm: 0.08 }) || (inMonths(m, 3, 4) && { sand: 0.2, rain: 0.06 }) || { rain: 0.08, fog: 0.05 }],
  ['비단길의 사막', [41, 92, 7, 17], [11, 3], (m) => (inMonths(m, 3, 5) ? { sand: 0.36 } : { sand: 0.12, rain: 0.03 })],
  ['타밀', [10.5, 78.8, 3.2, 2.2], null, (m) => (inMonths(m, 10, 12) ? { rain: 0.5, storm: 0.14 } : { rain: 0.07 })],
  ['인도', [21, 79, 9.5, 11], null, (m) => (inMonths(m, 6, 9) && { rain: 0.55, storm: 0.16, cloudy: 0.1 }) || (inMonths(m, 12, 1) && { fog: 0.14 }) || (inMonths(m, 4, 5) && { sand: 0.08 }) || { rain: 0.02 }],
  ['동남아시아', [14, 103, 9, 8.5], null, (m) => (inMonths(m, 5, 10) ? { rain: 0.4, storm: 0.16 } : { rain: 0.05 })],
  ['섬들의 밀림', [0, 114, 9, 21], null, () => ({ rain: 0.36, storm: 0.16, cloudy: 0.1 })],
  ['나스카', [-15.4, -74.6, 3, 2.4], null, (m) => (inMonths(m, 6, 9) ? { fog: 0.24 } : { sand: 0.06 })], // 비가 거의 오지 않아 땅의 그림이 천 년 넘게 남았다.
  ['아타카마', [-23, -69.6, 7.4, 2.6], null, () => ({ fog: 0.04 })], // 세상에서 가장 메마른 땅
  ['안데스', [-15, -70, 9, 5], null, (m) => (inMonths(m, 12, 3) ? { rain: 0.42, storm: 0.12 } : { rain: 0.04 })],
  ['아마존', [-4, -62, 10, 14], null, () => ({ rain: 0.4, storm: 0.16, cloudy: 0.08 })],
  ['콩고', [0, 20, 6, 11], null, () => ({ rain: 0.36, storm: 0.2 })],
  ['나일', [28.5, 31, 5, 3.2], null, (m) => (inMonths(m, 3, 5) ? { sand: 0.3 } : { sand: 0.06, ...(inMonths(m, 12, 2) && { rain: 0.05 }) })],
  ['사하라', [22, 10, 11, 29], null, (m) => (inMonths(m, 3, 5) ? { sand: 0.28 } : { sand: 0.14 })],
  ['아라비아', [23, 48, 9, 12], null, (m) => (inMonths(m, 6, 8) && { sand: 0.3 }) || (inMonths(m, 12, 2) && { fog: 0.12, rain: 0.04 }) || { sand: 0.12 }],
  ['중앙아시아', [41, 66, 6.5, 11], [12, 2], (m) => (inMonths(m, 2, 4) && { rain: 0.26 }) || (inMonths(m, 11, 1) && { rain: 0.2 }) || (inMonths(m, 6, 9) && { sand: 0.05 }) || { rain: 0.1 }],
  ['영국', [54, -3.6, 6, 7], [1, 1], () => ({ drizzle: 0.34, rain: 0.14, fog: 0.14, cloudy: 0.18 })],
  ['프랑스', [46.8, 2, 4.6, 6], [1, 1], (m) => (inMonths(m, 10, 3) ? { drizzle: 0.2, rain: 0.18, fog: 0.1 } : { rain: 0.14, storm: 0.06 })],
  ['지중해', [39, 16, 7, 22], null, (m) => (inMonths(m, 5, 9) && { storm: 0.03 }) || { rain: 0.28, storm: 0.05 }],
  ['러시아', [58.5, 42, 9, 26], [11, 3], (m) => (inMonths(m, 11, 3) && { rain: 0.38, storm: 0.06, cloudy: 0.16 }) || (inMonths(m, 6, 8) && { rain: 0.22, storm: 0.06 }) || { drizzle: 0.2, rain: 0.12, fog: 0.1 }],
  ['시베리아', [60, 105, 13, 48], [10, 4], (m) => (inMonths(m, 10, 4) ? { rain: 0.26, storm: 0.06 } : { rain: 0.2, fog: 0.05 })],
  ['샌프란시스코', [37.6, -122.2, 2.4, 2.2], null, (m) => (inMonths(m, 6, 9) ? { fog: 0.5 } : { rain: 0.16 })],
  ['오리건', [46.5, -122.6, 6, 4.4], [1, 1], (m) => (inMonths(m, 10, 5) ? { drizzle: 0.36, rain: 0.2, fog: 0.1 } : { rain: 0.06 })],
  ['미국의 사막', [35, -112, 7, 8], [1, 1], (m) => (inMonths(m, 7, 8) ? { storm: 0.16 } : { rain: 0.04, sand: 0.04 })],
  ['대평원', [39, -97, 10, 8], [12, 2], (m) => (inMonths(m, 4, 6) && { storm: 0.22, rain: 0.14 }) || (inMonths(m, 12, 2) && { rain: 0.18, storm: 0.06 }) || { rain: 0.14 }],
  ['미국 동쪽', [42, -76, 7, 9], [12, 3], (m) => (inMonths(m, 12, 3) && { rain: 0.3, storm: 0.06 }) || (inMonths(m, 8, 9) && { rain: 0.14, storm: 0.14 }) || { rain: 0.22, fog: 0.05 }],
  ['카리브해', [23, -78, 9, 15], null, (m) => (inMonths(m, 6, 10) ? { rain: 0.22, storm: 0.22 } : { rain: 0.08 })],
  ['호주 북쪽', [-14.5, 133, 5, 14], null, (m) => (inMonths(m, 12, 3) ? { rain: 0.32, storm: 0.28 } : { rain: 0.02 })],
  ['호주의 사막', [-26, 130, 8, 15], null, () => ({ sand: 0.14, rain: 0.03 })],
  ['달링', [-30.5, 146, 3.4, 5], null, () => ({ sand: 0.1, rain: 0.1, storm: 0.04 })],
  ['호주 남쪽', [-36.5, 146, 4.5, 8], null, (m) => (inMonths(m, 5, 9) ? { rain: 0.26, fog: 0.08 } : { rain: 0.1, storm: 0.06 })],
  ['뉴질랜드', [-42, 173, 7, 6], null, () => ({ rain: 0.3, drizzle: 0.1, cloudy: 0.12 })],
];
// 어림한 기온(℃). month: 0이 1월 1일. 남반구는 철이 반대다.
const heatAt = (lat, month) => 27 - 0.0065 * lat * lat + Math.cos((((lat < 0 ? month + 6 : month) - 6.5) / 6) * Math.PI) * Math.min(Math.abs(lat), 50) * 0.28;
// 그 자리에 그 달에 무엇이 얼마나 잘 오는지 → { odds, cold 비 대신 눈이 오는지 }
function climateAt(lat, lon, month, sea) {
  const m = Math.floor(month) + 1;
  const found = CLIMATES.find(([, oval]) => insideOval(lat, lon, oval));
  if (found) return { odds: found[3](m), cold: Boolean(found[2]) && inMonths(m, ...found[2]) };
  const [far, cold] = [Math.abs(lat), heatAt(lat, month) < 1];
  if (lat < -60 || lat > 70) return { odds: { rain: 0.24, storm: 0.16, cloudy: 0.1 }, cold: true };
  if (sea) return { odds: { rain: 0.14, storm: far < 30 && far > 6 ? 0.08 : 0.05, fog: far > 40 ? 0.07 : 0.01, cloudy: 0.14 }, cold };
  if (far < 18) return { odds: { rain: 0.22, storm: 0.1 }, cold };
  return { odds: far < 34 ? { rain: 0.1, storm: 0.03 } : { rain: 0.2, drizzle: 0.06, storm: 0.03, fog: 0.04 }, cold };
}
// 나이 칸에 적는 이름. 맑으면 ''
function skyName(kind, { lat, lon, month, home }) {
  const m = Math.floor(month) + 1;
  const east = ['대한민국', '일본', '중국'].includes(home);
  const spring = Math.floor((((lat < 0 ? month + 6 : month) + 10) % 12) / 3); // 0 봄, 1 여름, 2 가을, 3 겨울
  if (kind === 'rain') return (east && inMonths(m, 6, 7) && '장마') || (home === '인도' && inMonths(m, 6, 9) && '몬순') || (Math.abs(lat) < 18 && '스콜') || ['봄비', '여름비', '가을비', '겨울비'][spring];
  if (kind === 'storm') return (east && inMonths(m, 7, 10) && '태풍') || (lon > -100 && lon < -55 && lat > 12 && inMonths(m, 8, 10) && '허리케인') || '천둥비';
  if (kind === 'sand') return (['대한민국', '일본'].includes(home) && '황사') || (home === '이집트' && '캄신') || '모래바람';
  return { drizzle: '이슬비', snow: ['봄눈', '눈', '첫눈', '함박눈'][spring], blizzard: '눈보라', fog: '안개', cloudy: '흐림' }[kind] || '';
}

/* ---------- 흩날리는 것: 비, 눈, 모래. 축제의 꽃잎과 색종이도 이것으로 그린다. ---------- */

// 상자 안에서 떨어지다가 바닥에 닿으면 위에서 다시 나온다. 자리는 모두 셰이더가 정해서 수가 많아도 가볍다.
const FLURRY_VERTEX = `
  uniform vec3 uAt, uRight, uUp, uFront, uBox, uShift, uRun, uGo;
  uniform float uMany, uLong, uThin, uRound, uSway, uClock, uLow;
  attribute vec4 seed;
  varying vec2 vEdge;
  varying float vSeed, vFade;
  void main() {
    vec3 p = fract(seed.xyz + uShift + uRun * (0.75 + 0.5 * seed.w));
    vec3 sway = uSway * vec3(sin(uClock * (1.1 + seed.w) + seed.x * 40.0), 0.0, cos(uClock * (0.9 + seed.x) + seed.w * 40.0));
    vec3 at = uAt + uRight * ((p.x - 0.5) * uBox.x + sway.x) + uUp * ((p.y - uLow) * uBox.y) + uFront * ((p.z - 0.5) * uBox.z + sway.z);
    vec3 toEye = cameraPosition - at;
    vec3 go = normalize(uRight * uGo.x + uUp * uGo.y + uFront * uGo.z);
    vec3 side = normalize(cross(go, toEye));
    // 둥근 것은 언제나 나를 보고, 꽃잎은 팔랑팔랑 뒤집힌다(uRound가 0.5).
    vec3 tall = uRound > 0.0 ? normalize(cross(toEye, side)) : go;
    float turn = uRound == 0.5 ? sin(uClock * (2.0 + 3.0 * seed.w) + seed.y * 30.0) : 1.0;
    float big = (0.7 + 0.6 * seed.x) * step(seed.w, uMany);
    at += tall * position.y * uLong * big + side * position.x * uThin * big * turn;
    vEdge = position.xy * 2.0;
    vSeed = seed.z;
    vFade = smoothstep(0.08, 0.3, length(toEye) / uBox.y) * smoothstep(0.0, 0.08, p.y) * smoothstep(1.0, 0.9, p.y);
    gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
  }`;
const FLURRY_FRAGMENT = `
  uniform vec3 uInks[4];
  uniform float uClear, uRound;
  varying vec2 vEdge;
  varying float vSeed, vFade;
  void main() {
    float far = uRound > 0.0 ? length(vEdge) : abs(vEdge.x);
    float shape = uRound > 0.0 ? 1.0 - smoothstep(0.7, 1.0, far) : 1.0 - far * far;
    int n = int(vSeed * 3.999);
    vec3 ink = n == 0 ? uInks[0] : n == 1 ? uInks[1] : n == 2 ? uInks[2] : uInks[3];
    gl_FragColor = vec4(ink, shape * uClear * vFade);
  }`;
// 무엇을 어떻게 뿌리는지. fall: 1초에 떨어지는 거리(키), blow: 바람에 날리는 거리, long과 thin: 낱낱의 크기(키), round: 0 줄기, 0.5 꽃잎, 1 둥근 것, sway: 하늘거리는 폭, inks: 색들, clear: 짙은 정도
const FLURRIES = { // glim: 밤에도 이만큼은 밝다.
  rain: { fall: 17, blow: 3, long: 0.8, thin: 0.02, round: 0, sway: 0, inks: ['#dcecf6'], clear: 0.55 },
  snow: { fall: 1.5, blow: 0.7, long: 0.066, thin: 0.066, round: 1, sway: 0.4, inks: ['#ffffff'], clear: 0.95, glim: 0.66 },
  sand: { fall: 0.5, blow: 15, long: 0.9, thin: 0.04, round: 0, sway: 0.2, inks: ['#fbe3b4', '#e8c07c'], clear: 0.4 },
};
function buildFlurry(scene, many) {
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  // w는 차례대로 커져서, uMany를 올리면 하나씩 늘어난다.
  geometry.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: many * 4 }, (_, i) => (i % 4 === 3 ? (Math.floor(i / 4) + 0.5) / many : scatter(i * 1.37 + 0.2))), 4));
  geometry.instanceCount = many;
  const vector = () => ({ value: new THREE.Vector3() });
  const own = {
    uAt: vector(), uRight: vector(), uUp: vector(), uFront: vector(), uBox: vector(), uShift: vector(), uRun: vector(), uGo: vector(), uInks: { value: [0, 1, 2, 3].map(() => new THREE.Color()) },
    uMany: { value: 0 }, uLong: { value: 0 }, uThin: { value: 0 }, uRound: { value: 0 }, uSway: { value: 0 }, uClock: { value: 0 }, uLow: { value: 0.1 }, uClear: { value: 0 },
  };
  const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ uniforms: own, vertexShader: FLURRY_VERTEX, fragmentShader: FLURRY_FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  Object.assign(mesh, { frustumCulled: false, visible: false, renderOrder: 3 });
  scene.add(mesh);
  const [front, right, step, last] = [new THREE.Vector3(0, 0, 1), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  return {
    // look: FLURRIES처럼 적은 것, up과 ground: 상자가 서는 자리와 땅의 높이, wide와 tall: 상자의 크기(키), much: 0~1, light: 낮이면 1, wind: 바람이 불어가는 쪽
    update({ look, up, ground, wide, tall, much, light = 1, wind, gale = 1, clock, seconds }) {
      mesh.visible = much > 0.01;
      if (!mesh.visible) {
        last.set(0, 0, 0);
        return;
      }
      const { fall, blow, long, thin, round, sway, inks, clear } = look;
      if (!last.lengthSq()) last.copy(up);
      front.addScaledVector(up, -front.dot(up));
      if (front.lengthSq() < 0.01) front.set(1, 0, 0).addScaledVector(up, -up.x);
      front.normalize();
      right.crossVectors(up, front).normalize();
      // 걸어가면 떨어지던 것은 그 자리에 두고 간다.
      step.subVectors(up, last).multiplyScalar(RADIUS / BODY);
      last.copy(up);
      own.uShift.value.x = (own.uShift.value.x - step.dot(right) / wide + 1) % 1;
      own.uShift.value.z = (own.uShift.value.z - step.dot(front) / wide + 1) % 1;
      const [east, north] = wind ? [wind.dot(right) * blow * gale, wind.dot(front) * blow * gale] : [0, 0];
      own.uGo.value.set(east, -fall, north);
      own.uRun.value.add(step.set((east * seconds) / wide, (-fall * seconds) / tall, (north * seconds) / wide));
      own.uAt.value.copy(up).multiplyScalar(ground);
      own.uUp.value.copy(up);
      own.uRight.value.copy(right);
      own.uFront.value.copy(front);
      own.uBox.value.set(wide * BODY, tall * BODY, wide * BODY);
      own.uInks.value.forEach((ink, i) => ink.set(inks[i % inks.length]).convertLinearToSRGB().multiplyScalar(mix(look.glim ?? 0.34, 1, light)));
      Object.entries({ uMany: much, uLong: long * BODY, uThin: thin * BODY, uRound: round, uSway: sway * BODY, uClock: clock, uClear: clear }).forEach(([name, value]) => { own[name].value = value; });
    },
  };
}

/* ---------- 빗방울이 튀는 자리, 눈 위의 발자국 ---------- */

function buildRipples(scene, heightAt) {
  const MOST = 54;
  const mesh = new THREE.InstancedMesh(new THREE.RingGeometry(0.72, 1, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#e8f3fa', transparent: true, opacity: 0.5, depthWrite: false }), MOST);
  Object.assign(mesh, { frustumCulled: false, visible: false });
  scene.add(mesh);
  const list = Array.from({ length: MOST }, (_, i) => ({ up: new THREE.Vector3(), life: 1 + i / MOST, high: 0 }));
  const [side, front, pose, skyward] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Object3D(), new THREE.Vector3(0, 1, 0)];
  return {
    update({ up, way, wide, much, light, seconds }) {
      mesh.visible = much > 0.02;
      if (!mesh.visible) return;
      mesh.material.opacity = 0.5 * mix(0.35, 1, light);
      side.crossVectors(up, way).normalize();
      front.crossVectors(side, up);
      list.forEach((drop, i) => {
        drop.life += seconds * 2.6;
        if (drop.life > 1) {
          drop.life %= 1;
          drop.up.copy(up).addScaledVector(side, ((Math.random() - 0.5) * wide * BODY) / RADIUS).addScaledVector(front, ((Math.random() - 0.5) * wide * BODY) / RADIUS).normalize();
          drop.high = (heightAt(drop.up) || RADIUS - EARTH_LOOK.sea) + BODY * 0.03;
        }
        pose.position.copy(drop.up).multiplyScalar(drop.high);
        pose.quaternion.setFromUnitVectors(skyward, drop.up);
        pose.scale.setScalar(i < MOST * much ? BODY * 0.2 * Math.sqrt(drop.life) * (1 - drop.life * drop.life) : 0);
        pose.updateMatrix();
        mesh.setMatrixAt(i, pose.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
// 눈이나 모래 위를 걸으면 발자국이 남았다가 천천히 지워진다.
function buildPrints(scene) {
  const [MOST, LONG] = [44, 15]; // 발자국 수, 남아 있는 시간(초)
  const mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 8).rotateX(-Math.PI / 2).scale(0.55, 1, 1), new THREE.MeshBasicMaterial({ color: '#5d7391', transparent: true, opacity: 0.42, depthWrite: false }), MOST);
  Object.assign(mesh, { frustumCulled: false, visible: false });
  scene.add(mesh);
  const list = [];
  let [walked, foot] = [0, 1];
  const [side, basis, size, spot] = [new THREE.Vector3(), new THREE.Matrix4(), new THREE.Vector3(), new THREE.Vector3()];
  return {
    // moved: 이번 장면에 걸은 거리(키), on: 발자국이 남는 땅을 걷는지
    update({ up, way, ground, moved, on, sandy, seconds }) {
      walked += moved;
      if (on && walked > 0.5) {
        walked %= 0.5;
        foot = -foot;
        side.crossVectors(up, way).normalize();
        list.push({ at: up.clone().multiplyScalar(ground + BODY * 0.025).addScaledVector(side, foot * BODY * 0.1), up: up.clone(), way: way.clone(), side: side.clone(), age: 0 });
        if (list.length > MOST) list.shift();
      }
      while (list.length && list[0].age > LONG) list.shift();
      mesh.visible = list.length > 0;
      mesh.count = list.length;
      if (!list.length) return;
      mesh.material.color.set(sandy ? '#8a6a3c' : '#5d7391');
      list.forEach((print, i) => {
        print.age += seconds;
        const big = BODY * 0.115 * (1 - (print.age / LONG) ** 3);
        basis.makeBasis(print.side, print.up, print.way).scale(size.set(big, big, big)).setPosition(spot.copy(print.at));
        mesh.setMatrixAt(i, basis);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/* ---------- 번개, 무지개, 오로라 ---------- */

function buildBolt(scene) {
  const JOINTS = 15;
  const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((JOINTS + 5) * 12 * 3), 3));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: '#f4f2ff', side: THREE.DoubleSide, transparent: true, depthWrite: false }));
  Object.assign(mesh, { frustumCulled: false, visible: false });
  scene.add(mesh);
  let left = 0;
  const [side, front, spot] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  return {
    // 땅의 그 자리로 번개가 떨어진다. high: 번개의 높이(키)
    strike(up, ground, way, high) {
      left = 0.32;
      side.crossVectors(up, way).normalize();
      front.crossVectors(side, up);
      const { position } = geometry.attributes;
      let n = 0;
      const line = (from, many, thick, sink, lean) => {
        let [x, y, z] = from;
        for (let i = 0; i < many; i += 1) {
          const [a, b, c] = [x + (Math.random() - 0.5) * high * 0.13 + lean, y - sink, z + (Math.random() - 0.5) * high * 0.13];
          const next = y - sink < 0.01 ? [0, 0, 0] : [a * (1 - (i + 1) / many * (from[1] === high ? 1 : 0)), b, c * (1 - (i + 1) / many * (from[1] === high ? 1 : 0))];
          const w = thick * (1 - (0.5 * i) / many);
          // 어느 쪽에서 봐도 보이게 두 장을 엇갈린다.
          [[w, 0], [0, w]].forEach(([p, q]) => [[x - p, y, z - q], [x + p, y, z + q], [next[0] + p, next[1], next[2] + q], [x - p, y, z - q], [next[0] + p, next[1], next[2] + q], [next[0] - p, next[1], next[2] - q]].forEach(([e, f, g]) => {
            spot.copy(up).multiplyScalar(ground + f * BODY).addScaledVector(side, e * BODY).addScaledVector(front, g * BODY);
            position.setXYZ(n, spot.x, spot.y, spot.z);
            n += 1;
          }));
          if (from[1] === high && i === Math.floor(many * 0.4)) line([...next], 5, thick * 0.5, sink * 0.8, (Math.random() < 0.5 ? -1 : 1) * high * 0.07);
          [x, y, z] = next;
        }
      };
      line([(Math.random() - 0.5) * high * 0.4, high, (Math.random() - 0.5) * high * 0.2], JOINTS, 0.13, high / JOINTS, 0);
      position.needsUpdate = true;
    },
    // 돌려주는 것: 지금 얼마나 번쩍이는지(0~1)
    update(seconds) {
      left = Math.max(left - seconds, 0);
      const k = left / 0.32;
      const flash = k ? Math.max(k ** 2, (Math.sin(k * 21) > 0.2) * 0.9 * k) : 0;
      mesh.visible = left > 0;
      mesh.material.opacity = Math.min(flash * 1.6, 1);
      return flash;
    },
  };
}

// 무지개. 바깥이 빨강, 안쪽이 보라
function buildBow(scene) {
  const mesh = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 72, 1, 0, Math.PI), new THREE.ShaderMaterial({
    uniforms: { uShow: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
      varying float vOut;
      varying float vTall;
      void main() {
        vOut = (length(position.xy) - 0.8) / 0.2;
        vTall = position.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float uShow;
      varying float vOut, vTall;
      void main() {
        float k = clamp(vOut, 0.0, 1.0);
        vec3 hue = clamp(abs(fract(vec3(0.82 - k * 0.82) + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
        float edge = smoothstep(0.0, 0.16, k) * smoothstep(1.0, 0.84, k);
        gl_FragColor = vec4(mix(hue, vec3(1.0, 0.97, 0.92), 0.4), edge * uShow * 0.56);
      }`,
  }));
  Object.assign(mesh, { visible: false, frustumCulled: false, renderOrder: 2 });
  scene.add(mesh);
  // 무지개 끝의 금항아리
  const kit = landmarkKit(THREE);
  kit.spun([[0.001, 0], [0.2, 0.02], [0.3, 0.16], [0.27, 0.32], [0.2, 0.38], [0.24, 0.43]], 0, 0, 0, '#3b3f4a', 14, 12);
  [[0, 0, 0.44], [0.1, 0.05, 0.42], [-0.1, 0.04, 0.42], [0.02, -0.11, 0.42], [-0.05, 0.12, 0.41], [0.11, -0.07, 0.4], [0, 0.02, 0.5]].forEach(([x, z, y], i) => kit.add(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 10).rotateX(0.5 * Math.sin(i * 2)).rotateZ(0.6 * Math.cos(i * 3)), i % 2 ? LAMP : '#f0c65c', x, y, z));
  return { mesh, pot: kit.parts, show: mesh.material.uniforms.uShow };
}

// 오로라. 북극과 남극 둘레의 밤하늘에 커튼처럼 드리운다. 멀리서 보면 띠로, 가까이에서는 곁의 하늘에 보인다.
const AURORA_FRAGMENT = `
  uniform float uTime, uShow;
  uniform vec3 uSun;
  varying vec2 vUv;
  varying vec3 vSpot;
  ${GRAIN_CHUNK}
  void main() {
    float fold = softNoise(vec3(vUv.x * WAVES, uTime * 0.12, 3.0)) * 0.65 + softNoise(vec3(vUv.x * WAVES * 3.1, uTime * 0.3, 9.0)) * 0.35;
    float rays = 0.55 + 0.45 * softNoise(vec3(vUv.x * WAVES * 11.0, uTime * 0.5, 1.0));
    float high = vUv.y;
    float glow = smoothstep(0.0, 0.10, high) * pow(1.0 - high, 1.5) * smoothstep(0.30, 0.72, fold) * rays;
    vec3 ink = mix(vec3(0.16, 0.78, 0.36), vec3(0.42, 0.24, 0.80), smoothstep(0.12, 0.7, high + (fold - 0.5) * 0.4));
    float dark = SKYDARK;
    gl_FragColor = vec4(ink * glow * dark * uShow, 1.0);
  }`;
function buildAurora(scene, uniforms) {
  const [HIGH, LAT] = [0.05, 67]; // 띠의 높이(지구 반지름과 같은 단위), 위도
  const make = (geometry, waves, dark) => {
    const show = { value: 0 };
    const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uShow: show }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vUv; varying vec3 vSpot; void main() { vUv = uv; vSpot = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vSpot, 1.0); }`,
      fragmentShader: AURORA_FRAGMENT.replaceAll('WAVES', waves.toFixed(1)).replace('SKYDARK', dark),
    }));
    Object.assign(mesh, { frustumCulled: false, visible: false, renderOrder: 4 });
    scene.add(mesh);
    return { mesh, show };
  };
  // 물결치는 띠. lat와 흔들림을 넣으면 고리가 된다.
  const ring = (lat) => {
    const [MANY, spots, uvs, faces] = [160, [], [], []];
    for (let i = 0; i <= MANY; i += 1) {
      const lon = (i / MANY) * 360;
      const wavy = lat + Math.sign(lat) * (2.6 * Math.sin((lon * Math.PI) / 36) + 1.6 * Math.sin((lon * Math.PI) / 15 + 1));
      const up = direction(wavy, lon);
      [0, 1].forEach((k) => {
        const spot = up.clone().multiplyScalar(RADIUS + 0.012 + HIGH * k);
        spots.push(spot.x, spot.y, spot.z);
        uvs.push(i / MANY, k);
      });
      if (i < MANY) faces.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)).setIndex(faces);
  };
  const night = '1.0 - smoothstep(-0.12, 0.10, dot(normalize(vSpot), uSun))';
  const poles = [LAT, -LAT].map((lat) => ({ lat, ...make(ring(lat), 40, night) }));
  // 곁의 하늘에 드리운 커튼. 폭 2, 높이 1
  const near = make(new THREE.PlaneGeometry(2, 1, 60, 1).translate(0, 0.5, 0), 7, '1.0');
  const { position } = near.mesh.geometry.attributes;
  for (let i = 0; i < position.count; i += 1) position.setZ(i, 0.1 * Math.sin(position.getX(i) * 5) - 0.16 * position.getX(i) ** 2);
  return { poles, near };
}

/* ---------- 멀리서 보이는 비구름의 빗줄기 막, 집 곁의 눈사람 ---------- */

function buildCurtains(scene, uniforms) {
  const geometry = new THREE.CylinderGeometry(1, 0.88, 1, 22, 1, true).translate(0, 0.5, 0);
  const [look, pace] = [4, 1].map((size) => new THREE.InstancedBufferAttribute(new Float32Array(WEATHER.fronts * size), size));
  geometry.setAttribute('look', look).setAttribute('pace', pace);
  const mesh = new THREE.InstancedMesh(geometry, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `
      attribute vec4 look;
      attribute float pace;
      varying vec4 vLook;
      varying vec3 vSpot;
      varying vec2 vUv;
      varying float vPace, vFace;
      void main() {
        vUv = uv;
        vLook = look;
        vPace = pace;
        vSpot = (instanceMatrix * vec4(position, 1.0)).xyz;
        vFace = dot(normalize(mat3(instanceMatrix) * normal), normalize(cameraPosition - vSpot));
        gl_Position = projectionMatrix * viewMatrix * vec4(vSpot, 1.0);
      }`,
    fragmentShader: `
      uniform float uTime;
      varying vec4 vLook;
      varying vec3 vSpot;
      varying vec2 vUv;
      varying float vPace, vFace;
      ${NIGHT_CHUNK}
      float dice(float n) { return fract(sin(n * 91.7) * 4378.5); }
      void main() {
        float lane = floor(vUv.x * 84.0);
        float drop = fract(vUv.y * 2.2 + uTime * vPace * (0.7 + 0.6 * dice(lane)) + dice(lane + 7.0));
        float line = smoothstep(0.35, 1.0, drop) * step(0.3, dice(lane + 3.0));
        float edge = smoothstep(0.0, 0.25, vUv.y) * smoothstep(0.0, 0.5, vFace);
        gl_FragColor = vec4(nightScreen(vLook.rgb, vSpot), vLook.a * edge * (0.16 + 0.6 * line));
      }`,
  }), WEATHER.fronts);
  Object.assign(mesh, { frustumCulled: false, visible: false, renderOrder: 2, count: 0 });
  scene.add(mesh);
  const [side, basis, size, ink, ahead] = [new THREE.Vector3(), new THREE.Matrix4(), new THREE.Vector3(), new THREE.Color(), new THREE.Vector3()];
  return {
    // list: [{ up, wide: 구름의 너비, much, inks }], shown: 보이는 정도(0~1)
    update(list, shown) {
      mesh.count = shown > 0.01 ? list.length : 0;
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) return;
      list.forEach(({ up, wide, much, ink: color, fast, high }, i) => {
        side.set(up.z, 0, -up.x).normalize();
        basis.makeBasis(side, up, ahead.crossVectors(side, up)).scale(size.set(wide * 0.36, high, wide * 0.24)).setPosition(ahead.copy(up).multiplyScalar(RADIUS));
        mesh.setMatrixAt(i, basis);
        ink.set(color).convertLinearToSRGB();
        look.setXYZW(i, ink.r, ink.g, ink.b, much * shown);
        pace.setX(i, fast);
      });
      [mesh.instanceMatrix, look, pace].forEach((part) => { part.needsUpdate = true; });
    },
  };
}

function snowmanParts() {
  const kit = landmarkKit(THREE);
  const snow = '#f6fafc';
  kit.ball(0.36, 0, 0.28, 0, snow, 14);
  kit.ball(0.26, 0, 0.76, 0, snow, 12);
  kit.ball(0.19, 0, 1.12, 0, snow, 12);
  kit.add(new THREE.ConeGeometry(0.035, 0.2, 6).rotateX(Math.PI / 2), '#ea8a35', 0, 1.12, 0.26);
  [-1, 1].forEach((side) => {
    kit.ball(0.026, side * 0.07, 1.18, 0.168, '#22252b', 6);
    kit.beam([side * 0.22, 0.82, 0], [side * 0.56, 1.06, 0.06], 0.035, '#6d4b30');
    kit.beam([side * 0.47, 1.0, 0.05], [side * 0.5, 1.14, 0.09], 0.028, '#6d4b30');
  });
  [0.72, 0.84].forEach((y) => kit.ball(0.028, 0, y, 0.255, '#22252b', 6));
  kit.add(new THREE.TorusGeometry(0.18, 0.045, 6, 16).rotateX(Math.PI / 2), '#d2473d', 0, 0.98, 0);
  kit.box(0.09, 0.26, 0.035, 0.1, 0.72, 0.21, '#d2473d', 0.2);
  // 거꾸로 쓴 양동이
  kit.tube(0.12, 0.17, 0.2, 0, 1.25, 0, '#5b7fa3', 14);
  kit.tube(0.185, 0.185, 0.03, 0, 1.24, 0, '#46678a', 14);
  return kit.parts;
}

// 벼락 맞은 나무토막. 갈라진 데가 아직 벌겋다.
function charredParts() {
  const kit = landmarkKit(THREE);
  const [coal, ash] = ['#2d2826', '#4a403b'];
  kit.tube(0.2, 0.3, 0.3, -0.42, 0, 0.1, (x, y) => (y > 0.24 ? '#8a6a4c' : coal), 9);
  [[0.1, 0.42, 0.05], [-0.09, 0.34, -0.06], [0, 0.5, -0.1]].forEach(([x, h, z], i) => kit.add(new THREE.ConeGeometry(0.07, h, 5).rotateZ(-x), i ? coal : ash, -0.42 + x, 0.3 + h / 2, 0.1 + z));
  kit.add(new THREE.CylinderGeometry(0.17, 0.2, 1.15, 9).rotateZ(Math.PI / 2).rotateY(0.35), coal, 0.42, 0.19, 0);
  kit.add(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 9).rotateZ(Math.PI / 2).rotateY(0.35), '#a07d58', 0.97, 0.19, -0.2);
  [[0.1, 0.1], [0.34, -0.03], [0.62, 0.02]].forEach(([x, z], i) => kit.beam([x, 0.36, z - x * 0.32 + 0.12], [x + 0.2, 0.375, z - x * 0.32 + (i % 2 ? 0.16 : -0.02)], 0.045, LAMP));
  return kit.parts;
}

/* ---------- 만들기 ---------- */

// 그 자리에 눈이 덮이는 철인지(0~1). earth.js의 SEASON_CHUNK와 같은 셈이다.
function snowyAt(lat, month) {
  const { smoothstep } = THREE.MathUtils;
  const year = (month / 12 + (lat < 0 ? 0.5 : 0) - 0.04 + 1.5) % 1;
  return (1 - smoothstep(Math.abs(year - 0.5), 0.06, 0.13)) * smoothstep(Math.abs(Math.sin((lat * Math.PI) / 180)), 0.4, 0.54);
}

// paint: 사람과 같은 재질, still: 움직임을 줄여달라고 했는지, roomFor(자리): 비어 있는 땅인지, onBolt(자리): 번개가 칠 자리를 받아 정말로 떨어질 자리를 준다(소리와 나무는 life.js가 맡는다)
function buildWeather({ scene, mergeGeometries, uniforms, paint, heightAt, coastAt, still, roomFor, onBolt }) {
  const towns = Array.from({ length: WEATHER.towns }, (_, i) => {
    const [lat, lon] = [(Math.asin(1 - (2 * (i + 0.5)) / WEATHER.towns) * 180) / Math.PI, ((i * 137.508 + 180) % 360) - 180];
    const up = direction(lat, lon);
    return { i, lat, lon, up, sea: coastAt(up) > 0, long: WEATHER.long * (0.75 + 0.5 * scatter(i + 0.31)), off: scatter(i + 0.77) * 9, kind: 'clear', shown: 0, at: up.clone() };
  });
  const now = { ...CALM }; // 지금 내 둘레의 날씨. 부드럽게 이어진다.
  const flurries = { rain: buildFlurry(scene, WEATHER.drops), snow: buildFlurry(scene, WEATHER.drops), sand: buildFlurry(scene, 700) };
  const [ripples, prints, bolt, arch, aurora, curtains] = [buildRipples(scene, heightAt), buildPrints(scene), buildBolt(scene), buildBow(scene), buildAurora(scene, uniforms), buildCurtains(scene, uniforms)];
  const pot = new THREE.Mesh(mergeGeometries(arch.pot), paint);
  Object.assign(pot, { castShadow: true, visible: false });
  scene.add(pot);
  const snowmen = new THREE.InstancedMesh(mergeGeometries(snowmanParts()), shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), uniforms, 'green'), 10);
  Object.assign(snowmen, { castShadow: true, visible: false, count: 0, frustumCulled: false });
  scene.add(snowmen);
  const yard = { list: [], from: new THREE.Vector3() }; // 눈사람이 선 자리들
  const state = { kind: 'clear', name: '', month: 0, phase: 0, want: '', wet: 0, fresh: 0, next: 4, due: false, bow: null, polar: 0, gale: 0 };
  const [side, front, spot, basis, size, base] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Matrix4(), new THREE.Vector3(), new THREE.Vector3()];
  const WETS = ['rain', 'drizzle', 'storm'];
  const FAIR = ['clear', 'cloudy', 'snow']; // 축제가 열려 있어도 괜찮은 날씨
  const FAR_LOOKS = { rain: ['#a9c6dd', 1.5], storm: ['#8fa9c6', 2], snow: ['#ffffff', 0.35], blizzard: ['#ffffff', 0.6], sand: ['#dcb273', 0.25] };

  const townBy = (up) => towns.reduce((best, town) => (town.up.dot(up) > best.up.dot(up) ? town : best));
  const turnOf = (town) => state.phase / town.long + town.off;
  function kindFor(town, lat, lon, sea, high) {
    const { odds, cold } = climateAt(lat, lon, state.month, sea);
    let left = scatter(town.i * 5.13 + Math.floor(turnOf(town)) * 2.71 + 0.5);
    const kind = Object.entries(odds).find(([, part]) => { left -= part; return left < 0; })?.[0] || 'clear';
    return ((cold || high) && FROZEN[kind]) || kind;
  }
  // 그 자리의 날씨 이름
  function over(up) {
    if (state.want) return state.want;
    const { lat, lon } = spotOf(up);
    return kindFor(townBy(up), lat, lon, coastAt(up) > 0);
  }
  // 1초에 네 번: 고장마다 지금 무슨 날씨인지 정한다.
  function think({ on, up, months, clock, high, light, home, fair }) {
    Object.assign(state, { month: (LIFE.startMonth + months) % 12, phase: clock + months * WEATHER.month });
    towns.forEach((town) => { town.kind = kindFor(town, town.lat, town.lon, town.sea); });
    const { lat, lon } = spotOf(up);
    const before = state.kind;
    const town = townBy(up);
    // 태어나서 얼마 동안은 맑다.
    state.kind = (on && (state.want || (months > 0.5 && kindFor(town, lat, lon, coastAt(up) > 0, high)))) || 'clear';
    if (fair && !state.want && !FAIR.includes(state.kind)) state.kind = 'clear';
    state.name = skyName(state.kind, { lat, lon, month: state.month, home });
    if (WETS.includes(before) && !WETS.includes(state.kind) && now.rain > 0.25 && light > 0.6 && !['fog', 'sand'].includes(state.kind)) state.due = scatter(town.i * 0.7 + Math.floor(turnOf(town)) * 1.9) < WEATHER.bow;
    if (WETS.includes(state.kind)) state.due = false;
    state.polar = on && Math.abs(lat) > 56 && (still ? 0.7 : 1) * (1 - light) * (state.kind === 'clear' ? 1 : 0.15) * (inMonths(((lat < 0 ? state.month + 6 : state.month) % 12) + 1, 9, 4.99) ? 1 : 0.25);
  }
  // 무지개를 띄운다. 화면에서 위쪽(north)에 서고, 빈 땅에 닿은 끝에 금항아리가 있다.
  const [ARCH, AHEAD] = [4.2, 8.2]; // 무지개의 반지름과 떨어진 거리(키)
  function hang(up, north) {
    const at = spot.copy(up).addScaledVector(north, (AHEAD * BODY) / RADIUS).normalize().clone();
    const way = north.clone().addScaledVector(at, -north.dot(at)).normalize().negate();
    const right = new THREE.Vector3().crossVectors(at, way);
    const ends = [1, -1].map((k) => at.clone().addScaledVector(right, (k * ARCH * 0.9 * BODY) / RADIUS).normalize());
    const low = Math.min(...ends.map((end) => heightAt(end) || RADIUS - EARTH_LOOK.sea));
    state.bow = { up: at, way, right, low, left: WEATHER.bowLong, pot: ends.find((end) => heightAt(end) > 0 && roomFor(end)) || null };
  }
  function showBow(light, close, seconds) {
    const { bow } = state;
    if (bow) bow.left -= seconds;
    if (bow && (bow.left <= 0 || light < 0.15)) state.bow = null;
    const much = state.bow ? ease(0, 5, WEATHER.bowLong - bow.left) * ease(0, 8, bow.left) * light * close : 0;
    arch.mesh.visible = much > 0.01;
    pot.visible = arch.mesh.visible && Boolean(bow.pot);
    if (!arch.mesh.visible) return;
    arch.show.value = much;
    const big = ARCH * BODY;
    arch.mesh.matrixAutoUpdate = false;
    arch.mesh.matrix.makeBasis(bow.right, bow.up, bow.way).scale(size.set(big, big, big)).setPosition(base.copy(bow.up).multiplyScalar(bow.low - BODY * 0.3));
    if (!pot.visible) return;
    pot.position.copy(bow.pot).multiplyScalar(heightAt(bow.pot));
    pot.quaternion.setFromUnitVectors(side.set(0, 1, 0), bow.pot);
    pot.scale.setScalar(BODY * 1.15 * ease(0, 0.4, much));
  }
  function showAurora(up, north, close, seconds) {
    const { poles, near } = aurora;
    poles.forEach(({ lat, mesh, show }) => {
      const winter = inMonths(((lat < 0 ? state.month + 6 : state.month) % 12) + 1, 9, 4.99);
      show.value = (1 - close) * (winter ? 0.95 : 0.4);
      mesh.visible = show.value > 0.02;
    });
    near.show.value += ((state.polar || 0) * close - near.show.value) * follow(0.6, seconds);
    near.mesh.visible = near.show.value > 0.02;
    uniforms.uPolar.value = near.show.value * 0.4;
    if (!near.mesh.visible) return;
    base.copy(up).addScaledVector(north, (17 * BODY) / RADIUS).normalize();
    front.copy(north).addScaledVector(base, -north.dot(base)).normalize().negate();
    near.mesh.matrixAutoUpdate = false;
    near.mesh.matrix.makeBasis(side.crossVectors(base, front), base, front).scale(size.set(21 * BODY, 15 * BODY, 21 * BODY)).setPosition(spot.copy(base).multiplyScalar(RADIUS + EARTH_LOOK.land + BODY * 0.6));
  }
  // 눈이 쌓이면 가까운 집마다 눈사람이 선다. yards: 집들 [{ up, way, size }]
  function showSnowmen(up, yards, seen) {
    const stay = state.fresh > 0.12 && seen;
    if (stay && state.fresh > 0.5 && (!yard.list.length || yard.from.distanceTo(up) * RADIUS > 30 * BODY)) {
      yard.from.copy(up);
      yard.list = yards().slice(0, 40).flatMap(({ up: at, way, size: wide, no = 0 }) => {
        side.crossVectors(at, way);
        const place = at.clone().addScaledVector(side, ((no % 2 ? 1 : -1) * wide * 0.7 * BODY) / RADIUS).addScaledVector(way, ((wide + 0.75) * BODY) / RADIUS).normalize();
        return scatter(no + 0.4) > 0.35 && roomFor(place) ? [{ up: place, way: way.clone().applyAxisAngle(at, (scatter(no) - 0.5) * 1.2) }] : [];
      }).slice(0, 10);
    }
    if (!stay && state.fresh <= 0.12) yard.list = [];
    snowmen.visible = stay && yard.list.length > 0;
    snowmen.count = yard.list.length;
    if (!snowmen.visible) return;
    yard.list.forEach(({ up: at, way }, i) => {
      front.copy(way).addScaledVector(at, -way.dot(at)).normalize();
      const big = BODY * ease(0.12, 0.6, state.fresh) * (0.7 + 0.25 * scatter(i + 0.6));
      basis.makeBasis(side.crossVectors(at, front), at, front).scale(size.set(big, big, big)).setPosition(base.copy(at).multiplyScalar(heightAt(at)));
      snowmen.setMatrixAt(i, basis);
    });
    snowmen.instanceMatrix.needsUpdate = true;
  }
  let beat = 1;
  return {
    now,
    state,
    over,
    kind: () => state.kind,
    name: () => state.name,
    fresh: () => state.fresh,
    bow: () => state.bow,
    // 고른 날씨로 둔다. 콘솔에서 볼 때 쓴다. ''이면 되돌린다.
    want(kind) { state.want = kind; beat = 1; },
    // 다시 태어나거나 이어서 살 때
    clear() {
      Object.assign(now, CALM);
      Object.assign(state, { kind: 'clear', wet: 0, fresh: 0, due: false, bow: null, next: 6 });
      yard.list = [];
      beat = 1;
    },
    raise(up, north) { hang(up, north); },
    // on: 놀고 있는지, up과 ground: 화면이 보는 자리와 땅의 높이, north: 화면의 위쪽, me: 나 { up, way, ground, moved 걸은 거리(키), walks 걸어 다니는지 }, away: 카메라 거리, close: 가까이에서 보는 정도(0~1), indoor: 터널 속인지, high: 비 대신 눈이 올 만큼 높은 산인지
    // fair: 축제 곁이라 궂은 날씨가 비켜 가는지, wind: 바람이 불어가는 쪽, yards(): 가까운 내 집들, sandy: 모래땅인지, aloft: 날고 있는지
    update({ on, up, ground, north, me, away, close, light, months, clock, seconds, indoor, high, wind, yards, sandy, aloft, home, fair, camera }) {
      beat += seconds * 4;
      if (beat >= 1) {
        beat %= 1;
        think({ on, up: me.up, months, clock, high, light, home, fair });
      }
      const goal = SKIES[state.kind];
      Object.keys(CALM).forEach((name) => { now[name] += ((goal[name] || 0) - now[name]) * follow(WEATHER.turn, seconds); });
      const [soak, dry] = WEATHER.soak;
      const [pile, melt] = WEATHER.pile;
      state.wet = clamp01(state.wet + (now.rain > 0.15 ? soak * now.rain : -dry) * seconds);
      state.fresh = clamp01(state.fresh + (now.snow > 0.15 ? pile * now.snow : -melt * (now.rain > 0.2 ? 4 : 1)) * seconds);
      const open = indoor ? 0 : 1;
      uniforms.uGloom.value = now.gloom * close * open;
      uniforms.uFog.value = now.fog * open * (1 - ease(30, 100, away / BODY)); // 물러서서 지도처럼 볼 때는 걷힌다.
      uniforms.uWet.value = state.wet;
      uniforms.uFresh.value = state.fresh;

      const gale = 1 + 2.4 * now.wind;
      const wide = Math.max(17, (away / BODY) * 1.7);
      const tall = Math.max(13, (away / BODY) * 1.15);
      const lens = wide / 24; // 멀리서 봐도 빗방울이 너무 작아지지 않게
      const near = open * (1 - ease(70, 150, away / BODY));
      Object.entries(flurries).forEach(([name, flurry]) => {
        const look = FLURRIES[name];
        flurry.update({ look: { ...look, long: look.long * lens, thin: look.thin * lens }, up, ground: ground - (aloft ? tall * 0.35 * BODY : 0), wide, tall, much: now[name] * near * (still ? 0.6 : 1), light, wind, gale, clock, seconds: still ? seconds * 0.4 : seconds });
      });
      ripples.update({ up: me.up, way: me.way, wide: Math.min(wide, 24), much: aloft ? 0 : now.rain * near * (1 - ease(30, 60, away / BODY)), light, seconds });
      const white = Math.max(state.fresh, snowyAt(spotOf(me.up).lat, state.month));
      prints.update({ ...me, on: on && me.walks && !indoor && (white > 0.35 || sandy), sandy: sandy && white < 0.35, seconds });

      // 번개
      if (SKIES[state.kind].thunder && now.gloom > 0.7 && on) {
        state.next -= seconds;
        if (state.next < 0) {
          const [least, most] = WEATHER.thunder;
          state.next = mix(least, most, Math.random());
          const turn = (Math.random() - 0.5) * 2.4;
          const far = mix(6, 17, Math.random());
          side.crossVectors(up, north).normalize();
          const at = onBolt(spot.copy(up).addScaledVector(north, (Math.cos(turn) * far * BODY) / RADIUS).addScaledVector(side, (Math.sin(turn) * far * BODY) / RADIUS).normalize().clone());
          bolt.strike(at, heightAt(at) || RADIUS - EARTH_LOOK.sea, north, 15);
        }
      }
      const flash = bolt.update(seconds);
      uniforms.uFlash.value = still ? 0 : flash * close * open;

      if (state.due && now.rain < 0.35 && on && !indoor && !aloft) {
        state.due = false;
        hang(me.up, north);
      }
      showBow(light, close * open, seconds);
      showAurora(up, north, close * open, seconds);
      showSnowmen(me.up, yards, on && close > 0.5);

      // 멀리서 보이는 비구름
      const [eye, reach] = [camera.position.length(), Math.cos(Math.acos(Math.min(RADIUS / camera.position.length(), 1)) + 0.2)];
      const list = towns.filter((town) => {
        const wants = FAR_LOOKS[town.kind] ? 1 : 0;
        town.shown += (wants - town.shown) * follow(0.7, seconds);
        if (wants) town.last = town.kind;
        return town.shown > 0.02 && town.up.dot(camera.position) / eye > reach;
      }).sort((a, b) => b.up.dot(camera.position) - a.up.dot(camera.position)).slice(0, WEATHER.fronts);
      const fronts = list.map((town) => {
        const [ink, fast] = FAR_LOOKS[town.last];
        const lon = town.lon + ((turnOf(town) % 1) - 0.5) * 5;
        const sand = town.last === 'sand';
        const wider = (0.08 + 0.05 * scatter(town.i + 0.1)) * (town.last === 'storm' ? 1.25 : 1);
        return { shape: town.i, lon, up: direction(town.lat, lon), wide: wider, size: sand ? 0 : wider * town.shown, tilt: (scatter(town.i + 0.4) - 0.5) * 0.7, dark: { storm: 1, rain: 0.7, blizzard: 0.35, snow: 0.18 }[town.last] || 0, much: town.shown * (sand ? 0.6 : 0.85), ink, fast, high: sand ? 0.022 : CLOUD_LOOK.height + 0.004 };
      });
      curtains.update(fronts, 1 - close);
      return fronts;
    },
  };
}
