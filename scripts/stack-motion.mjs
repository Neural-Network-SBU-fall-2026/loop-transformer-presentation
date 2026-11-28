import { once } from "node:events";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { Resvg } from "@resvg/resvg-js";
import { C } from "../src/art/drawing.ts";
import { initialYaw, project, surfaces, viewScale } from "../src/art/stack.ts";

// The movie and its compatibility poster depict the same physical model as the web scene.
// The editable native drawing sits immediately behind the optional playback object.
export async function stackMotion(mark) {
  const { w, h } = mark;
  const width = Math.ceil(w / 2) * 2,
    height = Math.ceil(h / 2) * 2,
    fps = 24;
  function render(mode, fold, layer = 24) {
    const faces = project(
      surfaces(mode, fold, layer),
      initialYaw,
      viewScale(mode, w, h),
      w / 2,
      h / 2,
    );
    const polys = faces
      .map(
        (s) =>
          '<polygon fill="' +
          s.color +
          '" points="' +
          s.points.map((p) => p.map((n) => n.toFixed(2)).join(",")).join(" ") +
          '"/>',
      )
      .join("");
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      width +
      '" height="' +
      height +
      '" viewBox="0 0 ' +
      w +
      " " +
      h +
      '"><rect width="100%" height="100%" fill="' +
      C.paper +
      '"/>' +
      polys +
      "</svg>";
    return new Resvg(svg).render().asPng();
  }
  const temp = await mkdtemp(join(tmpdir(), "loop-motion-"));
  const file = join(temp, "weight-sharing.mp4");
  try {
    const proc = spawn(
      "ffmpeg",
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-f",
        "image2pipe",
        "-vcodec",
        "png",
        "-framerate",
        String(fps),
        "-i",
        "pipe:0",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "17",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        file,
      ],
      { stdio: ["pipe", "ignore", "inherit"] },
    );
    const intro = render("untied", 0),
      last = render("running", 1);
    function* frames() {
      for (let frame = 0; frame < 144; frame++) {
        let image = intro;
        if (frame >= 30 && frame < 66) {
          const t = (frame - 30) / 35;
          image = render("shared", t * t * (3 - 2 * t));
        } else if (frame >= 66) {
          const layer =
            frame < 138
              ? Math.min(24, Math.floor((((frame - 66) % 18) * 25) / 18))
              : 24;
          image = render("running", 1, layer);
        }
        yield image;
      }
    }
    const [[code]] = await Promise.all([
      once(proc, "close"),
      pipeline(Readable.from(frames()), proc.stdin),
    ]);
    if (code !== 0)
      throw new Error("FFmpeg failed to encode the depth demonstration");
    return { video: await readFile(file), poster: last };
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
