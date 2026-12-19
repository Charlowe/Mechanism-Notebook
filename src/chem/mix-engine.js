    const MixEngine = (() => {
      const {ST, COMPOUNDS, RECIPES, namedReactionFor, CONDITIONS} = ChemData;
      const MC = MechCatalog;
      const R4 = MC.R4;

      /* every compound that declares a substrate class (sub) takes part in SN/E competition; fluorides are inert */
      const HALIDES = Object.keys(COMPOUNDS).filter(id => COMPOUNDS[id].sub && COMPOUNDS[id].X !== 'F');
      const NU = {HO: ['sb', 'HO'], NaCN: ['gn', 'CN'], NaI: ['gn', 'I'], tBuOK: ['bb', 't-BuO'], H2O: ['wk', 'OH']};

      function compete(id, st) {
        const [cl, x] = NU[id];
        const G = st.g, n = st.n, T = st.T >= 2 ? 1 : 0, sl = st.s;
        const rawSub = COMPOUNDS[G].sub;
        const sub = rawSub === 'allylX' ? 'p1' : rawSub, X0 = COMPOUNDS[G].X;
        const hi = sub === 't3' || sub === 'neo';

        const B = {SN2: {p1: 3, p2: 1, t3: -9, neo: -9}, E2: {p1: 0, p2: 1.5, t3: 3, neo: -9}, SN1: {p1: -6, p2: 0, t3: 3.5, neo: -1}, E1: {p1: -7, p2: -0.5, t3: 3, neo: -1.5}};
        const N = {SN2: {gn: 2, sb: 1, bb: -3, wk: -3}, E2: {gn: -2, sb: 2, bb: 4, wk: -6}, SN1: {gn: 0, sb: -2, bb: -3, wk: 2}, E1: {gn: 0, sb: -2, bb: -3, wk: 2}};
        const SO = {SN2: {p: 1.5, w: 1.5, a: 0, '': 0.5}, E2: {p: 0, w: -0.5, a: 1.5, '': 0}, SN1: {p: -1.5, w: 2, a: 1.5, '': 1.5}, E1: {p: -1.5, w: 2, a: 1.5, '': 1.5}};

        const W = {
          SN2: [
            hi ? 'Backside attack is blocked by three alkyl groups.' : sub === 'p2' ? 'A 2° carbon is partly hindered.' : 'An unhindered carbon allows backside attack.',
            cl === 'gn' ? 'A good nucleophile that is a weak base favours SN2.' : cl === 'sb' ? 'A strong base is also a good nucleophile.' : cl === 'bb' ? 'A bulky base cannot reach the carbon.' : 'A neutral nucleophile is too weak.',
            sl === 'p' ? 'A polar aprotic solvent leaves the nucleophile bare.' : ''
          ],
          E2: [
            sub === 'neo' ? 'There is no β-H on a neopentyl carbon.' : 'A β-H is available.',
            cl === 'bb' || cl === 'sb' ? 'A strong base removes the β-H.' : 'A weak base makes E2 slow.',
            sl === 'a' ? 'Alcohol as solvent favours elimination.' : '',
            T ? 'Heat favours elimination.' : ''
          ],
          SN1: [
            hi ? 'A stable 3° cation can form' + (sub === 'neo' ? ' after a methyl shift.' : '. (textbooks differ on the SN1/E1 balance; check your syllabus)') : sub === 'p2' ? 'A 2° cation is borderline.' : rawSub === 'allylX' ? 'The allylic cation is resonance-stabilised.' : 'A 1° cation is too unstable.',
            cl === 'wk' ? 'A weak nucleophile lets the cation form first.' : 'A strong nucleophile or base reacts before ionisation.',
            sl === 'p' ? 'Aprotic solvent does not stabilise ions.' : 'Protic solvent stabilises the ions.'
          ],
          E1: [
            'It shares the slow ionisation step with SN1.',
            T ? 'Heat tips the cation toward elimination.' : 'Cool conditions favour SN1 over E1.'
          ]
        };

        const R1 = R4(n - 1), R2 = R4(n - 2), R3 = R4(n - 3);
        const cs = sub === 'p1'
          ? {n: ['H', 'H', R1], e: ['H', 'H', 'H', R2]}
          : sub === 'p2'
            ? {n: ['H', 'CH₃', R2], e: [R3, 'H', 'H', 'CH₃']}
            : {n: ['CH₃', 'CH₃', R3], e: ['CH₃', 'CH₃', 'H', 'CH₃']};

        const prod = p => {
          if (p === 'E1' || p === 'E2') {
            if (G === 'br1b') return {outLabel: n === 4 ? '2-methylpropene' : '2-methyl' + ST[n - 1] + '-1-ene'};
            if (sub === 't3' || sub === 'neo') {
              if (id === 'tBuOK' && n >= 5) return {outLabel: '2-methyl' + ST[n - 1] + '-1-ene'};
              if (id === 'tBuOK') return {outLabel: '2-methylpropene'};
              return ['ene3', n];
            }
            if (id === 'tBuOK' || sub === 'p1') return ['ene', n];
            if (sub === 'p2') return [n > 3 ? 'ene2' : 'ene', n];
            return ['ene3', n];
          }
          if (x === 'HO' || x === 'OH') return [COMPOUNDS[G].alc || 'ol1', n];
          if (G === 'br1b' && x === 'CN') return {outLabel: '3-methyl' + ST[n] + 'anenitrile'};
          if (G === 'br1b' && x === 'I' && X0 !== 'I') return {outLabel: '1-iodo-2-methyl' + ST[n - 1] + 'ane'};
          if (rawSub === 'allylX' && x === 'CN') return {outLabel: n === 3 ? 'But-3-enenitrile' : ST[n] + '-3-enenitrile (allylic nitrile)'};
          if (rawSub === 'allylX' && x === 'I' && X0 !== 'I') return {outLabel: n === 3 ? 'Allyl iodide' : '3-iodo' + ST[n] + '-1-ene'};
          if (x === 'CN' && (sub === 'p1' || G === 'cl1')) return ['nit', n + 1];
          if (x === 'CN' && sub === 'p2') return {outLabel: n === 3 ? '2-methylpropanenitrile' : '2-methyl' + ST[n] + 'anenitrile'};
          if (x === 'I' && X0 !== 'I') return [G === 'br2' ? 'i2' : 'i1', n];
          return null;
        };

        const mech = {SN2: () => MC.sn2(cs, x), E2: () => MC.e2(cs, x), SN1: () => MC.sn1(cs, 'H₂O'), E1: () => MC.e1(cs)};
        const sc = Object.fromEntries(['SN2', 'E2', 'SN1', 'E1'].map(p => [p, Math.exp(B[p][sub] + N[p][cl] + (SO[p][sl] || 0) + (p[0] === 'E' ? 1.5 * T : 0))]));
        if (n < 2) {sc.E2 = 0; sc.E1 = 0;} // CH₃X has no β-H
        if (rawSub === 'allylX') {sc.SN2 *= 8; sc.SN1 *= 8; sc.E2 *= 0.2; sc.E1 *= 0.2;} // allylic resonance stabilises substitution
        const tot = Object.values(sc).reduce((a, b) => a + b, 0);
        const paths = Object.keys(sc)
          .map(p => {
            const pr = prod(p);
            return {id: p, pct: Math.round(100 * sc[p] / tot), why: W[p].filter(Boolean), to: Array.isArray(pr) ? pr : null, outLabel: pr && pr.outLabel ? pr.outLabel : '', mech: mech[p]};
          })
          .filter(p => p.pct >= 3)
          .sort((a, b) => b.pct - a.pct);

        const top = paths[0].id;
        let name;
        if (top === 'SN2' && x === 'I' && sl === 'p' && (sub === 'p1' || sub === 'p2') && X0 !== 'I') name = 'Finkelstein reaction';
        if (top === 'SN2' && x === 'CN' && sub === 'p1') name = 'Kolbe nitrile synthesis';
        if (top === 'E2' && id === 'HO' && sl === 'a' && T && (sub === 'p1' || sub === 'p2')) name = sub === 'p2' ? 'Dehydrohalogenation (Zaitsev)' : 'Dehydrohalogenation';

        return {k: 'rx', lab: id, name, to: paths[0].to, outLabel: paths[0].outLabel || '', paths};
      }

      function swarts(st) {
        const G = st.g, n = st.n;
        if (G === 'br1b') return {k: 'note', text: 'Swarts fluorination is followed here for straight-chain 1° halides only.'};
        if (COMPOUNDS[G].sub === 'p1') {
          return {
            k: 'rx', lab: 'AgF', name: 'Swarts reaction', to: ['f1', n],
            steps: ['Ag⁺ pulls the halide off and polarises the C–X bond', 'F⁻ attacks the carbon from behind (SN2)', 'AgX precipitates, which drives the reaction'],
            mech: () => MC.sn2({n: ['H', 'H', R4(n - 1)]}, 'F')
          };
        }
        return {k: 'note', text: 'Swarts fluorination is followed here for 1° halides only.'};
      }

      function wurtz(st) {
        const G = st.g, n = st.n;
        if (st.s !== 'e') return {k: 'need', text: 'dry ether: water would protonate and destroy the organometallic reagent', fix: {label: 'Use Dry ether', patch: {s: 'e'}}};
        if (COMPOUNDS[G].sub === 't3') return {k: 'rx', lab: 'Na, dry ether', to: ['ene3', n], steps: ['Sterically hindered 3° halide cannot couple by SN2', 'Organosodium/radical disproportionates via E2-like β-H loss → Branched alkene!'], mech: () => MC.e2({e: ['CH₃', 'CH₃', 'H', 'CH₃']}, 'R⁻')};
        if (G === 'br1b') return {k: 'note', text: 'β-Branched 1° halides couple slowly in Wurtz; not followed here.'};
        if (COMPOUNDS[G].sub === 'neo') return {k: 'note', text: 'Neopentyl halide is too hindered for Wurtz SN2 coupling and has no β-H for elimination.'};
        if (COMPOUNDS[G].sub === 'p2' || n > 4) return {k: 'note', text: 'Gives a coupled alkane; only 1° halides of up to 4 C are followed here.'};
        return {
          k: 'rx', lab: 'Na, dry ether', name: 'Wurtz reaction', to: ['ane', 2 * n],
          steps: ['Na gives one electron: R–X → R• + Na⁺X⁻', 'A second Na gives R• an electron: R⁻Na⁺', 'R⁻ attacks the other R–X; R–R forms as Na⁺ and X⁻ leave as NaX'],
          mech: () => MC.wurtzCoupling(false, MC.alk(n), MC.alk(n))
        };
      }

      function explainNoReaction(rs, comp, label, n) {
        const base = rs.find(r => r.none)?.none || 'No reaction under these conditions.';
        const has = typeof comp.has === 'function' ? comp.has(n) : comp.has;
        return has ? `${label} ${has}. ${base}` : base;
      }

      const SOLV_LABELS = {'': 'Any solvent', w: 'Water', a: 'Alcohol', e: 'Dry ether', p: 'Acetone / DMSO'};
      const TEMP_BANDS = Object.fromEntries(CONDITIONS.temp.map(b => [b.v, b]));
      const TEMP_LABELS = Object.fromEntries(CONDITIONS.temp.map(b => [b.v, b.action]));

      const ruleFor = (r, g) => {
        if (!r) return undefined;
        if (r.rules && r.rules[g] !== undefined) return r.rules[g];
        const tags = COMPOUNDS[g]?.tags || [];
        return r.tagRules && tags.map(t => r.tagRules[t]).find(v => v !== undefined);
      };

      function suggestConditionFix(rs, st) {
        const c = {s: st.s, T: st.T, l: st.l};
        const matched = rs.filter(r => ruleFor(r, st.g) !== undefined && r.ok);
        for (const r of matched) {
          if (r.ok({...c, l: !c.l})) return {label: c.l ? 'Turn off Light (dark)' : 'Turn on Light (hν)', patch: {l: !c.l}};
          for (const s of ['e', 'w', 'a', 'p', '']) {
            if (s !== c.s && r.ok({...c, s})) return {label: 'Use ' + SOLV_LABELS[s], patch: {s}};
          }
          for (const T of [0, 2, 3, 4, 1]) {
            if (T !== c.T && r.ok({...c, T})) return {label: TEMP_LABELS[T], patch: {T}};
          }
          for (const s of ['a', 'w', 'e']) for (const T of [4, 3, 2, 0]) {
            if (r.ok({...c, s, T})) return {label: `Use ${SOLV_LABELS[s]} + ${TEMP_BANDS[T].short}`, patch: {s, T}};
          }
        }
        return null;
      }

      function react(st) {
        if (!st.tray.size) return {k: 'idle'};

        if (st.tray.size === 1 && HALIDES.includes(st.g)) {
          const id = [...st.tray][0];
          if (NU[id]) return compete(id, st);
          if (id === 'AgF') return swarts(st);
          if (id === 'Na') return wurtz(st);
        }

        const cond = {s: st.s, T: st.T, l: st.l};
        const k = [...st.tray].sort().join(' ');
        const rs = RECIPES.filter(r => r.k === k);

        if (!rs.length) {
          const t = [...st.tray], seen = new Set();
          const near = RECIPES
            .filter(r => !seen.has(r.lab) && seen.add(r.lab))
            .map(r => [r, r.k.split(' ').filter(x => t.includes(x)).length])
            .filter(a => a[1])
            .sort((a, b) => b[1] - a[1] || a[0].k.length - b[0].k.length)
            .slice(0, 3)
            .map(a => a[0].lab);
          return {k: 'unk', near};
        }

        const need = [];
        for (const r of rs) {
          const rule = ruleFor(r, st.g);
          if (rule === undefined) continue;
          if (r.ok && !r.ok(cond)) {need.push(r.need); continue;}
          const out = typeof rule === 'function' ? rule({n: st.n, g: st.g, cond}) : rule;
          if (out && out.need) return {k: 'need', text: out.need, fix: out.fix || null};
          let name = namedReactionFor(r.lab, st.g, st.n);
          if (r.lab === 'HNO₃, H₂SO₄' && st.g === 'poh' && out.to?.[0] !== 'picr') name = undefined;
          if (r.lab === 'HNO₃, H₂SO₄' && st.g === 'dnp' && out.to?.[0] === 'picr') name = 'Picric acid synthesis';
          if (typeof out === 'string') return {k: 'note', text: out || 'No reaction.', lab: r.lab, name};
          if (out && out.note) return {k: 'note', text: out.note, lab: r.lab, name, vis: out.vis || null};
          const mech = out.mech
            ? () => out.mech({n: st.n, g: st.g, cond})
            : () => MC.forReaction(r.lab, st.g, st.n, out.to);
          return {k: 'rx', lab: r.lab, to: out.to || null, outLabel: out.outLabel || '', steps: out.pushes.split(';'), mech, name, vis: out.vis || null};
        }

        if (need.length) return {k: 'need', text: [...new Set(need)].join(', or '), fix: suggestConditionFix(rs, st)};

        const pr = rs.filter(r => !r.ok || r.ok(cond));
        const comp = COMPOUNDS[st.g];
        const tags = new Set(comp.tags || []);
        const near = [...new Set(pr.filter(r => r.wants && r.wants.some(t => tags.has(t))).map(r => r.lab))];
        if (near.length) return {k: 'unk', near};
        return {k: 'none', text: explainNoReaction(pr.length ? pr : rs, comp, comp.label, st.n)};
      }

      return {react};
    })();
