import { existsSync } from "node:fs";
import { mkdir, readFile, stat } from "node:fs/promises";
import { dirname } from "node:path";
import sharp from "sharp";

const images = JSON.parse(await readFile("content/images.json", "utf8"));
let total = 0;

for (const [name, { source, widths }] of Object.entries(images)) {
  // Rendered straight to WebP by tools/blender/bake.py.
  if (!source) continue;
  // Some originals are not in the repository, but their finished files are.
  if (!existsSync(source) && widths.every((width) => existsSync(`public/images/${name}-${width}.webp`))) continue;
  await mkdir(dirname(`public/images/${name}`), { recursive: true });
  for (const width of widths) {
    const file = `public/images/${name}-${width}.webp`;
    await sharp(source).resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(file);
    total += (await stat(file)).size;
  }
}

await sharp(images["office/night"].source).resize(1200, 630).jpeg({ quality: 82 }).toFile("public/images/og.jpg");
console.log(`${Object.keys(images).length} images, ${Math.round(total / 1024)} KB`);
