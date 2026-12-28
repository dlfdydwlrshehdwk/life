/* 소리 목록(sounds.html). 게임에서 나는 소리를 이름을 보며 하나씩 들어보는 곳이다. 게임에서는 불러오지 않는다.
   소리를 만드는 것은 sound.js, 악보는 tunes.js이고 여기에는 부르는 이름과 언제 나는지만 있다. */

// 갈래: [제목, 어느 표의 소리인지, { 이름: [부르는 이름, 언제 나는지, 세기, 빠르기] }]
// 여기에 적지 않은 소리는 맨 끝에 이름 그대로 나온다. 그래서 새 소리를 더해도 빠지지 않는다.
const HEARD = [
  ['일할 때', 'hit', {
    chop: ['나무 패기', '나무를 벨 때'], stone: ['돌 깨기', '바위를 캐거나 도보길을 깔 때'], iron: ['철광석 캐기', '철광맥을 캘 때'],
    anvil: ['모루 두드리기', '대장간과 공장에서 만들 때, 기찻길을 깔 때'], hammer: ['망치질', '집을 짓거나 물건을 만들 때'], hide: ['사냥', '동물을 잡을 때'],
    water: ['물 긷기', '우물에서 물을 뜰 때'], soil: ['흙 파기', '차도를 깔거나 산을 깎을 때, 동물을 길들일 때'], reap: ['낫질', '밭에서 거둘 때'], loom: ['베틀', '옷을 지을 때'],
    crack: ['나무 쪼개지기', '나무를 다 벴을 때'], thud: ['쿵', '나무나 바위가 쓰러질 때'], crumble: ['무너지기', '바위가 부서지거나 건물을 허물 때'],
  }],
  ['낚시와 요리', 'hit', {
    whip: ['낚싯대 휘두르기', '찌를 던질 때'], plop: ['퐁당', '찌가 물에 떨어지거나 물고기가 툭툭 건드릴 때'], gulp: ['꼬르륵', '물고기가 찌를 물고 들어갈 때. 이때 낚아챈다'],
    reel: ['줄 감기', '낚은 것을 끌어 올릴 때'], sizzle: ['지글지글', '부엌에서 요리할 때'], munch: ['냠냠', '음식을 먹을 때'],
  }],
  ['알림과 화면', 'hit', {
    tick: ['단추', '단추를 누를 때'], page: ['종이', '표지판을 읽을 때'], coin: ['동전', '사고팔 때'], gain: ['얻기', '재료를 얻거나 다 만들었을 때'],
    door: ['문', '창고를 열거나 차에 탈 때'], gong: ['징', '이름난 산을 처음 만났을 때'],
  }],
  ['움직일 때', 'hit', {
    grass: ['풀 밟기', '풀밭을 걸을 때'], road: ['길 밟기', '길 위를 걸을 때'], sand: ['모래 밟기', '모래밭을 걸을 때'], snow: ['눈 밟기', '눈밭을 걸을 때'], deck: ['나무 바닥 밟기', '배나 다리 위를 걸을 때'],
    hoof: ['말발굽', '말을 타고 달릴 때'], chain: ['쇠사슬', '보름달을 끌어내릴 때'], bell: ['작은 종', '비행기가 뜰 때, 등불이 찾아왔을 때'], oar: ['노 젓기', '뗏목을 탈 때'], splash: ['첨벙', '배를 물에 띄우거나 배에 오를 때'],
    flap: ['천 펄럭임', '밧줄을 던지거나 깃발을 꽂을 때'], chuff: ['칙칙폭폭', '기차가 곁을 지날 때'],
  }],
  ['날씨와 축제', 'hit', {
    thunder: ['천둥', '번개가 친 다음'], cracker: ['폭죽', '축제 마당에서'], fuse: ['불꽃 올라가기', '불꽃놀이'], burst: ['불꽃 터지기', '불꽃놀이'], claps: ['손뼉', '춤을 다 췄을 때'],
  }],
  ['동물과 새', 'cry', {
    cow: ['소', '소 곁에 있을 때'], bison: ['들소', '들소 곁에 있을 때'], pig: ['돼지', '돼지 곁에 있을 때'], horse: ['말', '말 곁에 있거나 탈 때'], deer: ['사슴', '사슴 곁에 있을 때'], antelope: ['영양', '영양 곁에 있을 때'],
    rooster: ['닭', '동이 틀 때 마을에서'], gull: ['갈매기', '바닷가'], crow: ['까마귀', '한국, 일본, 영국, 러시아'], chirp: ['짹짹', '나무가 있는 데서 낮에'], tweet: ['지저귐', '따뜻한 고장에서 낮에'],
    cuckoo: ['뻐꾸기', '초여름'], warbler: ['휘파람새', '한국과 일본의 봄'], owl: ['올빼미', '밤에 숲에서'], frog: ['개구리', '따뜻한 밤, 비 오는 날'], kookaburra: ['쿠카부라', '호주'], parrot: ['앵무새', '정글'],
  }],
  ['배와 기차의 고동', 'cry', { horn: ['뱃고동', '여객선이 떠나고 닿을 때'], whistle: ['기적', '기차가 다가올 때'], creak: ['배 삐걱거림', '돛단배와 범선을 탈 때'] }],
  ['이어지는 소리: 바람과 물', 'bed', {
    sea: ['파도', '바닷가', 0.8], foam: ['파도 거품', '바닷가', 0.8], wind: ['바람', '어디서나', 0.35], gust: ['센 바람', '높은 산, 눈밭, 사막', 0.6], howl: ['폭풍', '폭풍과 모래바람', 0.8], leaves: ['나뭇잎', '숲', 0.8],
    rain: ['빗방울', '비 오는 날', 0.7], pour: ['쏟아지는 비', '비가 세찰 때', 0.7], crickets: ['귀뚜라미', '따뜻한 밤', 0.9], cicada: ['매미', '한여름 낮', 0.8], fire: ['모닥불', '모닥불 곁', 0.8],
  }],
  ['이어지는 소리: 탈것', 'bed', {
    wake: ['뱃전의 물', '배를 탈 때', 0.8], steamer: ['여객선', '여객선을 탈 때', 0.9, 1.1], burner: ['열기구의 불', '열기구가 오를 때', 1], rotor: ['헬리콥터 날개', '헬리콥터를 탈 때', 1], jet: ['제트기', '비행기를 탈 때', 0.9],
    prop: ['프로펠러', '비행기와 헬리콥터를 탈 때', 0.8, 1.1], car: ['자동차', '자동차를 탈 때', 0.9, 1.6], diesel: ['포크레인과 화물차', '무거운 차를 탈 때', 0.9, 1.4], other: ['지나가는 짐차와 버스', '길가에 서 있을 때', 0.9, 1.3],
  }],
  ['북과 장단', 'hit', {
    kung: ['장구 북편'], duk: ['장구 채편'], taiko: ['큰북'], dum: ['손북의 가운데'], tek: ['손북의 가장자리'], tabla: ['타블라'], bayan: ['바얀'], sticks: ['나무 막대'], shaker: ['흔드는 방울'],
  }],
  ['악기', 'voice', {
    gayageum: ['가야금'], koto: ['고토'], guzheng: ['쟁'], sitar: ['시타르'], tanpura: ['탄푸라'], oud: ['우드'], dutar: ['두타르'], guitar: ['기타'], banjo: ['밴조'], balalaika: ['발랄라이카'], mandolin: ['만돌린'], charango: ['차랑고'], lute: ['류트'], harp: ['하프'],
    roneat: ['로니엇'], kalimba: ['칼림바'], box: ['오르골'], piano: ['피아노'], daegeum: ['대금'], shaku: ['샤쿠하치'], dizi: ['디쯔'], flute: ['플루트'], ney: ['네이'], pan: ['팬파이프'], accordion: ['아코디언'], harmonica: ['하모니카'], pad: ['받쳐주는 화음'], didgeridoo: ['디저리두'],
  }],
];
const PLACE_NAMES = { '': '이름 없는 땅', 길: '시작 화면과 되감기' };

function listSounds() {
  const $ = (id) => document.getElementById(id);
  let ctx = null;
  let band = null;
  let mix = null; // { all, sound, air, music }
  let song = null; // 지금 나는 노래 { piece, from, next, out, button }
  const beds = new Map(); // 켜둔 이어지는 소리: 단추 → 끄기
  const rings = new Set(); // 지금 나는 짧은 소리들
  const turns = {}; // 고장마다 지은 가락을 몇 번 들었는지

  // 막대가 7이면 게임을 처음 켰을 때와 같은 크기다.
  const loud = () => ($('loud').value / SOUND.start.sound) ** 1.7;
  function wake() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      band = buildBand(ctx);
      const guard = ctx.createDynamicsCompressor();
      guard.threshold.value = -9;
      guard.ratio.value = 12;
      const of = (n, top) => (n / 10) ** 1.7 * top;
      const [all, sound, air, music] = [loud(), of(SOUND.start.sound, SOUND.sound), SOUND.air, of(SOUND.start.music, SOUND.music)].map(band.gainOf);
      const [hall, wet] = [band.room(), band.gainOf(SOUND.room)];
      air.connect(sound);
      sound.connect(all);
      music.connect(all);
      music.connect(wet).connect(hall).connect(all);
      all.connect(guard).connect(ctx.destination);
      mix = { all, sound, air, music };
    }
    if (ctx.state !== 'running') ctx.resume();
  }
  const light = (button, on) => button.setAttribute('aria-pressed', String(on));
  const say = (name) => { $('heard').textContent = name; };
  function stopSong() {
    if (!song) return;
    song.out.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    light(song.button, false);
    song = null;
  }
  function stopAll() {
    stopSong();
    beds.forEach((off) => off());
    rings.forEach((node) => node.stop());
  }

  // 짧은 소리는 누를 때마다 한 번, 이어지는 소리와 음악은 눌러서 켜고 끈다.
  const PLAYS = {
    short(name) {
      const node = band.strike(name, ctx.currentTime + 0.01, { loud: 1, pitch: 1, side: 0, to: mix.sound });
      rings.add(node);
      node.onended = () => rings.delete(node);
    },
    voice(name) {
      const base = { didgeridoo: 38, tanpura: 50, pad: 52 }[name] || 62;
      [0, 2, 4, 7, 9, 12].forEach((tone, i) => band.sing({ voice: name, note: base + tone, long: i === 5 ? 1.2 : 0.4, hard: 0.8, side: 0 }, ctx.currentTime + 0.02 + i * 0.42, mix.music));
    },
    bed(name, button, strong = 1, pace = 1) {
      if (beds.has(button)) {
        beds.get(button)();
        return;
      }
      const each = button.bed || (button.bed = band.bed(name, mix.air));
      each.set(strong, pace);
      light(button, true);
      beds.set(button, () => {
        each.set(0);
        light(button, false);
        beds.delete(button);
      });
    },
    cheer: (big) => cheerTune('대한민국', big).forEach((note) => band.sing({ ...note, hard: note.hard * 0.8 }, ctx.currentTime + 0.02 + note.at, mix.sound)),
    song(place, turn, button) {
      const again = song?.button === button;
      stopSong();
      if (again) return;
      const out = band.gainOf(1);
      out.connect(mix.music);
      song = { piece: composeTune(place, { turn }), from: ctx.currentTime + 0.1, next: 0, out, button };
      light(button, true);
    },
  };

  function addButton(list, name, when, job, toggles) {
    const button = document.createElement('button');
    button.type = 'button';
    const [strong, small] = [document.createElement('strong'), document.createElement('span')];
    strong.textContent = name;
    small.textContent = when || '';
    button.append(strong, small);
    if (toggles) light(button, false);
    button.addEventListener('click', () => {
      wake();
      say(name);
      job(button);
    });
    list.append(button);
  }
  function addGroup(title) {
    const [part, head, list] = [document.createElement('section'), document.createElement('h2'), document.createElement('div')];
    head.textContent = title;
    list.className = 'sounds';
    part.append(head, list);
    $('groups').append(part);
    return list;
  }

  const seen = new Set();
  const addSound = (list, kind, id, [name, when, strong, pace]) => {
    seen.add(id);
    if (kind === 'bed') addButton(list, name, when, (button) => PLAYS.bed(id, button, strong, pace), true);
    else if (kind === 'voice') addButton(list, name, when, () => PLAYS.voice(id));
    else addButton(list, name, when, () => PLAYS.short(id));
  };
  HEARD.forEach(([title, kind, sounds]) => {
    const list = addGroup(title);
    Object.entries(sounds).forEach(([id, look]) => addSound(list, kind, id, look));
    if (title !== '알림과 화면') return;
    addButton(list, '해냈을 때의 가락', '도구나 집을 다 만들었을 때. 고장마다 다르다', () => PLAYS.cheer(false));
    addButton(list, '큰일을 해냈을 때의 가락', '명소를 다 지었을 때', () => PLAYS.cheer(true));
  });
  const left = [['hit', HITS], ['cry', CRIES], ['bed', BEDS], ['voice', VOICES]].flatMap(([kind, table]) => Object.keys(table).filter((id) => !seen.has(id)).map((id) => [kind, id]));
  if (left.length) {
    const list = addGroup('그 밖의 소리');
    left.forEach(([kind, id]) => addSound(list, kind, id, [id]));
  }
  const music = addGroup('음악');
  Object.entries(TUNES).forEach(([place, { songs = [], always }]) => {
    const where = PLACE_NAMES[place] || place;
    songs.forEach((name, i) => addButton(music, name, where, (button) => PLAYS.song(place, i * 2, button), true));
    if (!always) {
      addButton(music, `${where}의 가락`, songs.length ? '옛 노래 사이에 나오는 지은 가락' : '그때그때 지은 가락', (button) => {
        turns[place] = (turns[place] || 0) + 1;
        PLAYS.song(place, turns[place] * 2 - 1, button);
      }, true);
    }
  });

  $('stop').addEventListener('click', () => ctx && stopAll());
  $('loud').addEventListener('input', () => ctx && mix.all.gain.setTargetAtTime(loud(), ctx.currentTime, 0.05));
  document.addEventListener('visibilitychange', () => {
    if (ctx) (document.hidden ? ctx.suspend() : ctx.resume());
  });
  // 음악은 조금씩 앞서 적어 넣는다.
  function frame() {
    requestAnimationFrame(frame);
    if (!song) return;
    const { piece: { notes, long }, from, out } = song;
    while (song.next < notes.length && from + notes[song.next].at < ctx.currentTime + SOUND.ahead) {
      band.sing(notes[song.next], Math.max(from + notes[song.next].at, ctx.currentTime), out);
      song.next += 1;
    }
    if (ctx.currentTime > from + long) stopSong();
  }
  requestAnimationFrame(frame);
}
listSounds();
