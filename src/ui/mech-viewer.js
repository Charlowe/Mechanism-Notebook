    const MechViewer = (() => {
      const DEFAULT_LAB = {Me: 'CH₃', Me2: 'CH₃', Me3: 'CH₃', Et: 'Et', Pr: 'Pr', H2: 'H', H3: 'H', Ca: 'C', Cb: 'C', C1: 'C', C2: 'C', C3: 'C', C4: 'C', C5: 'C', C6: 'C', N2: 'NO₂', N4: 'NO₂', W: 'H₂O'};
      const geometryCache = new WeakMap();
      // Pure: centre of the bounding box of every atom in every frame (model coordinates).
      const sceneCentre = frames => {
        const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        for (const f of frames) {
          const hid = new Set(f.h || []);
          for (const k in f.p) {
            if (hid.has(k)) continue;
            for (let i = 0; i < 3; i++) {
              lo[i] = Math.min(lo[i], f.p[k][i]); hi[i] = Math.max(hi[i], f.p[k][i]);
            }
          }
        }
        return lo.map((v, i) => Number.isFinite(v) ? (v + hi[i]) / 2 : 0);
      };
      // Pure geometry: distance from a pill's centre to its outline along the unit vector (ux, uy).
      // rx = half-width of the pill, R = radius of its round ends (half the height).
      const capsuleTrim = (rx, ux, uy, R = 17) => {
        const c = Math.max(0, rx - R), ax = Math.abs(ux), ay = Math.abs(uy);   // c = half-length of the straight middle part
        const tFlat = R / Math.max(ay, 1e-6);                                  // distance to the flat top/bottom edge
        if (tFlat * ax <= c) return tFlat;
        return c * ax + Math.sqrt(Math.max(0, c * c * ax * ax - c * c + R * R));   // distance to the round end cap
      };
      const col = l => /^(Br|Cl|F|I)/.test(l) ? '#fb4934' : /O/.test(l) ? '#83a598' : l === 'H' ? '#a89984' : '#ebdbb2';

      // Find all 6-membered rings of carbon atoms across the mechanism's bond graph
      const findAromaticCandidates = (frames, lab) => {
        const adj = new Map();
        const isC = id => (lab[id] || DEFAULT_LAB[id] || id) === 'C';
        for (const fr of frames) {
          for (const [k, o] of Object.entries(fr.b || {})) {
            if (o < 0.05) continue;
            const [a, b] = k.split('-');
            if (!isC(a) || !isC(b)) continue;
            if (!adj.has(a)) adj.set(a, new Set());
            if (!adj.has(b)) adj.set(b, new Set());
            adj.get(a).add(b); adj.get(b).add(a);
          }
        }
        const seen = new Set(), rings = [];
        const startNodes = [...adj.keys()].sort();
        for (const s of startNodes) {
          const dfs = path => {
            if (path.length === 6) {
              if (adj.get(path[5]).has(s)) {
                const key = [...path].sort().join(',');
                if (!seen.has(key)) { seen.add(key); rings.push(path); }
              }
              return;
            }
            for (const nx of adj.get(path[path.length - 1])) {
              if (nx <= s || path.includes(nx)) continue;
              dfs([...path, nx]);
            }
          };
          dfs([s]);
        }
        return rings;
      };

      const isAromaticRing = (ring, b) => {
        if (!b) return false;
        let altA = true, altB = true;
        for (let i = 0; i < 6; i++) {
          const u = ring[i], v = ring[(i + 1) % 6];
          const o = b[u + '-' + v] ?? b[v + '-' + u] ?? 0;
          if (Math.abs(o - (i % 2 ? 1 : 2)) > 0.05) altA = false;
          if (Math.abs(o - (i % 2 ? 2 : 1)) > 0.05) altB = false;
          if (!altA && !altB) return false;
        }
        return true;
      };

      const edgeKey = (a, b) => a < b ? a + '-' + b : b + '-' + a;

      function create(dom) {
        let mech = null, baseMech = null, allowFaceToggle = false;
        let ax = 0.15, ay = 0.3, front = false, showArrows = true, runId = 0, drag = null;
        let arrowMemo = new Map(), memoFor = null, tracks = [];
        let arRings = [];
        let pv = [0, 0, 0], home = [0, 0, 0], baseZoom = 1;   // home = scene centre, pivot at load and reset
        let hintDone = false, hintTimer = 0, dragRaf = 0;
        let labelCache = {}, rxCache = {};
        let lastT = NaN, lastStage = -1, lastFront = null, lastMechRef = null;
        const textW = lbl => [...lbl].reduce((sum, ch) => sum + (/[₀-₉⁺⁻·]/.test(ch) ? 6.2 : /[A-ZMW]/.test(ch) ? 8.8 : 7.2), 0);
        const scheduleRender = () => {
          if (dragRaf) return;
          dragRaf = requestAnimationFrame(() => {dragRaf = 0; render();});
        };
        const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
        function viewToModel(dx, dy) {
          let c = Math.cos(ax), s = Math.sin(ax);
          const y = dy * c, Zr = -dy * s;
          c = Math.cos(ay); s = Math.sin(ay);
          return [dx * c - Zr * s, y, dx * s + Zr * c];
        }

        dom.expandBtn.textContent = Layout.isDesktop() ? '⤢ Focus' : '⤢ Expand';
        const atomName = k => (mech.lab || {})[k] || DEFAULT_LAB[k] || k;
        const syncPlayBtn = () => {
          dom.play.textContent = runId ? 'Pause' : 'Play';
          dom.play.setAttribute('aria-pressed', !!runId);
        };

        function projectPt(pt, k, f) {
          let [x, y, z] = pt;
          x -= pv[0]; y -= pv[1]; z -= pv[2];
          if (front && allowFaceToggle && ['O', 'H', 'H2', 'W'].includes(k)) x = -x;
          let c = Math.cos(ay), s = Math.sin(ay);
          const X = x * c + z * s, Z = z * c - x * s;
          c = Math.cos(ax); s = Math.sin(ax);
          if (front && allowFaceToggle && k === 'Br' && f.p[k][0] > 1.5) y -= 1.3;
          return [X, y * c - Z * s, y * s + Z * c];
        }
        function project(f, k) {
          return projectPt(f.p[k], k, f);
        }

        function render() {
          if (!mech) return;
          const f = mech.f, t = +dom.t.value;
          const i = Math.min(Math.floor(t), f.length - 2), u = t - i;
          const A = f[i], B = f[i + 1], stage = Math.round(t), n = f[stage], p = {};
          const hA = new Set(A.h || []), hB = new Set(B.h || []);
          const atomOp = k => {
            const ha = hA.has(k), hb = hB.has(k);
            if (ha && hb) return 0;
            if (hb) return 1 - u;
            if (ha) return u;
            return 1;
          };

          for (const k in A.p) {
            if (front && allowFaceToggle) {
              const a = project(A, k), b = project(B, k);
              p[k] = a.map((v, j) => v + (b[j] - v) * u);
            } else {
              const pt = (tracks[i] && A.p[k] && B.p[k])
                ? tracks[i](k, u)
                : A.p[k].map((v, j) => v + (B.p[k][j] - v) * u);
              p[k] = projectPt(pt, k, A);
            }
            const s = 85 * baseZoom * (1 + p[k][2] * 0.06);
            p[k] = [p[k][0] * s, -p[k][1] * s, p[k][2]];
          }

          const mid = id => {
            if (p[id]) return p[id];
            const [a, b] = id.split('-');
            return [(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2];
          };

          const items = [];
          const arBondOp = new Map();
          const arCircles = [];
          for (const ring of arRings) {
            if (ring.some(id => !p[id] || atomOp(id) <= 0.001)) continue;
            const aOk = isAromaticRing(ring, A.b) ? 1 : 0;
            const bOk = isAromaticRing(ring, B.b) ? 1 : 0;
            const op = (aOk * (1 - u) + bOk * u) * Math.min(...ring.map(atomOp));
            if (op <= 0.02) continue;
            for (let j = 0; j < 6; j++) {
              const ek = edgeKey(ring[j], ring[(j + 1) % 6]);
              arBondOp.set(ek, Math.max(arBondOp.get(ek) || 0, op));
            }
            arCircles.push({ring, op});
          }
          const trimT = (k, ux, uy) => (labelCache[k] || k).length <= 2 ? 18 : capsuleTrim(rxCache[k] || 18, ux, uy);
          for (const id in A.b) {
            const o = A.b[id] + (B.b[id] - A.b[id]) * u;
            if (o < 0.05) continue;
            const [a, b] = id.split('-'), x = p[a], y = p[b];
            if (!x || !y) continue;
            const bOp = Math.min(atomOp(a), atomOp(b));
            if (bOp <= 0.001) continue;
            const dist = Math.hypot(y[0] - x[0], y[1] - x[1]) || 1;
            const ux = (y[0] - x[0]) / dist, uy = (y[1] - x[1]) / dist;
            const ta = trimT(a, ux, uy), tb = trimT(b, -ux, -uy);
            if (dist < ta + tb + 2) continue;
            const xa = [x[0] + ux * (ta + 1), x[1] + uy * (ta + 1)];
            const yb = [y[0] - ux * (tb + 1), y[1] - uy * (tb + 1)];
            let dx = yb[1] - xa[1], dy = xa[0] - yb[0], l = Math.hypot(dx, dy) || 1;
            dx *= 5 / l; dy *= 5 / l;
            const line = (m, dash, op, fade = 1) => `<line x1="${xa[0] + dx * m}" y1="${xa[1] + dy * m}" x2="${yb[0] + dx * m}" y2="${yb[1] + dy * m}" stroke="#ebdbb2" stroke-width="2.6" opacity="${op * fade}" ${dash ? 'stroke-dasharray="6 6"' : ''}/>`;
            const cOp = arBondOp.get(edgeKey(a, b)) || 0;
            let svg;
            if (cOp > 0.95) svg = line(0, 0, 1);
            else if (cOp > 0.02 && o >= 0.95 && o <= 1.05) svg = line(0, 0, 1);
            else if (cOp > 0.02 && o > 2.05) svg = line(1, 0, 1, 1 - cOp) + line(0, 0, 1) + line(-1, o < 2.95, 1, 1 - cOp);
            else if (cOp > 0.02 && o > 1.05) svg = line(1, 0, 1, 1 - cOp) + line(-1, o < 1.95, 1, 1 - cOp) + line(0, 0, cOp);
            else if (cOp > 0.02) svg = line(0, 1, 0.3 + o * 0.7);
            else svg = o < 0.95 ? line(0, 1, 0.3 + o * 0.7)
              : o > 2.05 ? line(1, 0, 1) + line(0, 0, 1) + line(-1, o < 2.95, 1)
              : o > 1.05 ? line(1, 0, 1) + line(-1, o < 1.95, 1)
              : line(0, 0, 1);
            items.push({z: (p[a][2] + p[b][2]) / 2, k: 0, svg: bOp < 0.999 ? `<g opacity="${bOp}">${svg}</g>` : svg});
          }
          for (const {ring, op} of arCircles) {
            let cx = 0, cy = 0, cz = 0;
            for (const id of ring) { cx += p[id][0]; cy += p[id][1]; cz += p[id][2]; }
            cx /= 6; cy /= 6; cz /= 6;
            const s = 0.66;
            const v = ring.map(id => [cx + (p[id][0] - cx) * s, cy + (p[id][1] - cy) * s]);
            const mid6 = i => [(v[i][0] + v[(i + 1) % 6][0]) / 2, (v[i][1] + v[(i + 1) % 6][1]) / 2];
            let d = `M${mid6(5)[0].toFixed(1)} ${mid6(5)[1].toFixed(1)}`;
            for (let j = 0; j < 6; j++) {
              const m = mid6(j);
              d += `Q${v[j][0].toFixed(1)} ${v[j][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
            }
            d += 'Z';
            items.push({
              z: cz - 0.01, k: 0,
              svg: `<path d="${d}" fill="none" stroke="#ebdbb2" stroke-width="2" stroke-dasharray="5 5" opacity="${(op * 0.85).toFixed(2)}" pointer-events="none"/>`
            });
          }

          const obst = [];
          for (const k of Object.keys(p).sort((a, b) => p[a][2] - p[b][2])) {
            const aOp = atomOp(k);
            if (aOp <= 0.001) continue;
            const [x, y] = p[k], lbl = labelCache[k] || k, c = col(lbl), rx = rxCache[k] || 18;
            const shape = lbl.length <= 2
              ? `<circle cx="${x}" cy="${y}" r="18" fill="#000" stroke="${c}" stroke-width="2"/>`
              : `<rect x="${x - rx}" y="${y - 17}" width="${rx * 2}" height="34" rx="17" ry="17" fill="#000" stroke="${c}" stroke-width="2"/>`;
            const fs = lbl.length > 4 ? 12 : lbl.length > 2 ? 13 : 14;
            const chg = ChargeGlyph.draw(n.q[k], x + rx + 1, y - 20);
            obst.push(lbl.length <= 2 ? {id: k, cx: x, cy: y, hw: 0, R: 19} : {id: k, cx: x, cy: y, hw: rx - 17, R: 18});
            if (chg) obst.push(chg.box);
            items.push({z: p[k][2], k: 1, svg: `<g${aOp < 0.999 ? ` opacity="${aOp}"` : ''}>${shape}<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="600" fill="${c}">${lbl}</text>${chg ? chg.svg : ''}</g>`});
          }
          items.sort((m, n2) => m.z - n2.z || m.k - n2.k);
          let h = items.map(i => i.svg).join('');

          const stIdx = f.map((x, j) => x.a ? j : -1).filter(j => j >= 0 && j <= t + 0.01).pop();
          const arr = f[stIdx]?.a || [];
          const tl = CurlyArrow.timeline(t - stIdx);
          if (showArrows && tl.visible && arr.length) {
            if (memoFor !== mech) {arrowMemo = new Map(); memoFor = mech;}
            const scene = {
              obstacles: obst, bounds: dom.mol.viewBox.baseVal,
              anchor: id => {                       // atom id, or bond id "A-B" (its midpoint)
                if (p[id]) {
                  if (atomOp(id) <= 0.001) return null;
                  return {pt: [p[id][0], p[id][1]], id, shape: obst.find(o => o.id === id && !o.rect)};
                }
                const [a, b] = id.split('-');
                if (!p[a] || !p[b] || atomOp(a) <= 0.001 || atomOp(b) <= 0.001) return null;
                const m = [(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2];
                return {pt: m, id: null, bond: true, shape: {cx: m[0], cy: m[1], hw: 0, R: 0}};
              }
            };
            // optional 4th item of an arrow, e.g. [s, d, an, {head: 'half'}], picks a fishhook for one-electron moves
            const routes = CurlyArrow.layout(arr, scene, arrowMemo, {ns: stIdx, kindOf: a => a[3]?.head || 'full'});
            h += routes.map(r => CurlyArrow.svg(r, tl)).join('');
          }

          dom.mol.innerHTML = h;
          if (mech !== lastMechRef || t !== lastT || stage !== lastStage || front !== lastFront) {
            lastMechRef = mech; lastT = t; lastStage = stage; lastFront = front;
            dom.stepInfo.textContent = `Stage ${stage + 1} / ${f.length}`;
            dom.title.textContent = n.title;
            dom.note.textContent = n.note + (allowFaceToggle && stage > 2
              ? (front ? ' Attack from the side Br⁻ left: retention.' : ' Attack from the side opposite Br⁻: inversion.')
              : '');
            EnergyPlot.render(dom.en, f, t, A, B, u);
          }
        }

        const go = v => {dom.t.value = Math.max(0, Math.min(+dom.t.max, v)); render();};
        const stop = () => {
          if (dragRaf) {cancelAnimationFrame(dragRaf); dragRaf = 0;}
          if (runId) {runId = 0; syncPlayBtn();}
        };

        dom.t.oninput = () => {stop(); go(+dom.t.value);};
        dom.play.onclick = () => {
          if (runId) {stop(); return;}
          if (+dom.t.value >= +dom.t.max) go(0);
          const id = runId = Math.random();
          syncPlayBtn();
          let last = performance.now();
          const step = now => {
            if (runId !== id) return;
            const dt = Math.min(0.1, Math.max(0, ((now || performance.now()) - last) / 1000));
            last = now || performance.now();
            go(+dom.t.value + 0.6 * dt);
            if (+dom.t.value < +dom.t.max) requestAnimationFrame(step);
            else stop();
          };
          requestAnimationFrame(step);
        };
        dom.prevStep.onclick = () => {stop(); go(Math.ceil(+dom.t.value - 0.05) - 1);};
        dom.nextStep.onclick = () => {stop(); go(Math.floor(+dom.t.value + 0.05) + 1);};
        dom.arrowsBtn.onclick = e => {showArrows = !showArrows; e.target.setAttribute('aria-pressed', showArrows); render();};
        dom.face.onclick = () => {front = !front; render();};
        function computeBaseZoom(B0) {
          if (!mech) return;
          const vw = B0.w, vh = B0.h;
          const sAx = ax, sAy = ay, sPv = pv, sFront = front;
          ax = 0.15; ay = 0.3; pv = home.slice(); front = false;
          let maxR = 0;
          for (const f of mech.f) {
            const hid = new Set(f.h || []);
            for (const k in f.p) {
              if (hid.has(k)) continue;
              const q = project(f, k);
              maxR = Math.max(maxR, Math.hypot(q[0] * 85, q[1] * 85));
            }
          }
          ax = sAx; ay = sAy; pv = sPv; front = sFront;
          baseZoom = maxR ? clamp(0.42 * Math.min(vw, vh) / maxR, 0.6, 1.6) : 1;
        }
        function fitViewBox() {
          const w = dom.mol.clientWidth, h = dom.mol.clientHeight;
          let B0;
          if (window.innerWidth > 720) B0 = {x: -320, y: -200, w: 640, h: 400};
          else {
            const vw = 460, vh = w ? vw * h / w : vw / 1.6;
            B0 = {x: -vw / 2, y: -vh / 2, w: vw, h: vh};
          }
          computeBaseZoom(B0);
          View.apply(Layout.isDesktop() ? Layout.baseBox() : B0);
          return B0;
        }
        window.addEventListener('resize', fitViewBox);

        dom.resetView.onclick = () => {ax = 0.15; ay = 0.3; pv = home.slice(); View.reset(); render();};
        const setExpanded = on => {
          dom.section.classList.toggle('expanded', on);
          dom.expandBtn.setAttribute('aria-pressed', on);
          if (!Layout.isDesktop()) dom.expandBtn.textContent = on ? '↙ Collapse' : '⤢ Expand';
          document.body.style.overflow = on ? 'hidden' : '';
          fitViewBox();
          if (mech) render();
        };
        dom.expandBtn.onclick = () => {if (Layout.isDesktop()) {Layout.setFocus(!Layout.focus); return;} setExpanded(!dom.section.classList.contains('expanded'));};

        const ptrs = new Map();
        let g = null;
        const narrowView = matchMedia('(max-width: 900px)');
        const hideHint = () => {
          if (dom.rotHint) dom.rotHint.classList.add('gone');
          if (hintTimer) {clearTimeout(hintTimer); hintTimer = 0;}
          hintDone = true;
        };
        const showHint = () => {
          if (!dom.rotHint) return;
          if (hintDone) {dom.rotHint.classList.add('gone'); return;}
          dom.rotHint.classList.remove('gone');
          dom.rotHint.textContent = matchMedia('(pointer: coarse)').matches
            ? (narrowView.matches ? 'Drag to rotate · two fingers to move' : 'Drag to rotate · two fingers to move and zoom')
            : 'Drag to rotate · WASD to move · + / − to zoom';
          hintTimer = setTimeout(hideHint, 7000);
        };
        dom.mol.onpointerdown = e => {
          hideHint();
          dom.mol.setPointerCapture(e.pointerId);
          ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY});
          if (ptrs.size === 1) drag = [e.clientX, e.clientY];
          if (ptrs.size === 2) {
            drag = null;
            const [a, b] = [...ptrs.values()];
            g = {d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, zoom: View.zoom};
          }
        };
        dom.mol.onpointermove = e => {
          if (!ptrs.has(e.pointerId)) return;
          ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY});
          if (ptrs.size === 1 && drag) {
            ay += (e.clientX - drag[0]) * 0.01;
            ax += (e.clientY - drag[1]) * 0.01;
            drag[0] = e.clientX; drag[1] = e.clientY;
            scheduleRender();
          } else if (ptrs.size === 2 && g) {
            const [a, b] = [...ptrs.values()];
            if (!narrowView.matches) {
              const d = Math.hypot(a.x - b.x, a.y - b.y);
              View.set(g.zoom * d / g.d);
            }
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            const vb = dom.mol.viewBox.baseVal;
            const scale = (dom.mol.clientWidth / vb.width) * 85 * baseZoom;
            const dxu = (mx - g.mx) / scale, dyu = (my - g.my) / scale;
            const m = viewToModel(-dxu, +dyu);
            pv[0] -= m[0]; pv[1] -= m[1]; pv[2] -= m[2];
            g.mx = mx; g.my = my;
            scheduleRender();
          }
        };
        const endPtr = e => {
          ptrs.delete(e.pointerId);
          if (ptrs.size) drag = null;
          else {drag = null; g = null;}
        };
        dom.mol.onpointerup = endPtr;
        dom.mol.onpointercancel = endPtr;

        const held = new Set();
        let panZoomRaf = 0, lastFrame = 0;
        const isTyping = t => t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
        const keyAllowed = e => mech && !e.ctrlKey && !e.metaKey && !e.altKey &&
          (dom.section.classList.contains('expanded') || document.activeElement === document.body) && !isTyping(e.target);
        const keyToken = e => {
          const k = (e.key || '').toLowerCase();
          if (k === 'w' || k === 'a' || k === 's' || k === 'd') return k;
          if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') return '+';
          if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') return '-';
          return null;
        };
        const stepPanZoom = now => {
          panZoomRaf = 0;
          if (!held.size || !mech) return;
          const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
          lastFrame = now;
          let dx = 0, dy = 0;
          if (held.has('w')) dy += 1;
          if (held.has('s')) dy -= 1;
          if (held.has('a')) dx -= 1;
          if (held.has('d')) dx += 1;
          if (dx || dy) {
            const m = viewToModel(dx * 1.4 * dt / View.zoom, dy * 1.4 * dt / View.zoom);
            pv[0] += m[0]; pv[1] += m[1]; pv[2] += m[2];
          }
          render();
          panZoomRaf = requestAnimationFrame(stepPanZoom);
        };
        const stopPanZoom = () => {
          held.clear();
          if (panZoomRaf) {cancelAnimationFrame(panZoomRaf); panZoomRaf = 0;}
        };
        window.addEventListener('keydown', e => {
          if (mech && (dom.section.classList.contains('expanded') || document.activeElement === document.body)) hideHint();
          if (e.key === 'Escape' && dom.section.classList.contains('expanded')) {setExpanded(false); return;}
          if ((e.target === document.body || dom.section.classList.contains('expanded')) && !/INPUT|SELECT/.test(e.target.tagName) && mech && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
            stop();
            go(+dom.t.value + (e.key === 'ArrowRight' ? 0.1 : -0.1));
            return;
          }
          const tok = keyToken(e);
          if (!tok || !keyAllowed(e)) return;
          e.preventDefault();
          if (tok === '+' || tok === '-') {if (tok === '+') View.zoomIn(); else View.zoomOut(); return;}
          if (!held.has(tok)) {
            held.add(tok);
            if (!panZoomRaf) {lastFrame = performance.now(); panZoomRaf = requestAnimationFrame(stepPanZoom);}
          }
        });
        window.addEventListener('keyup', e => {
          const tok = keyToken(e);
          if (!tok) return;
          held.delete(tok);
          if (!held.size && panZoomRaf) {cancelAnimationFrame(panZoomRaf); panZoomRaf = 0;}
        });
        window.addEventListener('blur', stopPanZoom);
        document.addEventListener('visibilitychange', () => {if (document.hidden) stopPanZoom();});

        function applyMech(raw, opts = {}) {
          let m = raw;
          if (m && typeof m === 'object') {
            if (!geometryCache.has(m)) geometryCache.set(m, MechGeometry.relax(m));
            m = geometryCache.get(m);
          }
          mech = m;
          tracks = MechMotion.prepare(mech) || [];
          allowFaceToggle = !!opts.allowFaceToggle;
          front = false;
          labelCache = {}; rxCache = {};
          const seenIds = new Set();
          for (const fr of mech.f) for (const k in fr.p) seenIds.add(k);
          for (const k of seenIds) {
            const lbl = atomName(k);
            labelCache[k] = lbl;
            rxCache[k] = lbl.length <= 2 ? 18 : Math.max(20, Math.round(textW(lbl) / 2 + 9));
          }
          arRings = findAromaticCandidates(mech.f, labelCache);
          lastMechRef = null; lastT = NaN; lastStage = -1; lastFront = null;
          stop();
          dom.t.max = mech.f.length - 1;
          dom.t.value = opts.keepT !== undefined ? Math.min(+dom.t.max, opts.keepT) : 0;
          dom.facts.textContent = mech.facts;
          dom.face.hidden = !allowFaceToggle;
          if (opts.sourceLabel !== undefined) dom.srcl.textContent = opts.sourceLabel;
          dom.section.hidden = false;
          home = sceneCentre(mech.f); pv = home.slice();
          fitViewBox();
          showHint();
          // variant tabs: same mechanism, different halogen
          if (dom.varTabs) {
            const vars = baseMech && baseMech.variants;
            dom.varTabs.hidden = !vars || !vars.length;
            dom.varTabs.textContent = '';
            if (vars && vars.length) {
              vars.forEach(v => {
                const b = document.createElement('button');
                b.type = 'button'; b.textContent = v.label;
                b.setAttribute('role', 'tab');
                b.setAttribute('aria-selected', String(v.key === (opts.variantKey || activeVariant))); 
                b.onclick = () => {
                  activeVariant = v.key;
                  const keepT = +dom.t.value;
                  applyMech(v.build(), {sourceLabel: opts.sourceLabel, variantKey: v.key, keepT});
                };
                dom.varTabs.append(b);
              });
            }
          }
          render();
        }
        let activeVariant = null;
        function load(nextMech, opts = {}) {
          baseMech = nextMech;
          activeVariant = (nextMech && (nextMech.variantKey || (nextMech.variants && nextMech.variants[0] && nextMech.variants[0].key))) || null;
          applyMech(nextMech, {...opts, variantKey: activeVariant});
        }

        function hide() {stop(); setExpanded(false); mech = null; dom.section.hidden = true;}

        return {load, hide};
      }

      return {create};
    })();
