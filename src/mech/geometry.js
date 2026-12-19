    const MechGeometry = (() => {
      const GEOMETRY_GUARD = true;
      const DEFAULT_LAB = {Me: 'CH₃', Me2: 'CH₃', Me3: 'CH₃', Et: 'Et', Pr: 'Pr', H2: 'H', H3: 'H', Ca: 'C', Cb: 'C', C1: 'C', C2: 'C', C3: 'C', C4: 'C', C5: 'C', C6: 'C', N2: 'NO₂', N4: 'NO₂', W: 'H₂O'};
      const BOND_LEN = {
        'C-C': 1.10, 'C*-C': 1.30, 'C*-C*': 1.30,
        'C-H': 1.08, 'H-O': 1.00, 'H-N': 1.00, 'C-O': 1.33, 'C-N': 1.36, 'N-O': 1.34,
        'Br-C': 1.33, 'C-Cl': 1.36, 'O-S': 1.35, 'Cl-P': 1.37, 'Al-Cl': 1.35, 'Mn-O': 1.35, 'N-N': 1.00
      };
      const ELS = new Set(['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb', 'Sr', 'Y', 'Zr', 'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe', 'Cs', 'Ba', 'La', 'Ce', 'Pt', 'Au', 'Hg', 'Pb']);
      const MASS = {H: 1, Li: 7, Be: 9, B: 11, C: 12, 'C*': 12, N: 14, O: 16, F: 19, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, K: 39, Ca: 40, Cr: 52, Mn: 55, Fe: 56, Co: 59, Ni: 59, Cu: 63.5, Zn: 65, Br: 80, I: 127, Sn: 119, Os: 190};
      const DAMP = 0.5, MAX_IT = 40, CAP = 0.6, MARGIN = 1e-4;
      const MIN_ANGLE = 75 * Math.PI / 180;
      const TWO = ['Br', 'Cl', 'Si', 'Al', 'Zn', 'Mg', 'Na', 'Mn', 'Cr', 'Sn', 'Os', 'Cu', 'Fe', 'Li', 'Ca', 'Ni', 'Pb', 'Ag', 'Au', 'Pt', 'Hg', 'Ba', 'Sr', 'Ti', 'Co', 'Cd', 'Cs', 'Ce'];

      function elementOf(lbl) {
        if (lbl == null) return null;
        let s = String(lbl).trim().replace(/[⁺⁻⊕⊖•]/g, '');
        if (!s) return null;
        if (ELS.has(s)) return s;
        // oxygen groups (OH, OH2+, H2O, H3O+, EtO-, PhO, ...)
        if (/^(OH|H[₂2]O|H[₃3]O|HO|EtO|MeO|PhO|tBuO|RO|O(?![a-z]))/.test(s) || /O$/.test(s)) return 'O';
        // nitrogen groups (NH2, NH3, NO2, ...)
        if (/^(NH|NO|N(?![a-z]))/.test(s)) return 'N';
        // pseudo carbon groups / carbon-containing labels (CH3, Et, R, Ph, Me, Ar, CO2Et, CN, C=O, ...)
        if (/^(CH|C(?![a-z])|Et|Me|Ph|Ar|R\d*|Pr|iPr|Bu|tBu|Bn|Bz|Ac|E\d*|CO|CN|iPr)/.test(s)) return 'C*';
        // explicit element symbols (including attached groups such as NaNH2, SO4, PCl3, ZnCl2)
        for (const sym of TWO) if (s.startsWith(sym)) return sym;
        if (/^H/.test(s)) return 'H';
        if (/^([SPBIKF])(?![a-z])/.test(s)) return s[0];
        return null;
      }
      function canonKey(a, b) {
        if ((a === 'C' || a === 'C*') && (b === 'C' || b === 'C*')) return (a === 'C*' || b === 'C*') ? 'C*-C' : 'C-C';
        const x = a === 'C*' ? 'C' : a, y = b === 'C*' ? 'C' : b;
        return x < y ? x + '-' + y : y + '-' + x;
      }
      function refLength(a, b) {
        if (!a || !b) return null;
        const v = BOND_LEN[canonKey(a, b)];
        return v === undefined ? null : v;
      }
      const isExact = o => Math.abs(o - 1) <= 0.05 || Math.abs(o - 2) <= 0.05 || Math.abs(o - 3) <= 0.05;
      const copyP = p => {const o = {}; for (const k in p) o[k] = p[k].slice(); return o;};
      const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] || 0) - (b[2] || 0));
      const labOf = (lab, k) => lab[k] || DEFAULT_LAB[k] || k;

      function relaxFrame(fr, lab) {
        const authored = copyP(fr.p);
        const p = copyP(fr.p);
        const ids = Object.keys(p);
        const el = {}, isH = {};
        ids.forEach(id => {el[id] = elementOf(labOf(lab, id)); isH[id] = el[id] === 'H';});
        const bonds = Object.entries(fr.b || {}).filter(([, o]) => o > 1e-9);
        const exact = [], partial = [];
        const anyAdj = {}, exactAdj = {};
        ids.forEach(id => {anyAdj[id] = new Set(); exactAdj[id] = new Set();});
        for (const [k, o] of bonds) {
          const [a, b] = k.split('-');
          if (!p[a] || !p[b]) continue;
          anyAdj[a].add(b); anyAdj[b].add(a);
          if (isExact(o)) {
            exact.push([a, b, o, refLength(el[a], el[b])]);
            exactAdj[a].add(b); exactAdj[b].add(a);
          } else if (o > 0.05 && o < 0.95) {
            partial.push([a, b, o, refLength(el[a], el[b]) || (isH[a] || isH[b] ? 1.0 : 1.3)]);
          }
        }
        function apply(id, x, y, z) {
          const a = authored[id];
          let dx = x - a[0], dy = y - a[1], dz = z - (a[2] || 0);
          const d = Math.hypot(dx, dy, dz);
          if (d > CAP) {const f = CAP / d; x = a[0] + dx * f; y = a[1] + dy * f; z = (a[2] || 0) + dz * f;}
          const cur = p[id];
          const changed = Math.abs(x - cur[0]) > 1e-12 || Math.abs(y - cur[1]) > 1e-12 || Math.abs(z - (cur[2] || 0)) > 1e-12;
          p[id] = [x, y, z];
          return changed;
        }
        function passLength() {
          let moved = false;
          for (const [a, b, , L0] of exact) {
            if (!L0) continue;
            const pa = p[a], pb = p[b];
            let dx = pa[0] - pb[0], dy = pa[1] - pb[1], dz = (pa[2] || 0) - (pb[2] || 0);
            let d = Math.hypot(dx, dy, dz);
            if (d < 1e-9) {dx = 1; dy = 0; dz = 0; d = 1;}
            const lo = 0.80 * L0, hi = 1.25 * L0;
            if (d >= lo && d <= hi) continue;
            const target = d < lo ? lo + MARGIN : hi - MARGIN;
            const shift = (d - target) * DAMP / 2;
            const ux = dx / d, uy = dy / d, uz = dz / d;
            const paNow = p[a], pbNow = p[b];
            if (apply(a, paNow[0] - ux * shift, paNow[1] - uy * shift, (paNow[2] || 0) - uz * shift)) moved = true;
            if (apply(b, pbNow[0] + ux * shift, pbNow[1] + uy * shift, (pbNow[2] || 0) + uz * shift)) moved = true;
          }
          return moved;
        }
        function passPartialFloor() {
          let moved = false;
          for (const [a, b, , L0] of partial) {
            const pa = p[a], pb = p[b];
            let dx = pa[0] - pb[0], dy = pa[1] - pb[1], dz = (pa[2] || 0) - (pb[2] || 0);
            let d = Math.hypot(dx, dy, dz);
            const lo = 0.78 * L0;
            if (d >= lo) continue;
            if (d < 1e-9) {dx = 1; dy = 0; dz = 0; d = 1;}
            const shift = (lo + MARGIN - d) * DAMP / 2;
            const ux = dx / d, uy = dy / d, uz = dz / d;
            if (apply(a, pa[0] + ux * shift, pa[1] + uy * shift, (pa[2] || 0) + uz * shift)) moved = true;
            if (apply(b, pb[0] - ux * shift, pb[1] - uy * shift, (pb[2] || 0) - uz * shift)) moved = true;
          }
          return moved;
        }
        function passOverlap() {
          let moved = false;
          for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
            const a = ids[i], b = ids[j];
            if (anyAdj[a].has(b)) continue;
            let common = false;
            for (const c of anyAdj[a]) if (anyAdj[b].has(c)) {common = true; break;}
            if (common) {
              const exact13 = [...anyAdj[a]].some(c => exactAdj[a].has(c) && exactAdj[b].has(c));
              if (exact13) continue;
            }
            const pa = p[a], pb = p[b];
            const min = (isH[a] || isH[b]) ? 0.55 : 0.75;
            let dx = pa[0] - pb[0], dy = pa[1] - pb[1], dz = (pa[2] || 0) - (pb[2] || 0);
            let d = Math.hypot(dx, dy, dz);
            if (d >= min) continue;
            if (d < 1e-9) {dx = 1; dy = 0; dz = 0; d = 1;}
            const shift = (min + MARGIN - d) * DAMP / 2;
            const ux = dx / d, uy = dy / d, uz = dz / d;
            if (apply(a, pa[0] + ux * shift, pa[1] + uy * shift, (pa[2] || 0) + uz * shift)) moved = true;
            if (apply(b, pb[0] - ux * shift, pb[1] - uy * shift, (pb[2] || 0) - uz * shift)) moved = true;
          }
          return moved;
        }
        function passAngle() {
          let moved = false;
          for (const c of ids) {
            const nb = [...exactAdj[c]];
            if (nb.length < 2) continue;
            for (let i = 0; i < nb.length; i++) for (let j = i + 1; j < nb.length; j++) {
              const a = nb[i], b = nb[j];
              const pc = p[c], pa = p[a], pb = p[b];
              const va = [pa[0] - pc[0], pa[1] - pc[1], (pa[2] || 0) - (pc[2] || 0)];
              const vb = [pb[0] - pc[0], pb[1] - pc[1], (pb[2] || 0) - (pc[2] || 0)];
              const la = Math.hypot(...va), lb = Math.hypot(...vb);
              if (la < 1e-9 || lb < 1e-9) continue;
              const dot = Math.max(-1, Math.min(1, (va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]) / (la * lb)));
              const ang = Math.acos(dot);
              if (ang >= MIN_ANGLE) continue;
              const ma = MASS[el[a]] === undefined ? 100 : MASS[el[a]];
              const mb = MASS[el[b]] === undefined ? 100 : MASS[el[b]];
              const light = (ma <= mb) ? a : b;
              const L = light === a ? va : vb;
              const O = light === a ? vb : va;
              let ax = O[1] * L[2] - O[2] * L[1];
              let ay = O[2] * L[0] - O[0] * L[2];
              let az = O[0] * L[1] - O[1] * L[0];
              let al = Math.hypot(ax, ay, az);
              if (al < 1e-9) {
                // collinear: any deterministic perpendicular axis to L
                const ref = Math.abs(L[0]) < 0.9 * (Math.hypot(...L) || 1) ? [1, 0, 0] : [0, 1, 0];
                ax = L[1] * ref[2] - L[2] * ref[1];
                ay = L[2] * ref[0] - L[0] * ref[2];
                az = L[0] * ref[1] - L[1] * ref[0];
                al = Math.hypot(ax, ay, az);
                if (al < 1e-9) {ax = 0; ay = 0; az = 1; al = 1;}
              }
              ax /= al; ay /= al; az /= al;
              const th = (MIN_ANGLE + MARGIN - ang) * DAMP;
              const ct = Math.cos(th), st = Math.sin(th);
              const dprod = ax * L[0] + ay * L[1] + az * L[2];
              const rx = L[0] * ct + (ay * L[2] - az * L[1]) * st + ax * dprod * (1 - ct);
              const ry = L[1] * ct + (az * L[0] - ax * L[2]) * st + ay * dprod * (1 - ct);
              const rz = L[2] * ct + (ax * L[1] - ay * L[0]) * st + az * dprod * (1 - ct);
              if (apply(light, pc[0] + rx, pc[1] + ry, (pc[2] || 0) + rz)) moved = true;
            }
          }
          return moved;
        }
        for (let it = 0; it < MAX_IT; it++) {
          let moved = false;
          if (passLength()) moved = true;
          if (passPartialFloor()) moved = true;
          if (passOverlap()) moved = true;
          if (passAngle()) moved = true;
          if (!moved) break;
        }
        return p;
      }

      const cache = new WeakMap(), settled = new WeakSet();
      function relax(mech) {
        if (!GEOMETRY_GUARD) return mech;
        if (!mech || !Array.isArray(mech.f)) return mech;
        if (settled.has(mech)) return mech;
        if (cache.has(mech)) return cache.get(mech);
        const lab = mech.lab || {};
        const out = {...mech, f: mech.f.map(fr => (fr && fr.p) ? {...fr, p: relaxFrame(fr, lab)} : fr)};
        cache.set(mech, out);
        settled.add(out);
        return out;
      }

      return {relax, BOND_LEN, elementOf, refLength, isExactOrder: isExact, labelOf: (lab, k) => labOf(lab || {}, k)};
    })();
