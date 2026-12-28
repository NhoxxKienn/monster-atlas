// Browsers keep files for ten minutes on GitHub Pages. Each script and stylesheet address in index.html carries a
// short fingerprint of its file, so a new index.html never runs with old scripts or data. Run: npm run version
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const index = join(root, "index.html");

const fingerprint = (file) =>
  // Windows checkouts may change the line endings, which must not change the fingerprint.
  createHash("sha256")
    .update(readFileSync(join(root, file), "utf8").replaceAll("\r\n", "\n"))
    .digest("hex")
    .slice(0, 8);

export const withVersions = (html) =>
  html.replace(/((?:src|href)=")([\w./-]+\.(?:js|css))(?:\?v=\w*)?"/g, (whole, start, file) =>
    existsSync(join(root, file)) ? `${start}${file}?v=${fingerprint(file)}"` : whole,
  );

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = readFileSync(index, "utf8");
  const updated = withVersions(html);
  if (updated !== html) writeFileSync(index, updated);
  console.log(updated === html ? "index.html is up to date" : "Updated index.html");
}
