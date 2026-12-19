    const EnergyPlot = (() => {
      function render(svg, f, t, A, B, u) {
          const X = j => 20 + j * 320 / (f.length - 1), Y = e => 180 - e * 1.3;
          let d = `M${X(0)} ${Y(f[0].e)}`;
          for (let j = 0; j < f.length - 1; j++) {
            const m = (X(j) + X(j + 1)) / 2;
            d += `C${m} ${Y(f[j].e)} ${m} ${Y(f[j + 1].e)} ${X(j + 1)} ${Y(f[j + 1].e)}`;
          }
          const ticks = f.map((fr, j) => `<line x1="${X(j)}" y1="${Y(fr.e)}" x2="${X(j)}" y2="190" stroke="#1f1c18" stroke-dasharray="3 3"/>`).join('');
          let lo = 0, hi = 1;
          for (let j = 0; j < 20; j++) {
            const q = (lo + hi) / 2, x = 1.5 * q * (1 - q) ** 2 + 1.5 * q * q * (1 - q) + q ** 3;
            x < u ? lo = q : hi = q;
          }
          const e = A.e + (B.e - A.e) * lo * lo * (3 - 2 * lo);
          svg.innerHTML = `<path d="M12 10V190H350" stroke="#3c3836" fill="none"/>${ticks}<path d="${d}" stroke="#8ec07c" stroke-width="2.2" fill="none"/><circle cx="${X(t)}" cy="${Y(e)}" r="6" fill="#fabd2f" stroke="#000" stroke-width="1.5"/><text x="18" y="14" fill="#a89984" font-size="11">Energy (schematic) vs reaction coordinate</text>`;
      }
      return {render};
    })();
