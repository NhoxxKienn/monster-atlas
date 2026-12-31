// Checks the data files and the pictures they point to. Run: npm run validate
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { withVersions } from "./version.mjs";
import { cardFingerprints, cardPlans } from "./cards.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const fail = (msg) => errors.push(msg);
const warnings = [];
const warn = (msg) => warnings.push(msg);

// The data files are plain browser scripts, so run them in a context with a fake window.
const html = readFileSync(join(root, "index.html"), "utf8");
const scripts = [...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"[^>]*>/g)].map((m) => m[1].split("?")[0]);
const sandbox = { console, Atlas: {} };
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const file of scripts.filter((f) => f.startsWith("data/") || f === "js/artwork-path.js")) {
  vm.runInContext(readFileSync(join(root, file), "utf8"), sandbox, { filename: file });
}
const { artworkPath } = sandbox.Atlas;
const MONSTERS = sandbox.MONSTERS ?? [];
const ART = sandbox.ART ?? {};
const LINKS = sandbox.LINKS ?? {};
const RELATED = sandbox.RELATED ?? [];
const COVER = sandbox.COVER ?? {};
const KINDS = sandbox.KINDS ?? {};

for (const f of scripts) if (!existsSync(join(root, f))) fail(`index.html loads missing script ${f}`);
if (withVersions(html) !== html) fail("index.html has old script or stylesheet versions, run: npm run version");

const jpegSize = (file) => {
  const b = readFileSync(file);
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  for (let i = 2; i < b.length;) {
    if (b[i] !== 0xff) return null;
    const type = b[i + 1];
    if (type >= 0xc0 && type <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(type)) {
      return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    }
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
};

const ids = new Set();
const required = [
  "id",
  "name",
  "aka",
  "region",
  "culture",
  "kind",
  "source",
  "short",
  "title",
  "story",
  "look",
  "defence",
  "art",
];
for (const m of MONSTERS) {
  if (ids.has(m.id)) fail(`duplicate monster id ${m.id}`);
  if (!/^[a-z0-9-]+$/.test(m.id ?? "")) fail(`bad monster id ${m.id}`);
  else ids.add(m.id);
  for (const k of required) if (!m[k] || (Array.isArray(m[k]) && !m[k].length)) fail(`${m.id}: missing ${k}`);
  for (const k of required) if (k !== "story" && m[k] && typeof m[k] !== "string") fail(`${m.id}: ${k} must be a text`);
  if (!Array.isArray(m.story) || m.story.some((x) => typeof x !== "string" || !x))
    fail(`${m.id}: story must be a list of texts`);
  if (m.kind && !KINDS[m.kind]) fail(`${m.id}: unknown kind ${m.kind}`);
  if (!("age" in m) || (m.age !== null && !Number.isFinite(m.age))) fail(`${m.id}: age must be a number or null`);
}
if (MONSTERS.length < 1) fail("no monsters loaded");

const used = new Set();
for (const [id, list] of Object.entries(ART)) {
  if (!ids.has(id)) {
    fail(`ART has unknown monster ${id}`);
    continue;
  }
  list.forEach((a, i) => {
    const at = `ART.${id}[${i}]`;
    const file = artworkPath(id, i);
    if ("file" in a) fail(`${at}: remove file "${a.file}"; position determines ${file}`);
    for (const k of ["title", "credit"]) if (!a[k]) fail(`${at}: missing ${k}`);
    if (!(a.w > 0 && a.h > 0)) fail(`${at}: bad w/h`);
    if (a.url && !/^https:\/\//.test(a.url)) warn(`${at}: url is not https`);
    if (a.licenceUrl && !/^https:\/\//.test(a.licenceUrl)) warn(`${at}: licenceUrl is not https`);
    if (!a.licence) warn(`${at}: missing licence`);
    used.add(file);
    const path = join(root, file);
    if (!existsSync(path)) return fail(`${at}: missing file ${file}`);
    const size = jpegSize(path);
    if (!size) fail(`${at}: ${file} is not a readable JPEG`);
    else if (size.w !== a.w || size.h !== a.h) fail(`${at}: ${file} is ${size.w}x${size.h}, data says ${a.w}x${a.h}`);
  });
}

for (const [id, c] of Object.entries(COVER)) {
  if (!ids.has(id)) {
    fail(`COVER has unknown monster ${id}`);
    continue;
  }
  if (!Number.isInteger(c[0]) || !ART[id]?.[c[0]]) fail(`COVER.${id}: picture ${c[0]} does not exist`);
  if (c.length < 2) {
    const cut = artworkPath(id, "cover");
    used.add(cut);
    if (!existsSync(join(root, cut))) fail(`COVER.${id}: missing cut-out ${cut}`);
  } else if (c.length !== 4 || c.some((v) => typeof v !== "number"))
    fail(`COVER.${id}: needs [picture, width, left, top]`);
}

const cards = cardFingerprints();
for (const { id, fingerprint } of cardPlans({ ART, COVER, artworkPath })) {
  const card = artworkPath(id, "card");
  used.add(card);
  if (!existsSync(join(root, card)) || cards[id] !== fingerprint)
    fail(`${id}: ${card} is out of date, run: npm run cards`);
}

for (const [id, list] of Object.entries(LINKS)) {
  if (!ids.has(id)) fail(`LINKS has unknown monster ${id}`);
  for (const [t, u] of list) if (!t || !/^https?:\/\//.test(u)) fail(`LINKS.${id}: bad link ${t} ${u}`);
}

const pairs = new Set();
const linked = new Set();
for (const [type, a, b, why, ...rest] of RELATED) {
  const at = `RELATED ${a} and ${b}`;
  for (const id of [a, b]) if (!ids.has(id)) fail(`${at}: unknown monster ${id}`);
  if (!["kin", "alike"].includes(type)) fail(`${at}: type must be kin or alike`);
  if (a === b) fail(`${at}: a monster cannot be related to itself`);
  if (!why || typeof why !== "string" || rest.length) fail(`${at}: needs [type, id, id, why]`);
  const pair = [a, b].sort().join(" ");
  if (pairs.has(pair)) fail(`${at}: listed twice`);
  pairs.add(pair);
  linked.add(a).add(b);
}
for (const id of ids) if (!linked.has(id)) warn(`${id}: no related monsters`);

// Every picture on disk should be used, or it is dead weight in the repository.
const pictureFiles = (directory) =>
  readdirSync(join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const relative = `${directory}/${entry.name}`;
    return entry.isDirectory() ? pictureFiles(relative) : [relative];
  });
for (const file of pictureFiles("images")) if (!used.has(file)) fail(`unused file ${file}`);

if (warnings.length)
  console.warn(`${warnings.map((w) => `! ${w}`).join("\n")}\n\n${warnings.length} warning(s), not failing.\n`);
if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  console.error(`\n${errors.length} problem(s).`);
  process.exit(1);
}
console.log(
  `OK: ${MONSTERS.length} monsters, ${Object.values(ART).flat().length} pictures, ${Object.keys(COVER).length} covers, ${Object.keys(LINKS).length} link lists, ${RELATED.length} related pairs.`,
);
