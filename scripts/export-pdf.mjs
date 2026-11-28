import { mkdtemp, copyFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

const temp = await mkdtemp(join(tmpdir(), "loop-pdf-"));
const name = "How-to-Loop-Your-Transformer";
try {
  const args = [
    "-env:UserInstallation=" + pathToFileURL(join(temp, "profile")).href,
    "--headless",
    "--convert-to",
    "pdf:impress_pdf_Export",
    "--outdir",
    temp,
    resolve("exports", name + ".pptx"),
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
