    PackRegistry.register('oxidations-additions', ({MG, T}) => {
      const {F, key, mol, join, compile, advanceOne, seq, mk, clone, as, ph} = MG;
      const {
        CORE, MOD, R4, alk, alkEnd, alkSubs, ring, kek, phenol, RING,
        sn2, e2, e2dibr, e2vinyl, sn1, e1, dehyd1, dehyd2, alkene, carbonyl,
        wheland, whelandDir, dzm, across, swap, attack, ox, ozo,
        nitrate, nitrotol, nitro, clemmensen, radicalSite, radicalAlkane,
        hydrideTransfer, epoxideOpen, znDehal, fromSpec
      } = T;

      const synDiolLegacy = (M = 'Mn') => compile(
        mol(`C1 C -.7 0 0 2 _ CH₂,C2 C .7 0 0 2 _ CH₂,O1 O -.9 1.6 0 0 2,M ${M} 0 2.5 0 0 0,O2 O .9 1.6 0 0 2,O3 O 0 3.7 0 0 2,Hw1 H -1.9 2.2 0 0 0,Hw2 H 1.9 2.2 0 0 0`, 'C1-C2 2,M-O1 2,M-O2 2,M-O3 2'),
        [['[3+2] Syn cycloaddition', 40, 80, [['C1-C2', 'O1', 'C1'], ['M-O1', 'M'], ['M-O2', 'C2', 'O2']], 'Both oxygens add to the same face of C=C, forming a 5-membered cyclic ester.'],
        ['Ester bonds hydrolysed', 35, 65, [['M-O1', 'O1'], ['M-O2', 'O2']], 'Metal–oxygen bonds cleave in water.'],
        ['syn-1,2-Diol', 10, 40, [['O1', 'Hw1'], ['O2', 'Hw2']], 'Both OH groups end up cis/syn on the same face.']],
        new Set(['C1', 'C2']), `Alkene + ${M === 'Mn' ? 'cold dil. KMnO₄' : 'OsO₄'}.`, 'Syn-dihydroxylation via cyclic ester.', 40);

      const cuDehydro = () => mk('Catalytic dehydrogenation on Cu at 573 K.',
        'C C -.6 0,R R -1.8 -.6,H H -.6 -1.3,O O .7 0,Ho H .7 1.3,S Cu 0 -2.4', 'C-R 1,C-H 1,C-O 1,O-Ho 1', [
        ['Alcohol on Cu (573 K)', 35, '', '', '', 'C-H>C-O,O-Ho>H', 'Adsorbed alcohol loses H₂ across C–H and O–H on hot copper.'],
        ['TS ‡', 95, 'H -.1 -1.5,Ho .4 1.6', 'C-H .5,O-Ho .5,C-O 1.5', '', '', 'π bond forms as H–H forms.'],
        ['Carbonyl + H₂↑', 10, 'H -.3 -1.8,Ho .4 -1.8', 'C-H 0,O-Ho 0,C-O 2,H-Ho 1', '', '', 'H₂ gas escapes, driving dehydrogenation.']
      ]);

      const phenolQuinone = () => mk('Oxidation of phenol to 1,4-benzoquinone.',
        'a C 1.1 0,b C .55 .95,c C -.55 .95,d C -1.1 0,e C -.55 -.95,f C .55 -.95,G O -2.2 0,H O 2.2 0,M CrO₃ 3.2 -1.2', 'a-b 2,b-c 1,c-d 2,d-e 1,e-f 2,f-a 1,d-G 1', [
        ['Phenol + Dichromate', 35, '', '', '', 'd-G>G,a-b>M', 'Chromate oxidises the aromatic ring at para position.'],
        ['Quinonoid intermediate', 80, 'H 1.9 0', 'a-H 1,a-b 1,b-c 2,c-d 1,d-G 2,e-f 2,f-a 1', 'd +', '', 'Further oxidation eliminates Cr(IV) to form second C=O.'],
        ['1,4-Benzoquinone', 10, 'H 2.1 0,M 3.6 -2', 'a-H 2,b-c 2,e-f 2,d-G 2,a-b 1,c-d 1,d-e 1,f-a 1', '', '', 'Conjugated diketone (yellow crystals).']
      ]);

      function kmno4() {
        const g = mol('Me C -1.8 0 0 3 _ CH₃,C1 C -.5 0 0 0,Hc H -.7 1.1 .5,O1 O .6 -.7 0,Ow O 2.2 1.4 0 0 2,Hw1 H 2.8 2.1 0,Hw2 H 1.5 2.2 0,Mn Mn 3.6 -1.2 0,Om1 O 3.4 -2.6 0,Om2 O 4.9 -.6 .4,Om3 O 4.2 -1.6 -1.1,Om4 O 2.5 -.2 .6 0 3,Ob O -1.4 2.8 0 0 3,Hb H -.9 3.5 0', 'Me-C1 1,C1-Hc 1,C1-O1 2,Ow-Hw1 1,Ow-Hw2 1,Mn-Om1 2,Mn-Om2 2,Mn-Om3 2,Mn-Om4 1,Ob-Hb 1');
        return compile(g, [
          ['Water adds to C=O', 40, 70, [['Ow', 'C1'], ['C1-O1', 'O1']], 'Hydration of C=O.'],
          ['Hydrate', 35, 55, [['O1', 'Hw1'], ['Ow-Hw1', 'Ow']], 'Gem-diol forms.'],
          ['Manganate ester', 45, 75, [['Ow', 'Mn'], ['Mn-Om1', 'Om1']], 'Hydrate O bonds to Mn.'],
          ['Proton shifts', 40, 55, [['Om1', 'Hw2'], ['Ow-Hw2', 'Ow']], 'Proton transfers to Mn–O⁻.'],
          ['C–H cleaved: ethanoic acid', 5, 85, [['Ob', 'Hc'], ['C1-Hc', 'C1-Ow'], ['Ow-Mn', 'Mn']], 'Base removes C–H as C=O forms and Mn(VII) is reduced.']
        ], new Set(['Me']), 'Ethanal, water and permanganate.', 'Hydrate → manganate ester → C–H cleavage.', 40);
      }

      function enol(me) {
        const g = mol(`R C -2.2 0 0 3 _ ${me ? 'CH₃' : 'H'},C1 C -.8 0 0 0,C2 C .5 0 0 1 _ CH,H0 H 1.8 .9 0 0 0,Ow O -1.2 1.8 0 0 2,Hw1 H -.5 2.4 0,Hw2 H -1.9 2.4 0,Ob O 1.7 2.2 0 2 2 H₂O`, 'R-C1 1,C1-C2 3,Ow-Hw1 1,Ow-Hw2 1');
        return compile(g, [
          ['Alkyne protonated (Markovnikov)', 55, 85, [['C1-C2', 'H0', 'C2']], 'Hg²⁺/H⁺ activates C≡C; proton adds to the terminal carbon to leave the stabler cation.'],
          ['Water attacks internal C', 45, 70, [['Ow', 'C1']], 'Water attacks the more substituted carbon.'],
          ['H⁺ lost → Enol', 35, 55, [['Ob', 'Hw1'], ['Ow-Hw1', 'Ow']], 'Neutral enol R–C(OH)=CH₂ forms.'],
          ['Enol C=C protonated', 40, 75, [['C1-C2', 'Hw1', 'C2'], ['Ob-Hw1', 'Ob']], 'Tautomerisation begins: enol C=C takes H⁺ at CH₂.'],
          ['Oxonium', 30, 45, [['Ow', 'C1-Ow']], 'O lone pair forms C=O⁺–H.'],
          ['Carbonyl formed', 10, 50, [['Ob', 'Hw2'], ['Ow-Hw2', 'Ow']], 'Water removes O–H to yield the aldehyde/ketone.']
        ], new Set(['R', 'C1', 'C2']), 'Alkyne, acid (Hg²⁺/H⁺) and water.', 'Kucherov hydration: alkyne → enol → carbonyl.', 45);
      }

      const halohydrin = (R = 'CH₃') => compile(
        mol(`C1 C -0.8 0 0 0 _ C,Ha H -1.5 0.9 0 0 0,Hb H -1.5 -0.9 0 0 0,C2 C 0.6 0 0 0 _ C,Hc H 1.2 0.9 0 0 0,R ${R} 1.4 -0.9 0 0 0,Br1 Br -1.4 2 0 0 3,Br2 Br 0.2 2.8 0 0 3,W1 H -0.9 -2.1 0,W2 H 0.5 -2.1 0,W3 H 1.1 -3.1 0,W4 H -0.3 -3.1 0,O1 O -0.2 -1.6 0 0 2,O2 O 0.4 -2.8 0 0 2`,
          'C1-C2 2,C1-Ha 1,C1-Hb 1,C2-Hc 1,C2-R 1,Br1-Br2 1,O1-W1 1,O1-W2 1,O2-W3 1,O2-W4 1'),
        [['Alkene attacks Br₂ → bromonium ion', 40, 70, [['C1-C2', 'Br1', 'C1'], ['Br1', 'C2'], ['Br1-Br2', 'Br2']], 'π electrons and one Br lone pair form the cyclic bromonium ion; Br⁻ leaves.'],
        ['Neutral water opens bromonium', 35, 65, [['O1', 'C2'], ['C2-Br1', 'Br1']], 'Water attacks the more substituted carbon from the opposite side.'],
        ['Water removes H⁺', 10, 45, [['O2', 'W2'], ['O1-W2', 'O1']], 'Deprotonation gives the bromohydrin and H₃O⁺.']],
        new Set(['C1', 'C2']), 'Alkene, Br₂ and excess water.', 'Halohydrin formation: bromonium ion opened by neutral water (anti, Markovnikov).', 35);

      const hydroboration = (R = 'CH₃') => mk('Hydroboration–oxidation: concerted syn addition of B–H (B to the less hindered carbon), then oxidation of C–B to C–OH with retention.',
        `C1 C -0.8 0 0,C2 C 0.7 0 0,s1 H -1.4 0.9 0,s2 H -1.4 -0.9 0,s3 ${R} 1.4 0.9 0,B BH₂ -0.8 1.7 0,H1 H 0.7 1.7 0,O1 O 2.5 2.3 0 0 3,O2 O 2.9 3.2 0,Ho H 3.6 2.5 0,W O -2.5 2.3 0 0 2,Hw1 H -3.2 2.7 0,Hw2 H -2.1 3.0 0`,
        'C1-C2 2,C1-s1 1,C1-s2 1,C2-s3 1,C1-B 0,C2-H1 0,B-H1 1,O1-O2 1,O2-Ho 1,W-Hw1 1,W-Hw2 1', [
        ['BH₃·THF approaches C=C', 35, '', '', '', 'C1-C2>B,B-H1>C2', 'Borane adds with B on the less substituted carbon and H on the more substituted carbon.'],
        ['Four-membered syn TS ‡', 95, 'B -0.7 1.2,H1 0.7 1.2', 'C1-B .5,C2-H1 .5,B-H1 .5,C1-C2 1.5', '', '', 'B and H add to the same face.'],
        ['Organoborane', 15, 'B -0.8 1.2 0.4,H1 0.8 1.2 0.4', 'C1-B 1,C2-H1 1,B-H1 0,C1-C2 1,H1-C2 1', '', '', 'Anti-Markovnikov organoborane (B at the less hindered carbon).'],
        ['HOO⁻ attacks B', 45, 'O1 -0.8 2.4 0,O2 0.2 2.8 0,Ho 0.7 2.2 0', 'B-O1 1,O1-O2 1,O2-Ho 1', 'O1 −', 'O1>B,B-C1>O1', 'H₂O₂/HO⁻ gives HOO⁻, which attacks boron.'],
        ['1,2-shift with retention → ROH', 10, 'B 1.2 1.4 0,O1 0.2 0.8 0,O2 2.0 2.0 0,Ho 2.5 1.5 0,W -2.2 2.0 0', 'B-C1 0,O1-C1 1,B-O1 0,O2-Ho 1', 'Ho +', 'C1-B>O1,O1-O2>O2', 'The C–B bond migrates to O with retention; hydrolysis frees the anti-Markovnikov alcohol.']
      ]);

      const peracid = (sub = {c1: ['H', 'H'], c2: ['H', 'CH₃']}) => {
        const atoms = ['Ca C -0.9 0 0 0 _ C', 'Cb C 0.9 0 0 0 _ C'];
        const bonds = {'Ca-Cb': 2};
        let k = 0;
        sub.c1.forEach((lab, i) => {const id = 'a' + (++k); atoms.push(`${id} ${lab} -1.8 ${i ? -0.9 : 0.9} 0`); bonds['Ca-' + id] = 1;});
        sub.c2.forEach((lab, i) => {const id = 'b' + (++k); atoms.push(`${id} ${lab} 1.8 ${i ? -0.9 : 0.9} 0`); bonds['Cb-' + id] = 1;});
        atoms.push('C1 C 2.0 2.2 0 0 0 C','O1 O 3.2 2.2 0 0 2','O2 O 1.5 3.3 0 0 2','O3 O 0.6 2.6 0 0 2','Hp H -0.2 3.0 0','Rr CH₃ 2.0 3.7 0');
        Object.assign(bonds, {'C1-O1': 2, 'C1-O2': 1, 'O2-O3': 1, 'O3-Hp': 1, 'C1-Rr': 1});
        return compile(mol(atoms.join(','), Object.entries(bonds).map(([a, b]) => a + ' ' + b).join(',')),
          [['Concerted oxygen transfer (Prilezhaev)', 20, 70, [['Ca-Cb', 'O3', 'Ca'], ['C1-O1', 'O1'], ['O1', 'Hp'], ['O3-Hp', 'O3'], ['O3-O2', 'O2'], ['O2', 'C1-O2'], ['O3', 'Cb']], 'One oxygen transfers from the peracid to the alkene; the peracid becomes a carboxylic acid.']],
          new Set(['Ca', 'Cb']), 'Alkene and a peracid (RCO₃H).', 'Prilezhaev epoxidation: concerted syn oxygen transfer.', 35);
      };

      const synDiol = (M = 'Mn', g = 'ene', n = 2) => {
        const sub = alkSubs(g, n);
        const atoms = [`C1 C -0.8 0 0`,`C2 C 0.8 0 0`];
        let idx = 0;
        const bonds = {'C1-C2': 2};
        sub.c1.forEach((lab, i) => {const id = 's' + (++idx); atoms.push(`${id} ${lab} -1.5 ${i ? -0.9 : 0.9} 0`); bonds['C1-' + id] = 1;});
        sub.c2.forEach((lab, i) => {const id = 's' + (++idx); atoms.push(`${id} ${lab} 1.5 ${i ? -0.9 : 0.9} 0`); bonds['C2-' + id] = 1;});
        if (M === 'Os') {
          atoms.push('M Os 0 2.4 0 0 0 Os','Oa O -1.0 1.7 0 0 2','Ob O 1.0 1.7 0 0 2','Oc O 0 3.5 0 0 2','Od O 0.9 2.9 0 0 2','W1 O -2.3 1.8 0 0 2','Hw1 H -2.9 2.3 0','Hw2 H -1.9 2.5 0','W2 O 2.3 1.8 0 0 2','Hw3 H 2.9 2.3 0','Hw4 H 1.9 2.5 0');
        } else {
          atoms.push('M Mn 0 2.4 0 0 0 Mn','Oa O -1.0 1.7 0 0 2','Ob O 1.0 1.7 0 0 2','Oc O 0 3.5 0 0 2','Od O 0.9 2.9 0 0 3','W1 O -2.3 1.8 0 0 2','Hw1 H -2.9 2.3 0','Hw2 H -1.9 2.5 0','W2 O 2.3 1.8 0 0 2','Hw3 H 2.9 2.3 0','Hw4 H 1.9 2.5 0');
        }
        Object.assign(bonds, {'M-Oa': 2, 'M-Ob': 2, 'M-Oc': 2, 'M-Od': 2, 'W1-Hw1': 1, 'W1-Hw2': 1, 'W2-Hw3': 1, 'W2-Hw4': 1});
        const bstr = o => Object.entries(o).map(([a, b]) => a + ' ' + b).join(',');
        return mk(M === 'Os' ? 'OsO₄ syn-dihydroxylation: [3+2] cycloaddition forms a cyclic osmate(VI) ester, hydrolysis (water, not H₂O₂) gives the cis-diol, and H₂O₂ re-oxidises Os(VI) to OsO₄ (catalytic).' : 'Baeyer test: cold dilute KMnO₄ forms a cyclic manganate(V) ester; hydrolysis gives the cis-diol and brown MnO₂.',
          atoms.join(','), bstr(bonds), [
          ['Alkene + oxidant', 35, '', '', '', 'C1-C2>Oa,M-Oa>Oa,M-Ob>Ob', 'The alkene approaches the metal–oxygen bond.'],
          ['[3+2] Cyclic ester TS ‡', 90, 'Oa -0.7 1.0 0,Ob 0.7 1.0 0', 'C1-C2 1,M-Oa 1,M-Ob 1,C1-Oa 1,C2-Ob 1', '', '', 'Both oxygens add to the same face.'],
          ['Cyclic ester', 45, 'M 0 2.7 0,Oc 0.8 3.7 0,Od -0.6 3.2 0', 'C1-C2 1,M-Oa 1,M-Ob 1,C1-Oa 1,C2-Ob 1,M-Oc 2,M-Od 2', '', '', 'Five-membered cyclic ester on the metal.'],
          ['Hydrolysis releases cis-diol', 10, 'Oa -1.2 1.4 0,Ob 1.2 1.4 0,M 0 3.6 0,W1 -2.7 2.3 0,W2 2.7 2.3 0', 'M-Oa 0,M-Ob 0,C1-Oa 1,C2-Ob 1,Oa-Hw1 1,Ob-Hw3 1', '', 'W1>Oa,W2>Ob,M-Oa>Oa,M-Ob>Ob', 'Water hydrolyses the ester; both OH groups end up cis. H₂O₂ re-oxidises Os(VI) to OsO₄.']
        ]);
      };

      const ozonolysis = (R = 'R', other = 'H') => mk('Reductive ozonolysis: O₃ adds 1,3-dipolar to C=C (molozonide), rearranges to the 1,2,4-trioxolane (ozonide), then Zn/H₂O cleaves it to two carbonyls.',
        `a C -0.7 -0.5 0,b C 0.7 -0.5 0,R ${R} -1.8 -1.1 0,T ${other} 1.8 -1.1 0,p O -1.4 1.2 0,q O 0 2.0 0,s O 1.4 1.2 0,Zn Zn 0 -2.7 0,W O 2.6 -2.2 0 0 2,Hw1 H 3.2 -2.7 0,Hw2 H 2.2 -2.8 0`,
        'a-b 2,a-R 1,b-T 1,p-q 1,q-s 1,Zn-W 0,W-Hw1 1,W-Hw2 1', [
        ['O₃ + alkene', 35, '', '', 'q +,s −', 'a-b>s,q-s>s,p-q>q', 'O₃ is drawn as the 1,3-dipole O=O⁺–O⁻.'],
        ['Molozonide (1,2,3-trioxolane)', 65, 'p -0.8 0.7 0,s 0.8 0.7 0,q 0 1.2 0', 'a-b 1,a-p 1,b-s 1,p-q 1,q-s 1', '', 'a-b>p', 'Five-membered peroxide ring forms.'],
        ['Carbonyl + carbonyl oxide', 85, 'a -1.2 -0.5 0,b 1.2 -0.5 0,p -1.3 0.8 0,q 0 1.5 0,s 1.3 0.8 0', 'a-b 0,a-p 2,b-s 1,p-q 1,q-s 1', '', '', 'The ring opens to a carbonyl and a carbonyl oxide.'],
        ['Ozonide (1,2,4-trioxolane)', 55, 'a -0.9 -0.4 0,b 0.9 -0.4 0,p -0.9 0.8 0,q 0 1.5 0,s 0.9 0.8 0', 'a-b 0,a-p 1,b-s 1,a-q 1,b-q 1,p-q 1,q-s 1', '', 'Zn>q,q-a>a,q-b>b,p-q>p,q-s>s', 'Recombination gives the ozonide; Zn/H₂O then cleaves both O–O and O–C bonds.'],
        ['Zn reduces ozonide → carbonyls', 20, 'Zn 0 2.4 0,W 1.1 3.0 0,q -1.1 3.0 0,Hw1 -1.7 3.5 0,Hw2 1.7 3.4 0,p -1.5 1.0 0,s 1.5 1.0 0', 'a-p 2,b-s 2,p-q 0,q-s 0,a-q 0,b-q 0,Zn-q 1,Zn-W 1,W-Hw1 0,q-Hw1 1', '', '', 'Zn/H₂O cleaves both O–O and O–C bonds; Zn becomes Zn(OH)₂ (acid work-up gives the carbonyls).'],
        ['Two carbonyl products + Zn(OH)₂', 5, '', 'p-q 0,q-s 0,a-q 0,b-q 0', '', '', `a=O gives ${R}–CHO; b=O gives ${other}–CHO (the other fragment). Work-up: Zn(OH)₂ + carbonyls.`]
      ]);

      const kharasch = (R = 'CH₃') => mk('Kharasch peroxide effect: peroxide homolysis gives R–O•, which takes H from HBr to make Br•; Br• adds anti-Markovnikov to the terminal CH₂, and the carbon radical takes H from a second HBr.',
        `C1 CH₂ -.1 0,C2 C 1 0,R1 ${R} 1 1.25,Hc H 1 -1.08,H1 H -3.15 -.15,Br1 Br -4.15 -.15,H2 H 3.4 0,Br2 Br 4.4 0,Ra R -3.38 3.35,O1 O -3.05 2.1,O2 O -1.7 2.1,Rb R -1.37 3.35`,
        'Ra-O1 1,O1-O2 1,O2-Rb 1,C1-C2 2,C2-R1 1,C2-Hc 1,H1-Br1 1,H2-Br2 1', [
        ['Alkene + R–O–O–R + 2 HBr', 40, '', '', '', [['O1-O2>O1,O1-O2>O2'], {head: 'half'}], 'The bent R–O–O–R peroxide, alkene and two HBr molecules; heat or light weakens the O–O bond.'],
        ['O–O bond weakens', 85, 'Ra -3.42 3.17,O1 -3.12 1.95,O2 -1.48 2.25,Rb -1.15 3.47', 'O1-O2 .5', '', '', 'The bent O–O bond stretches as homolytic cleavage begins.'],
        ['Two alkoxy radicals R–O•', 55, 'Ra -3.35 2.6,O1 -3 1.4,O2 -1.25 2.45,Rb -.1 3.1', 'O1-O2 0', 'O1 •,O2 •', [['O1>H1,H1-Br1>Br1'], {head: 'half'}], 'One R–O• abstracts H from HBr; the second R–O• is a spectator.'],
        ['ROH + Br•', 45, 'H1 -3 .4,Br1 -4.15 -.85,O2 -1.05 2.65,Rb .1 3.3', 'H1-Br1 0,O1-H1 1', 'O2 •,Br1 •', [['Br1>C1,C1-C2>C2'], {head: 'half'}], 'Homolytic H abstraction gives R–O–H + Br•. Br• adds to the terminal CH₂.'],
        ['TS ‡ — Br• adds to terminal CH₂', 75, 'Br1 -1.05 0', 'C1-Br1 .5,C1-C2 1.5', 'O2 •', '', 'The C–Br bond forms as the C=C π bond weakens; radical character shifts to C2.'],
        ['Carbon radical beside R', 40, 'Br1 -1.43 0,H2 2.35 0,Br2 3.35 0', 'C1-Br1 1,C1-C2 1', 'O2 •,C2 •', [['C2>H2,H2-Br2>Br2'], {head: 'half'}], 'The carbon radical takes H from the second HBr; Br• is regenerated.'],
        ['Anti-Markovnikov product + Br•', 10, 'H2 2.08 0,Br2 3.9 -.65', 'C2-H2 1,H2-Br2 0', 'O2 •,Br2 •', '', 'Br is on the terminal CH₂ and H is on the substituted C beside R — anti-Markovnikov.']
      ]);

      const haloform = (X = 'I', R = 'CH₃') => mk(`Haloform reaction (X = ${X}): base removes an α-H, the methyl ketone is exhaustively halogenated to CX₃–CO–R, and OH⁻ cleaves the C–C bond to give CHX₃ and RCOO⁻.`,
        `C1 C 0 0,O O 0 1.3,R ${R} -1.2 -.6,Cm C 1.2 -.6,H1 H 1.9 -1.3,H2 H 1.4 .4,H3 H 2.1 -.2,X1 ${X} 1.8 1.1,X2 ${X} 2.9 .6,X3 ${X} 2.8 -.8,B O -3.2 -.2 0 0 3,Hb H -3.2 -1.2,W O 2.8 1.9 0 0 3,Hw H 3.2 2.8`, 
        'C1-O 2,C1-R 1,C1-Cm 1,Cm-H1 1,Cm-H2 1,Cm-H3 1,B-Hb 1,W-Hw 1', [
        ['Ketone + X₂ + OH⁻', 40, '', '', 'B −,W −', 'B>H1,Cm-H1>Cm', 'Base removes one α-H from the methyl group to start enolate formation.'],
        ['Enolate formed', 50, '', 'B-H1 1,Cm-H1 0', 'Cm −', [['Cm>X1,Cm>X2,Cm>X3'], {head: 'half'}], 'The enolate reacts rapidly with three equivalents of X₂.'],
        ['Trihalomethyl ketone CX₃–CO–R', 55, '', 'Cm-H2 0,Cm-H3 0,Cm-X1 1,Cm-X2 1,Cm-X3 1', '', 'W>C1,C1-O>O', 'All three α-H atoms are replaced; OH⁻ then attacks the carbonyl carbon.'],
        ['Tetrahedral intermediate', 45, '', 'C1-O 1,C1-W 1', 'O −', 'O>C1-O,C1-Cm>Cm', 'The C=O π pair moves onto oxygen; the CX₃ group is poised to leave.'],
        ['C–CX₃ bond breaks', 35, '', 'C1-Cm 0,C1-O 2', 'Cm −', 'Cm>Hw,W-Hw>W', 'CX₃⁻ leaves as the carboxyl C=O reforms; the carbanion takes H⁺ from –OH.'],
        [`CHX₃ precipitate + RCOO⁻`, 5, '', 'Cm-Hw 1,W-Hw 0', 'W −', '', `CH${X}₃ is the haloform (${X === 'I' ? 'yellow iodoform' : 'pale bromoform'}).`]
      ]);

      const oppenauer = (R2 = 'Et') => hydrideTransfer('opp', 'CH₃', R2);

      const alkylHydrogenSulfate = (R = 'H') => mk('Cold concentrated H₂SO₄ adds H⁺ (Markovnikov) to an alkene; HSO₄⁻ captures the carbocation to give the alkyl hydrogen sulfate.',
        `C1 C -1.2 0,Ha H -1.7 .8,Hb H -1.7 -.8,C2 C 0 0,Hc H .5 1.0,R ${R} 1.1 0,S S .7 2.4,O1 O .7 1.5,O2 O .0 2.5,O3 O 1.4 2.5,Hp H -.1 1.1`, 
        'C1-C2 2,C1-Ha 1,C1-Hb 1,C2-Hc 1,C2-R 1,S-O1 1,S-O2 2,S-O3 2,O1-Hp 1', [
        ['Alkene + cold conc. H₂SO₄', 40, '', '', '', 'C1-C2>Hp,O1-Hp>O1', 'The π bond takes H⁺ from H₂SO₄; H adds to the less substituted carbon.'],
        ['Carbocation + HSO₄⁻', 65, 'Hp -1.8 0', 'C1-C2 1,C1-Hp 1,O1-Hp 0', 'C2 +,O1 −', 'O1>C2', 'HSO₄⁻ attacks the more stable carbocation.'],
        ['Alkyl hydrogen sulfate', 10, '', 'C2-O1 1', '', '', 'Markovnikov product; warming with water hydrolyses it to the alcohol.']
      ]);

      const router = (lab, g, n) => {
        const R = R4(n - 1), R2 = R4(n - 2);
        if (lab === 'NBS, light') return g === 'ene' || g === 'ene2' || g === 'ene3' ? radicalSite(['CH=CH₂', 'H', 'H'], 'Br') : radicalAlkane('Ph', 'Br');
        if (lab === 'BH₃·THF, then H₂O₂ / HO⁻' && (g === 'yne' || g === 'yne2')) return hydroboration(g === 'yne2' ? 'CH₃' : R2);
        if (lab === 'm-CPBA') return peracid(alkSubs(g, n));
        if ((lab === 'OsO₄, H₂O₂' || lab === 'cold dil. KMnO₄ alone') && ['ene', 'ene2', 'ene3', 'cycene'].includes(g)) return synDiol(lab[0] === 'O' ? 'Os' : 'Mn', g, n);
        if (lab === 'O₃, then Zn/H₂O') return ozonolysis(R2, g === 'ene2' ? 'CH₃' : 'H');
        if (lab === 'H₃O⁺, HgSO₄') return enol(true);
        if (lab === 'K₂Cr₂O₇, H₂SO₄') return g === 'poh' ? phenolQuinone() : ox(R, 'CrO₃');
        if (lab === 'Cu, 573 K') return g === 'ol3' ? dehyd2({e: ['CH₃', 'CH₃', 'H', 'CH₃']}) : cuDehydro();
        if (lab === 'Fehling’s solution') return ox(R, 'Cu²⁺');
        if (lab === 'O₂ (combustion / catalytic)' && g === 'ene') return across('C', 'C', 'O', 'O', 2, 'Catalytic epoxidation of ethene on Ag at 573 K.', 'Oxygen transfers across C=C.');
        return null;
      };

      return {
        mechs: {cuDehydro, phenolQuinone, kmno4, enol, halohydrin, hydroboration, peracid, synDiol, ozonolysis, kharasch, haloform, oppenauer, alkylHydrogenSulfate},
        router,
        recipes: ({ST, C, COMPOUNDS, compoundName, VIS, MC, R4, heat, to, sec, ar, each, mix, split2, kSort, rx, ADD_SYN, WATER_MG, EAS, MIX_OP, META_DEACT, NO_FC, GRIG_ADD, grigQuenchRule, mechSN2, mechE2, mechH2, mechHydration}) => {
          return [
            rx('Br₂, light', 'Br2', {
          ok: c => c.l, need: 'UV light (hν) to homolyse Br–Br into Br• radicals',
          wants: ['alkane', 'benz', 'ene'],
          none: 'Requires an alkane C–H or benzylic/allylic C–H. Without light, alkenes react ionically.',
          rules: {
            ane: sec('br1', 'br2', 'hν splits Br₂ into Br•;Br• abstracts the most substituted H (selective; textbooks differ on the 2-/3-bromo mixture);Alkyl radical takes Br from Br₂', ({n}) => MC.radicalAlkane(R4(n - 2), 'Br')),
            ene: ({n}) => n < 3 ? 'Ethene has no allylic C–H.' : {to: ['allylbr', n], pushes: 'At UV light, Br• abstracts allylic H → Allyl bromide!', mech: () => MC.radicalSite(['CH=CH₂', 'H', 'H'], 'Br')},
            ane3: to('br3', 'hν splits Br₂ into Br•;Br• abstracts the weakest (3°) C–H very selectively;The 3° radical takes Br from Br₂', ({n}) => MC.radicalSite(['CH₃', 'CH₃', n >= 5 ? R4(n - 4) : 'CH₃'], 'Br')),
            cyc: to('cbr', 'Br• abstracts a ring H;Cycloalkyl radical abstracts Br from Br₂ to give bromocycloalkane', () => MC.radicalAlkane('R', 'Br')),
            tol: ar('pbenzbr', 'hν splits Br₂ into Br•;Selectively abstracts benzylic H → Benzyl bromide!', () => MC.radicalAlkane('Ph', 'Br')),
            ebz: 'Selective benzylic bromination occurs exclusively at the α-carbon (PhCH(Br)CH₃) via the resonance-stabilised benzylic radical.'
          }
        }),
            rx('Cl₂, light', 'Cl2', {
          ok: c => c.l, need: 'UV light (hν) to initiate radical chlorination',
          wants: ['alkane', 'benz'],
          none: 'Free-radical chlorination requires sp³ C–H or benzylic C–H bonds.',
          rules: {
            ane: ({n}) => ({
              ...(n < 3 ? {to: ['cl1', n]}
                : {outLabel: n < 5 ? `1-chloro${ST[n]}ane + 2-chloro${ST[n]}ane (mixture)` : `Isomeric monochloro${ST[n]}anes (1-, 2-, 3-chloro…; mixture)`}),
              pushes: 'hν splits Cl₂ into Cl•;Cl• abstracts H rapidly and is NOT selective (1° and 2° H both react), so a mixture forms;Alkyl radical abstracts Cl from Cl₂',
              mech: () => MC.radicalAlkane(R4(n - 2), 'Cl')
            }),
            tol: ar('pbenzcl', 'Successive chlorination at the benzylic CH₃ gives benzyl chloride → benzal chloride → benzotrichloride.', () => MC.radicalSite(['Ph', 'H', 'H'], 'Cl'))
          }
        }),
            rx('NBS, light', 'NBS', {
          ok: c => c.l || c.T >= 2, need: 'light or heat (peroxide initiator) to maintain low Br₂ concentration',
          wants: ['ene', 'benz'],
          none: 'NBS selectively brominates allylic (next to C=C) or benzylic positions without adding across the double bond.',
          rules: {
            ene: ({n}) => n < 3 ? 'Ethene has no allylic C–H.' : {to: ['allylbr', n], pushes: 'Low [Br₂] avoids ionic addition;Br• abstracts an allylic H giving a resonance-stabilised radical;Captures Br to give 3-bromoalkene (Wohl–Ziegler)'},
            ene2: ({n}) => ({to: ['allylbr', n], pushes: 'Allylic H abstraction yields allylic bromide via resonance-stabilised radical'}),
            tol: ar('pbenzbr', 'Benzylic bromination gives Benzyl bromide cleanly!', () => MC.radicalAlkane('Ph', 'Br'))
          }
        }),
            rx('Br₂, water', 'Br2', {
          ok: c => c.s === 'w', need: 'water as solvent/nucleophile',
          wants: ['pi', 'poh', 'an'],
          none: 'Requires an alkene (halohydrin formation) or strongly activated phenol/aniline.',
          rules: {
            ene: to('bhdrn', 'π bond forms bromonium ion;Water (in excess) opens it at the more substituted carbon (Markovnikov, anti);H⁺ is lost to give the bromohydrin', ({n}) => MC.halohydrin(R4(n - 2)), 0, VIS.decol),
            ene2: to('bhdrn2', 'Bromonium ion opened anti by H₂O to give the bromohydrin', ({n}) => MC.halohydrin(R4(n - 3)), 0, VIS.decol),
            poh: ar('tbp', 'Water ionises phenol to phenoxide;2, 4, and 6 positions react rapidly with no catalyst to precipitate white 2,4,6-tribromophenol', null, VIS.whitePpt),
            an: {note: 'Aniline is so strongly activating that Br₂ water precipitates white 2,4,6-tribromoaniline immediately.', vis: VIS.whitePpt}
          }
        }),
            rx('Br₂ / no water', 'Br2', {
          ok: c => !c.l, need: 'the dark (with light, radical substitution competes)',
          wants: ['pi', 'poh', 'ar'],
          none: 'No electron-rich π bond to attack Br₂. Aromatic rings need a Lewis acid catalyst (FeBr₃); alkanes need light.',
          tagRules: {poh: {outLabel: '4-Bromophenol (major) + 2-bromophenol', pushes: '–OH strongly activates the ring so no FeBr₃ is needed; in a non-aqueous solvent at low temperature Br₂ monobrominates mainly para', mech: () => MC.whelandDir('OH', 'Br', 'para', 'Phenoxide activates o/p; para monobromination is major.'), vis: VIS.decol}, anis: {outLabel: '4-Bromoanisole', pushes: '–OCH₃ activates the ring; Br₂ in ethanoic acid (no FeBr₃) monobrominates mainly para', mech: () => MC.whelandDir('OCH₃', 'Br', 'para', '–OCH₃ directs para bromination without a Lewis acid.'), vis: VIS.decol}},
          rules: {
            an: {outLabel: '2,4,6-Tribromoaniline', pushes: '–NH₂ strongly activates the ring, so no FeBr₃ is needed; Br₂ gives 2,4,6-tribromoaniline', vis: VIS.whitePpt},
            ene: to('dibr', 'π bond attacks Br₂;Cyclic bromonium ion forms;Br⁻ opens it anti', ({n}) => MC.alkene({r: [R4(n - 2), 'H']}, 'br2'), 0, VIS.decol),
            ene2: {note: 'Anti addition gives the 2,3-dibromide (meso from trans-2-alkene, racemic from cis).', vis: VIS.decol},
            ene3: {note: 'Anti addition gives 2,3-dibromo-2-methylalkane.', vis: VIS.decol},
            cycene: {note: 'Anti addition gives trans-1,2-dibromocycloalkane.', vis: VIS.decol},
            yne: {note: 'Adds 1 eq Br₂ to trans-1,2-dibromoalkene, then 2nd eq to tetrabromoalkane.', vis: VIS.decol},
            yne2: {note: 'Adds Br₂ across the triple bond (anti first).', vis: VIS.decol},
            bz: {note: 'No reaction: benzene’s aromatic π system is too stable to polarise Br₂ without FeBr₃ (does not decolourise Br₂ water).', vis: VIS.bromine}
          }
        }),
            rx('Cl₂ / no light', 'Cl2', {
          ok: c => !c.l, need: 'the dark',
          wants: ['pi'],
          none: 'Requires an alkene or alkyne π bond (aromatics need AlCl₃/FeCl₃).',
          rules: {
            ene: to('dicl', 'π bond attacks Cl₂ via a chloronium ion;Cl⁻ opens it anti to give 1,2-dichloroalkane', ({n}) => MC.alkene({r: [R4(n - 2), 'H']}, 'cl2')),
            yne: 'Adds Cl₂ across C≡C to give di- or tetrachloroalkane.'
          }
        }),
            rx('HBr, peroxide', 'HBr ROOR', {
          wants: ['pi'],
          none: 'The Kharasch peroxide effect works ONLY with HBr on unsymmetrical alkenes/alkynes (not HCl or HI).',
          rules: {
            ene: to('br1', 'Peroxide initiates Br•;Br• adds to terminal CH₂ giving stabler 2° radical;Abstracts H from HBr (anti-Markovnikov)', ({n}) => MC.kharasch(R4(n - 2))),
            ene2: to('br2', 'Br• adds;Radical abstracts H', ({n}) => MC.kharasch(R4(n - 3))),
            ene3: ({n}) => ({
              ...(n === 4 ? {to: ['br1b', 4]} : {outLabel: n === 5 ? '2-Bromo-3-methylbutane' : `3-bromo-2-methyl${ST[n - 1]}ane`}),
              pushes: 'Br• adds to the less substituted alkene carbon to form the more stable 3° radical;The radical abstracts H from HBr (anti-Markovnikov product)',
              mech: () => MC.kharasch('CH₃')
            })
          }
        }),
            rx('BH₃·THF, then H₂O₂ / HO⁻', 'BH3 H2O2 HO', {
          wants: ['pi'],
          none: 'Hydroboration–oxidation requires a C=C or C≡C π bond.',
          rules: {
            ene: to('ol1', 'BH₃ adds syn with B on the terminal carbon;H₂O₂/HO⁻ replaces B with OH (retention) → anti-Markovnikov 1° alcohol', ({n}) => MC.hydroboration(R4(n - 2))),
            ene2: to('ol2', 'Syn hydroboration–oxidation yields 2° alcohol', () => MC.hydroboration('CH₃')),
            ene3: ({n}) => ({
              ...(n === 4 ? {to: ['ol1b', 4]} : {outLabel: `3-methyl${ST[n - 1]}an-2-ol`}),
              pushes: 'BH₃ adds syn: B goes to the less hindered (less substituted) carbon, H to the more substituted one;H₂O₂/HO⁻ replaces C–B with C–OH (retention) → anti-Markovnikov alcohol',
              mech: () => MC.hydroboration('CH₃')
            }),
            yne: to('ald', 'Hydroboration adds B to terminal C;Oxidation gives an enol that tautomerises to an aldehyde (anti-Markovnikov!)'),
            yne2: to('ket', 'Hydroboration–oxidation of internal alkyne gives a ketone.')
          }
        }),
            rx('m-CPBA', 'mCPBA', {
          wants: ['pi', 'ket'],
          none: 'Peracids epoxidise alkenes (Prilezhaev) and oxidise ketones to esters (Baeyer–Villiger).',
          rules: {
            ene: to('epox', 'Concerted butterfly TS delivers one O from the peracid syn across C=C to form an epoxide', ({n}) => MC.peracid({c1: ['H', 'H'], c2: ['H', R4(n - 2)]})),
            ene2: to('epox2', 'Stereospecific syn epoxidation across the 2-alkene', ({n}) => MC.peracid({c1: ['CH₃', 'H'], c2: ['H', R4(n - 3)]})),
            ene3: ({n}) => ({to: ['epox3', Math.max(4, n)], pushes: 'Concerted oxygen transfer across the branched C=C gives the substituted epoxide.'}),
            cycene: to('cepox', 'Forms the cis-fused epoxide (1,2-epoxycycloalkane)'),
            ket: ({n}) => n === 4 ? {to: ['est', 4], pushes: 'Peracid adds to C=O (Criegee intermediate);the ethyl group migrates preferentially over methyl in Baeyer–Villiger oxidation', mech: MC.baeyerVilliger} : {to: ['aest', n], pushes: 'Peracid adds to C=O (Criegee intermediate);the alkyl group migrates to O (Baeyer–Villiger) giving an alkyl ethanoate', mech: MC.baeyerVilliger},
            acp: 'Baeyer–Villiger: phenyl has higher migratory aptitude than methyl → gives phenyl acetate!'
          }
        }),
            rx('OsO₄, H₂O₂', 'OsO4 H2O2', {
          wants: ['pi'],
          none: 'Osmium tetroxide performs syn-dihydroxylation on alkenes.',
          rules: {
            ene: to('diol', 'OsO₄ adds syn to form a cyclic osmate ester;H₂O₂/H₂O hydrolyses it to a syn-1,2-diol'),
            ene2: to('diol2', 'Syn-dihydroxylation gives 2,3-diol'),
            ene3: ({n}) => ({to: ['diol3', Math.max(4, n)], pushes: 'OsO₄ adds syn to the branched alkene; hydrolysis gives the branched 1,2-diol.'}),
            cycene: to('cdiol', 'Gives cis-1,2-cycloalkanediol selectively')
          }
        }),
            rx('cold dil. KMnO₄ alone', 'KMnO4', {
          ok: c => c.T < 2, need: 'cold / room-temperature dilute alkaline conditions',
          wants: ['pi', 'ald'],
          none: 'Cold dilute KMnO₄ (Baeyer’s reagent) syn-dihydroxylates alkenes and oxidises aldehydes.',
          rules: {
            ene: to('diol', 'MnO₄⁻ forms a cyclic manganate(V) ester;Hydrolysis yields a syn-1,2-diol and brown MnO₂ precipitate (Baeyer’s test)', null, 0, VIS.brownPpt),
            ene2: to('diol2', 'Syn-dihydroxylation to 2,3-diol (decolourises purple KMnO₄)', null, 0, VIS.brownPpt),
            cycene: to('cdiol', 'Gives cis-1,2-diol', null, 0, VIS.brownPpt),
            yne: {note: 'Oxidises C≡C to a 1,2-diketone (or cleaved carboxylates).', vis: VIS.brownPpt},
            ald: to('acid', 'Hydrate forms and is oxidised via manganate ester to carboxylic acid', () => MC.kmno4(), 0, VIS.brownPpt)
          }
        }),
            rx('KMnO₄, H⁺, heat', 'KMnO4', {
          ok: heat, need: 'heat',
          wants: ['pi', 'ol1', 'ol2', 'ald', 'benz'],
          none: 'Alkanes, ketones, 3° alcohols, carboxylic acids, and bare benzene resist hot KMnO₄.',
          tagRules: {benzOH: ar('pac', 'The benzylic carbon is oxidised completely to benzoic acid!', MC.benzylicOx, VIS.decol)},
          rules: {
            ol1: ({n}) => n < 2 ? {note: 'Methanol is oxidised all the way to CO₂.', vis: VIS.decol} : {to: ['acid', n], pushes: 'Alcohol → aldehyde → carboxylic acid', mech: () => MC.ox(R4(n - 1), 'MnO₃'), vis: VIS.decol},
            ol2: to('ket', 'Oxidation gives ketone', () => MC.ox('R₂', 'MnO₃'), 0, VIS.decol),
            ol3: 'No α-H on the carbinol carbon: 3° alcohols resist oxidation (unless forced under dehydration conditions).',
            ald: to('acid', 'Oxidised via hydrate manganate ester to carboxylic acid', () => MC.kmno4(), 0, VIS.decol),
            ene: ({n}) => n < 3 ? {note: 'Ethene is oxidised completely to CO₂.', vis: VIS.decol} : {to: ['acid', n - 1], pushes: 'C=C is cleaved;The =CH₂ carbon oxidises to CO₂', mech: () => MC.ozo(R4(n - 2), 'H', 'Hot KMnO₄ oxidative cleavage.'), vis: VIS.decol},
            ene2: ({n}) => ({to: ['acid', n - 2], pushes: 'C=C is cleaved into two carboxylic acids', mech: () => MC.ozo(R4(n - 3), 'CH₃', 'Hot KMnO₄ oxidative cleavage.'), vis: VIS.decol}),
            ene3: {note: 'Terminal/branched =C(CH₃)₂ gives a ketone (acetone) + carboxylic acid / CO₂.', vis: VIS.decol},
            yne: ({n}) => n < 3 ? {note: 'Ethyne oxidises to CO₂.', vis: VIS.decol} : {to: ['acid', n - 1], pushes: 'C≡C is cleaved;Terminal ≡CH leaves as CO₂', mech: () => MC.ozo(R4(n - 2), 'H', 'Alkyne cleavage.'), vis: VIS.decol},
            yne2: {note: 'Internal alkyne cleaves into two carboxylic acids.', vis: VIS.decol},
            tol: ar('pac', 'Benzylic C–H is attacked;Side chain oxidises completely to –COOH', MC.benzylicOx, VIS.decol),
            pbenzbr: ar('pac', 'Benzylic carbon oxidises completely to benzoic acid!', MC.benzylicOx, VIS.decol),
            pbenzol: ar('pac', 'Benzylic carbon oxidises completely to benzoic acid!', MC.benzylicOx, VIS.decol),
            ebz: ar('pac', 'Benzylic C–H is attacked;Entire alkyl chain is cleaved down to –COOH', MC.benzylicOx, VIS.decol),
            cumene: ar('pac', 'Has 1 benzylic H, so it still oxidises cleanly to benzoic acid! (A t-butylbenzene with 0 benzylic H would not.)', MC.benzylicOx, VIS.decol),
            bz: {note: 'Benzene’s aromatic ring survives KMnO₄ untouched.', vis: VIS.purple}
          }
        }),
            rx('O₃, then Zn/H₂O', 'O3 ZnW', {
          wants: ['pi'],
          none: 'Reductive ozonolysis cleaves C=C or C≡C bonds.',
          rules: {
            ene: ({n}) => ({to: ['ald', n - 1], pushes: '1,3-Dipolar cycloaddition forms molozonide → ozonide;Zn/H₂O reduces it cleanly to two aldehydes (other is HCHO)', mech: () => MC.ozonolysis(R4(n - 2), 'H')}),
            ene2: ({n}) => ({to: ['ald', n - 2], pushes: 'C=C is cleaved to two aldehydes (other is CH₃CHO)', mech: () => MC.ozonolysis(R4(n - 3), 'CH₃')}),
            ene3: 'Cleaves C=C to yield acetone + aldehyde.',
            yne: 'Ozonolysis of terminal alkyne gives a carboxylic acid + CO₂/HCOOH (textbooks differ on work-up; check your syllabus).'
          }
        }),
            rx('H₃O⁺, HgSO₄', 'H3O HgSO4', {
          ok: heat, need: 'warm dilute H₂SO₄ + Hg²⁺',
          wants: ['yne'],
          none: 'Kucherov hydration requires an alkyne.',
          rules: {
            yne: ({n}) => n === 2
              ? {to: ['ald', 2], pushes: 'Hg²⁺ activates C≡C;Water attacks;Hg replaced by H gives vinyl alcohol which tautomerises to ethanal', mech: () => MC.enol(false)}
              : {to: ['ket', n], pushes: 'Water attacks internal carbon (Markovnikov);Enol tautomerises to methyl ketone', mech: () => MC.enol(true)},
            yne2: to('ket', 'Hydration + tautomerism yields ketone')
          }
        }),
            rx('PCC', 'PCC', {
          wants: ['ol1', 'ol2', 'pbenzol'],
          none: 'PCC oxidises 1° alcohols to aldehydes (stops before acid) and 2° alcohols to ketones; 3° alcohols have no α-H.',
          rules: {
            ol1: to('ald', 'O bonds to Cr(VI);C–H breaks cleanly to C=O without over-oxidation', ({n}) => MC.ox(R4(n - 1), 'CrO₂Cl')),
            pbenzol: ar('bald', 'Benzyl alcohol oxidises cleanly to Benzaldehyde!', () => MC.ox('Ph', 'CrO₂Cl')),
            ol2: to('ket', 'O bonds to Cr(VI);C–H breaks to ketone', () => MC.ox('R₂', 'CrO₂Cl')),
            ol3: 'No α-H on the carbinol carbon: PCC does not react with 3° alcohols.'
          }
        }),
            rx('K₂Cr₂O₇, H₂SO₄', 'K2Cr2O7 H2SO4', {
          wants: ['ol1', 'ol2', 'ald', 'poh'],
          none: 'Jones/dichromate reagent oxidises 1° alcohols to acids, 2° alcohols to ketones, and phenols to quinones.',
          tagRules: {benzOH: ar('pac', 'Benzylic alcohol is oxidised past the aldehyde to benzoic acid!', () => MC.ox('Ph', 'CrO₃'), VIS.decol)},
          rules: {
            ol1: to('acid', '1° alcohol oxidises to aldehyde and onward to carboxylic acid', ({n}) => MC.ox(R4(n - 1), 'CrO₃'), 0, VIS.crGreen),
            ol1b: ({n}) => ({outLabel: '2-methyl' + ST[n - 1] + 'anoic acid', pushes: '1° alcohol oxidises to aldehyde and onward to carboxylic acid; the branch at C2 stays in place', vis: VIS.crGreen}),
            aminoal: {note: 'Dichromate oxidation of this amino alcohol is not modelled yet; see deferred.md.', vis: VIS.crOrange},
            ol2: to('ket', '2° alcohol oxidises to ketone', () => MC.ox('R₂', 'CrO₃'), 0, VIS.crGreen),
            ol3: {note: '3° alcohols resist dichromate oxidation.', vis: VIS.crOrange},
            ald: to('acid', 'Aldehyde oxidises to carboxylic acid', null, 0, VIS.crGreen),
            poh: ar('quin', 'Chromic acid oxidises phenol via radical/ester path to conjugated 1,4-benzoquinone!', null, VIS.crGreen)
          }
        }),
            rx('Cu, 573 K', 'Cu573', {
          ok: c => c.T >= 4, need: 'very hot conditions',
          wants: ['ol'],
          none: 'Heated copper distinguishes 1°, 2°, and 3° alcohols by dehydrogenation vs dehydration.',
          rules: {
            ol1: to('ald', 'Catalytic dehydrogenation (loss of H₂) yields aldehyde'),
            ol2: to('ket', 'Catalytic dehydrogenation (loss of H₂) yields ketone'),
            ol3: to('ene3', 'No α-H to dehydrogenate, so 3° alcohols undergo dehydration instead to give the branched alkene!')
          }
        }),
            rx('I₂, NaOH', 'I2 HO', {
          ok: c => c.T < 3, need: 'moderate temperature',
          wants: ['ald', 'ket', 'ol1', 'ol2'],
          none: 'Iodoform test requires CH₃–C(=O)– or CH₃–CH(OH)–.',
          rules: {
            ald: ({n}) => n === 2 ? {outLabel: 'Iodoform (CHI₃) + sodium formate', pushes: 'Positive Iodoform test! Yellow CHI₃ precipitate + HCOO⁻Na⁺.', mech: () => MC.haloform('I', 'H'), vis: VIS.yellowPpt} : {note: 'Negative: no CH₃–C=O group.', vis: VIS.decol},
            ket: ({n}) => ({outLabel: `Iodoform (CHI₃) + sodium ${ST[n - 1]}anoate`, pushes: 'Positive Iodoform test for methyl ketones! Yellow CHI₃ precipitate + RCOO⁻Na⁺.', mech: () => MC.haloform('I', MC.alk(n - 2)), vis: VIS.yellowPpt}),
            acp: {outLabel: 'Iodoform (CHI₃) + sodium benzoate', pushes: 'Positive Iodoform test! Yellow CHI₃ + sodium benzoate.', mech: () => MC.haloform('I', 'Ph'), vis: VIS.yellowPpt},
            chone: {note: 'Negative iodoform test: cyclohexanone has no CH₃–C(=O) unit.', vis: VIS.decol},
            pinacolone: {outLabel: 'Iodoform (CHI₃) + sodium 2,2-dimethylpropanoate', pushes: 'Positive Iodoform test! The CH₃–CO unit is cleaved from pinacolone.', mech: () => MC.haloform('I', 'tBu'), vis: VIS.yellowPpt},
            hap: {outLabel: 'Iodoform (CHI₃) + sodium 4-hydroxybenzoate', pushes: 'Positive Iodoform test! The CH₃–CO unit is cleaved from p-hydroxyacetophenone.', mech: () => MC.haloform('I', 'ArOH'), vis: VIS.yellowPpt},
            ohap: {outLabel: 'Iodoform (CHI₃) + sodium 2-hydroxybenzoate', pushes: 'Positive Iodoform test! The CH₃–CO unit is cleaved from o-hydroxyacetophenone.', mech: () => MC.haloform('I', 'ArOH'), vis: VIS.yellowPpt},
            ol1: ({n}) => n === 2 ? {outLabel: 'Iodoform (CHI₃) + sodium formate', pushes: 'Ethanol is oxidised in situ to ethanal → Positive Iodoform test (yellow CHI₃)!', mech: () => MC.haloform('I', 'H'), vis: VIS.yellowPpt} : {note: 'Negative: 1° alcohols other than ethanol lack CH₃CH(OH)–.', vis: VIS.decol},
            ol2: ({n}) => ({outLabel: `Iodoform (CHI₃) + sodium ${ST[n - 1]}anoate`, pushes: 'Positive Iodoform test! 2-Alkanols have CH₃CH(OH)– → yellow CHI₃.', mech: () => MC.haloform('I', MC.alk(n - 2)), vis: VIS.yellowPpt})
          }
        }),
            rx('Tollens reagent', 'Tollens', {
          wants: ['ald', 'termYne'],
          none: 'Tollens’ reagent ([Ag(NH₃)₂]⁺) oxidises aldehydes to carboxylates (silver mirror); ketones do NOT react.',
          rules: {
            ald: to('acid', 'Aldehyde is oxidised to carboxylate while Ag⁺ reduces to metallic Ag (silver mirror)', () => MC.ox('R', 'Ag⁺'), 0, VIS.silverMir),
            bald: ar('pac', 'Aromatic aldehydes also give a positive silver mirror with Tollens’ reagent!', null, VIS.silverMir),
            ket: {note: 'Negative! Ketones lack an aldehydic H and are NOT oxidised by Tollens.', vis: VIS.decol},
            yne: {note: 'Terminal alkynes give a white precipitate of silver acetylide (R–C≡C⁻Ag⁺)!', vis: VIS.whitePpt}
          }
        }),
            rx('Fehling’s solution', 'Fehling', {
          ok: heat, need: 'gentle warming',
          wants: ['ald'],
          none: 'Fehling’s reagent (alkaline Cu²⁺ tartrate) oxidises ALIPHATIC aldehydes only (brick-red Cu₂O); aromatic aldehydes & ketones fail.',
          rules: {
            ald: to('acid', 'Cu²⁺ reduces to brick-red Cu₂O precipitate while aliphatic aldehyde oxidises to carboxylate!', null, 0, VIS.redPpt),
            bald: {note: 'Negative! Aromatic aldehydes lack α-H / are too unreactive for weak Fehling’s solution (use Tollens instead).', vis: VIS.cuBlue},
            ket: {note: 'Negative! Ketones do not reduce Fehling’s solution.', vis: VIS.cuBlue}
          }
        }),
            rx('O₂ (combustion / catalytic)', 'O2', {
          ok: heat, need: 'heat / spark',
          wants: ['alkane', 'ene'],
          none: 'Complete combustion produces CO₂ + H₂O; controlled catalytic oxidation of methane/ethene gives methanol/methanal/epoxide.',
          rules: {
            ane: ({n}) => n === 1
              ? 'Combustion gives CO₂ + 2 H₂O; controlled oxidation with Cu/523 K gives CH₃OH, or with Mo₂O₃ gives HCHO!'
              : 'Complete combustion gives n CO₂ + (n+1) H₂O; (CH₃COO)₂Mn oxidises higher alkanes to carboxylic acids.',
            ene: ({n}) => n === 2 ? {to: ['epox', 2], pushes: 'Industrial catalytic oxidation over Ag at 573 K adds O across ethene to give Oxirane (ethylene oxide)!'} : 'Burns completely to CO₂ + H₂O.'
          }
        }),
            rx('Oppenauer oxidation', 'AlOiPr3 Acetone', {
          ok: c => c.T >= 2,
          need: 'heating (a large excess of acetone drives the equilibrium)',
          wants: ['ol2', 'ol1'],
          none: 'Oppenauer oxidation converts a 2° alcohol to a ketone using Al(OiPr)₃ and acetone; only the C=O/alcohol is changed; C=C is untouched.',
          facts: 'only C=O/alcohol is changed; C=C is untouched.',
          rules: {
            ol2: ({n}) => n === 3
              ? {note: 'Propan-2-ol with acetone is the same equilibrium run backwards: no net change.'}
              : {to: ['ket', n], pushes: 'The substrate alcohol exchanges with an Al–OiPr to form the aluminium alkoxide of the substrate;Acetone binds to Al and the substrate C–H hydride moves onto acetone through a six-membered cyclic transition state;The ketone is released and propan-2-ol forms; a large excess of acetone drives the equilibrium', mech: () => MC.oppenauer(MC.alk(n - 2))},
            ol1: () => ({note: 'Oppenauer oxidation is used for 2° alcohols; 1° alcohols give aldehydes that readily undergo aldol side reactions, so it is not modelled.'})
          }
        }),
            rx('cold conc. H₂SO₄', 'H2SO4', {
          ok: c => c.T < 2, need: 'cold conditions to isolate the hydrogen sulfate',
          wants: ['ene'],
          none: 'Cold concentrated H₂SO₄ adds across an alkene to give an alkyl hydrogen sulfate.',
          rules: {ene: ({n}) => ({outLabel: (n === 2 ? 'Ethyl' : ST[n] + 'yl') + ' hydrogen sulfate', pushes: 'π bond takes H⁺ from H₂SO₄; HSO₄⁻ traps the carbocation to give the alkyl hydrogen sulfate (Markovnikov).', mech: () => MC.alkylHydrogenSulfate(MC.alk(n - 2))})}
        })
          ];
        },
        named: [
          {order: 11, line: "Free-radical halogenation|Cl₂, light|ane"},
          {order: 12, line: "Free-radical halogenation|Br₂, light|ane"},
          {order: 16, line: "Kharasch peroxide effect|HBr, peroxide|ene"},
          {order: 17, line: "Kharasch peroxide effect|HBr, peroxide|ene|3"},
          {order: 18, line: "Halogenation via a bromonium ion|Br₂ / no water|ene"},
          {order: 19, line: "Halohydrin formation|Br₂, water|ene"},
          {order: 20, line: "Hydroboration–oxidation|BH₃·THF, then H₂O₂ / HO⁻|ene"},
          {order: 21, line: "Prilezhaev epoxidation|m-CPBA|ene"},
          {order: 22, line: "Syn dihydroxylation (OsO₄)|OsO₄, H₂O₂|ene"},
          {order: 23, line: "Baeyer’s test|cold dil. KMnO₄ alone|ene"},
          {order: 24, line: "Ozonolysis|O₃, then Zn/H₂O|ene"},
          {order: 25, line: "Allylic bromination (Wohl–Ziegler)|NBS, light|ene"},
          {order: 26, line: "Allylic bromination (Wohl–Ziegler)|NBS, light|ene|3"},
          {order: 29, line: "Kucherov reaction|H₃O⁺, HgSO₄|yne"},
          {order: 52, line: "Corey–Suggs oxidation|PCC|ol1"},
          {order: 54, line: "Catalytic dehydrogenation|Cu, 573 K|ol1"},
          {order: 58, line: "Bromination of phenol|Br₂, water|poh"},
          {order: 65, line: "Oxidation of phenol to quinone|K₂Cr₂O₇, H₂SO₄|poh"},
          {order: 75, line: "Haloform (iodoform) reaction|I₂, NaOH|ald"},
          {order: 80, line: "Baeyer–Villiger oxidation|m-CPBA|ket"},
          {order: 106, line: "Side-chain oxidation|KMnO₄, H⁺, heat|tol"},
          {order: 107, line: "Benzylic bromination|Br₂, light|tol"},
          {order: 108, line: "Tollens’ test|Tollens reagent|ald"},
          {order: 109, line: "Fehling’s test|Fehling’s solution|ald"},
          {order: 122, line: "Oppenauer oxidation|Oppenauer oxidation|ol2|4"},
          {order: 133, line: "Acid-catalysed alkene hydration|cold conc. H₂SO₄|ene"}
        ],
        contrasts: [
          [(o, st) => o.lab === 'HBr' && st.g === 'ene', (o, st) => ({label: '+ Peroxide (Kharasch)', run: () => st.tray.add('ROOR')})],
          [(o, st) => o.lab === 'HBr, peroxide' && st.g === 'ene', (o, st) => ({label: 'Without Peroxide (Markovnikov)', run: () => st.tray.delete('ROOR')})],
          [(o, st) => o.lab === 'Br₂, dark' && st.g === 'ene', (o, st) => ({label: 'Use Water (halohydrin)', run: () => {st.s = 'w';}})],
          [(o, st) => o.lab === 'Br₂, water' && st.g === 'ene', (o, st) => ({label: 'Try Br₂ in the dark', run: () => {st.s = '';}})],
          [(o, st) => o.lab === 'H₃O⁺, HgSO₄' && st.g === 'yne', (o, st) => ({label: 'Try BH₃·THF + H₂O₂', run: () => {st.tray = new Set(['BH3', 'H2O2', 'HO']); st.T = 1;}})],
          [(o, st) => (o.lab === 'Tollens reagent' || o.lab === 'Fehling’s solution') && (st.g === 'ald' || st.g === 'bald' || st.g === 'ket'), (o, st) =>
          o.lab === 'Tollens reagent'
            ? {label: 'Try Fehling’s solution', run: () => {st.tray = new Set(['Fehling']); st.T = 2;}}
            : {label: 'Try Tollens reagent', run: () => {st.tray = new Set(['Tollens']); st.T = 1;}}
        ],
          [(o, st) => o.lab === 'PCC' && st.g === 'ol1', (o, st) => ({label: 'Try K₂Cr₂O₇, H₂SO₄', run: () => {st.tray = new Set(['K2Cr2O7', 'H2SO4']);}})]
        ],
        selfMult: {}
      };
    });
