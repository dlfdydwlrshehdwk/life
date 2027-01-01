// 마을 사람의 부탁: 얼마를 주는지 셈하고, 보고 와달라는 곳들을 둔다. 부탁의 글과 하는 일의 갈래는 tales.js에 있다.

// 여기 숫자를 바꾸면 느낌이 달라진다. see(보고 오기와 전하기)와 lead: 처음 값, road: 1km 멀어질 때마다 더 주는 돈, most: 먼 길의 값은 여기까지
const ASK_PAY = { see: 20, lead: 60, road: 0.02, most: 200, plain: { wood: 3, stone: 4, water: 4, seed: 6, hide: 12, iron: 16 }, special: 1.45, mined: 1.8 };

// 산 말고 보러 가는 곳. at: [위도, 경도], far: 이만큼(키) 가까이 가면 본 것이다. prop: 그 자리에 세워두는 것(아래 HOME_MODELS)
// find: 그 터에 설 명소(wonders.js). 가까이 가는 것만으로는 안 되고 표지판(signs.js)을 읽어야 본 것이다. 바라는 마을이 없는 명소는 여기서만 알 수 있다.
const SIGHTS = {
  crescent: { name: '초승달 샘', at: [39.6, 93.6], far: 7, prop: 'crescent' },
  shore: { name: '바닷가 돌탑', at: [12.7, 79.9], far: 7, prop: 'shoretemple' },
  andong: { name: '안동', at: [36.4, 128.8], far: 9 },
  kagoshima: { name: '가고시마', at: [31.75, 130.75], far: 9 },
  nanyang: { name: '난양', at: [32.9, 112.4], far: 10 },
  gobi: { name: '몽골 초원', at: [45.5, 114], far: 14 },
  gir: { name: '기르 숲', at: [21.6, 70.9], far: 9 },
  limousin: { name: '리무쟁', at: [45.7, 1.4], far: 9 },
  baku: { name: '바쿠', at: [40.4, 49.5], far: 7, prop: 'burning' },
  angkor: { name: '앙코르', find: 'angkorwat' },
  sydney: { name: '시드니', find: 'opera' },
  moscow: { name: '모스크바', find: 'basil' },
  dubai: { name: '두바이', find: 'burj' },
  rome: { name: '로마', find: 'colosseum' },
  london: { name: '런던', find: 'bigben' },
  newyork: { name: '뉴욕', find: 'empire' },
  seattle: { name: '시애틀', find: 'needle' },
  onega: { name: '오네가 호수', find: 'kizhi' },
  melbourne: { name: '멜버른', find: 'flinders' },
  // 큰 공사(grand.js)의 터
  isthmus: { name: '사막의 깃발 줄', find: 'suez' },
  chagres: { name: '파나마 밀림', find: 'panama' },
  calais: { name: '칼레', find: 'channel' },
  tappi: { name: '닷피곶', find: 'seikan' },
  threegorges: { name: '세 협곡', find: 'sanxia' },
  blackcanyon: { name: '검은 협곡', find: 'hoover' },
  cataract: { name: '나일강 첫 폭포', find: 'aswan' },
};
const sightName = (id) => SIGHTS[id]?.name || PEAKS[id].name;

// 그 마을의 done번째 부탁: 이야기의 세 장, 그다음은 나머지 부탁. needs: 가져다줄 것들, pay: 들어주면 받는 돈
function requestOf(id, done) {
  const { steps } = TALES[id];
  const [list, i] = done < steps.length ? [steps, done] : [ASKS[id], done - steps.length];
  const again = list.filter(({ item }) => item);
  const ask = list[i] || again[(i - list.length) % again.length];
  const { item, n, see, lead, meet } = ask;
  const needs = ask.needs || (item && { [item]: n });
  if (needs) {
    const each = (id2) => ASK_PAY.plain[id2] || Math.round(worthOf(id2, id) * (sourceOf(id2) ? ASK_PAY.special : ASK_PAY.mined));
    return { ...ask, needs, pay: Object.entries(needs).reduce((sum, [id2, many]) => sum + (id2 === 'money' ? 0 : each(id2) * many), 0) };
  }
  if (ask.pay) return ask;
  const at = meet ? VILLAGES[meet].at : see ? SIGHTS[see]?.at || PEAKS[see].at : LANDS.find(({ breed }) => breed === lead).oval;
  const road = direction(...VILLAGES[id].at).angleTo(direction(at[0], at[1])) * EARTH_KM * ASK_PAY.road;
  return { ...ask, pay: Math.round(Math.min((lead ? ASK_PAY.lead : ASK_PAY.see) + road, ASK_PAY.most) / 5) * 5 };
}

const PLACE_ICON = '<path d="M14 26.500C8.800 20.300 5 15.800 5 11a9 9 0 0 1 18 0c0 4.800-3.800 9.300-9 15.500z" fill="#ffcf40" stroke="#7a5410" stroke-width="1.600" stroke-linejoin="round"/><circle cx="14" cy="11" r="3.400" fill="#7a5410"/>'; // 보고 와달라는 곳에 꽂는 핀

/* ---------- 볼거리에 세워두는 것 ---------- */

Object.assign(HOME_MODELS, {
  // 모래 언덕에 안긴 초승달 모양 샘과 정자
  crescent(kit) {
    const dune = (x, z) => {
      const far = Math.hypot(x, z) / 2.7;
      const ridge = (px, pz, high, wide) => high * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / wide);
      return (ridge(-1.5, -1.1, 0.95, 0.9) + ridge(0.2, -1.7, 1.15, 0.8) + ridge(1.7, -0.8, 0.8, 0.7) + 0.04) * Math.max(1 - far ** 8, 0) - 0.4 * far ** 14;
    };
    kit.land(2.7, dune, (x, y, z) => (Math.sin(x * 2.2 + z * 5 + y * 9) > 0 ? '#e0bd82' : '#d6b076'));
    const moon = (k, y, color) => {
      const shape = new THREE.Shape();
      shape.absarc(0, 0, 1.15 * k, Math.PI * 0.06, Math.PI * 0.94, true).absarc(0, 0.62, 1.22 / k ** 2, Math.PI * 1.16, Math.PI * 1.84, false).closePath();
      kit.add(new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2), color, 0, y, 0.15);
    };
    moon(1.1, 0.035, '#b9a35e');
    moon(1, 0.055, '#3fa3b4');
    [[-1.15, 0.5], [-0.8, 1.15], [0.1, 1.5], [0.85, 1.2], [1.2, 0.45]].forEach(([x, z], i) => [0, 1, 2, 3].forEach((k) => kit.box(0.03, 0.26 + 0.06 * (k % 2), 0.03, x + (k % 2) * 0.09, dune(x, z), z + Math.floor(k / 2) * 0.09, i % 2 ? '#7f9a4a' : '#93a855')));
    kit.within([0.15, 0.1, -0.15], 0, 0.72, () => {
      kit.box(1, 0.12, 0.8, 0, 0, 0, '#c9bda2');
      [-0.38, 0.38].forEach((x) => [-0.28, 0.28].forEach((z) => kit.tube(0.04, 0.045, 0.72, x, 0.12, z, '#a8432e', 7)));
      kit.box(0.5, 0.5, 0.34, 0, 0.12, -0.08, '#b8452f');
      kit.box(0.24, 0.3, 0.03, 0, 0.18, 0.1, LAMP);
      kit.tileRoof(1.35, 1.15, 0.44, 0.5, 0.16, 0.82, '#5b5f58');
      kit.box(0.42, 0.42, 0.34, 0, 1.12, 0, '#b8452f');
      kit.box(0.2, 0.2, 0.36, 0, 1.2, 0, LAMP);
      kit.tileRoof(0.95, 0.85, 0.4, 0.24, 0.14, 1.52, '#5b5f58');
    });
  },
  // 바닷가의 돌탑 사원. 층층이 깎은 탑 둘과 엎드린 돌소들
  shoretemple(kit) {
    const [stone, pale, dark] = ['#a8927a', '#bca78c', '#5a4c40'];
    kit.box(3.1, 0.42, 2.7, 0, -0.32, 0, '#cbb58e');
    kit.box(2.5, 0.1, 1.9, 0, 0.1, -0.15, pale);
    const tower = (x, z, k, levels) => kit.within([x, 0.2, z], 0, k, () => {
      kit.box(1, 0.62, 1, 0, 0, 0, stone);
      [0, 1, 2, 3].forEach((i) => kit.within([Math.sin(i * Math.PI / 2) * 0.5, 0, Math.cos(i * Math.PI / 2) * 0.5], i * Math.PI / 2, 1, () => {
        [-0.4, -0.2, 0.2, 0.4].forEach((d) => kit.box(0.07, 0.6, 0.06, d, 0, 0.01, pale));
        kit.box(0.26, 0.44, 0.04, 0, 0, 0, dark);
        kit.box(0.12, 0.2, 0.03, 0, 0.1, 0.015, LAMP);
      }));
      for (let i = 0; i < levels; i += 1) {
        const [w, y] = [1.08 - i * 0.17, 0.62 + i * 0.3];
        kit.box(w, 0.09, w, 0, y, 0, pale);
        kit.box(w - 0.18, 0.22, w - 0.18, 0, y + 0.09, 0, i % 2 ? stone : '#9c8770');
        [-1, 0, 1].forEach((a) => [-1, 0, 1].forEach((b) => { if (a || b) kit.box(0.12, 0.13, 0.12, a * (w / 2 - 0.09), y + 0.09, b * (w / 2 - 0.09), pale); }));
      }
      const top = 0.62 + levels * 0.3;
      kit.tube(0.2, 0.2, 0.1, 0, top, 0, dark, 8);
      kit.spun([[0.16, 0], [0.24, 0.1], [0.18, 0.24], [0.05, 0.3], [0.001, 0.44]], 0, top + 0.08, 0, pale, 8, 8);
    });
    tower(0.42, -0.3, 1.15, 5);
    tower(-0.68, -0.05, 0.72, 4);
    for (let i = 0; i < 7; i += 1) kit.within([-1.2 + i * 0.4, 0.1, 1.05], 0, 1, () => { kit.box(0.17, 0.13, 0.26, 0, 0, 0, i % 2 ? stone : pale); kit.box(0.1, 0.12, 0.1, 0, 0.1, 0.13, pale); });
    [[1.35, -1.1], [-1.4, -1.15]].forEach(([x, z]) => {
      kit.beam([x, 0, z], [x + 0.12, 0.95, z], 0.07, '#8a6a48');
      for (let i = 0; i < 7; i += 1) kit.beam([x + 0.12, 0.95, z], [x + 0.12 + Math.cos(i * 0.9) * 0.42, 0.82 + 0.1 * (i % 2), z + Math.sin(i * 0.9) * 0.42], 0.06, i % 2 ? '#5f8f48' : '#6fa052');
    });
  },
  // 바위틈에서 꺼지지 않고 타는 불
  burning(kit) {
    for (let i = 0; i < 11; i += 1) {
      const [a, r] = [i * 0.571, 0.95 + 0.25 * scatter(i + 0.2)];
      kit.add(new THREE.DodecahedronGeometry(0.2 + 0.12 * scatter(i + 0.7)), i % 2 ? '#6a5f58' : '#857a70', Math.cos(a) * r, 0.08, Math.sin(a) * r, i);
    }
    kit.tube(1.05, 1.1, 0.04, 0, 0, 0, '#3b3432', 16);
    for (let i = 0; i < 9; i += 1) {
      const [a, r] = [i * 2.4, 0.24 * Math.sqrt(i)];
      const high = 0.95 - 0.07 * i;
      kit.tube(0.001, 0.17, high, Math.cos(a) * r, 0.02, Math.sin(a) * r, i % 2 ? '#ff7a26' : '#ff9b3a', 6, i);
      kit.tube(0.001, 0.09, high * 0.62, Math.cos(a) * r + 0.03, 0.03, Math.sin(a) * r + 0.08, LAMP, 5, i);
    }
  },
});
Object.assign(HOME_SIZE, { burning: { size: 1.2, tall: 1, rank: 4 }, crescent: { size: 2.6, tall: 1.9, rank: 4 }, shoretemple: { size: 1.7, tall: 3.2, rank: 4 } });

// 볼거리와 명소가 설 터의 자리를 정하고, 세워둘 것을 놓는다.
// 돌려주는 것: { list [{ id, name, up, far, find }], byId, plots 명소가 설 터 [{ id 명소, step 몇 번째 단계의 자리인지, up, way, far 반지름, stand 표지판을 읽는 자리, item 세워둔 것(짓기 시작하면 null) }], tidy() 내 건물이 들어선 빈터를 치우고, 비면 다시 놓는다, plotBy(자리, 여유) 그 자리가 걸리는 터 }
function buildSights({ homes, heightAt, mountains, nature }) {
  // 바다나 산에 걸리지 않는 가장 가까운 자리
  function settle([lat, lon], room) {
    const start = direction(lat, lon);
    const [east, north] = [new THREE.Vector3(0, 1, 0).cross(start).normalize(), new THREE.Vector3()];
    north.copy(start).cross(east);
    const from = (x, z) => start.clone().addScaledVector(east, (x * BODY) / RADIUS).addScaledVector(north, (z * BODY) / RADIUS).normalize();
    for (let i = 0; i < 500; i += 1) {
      const [x, z] = [Math.cos(i * 2.4) * Math.sqrt(i) * 1.4, Math.sin(i * 2.4) * Math.sqrt(i) * 1.4];
      const free = (up) => heightAt(up) > 0 && !mountains.at(up);
      if (free(from(x, z)) && Array.from({ length: 10 }, (_, k) => from(x + Math.cos(k * 0.628) * room, z + Math.sin(k * 0.628) * room)).every(free)) return from(x, z);
    }
    return start;
  }
  const list = Object.entries(SIGHTS).map(([id, { name, at, far, prop, find }]) => ({ id, name, prop, find, far: find ? HOME_SIZE[find].size + 5 : far, up: find ? plotAt(find).up : settle(at, prop ? 4 : 2), item: null }));
  const plots = Object.keys(WONDERS).flatMap((id) => plotsOf(id).map((plot) => {
    const far = HOME_SIZE[id].size;
    return { id, prop: `plot ${id}`, ...plot, far, item: null, stand: spotBy(new THREE.Vector3(), plot, [SIGN_AT[0] * far, SIGN_AT[1] * far + 1.3]) };
  }));
  plots.forEach(({ up, far }) => nature.clear(up, (far + 0.6) * BODY)); // 터에는 처음부터 나무와 바위가 없다.
  let counted = -1;
  const southOf = (up) => new THREE.Vector3(0, -1, 0).addScaledVector(up, up.y).normalize();
  return {
    list,
    plots,
    byId: Object.fromEntries(list.map((sight) => [sight.id, sight])),
    plotBy: (up, spare = 0) => plots.find((plot) => plot.up.distanceTo(up) * RADIUS < (plot.far + spare) * BODY),
    tidy() {
      if (counted === homes.news()) return;
      // 터는 그 명소가 들어서면, 볼거리는 무엇이든 가까이에 들어서면 치운다.
      const mine = homes.list.filter((item) => item.mine || item.relic);
      const show = (sight, taken) => {
        if (taken && sight.item) homes.remove(sight.item);
        if (taken) sight.item = null;
        else sight.item ||= homes.add({ kind: sight.prop, up: sight.up.clone(), way: sight.way?.clone() || southOf(sight.up), home: '', built: 1 });
      };
      plots.forEach((plot) => show(plot, mine.some(({ kind, tier = 0 }) => kind === plot.id && tier >= plot.step)));
      list.filter(({ prop }) => prop).forEach((sight) => show(sight, mine.some(({ kind, up }) => up.distanceTo(sight.up) * RADIUS < (HOME_SIZE[kind].size + 2) * BODY)));
      counted = homes.news();
    },
  };
}
