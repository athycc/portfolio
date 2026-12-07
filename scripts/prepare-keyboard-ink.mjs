import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const directory = fileURLToPath(new URL("../public/desk/icons/", import.meta.url));
await mkdir(directory + "/ink", { recursive: true });
for (const name of (await readdir(directory)).filter((name) => name.endsWith(".svg"))) {
  let source = await readFile(directory + "/" + name, "utf8");
  const viewBox = source.match(/viewBox="([^"]+)"/)[1];
  let body = source.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  // Keep the original vector coordinates, transforms and negative spaces.
  if (name === "javascript.svg") body = body.replace(/<path[^>]*fill="#F0DB4F"[^>]*\/>/, "");
  if (name === "python.svg")
    body = body.replace(/<path[^>]*fill="url\(#python-original-c\)"[^>]*\/>/, "");
  body = body.replace(/(fill|stroke|stop-color)="([^"]+)"/g, (_, property, value) => {
    if (value === "none" || value.startsWith("url(")) return property + '="' + value + '"';
    const cutout =
      /^#(?:fff(?:fff)?|d4eef1|bfdbe0)$/i.test(value.replaceAll(" ", "")) ||
      (name === "php.svg" && value === "#777bb3") ||
      (name === "playwright.svg" && value === "#2D4552") ||
      (name === "sql.svg" && property === "stroke");
    return property + '="' + (cutout ? "#000" : "#fff") + '"';
  });
  const result =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
    viewBox +
    '"><defs><mask id="ink" maskUnits="userSpaceOnUse" x="0" y="0" width="128" height="128" style="mask-type:luminance"><g fill="#fff">' +
    body +
    '</g></mask></defs><rect width="128" height="128" fill="#181A1D" mask="url(#ink)"/></svg>\n';
  await writeFile(directory + "/ink/" + name, result);
}
