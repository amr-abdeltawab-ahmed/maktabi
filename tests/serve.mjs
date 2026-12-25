// Static server for the exported site: serves out/, index.html for folders, out/404.html for unknown paths.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(process.argv[2] ?? "out");
const port = Number(process.argv[3] ?? 3100);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".glb": "model/gltf-binary", ".woff2": "font/woff2", ".ico": "image/x-icon", ".wasm": "application/wasm" };

async function send(res, file, status) {
  const body = await readFile(file);
  res.writeHead(status, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  res.end(body);
}

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = normalize(join(root, path));
  if (!file.startsWith(root)) return send(res, join(root, "404.html"), 404);
  try {
    const info = await stat(file);
    if (info.isDirectory()) return send(res, join(file, "index.html"), 200);
    return send(res, file, 200);
  } catch {
    return send(res, join(root, "404.html"), 404);
  }
}).listen(port, () => console.log(`serving ${root} on ${port}`));
