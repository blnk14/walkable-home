// A small, fast ray tracer: a box tree over all triangles, shared between processor threads.
export function buildTree(T) { // T: Float64 list of 9 numbers per triangle (corner, edge 1, edge 2)
  const n = T.length / 9, lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), mid = new Float32Array(n * 3), order = new Int32Array(n).map((_, i) => i);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const a = T[i * 9 + k], b = a + T[i * 9 + 3 + k], c = a + T[i * 9 + 6 + k]; lo[i * 3 + k] = Math.min(a, b, c) - 1e-5; hi[i * 3 + k] = Math.max(a, b, c) + 1e-5; mid[i * 3 + k] = (lo[i * 3 + k] + hi[i * 3 + k]) / 2; }
  const NB = [], NI = [], BINS = 16;
  const build = (s, e) => {
    const me = NI.length / 3; NI.push(0, 0, 0); const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], cb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = s; i < e; i++) { const t = order[i] * 3; for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], lo[t + k]); b[k + 3] = Math.max(b[k + 3], hi[t + k]); cb[k] = Math.min(cb[k], mid[t + k]); cb[k + 3] = Math.max(cb[k + 3], mid[t + k]); } } NB.push(...b); const count = e - s;
    let best = null; if (count > 2) for (let k = 0; k < 3; k++) { const w = cb[k + 3] - cb[k]; if (w < 1e-6) continue; const bins = Array.from({ length: BINS }, () => ({ n: 0, b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] })); for (let i = s; i < e; i++) { const t = order[i] * 3, q = bins[Math.min(BINS - 1, Math.floor((mid[t + k] - cb[k]) / w * BINS))]; q.n++; for (let j = 0; j < 3; j++) { q.b[j] = Math.min(q.b[j], lo[t + j]); q.b[j + 3] = Math.max(q.b[j + 3], hi[t + j]); } }
      const A = b => { const x = b[3] - b[0], y = b[4] - b[1], z = b[5] - b[2]; return x < 0 ? 0 : x * y + y * z + z * x; }, grow = (a, b) => { for (let j = 0; j < 3; j++) { a[j] = Math.min(a[j], b[j]); a[j + 3] = Math.max(a[j + 3], b[j + 3]); } }, L = [], R = []; let acc = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], c = 0; for (let i = 0; i < BINS - 1; i++) { grow(acc, bins[i].b); c += bins[i].n; L.push(c * A(acc)); } acc = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; c = 0; for (let i = BINS - 1; i > 0; i--) { grow(acc, bins[i].b); c += bins[i].n; R[i - 1] = c * A(acc); }
      for (let i = 0; i < BINS - 1; i++) if (!best || L[i] + R[i] < best.cost) best = { cost: L[i] + R[i], k, at: cb[k] + w * (i + 1) / BINS }; if (best) best.area = A(b); }
    if (!best || (count <= 4 && best.cost >= count * best.area)) { if (count <= 8 || !best) { NI[me * 3] = s; NI[me * 3 + 1] = count; return; } }
    let m = s; for (let i = s; i < e; i++) if (mid[order[i] * 3 + best.k] < best.at) { const t = order[i]; order[i] = order[m]; order[m++] = t; } if (m === s || m === e) m = (s + e) >> 1; NI[me * 3 + 2] = best.k; build(s, m); NI[me * 3] = NI.length / 3; build(m, e);
  }; build(0, n);
  // pack each pair of boxes side by side (one cache line), so the processor fetches both at once
  const m = NI.length / 3, buf = new SharedArrayBuffer((m + 1) * 32 + 64), F = new Float32Array(buf), I = new Int32Array(buf); let next = 2; const put = (old, at) => { for (let k = 0; k < 6; k++) F[at * 8 + k] = NB[old * 6 + k]; if (NI[old * 3 + 1]) { I[at * 8 + 6] = NI[old * 3]; I[at * 8 + 7] = NI[old * 3 + 1]; } else { const c = next; next += 2; I[at * 8 + 6] = c; I[at * 8 + 7] = 0; put(old + 1, c); put(NI[old * 3], c + 1); } }; put(0, 0);
  const TS = new Float64Array(new SharedArrayBuffer(n * 72)), ord = new Int32Array(new SharedArrayBuffer(n * 4)); ord.set(order); for (let i = 0; i < n; i++) TS.set(T.subarray(order[i] * 9, order[i] * 9 + 9), i * 9);
  return { F, I, TT: TS, order: ord, count: m };
}
export function tracer({ F, I, TT, order }) {
  const stack = new Int32Array(96), when = new Float64Array(96), hit = { t: 0, tri: -1, front: true };
  // nearest thing along a ray, or any thing when `any` is set
  function cast(ox, oy, oz, dx, dy, dz, far, any) {
    const ix = 1 / (dx > 1e-6 || dx < -1e-6 ? dx : 1e-6), iy = 1 / (dy > 1e-6 || dy < -1e-6 ? dy : 1e-6), iz = 1 / (dz > 1e-6 || dz < -1e-6 ? dz : 1e-6), sx = ix < 0 ? 3 : 0, sy = iy < 0 ? 4 : 1, sz = iz < 0 ? 5 : 2, ex = 3 - sx, ey = 5 - sy, ez = 7 - sz, abs = Math.abs; let sp = 0, node = 0, best = far, tri = -1, front = true;
    for (;;) {
      const o = node * 8, count = I[o + 7], first = I[o + 6];
      if (count === 0) { // which side of a box is nearer is known from the ray's direction, so there is nothing for the processor to guess
        const a = first * 8, b = a + 8; // larger and smaller of two numbers without a choice: (a + b ± |a - b|) / 2
        const a0 = (F[a + sx] - ox) * ix, a1 = (F[a + sy] - oy) * iy, a2 = (F[a + sz] - oz) * iz, a3 = (F[a + ex] - ox) * ix, a4 = (F[a + ey] - oy) * iy, a5 = (F[a + ez] - oz) * iz, am = (a0 + a1 + abs(a0 - a1)) * .5, ak = (a2 + abs(a2)) * .5, n1 = (am + ak + abs(am - ak)) * .5, ap = (a3 + a4 - abs(a3 - a4)) * .5, aq = (a5 + best - abs(a5 - best)) * .5, e1 = (ap + aq - abs(ap - aq)) * .5 + 1e-6;
        const b0 = (F[b + sx] - ox) * ix, b1 = (F[b + sy] - oy) * iy, b2 = (F[b + sz] - oz) * iz, b3 = (F[b + ex] - ox) * ix, b4 = (F[b + ey] - oy) * iy, b5 = (F[b + ez] - oz) * iz, bm = (b0 + b1 + abs(b0 - b1)) * .5, bk = (b2 + abs(b2)) * .5, n2 = (bm + bk + abs(bm - bk)) * .5, bp = (b3 + b4 - abs(b3 - b4)) * .5, bq = (b5 + best - abs(b5 - best)) * .5, e2 = (bp + bq - abs(bp - bq)) * .5 + 1e-6;
        if (n1 <= e1) { if (n2 <= e2) { if (n1 <= n2) { stack[sp] = first + 1; when[sp++] = n2; node = first; } else { stack[sp] = first; when[sp++] = n1; node = first + 1; } } else node = first; continue; } if (n2 <= e2) { node = first + 1; continue; }
      } else for (let i = first, e = first + count; i < e; i++) { const t = i * 9, e1x = TT[t + 3], e1y = TT[t + 4], e1z = TT[t + 5], e2x = TT[t + 6], e2y = TT[t + 7], e2z = TT[t + 8], px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (det < 1e-12 && det > -1e-12) continue; const inv = 1 / det, tx = ox - TT[t], ty = oy - TT[t + 1], tz = oz - TT[t + 2], u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue; const d = (e2x * qx + e2y * qy + e2z * qz) * inv; if (d > 1e-4 && d < best) { best = d; tri = i; front = det > 0; if (any) { hit.tri = order[tri]; return hit; } } }
      do { if (!sp) { hit.t = best; hit.tri = tri < 0 ? -1 : order[tri]; hit.front = front; return hit; } sp--; } while (when[sp] > best); node = stack[sp];
    }
  }
  return cast;
}
