# 동물

들판의 동물, 말, 목장과 마구간에서 기르는 동물을 고칠 때 읽는다.

## 알아둘 것

**동물 누르기.** 들판의 동물은 눌러도 바로 잡지 않는다(사용자가 정함). 누르면 `me.eyed`로 고르기만 하고, 할 수 있는 일마다 단추가 나온다: `#act` 길들이기(스페이스), `#tether` 데려가기(Q), `#hunt` 사냥하기(X). 무엇을 할 수 있는지는 `waysWith(동물)`이 가진 도구를 보고 `['tame', 'rope', 'hunt']` 가운데에서 준다. 지금 단추가 가리키는 동물은 `me.prey`, 그 답은 `me.ways`다. 단추를 누르면 `approach(how)`가 `me.goal.how`를 넣고, 다가가면 `me.work.how`가 된다. 말도 잡고(`GATHER.horse`) 묶을 수 있다. 길들이는 값은 `GATHER.tame`이라 채집 값은 `GATHER[kind]`가 아니라 `gatherOf(node, how)`로 읽는다. 동물에게 할 일을 더하려면 `HOWS`, `waysWith`, `PREY_KEYS`에 넣는다.

**동물이 사는 곳.** `beastAt(위도, 경도, 0~1)`이 `{ kind 동물, breed 부르는 이름, look 모습, sacred 잡지 않는 곳인지, many 떼로 많이 사는 곳인지 }`를 준다. 먼저 이름난 고장(`LANDS`)과 초원(`PLAINS`)을 보고, 아니면 `STEED_SHARE`만큼은 그 고장의 말(`steedAt`, `STEEDS`)이고 나머지는 `wildAt`이 대륙과 숲을 보고 정한다. `many`가 아니면 `HERD_LOOK.crowd`에 적힌 동물(사슴, 영양, 말)은 종류마다 그 수까지만 나온다. `kind`는 값(`BEASTS`, `GATHER`)을, `look`은 모형(`BEAST_MODELS`)을 고른다. 그래서 한우와 젖소는 `kind`가 같은 `cow`이고 `look`만 다르다. 화면에 이름을 쓸 때는 `BEASTS`의 `name` 말고 `node.breed`를 쓴다. 동물은 내게서 16~36키 떨어진 곳에 나타나므로, 그 자리가 이름난 고장이 아니면 나와 그 자리 사이(`HERD_LOOK.home`)를 보고 정한다.

**동물과 말.** 들판의 동물은 `beasts.list`에 있고 저장하지 않는다. 채집은 나무와 같은 길을 지나고, `beast: true`면 `keeperOf(node)`가 `nature` 대신 `beasts`를 준다(`pick`, `bend`, `drop`, `remove` 이름이 같다). `GATHER`의 `must`는 없으면 아예 못 하는 도구다. `BEASTS`의 `calm`은 다가가도 달아나지 않는 순한 동물이고, 처음 맞을 때 `beasts.strike`가 `bolt` 빠르기로 잠깐 달아나게 한다. 그러면 `work`가 때린 횟수를 `node.hits`에 남기고 다시 쫓아간다. 지금 가진 말은 `game.horse`(`{ up, way, aboard, breed, look }`)이고 `RIDES`에는 없다(그래서 말의 앉는 높이는 `HORSE.seat`에서 읽는다). 이름은 `horseName(말)`, 빠르기는 `swiftOf(말)`로 읽는다. 마구간에 둔 말까지 모두는 `myHorses()`다. **안장 단 말은 따라오지 않는다**(사용자가 정함). 내린 자리에서 `steed.idle`이 `HORSE.loaf` 안을 어슬렁거리며 풀을 뜯게 하고, 그 한가운데는 말의 `post`다(저장하지 않는다). 멀리 두고 왔으면 내 집이나 마구간 창의 `bring`으로 부른다. 배나 헬리콥터에는 `HORSE.ship` 안에 있을 때만 같이 탄다. 묶은 동물만 뒤를 따라온다. `riding()`은 배와 하늘만 뜻하고 말과 자동차는 들어가지 않는다.

**묶은 동물과 기르는 동물.** 들판의 동물(`beasts.list`)을 밧줄로 묶으면 `game.herd`(`{ kind, breed, look, up, way, aboard }`, 세 마리까지)로 옮겨가고, 목장에 넣으면 그 건물의 `herd`(`{ kind, breed, look, born }`)로 옮겨간다. 풀어주거나 내보내거나 허물면 `beasts.release`가 다시 들판에 놓는다. `game.herd`는 데리고 다니는 동물이고 `건물.herd`는 사는 동물이니 헷갈리지 않는다. 묶은 동물이 따라오게 하는 것은 `ranch.follow`, 울타리 안에서 돌아다니게 하고 밧줄을 그리는 것은 `ranch.guests`다. `ranch.guests`가 묶은 동물과 기르는 동물을 함께 돌려주면 `beasts.update`가 들판의 동물과 한 번에 그린다. 울타리 안의 자리는 저장하지 않는다. 몇 마리까지 두는지는 `pensOf(목장)`과 `stallsIn(마구간)`(아니면 0), 남은 자리는 `spaceIn(건물)`이다. 새끼는 `town.grow`가 `breedIn`을 불러서 낳고, 얼마나 찼는지는 건물의 `due`에 있다. 묶는 일은 채집과 같은 길을 지나고 `me.goal.how`, `me.work.how`가 `'rope'`다. 야생마도 묶어서 마구간에 넣을 수 있다(안장이 있어야 탄다). 묶은 동물을 누르면 `kind: 'leashed'`인 것이 골라진다. 헬리콥터를 타면 배에 실을 때처럼 `aboard`가 되고, 나는 동안 어디에 매달렸는지는 동물의 `hang`(저장하지 않는다)에 있다. 자동차와 말도 같은 줄에 매달린다. 줄과 자리는 `heli.js`의 `buildSling`이, 다 내려놓는 일은 `unload`(배와 같이 쓴다)가 맡는다. `game.herd`에 직접 넣을 때는 `stride: 0, going: 0, nod: 0, shown: 1`까지 채운다. 빠지면 자리가 NaN이 되어 안 보인다.

## 자주 하는 일

- **동물 추가:** `BEASTS`에 값(순한 동물이면 `calm`과 `bolt`, 겁이 많으면 `run`과 `bolt`), `BEAST_MODELS`에 모형(`neck`과 `hips`가 관절), `GATHER`에 같은 이름으로 얻는 것(가죽 `amount`, 고기 `meat`)을 넣고(목장에서 기르게 `BEASTS`에 `hides`, `breeds`, `young`도), `lands.js`의 `LANDS`에 이름난 고장을 적는다(넓게 퍼져 살면 `wildAt`에).
- **고장 추가:** `LANDS`에 `[고장, 동물, 부르는 이름, 모습, [위도, 경도, 남북 반지름, 동서 반지름]]`을 넣는다. 실제로 그 동물로 이름난 곳만 넣는다. 가운데가 땅인지 `L.heightAt(direction(위도, 경도))`로 확인하고, 야생마 초원의 한가운데는 비워둔다(말을 찾으러 가는 자리다). 새 소나 돼지, 말 모습은 `cowOf`, `pigOf`, `horseOf`에 털빛과 뿔만 주면 된다. 말은 초원이면 `PLAINS`에 `breed`, `look`, `swift`로, 그 밖의 고장이면 `STEEDS`에 `[부르는 이름, 털빛, 빠르기, [위도, 경도, 남북 반지름, 동서 반지름]]`으로 적는다. `STEEDS`는 앞의 것부터 보므로 좁은 고장을 넓은 고장보다 앞에 둔다.

## 콘솔에서 확인하기

`const L = await life`를 먼저 한다.

- 목장에 동물 넣기: `목장.herd = [{ kind: 'cow', breed: '한우', look: 'brown' }]`. 새끼 보기: 둘을 넣고 `L.game.months += 6`. 곁에 동물 놓기: `L.beasts.release({ kind, breed, look, up, way, shown: 1 })`
