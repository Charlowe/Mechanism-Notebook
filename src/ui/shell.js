    const Panes = (() => {
      const $ = id => document.getElementById(id);
      const narrow = matchMedia('(max-width: 900px)');
      let pane = 'watch', lastVerdict = '';
      function show(next, {scroll = true} = {}) {
        pane = next;
        document.body.dataset.pane = next;
        document.querySelectorAll('#dock [data-pane]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pane === next));
        if (next === 'watch') $('dockDot').hidden = true;
        if (scroll && narrow.matches) $('appScroll').scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
      }
      // called after every repaint: keeps the dock honest and flags a change you have not looked at yet
      function update({kind, verdict, trayN}) {
        $('dockVd').textContent = kind === 'idle' ? 'Empty flask' : verdict;
        $('dockMix').textContent = trayN ? trayN + ' in flask' : 'Pick reagents';
        if (pane === 'mix' && kind !== 'idle' && verdict !== lastVerdict) $('dockDot').hidden = false;
        lastVerdict = verdict;
      }
      function init() {
        document.querySelectorAll('#dock [data-pane]').forEach(b => b.onclick = () => show(b.dataset.pane));
        show('watch', {scroll: false});
      }
      return {show, update, init};
    })();

    const Sidebar = (() => {
      const $ = id => document.getElementById(id);
      const mq = matchMedia('(min-width:901px)');
      const btn = $('sbToggle'), scrim = $('sbScrim'), setup = $('setup');
      const stack = document.querySelector('.stack'), hdr = document.querySelector('header');
      const measure = () => document.documentElement.style.setProperty('--hdr-h', hdr.offsetHeight + 'px');
      function set(open) {
        open = !!open && mq.matches;
        document.body.classList.toggle('sb-open', open);
        btn.setAttribute('aria-expanded', String(open));
        scrim.hidden = !open;
        if (mq.matches) {stack.inert = open; setup.inert = !open;}
        else {stack.inert = false; setup.inert = false;}
      }
      const isOpen = () => document.body.classList.contains('sb-open');
      btn.addEventListener('click', () => set(!isOpen()));
      scrim.addEventListener('click', () => set(false));
      document.addEventListener('keydown', e => {if (e.key === 'Escape' && isOpen()) {e.preventDefault(); set(false);} });
      mq.addEventListener('change', () => {measure(); set(mq.matches);});
      addEventListener('resize', measure);
      measure();
      set(true);                       // open on first load (desktop only; set() ignores it on phones)
      return {open: () => set(true), close: () => set(false), isOpen};
    })();
    window.Sidebar = Sidebar;

    // MODULE: Setup (header chip summary)
    const Setup = (() => {
      const CONFIG = {flaskSelector: '#mixSum', stripPrefix: /^\s*In flask:\s*/i, maxLen: 60};
      const out = document.getElementById('sbSum');
      const src = document.querySelector(CONFIG.flaskSelector);
      function update() {
        if (!src || !out) return;
        let t = (src.textContent || '').replace(CONFIG.stripPrefix, '').replace(/\s+/g, ' ').trim();
        t = t.replace(/\s*\+\s*/g, ' · ');
        out.textContent = t.length > CONFIG.maxLen ? t.slice(0, CONFIG.maxLen - 1) + '…' : t;
      }
      if (src) new MutationObserver(update).observe(src, {childList: true, characterData: true, subtree: true});
      update();
      return {update};
    })();
