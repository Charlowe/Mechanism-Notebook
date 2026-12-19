    const ChargeGlyph = (() => {
      const cfg = {col: '#fabd2f', r: 8, stroke: 1.7, font: 15};
      const bar = (x, y, s, w, col) => `<path d="M${x - s} ${y}H${x + s}${w ? `M${x} ${y - s}V${y + s}` : ''}" fill="none" stroke="${col}" stroke-width="${cfg.stroke}" stroke-linecap="round"/>`;
      const ring = (x, y, c) => `<circle cx="${x}" cy="${y}" r="${c.r}" fill="#000" stroke="${c.col}" stroke-width="${c.stroke}"/>`;
      const delta = (x, y, c, plus) => `<text x="${x}" y="${y + 5}" font-size="${c.font}" font-weight="600" fill="${c.col}" paint-order="stroke" stroke="#000" stroke-width="4" stroke-linejoin="round">δ</text>` +
        `<path d="M${x + 10.6} ${y - 5}h5${plus ? 'M' + (x + 13.1) + ' ' + (y - 7.5) + 'v5' : ''}" stroke="#000" stroke-width="3.6" stroke-linecap="round"/>` +
        bar(x + 13.1, y - 5, 2.5, plus, c.col);
      // kind -> {w: width, svg(x, cy, cfg)}; x is the left edge, cy the vertical centre
      const kinds = {
        plus: {w: 2 * cfg.r, svg: (x, y, c) => ring(x + c.r, y, c) + bar(x + c.r, y, 4, 1, c.col)},
        minus: {w: 2 * cfg.r, svg: (x, y, c) => ring(x + c.r, y, c) + bar(x + c.r, y, 4, 0, c.col)},
        radical: {w: 9, svg: (x, y, c) => `<circle cx="${x + 4.5}" cy="${y}" r="3.4" fill="${c.col}" stroke="#000" stroke-width="1.6" paint-order="stroke"/>`},
        dplus: {w: 18, svg: (x, y, c) => delta(x, y, c, 1)},
        dminus: {w: 18, svg: (x, y, c) => delta(x, y, c, 0)}
      };
      // raw charge string (+, −, ⊕, 2⊕, δ+, δ⁻, •) -> {kind, n} or null
      const parse = q => {
        const m = /^(\d?)(δ?)([+⁺⊕−\-⁻⊖•])$/.exec(String(q || '').trim());
        if (!m) return null;
        const pos = '+⁺⊕'.includes(m[3]);
        return {n: +m[1] || 1, kind: m[3] === '•' ? 'radical' : m[2] ? (pos ? 'dplus' : 'dminus') : pos ? 'plus' : 'minus'};
      };
      // returns {svg, box} (box = obstacle rectangle for routing) or null
      function draw(q, x, cy, over) {
        const g = parse(q), c = {...cfg, ...over};
        if (!g || !kinds[g.kind]) return null;
        const k = kinds[g.kind], lead = g.n > 1 ? 10 : 0;
        const num = lead ? `<text x="${x}" y="${cy + 5}" font-size="13" font-weight="600" fill="${c.col}" paint-order="stroke" stroke="#000" stroke-width="4" stroke-linejoin="round">${g.n}</text>` : '';
        return {svg: num + k.svg(x + lead, cy, c), box: {rect: 1, x0: x - 1, x1: x + lead + k.w + 1, y0: cy - c.r - 2, y1: cy + c.r + 2}};
      }
      return {cfg, kinds, parse, draw};
    })();
