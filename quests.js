// 퀘스트: 메뉴에서 여는 목록. 제목만 보이고, 누르면 지나온 이야기와 지금 부탁, 드는 재료가 펼쳐진다.
// 무엇을 받았는지는 life.js의 questsNow가 정하고, 여기서는 그리기만 한다. 이야기의 글은 tales.js에 있다.

// 명소를 짓는 단계마다 드는 재료. 퀘스트와 표지판(signs.js)이 같이 쓴다. stages: [{ name, done, needs, prize 다 하면 배우는 것 }]
const stagesHtml = (stages, needsHtml) => stages.map((stage) => `<li class="${stage.done ? 'done' : ''}"><b>${stage.name}</b>${stage.done ? '<span>다 했어요</span>' : `<p class="needs">${needsHtml(stage.needs)}</p>${stage.prize ? `<p class="prize">${stage.prize}</p>` : ''}`}</li>`).join('');

// list(): 받은 퀘스트들. needsHtml(재료들): 가진 개수와 드는 개수를 적은 글, show(퀘스트): 어디인지 보여주기, opened(): 열릴 때, closed(): 닫힐 때
// 퀘스트 하나: { id, title 제목, count 몇째 장인지('1/4'), ready 들어줄 수 있는지, past 지나온 장들 [{ name, thanks 그때 들은 말 }],
//   name 지금 장의 제목, text 부탁하는 말, todo 할 일, needs 드는 재료, stages 명소를 짓는 단계들 [{ name, done, needs, prize }], prize 들어주면 배우거나 받는 것, hint 무엇을 하면 되는지, go 보여주는 단추의 글(없으면 단추도 없다) }
// 돌려주는 것: { open, close, refresh, shown() 열려 있는지 }
function buildQuests({ list, needsHtml, show, opened, closed }) {
  const find = (id) => document.getElementById(id);
  const panel = find('quests');
  const lines = new Map(); // 퀘스트마다 { line, body, key 지금 적힌 글 }
  let unfolded = ''; // 펼쳐둔 퀘스트
  let now = [];
  const wordsOf = ({ past = [], name, text, todo, needs, stages, prize, hint, go }) => `
    ${name ? `<h3>${name}</h3>` : ''}${text ? `<p>${text}</p>` : ''}${todo ? `<p class="todo">${todo}</p>` : ''}
    ${needs?.length ? `<p class="needs">${needsHtml(needs)}</p>` : ''}
    ${stages ? `<ul class="steps">${stagesHtml(stages, needsHtml)}</ul>` : ''}
    ${prize ? `<p class="prize">들어주면 ${prize}</p>` : ''}${hint ? `<p class="hint-way">${hint}</p>` : ''}${go ? `<button type="button">${go}</button>` : ''}
    ${past.length ? `<ol>${past.map((step) => `<li><b>${step.name}</b><span>${step.thanks}</span></li>`).join('')}</ol>` : ''}`;
  function lineOf(id) {
    if (lines.has(id)) return lines.get(id);
    const line = document.createElement('li');
    line.innerHTML = '<details name="quest"><summary><b></b><span></span></summary><div></div></details>';
    const [details, title, count, body] = ['details', 'b', 'span', 'div'].map((name) => line.querySelector(name));
    details.addEventListener('toggle', () => {
      if (details.open) unfolded = id;
      else if (unfolded === id) unfolded = '';
    });
    body.addEventListener('click', (event) => {
      if (event.target.closest('button')) show(now.find((quest) => quest.id === id));
    });
    lines.set(id, { line, details, title, count, body, key: '' });
    return lines.get(id);
  }
  // 글이 달라진 퀘스트만 다시 쓴다. 펼쳐둔 것은 그대로 둔다.
  function refresh() {
    if (panel.hidden) return;
    now = list();
    const rows = now.map((quest) => {
      const { line, details, title, count, body, ...row } = lineOf(quest.id);
      const words = wordsOf(quest);
      const key = `${quest.title}${quest.count}${quest.ready}${words}`;
      if (row.key !== key) {
        lines.get(quest.id).key = key;
        title.textContent = quest.title;
        count.textContent = quest.count;
        body.innerHTML = words;
        details.classList.toggle('ready', Boolean(quest.ready));
      }
      return line;
    });
    const box = find('questList');
    if (rows.length !== box.children.length || rows.some((line, i) => box.children[i] !== line)) box.replaceChildren(...rows);
    find('questNone').hidden = rows.length > 0;
  }
  function open() {
    opened();
    panel.hidden = false;
    refresh();
    // 하나뿐이면 바로 펼친다.
    if (now.length === 1) lines.get(now[0].id).details.open = true;
    panel.scrollTop = 0;
    find('questTitle').focus({ preventScroll: true });
  }
  function close() {
    if (panel.hidden) return;
    panel.hidden = true;
    closed();
  }
  find('questClose').addEventListener('click', close);
  return { open, close, refresh, shown: () => !panel.hidden };
}
