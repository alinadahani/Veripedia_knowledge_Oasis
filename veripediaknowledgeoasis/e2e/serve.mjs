// Minimal static server for ./out that mimics Apache on Hostinger:
// /dir/ -> /dir/index.html, /dir -> 301 /dir/, unknown paths -> 404.html (status 404).
// Serves ./out under BASE_PATH (e.g. /vko/), as if uploaded to public_html/vko.
// Used only by the Playwright smoke tests; no dependencies.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = new URL("../out/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const port = Number(process.env.PORT ?? 4173);
const base = process.env.BASE_PATH ?? "/vko";
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".woff2": "font/woff2", ".ico": "image/x-icon", ".txt": "text/plain", ".json": "application/json",
};

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (url.pathname === base) {
    return void res.writeHead(301, { Location: base + "/" + url.search }).end();
  }
  if (!url.pathname.startsWith(base + "/")) {
    return void res.writeHead(404, { "Content-Type": "text/plain" }).end("Not under " + base);
  }
  const rel = normalize(decodeURIComponent(url.pathname.slice(base.length))).replace(/^([/\\])+/, "");
  if (rel.startsWith("..")) return void res.writeHead(400).end();
  let file = join(root, rel);
  try {
    const s = await stat(file);
    if (s.isDirectory()) {
      if (!url.pathname.endsWith("/")) {
        return void res.writeHead(301, { Location: url.pathname + "/" + url.search }).end();
      }
      file = join(file, "index.html");
    }
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    const body = await readFile(join(root, "404.html")).catch(() => "Not found");
    res.writeHead(404, { "Content-Type": types[".html"] }).end(body);
  }
}).listen(port, () => console.log(`serving ${root} on http://localhost:${port}`));
