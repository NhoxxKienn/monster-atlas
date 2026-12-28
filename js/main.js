(() => {
  const { $, catalogue, show, hang, draw } = Atlas;
  let at = 0,
    was = false;
  function route(first) {
    const h = location.hash.slice(1),
      m = catalogue.find(h),
      g = h === 'gallery';
    if ((m || g) && !was) at = scrollY;
    if ($('view').open) $('view').close();
    $('hero').hidden = $('list').hidden = !!m || g;
    $('one').hidden = !m;
    $('gal').hidden = !g;
    document.title = (m ? m.name + ' – ' : g ? 'Gallery – ' : '') + 'Atlas of mythological monsters';
    if (m) {
      show(m);
      scrollTo(0, 0);
      if (first !== true) $('one').querySelector('h1').focus({ preventScroll: true });
    } else if (g) {
      if (!$('wall').firstChild) hang();
      scrollTo(0, 0);
      if (first !== true) $('gal').querySelector('h1').focus({ preventScroll: true });
    } else if (h === 'catalogue') was && at ? scrollTo(0, at) : $('cat').scrollIntoView();
    else if (h === 'about') $('info').scrollIntoView();
    else if (first !== true) scrollTo(0, was && !h ? at : 0);
    was = !!m || g;
  }
  $('any').onclick = () => {
    const m = catalogue.randomOtherThan(location.hash.slice(1));
    location.hash = m.id;
  };
  addEventListener('hashchange', route);
  draw();
  route(true);
})();
