/* 음악. 나라마다 그 나라의 옛 노래와 음계, 악기로 짠다. 소리를 내는 것은 sound.js이고 여기에는 악보만 있다. */

// 옛 노래는 ABC 악보로 적는다(대문자는 가운데 옥타브, 소문자는 한 옥타브 위, 쉼표는 한 옥타브 아래, 숫자는 길이). 모두 오래전부터 전해오거나 저작권이 끝난 노래다.
// key: 늘 반음 올리거나 내리는 음, bar: 한 마디의 길이, first: 첫 마디 앞에 나오는 길이, tempo: 1분에 길이 1이 몇 번 가는지, swing: 뒤 박을 늦추는 정도
// loud: 노래마다 크기를 고르게 맞추는 값(재서 정했다)
// chords: 마디마다의 화음(한 마디에 둘이면 '-'로 잇는다), lead: 한 번 돌 때마다 가락을 맡는 악기, under: 받쳐주는 악기와 모양(UNDERS), drum: 마디마다의 장단(DRUMS의 글자)
const SONGS = {
  아리랑: {
    abc: 'D3 E DE|G3 A GA|B2 AB GE|D3 E DE|G3 A GA|BA GE DE|G3 A G2|G6|d4 d2|d2 B2 A2|B2 AB GE|D3 E DE|G3 A GA|BA GE DE|G3 A G2|G6',
    loud: 0.86, bar: 6, tempo: 176, swing: 0.24, chords: 'G G G D G Em C G D G G D G Em C G', lead: ['gayageum', 'daegeum'], under: ['gayageum', 'root'], drum: ['D.DdKd'],
  },
  사쿠라: {
    abc: 'A2A2B4|A2A2B4|A2B2c2B2|A2BAF4|E2C2E2F2|E2ECB,4|A2B2c2B2|A2BAF4|E2C2E2F2|E2ECB,4|A2A2B4|A2A2B4|E2F2BAF2|E8',
    loud: 1.38, bar: 8, tempo: 138, chords: 'Am Am Am F Am E Am F Am E Am Am Dm Am', lead: ['koto', 'shaku'], under: ['koto', 'root'], drum: ['t.......'],
  },
  모리화: {
    abc: 'A2Acdffd|c2cdc4|A2Acdffd|c2cdc4|c2c2c2Ac|d2d2c4|A2GAc2AG|F2FGF4|AGFAG3A|c2dfc4|G2AcGAFD|C8|D2DFG3A|FGFDC4',
    key: { B: -1 }, loud: 1.53, bar: 8, tempo: 168, chords: 'F F F F F Dm F F C F C F Dm F', lead: ['guzheng', 'dizi'], under: ['guzheng', 'root'],
  },
  칼린카: {
    abc: 'A2|G2EF|G2EF|G2FE|D2AA|G3/2F/EF|G2EF|G2FE|D4|AcBA/G/|F2C2|AcBA/G/|F2C2|D2DE|GFED|C2C2|C2c2|AcBA/G/|F2C2|AcBA/G/|F2C2|D2DE|GFED|c2B2|A4|G2EF|G2EF|G2FE|D2AA|G3/2F/EF|G2EF|G2FE|D4',
    key: { B: -1 }, loud: 1.24, bar: 4, first: 2, tempo: 168, chords: 'A7 A7 A7 Dm A7 A7 A7 Dm F F F F Bb G7 C C F F F F Bb G7 C A7 A7 A7 A7 Dm A7 A7 A7 Dm', lead: ['balalaika'], under: ['accordion', 'march'],
  },
  그린슬리브스: {
    abc: 'E|G2AB3/2c/B|A2FD3/2E/F|G2EE3/2^D/E|F2^DB,2E|G2AB3/2c/B|A2FD3/2E/F|G3/2F/E^D3/2^C/D|E3E3|d3d3/2c/B|A2FD3/2E/F|G2EE3/2^D/E|F2^DB,3|d3d3/2c/B|A2FD3/2E/F|G3/2F/E^D3/2^C/D|E3E3',
    key: { F: 1 }, loud: 1.43, bar: 6, first: 1, tempo: 190, chords: 'Em D Em B Em D Em-B Em G D Em B G D Em-B Em', lead: ['lute', 'flute'], under: ['harp', 'pick'],
  },
  아비뇽다리: {
    abc: 'FFF2|GGG2|ABcF|EFGC|FFF2|GGG2|ABcF|GEF2|FFF2|GGG2|ABcF|EFGC|FFF2|GGG2|ABcF|GEF2|FFFF|G2F2|FFFF|G2F2|FFF2|GGG2|ABcF|EFGC|FFF2|GGG2|ABcF|GEF2',
    key: { B: -1 }, loud: 1.45, bar: 4, tempo: 190, chords: 'F C7 F C7 F C7 F C7-F F C7 F C7 F C7 F C7-F F C7-F F C7-F F C7 F C7 F C7 F C7-F', lead: ['accordion'], under: ['guitar', 'march'],
  },
  맑은샘에서: {
    abc: 'G2GBBABA|G2GBBAB2|G2GBBABA|G2GBBAB2|B2BAGBdB|d2dBGBA2|G2GBBA/G/BG|B2BA/G/BAG2',
    key: { F: 1 }, loud: 1.02, bar: 8, tempo: 176, chords: 'G G G G Em-G G-D G D-G', lead: ['flute', 'accordion'], under: ['guitar', 'pick'],
  },
  산타루치아: {
    abc: 'E2E3A|AGG4|D2D3F|F2E4|C2F2E2|E^DD4|D2C2B,2|F2E4|c2B2A2|GFB4|B2A2F2|^DEA4|cAAEEC|DBB4|B2F3G|B2A4|c2B2A2|GFB4|B2A2F2|^DEA4|cAAEEC|DBB4|B2c3B|B2A4',
    key: { F: 1, C: 1, G: 1 }, loud: 1.25, bar: 6, tempo: 200, chords: 'A E7 D A F#m Bm E7 A A Bm D A A Bm E7 A A Bm D A A Bm E7 A', lead: ['mandolin'], under: ['guitar', 'waltz'],
  },
  쉐난도: {
    abc: 'A,2|DDD3EFG|BA5dc|B3AB2A2|FA5A2|BBB3FAF|ED6E|E3DF3B|A6D3/2E/|F4D2E2|D6',
    key: { F: 1, C: 1 }, loud: 1.36, bar: 8, first: 2, tempo: 144, chords: 'D D G D G Bm A D D-A D', lead: ['harmonica', 'guitar'], under: ['guitar', 'pick'],
  },
  월칭마틸다: {
    abc: 'CD|E2E2D2D2|CDECA,B,C2|G,2CEG2GG|G2FED2CD|E2EED2D2|CDECA,B,C2|G,2CEG2FE|D2DDC4|G2GGG2E2|c2ccB2A2|G2GGA2GG|G2FED2CD|E2EED2D2|CDECA,B,C2|G,2CEG2FE|D2DDC4',
    loud: 1.3, bar: 8, first: 2, tempo: 208, chords: 'C-G Am-F C G C-G Am-F C G7-C C F C G C-G Am-F C G7-C', lead: ['harmonica', 'flute'], under: ['guitar', 'pick'], drum: ['c...c...'],
  },
  살아온길: {
    abc: 'E2G2c4|B2G2d4|c2A2e4|d2B2G4|A2c2f3e|e2c2G4|A2B2c2d2|d6z2|E2G2c4|B2G2d4|c2A2e4|g2e2d2c2|f2e2d2c2|B2c2d2G2|c8|z8',
    loud: 0.81, bar: 8, tempo: 132, chords: 'C G Am Em F C Dm G C G Am Em F G C C', lead: ['piano', 'flute'], under: ['piano', 'pick'],
  },
};

// 노래 사이에 나오는, 그때그때 짓는 가락. tonic: 으뜸음(60이 가운데 도), scale: 으뜸음에서 몇 반음 위인지(소수는 반음보다 좁은 음), rest: 머무는 음(scale의 몇 번째인지)
// bar, tempo, swing, chords, lead, under, drum은 노래와 같다. steps: 한 마디를 나누는 모양들(-면 쉰다), span: 으뜸음에서 아래위로 어디까지 가는지(반음)
// songs: 그 나라의 옛 노래. 그 나라에 가면 먼저 나온다. loud: 크기를 고르게 맞추는 값
const TUNES = {
  대한민국: { loud: 1.17, songs: ['아리랑'], tonic: 62, scale: [0, 2, 5, 7, 9], rest: [0, 2, 3], span: [-3, 14], bar: 12, tempo: 172, steps: ['3 3 2 1 3', '2 1 2 1 6', '3 2 1 3 3', '2 1 3 6', '5 1 3 3'], lead: ['gayageum', 'daegeum'], under: ['gayageum', 'drone', [-12, -7], 6], drum: ['D..d..K..ddd', 'K..d..K..ddd'] },
  일본: { loud: 1.6, songs: ['사쿠라'], tonic: 64, scale: [0, 1, 5, 7, 8], rest: [0, 2, 3], span: [-4, 13], bar: 8, tempo: 128, steps: ['4 2 2', '2 1 1 4', '3 1 4', '-2 2 4', '6 2'], lead: ['koto', 'shaku'], under: ['koto', 'drone', [-12, -7], 8], drum: ['t.......', '........'] },
  중국: { loud: 1.52, songs: ['모리화'], tonic: 65, scale: [0, 2, 4, 7, 9], rest: [0, 2, 3], span: [-5, 14], bar: 8, tempo: 170, steps: ['2 1 1 2 2', '3 1 4', '1 1 2 1 1 2', '4 2 2', '2 2 4'], lead: ['guzheng', 'dizi'], under: ['guzheng', 'drone', [-12, -5], 4] },
  인도: { loud: 0.92, tonic: 62, scale: [0, 2, 4, 6, 7, 9, 11], rest: [0, 2, 4], span: [-5, 12], bar: 8, tempo: 156, steps: ['4 2 2', '3 1 2 2', '2 1 1 4', '6 1 1', '1 1 1 1 4'], lead: ['sitar'], under: ['tanpura', 'drone', [-5, -12], 2], drum: ['B.B.B.B.', 'B.B.B.B.', 'B.N.N.N.', 'N.B.B.B.'] },
  러시아: { loud: 1.22, songs: ['칼린카'], tonic: 62, scale: [0, 2, 3, 5, 7, 8, 11], span: [-5, 12], bar: 8, tempo: 160, chords: 'Dm Gm A7 Dm Bb Gm A7 Dm Dm Gm C F Bb Gm A7 Dm', steps: ['2 2 4', '3 1 2 2', '4 2 2', '2 1 1 4'], lead: ['balalaika', 'accordion'], under: ['guitar', 'march'] },
  프랑스: { loud: 1.46, songs: ['맑은샘에서', '아비뇽다리'], tonic: 57, scale: [0, 2, 3, 5, 7, 8, 11], span: [0, 19], bar: 6, tempo: 270, chords: 'Am Am E7 E7 E7 E7 Am Am Dm Dm Am Am E7 E7 Am Am', steps: ['2 2 2', '1 1 1 1 2', '3 1 2', '4 2', '6'], lead: ['accordion'], under: ['guitar', 'waltz'] },
  영국: { loud: 0.84, songs: ['그린슬리브스'], tonic: 64, scale: [0, 2, 3, 5, 7, 9, 10], span: [-5, 12], bar: 6, tempo: 240, chords: 'Em D Em D G D Em Em Em D G A Em D Em Em', steps: ['2 1 2 1', '3 2 1', '1 1 1 3', '3 3', '2 1 3'], lead: ['flute', 'lute'], under: ['harp', 'pick'], drum: ['m..o.o'] },
  이탈리아: { loud: 1.33, songs: ['산타루치아'], tonic: 57, scale: [0, 2, 4, 5, 7, 9, 11], span: [3, 19], bar: 6, tempo: 260, chords: 'A A E7 E7 E7 E7 A A D D A A E7 E7 A A', steps: ['2 1 2 1', '3 2 1', '1 1 1 3', '3 3'], lead: ['mandolin'], under: ['guitar', 'waltz'], drum: ['s..s.s'] },
  미국: { loud: 1.52, songs: ['쉐난도'], tonic: 62, scale: [0, 2, 4, 7, 9], span: [-3, 14], bar: 8, tempo: 236, chords: 'D D G D D Bm A A D D G D G A D D', steps: ['1 1 1 1 1 1 2', '2 1 1 2 2', '1 1 2 1 1 2', '2 2 4', '3 1 2 2'], lead: ['banjo'], under: ['guitar', 'march'] },
  호주: { loud: 1.04, songs: ['월칭마틸다'], tonic: 60, scale: [0, 3, 5, 7, 10], rest: [0, 2, 3], span: [0, 15], bar: 8, tempo: 150, steps: ['-2 2 4', '4 4', '3 1 4', '8', '-4 2 2'], lead: ['flute'], under: ['didgeridoo', 'drone', [-24], 8], drum: ['c.c.c.c.', 'c.c.cc.c'] },
  이집트: { loud: 1.1, tonic: 62, scale: [0, 1, 4, 5, 7, 8, 10], rest: [0, 3, 4], span: [-5, 12], bar: 8, tempo: 200, steps: ['2 1 1 2 2', '3 1 2 2', '1 1 2 4', '-1 1 2 1 1 2', '4 2 2'], lead: ['oud', 'ney'], under: ['oud', 'drone', [-12, -5], 8], drum: ['mo.om.o.'] },
  아랍에미리트: { loud: 1.15, tonic: 62, scale: [0, 1.5, 3, 5, 7, 8, 10], rest: [0, 3, 4], span: [-4, 12], bar: 8, tempo: 190, steps: ['3 3 2', '2 1 3 2', '3 1 2 2', '1 1 1 3 2', '6 2'], lead: ['oud'], under: ['oud', 'drone', [-12, -7], 8], drum: ['m..m..o.', 'm.om..oo'] },
  우즈베키스탄: { loud: 1.14, tonic: 57, scale: [0, 2, 3, 5, 7, 9, 10], rest: [0, 3, 4], span: [0, 17], bar: 6, tempo: 214, steps: ['2 1 2 1', '1 1 1 2 1', '3 2 1', '3 3', '2 1 3'], lead: ['dutar', 'ney'], under: ['dutar', 'drone', [0, 7], 3], drum: ['m.om.o', 'm.omoo'] },
  페루: { loud: 0.66, tonic: 57, scale: [0, 3, 5, 7, 10], rest: [0, 1, 3], span: [3, 22], bar: 8, tempo: 300, chords: 'Am Am C C G G Am Am C C G G Em Em Am Am', steps: ['2 1 1 2 2', '2 1 1 4', '4 2 2', '4 4', '3 1 4'], lead: ['pan'], under: ['charango', 'huayno'], drum: ['m...o.o.'] },
  캄보디아: { loud: 0.68, tonic: 60, scale: [0, 1.9, 3.8, 7, 8.9], rest: [0, 2, 3], span: [-5, 14], bar: 8, tempo: 196, steps: ['1 1 1 1 1 1 2', '2 1 1 2 2', '1 1 2 1 1 2', '2 2 1 1 2', '2 2 4'], lead: ['roneat'], under: ['roneat', 'drone', [-12], 4], drum: ['g..o..o.', '...o..o.'] },
  // 어느 나라도 아닌 땅
  '': { tonic: 64, scale: [0, 2, 4, 7, 9], span: [-4, 15], bar: 8, tempo: 150, chords: 'E E A E C#m A B E', steps: ['2 2 4', '3 1 4', '2 1 1 4', '4 4', '-2 2 2 2'], lead: ['kalimba'], under: ['harp', 'pick'] },
  바다: { loud: 0.97, tonic: 62, scale: [0, 2, 4, 7, 9], span: [0, 17], bar: 12, tempo: 168, chords: 'Dmaj7 Gmaj7 Bm7 A Dmaj7 Gmaj7 Em7 A', steps: ['6 3 3', '9 3', '-3 3 6', '12', '3 3 6'], lead: ['flute'], under: ['harp', 'pick'], pad: true },
  하늘: { loud: 1.3, tonic: 65, scale: [0, 2, 4, 7, 9], span: [0, 19], bar: 8, tempo: 116, chords: 'Fmaj7 C Dm7 Bbmaj7 Fmaj7 Am7 Bbmaj7 C', steps: ['4 4', '2 2 4', '-2 2 4', '6 2', '8'], lead: ['box'], under: ['harp', 'pick'], pad: true },
  길: { songs: ['살아온길'], always: true, tonic: 60, scale: [0, 2, 4, 7, 9], pad: true }, // 시작 화면과 되감기
};

/* ---------- 악보 읽기 ---------- */

const NOTE_AT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const CHORDS = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] };

function readAbc(abc, key = {}) {
  const notes = [];
  let at = 0;
  [...abc.matchAll(/([\^_=]?)([A-Ga-gz])([,']*)(\d*)(\/?)(\d*)/g)].forEach(([, mark, name, marks, n, cut, by]) => {
    const long = (Number(n) || 1) / (cut ? Number(by) || 2 : 1);
    const letter = name.toUpperCase();
    const shift = mark ? { '^': 1, _: -1, '=': 0 }[mark] : key[letter] || 0;
    if (name !== 'z') notes.push({ at, long, note: 60 + NOTE_AT[letter] + shift + (name === letter ? 0 : 12) + [...marks].reduce((sum, each) => sum + (each === ',' ? -12 : 12), 0) });
    at += long;
  });
  return { notes, long: at };
}
// 'F#m' → { root 0~11, tones 화음의 음들 }
function readChord(name) {
  const [, letter, sharp, kind] = name.match(/^([A-G])([#b]?)(.*)$/);
  return { root: (NOTE_AT[letter] + ({ '#': 1, b: -1 }[sharp] || 0) + 12) % 12, tones: CHORDS[kind] };
}

/* ---------- 짜기 ---------- */

// 장단의 글자마다 치는 북(sound.js의 HITS)과 세기
const DRUMS = {
  D: [['kung', 0.8], ['duk', 0.5]], K: [['kung', 0.7]], d: [['duk', 0.35]], t: [['taiko', 0.5]], m: [['dum', 0.7]], o: [['tek', 0.32]], B: [['bayan', 0.6], ['tabla', 0.5]], N: [['tabla', 0.42]],
  c: [['sticks', 0.4]], s: [['shaker', 0.3]], g: [['gong', 0.6]],
};
// 화음을 받쳐주는 모양: 한 마디(size)에 [언제, 무엇을(b 밑음, f 다섯째 음, c 화음, 숫자는 화음의 몇 번째 음), 얼마나 길게, 세기]
const UNDERS = {
  root: (size) => [[0, 'b', size, 0.5], [size / 2, 'f', size / 2, 0.3]],
  waltz: () => [[0, 'b', 2, 0.55], [2, 'c', 1.6, 0.26], [4, 'c', 1.6, 0.24]],
  march: (size) => Array.from({ length: size / 2 }, (_, i) => [[i * 2, i % 2 ? 'f' : 'b', 1.5, 0.5], [i * 2 + 1, 'c', 0.8, 0.24]]).flat(),
  huayno: (size) => Array.from({ length: size / 4 }, (_, i) => [[i * 4, 'b', 2, 0.45], [i * 4 + 2, 'c', 0.9, 0.24], [i * 4 + 3, 'c', 0.9, 0.18]]).flat(),
  pick: (size) => (size % 3 ? [0, 1, 2, 3, 4, 3, 2, 1] : [0, 1, 2, 4, 3, 2, 0, 1, 2, 4, 3, 2]).slice(0, size).map((n, i) => [i, i ? n : 'b', 3, i ? 0.24 : 0.46]),
};

// 축제에서 북이 없는 음악에 더하는 장단. 한 마디의 길이마다
const FEAST_BEATS = { 4: ['m.o.', 'm.oo'], 6: ['m.om.o', 'm.omoo'], 8: ['m.o.m.oo', 'm.oom.o.'], 12: ['m..o..m.oo..', 'm..o..m..ooo'] };

// 가락을 짓는다. 네 마디짜리 가락 둘(가, 나)을 지어 가 - 가(끝을 다르게) - 나 - 가(으뜸음으로)로 엮는다. roll(): 0~1의 무작위 수
function improvise({ tonic, scale, rest = [0], span: [low, high], bar, steps, chords }, roll) {
  const ladder = [];
  for (let octave = -2; octave < 3; octave += 1) scale.forEach((tone, i) => ladder.push({ note: tonic + octave * 12 + tone, i }));
  const reach = ladder.filter(({ note }) => note >= tonic + low && note <= tonic + high);
  const names = chords?.split(' ').map((name) => readChord(name.split('-')[0]));
  // 그 마디에 머물기 좋은 음인지
  const calm = (spot, n) => (names ? names[n % names.length].tones.some((tone) => (names[n % names.length].root + tone) % 12 === ((Math.round(spot.note) % 12) + 12) % 12) : rest.includes(spot.i));
  const nearest = (from, test) => reach.reduce((best, spot, i) => (test(spot) && (best < 0 || Math.abs(i - from) < Math.abs(best - from)) ? i : best), -1);
  const home = nearest(reach.length / 2, ({ i }) => i === 0);
  const shapes = steps.map((line) => line.split(' ').map(Number));
  const pick = (list) => list[Math.floor(roll() * list.length) % list.length];
  function phrase(from, high4) {
    let now = from;
    let leap = 0;
    const main = pick(shapes);
    return [main, pick(shapes), main, null].map((shape, n) => {
      let at = 0;
      const line = [];
      (shape || pick(shapes)).forEach((long, k) => {
        if (long > 0) {
          // 한 걸음씩 오르내리고, 크게 뛰었으면 되돌아온다. 끝으로 갈수록 가운데로 모인다.
          const pull = (home + (high4 ? 3 : 1) - now) * 0.1;
          const step = leap > 1 ? -1 : leap < -1 ? 1 : pick([-2, -2, -1, -1, 0, 1, 1, 2, 2, 3]);
          leap = step;
          now = Math.min(Math.max(now + Math.round(step + pull * roll()), 0), reach.length - 1);
          if (!k || long >= bar / 2) now = Math.max(nearest(now, (spot) => calm(spot, n + (high4 ? 8 : 0))), 0);
          line.push({ at, long, spot: now });
        }
        at += Math.abs(long);
      });
      return line;
    });
  }
  const [first, second] = [phrase(home + 1, false), phrase(home + 3, true)];
  // 끝 마디는 한 음으로 길게 맺는다.
  const close = (lines, n, tail) => [...lines.slice(0, 3), [{ at: 0, long: bar * 0.75, spot: Math.max(nearest(lines[2][lines[2].length - 1]?.spot ?? home, (spot) => (tail ? spot.i === 0 : calm(spot, n))), 0) }]];
  return [...close(first, 3, false), ...close(first, 7, true), ...close(second, 11, false), ...close(first, 15, true)].flatMap((line, n) => line.map(({ at, long, spot }) => ({ at: n * bar + at, long, note: reach[spot].note })));
}

// 그 고장의 음악 한 곡. turn: 몇 번째 곡인지(짝수면 옛 노래, 홀수면 짓는 가락), night: 밤이면 느리고 조용하게, feast: 축제면 조금 빠르게, 북을 크게
// 돌려주는 것: { long 몇 초짜리인지, notes 시간 순서대로 [{ at 언제(초), voice 악기나 hit 북, note 음(60이 가운데 도), long 몇 초, hard 세기, side 왼쪽(-1)~오른쪽(1) }] }
function composeTune(place, { turn = 0, night = false, feast = false, roll = Math.random }) {
  const look = TUNES[place] || TUNES[''];
  const { songs = [] } = look;
  const song = songs.length && (look.always || turn % 2 === 0) ? SONGS[songs[(turn >> 1) % songs.length]] : null;
  const { bar, tempo: plain, first = 0, swing = 0, chords, lead, under, drum: beats, loud: even = 1 } = song || look;
  const [tempo, drum] = feast ? [plain * 1.14, beats || FEAST_BEATS[bar]] : [plain, beats];
  // 짓는 가락이 너무 짧으면 하나 더 지어 잇는다.
  const more = song || (bar * 16 * 60) / tempo > 36 ? 1 : 2;
  const { notes: tune, long } = song ? readAbc(song.abc, song.key) : { notes: Array.from({ length: more }, (_, k) => improvise(look, roll).map((note) => ({ ...note, at: note.at + k * bar * 16 }))).flat(), long: bar * 16 * more };
  const pace = 60 / (tempo * (night ? 0.86 : 1)); // 길이 1이 몇 초인지
  // 뒤 박을 조금 늦춘다.
  const beat = (at) => {
    const [pair, rest] = [Math.floor(at / 2) * 2, at - Math.floor(at / 2) * 2];
    return (pair + (rest < 1 ? rest * (1 + swing) : 1 + swing + (rest - 1) * (1 - swing))) * pace;
  };
  const notes = [];
  const add = (at, long1, more) => notes.push({ at: beat(at), long: beat(at + long1) - beat(at), ...more, hard: more.hard * even });
  const turns = song ? lead : [lead[(turn >> 1) % lead.length]];
  const whole = Math.ceil((long - first) / bar) * bar; // 한 번 도는 길이
  turns.forEach((voice, round) => {
    const start = round * whole + first;
    tune.forEach(({ at, long: n, note }) => {
      const strong = (at - first) % bar === 0;
      add(round * whole + at, n, { voice, note, hard: (strong ? 0.86 : 0.68 + 0.12 * roll()) * (night ? 0.8 : 1), side: -0.12 });
    });
    const [by, shape, tones, every] = under;
    const names = chords?.split(' ');
    for (let n = 0; n * bar < whole; n += 1) {
      const from = start + n * bar;
      if (shape === 'drone') {
        for (let k = 0; k * every < bar; k += 1) add(from + k * every, by === 'didgeridoo' ? bar : every * 1.6, { voice: by, note: look.tonic + tones[(k + n * (tones.length > 1 && bar === every ? 1 : 0)) % tones.length], hard: k ? 0.34 : 0.46, side: 0.18 });
      } else {
        const parts = names[n % names.length].split('-').map(readChord);
        UNDERS[shape](bar / parts.length).forEach(([at, what, n1, hard]) => parts.forEach(({ root, tones: set }, k) => {
          const low = 40 + ((root - 4 + 12) % 12); // 밑음은 40~51 사이
          const spots = [low, low + (set[2] ?? 7), low + 12, low + 12 + set[1], low + 12 + set[2], low + 24];
          const spot = from + (k * bar) / parts.length + at;
          const say = (note, loud) => add(spot, n1, { voice: by, note, hard: loud, side: 0.2 });
          if (what === 'c') spots.slice(2, 5).forEach((note, i) => say(note + (note < 52 ? 12 : 0), hard * (1 - i * 0.08)));
          else say((what === 'b' && spots[0]) || (what === 'f' && spots[1]) || spots[what], hard * (night ? 0.85 : 1));
        }));
        if (look.pad) parts.forEach(({ root, tones: set }, k) => set.slice(0, 3).forEach((tone) => add(from + (k * bar) / parts.length, bar / parts.length, { voice: 'pad', note: 52 + ((root - 4 + 12) % 12) + tone, hard: 0.3, side: tone % 2 ? 0.4 : -0.4 })));
      }
      if (drum && !night) [...drum[n % drum.length]].forEach((letter, i) => (DRUMS[letter] || []).forEach(([hit, loud]) => add(from + i, 1, { hit, hard: loud * (i ? 0.85 : 1) * (feast ? 1.35 : 1), side: 0.05 })));
    }
  });
  notes.sort((a, b) => a.at - b.at);
  return { notes, long: beat(turns.length * whole + first) + 1.5 };
}
// 해냈을 때 울리는 짧은 가락. 그 고장의 음계로 오른다. big: 큰일이면 더 길게
function cheerTune(place, big) {
  const { tonic, scale, lead } = TUNES[place] || TUNES[''];
  const five = scale.length > 5 ? [0, 2, 4].map((i) => scale[i]) : [0, 2, 3].map((i) => scale[i]);
  const tones = big ? [...five, ...five.map((tone) => tone + 12), 24] : [five[0], five[1], five[2], 12];
  const voice = (lead || ['piano'])[0];
  return tones.map((tone, i) => ({ at: i * (big ? 0.13 : 0.1), voice, note: tonic + tone, long: i === tones.length - 1 ? 1.4 : 0.35, hard: i === tones.length - 1 ? 0.95 : 0.7, side: 0 }));
}
