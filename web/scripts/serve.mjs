// Local preview only. Mirror the GitHub Pages subdirectory and fallback.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
const root = resolve("out");
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain",
  ".zip": "application/zip",
};
createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (!path.startsWith("/rookie-pit/")) throw Error();
    const file = resolve(root, path.slice(12) + (path.endsWith("/") ? "index.html" : ""));
    if (!file.startsWith(root + sep)) throw Error();
    const data = await readFile(file);
    res.setHeader("Content-Type", types[extname(file)] || "application/octet-stream");
    res.end(data);
  } catch {
    res.writeHead(404, { "Content-Type": "text/html" });
    res.end(await readFile("out/404.html").catch(() => "Build first"));
  }
}).listen(Number(process.env.PORT || 3462), "127.0.0.1");
