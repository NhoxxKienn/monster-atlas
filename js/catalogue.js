(() => {
  const { $, esc, fold, many, M, KINDS, LINKS, REGIONS, pics, searchText, src, plate, credit } = Atlas;
  const card = (m, t) =>
    `<a class="card" href="#${esc(m.id)}">${plate(m)}<h3>${esc(m.name)}</h3><p>${esc(typeof t === 'string' ? t : $('sort').value === 'old' ? m.source : m.culture)}</p></a>`;
  let region = '';
  $('n').textContent = M.length;
  $('kind').innerHTML =
    '<option value="">All types</option>' +
    Object.entries(KINDS)
      .map(([k, v]) => `<option value="${k}">${v}</option>`)
      .join('');
  $('regions').innerHTML = ['', ...REGIONS]
    .map(
      (r) =>
        `<button type="button" data-r="${esc(r)}">${esc(r || 'All regions')}<span>${r ? M.filter((m) => m.region === r).length : M.length}</span></button>`,
    )
    .join('');
  function draw() {
    const words = fold($('q').value).split(/\s+/).filter(Boolean),
      k = $('kind').value;
    const L = M.filter(
      (m) =>
        (!region || m.region === region) &&
        (!k || m.kind === k) &&
        words.every((w) => (' ' + searchText.get(m)).includes(w.length < 4 ? ' ' + w : w)),
    );
    const c = new Intl.Collator('en');
    if ($('sort').value === 'name') L.sort((a, b) => c.compare(a.name, b.name));
    if ($('sort').value === 'old') L.sort((a, b) => (a.age ?? 9999) - (b.age ?? 9999));
    if (words.length) {
      const q = words.join(' ');
      L.sort((a, b) => fold(b.name).includes(q) - fold(a.name).includes(q));
    }
    $('grid').innerHTML = L.map(card).join('');
    $('count').textContent = L.length === 1 ? '1 monster' : L.length + ' monsters';
    $('none').hidden = !!L.length;
    for (const b of $('regions').children) b.setAttribute('aria-pressed', b.dataset.r === region);
  }
  function show(m) {
    const P = pics(m),
      a = P[0],
      i = M.indexOf(m),
      p = M[(i + M.length - 1) % M.length],
      n = M[(i + 1) % M.length];
    const kin = M.filter((x) => x !== m && x.region === m.region)
      .sort((x, y) => (y.kind === m.kind) - (x.kind === m.kind))
      .slice(0, 4);
    const row = (t, d) => `<div><dt>${t}</dt><dd>${esc(d)}</dd></div>`;
    $('one').innerHTML =
      `<a class="back" href="#catalogue">Back to the catalogue</a><div class="sheet"><div class="art"><h2>${esc(m.name)} in art: ${many(P.length)}</h2><figure>${a ? `<button class="zoom" type="button" data-p="0" aria-label="Enlarge: ${esc(a.title)}">${plate(m, 1)}</button><figcaption>${credit(a)}</figcaption>` : plate(m, 1) + `<figcaption>Emblem for ${KINDS[m.kind].toLowerCase()}. No picture of this one yet.</figcaption>`}</figure>${
        P[1]
          ? `<div class="more">${P.slice(1)
              .map(
                (x, j) =>
                  `<button class="zoom" type="button" data-p="${j + 1}" aria-label="Enlarge: ${esc(x.title)}"><img loading="lazy" ${src(x.file)} alt=""></button>`,
              )
              .join('')}</div>`
          : ''
      }</div>
 <div><h1 tabindex="-1">${esc(m.name)}</h1><p class="aka">${esc(m.aka)}</p><p class="lead">${esc(m.short)}</p><section class="tale"><h2>${esc(m.title)}</h2>${m.story.map((x) => `<p>${esc(x)}</p>`).join('')}</section>
 <dl>${row('Origin', m.culture + ', ' + m.region)}${row('Early source', m.source)}${row('Appearance', m.look)}${row('Weakness', m.defence)}${row('In art', m.art)}${row('Type', KINDS[m.kind])}${LINKS[m.id] ? `<div><dt>Read more</dt><dd>${LINKS[m.id].map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('<br>')}</dd></div>` : ''}</dl></div></div>
 <div class="step"><a href="#${p.id}">Previous: ${esc(p.name)}</a><a href="#${n.id}">Next: ${esc(n.name)}</a></div>
 <h2>More from ${esc(m.region)}</h2><div class="grid">${kin.map(card).join('')}</div>`;
    $('one').querySelector('.sheet').onclick = (e) => {
      const b = e.target.closest('.zoom');
      if (b)
        Atlas.look(
          P.map((x) => [m, x]),
          +b.dataset.p,
        );
    };
  }
  $('regions').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) {
      region = b.dataset.r;
      draw();
    }
  };
  $('q').oninput = $('kind').onchange = $('sort').onchange = draw;
  document.querySelector('.find').onsubmit = (e) => {
    e.preventDefault();
    draw();
    $('cat').scrollIntoView();
  };
  $('clear').onclick = () => {
    $('q').value = '';
    $('kind').value = '';
    region = '';
    draw();
  };
  Object.assign(Atlas, { card, draw, show });
})();
