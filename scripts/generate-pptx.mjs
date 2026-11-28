import { stackMotion } from "./stack-motion.mjs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import pptxgen from "pptxgenjs";
import JSZip from "jszip";
import { Resvg } from "@resvg/resvg-js";
import { slides, identity } from "../src/deck/slides.ts";
import { clock } from "../src/deck/navigation.ts";
import { compose } from "../src/art/layout.ts";
import { C, W } from "../src/art/drawing.ts";
import { initialYaw, project, surfaces, viewScale } from "../src/art/stack.ts";
import references from "../research/references.json" with { type: "json" };

const deck = new pptxgen();
deck.layout = "LAYOUT_WIDE";
deck.author = identity.presenter;
deck.subject = "Neural Networks · Shahid Beheshti University · Fall 2026";
deck.title = slides[0].title;
deck.company = identity.university;
deck.lang = "en-US";
const px = (n) => n / 96;
const hex = (color) => color.slice(1);
const logo = await readFile("public/assets/brand/sbu-logo.svg");
const svgData = "image/svg+xml;base64," + logo.toString("base64");
const fonts = {
  serif: "Liberation Serif",
  sans: "Liberation Sans",
  mono: "Liberation Mono",
};
const fill = (value) =>
  value === "none"
    ? { color: "FFFFFF", transparency: 100 }
    : { color: hex(value) };
const line = (color, sw) =>
  color === "none"
    ? { color: "FFFFFF", transparency: 100 }
    : { color: hex(color), width: sw * 0.75 };

function path(slide, points, stroke, sw, paint, closed) {
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  const coords = points.map(([a, b]) => ({ x: px(a - x), y: px(b - y) }));
  if (closed) coords.push({ close: true });
  slide.addShape(deck.ShapeType.custGeom, {
    x: px(x),
    y: px(y),
    w: px(Math.max(0.01, Math.max(...xs) - x)),
    h: px(Math.max(0.01, Math.max(...ys) - y)),
    points: coords,
    fill: fill(paint),
    line: line(stroke, sw),
    objectName: closed ? "Diagram surface" : "Data path",
  });
}

function render(slide, m) {
  if (m.kind === "text") {
    const centered = m.align === "middle",
      right = m.align === "end";
    const maxWidth = centered
      ? 2 * Math.min(m.x, W - m.x)
      : right
        ? m.x
        : W - m.x;
    const width = Math.min(
      maxWidth,
      Math.max(m.size * 2, m.value.length * m.size * 0.72 + m.size),
    );
    const x = centered ? m.x - width / 2 : right ? m.x - width : m.x;
    slide.addText(m.value, {
      x: px(x),
      y: px(m.y - m.size * 0.93),
      w: px(width),
      h: px(m.size * 1.22),
      margin: 0,
      fontFace: fonts[m.face ?? "sans"],
      fontSize: m.size * 0.75,
      color: hex(m.color ?? C.ink),
      bold: m.bold,
      italic: m.italic,
      align: centered ? "center" : right ? "right" : "left",
      valign: "mid",
      wrap: false,
      breakLine: false,
      paraSpaceAfter: 0,
      paraSpaceBefore: 0,
      hyperlink: m.href ? { url: m.href } : undefined,
      objectName: m.value,
    });
  } else if (m.kind === "path") {
    path(slide, m.points, m.stroke, m.sw, m.fill, m.closed);
  } else if (m.kind === "model") {
    const faces = project(
      surfaces(m.mode),
      initialYaw,
      viewScale(m.mode, m.w, m.h),
      m.x + m.w / 2,
      m.y + m.h / 2,
    );
    for (const s of faces) path(slide, s.points, "none", 0, s.color, true);
  } else if (m.kind === "logo") {
    slide.addImage({
      data: svgData,
      x: px(m.x),
      y: px(m.y),
      w: px(m.w),
      h: px(m.h),
      altText: "Shahid Beheshti University logo",
    });
  } else {
    const circle = m.kind === "circle";
    slide.addShape(circle ? deck.ShapeType.ellipse : deck.ShapeType.rect, {
      x: px(circle ? m.x - m.r : m.x),
      y: px(circle ? m.y - m.r : m.y),
      w: px(circle ? 2 * m.r : m.w),
      h: px(circle ? 2 * m.r : m.h),
      line: line(m.stroke, m.sw),
      fill: fill(m.fill),
    });
  }
}

for (const [index, info] of slides.entries()) {
  const slide = deck.addSlide();
  for (const mark of compose(index)) {
    render(slide, mark);
    if (info.id === "depth" && mark.kind === "model") {
      const { video, poster } = await stackMotion(mark);
      slide.addMedia({
        type: "video",
        extn: "mp4",
        data: "video/mp4;base64," + video.toString("base64"),
        cover: "image/png;base64," + poster.toString("base64"),
        x: px(mark.x),
        y: px(mark.y),
        w: px(mark.w),
        h: px(mark.h),
        objectName: "Four physical stacks fold onto the same 25 weights",
      });
    }
  }
  const note = [
    info.title,
    info.seconds ? "Target " + clock(info.seconds) : "Discussion material",
    info.notes,
    "Presenter cue — " + info.cue,
    ...info.steps.map(([label, caption]) => label + " — " + caption),
    info.source,
    ...info.refs.map(
      (id) =>
        "https://arxiv.org/abs/" + references.find((r) => r.id === id).arxiv,
    ),
  ];
  if (["cover", "questions"].includes(info.id))
    note.push(
      "SBU logo © Seyed Mohammad Shabiri, CC BY-SA 4.0. https://commons.wikimedia.org/wiki/File:Sbu-logo.svg",
    );
  slide.addNotes(note.join("\n\n"));
}

const archive = await JSZip.loadAsync(
  await deck.write({ outputType: "nodebuffer" }),
);
// PptxGenJS gives a movie its media relationship index as a shape ID. Reserve a
// unique shape ID and connect the click-to-play timeline to that exact object.
const filmSlide =
  "ppt/slides/slide" + (slides.findIndex((s) => s.id === "depth") + 1) + ".xml";
let xml = await archive.file(filmSlide).async("string");
const movie = Array.from(
  xml.matchAll(/<p:pic>[^]*?<\/p:pic>/g),
  (m) => m[0],
).find((s) => s.includes("<a:videoFile"));
if (!movie || xml.includes("<p:timing>"))
  throw new Error("Unexpected media structure in PowerPoint export");
const movieId =
  1 +
  Math.max(
    ...Array.from(xml.matchAll(/<p:cNvPr id="(\d+)"/g), (m) => Number(m[1])),
  );
const timing = `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">
<p:childTnLst><p:video><p:cMediaNode vol="80000"><p:cTn id="2" fill="hold" display="0">
<p:stCondLst><p:cond delay="indefinite"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="${movieId}"/></p:tgtEl>
</p:cMediaNode></p:video></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>`;
xml = xml.replace(
  movie,
  movie.replace(/<p:cNvPr id="\d+"/, '<p:cNvPr id="' + movieId + '"'),
);
archive.file(filmSlide, xml.replace("</p:sld>", timing + "</p:sld>"));
// On Node PptxGenJS writes a placeholder for an SVG's compatibility bitmap.
// Replace only the compatibility bitmaps on the two slides with the SBU mark.
const png = new Resvg(logo, { fitTo: { mode: "width", value: 512 } })
  .render()
  .asPng();
for (const [i, info] of slides.entries()) {
  if (info.id === "cover" || info.id === "questions") {
    for (const file of archive.file(
      new RegExp("^ppt/media/image-" + (i + 1) + "-.*[.]png$"),
    ))
      archive.file(file.name, png);
  }
}
await mkdir("exports", { recursive: true });
await writeFile(
  "exports/How-to-Loop-Your-Transformer.pptx",
  await archive.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }),
);
console.log(
  "Exported " + slides.length + " editable slides with speaker notes.",
);
