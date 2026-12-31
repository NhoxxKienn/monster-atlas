(() => {
  const { esc, catalogue, artworkPath } = Atlas;
  const thumbnail = (picture, alt = picture.title) =>
    `<img loading="lazy" src="${esc(picture.src)}" alt="${esc(alt)}">`;
  const plate = (m, big) => {
    const pictures = catalogue.picturesFor(m);
    if (!pictures.length) {
      const i = catalogue.monsters.indexOf(m);
      return `<div class="plate ${['', 'b', 'c'][i % 3]}"><svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${catalogue.emblems[m.kind]}</svg></div>`;
    }
    const [picture] = pictures;
    if (!big) {
      // tools/cards.mjs has already cropped it, following data/covers.js.
      const { title } = pictures[catalogue.covers[m.id]?.[0] ?? 0];
      return `<div class="plate"><img loading="lazy" src="${esc(artworkPath(m.id, 'card'))}" alt="${esc(title)}"></div>`;
    }
    // The size is known beforehand, so the text below does not jump when the picture arrives.
    const { w, h } = picture;
    const style = `width:min(${w}px,${((80 * w) / h).toFixed(2)}vh);aspect-ratio:${w}/${h}`;
    return `<div class="plate pic"><img src="${esc(picture.src)}" alt="${esc(picture.title)}" width="${w}" height="${h}" style="${style}"></div>`;
  };
  const credit = (a) =>
    `${esc(a.title)}. ${esc(a.credit)}.${!a.licence ? '' : a.licenceUrl ? ` <a href="${esc(a.licenceUrl)}">${esc(a.licence)}</a>.` : ` ${esc(a.licence)}.`}${a.url ? ` <a href="${esc(a.url)}">Source</a>` : ''}`;
  Object.assign(Atlas, { thumbnail, plate, credit });
})();
