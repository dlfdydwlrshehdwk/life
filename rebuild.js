// 마을 맡기: 부탁을 여러 번 들어주고 그 마을이 바라는 명소(asks.js의 TALES)까지 세워주면 마을이 통째로 내 것이 된다. 헌 집을 허물고 마음대로 다시 짓는다.
//
// 맡은 마을의 모닥불은 내 건물(kind: 'hearth')이고, 어느 마을의 것인지는 그 건물의 seat에 있다. 모닥불이 있으면 맡은 마을이다.
// 물려받은 집에는 old(마을)가 붙는다. 한 번이라도 키우면 내가 지은 집으로 친다(isOld).
// 집을 허물면 살던 이웃은 떠나지 않고 모닥불의 folks로 옮겨가서, 가까이에 새집이 생길 때까지 기다린다(town.js의 camp).
// 모닥불에는 그 나라의 특산물이 저절로 모인다. 마을이 커지고 편의시설과 꾸미기가 여러 가지일수록 더 모인다(town.js의 rateOf).

// 여기 숫자를 바꾸면 느낌이 달라진다.
const TRUST = {
  after: 3, // 부탁을 이만큼 들어주면(집이 여섯 채로 다 차면) 명소를 지어달라고 한다.
  slots: 16, // 맡은 마을마다 그 나라에 더 지을 수 있는 집의 수. 물려받은 일곱 채도 여기서 센다.
  far: 30 * BODY, // 모닥불은 원래 자리에서 이만큼까지 옮길 수 있다.
  folk: 2.19, // 마을 사람이 모닥불 앞에 서는 거리(사람 키)
  worth: 20, // 한 달에 모이는 특산물의 값어치(냥). 비싼 특산물일수록 천천히 모인다.
  stage: 0.5, // 마을이 한 단계 커질 때마다 이만큼 더 모인다.
  fall: 0.55, // 건물 하나가 주저앉는 시간(초)
  each: 0.3, // 여러 채를 허물 때 다음 집까지의 시간(초)
};
// 물려받은 그대로인 집인지
const isOld = ({ old, tier }) => Boolean(old) && !tier;
// 그 마을의 모닥불에 모이는 것. 다른 일터의 yields와 같은 모양으로 바꾼다. gift: 광장을 키우면 몇 배로 모이는지
const gifts = new Map();
function giftOf(seat, { gift, ...yields }) {
  const key = `${seat} ${gift}`;
  if (!gifts.has(key)) {
    const { special, cost } = COUNTRIES[VILLAGES[seat].home];
    gifts.set(key, { ...yields, item: special, month: (TRUST.worth / cost) * gift });
  }
  return gifts.get(key);
}

/* ---------- 모형. 사람 키가 1, 바닥이 원점, 앞이 +Z. 마을 사람은 앞에 선다. ---------- */

const FLAGS = ['#c8443a', '#f0c65c', '#3f7fc4'];
// 장작불. y: 바닥의 높이
function campfire(kit, y, size = 1) {
  kit.within([0, y, 0], 0, size, () => {
    for (let i = 0; i < 5; i += 1) kit.beam([Math.cos(i * 1.257) * 0.36, 0.02, Math.sin(i * 1.257) * 0.36], [Math.cos(i * 1.257) * -0.06, 0.44, Math.sin(i * 1.257) * -0.06], 0.1, '#6b4c34');
    kit.tube(0.001, 0.21, 0.72, 0, 0.12, 0, '#ff8a2e', 6);
    kit.tube(0.001, 0.13, 0.46, 0.03, 0.14, 0.12, LAMP, 5);
    kit.tube(0.001, 0.1, 0.36, -0.1, 0.14, 0.02, LAMP, 5);
  });
}
// 뒤쪽 두 기둥 사이에 건 깃발들. 나라의 색으로 바뀐다(styles.js).
function bunting(kit, y) {
  const [x, z, high] = [1.18, -1.34, 1.75];
  [-x, x].forEach((side) => {
    kit.beam([side, y, z], [side, y + high, z], 0.09, '#8a5c34');
    kit.ball(0.08, side, y + high + 0.04, z, '#e0a83a', 7);
  });
  const at = (k) => [mix(-x, x, k), y + high - 0.1 - 0.34 * Math.sin(k * Math.PI), z];
  for (let i = 0; i < 8; i += 1) kit.beam(at(i / 8), at((i + 1) / 8), 0.022, '#e6d3a4');
  for (let i = 0; i < 7; i += 1) {
    const [a, b, c] = at((i + 1) / 8);
    kit.add(new THREE.ConeGeometry(0.125, 0.27, 3).rotateX(Math.PI).scale(1, 1, 0.16), FLAGS[i % 3], a, b - 0.14, c);
  }
}
const PAVERS = ['#b5b4af', '#a5a6a5', '#c0beb6', '#969899'];
// 둥글게 깐 돌바닥
function pavement(kit) {
  kit.tube(1.6, 1.66, 0.05, 0, 0, 0, '#8d8f8f', 26);
  [[1.4, 21, 0.37, 0.3], [1.04, 16, 0.36, 0.3], [0.7, 11, 0.35, 0.28]].forEach(([r, many, w, d], row) => {
    for (let i = 0; i < many; i += 1) {
      const angle = ((i + row * 0.4) / many) * Math.PI * 2;
      kit.box(w, 0.025, d, Math.sin(angle) * r, 0.05, Math.cos(angle) * r, PAVERS[(i * 3 + row) % 4], angle);
    }
  });
}
// 돌 의자
const bench = (kit, x, z, turn) => kit.within([x, 0.07, z], turn, 1, () => {
  [-0.24, 0.24].forEach((side) => kit.box(0.1, 0.2, 0.2, side, 0, 0, '#85878a'));
  kit.box(0.74, 0.07, 0.27, 0, 0.2, 0, '#cfccc2');
});
// 돌기둥 등
const lantern = (kit, x, z) => kit.within([x, 0.05, z], 0, 1, () => {
  kit.box(0.24, 0.08, 0.24, 0, 0, 0, '#85878a');
  kit.box(0.1, 0.72, 0.1, 0, 0.08, 0, '#969899');
  kit.box(0.22, 0.22, 0.22, 0, 0.8, 0, LAMP);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => kit.box(0.04, 0.24, 0.04, a * 0.11, 0.79, b * 0.11, '#85878a'));
  kit.add(new THREE.ConeGeometry(0.23, 0.16, 4).rotateY(Math.PI / 4), '#6f7070', 0, 1.1, 0);
});
const CORNERS = [[-1.22, 0.86], [1.22, 0.86]];
Object.assign(HOME_MODELS, {
  // 마을 모닥불: 돌을 두른 큰 불, 통나무 의자, 깃발
  hearth(kit) {
    for (let i = 0; i < 11; i += 1) kit.ball(0.14, Math.cos(i * 0.571) * 0.56, 0.03, Math.sin(i * 0.571) * 0.56, i % 2 ? '#a5a6a5' : '#85878a', 6);
    campfire(kit, 0, 1.12);
    [[-1.26, 0.06, Math.PI / 2], [1.26, 0.06, Math.PI / 2], [0, -1.12, 0]].forEach(([x, z, turn]) => kit.within([x, 0, z], turn, 1, () => {
      kit.add(new THREE.CylinderGeometry(0.15, 0.15, 0.86, 8).rotateZ(Math.PI / 2), (a) => (Math.abs(a) > 0.42 ? '#e0bd86' : '#a9763f'), 0, 0.17, 0);
      [-0.28, 0.28].forEach((side) => kit.box(0.1, 0.1, 0.3, side, 0, 0, '#5f4129'));
    }));
    bunting(kit, 0);
  },
  // 돌 광장: 돌바닥 한가운데의 화로와 의자, 돌등
  plaza(kit) {
    pavement(kit);
    kit.tube(0.56, 0.4, 0.3, 0, 0.05, 0, '#85878a', 10);
    kit.tube(0.6, 0.58, 0.07, 0, 0.33, 0, '#b5b4af', 10);
    campfire(kit, 0.36, 0.92);
    [[-1.26, 0.04, Math.PI / 2], [1.26, 0.04, Math.PI / 2], [0, -1.16, 0]].forEach((at) => bench(kit, ...at));
    CORNERS.forEach(([x, z]) => lantern(kit, x, z));
    bunting(kit, 0.02);
  },
  // 분수 광장: 두 층 물그릇에서 물이 흘러내린다.
  fountain(kit) {
    pavement(kit);
    const [water, foam] = ['#5fb7d6', '#dff3fa'];
    kit.spun([[0.8, 0.05], [0.8, 0.34], [0.84, 0.42], [0.98, 0.42], [1, 0.34], [0.94, 0.12], [1.02, 0.05]], 0, 0, 0, '#b5b4af', 22, 16);
    kit.tube(0.84, 0.84, 0.02, 0, 0.3, 0, water, 22);
    kit.tube(0.13, 0.2, 0.62, 0, 0.3, 0, '#969899', 9);
    kit.tube(0.5, 0.14, 0.2, 0, 0.84, 0, '#c0beb6', 14);
    kit.tube(0.44, 0.44, 0.02, 0, 1.03, 0, water, 14);
    kit.tube(0.08, 0.12, 0.36, 0, 1.04, 0, '#969899', 8);
    kit.tube(0.27, 0.08, 0.13, 0, 1.36, 0, '#c0beb6', 12);
    kit.tube(0.23, 0.23, 0.02, 0, 1.48, 0, water, 12);
    kit.tube(0.03, 0.05, 0.22, 0, 1.49, 0, foam, 6);
    kit.ball(0.07, 0, 1.74, 0, foam, 7);
    // 위에서 아래로 떨어지는 물줄기: [어디서, 어디까지, 솟는 높이]
    for (let i = 0; i < 8; i += 1) {
      const angle = i * 0.785 + 0.39;
      const [near, far, top, low, rise] = i % 2 ? [0.25, 0.42, 1.48, 1.05, 0.05] : [0.48, 0.72, 1.03, 0.32, 0.09];
      const at = (k) => [Math.sin(angle) * mix(near, far, k), mix(top, low, k * k) + rise * Math.sin(k * Math.PI), Math.cos(angle) * mix(near, far, k)];
      for (let k = 0; k < 4; k += 1) kit.beam(at(k / 4), at((k + 1) / 4), 0.05, foam);
    }
    [[-1.3, 0.04, Math.PI / 2], [1.3, 0.04, Math.PI / 2]].forEach((at) => bench(kit, ...at));
    CORNERS.forEach(([x, z]) => lantern(kit, x, z));
    // 꽃 화분
    [[-0.62, 1.32], [0.62, 1.32], [0, -1.24]].forEach(([x, z], i) => {
      kit.tube(0.17, 0.12, 0.18, x, 0.07, z, '#b5694a', 9);
      for (let k = 0; k < 6; k += 1) kit.ball(0.075, x + Math.cos(k * 1.047) * 0.1, 0.29 + 0.03 * (k % 2), z + Math.sin(k * 1.047) * 0.1, ['#f2718c', '#ffd24d', '#ffffff'][(k + i) % 3], 6);
      kit.ball(0.09, x, 0.33, z, '#5fa050', 7);
    });
    bunting(kit, 0.02);
  },
});
// 특산물이 쌓이는 자리는 모닥불 뒤쪽의 양옆이다.
const giftSpots = (y) => [[-0.72, y, -1.02], [0.72, y, -1.02], [-0.86, y, -0.62], [0.86, y, -0.62], [-0.78, y + 0.27, -0.82], [0.78, y + 0.27, -0.82]];
Object.assign(HOME_SIZE, {
  hearth: { size: 1.6, tall: 1.9, rank: 2, slim: 0.42, pile: giftSpots(0) },
  plaza: { tall: 1.9, pile: giftSpots(0.07) },
  fountain: { tall: 1.95, slim: 0.68, pile: giftSpots(0.07).map(([x, y, z]) => [x * 1.24, y, z * 1.12]) },
});
GROWN.hearth = ['hearth', 'plaza', 'fountain'];

// 모닥불 곁에 쌓이는 특산물(town.js의 PILE_MODELS)
const GIFT_PILES = {
  // 겹쳐 쌓은 기와
  tile(kit) {
    [[0, [-0.14, 0, 0.14]], [0.13, [-0.07, 0.07]]].forEach(([y, rows], i) => {
      kit.box(rows.length * 0.14 + 0.02, 0.06, 0.36, 0, y, 0, i ? '#59636f' : '#434c58');
      rows.forEach((x) => kit.add(new THREE.CylinderGeometry(0.068, 0.068, 0.38, 8).rotateX(Math.PI / 2), i ? '#4a5360' : '#5f6a77', x, y + 0.07, 0));
    });
  },
  // 포갠 다다미
  tatami(kit) {
    [0, 0.08, 0.16].forEach((y, i) => {
      kit.box(0.46, 0.07, 0.3, 0, y, 0, i % 2 ? '#c3cb88' : '#d2d79c');
      [-0.215, 0.215].forEach((x) => kit.box(0.035, 0.074, 0.304, x, y, 0, '#4f6b45'));
    });
  },
  // 비단 두루마리
  silk(kit) {
    [[-0.1, 0.09, '#d8372a'], [0.1, 0.09, '#f2b8c6'], [0, 0.25, '#e8b94a']].forEach(([z, y, color]) => {
      kit.add(new THREE.CylinderGeometry(0.095, 0.095, 0.36, 10).rotateZ(Math.PI / 2), color, 0, y, z);
      kit.add(new THREE.CylinderGeometry(0.035, 0.035, 0.46, 7).rotateZ(Math.PI / 2), '#6b4c34', 0, y, z);
    });
  },
  // 둘둘 만 양탄자
  carpet(kit) {
    [[0, 0.12, '#b8332b'], [0, 0.33, '#2f6f8f']].forEach(([z, y, color]) => {
      kit.add(new THREE.CylinderGeometry(0.125, 0.125, 0.48, 11, 8).rotateZ(Math.PI / 2), (x) => (Math.abs(x) > 0.2 ? '#f0e2c0' : (Math.abs(x) > 0.1 && Math.abs(x) < 0.16 && '#e8a02e') || color), 0, y, z);
    });
  },
  // 다듬은 대리석
  marble(kit) {
    kit.box(0.42, 0.18, 0.32, 0, 0, 0, '#f3f0ea');
    kit.box(0.3, 0.16, 0.24, -0.03, 0.18, 0.01, '#dfe0e4', 0.3);
    [-0.09, 0.08].forEach((x) => kit.box(0.02, 0.004, 0.3, x, 0.18, 0, '#b9bcc6', 0.4));
  },
  // 파피루스 다발과 두루마리
  papyrus(kit) {
    [-0.1, 0, 0.1].forEach((x, i) => kit.add(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 7).rotateX(Math.PI / 2), i % 2 ? '#9fb35c' : '#b7c06c', x, 0.07, 0));
    [-0.05, 0.05].forEach((x) => kit.add(new THREE.CylinderGeometry(0.055, 0.055, 0.36, 8).rotateX(Math.PI / 2), '#ecdcae', x, 0.18, 0));
    kit.box(0.34, 0.03, 0.05, 0, 0.12, 0, '#2f8f8a');
  },
  // 색유리를 세워 담은 상자
  glass(kit) {
    kit.box(0.44, 0.12, 0.32, 0, 0, 0, '#a9763f');
    ['#3f7fc4', '#c8443a', '#f0c65c', '#4f9f6a'].forEach((color, i) => kit.box(0.34, 0.26, 0.02, 0, 0.06, -0.1 + i * 0.068, color));
  },
  // 알파카 털 뭉치
  alpaca(kit) {
    [[-0.11, 0.11, 0.05, '#f3ead8'], [0.12, 0.11, 0.03, '#c99a6b'], [0, 0.11, -0.12, '#8a6248'], [0.01, 0.27, -0.01, '#f7f1e4']].forEach(([x, y, z, color]) => kit.ball(0.125, x, y, z, color, 8));
  },
  // 하얀 바탕에 파란 꽃을 그린 도자기
  gzhel(kit) {
    const glaze = (x, y, z) => ((y > 0.05 && y < 0.09) || y > 0.25 || (y > 0.13 && y < 0.21 && Math.sin(Math.atan2(z, x) * 5) > 0.35) ? '#3a66b4' : '#f7fafd');
    [[-0.12, 0.06, 1], [0.13, 0.03, 0.86], [0.01, -0.13, 1.16]].forEach(([x, z, k]) => kit.within([x, 0, z], 0, k, () => kit.spun([[0.055, 0], [0.11, 0.07], [0.115, 0.15], [0.06, 0.24], [0.045, 0.28], [0.07, 0.32]], 0, 0, 0, glaze, 12, 12)));
  },
  // 붉은 방석을 얹은 흔들의자
  rocker(kit) {
    const wood = '#a9682f';
    [-0.13, 0.13].forEach((x) => {
      [[-0.2, 0.06, -0.08, 0.01], [-0.08, 0.01, 0.1, 0.01], [0.1, 0.01, 0.22, 0.06]].forEach(([a, b, c, d]) => kit.beam([x, b, a], [x, d, c], 0.026, '#7a4d2b'));
      kit.beam([x, 0.02, 0.1], [x, 0.25, 0.12], 0.026, wood);
      kit.beam([x, 0.02, -0.09], [x, 0.5, -0.17], 0.028, wood);
      kit.beam([x, 0.25, 0.13], [x, 0.27, -0.13], 0.028, wood);
    });
    kit.box(0.28, 0.03, 0.25, 0, 0.15, 0.01, wood);
    kit.box(0.24, 0.035, 0.21, 0, 0.18, 0.015, '#c8443a');
    [-0.07, 0, 0.07].forEach((x) => kit.beam([x, 0.18, -0.11], [x, 0.48, -0.165], 0.018, '#c98a4a'));
    kit.beam([-0.14, 0.49, -0.168], [0.14, 0.49, -0.168], 0.045, wood);
  },
  // 빛깔이 도는 오팔 원석
  opal(kit) {
    const shine = ['#7fd8d0', '#f6a8c4', '#8fb4f0', '#ffd27a', '#a8eab0', '#eaf5f3'];
    [[-0.12, 0.1, 0.04, 0.13], [0.12, 0.09, 0.02, 0.115], [0, 0.09, -0.13, 0.12], [0.01, 0.25, -0.02, 0.12]].forEach(([x, y, z, r], i) => kit.add(new THREE.IcosahedronGeometry(r, 1).scale(1, 0.84, 1), (a, b, c) => (scatter(a * 31 + b * 17 + c * 23 + i) < 0.24 ? '#b9744a' : shine[Math.floor(scatter(a * 13 + b * 29 + c * 7 + i * 3) * shine.length)]), x, y, z, i));
  },
};
