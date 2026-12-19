    const CurlyArrow = (() => {
      const defaults = {
        col: '#fabd2f', shaft: 2.7, halo: 5.6, haloOpacity: .8,
        head: 14, headMin: 7, headShare: .42,          // head length: at most 14px, at most 42% of the arrow
        gapTail: 5, gapHead: 5, gapBond: 4,            // clearance from atom outlines / bond midpoints
        bulge: {k: .26, min: 18, max: 62}, mults: [1, 1.5, .7, 2.1],
        minLen: 40, samples: 20,
        margin: {atom: 7, label: 5, arrow: 11, edge: 10},
        grow: .22, window: .6, fade: .12               // timeline, in stage units
      };
      const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

      /* quadratic Bezier helpers */
      const Q = {
        pt(S, C, E, t) {const m = 1 - t; return [m * m * S[0] + 2 * m * t * C[0] + t * t * E[0], m * m * S[1] + 2 * m * t * C[1] + t * t * E[1]];},
        cut(S, C, E, t0, t1) {  // sub-curve between t0 and t1 as a new quadratic
          const a = (1 - t0) * (1 - t1), b = t0 * (1 - t1) + t1 * (1 - t0), c = t0 * t1;
          return [Q.pt(S, C, E, t0), [a * S[0] + b * C[0] + c * E[0], a * S[1] + b * C[1] + c * E[1]], Q.pt(S, C, E, t1)];
        },
        len(S, C, E) {let L = 0, p = S; for (let i = 1; i <= 16; i++) {const q = Q.pt(S, C, E, i / 16); L += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q;} return L;}
      };
      const capDist = (x, y, o) => Math.hypot(x - clamp(x, o.cx - o.hw, o.cx + o.hw), y - o.cy) - o.R;
      const rectDist = (x, y, o) => Math.hypot(Math.max(o.x0 - x, 0, x - o.x1), Math.max(o.y0 - y, 0, y - o.y1));
      const dist = (x, y, o) => o.rect ? rectDist(x, y, o) : capDist(x, y, o);

      // parameter at which the curve is `gap` px outside shape o, scanning from the start or the end
      function leave(S, C, E, o, gap, fromEnd) {
        if (!o) return fromEnd ? 1 : 0;
        const N = 48, at = i => fromEnd ? 1 - i / N : i / N;
        for (let i = 0; i <= N; i++) {
          const t = at(i), pt = Q.pt(S, C, E, t);
          if (capDist(pt[0], pt[1], o) < gap) continue;
          if (i === 0) return t;
          let a = at(i - 1), b = t;
          for (let k = 0; k < 14; k++) {const m = (a + b) / 2, q = Q.pt(S, C, E, m); if (capDist(q[0], q[1], o) >= gap) b = m; else a = m;}
          return b;
        }
        return null;
      }

      /* arrowhead shapes: (tip, unit direction, length, half-width) -> SVG path */
      const f1 = v => v.toFixed(1);
      const pf = (x, y) => f1(x) + ' ' + f1(y);
      const heads = {
        full: (e, t, hl, hw) => {
          const bx = e[0] - t[0] * hl, by = e[1] - t[1] * hl, nx = -t[1], ny = t[0];
          return `M${pf(e[0], e[1])}L${pf(bx + nx * hw, by + ny * hw)}L${pf(e[0] - t[0] * hl * .7, e[1] - t[1] * hl * .7)}L${pf(bx - nx * hw, by - ny * hw)}Z`;
        },
        half: (e, t, hl, hw) => {  // fishhook for single-electron moves
          const bx = e[0] - t[0] * hl, by = e[1] - t[1] * hl, nx = -t[1], ny = t[0];
          return `M${pf(e[0], e[1])}L${pf(bx + nx * hw * 1.15, by + ny * hw * 1.15)}L${pf(e[0] - t[0] * hl * .6, e[1] - t[1] * hl * .6)}Z`;
        }
      };

      /* routing costs: (points, ctx) -> number. Add your own with CurlyArrow.terms.push(fn) */
      const terms = [
        (pts, {scene, skip, cfg}) => {  // keep clear of atoms and charge labels
          let c = 0;
          const ma = cfg.margin.atom, ml = cfg.margin.label;
          for (let i = 0; i < pts.length; i++) {
            const x = pts[i][0], y = pts[i][1];
            for (let j = 0; j < scene.obstacles.length; j++) {
              const o = scene.obstacles[j];
              if (o.rect) {
                const ex = Math.max(o.x0 - x, 0, x - o.x1), ey = Math.max(o.y0 - y, 0, y - o.y1);
                const d2 = ex * ex + ey * ey, m2 = ml * ml;
                if (d2 < m2) {const diff = ml - Math.sqrt(d2); c += diff * diff * 3;}
              } else {
                if (skip.includes(o.id)) continue;
                const dx = Math.abs(x - o.cx) - o.hw, dy = y - o.cy;
                const lim = ma + o.R;
                const ddx = dx > 0 ? dx : 0;
                if (ddx * ddx + dy * dy >= lim * lim) continue;
                const d = Math.sqrt(ddx * ddx + dy * dy) - o.R;
                if (d < ma) {const diff = ma - d; c += diff * diff * 3;}
              }
            }
          }
          return c;
        },
        (pts, {placed, cfg}) => {       // keep clear of arrows already placed
          let c = 0;
          const m = cfg.margin.arrow, m2 = m * m;
          for (let i = 0; i < pts.length; i++) {
            const x = pts[i][0], y = pts[i][1];
            for (let j = 0; j < placed.length; j++) {
              const dx = x - placed[j][0], dy = y - placed[j][1];
              const d2 = dx * dx + dy * dy;
              if (d2 < m2) {const diff = m - Math.sqrt(d2); c += diff * diff;}
            }
          }
          return c;
        },
        (pts, {scene, cfg}) => {        // stay inside the drawing area
          const b = scene.bounds, m = cfg.margin.edge;
          let c = 0;
          for (const [x, y] of pts) {
            const ox = Math.max(0, b.x + m - x, x - (b.x + b.width - m)), oy = Math.max(0, b.y + m - y, y - (b.y + b.height - m));
            c += (ox * ox + oy * oy) * 2;
          }
          return c;
        },
        (pts, {len, cfg}) => len < cfg.minLen ? (cfg.minLen - len) ** 2 * .5 : 0   // avoid stubby arrows
      ];

      const polyLen = pts => {
        let L = 0;
        for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        return L;
      };
      const polarPts = (S, O, B, side, cfg) => {
        const r0 = Math.hypot(S[0] - O[0], S[1] - O[1]);
        const a0 = Math.atan2(S[1] - O[1], S[0] - O[0]);
        const sweep = 105 * Math.PI / 180, aEnd = a0 + side * sweep, N = 24;
        const rTip = B.shape.R + (B.shape.hw || 0) * Math.abs(Math.cos(aEnd)) + cfg.gapHead;
        const rMid = Math.max(r0, rTip) + 8, pts = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N, a = a0 + side * sweep * t;
          const r = r0 * (1 - t) * (1 - t) + 2 * rMid * t * (1 - t) + rTip * t * t;
          pts.push([O[0] + r * Math.cos(a), O[1] + r * Math.sin(a)]);
        }
        return pts;
      };

      /* layout: choose a route for every arrow. memo remembers each arrow's side so it never flips mid-scrub. */
      function layout(arrows, scene, memo, opts = {}) {
        const cfg = {...defaults, ...opts}, placed = [], routes = [];
        const pts = new Array(Math.max(0, cfg.samples - 1));
        for (const tuple of arrows) {
          const [a, b] = tuple, A = scene.anchor(a), B = scene.anchor(b);
          if (!A || !B) continue;
          const S = A.pt, E = B.pt, dx = E[0] - S[0], dy = E[1] - S[1], L = Math.hypot(dx, dy);
          const key = (opts.ns ?? '') + '|' + a + '|' + b, prev = memo && memo.get(key);
          const kind = opts.kindOf ? opts.kindOf(tuple) : 'full';
          if (A.bond && !B.bond && a.split('-').includes(b)) {
            if (L < 1e-3) continue;
            let best = null;
            for (const side of [1, -1]) {
              const pts = polarPts(S, E, B, side, cfg), len = polyLen(pts);
              const ctx = {scene, skip: [A.id, B.id], placed, cfg, len};
              let c = terms[0](pts, ctx) + terms[1](pts, ctx);
              if (prev && prev.side !== side) c += 30;
              if (!best || c < best.c) best = {c, pts, side};
            }
            if (!best) continue;
            memo && memo.set(key, {side: best.side});
            for (let i = 0; i <= 10; i++) placed.push(best.pts[Math.round(i / 10 * (best.pts.length - 1))]);
            const projBondLen = 2 * Math.hypot(S[0] - E[0], S[1] - E[1]);
            routes.push({pts: best.pts, tail: S, kind, fade: clamp((projBondLen - 8) / 14, 0, 1)});
            continue;
          }
          if (L < 6) continue;
          const nx = dy / L, ny = -dx / L, M = [(S[0] + E[0]) / 2, (S[1] + E[1]) / 2];
          const gapT = A.bond ? 0 : cfg.gapTail, gapH = B.bond ? cfg.gapBond : cfg.gapHead;
          let best = null;
          for (const side of [1, -1]) for (const mult of cfg.mults) {
            const minBulge = Math.min(cfg.bulge.min, L * 0.42);
            const maxBulge = Math.min(cfg.bulge.max, L * 0.72);
            const h = clamp(L * cfg.bulge.k, minBulge, maxBulge) * mult;
            const C = [M[0] + side * nx * 2 * h, M[1] + side * ny * 2 * h];
            const t0 = leave(S, C, E, A.bond ? null : A.shape, gapT, false), t1 = leave(S, C, E, B.shape, gapH, true);
            if (t0 == null || t1 == null || t1 - t0 < .12) continue;
            const curve = Q.cut(S, C, E, t0, t1), len = Q.len(...curve);
            const ptsLen = cfg.samples - 1;
            for (let i = 0; i < ptsLen; i++) pts[i] = Q.pt(curve[0], curve[1], curve[2], (i + 1) / cfg.samples);
            const ctx = {scene, skip: [A.id, B.id], placed, cfg, len};
            let c = terms.reduce((s, fn) => s + fn(pts, ctx), 0) + (side < 0 ? 4 : 0) + Math.abs(Math.log(mult)) * 6;
            if (prev && prev.side !== side) c += 30;
            if (!best || c < best.c) best = {c, curve, side};
          }
          if (!best) continue;
          memo && memo.set(key, {side: best.side});
          for (let i = 0; i <= 10; i++) placed.push(Q.pt(best.curve[0], best.curve[1], best.curve[2], i / 10));
          routes.push({curve: best.curve, tail: A.bond ? S : null, kind, fade: clamp((L - 4) / 12, 0, 1)});
        }
        return routes;
      }

      /* timeline: arrow grows tail-to-head as a step begins, fades before the step ends */
      function timeline(since, over) {
        const c = {...defaults, ...over};
        return {
          visible: since < c.window,
          progress: reducedMotion ? 1 : 1 - (1 - clamp(since / c.grow, 0, 1)) ** 3,
          opacity: clamp((c.window - since) / c.fade, 0, 1)
        };
      }

      /* draw one routed arrow as SVG markup */
      function svg(route, state = {}, over) {
        const cfg = {...defaults, ...over}, progress = state.progress ?? 1;
        const opacity = (state.opacity ?? 1) * (route.fade ?? 1);
        if (progress < .1 || opacity < .02) return '';
        let S2, C2, E2, shaft, head;
        if (route.pts) {
          const maxIdx = Math.max(2, Math.round(progress * (route.pts.length - 1)));
          const vis = route.pts.slice(0, maxIdx + 1);
          const len = polyLen(vis), hl = clamp(len * cfg.headShare, cfg.headMin, 11), hw = hl * .46;
          E2 = vis[vis.length - 1];
          const ref = vis[Math.max(0, vis.length - 4)];
          let tx = E2[0] - ref[0], ty = E2[1] - ref[1], tl = Math.hypot(tx, ty);
          if (tl < .01) {tx = E2[0] - vis[0][0]; ty = E2[1] - vis[0][1]; tl = Math.hypot(tx, ty) || 1;}
          const t = [tx / tl, ty / tl];
          let shaftPts = vis.slice();
          while (shaftPts.length > 1 &&
            Math.hypot(shaftPts[shaftPts.length - 1][0] - E2[0], shaftPts[shaftPts.length - 1][1] - E2[1]) < hl * .62) shaftPts.pop();
          shaft = 'M' + shaftPts.map(([x, y]) => pf(x, y)).join('L');
          head = (heads[route.kind] || heads.full)(E2, t, hl, hw);
        } else {
          [S2, C2, E2] = progress < 1 ? Q.cut(...route.curve, 0, progress) : route.curve;
          const len = Q.len(S2, C2, E2), hl = clamp(len * cfg.headShare, cfg.headMin, cfg.head), hw = hl * .46;
          let tx = E2[0] - C2[0], ty = E2[1] - C2[1], tl = Math.hypot(tx, ty);
          if (tl < .01) {tx = E2[0] - S2[0]; ty = E2[1] - S2[1]; tl = Math.hypot(tx, ty) || 1;}
          const t = [tx / tl, ty / tl];
          let lo = 0, hi = 1;                          // the shaft stops inside the head so the tip stays crisp
          for (let k = 0; k < 16; k++) {const m = (lo + hi) / 2, q = Q.pt(S2, C2, E2, m); if (Math.hypot(E2[0] - q[0], E2[1] - q[1]) > hl * .62) lo = m; else hi = m;}
          const [S3, C3, E3] = Q.cut(S2, C2, E2, 0, lo);
          shaft = `M${pf(S3[0], S3[1])}Q${pf(C3[0], C3[1])} ${pf(E3[0], E3[1])}`;
          head = (heads[route.kind] || heads.full)(E2, t, hl, hw);
        }
        const halo = `stroke="#000" stroke-opacity="${cfg.haloOpacity}"`;
        const dot = route.tail ? [`<circle cx="${f1(route.tail[0])}" cy="${f1(route.tail[1])}" r="5.4" fill="#000" fill-opacity="${cfg.haloOpacity}"/>`, `<circle cx="${f1(route.tail[0])}" cy="${f1(route.tail[1])}" r="3.3" fill="${cfg.col}"/>`] : ['', ''];
        return `<g opacity="${opacity.toFixed(2)}" pointer-events="none">${dot[0]}` +
          `<path d="${shaft}" fill="none" ${halo} stroke-width="${cfg.halo}" stroke-linecap="round"/>` +
          `<path d="${head}" fill="#000" fill-opacity="${cfg.haloOpacity}" ${halo} stroke-width="4.6" stroke-linejoin="round"/>${dot[1]}` +
          `<path d="${shaft}" fill="none" stroke="${cfg.col}" stroke-width="${cfg.shaft}" stroke-linecap="round"/>` +
          `<path d="${head}" fill="${cfg.col}" stroke="${cfg.col}" stroke-width="1.4" stroke-linejoin="round"/></g>`;
      }

      return {defaults, heads, terms, layout, timeline, svg};
    })();
