    const MechMotion = (() => {
      const cache = new WeakMap();
      const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * u];
      const sub = (a, b) => [a[0] - b[0], a[1] - b[1], (a[2] || 0) - (b[2] || 0)];
      const add = (a, b) => [a[0] + b[0], a[1] + b[1], (a[2] || 0) + (b[2] || 0)];
      const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const len3 = a => Math.hypot(a[0], a[1], a[2] || 0);
      const unit = a => { const l = len3(a); return l < 1e-9 ? [0, 0, 0] : [a[0] / l, a[1] / l, a[2] / l]; };
      const perp = (v, u) => { const d = dot(v, u); return [v[0] - u[0] * d, v[1] - u[1] * d, v[2] - u[2] * d]; };

      function slerpDir(d0, d1, u) {
        const a = unit(d0), b = unit(d1);
        const c = Math.max(-1, Math.min(1, dot(a, b)));
        const th = Math.acos(c);
        if (th < 1e-4) return b;
        if (Math.PI - th < 1e-4) {
          const ref = Math.abs(a[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
          const ax = unit(cross(a, ref));
          const ca = Math.cos(Math.PI * u), sa = Math.sin(Math.PI * u);
          return unit(add(add(scale(a, ca), scale(cross(ax, a), sa)), scale(ax, dot(ax, a) * (1 - ca))));
        }
        const s = Math.sin(th), wa = Math.sin((1 - u) * th) / s, wb = Math.sin(u * th) / s;
        return unit([a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb]);
      }

      const order = (fr, a, b) => {
        const m = fr.b || {};
        return m[a + '-' + b] ?? m[b + '-' + a] ?? 0;
      };

      function prepare(mech) {
        if (!mech || !Array.isArray(mech.f)) return null;
        if (cache.has(mech)) return cache.get(mech);
        const lab = mech.lab || {}, elCache = {};
        const el = id => elCache[id] !== undefined ? elCache[id] : (elCache[id] = MechGeometry.elementOf(MechGeometry.labelOf(lab, id)));
        const isH = id => el(id) === 'H';
        const frames = mech.f, tracks = [];
        for (let i = 0; i + 1 < frames.length; i++) {
          const A = frames[i], B = frames[i + 1];
          if (!A || !B || !A.p || !B.p) {tracks.push(null); continue;}
          const hideA = new Set(A.h || []), hideB = new Set(B.h || []);
          const ids = Object.keys(A.p).filter(k => B.p[k] && !hideA.has(k) && !hideB.has(k));
          const vis = new Set(ids);
          const csum = [0, 0, 0];
          for (const k of ids) {const p = A.p[k]; csum[0] += p[0]; csum[1] += p[1]; csum[2] += (p[2] || 0);}
          const centroid = ids.length ? scale(csum, 1 / ids.length) : [0, 0, 0];
          const pivots = {}, bends = {}, chords = {};
          for (const k of ids) {
            const a = A.p[k], b = B.p[k], chord = sub(b, a), clen = len3(chord);
            chords[k] = {cu: clen > 1e-9 ? scale(chord, 1 / clen) : [0, 0, 0], clen};
            if (clen < 0.08) continue;
            const nbA = ids.filter(o => o !== k && order(A, k, o) > 0.05 && !isH(o));
            const nbB = ids.filter(o => o !== k && order(B, k, o) > 0.05 && !isH(o));
            let pv = null;
            if (nbA.length === 1 && nbB.length === 1 && nbA[0] === nbB[0]) pv = nbA[0];
            else if (isH(k) && nbA.length === 1 && nbB.length === 0) pv = nbA[0];
            else if (isH(k) && nbA.length === 0 && nbB.length === 1) pv = nbB[0];
            if (!pv) continue;
            const r0 = len3(sub(a, A.p[pv])), r1 = len3(sub(b, B.p[pv]));
            if (r0 < 1e-6 && r1 < 1e-6) continue;
            let minD = Infinity;
            for (const u of [.25, .5, .75]) {
              const d = len3(sub(lerp(a, b, u), lerp(A.p[pv], B.p[pv], u)));
              if (d < minD) minD = d;
            }
            if (minD < Math.min(r0, r1) * 0.92 || minD < (isH(k) ? 0.78 : 0.95)) {
              pivots[k] = {p: pv, r0, r1, d0: unit(sub(a, A.p[pv])), d1: unit(sub(b, B.p[pv]))};
            }
          }
          const basePos = (k, u) => {
            const pv = pivots[k];
            if (!pv) return lerp(A.p[k], B.p[k], u);
            const center = lerp(A.p[pv.p], B.p[pv.p], u);
            const dir = slerpDir(pv.d0, pv.d1, u);
            const rLin = pv.r0 + (pv.r1 - pv.r0) * u;
            const floor = isH(k) ? 0.85 : 1.05;
            const bump = 4 * u * (1 - u);
            const r = rLin + bump * Math.max(0, floor - Math.min(pv.r0, pv.r1));
            return add(center, scale(dir, r));
          };
          const active = ids.filter(k => chords[k] && chords[k].clen >= 0.12);
          if (active.length) {
            const sampleUs = [.15, .25, .35, .5, .65, .75, .85];
            const samples = sampleUs.map(u => {
              const base = {};
              for (const id of ids) base[id] = basePos(id, u);
              return {u, w: 4 * u * (1 - u), base};
            });
            const cur = samples.map(S => {
              const o = {};
              for (const id of ids) o[id] = S.base[id].slice();
              return o;
            });
            const candOffsets = [[0, 0]];
            for (let a = 0; a < 12; a++) {
              const ang = a * Math.PI / 6;
              for (const m of [.3, .6, 1.0, 1.3]) candOffsets.push([Math.cos(ang) * m, Math.sin(ang) * m]);
            }
            const minClearOf = (k, o) => (isH(k) || isH(o)) ? .82 : .95;
            const near = {}, cand = {};
            for (const k of active) {
              const cu = chords[k].cu;
              let e1 = perp([1, 0, 0], cu);
              if (len3(e1) < 1e-3) e1 = perp([0, 1, 0], cu);
              e1 = unit(e1);
              const e2 = unit(cross(cu, e1));
              cand[k] = candOffsets.map(([ox, oy]) => [e1[0] * ox + e2[0] * oy, e1[1] * ox + e2[1] * oy, e1[2] * ox + e2[2] * oy]);
              near[k] = ids.filter(o => {
                if (o === k) return false;
                const lim = minClearOf(k, o) + 2.7;
                for (const S of samples) if (len3(sub(S.base[k], S.base[o])) < lim) return true;
                return false;
              });
              bends[k] = [0, 0, 0];
            }
            const applyBend = (k, b) => {
              bends[k] = b;
              for (let sj = 0; sj < samples.length; sj++) {
                const T = samples[sj], bk = T.base[k];
                cur[sj][k] = [bk[0] + b[0] * T.w, bk[1] + b[1] * T.w, bk[2] + b[2] * T.w];
              }
            };
            for (let pass = 0; pass < 6; pass++) {
              let moved = false;
              for (const k of active) {
                let penalty = 0;
                for (const o of near[k]) {
                  const minClear = minClearOf(k, o);
                  for (let sj = 0; sj < samples.length; sj++) {
                    const d = len3(sub(cur[sj][k], cur[sj][o]));
                    if (d < minClear) penalty += (minClear - d) ** 2;
                  }
                }
                const curBend = bends[k], curLen = len3(curBend);
                if (penalty === 0 && curLen < 1e-9) continue;
                let bestScore = penalty + 1e-3 * curLen * curLen, bestB = curBend;
                for (const b of cand[k]) {
                  const bx = b[0], by = b[1], bz = b[2];
                  let sc = 1e-3 * (bx * bx + by * by + bz * bz);
                  for (let sj = 0; sj < samples.length; sj++) {
                    const wj = samples[sj].w, bk = samples[sj].base[k];
                    const px = bk[0] + bx * wj, py = bk[1] + by * wj, pz = bk[2] + bz * wj;
                    for (const o of near[k]) {
                      const minClear = minClearOf(k, o);
                      const po = cur[sj][o];
                      const d = Math.hypot(px - po[0], py - po[1], pz - po[2]);
                      if (d < minClear) sc += (minClear - d) ** 2;
                    }
                  }
                  if (sc < bestScore - 1e-7) {bestScore = sc; bestB = b;}
                }
                if (bestB !== curBend) {applyBend(k, bestB); moved = true;}
              }
              if (!moved) break;
            }
          }
          tracks.push((k, u) => {
            const ap = A.p[k], bp = B.p[k];
            if (!ap || !bp) return ap || bp || [0, 0, 0];
            const base = vis.has(k) ? basePos(k, u) : lerp(ap, bp, u);
            const bend = bends[k];
            if (!bend) return base;
            const w = 4 * u * (1 - u);
            return [base[0] + bend[0] * w, base[1] + bend[1] * w, base[2] + bend[2] * w];
          });
        }
        cache.set(mech, tracks);
        return tracks;
      }

      return {prepare};
    })();
