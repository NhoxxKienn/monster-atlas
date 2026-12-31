// Makes the copy of the site for the private page on claude.ai, from this repository. The repository is the only
// original: change things here, then run this again. Run: npm run private-site -- FOLDER
// A page there holds at most 512 files, so the pictures are packed, several to a script in packs/.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// How many go in one pack.
const CARDS = 12;
const PICTURES = 6;
const LIMIT = 512;

const out = process.argv[2] && resolve(process.argv[2]);
if (!out) {
  console.error("Name the folder to write to: npm run private-site -- FOLDER");
  process.exit(1);
}
if (existsSync(out) && readdirSync(out).length && !existsSync(join(out, "packs", "loader.js"))) {
  console.error(`${out} has other files in it. Name an empty or new folder.`);
  process.exit(1);
}

const sandbox = {};
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const file of ["data/monsters-1.js", "data/monsters-2.js"]) {
  vm.runInContext(readFileSync(join(root, file), "utf8"), sandbox);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "packs"), { recursive: true });
for (const part of ["index.html", "css", "data", "fonts", "js"]) {
  cpSync(join(root, part), join(out, part), { recursive: true });
}

// Packs follow the order of the catalogue, so that neighbours on the screen come together.
const cards = [];
const pictures = [];
const coverAliases = [];
for (const { id } of sandbox.MONSTERS) {
  const folder = join(root, "images", id);
  const files = existsSync(folder) ? readdirSync(folder).sort() : [];
  const card = files.includes("card.jpg");
  if (card && files.includes("cover.jpg")) coverAliases.push(id);
  for (const file of files) {
    if (file === "card.jpg") cards.push(`images/${id}/${file}`);
    // Cards are made from cover.jpg, so the page needs only one of the two.
    else if (file !== "cover.jpg" || !card) pictures.push(`images/${id}/${file}`);
  }
}
const places = {};
const pack = (kind, paths, size) => {
  for (let i = 0; i < paths.length; i += size) {
    const name = `packs/${kind}-${i / size + 1}.js`;
    const group = paths.slice(i, i + size);
    group.forEach((path, n) => (places[path] = [name, n]));
    const data = group.map((path) => readFileSync(join(root, path)).toString("base64"));
    writeFileSync(join(out, name), `Atlas.packs[${JSON.stringify(name)}] = ${JSON.stringify(data)};\n`);
  }
};
pack("cards", cards, CARDS);
pack("pictures", pictures, PICTURES);
for (const id of coverAliases) places[`images/${id}/cover.jpg`] = places[`images/${id}/card.jpg`];

// The loader stands in for packed pictures with an empty one that names them, and fills them in near the screen.
const loader = (places) => {
  const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7#";
  const path = Atlas.artworkPath;
  Atlas.artworkPath = (id, index) => (places[path(id, index)] ? BLANK + path(id, index) : path(id, index));
  Atlas.packs = {};
  const loading = {};
  const load = (name) =>
    (loading[name] ??= new Promise((done, failed) => {
      const script = document.createElement("script");
      script.src = name;
      script.onload = () => done(Atlas.packs[name]);
      script.onerror = () => {
        delete loading[name];
        script.remove();
        failed(new Error(`Could not load ${name}`));
      };
      document.head.append(script);
    }));
  const fill = async (img) => {
    const wanted = img.getAttribute("src");
    const [name, n] = places[wanted.slice(BLANK.length)];
    const pictures = await load(name).catch(() => null);
    // The viewer may have turned to another picture meanwhile.
    if (pictures && img.getAttribute("src") === wanted) img.src = `data:image/jpeg;base64,${pictures[n]}`;
  };
  const near = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        near.unobserve(target);
        if (target.getAttribute("src").startsWith(BLANK)) fill(target);
      }
    },
    { rootMargin: "600px" },
  );
  const watch = (img) => {
    near.unobserve(img);
    if (img.isConnected && img.getAttribute("src")?.startsWith(BLANK)) near.observe(img);
  };
  const imagesIn = (node, fn) => {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches("img")) fn(node);
    node.querySelectorAll("img").forEach(fn);
  };
  new MutationObserver((changes) => {
    for (const { removedNodes } of changes) {
      for (const node of removedNodes) imagesIn(node, (img) => near.unobserve(img));
    }
    for (const { type, target, addedNodes } of changes) {
      if (type === "attributes") watch(target);
      for (const node of addedNodes) imagesIn(node, watch);
    }
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
};
writeFileSync(join(out, "packs", "loader.js"), `(${loader})(${JSON.stringify(places)});\n`);

const page = join(out, "index.html");
const html = readFileSync(page, "utf8");
const after = /<script src="js\/artwork-path\.js[^>]*><\/script>/;
if (!after.test(html)) throw new Error("index.html no longer loads js/artwork-path.js");
writeFileSync(
  page,
  html.replace(after, (tag) => `${tag}\n<script src="packs/loader.js"></script>`),
);

const count = readdirSync(out, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).length;
console.log(`${count} files in ${out}, with ${cards.length} cards and ${pictures.length} pictures in packs`);
if (count > LIMIT) {
  console.error(`That is more than the ${LIMIT} files a page can hold. Raise PICTURES in tools/private-site.mjs.`);
  process.exit(1);
}
