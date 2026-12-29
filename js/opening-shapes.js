// The shapes of the opening, made from formulas so there is nothing to download: four aircraft and an airfield, as points of light.
// An aircraft looks along +x, up is +y, and it is 2 long. Every point is 12 bytes, as js/holo.js reads them: place, normal, [hub, edge].
const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k; let s0 = 7; const rnd = () => { s0 = Math.imul(s0 ^ s0 >>> 15, s0 | 1); s0 ^= s0 + Math.imul(s0 ^ s0 >>> 7, s0 | 61); return ((s0 ^ s0 >>> 14) >>> 0) / 4294967296; };

function kit() {
  const L = [], hubs = [[0, 0, 0, 0]];
  const k = {
    L, hubs,
    line(a, b, n = [0, 1, 0], hub = 0, w = 1) { L.push({ w: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * w, edge: 1, hub, f: () => { const u = rnd(); return [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u), ...n]; } }); },
    path(P, n, hub, w) { for (let i = 1; i < P.length; i++) k.line(P[i - 1], P[i], n, hub, w); },
    ring(c, ax, r, hub = 0, w = 1) { L.push({ w: TAU * r * w, edge: 1, hub, f: () => { const a = rnd() * TAU, p = Math.cos(a), q = Math.sin(a), d = ax === 0 ? [0, p, q] : ax === 1 ? [p, 0, q] : [p, q, 0]; return [c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r, ...d]; } }); },
    hub(c, ax) { hubs.push([...c, ax]); return hubs.length - 1; },
    // a rotor: n blades with a width, round an axis
    rotor(c, ax, r, n, wide, w = 1) { const h = k.hub(c, ax); for (let i = 0; i < n; i++) { const a = i / n * TAU; for (const s of [-1, 1]) { const at = q => { const x = Math.cos(a) * q - Math.sin(a) * wide * s, y = Math.sin(a) * q + Math.cos(a) * wide * s; return ax === 0 ? [c[0], c[1] + x, c[2] + y] : ax === 1 ? [c[0] + x, c[1], c[2] + y] : [c[0] + x, c[1] + y, c[2]]; }; k.line(at(r * .08), at(r), ax === 0 ? [1, 0, 0] : ax === 1 ? [0, 1, 0] : [0, 0, 1], h, w); } } k.ring(c, ax, r, 0, .45); },
    // a body: sections [x, middle y, half height, half width], with hoops, lines along it and a skin
    body(S, { z = 0, hoops = 14, along = 8, skin = .9, w = 1 } = {}) {
      const at = (u, a) => { const x = mix(S[0][0], S[S.length - 1][0], u); let i = 1; while (i < S.length - 1 && (S[i][0] - x) * (S[1][0] - S[0][0]) < 0) i++; const p = S[i - 1], q = S[i]; let e = (x - p[0]) / (q[0] - p[0] || 1); e = Math.min(1, Math.max(0, e)); const g = e * e * (3 - 2 * e), y = mix(p[1], q[1], g), h = mix(p[2], q[2], g), b = mix(p[3], q[3], g); return [x, y + Math.sin(a) * h, z + Math.cos(a) * b, 0, Math.sin(a), Math.cos(a)]; };
      const len = Math.abs(S[S.length - 1][0] - S[0][0]), big = Math.max(...S.map(s => s[2] + s[3])) / 2;
      for (let i = 0; i <= hoops; i++) { const u = i / hoops, r = at(u, Math.PI / 2)[1] - at(u, 0)[1]; L.push({ w: TAU * Math.max(r, .004) * w * .8, edge: 1, hub: 0, f: () => at(u, rnd() * TAU) }); }
      for (let i = 0; i < along; i++) { const a = (i + .5) / along * TAU; L.push({ w: len * w, edge: 1, hub: 0, f: () => at(rnd(), a) }); }
      L.push({ w: len * TAU * big * skin * 7, edge: 0, hub: 0, f: () => at(rnd(), rnd() * TAU) }); return at;
    },
    // a wing or a fin: the front corner at the root and at the tip, [x, y, z, chord]. up: which way it is thick
    wing(r, t, { up = 1, ribs = 7, th = .1, both = true, w = 1 } = {}) {
      for (const m of both ? [1, -1] : [1]) {
        const at = (u, c, s) => { const ch = mix(r[3], t[3], u), h = th * ch * Math.sqrt(Math.max(0, c)) * (1 - c) * 2.2 * s, p = [mix(r[0], t[0], u) - c * ch, mix(r[1], t[1], u), mix(r[2], t[2], u) * m]; p[up] += h; const n = [.15 - c * .2, 0, 0]; n[up] = s; return [...p, ...n]; };
        const span = Math.hypot(r[0] - t[0], r[1] - t[1], r[2] - t[2]);
        for (const c of [0, .28, .72, 1]) L.push({ w: span * (c === 0 || c === 1 ? 1.7 : .7) * w, edge: 1, hub: 0, f: () => at(rnd(), c, 1) });
        for (let i = 0; i <= ribs; i++) { const u = i / ribs; L.push({ w: mix(r[3], t[3], u) * 2 * w * (i === ribs ? 1.4 : .8), edge: 1, hub: 0, f: () => at(u, rnd(), rnd() < .5 ? 1 : -1) }); }
        L.push({ w: span * (r[3] + t[3]) * 7 * w * .5, edge: 0, hub: 0, f: () => at(rnd(), rnd(), rnd() < .5 ? 1 : -1) });
      }
    },
    windows(at, a, b, n, up) { for (const s of [0, Math.PI]) for (let i = 0; i < n; i++) { const u = mix(a, b, i / (n - 1)), v = s ? Math.PI - up : up; L.push({ w: .05, edge: 1, hub: 0, f: () => { const p = at(u + rnd() * .006, v + (rnd() - .5) * .3); p[4] *= 1.004; return p; } }); } }
  }; return k;
}

function turboprop() {
  const k = kit(), at = k.body([[1, -.03, .004, .004], [.93, -.02, .055, .05], [.78, 0, .098, .096], [.5, 0, .105, .105], [-.42, 0, .105, .105], [-.8, .045, .055, .05], [-1, .075, .012, .012]], { hoops: 20, along: 10 }); k.windows(at, .17, .66, 17, .3);
  k.wing([.2, .1, .02, .2], [.14, .13, 1, .11], { ribs: 11 }); k.wing([-.72, .08, 0, .27], [-.93, .38, 0, .15], { up: 2, both: false, ribs: 5 }); k.wing([-.9, .385, 0, .14], [-.95, .39, .3, .08], { ribs: 4 });
  for (const s of [-1, 1]) { k.body([[.36, .065, .02, .02], [.3, .065, .045, .042], [.1, .06, .055, .05], [-.12, .07, .012, .012]], { z: .33 * s, hoops: 6, along: 6 }); k.rotor([.37, .065, .33 * s], 0, .19, 6, .012, 1.5); }
  for (const s of [-1, 1]) k.line([.12, -.1, .05 * s], [.1, -.13, .12 * s]); return k;
}
function airliner() {
  const k = kit(), at = k.body([[1, -.03, .004, .004], [.95, -.02, .05, .048], [.82, 0, .092, .09], [.6, 0, .1, .1], [-.45, 0, .1, .1], [-.8, .04, .055, .05], [-1, .07, .012, .012]], { hoops: 24, along: 10 }); k.windows(at, .13, .72, 30, .2);
  k.wing([.3, -.05, .05, .4], [-.26, .04, .92, .08], { ribs: 12 }); k.wing([-.26, .04, .92, .08], [-.35, .14, .96, .04], { ribs: 2, up: 2 }); k.wing([-.66, .07, 0, .3], [-.94, .42, 0, .12], { up: 2, both: false, ribs: 6 }); k.wing([-.76, .05, .03, .2], [-.96, .08, .36, .08], { ribs: 5 });
  for (const s of [-1, 1]) { k.body([[.36, -.135, .062, .062], [.3, -.135, .07, .07], [.16, -.13, .062, .062], [.02, -.12, .03, .03]], { z: .33 * s, hoops: 7, along: 8 }); k.rotor([.35, -.135, .33 * s], 0, .058, 12, .004, 1.6); k.path([[.2, -.07, .33 * s], [.1, -.04, .33 * s]]); } return k;
}
function helicopter() {
  const k = kit(); k.body([[.78, -.14, .01, .01], [.7, -.12, .1, .09], [.48, -.04, .19, .15], [.12, -.01, .2, .16], [-.12, .02, .13, .11], [-.3, .05, .06, .05], [-.95, .1, .025, .022]], { hoops: 22, along: 10 });
  k.body([[.3, .2, .02, .03], [.18, .22, .06, .08], [-.1, .2, .05, .07], [-.24, .14, .02, .03]], { hoops: 6, along: 6 }); k.line([.08, .25, 0], [.08, .37, 0], [1, 0, 0], 0, 3); k.rotor([.08, .37, 0], 1, .98, 4, .018, 1.7); k.ring([.08, .37, 0], 1, .05);
  k.wing([-.84, .1, 0, .16], [-1, .36, 0, .1], { up: 2, both: false, ribs: 4 }); k.wing([-.62, .08, .02, .12], [-.65, .08, .2, .09], { ribs: 3 }); k.rotor([-.98, .27, .05], 2, .17, 4, .01, 1.4);
  for (const s of [-1, 1]) { k.path([[.62, -.33, .2 * s], [.52, -.37, .2 * s], [-.22, -.37, .2 * s]], [0, -1, 0], 0, 2); for (const x of [.36, -.04]) k.line([x, -.18, .1 * s], [x, -.37, .2 * s], [0, 0, s], 0, 1.6); k.path([[.72, -.08, .06 * s], [.52, .1, .1 * s], [.3, .13, .13 * s], [.3, -.12, .16 * s], [.6, -.17, .12 * s], [.72, -.08, .06 * s]], [.4, .3, s], 0, 1.5); } return k;
}
function quad() {
  const k = kit(); k.body([[.3, 0, .02, .05], [.24, .01, .07, .13], [-.24, .01, .07, .13], [-.32, 0, .02, .06]], { hoops: 9, along: 10 });
  for (const y of [.09, .13]) k.path([[.2, y, .08], [.2, y, -.08], [-.2, y, -.08], [-.2, y, .08], [.2, y, .08]], [0, 1, 0], 0, 1.4);
  for (const a of [1, -1]) for (const b of [1, -1]) { const x = .6 * a, z = .6 * b; for (const o of [-.02, .02]) for (const y of [0, .035]) k.line([.14 * a, y, .08 * b + o * a * b], [x, y + .02, z + o * a * b], [0, 1, 0], 0, 1.3); for (const y of [-.03, .03, .08]) k.ring([x, y, z], 1, .06, 0, 1.2); k.line([x, .08, z], [x, .13, z], [1, 0, 0], 0, 3); k.rotor([x, .13, z], 1, .38, 3, .02, 1.5); k.path([[.18 * a, -.04, .1 * b], [.24 * a, -.3, .24 * b]], [0, 0, b], 0, 2); }
  for (const b of [1, -1]) k.line([.36, -.3, .24 * b], [-.36, -.3, .24 * b], [0, -1, 0], 0, 2); k.body([[.3, -.13, .02, .02], [.27, -.13, .055, .055], [.17, -.13, .055, .055], [.15, -.13, .03, .03]], { hoops: 5, along: 6 }); k.ring([.3, -.13, 0], 0, .035, 0, 2); return k;
}

/** n points of one shape. Points that are near each other stay together in groups of `group`, so a group can become one drone. */
function sample(k, n, group, put, at) {
  const E = k.L.filter(p => p.edge), F = k.L.filter(p => !p.edge), P = []; for (const [Q, m] of [[E, Math.round(n * .7)], [F, n - Math.round(n * .7)]]) { const all = Q.reduce((a, p) => a + p.w, 0); let sum = 0, done = 0; for (const p of Q) { sum += p.w; for (const to = Math.round(sum / all * m); done < to; done++) P.push([...p.f(), p.hub, p.edge]); } }
  P.sort((a, b) => b[0] - a[0]); const slice = group * 20, mid = []; for (let i = 0; i < n; i += slice) { const S = P.slice(i, i + slice).sort((a, b) => Math.atan2(a[1], a[2]) - Math.atan2(b[1], b[2])); S.forEach((p, j) => { put(at + i + j, p); }); for (let g = 0; g < S.length; g += group) { const c = S.slice(g, g + group), m = [0, 0, 0]; for (const p of c) for (const q of [0, 1, 2]) m[q] += p[q] / c.length; mid.push(m); } } return mid;
}
export function fleet(n, group) {
  return [turboprop, airliner, helicopter, quad].map(make => {
    const k = make(), buf = new ArrayBuffer(n * 12), D = new DataView(buf);
    const mid = sample(k, n, group, (i, p) => { const o = i * 12, l = Math.hypot(p[3], p[4], p[5]) || 1; for (const q of [0, 1, 2]) { D.setInt16(o + q * 2, Math.max(-1, Math.min(1, p[q] / 1.05)) * 32767, true); D.setInt8(o + 6 + q, p[3 + q] / l * 127); } D.setUint8(o + 9, p[6]); D.setUint8(o + 10, p[7]); }, 0);
    const hubs = new Float32Array(32); k.hubs.forEach((h, i) => hubs.set([h[0] / 1.05, h[1] / 1.05, h[2] / 1.05, h[3]], i * 4)); return { buf, hubs, mid: mid.map(m => m.map(v => v / 1.05)) };
  });
}

/** The airfield, 48 long, and it repeats: x, y, z and how bright. A brightness over 2 is a lamp. */
export const LONG = 48;
export function airfield(n) {
  const L = [], line = (a, b, w = 1, g = .5) => L.push([Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * w, () => { const u = rnd(); return [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u), g]; }]), H = LONG / 2, lamps = [];
  const box = (x, z, l, d, h, g = .55) => { for (const y of [0, h]) { line([x, y, z], [x + l, y, z], 1.6, g); line([x, y, z - d], [x + l, y, z - d], 1, g * .6); line([x, y, z], [x, y, z - d], 1.2, g * .8); line([x + l, y, z], [x + l, y, z - d], 1.2, g * .8); } for (const [a, b] of [[0, 0], [l, 0], [0, -d], [l, -d]]) line([x + a, 0, z + b], [x + a, h, z + b], 1.6, g); };
  // the runway: edges, middle line, numbers at the end, the marks where wheels touch
  for (const z of [-1.7, 1.7]) line([-H, 0, z], [H, 0, z], 3, .8); for (let x = -H; x < H; x += 2) line([x, 0, 0], [x + 1.1, 0, 0], 4, .9); for (let i = -5; i <= 5; i++) if (i) line([-H + 3, 0, i * .27], [-H + 5.4, 0, i * .27], 4, .9); for (const s of [-1, 1]) for (const z of [.6, .8, 1]) line([-H + 9, 0, z * s], [-H + 10.4, 0, z * s], 4, .9);
  for (let x = -H; x < H; x += 1.5) for (const z of [-1.95, 1.95]) lamps.push([x, .05, z, 3]); for (let x = -H; x < H; x += 1.5) lamps.push([x, .04, -5.2, 2.4], [x + .75, .04, -4.2, 2.4]);
  // the taxiway and its turns, the hangars with round roofs, the tower
  for (const z of [-4.2, -5.2]) line([-H, 0, z], [H, 0, z], 1.4, .45); for (const x of [-15, 3, 17]) for (const d of [0, 1.2]) line([x + d, 0, -1.7], [x + d - 1.5, 0, -4.2], 1.6, .5);
  for (const [x, l] of [[-19, 4.4], [-13.5, 4.4], [-1, 5.4], [6, 4.4], [12, 4.4]]) { const z = -7.4, d = 3.4, h = 1.1, r = l / 2; box(x, z, l, d, h); for (let q = 0; q <= 6; q++) L.push([Math.PI * r * (q ? .8 : 2), () => { const a = rnd() * Math.PI; return [x + r - Math.cos(a) * r, h + Math.sin(a) * r * .42, z - q / 6 * d, q ? .35 : .75]; }]); for (let q = 1; q < 6; q++) line([x + l * q / 6, 0, z], [x + l * q / 6, h, z], .9, .4); lamps.push([x + r, h + r * .42 + .1, z, 3]); }
  { const x = -6, z = -7.6; for (const [a, b] of [[-.35, -.35], [.35, -.35], [-.35, .35], [.35, .35]]) line([x + a, 0, z + b], [x + a * .7, 3.1, z + b * .7], 2.4, .7); for (let y = .5; y < 3; y += .5) box(x - .3, z + .3, .6, .6, y, .35); for (const [y, r] of [[3.1, .5], [3.3, .72], [3.85, .86], [3.95, .5]]) L.push([TAU * r * 2, () => { const a = rnd() * TAU; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r, .8]; }]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line([x + Math.cos(a) * .72, 3.3, z + Math.sin(a) * .72], [x + Math.cos(a) * .86, 3.85, z + Math.sin(a) * .86], 1.6, .7); } line([x, 3.95, z], [x, 4.8, z], 1.5, .7); lamps.push([x, 4.85, z, 4]); }
  // the wind sock
  line([10, 0, -3], [10, 1, -3], 2, .7); for (let i = 0; i < 5; i++) L.push([1, () => { const a = rnd() * TAU, r = .15 - i * .02; return [9.95 - i * .16, .95 - i * .03 + Math.sin(a) * r, -3 + Math.cos(a) * r, .8]; }]);
  // grass: a net of lines, and hills far away that fit together where the field repeats
  for (let z = 3; z < 10; z += 1) line([-H, 0, z], [H, 0, z], .5, .22); for (let x = -H; x < H; x += 1.5) { line([x, 0, 2.2], [x, 0, 10], .5, .2); line([x, 0, -11.5], [x, 0, -16], .4, .14); }
  for (let q = 0; q < 5; q++) L.push([LONG * 1.1, () => { const x = (rnd() - .5) * LONG, a = x / LONG * TAU; return [x, .1 + Math.max(0, 1.5 + Math.sin(a * 2 + 1) * .9 + Math.sin(a * 5) * .5 + Math.sin(a * 11 + 2) * .2) * (1 - q * .17), -17 + q * .5, .5 - q * .07]; }]);
  const out = new Float32Array(n * 4); lamps.forEach((l, i) => out.set(l, i * 4)); let i = lamps.length; const all = L.reduce((a, l) => a + l[0], 0), m = n - i; let sum = 0, done = 0; for (const [w, f] of L) { sum += w; for (const to = Math.round(sum / all * m); done < to; done++) out.set(f(), i++ * 4); } return { data: out, lamps: lamps.length };
}

// js/opening.js starts this file as a worker, so the page never waits for it
if (typeof WorkerGlobalScope !== 'undefined') self.onmessage = ({ data: { n, group, field } }) => { const f = fleet(n, group), a = airfield(field); postMessage({ f, a }, [...f.map(m => m.buf), a.data.buffer]); };
