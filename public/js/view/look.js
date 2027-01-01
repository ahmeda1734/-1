// Light, air and colours. Every material of the game is dressed here: the same haze, the same soft film curve, the same dark in the tunnel.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = (h) => new THREE.Color(h);
/** sun: its direction on the map in degrees (0 east, 90 the way every chapter begins) and its height. `sky` is a real one, see tools/textures.py. `edge`: the colour above the picture, where the clock of the phone is */
export const LOOKS = {
  morning: { edge: '#b4dedb', sky: 'sky1', sun: [126, 34], light: '#ffd79c', power: 3.15, over: '#bde8ee', under: '#d3b47c', fill: 1.6, haze: ['#7cccd8', '#e4f0d6'], thick: 0.0045, film: 0.93, pop: 1.2,
    water: { deep: '#1d6f69', mid: '#2f9a90', thin: '#7fd6c6', foam: '#f3fbf4', bank: '#5d6a45' }, soil: { wet: '#7d6245', shore: '#b3925f', dry: '#d3b27a', far: '#b9b063', grass: '#789a36', stone: '#c9a878' } },
  marsh: { edge: '#d9e4d6', sky: 'sky2', sun: [62, 27], light: '#ffcd82', power: 3.35, over: '#bce6ea', under: '#b5b268', fill: 1.55, haze: ['#86cfc6', '#ffe0a0'], thick: 0.0048, film: 0.92, pop: 1.18,
    water: { deep: '#1c6660', mid: '#2f948a', thin: '#8ad9bd', foam: '#f6fbef', bank: '#4b6535' }, soil: { wet: '#5f5a38', shore: '#8f8650', dry: '#a99c5c', far: '#93a158', grass: '#7f9f40', stone: '#b7a878' } },
  evening: { edge: '#b79cc6', sky: 'sky3', sun: [150, 17], light: '#ffa45c', power: 3.5, over: '#aea6ec', under: '#b9705a', fill: 1.55, haze: ['#9a86cc', '#ffae78'], thick: 0.0052, film: 0.94, pop: 1.14,
    water: { deep: '#1e5a66', mid: '#33858d', thin: '#86cfc4', foam: '#fff4e2', bank: '#7a4d3c' }, soil: { wet: '#6d4a3a', shore: '#9d7052', dry: '#c69066', far: '#b98563', grass: '#8f8a4c', stone: '#cf8a5c' } },
  night: { edge: '#4d9796', sky: 'night', sun: [142, 47], moon: [66, 8.2], light: '#d5ecff', power: 2.15, over: '#8ed6da', under: '#41706a', fill: 1.75, haze: ['#28626b', '#4f9a99'], thick: 0.0064, film: 0.98,
    water: { deep: '#0c4a52', mid: '#17807d', thin: '#66dccb', foam: '#e8fbf4', bank: '#2b4a45' }, soil: { wet: '#4c4d47', shore: '#7d7b6e', dry: '#a19a88', far: '#6f8d80', grass: '#5c8a5c', stone: '#b0a594' } },
};

/** what all materials share; world.js fills it once a picture */
export const AIR = { uCam: { value: new THREE.Matrix4() }, uSun: { value: V(0, 1, 0) }, uHazeA: { value: C('#fff') }, uHazeB: { value: C('#fff') }, uThick: { value: 0.006 }, uFloor: { value: 0 }, uFilm: { value: 1 }, uPop: { value: 1 }, uClear: { value: 14 }, uDim: { value: 1 }, uTime: { value: 0 }, uPano: { value: null }, uTurn: { value: 0 }, uEye: { value: V() }, uLamp: { value: new THREE.Vector4(0, 0, 0, 0) }, uLampTint: { value: C('#ffb26b') } };
export const HEAD_V = '\nuniform mat4 uCam;varying vec3 vWorld;\n', HEAD_F = `
uniform vec3 uSun,uHazeA,uHazeB,uEye,uLampTint;uniform vec4 uLamp;uniform float uThick,uFloor,uFilm,uPop,uClear,uDim,uTime,uTurn;uniform sampler2D uPano;varying vec3 vWorld;
vec3 airAt(vec3 d){float k=max(0.,dot(normalize(vec3(d.x,0.,d.z)+1e-5),normalize(vec3(uSun.x,0.,uSun.z))));return mix(uHazeA,uHazeB,k*k*k*.9);}
vec3 hazed(vec3 c,vec3 ray){float l=length(ray),low=exp(-max(0.,vWorld.y-uFloor)*.03),x=max(0.,l-20.)*uThick,t=1.-exp(-3.2*x*x*sqrt(x)*(.4+.6*low));return mix(c,airAt(ray),t*mix(.12,1.,uDim));}
vec3 film(vec3 c){c*=uFilm;vec3 q=c*(2.2*c+.10)/(c*(2.0*c+.62)+.13);q=mix(vec3(dot(q,vec3(.3,.59,.11))),q,uPop);return clamp(q,0.,1.);}
vec3 skyAt(vec3 d){float u=fract(.5+(atan(-d.z,d.x)-uTurn)/6.28318),v=clamp(asin(clamp(d.y,-1.,1.))/1.5708,.012,.985);return texture2D(uPano,vec2(u,v)).rgb;}
float grain(vec2 p){return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715))));}
vec3 lampAt(vec3 p){vec3 q=p-uLamp.xyz;return uLampTint*uLamp.w/(1.+dot(q,q)*.07);}
/* what stands between the eye and the raft opens like a sieve; so does what comes too near to the eye */
float hides(float clear){vec3 to=uEye-cameraPosition,ray=vWorld-cameraPosition;float l=length(to),k=dot(ray,to)/(l*l),off=length(ray-to*k);return max(1.-smoothstep(clear*.6,clear,length(ray)),(1.-smoothstep(2.5,3.7,off))*(1.-smoothstep(.76,.88,k))*smoothstep(.3,1.1,vWorld.y-uEye.y));}
`;
/** Gives a material the common air. key: one word for one meaning. near: it opens in front of the eye ('raft' = only where it hides the raft). dim: it goes dark in the tunnel (what moves; what stands there is painted dark) */
export function dress(m, key, more = null, { near = false, dim = false } = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, AIR);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>${HEAD_V}`).replace('#include <project_vertex>', '#include <project_vertex>\nvWorld=(uCam*mvPosition).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>${HEAD_F}`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>${near ? `\nif(hides(${near === 'raft' ? '.1' : 'uClear'})>grain(gl_FragCoord.xy))discard;` : ''}`)
      .replace('#include <opaque_fragment>', `${dim ? 'outgoingLight*=uDim;' : ''}${m.isMeshBasicMaterial ? '' : 'if(uLamp.w>0.)outgoingLight+=diffuseColor.rgb*lampAt(vWorld);'}\n#include <opaque_fragment>\ngl_FragColor.rgb=film(hazed(gl_FragColor.rgb,vWorld-cameraPosition));`).replace('#include <fog_fragment>', '');
    more?.(s);
  };
  m.fog = false; m.customProgramCacheKey = () => key; return m;
}
/** for the few shaders that are written from nothing: put HEAD_F in, and end with this */
export const END = '\n#include <colorspace_fragment>\n';

const pictures = new Map(), loader = new THREE.TextureLoader();
/** the panorama of a look, and the colours of its horizon away from the sun and under it */
export async function readySky(name, base) {
  if (pictures.has(name)) return pictures.get(name); if (name === 'night') { const t = nightSky(); pictures.set(name, t); return t; } const t = await loader.loadAsync(`${base}${name}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; pictures.set(name, t); return t;
}
/** the only sky that is painted here: from a clear turquoise over the ground to deep blue overhead */
function nightSky() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), up = g.createLinearGradient(0, 256, 0, 0); for (const [k, w] of [[0, '#3f8f93'], [0.12, '#2c7783'], [0.35, '#175468'], [0.7, '#0e3a52'], [1, '#0a2c44']]) up.addColorStop(k, w); g.fillStyle = up; g.fillRect(0, 0, 512, 256);
  for (const [x, w, k] of [[256, 190, 0.34], [40, 120, 0.12], [470, 120, 0.12]]) { const r = g.createRadialGradient(x, 250, 0, x, 250, w); r.addColorStop(0, `rgba(151,235,228,${k})`); r.addColorStop(1, 'rgba(151,235,228,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 256); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
}
export const skyOf = (name) => pictures.get(name) ?? null;

/** what stands on the horizon, all around: r = far away, g = nearer. Painted once for each look; its foot drowns in the mist */
function skyline(kind) {
  const W = 4096, H = 160, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); let seed = { morning: 11, marsh: 23, evening: 37, night: 53 }[kind] ?? 5; const roll = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const wave = (x, a) => { let y = 0; for (const [f, h, p] of a) y += Math.sin((x / W) * Math.PI * 2 * f + p) * h; return y; };
  const palm = (x, y, h) => { g.lineWidth = Math.max(1.1, h * 0.05); const lean = (roll() - 0.5) * h * 0.16; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - h * 0.5, x + lean, y - h); g.stroke(); g.lineWidth = Math.max(1, h * 0.045); for (let i = 0; i < 11; i++) { const a = (i / 10) * Math.PI * 1.16 - 0.25, l = h * (0.34 + 0.08 * Math.sin(i * 2.3)); g.beginPath(); g.moveTo(x + lean, y - h); g.quadraticCurveTo(x + lean + Math.cos(a) * l * 0.62, y - h - Math.sin(a) * l * 0.72 - h * 0.05, x + lean + Math.cos(a) * l, y - h + l * 0.2 - Math.sin(a) * l * 0.5); g.stroke(); } };
  const land = (base, a) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 4) g.lineTo(x, base - wave(x, a)); g.lineTo(W, H); g.fill(); }, grove = (n, y, h, groups) => { for (let i = 0; i < n; i++) { const k = roll(); palm((Math.floor(k * groups) / groups + roll() ** 1.4 * 0.055) * W, y, h * (0.75 + roll() * 0.55)); } };
  const house = (x, y) => { const w = 12 + roll() * 20, h = 7 + roll() * 8; g.fillRect(x, y - h, w, 40); if (roll() < 0.5) g.fillRect(x + w * 0.2, y - h - 5, w * 0.35, 6); if (roll() < 0.4) { g.fillRect(x + w * 0.75, y - h - 11, 1.4, 12); g.fillRect(x + w * 0.75 - 4, y - h - 10, 9, 1.2); } };
  for (const far of [1, 0]) {
    g.fillStyle = g.strokeStyle = far ? 'rgb(255,0,0)' : 'rgb(0,255,0)';
    if (kind === 'evening') { const a = [[3, 15, 1 + far], [7, 9, 2], [13, 6, 4 + far * 2], [31, 3, 1], [57, 2, 0.4], [113, 1, 2]]; land(H - (far ? 78 : 40), a); }
    else if (kind === 'marsh') { land(H - (far ? 30 : 20), [[4, 2, 1], [23, 1.5, far], [61, 1.4, 2], [140, 1.2, 3]]); for (let i = 0; i < (far ? 320 : 460); i++) { const x = roll() * W, h = (far ? 9 : 15) + roll() * 10; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, H - 14); g.lineTo(x + (roll() - 0.5) * 6, H - 18 - h); g.stroke(); } if (!far) for (const x of [420, 1180, 2090, 2960, 3700]) { g.beginPath(); g.ellipse(x, H - 18, 30, 24, 0, Math.PI, 0); g.fill(); for (const e of [-31, 28]) g.fillRect(x + e, H - 48, 3, 34); } grove(far ? 46 : 26, H - 22, far ? 24 : 36, 9); }
    else if (kind === 'night') fairground(g, { far, W, H, roll, land, grove });
    else { land(H - (far ? 34 : 22), [[3, 3, far * 2], [11, 2, 1], [37, 1.2, 2], [90, 0.8, 1]]); grove(far ? 210 : 130, H - (far ? 30 : 20), far ? 21 : 34, far ? 17 : 11); if (far) for (const x of [420, 1510, 2640, 3480]) { for (const e of [0, 8, 16]) g.fillRect(x + e, H - 74, 1.6, 42); g.beginPath(); g.ellipse(x + 9, H - 78, 13, 8.5, 0, 0, 7); g.fill(); for (let k = 0; k < 4; k++) { const p = x + 90 + k * 82; g.lineWidth = 1.2; g.beginPath(); g.moveTo(p - 5, H - 30); g.lineTo(p, H - 88); g.lineTo(p + 5, H - 30); g.moveTo(p - 10, H - 80); g.lineTo(p + 10, H - 80); g.moveTo(p - 7, H - 72); g.lineTo(p + 7, H - 72); g.stroke(); g.lineWidth = 0.7; g.beginPath(); g.moveTo(p + 10, H - 80); g.quadraticCurveTo(p + 41, H - 71, p + 72, H - 80); g.stroke(); } } else for (let i = 0; i < 46; i++) house((Math.floor(roll() * 8) / 8 + roll() * 0.05) * W, H - 22); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}
/** the funfair on the horizon: wheels, a roller coaster, tents. What is painted blue shines */
function fairground(g, { far, W, H, roll, land, grove }) {
  land(H - (far ? 38 : 20), [[3, 5, far * 2], [9, 3, 1], [29, 2, 3], [71, 1, 2]]); grove(far ? 90 : 120, H - (far ? 34 : 18), far ? 19 : 32, far ? 15 : 12); const ink = g.fillStyle, X = (az) => (az / 360 + 0.5) * W, lamp = (x, y, r = 1.5) => { g.fillStyle = 'rgb(0,0,255)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = ink; };
  const line = (w, ...p) => { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  if (far) for (const [az, r] of [[79, 45], [24, 31], [139, 36], [-60, 34], [-150, 30]]) { const x = X(az), y = H - 34 - r; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineWidth = 1; g.beginPath(); g.arc(x, y, r * 0.6, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.1; line(1, [x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]); g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 3.4, 0, 7); g.fill(); } line(3, [x, y], [x - r * 0.6, H - 20]); line(3, [x, y], [x + r * 0.6, H - 20]); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; if (i % 5 !== 3) lamp(x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1), 1.25); } }
  if (far) for (const [from, to] of [[98, 126], [-20, 6]]) { const y = (x) => H - 58 - 24 * Math.sin((x - X(from)) * 0.045) * Math.sin((x - X(from)) * 0.012 + 0.6), p = []; for (let x = X(from); x <= X(to); x += 5) p.push([x, y(x)]); line(2.4, ...p); p.forEach(([x, q], i) => { if (i % 2) line(0.9, [x, q], [x, H - 24]); if (i % 4 === 1 && p[i + 2]) line(0.7, [x, q + 6], [p[i + 2][0], H - 30]); if (i % 3 === 0) lamp(x, q - 1, 1.1); }); }
  if (!far) for (let i = 0; i < 34; i++) { const x = (Math.floor(roll() * 11) / 11 + roll() * 0.06) * W, w = 13 + roll() * 15, h = 12 + roll() * 9, y = H - 20; g.fillRect(x - w, y - h * 0.7, w * 2, h); line(1, [x, y - h * 0.7], [x, y - h * 2.1]); g.beginPath(); g.moveTo(x - w * 1.12, y - h * 0.65); g.quadraticCurveTo(x - w * 0.2, y - h * 0.95, x, y - h * 1.8); g.quadraticCurveTo(x + w * 0.2, y - h * 0.95, x + w * 1.12, y - h * 0.65); g.fill(); g.beginPath(); g.moveTo(x, y - h * 2.1); g.lineTo(x + 7, y - h * 2.1 + 2.5); g.lineTo(x, y - h * 2.1 + 5); g.fill(); for (let k = -3; k <= 3; k++) if (roll() < 0.7) lamp(x + (k / 3) * w, y - h * 0.6, 1.2); }
}
export class Sky {
  constructor() {
    this.u = { ...AIR, uLine: { value: null }, uLift: { value: 0 }, uMoon: { value: new THREE.Vector4(0, 1, 0, 0) } }; this.lines = new Map();
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(50, 40, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec3 vWorld;varying vec3 vDir;void main(){vDir=position;vWorld=cameraPosition+position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `${HEAD_F}uniform sampler2D uLine;uniform float uLift;uniform vec4 uMoon;varying vec3 vDir;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec3 d=normalize(vDir);float el=asin(d.y),az=atan(-d.z,d.x);vec3 air=airAt(d),c=skyAt(vec3(d.x,max(d.y,.02),d.z)/length(vec3(d.x,max(d.y,.02),d.z)));float s=max(0.,dot(d,uSun));c+=uHazeB*(pow(s,700.)*2.4+pow(s,40.)*.22);c=mix(c,air,1.-smoothstep(-.01,.17,el));c=mix(air,c,smoothstep(-.012,.02,el));
        if(uMoon.w>0.){vec2 g=vec2(az*46./6.28318*6.,el*44.),i=floor(g);float h=hash(i);vec2 o=fract(g)-.5-.34*vec2(hash(i+3.1)-.5,hash(i+7.7)-.5)*2.;c+=vec3(.75,.95,1.)*smoothstep(.085,.0,length(o))*step(.80,h)*(.35+1.3*hash(i+1.3))*smoothstep(.05,.2,el);
          vec3 side=normalize(cross(vec3(0.,1.,0.),uMoon.xyz)),top=cross(uMoon.xyz,side);float m=dot(d,uMoon.xyz);vec2 q=vec2(dot(d,side),dot(d,top))/.043;float r=length(q),full=(1.-smoothstep(.965,1.,r))*step(0.,m);float spot=.55*smoothstep(.42,.2,length(q-vec2(-.3,.28)))+.4*smoothstep(.34,.12,length(q-vec2(.34,.02)))+.45*smoothstep(.3,.1,length(q-vec2(-.05,-.42)))+.25*smoothstep(.2,.06,length(q-vec2(.3,.52)));
          c+=vec3(.42,.86,.82)*(exp(-max(0.,r-1.)*.9)*.30+exp(-max(0.,r-1.)*.22)*.16)*step(0.,m);c=mix(c,vec3(1.25,1.12,.86)*(1.-.42*spot)*(1.-.18*r*r),full);}
        vec2 at=vec2(az/6.28318+.5,(el+uLift)/.245);if(at.y>.01&&at.y<1.){vec4 l=texture2D(uLine,at);vec3 ground=uHazeA*uHazeA*vec3(.60,.72,.70);float up=smoothstep(-.036,.022,el);c=mix(c,mix(air,ground,.45),l.r*up*.8);c=mix(c,mix(air,ground,.8),l.g*up*.85);c+=vec3(1.5,.95,.42)*l.b*up;}
        gl_FragColor=vec4(film(c),1.);${END}}` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.name = 'sky';
  }
  set(kind) { let t = this.lines.get(kind); if (!t) this.lines.set(kind, (t = skyline(kind))); this.u.uLine.value = t; this.u.uLift.value = kind === 'evening' ? 0.058 : 0.066; const m = LOOKS[kind].moon, v = m ? sunOf({ sun: m }) : null; if (v) this.u.uMoon.value.set(v.x, v.y, v.z, 1); else this.u.uMoon.value.w = 0; }
}
/** direction of the light in the world of the picture */
export const sunOf = (look) => { const [a, e] = look.sun.map((q) => (q * Math.PI) / 180); return V(Math.cos(a) * Math.cos(e), Math.sin(e), -Math.sin(a) * Math.cos(e)); };
