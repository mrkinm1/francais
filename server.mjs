import { syncHandler } from "./api.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("./public/", import.meta.url));
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".wav": "audio/wav",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
};
export function createApp(options) {
  const sync = syncHandler(options);
  return createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader(
      "Permissions-Policy",
      "camera=(),geolocation=(),microphone=(self)",
    );
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; frame-ancestors 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; media-src 'self' blob: data:; form-action 'self'",
    );
    if (req.url === "/health") {
      res.writeHead(200);
      return res.end("OK");
    }
    if (req.url === "/api/progress" || req.url === "/api/pair")
      return sync(req, res);
    try {
      const name =
        new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
      if (
        !/^[a-zA-Z0-9_./-]+$/.test(name) ||
        name.includes("..") ||
        !types[path.extname(name)]
      )
        throw Error();
      const data = await readFile(path.join(root, name));
      res.writeHead(200, {
        "Content-Type": types[path.extname(name)],
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });
}
const server = createApp();
server.listen(
  Number(process.env.PORT) || 4173,
  process.env.HOST || "127.0.0.1",
  () => console.log("Parlons · " + server.address().port),
);
export default server;
