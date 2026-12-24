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
| `earth.js` | 땅, 바다, 땅 높이(`heightAt`), 해안까지 거리(`coastAt`), 계절과 안개 셰이더(`shadeWorld`) | `EARTH_LOOK` |
| `nature.js` | 나무·바위·샘·산, 채집 규칙, 심은 나무, 부딪힘 칸 | `NATURE_LOOK`, `GATHER` |
| `walker.js` | 캐릭터 모형과 동작, 손에 드는 도구 | `TOOL_MODELS` |
| `homes.js` | 집과 꾸밀 거리 모형, 놓기, 멀리서 크게 그리기, 유적 | `HOME_MODELS`, `HOME_SIZE` |
| `rides.js` | 탈것마다의 값과 모형, 물결, 물거품 | `RIDES`, `RIDE_MODELS` |
| `village.js` | 마을 자리, 부탁, 사고팔기, 이야기 화면 | `COUNTRIES`, `VILLAGES`, `PRICES`, `requestOf` |
| `making.js` | 물건, 제작법, 가방과 짐칸(`buildStore`), 만들기 화면 | `ITEMS`, `RECIPES` |
| `story.js` | 살아온 기록, 되감기, 칭호, 결과 화면 | `FILM`, `lifeOf` |
| `life.js` | 게임 본체: 상태, 조작, 카메라, 저장, 매 프레임 | `LIFE`, `HOMES` |

`life.js`의 `init()` 안은 이 순서로 나뉜다: 상태 → 화면 글자 → 유적 → 이야기 적기 → 시작과 저장 → 되감기와 엔딩 → 걷기 → 배 → 마을 → 집 자리 고르기 → 만들기 → 채집 → 누르기·끌기·확대 → 마을 이름표 → 카메라와 빛 → `frame`.

## 알아둘 것

**크기.** 지구 반지름은 `RADIUS`(0.4624), 사람 키는 `BODY`(0.0005). 새 모형은 사람 키를 1로, 바닥을 원점으로, 앞(문)을 +Z로 만들고 게임에서 `BODY`를 곱한다. 산만 예외다. 키 1은 실제 지구로 약 6.9km다.

**자리.** 위치는 지구 중심에서 그 자리를 향하는 길이 1짜리 벡터 `up`으로 적는다. `direction(위도, 경도)`로 만들고 `spotOf(up)`으로 되돌린다. `heightAt(up)`이 0이면 바다다.

**시간.** `game.months`가 태어난 뒤 지난 달 수다. 걷거나 노를 젓거나 일할 때만 흐른다. 큰일은 `RECIPES`의 `months`만큼 한꺼번에 흐른다.

**상태.** `game`은 저장되는 것(가방, 돈, 도구, 설계도, 기록), `me`는 캐릭터가 지금 하는 일, `cam`은 카메라, `story`는 되감기다. 지은 집은 `homes.list`에 `mine: true`로 있다.

**배와 짐.** 배는 `game.boat`(`{ kind, up, way }`, 없으면 `null`)이고 값은 `rideOf()`로 읽는다. 모형은 `fleet`이 그린다. 물건을 세거나 쓰거나 넣을 때는 `game.bag`을 바로 고치지 말고 `store`(`have`, `take`, `put`, `free`)를 쓴다. 그래야 짐칸(`game.hold`)까지 같이 센다. 짓다 만 배는 저장하지 않고 앞의 배로 되돌린다.

**저장.** `localStorage`의 `life-globe-2`(지금 인생)와 `life-globe-relics`(유적). 저장할 내용은 `packLife()`가 모으고 `begin(나라, 저장)`이 되살린다.
- 새 칸을 더할 때는 그 칸이 없는 예전 저장도 열리게 기본값을 둔다.
- 벤 나무는 번호로 저장한다. `NATURE_LOOK`의 개수, 나무를 놓는 순서, `RANGES`를 바꾸면 번호가 달라지므로 `SAVE_KEY`의 숫자를 올려야 하고, 그러면 하던 인생이 사라진다. 꼭 필요할 때만, 먼저 물어보고 한다.

**기록.** 새로 생긴 큰일은 `note(무슨 일, 내용, 자리)`로 `game.log`에 남겨야 되감기에 나온다. 종류를 더하면 `story.js`의 맨 위 설명, `FILM_HOLD`, `play`, `sayBeat`도 같이 고친다. `FILM_HOLD`에 없는 종류가 있으면 되감기가 깨진다.

**되감는 동안(`story.on`).** 실제 `game`과 지구를 바꿔가며 보여준다. 그래서 이때는 저장과 조작을 막는다. 끝나면 다시 태어나는 길뿐이라 되돌리지 않는다. 새 조작이나 화면 글자를 더하면 `story.on`일 때 빠지게 한다.

**그리기.** 같은 모형은 `InstancedMesh`로 한 번에 그린다. 땅 위의 것은 `shadeWorld`를 거쳐야 계절·밤·안개가 맞는다. `LAMP` 색으로 칠한 면은 밤에 빛난다.

## 자주 하는 일

- **재료 추가:** `ITEMS`에 넣는다. 가방과 화면에는 저절로 나온다. 얻는 길(`GATHER`나 마을)은 따로 만든다.
- **건물 추가:** `HOME_MODELS`에 모형, `HOME_SIZE`에 크기, `RECIPES`에 `group: 'home'` 또는 `'decor'`로 넣는다. 나라 설계도가 필요하면 `plan`에 나라 이름을 적고 그 나라의 `COUNTRIES` 항목 `house`와 맞춘다. 지금은 나라마다 설계도가 하나뿐이라, 둘째 설계도를 주려면 `life.js`의 `give`도 고쳐야 한다.
- **집 모형의 틈:** 면은 앞쪽만 그려서, 막히지 않은 모형은 옆이나 뒤에서 뜯겨 보인다. 세모 지붕은 `gable`, 기와지붕은 `kit.tileRoof`를 쓰면 속이 막힌다. 새 모형은 사방에서 돌려 보고 확인한다.
- **도구 추가:** `RECIPES`에 `group: 'tool'`, `walker.js`의 `TOOL_MODELS`와 `HOLDS`에 모형과 쥐는 동작, 채집용이면 `GATHER`의 `tool`, 화면에는 `making.js`의 `marks`에 이름을 넣는다.
- **배 추가:** `RIDES`에 값, `RIDE_MODELS`에 모형, `RECIPES`에 `group: 'ride'`로 같은 이름을 넣는다. `rank`가 만드는 순서다. 바로 앞 순서의 배가 있어야 만들 수 있고, 더 좋은 배가 있으면 앞의 배는 막힌다(`life.js`의 `lockOf`). 되감기에는 `note('tool', …)` 기록으로 저절로 나온다.
- **하늘길 탈것 추가:** `RIDES`의 `path`에 갈래를 적게 해두었지만 지금 있는 값은 `'sea'`뿐이다. 바다인지 보는 곳(`floats`, `launchSpot`, `coastAt`을 쓰는 항해 코드)과 `game.boat`(배 한 척)는 아직 물길만 안다. 하늘길은 배와 함께 가질 수 있어야 하니 따로 자리를 만든다.

## 확인하는 법

자동 테스트 파일은 저장소에 없다. 지금까지는 `puppeteer-core`로 설치된 Chrome을 띄워 확인했다.

- 콘솔에서 `const L = await life`로 상태를 들여다보고 바꿀 수 있다: `game, me, cam, nature, homes, villages, story, relics, pack, store, fleet, camera, renderer, begin, act, look, heightAt, coastAt`.
  - 재료 채우기: `Object.assign(L.game.bag, { wood: 12 }); L.pack.refresh()`
  - 되감기와 엔딩 보기: `L.look()` 또는 `L.game.months = 780`. 끝까지 보고 '다시 태어나기'를 누르면 하던 인생이 지워진다.
- 고친 뒤에는 최소한 이것을 본다.
  1. 시작 화면이 깨끗한지(지구 둘레에 이상한 것이 없는지)
  2. 예전 저장이 이어지는지
  3. 고친 기능을 PC 크기와 폰 크기(390×844)에서
  4. 80살 엔딩이 끝까지 나오고 다시 태어날 수 있는지
  5. 속도. 1920×1080에서 60fps가 기준이고, 집 40채를 카메라 거리 0.06에서 볼 때만 55fps쯤이다. 다른 브라우저를 같이 띄우지 않고 잰다.
