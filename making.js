// 가방과 만들기: 담는 것, 만들 수 있는 것, 그리고 그 화면

// 가방에 담는 것
const ITEMS = {
  wood: { name: '나무', icon: '<path d="M4 19 17 6l5 5L9 24z" fill="#a9763f"/><ellipse cx="6.500" cy="21.500" rx="3.600" ry="3.600" fill="#e6c48c"/><circle cx="6.500" cy="21.500" r="1.500" fill="#b98a4c"/>' },
  stone: { name: '돌', icon: '<path d="m4 20 3-9 8-5 7 4 3 8-5 5H8z" fill="#a4a7ab"/><path d="m7 11 8-5 7 4-8 4z" fill="#c9ccd0"/>' },
  water: { name: '물', icon: '<path d="M14 3c5 7 8 10 8 14a8 8 0 0 1-16 0c0-4 3-7 8-14z" fill="#55b7e0"/><path d="M10 17a4 4 0 0 0 4 4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' },
};

// 만들 수 있는 것. needs: 드는 재료, months: 걸리는 달 수, seconds: 만드는 모습을 보는 시간(초)
const RECIPES = {
  axe: {
    name: '돌도끼', called: '돌도끼를', effect: '나무를 더 빨리 베고 하나 더 얻어요', needs: { wood: 3, stone: 2 }, months: 0.5, takes: '보름', seconds: 2.6,
    icon: '<path d="M6 25 17 9l3 2L9 26z" fill="#a9763f"/><path d="M13 4c5-2 10 0 12 5l-5 5-8-6z" fill="#a4a7ab"/><path d="M13 4c5-2 10 0 12 5l-3 1c-2-3-5-4-9-3z" fill="#d3d6d9"/>',
  },
  pick: {
    name: '돌곡괭이', called: '돌곡괭이를', effect: '돌을 더 빨리 캐고 하나 더 얻어요', needs: { wood: 3, stone: 3 }, months: 0.5, takes: '보름', seconds: 2.6,
    icon: '<path d="M5 24 17 9l3 2L8 26z" fill="#a9763f"/><path d="M6 6c8-4 17 1 19 12-4-6-8-9-13-9z" fill="#a4a7ab"/><path d="M6 6c8-4 17 1 19 12-3-7-9-11-19-12z" fill="#d3d6d9"/>',
  },
  raft: {
    name: '뗏목', called: '뗏목을', effect: '가까운 바다를 건너요', needs: { wood: 12, water: 2 }, months: 2, takes: '두 달', seconds: 5,
    icon: '<path d="M14 3v15" stroke="#8a5c34" stroke-width="2"/><path d="M15 4c6 2 7 7 6 11h-6z" fill="#efe3c4"/><path d="M3 18h22v3H3z" fill="#c08a4e"/><path d="M4 21h20v3H4z" fill="#a9763f"/><path d="M8 17v8M20 17v8" stroke="#e6d3a4" stroke-width="1.500"/>',
  },
};
const svgOf = (icon) => `<svg viewBox="0 0 28 28" aria-hidden="true">${icon}</svg>`;

// 가방 화면. game: 지금 상태, blocked(이름) → 지금 만들 수 없는 까닭(없으면 ''), make(이름), drop(물건), closed()
// 돌려주는 것: { refresh, toggle, close, ready() }
function buildPack({ game, size, blocked, make, drop, closed }) {
  const find = (id) => document.getElementById(id);
  const pack = find('pack');
  const carried = () => Object.values(game.bag).reduce((sum, n) => sum + n, 0);
  const enough = (id) => Object.entries(RECIPES[id].needs).every(([item, n]) => game.bag[item] >= n);
  const owned = (id) => Boolean(game.tools[id]);
  const add = (list, html) => {
    const line = document.createElement('li');
    line.innerHTML = html;
    list.append(line);
    return line;
  };

  // 아래에 늘 보이는 줄
  const counts = Object.fromEntries(Object.entries(ITEMS).map(([id, { name, icon }]) => [id, add(find('items'), `${svgOf(icon)}<span>${name} <b></b></span>`)]));
  const marks = Object.fromEntries(['axe', 'pick'].map((id) => {
    const line = add(find('items'), `${svgOf(RECIPES[id].icon)}<span>${RECIPES[id].name}</span>`);
    line.className = 'tool';
    return [id, line];
  }));

  // 칸 하나에 물건 하나
  const cells = Array.from({ length: size }, () => add(find('cells'), '<button type="button"></button>').firstElementChild);
  find('cells').addEventListener('click', (event) => {
    const item = event.target.closest('button')?.dataset.item;
    if (item) drop(item);
  });

  const cards = Object.fromEntries(Object.entries(RECIPES).map(([id, { name, effect, needs, takes, icon }]) => {
    const card = add(find('recipes'), `
      <div class="face">${svgOf(icon)}</div>
      <div class="words"><h3>${name} <span class="have">가지고 있어요</span></h3><p>${effect}</p>
        <p class="needs">${Object.keys(needs).map((item) => `<span data-need="${item}">${svgOf(ITEMS[item].icon)}<span></span></span>`).join('')}<span>${takes}</span></p>
      </div>
      <button type="button"></button>`);
    const button = card.querySelector('button');
    button.addEventListener('click', () => make(id));
    return [id, { card, button }];
  }));

  function refresh() {
    const total = carried();
    const full = total >= size;
    Object.entries(counts).forEach(([id, line]) => {
      line.querySelector('b').textContent = game.bag[id];
      line.classList.toggle('none', game.bag[id] === 0);
    });
    Object.entries(marks).forEach(([id, line]) => { line.hidden = !owned(id); });
    find('room').textContent = full ? `가방이 꽉 찼어요 ${total}/${size}` : `가방 ${total}/${size}`;
    find('room').classList.toggle('full', full);
    find('open').classList.toggle('ready', Object.keys(RECIPES).some((id) => enough(id) && !owned(id) && !(id === 'raft' && game.raft)));
    if (pack.hidden) return;

    find('packRoom').textContent = `${total}/${size}`;
    const things = Object.entries(game.bag).flatMap(([id, n]) => Array(n).fill(id));
    cells.forEach((cell, i) => {
      const id = things[i] || '';
      if ((cell.dataset.item || '') === id && cell.dataset.item !== undefined) return;
      cell.dataset.item = id;
      cell.disabled = !id;
      cell.innerHTML = id ? svgOf(ITEMS[id].icon) : '';
      cell.setAttribute('aria-label', id ? `${ITEMS[id].name} 하나 버리기` : '빈칸');
      cell.title = id ? `${ITEMS[id].name} 하나 버리기` : '';
    });
    Object.entries(cards).forEach(([id, { card, button }]) => {
      Object.entries(RECIPES[id].needs).forEach(([item, n]) => {
        const need = card.querySelector(`[data-need="${item}"]`);
        need.lastElementChild.textContent = `${Math.min(game.bag[item], n)}/${n}`;
        need.setAttribute('aria-label', `${ITEMS[item].name} ${n}개 중 ${Math.min(game.bag[item], n)}개`);
        need.classList.toggle('short', game.bag[item] < n && !owned(id));
      });
      const why = owned(id) ? '가지고 있어요' : (!enough(id) && '재료가 모자라요') || blocked(id);
      card.classList.toggle('owned', owned(id));
      button.disabled = Boolean(why);
      button.classList.toggle('main', !why);
      button.textContent = why || (id === 'raft' && game.raft ? '새로 만들기' : '만들기');
      button.setAttribute('aria-label', `${RECIPES[id].name}, ${button.textContent}`);
    });
  }
  function close() {
    if (pack.hidden) return;
    pack.hidden = true;
    find('open').setAttribute('aria-expanded', 'false');
    closed();
  }
  function toggle() {
    if (!pack.hidden) {
      close();
      return;
    }
    pack.hidden = false;
    find('open').setAttribute('aria-expanded', 'true');
    refresh();
    find('packTitle').focus({ preventScroll: true });
  }
  find('open').addEventListener('click', toggle);
  find('packClose').addEventListener('click', close);
  return { refresh, toggle, close, enough };
}
