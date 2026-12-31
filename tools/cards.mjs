// Makes images/<monster-id>/card.jpg, the small picture on the monster's card, so that the lists do not load full pictures.
// Only cards whose picture or crop changed are drawn again. Run: npm run cards
// Needs a browser, like the smoke test: set CHROME_PATH to use an installed Chrome.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const list = join(root, "tools", "cards.json");
// Cards are 4:3 and at most about 170 px wide on phones and 300 px on computers.
const WIDTH = 520;

// What each card is drawn from. The fingerprint changes when the picture or the crop does.
export function cardPlans({ ART, COVER, artworkPath }) {
  return Object.entries(ART)
    .filter(([, pictures]) => pictures.length)
    .map(([id, pictures]) => {
      const [index = 0, ...crop] = COVER[id] ?? [];
      const prepared = COVER[id]?.length === 1;
      const file = artworkPath(id, prepared ? "cover" : index);
      const focus = (!COVER[id] && pictures[index]?.focus) || "50% 25%";
      const path = join(root, file);
      const picture = existsSync(path) ? readFileSync(path) : "";
      const fingerprint = createHash("sha256")
        .update(picture)
        .update(JSON.stringify([WIDTH, crop, focus]))
        .digest("hex")
        .slice(0, 12);
      return { id, file, crop, focus, fingerprint };
    });
}

export const cardFingerprints = () => (existsSync(list) ? JSON.parse(readFileSync(list, "utf8")) : {});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { chromium } = await import("playwright");
  const sandbox = { Atlas: {} };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  for (const file of ["data/art.js", "data/covers.js", "js/artwork-path.js"]) {
    vm.runInContext(readFileSync(join(root, file), "utf8"), sandbox, { filename: file });
  }
  const done = cardFingerprints();
  const plans = cardPlans({ ART: sandbox.ART, COVER: sandbox.COVER, artworkPath: sandbox.Atlas.artworkPath });
  const target = (id) => join(root, "images", id, "card.jpg");
  const todo = plans.filter(({ id, fingerprint }) => done[id] !== fingerprint || !existsSync(target(id)));
  if (todo.length) {
    const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
    const page = await browser.newPage();
    for (const { id, file, crop, focus } of todo) {
      const src = `data:image/jpeg;base64,${readFileSync(join(root, file)).toString("base64")}`;
      const card = await page.evaluate(
        async ({ src, crop, focus, WIDTH }) => {
          const img = new Image();
          img.src = src;
          await img.decode();
          const { naturalWidth: w, naturalHeight: h } = img;
          // The part of the picture that the card shows, in pixels of the picture.
          let sw, sh, sx, sy;
          if (crop.length) {
            const [width, left, top] = crop;
            sw = (w * 100) / width;
            sh = (sw * 3) / 4;
            sx = (-left / 100) * sw;
            sy = (-top / 100) * sh;
          } else {
            sw = Math.min(w, (h * 4) / 3);
            sh = (sw * 3) / 4;
            const [x, y] = focus.split(" ").map(parseFloat);
            sx = ((w - sw) * x) / 100;
            sy = ((h - sh) * y) / 100;
          }
          const canvas = document.createElement("canvas");
          canvas.width = Math.min(WIDTH, Math.round(sw));
          canvas.height = Math.round((canvas.width * 3) / 4);
          const pen = canvas.getContext("2d");
          pen.imageSmoothingQuality = "high";
          pen.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL("image/jpeg", 0.82).split(",")[1];
        },
        { src, crop, focus, WIDTH },
      );
      writeFileSync(target(id), Buffer.from(card, "base64"));
    }
    await browser.close();
  }
  const now = Object.fromEntries(plans.map(({ id, fingerprint }) => [id, fingerprint]));
  writeFileSync(list, `${JSON.stringify(now, null, 2)}\n`);
  console.log(`${todo.length} of ${plans.length} cards drawn`);
}
