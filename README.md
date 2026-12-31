# Atlas of monsters

An illustrated atlas of 167 mythological monsters from around the world, with their origins, stories and pictures.

Live at https://nhoxxkienn.github.io/monster-atlas/

It is a plain website without a build step: open `index.html` in a browser. It is published as it is on GitHub Pages (the `.nojekyll` file turns off Jekyll).

## Where things are

| Path | What |
| --- | --- |
| `index.html` | The page |
| `css/styles.css` | All styles (`fonts/fonts.css` has the fonts) |
| `data/monsters-1.js`, `data/monsters-2.js` | The texts about the monsters |
| `data/links.js` | The "Read more" links |
| `data/related.js` | The "Related monsters": pairs with a reason, shown on both pages. `kin` is the same story, family or origin, `alike` a resemblance or a suspected link |
| `data/art.js` | The list of pictures, with artist, licence and source |
| `data/covers.js`, `data/kinds.js`, `data/emblems.js` | Card covers, the types of monster, and the emblems shown when there is no picture |
| `images/<monster-id>/` | Pictures numbered `01.jpg`, `02.jpg`, etc. in `data/art.js` list order; `card.jpg` is the small picture on the card, made by `npm run cards`; `cover.jpg` is a separate prepared crop that some cards are made from |
| `js/artwork-path.js` | Shared naming rule for the site and validator |
| `js/util.js`, `js/domain.js` | Small helpers, and the catalogue domain model |
| `js/data.js` | The adapter from the data files to the catalogue |
| `js/images.js` | Picture loading, cards' pictures and credits |
| `tools/cards.mjs`, `tools/cards.json` | Makes the card pictures, and remembers what each was made from |
| `js/catalogue.js` | Search, filters, the list and the page of one monster |
| `js/gallery.js`, `js/viewer.js` | The gallery and the picture viewer |
| `js/hero.js` | The Hydra drawing on the home page |
| `js/main.js` | Routing by the `#` in the address, and start-up |

The scripts are plain scripts, not ES modules, so the site still works when `index.html` is opened from disk. They share one `Atlas` object, and the order of the `<script>` tags in `index.html` matters. UI scripts use the `MonsterCatalogue` domain model rather than reading the raw data files.

Artwork entries do not store filenames. For example, `ART.cherufe[1]` uses `images/cherufe/02.jpg`. When inserting or reordering pictures, [renumber the JPEGs and update cover indices](docs/adding-pictures.md#5-prepare-the-project-file) so each picture keeps its credit.

See [Adding pictures to the atlas](docs/adding-pictures.md) for the image research, licensing, download, conversion, metadata and review workflow.

## Where to change things

This repository is the only original. Texts, pictures, credits and code are changed here. The private page on claude.ai is made from it with `npm run private-site`, and is never edited itself.

## Checks

You need Node 20 or later. Run `npm ci` once, and `npx playwright install chromium` unless you set `CHROME_PATH` to an installed Chrome.

| Command | What |
| --- | --- |
| `npm run format` / `npm run format:check` | Format, or check the format of, the code and CSS with Prettier. The data files in `data/` are left alone |
| `npm run cards` | Makes the small card pictures again where the picture or its crop in `data/covers.js` changed. Run it after changing either |
| `npm run version` | Updates the `?v=` numbers in `index.html`. Run it after changing anything in `js/`, `css/`, `data/` or `fonts/fonts.css`, so that browsers do not mix old and new files |
| `npm run validate` | Checks the data: unique ids, fields, types, that every picture exists and has the size given in `data/art.js`, covers, links, and pictures that nothing uses |
| `npm run test:smoke` | Opens the site in a browser and tries search, filters, sorting, a monster page, the viewer, the gallery and the random button |
| `npm run check` | All three |
| `npm run private-site -- FOLDER` | Makes the copy for the private page on claude.ai |
| `npm run serve` | Serves the site at http://127.0.0.1:8000/ |

The same checks run on every pull request (`.github/workflows/ci.yml`).

## Licence

| What | Licence |
| --- | --- |
| Code | [MIT](LICENSE) |
| Texts about the monsters | [CC BY-SA 4.0](LICENSE-TEXTS.txt): reuse them if you name "Atlas of monsters", link here and share changes under the same licence |
| Pictures of artworks | Each has its own licence, not the two above. It is shown under the picture on the site, and listed in `data/art.js` with the artist and the source |
| Pictures marked "Made with AI" | [CC0](https://creativecommons.org/publicdomain/zero/1.0/), as far as there are any rights in them |
| Fonts | SIL Open Font License, in `fonts/` |

Many pictures were resized, and the card pictures are crops. Changed copies of CC BY-SA pictures stay under the licence of the original.

Some pictures may not be free to reuse in every country. Check these before you use them:

| Picture | Why |
| --- | --- |
| Lions standing like people under a row of mountains and trees, from a seal at Susa, Iran | Free in the US, not or not clearly in Europe: Legrain died in 1963 |
| Three big cats kneeling in boats, from a seal at Susa, Iran | Free in the US, not or not clearly in Europe: Legrain died in 1963 |
| The Storm God helps Inaras against the great serpent, drawn from a relief at Malatya | Free in the US, not or not clearly in Europe: Garstang died in 1956, so free in Europe from 1 January 2027 |
| Qungiaruvlik, another Inuit child-stealing spirit, puts a child into her amauti | Free in the US, not or not clearly in Europe: published 1929, the artist's death year is unknown |
| A Sasabonsam stands before the hunter | Free in the US, not or not clearly in Europe: published 1930, artist unknown |
| The Roc | Free in the US, not or not clearly in Europe: Detmold died in 1957 |
| Baba Yaga, from an ABC book | Free in the US, not or not clearly in Europe: Benois died in 1960 |
| Leshy | Free in the US, not or not clearly in Europe: Yizhakevych died in 1962 |
| The monster as Arthur Grant described it | Free in the US, not or not clearly in Europe: newspaper sketch of 1934 by an unknown artist |
| The Sorcerer, after the sketch by Henri Breuil | After a drawing by Henri Breuil, who died in 1961 |
| The Sorcerer, close up | After a drawing by Henri Breuil, who died in 1961 |
| Rusalka | Free in Europe, not clearly in the US: published in 1934 |
| Vodyanoy | Free in Europe, not clearly in the US: published in 1934 |
| Statue of the Tarasque at Tarascon | Photo is free, but it shows a modern sculpture in France |
| The Tarasque float, used in the town's festival | Photo is free, but it shows a modern festival figure in France |
| The Piasa repainted on the cliff at Alton, Illinois | Photo is free, but it shows a modern mural in the US |
| Mami Wata in a boat | Photo is free, but it shows an undated, probably modern carving in a museum |
| C-shaped jade dragon, one of the oldest known | GFDL only, which asks for the whole licence text beside the picture |
| Foxes at play, painting in Độc Lôi Temple | The uploader took the photo from someone else's post |

If you think a picture should not be here, please open an issue.
