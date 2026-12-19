    (() => {
      const $ = id => document.getElementById(id);
      const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
      const el = (tag, props = {}, ...children) => {
        const node = document.createElement(tag);
        Object.assign(node, props);
        node.append(...children);
        return node;
      };

      const {
        COMPOUND_GROUPS, COMPOUNDS, REAGENT_GROUPS, REAGENT_NAMES,
        CONDITIONS, UNIQUE_NAMED, RECIPES, compoundName
      } = ChemData;

      const st = {g: 'ene', n: 2, tray: new Set(), s: '', T: 1, l: false, hist: [], sel: 0};
      const discovered = (() => {
        const valid = new Set(UNIQUE_NAMED.map(e => e.name));
        try {
          const raw = localStorage.getItem('mechanismNotebook.v1.discovered') || localStorage.getItem('mnb') || '[]';
          const arr = JSON.parse(raw);
          return new Set(Array.isArray(arr) ? arr.filter(n => valid.has(n)) : []);
        } catch {return new Set();}
      })();
      const saveDiscovered = () => {
        try {localStorage.setItem('mechanismNotebook.v1.discovered', JSON.stringify([...discovered]));} catch { }
      };

      const viewer = MechViewer.create({
        section: $('viewer'), srcl: $('srcl'), stepInfo: $('stepInfo'), mol: $('mol'), t: $('t'),
        play: $('play'), prevStep: $('prevStep'), nextStep: $('nextStep'),
        arrowsBtn: $('arrowsBtn'), face: $('face'), resetView: $('resetView'), expandBtn: $('expandBtn'), rotHint: $('rotHint'),
        title: $('title'), note: $('note'), en: $('en'), facts: $('facts'), varTabs: $('varTabs')
      });
      $('zoomInBtn').onclick = () => View.zoomIn();
      $('zoomOutBtn').onclick = () => View.zoomOut();

      let curOutcome = {k: 'idle'}, lastSig = '', lastInputKey = '', lastRouteKey = null;
      const ARROW_VARIANTS = [
        {
          viewBox: '0 0 22 32',
          paths: [
            'M11.4 3 C9.8 9.8, 12.4 17.2, 10.6 26.4',
            'M5.2 21.2 C7.2 23.7, 9 26, 10.7 27.8 C12.4 25.4, 14.5 23.1, 16.9 20.8'
          ]
        }
      ];
      const fixedCarbonCount = g => COMPOUNDS[g].name(5) === COMPOUNDS[g].name(6);


      function defaultCondFor(r) {
        if (r.setupCond) return {s: '', T: 1, l: false, ...r.setupCond};
        for (const s of ['', 'w', 'a', 'e'])
          for (const T of [1, 0, 2, 3, 4])
            for (const l of [false, true]) {
              const c = {s, T, l};
              if (!r.ok || r.ok(c)) return c;
            }
        return {s: '', T: 1, l: false};
      }

      function applyRecipe(lab) {
        const r = RECIPES.find(x => x.lab === lab);
        if (!r) return;
        Object.assign(st, {tray: new Set(r.k.split(' '))}, defaultCondFor(r));
        paint();
      }

      function buildArrowSvg(variant = ARROW_VARIANTS[0]) {
        return `<svg viewBox="${variant.viewBox}" aria-hidden="true" focusable="false">${variant.paths.map(d => `<path d="${d}" pathLength="1"/>`).join('')}</svg>`;
      }

      function routeArrow(animate = false) {
        const node = el('span', {className: animate ? 'vd-arrow animate' : 'vd-arrow'});
        node.innerHTML = `${buildArrowSvg()}<span class="vd-arrow-sr"> → </span>`;
        return node;
      }

      function buildRouteConditions(condBits) {
        return (condBits || []).map(s => String(s).trim()).filter(Boolean).join(', ');
      }

      function routeLine(className, text) {
        const node = el('span', {className});
        text.split(/(\s+)/).forEach(part => {
          if (!part) return;
          node.append(/^\s+$/.test(part) ? document.createTextNode(part) : el('span', {className: 'vd-word', textContent: part}));
        });
        return node;
      }

      function paint() {
        const comp = COMPOUNDS[st.g];
        st.n = Math.max(st.n, comp.minC);
        if (comp.evenN && st.n % 2) st.n++;   // evenN families (anhydrides, symmetrical ethers, self-aldols) only exist for even carbon counts

        $('fam').value = st.g;
        const cnt = $('cnt');
        cnt.textContent = '';
        for (let i = comp.minC; i <= Math.max(8, st.n); i += comp.evenN ? 2 : 1) {
          cnt.append(el('option', {value: i, textContent: i + ' C'}));
        }
        cnt.value = st.n;
        cnt.hidden = fixedCarbonCount(st.g);

        const label = compoundName([st.g, st.n]);
        $('cname').textContent = label;
        Struct2D.render($('struct'), comp.smiles(st.n), label);

        const histEl = $('hist');
        histEl.textContent = '';
        histEl.hidden = !st.hist.length;
        st.hist.forEach((x, i) => histEl.append(
          el('button', {
            className: 'chip', textContent: compoundName([x.g, x.n]),
            onclick: () => {st.g = x.g; st.n = x.n; st.hist.length = i; st.tray.clear(); paint();}
          }),
          el('span', {textContent: '—' + (REAGENT_NAMES[x.via] || x.via) + '→'})
        ));

        $('rcount').textContent = st.tray.size ? `${st.tray.size} in flask` : '';
        const trayEl = $('tray');
        trayEl.textContent = '';
        [...st.tray].forEach(id => trayEl.append(
          el('button', {className: 'chip on', textContent: REAGENT_NAMES[id] + ' ×', title: 'Remove', onclick: () => toggleReagent(id)})
        ));
        trayEl.append(st.tray.size
          ? el('button', {className: 'chip', textContent: 'Clear', onclick: () => {st.tray.clear(); paint();}})
          : el('span', {className: 'dim sm', textContent: 'Pick reagents below to mix into the flask.'})
        );

        $$('#pal button').forEach(b => b.setAttribute('aria-pressed', st.tray.has(b.dataset.id)));
        $$('#solv button').forEach((b, i) => b.setAttribute('aria-pressed', CONDITIONS.solv[i][1] === st.s));
        const tBand = CONDITIONS.temp.find(b => b.v === st.T) || CONDITIONS.temp[1];
        $('temp').value = st.T;
        $('temp').style.setProperty('--tcol', tBand.color);
        $('tempVal').textContent = tBand.label;
        $('tempVal').style.color = tBand.color;
        $('lt').setAttribute('aria-pressed', st.l);
        $('rstCond').hidden = st.s === '' && st.T === 1 && !st.l;
        const cBits = [st.s ? {w: 'water', a: 'alcohol', e: 'dry ether', p: 'acetone/DMSO'}[st.s] : '', st.T !== 1 ? tBand.short.toLowerCase() : '', st.l ? 'light (hν)' : ''].filter(Boolean);
        $('condSum').textContent = 'Conditions: ' + (cBits.length ? cBits.join(' · ') : 'room temperature · any solvent · dark') + '  (change)';

        const inputKey = JSON.stringify([st.g, st.n, [...st.tray], st.s, st.T, st.l]);
        if (inputKey !== lastInputKey) {st.sel = 0; lastInputKey = inputKey;}

        const o = curOutcome = MixEngine.react(st);
        if (o.paths) {
          o.p = o.paths[Math.min(st.sel, o.paths.length - 1)];
          o.to = o.p.to;
          o.outLabel = o.p.outLabel || '';
          o.steps = o.p.why;
        }

        let fresh = false;
        if (o.name && !discovered.has(o.name)) {
          discovered.add(o.name); saveDiscovered(); fresh = true;
        }
        $('nc').textContent = discovered.size + '/' + UNIQUE_NAMED.length;
        const navBtn = $('nc').parentElement;
        navBtn.style.setProperty('--p', Math.round(100 * discovered.size / UNIQUE_NAMED.length) + '%');
        if (fresh) {navBtn.classList.remove('bump'); void navBtn.offsetWidth; navBtn.classList.add('bump');}

        const statusText = {
          idle: ['Empty flask', 'Add one or more reagents to watch the reaction unfold.'],
          unk: ['Not in the notebook', 'This combination isn’t modelled.'],
          need: ['Almost', 'Not under these conditions. It needs ' + (o.text || '') + '.'],
          none: ['No reaction', o.text],
          note: ['What happens', o.text]
        }[o.k];

        const mult = ChemData.selfCount(o, st);
        const condBits = [
          st.s ? {w: 'Water', a: 'Alcohol', e: 'Dry ether', p: 'Acetone/DMSO'}[st.s] : '',
          st.T !== 1 ? tBand.short : '',
          st.l ? 'hν' : ''
        ].filter(Boolean);
        const mixText = (mult > 1 ? `${mult} × ` : '') + label +
          (st.tray.size ? '  +  ' + [...st.tray].map(id => REAGENT_NAMES[id]).join(' + ') : '') +
          (condBits.length ? `  (${condBits.join(', ')})` : '');
        $('mixSum').textContent = 'In flask: ' + mixText;

        const vd = $('vd');
        vd.textContent = '';
        if (o.k === 'rx') {
          const fromText = `${mult > 1 ? mult + ' × ' : ''}${label}`;
          const toText = o.to ? compoundName(o.to) : (o.outLabel || (o.p ? o.p.id + ' product' : ''));
          if (toText) {
            const routeKey = fromText + '→' + toText;
            const animate = routeKey !== lastRouteKey;
            lastRouteKey = routeKey;
            const routeCond = buildRouteConditions(condBits);
            const mid = el('div', {className: 'vd-route-mid'}, routeArrow(animate));
            if (routeCond) {
              const cond = el('span', {className: 'vd-cond', textContent: routeCond});
              cond.setAttribute('aria-hidden', 'true');
              mid.append(cond);
            }
            vd.append(
              routeLine('vd-from', fromText),
              mid,
              routeLine('vd-to', toText)
            );
          } else {
            lastRouteKey = null;
            vd.textContent = fromText;
          }
        } else {
          lastRouteKey = null;
          vd.textContent = statusText[0];
        }
        $('rwhy').textContent = o.k === 'rx' ? '' : statusText[1];

        const fixBox = $('fixBox');
        fixBox.textContent = '';
        fixBox.hidden = !(o.k === 'need' && o.fix);
        if (!fixBox.hidden) {
          fixBox.append(el('button', {
            className: 'chip act', textContent: o.fix.label,
            onclick: () => {Object.assign(st, o.fix.patch); paint();}
          }));
        }

        FlaskView.render($('flaskSvg'), st, o, mult);

        const nearBox = $('nearBox');
        nearBox.textContent = '';
        nearBox.hidden = !(o.k === 'unk' && o.near?.length);
        if (!nearBox.hidden) {
          nearBox.append(el('span', {className: 'dim sm', textContent: 'Closest:'}));
          o.near.forEach(lab => nearBox.append(
            el('button', {className: 'chip act', textContent: lab, onclick: () => applyRecipe(lab)})
          ));
        }

        $('res').dataset.k = o.k;
        Panes.update({kind: o.k, verdict: $('vd').textContent, trayN: st.tray.size});

        const badge = $('badge');
        badge.textContent = o.name ? (fresh ? '✦ New discovery: ' : '✦ ') + o.name : '';
        badge.className = fresh ? 'new' : '';

        const pushes = $('pushes');
        pushes.textContent = '';
        (o.steps || []).forEach(s => pushes.append(el('li', {textContent: s})));
        $('plab').hidden = !o.steps;
        $('plab').textContent = o.paths ? 'Why this path wins' : 'Electron pushes';

        $('cont').hidden = !(o.k === 'rx' && o.to);
        if (!$('cont').hidden) $('cont').textContent = 'Continue with ' + compoundName(o.to) + ' →';

        const pathsEl = $('paths');
        pathsEl.textContent = '';
        (o.paths || []).forEach((x, i) => {
          const btn = el('button', {className: 'path-btn', onclick: () => {st.sel = i; paint();}},
            el('span', {textContent: `${x.id} ${x.pct}%`})
          );
          btn.style.setProperty('--pct', x.pct + '%');
          pathsEl.append(btn);
        });
        $$('#paths button').forEach((b, i) => b.setAttribute('aria-pressed', i === Math.min(st.sel, o.paths.length - 1)));

        let mech = null, mechErr = false;
        if (o.k === 'rx') {
          try {mech = o.p ? o.p.mech() : o.mech ? o.mech() : null;}
          catch (err) {mech = null; mechErr = true; console.warn('mechanism failed', o.lab, st.g, st.n, err);}
        }

        const sig = o.k === 'rx' ? [o.lab, st.g, st.n, o.p ? o.p.id : '', JSON.stringify(o.to), o.outLabel, (o.steps || []).join(';')].join('|') : '';
        $('noAnim').hidden = true;
        if (mech) {
          if (sig !== lastSig) {
            viewer.load(mech, {sourceLabel: 'Mechanism for this step', allowFaceToggle: false});
            lastSig = sig;
          }
        } else {
          viewer.hide();
          lastSig = '';
          const na = $('noAnim');
          if (o.k === 'rx') {
            if (mechErr) {
              $('rwhy').textContent = 'Animation hit a bug. The electron pushes above still apply.';
              na.firstElementChild.textContent = 'Animation hit a bug';
            } else {
              $('rwhy').textContent = 'No animation for this step yet. The electron pushes above still apply.';
              na.firstElementChild.textContent = 'No animation (yet)';
            }
            na.hidden = false;
          } else {
            na.hidden = true;
          }
        }

        const cmpBox = $('cmpBox');
        cmpBox.textContent = '';
        const cmps = (o.k === 'idle' || o.k === 'unk') ? [] : (ChemData.CONTRASTS || []).filter(([fn]) => fn(o, st)).map(([, mkCmp]) => mkCmp(o, st));
        cmpBox.hidden = !cmps.length;
        if (cmps.length) {
          cmpBox.append(el('span', {className: 'dim sm', textContent: 'Compare:'}));
          cmps.forEach(c => cmpBox.append(el('button', {
            className: 'chip', textContent: c.label,
            onclick: () => {c.run(); paint();}
          })));
        }
      }

      function toggleReagent(id) {
        st.tray.has(id) ? st.tray.delete(id) : st.tray.add(id);
        paint();
      }

      COMPOUND_GROUPS.forEach(([title, keys]) => {
        const og = el('optgroup', {label: title});
        keys.split(' ').forEach(k => og.append(el('option', {value: k, textContent: COMPOUNDS[k].label})));
        $('fam').append(og);
      });
      $('fam').onchange = e => {st.hist = []; st.g = e.target.value; st.n = Math.max(COMPOUNDS[st.g].minC, 2); if (COMPOUNDS[st.g].evenN && st.n % 2) st.n++; paint();};
      $('cnt').onchange = e => {st.hist = []; st.n = +e.target.value; paint();};

      REAGENT_GROUPS.forEach(([title, items]) => {
        const d = el('details', {open: true}, el('summary', {textContent: title}));
        const r = el('div', {className: 'row'});
        items.forEach(([id, lbl]) => {
          const b = el('button', {className: 'chip', textContent: lbl, onclick: () => toggleReagent(id)});
          b.dataset.id = id;
          r.append(b);
        });
        d.append(r);
        $('pal').append(d);
      });

      const norm = s => s.toLowerCase()
        .replace(/[₀-₉]/g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c))
        .replace(/[⁺⁻–—’‘]/g, c => ({'⁺': '+', '⁻': '-', '–': '-', '—': '-', '’': "'", '‘': "'"})[c]);

      function filterReagents() {
        const q = norm($('rq').value.trim());
        $('rqClr').hidden = !q;
        $$('#pal details').forEach(d => {
          let visible = 0;
          $$('button', d).forEach(b => {
            const hide = q && !(norm(b.textContent) + ' ' + norm(b.dataset.id)).includes(q);
            b.hidden = hide;
            if (!hide) visible++;
          });
          d.hidden = !visible;
          if (q) d.open = true;
        });
      }
      $('rq').oninput = filterReagents;
      $('rq').onkeydown = e => {if (e.key === 'Escape' && $('rq').value) {$('rq').value = ''; filterReagents();} };
      $('rqClr').onclick = () => {$('rq').value = ''; filterReagents(); $('rq').focus();};

      CONDITIONS.solv.forEach(([lbl, val]) => $('solv').append(el('button', {
        textContent: lbl,
        onclick: () => {st.s = val; paint();}
      })));
      CONDITIONS.temp.forEach(b => $('tempTicks').append(el('span', {
        textContent: b.short, title: b.title,
        onclick: () => {st.T = b.v; paint();}
      })));
      $('temp').style.setProperty('--temp-grad', CONDITIONS.temp.map((b, i) =>
        `${b.color} ${i * 100 / (CONDITIONS.temp.length - 1)}%`).join(', '));
      $('temp').oninput = e => {st.T = +e.target.value; paint();};
      $('lt').onclick = () => {st.l = !st.l; paint();};
      $('rstCond').onclick = () => {st.s = ''; st.T = 1; st.l = false; paint();};

      $('condSum').onclick = () => $('condSec').scrollIntoView({behavior: 'smooth', block: 'start'});

      $('cont').onclick = () => {
        if (curOutcome.k !== 'rx' || !curOutcome.to) return;
        st.hist.push({g: st.g, n: st.n, via: curOutcome.lab});
        [st.g, st.n] = curOutcome.to;
        st.tray.clear();
        paint();
      };

      const dlg = $('dlg');

      function setupNamedReaction(e) {
        const r = RECIPES.find(x => x.lab === e.lab);
        if (!r) return;
        Object.assign(st, {
          g: e.g, n: e.n || Math.max(COMPOUNDS[e.g].minC, 2),
          tray: new Set(r.k.split(' ')), hist: []
        }, defaultCondFor(r), e.s ? {s: e.s} : {}, e.T !== null && e.T !== undefined ? {T: e.T} : {});
        dlg.close();
        paint();
        Panes.show('watch');
        $('appScroll').scrollTo(0, 0);
        window.Sidebar && window.Sidebar.close();
      }

      function renderNamedList() {
        const nl = $('nl');
        nl.textContent = '';
        const peek = $('peek').checked;
        const q = norm($('nq').value.trim());
        $('nprog').style.width = `${Math.round(100 * discovered.size / UNIQUE_NAMED.length)}%`;
        const rows = UNIQUE_NAMED.map(e => ({e, found: discovered.has(e.name)}));
        rows.sort((a, b) => b.found - a.found);               // discoveries first, then ghost slots
        const ghostN = {};
        rows.forEach(({e, found}) => {if (!found && !peek) ghostN[COMPOUNDS[e.g].label] = (ghostN[COMPOUNDS[e.g].label] || 0) + 1;});
        const ghostSeen = new Set();
        rows.forEach(({e, found}) => {
          const show = found || peek;
          if (!show) {const k = COMPOUNDS[e.g].label; if (ghostSeen.has(k)) return; ghostSeen.add(k);}
          const text = show
            ? `${found ? '✦ ' : ''}${e.name} — ${compoundName([e.g, e.n || Math.max(COMPOUNDS[e.g].minC, 2)])} with ${e.lab}`
            : `${ghostN[COMPOUNDS[e.g].label]} undiscovered · hint: try ${COMPOUNDS[e.g].label.toLowerCase()}s`;
          if (q && (!show || !norm(text).includes(q))) return;
          nl.append(el('div', {className: show ? '' : 'ghost'},
            el('span', {className: show ? '' : 'dim', textContent: text}),
            show ? el('button', {className: 'chip act', textContent: 'Set up', onclick: () => setupNamedReaction(e)}) : ''
          ));
        });
      }

      $('peek').onchange = renderNamedList;
      $('nq').oninput = renderNamedList;
      $$('nav button').forEach(b => b.onclick = () => {renderNamedList(); dlg.showModal();});
      dlg.onclick = e => {if (e.target === dlg) dlg.close();};

      Panes.init();
      paint();
    })();
