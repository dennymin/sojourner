// Serves the built site the way GitHub Pages does, for the browser tests.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("out");
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const types: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".ico": "image/x-icon", ".txt": "text/plain", ".json": "application/json" };

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  const file = path.join(root, pathname.startsWith(base) ? pathname.slice(base.length) : "missing");
  const target = pathname.endsWith("/") ? path.join(file, "index.html") : file;
  try {
    if (target !== root && !target.startsWith(root + path.sep)) throw new Error("outside root");
    const body = await readFile(target);
    res.writeHead(200, { "content-type": types[path.extname(target)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(Number(process.env.PORT ?? 4311), "127.0.0.1");
