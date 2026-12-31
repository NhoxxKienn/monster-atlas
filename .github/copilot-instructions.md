# Atlas of monsters: instructions for agents

This is a static website without a build step. `README.md` explains where things are. Run `npm ci` once, then `npm run check` before you finish.

## Adding a picture

Choose monsters with few entries in `data/art.js` first. Open the monster's entry in `data/monsters-1.js` or `data/monsters-2.js` and read what it looks like.

1. **Find an artwork that shows the monster itself**, not a place, an object or a relative of it. Prefer old paintings, prints, manuscripts, vases and carvings. Do not use fan art, AI pictures, or work by living artists. Check that the artwork is not already in `data/art.js`.
2. **Check the rights on the page of the picture**, not in the search results. Use it only if one of these is true:
   - It is marked public domain or CC0, and the artist died more than 70 years ago. If the artist is unknown, it must be from before 1900.
   - It is a photo under CC BY or CC BY-SA, and the object in it is old. A photo of a modern sculpture or mural is not free, even if the photo is.

   If the rights are unclear, leave the picture out and say so in the pull request.
3. **Download it as a JPEG**, at most 900 pixels on the longer side, into `images/<monster-id>/` as `01.jpg`, `02.jpg`, etc. in list order. When inserting, renumber later files from highest to lowest first. Do not enlarge small pictures. Open the file and look at it before you go on.
4. **Add it to the monster's list in `data/art.js`**, before the pictures credited "Made with AI":

   ```json
   {"w": 900, "h": 601, "title": "The Kelpie", "credit": "Herbert James Draper, 1913", "licence": "Public domain", "licenceUrl": "", "url": "https://commons.wikimedia.org/wiki/File:Thekelpie_large.jpg"}
   ```

   - `w` and `h` are the real size of the file.
   - `credit` has the artist and the date, then the museum if known. For CC pictures it must also name the photographer: `photo Jane Doe`.
   - `licenceUrl` is required for CC licences.
   - `url` is the page of the picture, not the image file.
5. **Keep the card covers right.** `data/covers.js` names pictures by their place in the list, counted from 0. If you put a picture before one that is used as a cover, raise that number. Leave prepared `cover.jpg` crops out of the sequence.
6. Run `npm run cards`, `npm run version`, then `npm run check`, and look at the monster's page with `npm run serve`.

In the pull request, list each picture with its source page, its licence, and how you know it is free.

## Where to look

| Source | How |
| --- | --- |
| Wikimedia Commons | `https://commons.wikimedia.org/w/api.php`, with `prop=imageinfo&iiprop=url\|extmetadata&iiurlwidth=960` for the licence, the artist and a 960 pixel copy |
| The Met | `https://collectionapi.metmuseum.org`, only items with `isPublicDomain: true` |
| Cleveland Museum of Art | `https://openaccess-api.clevelandart.org/api/artworks/`, with `cc0=1` |
| Art Institute of Chicago | `https://api.artic.edu/api/v1/artworks/search`, only items with `is_public_domain: true` |
| Internet Archive | `https://archive.org/advancedsearch.php`, for old illustrated books |

Send one request at a time. Wikimedia often answers 429: wait as long as its `retry-after` header says, then try again. Send it a `User-Agent` that names this project: `monster-atlas/1.0 (https://github.com/NhoxxKienn/monster-atlas)`.

If a site is blocked by the firewall, do not work around it. Name the site in the pull request.
