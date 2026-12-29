// The look of the flight: a low sun, haze that takes the color of the sky behind it, soft contact shadows, glow and sun rays.
// The scene is drawn once into a picture with its depth. Everything else happens on that picture, so it costs the same for one bush and for ten thousand.
// Designed by Jarret A. Orcutt, instructional designer.
import { T } from './engine.js';
export const SUN = new T.Vector3(-.70, .33, -.63).normalize(), SUNLIGHT = '#ffd0a0';

/** One sky for the dome, the haze, the water and the reflections. d is a direction, S the sun, murk 0 (clear) to 1 (mist). */
export const SKY = `uniform vec3 S;uniform float murk;
vec3 air(vec3 d){float h=max(d.y,0.),s=max(dot(d,S),0.),w=dot(normalize(d.xz+1e-4),normalize(S.xz))*.5+.5;
vec3 low=mix(vec3(.50,.43,.52),vec3(1.05,.60,.30),w*w),mid=mix(vec3(.30,.41,.62),vec3(.62,.55,.52),w*w*.8),top=vec3(.075,.17,.40);
vec3 c=mix(low,mid,smoothstep(0.,.20,h));c=mix(c,top,smoothstep(.08,.72,h));
c+=vec3(1.,.55,.24)*(pow(s,6.)*.32+pow(s,40.)*.7)+vec3(1.,.8,.55)*pow(s,400.)*1.6;return mix(c,vec3(.60,.62,.65)*(.75+.25*h),murk);}`;
const HASH = `float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}`;
const FULL = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));

/** The dome, with thin high cloud on it. */
export function makeSky(u) {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `${SKY}${HASH}uniform float t;varying vec3 d;void main(){vec3 q=normalize(d);vec3 c=air(q);float s=max(dot(q,S),0.);
if(q.y>.01){vec2 p=q.xz/(q.y+.10);p.x+=t*.004;float w=fb(p*vec2(.55,1.5)+fb(p*.8)*1.3),k=smoothstep(.50,.86,w)*smoothstep(.02,.20,q.y)*(1.-murk);vec3 lit=mix(vec3(.66,.60,.70),vec3(1.5,.92,.62),pow(s,1.6)*.8+.2);c=mix(c,lit,k*.55);}
c+=vec3(26.,17.,9.)*smoothstep(.99965,.99985,dot(q,S))*(1.-murk);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const o = new T.Mesh(new T.SphereGeometry(1, 48, 32), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}
/** Reflections and soft light from the same sky, with the warm ground below. */
export function skyLight(gl) {
  const s = new T.Scene(), u = { S: { value: SUN }, murk: { value: 0 } };
  s.add(new T.Mesh(new T.SphereGeometry(10, 48, 32), new T.ShaderMaterial({ side: T.BackSide, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `${SKY}varying vec3 d;void main(){vec3 q=normalize(d);vec3 c=q.y>0.?air(q):mix(air(vec3(q.x,.02,q.z)),vec3(.30,.22,.15),smoothstep(0.,-.12,q.y));gl_FragColor=vec4(c,1.);}` })));
  const g = new T.PMREMGenerator(gl), t = g.fromScene(s, .01).texture; g.dispose(); return t;
}

/** Draws a world with all of it. level: 2 everything, 1 no contact shadows and fewer samples, 0 for a computer that cannot keep up. */
export class Look {
  constructor(u) {
    this.u = u; this.level = matchMedia('(pointer:coarse)').matches ? 1 : 2; this.scene = new T.Scene(); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new T.Mesh(tri); this.quad.frustumCulled = false; this.scene.add(this.quad);
    const pass = (fragmentShader, uniforms = {}) => new T.ShaderMaterial({ vertexShader: FULL, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { a: { value: null }, px: { value: new T.Vector2 }, ...uniforms } });
    this.bright = pass('uniform sampler2D a;uniform vec2 px;varying vec2 v;vec3 g(vec2 o){vec3 c=min(texture2D(a,v+o*px).rgb,vec3(30.));float m=max(c.r,max(c.g,c.b));return c*smoothstep(1.05,2.6,m)/(1.+m*.12);}void main(){gl_FragColor=vec4((g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)))*.25,1.);}');
    this.down = pass('uniform sampler2D a;uniform vec2 px;varying vec2 v;void main(){vec3 c=texture2D(a,v).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);c+=texture2D(a,v+o*px).rgb;}gl_FragColor=vec4(c/8.,1.);}');
    this.up = pass('uniform sampler2D a,b;uniform vec2 px;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);c+=texture2D(a,v+o*px).rgb*2.;}c+=texture2D(a,v+vec2(2,0)*px).rgb+texture2D(a,v-vec2(2,0)*px).rgb+texture2D(a,v+vec2(0,2)*px).rgb+texture2D(a,v-vec2(0,2)*px).rgb;gl_FragColor=vec4(texture2D(b,v).rgb+c/12.,1.);}', { b: { value: null } });
    const cam = { z: { value: null }, ip: { value: new T.Matrix4 }, iv: { value: new T.Matrix4 }, near: { value: .1 }, far: { value: 1 } }, AT = 'uniform sampler2D z;uniform mat4 ip;uniform vec2 px;varying vec2 v;vec3 at(vec2 u){vec4 p=ip*vec4(vec3(u,textureLod(z,u,0.).r)*2.-1.,1.);return p.xyz/p.w;}';
    this.cams = cam;
    this.shade = pass(`${AT}uniform mat4 pr;${HASH}void main(){vec3 p=at(v);if(p.z<-140.){gl_FragColor=vec4(1.);return;}vec3 r=at(v+vec2(px.x,0.)),l=at(v-vec2(px.x,0.)),t=at(v+vec2(0.,px.y)),b=at(v-vec2(0.,px.y));vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b,n=normalize(cross(dx,dy));
float k=0.,R=clamp(-p.z*.05,.35,2.2),a=hs(gl_FragCoord.xy)*6.283;for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;a+=2.39996;vec2 o=vec2(cos(a),sin(a))*sqrt(f)*R*vec2(pr[0][0],pr[1][1])*.5/-p.z;vec3 q=at(v+o)-p;float d=length(q);k+=max(dot(q,n)/(d+1e-3)-.08,0.)*smoothstep(R*2.,R*.4,d);}gl_FragColor=vec4(vec3(clamp(1.-k/12.*2.1,0.,1.)),1.);}`, { ...cam, pr: { value: new T.Matrix4 } });
    this.rays = pass('uniform sampler2D a,z;uniform vec2 px,sun;uniform float on;varying vec2 v;void main(){vec2 d=(sun-v)/28.,u=v;vec3 c=vec3(0.);float w=1.;for(int i=0;i<28;i++){u+=d;if(texture2D(z,u).r>.99999)c+=min(texture2D(a,u).rgb,vec3(3.))*w;w*=.955;}gl_FragColor=vec4(c/28.*on,1.);}', { z: cam.z, sun: { value: new T.Vector2 }, on: { value: 0 } });
    this.last = pass(`${SKY}${AT}uniform sampler2D a,glow,ray,ao;uniform mat4 iv;uniform float thick,t,hasAo;${HASH}vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(a,v).rgb;float zz=texture2D(z,v).r;if(zz<.99999){vec3 p=at(v);float d=length(p);vec3 w=(iv*vec4(p,1.)).xyz,o=iv[3].xyz,r=(w-o)/d;
if(hasAo>.5){float k=0.;for(int i=0;i<4;i++)k+=texture2D(ao,v+(vec2(i<2?-1.:1.,i==0||i==2?-1.:1.))*px*3.).r;c*=mix(vec3(.30,.25,.30),vec3(1.),k*.25);}
float h=max((w.y+o.y)*.5,0.),f=1.-exp(-pow(d*thick*mix(1.,.45,smoothstep(0.,90.,h)),1.35));vec3 far=air(normalize(vec3(r.x,max(r.y,.015)+.02,r.z)));c=mix(c,far,f*.96);}
c+=texture2D(glow,v).rgb*.11+texture2D(ray,v).rgb*vec3(1.,.72,.45)*.12;vec2 q=v-.5;c*=1.-dot(q,q)*.55;c=aces(c*.88);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.10);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.42);c+=(hs(gl_FragCoord.xy+fract(t)*61.)-.5)*.018;gl_FragColor=vec4(c,1.);}`, { ...cam, S: u.S, murk: u.murk, t: u.t, glow: { value: null }, ray: { value: null }, ao: { value: null }, thick: { value: .0016 }, hasAo: { value: 0 } });
    this.v = new T.Vector3; this.s = new T.Vector2;
  }
  size(gl) {
    const s = gl.getDrawingBufferSize(this.s), w = s.x, h = s.y; if (this.w === w && this.h === h && this.was === this.level) return; this.free(); Object.assign(this, { w, h, was: this.level });
    const make = (k, o = {}) => new T.WebGLRenderTarget(Math.max(2, w >> k), Math.max(2, h >> k), { type: T.HalfFloatType, depthBuffer: false, ...o });
    this.main = make(0, { depthBuffer: true, samples: this.level > 1 ? this.fine || 4 : 2, depthTexture: new T.DepthTexture(w, h, T.FloatType) }); this.A = [1, 2, 3, 4, 5, 6].map(k => make(k)); this.B = [1, 2, 3, 4, 5].map(k => make(k)); this.R = make(2); this.O = make(1, { type: T.UnsignedByteType });
  }
  free() { [this.main, ...(this.A || []), ...(this.B || []), this.R, this.O].forEach(t => { t?.depthTexture?.dispose(); t?.dispose(); }); }
  run(gl, m, to, src) { this.quad.material = m; if (src) { m.uniforms.a.value = src.texture; m.uniforms.px.value.set(1 / src.width, 1 / src.height); } gl.setRenderTarget(to); gl.render(this.scene, this.cam); }
  draw(gl, scene, camera) {
    if (!this.level) { gl.render(scene, camera); return; }
    this.size(gl); this.n = (this.n || 0) + 1; gl.shadowMap.autoUpdate = false; if (this.n % (this.every || 2) === 1) gl.shadowMap.needsUpdate = true; const keep = gl.autoClear, { cams: c, main, A, B } = this; gl.setRenderTarget(main); gl.render(scene, camera);
    c.z.value = main.depthTexture; c.ip.value.copy(camera.projectionMatrixInverse); c.iv.value.copy(camera.matrixWorld);
    this.last.uniforms.hasAo.value = this.level > 1 ? 1 : 0; if (this.level > 1) { this.shade.uniforms.pr.value.copy(camera.projectionMatrix); this.shade.uniforms.px.value.set(1 / this.w, 1 / this.h); this.run(gl, this.shade, this.O); }
    this.run(gl, this.bright, A[0], main); for (let i = 1; i < A.length; i++) this.run(gl, this.down, A[i], A[i - 1]);
    let b = A[A.length - 1]; for (let i = B.length - 1; i >= 0; i--) { this.up.uniforms.b.value = A[i].texture; this.run(gl, this.up, B[i], b); b = B[i]; }
    const v = this.v.copy(SUN).multiplyScalar(1000).add(camera.position).project(camera), on = v.z < 1 ? Math.max(0, 1.25 - Math.hypot(v.x, v.y) * .6) * (1 - this.u.murk.value) : 0; this.rays.uniforms.sun.value.set(v.x * .5 + .5, v.y * .5 + .5); this.rays.uniforms.on.value = Math.min(1, on); this.run(gl, this.rays, this.R, main);
    const l = this.last.uniforms; l.glow.value = B[0].texture; l.ray.value = this.R.texture; l.ao.value = this.O.texture; this.run(gl, this.last, null, main);
    gl.shadowMap.autoUpdate = true; gl.autoClear = keep;
  }
}
