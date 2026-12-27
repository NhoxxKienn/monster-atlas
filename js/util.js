(() => {
  window.Atlas = {
    $: (i) => document.getElementById(i),
    esc: (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
    fold: (s) =>
      s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/gi, 'd')
        .toLowerCase(),
    many: (n) => (n === 1 ? '1 picture' : n + ' pictures'),
  };
})();
