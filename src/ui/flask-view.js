    const FlaskView = (() => {
      const {REAGENT_TINTS, CONDITIONS} = ChemData;

      function baseLiquid(st, o) {
        if (o.vis?.liq) return [o.vis.liq, o.vis.op ?? .24];
        for (const [id, spec] of Object.entries(REAGENT_TINTS)) {
          if (st.tray.has(id)) return spec;
        }
        if (o.k === 'rx') return ['#b8bb26', .28];
        if (o.k === 'need') return ['#fe8019', .24];
        if (o.k === 'none' || o.k === 'unk') return ['#a89984', .14];
        return ['#83a598', st.tray.size ? .24 : .14];
      }

      function render(svg, st, o, mult) {
        const v = o.vis || {};
        const [liqCol, liqOp] = baseLiquid(st, o);
        const hasSol = st.tray.size > 0 || st.s !== '';
        const liqPath = hasSol
          ? 'M35 72 Q60 67 85 72 L98 100 Q102 110 92 110 H28 Q18 110 22 100 Z'
          : 'M28 87 Q60 84 92 87 L98 100 Q102 110 92 110 H28 Q18 110 22 100 Z';
        const mirror = v.mirror
          ? `<path d="M36 74 L24 99 Q21 108 30 108 H90 Q99 108 96 99 L84 74" fill="none" stroke="#ebdbb2" stroke-width="3.6" stroke-opacity=".75" stroke-linecap="round"/>` +
          `<path d="M38 80 L30 98 M43 84 L36 100" stroke="#ffffff" stroke-width="1.4" stroke-opacity=".45" stroke-linecap="round"/>`
          : '';
        const ppt = v.ppt
          ? `<path d="M24 103 Q44 97 60 101 Q76 96 96 103 Q99 109 91 109 H29 Q21 109 24 103 Z" fill="${v.ppt}" fill-opacity=".82"/>` +
          `<circle cx="38" cy="97" r="1.4" fill="${v.ppt}"/><circle cx="52" cy="95" r="1.6" fill="${v.ppt}"/><circle cx="69" cy="96" r="1.5" fill="${v.ppt}"/><circle cx="81" cy="98" r="1.3" fill="${v.ppt}"/>`
          : '';
        const turbid = v.turbid
          ? `<ellipse cx="60" cy="90" rx="28" ry="12" fill="#ebdbb2" fill-opacity="${v.turbid * .5}"/>` +
          `<circle cx="42" cy="84" r="1.5" fill="#ebdbb2" fill-opacity="${v.turbid}"/><circle cx="58" cy="79" r="1.8" fill="#ebdbb2" fill-opacity="${v.turbid}"/><circle cx="74" cy="86" r="1.4" fill="#ebdbb2" fill-opacity="${v.turbid}"/><circle cx="64" cy="95" r="1.6" fill="#ebdbb2" fill-opacity="${v.turbid}"/>`
          : '';
        const brisk = v.gas;
        const bubbles = (o.k === 'rx' || brisk)
          ? `<circle cx="44" cy="96" r="2.2" fill="none" stroke="${brisk ? '#ebdbb2' : liqCol}" stroke-width="1.3"/><circle cx="62" cy="86" r="2.8" fill="none" stroke="${brisk ? '#ebdbb2' : liqCol}" stroke-width="1.3"/><circle cx="74" cy="98" r="1.8" fill="none" stroke="${brisk ? '#ebdbb2' : liqCol}" stroke-width="1.3"/><circle cx="54" cy="60" r="2" fill="none" stroke="#ebdbb2" stroke-opacity=".65" stroke-width="1.2"/>` +
          (brisk ? `<circle cx="63" cy="52" r="2.2" fill="none" stroke="#ebdbb2" stroke-opacity=".7"/><circle cx="58" cy="34" r="1.9" fill="none" stroke="#ebdbb2" stroke-opacity=".55"/><circle cx="64" cy="20" r="1.7" fill="none" stroke="#ebdbb2" stroke-opacity=".45"/>` : '')
          : '';
        const lightCue = st.l
          ? `<path d="M12 24 L26 32 M16 14 L28 24" stroke="#fabd2f" stroke-width="1.6" stroke-linecap="round"/><text x="6" y="42" fill="#fabd2f" font-family="Caveat,cursive" font-size="15">hν</text>`
          : '';
        const tBand = CONDITIONS.temp.find(b => b.v === st.T) || CONDITIONS.temp[1];
        const tempCue = st.T <= 0
          ? `<path d="M36 119 H84" stroke="#83a598" stroke-width="2" stroke-dasharray="4 3"/><text x="60" y="128" text-anchor="middle" fill="#83a598" font-size="9.5">${tBand.short}</text>`
          : st.T >= 2
            ? `<path d="M46 124 Q50 114 54 124 Q58 112 62 124 Q66 114 70 124 Q74 116 76 124" fill="none" stroke="${st.T >= 3 ? '#fb4934' : '#fe8019'}" stroke-width="2" stroke-linecap="round"/>`
            : '';
        const multCue = mult > 1
          ? `<text x="90" y="34" fill="#fabd2f" font-family="Caveat,cursive" font-size="22">${mult}×</text>`
          : '';
        svg.innerHTML =
          `<path d="${liqPath}" fill="${liqCol}" fill-opacity="${liqOp}"/>` +
          turbid + ppt + mirror + bubbles +
          `<path d="M46 14 H74 M49 14 V42 L22 100 Q18 110 28 110 H92 Q102 110 98 100 L71 42 V14" fill="none" stroke="#ebdbb2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` +
          lightCue + tempCue + multCue;
      }
      return {render};
    })();
