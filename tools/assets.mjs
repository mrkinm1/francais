import fs from "node:fs";
import sharp from "sharp";
const dir = "public/assets/";
const list =
  "home book-2 books cards chart-bar settings chevron-right chevron-left chevron-down arrow-right arrow-left arrow-up-right arrow-down-right arrows-shuffle user player-play volume check x plus minus flag target clock calendar flame moon sun device-mobile download upload pencil trash search bookmark bookmark-filled external-link writing school headphones message-circle messages adjust-horizontal chart-line trending-up trending-down bolt refresh typography microphone player-stop circle-check circle-dashed alert-circle info-circle list-check forms file-text file-pencil alphabet-latin language book book-upload bulb brain star star-filled trophy stack-2 rotate-clockwise device-floppy eye world share copy quote dots report-analytics hourglass rocket menu-2 mail variations repeat zoom-check player-pause user-circle wand calendar-week layout-grid letter-a square-rounded-check volume-2 award checklist vocabulary history beach refresh-dot notebook articles ab-2 book-download lock chevron-up calculator pin circle-plus".split(
    " ",
  );
const icons = {};
for (let key of list) {
  let file =
    "node_modules/@tabler/icons/icons/" +
    (key.endsWith("-filled") ? "filled/" : "outline/") +
    key.replace("-filled", "") +
    ".svg";
  if (!fs.existsSync(file)) {
    console.log(key);
    continue;
  }
  icons[key] = fs
    .readFileSync(file, "utf8")
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace("</svg>", "")
    .trim();
}
fs.writeFileSync("public/icons.js", "const icons=" + JSON.stringify(icons));
for (let group of ["latin", "latin-ext", "cyrillic"])
  fs.copyFileSync(
    "node_modules/@fontsource-variable/onest/files/onest-" +
      group +
      "-wght-normal.woff2",
    dir + group + ".woff2",
  );
for (let [pkg, base] of [
  ["@tabler/icons", "icons"],
  ["@fontsource-variable/onest", "onest"],
]) {
  let root = "node_modules/" + pkg + "/";
  fs.copyFileSync(
    root + fs.readdirSync(root).find((x) => x.startsWith("LICENSE")),
    dir + base + "-LICENSE.txt",
  );
}
const mark =
  '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="31" fill="#11654e"/><g transform="translate(9 11) scale(4.5)" fill="#fffdf3">' +
  icons["message-circle"].replace('fill="none"', 'fill="none"') +
  '</g><g stroke="#11654e" stroke-width="8" stroke-linecap="round"><path d="M47 58v10M64 45v34M81 54v17"/></g></svg>';
fs.writeFileSync(dir + "mark.svg", mark);
for (const n of [180, 192, 512])
  await sharp(Buffer.from(mark), { density: 400 })
    .resize(n, n)
    .png()
    .toFile(dir + n + ".png");
