// 땅을 파낸 자리: 지도에는 막혀 있지만 실제로는 바다인 좁은 물길(NARROWS), 내가 뚫은 운하(CANALS), 열려 있는 바다 밑 터널(tunnels.js).
// 파낸 자리는 모두 ditches에 있다. 땅과 바다의 셰이더(DUG_CHUNK), 땅의 높이(dugHeight), 해안까지의 거리(dugCoast)가 이것을 보므로, 배와 사람과 건물은 저절로 진짜 바다처럼 여긴다.
// 운하를 짓는 단계와 재료, 운하 곁에 서는 건물은 grand.js에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 길이는 사람 키의 몇 배
const DIG = {
  slots: 6, // 한꺼번에 파여 있을 수 있는 자리의 수. 셰이더에 이만큼 칸을 둔다.
  bank: 0.7, // 물가에 깐 돌길의 너비
  keep: 1.3, // 운하가 지나갈 자리 둘레에 비워두는 너비
  slim: 1.5, // 물길 안과 어귀에서는 큰 배도 땅에서 이만큼만 떨어지면 지나간다.
  mouth: 7, // 물길 어귀에서 이만큼 앞부터 그렇다.
  flag: 6, // 파기 전에 꽂아둔 깃발 사이
  step: 0.9, // 물가의 벽을 한 칸씩 만드는 길이
};
// 다리. wide: 반너비, high: 가운데의 높이, ramp: 오르막의 길이. 돛대가 높은 배도 밑으로 지나간다.
const SPAN_BRIDGE = { wide: 1.5, high: 4.6, ramp: 13 };

// 실제로는 바다인데 지도가 성겨서 막혀 있던 곳. 처음부터 트여 있다. half: 반너비, a와 b: 두 끝 [위도, 경도]
const NARROWS = [
  { half: 3.6, a: [13.55, 42.68], b: [12.2, 43.84] }, // 바브엘만데브 해협
  { half: 2.4, a: [27.15, 34.12], b: [28.3, 32.86] }, // 수에즈만의 어귀
  { half: 2.4, a: [28.02, 32.95], b: [29.8, 32.86] }, // 수에즈만
];
// 운하. a에서 b쪽으로 파 들어간다. digs: 몇 번 키우면 어디까지 파는지(0~1), bridge: 다리가 놓이는 자리(0~1), look: 다리의 모양, tones: 벽돌의 색
// route: 배가 지나가는 바닷길(harbor.js) [위도, 경도]
const CANALS = {
  suez: {
    half: 2.5, a: [31.55, 32.72], b: [29.55, 32.87], digs: [0, 0.36, 0.64, 1], bridge: 0.76, look: 'cable', tones: ['#d9c79c', '#cdb98a', '#e0d0a8'],
    route: [[32, 32.69], [31.5, 32.72], [30.5, 32.8], [29.6, 32.87], [28.9, 32.905], [28.25, 32.93], [27.7, 33.52], [27.05, 34.22]],
  },
  panama: {
    half: 2.5, a: [9.62, -79.98], b: [8.52, -79.44], digs: [0, 0.38, 0.56, 1], bridge: 0.686, look: 'arch', tones: ['#b9b7ac', '#aaa89d', '#c4c2b7'], locks: [0.36, 0.42, 0.52],
    route: [[10.1, -80.2], [9.6, -79.97], [9.05, -79.7], [8.55, -79.455], [8.1, -79.22]],
  },
};

/* ---------- 파낸 자리 ---------- */

// { lane 곧은 길(tunnels.js의 laneOf), half 반너비, from과 to 어디서 어디까지 파였는지, sunk 바다 밑 터널이면 그 자리의 바닥 높이((s) → 지구 중심에서), bridge 다리가 놓인 자리 }
const ditches = [];
const dugFound = { cut: null, s: 0, t: 0 };
// 그 자리에 파낸 데가 있으면 { cut, s 앞으로 간 거리, t 옆으로 벗어난 거리 }. spare: 옆으로 더 넓게, ends: 앞뒤로 더 길게 본다. 돌려주는 것은 하나를 돌려 쓴다.
function dugAt(up, spare = 0, ends = spare) {
  const span = RADIUS / BODY;
  for (let i = 0; i < ditches.length; i += 1) {
    const { lane: { a, n, w }, half, from, to } = ditches[i];
    const t = (up.x * n.x + up.y * n.y + up.z * n.z) * span;
    if (Math.abs(t) > half + spare) continue;
    const s = Math.atan2(up.x * w.x + up.y * w.y + up.z * w.z, up.x * a.x + up.y * a.y + up.z * a.z) * span;
    if (s > from - ends && s < to + ends) return Object.assign(dugFound, { cut: ditches[i], s, t });
  }
  return null;
}
// 다리가 땅에서 솟은 높이(키). t: 물길 한가운데에서 옆으로 벗어난 거리
function bridgeRise({ half }, t) {
  const k = (Math.abs(t) - half) / SPAN_BRIDGE.ramp;
  return k >= 1 ? 0 : SPAN_BRIDGE.high * (k <= 0 ? 1 : 0.5 + 0.5 * Math.cos(Math.PI * k));
}
// 그 자리가 다리 위이면 그 물길
const bridgeAt = (up, spare = 0) => ditches.find((cut) => {
  if (!cut.bridge) return false;
  const { s, t } = cut.lane.local(up);
  return Math.abs(s - cut.bridge) < SPAN_BRIDGE.wide + spare && Math.abs(t) < cut.half + SPAN_BRIDGE.ramp + spare;
});
// 파낸 자리까지 센 땅의 높이. raw(자리): 파기 전의 높이
function dugHeight(up, raw) {
  const span = RADIUS / BODY;
  for (let i = 0; i < ditches.length; i += 1) {
    const { lane: { a, n, w }, half, from, to, sunk, bridge } = ditches[i];
    const t = (up.x * n.x + up.y * n.y + up.z * n.z) * span;
    if (Math.abs(t) > (bridge ? half + SPAN_BRIDGE.ramp : half)) continue;
    const s = Math.atan2(up.x * w.x + up.y * w.y + up.z * w.z, up.x * a.x + up.y * a.y + up.z * a.z) * span;
    if (bridge && Math.abs(s - bridge) < SPAN_BRIDGE.wide) return raw(up) + bridgeRise(ditches[i], t) * BODY;
    if (Math.abs(t) > half || s < from || s > to) continue;
    return sunk ? sunk(s) : 0;
  }
  return raw(up);
}
// 물길까지 센 해안까지의 거리(도). base: 지도에서 읽은 것
function dugCoast(up, base) {
  return ditches.reduce((most, { lane, half, from, to, sunk }) => {
    if (sunk) return most;
    const { s, t } = lane.local(up);
    return s < from || s > to ? most : Math.max(most, THREE.MathUtils.radToDeg((half - Math.abs(t)) * (BODY / RADIUS)));
  }, base);
}
// 물길 위인지. 다리 밑도 물이다.
const wetAt = (up) => { const met = dugAt(up); return Boolean(met && !met.cut.sunk); };

// 바다 밑 터널이 열려 있는 자리인지. 속에 들어간 사람만 다닌다.
const sunkAt = (up) => Boolean(ditches.some(({ sunk }) => sunk) && dugAt(up)?.cut.sunk);

// 셰이더에서 쓰는 것. x: 가장자리에서 얼마나 들어왔는지(0~1, 파이지 않은 데면 -1), y: 앞뒤 끝에서 떨어진 거리(키), z: 바다 밑 터널이면 1
const DUG_CHUNK = `
  uniform vec4 uDugA[${DIG.slots}], uDugN[${DIG.slots}], uDugW[${DIG.slots}];
  vec3 dugIn(vec3 p) {
    vec3 n = normalize(p);
    for (int i = 0; i < ${DIG.slots}; i++) {
      float wide = abs(uDugA[i].w);
      if (wide == 0.0) break; // 빈 칸부터는 볼 것이 없다.
      float side = abs(dot(n, uDugN[i].xyz)) * ${(0.4624 / BODY).toFixed(1)};
      if (side >= wide) continue;
      float ahead = atan(dot(n, uDugW[i].xyz), dot(n, uDugA[i].xyz)) * ${(0.4624 / BODY).toFixed(1)};
      if (ahead > uDugN[i].w && ahead < uDugW[i].w) return vec3(1.0 - side / wide, min(ahead - uDugN[i].w, uDugW[i].w - ahead), step(uDugA[i].w, 0.0));
    }
    return vec3(-1.0);
  }`;
const DUG_UNIFORMS = {}; // uDugA, uDugN, uDugW
// 파낸 자리가 달라졌으면 셰이더에도 알린다.
function tellDug() {
  for (let i = 0; i < DIG.slots; i += 1) {
    const cut = ditches[i];
    const [a, n, w] = ['uDugA', 'uDugN', 'uDugW'].map((name) => DUG_UNIFORMS[name].value[i]);
    if (!cut) {
      a.w = 0;
      continue;
    }
    a.set(...cut.lane.a.toArray(), cut.sunk ? -cut.half : cut.half);
    n.set(...cut.lane.n.toArray(), cut.from);
    w.set(...cut.lane.w.toArray(), cut.to);
  }
}
// 지구를 만들 때 부른다: 셰이더의 칸을 마련한다.
function dugUniforms() {
  ['uDugA', 'uDugN', 'uDugW'].forEach((name) => { DUG_UNIFORMS[name] = { value: Array.from({ length: DIG.slots }, () => new THREE.Vector4()) }; });
  return DUG_UNIFORMS;
}
// 실제로는 바다인 곳을 튼다. 나무를 다 심은 다음에 부른다. 물길을 트기 전의 땅에 나무를 심어야 물가가 비지 않는다.
function openNarrows() {
  NARROWS.forEach(({ half, a, b }) => {
    const lane = laneOf(direction(...a), direction(...b));
    ditches.push({ lane, half, from: 0, to: lane.length, natural: true });
  });
  tellDug();
}
// 물길을 따라 자리마다 한 번씩. gap: 사이의 거리
function alongLane(lane, gap, each, from = 0, to = lane.length) {
  const many = Math.max(Math.ceil((to - from) / gap), 1);
  for (let i = 0; i <= many; i += 1) each(lane.spot(new THREE.Vector3(), from + ((to - from) * i) / many), from + ((to - from) * i) / many, i);
}

/* ---------- 모형 ---------- */

// 네모난 면을 모아 모형 하나로 만든다. put(네 귀퉁이, 색, 앞면이 향할 쪽)
function buildSheet() {
  const [positions, colors, tint] = [[], [], new THREE.Color()];
  const [a, b] = [new THREE.Vector3(), new THREE.Vector3()];
  return {
    put(corners, color, facing) {
      tint.set(color);
      const [p, q, r, u] = corners;
      const flip = a.subVectors(q, p).cross(b.subVectors(r, p)).dot(facing) < 0;
      (flip ? [p, r, q, p, u, r] : [p, q, r, p, r, u]).forEach((v) => {
        positions.push(v.x, v.y, v.z);
        colors.push(tint.r, tint.g, tint.b);
      });
    },
    geometry() {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.computeVertexNormals();
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      return geometry;
    },
    empty: () => !positions.length,
  };
}
// 길의 s 자리에 모형을 세운다. 모형의 +X가 옆(t), +Z가 앞(s)이다. floor: 바닥의 높이
function standOn(kit, lane, s, t, floor, make) {
  const here = landmarkKit(THREE);
  make(here);
  const up = lane.spot(new THREE.Vector3(), s, t);
  const pose = new THREE.Matrix4().makeBasis(lane.n, up, new THREE.Vector3().crossVectors(lane.n, up)).scale(new THREE.Vector3(BODY, BODY, BODY)).setPosition(up.clone().multiplyScalar(floor));
  here.parts.forEach((part) => kit.parts.push(part.applyMatrix4(pose)));
}

// 다리 위에 솟은 것. half: 물길의 반너비, deckAt(x): 그 자리의 다리 높이
const BRIDGE_TOPS = {
  // 사장교. 탑은 오벨리스크를 닮았다(수에즈 운하의 살람 다리).
  cable(kit, half, deckAt) {
    const { wide } = SPAN_BRIDGE;
    const [x, z, top] = [half + 1, wide + 0.32, SPAN_BRIDGE.high + 8.4];
    [-1, 1].forEach((side) => {
      [-1, 1].forEach((edge) => {
        kit.tube(0.2, 0.42, top + 2, side * x, -2, edge * z, '#e6d9b8', 4, Math.PI / 4);
        kit.tube(0.005, 0.2, 0.55, side * x, top, edge * z, '#e8b94a', 4, Math.PI / 4);
        for (let i = 1; i <= 6; i += 1) [-1, 1].forEach((way) => {
          const at = side * x + way * i * 1.15;
          kit.beam([side * x, top - 0.3 - i * 0.42, edge * z], [at, deckAt(at) + 0.12, edge * (wide + 0.02)], 0.045, '#f3efe2');
        });
      });
      kit.box(0.3, 0.3, z * 2, side * x, deckAt(side * x) - 0.85, 0, '#d9caa4');
      kit.box(0.24, 0.24, z * 2, side * x, deckAt(side * x) + 3.4, 0, '#d9caa4');
    });
  },
  // 철로 엮은 아치(파나마 운하의 아메리카 대교)
  arch(kit, half, deckAt) {
    const { wide } = SPAN_BRIDGE;
    const [reach, z, steel] = [half + 5.4, wide + 0.12, '#7f8f8a'];
    const high = (x) => mix(deckAt(reach) - 0.5, SPAN_BRIDGE.high + 4.6, 1 - (x / reach) ** 2);
    const many = 16;
    const at = (i) => -reach + (reach * 2 * i) / many;
    [-1, 1].forEach((edge) => {
      for (let i = 0; i < many; i += 1) {
        const [a, b] = [at(i), at(i + 1)];
        kit.beam([a, high(a), edge * z], [b, high(b), edge * z], 0.22, steel);
        kit.beam([a, high(a) + 0.85, edge * z], [b, high(b) + 0.85, edge * z], 0.14, steel);
        kit.beam([a, high(a), edge * z], [b, high(b) + 0.85, edge * z], 0.08, steel);
        if (i && high(a) > deckAt(a) + 0.3) kit.beam([a, deckAt(a) + 0.1, edge * z], [a, high(a), edge * z], 0.06, '#93a39d');
      }
      [-1, 1].forEach((side) => kit.box(0.7, 3, 0.5, side * reach, deckAt(reach) - 3.2, edge * z, '#c9c6ba'));
    });
    for (let i = 3; i <= many - 3; i += 2) kit.beam([at(i), high(at(i)) + 0.85, -z], [at(i), high(at(i)) + 0.85, z], 0.12, steel);
  },
};
// 갑문: 물길 양옆에 접혀 있는 문짝과 그 위의 난간길, 신호등
function lockOf(kit, half) {
  [-1, 1].forEach((side) => {
    kit.box(0.24, 3.5, 2.3, side * (half - 0.16), -3.4, 0, '#4c5a62');
    for (let i = 0; i < 4; i += 1) kit.box(0.06, 0.1, 2.3, side * (half - 0.31), -3 + i * 0.8, 0, '#6a7a82');
    kit.box(0.5, 0.06, 2.4, side * (half - 0.12), 0.1, 0, '#c9c2ab');
    [-1.1, 0, 1.1].forEach((z) => kit.box(0.05, 0.42, 0.05, side * (half - 0.34), 0.16, z, '#e8e2d2'));
    kit.box(0.04, 0.04, 2.3, side * (half - 0.34), 0.54, 0, '#e8e2d2');
    kit.box(0.5, 1.5, 0.5, side * (half + 0.42), 0.05, 1.5, '#f1ece0');
    kit.box(0.66, 0.12, 0.66, side * (half + 0.42), 1.55, 1.5, '#b5533a');
    kit.box(0.2, 0.2, 0.52, side * (half + 0.42), 1.05, 1.5, LAMP);
  });
}

/* ---------- 만들기 ---------- */

// 돌려주는 것: { plan 지은 것을 보고 다시 판다(달라졌으면 참), dig(운하, 0~1) 파는 동안의 모습(더 팠으면 참), keeps 운하나 해저터널이 지나갈 자리에 걸리는지, shaftBy 길을 깔면 안 되는 해저터널의 자리인지, shafts 그 자리들, narrow 배가 좁게 지나갈 수 있는 데인지, laneBy(이름), openNow 뚫린 운하들 }
function buildCanals({ scene, mergeGeometries, paint, homes, nature, roads, heightAt }) {
  const SEA = RADIUS - EARTH_LOOK.sea;
  const still = new THREE.Matrix4();
  const list = Object.entries(CANALS).map(([id, look]) => {
    const lane = laneOf(direction(...look.a), direction(...look.b));
    return { id, look, lane, cut: { id, lane, half: look.half, from: 0, to: 0, bridge: 0 }, tier: null, shown: -1, meshes: {}, posts: [] };
  });
  // 해저터널: 두 문을 잇는 길. 바다 위는 그대로 두고 땅에 걸리는 데만 비워둔다.
  const straits = Object.entries(GRANDS).filter(([, { work }]) => work === 'sea').map(([id, { gates, soil }]) => ({ id, look: { tones: soil }, lane: laneOf(...gates.map((at) => direction(...at))), tier: null, meshes: {}, doors: [] }));
  const shafts = straits.flatMap(({ lane }) => {
    const spots = [];
    alongLane(lane, 1.6, (up, s) => { if (s > 0.8 && s < lane.length - 0.8 && heightAt(up)) spots.push(up); });
    return spots;
  });
  straits.forEach(({ lane }) => alongLane(lane, 1.5, (up) => nature.clear(up, (TUNNEL.wide + 0.9) * BODY), -3, lane.length + 3));
  // 지나갈 자리에는 처음부터 나무와 바위가 없다.
  ditches.forEach(({ lane, half }) => alongLane(lane, half, (up) => nature.clear(up, (half + 0.9) * BODY)));
  list.forEach(({ look, lane }) => {
    alongLane(lane, look.half, (up) => nature.clear(up, (look.half + DIG.keep) * BODY));
    for (let t = -look.half - SPAN_BRIDGE.ramp - 1; t < look.half + SPAN_BRIDGE.ramp + 2; t += 1.6) nature.clear(lane.spot(new THREE.Vector3(), look.bridge * lane.length, t), (SPAN_BRIDGE.wide + 1.1) * BODY);
  });

  function show(canal, name, geometry) {
    const old = canal.meshes[name];
    if (old) {
      scene.remove(old);
      old.geometry.dispose();
    }
    canal.meshes[name] = null;
    if (!geometry) return;
    const mesh = new THREE.InstancedMesh(geometry, paint, 1);
    mesh.setMatrixAt(0, still);
    Object.assign(mesh, { castShadow: true, receiveShadow: true });
    scene.add(mesh);
    canal.meshes[name] = mesh;
  }
  // 물가. 저절로 난 바다는 모래톱이 비스듬히 잠기고, 운하는 돌벽을 곧게 쌓고 그 위에 길을 깐다.
  function banksOf(cut, tones) {
    const sheet = buildSheet();
    const { lane, half, from, to, natural } = cut;
    const many = Math.max(Math.ceil((to - from) / DIG.step), 1);
    const sAt = (i) => from + ((to - from) * i) / many;
    // 물가의 땅 높이. 바다이거나 다른 물길과 만나는 데면 0
    const [spot, out] = [new THREE.Vector3(), new THREE.Vector3()];
    const landBy = (s, t) => {
      lane.spot(spot, s, t);
      return wetAt(spot) ? 0 : heightAt(spot);
    };
    const at = (s, t, high) => lane.spot(new THREE.Vector3(), s, t).multiplyScalar(high);
    [-1, 1].forEach((side) => {
      const edge = Array.from({ length: many + 1 }, (_, i) => landBy(sAt(i), side * (half + 0.04)));
      const inward = lane.n.clone().multiplyScalar(-side);
      for (let i = 0; i < many; i += 1) {
        const [s, next] = [sAt(i), sAt(i + 1)];
        if (!edge[i] || !edge[i + 1]) continue;
        lane.spot(out, (s + next) / 2);
        if (natural) {
          const foot = (k) => side * (half - 0.35 - 0.9 * scatter(k * 3.7 + side * 11 + half));
          put(sheet, i, [at(s, side * (half + 0.05), edge[i] + 0.02 * BODY), at(next, side * (half + 0.05), edge[i + 1] + 0.02 * BODY), at(next, foot(i + 1), SEA - 0.7 * BODY), at(s, foot(i), SEA - 0.7 * BODY)], ['#e8d3a0', '#dfc792'], out);
          continue;
        }
        // 돌벽 네 줄
        const low = SEA - 1.9 * BODY;
        for (let r = 0; r < 4; r += 1) {
          const [a, b] = [r / 4, (r + 1) / 4];
          sheet.put([at(s, side * half, mix(low, edge[i], a)), at(next, side * half, mix(low, edge[i + 1], a)), at(next, side * half, mix(low, edge[i + 1], b)), at(s, side * half, mix(low, edge[i], b))], r === 3 ? tones[2] : tones[(i + r) % 2], inward);
        }
        // 물가를 따라 깐 돌길. 땅보다 조금 높다.
        const far = [s, next].map((each, k) => Math.max(landBy(each, side * (half + DIG.bank)) || edge[i + k], edge[i + k] - 0.2 * BODY));
        const lift = 0.1 * BODY;
        sheet.put([at(s, side * (half - 0.06), edge[i] + lift), at(next, side * (half - 0.06), edge[i + 1] + lift), at(next, side * (half + DIG.bank), far[1] + lift), at(s, side * (half + DIG.bank), far[0] + lift)], tones[i % 2 ? 2 : 0], out);
        sheet.put([at(s, side * (half - 0.06), edge[i] + lift), at(next, side * (half - 0.06), edge[i + 1] + lift), at(next, side * (half - 0.06), edge[i + 1] - 0.05 * BODY), at(s, side * (half - 0.06), edge[i] - 0.05 * BODY)], tones[1], inward);
        sheet.put([at(s, side * (half + DIG.bank), far[0] + lift), at(next, side * (half + DIG.bank), far[1] + lift), at(next, side * (half + DIG.bank), far[1] - 0.3 * BODY), at(s, side * (half + DIG.bank), far[0] - 0.3 * BODY)], tones[1], inward.clone().negate());
      }
    });
    // 앞뒤 끝이 땅이면 흙을 비스듬히 남겨둔다.
    [[from, -1], [to, 1]].forEach(([s, way]) => {
      const facing = lane.way(new THREE.Vector3(), s).multiplyScalar(-way).addScaledVector(lane.spot(out, s), 0.4);
      for (let i = 0; i < 4; i += 1) {
        const [a, b] = [i / 2 - 1, (i + 1) / 2 - 1].map((k) => k * half);
        const [p, q] = [landBy(s + way * 0.05, a * 0.98), landBy(s + way * 0.05, b * 0.98)];
        if (!p || !q) continue;
        const foot = (t) => s - way * (1.6 + 0.9 * scatter(t * 7.1 + s));
        put(sheet, i, [at(s + way * 0.03, a, p + 0.02 * BODY), at(s + way * 0.03, b, q + 0.02 * BODY), at(foot(b), b, SEA - 0.7 * BODY), at(foot(a), a, SEA - 0.7 * BODY)], natural ? ['#e8d3a0', '#dfc792'] : ['#a98455', '#9b774b'], facing);
      }
    });
    return sheet.empty() ? null : sheet.geometry();
  }
  function put(sheet, i, corners, [a, b], facing) {
    sheet.put(corners, scatter(i * 5.3) > 0.5 ? a : b, facing);
  }
  // 물가의 등불과 말뚝, 갑문, 다리
  function topsOf({ look, lane, cut }) {
    const kit = landmarkKit(THREE);
    const { half } = look;
    const floor = (s, t) => heightAt(lane.spot(new THREE.Vector3(), s, t));
    const bridge = look.bridge * lane.length;
    alongLane(lane, 4.6, (_, s, i) => [-1, 1].forEach((side) => {
      const land = floor(s, side * (half + 0.4));
      if (!land || Math.abs(s - bridge) < SPAN_BRIDGE.wide + 0.8 || look.locks?.some((k) => Math.abs(k * lane.length - s) < 2.4)) return;
      standOn(kit, lane, s, side * (half + 0.4), land, (post) => {
        if (i % 2) {
          post.tube(0.09, 0.11, 0.26, 0, 0.08, 0, '#4a4f57', 8);
          post.tube(0.14, 0.14, 0.06, 0, 0.34, 0, '#4a4f57', 8);
          return;
        }
        post.tube(0.035, 0.05, 1.5, 0, 0.05, 0, '#3f4650', 7);
        post.box(0.2, 0.24, 0.2, 0, 1.5, 0, LAMP);
        post.tube(0.02, 0.18, 0.12, 0, 1.74, 0, '#3f4650', 7);
      });
    }));
    look.locks?.forEach((k) => {
      const land = floor(k * lane.length, half + 0.2) || floor(k * lane.length, -half - 0.2);
      if (land) standOn(kit, lane, k * lane.length, 0, land, (gate) => lockOf(gate, half));
    });
    // 다리: 오르막은 돌로 채우고 물 위로는 철판을 놓는다. 가운데로 차도와 기찻길이 함께 지난다.
    const sheet = buildSheet();
    const { wide, ramp } = SPAN_BRIDGE;
    const reach = half + ramp;
    const steps = Math.ceil((reach * 2) / 0.8);
    const tAt = (i) => -reach + (reach * 2 * i) / steps;
    const high = Array.from({ length: steps + 1 }, (_, i) => heightAt(lane.spot(new THREE.Vector3(), bridge, tAt(i))));
    const at = (s, t, up) => lane.spot(new THREE.Vector3(), bridge + s, t).multiplyScalar(up);
    const strips = [[-wide, -wide + 0.14, '#d9d2c0', 0.16], [-wide + 0.14, wide - 0.14, '#4f545c', 0.05], [wide - 0.14, wide, '#d9d2c0', 0.16], [-0.05, 0.05, '#e8c25a', 0.06], [-0.42, -0.36, '#aeb6bd', 0.075], [0.36, 0.42, '#aeb6bd', 0.075]];
    for (let i = 0; i < steps; i += 1) {
      const [t, next] = [tAt(i), tAt(i + 1)];
      const over = Math.abs((t + next) / 2) < half + 1.2; // 물 위인지
      const facing = lane.spot(new THREE.Vector3(), bridge, (t + next) / 2);
      strips.forEach(([a, b, color, lift]) => {
        if (color === '#e8c25a' && i % 2) return;
        sheet.put([at(a, t, high[i] + lift * BODY), at(b, t, high[i] + lift * BODY), at(b, next, high[i + 1] + lift * BODY), at(a, next, high[i + 1] + lift * BODY)], color, facing);
      });
      [-1, 1].forEach((side) => {
        const along = lane.way(new THREE.Vector3(), bridge).multiplyScalar(side);
        const low = [high[i], high[i + 1]].map((up, k) => up - (over ? 0.5 : bridgeRise(cut, tAt(i + k)) + 0.6) * BODY);
        sheet.put([at(side * wide, t, high[i] + 0.16 * BODY), at(side * wide, next, high[i + 1] + 0.16 * BODY), at(side * wide, next, low[1]), at(side * wide, t, low[0])], over ? '#8a9298' : look.tones[i % 2], along);
        // 난간
        sheet.put([at(side * (wide - 0.05), t, high[i] + 0.5 * BODY), at(side * (wide - 0.05), next, high[i + 1] + 0.5 * BODY), at(side * (wide - 0.05), next, high[i + 1] + 0.42 * BODY), at(side * (wide - 0.05), t, high[i] + 0.42 * BODY)], '#e8e2d2', along);
        sheet.put([at(side * (wide - 0.05), t, high[i] + 0.5 * BODY), at(side * (wide - 0.05), next, high[i + 1] + 0.5 * BODY), at(side * (wide - 0.05), next, high[i + 1] + 0.42 * BODY), at(side * (wide - 0.05), t, high[i] + 0.42 * BODY)], '#e8e2d2', along.clone().negate());
      });
      if (over) sheet.put([at(-wide, t, high[i] - 0.5 * BODY), at(wide, t, high[i] - 0.5 * BODY), at(wide, next, high[i + 1] - 0.5 * BODY), at(-wide, next, high[i + 1] - 0.5 * BODY)], '#6f777d', facing.clone().negate());
      if (i % 3 === 0) [-1, 1].forEach((side) => standOn(kit, lane, bridge + side * (wide - 0.05), t, high[i], (post) => post.box(0.05, 0.36, 0.05, 0, 0.12, 0, '#e8e2d2')));
    }
    const base = heightAt(lane.spot(new THREE.Vector3(), bridge, 0)) - SPAN_BRIDGE.high * BODY;
    const deckAt = (x) => (heightAt(lane.spot(new THREE.Vector3(), bridge, x)) - base) / BODY;
    standOn(kit, lane, bridge, 0, base, (top) => BRIDGE_TOPS[look.look](top, half, deckAt));
    return mergeGeometries([sheet.geometry(), ...kit.parts]);
  }
  // 파기 전에 줄지어 꽂아둔 깃발. 누가 꽂았는지, 어디로 이어지는지는 따라가 보면 안다.
  function flagsOf({ lane, look }, from) {
    const kit = landmarkKit(THREE);
    alongLane(lane, DIG.flag, (up, s, i) => {
      if (s < from + 1.5 || !heightAt(up) || wetAt(up)) return;
      standOn(kit, lane, s, 0, heightAt(up), (post) => {
        post.box(0.07, 1.5, 0.07, 0, -0.1, 0, '#a9763f');
        post.triangles([0.03, 1.36, 0, 0.03, 0.96, 0, 0.62, 1.16, 0.05, 0.03, 0.96, 0, 0.03, 1.36, 0, 0.62, 1.16, 0.05], i % 2 ? '#d8443a' : '#f3ead2');
        post.tube(0.16, 0.2, 0.08, 0, -0.02, 0, look.tones[0], 7);
      });
    });
    return kit.parts.length ? mergeGeometries(kit.parts) : null;
  }
  // 어디까지 팠는지를 정하고 벽을 다시 쌓는다.
  function digTo(canal, to) {
    const { cut, look, lane } = canal;
    const open = to > 0.5;
    const at = ditches.indexOf(cut);
    if (open && at < 0) ditches.push(cut);
    else if (!open && at >= 0) ditches.splice(at, 1);
    Object.assign(cut, { to, bridge: 0 }); // 물가는 다리가 없는 땅의 높이를 보고 쌓는다.
    tellDug();
    show(canal, 'banks', open ? banksOf(cut, look.tones) : null);
    if (to >= lane.length) cut.bridge = look.bridge * lane.length;
    canal.shown = to;
  }
  // 다 지은 해저터널의 두 문. 저장하지 않고, 지은 것을 보고 그때그때 놓는다.
  function gatesOf({ id, lane, doors }, open) {
    if (!open) doors.splice(0).forEach(homes.remove);
    else if (!doors.length) doors.push(...[0, 1].map((end) => homes.add({ kind: 'tunnel', sea: id, no: `${id} ${end + 1}`, to: `${id} ${2 - end}`, up: (end ? lane.b : lane.a).clone(), way: lane.way(new THREE.Vector3(), end ? lane.length : 0).multiplyScalar(end ? 1 : -1), home: ['영국', '프랑스', '일본', '일본'][(id === 'seikan') * 2 + end], built: 1 })));
  }
  const itemOf = (id) => homes.list.find(({ kind, mine, built }) => kind === id && mine && built === 1);
  let counted = -1;
  function plan() {
    if (counted === homes.news()) return false;
    counted = homes.news();
    let changed = false;
    list.forEach((canal) => {
      const { id, look, lane, cut } = canal;
      const item = itemOf(id);
      const tier = item ? item.tier || 0 : -1;
      if (canal.tier === tier && canal.shown === (look.digs[tier] || 0) * lane.length) return;
      canal.tier = tier;
      changed = true;
      digTo(canal, (look.digs[tier] || 0) * lane.length);
      const whole = Boolean(cut.bridge);
      show(canal, 'tops', whole ? topsOf(canal) : null);
      show(canal, 'flags', whole ? null : flagsOf(canal, cut.to));
      canal.posts.forEach(nature.unblock);
      canal.posts = [];
      if (!whole) return;
      // 다리의 오르막 옆으로는 드나들지 못한다.
      for (let t = look.half + 0.3; t < look.half + SPAN_BRIDGE.ramp; t += 0.62) {
        if (bridgeRise(cut, t) > 0.35) [-1, 1].forEach((side) => [-1, 1].forEach((edge) => canal.posts.push(nature.block(lane.spot(new THREE.Vector3(), cut.bridge + edge * (SPAN_BRIDGE.wide + 0.12), side * t), 0.34 * BODY))));
      }
    });
    straits.forEach((strait) => {
      const item = itemOf(strait.id);
      const tier = item ? item.tier || 0 : -1;
      if (strait.tier === tier) return;
      strait.tier = tier;
      changed = true;
      const open = tier >= GRANDS[strait.id].stages.length;
      gatesOf(strait, open);
      show(strait, 'flags', open ? null : flagsOf(strait, -1.6));
    });
    if (!changed) return false;
    roads.tie(list.filter(({ cut }) => cut.bridge).map(({ lane, cut, look }) => {
      const reach = look.half + SPAN_BRIDGE.ramp + 0.8;
      const many = Math.ceil(reach * 2);
      return Array.from({ length: many + 1 }, (_, i) => lane.spot(new THREE.Vector3(), cut.bridge, -reach + (reach * 2 * i) / many));
    }), 'bridge');
    return true;
  }
  // 저절로 난 바다의 모래톱
  ditches.filter(({ natural }) => natural).forEach((cut) => show({ meshes: {} }, 'banks', banksOf(cut)));
  return {
    plan,
    // 파는 동안 물길이 앞으로 나아가는 모습. k: 0~1
    dig(id, k) {
      const canal = list.find((each) => each.id === id);
      const { look: { digs }, lane, tier } = canal;
      const to = Math.min(mix(digs[tier], digs[tier + 1], k) * lane.length, lane.length - 0.4);
      counted = -1; // 그만두면 plan이 되돌린다.
      if (to >= canal.shown && to - canal.shown <= 0.8) return false;
      digTo(canal, to);
      return true;
    },
    // 운하가 지나갈 자리에 걸리는지. 걸리면 그 운하의 이름
    keeps: (up, far) => list.find(({ lane, look }) => {
      const { s, t } = lane.local(up);
      if (s < -2 - far || s > lane.length + 2 + far) return false;
      return Math.abs(t) < look.half + DIG.keep + far || (Math.abs(s - look.bridge * lane.length) < SPAN_BRIDGE.wide + 0.9 + far && Math.abs(t) < look.half + SPAN_BRIDGE.ramp + 2.5 + far);
    })?.id || straits.find(({ lane }) => {
      const { s, t } = lane.local(up);
      return s > -3 - far && s < lane.length + 3 + far && Math.abs(t) < TUNNEL.wide + 0.4 + far;
    })?.id,
    shaftBy: (up, far) => straits.find(({ lane }) => {
      const { s, t } = lane.local(up);
      return s > 0.3 && s < lane.length - 0.3 && Math.abs(t) < TUNNEL.wide + 0.2 + far;
    })?.id,
    shafts,
    // 물길 안이나 어귀인지. 큰 배도 좁게 지나간다.
    narrow(up) {
      const met = dugAt(up, 1.2, DIG.mouth);
      return Boolean(met && !met.cut.sunk);
    },
    openNow: () => list.filter(({ cut }) => cut.bridge).map(({ id }) => id),
    laneBy: (id) => [...list, ...straits].find((each) => each.id === id).lane,
  };
}
