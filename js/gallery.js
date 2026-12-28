(() => {
  const { $, esc, catalogue, many, src, card } = Atlas;
  // The gallery: one picture of every monster comes first, then the second of each, and so on.
  let wall = [];
  function hang() {
    const g = $('gregion').value,
      k = $('gkind').value,
      L = catalogue.search({ region: g, kind: k });
    wall = [];
    $('wall').classList.toggle('covers', !$('gshow').value);
    if (!$('gshow').value) {
      $('wall').innerHTML = L.map((m) => card(m, many(catalogue.picturesFor(m).length))).join('');
      $('gcount').textContent = L.length + (L.length === 1 ? ' monster' : ' monsters');
      $('gnone').hidden = !!L.length;
      return;
    }
    wall = catalogue.pictureWall({ region: g, kind: k });
    $('wall').innerHTML = wall
      .map(
        ([m, x], j) =>
          `<button class="zoom" type="button" data-p="${j}" style="--r:${(x.w / x.h).toFixed(3)}"><img loading="lazy" ${src(x.file)} alt="${esc(x.title)}"><span>${esc(m.name)}</span></button>`,
      )
      .join('');
    $('gcount').textContent = wall.length === 1 ? '1 picture' : wall.length + ' pictures';
    $('gnone').hidden = !!wall.length;
  }
  $('gregion').innerHTML =
    '<option value="">All regions</option>' + catalogue.regions.map((r) => `<option>${esc(r)}</option>`).join('');
  $('gkind').innerHTML = $('kind').innerHTML;
  $('gshow').onchange = $('gregion').onchange = $('gkind').onchange = hang;
  $('wall').onclick = (e) => {
    const b = e.target.closest('.zoom');
    if (b) Atlas.look(wall, +b.dataset.p);
  };
  Atlas.hang = hang;
})();
