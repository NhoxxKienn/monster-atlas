(() => {
  // The data files set window.MONSTERS, ART, LINKS, KINDS and COVER. This module is the one place the app reads them.
  const { fold } = Atlas;
  const M = window.MONSTERS;
  const ART = window.ART || {};
  Object.assign(Atlas, {
    M,
    KINDS: window.KINDS,
    COVER: window.COVER,
    LINKS: window.LINKS,
    EMBLEM: window.EMBLEM,
    REGIONS: [...new Set(M.map((m) => m.region))],
    pics: (m) => ART[m.id] || [],
    searchText: new Map(
      M.map((m) => [
        m,
        fold(
          [m.name, m.aka, m.region, m.culture, window.KINDS[m.kind], m.look, m.short, m.title, ...m.story].join(' '),
        ),
      ]),
    ),
  });
})();
