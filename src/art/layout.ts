import { C, Drawing, W, H, wrap } from "./drawing.ts";
import { slides, identity, staticStep } from "../deck/slides.ts";
import {
  scaling,
  methods,
  depth,
  block,
  traces,
  adapter,
  mixer,
  attention,
} from "./architecture.ts";
import { dependency, gate, cache, frontier, gateDetail } from "./inference.ts";
import {
  outcome,
  ladder,
  decisions,
  bibliography,
  config,
  metrics,
} from "./evidence.ts";

function field(d: Drawing, x: number, y: number, w: number, h: number) {
  d.rect(x, y, w, h, C.ice);
  for (let a = x + 24; a < x + w; a += 32) d.line(a, y, a, y + h, C.grid, 0.8);
  for (let b = y + 24; b < y + h; b += 32) d.line(x, b, x + w, b, C.grid, 0.8);
}

function cover(d: Drawing, closing: boolean) {
  field(d, 739, 0, 541, 652);
  d.logo(61, 51, 69);
  d.text(149, 83, identity.university, 25, { face: "serif", bold: true });
  d.label(
    149,
    109,
    identity.course.toUpperCase() + "  /  " + identity.term.toUpperCase(),
    C.muted,
    15,
  );
  d.rect(63, 176, 62, 7, C.gold);
  if (closing) {
    d.text(60, 295, "Thank you.", 92, { face: "serif" });
    d.text(60, 392, "Questions?", 92, {
      face: "serif",
      italic: true,
      color: C.blue,
    });
    d.lines(
      65,
      462,
      ["Which resource would you hold fixed", "in the next experiment?"],
      26,
      34,
    );
    d.text(65, 548, identity.presenter, 24, { face: "serif" });
    d.text(65, 628, "SBU logo © Seyed Mohammad Shabiri · CC BY-SA 4.0", 15, {
      color: C.muted,
      href: "https://commons.wikimedia.org/wiki/File:Sbu-logo.svg",
    });
    d.text(65, 585, identity.email, 23, {
      color: C.blue,
      href: "mailto:" + identity.email,
    });
  } else {
    d.text(59, 282, "How to Loop", 85, { face: "serif" });
    d.text(59, 378, "Your Transformer", 82, {
      face: "serif",
      italic: true,
      color: C.blue,
    });
    d.lines(
      65,
      442,
      ["Loop scaling, specialization,", "and parallel inference"],
      30,
      38,
    );
    d.line(65, 525, 669, 525);
    d.label(65, 559, "PRESENTER", C.muted, 14);
    d.label(373, 559, "INSTRUCTOR", C.muted, 14);
    d.text(65, 595, identity.presenter, 25, { face: "serif" });
    d.text(373, 595, identity.instructor, 25, { face: "serif" });
    d.text(65, 630, identity.email, 18, {
      color: C.blue,
      href: "mailto:" + identity.email,
    });
  }
  d.label(779, 69, "RECURRENT TRANSFORMER STACK", C.blue, 15);
  d.model(779, 126, 428, 387, "cover");
  d.arrow(
    [
      [1066, 151],
      [1207, 151],
      [1207, 504],
      [1058, 504],
      [1058, 484],
    ],
    C.ochre,
    3,
    12,
  );
  d.text(782, 571, "H⁽ˡ⁾ = Fθ(H⁽ˡ⁻¹⁾)", 36, { face: "serif" });
  d.text(782, 604, "Shared weights, updated state", 20, { color: C.muted });
}

type Scene = (d: Drawing, step: number) => void;
const scenes: Record<string, Scene> = {
  scale: scaling,
  methods,
  depth,
  block,
  components: (d, s) => traces(d, s, false),
  schedules: (d, s) => traces(d, s, true),
  sweep: (d, s) => outcome(d, s, false),
  lora: adapter,
  matrix: mixer,
  shift: dependency,
  gate,
  cache,
  study: ladder,
  result: (d, s) => outcome(d, s, true),
  frontier,
  takeaway: decisions,
  config,
  qkv: attention,
  "gate-detail": gateDetail,
  metrics,
};

export function compose(index: number, step = staticStep(slides[index])) {
  const slide = slides[index],
    d = new Drawing();
  d.rect(0, 0, W, H, C.paper);
  if (slide.id === "cover" || slide.id === "questions") {
    cover(d, slide.id === "questions");
  } else {
    d.rect(64, 44, 32, 6, C.gold);
    d.label(112, 52, slide.section.toUpperCase(), C.blue, 16);
    d.text(1215, 52, "SBU  /  NEURAL NETWORKS", 14, {
      face: "mono",
      align: "end",
      color: C.muted,
    });
    d.text(62, 132, slide.title, slide.title.length > 46 ? 47 : 53, {
      face: "serif",
    });
    d.text(65, 182, slide.lead, 23, { color: C.muted });
    d.line(64, 207, 1215, 207);
    if (slide.id.startsWith("references")) bibliography(d, slide.refs);
    else {
      const scene = scenes[slide.id];
      if (!scene) throw new Error("Unknown scene " + slide.id);
      scene(d, step);
    }
    if (slide.steps.length) {
      d.rect(64, 597, 5, 44, C.gold);
      const cap = wrap(slide.steps[step][1], 105);
      d.lines(83, cap.length === 1 ? 627 : 614, cap, 23, 26, {
        face: "serif",
        italic: true,
      });
    }
  }
  d.line(63, 654, 1215, 654);
  d.text(64, 686, slide.source, 14.8, { color: C.muted });
  d.text(
    1214,
    686,
    String(index + 1).padStart(2, "0") + " / " + slides.length,
    15,
    { face: "mono", bold: true, align: "end", color: C.blue },
  );
  return d.marks;
}
