// 3D district map for the Palace Residences episode: extruded mall, three Palace towers, park, routes.
// Bundle:  esbuild map3d.src.js --bundle --format=iife --minify --outfile=BUNDLE.js   (three from npm)
// Page:    map3d.html?b=/abs/path/BUNDLE.js&mode=full|screen|units|hook   -> window.render(t)
import * as THREE from 'three';

const Q = new URLSearchParams(location.search);
const MODE = Q.get('mode') || 'full';
const W = MODE === 'screen' ? 540 : 1080, H = MODE === 'screen' ? 1350 : 1920;
const GOLD = 0xf3d48a, NAVY = 0x070c16;

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1); renderer.setClearColor(NAVY, 1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('gl').appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(NAVY, 1300, 3000);
const camera = new THREE.PerspectiveCamera(MODE === 'full' ? 36 : 34, W / H, 5, 6000);

scene.add(new THREE.HemisphereLight(0x9fb6e8, 0x0a0f1c, 0.9));
const sun = new THREE.DirectionalLight(0xffe2b0, 2.2);
sun.position.set(-260, 520, 420); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -620, right: 620, top: 620, bottom: -620, near: 10, far: 1800 });
sun.target.position.set(420, 0, 300); scene.add(sun, sun.target);

// ---------- facade texture: one tile = one floor, a balcony band over a glazed band with a few lit windows ----------
function facade(wall, glass, lit, litShare) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d');
  g.fillStyle = glass; g.fillRect(0, 0, 128, 32);
  let k = 11; for (let i = 0; i < 16; i++) { k = (k * 16807) % 2147483647; if (k / 2147483647 < litShare) { g.fillStyle = lit; g.fillRect(i * 8 + 1, 12, 6, 16); } }
  g.fillStyle = wall; g.fillRect(0, 0, 128, 10);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / 40, 1 / 3.4); return t;
}
const TEX = { palace: facade('#f4e6c2', '#2b3550', '#ffd98a', 0.5), block: facade('#3a4a6b', '#141d31', '#ffd98a', 0.22), mall: facade('#33456b', '#1a2740', '#9fd0ff', 0.3) };

// ---------- helpers ----------
const svgNS = 'http://www.w3.org/2000/svg';
const hidden = document.createElementNS(svgNS, 'svg'); hidden.style.cssText = 'position:absolute;width:0;height:0'; document.body.appendChild(hidden);
function samplePath(d, step = 4) {
  const p = document.createElementNS(svgNS, 'path'); p.setAttribute('d', d); hidden.appendChild(p);
  const L = p.getTotalLength(), pts = [];
  for (let l = 0; l <= L; l += step) { const q = p.getPointAtLength(l); pts.push([q.x, q.y]); }
  const e = p.getPointAtLength(L); pts.push([e.x, e.y]); return pts;
}
// map units: x east, y south  ->  three: X = x, Z = y, Y up
function extrude(poly, h, color, opts = {}) {
  const sh = new THREE.Shape(poly.map(([x, y]) => new THREE.Vector2(x, -y)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
  const roof = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.08, emissive: opts.emissive || 0x000000, emissiveIntensity: opts.ei || 0 });
  // ExtrudeGeometry groups: 0 = caps, 1 = side walls; walls take the facade texture when one is given
  const wall = opts.tex ? new THREE.MeshStandardMaterial({ map: opts.tex, emissiveMap: opts.tex, emissive: 0xffffff, emissiveIntensity: opts.glow || 0.5, roughness: 0.7 }) : roof;
  const m = new THREE.Mesh(g, [roof, wall]); m.userData.wall = wall;
  m.position.y = opts.y || 0; m.castShadow = true; m.receiveShadow = true; scene.add(m);
  if (opts.edge !== false) {
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), new THREE.LineBasicMaterial({ color: opts.edge || 0x6f86b5, transparent: true, opacity: opts.eo || 0.55 }));
    e.position.y = m.position.y; scene.add(e); m.userData.edges = e;
  }
  return m;
}
function flat(poly, color, y = 0.3, opacity = 1) {
  const sh = new THREE.Shape(poly.map(([x, yy]) => new THREE.Vector2(x, -yy)));
  const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.95, transparent: opacity < 1, opacity }));
  m.position.y = y; m.receiveShadow = true; scene.add(m); return m;
}
function ribbon(pts, width, color, y = 0.25) {
  const pos = [], idx = [];
  pts.forEach(([x, z], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let nx = -(b[1] - a[1]), nz = b[0] - a[0]; const n = Math.hypot(nx, nz) || 1; nx = nx / n * width / 2; nz = nz / n * width / 2;
    pos.push(x + nx, y, z + nz, x - nx, y, z - nz);
    if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.9, side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m); return m;
}
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const ellipse = (cx, cy, rx, ry, n = 40) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(i / n * 2 * Math.PI), cy + ry * Math.sin(i / n * 2 * Math.PI)]);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // deterministic
const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; };

// ---------- ground, roads, park, water ----------
const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ color: 0x0b1424, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.position.set(400, 0, 300); ground.receiveShadow = true; scene.add(ground);
const grid = new THREE.GridHelper(4000, 180, 0x16233b, 0x121c30); grid.position.set(400, 0.05, 300); scene.add(grid);

[['M300 70 H900', 9], ['M385 -200 V320', 11], ['M385 320 C385 430 250 500 -120 640', 12], ['M385 320 C440 420 470 450 520 470', 8],
 ['M500 472 C560 430 660 380 900 366', 8], ['M520 470 C560 560 700 640 900 660', 7], ['M-120 70 H300', 7]].forEach(([d, w]) => ribbon(samplePath(d), w, 0x24344f));

const PARK = samplePath('M468 236 C540 224 600 206 660 196 C700 180 740 185 760 190 C820 196 880 200 940 196 V300 C860 300 800 296 760 292 C700 300 660 288 630 296 C590 306 548 322 520 342 C496 322 474 290 468 236 Z', 6);
flat(PARK, 0x14553c, 0.35);
flat(ellipse(712, 232, 34, 22), 0x1f7a94, 0.5); flat(ellipse(650, 495, 40, 27), 0x1b5f86, 0.5); flat(ellipse(840, 250, 46, 20), 0x1f7a94, 0.5);
{ // trees give the park its relief
  const g = new THREE.ConeGeometry(3.2, 9, 6), m = new THREE.MeshStandardMaterial({ color: 0x2f9a67, roughness: 0.9 });
  const inst = new THREE.InstancedMesh(g, m, 260); let n = 0; const o = new THREE.Object3D();
  while (n < 260) { const p = [468 + rnd() * 470, 180 + rnd() * 160]; if (!inside(p, PARK)) continue; o.position.set(p[0], 4.8, p[1]); const s = 0.7 + rnd() * 0.8; o.scale.set(s, s, s); o.updateMatrix(); inst.setMatrixAt(n++, o.matrix); }
  inst.castShadow = true; scene.add(inst);
}

// ---------- buildings ----------
const mall = extrude([[22, 62], [290, 62], [290, 430], [100, 430], [100, 250], [22, 250]], 26, 0x1c2a47, { edge: 0x8ea3cf, eo: 0.7, tex: TEX.mall, glow: 0.55 });
extrude(ellipse(190, 232, 22, 34), 9, 0x2a5fa0, { y: 26, edge: 0x9fd0ff, emissive: 0x1d4f8f, ei: 0.5 });           // the blue dome
[[120, 90, 150, 26], [120, 150, 60, 60], [210, 150, 60, 60], [120, 290, 150, 30], [130, 350, 130, 50], [36, 80, 60, 150]].forEach(r => extrude(rect(...r), 5, 0x22355a, { y: 26, edge: 0x6f86b5, eo: 0.4 }));
[[512, 92, 78, 56, 22], [606, 92, 78, 56, 26], [700, 92, 60, 56, 20], [640, 302, 58, 46, 24], [712, 298, 48, 50, 20], [430, 92, 40, 34, 16],
 [790, 92, 70, 56, 24], [780, 304, 60, 44, 22], [330, 90, 34, 40, 14], [420, 150, 36, 60, 18], [300, 470, 60, 40, 12]].forEach(([x, y, w, h, z]) => extrude(rect(x, y, w, h), z, 0x18253f, { tex: TEX.block, glow: 0.45 }));
{ // low villas around the lagoon
  const g = new THREE.BoxGeometry(11, 5, 8), m = new THREE.MeshStandardMaterial({ color: 0x1a2742, roughness: 0.85 });
  const inst = new THREE.InstancedMesh(g, m, 110); const o = new THREE.Object3D(); let n = 0;
  for (let i = 0; i < 400 && n < 110; i++) { const a = rnd() * Math.PI * 2, r = 0.55 + rnd() * 0.45, x = 660 + Math.cos(a) * 190 * r, z = 520 + Math.sin(a) * 85 * r; if (Math.hypot((x - 650) / 52, (z - 495) / 38) < 1 || z < 478) continue; o.position.set(x, 2.5, z); o.rotation.y = a; o.updateMatrix(); inst.setMatrixAt(n++, o.matrix); }
  inst.count = n; inst.castShadow = true; scene.add(inst);
}

// Palace Residences: three L-shaped towers on a podium. Plot corners in map units.
const SW = [520, 455], SE = [612, 395], NE = [575, 328], NW = [510, 350];
const P = (a, b) => [SW[0] * (1 - a) * (1 - b) + SE[0] * a * (1 - b) + NW[0] * (1 - a) * b + NE[0] * a * b, SW[1] * (1 - a) * (1 - b) + SE[1] * a * (1 - b) + NW[1] * (1 - a) * b + NE[1] * a * b];
const quad = (a0, a1, b0, b1) => [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)];
const gold = { edge: 0xf3d48a, eo: 1, emissive: 0x8a6a2a, ei: 0.5, tex: TEX.palace, glow: 0.75 };
extrude(quad(0.01, 0.99, 0.01, 0.99), 6, 0x5a4a25, { edge: 0xf3d48a, eo: 0.8, emissive: 0x5a4416, ei: 0.4 });      // podium
flat(quad(0.57, 0.72, 0.52, 0.86), 0x38c6e6, 6.4);                                                                 // the 50 m pool
const towers = [
  extrude(quad(0.05, 0.19, 0.24, 0.86), 62, 0xe9d9b0, { y: 6, ...gold }), extrude(quad(0.05, 0.33, 0.07, 0.24), 44, 0xe9d9b0, { y: 6, ...gold }),   // building 1
  extrude(quad(0.40, 0.53, 0.30, 0.95), 70, 0xe9d9b0, { y: 6, ...gold }), extrude(quad(0.40, 0.67, 0.10, 0.30), 48, 0xe9d9b0, { y: 6, ...gold }),   // building 2
  extrude(quad(0.75, 0.87, 0.20, 0.72), 58, 0xe9d9b0, { y: 6, ...gold }), extrude(quad(0.72, 0.97, 0.05, 0.20), 42, 0xe9d9b0, { y: 6, ...gold }),   // building 3
];
// the corner stack with the open view: north tip of the building-2 wing, middle floors
const units = extrude(quad(0.392, 0.538, 0.74, 0.958), 26, 0xffd774, { y: 28, edge: 0xffffff, eo: 1, emissive: 0xffc24a, ei: 1.3 });
units.visible = MODE === 'units'; units.userData.edges.visible = MODE === 'units';
const tip = P(0.465, 0.96), tipV = new THREE.Vector3(tip[0], 41, tip[1]);
// translucent fan showing the 180-degree view from that corner toward the park
const fanG = new THREE.CircleGeometry(190, 48, 0, Math.PI); fanG.rotateX(-Math.PI / 2);
const fan = new THREE.Mesh(fanG, new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
fan.position.set(tip[0], 7.2, tip[1]); fan.rotation.y = Math.atan2(-(NE[1] - NW[1]), NE[0] - NW[0]); fan.visible = MODE === 'units'; scene.add(fan);

// ---------- routes and destinations (full mode) ----------
const ROUTES = [
  { name: 'Splash Park', min: 3, d: 'M514 349 C486 322 490 280 519 252', start: 0.7, h: 40, dx: 70 },
  { name: 'Ресторан в парке', min: 3, d: 'M562 332 C568 308 550 286 522 277', start: 1.9, h: 82, dx: -40 },
  { name: 'Dubai Hills Mall', min: 5, d: 'M512 405 C460 412 400 372 350 336 C330 322 310 308 292 300', start: 3.1, h: 52, dx: 0 },
];
const legend = document.getElementById('legend'), labels = document.getElementById('labels');
const mkLabel = (html, cls) => { const e = document.createElement('div'); e.className = 'lab ' + (cls || ''); e.innerHTML = html; labels.appendChild(e); return e; };
const routeObjs = ROUTES.map((r) => {
  const pts = samplePath(r.d, 2).map(([x, z]) => new THREE.Vector3(x, 2.2, z));
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 1.5, 8), new THREE.MeshBasicMaterial({ color: 0xffd774 }));
  const halo = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 4.2, 8), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.22, depthWrite: false }));
  const bead = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const end = pts[pts.length - 1];
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, r.h, 10), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.9 })); beam.position.set(end.x, r.h / 2, end.z);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(4.2, 18, 14), new THREE.MeshBasicMaterial({ color: 0xfff3cf })); cap.position.set(end.x, r.h + 1, end.z);
  const g = new THREE.Group(); g.add(tube, halo, bead, beam, cap); g.visible = MODE === 'full'; scene.add(g);
  const lab = mkLabel(`<b>${r.min} мин</b><span>${r.name}</span>`, 'pin');
  let row = null;
  if (MODE === 'full') { row = document.createElement('div'); row.className = 'row'; row.innerHTML = `<span class="n">${r.name}</span><span class="m">${r.min}<small>мин пешком</small></span>`; legend.appendChild(row); }
  return { r, curve, tube, halo, bead, beam, cap, lab, row, top: new THREE.Vector3(end.x, r.h + 7, end.z), n: tube.geometry.index.count };
});
const labPalace = mkLabel('PALACE RESIDENCES', 'tag'), labMall = mkLabel('DUBAI HILLS MALL', 'tag dim'), labPark = mkLabel('DUBAI HILLS PARK', 'tag green');
const labUnits = mkLabel('<b>Ваши юниты</b><span>корпус 2 · угол · средние этажи</span>', 'pin big'), labView = mkLabel('<b>Вид 180°</b><span>парк · лагуна · Splash Park</span>', 'pin big');
const anchors = { palace: new THREE.Vector3(P(0.5, 0.2)[0] + 40, 30, P(0.5, 0.2)[1] + 40), mall: new THREE.Vector3(190, 44, 240), park: new THREE.Vector3(620, 16, 250), view: new THREE.Vector3(tip[0] - 20, 6, tip[1] - 120) };

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
function place(el, v, show = 1, dx = 0, dy = 0) {
  const p = v.clone().project(camera); const x = (p.x * 0.5 + 0.5) * W + dx, y = (-p.y * 0.5 + 0.5) * H + dy;
  el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%) scale(${(0.6 + 0.4 * show).toFixed(3)})`; el.style.opacity = p.z < 1 ? show : 0;
}
function orbit(target, R, polarDeg, azDeg) {
  const ph = polarDeg * Math.PI / 180, th = azDeg * Math.PI / 180;
  camera.position.set(target.x + R * Math.sin(ph) * Math.sin(th), target.y + R * Math.cos(ph), target.z + R * Math.sin(ph) * Math.cos(th)); camera.lookAt(target);
}

// Everything is a function of t (seconds), so frames can be captured in any order.
window.render = function (t) {
  const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 1.1);
  towers.forEach((m) => { m.userData.wall.emissiveIntensity = 0.65 + 0.25 * pulse; });
  [labMall, labPark, labPalace, labUnits, labView].forEach((e) => { e.style.opacity = 0; });
  routeObjs.forEach((o) => { o.lab.style.opacity = 0; });

  if (MODE === 'full') {
    // seen from the east: the towers in the foreground, the park on the right, the mall up the frame
    camera.setViewOffset(W, H, 0, 60, W, H);
    orbit(new THREE.Vector3(400, 0, 330), 1330 - 70 * ease(t / 8), 46, 104 - 16 * ease(t / 8));
    routeObjs.forEach((o, i) => {
      const p = ease((t - o.r.start) / 1.0), on = p > 0;
      o.tube.geometry.setDrawRange(0, Math.floor(o.n * p / 3) * 3); o.halo.geometry.setDrawRange(0, Math.floor(o.halo.geometry.index.count * p / 3) * 3);
      o.halo.material.opacity = 0.16 + 0.14 * Math.abs(Math.sin(t * 9 + i * 1.7) * Math.sin(t * 3.1 + i));
      const q = ((t - o.r.start) * 0.55) % 1; o.bead.visible = p >= 1; if (p >= 1) o.bead.position.copy(o.curve.getPoint(clamp(q)));
      const k = ease((t - o.r.start - 0.8) / 0.35);
      o.beam.visible = o.cap.visible = k > 0; o.beam.scale.y = Math.max(0.001, k); o.beam.position.y = o.r.h / 2 * k; o.cap.position.y = (o.r.h + 1) * k;
      place(o.lab, o.top, k, o.r.dx); if (o.row) o.row.style.opacity = 0.18 + 0.82 * k;
      o.tube.visible = o.halo.visible = on;
    });
    place(labPalace, anchors.palace, ease(t / 0.5)); place(labMall, anchors.mall, ease((t - 0.2) / 0.5)); place(labPark, anchors.park, ease((t - 0.3) / 0.5));
  } else if (MODE === 'screen') {
    camera.setViewOffset(W, H, 14, 150, W, H);
    orbit(new THREE.Vector3(556, 20, 392), 470, 52, -24 + 14 * ease(t / 6));
    place(labPark, anchors.park, 1);
  } else if (MODE === 'hook') {              // opening shot: a slow arc toward the three towers, no routes yet
    camera.setViewOffset(W, H, 0, -70, W, H);
    orbit(new THREE.Vector3(556, 20, 392), 640 - 110 * ease(t / 4), 55, -34 + 24 * ease(t / 4));
  } else {                                   // units: seen from over the park, looking back at the corner stack
    camera.setViewOffset(W, H, 0, 120, W, H);
    orbit(new THREE.Vector3(tip[0] + 6, 30, tip[1] + 10), 400 - 40 * ease(t / 5), 60, 196 + 22 * ease(t / 5));
    units.material[0].emissiveIntensity = 1.0 + 0.7 * pulse;
    fan.material.opacity = 0.34 * ease((t - 1.5) / 0.8) * (0.8 + 0.2 * pulse); fan.scale.setScalar(0.3 + 0.7 * ease((t - 1.5) / 1.0));
    place(labUnits, tipV.clone().setY(62), ease((t - 0.35) / 0.4)); labView.style.cssText = `left:540px;top:1330px;opacity:${ease((t - 2.1) / 0.4)};transform:translate(-50%,-100%) scale(${0.6 + 0.4 * ease((t - 2.1) / 0.4)})`;
    place(labPark, anchors.park, ease((t - 2.4) / 0.4));
  }
  renderer.render(scene, camera);
};
const T0 = +(Q.get('t0') || 0), base = window.render; window.render = (t) => base(t + T0);   // ?t0= shifts the clock, for test frames
window.render(Q.get('t') ? +Q.get('t') : 8);
