    PackRegistry.register('reductions', ({MG, T}) => {
      const {F, key, mol, join, compile, advanceOne, seq, mk, clone, as, ph} = MG;
      const {
        CORE, MOD, R4, alk, alkEnd, alkSubs, ring, kek, phenol, RING,
        sn2, e2, e2dibr, e2vinyl, sn1, e1, dehyd1, dehyd2, alkene, carbonyl,
        wheland, whelandDir, dzm, across, swap, attack, ox, ozo,
        nitrate, nitrotol, nitro, clemmensen, radicalSite, radicalAlkane,
        hydrideTransfer, epoxideOpen, znDehal, fromSpec
      } = T;

      const birchAlkyne = (n = 4) => mk('Dissolving metal reduction: Na donates electrons stepwise to give the less hindered trans-alkene.',
        `C1 C -.6 0,C2 C .6 0,M1 CH₃ -1.8 0,M2 ${alkEnd(n - 3)} 1.8 0,H1 H 1.4 1.8,N1 N 2.2 2.4,N1a H 2.1 3.4,N1b H 3.1 2,Na1 Na -3.5 2.3,E1 e⁻ -2.5 1.7,H2 H -1.2 -2.4,N2 N -2 -3,N2a H -2.9 -2.6,N2b H -1.9 -4,Na2 Na 3.75 -2.85,E2 e⁻ 2.7 -2.3`,
        'C1-C2 3,C1-M1 1,C2-M2 1,H1-N1 1,H2-N2 1,N1-N1a 1,N1-N1b 1,N2-N2a 1,N2-N2b 1', [
        ['Alkyne + 2 Na (electron transfer)', 35, '', '', 'Na1 +,Na2 +', [['E1>C1,C1-C2>C2'], {head: 'half'}], 'The nearer Na⁺ e⁻ pair transfers one electron to the π* orbital; the radical anion adopts trans geometry.'],
        ['Radical anion (trans)', 70, 'M1 -1.6 .9,M2 1.6 -.9,E1 -.3 .85', 'C1-C2 2', 'Na1 +,Na2 +,C1 •,C2 −,H1 δ+,N1 δ−', [['C2>H1,H1-N1>N1'], {head: 'half'}], 'The carbanion takes H⁺ from liquid NH₃.', 'E1'],
        ['Vinyl radical', 50, 'H1 1.1 .9,N1 2.5 2.7,N1a 2.4 3.7,N1b 3.4 2.3', 'C2-H1 1,H1-N1 0', 'Na1 +,Na2 +,C1 •,N1 −', [['E2>C1'], {head: 'half'}], 'The second Na⁺ e⁻ pair delivers an electron to the vinyl radical; C1 becomes an anion.'],
        ['Vinyl anion (trans)', 40, 'E2 -.2 -.95', '', 'Na1 +,Na2 +,C1 −,N1 −,H2 δ+,N2 δ−', [['C1>H2,H2-N2>N2'], {head: 'half'}], 'The vinyl anion pulls in H⁺ from NH₃, locking the trans-alkene.', 'E2'],
        ['trans-Alkene', 5, 'H2 -1.1 -.9,N2 -2.2 -3,N2a -3.1 -2.6,N2b -2.1 -4', 'C1-H2 1,H2-N2 0', 'Na1 +,Na2 +,N1 −,N2 −', '', 'trans-2-Alkene formed cleanly.']
      ]);

      const redPHI = () => compile(
        mol('R C -2.2 0 0 3 _ R,C C -.9 0 0 2 _ CH₂,O O .4 0 0 0 2,Ho H .9 .9 0,H1 H 1.8 1.5 0 0 0,I1 I -2.1 -1.8 0 0 4 I⁻,H2 H 1.8 -1.5 0 0 0,I2 I .6 -1.8 0 0 4 I⁻', 'R-C 1,C-O 1,O-Ho 1'),
        [['OH protonated by HI', 40, 55, [['O', 'H1']], 'Turns OH into –OH₂⁺ leaving group.'],
        ['SN2 by I⁻ → Alkyl iodide', 35, 75, [['I1', 'C'], ['C-O', 'O']], 'I⁻ displaces water to give R–CH₂–I.'],
        ['HI reduces C–I → R⁻ + I₂', 50, 90, [['I2', 'I1'], ['C-I1', 'C']], 'Second I⁻ cleaves C–I, generating I₂ (reduced back to HI by Red P).'],
        ['Alkane formed', 5, 40, [['C', 'H2']], 'Carbanion takes H⁺ from HI to give the alkane.']],
        new Set(['R', 'C']), 'Alcohol (or carbonyl/acid), Red P and excess HI.', 'Exhaustive Red P + HI reduction.', 45);

      const areneHydrogenation = () => compile(
        mol('a C 1.1 0 0 1,b C .55 .95 0 1,c C -.55 .95 0 1,d C -1.1 0 0 1,e C -.55 -.95 0 1,f C .55 -.95 0 1,h1 H 2.1 .4,h2 H 1.2 1.9,h3 H -1.2 1.9,h4 H -2.1 0,h5 H -1.2 -1.9,h6 H 1.2 -1.9', kek + ',h1-h2 1,h3-h4 1,h5-h6 1'),
        [['1st H₂ adds (endothermic aromatic break)', 75, 115, [['a-b', 'h1', 'a'], ['h1-h2', 'b', 'h2']], 'High T/P overcomes benzene resonance energy.'],
        ['2nd H₂ adds (diene → alkene)', 45, 70, [['c-d', 'h3', 'c'], ['h3-h4', 'd', 'h4']], 'Remaining conjugated diene hydrogenates more easily.'],
        ['Cyclohexane formed', 5, 40, [['e-f', 'h5', 'e'], ['h5-h6', 'f', 'h6']], 'All three π bonds saturated → Cyclohexane.']],
        new Set(['a', 'b', 'c', 'd', 'e', 'f']), 'Benzene and 3 H₂ on Ni/Pt catalyst at high T & P.', 'Complete catalytic hydrogenation of benzene.', 40);

      const hydrogenate = (g, n, metal = 'Ni', stop = null) => {
        const sub = alkSubs(g, n), atoms = [], init = {}, moves = [];
        const add = (id, lab, x, y, z = 0) => atoms.push(`${id} ${lab} ${x} ${y} ${z}`);
        let s = 0;
        add('C1', 'C', -0.7, 0, 0); add('C2', 'C', 0.7, 0, 0);
        init['C1-C2'] = sub.o;
        sub.c1.forEach((lab, i) => {const id = 's' + (++s); add(id, lab, -1.3, i ? -0.9 : 0.9); init['C1-' + id] = 1;});
        sub.c2.forEach((lab, i) => {const id = 's' + (++s); add(id, lab, 1.3, i ? -0.9 : 0.9); init['C2-' + id] = 1;});
        if (sub.ring) {add('Rg', `(CH₂)${n - 2}`, 0, -1.5); init['C1-Rg'] = 1; init['C2-Rg'] = 1;}
        add('M1', metal, -0.6, 2.25); add('M2', metal, 0.6, 2.25);
        add('H1', 'H', -0.35, 1.55, 0.45); add('H2', 'H', 0.35, 1.55, 0.45);
        init['H1-H2'] = 1; init['M1-M2'] = 0;
        const fullYne = (g === 'yne' || g === 'yne2') && stop !== 'ene';
        if (fullYne) {add('H3', 'H', 2.7, 1.55, 0.45); add('H4', 'H', 3.3, 1.55, 0.45); init['H3-H4'] = 1;}
        const fmtAtoms = atoms.join(',');
        const fmtBonds = o => Object.entries(o).map(([k, v]) => `${k} ${v}`).join(',');
        const steps = [];
        const cur = {...init};
        const step = (title, e, ch, note, arrow, mv = '') => {
          Object.assign(cur, ch);
          steps.push([title, e, mv, Object.entries(ch).map(([k, v]) => `${k} ${v}`).join(','), '', arrow || '', note, undefined]);
        };
        const alkName = sub.o === 3 ? 'Alkyne' : 'Alkene';
        step(`${alkName} + H₂ on ${metal}`, 40, {}, `H₂ and the π bond sit on the ${metal} surface. Horiuti–Polanyi: both H atoms add from the same face.`, 'H1-H2>M1,C1-C2>H1');
        step('H₂ adsorbed on metal', 55, {'H1-H2': 0, 'H1-M1': 1, 'H2-M2': 1}, 'H₂ dissociates onto two metal atoms.', 'C1-C2>H1');
        step('TS ‡: first H transfers', 85, {'C1-H1': 0.5, 'H1-M1': 0.5, 'C1-C2': sub.o - 0.5}, 'One H moves from the surface to C1.', '', 'H1 -0.45 1.25 0.35');
        step('First H added (surface intermediate)', 50, {'C1-H1': 1, 'C2-H2': 0, 'H1-M1': 0, 'C1-C2': sub.o - 1}, 'The first C–H bond forms; the other H is still on the metal.', 'M2>C2');
        step(`${metal}–C bond forms → H–${metal}–C`, 45, {'C2-M2': 1}, `${metal} binds C2 from the π face instead of transferring H directly; the second H swings down behind it, giving a bent H–${metal}–C (~90°).`, 'H2-M2>C2,C2-M2>M2', 'M2 0.45 1.25 0.35,H2 0.73 1.12 -0.5');
        step('TS ‡: reductive elimination', 80, {'C2-H2': 0.5, 'H2-M2': 0.5, 'C2-M2': 0.5}, `H bridges ${metal} and C2: H–${metal} and ${metal}–C weaken while C2–H forms, then ${metal} leaves.`, '', 'M2 0.732 2.187 0.257,H2 0.279 1.222 0.284');
        step(stop === 'ene' ? 'cis-Alkene (Lindlar stop)' : (sub.o === 2 ? 'Alkane' : 'cis-Alkene intermediate'), 10, {'C2-H2': 1, 'H2-M2': 0, 'C2-M2': 0}, stop === 'ene' || sub.o === 2 ? 'Syn addition is complete.' : 'One H₂ has added syn; the alkene is cis.', '', 'M2 0.6 2.25 0,H2 0.45 1.25 0.35');
        if (fullYne) {
          step('Second H₂ on metal', 45, {'H3-H4': 0, 'H3-M1': 1, 'H4-M2': 1}, 'A second H₂ molecule adsorbs on the metal for full reduction.', 'H3-H4>M1,C1-C2>H3', 'H3 -0.6 1.95 0.3,H4 0.6 1.95 0.3');
          step('TS ‡: first H of second H₂ transfers', 85, {'C1-H3': 0.5, 'H3-M1': 0.5, 'C1-C2': 1.5}, 'The first H of the second H₂ moves from the surface to C1.', '', 'H1 -1.024 -0.61 0.856,H2 1.024 -0.61 0.856,H3 -0.45 1.25 0.35');
          step('First H added (second H₂)', 50, {'C1-H3': 1, 'H3-M1': 0, 'C1-C2': 1}, 'The first C–H bond of the second H₂ forms; H4 is still on the metal.', 'M2>C2');
          step(`${metal}–C bond forms → H–${metal}–C (second H₂)`, 45, {'C2-M2': 1}, `${metal} binds C2 from the π face instead of transferring H4 directly; H4 swings behind it, giving a bent H–${metal}–C (~90°).`, 'H4-M2>C2,C2-M2>M2', 'M2 0.45 1.25 0.35,H4 0.73 1.12 -0.5');
          step('TS ‡: reductive elimination (second H₂)', 80, {'C2-H4': 0.5, 'H4-M2': 0.5, 'C2-M2': 0.5}, `H4 bridges ${metal} and C2: H4–${metal} and ${metal}–C weaken while C2–H4 forms, then ${metal} leaves.`, '', 'M2 0.732 2.187 0.257,H4 0.279 1.222 0.284');
          step('Alkane (full reduction)', 5, {'C1-H3': 1, 'C2-H4': 1, 'H3-M1': 0, 'H4-M2': 0, 'C2-M2': 0, 'C1-C2': 1}, 'Two equivalents of H₂ have saturated the triple bond.', '', 'M2 0.6 2.25 0,H4 0.45 1.25 0.35');
        }
        return mk(`Catalytic hydrogenation on ${metal}: Horiuti–Polanyi surface mechanism. Both H atoms add syn.`, fmtAtoms, fmtBonds(init), steps);
      };

      const mpv = (ket = true, R1 = 'CH₃', R2 = 'CH₃') => hydrideTransfer('mpv', R1, R2);

      const router = (lab, g, n) => {
        const R = R4(n - 1), R2 = R4(n - 2);
        if (lab === 'H₂, Ni / Pt' && g === 'bz') return areneHydrogenation();
        if (lab === 'Na, liq. NH₃' && g === 'yne2') return birchAlkyne(n);
        if (lab === 'LiAlH₄') {
          if (g === 'anhyd' || g === 'est') return attack('H⁻', 'O', R, g === 'anhyd' ? 'OCOR' : 'OEt', 2, 'Hydride reduces ester/anhydride to 1° alcohol.');
          if (g === 'isocy') return across('C', 'N', 'H', 'H', 3, 'Reduces isocyanide to N-methyl secondary amine.', 'Hydride adds across C≡N⁺.');
          if (g === 'nit1') return nitro(MOD.Et);
        }
        if (lab === 'DIBAL-H') {
          if (g === 'nit') return attack('H⁻', 'N', R, '', 3, 'DIBAL-H delivers one hydride to the nitrile N→C framework; hydrolysis of the iminium salt gives the aldehyde.');
          return attack('H⁻', 'O', R, g === 'est' ? 'OEt' : '', g === 'est' ? 2 : 3, 'DIBAL-H delivers one hydride at −78 °C; the stable aluminate stops esters at aldehydes.');
        }
        if (lab === 'Red P, HI') return redPHI();
        if (lab === 'SnCl₂, HCl') return across('C', 'N', 'H', 'H', 3, 'Stephen reduction: SnCl₂/HCl reduces C≡N to iminium salt, hydrolysed to aldehyde.', '2e⁻ + 2H⁺ reduce triple bond.');
        if (lab === 'H₂, Pd/BaSO₄' && (g === 'acyl' || g === 'pacyl')) return attack('H⁻', 'O', g === 'pacyl' ? 'Ph' : R, 'Cl', 2, 'Rosenmund reduction: Pd–H replaces Cl with H.');
        return null;
      };

      return {
        mechs: {birchAlkyne, redPHI, areneHydrogenation, hydrogenate, mpv},
        router,
        recipes: ({ST, C, COMPOUNDS, compoundName, VIS, MC, R4, heat, to, sec, ar, each, mix, split2, kSort, rx, ADD_SYN, WATER_MG, EAS, MIX_OP, META_DEACT, NO_FC, GRIG_ADD, grigQuenchRule, mechSN2, mechE2, mechH2, mechHydration}) => {
          return [
            rx('H₂, Ni / Pt', 'H2 Ni', {
          wants: ['pi', 'co', 'nit', 'isocy', 'ar', 'imine'],
          none: 'No C=C, C≡C, C≡N, C=N, NO₂ or reducible C=O is present. Carboxylic acids resist catalytic hydrogenation.',
          tagRules: {arKet: ar('acpOH', 'Catalytic hydrogenation reduces the aromatic methyl ketone C=O to a secondary benzylic alcohol while leaving the ring intact.')},
          rules: {
            ene: to('ane', ADD_SYN, mechH2('ene', 2)),
            ene2: to('ane', ADD_SYN, mechH2('ene2', 2)),
            ene3: to('ane3', ADD_SYN, mechH2('ene3', 2)),
            cycene: to('cyc', ADD_SYN, mechH2('cycene', 2)),
            yne: to('ane', ADD_SYN + ';Happens twice to give the alkane', mechH2('yne', 3)),
            yne2: to('ane', ADD_SYN + ';Happens twice to give the alkane', mechH2('yne2', 3)),
            ald: to('ol1', ADD_SYN, mechH2('ald', 2)),
            bald: ar('pbenzol', 'Catalytic hydrogenation reduces the aldehyde C=O to –CH₂OH while leaving the ring intact', () => MC.carbonyl({r: ['Ph', 'H']}, 'H')),
            ket: to('ol2', ADD_SYN, mechH2('ket', 2)),
            nit: to('amine', ADD_SYN, mechH2('nit', 3)),
            isocy: to('am2', 'Two H₂ equivalents add across the isocyanide C≡N⁺–C⁻ to give a secondary N-methylamine', mechH2('isocy', 3)),
            oxime: to('amine', 'Two equivalents of H₂ reduce C=N–OH to the 1° amine + H₂O', mechH2('oxime', 2)),
            nb: ar('an', 'Six electrons/H₂ reduce NO₂ to NH₂', () => MC.nitro(MC.MOD.Ph)),
            nit1: to('amine', 'H₂/Ni reduces the nitro group cleanly to a 1° amine', () => MC.nitro(MC.MOD.Et)),
            bz: ({n}) => ({to: ['cyc', 6], pushes: 'Requires high temperature and pressure (Drastic conditions): three H₂ add across the aromatic ring to give cyclohexane'}),
            poh: 'Under high pressure with Ni (433 K), phenol is hydrogenated to cyclohexanol.'
          }
        }),
            rx('H₂, Lindlar catalyst', 'H2 Lindlar', {
          wants: ['yne'],
          none: 'Lindlar catalyst (Pd/BaSO₄ poisoned with quinoline/Pb) selectively stops reduction at a cis-alkene from an alkyne.',
          rules: {
            yne: to('ene', 'Both H atoms deliver to the same face on the poisoned Pd surface;Poisoning stops reduction at the alkene', mechH2('yne', 3, 'ene')),
            yne2: to('ene2', 'Syn addition of one H₂ gives the cis-2-alkene selectively', mechH2('yne2', 3, 'ene'))
          }
        }),
            rx('Na, liq. NH₃', 'NH3l Na', {
          wants: ['yne'],
          none: 'Dissolving metal (Birch-type) reduction is used here to reduce internal alkynes to trans-alkenes (or benzene to 1,4-cyclohexadiene).',
          rules: {
            yne2: to('ene2', 'Single-electron transfer gives a radical anion;Protonation by NH₃ and a second electron transfer give the more stable trans-2-alkene'),
            yne: ({n}) => ({to: ['acety', n], pushes: 'Na in liquid NH₃ donates e⁻ to acidic sp C–H;H₂↑ escapes, forming sodium acetylide instead of reduction!', mech: () => MC.swap('Na', 'H', 'C≡CR', 'Redox deprotonation of terminal alkyne.', 'e⁻')}),
            bz: 'Birch reduction: Na/NH₃ + EtOH reduces benzene to 1,4-cyclohexadiene.'
          }
        }),
            rx('NaBH₄', 'NaBH4', {
          wants: ['ald', 'ket', 'acyl'],
          none: 'NaBH₄ is a mild hydride donor: reduces aldehydes, ketones, and acyl chlorides only (leaves esters, acids, amides, nitriles, C=C untouched).',
          rules: {
            ald: to('ol1', 'H⁻ attacks C=O;O is protonated', ({n}) => MC.carbonyl({r: [R4(n - 1), 'H']}, 'H')),
            ket: to('ol2', 'H⁻ attacks C=O;O is protonated', ({n}) => MC.carbonyl({r: ['CH₃', R4(n - 2)]}, 'H')),
            acyl: to('ol1', 'H⁻ attacks, Cl⁻ leaves;Second H⁻ reduces aldehyde to 1° alcohol', ({n}) => MC.attack('H⁻', 'O', R4(n - 1), 'Cl', 2, 'Acyl chloride reduction.')),
            bald: 'Reduces benzaldehyde to benzyl alcohol (PhCH₂OH).',
            acp: 'Reduces acetophenone to 1-phenylethanol.',
            pacyl: {outLabel: 'Benzyl alcohol (PhCH₂OH)', pushes: 'H⁻ attacks the acyl carbon;Cl⁻ leaves; a second H⁻ reduces the aldehyde to benzyl alcohol'}
          }
        }),
            rx('LiAlH₄', 'LiAlH4', {
          wants: ['ald', 'ket', 'acylDeriv', 'nit', 'no2', 'epox'],
          none: 'Strong hydride donor: reduces polar C=O / C≡N / NO₂ bonds, but leaves isolated C=C/C≡C untouched.',
          tagRules: {arAld: ar('pbenzol', 'H⁻ attacks the benzaldehyde C=O; work-up gives benzyl alcohol.', () => MC.carbonyl({r: ['Ph', 'H']}, 'H')), arKet: ar('acpOH', 'H⁻ attacks the aryl ketone C=O; work-up gives 1-phenylethanol.', () => MC.carbonyl({r: ['Ph', 'CH₃']}, 'H'))},
          rules: {
            ald: to('ol1', 'H⁻ attacks C=O', ({n}) => MC.carbonyl({r: [R4(n - 1), 'H']}, 'H')),
            ket: to('ol2', 'H⁻ attacks C=O', ({n}) => MC.carbonyl({r: ['CH₃', R4(n - 2)]}, 'H')),
            acid: to('ol1', 'H⁻ removes acidic H;Two hydrides reduce to 1° alcohol', ({n}) => MC.attack('H⁻', 'O', R4(n - 1), 'O⁻M', 2, 'Carboxylic acid reduction.')),
            acyl: to('ol1', 'Two hydrides reduce acyl chloride to 1° alcohol', ({n}) => MC.attack('H⁻', 'O', R4(n - 1), 'Cl', 2, 'Acyl chloride reduction.')),
            anhyd: ({n}) => ({to: ['ol1', Math.max(2, Math.floor(n / 2))], pushes: 'Reduces anhydride cleanly to 1° alcohol'}),
            est: ({n}) => ({to: ['ol1', Math.max(1, n - 2)], pushes: 'Two hydrides reduce the ester to two alcohols (RCH₂OH + EtOH)'}),
            aest: to('ol1', 'Two hydrides reduce the ethanoate ester to ethanol + the alcohol from the alkoxy group'),
            amide: to('amine', 'Uniquely reduces C=O of an amide completely to –CH₂– (giving the 1° amine, not alcohol!)', () => MC.across('C', 'N', 'H', 'H', 2, 'Amide reduction to amine.', 'C–O is cleaved via iminium.')),
            nit: to('amine', 'Two hydrides add to C≡N;Work-up gives 1° amine', () => MC.across('C', 'N', 'H', 'H', 3, 'Nitrile reduction.', 'Two hydrides add.')),
            epox: ({n}) => n === 2 ? {to: ['ol1', 2], pushes: 'H⁻ attacks a CH₂ of the protonated epoxide (SN2) to give ethanol.'} : {to: ['ol2', n], pushes: 'H⁻ attacks the less hindered epoxide carbon; the alkoxide is protonated to a 2° alcohol.'},
            epox3: ({n}) => ({to: ['ol3', n], pushes: 'H⁻ attacks the less hindered epoxide carbon (SN2); the alkoxide is protonated to the 3° alcohol (2-methylalkan-2-ol).'}),
            isocy: to('am2', 'Reduces isocyanide to N-methyl secondary amine!'),
            nit1: to('amine', 'Reduces aliphatic nitroalkane to 1° amine'),
            nb: 'LiAlH₄ couples nitrobenzene into azobenzene (Ph–N=N–Ph) rather than aniline!',
            br1: 'SN2 hydride displacement reduces 1°/2° alkyl halides to alkanes (R–X + H⁻ → R–H).'
          }
        }),
            rx('DIBAL-H', 'DIBAL', {
          ok: c => c.T === 0, need: 'DIBAL-H must be run under cold conditions (dry ice)', setupCond: {T: 0},
          wants: ['est', 'nit'],
          none: 'DIBAL-H selectively performs partial reduction of esters and nitriles to aldehydes only under cold conditions.',
          rules: {
            est: ({n}) => ({to: ['ald', Math.max(1, n - 2)], pushes: 'Single hydride adds at −78 °C;Stable tetrahedral aluminate intermediate prevents over-reduction;Acid work-up releases the aldehyde!'}),
            nit: to('ald', 'One hydride adds at −78 °C giving iminium salt;Hydrolysis yields the aldehyde!')
          }
        }),
            rx('Red P, HI', 'HI RedP', {
          ok: heat, need: 'strong heating',
          wants: ['ol', 'co', 'acid'],
          none: 'Exhaustive reduction: Red P + HI reduces almost any oxygen-containing group all the way to an alkane.',
          rules: {
            ol1: to('ane', 'Exhaustive reduction converts alcohol to alkane'),
            ol2: to('ane', 'Exhaustive reduction converts 2° alcohol to alkane'),
            ald: to('ane', 'Exhaustive reduction converts aldehyde to alkane'),
            ket: to('ane', 'Exhaustive reduction converts ketone to alkane'),
            acid: to('ane', 'Exhaustive reduction reduces –COOH all the way to –CH₃ (alkane)!')
          }
        }),
            rx('Zn–Hg, HCl', 'HCl ZnHg', {
          wants: ['co'],
          none: 'Clemmensen reduction reduces aldehydes and ketones to CH₂ (avoid for acid-sensitive groups).',
          rules: {
            acp: ar('ebz', 'C=O reduced to CH₂ on amalgamated zinc surface', () => MC.clemmensen('acp')),
            bald: ar('tol', 'C=O reduced to CH₃ (Clemmensen); benzaldehyde gives toluene', () => MC.clemmensen('ald')),
            ald: to('ane', 'C=O reduced to CH₂', () => MC.clemmensen('ald')),
            ket: to('ane', 'C=O reduced to CH₂', () => MC.clemmensen('ket'))
          }
        }),
            rx('H₃PO₂', 'H3PO2', {
          wants: ['dz'],
          none: 'Hypophosphorous acid (or EtOH) reduces ArN₂⁺ to the bare arene (H).',
          rules: {dz: ar('bz', 'Radical chain reduces N₂⁺ to H (plus H₃PO₃ + N₂↑)', () => MC.dzm('H', 'Reductive deamination.'))}
        }),
            rx('SnCl₂, HCl', 'HCl SnCl2', {
          wants: ['nit', 'dz'],
          none: 'Stephen reduction reduces nitriles to aldehydes; SnCl₂/HCl also reduces diazonium salts to phenylhydrazine.',
          rules: {
            nit: to('ald', 'SnCl₂/HCl reduces C≡N to an aldimine stannichloride salt;Boiling water hydrolyses it to the aldehyde!'),
            pcn: ar('bald', 'Stephen reduction converts benzonitrile into Benzaldehyde!'),
            dz: 'Reduces ArN₂⁺Cl⁻ to phenylhydrazine (PhNHNH₂).'
          }
        }),
            rx('H₂, Pd/BaSO₄', 'H2 Lindlar', {
          wants: ['acyl', 'yne', 'pacyl'],
          none: 'Rosenmund reduction selectively reduces acyl chlorides to aldehydes (and Lindlar reduces alkynes to cis-alkenes).',
          rules: {
            acyl: to('ald', 'H₂ adds across Pd poisoned with BaSO₄/S;Cl is replaced by H and over-reduction to alcohol is prevented!'),
            pacyl: ar('bald', 'Rosenmund reduction reduces benzoyl chloride cleanly to Benzaldehyde!'),
            yne: to('ene', 'Partial syn hydrogenation gives the alkene', mechH2('yne', 3, 'ene')),
            yne2: to('ene2', 'Partial syn hydrogenation gives the cis-2-alkene', mechH2('yne2', 3, 'ene'))
          }
        }),
            rx('Sn, HCl', 'HCl Sn', {
          wants: ['no2'],
          none: 'Tin + HCl reduces nitro groups cleanly to primary amines.',
          rules: {
            nb: ar('an', 'Sn supplies 6e⁻ and HCl supplies 6H⁺ in three 2e⁻ stages;NaOH work-up frees Aniline', () => MC.nitro(MC.MOD.Ph)),
            nit1: to('amine', 'Reduces nitroalkane to 1° alkylamine', () => MC.nitro(MC.MOD.Et))
          }
        }),
            rx('Fe, HCl', 'Fe HCl', {
          wants: ['no2'],
          none: 'Iron scrap + HCl is the industrial method for reducing nitro compounds (needs only catalytic HCl since FeCl₂ hydrolyses).',
          rules: {
            nb: ar('an', 'Fe/HCl reduces nitrobenzene to Aniline efficiently with minimal acid', () => MC.nitro(MC.MOD.Ph)),
            nit1: to('amine', 'Reduces nitroalkane to 1° alkylamine', () => MC.nitro(MC.MOD.Et))
          }
        }),
            rx('Zn, NH₄Cl', 'NH4Cl Zn', {
          wants: ['no2'],
          none: 'Neutral reduction (Zn + NH₄Cl) stops halfway at N-arylhydroxylamine.',
          rules: {
            nb: 'Neutral reduction (4e⁻, 4H⁺): stops at N-phenylhydroxylamine (PhNHOH), which reduces Tollens’ reagent!'
          }
        }),
            rx('Zn, NaOH', 'HO Zn', {
          wants: ['no2'],
          none: 'Alkaline reduction couples two nitrobenzene molecules via N=N or NH–NH.',
          rules: {
            nb: 'Alkaline reduction with Zn/NaOH couples two molecules to hydrazobenzene (PhNH–NHPh) or azobenzene (Ph–N=N–Ph)!'
          }
        }),
            rx('(NH₄)₂S', 'NH42S', {
          wants: ['no2'],
          none: 'Zinin reduction selectively reduces one nitro group of dinitroarenes to an amino group.',
          rules: {dnb: ar('mnan', 'Sulfide reduces one –NO₂ to –NH₂; the other nitro group remains (Zinin reduction).', () => MC.nitro(MC.MOD.Ph))}
        }),
            rx('MPV reduction', 'AlOiPr3 iPrOH', {
          ok: c => c.T >= 2,
          need: 'heating (acetone is distilled off to drive the equilibrium)',
          wants: ['ket', 'ald'],
          none: 'MPV reduction reduces a ketone or aldehyde to the alcohol using Al(OiPr)₃ and propan-2-ol; only the C=O/alcohol is changed; C=C is untouched.',
          facts: 'only C=O/alcohol is changed; C=C is untouched.',
          rules: {
            ket: ({n}) => ({to: ['ol2', n], pushes: 'The carbonyl O coordinates to Al of Al(OiPr)₃;A hydride moves from the C–H of the isopropoxide to the carbonyl carbon through a six-membered cyclic transition state;Exchange with propan-2-ol releases the alcohol and acetone; removing acetone drives the equilibrium', mech: () => MC.mpv(true, 'CH₃', MC.alk(n - 2))}),
            ald: ({n}) => ({to: ['ol1', n], pushes: 'The carbonyl O coordinates to Al of Al(OiPr)₃;A hydride moves from the C–H of the isopropoxide to the carbonyl carbon through a six-membered cyclic transition state;Exchange with propan-2-ol releases the alcohol and acetone; removing acetone drives the equilibrium', mech: () => MC.mpv(false, MC.alk(n - 1), 'H')})
          }
        }),
            rx('Ethanol, heat', 'EtOH', {
          ok: c => c.T >= 2,
          need: 'warming',
          wants: ['dz'],
          none: 'Ethanol reduces a diazonium salt to benzene on warming; it does not react here.',
          rules: {
            dz: ar('bz', 'On warming, ethanol transfers a hydride (net) to the ring carbon bonded to N₂⁺ (the true path may be a radical chain; the notebook shows the net hydride transfer);N₂ leaves as a very good leaving group;The ring gives benzene and ethanol is oxidised to ethanal. Aryl ethers can form as a minor side product in some conditions (not modelled).', () => MC.dzm('H', 'Ethanol gives up a hydride to the ring carbon as N₂ leaves; ethanol becomes ethanal.'))
          }
        })
          ];
        },
        named: [
          {order: 0, line: "Sabatier–Senderens hydrogenation|H₂, Ni / Pt|ene"},
          {order: 1, line: "Sabatier–Senderens hydrogenation|H₂, Ni / Pt|yne"},
          {order: 2, line: "Lindlar partial hydrogenation|H₂, Lindlar catalyst|yne"},
          {order: 3, line: "Birch alkyne reduction|Na, liq. NH₃|yne2"},
          {order: 7, line: "Clemmensen reduction|Zn–Hg, HCl|ket"},
          {order: 8, line: "Clemmensen reduction|Zn–Hg, HCl|ald"},
          {order: 9, line: "Clemmensen reduction|Zn–Hg, HCl|acp"},
          {order: 66, line: "Rosenmund reduction|H₂, Pd/BaSO₄|acyl"},
          {order: 67, line: "Stephen reduction|SnCl₂, HCl|nit"},
          {order: 68, line: "DIBAL-H partial reduction|DIBAL-H|est"},
          {order: 69, line: "DIBAL-H partial reduction|DIBAL-H|est|4"},
          {order: 120, line: "Diazonium reduction by ethanol|Ethanol, heat|dz"},
          {order: 121, line: "MPV reduction|MPV reduction|ket"},
          {order: 131, line: "Zinin reduction|(NH₄)₂S|dnb"}
        ],
        contrasts: [
          [(o, st) => o.lab === 'LiAlH₄' && st.g === 'est', (o, st) => ({label: 'Try DIBAL-H (stop at aldehyde)', run: () => {st.tray = new Set(['DIBAL']);}})]
        ],
        selfMult: {},
        selfRule: (o, st) => o.lab === 'Zn, NaOH'
      };
    });
