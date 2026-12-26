// 명소의 터마다 서 있는 표지판. 무엇이 설 자리인지는 그 이야기를 끝까지 들어야 알 수 있다.
// 마을이 바라는 명소: 이야기의 마지막 장을 맡기 전에는 아래의 글만 읽힌다. 어느 마을에 물어보면 되는지만 적고, 무엇인지는 적지 않는다.
// 마을이 없는 나라의 명소(asks.js의 SIGHTS에 find가 있는 곳): 표지판에 이야기가 다 적혀 있어서, 읽으면 바로 의뢰가 된다. title: 의뢰의 제목
const SIGNS = {
  gyeongbok: { text: '빈 마당이오. 그래도 비질은 하루도 거르지 않소. 까닭이 궁금하면 한강 마을에 물으시오.' },
  himeji: { text: '재는 중. 줄을 밟지 마시오. 규슈 마을의 늙은 목수.' },
  heaven: { text: '쉿. 위에서 듣고 있을지도 몰라요. 궁금하면 황허 마을로.' },
  huanghe: { text: '예약석. 손님은 아직 오는 중이에요. 창장 마을 주막 주인.' },
  greatwall: { text: '글씨가 모래에 닳아서 "이어진다"만 읽혀요. 둔황 마을 사람이라면 나머지를 알지도 몰라요.' },
  registan: { text: '모래 조심. 이 밑에 넓고 반짝이는 것이 누워 있음. 사마르칸트 마을.' },
  taj: { text: '꿈에서 본 자리가 여기예요. 깨우지 마세요. 구자라트 마을의 잠꾸러기.' },
  meenakshi: { text: '한 번도 눈을 깜빡이지 않고 이 자리를 지켜보는 분이 계세요. 타밀 마을.' },
  pyramid: { text: '고양이님 말씀. "비켜." 나머지는 나일 마을에 물어볼 것.' },
  eiffel: { text: '높으신 분들의 허락을 기다리는 중. 만지지 마시오. 보르도 마을 위원회.' },
  inca: { text: '여기 살던 분이 요즘 부쩍 바쁘세요. 까닭은 나스카 마을 사람이 알아요.' },
  angkorwat: { title: '비칠 것이 없는 연못', text: '연못을 먼저 팠어요. 그런데 비칠 것이 없어서 하늘만 비추고 있어요. 연꽃 봉오리 같은 탑 다섯이면 물이 심심하지 않을 텐데요.' },
  opera: { title: '갈매기 합창단의 무대', text: '갈매기 합창단이 날마다 연습하는데 무대가 없어요. 조개껍데기를 포갠 것 같은 지붕이면 노래가 바다까지 굴러갈 거예요.' },
  basil: { title: '눈이 쌓이지 않는 지붕', text: '지붕의 눈을 치우다 보면 봄이 와요. 양파처럼 둥근 지붕이면 눈이 알아서 미끄러지지 않을까요? 색은 고르다가 그냥 다 넣기로 했어요.' },
  burj: { title: '노을을 두 번 보는 법', text: '하루에 노을을 두 번 보고 싶어요. 땅에서 한 번 보고, 얼른 꼭대기로 올라가서 한 번 더요. 사막에 그만큼 높은 탑을 세울 사람을 찾아요.' },
  colosseum: { title: '서서 보는 구경꾼들', text: '구경거리는 많은데 앉을 데가 없어서 다들 까치발로 봐요. 오만 명이 앉아도 앞사람 머리에 안 가리게 둥글게 둘러 지어줘요. 사자는 안 불러도 돼요.' },
  bigben: { title: '모두가 지각하는 도시', text: '안개에 해가 가려서 온 도시가 지각을 해요. 멀리까지 들리는 종과 어디서나 보이는 시계가 있으면, 이제 핑계는 못 대겠죠.' },
  empire: { title: '위로만 자라는 집', text: '땅이 비싸서 위로 짓기로 했어요. 그런데 옆집이 자꾸 따라 올라와요. 따라올 엄두도 못 내게 하늘을 긁어줘요.' },
  needle: { title: '냅킨에 그린 그림', text: '박람회 손님들이 구름 위에서 차를 마시고 싶대요. 가는 다리 셋에 접시를 하나 얹으면 어떨까요? 냅킨이 작아서 그림은 여기까지예요.' },
  kizhi: { title: '못을 두고 온 목수', text: '목수가 못을 두고 왔어요. 그런데 나무끼리 꼭 맞물리니까 못이 없어도 되던데요? 지붕을 스물두 개 얹어도 되나 내기를 했어요.' },
  flinders: { title: '시계 밑에서 만나요', text: '시계 밑에서 만나기로 했는데 시계가 없어요. 벌써 한참 기다렸거든요. 역도 같이 지어주면 기차를 타고 올게요.' },
};
const SIGN_ICON = '<path d="M7 14h2.500v12H7zM18.500 14H21v12h-2.500z" fill="#6b4c34"/><path d="M2 4h24v13H2z" fill="#a9763f"/><path d="M4 6h20v9H4z" fill="#f3ead2"/><path d="M7 9h14M7 12h9" stroke="#7a6248" stroke-width="1.500" stroke-linecap="round"/>';

// 표지판을 읽는 창과, 큰일을 해냈을 때 뜨는 알림 창.
// needsHtml(재료들): 가진 개수와 드는 개수를 적은 글, go(명소): 터를 보러 가기, closed(): 닫힌 다음
// 돌려주는 것: { read({ id, title, text, name 명소의 이름, effect, stages 짓는 단계들, go 단추의 글 }) 모르는 명소면 title과 text만 준다, tell({ title, text, more }) }
function buildSigns({ needsHtml, go, closed }) {
  const find = (id) => document.getElementById(id);
  let now = '';
  const write = (id, text) => {
    find(id).textContent = text || '';
    find(id).hidden = !text;
  };
  const open = (id) => {
    find(id).returnValue = '';
    find(id).showModal();
  };
  find('sign').addEventListener('close', () => {
    closed();
    if (find('sign').returnValue === 'go') go(now);
  });
  find('news').addEventListener('close', closed);
  return {
    read({ id, title, text, name, effect, stages, go: verb }) {
      now = id;
      write('signName', title);
      write('signText', text);
      write('signWhat', name);
      write('signGift', effect);
      find('signSteps').innerHTML = stages ? stagesHtml(stages, needsHtml) : '';
      write('signGo', verb);
      open('sign');
      find('sign').scrollTop = 0;
    },
    tell({ title, text, more }) {
      write('newsName', title);
      write('newsText', text);
      write('newsMore', more);
      open('news');
    },
  };
}
