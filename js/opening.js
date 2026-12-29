// The opening of the front page. Drones work over an airfield, an aircraft comes in from the left, breaks into a swarm
// that crosses the sky and becomes the next aircraft on the other side, each time by another way, and the last swarm spells the name. js/opening-shapes.js makes the shapes.
import { program, attach } from './holo.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
const GROUP = 64, EYE = 2.7, FAR = 10, NAME = 8;           // points in a drone; the height of the eye; how far the aircraft is; how far the name is
const TURN = [2.9, 7.6, 12.3], MORPH = 3.9, BREAK = 17.1, SWARM = 5.2, SHOW = BREAK + 2.7; export const END = BREAK + SWARM + .2;   // seconds

const HEAD = `#version 300 es
precision highp float;precision highp int;uniform vec4 cam;uniform vec2 px,look;uniform float T,t,sz;out vec4 v;
float h(float x){return fract(sin(x*12.9898)*43758.5453);}
vec3 yaw(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);}
vec3 roll(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);}
vec3 pitch(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
float see(vec3 p){float d=max(${FAR}.-p.z,.35);vec2 q=cam.xy+vec2(p.x-look.x,-(p.y-${EYE}-look.y))*cam.z/d;gl_Position=vec4(q.x*px.x-1.,1.-q.y*px.y,0.,1.);return ${FAR}./d;}
`;
const FIELD = HEAD + `in vec4 p;uniform float run,gain,head;
void main(){vec3 q=p.xyz;q.x=mod(q.x-run+24.,48.)-24.;float d=length(q.xz-vec2(0.,1.)),w=clamp(T*2.-d*.075,0.,1.),far=smoothstep(24.,15.,abs(q.x));
q.y+=(1.-w)*(h(p.x*3.1+p.z)-.3)*2.4;q=yaw(q,head);float k=see(q),lamp=step(2.,p.w),pulse=exp(-pow((d-mod(T*5.5,30.))*.9,2.));
float a=(lamp>.5?.8+.2*sin(t*3.+p.x):p.w*1.05)*w*far*gain*(1.+pulse*1.5)*smoothstep(9.6,6.,q.z);
vec3 c=lamp>.5?(p.w>2.9?vec3(1.,.93,.8):vec3(.45,.75,1.)):mix(vec3(.55,.8,.95),vec3(.8,.95,1.),pulse);gl_PointSize=min(sz*k*(lamp>.5?4.2:1.),sz*8.)*(1.+pulse*.4);v=vec4(c,a);}`;
const CLOUD = HEAD + `in vec3 pA,nA,pB,nB;in vec2 iA,iB;uniform highp sampler2D D;uniform vec4 HA[8],HB[8],mouse;uniform vec3 posA,posB,att;uniform float way,size,mx,br,ra,rb,step_,own,glow,small,letter,scan;
vec3 spin(vec3 p,vec4 H,float i){if(i<.5)return p;float a=t*(H.w>.5&&H.w<1.5?9.:13.),s=sin(a),c=cos(a);p-=H.xyz;p=H.w<.5?vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c):H.w<1.5?vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s):vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);return p+H.xyz;}
vec3 fly(vec3 p){return yaw(pitch(roll(p,att.x),att.y),att.z);}
// one point of a small drone: four rotors, the arms and the body
vec3 drone(int j,float r){float J=float(j);if(j<40){int q=j/10;float a=(float(j%10)/10.)*6.28318+t*7.;return vec3((q&1)==0?.62:-.62,.1,(q&2)==0?.62:-.62)+vec3(cos(a),0.,sin(a))*.38;}if(j<52){int q=(j-40)&3;float f=float((j-40)/4+1)*.25;return vec3((q&1)==0?.62:-.62,.02,(q&2)==0?.62:-.62)*f;}float a=(J-52.)/12.*6.28318;return vec3(cos(a)*.26,mod(J,2.)*.14-.05,sin(a)*.17);}
vec3 round_(float r,float q,float T_){float a=r*6.28318+T_*(.16+.2*q)*(q>.5?1.:-1.);return vec3(cos(a)*(4.+7.*q)+1.5,1.+3.6*h(r*17.)+.18*sin(T_*1.3+r*40.),sin(a)*(3.+3.*q)-2.5);}
void main(){int id=gl_VertexID*int(step_),d=id/${GROUP},j=id-d*${GROUP};float k=h(float(id%7919)+.5),r=h(float(d)*1.37+.21),q=h(float(d)*2.11+.7);vec4 aim=texelFetch(D,ivec2(d,0),0),from=texelFetch(D,ivec2(d,4),0);bool mine=float(d)<own;
vec3 P,N;float edge=1.,w=0.;vec3 at=drone(j,r),n=normalize(at+vec3(0.,.35,0.));
float u=clamp(br*1.42-r*.42,0.,1.),e=u*u*u*(u*(u*6.-15.)+10.),land=smoothstep(.74,1.,u);
vec3 p0=mine?fly(from.xyz)*size+posB:round_(r,q,min(T,${BREAK})+br*2.),p1=mine?vec3(mix(-3.,9.,h(r*91.)),-5.2+2.*q,mix(-5.,4.5,h(r*37.))):p0+vec3(0.,-4.*q,2.),p2=vec3(mix(6.,-13.,h(r*53.)),mix(-1.,9.5,h(r*71.)),mix(1.5,6.4,q)),p3=aim.xyz;
if(aim.w<.5){float a=r*6.28318+t*(.22+.1*q);p3=aim.xyz+vec3(cos(a)*3.4,sin(a*2.)*.5,sin(a)*1.3);}else p3+=vec3(sin(t*1.1+r*50.),sin(t*1.6+r*90.),0.)*.012;
float m=1.-e;vec3 c=m*m*m*p0+3.*m*m*e*p1+3.*m*e*e*p2+e*e*e*p3,V=3.*m*m*(p1-p0)+6.*m*e*(p2-p1)+3.*e*e*(p3-p2);V*=1.-land;
c.y=max(c.y,.22+.25*q+.05*sin(t*5.+r*30.)-land*14.);if(!mine)c.y*=clamp(T*.8-r*.5,0.,1.);
if(aim.w>.5&&land>0.){vec2 g=c.xy-mouse.xy;float l=length(g);c+=vec3(g/(l+.01),1.4)*mouse.z*smoothstep(mouse.w,0.,l)*land;}
// between two aircraft: the swarm lets go of one, crosses the sky and takes its place in the next. way 0 dives over the runway, 1 climbs and rains down, 2 winds past the viewer
float mv=0.,tg=0.;if(mine&&mx<1.){float o=float(d)/own;o=way<.5?o:way<1.5?1.-o:abs(o-.5)*2.;tg=clamp(mx*1.55-mix(o,r,.5)*.55,0.,1.);mv=smoothstep(0.,.2,tg)*(1.-smoothstep(.76,1.,tg));
float g=tg*tg*tg*(tg*(tg*6.-15.)+10.),l=1.-g,up=sin(3.14159*g),a1=h(r*91.),a2=h(r*37.),a3=h(r*53.),a4=h(r*71.);vec3 a=fly(texelFetch(D,ivec2(d,int(ra)),0).xyz)*size+posA,b=fly(texelFetch(D,ivec2(d,int(rb)),0).xyz)*size+posB,m1,m2;
if(way<.5){m1=vec3(mix(-9.,1.,a1),-5.2+2.*q,mix(-4.,4.5,a2));m2=vec3(mix(-3.,12.,a3),mix(-1.,8.5,a4),mix(1.,6.2,q));}
else if(way<1.5){m1=vec3(mix(-1.,8.,a1),mix(4.5,10.,a2),mix(-7.,3.,q));m2=vec3(mix(-9.,1.,a3),mix(2.5,9.,a4),mix(-4.,4.5,q));}
else{m1=vec3(mix(-10.,-2.,a1),mix(-1.,7.,a2),mix(1.,5.6,q));m2=vec3(mix(-2.,9.,a3),mix(-1.,7.,a4),mix(1.,5.6,q));}
c=l*l*l*a+3.*l*l*g*m1+3.*l*g*g*m2+g*g*g*b;V=3.*l*l*(m1-a)+6.*l*g*(m2-m1)+3.*g*g*(b-m2);
if(way>1.5){float z=g*9.+r*6.28318;c+=vec3(0.,cos(z),sin(z))*up*(1.2+1.3*q);}
c+=up*vec3(sin(t*1.3+r*50.),sin(t*1.7+r*90.),cos(t*1.1+r*70.))*.16;V*=1.-smoothstep(.7,1.,tg);c.y=max(c.y,(.25+.3*q)*mv);}
float s=mix(mix(small*(.8+.5*q),small*(1.+.6*h(r*83.)),mv),letter*(aim.w<.5?1.25:1.),land);float lean=clamp(length(V.xz)*.05,0.,.7)*(1.-land),dir=atan(V.z,V.x);
vec3 l=at*s;l=yaw(pitch(yaw(l,-dir),-lean),dir);n=yaw(pitch(yaw(n,-dir),-lean),dir);float up=mix(.5,.95+.18*sin(t*.9+r*40.),land),ss=sin(up),cc=cos(up);l=vec3(l.x,l.y*cc-l.z*ss,l.y*ss+l.z*cc);n=vec3(n.x,n.y*cc-n.z*ss,n.y*ss+n.z*cc);
P=c+l;N=n;float y=0.;
if(mine&&u<.2){bool nx=mx>=1.||tg>.5;vec3 pos=nx?posB:posA;vec3 o=nx?spin(pB,HB[int(iB.x)],iB.x):spin(pA,HA[int(iA.x)],iA.x),nn=nx?nB:nA;y=o.y;edge=nx?iB.y:iA.y;
float z=smoothstep(0.,.2,u);vec3 F=fly(o)*size+pos;F+=(F-pos)*z*.5;float zz=max(z,mv);P=mix(F,P,zz);N=normalize(mix(fly(nn),n,zz)+1e-4);edge=mix(edge,1.,zz);w=sin(3.14159*zz)*.4;}
float K=see(P),fr=1.-abs(N.z),bk=smoothstep(-.5,.2,N.z);vec3 sp=.5+.5*cos(6.28318*(N.x*.5+N.y*.7+P.y*.12+P.x*.05+t*.04+r*max(step(.001,br),mv)*.35+vec3(0.,.33,.67)));
float up2=mine?max(smoothstep(0.,.2,u),mv):1.;float sx=mx>=1.||tg>.5?posB.x:posA.x;vec3 col=mix(vec3(.80,.90,.97),sp*1.2,mix(.12+.5*fr*fr,.42,up2));float sw=mine?exp(-pow((P.x-sx-scan)*3.,2.))*(1.-up2):0.;col=mix(col,vec3(1.),sw*.8);
float al=mix(edge>.5?.74:.07+.22*fr*fr,.8,up2)*mix(mix(.35,1.,bk),1.,up2)*(1.-.4*w)+sw*.3;if(!mine)al*=smoothstep(0.,.5,T-r*.5);al*=1.+mv*.25;al*=clamp(.35+K*.62,.3,1.15)*smoothstep(9.9,7.8,P.z);
gl_PointSize=clamp(sz*K*mix(1.,.95,up2),1.,sz*3.4);if(glow>0.){al=glow*clamp(K,.5,1.3);gl_PointSize=min(sz*K,sz*2.);}v=vec4(col,al*(1.-.22*land));}`;
const DOT = `#version 300 es
precision highp float;in vec4 v;out vec4 o;uniform float soft;void main(){float l=length(gl_PointCoord-.5),a=soft>0.?pow(max(0.,1.-l*2.),2.):smoothstep(.5,.16,l);o=vec4(v.rgb,v.a*a);}`;

/** Where the drones go to write the words in el: places in pixels from the top left of the page, spread evenly along the middle of every stroke. */
function letters(el, most) {
  const S = getComputedStyle(el), spots = [], k = 1.5; let wide = 0;
  for (const s of el.children) {
    const r = s.getBoundingClientRect(), w = Math.ceil(r.width * k), h = Math.ceil(r.height * k), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
    if (!w) continue; g.font = `${parseFloat(S.fontSize) * k}px ${S.fontFamily}`; g.letterSpacing = `${(parseFloat(S.letterSpacing) || 0) * k}px`; g.textBaseline = 'alphabetic'; const m = g.measureText('H'); g.fillText(s.textContent.toUpperCase(), 0, (h + m.actualBoundingBoxAscent) / 2);
    // how deep a pixel lies in its stroke: the middle of the stroke comes first
    const d = g.getImageData(0, 0, w, h).data, deep = new Float32Array(w * h); for (let i = 0; i < deep.length; i++) deep[i] = d[i * 4 + 3] > 127 ? 99 : 0;
    for (let y = 1; y < h; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (deep[i]) deep[i] = Math.min(deep[i], deep[i - 1] + 1, deep[i - w] + 1, deep[i - w - 1] + 1.4, deep[i - w + 1] + 1.4); }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; if (deep[i]) { deep[i] = Math.min(deep[i], deep[i + 1] + 1, deep[i + w] + 1, deep[i + w + 1] + 1.4, deep[i + w - 1] + 1.4); wide = Math.max(wide, deep[i]); } }
    for (let i = 0; i < deep.length; i++) if (deep[i] && [1, w, w + 1, w - 1].every(q => deep[i] >= Math.max(deep[i - q] || 0, deep[i + q] || 0) - .25 || deep[i] >= wide * .8)) spots.push([r.left + (i % w) / k, r.top + scrollY + Math.floor(i / w) / k, deep[i]]);
  }
  const mid = spots.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let lo = 2, hi = 60, best = [], gap = 9;
  for (let n = 0; n < 9; n++) { const r = (lo + hi) / 2, cell = new Map(), out = [], q = (x, y) => x * 5000 + y; for (const s of mid) { const X = Math.floor(s[0] / r), Y = Math.floor(s[1] / r); let ok = true; for (let i = -1; i < 2 && ok; i++) for (let j = -1; j < 2; j++) { const o = cell.get(q(X + i, Y + j)); if (o && o.some(e => (e[0] - s[0]) ** 2 + (e[1] - s[1]) ** 2 < r * r)) { ok = false; break; } } if (ok) { const key = q(X, Y); cell.has(key) ? cell.get(key).push(s) : cell.set(key, [s]); out.push(s); if (out.length > most) break; } } if (out.length > most) lo = r; else { hi = r; best = out; gap = r; } }
  return { best, gap };
}

/** Makes the opening. draw(...) draws one picture of it and gives how much of the hologram beside the name shows, from 0 to 1. */
export function opening(gl, hero, sign) {
  const little = innerWidth < 761, OWN = little ? 300 : 440, MORE = little ? 60 : 110, ALL = OWN + MORE, N = OWN * GROUP, field = little ? 20000 : 46000;
  const F = program(gl, FIELD, DOT), C = program(gl, CLOUD, DOT), fp = gl.getAttribLocation(F.p, 'p'); let S = null, T = 0, run = 0, key = '', name = null, over = false, push = 0, page = null, at = [0, 0];
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }, tex = gl.createTexture(), D = new Float32Array(ALL * 20);
  const w = new Worker(new URL('./opening-shapes.js', import.meta.url), { type: 'module' }), fail = () => { over = true; api.failed = true; document.documentElement.classList.remove('air'); };
  w.onmessage = ({ data }) => { w.terminate(); if (gl.isContextLost()) return; const pad = new Uint8Array(ALL * GROUP * 12); S = { m: data.f.map(m => { const all = pad.slice(); all.set(new Uint8Array(m.buf)); return { b: buf(all), hubs: m.hubs, mid: m.mid }; }), field: buf(data.a.data) }; S.m.forEach((m, k) => m.mid.forEach((p, i) => D.set(p, (ALL * (k + 1) + i) * 4))); key = ''; api.ready?.(); };
  w.onerror = fail; w.postMessage({ n: N, group: GROUP, field });
  const cam = (W, H) => { const r = hero.querySelector('.stage').getBoundingClientRect(), h = hero.getBoundingClientRect(); return little ? { x: W * .5, y: r.top + r.height * .5, f: Math.max(W * 1.02, 380), top: h.top } : { x: W * .64, y: h.top + h.height * .5, f: Math.min(h.height * 1.12, W * .62), top: h.top }; };
  // the words to write, again when the page changes its size
  function aim(W, H) {
    const c = cam(W, H), k = `${W} ${H} ${sign.offsetWidth} ${sign.offsetHeight} ${c.f.toFixed()}`; if (k === key) return; key = k; const a = letters(sign, ALL - (little ? 10 : 18)), b = sign.getBoundingClientRect(), to = (x, y) => [(x - c.x) * NAME / c.f, EYE - (y - scrollY - c.y) * NAME / c.f, FAR - NAME];
    // neighbours in the word come from everywhere in the swarm
    const L = a.best.map(s => [to(s[0], s[1]), Math.random()]).sort((p, q) => p[1] - q[1]), mid = to(b.left + b.width / 2, b.top + scrollY + b.height / 2); for (let i = 0; i < ALL; i++) { const j = (i * 7 + 3) % ALL, l = L[i]?.[0]; D.set(l ? [...l, 1] : [...mid, 0], j * 4); }
    page = a.best; name = api.name = { gap: a.gap * NAME / c.f, spots: a.best.length }; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, ALL, 5, 0, gl.RGBA, gl.FLOAT, D); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
  }
  const api = {
    get T() { return T; }, set T(v) { T = v; }, again() { T = 0; run = 0; }, failed: false,
    /** The drones that write the name, in pixels of the page, once they are there. knock: something flew into them. */
    spots: () => T > END && !api.failed ? page : null, knock(x, y, k) { at = [x, y]; push = Math.max(push, .3 * k); },
    // how much of the opening is on the screen: the lines behind the page make room for it
    near: () => clamp(hero.getBoundingClientRect().bottom / innerHeight, 0, 1),
    draw({ W, H, D: dpr, P, t, dt }) {
      if (api.failed) return 1; if (!S) return 0; const box = hero.getBoundingClientRect(); if (box.bottom <= 0) { if (box.height) { T = Math.max(T, END); hero.classList.add('flown'); } return 1; }
      aim(W, H); T += dt; const c = cam(W, H), into = 1 - Math.pow(1 - clamp(T / 3.3, 0, 1), 3), br = clamp((T - BREAK) / SWARM, 0, 1), calm = 1 - ease((T - BREAK + .8) / 2.6); run += dt * (2.2 + 6.5 * calm);
      let i = 0; while (i < 3 && T > TURN[i]) i++; const A = S.m[Math.max(0, i - 1)], B = S.m[i], mx = i ? clamp((T - TURN[i - 1]) / MORPH, 0, 1) : 1, size = 3.5 * (little ? 1 : 1.05), sx = Math.sin(T * .9), view = [(P.lx - .5) * .7, (P.ly - .5) * -.3], head = .3;
      const lean = [.42, .42, .16, .62], bank = mix(lean[Math.max(0, i - 1)], lean[i], ease(mx)); const common = G => { gl.useProgram(G.p); gl.uniform4f(G.u.cam, c.x, c.y, c.f, 0); gl.uniform2f(G.u.px, 2 / W, 2 / H); gl.uniform2f(G.u.look, ...view); gl.uniform1f(G.u.T, T); gl.uniform1f(G.u.t, t); }; gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); for (let q = 0; q < 8; q++) gl.disableVertexAttribArray(q);
      const stay = 1 - ease((T - BREAK - 2.6) / 2.4) * .8; common(F); gl.bindBuffer(gl.ARRAY_BUFFER, S.field); gl.enableVertexAttribArray(fp); gl.vertexAttribPointer(fp, 4, gl.FLOAT, false, 0, 0); gl.uniform1f(F.u.run, run % 48); gl.uniform1f(F.u.head, head); gl.uniform1f(F.u.gain, stay); gl.uniform1f(F.u.soft, 0); gl.uniform1f(F.u.sz, (little ? 1.1 : 1.7) * dpr); gl.drawArrays(gl.POINTS, 0, field); gl.disableVertexAttribArray(fp);
      common(C); const u = C.u; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u.D, 0); gl.uniform4fv(u.HA, A.hubs); gl.uniform4fv(u.HB, B.hubs);
      // they take turns: left, right, left, right, and then the name on the left
      const side = k => { const right = k % 2, x = little ? (right ? .7 : -.7) : ((right ? .72 : .3) * W - c.x) * FAR / c.f; return [x + sx * .18, (little ? 3.5 : right ? 3.5 : 4.35) + Math.sin(T * 1.3 + k) * .1, 0]; }, pa = side(Math.max(0, i - 1)), pb = side(i);
      const face = k => little || k % 2 ? .5 : .02, turn = mix(face(Math.max(0, i - 1)), face(i), ease(mx)); if (i < 2) { const p = i ? pa : pb; p[0] = mix(-19, p[0], into); p[1] = mix(7.4, p[1], into); p[2] = mix(6.2, 0, into); } gl.uniform3f(u.posA, ...pa); gl.uniform3f(u.posB, ...pb); gl.uniform1f(u.way, i - 1); gl.uniform3f(u.att, mix(-.75, bank, into) + Math.sin(T * .8) * .16, mix(-.12, .06, into) + Math.sin(T * 1.1) * .03, mix(-.25, turn, into) + Math.sin(T * .55) * .18);
      push *= Math.exp(-dt * 7); const hit = [(at[0] - c.x) * NAME / c.f + view[0], EYE - (at[1] - c.y) * NAME / c.f + view[1]];
      gl.uniform4f(u.mouse, hit[0], hit[1], push, .5); gl.uniform1f(u.ra, Math.max(0, i - 1) + 1); gl.uniform1f(u.rb, i + 1); gl.uniform1f(u.size, size); gl.uniform1f(u.mx, mx); gl.uniform1f(u.br, br); gl.uniform1f(u.own, OWN); gl.uniform1f(u.small, little ? .17 : .21); gl.uniform1f(u.letter, name.gap * .62); gl.uniform1f(u.scan, ((T * 2.6) % 9) - 4.5);
      const pass = (step, glow, sz) => { attach(gl, C, A.b, 'A', step); attach(gl, C, B.b, 'B', step); gl.uniform1f(u.step_, step); gl.uniform1f(u.glow, glow); gl.uniform1f(u.soft, glow); gl.uniform1f(u.sz, sz * dpr); gl.drawArrays(gl.POINTS, 0, ALL * GROUP / step); };
      pass(1, 0, little ? 1.05 : 1.75); pass(16, little ? .035 : .05, little ? 13 : 26); hero.classList.toggle('flown', T > SHOW); return ease((T - SHOW) / 1.6);
    }
  };
  return api;
}
