    PackRegistry.register('carbonyls-cc', ({MG, T}) => {
      const {F, key, mol, join, compile, advanceOne, seq, mk, clone, as, ph} = MG;
      const {
        CORE, MOD, R4, alk, alkEnd, alkSubs, ring, kek, phenol, RING,
        sn2, e2, e2dibr, e2vinyl, sn1, e1, dehyd1, dehyd2, alkene, carbonyl,
        wheland, whelandDir, dzm, across, swap, attack, ox, ozo,
        nitrate, nitrotol, nitro, clemmensen, radicalSite, radicalAlkane,
        hydrideTransfer, epoxideOpen, znDehal, fromSpec
      } = T;

      const wittig = () => mk('Wittig reaction: ylide attacks C=O, closes to a 4-membered oxaphosphetane, and collapses to alkene + Ph₃P=O.',
        'C C -.7 0,O O -.7 1.3,R R -1.9 -.6,Y CH₂ .8 0,P PPh₃ .8 1.4', 'C-O 2,C-R 1,Y-P 1', [
        ['Ylide attacks C=O', 40, '', '', 'Y −,P +', 'Y>C,C-O>O', 'Carbanionic ylide carbon attacks C=O.'],
        ['Betaine / TS ‡', 85, 'Y .4 0,O -.4 1.3', 'C-Y .5,C-O 1.5', '', '', 'O⁻ coordinates phosphorus.'],
        ['Oxaphosphetane', 50, 'Y .6 0,P .6 1.3,O -.6 1.3', 'C-Y 1,C-O 1,O-P 1', '', 'C-O>O-P,Y-P>C-Y', 'Driving force is the strong P=O bond.'],
        ['Alkene + Ph₃P=O', 5, 'Y .7 -.3,O -.6 2.1,P .8 2.1', 'C-Y 2,C-O 0,Y-P 0,O-P 2', '', '', 'C=C replaces C=O cleanly at the exact position.']
      ]);

      const hofmannAmide = () => mk('Hofmann bromamide degradation: N-bromoamide deprotonates, migrates R with loss of Br⁻ to an isocyanate, which hydrolyses to RNH₂ (1 fewer carbon).',
        'R R -1.7 -.3,C C -.5 0,O O -.5 1.3,N N .8 0,B Br 2.1 0,W OH⁻ 2.4 -1.6', 'R-C 1,C-O 2,C-N 1,N-B 1', [
        ['N-Bromoamide anion', 40, '', '', 'N −', 'C-R>N,N-B>B', 'Concerted 1,2-alkyl migration to electron-deficient N as Br⁻ leaves.'],
        ['TS ‡ (migration)', 100, 'R -.3 -.9,B 2.9 0', 'R-C .5,R-N .5,N-B .5,C-N 1.5', '', '', 'Retention of configuration in migrating R.'],
        ['Isocyanate (R–N=C=O)', 30, 'R 1.9 -.3,N .8 0,C -.5 0,B 3.4 .3', 'R-C 0,R-N 1,C-N 2,N-B 0', 'B −', 'W>C,C-N>N', 'HO⁻ attacks the isocyanate carbon.'],
        ['Carbamic acid → RNH₂ + CO₃²⁻', 5, 'W -.5 -1.3,R 2.3 -.4', 'C-N 1,C-W 1', 'N −', '', 'Decarboxylation releases RNH₂ with one carbon fewer.']
      ]);

      const baeyerVilliger = () => mk('Baeyer–Villiger oxidation: peracid adds to ketone, then the better-migrating group (3° > 2° > Ph > 1° > Me) shifts to O as RCOO⁻ leaves.',
        'R R -1.7 -.4,C C -.5 0,M Me -.5 -1.3,O O -.5 1.3,P O 1 0,Q O 2.2 0,A RCO 3.3 .5', 'R-C 1,C-M 1,C-O 2,P-Q 1,Q-A 1', [
        ['Criegee intermediate', 45, 'P .8 -.2,O -.6 1.2', 'C-P 1,C-O 1', 'O −', 'O>C-O,C-R>P,P-Q>Q', 'O⁻ pushes R onto O while the weak O–O bond cleaves.'],
        ['TS ‡ (1,2-shift)', 105, 'R -.2 .6,Q 2.7 -.2', 'C-O 1.5,R-C .5,R-P .5,P-Q .5', '', '', 'Concerted migration with retention.'],
        ['Ester + Carboxylate', 10, 'R .55 1.15,P .7 0,Q 3.1 -.6', 'R-C 0,R-P 1,C-O 2,P-Q 0', 'Q −', '', 'Ketone becomes ester; cyclic ketone becomes lactone.']
      ]);

      const cannizzaro = () => mk('Cannizzaro reaction (no α-H): HO⁻ attacks one aldehyde, then hydride transfers directly to a second aldehyde.',
        'C1 C -1.3 0,O1 O -1.3 1.3,W OH -.2 -1.1,H H -2.4 -.5,C2 C 1.8 0,O2 O 1.8 1.3', 'C1-O1 2,C1-H 1,C2-O2 2', [
        ['Alkoxide adduct forms', 40, 'W -1.3 -1.2', 'C1-O1 1,C1-W 1', 'O1 −', 'O1>C1-O1,C1-H>C2,C2-O2>O2', 'O⁻ pushes hydride onto the second aldehyde.'],
        ['Hydride transfer TS ‡', 110, 'H .2 0', 'C1-O1 1.5,C1-H .5,H-C2 .5,C2-O2 1.5', '', '', 'Rate = k[RCHO]²[HO⁻].'],
        ['Acid + Alcohol', 5, 'H 1.1 -.6', 'C1-O1 2,C1-H 0,H-C2 1,C2-O2 1', 'O2 −', '', 'Disproportionation: one oxidised to carboxylate, one reduced to alcohol.']
      ]);

      const pinacol = () => mk('Pinacol–pinacolone rearrangement: protonated OH leaves to form a 3° carbocation, then a 1,2-methyl/alkyl shift gives a protonated ketone.',
        'C1 C -.7 0,C2 C .7 0,O1 OH -1.2 1.2,O2 OH₂⁺ 1.2 1.2,M Me -1.4 -1.1 .8,N Me 1.4 -1.1 .8,M2 Me -1.4 -1.1 -.8,N2 Me 1.4 -1.1 -.8', 'C1-C2 1,C1-O1 1,C2-O2 1,C1-M 1,C2-N 1,C1-M2 1,C2-N2 1', [
        ['Protonated diol loses H₂O', 40, '', '', 'O2 +', 'C2-O2>O2', 'Leaves at the carbon forming the stabler carbocation.'],
        ['3° Carbocation', 75, 'O2 2.6 1.8', 'C2-O2 0', 'C2 +', 'C1-M>C2,O1>C1-O1', '1,2-Shift + lone pair donation form C=O simultaneously.'],
        ['TS ‡ (1,2-shift)', 95, 'M .1 -1.1', 'C1-M .5,C2-M .5,C1-O1 1.5', '', '', ''],
        ['Pinacolone (ketone)', 10, 'M 1.4 -1.4', 'C1-M 0,C2-M 1,C1-O1 2', 'O1 +', '', 'Deprotonation yields the ketone.']
      ]);

      const claisen = () => mk('Claisen condensation: alkoxide generates an ester enolate, which attacks a second ester and expels EtO⁻ to give a β-keto ester.',
        'Ca CH₂ -1.4 0,C1 C -.2 0,O1 O -.2 1.2,E1 OEt -1.4 -1.1,C2 C 1.9 0,O2 O 1.9 1.2,E2 OEt 3.1 -.6', 'Ca-C1 1,C1-O1 2,C1-E1 1,C2-O2 2,C2-E2 1', [
        ['Ester enolate attacks', 40, '', '', 'Ca −', 'Ca>C2,C2-O2>O2', 'Nucleophilic acyl addition to the second ester.'],
        ['Tetrahedral intermediate', 65, 'Ca .5 0', 'Ca-C2 1,C2-O2 1', 'O2 −', 'O2>C2-O2,C2-E2>E2', 'EtO⁻ is expelled, driven forward by final enolate deprotonation.'],
        ['β-Keto ester', 10, 'E2 4 -1.4', 'C2-O2 2,C2-E2 0', 'E2 −', '', 'Acid work-up yields the neutral β-keto ester.']
      ]);

      const dieckmann = () => mk('Dieckmann condensation (intramolecular Claisen) of diethyl hexanedioate. EtO⁻ removes an α-H from one ester end; the enolate attacks the C=O at the other end of the same chain, closing a five-membered ring; EtO⁻ leaves; the very acidic H between the two C=O groups is removed, which drives the reaction. Acid work-up then gives ethyl 2-oxocyclopentane-1-carboxylate. All six chain carbons are drawn (C1 to C6); each OEt is an ethoxy group. Drawn for n = 10; with n = 11 the ring has six atoms instead of five.',
        'B EtO -2.3 3.0,Ha H -1.2 2.0,Hb H -1.95 .2 .9,C1 C -2.5 1.45,O1 O -3.0 .35,E1 OEt -3.4 2.2,C2 C -1.3 .95,C3 CH₂ -1.09 -.36,C4 CH₂ 0 -1.15,C5 CH₂ 1.09 -.36,C6 C 1.3 .95,O6 O 2.3 .35,E6 OEt 1.3 2.3',
        'C1-O1 2,C1-E1 1,C1-C2 1,C2-Ha 1,C2-Hb 1,C2-C3 1,C3-C4 1,C4-C5 1,C5-C6 1,C6-O6 2,C6-E6 1', [
        ['Setup: diester and ethoxide in ethanol', 30, '', '', 'B −', '', 'Diethyl hexanedioate has an ester group at each end of a four-carbon chain (C1 to C6 drawn). EtO⁻ (top left) is the base, used in dry ethanol. Na⁺ is only a spectator. The chain is drawn open; its two ends will join.'],
        ['Step 1: base removes an α-H', 50, '', '', 'B −', 'B>Ha,C2-Ha>C1-C2,C1-O1>O1', 'EtO⁻ takes one of the two α-hydrogens on C2 (next to the C1 ester). The C–H electrons form C=C and the C=O π pair moves onto oxygen.'],
        ['Ester enolate forms', 28, 'Ha -1.75 2.5', 'C2-Ha 0,B-Ha 1,C1-C2 2,C1-O1 1', 'O1 −', 'C1-C2>C6,C6-O6>O6', 'The enolate (negative on O, resonance onto C2) is stabilised by the ester. EtO⁻ is now EtOH (top left). C2 is now a nucleophile and the C6 ester C=O at the other end of the chain is the electrophile.'],
        ['TS ‡: C2 attacks C6, ring closing', 90, 'C2 -.95 .93,C6 .95 .93,C1 -2.1 1.5,O1 -2.8 .5,E1 -3.0 2.3,Hb -1.0 1.95 .5,O6 2.1 .5,E6 1.2 2.3', 'C2-C6 .5,C1-C2 1.5,C1-O1 1.5,C6-O6 1.5', '', '', 'The two chain ends approach; a five-membered ring (C2 to C6) is forming.'],
        ['Cyclic tetrahedral intermediate', 55, 'C2 -.68 .93,C6 .68 .93,C1 -1.9 1.4,O1 -2.8 .4,E1 -2.9 2.2,O6 1.8 .5,E6 .9 2.25,Hb -.9 1.95', 'C2-C6 1,C1-C2 1,C1-O1 2,C6-O6 1', 'O6 −', 'O6>C6-O6,C6-E6>E6', 'The new C2–C6 bond closes a five-membered ring. C6 is tetrahedral with O⁻ and OEt.'],
        ['Ethoxide leaves: cyclic β-keto ester', 40, 'E6 1.0 2.7,O6 1.9 .6', 'C6-E6 0,C6-O6 2', 'E6 −', 'E6>Hb,C2-Hb>C2-C6,C6-O6>O6', 'C=O re-forms and EtO⁻ leaves. The ring now has a ketone (C6) and an ester (C1) on neighbouring carbons. The remaining H on C2 sits between the two C=O groups, so it is very acidic; EtO⁻ removes it.'],
        ['β-Keto ester enolate (drives the reaction)', 5, 'Hb .2 2.5', 'Hb-E6 1,C2-Hb 0,C2-C6 2,C6-O6 1', 'O6 −', '', 'Removing that acidic H gives a stabilised enolate, which pulls the equilibrium to the right. Acid work-up then protonates it to give ethyl 2-oxocyclopentane-1-carboxylate.']
      ]);

      const michael = () => mk('Michael addition (conjugate 1,4-addition): EtO⁻ deprotonates diethyl malonate to a stabilised enolate, which attacks the β-carbon of benzalacetone and is then protonated. E = CO₂Et (an ethyl ester group).',
        'B EtO⁻ -3.4 -1.6,H H -1.2 .9,Cm CH(E)₂ -2.0 0,E1 CO₂Et -2.7 -.9,E2 CO₂Et -2.7 .9,Cb CH .5 0,Hb H .5 1.2,Ca2 CH 1.7 0,Ha H 1.7 1.2,Ck C 2.9 0,Ok O 3.8 1.2,Me CH₃ 3.7 -1.3,Ph Ph -.2 -1.3,Eto EtOH 5.2 2.5,Hp H 4.5 2.0',
        'Cm-H 1,Cm-E1 1,Cm-E2 1,Cb-Ca2 2,Ca2-Ck 1,Ck-Ok 2,Ck-Me 1,Cb-Ph 1,Cb-Hb 1,Ca2-Ha 1,Eto-Hp 1', [
        ['Setup: malonate, enone and base', 45, '', '', '', '', 'Left: diethyl malonate, CH₂(CO₂Et)₂ (the carbon–hydrogen pair is drawn as CH(CO₂Et)₂ and H). Bottom left: EtO⁻, the base. Right: benzalacetone, the Michael acceptor. Top right: EtOH, the proton source used only in the last step.'],
        ['Enolate forms', 40, '', '', 'B −', 'B>H,Cm-H>Cm-E1', 'EtO⁻ removes the acidic α-H of diethyl malonate to give a stabilised enolate.'],
        ['Conjugate addition', 65, 'H -3.4 1.6,B -4.2 -2.2', 'Cm-H 0,Cm-E1 2,B-H 1', 'Cm −', 'Cm>Cb,Cb-Ca2>Ca2-Ck,Ck-Ok>Ok', 'The enolate carbon attacks the β-carbon of the enone (conjugate 1,4-addition) and the C=C π electrons move onto the carbonyl oxygen.'],
        ['Protonation', 20, 'Cm -1.0 0', 'Cm-Cb 1,Cb-Ca2 1,Ca2-Ck 2,Ck-Ok 1', 'Ok −', 'Hp>Ca2,Eto-Hp>Eto,Ca2-Ck>Ck-Ok', 'The new enolate is protonated by EtOH at carbon to give the Michael adduct.'],
        ['Michael adduct', 5, 'Hp 1.4 1.7,Eto 4.8 2.6', 'Eto-Hp 0,Ca2-Hp 1,Ca2-Ck 1,Ck-Ok 2', '', '', 'Diethyl 2-(3-oxo-1-phenylbutyl)propanedioate (E = CO₂Et).']
      ]);

      const benzilic = () => mk('Benzilic acid rearrangement: hydroxide adds to one benzil C=O to give a tetrahedral alkoxide, then a phenyl group migrates (1,2-aryl shift) to the adjacent carbonyl carbon as the carboxylate forms; the base gives the benzilate and acid work-up yields benzilic acid.',
        'C1 C -.8 0,C2 C .8 0,O1 O -.8 1.3,O2 O .8 1.3,P1 Ph -2.3 0,P2 Ph 2.3 0,W O -1.8 -1.8',
        'C1-C2 1,C1-O1 2,C2-O2 2,C1-P1 1,C2-P2 1', [
        ['Hydroxide adds to benzil', 40, 'W -.9 -1.3', 'C1-O1 1,C1-W 1', 'O1 −', 'W>C1,C1-O1>O1', 'HO⁻ attacks one carbonyl carbon; the C=O π pair moves onto oxygen to give a tetrahedral alkoxide.'],
        ['TS ‡ (1,2-phenyl shift)', 95, 'P1 0 -1.3', 'C1-P1 .5,C2-P1 .5,C1-O1 1.5,C2-O2 1', '', 'C1-P1>C2,O1>C1-O1,C2-O2>O2', 'Phenyl migrates with its bonding pair to the adjacent carbonyl carbon while the alkoxide reforms C=O.'],
        ['Carboxylate + tertiary alkoxide', 10, 'P1 1.7 -1.3,W -1.1 -1.4', 'C1-P1 0,C2-P1 1,C1-O1 2,C2-O2 1', 'O2 −,W −', '', 'The product is the benzilate (carboxylate + tertiary alkoxide); acid work-up protonates both oxygens to give benzilic acid.']
      ]);

      const acetylatePhenol = () => mk('Acid-catalysed nucleophilic acyl substitution (addition–elimination). The phenolic –OH is a weak nucleophile, so the acid catalyst activates the anhydride. Energies shown are schematic.',
        'Me1 CH₃ -2.7 1.7 0,C1 C -1.3 1.5 0,O1 O -1.3 2.8 0,Hc H -1.3 3.9 0,O3 O 0 1.5 0,C2 C 1.3 1.5 0,O2 O 2.1 2.6 0,Me2 CH₃ 2.1 .4 0,Op Ar–O -2.4 .2 0,Hp H -3.4 .8 0,B base -.1 4.2 0',
        'Me1-C1 1,C1-O1 2,C1-O3 1,O3-C2 1,C2-O2 2,C2-Me2 1,Op-Hp 1', [
        ['Anhydride protonated', 45, '', '', 'Hc +', 'C1-O1>Hc', 'H⁺ protonates one C=O oxygen of acetic anhydride, making that carbon more electrophilic. Ar = 2-carboxyphenyl (salicylic acid).'],
        ['Phenol attacks', 75, 'Hc -1.3 3.9,Op -1.8 .8,Hp -2.9 1.3', 'O1-Hc 1', 'O1 +', 'Op>C1,C1-O1>O1', 'The phenolic O lone pair attacks the protonated C=O carbon, giving a tetrahedral intermediate with O⁺–H on the attacking oxygen.'],
        ['Proton transfer', 60, 'Op -1.8 .8,Hp -2.9 1.3', 'Op-C1 1,C1-O1 1', 'Op +', 'Op-Hp>O3', 'Proton moves from the new O⁺–H to the bridging anhydride oxygen, making the acetate portion a good leaving group (acetic acid).'],
        ['Acetic acid leaves', 55, 'Hp 0 2.2,Op -2.2 .6', 'Op-Hp 0,O3-Hp 1', 'O3 +', 'O1>C1-O1,C1-O3>O3', 'C=O re-forms and the C–O bond to the bridging oxygen breaks; CH₃COOH leaves, giving a protonated ester.'],
        ['Deprotonation', 10, 'O3 .9 1.9,C2 2 2,O2 2.9 2.8,Me2 2.8 1.1,Hp .4 2.7', 'C1-O1 2,C1-O3 0,O3-C2 1', 'O1 +', 'O1-Hc>B', 'The protonated ester loses H⁺ to AcOH/H₂O/HSO₄⁻: aspirin forms and H⁺ is regenerated.']
      ]);

      const hvz = () => compile(
        mol('C2 C -1.6 0 0 2 _ CH₂,Ha H -1.6 1.3 0,C1 C -.2 0 0 0,O O .1 1.3 0 0 2,Oh O .8 -.9 0 0 2,Ho H 1.5 -1.4 0,P P 2.6 -.9 0 0 1,Lp Br 3.7 -.9 0 0 3,B1 Br -2.6 -1.5 0 0 3,B2 Br -3.8 -1.5 0 0 3', 'C2-Ha 1,C2-C1 1,C1-O 2,C1-Oh 1,Oh-Ho 1,P-Lp 1,B1-B2 1'),
        [['Acid OH attacks PBr₃ (from P + Br₂)', 45, 70, [['Oh', 'P'], ['P-Lp', 'Lp']], 'Red P + Br₂ make PBr₃, activating OH as a leaving group.'],
        ['Br⁻ attacks C=O', 55, 80, [['Lp', 'C1'], ['C1-O', 'O']], 'Forms tetrahedral intermediate.'],
        ['Acyl bromide forms', 40, 65, [['O', 'C1-O'], ['C1-Oh', 'Oh']], 'HO–PBr₂ leaves, giving R–CH₂–COBr.'],
        ['Acyl bromide enolises', 48, 75, [['O', 'Ha'], ['C2-Ha', 'C2-C1'], ['C1-O', 'O']], 'Unlike the acid itself, acyl bromide readily tautomerises to its nucleophilic enol.'],
        ['α-Bromination', 10, 80, [['O', 'C1-O'], ['C2-C1', 'B1', 'C2'], ['B1-B2', 'B2']], 'Enol C=C attacks Br₂ at the α-carbon; hydrolysis returns α-bromo acid.']],
        new Set(['C1', 'C2']), 'Carboxylic acid, PBr₃ (from P + Br₂) and Br₂.', 'Hell–Volhard–Zelinsky α-halogenation.', 35);

      const wolffKishner = (R = 'R', R2 = 'H') => {
        const m = compile(
        mol(`R C -2.6 0 0 3 _ ${R},C C -1.3 0 0 0 _ C,O O -1.3 1.4 0 0 2,N1 N .4 0 0 0 1,Ha H .4 1.1 0,Hb H .4 -1.1 0,N2 N 1.7 0 0 0 1,Hc H 2.4 .9 0,Hd H 2.4 -.9 0,Ob O 3.4 1.6 0 0 3,Ho H 4.2 1.8 0,Ow O -1.3 -2.3 0 0 2,Hw1 H -2 -2.9 0,Hw2 H -.6 -2.9 0,${R2 === 'H' ? 'Hx H' : 'R2 ' + R2} -1.3 -1.2 0 0 0`,
          `R-C 1,C-O 2,C-${R2 === 'H' ? 'Hx' : 'R2'} 1,N1-N2 1,N1-Ha 1,N1-Hb 1,N2-Hc 1,N2-Hd 1,Ob-Ho 1,Ow-Hw1 1,Ow-Hw2 1`),
        [['Hydrazine attacks C=O', 45, 75, [['N1', 'C'], ['C-O', 'O']], 'NH₂NH₂ nucleophilically adds to the carbonyl carbon.'],
        ['Proton shift → Carbinolamine', 35, 55, [['O', 'Ha'], ['N1-Ha', 'N1']], 'Proton transfers from N to O⁻.'],
        ['HO⁻ leaves → Iminium', 50, 75, [['N1', 'C-N1'], ['C-O', 'O']], 'N lone pair expels OH⁻ to form C=N⁺H.'],
        ['Hydrazone (C=N–NH₂)', 30, 50, [['O', 'Hb'], ['N1-Hb', 'N1']], 'OH⁻ removes N–H, giving the hydrazone + H₂O.'],
        ['KOH removes terminal N–H', 55, 85, [['Ob', 'Hc'], ['N2-Hc', 'N1-N2'], ['C-N1', 'C']], 'Strong base deprotonates NH₂; π electrons shift onto carbon.'],
        ['Carbon protonated', 35, 55, [['C', 'Hw1'], ['Ow-Hw1', 'Ow']], 'Water protonates carbanion: R–CH₂–N=NH.'],
        ['Second N–H removed: N₂↑ leaves', 60, 100, [['Ow', 'Hd'], ['N2-Hd', 'N1-N2'], ['C-N1', 'C']], 'N₂ gas escapes irreversibly, leaving R–CH₂⁻.'],
        ['Alkane formed', 5, 40, [['C', 'Hw2'], ['Ow-Hw2', 'Ow']], 'Carbanion takes H⁺ to form the alkane (HO⁻ regenerated).']],
        new Set(['R', 'C']), 'Carbonyl (R–CH=O), hydrazine (NH₂NH₂), KOH and water.', 'Wolff–Kishner reduction: C=O → hydrazone → alkane + N₂↑.', 35);
        // Spread the heavy framework, keep valid bond lengths, and stage depth per frame.
        const cx = 1.0, cy = 0.1, S = 1.15;
        const isKet = R2 !== 'H', sub = isKet ? 'R2' : 'Hx';
        const ids = Object.keys(m.f[0].p);
        const hs = ['Ha', 'Hb', 'Hc', 'Hd', 'Hw1', 'Hw2'];
        if (!isKet) hs.push('Hx');
        const order = (fr, u, v) => {
          const b = fr.b || {};
          return b[u + '-' + v] ?? b[v + '-' + u] ?? 0;
        };
        const zBase = {R: -.10, C: 0, O: .08, N1: .34, N2: .44, Ob: -.48, Ho: -.58, Ow: -.54};
        const zOf = (id, i) => {
          if (id === sub) return (isKet && i === 5) ? .90 : (!isKet && i === 5) ? .55 : i === 6 ? -.05 : -.10;
          if (id === 'Ha') return i <= 2 ? .34 : i === 3 ? .80 : .12;
          if (id === 'Hb') return i <= 6 ? .34 : i === 7 ? .95 : .12;
          if (id === 'Hc') return i <= 8 ? .46 : i === 9 ? -1.0 : -.50;
          if (id === 'Hd') return i <= 12 ? .44 : i === 13 ? -.95 : -.56;
          if (id === 'Hw1') return i <= 10 ? -.54 : i === 11 ? -.95 : -.35;
          if (id === 'Hw2') return i <= 12 ? -.54 : (i === 13 || i === 14) ? -.94 : i === 15 ? -.95 : -.10;
          return zBase[id] ?? 0;
        };
        m.f.forEach((fr, i) => {
          const P = fr.p;
          for (const id of ids) {
            const q = P[id];
            P[id] = [cx + (q[0] - cx) * S, cy + (q[1] - cy) * S, zOf(id, i)];
          }
          // Keep N–N inside the geometry guard's tolerance.
          {
            const p1 = P.N1, p2 = P.N2, d = [p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]];
            const D = Math.hypot(...d);
            if (D > 1.20) { const k = 1.20 / D; for (let j = 0; j < 3; j++) p2[j] = p1[j] + d[j] * k; }
          }
          // Keep the aldehyde H / ketone R2 clear of the incoming hydrazine, then swing it up.
          {
            const C = P.C;
            let ang, rad;
            if (i <= 4) { ang = -90; rad = isKet ? 1.52 : 1.13; }
            else if (i === 5) { if (isKet) { ang = 90; rad = .75; } else { ang = 20; rad = .90; } }
            else if (i === 6) { ang = 65; rad = isKet ? 1.52 : 1.13; }
            else if (i <= 10) { ang = 75; rad = isKet ? 1.52 : 1.13; }
            else if (i === 11) { ang = 85; rad = isKet ? 1.52 : 1.13; }
            else { ang = 90; rad = isKet ? 1.52 : 1.13; }
            const a = ang * Math.PI / 180;
            P[sub] = [C[0] + rad * Math.cos(a), C[1] + rad * Math.sin(a), zOf(sub, i)];
          }
          // Re-anchor hydrogens at valid bond lengths; bridging H's arc through their ±z transfer.
          for (const id of hs) {
            if (id === sub && id === 'Hx') continue;
            const nbs = ids.filter(o => o !== id && order(fr, id, o) > .05 && !hs.includes(o) && o !== 'R2');
            if (!nbs.length) continue;
            if (nbs.length >= 2) {
              let sx = 0, sy = 0, sw = 0;
              for (const o of nbs) {
                const w = order(fr, id, o);
                sx += P[o][0] * w; sy += P[o][1] * w; sw += w;
              }
              P[id] = [sx / sw, sy / sw, zOf(id, i)];
            } else {
              const A = nbs[0];
              let dx = P[id][0] - P[A][0], dy = P[id][1] - P[A][1];
              if (A === 'N2' && (id === 'Hc' || id === 'Hd')) {
                const ux = P.N1[0] - P.N2[0], uy = P.N1[1] - P.N2[1];
                const ur = Math.hypot(ux, uy) || 1;
                const a = Math.atan2(-uy / ur, -ux / ur) + (id === 'Hc' ? 40 : -40) * Math.PI / 180;
                dx = Math.cos(a); dy = Math.sin(a);
              }
              if (id === 'Hw1' && i >= 12) { dx = 0; dy = -1; }
              if (id === 'Hw2' && i >= 16) { dx = 1; dy = 0; }
              const r = Math.hypot(dx, dy) || 1; dx /= r; dy /= r;
              const dz = zOf(id, i) - P[A][2];
              const rh = Math.sqrt(Math.max(.35 * .35, 1.13 * 1.13 - dz * dz));
              P[id] = [P[A][0] + dx * rh, P[A][1] + dy * rh, zOf(id, i)];
            }
          }
        });
        return m;
      };

      const benzoin = () => compile(
        mol('P1 C -2.5 0 0 3 _ Ph,C1 C -1.2 0 0 0,O1 O -1.2 1.3 0 0 2,H1 H -1.4 -1.1 0,CN C -.1 -1.8 0 0 1 CN⁻,P2 C 2.8 0 0 3 _ Ph,C2 C 1.5 0 0 1,O2 O 1.5 1.3 0 0 2', 'P1-C1 1,C1-O1 2,C1-H1 1,P2-C2 1,C2-O2 2'),
        [['CN⁻ attacks PhCHO', 40, 65, [['CN', 'C1'], ['C1-O1', 'O1']], 'Cyanide attacks first benzaldehyde.'],
        ['Proton shift (Umpolung)', 45, 75, [['O1', 'H1'], ['C1-H1', 'C1']], 'Acidic C–H shifts to O, creating a resonance-stabilised carbanion!'],
        ['C–C bond forms', 35, 80, [['C1', 'C2'], ['C2-O2', 'O2']], 'Carbanion attacks second PhCHO.'],
        ['Proton transfer', 25, 45, [['O2', 'H1'], ['O1-H1', 'O1']], 'Proton shifts between oxygens.'],
        ['CN⁻ leaves → Benzoin', 10, 60, [['O1', 'C1-O1'], ['C1-CN', 'CN']], 'Catalyst CN⁻ is expelled, yielding Benzoin.']],
        new Set(['P1', 'P2']), 'Two benzaldehyde molecules + catalytic CN⁻.', 'Benzoin condensation (umpolung catalysis).', 35);

      const carbylamine = () => compile(
        mol('Cc C 1.2 0 0 0,Hc H 1.2 1.1 0,Cl1 Cl 2.2 -.55 .4,Cl2 Cl .2 -.55 .4,Cl3 Cl 1.2 -.6 -1.1,R C -2.2 0 0 3 _ R,N N -.9 0 0 0 1,H1 H -.3 .9 0,H2 H -.3 -.9 0,B1 O 2.6 2 0 0 3,Hb1 H 3.3 2.3 0,B2 O -.4 2.2 0 0 3,Hb2 H -.4 3 0,B3 O -.4 -2.2 0 0 3,Hb3 H -.4 -3 0', 'Cc-Hc 1,Cc-Cl1 1,Cc-Cl2 1,Cc-Cl3 1,R-N 1,N-H1 1,N-H2 1,B1-Hb1 1,B2-Hb2 1,B3-Hb3 1'),
        [['CHCl₃ deprotonated by HO⁻', 45, 65, [['B1', 'Hc'], ['Cc-Hc', 'Cc']], 'Base removes acidic C–H of chloroform to form ⁻CCl₃.'],
        ['Dichlorocarbene (:CCl₂) forms', 60, 85, [['Cc-Cl1', 'Cl1']], 'α-Elimination of Cl⁻ creates electrophilic :CCl₂.'],
        ['1° Amine attacks :CCl₂', 45, 70, [['N', 'Cc']], 'Amine lone pair attacks empty p orbital of :CCl₂.'],
        ['First HCl eliminated', 35, 70, [['B2', 'H1'], ['N-H1', 'N-Cc'], ['Cc-Cl2', 'Cl2']], 'Forms C=N intermediate.'],
        ['Second HCl → Isocyanide', 10, 70, [['B3', 'H2'], ['N-H2', 'N-Cc'], ['Cc-Cl3', 'Cl3']], 'Triple-bonded R–N⁺≡C⁻ forms (foul odour).']],
        new Set(['R']), '1° amine, chloroform (CHCl₃) and three HO⁻.', 'Carbylamine test (1° amines only).', 40);

      const gabriel = () => compile(
        mol('N N -.8 0 0 0 2,C1 C -1.9 .8 0 1 _ C=O,C2 C -1.9 -.8 0 1 _ C=O,C C 1.2 0 0 2 _ CH₂,R C 2.4 0 0 3 _ R,Br Br 2.3 1.2 0', 'N-C1 1,N-C2 1,C-R 1,C-Br 1'),
        [['SN2 by phthalimide N⁻', 10, 80, [['N', 'C'], ['C-Br', 'Br']], 'Phthalimide anion attacks 1° R–Br backside; hydrolysis/hydrazinolysis then frees pure 1° RNH₂.']],
        new Set(['C1', 'C2']), 'Potassium phthalimide + 1° alkyl bromide.', 'Gabriel phthalimide synthesis (zero over-alkylation).', 40);

      const aliphaticDiazo = () => compile(
        mol('R C -.8 0 0 3 _ R,N1 N .6 0 0 0 _,N2 N 1.8 0 0 0 _,Ow O -2.5 0 0 0 2,Hw1 H -3.1 .9 0,Hw2 H -3.1 -.9 0', 'R-N1 1,N1-N2 3,Ow-Hw1 1,Ow-Hw2 1'),
        [['N₂ gas escapes immediately', 75, 95, [['R-N1', 'N1']], 'Alkyl diazonium ions are unstable even at 0 °C: N₂ leaves to give a carbocation.'],
        ['Water traps R⁺ → Alcohol', 10, 50, [['Ow', 'R']], 'Water captures the carbocation (yielding alcohol + minor alkene).']],
        new Set(['N1', 'N2']), 'Unstable alkyldiazonium ion + water.', 'Unlike aryl diazonium salts, alkyl diazonium ions decompose immediately.', 45);

      const decarboxylation = () => {
        const m = mk('Soda-lime decarboxylation: RCOOH + 2 NaOH → R–H + Na₂CO₃ + H₂O. OH⁻ abstracts the acid proton; the carboxylate decarboxylates to R⁻; CO₂ is captured as bicarbonate then carbonate; both Na⁺ pair with the carbonate; water finally protonates R⁻.',
          'R R -3.0 .5,C C -1.9 .5,O1 O -1.35 1.6,O2 O -1.35 -.6,Ho H -2.1 -1.26,O3 O -2.2 -2.65,H3 H -1.25 -2.6,Na1 Na -.15 -2.25,O4 O 1.45 -.9,H4 H 2.3 -.65,O5 O 2.95 -1.65,H5 H 3.45 -2.4,Na2 Na 3.35 2.35',
          'R-C 1,C-O1 2,C-O2 1,O2-Ho 1,O3-H3 1,O4-H4 1,O5-H5 1', [
          ['Carboxylic acid + soda lime', 35, '', '', 'Na1 +,Na2 +,O3 −,O4 −,O5 −', 'O3>Ho,O2-Ho>O2', 'Soda lime supplies Na⁺ and OH⁻. OH⁻ removes the acidic proton from RCOOH; Na⁺ moves toward the hydroxyl O–H.'],
          ['O–H begins to break (O δ−, H δ+)', 55, 'Na1 -.42 -1.72,O3 -2.55 -2.55,H3 -1.62 -2.72,Ho -2.36 -1.35', 'O2-Ho .5,O3-Ho .5', 'Na1 +,Na2 +,O2 δ−,Ho δ+,O3 −,O4 −,O5 −', '', 'The acid O–H stretches: O δ− and H δ+; OH⁻ approaches H⁺ while Na⁺ moves toward the carboxylate oxygen.'],
          ['Carboxylate Na⁺ ion pair + H₂O', 30, 'Na1 -.45 -1.35,O3 -2.6 -2.0,H3 -1.6 -1.91,Ho -2.92 -1.12', 'O2-Ho 0,O3-Ho 1', 'Na1 +,Na2 +,O2 −,O4 −,O5 −', '', 'H⁺ joins OH⁻ to give H–O–H; the carboxylate O⁻ and Na⁺ sit side by side as an ion pair (no bond line).'],
          ['Carboxylate delocalises; R–C weakens (R δ−)', 55, '', 'C-O1 1.5,C-O2 1.5,R-C .5', 'Na1 +,Na2 +,R δ−,O2 δ−,O4 −,O5 −', 'O1>C-O1,O2>C-O2,R-C>R', 'Both C–O bonds become partial (solid + dotted) and R–C also becomes dotted; R δ− develops as CO₂ prepares to leave.'],
          ['CO₂ expelled as O=C=O → R⁻', 80, 'C 1.5 1.3,O1 2.02 2.32,O2 .98 .28', 'R-C 0,C-O1 2,C-O2 2', 'Na1 +,Na2 +,R −,O4 −,O5 −', '', 'The carboxylate becomes linear O=C=O and moves out; the carbanion R⁻ is left behind.'],
          ['Na⁺ pairs with R⁻ (side by side)', 45, 'Na1 -2.0 .5', '', 'Na1 +,Na2 +,R −,O4 −,O5 −', 'O4>C', 'Na⁺ moves toward R⁻ and sits beside it without a bond line; another OH⁻ attacks the carbon of CO₂.'],
          ['Bicarbonate forms: O=C(O⁻)–OH', 35, 'O2 .35 1.24,O4 2.15 .29,H4 1.58 -.46', 'C-O1 2,C-O2 1,C-O4 1', 'Na1 +,Na2 +,R −,O2 −,O5 −', 'O5>H4,O4-H4>O4', 'OH⁻ bonds to the carbon of CO₂ to give normal bicarbonate: one solid C=O, solid C–O⁻ and solid C–OH. The next OH⁻ takes the O–H proton.'],
          ['Bicarbonate O–H breaks (O δ−, H δ+)', 55, 'O5 1.55 -1.8 .32,H5 2.45 -1.95 .2,H4 1.36 -.59 .45', 'O4-H4 .5,O5-H4 .5', 'Na1 +,Na2 +,R −,O2 −,O4 δ−,H4 δ+,O5 −', '', 'The bicarbonate O–H stretches: O δ− and H δ+; the incoming OH⁻ captures H⁺ to become H–O–H.'],
          ['Carbonate forms (three partial C–O bonds, 2−) + H₂O', 25, 'O5 .55 -1.55 .65,H5 1.15 -2.29 .4,H4 1.15 -.72 .95', 'C-O1 1.5,C-O2 1.5,C-O4 1.5,O4-H4 0,O5-H4 1', 'Na1 +,Na2 +,R −,C 2−', '', 'Deprotonation gives carbonate: three equivalent partial C–O bonds (solid + dotted) and 2− charge, plus a second H₂O.'],
          ['One Na⁺ sits beside carbonate', 35, 'Na2 3.25 .55', '', 'Na1 +,Na2 +,R −,C 2−', '', 'One Na⁺ moves in and sits beside the carbonate ion.'],
          ['Other Na⁺ leaves R⁻ and pairs with carbonate', 40, 'Na1 -.55 1.15', '', 'Na1 +,Na2 +,R −,C 2−', '', 'The other Na⁺ leaves R⁻ and sits beside the carbonate on the opposite side; R⁻ is left free.'],
          ['Water O–H breaks; H⁺ joins R⁻ (O δ−, H δ+)', 55, 'R -3.2 .55 0,O3 -2.75 -2.08 -.25,H3 -1.78 -2.09 -.38,Ho -2.58 -.68 .18', 'O3-Ho .5,R-Ho .5', 'Na1 +,Na2 +,C 2−,R δ−,O3 δ−,Ho δ+', 'R>Ho,O3-Ho>O3', 'One H₂O loses H⁺ with O δ− and H δ+; the proton joins R⁻ to form R–H.'],
          ['Alkane R–H + HO⁻ + Na₂CO₃', 5, 'Ho -2.1 .55 .5,O3 -2.9 -2.15 -.5,H3 -1.95 -2.25 -.8', 'O3-Ho 0,R-Ho 1', 'Na1 +,Na2 +,C 2−,O3 −', '', 'Protonation of R⁻ gives the alkane with one fewer carbon; HO⁻ remains beside Na₂CO₃ and the other H₂O stays neutral.']
        ]);
        // The two later OH⁻ ions enter at steps 4 and 5 (parked until then).
        const showAt = {O4: 5, H4: 5, O5: 6, H5: 6};
        m.f.forEach((fr, i) => {
          const hid = Object.keys(showAt).filter(id => i < showAt[id]);
          if (hid.length) fr.h = hid;
        });
        return m;
      };
      const hunsdiecker = () => mk('Hunsdiecker radical decarboxylative bromination.',
        'R R -1.8 0,C C -.5 0,O1 O .3 1.1,O2 O .3 -1.1,B1 Br 1.6 -1.1,B2 Br 2.9 -1.1', 'R-C 1,C-O1 2,C-O2 1,O2-B1 1', [
        ['Acyl hypobromite (RCOOBr)', 40, '', '', '', [['O2-B1>B1'], {head: 'half'}], 'Heat/light homolyses weak O–Br bond into RCOO• + Br•.'],
        ['Carboxyl radical loses CO₂', 75, 'B1 2.2 -1.9', 'O2-B1 0,R-C .5,C-O2 1.5', 'O2 •,B1 •', [['R-C>R,O2>C-O2'], {head: 'half'}], 'Decarboxylation leaves alkyl radical R• + CO₂↑.'],
        ['Alkyl radical traps Br', 50, 'R -2 0,C 1.4 1.6,O1 2.2 2.4,O2 2.2 .8,B1 -.6 0', 'R-C 0,C-O2 2', 'R •,B1 •', [['R>B1'], {head: 'half'}], 'R• abstracts Br to form R–Br (1 fewer carbon).'],
        ['Bromoalkane (1 fewer C)', 5, 'R -1.3 0,B1 0 0', 'R-B1 1', '', '', 'CO₂ gas escapes, driving the reaction.']
      ]);

      const kolbeElec = (R = 'R') => mk('Kolbe electrolysis: 2 RCOOH + 2 NaOH / KOH → 2 RCOOM + 2 H₂O (M = Na or K). The base deprotonates both carboxylic acids to give carboxylate ion pairs; at the anode each RCOO⁻ loses one electron from its anionic O to form RCOO•, which decarboxylates to R• + CO₂; two R• radicals couple to R–R (2(n−1) carbons). Cathode (not drawn): 2 H₂O + 2 e⁻ → H₂ + 2 OH⁻.',
        `RA ${R} -3.25 .75,CA C -2.0 .75,O1A O -2.0 1.90,O2A O -2.0 -.40,HoA H -2.62 -1.18,Oa O -4.0 -2.55,Ha H -4.0 -3.55,MA M -4.85 -2.05,RB ${R} 3.25 .75,CB C 2.0 .75,O1B O 2.0 1.90,O2B O 2.0 -.40,HoB H 2.62 -1.18,Ob O 4.0 -2.55,Hb H 4.0 -3.55,MB M 4.85 -2.05,Anode A 0 2.9`,
        'RA-CA 1,CA-O1A 2,CA-O2A 1,O2A-HoA 1,Oa-Ha 1,Oa-HoA 0,RB-CB 1,CB-O1B 2,CB-O2B 1,O2B-HoB 1,Ob-Hb 1,Ob-HoB 0,RA-RB 0', [
        ['Two carboxylic acids + NaOH / KOH', 35, '', '', 'MA +,Oa −,MB +,Ob −', 'Oa>HoA,O2A-HoA>O2A,Ob>HoB,O2B-HoB>O2B', 'Both acids have an O–H (not O⁻). Each OH⁻ takes the acidic H⁺ while M⁺ (Na⁺ or K⁺) moves toward the carboxylate O; both sides react simultaneously.'],
        ['Both O–H bonds stretch (O δ−, H δ+)', 55, 'HoA -2.85 -1.25,Oa -3.70 -2.10,Ha -4.32 -2.88,MA -4.10 -.80,HoB 2.85 -1.25,Ob 3.70 -2.10,Hb 4.32 -2.88,MB 4.10 -.80', 'O2A-HoA .5,Oa-HoA .5,O2B-HoB .5,Ob-HoB .5', 'MA +,O2A δ−,HoA δ+,Oa −,MB +,O2B δ−,HoB δ+,Ob −', '', 'Both acid O–H bonds stretch: acid O δ−, H δ+; OH⁻ takes H⁺ while M⁺ moves side by side with the carboxylate oxygen.'],
        ['Two carboxylate ion pairs + 2 H₂O', 30, 'HoA -3.40 -2.05,Oa -4.0 -2.85,Ha -3.40 -3.65,MA -3.15 -.50,HoB 3.40 -2.05,Ob 4.0 -2.85,Hb 3.40 -3.65,MB 3.15 -.50', 'O2A-HoA 0,Oa-HoA 1,O2B-HoB 0,Ob-HoB 1', 'MA +,O2A −,MB +,O2B −', '', 'H⁺ joins OH⁻ to give H–O–H on both sides. Each carboxylate O⁻ sits side by side with M⁺ as an ion pair (no bond line).'],
        ['M⁺ leaves; anionic O fishhooks into anode A', 45, 'MA -4.75 -.45,MB 4.75 -.45', '', 'MA +,O2A −,MB +,O2B −', [['O2A>Anode,O2B>Anode'], {head: 'half'}], 'The M⁺ ions leave the carboxylate ion pairs and stay aside. The fishhook into anode A comes from the anionic O of each carboxylate, not from the metal cation.'],
        ['Carboxyl radicals R–C(=O)–O•', 60, '', '', 'MA +,MB +,O2A •,O2B •', [['RA-CA>RA,O2A>CA-O2A,RB-CB>RB,O2B>CB-O2B'], {head: 'half'}], 'Each carboxylate loses one electron from its anionic O to anode A, giving RCOO•. Fishhooks now form the second C=O and break the R–C bond.'],
        ['CO₂ leaves (−z); R• radicals come forward (+z)', 55, 'RA -1.0 .1 .8,RB 1.0 .1 .8,CA -2.85 1.55 -1.2,O1A -2.85 2.65 -1.2,O2A -2.85 .45 -1.2,CB 2.85 1.55 -1.2,O1B 2.85 2.65 -1.2,O2B 2.85 .45 -1.2', 'RA-CA 0,RB-CB 0,CA-O2A 2,CB-O2B 2', 'MA +,MB +,RA •,RB •', [['RA>RA-RB,RB>RA-RB'], {head: 'half'}], 'Homolytic decarboxylation gives linear O=C=O, which leaves behind the plane (−z), and R• radicals, which move toward the viewer (+z). Their single electrons pair to form R–R.'],
        ['Symmetrical alkane R–R + 2 CO₂', 5, 'RA -.65 .1 .85,RB .65 .1 .85', 'RA-RB 1', 'MA +,MB +', '', 'Anode: 2 RCOO⁻ → R–R + 2 CO₂ + 2 e⁻. Cathode (not drawn): 2 H₂O + 2 e⁻ → H₂ + 2 OH⁻. M⁺ and the two H₂O molecules remain as spectators.']
      ]);

      const wurtzCoupling = (isAryl, R1 = isAryl ? 'Ph' : 'R', R2 = isAryl ? 'Ph' : 'R') => {
        if (isAryl) return mk('Fittig / Wurtz–Fittig / Ullmann coupling on active metal. Path debated (radical vs organosodium); simplified here.',
          `R1 ${R1} -2.2 0,B1 Br -.9 0,R2 ${R2} 2.2 0,B2 Br .9 0,M1 Na/Cu -1.8 -1.7,M2 Na/Cu 1.8 -1.7`,
          'R1-B1 1,R2-B2 1', [
          ['Two R–X and two metal atoms', 40, '', '', '', [['M1>B1,R1-B1>B1'], {head: 'half'}], 'Metal transfers an electron to cleave C–X.'],
          ['Radical pair + X⁻', 70, 'R1 -1.4 0,B1 -2.3 1.2', 'R1-B1 0', 'R1 •,B1 −,M1 +', [['M2>B2,R2-B2>B2'], {head: 'half'}], 'A second electron transfer gives an organosodium species / radical pair.'],
          ['Coupling TS ‡', 95, 'R1 -.6 0,R2 .6 0,B1 -2.4 1.5,B2 2.4 1.5', 'R1-R2 .5,R1-M1 0', '', '', 'Two groups couple to form a new C–C bond.'],
          ['Coupled product + 2 M–X', 5, 'R1 -.6 0,R2 .6 0', 'R1-R2 1', 'B1 −,B2 −', '', 'New C–C bond formed; metal halides precipitate.']
        ]);
        return mk('Wurtz reaction: single-electron transfer first gives R• + Na⁺X⁻, then a second Na gives organosodium R⁻Na⁺, which attacks the other R–X to form R–R and Na⁺X⁻.',
          `R1 ${R1} -1.45 .3,B1 Br -2.8 .3,R2 ${R2} 1.45 .3,B2 Br 2.8 .3,M1 Na -2.35 -1.65,M2 Na -.4 1.95`,
          'R1-B1 1,R2-B2 1', [
          ['Two R–X molecules and two Na atoms', 40, '', '', '', [['M1>B1,R1-B1>R1,R1-B1>B1'], {head: 'half'}], 'Na transfers one electron to R–X: the C–X bond cleaves to give R• and Na⁺X⁻.'],
          ['Step 1 — R• + Na⁺X⁻', 58, 'R1 -1.5 .25,B1 -1.8 -1.4,M1 -2.65 -1.4', 'R1-B1 0', 'R1 •,B1 −,M1 +', [['M2>R1'], {head: 'half'}], 'One R–X becomes R•; X⁻ pairs with Na⁺. The second Na atom now gives an electron to R•.'],
          ['Step 2 — organosodium R⁻Na⁺', 48, 'M2 -1.5 1.55', 'R1-M2 1', 'R1 −,M2 +,B1 −,M1 +', 'R1>R2,R2-B2>B2', 'R• takes an electron from the second Na to give organosodium R⁻Na⁺. R⁻ then attacks the other R–X.'],
          ['TS ‡ — R⁻ attacks R–X; Na⁺ pairs with X⁻', 95, 'R1 -.75 .3,R2 .75 .3,B2 1.95 .15,M2 2.8 .55', 'R1-R2 .5,R1-M2 0,R2-B2 .5', 'R1 δ−,R2 δ+,B2 δ−,M2 +,B1 −,M1 +', '', 'The carbanion R⁻ joins the electron-poor carbon Rδ+ as C–X breaks; Na⁺ leaves with X⁻.'],
          ['Step 3 — alkane R–R + 2 Na⁺X⁻', 5, 'R1 -.7 .3,R2 .7 .3,B2 1.85 -1.4,M2 2.7 -1.4', 'R1-R2 1,R2-B2 0', 'B1 −,M1 +,B2 −,M2 +', '', 'R–R forms; both Na⁺ ions are paired with X⁻ (2 NaX).']
        ]);
      };

      function aldol() {
        const g = mol('Ca C -1.6 .2 0 2 _ CH₂,C1 C -.3 0 0 1 _ CH,O1 O .5 .9 0,Ha H -1.8 1.3 .5,Ow O -2.9 2.2 0 0 3,Hw H -3.7 2.4 0,C2 C 2.6 -.2 0 1 _ CH,O2 O 3.4 .7 0,Cb C 2.9 -1.5 0 3 _ CH₃', 'Ca-C1 1,C1-O1 2,Ca-Ha 1,Ow-Hw 1,C2-O2 2,C2-Cb 1');
        const st = [
          ['Enolate forms', 45, 70, [['Ow', 'Ha'], ['Ca-Ha', 'Ca-C1'], ['C1-O1', 'O1']], 'HO⁻ takes the α-H to form the enolate (O⁻–CH=CH₂).'],
          ['C–C bond forms', 30, 80, [['O1', 'C1-O1'], ['Ca-C1', 'C2', 'Ca'], ['C2-O2', 'O2']], 'The enolate carbon attacks the C=O of a second ethanal.'],
          ['Alkoxide protonated: aldol', 20, 45, [['O2', 'Ha'], ['Ow-Ha', 'Ow']], 'HO⁻ is regenerated (catalyst). Product: 3-hydroxybutanal.']
        ];
        const m = compile(g, st, new Set(), 'Two ethanal molecules and the catalyst HO⁻.', 'Aldol addition: base catalysis.', 35);
        const first = m.f[0];
        const setup = {title: 'Setup: two ethanal + HO⁻ (catalyst)', e: first.e, p: JSON.parse(JSON.stringify(first.p)), b: {...first.b}, note: 'Aq. NaOH (dilute, cold): HO⁻ is the base. One ethanal will be the nucleophile, the other the electrophile.', q: {...first.q}};
        return {...m, f: [setup, ...m.f]};
      }

      function claisenSchmidtEthanal() {
        const g = mol('Ca C -1.6 .2 0 1 _ CH₂,Hb H -1.5 -1 0,Ha H -1.8 1.3 .5,C1 C -.3 0 0 1 _ CH,O1 O .5 .9 0,Ow O -2.9 2.2 0 0 3,Hw H -3.7 2.4 0,C2 C 2.6 -.2 0 1 _ CH,O2 O 3.4 .7 0,Cb C 2.9 -1.5 0 3 _ Ph', 'Ca-C1 1,Ca-Ha 1,Ca-Hb 1,C1-O1 2,Ow-Hw 1,C2-O2 2,C2-Cb 1');
        const st = [
          ['Enolate forms', 45, 70, [['Ow', 'Ha'], ['Ca-Ha', 'Ca-C1'], ['C1-O1', 'O1']], 'HO⁻ takes the α-H from ethanal to form the enolate.'],
          ['Enolate attacks benzaldehyde C=O', 30, 80, [['O1', 'C1-O1'], ['Ca-C1', 'C2', 'Ca'], ['C2-O2', 'O2']], 'The enolate carbon attacks the C=O of benzaldehyde. Benzaldehyde has no α-H, so it can only be the electrophile.'],
          ['Alkoxide protonated: aldol', 20, 45, [['O2', 'Ha'], ['Ow-Ha', 'Ow']], 'HO⁻ is regenerated (catalyst). Product: 3-hydroxy-3-phenylpropanal.'],
          ['α-H removed by HO⁻ gives the enolate (E1cB)', 25, 55, [['Ow', 'Hb'], ['Ca-Hb', 'Ca-C1'], ['C1-O1', 'O1']], 'HO⁻ removes the remaining α-H; the C–H σ electrons form C1=Ca while the C=O π shifts onto O1, giving the enolate (E1cB).'],
          ['HO⁻ leaves, forming the conjugated C=C', 5, 30, [['O1', 'C1-O1'], ['C1-Ca', 'Ca-C2'], ['C2-O2', 'O2']], 'The β-hydroxide leaves as HO⁻; collapse of the enolate re-forms C1=O1 and forms Ca=C2, giving cinnamaldehyde (Ph–CH=CH–CHO).']
        ];
        const m = compile(g, st, new Set(), 'Ethanal, benzaldehyde and the catalyst HO⁻.', 'Claisen–Schmidt condensation: base catalysis followed by E1cB dehydration.', 35);
        const first = m.f[0];
        const setup = {title: 'Setup: ethanal + benzaldehyde + HO⁻', e: first.e, p: JSON.parse(JSON.stringify(first.p)), b: {...first.b}, note: 'Aq. NaOH (dilute): HO⁻ is the base. Ethanal forms the enolate; benzaldehyde has no α-H, so it can only be the electrophile.', q: {...first.q}};
        return {...m, f: [setup, ...m.f]};
      }

      const aldolDehyd = () => mk('E1cB dehydration of a β-hydroxy aldehyde: HO⁻ removes the α-H to give the resonance-stabilised enolate, then the β-hydroxide leaves and collapse gives the conjugated C=C. Energies shown are schematic.',
        'C1 C 1.6 .2 0,O1 O 1.6 1.4 0,H1 H 2.4 -.3 0,C2 CH₂ .4 .2 0,Ha H .4 1.4 0,C3 CH -.9 .2 0,O2 O -.9 1.4 0,Ho H -1.6 1.7 0,C4 CH₃ -1.9 -.4 0,B HO 1.0 2.5 0',
        'C1-O1 2,C1-H1 1,C1-C2 1,C2-Ha 1,C2-C3 1,C3-O2 1,O2-Ho 1,C3-C4 1', [
        ['α-H removed by HO⁻ gives the enolate (E1cB)', 45, '', '', 'B -', 'B>Ha,C2-Ha>C1-C2,C1-O1>O1', 'HO⁻ removes the α-H; the C–H σ electrons form C1=C2 while the C=O π shifts onto O1, giving the resonance-stabilised enolate (E1cB).'],
        ['HO⁻ leaves, forming the conjugated C=C', 10, 'Ha 1.0 1.5,B 1.0 2.5', 'C2-Ha 0,B-Ha 1,C1-O1 1,C1-C2 2', 'O1 -', 'O1>C1-O1,C1-C2>C2-C3,C3-O2>O2', 'The β-hydroxide leaves as HO⁻; collapse of the enolate re-forms C1=O1 and forms C2=C3, giving the conjugated α,β-unsaturated aldehyde (but-2-enal).']
      ]);

      const grignardForm = () => mk('Mg inserts into C–X by single electron transfers (simplified).',
        'C C -1 0,L Br .5 0,M Mg 2.6 1.4', 'C-L 1', [
        ['Halide at the Mg surface', 40, '', '', '', [['M>C,C-L>L'], {head: 'half'}], ''],
        ['Radical pair ‡', 90, 'L .9 .2,M .6 1.3', 'C-L .5,C-M .5', 'C •', '', ''],
        ['Grignard', 10, 'M .5 0,L 1.8 0', 'C-L 0,C-M 1,M-L 1', 'C δ−', '', 'Carbon polarity is now reversed (umpolung).']
      ]);

      const grigQuench = (donor = 'O', lbl = 'RO') => compile(
        mol(`R C -2.2 0 0 3 _ ${lbl},O ${donor} -.9 0 0 ${donor === 'N' ? 1 : 0} _,H H .4 0 0,C C 2.1 0 0 3 1 CH₃`, 'R-O 1,O-H 1'),
        [['Acidic H quenches Grignard → CH₄↑', 10, 50, [['C', 'H'], ['O-H', 'O']], 'Strongly basic CH₃⁻ (from CH₃MgBr) immediately abstracts the acidic proton to liberate Methane gas—destroying the Grignard reagent!']],
        new Set(['R', 'O']), `${lbl}–H + CH₃MgBr.`, 'Acid–base quench of Grignard reagents.', 45);

      const knoevenagel = () => compile(
        mol('E1 C -2.8 .8 0 3 _ CO₂Et,Ca C -1.6 0 0 0 _ C,E2 C -2.8 -.8 0 3 _ CO₂Et,Ha H -1.6 1.3 0,Hc H -1.6 -1.3 0,B O -1.6 2.7 0 1 3 OH⁻,C1 C .8 0 0 1 _ CH,R C 2.1 -.7 0 3 _ R,O1 O .8 1.3 0 0 2', 'E1-Ca 1,E2-Ca 1,Ca-Ha 1,Ca-Hc 1,C1-R 1,C1-O1 2'),
        [['Base deprotonates active CH₂', 40, 65, [['B', 'Ha'], ['Ca-Ha', 'Ca']], 'Doubly stabilised malonate carbanion forms.'],
        ['Carbanion attacks aldehyde C=O', 35, 80, [['Ca', 'C1'], ['C1-O1', 'O1']], 'C–C bond forms.'],
        ['Alkoxide protonated', 25, 45, [['O1', 'Ha'], ['B-Ha', 'B']], 'Base catalyst is regenerated.'],
        ['Dehydration → α,β-Unsaturated ester', 10, 75, [['B', 'Hc'], ['Ca-Hc', 'Ca-C1'], ['C1-O1', 'O1']], 'Conjugation drives elimination of OH⁻.']],
        new Set(['E1', 'E2', 'R']), 'Malonic ester (CH₂(CO₂Et)₂), base and aldehyde.', 'Knoevenagel condensation.', 35);

      const nitrileGrignard = () => compile(
        mol('R C -2.1 0 0 3 _ R,C C -.8 0 0 0,N N .5 0 0 0 1,M C -1 -1.8 0 3 1 CH₃,Hp H 1.8 1.2 0 0 0,Hq H 1.6 2.3 0 0 0,Ow O -1 2.2 0 0 2,Hw1 H -1.7 2.8 0,Hw2 H -.3 2.8 0', 'R-C 1,C-N 3,Ow-Hw1 1,Ow-Hw2 1'),
        [['CH₃⁻ attacks C≡N', 45, 75, [['M', 'C'], ['C-N', 'N']], 'Grignard attacks nitrile carbon to give imine anion.'],
        ['Acid protonates N⁻ → Imine', 35, 50, [['N', 'Hp']], 'Work-up protonates imine.'],
        ['Iminium ion forms', 40, 55, [['N', 'Hq']], 'Acid activates C=N⁺H₂ for hydrolysis.'],
        ['Water attacks iminium', 35, 65, [['Ow', 'C'], ['C-N', 'N']], 'Tetrahedral carbinolamine forms.'],
        ['Proton shifts to N → NH₃⁺', 30, 45, [['N', 'Hw1'], ['Ow-Hw1', 'Ow']], 'Turns N into good leaving group.'],
        ['C=O forms, NH₃ leaves', 25, 65, [['Ow', 'C-Ow'], ['C-N', 'N']], 'Protonated ketone + NH₃.'],
        ['Ketone + NH₄⁺', 10, 40, [['N', 'Hw2'], ['Ow-Hw2', 'Ow']], 'Clean synthesis of a ketone from a nitrile.']],
        new Set(['R', 'C']), 'Nitrile, CH₃MgBr and dilute acid work-up.', 'Grignard addition to nitrile → Ketone.', 40);

      const perkin = () => mk('Perkin condensation: acetate removes an α-H from acetic anhydride; the enolate attacks benzaldehyde; E1cB dehydration and hydrolysis give cinnamic acid.',
        'Ph Ph -2.6 0,C1 C -1.3 0,O1 O -1.3 1.3,H1 H -1.3 -1.2,C2 C 0 0,H2a H 0 1.1,H2b H 0 -1.1,H2c H .7 .0,C3 C 1.1 0,O3 O 1.1 1.3,O4 O 2.1 0,C5 C 3.2 0,O5 O 3.2 1.3,C6 C 4.3 0,H6a H 4.3 1.0,H6b H 5.0 .4,H6c H 5.0 -.6,B O 2.2 -2.2,W O 3.8 2.0,Hw1 H 4.4 2.3,Hw2 H 3.2 2.3',
        'Ph-C1 1,C1-O1 2,C1-H1 1,C2-C3 1,C2-H2a 1,C2-H2b 1,C2-H2c 1,C3-O3 2,C3-O4 1,O4-C5 1,C5-O5 2,C5-C6 1,C6-H6a 1,C6-H6b 1,C6-H6c 1,W-Hw1 1,W-Hw2 1', [
        ['Acetate removes α-H', 40, '', '', 'B −', 'B>H2a,C2-H2a>C2', 'The enolate of acetic anhydride forms.'],
        ['Enolate attacks benzaldehyde', 55, 'C2 -.2 0', 'C2-H2a 0,B-H2a 1', 'C2 −', 'C2>C1,C1-O1>O1', 'C–C bond formation gives the aldol-type intermediate.'],
        ['Aldol intermediate', 45, '', 'C2-C1 1,C1-O1 1', 'O1 −', 'B>H2b,C2-H2b>C2-C1,C1-O1>O1', 'Proton transfer and E1cB dehydration remove water to form the C=C bond.'],
        ['Dehydrated acyl intermediate', 30, '', 'C2-C1 2,C2-H2b 0,B-H2b 1,C1-O1 0', '', 'W>C3,C3-O4>O4', 'Water attacks the anhydride carbonyl; acetic acid leaves.'],
        ['Cinnamic acid + acetic acid', 5, '', 'C3-W 1,C3-O4 0,W-Hw1 1,W-Hw2 0,O4-Hw2 1', '', '', 'PhCH=CHCOOH is cinnamic acid; the other acetyl unit becomes acetic acid.', 'B,H2a,H2b,O1']
      ]);

      const hinsberg = (kind = '1') => {
        const is2 = kind === '2', isAn = kind === 'an';
        const steps = [
          [`PhSO₂Cl + ${isAn ? 'aniline' : is2 ? '2° amine' : '1° amine'}`, 40, '', '', '', 'N>S,S-Cl>Cl', 'N attacks sulfur; Cl⁻ leaves.'],
          ['Sulfonamide forms', 55, '', 'N-S 1,S-Cl 0', 'Cl −,N +', 'O3>H1,N-H1>N', 'KOH removes the N–H proton to neutralise the sulfonamide.'],
          is2
            ? ['Insoluble N,N-disubstituted sulfonamide', 10, '', 'N-H1 0,O3-H1 1', '', '', 'No acidic N–H remains: white precipitate in KOH.']
            : ['Neutral sulfonamide (N–H still present)', 45, '', 'N-H1 0,O3-H1 1', '', 'O4>H2,N-H2>N', 'A second OH⁻ removes the acidic N–H.'],
          ...(is2 ? [] : [['Soluble sulfonamide anion (K⁺ salt)', 10, '', 'N-H2 0,O4-H2 1', 'N −', '', 'The anion dissolves in KOH.']])
        ];
        return mk('Hinsberg test: the amine N attacks the sulfonyl sulfur of PhSO₂Cl and Cl⁻ leaves. A 1° amine keeps an N–H, so KOH deprotonates it to a soluble sulfonamide salt; a 2° amine has no N–H and stays insoluble.',
          `Ph Ph -2.4 0,S S -.8 0,O1 O -.8 1.3,O2 O -1.8 -.8,Cl Cl .5 0,N N 2.2 0,R1 ${isAn ? 'Ph' : 'R'} 3.2 1.0,R2 R 3.2 -1.0,H1 H 1.6 1.1,H2 H 1.6 -1.1,K K 3.4 -2.4,O3 O 2.4 -2.4,H3 H 3.1 -2.7,K2 K -2.4 2.0,O4 O -1.4 2.2,H4 H -2.0 2.8`,
          `Ph-S 1,S-O1 2,S-O2 2,S-Cl 1,N-R1 1,${is2 ? 'N-R2 1' : 'N-H2 1'},N-H1 1,O3-H3 1,O4-H4 1`, steps);
      };

      const tishchenko = (R = 'CH₃') => mk('Tishchenko reaction: Al coordinates both aldehyde oxygens; a hydride moves from one aldehyde carbon to the other, then the resulting alkoxide closes onto the acyl carbon to give an ester.',
        `C1 C 0 0,O1 O 0 1.3,R1 ${R} -1.2 -.6,H1 H 1.1 -.6,C2 C 2.6 0,O2 O 2.6 1.3,R2 ${R} 3.8 -.6,H2 H 1.8 -.6,Al Al 1.3 2.5`, 
        'C1-O1 2,C1-R1 1,C1-H1 1,C2-O2 2,C2-R2 1,C2-H2 1', [
        ['Two aldehydes + Al(OEt)₃', 40, '', '', '', 'O1>Al,O2>Al', 'Both carbonyl oxygens coordinate to aluminium.'],
        ['Hydride transfer through cyclic TS', 75, 'Al 1.3 2.3,H1 1.6 -.7', 'Al-O1 1,Al-O2 1,C1-H1 .5,H1-C2 .5', '', 'C1-H1>H1,H1>C2', 'The hydride moves from C1 to the C2 carbonyl carbon.'],
        ['Ion pair / alkoxide closes', 55, 'H1 2.6 -1.2', 'C1-H1 0,C2-H1 1,C2-O2 1', 'C1 +', 'O2>C1', 'The second aldehyde becomes an alkoxide, then bonds to the acyl carbon.'],
        ['Ester RCOOCH₂R', 10, '', 'C1-O2 1,C2-O2 1', '', '', 'Exchange releases the ester; Al(OEt)₃ is regenerated.']
      ]);

      const strecker = (R1 = 'CH₃', R2 = 'H') => mk('Strecker synthesis: NH₃ adds to the carbonyl, water leaves to give an iminium ion, and CN⁻ attacks the carbon to give an α-aminonitrile.',
        `C C 0 0,O O 0 1.3,R1 ${R1} -1.2 -.6,R2 ${R2} 1.2 -.6,N N -.2 2.4,H1 H .7 2.9,H2 H -.8 3.1,H3 H -.6 1.9,Cn CN 3.0 1.0,Hp H 1.0 2.1`, 
        'C-O 2,C-R1 1,C-R2 1,N-H1 1,N-H2 1,N-H3 1', [
        ['NH₃ attacks C=O', 40, '', '', '', 'N>C,C-O>O', 'NH₃ attacks the carbonyl carbon; N becomes NH₃⁺ and O becomes O⁻.'],
        ['Hemiaminal (zwitterion)', 50, '', 'C-N 1,C-O 1', 'N +,O −', 'O>H1,N-H1>N', 'Proton transfer gives the hemiaminal R₂C(OH)NH₂.'],
        ['Neutral hemiaminal', 45, '', 'O-H1 1,N-H1 0,C-N 1,C-O 1', '', 'O>Hp,C-O>N', 'Acid protonates OH; the C–O bond starts to break as the N lone pair forms C=N.'],
        ['Water leaves → iminium ion', 65, 'O -.4 1.3,H1 -.9 1.8,Hp .6 2.2', 'O-Hp 1,C-O 0,C-N 2', 'N +', 'Cn>C,C-N>N', 'Water leaves and the iminium ion R₂C=NH₂⁺ forms; cyanide attacks the carbon.'],
        ['CN⁻ attacks iminium carbon', 35, 'Cn 1.6 .9', 'C-N 1,C-Cn 1', '', '', 'Cyanide adds to the iminium carbon; the N–C π pair goes to N.'],
        ['α-Aminonitrile', 5, '', '', '', '', 'R₂C(NH₂)CN: an α-aminonitrile (hydrolysis gives the α-amino acid).']
      ]);

      const robinson = () => mk('Robinson annulation: cyclohexanone enolate attacks methyl vinyl ketone (Michael addition); the resulting 1,5-diketone closes by intramolecular aldol and dehydrates to the fused bicyclic enone.',
        'C1 C 1.1 0,O1 O 1.1 1.3,C2 C .55 .95,C3 C -.55 .95,C4 C -1.1 0,C5 C -.55 -.95,C6 C .55 -.95,Ha H .0 1.6,B O -2.6 1.6,Hb H -2.6 2.6,Ca C 1.1 2.1,Cb C 2.3 2.1,Hb2 H 2.3 3.0,Cc C 3.0 1.0,Oc O 3.9 1.0,Cd C 3.4 -.1,Hd H 4.4 -.1,Hd2 H 3.4 -.9,Hm H 1.6 1.9',
        'C1-C2 1,C1-O1 2,C1-C6 1,C2-C3 1,C3-C4 1,C4-C5 1,C5-C6 1,C2-Ha 1,Ca-Cb 2,Cb-Cc 1,Cc-Oc 2,Cc-Cd 1,Cd-Hd 1,Cd-Hd2 1', [
        ['Cyclohexanone enolate forms', 40, '', '', 'B −', 'B>Ha,C2-Ha>C2', 'EtO⁻ removes an α-H from cyclohexanone.'],
        ['Michael addition to MVK', 55, '', 'C2-Ha 0,B-Ha 1,C2-Ca 1,Ca-Cb 1,Cb-Hm 1,Cb-Hb2 0', 'C2 −', 'C2>Ca,Ca-Cb>Cb', 'The enolate attacks the β-carbon of methyl vinyl ketone; protonation gives the 1,5-diketone.'],
        ['Deprotonate the side-chain CH₃', 45, 'Cd 3.4 -.1', '', '', 'B>Hd,Cd-Hd>Cd', 'The terminal CH₃ is deprotonated to the enolate.'],
        ['Intramolecular aldol closes ring', 50, '', 'Cd-Hd 0,B-Hd 1,Cd-C1 1,C1-O1 1', 'Cd −', 'Cd>C1,C1-O1>O1', 'The side-chain enolate attacks the ring carbonyl; a six-membered ring closes.'],
        ['β-Hydroxy ketone dehydrates', 35, 'O1 1.6 1.7,Hd 4.2 -1.0', 'C1-O1 0,C1-Cd 2,Cd-Hd2 0,O1-Ha 1,O1-Hd2 1', 'O1 −', 'Cd-Hd2>Cd-C1,C1-O1>O1', 'E1cB loss of water gives the conjugated bicyclic enone.'],
        ['Robinson annulation product', 5, '', '', '', '', 'Fused bicyclic enone: 4,4a,5,6,7,8-hexahydronaphthalen-2(3H)-one.']
      ]);

      const azideAmine = (fromAcid = false, R = 'R') => mk(fromAcid
        ? 'Schmidt reaction: HN₃ with carboxylic acid gives an acyl azide; N₂ leaves as R migrates to N, and hydrolysis/decarboxylation gives a 1° amine with one fewer carbon.'
        : 'Curtius rearrangement: NaN₃ converts the acyl chloride to an acyl azide; heating loses N₂ and R migrates to N to give an isocyanate; hydrolysis gives a 1° amine with one fewer carbon.',
        `R ${R} -1.6 0,C C 0 0,O1 O 0 1.3,X ${fromAcid ? 'OH' : 'Cl'} -1.4 1.2,N1 N 1.8 0,N2 N 3.0 0,N3 N 4.2 0,${fromAcid ? 'Hn H 1.6 -1.1,' : ''}W O 0 -2.2,Hw1 H -.7 -2.8,Hw2 H .7 -2.8`, 
        `R-C 1,C-O1 2,C-X 1,N1-N2 2,N2-N3 2${fromAcid ? ',N1-Hn 1' : ''},W-Hw1 1,W-Hw2 1`, [
        [fromAcid ? 'Carboxylic acid + HN₃' : 'Acyl chloride + N₃⁻', 40, '', '', fromAcid ? '' : 'N1 +,N3 −', fromAcid ? 'N1>C,C-X>X,N1-Hn>X' : 'N1>C,C-X>X', fromAcid ? 'HN₃ attacks the carbonyl; the acid OH becomes water.' : 'Azide N attacks the acyl carbon and Cl⁻ leaves.'],
        ['Acyl azide R–CO–N₃', 55, fromAcid ? 'Hn -2.4 1.9' : '', fromAcid ? 'C-X 0,C-N1 1,N1-Hn 0,X-Hn 1' : 'C-X 0,C-N1 1', fromAcid ? '' : 'X −', fromAcid ? 'R-C>N1,N1-N2>N2-N3' : 'R-C>N1,N1-N2>N2-N3', 'The acyl azide loses N₂; the R group migrates to N as the C–N π bond forms.'],
        ['Isocyanate R–N=C=O + N₂↑', 30, 'R .8 -.8', 'R-C 0,R-N1 1,C-N1 2,C-O1 2,N1-N2 0,N2-N3 3', '', 'W>C,C-N1>N1', 'N₂ gas escapes; water attacks the isocyanate carbon.'],
        ['Carbamic acid R–NH–COOH', 30, 'W -.8 -1.4,Hw1 1.0 -.7,Hw2 -.1 -2.1', 'C-W 1,C-N1 1,W-Hw1 0,N1-Hw1 1,W-Hw2 1', '', 'N1>Hw2,W-Hw2>W,C-N1>N1', 'The carbamic acid decarboxylates: its O–H proton moves to N.'],
        ['1° amine R–NH₂ + CO₂', 5, 'C 0 0,O1 0 1.3,W 0 -1.3,N1 2.2 0,R 3.3 -.4,Hw1 2.7 1.0,Hw2 1.7 -1.0,N2 4.0 2.0,N3 5.2 2.0', 'C-N1 0,C-W 2,C-O1 2,W-Hw2 0,N1-R 1,N1-Hw1 1,N1-Hw2 1', '', '', 'CO₂ gas and a 1° amine with one fewer carbon.']
      ]);

      const curtius = (R = 'R') => azideAmine(false, R);

      const schmidt = (R = 'R') => azideAmine(true, R);

      const router = (lab, g, n) => {
        const R = R4(n - 1), R2 = R4(n - 2);
        if (lab === 'NH₂NH₂, KOH, heat') return wolffKishner(R, g === 'ket' ? 'CH₃' : 'H');
        if (lab === 'NaCN / KCN, EtOH') return benzoin();
        if (lab === 'KNO₂' || lab === 'AgNO₂') return sn2({n: ['H', 'H', R]}, lab === 'KNO₂' ? 'O=NO' : 'O₂N');
        if (lab === 'EtOH, H⁺') return g === 'ald' ? carbonyl({r: [R, 'H']}, 'EtO') : attack('EtOH', 'O', R, 'Cl', 2, 'Alcoholysis of acyl chloride.');
        if (lab === 'NH₂OH') return carbonyl({r: [g === 'ket' ? 'CH₃' : R, g === 'ket' ? R : 'H']}, 'NHOH');
        if (['(CH₃CO)₂O, heat', 'Acetic anhydride, H⁺', 'CH₃COCl alone'].includes(lab)) return attack(g === 'sac' ? 'ArOH' : g === 'ol1' ? 'ROH' : 'PhNH₂', 'O', 'CH₃', lab[0] === 'C' ? 'Cl' : 'OAc', 2, 'Nucleophilic acyl substitution (acetylation).');
        if (lab === 'Malonic ester, base') return knoevenagel();
        if (lab === 'CH₃MgBr') {
          if (g === 'epox') return epoxideOpen('CH₃', false);
          if (g === 'nit') return nitrileGrignard();
          return attack('CH₃⁻', 'O', R, g === 'est' ? 'OEt' : 'Cl', 2, 'Grignard adds twice via ketone intermediate → 3° alcohol.');
        }
        if (['Na, dry ether', 'Na, CH₃Br, dry ether', 'Cu, heat'].includes(lab)) {
          const aryl = ['pbr', 'pcl', 'pbrb', 'pclb'].includes(g) || (g || '').startsWith('ar');
          if (lab === 'Na, CH₃Br, dry ether') return wurtzCoupling(true, 'Ph', 'CH₃');
          return wurtzCoupling(aryl, aryl ? 'Ph' : alk(n), aryl ? 'Ph' : alk(n));
        }
        if (lab === 'Soda lime, heat') return decarboxylation();
        if (lab === 'Electrolysis (NaOH / KOH)') return kolbeElec(alk(n - 1));
        if (lab === 'Br₂, Ag⁺ (Hunsdiecker)') return hunsdiecker();
        if (lab === 'P, Br₂') return hvz();
        if (lab === 'NH₃, excess') return g === 'cl1' ? sn2({n: ['H', 'H', R]}, 'H₃N') : attack('NH₃', 'O', R, g === 'acyl' ? 'Cl' : 'OCOR', 2, 'Ammonolysis to 1° amide.');
        if (lab === '1° bromide') return gabriel();
        if (lab === 'CH₃Br (alkylation)' || (lab === 'CH₃Cl alone' && g === 'amine')) return sn2({n: ['H', 'H', 'H']}, g === 'acety' ? 'RC≡C' : 'RNH₂');
        if (lab === 'CHCl₃, NaOH' && g === 'amine') return carbylamine();
        if (lab === 'NaNO₂, HCl, 0–5 °C' && g === 'amine') return aliphaticDiazo();
        return null;
      };

      return {
        mechs: {wittig, hofmannAmide, baeyerVilliger, cannizzaro, pinacol, claisen, dieckmann, michael, benzilic, acetylatePhenol, hvz, wolffKishner, benzoin, carbylamine, gabriel, aliphaticDiazo, decarboxylation, hunsdiecker, kolbeElec, wurtzCoupling, aldol, claisenSchmidtEthanal, aldolDehyd, grignardForm, grigQuench, knoevenagel, nitrileGrignard, perkin, hinsberg, tishchenko, strecker, robinson, azideAmine, curtius, schmidt},
        router,
        recipes: ({ST, C, COMPOUNDS, compoundName, VIS, MC, R4, heat, to, sec, ar, each, mix, split2, kSort, rx, ADD_SYN, WATER_MG, EAS, MIX_OP, META_DEACT, NO_FC, GRIG_ADD, grigQuenchRule, mechSN2, mechE2, mechH2, mechHydration}) => {
          return [
            rx('NaOEt, EtOH', 'NaOEt EtOH', {
          wants: ['est', 'dies'],
          none: 'Used here for Claisen condensation on esters containing at least two α-hydrogens, and intramolecular Dieckmann closure of a 1,6- or 1,7-diester.',
          rules: {
            est: ({n}) => n < 4 ? 'Needs at least 2 α-H (ethyl acetate or higher).' : {to: ['bkest', 6], pushes: 'EtO⁻ removes α-H to ester enolate;Attacks second ester C=O;Expels EtO⁻;Final deprotonation drives equilibrium to β-keto ester!', mech: MC.claisen},
            dies: ({n}) => n === 10 || n === 11
              ? {to: ['cbke', n - 2], pushes: 'EtO⁻ removes an α-H on one ester arm to give the enolate;The enolate carbon attacks the C=O of the other ester arm (intramolecular), closing the ring;The tetrahedral intermediate expels EtO⁻ to give the cyclic β-keto ester;EtO⁻ removes the very acidic H between the two C=O groups; this step drives the reaction and acid work-up restores the neutral β-keto ester', mech: () => MC.dieckmann()}
              : {note: 'Dieckmann closing needs a 1,6- or 1,7-diester so a 5- or 6-membered ring forms. Other chain lengths would give 3-, 4- or 7+-membered rings, which do not form well.'}
          }
        }),
            rx('NH₂NH₂, KOH, heat', 'HO N2H4', {
          ok: heat, need: 'ethylene glycol & strong heating',
          wants: ['co'],
          none: 'Wolff–Kishner reduction reduces aldehydes and ketones to alkanes under basic conditions.',
          rules: {
            ald: to('ane', 'N₂H₄ condenses with C=O to hydrazone;HO⁻ deprotonates N–H;Proton shifts and N₂ gas leaves → alkane'),
            ket: to('ane', 'Hydrazone loses N₂ under strong base/heat to give alkane'),
            acp: ar('ebz', 'Reduces acetophenone cleanly to ethylbenzene'),
            bald: ar('tol', 'Hydrazone loses N₂ under strong base/heat; benzaldehyde gives toluene')
          }
        }),
            rx('NaCN', 'NaCN', {
          wants: ['hal1', 'hal2', 'co'],
          none: 'CN⁻ needs an unhindered leaving group (SN2) or an aldehyde/ketone.',
          rules: {
            br1: to('nit', 'Carbon of CN⁻ attacks from behind;Br⁻ leaves (+1 carbon)', mechSN2('br1', 'CN'), 1),
            pbenzbr: {outLabel: 'Phenylacetonitrile (PhCH₂CN)', pushes: 'CN⁻ displaces benzylic Br⁻ via SN2!', mech: () => MC.sn2({n: ['H', 'H', 'Ph']}, 'CN')},
            br2: 'Gives branched nitrile by SN2.',
            ald: ({n}) => ({to: ['cyanhyd', n + 1], pushes: 'CN⁻ attacks C=O carbon;Work-up protonates O⁻ to give cyanohydrin', mech: () => MC.carbonyl({r: [R4(n - 1), 'H']}, 'CN')}),
            ket: ({n}) => ({to: ['cyanhyd2', n + 1], pushes: 'CN⁻ attacks C=O carbon to give a 2-hydroxy-2-methyl nitrile (ketone cyanohydrin)', mech: () => MC.carbonyl({r: ['CH₃', R4(n - 2)]}, 'CN')})
          }
        }),
            rx('Strecker synthesis', 'NH4Cl NaCN', {
          ok: c => c.s === 'w' && c.T <= 1,
          need: 'water at room temperature or below',
          wants: ['ald', 'ket'],
          none: 'Strecker synthesis needs an aldehyde or ketone, NH₄Cl/NH₃ and cyanide in water at room temperature or below.',
          rules: {
            ald: ({n}) => ({to: ['aminonit', n + 1], pushes: 'NH₃ (from NH₄⁺) adds to the carbonyl C=O to give a hemiaminal;Acid-catalysed loss of water gives the iminium ion;CN⁻ attacks the iminium carbon to give the α-aminonitrile', mech: () => MC.strecker(MC.alk(n - 1), 'H')}),
            ket: ({n}) => ({to: ['aminonit2', n + 1], pushes: 'NH₃ (from NH₄⁺) adds to the carbonyl C=O to give a hemiaminal;Acid-catalysed loss of water gives the iminium ion;CN⁻ attacks the iminium carbon to give the α-aminonitrile', mech: () => MC.strecker('CH₃', MC.alk(n - 2))})
          }
        }),
            rx('NaCN / KCN, EtOH', 'EtOH NaCN', {
          ok: heat, need: 'aqueous ethanol + heat',
          wants: ['ald'],
          none: 'Benzoin condensation requires aromatic aldehydes (no α-H).',
          rules: {
            bald: ar('benzoin', 'CN⁻ attacks PhCHO and umpolung carbanion forms;Attacks second PhCHO;Expels CN⁻ to yield α-hydroxy ketone (Benzoin)!')
          }
        }),
            rx('AgCN', 'AgCN', {
          wants: ['hal1'],
          none: 'Covalent AgCN attacks via the nitrogen lone pair to yield isocyanides (unlike ionic KCN/NaCN).',
          rules: {
            br1: to('isocy', 'Covalent Ag–CN blocks C-attack, so N lone pair attacks R–Br via SN2 → alkyl isocyanide (R–NC)!', mechSN2('br1', 'NC'), 1)
          }
        }),
            rx('KNO₂', 'KNO2', {
          wants: ['hal1'],
          none: 'Ionic KNO₂ attacks mainly via the oxygen atom (ambident nucleophile) to give alkyl nitrites.',
          rules: {br1: to('alknitr', 'Ionic O–N=O⁻ attacks predominantly through O to give alkyl nitrite (R–O–N=O)!')}
        }),
            rx('AgNO₂', 'AgNO2', {
          wants: ['hal1'],
          none: 'Covalent AgNO₂ attacks via nitrogen to give nitroalkanes.',
          rules: {br1: to('nit1', 'Covalent Ag–O–N=O favours N-attack via SN2 → nitroalkane (R–NO₂)!')}
        }),
            rx('NaHSO₃', 'NaHSO3', {
          wants: ['ald', 'ket'],
          none: 'Forms crystalline white bisulfite addition adducts with aldehydes and unhindered methyl ketones.',
          rules: {
            ald: 'Forms white crystalline bisulfite adduct RCH(OH)SO₃⁻Na⁺ (used to purify aldehydes).',
            ket: 'Methyl ketones form crystalline bisulfite adduct; bulkier ketones fail due to steric hindrance.'
          }
        }),
            rx('EtOH, H⁺', 'EtOH H3O', {
          ok: heat, need: 'dry HCl or catalytic H⁺',
          wants: ['acid', 'acyl', 'ald', 'pac'],
          none: 'Fischer esterification needs a carboxylic acid; aldehydes form hemiacetals/acetals.',
          rules: {
            acid: ({n}) => ({to: ['est', n + 2], pushes: 'Acid protonates C=O;EtOH attacks;Proton shifts and H₂O leaves', mech: () => MC.attack('EtOH', 'O', 'CH₃', 'OH', 2, 'Fischer esterification.')}),
            pac: () => ({outLabel: 'Ethyl benzoate', pushes: 'Acid protonates the benzoic acid C=O;EtOH attacks;Water leaves to give ethyl benzoate!'}),
            acyl: ({n}) => ({to: ['est', n + 2], pushes: 'Alcoholysis of acyl chloride gives ester + HCl cleanly'}),
            ald: ({n}) => ({to: ['acetal', n + 4], pushes: 'EtOH adds to protonated C=O (hemiacetal), then a second EtOH replaces OH to give the diethyl acetal!'})
          }
        }),
            rx('NH₂OH', 'NH2OH', {
          wants: ['co'],
          none: 'Weakly acidic pH (~4–5) condenses hydroxylamine with aldehydes/ketones to oximes.',
          rules: {
            ald: to('oxime', 'N lone pair attacks C=O;Proton shifts and H₂O leaves to give aldoxime (RCH=NOH)'),
            ket: to('ketoxime', 'Condensation yields a ketoxime (R₂C=NOH)')
          }
        }),
            rx('PhNHNH₂ / 2,4-DNP', 'PhNHNH2', {
          wants: ['co'],
          none: '2,4-DNP (Brady’s reagent) gives yellow/orange/red crystalline hydrazone precipitates with aldehydes & ketones ONLY.',
          rules: {
            ald: {note: 'Forms yellow/orange crystalline 2,4-DNP hydrazone precipitate (diagnostic test for C=O).', vis: VIS.orangePpt},
            ket: {note: 'Forms yellow/orange crystalline 2,4-DNP hydrazone precipitate.', vis: VIS.orangePpt},
            bald: {note: 'Forms orange-red crystalline hydrazone.', vis: VIS.orangePpt}, acp: {note: 'Forms orange-red crystalline hydrazone.', vis: VIS.orangePpt}
          }
        }),
            rx('Ph₃P=CH₂ (Wittig)', 'Wittig', {
          wants: ['ald', 'ket'],
          none: 'Wittig ylide converts aldehyde/ketone C=O directly into C=C.',
          rules: {
            ald: ({n}) => ({to: ['ene', n + 1], pushes: 'Ylide C⁻ attacks C=O;Closes to 4-membered oxaphosphetane;Eliminates Ph₃P=O to form exact C=C!', mech: MC.wittig}),
            ket: ({n}) => n === 3 ? {to: ['ene3', 4], pushes: 'Wittig reaction converts propanone C=O into 2-methylpropene!', mech: MC.wittig} : {outLabel: `2-methyl${ST[n]}-1-ene`, pushes: 'Wittig methylenation converts ketone C=O into the terminal C=CH₂!', mech: MC.wittig},
            bald: 'Converts benzaldehyde into styrene (PhCH=CH₂) + Ph₃P=O!'
          }
        }),
            rx('(CH₃CO)₂O, heat', 'Ac2O', {
          ok: heat, need: 'sodium acetate + heat',
          wants: ['bald', 'poh', 'am1'],
          none: 'Perkin reaction requires an aromatic aldehyde; phenols/anilines get acetylated.',
          rules: {
            bald: {outLabel: 'Cinnamic acid (PhCH=CHCOOH)', pushes: 'Perkin condensation: CH₃COO⁻ generates enolate of acetic anhydride, attacks PhCHO, dehydrates & hydrolyses to cinnamic acid (PhCH=CHCOOH)!', mech: () => MC.perkin()},
            poh: 'Acetylation gives phenyl acetate.',
            an: ar('acetan', 'Acetylation protects the –NH₂ group as acetanilide.')
          }
        }),
            rx('Acetic anhydride, H⁺', 'Ac2O H3O', {
          wants: ['sac', 'poh', 'an'],
          none: 'Acid-catalysed acetylation of phenolic –OH (aspirin synthesis from salicylic acid).',
          rules: {
            sac: to('asp', 'H⁺ protonates an acetic anhydride C=O oxygen;The phenolic –OH lone pair attacks the protonated C=O carbon, giving a tetrahedral intermediate;Proton transfer from the new O⁺–H to the bridging anhydride oxygen makes acetic acid a good leaving group;C=O re-forms as the bridging C–O breaks and CH₃COOH leaves;Deprotonation gives Aspirin (acetylsalicylic acid) and regenerates H⁺', () => MC.acetylatePhenol(), 2),
            poh: 'Gives phenyl acetate.', an: ar('acetan', 'Gives acetanilide.')
          }
        }),
            rx('Malonic ester, base', 'Malonic HO', {
          wants: ['ald'],
          none: 'Knoevenagel condensation condenses active methylene compounds with aldehydes.',
          rules: {
            ald: ({n}) => ({outLabel: `Diethyl ${ST[n]}ylidenemalonate`, pushes: 'Base deprotonates active CH₂;Carbanion attacks aldehyde C=O;E1cB dehydration gives the α,β-unsaturated malonate (hydrolyses to the unsaturated acid)'}),
            bald: 'Condenses with benzaldehyde to give benzylidenemalonic ester (→ cinnamic acid).'
          }
        }),
            rx('Mg, dry ether', 'Mg', {
          ok: c => c.s === 'e', need: 'strictly dry ether (moisture destroys Grignard)',
          wants: ['hal', 'arHal'],
          none: 'Grignard reagents form from alkyl or aryl halides + Mg in anhydrous ether.',
          rules: {
            br1: to('mg', 'Mg inserts into C–Br via radical steps;Carbon becomes δ−', MC.grignardForm),
            br1b: ({n}) => ({outLabel: '2-methyl' + ST[n - 1] + 'ylmagnesium bromide', pushes: 'Mg inserts into the C–Br bond in dry ether; the carbon becomes δ− (β-branched Grignard)', mech: MC.grignardForm}),
            pbenzbr: {outLabel: 'Benzylmagnesium bromide (PhCH₂MgBr)', pushes: 'Mg inserts into benzylic C–Br!', mech: MC.grignardForm},
            cl1: to('mg', 'Mg inserts into C–Cl in dry ether', MC.grignardForm),
            br2: 'Forms 2° Grignard reagent.',
            i1: to('mg', 'Mg inserts into C–I, the most reactive carbon–halogen bond', MC.grignardForm),
            i2: 'Forms a 2° Grignard reagent.',
            br3: {note: '3° halides do form t-BuMgBr, but elimination competes strongly.', vis: VIS.decol},
            pbr: ar('pmg', 'Mg inserts into Ar–Br to form phenylmagnesium bromide', MC.grignardForm),
            pcl: 'Chlorobenzene requires THF and heating to form PhMgCl.'
          }
        }),
            rx('CH₃MgBr', 'RMgBr', {
          wants: ['co', 'acylDeriv', 'nit', 'epox', 'acid', 'ol1', 'ol2', 'ol3', 'poh', 'amine'],
          none: 'Grignard reagent needs C=O, C≡N, epoxide, or CO₂ (note: active O–H/N–H protons destroy it!).',
          rules: {
            ald: ({n}) => n < 2
              ? {to: ['ol1', 2], pushes: GRIG_ADD + ' (Formaldehyde → 1° alcohol!)', mech: () => MC.carbonyl({r: ['CH₃', 'H']}, 'CH₃')}
              : {to: ['ol2', n + 1], pushes: GRIG_ADD + ' (Aldehyde → 2° alcohol!)', mech: () => MC.carbonyl({r: ['CH₃', 'H']}, 'CH₃')},
            ket: ({n}) => ({to: ['ol3', n + 1], pushes: GRIG_ADD + ' (Ketone → 3° alcohol!)', mech: () => MC.carbonyl({r: ['CH₃', 'CH₃']}, 'CH₃')}),
            est: ({n}) => n === 3
              ? {to: ['ol2', 3], pushes: 'First eq adds to the formate C=O and expels EtO⁻ to give ethanal;Second eq adds to the aldehyde to give propan-2-ol, a 2° alcohol (the carbonyl carbon carries H)'}
              : {to: ['ol3', n], pushes: 'First eq adds to ketone (expelling EtO⁻);Second eq immediately adds to give 3° alcohol!'},
            aest: to('ol3', 'Grignard adds twice to the ester, expelling ethoxide then adding to the ketone → 3° alcohol with two CH₃ groups'),
            acyl: ({n}) => ({to: ['ol3', n + 2], pushes: 'Adds twice via ketone intermediate to give 3° alcohol (with 1 eq CdCl₂/CuI stops at ketone)'}),
            nit: ({n}) => ({to: ['ket', n + 1], pushes: 'CH₃⁻ attacks C≡N to imine salt;Acid hydrolysis yields a ketone!'}),
            epox: ({n}) => n === 2 ? {to: ['ol1', 3], pushes: 'CH₃⁻ opens oxirane at a CH₂ carbon via SN2 → extended 1° alcohol!'} : {to: ['ol2', n + 1], pushes: 'CH₃⁻ opens the epoxide at the less hindered CH₂ → 2° alcohol!'},
            acid: grigQuenchRule('O', 'RCOO'), ol1: grigQuenchRule('O', 'RO'), ol2: grigQuenchRule('O', 'RO'), ol3: grigQuenchRule('O', 'RO'), poh: grigQuenchRule('O', 'PhO'), amine: grigQuenchRule('N', 'RNH')
          }
        }),
            rx('CO₂, then H₃O⁺', 'CO2', {
          wants: ['mg', 'acety'],
          none: 'CO₂ needs a strong carbon nucleophile (Grignard or acetylide).',
          rules: {
            mg: to('acid', 'R⁻ attacks CO₂;Acid work-up gives carboxylic acid (+1 C)', () => MC.attack('R⁻', 'O', 'O', '', 2, 'Grignard carboxylation.'), 1),
            pmg: ar('pac', 'Ph⁻ attacks CO₂ → benzoic acid', () => MC.attack('R⁻', 'O', 'O', '', 2, 'Aryl Grignard carboxylation.')),
            acety: 'Acetylide attacks CO₂ to form an α,β-alkynoic acid.'
          }
        }),
            rx('CH₃Br (alkylation)', 'RBr', {
          wants: ['acety', 'am', 'phth'],
          none: 'Alkylates sodium acetylides, amines, or phthalimide salts.',
          rules: {
            acety: ({n}) => n === 2 ? {to: ['yne', 3], pushes: 'Acetylide attacks CH₃Br via SN2 → propyne (chain extension!)'} : {to: ['yne2', n + 1], pushes: 'Acetylide carbanion attacks CH₃Br via SN2 to form an internal alkyne (chain extension!)'},
            amine: to('am2', 'SN2 alkylation gives 2° amine (continues to 3° & R₄N⁺ if excess RBr)', () => MC.sn2({n: ['H', 'H', 'CH₃']}, 'RNH₂'), 1),
            am2: to('am3', 'SN2 alkylation gives 3° amine', undefined, 1),
            am3: to('quat', 'Exhaustive SN2 alkylation gives quaternary ammonium salt!', undefined, 1)
          }
        }),
            rx('Na, dry ether', 'Na', {
          ok: c => c.s === 'e', need: 'dry ether (water destroys organosodium)',
          wants: ['hal1', 'arHal'],
          none: 'Wurtz / Fittig coupling requires primary alkyl halides or aryl halides in dry ether.',
          rules: {
            br1: ({n}) => n > 4 ? 'Couples to higher alkane.' : {to: ['ane', 2 * n], pushes: 'Wurtz reaction: 2 R–Br + 2 Na → R–R (symmetrical alkane) + 2 NaBr', mech: ({n}) => MC.wurtzCoupling(false, MC.alk(n), MC.alk(n))},
            cl1: ({n}) => n > 4 ? 'Couples to higher alkane.' : {to: ['ane', 2 * n], pushes: 'Wurtz reaction couples two R–Cl molecules to alkane', mech: ({n}) => MC.wurtzCoupling(false, MC.alk(n), MC.alk(n))},
            pbr: ar('biph', 'Fittig reaction: 2 Ph–Br + 2 Na → Biphenyl + 2 NaBr!', () => MC.wurtzCoupling(true, 'Ph', 'Ph')),
            pcl: ar('biph', 'Fittig reaction: 2 Ph–Cl + 2 Na → Biphenyl + 2 NaCl!', () => MC.wurtzCoupling(true, 'Ph', 'Ph'))
          }
        }),
            rx('Na, CH₃Br, dry ether', 'Na RBr', {
          ok: c => c.s === 'e', need: 'dry ether',
          wants: ['arHal'],
          none: 'Wurtz–Fittig couples an aryl halide with an alkyl halide.',
          rules: {
            pbr: ar('tol', 'Wurtz–Fittig reaction: Ph–Br + CH₃Br + 2 Na → Toluene (major) + biphenyl + ethane!', () => MC.wurtzCoupling(true, 'Ph', 'CH₃')),
            pcl: ar('tol', 'Wurtz–Fittig reaction yields Toluene!', () => MC.wurtzCoupling(true, 'Ph', 'CH₃'))
          }
        }),
            rx('Cu, heat', 'Cu', {
          ok: heat, need: 'strong heating (Ullmann)',
          wants: ['arHal'],
          none: 'Ullmann synthesis couples aryl halides on copper powder to give biaryls.',
          rules: {
            pbr: ar('biph', 'Ullmann biaryl synthesis: 2 Ar–Br + 2 Cu → Ar–Ar (Biphenyl) + Cu₂Br₂!', () => MC.wurtzCoupling(true, 'Ph', 'Ph'))
          }
        }),
            rx('Soda lime, heat', 'SodaLime', {
          ok: heat, need: 'heating (NaOH + CaO)',
          wants: ['acid'],
          none: 'Soda-lime decarboxylation removes –COOH (1 fewer carbon) from carboxylic acids.',
          rules: {
            acid: ({n}) => n < 2 ? 'Methanoic acid decomposes differently (CO/H₂O).' : {to: ['ane', n - 1], pushes: 'Carboxylate salt loses CO₂ as Na₂CO₃ leaving an alkane with ONE fewer carbon!'},
            pac: ar('bz', 'Decarboxylation of sodium benzoate gives Benzene + Na₂CO₃!')
          }
        }),
            rx('Electrolysis (NaOH / KOH)', 'Elec HO', {
          wants: ['acid'],
          none: 'Kolbe electrolysis needs NaOH / KOH to form the carboxylate salt and couples the alkyl radicals (R–R) at the anode.',
          rules: {
            acid: ({n}) => n < 2 ? 'Formate gives H₂ and CO₂.' : {to: ['ane', 2 * (n - 1)], pushes: 'NaOH / KOH removes the acidic H from both RCOOH → 2 RCOO⁻M⁺ + 2 H₂O;Anode oxidation: each RCOO⁻ loses an electron from its anionic O → RCOO•;Decarboxylation: RCOO• → R• + CO₂↑;Two R• radicals couple to symmetrical alkane R–R (2(n−1) carbons)!', mech: ({n}) => MC.kolbeElec(MC.alk(n - 1))}
          }
        }),
            rx('Electrolysis without NaOH / KOH', 'Elec', {
          none: 'Kolbe electrolysis needs both a carboxylic acid and NaOH / KOH. CH₃COOH is a weak acid: CH₃COO⁻ forms too slowly. NaOH / KOH is needed to make the carboxylate salt CH₃COO⁻M⁺ (M = Na or K), where M⁺ is also a good leaving group.'
        }),
            rx('Br₂, Ag⁺ (Hunsdiecker)', 'Br2 Br2Ag', {
          wants: ['acid'],
          none: 'Hunsdiecker reaction converts silver carboxylates into bromoalkanes with ONE fewer carbon.',
          rules: {
            acid: ({n}) => n < 2 ? 'Silver formate decomposes.' : {to: ['br1', n - 1], pushes: 'RCOOAg + Br₂ → RCOOBr → radical decarboxylation loses CO₂↑ giving R–Br (1 fewer carbon)!'},
            pac: ar('pbr', 'Hunsdiecker reaction converts silver benzoate into Bromobenzene + CO₂↑!')
          }
        }),
            rx('P, Br₂', 'Br2 RedP', {
          ok: heat, need: 'catalytic red P + Br₂',
          wants: ['acid'],
          none: 'Hell–Volhard–Zelinsky (HVZ) requires a carboxylic acid with at least one α-hydrogen.',
          rules: {
            acid: ({n}) => n < 2 ? 'Methanoic acid has no α-carbon, so no HVZ.' : {to: ['abr', n], pushes: 'P + Br₂ make PBr₃ → acyl bromide;Acyl bromide enolises and brominates at α-C;Water returns α-bromo acid!'}
          }
        }),
            rx('Br₂, NaOH', 'Br2 HO', {
          wants: ['amide', 'ket', 'ald'],
          none: 'Br₂/NaOH gives Hofmann bromamide degradation of 1° amides and the haloform reaction of methyl carbonyls.',
          tagRules: {
            ket: ({n, g}) => g === 'acp'
              ? {outLabel: 'Tribromomethane (bromoform) + sodium benzoate', pushes: 'Three α-H are replaced by Br; HO⁻ cleaves the C–C bond to CHBr₃ and benzoate.', mech: () => MC.haloform('Br', 'Ph'), vis: VIS.yellowPpt}
              : g === 'chone'
                ? {note: 'Negative bromoform test: cyclohexanone has no CH₃–C(=O) unit.', vis: VIS.decol}
                : g === 'pinacolone'
                  ? {outLabel: 'Tribromomethane (bromoform) + sodium 2,2-dimethylpropanoate', pushes: 'Exhaustive α-bromination followed by base cleavage gives CHBr₃ and pivalate.', mech: () => MC.haloform('Br', 'tBu'), vis: VIS.yellowPpt}
                  : (g === 'hap' || g === 'ohap')
                    ? {outLabel: `Tribromomethane (bromoform) + sodium ${g === 'hap' ? '4' : '2'}-hydroxybenzoate`, pushes: 'Exhaustive α-bromination followed by base cleavage gives CHBr₃ and the hydroxybenzoate.', mech: () => MC.haloform('Br', 'ArOH'), vis: VIS.yellowPpt}
                    : {outLabel: `Tribromomethane (bromoform) + sodium ${ST[n - 1]}anoate`, pushes: 'Exhaustive α-bromination followed by base cleavage gives CHBr₃ (yellow precipitate).', mech: () => MC.haloform('Br', MC.alk(n - 2)), vis: VIS.yellowPpt},
            ald: ({n}) => n === 2
              ? {outLabel: 'Tribromomethane (bromoform) + sodium formate', pushes: 'Ethanal is oxidised and exhaustively brominated; base cleavage gives CHBr₃ + HCOO⁻.', mech: () => MC.haloform('Br', 'H'), vis: VIS.yellowPpt}
              : {note: 'Negative haloform test: only ethanal has the CH₃–C(=O) unit among aldehydes.', vis: VIS.decol}
          },
          rules: {
            amide: ({n}) => ({to: ['amine', n - 1], pushes: 'NH₂ is brominated & deprotonated;1,2-R migration with Br⁻ loss gives isocyanate;Hydrolysis & decarboxylation give 1° amine (1 fewer C)!', mech: MC.hofmannAmide}),
            acetan: 'Acetanilide is an N-substituted amide, not a 1° amide (–CONH₂).'
          }
        }),
            rx('NH₃, excess', 'NH3', {
          wants: ['hal1', 'acyl', 'anhyd', 'epox'],
          none: 'NH₃ acts as a nucleophile on 1° halides, acyl chlorides, and anhydrides.',
          rules: {
            br1: to('amine', 'N attacks from behind;Excess NH₃ suppresses polyalkylation', mechSN2('br1', 'H₃N')),
            br1b: ({n}) => ({outLabel: '2-methyl' + ST[n - 1] + 'an-1-amine', pushes: 'NH₃ attacks the unhindered CH₂–Br carbon from behind (SN2);Excess NH₃ limits polyalkylation'}),
            cl1: to('amine', 'SN2 displacement gives 1° amine', mechSN2('br1', 'H₃N')),
            pbenzbr: {outLabel: 'Benzylamine (PhCH₂NH₂)', pushes: 'NH₃ attacks benzylic carbon; excess NH₃ deprotonates!', mech: () => MC.sn2({n: ['H', 'H', 'Ph']}, 'H₃N')},
            epox: ({n}) => ({to: ['aminoal', Math.max(2, n)], pushes: 'NH₃ attacks the less hindered epoxide carbon; protonation gives a 2-aminoalcohol.'}),
            epox3: ({n}) => ({outLabel: n === 4 ? '2-amino-2-methylpropan-1-ol' : '3-amino-2-methyl' + ST[n - 1] + 'an-2-ol', pushes: 'NH₃ attacks the less hindered epoxide carbon; protonation gives the aminoalcohol.'}),
            acyl: to('amide', 'Nucleophilic acyl substitution: NH₃ attacks C=O and Cl⁻ leaves → 1° amide!'),
            anhyd: ({n}) => ({to: ['amide', Math.max(2, Math.floor(n / 2))], pushes: 'Ammonolysis gives 1° amide + RCOONH₄'}),
            acid: 'Acid–base at room temperature forms ammonium salt (heating drives off H₂O to give amide).'
          }
        }),
            rx('1° bromide', 'RBr', {
          wants: ['phth'],
          none: 'Gabriel phthalimide synthesis prepares pure 1° aliphatic amines (never arylamines, because SN2 fails on Ar–X).',
          rules: {
            phth: ({n}) => ({to: ['amine', 1], pushes: 'Phthalimide N⁻ attacks R–Br via SN2;Hydrazinolysis or NaOH hydrolysis releases pure 1° amine (zero 2°/3° contamination)!'})
          }
        }),
            rx('CHCl₃, NaOH', 'CHCl3 HO', {
          ok: heat, need: 'warm / heat',
          wants: ['am1', 'poh', 'phox'],
          none: 'With base, CHCl₃ gives Reimer–Tiemann on phenols or Carbylamine test on 1° amines (2°/3° amines fail).',
          rules: {
            poh: ar('sal', 'HO⁻ makes phenoxide and :CCl₂;Ortho attack & hydrolysis yield salicylaldehyde', () => MC.reimer(false)),
            phox: ar('sal', 'Phenoxide ortho attack on :CCl₂ → salicylaldehyde', () => MC.reimer(true)),
            amine: ({n}) => ({to: ['isocy', n + 1], pushes: 'Carbylamine test! 1° amine attacks :CCl₂;Base eliminates 2 HCl → foul-smelling isocyanide (R–NC)!'}),
            an: 'Carbylamine test! Aniline (1° arylamine) forms foul-smelling phenyl isocyanide (Ph–NC)!',
            am2: 'Negative Carbylamine test: 2° amines lack two N–H protons and do NOT form isocyanides.',
            am3: 'Negative Carbylamine test: 3° amines have no N–H and do NOT react.'
          }
        }),
            rx('PhSO₂Cl, KOH', 'PhSO2Cl HO', {
          wants: ['am'],
          none: 'Hinsberg’s reagent distinguishes 1°, 2°, and 3° amines.',
          rules: {
            amine: {outLabel: 'N-Alkylbenzenesulfonamide anion (soluble K⁺ salt)', pushes: 'Hinsberg (1° amine): forms N-alkylbenzenesulfonamide which HAS an acidic N–H → dissolves in KOH!', mech: () => MC.hinsberg('1')},
            am2: {outLabel: 'N,N-Dialkylbenzenesulfonamide (white precipitate)', pushes: 'Hinsberg (2° amine): forms N,N-dialkylbenzenesulfonamide with NO N–H → insoluble in KOH!', mech: () => MC.hinsberg('2'), vis: VIS.whitePpt},
            am3: 'Hinsberg (3° amine): no N–H to react with PhSO₂Cl → remains unchanged (soluble only on adding HCl).',
            an: {outLabel: 'N-Phenylbenzenesulfonamide anion (soluble K⁺ salt)', pushes: 'Hinsberg: forms PhNHSO₂Ph (soluble in KOH).', mech: () => MC.hinsberg('an')}
          }
        }),
            rx('PhCOCl, NaOH', 'PhCOCl HO', {
          wants: ['am1', 'am2', 'poh', 'ol'],
          none: 'Schotten–Baumann benzoylation acylates phenols, alcohols, and 1°/2° amines.',
          rules: {
            poh: {outLabel: 'Phenyl benzoate', pushes: 'Schotten–Baumann: phenoxide O attacks PhCOCl; Cl⁻ leaves to give phenyl benzoate.', mech: () => MC.attack('PhO⁻', 'O', 'Ph', 'Cl', 2, 'Schotten–Baumann benzoylation.')},
            an: {outLabel: 'Benzanilide (PhNHCOPh)', pushes: 'Schotten–Baumann: aniline N attacks PhCOCl; Cl⁻ leaves to give benzanilide.', mech: () => MC.attack('PhNH₂', 'O', 'Ph', 'Cl', 2, 'Schotten–Baumann benzoylation.')},
            amine: {outLabel: 'N-Alkylbenzamide', pushes: 'Schotten–Baumann: 1° amine N attacks PhCOCl; Cl⁻ leaves to give N-alkylbenzamide.', mech: () => MC.attack('RNH₂', 'O', 'Ph', 'Cl', 2, 'Schotten–Baumann benzoylation.')},
            ol1: ({n}) => ({outLabel: n === 1 ? 'Methyl benzoate' : ST[n] + 'yl benzoate', pushes: 'Schotten–Baumann: alcohol O attacks PhCOCl; Cl⁻ leaves to give the alkyl benzoate (pyridine is the cleaner base).', mech: () => MC.attack('ROH', 'O', 'Ph', 'Cl', 2, 'Benzoylation of an alcohol.')}),
            am2: {outLabel: 'N,N-Dialkylbenzamide', pushes: 'Schotten–Baumann: 2° amine N attacks PhCOCl; Cl⁻ leaves to give N,N-dialkylbenzamide (no N–H remains after acylation).', mech: () => MC.attack('R₂NH', 'O', 'Ph', 'Cl', 2, 'Schotten–Baumann benzoylation.'), vis: VIS.decol}
          }
        }),
            rx('CH₃Cl alone', 'CH3Cl', {
          wants: ['ar', 'am'],
          none: 'Without AlCl₃, CH₃Cl is not electrophilic enough to attack an aromatic ring.',
          rules: {
            bz: 'No reaction: benzene requires AlCl₃ to activate CH₃Cl.',
            tol: 'No reaction without AlCl₃.',
            amine: to('am2', 'SN2 N-methylation gives 2° amine', undefined, 1)
          }
        }),
            rx('CH₃COCl alone', 'AcCl', {
          wants: ['ol', 'poh', 'am'],
          none: 'Without AlCl₃, acetyl chloride does not acylate benzene, though it readily acylates alcohols, phenols, and amines.',
          rules: {
            bz: 'No reaction: benzene requires AlCl₃ to generate the acylium ion CH₃–C≡O⁺.',
            ol1: ({n}) => ({to: ['aest', n + 2], pushes: 'Alcohol O attacks acyl carbon;Cl⁻ leaves → alkyl ethanoate + HCl!'}),
            poh: 'Acetylates phenol to phenyl acetate + HCl.',
            an: ar('acetan', 'Acylates aniline to acetanilide + HCl.'),
            amine: 'Acylates 1° amine to N-alkylacetamide.'
          }
        }),
            rx('NaN₃, then H₂O', 'NaN3', {
          wants: ['acyl'],
          none: 'Curtius rearrangement: acyl azides lose N₂ to isocyanates; hydrolysis gives a 1° amine with one fewer carbon.',
          rules: {acyl: ({n}) => n < 2 ? 'Methanoyl chloride is unstable and not modelled.' : ({to: ['amine', n - 1], pushes: 'NaN₃ replaces Cl; heating loses N₂ as the acyl nitrene rearranges to R–N=C=O; hydrolysis/decarboxylation gives a 1° amine (one fewer carbon).', mech: () => MC.curtius(MC.alk(n - 1))})}
        }),
            rx('HN₃, conc. H₂SO₄', 'HN3 H2SO4', {
          wants: ['acid'],
          none: 'Schmidt reaction: HN₃/H₂SO₄ converts carboxylic acids into 1° amines with one fewer carbon.',
          rules: {acid: ({n}) => n < 2 ? 'Methanoic acid has no R group to migrate.' : {to: ['amine', n - 1], pushes: 'Protonated HN₃ adds to the acylium ion; N₂ leaves as R migrates to N; hydrolysis gives a 1° amine (one fewer carbon).', mech: () => MC.schmidt(MC.alk(n - 1))}}
        }),
            rx('Reformatsky reaction', 'Zn BrCH2CO2Et', {
          ok: c => c.s === 'e' && c.T >= 1,
          need: 'dry ether and gentle warming, then an acid work-up',
          wants: ['ald'],
          none: 'Only aldehydes are modelled here. Zn inserts into the C–Br bond of ethyl bromoacetate to form the Reformatsky reagent, which adds to an aldehyde C=O; aqueous acid work-up gives a β-hydroxy ester.',
          rules: {
            ald: ({n}) => ({to: ['bhest', n + 4], pushes: 'Zn inserts into the C–Br bond of ethyl bromoacetate to give the zinc enolate (Reformatsky reagent);The zinc enolate carbon attacks the aldehyde C=O (six-membered cyclic transition state);Aqueous acid work-up protonates the zinc alkoxide to give the β-hydroxy ester', mech: () => MC.carbonyl({r: [R4(n - 1), 'H']}, 'CH₂CO₂Et')})
          }
        }),
            rx('Tishchenko reaction', 'AlOEt3', {
          ok: c => c.s === '' || c.s === 'e',
          need: 'dry, non-protic conditions',
          wants: ['ald'],
          none: 'Tishchenko reaction needs an aldehyde and aluminium ethoxide under dry, non-protic conditions.',
          rules: {
            ald: ({n}) => n === 1
              ? {note: 'Methanal prefers Cannizzaro/other pathways; not modelled here.'}
              : n === 2
                ? {to: ['est', 4], pushes: 'The aldehyde oxygen binds to Al and an alkoxide adds to the C=O, giving a hemiacetal-type aluminium alkoxide;The hemiacetal C–H transfers a hydride to a second aldehyde held on the same aluminium (cyclic transition state);The first unit becomes the ester C=O and the second becomes the alkoxide RCH₂O–Al; exchange releases the ester RCOOCH₂R', mech: () => MC.tishchenko(MC.alk(n - 1))}
                : {outLabel: ST[n] + 'yl ' + ST[n] + 'anoate', pushes: 'The aldehyde oxygen binds to Al and an alkoxide adds to the C=O, giving a hemiacetal-type aluminium alkoxide;The hemiacetal C–H transfers a hydride to a second aldehyde held on the same aluminium (cyclic transition state);The first unit becomes the ester C=O and the second becomes the alkoxide RCH₂O–Al; exchange releases the ester RCOOCH₂R', mech: () => MC.tishchenko(MC.alk(n - 1))}
          }
        }),
            rx('Robinson annulation', 'MVK NaOEt', {
          ok: c => c.s === 'a' && c.T >= 2,
          need: 'ethanol and warming (the ring closes and dehydrates when heated)',
          wants: ['chone'],
          none: 'Robinson annulation needs a cyclohexanone enolate and methyl vinyl ketone with warming.',
          rules: {
            chone: ({n}) => ({to: ['rob1', 10], pushes: 'EtO⁻ removes an α-H from cyclohexanone to give the enolate;The enolate attacks the β-carbon of methyl vinyl ketone (Michael addition);Protonation gives the 1,5-diketone 2-(3-oxobutyl)cyclohexanone;EtO⁻ removes an α-H from the CH₃ of the side-chain ketone;That enolate attacks the ring C=O (intramolecular aldol) closing a six-membered ring;E1cB loss of water gives the conjugated bicyclic enone', mech: () => MC.robinson()})
          }
        }),
            rx('Michael addition', 'Malonic NaOEt', {
          ok: c => c.s === 'a' && c.T === 1 && !c.l,
          need: 'ethanol at room temperature (NaOEt/EtOH)',
          wants: ['benzalacetone'],
          none: 'Michael addition here needs the enolate of diethyl malonate and an α,β-unsaturated ketone acceptor.',
          rules: {
            benzalacetone: () => ({to: ['michad', 17], pushes: 'EtO⁻ removes the acidic α-H of diethyl malonate to give a stabilised enolate;The enolate carbon attacks the β-carbon of the enone (conjugate 1,4-addition) and the C=C π electrons move onto the carbonyl oxygen;The new enolate is protonated by EtOH to give the Michael adduct', mech: () => MC.michael()})
          }
        }),
            rx('Claisen–Schmidt condensation', 'Acetone HO', {
          wants: ['arAld'],
          none: 'Claisen–Schmidt condensation needs an aromatic aldehyde without an α-H and an enolisable ketone (acetone).',
          rules: {bald: () => ({to: ['benzalacetone', 10], pushes: 'HO⁻ removes an α-H from acetone; the enolate attacks benzaldehyde; E1cB dehydration gives benzalacetone (PhCH=CHCOCH₃).', mech: () => MC.aldol()})}
        }),
            rx('Claisen–Schmidt (ethanal)', 'EthanalHO', {
          wants: ['arAld'],
          none: 'Claisen–Schmidt condensation needs an aromatic aldehyde without an α-H and an enolisable aldehyde (ethanal).',
          rules: {
            bald: () => ({to: ['cinnald', 9], pushes: 'HO⁻ removes an α-H from ethanal;The enolate attacks benzaldehyde (no α-H, so it can only be the electrophile);E1cB dehydration gives the conjugated cinnamaldehyde', mech: () => MC.claisenSchmidtEthanal()}),
            ald: () => ({note: 'Two partners that can both form enolates give up to four products (two self-aldols and two crossed aldols), plus dehydration products when heated, so the reaction is not useful as a single-product synthesis. Use a partner with no α-H (for example benzaldehyde or methanal) as the electrophile, or form one enolate completely first (for example with LDA).'}),
            ket: () => ({note: 'Two partners that can both form enolates give up to four products (two self-aldols and two crossed aldols), plus dehydration products when heated, so the reaction is not useful as a single-product synthesis. Use a partner with no α-H (for example benzaldehyde or methanal) as the electrophile, or form one enolate completely first (for example with LDA).'})
          }
        })
          ];
        },
        named: [
          {order: 4, line: "Wurtz reaction|Na, dry ether|br1"},
          {order: 5, line: "Soda-lime decarboxylation|Soda lime, heat|acid"},
          {order: 6, line: "Kolbe electrolysis|Electrolysis (NaOH / KOH)|acid"},
          {order: 10, line: "Wolff–Kishner reduction|NH₂NH₂, KOH, heat|ald"},
          {order: 40, line: "Hunsdiecker reaction|Br₂, Ag⁺ (Hunsdiecker)|acid"},
          {order: 41, line: "Wurtz–Fittig reaction|Na, CH₃Br, dry ether|pbr"},
          {order: 42, line: "Fittig reaction|Na, dry ether|pbr"},
          {order: 44, line: "Ullmann biaryl synthesis|Cu, heat|pbr"},
          {order: 46, line: "Kolbe nitrile synthesis|NaCN|br1"},
          {order: 47, line: "Isocyanide (carbylamine-type) synthesis|AgCN|br1"},
          {order: 48, line: "Hofmann ammonolysis|NH₃, excess|br1"},
          {order: 49, line: "Grignard reagent formation|Mg, dry ether|br1"},
          {order: 50, line: "Grignard carboxylation|CO₂, then H₃O⁺|mg"},
          {order: 51, line: "Grignard addition|CH₃MgBr|ald"},
          {order: 60, line: "Reimer–Tiemann reaction|CHCl₃, NaOH|poh"},
          {order: 61, line: "Aspirin synthesis|Acetic anhydride, H⁺|sac"},
          {order: 76, line: "Benzoin condensation|NaCN / KCN, EtOH|bald"},
          {order: 77, line: "Perkin condensation|(CH₃CO)₂O, heat|bald"},
          {order: 78, line: "Knoevenagel condensation|Malonic ester, base|ald"},
          {order: 79, line: "Wittig reaction|Ph₃P=CH₂ (Wittig)|ald"},
          {order: 82, line: "Fischer esterification|EtOH, H⁺|acid"},
          {order: 84, line: "Hell–Volhard–Zelinsky reaction|P, Br₂|acid"},
          {order: 85, line: "Claisen condensation|NaOEt, EtOH|est"},
          {order: 86, line: "Claisen condensation|NaOEt, EtOH|est|4"},
          {order: 87, line: "Dieckmann condensation|NaOEt, EtOH|dies"},
          {order: 88, line: "Hofmann bromamide degradation|Br₂, NaOH|amide"},
          {order: 89, line: "Gabriel phthalimide synthesis|1° bromide|phth"},
          {order: 90, line: "Carbylamine reaction|CHCl₃, NaOH|amine"},
          {order: 91, line: "Hinsberg test|PhSO₂Cl, KOH|amine"},
          {order: 110, line: "Schotten–Baumann reaction|PhCOCl, NaOH|poh"},
          {order: 111, line: "Schotten–Baumann reaction|PhCOCl, NaOH|an"},
          {order: 112, line: "Schotten–Baumann reaction|PhCOCl, NaOH|amine"},
          {order: 114, line: "Reformatsky reaction|Reformatsky reaction|ald"},
          {order: 115, line: "Tishchenko reaction|Tishchenko reaction|ald"},
          {order: 116, line: "Strecker synthesis|Strecker synthesis|ald"},
          {order: 123, line: "Robinson annulation|Robinson annulation|chone"},
          {order: 124, line: "Michael addition|Michael addition|benzalacetone"},
          {order: 125, line: "Claisen–Schmidt condensation|Claisen–Schmidt (ethanal)|bald"},
          {order: 126, line: "Claisen–Schmidt condensation|Claisen–Schmidt condensation|bald"},
          {order: 127, line: "Curtius rearrangement|NaN₃, then H₂O|acyl"},
          {order: 128, line: "Schmidt reaction|HN₃, conc. H₂SO₄|acid"},
          {order: 130, line: "Bromoform reaction|Br₂, NaOH|ket"}
        ],
        contrasts: [
          [(o, st) => o.lab === 'NaCN' && st.g === 'br1', (o, st) => ({label: 'Try AgCN instead', run: () => {st.tray = new Set(['AgCN']);}})],
          [(o, st) => o.lab === 'AgCN' && st.g === 'br1', (o, st) => ({label: 'Try NaCN instead', run: () => {st.tray = new Set(['NaCN']);}})],
          [(o, st) => o.lab === 'KNO₂' && st.g === 'br1', (o, st) => ({label: 'Try AgNO₂ instead', run: () => {st.tray = new Set(['AgNO2']);}})],
          [(o, st) => o.lab === 'AgNO₂' && st.g === 'br1', (o, st) => ({label: 'Try KNO₂ instead', run: () => {st.tray = new Set(['KNO2']);}})]
        ],
        selfMult: {"Wurtz reaction":2,"Aldol addition":2,"Cannizzaro reaction":2,"Claisen condensation":2,"Benzoin condensation":2,"Kolbe electrolysis":2},
        selfRule: (o, st) => (o.lab === 'P₂O₅, heat' && st.g === 'acid') || (o.lab === 'Na, dry ether' && (st.g === 'pbr' || st.g === 'pcl'))
      };
    });
