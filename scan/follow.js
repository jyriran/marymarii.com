/* Page follower: once the scanner has found the page, this keeps hold of it.
   It remembers how the (colored) page looked at a good moment and finds the same small details again in every new
   camera frame. Works on a small grey copy of the picture, on the phone only; nothing is stored or sent. */
const LV = 4, R = 4;                                              // picture sizes (each half of the last), patch radius
export function inv3(m) {
  const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, t = 1 / (a * A + b * B + c * C);
  return [A * t, (c * h - b * i) * t, (b * f - c * e) * t, B * t, (a * i - c * g) * t, (c * d - a * f) * t, C * t, (b * g - a * h) * t, (a * e - b * d) * t];
}
export function mul3(a, b) { const r = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return r; }
export function ap(H, x, y) { const w = H[6] * x + H[7] * y + H[8]; return [(H[0] * x + H[1] * y + H[2]) / w, (H[3] * x + H[4] * y + H[5]) / w]; }
function solve(A, b, n) {                                         // small linear system, Gauss with pivoting
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r * n + i]) > Math.abs(A[p * n + i])) p = r;
    if (Math.abs(A[p * n + i]) < 1e-12) return null;
    if (p !== i) { for (let c = 0; c < n; c++) { const t = A[i * n + c]; A[i * n + c] = A[p * n + c]; A[p * n + c] = t; } const t = b[i]; b[i] = b[p]; b[p] = t; }
    for (let r = i + 1; r < n; r++) { const f = A[r * n + i] / A[i * n + i]; if (!f) continue; for (let c = i; c < n; c++) A[r * n + c] -= f * A[i * n + c]; b[r] -= f * b[i]; }
  }
  for (let i = n - 1; i >= 0; i--) { for (let c = i + 1; c < n; c++) b[i] -= A[i * n + c] * b[c]; b[i] /= A[i * n + i]; }
  return b;
}
/* weighted fit src -> dst; full = homography, otherwise shift + turn + size. Points should be of order 1. */
export function fit(src, dst, w, full) {
  const n = full ? 8 : 4, A = new Float64Array(n * n), b = new Float64Array(n), r = new Float64Array(n);
  const add = (v, k) => { for (let i = 0; i < n; i++) { if (!r[i]) continue; b[i] += k * r[i] * v; for (let j = 0; j < n; j++) A[i * n + j] += k * r[i] * r[j]; } };
  for (let i = 0; i < src.length; i++) {
    const k = w ? w[i] : 1; if (!k) continue; const [x, y] = src[i], [u, v] = dst[i];
    if (full) { r.set([x, y, 1, 0, 0, 0, -u * x, -u * y]); add(u, k); r.set([0, 0, 0, x, y, 1, -v * x, -v * y]); add(v, k); }
    else { r.set([x, -y, 1, 0]); add(u, k); r.set([y, x, 0, 1]); add(v, k); }
  }
  const s = solve(A, b, n); if (!s) return null;
  return full ? [...s, 1] : [s[0], -s[1], s[2], s[1], s[0], s[3], 0, 0, 1];
}
export class Follower {
  constructor(vw, vh) {
    const k = 360 / Math.min(vw, vh); this.w = Math.round(vw * k / 8) * 8; this.h = Math.round(vh * k / 8) * 8;
    this.cv = document.createElement('canvas'); this.cv.width = this.w; this.cv.height = this.h;
    this.g = this.cv.getContext('2d', { willReadFrequently: true });
    this.pyr = this.alloc(); this.keys = []; this.key = null; this.H = null; this.ok = false; this.miss = 0; this.scan = 0;
    this.S = Math.max(this.w, this.h) / 2; this.info = {};
  }
  alloc() { const p = []; for (let l = 0; l < LV; l++) p.push(new Float32Array((this.w >> l) * (this.h >> l))); return p; }
  load(video) {
    this.g.drawImage(video, 0, 0, this.w, this.h);
    const d = this.g.getImageData(0, 0, this.w, this.h).data, a = this.pyr[0];
    for (let i = 0, j = 0, n = a.length; i < n; i++, j += 4) a[i] = (d[j] + 2 * d[j + 1] + d[j + 2]) * 0.25;
    for (let l = 1; l < LV; l++) {
      const s = this.pyr[l - 1], t = this.pyr[l], sw = this.w >> (l - 1), tw = this.w >> l, th = this.h >> l;
      for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { const i = y * 2 * sw + x * 2; t[y * tw + x] = (s[i] + s[i + 1] + s[i + sw] + s[i + sw + 1]) * 0.25; }
    }
  }
  /* keep this very picture aside: the page finder answers a little later, and its answer belongs to this picture */
  snap(video) { const now = this.pyr; this.pyr = this.aside || this.alloc(); this.load(video); this.aside = this.pyr; this.pyr = now; this.snapH = null; }
  setKeyAside(H, page) { const now = this.pyr; this.pyr = this.aside; const ok = this.setKey(H, page); this.pyr = now; return ok; }
  /* remember this moment: H maps page coordinates to this picture; page = [x0, y0, x1, y1] */
  setKey(H, page) {
    const { w, h } = this, I = this.pyr[0], pts = [], NX = 8, NY = 10, B = R + 3;
    this.page = page;
    for (let gy = 0; gy < NY; gy++) for (let gx = 0; gx < NX; gx++) {
      let best = 0, bp = null;
      for (let t = 0; t < 49; t++) {
        const px = page[0] + (page[2] - page[0]) * (gx + (t % 7 + 0.5) / 7) / NX, py = page[1] + (page[3] - page[1]) * (gy + ((t / 7 | 0) + 0.5) / 7) / NY;
        const q = ap(H, px, py), x = Math.round(q[0]), y = Math.round(q[1]);
        if (x < B || y < B || x >= w - B || y >= h - B) continue;
        let a = 0, b = 0, c = 0;
        for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const o = (y + j) * w + x + i, dx = I[o + 1] - I[o - 1], dy = I[o + w] - I[o - w]; a += dx * dx; b += dx * dy; c += dy * dy; }
        const e = (a + c - Math.sqrt((a - c) * (a - c) + 4 * b * b)) / 2;
        if (e > best) { best = e; bp = [x, y]; }
      }
      if (bp && best > 1500) pts.push(bp);
    }
    if (pts.length < 20) return false;
    const key = { H: H.slice(), pyr: this.pyr.map(p => p.slice()), pts };
    this.keys.push(key); if (this.keys.length > 4) this.keys.splice(1, 1);     // the first one is always kept
    this.key = key; this.H = H.slice(); this.ok = true; this.miss = 0;
    return true;
  }
  clear() { this.keys = []; this.key = null; this.H = null; this.ok = false; this.miss = 0; }
  /* follow each detail on one picture size, starting from the map K (key picture -> now) */
  points(key, K, l, src, dst, sc) {
    const w = this.w >> l, h = this.h >> l, T = key.pyr[l], I = this.pyr[l], f = 1 / (1 << l), o = 0.5 * f - 0.5, n = (2 * R + 1) ** 2;
    const t = new Float32Array(n), gx = new Float32Array(n), gy = new Float32Array(n);
    src.length = dst.length = sc.length = 0;
    for (const [X, Y] of key.pts) {
      const x = Math.round(X * f + o), y = Math.round(Y * f + o); if (x < R + 1 || y < R + 1 || x >= w - R - 1 || y >= h - R - 1) continue;
      const X0 = (x - o) / f, Y0 = (y - o) / f, c = ap(K, X0, Y0), e = 2 / f, ax = ap(K, X0 + e, Y0), ay = ap(K, X0, Y0 + e);
      const a00 = (ax[0] - c[0]) / e, a10 = (ax[1] - c[1]) / e, a01 = (ay[0] - c[0]) / e, a11 = (ay[1] - c[1]) / e;
      let m = 0, k = 0;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++, k++) { const q = (y + j) * w + x + i; t[k] = T[q]; m += T[q]; gx[k] = (T[q + 1] - T[q - 1]) * 0.5; gy[k] = (T[q + w] - T[q - w]) * 0.5; }
      m /= n; let sa = 0, sb = 0, scc = 0, tv = 0;
      for (k = 0; k < n; k++) { t[k] -= m; tv += t[k] * t[k]; sa += gx[k] * gx[k]; sb += gx[k] * gy[k]; scc += gy[k] * gy[k]; }
      const det = sa * scc - sb * sb; if (det < 1e-3 || tv < 30) continue;
      let u = c[0] * f + o, v = c[1] * f + o, ncc = -1, good = true;
      const v0 = [u, v], v1 = new Float32Array(n);
      for (let it = 0; it < (l ? 7 : 5); it++) {
        let im = 0; k = 0;
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++, k++) {
          const px = u + a00 * i + a01 * j, py = v + a10 * i + a11 * j;
          if (!(px >= 0 && py >= 0 && px < w - 1.01 && py < h - 1.01)) { good = false; break; }
          const ix = px | 0, iy = py | 0, fx = px - ix, fy = py - iy, q = iy * w + ix;
          const z = (I[q] * (1 - fx) + I[q + 1] * fx) * (1 - fy) + (I[q + w] * (1 - fx) + I[q + w + 1] * fx) * fy; v1[k] = z; im += z;
        }
        if (!good) break;
        im /= n; let iv = 0, x0 = 0; for (k = 0; k < n; k++) { v1[k] -= im; iv += v1[k] * v1[k]; x0 += v1[k] * t[k]; }
        ncc = x0 / Math.sqrt(iv * tv + 1e-6);
        const ga = Math.min(3, Math.max(0.33, Math.sqrt(tv / (iv + 1e-6)))); let b0 = 0, b1 = 0;
        for (k = 0; k < n; k++) { const d = v1[k] * ga - t[k]; b0 += d * gx[k]; b1 += d * gy[k]; }
        const dx = (scc * b0 - sb * b1) / det, dy = (sa * b1 - sb * b0) / det;
        if (Math.abs(dx) + Math.abs(dy) < 0.03) break;
        u -= a00 * dx + a01 * dy; v -= a10 * dx + a11 * dy;
        if (Math.hypot(u - v0[0], v - v0[1]) > 7) { good = false; break; }
      }
      if (!good) continue;
      src.push([X0, Y0]); dst.push([(u - o) / f, (v - o) / f]); sc.push(ncc);
    }
  }
  robust(K, src, dst, sc, full, tol) {                             // refit, trusting details that agree with each other
    const S = this.S, cx = this.w / 2, cy = this.h / 2, N = [1 / S, 0, -cx / S, 0, 1 / S, -cy / S, 0, 0, 1], Ni = [S, 0, cx, 0, S, cy, 0, 0, 1];
    const a = src.map(p => ap(N, p[0], p[1])), b = dst.map(p => ap(N, p[0], p[1])), w = new Array(src.length); let M = K, first = true;
    for (let it = 0; it < 6; it++) {
      let ref = null;
      if (first) {                                                // the common shift does not count as disagreement
        const ex = [], ey = []; src.forEach((p, i) => { if (sc[i] > 0.5) { const q = ap(M, p[0], p[1]); ex.push(dst[i][0] - q[0]); ey.push(dst[i][1] - q[1]); } });
        if (ex.length < 6) return null; ex.sort((x, y) => x - y); ey.sort((x, y) => x - y); ref = [ex[ex.length >> 1], ey[ey.length >> 1]]; first = false;
      }
      const er = src.map((p, i) => { const q = ap(M, p[0], p[1]); return Math.hypot(dst[i][0] - q[0] - (ref ? ref[0] : 0), dst[i][1] - q[1] - (ref ? ref[1] : 0)); });
      const good = er.filter((_, i) => sc[i] > 0.5).sort((x, y) => x - y); if (good.length < 6) return null;
      const c = Math.max(tol, 3 * good[good.length >> 1]);
      for (let i = 0; i < w.length; i++) { const z = er[i] / c; w[i] = sc[i] > 0.5 && z < 1 ? (1 - z * z) ** 2 * sc[i] : 0; }
      const F = fit(a, b, w, full && it > 0); if (!F) return null;
      M = mul3(Ni, mul3(F, N));
    }
    return M;
  }
  from(key, H) {
    let K = mul3(H, inv3(key.H)); const s = [], d = [], c = [];
    for (let l = LV - 1; l >= 0; l--) {
      this.points(key, K, l, s, d, c);
      const M = s.length >= 8 && this.robust(K, s, d, c, l < 2, 1.5 * (1 << l));
      if (!M) { if (l > 1) continue; return null; }
      K = M;
    }
    this.points(key, K, 0, s, d, c);
    let n = 0; s.forEach((p, i) => { const q = ap(K, p[0], p[1]); if (c[i] > 0.6 && Math.hypot(d[i][0] - q[0], d[i][1] - q[1]) < 2) n++; });
    const Hn = mul3(K, key.H), W = Hn[8]; const share = n / Math.max(1, s.length);
    if (n < 14 || share < 0.35 || !this.sane(Hn)) return null;
    return { H: Hn.map(v => v / W), n, share };
  }
  corners(H) { const [x0, y0, x1, y1] = this.page; return [ap(H, x0, y0), ap(H, x1, y0), ap(H, x1, y1), ap(H, x0, y1)]; }
  sane(H) {                                                       // a page keeps its corner order and a believable size
    const c = this.corners(H); let sign = 0;
    for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], d = c[(i + 2) % 4], z = (b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0]); if (!isFinite(z) || sign && Math.sign(z) !== sign) return false; sign = Math.sign(z); }
    const e = Math.hypot(c[0][0] - c[2][0], c[0][1] - c[2][1]) / this.h; return e > 0.12 && e < 4;
  }
  size(H) { const c = this.corners(H); return Math.hypot(c[0][0] - c[2][0], c[0][1] - c[2][1]); }
  /* one new picture is loaded: where is the page now? */
  step() {
    if (!this.key) return false;
    const last = this.H, tryH = [last];
    if (this.ok && this.prev) { const m = mul3(mul3(last, inv3(this.prev)), last); tryH.push(m.map(v => v / m[8])); }   // still moving the same way
    let r = null;
    for (const h of tryH) { r = this.from(this.key, h); if (r) break; }
    if (!r) for (const k of this.keys) { if (k !== this.key && (r = this.from(k, last))) { this.key = k; break; } }
    if (!r && this.miss > 2) { const h = this.search(); if (h) r = this.from(this.searchKey, h); if (r) this.key = this.searchKey; }
    if (r) {
      this.prev = this.ok ? last : null; this.H = r.H; this.ok = true; this.miss = 0; this.info = { n: r.n, share: r.share };
      const z = this.size(r.H) / this.size(this.key.H);            // much closer or further away: remember the page at this size too
      if ((z > 1.35 || z < 0.74) && r.share > 0.55) {
        const near = this.keys.find(k => { const q = this.size(r.H) / this.size(k.H); return q < 1.2 && q > 0.83; });
        if (near) this.key = near; else this.setKey(r.H, this.page);
      }
      return true;
    }
    this.miss++; this.prev = null; if (this.miss > 1) this.ok = false;
    return false;
  }
  /* lost: look for the page in the whole picture, one size and angle per frame so the phone stays quick */
  search() {
    const l = 3, w = this.w >> l, h = this.h >> l, I = this.pyr[l], f = 1 / (1 << l), nk = this.keys.length;
    const HY = [[1, 0], [1, 0.2], [1, -0.2], [0.8, 0], [1.25, 0], [0.8, 0.2], [1.25, 0.2], [0.8, -0.2], [1.25, -0.2], [0.65, 0], [1.5, 0]];
    const i = this.scan++, key = this.keys[i % nk], [s, r] = HY[(i / nk | 0) % HY.length], c = this.corners(key.H), T = key.pyr[l];
    const mx = (c[0][0] + c[1][0] + c[2][0] + c[3][0]) / 4, my = (c[0][1] + c[1][1] + c[2][1] + c[3][1]) / 4, ca = Math.cos(r) * s, sa = Math.sin(r) * s, P = [];
    const Ki = inv3(key.H), pg = this.page;
    for (let y = 1; y < h - 1; y += 1) for (let x = 1; x < w - 1; x += 1) {
      const X = (x + 0.5) / f - 0.5, Y = (y + 0.5) / f - 0.5, q = ap(Ki, X, Y);
      const ex = 0.06; if (q[0] < pg[0] - ex || q[0] > pg[2] + ex || q[1] < pg[1] - ex || q[1] > pg[3] + ex) continue;   // page and its edge
      P.push([Math.round((ca * (X - mx) - sa * (Y - my)) * f), Math.round((sa * (X - mx) + ca * (Y - my)) * f), T[y * w + x]]);
    }
    let n = P.length; if (n < 60) return null;
    if (n > 170) { const st = n / 170; for (let k = 0; k < 170; k++) P[k] = P[Math.floor(k * st)]; P.length = n = 170; }
    let tm = 0; for (const p of P) tm += p[2]; tm /= n; let tv = 0; for (const p of P) { p[2] -= tm; tv += p[2] * p[2]; }
    let best = 0, bx = 0, by = 0;
    for (let cy = h * 0.2 | 0; cy < h * 0.8; cy++) for (let cx = w * 0.2 | 0; cx < w * 0.8; cx++) {
      let a = 0, b = 0, d = 0, m = 0;
      for (let k = 0; k < n; k++) { const p = P[k], x = cx + p[0], y = cy + p[1]; if (x < 0 || y < 0 || x >= w || y >= h) continue; const v = I[y * w + x]; a += v; b += v * v; d += v * p[2]; m++; }
      if (m < n * 0.75) continue;
      const vv = b - a * a / m, z = d / Math.sqrt(vv * tv + 1e-6); if (z > best) { best = z; bx = cx; by = cy; }
    }
    if (best < 0.62) return null;
    this.searchKey = key; const X = (bx + 0.5) / f - 0.5, Y = (by + 0.5) / f - 0.5;
    return mul3([ca, -sa, X - ca * mx + sa * my, sa, ca, Y - sa * mx - ca * my, 0, 0, 1], key.H);
  }
}
