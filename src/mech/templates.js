    const MechTemplates = (() => {
      const {F, key, mol, join, compile, advanceOne, seq, mk, clone, as, ph} = MechGraph;
      const R4 = i => i <= 0 ? 'H' : i === 1 ? 'CH₃' : i === 2 ? 'Et' : 'R';

      const gSN2 = (x, k = 1) => ({C: [0, 0, 0], H: [x, 0.94 * k, 0], Me: [x, -0.47 * k, 0.82 * k], Et: [x, -0.47 * k, -0.82 * k]});

      const subSN2 = {'C-H': 1, 'C-Me': 1, 'C-Et': 1};

      const CORE = {
        SN2: {
          facts: 'Rate = k[RX][Nu⁻]. One step. Inversion every time: here (R) gives (S). Methyl > 1° > 2° ≫ 3°. Polar aprotic solvents speed it up.',
          f: [
            F('Backside approach', 40, {...gSN2(-0.33), O: [-2.8, 0, 0], Br: [1.3, 0, 0]}, {...subSN2, 'C-Br': 1, 'C-O': 0}, 'HO⁻ approaches 180° to C–Br, where the σ* orbital has its large lobe.', {O: '−'}, [['O', 'C'], ['C-Br', 'Br']]),
            F('Transition state ‡', 120, {...gSN2(0), O: [-1.6, 0, 0], Br: [1.6, 0, 0]}, {...subSN2, 'C-Br': 0.5, 'C-O': 0.5}, 'Five groups crowd one carbon. The three spectators are coplanar. Bulky groups raise this peak.', {O: 'δ−', Br: 'δ−'}),
            F('Inverted product', 10, {...gSN2(0.33), O: [-1.2, 0, 0], Br: [2.8, 0, 0]}, {...subSN2, 'C-Br': 0, 'C-O': 1}, 'The umbrella has flipped: Walden inversion. Rotate the view to check.', {Br: '−'})
          ]
        },
        E2: (() => {
          const b = {'Ca-Cb': 1, 'Ca-Br': 1, 'Cb-H': 1, 'Ca-H2': 1, 'Ca-Me': 1, 'Cb-H3': 1, 'Cb-Me2': 1, 'O-H': 0};
          const p = y => ({Ca: [0.6, 0, 0], Cb: [-0.6, 0, 0], Me: [1.2, -0.3 * y, 0.9], H2: [1.2, -0.3 * y, -0.9], Me2: [-1.2, 0.3 * y, -0.9], H3: [-1.2, 0.3 * y, 0.9]});
          return {
            facts: 'Rate = k[RX][B]. One step. Needs H and leaving group anti-periplanar. Gives trans-but-2-ene here. Large H/D isotope effect. Bulky bases favour the Hofmann alkene.',
            f: [
              F('Anti-periplanar setup', 30, {...p(1), Br: [0.9, 1.3, 0], H: [-0.9, -1.1, 0], O: [-1.6, -2.2, 0]}, b, 'H, Cβ, Cα and Br lie in one plane, on opposite sides. The C–H σ can overlap the C–Br σ*.', {O: '−'}, [['O', 'H'], ['Cb-H', 'Ca-Cb'], ['Ca-Br', 'Br']]),
              F('Transition state ‡', 115, {...p(0.5), Br: [1.1, 1.7, 0], H: [-1.1, -1.5, 0], O: [-1.4, -2, 0]}, {...b, 'Ca-Cb': 1.5, 'Ca-Br': 0.5, 'Cb-H': 0.5, 'O-H': 0.5}, 'Three things happen together and the π bond is partly formed.', {O: 'δ−', Br: 'δ−'}),
              F('Alkene released', 0, {...p(0), Br: [2, 1.9, 0], H: [-2, -1.7, 0], O: [-2.9, -2.3, 0]}, {...b, 'Ca-Cb': 2, 'Ca-Br': 0, 'Cb-H': 0, 'O-H': 1}, 'Both carbons are now sp² and flat. The methyls end up trans.', {Br: '−'})
            ]
          };
        })(),
        SN1: (() => {
          const b = {'C-Me': 1, 'C-Et': 1, 'C-Pr': 1, 'C-Br': 1, 'C-O': 0, 'O-H': 1, 'O-H2': 1, 'H2-W': 0};
          const s = (x, k) => ({C: [0, 0, 0], Me: [x, k, 0], Et: [x, -0.5 * k, 0.87 * k], Pr: [x, -0.5 * k, -0.87 * k]});
          const w = (o, h2 = [o - 0.5, -0.8, 0]) => ({O: [o, 0, 0], H: [o - 0.5, 0.8, 0], H2: h2, W: [o - 1.3, -1.7, 0]});
          return {
            facts: 'Rate = k[RX]. Cation formation is rate-determining. 3° > 2° ≫ 1°. Near racemisation, often with slight excess inversion because Br⁻ shields one face (ion pair). Watch for hydride and methyl shifts.',
            f: [
              F('Tertiary halide', 30, {...s(-0.33, 0.94), Br: [1.3, 0, 0], ...w(-3.3)}, b, '3-Bromo-3-methylhexane in water. First the C–Br bond must break on its own.', {}, [['C-Br', 'Br']]),
              F('TS1 ‡ (slow step)', 125, {...s(-0.15, 1), Br: [1.9, 0, 0], ...w(-3.1)}, {...b, 'C-Br': 0.5}, 'Charge separates. Protic solvent stabilises it.', {C: 'δ+', Br: 'δ−'}),
              F('Planar carbocation', 80, {...s(0, 1.05), Br: [2.8, 0, 0], ...w(-2.6)}, {...b, 'C-Br': 0}, 'sp² carbon with an empty p orbital. Water can attack either face.', {C: '+', Br: '−'}, [['O', 'C']]),
              F('TS2 ‡', 90, {...s(0.15, 1), Br: [2.9, 0, 0], ...w(-1.8)}, {...b, 'C-Br': 0, 'C-O': 0.5}, 'The new C–O bond is forming.', {C: 'δ+', O: 'δ+'}),
              F('Oxonium ion', 55, {...s(0.33, 0.94), Br: [3, 0, 0], ...w(-1.25)}, {...b, 'C-Br': 0, 'C-O': 1}, 'A second water removes the extra proton.', {O: '+', Br: '−'}, [['W', 'H2'], ['O-H2', 'O']]),
              F('TS3 ‡', 62, {...s(0.33, 0.94), Br: [3, 0, 0], ...w(-1.25, [-2, -1.2, 0])}, {...b, 'C-Br': 0, 'C-O': 1, 'O-H2': 0.5, 'H2-W': 0.5}, 'Proton transfer is very fast.', {O: 'δ+'}),
              F('Alcohol', 5, {...s(0.33, 0.94), Br: [3, 0, 0], ...w(-1.25, [-2.4, -1.6, 0]), W: [-2.9, -2, 0]}, {...b, 'C-Br': 0, 'C-O': 1, 'O-H2': 0, 'H2-W': 1}, '3-Methylhexan-3-ol and H₃O⁺.', {W: '+', Br: '−'})
            ]
          };
        })(),
        E1: (() => {
          const b = {'Ca-Cb': 1, 'Ca-Br': 1, 'Cb-H': 1, 'Ca-Me': 1, 'Ca-Me2': 1, 'Cb-H2': 1, 'Cb-Me3': 1, 'O-H': 0};
          const p = y => ({Ca: [0.6, 0, 0], Cb: [-0.6, 0, 0], Me: [1.2, -0.3 * y, 0.9], Me2: [1.2, -0.3 * y, -0.9], Me3: [-1.2, 0.3 * y, -0.9], H2: [-1.2, 0.3 * y, 0.9]});
          const c = (y, br, h, o) => ({...p(y), Br: br, H: h, O: o});
          return {
            facts: 'Rate = k[RX]. Same first step as SN1, so they compete. Heat favours E1. No anti-periplanar demand in the starting halide. Zaitsev alkene (2-methylbut-2-ene) is major.',
            f: [
              F('Tertiary halide', 30, c(1, [0.9, 1.3, 0], [-0.9, -1.1, 0], [-2.2, -2.3, 0]), b, '2-Bromo-2-methylbutane. The leaving group goes first.', {}, [['Ca-Br', 'Br']]),
              F('TS1 ‡ (slow step)', 125, c(0.5, [1.2, 1.8, 0], [-0.9, -1.1, 0], [-2, -2.2, 0]), {...b, 'Ca-Br': 0.5}, 'Same barrier as in SN1.', {Ca: 'δ+', Br: 'δ−'}),
              F('Carbocation', 80, c(0, [2, 2, 0], [-0.7, -1.2, 0], [-1.8, -2.2, 0]), {...b, 'Ca-Br': 0}, 'A β C–H lined up with the empty p orbital can now be removed.', {Ca: '+', Br: '−'}, [['O', 'H'], ['Cb-H', 'Ca-Cb']]),
              F('TS2 ‡', 92, c(0, [2.3, 2, 0], [-0.9, -1.4, 0], [-1.4, -2, 0]), {...b, 'Ca-Br': 0, 'Cb-H': 0.5, 'O-H': 0.5, 'Ca-Cb': 1.5}, 'Water, a weak base, takes the proton.', {O: 'δ+'}),
              F('Alkene', 10, c(0, [2.5, 2, 0], [-2, -1.7, 0], [-2.6, -2, 0]), {...b, 'Ca-Br': 0, 'Cb-H': 0, 'O-H': 1, 'Ca-Cb': 2}, 'The more substituted alkene forms.', {O: '+', Br: '−'})
            ]
          };
        })(),
        SNAr: (() => {
          const R = (i, r = 1.1) => [r * Math.cos(i * Math.PI / 3), r * Math.sin(i * Math.PI / 3), 0];
          const p = (f, o) => ({C1: R(0), C2: R(1), C3: R(2), C4: R(3), C5: R(4), C6: R(5), N2: R(1, 2.1), N4: R(3, 2.1), F: f, O: o});
          const b = {'C1-C2': 2, 'C2-C3': 1, 'C3-C4': 2, 'C4-C5': 1, 'C5-C6': 2, 'C6-C1': 1, 'C2-N2': 1, 'C4-N4': 1, 'C1-F': 1, 'C1-O': 0};
          const m = {...b, 'C1-C2': 1, 'C1-O': 1};
          return {
            facts: 'Rate = k[ArX][Nu⁻]. Addition, then elimination. Needs EWG ortho or para. F > Cl > Br > I, because addition is slow and F makes that carbon most electron-poor.',
            f: [
              F('1-Fluoro-2,4-dinitrobenzene', 30, p([2.2, 0, 0], [2.6, -1.8, 1.6]), b, 'Methoxide attacks the carbon carrying F, from above the ring.', {O: '−'}, [['O', 'C1'], ['C1-C2', 'C2']]),
              F('TS1 ‡ (slow step)', 110, p([2.2, 0, 0.3], [1.8, -0.6, 1.2]), {...b, 'C1-C2': 1.5, 'C1-O': 0.5}, 'Aromaticity is being lost.', {O: 'δ−', C2: 'δ−'}),
              F('Meisenheimer complex', 65, p([1.8, 0.2, -0.8], [1.7, -0.2, 0.9]), m, 'C1 is sp³. The charge sits ortho and para, spreading into both NO₂ groups.', {C2: '−'}, [['C2', 'C1-C2'], ['C1-F', 'F']]),
              F('TS2 ‡', 80, p([2.3, 0.2, -1.3], [2, 0, 0.5]), {...m, 'C1-C2': 1.5, 'C1-F': 0.5}, 'F⁻ leaves and the ring starts to regain aromaticity.', {F: 'δ−'}),
              F('Aryl ether', 0, p([3, 0.3, -1.7], [2.2, 0, 0]), {...m, 'C1-C2': 2, 'C1-F': 0}, '2,4-Dinitroanisole and F⁻.', {F: '−'})
            ]
          };
        })()
      };

      const sn2 = (s, x) => clone(CORE.SN2, {H: s.n[0], Me: s.n[1], Et: s.n[2], O: x},
        [x + '⁻ attacks from the side opposite Br.', 'One step: C–' + x + ' forms as C–Br breaks.', 'Configuration at carbon is inverted.'],
        'SN2: rate = k[RX][Nu⁻]. Backside attack, one step.');

      const e2 = (s, x) => clone(CORE.E2, {Me: s.e[0], H2: s.e[1], H3: s.e[2], Me2: s.e[3], O: x},
        ['The base takes a β-H that is anti-periplanar to Br.', 'C–H breaks, π bond forms and Br⁻ leaves together.', 'The alkene is flat.'],
        'E2: rate = k[RX][B]. Anti-periplanar H required.');

      const e2dibr = (s, x) => {
        const m = e2(s, x);
        m.facts = 'Step 1 of 2: the base removes the β-H and Br⁻ leaves, giving the vinyl bromide (bromoalkene). A second E2 on the vinyl bromide (stronger base or higher temperature) is needed to reach the alkyne. To watch step 2, pick Bromoethene with NaNH₂.';
        return m;
      };

      const e2vinyl = () => mk('E2 on a vinyl bromide: a very strong base removes the vinylic H that is anti to Br, and a second π bond forms.',
        'Ca C .6 0,Cb C -.6 0,Br Br 1.7 .9,Ha H 1.2 -.9,Hb H -1.7 -.9,Hc H -1.2 .9,B NH₂ -2.7 -1.9',
        'Ca-Cb 2,Ca-Br 1,Ca-Ha 1,Cb-Hb 1,Cb-Hc 1,B-Hb 0', [
        ['Base meets the anti H', 40, '', '', 'B −', 'B>Hb,Cb-Hb>Ca-Cb,Ca-Br>Br', 'H and Br are trans across the C=C, so they are anti-periplanar.'],
        ['TS ‡', 125, 'Br 2 1.3,Hb -1.5 -.7,B -2.3 -1.6', 'Ca-Cb 2.5,Ca-Br .5,Cb-Hb .5,B-Hb .5', '', '', 'A vinylic C–H is hard to remove, so a very strong base such as NH₂⁻ is needed.'],
        ['Alkyne released', 0, 'Br 2.6 1.9,Ha 1.7 0,Hc -1.7 0,Hb -3.3 -1.6', 'Ca-Cb 3,Ca-Br 0,Cb-Hb 0,B-Hb 1', 'Br −', '', 'Both carbons are now sp and the molecule is linear.']
      ]);

      const sn1 = s => clone(CORE.SN1, {Me: s.n[0], Et: s.n[1], Pr: s.n[2]},
        ['Br⁻ must leave first.', 'Slow step.', 'Flat cation, open on both faces.', 'Water attacks.', 'Oxonium ion.', 'Water takes a proton.', 'Alcohol formed.'],
        'SN1: rate = k[RX]. Cation intermediate.');

      const e1 = s => clone(CORE.E1, {Me: s.e[0], Me2: s.e[1], H2: s.e[2], Me3: s.e[3], O: 'H₂O'},
        ['Br⁻ leaves first.', 'Slow step.', 'The cation has a β-H beside the empty p orbital.', 'Water removes it.', 'Alkene formed.'],
        'E1: rate = k[RX]. Favoured over SN1 by heat.');

      const dehyd2 = s => {
        const m = as(e1({e: s.e}), {Br: 'OH₂⁺'});
        ['Protonated alcohol', 'TS1 ‡ (slow step)', 'Carbocation', 'TS2 ‡', 'Alkene'].forEach((t, i) => m.f[i].title = t);
        ['Water leaves from the protonated OH.', 'Slow step.', 'A β C–H lines up with the empty p orbital.', 'A base (water or HSO₄⁻) takes the proton.', 'The more substituted alkene forms.'].forEach((t, i) => m.f[i].note = t);
        m.facts = 'Dehydration: protonation makes OH a good leaving group, a cation forms (E1), then a β-H is lost. Zaitsev product; shifts are possible for longer chains.';
        return m;
      };

      function alkene(s, type) {
        const at = {C1: [-0.6, 0, 0], C2: [0.6, 0, 0], a: [-1.2, 0.9, 0], b: [-1.2, -0.9, 0], c: [1.3, 0.9, 0.4], d: [1.3, -0.9, 0.4]};
        const l = {C1: 'C', C2: 'C', a: 'H', b: 'H', c: s.r[0], d: s.r[1], X: 'Br', Y: type === 'br2' || type === 'cl2' ? (type === 'cl2' ? 'Cl' : 'Br') : 'H'};
        if (type === 'cl2') l.X = 'Cl';
        const bo = {'C1-C2': 2, 'C1-a': 1, 'C1-b': 1, 'C2-c': 1, 'C2-d': 1};
        if (type === 'br2' || type === 'cl2' || type === 'hobr') {
          l.Y = type === 'hobr' ? 'OH₂' : l.Y;
          return seq(type === 'hobr' ? 'Halohydrin formation: bromonium opened by water at the more substituted carbon (anti).' : 'Anti addition through a cyclic halonium ion.', l, {...at, X: [0, 2, 0], Y: [0, 3, 0]}, {...bo, 'X-Y': 1, 'C1-X': 0, 'C2-X': 0, 'C2-Y': 0}, [
            ['Alkene meets halogen', 30, {}, {}, 'The π cloud polarises X–X.', {}, [['C1-C2', 'X'], ['X-Y', 'Y']]],
            ['TS1 ‡', 100, {X: [0, 1.6, 0], Y: [1.8, 2.4, -0.35]}, {'X-Y': 0.5, 'C1-X': 0.5, 'C2-X': 0.5, 'C1-C2': 1.5}, 'Both carbons bond to one halogen.'],
            ['Halonium ion', 65, {X: [0, 1.2, 0], Y: [3.6, -2, -0.35]}, {'X-Y': 0, 'C1-X': 1, 'C2-X': 1, 'C1-C2': 1}, 'The three-membered ring blocks the top face.', {X: '+', Y: type === 'hobr' ? '' : '−'}, [['Y', 'C2'], ['C2-X', 'X']]],
            ['TS2 ‡', 75, {Y: [0.9, -1.6, 0], X: [-0.3, 1.2, 0]}, {'C2-X': 0.5, 'C2-Y': 0.5}, (type === 'hobr' ? 'Water' : 'Halide') + ' attacks the more substituted carbon from below.'],
            [type === 'hobr' ? 'anti-Bromohydrin' : 'anti-Dihalide', 5, {Y: [0.7, -1.4, -0.5], X: [-0.7, 1.3, 0], c: [1.5, 0.7, 0.5], d: [1.5, 0, -0.8]}, {'C2-X': 0, 'C2-Y': 1}, 'Anti addition complete.']
          ]);
        }
        if (type === 'rad') {
          return seq('Peroxide effect: radical chain, anti-Markovnikov. Each arrow moves ONE electron (fishhook). Initiation makes Br• first.', l, {...at, X: [-1.8, 1.9, 0], Y: [2.6, 2, 0], Z: [3.5, 2, 0]}, {...bo, 'C1-X': 0, 'C2-Y': 0, 'Y-Z': 1}, [
            ['Br• approaches', 30, {}, {}, 'Br• adds to the less hindered CH₂.', {X: '•'}, [['X', 'C1', undefined, {head: 'half'}], ['C1-C2', 'C2', undefined, {head: 'half'}]]],
            ['TS1 ‡', 70, {X: [-0.7, 1.45, 0]}, {'C1-X': 0.5, 'C1-C2': 1.5}, 'C–Br is forming.'],
            ['More stable radical', 45, {X: [-1, 1.3, 0], Y: [1.6, 1.4, 0], Z: [2.5, 2, 0]}, {'C1-X': 1, 'C1-C2': 1}, 'The radical sits on the more substituted carbon and abstracts H from HBr.', {C2: '•'}, [['C2', 'Y', undefined, {head: 'half'}], ['Y-Z', 'Z', undefined, {head: 'half'}]]],
            ['TS2 ‡', 60, {Y: [0.9, 1.4, 0], Z: [2.4, 2, 0]}, {'C2-Y': 0.5, 'Y-Z': 0.5}, 'H is transferred.'],
            ['Anti-Markovnikov product', 5, {Y: [0.8, 0.9, -0.6], Z: [3, 2.2, 0]}, {'C2-Y': 1, 'Y-Z': 0}, 'A new Br• carries on the chain.', {Z: '•'}]
          ]);
        }
        if (type === 'hbo') {
          l.X = 'BH₂'; l.Y = 'H';
          return seq('Hydroboration–oxidation: concerted syn addition of B–H (boron to less hindered C), then H₂O₂/HO⁻ replaces B with OH with retention.', l, {...at, X: [-0.6, 1.9, 0], Y: [0.6, 1.9, 0]}, {...bo, 'C1-X': 0, 'C2-Y': 0, 'X-Y': 1}, [
            ['Concerted syn approach', 35, {}, {}, 'C=C π attacks empty p orbital of B while H⁻ shifts to the more substituted carbon.', {}, [['C1-C2', 'X'], ['X-Y', 'C2']]],
            ['4-Membered TS ‡', 90, {X: [-0.6, 1.3, 0], Y: [0.6, 1.3, 0]}, {'C1-X': 0.5, 'C2-Y': 0.5, 'X-Y': 0.5, 'C1-C2': 1.5}, 'Both B and H add to the same face simultaneously.'],
            ['Organoborane (→ Product)', 10, {X: [-0.8, 1.1, 0.4], Y: [0.8, 1.1, 0.4]}, {'C1-X': 1, 'C2-Y': 1, 'X-Y': 0, 'C1-C2': 1}, 'H₂O₂ / HO⁻ oxidises C–B to C–OH with retention: anti-Markovnikov product.']
          ]);
        }
        l.Y = 'H'; l.Z = 'Br';
        return seq('Markovnikov: H adds so that the more stable cation forms. No stereocontrol.', l, {...at, Y: [-0.6, 1.9, 0], Z: [-0.6, 2.9, 0]}, {...bo, 'C1-Y': 0, 'C2-Z': 0, 'Y-Z': 1}, [
          ['Alkene meets HX', 30, {}, {}, 'The π electrons take H⁺.', {}, [['C1-C2', 'Y'], ['Y-Z', 'Z']]],
          ['TS1 ‡ (slow)', 110, {Y: [-0.7, 1.4, 0], Z: [0, 2.8, 0]}, {'C1-Y': 0.5, 'Y-Z': 0.5, 'C1-C2': 1.5}, 'Positive charge builds on C2.'],
          ['Carbocation', 70, {Y: [-0.5, 0, -1.15], Z: [2, 2, 0]}, {'C1-Y': 1, 'Y-Z': 0, 'C1-C2': 1}, 'Alkyl groups stabilise it.', {C2: '+', Z: '−'}, [['Z', 'C2']]],
          ['TS2 ‡', 80, {Z: [1.0, 0, -1.35]}, {'C2-Z': 0.5}, 'Nucleophile can attack either face.'],
          ['Markovnikov product', 5, {Z: [0.6, 0, -1.15]}, {'C2-Z': 1}, 'Markovnikov addition product.']
        ]);
      }

      function carbonyl(s, x) {
        return seq('Nucleophilic addition. Aldehydes react faster than ketones (less crowding, more δ+ carbon).',
          {O: 'O', a: s.r[0], b: s.r[1], N: x, H: 'H', W: 'OH'},
          {C: [0, 0, 0], O: [0, 1.2, 0], a: [1, -0.6, 0], b: [-1, -0.6, 0], N: [-0.3, 0, 2.8], H: [1.6, 2.2, 0], W: [2.5, 2.5, 0]},
          {'C-O': 2, 'C-a': 1, 'C-b': 1, 'C-N': 0, 'O-H': 0, 'H-W': 1}, [
          ['Attack on C=O', 30, {}, {}, 'Approach is about 107° to C=O (Bürgi–Dunitz), from either face.', {N: '−'}, [['N', 'C'], ['C-O', 'O']]],
          ['TS1 ‡', 80, {N: [-0.2, 0, 1.8]}, {'C-N': 0.5, 'C-O': 1.5}, 'Carbon is turning from sp² to sp³.'],
          ['Alkoxide', 40, {N: [0, 0, 1.2], a: [1, -0.5, -0.5], b: [-1, -0.5, -0.5], O: [0, 1.2, -0.3]}, {'C-N': 1, 'C-O': 1}, 'Protonation by water (or during work-up).', {O: '−'}, [['O', 'H'], ['H-W', 'W']]],
          ['TS2 ‡', 48, {H: [0.8, 1.8, -0.3]}, {'O-H': 0.5, 'H-W': 0.5}, 'Fast proton transfer.'],
          ['Product', 10, {H: [0.6, 1.8, -0.3], W: [2.8, 2.8, 0]}, {'O-H': 1, 'H-W': 0}, 'Addition product.', {W: '−'}]
        ]);
      }

      const ring = 'a C 1.1 0,b C .55 .95,c C -.55 .95,d C -1.1 0,e C -.55 -.95,f C .55 -.95';

      const kek = 'a-b 2,b-c 1,c-d 2,d-e 1,e-f 2,f-a 1';

      const wheland = (E, pre) => mk('Electrophilic aromatic substitution: addition (slow), then loss of H⁺. ' + pre,
        ring + `,H H 2.1 0,E ${E} 1.6 .6 2.2,B Base 3 -1.6`, kek + ',a-H 1', [
        ['Ring meets electrophile', 30, '', '', 'E +', 'a-b>E', pre],
        ['TS1 ‡ (slow)', 115, 'E 1.4 .3 1.4', 'a-E .5,a-b 1.5', '', '', 'Aromaticity is being lost.'],
        ['σ-complex', 70, 'E 1.6 .2 .9,H 1.8 -.2 -.9', 'a-E 1,a-b 1', 'b +', 'B>H,a-H>a-b', 'The + charge is shared by the ortho and para carbons.'],
        ['TS2 ‡', 85, 'B 2.6 -1 -1.2', 'a-H .5,a-b 1.5,H-B .5', '', '', 'The C–H electrons return to the ring.'],
        ['Substituted arene', 5, 'E 2.2 0 0,H 2.5 -1.2 -1.2,B 3 -1.7 -1.2', 'a-H 0,a-b 2,H-B 1', 'B +', '', 'Aromaticity restored.']
      ]);

      const dzm = (Y, how) => mk(how, ring + `,N N 2.2 0,M N 3.2 0,Y ${Y} 1.6 -2`, kek + ',a-N 1,N-M 3', [
        ['Diazonium ion', 30, '', '', 'N +', 'a-N>N', 'N₂ is an outstanding leaving group.'],
        ['TS1 ‡', 100, 'N 2.6 .2,M 3.5 .4', 'a-N .5', '', '', ''],
        ['Aryl intermediate', 75, 'N 3 1.4,M 3.7 2,Y 1.6 -.9', 'a-N 0', 'a +', 'Y>a', how],
        ['TS2 ‡', 80, 'Y 1.9 -.5', 'a-Y .5', '', '', ''],
        ['Product', 0, 'Y 2.2 0', 'a-Y 1', '', '', 'N₂ has escaped, so this cannot reverse.']
      ]);

      const across = (A, B, X, Y, o, facts, n1) => mk(facts, `A ${A} -.7 0,B ${B} .7 0,X ${X} -.5 2,Y ${Y} .5 2,S surface 0 -1.9`, `A-B ${o},X-Y 1`, [
        ['Reactants', 40, '', '', '', 'A-B>X,X-Y>B', n1],
        ['TS ‡', 95, 'X -.8 1.3,Y .8 1.3', `A-B ${o - 0.5},X-Y .5,A-X .5,B-Y .5`, '', '', 'Bonds change together.'],
        ['Added product', 8, 'X -1.2 .9,Y 1.2 .9', `A-B ${o - 1},X-Y 0,A-X 1,B-Y 1`, '', '', 'Both atoms arrive on the same face.']
      ]);

      const swap = (N, X, L, facts, qn = '−') => mk(facts, `N ${N} -2.8 0,X ${X} 0 0,L ${L} 1.3 0`, 'X-L 1', [
        ['Approach', 40, '', '', `N ${qn}`, 'N>X,X-L>L', facts],
        ['TS ‡', 100, 'N -1.6 0,L 1.7 0', 'N-X .5,X-L .5', '', '', 'One bond forms as the other breaks.'],
        ['Products', 10, 'N -1.2 0,L 2.8 0', 'N-X 1,X-L 0', 'L −', '', 'Done.']
      ]);

      const attack = (Nu, Y, R, L, o, facts) => mk(facts, `C C 0 0,Y ${Y} 0 1.3,R ${R} -1.2 -.7,L ${L || '·'} 1.2 -.7,N ${Nu} 0 -.2 2.8`, `C-Y ${o},C-R 1,C-L 1,C-N 0`, [
        ['Nucleophile attacks', 35, '', '', 'N −', 'N>C,C-Y>Y', facts],
        ['TS ‡', 90, 'N 0 -.1 1.8', `C-Y ${o - 0.5},C-N .5`, '', '', ''],
        ['Tetrahedral intermediate', 45, 'N 0 -.3 1.2,R -1.2 -.7 -.5,L 1.2 -.7 -.5', `C-Y ${o - 1},C-N 1`, 'Y −', L ? 'Y>C-Y,C-L>L' : '', L ? 'The O lone pair reforms C=O and pushes out the leaving group.' : 'Work-up then adds H⁺ to the anion.'],
        ...(L
          ? [['TS2 ‡', 70, 'L 2 -1.2', `C-Y ${o - 0.5},C-L .5`, '', '', ''], ['Substituted product', 5, 'L 3 -1.8', `C-Y ${o},C-L 0`, 'L −', '', '']]
          : [['Protonation', 25, '', '', 'Y −', '', ''], ['Product', 8, '', '', 'Y H⁺_added', '', '']])
      ]);

      const ox = (R, M) => mk('Oxidation: O joins the metal, then C–H breaks as C=O forms.',
        `C C -.8 0,R ${R} -2.1 .6,H H -.8 -1.3,O O .2 .5,M ${M} 2.1 .5,B Base -.8 -2.9`, 'C-R 1,C-H 1,C-O 1,O-M 1', [
        ['Metal ester', 35, '', '', '', 'B>H,C-H>C-O,O-M>M', 'The alcohol O has bonded to the metal.'],
        ['TS ‡ (slow)', 100, 'H -.8 -1.6,B -.8 -2.5', 'C-H .5,C-O 1.5,O-M .5,H-B .5', '', '', ''],
        ['Carbonyl', 10, 'M 3.3 .8,H -.8 -2.1,B -.8 -3.0', 'C-H 0,C-O 2,O-M 0,H-B 1', 'M reduced,B +', '', 'The metal takes the electron pair.']
      ]);

      const ozo = (R, other, via) => mk(via, `a C -.7 -.6,b C .7 -.6,R ${R} -1.8 -1.2,T ${other} 1.8 -1.2,p O -1 1.2,q O 0 2,s O 1 1.2`, 'a-b 2,p-q 2,q-s 1,a-R 1,b-T 1', [
        ['Cycloaddition', 30, '', '', 'q +,s −', 'a-b>s,p-q>q', 'Three atoms add across C=C.'],
        ['Cyclic intermediate', 65, 'p -.8 .6,s .8 .6,q 0 1.3', 'a-b 1,p-q 1,a-p 1,b-s 1', '', 'a-b>b-s,q-s>s,a-p>p-q', 'An unstable five-membered ring.'],
        ['Ring breaks', 85, 'a -1 -.6,b 1 -.6', 'a-b .5,q-s .5', '', '', ''],
        ['Two carbonyls', 5, 'a -1.8 -.6,R -2.8 -1.2,p -1.8 .7,q -1 1.7,b 1.8 -.6,T 2.8 -1.2,s 1.8 .7', 'a-b 0,p-q 0,q-s 0,a-p 2,b-s 2', '', '', 'Work-up removes the extra O.']
      ]);

      const epoxideOpen = (nu, acidic) => compile(
        mol(`C1 C -.6 0 0 2 _ CH₂,C2 C .6 0 0 2 _ CH₂,O O 0 1.1 0 0 2,N ${nu === 'Br' ? 'Br' : 'C'} 2 -1 0 ${nu === 'Br' ? '0 4 Br' : '3 1 CH₃'},H H 0 2.5 0 0 0`, 'C1-C2 1,C1-O 1,C2-O 1'),
        acidic
          ? [['Oxirane protonated', 40, 60, [['O', 'H']], 'Acid protonates epoxide O, weakening C–O bonds.'],
          ['SN2 ring opening', 10, 80, [['N', 'C2'], ['C2-O', 'O']], nu + '⁻ attacks the more substituted carbon (SN1-like) because the protonated epoxide has carbocation character.']]
          : [['SN2 ring opening', 35, 85, [['N', 'C2'], ['C2-O', 'O']], nu + '⁻ attacks the less hindered epoxide carbon (SN2, backside).'],
          ['Alkoxide protonated', 10, 45, [['O', 'H']], 'Work-up protonates O⁻ to give the alcohol.']],
        new Set(['C1']), 'Strained 3-membered epoxide ring.', acidic ? 'Acid-catalysed epoxide opening.' : 'Nucleophilic epoxide opening.', 45);

      const znDehal = () => mk('Dehalogenation of vicinal dihalide with Zn dust.',
        'C1 C -.6 0,C2 C .6 0,B1 Br -.9 1.3,B2 Br .9 -1.3,Z Zn -2.3 1.4', 'C1-C2 1,C1-B1 1,C2-B2 1', [
        ['Zn attacks Br', 35, '', '', '', 'Z>B1,C1-B1>C1-C2,C2-B2>B2', 'Zn donates 2e⁻ into C–Br, forming C=C and expelling Br⁻.'],
        ['TS ‡', 90, 'B1 -1.3 1.6,B2 1.4 -1.8,Z -2 1.7', 'C1-B1 .5,C2-B2 .5,C1-C2 1.5,Z-B1 .5', '', '', 'Concerted elimination of ZnBr₂.'],
        ['Alkene + ZnBr₂', 5, 'B1 -1.8 2,B2 2 -2.2,Z -2.6 2.2', 'C1-B1 0,C2-B2 0,C1-C2 2,Z-B1 1', 'B2 −', '', 'Alkene released cleanly.']
      ]);

      const MOD = {
        Ph: () => ph(-2.1, 0),
        Me: () => mol('r0 C -1.2 0 0 3 _ CH₃', ''),
        Et: () => mol('r0 C -1.2 0 0 2 _ CH₂,r1 C -2.5 0 0 3 _ CH₃', 'r0-r1 1')
      };

      function nitro(R = MOD.Ph) {
        const m = R();
        const g = join(m, mol('N N .3 0 0 0 0,Oa O 1.1 .9 0 0 _,Ob O 1.1 -.9 0 0 3,S1 Sn 0 -2.9 0,S2 Sn 1.6 -3.3 0,S3 Sn 3.2 -2.9 0,h1 H 1.6 2.4 .6,h2 H 2.8 2.7 -.4,h3 H 3.9 1.7 .5,h4 H 4.5 .3 -.5,h5 H 4.3 -1 .6,h6 H 3.5 -2 -.3', 'N-Oa 2,N-Ob 1'));
        g.b[key('r0', 'N')] = 1;
        const st = [
          ['Sn gives 2e⁻', 85, 100, [['N-Oa', 'Oa'], ['S1', 'N']], 'The N=O π pair moves onto O so N can accept a pair from Sn (Sn becomes Sn²⁺).'],
          ['Both O⁻ protonated', 50, 70, [['Oa', 'h1'], ['Ob', 'h2']], 'Each O lone pair takes an H⁺ from the acid.'],
          ['OH protonated', 52, 60, [['Oa', 'h3']], 'One OH takes a second H⁺, making a good leaving group.'],
          ['Water leaves', 70, 90, [['Ob', 'N-Ob'], ['N-Oa', 'Oa']], 'An O lone pair forms N=O while the N–O σ pair leaves with the OH₂⁺ group as H₂O.'],
          ['H⁺ lost: nitroso', 35, 60, [['Ob-h2', 'Ob']], 'The O–H bond breaks and the proton leaves. This is R–N=O.'],
          ['Sn gives 2e⁻', 75, 95, [['N-Ob', 'Ob'], ['S2', 'N']], 'Again the π pair moves to O and Sn supplies a pair to N.'],
          ['N and O protonated: hydroxylamine', 45, 65, [['N', 'h2'], ['Ob', 'h4']], 'N⁻ and O⁻ take H⁺: R–NH–OH.'],
          ['OH protonated', 48, 60, [['Ob', 'h5']], 'OH becomes OH₂⁺.'],
          ['Water leaves: nitrenium', 72, 95, [['N-Ob', 'Ob']], 'The N–O σ pair leaves with water, leaving an electron-poor N⁺.'],
          ['Sn gives 2e⁻', 55, 80, [['S3', 'N']], 'The last pair from Sn fills the empty orbital on N.'],
          ['N protonated: amine', 5, 40, [['N', 'h6']], 'N⁻ takes the last H⁺. Overall: RNO₂ + 6H⁺ + 6e⁻ → RNH₂ + 2H₂O.']
        ];
        return compile(g, st, new Set(Object.keys(m.a)), 'Nitro group with reducing metal and acid (bare H⁺).', 'Reduction of a nitro group in three 2e⁻ stages: RNO₂ → RNO → RNHOH → RNH₂.', 60);
      }

      function dehyd1() {
        const g = mol('Ca C -.6 0 0 2 _ CH₂,Cb C -1.9 0 0 2 _ CH₂,Hb H -2.1 1.1 .5,O O .7 .2 0 0 2,Ho H 1.4 .9 0,S S 3.2 -1.2 0 0 _,Os1 O 3.4 -2.5 0,Os2 O 4.3 -.5 .4,O3 O 2.5 -.2 -.3,H3 H 1.8 -.3 -.5,O4 O 3.6 .1 .8,H4 H 4.4 .7 .6', 'Ca-Cb 1,Ca-O 1,Cb-Hb 1,O-Ho 1,S-Os1 2,S-Os2 2,S-O3 1,O3-H3 1,S-O4 1,O4-H4 1');
        const st = [
          ['Alcohol protonated', 40, 60, [['O', 'H3'], ['O3-H3', 'O3']], '–OH₂⁺ is a good leaving group.'],
          ['Concerted loss of water (E2-like)', 20, 85, [['O3', 'Hb'], ['Cb-Hb', 'Cb-Ca'], ['Ca-O', 'O']], 'HSO₄⁻ removes a β-H while C=C forms and water leaves simultaneously.']
        ];
        return compile(g, st, new Set(['Ca', 'Cb']), 'Ethanol and sulfuric acid.', 'Dehydration of a 1° alcohol: concerted E2-like.', 35);
      }

      const phenol = () => {
        const g = join(ph(-2.1, 0), mol('O O .3 0 0 0 2,Ho H .9 .9 0,Hr H -1.4 2.1 .4', 'O-Ho 1'));
        g.b[key('r0', 'O')] = 1; g.b[key('r1', 'Hr')] = 1; g.a.r1.h = 0;
        return g;
      };

      const RING = new Set(['r0', 'r1', 'r2', 'r3', 'r4', 'r5']);

      const prefixIds = (g, p) => {
        const id = i => p + i, a = {}, b = {};
        Object.entries(g.a).forEach(([i, atom]) => {a[id(i)] = {...atom, p: atom.p.slice()};});
        Object.entries(g.b).forEach(([k, o]) => {const [x, y] = k.split('-'); b[key(id(x), id(y))] = o;});
        return {a, b};
      };

      const nitrationReagents = () => mol(
        'Hp H 0 0 0 0,N N -4.2 1.6 0 0 0,Oa O -4.9 .7 0 0 _,Ob O -3.3 2.4 0 0 3,Oh O -4.9 2.6 .5 0 2,Hh H -5.9 2.7 .5,' +
        'S S -6.5 -2 0 0 _,Os1 O -6.7 -3.2 -.5,Os2 O -7.2 -1.4 1.1,O3 O -5.35 -1.4 .2,H3 H -4.6 -1.05 .4,O4 O -6.8 -1.1 -1.1,H4 H -7.6 -.7 -.9',
        'N-Oa 2,N-Ob 1,N-Oh 1,Oh-Hh 1,S-Os1 2,S-Os2 2,S-O3 1,O3-H3 1,S-O4 1,O4-H4 1'
      );

      const SUBST = {
        CH3: () => ({frag: mol('Me C 1.5 0 0 3 _ CH₃', ''), root: 'Me'}),
        NO2: () => ({frag: mol('N N 1.5 0 0 0 0,Oa O 2.2 .9 0 0 _,Ob O 2.2 -.9 0 0 3', 'N-Oa 2,N-Ob 1'), root: 'N'}),
        OH: () => ({frag: mol('O O 1.5 0 0 0 2 O,Ho H 2.2 .7 0', 'O-Ho 1'), root: 'O'}),
        OCH3: () => ({frag: mol('O O 1.5 0 0 0 2 O,Me C 2.8 0 0 3 _ CH₃', 'O-Me 1'), root: 'O'}),
        NH3: () => ({frag: mol('N N 1.5 0 0 0 0 N,h1 H 2.1 .8 0,h2 H 2.1 -.8 0,h3 H 1.9 0 .9', 'N-h1 1,N-h2 1,N-h3 1'), root: 'N'})
      };

      function addSubstituent(g, pos, kind) {
        const spec = SUBST[kind](), p = `s${pos}_`, fg = prefixIds(spec.frag, p), root = p + spec.root, ring = 'r' + pos;
        const rp = g.a[ring].p, rr = Math.hypot(rp[0], rp[1]) || 1, base = fg.a[root].p;
        Object.values(fg.a).forEach(a => {
          a.p = [a.p[0] - base[0] + rp[0] + rp[0] / rr * 1.5,
          a.p[1] - base[1] + rp[1] + rp[1] / rr * 1.5, a.p[2] + rp[2]];
        });
        g = join(g, fg);
        g.b[key(root, ring)] = 1;
        g.a[ring].h = Math.max(0, g.a[ring].h - 1);
        return g;
      }

      function orientRingToward(g, ringId, tx, ty) {
        const [px, py] = g.a[ringId].p;
        const rot = Math.atan2(ty, tx) - Math.atan2(py, px), cs = Math.cos(rot), sn = Math.sin(rot);
        Object.values(g.a).forEach(a => {const [x, y, z] = a.p; a.p = [x * cs - y * sn, x * sn + y * cs, z];});
        return g;
      }

      function nitrate({subs = [], attack = 0, note = ''}) {
        let sub = ph(0, 0);
        subs.forEach(({pos, g: kind}) => {sub = addSubstituent(sub, pos, kind);});
        {const [tx, ty] = nitrationReagents().a.N.p; orientRingToward(sub, 'r' + attack, tx, ty);}   // attacked carbon faces the NO₂⁺ nitrogen
        const fix = new Set(Object.keys(sub.a)), rA = 'r' + attack;
        const prev = (attack + 5) % 6, next = (attack + 1) % 6, fromPrev = sub.b[key('r' + prev, rA)] === 2;
        const u = fromPrev ? prev : next, w = fromPrev ? next : prev, dir = w === next ? 1 : -1;
        const path = [1, 2, 3, 4].map(i => 'r' + ((w + i * dir + 6) % 6));
        const shift = [[`r${w}`, path[0]], [path[0], path[1]], [path[1], path[2]], [path[2], `r${u}`]];
        const g = join(sub, nitrationReagents());
        const rp = g.a[rA].p, rr = Math.hypot(rp[0], rp[1]) || 1;
        g.a.Hp.p = [rp[0] + rp[0] / rr * .9, rp[1] + rp[1] / rr * .9, .5];
        g.b[key(rA, 'Hp')] = 1; g.a[rA].h = 0;
        return compile(g, [
          ['HNO₃ protonated', 45, 60, [['Oh', 'H3'], ['O3-H3', 'O3']], 'H₂SO₄ protonates HNO₃, making –OH₂⁺ a good leaving group.'],
          ['Water leaves: NO₂⁺', 65, 90, [['Ob', 'N-Ob'], ['N-Oh', 'Oh']], 'Loss of water gives the nitronium ion, O=N⁺=O.'],
          ['Ring attacks NO₂⁺', 75, 100, [[`r${u}-${rA}`, 'N', rA], ['N-Ob', 'Ob']], note || 'Ring π electrons attack NO₂⁺ at the directed position.'],
          ['H⁺ lost, aromaticity restored', 10, 65, [['O3', 'Hp'], [`${rA}-Hp`, `${rA}-r${w}`], [shift[0].join('-'), shift[1].join('-')], [shift[2].join('-'), shift[3].join('-')]], 'HSO₄⁻ removes the ring H and the π bonds shift back to an aromatic ring.']
        ], fix, 'Substituted arene, HNO₃ and H₂SO₄.', 'Nitration (electrophilic aromatic substitution) via NO₂⁺.', 40);
      }

      function nitrotol() {
        return nitrate({
          subs: [{pos: 0, g: 'CH3'}], attack: 3,
          note: 'CH₃ directs ortho/para; the para σ-complex is drawn.'
        });
      }

      const radicalAlkane = (R2, X = 'Br') => {
        const site = R2 === 'Ph' ? ['Ph', 'H', 'H'] : R2 === 'R' ? ['CH₃', 'H', 'R'] : R2 === 'H' ? ['CH₃', 'H', 'H'] : ['CH₃', 'H', R2];
        return radicalSite(site, X);
      };

      const clemmensen = (g) => {
        const R1 = g === 'acp' ? 'Ph' : (g === 'ald' || g === 'bald') ? 'R' : 'CH₃';
        const R2 = (g === 'ald' || g === 'bald') ? 'H' : 'CH₃';
        return mk('Clemmensen reduction (proposed zinc-carbenoid model; surface mechanism still debated). Hg amalgamation raises the H₂ overpotential and keeps the Zn surface clean.',
          `C C 0 0,R1 ${R1} -1.2 -.7,R2 ${R2} 1.2 -.7,O O 0 1.3,Zn Zn 0 2.7,H1 H -0.8 2.0,H2 H 0.8 2.0,Zx Zn -2.6 1.9,Zy Zn 2.6 1.9`,
          'C-O 2,C-R1 1,C-R2 1,Zn-H1 0,Zn-H2 0', [
          ['Carbonyl binds Zn amalgam', 40, '', '', '', 'C-O>Zn', 'Zn(Cu/Hg) coordinates the carbonyl oxygen; Hg raises the H₂ overpotential.'],
          ['Zn–O bonded carbenoid', 70, 'O 0 1.7,Zn 0 2.4', 'C-O 1,Zn-O 1', 'C +', '', 'Electron transfer to the carbonyl gives a zinc-carbenoid intermediate.'],
          ['Two H atoms transfer to C', 55, 'H1 -0.8 1.3,H2 0.8 1.3,Zn 0 3.0', 'C-O 0,C-H1 1,C-H2 1,Zn-O 2', '', 'Zn>H1,Zn-H1>C', 'Proposed two-electron/two-proton transfer forms CH₂ and ZnO.'],
          ['CH₂ product (acid work-up)', 10, '', '', '', '', 'C=O becomes CH₂; acid work-up gives the alkane.']
        ]);
      };

      const FR = {
        AcCl: ['C1 C 0 0 0 0 0,Me C -1.3 .5 0 0,M1 H -2.1 .1 .3,M2 H -1.2 1.6 .2,M3 H -1.6 .4 -1,Oa O .5 -1.1 0,Cl Cl 1.4 .8 0', 'C1-Me 1,Me-M1 1,Me-M2 1,Me-M3 1,C1-Oa 2,C1-Cl 1'],
        AlCl3: ['Al Al 0 0 0 0 0,Cl1 Cl 1.3 .7 0,Cl2 Cl -.3 -1.5 .4,Cl3 Cl -1.1 .8 -.4', 'Al-Cl1 1,Al-Cl2 1,Al-Cl3 1'],
        FeBr3: ['Fe Fe 0 0 0 0 0,Br1 Br 1.4 .7 0,Br2 Br -.3 -1.6 .4,Br3 Br -1.2 .8 -.4', 'Fe-Br1 1,Fe-Br2 1,Fe-Br3 1'],
        Br2: ['Br1 Br 0 0 0,Br2 Br 1.7 0 0', 'Br1-Br2 1'],
        Cl2: ['Cl1 Cl 0 0 0,Cl2 Cl 1.7 0 0', 'Cl1-Cl2 1']
      };

      const frag = ([n, p, x = 0, y = 0]) => {
        const [a, b] = FR[n];
        return mol(
          a.split(',').map(t => {const w = t.split(' '); w[0] = p + w[0]; w[2] = +w[2] + x; w[3] = +w[3] + y; return w.join(' ');}).join(','),
          b.split(',').map(t => {const [k, o] = t.split(' '); return k.split('-').map(i => p + i).join('-') + ' ' + o;}).join(',')
        );
      };

      const arene = () => {
        const g = join(ph(-2.5, 0), mol('Hp H -1 1.1 .6', ''));
        g.b[key('r0', 'Hp')] = 1; g.a.r0.h = 0;
        return g;
      };

      const LIB = {
        fcAcyl: {
          base: arene, parts: [['AcCl', 'a', 2.4, 0], ['AlCl3', 'l', 2, -2.4]],
          intro: 'Benzene, acetyl chloride and the catalyst AlCl₃. The electrophile is built first.',
          facts: 'AlCl₃ pulls off Cl⁻ to form the acylium ion CH₃–C≡O⁺.',
          steps: [
            ['AlCl₃ takes a Cl lone pair', 55, 70, 'aCl>lAl', 'Al accepts a Cl lone pair.'],
            ['Acylium ion forms', 70, 90, 'aOa>aC1-aOa;aC1-aCl>aCl', 'CH₃–C≡O⁺ forms alongside AlCl₄⁻.'],
            ['Ring attacks the acylium ion', 80, 100, 'r0-r1>aC1>r0;aC1-aOa>aOa', 'Ring π electrons attack the acylium carbon.'],
            ['H⁺ lost, AlCl₃ regenerated', 15, 60, 'lCl1>Hp;r0-Hp>r0-r1;lAl-lCl1>lCl1', 'Aromaticity returns and HCl leaves.']
          ]
        },
        fcBr: {
          base: arene, parts: [['Br2', 'b', 2.4, 0], ['FeBr3', 'f', 2, -2.4]],
          intro: 'Benzene, Br₂ and the catalyst FeBr₃.',
          facts: 'FeBr₃ polarises Br₂ so the far Br becomes strongly electrophilic.',
          steps: [
            ['FeBr₃ polarises Br–Br', 50, 70, 'bBr1>fFe', 'One Br donates a lone pair to Fe.'],
            ['Ring attacks Br', 80, 100, 'r0-r1>bBr2>r0;bBr1-bBr2>bBr1', 'Ring π bond takes the far Br as FeBr₄⁻ leaves.'],
            ['H⁺ lost, FeBr₃ regenerated', 15, 60, 'fBr1>Hp;r0-Hp>r0-r1;fFe-fBr1>fBr1', 'FeBr₄⁻ removes H⁺ and regenerates FeBr₃.']
          ]
        },
        fcCl: {
          base: arene, parts: [['Cl2', 'b', 2.4, 0], ['AlCl3', 'l', 2, -2.4]],
          intro: 'Benzene, Cl₂ and the catalyst AlCl₃.',
          facts: 'AlCl₃ polarises Cl₂ so the far Cl becomes strongly electrophilic.',
          steps: [
            ['AlCl₃ polarises Cl–Cl', 50, 70, 'bCl1>lAl', 'One Cl donates a lone pair to Al.'],
            ['Ring attacks Cl', 80, 100, 'r0-r1>bCl2>r0;bCl1-bCl2>bCl1', 'Ring π bond takes the far Cl as AlCl₄⁻ leaves.'],
            ['H⁺ lost, AlCl₃ regenerated', 15, 60, 'lCl1>Hp;r0-Hp>r0-r1;lAl-lCl1>lCl1', 'AlCl₄⁻ removes H⁺ and regenerates AlCl₃.']
          ]
        }
      };

      function fromSpec(id) {
        const s = LIB[id], base = s.base();
        const g = (s.parts || []).reduce((r, p) => join(r, frag(p)), base);
        return compile(g, s.steps.map(([t, e, ts, a, n]) => [t, e, ts, a.split(';').map(x => x.split('>')), n]),
          new Set(Object.keys(base.a).filter(i => i !== 'Hp')), s.intro, s.facts, 40);
      }

      function whelandDir(G, E, pos = 'para', pre = '') {
        const ringH = 'a C 1.1 0 0 0,b C .55 .95 0 0,c C -.55 .95 0 1,d C -1.1 0 0 0,e C -.55 -.95 0 1,f C .55 -.95 0 1';
        const lpDonor = ['O⁻', 'OH', 'NH₂', 'NHAc', 'OCH₃'].includes(G);
        const gAtom = lpDonor ? `G O -2.2 0 0 0 ${G === 'O⁻' ? 3 : 2} ${G}` : `G C -2.2 0 0 3 _ ${G}`;
        const ePos = pos === 'para' ? '2.2 1.4 1.5' : '1.4 2.1 1.4';
        const bPos = pos === 'para' ? '3 -1.6 0' : '2.4 2.9 0';
        const gObj = mol(`${ringH},${gAtom},Ha H 2.1 0,Hb H 1.1 2,E Br ${ePos} 0 3 ${E},B O ${bPos} 1 3 Base`, `${kek},d-G 1,a-Ha 1,b-Hb 1`);
        const step1 = pos === 'para'
          ? (lpDonor ? [['G', 'd-G'], ['c-d', 'b-c'], ['a-b', 'E', 'a']] : [['a-b', 'E', 'a']])
          : [['a-b', 'E', 'b']];
        const step2 = pos === 'para'
          ? (lpDonor ? [['B', 'Ha'], ['a-Ha', 'a-b'], ['b-c', 'c-d'], ['d-G', 'G']] : [['B', 'Ha'], ['a-Ha', 'a-b']])
          : [['B', 'Hb'], ['b-Hb', 'a-b']];
        return compile(gObj, [
          [`Ring attacks ${E} (${pos})`, 75, 110, step1, pos === 'para'
            ? (lpDonor ? `${G} donates lone-pair density to ortho/para, stabilising the σ-complex.` : `${G} stabilises the carbocation at para.`)
            : `${G} is strongly deactivating; attack occurs meta to avoid placing + charge next to ${G}.`],
          ['H⁺ lost → Aromaticity restored', 10, 70, step2, `Base removes the ring H to give the ${pos}-substituted product.`]
        ], new Set(['a', 'b', 'c', 'd', 'e', 'f', 'G']), `Substituted ring (${G}) + electrophile ${E}⁺. ${pre}`, `Directed EAS (${pos} substitution).`, 35);
      }

      const alk = k => k <= 0 ? 'H' : k === 1 ? 'CH₃' : k === 2 ? 'Et' : k === 3 ? 'Pr' : k === 4 ? 'Bu' : 'R';

      const alkEnd = k => k <= 1 ? 'CH₃' : alk(k);

      function alkSubs(g, n) {
        if (g === 'ene') return {o: 2, c1: ['H', 'H'], c2: ['H', R4(n - 2)]};
        if (g === 'ene2') return {o: 2, c1: ['CH₃', 'H'], c2: ['H', R4(n - 3)]};
        if (g === 'ene3') return {o: 2, c1: ['H', 'H'], c2: ['CH₃', R4(n - 3)]};
        if (g === 'cycene') return {o: 2, c1: ['H'], c2: ['H'], ring: true};
        if (g === 'yne') return {o: 3, c1: ['H'], c2: [R4(n - 2)]};
        if (g === 'yne2') return {o: 3, c1: ['CH₃'], c2: [alkEnd(n - 4)]};
        return {o: 2, c1: ['H', 'H'], c2: ['H', R4(n - 2)]};
      }

      const radicalSite = (site, X = 'Br') => {
        const subs = site.slice(0, 3);
        const out = mk(`Free-radical halogenation: chain initiation, H abstraction, then halogen transfer. Each fishhook arrow moves one electron. ${X === 'Cl' ? 'Chlorine is not selective; a mixture forms.' : 'Bromine abstracts the weakest H selectively.'} Same chain mechanism; only the halogen (and selectivity) differs.`,
          'X ' + X + ' -2.2 0,C C 0 0,H H -0.9 1.3,s1 ' + subs[0] + ' -1.2 -1.1 0.6,s2 ' + subs[1] + ' 1.2 -0.4 -0.9,s3 ' + subs[2] + ' 0.4 1.1 0.8,Y ' + X + ' 1.7 -1.2,Z ' + X + ' 2.8 -1.6',
          'C-H 1,C-s1 1,C-s2 1,C-s3 1,Y-Z 1', [
          ['Initiation: X₂ → 2 X•', 40, 'X -2.2 1.8', 'Y-Z 0', 'X •,Z •', [['Y-Z>Z'], {head: 'half'}], 'Heat or light homolyses the X–X bond.'],
          ['X• abstracts the weakest H', 65, 'X -1.7 0.5,Y 1 0,Z 0 0,H -1 1.0', 'C-H 0.5,X-H 0.5', 'C •,X •', [['X>H,C-H>C'], {head: 'half'}], 'The most substituted radical forms (3° > 2° > 1°).'],
          ['Alkyl radical abstracts X from X₂', 50, 'X -2.4 1.3,H -1.6 1.0,Z 1.2 0.2', 'C-H 0,X-H 1,Y-Z 0.5,C-Y 0.5', 'Z •', [['C>Y,Y-Z>Z'], {head: 'half'}], 'Chain carrier X• is regenerated.'],
          ['Haloalkane + X•', 5, 'Y 0.9 0,Z 2.3 -1.0', 'C-Y 1,Y-Z 0,X-H 1', 'Z •', '', 'Product has X on the carbon where H was abstracted.']
        ]);
        out.variants = [
          {key: 'Br', label: 'Br₂ / hν', build: () => radicalSite(site, 'Br')},
          {key: 'Cl', label: 'Cl₂ / hν', build: () => radicalSite(site, 'Cl')}
        ];
        out.variantKey = X;
        return out;
      };

      const hydrideTransfer = (mode = 'mpv', R1 = 'CH₃', R2 = 'CH₃') => {
        if (mode === 'mpv') return mk('MPV reduction: Al(OiPr)₃ coordinates the ketone, then a hydride moves from the isopropoxide C–H through a six-membered cyclic TS to the carbonyl carbon; acetone is released.',
          `C C 0 0,O O 0 1.3,R1 ${R1} -1.2 -.6,R2 ${R2} 1.2 -.6,Al Al 0 2.5,Oa O -1.4 1.5,Ci CH -1.4 2.6,M1 CH₃ -2.5 2.2,M2 CH₃ -1.5 3.6,Hi H -.5 1.8,W O 1.6 2.6,Hw H 2.2 3.1`, 
          'C-O 2,C-R1 1,C-R2 1,Al-Oa 1,Oa-Ci 1,Ci-M1 1,Ci-M2 1,Ci-Hi 1,W-Hw 1', [
          ['Ketone + Al(OiPr)₃ / iPrOH', 40, '', '', '', 'O>Al,Hi>C,C-O>O', 'The carbonyl O binds Al and hydride transfer begins through a six-membered TS.'],
          ['Six-membered TS ‡', 75, 'O 0 1.4,Hi .4 1.2,Al 0 2.2', 'O-Al 1,C-O 1.5,C-Hi .5,Ci-Hi .5', '', 'O>C-O,C-Hi>C', 'Hydride moves from the C–H of the isopropoxide to the carbonyl carbon.'],
          ['Aluminium alkoxide + acetone', 45, 'Hi -.4 -.4,O -.2 1.2,Ci -1.4 2.6,Oa -1.4 1.4', 'C-Hi 1,C-O 1,Al-Oa 0,Oa-Ci 2,Ci-Hi 0', '', 'Hw>O,W-Hw>W', 'The alcohol O takes a proton; the isopropoxide becomes acetone.'],
          ['Alcohol + acetone', 10, '', 'O-Hw 1,W-Hw 0,C-O 1', '', '', 'Removing acetone shifts the equilibrium to the alcohol.']
        ]);
        return mk('Oppenauer oxidation: the 2° alcohol binds Al as its alkoxide; acetone accepts a hydride from the C–H of the substrate through a six-membered cyclic TS, giving the ketone and propan-2-ol.',
          `C C 0 0,O O 0 1.3,R1 ${R1} -1.2 -.6,R2 ${R2} 1.2 -.6,Hi H .8 1.0,Al Al 0 2.5,Ca C 2.2 2.0,Oa O 2.2 3.3,M1 CH₃ 3.4 1.5,M2 CH₃ 1.2 1.4,W O -1.8 2.5,Hw H -2.4 3.0`, 
          'C-O 1,C-R1 1,C-R2 1,C-Hi 1,Ca-Oa 2,Ca-M1 1,Ca-M2 1,W-Hw 1', [
          ['2° alcohol + acetone + Al(OiPr)₃', 40, '', '', '', 'O>Al,Oa>Al,C-Hi>Ca,Ca-Oa>Oa', 'The alcohol binds Al; acetone accepts the hydride through a cyclic TS.'],
          ['Six-membered TS ‡', 75, 'Al 0 2.2,Hi 1.1 1.6,Oa 2.1 2.9,Ca 2.2 2.0', 'O-Al 1,Oa-Al 1,C-Hi .5,Ca-Hi .5,Ca-Oa 1.5', '', 'C-Hi>C,Ca-Oa>Oa', 'Hydride leaves the substrate C–H and bonds to acetone carbon.'],
          ['Ketone + propan-2-olate', 45, 'Hi 1.6 1.9', 'C-O 2,C-Hi 0,Ca-Hi 1,Ca-Oa 1', 'Oa −', 'Hw>Oa,W-Hw>W', 'Proton transfer gives propan-2-ol and the ketone.'],
          ['Ketone + propan-2-ol', 10, '', 'Oa-Hw 1,W-Hw 0', '', '', 'A large excess of acetone drives the equilibrium.'],
          ['Product ketone', 5, '', '', '', '', 'Only the C–O/C–H centre changes; C=C is untouched.']
        ]);
      };

      return {
        F, key, mol, join, compile, advanceOne, seq, mk, clone, as, ph,
        R4, CORE, sn2, e2, e2dibr, e2vinyl, sn1, e1, dehyd2, alkene, carbonyl, ring, kek, wheland, dzm, across, swap, attack, ox, ozo, epoxideOpen, znDehal, MOD, nitro, dehyd1, phenol, RING, nitrate, nitrotol, radicalAlkane, clemmensen, fromSpec, whelandDir, alk, alkEnd, alkSubs, radicalSite, hydrideTransfer
      };
    })();
