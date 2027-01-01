// 장난감 지구: 각진 땅, 출렁이는 바다, 별, 그리고 땅의 높이를 알려주는 지도. 땅 모양은 earth-data.js, 구름은 clouds.js, 나무와 돌은 nature.js에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 길이는 지구 반지름(약 0.46)과 같은 단위
const EARTH_LOOK = {
  land: 0.0013, // 바다 위로 땅이 솟은 높이
  bumpy: 0.0009, // 안쪽 땅이 울퉁불퉁한 정도
  sea: 0.0006, // 바다 표면이 기준보다 낮은 정도
  wave: 0.0005, // 물결 높이
  waveSpeed: 1, // 물결과 거품이 움직이는 빠르기
};

/* ---------- 어디가 무슨 땅인지 ---------- */

const SNOW = '#edf2f4';
// [위도, 경도, 남북 반지름, 동서 반지름, 색]
const DESERTS = [
  [22, 10, 9, 27, '#e3c181'], [23, 46, 8, 11, '#e0b877'], [35, 60, 6, 10, '#d3b57c'], [41, 90, 6, 20, '#d2b27a'], [27, 71, 3, 4, '#d9bd85'],
  [-25, 130, 8, 14, '#cd7a48'], [-23, 20, 6, 6, '#d8a765'], [-23, -69, 8, 2.5, '#d9b27c'], [35, -111, 6, 7, '#d19a62'], [6, 46, 6, 5, '#d8b776'],
];
const JUNGLES = [[-4, -62, 9, 13], [0, 20, 6, 11], [0, 112, 12, 20], [13, -86, 6, 7], [6, -8, 4, 9], [17, 100, 7, 7]];
// [크기, [위도, 경도], …] 를 이은 산줄기
const RANGES = [
  [1.35, [35, 74], [30, 81], [28, 87], [28, 95]], [1, [36, 78], [35, 88], [34, 97]], [1, [41, 73], [43, 82], [46, 90]], [0.9, [50, 87], [52, 99]],
  [1.15, [8, -73], [0, -78], [-10, -76], [-17, -70], [-26, -68], [-36, -70], [-48, -73]], [1.1, [62, -140], [57, -128], [51, -117], [44, -110], [37, -106]],
  [0.8, [29, -107], [20, -102]], [0.6, [35, -83], [41, -77]], [0.9, [44.6, 6.8], [47, 12.5]], [0.6, [42.7, 0]], [0.6, [46, 25]], [0.85, [43, 42], [41, 47]],
  [0.7, [54, 58.5], [66, 62]], [0.8, [31, -7], [35, 3]], [0.8, [37, 44], [29, 53]], [0.8, [60.5, 8], [68, 17.5]], [0.85, [7, 38], [13, 38]], [0.7, [-31, 28], [-27, 30]],
  [0.5, [40.8, 127.5], [38.4, 128.2], [37, 128.8]], [0.6, [-37, 147.5], [-24, 148.5]], [0.7, [-44, 169.5]], [0.85, [62, 135], [67, 143]], [0.8, [36.3, 138]], [0.7, [57, 160]],
];
const insideOval = (lat, lon, [a, b, tall, wide]) => ((lat - a) / tall) ** 2 + ((lon - b) / wide) ** 2 < 1;

// 그 자리의 땅 색, 나무 종류, 나무가 빽빽한 정도(many), 놓은 나무 가운데 남기는 몫(keep, 없으면 모두). many를 바꾸면 나무의 번호가 밀려 하던 인생이 이어지지 않으니, 나무의 양은 keep으로 고친다.
function biomeAt(lat, lon) {
  // 경계가 자로 그은 듯하지 않게 조금 흔든다.
  const a = lat + 1.6 * Math.sin(lon * 0.31) + 1.1 * Math.sin(lon * 0.83 + lat * 0.4);
  const b = lon + 1.8 * Math.sin(lat * 0.37) + 1.2 * Math.sin(lat * 0.9 + 2);
  const greenland = lat > 59 && lon > -73 && lon < -12 && !(lat < 67.5 && lon > -26);
  if (lat < -60 || a > 76 || greenland) return { color: SNOW };
  if (a > 67) return { color: '#c3d1c8', tree: 'snowy', many: 0.12, keep: 0.3 };
  const desert = DESERTS.find((oval) => insideOval(a, b, oval));
  if (desert) return { color: desert[4], tree: 'palm', many: 0.03 };
  if (JUNGLES.some((oval) => insideOval(a, b, oval))) return { color: '#4f9450', tree: 'round', many: 0.95, keep: 0.24 };
  if (a > 57 || (a > 49 && (b > 42 || b < -60))) return { color: '#6f9c66', tree: 'pine', many: 0.75, keep: 0.17 };
  if (Math.abs(a) < 18) return { color: '#aeb862', tree: 'round', many: 0.22, keep: 0.24 };
  if (a < -38) return { color: '#9caf6c', tree: 'pine', many: 0.2, keep: 0.24 };
  return { color: '#8ab65f', tree: b > -100 && b < -60 ? 'round' : 'mixed', many: 0.38, keep: 0.14 };
}

/* ---------- 셰이더 ---------- */

const LIGHT_CHUNK = `
  vec3 lightDirection() {
    vec3 v = normalize(cameraPosition);
    vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), v));
    return normalize(v * 0.55 - right * 0.75 + cross(v, right) * 0.6);
  }`;

// 안개와 모래바람. 나에게서 이만큼(키) 멀어지면 흐려지기 시작해서, 이만큼이면 most까지 흐려진다. 다 가리지는 않는다.
const MIST = { from: 4, to: 44, most: 0.5 };
// 멀리 갈수록 하늘색에 묻히는 공기와, 밤에 캐릭터 둘레를 밝히는 횃불
const AIR_CHUNK = `
  uniform vec3 uAir, uWalker;
  uniform float uFit; // 옷을 고르는 중이면 1. 바로 앞의 잎까지 비운다.
  uniform float uHaze, uAfloat, uFog;
  // 안개나 모래바람(uFog)이 와도 내 둘레는 맑다. 여기까지 묻으면 화면이 통째로 뿌옇다.
  vec3 hazy(vec3 color, vec3 p) {
    float far = distance(cameraPosition, p) - distance(cameraPosition, uWalker);
    float mist = uFog * ${MIST.most.toFixed(2)} * smoothstep(${bodies(MIST.from)}, ${bodies(MIST.to)}, far);
    return mix(color, uAir, uHaze * (1.0 - (1.0 - 0.8 * smoothstep(${bodies(16)}, ${bodies(137)}, far)) * (1.0 - mist)));
  }
  float torchLight(vec3 p) {
    float far = distance(p, uWalker) / ${bodies(4.5)};
    return exp(-far * far) * nightAt(uWalker) * uHaze;
  }`;

// 계절. 북쪽과 남쪽이 반대이고, 적도 가까이에는 계절이 없다. uYear: 한 해가 지난 정도(0이면 1월 1일)
const SEASON_CHUNK = `
  uniform float uYear, uFresh, uWet; // uFresh: 내 둘레에 새로 쌓인 눈, uWet: 비에 젖은 정도(weather.js)
  // [봄, 가을, 겨울]이 깊은 정도
  vec3 seasonAt(vec3 p) {
    float high = normalize(p).y;
    float year = fract(uYear + (high < 0.0 ? 0.5 : 0.0));
    vec3 off = abs(fract(year - vec3(0.30, 0.83, 0.04) + 0.5) - 0.5);
    return (1.0 - smoothstep(vec3(0.05, 0.06, 0.06), vec3(0.11, 0.13, 0.13), off)) * smoothstep(0.40, 0.54, abs(high));
  }`;

// 부드러운 얼룩 무늬 0~1. 셰이더에서 그때그때 계산하면 느려서 미리 만들어둔 점(buildGrain)을 읽는다.
const GRAIN = 64; // 무늬가 되풀이되는 칸 수
const GRAIN_CHUNK = `
  uniform highp sampler3D uGrain;
  float softNoise(vec3 p) {
    vec3 i = floor(p), f = p - i;
    return textureLod(uGrain, (i + f * f * (3.0 - 2.0 * f) + 0.5) / ${GRAIN.toFixed(1)}, 0.0).r;
  }`;
function buildGrain() {
  const data = new Uint8Array(GRAIN ** 3);
  let seed = 2463534242;
  data.forEach((_, i) => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    data[i] = seed >>> 24;
  });
  const grain = new THREE.Data3DTexture(data, GRAIN, GRAIN, GRAIN);
  Object.assign(grain, {
    format: THREE.RedFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, unpackAlignment: 1, needsUpdate: true,
  });
  return grain;
}

const CLOUDS = CLOUD_LOOK.count;
// 구름 그림자. uClouds: 구름이 있는 방향(xyz)과 크기(w). 화면에 걸릴 것만 앞에서부터 uShades개
const CLOUD_CHUNK = `
  uniform vec4 uClouds[${CLOUDS}];
  uniform int uShades;
  float cloudShadow(vec3 p) {
    vec3 n = normalize(p);
    float shade = 0.0;
    for (int i = 0; i < uShades; i++) shade = max(shade, 1.0 - smoothstep(uClouds[i].w * 0.75, uClouds[i].w, distance(n, uClouds[i].xyz)));
    return shade;
  }`;

const SEA_VERTEX = `
  uniform float uTime, uWave;
  varying vec3 vWorld;
  varying float vCrest;
  void main() {
    vec3 n = normalize(position);
    float t = uTime * ${EARTH_LOOK.waveSpeed.toFixed(2)};
    vCrest = 0.45 * sin(dot(n, vec3(31.0, 12.0, 19.0)) + t * 1.1) + 0.33 * sin(dot(n, vec3(-22.0, 41.0, 13.0)) - t * 0.9) + 0.22 * sin(dot(n, vec3(37.0, -29.0, 52.0)) + t * 1.5);
    vWorld = position + n * vCrest * uWave;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }`;

const seaFragment = (light) => `
  uniform sampler2D uCoast;
  uniform float uTime;
  varying vec3 vWorld;
  varying float vCrest;
  ${light}
  ${CLOUD_CHUNK}
  ${NIGHT_CHUNK}
  ${AIR_CHUNK}
  ${GRAIN_CHUNK}
  ${DUG_CHUNK}
  // 색이 뚝 끊기되 계단처럼 깨지지는 않게
  float cut(float edge, float v, float soft) { return smoothstep(edge - soft, edge + soft, v); }
  void main() {
    vec3 n = normalize(vWorld);
    float t = uTime * ${EARTH_LOOK.waveSpeed.toFixed(2)};
    // 해안에서 떨어진 거리(도)
    vec2 map = vec2(fract(atan(n.z, -n.x) / 6.2831853), asin(clamp(n.y, -1.0, 1.0)) / 3.1415927 + 0.5);
    float coast = texture2D(uCoast, map).r * 2.0 - 1.0;
    float far = max(3.0 * coast / max(1.0 - coast, 0.05), 0.0);
    // 파낸 물길(canals.js)은 얕은 바다색이다. 어귀에서는 서서히 바깥 바다로 바뀐다. 바다 밑 터널이 열려 있으면 바다를 연다.
    vec3 dug = far < 0.6 ? dugIn(vWorld) : vec3(-1.0); // 물길은 모두 땅 가까이에 있다.
    if (dug.z > 0.5) discard;
    float ditch = step(0.0, dug.x) * step(far, 0.5);
    far = mix(far, max(far, 0.05 + 0.75 * smoothstep(0.0, 0.3, dug.x)), ditch);
    float soft = clamp(length(fwidth(n)) * 40.0, 0.01, 0.5); // 화면 한 칸이 덮는 거리(도)
    float wobble = softNoise(n * 26.0 + vec3(0.0, t * 0.15, 0.0));

    // 깊이에 따라 네 단계 색
    float depth = far + (wobble - 0.5) * 1.6;
    vec3 color = vec3(0.50, 0.87, 0.82);
    color = mix(color, vec3(0.27, 0.72, 0.80), cut(0.9, depth, soft));
    color = mix(color, vec3(0.17, 0.57, 0.75), cut(2.6, depth, soft));
    color = mix(color, vec3(0.13, 0.47, 0.68), cut(6.5, depth, soft));
    // 물마루는 조금 밝게
    color += vec3(0.035, 0.05, 0.05) * cut(0.35, vCrest + (wobble - 0.5) * 0.5, 0.06);

    // 각진 물결 면마다 다르게 받는 빛
    vec3 flatNormal = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    vec3 normal = normalize(mix(n, flatNormal, 2.2));
    vec3 light = lightDirection();
    color *= mix(0.42, 1.08, smoothstep(-0.55, 0.75, dot(normal, light)));
    vec3 toEye = normalize(cameraPosition - vWorld);
    // 햇빛이 비치는 쪽에만 잘게 반짝이는 윤슬
    float shine = smoothstep(0.8, 1.0, dot(n, normalize(light + toEye)));
    float glint = softNoise(n * vec3(60.0, 150.0, 60.0) + vec3(t * 0.25, t * 0.1, -t * 0.2));
    color += vec3(0.32) * shine * cut(0.86 - 0.14 * shine, glint, 0.03) * smoothstep(1.5, 4.0, far);

    // 해안에 붙은 거품과, 해안으로 밀려오는 거품 두 줄
    float ragged = softNoise(n * 90.0 + vec3(t * 0.12));
    // 가까이서 보면 거품이 한 덩어리 흰 면으로 보이지 않게 가늘고 잘게 부순다.
    float near = (1.0 - smoothstep(${bodies(25)}, ${bodies(260)}, distance(cameraPosition, vWorld))) * uHaze;
    float lace = softNoise(n * ${(0.4624 / BODY * 0.55).toFixed(1)} + vec3(t * 0.35, 0.0, -t * 0.25));
    float fine = softNoise(n * ${(0.4624 / BODY * 1.6).toFixed(1)} - vec3(t * 0.3));
    float foam = 1.0 - cut(mix(0.22 + 0.3 * ragged, 0.02 + 0.2 * lace + 0.07 * fine, near), far, soft);
    for (int i = 0; i < 2; i++) {
      float way = fract(t * 0.055 + float(i) * 0.5 + wobble * 0.25);
      float line = abs(far - mix(2.3, 0.4, way) + (ragged - 0.5) * 0.35) + ditch;
      foam = max(foam, (1.0 - cut((0.05 + 0.1 * way) * mix(1.0, 0.25 + 0.5 * lace, near), line + (fine - 0.5) * 0.06 * near, soft)) * smoothstep(0.0, 0.35, way) * step(0.42, softNoise(n * 38.0 + float(i) * 7.0)));
    }
    // 가까이서만 보이는 잔물결
    color += vec3(0.05, 0.07, 0.07) * near * cut(0.66, lace * 0.6 + fine * 0.4, 0.03);
    float lit = mix(0.55, 1.0, smoothstep(-0.5, 0.6, dot(n, light)));
    color = mix(color, vec3(0.95, 0.99, 1.0) * lit, foam * 0.9);

    color *= 1.0 - 0.22 * cloudShadow(vWorld);
    color = nightScreen(color, vWorld);
    color += vec3(1.0, 0.62, 0.3) * torchLight(vWorld) * 0.25;
    gl_FragColor = vec4(pow(hazy(pow(max(color, 0.0), vec3(2.2)), vWorld), vec3(1.0 / 2.2)), 1.0);
  }`;

// 잘라낸 산. uCut: 자르는 높이(땅에서 사람 키의 몇 배), uBoreA·uBoreN·uBoreW: 터널 들어가는 문의 자리, 옆쪽, 앞쪽, uBoreL: 터널 길이(없으면 0), uOre: 그 산에서 나는 것의 색
const CUT_CHUNK = `
  uniform float uCut, uBoreL, uBoreHalf;
  uniform vec3 uBoreA, uBoreN, uBoreW, uOre;
  varying float vUp;
  // 터널이 지나는 자리인지
  bool inBore(vec3 p) {
    if (uBoreL == 0.0 || uCut > 2.5) return false;
    vec3 n = normalize(p);
    float ahead = atan(dot(n, uBoreW), dot(n, uBoreA)) * ${(0.4624 / BODY).toFixed(1)};
    return abs(dot(n, uBoreN)) * ${(0.4624 / BODY).toFixed(1)} < uBoreHalf && ahead > 0.0 && ahead < uBoreL;
  }
  // 산속: 구불구불한 바위 층 사이로 광맥이 지나간다. deep: 겉에서 얼마나 들어왔는지
  vec3 innerRock(vec3 p, float deep) {
    vec3 spot = p / ${bodies(1)};
    float fold = dot(spot, vec3(0.31, 0.17, 0.42)) + 5.0 * softNoise(spot * 0.13) + 1.2 * softNoise(spot * 0.5 + 9.0);
    float band = fract(fold * 0.55);
    vec3 rock = mix(vec3(0.115, 0.098, 0.092), vec3(0.165, 0.140, 0.126), step(0.5, band));
    rock = mix(rock, vec3(0.215, 0.190, 0.170), step(0.88, band));
    rock *= 0.82 + 0.36 * softNoise(spot * 1.6 + 3.0);
    float vein = 1.0 - smoothstep(0.012, 0.030, abs(softNoise(spot * 0.24 + 31.0) - 0.5));
    float grain = step(0.44, softNoise(spot * 2.6 + 17.0));
    rock = mix(rock, uOre, vein * grain * 0.95);
    return mix(vec3(0.150, 0.092, 0.050), rock, smoothstep(0.15, 0.55, deep)); // 가장자리는 흙이다.
  }`;

// 사람, 탈것, 연기처럼 shadeWorld를 거치지 않는 재질에 같은 공기를 얹는다. onBeforeCompile 안에서 부른다. 빠뜨리면 안개 속에서 그것만 또렷하다. grade: 공기보다 먼저 할 셈
function addAir(shader, uniforms, grade = '') {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vPlace;')
    .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 placed = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        placed = instanceMatrix * placed;
      #endif
      vPlace = (modelMatrix * placed).xyz;`);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\nvarying vec3 vPlace;\n${NIGHT_CHUNK}\n${AIR_CHUNK}`)
    .replace('#include <opaque_fragment>', `${grade}
      outgoingLight = hazy(outgoingLight, vPlace);
      #include <opaque_fragment>`);
}

// 땅과 땅 위의 것에 구름 그림자, 계절, 밤, 공기를 얹는다. kind: 'ground' 땅, 'leafy' 단풍이 드는 것, 'green' 늘 푸른 것, 'home' 밤에 창이 빛나는 집, 'mountain' 산(mountains.js), 'split' 윗부분을 잘라낸 산, 'cap' 그 잘린 단면, 'cave' 터널 속(tunnels.js), 'stone' 나머지
function shadeWorld(material, uniforms, kind) {
  const ground = kind === 'ground';
  const road = kind === 'road'; // 내가 깐 길(roads.js)
  const cap = kind === 'cap'; // 산의 삼각형을 자른 높이에 납작하게 눌러서 단면으로 쓴다.
  const cut = cap || kind === 'split';
  const mountain = kind === 'mountain' || cut;
  const cave = kind === 'cave';
  const lamps = kind === 'home' || cave;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        ${road ? 'attribute vec3 across; // 멀리서 볼 때 넓어지는 쪽\n        uniform float uWide;' : ''}
        ${cut ? 'attribute float rise; // 땅에서 솟은 높이(사람 키의 몇 배)\n        uniform float uCut;\n        varying float vUp;' : ''}
        varying vec3 vPlace;
        varying float vRise; // 위를 보는 면일수록 1`)
      .replace('#include <beginnormal_vertex>', cap ? 'vec3 objectNormal = normalize(position);' : '#include <beginnormal_vertex>')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${road ? 'transformed += across * uWide;' : ''}
        ${cut ? 'vUp = rise;' : ''}
        ${cap ? `transformed -= normalize(transformed) * (rise - uCut) * ${bodies(1)};` : ''}
        ${(mountain && 'vPlace = transformed; vRise = dot(normalize(normal), normalize(transformed));') || (ground || road ? 'vPlace = transformed; vRise = 1.0;' : `
        vPlace = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
        vRise = dot(normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal), normalize(vPlace));`)}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vPlace;
        varying float vRise;
        ${CLOUD_CHUNK}
        ${NIGHT_CHUNK}
        ${AIR_CHUNK}
        ${SEASON_CHUNK}
        ${ground || mountain ? GRAIN_CHUNK : ''}
        ${ground ? DUG_CHUNK : ''}
        ${cut ? CUT_CHUNK : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${cut ? `if (vUp ${cap ? '<' : '>'} uCut || inBore(vPlace)) discard;` : ''}
        ${ground ? 'if (dugIn(vPlace).x >= 0.0) discard; // 파낸 자리(canals.js)로는 바다가 보인다.' : ''}
        ${(ground && 'if (uAfloat > 0.0) {') || ((road || mountain) && 'if (false) {') || '{'}
        // 뗏목을 타면 앞을 막는 절벽까지 넓게 비운다.
        float hole = mix(1.0, 2.6, uAfloat) * (1.0 + 0.6 * uFit);
        // 카메라와 사람 사이를 가리는 것은 방충망처럼 성기게 비운다.
        vec3 sight = uWalker + normalize(uWalker) * ${bodies(0.53)} - cameraPosition;
        float reach = length(sight);
        vec3 seen = vPlace - cameraPosition;
        float along = dot(seen, sight) / reach;
        float aside = length(seen - sight / reach * along);
        float veil = uHaze * step(along, reach - mix(${bodies(0.84)}, ${bodies(0.12)}, uFit)) * (1.0 - smoothstep(${bodies(0.47)} * hole, ${bodies(1.1)} * hole, aside)) * ${ground ? 'uAfloat' : '1.0'};
        if (veil * 1.05 > fract(dot(floor(gl_FragCoord.xy), vec2(0.75, 0.5)) + 0.125)) discard;
        }
        vec3 season = seasonAt(vPlace);
        float around = 1.0 - smoothstep(${bodies(110)}, ${bodies(230)}, distance(vPlace, uWalker));
        season.z = max(season.z, uFresh * around);
        float damp = uWet * around * (1.0 - season.z);
        vec3 paint = diffuseColor.rgb;
        ${lamps ? `float lamp = 1.0 - step(0.015, distance(paint, vec3(${new THREE.Color(LAMP).toArray().map((v) => v.toFixed(4)).join(', ')})));` : ''}
        float green = smoothstep(0.01, 0.08, paint.g - max(paint.r, paint.b));
        ${ground ? `
        // 풀밭의 얼룩. 가까이서만 보이는 잔무늬는 멀어지면 지운다.
        float close = 1.0 - smoothstep(${bodies(16)}, ${bodies(105)}, distance(cameraPosition, vPlace));
        vec3 spot = vPlace / ${bodies(1)};
        float patches = softNoise(spot * 0.4);
        paint *= 0.94 + 0.12 * patches;
        if (close > 0.0) {
          paint = mix(paint, paint * vec3(0.72, 0.86, 0.62), smoothstep(0.55, 0.72, softNoise(spot * 1.7 + 9.0)) * 0.55 * close);
          paint = mix(paint, paint * vec3(1.12, 1.08, 0.86), smoothstep(0.6, 0.7, softNoise(spot * 4.9)) * 0.6 * close * close);
        }
        paint = mix(paint, vec3(0.60, 0.42, 0.16) * (0.8 + 0.3 * patches), green * season.y * 0.45);
        paint = mix(paint, vec3(0.80, 0.86, 0.94), season.z * smoothstep(0.25, 0.5, patches + 0.25 * season.z) * 0.92);
        if (damp > 0.0) {
          // 젖은 땅은 짙어지고, 움푹한 데에는 하늘이 비치는 웅덩이가 고인다.
          paint *= 1.0 - 0.3 * damp;
          float pool = smoothstep(0.0, 0.035, softNoise(spot * 0.75 + 40.0) + 0.12 * softNoise(spot * 3.1) - mix(0.98, 0.76, damp));
          paint = mix(paint, uAir * vec3(0.55, 0.64, 0.72) + paint * 0.25, pool * close * 0.75);
        }` : `
        ${mountain ? `
        // 바위와 숲의 얼룩. 숲이 덮인 곳은 가을에 울긋불긋해진다.
        float close = 1.0 - smoothstep(${bodies(16)}, ${bodies(105)}, distance(cameraPosition, vPlace));
        vec3 spot = vPlace / ${bodies(1)};
        float patches = softNoise(spot * 0.45);
        float snowy = smoothstep(0.55, 0.8, min(paint.r, min(paint.g, paint.b)));
        paint *= 0.93 + 0.14 * patches;
        if (close > 0.0) {
          // 눈에는 바람이 쓸고 간 푸르스름한 결, 숲에는 얼룩, 바위에는 가로로 갈라진 층
          float blot = smoothstep(0.5, 0.72, softNoise(spot * 1.9 + 4.0));
          float layer = smoothstep(0.52, 0.6, softNoise(vec3(spot.xz * 0.3, length(spot) * 2.3)));
          paint *= mix(vec3(1.0 - 0.15 * blot * green - 0.2 * layer * (1.0 - green)), vec3(0.93, 0.965, 1.0) + 0.07 * (1.0 - layer), snowy) * close + (1.0 - close);
        }
        vec3 autumn = mix(vec3(0.72, 0.20, 0.04), vec3(0.80, 0.47, 0.06), smoothstep(0.3, 0.7, softNoise(spot * 0.8 + 21.0)));
        paint = mix(paint, autumn * (0.75 + paint.g), green * season.y * 0.85);` : ''}
        ${kind === 'leafy' ? `
        float each = fract(sin(dot(instanceRoot, vec3(912.9, 478.2, 637.7))) * 43758.5);
        vec3 autumn = mix(vec3(0.85, 0.30, 0.04), vec3(0.88, 0.55, 0.05), each);
        paint = mix(paint, autumn * (0.75 + paint.g), green * season.y * 0.92);
        paint = mix(paint, vec3(0.92, 0.52, 0.62), green * step(0.62, each) * smoothstep(0.0, 0.12, season.x - fract(each * 17.0) * 0.8) * 0.85);` : ''}
        paint = mix(paint, vec3(0.86, 0.91, 0.97), season.z * smoothstep(0.25, 0.6, vRise) * ${(road && '0.45') || (cave && '0.0') || '0.9'});`} // 길은 사람이 다녀서 눈이 덜 쌓이고, 터널 속에는 쌓이지 않는다.
        ${ground || cave ? '' : `paint *= 1.0 - ${road ? '0.34' : '0.14'} * damp;`}
        ${cap ? 'paint = innerRock(vPlace, vUp - uCut);' : ''}
        diffuseColor.rgb = paint * (1.0 - 0.3 * cloudShadow(vPlace));`)
      .replace('#include <opaque_fragment>', `
        outgoingLight = nightGrade(outgoingLight, vPlace) + diffuseColor.rgb * vec3(1.0, 0.6, 0.28) * torchLight(vPlace) * 1.1;
        ${kind === 'home' ? 'outgoingLight += vec3(1.0, 0.62, 0.22) * lamp * (0.12 + 1.1 * nightAt(vPlace));' : ''}
        ${cave ? 'outgoingLight = mix(outgoingLight, diffuseColor.rgb, 0.55 * nightAt(vPlace)) + vec3(1.0, 0.62, 0.22) * lamp * 0.8;' : ''} // 터널은 밤낮없이 등을 켜둔다.
        outgoingLight = hazy(outgoingLight, vPlace);
        #include <opaque_fragment>`);
    if (kind === 'leafy') {
      shader.vertexShader = shader.vertexShader.replace('varying float vRise;', 'varying float vRise;\n        varying vec3 instanceRoot;')
        .replace('#include <project_vertex>', 'instanceRoot = floor(instanceMatrix[3].xyz * 9000.0);\n        #include <project_vertex>');
      shader.fragmentShader = shader.fragmentShader.replace('varying float vRise;', 'varying float vRise;\n        varying vec3 instanceRoot;');
    }
  };
  material.customProgramCacheKey = () => `world-${kind}`;
  return material;
}

/* ---------- 만들기 ---------- */

// 땅 삼각형 목록: 세 꼭짓점과 가운데의 위도·경도
function readLand(direction, spotOf) {
  const spots = readNumbers(EARTH.spots, Int16Array);
  const faces = readNumbers(EARTH.faces, Uint16Array);
  const points = Array.from({ length: spots.length / 2 }, (_, i) => direction(spots[i * 2] / 150, spots[i * 2 + 1] / 150));
  const land = [];
  for (let i = 0; i < faces.length; i += 3) {
    const corners = [faces[i], faces[i + 1], faces[i + 2]];
    const middle = corners.reduce((sum, k) => sum.add(points[k]), points[0].clone().set(0, 0, 0)).normalize();
    land.push({ corners, middle, ...spotOf(middle) });
  }
  return { points, land };
}

// 명소가 설 터에 걸리는 땅의 꼭짓점들. 큰 건물이 기울거나 파묻히지 않게 여기는 평평하게 둔다.
function levelAt(points, land) {
  const plots = Object.keys(WONDERS).flatMap((id) => plotsOf(id).map(({ up }) => ({ up, far: (HOME_SIZE[id].size * BODY) / RADIUS })));
  const found = new Set();
  const [side, out, spot] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  land.forEach(({ corners }) => {
    const three = corners.map((k) => points[k]);
    plots.forEach(({ up, far }) => {
      if (three[0].distanceTo(up) > 0.08 + far) return;
      // 터의 가운데에서 삼각형까지의 거리. 가운데가 세 변의 안쪽에 있으면 0
      const beyond = three.map((p, i) => side.crossVectors(p, three[(i + 1) % 3]).normalize().dot(up) * Math.sign(side.dot(three[(i + 2) % 3])));
      const near = Math.min(...three.map((p, i) => {
        const next = three[(i + 1) % 3];
        out.subVectors(next, p);
        return spot.copy(p).addScaledVector(out, Math.min(Math.max(-side.subVectors(p, up).dot(out) / out.lengthSq(), 0), 1)).distanceTo(up);
      }));
      if (beyond.every((n) => n >= 0) || near < far) corners.forEach((k) => found.add(k));
    });
  });
  return found;
}
function buildLand(THREE, { points, land }, radius) {
  const { land: high, sea } = EARTH_LOOK;
  const positions = [];
  const colors = [];
  const tint = new THREE.Color();
  const put = (corners, color) => corners.forEach((p) => {
    positions.push(p.x, p.y, p.z);
    colors.push(color.r, color.g, color.b);
  });
  // 안쪽 꼭짓점은 높이를 조금씩 다르게 해서 각진 면이 보이게 한다. 해안은 가지런히 둔다.
  const edges = new Map();
  land.forEach(({ corners: [a, b, c] }) => [[a, b], [b, c], [c, a]].forEach(([p, q]) => {
    const key = p < q ? `${p},${q}` : `${q},${p}`;
    edges.set(key, edges.has(key) ? null : [p, q]);
  }));
  const coast = [...edges.values()].filter(Boolean);
  const onCoast = new Set(coast.flat());
  const level = levelAt(points, land);
  const tops = points.map((p, i) => p.clone().multiplyScalar(radius + high + (onCoast.has(i) || level.has(i) ? 0 : (scatter(i) - 0.3) * EARTH_LOOK.bumpy)));
  land.forEach(({ corners, lat, lon }, i) => {
    tint.set(biomeAt(lat, lon).color).offsetHSL(0, 0, (scatter(i + 0.5) - 0.5) * 0.05);
    put(corners.map((k) => tops[k]), tint);
  });
  // 해안 절벽: 위는 모래, 아래는 바닷속까지
  const deep = points.map((p) => p.clone().multiplyScalar(radius - sea - 0.003));
  coast.forEach(([a, b]) => {
    tint.set(points[a].y < -0.86 || points[a].y > 0.95 ? '#cfdde3' : '#e8d3a0');
    put([tops[b], tops[a], deep[a]], tint);
    put([tops[b], deep[a], deep[b]], tint);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return { geometry, tops };
}

// 땅의 높이를 알려주는 지도. 삼각형을 공간 칸마다 나눠 담아두고, 그 칸에 있는 것만 살펴본다.
function buildAtlas({ land }, tops) {
  const cells = new Map();
  const wide = 1 / 14;
  const keyOf = (x, y, z) => (Math.floor(x / wide) + 40) * 10000 + (Math.floor(y / wide) + 40) * 100 + Math.floor(z / wide) + 40;
  const matrix = new THREE.Matrix3();
  const [low, high] = [new THREE.Vector3(), new THREE.Vector3()];
  land.forEach(({ corners }) => {
    const [a, b, c] = corners.map((k) => tops[k]);
    const inverse = matrix.set(a.x, b.x, c.x, a.y, b.y, c.y, a.z, b.z, c.z).invert().elements.slice();
    low.set(Infinity, Infinity, Infinity);
    high.set(-Infinity, -Infinity, -Infinity);
    [a, b, c].forEach((p) => {
      const q = p.clone().normalize();
      low.min(q);
      high.max(q);
    });
    // 지구가 둥글어서 삼각형 가운데가 꼭짓점들보다 불룩하다. 그만큼 넉넉하게 담는다.
    const spare = low.distanceTo(high) ** 2 / 6 + 0.001;
    const steps = ['x', 'y', 'z'].map((axis) => [Math.floor((low[axis] - spare) / wide), Math.floor((high[axis] + spare) / wide)]);
    for (let x = steps[0][0]; x <= steps[0][1]; x += 1) {
      for (let y = steps[1][0]; y <= steps[1][1]; y += 1) {
        for (let z = steps[2][0]; z <= steps[2][1]; z += 1) {
          const key = (x + 40) * 10000 + (y + 40) * 100 + z + 40;
          if (!cells.has(key)) cells.set(key, []);
          cells.get(key).push(inverse);
        }
      }
    }
  });
  // 그 방향의 땅이 지구 중심에서 얼마나 떨어져 있는지. 바다면 0
  return ({ x, y, z }) => {
    const list = cells.get(keyOf(x, y, z));
    if (!list) return 0;
    for (let i = 0; i < list.length; i += 1) {
      const e = list[i];
      const u = e[0] * x + e[3] * y + e[6] * z;
      const v = e[1] * x + e[4] * y + e[7] * z;
      const w = e[2] * x + e[5] * y + e[8] * z;
      if (u >= -1e-7 && v >= -1e-7 && w >= -1e-7) return 1 / (u + v + w);
    }
    return 0;
  };
}

// 그 자리가 해안에서 얼마나 떨어져 있는지(도). 바다는 +, 땅은 -. 바다 셰이더가 쓰는 그림을 똑같이 읽는다.
async function buildCoast() {
  const image = new Image();
  image.src = EARTH.coast;
  await image.decode();
  const { width, height } = image;
  const board = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true });
  board.drawImage(image, 0, 0);
  const { data } = board.getImageData(0, 0, width, height);
  const dot = (x, y) => data[(Math.min(Math.max(y, 0), height - 1) * width + ((x + width) % width)) * 4];
  return ({ x, y, z }) => {
    const across = ((Math.atan2(z, -x) / (Math.PI * 2) + 1) % 1) * width - 0.5;
    const down = (0.5 - Math.asin(Math.min(Math.max(y, -1), 1)) / Math.PI) * height - 0.5;
    const [i, j] = [Math.floor(across), Math.floor(down)];
    const [u, v] = [across - i, down - j];
    const value = (mix(mix(dot(i, j), dot(i + 1, j), u), mix(dot(i, j + 1), dot(i + 1, j + 1), u), v) / 255) * 2 - 1;
    return (3 * value) / Math.max(1 - Math.abs(value), 0.05);
  };
}

// 돌려주는 것: { map: 땅 삼각형, heightAt(방향), clouds, stars }
function buildEarth({ scene, radius, uniforms }) {
  const map = readLand(direction, spotOf);
  const clouds = buildClouds(THREE, { scene, radius, uniforms, light: LIGHT_CHUNK, direction });
  const coast = new THREE.TextureLoader().load(EARTH.coast);
  coast.wrapS = THREE.RepeatWrapping;
  coast.generateMipmaps = false;
  coast.minFilter = THREE.LinearFilter;
  Object.assign(uniforms, { uCoast: { value: coast }, uWave: { value: EARTH_LOOK.wave }, uClouds: { value: clouds.spots }, uShades: clouds.shades, uGrain: { value: buildGrain() } }, dugUniforms());

  const sea = new THREE.Mesh(new THREE.IcosahedronGeometry(radius - EARTH_LOOK.sea, 72), new THREE.ShaderMaterial({
    uniforms, vertexShader: SEA_VERTEX, fragmentShader: seaFragment(LIGHT_CHUNK),
  }));
  const { geometry, tops } = buildLand(THREE, map, radius);
  const ground = new THREE.Mesh(geometry, shadeWorld(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), uniforms, 'ground'));
  ground.receiveShadow = true;
  sea.renderOrder = 1; // 땅에 가려진 바다까지 셈하지 않게 땅과 건물을 먼저 그린다.
  scene.add(sea, ground);

  const spots = [];
  for (let i = 0; i < 420; i += 1) {
    const y = scatter(i) * 2 - 1;
    const angle = scatter(i + 0.5) * Math.PI * 2;
    const wide = Math.sqrt(1 - y * y);
    spots.push(Math.cos(angle) * wide * 6, y * 6, Math.sin(angle) * wide * 6);
  }
  const sky = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  const stars = new THREE.Points(sky, new THREE.PointsMaterial({ color: 0xcfdcff, size: 0.02, transparent: true, opacity: 0.75 }));
  scene.add(stars);
  const landBy = buildAtlas(map, tops);
  return { map, heightAt: (up) => dugHeight(up, landBy), clouds, stars };
}
