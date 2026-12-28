(() => {
  const { esc, catalogue } = Atlas;
  // Some pictures share a file, "k/3.js#0" is the first in k/3.js. They load when they come near the screen.
  const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    PACK = (window.PACK = {}),
    packs = {};
  const src = (f) => (f.startsWith('k/') ? `src="${BLANK}" data-k="${esc(f)}"` : `src="${esc(f)}"`);
  const unpack = (f) => {
    const [k, i] = f.split('#');
    return (packs[k] ??= new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = k;
      s.onload = () => ok(PACK[k]);
      s.onerror = () => {
        delete packs[k];
        no();
      };
      document.head.append(s);
    })).then((L) => 'data:image/jpeg;base64,' + L[i]);
  };
  const near = new IntersectionObserver(
    (L) => {
      for (const { isIntersecting: on, target: t } of L)
        if (on) {
          near.unobserve(t);
          unpack(t.dataset.k).then(
            (u) => (t.src = u),
            () => {},
          );
        }
    },
    { rootMargin: '600px' },
  );
  new MutationObserver(() => {
    for (const t of document.querySelectorAll('img[data-k]:not([data-s])')) {
      t.dataset.s = 1;
      near.observe(t);
    }
  }).observe(document.body, { childList: true, subtree: true });
  const plate = (m, big) => {
    const P = catalogue.picturesFor(m),
      c = (!big && catalogue.covers[m.id]) || [0],
      a = P[c[0]],
      i = catalogue.monsters.indexOf(m),
      cut = !big && catalogue.covers[m.id] && c.length < 2;
    return a
      ? `<div class="plate ${big ? 'pic' : ''}"><img ${big ? '' : 'loading="lazy"'} ${src(cut ? `images/${m.id}/cover.jpg` : a.file)} alt="${esc(a.title)}"${c[1] ? ` class="crop" style="width:${c[1]}%;left:${c[2]}%;top:${c[3]}%"` : !big && !cut && a.focus ? ` style="object-position:${esc(a.focus)}"` : ''}></div>`
      : `<div class="plate ${['', 'b', 'c'][i % 3]}"><svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${catalogue.emblems[m.kind]}</svg></div>`;
  };
  const credit = (a) =>
    `${esc(a.title)}. ${esc(a.credit)}.${!a.licence ? '' : a.licenceUrl ? ` <a href="${esc(a.licenceUrl)}">${esc(a.licence)}</a>.` : ` ${esc(a.licence)}.`}${a.url ? ` <a href="${esc(a.url)}">Source</a>` : ''}`;
  Object.assign(Atlas, { BLANK, src, unpack, plate, credit });
})();
