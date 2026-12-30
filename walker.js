// 지구를 걸어 다니는 사람. 키 1, 발바닥이 원점, 앞쪽이 +Z

// 사람과 뗏목에 칠하는 재질. 자기 자리의 낮밤을 따르되, 밤에도 알아볼 만큼은 밝다.
function buildPaint(uniforms) {
  const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  paint.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${NIGHT_CHUNK}\nuniform vec3 uWalker;`)
      .replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, nightGrade(outgoingLight, uWalker), 0.6);
        #include <opaque_fragment>`);
  };
  return paint;
}

// 사람의 재질에 살결을 더한다. 조각마다 적힌 aSheen[윤기, 빛]을 읽는다(살이 아니면 0).
function withSheen(material) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aSheen;\nvarying vec2 vSheen;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSheen = aSheen;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vSheen;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.34, vSheen.x);')
      // 해가 어디에 있든 보는 쪽에서 볼과 얼굴 둘레가 반들거리게 한다. 볼터치처럼 동그랗게 보이면 안 된다. 어두우면 윤기도 어두워진다.
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        float sheenEdge = pow(1.0 - max(dot(normal, normalize(vViewPosition)), 0.0), 2.5);
        float sheenSpot = pow(max(dot(normal, normalize(vec3(-0.46, -0.26, 0.85))), 0.0), 60.0);
        reflectedLight.directSpecular += vSheen.x * (0.38 * sheenSpot + 0.38 * sheenEdge) * (0.15 + reflectedLight.directDiffuse + reflectedLight.indirectDiffuse);`)
      .replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, diffuseColor.rgb * (0.95 + 0.7 * sheenEdge), 0.8 * vSheen.y);
        #include <opaque_fragment>`);
  };
  return material;
}

// 손잡이는 +Z로 뻗고, 쥐는 곳이 원점. 쇠도구는 돌도구보다 날이 크고 날 끝이 번쩍인다.
const TOOL_MODELS = {
  // 등에 메는 가방. 덮개가 +Z를 본다.
  sack(kit) {
    kit.box(0.27, 0.27, 0.13, 0, -0.14, 0, '#b5793f');
    kit.box(0.29, 0.11, 0.155, 0, 0.05, 0.005, '#d6a567');
    kit.box(0.18, 0.1, 0.03, 0, -0.12, 0.07, '#c8443a');
    kit.box(0.18, 0.025, 0.034, 0, -0.085, 0.07, '#f0c65c');
    kit.box(0.045, 0.09, 0.025, 0, -0.01, 0.085, '#5f4129');
    kit.add(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8).rotateZ(Math.PI / 2), '#e6d3a4', 0, 0.2, 0);
  },
  backpack(kit) {
    kit.box(0.31, 0.34, 0.15, 0, -0.17, 0.01, '#8a4f28');
    kit.box(0.33, 0.12, 0.18, 0, 0.08, 0.015, '#b5703a');
    kit.box(0.2, 0.13, 0.04, 0, -0.14, 0.095, '#a8622f');
    [-1, 1].forEach((side) => kit.box(0.05, 0.18, 0.1, side * 0.175, -0.15, 0.01, '#6f3d1e'));
    kit.box(0.045, 0.11, 0.025, 0, 0.01, 0.112, '#e6c98a');
    kit.add(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 8).rotateZ(Math.PI / 2), '#e6d3a4', 0, 0.25, 0.01);
  },
  ironpack(kit) {
    kit.box(0.34, 0.42, 0.17, 0, -0.21, 0.02, '#3f5f78');
    kit.box(0.36, 0.13, 0.2, 0, 0.12, 0.025, '#5f8aa6');
    [-0.1, 0.1].forEach((x) => kit.box(0.03, 0.46, 0.215, x, -0.215, 0.025, '#a9b4c0'));
    [-0.14, 0.05].forEach((y) => kit.box(0.365, 0.03, 0.205, 0, y, 0.022, '#c9d0d8'));
    kit.box(0.07, 0.09, 0.03, 0, -0.03, 0.13, '#f0c65c');
    kit.add(new THREE.CylinderGeometry(0.06, 0.06, 0.38, 8).rotateZ(Math.PI / 2), '#c8443a', 0, 0.31, 0.02);
  },
  // 지게: 두 다리에 짐을 높이 쌓고 새끼줄로 묶었다.
  jige(kit) {
    [-1, 1].forEach((side) => {
      kit.beam([side * 0.17, -0.34, -0.02], [side * 0.09, 0.52, -0.02], 0.035, '#8a5c34');
      kit.beam([side * 0.15, -0.16, 0], [side * 0.15, -0.1, 0.27], 0.03, '#8a5c34');
    });
    [-0.2, 0.3].forEach((y) => kit.box(0.28, 0.03, 0.03, 0, y, -0.02, '#8a5c34'));
    kit.box(0.38, 0.2, 0.24, 0, -0.08, 0.13, '#d6a567');
    kit.box(0.33, 0.15, 0.21, 0, 0.12, 0.12, '#c8443a');
    kit.box(0.26, 0.13, 0.18, 0, 0.27, 0.11, '#5f8aa6');
    kit.box(0.03, 0.49, 0.255, 0, -0.085, 0.13, '#f4e7c8');
    kit.box(0.39, 0.025, 0.25, 0, 0.01, 0.13, '#f4e7c8');
  },
  axe(kit) {
    kit.beam([0, 0, -0.1], [0, 0, 0.42], 0.04, '#8a5c34');
    kit.box(0.05, 0.15, 0.13, 0, -0.17, 0.34, '#9fa3a7');
    kit.box(0.03, 0.06, 0.18, 0, -0.21, 0.34, '#d3d6d9');
    kit.box(0.065, 0.05, 0.1, 0, -0.03, 0.34, '#e6d3a4');
  },
  pick(kit) {
    kit.beam([0, 0, -0.1], [0, 0, 0.44], 0.04, '#8a5c34');
    kit.beam([0, 0.02, 0.4], [0, -0.24, 0.31], 0.06, '#9fa3a7');
    kit.beam([0, -0.02, 0.4], [0, 0.2, 0.33], 0.055, '#b4b7ba');
    kit.box(0.075, 0.07, 0.08, 0, -0.035, 0.38, '#e6d3a4');
  },
  ironaxe(kit) {
    kit.beam([0, 0, -0.12], [0, 0, 0.46], 0.042, '#6b4428');
    kit.box(0.06, 0.12, 0.12, 0, -0.1, 0.36, '#4a5360');
    kit.box(0.045, 0.1, 0.2, 0, -0.19, 0.36, '#6f7b8a');
    kit.box(0.028, 0.055, 0.27, 0, -0.235, 0.36, '#e9eef2');
    kit.box(0.055, 0.06, 0.08, 0, 0.02, 0.36, '#4a5360');
    kit.box(0.056, 0.05, 0.06, 0, -0.025, 0.24, '#c8323c');
  },
  ironpick(kit) {
    kit.beam([0, 0, -0.12], [0, 0, 0.48], 0.042, '#6b4428');
    kit.box(0.08, 0.1, 0.1, 0, -0.05, 0.42, '#4a5360');
    kit.beam([0, 0.02, 0.45], [0, -0.2, 0.39], 0.06, '#6f7b8a');
    kit.beam([0, -0.18, 0.4], [0, -0.32, 0.31], 0.04, '#e9eef2');
    kit.beam([0, -0.02, 0.45], [0, 0.18, 0.39], 0.06, '#6f7b8a');
    kit.beam([0, 0.16, 0.4], [0, 0.28, 0.32], 0.04, '#e9eef2');
    kit.box(0.056, 0.05, 0.06, 0, -0.025, 0.28, '#c8323c');
  },
  goldaxe(kit) {
    kit.beam([0, 0, -0.12], [0, 0, 0.46], 0.042, '#6b4428');
    kit.box(0.066, 0.12, 0.13, 0, -0.1, 0.36, '#c8922a');
    kit.box(0.05, 0.1, 0.22, 0, -0.19, 0.36, '#f0b93a');
    kit.box(0.03, 0.06, 0.3, 0, -0.24, 0.36, '#ffe9a6');
    kit.box(0.06, 0.07, 0.09, 0, 0.02, 0.36, '#c8922a');
    kit.ball(0.034, 0, -0.03, 0.44, '#3fb27f', 8);
    kit.box(0.056, 0.05, 0.06, 0, -0.025, 0.24, '#c8323c');
  },
  gempick(kit) {
    kit.beam([0, 0, -0.12], [0, 0, 0.48], 0.042, '#6b4428');
    kit.box(0.084, 0.1, 0.1, 0, -0.05, 0.42, '#d9a53a');
    kit.beam([0, 0.02, 0.45], [0, -0.2, 0.39], 0.064, '#3fb27f');
    kit.beam([0, -0.18, 0.4], [0, -0.33, 0.31], 0.042, '#b5f0d2');
    kit.beam([0, -0.02, 0.45], [0, 0.18, 0.39], 0.064, '#3fb27f');
    kit.beam([0, 0.16, 0.4], [0, 0.29, 0.32], 0.042, '#b5f0d2');
    kit.box(0.056, 0.05, 0.06, 0, -0.025, 0.28, '#d9a53a');
  },
  knife(kit) {
    kit.beam([0, 0, -0.09], [0, 0, 0.07], 0.045, '#8a5c34');
    kit.box(0.1, 0.035, 0.03, 0, -0.018, 0.08, '#e6d3a4');
    kit.box(0.022, 0.075, 0.2, 0, -0.04, 0.19, '#d3dae0');
    kit.box(0.02, 0.045, 0.07, 0, -0.01, 0.31, '#e9eef2');
  },
  // 낚싯대. 끝이 +Z로 1.24만큼 뻗는다(fishing.js가 그 끝에서 줄을 그린다).
  rod(kit) {
    kit.beam([0, 0, -0.17], [0, 0, 0.13], 0.044, '#6b4428');
    kit.beam([0, 0, 0.12], [0, 0, 0.56], 0.028, '#c79f5a');
    kit.beam([0, 0, 0.55], [0, 0, 0.94], 0.02, '#d9b56f');
    kit.beam([0, 0, 0.93], [0, 0, 1.24], 0.012, '#f0dca8');
    [0.13, 0.55, 0.93].forEach((z) => kit.box(0.036, 0.036, 0.03, 0, -0.018, z, '#c8443a'));
    kit.add(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12).rotateZ(Math.PI / 2), '#8d9399', 0, -0.07, 0.07);
    kit.box(0.02, 0.05, 0.02, 0, -0.05, 0.07, '#5a636c');
    kit.beam([-0.03, -0.07, 0.07], [-0.09, -0.07, 0.07], 0.014, '#5a636c');
  },
  // 둥글게 감아 허리에 찬 밧줄
  rope(kit) {
    [[0.1, 0], [0.085, 0.03], [0.1, 0.055]].forEach(([r, x], i) => kit.add(new THREE.TorusGeometry(r, 0.02, 5, 14).rotateY(Math.PI / 2), i % 2 ? '#c79f5a' : '#e6c98a', x - 0.03, 0, 0.08));
    kit.box(0.11, 0.06, 0.05, 0, 0.07, 0.08, '#8a4f28');
  },
  // 다 만들었을 때 들어 보이는 털옷. 입은 모습은 buildWalker의 fur에 있다.
  coat(kit) {
    kit.tube(0.13, 0.2, 0.34, 0, -0.36, 0.05, '#a8683a', 8);
    kit.tube(0.215, 0.22, 0.05, 0, -0.38, 0.05, '#f4ecd8', 8);
    kit.tube(0.11, 0.15, 0.08, 0, -0.04, 0.05, '#f4ecd8', 8);
    [-1, 1].forEach((side) => {
      kit.beam([side * 0.12, -0.06, 0.05], [side * 0.27, -0.26, 0.05], 0.075, '#a8683a');
      kit.beam([side * 0.25, -0.24, 0.05], [side * 0.29, -0.29, 0.05], 0.09, '#f4ecd8');
    });
  },
  // 다 만들었을 때 들어 보이기만 한다. 평소에는 말 위에 있다.
  saddle(kit) {
    kit.box(0.26, 0.07, 0.36, 0, -0.03, 0.1, '#8a4f28');
    kit.box(0.18, 0.1, 0.05, 0, 0.02, 0.26, '#7a4322');
    kit.box(0.25, 0.11, 0.05, 0, 0.02, -0.06, '#7a4322');
    [-1, 1].forEach((side) => kit.box(0.03, 0.24, 0.26, side * 0.14, -0.22, 0.1, '#c8323c'));
  },
};
// 안 쓸 때 몸에 지니는 자리 [자리, 돌린 각도]. 여기 없으면 보이지 않는다.
const TOOL_REST = {
  sack: [[0, -0.02, -0.19], [0, Math.PI, 0]],
  axe: [[-0.13, 0.03, -0.27], [-Math.PI / 2, 0, -0.55]],
  pick: [[0.13, 0.03, -0.27], [-Math.PI / 2, 0, 0.55]],
  knife: [[0.175, 0.07, 0.05], [1.25, 0, 0]], // 허리춤
  rope: [[-0.19, 0, -0.06], [0, 0, 0]],
  rod: [[0.17, -0.2, -0.2], [-Math.PI / 2, 0, -0.1]],
};
Object.assign(TOOL_REST, { backpack: TOOL_REST.sack, ironpack: TOOL_REST.sack, jige: TOOL_REST.sack, ironaxe: TOOL_REST.axe, ironpick: TOOL_REST.pick, goldaxe: TOOL_REST.axe, gempick: TOOL_REST.pick });

function buildWalker(mergeGeometries, paint) {
  // 조각을 모아 한 덩어리로 만든다.
  const shapeBy = (make, sheen = '') => {
    const kit = landmarkKit(THREE);
    make(kit);
    kit.parts.forEach((part) => {
      const [, gloss, glow] = part.shine ? ['', part.shine, 0] : SHEENS[part.flesh ? sheen : '']; // shine: 가죽이나 새틴의 윤기(0~1)
      part.setAttribute('aSheen', new THREE.BufferAttribute(new Float32Array(part.attributes.position.count * 2).map((_, i) => (i % 2 ? glow : gloss)), 2));
    });
    return mergeGeometries(kit.parts);
  };
  // 관절을 원점으로 삼은 조각
  const limb = (parent, [x, y, z], make) => {
    const joint = new THREE.Group();
    joint.position.set(x, y, z);
    const mesh = new THREE.Mesh(shapeBy(make), paint);
    Object.assign(mesh, { castShadow: true, receiveShadow: true });
    joint.add(mesh);
    parent.add(joint);
    return joint;
  };
  const object = new THREE.Group();
  // 머리와 옷은 고르는 대로 바뀐다(guise.js). 관절은 그대로 두고 조각만 갈아 끼운다.
  let [guise, warm, flared, topped] = [BARE, false, false, '']; // 고른 모습, 털옷을 껴입었는지, 치마나 긴 옷자락이 있는지, 지금 머리를 만든 값
  const plain = figureOf({ ...BARE, low: 'skirt' }, false);
  const body = limb(object, [0, 0.32, 0], (kit) => FIGURE.body(kit, plain));
  const head = limb(body, [0, 0.33, 0], (kit) => FIGURE.head(kit, plain));
  const legs = [-1, 1].map((side) => limb(object, [side * 0.07, 0.3, 0], (kit) => FIGURE.leg(kit, plain, side)));
  const arms = [-1, 1].map((side) => limb(body, [side * 0.135, 0.27, 0], (kit) => FIGURE.arm(kit, plain, side)));
  const flap = limb(object, [0, 0.32, 0], (kit) => FIGURE.flap(kit, plain)); // 치마나 옷자락
  function dress(next, cold = warm) {
    [guise, warm] = [next, cold];
    const figure = figureOf(guise, warm);
    const swap = ({ children: [mesh] }, make) => {
      mesh.geometry.dispose();
      mesh.geometry = shapeBy(make, figure.sheen);
    };
    swap(body, (kit) => FIGURE.body(kit, figure));
    // 머리는 만드는 데 오래 걸리니, 옷만 바뀌었으면 그대로 둔다.
    const { skin, sheen, hair, tint, mood, paint: made, hat, trim } = figure;
    const top = [skin, sheen, hair, tint, mood, made, warm, !warm && hat, hat && trim].join();
    if (top !== topped) swap(head, (kit) => FIGURE.head(kit, figure));
    topped = top;
    legs.forEach((leg, i) => swap(leg, (kit) => FIGURE.leg(kit, figure, i ? 1 : -1)));
    arms.forEach((arm, i) => swap(arm, (kit) => FIGURE.arm(kit, figure, i ? 1 : -1)));
    flared = Boolean(figure.flap);
    flap.visible = flared;
    if (flared) swap(flap, (kit) => FIGURE.flap(kit, figure));
  }
  dress(BARE);
  // 털옷. 추운 데서만 입는다: 몸통, 모자, 소매, 장화
  const [pelt, wool] = ['#a8683a', '#f4ecd8'];
  const fur = [
    limb(body, [0, 0, 0], (kit) => {
      kit.tube(0.14, 0.205, 0.4, 0, -0.07, 0, pelt, 9);
      kit.tube(0.212, 0.222, 0.055, 0, -0.1, 0, wool, 9);
      kit.box(0.04, 0.32, 0.03, 0, -0.05, 0.178, wool);
      kit.tube(0.15, 0.17, 0.07, 0, 0.27, 0, wool, 9);
      kit.tube(0.182, 0.186, 0.04, 0, 0.08, 0, '#7a4322', 9);
    }),
    limb(head, [0, 0, 0], (kit) => {
      kit.add(new THREE.SphereGeometry(0.205, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56).rotateX(-0.42), pelt, 0, 0.165, -0.015);
      kit.add(new THREE.TorusGeometry(0.168, 0.036, 6, 14), wool, 0, 0.165, 0.08);
    }),
    ...arms.map((arm, i) => limb(arm, [0, 0, 0], (kit) => {
      const side = i ? 1 : -1;
      kit.box(0.095, 0.2, 0.1, side * 0.01, -0.19, 0, pelt);
      kit.box(0.105, 0.045, 0.11, side * 0.01, -0.21, 0, wool);
      kit.ball(0.05, side * 0.01, -0.26, 0, '#7a4322', 6);
    })),
    ...legs.map((leg) => limb(leg, [0, 0, 0], (kit) => {
      kit.box(0.105, 0.16, 0.12, 0, -0.29, 0.005, pelt);
      kit.box(0.115, 0.04, 0.13, 0, -0.14, 0.005, wool);
    })),
  ];
  fur.forEach((part) => { part.visible = false; });
  // 도구는 쓸 때 손에 들고, 안 쓸 때는 등에 멘다.
  const show = (parent, make) => {
    const joint = limb(parent, [0, 0, 0], make);
    joint.visible = false;
    return joint;
  };
  const tools = Object.fromEntries(Object.entries(TOOL_MODELS).map(([id, make]) => {
    const hand = show(arms[1], make);
    hand.position.set(0, -0.26, 0);
    const back = show(body, make);
    const [spot, turn] = TOOL_REST[id] || [[0, 0, 0], [0, 0, 0]];
    back.position.set(...spot);
    back.rotation.set(...turn, 'ZXY');
    return [id, { hand, back, owned: false }];
  }));
  const oar = show(object, (kit) => {
    kit.beam([0, 0.55, 0], [0, -0.75, 0], 0.035, '#8a5c34');
    kit.box(0.13, 0.3, 0.03, 0, -1, 0, '#b98449');
  });
  const HOLDS = { chop: ['goldaxe', 'ironaxe', 'axe'], dig: ['gempick', 'ironpick', 'pick'], stab: ['knife'], lasso: ['rope'], fish: ['rod'], back: ['jige', 'ironpack', 'backpack', 'sack'] }; // 동작마다 드는 도구. 앞의 것이 더 좋다. back은 동작이 아니라 등에 메는 가방이다.
  const replaced = (id) => Object.values(HOLDS).some((list) => list.slice(0, Math.max(list.indexOf(id), 0)).some((better) => tools[better].owned)); // 더 좋은 것이 있으면 앞의 것은 지니지 않는다.
  // 먹는 동안 앞에 드는 그릇(foods.js)
  const tray = new THREE.Group();
  tray.position.set(0, 0.08, 0.27);
  body.add(tray);
  let stride = 0;
  const now = { walk: 0, work: 0 };
  return {
    object,
    // owned: 가진 도구 { axe: true, … }
    owned: () => Object.fromEntries(Object.entries(tools).map(([id, tool]) => [id, Boolean(tool.owned)])),
    carry(owned) {
      Object.entries(tools).forEach(([id, tool]) => { tool.owned = Boolean(owned[id]); });
    },
    hold(mesh) {
      tray.clear();
      if (mesh) tray.add(mesh);
    },
    // 낚싯대에서 손잡이부터 far만큼(키) 간 자리. far가 0이면 물고기를 들어 보이는 왼손이다.
    tip(out, far) {
      const part = far ? tools.rod.hand : arms[0];
      part.updateWorldMatrix(true, false);
      return part.localToWorld(out.set(0, far ? 0 : -0.27, far));
    },
    // 고른 머리와 옷을 입힌다. next: guise.js의 BARE와 같은 모양
    dress: (next) => dress(next),
    // 털옷을 입거나 벗는다. 껴입은 동안에는 모자와 넓은 옷자락을 뺀다.
    wear(on) {
      if (on === warm) return;
      fur.forEach((part) => { part.visible = on; });
      dress(guise, on);
    },
    // moved: 이번에 걸은 거리(키의 몇 배), pose: 하고 있는 일('chop' 베기, 'dig' 캐기, 'scoop' 뜨기, 'stab' 찌르기, 'tame' 쓰다듬기, 'lasso' 밧줄 던지기, 'craft' 만들기, 'stir' 솥 젓기, 'eat' 앉아서 먹기, 'fish' 낚시(rod: fishing.js의 poseOf가 주는 팔의 각도), 'row' 노 젓기, 'steer' 키 잡기, 'helm' 키 바퀴 잡기, 'fly' 불 줄 당기기, 'dance' 손을 들고 춤추기, 'join' 손잡고 춤추기, 'show' 다 만든 도구 들어 보이기, 'climb' 비탈에 붙어 오르기), holding: 들어 보일 도구나 오르면서 쥘 도구, beat: 한 번 휘두르는 동안 0~1, clock: 지난 시간, seated: 타고 앉은 것('horse', 'car', 걸으면 ''), steer: 자동차를 꺾는 정도(-1~1)
    animate({ moved, pose, beat, clock, seconds, holding, seated, steer = 0, rod }) {
      const sits = RIDES[seated]?.sits || seated; // 화물차는 자동차처럼, 길 까는 차는 포크레인처럼 앉는다.
      const row = pose === 'row';
      const show = pose === 'show';
      const climb = pose === 'climb';
      stride += moved * (row ? 1.5 : 5.6);
      now.walk += ((moved > 0 && !row && !climb ? 1 : 0) - now.walk) * follow(12, seconds);
      const inHand = show || climb ? holding : HOLDS[pose]?.find((id) => tools[id].owned);
      Object.entries(tools).forEach(([id, { hand, back, owned }]) => {
        hand.visible = owned && inHand === id;
        back.visible = owned && !hand.visible && Boolean(TOOL_REST[id]) && !replaced(id) && !RIDES[seated]?.heavy; // 차에서는 의자에 걸리지 않게 내려놓는다.
      });
      oar.visible = row;
      now.work += ((pose ? 1 : 0) - now.work) * follow(14, seconds);
      const swing = Math.sin(stride) * now.walk;
      const step = flared ? 0.62 : 0.85; // 옷자락이 길면 다리가 삐져나오지 않게 조금 작게 걷는다.
      legs[0].rotation.x = swing * step;
      legs[1].rotation.x = -swing * step;
      // 천천히 들었다가 빠르게 내리친다. 0.6에서 닿는다.
      const lift = pose && !row && !show && !climb ? ease(0, 0.42, beat) - ease(0.42, 0.6, beat) * 1.15 + ease(0.66, 1, beat) * 0.15 : 0;
      const high = { chop: -2.1, dig: -2.7, scoop: -0.5, stab: -1.2, tame: -0.5, lasso: -1.9, craft: -1.3 }[pose] ?? 0;
      const rest = { chop: -0.85, dig: -0.75, scoop: -0.6, stab: -1, tame: -1.35, lasso: -1.1, craft: -0.7, row: -0.95, steer: -0.8, show: -2.75 }[pose] ?? 0;
      const breath = Math.sin(clock * 2) * 0.03;
      arms.forEach((arm, i) => {
        const side = i ? 1 : -1;
        arm.rotation.x = (i ? 1 : -1) * swing * 0.75 * (1 - now.work) + now.work * (rest + high * lift * 0.75);
        arm.rotation.z = side * (0.12 + breath) * (1 - now.work) - side * now.work * 0.28;
      });
      const stoop = { chop: 0.12, dig: 0.35, scoop: 0.75, stab: 0.25, craft: 0.6, row: 0.1 }[pose] ?? 0;
      body.rotation.x = now.walk * 0.1 + now.work * (stoop - lift * 0.3);
      body.rotation.y = pose === 'chop' ? now.work * (0.35 - lift * 0.7) : swing * 0.1;
      body.position.y = 0.32 + Math.abs(Math.cos(stride)) * 0.035 * now.walk - now.work * stoop * 0.05;
      // 다 만든 도구는 오른손으로 번쩍 들고, 날이 옆으로 보이게 돌린다.
      if (show) {
        arms[1].rotation.z = 0.42;
        arms[0].rotation.set(0, 0, -0.5);
      }
      Object.values(tools).forEach(({ hand }) => hand.rotation.set(show ? 1.18 : 0, 0, show ? -Math.PI / 2 : 0));
      if (row) {
        // 오른쪽 옆에서 노를 앞에서 뒤로 민다.
        const pull = Math.sin(stride);
        oar.position.set(0.3, 0.5 + 0.06 * Math.cos(stride), 0.22 + pull * 0.08);
        oar.rotation.set(pull * 0.5, 0, 0.42);
        arms.forEach((arm, i) => {
          arm.rotation.x = -1 - pull * 0.28 - i * 0.15;
          arm.rotation.z = i ? 0.35 : 0.75;
        });
        body.rotation.y = 0.35 + pull * 0.12;
      }
      if (pose === 'steer') {
        // 한 손은 뒤에서 뻗은 키를 잡고, 한 손은 허리에 둔다.
        arms[1].rotation.set(-0.55 + breath, 0, 0.1);
        arms[0].rotation.set(0.2, 0, -0.62 - breath);
      }
      if (pose === 'helm') {
        // 두 손으로 키 바퀴를 잡고 조금씩 돌린다.
        const spin = Math.sin(clock * 0.9) * 0.16;
        arms[0].rotation.set(-1.3 + spin, 0, 0.12);
        arms[1].rotation.set(-1.3 - spin, 0, -0.12);
      }
      if (pose === 'dance' || pose === 'join') {
        // 두 손을 들고 흔들거나, 양옆 사람과 손을 잡고 박자에 맞춰 발을 옮긴다. 축제에서 함께 춤출 때(feasts.js)
        const sway = Math.sin(clock * 5.9);
        const up = pose === 'dance';
        arms.forEach((arm, i) => arm.rotation.set(up ? -0.2 : -0.12, 0, (i ? 1 : -1) * (up ? 2.45 : 1.35) + sway * (up ? 0.22 : 0.08)));
        legs.forEach((leg, i) => { leg.rotation.x = Math.max((i ? 1 : -1) * sway, 0) * -0.7; });
        body.rotation.set(0, 0, sway * 0.07);
        body.position.y = 0.32;
      }
      if (pose === 'fish') {
        // 오른손으로 낚싯대를 쥐고 왼손으로 줄을 감는다. 낚으면 왼손으로 들어 보인다.
        const { arm, crank, lean, up } = rod;
        arms[1].rotation.set(up ? -1.15 : -arm, 0, -0.08);
        if (up) arms[0].rotation.set(-2.2, 0, -0.3);
        else arms[0].rotation.set(-0.95 - 0.22 * Math.sin(crank), 0, 0.5 + 0.12 * Math.cos(crank));
        body.rotation.set(lean, 0, 0);
        body.position.y = 0.32;
      }
      if (pose === 'stir') {
        // 솥 앞에 허리를 굽히고 국자를 젓는다.
        arms[1].rotation.set(-1.3 + 0.17 * Math.sin(clock * 4.6), 0, -0.1 + 0.2 * Math.cos(clock * 4.6));
        arms[0].rotation.set(-0.25, 0, -0.55);
        body.rotation.set(0.24, 0, 0);
        body.position.y = 0.31;
      }
      const sitting = pose === 'eat'; // 땅에 다리를 뻗고 앉아 왼손으로 그릇을 들고 먹는다.
      if (sitting) {
        const bite = Math.max(Math.sin(clock * 5.2), 0);
        arms[0].rotation.set(-1.05, 0, 0.42);
        arms[1].rotation.set(-1.05 - 1.2 * bite, 0, -0.42);
        body.rotation.set(0.04 + 0.05 * bite, 0, 0);
        body.position.y = 0.09;
      }
      legs.forEach((leg) => { leg.position.y = sitting ? 0.07 : 0.3; });
      if (pose === 'fly') {
        // 한 손은 머리 위의 불 줄을 당기고, 한 손은 바구니를 잡는다.
        arms[1].rotation.set(-2.75 + 0.22 * Math.sin(clock * 2.2), 0, -0.12);
        arms[0].rotation.set(-0.75, 0, -0.35);
      }
      if (pose === 'pilot') {
        // 다리를 앞으로 뻗고 앉아 오른손은 조종간, 왼손은 옆의 손잡이를 잡는다.
        arms[1].rotation.set(-1.05 + 0.06 * Math.sin(clock * 1.7), 0, -0.16);
        arms[0].rotation.set(-0.5 + 0.05 * Math.sin(clock * 1.1), 0, -0.14);
      }
      if (climb) {
        // 두 손을 번갈아 뻗어 짚고, 다리를 번갈아 끌어올린다.
        const reach = Math.sin(stride * 0.75);
        arms.forEach((arm, i) => arm.rotation.set(-2.15 + (i ? 1 : -1) * reach * 0.6, 0, i ? 0.3 : -0.3));
        body.rotation.set(0.16, reach * 0.12, reach * 0.07);
        body.position.y = 0.32 + Math.abs(reach) * 0.03;
      }
      if (pose === 'tame' || pose === 'lasso') arms[0].rotation.set(0.15, 0, -0.2); // 한 손으로만 쓰다듬는다.
      // 말 등에 걸터앉아 고삐를 쥔다. 차에서는 다리를 뻗고 앉는다.
      legs.forEach((leg, i) => {
        const side = i ? 1 : -1;
        leg.rotation.z = seated === 'horse' ? side * 0.62 : 0;
        if (seated) leg.rotation.x = { horse: -0.55, car: -1.42, digger: -1.42 }[sits];
        if (pose === 'pilot' || sitting) leg.rotation.x = -1.42;
        if (climb) leg.rotation.x = -0.5 - (i ? 1 : -1) * Math.sin(stride * 0.75) * 0.45;
      });
      if (seated) {
        body.position.y = 0.32;
        if (!pose) {
          body.rotation.set({ horse: 0.1, car: -0.06, digger: 0 }[sits], 0, 0);
          const [reach, near, turned] = { horse: [-0.95 + breath, 0.16, 0], car: [-1.32, 0.12, 0.3], digger: [-1.05 + breath, -0.12, 0.2] }[sits];
          arms.forEach((arm, i) => arm.rotation.set(reach + (i ? 1 : -1) * steer * turned, 0, i ? -near : near));
        }
      }
      // 옷자락은 몸을 조금만 따라 기울고, 걸을 때 살랑인다. 타고 앉으면 다리에 걸리니 감춘다.
      flap.visible = flared && !seated && !sitting && pose !== 'pilot';
      flap.position.y = body.position.y;
      flap.rotation.set(body.rotation.x * 0.2 - (climb ? 0.3 : 0), body.rotation.y * 0.4, body.rotation.z * 0.6 + swing * 0.05);
      head.rotation.x = -body.rotation.x * 0.6 + breath * 0.5;
      head.rotation.y = -body.rotation.y * 0.6;
    },
  };
}
