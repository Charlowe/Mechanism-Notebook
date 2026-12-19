    PackRegistry.register('aromatics-diazonium', ({MG, T}) => {
      const {F, key, mol, join, compile, advanceOne, seq, mk, clone, as, ph} = MG;
      const {
        CORE, MOD, R4, alk, alkEnd, alkSubs, ring, kek, phenol, RING,
        sn2, e2, e2dibr, e2vinyl, sn1, e1, dehyd1, dehyd2, alkene, carbonyl,
        wheland, whelandDir, dzm, across, swap, attack, ox, ozo,
        nitrate, nitrotol, nitro, clemmensen, radicalSite, radicalAlkane,
        hydrideTransfer, epoxideOpen, znDehal, fromSpec
      } = T;

      const azoCoupling = (group = 'O⁻') => mk('Azo coupling: weakly electrophilic ArN₂⁺ attacks strongly activated para-position of phenoxide (pH 9–10) or aniline (pH 4–5).',
        ring + `,G ${group} -2.1 0,H H 2.1 0,N N 2.5 1.1,M N 3.4 1.6,P Ph 4.5 1.8,B Base 3 -1.6`, kek + ',d-G 1,a-H 1,N-M 3,M-P 1', [
        ['Activated ring meets ArN₂⁺', 30, '', '', 'N +', 'a-b>N,N-M>M', 'The lone pair on G donates into the ring, making the para carbon nucleophilic.'],
        ['TS1 ‡ (slow)', 105, 'N 2.2 .9,M 3.1 1.4', 'a-N .5,a-b 1.5,N-M 2.5', '', '', 'Aromaticity is temporarily lost.'],
        ['σ-complex', 65, 'N 1.8 .3 .8,H 1.8 -.2 -.8,M 2.8 .8 .8', 'a-N 1,a-b 1,N-M 2', 'b +', 'B>H,a-H>a-b', 'The diazo nitrogen retains its lone pair and forms an extended conjugated system.'],
        ['TS2 ‡', 75, 'B 2.5 -1 -1', 'a-H .5,a-b 1.5,H-B .5', '', '', ''],
        ['Azo dye', 5, 'N 2.2 0,M 3.3 .5,P 4.4 .5', 'a-H 0,a-b 2,H-B 1', 'B +', '', 'Extended conjugation produces vivid orange/yellow colour.']
      ]);

      const dielsAlder = () => mk('Diels–Alder reaction: the s-cis diene and the dienophile approach with their π systems parallel; six π electrons reorganise in one concerted step to form two new C–C σ bonds and a C=C between C2 and C3 of the diene. No intermediate; the two C=O groups stay cis.',
        'C1 C -1.1 .95,C2 C -.55 .05,C3 C .55 .05,C4 C 1.1 .95,D1 C -.55 .5 1.5,D2 C .55 .5 1.5,G1 C=O -1.75 .5 1.5,G2 C=O 1.75 .5 1.5',
        'C1-C2 2,C2-C3 1,C3-C4 2,D1-D2 2,D1-G1 1,D2-G2 1', [
        ['Approach', 40, '', '', '', 'C1-C2>C1-D1,D1-D2>C4-D2,C3-C4>C2-C3', 'The diene is in the s-cis shape and the dienophile sits above its plane, ready for concerted cycloaddition.'],
        ['Concerted TS ‡', 95, 'D1 -.55 1.2 .7,D2 .55 1.2 .7,G1 -1.6 1.1 .7,G2 1.6 1.1 .7', 'C1-C2 1.5,C2-C3 1.5,C3-C4 1.5,D1-D2 1.5,C1-D1 .5,C4-D2 .5', '', '', 'Six π electrons move at once; no intermediate.'],
        ['Cyclohexene adduct', 10, 'D1 -.55 1.85 0,D2 .55 1.85 0,G1 -1.35 2.8 0,G2 1.35 2.8 0', 'C1-C2 1,C2-C3 2,C3-C4 1,C4-D2 1,D1-D2 1,C1-D1 1', '', '', 'New σ bonds join C1–D1 and C4–D2; the diene\'s central C=C now sits between C2 and C3, and the two C=O groups remain cis.']
      ]);

      const claisenRe = () => mk('Aromatic Claisen rearrangement: heated allyl phenyl ether undergoes a concerted [3,3]-sigmatropic shift through a six-membered cyclic transition state. The allyl group ends on the ortho carbon; tautomerisation of the resulting dienone restores aromaticity and gives 2-allylphenol. Geometry is schematic; no stereochemistry is implied.',
        'r0 C 1.1 0,r1 C .55 .95,r2 C -.55 .95,r3 C -1.1 0,r4 C -.55 -.95,r5 C .55 -.95,O O 2.2 .2,Ca C 2.8 1.2,Cb C 1.9 2.2,Cc C .7 1.9',
        'r0-r1 2,r1-r2 1,r2-r3 2,r3-r4 1,r4-r5 2,r5-r0 1,O-r0 1,O-Ca 1,Ca-Cb 1,Cb-Cc 2', [
        ['Cyclic TS ‡ ([3,3] shift)', 95, '', 'r0-r1 1.5,O-r0 1.5,O-Ca .5,Ca-Cb 1.5,Cb-Cc 1.5,Cc-r1 .5', '', 'O-Ca>Ca-Cb,Cb-Cc>Cc-r1,r0-r1>O-r0', 'Heated to about 200 °C, the allyl C=C π bond, the O–CH₂ σ bond and a ring C=C π bond reorganise together in a concerted [3,3] shift.'],
        ['Ortho-dienone', 55, '', 'O-r0 2,O-Ca 0,r0-r1 1,r1-r2 1,r2-r3 2,r3-r4 1,r4-r5 2,r5-r0 1,Ca-Cb 2,Cb-Cc 1,Cc-r1 1', '', '', 'A new C–C bond forms between the allyl terminal carbon and the ortho ring carbon as the O–C bond breaks, giving a non-aromatic ortho-dienone.'],
        ['2-Allylphenol', 10, '', 'O-r0 1,r0-r1 2,r1-r2 1,r2-r3 2,r3-r4 1,r4-r5 2,r5-r0 1', '', '', 'Tautomerisation of the dienone restores aromaticity and gives 2-allylphenol.']
      ]);

      const trimerise = () => compile(
        mol('a C 1.50 -0.40,b C 1.50 0.40,c C -0.40 1.50,d C -1.10 1.10,e C -1.10 -1.10,f C -0.40 -1.50', 'a-b 3,c-d 3,e-f 3'),
        [['[2+2+2] Cyclic trimerisation → Benzene', 5, 95, [['a-b', 'c', 'b'], ['c-d', 'e', 'd'], ['e-f', 'a', 'f']], 'Schematic bookkeeping of three C≡C units joining into a six-membered ring. On the real catalyst the units bind to the metal surface; the arrows only show where the π electrons end up.']],
        new Set(), 'Three ethyne molecules on red-hot Fe.', 'Schematic bookkeeping of three C≡C units joining into a six-membered ring. On the real catalyst the units bind to the metal surface; the arrows only show where the π electrons end up.', 70);

      const cumeneShift = () => compile(
        mol('Ph C -2.2 0 0 3 _ Ph,C C -.8 0 0 0 _ C,M1 C -1 1.3 0 3 _ CH₃,M2 C -1 -1.3 0 3 _ CH₃,Hc H -.8 -2.1 0,O1 O .6 0 0 0 2,O2 O 1.8 0 0 0 2,Hp H 3.1 .1 0 0 0,Ow O .5 2.4 0 0 2,Hw1 H 1.2 3 0,Hw2 H -.2 3 0', 'Ph-C 1,C-M1 1,C-M2 1,C-Hc 1,O1-O2 2,Ow-Hw1 1,Ow-Hw2 1'),
        [['O₂ inserts into 3° benzylic C–H', 45, 75, [['C-Hc', 'O1', 'C'], ['O1-O2', 'O2'], ['O2', 'Hc']], 'Autoxidation forms cumene hydroperoxide at the stable 3° benzylic carbon.'],
        ['Hydroperoxide protonated', 48, 65, [['O2', 'Hp']], 'Dilute H₃O⁺ protonates the terminal OH.'],
        ['1,2-Phenyl shift + H₂O leaves', 65, 100, [['Ph-C', 'O1', 'Ph'], ['O1-O2', 'O2']], 'Phenyl migrates to O as water leaves, forming a resonance-stabilised oxocarbenium ion.'],
        ['Water attacks carbon', 40, 60, [['Ow', 'C']], 'Water traps the carbocation to give a hemiacetal.'],
        ['Proton shifts', 35, 50, [['O1', 'Hw1'], ['Ow-Hw1', 'Ow']], 'Proton transfers to phenolic oxygen.'],
        ['Phenol + Acetone released', 10, 55, [['Ow', 'C-Ow'], ['C-O1', 'O1']], 'Hemiacetal collapses cleanly into Phenol + Acetone!']],
        new Set(['C']), 'Cumene, O₂ and dilute acid.', 'Cumene process: O₂ insertion → hydroperoxide → 1,2-Ph shift → Phenol + Acetone.', 40);

      const aromatise = (methyl = false) => {
        const ids = ['a','b','c','d','e','f'];
        const pos = ids.map((_, i) => {const t = Math.PI / 2 - i * Math.PI / 3; return [Math.cos(t) * 1.1, Math.sin(t) * 1.1];});
        let atoms = ids.map((id, i) => `${id} C ${pos[i][0].toFixed(2)} ${pos[i][1].toFixed(2)} 0`).join(',');
        const bonds = {'a-b': 1, 'b-c': 1, 'c-d': 1, 'd-e': 1, 'e-f': 1};
        let hcount = 0;
        ids.forEach((id, i) => {
          const nH = (methyl && i === 0) ? 0 : 2;
          for (let j = 0; j < nH; j++) {
            const hid = 'h' + (++hcount);
            atoms += `,${hid} H ${(pos[i][0] * 1.85 + (j ? 0.25 : -0.25)).toFixed(2)} ${(pos[i][1] * 1.85 + (j ? -0.25 : 0.25)).toFixed(2)} 0`;
            bonds[id + '-' + hid] = 1;
          }
        });
        if (methyl) {atoms += ',Me CH₃ 2.35 0 0';}
        const steps = [
          ['Alkane coiled on catalyst (773 K, Cr₂O₃/V₂O₅)', 40, '', '', '', '', 'The six-carbon chain coils on the catalyst surface.', undefined],
          ['Ring closure (−H₂)', 55, '', 'f-a 1', '', '', 'Ring closure gives the cycloalkane; it loses H₂ in stages.', undefined],
          ['Cycloalkene (−H₂)', 45, 'h2 1.9 0.3 0.3', 'a-b 2', '', '', 'First dehydrogenation forms a C=C bond.', 'h2'],
          ['Cycloalkadiene (−H₂)', 35, '', 'c-d 2', '', '', 'Second dehydrogenation gives a conjugated diene.', 'h4'],
          [methyl ? 'Toluene (aromatised)' : 'Benzene (aromatised)', 10, '', 'e-f 2', '', '', 'Third dehydrogenation completes the aromatic ring; the extra CH₃ gives toluene.', 'h6']
        ];
        return mk('Dehydrocyclisation / aromatisation of a six-carbon alkane at 773 K over Cr₂O₃/V₂O₅.', atoms, Object.entries(bonds).map(([k, v]) => k + ' ' + v).join(','), steps);
      };

      function diazo(R = MOD.Ph) {
        const m = R();
        const g = join(m, mol('N1 N .4 0 0 0 _,hA H .9 .9 .3,hB H .9 -.9 -.3,N2 N 3.6 .4 0 0 1,O1 O 4.6 1.1 0,O2 O 4.4 -.8 0 0 3,h1 H 5.7 -1.5 0,h2 H 3.7 -2.1 .4,h3 H 2.4 2.3 .5', 'N1-hA 1,N1-hB 1,N2-O1 2,N2-O2 1'));
        g.b[key('r0', 'N1')] = 1;
        const st = [
          ['Nitrite protonated: HONO', 45, 60, [['O2', 'h1']], 'Acid protonates the O⁻ of nitrite (NO₂⁻), giving nitrous acid.'],
          ['HONO protonated again', 50, 62, [['O2', 'h2']], 'A second H⁺ turns the OH into a good leaving group.'],
          ['Water leaves: NO⁺', 65, 85, [['O1', 'N2-O1'], ['N2-O2', 'O2']], 'NO⁺ (nitrosonium) is the real electrophile.'],
          ['N-nitrosoammonium', 40, 75, [['N1', 'N2'], ['N2-O1', 'O1']], 'The amine lone pair attacks N of NO⁺.'],
          ['H⁺ lost: N-nitrosamine', 30, 50, [['O2', 'hA'], ['N1-hA', 'N1']], 'Water takes an N–H proton.'],
          ['Proton shifts N → O', 38, 58, [['O1', 'hB'], ['N1-hB', 'N1']], 'Tautomerisation.'],
          ['Diazohydroxide', 28, 45, [['N1', 'N1-N2'], ['N2-O1', 'O1']], 'Ar–N=N–OH forms.'],
          ['OH protonated', 34, 48, [['O1', 'h3']], 'H⁺ turns OH into a leaving group.'],
          ['Water leaves: diazonium', 15, 60, [['N1', 'N1-N2'], ['N2-O1', 'O1']], 'N≡N⁺ forms as water leaves (stable only at 0–5 °C).']
        ];
        return compile(g, st, new Set(Object.keys(m.a)), 'Aniline, nitrite and acid.', 'Diazotisation: NaNO₂ + HCl makes NO⁺, which converts ArNH₂ into ArN₂⁺.', 40);
      }

      function reimer(pre) {
        const g = join(phenol(), mol('Ow1 O 1.7 1.9 0 0 3,Hw1 H 2.4 2.3 0,Ow2 O 3.8 1.2 0 0 3,Hw2 H 4.6 1.5 0,Ow3 O -.5 -2.6 0 0 3,Hw3 H -.2 -3.4 0,Cc C 3.6 -.2 0,Hc H 3.3 .8 .4,Cl1 Cl 4.5 -.6 0,Cl2 Cl 3.4 -1.5 .5,Cl3 Cl 2.6 -.7 -.7', 'Ow1-Hw1 1,Ow2-Hw2 1,Ow3-Hw3 1,Cc-Hc 1,Cc-Cl1 1,Cc-Cl2 1,Cc-Cl3 1'));
        const st = [
          ['Phenoxide forms', 40, 60, [['Ow1', 'Ho'], ['O-Ho', 'O']], 'HO⁻ takes the phenol O–H proton.'],
          ['CHCl₃ deprotonated', 45, 65, [['Ow2', 'Hc'], ['Cc-Hc', 'Cc']], 'A second HO⁻ forms ⁻CCl₃.'],
          ['Dichlorocarbene forms', 60, 85, [['Cc-Cl1', 'Cl1']], '⁻CCl₃ loses Cl⁻ to make electrophilic :CCl₂.'],
          ['Ortho attack', 50, 90, [['O', 'O-r0'], ['r0-r1', 'Cc', 'r1']], 'The ortho carbon attacks :CCl₂.'],
          ['Ring re-aromatised', 30, 55, [['Ow1', 'Hr'], ['r1-Hr', 'r0-r1'], ['O-r0', 'O']], 'Aromaticity returns.'],
          ['Carbanion protonated: ArCHCl₂', 28, 50, [['Cc', 'Hr'], ['Ow1-Hr', 'Ow1']], 'CCl₂⁻ takes H⁺.'],
          ['Quinone methide + Cl⁻', 40, 70, [['O', 'O-r0'], ['r0-r1', 'r1-Cc'], ['Cc-Cl2', 'Cl2']], 'Cl⁻ leaves.'],
          ['HO⁻ adds', 32, 60, [['Ow3', 'Cc'], ['r1-Cc', 'r0-r1'], ['O-r0', 'O']], 'HO⁻ attacks the exocyclic carbon.'],
          ['Chloride leaves', 45, 70, [['Ow3', 'Cc-Ow3'], ['Cc-Cl3', 'Cl3']], 'C=O forms as the last Cl⁻ leaves.'],
          ['Aldehyde: salicylaldehyde', 10, 40, [['Ow2', 'Hw3'], ['Ow3-Hw3', 'Ow3']], 'Water removes the O–H proton.']
        ];
        const intro = 'Phenol, chloroform and three HO⁻.', facts = 'Reimer–Tiemann reaction. Ortho attack wins because :CCl₂ meets highest electron density next to O⁻.';
        return pre ? advanceOne(g, st, RING, intro, facts, 40) : compile(g, st, RING, intro, facts, 40);
      }

      function kolbe(pre) {
        const g = join(phenol(), mol('Ow O 1.7 1.9 0 0 3,Hw H 2.4 2.3 0,Cx C 3.6 -.2 0,Oc1 O 4.5 .6 .3,Oc2 O 2.7 -1.1 -.3', 'Ow-Hw 1,Cx-Oc1 2,Cx-Oc2 2'));
        const st = [
          ['Phenoxide forms', 40, 60, [['Ow', 'Ho'], ['O-Ho', 'O']], 'HO⁻ takes the phenol proton.'],
          ['Ortho attack on CO₂', 45, 90, [['O', 'O-r0'], ['r0-r1', 'Cx', 'r1'], ['Cx-Oc1', 'Oc1']], 'Ortho carbon attacks CO₂ under heat & pressure.'],
          ['Ring re-aromatised', 25, 55, [['Ow', 'Hr'], ['r1-Hr', 'r0-r1'], ['O-r0', 'O']], 'Water removes the ortho H: sodium salicylate.'],
          ['Acidified: salicylic acid', 15, 40, [['Oc1', 'Hr'], ['Ow-Hr', 'Ow']], 'Acid protonates the carboxylate.']
        ];
        const intro = 'Phenol, hydroxide and carbon dioxide.', facts = 'Kolbe–Schmitt reaction. Na⁺ chelates both oxygens, favouring ortho (salicylic acid).';
        return pre ? advanceOne(g, st, RING, intro, facts, 40) : compile(g, st, RING, intro, facts, 40);
      }

      const etard = () => compile(
        mol('Ph C -2.2 0 0 3 _ Ph,C C -.9 0 0 1,Ha H -.9 1.2 0,Hb H -.9 -1.2 0,O1 O .7 1.3 0 0 2,Cr1 Cr 2.1 1.3 0 0 0 CrOCl₂,O2 O .7 -1.3 0 0 2,Cr2 Cr 2.1 -1.3 0 0 0 CrOCl₂,Ow O -.9 2.7 0 0 2,Hw1 H -1.6 3.3 0,Hw2 H -.2 3.3 0', 'Ph-C 1,C-Ha 1,C-Hb 1,O1-Cr1 2,O2-Cr2 2,Ow-Hw1 1,Ow-Hw2 1'),
        [['1st CrO₂Cl₂ inserts at C–H', 50, 80, [['C-Ha', 'O1', 'C'], ['O1-Cr1', 'Cr1']], 'Chromyl chloride attacks the weak benzylic C–H bond.'],
        ['Brown Etard complex forms', 45, 75, [['C-Hb', 'O2', 'C'], ['O2-Cr2', 'Cr2']], 'A second CrO₂Cl₂ binds: the insoluble brown Etard complex precipitates, preventing over-oxidation to benzoic acid!'],
        ['Water hydrolyses Cr ester', 40, 65, [['Ow', 'C'], ['C-O1', 'O1']], 'Water attacks benzylic carbon, displacing one chromyl group.'],
        ['Proton shift', 30, 50, [['O1', 'Hw2'], ['Ow-Hw2', 'Ow']], 'Proton transfers to the departing oxygen.'],
        ['C=O forms, 2nd Cr leaves', 25, 55, [['Ow', 'C-Ow'], ['C-O2', 'O2']], 'C=O forms as second chromyl ester leaves.'],
        ['Benzaldehyde released', 10, 40, [['O2', 'Hw1'], ['Ow-Hw1', 'Ow']], 'Clean work-up gives neutral Benzaldehyde.']],
        new Set(['Ph', 'C']), 'Toluene, two CrO₂Cl₂ molecules and water (work-up).', 'Etard reaction: stops cleanly at Benzaldehyde because the brown complex precipitates.', 40);

      const balzSchiemann = () => compile(
        mol(ring + ',N1 N 2.2 0 0 0 _,N2 N 3.2 0 0 0 _,B B 2.3 -2.2 0 0 0,F1 F 1.3 -1.6 0,F2 F 3.3 -1.6 0,F3 F 1.8 -3.2 0,F4 F 2.9 -3.2 0', kek + ',a-N1 1,N1-N2 3,B-F1 1,B-F2 1,B-F3 1,B-F4 1'),
        [['N₂↑ leaves on dry heating', 80, 115, [['a-N1', 'N1']], 'Insoluble ArN₂⁺BF₄⁻ decomposes gently on dry heating: N₂ gas escapes, leaving an aryl cation.'],
        ['BF₄⁻ delivers F⁻ → Fluorobenzene + BF₃', 5, 65, [['B-F1', 'a', 'F1']], 'Tetrafluoroborate donates F⁻ cleanly to the ring while gaseous BF₃ departs!']],
        new Set(['a', 'b', 'c', 'd', 'e', 'f']), 'Isolated benzenediazonium tetrafluoroborate (ArN₂⁺ BF₄⁻) from ArN₂⁺Cl⁻ + HBF₄.', 'Balz–Schiemann reaction: the standard route to aryl fluorides.', 40);

      const benzylicOx = () => mk('Benzylic oxidation: the weak C–H next to the ring goes first (simplified).',
        'A Ph -1.4 0,C C 0 0,H H 0 1.2,M MnO₄ 1.8 1.8', 'A-C 1,C-H 1', [
        ['Benzylic C–H', 40, '', '', '', 'C-H>M', ''],
        ['Radical ‡', 100, 'H .8 1.5', 'C-H .5,H-M .5', 'C •', '', ''],
        ['Oxidised onward', 10, 'H 1.2 1.6', 'C-H 0,H-M 1,C-M 0', '', '', 'Further steps yield carboxylic acid or benzaldehyde.']
      ]);

      const lewisAdduct = () => compile(
        mol(ring + ',N N -2.3 0 0 2 _ NH₂,Al Al -3.9 0 0 0 0,C1 Cl -4.7 1.1 0,C2 Cl -4.7 -1.1 0,C3 Cl -5.1 0 .8', kek + ',d-N 1,Al-C1 1,Al-C2 1,Al-C3 1'),
        [['Aniline complexes with AlCl₃', 15, 55, [['N', 'Al']], 'Instead of generating R⁺/RCO⁺, the basic –NH₂ lone pair coordinates AlCl₃ directly, turning N positive (–NH₂⁺–AlCl₃⁻) and shutting down EAS!']],
        new Set(['a', 'b', 'c', 'd', 'e', 'f']), 'Aniline + Lewis acid catalyst (AlCl₃).', 'Why Friedel–Crafts fails on aniline: irreversible Lewis salt formation.', 40);

      function diazoHot() {
        const m = MOD.Ph();
        const g = join(m, mol('N1 N .4 0 0 0 _,hA H .9 .9 .3,hB H .9 -.9 -.3,N2 N 3.6 .4 0 0 1,O1 O 4.6 1.1 0,O2 O 4.4 -.8 0 0 3,h1 H 5.7 -1.5 0,h2 H 3.7 -2.1 .4,h3 H 2.4 2.3 .5', 'N1-hA 1,N1-hB 1,N2-O1 2,N2-O2 1'));
        g.b[key('r0', 'N1')] = 1;
        const st = [
          ['HONO forms', 45, 60, [['O2', 'h1']], 'Acid protonates nitrite.'],
          ['HONO protonated', 50, 62, [['O2', 'h2']], 'Leaves as water next.'],
          ['NO⁺ forms', 65, 85, [['O1', 'N2-O1'], ['N2-O2', 'O2']], 'Nitrosonium ion forms.'],
          ['N-nitrosoammonium', 40, 75, [['N1', 'N2'], ['N2-O1', 'O1']], 'Aniline attacks NO⁺.'],
          ['N-nitrosamine', 30, 50, [['O2', 'hA'], ['N1-hA', 'N1']], 'Deprotonation.'],
          ['Tautomerisation', 38, 58, [['O1', 'hB'], ['N1-hB', 'N1']], 'H shifts N → O.'],
          ['Diazohydroxide', 28, 45, [['N1', 'N1-N2'], ['N2-O1', 'O1']], 'Ar–N=N–OH.'],
          ['OH protonated', 34, 48, [['O1', 'h3']], 'Turns OH into leaving group.'],
          ['ArN₂⁺ forms (unstable above 5 °C!)', 35, 60, [['N1', 'N1-N2'], ['N2-O1', 'O1']], 'Because the flask is warm/hot, ArN₂⁺ cannot survive.'],
          ['N₂↑ escapes → Phenyl cation', 80, 105, [['r0-N1', 'N1']], 'Above 5 °C, C–N breaks immediately to expel N₂ gas.'],
          ['Water traps Ph⁺', 45, 65, [['O1', 'r0']], 'Water captures the reactive phenyl cation.'],
          ['Phenol formed (not diazonium!)', 10, 40, [['O2', 'h3'], ['O1-h3', 'O1']], 'That is why diazotisation must stay ice-cold (0–5 °C).']
        ];
        return compile(g, st, new Set(Object.keys(m.a)), 'Aniline, nitrite and acid above 5 °C.', 'Warm/hot diazotisation decomposes straight to Phenol + N₂↑.', 40);
      }

      const liebermann = () => mk('Liebermann nitroso reaction: nitrosation of phenol at the para carbon gives p-nitrosophenol; with excess phenol this couples to a blue-green indophenol dye.',
        'r0 C 1.1 0,r1 C .55 .95,r2 C -.55 .95,r3 C -1.1 0,r4 C -.55 -.95,r5 C .55 -.95,H1 H .95 1.95,H2 H -.95 1.95,H3 H -1.8 0,H4 H -.95 -1.95,H5 H .95 -1.95,O O 2.2 0,Ho H 3.0 0,N N -2.5 0,On O -3.5 0,W O .8 -2.4,Hw1 H .4 -3.1,Hw2 H 1.5 -2.9',
        'r0-r1 2,r1-r2 1,r2-r3 2,r3-r4 1,r4-r5 2,r5-r0 1,r0-O 1,O-Ho 1,r1-H1 1,r2-H2 1,r3-H3 1,r4-H4 1,r5-H5 1,N-On 3,W-Hw1 1,W-Hw2 1', [
        ['Phenol + NO⁺ (from HNO₂)', 40, '', '', 'N +', 'r3-r4>N,N-On>On', 'NO⁺ is the electrophile; the phenol –OH directs nitrosation to the para carbon.'],
        ['Arenium σ-complex', 70, 'N -2.3 0', 'r3-N 1,r3-r4 1.5', 'r3 +', 'H3>W,r3-H3>r3-r4', 'The para carbon bonds to the nitroso N; aromaticity is temporarily lost.'],
        ['H⁺ lost → p-nitrosophenol', 35, 'N -2.2 0', 'r3-H3 0,r3-r4 2,r3-N 1,N-On 2,W-H3 1', 'W +', '', 'Aromatisation gives p-nitrosophenol (pale yellow-green); it tautomerises to the quinone oxime.'],
        ['Excess phenol → indophenol dye', 10, '', '', '', '', 'With excess phenol and H₂SO₄, p-nitrosophenol couples to a blue-green indophenol dye.']
      ]);

      const beckmann = (R1 = 'CH₃', R2 = 'CH₃') => mk('Beckmann rearrangement: acid protonates the oxime –OH; the group anti to –OH migrates to N as water leaves, giving a nitrilium ion; water attacks the nitrilium carbon and tautomerisation gives the N-alkyl amide.',
        `C C 0 0,R1 ${R1} -1.2 -.8,R2 ${R2} -1.2 .8,N N 1.1 0,O1 O 1.9 1.1,Ho H 2.9 1.0,Hp H 3.0 -.1,W O .2 -2.4,Hw1 H -.5 -3.0,Hw2 H .9 -3.1,B O 3.0 -2.2`,
        'C-R1 1,C-R2 1,C-N 2,N-O1 1,O1-Ho 1,W-Hw1 1,W-Hw2 1', [
        ['Ketoxime protonated', 40, '', 'O1-Hp 1', 'O1 +', 'O1>Hp', 'H₂SO₄ protonates the oxime oxygen; –OH₂⁺ is now a good leaving group.'],
        ['Anti group migrates; H₂O leaves', 75, 'R2 -.6 .8,O1 3.2 1.2', 'C-R2 0,C-N 3,N-R2 1,N-O1 0', 'N +', 'C-R2>N,N-O1>O1', 'The group anti to –OH migrates with its bonding pair to N; water leaves and a nitrilium ion forms.'],
        ['Water attacks nitrilium carbon', 45, 'W .2 -.6', 'C-N 2,C-W 1,W-Hw1 1', 'W +', 'W>C,C-N>N', 'Water adds to the nitrilium carbon to give an imidic acid.'],
        ['Tautomerise to N-methyl amide', 10, 'Hw1 1.7 -.2,Hw2 3.0 -2.6', 'C-W 2,N-Hw1 1,W-Hw1 0,W-Hw2 0', '', 'N>Hw1,W-Hw1>W,W-Hw2>B', 'Proton transfer gives the N-methyl amide (Beckmann product).']
      ]);

      const friesCore = (pos = 'para') => {
        const target = pos === 'para' ? 'r3' : 'r1';
        return mk(`Fries rearrangement (${pos}): AlCl₃ coordinates the phenyl acetate carbonyl O; the acetyl group migrates from O to the ${pos} ring carbon as the O–H forms.`, 
          `r0 C 1.1 0,r1 C .55 .95,r2 C -.55 .95,r3 C -1.1 0,r4 C -.55 -.95,r5 C .55 -.95,H1 H .95 1.95,H2 H -.95 1.95,H4 H -.95 -1.95,H5 H .95 -1.95,Ht H ${pos === 'para' ? '-1.8 0' : '.95 1.6'},O1 O 2.2 0,C1 C 3.4 0,O2 O 3.4 1.3,Me CH₃ 4.5 0,Al Al 2.4 2.1,Cl1 Cl 1.5 2.7,Cl2 Cl 2.9 3.0,Cl3 Cl 3.3 1.8`, 
          `r0-r1 2,r1-r2 1,r2-r3 2,r3-r4 1,r4-r5 2,r5-r0 1,r0-O1 1,O1-C1 1,C1-O2 2,C1-Me 1,r1-H1 1,r2-H2 1,r4-H4 1,r5-H5 1,${target}-Ht 1,Al-Cl1 1,Al-Cl2 1,Al-Cl3 1`, [
          ['Phenyl acetate + AlCl₃ complex', 40, '', '', '', 'O1>Al', 'AlCl₃ coordinates the ester oxygen and activates the acyl group.'],
          ['Acyl migration to ring', 75, '', 'O1-Al 1', '', `O1-C1>${target},${target}-Ht>O1`, `The acetyl group migrates to the ${pos} carbon; the ring H moves to O.`],
          [`${pos === 'para' ? 'p' : 'o'}-Hydroxyacetophenone`, 10, pos === 'para' ? 'C1 -2.4 0,O2 -2.4 1.3,Me -3.5 0,Ht 2.8 .8,Al 2.4 2.1' : 'C1 1.3 1.9,O2 1.3 3.1,Me 2.4 1.9,Ht 2.8 .8,Al 2.4 2.1', `${target}-C1 1,O1-Ht 1,${target}-Ht 0,O1-Al 0`, '', '', `The ${pos} hydroxyl ketone forms; AlCl₃ is regenerated; acid work-up gives the phenol.`]
        ]);
      };

      const fries = (pos = 'para') => friesCore(pos);

      const gombergBachmann = () => mk('Gomberg–Bachmann reaction: base-initiated homolysis of the diazonium gives a phenyl radical and N₂; the phenyl radical adds to benzene, and rearomatisation gives biphenyl.',
        'r0 C -1.2 0,r1 C -1.65 1.05,r2 C -2.75 1.05,r3 C -3.2 0,r4 C -2.75 -1.05,r5 C -1.65 -1.05,Hr1 H -1.2 2.0,Hr2 H -3.2 2.0,Hr3 H -4.0 0,Hr4 H -3.2 -2.0,Hr5 H -1.2 -2.0,N1 N -.2 0,N2 N .9 0,p0 C 2.2 0,p1 C 2.75 1.0,p2 C 3.85 1.0,p3 C 4.4 0,p4 C 3.85 -1.0,p5 C 2.75 -1.0,Ht H 1.7 -1.0,Hp1 H 2.3 1.9,Hp2 H 4.2 1.9,Hp3 H 5.3 0,Hp4 H 4.2 -1.9,Hp5 H 2.3 -1.9,W O 1.0 -2.8,Hw H .4 -3.3',
        'r0-r1 2,r1-r2 1,r2-r3 2,r3-r4 1,r4-r5 2,r5-r0 1,r0-N1 1,N1-N2 3,r1-Hr1 1,r2-Hr2 1,r3-Hr3 1,r4-Hr4 1,r5-Hr5 1,p0-p1 2,p1-p2 1,p2-p3 2,p3-p4 1,p4-p5 2,p5-p0 1,p0-Ht 1,p1-Hp1 1,p2-Hp2 1,p3-Hp3 1,p4-Hp4 1,p5-Hp5 1,W-Hw 1', [
        ['Diazonium + benzene + OH⁻', 45, '', '', 'N1 +,W −', [['r0-N1>r0,N1-N2>N2'], {head: 'half'}], 'Homolysis of the C–N bond gives a phenyl radical, N₂ and an OH radical equivalent.'],
        ['Phenyl radical + N₂', 60, 'N1 -.4 1.8,N2 .6 2.1', 'r0-N1 0,N1-N2 3', 'r0 •', [['r0>p0,p0-p1>p1'], {head: 'half'}], 'The phenyl radical attacks a carbon of benzene.'],
        ['Cyclohexadienyl radical', 70, 'r0 .6 0', 'r0-p0 1,p0-p1 1', 'p1 •', 'Ht>W,p0-Ht>p0-p1', 'A new C–C bond forms; the ring radical loses H to OH⁻/oxidation.'],
        ['Biphenyl + H₂O + N₂↑', 5, '', 'p0-Ht 0,p0-p1 2,W-Ht 1', '', '', 'Aromaticity returns: biphenyl + water + N₂.']
      ]);

      const h2so4 = (p, cx, cy) => {
        const f = v => v.toFixed(2);
        const o1 = [cx + 1.0, cy + 0.85, 0.55], o2 = [cx + 1.0, cy - 0.85, -0.55];
        const o3 = [cx - 0.95, cy - 0.85, 0.55], o4 = [cx - 0.95, cy + 0.85, -0.55];
        const h3 = [o3[0] - 0.75, o3[1] - 0.55, o3[2] + 0.35];
        const h4 = [o4[0] - 0.75, o4[1] + 0.55, o4[2] - 0.35];
        return mol(
          `S${p} S ${f(cx)} ${f(cy)} 0 0 0,` +
          `O${p}1 O ${f(o1[0])} ${f(o1[1])} ${f(o1[2])},` +
          `O${p}2 O ${f(o2[0])} ${f(o2[1])} ${f(o2[2])},` +
          `O${p}3 O ${f(o3[0])} ${f(o3[1])} ${f(o3[2])},` +
          `O${p}4 O ${f(o4[0])} ${f(o4[1])} ${f(o4[2])},` +
          `H${p}3 H ${f(h3[0])} ${f(h3[1])} ${f(h3[2])},` +
          `H${p}4 H ${f(h4[0])} ${f(h4[1])} ${f(h4[2])}`,
          `S${p}-O${p}1 2,S${p}-O${p}2 2,S${p}-O${p}3 1,S${p}-O${p}4 1,O${p}3-H${p}3 1,O${p}4-H${p}4 1`
        );
      };

      function sulfonation() {
        const ring = ph(-2.6, 0);
        const g = join(ring, mol('Hr H -0.65 -0.45 0.35', ''), h2so4('a', 4.2, -1.6), h2so4('b', 1.8, 1.7));
        g.b[key('r0', 'Hr')] = 1;
        g.a.r0.h = 0;
        const st = [
          ['Proton transfer: HSO₄⁻ + H₃SO₄⁺', 55, 70, [['Ob3', 'Ha4'], ['Oa4-Ha4', 'Oa4']], 'One H₂SO₄ molecule protonates the other, forming HSO₄⁻ and H₃SO₄⁺.'],
          ['Water leaves → HSO₃⁺', 60, 80, [['Sb-Ob3', 'Ob3']], 'Loss of H₂O gives protonated SO₃ (HSO₃⁺).'],
          ['SO₃ liberated + H₃O⁺', 50, 70, [['Ob3', 'Hb4'], ['Ob4-Hb4', 'Ob4'], ['Ob4', 'Sb-Ob4']], 'Water removes H⁺ from HSO₃⁺ to give neutral SO₃ (the main electrophile) and H₃O⁺.'],
          ['Ring attacks SO₃', 60, 100, [['r0-r1', 'Sb', 'r0'], ['Sb-Ob1', 'Ob1']], 'The aromatic π electrons attack SO₃ to form the zwitterionic σ-complex.'],
          ['HSO₄⁻ removes H⁺ → sulfonate', 20, 75, [['Oa4', 'Hr'], ['r0-Hr', 'r0-r1']], 'HSO₄⁻ removes the ring proton, restoring aromaticity and regenerating H₂SO₄.'],
          ['Benzenesulfonic acid + H₂O', 5, 40, [['Ob1', 'Hb3'], ['Ob3-Hb3', 'Ob3']], 'H₃O⁺ protonates the sulfonate oxygen to yield neutral benzenesulfonic acid and water.']
        ];
        return compile(
          g, st, new Set(['r0', 'r1', 'r2', 'r3', 'r4', 'r5']),
          'Benzene with two H₂SO₄ molecules (hot conc. H₂SO₄).',
          'Sulfonation: 2 H₂SO₄ ⇌ SO₃ + H₃O⁺ + HSO₄⁻, followed by reversible electrophilic aromatic substitution.',
          40
        );
      }

      const router = (lab, g, n) => {
        const R = R4(n - 1), R2 = R4(n - 2);
        if (lab === 'Red-hot Fe tube') return trimerise();
        if (lab === 'Red-hot tube / aromatisation') return aromatise(g === 'tol');
        if (lab === 'Cr₂O₃ / V₂O₅, heat') return aromatise(g === 'tol');
        if (lab === 'CrO₂Cl₂') return etard();
        if (lab === 'HBF₄, heat') return balzSchiemann();
        if (lab === 'conc. H₂SO₄ alone, heat' && g === 'an') return whelandDir('NH₂', 'SO₃H', 'para', 'Anilinium salt rearranges at 453–473 K to sulfanilic acid.');
        if (lab === 'O₂, then H₃O⁺') return cumeneShift();
        if (lab === 'Br₂, water' && g === 'poh') return whelandDir('O⁻', 'Br', 'para', 'Phenoxide activates o/p strongly (2,4,6-tribromination).');
        if ((lab === 'HNO₃ alone' || lab === 'HNO₃, H₂SO₄') && g === 'poh') return nitrate({subs: [{pos: 0, g: 'OH'}], attack: 3, note: 'OH directs ortho/para.'});
        if (lab === 'Benzene, NaOH') return dzm('Ph', 'Gomberg–Bachmann: aryl radical couples with benzene to give Biphenyl.');
        return null;
      };

      const diazoLab = (o, st) => (o.lab === 'NaNO₂, HCl, 0–5 °C' || o.lab === 'NaNO₂, H₂SO₄') && st.g === 'an';
      return {
        mechs: {azoCoupling, dielsAlder, claisenRe, trimerise, cumeneShift, aromatise, diazo, reimer, kolbe, etard, balzSchiemann, benzylicOx, lewisAdduct, diazoHot, liebermann, beckmann, friesCore, fries, gombergBachmann, sulfonation},
        router,
        recipes: ({ST, C, COMPOUNDS, compoundName, VIS, MC, R4, heat, to, sec, ar, each, mix, split2, kSort, rx, ADD_SYN, WATER_MG, EAS, MIX_OP, META_DEACT, NO_FC, GRIG_ADD, grigQuenchRule, mechSN2, mechE2, mechH2, mechHydration}) => {
        const friesRule = ({cond}) => cond.T < 2
        ? {need: 'heat the AlCl₃ complex for the Fries rearrangement', fix: {label: 'Heat it', patch: {T: 2}}}
        : cond.T <= 2
          ? {to: ['hap', 8], pushes: 'Fries rearrangement: the acyl group migrates from O to the para carbon (kinetically favoured at moderate heat).', mech: () => MC.fries('para')}
          : {to: ['ohap', 8], pushes: 'Fries rearrangement: at higher temperature the acyl group migrates to the ortho carbon (thermodynamic chelation).', mech: () => MC.fries('ortho')};

          return [
            rx('Red-hot Fe tube', 'RedHotFe', {
          ok: c => c.T >= 4, need: 'very hot conditions',
          wants: ['yne'],
          none: 'Cyclic trimerisation requires acetylene (or terminal alkyne) at 873 K.',
          rules: {
            yne: ({n}) => n === 2 ? {to: ['bz', 6], pushes: 'Three ethyne molecules undergo [2+2+2] cyclic trimerisation on hot Fe to form benzene!'} : 'Trimerises to 1,3,5-trialkylbenzene.'
          }
        }),
            rx('Cr₂O₃ / V₂O₅, heat', 'Cr2O3', {
          ok: c => c.T >= 4, need: 'very hot conditions and pressure (10–20 atm)',
          wants: ['alkane'],
          none: 'Aromatisation (dehydrocyclisation) needs an n-alkane of six or more carbons over Cr₂O₃ / V₂O₅ / Mo₂O₃ on Al₂O₃ at 773 K and 10–20 atm.',
          rules: {
            ane: ({n}) => n === 6 ? {to: ['bz', 6], pushes: 'Cyclisation then dehydrogenation (773 K, 10–20 atm, Cr₂O₃/V₂O₅ on Al₂O₃);Hexane loses 4 H₂ to give benzene', mech: () => MC.aromatise(false)}
              : n === 7 ? {to: ['tol', 7], pushes: 'Cyclisation then dehydrogenation (773 K, 10–20 atm, Cr₂O₃/V₂O₅ on Al₂O₃);Heptane loses 4 H₂ to give toluene', mech: () => MC.aromatise(true)}
                : n > 7 ? {note: 'Octane and higher alkanes give xylenes / ethylbenzene, not toluene (NCERT XI Hydrocarbons).'}
                  : {note: 'C₅ and shorter alkanes do not aromatise (no six-membered ring can form without a ring-closing C₆ chain).'}
          }
        }),
            rx('dil. H₂SO₄, steam', 'H3O', {
          ok: heat, need: 'steam heat',
          wants: ['ar'],
          none: 'Used for desulfonation of arylsulfonic acids.',
          rules: {bsa: ar('bz', 'Ipso protonation expels SO₃', () => MC.wheland('H', 'Desulfonation.'))}
        }),
            rx('conc. H₂SO₄ alone, heat', 'H2SO4', {
          ok: heat, need: 'heat',
          wants: ['ar', 'imine'],
          none: 'Used here for aromatic sulfonation.',
          rules: {
            bz: ar('bsa', '2 H₂SO₄ ⇌ SO₃ + H₃O⁺ + HSO₄⁻;The ring π electrons attack SO₃ (zwitterionic σ-complex);HSO₄⁻ removes H⁺ and H₃O⁺ protonates –SO₃⁻ to PhSO₃H (reversible)', () => MC.sulfonation()),
            tol: 'Sulfonation at ortho (low T) and para (high T).',
            poh: 'Sulfonation gives o-phenolsulfonic acid (298 K) or p-phenolsulfonic acid (373 K).',
            an: ar('salph', 'Aniline forms anilinium hydrogensulfate, which rearranges at 453–473 K to sulfanilic acid (exists as a zwitterion)!'),
            anis: 'Sulfonation at ortho/para positions.',
            ketoxime: ({n}) => ({to: ['namide', n], pushes: 'The group anti to –OH migrates to N as water leaves; the nitrilium ion is hydrolysed to an N-alkyl amide (Beckmann rearrangement).', mech: () => MC.beckmann(MC.alk(n - 2), 'CH₃')})
          }
        }),
            rx('NaNO₂, HCl, 0–5 °C', 'HCl NaNO2', {
          setupCond: {T: 0},
          wants: ['am'],
          none: 'Nitrous acid reaction distinguishes 1° aromatic amines (diazonium salt), 1° aliphatic amines (N₂↑ + alcohol), and 2°/3° amines.',
          rules: {
            an: ({cond}) => cond.T <= 0 ? {to: ['dz', 6], pushes: 'N attacks NO⁺;Tautomerisation & loss of water yield cold benzenediazonium chloride!', mech: () => MC.diazo(MC.MOD.Ph)} : cond.T === 1 ? {need: 'cold conditions (ice bath) to stabilise ArN₂⁺ (or heat further to watch it decompose to phenol)', fix: {label: 'Cool to Cold', patch: {T: 0}}} : {to: ['poh', 6], pushes: 'Diazonium ion forms, then decomposes immediately above 5 °C;N₂↑ escapes and water traps Ph⁺ → Phenol!', mech: () => MC.diazoHot()},
            amine: to('ol1', 'Alkyl diazonium ion is unstable even at 0 °C: loses N₂ gas immediately → carbocation → alcohol + alkene!', null, 0, VIS.gas),
            am2: '2° amine reacts with HNO₂ to give a yellow oily N-nitrosamine (R₂N–N=O)!',
            am3: '3° aliphatic amine forms a soluble nitrite salt; 3° aromatic amine (PhNMe₂) undergoes para C-nitrosation!'
          }
        }),
            rx('NaNO₂, H₂SO₄', 'NaNO2 H2SO4', {
          wants: ['poh', 'am'],
          none: 'This acid/nitrite pair makes HNO₂. It diazotises 1° amines, and gives the Liebermann colour test with phenols.',
          rules: {
            poh: {outLabel: 'p-Nitrosophenol → blue-green indophenol dye', pushes: 'Liebermann nitroso reaction: forms p-nitrosophenol → deep green/blue indophenol on excess phenol + H₂SO₄, turning red on dilution and blue on adding NaOH!', mech: () => MC.liebermann(), vis: VIS.liebermann},
            an: ({cond}) => cond.T <= 0 ? {to: ['dz', 6], pushes: 'N attacks NO⁺;Tautomerisation & loss of water yield cold benzenediazonium hydrogen sulfate! The counter-ion here is HSO₄⁻ (the ion is the same).', mech: () => MC.diazo(MC.MOD.Ph)} : cond.T === 1 ? {need: 'cold conditions (ice bath) to stabilise ArN₂⁺ (or heat further to watch it decompose to phenol)', fix: {label: 'Cool to Cold', patch: {T: 0}}} : {to: ['poh', 6], pushes: 'Diazonium ion forms, then decomposes immediately above 5 °C;N₂↑ escapes and water traps Ph⁺ → Phenol!', mech: () => MC.diazoHot()},
            amine: to('ol1', 'Alkyl diazonium ion is unstable even at 0 °C: loses N₂ gas immediately → carbocation → alcohol + alkene!', null, 0, VIS.gas)
          }
        }),
            rx('CuCN', 'CuCN', {
          wants: ['dz'],
          none: 'Sandmeyer cyanation requires an aryldiazonium salt.',
          rules: {dz: ar('pcn', 'Cu(I) transfers 1e⁻;N₂ leaves;Aryl radical captures CN', () => MC.dzm('CN', 'Sandmeyer cyanation.'))}
        }),
            rx('CuBr', 'CuBr', {
          wants: ['dz'],
          none: 'Sandmeyer bromination requires an aryldiazonium salt.',
          rules: {dz: ar('pbr', 'Cu(I) transfers 1e⁻;N₂ leaves;Aryl radical captures Br', () => MC.dzm('Br', 'Sandmeyer bromination.'))}
        }),
            rx('CuCl', 'CuCl', {
          wants: ['dz'],
          none: 'Sandmeyer chlorination requires an aryldiazonium salt.',
          rules: {dz: ar('pcl', 'Cu(I) transfers 1e⁻;N₂ leaves;Aryl radical captures Cl', () => MC.dzm('Cl', 'Sandmeyer chlorination.'))}
        }),
            rx('Cu, HCl', 'Cu HCl', {
          wants: ['dz'],
          none: 'Gattermann reaction replaces –N₂⁺ with Cl/Br using Cu powder + HX.',
          rules: {dz: ar('pcl', 'Gattermann reaction: Cu powder + HCl converts ArN₂⁺ into chlorobenzene + N₂↑', () => MC.dzm('Cl', 'Gattermann reaction.'))}
        }),
            rx('KI', 'KI', {
          wants: ['dz'],
          none: 'Iodide needs NO Cu(I) catalyst to displace N₂⁺ from diazonium salts.',
          rules: {dz: ar('pi', 'Warming ArN₂⁺Cl⁻ with aqueous KI directly replaces –N₂⁺ with –I (iodobenzene + N₂↑)!', () => MC.dzm('I', 'Direct iodination via diazonium salt.'))}
        }),
            rx('HBF₄, heat', 'HBF4', {
          ok: heat, need: 'gentle heating of isolated ArN₂⁺BF₄⁻',
          wants: ['dz'],
          none: 'Balz–Schiemann reaction prepares aryl fluorides from diazonium salts.',
          rules: {dz: ar('pf', 'Balz–Schiemann: precipitates ArN₂⁺BF₄⁻, dry heating decomposes it to Fluorobenzene + BF₃ + N₂↑!')}
        }),
            rx('PhN₂⁺Cl⁻, NaOH (pH 9–10)', 'PhN2 HO', {
          ok: c => c.T <= 1, need: 'ice-cold alkaline (pH 9–10) or weakly acidic (pH 4–5 for aniline) medium',
          wants: ['poh', 'phox', 'an'],
          none: 'Azo coupling requires a strongly activated ring (phenol/phenoxide or aniline).',
          rules: {
            poh: ar('azodye', 'HO⁻ generates phenoxide;Para carbon attacks terminal N of PhN₂⁺ → vivid orange p-hydroxyazobenzene dye!', () => MC.azoCoupling('O⁻'), VIS.azoOrange),
            an: () => ({outLabel: '4-(Phenyldiazenyl)aniline (p-aminoazobenzene)', pushes: 'At pH 4–5 aniline couples para at terminal N of PhN₂⁺; the weakly acidic medium keeps aniline nucleophilic', mech: () => MC.azoCoupling('NH₂'), vis: VIS.azoYellow}),
            phox: ar('azodye', 'Phenoxide para carbon couples with PhN₂⁺ to form orange azo dye!', () => MC.azoCoupling('O⁻'), VIS.azoOrange)
          }
        }),
            rx('Phenol (coupling)', 'PhOH', {
          wants: ['dz'],
          none: 'Diazonium salts couple with phenols/anilines to form azo dyes.',
          rules: {dz: ar('azodye', 'In mildly alkaline medium, phenoxide attacks ArN₂⁺ para to OH → orange azo dye!', () => MC.azoCoupling('O⁻'), VIS.azoOrange)}
        }),
            rx('PhN₂⁺Cl⁻ + benzene', 'HO PhH', {
          wants: ['dz'],
          none: 'Gomberg–Bachmann couples diazonium salts with arenes to make biaryls.',
          rules: {dz: ar('biph', 'Gomberg–Bachmann reaction: aryl radical from diazonium salt couples with benzene to give Biphenyl + N₂↑!', () => MC.gombergBachmann())}
        }),
            rx('HNO₃, H₂SO₄', 'HNO3 H2SO4', {
          wants: ['ar'],
          none: 'Mixed acid nitration requires an aromatic ring.',
          rules: {
            bz: ar('nb', EAS('NO₂⁺'), () => MC.nitrate({subs: [], attack: 0, note: 'NO₂⁺ attacks benzene; all ring positions are equivalent.'})),
            nb: ({cond}) => cond.T < 3
              ? {need: 'hot fuming conditions — one NO₂ strongly deactivates the ring', fix: {label: 'Heat it', patch: {T: 3}}}
              : {to: ['dnb', 6], pushes: 'Deactivated ring slowly nitrates at the meta position under forcing heat → 1,3-Dinitrobenzene!', mech: () => MC.nitrate({subs: [{pos: 0, g: 'NO2'}], attack: 2, note: 'The first NO₂ deactivates and directs the second nitro group meta.'})},
            dnb: 'Two meta-NO₂ groups deactivate the ring so strongly that 1,3,5-trinitrobenzene cannot be made by direct nitration.',
            tol: ar('ntol', 'CH₃ directs ortho/para;H₂SO₄ generates NO₂⁺ (1st nitration)', () => MC.nitrotol()),
            ntol: ({cond}) => cond.T < 2
              ? {need: 'warm conditions — one NO₂ group deactivates the ring', fix: {label: 'Warm it', patch: {T: 2}}}
              : {to: ['dnt', 7], pushes: 'Second nitration is slower due to –NO₂; ortho to CH₃ / meta to NO₂ gives 2,4-Dinitrotoluene!', mech: () => MC.nitrate({subs: [{pos: 0, g: 'CH3'}, {pos: 3, g: 'NO2'}], attack: 1, note: 'Ortho to CH₃ and meta to the existing NO₂ gives 2,4-DNT.'})},
            dnt: ({cond}) => cond.T < 3
              ? {need: 'hot forcing conditions — two NO₂ groups strongly deactivate the ring', fix: {label: 'Heat it', patch: {T: 3}}}
              : {to: ['tnt', 7], pushes: 'Third nitration requires fuming acid and strong heat → 2,4,6-Trinitrotoluene (TNT)!', mech: () => MC.nitrate({subs: [{pos: 0, g: 'CH3'}, {pos: 1, g: 'NO2'}, {pos: 3, g: 'NO2'}], attack: 5, note: 'The last free ortho position to CH₃ is nitrated to give TNT.'})},
            tnt: 'All ortho/para positions to CH₃ are occupied and three NO₂ groups prevent further EAS nitration.',
            poh: {to: ['pcres', 6], pushes: 'Phenol is strongly activated, so one NO₂ group is added per step: this step gives o/p-nitrophenol;To add a second and third NO₂ group, nitrate the product again under warmer, then hotter conditions', mech: () => MC.nitrate({subs: [{pos: 0, g: 'OH'}], attack: 3, note: 'OH strongly directs o/p; the para σ-complex is drawn.'})},
            pcres: ({cond}) => cond.T < 2
              ? {need: 'warm conditions — one NO₂ group deactivates the ring', fix: {label: 'Warm it', patch: {T: 2}}}
              : {to: ['dnp', 6], pushes: '2nd nitration (ortho to OH, meta to NO₂) gives 2,4-Dinitrophenol!', mech: () => MC.nitrate({subs: [{pos: 0, g: 'OH'}, {pos: 3, g: 'NO2'}], attack: 1, note: 'Ortho to OH and meta to the existing para NO₂.'})},
            dnp: ({cond}) => cond.T < 3
              ? {need: 'hot forcing conditions — two NO₂ groups strongly deactivate the ring', fix: {label: 'Heat it', patch: {T: 3}}}
              : {to: ['picr', 6], pushes: '3rd nitration under hot conditions gives 2,4,6-Trinitrophenol (Picric acid)!', mech: () => MC.nitrate({subs: [{pos: 0, g: 'OH'}, {pos: 1, g: 'NO2'}, {pos: 3, g: 'NO2'}], attack: 5, note: 'The final ortho position to OH is nitrated.'})},
            picr: 'All 2, 4, and 6 positions are nitrated and heavily deactivated; no further nitration occurs.',
            anis: {to: ['pnanis', 7], pushes: 'OCH₃ directs ortho/para (lone pair donation);H₂SO₄ generates NO₂⁺;Ring attacks NO₂⁺ mainly at the less hindered para position (some ortho product also forms)', mech: () => MC.nitrate({subs: [{pos: 0, g: 'OCH3'}], attack: 3, note: 'OCH₃ is an ortho/para director; para is favoured by sterics.'})},
            acetan: 'Acetanilide nitrates cleanly at para (protecting NH₂ prevents oxidation & meta-nitration!).',
            pbr: 'Br is deactivating but ortho/para-directing → 4-bromonitrobenzene (major).',
            pcl: 'Cl is deactivating but ortho/para-directing → 4-chloronitrobenzene (major).',
            an: {to: ['mnan', 6], pushes: 'Strong H₂SO₄ protonates NH₂ to meta-directing –NH₃⁺; Ring attack gives mixed meta/para nitroaniline plus oxidation tar.', mech: () => MC.nitrate({subs: [{pos: 0, g: 'NH3'}], attack: 2, note: 'Protonated anilinium (–NH₃⁺) is meta-directing.'})},
            pac: META_DEACT + ' (m-Nitrobenzoic acid.)',
            bald: META_DEACT + ' (m-Nitrobenzaldehyde.)',
            acp: META_DEACT + ' (m-Nitroacetophenone.)',
            bsa: META_DEACT + ' (m-Nitrobenzenesulfonic acid.)'
          }
        }),
            rx('HNO₃ alone', 'HNO3', {
          wants: ['poh', 'ar'],
          none: 'Dilute HNO₃ alone is too weak for benzene, but reacts with strongly activated phenol.',
          rules: {
            poh: ar('pcres', 'Dilute HNO₃ at 298 K gives o- and p-nitrophenol (separated by steam distillation due to intramolecular H-bonding in ortho)!'),
            bz: 'Very slow without H₂SO₄ to protonate HNO₃ and generate NO₂⁺.',
            an: 'Oxidises aniline to tarry products.'
          }
        }),
            rx('Br₂, FeBr₃', 'Br2 FeBr3', {
          wants: ['ar'],
          none: 'Electrophilic aromatic bromination requires an aromatic ring.',
          rules: {
            bz: ar('pbr', EAS('polarised Br–Br'), () => MC.fromSpec('fcBr')),
            tol: MIX_OP,
            anis: 'Gives p-bromoanisole (major) even without catalyst in ethanoic acid.',
            acetan: 'Gives p-bromoacetanilide cleanly (monobromination!).',
            pbr: 'Deactivating, ortho/para-directing → 1,4-dibromobenzene.',
            pcl: 'Deactivating, ortho/para-directing → 1-bromo-4-chlorobenzene.',
            nb: META_DEACT + ' (m-Bromonitrobenzene.)',
            pac: META_DEACT + ' (m-Bromobenzoic acid.)',
            bald: META_DEACT + ' (m-Bromobenzaldehyde.)',
            poh: 'Phenol needs no FeBr₃: Br₂ in CS₂ (273 K) gives monobromo (para major); Br₂ water gives 2,4,6-tribromophenol.',
            an: 'Gives 2,4,6-tribromoaniline in water (protect NH₂ as acetanilide for monobromination).'
          }
        }),
            rx('CH₃Cl, AlCl₃', 'CH3Cl AlCl3', {
          wants: ['ar'],
          none: 'Friedel–Crafts alkylation requires an aromatic ring.',
          rules: {
            bz: ar('tol', EAS('CH₃⁺'), () => MC.wheland('CH₃', 'AlCl₃ activates CH₃Cl.')),
            tol: 'Gives o- and p-xylene (polyalkylation common).',
            anis: 'Alkylation at ortho and para positions (para major).',
            poh: {note: 'AlCl₃ complexes with the phenol O, deactivating the ring; O-alkylation/cleavage dominates rather than clean ring alkylation.', vis: VIS.decol},
            pbr: 'Gives 4-bromotoluene.',
            nb: NO_FC, pac: NO_FC, bald: NO_FC, acp: NO_FC, bsa: NO_FC, pcn: NO_FC, an: {outLabel: 'Ph–NH₂⁺–AlCl₃⁻ (Lewis salt)', pushes: 'Aniline N lone pair coordinates AlCl₃ directly; the strongly deactivating salt blocks Friedel–Crafts ring attack!', mech: () => MC.lewisAdduct()}
          }
        }),
            rx('CH₃COCl, AlCl₃', 'AcCl AlCl3', {
          wants: ['ar'],
          none: 'Friedel–Crafts acylation requires an aromatic ring.',
          rules: {
            bz: ar('acp', EAS('CH₃CO⁺'), () => MC.fromSpec('fcAcyl')),
            tol: 'Gives 4-methylacetophenone (no polyacylation or rearrangement!).',
            anis: 'Gives 4-methoxyacetophenone (para major).',
            poh: {note: 'AlCl₃ complexes with phenol O; O-acylation gives phenyl ethanoate, which on heating undergoes the Fries rearrangement to o/p-hydroxyacetophenone.', vis: VIS.decol},
            pbr: 'Gives 4-bromoacetophenone.',
            nb: NO_FC, pac: NO_FC, bald: NO_FC, acp: NO_FC, bsa: NO_FC, pcn: NO_FC, an: {outLabel: 'Ph–NH₂⁺–AlCl₃⁻ (Lewis salt)', pushes: 'Aniline N lone pair coordinates AlCl₃ directly; the strongly deactivating salt blocks Friedel–Crafts ring attack!', mech: () => MC.lewisAdduct()}
          }
        }),
            rx('CO, HCl, AlCl₃', 'AlCl3 CO HCl', {
          wants: ['bz'],
          none: 'Gattermann–Koch formylation requires benzene or an alkylbenzene.',
          rules: {
            bz: ar('bald', 'CO + HCl + AlCl₃ generate formyl cation HC≡O⁺;Ring attacks to yield Benzaldehyde!', () => MC.wheland('CHO', 'Gattermann–Koch formylation.')),
            tol: 'Gives p-tolualdehyde.'
          }
        }),
            rx('CrO₂Cl₂', 'CrO2Cl2', {
          wants: ['benz'],
          none: 'Etard reaction selectively oxidises methylbenzenes to benzaldehydes.',
          rules: {
            tol: ar('bald', 'CrO₂Cl₂ forms an insoluble brown chromium complex at CH₃;Hydrolysis stops cleanly at Benzaldehyde!')
          }
        }),
            rx('O₂, then H₃O⁺', 'H3O O2', {
          wants: ['benz'],
          none: 'Cumene process requires isopropylbenzene (cumene).',
          rules: {
            cumene: ar('poh', 'O₂ inserts into the weak 3° benzylic C–H to form cumene hydroperoxide;Acid triggers 1,2-phenyl shift to O → Phenol + Acetone!')
          }
        }),
            rx('NaOH, CO₂ (heat, pressure)', 'CO2 HO', {
          ok: heat, need: 'heat and pressure (4–7 atm)',
          wants: ['poh', 'phox'],
          none: 'Kolbe–Schmitt carboxylation needs phenol/phenoxide.',
          rules: {
            poh: ar('sac', 'HO⁻ makes phenoxide;Ortho carbon attacks CO₂;Acidification gives Salicylic acid!', () => MC.kolbe(false)),
            phox: ar('sac', 'Ortho attack on CO₂ → Salicylic acid!', () => MC.kolbe(true))
          }
        }),
            rx('CO₂ (heat, pressure)', 'CO2', {
          ok: heat, need: 'heat and pressure',
          wants: ['phox'],
          none: 'Needs phenoxide as the nucleophile.',
          rules: {phox: ar('sac', 'Ortho attack on CO₂ → Salicylic acid!', () => MC.kolbe(true))}
        }),
            rx('HCHO, HO⁻', 'HCHO HO', {
          wants: ['poh', 'ald'],
          none: 'Condenses with phenol (Novolac/Bakelite) or aldehydes without α-H (Crossed Cannizzaro).',
          rules: {
            poh: 'Lederer–Manasse reaction: forms o- and p-hydroxybenzyl alcohol; further heating with HCHO polymerises to Novolac / Bakelite!',
            bald: 'Crossed Cannizzaro: HCHO is always oxidised to HCOO⁻ (more reactive toward HO⁻), reducing PhCHO to benzyl alcohol!'
          }
        }),
            rx('FeBr₃ or AlCl₃ alone', 'FeBr3', {
          wants: ['ar'],
          none: 'A Lewis acid alone cannot substitute an aromatic ring without an electrophile partner (Br₂, RCl, RCOCl).',
          rules: {
            bz: 'No reaction: FeBr₃ only polarises Br₂; alone it has no electrophile to deliver.',
            tol: 'No reaction without Br₂.',
            pac_ph: friesRule
          }
        }),
            rx('FeBr₃ or AlCl₃ alone', 'AlCl3', {
          wants: ['ar'],
          none: 'A Lewis acid alone cannot react with an arene without an alkyl/acyl halide.',
          rules: {
            bz: 'No reaction: AlCl₃ needs CH₃Cl or CH₃COCl to generate an electrophile.',
            tol: 'No reaction without an alkyl/acyl halide.',
            pac_ph: friesRule
          }
        }),
            rx('NaNO₂ alone', 'NaNO2', {
          wants: ['am'],
          none: 'Without strong acid (HCl/H₂SO₄), nitrite cannot form HONO or NO⁺.',
          rules: {
            an: 'No reaction without acid: NO⁺ never forms.',
            amine: 'No reaction without acid.'
          }
        }),
            rx('Cl₂, AlCl₃', 'AlCl3 Cl2', {
          wants: ['ar'],
          none: 'Chlorination of benzene needs Cl₂ polarised by a Lewis acid (AlCl₃/FeCl₃).',
          rules: {bz: ar('pcl', EAS('polarised Cl–Cl'), () => MC.fromSpec('fcCl'))}
        }),
            rx('Diels–Alder reaction', 'MaleicAnh', {
          ok: c => c.T >= 2 && !c.l,
          need: 'warming (no light needed)',
          wants: ['diene'],
          none: 'Diels–Alder reaction needs a conjugated diene and a dienophile such as maleic anhydride, with warming and no light.',
          rules: {
            diene: () => ({to: ['dael', 8], pushes: 'The diene must adopt the s-cis shape;In one concerted step the diene π electrons and the dienophile π electrons reorganise: two new C–C σ bonds form and the diene\'s central C=C appears between C2 and C3;The two C=O groups of maleic anhydride stay on the same face (cis addition)', mech: () => MC.dielsAlder()})
          }
        }),
            rx('Claisen rearrangement', 'Heat', {
          ok: c => c.T >= 3,
          need: 'strong heating',
          wants: ['ar', 'eth'],
          none: 'Claisen rearrangement requires an allyl phenyl ether and strong heating.',
          rules: {
            apeth: () => ({to: ['oallyl', 9], pushes: 'Heated to about 200 °C, the allyl C=C π bond, the O–CH₂ σ bond and a ring C=C π bond reorganise together in a concerted [3,3] shift;A new C–C bond forms between the allyl terminal carbon and the ortho ring carbon as the O–C bond breaks, giving a non-aromatic ortho-dienone;Tautomerisation of the dienone restores aromaticity and gives 2-allylphenol', mech: () => MC.claisenRe()})
          }
        })
          ];
        },
        named: [
          {order: 13, line: "Aromatisation (reforming)|Cr₂O₃ / V₂O₅, heat|ane|6"},
          {order: 28, line: "Cyclic trimerisation of ethyne|Red-hot Fe tube|yne|2"},
          {order: 45, line: "Cumene process|O₂, then H₃O⁺|cumene"},
          {order: 59, line: "Kolbe–Schmitt reaction|NaOH, CO₂ (heat, pressure)|poh"},
          {order: 62, line: "Azo coupling|PhN₂⁺Cl⁻, NaOH (pH 9–10)|poh"},
          {order: 63, line: "Picric acid synthesis|HNO₃, H₂SO₄|poh|||3"},
          {order: 64, line: "Liebermann nitroso reaction|NaNO₂, H₂SO₄|poh"},
          {order: 70, line: "Etard reaction|CrO₂Cl₂|tol"},
          {order: 71, line: "Gattermann–Koch reaction|CO, HCl, AlCl₃|bz"},
          {order: 92, line: "Diazotisation|NaNO₂, HCl, 0–5 °C|an"},
          {order: 93, line: "Sandmeyer reaction|CuCN|dz"},
          {order: 94, line: "Sandmeyer reaction|CuBr|dz"},
          {order: 95, line: "Sandmeyer chlorination|CuCl|dz"},
          {order: 96, line: "Gattermann reaction|Cu, HCl|dz"},
          {order: 97, line: "Balz–Schiemann reaction|HBF₄, heat|dz"},
          {order: 98, line: "Gomberg–Bachmann reaction|PhN₂⁺Cl⁻ + benzene|dz|2"},
          {order: 99, line: "Nitration (EAS)|HNO₃, H₂SO₄|bz"},
          {order: 100, line: "Nitration (EAS)|HNO₃, H₂SO₄|anis"},
          {order: 101, line: "Halogenation (EAS)|Br₂, FeBr₃|bz"},
          {order: 102, line: "Friedel–Crafts alkylation|CH₃Cl, AlCl₃|bz"},
          {order: 103, line: "Friedel–Crafts acylation|CH₃COCl, AlCl₃|bz"},
          {order: 104, line: "Sulfonation|conc. H₂SO₄ alone, heat|bz"},
          {order: 105, line: "Desulfonation|dil. H₂SO₄, steam|bsa"},
          {order: 113, line: "Beckmann rearrangement|conc. H₂SO₄ alone, heat|ketoxime"},
          {order: 118, line: "Diels–Alder reaction|Diels–Alder reaction|diene"},
          {order: 119, line: "Claisen rearrangement|Claisen rearrangement|apeth"},
          {order: 129, line: "Fries rearrangement|FeBr₃ or AlCl₃ alone|pac_ph|||2"},
          {order: 132, line: "Chlorination (EAS)|Cl₂, AlCl₃|bz"}
        ],
        contrasts: [
          [(o, st) => diazoLab(o, st) && st.T === 0, (o, st) => ({label: 'What if it’s hot?', run: () => {st.T = 3;}})],
          [(o, st) => diazoLab(o, st) && st.T !== 0, (o, st) => ({label: 'What if it’s cold?', run: () => {st.T = 0;}})]
        ],
        selfMult: {"Fittig reaction":2,"Cyclic trimerisation of ethyne":3}
      };
    });
