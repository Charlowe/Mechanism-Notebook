    const PackRegistry = (() => {
      const packs = [];
      const mechs = {};
      const routers = [];
      const recipes = [];
      const named = [];
      const contrasts = [];
      const selfMult = {};
      const selfRules = [];

      const register = (id, fn) => packs.push({id, fn});

      function buildCatalog(T) {
        const MG = MechGraph;
        for (const p of packs) {
          const reg = p.fn({MG, T});
          if (reg.mechs) Object.assign(mechs, reg.mechs);
          if (reg.router) routers.push(reg.router);
        }
        function forReaction(lab, g, n, to) {
          for (const r of routers) {
            const out = r(lab, g, n, to);
            if (out) return out;
          }
          return null;
        }
        return {...T, ...mechs, forReaction};
      }

      function buildChemData(CData, RData, MC) {
        const {ST, C, COMPOUND_GROUPS, COMPOUNDS, compoundName} = CData;
        const {REAGENT_GROUPS, REAGENT_NAMES, CONDITIONS, VIS, REAGENT_TINTS} = RData;
        const {R4} = MC;

        const heat = c => c.T >= 2;
        const to = (g, pushes, mech, d = 0, vis) => ({n}) => ({to: [g, n + d], pushes, mech, vis});
        const sec = (a, b, pushes, mech) => ({n}) => ({to: [n < 3 ? a : b, n], pushes, mech});
        const ar = (g, pushes, mech, vis) => () => ({to: [g, 6], pushes, mech, vis});
        const each = (ids, rule) => Object.fromEntries(ids.map(i => [i, rule]));
        const mix = (...ps) => ps.slice().sort((a, b) => a[1] - b[1]).map(p => compoundName(p)).join(' + ');
        const split2 = (a, b, pushes, mech) => a[0] === b[0] && a[1] === b[1]
          ? {to: a, pushes: pushes + ' (2 equivalents of the same product)', mech}
          : {outLabel: mix(a, b), pushes, mech};
        const kSort = spec => spec.split(' ').sort().join(' ');
        const rx = (lab, keys, opts) => ({lab, k: kSort(keys), ...opts});

        const ADD_SYN = 'H₂ sits on the metal surface;Both H atoms add to the same face (syn)';
        const WATER_MG = 'The carbon bonded to Mg/Li is strongly basic;It takes a proton, destroying the organometallic reagent';
        const EAS = E => `The ring π electrons attack ${E};A resonance-stabilised σ-complex forms (slow);H⁺ is lost and aromaticity returns`;
        const MIX_OP = 'Ring activating: ortho and para products form together.';
        const META_DEACT = 'Electron-withdrawing substituent is deactivating and meta-directing: slow reaction gives mainly meta product.';
        const NO_FC = 'Friedel–Crafts fails: strongly deactivated rings resist attack, and NH₂/NHR/OH complex with AlCl₃.';
        const GRIG_ADD = 'The C–Mg carbon attacks the C=O carbon;The π pair moves onto O;Acid work-up protonates the alkoxide';
        const grigQuenchRule = (donor = 'O', lbl = 'RO') => () => ({to: ['ane', 1], pushes: 'Acidic H protonates CH₃⁻ of CH₃MgBr;Methane gas (CH₄↑) escapes and your Grignard reagent is destroyed!', mech: () => MC.grigQuench(donor, lbl)});

        const mechSN2 = (g, x) => ({n}) => {
          const secG = g === 'br2' || g === 'ol2';
          return MC.sn2({n: ['H', secG ? 'CH₃' : 'H', secG ? R4(n - 2) : R4(n - 1)]}, x);
        };
        const mechE2 = (g, base) => ({n}) => {
          const secG = g === 'br2' || g === 'ol2';
          return MC.e2({e: secG ? [R4(n - 3), 'H', 'H', 'CH₃'] : ['H', 'H', 'H', R4(n - 2)]}, base);
        };
        const mechH2 = (g, o, stop) => ({n}) => {
          if (['ene', 'ene2', 'ene3', 'cycene', 'yne', 'yne2'].includes(g)) return MC.hydrogenate(g, n, stop === 'ene' ? 'Pd' : 'Ni', stop);
          return MC.across('C', g === 'nit' || g === 'isocy' || g === 'oxime' ? 'N' : (g === 'ald' || g === 'ket') ? 'O' : 'C', 'H', 'H', o, 'Catalytic hydrogenation on a metal surface.', 'H₂ splits on the metal; the π bond sits on it.');
        };
        const mechHydration = g => ({n}) => MC.as(MC.alkene({r: [g === 'ene2' ? 'CH₃' : R4(n - 2), 'H']}, 'hbr'), g === 'ene2' ? {a: 'CH₃', Z: 'OH₂'} : {Z: 'OH₂'});

        const api = {
          ST, C, COMPOUNDS, compoundName, VIS, MC, R4, heat, to, sec, ar, each, mix, split2, kSort, rx,
          ADD_SYN, WATER_MG, EAS, MIX_OP, META_DEACT, NO_FC, GRIG_ADD, grigQuenchRule,
          mechSN2, mechE2, mechH2, mechHydration
        };

        for (const p of packs) {
          const reg = p.fn({MG: MechGraph, T: MechTemplates});
          if (reg.recipes) recipes.push(...reg.recipes(api));
          if (reg.named) named.push(...reg.named);
          if (reg.contrasts) contrasts.push(...reg.contrasts);
          if (reg.selfMult) Object.assign(selfMult, reg.selfMult);
          if (reg.selfRule) selfRules.push(reg.selfRule);
        }

        const NAMED_REACTIONS = named
          .slice()
          .sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9))
          .map(item => {
            const line = typeof item === 'string' ? item : item.line;
            const [name, lab, g, n, s, T] = line.split('|');
            return {name, lab, g, n: n ? +n : null, s, T: T !== undefined && T !== '' ? +T : null};
          });
        const UNIQUE_NAMED = [...new Map(NAMED_REACTIONS.map(e => [e.name, e])).values()];
        const NAME_ALIAS = {ene2: 'ene', ene3: 'ene', cycene: 'ene', yne2: 'yne'};
        const namedReactionFor = (lab, g, n) => {
          const exact = NAMED_REACTIONS.filter(e => e.lab === lab && e.g === g);
          if (exact.length) return (exact.find(e => e.n === n) || exact.find(e => e.n == null) || {}).name;
          const gg = NAME_ALIAS[g] || g;
          return (NAMED_REACTIONS.find(e => e.lab === lab && e.g === gg && e.n === n) ||
            NAMED_REACTIONS.find(e => e.lab === lab && e.g === gg && e.n == null) || {}).name;
        };

        const selfCount = (o, st) => o.k === 'rx'
          ? (selfMult[o.name] || (selfRules.some(fn => fn(o, st)) ? 2 : 1))
          : 1;

        return {
          ST, COMPOUND_GROUPS, COMPOUNDS, REAGENT_GROUPS, REAGENT_NAMES,
          CONDITIONS, VIS, REAGENT_TINTS, NAMED_REACTIONS, UNIQUE_NAMED, RECIPES: recipes,
          CONTRASTS: contrasts, SELF_MULT: selfMult, selfCount, compoundName, namedReactionFor
        };
      }

      return {register, buildCatalog, buildChemData};
    })();
