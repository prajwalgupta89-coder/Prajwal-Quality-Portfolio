// Scroll scenes. The page reads fine without this file: `moving` on <html>
// switches the sections from a plain layout to the pinned, animated one.
import { ART, LIVE, paint } from './art.js';
import { lab } from './lab.js';
import { gsap, ScrollTrigger, Lenis, Engine, Bodies, Body, Composite } from './assets/vendor/motion.min.js';

const $ = id => document.getElementById(id), root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const span = (p, a, b) => ease(clamp((p - a) / (b - a)));
const narrow = () => innerWidth <= 760;

await Promise.race([
  Promise.all(['600', '750', '800'].map(w => document.fonts.load(`${w} 50px Archivo`))).catch(() => {}),
  new Promise(r => setTimeout(r, 2500)),
]);

const items = [...$('deck').children];
items.forEach(li => li.prepend(paint(ART[li.dataset.art])));

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  root.classList.add('moving');
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const lenis = new Lenis({ anchors: true, lerp: .11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

  // a pinned scene: `screens` of scrolling drive draw(0..1)
  const scene = (el, screens, draw, smooth = .5) => {
    el.style.height = `${(1 + screens) * 100}svh`;
    const s = { p: 0 };
    return gsap.to(s, { p: 1, ease: 'none', onUpdate: () => draw(s.p),
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: smooth, invalidateOnRefresh: true, onRefresh: () => draw(s.p) } }).scrollTrigger;
  };
  opening(scene); work(scene, lenis); lab(scene, gsap); skills(); journey(scene);

  for (const dome of document.querySelectorAll('.dome'))
    gsap.fromTo(dome, { scaleY: 1 }, { scaleY: 0, ease: 'none', scrollTrigger: { trigger: dome.parentElement, start: 'top 75%', end: 'top 5%', scrub: true } });
  ScrollTrigger.refresh();
}

/* ---------- Opening ---------- */

function opening(scene) {
  const open = $('open'), q = s => open.querySelector(s);
  const hero = q('.hero'), man = q('.portrait'), head = q('.headline'), aside = q('.aside');
  const facts = q('.facts'), each = [...facts.children], sky = q('.sky'), text = q('.arch-text'), about = q('.about');
  const strip = $('strip'), cards = [4, 0, 3, 5, 1, 7, 6].map(i => {
    const full = paint(ART[i]), el = document.createElement('canvas'); el.width = 512; el.height = 384;
    el.getContext('2d').drawImage(full, 0, 0, 512, 384); strip.append(el); return el;
  });

  let drift = 0, scroll = 0;
  gsap.ticker.add((t, ms) => {
    if (scroll > .32) return;
    drift += ms * .00006;
    const n = cards.length, w = strip.clientHeight * 4 / 3 * 1.12;
    cards.forEach((el, i) => {
      let x = (i + drift + scroll * 5) % n; if (x > n / 2) x -= n;
      el.style.transform = `translate3d(calc(-50% + ${x * w}px), ${x * x * 5}px, ${x * x * 26}px) rotateY(${-x * 13}deg) rotateZ(${x * 1.5}deg)`;
    });
  });
  man.animate([{ translate: '-50% 12%', opacity: 0 }, { translate: '-50% 0', opacity: 1 }], { duration: 1100, easing: 'cubic-bezier(.2,.8,.2,1)' });
  gsap.from(cards, { opacity: 0, duration: .8, stagger: .06, delay: .25 });

  scene(open, 4.4, p => {
    scroll = p;
    const W = innerWidth, H = open.firstElementChild.clientHeight, small = narrow();
    const rise = span(p, .1, .3), close = span(p, .32, .5), reopen = span(p, .68, .84);
    man.style.transform = `translateY(${-rise * H * .1}px) scale(${1 + p * .25})`;
    head.style.transform = `translateY(${-p * H * .5}px)`; aside.style.transform = `translateY(${-p * H * .35}px)`;
    hero.style.visibility = rise >= 1 ? 'hidden' : 'visible';

    // the sky panel: up from below, in to an arch, out again
    const aw = small ? W * .7 : Math.min(330, W * .3), ah = small ? H * .46 : Math.min(470, H * .64);
    const k = close * (1 - reopen), x = (W - aw) / 2 * k, y = (H - ah) / 2 * k;
    const r = Math.max(aw / 2 * k, (1 - rise) * W * .4);
    sky.style.clipPath = p < .1 ? 'inset(100% 0 0)' : `inset(${Math.max(y, (1 - rise) * H)}px ${x}px ${y}px round ${r}px ${r}px 0 0)`;

    facts.style.opacity = rise >= 1 ? 1 - span(p, .66, .72) : 0;
    each.forEach((f, i) => { const s = span(p, .46 + i * .025, .54 + i * .025); f.style.opacity = s; f.style.transform = `translateX(${(1 - s) * (i < 2 ? 70 : -70)}px)`; });
    text.style.opacity = span(p, .26, .32) * (1 - span(p, .67, .73));
    const a = span(p, .8, .92); about.style.opacity = a; about.style.visibility = a ? 'visible' : 'hidden';
    about.firstElementChild.style.transform = `translateY(${(1 - a) * 90}px)`; about.lastElementChild.style.transform = `translateY(${(1 - a) * 40}px)`;
  });
}

/* ---------- Work: a 3D deck whose front drawing plays ---------- */

function work(scene, lenis) {
  const pics = items.map(li => li.querySelector('canvas')), N = items.length;
  let active = -1, since = 0, painted = 0, near = false;
  const st = scene($('work'), N * .62, p => {
    const raw = p * (N - 1), i0 = Math.min(N - 2, Math.floor(raw)), u = i0 + span(raw - i0, .2, .8);
    const w = pics[0].clientWidth, gap = narrow() ? .8 : .66;
    pics.forEach((c, i) => {
      const d = i - u, a = Math.abs(d), s = Math.sign(d) * Math.min(1, a);
      c.style.transform = `translate3d(calc(-50% + ${(s * gap + (d - s) * .42) * w}px), 0, ${-Math.min(a, 1) * 260 - Math.max(0, a - 1) * 120}px) rotateY(${-s * 44}deg)`;
      c.style.filter = `brightness(${1 - Math.min(1, a) * .5})`;
      c.style.zIndex = 20 - Math.round(a * 2); c.style.visibility = a > 3.2 ? 'hidden' : 'visible';
    });
    $('bar').style.transform = `scaleX(${p})`;
    const n = Math.round(u);
    if (n !== active) {
      if (active >= 0) paint(ART[items[active].dataset.art], Infinity, pics[active]);
      active = n; since = performance.now(); painted = -1;
      items.forEach((li, i) => li.classList.toggle('on', i === n));
    }
  });
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) { since = performance.now(); painted = -1; } }, { rootMargin: '-45% 0px' }).observe($('work'));
  gsap.ticker.add(() => {
    if (!near || active < 0) return;
    const art = items[active].dataset.art, t = (performance.now() - since) / 1000;
    if (painted < LIVE[art] && t - painted > .03) { painted = t; paint(ART[art], t >= LIVE[art] ? Infinity : t, pics[active]); }
  });
  pics.forEach((c, i) => c.addEventListener('click', () => lenis.scrollTo(st.start + (st.end - st.start) * i / (N - 1))));
}

/* ---------- Skills: balls that fall, and can be thrown ---------- */

function skills() {
  const tray = $('balls'), lis = [...tray.children], engine = Engine.create({ enableSleeping: true });
  let W = 0, H = 0, walls = [], on = false, started = false, held = null, scrollV = 0;
  const balls = lis.map((el, i) => {
    const words = el.textContent.split(' '), longest = Math.max(...words.map(w => w.length));
    const f = narrow() ? .7 : 1, r = Math.round((26 + longest * 3.7 + (words.length > 1 ? 4 : 0)) * f);
    el.style.width = el.style.height = `${r * 2}px`; el.style.fontSize = `${Math.round(15.5 * (f < 1 ? .84 : 1))}px`;
    el.style.visibility = 'hidden';
    return { el, r, i };
  });
  const place = () => {
    W = tray.clientWidth; H = tray.clientHeight;
    Composite.remove(engine.world, walls);
    const o = { isStatic: true, friction: .4 };
    walls = [Bodies.rectangle(W / 2, H + 50, W * 2, 100, o), Bodies.rectangle(-50, H / 2 - 1000, 100, H + 2600, o), Bodies.rectangle(W + 50, H / 2 - 1000, 100, H + 2600, o)];
    Composite.add(engine.world, walls);
    if (started) balls.forEach(b => { Body.setPosition(b.body, { x: clamp(b.body.position.x, b.r, W - b.r), y: Math.min(b.body.position.y, H - b.r) }); wake(b); });
  };
  const wake = b => { b.body.isSleeping = false; b.body.sleepCounter = 0; };
  const drop = () => {
    started = true;
    balls.sort((a, b) => (a.i * 7) % 26 - (b.i * 7) % 26).forEach((b, k) => {
      b.body = Bodies.circle(b.r + (k * .618 % 1) * (W - b.r * 2), -b.r - k * 62, b.r, { restitution: .45, friction: .05, frictionAir: .008, density: .001 });
      b.el.style.visibility = 'visible'; Composite.add(engine.world, b.body);
    });
  };
  place(); let lastW = innerWidth; addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; place(); } });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !started) drop(); }, { threshold: .25 }).observe(tray);

  // mouse: pick up and throw. Touch: a tap kicks the ball, so the page still scrolls.
  const at = e => { const b = tray.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top, t: performance.now() }; };
  tray.addEventListener('pointerdown', e => {
    const b = balls.find(b => b.el === e.target); if (!b || !b.body || e.pointerType !== 'mouse') return;
    e.preventDefault(); held = { b, to: at(e) }; tray.setPointerCapture(e.pointerId);
  });
  tray.addEventListener('pointermove', e => { if (held) held.to = at(e); });
  for (const n of ['pointerup', 'pointercancel']) tray.addEventListener(n, () => { held = null; });
  tray.addEventListener('click', e => {
    const b = balls.find(b => b.el === e.target); if (!b || !b.body || e.pointerType === 'mouse') return;
    balls.forEach(wake); Body.setVelocity(b.body, { x: (Math.random() - .5) * 16, y: -17 });
  });
  let y0 = scrollY;
  gsap.ticker.add((t, ms) => {
    const v = scrollY - y0; y0 = scrollY; if (!on || !started) return;
    if (Math.abs(v) > 25) balls.forEach((b, i) => { if (b.body.position.y > H * .4) { wake(b); Body.setVelocity(b.body, { x: b.body.velocity.x + Math.sin(i * 9) * .8, y: b.body.velocity.y - Math.min(3, Math.abs(v) * .03) }); } });
    if (held) { const { b, to } = held; wake(b); Body.setVelocity(b.body, { x: clamp((to.x - b.body.position.x) * .3, -40, 40), y: clamp((to.y - b.body.position.y) * .3, -40, 40) }); }
    Engine.update(engine, Math.min(ms, 16.666));
    for (const b of balls) b.el.style.transform = `translate3d(${b.body.position.x - b.r}px, ${b.body.position.y - b.r}px, 0) rotate(${clamp(b.body.angle % 6.283, -7, 7)}rad)`;
  });
}

/* ---------- Journey: a dial that fills up ---------- */

function journey(scene) {
  const svg = $('dial'), stops = [...$('stops').children], N = stops.length, A0 = 130, A1 = 410;
  const pt = (deg, r) => [200 + Math.cos(deg * Math.PI / 180) * r, 200 + Math.sin(deg * Math.PI / 180) * r].map(v => v.toFixed(1));
  const arc = r => `M${pt(A0, r)} A${r} ${r} 0 1 1 ${pt(A1, r)}`, deg = i => mix(A0, A1, i / (N - 1));
  let html = '';
  for (let i = 0; i <= 48; i++) { const d = mix(A0, A1, i / 48); html += `<path d="M${pt(d, 170)} L${pt(d, 176)}" stroke="#0a1033" stroke-opacity=".35"/>`; }
  html += `<path d="${arc(150)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="10" stroke-linecap="round"/><path id="fill" d="${arc(150)}" pathLength="1" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-dasharray="0 2"/>`;
  stops.forEach((s, i) => { const [x, y] = pt(deg(i), 150), [a, b] = pt(deg(i), 196); html += `<circle class="dot" cx="${x}" cy="${y}" r="8" fill="#a5d0ff" stroke="#0a1033" stroke-width="2.5"/><text x="${a}" y="${b}" dy="5" text-anchor="middle" font-size="15" font-weight="600" fill="#0a1033">${s.dataset.year}</text>`; });
  svg.innerHTML = html + '<circle id="hand" r="13" fill="#ff7a2f" stroke="#0a1033" stroke-width="2.5"/>';
  const dots = svg.querySelectorAll('.dot'), fill = svg.querySelector('#fill'), hand = svg.querySelector('#hand');
  let active = -1;
  scene($('journey'), N * .6, p => {
    const raw = p * (N - 1), i0 = Math.min(N - 2, Math.floor(raw)), u = i0 + span(raw - i0, .25, .75), n = Math.round(u);
    fill.setAttribute('stroke-dasharray', `${u / (N - 1)} 2`);
    const [x, y] = pt(deg(u), 150); hand.setAttribute('cx', x); hand.setAttribute('cy', y);
    dots.forEach((d, i) => d.setAttribute('fill', i <= u + .02 ? '#0a1033' : '#a5d0ff'));
    if (n !== active) { active = n; $('year').textContent = stops[n].dataset.year; stops.forEach((s, i) => s.classList.toggle('on', i === n)); }
  });
}
