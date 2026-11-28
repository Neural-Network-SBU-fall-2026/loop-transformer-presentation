import { C, Drawing, wrap, type Point } from "./drawing.ts";
import outcomes from "../../research/data/outcomes.json" with { type: "json" };
import models from "../../research/data/models.json" with { type: "json" };
import references from "../../research/references.json" with { type: "json" };

function marker(d: Drawing, x: number, y: number, i: number, color: string) {
  if (i === 0) d.circle(x, y, 6, C.paper, color, 3);
  if (i === 1) d.rect(x - 5.5, y - 5.5, 11, 11, color, C.navy, 1);
  if (i === 2)
    d.path(
      [
        [x, y - 7],
        [x + 7, y + 6],
        [x - 7, y + 6],
      ],
      C.ochre,
      1.5,
      C.gold,
      true,
    );
}

export function outcome(d: Drawing, step: number, parallel: boolean) {
  const data = parallel ? outcomes.parallel : outcomes.sweep;
  const ticks = parallel
    ? [0.88, 0.89, 0.9, 0.91, 0.92]
    : [1.25, 1.26, 1.27, 1.28, 1.29];
  const low = ticks[0],
    high = ticks.at(-1)!;
  const left = 166,
    right = 823,
    top = 292,
    bottom = 497;
  const getX = (l: number) =>
    left + (right - left) * (parallel ? (l - 1) / 3 : Math.log2(l) / 5);
  const getY = (n: number) =>
    bottom - ((n - low) / (high - low)) * (bottom - top);
  const colors = [C.navy, C.blue, C.ochre];
  d.label(76, 241, "DCLM BITS PER BYTE  ↓  LOWER IS BETTER", C.muted, 16);
  ticks.forEach((t) => {
    const y = getY(t);
    d.line(left, y, right, y, C.grid, 1.1);
    d.text(left - 16, y + 6, t.toFixed(2), 17, { face: "mono", align: "end" });
  });
  d.line(left, top, left, bottom, C.rule);
  d.line(left, bottom, right, bottom, C.rule);
  data.loops.forEach((l) =>
    d.text(getX(l), 526, String(l), 18, { face: "mono", align: "middle" }),
  );
  d.text(
    (left + right) / 2,
    559,
    parallel ? "Loop factor" : "Loop factor · log₂ spacing",
    20,
    { align: "middle", color: C.muted },
  );
  Object.entries(data.series).forEach(([name, values], i) => {
    const last = step === 0 ? (parallel ? 2 : 3) : values.length;
    const pts: Point[] = values
      .slice(0, last)
      .map((v, j) => [getX(data.loops[j]), getY(v)]);
    d.path(pts, colors[i], 2.8);
    pts.slice(1).forEach(([x, y]) => marker(d, x, y, i, colors[i]));
    marker(d, 915, 309 + i * 44, i, colors[i]);
    d.text(939, 316 + i * 44, name, 22);
  });
  d.circle(left, getY(Object.values(data.series)[0][0]), 6.5, C.navy);
  d.line(882, 241, 882, 554);
  d.label(908, 257, parallel ? "TRANSITION" : "SCHEDULE", C.blue);
  d.lines(
    909,
    parallel ? 470 : 430,
    wrap(
      parallel
        ? "All three meet at the vanilla baseline at L = 1."
        : "At fixed data, extra loops spend more training FLOPs.",
      24,
    ),
    20,
    26,
    { color: C.muted },
  );
}

export function ladder(d: Drawing) {
  d.label(72, 236, "MODEL");
  d.label(241, 236, "PARAMETERS (MILLIONS)");
  d.label(873, 236, "TRAINING ALLOCATION", C.blue);
  const scale = 0.405;
  models.forEach((m, i) => {
    const y = 263 + 42 * i;
    d.text(73, y + 16, m.model, 22, { face: "mono" });
    d.rect(243, y, m.budget * scale, 19, C.blue);
    d.rect(243 + m.budget * scale, y, (m.total - m.budget) * scale, 19, C.gold);
    d.text(253 + m.total * scale, y + 16, m.total.toFixed(1), 17, {
      face: "mono",
    });
  });
  d.rect(74, 547, 15, 15, C.blue);
  d.text(98, 560, "Budget parameters", 19);
  d.rect(321, 547, 15, 15, C.gold);
  d.text(345, 560, "Input embedding", 19);
  d.line(847, 230, 847, 560);
  d.text(872, 293, "D = TPP × P", 35, { face: "serif" });
  d.lines(
    873,
    349,
    ["1B label, TPP 40", "967.311M × 40", "≈ 38.7B tokens"],
    23,
    36,
  );
  d.lines(873, 493, ["DCLM validation", "≈ 41M scored tokens"], 20, 30, {
    color: C.muted,
  });
}

export function decisions(d: Drawing) {
  const rows = [
    [
      "Stored parameters",
      "Full-Stack",
      "Deep reuse can win at fixed size and training data.",
    ],
    [
      "Training FLOPs",
      "Middle-Stack",
      "Concentrate extra passes in the middle region.",
    ],
    [
      "Serial decoding",
      "Normalized shifted PLT",
      "Batch loop stages and measure latency on hardware.",
    ],
  ];
  d.label(73, 249, "SCARCE RESOURCE");
  d.label(390, 249, "DESIGN TO TEST");
  d.label(805, 249, "REASON");
  rows.forEach(([a, b, c], i) => {
    const y = 267 + i * 84;
    d.line(72, y, 1208, y);
    d.text(74, y + 43, a, 26, { face: "serif" });
    d.text(390, y + 43, b, 26, { bold: true });
    d.lines(805, y + 30, wrap(c, 36), 19, 24, { color: C.muted });
  });
  d.rect(72, 527, 1137, 47, C.navy);
  d.text(
    90,
    558,
    "Study boundary   /   dense, from-scratch models through the 1B label; primarily likelihood evaluation.",
    20,
    { color: C.white },
  );
}

export function config(d: Drawing) {
  const cols = [73, 244, 398, 548, 709, 913, 1198];
  const headers = [
    "Label",
    "Blocks",
    "Width",
    "MLP",
    "Q / KV",
    "Budget M",
    "Total M",
  ];
  headers.forEach((v, i) =>
    d.text(cols[i], 256, v, 19, {
      face: "mono",
      bold: true,
      align: i > 0 ? "end" : "start",
      color: C.blue,
    }),
  );
  models.forEach((m, i) => {
    const y = 273 + 43 * i;
    d.line(72, y, 1203, y);
    [
      m.model,
      m.blocks,
      m.width,
      m.mlp,
      m.q + " / " + m.kv,
      m.budget.toFixed(3),
      m.total.toFixed(3),
    ].forEach((v, j) =>
      d.text(cols[j], y + 29, String(v), 22, {
        align: j > 0 ? "end" : "start",
        face: j > 0 ? "mono" : "serif",
      }),
    );
  });
  d.text(
    73,
    569,
    "Budget counts exclude the input embedding. Adding loops reuses physical blocks.",
    20,
    { color: C.muted },
  );
}

export function metrics(d: Drawing) {
  const rows = [
    ["Language modeling", "BPB ↓", "−Σ log p(token) / (ln 2 × scored bytes)"],
    [
      "Math and code",
      "Reference BPB ↓",
      "Teacher-force the reference solution or program.",
    ],
    [
      "Multiple choice",
      "Ranked accuracy ↑",
      "Choose the option with minimum mean NLL per token.",
    ],
  ];
  rows.forEach(([name, unit, definition], i) => {
    const y = 249 + i * 101;
    d.line(73, y, 1205, y);
    d.text(75, y + 45, name, 29, { face: "serif" });
    d.text(391, y + 44, unit, 24, { bold: true });
    d.lines(732, y + 34, wrap(definition, 41), 20, 28);
  });
  d.text(
    75,
    568,
    "Figure 1 averages NLL-ranked accuracy over eight tasks with equal weight per task.",
    20,
    { color: C.muted },
  );
}

export function bibliography(d: Drawing, ids: string[]) {
  ids.forEach((id, i) => {
    const ref = references.find((r) => r.id === id)!;
    const y = 226 + i * 113;
    const author = ref.authors[0].split(" ").at(-1)!;
    d.line(72, y, 1207, y);
    d.label(73, y + 31, ref.role.toUpperCase(), C.blue, 15);
    d.text(73, y + 67, author + " et al. · " + ref.year, 23, { face: "serif" });
    const title = wrap(ref.title, 64);
    d.lines(376, y + 36, title, 23, 27, { bold: true });
    d.text(377, y + 92, ref.edition + "  /  arXiv:" + ref.arxiv, 17, {
      face: "mono",
      color: C.blue,
      href: "https://arxiv.org/abs/" + ref.arxiv,
    });
  });
}
