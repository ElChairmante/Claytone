/* The Claytonium crystal: a turning cluster drawn on a <canvas>. No libraries.

   const c = new ClaytoniumCrystal(canvas, {
     gem: ClaytoniumCrystal.gems.claytonium,   // colours: lo = shadow, mid = body, hi = light
     size: (w, h) => Math.min(h * 0.74, w * 0.7), // height of the cluster in px
     x: (w, h) => w * 0.71,                       // where its middle sits
     turn: 1,                                     // turning speed, 0 = still
     glow: [255, 214, 64]                         // colour of a lit shard
   });
   c.set({ gem, size, x, glow });  // change colours or place, regrow and spin (picking an element)
   c.light(i);                     // light shard i (0 to 4, in the order of the tiles), -1 for none
   c.destroy();

   It stops when off screen, and holds still for people who ask for reduced motion. */
class ClaytoniumCrystal {
  constructor(canvas, opts) {
    this.o = Object.assign({ gem: ClaytoniumCrystal.gems.claytonium, size: (w, h) => Math.min(h * 0.74, w * 0.7), x: (w) => w * 0.71, turn: 1, glow: [255, 214, 64], lit: 0.86 }, opts);
    this.cv = canvas; this.hover = -1; this.seen = true; this.drag = null;
    this.still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.grow = this.still ? 1 : 0.3; this.yaw = 0.35; this.vel = 0; this.last = 0;
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const mk = (id, tilt, phi, L, r, cap) => {
      const a = [Math.sin(tilt) * Math.cos(phi), Math.cos(tilt), Math.sin(tilt) * Math.sin(phi)];
      let u = [a[1], -a[0], 0]; const ul = Math.hypot(u[0], u[1]) || 1; u = u.map((q) => q / ul);
      const v = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]];
      const st = rnd() * 1.05, ring = Array.from({ length: 6 }, (_, i) => ({ an: st + (i + (rnd() - 0.5) * 0.42) / 6 * 6.2832, k: 0.86 + rnd() * 0.26, d: (rnd() - 0.5) * cap * 0.75 }));
      return { id, a, u, v, L, r, cap, ring, off: [(rnd() - 0.5) * r * 0.7, (rnd() - 0.5) * r * 0.7], lit: 0 };
    };
    this.S = [
      mk(1, 0.07, 0.6, 1.0, 0.138, 0.24), mk(2, 0.46, 3.35, 0.84, 0.112, 0.2), mk(0, 0.5, 0.15, 0.8, 0.108, 0.19), mk(3, 0.36, 1.75, 0.66, 0.12, 0.2), mk(4, 0.34, 4.7, 0.74, 0.1, 0.18),
      mk(-1, 0.84, 2.6, 0.5, 0.075, 0.13), mk(-1, 0.86, 0.75, 0.48, 0.07, 0.13), mk(-1, 0.78, 5.5, 0.46, 0.08, 0.14), mk(-1, 0.72, 4.05, 0.44, 0.07, 0.12), mk(-1, 1.08, 1.5, 0.36, 0.07, 0.12), mk(-1, 1.12, 3.3, 0.4, 0.06, 0.11), mk(-1, 1.12, 0.0, 0.4, 0.06, 0.11), mk(-1, 0.2, 2.6, 0.5, 0.09, 0.15)
    ];
    const c = canvas, on = (t, f) => { c.addEventListener(t, f); this.off.push(() => c.removeEventListener(t, f)); };
    this.off = [];
    on('pointerdown', (e) => { this.drag = e.clientX; c.style.cursor = 'grabbing'; if (c.setPointerCapture) c.setPointerCapture(e.pointerId); });
    on('pointermove', (e) => { if (this.drag == null) return; const d = (e.clientX - this.drag) * 0.008; this.yaw += d; this.vel = d * 40; this.drag = e.clientX; if (this.still) this.draw(); });
    const up = () => { this.drag = null; c.style.cursor = ''; };
    on('pointerup', up); on('pointercancel', up);
    if (window.ResizeObserver) { this.ro = new ResizeObserver(() => this.draw()); this.ro.observe(c); }
    if (window.IntersectionObserver) { this.io = new IntersectionObserver((x) => { this.seen = x[0].isIntersecting; }); this.io.observe(c); }
    this.draw();
    const tick = (now) => {
      this.raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - (this.last || now)) / 1000); this.last = now;
      if (!this.seen) return;
      let moving = false;
      for (const q of this.S) { const g = q.id >= 0 && q.id === this.hover ? 1 : 0; if (Math.abs(g - q.lit) > 0.002) { q.lit += (g - q.lit) * (this.still ? 1 : 0.16); moving = true; } }
      if (this.grow < 1) { this.grow = Math.min(1, this.grow + dt * 1.15); moving = true; }
      if (!this.still && this.drag == null) { this.vel *= 0.95; this.yaw += dt * (0.16 * this.o.turn + this.vel); moving = true; }
      if (moving) this.draw();
    };
    this.raf = requestAnimationFrame(tick);
  }
  light(i) { this.hover = i; }
  set(opts) { Object.assign(this.o, opts); if (!this.still) { this.grow = 0.22; this.vel = 2.4; } this.draw(); }
  destroy() { cancelAnimationFrame(this.raf); this.off.forEach((f) => f()); if (this.ro) this.ro.disconnect(); if (this.io) this.io.disconnect(); }
  draw() {
    const c = this.cv; if (!c || !this.S) return;
    const W = c.clientWidth, H = c.clientHeight; if (!W || !H) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const x = c.getContext('2d'); if (!x) return;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.lineJoin = 'round';
    const col = this.o.gem, K = this.o.size(W, H), cx = this.o.x(W, H), by = H * 1.015;
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(0.2), sp = Math.sin(0.2);
    const rot = (p) => { const X = p[0] * cy + p[2] * sy, Z0 = p[2] * cy - p[0] * sy; return [X, p[1] * cp - Z0 * sp, Z0 * cp + p[1] * sp]; };
    const prj = (p) => { const k = 1 / (1 - p[2] * 0.26); return [cx + p[0] * K * k, by - p[1] * K * k]; };
    const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t), css = (q, al) => 'rgba(' + q.map((z) => Math.round(Math.max(0, Math.min(255, z)))).join(',') + ',' + al + ')';
    const { lo, mid, hi } = col, top = mix(hi, [255, 252, 248], 0.75), glow = this.o.glow;
    const ramp = (t) => t < 0.4 ? mix(lo, mid, Math.max(0, t) / 0.4) : t < 0.78 ? mix(mid, hi, (t - 0.4) / 0.38) : mix(hi, top, Math.min(1, (t - 0.78) / 0.3));
    const Lk = [-0.52, 0.62, 0.59], Lr = [0.86, 0.1, 0.3];
    const items = this.S.map((q, n) => {
      const g0 = Math.max(0, Math.min(1, this.grow * 1.5 - n * 0.04)), gs = 1 - Math.pow(1 - g0, 3);
      const L = q.L * (1 + q.lit * 0.1), sc = (p) => rot(p.map((m) => m * gs));
      const P = (h, i) => { const g = q.ring[i], R = q.r * g.k * (h < 0.05 ? 0.7 : 1), e = h + (h > 0.05 ? g.d : 0), co = Math.cos(g.an) * R, si = Math.sin(g.an) * R; return sc([0, 1, 2].map((m) => q.a[m] * e + q.u[m] * co + q.v[m] * si)); };
      const A = q.ring.map((_, i) => P(-0.06, i)), B = q.ring.map((_, i) => P(L - q.cap, i));
      const T = sc([0, 1, 2].map((m) => q.a[m] * L + q.u[m] * q.off[0] + q.v[m] * q.off[1])), F = [];
      for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; F.push([A[i], A[j], B[j], B[i]]); F.push([B[i], B[j], T]); }
      return { q, F, ax: rot(q.a), z: rot(q.a.map((m) => m * L * 0.62))[2] };
    }).sort((a, b) => a.z - b.z);
    for (const it of items) {
      const ax = it.ax, fs = it.F.map((f) => {
        const a = f[0], e1 = [0, 1, 2].map((i) => f[1][i] - a[i]), e2 = [0, 1, 2].map((i) => f[2][i] - a[i]);
        let m = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const l = Math.hypot(m[0], m[1], m[2]) || 1; m = m.map((z) => z / l);
        const o = [0, 1, 2].map((i) => f.reduce((s, p) => s + p[i], 0) / f.length), pr = o[0] * ax[0] + o[1] * ax[1] + o[2] * ax[2];
        if ((o[0] - ax[0] * pr) * m[0] + (o[1] - ax[1] * pr) * m[1] + (o[2] - ax[2] * pr) * m[2] < 0) m = m.map((z) => -z);
        return { f, m, front: m[2] > 0 };
      });
      for (const pass of [false, true]) for (const g of fs) {
        if (g.front !== pass) continue;
        const key = Math.max(0, g.m[0] * Lk[0] + g.m[1] * Lk[1] + g.m[2] * Lk[2]), rim = Math.max(0, g.m[0] * Lr[0] + g.m[1] * Lr[1] + g.m[2] * Lr[2]);
        let t = 0.06 + key * 0.86 + rim * 0.16; if (!pass) t = 0.5 - t * 0.35;
        const s2 = g.f.map(prj), tri = s2.length === 3, hf = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const base = hf(s2[0], s2[1]), tip = tri ? s2[2] : hf(s2[2], s2[3]), gr = x.createLinearGradient(base[0], base[1], tip[0], tip[1]);
        const lift = (q) => mix(q, glow, it.q.lit * this.o.lit);
        gr.addColorStop(0, css(lift(ramp(t - (tri ? 0.02 : 0.3))), pass ? 0.93 : 1)); gr.addColorStop(1, css(lift(ramp(Math.min(1.08, t + (tri ? 0.16 : 0.08)))), pass ? 0.86 : 1));
        x.beginPath(); s2.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath();
        x.fillStyle = gr; x.fill();
        x.strokeStyle = pass ? 'rgba(255,246,240,' + (0.22 + key * 0.5).toFixed(2) + ')' : css(lo, 0.3); x.lineWidth = pass ? 1.1 : 0.8; x.stroke();
        if (pass && !tri && key > 0.3) {
          const at = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], a0 = at(s2[0], s2[1], 0.16), a1 = at(s2[0], s2[1], 0.34), b0 = at(s2[3], s2[2], 0.16), b1 = at(s2[3], s2[2], 0.34);
          x.beginPath(); x.moveTo(...at(a0, b0, 0.42)); x.lineTo(...at(a1, b1, 0.5)); x.lineTo(...at(a1, b1, 0.93)); x.lineTo(...at(a0, b0, 0.97)); x.closePath();
          x.fillStyle = 'rgba(255,250,246,' + (key * 0.42).toFixed(2) + ')'; x.fill();
        }
      }
    }
  }
}
ClaytoniumCrystal.gems = {
  claytonium: { lo: [118, 20, 22], mid: [242, 68, 26], hi: [255, 158, 112] },
  ohio: { lo: [24, 29, 44], mid: [104, 116, 136], hi: [214, 222, 234] },
  nations: { lo: [84, 4, 30], mid: [206, 24, 62], hi: [255, 158, 168] },
  trekkin: { lo: [4, 74, 82], mid: [30, 172, 160], hi: [176, 244, 232] },
  waskesiu: { lo: [44, 14, 84], mid: [104, 48, 170], hi: [198, 244, 50] },
  shift: { lo: [6, 78, 40], mid: [44, 190, 100], hi: [196, 255, 190] },
  handsup: { lo: [158, 84, 0], mid: [255, 186, 16], hi: [255, 238, 168] },
  vox: { lo: [130, 50, 6], mid: [240, 116, 36], hi: [255, 214, 176] },
  clayton: { lo: [10, 26, 96], mid: [34, 88, 226], hi: [170, 204, 255] }
};
