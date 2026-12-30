// 명소의 터마다 서 있는 표지판. 무엇이 설 자리인지는 그 이야기를 끝까지 들어야 알 수 있다.
// 마을이 바라는 명소: 이야기의 마지막 장을 맡기 전에는 아래의 글만 읽힌다. 어느 마을에 물어보면 되는지만 적고, 무엇인지는 적지 않는다.
// 바라는 마을이 없는 명소: 표지판에 이야기가 다 적혀 있어서, 읽으면 바로 퀘스트가 된다. title: 퀘스트의 제목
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
  basil: { text: '색은 아직 고르는 중이에요. 눈은 알아서 미끄러질 거예요. 볼가 마을의 눈 아가씨.' },
  kizhi: { text: '못은 두고 왔음. 나무끼리 꼭 맞물리니 없어도 됨. 믿기지 않으면 카렐리아 마을에 물어볼 것.' },
  empire: { text: '아침 해가 제일 먼저 닿을 자리. 까닭은 허드슨 마을의 할아버지가 알아요. 깨어 계신다면요.' },
  needle: { text: '착륙 환영. 접시 크기는 미리 알려주세요. 오리건 마을.' },
  opera: { text: '갈매기 합창단 연습 중. 무대는 아직이에요. 지휘자가 궁금하면 달링 마을로.' },
  flinders: { text: '시계 밑에서 만나기로 했는데 시계가 없어요. 벌써 한참 기다렸어요. 강을 따라 머레이 마을까지 가면 소식을 들을 수 있을까요?' },
  angkorwat: { title: '비칠 것이 없는 연못', text: '연못을 먼저 팠어요. 그런데 비칠 것이 없어서 하늘만 비추고 있어요. 연꽃 봉오리 같은 탑 다섯이면 물이 심심하지 않을 텐데요.' },
  burj: { title: '노을을 두 번 보는 법', text: '하루에 노을을 두 번 보고 싶어요. 땅에서 한 번 보고, 얼른 꼭대기로 올라가서 한 번 더요. 사막에 그만큼 높은 탑을 세울 사람을 찾아요.' },
  colosseum: { title: '서서 보는 구경꾼들', text: '구경거리는 많은데 앉을 데가 없어서 다들 까치발로 봐요. 오만 명이 앉아도 앞사람 머리에 안 가리게 둥글게 둘러 지어줘요. 사자는 안 불러도 돼요.' },
  bigben: { title: '모두가 지각하는 도시', text: '안개에 해가 가려서 온 도시가 지각을 해요. 멀리까지 들리는 종과 어디서나 보이는 시계가 있으면, 이제 핑계는 못 대겠죠.' },
  suez: { title: '바다에서 바다까지', text: '깃발을 따라 걸으면 이쪽 바다에서 저쪽 바다까지 낙타로 나흘. 배는 대륙을 빙 돌아서 몇 달. 모래만 치우면 하루면 될 텐데요. 삽을 든 사람 구함.' },
  panama: { title: '바다 둘의 허리띠', text: '이쪽은 대서양, 저쪽은 태평양. 허리띠만 한 땅을 사이에 두고 서로 얼굴도 몰라요. 배가 물 계단을 밟고 산을 넘게 해주면 어떨까요?' },
  channel: { title: '똑똑, 거기 누구 있어요', text: '밤마다 바다 밑에서 똑똑 소리가 나요. 섬나라 사람들도 이쪽으로 땅을 파고 있대요. 가운데에서 만나면 악수하기로 했어요.' },
  seikan: { title: '갈매기가 뒤로 나는 곶', text: '폭풍이 불면 배가 못 떠요. 북쪽 섬의 게가 보이는데 먹지를 못해요. 바다 밑은 바람이 안 분다던데, 거기로 걸어갈 수는 없을까요?' },
  sanxia: { title: '한숨 돌리고 싶은 강', text: '장마마다 화가 난 강물이 세 협곡을 뛰어 내려와요. 여기에 커다란 문을 달아 한숨 돌리게 해줘요. 얌전해진 강물은 힘이 아주 세대요.' },
  hoover: { title: '으르렁대는 협곡', text: '붉은 강이 협곡에서 으르렁대요. 밤마다 깜깜한 사막 마을에 저 힘을 나눠주고 싶어요. 활처럼 휜 벽이라면 버틸 수 있을지도 몰라요.' },
  aswan: { title: '나일강의 물그릇', text: '강물이 한 해는 넘치고 한 해는 말라요. 옛날 임금님들도 못 고친 버릇이에요. 돌산만 한 물그릇이 있으면 좋겠어요. 신전은 옮길 테니 걱정 말고요.' },
};
const SIGN_ICON = '<path d="M7 14h2.500v12H7zM18.500 14H21v12h-2.500z" fill="#6b4c34"/><path d="M2 4h24v13H2z" fill="#a9763f"/><path d="M4 6h20v9H4z" fill="#f3ead2"/><path d="M7 9h14M7 12h9" stroke="#7a6248" stroke-width="1.500" stroke-linecap="round"/>';

// 표지판을 읽는 창과, 큰일을 해냈을 때 뜨는 알림 창.
// needsHtml(재료들): 가진 개수와 드는 개수를 적은 글, go(명소): 터를 보러 가기, closed(): 닫힌 다음
// 돌려주는 것: { read({ id, title, text, name 명소의 이름, effect, stages 짓는 단계들, go 단추의 글 }) 모르는 명소면 title과 text만 준다, tell({ title, text, more, ok 단추의 글 }) }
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
    tell({ title, text, more, ok = '좋아요' }) {
      write('newsName', title);
      write('newsText', text);
      write('newsMore', more);
      write('newsOk', ok);
      open('news');
    },
  };
}
