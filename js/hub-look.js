// The light of the hangar at night: glow, soft contact shadows, a wet-looking floor that mirrors the room, and cones of light.
// It uses the same engine as the drone test flight (js/flight-look.js), with its own last step for a room.
// Designed by Jarret A. Orcutt, instructional designer.
import { T } from './engine.js';
import { Look } from './flight-look.js';

export class Room extends Look {
  constructor() {
    super({ S: { value: new T.Vector3(0, -1, 0) }, murk: { value: 1 }, t: { value: 0 } });
    this.every = 4; this.fine = 2;   // little moves here, so the shadows are drawn every fourth picture
    const u = this.last.uniforms;
    this.last = new T.ShaderMaterial({
      vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', depthTest: false, depthWrite: false, toneMapped: false, uniforms: u,
      fragmentShader: `uniform sampler2D a,glow,ao,z;uniform mat4 ip;uniform vec2 px;uniform float hasAo,t;varying vec2 v;
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture2D(a,v).rgb;float zz=texture2D(z,v).r;
if(zz<.99999){vec4 p=ip*vec4(vec3(v,zz)*2.-1.,1.);float d=length(p.xyz/p.w);
if(hasAo>.5){float k=0.;for(int i=0;i<4;i++)k+=texture2D(ao,v+(vec2(i<2?-1.:1.,i==0||i==2?-1.:1.))*px*3.).r;c*=mix(vec3(.16,.2,.26),vec3(1.),k*.25);}
c=mix(c,vec3(.035,.06,.085),(1.-exp(-pow(d*.011,1.6)))*smoothstep(62.,38.,d));}
c+=texture2D(glow,v).rgb*.16;vec2 q=v-.5;c*=1.-dot(q,q)*.7;c=aces(c);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.08);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.35);c+=(hs(gl_FragCoord.xy+fract(t)*61.)-.5)*.016;gl_FragColor=vec4(c,1.);}`
    });
  }
}

/** A dark floor that mirrors what stands on it. Softer the rougher it is. draw() makes the mirror picture. */
export function mirrorFloor(w, d) {
  const tex = new T.WebGLRenderTarget(512, 512, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), M4 = new T.Matrix4, u = { mir: { value: tex.texture }, mm: { value: M4 }, on: { value: 1 } };
  const m = new T.MeshStandardMaterial({ color: '#141a20', roughness: .5, metalness: .1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'uniform mat4 mm;varying vec4 mu;varying vec2 fl;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wq=modelMatrix*vec4(position,1.);mu=mm*wq;fl=wq.xz;');
    s.fragmentShader = `uniform sampler2D mir;uniform float on;varying vec4 mu;varying vec2 fl;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float wear=n2(fl*.45)*.6+n2(fl*2.1)*.3+n2(fl*9.)*.1;vec2 g=abs(fract(fl/4.)-.5);float seam=smoothstep(.4965,.4985,max(g.x,g.y));diffuseColor.rgb*=(.75+wear*.6)*(1.-seam*.6);`)
      .replace('#include <opaque_fragment>', `vec2 mv=mu.xy/mu.w;float fr=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.);
if(on>.5){vec3 r=textureLod(mir,mv,.4+wear*2.4).rgb*.6+textureLod(mir,mv,3.).rgb*.4;outgoingLight+=min(r,vec3(6.))*(.10+.62*fr)*(1.-seam*.7);}
#include <opaque_fragment>`);
  };
  const f = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); f.receiveShadow = true;
  const cam = new T.PerspectiveCamera(), p = new T.Vector3, q = new T.Vector3, half = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), s = new T.Vector2;
  f.draw = (gl, scene, c, k = .5) => {
    gl.getDrawingBufferSize(s); const W = Math.max(64, Math.round(s.x * k)), H = Math.max(64, Math.round(s.y * k)); if (tex.width !== W || tex.height !== H) tex.setSize(W, H);
    c.getWorldPosition(p); c.getWorldDirection(q).add(p); cam.position.set(p.x, -p.y, p.z); cam.up.set(0, -1, 0); cam.lookAt(q.x, -q.y, q.z); cam.updateMatrixWorld(); cam.projectionMatrix.copy(c.projectionMatrix); cam.projectionMatrixInverse.copy(c.projectionMatrixInverse);
    M4.copy(half).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    const a = gl.shadowMap.autoUpdate, tm = gl.toneMapping; gl.shadowMap.autoUpdate = false; gl.toneMapping = T.NoToneMapping; f.visible = false; gl.setRenderTarget(tex); gl.clear(); gl.render(scene, cam); gl.setRenderTarget(null); f.visible = true; gl.shadowMap.autoUpdate = a; gl.toneMapping = tm;
  };
  f.off = () => { u.on.value = 0; };
  return f;
}
/** A soft cone of light in the dusty air. */
export function beam(r, h, color, k = 1) {
  const o = new T.Mesh(new T.CylinderGeometry(r * .13, r, h, 48, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { c: { value: new T.Color(color) }, k: { value: k } },
    vertexShader: 'varying float y;varying vec3 n,e;void main(){y=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform vec3 c;uniform float k;varying float y;varying vec3 n,e;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(c*pow(f,2.4)*(.03+.20*y*y*y)*k,1.);}' }));
  o.castShadow = false; o.renderOrder = 5; return o;
}
export const lit = (r, g, b) => new T.MeshBasicMaterial({ color: new T.Color(r, g, b), toneMapped: false });
