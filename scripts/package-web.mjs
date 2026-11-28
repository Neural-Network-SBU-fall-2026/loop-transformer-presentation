import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

// Ship the same Vite build as a double-clickable file, including its artwork and CSS.
let html = await readFile("dist/index.html", "utf8");
const script = html.match(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/);
const style = html.match(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/);
if (!script || !style)
  throw new Error("Expected one Vite application entry and stylesheet");
const js = await readFile(resolve("dist", script[1]), "utf8");
const css = await readFile(resolve("dist", style[1]), "utf8");
html = html
  .replace(style[0], () => "<style>" + css + "</style>")
  .replace(
    script[0],
    () =>
      '<script type="module">' +
      js.replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
await mkdir("exports", { recursive: true });
await writeFile("exports/How-to-Loop-Your-Transformer.html", html);
