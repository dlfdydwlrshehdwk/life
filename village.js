// 마을: 자리와 집 배치, 부탁, 사고팔기, 이야기 화면

// special: 특산물, cost: 그 특산물을 사는 값, house: 마을을 도우면 설계도를 받는 집, slots: 그 나라에 지을 수 있는 집의 수
// far: 먼 나라. 부탁이 다르고, 큰 범선 설계도에는 들어가지 않는다.
const COUNTRIES = {
  대한민국: { special: 'tile', cost: 10, house: 'hanok', slots: 12 },
  일본: { special: 'tatami', cost: 10, house: 'minka', slots: 16 },
  중국: { special: 'silk', cost: 10, house: 'pavilion', slots: 40 },
  우즈베키스탄: { special: 'carpet', cost: 18, house: 'madrasa', slots: 14, far: true },
  인도: { special: 'marble', cost: 18, house: 'haveli', slots: 24, far: true },
  이집트: { special: 'papyrus', cost: 22, house: 'nile', slots: 14, far: true },
  프랑스: { special: 'glass', cost: 26, house: 'maison', slots: 14, far: true },
  페루: { special: 'alpaca', cost: 30, house: 'andes', slots: 16, far: true },
};
const OTHER_SLOTS = 10; // 마을이 없는 나라
const VILLAGES = {
  han: { name: '한강 마을', home: '대한민국', at: [37.25, 127.15] },
  namhae: { name: '남해 마을', home: '대한민국', at: [35.2, 128.2] },
  fuji: { name: '후지 마을', home: '일본', at: [35.7, 137.4] },
  kyushu: { name: '규슈 마을', home: '일본', at: [32.8, 131] },
  hwangha: { name: '황허 마을', home: '중국', at: [34.9, 113.1] },
  janggang: { name: '창장 마을', home: '중국', at: [31.2, 119.3] },
  // 먼 나라. 사마르칸트만 바다가 없어서 걷거나 말이나 열기구로 간다.
  samarkand: { name: '사마르칸트 마을', home: '우즈베키스탄', at: [39.7, 67] },
  gujarat: { name: '구자라트 마을', home: '인도', at: [22.3, 71] },
  nile: { name: '나일 마을', home: '이집트', at: [30.2, 31] },
  bordeaux: { name: '보르도 마을', home: '프랑스', at: [45, 0] },
  nazca: { name: '나스카 마을', home: '페루', at: [-15, -74.5] },
};
// abroad, distant: 다른 나라 특산물은 산 값의 몇 배에 파는지. 나는 곳에서 route(km)보다 멀면 distant배를 받는다. athome: 나는 나라에 되팔 때
// plain: 그 밖의 재료 팔기, supply: 나무와 돌 사기, worth: 따로 값을 정한 재료 팔기
const PRICES = { abroad: 2.2, distant: 3.6, route: 3000, athome: 0.6, plain: 1, supply: 3, worth: { iron: 9, hide: 7, cloth: 6, brick: 2, coal: 3, cement: 5, oil: 10, salt: 4, copper: 5, silver: 9, jade: 14, gold: 15, gem: 20 } };
const PLAN_AFTER = 3; // 부탁을 이만큼 들어주면 설계도를 준다.
const FAR_PLAN_AFTER = 2; // 먼 나라는 한 번 가서 받아 올 수 있게 덜 시킨다.
const planAfter = (home) => (COUNTRIES[home].far ? FAR_PLAN_AFTER : PLAN_AFTER);

const SHIP_AFTER = 2; // 나라마다 부탁을 이만큼씩 들어주면 큰 범선 설계도를 받는다.

// 나라마다 큰 범선 설계도를 얼마나 채웠는지. done: 마을마다 들어준 부탁 수 → { ready, text }
function shipPlanOf(done) {
  const parts = Object.keys(COUNTRIES).filter((home) => !COUNTRIES[home].far).map((home) => {
    const helps = Object.entries(VILLAGES).reduce((sum, [id, village]) => sum + (village.home === home ? done[id] || 0 : 0), 0);
    return [home, Math.min(helps, SHIP_AFTER)];
  });
  const ready = parts.every(([, n]) => n >= SHIP_AFTER);
  return { ready, text: ready ? '큰 범선 설계도를 받았어요' : `큰 범선 설계도: ${parts.map(([home, n]) => `${home} ${n}/${SHIP_AFTER}`).join(', ')}` };
}

// 특산물이 나는 나라. 특산물이 아니면 undefined
const sourceOf = (item) => Object.keys(COUNTRIES).find((name) => COUNTRIES[name].special === item);
// 그 나라의 첫 마을까지 몇 km인지
const routeOf = (id, home) => direction(...VILLAGES[id].at).angleTo(direction(...Object.values(VILLAGES).find((village) => village.home === home).at)) * EARTH_KM;
// 그 마을에 팔 때 하나 값
function worthOf(item, id) {
  const from = sourceOf(item);
  if (!from) return PRICES.worth[item] || PRICES.plain;
  const { cost } = COUNTRIES[from];
  if (from === VILLAGES[id].home) return Math.round(cost * PRICES.athome);
  return Math.round(cost * (routeOf(id, from) > PRICES.route ? PRICES.distant : PRICES.abroad));
}

// 몇 번째 부탁인지에 따라 정해진다. { item, n, text, pay }
function requestOf(id, done) {
  const { home } = VILLAGES[id];
  const others = (far) => Object.keys(COUNTRIES).filter((name) => name !== home && Boolean(COUNTRIES[name].far) === far).map((name) => COUNTRIES[name].special);
  const abroad = others(false); // 가까운 세 나라의 특산물
  const order = Object.keys(VILLAGES).indexOf(id);
  if (order % 2) abroad.reverse();
  const rare = others(true);
  const list = COUNTRIES[home].far ? [
    [abroad[0], 4, '동쪽 끝 나라의 물건은 처음 봐요. 하나쯤 갖고 싶어요.'],
    ['wood', 10, '여기는 나무가 귀해서 문짝도 못 달아요.'],
    [abroad[1], 6, '지난번 물건 이야기에 온 마을이 들떴어요.'],
    ['hide', 6, '가죽신이 다 해졌어요.'],
    ['iron', 4, '쟁기 날을 새로 벼려야 해요.'],
    [abroad[2], 8, '큰 잔치에 쓸 귀한 물건을 찾고 있어요.'],
    ['stone', 14, '무너진 다리를 다시 놓고 싶어요.'],
    [rare[order % rare.length], 5, '먼 나라 장사꾼들이 자랑하던 물건이 있어요.'],
  ] : [
    ['wood', 8, '겨울을 나려면 장작이 모자라요.'],
    ['stone', 8, '무너진 담을 다시 쌓고 싶어요.'],
    [abroad[0], 3, '바다 건너 물건을 꼭 한번 써보고 싶어요.'],
    ['water', 6, '우물이 말라서 큰일이에요.'],
    [abroad[1], 4, '마을 잔치에 귀한 물건을 쓰려고 해요.'],
    ['wood', 12, '마을에 새 창고를 지으려고 해요.'],
    [abroad[0], 5, '지난번 물건이 좋아서 다들 또 찾아요.'],
    ['stone', 12, '마을 길을 돌로 깔고 싶어요.'],
  ];
  const [item, n, text] = list[done < list.length ? done : 3 + ((done - 3) % 5)];
  return { item, n, text, pay: { wood: 3, stone: 4, water: 3, hide: 12, iron: 16 }[item] * n + 4 || Math.round(worthOf(item, id) * 1.45) * n };
}

/* ---------- 마을을 땅에 놓기 ---------- */

// 돌려주는 것: { list: [{ id, name, home, up, folk 마을 사람 }], show(부탁을 들어준 수), seatOf(마을) 맡은 마을의 모닥불, partsOf(마을) 맡으면 내 것이 되는 건물들, update }
// 맡은 마을(rebuild.js)의 집과 모닥불은 내 건물이라 여기서 그리지 않는다.
function buildVillages({ scene, mergeGeometries, paint, heightAt, nature, homes, mountains, radius }) {
  const east = new THREE.Vector3();
  const north = new THREE.Vector3();
  const from = (up, x, z) => {
    east.set(0, 1, 0).cross(up).normalize();
    north.copy(up).cross(east);
    return up.clone().addScaledVector(east, (x * BODY) / radius).addScaledVector(north, (z * BODY) / radius).normalize();
  };
  // 바다나 산에 걸리지 않는 가장 가까운 자리
  const settle = (at) => {
    const start = direction(...at);
    for (let i = 0; i < 900; i += 1) {
      const up = from(start, Math.cos(i * 2.4) * Math.sqrt(i) * 1.6, Math.sin(i * 2.4) * Math.sqrt(i) * 1.6);
      let fits = heightAt(up) > 0;
      for (let k = 0; k < 14 && fits; k += 1) fits = heightAt(from(up, Math.cos(k * 0.449) * 9, Math.sin(k * 0.449) * 9)) > 0;
      if (fits && mountains.spots.some((spot) => spot.up.distanceTo(up) * radius < spot.size * 0.8 + 9 * BODY)) fits = false; // 이 규칙을 바꾸면 마을이 옮겨 간다.
      if (fits) return up;
    }
    return start;
  };
  const facing = (a, b) => b.clone().sub(a).normalize();
  // 북쪽에 큰 집, 둘레에 초가집. 남쪽은 들어오는 길로 비워둔다.
  const SPOTS = [[-66, 5.2], [66, 5.2], [-118, 5.4], [118, 5.4], [-36, 7.6], [36, 7.6]].map(([angle, far]) => [Math.sin((angle * Math.PI) / 180) * far, Math.cos((angle * Math.PI) / 180) * far]);
  const list = Object.entries(VILLAGES).map(([id, { name, home, at }]) => {
    const up = settle(at);
    mountains.spare(up, 9.4 * BODY);
    nature.clear(up, 9.4 * BODY);
    const folk = { mesh: buildFolk(mergeGeometries, paint, home), up: from(up, 1.5, -1.6) };
    scene.add(folk.mesh);
    const hall = from(up, 0, 5.4);
    const core = [{ kind: COUNTRIES[home].house, up: hall, way: facing(hall, up) }, { kind: 'fire', up: from(up, 0, 0), way: facing(up, folk.up) }]; // 전통집과 모닥불
    return { id, name, home, up, folk, core, fixed: core.map((each) => homes.add({ ...each })), huts: [], node: { kind: 'folk', up: folk.up, size: BODY, village: id } };
  });
  const hutAt = (village, i) => {
    const up = from(village.up, ...SPOTS[i]);
    return { up, way: facing(up, village.up) };
  };
  // 맡은 마을의 모닥불. 아직 맡지 않았으면 undefined. 건물이 그대로면 다시 찾지 않는다.
  let seats = new Map();
  let counted = -1;
  function seatOf(id) {
    if (counted !== homes.news()) {
      counted = homes.news();
      seats = new Map(homes.list.filter(({ seat }) => seat).map((item) => [item.seat, item]));
      // 마을 사람은 언제나 모닥불 앞에 선다.
      list.forEach((village) => spotBy(village.folk.up, seats.get(village.id) || village.core[1], [0, TRUST.folk]));
    }
    return seats.get(id);
  }
  const [side, look] = [new THREE.Vector3(), new THREE.Vector3()];
  const basis = new THREE.Matrix4();
  const turned = new THREE.Quaternion();
  return {
    list,
    seatOf,
    // 맡으면 내 것이 되는 건물들: 모닥불, 전통집, 작은 집 여섯 채. 자리는 그대로다.
    partsOf(village) {
      const [hall, fire] = village.core;
      return [{ ...fire, kind: 'hearth', seat: village.id }, { ...hall, old: village.id }, ...SPOTS.map((_, i) => ({ kind: 'cabin', ...hutAt(village, i), old: village.id }))].map((part) => ({ ...part, up: part.up.clone(), way: part.way.clone(), home: village.home }));
    },
    // 부탁을 들어줄수록 집이 늘어난다. rise가 있으면 새 집이 솟아오른다.
    show(done, rise = false) {
      list.forEach((village) => {
        const mine = seatOf(village.id);
        while (mine && village.fixed.length) homes.remove(village.fixed.pop());
        if (!mine && !village.fixed.length) village.fixed = village.core.map((each) => homes.add({ ...each }));
        const many = mine ? 0 : Math.min(2 + (done[village.id] || 0), SPOTS.length);
        while (village.huts.length > many) homes.remove(village.huts.pop());
        while (village.huts.length < many) {
          village.huts.push(homes.add({ kind: 'hut', home: village.home, ...hutAt(village, village.huts.length), built: rise ? 0 : 1 }));
        }
      });
    },
    update({ away, me, clock, seconds }) {
      seatOf('');
      list.forEach(({ huts, folk: { mesh, up } }, i) => {
        huts.filter(({ built }) => built < 1).forEach((hut) => homes.build(hut, Math.min(hut.built + seconds / 1.6, 1)));
        const near = up.distanceTo(me.up) * radius;
        mesh.visible = away < 80 * BODY && near < 120 * BODY;
        if (!mesh.visible) return;
        // 가까이 오면 캐릭터를 바라본다.
        const close = near < 7 * BODY;
        mesh.position.copy(up).multiplyScalar(heightAt(up) + (close ? Math.abs(Math.sin(clock * 5)) * 0.05 * BODY : 0));
        look.copy(close ? me.up : from(up, Math.sin(clock * 0.3 + i), -1)).sub(up);
        look.addScaledVector(up, -look.dot(up)).normalize();
        turned.setFromRotationMatrix(basis.makeBasis(side.crossVectors(up, look), up, look));
        mesh.quaternion.slerp(turned, mesh.userData.turned ? follow(5, seconds) : 1);
        mesh.userData.turned = true;
        mesh.scale.setScalar(BODY);
      });
    },
  };
}

/* ---------- 이야기 화면 ---------- */

// store: 가방과 짐칸, deal(물건, 개수, 하나 값): 개수가 +면 사고 -면 판다. give(마을): 부탁 들어주기, take(마을): 마을 맡기, trusted(마을): 벌써 맡았는지
function buildTalk({ game, store, deal, give, take, trusted, closed }) {
  const find = (id) => document.getElementById(id);
  const talk = find('talk');
  let now = null;
  let rows = [];
  let bulk = 1; // 한 번에 사고파는 개수
  find('talkGive').addEventListener('click', () => {
    give(now);
    refresh();
  });
  find('talkTake').addEventListener('click', () => take(now));
  find('goods').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    deal(button.dataset.item, Number(button.dataset.n), Number(button.dataset.price));
    refresh();
  });
  const showAmount = buildAmount({ range: find('dealMany'), less: find('dealLess'), more: find('dealMore'), text: find('dealText') }, (many) => {
    bulk = many;
    refresh();
  });
  // 살 수 있는 만큼, 팔 수 있는 만큼으로 줄인다.
  function price(button, id, verb, most) {
    if (!button) return;
    const each = Number(button.dataset.price);
    const n = Math.min(bulk, most);
    button.disabled = n < 1;
    button.dataset.n = verb === '사기' ? n : -n;
    button.innerHTML = bulk === 1 || n < 1 ? `${verb} ${each}냥` : `${verb} ${n}개<small>${n * each}냥</small>`;
    button.setAttribute('aria-label', `${ITEMS[id].name} ${Math.max(n, 1)}개 ${Math.max(n, 1) * each}냥에 ${verb}`);
  }
  function refresh() {
    if (!now) return;
    const done = game.villages[now.id] || 0;
    const { item, n, text, pay } = requestOf(now.id, done);
    const { house } = COUNTRIES[now.home];
    find('talkName').textContent = now.name;
    find('talkHome').textContent = now.home;
    find('talkMoney').textContent = `내 돈 ${game.money}냥${Object.keys(BOXES).filter(store.open).map((id) => `, ${BOXES[id].name}도 써요`).join('')}`;
    find('talkText').textContent = `${text} ${ITEMS[item].name} ${n}개를 가져다줄래요?`;
    find('talkNeed').innerHTML = `${svgOf(ITEMS[item].icon)}<span>${Math.min(store.have(item), n)}/${n}</span>`;
    find('talkNeed').classList.toggle('short', store.have(item) < n);
    find('talkPay').textContent = `${pay}냥을 드릴게요`;
    find('talkGive').disabled = store.have(item) < n;
    find('talkGive').textContent = store.have(item) < n ? '아직 모자라요' : '건네주기';
    // 설계도를 다 받으면 그다음은 마을을 맡는 일이다.
    const ready = done >= TRUST.after && !trusted(now);
    find('talkPlan').textContent = (!game.plans[house] && `${Math.max(planAfter(now.home) - done, 1)}번 더 도와주면 ${RECIPES[house].name} 설계도를 드려요`)
      || (trusted(now) && '당신에게 맡기길 잘했어요. 마을을 마음껏 고쳐주세요')
      || (ready ? '이 마을은 이제 당신 손에 맡기고 싶어요. 허물든 새로 짓든 마음대로 하세요' : `${TRUST.after - done}번 더 도와주면 마을을 통째로 맡길게요`);
    find('talkTake').hidden = !ready;
    find('talkShip').textContent = game.boat?.kind === 'galleon' || COUNTRIES[now.home].far ? '' : shipPlanOf(game.villages).text;
    showAmount(bulk, STACK);
    rows.forEach(({ id, line, buy, sell }) => {
      line.querySelector('.own').textContent = `${store.have(id)}개`;
      price(buy, id, '사기', buy && Math.min(Math.floor(game.money / Number(buy.dataset.price)), store.free(id)));
      price(sell, id, '팔기', store.have(id));
    });
  }
  function open(village) {
    now = village;
    const { special } = COUNTRIES[village.home];
    const known = Object.values(COUNTRIES).filter(({ far }) => !far).map((country) => country.special); // 없어도 값을 보여주는 것
    rows = Object.keys(ITEMS).filter((id) => id === special || id === 'wood' || id === 'stone' || store.have(id) > 0 || known.includes(id)).sort((a, b) => (b === special) - (a === special)).map((id) => {
      const cost = (id === special && COUNTRIES[village.home].cost) || (['wood', 'stone'].includes(id) && PRICES.supply) || 0;
      const worth = worthOf(id, village.id);
      const line = document.createElement('li');
      line.innerHTML = `${svgOf(ITEMS[id].icon)}<span>${ITEMS[id].name}<small class="own"></small></span>
        ${cost ? `<button type="button" class="buy" data-item="${id}" data-price="${cost}"></button>` : '<i></i>'}
        <button type="button" class="sell" data-item="${id}" data-price="${worth}"></button>`;
      return { id, line, buy: line.querySelector('.buy'), sell: line.querySelector('.sell') };
    });
    find('goods').replaceChildren(...rows.map(({ line }) => line));
    talk.hidden = false;
    refresh();
    talk.scrollTop = 0;
    find('talkTitle').focus({ preventScroll: true });
  }
  function close() {
    if (talk.hidden) return;
    talk.hidden = true;
    now = null;
    closed();
  }
  find('talkClose').addEventListener('click', close);
  return { open, close, refresh, at: () => now };
}
