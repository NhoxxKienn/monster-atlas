(() => {
  const { $, esc, credit } = Atlas;
  // The viewer
  let set = [],
    now = 0;
  function look(L, i) {
    set = L;
    turn(i);
    if ($('view').open) return;
    $('view').showModal();
    // An extra step in the history, so that the phone's back button closes the picture and not the page.
    history.pushState({ viewer: true }, '');
  }
  function turn(i) {
    now = (i + set.length) % set.length;
    const [m, x] = set[now];
    $('vi').src = x.src;
    $('vi').alt = x.title;
    $('vn').textContent = `${now + 1} of ${set.length}`;
    $('vt').innerHTML = `<a href="#${m.id}">${esc(m.name)}</a><br>${credit(x)}`;
    $('vp').hidden = $('vx').hidden = set.length < 2;
  }
  $('vp').onclick = () => turn(now - 1);
  $('vx').onclick = () => turn(now + 1);
  $('vc').onclick = () => $('view').close();
  $('view').onkeydown = (e) => {
    if (e.key === 'ArrowLeft') turn(now - 1);
    if (e.key === 'ArrowRight') turn(now + 1);
  };
  $('view').onclose = () => {
    if (history.state?.viewer) history.back();
  };
  // The forward button or a reload can bring back a viewer step without its picture. Make it an ordinary step.
  const settle = () => {
    if ($('view').open) {
      if (!history.state?.viewer) $('view').close();
    } else if (history.state?.viewer) history.replaceState(null, '');
  };
  addEventListener('popstate', settle);
  settle();
  $('vt').onclick = (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (a.hash === location.hash) $('view').close();
    // The monster takes the viewer's place in the history; the route closes the viewer.
    else location.replace(a.hash);
  };
  Atlas.look = look;
})();
