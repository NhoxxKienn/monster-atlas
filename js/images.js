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
    const cover = big ? undefined : catalogue.covers[m.id];
    const [index = 0, width, left, top] = cover ?? [];
    const picture = pictures[index];
    const prepared = cover?.length === 1;
    const src = prepared ? artworkPath(m.id, 'cover') : picture.src;
    let style = '';
    // The size is known beforehand, so the text below does not jump when the picture arrives.
    if (big) {
      const { w, h } = picture;
      style = ` width="${w}" height="${h}" style="width:min(${w}px,${((80 * w) / h).toFixed(2)}vh);aspect-ratio:${w}/${h}"`;
    } else if (width) style = ` class="crop" style="width:${width}%;left:${left}%;top:${top}%"`;
    else if (!prepared && picture.focus) style = ` style="object-position:${esc(picture.focus)}"`;
    return `<div class="plate ${big ? 'pic' : ''}"><img ${big ? '' : 'loading="lazy"'} src="${esc(src)}" alt="${esc(picture.title)}"${style}></div>`;
  };
  const credit = (a) =>
    `${esc(a.title)}. ${esc(a.credit)}.${!a.licence ? '' : a.licenceUrl ? ` <a href="${esc(a.licenceUrl)}">${esc(a.licence)}</a>.` : ` ${esc(a.licence)}.`}${a.url ? ` <a href="${esc(a.url)}">Source</a>` : ''}`;
  Object.assign(Atlas, { thumbnail, plate, credit });
})();
