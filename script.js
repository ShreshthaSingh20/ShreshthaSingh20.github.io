// Research filter chips
(function () {
  const chips = document.querySelectorAll('.chip');
  const papers = document.querySelectorAll('.paper');
  const count = document.getElementById('filter-count');
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const f = chip.dataset.filter;
      let shown = 0;
      chips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
      papers.forEach((p) => {
        const match = f === 'all' || p.dataset.tags.split(' ').includes(f);
        p.hidden = !match;
        if (match) shown++;
      });
      count.textContent = shown + (shown === 1 ? ' project' : ' projects');
    });
  });
})();

// Downstream AUC line chart (data: Table 3 of the MIDL 2026 paper)
(function () {
  const el = document.getElementById('auc-chart');
  if (!el) return;
  const xs = ['0', '2k', '4k', '6k', '8k', '10k'];
  const series = [
    { name: 'In-house', color: '#1c6a5e', v: [0.9705, 0.9788, 0.9780, 0.9802, 0.9796, 0.9801] },
    { name: 'ChestX-ray14', color: '#a9792b', v: [0.9008, 0.9168, 0.9245, 0.9315, 0.9341, 0.9318] },
    { name: 'JSRT', color: '#7b4a6d', v: [0.8560, 0.8639, 0.8780, 0.8940, 0.8864, 0.9023] },
  ];
  const W = 640, H = 330, L = 46, R = 112, T = 14, B = 48;
  const y0 = 0.84, y1 = 1.0;
  const X = (i) => L + (i * (W - L - R)) / (xs.length - 1);
  const Y = (v) => T + ((y1 - v) / (y1 - y0)) * (H - T - B);
  const ink = '#1e2422', muted = '#5f6661', rule = '#d9dbd0';
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;

  for (let t = y0; t <= y1 + 1e-9; t += 0.04) {
    s += `<line x1="${L}" x2="${W - R}" y1="${Y(t)}" y2="${Y(t)}" stroke="${rule}" stroke-width="1"/>`;
    s += `<text x="${L - 10}" y="${Y(t) + 4}" text-anchor="end" font-size="11" fill="${muted}">${t.toFixed(2)}</text>`;
  }
  xs.forEach((x, i) => {
    s += `<text x="${X(i)}" y="${H - B + 20}" text-anchor="middle" font-size="11" fill="${muted}">${i ? '+' + x : x}</text>`;
  });
  s += `<text x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="${muted}">Synthetic nodules added to 10k real nodules</text>`;

  series.forEach((se) => {
    const d = se.v.map((v, i) => `${i ? 'L' : 'M'}${X(i)},${Y(v)}`).join(' ');
    s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="2" stroke-linejoin="round"/>`;
    se.v.forEach((v, i) => {
      s += `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="${se.color}" stroke="#fdfcf8" stroke-width="2"/>`;
    });
    const last = se.v[se.v.length - 1];
    s += `<text x="${W - R + 12}" y="${Y(last) - 2}" font-size="12" font-weight="600" fill="${ink}">${se.name}</text>`;
    s += `<text x="${W - R + 12}" y="${Y(last) + 13}" font-size="11" fill="${muted}">${last.toFixed(3)}</text>`;
  });

  // Hover / focus columns showing exact values
  const half = (W - L - R) / (xs.length - 1) / 2;
  xs.forEach((x, i) => {
    const label = `${i ? '+' + x + ' synthetic' : 'Real data only'}: ` + series.map((se) => `${se.name} ${se.v[i].toFixed(4)}`).join(', ');
    s += `<g class="col" tabindex="0" aria-label="${label}">`;
    s += `<rect class="hit" x="${X(i) - half}" y="${T}" width="${half * 2}" height="${H - T - B}"/>`;
    s += `<line class="guide" x1="${X(i)}" x2="${X(i)}" y1="${T}" y2="${H - B}" stroke="${muted}" stroke-width="1" stroke-dasharray="3 3"/>`;
    if (i < xs.length - 1) {
      series.forEach((se) => {
        const tx = X(i), ty = Y(se.v[i]) - 10;
        s += `<g class="val"><rect x="${tx - 25}" y="${ty - 13}" width="50" height="18" rx="3" fill="${ink}"/>`;
        s += `<text x="${tx}" y="${ty}" text-anchor="middle" font-size="11" fill="#fff">${se.v[i].toFixed(4)}</text></g>`;
      });
    }
    s += `</g>`;
  });

  s += `</svg>`;
  el.innerHTML = s;
})();
