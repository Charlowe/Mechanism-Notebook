/* === src/mech/fragments.js === */
const MechFrag = (() => {
  const {key, mol, join, ph} = MechGraph;
  const f = v => Number(v).toFixed(2);
  const aStr = list => list.map(([id, e, x, y, z = 0, h = 0, lp = '_', l]) =>
    `${id} ${e} ${f(x)} ${f(y)} ${f(z)} ${h} ${lp}${l ? ' ' + l : ''}`).join(',');

  // Rigid-body translate a MechGraph fragment in place-free style (returns a new object)
  function place(g, dx = 0, dy = 0, dz = 0) {
    const a = {}, b = {...g.b};
    for (const id in g.a) {
      const at = g.a[id];
      a[id] = {...at, p: [at.p[0] + dx, at.p[1] + dy, (at.p[2] || 0) + dz]};
    }
    return {a, b};
  }

  // Rotate fragment in the xy plane around its centroid so `anchorId` faces (tx, ty)
  function orient(g, anchorId, tx, ty) {
    const ids = Object.keys(g.a);
    if (!ids.length || !g.a[anchorId]) return g;
    let cx = 0, cy = 0;
    for (const id of ids) { cx += g.a[id].p[0]; cy += g.a[id].p[1]; }
    cx /= ids.length; cy /= ids.length;
    const ap = g.a[anchorId].p;
    const ang = Math.atan2(ty - cy, tx - cx) - Math.atan2(ap[1] - cy, ap[0] - cx);
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const a = {}, b = {...g.b};
    for (const id of ids) {
      const at = g.a[id], x = at.p[0] - cx, y = at.p[1] - cy;
      a[id] = {...at, p: [cx + x * cs - y * sn, cy + x * sn + y * cs, at.p[2] || 0]};
    }
    return {a, b};
  }

  // Convert any MechGraph fragment (or joined graph) into { atoms, bonds } strings for mk()
  function toMk(g) {
    const atoms = Object.entries(g.a).map(([id, at]) =>
      `${id} ${String(at.l || at.e).replace(/ /g, '_')} ${f(at.p[0])} ${f(at.p[1])} ${f(at.p[2] || 0)}`
    ).join(',');
    const bonds = Object.entries(g.b).map(([k, o]) => `${k} ${o}`).join(',');
    return {atoms, bonds};
  }

  // Exact regular tetrahedral H2SO4 (all S angles 109.5°, S-O 1.35, O-H 1.00, S-O-H 109.5°)
  // OH groups O{p}3/O{p}4 face -x; double-bond oxygens O{p}1/O{p}2 face +x
  function h2so4(p, cx = 0, cy = 0, cz = 0) {
    const d = 0.78; // 1.35 / sqrt(3)
    const o1 = [cx + d, cy + d, cz + d], o2 = [cx + d, cy - d, cz - d];
    const o3 = [cx - d, cy - d, cz + d], o4 = [cx - d, cy + d, cz - d];
    const h3 = [o3[0] - 0.50, o3[1] - 0.65, o3[2] - 0.57];
    const h4 = [o4[0] - 0.50, o4[1] + 0.65, o4[2] + 0.57];
    return mol(
      aStr([
        [`S${p}`, 'S', cx, cy, cz, 0, 0],
        [`O${p}1`, 'O', ...o1], [`O${p}2`, 'O', ...o2],
        [`O${p}3`, 'O', ...o3], [`O${p}4`, 'O', ...o4],
        [`H${p}3`, 'H', ...h3], [`H${p}4`, 'H', ...h4]
      ]),
      `S${p}-O${p}1 2,S${p}-O${p}2 2,S${p}-O${p}3 1,S${p}-O${p}4 1,O${p}3-H${p}3 1,O${p}4-H${p}4 1`
    );
  }

  // Trigonal planar HNO3 (N angles 120°, N-O 1.34, O-H 1.00, N-O-H ~103°)
  function hno3(p, cx = 0, cy = 0, cz = 0) {
    const o3 = [cx - 1.16, cy - 0.67, cz];
    return mol(
      aStr([
        [`N${p}`, 'N', cx, cy, cz, 0, 0],
        [`O${p}1`, 'O', cx, cy + 1.34, cz, 0, 2],
        [`O${p}2`, 'O', cx + 1.16, cy - 0.67, cz, 0, 3],
        [`O${p}3`, 'O', ...o3, 0, 2],
        [`H${p}`, 'H', o3[0] - 0.68, o3[1] + 0.72, cz + 0.14]
      ]),
      `N${p}-O${p}1 2,N${p}-O${p}2 1,N${p}-O${p}3 1,O${p}3-H${p} 1`
    );
  }

  // Bent H2O (104.5°, O-H 1.00)
  function h2o(p, cx = 0, cy = 0, cz = 0) {
    return mol(
      aStr([
        [`O${p}`, 'O', cx, cy, cz, 0, 2],
        [`H${p}1`, 'H', cx + 0.61, cy + 0.79, cz],
        [`H${p}2`, 'H', cx + 0.61, cy - 0.79, cz]
      ]),
      `O${p}-H${p}1 1,O${p}-H${p}2 1`
    );
  }

  // Hydroxide OH- (O-H 1.00, lp = 3)
  function oh(p, cx = 0, cy = 0, cz = 0) {
    return mol(
      aStr([[`O${p}`, 'O', cx, cy, cz, 0, 3], [`H${p}`, 'H', cx + 1.0, cy, cz]]),
      `O${p}-H${p} 1`
    );
  }

  // Pyramidal H3O+ (O-H 1.00, ~106°, lp = 1)
  function h3o(p, cx = 0, cy = 0, cz = 0) {
    return mol(
      aStr([
        [`O${p}`, 'O', cx, cy, cz, 0, 1],
        [`H${p}1`, 'H', cx + 0.92, cy, cz + 0.38],
        [`H${p}2`, 'H', cx - 0.46, cy + 0.80, cz + 0.38],
        [`H${p}3`, 'H', cx - 0.46, cy - 0.80, cz + 0.38]
      ]),
      `O${p}-H${p}1 1,O${p}-H${p}2 1,O${p}-H${p}3 1`
    );
  }

  // Pyramidal NH3 (N-H 1.00, ~106°, lp = 1)
  function nh3(p, cx = 0, cy = 0, cz = 0) {
    return mol(
      aStr([
        [`N${p}`, 'N', cx, cy, cz, 0, 1],
        [`H${p}1`, 'H', cx + 0.92, cy, cz + 0.38],
        [`H${p}2`, 'H', cx - 0.46, cy + 0.80, cz + 0.38],
        [`H${p}3`, 'H', cx - 0.46, cy - 0.80, cz + 0.38]
      ]),
      `N${p}-H${p}1 1,N${p}-H${p}2 1,N${p}-H${p}3 1`
    );
  }

  // Hydrogen halide HX (H-X 1.15, lp = 3 on X)
  function hx(p, X, cx = 0, cy = 0, cz = 0) {
    return mol(
      aStr([[`H${p}`, 'H', cx - 0.58, cy, cz], [`${X}${p}`, X, cx + 0.58, cy, cz, 0, 3]]),
      `H${p}-${X}${p} 1`
    );
  }

  // Dihydrogen / dihalogen (e.g. Br2, Cl2, I2, H2)
  function x2(p, X, cx = 0, cy = 0, cz = 0) {
    const d = X === 'H' ? 0.5 : 0.78;
    const lp = X === 'H' ? 0 : 3;
    return mol(
      aStr([[`${X}${p}1`, X, cx - d, cy, cz, 0, lp], [`${X}${p}2`, X, cx + d, cy, cz, 0, lp]]),
      `${X}${p}1-${X}${p}2 1`
    );
  }

  // Linear CO2 (C=O 1.25)
  function co2(p, cx = 0, cy = 0, cz = 0) {
    return mol(
      aStr([
        [`C${p}`, 'C', cx, cy, cz, 0, 0],
        [`O${p}1`, 'O', cx - 1.25, cy, cz, 0, 2],
        [`O${p}2`, 'O', cx + 1.25, cy, cz, 0, 2]
      ]),
      `C${p}-O${p}1 2,C${p}-O${p}2 2`
    );
  }

  // Trigonal planar Lewis acid / borane (AlCl3, FeBr3, BH3)
  function trigonal(p, M, X, cx = 0, cy = 0, cz = 0, r = 1.35) {
    const lpM = 0, lpX = X === 'H' ? 0 : 3;
    const a = [[`${M}${p}`, M, cx, cy, cz, 0, lpM]];
    const b = [];
    [90, 210, 330].forEach((deg, i) => {
      const t = deg * Math.PI / 180;
      const xid = `${X}${p}${i + 1}`;
      a.push([xid, X, cx + r * Math.cos(t), cy + r * Math.sin(t), cz, 0, lpX]);
      b.push(`${M}${p}-${xid} 1`);
    });
    return mol(aStr(a), b.join(','));
  }

  const alcl3 = (p, cx = 0, cy = 0, cz = 0) => trigonal(p, 'Al', 'Cl', cx, cy, cz, 1.35);
  const febr3 = (p, cx = 0, cy = 0, cz = 0) => trigonal(p, 'Fe', 'Br', cx, cy, cz, 1.35);
  const bh3   = (p, cx = 0, cy = 0, cz = 0) => trigonal(p, 'B',  'H',  cx, cy, cz, 1.15);

  // Benzene ring with explicit reactive H on r0 (facing +x)
  function arene(cx = -2.6, cy = 0, hId = 'Hr') {
    const g = join(ph(cx, cy), mol(`${hId} H ${f(cx + 2.18)} ${f(cy)} 0`, ''));
    g.b[key('r0', hId)] = 1;
    g.a.r0.h = 0;
    return g;
  }

  return {place, orient, toMk, h2so4, hno3, h2o, oh, h3o, nh3, hx, x2, co2, trigonal, alcl3, febr3, bh3, arene};
})();
