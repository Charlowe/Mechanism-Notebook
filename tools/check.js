// Headless check for index.html. Run: node tools/check.js
// Builds the engine module from index.html, runs the TESTS array, probes,
// family name/SMILES checks and the UNIQUE_NAMED preset sweep.
const fs = require('fs');
const os = require('os');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const lines = html.split('\n');
const start = lines.findIndex(l => l.includes("'use strict';"));
const mixStart = lines.findIndex(l => l.includes('const MixEngine = (() => {'));
let end = -1;
for (let i = mixStart + 1; i < lines.length; i++) { if (lines[i].trim() === '})();') { end = i; break; } }
let body = lines.slice(start, end + 1).join('\n');
const dfStart = lines.findIndex(l => l.includes('function defaultCondFor(r)'));
let dfEnd = -1, depth = 0, started = false;
for (let i = dfStart; i < lines.length; i++) {
  for (const ch of lines[i]) { if (ch === '{') { depth++; started = true; } else if (ch === '}') depth--; }
  if (started && depth === 0) { dfEnd = i; break; }
}
body += '\n' + lines.slice(dfStart, dfEnd + 1).join('\n') + '\nmodule.exports = {ChemData, MixEngine, defaultCondFor, MechCatalog, MechGeometry, Struct2D};\n';
const modPath = path.join(os.tmpdir(), 'mechanism_notebook_engine_' + process.pid + '.js');
fs.writeFileSync(modPath, body);
const {ChemData, MixEngine, defaultCondFor, MechCatalog, MechGeometry, Struct2D} = require(modPath);
fs.unlinkSync(modPath);

const {compoundName, RECIPES, UNIQUE_NAMED, COMPOUNDS} = ChemData;
const run = (g, n, tray, s = '', T = 1, l = false) =>
  MixEngine.react({g, n, tray: new Set(tray.split(' ').filter(Boolean)), s, T, l, hist: []});
const show = o => o.paths
  ? o.paths.map(p => p.id + ' ' + p.pct + '% ' + (p.to ? compoundName(p.to) : (p.outLabel || '-'))).join(' | ')
  : o.k === 'rx' ? (o.outLabel || (o.to ? compoundName(o.to) : '')) : o.k + ' ' + (o.text || (o.near || []).join(', ') || '');

const TESTS = [
  // [g, n, tray, s, T, l, expected product text (case-insensitive substring)]
  ['ene3', 4, 'H2 Ni', '', 1, false, '2-methylpropane'],
  ['ene2', 4, 'OsO4 H2O2', '', 1, false, 'butane-2,3-diol'],
  ['cycene', 5, 'mCPBA', '', 1, false, 'epoxycyclopentane'],
  ['cycene', 5, 'HBr', '', 1, false, 'bromocyclopentane'],
  ['ene', 3, 'Br2', 'w', 1, false, '1-bromopropan-2-ol'],
  ['ene3', 4, 'HBr ROOR', '', 1, false, '1-bromo-2-methylpropane'],
  ['ene3', 4, 'BH3 H2O2 HO', '', 1, false, '2-methylpropan-1-ol'],
  ['yne', 3, 'HBr', '', 1, false, '2,2-dibromopropane'],
  ['ol3', 4, 'HCl', '', 1, false, '2-chloro-2-methylpropane'],
  ['ane', 3, 'Cl2', '', 1, true, 'chloro'],
  ['ene', 2, 'Cl2', '', 1, false, 'dichloro'],
  ['ket', 3, 'mCPBA', '', 1, false, 'methyl ethanoate'],
  ['ket', 5, 'mCPBA', '', 1, false, 'propyl ethanoate'],
  ['ket', 4, 'Wittig', '', 1, false, '2-methylbut-1-ene'],
  ['epox', 3, 'RMgBr', '', 1, false, 'butan-2-ol'],
  ['ald', 3, 'HO', 'w', 1, false, '3-hydroxy-2-methylpentanal'],
  ['quat', 5, 'Ag2O', '', 2, false, 'ethene'],
  ['dnbr', 6, 'HO', 'w', 2, false, '2,4-dinitrophenol'],
  ['an', 6, 'PhN2 HO', '', 1, false, 'aminoazobenzene'],
  ['isocy', 2, 'H3O', '', 2, false, 'methan'],
  ['ald', 2, 'EtOH H3O', '', 2, false, 'diethoxy'],
  ['ket', 3, 'NH2OH', '', 1, false, 'propan-2-one oxime'],
  ['ol1', 3, 'H2SO4', '', 2, false, 'propoxypropane'],
  ['ol1', 3, 'RBr HO', '', 1, false, '1-methoxypropane'],
  ['ethr', 3, 'HI', '', 1, false, 'iodomethane'],
  ['acety', 2, 'RBr', '', 1, false, 'propyne'],
  ['pac', 6, 'EtOH H3O', '', 2, false, 'ethyl benzoate'],
  ['br3', 4, 'tBuOK', 'a', 2, false, '2-methylpropene'],
  ['allylbr', 3, 'HO', 'w', 1, false, 'prop-2-en-1-ol'],
  ['bald', 7, 'LiAlH4', '', 1, false, 'benzyl alcohol'],
  ['acp', 6, 'H2 Ni', '', 1, false, '1-phenylethanol'],
  ['pbenzol', 7, 'K2Cr2O7 H2SO4', '', 1, false, 'benzoic acid'],
  ['i1', 3, 'Mg', 'e', 1, false, 'magnesium'],
  ['poh', 6, 'Br2', '', 1, false, '4-bromophenol'],
  ['poh', 6, 'HNO3 H2SO4', '', 1, false, 'Nitrophenol'],
  ['poh', 6, 'HNO3 H2SO4', '', 2, false, 'Nitrophenol'],
  ['poh', 6, 'HNO3 H2SO4', '', 3, false, 'Nitrophenol'],
  ['ol1', 3, 'AcCl', '', 1, false, 'propyl ethanoate'],
  ['diol', 6, 'H3O', '', 2, false, 'hexanal'],
  ['pinacol', 6, 'H3O', '', 2, false, 'pinacolone'],
  // Step 3 additions: br1b
  ['br1b', 4, 'HO', '', 2, false, '2-methylpropan-1-ol'],
  ['br1b', 5, 'NaCN', '', 2, false, '3-methylpentanenitrile'],
  ['br1b', 4, 'tBuOK', '', 2, false, '2-methylpropene'],
  ['br1b', 4, 'NH3', '', 2, false, '2-methylpropan-1-amine'],
  ['br1b', 4, 'Mg', 'e', 2, false, '2-methylpropylmagnesium bromide'],
  // Step 3 additions: ol1b
  ['ol1b', 5, 'HBr', '', 1, false, '1-bromo-2-methylbutane'],
  ['ol1b', 5, 'PBr3', '', 1, false, '1-bromo-2-methylbutane'],
  ['ol1b', 5, 'SOCl2', '', 1, false, '1-chloro-2-methylbutane'],
  ['ol1b', 5, 'K2Cr2O7 H2SO4', '', 2, false, '2-methylbutanoic acid'],
  // Step 3 additions: epox3
  ['epox3', 5, 'HBr', '', 1, false, '3-bromo-2-methylbutan-2-ol'],
  ['epox3', 5, 'H3O', '', 2, false, '3-methylbutane-2,3-diol'],
  ['epox3', 5, 'HO', '', 2, false, '3-methylbutane-2,3-diol'],
  ['epox3', 5, 'LiAlH4', '', 1, false, '2-methylbutan-2-ol'],
  ['epox3', 5, 'NH3', '', 2, false, '3-amino-2-methylbutan-2-ol'],
  // Step 3 additions: aminoal
  ['aminoal', 3, 'HBr', '', 1, false, '1-bromopropan-2-amine'],
  ['aminoal', 3, 'PBr3', '', 1, false, '1-bromopropan-2-amine'],
  ['aminoal', 3, 'SOCl2', '', 1, false, '1-chloropropan-2-amine'],
  ['aminoal', 3, 'K2Cr2O7 H2SO4', '', 2, false, 'not modelled yet'],
  // Audit gap fixes
  ['bald', 7, 'H2 Ni', '', 1, false, 'benzyl alcohol'],
  ['bald', 7, 'ZnHg HCl', '', 2, false, 'toluene'],
  ['pac', 7, 'LiAlH4', '', 1, false, 'benzyl alcohol'],
  ['pbenzol', 7, 'SOCl2', '', 1, false, 'Benzyl chloride'],
  ['pbenzol', 7, 'PBr3', '', 1, false, 'Benzyl bromide'],
  ['pbenzol', 7, 'HBr', '', 1, false, 'Benzyl bromide'],
  ['an', 6, 'Br2', '', 1, false, '2,4,6-Tribromoaniline'],
  ['oxime', 3, 'SOCl2', '', 1, false, 'nitrile'],
  ['pacyl', 7, 'NaBH4', '', 1, false, 'Benzyl alcohol'],
  ['est', 4, 'DIBAL', 'e', 0, false, 'ethanal'],
  // Batch 3 Part B
  ['dies', 10, 'NaOEt EtOH', 'a', 2, false, 'ethyl 2-oxocyclopentane-1-carboxylate'],
  ['dies', 11, 'NaOEt EtOH', 'a', 2, false, 'ethyl 2-oxocyclohexane-1-carboxylate'],
  ['dies', 9, 'NaOEt EtOH', 'a', 2, false, 'Dieckmann closing needs a 1,6- or 1,7-diester'],
  ['benzalacetone', 10, 'Malonic NaOEt', 'a', 1, false, 'Diethyl 2-(3-oxo-1-phenylbutyl)propanedioate'],
  ['chone', 6, 'MVK NaOEt', 'a', 2, false, 'Hexahydronaphthalen-2(3H)-one'],
  ['ald', 2, 'Zn BrCH2CO2Et', 'e', 1, false, 'Ethyl 3-hydroxybutanoate'],
  ['ald', 2, 'AlOEt3', '', 1, false, 'Ethyl ethanoate'],
  ['ald', 3, 'AlOEt3', '', 1, false, 'propyl propanoate'],
  ['ald', 1, 'AlOEt3', '', 1, false, 'Methanal prefers Cannizzaro'],
  ['ket', 4, 'AlOiPr3 iPrOH', '', 2, false, 'Butan-2-ol'],
  ['ald', 2, 'AlOiPr3 iPrOH', '', 2, false, 'Ethanol'],
  ['ol2', 4, 'AlOiPr3 Acetone', '', 2, false, 'Butan-2-one'],
  ['ol2', 3, 'AlOiPr3 Acetone', '', 2, false, 'no net change'],
  ['ol1', 2, 'AlOiPr3 Acetone', '', 2, false, 'not modelled'],
  ['ald', 2, 'NH4Cl NaCN', 'w', 1, false, '2-aminopropanenitrile'],
  ['ket', 3, 'NH4Cl NaCN', 'w', 1, false, '2-amino-2-methylpropanenitrile'],
  ['aminonit', 3, 'H3O', '', 2, false, '2-aminopropanoic acid'],
  ['benzil', 14, 'HO', 'a', 2, false, 'Benzilic acid'],
  ['diene', 4, 'MaleicAnh', '', 2, false, 'Cyclohex-4-ene-1,2-dicarboxylic anhydride'],
  ['diene', 4, 'MaleicAnh', '', 2, true, 'warming (no light needed)'],
  ['apeth', 9, 'Heat', '', 3, false, '2-Allylphenol'],
  ['dz', 6, 'EtOH', '', 2, false, 'Benzene'],
  ['ald', 2, 'EthanalHO', '', 1, false, 'up to four products'],
  ['ket', 3, 'EthanalHO', '', 1, false, 'up to four products'],
  ['vbr', 2, 'NaNH2', '', 1, false, 'Ethyne'],
  ['anis', 7, 'HNO3 H2SO4', '', 1, false, '4-Nitroanisole'],
  ['bald', 7, 'EthanalHO', '', 1, false, 'Cinnamaldehyde'],
  ['acid', 2, 'Elec HO', '', 1, false, 'ethane'],
  ['acid', 3, 'Elec HO', '', 1, false, 'butane'],
  ['acid', 2, 'Elec', '', 1, false, 'weak acid'],
];

let fails = 0;
for (const [g, n, tray, s, T, l, exp] of TESTS) {
  let out;
  try { out = show(run(g, n, tray, s, T, l)); } catch (e) { out = 'THROW ' + e.message; }
  if (!out.toLowerCase().includes(exp.toLowerCase())) {
    fails++;
    console.log('FAIL', g, n, tray, s, T, l, '=>', out, '| expected', exp);
  }
}
console.log('TESTS', TESTS.length - fails, '/', TESTS.length, 'passed');

const NEW_MECHS = ['dieckmann', 'michael', 'benzilic', 'dielsAlder', 'claisenRe', 'e2vinyl', 'claisenSchmidtEthanal'];
let mechBad = 0;
for (const name of NEW_MECHS) {
  let m;
  try { m = MechCatalog[name](); } catch (e) { mechBad++; console.log('MECH THROW', name, e.message); continue; }
  if (!m || !Array.isArray(m.f) || m.f.length === 0) { mechBad++; console.log('MECH EMPTY', name); continue; }
  for (const fr of m.f) {
    if (/TS/.test(fr.title)) continue;
    const sum = {};
    for (const [k, o] of Object.entries(fr.b || {})) {
      if (o <= 0) continue;
      const [a, b] = k.split('-');
      sum[a] = (sum[a] || 0) + o;
      sum[b] = (sum[b] || 0) + o;
    }
    for (const [id, val] of Object.entries(sum)) {
      const lab = (m.lab && m.lab[id]) || id;
      if (/^C(?!l|r|u|o)/.test(lab) && val > 4.0001) { mechBad++; console.log('MECH VALENCE', name, fr.title, id, lab, val); }
    }
  }
}
console.log('new mech checks bad', mechBad);

// Label sanity: no mechanism atom may have an empty, whitespace-only or "_" label.
let labelBad = 0;
const labelChecks = [];
for (const name of NEW_MECHS) { try { labelChecks.push([name, MechCatalog[name]()]); } catch (e) {} }
for (const name of Object.keys(MechCatalog)) {
  if (NEW_MECHS.includes(name) || typeof MechCatalog[name] !== 'function') continue;
  try { const m = MechCatalog[name](); if (m && m.f && m.f[0] && m.f[0].p) labelChecks.push([name, m]); } catch (e) {}
}
try { labelChecks.push(['nitrate phenol', MechCatalog.nitrate({subs: [{pos: 0, g: 'OH'}], attack: 3, note: ''})]); } catch (e) {}
for (const [name, m] of labelChecks) {
  const ids = new Set();
  for (const fr of (m.f || [])) for (const id of Object.keys(fr.p || {})) ids.add(id);
  for (const id of ids) {
    const lab = m.lab && m.lab[id];
    if (typeof lab !== 'string' || !lab.trim() || /^_+$/.test(lab.trim())) {
      labelBad++;
      console.log('LABEL BAD', name, id, JSON.stringify(lab));
    }
  }
}
console.log('label sanity bad', labelBad);

const probes = [
  ['neo', 5, 'tBuOK', '', 1, false], ['neo', 4, 'tBuOK', '', 1, false], ['neo', 5, 'tBuOK', 'a', 2, false],
  ['allylbr', 4, 'NaCN', '', 1, false], ['br2', 4, 'NaCN', '', 1, false],
  ['diol', 3, 'H3O', '', 2, false], ['diol', 6, 'H3O', '', 2, false],
  ['aldol', 4, 'HO', 'w', 2, false], ['aldol', 6, 'HO', 'w', 2, false],
  ['pac_ph', 8, 'AlCl3', '', 2, false], ['pac_ph', 8, 'AlCl3', '', 0, false], ['pac_ph', 8, 'FeBr3', '', 2, false],
  ['ene3', 4, 'OsO4 H2O2', '', 1, false], ['ene3', 5, 'OsO4 H2O2', '', 1, false], ['ene3', 6, 'OsO4 H2O2', '', 1, false],
  ['br3', 4, 'tBuOK', 'a', 2, false], ['br3', 5, 'tBuOK', 'a', 2, false],
  ['an', 6, 'Br2', '', 1, false],
];
let throws = 0;
for (const p of probes) {
  try { show(run(...p)); }
  catch (e) { throws++; console.log('THROW', p[0], p[1], p[2], e.message); }
}
console.log('probe throws', throws);

const cc = s => (s.replace(/Cl/g, 'Q').replace(/\[Br\]/g, 'R').replace(/Br/g, 'R').match(/[Cc]/g) || []).length;
let bad = 0;
for (const id of Object.keys(COMPOUNDS)) {
  const c = COMPOUNDS[id];
  if (typeof c.name !== 'function' || typeof c.smiles !== 'function') continue;
  for (let n = c.minC; n <= 8; n++) {
    const sm = c.smiles(n), nm = c.name(n);
    if (/undefined/.test(nm + sm)) { bad++; console.log('BAD NAME', id, n, nm, sm); continue; }
    if (!c.tags || !c.tags.some(t => ['hal', 'hal1', 'hal2', 'hal3', 'ol', 'diol', 'eth', 'epox'].includes(t))) continue;
    if (id === 'aminoal' || id === 'ol1b' || id === 'br1b' || id === 'epox3' || id === 'diol3') {
      const cnt = cc(sm);
      if (cnt !== n) { bad++; console.log('BAD SMILES', id, n, cnt, nm, sm); }
    }
  }
}
console.log('family checks bad', bad);

let hasBad = 0;
for (const id of Object.keys(COMPOUNDS)) {
  const c = COMPOUNDS[id];
  for (let n = c.minC; n <= 8; n++) {
    const h = typeof c.has === 'function' ? c.has(n) : c.has;
    if (typeof h !== 'string' || !h.trim() || /undefined/.test(h)) {
      hasBad++; console.log('BAD has', id, n, h);
    }
    let noneText = '';
    for (const r of RECIPES) {
      const cnd = defaultCondFor(r);
      let o;
      try { o = run(id, n, r.k, cnd.s, cnd.T, cnd.l); } catch (e) { o = {}; }
      if (o.k === 'none') { noneText = o.text || ''; break; }
    }
    if (!noneText || /undefined/.test(noneText)) {
      hasBad++; console.log('BAD no-reaction text', id, n, noneText);
    }
  }
}
console.log('has checks bad', hasBad);

let pi = 0;
UNIQUE_NAMED.forEach(e => {
  const r = RECIPES.find(x => x.lab === e.lab);
  if (!r) { pi++; console.log('NO RECIPE', e.name, e.lab); return; }
  const n = e.n || Math.max(COMPOUNDS[e.g].minC, 2);
  const c = Object.assign(defaultCondFor(r), e.s ? {s: e.s} : {}, e.T != null ? {T: e.T} : {});
  try {
    const out = show(run(e.g, n, r.k, c.s, c.T, c.l));
    if (/undefined/.test(out)) { pi++; console.log('UNDEF', e.name, out); }
  } catch (err) { pi++; console.log('CRASH', e.name, e.lab, err.message); }
});
console.log('preset entries', UNIQUE_NAMED.length, 'preset issues', pi);

// ---------------------------------------------------------------------------
// Part C geometry audit: node tools/check.js --geometry
// ---------------------------------------------------------------------------
function runGeometryAudit() {
  const {RECIPES, COMPOUNDS} = ChemData;
  const isExact = MechGeometry.isExactOrder;
  const labelOf = MechGeometry.labelOf;
  const elOf = (m, id) => MechGeometry.elementOf(labelOf(m.lab, id));
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] || 0) - (b[2] || 0));
  const MIN_ANGLE = 75 * Math.PI / 180;
  const emptyStats = () => ({formed: 0, outside: 0, short60: 0, nonbonded055: 0, minViol: 0, angleUnder: 0});

  function frameFacts(m, fr) {
    const p = fr.p, els = {}, isH = {};
    for (const id of Object.keys(p)) { els[id] = elOf(m, id); isH[id] = els[id] === 'H'; }
    const adj = {}, exactAdj = {};
    for (const id of Object.keys(p)) { adj[id] = new Set(); exactAdj[id] = new Set(); }
    const b = fr.b || {};
    let fractional = false;
    for (const [k, o] of Object.entries(b)) {
      if (o <= 1e-9) continue;
      const [a, c] = k.split('-');
      if (!p[a] || !p[c]) continue;
      adj[a].add(c); adj[c].add(a);
      if (!isExact(o)) fractional = true;
    }
    for (const [k, o] of Object.entries(b)) {
      if (!isExact(o)) continue;
      const [a, c] = k.split('-');
      if (!p[a] || !p[c]) continue;
      exactAdj[a].add(c); exactAdj[c].add(a);
    }
    return {els, isH, adj, exactAdj, fractional};
  }

  function analyzeFrame(m, fr, stats, cleanCheck) {
    const p = fr.p, b = fr.b || {}, ids = Object.keys(p);
    const {els, isH, adj, exactAdj, fractional} = frameFacts(m, fr);
    let clean = true;
    // constrained exact bonds with known L0 (frames with a fractional-order bond are not length-checked)
    for (const [k, o] of Object.entries(b)) {
      if (!isExact(o)) continue;
      const [a, c] = k.split('-');
      if (!p[a] || !p[c]) continue;
      const L0 = MechGeometry.refLength(els[a], els[c]);
      if (!L0) continue;
      const d = dist(p[a], p[c]);
      if (!fractional) {
        stats.formed++;
        if (d < 0.75 * L0 || d > 1.25 * L0) stats.outside++;
        if (d < 0.60 * L0) stats.short60++;
      }
      if (d < 0.80 * L0 || d > 1.25 * L0) clean = false;
    }
    // non-bonded pairs and C3.4 violations
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const a = ids[i], c = ids[j];
      if (adj[a].has(c)) continue;
      const d = dist(p[a], p[c]);
      if (d < 0.55) stats.nonbonded055++;
      let common = false;
      for (const x of adj[a]) if (adj[c].has(x)) { common = true; break; }
      if (common) continue;
      const min = (isH[a] || isH[c]) ? 0.55 : 0.75;
      if (d < min) { stats.minViol++; clean = false; }
    }
    // angles at atoms with 2+ constrained-bond neighbours
    for (const centre of ids) {
      const nb = [...exactAdj[centre]];
      if (nb.length < 2) continue;
      for (let i = 0; i < nb.length; i++) for (let j = i + 1; j < nb.length; j++) {
        const a = nb[i], c = nb[j];
        const pc = p[centre], pa = p[a], pb = p[c];
        const va = [pa[0] - pc[0], pa[1] - pc[1], (pa[2] || 0) - (pc[2] || 0)];
        const vb = [pb[0] - pc[0], pb[1] - pc[1], (pb[2] || 0) - (pc[2] || 0)];
        const la = Math.hypot(...va), lb = Math.hypot(...vb);
        if (la < 1e-9 || lb < 1e-9) continue;
        const dot = Math.max(-1, Math.min(1, (va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]) / (la * lb)));
        if (Math.acos(dot) < MIN_ANGLE) { stats.angleUnder++; clean = false; }
      }
    }
    if (cleanCheck) cleanCheck.clean = clean;
  }

  // 1. Sweep all recipes x compounds x n x solvent x T x light, dedup mechanisms
  const seen = new Set();
  const recs = [];
  for (const r of RECIPES) {
    const tray = new Set(r.k.split(' '));
    for (const g of Object.keys(COMPOUNDS)) {
      const comp = COMPOUNDS[g];
      const baseN = Math.max(comp.minC, 2);
      for (const n of [baseN, baseN + 1]) for (const s of ['', 'w', 'a']) for (let T = 0; T <= 4; T++) for (const l of [false, true]) {
        let o;
        try { o = MixEngine.react({g, n, tray: new Set(tray), s, T, l, hist: []}); }
        catch (e) { continue; }
        if (o.k !== 'rx') continue;
        const ms = [];
        if (typeof o.mech === 'function') { try { ms.push(o.mech()); } catch (e) {} }
        if (Array.isArray(o.paths)) for (const pth of o.paths) if (typeof pth.mech === 'function') { try { ms.push(pth.mech()); } catch (e) {} }
        for (const m of ms) {
          if (!m || !Array.isArray(m.f) || !m.f.length) continue;
          const recipe = o.lab || r.lab;
          const key = recipe + '|' + g + '|' + n + '|' + m.f.length + '|' + m.f[0].title;
          if (seen.has(key)) continue;
          seen.add(key);
          recs.push({recipe, g, n, mech: m});
        }
      }
    }
  }
  console.log('\n=== Geometry audit ===');
  console.log('distinct mechanisms', recs.length);

  const before = emptyStats(), after = emptyStats();
  let uncleanFrames = 0, untouchedBad = 0, idempotentBad = 0, structureBad = 0, nanBad = 0;
  const bigCorrections = [];

  for (const rec of recs) {
    const m = rec.mech;
    const rr = MechGeometry.relax(m);
    // invariant: bonds/labels/charges/arrows/energies identical
    const strip = x => JSON.stringify({
      facts: x.facts, lab: x.lab,
      f: x.f.map(fr => ({title: fr.title, e: fr.e, b: fr.b, note: fr.note, q: fr.q, a: fr.a}))
    });
    if (strip(m) !== strip(rr)) structureBad++;
    // invariant: idempotent
    const rrr = MechGeometry.relax(rr);
    if (JSON.stringify(rrr) !== JSON.stringify(rr)) idempotentBad++;
    for (let fi = 0; fi < m.f.length; fi++) {
      const fr = m.f[fi], rfr = rr.f[fi];
      analyzeFrame(m, fr, before);
      analyzeFrame(rr, rfr, after);
      // NaN/Infinity
      for (const id of Object.keys(rfr.p)) {
        if (!rfr.p[id].every(Number.isFinite)) nanBad++;
      }
      // untouched when initially clean
      const c = {clean: false};
      const tmp = emptyStats();
      analyzeFrame(m, fr, tmp, c);
      if (c.clean) {
        uncleanFrames++;
        if (JSON.stringify(fr.p) !== JSON.stringify(rfr.p)) untouchedBad++;
      }
      // large corrections > 0.3 units
      const moved = [];
      for (const id of Object.keys(fr.p)) {
        const d = dist(fr.p[id], rfr.p[id]);
        if (d > 0.3) moved.push(id + ' ' + d.toFixed(3));
      }
      if (moved.length) bigCorrections.push(`${rec.recipe} | ${rec.g} n=${rec.n} | frame ${fi} "${fr.title}" | ${moved.join(', ')}`);
    }
  }

  const pct = (x, y) => y ? (100 * x / y).toFixed(2) + '%' : '0.00%';
  const fmtStats = st => `formed bonds outside ±25%: ${st.outside}/${st.formed} (${pct(st.outside, st.formed)}), shorter than 60%: ${st.short60}, non-bonded pairs <0.55: ${st.nonbonded055}, pairs under C3.4 mins: ${st.minViol}, angles <75°: ${st.angleUnder}`;
  console.log('BEFORE:', fmtStats(before));
  console.log('AFTER: ', fmtStats(after));
  console.log('mechanisms needing an atom correction >0.3 units:', bigCorrections.length);
  bigCorrections.forEach(x => console.log('  BIG', x));

  let geomFail = 0;
  const inv = (ok, label) => { console.log('INVARIANT', ok ? 'PASS' : 'FAIL', label); if (!ok) geomFail++; };
  inv(idempotentBad === 0, `idempotent (bad ${idempotentBad})`);
  inv(untouchedBad === 0, `untouched when fine (bad ${untouchedBad})`);
  inv(structureBad === 0, `bonds/labels/charges/arrows/energies unchanged (bad ${structureBad})`);
  inv(nanBad === 0, `no NaN/Infinity (bad ${nanBad})`);
  inv(after.formed > 0 && after.outside / after.formed < 0.005, `after outside ±25% < 0.5% (now ${pct(after.outside, after.formed)})`);
  inv(after.short60 === 0, `after shorter than 60% = 0 (now ${after.short60})`);
  inv(after.nonbonded055 === 0, `after non-bonded pairs <0.55 = 0 (now ${after.nonbonded055})`);

  // C5 specific cases before/after
  console.log('\n--- C5 specific cases ---');
  const recipeByLab = lab => RECIPES.find(r => r.lab === lab);
  function caseMech(lab, g, n, pickPath) {
    const r = recipeByLab(lab) || RECIPES.find(x => x.k === lab);
    if (!r) return null;
    const c = defaultCondFor(r);
    let o;
    try { o = MixEngine.react({g, n: n || COMPOUNDS[g].minC, tray: new Set(r.k.split(' ')), s: c.s, T: c.T, l: c.l, hist: []}); }
    catch (e) { return null; }
    if (pickPath && o.paths) {
      const pp = o.paths.find(p => p.id === pickPath);
      return pp && pp.mech ? pp.mech() : null;
    }
    if (o.k === 'rx') return typeof o.mech === 'function' ? o.mech({n: n || COMPOUNDS[g].minC, g, cond: c}) : null;
    return null;
  }
  function bondLen(mech, fi, a, b) {
    const fr = mech.f[fi === -1 ? mech.f.length - 1 : fi];
    if (!fr || !fr.p[a] || !fr.p[b]) return null;
    return dist(fr.p[a], fr.p[b]);
  }
  const c5cases = [
    ['br1', 2, 'aq. NaOH', 'E2', ['O', 'H'], 'O-H'],
    ['br1', 2, 'NaNH₂', null, ['O', 'H'], 'N-H'],
    ['ethr', null, 'HI (excess / heat)', null, ['O', 'H'], 'O-H'],
    ['ket', null, 'm-CPBA', null, ['R', 'C'], 'R-C'],
    ['est', 4, 'NaOEt, EtOH', null, ['Ca', 'C1'], 'Ca-C1'],
    ['ene', null, 'HBr, peroxide', null, ['X', 'a'], 'X-a'],
    ['yne', 2, 'Red-hot Fe tube', null, ['a', 'b'], 'a-b'],
  ];
  for (const [g, n, lab, pick, pair, pname] of c5cases) {
    const m = caseMech(lab, g, n, pick);
    if (!m) { console.log('C5', g, lab, 'NO MECHANISM'); continue; }
    const r = MechGeometry.relax(m);
    const b0 = bondLen(m, -1, pair[0], pair[1]);
    const b1 = bondLen(r, -1, pair[0], pair[1]);
    let extra = '';
    if (lab === 'Red-hot Fe tube') {
      const ringBonds = ['a-b', 'b-c', 'c-d', 'd-e', 'e-f', 'f-a'];
      const fmt = mm => ringBonds.map(k => { const [x, y] = k.split('-'); return bondLen(mm, -1, x, y).toFixed(3); }).join(',');
      extra = ' | ring bonds before [' + fmt(m) + '] after [' + fmt(r) + ']';
    }
    console.log(`C5 ${g} n=${n || COMPOUNDS[g].minC} + ${lab} final ${pname}: before ${b0 == null ? 'n/a' : b0.toFixed(3)} -> after ${b1 == null ? 'n/a' : b1.toFixed(3)}${extra}`);
  }

  // C6 Struct2D audit
  console.log('\n--- C6 Struct2D audit ---');
  const mols = [];
  mols.push(['CC[Br]', 'CC[Br]']);
  for (const id of Object.keys(COMPOUNDS)) {
    const c = COMPOUNDS[id];
    if (typeof c.smiles !== 'function') continue;
    for (let n = c.minC; n <= Math.max(8, c.minC); n++) {
      let sm; try { sm = c.smiles(n); } catch (e) { sm = ''; }
      if (!sm || /undefined/.test(sm)) continue;
      mols.push([id + ' n=' + n, sm]);
    }
  }
  const outliers = [];
  const overlapOutliers = [];
  let s2Total = 0;
  for (const [name, smi] of mols) {
    let lay;
    try { lay = Struct2D.auditLayout(smi); } catch (e) { continue; }
    const {A, B, P} = lay;
    if (!A || !B || !P || P.some(x => !x)) continue;
    const lens = B.map(([a, b]) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]));
    if (!lens.length) continue;
    s2Total++;
    const heavyIdx = [], heavyLens = [];
    B.forEach(([a, b], i) => { if (A[a].e !== 'H' && A[b].e !== 'H') { heavyIdx.push(i); heavyLens.push(lens[i]); } });
    const meanAll = lens.reduce((a, b) => a + b, 0) / lens.length;
    const meanHeavy = heavyLens.length ? heavyLens.reduce((a, b) => a + b, 0) / heavyLens.length : meanAll;
    // heavy-atom bonds compared to heavy-atom mean (intrinsic C-H/H-X shorter bonds are reported separately)
    heavyIdx.forEach((bi, k) => {
      const L = heavyLens[k];
      if (Math.abs(L - meanHeavy) > 0.15 * meanHeavy) outliers.push(`${name} (${smi}) bond ${B[bi][0]}-${B[bi][1]} ${L.toFixed(1)} vs heavy mean ${meanHeavy.toFixed(1)}`);
    });
    const bset = new Set(B.map(([a, b]) => a < b ? a + '-' + b : b + '-' + a));
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
      if (bset.has(i + '-' + j)) continue;
      const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
      if (d < 0.6 * meanAll) overlapOutliers.push(`${name} (${smi}) pair ${i}-${j} d=${d.toFixed(1)} mean=${meanAll.toFixed(1)}`);
    }
  }
  console.log('Struct2D molecules audited:', s2Total);
  console.log('Struct2D heavy-bond >±15% of heavy mean:', outliers.length);
  outliers.slice(0, 80).forEach(x => console.log('  S2D-BOND', x));
  if (outliers.length > 80) console.log('  ... and', outliers.length - 80, 'more');
  console.log('Struct2D non-bonded pairs <0.6 mean:', overlapOutliers.length);
  overlapOutliers.slice(0, 80).forEach(x => console.log('  S2D-OVERLAP', x));
  if (overlapOutliers.length > 80) console.log('  ... and', overlapOutliers.length - 80, 'more');

  // 4. Short sample (5 mechanisms)
  console.log('\n--- Sample relaxed positions (5 mechanisms) ---');
  for (const rec of recs.slice(0, 5)) {
    const rr = MechGeometry.relax(rec.mech);
    console.log(`SAMPLE ${rec.recipe} | ${rec.g} n=${rec.n}`);
    const f0 = rec.mech.f[0], r0 = rr.f[0];
    for (const id of Object.keys(f0.p).slice(0, 8)) {
      const a = f0.p[id].map(v => +v.toFixed(3));
      const b = r0.p[id].map(v => +v.toFixed(3));
      if (JSON.stringify(a) !== JSON.stringify(b)) console.log(`  ${id}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
    }
  }
  return geomFail ? 1 : 0;
}

const geomFail = process.argv.includes('--geometry') ? runGeometryAudit() : 0;
if (fails || throws || bad || pi || hasBad || mechBad || labelBad || geomFail) process.exit(1);
