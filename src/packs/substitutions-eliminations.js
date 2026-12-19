    PackRegistry.register('substitutions-eliminations', ({MG, T}) => {
      const {F, key, mol, join, compile, advanceOne, seq, mk, clone, as, ph} = MG;
      const {
        CORE, MOD, R4, alk, alkEnd, alkSubs, ring, kek, phenol, RING,
        sn2, e2, e2dibr, e2vinyl, sn1, e1, dehyd1, dehyd2, alkene, carbonyl,
        wheland, whelandDir, dzm, across, swap, attack, ox, ozo,
        nitrate, nitrotol, nitro, clemmensen, radicalSite, radicalAlkane,
        hydrideTransfer, epoxideOpen, znDehal, fromSpec
      } = T;

      const etherCleavage = () => mk('Ether cleavage with HI: protonation turns RO into a good leaving group, then I⁻ attacks by SN2 (less hindered side) or SN1 (3°/benzylic).',
        'R1 R -1.9 0,C C -.7 0,O O .6 0,R2 R2 1.9 0,H H .6 1.2,I I -2.6 1.4', 'R1-C 1,C-O 1,O-R2 1,O-H 1', [
        ['Protonated ether', 45, '', '', 'O +,I −', 'I>C,C-O>O', 'I⁻ attacks the less sterically hindered carbon via SN2.'],
        ['TS ‡ (SN2)', 105, 'I -1.6 .8,O 1.1 0', 'C-I .5,C-O .5', '', '', ''],
        ['Alkyl iodide + Alcohol', 10, 'I -1.4 1.1,O 1.6 0,R2 2.9 0', 'C-I 1,C-O 0', '', '', 'Excess HI converts the alcohol to R2–I as well (except phenol).']
      ]);

      const intramolSN2 = () => compile(
        mol('C1 C -.6 0 0 2 _ CH₂,C2 C .7 0 0 2 _ CH₂,O O -1.2 1.2 0 0 2,Ho H -1.9 1.7 0,Br Br 1.9 .8 0,Ow O -2.9 2.2 0 0 3,Hw H -3.7 2.4 0', 'C1-C2 1,C1-O 1,O-Ho 1,C2-Br 1,Ow-Hw 1'),
        [['Alkoxide forms', 35, 55, [['Ow', 'Ho'], ['O-Ho', 'O']], 'HO⁻ deprotonates the bromohydrin OH.'],
        ['Intramolecular SN2 → Epoxide', 10, 75, [['O', 'C2'], ['C2-Br', 'Br']], 'Internal alkoxide attacks C–Br from behind, closing the 3-membered epoxide!']],
        new Set(['C1', 'C2']), 'Bromohydrin and base.', 'Intramolecular Williamson / SN2 epoxide synthesis.', 40);

      const amideDehyd = () => compile(
        mol('R C -2.2 0 0 3 _ R,C C -.9 0 0 0,O O -.9 1.3 0 0 2,N N .4 0 0 0 1,H1 H 1 .9 0,H2 H 1 -.9 0,P P -2.4 2.1 0 0 0,B1 O 2.4 1.3 0 0 3,B2 O 2.4 -1.3 0 0 3', 'R-C 1,C-O 2,C-N 1,N-H1 1,N-H2 1'),
        [['Oxygen attacks P₂O₅', 45, 65, [['O', 'P'], ['C-O', 'O']], 'Turns carbonyl oxygen into a good phosphate leaving group.'],
        ['First N–H removed', 40, 65, [['B1', 'H1'], ['N-H1', 'C-N']], 'Forms C=N bond.'],
        ['Second N–H removed → Nitrile', 10, 75, [['B2', 'H2'], ['N-H2', 'C-N'], ['C-O', 'O']], 'Triple bond C≡N forms as phosphate leaves.']],
        new Set(['R', 'C']), '1° amide and P₂O₅.', 'Dehydration of 1° amide to nitrile.', 35);

      const dowBenzyne = () => compile(
        mol('r0 C 1.1 0 0 0,r1 C .55 .95 0 0,r2 C -.55 .95 0 0,H2 H -.95 1.95 0,r3 C -1.1 0 0 0,H3 H -1.9 0 0,r4 C -.55 -.95 0 0,H4 H -.95 -1.95 0,r5 C .55 -.95 0 0,H5 H .95 -1.95 0,Cl Cl 2.3 0 0 0 3,Hr H 1.2 2 0 0 0,A O -2.4 2.4 0 0 3,Ha H -3.1 2.7 0,B O 2.7 -1.7 0 0 3,Hb H 3.5 -1.9 0,W O -2.4 -2.4 0 0 2,Hw1 H -3.1 -2.7 0,Hw2 H -1.8 -3.1 0',
          'r0-r1 2,r1-r2 1,r2-r3 2,r3-r4 1,r4-r5 2,r5-r0 1,r0-Cl 1,r1-Hr 1,r2-H2 1,r3-H3 1,r4-H4 1,r5-H5 1,A-Ha 1,B-Hb 1,W-Hw1 1,W-Hw2 1'),
        [['Elimination → Benzyne (623 K, 300 atm)', 65, 110, [['A', 'Hr'], ['r1-Hr', 'r0-r1'], ['r0-Cl', 'Cl']], 'OH⁻ removes the ortho H while Cl⁻ leaves; a strained benzyne forms (water and chloride are spectators).'],
        ['OH⁻ adds to benzyne', 45, 75, [['B', 'r0'], ['r0-r1', 'r1']], 'Hydroxide attacks the strained in-plane π bond.'],
        ['Aryl anion protonated to phenol', 30, 50, [['r1', 'Hw1'], ['W-Hw1', 'W']], 'The ring carbanion takes a proton from water, giving phenol (W becomes OH⁻).'],
        ['Phenol deprotonated to phenoxide', 10, 40, [['W', 'Hb'], ['B-Hb', 'B']], 'Hydroxide removes the phenolic proton: phenoxide + water. Acid work-up gives phenol.']],
        new Set(['r0', 'r1', 'r2', 'r3', 'r4', 'r5']), 'Chlorobenzene + NaOH at 623 K, 300 atm.', 'Dow process (elimination–addition via benzyne) → phenoxide; acid work-up gives phenol.', 40);

      const sn1Cl = () => compile(
        mol('C C 0 0 0 0,M1 C -.5 1.1 0 3 _ CH₃,M2 C -.5 -.5 1 3 _ CH₃,M3 C -.5 -.5 -1 3 _ CH₃,O O 1.2 0 0 0 2,Ho H 1.8 .9 0,H H 2.8 1.4 0 0 0,Cl Cl -2.5 0 0 0 4', 'C-M1 1,C-M2 1,C-M3 1,C-O 1,O-Ho 1'),
        [['3° Alcohol protonated', 40, 55, [['O', 'H']], 'Forms –OH₂⁺ leaving group.'],
        ['3° Carbocation forms', 75, 105, [['C-O', 'O']], 'H₂O leaves easily to give stable 3° carbocation.'],
        ['Cl⁻ traps carbocation', 10, 60, [['Cl', 'C']], 'Fast capture yields 3° alkyl chloride (instant turbidity in Lucas test).']],
        new Set(['M1', 'M2', 'M3']), '3° alcohol + HCl.', 'SN1 hydrochlorination of 3° alcohol.', 35);

      function phenoxide() {
        const g = join(phenol(), mol('Ow O 1.7 1.9 0 0 3,Hw H 2.4 2.3 0', 'Ow-Hw 1'));
        return compile(g, [['Phenoxide forms', 20, 60, [['Ow', 'Ho'], ['O-Ho', 'O']], 'HO⁻ takes the O–H proton. Resonance stabilises phenoxide (pKa ≈ 10).']], RING, 'Phenol and hydroxide.', 'Acid–base step.', 40);
      }

      const eth = () => mol('Me C -2 0 0 3 _ CH₃,Ca C -.8 0 0 2 _ CH₂,O O .5 .2 0 0 2,Ho H .9 1.2 0', 'Me-Ca 1,Ca-O 1,O-Ho 1');

      const FX = new Set(['Me', 'Ca']);

      function pbr3() {
        const g = join(eth(), mol('P P 2.6 -.3 0 0 1,Br1 Br 3.7 .7 0,Br2 Br 3.4 -1.6 0,Br3 Br 1.7 -1.4 .5', 'P-Br1 1,P-Br2 1,P-Br3 1'));
        return compile(g, [
          ['O attacks P', 50, 80, [['O', 'P'], ['P-Br1', 'Br1']], 'Alcohol O attacks P and Br⁻ leaves.'],
          ['SN2 by Br⁻', 10, 70, [['Br1', 'Ca'], ['Ca-O', 'O']], 'Br⁻ attacks carbon from behind (SN2 inversion).']
        ], FX, 'Ethanol and PBr₃.', 'Turns OH into a leaving group without any carbocation (clean SN2).', 35);
      }

      function socl2() {
        const g = join(eth(), mol('S S 2.6 -.3 0 0 1,Os O 3.1 -1.6 0,Cl1 Cl 3.9 .6 0,Cl2 Cl 2.1 1.1 .6', 'S-Os 2,S-Cl1 1,S-Cl2 1'));
        return compile(g, [
          ['O attacks S', 50, 75, [['O', 'S'], ['S-Os', 'Os']], 'Alcohol O attacks S.'],
          ['Chloride leaves', 45, 70, [['Os', 'S-Os'], ['S-Cl1', 'Cl1']], 'Chlorosulfite and free Cl⁻ form.'],
          ['SN2 by Cl⁻', 20, 70, [['Cl1', 'Ca'], ['Ca-O', 'O']], 'Cl⁻ attacks carbon from the back.'],
          ['SO₂ and HCl escape', 5, 40, [['O', 'O-S'], ['S-Cl2', 'Cl2'], ['Cl2', 'Ho'], ['O-Ho', 'O']], 'Gaseous by-products drive the reaction forward.']
        ], FX, 'Ethanol and SOCl₂.', 'Darzens halogenation.', 35);
      }

      const sn1Halide = (subs = ['CH₃', 'CH₃', 'CH₃'], X = 'Cl') => {
        const mPos = [[0, 1.4], [-0.75, -1.2], [0.7, -1.2]];
        const subAtoms = subs.map((s, i) => `M${i + 1} ${s} ${mPos[i][0]} ${mPos[i][1]} 0`).join(',');
        return mk('Lucas test with ZnCl₂: ZnCl₂ coordinates the alcohol oxygen, activating the C–O bond; heterolysis gives a carbocation and HO–ZnCl₂⁻, then Cl⁻ captures the carbocation. H⁺ protonates the zincate oxygen, water leaves, and ZnCl₂ is regenerated.',
          `C C 0 0 0,${subAtoms},O O 1.4 0 0 0 2,Ho H 1.9 .87 0,Zn Zn 3 -1.2 0,ClA Cl 2.95 -2.25 0,ClB Cl 3.95 -.75 0,X ${X} -3 0 0 0 4,Hp H 1.6 2.7 0`,
          'C-M1 1,C-M2 1,C-M3 1,C-O 1,O-Ho 1,Zn-ClA 1,Zn-ClB 1', [
          ['3° alcohol + ZnCl₂', 35, '', '', 'X ⊖,Hp +', [['O>Zn']], 'ZnCl₂ is the Lewis acid; Cl⁻ is the nucleophile and H⁺ is still in solution.'],
          ['ZnCl₂ coordinates O', 45, 'Zn 2.45 -.35,ClA 2.55 -1.38,ClB 3.35 .15', 'O-Zn 1', 'O δ+,Zn δ−,X ⊖,Hp +', [['C-O>O']], 'O donates a lone pair to Zn: O δ+, Zn δ−. This activates the C–O bond.'],
          ['C–O bond weakens', 105, '', 'C-O .5', 'C δ+,O δ+,Zn δ−,X ⊖,Hp +', '', 'The C–O bond stretches; C becomes δ+ while O stays δ+.'],
          ['C–O breaks — carbocation + zincate', 75, 'O 2.25 .15,Ho 2.75 1.02,Zn 3.2 -.4,ClA 3 -1.45,ClB 4.2 0', 'C-O 0', 'C +,Zn −,X ⊖,Hp +', [['X>C']], 'Heterolysis gives R⁺ and HO–ZnCl₂ (Zn−), which leaves. O is now neutral.'],
          ['TS ‡ — Cl⁻ attacks carbocation', 60, 'X -1.55 0', 'C-X .5', 'C δ+,X δ−,Zn −,Hp +', '', 'Cl⁻ attacks the planar carbocation from the open face.'],
          [`${X === 'Cl' ? 'Alkyl chloride' : 'Alkyl halide'} + HO–ZnCl₂⁻`, 10, 'X -1.5 0', 'C-X 1', 'Zn −,Hp +', [['O>Hp']], `Fast capture gives the ${X === 'Cl' ? 'alkyl chloride' : 'alkyl halide'} (turbidity in Lucas test); the zincate carries the negative charge. H⁺ is ready to protonate it.`],
          ['H⁺ bonds to zincate O (partial +)', 30, 'O 2.35 .15,Ho 2.85 1.02,Zn 3.3 -.4,ClA 3.1 -1.45,ClB 4.3 0,Hp 1.38 .48', 'O-Hp .5', 'O δ+,Zn δ−,Hp +', '', 'H⁺ starts bonding to O: O becomes δ+.'],
          ['H₂O–ZnCl₂ complex (O⁺)', 45, 'Hp 1.42 .37', 'O-Hp 1', 'O +,Zn −', [['Zn-O>O']], 'O now has two H atoms and a full positive charge; Zn carries the negative charge.'],
          ['Zn–O bond weakens', 85, 'O 2.4 .35,Ho 2.9 1.22,Hp 1.42 .52,Zn 3.65 -.3,ClA 3.5 -1.35,ClB 4.65 -.1', 'O-Zn .5', 'O δ+,Zn δ−', '', 'Zn–O stretches; O and Zn become partially charged as the complex falls apart.'],
          ['H₂O leaves; ZnCl₂ regenerated', 10, 'O 2.65 1.65,Ho 3.15 2.52,Hp 1.67 1.82,Zn 4 -0.9,ClA 3.85 -1.92,ClB 4.95 -.55', 'O-Zn 0', '', '', 'H–O–H and Cl–Zn–Cl separate in different directions, regenerating the ZnCl₂ catalyst.']
        ]);
      };

      const lucasNo = () => mk('Lucas test: a 1° alcohol does not form a stabilised carbocation at room temperature, so no turbidity appears.',
        'C C 0 0,R R -1.2 -.7,H H 0 -1.2,O O 0 1.2,Ho H 0 2.2,W H₂O -2.4 1.6,Zn ZnCl₂ 2.4 1.6',
        'C-R 1,C-H 1,C-O 1,O-Ho 1', [
        ['1° alcohol + Lucas reagent', 45, '', '', '', '', 'No stable 1° carbocation can form; the solution stays clear at room temperature.'],
        ['No reaction at room temperature', 45, '', '', '', '', 'Turbidity needs heat or a 2°/3° alcohol.']
      ]);

      const markovnikov = (r, opts = {}) => {
        const {halide = 'Br', ...tweak} = opts;
        const m = alkene({r}, 'hbr');
        m.f[1].q = {...m.f[1].q, Y: 'δ+', Z: 'δ−'};
        m.f[3].q = {...m.f[3].q, C2: 'δ+', Z: 'δ−'};
        return as(m, {...tweak, Z: halide});
      };

      const router = (lab, g, n) => {
        const R = R4(n - 1), R2 = R4(n - 2);
        if (lab === 'HBr') {
          if (g === 'cycene') return markovnikov(['(CH₂)₃', 'H']);
          if (g === 'yne') return markovnikov([R2, 'H'], {a: 'C≡C'});
          if (g === 'epox') return epoxideOpen('Br', true);
          if (g === 'acety') return swap('RC≡C', 'H', 'Br', 'Acetylide carbanion takes a proton from HBr.');
        }
        if (lab === 'HCl alone') {
          if (g === 'ol3') return sn1Cl();
          if (g === 'cycene') return markovnikov(['(CH₂)₃', 'H'], {halide: 'Cl'});
        }
        if (lab === 'H₃O⁺, heat') {
          if (g === 'ene3') return as(alkene({r: ['CH₃', 'CH₃']}, 'hbr'), {Z: 'OH₂'});
          if (g === 'isocy') return attack('H₂O', 'N⁺H', R, '', 3, 'Acid hydrolysis of isocyanide gives 1° amine + HCOOH.');
          if (['anhyd', 'est', 'amide'].includes(g)) return attack('H₂O', 'O', R, g === 'anhyd' ? 'OCOR' : g === 'est' ? 'OEt' : 'NH₂', 2, 'Acid-catalysed nucleophilic acyl substitution.');
        }
        if (lab === 'H₂O / ROH') {
          if (g === 'cac2') return swap('⁻C≡C⁻', 'H', 'OH', 'Carbide dianion takes protons from water to yield ethyne.');
          if (['acyl', 'pacyl', 'anhyd'].includes(g)) return attack('H₂O', 'O', g === 'pacyl' ? 'Ph' : R, g === 'anhyd' ? 'OCOR' : 'Cl', 2, 'Nucleophilic acyl substitution by water.');
        }
        if (lab === 'conc. H₂SO₄, 140 °C') return as(sn2({n: ['H', 'H', R]}, 'ROH'), {Br: 'OH₂⁺'});
        if (lab === 'conc. H₂SO₄, heat' && g === 'ol3') return dehyd2({e: ['CH₃', 'CH₃', 'H', 'CH₃']});
        if (lab === 'PCl₅' || lab === 'PCl₃') return g === 'acid' ? attack('Cl⁻', 'O', R, 'OPClₓ', 2, 'Replaces OH with Cl via phosphorus ester.') : as(pbr3(), {Br1: 'Cl', Br2: 'Cl', Br3: 'Cl'});
        if (lab === 'P₂O₅, heat') return g === 'amide' ? amideDehyd() : attack('RCOO⁻', 'O', R, 'OP₂O₄', 2, 'Two carboxylic acids dehydrate to acid anhydride.');
        if (lab === 'aq. NaOH') {
          if (g === 'bhdrn') return intramolSN2();
          if (['anhyd', 'est', 'amide', 'pacyl'].includes(g)) return attack('HO⁻', 'O', g === 'pacyl' ? 'Ph' : R, g === 'anhyd' ? 'OCOR' : g === 'est' ? 'OEt' : g === 'pacyl' ? 'Cl' : 'NH₂', 2, 'Base-promoted nucleophilic acyl substitution (saponification/hydrolysis).');
        }
        if (lab === 'NaOH, high T/P') return dowBenzyne();
        if (lab === 'alc. KOH, heat' || lab === 'NaNH₂') return g === 'yne' ? swap('NH₂⁻', 'H', 'C≡CR', 'Strong base removes acidic terminal alkyne H.') : e2({e: ['Br', 'H', R2, 'H']}, lab[0] === 'N' ? 'NH₂' : 'HO');
        if (lab === 'Δ (Hofmann elimination)') return e2({e: ['H', 'H', 'H', 'H']}, 'HO');
        if (lab === 'CH₃Br, NaOH / EtO⁻') return sn2({n: ['H', 'H', 'H']}, g === 'ol1' ? 'RO' : 'PhO');
        if (lab === 'Zn dust, heat') return g === 'poh' ? swap('Zn', 'O', 'Ph', 'Zn reduces phenolic C–O to Benzene + ZnO.', '2e⁻') : znDehal();
        return null;
      };

      return {
        mechs: {etherCleavage, intramolSN2, amideDehyd, dowBenzyne, sn1Cl, phenoxide, pbr3, socl2, sn1Halide, lucasNo},
        router,
        recipes: ({ST, C, COMPOUNDS, compoundName, VIS, MC, R4, heat, to, sec, ar, each, mix, split2, kSort, rx, ADD_SYN, WATER_MG, EAS, MIX_OP, META_DEACT, NO_FC, GRIG_ADD, grigQuenchRule, mechSN2, mechE2, mechH2, mechHydration}) => {
          const markovnikovEne2 = (n, halide = 'Br') => {
            const X = halide === 'Cl' ? 'Cl' : 'Br', x = halide === 'Cl' ? 'chloro' : 'bromo';
            const mech = () => markovnikov(['H', R4(n - 3)], {halide, a: 'CH₃'});
            if (n === 4) return {to: [halide === 'Cl' ? 'cl2' : 'br2', 4], pushes: `π bond takes H⁺;${X}⁻ attacks the cation (Markovnikov; symmetric alkene)`, mech};
            return {
              outLabel: `2-${x}${ST[n]}ane + 3-${x}${ST[n]}ane (mixture)`,
              pushes: `π bond takes H⁺;${X}⁻ attacks the cation (2-/3-${x} mixture; one path drawn)`,
              mech
            };
          };
          return [
            rx('HBr', 'HBr', {
          wants: ['pi', 'ol', 'eth', 'epox'],
          none: 'No π bond, OH, ether oxygen, or carbanion for H⁺/Br⁻ to react with.',
          rules: {
            ene: sec('br1', 'br2', 'π bond takes H⁺ giving the more stable carbocation;Br⁻ attacks (Markovnikov)', ({n}) => markovnikov([R4(n - 2), 'H'])),
            ene2: ({n}) => markovnikovEne2(n),
            ene3: to('br3', 'Protonation gives 3° carbocation;Br⁻ attacks (Markovnikov)', () => markovnikov(['CH₃', 'CH₃'])),
            cycene: to('cbr', 'Protonation followed by Br⁻ capture gives bromocycloalkane'),
            yne: ({n}) => n === 2
              ? to('gembr', 'Two equivalents of HBr add sequentially (Markovnikov): both Br end up on the same carbon')({n})
              : to('gembr2', 'Two equivalents of HBr add sequentially via Markovnikov to place both Br on C2')({n}),
            yne2: 'Adds HBr once to vinyl bromide, then a second time to geminal dibromide.',
            ol1: to('br1', 'OH is protonated;Br⁻ attacks as water leaves (SN2)', ({n}) => MC.as(mechSN2('ol1', 'Br')({n}), {Br: 'OH₂⁺'})),
            ol1b: to('br1b', 'OH is protonated;Br⁻ attacks the CH₂ carbon from behind as water leaves (SN2); the β-branch stays in place'),
            ol2: to('br2', 'OH is protonated;Water leaves;Br⁻ attacks (watch for shifts)', ({n}) => MC.as(mechSN2('ol2', 'Br')({n}), {Br: 'OH₂⁺'})),
            ol3: to('br3', 'Protonated OH leaves rapidly to give 3° carbocation;Br⁻ traps it (SN1)', () => MC.sn1({n: ['CH₃', 'CH₃', 'CH₃']})),
            ...each(['ethr', 'sethr', 'methr'], 'Protonates ether oxygen;Br⁻ cleaves the less hindered C–O bond (SN2) to alcohol + alkyl bromide.'),
            epox: ({n}) => n === 2
              ? to('bhdrn', 'Epoxide O is protonated;Br⁻ opens the 3-membered ring anti to give bromohydrin')({n})
              : {outLabel: `2-bromo${ST[n]}an-1-ol (major; mixture possible)`, pushes: 'Epoxide O is protonated;Br⁻ attacks the more substituted carbon (SN1-like, acid conditions) → 2-bromoalkan-1-ol as the major product'},
            epox3: ({n}) => ({outLabel: n === 4 ? '2-bromo-2-methylpropan-1-ol' : '3-bromo-2-methyl' + ST[n - 1] + 'an-2-ol', pushes: 'Epoxide O is protonated;Br⁻ opens the ring at the more substituted carbon (SN1-like, acid conditions); the –OH stays on the less substituted carbon'}),
            aminoal: ({n}) => ({outLabel: n === 2 ? '2-bromoethan-1-amine hydrobromide' : '1-bromo' + ST[n] + 'an-2-amine hydrobromide', pushes: 'OH is protonated;Br⁻ attacks the CH₂ carbon from behind as water leaves (SN2); the amine group stays protonated as the hydrobromide salt'}),
            pbenzol: {outLabel: 'Benzyl bromide (PhCH₂Br)', pushes: 'OH is protonated;Br⁻ attacks the benzylic carbon from behind as water leaves (SN2); benzyl bromide forms', mech: () => MC.sn2({n: ['H', 'H', 'Ph']}, 'Br')},
            mg: to('ane', WATER_MG, () => MC.swap('R⁻', 'H', 'OH', 'Carbanion takes proton.')),
            acety: to('yne', 'Protonates acetylide carbanion to regenerate the alkyne')
          }
        }),
            rx('HCl alone', 'HCl', {
          wants: ['pi', 'am', 'ol'],
          none: 'No π bond, amine, or alcohol to protonate.',
          rules: {
            ene: sec('cl1', 'cl2', 'π bond takes H⁺ giving the more stable carbocation;Cl⁻ attacks (Markovnikov). The peroxide effect does NOT work with HCl.', ({n}) => markovnikov([R4(n - 2), 'H'], {halide: 'Cl'})),
            ene2: ({n}) => markovnikovEne2(n, 'Cl'),
            ene3: to('cl3', 'Protonation gives 3° carbocation;Cl⁻ attacks (Markovnikov)', () => markovnikov(['CH₃', 'CH₃'], {halide: 'Cl'})),
            cycene: to('ccl', 'Protonation followed by Cl⁻ capture gives chlorocycloalkane'),
            an: 'Acid–base: forms anilinium chloride salt (PhNH₃⁺Cl⁻).',
            amine: 'Acid–base: forms alkylammonium chloride salt.', am2: 'Acid–base: forms dialkylammonium salt.', am3: 'Acid–base: forms trialkylammonium salt.',
            ol3: to('cl3', '3° alcohol reacts even without ZnCl₂ via SN1 to give 3° chloride (instant turbidity in Lucas test).')
          }
        }),
            rx('conc. HCl, ZnCl₂', 'HCl ZnCl2', {
          wants: ['ol'],
          none: 'Lucas reagent tests 1° vs 2° vs 3° alcohols based on carbocation stability.',
          rules: {
            ol3: ({n}) => ({to: ['cl3', n], pushes: 'Lucas test: immediate cloudiness/turbidity at room temperature (fast SN1 via 3° carbocation).', mech: () => MC.sn1Halide(['CH₃', n <= 4 ? 'CH₃' : n === 5 ? 'Et' : 'R', 'CH₃'], 'Cl'), vis: VIS.cloudy3}),
            ol2: ({n}) => ({to: ['cl2', n], pushes: 'Lucas test: cloudiness appears after ~5 minutes at room temperature (SN1 via 2° carbocation).', mech: () => MC.sn1Halide(['CH₃', MC.alk(n - 2), 'H'], 'Cl'), vis: VIS.cloudy2}),
            ol1: () => ({outLabel: 'No reaction at room temperature (clear solution)', pushes: 'Lucas test: no turbidity at room temperature (1° carbocation is too unstable; requires heating).', mech: () => MC.lucasNo(), vis: VIS.decol}),
            poh: {note: 'No reaction: C–O bond in phenol has partial double bond character and cannot form a phenyl cation.', vis: VIS.decol}
          }
        }),
            rx('HI (excess / heat)', 'HI', {
          ok: c => c.T >= 1, need: 'room temperature or heat',
          wants: ['eth', 'pi'],
          none: 'Used primarily for Zeisel cleavage of ethers and Markovnikov addition to alkenes.',
          rules: {
            /* Zeisel: excess HI cuts both C–O bonds, so each ether gives two alkyl iodides */
            ethr: ({n}) => split2(['i1', n === 2 ? 1 : 2], ['i1', n === 2 ? 1 : n - 2], 'Protonates ether oxygen;I⁻ attacks the less hindered alkyl carbon (SN2), then excess HI converts the alcohol too', () => MC.etherCleavage()),
            sethr: ({n}) => split2(['i1', n >> 1], ['i1', n >> 1], 'Protonates ether oxygen;I⁻ attacks (SN2), then excess HI converts the alcohol too', () => MC.etherCleavage()),
            methr: ({n}) => split2(['i1', 1], ['i1', n - 1], 'Protonates ether oxygen;I⁻ attacks the less hindered CH₃ (SN2), then excess HI converts the alcohol too', () => MC.etherCleavage()),
            anis: ar('poh', 'Protonates anisole O;I⁻ cannot do SN2 on sp² aryl carbon, so it attacks CH₃ exclusively to give Phenol + CH₃I!', () => MC.etherCleavage()),
            ene: 'Adds H⁺ then I⁻ (Markovnikov) to give alkyl iodide.'
          }
        }),
            rx('H₃O⁺, heat', 'H3O', {
          ok: heat, need: 'heat',
          wants: ['pi', 'nit', 'acylDeriv', 'dz', 'diol', 'eth', 'mg'],
          none: 'Water and acid have nothing to hydrate or hydrolyse here.',
          rules: {
            ene: sec('ol1', 'ol2', 'π bond takes H⁺;Water attacks carbocation;H⁺ is lost', ({n}) => mechHydration('ene')({n})),
            ene2: to('ol2', 'Markovnikov acid hydration', ({n}) => mechHydration('ene2')({n})),
            ene3: to('ol3', 'Protonation gives 3° carbocation;Water traps it to give 3° alcohol'),
            epox: ({n}) => ({to: ['diol', n], pushes: 'Epoxide O is protonated; water attacks the more substituted carbon (SN1-like); loss of H⁺ gives the trans-1,2-diol.'}),
            epox3: ({n}) => n === 4 ? {to: ['diol3', 4], pushes: 'Epoxide O is protonated; water attacks the more substituted carbon (SN1-like); loss of H⁺ gives the vicinal diol.'} : {outLabel: '3-methyl' + ST[n - 1] + 'ane-2,3-diol', pushes: 'Epoxide O is protonated; water attacks the more substituted carbon (SN1-like); loss of H⁺ gives the vicinal diol.'},
            aminoal: {note: 'Acid–base: the amine group is protonated to an ammonium salt; the alcohol is not hydrolysed.'},
            yne: 'Aqueous acid alone is too slow (vinyl cation too unstable). Add Hg²⁺ (HgSO₄) for Kucherov hydration.',
            diol: ({n}) => ({to: ['ald', n], pushes: 'One OH is protonated and leaves as H₂O;A 1,2-hydride shift from the C–OH carbon gives the protonated aldehyde;H⁺ is lost'}),
            pinacol: () => ({to: ['pinacolone', 6], pushes: 'OH is protonated and leaves as H₂O to give a 3° carbocation;A 1,2-methyl shift gives a protonated ketone;H⁺ is lost → pinacolone', mech: MC.pinacol}),
            nit: to('acid', 'N is protonated;Water attacks → amide → hydrolysed to carboxylic acid', ({n}) => MC.attack('H₂O', 'N⁺H', R4(n - 2), '', 3, 'Acidic hydrolysis of nitrile.')),
            aminonit: ({n}) => ({to: ['aacid', n], pushes: 'The nitrile is protonated and water attacks to give an amide;Further acid hydrolysis gives the α-amino acid (protonated amine, carboxylic acid)'}),
            isocy: to('amine', 'Acid hydrolysis of R–N≡C gives a 1° amine + HCOOH (one carbon fewer than the isocyanide; unlike nitriles which give RCOOH + NH₃!).', undefined, -1),
            acyl: to('acid', 'Water attacks C=O;Cl⁻ leaves', ({n}) => MC.attack('HO⁻', 'O', R4(n - 1), 'Cl', 2, 'Acyl chloride hydrolysis.')),
            anhyd: ({n}) => ({to: ['acid', Math.max(2, Math.floor(n / 2))], pushes: 'Protonation of C=O followed by water attack cleaves anhydride into 2 equivalents of carboxylic acid'}),
            est: ({n}) => ({to: ['acid', Math.max(1, n - 2)], pushes: 'Acid-catalysed ester hydrolysis (reverse Fischer): gives carboxylic acid + ethanol'}),
            aest: ({n}) => ({to: ['acid', 2], pushes: 'Acid-catalysed hydrolysis gives ethanoic acid + the alcohol'}),
            amide: to('acid', 'Acidic hydrolysis gives carboxylic acid + NH₄⁺'),
            oxime: to('ald', 'Acid hydrolysis of an aldoxime regenerates the aldehyde + NH₃OH⁺.'),
            ketoxime: to('ket', 'Acid hydrolysis of a ketoxime regenerates the ketone + NH₃OH⁺.'),
            acetal: 'Acetals hydrolyse smoothly back to aldehyde/ketone + 2 ROH in aqueous acid.',
            mg: to('ane', WATER_MG, () => MC.swap('R⁻', 'H', 'OH', 'Carbanion takes proton.')),
            dz: ar('poh', 'N₂ leaves above 5 °C;Water traps phenyl cation to give phenol', () => MC.dzm('OH₂', 'Warm hydrolysis of diazonium salt.')),
            pcn: ar('pac', 'Acid hydrolysis via benzamide gives benzoic acid', () => MC.attack('H₂O', 'N⁺H', 'Ph', '', 3, 'Nitrile hydrolysis.')),
            pmg: ar('bz', WATER_MG, () => MC.swap('R⁻', 'H', 'OH', 'Carbanion takes proton.'))
          }
        }),
            rx('H₂O / ROH', 'H2O', {
          wants: ['carbide', 'acyl', 'anhyd', 'pacyl', 'pbenzbr'],
          none: 'Water alone only reacts rapidly with carbides, acid chlorides/anhydrides, or 3°/allylic halides (solvolysis).',
          rules: {
            cac2: to('yne', 'CaC₂ hydrolyses vigorously with water: CaC₂ + 2 H₂O → HC≡CH (ethyne) + Ca(OH)₂!'),
            acyl: to('acid', 'Rapid nucleophilic acyl substitution yields carboxylic acid + HCl'),
            pacyl: ar('pac', 'Nucleophilic acyl substitution hydrolyses benzoyl chloride to Benzoic acid!'),
            pbenzbr: ar('pbenzol', 'Water substitutes benzylic bromide to form benzyl alcohol!', () => MC.sn2({n: ['H', 'H', 'Ph']}, 'H₂O')),
            anhyd: ({n}) => ({to: ['acid', Math.max(2, Math.floor(n / 2))], pushes: 'Slow hydrolysis yields 2 equivalents of carboxylic acid'})
          }
        }),
            rx('conc. H₂SO₄, 140 °C', 'H2SO4', {
          ok: c => c.T === 2, need: 'warm conditions',
          wants: ['ol1'],
          none: 'Intermolecular dehydration to symmetrical ethers works cleanly for 1° alcohols at 140 °C.',
          rules: {ol1: ({n}) => ({to: ['sethr', 2 * n], pushes: 'One alcohol is protonated;A second unprotonated alcohol attacks via SN2 at 140 °C to form the symmetrical ether'})}
        }),
            rx('conc. H₂SO₄, heat', 'H2SO4', {
          ok: heat, need: 'hot conditions',
          wants: ['ol', 'amide'],
          none: 'No OH to dehydrate as alkene.',
          tagRules: {
            amine: {note: 'Amines are protonated by concentrated H₂SO₄ to ammonium salts instead of dehydrating.', vis: VIS.decol},
            am: {note: 'Amines are protonated by concentrated H₂SO₄ to ammonium salts instead of dehydrating.', vis: VIS.decol},
            an: {note: 'Aniline is protonated to anilinium ions; hot acid sulfonates the ring instead of dehydrating.', vis: VIS.decol},
            ket: {note: 'Ketones do not dehydrate under these conditions.', vis: VIS.decol}
          },
          rules: {
            ol1: ({n}) => n < 2 ? 'Methanal has no α-carbon; hot conc. H₂SO₄ oxidises it to methanoic acid, which decomposes to CO₂ + SO₂.' : {to: [n > 3 ? 'ene2' : 'ene', n], pushes: 'OH protonated;E2-like dehydration (with shifts for longer chains) gives Zaitsev alkene', mech: () => MC.dehyd1()},
            ol2: ({n}) => ({to: [n > 3 ? 'ene2' : 'ene', n], pushes: 'OH protonated;Water leaves to carbocation;β-H lost (E1, Zaitsev)', mech: () => MC.dehyd2({e: ['CH₃', 'H', 'H', R4(n - 3)]})}),
            ol3: ({n}) => ({to: ['ene3', n], pushes: 'Rapid E1 dehydration even with milder acid (20% H₂SO₄, 358 K) via 3° carbocation'})
          }
        }),
            rx('PBr₃', 'PBr3', {
          wants: ['ol1', 'ol2'],
          none: 'Needs an alcohol OH.',
          rules: {
            ol1: to('br1', 'O attacks P;Br⁻ displaces –OPBr₂ via SN2', () => MC.pbr3()),
            ol1b: to('br1b', 'O attacks P;Br⁻ displaces –OPBr₂ via SN2 at the CH₂ carbon; the β-branch stays in place'),
            ol2: to('br2', 'O attacks P;SN2 inversion gives 2° bromide without rearrangement', () => MC.pbr3()),
            aminoal: ({n}) => ({outLabel: n === 2 ? '2-bromoethan-1-amine' : '1-bromo' + ST[n] + 'an-2-amine', pushes: 'O attacks P;Br⁻ displaces –OPBr₂ via SN2 at the CH₂ carbon; the amino group stays in place'}),
            pbenzol: ar('pbenzbr', 'O attacks P;Br⁻ displaces –OPBr₂ via SN2 at the benzylic carbon; benzyl bromide forms')
          }
        }),
            rx('SOCl₂', 'SOCl2', {
          wants: ['ol1', 'ol2', 'acid', 'pac', 'imine'],
          none: 'Needs an alcohol or carboxylic acid OH.',
          rules: {
            acid: ({n}) => n < 2 ? 'Methanoyl chloride is unstable.' : {to: ['acyl', n], pushes: 'O attacks S;Cl⁻ attacks acyl carbon;SO₂ + HCl gases escape', mech: () => MC.attack('Cl⁻', 'O', R4(n - 1), 'OSOCl', 2, 'SOCl₂ converts acid to acyl chloride.')},
            ol1: to('cl1', 'Forms chlorosulfite;SN2 by Cl⁻;SO₂ + HCl escape', () => MC.socl2()),
            ol1b: ({n}) => ({outLabel: '1-chloro-2-methyl' + ST[n - 1] + 'ane', pushes: 'Forms chlorosulfite;Cl⁻ attacks the CH₂ carbon from behind (SN2);SO₂ + HCl escape'}),
            aminoal: ({n}) => ({outLabel: n === 2 ? '2-chloroethan-1-amine' : '1-chloro' + ST[n] + 'an-2-amine', pushes: 'Forms chlorosulfite at OH;Cl⁻ attacks the CH₂ carbon from behind (SN2);SO₂ + HCl escape; the amino group stays in place'}),
            pbenzol: {outLabel: 'Benzyl chloride (PhCH₂Cl)', pushes: 'Forms chlorosulfite at the benzylic OH;Cl⁻ attacks the benzylic carbon from behind (SN2);SO₂ + HCl escape', mech: () => MC.socl2()},
            oxime: to('nit', 'SOCl₂ converts the oxime OH into a leaving group; loss of H₂O across C=N–OH gives the nitrile (dehydration)'),
            ol2: to('cl2', 'Forms chlorosulfite;SN2 by Cl⁻ (inversion);SO₂ + HCl escape', () => MC.socl2()),
            pac: ar('pacyl', 'Replaces the carboxylic –OH with –Cl to form benzoyl chloride!', () => MC.attack('Cl⁻', 'O', 'Ph', 'OSOCl', 2, 'Converts benzoic acid to benzoyl chloride.')),
            ketoxime: ({n}) => ({to: ['namide', n], pushes: 'SOCl₂ converts the oxime OH into a leaving group; the anti group migrates to N and hydrolysis gives the N-alkyl amide (Beckmann).', mech: () => MC.beckmann(MC.alk(n - 2), 'CH₃')})
          }
        }),
            rx('PCl₅', 'PCl5', {
          wants: ['ol', 'acid', 'pac', 'imine'],
          none: 'Replaces OH with Cl (with POCl₃ + HCl by-products).',
          rules: {
            ol1: to('cl1', 'OH replaces with Cl via chlorophosphonium intermediate + POCl₃ + HCl'),
            ol1b: ({n}) => ({outLabel: '1-chloro-2-methyl' + ST[n - 1] + 'ane', pushes: 'OH is replaced by Cl via the chlorophosphonium intermediate; the β-branch stays in place (POCl₃ + HCl by-products)'}),
            aminoal: ({n}) => ({outLabel: n === 2 ? '2-chloroethan-1-amine' : '1-chloro' + ST[n] + 'an-2-amine', pushes: 'OH is replaced by Cl via the chlorophosphonium intermediate; the amino group stays in place (POCl₃ + HCl by-products)'}),
            pbenzol: {outLabel: 'Benzyl chloride (PhCH₂Cl)', pushes: 'OH is replaced by Cl via the chlorophosphonium intermediate; benzyl chloride forms (POCl₃ + HCl by-products)'},
            oxime: to('nit', 'PCl₅ converts the oxime OH into a leaving group; loss of H₂O across C=N–OH gives the nitrile (dehydration)'),
            ol2: to('cl2', 'OH replaces with Cl via chlorophosphonium intermediate + POCl₃ + HCl'),
            acid: ({n}) => n < 2 ? 'Methanoyl chloride is unstable.' : {to: ['acyl', n], pushes: 'Replaces –OH with –Cl giving acyl chloride + POCl₃ + HCl'},
            ...each(['ethr', 'sethr', 'methr'], 'On heating, cleaves ether into two alkyl chlorides + POCl₃.'),
            pac: ar('pacyl', 'Replaces the carboxylic –OH with –Cl to form benzoyl chloride!', () => MC.attack('Cl⁻', 'O', 'Ph', 'OSOCl', 2, 'Converts benzoic acid to benzoyl chloride.')),
            ketoxime: ({n}) => ({to: ['namide', n], pushes: 'PCl₅ activates the oxime OH; the anti group migrates to N and hydrolysis gives the N-alkyl amide (Beckmann).', mech: () => MC.beckmann(MC.alk(n - 2), 'CH₃')})
          }
        }),
            rx('PCl₃', 'PCl3', {
          wants: ['ol', 'acid', 'pac'],
          none: 'Replaces OH with Cl (3 ROH + PCl₃ → 3 RCl + H₃PO₃).',
          rules: {
            ol1: to('cl1', 'O attacks P;Cl⁻ displaces –OPCl₂ (gives H₃PO₃ by-product)'),
            ol1b: ({n}) => ({outLabel: '1-chloro-2-methyl' + ST[n - 1] + 'ane', pushes: 'O attacks P;Cl⁻ displaces –OPCl₂ via SN2 at the CH₂ carbon; the β-branch stays in place'}),
            aminoal: ({n}) => ({outLabel: n === 2 ? '2-chloroethan-1-amine' : '1-chloro' + ST[n] + 'an-2-amine', pushes: 'O attacks P;Cl⁻ displaces –OPCl₂ via SN2 at the CH₂ carbon; the amino group stays in place'}),
            acid: ({n}) => n < 2 ? 'Methanoyl chloride is unstable.' : {to: ['acyl', n], pushes: '3 RCOOH + PCl₃ → 3 RCOCl + H₃PO₃'},
            pac: ar('pacyl', 'Replaces the carboxylic –OH with –Cl to form benzoyl chloride!', () => MC.attack('Cl⁻', 'O', 'Ph', 'OSOCl', 2, 'Converts benzoic acid to benzoyl chloride.')),
          }
        }),
            rx('P₂O₅, heat', 'P2O5', {
          ok: heat, need: 'strong heating',
          wants: ['acid', 'amide'],
          none: 'P₂O₅ is a powerful dehydrating agent for carboxylic acids (→ anhydrides) and 1° amides (→ nitriles).',
          rules: {
            acid: ({n}) => n === 1
              ? 'Methanoic anhydride is unstable, so no anhydride is isolated from formic acid.'
              : {to: ['anhyd', 2 * n], pushes: 'Two carboxylic acid molecules lose H₂O to form the acid anhydride'},
            amide: to('nit', 'Dehydrates –CONH₂ cleanly to –C≡N + H₂O')
          }
        }),
            rx('NaOH, high T/P', 'HO', {
          ok: c => c.T >= 4, need: 'very hot conditions and high pressure (300 atm)',
          wants: ['arHal'],
          none: 'Dow process forces nucleophilic substitution on unactivated aryl halides.',
          rules: {
            pcl: ar('poh', 'Dow process (623 K, 300 atm): benzyne / SNAr pathway converts chlorobenzene to phenoxide → phenol!'),
            pbr: ar('poh', 'Forced hydrolysis converts bromobenzene to phenol.')
          }
        }),
            rx('aq. NaOH', 'HO', {
          ok: c => c.s !== 'a' && c.s !== 'e', need: 'aqueous medium',
          wants: ['acylDeriv', 'ald', 'poh', 'acid', 'no2'],
          none: 'HO⁻ finds no hydrolysable acyl group, acidic proton, or activated leaving group here.',
          rules: {
            acid: 'Acid–base: forms sodium carboxylate salt (RCOO⁻Na⁺) + H₂O.',
            acyl: to('acid', 'HO⁻ attacks C=O;Cl⁻ is pushed out', ({n}) => MC.attack('HO⁻', 'O', R4(n - 1), 'Cl', 2, 'Acyl substitution.')),
            anhyd: ({n}) => ({to: ['acid', Math.max(2, Math.floor(n / 2))], pushes: 'HO⁻ cleaves anhydride into carboxylate salts (acidified to acid)'}),
            est: ({n}) => ({to: ['acid', Math.max(1, n - 2)], pushes: 'Saponification: irreversible HO⁻ attack on ester gives RCOO⁻ + EtOH'}),
            aest: ({n}) => ({to: ['acid', Math.max(2, n - 2)], pushes: 'Saponification of an alkyl ethanoate gives ethanoate (acidified to ethanoic acid) + alcohol'}),
            amide: to('acid', 'Heating with aq. NaOH hydrolyses amide to carboxylate + NH₃ gas'),
            epox: ({n}) => ({to: ['diol', n], pushes: 'HO⁻ attacks the less hindered epoxide carbon (SN2, backside); protonation of the alkoxide gives the trans-1,2-diol.'}),
            epox3: ({n}) => n === 4 ? {to: ['diol3', 4], pushes: 'HO⁻ attacks the less hindered epoxide carbon (SN2, backside); protonation of the alkoxide gives the trans-1,2-diol.'} : {outLabel: '3-methyl' + ST[n - 1] + 'ane-2,3-diol', pushes: 'HO⁻ attacks the less hindered epoxide carbon (SN2, backside); protonation of the alkoxide gives the trans-1,2-diol.'},
            oxime: to('ald', 'Acid work-up after oxime hydrolysis regenerates the aldehyde.'),
            ald: ({n}) => n < 2
              ? {to: ['ol1', 1], pushes: 'No α-H → Cannizzaro disproportionation: HO⁻ attacks one HCHO, hydride transfers to another → CH₃OH + HCOO⁻!', mech: MC.cannizzaro}
              : n === 2
                ? {to: ['aldol', 4], pushes: 'HO⁻ removes α-H to enolate;Enolate attacks second ethanal;Protonated to 3-hydroxybutanal', mech: () => MC.aldol()}
                : {to: ['aldol', 2 * n], pushes: 'HO⁻ removes α-H to enolate;Enolate attacks another aldehyde;Protonated to β-hydroxy aldehyde', mech: () => MC.aldol()},
            aldol: ({cond, n}) => cond.T < 2
              ? {need: 'warm conditions: aldol condensation dehydration needs heat', fix: {label: 'Warm it', patch: {T: 2}}}
              : to('enal', 'α-H removed;HO⁻ expelled via E1cB giving conjugated α,β-unsaturated aldehyde', () => MC.aldolDehyd())({n}),
            bald: ar('pac', 'No α-H → Cannizzaro reaction: half oxidises to benzoate, half reduces to benzyl alcohol!', MC.cannizzaro),
            ket: 'Aldol addition is thermodynamically unfavourable unless dehydrated under heat.',
            mg: to('ane', WATER_MG, () => MC.swap('R⁻', 'H', 'OH', 'Carbanion takes proton.')),
            pbr: 'No reaction at normal conditions: partial double-bond character of Ar–Br blocks SN2 and SN1.',
            pcl: 'No reaction at normal conditions: requires Dow process conditions (623 K, 300 atm).',
            dnbr: ar('dnp', 'Warm dilute NaOH (≈368 K): two ortho/para NO₂ groups strongly stabilise the Meisenheimer intermediate → rapid SNAr substitution of Cl⁻ by HO⁻ gives 2,4-dinitrophenol!', () => MC.CORE.SNAr),
            poh: ar('phox', 'HO⁻ removes acidic phenolic O–H proton (pKa ≈ 10) to give resonance-stabilised phenoxide', () => MC.phenoxide()),
            pac: 'Acid–base: forms sodium benzoate.',
            pacyl: ar('pac', 'HO⁻ attacks benzoyl chloride;Cl⁻ leaves to give benzoate/benzoic acid!'),
            pbenzbr: ar('pbenzol', 'Benzylic C–Br is rapidly substituted by HO⁻ → Benzyl alcohol!', () => MC.sn2({n: ['H', 'H', 'Ph']}, 'HO')),
            bhdrn: to('epox', 'Intramolecular SN2: HO⁻ deprotonates OH, alkoxide attacks C–Br from behind to close an epoxide!')
          }
        }),
            rx('alc. KOH, heat', 'HO', {
          ok: c => c.s === 'a' && heat(c), need: 'alcohol and heat',
          wants: ['hal', 'dihal'],
          none: 'Requires an alkyl halide or dihalide with a β-hydrogen for E2 elimination.',
          rules: {
            dibr: to('yne', 'Two consecutive E2 eliminations (via vinyl bromide) give the alkyne', ({n}) => MC.e2dibr({e: ['H', 'H', 'Br', R4(n - 2)]}, 'HO')),
            gembr: to('yne', 'Two consecutive E2 eliminations remove both geminal Br atoms to give the alkyne'),
            benzil: () => ({to: ['benzilic', 14], pushes: 'HO⁻ adds to one C=O of benzil to give a tetrahedral alkoxide;The neighbouring phenyl group migrates with its bonding pair to the adjacent carbonyl carbon (1,2-aryl shift) while the alkoxide forms the C=O of a carboxylic acid;The acid is deprotonated by the base to the benzilate, and acid work-up gives benzilic acid', mech: () => MC.benzilic()}),
            gembr2: to('yne', 'Two consecutive E2 eliminations remove both geminal Br atoms to give the alkyne'),
            dicl: to('yne', 'Two consecutive E2 eliminations (via vinyl chloride) give the alkyne', ({n}) => MC.e2({e: ['Cl', 'H', R4(n - 2), 'H']}, 'HO'))
          }
        }),
            rx('Δ (Hofmann elimination)', 'Ag2O', {
          ok: heat, need: 'moist Ag₂O (or OH⁻) + heat',
          wants: ['quat'],
          none: 'Hofmann elimination requires a quaternary ammonium hydroxide (R₄N⁺OH⁻).',
          rules: {
            quat: () => ({to: ['ene', 2], pushes: 'Bulky –N⁺Me₃ leaving group forces E2 at the least hindered β-H → ethene + Me₃N + H₂O!', mech: () => MC.e2({e: ['H', 'H', 'H', 'H']}, 'HO')})
          }
        }),
            rx('NaNH₂', 'NaNH2', {
          wants: ['hal', 'dihal', 'termYne'],
          none: 'No halide to eliminate or terminal alkyne H (pKa ≈ 25) to deprotonate.',
          rules: {
            br1: ({n}) => n < 2 ? 'No β-H.' : {to: ['ene', n], pushes: 'NH₂⁻ removes β-H;Br⁻ leaves (E2)', mech: mechE2('br1', 'NH₂')},
            vbr: to('yne', 'NH₂⁻ removes the vinylic H anti to Br;Br⁻ leaves and a second π bond forms', () => MC.e2vinyl(), 0),
            dibr: to('yne', 'Double E2 elimination gives terminal alkyne cleanly', ({n}) => MC.e2dibr({e: ['H', 'H', 'Br', R4(n - 2)]}, 'NH₂')),
            gembr: to('yne', 'Double E2 elimination of gem-dibromide gives terminal alkyne'),
            gembr2: to('yne', 'Double E2 elimination of gem-dibromide gives the alkyne'),
            dicl: to('yne', 'Double E2 elimination gives terminal alkyne cleanly', ({n}) => MC.e2({e: ['Cl', 'H', R4(n - 2), 'H']}, 'NH₂')),
            yne: to('acety', 'Strong base NH₂⁻ removes terminal sp C–H proton quantitatively to form sodium acetylide (nucleophile)!')
          }
        }),
            rx('NaHCO₃', 'NaHCO3', {
          wants: ['acid'],
          none: 'NaHCO₃ (weak base) only deprotonates carboxylic acids (pKa ≈ 4–5) or picric acid—NOT ordinary phenols (pKa ≈ 10) or alcohols!',
          rules: {
            acid: {note: 'Acid–base: brisk effervescence of CO₂ gas! Distinguishes RCOOH from phenols.', vis: VIS.gas},
            pac: {note: 'Brisk effervescence of CO₂ gas (benzoic acid forms sodium benzoate).', vis: VIS.gas},
            sac: {note: 'COOH reacts to liberate CO₂ (phenolic OH stays untouched).', vis: VIS.gas},
            picr: {note: 'Three NO₂ groups make picric acid strongly acidic (pKa ≈ 0.4), so unlike phenol it liberates CO₂ from NaHCO₃!', vis: VIS.gas},
            poh: {note: 'No reaction! Phenol (pKa ≈ 10) is weaker than carbonic acid (pKa ≈ 6.3), so it cannot liberate CO₂.', vis: VIS.decol}
          }
        }),
            rx('Na (active metal)', 'Na', {
          ok: c => c.s !== 'e', need: 'solvent-free or protic conditions (dry ether couples halides via Wurtz)',
          wants: ['ol', 'acid', 'termYne'],
          none: 'Sodium reacts with acidic O–H / sp C–H protons to liberate ½ H₂ gas (in dry ether it couples halides via Wurtz/Fittig).',
          rules: {
            ol1: {note: 'Acid–base redox: 2 ROH + 2 Na → 2 RO⁻Na⁺ (alkoxide) + H₂↑.', vis: VIS.gas},
            ol2: {note: 'Forms secondary alkoxide + H₂↑.', vis: VIS.gas}, ol3: {note: 'Slowly forms tertiary alkoxide + H₂↑.', vis: VIS.gas},
            poh: {note: 'Forms sodium phenoxide + H₂↑.', vis: VIS.gas},
            acid: {note: 'Forms sodium carboxylate + H₂↑.', vis: VIS.gas},
            yne: {note: 'Forms sodium acetylide + ½ H₂↑.', vis: VIS.gas}
          }
        }),
            rx('CH₃Br, NaOH / EtO⁻', 'RBr HO', {
          wants: ['ol', 'poh', 'phox'],
          none: 'Williamson ether synthesis reacts an alkoxide/phenoxide (from ROH/PhOH + Na/NaOH) with an unhindered 1° alkyl halide.',
          rules: {
            ol1: ({n}) => ({to: ['methr', n + 1], pushes: 'Base makes alkoxide RO⁻;RO⁻ attacks CH₃Br via SN2 to form the methyl ether!'}),
            poh: ar('anis', 'HO⁻ makes phenoxide;Phenoxide attacks CH₃Br via SN2 to give anisole (Williamson ether synthesis)!'),
            phox: ar('anis', 'Phenoxide attacks CH₃Br via SN2 to give anisole!')
          }
        }),
            rx('Zn dust, heat', 'Zn', {
          ok: heat, need: 'heating',
          wants: ['dihal', 'poh'],
          none: 'Zinc dust dehalogenates vicinal/geminal dihalides to alkenes/alkynes, and reduces phenol to benzene.',
          rules: {
            dibr: to('ene', 'Zn inserts/transfers 2e⁻ to remove both vicinal Br atoms as ZnBr₂, forming C=C'),
            dicl: to('ene', 'Zn transfers 2e⁻ to remove both vicinal Cl atoms as ZnCl₂, forming C=C'),
            poh: ar('bz', 'Distillation of phenol with Zn dust reduces –OH off the ring to give Benzene + ZnO!')
          }
        }),
            rx('NaI', 'NaI', {rules: {}}),
            rx('AgF', 'AgF', {rules: {}}),
            rx('t-BuOK', 'tBuOK', {rules: {}})
          ];
        },
        named: [
          {order: 14, line: "Markovnikov addition|HBr|ene"},
          {order: 15, line: "Markovnikov addition|HBr|ene|3"},
          {order: 27, line: "Hofmann elimination|Δ (Hofmann elimination)|quat"},
          {order: 30, line: "Acid-catalysed hydration|H₃O⁺, heat|ene"},
          {order: 31, line: "Alcohol dehydration|conc. H₂SO₄, heat|ol1"},
          {order: 32, line: "Alcohol dehydration|conc. H₂SO₄, heat|ol2"},
          {order: 33, line: "Ether synthesis by dehydration|conc. H₂SO₄, 140 °C|ol1"},
          {order: 34, line: "Dehydrohalogenation|alc. KOH, heat|br1"},
          {order: 35, line: "Dehydrohalogenation (Zaitsev)|alc. KOH, heat|br2"},
          {order: 36, line: "Dehalogenation of vicinal dihalide|Zn dust, heat|dibr"},
          {order: 37, line: "Finkelstein reaction|NaI|cl1||p"},
          {order: 38, line: "Finkelstein reaction|NaI|br1||p"},
          {order: 39, line: "Swarts reaction|AgF|br1"},
          {order: 43, line: "Dow process|NaOH, high T/P|pcl"},
          {order: 53, line: "Lucas test|conc. HCl, ZnCl₂|ol3"},
          {order: 55, line: "Williamson ether synthesis|CH₃Br, NaOH / EtO⁻|ol1"},
          {order: 56, line: "Zeisel ether cleavage|HI (excess / heat)|ethr"},
          {order: 57, line: "Zeisel aryl-alkyl ether cleavage|HI (excess / heat)|anis"},
          {order: 72, line: "Aldol addition|aq. NaOH|ald"},
          {order: 73, line: "Aldol condensation (self)|aq. NaOH|aldol|||2"},
          {order: 74, line: "Cannizzaro reaction|aq. NaOH|ald|1"},
          {order: 81, line: "Pinacol–pinacolone rearrangement|H₃O⁺, heat|pinacol"},
          {order: 83, line: "Darzens halogenation|SOCl₂|ol1"},
          {order: 117, line: "Benzilic acid rearrangement|alc. KOH, heat|benzil"}
        ],
        contrasts: [
          [(o, st) => st.tray.has('NaHCO3') && st.g === 'poh', (o, st) => ({label: 'Try Picric acid + NaHCO₃', run: () => {st.hist = []; st.g = 'picr'; st.n = 6;}})],
          [(o, st) => o.lab === 'HO' && st.g === 'br2', (o, st) =>
          st.s === 'a' && st.T >= 2
            ? {label: 'Compare: Water + Room', run: () => {st.s = 'w'; st.T = 1;}}
            : {label: 'Compare: Alcohol + Hot', run: () => {st.s = 'a'; st.T = 3;}}
        ]
        ],
        selfMult: {"Ether synthesis by dehydration":2},
        selfRule: (o, st) => o.lab === 'aq. NaOH' && st.g === 'bald'
      };
    });
