// علب جوبا الثلاثة كموديلات 3D (three.js)
// 250 غ: علبة جرّار نبيذية بدُرج بيج · 500 غ: علبة مربّعة كريمية بجوانب خضرا غامقة · 1 كغ: علبة الجبال النبيذية بقاعدة نبيذية
// العارض: بيلف لحاله شوي، بينسحب بالماوس/الإصبع، والغطا بينفتح والقطع بتعبّي حسب الوزن

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

/* ---------- المواد (مشتركة بين العلب) ---------- */
function makeMaterials(loader) {
  const tex = (url) => {
    const t = loader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return {
    charcoal: new THREE.MeshPhysicalMaterial({ color: "#252826", roughness: 0.65, clearcoat: 0.15, clearcoatRoughness: 0.5 }),
    charcoalIn: new THREE.MeshStandardMaterial({ color: "#3a3d3b", roughness: 0.85 }),
    cream: new THREE.MeshStandardMaterial({ color: "#e4d6bd", roughness: 0.9 }),
    cup: new THREE.MeshStandardMaterial({ color: "#3b2418", roughness: 0.8 }),
    burgundy: new THREE.MeshPhysicalMaterial({ color: "#4a1220", roughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.5 }),
    // ألوان العلب الحقيقية: أخضر غامق (حواف الغطا وقاعدة الـ500) + نبيذي (قاعدة الكيلو) + بيج (دُرج الـ250)
    green: new THREE.MeshPhysicalMaterial({ color: "#16262c", roughness: 0.6, clearcoat: 0.15, clearcoatRoughness: 0.5 }),
    wine: new THREE.MeshPhysicalMaterial({ color: "#4f1424", roughness: 0.6, clearcoat: 0.15, clearcoatRoughness: 0.5 }),
    beige: new THREE.MeshStandardMaterial({ color: "#d2b28c", roughness: 0.8 }),
    beigeIn: new THREE.MeshStandardMaterial({ color: "#efe3cf", roughness: 0.9 }),
    gold: new THREE.MeshStandardMaterial({ color: "#c9a865", metalness: 0.85, roughness: 0.32 }),
    goldIn: new THREE.MeshStandardMaterial({ color: "#b8975a", metalness: 0.7, roughness: 0.45 }),
    dark: new THREE.MeshPhysicalMaterial({ color: "#3e1f12", roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
    milk: new THREE.MeshPhysicalMaterial({ color: "#6f3c22", roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
    white: new THREE.MeshPhysicalMaterial({ color: "#efe0c4", roughness: 0.4, clearcoat: 0.4 }),
    foil: new THREE.MeshStandardMaterial({ color: "#d4b27a", metalness: 1, roughness: 0.28 }),
    date: new THREE.MeshPhysicalMaterial({ color: "#4a2414", roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
    foilNavy: new THREE.MeshStandardMaterial({ color: "#1d3c8a", metalness: 0.85, roughness: 0.3 }),
    foilSilver: new THREE.MeshStandardMaterial({ color: "#d9dadc", metalness: 1, roughness: 0.28 }),
    foilRed: new THREE.MeshStandardMaterial({ color: "#8e2a2a", metalness: 0.85, roughness: 0.3 }),
    lid500: new THREE.MeshStandardMaterial({ map: tex("/images/boxes/lid-3d.webp"), roughness: 0.75 }),
    lid1000: new THREE.MeshStandardMaterial({ map: tex("/images/boxes/lid-3d-1kg.webp"), roughness: 0.75 }),
    top250: new THREE.MeshPhysicalMaterial({ map: tex("/images/boxes/box250-top.webp"), roughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.5 }),
    front250: new THREE.MeshPhysicalMaterial({ map: tex("/images/boxes/box250-front.webp"), roughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.5 }),
  };
}

// صينية مفتوحة من فوق (قاع + 4 حيطان)
function tray(w, h, d, wall, outer, inner) {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
  };
  add(new THREE.BoxGeometry(w, wall, d), outer, 0, wall / 2, 0);
  add(new THREE.BoxGeometry(w, h, wall), outer, 0, h / 2, d / 2 - wall / 2);
  add(new THREE.BoxGeometry(w, h, wall), outer, 0, h / 2, -d / 2 + wall / 2);
  add(new THREE.BoxGeometry(wall, h, d - wall * 2), outer, w / 2 - wall / 2, h / 2, 0);
  add(new THREE.BoxGeometry(wall, h, d - wall * 2), outer, -w / 2 + wall / 2, h / 2, 0);
  // بطانة من جوّا
  add(new THREE.PlaneGeometry(w - wall * 2, d - wall * 2).rotateX(-Math.PI / 2), inner, 0, wall + 0.002, 0);
  return g;
}

/* ---------- القطع ---------- */
const pieceGeos = {
  square: new RoundedBoxGeometry(0.26, 0.12, 0.26, 3, 0.04),
  dome: (() => {
    const pts = [[0, 0], [0.13, 0], [0.135, 0.03], [0.12, 0.09], [0.07, 0.14], [0, 0.155]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 28);
  })(),
  round: new THREE.SphereGeometry(0.12, 24, 16),
  date: new THREE.SphereGeometry(0.15, 24, 16).scale(1.35, 0.6, 0.75),
  bar: new RoundedBoxGeometry(0.3, 0.07, 0.22, 3, 0.025),
  thin: new RoundedBoxGeometry(0.28, 0.035, 0.28, 2, 0.012),
  wrapped: new RoundedBoxGeometry(0.26, 0.15, 0.2, 3, 0.05),
};
// كل شكل قديش بيرتفع عن أرضية العلبة
const LIFT = { square: 0.06, dome: 0, round: 0.11, date: 0.08, bar: 0.035, thin: 0.018, wrapped: 0.075 };
// بنلبّس الخانة شكل ولون القطعة
function dress(mesh, m, spec) {
  mesh.geometry = pieceGeos[spec.shape] || pieceGeos.square;
  mesh.material = m[spec.mat] || m.milk;
  mesh.userData.lift = LIFT[spec.shape] ?? 0.06;
}
const PATTERN = [
  ["square", "dark"], ["dome", "milk"], ["round", "foil"], ["square", "milk"],
  ["dome", "white"], ["square", "dark"], ["round", "milk"], ["dome", "dark"],
];

function makePieces(m, cols, rows, pitch, y, kind) {
  const g = new THREE.Group();
  const list = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const [shape, mat] = kind === "date" ? ["date", "date"] : PATTERN[(i * 5 + r) % PATTERN.length];
      const mesh = new THREE.Mesh();
      dress(mesh, m, { shape, mat });
      mesh.userData.fallback = { shape, mat };
      const x = (c - (cols - 1) / 2) * pitch.x;
      const z = (r - (rows - 1) / 2) * pitch.z;
      mesh.position.set(x, y, z);
      mesh.userData.floor = y;
      mesh.rotation.y = kind === "date" ? 0 : (i % 3) * 0.3;
      mesh.castShadow = true;
      mesh.visible = false;
      g.add(mesh);
      list.push(mesh);
    }
  }
  // ترتيب التعبئة: من النص لبرّا، شكلها أحلى من سطر سطر
  list.sort((a, b) => a.position.lengthSq() - b.position.lengthSq());
  return { group: g, list };
}

/* ---------- العلبة المربّعة (500 غ و 1 كغ) ---------- */
function squareBox(m, big) {
  const W = big ? 2.4 : 2.0, D = big ? 2.15 : 1.8, BH = big ? 0.36 : 0.32, LH = big ? 0.3 : 0.26;
  const group = new THREE.Group();
  const base = tray(W, BH, D, 0.04, big ? m.wine : m.green, m.cream);
  group.add(base);
  // كاسات ورق للقطع
  const cols = big ? 5 : 4, rows = big ? 4 : 4;
  const pitch = { x: (W - 0.24) / cols, z: (D - 0.24) / rows };
  const cupGeo = new THREE.CylinderGeometry(0.16, 0.13, 0.06, 20, 1, true);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const cup = new THREE.Mesh(cupGeo, m.cup);
      cup.material.side = THREE.DoubleSide;
      cup.position.set((c - (cols - 1) / 2) * pitch.x, 0.07, (r - (rows - 1) / 2) * pitch.z);
      group.add(cup);
    }
  const pieces = makePieces(m, cols, rows, pitch, 0.045, "choc");
  group.add(pieces.group);
  // الغطا: أكبر شوي من القاعدة، فوقه الرسمة
  const lid = new THREE.Group();
  const lidBox = new THREE.Mesh(new RoundedBoxGeometry(W + 0.06, LH, D + 0.06, 4, 0.025), m.green);
  lidBox.castShadow = lidBox.receiveShadow = true;
  const art = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.035, D + 0.035), big ? m.lid1000 : m.lid500);
  art.rotation.x = -Math.PI / 2;
  art.position.y = LH / 2 + 0.001;
  art.receiveShadow = true;
  lid.add(lidBox, art);
  group.add(lid);
  const closedY = BH - LH / 2 + 0.12; // الغطا بيغطّي معظم القاعدة
  // مفتوحة: الغطا واقف ورا العلبة ومسنود، والرسمة باينة
  const openY = (D + 0.06) / 2 * Math.sin(1.25) + 0.02, openZ = -D / 2 - LH / 2 - 0.12;
  const setOpen = (k) => {
    const e = k * k * (3 - 2 * k);
    lid.position.set(0, closedY + (openY - closedY) * e + Math.sin(Math.PI * k) * 0.35, openZ * e);
    lid.rotation.set(1.25 * e, 0, 0);
  };
  return { group, pieces: pieces.list, setOpen, height: BH + 0.14, span: Math.max(W, D), standing: true };
}

/* ---------- علبة الجرّار (250 غ) ---------- */
function drawerBox(m) {
  const L = 2.7, Wd = 0.82, H = 0.32;
  const group = new THREE.Group();
  const drawer = tray(L - 0.08, H - 0.07, Wd - 0.06, 0.025, m.beige, m.beigeIn);
  drawer.position.y = 0.035;
  const pieces = makePieces(m, 6, 1, { x: (L - 0.4) / 6, z: 0 }, 0.06, "date");
  drawer.add(pieces.group);
  group.add(drawer);
  // الكمّ (السليف) النبيذي: جسم + وجه فوق + وجه قدّام
  const sleeve = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(L, H, Wd, 3, 0.015), m.burgundy);
  body.position.y = H / 2;
  body.castShadow = body.receiveShadow = true;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.01, Wd - 0.01), m.top250);
  top.rotation.x = -Math.PI / 2;
  top.position.y = H + 0.001;
  const front = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.01, H - 0.01), m.front250);
  front.position.set(0, H / 2, Wd / 2 + 0.001);
  sleeve.add(body, top, front);
  group.add(sleeve);
  const setOpen = (k) => {
    drawer.position.x = -k * L * 0.52; // الدُرج بينسحب لبرّا
    sleeve.position.x = k * 0.18;
  };
  return { group, pieces: pieces.list, setOpen, height: H, span: L * 1.15 };
}

/* ---------- العارض ---------- */
export function createBoxViewer(canvas, { size = 500, interactive = true, still = false, fixedSpan = 0 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: still });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.65;
  scene.add(new THREE.HemisphereLight("#fff6ea", "#c9b49a", 0.9));
  const key = new THREE.DirectionalLight("#fff1e0", 2.4);
  key.position.set(-3, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  key.shadow.bias = -0.0005;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 20 });
  scene.add(key);
  const rim = new THREE.DirectionalLight("#ffd9b0", 1.0);
  rim.position.set(4, 3, -4);
  scene.add(rim);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.22 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  const loader = new THREE.TextureLoader();
  const m = makeMaterials(loader);
  const models = {
    250: drawerBox(m),
    500: squareBox(m, false),
    1000: squareBox(m, true),
  };
  const holder = new THREE.Group();
  scene.add(holder);
  Object.values(models).forEach((mdl) => {
    mdl.group.visible = false;
    holder.add(mdl.group);
  });

  let current = models[size] || models[500];
  current.group.visible = true;
  let fill = 0, fillShown = 0, open = 0, openTarget = 0, swap = 1;
  let yaw = -0.55, yawTarget = -0.55, pitch = 0, dragging = false, lastX = 0, lastY = 0, userTurned = 0;
  let width = 1, height = 1, raf = 0, running = false, last = performance.now(), t = 0;

  // الكاميرا بتبعد وبتطلع شوي لما الغطا يوقف ورا العلبة
  function frameCamera() {
    const span = fixedSpan || current.span;
    const lift = current.standing ? open : 0;
    const dist = span * 1.45 + 1.3 + lift * span * 0.3;
    camera.position.set(0, dist * 0.62, dist);
    camera.lookAt(0, current.height * 0.4 + lift * span * 0.22, -lift * span * 0.12);
  }

  // القطع الحقيقية اللي بالعلبة: كل خانة بتاخد شكل ولون من الاختيارات (بالتناسب)
  let picks = [];
  function dressSlots() {
    const n = current.pieces.length;
    const used = Math.max(1, Math.round(fill * n));
    current.pieces.forEach((p, i) => {
      const spec = picks.length ? picks[Math.floor((i * picks.length) / used) % picks.length] : p.userData.fallback;
      dress(p, m, spec);
    });
  }
  function applyFill(dt, instant) {
    fillShown = instant ? fill : damp(fillShown, fill, 6, dt);
    const n = current.pieces.length;
    const shown = fillShown * n;
    current.pieces.forEach((p, i) => {
      const k = clamp(shown - i);
      p.visible = k > 0.01;
      p.position.y = p.userData.floor + p.userData.lift + (1 - k) * 0.6;
      p.scale.setScalar(0.4 + 0.6 * k);
    });
  }

  // "جرّبها بالعلبة": القطعة بتطفو فوق العلبة وبتلف تحت ضو
  const preview = new THREE.Group();
  const previewMesh = new THREE.Mesh();
  previewMesh.castShadow = true;
  preview.add(previewMesh);
  const spot = new THREE.PointLight("#ffe7c2", 0, 4, 1.6);
  spot.position.set(0.6, 0.9, 1.2);
  preview.add(spot);
  scene.add(preview);
  let previewOn = 0, previewTarget = 0;
  function applyPreview(dt, instant) {
    previewOn = instant ? previewTarget : damp(previewOn, previewTarget, 6, dt);
    preview.visible = previewOn > 0.01;
    const top = current.height + (current.standing ? 0.55 : 0.75);
    preview.position.set(0, top + Math.sin(t * 2) * 0.05 + (1 - previewOn) * 0.4, current.standing ? 0.15 : 0.2);
    previewMesh.rotation.set(0.35, t * 1.1, 0);
    preview.scale.setScalar(Math.max(0.001, previewOn * 2.6));
    spot.intensity = previewOn * 3;
  }

  function render(dt, instant = false) {
    t += dt;
    if (!dragging) {
      if (userTurned > 0) userTurned -= dt;
      else yawTarget = -0.55 + Math.sin(t * 0.35) * 0.35; // لفّة خفيفة لحالها
    }
    yaw = instant ? yawTarget : damp(yaw, yawTarget, 5, dt);
    open = instant ? openTarget : damp(open, openTarget, 4, dt);
    swap = instant ? 1 : damp(swap, 1, 7, dt);
    holder.rotation.set(pitch, yaw, 0);
    holder.position.y = (1 - swap) * -0.6;
    holder.scale.setScalar(0.85 + 0.15 * swap);
    current.setOpen(open);
    frameCamera();
    applyFill(dt, instant);
    applyPreview(dt, instant);
    renderer.render(scene, camera);
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    render(dt);
    raf = running ? requestAnimationFrame(loop) : 0;
  }

  // السحب للف
  const onDown = (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (!dragging) return;
    yawTarget += (e.clientX - lastX) * 0.012;
    pitch = clamp(pitch + (e.clientY - lastY) * 0.004, -0.15, 0.35);
    lastX = e.clientX;
    lastY = e.clientY;
    userTurned = 4;
  };
  const onUp = () => (dragging = false);
  if (interactive) {
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  function resize(w, h) {
    width = w;
    height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    frameCamera();
    if (!running) render(0, true);
  }

  return {
    resize,
    setSize(s) {
      const next = models[s];
      if (!next || next === current) return;
      current.group.visible = false;
      current = next;
      current.group.visible = true;
      swap = 0;
      dressSlots();
      frameCamera();
    },
    // [{shape, mat}] بترتيب العلبة
    setPicks(list) {
      picks = list || [];
      dressSlots();
    },
    // قطعة للتجربة فوق العلبة، أو null لإخفائها
    setPreview(spec) {
      if (spec) dress(previewMesh, m, spec);
      previewTarget = spec ? 1 : 0;
      openTarget = spec || fill < 0.999 ? 1 : 0;
    },
    // k من 0 لـ 1، والغطا بيضل مفتوح لحد ما تتعبّى
    setFill(k, { openWhenNotFull = true } = {}) {
      fill = clamp(k);
      openTarget = (openWhenNotFull && fill < 0.999) || previewTarget ? 1 : 0;
      dressSlots();
    },
    setView({ yaw: y, open: o, fill: f } = {}) {
      if (y !== undefined) yaw = yawTarget = y;
      if (o !== undefined) open = openTarget = o;
      if (f !== undefined) fill = fillShown = f;
      userTurned = 1e9;
      render(0, true);
    },
    setTheme(dark) {
      floor.material.opacity = dark ? 0.45 : 0.22;
    },
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    snapshot: () => canvas.toDataURL("image/png"),
    size: () => ({ width, height }),
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      scene.traverse((o) => o.geometry && o.geometry.dispose());
      Object.values(m).forEach((mat) => {
        if (mat.map) mat.map.dispose();
        mat.dispose();
      });
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
