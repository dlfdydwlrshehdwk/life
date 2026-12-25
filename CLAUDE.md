# 인생지구본 작업 안내

혼자 하는 3D 브라우저 게임. 태어날 나라를 고르고 15살부터 80살까지 살면서 재료를 모으고, 집을 짓고, 지구를 꾸민다.

- 게임 기획, 정해진 규칙과 숫자, 다음 할 일은 [DESIGN.md](DESIGN.md)에 있다. 기능을 만들기 전에 먼저 읽는다.
- 이 파일에는 코드 구조와 작업 규칙만 적는다.
- 단계가 끝나거나 규칙이 바뀌면 두 파일도 같이 고친다.

## 작업 규칙

- 답변, 화면 글자, 코드 주석은 모두 한국어로 쓴다. 화면 글자는 해요체.
- 즉시실행함수(IIFE)를 쓰지 않는다. `setTimeout`도 쓰지 않고 `frame(now)`의 시간이나 CSS 애니메이션으로 처리한다.
- HTML, CSS, JS는 파일을 나눈다. 빌드 과정은 없다.
- 흔한 UI는 직접 짜지 말고 검증된 라이브러리를 쓴다(예: 슬라이더는 Swiper). 인터넷은 항상 된다고 보고 CDN을 써도 된다.
- 한 단계를 만들면 사용자가 직접 해보고, 재미없는 부분을 고친 뒤 다음으로 간다.
- git은 이 폴더(`life/`)만 연결되어 있고 커밋은 사용자가 직접 한다. 시키지 않으면 커밋하지 않고, 끝날 때 한국어 커밋 메시지를 추천한다.
- **이 폴더(`life/`) 안에서만 작업한다.** 게임에 필요한 파일은 모두 여기에 있다. 바깥 폴더의 파일은 다른 작업물이니 읽거나 고칠 필요가 없다.

## 실행

`life.html`을 브라우저로 열면 된다(`file://`도 된다). Three.js 0.170.0을 CDN에서 불러온다.

## 파일

일반 `<script defer>`라서 모든 파일이 전역 이름을 같이 쓴다. 이름이 겹치지 않게 하고, 새 파일은 `life.html`에 순서를 맞춰 넣는다. 아래가 불러오는 순서다.

| 파일 | 맡은 일 | 고칠 일이 많은 곳 |
|---|---|---|
| `tools.js` | 숫자 계산, 위도·경도 바꾸기, 모형 조립 도구(`landmarkKit`) | `BODY`(사람 키) |
| `earth-data.js`, `countries-data.js` | 땅 모양과 국경 데이터. 손으로 고치지 않는다 | |
| `daylight.js` | 낮밤, 해와 달 | `NIGHT_LOOK` |
| `clouds.js` | 구름 | `CLOUD_LOOK` |
| `earth.js` | 땅, 바다, 산을 뺀 땅 높이, 해안까지 거리(`coastAt`), 계절과 안개 셰이더(`shadeWorld`) | `EARTH_LOOK` |
| `peaks.js` | 이름난 산 25곳: 자리, 크기, 모양, 색, 그 나라다운 것, 오르는 조건 | `PEAKS` |
| `mountains.js` | 산줄기의 산마다 다른 모습, 산비탈까지 센 높이(`heightAt`), 가파른 정도, 건물을 피해 세우기, 꼭대기의 깃발 | `CLIMB`, `RANGE_LOOKS` |
| `nature.js` | 나무·바위·샘·철광맥, 채집 규칙, 심은 나무, 부딪힘 칸 | `NATURE_LOOK`, `GATHER`, `IRON` |
| `paths.js` | 걸어갈 길 찾기: 건물, 가파른 산, 바다를 돌아가는 길 | `PATHS` |
| `walker.js` | 캐릭터 모형과 동작, 손에 드는 도구 | `TOOL_MODELS`, `TOOL_REST` |
| `lands.js` | 어느 고장에 어떤 동물이 사는지, 야생마 초원과 말의 품종 | `LANDS`, `SACRED`, `PLAINS`, `wildAt` |
| `beasts.js` | 동물 모형과 움직임, 사람을 대하는 태도, 내 말 | `HERD_LOOK`, `BEASTS`, `BEAST_MODELS`, `HORSE` |
| `homes.js` | 집, 일터, 꾸밀 거리 모형, 놓기, 층 쌓기, 멀리서 크게 그리기, 굴뚝 연기(`buildSmoke`), 유적 | `HOME_MODELS`, `HOME_SIZE`, `STOREY` |
| `flats.js` | 크게 키운 건물의 모형: 나라마다 다른 아파트, 철공소, 공장 | `FLAT_NAMES`, `HOME_MODELS`에 더하는 것 |
| `rides.js` | 탈것마다의 값과 모형, 물결, 물거품 | `RIDES`, `RIDE_MODELS` |
| `sky.js` | 계절 바람(`windAt`), 열기구 모형, 바람결 | `WIND_LOOK` |
| `village.js` | 마을 자리, 부탁, 사고팔기, 이야기 화면 | `COUNTRIES`, `VILLAGES`, `PRICES`, `requestOf`, `SHIP_AFTER` |
| `making.js` | 물건, 제작법, 건물을 키우는 차례, 가방과 짐칸(`buildStore`), 만들기 화면 | `ITEMS`, `RECIPES`, `GROWS` |
| `ranch.js` | 기르는 동물: 목장과 마구간 모형, 새끼 낳기, 울타리 안에서 지내기, 밧줄에 묶여 따라오기 | `RANCH`, `HOME_MODELS`에 더하는 것 |
| `heli.js` | 헬리콥터와 헬기장 모형, 조립하는 모습 세 단계, 동물을 줄에 매달기(`buildSling`) | `HELI`, `HOME_MODELS`에 더하는 것 |
| `mines.js` | 광산: 산맥마다 나는 것, 한 달에 캐는 양, 광산·발전소·종탑·옥 사자상 모형, 광물 더미 | `ORES`, `VEINS`, `HOME_MODELS`에 더하는 것 |
| `roads.js` | 내가 깐 길: 모양, 길끼리 이어졌는지, 따라가는 차례, 길가의 등불 | `ROAD` |
| `town.js` | 내 마을: 이웃이 이사 오기, 이웃의 소원, 마을이 커지는 단계, 일터에 재료 쌓이기, 창고에 모으기, 이웃 모습과 말 | `TOWN`, `WISHES`, `STAGES`, `NAMES`, `chatOf` |
| `todos.js` | 다음 할 일: 무엇을 어떤 순서로 권할지 | `TODOS`, `ENDLESS` |
| `story.js` | 살아온 기록, 되감기, 칭호, 결과 화면 | `FILM`, `lifeOf` |
| `life.js` | 게임 본체: 상태, 조작, 카메라, 저장, 매 프레임 | `LIFE`, `SHARP`, `HOMES` |

`life.js`의 `init()` 안은 이 순서로 나뉜다: 상태 → 화면 글자 → 다음 할 일 → 유적 → 이야기 적기 → 시작과 저장 → 되감기와 엔딩 → 걷기와 산 오르기 → 배 → 하늘 → 말과 묶은 동물(마구간, 목장) → 철산과 초원 → 마을 → 일터와 이웃 → 집 자리 고르기 → 길 깔기 → 건물 창 → 만들기 → 채집 → 누르기·끌기·확대 → 마을 이름표 → 일터와 이웃 이름표 → 카메라와 빛 → `frame`.

## 알아둘 것

**크기.** 지구 반지름은 `RADIUS`(0.4624), 사람 키는 `BODY`(0.0005). 새 모형은 사람 키를 1로, 바닥을 원점으로, 앞(문)을 +Z로 만들고 게임에서 `BODY`를 곱한다. 산만 예외다. 키 1은 실제 지구로 약 6.9km다.

**자리.** 위치는 지구 중심에서 그 자리를 향하는 길이 1짜리 벡터 `up`으로 적는다. `direction(위도, 경도)`로 만들고 `spotOf(up)`으로 되돌린다. `heightAt(up)`이 0이면 바다다. **`heightAt`은 산비탈의 높이까지 센다.**

**산.** 산은 막힌 벽이 아니라 땅의 일부다. `mountains.at(자리)`가 `{ m 산, rise 땅에서 솟은 높이(키), k 산 높이의 몇 배인지 }`를 주고(산이 아니면 `null`), `steepAt(자리)`가 기울기(1이면 45도), `onTrail(자리)`이 산길 위인지, `gentle(자리)`가 동물이 다닐 만한지 알려준다. 산은 두 가지다: 산줄기의 산(`RANGE_LOOKS`, 자리는 `earth.js`의 `RANGES` 그대로)과 이름난 산(`PEAKS`, `id`가 있고 `mountains.peaks`에 있다). `nature.nodes`에 있는 `mountain`은 번호를 맞추려고 남겨둔 것이라 그리지도 막지도 않는다. 건물, 마을, 유적에 걸리는 산은 `mountains.fit(비워둘 곳들)`이 그만큼 작게 세우고(`m.k`, 1이면 제 크기), 너무 작아지면 없앤다(`m.k`가 0). 그래서 산을 다룰 때는 `k`가 0이 아닌지 본다. 내가 지은 건물과 유적 때문에 줄이는 것은 산비탈이 정말 닿을 때(`touches`)뿐이라, 산기슭에 새로 지어도 산이 작아지지 않는다. `fit`은 `begin`에서 건물을 더하기 전에, 그리고 유적이 바뀔 때 부른다. 산이 커지기 전의 저장은 `peaks` 칸이 없고, 그러면 `toFoot`이 나와 동물을 산기슭으로 옮긴다. 산비탈인지는 `onSlope(자리)`로 묻고, 여기에는 집, 길, 내려앉기가 안 된다(나무는 된다).

**산에 두는 건물.** 절, 산장, 천막은 `PEAKS`의 `props`에서 `put(x, z, 각도, 만들기, { base, say, … })`로 놓는다. `base: [반너비, 반깊이, 돌 색]`을 꼭 준다. 그러면 가까이에서(`near`) 가장 평평한 자리를 찾아 앉히고, 남는 기울기는 돌 축대와 계단으로 메운다. 주지 않으면 비탈에 반쯤 파묻힌다. `say`는 눌렀을 때 하는 말이다. 내가 지은 집과 헷갈리지 않게 무엇인지 적는다. 이것들은 `mountains.peaks[].sights`에 있고, 자리를 옮긴 것은 `seats`에 남아 부딪힘 칸(`solids`)도 따라 옮긴다. 멀리서 크게 그린 집은 산에 파묻히지 않게 `homes`가 `mountains.hillsBy`를 보고 산 반대쪽으로 조금 비켜 그린다(실제 자리는 그대로다).

**걸어가는 길.** 땅을 눌러 걸을 때는 `wayTo(goal)`이 지금 향할 자리를 준다. 곧게 갈 수 없으면 `paths.find`가 건물, 가파른 산, 바다를 돌아가는 길을 찾아 `goal.path`에 넣는다. 걸을 때 부딪히는 크기는 `wallOf(node)`다. 내가 지은 건물은 차지하는 땅(`size`)보다 작은 `slim`배(기본 0.8, `HOME_SIZE`에 적는다)만 막아서, 붙여 지은 건물 사이로도 지나간다. 남은 거리는 `leftTo(goal)`로 잰다.

**건물 누르기.** 건물은 눌러도 창이 뜨지 않는다. 집이 촘촘하면 바닥 대신 건물이 눌려서 걷기 어려웠기 때문이다. `homes.hitBy(시선)`이 정말로 맞은 건물만 돌려주고, 누르면 `openSpot(자리)`가 찾은 가장 가까운 빈 땅으로 걸어가면서 `me.looked`(`{ item, goal }`)에 적는다. 그 건물이나 바로 곁의 건물은 `#look` 단추('○○ 보기', V)로만 `openBuilding`을 연다. 단추를 보여주는 것은 `showLook`, 누른 건물을 밝히는 것은 `homes.glow`다. 건물을 눌러서 바로 무엇이 뜨게 만들지 않는다.

**재료창.** 오른쪽 아래의 `.stuff`에 있다. 가방 단추(`#sackGo`, B)를 누르면 `openSack`이 `#sack`을 접고 편다. 어느 쪽이었는지는 `localStorage`의 `life-globe-sack`에 남고, 없으면 넓은 화면에서만 펼친다. 만들기 화면이 열려 있는 동안에는 숨고, 작은 화면에서는 지을 자리를 고르기 시작하면 접힌다.

**작은 화면의 메뉴.** 폭 700px이나 높이 500px 이하(`narrow()`, `life.css` 맨 아래의 `@media`와 같은 조건)에서는 나이, 할 일, 처음부터 다시 하기가 톱니바퀴(`#gear`)를 눌러야 나오는 `#menu` 안에 있다. PC에서는 `#menu`가 `display: contents`라 예전처럼 왼쪽 위와 오른쪽 위에 놓인다. 열고 닫는 것은 `openMenu`다. 열려 있을 때 지구를 누르면 닫기만 하고 걷지 않는다. 메뉴가 닫혀 있는 동안 새 할 일이 생기면 `todo.news`로 한 번 말해주고 톱니바퀴에 점(`#gearDot`)을 찍는다. 화면에 늘 떠 있는 것을 폰에 더하지 않는다.

**오르기.** 규칙은 `CLIMB`에, 막는 까닭은 `BARS`에 있다. `walk`가 한 걸음 앞을 `barAt`에 물어보고 막히면 `me.bar`에 까닭을 적고 말로 알려준다. 가파르면 `me.cling`이 참이 되고 `walker`의 `climb` 동작을 쓴다. 꼭대기에서 `summitHere`가 단추를 내고 `plantFlag`가 꽂는다. 꽂은 산은 `game.peaks`(이름 목록), 만난 산은 `game.met`에 있다. 처음 만나면 `meetPeak`이 `cam.show`를 넣어 산 전체를 보여주고, 그동안 움직임이 멈춘다. `moveCamera`의 `liftOver`는 산이 나를 가리지 않게 더 내려다보게 한다.

**동물과 말.** 들판의 동물은 `beasts.list`에 있고 저장하지 않는다. 채집은 나무와 같은 길을 지나고, `beast: true`면 `keeperOf(node)`가 `nature` 대신 `beasts`를 준다(`pick`, `bend`, `drop`, `remove` 이름이 같다). `GATHER`의 `must`는 없으면 아예 못 하는 도구다. `BEASTS`의 `calm`은 다가가도 달아나지 않는 순한 동물이고, 처음 맞을 때 `beasts.strike`가 `bolt` 빠르기로 잠깐 달아나게 한다. 그러면 `work`가 때린 횟수를 `node.hits`에 남기고 다시 쫓아간다. 지금 데리고 다니는 말은 `game.horse`(`{ up, way, aboard, breed, look }`)이고 `RIDES`에는 없다. 예전 저장의 말은 `breed`가 없어서 이름은 `horseName(말)`, 빠르기는 `swiftOf(말)`로 읽는다. 마구간에 둔 말까지 모두는 `myHorses()`다. 타고 있으면 `me.mounted`, 배에 실었으면 `aboard`다. `riding()`은 배와 하늘만 뜻하고 말은 들어가지 않는다. 다른 탈것으로 옮겨 탈 때는 `leaveHorse`, 내려서 할 일은 `dismount(그다음 할 일)`을 쓴다.

**묶은 동물과 기르는 동물.** 들판의 동물(`beasts.list`)을 밧줄로 묶으면 `game.herd`(`{ kind, breed, look, up, way, aboard }`, 세 마리까지)로 옮겨가고, 목장에 넣으면 그 건물의 `herd`(`{ kind, breed, look, born }`)로 옮겨간다. 풀어주거나 내보내거나 허물면 `beasts.release`가 다시 들판에 놓는다. `game.herd`는 데리고 다니는 동물이고 `건물.herd`는 사는 동물이니 헷갈리지 않는다. 묶은 동물이 따라오게 하는 것은 `ranch.follow`, 울타리 안에서 돌아다니게 하고 밧줄을 그리는 것은 `ranch.guests`다. `ranch.guests`가 묶은 동물과 기르는 동물을 함께 돌려주면 `beasts.update`가 들판의 동물과 한 번에 그린다. 울타리 안의 자리는 저장하지 않는다. 몇 마리까지 두는지는 `pensOf(목장)`과 `stallsIn(마구간)`(아니면 0), 남은 자리는 `spaceIn(건물)`이다. 새끼는 `town.grow`가 `breedIn`을 불러서 낳고, 얼마나 찼는지는 건물의 `due`에 있다. 밧줄이 있으면 동물을 눌러도 바로 잡지 않고 고르기만 한다(`me.eyed`). 그러면 `#act`(잡기)와 `#tether`(데려가기)가 같이 나온다. 묶는 일은 채집과 같은 길을 지나고 `me.goal.rope`, `me.work.rope`가 참이다. 묶은 동물을 누르면 `kind: 'leashed'`인 것이 골라진다. 헬리콥터를 타면 배에 실을 때처럼 `aboard`가 되고, 나는 동안 어디에 매달렸는지는 동물의 `hang`(저장하지 않는다)에 있다. 줄과 자리는 `heli.js`의 `buildSling`이, 다 내려놓는 일은 `unload`(배와 같이 쓴다)가 맡는다. `game.herd`에 직접 넣을 때는 `stride: 0, going: 0, nod: 0, shown: 1`까지 채운다. 빠지면 자리가 NaN이 되어 안 보인다.

**일터.** `RECIPES`의 `group: 'work'`인 건물이다. 대장간(곁에서 만들기), 재료가 쌓이는 일터(`yields`), 창고(`keeps`), 목장(`pens`), 마구간(`stalls`) 다섯 갈래다. 목장은 `yields.herd`라서 일손이 없어도 기르는 동물만큼 쌓이고, 동물이 없으면 `town.jobs()`에 들지 않는다. 쉬는 말이 돕는 몫은 `town.cartOf(일터)`, 깃발이 돕는 몫은 `TOWN.flag`다(둘 다 `rateOf`에 들어 있다). 먼저 만들어야 하는 도구는 `first: 'rope'`처럼 적는다. 우물은 `yields.alone`이라 일손 없이 쌓이고, 이웃을 부르지도 창고로 보내지도 않는다. 헬기장(`pad: true`)도 `group: 'work'`지만 이웃을 부르지 않는다. 내 헬기장은 모두 `padsNow()`다. 다른 건물을 어디까지 키워야 지을 수 있는지는 `base: { kind, tier }`로 적는다. 이웃이 일하는 곳만 볼 때는 `town.jobs()`, 우물까지 볼 때는 `town.works()`를 쓴다. `homes.list`에 집과 같이 있고 집터로는 세지 않는다. 곁에서 하는 일은 `useOf(건물)`가 단추 글자를, `useWork(건물)`가 할 일을 정한다. 곁에서만 만드는 것은 `at: 'forge'`처럼 적는다. `workOf(종류)`가 가장 가까운 일터, `leftAt(종류)`이 거기서 만들 것이 남았는지, `goToWork(일터, 다음 할 일)`가 일하는 자리까지 돌아서 걸어가기다. `me.goal`에 `then`을 넣으면 다 걸어간 다음 그것을 한다.

**광산과 태우는 것.** 광산(`pit`)은 `RECIPES`의 `foot: true`라서 산줄기의 산기슭에만 선다. 자리를 고를 때 `hugFoot`이 가장 가까운 산(`mountains.closest`)을 찾아 기슭에 붙이고, 그 산에서 나는 것(`veinOf(산)`)을 `plan.vein`에 넣는다. 다 지으면 건물의 `ore`로 남고, 이름(`titleOf`)과 모으는 것(`yieldsOf` → `digOf`)이 여기서 나온다. 되감기에서도 이어지게 `home` 기록에도 `ore`를 적는다. 이름난 산은 `veinOf`가 `null`이라 짓지 못한다. `burns`가 있는 건물(발전소, 목장)은 `town.grow`의 `feed`가 가까운 창고, 없으면 그것을 캐는 광산에서 꺼내 `fuel`(0~1)을 채운다. 발전소(`power: true`)는 `town.jobs()`와 `town.works()`에 들지 않으니 `town.plants()`로 본다. `rateOf`에 곱하는 것은 `town.powerOf`(발전소), `saltOf`(소금), `lionsOf`(옥 사자상)다.

**지을 자리.** 고르는 중이면 `me.plan`이 있다. 처음에는 모형이 내 앞을 따라다니고(`pinned: false`), 땅을 누르거나 모형을 끌면 `pinPlan(자리)`가 그 자리에 놓는다(못 놓으면 까닭을 돌려준다). 놓인 동안에는 카메라가 나 대신 모형을 보고, 끄는 동안(`grab`)에는 멈춘다. 이때는 무엇을 눌러도 걷거나 채집하지 않는다. `confirmPlan`이 곁까지 걸어가게 하고 `raise`가 짓기 시작한다. 그래서 **`me.plan`과 `me.goal`이 같이 있으면 지으러 가는 중**이다. 고르는 동안 다른 까닭으로 `me.goal`을 넣지 않는다.

**건물 키우기.** 몇 번 키웠는지는 건물의 `tier`에 있다(없으면 0). `kind`는 끝까지 바뀌지 않는다: 공장도 `forge`이고 아파트도 `cabin`이나 `hanok`이다. 그래서 이름은 `titleOf(건물)`, 이웃이 모으는 것은 `yieldsOf(건물)`, 살 수 있는 이웃 수는 `roomsOf(건물)`, 그림은 `pictureOf(건물)`로 읽는다. 지은 건물을 다룰 때 `RECIPES[kind].name`이나 `yields`를 바로 읽으면 키우기 전의 값이 나온다. 다음 단계는 `nextOf`, 지금 단계는 `stepOf`(키운 적이 없으면 없음)다. 모형 이름은 `lookOf`, 높이와 일하는 자리는 `shapeOf(건물)`이 준다(차지하는 땅 `size`는 그대로라 `HOME_SIZE[kind].size`를 써도 된다). 건물을 누르면 `openBuilding`, 키우기는 `startGrow`이고, 키우는 동안에는 `me.craft.step`이 있고 `homes.raise`로 자라는 모습만 보여주다가 다 되면 `homes.grown`이 `tier`를 바꾼다. 그래서 도중에 저장해도 앞 단계로 남는다. **헬리콥터 조립도 같은 길을 지난다**: `GROWS.helipad`의 세 단계가 몸통, 엔진, 날개이고, 다 되면 `takeOver`가 헬기장의 `tier`를 0으로 되돌리고 `game.sky`를 만든다. 그래서 `tier`가 있는 헬기장은 조립 중이라는 뜻이다. 화면에서 다음 단계를 물을 때는 `nextOf` 말고 `growthOf(건물)`를 쓴다(헬리콥터가 있거나 다른 헬기장에서 조립 중이면 없음을 준다). 단추와 안내 글자는 단계의 `verb`, `go`, `done`, `story`에 적는다.

**이웃과 창고.** 목록을 따로 두지 않고 `homes.list`의 건물에 붙여 적는다. 집에는 `folks`(사는 이웃들 `[{ name, from 살던 마을, at 이사 온 때 }]`. 예전 저장의 `folk` 하나는 `begin`이 바꿔 넣는다), 일터에는 `stock`(쌓인 개수)과 `part`(만들다 만 것), 창고에는 `bag`, 목장과 마구간에는 `herd`와 `due`. 건물과 같이 저장되고 허물면 같이 사라진다. 다음 이웃이 오는 달만 `game.coming`에 있다. `town.grow(지금 달)`이 흐른 시간만큼 이웃을 부르고 재료를 쌓는다(1초에 네 번, 건물을 다 지었을 때). 한 건물에 여럿이 살 수 있어서 이웃은 한 집씩(`mate`) 센다: `{ house 사는 건물, folk, floor, no, up, way, … }`. `town.matesIn(건물)`과 `town.mates()`가 준다. 이웃마다 하나를 만들어 계속 쓰므로 `Map`의 열쇠로 써도 된다. 누가 어디서 일하는지는 저장하지 않고 이사 온 차례로 그때그때 정한다: `town.crewOf(일터)` → 첫 일손, `town.handsOf(일터)` → 나르는 이웃까지 모두, `town.workBy(이웃)` → 일터. 한 달에 모으는 양은 `town.rateOf(일터)`, 그것을 돕는 공장은 `town.helperOf(일터)`다. `walk`와 `door`는 실행 중에만 쓰는 것이라 저장하지 않는다.

**동물이 사는 곳.** `beastAt(위도, 경도, 0~1)`이 `{ kind 동물, breed 부르는 이름, look 모습, sacred 잡지 않는 곳인지 }`를 준다. 먼저 이름난 고장(`LANDS`)과 초원(`PLAINS`)을 보고, 아니면 `wildAt`이 대륙과 숲을 보고 정한다. `kind`는 값(`BEASTS`, `GATHER`)을, `look`은 모형(`BEAST_MODELS`)을 고른다. 그래서 한우와 젖소는 `kind`가 같은 `cow`이고 `look`만 다르다. 화면에 이름을 쓸 때는 `BEASTS`의 `name` 말고 `node.breed`를 쓴다. 동물은 내게서 16~36키 떨어진 곳에 나타나므로, 그 자리가 이름난 고장이 아니면 나와 그 자리 사이(`HERD_LOOK.home`)를 보고 정한다.

**소원과 마을 단계.** (화면에서는 '소원', 코드에서는 `wish`라고 부른다. '바람'은 부는 바람에만 쓴다.) 이것도 저장하지 않고 `gather()`가 1초에 네 번 지금 지어진 것을 보고 정한다: `town.wishesOf(이웃)`(아직 바라는 것), `town.gladBy()`(이뤄진 이웃 수), `town.hamlets()`(가까운 건물끼리 묶은 마을들 `{ items, folks, glad, stage, up }`). 그래서 예전 저장도 맞고, 허물면 바로 되돌아간다. 저장하는 것은 가장 크게 키운 단계 `game.stage`뿐이고, 처음 커졌을 때 한 번만 알리는 데 쓴다. 새로 이뤄진 것은 `grow()`에서만 `onGlad`, `onStage`로 알린다. 창고 칸은 단계에 따라 달라지니 `RECIPES`의 `keeps` 말고 `town.boxOf(창고).size`를 쓴다.

**길.** `roads.list`에 `{ no, points 지나는 자리들, group }`으로 있고 `game.roads`가 아니라 저장의 `roads`에 들어간다. 이어진 길은 `group` 번호가 같다. `roads.near(자리, 거리)`가 가장 가까운 토막, `roads.linked(건물, 건물)`가 길로 이어졌는지, `roads.route(자리, 자리)`가 따라갈 자리들이다. `roads.cut(길, 몇 번째 토막)`은 토막 하나를 걷어내고, 양쪽에 남은 길은 `no`가 같은 두 길이 된다. 그래서 길 기록은 그 번호의 길이 하나도 없을 때만 지운다(`forget`). 까는 중이면 `me.pave`, 걷어내는 중이면 `me.pave.lift`도 참이다. 이때는 누르는 것이 모두 걸어가기가 되고 `findTarget`은 아무것도 고르지 않는다. 그만둘 때는 `stopPlan`이 같이 끝낸다. 되감기에서는 `roads.reveal`로 그때까지 깐 길만 보여준다.

**다음 할 일.** `todos.js`에는 순서와 끝나는 조건만 있고, 모자란 재료와 얻는 곳, 화살표는 `life.js`의 `howTo`와 `whereIs`가 정한다. 끝난 일을 따로 저장하지 않고 지금 상태를 보고 그때그때 계산하므로 예전 저장도 맞는다. 저장하는 것은 골라둔 일 `game.pin`뿐이다. `me.goal`(걸어가는 자리)과 헷갈리지 않게 할 일은 `todo`라고 부른다.

**시간.** `game.months`가 태어난 뒤 지난 달 수다. 걷거나 배나 열기구로 움직이거나 일할 때만 흐른다. 큰일은 `RECIPES`의 `months`만큼 한꺼번에 흐른다.

**상태.** `game`은 저장되는 것(가방, 돈, 도구, 설계도, 기록), `me`는 캐릭터가 지금 하는 일, `cam`은 카메라, `story`는 되감기다. 지은 집은 `homes.list`에 `mine: true`로 있다.

**배와 짐.** 배는 `game.boat`(`{ kind, up, way }`, 없으면 `null`)이고 값은 `rideOf()`로 읽는다. 모형은 `fleet`이 그린다. 물건을 세거나 쓰거나 넣을 때는 `game.bag`을 바로 고치지 말고 `store`(`have`, `take`, `put`, `free`)를 쓴다. 그래야 배의 짐칸(`game.hold`), 헬리콥터의 짐칸(`game.trunk`), 쓸 수 있는 창고까지 같이 센다. 한 곳만 볼 때는 `'bag'`, `'trunk'`, `'hold'`, `'depot'`을 넘긴다(`count`, `used`, `room`, `open`, `spare`, `drop`, `move`). 담는 곳을 더하려면 `buildStore`에 넘기는 `boxes()`와 `making.js`의 `BOXES`, `FILL`, `SPEND`에 넣는다. 지금 쓸 수 있는 창고는 `depotsNow()`다: 가까운 창고에, 헬리콥터가 있고 헬기장이 둘 이상이면 헬기장이 있는 마을의 창고까지 더한다. `game.bag`에는 물건마다 개수만 적고, 칸은 `STACK`(한 칸에 30개)으로 그때그때 나눠 센다. 남은 자리는 물건마다 다르니 `store.free(물건)`처럼 꼭 물건을 넘긴다. 짓다 만 배는 저장하지 않고 앞의 배로 되돌린다.

**큰 범선 설계도.** 따로 저장하지 않는다. `game.villages`(마을마다 들어준 부탁 수)에서 `shipPlanOf`가 그때그때 계산하므로 예전 저장도 이미 도운 만큼 채워져 있다.

**하늘길.** 하늘 탈것은 `game.sky`에 배와 따로 하나 가진다. 모양은 `game.boat`와 같다. `slotOf(이름)`이 어느 칸인지, `has(이름)`이 가졌는지, `riding()`이 무엇이든 타고 있는지 알려준다. 값은 `rideInSky()`, 헬리콥터가 있는지는 `heli()`로 읽는다. `me.flying`이면 나는 중이고 `me.air`는 지구 중심에서 바구니(발판) 바닥까지다. 나는 높이는 `airOver`가 산을 보고 정한다. 내리는 곳은 `landingSpot()`이 고른다(헬기장이 가까우면 그 한가운데, 아니면 `clearLand`로 찾은 빈 땅). `RIDES`에 `spool`이 있으면 날개가 다 돌아야 뜨고(`me.spin`, 0~1), `wind`가 0이면 바람에 밀리지 않고, `limit`가 없으면 어디까지든 간다. 헬기장으로 부르면 `me.summon`이 내려올 높이로 남아 있는 동안 스스로 내려온다. 헬기장은 판이 땅보다 높으니(`deck`) 사람이나 탈것을 세울 때는 `heightAt` 대신 `floorAt(자리)`를 쓴다. 건물이 막는 넓이가 땅 크기와 다르면 `HOME_SIZE`에 `block`을 적는다(헬기장은 0이라 위로 걸어 올라간다). 바람은 저장하지 않고 `game.months`에서 계산한다.

**저장.** `localStorage`의 `life-globe-2`(지금 인생)와 `life-globe-relics`(유적). 저장할 내용은 `packLife()`가 모으고 `begin(나라, 저장)`이 되살린다.
- 새 칸을 더할 때는 그 칸이 없는 예전 저장도 열리게 기본값을 둔다. 길은 `roads`, 마을 단계는 `stage`, 건물을 키운 횟수는 건물마다 `tier`에 있고 없으면 `[]`와 0이다. 묶은 동물은 `herd`이고 없으면 `[]`다. 헬리콥터의 짐은 `trunk`이고 없으면 빈 짐칸이다. 깃발을 꽂은 산은 `peaks`, 만난 산은 `met`이고 없으면 `[]`다. 유적에도 `tier`가 있다. 광산에서 나는 것은 건물의 `ore`(없으면 돌로 친다), 발전소의 석탄과 목장의 소금은 `fuel`이고 없으면 0이다. 창고와 가방에 없는 물건 칸은 `begin`이 `emptyBag()`으로 채운다.
- 철광맥은 번호가 밀리지 않게 맨 뒤에 놓는다. 새 자연물도 이렇게 뒤에 붙이면 예전 저장이 이어진다. `IRON`의 자리나 개수, 순서를 바꾸면 캔 광맥이 어긋난다(나무는 괜찮다). 산에 심은 나무와 샘은 철광맥 뒤에 있어서, `RANGE_LOOKS`나 `PEAKS`의 `trees`, `ponds` 개수를 바꾸면 산에서 벤 나무만 어긋난다. `RANGES`와 `rangeSpots`는 바꾸지 않는다.
- 벤 나무는 번호로 저장한다. `NATURE_LOOK`의 개수, 나무를 놓는 순서, `RANGES`를 바꾸면 번호가 달라지므로 `SAVE_KEY`의 숫자를 올려야 하고, 그러면 하던 인생이 사라진다. 꼭 필요할 때만, 먼저 물어보고 한다.

**기록.** 새로 생긴 큰일은 `note(무슨 일, 내용, 자리)`로 `game.log`에 남겨야 되감기에 나온다. 종류를 더하면 `story.js`의 맨 위 설명, `FILM_HOLD`, `play`, `sayBeat`도 같이 고친다. `FILM_HOLD`에 없는 종류가 있으면 되감기가 깨진다. 날아간 걸음(`walk`)에는 `by: 'balloon'`처럼 탈것 이름이, 말을 탄 걸음에는 `by: 'horse'`가 붙는다. 깃발을 꽂으면 `peak` 기록(`id` 산 이름)이 남는다. 헬리콥터가 다 되면 `tool` 기록에 헬기장 번호(`no`)가 같이 들어가서, 되감기에서 그 헬기장 위에 나타난다. 목장과 마구간은 `pen` 기록으로 되살린다: 들어오면 `{ no 건물, kind, breed, look, born 태어났는지 }`, 나가면 `{ no, out 몇 번째였는지 }`. 그래서 `herd`에 넣고 뺄 때는 언제나 `note('pen', …)`을 같이 부른다.

**되감는 동안(`story.on`).** 실제 `game`과 지구를 바꿔가며 보여준다. 그래서 이때는 저장과 조작을 막는다. 끝나면 다시 태어나는 길뿐이라 되돌리지 않는다. 새 조작이나 화면 글자를 더하면 `story.on`일 때 빠지게 한다.

**그리기.** 같은 모형은 `InstancedMesh`로 한 번에 그린다. 땅 위의 것은 `shadeWorld`를 거쳐야 계절·밤·안개가 맞는다. `LAMP` 색으로 칠한 면은 밤에 빛난다.

**속도.** 가장 비싼 것은 화면의 점마다 하는 땅·바다 셰이더 계산이다.
- 화면 밀도는 `resize()`가 `SHARP`를 보고 정한다. 점이 300만 개를 넘으면 배수를 낮추고, 그래도 느리면 `watchPace`가 더 낮춘다. 다른 곳에서 `setPixelRatio`를 부르지 않는다.
- 셰이더에서 얼룩이 필요하면 `softNoise`를 쓴다. 미리 만들어둔 점(`uGrain`)을 읽어서 싸다. `sin`으로 무작위 값을 새로 만들지 않는다.
- 구름은 화면에 들어오는 것만 그리고, 그림자도 보이는 땅에 닿는 것만(`uShades`개) 계산한다.
- 자연물은 16만 개가 넘는다. 누를 때나 매 프레임 `nature.nodes`를 통째로 훑지 말고 `nature.around`(가까이)나 `nature.within`(넓게)을 쓴다.

## 자주 하는 일

- **재료 추가:** `ITEMS`에 넣는다. 가방과 화면에는 저절로 나온다. 얻는 길(`GATHER`나 마을)은 따로 만들고, 특산물이 아니면 `life.js`의 `whereIs`에 얻는 곳을, `PRICES.worth`에 파는 값을 적는다.
- **일터 추가:** 건물 추가와 같고 `group: 'work'`로 적는다. `HOME_SIZE`에 `stand`(서는 자리), `craft`(두드리는 자리), 연기가 나면 `smoke`(연기 자리)도 적는다. `stand`는 가운데에서 `size`보다 0.16 넘게 떨어져야 닿는다. 이웃이 일하는 곳이면 `yields`를 적고 `HOME_SIZE`에 `post`(이웃이 서는 자리), `craft`(바라보고 두드리는 자리), `pile`(쌓이는 자리들)을, `town.js`의 `PILE_MODELS`에 쌓이는 모형을, `chatOf`에 이웃이 할 말을 넣는다.
- **이웃의 소원 추가:** `WISHES`에 넣고(이름은 `RECIPES`의 이름과 같게) `gladOf`에 이뤄지는 조건을 적는다. 소원이 늘면 다 들어줬을 때 두 배가 되게 `TOWN.glad`를 고치고, '두 배'라고 적힌 글자와 `TODOS`도 같이 본다.
- **할 일 추가:** `TODOS`에 권할 순서대로 넣는다. 만드는 일은 `make`만 적으면 이름, 재료, 끝나는 조건이 저절로 나온다. 집이나 도구를 새로 넣으면 여기에도 넣는다.
- **키우는 단계 추가:** `GROWS`의 차례 끝에 넣는다(가운데에 넣으면 예전 저장의 `tier`가 어긋난다). 모습이 바뀌면 `name`과 `icon`을 적고, `flats.js`(목장과 마구간은 `ranch.js`)에 모형과 크기를, `homes.js`의 `GROWN`에 모형 이름을 차례대로 넣는다. `TODOS`에는 `growTodo`로 넣는다. 다른 건물도 키우려면 `GROWS`와 `GROWN`에 그 종류의 이름으로 적는다.
- **아파트 추가:** `flats.js`에 `'flat 나라'` 모형, `FLAT_NAMES`에 이름, 아래쪽 `HOME_SIZE`에 높이를 넣는다. 집터가 좁아도 들어가게 가운데에서 1.75를 넘지 않게 만든다.
- **동물 추가:** `BEASTS`에 값(순한 동물이면 `calm`과 `bolt`, 겁이 많으면 `run`과 `bolt`), `BEAST_MODELS`에 모형(`neck`과 `hips`가 관절), `GATHER`에 같은 이름으로 얻는 것을 넣고(목장에서 기르게 `BEASTS`에 `hides`, `breeds`, `young`도), `lands.js`의 `LANDS`에 이름난 고장을 적는다(넓게 퍼져 살면 `wildAt`에).
- **고장 추가:** `LANDS`에 `[고장, 동물, 부르는 이름, 모습, [위도, 경도, 남북 반지름, 동서 반지름]]`을 넣는다. 실제로 그 동물로 이름난 곳만 넣는다. 가운데가 땅인지 `L.heightAt(direction(위도, 경도))`로 확인하고, 야생마 초원의 한가운데는 비워둔다(말을 찾으러 가는 자리다). 새 소나 돼지, 말 모습은 `cowOf`, `pigOf`, `horseOf`에 털빛과 뿔만 주면 된다. 말은 `PLAINS`에 `breed`, `look`, `swift`로 적는다.
- **먼 나라 마을 추가:** `COUNTRIES`에 `far: true`로 특산물·값·집, `VILLAGES`의 맨 뒤에 자리, `ITEMS`에 특산물, `homes.js`의 `FOLK`와 `HATS`에 옷, 그리고 아래의 건물 추가를 한다. 나라 이름은 `COUNTRY_SHAPES`에 있는 15곳이어야 화면에 나온다. 순서를 바꾸면 부탁이 바뀐다. 큰 범선은 땅에서 22km쯤 떨어져야 지나가서 홍해로는 못 들어간다.
- **건물 추가:** `HOME_MODELS`에 모형, `HOME_SIZE`에 크기, `RECIPES`에 `group: 'home'` 또는 `'decor'`로 넣는다. 나라 설계도가 필요하면 `plan`에 나라 이름을 적고 그 나라의 `COUNTRIES` 항목 `house`와 맞춘다. 지금은 나라마다 설계도가 하나뿐이라, 둘째 설계도를 주려면 `life.js`의 `give`도 고쳐야 한다. 집(`home`)은 층을 올릴 수 있게 모형을 `kit.part('ground' | 'each' | 'above' | 'top')`로 나눠 적고 `STOREY`에 한 층의 높이를 넣는다. 나눠 적지 않으면 층을 올려도 모습이 그대로다.
- **집 모형의 틈:** 면은 앞쪽만 그려서, 막히지 않은 모형은 옆이나 뒤에서 뜯겨 보인다. 세모 지붕은 `gable`, 기와지붕은 `kit.tileRoof`를 쓰면 속이 막힌다. 새 모형은 사방에서 돌려 보고 확인한다.
- **도구 추가:** `RECIPES`에 `group: 'tool'`, `walker.js`의 `TOOL_MODELS`와 `HOLDS`에 모형과 쥐는 동작, 채집용이면 `GATHER`의 `tool`(더 좋은 것은 `best`, `swift`, `more`), 몸에 지니는 자리는 `TOOL_REST`에 넣는다. 앞의 도구를 대신하면 `after: 'axe'`처럼 적고 `HOLDS`에서 앞에 둔다. 아래 줄에는 저절로 나온다. 철이 들면 랴오둥에서 나오는 양(DESIGN.md)을 넘지 않는지 본다.
- **광물 추가:** `ORES`에 한 달에 캐는 양과 색, `ITEMS`에 물건, `PRICES.worth`에 값, `VEINS`에 나는 산맥을 적는다. `VEINS`는 `earth.js`의 `RANGES`와 같은 순서이고, 실제로 그것으로 이름난 곳만 넣는다. 한 산맥에서 여럿이 나면 북쪽부터 위도의 끝을 적는다. 지금 서 있는 산이 하나도 없으면(`m.k`가 0) 지도와 안내에서 저절로 빠진다.
- **이름난 산 추가:** `peaks.js`의 `PEAKS` 맨 끝에 넣는다(가운데에 넣으면 산에서 벤 나무의 번호가 어긋난다). 값의 뜻은 `PEAKS` 바로 위에 적혀 있다. `shape(x, z)`는 `coneAt`, `domeAt`, `craterAt`, `bluffAt`을 섞어 만들고, 그 나라다운 것은 `props`에 `put`으로 놓고(건물이면 `base`와 `say`도) 산길은 `trail`로 낸다. 마을, 철산, 초원의 한가운데와 겹치지 않게 한다. 꼭대기까지 갈 수 있는지(`steepAt`이 1.5를 넘지 않는 길이 있으면 맨손, 아니면 밧줄)와 그 나라에 집 지을 땅이 넉넉히 남는지 본다. 오르지 않는 산은 `closed`에 까닭을 적는다.
- **산줄기 모습 추가:** `RANGE_LOOKS`에 넣고 `RANGE_STYLES`에 이름을 적는다(`RANGES`와 같은 순서).
- **배 추가:** `RIDES`에 값, `RIDE_MODELS`에 모형, `RECIPES`에 `group: 'ride'`로 같은 이름을 넣는다. `rank`가 만드는 순서다. 바로 앞 순서의 배가 있어야 만들 수 있고, 같은 길에 더 좋은 것이 있으면 앞의 것은 막힌다(`life.js`의 `lockOf`). 되감기에는 `note('tool', …)` 기록으로 저절로 나온다. 배 옆면은 `hullOf(단면들)`로 만들고, 조각 이름을 `'sail'`, `'flag'`, `'rudder'`, `'cargo'`, `'lamp'`로 주면 돛은 부풀고 깃발은 날리고 짐은 실은 만큼 나타나고 등은 밤에 켜진다. 큰 배는 `wide`(땅에서 떨어지는 거리)보다 `board`가 넉넉히 커야 내리고 탈 수 있다.
- **하늘길 탈것 추가:** 배와 같고 `path: 'sky'`로 적는다. 값은 `speed`(제힘), `wind`(바람에 밀리는 힘), `high`(나는 높이), `calm`·`limit`(바다로 나갈 수 있는 끝, 도)이다. `speed`가 `wind`보다 커야 맞바람에도 나아간다. 바람을 타지 않는 것은 `wind: 0`으로 하고 `calm`과 `limit`를 적지 않는다. 짐칸(`hold`)이 있으면 묶은 동물과 말도 매달고 간다. 좁은 데에도 내리면 `tight`, 날개가 돌아야 뜨면 `spool`, 오르내리는 빠르기는 `climb`이다. 모형의 조각 이름은 `'rotor'`(큰 날개), `'tail'`(꼬리날개), `'blur'`(도는 자국), `'glass'`(유리), `'cargo'`(짐), `'lamp'`(등)다. 헬기장에서 조립하는 것처럼 바로 만들지 않는 탈것은 `RECIPES`에 `on: 'helipad'`로 적는다. 헬기장, 부르기, 창고 잇기는 `heli()`일 때만 되니 다른 것도 되게 하려면 거기를 고친다.

## 확인하는 법

자동 테스트 파일은 저장소에 없다. 지금까지는 `puppeteer-core`로 설치된 Chrome을 띄워 확인했다.

- 콘솔에서 `const L = await life`로 상태를 들여다보고 바꿀 수 있다: `game, me, cam, nature, homes, villages, town, story, relics, pack, store, fleet, beasts, ranch, wind, roads, mountains, camera, renderer, begin, act, look, heightAt, coastAt`.
  - 재료 채우기: `Object.assign(L.game.bag, { wood: 12 }); L.pack.refresh()`
  - 이웃 부르기: 집 두 채와 일터를 지은 뒤 `L.game.months += 1.6`. 쌓인 것 보기: `L.town.works().map((w) => w.stock)`, 마을 단계 보기: `L.town.hamlets()`
  - 목장에 동물 넣기: `목장.herd = [{ kind: 'cow', breed: '한우', look: 'brown' }]`. 새끼 보기: 둘을 넣고 `L.game.months += 6`. 곁에 동물 놓기: `L.beasts.release({ kind, breed, look, up, way, shown: 1 })`
  - 건물 키우기: `L.homes.grown(건물, 3)`. 0이면 처음 모습으로 돌아간다. 헬기장에 3을 넣으면 조립이 다 된 모습만 나오고 탈 수는 없다.
  - 건물 창 열기: 건물을 누르고 곁까지 걸어간 다음 `document.getElementById('look').click()`
  - 광산 짓지 않고 놓기: `L.homes.add({ kind: 'pit', ore: 'coal', up, way, home: '대한민국', mine: true, built: 1, no: 900, stock: 0, part: 0, folks: [] })`. 발전소에 석탄이 있는지는 건물의 `fuel`
  - 헬리콥터 갖기: `L.game.sky = { kind: 'heli', up: L.me.up.clone(), way: L.me.forward.clone() }`를 넣고 조금 걸어 나온다.
  - 산 곁으로 가기: `const p = L.mountains.peaks.find((x) => x.id === 'fuji')`를 찾아 `L.me.up`을 그 곁에 둔다. 꼭대기까지 걷기: `L.me.goal = { up: p.top.up.clone(), node: null }`. 도구는 `L.game.tools`의 `rope`, `coat`, `ironpick`
  - 되감기와 엔딩 보기: `L.look()` 또는 `L.game.months = 780`. 끝까지 보고 '다시 태어나기'를 누르면 하던 인생이 지워진다.
- 고친 뒤에는 최소한 이것을 본다.
  1. 시작 화면이 깨끗한지(지구 둘레에 이상한 것이 없는지)
  2. 예전 저장이 이어지는지
  3. 고친 기능을 PC 크기와 폰 크기(390×844, 눕히면 844×390)에서
  4. 80살 엔딩이 끝까지 나오고 다시 태어날 수 있는지
  5. 속도. 1440×790에 화면 배율 200%(`deviceScaleFactor: 2`)로 재서 걸을 때와 집 40채일 때 모두 100fps쯤이 기준이다. 배율 100%만 재면 노트북 화면의 렉을 놓친다. 다른 브라우저를 같이 띄우지 않고 잰다.
