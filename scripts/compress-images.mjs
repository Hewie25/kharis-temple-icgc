// Runs automatically before `npm run dev` and `npm run build`.
// Shrinks any JPEG in /public that is wider than 1600px or bigger than 300 KB.
// Photos already small enough are left alone, so running it again does no harm.
import fs from "fs";
import path from "path";
import sharp from "sharp";

const MAX_WIDTH = 1600;
const MAX_BYTES = 300 * 1024;
const MANIFEST = ".compressed.json"; // remembers files already done, so quality never degrades on re-runs
const done = fs.existsSync(MANIFEST)
  ? JSON.parse(fs.readFileSync(MANIFEST, "utf8"))
  : {};

async function squash(file) {
  const before = fs.statSync(file).size;
  const key = file.split(path.sep).join("/");
  if (done[key] === before) return;
  const img = sharp(file);
  const { width } = await img.metadata();
  if (before <= MAX_BYTES && width <= MAX_WIDTH) {
    done[key] = before;
    return;
  }
  const out = await img
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .jpeg({ quality: 78, mozjpeg: true })
    .toBuffer();
  if (out.length < before) {
    fs.writeFileSync(file, out);
    done[key] = out.length;
    console.log(
      `Compressed ${path.relative(".", file)}: ${Math.round(before / 1024)} KB -> ${Math.round(out.length / 1024)} KB`,
    );
  }
}
async function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p);
    else if (/\.jpe?g$/i.test(e.name)) await squash(p);
  }
}
try {
  if (fs.existsSync("public")) await walk("public");
  fs.writeFileSync(MANIFEST, JSON.stringify(done, null, 1));
} catch (err) {
  console.warn("Image compression skipped:", err.message);
} // never block a build
