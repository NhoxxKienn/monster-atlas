(() => {
  // The data files are infrastructure. The catalogue is the only domain object the app reads from.
  const catalogue = new Atlas.MonsterCatalogue({
    monsters: window.MONSTERS,
    art: window.ART || {},
    links: window.LINKS,
    kinds: window.KINDS,
    covers: window.COVER,
    emblems: window.EMBLEM,
  });
  Object.assign(Atlas, { catalogue });
})();
