// 마을: 자리와 집 배치, 부탁, 사고팔기, 이야기 화면

// special: 특산물, house: 마을을 도우면 설계도를 받는 집, slots: 그 나라에 지을 수 있는 집의 수
const COUNTRIES = {
  대한민국: { special: 'tile', house: 'hanok', slots: 12 },
  일본: { special: 'tatami', house: 'minka', slots: 16 },
  중국: { special: 'silk', house: 'pavilion', slots: 40 },
};
const OTHER_SLOTS = 10; // 마을이 없는 나라
const VILLAGES = {
  han: { name: '한강 마을', home: '대한민국', at: [37.25, 127.15] },
  namhae: { name: '남해 마을', home: '대한민국', at: [35.2, 128.2] },
  fuji: { name: '후지 마을', home: '일본', at: [35.7, 137.4] },
  kyushu: { name: '규슈 마을', home: '일본', at: [32.8, 131] },
  hwangha: { name: '황허 마을', home: '중국', at: [34.9, 113.1] },
  janggang: { name: '창장 마을', home: '중국', at: [31.2, 119.3] },
};
const PRICES = { special: 10, abroad: 22, athome: 6, plain: 1, supply: 3 }; // 특산물 사기, 다른 나라 특산물 팔기, 그 나라 특산물 되팔기, 재료 팔기, 재료 사기
const PLAN_AFTER = 3; // 부탁을 이만큼 들어주면 설계도를 준다.

const SHIP_AFTER = 2; // 나라마다 부탁을 이만큼씩 들어주면 큰 범선 설계도를 받는다.

// 나라마다 큰 범선 설계도를 얼마나 채웠는지. done: 마을마다 들어준 부탁 수 → { ready, text }
function shipPlanOf(done) {
  const parts = Object.keys(COUNTRIES).map((home) => {
    const helps = Object.entries(VILLAGES).reduce((sum, [id, village]) => sum + (village.home === home ? done[id] || 0 : 0), 0);
    return [home, Math.min(helps, SHIP_AFTER)];
  });
  const ready = parts.every(([, n]) => n >= SHIP_AFTER);
  return { ready, text: ready ? '큰 범선 설계도를 받았어요' : `큰 범선 설계도: ${parts.map(([home, n]) => `${home} ${n}/${SHIP_AFTER}`).join(', ')}` };
}

// 몇 번째 부탁인지에 따라 정해진다. { item, n, text, pay }
function requestOf(id, done) {
  const { home } = VILLAGES[id];
  const abroad = Object.keys(COUNTRIES).filter((name) => name !== home).map((name) => COUNTRIES[name].special);
  if (Object.values(VILLAGES).findIndex(({ name }) => name === VILLAGES[id].name) % 2) abroad.reverse();
  const list = [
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
  return { item, n, text, pay: { wood: 3, stone: 4, water: 3 }[item] * n + 4 || 32 * n };
}

/* ---------- 마을을 땅에 놓기 ---------- */

// 돌려주는 것: { list: [{ id, name, home, up, folk 마을 사람 }], show(부탁을 들어준 수), update }
function buildVillages({ scene, mergeGeometries, paint, heightAt, nature, homes, radius }) {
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
      if (fits) nature.around(up, 0.03, (node, distance) => { if (node.kind === 'mountain' && distance < node.size * 0.8 + 9 * BODY) fits = false; });
      if (fits) return up;
    }
    return start;
  };
  const facing = (a, b) => b.clone().sub(a).normalize();
  // 북쪽에 큰 집, 둘레에 초가집. 남쪽은 들어오는 길로 비워둔다.
  const SPOTS = [[-66, 5.2], [66, 5.2], [-118, 5.4], [118, 5.4], [-36, 7.6], [36, 7.6]].map(([angle, far]) => [Math.sin((angle * Math.PI) / 180) * far, Math.cos((angle * Math.PI) / 180) * far]);
  const list = Object.entries(VILLAGES).map(([id, { name, home, at }]) => {
    const up = settle(at);
    nature.clear(up, 9.4 * BODY);
    const folk = { mesh: buildFolk(mergeGeometries, paint, home), up: from(up, 1.5, -1.6) };
    scene.add(folk.mesh);
    const hall = from(up, 0, 5.4);
    homes.add({ kind: COUNTRIES[home].house, up: hall, way: facing(hall, up) });
    homes.add({ kind: 'fire', up: from(up, 0, 0), way: facing(up, folk.up) });
    return { id, name, home, up, folk, huts: [], node: { kind: 'folk', up: folk.up, size: BODY, village: id } };
  });
  const [side, look] = [new THREE.Vector3(), new THREE.Vector3()];
  const basis = new THREE.Matrix4();
  const turned = new THREE.Quaternion();
  return {
    list,
    // 부탁을 들어줄수록 집이 늘어난다. seconds가 있으면 새 집이 솟아오른다.
    show(done, rise = false) {
      list.forEach((village) => {
        const many = Math.min(2 + (done[village.id] || 0), SPOTS.length);
        while (village.huts.length > many) homes.remove(village.huts.pop());
        while (village.huts.length < many) {
          const [x, z] = SPOTS[village.huts.length];
          const up = from(village.up, x, z);
          village.huts.push(homes.add({ kind: 'hut', up, way: facing(up, village.up), built: rise ? 0 : 1 }));
        }
      });
    },
    update({ away, me, clock, seconds }) {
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

// store: 가방과 짐칸, deal(물건, 개수, 하나 값): 개수가 +면 사고 -면 판다. give(마을): 부탁 들어주기
function buildTalk({ game, store, deal, give, closed }) {
  const find = (id) => document.getElementById(id);
  const talk = find('talk');
  let now = null;
  let rows = [];
  let bulk = 1; // 한 번에 사고파는 개수
  find('talkGive').addEventListener('click', () => {
    give(now);
    refresh();
  });
  find('goods').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    deal(button.dataset.item, Number(button.dataset.n), Number(button.dataset.price));
    refresh();
  });
  const steps = [1, 10, STACK].map((n) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `${n}개`;
    button.addEventListener('click', () => {
      bulk = n;
      refresh();
    });
    find('bulk').append(button);
    return [n, button];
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
    find('talkMoney').textContent = `내 돈 ${game.money}냥${store.open() ? ', 짐칸도 써요' : ''}`;
    find('talkText').textContent = `${text} ${ITEMS[item].name} ${n}개를 가져다줄래요?`;
    find('talkNeed').innerHTML = `${svgOf(ITEMS[item].icon)}<span>${Math.min(store.have(item), n)}/${n}</span>`;
    find('talkNeed').classList.toggle('short', store.have(item) < n);
    find('talkPay').textContent = `${pay}냥을 드릴게요`;
    find('talkGive').disabled = store.have(item) < n;
    find('talkGive').textContent = store.have(item) < n ? '아직 모자라요' : '건네주기';
    find('talkPlan').textContent = game.plans[house] ? `${RECIPES[house].name} 설계도를 받았어요` : `${Math.max(PLAN_AFTER - done, 1)}번 더 도와주면 ${RECIPES[house].name} 설계도를 드려요`;
    find('talkShip').textContent = game.boat?.kind === 'galleon' ? '' : shipPlanOf(game.villages).text;
    steps.forEach(([n, button]) => button.setAttribute('aria-pressed', String(n === bulk)));
    rows.forEach(({ id, line, buy, sell }) => {
      line.querySelector('.own').textContent = `${store.have(id)}개`;
      price(buy, id, '사기', buy && Math.min(Math.floor(game.money / Number(buy.dataset.price)), store.free(id)));
      price(sell, id, '팔기', store.have(id));
    });
  }
  function open(village) {
    now = village;
    const { special } = COUNTRIES[village.home];
    const all = Object.values(COUNTRIES).map((country) => country.special);
    rows = Object.keys(ITEMS).filter((id) => id === special || id === 'wood' || id === 'stone' || store.have(id) > 0 || all.includes(id)).sort((a, b) => (b === special) - (a === special)).map((id) => {
      const abroad = all.includes(id) && id !== special;
      const cost = (id === special && PRICES.special) || (['wood', 'stone'].includes(id) && PRICES.supply) || 0;
      const worth = (id === special && PRICES.athome) || (abroad && PRICES.abroad) || PRICES.plain;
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
