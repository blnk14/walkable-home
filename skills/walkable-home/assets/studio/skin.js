// Real-looking materials with stored light. One small shader draws every surface: stored daylight or lamplight + live sun with shadows + reflections of the room.
import * as THREE from 'three';
import { NOISE, SURF, picture, compiled, lamps } from './surfaces.js';
import { SURFACE, GLOW } from './fabrics.js';
import { FINISH } from './tone.js';
import { KIT } from './finishes.js';
export { NOISE, begin, drawn, compiled, firstUse, soonUsed, later, opened, withLamps } from './surfaces.js';
export { KIT } from './finishes.js';
export const uni = { // shared by everything that is drawn
  behind: { value: null }, behindAt: { value: new THREE.Vector2() }, paneMode: { value: 0 }, paneDone: { value: new THREE.Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 99, 99, 99, 99) }, mixEve: { value: 0 }, dice: { value: 0 }, flow: { value: new THREE.Vector3(1, -99, 99) } /* falling water: how much it runs, and between which heights */, gloss: { value: 1 }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color(0, 0, 0) }, sunOut: { value: 1 }, cut: { value: 99 }, mirror: { value: null }, mirrorMat: { value: new THREE.Matrix4() }, mirrorY: { value: -99 }, mirrorSize: { value: new THREE.Vector2(1, 1) }, mirrorLod: { value: 8 }, mirrorSoft: { value: 1 }, glass: { value: null }, glassMat: { value: new THREE.Matrix4() }, glassPlane: { value: new THREE.Vector4(0, 0, 0, 99) }, room: { value: null }, roomAt: { value: new THREE.Vector3() }, roomLod: { value: 6 }, facing: { value: new THREE.Vector3() }, roomLo: { value: new THREE.Vector3(-50, -50, -50) }, roomHi: { value: new THREE.Vector3(50, 50, 50) }, lampCol: { value: new THREE.Color(1, 1, 1) }, capCol: { value: new THREE.Color('#5a5f61') }, time: { value: 0 }, toMirror: { value: 0 }, raw: { value: 0 }, exposure: { value: 1 }, outside: { value: new THREE.Vector3(1, 1, 1) }, punch: { value: new THREE.Vector2(1.12, 1.08) }, warm: { value: new THREE.Color(1, 1, 1) }, fire: { value: new THREE.Vector4(0, 0, 0, 0) }
};
const dec = r => [r[0], r[1] - r[0]];
// stored pictures hold brightness in small steps. This turns one into smooth light, mixing each point with its neighbours
// size = [width, height] of the stored picture. The texture is there at once, pour() fills it when the picture has arrived
let melter; export function melt(renderer, size, r) { melter ||= (() => { const m = { cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene: new THREE.Scene(), quad: new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { pic: { value: null }, r: { value: new THREE.Vector2() } }, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D pic; uniform vec2 r; void main(){ ivec2 p=ivec2(gl_FragCoord.xy),s=textureSize(pic,0)-1; vec3 c=vec3(0.); for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) c+=texelFetch(pic,clamp(p+ivec2(i,j),ivec2(0),s),0).rgb*(i==0?.5:.25)*(j==0?.5:.25); gl_FragColor=vec4(exp2(c*r.y+r.x),1.); }' })) }; m.quad.frustumCulled = false; m.scene.add(m.quad); m.ready = compiled(renderer, [m.quad.material], m.cam); return m; })();
  const t = new THREE.WebGLRenderTarget(size[0], size[1], { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }), u = melter.quad.material.uniforms;
  return { target: t, texture: t.texture, async pour(pic) { await melter.ready; const was = renderer.getRenderTarget(); u.pic.value = pic; u.r.value.set(...r); renderer.setRenderTarget(t); renderer.render(melter.scene, melter.cam); renderer.setRenderTarget(was); u.pic.value = null; pic.dispose(); } }; }
// ---- the shader
export const CORE = `
#include <tonemapping_pars_fragment>
uniform float raw,sunOut,toMirror,mixEve,dice,gloss,cut,mirrorY,mirrorLod,mirrorSoft,roomLod,time; uniform vec3 flow,outside,sunDir,sunCol,roomAt,roomLo,roomHi,capCol,lampCol,warm; uniform vec2 mirrorSize,punch; uniform vec4 fire; uniform mat4 mirrorMat; uniform samplerCube room; uniform sampler2D mirror;
uniform sampler2D glass; uniform mat4 glassMat; uniform vec4 glassPlane;
vec3 unlog(vec3 c,vec2 r){ return exp2(c*r.y+r.x); }
vec3 toLin(vec3 c){ return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); }
vec3 toShow(vec3 c){ return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); }
${FINISH}
vec2 envAB(float r,float nv){ vec4 q=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04); float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y; return vec2(-1.04,1.04)*a+q.zw; }
vec3 roomLook(vec3 p,vec3 r,float rough){ r+=vec3(1e-5); p=mix(p,clamp(p,roomLo+vec3(.35),roomHi-vec3(.35)),smoothstep(vec3(0.),vec3(.3),max(roomLo-p,p-roomHi))); vec3 a=(roomHi-p)/r,b=(roomLo-p)/r,c=max(a,b); float t=max(0.,min(min(c.x,c.y),c.z)); return textureLod(room,p+r*t-roomAt,rough*(1.7-.7*rough)*roomLod).rgb; }`;
export const uniforms = extra => Object.assign({}, lamps, uni, { toneMappingExposure: uni.exposure }, extra);
const FRAG = (surface, extra = '') => `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 vW,vN; varying vec2 vUv;
#ifdef SEE
uniform float see;
#endif
#ifdef CAP
varying float vCap;
#endif
#ifdef HOUSE
uniform vec4 way; // x: family of surface, y: what it adds at the end, z: 1 = a floor that mirrors, w: 1 = outside
#define MIRRORS way.z>.5
#define OUTSIDE way.w
#else
#ifdef MIRROR
#define MIRRORS true
#else
#define MIRRORS false
#endif
#ifdef OUT
#define OUTSIDE 1.
#else
#define OUTSIDE 0.
#endif
#endif
#ifdef AIR
precision highp sampler3D; precision highp sampler2DArray; uniform sampler3D air,eir; uniform sampler2DArray weave; uniform float wide[16]; uniform vec3 airAt,airN; uniform vec2 airS,airR,eirR; uniform float openK; uniform vec3 od0,od1,od2,od3,oe0,oe1,oe2,oe3; varying float vAo; flat varying float vOpen; flat varying vec4 vDye,vKit; flat varying vec3 vLo,vHi;
#else
uniform float rough,metal,shine; uniform vec3 tint,look,tint2,more;
uniform sampler2D map,bump,dayMap,eveMap; varying vec2 vLm; varying vec3 vDay,vEve;
#endif
${NOISE.split('\n')[0]}
${CORE}
#ifdef AIR
vec3 lean3(vec3 c0,vec3 x,vec3 y,vec3 z,vec3 n){ vec3 r1=vec3(dot(vec3(x.r,y.r,z.r)*2.-1.,n),dot(vec3(x.g,y.g,z.g)*2.-1.,n),dot(vec3(x.b,y.b,z.b)*2.-1.,n)); vec3 len=vec3(length(vec3(x.r,y.r,z.r)*2.-1.),length(vec3(x.g,y.g,z.g)*2.-1.),length(vec3(x.b,y.b,z.b)*2.-1.))*1.5; len=min(len,vec3(.95)); vec3 q=.5*(1.+r1*1.5/max(len,vec3(1e-3))); vec3 p=1.+2.*len,a=(1.-len)/(1.+len); return c0*(a+(1.-a)*(p+1.)*pow(clamp(q,0.,1.),p)); }
vec3 airOf(sampler3D a,vec3 t,vec2 r,vec3 n){ t.z*=.25; return lean3(unlog(texture(a,t).rgb,r),texture(a,t+vec3(0.,0.,.25)).rgb,texture(a,t+vec3(0.,0.,.5)).rgb,texture(a,t+vec3(0.,0.,.75)).rgb,n); } // the average and three leanings, one above the other in one picture
vec3 airLight(vec3 at,vec3 n){ vec3 p=clamp(at,vLo,vHi); vec3 t=((p-airAt)/vec3(airS.x,airS.y,airS.x)+.5)/airN; t=t.xzy; vec3 d=vec3(0.),e=vec3(0.); if(mixEve<1.) d=airOf(air,t,airR,n); if(mixEve>0.) e=airOf(eir,t,eirR,n); d=mix(d,e,mixEve);
  // beyond the stored points: the further from the house, the more of the open sky there is
  if(vOpen>.5&&openK>0.){ vec2 far=max(max(airAt.xz-at.xz,at.xz-airAt.xz-(airN.xz-1.)*airS.x),0.); float r=length(far); if(r>0.) d=mix(d,mix(lean3(od0,od1,od2,od3,n),lean3(oe0,oe1,oe2,oe3,n),mixEve),openK*(1.-.6366*atan(3.,r))); }
  return d*PI; }
#else
vec3 bumped(vec3 N,vec2 uv,float k){ vec3 b=vec3(texture2D(bump,uv).xy*2.-1.,0.); b.z=sqrt(max(0.,1.-dot(b.xy,b.xy))); b.xy*=k; vec3 T=abs(N.y)>.7?vec3(1.,0.,0.):normalize(vec3(N.z,0.,-N.x)),B=cross(N,T); return normalize(T*b.x+B*b.y+N*b.z); }
#endif
void main(){
#ifdef CAP
  if(vCap>0.){ if(raw>.5) discard; gl_FragColor=vec4(vec3(.318,.310,.297)*mix(1.,.42,mixEve),1.); return; }
#endif
#ifndef AIR
  if(vW.y>cut) discard;
#if !defined(CAP)&&!defined(SEE)
  if(!gl_FrontFacing&&cut<50.){ gl_FragColor=vec4(toShow(capCol),1.); return; } // only a house cut open shows its insides; thin parts seen from behind look like their front
#endif
#else
  vec3 tint=toLin(vDye.rgb); float rough=vDye.a,metal=vKit.x,shine=vKit.y,id=floor(vKit.z*255.+.5); if(id>33.5&&id<35.5){ metal=0.; shine=.3; }
#endif
  vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.),V=normalize(cameraPosition-vW),base=tint,Nb=N; float ro=rough,occ=1.,solid=0.; /* solid: extra opacity a see-through surface can add */ vec2 q=vUv,lean=vec2(0.);
  ${surface}
  vec3 E;
#ifdef AIR
  if(dot(Ns,Ns)<.5) Ns=Nb; { vec3 a=clamp(base,0.,.9); float s=mix(1.,vAo,.92); E=airLight(vW+N*.12,Ns)/PI*max(vec3(s),((s*(2.0404*a-.3324)-4.7951*a+.6417)*s+2.7552*a+.6903)*s); } /* light bounces about in a hollow, the paler the cloth the more: without this a cream sofa gets brown corners */
#else
  if(vLm.x<0.) E=mix(vDay,vEve,mixEve)/PI; else { E=vec3(0.); if(mixEve<1.) E+=(1.-mixEve)*texture2D(dayMap,vLm).rgb; if(mixEve>0.) E+=mixEve*texture2D(eveMap,vLm).rgb; E/=PI; }
#endif
  vec3 SUN=sunCol; // seen from inside, a patch of sun on the floor is held back so that wood stays wood. The garden keeps its sun
#ifdef AIR
  if(vOpen>.5) SUN*=sunOut;
#else
  if(OUTSIDE>.5) SUN*=sunOut;
#endif
  float sd=max(dot(Nb,sunDir),0.),sh=sd>0.&&SUN.r>0.?getShadowMask():0.; vec3 F0=mix(vec3(.04),base,metal),col=base*(1.-metal)*(E*occ+SUN*sh*sd/PI);
  if(fire.w>0.){ vec3 l=fire.xyz-vW; float d=dot(l,l); if(d<30.) col+=base*(1.-metal)*vec3(1.,.46,.15)*fire.w*(.93+.07*sin(time*8.3)*sin(time*5.1+1.))*max(dot(Nb,l)*inversesqrt(d)*.8+.2,0.)/(d+.4)*(1.-d/30.)*occ; } // a fire table in the evening
  float nv=max(dot(Nb,V),.02); vec2 ab=envAB(ro,nv); vec3 R=reflect(-V,Nb),env;
#ifndef AIR
  if(MIRRORS&&abs(vW.y-mirrorY)<.03){ vec4 m=mirrorMat*vec4(vW,1.); vec2 s=m.xy/m.w; float dist=length(cameraPosition-vW),c0=textureLod(mirror,s,2.).a,far=clamp(c0/(c0+dist),0.,1.),rad=ro*ro*.95*far*mirrorSoft; s+=lean*far; vec2 rr=vec2(mirrorSize.y/mirrorSize.x*max(.3,nv),1.15)*rad; float lod=clamp(log2(max(rad*mirrorSize.y*.62,1.)),.6,mirrorLod); vec3 sum=vec3(0.);
    for(int i=0;i<7;i++){ float a=float(i)*2.39996,r=sqrt(float(i)/6.); sum+=min(textureLod(mirror,s+vec2(cos(a),sin(a))*r*rr,lod).rgb,vec3(9.)); } env=sum/7.; env=mix(env,vec3(dot(env,vec3(.2126,.7152,.0722)))*vec3(1.03,1.,.94),mix(.45,.1,mixEve)); } else
#endif
  if(abs(dot(glassPlane.xyz,vW)-glassPlane.w)<.016&&dot(N,glassPlane.xyz)>.995&&ro<.2){ /* a looking glass, a screen, a polished top: it shows the real room, drawn from the other side (makeGlass) */ vec4 g=glassMat*vec4(vW,1.); vec2 s=g.xy/g.w; float rad=ro*ro*.7; if(rad<.004) env=textureLod(glass,s,0.).rgb; else { float lod=log2(max(1.,rad*float(textureSize(glass,0).y)*.45)); env=vec3(0.); for(int i=0;i<7;i++){ float a=float(i)*2.39996+dice*6.283,r=sqrt((float(i)+.5)/7.)*rad; env+=textureLod(glass,s+vec2(cos(a),sin(a))*r,lod).rgb; } env/=7.; } } else { env=roomLook(vW,R,ro); float dull9=smoothstep(.03,.14,ro); /* a looking glass shows the room as it is: neither paler nor brighter where a lamp shines on it */
#ifdef SEE
    dull9=1.; // a window pane keeps it soft
#endif
   
    env=mix(env,vec3(dot(env,vec3(.2126,.7152,.0722)))*vec3(1.03,1.,.94),.4*dull9*(1.-mixEve)*(1.-OUTSIDE));
#ifdef AIR
    env*=mix(.6,1.,gloss);
#else
    env*=gloss;
#endif
     env*=mix(1.,clamp(dot(E,vec3(1.))/max(dot(textureLod(room,Nb,roomLod).rgb,vec3(1.)),.02),.15,1.5),dull9); }
  col+=env*(F0*ab.x+ab.y)*shine*occ;
  if(sh>0.&&shine>.6){ vec3 H=normalize(V+sunDir); float a=max(ro*ro,.03),nh=max(dot(Nb,H),0.),d=nh*nh*(a*a-1.)+1.; col+=SUN*sh*sd*min(a*a/(PI*d*d),30.)*.25/max(.1,mix(1.,nv*sd,.8))*(F0+(1.-F0)*pow(1.-max(dot(H,V),0.),5.)); }
  ${extra}
#ifdef AIR
  if(vOpen>.5) col*=outside;
#else
  if(OUTSIDE>.5) col*=outside;
#endif
  if(cut<50.&&mixEve>0.) col.b-=mixEve*.8*max(0.,col.b-base.b*max(col.r/max(base.r,.02),col.g/max(base.g,.02))); // from above, dusk may not turn a white frame blue
  if(toMirror>.5) col=min(col,vec3(3.)); // a thin bright lamp would break into dots in the small picture used for the floor
  gl_FragColor=finish(col,toMirror>.5?length(vW-cameraPosition)*max(0.,vW.y-mirrorY)/max(vW.y-cameraPosition.y,.01):1.);
#ifdef SEE
  gl_FragColor.a=clamp(see+solid+(1.-see)*pow(1.-nv,4.)*.7,0.,1.);
#endif
#ifdef CAP
  if(cut<50.&&raw<.5) gl_FragColor.rgb=mix(vec3(.318,.310,.297)*mix(1.,.42,mixEve),gl_FragColor.rgb,smoothstep(.03,.16,dot(vDay,vec3(.333)))*smoothstep(0.,CAP,-vCap)); // ground buried under steps and behind walls never saw light: draw it as cut earth. Where the hill rises into the cut it fades out, so the edge does not look torn
#endif
}`;
const VERT = `#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vW,vN; varying vec2 vUv;
#ifdef AIR
attribute float ao; attribute vec4 dye,kit; varying float vAo; flat varying float vOpen; flat varying vec4 vDye,vKit; flat varying vec3 vLo,vHi; uniform sampler2D zones; uniform vec4 zoneAt; uniform vec3 airAt,airN,sunDir; uniform vec2 airS;
#else
attribute vec2 lmUv; attribute vec3 ownDay; attribute vec3 ownEve; uniform vec2 ownD,ownE; varying vec2 vLm; varying vec3 vDay,vEve;
#endif
#ifdef CAP
uniform float cut; varying float vCap;
#endif
#ifdef OWN
varying vec3 vP;
#endif
void main(){ vUv=uv;
#ifdef OWN
vP=position;
#endif
#ifdef AIR
vAo=ao; vDye=dye; vKit=kit; vec4 z=texture2D(zones,(modelMatrix[3].xz-zoneAt.xy)*zoneAt.zw); vOpen=step(500.,z.x); z.x-=1000.*vOpen; vLo=vec3(z.x,airAt.y,z.y); vHi=vec3(z.z,airAt.y+(airN.y-1.)*airS.y,z.w);
#else
vLm=lmUv; vDay=exp2(ownDay*ownD.y+ownD.x); vEve=exp2(ownEve*ownE.y+ownE.x);
#endif
#include <beginnormal_vertex>
#include <defaultnormal_vertex>
#ifdef AIR
if(abs(kit.z*255.-71.)<.6&&dot(mat3(modelMatrix)*objectNormal,sunDir)<0.) transformedNormal=-transformedNormal; // a leaf must not stand in its own light
#endif
#include <begin_vertex>
#ifdef CAP
vCap=transformed.y-cut; transformed.y=min(transformed.y,cut-.004);
#endif
#include <project_vertex>
vec4 worldPosition=modelMatrix*vec4(transformed,1.); vW=worldPosition.xyz; vN=normalize(mat3(modelMatrix)*objectNormal);
#ifdef CAP
if(cut<50.&&dot(vN,cameraPosition-vW)<0.) gl_Position=projectionMatrix*viewMatrix*vec4(vW+normalize(cameraPosition-vW)*.004,1.); // the inside of a cut wall and the back of a wardrobe against it lie in one plane: the wall wins
#endif
#include <shadowmap_vertex>
}`;
// Preparing a program takes a computer up to a second, and a home has many surfaces. So they share programs that know several families, also those of the finishes one can still pick: changing a floor then needs no preparing. But the time grows faster than the text: one program for all ten families of a big home took six seconds. So each holds a handful of them (MOST letters), and the computer gets them ready side by side. now: what the home shows, more: what one can still pick. Only what is drawn in another way keeps its own: see-through things, mirrors on a wall, ground that is cut open
const MOST = 4500, alone = s => !!(s.see || s.glass || s.surf === 'grass' || s.surf === 'rock'); let sets9 = []; const setOf = (f, e) => sets9.find(g => g.fam.includes(f) && g.end.includes(e));
export function shareSkins(now, more = []) { const pairs = new Map([['flat|', { f: 'flat', e: '', soon: true }]]), pick = (codes, at) => codes.map((c, i) => `${i ? 'else ' : ''}if(${at}<${i}.5){ ${c} }`).join('\n  '); sets9 = [];
  for (const [list, soon] of [[now, true], [more, false]]) for (const s of list) if (s && !alone(s)) { const f = s.surf || 'flat', e = s.extra || ''; if (!pairs.has(f + '|' + e)) pairs.set(f + '|' + e, { f, e, soon }); }
  for (const q of [...pairs.values()].sort((a, b) => b.soon - a.soon || (a.f < b.f ? -1 : a.f > b.f ? 1 : a.e.length - b.e.length))) { const adds = g => (g.fam.includes(q.f) ? 0 : SURF[q.f].length) + (g.end.includes(q.e) ? 0 : q.e.length); let g = sets9.filter(g => g.size + adds(g) <= MOST && (g.soon === q.soon || adds(g) < 160)).sort((a, b) => adds(a) - adds(b))[0]; if (!g) sets9.push(g = { fam: [], end: [''], size: 0, soon: q.soon, all: [] }); g.size += adds(g); g.all.push(q); if (!g.fam.includes(q.f)) g.fam.push(q.f); if (!g.end.includes(q.e)) g.end.push(q.e); }
  for (const g of sets9) g.frag = FRAG(pick(g.fam.map(k => SURF[k]), 'way.x'), g.end.length > 1 ? 'if(way.y>.5){ ' + pick(g.end, 'way.y') + ' }' : '').replace('TONE', TONE); }
// one surface for each program that the home does not show yet: they are prepared when the first picture stands
export const spareSkins = more => sets9.filter(g => !g.soon).map(g => g.all.find(q => setOf(q.f, q.e) === g)).filter(Boolean).map(q => skin({ surf: q.f, extra: q.e, ...more }));
export function skin({ surf = 'flat', see = 0, color = '#ffffff', color2 = '#808080', more = [0, 0, 0], rough = .8, metal = 0, shine = 1, pic = null, look = [0, 0, 0], mirror = false, glass = false, extra = '', out = false, albedo, thru, page, own }) {
  const set = !alone({ see, glass, surf }) && setOf(surf, extra), one = !!set, at = one && [set.fam.indexOf(surf), set.end.indexOf(extra)];
  const m = new THREE.ShaderMaterial({ ...(see ? { transparent: true, depthWrite: false } : {}), uniforms: uniforms({ ...(see ? { see: { value: see } } : {}), ...(one ? { way: { value: new THREE.Vector4(...at, +mirror, +out) } } : {}), dayMap: { value: page?.day }, eveMap: { value: page?.eve }, ownD: { value: new THREE.Vector2(...own.day.r) }, ownE: { value: new THREE.Vector2(...own.eve.r) }, map: { value: picture(pic || 'paint').map }, bump: { value: picture(pic || 'paint').bump }, tint2: { value: new THREE.Color(color2) }, more: { value: new THREE.Vector3(...more) }, rough: { value: rough }, metal: { value: metal }, shine: { value: shine }, look: { value: new THREE.Vector3(...look) }, tint: { value: new THREE.Color(color) } }), vertexShader: VERT, fragmentShader: one ? set.frag : FRAG(SURF[surf], extra).replace('TONE', TONE), lights: true, side: THREE.DoubleSide, toneMapped: false, defines: one ? { HOUSE: 1 } : { ...(see ? { SEE: 1 } : {}), ...(mirror ? { MIRROR: 1 } : {}), ...(glass ? { GLASS: 1 } : {}), ...(out ? { OUT: 1 } : {}), ...(surf === 'grass' ? { CAP: '.9' } : surf === 'rock' ? { CAP: '.3' } : {}) } }); m.mirrors = mirror; m.about = { colour: albedo || color, thru, metal, extra }; return m;
}
export function airSkin(G, { weave, wide, zones, zoneAt }, has) { // has: which kinds of material this program knows
  return new THREE.ShaderMaterial({ uniforms: uniforms({ weave: { value: weave }, wide: { value: wide }, zones: { value: zones }, zoneAt: { value: zoneAt }, air: { value: G.dayT }, eir: { value: G.eveT }, openK: { value: G.open ? 1 : 0 }, ...Object.fromEntries([0, 1, 2, 3].flatMap(i => [['od' + i, 'day'], ['oe' + i, 'eve']].map(([n, k]) => [n, { value: new THREE.Vector3(...(G.open ? G.open[k].slice(i * 3, i * 3 + 3) : [0, 0, 0])) }]))), airAt: { value: new THREE.Vector3(G.x0, G.y0, G.z0) }, airN: { value: new THREE.Vector3(G.nx, G.ny, G.nz) }, airS: { value: new THREE.Vector2(G.s, G.sy) }, airR: { value: G.dayV ||= new THREE.Vector2(...G.dayR) }, eirR: { value: G.eveV ||= new THREE.Vector2(...G.eveR) } /* one for all: the range can change */ }), vertexShader: VERT, fragmentShader: FRAG(SURFACE, GLOW).replace('TONE', TONE), lights: true, side: THREE.DoubleSide, toneMapped: false, defines: { AIR: 1, ...has } });
}
export let TONE = 'AgXToneMapping';
const deep = depthWrite => new THREE.ShaderMaterial({ uniforms: uni, colorWrite: false, depthWrite, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: .5, polygonOffsetUnits: 2, vertexShader: 'uniform float cut; attribute vec4 ownDay; varying float y; void main(){ vec3 p=position; if(ownDay.w>.5) p.y=min(p.y,cut-.004); y=(modelMatrix*vec4(p,1.)).y; vec4 mvPosition=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mvPosition; }', fragmentShader: 'uniform float cut; varying float y; void main(){ if(y>cut||y<-9.3) discard; gl_FragColor=vec4(1.); }' });
let thin, faint; export const bare = () => thin ||= deep(true), ghost = () => faint ||= deep(false); // ghost: leaves no depth either. For a ceiling that is taken off to look in from above: it still throws its shadow, but hides nothing
let pane; export function glass() { return pane ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: Object.assign({}, uni, { toneMappingExposure: uni.exposure }), vertexShader: 'varying vec3 vW,vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `#include <common>
varying vec3 vW,vN; ${CORE.replace('TONE', TONE)} uniform float paneMode; uniform highp sampler2D behind; uniform vec2 behindAt; uniform mat4 paneDone; bool lies(vec4 q){ return abs(dot(q.xyz,vW)-q.w)<.08&&abs(dot(vN,q.xyz))>.9; }
void main(){ if(vW.y>cut) discard; vec3 V=normalize(cameraPosition-vW),N=normalize(vN),env; if(dot(N,V)<0.) N=-N; float f=.04+.96*pow(1.-max(dot(N,V),0.),5.); f=clamp(f*2.6,0.,.85); /* two panes with air in between: four sides that mirror */
  if(paneMode>1.5){ /* the real room, or the real garden, drawn from the other side of the pane (makeGlass) */ if(!lies(glassPlane)) discard; vec4 g=glassMat*vec4(vW,1.); env=textureLod(glass,g.xy/g.w,0.).rgb;
    /* what lies behind the glass and what it mirrors add up as light, not as colours: back through the roll-off of FINISH (tone.js), together, and through it again. So a bright room shows in a dark window, and hardly in a bright one */
    vec3 c=toLin(texelFetch(behind,ivec2(gl_FragCoord.xy-behindAt),0).rgb),q=1.-c,e=1.25*q-.15,v=mix(c,.4+.6*(sqrt(max(e*e-2.08*q*(q-.6),vec3(0.)))-e)/(1.04*q+.002),step(.4,c)); v=v*(1.-f)+min(env,vec3(60.))*warm*(toneMappingExposure*mix(.78,.87,mixEve)*f); vec3 u=max(v-.4,0.)/.6; gl_FragColor=vec4(toShow(min(v,1.-(.6+.15*u)/(1.+(1.25+.52*u)*u))),1.); return; } else { if(paneMode>.5) for(int i=0;i<4;i++) if(lies(paneDone[i])) discard; env=roomLook(vW,reflect(-V,N),.0); }
  gl_FragColor=vec4(finish(min(env,vec3(6.)),1.).rgb,f); }` }); }

// ---- reflections in the floor: the room drawn once more from below, at half size
const none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); none.needsUpdate = true;
export function makeMirror(renderer, scene) {
  const rts = new Map(), make = () => new THREE.WebGLRenderTarget(64, 64, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 0 }), vc = new THREE.PerspectiveCamera(), plane = new THREE.Plane(), cp = new THREE.Vector4(), qv = new THREE.Vector4(), n = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), t = new THREE.Vector3();
  uni.mirror.value = none; return { free() { for (const r of rts.values()) r.dispose(); }, off() { uni.mirror.value = none; uni.mirrorY.value = -99; }, draw(cam, y, area = 2e5, hide = [], skip = null) { /* skip: what is known not to show in it */
    const h = Math.max(8, Math.round(Math.sqrt(area / cam.aspect) / 8) * 8), w = Math.max(8, Math.round(h * cam.aspect / 8) * 8), rt = rts.get(area) || rts.set(area, make()).get(area); if (rt.width !== w || rt.height !== h) rt.setSize(w, h); uni.mirrorSize.value.set(w, h); uni.mirrorSoft.value = 1; uni.mirrorLod.value = Math.min(7, Math.floor(Math.log2(Math.max(w, h))));
    cam.updateMatrixWorld(); a.setFromMatrixPosition(cam.matrixWorld); if (a.y <= y + .01) return; vc.position.set(a.x, 2 * y - a.y, a.z); t.set(0, 0, -1).transformDirection(cam.matrixWorld); t.y = -t.y; vc.up.set(0, 1, 0).transformDirection(cam.matrixWorld); vc.up.y = -vc.up.y; vc.up.multiplyScalar(-1); vc.up.negate(); vc.lookAt(vc.position.x + t.x, vc.position.y + t.y, vc.position.z + t.z); vc.near = cam.near; vc.far = cam.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(cam.projectionMatrix).elements[8] *= -1; /* left and right change places in a mirror */
    uni.mirrorMat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    plane.setFromNormalAndCoplanarPoint(n, a.set(0, y + .002, 0)).applyMatrix4(vc.matrixWorldInverse); cp.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const P = vc.projectionMatrix; qv.x = (Math.sign(cp.x) + P.elements[8]) / P.elements[0]; qv.y = (Math.sign(cp.y) + P.elements[9]) / P.elements[5]; qv.z = -1; qv.w = (1 + P.elements[10]) / P.elements[14]; cp.multiplyScalar(2 / cp.dot(qv)); P.elements[2] = cp.x; P.elements[6] = cp.y; P.elements[10] = cp.z + 1; P.elements[14] = cp.w; vc.projectionMatrixInverse.copy(P).invert();
    const was = hide.map(m => m.visible); hide.forEach(m => m.visible = false); const keep = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate; uni.mirror.value = none; uni.toMirror.value = uni.raw.value = 1; uni.mirrorY.value = y; renderer.setRenderTarget(rt); renderer.clear(); if (renderer.steps) renderer.steps.skip = skip; renderer.render(scene, vc); if (renderer.steps) renderer.steps.skip = null; renderer.setRenderTarget(keep); uni.toMirror.value = uni.raw.value = 0; uni.mirror.value = rt.texture; hide.forEach((m, i) => m.visible = was[i]); renderer.shadowMap.autoUpdate = auto; } };
}
// ---- a flat mirror, a screen that is off, a polished stone top: what it shows is the room drawn from the place where one's mirror image stands. g: n and d of its plane, ro = how rough, see = the corners of the part one can see. Only that part is drawn, with as many dots as it has in the picture (dots: how many a whole side has)
export function makeGlass(renderer, scene) {
  const vc = new THREE.PerspectiveCamera(), plane = new THREE.Plane(), cp = new THREE.Vector4(), qv = new THREE.Vector4(), a = new THREE.Vector3(), t = new THREE.Vector3(), flip = (v, n, d = 0) => v.addScaledVector(n, -2 * (n.dot(v) - d)), sizes = new Map();
  const picture = (w, h, soft) => { const k = w + 'x' + h + soft; let rt = sizes.get(k); sizes.delete(k); rt ||= new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, generateMipmaps: soft, minFilter: soft ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter, samples: 0 }); sizes.set(k, rt); if (sizes.size > 4) { const [k, old] = sizes.entries().next().value; sizes.delete(k); old.dispose(); } return rt; };
  return { free() { for (const r of sizes.values()) r.dispose(); sizes.clear(); }, off() { uni.glass.value = none; uni.glassPlane.value.set(0, 0, 0, 99); }, draw(cam, g, dots) {
    cam.updateMatrixWorld(); vc.position.copy(flip(a.setFromMatrixPosition(cam.matrixWorld), g.n, g.d)); flip(t.set(0, 0, -1).transformDirection(cam.matrixWorld), g.n); flip(vc.up.set(0, 1, 0).transformDirection(cam.matrixWorld), g.n); vc.lookAt(vc.position.x + t.x, vc.position.y + t.y, vc.position.z + t.z); vc.near = cam.near; vc.far = cam.far; vc.updateMatrixWorld(); const P = vc.projectionMatrix.copy(cam.projectionMatrix); P.elements[8] *= -1; /* left and right change places in a mirror */
    let x0 = 1, x1 = -1, y0 = 1, y1 = -1; for (const c of g.see) { a.copy(c).applyMatrix4(vc.matrixWorldInverse); if (a.z > -.05) { x0 = y0 = -1; x1 = y1 = 1; break; } a.applyMatrix4(P); x0 = Math.min(x0, a.x); x1 = Math.max(x1, a.x); y0 = Math.min(y0, a.y); y1 = Math.max(y1, a.y); } const m = 12 / dots; x0 = Math.max(-1, x0 - m); y0 = Math.max(-1, y0 - m); x1 = Math.min(1, x1 + m); y1 = Math.min(1, y1 + m); if (x1 <= x0 || y1 <= y0) { this.off(); return 0; }
    const size = v => Math.max(64, Math.min(1024, Math.ceil(v / 2 * dots / 64) * 64)), w = size(x1 - x0), h = size(y1 - y0), sx = 2 / (x1 - x0), sy = 2 / (y1 - y0), e = P.elements, rt = picture(w, h, g.ro > .06);
    e[0] *= sx; e[8] = e[8] * sx + (x0 + x1) / 2 * sx; e[5] *= sy; e[9] = e[9] * sy + (y0 + y1) / 2 * sy; /* only that part, and all of it */ uni.glassMat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(P).multiply(vc.matrixWorldInverse);
    plane.setFromNormalAndCoplanarPoint(g.n, a.copy(g.n).multiplyScalar(g.d + .004)).applyMatrix4(vc.matrixWorldInverse); cp.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); qv.x = (Math.sign(cp.x) + e[8]) / e[0]; qv.y = (Math.sign(cp.y) + e[9]) / e[5]; qv.z = -1; qv.w = (1 + e[10]) / e[14]; cp.multiplyScalar(2 / cp.dot(qv)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w; vc.projectionMatrixInverse.copy(P).invert();
    const keep = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate, m9 = uni.mirror.value, y9 = uni.mirrorY.value; renderer.shadowMap.autoUpdate = false; this.off(); uni.mirror.value = none; uni.mirrorY.value = -99; uni.toMirror.value = uni.raw.value = 1; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, vc); renderer.setRenderTarget(keep); uni.toMirror.value = uni.raw.value = 0; uni.mirror.value = m9; uni.mirrorY.value = y9; renderer.shadowMap.autoUpdate = auto; uni.glass.value = rt.texture; uni.glassPlane.value.set(g.n.x, g.n.y, g.n.z, g.d); return w * h; } };
}
// ---- small all-round pictures of the rooms, for the shine on metal, glass and furniture. One side is drawn per frame, so walking never stutters
export function makeProbes(renderer, scene, keep = 6) {
  const have = new Map(), spare = [], eye = new THREE.CubeCamera(.05, 260, null), cube = size => ({ size, rt: new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, ...(renderer.core?.same && renderer.getContext().getExtension('EXT_color_buffer_float') ? { format: THREE.RGBFormat } : {}) /* three colours in 32 bits: a room as a shiny thing mirrors it needs no more */, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), at: new THREE.Vector3(), lo: new THREE.Vector3(), hi: new THREE.Vector3() }); let now = null, round = 0; const jobs = new Map(); /* pictures that are only half finished. Two rooms may be asked for in turn, and neither starts again because of the other */ blank ||= new THREE.WebGLCubeRenderTarget(1); uni.room.value = blank.texture;
  const use = p => { now = p; uni.room.value = p.rt.texture; uni.roomAt.value.copy(p.at); uni.roomLo.value.copy(p.lo); uni.roomHi.value.copy(p.hi); uni.roomLod.value = 6 + Math.log2(p.size / 128); };
  function side(job) { const { p, face } = job, was = { t: renderer.getRenderTarget(), r: uni.room.value, m: uni.mirror.value, y: uni.mirrorY.value, c: uni.cut.value, g: uni.gloss.value }; if (eye.coordinateSystem !== renderer.coordinateSystem) { eye.coordinateSystem = renderer.coordinateSystem; eye.updateCoordinateSystem(); } eye.position.copy(p.at); eye.updateMatrixWorld(true);
    if (was.r === p.rt.texture) uni.room.value = blank.texture; uni.mirror.value = none; uni.mirrorY.value = -99; uni.cut.value = 99; uni.gloss.value = 1; uni.raw.value = 1; p.rt.texture.generateMipmaps = face === 5; renderer.setRenderTarget(p.rt, face); renderer.render(scene, eye.children[face]); renderer.setRenderTarget(was.t); uni.raw.value = 0; uni.room.value = was.r; uni.mirror.value = was.m; uni.mirrorY.value = was.y; uni.cut.value = was.c; uni.gloss.value = was.g; job.face++; }
  const api = {
    // ask for the picture of a place. Answers true while there are sides left to draw
    want(key, at, lo, hi, size, all = false) { if (have.has(key)) { const p = have.get(key); if (now !== p) { have.delete(key); have.set(key, p); } if (now !== p || uni.room.value !== p.rt.texture) use(p); return false; }
      let job = jobs.get(key); if (!job) { if (jobs.size > 2) { const [k, q] = [...jobs][0]; jobs.delete(k); spare.push(q.p); } const fit = q => q.size === size, i = spare.findIndex(fit); let p = i < 0 ? null : spare.splice(i, 1)[0]; if (!p && have.size >= keep) { const all = [...have].filter(([, q]) => q !== now), old = all.find(([, q]) => fit(q)) || all[0]; have.delete(old[0]); if (fit(old[1])) p = old[1]; else old[1].rt.dispose(); } p ||= cube(size); p.at.copy(at); p.lo.copy(lo); p.hi.copy(hi); jobs.set(key, job = { key, p, face: 0 }); }
      do side(job); while (all && job.face < 6); if (job.face < 6) return true; jobs.delete(key); have.set(key, job.p); use(job.p); round = round === 2 ? 0 : 1; return false; },
    // The shine inside such a picture comes from the one taken before it: from another room, or from the evening when it is day again. again() forgets the newest one, once, so that asking for it a second time puts that right. Answers true when there is something to put right
    again() { if (round !== 1 || !now) return false; round = 2; for (const [k, p] of have) if (p === now) have.delete(k); have.set('old', now); return true; },
    clear() { for (const p of have.values()) if (p !== now) spare.push(p); if (now) have.set('old', now); for (const k of [...have.keys()]) if (k !== 'old') have.delete(k); for (const q of jobs.values()) spare.push(q.p); jobs.clear(); } }; return api;
}
let blank;
// clear or smoked glass on furniture: one really sees through it. body = how much of its own colour it has where one looks straight at it, more at a slant, so rims and edges show
const clears = new Map(); export function clearSkin(color, body) { const k = color + body; if (!clears.has(k)) clears.set(k, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: Object.assign({}, uni, { toneMappingExposure: uni.exposure, own: { value: new THREE.Color(color) }, body: { value: body } }), vertexShader: 'varying vec3 vW,vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `#include <common>
varying vec3 vW,vN; uniform vec3 own; uniform float body; ${CORE.replace('TONE', TONE)} void main(){ if(vW.y>cut) discard; vec3 V=normalize(cameraPosition-vW),N=normalize(vN); if(dot(N,V)<0.) N=-N; float nv=max(dot(N,V),0.),f=clamp((.04+.96*pow(1.-nv,5.))*1.5,0.,.8),b=clamp(body/max(nv,.2),0.,.92)*(1.-f),a=f+b; vec3 c=min(roomLook(vW,reflect(-V,N),.03),vec3(6.))*f+roomLook(vW,N,.9)*own*b; gl_FragColor=vec4(finish(c/max(a,.001),1.).rgb,a); }` })); return clears.get(k); }
