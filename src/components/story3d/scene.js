// مشهد 3D لحكاية الشوكولاتة (three.js)
// المكوّنات طايرة ← بتوقع بالطاحونة وبتنطحن ← الشوكولاتة بتنزل عالمزلقة للقالب ← اللوح بيدخل علبة جوبا
// كل شي مربوط بـ p (من 0 لـ 1) اللي بييجي من السكرول

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));
const lin = (p, a, b) => clamp((p - a) / (b - a));
const backOut = (x) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const mixV = (a, b, k, out = new THREE.Vector3()) => out.copy(a).lerp(b, k);

/* ---------- الألوان حسب الثيم ---------- */
const THEMES = {
  light: { prop: "#efe3d2", prop2: "#e6d5bf", cream: "#f4ebde", machine: "#1c3640", shadow: 0.2, hemiSky: "#fff6ea", hemiGround: "#c9b49a", key: 2.6 },
  dark: { prop: "#24434f", prop2: "#1c3640", cream: "#cdb89e", machine: "#ece2d4", shadow: 0.45, hemiSky: "#b9d0d8", hemiGround: "#2a1a12", key: 2.2 },
};

/* ---------- المواد ---------- */
function makeMaterials() {
  // دوّامة على سطح الشوكولاتة السايحة
  const sw = document.createElement("canvas");
  sw.width = sw.height = 512;
  const s = sw.getContext("2d");
  s.fillStyle = "#3f1d10";
  s.fillRect(0, 0, 512, 512);
  s.translate(256, 256);
  for (let i = 0; i < 900; i++) {
    const a = i * 0.045, r = i * 0.27;
    s.fillStyle = i % 2 ? "rgba(98,52,28,0.22)" : "rgba(30,12,5,0.3)";
    s.beginPath();
    s.arc(Math.cos(a) * r, Math.sin(a) * r, 6 + i * 0.012, 0, Math.PI * 2);
    s.fill();
  }
  const swirl = new THREE.CanvasTexture(sw);
  swirl.colorSpace = THREE.SRGBColorSpace;

  return {
    chocolate: new THREE.MeshPhysicalMaterial({ color: "#4b2616", roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
    melted: new THREE.MeshPhysicalMaterial({ map: swirl, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 }),
    milkChoc: new THREE.MeshPhysicalMaterial({ color: "#6e3a22", roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
    bean: new THREE.MeshPhysicalMaterial({ color: "#5c2f19", roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.5 }),
    pod: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.25 }),
    podInside: new THREE.MeshStandardMaterial({ color: "#f3e6cf", roughness: 0.8 }),
    milk: new THREE.MeshPhysicalMaterial({ color: "#fbf8f2", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 }),
    cap: new THREE.MeshPhysicalMaterial({ color: "#782c42", roughness: 0.35, clearcoat: 0.6 }),
    label: new THREE.MeshStandardMaterial({ color: "#1c3640", roughness: 0.6 }),
    sugar: new THREE.MeshStandardMaterial({ color: "#fffdf8", roughness: 0.85 }),
    nut: new THREE.MeshPhysicalMaterial({ color: "#8c5527", roughness: 0.5, clearcoat: 0.3 }),
    nutCap: new THREE.MeshStandardMaterial({ color: "#c79d6c", roughness: 0.8 }),
    steel: new THREE.MeshStandardMaterial({ color: "#dfe1e4", metalness: 1, roughness: 0.2 }),
    machine: new THREE.MeshPhysicalMaterial({ color: THEMES.light.machine, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#ffffff", roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05,
      transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false,
    }),
    led: new THREE.MeshStandardMaterial({ color: "#f3d29b", emissive: "#ffc66e", emissiveIntensity: 1, roughness: 0.4 }),
    panel: new THREE.MeshPhysicalMaterial({ color: "#0c1418", roughness: 0.15, clearcoat: 1 }),
    cream: new THREE.MeshStandardMaterial({ color: "#f4ebde", roughness: 0.75 }),
    wood: new THREE.MeshStandardMaterial({ color: "#d6b088", roughness: 0.55, side: THREE.DoubleSide }),
    mould: new THREE.MeshStandardMaterial({ color: "#efe4d6", roughness: 0.65 }),
    mouldHole: new THREE.MeshStandardMaterial({ color: "#a88d70", roughness: 0.85 }),
    navy: new THREE.MeshPhysicalMaterial({ color: "#1c3640", roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.4 }),
    insert: new THREE.MeshStandardMaterial({ color: "#f5ebdd", roughness: 0.9 }),
    ribbon: new THREE.MeshPhysicalMaterial({ color: "#6e2239", roughness: 0.3, clearcoat: 0.8, sheen: 0.25, sheenColor: new THREE.Color("#9a4560") }),
    gold: new THREE.MeshStandardMaterial({ color: "#d4b27a", metalness: 1, roughness: 0.25 }),
    silver: new THREE.MeshStandardMaterial({ color: "#d9dadc", metalness: 1, roughness: 0.3 }),
    foilNavy: new THREE.MeshStandardMaterial({ color: "#1d3c8a", metalness: 0.8, roughness: 0.35 }),
    foilRed: new THREE.MeshStandardMaterial({ color: "#8e2a2a", metalness: 0.8, roughness: 0.35 }),
    prop: new THREE.MeshStandardMaterial({ color: THEMES.light.prop, roughness: 0.9 }),
    prop2: new THREE.MeshStandardMaterial({ color: THEMES.light.prop2, roughness: 0.9 }),
  };
}

/* ---------- الأشكال ---------- */
function beanGeometry() {
  const geo = new THREE.SphereGeometry(1, 40, 28);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    let { x, y, z } = v;
    x *= 0.64; z *= 0.44;
    // الخط بنص الحبّة
    const dx = x - 0.06 * Math.sin(y * 2.4);
    if (z > 0) z -= 0.13 * Math.exp(-(dx * dx) / 0.01) * Math.min(1, z * 3);
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  geo.scale(0.24, 0.24, 0.24);
  return geo;
}

function podGeometry() {
  const pts = [];
  const L = 2.5;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const r = 0.66 * Math.pow(Math.sin(Math.PI * t), 0.75) * (1 - 0.12 * t);
    pts.push(new THREE.Vector2(Math.max(r, 0.001), t * L - L / 2));
  }
  const geo = new THREE.LatheGeometry(pts, 72);
  const pos = geo.attributes.position;
  const colors = [];
  const c1 = new THREE.Color("#c98a34"), c2 = new THREE.Color("#a24f22"), c3 = new THREE.Color("#5e2c14");
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const k = 1 + 0.07 * Math.pow(Math.abs(Math.cos(5 * a)), 3) + 0.015 * Math.sin(y * 9 + a * 3);
    pos.setXYZ(i, x * k, y, z * k);
    const t = (y + L / 2) / L;
    tmp.copy(c1).lerp(c2, Math.abs(t - 0.5) * 1.6);
    tmp.lerp(c3, Math.pow(Math.abs(t - 0.5) * 2, 4));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function lathe(points, segs = 48) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segs);
}

function makeBottle(m) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    lathe([[0, 0], [0.34, 0], [0.4, 0.05], [0.41, 0.8], [0.36, 1.0], [0.2, 1.22], [0.17, 1.4], [0.18, 1.45], [0, 1.45]], 48),
    m.milk,
  );
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.418, 0.418, 0.36, 48, 1, true), m.label);
  label.position.y = 0.45;
  const cap = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.16, 0.4, 3, 0.05), m.cap);
  cap.position.y = 1.5;
  g.add(body, label, cap);
  g.children.forEach((c) => (c.castShadow = true));
  g.position.y = -0.7;
  const wrap = new THREE.Group();
  wrap.add(g);
  return wrap;
}

function makeNut(m) {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(lathe([[0, -0.2], [0.17, -0.16], [0.21, 0.0], [0.15, 0.17], [0.05, 0.26], [0, 0.28]], 32), m.nut);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 12), m.nutCap);
  cap.scale.set(1, 0.35, 1);
  cap.position.y = -0.19;
  g.add(shell, cap);
  g.children.forEach((c) => (c.castShadow = true));
  return g;
}

function makeBar(m, w = 1.3, d = 0.7) {
  // لوح شوكولاتة: قاعدة + مربعات بارزة
  const g = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(w, 0.07, d, 3, 0.025), m.chocolate);
  base.position.y = 0.035;
  g.add(base);
  const cols = 5, rows = 3, gap = 0.035;
  const cw = (w - gap * (cols + 1)) / cols, cd = (d - gap * (rows + 1)) / rows;
  const sq = new RoundedBoxGeometry(cw, 0.07, cd, 3, 0.03);
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const c = new THREE.Mesh(sq, m.chocolate);
      c.position.set(-w / 2 + gap + cw / 2 + i * (cw + gap), 0.09, -d / 2 + gap + cd / 2 + j * (cd + gap));
      g.add(c);
    }
  g.children.forEach((c) => (c.castShadow = true));
  return g;
}

function makePiece(m, kind) {
  if (kind === "truffle") {
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 20), m.milkChoc);
    t.scale.y = 0.85;
    t.castShadow = true;
    return t;
  }
  if (kind === "dome") {
    const d = new THREE.Mesh(lathe([[0, 0], [0.18, 0], [0.18, 0.04], [0.14, 0.2], [0.06, 0.27], [0, 0.28]], 32), m.gold);
    d.castShadow = true;
    return d;
  }
  const mat = kind === "navy" ? m.foilNavy : kind === "red" ? m.foilRed : m.silver;
  const b = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.2, 0.28, 3, 0.04), mat);
  b.position.y = 0.1;
  b.castShadow = true;
  const g = new THREE.Group();
  g.add(b);
  return g;
}

// مزلقة على شكل نص قناة (زي المثال)، ما بتلف على حالها
function chuteGeometry(curve, width = 0.32, samples = 160, arc = 12) {
  const up = new THREE.Vector3(0, 1, 0);
  const verts = [], idx = [];
  const p = new THREE.Vector3(), t = new THREE.Vector3(), side = new THREE.Vector3();
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    curve.getPointAt(u, p);
    curve.getTangentAt(u, t);
    side.crossVectors(t, up).normalize();
    for (let j = 0; j <= arc; j++) {
      const a = Math.PI * (j / arc);
      const q = p.clone().addScaledVector(side, Math.cos(a) * width).addScaledVector(up, -Math.sin(a) * width * 0.55);
      verts.push(q.x, q.y, q.z);
    }
  }
  for (let i = 0; i < samples; i++)
    for (let j = 0; j < arc; j++) {
      const a = i * (arc + 1) + j, b = a + arc + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function archGeometry(w, h, depth) {
  const s = new THREE.Shape();
  const r = w / 2;
  s.moveTo(-r, 0);
  s.lineTo(-r, h - r);
  s.absarc(0, h - r, r, Math.PI, 0, true);
  s.lineTo(r, 0);
  s.lineTo(-r, 0);
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 32 });
}

/* ---------- المشهد ---------- */
export function createChocolateScene(canvas, { mobile = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.6 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

  const hemi = new THREE.HemisphereLight(THEMES.light.hemiSky, THEMES.light.hemiGround, 1.1);
  scene.add(hemi);
  const key = new THREE.DirectionalLight("#fff1e0", THEMES.light.key);
  key.position.set(-4, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  key.shadow.camera.left = -9; key.shadow.camera.right = 9;
  key.shadow.camera.top = 9; key.shadow.camera.bottom = -9;
  key.shadow.camera.near = 1; key.shadow.camera.far = 30;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight("#ffd9b0", 1.2);
  rim.position.set(6, 3, -5);
  scene.add(rim);

  const m = makeMaterials();
  const FLOOR = -3;

  // الأرضية: ظل بس
  const shadowMat = new THREE.ShadowMaterial({ opacity: THEMES.light.shadow });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), shadowMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR;
  floor.receiveShadow = true;
  scene.add(floor);

  // ديكور ورا: أقواس وأعمدة ناعمة زي المثال
  const deco = new THREE.Group();
  const a1 = new THREE.Mesh(archGeometry(3.2, 7.5, 0.6), m.prop);
  a1.position.set(-4.2, FLOOR, -5.5);
  const a2 = new THREE.Mesh(archGeometry(2.2, 5.2, 0.6), m.prop2);
  a2.position.set(5.8, FLOOR, -4.5);
  const a3 = new THREE.Mesh(archGeometry(2.6, 6.2, 0.6), m.prop);
  a3.position.set(-7.5, FLOOR, -7.5);
  const pill = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 2.2, 8, 32), m.prop2);
  pill.position.set(3.2, FLOOR + 1.0, -6.5);
  deco.add(a1, a2, a3, pill);
  deco.children.forEach((c) => { c.receiveShadow = true; c.castShadow = true; });
  scene.add(deco);

  /* --- 1. المكوّنات --- */
  const beanGeo = beanGeometry();
  const ingredients = [];
  const addIng = (obj, home, spin, kind) => {
    obj.traverse((c) => { if (c.isMesh) c.castShadow = true; });
    obj.position.copy(home);
    scene.add(obj);
    ingredients.push({ obj, home: home.clone(), spin, kind, rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6), seed: Math.random() * 10 });
  };

  const pod = new THREE.Group();
  const podMesh = new THREE.Mesh(podGeometry(), m.pod);
  pod.add(podMesh);
  addIng(pod, new THREE.Vector3(0.1, 1.0, 0), 0.25, "cocoa");
  ingredients[0].rot.set(0.3, 0, -1.05);

  const beanSpots = [
    [-1.6, 2.1, 0.4], [1.7, 2.3, -0.3], [2.4, 0.6, 0.8], [-2.3, -0.1, 0.9], [1.2, -0.5, 1.4],
    [-0.9, 2.6, -0.8], [0.6, 2.9, 0.6], [-2.8, 1.4, -0.6], [2.9, 1.7, -0.8], [-0.6, -0.6, 1.6],
  ];
  if (mobile) beanSpots.length = 7;
  beanSpots.forEach((s, i) => addIng(new THREE.Mesh(beanGeo, m.bean), new THREE.Vector3(...s), 0.6 + (i % 3) * 0.2, "bean"));

  const bottle = makeBottle(m);
  addIng(bottle, new THREE.Vector3(-2.1, 0.7, 0.2), 0.12, "milk");
  ingredients[ingredients.length - 1].rot.set(0.1, 0.4, 0.25);

  const sugarGeo = new RoundedBoxGeometry(0.32, 0.32, 0.32, 4, 0.04);
  [[2.0, 1.4, 0.6], [2.6, -0.2, -0.2], [1.5, 0.3, 1.8]].forEach((s, i) =>
    addIng(new THREE.Mesh(sugarGeo, m.sugar), new THREE.Vector3(...s), 0.5, i === 0 ? "sugar" : "sugar-x"),
  );
  [[-1.4, 1.6, 1.3], [-0.2, -0.3, 2.0], [1.0, 2.2, 1.4]].forEach((s, i) =>
    addIng(makeNut(m), new THREE.Vector3(...s), 0.7, i === 0 ? "hazelnut" : "nut-x"),
  );

  /* --- 2. ماكينة التنعيم الحديثة --- */
  const grinder = new THREE.Group();
  const BOWL_Y = -0.55; // قاع الطاسة
  const BODY_H = BOWL_Y - FLOOR;
  // جسم الماكينة: مخروط ناعم لامع، أعرض من فوق
  const bodyR = (y) => 1.34 + 0.28 * clamp((y - 0.1) / (BODY_H - 0.26));
  const body = new THREE.Mesh(
    lathe([[0, 0], [1.26, 0], [1.32, 0.03], [1.34, 0.1], [bodyR(BODY_H - 0.16), BODY_H - 0.16], [1.66, BODY_H - 0.07], [1.6, BODY_H], [0, BODY_H]], 96),
    m.machine,
  );
  body.position.y = FLOOR;
  body.castShadow = body.receiveShadow = true;
  // خط ذهبي تحت، وحلقة ضو فوق
  const trim = new THREE.Mesh(new THREE.TorusGeometry(bodyR(0.26), 0.022, 12, 96), m.gold);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = FLOOR + 0.26;
  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(1.655, 0.028, 12, 96), m.led);
  ledRing.rotation.x = Math.PI / 2;
  ledRing.position.y = BOWL_Y - 0.1;
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.46, 1.5, 0.08, 72), m.steel);
  plate.position.y = BOWL_Y - 0.03;
  // الشاشة: بتعرض الحرارة وهي بتطلع وتنزل (تمبرنغ)
  const tilt = Math.atan(0.28 / (BODY_H - 0.26));
  const SCREEN_Y = 1.42;
  const panel = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.56, 0.08, 4, 0.04), m.panel);
  panel.position.set(0, FLOOR + SCREEN_Y, bodyR(SCREEN_Y) - 0.005);
  panel.rotation.x = tilt;
  const scr = document.createElement("canvas");
  scr.width = 256;
  scr.height = 112;
  const sctx = scr.getContext("2d");
  const scrTex = new THREE.CanvasTexture(scr);
  scrTex.colorSpace = THREE.SRGBColorSpace;
  m.screen = new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.44), m.screen);
  screen.position.z = 0.042;
  panel.add(screen);
  let screenKey = "";
  const drawScreen = (temp, speed, flip) => {
    const k = `${temp}|${Math.round(speed * 10)}|${flip}`;
    if (k === screenKey) return;
    screenKey = k;
    const W = scr.width, H = scr.height;
    sctx.setTransform(flip ? -1 : 1, 0, 0, 1, flip ? W : 0, 0); // بالعربي الكانفس مقلوب، فبنقلب الكتابة كمان
    sctx.fillStyle = "#0c1418";
    sctx.fillRect(0, 0, W, H);
    sctx.fillStyle = "#f3d29b";
    sctx.font = "600 58px system-ui, sans-serif";
    sctx.textBaseline = "middle";
    sctx.fillText(`${temp}°`, 18, 50);
    const tw = sctx.measureText(`${temp}°`).width;
    sctx.font = "500 22px system-ui, sans-serif";
    sctx.fillStyle = "rgba(243,210,155,0.6)";
    sctx.fillText("C", 22 + tw, 34);
    // عمدان السرعة
    for (let i = 0; i < 6; i++) {
      sctx.fillStyle = i < Math.round(speed * 6) ? "#f3d29b" : "rgba(243,210,155,0.18)";
      sctx.fillRect(168 + i * 13, 70 - i * 7, 8, 18 + i * 7);
    }
    sctx.fillStyle = "rgba(243,210,155,0.35)";
    sctx.fillRect(18, 94, 220, 3);
    sctx.fillStyle = "#f3d29b";
    sctx.fillRect(18, 94, 220 * clamp((temp - 26) / 19), 3);
    scrTex.needsUpdate = true;
  };
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.12, 40), m.gold);
  knob.rotation.x = Math.PI / 2 + tilt;
  knob.position.set(0, FLOOR + 0.72, bodyR(0.72) + 0.04);
  // الطاسة: إزاز شفاف بحافة ستيل
  const bowl = new THREE.Mesh(
    lathe([[1.28, 0], [1.42, 0.12], [1.5, 0.9], [1.58, 1.02]], 96),
    m.glass,
  );
  bowl.position.y = BOWL_Y;
  const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.045, 12, 96), m.steel);
  bowlRim.rotation.x = Math.PI / 2;
  bowlRim.position.y = BOWL_Y + 1.03;
  const floorDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.3, 0.16, 72), m.steel);
  floorDisc.position.y = BOWL_Y + 0.08;
  floorDisc.receiveShadow = true;
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.32, 1, 72), m.melted);
  liquid.geometry.translate(0, 0.5, 0);
  liquid.position.y = BOWL_Y + 0.16;
  liquid.scale.y = 0.001;
  // الشفرات واللولب اللي بيلفّوا جوّا
  const blades = new THREE.Group();
  blades.position.y = BOWL_Y + 0.16;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.86, 20), m.steel);
  shaft.position.y = 0.43;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.1, 32), m.steel);
  hub.position.y = 0.06;
  blades.add(shaft, hub);
  const bladeGeo = new RoundedBoxGeometry(0.78, 0.03, 0.16, 2, 0.012);
  bladeGeo.translate(0.42, 0, 0);
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(bladeGeo, m.steel);
    b.position.y = 0.1 + (i % 2) * 0.06;
    b.rotation.set(0.38, (i * Math.PI) / 2, i % 2 ? 0.16 : -0.1);
    b.castShadow = true;
    blades.add(b);
  }
  const helixPts = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60, a = t * Math.PI * 3;
    helixPts.push(new THREE.Vector3(Math.cos(a) * 0.62, 0.2 + t * 0.62, Math.sin(a) * 0.62));
  }
  const helix = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 120, 0.035, 10), m.steel);
  helix.castShadow = true;
  const armGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.62, 10);
  armGeo.rotateZ(Math.PI / 2);
  armGeo.translate(0.31, 0, 0);
  const armTop = new THREE.Mesh(armGeo, m.steel);
  armTop.position.y = 0.82;
  armTop.rotation.y = -Math.PI * 3;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m.steel);
  dome.position.y = 0.86;
  const domeRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 32), m.gold);
  domeRing.rotation.x = Math.PI / 2;
  domeRing.position.y = 0.86;
  blades.add(helix, armTop, dome, domeRing);
  grinder.add(body, trim, ledRing, plate, panel, knob, floorDisc, liquid, blades, bowlRim, bowl);
  scene.add(grinder);

  /* --- 3. المزلقة والقالب --- */
  const SPOUT = new THREE.Vector3(1.55, BOWL_Y + 0.95, 0.15);
  const MOULD = new THREE.Vector3(2.4, FLOOR + 0.95, 1.35);
  const curve = new THREE.CatmullRomCurve3([
    SPOUT.clone(),
    new THREE.Vector3(2.5, BOWL_Y + 0.75, 0.9),
    new THREE.Vector3(3.35, BOWL_Y + 0.3, 0.3),
    new THREE.Vector3(3.3, BOWL_Y - 0.25, -0.7),
    new THREE.Vector3(2.5, BOWL_Y - 0.75, -0.9),
    new THREE.Vector3(2.0, BOWL_Y - 1.15, -0.1),
    new THREE.Vector3(2.3, FLOOR + 1.75, 0.9),
    new THREE.Vector3(2.4, FLOOR + 1.6, 1.3),
  ], false, "catmullrom", 0.4);
  const chute = new THREE.Mesh(chuteGeometry(curve), m.wood);
  chute.castShadow = chute.receiveShadow = true;
  // المزلقة بتنرسم من فوق لتحت لما توصل لها
  const chuteIdx = chute.geometry.index.count;
  scene.add(chute);

  const streamCurve = new THREE.CatmullRomCurve3(curve.getSpacedPoints(120).map((p) => p.clone().add(new THREE.Vector3(0, -0.1, 0))));
  const STREAM_SEG = 220, STREAM_RAD = 12;
  const stream = new THREE.Mesh(new THREE.TubeGeometry(streamCurve, STREAM_SEG, 0.1, STREAM_RAD, false), m.melted);
  stream.castShadow = true;
  scene.add(stream);
  const drip = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1, 20), m.chocolate);
  drip.geometry.translate(0, -0.5, 0);
  drip.position.copy(curve.getPointAt(1)).add(new THREE.Vector3(0, -0.12, 0));
  scene.add(drip);

  const mouldGroup = new THREE.Group();
  const mouldPed = new THREE.Mesh(new RoundedBoxGeometry(2.2, MOULD.y - FLOOR - 0.2, 1.5, 4, 0.12), m.cream);
  mouldPed.position.y = -(MOULD.y - FLOOR) / 2 - 0.1;
  mouldPed.castShadow = mouldPed.receiveShadow = true;
  const tray = new THREE.Mesh(new RoundedBoxGeometry(1.8, 0.22, 1.1, 4, 0.08), m.mould);
  tray.position.y = 0.0;
  tray.castShadow = tray.receiveShadow = true;
  const hole = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.01, 0.74), m.mouldHole);
  hole.position.y = 0.112;
  const bar = makeBar(m);
  const barHolder = new THREE.Group();
  barHolder.add(bar);
  bar.position.y = 0.0;
  mouldGroup.add(mouldPed, tray, hole, barHolder);
  mouldGroup.position.copy(MOULD);
  mouldGroup.position.y -= 0.1;
  scene.add(mouldGroup);

  /* --- 4. علبة جوبا --- */
  const BOX = new THREE.Vector3(-3.6, FLOOR + 1.35, 2.0);
  const boxGroup = new THREE.Group();
  const boxPed = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, BOX.y - FLOOR - 0.35, 64), m.cream);
  boxPed.position.y = -(BOX.y - FLOOR) / 2 - 0.17;
  boxPed.castShadow = boxPed.receiveShadow = true;
  const boxBase = new THREE.Mesh(new RoundedBoxGeometry(2.1, 0.7, 1.6, 4, 0.06), m.navy);
  boxBase.castShadow = boxBase.receiveShadow = true;
  const insert = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.02, 1.46), m.insert);
  insert.position.y = 0.351;
  insert.receiveShadow = true;
  const baseRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.71, 1.62), m.ribbon);
  const lid = new THREE.Group();
  const lidMesh = new THREE.Mesh(new RoundedBoxGeometry(2.18, 0.32, 1.68, 4, 0.06), m.navy);
  lidMesh.castShadow = true;
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.33, 0.2), m.ribbon);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.33, 1.7), m.ribbon);
  const bow = new THREE.Group();
  const loopGeo = new THREE.TorusGeometry(0.28, 0.07, 16, 48);
  [-1, 1].forEach((sgn) => {
    const l = new THREE.Mesh(loopGeo, m.ribbon);
    l.scale.set(1, 0.6, 1);
    l.position.set(sgn * 0.27, 0.12, 0);
    l.rotation.set(0, 0, sgn * 0.35);
    l.castShadow = true;
    bow.add(l);
  });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), m.ribbon);
  knot.position.y = 0.1;
  bow.add(knot);
  bow.position.y = 0.17;
  lid.add(lidMesh, r1, r2, bow);
  boxGroup.add(boxPed, boxBase, insert, baseRibbon, lid);
  boxGroup.position.copy(BOX);
  scene.add(boxGroup);

  const PIECE_KINDS = ["truffle", "navy", "dome", "red", "truffle", "silver"];
  const pieces = PIECE_KINDS.map((k, i) => {
    const pc = makePiece(m, k);
    const slot = new THREE.Vector3(-0.62 + (i % 3) * 0.62, 0.36, 0.38 + Math.floor(i / 3) * 0.0);
    slot.x = -0.75 + i * 0.3;
    slot.z = 0.42;
    pc.userData.slot = slot;
    boxGroup.add(pc);
    return pc;
  });

  // لمعات ذهبية حوالين العلبة
  const sparkGeo = new THREE.BufferGeometry();
  const sp = [];
  for (let i = 0; i < 60; i++) sp.push((Math.random() - 0.5) * 4, Math.random() * 2.6, (Math.random() - 0.5) * 2.4);
  sparkGeo.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  const sparkMat = new THREE.PointsMaterial({ color: "#e8c98a", size: 0.09, transparent: true, opacity: 0, depthWrite: false });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  boxGroup.add(sparks);

  /* --- الكاميرا --- */
  const CAM = [
    { p: 0.0, pos: [0, 1.0, 10.5], at: [0, 0.9, 0] },
    { p: 0.14, pos: [0, 0.9, 9.6], at: [0, 0.8, 0] },
    { p: 0.3, pos: [0, 3.9, 7.9], at: [0, -0.4, 0] },
    { p: 0.43, pos: [0.5, 3.5, 7.3], at: [0.4, -0.35, 0] },
    { p: 0.56, pos: [6.0, 1.2, 8.0], at: [2.3, -0.9, 0.2] },
    { p: 0.68, pos: [5.2, 0.2, 6.8], at: [2.3, -1.8, 0.9] },
    { p: 0.8, pos: [-2.6, 1.1, 9.6], at: [-3.5, -1.4, 1.9] },
    { p: 1.0, pos: [-3.0, 1.0, 8.6], at: [-3.6, -1.45, 2.0] },
  ].map((k) => ({ p: k.p, pos: new THREE.Vector3(...k.pos), at: new THREE.Vector3(...k.at) }));
  const camPos = new THREE.Vector3(), camAt = new THREE.Vector3();
  const cameraAt = (p) => {
    for (let i = 0; i < CAM.length - 1; i++) {
      const a = CAM[i], b = CAM[i + 1];
      if (p <= b.p || i === CAM.length - 2) {
        const k = seg(p, a.p, b.p);
        mixV(a.pos, b.pos, k, camPos);
        mixV(a.at, b.at, k, camAt);
        return;
      }
    }
  };

  /* --- الحالة --- */
  let width = 1, height = 1, offX = 0, offY = 0, zoom = 1, mirror = false;
  const BOWL_CENTER = new THREE.Vector3(0, BOWL_Y + 0.6, 0);
  const tmpV = new THREE.Vector3();

  function resize(w, h, layout) {
    width = w; height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // الرسمة بتنزاح لجهة (والكلام بالجهة التانية)
    offX = layout.offsetX * w;
    offY = layout.offsetY * h;
    zoom = layout.zoom;
    mirror = !!layout.mirror;
    camera.fov = 34 / zoom;
    camera.setViewOffset(w, h, -offX, -offY, w, h);
    camera.updateProjectionMatrix();
  }

  function setTheme(name) {
    const t = THEMES[name] || THEMES.light;
    m.prop.color.set(t.prop);
    m.prop2.color.set(t.prop2);
    m.cream.color.set(t.cream);
    m.machine.color.set(t.machine);
    m.mould.color.set(t.cream).offsetHSL(0, 0, 0.03);
    shadowMat.opacity = t.shadow;
    hemi.color.set(t.hemiSky);
    hemi.groundColor.set(t.hemiGround);
    key.intensity = t.key;
  }

  function update(p, time, still) {
    const idle = still ? 0 : time;
    cameraAt(p);
    camera.position.copy(camPos);
    camera.position.x += Math.sin(idle * 0.25) * 0.08;
    camera.position.y += Math.sin(idle * 0.31) * 0.05;
    camera.lookAt(camAt);

    // 1. المكوّنات: طايرة، وبعدين بتوقع بالطاسة وحدة ورا التانية
    ingredients.forEach((ing, i) => {
      const n = ingredients.length;
      const start = 0.15 + (i / n) * 0.1;
      const k = seg(p, start, start + 0.08);
      const bob = Math.sin(idle * 0.9 + ing.seed) * 0.12 * (1 - k);
      const intro = seg(time, 0.2 + i * 0.05, 1.4 + i * 0.05); // بتطلع أول ما تفتح الصفحة
      tmpV.copy(ing.home);
      tmpV.y += bob - (1 - intro) * 3;
      const end = BOWL_CENTER;
      ing.obj.position.lerpVectors(tmpV, end, k);
      ing.obj.position.y += Math.sin(Math.PI * k) * 1.4;
      const spin = idle * ing.spin * (1 - k) + k * 4;
      ing.obj.rotation.set(ing.rot.x + spin * 0.6, ing.rot.y + spin, ing.rot.z + spin * 0.3);
      const s = (1 - seg(p, start + 0.06, start + 0.085)) * (ing.kind === "cocoa" ? 1 - k * 0.4 : 1) * clamp(intro * 1.2);
      ing.obj.scale.setScalar(Math.max(s, 0.0001));
      ing.obj.visible = s > 0.002;
    });

    // 2. الماكينة بتطلع من تحت، والشفرات بتلف، والحرارة بتطلع وبتنزل، والشوكولاتة بتعلى
    const rise = seg(p, 0.1, 0.22);
    grinder.position.y = -7 * (1 - rise);
    grinder.visible = rise > 0.001;
    const run = seg(p, 0.2, 0.3) * (1 - seg(p, 0.6, 0.7) * 0.7);
    const grindSpeed = 0.4 + run * 2.2;
    blades.rotation.y = -(idle * grindSpeed + p * 40);
    m.led.emissiveIntensity = 0.35 + run * 1.1 + Math.sin(idle * 3) * 0.15 * run;
    const temp = Math.round(28 + 17 * seg(p, 0.2, 0.4) - 14 * seg(p, 0.42, 0.56));
    if (grinder.visible) drawScreen(temp, run, mirror);
    const level = seg(p, 0.24, 0.42) * (1 - seg(p, 0.56, 0.66) * 0.55);
    liquid.scale.y = Math.max(0.001, level * 0.62);
    liquid.visible = level > 0.002;
    liquid.rotation.y = -idle * 0.5 - p * 8;

    // 3. المزلقة بتطلع، والشوكولاتة بتمشي عليها، وبتنقّط بالقالب
    const chuteIn = seg(p, 0.4, 0.5);
    chute.geometry.setDrawRange(0, Math.floor((chuteIdx / 6) * chuteIn) * 6);
    chute.visible = chuteIn > 0.001;
    const flow = lin(p, 0.5, 0.6);
    const segs = Math.floor(STREAM_SEG * flow);
    stream.geometry.setDrawRange(0, segs * STREAM_RAD * 6);
    stream.visible = segs > 0;
    const dripK = seg(p, 0.585, 0.61) * (1 - seg(p, 0.68, 0.7));
    drip.scale.set(1, Math.max(0.001, dripK * 0.55), 1);
    drip.visible = dripK > 0.01;
    const mouldIn = seg(p, 0.44, 0.52);
    mouldGroup.position.y = MOULD.y - 0.1 - 6 * (1 - mouldIn);
    mouldGroup.visible = mouldIn > 0.001;
    const fill = seg(p, 0.6, 0.68);
    bar.scale.set(1, Math.max(0.02, fill), 1);
    bar.visible = fill > 0.001;

    // 4. اللوح بيطلع من القالب وبيروح عالعلبة، والقطع بتنزل، والغطا بيتسكّر
    const boxIn = seg(p, 0.66, 0.76);
    boxGroup.position.y = BOX.y - 7 * (1 - boxIn);
    boxGroup.visible = boxIn > 0.001;
    boxGroup.rotation.y = -0.55 + seg(p, 0.76, 1) * 0.4;
    const travel = seg(p, 0.71, 0.82);
    if (travel > 0) {
      // من القالب لجوّا العلبة (بالإحداثيات العامة)
      const from = tmpV.copy(MOULD).add(new THREE.Vector3(0, 0.02, 0));
      boxGroup.updateMatrixWorld();
      const to = new THREE.Vector3(-0.05, 0.36, -0.28).applyMatrix4(boxGroup.matrixWorld);
      const pos = from.clone().lerp(to, travel);
      pos.y += Math.sin(Math.PI * travel) * 2.0;
      mouldGroup.updateMatrixWorld();
      mouldGroup.worldToLocal(pos);
      barHolder.position.copy(pos);
      barHolder.rotation.set(Math.sin(Math.PI * travel) * -0.6, boxGroup.rotation.y * travel + Math.sin(Math.PI * travel) * 0.8, 0);
    } else {
      barHolder.position.set(0, 0, 0);
      barHolder.rotation.set(0, 0, 0);
    }
    pieces.forEach((pc, i) => {
      const k = seg(p, 0.79 + i * 0.012, 0.84 + i * 0.012);
      const slot = pc.userData.slot;
      pc.position.set(slot.x, slot.y + (1 - k) * 3.2, slot.z);
      pc.rotation.set((1 - k) * 2.5, (1 - k) * 3 + i, 0);
      pc.visible = k > 0.001;
    });
    const close = seg(p, 0.86, 0.94);
    lid.position.set(0, 0.5 + (1 - close) * (mobile ? 1.5 : 2.8), 0); // على الموبايل ما يغطّي الكلام
    lid.rotation.set((1 - close) * -0.5, 0, (1 - close) * 0.15);
    const bowK = clamp((p - 0.92) / 0.05);
    bow.scale.setScalar(Math.max(0.001, backOut(bowK)));
    sparkMat.opacity = seg(p, 0.9, 0.97) * (0.6 + Math.sin(idle * 3) * 0.3);
    sparks.rotation.y = idle * 0.15;

    renderer.render(scene, camera);
  }

  // مكان المكوّنات عالشاشة (للأسماء اللي جنبها)
  function labelPositions() {
    const out = {};
    ingredients.forEach((ing) => {
      if (!["cocoa", "milk", "sugar", "hazelnut"].includes(ing.kind)) return;
      tmpV.copy(ing.obj.position);
      tmpV.project(camera);
      out[ing.kind] = {
        x: (mirror ? 0.5 - tmpV.x * 0.5 : tmpV.x * 0.5 + 0.5) * width,
        y: (-tmpV.y * 0.5 + 0.5) * height,
        s: ing.obj.scale.x,
      };
    });
    return out;
  }

  function dispose() {
    renderer.dispose();
    pmrem.dispose();
    envTex.dispose();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
    Object.values(m).forEach((mat) => {
      if (mat.map) mat.map.dispose();
      mat.dispose();
    });
  }

  return { resize, update, setTheme, labelPositions, dispose };
}
