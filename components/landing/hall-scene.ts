// The simulated club as a live three.js scene: 8 courts under floodlights (or
// daylight), 24 players as glossy tier-coloured discs, shuttles with trails.
// Lighting is painted into one floor texture per theme ("baked"); only players,
// nets and shuttles are real-time. The page drives everything through setFrame().

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";

export const COURT_W = 6.1;
export const COURT_L = 13.4;
const GAP_X = 3.0;
const GAP_Z = 5.0;
const SLOT_Z = 3.6; // player distance from the net
const FLOOR_X = 48, FLOOR_Z = 44;

export function courtCenter(i: number) {
  const c = i % 4, r = Math.floor(i / 4);
  return new THREE.Vector3((c - 1.5) * (COURT_W + GAP_X), 0, (r - 0.5) * (COURT_L + GAP_Z));
}
export function slotPosition(court: number, side: 0 | 1) {
  const p = courtCenter(court);
  p.z += side === 0 ? -SLOT_Z : SLOT_Z;
  return p;
}
export function benchPosition(k: number, n: number) {
  const back = -(COURT_L + GAP_Z) / 2 - COURT_L / 2 - 4.2;
  return new THREE.Vector3((k - (n - 1) / 2) * 1.6, 0, back);
}

export type PlayerVisual = {
  pos: THREE.Vector3; // world position on the floor
  color: string; // css colour
  lift: number; // 0..1, arc lift while travelling
  hidden?: boolean;
  pillar?: number; // metres: rating shown as a lit column
};

export type CourtVisual = {
  playing: boolean;
  a: THREE.Vector3; // player positions for the rally
  b: THREE.Vector3;
};

export type Frame = {
  players: PlayerVisual[];
  courts: CourtVisual[];
  cam: { target: THREE.Vector3; dir: THREE.Vector3; dist: number };
  dim: number; // 0..1 lights down
  hero: boolean; // real 3D shuttle on the focus court
  focusCourt: number;
};

export type HallScene = {
  setFrame: (f: Frame) => void;
  setNight: (night: boolean) => void;
  project: (p: THREE.Vector3) => { x: number; y: number; visible: boolean };
  onRender: (fn: () => void) => void;
  resize: () => void;
  destroy: () => void;
  portrait: () => boolean;
};

// ------------------------------------------------------------ floor painting
function paintFloor(night: boolean, pxPerM: number): HTMLCanvasElement {
  const W = Math.round(FLOOR_X * pxPerM), H = Math.round(FLOOR_Z * pxPerM);
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d")!;
  const X = (x: number) => (x + FLOOR_X / 2) * pxPerM;
  const Z = (z: number) => (z + FLOOR_Z / 2) * pxPerM;

  // base floor: polyurethane over timber, with fine grain noise
  g.fillStyle = night ? "#123029" : "#f1f5f3";
  g.fillRect(0, 0, W, H);
  const grain = g.createImageData(W, H);
  for (let i = 0; i < grain.data.length; i += 4) {
    const n = (Math.random() - 0.5) * (night ? 10 : 8);
    grain.data[i] = grain.data[i + 1] = grain.data[i + 2] = 128 + n;
    grain.data[i + 3] = 26;
  }
  const gc = document.createElement("canvas"); gc.width = W; gc.height = H;
  gc.getContext("2d")!.putImageData(grain, 0, 0);
  g.globalCompositeOperation = "overlay";
  g.drawImage(gc, 0, 0);
  g.globalCompositeOperation = "source-over";
  // board seams along X
  g.strokeStyle = night ? "rgba(255,255,255,0.025)" : "rgba(11,25,21,0.05)";
  g.lineWidth = 1;
  for (let z = -FLOOR_Z / 2; z < FLOOR_Z / 2; z += 0.18) {
    g.beginPath(); g.moveTo(0, Z(z)); g.lineTo(W, Z(z)); g.stroke();
  }

  const line = Math.max(2, 0.05 * pxPerM);
  for (let i = 0; i < 8; i++) {
    const c = courtCenter(i);
    // mat
    g.fillStyle = night ? "#0d6a51" : "#0a7a5a";
    g.fillRect(X(c.x - COURT_W / 2 - 0.7), Z(c.z - COURT_L / 2 - 0.9), (COURT_W + 1.4) * pxPerM, (COURT_L + 1.8) * pxPerM);
    // lines
    g.fillStyle = "rgba(245,250,247,0.95)";
    const hx = COURT_W / 2, hz = COURT_L / 2, sx = 5.18 / 2;
    const rect = (x0: number, z0: number, x1: number, z1: number) => g.fillRect(X(x0), Z(z0), Math.max(line, (x1 - x0) * pxPerM), Math.max(line, (z1 - z0) * pxPerM));
    rect(c.x - hx, c.z - hz, c.x + hx, c.z - hz); rect(c.x - hx, c.z + hz, c.x + hx, c.z + hz);
    rect(c.x - hx, c.z - hz, c.x - hx, c.z + hz); rect(c.x + hx, c.z - hz, c.x + hx, c.z + hz);
    rect(c.x - sx, c.z - hz, c.x - sx, c.z + hz); rect(c.x + sx, c.z - hz, c.x + sx, c.z + hz);
    for (const s of [-1, 1]) {
      rect(c.x - hx, c.z + s * 1.98, c.x + hx, c.z + s * 1.98);
      rect(c.x - hx, c.z + s * (hz - 0.76), c.x + hx, c.z + s * (hz - 0.76));
      const z0 = s < 0 ? c.z - hz : c.z + 1.98, z1 = s < 0 ? c.z - 1.98 : c.z + hz;
      rect(c.x, z0, c.x, z1);
    }
  }

  // lighting, multiplied over everything
  const lc = document.createElement("canvas"); lc.width = W; lc.height = H;
  const l = lc.getContext("2d")!;
  if (night) {
    l.fillStyle = "rgb(40,52,50)";
    l.fillRect(0, 0, W, H);
    l.globalCompositeOperation = "lighter";
    for (let i = 0; i < 8; i++) {
      const c = courtCenter(i);
      for (const dz of [-3.4, 3.4]) {
        const r = 9.5 * pxPerM;
        const gr = l.createRadialGradient(X(c.x), Z(c.z + dz), 0, X(c.x), Z(c.z + dz), r);
        gr.addColorStop(0, "rgba(255,236,206,0.62)");
        gr.addColorStop(0.45, "rgba(255,230,196,0.32)");
        gr.addColorStop(1, "rgba(255,230,196,0)");
        l.fillStyle = gr;
        l.fillRect(X(c.x) - r, Z(c.z + dz) - r, r * 2, r * 2);
      }
    }
  } else {
    // daylight: even and bright, with a faint lift on each court from the skylights
    l.fillStyle = "rgb(250,252,251)";
    l.fillRect(0, 0, W, H);
    l.globalCompositeOperation = "lighter";
    for (let i = 0; i < 8; i++) {
      const c = courtCenter(i);
      const r = 10 * pxPerM;
      const gr = l.createRadialGradient(X(c.x), Z(c.z), 0, X(c.x), Z(c.z), r);
      gr.addColorStop(0, "rgba(255,255,255,0.12)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      l.fillStyle = gr;
      l.fillRect(X(c.x) - r, Z(c.z) - r, r * 2, r * 2);
    }
  }
  g.globalCompositeOperation = "multiply";
  g.drawImage(lc, 0, 0);
  g.globalCompositeOperation = "source-over";
  // vignette into the void at the hall edges
  const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, Math.max(W, H) * 0.62);
  v.addColorStop(0, night ? "rgba(6,17,22,0)" : "rgba(243,247,245,0)");
  v.addColorStop(1, night ? "rgba(6,17,22,1)" : "rgba(243,247,245,1)");
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  return cv;
}

function softDisc(size = 128) {
  const cv = document.createElement("canvas"); cv.width = cv.height = size;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, "rgba(0,0,0,0.55)");
  gr.addColorStop(0.5, "rgba(0,0,0,0.25)");
  gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(cv);
}

function netTexture() {
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 32;
  const g = cv.getContext("2d")!;
  g.strokeStyle = "rgba(10,14,14,0.9)"; g.lineWidth = 1;
  for (let x = 0; x <= 256; x += 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 32); g.stroke(); }
  for (let y = 0; y <= 32; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// ------------------------------------------------------------ scene
export function createHallScene(canvas: HTMLCanvasElement, opts: { reduce: boolean; mobile: boolean }): HallScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  const dprCap = opts.mobile ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(22, 1, 0.5, 400);
  const hall = new THREE.Group();
  scene.add(hall);

  // floor
  const pxPerM = opts.mobile ? 42 : 64;
  const floorMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR_X, FLOOR_Z), floorMat);
  floor.rotation.x = -Math.PI / 2;
  hall.add(floor);
  const textures: Record<string, THREE.CanvasTexture> = {};
  function floorTexture(night: boolean) {
    const k = night ? "n" : "d";
    if (!textures[k]) {
      const t = new THREE.CanvasTexture(paintFloor(night, pxPerM));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      textures[k] = t;
    }
    return textures[k];
  }

  // nets + posts
  const netTex = netTexture();
  netTex.repeat.set(16, 2);
  const netMat = new THREE.MeshBasicMaterial({ map: netTex, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const tapeMat = new THREE.MeshStandardMaterial({ color: 0xf6f8f7, roughness: 0.5 });
  const postMat = new THREE.MeshStandardMaterial({ color: 0x00a27a, roughness: 0.35, metalness: 0.3 });
  for (let i = 0; i < 8; i++) {
    const c = courtCenter(i);
    const net = new THREE.Mesh(new THREE.PlaneGeometry(COURT_W + 0.3, 0.72), netMat);
    net.position.set(c.x, 1.17, c.z);
    hall.add(net);
    const tape = new THREE.Mesh(new THREE.BoxGeometry(COURT_W + 0.3, 0.07, 0.03), tapeMat);
    tape.position.set(c.x, 1.53, c.z);
    hall.add(tape);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.55, 12), postMat);
      post.position.set(c.x + s * (COURT_W / 2 + 0.15), 0.775, c.z);
      hall.add(post);
    }
  }

  // lights for the real-time objects
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(8, 30, 14);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x0b3b30, 0.7);
  scene.add(key, hemi);

  // players
  const shadowTex = softDisc();
  const discGeo = new THREE.CylinderGeometry(0.32, 0.34, 0.06, 48);
  const rimGeo = new THREE.TorusGeometry(0.345, 0.035, 10, 48);
  const glowTex = (() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 128;
    const g = cv.getContext("2d")!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.35, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  })();
  const glowGeo = new THREE.PlaneGeometry(2.6, 2.6);
  const pillarGeo = new THREE.CylinderGeometry(0.15, 0.15, 1, 24);
  pillarGeo.translate(0, 0.5, 0);
  const shadowGeo = new THREE.PlaneGeometry(1.7, 1.7);
  const players: Array<{ mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; rimMat: THREE.MeshBasicMaterial; shadow: THREE.Mesh; glow: THREE.Mesh; glowMat: THREE.MeshBasicMaterial; pillar: THREE.Mesh; pillarMat: THREE.MeshStandardMaterial }> = [];
  for (let i = 0; i < 24; i++) {
    const mat = new THREE.MeshPhysicalMaterial({ color: 0x0b1915, roughness: 0.25, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06 });
    const mesh = new THREE.Mesh(discGeo, mat);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.02;
    mesh.add(rim);
    const shadow = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.rotation.x = -Math.PI / 2;
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.4, transparent: true, opacity: 0.92 });
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.visible = false;
    hall.add(mesh, shadow, glow, pillar);
    players.push({ mesh, mat, rimMat, shadow, glow, glowMat, pillar, pillarMat });
  }

  // shuttles: bright head + thick fading trail per court (fat lines read at hall scale)
  const TRAIL = 26;
  const lineMats: LineMaterial[] = [];
  const rallies = Array.from({ length: 8 }, (_, i) => {
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
    const geo = new LineGeometry();
    const pos = new Float32Array(TRAIL * 3);
    const col = new Float32Array(TRAIL * 3);
    geo.setPositions(pos);
    geo.setColors(col);
    const mat = new LineMaterial({ vertexColors: true, linewidth: opts.mobile ? 2.5 : 3.5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    lineMats.push(mat);
    const trail = new Line2(geo, mat);
    trail.frustumCulled = false;
    hall.add(head, trail);
    return { head, trail, geo, pos, col, phase: (i * 0.37) % 1, period: 1.05 + (i % 3) * 0.12, hist: [] as THREE.Vector3[] };
  });

  // the real shuttle, for the opening close-up
  let hero: THREE.Object3D | null = null;
  new GLTFLoader().load("/landing/shuttle.glb", (g) => {
    hero = g.scene;
    const box = new THREE.Box3().setFromObject(hero);
    hero.position.sub(box.getCenter(new THREE.Vector3()));
    const wrap = new THREE.Group();
    wrap.add(hero);
    wrap.scale.setScalar(0.62 / (box.getSize(new THREE.Vector3()).y || 1));
    hero = wrap;
    hero.visible = false;
    hall.add(hero);
  });

  let frame: Frame | null = null;
  let dead = false, visible = true, raf = 0;
  let lastNight: boolean | null = null;
  const renderHooks: Array<() => void> = [];
  const tmp = new THREE.Vector3();
  const isPortrait = () => canvas.clientHeight > canvas.clientWidth * 1.05;

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = isPortrait() ? 30 : 22;
    if (isPortrait()) camera.setViewOffset(w, h, 0, h * 0.07, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    hall.rotation.y = isPortrait() ? Math.PI / 2 : 0;
    lineMats.forEach((m) => m.resolution.set(w, h));
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const io = new IntersectionObserver((es) => (visible = es[0]?.isIntersecting ?? true));
  io.observe(canvas);
  const onVis = () => (visible = document.visibilityState === "visible");
  document.addEventListener("visibilitychange", onVis);
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    canvas.dispatchEvent(new CustomEvent("fl-gl-lost", { bubbles: true }));
  });

  function rallyPoint(a: THREE.Vector3, b: THREE.Vector3, s: number, out: THREE.Vector3) {
    // drag-shaped flight: fast and flat off the racket, steep fall at the end
    const e = 1 - Math.pow(1 - s, 1.7);
    out.lerpVectors(a, b, e);
    out.y = 1.0 + 3.0 * Math.sin(Math.PI * Math.pow(s, 0.8)) * (1 - 0.25 * s);
    return out;
  }

  function tick(now: number) {
    if (dead) return;
    raf = requestAnimationFrame(tick);
    if (!visible || !frame) return;
    const f = frame;

    // camera
    // targets are in hall space; the hall turns 90 degrees on portrait screens
    const target = f.cam.target.clone().applyEuler(hall.rotation);
    camera.position.copy(target).addScaledVector(f.cam.dir, f.cam.dist);
    camera.lookAt(target);

    const dim = 1 - 0.55 * f.dim;
    floorMat.color.setScalar(dim);
    key.intensity = 2.2 * dim;

    f.players.forEach((p, i) => {
      const P = players[i];
      P.mesh.position.set(p.pos.x, 0.04 + p.lift * 2.4, p.pos.z);
      P.glow.position.set(p.pos.x, 0.016, p.pos.z);
      P.glowMat.color.set(p.color);
      P.glowMat.opacity = (lastNight ? 0.6 : 0.0) * (1 - p.lift) * (p.hidden ? 0 : 1);
      P.mesh.visible = !p.hidden;
      P.shadow.visible = !p.hidden;
      P.rimMat.color.set(p.color);
      P.mat.color.set(lastNight ? 0x0b1915 : 0x0b1915);
      const h = p.pillar ?? 0;
      P.pillar.visible = h > 0.05 && !p.hidden;
      P.pillar.position.set(p.pos.x, 0.05, p.pos.z);
      P.pillar.scale.set(1, Math.max(h, 0.001), 1);
      P.pillarMat.color.set(p.color);
      P.pillarMat.emissive.set(p.color);
      const benched = p.pos.z < -(COURT_L + GAP_Z) / 2 - COURT_L / 2 - 1;
      P.mesh.scale.setScalar(benched ? 0.75 : 1);
      P.shadow.position.set(p.pos.x, 0.012, p.pos.z);
      (P.shadow.material as THREE.MeshBasicMaterial).opacity = 1 - p.lift * 0.7;
    });

    const t = now / 1000;
    f.courts.forEach((c, i) => {
      const R = rallies[i];
      const show = c.playing && !opts.reduce && !(f.hero && i === f.focusCourt && hero);
      R.head.visible = show;
      R.trail.visible = show;
      if (!show) { R.hist.length = 0; return; }
      const cyc = (t / R.period + R.phase) % 2;
      const s = cyc < 1 ? cyc : 2 - cyc;
      const from = cyc < 1 ? c.a : c.b, to = cyc < 1 ? c.b : c.a;
      const p = rallyPoint(from, to, cyc < 1 ? s : 1 - s, tmp);
      R.head.position.copy(p);
      R.hist.unshift(p.clone());
      if (R.hist.length > TRAIL) R.hist.length = TRAIL;
      for (let k = 0; k < TRAIL; k++) {
        const q = R.hist[Math.min(k, R.hist.length - 1)];
        R.pos[k * 3] = q.x; R.pos[k * 3 + 1] = q.y; R.pos[k * 3 + 2] = q.z;
        const fade = Math.pow(1 - k / TRAIL, 1.6) * (lastNight ? 1 : 0.55);
        R.col[k * 3] = fade; R.col[k * 3 + 1] = fade; R.col[k * 3 + 2] = fade * 0.9;
      }
      R.geo.setPositions(R.pos);
      R.geo.setColors(R.col);
    });

    if (hero) {
      const c = f.courts[f.focusCourt];
      hero.visible = f.hero && c.playing;
      if (hero.visible) {
        const cyc = (t / 1.35) % 2;
        const s = cyc < 1 ? cyc : 2 - cyc;
        const from = cyc < 1 ? c.a : c.b, to = cyc < 1 ? c.b : c.a;
        const p = rallyPoint(from, to, cyc < 1 ? s : 1 - s, new THREE.Vector3());
        const ahead = rallyPoint(from, to, Math.min(1, (cyc < 1 ? s : 1 - s) + 0.02), new THREE.Vector3());
        hero.position.copy(p);
        const dir = ahead.sub(p).normalize();
        hero.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.lengthSq() ? dir : new THREE.Vector3(0, 0, 1));
      }
    }

    renderer.render(scene, camera);
    renderHooks.forEach((fn) => fn());
  }
  raf = requestAnimationFrame(tick);

  return {
    setFrame(f) { frame = f; },
    setNight(night) {
      if (night === lastNight) return;
      lastNight = night;
      floorMat.map = floorTexture(night);
      floorMat.needsUpdate = true;
      const bg = night ? 0x061116 : 0xf3f7f5;
      scene.background = new THREE.Color(bg);
      scene.fog = new THREE.Fog(bg, 170, 340);
      key.color.set(night ? 0xfff0da : 0xffffff);
      hemi.intensity = night ? 0.35 : 0.9;
      renderer.toneMappingExposure = night ? 1.0 : 1.05;
      netMat.opacity = night ? 0.8 : 0.6;
    },
    project(p) {
      tmp.copy(p).applyEuler(hall.rotation);
      tmp.project(camera);
      return {
        x: (tmp.x * 0.5 + 0.5) * canvas.clientWidth,
        y: (-tmp.y * 0.5 + 0.5) * canvas.clientHeight,
        visible: tmp.z < 1 && Math.abs(tmp.x) < 1.15 && Math.abs(tmp.y) < 1.15,
      };
    },
    onRender(fn) { renderHooks.push(fn); },
    resize,
    portrait: isPortrait,
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      Object.values(textures).forEach((t) => t.dispose());
      envTex.dispose(); pmrem.dispose();
      renderer.dispose();
    },
  };
}
