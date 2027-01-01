// Clouds of points, in plain WebGL. The opening has rings that turn behind the
// portrait; the AI section has one cloud that takes the shape of each offer.
const TAU = Math.PI * 2, R = Math.random, pick = a => a[Math.floor(R() * a.length)];
const on = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);                       // a point on a line
const ring = (cx, cy, z, r) => { const a = R() * TAU; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
const frame = (x, y, w, h, z = 0) => { const t = R() * (w + h) * 2; return t < w ? [x + t, y, z] : t < w * 2 ? [x + t - w, y + h, z] : t < w * 2 + h ? [x, y + t - w * 2, z] : [x + w, y + t - w * 2 - h, z]; };
const fill = (x, y, w, h, z = 0) => [x + R() * w, y + R() * h, z + (R() - .5) * .03];
const ball = r => { const u = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(a) * r, u * r, s * Math.sin(a) * r]; };

// Each returns [x, y, z, accent]; accent 1 is orange.
const HUBS = [[0, 0, 0], ...Array.from({ length: 9 }, (_, i) => [Math.cos(i * 2.4) * (.55 + (i % 3) * .2), -.8 + i * .2, Math.sin(i * 2.4) * (.55 + (i % 3) * .2)])];
const NEURONS = Array.from({ length: 70 }, (_, i) => { const u = 1 - (i + .5) / 35, a = i * 2.39996, s = Math.sqrt(1 - u * u); return [s * Math.cos(a) * .92, u * .92, s * Math.sin(a) * .92]; });
const NEAR = NEURONS.map(p => [...NEURONS].sort((a, b) => Math.hypot(...a.map((v, i) => v - p[i])) - Math.hypot(...b.map((v, i) => v - p[i]))).slice(1, 5));
const SHAPES = [
  () => {                                                                          // a phone with a checklist
    const k = R(); if (k < .3) return [...frame(-.56, -1, 1.12, 2, pick([-.09, .09])), 0]; if (k < .36) return [...fill(-.16, .86, .32, .05, .09), 0];
    const i = Math.floor(R() * 5), y = .6 - i * .34;
    if (k < .6) { const t = R(); return [...(t < .35 ? on([-.42, y, .12], [-.35, y - .08, .12], t / .35) : on([-.35, y - .08, .12], [-.2, y + .1, .12], (t - .35) / .65)), i === 2 ? 0 : 1]; }
    return [...fill(-.06, y - .03, [.46, .36, .48, .3, .42][i], .07, .12), 0];
  },
  () => {                                                                          // bars in space
    const i = Math.floor(R() * 5), j = Math.floor(R() * 4), h = .25 + 1.35 * Math.abs(Math.sin(i * 1.7 + j * 2.3 + .6)), x = -.92 + i * .4, z = -.7 + j * .38, s = .25;
    if (R() < .12) return [-1.05 + R() * 2.1, -.85, -.85 + R() * 1.7, 0];
    const f = R(), p = f < .3 ? [x + R() * s, -.85 + h, z + R() * s] : f < .65 ? [x + R() * s, -.85 + R() * h, z + pick([0, s])] : [x + pick([0, s]), -.85 + R() * h, z + R() * s];
    return [...p, i === 3 && j === 1 ? 1 : 0];
  },
  () => {                                                                          // connected steps
    const i = Math.floor(R() * HUBS.length), h = HUBS[i], b = ball(i ? .13 : .27);
    if (R() < .6) return [h[0] + b[0], h[1] + b[1], h[2] + b[2], i ? 0 : 1];
    const g = HUBS[i && R() < .5 ? 0 : 1 + (i % 9)], t = R(); return [...on(h, g, t), (t * 5) % 1 < .18 ? 1 : 0];
  },
  () => {                                                                          // a neural sphere
    const k = R(); if (k < .16) return [...ball(.3), 1]; const i = Math.floor(R() * 70), p = NEURONS[i];
    if (k < .42) { const b = ball(.035); return [p[0] + b[0], p[1] + b[1], p[2] + b[2], 0]; }
    if (k < .52) return [...on([0, 0, 0], p, .32 + R() * .68), 1]; return [...on(p, pick(NEAR[i]), R()), 0];
  },
  () => {                                                                          // stacked browser windows
    const n = Math.floor(R() * 3), z = .5 - n * .5, x = -1.05 + n * .18, y = -.8 + n * .18, k = R(), w = 1.75, h = 1.2;
    if (k < .34) return [...frame(x, y, w, h, z), 0]; if (k < .44) return [x + R() * w, y + h - .16, z, 0];
    if (k < .5) { const p = ring(x + .09 + Math.floor(R() * 3) * .1, y + h - .08, z, .028); return [...p, 1]; }
    if (n) return [...fill(x, y + h - .16, w, .16, z), 0];
    return k < .7 ? [...fill(x + .12, y + .15, .62, .72, z), 1] : [...fill(x + .9, y + .2 + Math.floor(R() * 4) * .19, pick([.7, .55, .62]), .07, z), 0];
  },
  () => {                                                                          // a record made of sound
    const a = R() * TAU, k = R(); if (k < .14) return [...ring(0, 0, 0, R() * .25), 1];
    const wave = .1 + .34 * Math.abs(Math.sin(a * 5) * Math.cos(a * 3 + 1)), q = Math.round(a / TAU * 90) / 90 * TAU;
    return k < .6 ? [Math.cos(q) * .78, Math.sin(q) * .78, (R() * 2 - 1) * wave * 1.5, 0] : [...ring(0, 0, 0, .34 + Math.floor(R() * 6) * .07), 0];
  },
];

// rings tilted like orbits, for the opening
const ORBITS = [() => {
  const i = Math.floor(R() * 4), a = R() * TAU, r = [.62, .8, 1, 1.24][i] + (R() - .5) * (R() < .25 ? .1 : .012), t = [.5, -.3, .22, -.14][i];
  const x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, z * Math.sin(t) + x * t * .5, z * Math.cos(t), (a * 2 + i) % TAU < .5 ? 1 : 0];
}];

const VERT = `attribute vec4 a,b;attribute vec3 s;uniform float k,t,px,spin;uniform vec2 at,size,tilt;varying vec2 v;
void main(){float m=smoothstep(0.,1.,clamp(k*1.6-s.x*.6,0.,1.));vec3 p=mix(a.xyz,b.xyz,m);float w=sin(m*3.14159);
p+=w*vec3(sin(s.y*40.+t),cos(s.z*37.+t*1.1),sin(s.x*43.-t))*.42;p+=sin(t*1.3+s*60.)*.006;
float scan=exp(-pow((p.y-(mod(t*.45,3.2)-1.6))*9.,2.));
float y=mix(.45*sin(t*.35),t*.16,spin)+tilt.x,x=.16+tilt.y;p.xz=mat2(cos(y),sin(y),-sin(y),cos(y))*p.xz;p.yz=mat2(cos(x),sin(x),-sin(x),cos(x))*p.yz;
float d=3.4/(3.4-p.z);gl_Position=vec4(at+p.xy*size*d,0.,1.);gl_PointSize=px*d*(1.+scan*.9)*(.7+s.z*.6);v=vec2(mix(a.w,b.w,m),.5+.3*p.z+scan*.6);}`;
const FRAG = `precision mediump float;varying vec2 v;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;
gl_FragColor=vec4(mix(vec3(.60,.80,1.),vec3(1.,.50,.2),v.x),1.)*clamp(v.y,.2,1.)*smoothstep(.5,.25,r);}`;

export function lab(scene, gsap) {
  const el = document.getElementById('lab'), list = [...document.getElementById('offers').children];
  let u = 0, active = -1;
  scene(el, list.length * .62, p => {
    const raw = p * (list.length - 1), i = Math.min(list.length - 2, Math.floor(raw)), f = Math.min(1, Math.max(0, (raw - i - .22) / .56));
    u = i + f; const n = Math.round(u);
    if (n !== active) { active = n; list.forEach((li, j) => li.classList.toggle('on', j === n)); }
  });
  cloud(document.getElementById('field'), el, gsap, SHAPES, { count: [6000, 11000], at: () => u, size: [2, 2.5],
    place: (W, H, small) => small ? [Math.min(W * .36, H * .2), 0, .2] : [Math.min(W * .2, H * .36), .46, -.02] });
}

export function orbit(gsap) {
  const cv = document.getElementById('orbit');
  cloud(cv, cv.parentElement, gsap, ORBITS, { count: [3200, 6500], at: () => 0, size: [1.5, 1.9], spin: 1,
    place: (W, H, small) => small ? [W * .58, 0, .12] : [Math.min(W * .4, H * .72), 0, .02] });
}

function cloud(cv, el, gsap, makers, { count, at, size, place, spin = 0 }) {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return;
  const n = count[innerWidth < 760 ? 0 : 1], prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return; }
  gl.useProgram(prog);
  const upload = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const shapes = makers.map(fn => { const d = new Float32Array(n * 4); for (let i = 0; i < n; i++) d.set(fn(), i * 4); return upload(d); });
  const seeds = upload(Float32Array.from({ length: n * 3 }, R));
  const loc = Object.fromEntries(['k', 't', 'px', 'at', 'size', 'tilt', 'spin'].map(k => [k, gl.getUniformLocation(prog, k)]));
  const bind = (name, buf, size) => { const l = gl.getAttribLocation(prog, name); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); };
  bind('s', seeds, 3); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(loc.spin, spin);

  const resize = () => {
    const d = Math.min(devicePixelRatio, 2), W = cv.clientWidth, H = cv.clientHeight, small = W <= 760; if (!W) return;
    cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height);
    const [r, x, y] = place(W, H, small);
    gl.uniform2f(loc.size, r / W * 2, r / H * 2); gl.uniform2f(loc.at, x, y); gl.uniform1f(loc.px, size[small ? 0 : 1] * d * Math.max(1, Math.min(W, H) / 800));
  };
  let near = false, tx = 0, ty = 0, x = 0, y = 0;
  new ResizeObserver(resize).observe(cv);
  new IntersectionObserver(([e]) => { near = e.isIntersecting; }).observe(cv);
  el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = (e.clientX / innerWidth - .5) * .9; ty = (e.clientY / innerHeight - .5) * .5; } });
  gsap.ticker.add(t => {
    if (!near || el.style.visibility === 'hidden') return;
    x += (tx - x) * .06; y += (ty - y) * .06;
    const u = at(), i = Math.max(0, Math.min(shapes.length - 2, Math.floor(u)));
    bind('a', shapes[i], 4); bind('b', shapes[Math.min(i + 1, shapes.length - 1)], 4);
    gl.uniform1f(loc.k, u - i); gl.uniform1f(loc.t, t); gl.uniform2f(loc.tilt, x, y);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, n);
  });
}
