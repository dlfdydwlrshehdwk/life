// 뜻밖의 일: 떠돌이 상인이 오는 때와 자리, 낡은 지도의 붉은 X, 태풍에 뜯긴 지붕, 밤에만 나타나는 그믐회
// 언제 무엇이 찾아오는지와 그 모습은 여기서 정하고, 말을 걸었을 때 하는 일은 life.js가 맡는다. 상인의 모습과 파는 것, 보물이 묻힌 곳은 peddlers.js에 있다.
// 저장하는 것은 game.chance 한 칸이다(freshChance). 뜯긴 지붕은 건물의 torn(뜯긴 때)과 glad(고쳐줘서 고마워하는 마지막 달)에 적는다.

// 여기 숫자를 바꾸면 느낌이 달라진다. 거리는 사람 키의 몇 배, 때는 달이다.
const CHANCE = {
  first: [4, 7], // 태어나서 첫 상인이 오기까지
  next: [7, 12], // 상인이 떠난 다음 또 오기까지
  stay: 3, // 상인이 머무는 때
  far: [8, 14], // 나에게서 이만큼 떨어진 데에 좌판을 편다.
  hoard: 90, // 이만큼 가까이 가야 지도의 X 표시가 보인다.
  cairn: 50, // 이만큼 가까이 가야 지도를 끼워둔 돌탑이 보인다.
  dig: { seconds: 3.6, months: 0.4 }, // 땅을 파는 데 드는 시간(초와 달)
  wide: 60, // 폭풍이 칠 때 나에게서 이만큼 안의 집이 뜯긴다.
  gust: 5, // 폭풍이 이만큼(초) 이어지면 지붕이 뜯긴다.
  calm: 10, // 한 번 뜯기고 나면 적어도 이만큼 쉰다.
  torn: [0.25, 3], // 둘레의 집 가운데 [얼마나, 많아야 몇 채] 뜯기는지
  least: 3, // 집이 이만큼은 있어야 뜯긴다.
  fence: 7, // 담장이 이만큼 가까우면 바람을 막아준다.
  heal: 6, // 그냥 두면 이만큼 뒤에 이웃이 스스로 고친다.
  mend: { needs: { wood: 8 }, seconds: 3.4, months: 0.3 }, // 내가 고칠 때
  slack: 0.5, // 지붕이 뜯긴 집의 이웃은 이만큼만 모은다.
  thanks: [5, 0.5], // 고쳐주면 [몇 달 동안, 얼마나 더] 모으는지
};
// 그믐회. 우리 게임에만 있는 비밀 조직이다. 부탁을 들어주면 크게 벌지만 이웃들이 수군거려 일이 더뎌지고, 거절하면 창고가 조금 빈다.
const MOON = {
  first: 24, // 태어나서 이만큼은 지나야 나타난다.
  folks: 2, // 이웃이 이만큼은 살아야 나타난다.
  next: [7, 12], // 한 번 만난 다음 또 오기까지
  near: 45, // 내 마을에서 이만큼 안에 있을 때만 나타난다.
  far: [6, 10], // 나에게서 이만큼 떨어진 데에 선다.
  pay: 4, // 가져다준 것을 제값의 몇 배로 쳐 주는지
  hush: [4, 0.85], // 들어주면 [몇 달 동안, 모으는 양이 몇 배]
  theft: [1.5, 3], // 거절하면 이만큼 뒤에 창고를 턴다.
  loot: [0.15, 20], // 창고에서 가장 많은 것을 [얼마나, 많아야 몇 개] 가져가는지
  trail: [20, 28], // 발자국이 이만큼 이어진다.
  keep: 5, // 떨어뜨린 자루가 이만큼은 그 자리에 있다.
  tip: 45, // 자루에 같이 들어 있는 돈
  no: 3, // 이만큼 거절하면 다른 동네로 떠난다.
  prize: 3000, // 달을 훔치면 받는 돈
  away: 36, // 훔친 달이 돌아오기까지
  dim: [18, 0.9], // 달을 훔치면 이웃들이 [몇 달 동안, 몇 배로] 모으는지
  bless: 0.1, // 달을 지키면 평생 이만큼 더 모은다.
};
// 그믐회의 이야기. needs: 가져다줄 것, text: 부탁하는 말, yes: 들어줬을 때, no: 거절했을 때
const MOON_TALE = [
  { name: '검은 두건', needs: { cloth: 15 }, text: '쉿, 놀라지 마세요. 우리는 달 없는 밤에만 모이는 그믐회예요. 까만 두건을 지을 옷감이 모자라요. 값은 네 배로 치를게요. 대신 아무것도 묻지 말기', yes: '사람 볼 줄 안다니까요. 오늘 우리는 만난 적이 없는 거예요', no: '알겠어요. 창고 문은 잘 잠그고 주무세요. 농담이에요. 아마도요' },
  { name: '아주 긴 사다리', needs: { wood: 120 }, text: '사다리를 만들고 있어요. 지붕에 올라가냐고요? 조금 더 높아요. 구름보다 조금 더요', yes: '이걸 다 이으면 산꼭대기에 세워도 한참 남아요. 어디에 거는지는 비밀이에요', no: '나무야 어디든 있죠. 어디든요. 이를테면 창고라든가' },
  { name: '은실 그물', needs: { silver: 12 }, text: '그물을 짤 은이 필요해요. 물고기요? 아니요. 훨씬 크고 둥글고, 빛나는 거예요', yes: '코가 촘촘해야 빛이 안 새거든요. 이제 다 됐어요. 다음 그믐에 전부 말해줄게요', no: '하는 수 없죠. 그물코가 성글면 빛이 새는데, 그건 우리 사정이고요' },
  { name: '그믐밤', text: `이제 말할 때가 됐네요. 우리는 달을 훔칠 거예요. 저렇게 큰 게 밤마다 혼자 있는데 아무도 안 지키잖아요. 함께할래요? 3,000${COIN}은 먼저 드리죠`, yes: '좋아요. 숨 참으세요. 달은 겁이 많거든요', no: '한참 말이 없더니 두건을 벗고 웃네요. 하긴, 같이 보는 게 더 낫겠어요. 사다리는 별 볼 때 쓰죠, 뭐' },
];
const LANTERN_ICON = '<path d="M9 8h10l2 12-3 4h-8l-3-4z" fill="#33354a"/><path d="M11 10h6l1 9h-8z" fill="#ffc23a"/><path d="M10 8c0-6 8-6 8 0" fill="none" stroke="#c9ccd6" stroke-width="2"/>';
const ROOF_ICON = '<path d="M3 15 14 5l11 10-2 2-9-8-9 8z" fill="#b8623a"/><path d="M7 15v9h14v-9l-7-6z" fill="#e6d3a4"/><path d="m15 5 2 5-3 1 3 5" fill="none" stroke="#2a211b" stroke-width="2"/>';

const between = ([low, high]) => low + (high - low) * Math.random();
// ped: 지금 와 있는 상인 { until 떠날 때, up, way, land 나라, goods, want, map 파는 것(packOf) }, next: 다음 상인이 올 때, peds: 이제까지 만난 상인의 수
// maps: 주운 지도 { 보물의 이름: 0 아직, 1 찾음 }, blown: 마지막으로 지붕이 뜯긴 때
// moon: 그믐회 { at 다음에 올 때, step 몇째 장인지, no 거절한 횟수, met 만난 적이 있는지, told 등불이 왔다고 알려준 장, hush와 dim 일이 더딘 마지막 달, theft 창고를 털 때(0이면 안 턴다), loot 떨어뜨린 자루 { item, n, up, from 털린 창고의 자리, until }, end 어떻게 끝났는지(''이면 아직, 'steal' 훔침, 'keep' 지킴, 'left' 떠남), back 달이 돌아올 때 }
const freshChance = () => ({
  ped: null, next: between(CHANCE.first), peds: 0, maps: {}, blown: -99,
  moon: { at: MOON.first, step: 0, no: 0, met: false, told: -1, hush: 0, dim: 0, theft: 0, loot: null, end: '', back: 0 },
});
// 그믐회 때문에 이웃들이 모으는 양이 몇 배인지. town.js의 rateOf가 곱한다.
const hushOf = ({ moon }, months) => (moon.hush > months ? MOON.hush[1] : 1) * (moon.dim > months ? MOON.dim[1] : 1);
// 태풍에 지붕이 뜯길 만한 집. 돌과 타일로 지은 집, 땅속의 집, 아파트는 끄떡없다.
const isFrail = ({ kind, tier = 0 }) => RECIPES[kind]?.group === 'home' && !['stone', 'dugout', 'haveli', 'madrasa'].includes(kind) && tier < 3;

/* ---------- 모형. 사람 키가 1, 바닥이 원점 ---------- */

// 낡은 지도를 끼워둔 돌탑. 비탈에 서도 밑이 뜨지 않게 땅속까지 묻는다.
HOME_MODELS.cairn = (kit) => {
  kit.tube(0.42, 0.5, 1.4, 0, -1.4, 0, '#8d8f8f', 6);
  cairnOf(kit, 1);
  kit.beam([-0.16, 0.5, -0.06], [-0.3, 1.5, -0.1], 0.034, '#8a6a4c');
  // 막대에 묶은 붉은 천
  [[0, '#c8323c'], [1, '#e04a4a'], [2, '#c8323c']].forEach(([i, color]) => kit.within([-0.28 + i * 0.13, 1.34 - i * 0.05, -0.1 - 0.05 * (i % 2)], 0.35 * (i % 2 ? 1 : -1), 1, () => kit.box(0.15, 0.2 - i * 0.045, 0.02, 0.07, 0, 0, color)));
  kit.within([0.02, 0.5, 0.2], -0.2, 1.7, () => WARES.scroll(kit));
};
// 낡은 지도가 가리키는 자리: 붉은 X와 파헤치기 좋은 흙더미
HOME_MODELS.xmark = (kit) => {
  kit.add(new THREE.SphereGeometry(0.62, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.2, 1), (x, y, z) => ((Math.floor(x * 7) + Math.floor(z * 7)) % 2 ? '#8a6a48' : '#7c5d3e'), 0, 0, 0);
  [0.785, -0.785].forEach((turn, i) => kit.within([0, 0.115 + i * 0.012, 0], turn, 1, () => kit.box(0.17, 0.05, 1.02, 0, 0, 0, '#d0312d')));
  [[0.72, 0.2, 0.09], [-0.66, 0.34, 0.07], [0.1, -0.74, 0.1], [-0.5, -0.55, 0.06]].forEach(([x, z, r]) => kit.add(new THREE.DodecahedronGeometry(r), '#a8a59c', x, r * 0.6, z));
};
// 파낸 다음: 구덩이와 열린 궤짝
HOME_MODELS.hoard = (kit) => {
  kit.add(new THREE.TorusGeometry(0.52, 0.15, 6, 18).rotateX(Math.PI / 2).scale(1, 0.75, 1), '#7c5d3e', 0, 0.03, 0);
  kit.tube(0.42, 0.42, 0.02, 0, 0, 0, '#3f2d1f', 16);
  kit.within([0, 0.05, 0], 0.18, 1, () => {
    WARES.box(kit, '#7a4a2a', '#d8a23a', 0.56, 0.26, 0.36);
    kit.box(0.5, 0.02, 0.3, 0, 0.25, 0, '#e8b84a');
    kit.add(new THREE.BoxGeometry(0.58, 0.1, 0.38).translate(0, 0.05, 0.19).rotateX(-1.9), '#7a4a2a', 0, 0.28, -0.18);
    for (let i = 0; i < 16; i += 1) kit.ball(0.045 + 0.02 * scatter(i), (scatter(i + 0.3) - 0.5) * 0.42, 0.28 + 0.07 * scatter(i + 0.6), (scatter(i + 0.9) - 0.5) * 0.24, ['#f0c65c', '#e8b84a', '#e6ebee', '#d0314a', '#4fae8a'][i % 5], 6);
  });
  for (let i = 0; i < 9; i += 1) kit.tube(0.04, 0.04, 0.014, Math.sin(i * 2.4) * (0.5 + 0.2 * scatter(i)), 0.1, Math.cos(i * 2.4) * (0.5 + 0.2 * scatter(i)), '#f0c65c', 8);
};
// 그믐회가 떨어뜨리고 간 자루
HOME_MODELS.sack = (kit) => {
  WARES.sack(kit, '#2b2e44', 0.24);
  kit.within([0.3, 0, 0.16], 0.4, 1, () => WARES.sack(kit, '#3a3e58', 0.15));
  for (let i = 0; i < 6; i += 1) kit.tube(0.04, 0.04, 0.014, -0.2 - 0.09 * (i % 3), 0.004, 0.24 + 0.1 * Math.floor(i / 3), '#e6ebee', 8);
};
Object.assign(HOME_SIZE, {
  cairn: { size: 0.5, tall: 1.5, rank: 5, still: true, block: 0 },
  xmark: { size: 0.8, tall: 0.3, rank: 5, still: true, block: 0 },
  hoard: { size: 0.8, tall: 0.6, rank: 5, still: true, slim: 0.6 },
  sack: { size: 0.5, tall: 0.6, rank: 5, still: true, slim: 0.6 },
});
// 등불을 든 그믐회 사람. 두건 속은 얼굴 대신 어둠과 웃는 눈뿐이다.
const moonerParts = () => folkParts('', {
  wear: { coat: '#24273c', skirt: '#1c1e30', trim: '#8f97b8', skin: '#1a1b28', wide: 1.15 },
  arms: 'front',
  cap(kit) {
    kit.add(new THREE.SphereGeometry(0.205, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.62).rotateX(-0.5), '#24273c', 0, 0.83, -0.02);
    kit.add(new THREE.ConeGeometry(0.1, 0.2, 9).rotateX(-0.7), '#24273c', 0, 1.02, -0.12);
    [-1, 1].forEach((side) => kit.add(new THREE.TorusGeometry(0.026, 0.009, 4, 8, Math.PI), LAMP, side * 0.06, 0.825, 0.165));
    kit.tube(0.15, 0.235, 0.24, 0, 0.46, -0.01, '#24273c', 11);
    // 가슴에 단 그믐달
    kit.add(new THREE.TorusGeometry(0.045, 0.014, 5, 10, 4).rotateZ(-2), '#e6ebee', 0, 0.6, 0.2);
  },
  held(kit) {
    kit.beam([0.09, 0.55, 0.26], [0.13, 0.62, 0.46], 0.02, '#5f4a38');
    kit.within([0.13, 0.36, 0.46], 0, 1, () => {
      kit.tube(0.06, 0.07, 0.03, 0, 0, 0, '#33354a', 7);
      kit.tube(0.05, 0.05, 0.13, 0, 0.03, 0, LAMP, 7);
      kit.tube(0.014, 0.075, 0.06, 0, 0.16, 0, '#33354a', 7);
      kit.beam([0, 0.21, 0], [0, 0.27, 0], 0.014, '#33354a');
    });
  },
});
// 달까지 거는 긴 사다리. 높이는 1이고 쓸 때 늘린다.
function ladderParts() {
  const kit = landmarkKit(THREE);
  [-1, 1].forEach((side) => kit.beam([side * 0.28, 0, 0], [side * 0.2, 1, 0], 0.05, '#a9763f'));
  for (let i = 1; i < 34; i += 1) kit.box(0.5 - 0.004 * i, 0.002, 0.05, 0, i / 34, 0, '#c9965a');
  return kit.parts;
}
// 한 걸음의 발자국 둘
function stepParts() {
  const kit = landmarkKit(THREE);
  [-1, 1].forEach((side) => {
    kit.box(0.085, 0.014, 0.16, side * 0.1, 0, side * 0.17, '#262234');
    kit.box(0.07, 0.014, 0.06, side * 0.1, 0, side * 0.17 - 0.13, '#262234');
  });
  return kit.parts;
}
// 뜯긴 지붕: 집의 모형을 위에서 내려다보고, 앞쪽 지붕의 고른 데에 구멍과 드러난 서까래, 들린 조각을 얹는다. 집 앞에는 떨어진 조각이 있다. 얹을 데가 없으면 null
function ripParts(geometry) {
  const { position, color } = geometry.attributes;
  const read = (i) => [position.getX(i), position.getY(i), position.getZ(i)];
  let [high, front] = [0, 0];
  for (let i = 0; i < position.count; i += 1) {
    high = Math.max(high, position.getY(i));
    if (position.getY(i) < 0.5) front = Math.max(front, position.getZ(i));
  }
  const faces = [];
  for (let i = 0; i < position.count; i += 3) {
    const [a, b, c] = [read(i), read(i + 1), read(i + 2)];
    const area = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
    if (area < -1e-5 && Math.max(a[1], b[1], c[1]) > high * 0.42) faces.push({ a, b, c, area, i });
  }
  // 위에서 본 (x, z)에서 가장 높은 면
  const topAt = (x, z) => {
    let best = null;
    faces.forEach(({ a, b, c, area, i }) => {
      const u = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / area;
      const v = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / area;
      if (u < 0 || v < 0 || u + v > 1) return;
      const y = a[1] + u * (b[1] - a[1]) + v * (c[1] - a[1]);
      if (!best || y > best.y) best = { y, i };
    });
    return best;
  };
  const [w, d] = [0.36, 0.27];
  let spot = null;
  for (let x = -1.2; x <= 1.2; x += 0.12) {
    for (let z = -1; z <= 1.2; z += 0.12) {
      const middle = topAt(x, z);
      if (!middle || middle.y < high * 0.5) continue;
      const pairs = [[w, 0], [0, d], [w, d], [w, -d]].map(([dx, dz]) => [topAt(x + dx, z + dz), topAt(x - dx, z - dz)]);
      if (pairs.flat().some((each) => !each)) continue;
      const bent = Math.max(...pairs.map(([p, q]) => Math.abs((p.y + q.y) / 2 - middle.y)));
      if (bent > 0.09) continue;
      const score = bent * 5 + Math.abs(Math.abs(x) - 0.3) * 0.3 - z * 0.4;
      if (!spot || score < spot.score) spot = { x, z, i: middle.i, score };
    }
  }
  if (!spot) return null;
  const { x, z, i } = spot;
  const tone = new THREE.Color(color.getX(i), color.getY(i), color.getZ(i));
  const kit = landmarkKit(THREE);
  const lay = (px, pz, up) => [px, topAt(px, pz).y + up, pz];
  // 가장자리가 들쭉날쭉한 구멍
  const [cols, rows] = [8, 6];
  const dark = [];
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      const [u, v] = [((c + 0.5) / cols) * 2 - 1, ((r + 0.5) / rows) * 2 - 1];
      if (u * u + v * v > 0.95 + 0.5 * (scatter(c * 7 + r * 3) - 0.5)) continue;
      const corner = (p, q) => lay(x + (((c + p) / cols) * 2 - 1) * w, z + (((r + q) / rows) * 2 - 1) * d, 0.014);
      const [one, two, three, four] = [corner(0, 0), corner(0, 1), corner(1, 1), corner(1, 0)];
      dark.push(...one, ...two, ...three, ...one, ...three, ...four);
    }
  }
  const hole = new THREE.BufferGeometry();
  hole.setAttribute('position', new THREE.Float32BufferAttribute(dark, 3));
  kit.add(hole, '#231b17');
  [-0.2, 0, 0.2].forEach((dx) => kit.beam(lay(x + dx, z - d * 0.94, 0.02), lay(x + dx, z + d * 0.94, 0.02), 0.032, '#c9a06a'));
  kit.beam(lay(x - w * 0.86, z + 0.03, 0.045), lay(x + w * 0.8, z - 0.02, 0.045), 0.026, '#a9763f');
  // 들려서 덜렁거리는 조각들과 집 앞에 떨어진 조각들
  const shard = (at, [rx, ry, rz], size, k) => kit.add(new THREE.BoxGeometry(size, 0.028, size * 0.72).rotateX(rx).rotateZ(rz).rotateY(ry), tone.clone().multiplyScalar(k), ...at);
  shard(lay(x + w * 0.9, z + 0.04, 0.09), [0.2, 0.3, 0.75], 0.24, 1.06);
  shard(lay(x - w * 0.86, z - 0.08, 0.08), [-0.3, -0.4, -0.7], 0.22, 0.92);
  shard(lay(x + 0.04, z + d * 0.94, 0.07), [0.85, 0.15, 0.1], 0.23, 1);
  [[0.34, 0.3, 0.4, 0.26], [-0.12, 0.46, -0.5, 0.2], [0.72, 0.56, 1.2, 0.17]].forEach(([dx, dz, turn, size], n) => shard([x + dx, 0.03, front + dz], [0.06, turn, 0.05], size, 0.9 + 0.08 * n));
  kit.beam([x - 0.5, 0.03, front + 0.34], [x - 0.2, 0.03, front + 0.62], 0.04, '#c9a06a');
  return kit.parts;
}

/* ---------- 찾아오는 일 ---------- */

// fits(자리, 반지름): 비어 있는 평평한 땅인지, landAt(자리): 어느 나라인지, depots(): 내 창고들 [{ up, things }], folks(): 이웃의 수, moon: 하늘의 달(daylight.js), pack(나라): 상인이 가져온 것(packOf), ledge(산의 이름): 그 산 꼭대기 곁의 돌탑 세울 자리
// 부르는 때: onCome(상인), onLight(처음 온 장인지) 등불이 나타났을 때, onBlow(집들) 지붕이 뜯겼을 때, onTheft(자루) 창고를 털렸을 때, onBack() 달이 돌아왔을 때
function buildChance({ scene, mergeGeometries, homes, heightAt, game, fits, landAt, ledge, depots, folks, moon, pack, still, onCome, onLight, onBlow, onTheft, onBack }) {
  const gap = (a, b) => (a.distanceTo(b) * RADIUS) / BODY;
  const vecOf = (list) => new THREE.Vector3().fromArray(list);
  const kept = new Map(); // 한 번 만든 사람과 물건의 모양
  const shapeOnce = (name, make) => {
    if (!kept.has(name)) kept.set(name, mergeGeometries(make()));
    return kept.get(name);
  };
  const meshOf = (geometry, shade = true) => {
    // 건물의 칠(homes.paint)은 여럿을 한 번에 그리는 메시에만 맞아서, 하나짜리로 만든다.
    const mesh = new THREE.InstancedMesh(geometry, homes.paint, 1);
    mesh.setMatrixAt(0, new THREE.Matrix4());
    Object.assign(mesh, { castShadow: shade, visible: false, matrixAutoUpdate: false });
    scene.add(mesh);
    return mesh;
  };
  const [side, spot, size] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const [turned, base] = [new THREE.Matrix4(), new THREE.Matrix4()];
  // up에 서서 way를 보는 것의 자리. [x, y, z]만큼 비키고 turn만큼 돌고 lean만큼 기운다.
  function pose(mesh, up, way, [x, y, z], turn, lean, grow = 1, tall = grow) {
    side.crossVectors(up, way).normalize();
    spot.copy(up).addScaledVector(side, (x * BODY) / RADIUS).addScaledVector(way, (z * BODY) / RADIUS).normalize();
    const high = heightAt(spot) || heightAt(up);
    base.makeBasis(side, up, way).setPosition(spot.multiplyScalar(high + y * BODY));
    turned.makeRotationFromEuler(new THREE.Euler(lean, turn, 0, 'YXZ')).scale(size.set(Math.max(grow, 0.001), Math.max(tall, 0.001), Math.max(grow, 0.001)).multiplyScalar(BODY));
    mesh.matrix.multiplyMatrices(base, turned);
    mesh.matrixWorldNeedsUpdate = true;
  }
  // way를 보고 선 것이 at을 바라보려면 얼마나 돌아야 하는지
  function turnTo(up, way, at) {
    side.crossVectors(up, way).normalize();
    spot.subVectors(at, up);
    return Math.atan2(spot.dot(side), spot.dot(way));
  }
  const faceTo = (up, at) => {
    const way = new THREE.Vector3().subVectors(at, up);
    return way.addScaledVector(up, -way.dot(up)).normalize();
  };
  // up에서 [가까이, 멀리] 사이의 빈 자리. 없으면 null
  function roomBy(up, range, room) {
    const north = new THREE.Vector3(0, 1, 0.01).addScaledVector(up, -up.y).normalize();
    for (let i = 0; i < 26; i += 1) {
      const at = up.clone().addScaledVector(side.copy(north).applyAxisAngle(up, Math.random() * Math.PI * 2), (between(range) * BODY) / RADIUS).normalize();
      if (fits(at, room)) return at;
    }
    return null;
  }

  /* 세워두는 것: 좌판, 돌탑, X 표시, 궤짝, 자루. 내 것이 아니라서 저장되지 않는다. */
  const props = {}; // 이름마다 { item, key, show 솟아오른 정도(0~1), leaving }
  // want: { key 달라지면 새로 세운다, kind, up, way, home }, 없으면 치운다.
  function prop(name, want) {
    const now = props[name];
    if (now) {
      now.leaving = !want || want.key !== now.key;
      return;
    }
    if (!want) return;
    const { key, kind, up, way, home = '' } = want;
    props[name] = { key, show: 0, leaving: false, item: homes.add({ kind, up: up.clone(), way: way.clone(), home, built: 0.01 }) };
  }
  function dropProp(name) {
    if (!props[name]) return;
    homes.remove(props[name].item);
    delete props[name];
  }
  function growProps(seconds) {
    Object.entries(props).forEach(([name, each]) => {
      const goal = each.leaving ? 0 : 1;
      if (each.show === goal && goal) return;
      each.show = still ? goal : Math.min(Math.max(each.show + (goal ? 1 : -1) * seconds * 1.6, 0), 1);
      if (!each.show && !goal) dropProp(name);
      else homes.build(each.item, each.show < 1 ? Math.max(ease(0, 1, each.show), 0.01) : 1);
    });
  }

  /* 떠돌이 상인 */
  let stall = null; // { up, way } 지금 좌판의 자리
  function mindPeddler({ up, months, free }) {
    const state = game.chance;
    if (!PEDDLE.on) state.ped = null;
    if (state.ped && months > state.ped.until && !(stall && gap(stall.up, up) < 4)) {
      state.ped = null;
      state.next = months + between(CHANCE.next);
    }
    if (PEDDLE.on && !state.ped && months > state.next && free) {
      const at = roomBy(up, CHANCE.far, 2);
      if (at) {
        const land = landAt(at) || '';
        state.ped = { until: months + CHANCE.stay, up: at.toArray(), way: faceTo(at, up).toArray(), land, ...pack(land) };
        state.peds += 1;
        onCome(state.ped);
      }
    }
    const { ped } = state;
    if (!ped) stall = null;
    else if (stall?.ped !== ped) {
      stall = { ped, up: vecOf(ped.up), way: vecOf(ped.way), land: peddlerIn(ped.land) };
      stall.stand = spotBy(new THREE.Vector3(), stall, [0, 1.75]);
    }
    prop('stall', stall && { key: `${ped.until}`, kind: 'peddler', up: stall.up, way: stall.way, home: stall.land });
  }

  /* 보물 지도 */
  const mapsNow = () => Object.keys(game.chance.maps).filter((id) => game.chance.maps[id] === 0); // 주웠지만 아직 못 찾은 지도들
  const lostNow = () => Object.keys(HOARDS).filter((id) => !(id in game.chance.maps)); // 아직 못 주운 지도들
  const places = {}; // 보물마다 { chest 정말로 묻힌 자리, cairn 지도를 끼워둔 자리 } 저마다 { up, way }
  // 적힌 자리가 비탈이거나 무엇이 서 있으면 바로 곁의 빈 땅이다.
  function placeBy(id, name) {
    places[id] ||= {};
    if (!places[id][name]) {
      const at = name === 'chest' ? HOARDS[id].at : HOARDS[id].map;
      let up = typeof at === 'string' ? ledge(at) : direction(...at);
      const middle = up;
      const north = new THREE.Vector3(0, 1, 0.01).addScaledVector(middle, -middle.y).normalize();
      if (typeof at !== 'string') for (let i = 0; i < 160 && !fits(up, 1); i += 1) up = middle.clone().addScaledVector(side.copy(north).applyAxisAngle(middle, i * 2.4), (0.75 * Math.sqrt(i) * BODY) / RADIUS).normalize();
      places[id][name] = { up, way: north.clone().negate().addScaledVector(up, north.dot(up)).normalize() };
    }
    return places[id][name];
  }
  const hoardAt = (id) => placeBy(id, 'chest');
  const cairnAt = (id) => placeBy(id, 'cairn');
  // ids 가운데 up에서 가장 가까운 것. 하나도 없으면 ''
  const nearestOf = (ids, placeOf, up) => ids.map((id) => [id, gap(placeOf(id).up, up)]).sort((a, b) => a[1] - b[1])[0]?.[0] || '';
  let chest = null; // 방금 파낸 궤짝의 자리. 멀어지면 사라진다.
  function mindHoard({ up }) {
    [['mark', 'xmark', mapsNow(), hoardAt, CHANCE.hoard], ['cairn', 'cairn', lostNow(), cairnAt, CHANCE.cairn]].forEach(([name, kind, ids, placeOf, far]) => {
      const id = nearestOf(ids, placeOf, up);
      prop(name, id && gap(placeOf(id).up, up) < far ? { key: id, kind, ...placeOf(id) } : null);
    });
    if (chest && gap(chest.up, up) > 40) chest = null;
    prop('chest', chest && { key: chest.id, kind: 'hoard', ...chest });
  }

  /* 뜯긴 지붕 */
  let gust = 0;
  let torn = []; // 지금 지붕이 뜯겨 있는 집들
  const rips = new Map(); // 뜯긴 집마다 구멍의 메시
  const fenced = (item) => homes.list.some(({ kind, mine, up }) => mine && kind === 'fence' && gap(up, item.up) < CHANCE.fence);
  function mindRoofs({ up, months, storm }) {
    const state = game.chance;
    gust = storm && months - state.blown > CHANCE.calm ? gust + 0.25 : 0;
    if (gust > CHANCE.gust) {
      gust = 0;
      state.blown = months;
      const around = homes.list.filter((item) => item.mine && item.built === 1 && isFrail(item) && gap(item.up, up) < CHANCE.wide);
      const [share, most] = CHANCE.torn;
      const many = around.length < CHANCE.least ? 0 : Math.min(Math.max(Math.floor(around.length * share), 1), most);
      const hit = around.filter((item) => !item.torn && !fenced(item)).sort(() => Math.random() - 0.5).slice(0, many);
      hit.forEach((item) => { item.torn = months; });
      if (hit.length) onBlow(hit);
    }
    torn = homes.list.filter((item) => item.torn);
    torn.forEach((item) => { if (months - item.torn > CHANCE.heal || !isFrail(item)) item.torn = 0; });
    torn = torn.filter((item) => item.torn);
    [...rips.keys()].filter((item) => !torn.includes(item)).forEach((item) => {
      scene.remove(rips.get(item).mesh);
      rips.delete(item);
    });
    torn.forEach((item) => {
      const shape = homes.shapeBy(item);
      if (rips.get(item)?.shape === shape) return;
      if (rips.has(item)) scene.remove(rips.get(item).mesh);
      // 얹을 데가 없는 지붕이면 구멍은 그리지 않는다.
      if (!kept.has(shape)) {
        const parts = ripParts(shape);
        kept.set(shape, parts && mergeGeometries(parts));
      }
      rips.set(item, { shape, mesh: kept.get(shape) ? meshOf(kept.get(shape)) : new THREE.Object3D() });
    });
  }

  /* 그믐회 */
  let here = null; // 지금 나타난 사람 { up, way, show, leaving }
  let mooner = null; // 그 사람의 메시
  const glow = lightSprite(THREE, '#ffb347', 1);
  glow.visible = false;
  scene.add(glow);
  const steps = new THREE.InstancedMesh(mergeGeometries(stepParts()), homes.paint, 48);
  Object.assign(steps, { visible: false, frustumCulled: false, count: 0 });
  scene.add(steps);
  let trail = null; // 지금 그려둔 발자국의 자루
  // 창고에서 자루까지 조금 비틀거리며 이어진 발자국
  function layTrail(loot) {
    const [from, to] = [vecOf(loot.from), vecOf(loot.up)];
    const way = faceTo(from, to);
    const long = gap(from, to);
    const many = Math.min(Math.floor((long - 1.4) / 0.62), 48);
    steps.count = 0;
    for (let i = 0; i < many; i += 1) {
      const far = 1.1 + (i * (long - 1.9)) / many;
      const sway = Math.sin(far * 0.45) * 0.7;
      side.crossVectors(from, way).normalize();
      const at = from.clone().addScaledVector(way, (far * BODY) / RADIUS).addScaledVector(side, (sway * BODY) / RADIUS).normalize();
      if (!fits(at, 0)) continue;
      const line = faceTo(at, to);
      side.crossVectors(at, line).normalize();
      turned.makeBasis(side, at, line).scale(size.setScalar(BODY)).setPosition(spot.copy(at).multiplyScalar(heightAt(at) + 0.004 * BODY));
      steps.setMatrixAt(steps.count, turned);
      steps.count += 1;
    }
    steps.instanceMatrix.needsUpdate = true;
  }
  function steal({ up, months }) {
    const { moon: tale } = game.chance;
    const near = depots().filter((depot) => gap(depot.up, up) < MOON.near).map((depot) => ({ ...depot, best: Object.entries(depot.things).sort((a, b) => b[1] - a[1])[0] })).filter(({ best }) => best?.[1] >= 10).sort((a, b) => b.best[1] - a.best[1])[0];
    if (!near) return;
    const at = roomBy(near.up, MOON.trail, 0.8);
    if (!at) return;
    const [item, have] = near.best;
    const [share, most] = MOON.loot;
    const n = Math.max(Math.min(Math.floor(have * share), most), 1);
    near.things[item] -= n;
    Object.assign(tale, { theft: 0, loot: { item, n, up: at.toArray(), from: near.up.toArray(), until: months + MOON.keep } });
    onTheft(tale.loot);
  }
  function mindMoon({ up, months, free, night, home, busy }) {
    const { moon: tale } = game.chance;
    if (tale.back && months > tale.back) {
      tale.back = 0;
      onBack();
    }
    if (tale.theft && months > tale.theft && free) steal({ up, months });
    if (tale.loot && months > tale.loot.until) tale.loot = null;
    if (trail !== tale.loot) {
      trail = tale.loot;
      if (trail) layTrail(trail);
    }
    prop('sack', trail && { key: `${trail.until}`, kind: 'sack', up: vecOf(trail.up), way: faceTo(vecOf(trail.up), vecOf(trail.from)) });
    const due = !tale.end && months > tale.at && night && !heist;
    if (here) here.leaving ||= (!due && !busy) || gap(here.up, up) > 30;
    else if (due && free && folks() >= MOON.folks && home()) {
      const at = roomBy(up, MOON.far, 0.8);
      if (!at) return;
      here = { up: at, way: faceTo(at, up), show: 0, leaving: false };
      mooner ||= meshOf(shapeOnce('mooner', moonerParts));
      onLight(tale.told !== tale.step);
      tale.told = tale.step;
    }
  }

  /* 달 훔치기: 높은 사다리가 솟고, 그물에 걸린 달이 작아지며 끌려 내려온다. */
  let heist = null; // { time, up, way, moon, ladder, crew, done }
  const HEIST = { whole: 7.4, high: 15, wide: 3.2 };
  function rob(up, way, done) {
    const ladder = meshOf(shapeOnce('ladder', ladderParts));
    const crew = [0, 1, 2].map(() => meshOf(shapeOnce('mooner', moonerParts)));
    const fake = moon.clone();
    fake.visible = true;
    scene.add(fake);
    if (here) here.leaving = true;
    heist = { time: 0, up: up.clone(), way: way.clone(), moon: fake, ladder, crew, done };
  }
  function playHeist(seconds, clock) {
    if (!heist) return;
    heist.time += seconds;
    const { time, up, way, ladder, crew } = heist;
    const rise = ease(0.4, 2, time);
    const fall = ease(2.7, 5.6, time);
    const gone = ease(5.7, 6.4, time);
    const ground = heightAt(up);
    const wobble = Math.sin(clock * 9) * 0.25 * ease(2, 2.6, time) * (1 - fall);
    side.crossVectors(up, way).normalize();
    heist.moon.position.copy(up).multiplyScalar(ground + mix(HEIST.high, 1.1, fall) * BODY).addScaledVector(side, wobble * BODY);
    heist.moon.scale.setScalar(Math.max((mix(HEIST.wide, 0.32, fall) * (1 - gone) * BODY) / 0.085, 1e-5));
    ladder.visible = rise > 0;
    pose(ladder, up, way, [0, 0, -0.7], 0, 0.045, 1 - gone, rise * HEIST.high * 0.86 * (1 - ease(6, 7, time)));
    crew.forEach((mesh, i) => {
      const turn = i * 2.1 + 0.5;
      mesh.visible = true;
      pose(mesh, up, way, [Math.sin(turn) * 1.7, Math.abs(Math.sin(clock * 5 + i)) * 0.06 * (1 - gone), Math.cos(turn) * 1.7], turn + Math.PI, -0.25 * (1 - fall), ease(0.2, 0.8, time) * (1 - ease(6.6, 7.2, time)));
    });
    if (time < HEIST.whole) return;
    const { done } = heist;
    [heist.moon, ladder, ...crew].forEach((mesh) => scene.remove(mesh));
    heist = null;
    done();
  }

  /* 매 장면 */
  const people = {}; // 상인의 나라마다 메시
  let beat = 0;
  let shownTime = 0;
  // on: 놀고 있는지, up: 내 자리, free: 땅 위에 한가하게 서 있는지, busy: 상인이나 그믐회와 이야기하는 중인지, night: 밤인지, home(): 내 집이 가까운지, storm: 폭풍이 치는지, light: 밝은 정도(0~1)
  function update({ on, up, months, away, night, free, busy, home, storm, clock, seconds, light }) {
    moon.visible = !(game.chance.moon.back > months) && !heist;
    if (!on) {
      Object.keys(props).forEach(dropProp);
      Object.values(people).forEach((mesh) => { mesh.visible = false; });
      rips.forEach(({ mesh }) => { mesh.visible = false; });
      if (mooner) mooner.visible = false;
      glow.visible = false;
      steps.visible = false;
      return;
    }
    beat += seconds * 4;
    if (beat >= 1) {
      beat %= 1;
      const now = { up, months, free, night, home, storm, busy };
      mindPeddler(now);
      mindHoard(now);
      mindRoofs(now);
      mindMoon(now);
    }
    growProps(seconds);
    const close = away < LIFE.reach * 1.4;
    shownTime = still ? 0 : clock;
    Object.entries(people).forEach(([land, mesh]) => { mesh.visible = close && stall?.land === land && Boolean(props.stall); });
    if (stall && close && props.stall) {
      const { land } = stall;
      people[land] ||= meshOf(shapeOnce(`peddler ${land}`, () => peddlerParts(land)));
      const near = gap(stall.up, up) < 9;
      const goal = near ? Math.min(Math.max(turnTo(stall.up, stall.way, up), -0.9), 0.9) : 0.35 * Math.sin(shownTime * 0.4);
      stall.turn = (stall.turn || 0) + (goal - (stall.turn || 0)) * follow(5, seconds);
      pose(people[land], stall.up, stall.way, [0, 0.025 * Math.abs(Math.sin(shownTime * 2.2)), -0.12], stall.turn, near ? 0.05 + 0.04 * Math.sin(shownTime * 1.7) : 0, props.stall.show);
    }
    rips.forEach(({ mesh }, item) => {
      const place = homes.placeBy(item);
      mesh.visible = close && Boolean(place?.seen) && item.built === 1;
      if (!mesh.visible) return;
      mesh.matrix.copy(place.pose);
      mesh.matrixWorldNeedsUpdate = true;
    });
    if (here) {
      here.show = Math.min(Math.max(here.show + (here.leaving ? -1 : 1) * seconds * 1.1, 0), 1);
      const k = ease(0, 1, here.show);
      mooner.visible = close && here.show > 0;
      glow.visible = mooner.visible;
      const turn = gap(here.up, up) < 12 ? turnTo(here.up, here.way, up) : 0;
      here.turn = (here.turn || 0) + (turn - (here.turn || 0)) * follow(4, seconds);
      pose(mooner, here.up, here.way, [0, 0.03 * Math.sin(shownTime * 1.4), 0], here.turn, 0, k);
      glow.position.copy(here.up).multiplyScalar(heightAt(here.up) + 0.5 * BODY);
      glow.scale.setScalar((5.2 + 0.3 * Math.sin(shownTime * 7)) * BODY * k);
      glow.material.opacity = 0.8 * (1 - 0.6 * light);
      if (here.leaving && !here.show) here = null;
    } else if (mooner) {
      mooner.visible = false;
      glow.visible = false;
    }
    steps.visible = Boolean(trail) && close;
    playHeist(seconds, clock);
  }

  // 곁에서 만날 수 있는 것은 저마다 하나를 만들어 계속 쓴다.
  const nodes = {};
  const nodeOf = (guest, up, size, tall, wide, stand = null) => Object.assign(nodes[guest] ||= { kind: 'guest', guest }, { up, size: size * BODY, tall, wide, stand });

  return {
    update,
    rob,
    // 지금 곁에서 만날 수 있는 것들. stand: 서서 이야기할 자리(없으면 바로 곁), tall과 wide: 눌리는 크기(키)
    guests() {
      const out = (name) => props[name] && !props[name].leaving;
      return [
        out('stall') && stall && nodeOf('peddler', stall.up, 1.3, 1.4, 2.2, stall.stand),
        here && !here.leaving && nodeOf('moon', here.up, 0.5, 1.2, 0.7),
        out('mark') && nodeOf('hoard', props.mark.item.up, 0.8, 0.6, 1.4),
        out('cairn') && nodeOf('cairn', props.cairn.item.up, 0.5, 1.5, 0.9),
        out('sack') && nodeOf('sack', props.sack.item.up, 0.5, 0.6, 1),
      ].filter(Boolean);
    },
    stall: () => stall,
    torn: () => torn,
    // 누른 모형이 좌판, 돌탑, X 표시, 자루 가운데 무엇인지. 아니면 없음
    guestOn(item) {
      const guest = { stall: 'peddler', mark: 'hoard', cairn: 'cairn', sack: 'sack' }[Object.keys(props).find((name) => props[name].item === item)];
      return this.guests().find((node) => node.guest === guest);
    },
    // up에서 far(키) 안에 좌판이나 X 표시가 있어서 아직 지을 수 없으면 그 까닭
    keeps(up, far) {
      const near = (each) => each && gap(each.up, up) < far + 1.2;
      return (near(stall) && '상인이 좌판을 편 자리예요. 조금 있으면 떠나요') || (near(props.mark?.item) && '붉은 X가 그려진 자리예요. 먼저 파봐요') || (near(props.cairn?.item) && '누가 정성껏 쌓은 돌탑이 있어요. 먼저 들여다봐요') || '';
    },
    mapsNow,
    hoardAt,
    cairnAt,
    markId: () => props.mark?.key || '', // 지금 곁에 보이는 X의 보물
    cairnId: () => props.cairn?.key || '', // 지금 곁에 보이는 돌탑의 지도
    // 가장 가까운 X의 자리. 가진 지도가 없으면 없음
    markBy(up) {
      const id = nearestOf(mapsNow(), hoardAt, up);
      return id ? hoardAt(id) : null;
    },
    // 아직 못 주운 지도 가운데 가장 가까운 것의 소문. 다 주웠으면 ''
    rumorBy: (up) => HOARDS[nearestOf(lostNow(), cairnAt, up)]?.clue || '',
    dugUp(id) { chest = { id, ...hoardAt(id) }; },
    robbing: () => Boolean(heist),
    clear() {
      Object.keys(props).forEach(dropProp);
      rips.forEach(({ mesh }) => scene.remove(mesh));
      rips.clear();
      [stall, here, trail, chest, gust, torn] = [null, null, null, null, 0, []];
    },
  };
}

/* ---------- 만나는 창 ---------- */

// 상인과 그믐회가 같이 쓰는 창. 무엇을 보여줄지는 부르는 쪽이 view()로 준다.
// view(): { name, from, tale, text, needs 드는 재료의 글, pay, rows: [{ icon, name, more, buttons: [{ word, small, off, run }] }], picks: [{ word, main, off, run }] }
function buildMeet({ opened, closed }) {
  const find = (id) => document.getElementById(id);
  const panel = find('meet');
  let now = null; // { view, up 만난 자리 }
  let runs = [];
  const button = ({ word, small, main, off, run }) => {
    runs.push(run);
    return `<button type="button" data-run="${runs.length - 1}"${main ? ' class="main"' : ''}${off ? ' disabled' : ''}>${word}${small ? `<small>${small}</small>` : ''}</button>`;
  };
  function refresh() {
    if (!now) return;
    const { name, from = '', tale = '', text, needs = '', pay = '', rows = [], picks = [] } = now.view();
    runs = [];
    find('meetName').textContent = name;
    find('meetFrom').textContent = from;
    find('meetTale').textContent = tale;
    find('meetText').textContent = text;
    find('meetNeed').innerHTML = needs;
    find('meetPay').textContent = pay;
    find('meetOffer').hidden = !needs && !pay;
    find('meetRows').innerHTML = rows.map(({ icon, name: thing, more = '', buttons }) => `<li${buttons.length < 2 ? ' class="one"' : ''}>${icon}<span>${thing} <small>${more}</small></span>${buttons.map(button).join('')}</li>`).join('');
    find('meetPicks').innerHTML = picks.map(button).join('');
  }
  panel.addEventListener('click', (event) => {
    const run = runs[event.target.closest('button[data-run]')?.dataset.run];
    if (!run) return;
    const at = event.target.closest('button').dataset.run;
    run();
    refresh();
    panel.querySelector(`[data-run="${at}"]:not(:disabled)`)?.focus({ preventScroll: true });
  });
  function close() {
    if (panel.hidden) return;
    panel.hidden = true;
    now = null;
    closed();
  }
  find('meetClose').addEventListener('click', close);
  return {
    open(view, up) {
      opened();
      now = { view, up };
      panel.hidden = false;
      refresh();
      panel.scrollTop = 0;
      find('meetTitle').focus({ preventScroll: true });
    },
    close,
    refresh,
    at: () => now,
  };
}
