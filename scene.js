// The scroll tour: a ring of illustrated cards seen from above. Scrolling drops
// the camera into the ring, then turns it past one card per skill.
import * as T from './assets/vendor/three.min.js';

const BLUE = '#2340e0', DEEP = '#14269b', YELLOW = '#ffd21f', INK = '#0d1440',
  WHITE = '#ffffff', GREEN = '#12b76a', RED = '#f0442e', SKY = '#a9d4ff', PINK = '#ffb3d1';

/* ---------- Card illustrations, drawn on a 1024 x 768 canvas ---------- */

const text = (c, s, x, y, size, color, weight = 750, align = 'left') => {
  c.font = `${weight} ${size}px Archivo, Arial, sans-serif`;
  c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic';
  c.fillText(s, x, y);
};
const box = (c, x, y, w, h, r, color) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const line = (c, pts, color, w) => {
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
};
const disc = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const tick = (c, x, y, s, color) => line(c, [[x - s, y], [x - s * .25, y + s * .7], [x + s, y - s * .8]], color, s * .42);
const cross = (c, x, y, s, color) => { line(c, [[x - s, y - s], [x + s, y + s]], color, s * .45); line(c, [[x + s, y - s], [x - s, y + s]], color, s * .45); };

const ART = [
  function inspection(c) {
    c.fillStyle = YELLOW; c.fillRect(0, 0, 1024, 768);
    box(c, 110, 90, 500, 760, 18, WHITE); box(c, 260, 58, 200, 70, 14, INK);
    ['Length', 'Diameter', 'Surface', 'Batch no.', 'Packing'].forEach((s, i) => {
      const y = 220 + i * 108;
      text(c, s, 160, y + 18, 50, INK, 600);
      disc(c, 530, y, 38, i === 2 ? RED : GREEN);
      i === 2 ? cross(c, 530, y, 13, WHITE) : tick(c, 530, y, 17, WHITE);
    });
    // caliper closing on a part
    box(c, 690, 100, 56, 600, 6, INK);
    for (let i = 0; i < 22; i++) box(c, 690, 118 + i * 26, i % 5 ? 20 : 34, 5, 0, YELLOW);
    box(c, 690, 150, 250, 56, 6, INK); box(c, 676, 500, 264, 56, 6, INK); box(c, 676, 470, 84, 120, 10, INK);
    box(c, 800, 206, 120, 294, 10, BLUE);
  },
  function rootCause(c) {
    c.fillStyle = RED; c.fillRect(0, 0, 1024, 768);
    line(c, [[70, 384], [750, 384]], WHITE, 18);
    c.fillStyle = WHITE; c.beginPath(); c.moveTo(740, 250); c.lineTo(980, 384); c.lineTo(740, 518); c.fill();
    text(c, 'Defect', 750, 402, 50, RED, 800);
    [['Man', 'Method'], ['Machine', 'Material'], ['Measure', 'Setting']].forEach(([a, b], i) => {
      const x = 290 + i * 205;
      line(c, [[x - 130, 170], [x, 384]], WHITE, 12); line(c, [[x - 130, 598], [x, 384]], WHITE, 12);
      line(c, [[x - 150, 290], [x - 62, 290]], WHITE, 7); line(c, [[x - 150, 478], [x - 62, 478]], WHITE, 7);
      text(c, a, x - 130, 140, 40, WHITE, 700, 'center'); text(c, b, x - 130, 654, 40, WHITE, 700, 'center');
    });
    c.strokeStyle = YELLOW; c.lineWidth = 12; c.beginPath(); c.ellipse(365, 641, 98, 54, 0, 0, 7); c.stroke();
  },
  function sop(c) {
    c.fillStyle = WHITE; c.fillRect(0, 0, 1024, 768);
    box(c, 0, 0, 1024, 150, 0, INK); text(c, 'Work instruction', 60, 100, 68, WHITE, 800);
    [0, 1, 2].forEach(i => {
      const x = 60 + i * 312;
      box(c, x, 200, 280, 380, 14, SKY);
      text(c, String(i + 1), x + 24, 272, 62, INK, 800);
      box(c, x + 60, 500, 160, 24, 4, INK);
      if (i === 0) { box(c, x + 100, 420, 80, 80, 6, BLUE); line(c, [[x + 140, 300], [x + 140, 385]], INK, 12); line(c, [[x + 116, 362], [x + 140, 388], [x + 164, 362]], INK, 12); }
      if (i === 1) { box(c, x + 100, 420, 80, 80, 6, BLUE); box(c, x + 64, 396, 24, 104, 4, INK); box(c, x + 192, 396, 24, 104, 4, INK); }
      if (i === 2) { box(c, x + 100, 420, 80, 80, 6, BLUE); disc(c, x + 184, 372, 52, GREEN); tick(c, x + 184, 372, 22, WHITE); }
      box(c, x, 618, 250, 20, 4, INK); box(c, x, 656, 170, 20, 4, INK);
    });
  },
  function prosthetic(c) {
    c.fillStyle = SKY; c.fillRect(0, 0, 1024, 768);
    box(c, 150, 90, 724, 44, 8, INK); box(c, 150, 90, 44, 620, 8, INK); box(c, 830, 90, 44, 620, 8, INK); box(c, 110, 676, 804, 50, 8, INK);
    // leg, built up in printed layers
    c.save(); c.beginPath();
    c.moveTo(400, 250); c.bezierCurveTo(390, 380, 440, 440, 462, 560); c.lineTo(450, 676); c.lineTo(680, 676);
    c.bezierCurveTo(676, 630, 600, 622, 560, 590); c.bezierCurveTo(566, 450, 628, 380, 616, 250); c.closePath(); c.clip();
    for (let y = 250, i = 0; y < 680; y += 14, i++) { c.fillStyle = i % 2 ? '#ff8a1f' : '#ffa23f'; c.fillRect(300, y, 420, 14); }
    c.restore();
    box(c, 560, 134, 100, 62, 8, BLUE); c.fillStyle = BLUE; c.beginPath(); c.moveTo(580, 196); c.lineTo(640, 196); c.lineTo(614, 244); c.lineTo(606, 244); c.fill();
  },
  function kaizen(c) {
    c.fillStyle = GREEN; c.fillRect(0, 0, 1024, 768);
    // error-proofing: the peg only fits one slot
    box(c, 80, 470, 864, 220, 14, INK);
    c.fillStyle = GREEN; c.beginPath(); c.arc(260, 470, 84, 0, Math.PI); c.fill(); c.fillRect(440, 470, 150, 90);
    c.beginPath(); c.moveTo(690, 470); c.lineTo(850, 470); c.lineTo(770, 580); c.fill();
    box(c, 440, 170, 150, 190, 0, YELLOW);
    line(c, [[515, 380], [515, 446]], WHITE, 14); line(c, [[488, 420], [515, 448], [542, 420]], WHITE, 14);
    text(c, 'Fits one way', 80, 110, 76, WHITE, 800);
    cross(c, 260, 380, 30, WHITE); cross(c, 770, 380, 30, WHITE);
  },
  function dashboard(c) {
    c.fillStyle = INK; c.fillRect(0, 0, 1024, 768);
    box(c, 50, 50, 580, 400, 18, WHITE);
    [.45, .62, .5, .78, .7, .92].forEach((h, i) => box(c, 92 + i * 86, 410 - h * 310, 62, h * 310, 6, i === 5 ? YELLOW : BLUE));
    box(c, 660, 50, 314, 400, 18, BLUE);
    c.lineWidth = 58; c.lineCap = 'butt';
    [[0, 4.4, WHITE], [4.4, 5.6, YELLOW], [5.6, 6.29, RED]].forEach(([a, b, k]) => { c.strokeStyle = k; c.beginPath(); c.arc(817, 250, 96, a - 1.57, b - 1.57); c.stroke(); });
    box(c, 50, 480, 924, 238, 18, WHITE);
    line(c, [[90, 540], [934, 540]], RED, 5); line(c, [[90, 660], [934, 660]], RED, 5);
    const p = [600, 560, 645, 575, 632, 590, 618, 588, 610, 596, 604, 598].map((y, i) => [100 + i * 75, y]);
    line(c, p, BLUE, 9); p.forEach(([x, y]) => disc(c, x, y, 13, BLUE));
  },
  function automation(c) {
    c.fillStyle = WHITE; c.fillRect(0, 0, 1024, 768);
    box(c, 60, 70, 560, 200, 30, BLUE); c.fillStyle = BLUE; c.beginPath(); c.moveTo(120, 250); c.lineTo(120, 330); c.lineTo(210, 260); c.fill();
    text(c, 'Batch inspected', 110, 160, 58, WHITE, 750); text(c, 'Accepted', 110, 226, 46, WHITE, 500);
    line(c, [[680, 170], [830, 170], [830, 330]], INK, 16); line(c, [[796, 300], [830, 336], [864, 300]], INK, 16);
    box(c, 250, 380, 714, 328, 16, GREEN);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) box(c, 268 + k * 171, 398 + r * 74, 164, 67, 4, r ? WHITE : '#b6f0d2');
    for (let r = 1; r < 4; r++) { box(c, 290, 420 + r * 74, 100, 18, 4, INK); box(c, 461, 420 + r * 74, 70, 18, 4, INK); box(c, 632, 420 + r * 74, 110, 18, 4, INK); }
    for (let r = 1; r < 4; r++) tick(c, 862, 430 + r * 74, 17, GREEN);
  },
  function music(c) {
    c.fillStyle = PINK; c.fillRect(0, 0, 1024, 768);
    disc(c, 380, 384, 300, INK);
    c.strokeStyle = '#37407a'; c.lineWidth = 4;
    for (let r = 140; r < 290; r += 24) { c.beginPath(); c.arc(380, 384, r, 0, 7); c.stroke(); }
    disc(c, 380, 384, 104, YELLOW); disc(c, 380, 384, 16, INK);
    [.3, .55, .9, .6, 1, .7, .4].forEach((h, i) => box(c, 726 + i * 38, 384 - h * 210, 22, h * 420, 11, BLUE));
  },
];

const paint = draw => {
  const el = document.createElement('canvas'); el.width = 1024; el.height = 768;
  draw(el.getContext('2d')); return el;
};

/* ---------- Page wiring ---------- */

const $ = id => document.getElementById(id);
const tour = $('tour'), intro = $('intro'), list = $('captions');
const captions = [...list.children];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);

function flat() {
  document.documentElement.classList.add('flat');
  tour.style.height = '';
  captions.forEach((li, i) => { if (!li.querySelector('canvas')) li.prepend(paint(ART[i])); });
}

await Promise.race([
  Promise.all([600, 750, 800].map(w => document.fonts.load(`${w} 50px Archivo`))).catch(() => {}),
  new Promise(r => setTimeout(r, 2500)),
]);

if (matchMedia('(prefers-reduced-motion: reduce)').matches) flat();
else { try { start(); } catch (e) { console.warn('3D tour unavailable:', e); flat(); } }

/* ---------- 3D ---------- */

function start() {
  const R = 10, COLS = 14, ROWS = 4, STEP = Math.PI * 2 / COLS;
  const W = R * .4, H = R * .3, FLOOR = -R * .27, N = ART.length;
  const INTRO = 1.7, PER = .8;               // scroll lengths, in screens

  const renderer = new T.WebGLRenderer({ canvas: $('scene'), antialias: true });
  renderer.setClearColor(BLUE);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, .1, 200);
  camera.rotation.order = 'YXZ';

  // curved card, facing the middle of the ring
  const geo = new T.PlaneGeometry(W, H, 14, 1), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const a = pos.getX(i) / R; pos.setX(i, Math.sin(a) * R); pos.setZ(i, R - Math.cos(a) * R); }

  const textures = ART.map(d => {
    const t = new T.CanvasTexture(paint(d));
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t;
  });
  const cards = [], main = [];
  for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++) {
    const art = (k + r * 3) % N, g = new T.Group();
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: textures[art], side: T.DoubleSide }));
    m.position.set(0, r * R * .325, -R); g.rotation.y = -k * STEP; g.add(m); scene.add(g);
    m.userData.art = art; cards.push(m); if (!r && k < N) main[k] = m;
  }

  // floor: a marked-out plate with scribed circles
  const plate = document.createElement('canvas'); plate.width = plate.height = 1024;
  const c = plate.getContext('2d'), glow = c.createRadialGradient(512, 512, 0, 512, 512, 512);
  glow.addColorStop(0, '#4d6bff'); glow.addColorStop(1, BLUE); c.fillStyle = glow; c.fillRect(0, 0, 1024, 1024);
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2;
  [330, 400].forEach(r => { c.beginPath(); c.arc(512, 512, r, 0, 7); c.stroke(); });
  for (let i = 0; i < 120; i++) { const a = i * Math.PI / 60, q = i % 10 ? 412 : 430; c.beginPath(); c.moveTo(512 + Math.cos(a) * 400, 512 + Math.sin(a) * 400); c.lineTo(512 + Math.cos(a) * q, 512 + Math.sin(a) * q); c.stroke(); }
  const plateTex = new T.CanvasTexture(plate); plateTex.colorSpace = T.SRGBColorSpace; plateTex.anisotropy = 8;
  const floor = new T.Mesh(new T.CircleGeometry(R * .97, 64), new T.MeshBasicMaterial({ map: plateTex }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; scene.add(floor);

  // the character: a standee that turns on the spot and swaps view when edge-on
  const loader = new T.TextureLoader(), poses = {};
  for (const p of ['front', 'three', 'side']) {
    poses[p] = loader.load(`assets/${p}.webp`, () => { dirty = true; });
    poses[p].colorSpace = T.SRGBColorSpace;
  }
  const rig = new T.Group(), man = new T.Group(); scene.add(rig); rig.add(man);
  const body = new T.Mesh(new T.PlaneGeometry(320 / 760, 1), new T.MeshBasicMaterial({ map: poses.front, transparent: true, depthWrite: false, side: T.DoubleSide }));
  body.position.y = .5; body.renderOrder = 2;
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const s2 = sc.getContext('2d'), sg = s2.createRadialGradient(64, 64, 0, 64, 64, 64);
  sg.addColorStop(0, 'rgba(8,14,70,.6)'); sg.addColorStop(1, 'rgba(8,14,70,0)'); s2.fillStyle = sg; s2.fillRect(0, 0, 128, 128);
  const shadow = new T.Mesh(new T.PlaneGeometry(.55, .3), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .004; shadow.renderOrder = 1; man.add(shadow, body);
  const ORDER = ['front', 'side', 'three', 'front', 'side', 'three', 'side', 'front'];

  const dim = new T.Color('#8f9cf5'), white = new T.Color('#fff');
  let L = {}, vh = 1, dirty = true, cur = null, last = 0, spin = 0, active = -2, visible = true;

  function layout() {
    const box = $('scene').getBoundingClientRect(), w = box.width, h = box.height, tall = w / h < 1;
    vh = h; tour.style.height = `${(1 + INTRO + PER * (N - .4)) * h}px`;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = tall ? 70 : 50; camera.updateProjectionMatrix();
    const tv = Math.tan(camera.fov * Math.PI / 360), th = tv * camera.aspect;
    const dist = clamp(Math.max(W / ((tall ? .9 : .44) * 2 * th), H / (.5 * 2 * tv)), R * .3, R);
    const top = R * .325 * (ROWS - 1) + H / 2;
    const md = dist * (tall ? .8 : .86);                  // character's distance from the camera
    L = { w, h, tall, back: R * .1, pop: Math.max(0, R * 1.1 - dist), md,
      y0: top + R * 1.17 / Math.min(tv, th * 1.16),
      size: (tall ? .36 : .72) * 2 * md * tv, x: (tall ? .26 : -.33) * 2 * md * th,
      sx: tall ? 0 : -.12, sy: tall ? .2 : .08,
      feet: -(tall ? .335 : .5) * 2 * md * tv };
    dirty = true;
  }

  const screens = () => clamp(-tour.getBoundingClientRect().top / vh, 0, INTRO + PER * (N - .4));

  function draw(s) {
    const p = clamp(s / INTRO), fall = ease(p), look = ease(clamp((p - .35) / .65)), inside = ease(clamp((p - .6) / .4));
    const raw = clamp((s - INTRO) / PER - .1, 0, N - 1), i0 = Math.floor(raw), f = raw - i0;
    const u = i0 + ease(clamp((f - .3) / .7));             // rest on each card, then turn
    const yaw = -u * STEP + spin * (1 - look);

    // swing back on the way down so the character stays in view
    const back = L.back * inside + R * .6 * Math.sin(Math.PI * clamp((p - .3) / .7));
    camera.position.set(Math.sin(yaw) * back, mix(L.y0, 0, fall), Math.cos(yaw) * back);
    camera.rotation.set((look - 1) * Math.PI / 2, yaw, 0);
    camera.setViewOffset(L.w, L.h, L.sx * L.w * inside, L.sy * L.h * inside, L.w, L.h);

    cards.forEach(m => { m.position.z = -R; m.material.color.copy(white).lerp(dim, inside); m.renderOrder = 0; });
    main.forEach((m, i) => {
      const k = ease(clamp(1 - Math.abs(u - i) * 1.5)) * inside;
      m.position.z = -R + L.pop * k; m.material.color.lerp(white, k);
    });

    // character walks from the middle of the floor to his place beside the card
    rig.rotation.y = yaw;
    const turn = u - Math.round(u), n = Math.round(u);
    man.position.set(mix(0, L.x, inside), mix(FLOOR, Math.max(FLOOR, L.feet), inside), mix(0, L.back - L.md, inside));
    man.scale.setScalar(mix(R * .42, L.size, inside));
    const pose = inside < .5 ? 'front' : ORDER[n];
    const half = inside < 1 && ORDER[0] === 'front' ? 1 : Math.abs(Math.cos(turn * Math.PI));
    if (body.material.map !== poses[pose]) body.material.map = poses[pose];
    body.scale.x = Math.max(.04, half) * (pose === 'side' && !L.tall ? -1 : 1);
    man.visible = p > .2;

    const a = clamp(1 - p * 3.2);
    intro.style.opacity = a;
    list.style.setProperty('--inside', clamp((p - .9) * 10));
    const now = inside > .85 ? n : -1;
    if (now !== active) { active = now; captions.forEach((li, i) => li.classList.toggle('on', i === now)); }
    renderer.render(scene, camera);
  }

  function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (visible) {
      const goal = screens(); if (cur === null) cur = goal;
      const moving = Math.abs(goal - cur) > .0005;
      cur = moving ? mix(cur, goal, 1 - Math.exp(-dt * 9)) : goal;
      const idle = cur < INTRO * .9;
      if (idle) spin += dt * .07;
      if (moving || idle || dirty) { dirty = false; draw(cur); }
    }
    requestAnimationFrame(frame);
  }

  // tapping a card takes you to that skill
  const ray = new T.Raycaster(), pt = new T.Vector2();
  $('scene').addEventListener('click', e => {
    const b = e.target.getBoundingClientRect();
    pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2);
    ray.setFromCamera(pt, camera);
    const hit = ray.intersectObjects(cards)[0]; if (!hit) return;
    scrollTo({ top: tour.offsetTop + (INTRO + PER * (hit.object.userData.art + .2)) * vh, behavior: 'smooth' });
  });

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; dirty = true; }).observe(tour);
  let width = 0;
  const onSize = () => { if (innerWidth !== width || innerWidth > 800) { width = innerWidth; layout(); } };
  addEventListener('resize', onSize); onSize();
  $('scene').addEventListener('webglcontextlost', flat);
  requestAnimationFrame(frame);
}
