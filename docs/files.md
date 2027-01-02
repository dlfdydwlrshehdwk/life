# 파일 지도

파일마다 맡은 일과 불러오는 순서, `life.js` 안의 순서다. 새 파일을 만들거나 어디를 고칠지 모를 때 읽는다.

일반 `<script defer>`라서 모든 파일이 전역 이름을 같이 쓴다. 이름이 겹치지 않게 하고, 새 파일은 `life.html`에 순서를 맞춰 넣는다. 아래가 불러오는 순서다.

| 파일 | 맡은 일 | 고칠 일이 많은 곳 |
|---|---|---|
| `tools.js` | 숫자 계산, 위도·경도 바꾸기, 모형 조립 도구(`landmarkKit`), 짐 더미를 그리는 도구(`buildHeap`), 글 속에 적는 돈의 단위(`COIN`) | `BODY`(사람 키), `COIN` |
| `earth-data.js`, `countries-data.js` | 땅 모양과 국경 데이터. 손으로 고치지 않는다 | |
| `daylight.js` | 낮밤, 해와 달 | `NIGHT_LOOK` |
| `clouds.js` | 구름 | `CLOUD_LOOK` |
| `earth.js` | 땅, 바다, 산을 뺀 땅 높이, 해안까지 거리(`coastAt`), 계절과 안개 셰이더(`shadeWorld`, 안개만은 `addAir`) | `EARTH_LOOK`, `MIST` |
| `peaks.js` | 이름난 산 25곳: 자리, 크기, 모양, 색, 그 나라다운 것, 오르는 조건 | `PEAKS` |
| `mountains.js` | 산줄기의 산마다 다른 모습, 산비탈까지 센 높이(`heightAt`), 가파른 정도, 건물을 피해 세우기, 꼭대기의 깃발 | `CLIMB`, `RANGE_LOOKS` |
| `crags.js` | 돌산: 이름난 돌산을 바위 한 덩어리로 세우는 모양과 돌 색, 캔 만큼 계단처럼 파이는 모습(`cragOf`). 땅에 세우는 것은 `mountains.js`가 한다 | `CRAG`, `CRAG_STONES` |
| `nature.js` | 나무·바위·철광맥·산꼭대기 호수, 이름난 숲을 빽빽하게 심고 벤 만큼 비우기(`plantStands`, `thin`), 숲을 지나가지 못하게 막기(`woodAt`), 채집 규칙, 심은 나무, 부딪힘 칸 | `NATURE_LOOK`, `GATHER`, `IRON` |
| `paths.js` | 걸어갈 길 찾기: 건물, 가파른 산, 바다를 돌아가는 길(놓을 길을 정할 때도 쓴다) | `PATHS` |
| `walker.js` | 캐릭터의 관절과 동작, 갈아입히기(`dress`), 손에 드는 도구 | `TOOL_MODELS`, `TOOL_REST` |
| `lands.js` | 어느 고장에 어떤 동물이 사는지, 야생마 초원과 고장마다 사는 말 | `LANDS`, `SACRED`, `PLAINS`, `STEEDS`, `wildAt` |
| `beasts.js` | 동물 모형과 움직임, 사람을 대하는 태도, 내 말 | `HERD_LOOK`, `BEASTS`, `BEAST_MODELS`, `HORSE` |
| `homes.js` | 집, 일터, 꾸밀 거리 모형, 놓기, 층 쌓기, 멀리서 크게 그리기, 굴뚝 연기(`buildSmoke`), 마을 사람의 모형(`folkParts`), 유적 | `HOME_MODELS`, `HOME_SIZE`, `STOREY` |
| `flats.js` | 크게 키운 건물의 모형: 나라마다 다른 아파트, 철공소, 공장, 자동차 공장 | `FLAT_NAMES`, `HOME_MODELS`에 더하는 것 |
| `rides.js` | 탈것마다의 값(자동차, 포크레인, 화물차, 길 까는 차까지)과 배 모형, 물결, 물거품 | `RIDES`, `RIDE_MODELS` |
| `wheels.js` | 자동차, 포크레인, 화물차와 짐칸의 짐, 길 까는 차의 모형, 바퀴 굴리기, 비탈에 맞춰 기울이기, 전조등, 포크레인의 팔 | `WHEELS`, `WHEEL_MODELS`, `TRUCK_LOADS` |
| `sky.js` | 계절 바람(`windAt`), 열기구 모형, 바람결 | `WIND_LOOK` |
| `weather.js` | 날씨: 고장마다의 기후(`climateAt`), 비·눈·모래를 뿌리기(`buildFlurry`), 번개, 무지개와 금항아리, 오로라, 눈사람, 발자국 | `WEATHER`, `SKIES`, `CLIMATES`, `skyName` |
| `village.js` | 마을 자리, 사고팔기, 마을 사람과 이야기하는 창(`buildTalk`), 느낌표와 물음표(`CUES`), 그 나라의 옷, 요리, 집을 저마다 몇 장에 배우는지(`LEARN`) | `COUNTRIES`, `VILLAGES`, `PRICES`, `SHIP_AFTER` |
| `asks.js` | 부탁 셈하기(무엇이 얼마나 드는지, 버는 돈), 보러 가는 볼거리, 지으려다 만 빈터의 모형, 명소의 터를 세우고 치우기 | `SIGHTS`, `ASK_PAY`, `requestOf` |
| `hosts.js` | 마을 사람 열일곱 명의 이름과 말투: 첫인사, 내 모습을 알아보는 말, 부탁하면서 무엇을 주겠다고 하는 말 | `HOSTS` |
| `tales.js` | 마을마다 하나씩 있는 이야기(부탁 셋과 명소)와 마을을 맡은 다음의 부탁의 글 | `TALES`, `ASKS` |
| `making.js` | 물건, 제작법, 건물을 키우는 차례, 가방과 짐칸(`buildStore`), 만들기 화면과 가방 창(지금 연 창고 하나만 곁에 보여준다) | `ITEMS`, `RECIPES`, `GROWS` |
| `ranch.js` | 기르는 동물: 목장과 마구간 모형, 새끼 낳기, 울타리 안에서 지내기, 밧줄에 묶여 따라오기 | `RANCH`, `HOME_MODELS`에 더하는 것 |
| `heli.js` | 헬리콥터와 헬기장 모형, 조립하는 모습 세 단계, 동물을 줄에 매달기(`buildSling`) | `HELI`, `HOME_MODELS`에 더하는 것 |
| `mines.js` | 광산: 산맥마다 나는 것, 한 달에 캐는 양, 땅에 묻힌 양과 캔 만큼(`buildLodes`, 숲과 돌산도 여기서 센다), 광산·발전소·종탑·옥 사자상 모형, 광물 더미 | `ORES`, `VEINS`, `LODE`, `HOME_MODELS`에 더하는 것 |
| `works.js` | 모으는 시설: 유전 9곳(`OIL`), 이름난 숲 17곳(`WOODS`)과 돌산 14곳(`QUARRIES`), 정해진 곳에만 서는 시설의 자리(`FIELDS`, `fieldAt`), 키운 나무꾼 집·채석장·베 짜는 집·우물·창고·발전소와 시멘트 공장, 제련소, 철광산, 시추탑의 모형, 끄덕이는 펌프 | `OIL`, `NODS`, `HOME_MODELS`에 더하는 것 |
| `rebuild.js` | 마을 맡기: 맡는 조건과 숫자, 모닥불에 모이는 특산물(`giftOf`), 모닥불과 돌 광장, 분수 광장 모형, 특산물 더미 | `TRUST`, `GIFT_PILES`, `HOME_MODELS`에 더하는 것 |
| `paving.js` | 길의 모양: 끊겼다 다시 이은 끝을 매끄럽게 잇기, 갈림길과 네거리의 둥근 모서리, 횡단보도와 건널목, 차로와 중앙분리대, 도시의 보도 | `PAVING`, `TAR_LOOKS`, `LAYER` |
| `roads.js` | 내가 깐 길 다섯 가지(도보길, 차도 셋, 기찻길): 길끼리 이어졌는지, 따라가는 차례, 넓히기, 길가의 등불 | `WAYS`, `NETS`, `ROAD` |
| `laying.js` | 시작할 곳과 끝날 곳 사이에 길이 어떤 모양으로 놓일지 정하기: 어디서 갈라질지, 다른 길에 붙이기, 모서리 둥글리기, 막힌 데 돌아가기 | `LAYING` |
| `tunnels.js` | 터널: 나라마다 다른 문, 뚫을 자리 살피기, 통로의 자리 셈(`laneOf`), 속 모습, 산을 열고 덮기, 깎을 산을 두른 점, 바다 밑 터널의 속(물벽, 물고기) | `TUNNEL`, `GATES`, `GATE_LOOKS`, `gateOf` |
| `canals.js` | 땅을 파낸 자리(`ditches`): 지도에는 막혀 있던 좁은 바다, 운하, 열린 바다 밑 터널. 운하의 물길과 벽, 갑문, 다리, 파기 전의 깃발, 다 지은 해저터널의 문(`buildCanals`) | `DIG`, `SPAN_BRIDGE`, `NARROWS`, `CANALS` |
| `haul.js` | 짐차와 기차: 차고와 나라마다 다른 기차역 모형, 차고가 맡은 창고, 차고끼리 무엇을 보내는지, 달리는 모습과 연기. 길 위를 달리는 차들이 같이 쓰는 도구(`trackOf`, `buildCars`)와 차로, 신호와 건널목의 사람(`STREET`), 건물을 항구와 공항에 나눠 맡기기(`shareOut`) | `HAUL`, `STATIONS`, `STATION_LOOKS`, `TRUCK_PAINT`, `LOCO_PAINT` |
| `packs.js` | 짐말: 마구간의 쉬는 말이 다른 마구간까지 짐을 지고 걸어가기. 땅으로 이어진 길 찾기(`seekLand`), 맡은 창고, 한 달에 옮기는 양, 짐 진 모습. 보내는 법은 차고와 같다 | `PACK`, `PACK_MODELS` |
| `harbor.js` | 항구: 단계마다의 모형, 바닷길 찾기(`buildSeaways`), 맡은 창고와 일터, 짐 싣는 배, 여객선, 차를 싣는 배(`roro`)의 모형과 움직임 | `HARBOR`, `STRAITS`, `SHIP_MODELS`, `HOME_MODELS`에 더하는 것 |
| `airport.js` | 공항: 단계마다의 모형, 비행기 모형 셋과 차를 싣는 화물기(`belly`), 하늘길 내기, 맡은 창고와 일터, 짐 나르는 비행기의 움직임 | `AIRPORT`, `PLANE_MODELS`, `AIRLINES`, `HOME_MODELS`에 더하는 것 |
| `styles.js` | 나라마다 다른 집과 일터: 나라의 색과 지붕, 집 모형, 나라에서 부르는 이름, 일터의 벽과 지붕을 갈아입히기(`dressUp`) | `STYLES`, `STYLE_NAMES`, `ROOFS`, `PAINTS` |
| `decors.js` | 꾸미기 8가지(꽃밭, 가로등, 쉼터, 담장, 마을 문, 마을 지킴이, 연못, 정자)의 나라마다 다른 모형과 이름, 담장이 꺾인 데 서는 기둥 | `DECORS`, `FENCE_POSTS` |
| `places.js` | 편의시설 4가지(찻집, 장터, 목욕탕, 놀이마당)의 나라마다 다른 모형과 이름 | `TEA`, `MARKETS`, `BATHS`, `YARDS` |
| `crops.js` | 농사: 고장마다 이름난 밭(`SOILS`)과 작물(`CROPS`), 심고 자라고 거두는 셈(`tendPatch`), 밭끼리 나란히 붙기(`besidePatch`), 밭과 작물과 바구니의 모형, 자란 만큼 그리기(`buildCrops`) | `PATCH`, `CROPS`, `SOILS`, `CROP_BODIES`, `CROP_FRUITS` |
| `grand.js` | 큰 공사 일곱 가지(운하 둘, 해저터널 둘, 댐 셋): 자리, 재료, 단계마다의 모형. `wonders.js`가 `WONDERS`에 합친다 | `GRAND`, `GRANDS` |
| `wonders.js` | 나라의 명소 21곳: 정해진 자리(`plotAt`), 모형, 재료, 다 지으면 좋아지는 것. 터와 뼈대의 모형은 다 지은 모형을 잘라서 만든다. 피라미드는 네 번에 나눠 쌓는다 | `WONDERS`, `WONDER` |
| `greatwall.js` | 만리장성: 지나는 길과 관문의 자리, 성벽과 망루의 모형, 이은 데까지 그리기, 막기, 성벽 위의 높이(`buildWall`) | `WALL` |
| `offices.js` | 관저: 나라마다 하나, 네 단계의 이름과 모형(15개국 60채), 국기, 문지기, 그 나라에서 짓는 시간이 몇 배인지 | `OFFICE`, `OFFICES`(이름), `COURTS`(모형) |
| `halls.js` | 명소와 관저 안으로 걸어 들어가기: 모형을 재서 칸마다 디딜 높이와 막힌 데를 정한다(`buildHalls`) | `HALLS` |
| `bus.js` | 버스: 나라마다 다른 정류장과 버스 모형, 어느 정류장끼리 이어졌는지, 정류장을 돌며 이웃을 태우는 모습 | `BUS`, `BUSES`, `STOP_LOOKS` |
| `shops.js` | 가게 일곱 가지와 백화점의 모형: 나라마다 다른 차양과 간판, 진열대, 나라마다 하나씩 이름난 백화점 15곳 | `STORE_LOOKS`, `GRAND_MALLS`, `MALL_NAMES` |
| `towers.js` | 사무 빌딩과 고층 빌딩, 나라마다 하나씩 이름난 마천루 15채의 모형 | `SKYSCRAPERS`, `TOWER_NAMES`, `TOWER_TALLS` |
| `city.js` | 도시: 가게와 백화점, 빌딩을 짓는 조건과 재료, 무엇을 얼마에 파는지(`sellAt`), 차도 곁에 나란히 세우기(`buildFronts`). `RECIPES`와 `GROWS`에 저절로 들어간다 | `CITY`, `STORES` |
| `streets.js` | 도시의 거리: 나라마다 다른 보도블록, 철마다 달라지는 가로수, 네거리의 신호등, 택시, 걸어 다니는 사람들. 저절로 생기고 저장하지 않는다(`buildStreets`) | `STREETS`, `SIDEWALKS`, `STREET_TREES`, `LIGHT_STYLES`, `TAXIS`, `CITIZENS` |
| `feasts.js` | 축제 20가지: 언제 어디서 열리는지, 마당과 한가운데의 모형, 옷과 손에 든 것, 춤추는 모양, 용·연·불꽃놀이, 마당 차리고 치우기(`buildFeasts`) | `FEAST`, `FEASTS`, `FEAST_PROPS`, `FEAST_STEPS`, `FEAST_AIRS` |
| `peddlers.js` | 떠돌이 상인(지금은 `PEDDLE.on`이 꺼져 있다): 나라마다 다른 장수의 모습과 좌판, 파는 것과 찾는 것(`packOf`), 낡은 지도의 보물 16곳과 그 지도를 숨긴 자리(`HOARDS`) | `PEDDLE`, `PEDDLERS`, `WARES`, `HOARDS` |
| `chance.js` | 뜻밖의 일이 찾아오는 때와 자리: 상인, 지도를 끼워둔 돌탑, 땅의 X 표시, 태풍에 뜯긴 지붕(`ripParts`), 그믐회와 달 훔치기(`buildChance`), 만나서 이야기하는 창(`buildMeet`) | `CHANCE`, `MOON`, `MOON_TALE` |
| `town.js` | 내 마을: 이웃이 이사 오기, 일하기 편한 집(우물과 길), 마을이 커지는 단계, 출퇴근, 포근한 동네, 일터에 재료 쌓이기, 창고에 모으기, 이웃 모습 | `TOWN`, `STAGES`, `NAMES` |
| `reach.js` | 닿는 거리: 집과 일터와 창고가 이어지는 거리를 땅에 점선으로 두르기, 그 안에 무엇이 있는지, 일터의 점검표 | `HOOP`, `nearWord`, `checksOf` |
| `quests.js` | 퀘스트 화면: 메뉴에서 여는 목록을 그리기만 한다 | `buildQuests` |
| `lore.js` | 재료 이야기: 메뉴의 '정보' 창. 재료마다 어느 탭인지, 한마디, 어디서 구하는지 소문 | `LORE`, `LORE_TABS` |
| `signs.js` | 명소의 터에 선 표지판의 글과 읽는 창, 큰일을 해냈을 때 뜨는 알림 창(`signs.tell({ title, text, more, ok })`. 나쁜 소식이면 `ok`에 단추의 글을 적는다) | `SIGNS` |
| `hairs.js` | 머리 모양 33가지와 머리카락의 결을 만드는 법(`shellOn`, `flowOn`, `veilOn`), 무지개 염색(`dyeOn`) | `HAIRS`, `HAIR_KINDS`, `RAINBOWS` |
| `faces.js` | 표정과 화장, 얼굴에 납작하게 그리는 법(`flatOn`) | `MOODS`, `MAKEUPS`, `PAINT_KINDS` |
| `clothes.js` | 재단해서 지은 옷 13벌과 옷감을 두르는 도구(`cutOf`, `sleeveOn`, `pantsOn`, `skirtCut`, `shoeOn`). `guise.js`의 `WEARS`에 들어간다 | `CLOTHES`, `SLEEVES`, `PANTS`, `SHOES` |
| `guise.js` | 내 모습: 처음 모습, 색, 처음부터 있던 간단한 옷과 나라마다의 옷, 모자. 고른 것을 몸의 조각으로 만드는 `FIGURE`. 캐릭터에 입히는 것은 `walker.js`의 `dress`다 | `GUISE`, `BARE`, `WEARS`, `PLAIN_HATS`, `MORE_HATS`, `SKINS`, `HAIR_DYES`, `DYES` |
| `mirror.js` | 내 모습을 고르는 창: 탭과 고를 것마다 그린 작은 그림(`buildPainter`) | `GUISE_TABS`, `WEAR_KINDS`, `PICS` |
| `story.js` | 살아온 기록, 되감기, 칭호, 결과 화면 | `FILM`, `lifeOf` |
| `fishing.js` | 낚시: 물고기 갈래(`CATCHES`, 가방에 담기는 것)와 종류(`BREEDS`, 부르는 이름과 모습), 이름난 어장과 갯벌 42곳(`GROUNDS`), 던지고 물고 채는 순서, 물고기 떼와 갈매기, 물고기 모형(`buildFishing`) | `FISHING`, `CATCHES`, `BREEDS`, `GROUNDS`, `PLAIN_SEAS` |
| `foods.js` | 음식: 나라의 요리 41가지(`DISHES`), 먹으면 한동안 좋아지는 것(`PERKS`), 그대로 먹는 과일(`SNACKS`), 나라마다 다른 부엌의 모형(`'kitchen 나라'`, `HEARTHS`), 그릇에 담긴 모형(`buildDishes`). `ITEMS`와 `RECIPES`(`group: 'food'`)에 저절로 들어간다 | `COOK`, `PERKS`, `DISHES`, `SNACKS` |
| `tunes.js` | 음악의 악보: 나라의 옛 노래, 나라마다의 악기와 음계, 가락 짓기(`composeTune`), 해냈을 때의 짧은 가락(`cheerTune`) | `SONGS`, `TUNES` |
| `sound.js` | 소리 내기: 짧은 소리, 울음소리, 이어지는 소리, 악기를 모두 숫자로 만든다(소리 파일이 없다). 음악 틀기, 크기 기억하기 | `SOUND`, `HITS`, `CRIES`, `BEDS`, `VOICES` |
| `life.js` | 게임 본체: 상태, 조작, 카메라, 저장, 매 프레임 | `LIFE`, `SHARP`, `HOMES` |

게임에는 들어가지 않고 따로 여는 것이 하나 있다. `sounds.html`(`sounds.js`, `sounds.css`)은 게임의 모든 소리를 이름을 보며 하나씩 들어보는 목록이다. 사용자가 이상한 소리를 이름으로 짚어 말할 수 있게 만들었다. `tools.js`, `tunes.js`, `sound.js`를 같이 쓰므로 소리를 고치면 저절로 바뀐다.

`life.js`의 `init()` 안은 이 순서로 나뉜다: 상태 → 화면 글자 → 내 모습 → 부탁과 볼거리 → 퀘스트와 재료를 얻는 곳 → 뜻밖의 일(상인, 보물, 지붕, 그믐회) → 유적 → 이야기 적기 → 시작과 저장 → 날씨 → 되감기와 엔딩 → 걷기 → 포크레인 → 터널 지나가기 → 산꼭대기 → 축제에서 춤추기 → 낚시와 음식 → 잠자기 → 만리장성 위 걷기 → 배 → 항구와 공항(여객선, 비행기 타고 가기) → 하늘 → 말과 자동차, 차고에 넣기, 차만 따로 보내기(`sendCar`), 묶은 동물(마구간, 목장) → 철산과 초원 → 마을 → 일터와 이웃, 전망대, 밭에서 거두기 → 관저 → 집 자리 고르기 → 건물 옮기기 → 터널 뚫기와 산 깎기 → 길 놓기와 걷어내기, 길 까는 차 → 건물 창과 차고에 넣은 내 차 → 차고와 항구의 이름과 보낼 물건(`showCargo`) → 만들기 → 채집 → 돌산 캐기 → 누르기·끌기·확대 → 마을 이름표 → 일터 이름표 → 카메라와 빛 → 소리 → `frame`.
