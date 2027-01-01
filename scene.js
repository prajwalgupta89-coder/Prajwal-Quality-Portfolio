// The scroll tour: cards fly together into a ring. Scrolling follows a printed
// filament down into it, then walks the character past one card per skill.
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

// Each drawing takes the seconds since its card came into focus. t = Infinity
// gives the finished picture, used for every card that is not in focus.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const at = (t, start, len) => ease(clamp((t - start) / len));
const pop = (t, start) => { const k = clamp((t - start) / .35); return k === 1 ? 1 : k * (1 + 1.6 * (1 - k)); };
const scaled = (c, x, y, k, fn) => { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y); fn(); c.restore(); };
const grow = (c, [x1, y1], [x2, y2], k, color, w) => { if (k > 0) line(c, [[x1, y1], [mix(x1, x2, k), mix(y1, y2, k)]], color, w); };

const ART = [
  function inspection(c, t) {
    c.fillStyle = YELLOW; c.fillRect(0, 0, 1024, 768);
    box(c, 110, 90, 500, 760, 18, WHITE); box(c, 260, 58, 200, 70, 14, INK);
    ['Length', 'Diameter', 'Surface', 'Batch no.', 'Packing'].forEach((s, i) => {
      const y = 220 + i * 108;
      text(c, s, 160, y + 18, 50, INK, 600);
      disc(c, 530, y, 34, '#dfe3f5');
      scaled(c, 530, y, pop(t, .5 + i * .38), () => {
        disc(c, 530, y, 38, i === 2 ? RED : GREEN);
        i === 2 ? cross(c, 530, y, 13, WHITE) : tick(c, 530, y, 17, WHITE);
      });
    });
    // caliper closing on a part
    const d = 130 * (1 - at(t, .1, 1));
    box(c, 800, 206, 120, 294, 10, BLUE);
    box(c, 690, 100, 56, 640, 6, INK);
    for (let i = 0; i < 24; i++) box(c, 690, 118 + i * 26, i % 5 ? 20 : 34, 5, 0, YELLOW);
    box(c, 690, 150, 250, 56, 6, INK); box(c, 676, 500 + d, 264, 56, 6, INK); box(c, 676, 470 + d, 84, 120, 10, INK);
  },
  function rootCause(c, t) {
    c.fillStyle = RED; c.fillRect(0, 0, 1024, 768);
    grow(c, [750, 384], [70, 384], at(t, 0, .7), WHITE, 18);
    c.fillStyle = WHITE; c.beginPath(); c.moveTo(740, 250); c.lineTo(980, 384); c.lineTo(740, 518); c.fill();
    text(c, 'Defect', 750, 402, 50, RED, 800);
    [['Man', 'Method'], ['Machine', 'Material'], ['Measure', 'Setting']].forEach(([a, b], i) => {
      const x = 290 + i * 205, s = .4 + (2 - i) * .3, k = at(t, s, .5), m = at(t, s + .35, .3);
      grow(c, [x, 384], [x - 130, 170], k, WHITE, 12); grow(c, [x, 384], [x - 130, 598], k, WHITE, 12);
      grow(c, [x - 62, 290], [x - 150, 290], m, WHITE, 7); grow(c, [x - 62, 478], [x - 150, 478], m, WHITE, 7);
      c.globalAlpha = m;
      text(c, a, x - 130, 140, 40, WHITE, 700, 'center'); text(c, b, x - 130, 654, 40, WHITE, 700, 'center');
      c.globalAlpha = 1;
    });
    const k = at(t, 1.9, .6);
    if (k) { c.strokeStyle = YELLOW; c.lineWidth = 12; c.beginPath(); c.ellipse(365, 641, 98, 54, 0, -1.5, -1.5 + k * 6.3); c.stroke(); }
  },
  function sop(c, t) {
    c.fillStyle = WHITE; c.fillRect(0, 0, 1024, 768);
    box(c, 0, 0, 1024, 150, 0, INK); text(c, 'Work instruction', 60, 100, 68, WHITE, 800);
    [0, 1, 2].forEach(i => {
      const x = 60 + i * 312, s = .3 + i * .8, on = at(t, s, .3), k = at(t, s + .2, .5);
      box(c, x, 200, 280, 380, 14, on > .5 ? SKY : '#e6ecfb');
      text(c, String(i + 1), x + 24, 272, 62, INK, 800);
      box(c, x + 60, 500, 160, 24, 4, INK);
      if (i === 0) { const y = 90 * (1 - k); box(c, x + 100, 420 - y, 80, 80, 6, BLUE); line(c, [[x + 140, 300 - y * .3], [x + 140, 385 - y * .6]], INK, 12); line(c, [[x + 116, 362 - y * .6], [x + 140, 388 - y * .6], [x + 164, 362 - y * .6]], INK, 12); }
      if (i === 1) { const g = 34 * (1 - k); box(c, x + 100, 420, 80, 80, 6, BLUE); box(c, x + 64 - g, 396, 24, 104, 4, INK); box(c, x + 192 + g, 396, 24, 104, 4, INK); }
      if (i === 2) { box(c, x + 100, 420, 80, 80, 6, BLUE); scaled(c, x + 184, 372, pop(t, s + .3), () => { disc(c, x + 184, 372, 52, GREEN); tick(c, x + 184, 372, 22, WHITE); }); }
      box(c, x, 618, 250 * on, 20, 4, INK); box(c, x, 656, 170 * on, 20, 4, INK);
    });
  },
  function prosthetic(c, t) {
    c.fillStyle = SKY; c.fillRect(0, 0, 1024, 768);
    box(c, 150, 50, 724, 44, 8, INK); box(c, 150, 50, 44, 660, 8, INK); box(c, 830, 50, 44, 660, 8, INK); box(c, 110, 676, 804, 50, 8, INK);
    // leg, printed layer by layer from the foot up
    const k = clamp((t - .2) / 3.4), layers = 31, done = k * layers, top = 676 - Math.floor(done) * 14;
    c.save(); c.beginPath();
    c.moveTo(400, 250); c.bezierCurveTo(390, 380, 440, 440, 462, 560); c.lineTo(450, 676); c.lineTo(680, 676);
    c.bezierCurveTo(676, 630, 600, 622, 560, 590); c.bezierCurveTo(566, 450, 628, 380, 616, 250); c.closePath(); c.clip();
    for (let i = 0; i < done; i++) { c.fillStyle = i % 2 ? '#ff8a1f' : '#ffa23f'; c.fillRect(300, 676 - (i + 1) * 14, 420, 14); }
    c.restore();
    const x = k < 1 && k > 0 ? 515 + Math.sin(t * 15) * 80 : 610, y = top - 110;
    box(c, 194, y + 6, 636, 20, 4, '#5b6ad0');
    box(c, x - 50, y, 100, 62, 8, BLUE); c.fillStyle = BLUE; c.beginPath(); c.moveTo(x - 30, y + 62); c.lineTo(x + 30, y + 62); c.lineTo(x + 4, y + 106); c.lineTo(x - 4, y + 106); c.fill();
  },
  function kaizen(c, t) {
    c.fillStyle = GREEN; c.fillRect(0, 0, 1024, 768);
    // error-proofing: the peg tries each slot and only fits one
    const x = mix(mix(185, 695, at(t, 1, .6)), 440, at(t, 2.3, .6));
    const bump = (a) => { const k = clamp((t - a) / .5); return k > 0 && k < 1 ? Math.sin(k * Math.PI) * 88 : 0; };
    const y = 190 + bump(.45) + bump(1.7) + 180 * at(t, 3, .45);
    box(c, x, y, 150, 190, 0, YELLOW);
    box(c, 80, 470, 864, 220, 14, INK);
    c.fillStyle = GREEN; c.beginPath(); c.arc(260, 470, 84, 0, Math.PI); c.fill(); c.fillRect(440, 469, 150, 91);
    c.beginPath(); c.moveTo(690, 469); c.lineTo(850, 469); c.lineTo(770, 580); c.fill();
    if (t > 3) { c.save(); c.beginPath(); c.rect(440, 400, 150, 160); c.clip(); box(c, x, y, 150, 190, 0, YELLOW); c.restore(); }
    text(c, 'Fits one way', 80, 110, 76, WHITE, 800);
    scaled(c, 260, 620, pop(t, .8), () => cross(c, 260, 620, 24, RED)); scaled(c, 770, 636, pop(t, 2.05), () => cross(c, 770, 636, 24, RED));
    scaled(c, 515, 626, pop(t, 3.4), () => tick(c, 515, 626, 32, GREEN));
  },
  function dashboard(c, t) {
    c.fillStyle = INK; c.fillRect(0, 0, 1024, 768);
    box(c, 50, 50, 580, 400, 18, WHITE);
    [.45, .62, .5, .78, .7, .92].forEach((h, i) => { const v = h * 310 * at(t, .2 + i * .12, .7); if (v > 1) box(c, 92 + i * 86, 410 - v, 62, v, 6, i === 5 ? YELLOW : BLUE); });
    box(c, 660, 50, 314, 400, 18, BLUE);
    c.lineWidth = 58; c.lineCap = 'butt';
    const end = 6.29 * at(t, .4, 1.2);
    [[0, 4.4, WHITE], [4.4, 5.6, YELLOW], [5.6, 6.29, RED]].forEach(([a, b, k]) => { if (end <= a) return; c.strokeStyle = k; c.beginPath(); c.arc(817, 250, 96, a - 1.57, Math.min(b, end) - 1.57); c.stroke(); });
    box(c, 50, 480, 924, 238, 18, WHITE);
    line(c, [[90, 540], [934, 540]], RED, 5); line(c, [[90, 660], [934, 660]], RED, 5);
    const p = [600, 560, 645, 575, 632, 590, 618, 588, 610, 596, 604, 598].map((y, i) => [100 + i * 75, y]);
    const n = 1 + Math.floor(at(t, .9, 1.8) * 11), q = p.slice(0, n);
    line(c, q, BLUE, 9); q.forEach(([x, y]) => disc(c, x, y, 13, BLUE));
  },
  function automation(c, t) {
    c.fillStyle = WHITE; c.fillRect(0, 0, 1024, 768);
    scaled(c, 120, 330, pop(t, .1), () => {
      box(c, 60, 70, 560, 200, 30, BLUE); c.fillStyle = BLUE; c.beginPath(); c.moveTo(120, 250); c.lineTo(120, 330); c.lineTo(210, 260); c.fill();
      text(c, 'Batch inspected', 110, 160, 58, WHITE, 750); text(c, 'Accepted', 110, 226, 46, WHITE, 500);
    });
    grow(c, [680, 170], [830, 170], at(t, .6, .3), INK, 16); grow(c, [830, 170], [830, 330], at(t, .9, .3), INK, 16);
    if (t > 1.2) line(c, [[796, 300], [830, 336], [864, 300]], INK, 16);
    box(c, 250, 380, 714, 328, 16, GREEN);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) box(c, 268 + k * 171, 398 + r * 74, 164, 67, 4, r ? WHITE : '#b6f0d2');
    for (let r = 1; r < 4; r++) {
      const s = .7 + r * .6, k = at(t, s, .4);
      if (k) { box(c, 290, 420 + r * 74, 100 * k, 18, 4, INK); box(c, 461, 420 + r * 74, 70 * k, 18, 4, INK); box(c, 632, 420 + r * 74, 110 * k, 18, 4, INK); }
      scaled(c, 862, 430 + r * 74, pop(t, s + .35), () => tick(c, 862, 430 + r * 74, 17, GREEN));
    }
  },
  function music(c, t) {
    const live = t < 1e6 ? t : 0;
    c.fillStyle = PINK; c.fillRect(0, 0, 1024, 768);
    disc(c, 380, 384, 300, INK);
    c.strokeStyle = '#37407a'; c.lineWidth = 4;
    for (let r = 140; r < 290; r += 24) { c.beginPath(); c.arc(380, 384, r, 0, 7); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.16)';
    for (const a of [0, Math.PI]) { c.beginPath(); c.moveTo(380, 384); c.arc(380, 384, 296, a + live * 2.2, a + live * 2.2 + .45); c.fill(); }
    disc(c, 380, 384, 104, YELLOW); disc(c, 380 + Math.cos(live * 2.2) * 66, 384 + Math.sin(live * 2.2) * 66, 13, RED); disc(c, 380, 384, 16, INK);
    [.3, .55, .9, .6, 1, .7, .4].forEach((h, i) => { const v = live ? h * (.62 + .38 * Math.sin(live * 6 + i * 1.7)) : h; box(c, 726 + i * 38, 384 - v * 210, 22, v * 420, 11, BLUE); });
  },
];
const LIVE = [3, 3, 3.2, 4, 4, 3, 3.4, Infinity];     // seconds each drawing keeps moving

const paint = (draw, t = Infinity, el = document.createElement('canvas')) => {
  if (el.width !== 1024) { el.width = 1024; el.height = 768; }
  const c = el.getContext('2d'); c.globalAlpha = 1; draw(c, t); return el;
};

/* ---------- Page wiring ---------- */

const $ = id => document.getElementById(id);
const tour = $('tour'), intro = $('intro'), list = $('captions');
const captions = [...list.children];
function flat() {
  document.documentElement.classList.add('flat');
  tour.style.height = '';
  captions.forEach((li, i) => { if (!li.querySelector('canvas')) li.prepend(paint(ART[i])); });
}

/* ---------- 3D ---------- */

const CARD_VERT = `
  uniform float uTime, uFlutter; uniform vec2 uVel; varying vec2 vUv; varying vec3 vPos, vN;
  void main() {
    vUv = uv; vec3 p = position; vec2 k = uv - .5;
    p.z += (k.x * k.x * 4. - 1.) * uVel.x * .5 + (k.y * k.y * 4. - 1.) * uVel.y * .5;   // bends with speed
    p.z += sin(uv.x * 7. + uTime * 7.) * uFlutter * .22 * (.4 + uv.y);                   // flaps like paper
    vec4 v = modelViewMatrix * vec4(p, 1.); vPos = v.xyz; vN = normalize(normalMatrix * vec3(-k.x * .5 - uVel.x * k.x * 2., -uVel.y * k.y * 2., 1.));
    gl_Position = projectionMatrix * v;
  }`;
const CARD_FRAG = `
  uniform sampler2D map; uniform vec2 uBlur; uniform vec3 uFog; uniform float uFade, uSheen; varying vec2 vUv; varying vec3 vPos, vN;
  void main() {
    vec2 q = abs(vUv - .5) * vec2(4., 3.) - vec2(2., 1.5) + .09;                         // rounded corners
    if (length(max(q, 0.)) > .09) discard;
    vec3 col = vec3(0.);
    for (int i = 0; i < 7; i++) col += texture2D(map, clamp(vUv + uBlur * (float(i) / 6. - .5), .004, .996)).rgb;
    col /= 7.;
    vec3 r = reflect(normalize(vPos), normalize(vN));
    col += uSheen * pow(max(0., 1. - abs(r.x * .9 + r.y * .7 - .28) * 2.6), 3.) * .2;
    gl_FragColor = vec4(mix(col, uFog, uFade), 1.);
    #include <colorspace_fragment>
  }`;

// The photo gets relief from a height map, so it has depth when it turns. Legs
// and arms swing while walking, and fine print lines swap one view for the next.
const MAN_VERT = `
  uniform sampler2D dA, dB; uniform float uScan, uWalk, uPhase, uTime, uLegA, uLegB, uFlipA, uFlipB; varying vec2 vUv;
  void main() {
    vUv = uv; vec3 p = position; float isB = smoothstep(0., 1., uScan);
    vec2 a = vec2(mix(uv.x, 1. - uv.x, uFlipA), uv.y), b = vec2(mix(uv.x, 1. - uv.x, uFlipB), uv.y);
    p.z += mix(texture2D(dA, a).r, texture2D(dB, b).r, isB) * .05;
    float w = uWalk * mix(uLegA, uLegB, isB), side = smoothstep(-.02, .02, p.x) * 2. - 1.;
    float leg = smoothstep(.46, .0, uv.y), s = sin(uPhase) * side;
    p.z += s * leg * .17 * w; p.y += max(0., s) * leg * .05 * w;
    float arm = smoothstep(.085, .12, abs(p.x)) * smoothstep(.74, .42, uv.y) * smoothstep(.3, .36, uv.y);
    p.z -= s * arm * .09 * w;
    p.y += abs(cos(uPhase)) * .012 * uWalk;
    p.x += sin(uPhase) * .006 * uWalk * uv.y;
    p.y += sin(uTime * 1.7) * .0025 * smoothstep(.5, .8, uv.y);                          // breathing
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`;
const MAN_FRAG = `
  uniform sampler2D mA, mB, dA, dB; uniform float uScan, uFlipA, uFlipB; uniform vec3 uRim; varying vec2 vUv;
  void main() {
    float h = fract(sin(floor(vUv.y * 120.) * 12.9898) * 43758.5); bool b = h < uScan;
    float flip = b ? uFlipB : uFlipA; vec2 q = vec2(mix(vUv.x, 1. - vUv.x, flip), vUv.y), ex = vec2(.012, 0.), ey = vec2(0., .005);
    vec4 c = b ? texture2D(mB, q) : texture2D(mA, q);
    if (c.a < .02) discard;
    vec2 n = b ? vec2(texture2D(dB, q - ex).r - texture2D(dB, q + ex).r, texture2D(dB, q - ey).r - texture2D(dB, q + ey).r)
               : vec2(texture2D(dA, q - ex).r - texture2D(dA, q + ex).r, texture2D(dA, q - ey).r - texture2D(dA, q + ey).r);
    n.x *= 1. - 2. * flip;
    c.rgb += uRim * clamp(n.x * 1.1 + n.y * .35, 0., 1.) * .16;                            // light from the card
    c.rgb = mix(c.rgb, vec3(1., .64, .02), smoothstep(.16, 0., abs(h - uScan)) * step(.001, uScan) * step(uScan, .999) * .8);
    gl_FragColor = c;
    #include <colorspace_fragment>
  }`;

function start() {
  const R = 10, COLS = 14, ROWS = 4, STEP = Math.PI * 2 / COLS;
  const W = R * .4, H = R * .3, FLOOR = -R * .27, N = ART.length;
  const INTRO = 2, PER = .9, OUT = .9;       // scroll lengths, in screens
  const TOTAL = INTRO + PER * (N - .4) + OUT;
  const PLINTH = .095;                         // height, relative to the character

  const renderer = new T.WebGLRenderer({ canvas: $('scene'), antialias: true });
  renderer.setClearColor(BLUE);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, .1, 200);
  camera.rotation.order = 'YXZ';
  const sun = new T.DirectionalLight('#fff', 2.2); sun.position.set(-4, 9, 6);
  scene.add(new T.HemisphereLight('#fff', '#8090ff', 1.7), sun);

  /* cards */
  const geo = new T.PlaneGeometry(W, H, 20, 10), pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const a = pos.getX(i) / R; pos.setX(i, Math.sin(a) * R); pos.setZ(i, R - Math.cos(a) * R); }
  const texture = el => {
    const t = new T.CanvasTexture(el); t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t;
  };
  const textures = ART.map(d => texture(paint(d)));
  const liveEl = paint(ART[0], 0), live = texture(liveEl);
  const time = { value: 0 }, vel = { value: new T.Vector2() }, blur = { value: new T.Vector2() }, fog = { value: new T.Color(BLUE) };
  const rnd = n => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };

  const ring = new T.Group(), mirror = new T.Group(); scene.add(ring, mirror);
  mirror.scale.y = -1; mirror.position.y = FLOOR * 2;
  const cards = [], main = [];
  for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++) {
    const art = (k + r * 3) % N, id = r * COLS + k;
    const mat = new T.ShaderMaterial({ vertexShader: CARD_VERT, fragmentShader: CARD_FRAG, side: T.DoubleSide,
      uniforms: { map: { value: textures[art] }, uTime: time, uVel: vel, uBlur: blur, uFog: fog, uFade: { value: 0 }, uSheen: { value: 0 }, uFlutter: { value: 0 } } });
    const g = new T.Group(), m = new T.Mesh(geo, mat); g.add(m); ring.add(g); m.frustumCulled = false;
    const card = { g, m, u: mat.uniforms, art, k, y: r * R * .325, a: -k * STEP, late: rnd(id + 1) * .5 + r * .08,
      sx: rnd(id + 7) - .5, sy: rnd(id + 13) - .5, sz: rnd(id + 29) - .5 };
    if (r < 2) { card.mg = new T.Group(); card.mm = new T.Mesh(geo, mat); card.mm.frustumCulled = false; card.mg.add(card.mm); mirror.add(card.mg); }
    m.userData.art = art; cards.push(card); if (!r && k < N) main[k] = card;
  }

  /* floor: a polished, marked-out plate that mirrors the cards */
  const plate = document.createElement('canvas'); plate.width = plate.height = 1024;
  const c = plate.getContext('2d'), glow = c.createRadialGradient(512, 512, 0, 512, 512, 512);
  glow.addColorStop(0, '#4d6bff'); glow.addColorStop(1, BLUE); c.fillStyle = glow; c.fillRect(0, 0, 1024, 1024);
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2;
  [330, 400].forEach(r => { c.beginPath(); c.arc(512, 512, r, 0, 7); c.stroke(); });
  for (let i = 0; i < 120; i++) { const a = i * Math.PI / 60, q = i % 10 ? 412 : 430; c.beginPath(); c.moveTo(512 + Math.cos(a) * 400, 512 + Math.sin(a) * 400); c.lineTo(512 + Math.cos(a) * q, 512 + Math.sin(a) * q); c.stroke(); }
  const floor = new T.Mesh(new T.CircleGeometry(R * .985, 72), new T.MeshBasicMaterial({ map: texture(plate), transparent: true }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; scene.add(floor);

  /* filament: spirals down the ring and prints the plinth */
  const TOP = R * 1.5, TURNS = 5, plastic = new T.MeshLambertMaterial({ color: '#ff8a1f' });
  class Helix extends T.Curve {
    getPoint(t, v = new T.Vector3()) {
      const a = t * TURNS * Math.PI * 2, r = mix(R * .78, R * .12, Math.pow(t, 1.5));
      return v.set(Math.cos(a) * r, mix(TOP, FLOOR + .15, t), Math.sin(a) * r);
    }
  }
  const SEG = 420, RAD = 6, filament = new T.Mesh(new T.TubeGeometry(new Helix(), SEG, .075, RAD), plastic);
  filament.frustumCulled = false; scene.add(filament);

  /* character */
  const loader = new T.TextureLoader(), poses = {};
  for (const p of ['front', 'three', 'side']) {
    const m = loader.load(`assets/${p}.webp`); m.colorSpace = T.SRGBColorSpace;
    poses[p] = { m, d: loader.load(`assets/${p}-depth.webp`), leg: p === 'side' ? 0 : 1 };
  }
  const rig = new T.Group(), man = new T.Group(); scene.add(rig); rig.add(man);
  const mu = { mA: { value: poses.front.m }, mB: { value: poses.front.m }, dA: { value: poses.front.d }, dB: { value: poses.front.d },
    uScan: { value: 0 }, uWalk: { value: 0 }, uPhase: { value: 0 }, uTime: time, uLegA: { value: 1 }, uLegB: { value: 1 },
    uFlipA: { value: 0 }, uFlipB: { value: 0 }, uRim: { value: new T.Color(WHITE) } };
  const body = new T.Mesh(new T.PlaneGeometry(320 / 760, 1, 48, 110), new T.ShaderMaterial({ vertexShader: MAN_VERT, fragmentShader: MAN_FRAG, uniforms: mu, transparent: true, side: T.DoubleSide }));
  body.renderOrder = 3; body.position.y = .5 + PLINTH;
  const layers = Array.from({ length: 5 }, (_, i) => {
    const m = new T.Mesh(new T.TorusGeometry(.2, .0105, 8, 64), plastic); m.rotation.x = Math.PI / 2; m.position.y = .01 + i * .019; man.add(m); return m;
  });
  const lid = new T.Mesh(new T.CircleGeometry(.2, 48), new T.MeshLambertMaterial({ color: '#ffa23f' })); lid.rotation.x = -Math.PI / 2; lid.position.y = PLINTH - .004;
  const soft = document.createElement('canvas'); soft.width = soft.height = 128;
  const s2 = soft.getContext('2d'), sg = s2.createRadialGradient(64, 64, 0, 64, 64, 64);
  sg.addColorStop(0, 'rgba(8,14,70,.6)'); sg.addColorStop(1, 'rgba(8,14,70,0)'); s2.fillStyle = sg; s2.fillRect(0, 0, 128, 128);
  const shade = (w, h, y, o) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(soft), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = o; return m; };
  const shadow = shade(.95, .8, .003, 1), contact = shade(.34, .2, PLINTH - .001, 2);
  man.add(shadow, lid, contact, body);
  const ORDER = ['front', 'side', 'three', 'front', 'side', 'three', 'side', 'front'];
  const RIM = [YELLOW, RED, WHITE, SKY, GREEN, WHITE, GREEN, PINK].map(x => new T.Color(x));

  let L = {}, vh = 1, cur = null, last = 0, born = null, spin = 0, active = -1, visible = true;
  let pu = 0, pfall = 0, focus = -1, focusAt = 0, painted = 0, lean = 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5; } }, { passive: true });

  function layout() {
    const b = $('scene').getBoundingClientRect(), w = b.width, h = b.height, tall = w / h < 1;
    vh = h; tour.style.height = `${(1 + TOTAL) * h}px`;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = tall ? 70 : 50; camera.updateProjectionMatrix();
    const tv = Math.tan(camera.fov * Math.PI / 360), th = tv * camera.aspect;
    const dist = clamp(Math.max(W / ((tall ? .9 : .44) * 2 * th), H / (.5 * 2 * tv)), R * .3, R);
    const top = R * .325 * (ROWS - 1) + H / 2, md = dist * (tall ? .8 : .86);
    L = { w, h, tall, back: R * .1, pop: Math.max(0, R * 1.1 - dist), md,
      y0: top + R * 1.17 / Math.min(tv, th * 1.16),
      size: (tall ? .33 : .64) * 2 * md * tv, x: (tall ? .25 : -.33) * 2 * md * th,
      sx: tall ? 0 : -.12, sy: tall ? .2 : .08, feet: -(tall ? .325 : .47) * 2 * md * tv };
  }

  const screens = () => clamp(-tour.getBoundingClientRect().top / vh, 0, TOTAL);

  function draw(s, t, dt) {
    const p = clamp(s / INTRO), fall = ease(p), look = ease(clamp((p - .35) / .65)), inside = ease(clamp((p - .6) / .4));
    const out = ease(clamp((s - TOTAL + OUT) / OUT));
    const raw = clamp((s - INTRO) / PER - .1, 0, N - 1), i0 = Math.min(N - 2, Math.floor(raw)), f = ease(clamp((raw - i0 - .3) / .7));
    const u = i0 + f, n = Math.round(u), yaw = -u * STEP + spin * (1 - look);

    // speeds drive the bend, the motion blur and the camera lean
    const du = clamp((u - pu) / dt, -4, 4), df = clamp((fall - pfall) / dt, -2, 2); pu = u; pfall = fall;
    const k = 1 - Math.exp(-dt * 10), v = vel.value;
    v.x = mix(v.x, du * .55, k); v.y = mix(v.y, df * 1.1, k);
    blur.value.set(v.x * .07, v.y * .1);
    lean = mix(lean, -du * .035, k);
    mouse.x = mix(mouse.x, mouse.tx, k * .5); mouse.y = mix(mouse.y, mouse.ty, k * .5);

    const back = L.back * inside + R * .6 * Math.sin(Math.PI * clamp((p - .3) / .7)) + R * .5 * out;
    camera.position.set(Math.sin(yaw) * back, mix(L.y0, 0, fall) + out * R * .12 - mouse.y * inside * .5, Math.cos(yaw) * back);
    camera.rotation.set((look - 1) * Math.PI / 2 - mouse.y * .05, yaw - mouse.x * .09, lean + (1 - look) * p * .5);
    camera.setViewOffset(L.w, L.h, L.sx * L.w * inside * (1 - out), L.sy * L.h * inside, L.w, L.h);

    // cards: fly together on load, one steps forward, all burst outward at the end
    for (const q of cards) {
      const join = 1 - Math.pow(1 - clamp((t - born) / 1.7 - q.late), 3), loose = (1 - join) + out * 1.15;
      const near = q === main[q.k] ? ease(clamp(1 - Math.abs(u - q.k) * 1.5)) * inside * (1 - out) : 0;
      const z = -R + L.pop * near - loose * R * (.9 + q.sz), y = q.y + q.sy * loose * R * 1.6 + (out - (1 - join)) * R * .3;
      q.g.rotation.y = q.a + q.sx * loose * 1.6; q.m.position.set(0, y, z);
      q.m.rotation.set(q.sx * loose * 5, q.sz * loose * 5, q.sy * loose * 4 + Math.sin(near * Math.PI) * .07);
      if (q.mg) { q.mg.rotation.copy(q.g.rotation); q.mm.position.copy(q.m.position); q.mm.rotation.copy(q.m.rotation); }
      q.u.uFade.value = inside * .58 * (1 - near) * (1 - out * .6);
      q.u.uSheen.value = Math.max(near, 1 - inside);
      q.u.uFlutter.value = Math.sin(near * Math.PI) + clamp(loose);
    }
    mirror.visible = inside > .02; floor.material.opacity = mix(1, .8, inside);

    // the drawing on the card in front plays as it arrives
    const want = inside > .8 && out < .5 && Math.abs(u - n) < .3 ? n : -1;
    if (want !== focus) {
      if (focus >= 0) main[focus].u.map.value = textures[focus];
      focus = want; focusAt = t; painted = -1;
      if (focus >= 0) main[focus].u.map.value = live;
    }
    if (focus >= 0 && painted < LIVE[focus] && t - focusAt - painted > .03) {
      painted = t - focusAt; paint(ART[focus], painted >= LIVE[focus] ? Infinity : painted, liveEl); live.needsUpdate = true;
    }

    // filament comes down ahead of the camera, then winds itself up
    const spun = ease(clamp(p / .46)), gone = ease(clamp((p - .42) / .24)), idx = filament.geometry;
    const from = Math.floor(gone * SEG), to = Math.floor(mix(.16, 1, spun) * SEG);
    idx.setDrawRange(from * RAD * 6, Math.max(0, to - from) * RAD * 6); filament.visible = gone < 1;
    filament.scale.setScalar(clamp((t - born - 1.2) / .6)); filament.rotation.y = spin;

    // character: spins up out of the plinth, walks between cards
    rig.rotation.y = yaw;
    const aside = inside * (1 - out);
    man.position.set(mix(0, L.x, aside), mix(FLOOR, Math.max(FLOOR, L.feet), inside), mix(0, L.back - L.md, inside));
    man.scale.setScalar(mix(R * .42, L.size, inside));
    const built = clamp((p - .3) / .22); man.visible = p > .25;
    layers.forEach((m, i) => { m.visible = built * 5 > i; m.scale.setScalar(ease(clamp(built * 5 - i))  || .001); });
    lid.visible = contact.visible = built >= 1;
    const rise = clamp((p - .46) / .16), moving = inside >= 1 && f > 0 && f < 1;
    body.visible = rise > 0; const size = Math.max(.001, ease(rise)); body.scale.setScalar(size); body.position.y = .5 * size + PLINTH;
    const A = poses[ORDER[i0]], B = poses[moving || f >= 1 ? ORDER[i0 + 1] : ORDER[i0]];
    mu.mA.value = A.m; mu.dA.value = A.d; mu.uLegA.value = A.leg; mu.mB.value = B.m; mu.dB.value = B.d; mu.uLegB.value = B.leg;
    mu.uScan.value = f >= 1 ? 1 : moving ? clamp((f - .36) / .28) : 0;
    const step = moving ? Math.sin(f * Math.PI) : Math.sin(Math.PI * clamp((p - .8) / .2)) + Math.sin(out * Math.PI);
    mu.uWalk.value = mix(mu.uWalk.value, step, k); mu.uPhase.value += dt * 8.5 * clamp(step * 2);
    mu.uRim.value.lerp(RIM[n], k * .5);
    mu.uFlipA.value = A === poses.side && !L.tall ? 1 : 0; mu.uFlipB.value = B === poses.side && !L.tall ? 1 : 0;
    body.rotation.y = (moving ? Math.sin(f * Math.PI) * -.4 : 0) + (1 - ease(rise)) * 5 + Math.sin(t * .6) * .07 + mouse.x * .3;

    const a = clamp(1 - p * 3.2) * clamp((t - born - .9) / .7);
    intro.style.opacity = a; intro.style.transform = `scale(${1 + p * 1.2})`;
    list.style.setProperty('--inside', clamp((p - .9) * 10) * (1 - out));
    const now = inside > .85 && out < .15 ? n : -1;
    if (now !== active) { active = now; captions.forEach((li, i) => li.classList.toggle('on', i === now)); }
    renderer.render(scene, camera);
  }

  function frame(ms) {
    const t = ms / 1000, dt = clamp(t - last, .001, .05); last = t;
    if (visible) {
      const goal = screens();
      if (cur === null) { cur = goal; born = goal > .3 ? t - 9 : t; }
      cur = mix(cur, goal, 1 - Math.exp(-dt * 7));
      if (Math.abs(goal - cur) < .0004) cur = goal;
      if (cur < INTRO) spin += dt * (.07 + 1.1 * Math.exp(-(t - born) * 1.3));
      time.value = t; draw(cur, t, dt);
    }
    requestAnimationFrame(frame);
  }

  // tapping a card takes you to that skill
  const ray = new T.Raycaster(), pt = new T.Vector2();
  $('scene').addEventListener('click', e => {
    const b = e.target.getBoundingClientRect();
    pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2);
    ray.setFromCamera(pt, camera);
    const hit = ray.intersectObjects(cards.map(q => q.m))[0]; if (!hit) return;
    scrollTo({ top: tour.offsetTop + (INTRO + PER * (hit.object.userData.art + .2)) * vh, behavior: 'smooth' });
  });

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(tour);
  let width = 0;
  const onSize = () => { if (innerWidth !== width || innerWidth > 800) { width = innerWidth; layout(); } };
  addEventListener('resize', onSize); onSize();
  let lost;                                   // phones can drop the context and give it back
  $('scene').addEventListener('webglcontextlost', e => { e.preventDefault(); lost = setTimeout(flat, 4000); });
  $('scene').addEventListener('webglcontextrestored', () => clearTimeout(lost));
  requestAnimationFrame(frame);
}

/* ---------- Go ---------- */

await Promise.race([
  Promise.all([600, 750, 800].map(w => document.fonts.load(`${w} 50px Archivo`))).catch(() => {}),
  new Promise(r => setTimeout(r, 2500)),
]);

if (matchMedia('(prefers-reduced-motion: reduce)').matches) flat();
else { try { start(); } catch (e) { console.warn('3D tour unavailable:', e); flat(); } }
