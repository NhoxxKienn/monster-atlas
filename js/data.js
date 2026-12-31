(() => {
  // Resolve positions before filtering or interleaving the gallery.
  const art = {};
  for (const [id, pictures] of Object.entries(window.ART || {})) {
    art[id] = pictures.map((picture, index) => ({ ...picture, src: Atlas.artworkPath(id, index) }));
  }
  const catalogue = new Atlas.MonsterCatalogue({
    monsters: window.MONSTERS,
    art,
    links: window.LINKS,
    related: window.RELATED,
    kinds: window.KINDS,
    covers: window.COVER,
    emblems: window.EMBLEM,
  });
  Object.assign(Atlas, { catalogue });
})();
