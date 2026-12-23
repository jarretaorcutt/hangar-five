// The practice chart as a table. After you answer, the airspace rises off the paper.
import { T, World, M, mat, box, cyl, slab, group, mesh, tween, isDark, tube } from './engine.js';
import { makeDrone } from './models.js';
const U = .02, FT = 1 / (6076 / (27 * U)) * 8; // chart pixels and feet to scene units; heights are stretched 8 times
export class ChartTable {
  constructor() {
    const dark = isDark(), w = this.w = new World({ r: 13.5, theta: 0, phi: .32, target: [0, 0, .2], minR: 5, maxR: 22, minPhi: .05, maxPhi: 1.45, fov: 42, bg: dark ? '#1a2c39' : '#d7e4ea', shadow: 9, sunPos: [-6, 12, 5] });
    w.add(slab(14, .5, 10.6, .25, mat('#8d6844', .6), 0, -.3, 0)); const f = mesh(new T.PlaneGeometry(120, 120), mat(dark ? '#22343f' : '#c3d2d9', .95), 0, -3, 0, false); f.rotation.x = -Math.PI / 2; w.add(f);
    this.tex = new T.CanvasTexture(document.createElement('canvas')); this.tex.colorSpace = T.SRGBColorSpace; this.tex.anisotropy = 8;
    const p = mesh(new T.PlaneGeometry(12.8, 9.4), new T.MeshBasicMaterial({ map: this.tex, toneMapped: false }), 0, .005, 0, false); p.rotation.x = -Math.PI / 2; p.receiveShadow = true; w.add(p); this.g = new T.Group(); w.add(this.g); this.d = makeDrone(); this.d.scale.setScalar(.12); w.add(this.d); w.onTick(dt => this.d.visible && this.d.userData.spin(dt, 30));
  }
  set(c) {
    this.c = c; this.clear(); this.d.visible = false; const cv = this.tex.image, n = this.n = (this.n || 0) + 1, im = new Image(); im.onload = () => { if (n !== this.n) return; cv.width = 1920; cv.height = 1410; cv.getContext('2d').drawImage(im, 0, 0, 1920, 1410); this.tex.dispose(); this.tex.needsUpdate = true; };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(c.svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1410" ').replace(/Saira Condensed, sans-serif/, 'Arial Narrow, Arial, sans-serif'));
    this.w.look({ r: 13.5, theta: 0, phi: .3, target: [0, 0, .2] });
  }
  clear() { this.g.clear(); this.w.clearLabels(); }
  raise() {
    const c = this.c, g = this.g; this.clear(); const X = x => (x - c.W / 2) * U, Z = z => (z - c.H / 2) * U, x = X(c.cx), z = Z(c.cy), hgt = msl => (msl - c.elev) * FT;
    const vol = (r, y0, y1, col, r0 = 0) => { const m = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .2, side: T.DoubleSide, depthWrite: false }), h = y1 - y0, q = new T.Group(); q.add(new T.Mesh(new T.CylinderGeometry(r, r, h, 72, 1, true), m)); for (const [y, o] of [[h / 2, .28], [-h / 2, .12]]) { const e = new T.Mesh(new T.RingGeometry(r0, r, 72), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false })); e.rotation.x = -Math.PI / 2; e.position.y = y; const l = new T.Mesh(new T.TorusGeometry(r, .022, 8, 90), new T.MeshBasicMaterial({ color: col })); l.rotation.x = Math.PI / 2; l.position.y = y; q.add(e, l); } q.position.set(x, y0, z); q.scale.y = .01; tween(900, k => { q.scale.y = Math.max(.01, k); q.position.y = y0 + h / 2 * k; }); g.add(q); };
    const lab = (r, y, t, cls, a = -.6) => this.w.label(new T.Vector3(x + Math.sin(a) * r, y, z + Math.cos(a) * r), t, { cls: cls + ' tiny' }); const n = v => v.toLocaleString('en-US');
    if (c.kind === 'D') { const t = hgt(c.top * 100); vol(c.R * U, 0, t, '#1d4f91'); lab(c.R * U, t, `Class D: ground up to ${n(c.top * 100)} ft`, 'sky', -2.4); }
    if (c.kind === 'C') { const t = hgt(c.cTop * 100), b = hgt(c.floor * 100); vol(c.R * U, 0, t, '#a02a6c'); vol(c.R2 * U, b, t, '#a02a6c', c.R * U); lab(c.R * U, t, `Class C core: starts at the ground`, 'red', -2.6); lab(c.R2 * U, b, `Outer ring starts at ${n(c.floor * 100)} ft`, 'red', 2.2); }
    if (c.kind === 'E') { vol(c.R * U, 0, 3.2, '#a02a6c'); lab(c.R * U, 3.2, 'Class E from the ground up', 'red', -2.4); }
    if (c.kind === 'E' || c.kind === 'D' || c.kind === 'G') { vol(c.sh * U, 700 * FT, 700 * FT + .02, '#a02a6c', c.kind === 'G' ? 0 : c.R * U); lab(c.sh * U, 700 * FT, 'Class E starts 700 ft above ground', 'red', 2.5); }
    const oh = c.oh * FT; g.add(cyl(.02, .05, oh, M.red(), X(c.ox), oh / 2, Z(c.oy), 10)); this.w.label(new T.Vector3(X(c.ox), oh, Z(c.oy)), `Tower, ${c.oh} ft tall`, { cls: 'pale tiny', dy: .15 });
    const a = c.kind === 'C' && c.where === 'ring' ? 300 : 200, dy = a * FT, dx = X(c.sx), dz = Z(c.sy); this.d.visible = true; tween(900, k => this.d.position.set(dx, .06 + dy * k, dz)); g.add(cyl(.008, .008, dy, M.red(), dx, dy / 2, dz, 6)); this.w.label(new T.Vector3(dx, dy, dz), `You, ${a} ft up`, { cls: '', dy: .32 });
    this.w.look({ r: 12.5, theta: dx > x ? .5 : -.5, phi: 1.12, target: [(dx + x) / 2 * .6, .7, .3] });
  }
}
