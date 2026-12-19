    const MechGraph = (() => {
      const V = {H: 1, B: 3, Al: 3, C: 4, N: 5, O: 6, F: 7, Cl: 7, Br: 7, I: 7, Sn: 2, S: 6, P: 5, Cr: 6, Mn: 7, Os: 8};
      const key = (a, b) => (a < b ? a + '-' + b : b + '-' + a);
      const KK = s => key(...s.split('-'));
      const isB = s => s.includes('-');
      const F = (title, e, p, b, note, q = {}, a, h) => ({title, e, p, b, note, q, a, h});

      const bs = (g, i) => Object.entries(g.b).reduce((t, [k, o]) => t + (k.split('-').includes(i) ? o : 0), 0);
      const fc = (g, i) => V[g.a[i].e] - 2 * g.a[i].lp - bs(g, i) - g.a[i].h;

      function mol(atoms, bonds) {
        const g = {a: {}, b: {}};
        (bonds || '').split(',').forEach(t => {t = t.trim(); if (!t) return; const [k, o] = t.split(' '); g.b[KK(k)] = +o;});
        atoms.split(',').forEach(t => {
          const [i, e, x, y, z, h, lp, l] = t.trim().split(' ');
          g.a[i] = {e, p: [+x, +y, +z || 0], h: +h || 0, lp: null, l: l || e, lpx: lp};
        });
        for (const i in g.a) {
          const a = g.a[i];
          a.lp = (a.lpx === undefined || a.lpx === '_') ? Math.max(0, Math.floor((V[a.e] - bs(g, i) - a.h) / 2)) : +a.lpx;
          delete a.lpx;
        }
        return g;
      }

      const join = (...gs) => gs.reduce((r, g) => ({a: {...r.a, ...g.a}, b: {...r.b, ...g.b}}), {a: {}, b: {}});

      function check(g) {
        for (const i in g.a) {
          const a = g.a[i], b = bs(g, i);
          if (a.lp < 0) throw Error('no lone pair left on ' + i);
          if (a.e === 'H' && b > 1) throw Error('H has two bonds: ' + i);
          if (!['H', 'B', 'Al', 'Cr', 'Sn', 'S', 'Mn', 'P', 'Os'].includes(a.e) && 2 * a.lp + 2 * b + 2 * a.h > 8) throw Error('octet exceeded on ' + i);
        }
      }

      function push(g0, arrows) {
        const g = JSON.parse(JSON.stringify(g0));
        for (const [s, d, an] of arrows) {
          if (!isB(s)) {
            const a = g.a[s];
            if (a.lp < 1) throw Error('no lone pair on ' + s);
            a.lp--;
            if (isB(d)) g.b[KK(d)]++;
            else if (a.e === 'Sn') g.a[d].lp++;
            else {const k = key(s, d); g.b[k] = (g.b[k] || 0) + 1;}
          } else {
            const k = KK(s);
            if (!g.b[k]) throw Error('no bond ' + s);
            g.b[k]--;
            if (isB(d)) {const k2 = KK(d); g.b[k2] = (g.b[k2] || 0) + 1;}
            else if (an && !s.split('-').includes(d)) {const k3 = key(an, d); g.b[k3] = (g.b[k3] || 0) + 1;}
            else {if (!s.split('-').includes(d)) throw Error('bad arrow ' + s + '>' + d); g.a[d].lp++;}
          }
        }
        for (const k in g.b) if (g.b[k] <= 0) delete g.b[k];
        check(g);
        return g;
      }

      function relax(g, P0, fix) {
        const ids = Object.keys(g.a), P = {}, par = {};
        ids.forEach(i => {P[i] = P0[i].slice(); par[i] = i;});
        const f = i => par[i] === i ? i : (par[i] = f(par[i]));
        Object.keys(g.b).forEach(k => {const [a, b] = k.split('-'); par[f(a)] = f(b);});
        for (let it = 0; it < 150; it++) {
          const D = {}; ids.forEach(i => D[i] = [0, 0, 0]);
          const pull = (a, b, L, kk) => {
            const d = [0, 1, 2].map(j => P[b][j] - P[a][j]), r = Math.hypot(...d) || 1e-6, m = kk * (r - L) / r;
            [0, 1, 2].forEach(j => {D[a][j] += m * d[j]; D[b][j] -= m * d[j];});
          };
          Object.keys(g.b).forEach(k => {
            const [a, b] = k.split('-'), ring = /^r\d/.test(a) && /^r\d/.test(b) && g.a[a].e === 'C' && g.a[b].e === 'C';
            pull(a, b, ring ? 1.1 : (g.a[a].e === 'H' || g.a[b].e === 'H') ? 1 : 1.35, 0.3);
          });
          for (let x = 0; x < ids.length; x++) for (let y = x + 1; y < ids.length; y++) {
            const a = ids[x], b = ids[y];
            if (g.b[key(a, b)]) continue;
            const dm = f(a) === f(b) ? 1.5 : 2.1, d = [0, 1, 2].map(j => P[b][j] - P[a][j]), r = Math.hypot(...d);
            if (r < dm) pull(a, b, dm, 0.08);
          }
          ids.forEach(i => {if (!fix.has(i)) [0, 1, 2].forEach(j => {P[i][j] += D[i][j] + 0.01 * (P0[i][j] - P[i][j]);});});
        }
        return P;
      }

      function compile(g0, steps, fix, intro, facts, e0) {
        const gs = [g0];
        steps.forEach(s => gs.push(push(gs[gs.length - 1], s[3])));
        const ids = Object.keys(g0.a), bk = [...new Set(gs.flatMap(g => Object.keys(g.b)))];
        const Ps = [Object.fromEntries(ids.map(i => [i, g0.a[i].p.slice()]))];
        for (let i = 1; i < gs.length; i++) Ps.push(relax(gs[i], Ps[i - 1], fix));
        const bd = (g, h) => Object.fromEntries(bk.map(k => [k, h ? ((g.b[k] || 0) + (h.b[k] || 0)) / 2 : (g.b[k] || 0)]));
        const q = g => {
          const o = {};
          ids.forEach(i => {const c = fc(g, i); if (c) o[i] = (Math.abs(c) > 1 ? Math.abs(c) : '') + (c > 0 ? '⊕' : '⊖');});
          return o;
        };
        const out = [];
        gs.forEach((g, i) => {
          const s = steps[i - 1] || [], nx = steps[i];
          out.push(F(i ? s[0] : 'Reactants', i ? s[1] : e0, Ps[i], bd(g), i ? s[4] : intro, q(g), nx ? nx[3] : undefined));
          if (nx) {
            const g2 = gs[i + 1], mid = {}, dq = {};
            const tsBd = bd(g, g2);
            const protonH = new Set(), hydrideH = new Set();
            (nx[3] || []).forEach(([src, dst]) => {
              if (!isB(src) && g.a[dst] && g.a[dst].e === 'H') protonH.add(dst);
              if (isB(src)) {
                const hs = src.split('-').filter(x => g.a[x] && g.a[x].e === 'H');
                const dstHasH = isB(dst) ? dst.split('-').some(x => hs.includes(x)) : hs.includes(dst);
                if (hs.length && !dstHasH) hs.forEach(x => hydrideH.add(x));
              }
            });
            ids.forEach(id => {
              mid[id] = Ps[i][id].map((v, j) => (v + Ps[i + 1][id][j]) / 2);
              const c1 = fc(g, id), c2 = fc(g2, id);
              if (c1 === c2) {
                if (c1) dq[id] = (Math.abs(c1) > 1 ? Math.abs(c1) : '') + (c1 > 0 ? '⊕' : '⊖');
                return;
              }
              const avg = (c1 + c2) / 2;
              if (avg > 0) dq[id] = 'δ+';
              else if (avg < 0) dq[id] = 'δ−';
            });
            for (const id of ids) {
              if (!g.a[id] || g.a[id].e !== 'H') continue;
              const partial = Object.keys(tsBd).filter(k => k.split('-').includes(id) && tsBd[k] > 0.1 && tsBd[k] < 0.9).length;
              if (partial < 2) continue;
              if (protonH.has(id)) dq[id] = 'δ+';
              else if (hydrideH.has(id)) dq[id] = 'δ−';
            }
            out.push(F('TS ‡', nx[2], mid, tsBd, 'All the electron pushes of this step happen together: bonds are part-formed or part-broken.', dq));
          }
        });
        return {f: out, lab: Object.fromEntries(ids.map(i => [i, g0.a[i].l])), facts};
      }

      function advanceOne(g, st, fix, intro, facts, e0) {
        const g1 = push(g, st[0][3]);
        const P = relax(g1, Object.fromEntries(Object.keys(g.a).map(i => [i, g.a[i].p])), fix);
        Object.keys(P).forEach(i => g1.a[i].p = P[i]);
        return compile(g1, st.slice(1), fix, intro, facts, e0);
      }

      function seq(facts, l, atoms, bonds, steps) {
        const gone = new Set();
        return {
          facts, lab: l,
          f: steps.map(([title, e, move, bo, note, q, a, hid]) => {
            Object.assign(atoms, move); Object.assign(bonds, bo);
            (hid || []).forEach(id => gone.add(id));
            return F(title, e, {...atoms}, {...bonds}, note, q || {}, a, gone.size ? [...gone] : undefined);
          })
        };
      }

      function mk(facts, atoms, bonds, steps) {
        const at = {}, l = {}, bo = {};
        const pr = (t, fn) => t ? t.split(',').forEach(x => fn(x.trim().split(' '))) : 0;
        atoms.split(',').forEach(x => {const [i, t, X, y, z] = x.trim().split(' '); l[i] = t.replace(/_/g, ' '); at[i] = [+X, +y, +z || 0];});
        [bonds, ...steps.map(t => t[3])].forEach(t => pr(t, v => bo[v[0]] = 0));
        pr(bonds, v => bo[v[0]] = +v[1]);
        return seq(facts, l, at, bo, steps.map(([t, e, mv, bd, q, ar, note, hid]) => {
          const m = {}, c = {}, d = {};
          pr(mv, v => m[v[0]] = [+v[1], +v[2], +v[3] || 0]);
          pr(bd, v => c[v[0]] = +v[1]);
          pr(q, v => d[v[0]] = v[1]);
          const arSpec = Array.isArray(ar) ? ar : [ar, undefined];
          const arrows = arSpec[0];
          const arrowText = Array.isArray(arrows) ? arrows.flat().filter(x => typeof x === 'string').join(',') : (arrows || '');
          const half = arSpec[1] && (arSpec[1].head || arSpec[1]) === 'half';
          return [t, e, m, c, note, d, arrowText ? arrowText.split(',').map(x => {
            const parts = x.split('>');
            if (!half) return parts;
            const tuple = parts.slice();
            while (tuple.length < 3) tuple.push(undefined);
            return [...tuple, {head: 'half'}];
          }) : undefined, typeof hid === 'string' ? hid.split(',').map(x => x.trim()).filter(Boolean) : hid];
        }));
      }

      const clone = (base, l, notes, facts) => ({f: base.f.map((fr, i) => ({...fr, note: notes[i] || ''})), lab: l, facts});
      const as = (m, o) => ({...m, lab: {...m.lab, ...o}});
      const ph = (cx, cy) => {
        const a = [], b = [];
        for (let i = 0; i < 6; i++) {
          const t = i * Math.PI / 3;
          a.push(`r${i} C ${(cx + 1.1 * Math.cos(t)).toFixed(2)} ${(cy + 1.1 * Math.sin(t)).toFixed(2)} 0 ${i ? 1 : 0}`);
          b.push(`r${i}-r${(i + 1) % 6} ${i % 2 ? 1 : 2}`);
        }
        return mol(a.join(','), b.join(','));
      };

      return {F, key, mol, join, push, compile, advanceOne, seq, mk, clone, as, ph};
    })();
