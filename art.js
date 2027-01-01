// Card illustrations. Each one is drawn on a 1024 x 768 canvas and can play.

const BLUE = '#2d5bff', YELLOW = '#ffd21f', INK = '#0a1033',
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

export const ART = [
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
    for (let i = 0; i < done; i++) { c.fillStyle = i % 2 ? '#ff7a2f' : '#ff9b5e'; c.fillRect(300, 676 - (i + 1) * 14, 420, 14); }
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
export const LIVE = [3, 3, 3.2, 4, 4, 3, 3.4, Infinity];     // seconds each drawing keeps moving

export const paint = (draw, t = Infinity, el = document.createElement('canvas')) => {
  if (el.width !== 1024) { el.width = 1024; el.height = 768; }
  const c = el.getContext('2d'); c.globalAlpha = 1; draw(c, t); return el;
};
