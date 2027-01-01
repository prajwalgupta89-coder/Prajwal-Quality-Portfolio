// Loop Man Studio: a four-bar loop made in the browser with Web Audio, with a
// video track cut to the same timeline. Nothing is sampled or downloaded.
const $ = id => document.getElementById(id);
const BPM = 92, STEP = 60 / BPM / 4, STEPS = 64, LEN = STEP * STEPS;
const NAVY = '#0a1033', ORANGE = '#ff7a2f', SKY = '#a5d0ff', BLUE = '#2d5bff', WHITE = '#ffffff';
const hz = m => 440 * 2 ** ((m - 69) / 12);

// notes: [step, midi, length in steps]
const ROOTS = [45, 41, 48, 43], CHORDS = [[57, 60, 64, 67], [57, 60, 65, 69], [55, 60, 64, 67], [55, 59, 62, 67]];
const notes = { Drums: [], Bass: [], Keys: [], Lead: [] };
for (let b = 0; b < 4; b++) {
  const o = b * 16;
  for (const s of [0, 7, 10]) notes.Drums.push([o + s, 'kick', 2]);
  for (const s of [4, 12]) notes.Drums.push([o + s, 'snare', 2]);
  for (let s = 0; s < 16; s += 2) notes.Drums.push([o + s, 'hat', 1]);
  for (const [s, up] of [[0, 0], [3, 0], [6, 12], [10, 0], [13, 7]]) notes.Bass.push([o + s, ROOTS[b] - 12 + up, 2]);
  for (const s of [0, 6, 11]) notes.Keys.push([o + s, CHORDS[b], 3]);
}
[[0, 76], [3, 79], [6, 81], [10, 79], [12, 76], [16, 72], [19, 76], [22, 77], [26, 76], [32, 79], [35, 76], [38, 72], [42, 74], [44, 76], [48, 74], [51, 71], [54, 74], [58, 79]].forEach(([s, m]) => notes.Lead.push([s, m, 3]));

const on = { Drums: true, Bass: true, Keys: true, Lead: true };
const color = { Drums: ORANGE, Bass: SKY, Keys: WHITE, Lead: '#ffc9a8' };
const SHOTS = ['Rings', 'Bars', 'Title', 'Reel'], cut = [0, 1, 2, 3];

/* ---------- Timeline ---------- */

const tracks = $('tracks');
for (const name of Object.keys(notes)) {
  const row = document.createElement('div'); row.className = 'track'; row.style.setProperty('--c', color[name]);
  const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', 'true');
  b.setAttribute('aria-label', `${name} track on`);
  b.addEventListener('click', () => {
    on[name] = !on[name]; b.setAttribute('aria-pressed', on[name]); row.classList.toggle('off', !on[name]);
    if (bus[name]) bus[name].gain.setTargetAtTime(on[name] ? 1 : 0, ctx.currentTime, .02); draw();
  });
  const lane = document.createElement('div'); lane.className = 'lane';
  for (let c = 0; c < 4; c++) {
    const clip = document.createElement('div'); clip.className = 'clip';
    for (const [s, m] of notes[name]) if (s >> 4 === c) {
      const i = document.createElement('i'), h = name === 'Drums' ? { kick: 56, snare: 40, hat: 18 }[m] : name === 'Keys' ? 44 : name === 'Bass' ? 20 + (m - 29) * 1.6 : 16 + (m - 70) * 4;
      i.style.left = `${3 + (s % 16) / 16 * 94}%`; i.style.height = `${h}%`; clip.append(i);
    }
    lane.append(clip);
  }
  row.append(b, lane); tracks.append(row);
}
{
  const row = document.createElement('div'); row.className = 'track'; row.style.setProperty('--c', BLUE);
  const label = document.createElement('span'); label.className = 'label'; label.textContent = 'Video';
  const lane = document.createElement('div'); lane.className = 'lane';
  cut.forEach((_, c) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'clip'; b.style.setProperty('--c', '#7fa6ff');
    const name = () => { b.textContent = SHOTS[cut[c]]; b.setAttribute('aria-label', `Clip ${c + 1}: ${SHOTS[cut[c]]}. Change shot`); };
    b.addEventListener('click', () => { cut[c] = (cut[c] + 1) % SHOTS.length; name(); if (!playing) still = c * 16 + 4; draw(); }); name(); lane.append(b);
  });
  row.append(label, lane); tracks.append(row);
}

/* ---------- Sound ---------- */

let ctx, master, noise, playing = false, startAt = 0, next = 0, timer = 0, still = 4; const bus = {};

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ctx.createDynamicsCompressor(); master = ctx.createGain(); master.gain.value = 0; master.connect(comp).connect(ctx.destination);
  const echo = ctx.createDelay(1), back = ctx.createGain(), wet = ctx.createGain(); echo.delayTime.value = STEP * 3; back.gain.value = .35; wet.gain.value = .28;
  echo.connect(back).connect(echo); echo.connect(wet).connect(master);
  for (const n of Object.keys(notes)) { bus[n] = ctx.createGain(); bus[n].gain.value = on[n] ? 1 : 0; bus[n].connect(master); if (n === 'Lead' || n === 'Keys') bus[n].connect(echo); }
  noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function env(t, peak, len, out, attack = .004) { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + len); g.connect(out); return g; }
function tone(type, f, t, len, peak, out, cutoff) {
  const o = ctx.createOscillator(), l = ctx.createBiquadFilter(); o.type = type; o.frequency.value = f; l.type = 'lowpass';
  l.frequency.setValueAtTime(cutoff, t); l.frequency.exponentialRampToValueAtTime(cutoff * .35, t + len); o.connect(l).connect(env(t, peak, len, out)); o.start(t); o.stop(t + len + .05); return o;
}
function hiss(t, len, peak, type, f) { const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(); s.buffer = noise; l.type = type; l.frequency.value = f; s.connect(l).connect(env(t, peak, len, bus.Drums, .001)); s.start(t); s.stop(t + len + .02); }
function hit(name, m, len, t) {
  if (name === 'Drums') {
    if (m === 'kick') { const o = ctx.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(44, t + .12); o.connect(env(t, .9, .32, bus.Drums, .002)); o.start(t); o.stop(t + .4); }
    else if (m === 'snare') { hiss(t, .18, .4, 'bandpass', 1900); tone('triangle', 190, t, .1, .3, bus.Drums, 2000); }
    else hiss(t, .045, .14, 'highpass', 8000);
  } else if (name === 'Bass') tone('sawtooth', hz(m), t, len * STEP * 1.3, .34, bus.Bass, 620);
  else if (name === 'Keys') m.forEach((k, i) => tone('triangle', hz(k), t + i * .008, len * STEP * 1.9, .13, bus.Keys, 2600));
  else tone('square', hz(m), t, len * STEP, .07, bus.Lead, 2400);
}
function schedule() {
  while (startAt + next * STEP < ctx.currentTime + .18) {
    const s = next % STEPS, t = startAt + next * STEP + (s % 2 ? STEP * .14 : 0);
    if (t > ctx.currentTime - .02) for (const n of Object.keys(notes)) for (const [at, m, len] of notes[n]) if (at === s) hit(n, m, len, Math.max(t, ctx.currentTime));
    next++;
  }
}

const play = $('play');
async function toggle() {
  if (playing) return stop();
  if (!ctx) build();
  await ctx.resume(); playing = true; next = 0; startAt = ctx.currentTime + .08;
  master.gain.cancelScheduledValues(0); master.gain.setTargetAtTime(.8, ctx.currentTime, .02);
  timer = setInterval(schedule, 50); schedule(); face(); requestAnimationFrame(tick);
}
function stop() { if (!playing) return; still = position(); playing = false; clearInterval(timer); master.gain.setTargetAtTime(0, ctx.currentTime, .04); face(); draw(); }
function face() { play.querySelector('span').textContent = playing ? 'Pause' : 'Play'; play.querySelector('path').setAttribute('d', playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z'); }
play.addEventListener('click', () => toggle().catch?.(() => {}));
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop(); }).observe($('studio'));

/* ---------- Picture ---------- */

const cv = $('monitor'), c = cv.getContext('2d');
const position = () => playing ? Math.max(0, (ctx.currentTime - startAt) / STEP) % STEPS : still;
// how hard a track is hitting at step p, 1 at the hit and fading after it
const punch = (name, p, kind, fall = 3) => { if (!on[name]) return 0; let v = 0; for (const [s, m] of notes[name]) if ((!kind || m === kind) && p >= s) v = Math.max(v, 1 - (p - s) / fall); return v; };
const disc = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); };
const last = (name, p) => { let n = notes[name][0]; for (const k of notes[name]) if (k[0] <= p) n = k; return n; };

const SHOT = [
  function rings(p) {
    const k = punch('Drums', p, 'kick'), b = punch('Bass', p);
    c.fillStyle = ORANGE; c.fillRect(0, 0, 1280, 720);
    [[560, SKY], [430, WHITE], [310, BLUE], [200, NAVY]].forEach(([r, f], i) => disc(640, 360, r * (.84 + .16 * (i % 2 ? b : k)), f));
    const a = p / 16 * Math.PI * 2; disc(640 + Math.cos(a) * 255, 360 + Math.sin(a) * 255, 26 + 22 * punch('Lead', p), ORANGE);
  },
  function bars(p) {
    c.fillStyle = NAVY; c.fillRect(0, 0, 1280, 720);
    const n = Object.keys(notes), f = [ORANGE, SKY, WHITE, '#ffc9a8'];
    for (let i = 0; i < 16; i++) { const t = i % 4, h = 40 + punch(n[t], p, null, 4) * (300 + 260 * Math.abs(Math.sin(i * 2.3 + Math.floor(p)))); c.fillStyle = f[t]; c.fillRect(40 + i * 76, 360 - h / 2, 56, h); }
  },
  function title(p) {
    const s = punch('Drums', p, 'snare'), w = ['Loop', 'Man', 'Studio', 'Loop'][Math.floor(p / 4) % 4];
    c.fillStyle = s > .55 ? WHITE : SKY; c.fillRect(0, 0, 1280, 720);
    c.save(); c.translate(640, 380); c.scale(1 + s * .08, 1 + s * .08); c.fillStyle = NAVY; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '400 400px Newsreader, Georgia, serif'; c.fillText(w, 0, 0); c.restore();
    c.fillStyle = ORANGE; c.fillRect(0, 684, 1280 * (p % 16) / 16, 36);
  },
  function reel(p) {
    c.fillStyle = BLUE; c.fillRect(0, 0, 1280, 720);
    const k = punch('Keys', p, null, 5);
    for (const [x, d] of [[390, 1], [890, 1]]) {
      disc(x, 340, 220 + 14 * k, NAVY); disc(x, 340, 200, WHITE);
      for (let i = 0; i < 5; i++) { const a = d * p / 8 * Math.PI + i * 1.2566; disc(x + Math.cos(a) * 118, 340 + Math.sin(a) * 118, 46, NAVY); }
      disc(x, 340, 26 + 22 * punch('Drums', p, 'kick'), ORANGE);
    }
    c.fillStyle = NAVY; c.fillRect(0, 600, 1280, 84); c.fillStyle = SKY;
    for (let i = -1; i < 17; i++) c.fillRect(i * 80 + 20 - (p * 40) % 80, 622, 40, 40);
  },
];
function draw() { const p = position(); SHOT[cut[Math.min(3, p >> 4)]](p); $('playhead').style.setProperty('--t', p / STEPS); }
function tick() { if (!playing) return; draw(); requestAnimationFrame(tick); }
draw(); document.fonts.load('400 400px Newsreader').then(draw).catch(() => {});
