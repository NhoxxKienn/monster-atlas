# Agent guide

This is a static site: there is no build step, and `index.html` must work from disk as well as GitHub Pages. Scripts are plain scripts sharing `Atlas`; their order in `index.html` matters. See `README.md` for the layout.

This repository is the only original of the site. The private copy on claude.ai is generated from it by `tools/private-site.mjs`; never edit that copy or copy its files back here.

## Artwork

- Follow `.github/copilot-instructions.md` for artwork selection, rights checks, metadata, network requests and PR attribution. `docs/adding-pictures.md` has the detailed workflow; where it differs, follow the stricter agent instructions.
- Artwork metadata is grouped by monster in `data/art.js`; entries do not contain filenames. `ART.hydra[0]` resolves to `images/hydra/01.jpg` through `js/artwork-path.js`.
- When inserting or reordering artwork, renumber affected JPEGs without overwriting them and keep metadata paired with the right image. Update zero-based cover indices in `data/covers.js`; a separate `cover.jpg` is not part of the sequence.
- Cards show `images/<id>/card.jpg`, never a full picture. After changing a picture, its order or `data/covers.js`, run `npm run cards`; never edit `card.jpg` by hand.
- `js/data.js` resolves paths before filtering or interleaving gallery pictures. Do not derive a path from a gallery or viewer position. `tools/validate.mjs` uses the same path helper.

## Checks

Run `npm ci` once, then `npm run cards` (after artwork changes), `npm run version` and `npm run check` before finishing. The first updates the `?v=` numbers in `index.html`, which stop browsers from mixing old and new files. Set `CHROME_PATH` to an installed Chrome if Playwright's Chromium is unavailable. For artwork changes, also inspect the picture and the monster's page using `npm run serve`.
