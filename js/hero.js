(() => {
  const { $ } = Atlas;
  // The Hydra: each neck is a tapering ribbon along a curve, with scales cut into it.
  const necks = [
    [330, 470, 150, 470, 30, 330, 96, 250, 150],
    [350, 450, 190, 400, 90, 250, 150, 150, 165],
    [370, 440, 250, 350, 130, 160, 238, 82, 195],
    [390, 430, 330, 320, 250, 130, 340, 52, -120],
    [410, 430, 420, 300, 350, 170, 420, 100, -60],
    [430, 430, 500, 330, 430, 120, 520, 60, -25],
    [450, 440, 540, 360, 510, 200, 600, 150, -10],
    [460, 450, 600, 420, 560, 290, 640, 250, 5],
    [470, 470, 600, 500, 590, 400, 655, 350, 15],
  ];
  const ribbon = ([x0, y0, x1, y1, x2, y2, x3, y3], w0, w1) => {
    const A = [],
      B = [];
    let mid = '';
    for (let i = 0; i <= 30; i++) {
      const t = i / 30,
        u = 1 - t,
        f = (a, b, c, d) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d,
        g = (a, b, c, d) => u * u * (b - a) + 2 * u * t * (c - b) + t * t * (d - c);
      const x = f(x0, x1, x2, x3),
        y = f(y0, y1, y2, y3),
        dx = g(x0, x1, x2, x3),
        dy = g(y0, y1, y2, y3),
        l = Math.hypot(dx, dy) || 1,
        w = w0 + (w1 - w0) * t;
      A.push([x - (dy / l) * w, y + (dx / l) * w]);
      B.unshift([x + (dy / l) * w, y - (dx / l) * w]);
      mid += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return `<path d="M${A.concat(B)
      .map((p) => p.map((v) => v.toFixed(1)).join(' '))
      .join(
        'L',
      )}Z" fill="#1b1310" stroke="#e27a45" stroke-width="2.5"/><path d="${mid}" fill="none" stroke="#e27a45" stroke-width="5" stroke-dasharray="2 9"/>`;
  };
  const head = ([, , , , , , x, y, a]) =>
    `<g transform="translate(${x} ${y}) rotate(${a}) scale(1.15 ${Math.abs(a) > 90 ? -1.15 : 1.15})"><path d="M30 2L56 0M56 0L64 -5M56 0L64 5" stroke="#96202f" stroke-width="3" fill="none"/><path d="M-12 -11C-4 -26 14 -24 24 -18L48 -10 46 -5 24 -2 44 7 40 12C22 20 0 20 -12 11Z" fill="#1b1310" stroke="#e27a45" stroke-width="2"/><path d="M-6 -17L-14 -32 4 -22ZM2 15L-4 30 12 17Z" fill="#96202f"/><circle cx="12" cy="-11" r="4.6" fill="#f7ece4"/><circle cx="13" cy="-11" r="2" fill="#1b1310"/><path d="M28 -4L31 2 34 -5M32 3L35 -2 38 5" fill="#f7ece4"/></g>`;
  $('beast').innerHTML =
    ribbon([728, 440, 590, 380, 550, 560, 390, 500], 10, 58) +
    [3, 2, 4, 1, 5, 0, 6, 8, 7].map((i) => ribbon(necks[i], 25, 11)).join('') +
    necks.map(head).join('') +
    `<path d="M250 522C250 440 330 408 400 412S560 440 560 522Z" fill="#1b1310"/><g fill="none" stroke="#e27a45" stroke-width="2.5">${[0, 1, 2].map((r) => Array.from({ length: 8 - r }, (_, i) => `<path d="M${290 + i * 30 + r * 15} ${505 - r * 26}a15 15 0 0 1 30 0"/>`).join('')).join('')}</g>`;
})();
