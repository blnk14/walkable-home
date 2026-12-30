// How furniture surfaces look: cloth, leather, timber, stone, metal, glass, lamps, leaves.
// The fine patterns are drawn once on the graphics card, each the first time a piece needs it: nothing is downloaded and nothing unused is drawn.
// SURFACE, HEAD and GLOW are small pieces of shader for skin.js: SURFACE runs before the light is added (base = colour, ro = roughness, Nb = bumped normal, occ = shade in the hollows),
// GLOW after it (soft edges of cloth, lampshades, glass, screens). stuff.js decides which numbers each material sends.
import * as THREE from 'three';
import { NOISE, compiled, inTurn, later, loops, rounds } from './surfaces.js';

const MORE = `vec3 vo(vec2 p,vec2 r,float j){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.,k=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),c=wr(i+g,r),d=g+mix(vec2(.5),vec2(h21(c+.17),h21(c+7.31)),j)-f; float q=dot(d,d); if(q<a){ b=a; a=q; k=h21(c+3.7); } else if(q<b) b=q; } return vec3(sqrt(a),sqrt(b),k); }
float bow(float x){ return sqrt(max(0.,1.-4.*x*x)); }`;
// Every pattern is one layer of a stack of pictures that repeat without a seam. name: [width in metres, height of the relief in mm, soft edge glow, code]
// pat returns (height 0..1, brightness around 1, third number: hollows, or what the shader below says)
const LAYERS = {
  plain: [.2, .02, 0, `vec3 pat(vec2 u){ float f=ft(u*40.,vec2(40.)); return vec3(f,.985+.03*f,1.); }`],
  // upholstery cloth: every yarn has its own tone, so it stays lively from across the room
  fabric: [.11, .5, .16, `vec3 pat(vec2 u){ vec2 p=u*44.,i=floor(p),f=fract(p)-.5; float o=mod(i.x+i.y,2.); vec2 a=o>.5?f:f.yx; float h=bow(a.x*.98)*(.55+.45*cos(a.y*3.14)); float id=o>.5?i.x:i.y+60.,al=o>.5?u.y:u.x; float tone=h21(vec2(id,3.))-.5+.9*(vt(vec2(al*11.,id),vec2(11.,200.))-.5); float fib=vt(o>.5?u*vec2(352.,88.):u*vec2(88.,352.),o>.5?vec2(352.,88.):vec2(88.,352.)); return vec3(h+.12*fib,.80+.26*h+.20*tone+.10*(fib-.5),h); }`],
  // linen: thinner, uneven yarns with thick places
  linen: [.12, .36, .12, `vec3 pat(vec2 u){ vec2 p=u*64.; p+=.5*(vec2(vt(vec2(p.x,u.y*9.),vec2(64.,9.)),vt(vec2(u.x*9.,p.y)+3.,vec2(9.,64.)))-.5); vec2 i=mod(floor(p),64.),f=fract(p)-.5; float o=mod(i.x+i.y,2.); float sa=vt(vec2(i.x,u.y*7.),vec2(64.,7.)),sb=vt(vec2(u.x*7.,i.y)+5.,vec2(7.,64.)); vec2 a=o>.5?f:f.yx; float th=o>.5?sa:sb,h=bow(a.x*mix(1.3,.85,th))*(.6+.4*cos(a.y*3.14)); float id=o>.5?i.x:i.y+70.; float tone=h21(vec2(id,3.))-.5+1.2*(th-.5); return vec3(h*(.8+.3*th),.84+.18*h+.19*tone,h); }`],
  // chenille: rows of short soft pile
  chenille: [.11, 1., .42, `vec3 pat(vec2 u){ float n=22.,x=u.x*n+.5*(vt(u*vec2(22.,12.),vec2(22.,12.))-.5),i=wr(floor(x),n),f=fract(x)-.5; float fz=ft(u*vec2(70.,120.),vec2(70.,120.)),h=bow(f*.94)*(.72+.28*vt(vec2(i*3.,u.y*40.),vec2(66.,40.))); float t=h21(vec2(i,5.))-.5+1.3*(vt(vec2(i+.5,u.y*7.),vec2(n,7.))-.5); return vec3(h*.8+.5*(fz-.5),.88+.16*h+.10*t+.26*(fz-.5),h); }`],
  // boucle: small loops of yarn lying over each other
  boucle: [.13, 2.1, .55, `float lp(vec2 p,vec2 r,float s){ vec2 i=floor(p),f=fract(p); float m=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),c=wr(i+g,r)+s; float a=h21(c+.3),b=h21(c+4.1),k=h21(c+9.7),n=k*6.283; vec2 d=g+vec2(.15+.7*a,.15+.7*b)-f; d=mat2(cos(n),-sin(n),sin(n),cos(n))*d*vec2(1.,1.2+.6*b); float l=abs(length(d)-.27-.17*a)/.19,e=smoothstep(-.75,.55,cos(atan(d.y,d.x)-n*2.3)); m=max(m,sqrt(max(0.,1.-l*l))*(.45+.55*k)*(.2+.8*e)); } return m; }
    vec3 pat(vec2 u){ u+=.012*(vec2(vt(u*14.,vec2(14.)),vt(u*14.+5.,vec2(14.)))-.5); float a=lp(u*14.,vec2(14.),0.),b=lp(u*21.+.5,vec2(21.),41.),h=max(a,b*.78),fz=ft(u*110.,vec2(110.)),c=vt(u*5.,vec2(5.)); return vec3(h+.2*(fz-.5),.87+.20*h+.16*(fz-.5)+.08*(c-.5),h); }`],
  velvet: [.46, .06, 1., `vec3 pat(vec2 u){ float a=ft(u*4.+.8*vt(u*3.,vec2(3.)),vec2(4.)),f=ft(u*170.,vec2(170.)); return vec3(f,1.+.26*(a-.5)+.07*(f-.5),1.); }`],
  // leather: fine pebbled grain with creases
  leather: [.105, .15, .05, `vec3 pat(vec2 u){ vec2 w=.05*(vec2(vt(u*8.,vec2(8.)),vt(u*8.+3.,vec2(8.)))-.5); vec3 a=vo((u+w)*40.,vec2(40.),.95),b=vo((u-w)*92.,vec2(92.),.95); float g=smoothstep(0.,.34,a.y-a.x),k=smoothstep(0.,.4,b.y-b.x),c=ft(u*5.,vec2(5.)); return vec3(g*(.7+.3*a.z)+.28*k,.90+.10*g+.05*k+.10*(c-.5),.35+.65*g); }`],
  suede: [.3, .10, .38, `vec3 pat(vec2 u){ float a=ft(u*5.+.7*vt(u*4.,vec2(4.)),vec2(5.)),f=ft(u*150.,vec2(150.)); return vec3(f,1.+.24*(a-.5)+.22*(f-.5),1.); }`],
  corduroy: [.07, 1.1, .35, `vec3 pat(vec2 u){ float h=bow(fract(u.x*16.)-.5),f=ft(u*vec2(80.,120.),vec2(80.,120.)); return vec3(h+.2*(f-.5),.80+.26*h+.14*(f-.5),.2+.8*h); }`],
  rattan: [.1, 1.2, 0, `vec3 pat(vec2 u){ vec2 p=u*9.,i=wr(floor(p),9.),f=fract(p)-.5; float o=mod(i.x+i.y,2.); o=mod(i.x+floor(p.y),2.); vec2 a=o>.5?f:f.yx; float h=bow(a.x*.96)*(.45+.55*cos(a.y*3.)),fib=vt(o>.5?u*vec2(200.,20.):u*vec2(20.,200.),o>.5?vec2(200.,20.):vec2(20.,200.)),t=h21(i+.5); return vec3(h,.52+.56*h+.16*(t-.5)+.22*(fib-.5),h); }`],
  paper: [.12, .12, 0, `vec3 pat(vec2 u){ float f=ft(u*vec2(14.,60.),vec2(14.,60.))*.5+ft(u*vec2(60.,14.),vec2(60.,14.))*.5; return vec3(f,.94+.12*f,1.); }`],
  concrete: [1.2, .3, 0, `vec3 pat(vec2 u){ float a=ft(u*3.+.6*vt(u*4.,vec2(4.)),vec2(3.)),b=ft(u*13.,vec2(13.)),c=ft(u*190.,vec2(190.)); vec3 v=vo(u*42.,vec2(42.),1.),w=vo(u*88.+.3,vec2(88.),1.); float p=(1.-smoothstep(.04,.05+.14*fract(v.z*7.),v.x))*step(.80,v.z)+.6*(1.-smoothstep(.06,.16,w.x))*step(.86,w.z); return vec3(.6+.2*c-p,1.+.26*(a-.5)+.14*(b-.5)+.06*(c-.5)-.30*p,1.-.6*p); }`],
  // wool pile seen from above: tufts leaning a little
  rug: [.17, 3., .5, `vec3 pat(vec2 u){ u+=.02*(vec2(vt(u*9.,vec2(9.)),vt(u*9.+4.,vec2(9.)))-.5); vec3 a=vo(u*36.,vec2(36.),.9),b=vo(u*61.+.4,vec2(61.),.9); float h=1.-smoothstep(.0,.85,a.x),k=1.-smoothstep(0.,.8,b.x),f=ft(u*150.,vec2(150.)),c=ft(u*4.,vec2(4.)); return vec3(h*.8+k*.35+.25*(f-.5),.66+.36*h+.14*k+.20*(a.z-.5)+.26*(f-.5)+.22*(c-.5),.3+.7*h); }`],
  // cane webbing. third number: 1 = strand, 0 = hole
  cane: [.054, .8, 0, `float st(float d,float w){ return sqrt(max(0.,1.-d*d/(w*w))); } vec3 pat(vec2 u){ vec2 p=fract(u*4.),e=min(p,1.-p); float s=max(st(abs(e.x-.07),.062),st(abs(e.y-.07),.062)*.9); s=max(s,st(abs(e.x+e.y-.37)*.707,.055)*.8); float t=vt(u*vec2(90.),vec2(90.)); return vec3(s,.62+.52*s+.16*(t-.5),smoothstep(.0,.3,s)); }`],
  // rope: three twisted strands, once around a tube
  rope: [.022, 1.6, .2, `vec3 pat(vec2 u){ float s=fract(u.x*3.+u.y*3.)-.5,h=bow(s*.97),f=vt(vec2((u.x*3.+u.y*3.)*9.,(u.x-u.y)*6.),vec2(27.,6.)); return vec3(h+.16*f,.66+.42*h+.26*(f-.5),h); }`],
  brushed: [.34, .012, 0, `vec3 pat(vec2 u){ float a=vt(u*vec2(5.,330.),vec2(5.,330.)),b=vt(u*vec2(9.,170.)+3.,vec2(9.,170.)),c=vt(u*vec2(2.,60.),vec2(2.,60.)); float h=a*.5+b*.3+c*.2; return vec3(h,1.+.16*(h-.5),h); }`],
  // soft wrinkles of a cover, laid over the weave of every cloth
  folds: [1.15, 11, 0, `float cr(float v){ v=2.*v-1.; v=1.-v*v; v*=v; return v*v*v; } vec3 pat(vec2 u){ vec2 w=vec2(ft(u*4.,vec2(4.)),ft(u*4.+2.,vec2(4.)))-.5; float a=cr(vt(u*vec2(4.,7.)+w*2.2,vec2(4.,7.))),b=cr(vt(u*vec2(8.,4.)-w*2.6,vec2(8.,4.))),m=smoothstep(.34,.68,ft(u*3.+4.,vec2(3.))),g=.6*vt(u*3.+w,vec2(3.))+.4*vt(u*6.+w*1.5,vec2(6.)); return vec3(.34*a*m+.30*b*(1.-m)+.62*g,1.,1.); }`],
  // terrazzo: third number is the chip (0 = the cement between them)
  terrazzo: [.62, 0, 0, `vec3 pat(vec2 u){ vec2 w=.010*(vec2(vt(u*40.,vec2(40.)),vt(u*40.+7.,vec2(40.)))-.5); vec3 a=vo((u+w)*15.,vec2(15.),1.),b=vo((u-w)*34.+.3,vec2(34.),1.),c=vo(u*70.,vec2(70.),1.); float k=0.; if(c.z>.70&&c.x<.26) k=.15+.85*fract(c.z*17.); if(b.z>.66&&b.x<.44&&b.y-b.x>.14) k=.15+.85*fract(b.z*13.); if(a.z>.74&&a.x<.46&&a.y-a.x>.12) k=.15+.85*fract(a.z*19.); float f=ft(u*30.,vec2(30.)); return vec3(.5,.97+.08*(f-.5),k); }`],
  // burl: swirling growth around small dark eyes. brightness 0..1 goes from dark to honey
  burl: [.62, 0, 0, `vec3 pat(vec2 u){ vec2 w=vec2(ft(u*4.,vec2(4.)),ft(u*4.+2.,vec2(4.)))-.5; vec2 p=u+w*.16; vec3 e=vo(p*11.,vec2(11.),1.),d=vo(p*23.+.4,vec2(23.),1.); float eye=smoothstep(.20,.03,e.x)*step(.45,e.z)+.7*smoothstep(.24,.05,d.x)*step(.70,d.z); float sw=ft(p*6.+w*2.,vec2(6.)); float ring=.5+.5*sin((sw*8.+min(e.x,.8)*2.6*step(.45,e.z))*6.283); float fib=ft(p*vec2(60.),vec2(60.)),big=ft(u*3.+w,vec2(3.)); float b=.52+.34*(big-.5)*1.6+.20*(ring-.5)+.30*(fib-.5)+.22*(sw-.5)*2.; return vec3(.5,clamp(b*(1.-.72*eye),.03,1.2),1.-.4*eye); }`]
};
export const NAMES = Object.keys(LAYERS), SOFTNESS = Object.fromEntries(NAMES.map(n => [n, LAYERS[n][2]])), WIDE = [0, ...NAMES.map(n => LAYERS[n][0])];
// Stone, 3.2 x 1.6 m on one picture: red = veins, green = clouds, blue = travertine layers, alpha = its small holes
const STONE = `float ed(vec2 p,vec2 r){ vec2 i=floor(p),f=fract(p),mg=vec2(0.),mr=vec2(0.); float m=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),c=wr(i+g,r),d=g+vec2(h21(c+.17),h21(c+7.31))*.86+.07-f; float q=dot(d,d); if(q<m){ m=q; mr=d; mg=g; } } m=9.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 g=mg+vec2(x,y),c=wr(i+g,r),d=g+vec2(h21(c+.17),h21(c+7.31))*.86+.07-f; if(dot(mr-d,mr-d)>1e-4) m=min(m,dot(.5*(mr+d),normalize(d-mr))); } return m; }
vec4 tex(vec2 u){ vec2 w=vec2(ft(u*vec2(8.,4.),vec2(8.,4.)),ft(u*vec2(8.,4.)+vec2(3.,1.),vec2(8.,4.)))-.5,w2=vec2(ft(u*vec2(40.,20.),vec2(40.,20.)),ft(u*vec2(40.,20.)+vec2(7.,3.),vec2(40.,20.)))-.5;
  float m=smoothstep(.30,.72,ft(u*vec2(6.,4.)+vec2(1.,2.),vec2(6.,4.))),m2=smoothstep(.42,.66,ft(u*vec2(10.,6.)+vec2(4.,1.),vec2(10.,6.)));
  float e=ed(vec2((u.x+u.y)*6.,u.y*2.)+w*vec2(2.3,.9)+w2*vec2(.34,.2),vec2(6.,2.)),e2=ed(vec2((u.x+u.y)*13.,u.y*5.)+w*vec2(4.4,1.8)+w2*vec2(.7,.5),vec2(13.,5.)),e3=ed(vec2((u.x+u.y)*22.,u.y*13.)+w*vec2(7.,4.)+w2*vec2(1.6,1.2),vec2(22.,13.));
  float th=.008+.050*m*m*(.6+.8*w2.x+.4); float a=exp(-pow(e/th,1.4))*(.30+.70*m)+.30*m*exp(-e*9.); a+=exp(-pow(e2/.028,1.3))*.55*m2+.12*m2*exp(-e2*7.); a+=exp(-pow(e3/.03,1.3))*.22*(1.-m)*smoothstep(.4,.7,ft(u*vec2(12.,8.),vec2(12.,8.)));
  a*=.72+.56*ft(u*vec2(90.,45.),vec2(90.,45.)); float cl=ft(u*vec2(6.,3.)+w*2.2,vec2(6.,3.));
  float y=u.y+w.y*.060+w2.y*.010,b=.42*vt(vec2(u.x*3.,y*19.),vec2(3.,19.))+.33*vt(vec2(u.x*6.+2.,y*67.),vec2(6.,67.))+.25*vt(vec2(u.x*14.,y*210.),vec2(14.,210.)); b=b*.8+.2*ft(u*vec2(90.,120.),vec2(90.,120.));
  float bd=vt(vec2(u.x*5.,y*41.),vec2(5.,41.)),p=smoothstep(.72,.88,vt(vec2(u.x*230.,y*400.),vec2(230.,400.)))*smoothstep(.42,.75,bd)*.75+smoothstep(.80,.91,vt(vec2(u.x*166.,y*310.),vec2(166.,310.)))*smoothstep(.55,.8,bd)*.7;
  return vec4(clamp(a,0.,1.),smoothstep(.2,.8,cl),smoothstep(.16,.84,b),clamp(p,0.,1.)); }`;
// Timber, four sheets of veneer 2.4 m long and 30 cm wide, each cut from a make-believe tree: straight, crown (arches), flowing, rift. red = growth lines, green = fibre, blue = slow change of tone, alpha = pores
const GRAIN = `vec4 tex(vec2 u){ float s=floor(u.y*4.),v=fract(u.y*4.)-.5,x=u.x*2.4,c=s*17.3; vec2 pp=vec2(8.,1.);
  float w1=(vn(vec2(u.x*3.+c,v*1.3+c))-.5),w2=(vn(vec2(u.x*11.+c,v*3.+c))-.5),w3=(vn(vec2(u.x*34.+c,v*9.+c))-.5); float ed=smoothstep(0.,.06,u.x)*smoothstep(1.,.94,u.x); w1*=ed; w2*=ed; w3*=ed; float y=v*.30,r;
  if(s<.5) r=(y+.004*w1+.0012*w2)*150.+.5*sin(v*9.+c); else if(s<1.5){ float d=.012+.075*(.5-.5*cos((u.x*2.+.06*w1)*6.283)); r=length(vec2(y+.03*w1+.004*w2,d+.006*w2))*150.; } else if(s<2.5) r=(y+.055*w1+.011*w2+.0016*w3)*105.+1.6*vn(vec2(v*5.+c,1.)); else r=(y+.014*w1+.003*w2)*95.+.8*vn(vec2(v*7.,3.));
  r+=.35*vn(vec2(floor(r)*3.1+c,2.)); float f=fract(r),late=smoothstep(.15,.90,f)*(1.-smoothstep(.93,1.,f))*(.45+.75*h21(vec2(floor(r),s+4.)));
  float fib=.55*vt(vec2(u.x*70.,u.y*360.),vec2(70.,360.))+.45*vt(vec2(u.x*170.,u.y*512.),vec2(170.,512.)); float tone=.6*vt(vec2(u.x*2.,u.y*20.),vec2(2.,20.))+.4*vt(vec2(u.x*5.,u.y*52.),vec2(5.,52.));
  float po=smoothstep(.70,.92,vt(vec2(u.x*120.,u.y*420.),vec2(120.,420.)))*(.35+.65*late); return vec4(late,fib,tone,po); }`;

const N = 512, VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', loop = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.colorSpace = THREE.NoColorSpace; return t; };
let stack = null; const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), made = new Map();
// R: the first call says which card it is for.
export const weave = R => { if (!stack) { stack = new THREE.WebGLArrayRenderTarget(N, N, NAMES.length, { depthBuffer: false }); loop(stack.texture); } return stack.texture; };
// the average of every pattern [brightness, third number], of stone and of veneer: what a material shows until its pattern is drawn
const MEAN = { plain: [.625, 1], fabric: [.609, .668], linen: [.598, .639], chenille: [.615, .714], boucle: [.575, .292], velvet: [.609, 1], leather: [.616, .76], suede: [.612, 1], corduroy: [.626, .829], rattan: [.561, .661], paper: [.624, 1], concrete: [.592, .997], rug: [.553, .657], cane: [.514, .511], rope: [.617, .805], brushed: [.624, .487], folds: [.624, 1], terrazzo: [.605, .045], burl: [.249, .984] };
const even = (...v) => { const t = new THREE.DataTexture(new Uint8Array(v.map(q => q * 255)), 1, 1); t.needsUpdate = true; return t; };
export const stone = { value: even(.085, .26, .476, .033) }, grain = { value: even(.351, .497, .466, .05) };
export function plainFirst(R) { weave(R); const gl = R.getContext(), was = R.getRenderTarget(), auto = R.autoClear; NAMES.forEach((n, i) => { R.setRenderTarget(stack, i); gl.clearBufferfv(gl.COLOR, 0, [.5, .5, ...MEAN[n]]); }); R.autoClear = false; R.render(new THREE.Scene(), cam); R.autoClear = auto; R.setRenderTarget(was); }
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), desk = new THREE.Scene(); quad.frustumCulled = false; desk.add(quad);
const sheet = (fragmentShader, uniforms = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms, vertexShader: VS, fragmentShader }), code_ = code => sheet(loops(`varying vec2 vUv; ${NOISE} ${MORE} ${code}`), { rounds });
function put(R, m, target, layer) { const was = R.getRenderTarget(), auto = R.autoClear, sh = R.shadowMap.needsUpdate; quad.material = m; R.autoClear = false; R.shadowMap.needsUpdate = false; R.setRenderTarget(target, layer); R.render(desk, cam); R.setRenderTarget(was); R.autoClear = auto; R.shadowMap.needsUpdate = sh; }
function draw(R, code, target) { const m = code_(code); return later(() => compiled(R, [m], cam), () => inTurn(() => { put(R, m, target); m.dispose(); })); }
const slope = sheet(`uniform sampler2D pic; uniform float k; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(pic,p,0); float a=texelFetch(pic,ivec2((p.x+1)%${N},p.y),0).x-texelFetch(pic,ivec2((p.x+${N - 1})%${N},p.y),0).x,b=texelFetch(pic,ivec2(p.x,(p.y+1)%${N}),0).x-texelFetch(pic,ivec2(p.x,(p.y+${N - 1})%${N}),0).x; vec3 n=normalize(vec3(-a*k,-b*k,1.)); gl_FragColor=vec4(n.xy*.5+.5,c.y/1.6,c.z); }`, { pic: { value: null }, k: { value: 0 } });
const once = (key, f) => { if (!made.has(key)) made.set(key, f()); return made.get(key); };
export function layer(R, name) { return once(name, () => { weave(R); const [w, mm, , code] = LAYERS[name], k = mm / (w * 1000 / N) * .5, m = code_(`${code} void main(){ gl_FragColor=vec4(pat(vUv),1.); }`), exact = R.getContext().getExtension('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType;
  return later(() => compiled(R, [m, slope], cam), () => inTurn(() => { const t = new THREE.WebGLRenderTarget(N, N, { type: exact, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), at = NAMES.indexOf(name), to = [stack, at]; put(R, m, t); slope.uniforms.pic.value = t.texture; slope.uniforms.k.value = k; put(R, slope, ...to); slope.uniforms.pic.value = null; t.dispose(); m.dispose(); }, true)); }); }
const big = (R, key, code, to) => once(key, async () => { const t = new THREE.WebGLRenderTarget(2048, 1024, { depthBuffer: false }); loop(t.texture); t.texture.anisotropy = 8; await draw(R, `${code} void main(){ gl_FragColor=tex(vUv); }`, t); to.value = t.texture; });
export const stones = R => big(R, '*stone', STONE, stone), veneers = R => big(R, '*grain', GRAIN, grain);

// ---- what the shader does with them. id: 0 nothing, 1.. a layer, 30 brushed metal, 31 cane, 32 terrazzo, 33 burl, 34 rug with a drawing, 35 painted canvas, 40 glass, 45 television, 50 veneer, 51 planks, 60 marble, 61 travertine, 62 onyx, 63 limestone, 70 lampshade, 71 leaves, 72 opal glass
export const HEAD = `uniform sampler2D stone,grain;
// the four numbers of a cloth
vec4 cloth(vec3 p,vec2 a,vec2 b){ return textureGrad(weave,p,a,b); }
#ifdef PICTURE
uniform sampler2D picture;
#endif
#ifdef TV
vec3 dusk(vec2 u){ float h=.40,y=u.y-h; vec3 c; if(y>0.){ c=mix(vec3(.95,.40,.15),vec3(.36,.20,.27),smoothstep(0.,.20,y)); c=mix(c,vec3(.045,.065,.15),smoothstep(.12,.55,y)); c+=vec3(1.,.55,.2)*exp(-length((u-vec2(.63,h+.03))*vec2(1.78,1.))*10.)*1.5; float k=vn(vec2(u.x*4.,u.y*34.)); c=mix(c,c*vec3(.50,.42,.5),smoothstep(.5,.85,k)*smoothstep(.02,.1,y)*.7); } else { float d=-y/h,k=vn(vec2((u.x-.5)*mix(120.,16.,sqrt(d)),9./(d+.09))); c=mix(vec3(.34,.18,.14),vec3(.018,.035,.07),smoothstep(0.,.65,d)); c+=vec3(1.,.5,.2)*smoothstep(.55,.95,k)*exp(-abs(u.x-.63)*mix(13.,6.,d))*mix(1.1,.16,smoothstep(.05,.7,d)); c*=.88+.24*k; } return c; }
#endif
#ifdef RUGART
// a faded traditional rug: guard lines, a border of rosettes, a field of small flowers on winding stems, everything mirrored both ways. n: 0 only the field, 1 a medallion in the middle and a quarter of it in every corner. disc: a round rug. h: half its size, px: how much one dot covers
float bloom(vec2 p,float r,float n,float px){ return clamp(.5-(length(p)-r*(.68+.32*cos(n*atan(p.y,p.x))))/px,0.,1.); }
float band(float d,float a,float b,float px){ return clamp(.5+(d-a)/px,0.,1.)*clamp(.5-(d-b)/px,0.,1.); }
vec2 rugold(vec2 p,vec2 h,float n,bool disc,float px){ float w=clamp(min(h.x,h.y)*.2,.07,.24),g=w*.3,o=.03+g+w*.5,s=.06; vec2 a=abs(p); float R=length(p),e=disc?h.x-R:min(h.x-a.x,h.y-a.y); vec2 f=h-o-w*.5-g-.02;
  { float c=clamp(min(h.x,h.y)*.17,.09,.17); vec2 q=a/c+.5; float row=floor(q.y); q.x+=.5*mod(row,2.); vec2 i=floor(q),t=(fract(q)-.5)*c; float k=h21(i+3.); s=max(s,.42*clamp(.5-(abs(fract(a.x/c*.5+.22*sin(a.y/c*3.1416))-.5)*c-.0035)/px,0.,1.)); s=max(s,.55*bloom(t.yx+vec2(0.,c*.46),c*.2,2.,px)); s=mix(s,mix(.5,.95,k),bloom(t,c*(.27+.09*k),k>.5?8.:5.,px)); s=mix(s,.12,bloom(t,c*.1,1.,px)); }
  if(n>.5){ vec2 m=disc?f*.56:vec2(f.x*.62,min(f.y*.56,f.x*1.15)); vec2 q=p/m; float t=atan(q.y,q.x),r=length(q)/(1.+.07*cos(t*16.)+.05*cos(t*4.)),u=px/min(m.x,m.y); vec2 v=vec2(a.x,a.y-m.y*1.17); s=mix(s,.92,bloom(v,m.x*.17,4.,px)); s=mix(s,.2,bloom(v,m.x*.08,4.,px)); s=mix(s,.95,band(r,-1.,1.,u)); s=mix(s,.16,band(r,-1.,.94,u)); s=mix(s,.62,band(r,-1.,.74,u)); s=mix(s,.1,.8*bloom(vec2(fract(t*2.5465+.5)-.5,(r-.84)*2.5),.26,4.,u*2.5)*band(r,.74,.94,u)); s=mix(s,.1,band(r,.52,.55,u)); s=mix(s,.95,bloom(q,.5,16.,u)); s=mix(s,.18,bloom(q,.3,8.,u)); s=mix(s,.8,bloom(q,.15,8.,u));
    if(!disc){ vec2 z=(f-a)/(m*.72); float y=atan(z.y,z.x),l=length(z)/(1.+.07*cos(y*16.)+.05*cos(y*4.)); s=mix(s,.95,band(l,-1.,1.,u*1.4)); s=mix(s,.55,band(l,-1.,.95,u*1.4)); s=mix(s,.12,band(l,.66,.7,u*1.4)); s=mix(s,.14,bloom(z-.42,.2,8.,u*1.4)); } }
  if(e<o+w*.5+g+.014){ bool side=disc||h.x-a.x<h.y-a.y; float at=disc?atan(p.y,p.x)*(h.x-o):side?p.y:p.x,L=disc?3.14159265*(h.x-o):(side?h.y:h.x)-o,N=max(2.,floor(L*2./(w*1.12)+.5)),d=L*2./N,u=at+L,j=floor(u/d+.5),t=u-d*j,v=e-o; vec2 c=vec2(t,v),b=vec2(abs(t)-d*.5,v);
    s=.08; s=mix(s,.9,band(e,.010,.020,px)); s=mix(s,.55,bloom(vec2((fract(u/d*4.+.5)-.5)*d*.25,e-.02-g*.5),g*.34,4.,px)); s=mix(s,.72,band(e,o-w*.5,o+w*.5,px)); s=mix(s,.95,band(abs(v),w*.5-.008,w*.5,px)); s=mix(s,.1,bloom(c,w*.4,8.,px)); s=mix(s,.85,bloom(c,w*.23,8.,px)); s=mix(s,.1,bloom(c,w*.09,1.,px)); s=mix(s,.2,bloom(b,w*.24,2.,px)); s=mix(s,.2,bloom(b.yx,w*.3,2.,px)); s=mix(s,.55,bloom(vec2((fract(u/d*4.+.5)-.5)*d*.25,e-o-w*.5-g*.5-.004),g*.34,4.,px)*step(o+w*.5,e)); s=mix(s,.9,band(e,o+w*.5+g+.002,o+w*.5+g+.012,px)); }
  float worn=vn(p*2.3+4.)*.55+vn(vec2(p.x*2.2,p.y*46.))*.45; s=mix(s,.22,.18+.62*smoothstep(.42,.86,worn)); return vec2(s,1.); }
// calm drawings for rugs, in metres from the middle: x = 0 first colour, 1 second; y = distance to the nearest carved line
vec2 rugart(vec2 p,float n){ float s=0.,l=1.; if(n<.5){ for(int i=0;i<6;i++){ float k=float(i); vec2 c=(vec2(h21(vec2(k,1.7)),h21(vec2(k,8.3)))-.5)*vec2(3.2,2.4); float d=length(p-c)-.45-.75*h21(vec2(k,4.1)),e=fwidth(d)+.004; s=mix(s,1.-s,smoothstep(e,-e,d)); l=min(l,abs(d)); } s*=.92; }
  else if(n<1.5){ float a=length(p-vec2(-1.1,.7)),b=length(p-vec2(1.3,-.5)); float d=min(a,b),f=fract(d/.13)-.5; l=(.5-abs(f))*.13; s=.12+.10*vn(p*1.3); s=mix(s,.9,smoothstep(.02,.0,abs(d-.65)-.10)*.8); }
  else if(n<2.5){ vec2 q=p*mat2(.966,.259,-.259,.966); float d=q.x+.22*sin(q.y*1.7+.6),e=abs(q.y-.35-.18*sin(q.x*2.1)); s=smoothstep(.02,-.02,d-.30)*.85; s=mix(s,.38,smoothstep(.02,-.02,abs(d+.75)-.28)); s=mix(s,1.,smoothstep(.02,.0,e-.035)*step(d,.9)); l=min(min(abs(d-.30),abs(abs(d+.75)-.28)),abs(e-.035)); }
  else { float a=vn(p*vec2(.9,2.6)+3.)*.6+vn(p*vec2(2.2,8.)+9.)*.28+vn(p*vec2(5.,26.))*.12; s=smoothstep(.36,.66,a); l=1.; } return vec2(s,l); }
#endif
#ifdef PAINTING
// paintings for walls, in metres from the middle: colour, and where gold leaf lies. 0 calm sea, 1 overlapping stones, 2 one brush stroke, 3 torn layers with a gold edge, 4 dark cloud with gold veins, 5 hills in the haze, 6 contour lines, 7 a twig with leaves, 8 arches, 9 blocks of colour, 10 flowing ribbons
float pcut(float d,float br){ return smoothstep(.0025,-.0025,d+.008*(br-.5)); }
float pland(vec2 p){ return .5*sin(p.x*3.4+1.3*sin(p.y*2.6+.4))+.5*sin(p.y*3.9+1.2*sin(p.x*2.2+2.))+.22*sin(p.x*5.+p.y*4.); }
vec4 painting(vec2 p,float n,vec3 a,vec3 b,vec4 v){ float br=mix(.5,vn(vec2(p.x*4.,p.y*68.))*.6+vn(vec2(p.x*9.+5.,p.y*170.))*.4,clamp(.0024/max(fwidth(p.y),1e-5),0.,1.)),w=vn(p*vec2(1.7,3.2)+n*7.)-.5,g=0.; vec3 c;
  if(n<.5){ float y=p.y-.10+.03*w+.010*(br-.5),d=max(0.,-y),k=vn(vec2(p.x*1.4+2.,y*11.)),z=vn(vec2(p.x*2.6,y*42.)); c=mix(mix(a,b,.16)*vec3(1.05,.99,.93),a*.98,smoothstep(0.,.45,y+.25*w)); vec3 e=mix(b,mix(a,b,.30),smoothstep(.03,.85,d+.32*(k-.5))); e=mix(e,a,smoothstep(.56,.9,z)*.45*smoothstep(.01,.25,d)); c=mix(c,e,smoothstep(.007,-.007,y)); c*=.96+.08*br; }
  else if(n<1.5){ c=a*(.975+.05*br); c=mix(c,mix(a,b,.28)*(.96+.08*br),pcut(length(p-vec2(.11,.19))-.32,br)); c=mix(c,mix(a,b,.60)*(.95+.10*br),pcut(length((p-vec2(-.13,-.19))*vec2(1.,1.12))-.38,br)*.94); c=mix(c,b*(.90+.20*br),pcut(length((p-vec2(.19,-.36))*vec2(1.,1.35))-.23,br)*.96); g=smoothstep(.0034,.0014,abs(length(p-vec2(.02,.04))-.50)); }
  else if(n<2.5){ float r=length(p*vec2(1.,.94)),o=mod(atan(p.y+.02,p.x)+2.2,6.283),k=o/6.283,dr=vn(vec2(r*110.,o*1.7))*.6+vn(vec2(r*280.,o*4.))*.4,m=smoothstep(.006,-.006,abs(r-.39-.025*sin(o*1.3))-mix(.088,.022,k)*(1.+.6*w))*smoothstep(k*.85-.30,k*.85+.05,dr)*smoothstep(0.,.02,k)*smoothstep(.98,.88,k); c=mix(a*(.97+.06*br),b,m*.985); }
  else if(n<3.5){ c=a*(.96+.08*br); for(int i=0;i<6;i++){ float k=float(i),d=p.y-(.42-.19*k+.10*sin(p.x*(1.5+.35*k)+k*2.3)+.012*(vn(vec2(p.x*26.,k*5.))-.5)); vec3 l=mix(a,b,fract(k*.41+.12)*.92); if(d>0.) c*=1.-.36*exp(-d*32.); c=mix(c,l*(.94+.12*br),smoothstep(.0015,-.0015,d)); g=i==2?smoothstep(.008,.004,abs(d+.005)):g*smoothstep(-.0015,.0015,d); } }
  else if(n>4.5&&n<5.5){ c=mix(a,mix(a,b,.10),smoothstep(-.1,.55,p.y))*(.97+.06*br); c=mix(c,mix(a,b,.55)*(.96+.08*br),pcut(length(p-vec2(.25,.29))-.105,br)*.85); for(int i=0;i<5;i++){ float k=float(i),d=p.y-(.17-.15*k+.075*sin(p.x*(2.1+.5*k)+k*2.1+.6)+.028*sin(p.x*(5.3-.4*k)+k*4.)); vec3 l=mix(mix(a,b,.24+.19*k),a,.34*smoothstep(-.01,-.2,d)); c=mix(c,l*(.94+.12*br),pcut(d,br)); } }
  else if(n>5.5&&n<6.5){ float h=pland(p)*5.5,e=.003,t=length(vec2(pland(p+vec2(e,0.)),pland(p+vec2(0.,e)))*5.5-h)/e,d=abs(fract(h)-.5)/max(t,1.5),z=max(fwidth(p.x)+fwidth(p.y),1e-4); c=a*(.975+.05*br); c=mix(c,b*(.92+.16*br),clamp((.0042-d)/z+.5,0.,1.)*smoothstep(1.,4.,t)); }
  else if(n>6.5&&n<7.5){ c=a*(.975+.05*br); vec2 q=p-vec2(.05*sin(p.y*3.2+.5),0.); c=mix(c,b*.9,pcut(max(abs(q.x)-.0045-.004*(.5-p.y),abs(p.y+.03)-.46),br)); for(int i=0;i<11;i++){ float k=float(i),s=mod(k,2.)<.5?1.:-1.,L=.30-.013*k,y=-.36+.075*k,t=.62+.05*k; vec2 o=vec2(.05*sin(y*3.2+.5),y),d=k>9.5?vec2(0.,1.):vec2(cos(t)*s,sin(t)),u=p-o; float x=dot(u,d)/L,w=dot(u,vec2(-d.y,d.x)),f=abs(w)-.17*L*pow(max(0.,sin(3.1416*pow(clamp(x,0.,1.),.82))),.9); if(x>0.&&x<1.){ vec3 l=mix(b,mix(a,b,.52),fract(k*.37+.1)); l=mix(l,a,.55*smoothstep(.0032,.0012,abs(w))*step(x,.93)); c=mix(c,l*(.93+.14*br),pcut(f,br)); } } }
  else if(n>7.5&&n<8.5){ c=a*(.975+.05*br); vec2 q=p-vec2(0.,-.06); float r=q.y>0.?length(q):abs(q.x),k=floor((r-.055)/.092),f=fract((r-.055)/.092); vec3 l=mix(a,b,k<.5?1.:k<1.5?.34:k<2.5?.74:k<3.5?.18:.9); float d=max(max((f-.80)*.092,-f*.092),max(max(-k-.5,k-4.5),-q.y-.40)); c=mix(c,l*(.93+.14*br),pcut(d,br)); }
  else if(n>8.5&&n<9.5){ c=a*(.97+.06*br); for(int i=0;i<6;i++){ vec4 z=i==0?vec4(-.22,.20,.20,.26):i==1?vec4(.21,.29,.19,.17):i==2?vec4(.25,-.10,.15,.19):i==3?vec4(-.13,-.28,.29,.18):i==4?vec4(.05,.02,.13,.10):vec4(.27,-.41,.09,.09); float m=i==0?.72:i==1?.26:i==2?1.:i==3?.40:i==4?.88:.58; vec2 o=abs(p-z.xy)-z.zw; c=mix(c,mix(a,b,m)*(.93+.14*br),pcut(max(o.x,o.y),br)*.97); } }
  else if(n>9.5){ float x=p.x*.8+p.y*.6,y=p.y*.8-p.x*.6,h=(x+.34*sin(y*2.7+.9*sin(x*2.1))+.10*sin(y*6.1+1.))*4.6,k=floor(h),f=h-k,z=max(fwidth(h),1e-4); vec3 l=mix(a,b,fract(k*.382+.21)*.95),j=mix(a,b,fract((k+1.)*.382+.21)*.95); l*=1.-.16*smoothstep(.55,1.,f); c=mix(l,j,smoothstep(1.-z,1.,f))*(.94+.12*br); g=smoothstep(.035+z,.035,f)*step(.5,fract(k*.5)); }
  else { c=mix(b*.5,b*1.35,smoothstep(.1,.9,v.g)); c=mix(c,a,smoothstep(.52,1.,v.b*.55+v.g*.5)*.5)*(.88+.24*br); g=smoothstep(.26,.60,v.r)*(.75+.5*(br-.5)); }
  return vec4(mix(c,vec3(.78,.56,.28)*(.8+.4*br),g),g); }
#endif
`;
// what a pattern of one's own can use: line(d, w) = a soft-edged line, d away from its middle and w half its width; fill(d) = 1 where d is below nothing; vn, h21 = steady chance; hex(0xb98a4e) = a typed colour in the linear light everything here is counted in
export const OWNHEAD = `varying vec3 vP; float line(float d,float w){ float e=fwidth(d)+1e-5; return clamp((w-abs(d))/e+.5,0.,1.); } float fill(float d){ return clamp(.5-d/(fwidth(d)+1e-5),0.,1.); } vec3 hex(int v){ return toLin(vec3((ivec3(v)>>ivec3(16,8,0))&255)/255.); }\n`;
export const SURFACE = `vec3 c2=toLin(vKit.xyw),Ns=vec3(0.); vec2 fold=vec2(0.); float soft=0.,calm=1.; { vec2 gx=dFdx(q),gy=dFdy(q);
  if(id<.5){}
#ifdef CLOTH
  else if(id<34.5){ float L=id<29.5?id-1.:id<30.5?LAY_brushed.:id<31.5?LAY_cane.:id<32.5?LAY_terrazzo.:id<33.5?LAY_burl.:LAY_rug.,w=wide[int(L)+1]; vec4 t=cloth(vec3(q/w,L),gx/w,gy/w); vec2 b=t.rg*2.-1.; float k=1.;
    if(id<29.5){ soft=metal; metal=0.; calm=.45; /* from where one stands a weave is quiet: half its relief, and in the shade less still, while the wide folds stay */ b*=.6; if(vKit.w>.02){ vec4 z=cloth(vec3(q/1.15,LAY_folds.),gx/1.15,gy/1.15); fold=(z.rg*2.-1.)*vKit.w*1.5; } base*=mix(1.,t.b*1.6,.55); occ=mix(1.,.62+.45*t.a,.5); if(abs(L-LAY_leather.)<.5){ float m=vn(q*5.)*.6+vn(q*13.+4.)*.4; base*=mix(vec3(.86,.83,.80),vec3(1.10,1.11,1.12),m); ro=clamp(ro+.16*(.7-t.a),.2,1.); } else if(abs(L-LAY_velvet.)<.5||abs(L-LAY_suede.)<.5) base*=.90+.20*vn(q*3.1+7.); }
    else if(id<30.5){ base*=t.b*1.6; ro=clamp(rough+.22*(t.a-.5),.05,1.); k=1.6; }
    else if(id<31.5){ base*=t.b*1.6; base=mix(tint*.055,base,t.a); occ=mix(.6,1.,t.a); ro=mix(1.,rough,t.a); metal=0.; shine*=t.a; }
    else if(id<32.5){ float c=t.a; metal=0.; shine=1.; base*=t.b*1.6; if(c>.08) base=c<.38?mix(tint,c2,.9):c<.62?tint*vec3(1.22,1.2,1.16):c<.82?mix(tint,c2,.45):c2*.5; k=0.; }
    else if(id<33.5){ float v=clamp(t.b*1.6,0.,1.2); base=tint*mix(vec3(.24,.17,.13),vec3(1.75,1.60,1.36),v*v*(3.-2.*min(v,1.))*.9); k=0.; metal=0.; }
#ifdef RUGART
    else { metal=0.; shine=.2; soft=.5; ro=1.; float px=max(fwidth(q.x)+fwidth(q.y),1e-4),art=floor(rough*16.+.5); vec2 half9=floor((q+5.)/10.)*.02,r=art>3.5?rugold(q-half9*500.,half9,mod(art,2.),art>5.5,px*.7):rugart(q,art); float g=(1.-smoothstep(.004,.012+px,r.y))*min(1.,.02/px); base=mix(tint,c2,r.x)*t.b*1.6; base*=1.-.34*g; occ=(.62+.45*t.a)*(1.-.25*g); }
#endif
    if(k>0.){ b*=k; vec3 T=abs(N.y)>.7?vec3(1.,0.,0.):normalize(vec3(N.z,0.,-N.x)),B=cross(N,T); vec2 s=b*calm+fold; b+=fold; Nb=normalize(T*b.x+B*b.y+N*max(.2,sqrt(max(0.,1.-dot(b,b))))); Ns=normalize(T*s.x+B*s.y+N*max(.2,sqrt(max(0.,1.-dot(s,s))))); } }
#endif
#ifdef PICTURE
  else if(id>34.5&&id<35.5){ base=toLin(textureGrad(picture,q,gx,gy).rgb); metal=0.; shine=.45; ro=.78; }
#endif
#ifdef PAINTING
  else if(id<35.5){ vec2 u=vec2(.36,.72); vec4 a=painting(q,PAINTING,tint,c2,textureGrad(stone,q*u+vec2(.19,.33),gx*u,gy*u)); float w=wide[int(LAY_linen.)+1]; vec4 t=cloth(vec3(q/w,LAY_linen.),gx/w,gy/w),z=cloth(vec3(q/.5,LAY_brushed.),gx/.5,gy/.5); vec2 b=((t.rg+z.rg)*2.-2.)*.5; base=a.rgb*(.88+.12*t.b*1.6); metal=a.w*.9; shine=.4+.6*a.w; ro=mix(.92,.34,a.w); vec3 T=abs(N.y)>.7?vec3(1.,0.,0.):normalize(vec3(N.z,0.,-N.x)),B=cross(N,T); Nb=normalize(T*b.x+B*b.y+N); }
#endif
#ifdef OWN
  else if(id>35.5&&id<39.5){ vec3 c=tint,a=tint,b=c2; float r=rough,m=0.,h=0.,o=1.; vec4 t=vec4(.5,.5,.625,1.); shine=1.; vec2 u=q*100.; vec3 p=vP*100.; int k=int(id-35.5); if(k==0) own0(u,p,N,a,b,c,r,m,h,o,t);
#if OWN>1
    else if(k==1) own1(u,p,N,a,b,c,r,m,h,o,t);
#endif
#if OWN>2
    else if(k==2) own2(u,p,N,a,b,c,r,m,h,o,t);
#endif
#if OWN>3
    else own3(u,p,N,a,b,c,r,m,h,o,t);
#endif
    base=max(c,vec3(0.))*t.b*1.6; metal=clamp(m,0.,1.); ro=clamp(r,.03,1.); occ=clamp(o,0.,1.)*mix(.62+.45*t.a,1.,step(.99,t.a)); if(r>.85){ shine=.35; soft=.35; }
    vec3 dx=dFdx(vW),dy=dFdy(vW),r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1),hx=dFdx(h)*.001,hy=dFdy(h)*.001; vec3 g=sign(det)*(hx*r1+hy*r2); Nb=normalize(max(abs(det),1e-12)*N-g*min(1.,1.2*max(abs(det),1e-12)/max(length(g),1e-12))); vec2 w=t.rg*2.-1.; vec3 T=abs(N.y)>.7?vec3(1.,0.,0.):normalize(vec3(N.z,0.,-N.x)); Nb=normalize(Nb+T*w.x+cross(N,T)*w.y); }
#endif
#ifdef WOOD
  else if(id<51.5){ if(id>49.5){ float W=id<50.5?.30:.11,y=q.y/W,r=floor(y),f=fract(y),k=vKit.w*3.99,s=floor(k),o=fract(k)*2.4; if(id<50.5) f=mod(r,2.)<.5?f:1.-f; else { float h=h21(vec2(r,3.)); s=floor(h*3.99); o=h*7.; f=mix(.15,.85,f)*.37+.6*fract(h*9.); } vec2 sc=vec2(1./2.4,.25/W); if(id>50.5) sc.y*=.26; vec4 t=textureGrad(grain,vec2((q.x+o)/2.4,(s+mix(.015,.985,f))*.25),gx*sc,gy*sc),z=cloth(vec3(q/.34,LAY_brushed.),gx/.34,gy/.34);
    float dk=1.-smoothstep(.03,.30,dot(tint,vec3(.333))),late=t.r*(.42+.38*dk); base=tint*mix(vec3(1.17,1.16,1.14),vec3(.66,.58,.51),late); base*=(.80+.40*t.g)*(.78+.44*t.b)*(1.-.34*t.a)*(1.+.55*(z.b*1.6-1.)); base*=.95+.12*vn(vec2(q.x*.9+k*30.,y*.4)); if(id>50.5){ float e=min(fract(y),1.-fract(y))*W; base*=.86+.3*h21(vec2(r,8.)); occ=1.-.6*(1.-smoothstep(.0008,.0026+fwidth(q.y),e))*min(1.,.004/max(fwidth(q.y),.001)); } ro=clamp(rough+.16*t.r-.10+.12*t.a,.10,1.); } }
#endif
#ifdef MARBLE
  else if(id<63.5){ vec2 s=vec2(1./3.2,1./1.6); vec4 t=textureGrad(stone,q*s,gx*s,gy*s); metal=0.; shine=1.;
    if(id<60.5){ base=tint*mix(1.03,.90,t.g*.7); vec3 v=c2*mix(vec3(1.22,1.02,.74),vec3(.92,.95,1.),smoothstep(.25,.75,t.g)); base=mix(base,v,clamp(t.r*1.05,0.,.96)); }
    else if(id<61.5){ base=tint*mix(vec3(.80,.74,.665),vec3(1.11,1.10,1.085),t.b)*(.95+.1*t.g); base*=1.-.42*t.a; occ=1.-.35*t.a; ro=mix(rough,.9,t.a); }
    else if(id<62.5){ float v=t.b*.55+t.g*.45; base=mix(tint*vec3(1.12,1.04,.93),c2,smoothstep(.40,.80,v)*.85); base=mix(base,vec3(.90,.85,.76),t.r*.55); }
    else base=tint*(.93+.13*t.g)*(1.-.12*t.r)*(.97+.06*t.b); }
#endif
  }`.replace(/LAY_(\w+)\./g, (_, n) => NAMES.indexOf(n) + '.');
export const GLOW = `{ float g=1.-nv; 
#ifdef CLOTH
  if(soft>.9){ col*=.62+.38*g; col+=E*(base*1.5+.012)*pow(g,2.2)*1.15; } else if(soft>0.) col+=E*mix(base,vec3(dot(base,vec3(.34))),.2)*soft*g*g*1.1;
#endif
#ifdef TV
  if(id>44.5&&id<45.5){ if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) col+=dusk(q)*.48*mixEve; }
#endif
#ifdef MARBLE
  if(id>61.5&&id<62.5) col+=base*vec3(1.,.74,.44)*.17*(.45+.7*nv*nv)*mixEve;
#endif
#ifdef LAMP
  if(id>69.5){ float on=max(1.,18./max(.6,toneMappingExposure)); if(id<70.5) col+=base*vec3(1.,.64,.30)*mix(.10,.16*on,mixEve)*(.42+.72*nv*nv)+vec3(.017,.0070,.0022)*mixEve*(.35+.80*nv*nv)*(1.-smoothstep(.03,.25,dot(base,vec3(.333)))); else if(id<71.5){ float back=-dot(N,sunDir); col+=base*vec3(1.2,1.25,.5)*(E*.45+(back>0.&&SUN.r>0.?SUN*getShadowMask()*back*.24:vec3(0.))); /* light that shines through a leaf from behind */ col*=.8+.4*vn(vUv*vec2(9.,60.)); } else if(id>72.5){ /* the thick of a hedge: four layers of small leaves */ float g=.10; for(int i=0;i<4;i++){ float k=float(i); vec2 q=vUv*(19.-k*2.)+k*7.3,c=floor(q),f=fract(q)-.5+.3*(vec2(h21(c+3.),h21(c+9.))-.5); float r=h21(c+k)*6.283; f=mat2(cos(r),sin(r),-sin(r),cos(r))*f; g=mix(g,(.30+.24*k)*(.7+.6*h21(c+17.))*(.84+1.3*abs(f.y)),smoothstep(.46,.38,length(f*vec2(1.,2.2)))); } col*=mix(.62,g,1.-smoothstep(.015,.05,length(fwidth(vUv))))*(.75+.5*vn(vUv*3.)); } else col=col*mix(1.06,.30,mixEve)+vec3(1.,.50,.16)*mixEve*max(1.,1.4*on)*(.09+.17*nv*nv*nv); }
#endif
  }`;
