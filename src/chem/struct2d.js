    const Struct2D = (() => {
      const VAL = {C: 4, N: 3, O: 2, F: 1, Cl: 1, Br: 1, I: 1, S: 2, Mg: 2};

      function parse(s) {
        const A = [], B = [], stack = [], ring = {};
        let prev = null, o = 1, m, ringCount = 0;
        const re = /\[(Br|Cl|Mg|C|N|O)([+-]?)\]|([CNOSFIc])|([=#-])|([()])|(\d)/g;
        while ((m = re.exec(s))) {
          if (m[4]) o = m[4] === '=' ? 2 : m[4] === '#' ? 3 : 1;
          else if (m[5]) {if (m[5] === '(') stack.push(prev); else prev = stack.pop();}
          else if (m[6]) {
            const d = m[6];
            if (ring[d] !== undefined) {B.push([prev, ring[d], 1]); delete ring[d]; ringCount++;}
            else ring[d] = prev;
          } else {
            const i = A.push({e: m[1] || (m[3] === 'c' ? 'C' : m[3]), q: m[2] || '', ar: m[3] === 'c'}) - 1;
            if (prev !== null) B.push([prev, i, o]);
            prev = i; o = 1;
          }
        }
        const hasDbl = new Set();
        B.forEach(b => {
          if (A[b[0]].ar && A[b[1]].ar && !hasDbl.has(b[0]) && !hasDbl.has(b[1])) {
            b[2] = 2; hasDbl.add(b[0]); hasDbl.add(b[1]);
          }
        });
        const ar = A.map((a, i) => a.ar ? i : -1).filter(i => i >= 0);
        A.slice().forEach((a, i) => {
          const used = B.reduce((t, b) => t + (b[0] === i || b[1] === i ? b[2] : 0), 0);
          let v = VAL[a.e] + (a.e === 'N' && a.q === '+' ? 1 : 0) - (a.q === '-' ? 1 : 0);
          if (a.e === 'S' && used > 2) v = used;
          for (let h = used; h < v; h++) B.push([i, A.push({e: 'H', q: ''}) - 1, 1]);
        });
        return {A, B, ar, ringCount};
      }

      function layoutGeneral(A, B) {
        const n = A.length, adj = Array.from({length: n}, () => []);
        B.forEach(([a, b]) => {adj[a].push(b); adj[b].push(a);});
        const P = Array(n).fill(null);
        P[0] = [0, 0];
        const q = [[0, 0]];
        while (q.length) {
          const [i, ang] = q.shift();
          const kids = adj[i].filter(j => !P[j]);
          kids.forEach((j, k) => {
            const t = ang + 0.55 + (k - (kids.length - 1) / 2) * 1.15;
            const d = A[j].e !== 'H' ? 42 : 24;
            P[j] = [P[i][0] + d * Math.cos(t), P[i][1] + d * Math.sin(t)];
            q.push([j, t]);
          });
        }
        const bset = new Set(B.map(([a, b]) => a < b ? a + '-' + b : b + '-' + a));
        for (let it = 0; it < 220; it++) {
          const D = Array.from({length: n}, () => [0, 0]);
          for (const [a, b] of B) {
            const L = (A[a].e === 'H' || A[b].e === 'H') ? 24 : 42;
            const dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], r = Math.hypot(dx, dy) || 1e-6;
            const m = 0.3 * (r - L) / r;
            D[a][0] += m * dx; D[a][1] += m * dy; D[b][0] -= m * dx; D[b][1] -= m * dy;
          }
          for (let x = 0; x < n; x++) for (let y = x + 1; y < n; y++) {
            if (bset.has(x + '-' + y)) continue;
            const bothH = A[x].e === 'H' && A[y].e === 'H';
            const anyH = A[x].e === 'H' || A[y].e === 'H';
            const dm = bothH ? 22 : anyH ? 30 : 58;
            const dx = P[y][0] - P[x][0], dy = P[y][1] - P[x][1], r = Math.hypot(dx, dy) || 1e-6;
            if (r < dm) {
              const m = 0.2 * (r - dm) / r;
              D[x][0] += m * dx; D[x][1] += m * dy; D[y][0] -= m * dx; D[y][1] -= m * dy;
            }
          }
          for (let i = 0; i < n; i++) {P[i][0] += D[i][0]; P[i][1] += D[i][1];}
        }
        return P;
      }

      function ringCycles(A, B) {
        const n = A.length, adj = Array.from({length: n}, () => []);
        B.forEach(([a, b], i) => {adj[a].push([b, i]); adj[b].push([a, i]);});
        const seen = new Set(), all = [];
        B.forEach(([u, v], ei) => {
          const prev = Array(n).fill(-1), q = [u];
          prev[u] = u;
          for (let qi = 0; qi < q.length && prev[v] === -1; qi++) {
            const x = q[qi];
            for (const [y, j] of adj[x]) {
              if (j === ei || prev[y] !== -1) continue;
              prev[y] = x; q.push(y);
            }
          }
          if (prev[v] === -1) return;
          const path = [];
          for (let x = v; x !== u; x = prev[x]) path.push(x);
          path.push(u); path.reverse();
          let best = null;
          for (const seq of [path, path.slice().reverse()]) {
            const rots = [];
            for (let k = 0; k < seq.length; k++) rots.push(seq.slice(k).concat(seq.slice(0, k)).join(','));
            const kmin = rots.reduce((a, b) => a < b ? a : b);
            if (best === null || kmin < best) best = kmin;
          }
          if (!seen.has(best)) {seen.add(best); all.push(path);}
        });
        all.sort((a, b) => a.length - b.length);
        const chosen = [], covered = new Set(), ek = (a, b) => a < b ? a + '-' + b : b + '-' + a;
        for (const c of all) {
          const es = c.map((v, i) => ek(v, c[(i + 1) % c.length]));
          if (es.some(e => !covered.has(e))) {chosen.push(c); es.forEach(e => covered.add(e));}
        }
        return chosen;
      }

      function layoutRings(A, B) {
        const n = A.length, cycles = ringCycles(A, B);
        if (!cycles.length) return layoutGeneral(A, B);
        const P = Array(n).fill(null), adj = Array.from({length: n}, () => []);
        B.forEach(([a, b]) => {adj[a].push(b); adj[b].push(a);});
        const S = 42, placed = [], done = new Set();
        let remaining = cycles.slice();
        // Start with an aromatic ring if there is one, otherwise the first ring.
        let si = remaining.findIndex(c => c.some(v => A[v].ar));
        if (si < 0) si = 0;
        const first = remaining.splice(si, 1)[0];
        const k0 = first.length, R0 = S / (2 * Math.sin(Math.PI / k0));
        first.forEach((v, i) => {
          const a = -Math.PI / 2 + 2 * Math.PI * i / k0;
          P[v] = [R0 * Math.cos(a), R0 * Math.sin(a)];
        });
        placed.push(first);
        while (remaining.length) {
          let found = false;
          for (let ri = 0; ri < remaining.length && !found; ri++) {
            const cyc = remaining[ri], k = cyc.length;
            let pos = -1;
            for (let i = 0; i < k; i++) {
              if (P[cyc[i]] && P[cyc[(i + 1) % k]]) {pos = i; break;}
            }
            if (pos < 0) continue;
            const c = cyc.slice(pos).concat(cyc.slice(0, pos));
            const p0 = P[c[0]], p1 = P[c[1]];
            const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || S;
            const ex = (p1[0] - p0[0]) / L, ey = (p1[1] - p0[1]) / L;
            const placedPts = [];
            for (const cc of placed) for (const v of cc) if (P[v]) placedPts.push(P[v]);
            const cx = placedPts.reduce((t, p) => t + p[0], 0) / placedPts.length;
            const cy = placedPts.reduce((t, p) => t + p[1], 0) / placedPts.length;
            let side = 1;
            let best = -Infinity;
            for (const sgn of [1, -1]) {
              const d0 = Math.atan2(ey, ex) + sgn * 2 * Math.PI / k;
              const p2 = [p1[0] + L * Math.cos(d0), p1[1] + L * Math.sin(d0)];
              const crossNew = ex * (p2[1] - p0[1]) - ey * (p2[0] - p0[0]);
              const crossOld = ex * (cy - p0[1]) - ey * (cx - p0[0]);
              const sc = crossNew * crossOld < 0 ? 1 : 0;
              const minD = placedPts.reduce((m, q) => Math.min(m, Math.hypot(q[0] - p2[0], q[1] - p2[1])), 1e9);
              const score = sc * 10000 + minD;
              if (score > best) {best = score; side = sgn;}
            }
            let dir = Math.atan2(ey, ex), prev = p0;
            for (let i = 1; i < k; i++) {
              if (i > 1) {
                dir += side * 2 * Math.PI / k;
                prev = [prev[0] + L * Math.cos(dir), prev[1] + L * Math.sin(dir)];
              } else prev = p1;
              if (!P[c[i]]) P[c[i]] = prev.slice();
            }
            placed.push(c); done.add(c); remaining.splice(ri, 1); found = true;
          }
          if (!found) return layoutGeneral(A, B);
        }
        const ringSet = new Set();
        for (const c of placed) for (const v of c) ringSet.add(v);
        const near = (p, d) => P.some(o => o && Math.hypot(o[0] - p[0], o[1] - p[1]) < d);
        const queue = [];
        const placeKid = (i, j, ang, d) => {
          let t = ang, g = 0, p = [P[i][0] + d * Math.cos(t), P[i][1] + d * Math.sin(t)];
          while (near(p, 19) && g++ < 18) {t += 0.38; p = [P[i][0] + d * Math.cos(t), P[i][1] + d * Math.sin(t)];}
          P[j] = p; queue.push([j, t]);
        };
        for (const i of ringSet) {
          const kids = adj[i].filter(j => !ringSet.has(j) && !P[j]);
          if (!kids.length) continue;
          const ringNb = adj[i].filter(j => ringSet.has(j) && P[j]);
          let ox = 0, oy = 0;
          for (const j of ringNb) {
            const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], l = Math.hypot(dx, dy) || 1;
            ox -= dx / l; oy -= dy / l;
          }
          if (Math.hypot(ox, oy) < 1e-6) {
            const c = placed.find(cc => cc.includes(i));
            const cx = c.reduce((t, v) => t + P[v][0], 0) / c.length, cy = c.reduce((t, v) => t + P[v][1], 0) / c.length;
            ox = P[i][0] - cx; oy = P[i][1] - cy;
          }
          const out = Math.atan2(oy, ox), k = kids.length;
          const offs = k === 1 ? [0] : k === 2 ? [-0.58, 0.58] : kids.map((_, q) => (q - (k - 1) / 2) * 1.0);
          kids.forEach((j, q) => placeKid(i, j, out + offs[q], A[j].e === 'H' ? 24 : 42));
        }
        while (queue.length) {
          const [i, out] = queue.shift();
          const kids = adj[i].filter(j => !P[j]);
          if (!kids.length) continue;
          const back = out + Math.PI, k = kids.length;
          kids.forEach((j, q) => {
            let t = back + (q + 1) * 2 * Math.PI / (k + 1);
            placeKid(i, j, t, A[j].e === 'H' ? 24 : 42);
          });
        }
        return P.every(p => p) ? P : layoutGeneral(A, B);
      }

      function layout({A, B, ar, ringCount}) {
        if (ringCount > 0 && !(ar.length === 6 && ringCount === 1)) return layoutRings(A, B);
        const P = [], adj = A.map(() => []);
        B.forEach(([a, b]) => {adj[a].push(b); adj[b].push(a);});
        const at = (p, t, d) => [p[0] + d * Math.cos(t), p[1] + d * Math.sin(t)];
        const q = [];
        if (ar.length === 6) {
          ar.forEach((i, k) => {P[i] = at([0, 0], k * Math.PI / 3, 42); q.push([i, k * Math.PI / 3]);});
        } else {
          P[0] = [0, 0]; q.push([0, Math.PI]);
        }
        const heavy = i => A[i].e !== 'H';
        while (q.length) {
          const [i, out] = q.shift();
          const kids = adj[i].filter(j => !P[j]);
          const hv = kids.filter(heavy), hs = kids.filter(j => !heavy(j));
          const root = !ar.length && i === 0;
          let angles;
          if (ar.length && ar.includes(i)) angles = [out];
          else if (root) {angles = [0]; for (let k = 1; k < kids.length; k++) angles.push(k * 2 * Math.PI / kids.length);}
          else {const back = out + Math.PI, n = kids.length; angles = kids.map((_, k) => back + (k + 1) * 2 * Math.PI / (n + 1));}
          const free = angles.slice();
          [...hv, ...hs].forEach((j, k) => {
            const t0 = (k === 0 && hv.length)
              ? free.reduce((a, b) => Math.cos(b - (root ? 0 : out)) > Math.cos(a - (root ? 0 : out)) ? b : a)
              : free[0];
            free.splice(free.indexOf(t0), 1);
            let t = t0, d = heavy(j) ? 42 : 24, p = at(P[i], t, d), g = 0;
            while (P.some(o => o && Math.hypot(o[0] - p[0], o[1] - p[1]) < 20) && g++ < 24) {
              t += 0.45; p = at(P[i], t, d + Math.floor(g / 12) * 2);
            }
            P[j] = p; q.push([j, t]);
          });
        }
        // relax the initial tree/ring placement so crowded substituents and H atoms do not collapse
        for (let it = 0; it < 220; it++) {
          const D = A.map(() => [0, 0]);
          for (const [a, b] of B) {
            const L = (A[a].e === 'H' || A[b].e === 'H') ? 24 : 42;
            const dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], r = Math.hypot(dx, dy) || 1e-6;
            const m = 0.5 * (r - L) / r;
            D[a][0] += m * dx; D[a][1] += m * dy; D[b][0] -= m * dx; D[b][1] -= m * dy;
          }
          const bset2 = new Set(B.map(([a, b]) => a < b ? a + '-' + b : b + '-' + a));
          for (let x = 0; x < A.length; x++) for (let y = x + 1; y < A.length; y++) {
            if (bset2.has(x + '-' + y)) continue;
            const bothH = A[x].e === 'H' && A[y].e === 'H';
            const anyH = A[x].e === 'H' || A[y].e === 'H';
            const dm = bothH ? 22 : anyH ? 26 : 34;
            const dx = P[y][0] - P[x][0], dy = P[y][1] - P[x][1], r = Math.hypot(dx, dy) || 1e-6;
            if (r < dm) {
              const m = 0.2 * (r - dm) / r;
              D[x][0] += m * dx; D[x][1] += m * dy; D[y][0] -= m * dx; D[y][1] -= m * dy;
            }
          }
          for (let i = 0; i < A.length; i++) {P[i][0] += D[i][0]; P[i][1] += D[i][1];}
        }
        return P;
      }

      const atomColor = e => e === 'H' ? 'var(--dim)' : /^(Br|Cl|F|I)$/.test(e) ? 'var(--red)' : /^(O|Mg)$/.test(e) ? 'var(--pen)' : e === 'N' ? 'var(--hi)' : 'var(--ink)';

      function draw(smi) {
        const m = parse(smi), P = layout(m);
        const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
        const x = Math.min(...xs) - 16, y = Math.min(...ys) - 16;
        const w = Math.max(...xs) - x + 16, h = Math.max(...ys) - y + 16;
        const ekey = (a, b) => a < b ? a + '-' + b : b + '-' + a;
        const aromRings = ringCycles(m.A, m.B).filter(c => c.length === 6 && c.every(i => m.A[i].ar));
        const arEdges = new Set();
        for (const c of aromRings) for (let i = 0; i < 6; i++) arEdges.add(ekey(c[i], c[(i + 1) % 6]));
        let s = m.B.map(([a, b, o0]) => {
          const o = arEdges.has(ekey(a, b)) ? 1 : o0;
          const [x1, y1] = P[a], [x2, y2] = P[b];
          const l = Math.hypot(x2 - x1, y2 - y1) || 1, dx = -(y2 - y1) / l * 3.5, dy = (x2 - x1) / l * 3.5;
          return (o === 1 ? [0] : o === 2 ? [-0.6, 0.6] : [-1, 0, 1])
            .map(k => `<line x1="${x1 + dx * k}" y1="${y1 + dy * k}" x2="${x2 + dx * k}" y2="${y2 + dy * k}" stroke="var(--ink)" stroke-opacity=".8" stroke-width="1.4"/>`)
            .join('');
        }).join('');
        for (const c of aromRings) {
          let cx = 0, cy = 0;
          for (const i of c) { cx += P[i][0]; cy += P[i][1]; }
          cx /= 6; cy /= 6;
          const r = c.reduce((t, i) => t + Math.hypot(P[i][0] - cx, P[i][1] - cy), 0) / 6 * 0.58;
          s += `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="none" stroke="var(--ink)" stroke-opacity=".75" stroke-width="1.3" stroke-dasharray="3 3"/>`;
        }
        s += m.A.map((a, i) =>
          `<circle cx="${P[i][0]}" cy="${P[i][1]}" r="${a.e.length > 1 ? 10 : 8}" fill="var(--bg)"/>` +
          `<text x="${P[i][0]}" y="${P[i][1]}" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="${a.e === 'H' ? '400' : '600'}" fill="${atomColor(a.e)}">${a.e}${a.q === '+' ? '⁺' : a.q === '-' ? '⁻' : ''}</text>`
        ).join('');
        return {s, box: `${x} ${y} ${w} ${h}`, w};
      }

      function render(svg, smiles, label) {
        if (!smiles) {svg.style.display = 'none'; return;}
        const d = draw(smiles);
        svg.innerHTML = d.s;
        svg.setAttribute('viewBox', d.box);
        svg.style.cssText = `width:100%;max-width:${d.w * 1.4}px;max-height:220px;margin:4px auto`;
        svg.setAttribute('aria-label', 'Full structure of ' + label);
      }

      const auditLayout = s => {const m = parse(s); return {A: m.A, B: m.B, P: layout(m)};};
      return {render, auditLayout};
    })();
