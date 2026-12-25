import fs from "node:fs";
const root = "public/";
const load = (f) => fs.readFileSync(root + f, "utf8");
const data = (f, t) =>
  "data:" + t + ";base64," + fs.readFileSync(root + f).toString("base64");
const img = (f) =>
  data(
    f,
    f.endsWith(".svg")
      ? "image/svg+xml"
      : f.endsWith(".woff2")
        ? "font/woff2"
        : "image/png",
  );
const css = load("style.css").replace(
  /url\((["']?)(assets\/[^)"']+)\1\)/g,
  (_, q, s) => "url(" + img(s) + ")",
);
const scripts = [];
let html = load("index.html")
  .replace(/<script[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, s) => {
    scripts.push(load(s));
    return "";
  })
  .replace(/<link[^>]*rel="manifest"[^>]*>/, "")
  .replace(
    /<link[^>]*rel="stylesheet"[^>]*>/,
    () => "<style>" + css + "</style>",
  );
const sounds = Object.fromEntries(
  ["appelle", "bonjour", "cava", "salut", "toi"].map((n) => [
    "audio/" + n + ".wav",
    data("audio/" + n + ".wav", "audio/wav"),
  ]),
);
html = html
  .replace(
    "</body>",
    () =>
      "<script>window.standaloneSounds=" +
      JSON.stringify(sounds) +
      "</script>" +
      scripts.map((s) => "<script>" + s + "</script>").join("") +
      "</body>",
  )
  .replaceAll("assets/mark.svg", img("assets/mark.svg"))
  .replaceAll("assets/180.png", img("assets/180.png"));
fs.writeFileSync("Parlons.html", html);
