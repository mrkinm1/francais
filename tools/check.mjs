import fs from "node:fs";
import { createHash } from "node:crypto";
import { Script } from "node:vm";
const files = fs.readdirSync("public", { recursive: true }).sort();
const digest = createHash("sha256");
for (const filename of files) {
  const path = "public/" + filename;
  if (!fs.statSync(path).isFile() || filename === "sw.js") continue;
  const data = fs.readFileSync(path);
  if (filename.endsWith(".js")) new Script(data.toString("utf8"), { filename });
  digest.update(filename).update(data);
}
const sw = fs.readFileSync("public/sw.js", "utf8");
const source = sw.replace(
  /const CACHE\s*=\s*["']parlons-[^"']+["']/,
  "const CACHE='parlons-" + digest.digest("hex").slice(0, 14) + "'",
);
const assets = new Script(
  source.split("self.addEventListener")[0] + ";files",
).runInNewContext();
for (let path of assets)
  if (!fs.existsSync("public/" + path)) throw new Error("Missing: " + path);
fs.writeFileSync("public/sw.js", source);
console.log("Validated " + assets.length + " offline entries");
