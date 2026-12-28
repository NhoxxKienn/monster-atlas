(() => {
  const { $, esc, M, pics, BLANK, unpack, credit } = Atlas;
  // The viewer
  let set = [],
    now = 0;
  function look(L, i) {
    set = L;
    turn(i);
    if (!$('view').open) $('view').showModal();
  }
  function turn(i) {
    now = (i + set.length) % set.length;
    const [m, x] = set[now];
    if (x.file.startsWith('k/')) {
      $('vi').src = BLANK;
      unpack(x.file).then(
        (u) => {
          if (set[now][1] === x) $('vi').src = u;
        },
        () => {},
      );
    } else $('vi').src = x.file;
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
  $('vt').onclick = (e) => {
    if (e.target.matches('a[href^="#"]')) $('view').close();
  };
  Atlas.look = look;
})();
