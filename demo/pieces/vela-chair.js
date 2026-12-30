// Vela dining chair (Castlery), walnut. One flowing frame runs from back foot to back foot: the legs lean forward up to an elbow, and at the top the frame widens into a curved plate with a smile below.
// Two shaped legs stand in the front corners of a seat box that is wrapped with paper cord and woven over and under on top. One spindle joins the back legs.
export default (kit, [w, d, h], item) => { // the shop measures 53.5 cm from the front legs to the leaning plate, which stands out `over` cm behind the back feet
  const { loft, turned, tune, lerp, clamp, ease, pair, range, dark, mix } = kit, walnut = item.legColor || '#613c28', cord = item.color || '#d2a67d';
  const {
    // front legs: width and depth above and at the floor, how far the foot stands in from the shop's width, and the top from the side and from the front, how high it is
    legTop, legDeep, legFoot, footDeep, slim, splay, rake, legHigh,
    // frame from the front: outside at the floor, at the seat and at the elbow, how thick there; the shoulder and the crest; the arch beside the smile, the smile
    xFoot, xSeat, xArm, wFoot, wSeat, wArm, shoulder, square, crest, pitX, pitY, pitR, smile, bend,
    // frame from the side: front edge at the seat and at the elbow, how deep there, how the plate leans, how far it is hollow, how thick, how much the arch rises to the back
    zSeat, zArm, elbow, dFoot, dSeat, dArm, lean, bow, plate, rise,
    // seat: its top edge in front, height of the side, how much lower at the back, half its width front and back, where it begins and ends. The spindle
    seatTop, side, tilt, wf, wb, zf, zb, barY, bar,
  } = tune({
    legTop: [3.2, 2.9, 4.2], legDeep: [3.97, 3.3, 5], legFoot: [2.56, 1.7, 3], footDeep: [2.51, 1.8, 3.3], slim: [0.069, 0, 0.8], splay: [0.44, -1, 2], rake: [0.65, -1, 2.5], legHigh: [47.19, 44.5, 49],
    xFoot: [23.75, 21.5, 25.5], xSeat: [23.38, 21.5, 25], xArm: [23.27, 21.5, 25], wFoot: [2.3, 1.6, 3.6], wSeat: [3.23, 2.6, 4.8], wArm: [3.61, 2.8, 5.2], shoulder: [66.02, 60, 72], square: [4, 2.3, 5], crest: [0.62, -0.3, 1], pitX: [16.76, 13, 20], pitY: [70.83, 66.5, 74], pitR: [3.46, 2, 5.5], smile: [3.57, 2.2, 6], bend: [1.82, 1.1, 2.6],
    zSeat: [-14.78, -18, -12], zArm: [-11.81, -16, -9], elbow: [65.94, 60, 72], dFoot: [2.51, 1.8, 3.8], dSeat: [4.73, 3.8, 6.4], dArm: [5.3, 3.8, 6.4], lean: [0.426, 0.12, 0.55], bow: [8.14, 4, 11], plate: [2.3, 1.5, 3.4], rise: [1.53, 0, 2.6],
    seatTop: [46.29, 43, 48], side: [7.25, 6, 8.8], tilt: [2.1, 0, 4], wf: [23.79, 22, 24.8], wb: [22.76, 21.5, 24], zf: [24.36, 23.2, 26], zb: [-16.78, -19, -14.5], barY: [27.73, 24, 32], bar: [2.85, 2, 3.8],
  });
  const over = 1.1, back = over - d / 2, A = Math.PI / 2, foot = .35, H = h + crest;
  // a smooth line through [height, value], flat at its upper end if wanted
  const curve = (P, flat) => { const s = P.slice(1).map((p, i) => (p[1] - P[i][1]) / (p[0] - P[i][0])), m = P.map((_, i) => !i ? s[0] : i === P.length - 1 ? (flat ? 0 : s[i - 1]) : (s[i - 1] * (P[i + 1][0] - P[i][0]) + s[i] * (P[i][0] - P[i - 1][0])) / (P[i + 1][0] - P[i - 1][0])); return y => { let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++; const l = P[i + 1][0] - P[i][0], t = clamp((y - P[i][0]) / l), a = t * t; return P[i][1] * (1 + 2 * t * a - 3 * a) + m[i] * l * (t - 2 * a + t * a) + P[i + 1][1] * (3 * a - 2 * t * a) + m[i + 1] * l * (t * a - a); }; };
  const y1 = pitY - pitR, front = curve([[0, back + dFoot], [45, zSeat], [elbow, zArm]], true), deep = curve([[0, dFoot], [45, dSeat], [elbow, dArm]], true), out = curve([[0, xFoot], [45, xSeat], [shoulder, xArm]], true), thick = curve([[0, wFoot], [45, wSeat], [y1, wArm]], true), inX = out(y1) - thick(y1);
  // the front face of the frame: the edge of the post, above the elbow it leans back, and towards the middle it is hollow
  const soft = 8, face = (x, y, k) => (y <= elbow ? front(y) : zArm - lean * (y < elbow + soft ? (y - elbow) ** 2 / (2 * soft) : y - elbow - soft / 2)) - Math.max(k, ease(elbow - 5, pitY + 1.5, y)) * bow * Math.max(0, 1 - (x / xArm) ** 2);
  // the outline above the shoulder, and the smile below. `rim` walks the outline from the start of the arch to the point above it in even steps
  const crown = x => shoulder + (H - shoulder) * (1 - clamp(x / xArm) ** square) ** (1 / square), belly = x => pitY - smile + smile * (1 - Math.cos(Math.PI * (x / pitX) ** bend)) / 2;
  const arc = [...(y1 < shoulder ? range(5, (_, t) => [out(lerp(y1, shoulder, t)), lerp(y1, shoulder, t)]) : [[xArm * (1 - ((y1 - shoulder) / (H - shoulder)) ** square) ** (1 / square), y1]]), ...range(70, (_, t) => [xArm * Math.cos(t * A) ** (2 / square), shoulder + (H - shoulder) * Math.sin(t * A) ** (2 / square)]).filter(p => p[1] > Math.max(y1, shoulder) + .01 && p[0] > pitX), [pitX, crown(pitX)]], len = arc.reduce((s, p, i) => (i && s.push(s[i - 1] + Math.hypot(p[0] - arc[i - 1][0], p[1] - arc[i - 1][1])), s), [0]);
  const rim = t => { const s = t * len[len.length - 1]; let i = 1; while (i < len.length - 1 && len[i] < s) i++; const u = clamp((s - len[i - 1]) / (len[i] - len[i - 1] || 1)); return [lerp(arc[i - 1][0], arc[i][0], u), lerp(arc[i - 1][1], arc[i][1], u)]; };
  // stations from the foot to the middle: a point outside, a point inside, how much of a plate it is already, how deep, how far the edge is broken, how much its underside rises to the back
  const half = [
    ...[foot, foot + .45, .16 * y1, .34 * y1, .5 * y1, .62 * y1, .74 * y1, .83 * y1, .9 * y1, .95 * y1, .98 * y1, y1].map((y, i) => [[out(y), y], [out(y) - thick(y), y], 0, deep(y), i ? 0 : .4, 0]),
    ...range(13, (_, t) => [rim(t), [lerp(pitX, inX, Math.cos(t * A)), y1 + pitR * Math.sin(t * A)], ease(0, 1, t), lerp(deep(y1), plate, ease(0, 1, t)), 0, ease(.1, .8, t)]).slice(1),
    ...range(13, (_, u) => 1 - u).slice(1).map(t => [[t * pitX, crown(t * pitX)], [t * pitX, belly(t * pitX)], 1, plate, 0, t ** 1.5])];
  // two sections, as [from the outer end, from the inner end, depth]. The post: a carved ridge runs up its front, a quarter of the width from the outside, and the outer face curves back from it. The plate: the same ridge has become its upper edge, and a bevel rolls under at the lower one
  const bow4 = (ra, rb) => range(4, (_, u) => [ra * (1 - Math.sin(u * A)), rb * (1 - Math.cos(u * A))]);
  const two = (a, b, z) => [1, 2].map(i => [a + (b - a) * i / 3, 0, z]);
  const post = (t, D) => [[0, 0, .46 * t], [.027 * D, 0, .27 * t], [.09 * D, 0, .12 * t], [.19 * D, 0, .025 * t], [.215 * D, 0, .006 * t], [.25 * D, 0, 0], ...two(.25 * D, D - .35, 0), ...bow4(.35, .35).map(([a, b]) => [0, a, b]), ...bow4(.5, .5).reverse().map(([a, b]) => [0, a, t - b]), ...two(D - .5, .8, t), ...bow4(.8, .8).map(([a, b]) => [a, 0, t - b])];
  const slab = (t, D) => [[0, 0, .28 * t], [.02, 0, .2 * t], [.07, 0, .13 * t], [.16, 0, .055 * t], [.25, 0, .014 * t], [.36, 0, 0], ...two(.36, D - 1.6, 0), [0, 1.6, 0], [0, 1.36, .13], [0, .6, .34 * t], [0, .1, .52 * t], [0, 0, .62 * t], [0, .07, .8 * t], [0, .3, .94 * t], [0, .8, t], ...two(D - .8, 1.1, t), ...bow4(1.1, .66 * t).map(([a, b]) => [a, 0, t - b])];
  const ring = ([O, I, k, t, cut, up], s) => { const n = Math.hypot(1, lean * k), off = [0, -lean * k / n, -1 / n], F = p => [p[0], p[1], face(p[0], p[1], k)], of = F(O), jf = F(I), D = Math.hypot(...of.map((v, q) => v - jf[q])), P = post(t, D), S = slab(t, D);
    return P.map((p, i) => { const inner = p[1] || (i > 7 && i < 16), a = p.map((v, q) => lerp(v, S[i][q], k)), u = D / 2 + ((inner ? D - a[1] - rise * up * a[2] / t : a[0]) - D / 2) * (1 - 2 * cut / D), b = t / 2 + (a[2] - t / 2) * (1 - 2 * cut / t); const f = F([lerp(O[0], I[0], u / D), lerp(O[1], I[1], u / D)]); return [0, 1, 2].map(q => (f[q] + off[q] * b) * (q ? 1 : s)); }); };
  const mid = r => { const m = [0, 1, 2].map(q => r.reduce((s, p) => s + p[q], 0) / r.length); return r.map(() => m); }, closed = rows => [mid(rows[0]), ...rows, mid(rows[rows.length - 1])], turn = r => r.slice().reverse();
  const frame = { shape: 'surface', mat: 'wood', round: [true, false], net: closed([...half.map(q => ring(q, 1)), ...half.slice(0, -1).reverse().map(q => ring(q, -1))]).map(turn), crease: 50 };
  // a front leg: nearly oval, deeper than wide, its edges broken above and below
  const leg = s => ({ shape: 'surface', mat: 'wood', round: [true, false], crease: 50, net: closed([[foot, 0, 0, .3], [foot + .35, 0, 0, 0], [22, .62, .47, 0], [38, 1, .82, 0], [legHigh - .32, .97, 1, 0], [legHigh - .09, .97, 1, .1], [legHigh, .97, 1, .32]].map(([y, g, k, cut]) => { const a = lerp(legFoot, legTop, g) / 2, b = lerp(footDeep, legDeep, g) / 2, cx = w / 2 - slim - splay * k - a, cz = d / 2 - rake * k - b, p = v => Math.sign(v) * Math.abs(v) ** .8; return range(17, (_, t) => { const q = t * 4 * A; return [s * (cx + p(Math.cos(q)) * (a - cut)), y, cz + p(Math.sin(q)) * (b - cut)]; }).slice(0, 16); })).map(r => s > 0 ? turn(r) : r) });
  // the seat box: rings from the middle of the top over the edge and down to the middle below
  const wide = z => lerp(wb, wf, (z - zb) / (zf - zb)), high = z => seatTop - tilt * (zf - z) / (zf - zb), around = (o, y) => { const Q = []; for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { const z0 = sz > 0 ? zf - o : zb + o, x0 = wide(z0) - o, r = Math.max(.05, 1.1 - o * .3); Q.push(...range(3, (_, t) => { const g = (sx * sz > 0 ? 1 - t : t) * A; return [sx * (x0 - r + r * Math.cos(g)), z0 - sz * (r - r * Math.sin(g))]; })); } return Q.flatMap((q, i) => { const n = Q[(i + 1) % 12]; return [q, ...(i % 3 === 2 ? [.25, .5, .75].map(t => [lerp(q[0], n[0], t), lerp(q[1], n[1], t)]) : [])]; }).map(([x, z]) => [x, y(x, z), z]); };
  const dip = (x, z) => .5 * Math.max(0, 1 - (x / wide(z)) ** 2) * Math.max(0, 1 - ((z - (zf + zb) / 2) / ((zf - zb) / 2)) ** 2), up = k => (x, z) => high(z) - k - dip(x, z), low = k => (x, z) => high(z) - side + k, one = y => { const z = (zf + zb) / 2; return Array(24).fill([0, y(0, z), z]); };
  const seat = { shape: 'surface', mat: 'cord', round: [true, false], net: [one(up(0)), around(12, up(0)), around(5, up(0)), around(1.8, up(0)), around(.9, up(.2)), around(.25, up(.75)), around(0, up(1.5)), around(0, low(.8)), around(.24, low(.24)), around(.8, low(0)), one(low(0))].map(turn) };
  const zBar = front(barY) - deep(barY) / 2, xBar = out(barY) - thick(barY) / 2, F = v => v.toFixed(3), gf = w / 2 - slim - splay - legTop - .35, gb = out(43) - thick(43) - .5;
  // paper cord: 9 groups run front to back and fold over the front and back rail, 15 bands cross them and fold over the sides. Each group goes over one band and under the next. Single cords are drawn only as long as one can see them.
  // Beside the back posts the rails end in bare wood
  const weave = `
    float s=max(length(dFdx(p)),length(dFdy(p))), z=(${F(zf)}-p.z)/${F(zf - zb)}, W=mix(${F(wf)},${F(wb)},z), G=mix(${F(gf)},${F(gb)},z), ex=W-abs(p.x), ez=min(${F(zf)}-p.z,p.z-(${F(zb)}));
    float X=(p.x/G*.5+.5)*9., Z=(${F(zf)}-1.5-p.z)/${F(zf - zb - 3)}*15., fine=1.-smoothstep(.10,.26,s), ply=1.-smoothstep(.04,.13,s), far=1.-smoothstep(.6,2.,s);
    float i=floor(X), j=floor(Z), u=X-i-.5, v=Z-j-.5, over=mod(i+j,2.), cu=cos(3.1416*u), cv=cos(3.1416*v), k=1., cord=0., run=0., no=0.;
    bool sides=ex<ez, wrapB=Z<0.||Z>15., wrapA=X<0.||X>9.;
    if(wrapB&&(!sides||!wrapA)){ cord=p.x/G*54.; run=p.y+p.z; no=1.; c=mix(a,b,.04); float e=Z<0.?-Z:Z-15.; if(ez>.55) k*=mix(1.,.66+.34*smoothstep(0.,.30,e),mod(i,2.)*step(0.,X)*step(X,9.)); }
    else if(wrapA){ cord=Z*8.; run=p.y+abs(p.x); no=2.; c=mix(a,b,.04*(1.-smoothstep(.2,1.6,ex))); if(ex>.4) k*=.92+.08*smoothstep(0.,.14,.5-abs(v)); }
    else { float wB=.285+.02*cv, end=.5-.085*cu; bool lip=(j<.5&&v<0.)||(j>13.5&&v>0.), B=over<.5&&abs(u)<wB&&(abs(v)<end||lip);
      if(B){ cord=(u/wB*.5+.5)*8.; run=p.z; no=3.+i; c=mix(b,a,.10*cv+.34*(1.-fine)); float g=lip?1.:end-abs(v); k*=.46+.54*smoothstep(-.02,.13,g); h=1.2*cv+.5*(1.-pow(abs(u)/wB,4.)); }
      else { float o1=over, jj=j, vv=v; if(over<.5&&abs(u)<wB){ o1=1.; jj=j+sign(v); vv=v-sign(v); } float w=.5+.085*cu*(o1*2.-1.); cord=(vv/w*.5+.5)*8.; run=p.x; no=20.+jj; c=a; h=(o1*2.-1.)*1.5*cu+.8*(1.-pow(abs(vv)/w,3.));
        k*=.88+.12*smoothstep(0.,.12,w-abs(vv)); if(o1<.5){ float q1=mix(.86,.66,fine); k*=q1+(1.-q1)*smoothstep(0.,.13,abs(u)-wB); } k*=1.-.5*(1.-smoothstep(.02,.10,length(vec2((abs(u)-.33)*1.4,abs(vv)-.47))))*step(o1,.5); } }
    float f=fract(cord)*2.-1., l=h21(vec2(floor(cord),no)), t2=sin(6.2832*(run/.62+f*.42+l));
    k*=1.-fine*(.46*pow(abs(f),5.)+.10*(l-.5))-ply*.11*t2*(1.-f*f); k*=1.+(.13*vn(vec2(cord*.55+no*7.,run*.16))-.07)*far; k*=.95+.10*vn(p.xz*.35+p.y*.2); c*=k*mix(1.,.90,1.-fine);
    h=h*far+fine*(.75*sqrt(max(0.,1.-f*f))+ply*.12*t2); r=.86; o=mix(1.,k,.35);
    if((ez<.7&&abs(p.x)>G+.06&&ex>.7)||(ex<.7&&p.z<${F(zSeat + .3)}&&p.y<${F(high(zSeat) - .9)})){ c=vec3(.075,.036,.020); h=0.; r=.5; o=.7; }`;
  // walnut, stained and lacquered: fine quiet grain along the wood, small pores, a satin sheen
  const grain = `
    if(p.z>18.&&p.y>${F(legHigh - .2)}) q=p.xz; float s=max(length(dFdx(p)),length(dFdy(p))), y=q.y+3.*vn(vec2(q.x*.3,q.y*.05)), g=vn(vec2(q.x*.9,y*.035)), f=vn(vec2(q.x*4.5+9.,y*.16)), e=vn(vec2(q.x*17.,y*.8)), kf=1.-smoothstep(.10,.5,s), ke=1.-smoothstep(.03,.14,s), pore=smoothstep(.74,.90,vn(vec2(q.x*34.,q.y*1.7)))*ke;
    c=mix(a,b,clamp(.20+.40*(g-.5)+.36*(f-.5)*kf+.24*(e-.5)*ke,0.,1.)); c*=1.-.20*pore; r=.52+.07*(f-.5)*kf+.10*pore;`;
  return {
    materials: { wood: { kind: 'own', color: walnut, color2: dark(walnut, .48), rough: .52, paint: grain }, cord: { kind: 'own', color: cord, color2: mix(cord, '#8a5320', .29), rough: .86, paint: weave }, glide: { kind: 'painted', color: '#1f1b18' } },
    parts: [frame, seat, pair(leg),
      loft('wood', [[-xBar, barY, zBar, bar * .7], [-xBar * .5, barY, zBar, bar * .94], [0, barY, zBar, bar], [xBar * .5, barY, zBar, bar * .94], [xBar, barY, zBar, bar * .7]], { full: 2, ends: 0 }),
      pair(s => [[xFoot - wFoot / 2, back + dFoot / 2], [w / 2 - slim - legFoot / 2, d / 2 - footDeep / 2]].map(([x, z]) => turned('glide', [[0, 0], [.75, 0], [.75, .5], [0, .5]], { at: [s * x, 0, z], sides: 10 })))],
  };
};
