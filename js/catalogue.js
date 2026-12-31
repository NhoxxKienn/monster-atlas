(() => {
  const { $, esc, many, catalogue, thumbnail, plate, credit } = Atlas;
  const card = (m, t) =>
    `<a class="card" href="#${esc(m.id)}">${plate(m)}<h3>${esc(m.name)}</h3><p>${esc(typeof t === 'string' ? t : $('sort').value === 'old' ? m.source : m.culture)}</p></a>`;
  const relative = ({ monster: m, type, why }) =>
    `<a class="card" href="#${esc(m.id)}">${plate(m)}<h3>${esc(m.name)}</h3><p>${esc(m.culture)}</p><p class="why"><b>${type === 'kin' ? 'Kin' : 'Lookalike'}</b> ${esc(why)}</p></a>`;
  let region = '';
  $('n').textContent = catalogue.monsters.length;
  $('kind').innerHTML =
    '<option value="">All types</option>' +
    Object.entries(catalogue.kinds)
      .map(([k, v]) => `<option value="${k}">${v}</option>`)
      .join('');
  $('regions').innerHTML = ['', ...catalogue.regions]
    .map(
      (r) =>
        `<button type="button" data-r="${esc(r)}">${esc(r || 'All regions')}<span>${catalogue.countInRegion(r)}</span></button>`,
    )
    .join('');
  function draw() {
    const L = catalogue.search({
      query: $('q').value,
      region,
      kind: $('kind').value,
      order: $('sort').value,
    });
    $('grid').innerHTML = L.map(card).join('');
    $('count').textContent = L.length === 1 ? '1 monster' : L.length + ' monsters';
    $('none').hidden = !!L.length;
    for (const b of $('regions').children) b.setAttribute('aria-pressed', b.dataset.r === region);
  }
  function show(m) {
    const P = catalogue.picturesFor(m),
      a = P[0],
      { previous: p, next: n } = catalogue.neighboursOf(m),
      related = catalogue.relatedTo(m),
      nearby = catalogue.sameRegionAs(m, { except: related.map((r) => r.monster) }),
      links = catalogue.linksFor(m);
    const row = (t, d) => `<div><dt>${t}</dt><dd>${esc(d)}</dd></div>`;
    $('one').innerHTML =
      `<a class="back" href="#catalogue">Back to the catalogue</a><div class="sheet"><div class="art"><h2>${esc(m.name)} in art: ${many(P.length)}</h2><figure>${a ? `<button class="zoom" type="button" data-p="0" aria-label="Enlarge: ${esc(a.title)}">${plate(m, 1)}</button><figcaption>${credit(a)}</figcaption>` : plate(m, 1) + `<figcaption>Emblem for ${catalogue.kinds[m.kind].toLowerCase()}. No picture of this one yet.</figcaption>`}</figure>${
        P[1]
          ? `<div class="more">${P.slice(1)
              .map(
                (x, j) =>
                  `<button class="zoom" type="button" data-p="${j + 1}" aria-label="Enlarge: ${esc(x.title)}">${thumbnail(x, '')}</button>`,
              )
              .join('')}</div>`
          : ''
      }</div>
 <div><h1 tabindex="-1">${esc(m.name)}</h1><p class="aka">${esc(m.aka)}</p><p class="lead">${esc(m.short)}</p><section class="tale"><h2>${esc(m.title)}</h2>${m.story.map((x) => `<p>${esc(x)}</p>`).join('')}</section>
 <dl>${row('Origin', m.culture + ', ' + m.region)}${row('Early source', m.source)}${row('Appearance', m.look)}${row('Weakness', m.defence)}${row('In art', m.art)}${row('Type', catalogue.kinds[m.kind])}${links.length ? `<div><dt>Read more</dt><dd>${links.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('<br>')}</dd></div>` : ''}</dl></div></div>
 ${related.length ? `<section class="related"><h2>Related monsters</h2><p>Kin share a story, a family or an origin. Lookalikes only resemble each other, or a link is suspected.</p><div class="grid">${related.map(relative).join('')}</div></section>` : ''}
 <div class="step"><a href="#${p.id}">Previous: ${esc(p.name)}</a><a href="#${n.id}">Next: ${esc(n.name)}</a></div>
 ${nearby.length ? `<h2>More from ${esc(m.region)}</h2><div class="grid">${nearby.map(card).join('')}</div>` : ''}`;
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
    // Puts away the keyboard on phones, which would cover the results.
    $('q').blur();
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
