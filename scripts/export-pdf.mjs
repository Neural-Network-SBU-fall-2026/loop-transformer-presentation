import {
  mkdtemp,
  copyFile,
  rm,
  stat,
  readFile,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import JSZip from "jszip";
import { slides } from "../src/deck/slides.ts";

const temp = await mkdtemp(join(tmpdir(), "loop-pdf-"));
const name = "How-to-Loop-Your-Transformer";
try {
  // Some Impress versions export a movie as a PDF Screen annotation. Select the
  // underlying native drawing in a temporary copy before rendering the handout.
  const deck = await JSZip.loadAsync(
    await readFile(resolve("exports", name + ".pptx")),
  );
  const filmPage = slides.findIndex((s) => s.id === "depth") + 1;
  const part = "ppt/slides/slide" + filmPage + ".xml";
  const xml = await deck.file(part).async("string");
  const movie = Array.from(
    xml.matchAll(/<p:pic>[\s\S]*?<\/p:pic>/g),
    (m) => m[0],
  ).find((s) => s.includes("<a:videoFile"));
  if (!movie)
    throw new Error(
      "Expected the stack movie above the editable model on the depth slide",
    );
  deck.file(
    part,
    xml.replace(movie, "").replace(/<p:timing>[\s\S]*?<\/p:timing>/, ""),
  );
  const printable = join(temp, name + ".pptx");
  await writeFile(
    printable,
    await deck.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }),
  );
  const args = [
    "-env:UserInstallation=" + pathToFileURL(join(temp, "profile")).href,
    "--headless",
    "--convert-to",
    "pdf:impress_pdf_Export",
    "--outdir",
    temp,
    printable,
  ];
  const options = {
    stdio: "inherit",
    timeout: 120000,
    env: { ...process.env, XDG_CACHE_HOME: join(temp, "cache") },
  };
  let result = spawnSync("soffice", args, options);
  if (result.error?.code === "ENOENT")
    result = spawnSync("libreoffice", args, options);
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error("Impress PDF conversion failed, exit " + result.status);
  const output = join(temp, name + ".pdf");
  if (!(await stat(output)).size)
    throw new Error("Impress did not produce a PDF");
  await copyFile(output, resolve("exports", name + ".pdf"));
} finally {
  await rm(temp, { recursive: true, force: true });
}
