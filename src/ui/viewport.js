    // MODULE: View (uniform zoom)
    const View = (() => {
      const CONFIG = {min: 0.5, max: 3, step: 1.15, tweenMs: 160};
      let z = 1, base = null, raf = 0;
      const svg = () => document.getElementById('mol');
      function boxFor(B0, zoom) {
        const el = svg(); const W = el.clientWidth || 1;
        const u0 = B0.w / W;                       // scene units per pixel at zoom 1
        const fx = -B0.x / u0, fy = -B0.y / u0;    // pixel position of the scene origin: stays fixed while zooming
        const u = u0 / zoom, H = el.clientHeight || 1;
        return {x: -fx * u, y: -fy * u, w: W * u, h: H * u};
      }
      function write(b) {svg().setAttribute('viewBox', `${b.x} ${b.y} ${b.w} ${b.h}`);}
      function apply(B0, animate) {
        if (B0) base = B0;
        if (!base) return;
        const target = boxFor(base, z);
        cancelAnimationFrame(raf);
        const cur = (svg().getAttribute('viewBox') || '').split(/\s+/).map(Number);
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!animate || reduce || cur.length !== 4 || cur.some(isNaN)) {write(target); return;}
        const t0 = performance.now();
        const step = now => {
          const k = Math.min(1, (now - t0) / CONFIG.tweenMs), e = 1 - Math.pow(1 - k, 3);
          write({
            x: cur[0] + (target.x - cur[0]) * e, y: cur[1] + (target.y - cur[1]) * e,
            w: cur[2] + (target.w - cur[2]) * e, h: cur[3] + (target.h - cur[3]) * e
          });
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      }
      const clamp = v => Math.min(CONFIG.max, Math.max(CONFIG.min, v));
      return {
        get zoom() {return z;},
        set(v) {z = clamp(v); apply(null, true);},
        zoomIn() {this.set(z * CONFIG.step);},
        zoomOut() {this.set(z / CONFIG.step);},
        reset() {this.set(1);},
        apply,                                      // apply(B0) is what the fit code calls
      };
    })();

    // MODULE: Layout (desktop full-bleed canvas, free area, Focus mode)
    const Layout = (() => {
      const CONFIG = {
        desktopQuery: '(min-width:1200px)',
        ids: {viewer: 'viewer', mol: 'mol', res: 'res', info: 'infoCard', play: 'playCard', chip: 'vbarChip', focusBtn: 'expandBtn'},
        gapVar: '--gap', focusKey: 'f', focusOnText: 'Show panels', focusOffText: 'Focus',
        sceneW: 640, sceneH: 400,                 // scene extent in scene units, same numbers the old fit code used
      };
      const mq = matchMedia(CONFIG.desktopQuery);
      const el = k => document.getElementById(CONFIG.ids[k]);
      const isDesktop = () => mq.matches;
      let focus = false;

      const gap = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(CONFIG.gapVar)) || 16;
      const rel = (node, ref) => {
        const a = node.getBoundingClientRect(), b = ref.getBoundingClientRect();
        return {l: a.left - b.left, r: a.right - b.left, t: a.top - b.top, b: a.bottom - b.top};
      };

      // free area in pixels, relative to the molecule svg
      function freeRect() {
        const mol = el('mol'), W = mol.clientWidth, H = mol.clientHeight;
        if (!isDesktop()) return {x: 0, y: 0, w: W, h: H};
        const g = gap();
        let x0 = g, x1 = W - g, y0 = g, y1 = H - g;
        const vis = n => n && getComputedStyle(n).display !== 'none';
        if (!focus && vis(el('res'))) x0 = Math.max(x0, rel(el('res'), mol).r + g);
        if (!focus && vis(el('info'))) x1 = Math.min(x1, rel(el('info'), mol).l - g);
        if (vis(el('chip'))) y0 = Math.max(y0, rel(el('chip'), mol).b + g);
        if (vis(el('play'))) y1 = Math.min(y1, rel(el('play'), mol).t - g);
        return {x: x0, y: y0, w: Math.max(50, x1 - x0), h: Math.max(50, y1 - y0)};
      }

      // un-zoomed viewBox that fits the scene into the free area and puts the scene origin at its centre
      function baseBox() {
        const mol = el('mol'), W = mol.clientWidth || 1, H = mol.clientHeight || 1;
        const f = freeRect();
        const u0 = Math.max(CONFIG.sceneW / f.w, CONFIG.sceneH / f.h);
        const fx = f.x + f.w / 2, fy = f.y + f.h / 2;
        return {x: -fx * u0, y: -fy * u0, w: W * u0, h: H * u0};
      }

      function refresh(animate) {if (isDesktop()) View.apply(baseBox(), animate);}

      function setFocus(on) {
        focus = !!on && isDesktop();
        document.body.classList.toggle('focus', focus);
        const b = el('focusBtn'); if (b) b.textContent = focus ? CONFIG.focusOnText : CONFIG.focusOffText;
        refresh(true);
      }

      document.addEventListener('keydown', e => {
        if (!isDesktop() || e.ctrlKey || e.metaKey || e.altKey) return;
        if (/^(input|textarea|select)$/i.test(e.target.tagName)) return;
        if (e.key.toLowerCase() === CONFIG.focusKey) {e.preventDefault(); setFocus(!focus);}
        else if (e.key === 'Escape' && focus) {if (document.body.classList.contains('sb-open') || e.defaultPrevented) return; e.preventDefault(); setFocus(false);}
      });
      mq.addEventListener('change', () => {
        setFocus(false);
        const v = el('viewer');
        if (v && isDesktop() && v.classList.contains('expanded')) {
          v.classList.remove('expanded');
          document.body.style.overflow = '';
        }
        const b = el('focusBtn');
        if (b) {
          b.setAttribute('aria-pressed', 'false');
          b.textContent = isDesktop() ? '⤢ ' + CONFIG.focusOffText : '⤢ Expand';
        }
        refresh(false);
      });
      const ro = new ResizeObserver(() => refresh(false));
      ['mol', 'res', 'info', 'play', 'chip'].forEach(k => el(k) && ro.observe(el(k)));

      return {isDesktop, freeRect, baseBox, refresh, setFocus, get focus() {return focus;} };
    })();
