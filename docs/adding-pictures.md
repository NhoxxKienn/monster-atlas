# Adding pictures to the atlas

This is the workflow used to find and add pictures for monsters with too few images. The important rule is that every image must have a source page, a named creator, and terms that permit reuse.

## 1. Find underrepresented monsters

Load the plain browser data files in a Node VM and count the entries in `ART`:

```sh
node <<'NODE'
const fs = require("node:fs");
const vm = require("node:vm");

const context = { console };
context.window = context;
vm.createContext(context);

for (const file of ["art", "monsters-1", "monsters-2"]) {
  vm.runInContext(
    fs.readFileSync(`data/${file}.js`, "utf8"),
    context,
    { filename: `data/${file}.js` },
  );
}

for (const monster of context.MONSTERS) {
  const pictures = context.ART[monster.id] ?? [];
  if (pictures.length <= 1) {
    console.log(`${monster.id}\t${pictures.length}\t${monster.name}`);
  }
}
NODE
```

Raise the threshold to `<= 2` for the next tier. Do not compare only file counts: open each entry and check that the pictures are distinct. A cropped variant of an existing illustration is not useful as another source image.

## 2. Find a candidate

Start with Wikimedia Commons categories and MediaSearch for the monster's accepted name, alternate spellings, and the broader creature type. Museums, libraries and archives are also useful when their object pages clearly state reuse terms.

Prefer, in order:

1. Period illustrations and historical artefacts connected to the tradition.
2. Modern drawings, photographs or sculptures with a clear Creative Commons, public-domain or other reusable licence.
3. Photos of modern cultural objects when they show how the tradition is represented today.

Avoid search thumbnails, screenshots from commercial sites, unattributed reposts, AI images from an unknown source, and artwork whose creator or licence cannot be established.

## 3. Verify the source and rights

Open the file's own source page, not just a search result or a copy embedded in an article. Record:

- the exact file title and source URL;
- the creator or uploader;
- the date, where available;
- the licence and licence URL;
- any note restricting the public-domain claim to one country;
- whether the pictured artwork or sculpture has separate rights.

Check the source page for deletion discussions, disputed authorship, or a missing-copyright-notice claim that has not been supported. If reuse rights are uncertain, do not add the file.

A source image and a copyright licence are not the same thing: a freely licensed photograph of a modern sculpture does not necessarily make the sculpture itself freely reusable. Add a note to the README's country- or artwork-specific restrictions when needed.

## 4. Download the original

Download from the source repository rather than from a thumbnail. For a Wikimedia Commons file, the stable file redirect can be used:

```sh
curl --location --fail \
  'https://commons.wikimedia.org/wiki/Special:Redirect/file/Example_file.jpg' \
  --output /tmp/example-file
```

When a network or DNS restriction blocks that host, use a source mirror only if it serves the same binary and the original source page has still been reviewed. Do not replace the source metadata with the mirror URL.

Inspect the download before keeping it:

```sh
file /tmp/example-file
```

Confirm that the image opens and that it actually depicts the intended monster.

## 5. Prepare the project file

The repository stores gallery images as JPEGs. Resize large images so the longest edge is no more than 900 pixels, preserve the original aspect ratio, and save a reasonable-quality JPEG in `images/<monster-id>/`.

Name JPEGs by their position in the monster's `data/art.js` list, starting at `01.jpg`. For example, `ART.hydra[0]` uses `images/hydra/01.jpg` and `ART.hydra[1]` uses `images/hydra/02.jpg`. Do not put a filename in the metadata.

Insert new artwork before pictures credited "Made with AI". To insert at position 2 in a list of three, move `03.jpg` to `04.jpg` first, then `02.jpg` to `03.jpg`, and save the new picture as `02.jpg`. For swaps, use a temporary filename to avoid overwriting either picture. Move the metadata with its picture. Direct image links follow the position, not the artwork.

Cover indices in `data/covers.js` start at **zero**. If a cover picture moves from `02.jpg` to `03.jpg`, change its index from `1` to `2`. A four-value cover is a crop of the numbered picture. A one-value cover uses a separate `cover.jpg` in the same folder; never include that crop in the numbered sequence. Then run `npm run cards`, which makes the small `card.jpg` that the site shows.

Do not overwrite an existing image. Keep the original source untouched in a temporary location while checking the result. Record the final JPEG width and height exactly; `npm run validate` compares them with the metadata.

Images released under CC BY-SA remain under that licence after resizing or conversion. The resized copy should therefore be described accurately as a changed version in the pull request.

## 6. Add metadata

Add an entry to the monster's list in `data/art.js`:

```js
{
  "w": 600,
  "h": 900,
  "title": "Descriptive image title",
  "credit": "Creator name, date",
  "licence": "CC BY-SA 4.0",
  "licenceUrl": "https://creativecommons.org/licenses/by-sa/4.0",
  "url": "https://commons.wikimedia.org/wiki/File:Example_file.jpg"
}
```

The metadata is part of the attribution shown by the site. Do not omit the creator, source URL or licence for a reused image.

## 7. Validate and review

Run the complete check:

```sh
CHROME_PATH=/usr/bin/google-chrome npm run check
```

Without an installed system Chrome, use:

```sh
npm ci
npx playwright install chromium
npm run cards
npm run version
npm run check
```

Then review the diff:

- `npm run validate` recognizes every file and its dimensions.
- The smoke test opens the gallery without failed requests.
- Every numbered JPEG matches its list entry and credit. Validation flags missing or extra files, but cannot detect swapped images of the same dimensions.
- No metadata field points to a mirror instead of the original source page.
- The image count for each intended monster increased.
- The licence terms and attribution are visible and complete.

## 8. Prepare the pull request

Group related image additions in one branch. In the pull request, name the monsters, summarize the image sources and licences, mention any pictures intentionally left unchanged, and list the checks that passed.

Do not invent certainty when a candidate has questionable rights. A monster keeping one image is better than an attractive but unlicensed addition.
