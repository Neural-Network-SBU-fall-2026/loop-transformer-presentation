import { C, Drawing, wrap } from "./drawing.ts";

export function dependency(d: Drawing, step: number) {
  const xs = [232, 420, 608],
    ys = [306, 396, 486];
  d.label(73, 242, "LOOP");
  d.label(215, 242, "CACHED");
  d.label(392, 242, "CURRENT");
  d.label(577, 242, "NEXT");
  ["n − 1", "n", "n + 1"].forEach((t, i) =>
    d.text(xs[i], 272, t, 20, { face: "serif", align: "middle" }),
  );
  d.rect(
    370,
    279,
    100,
    236,
    step === 2 ? C.ice : "none",
    step === 2 ? C.blue : "none",
    1.4,
  );
  ys.forEach((y, r) => {
    d.label(77, y + 7, "ℓ = " + (r + 1));
    xs.forEach((x, c) => {
      if (r < 2 && c < 2) {
        const nx = step === 0 ? x : xs[c + 1];
        const endY = ys[r + 1];
        const dir = step === 0 ? 0 : 20;
        d.arrow(
          [
            [x + dir, y + 16],
            [nx - dir, endY - 18],
          ],
          (c === 0 && step > 0) || (c === 1 && step === 0) ? C.blue : C.rule,
          2.8,
          9,
        );
      }
    });
  });
  ys.forEach((y) =>
    xs.forEach((x, c) => {
      d.circle(
        x,
        y,
        15,
        c === 1 ? C.gold : c === 0 ? C.blue : C.paper,
        c === 2 ? C.rule : C.navy,
        2,
      );
    }),
  );
  d.text(75, 552, "Each edge carries one cross-loop hidden state.", 18, {
    color: C.muted,
  });
  d.line(705, 238, 705, 550);
  d.label(
    749,
    269,
    ["SAME-TOKEN RECURRENCE", "SHIFTED RE-INJECTION", "STEADY-STATE DECODING"][
      step
    ],
    C.blue,
  );
  d.text(
    747,
    333,
    [
      "hₙ⁽ˡ⁻¹⁾ → loop ℓ at n",
      "bₙ⁽ˡ⁾ = eₙ + hₙ₋₁⁽ˡ⁻¹⁾",
      "[bₙ⁽¹⁾, …, bₙ⁽ᴸ⁾] → Fθ",
    ][step],
    34,
    { face: "serif" },
  );
  const lines = [
    "At a fixed position, each call must finish before the next one starts.",
    "Cache the preceding token’s state. At position one, the missing state is zero.",
    "Stack loop inputs along the batch dimension. The last loop predicts the next token.",
  ];
  d.lines(750, 399, wrap(lines[step], 37), 23, 32);
  d.text(750, 538, "First loop always receives eₙ.", 20, {
    italic: true,
    face: "serif",
  });
}

export function gate(d: Drawing, step: number) {
  d.label(72, 244, "INCOMING STREAMS");
  d.label(418, 244, "FEATURE AXIS");
  d.label(800, 244, "INTERFACE");
  const ys = [319, 433],
    names = ["Current embedding", "Shifted hidden state"],
    sym = ["eₙ", "rₙ"];
  ys.forEach((y, i) => {
    d.text(74, y - 8, names[i], 25, { face: "serif" });
    d.text(77, y + 23, sym[i], 24, {
      face: "serif",
      italic: true,
      color: C.blue,
    });
    d.arrow([
      [302, y],
      [388, y],
    ]);
    d.node(391, y - 29, 217, 58, step ? "RMSNorm" : "Identity", step > 0, 23);
    d.arrow(
      [
        [610, y],
        [663, y],
        [696, 374],
      ],
      C.blue,
    );
  });
  d.node(700, 343, 150, 62, step === 2 ? "Gate g" : "Add", step === 2, 26);
  d.arrow([
    [852, 374],
    [906, 374],
  ]);
  d.text(
    920,
    383,
    ["eₙ + rₙ", "ēₙ + r̄ₙ", "g ⊙ ēₙ + (1−g) ⊙ r̄ₙ"][step],
    step === 2 ? 27 : 33,
    { face: "serif" },
  );
  d.line(74, 489, 1207, 489);
  d.text(74, 529, "rₙ = hₙ₋₁⁽ˡ⁻¹⁾", 24, { face: "serif" });
  d.text(393, 529, "RMSNorm(x) = x / √(meanᵢ xᵢ² + ε)", 25, { face: "serif" });
  d.text(901, 529, "g = ½  or  g ∈ [0,1]ᵈ", 22, { face: "serif" });
}

export function cache(d: Drawing, step: number) {
  const start = 250,
    cell = 31;
  d.label(74, 245, "CACHE OWNER");
  d.label(start, 245, "PAST TOKEN POSITIONS  →");
  for (let row = 0; row < 3; row++) {
    const y = 284 + row * 79;
    d.text(75, y + 26, "Loop " + (row + 1), 24, { face: "serif" });
    for (let j = 0; j < 13; j++) {
      const visible = row === 0 || (step >= 1 && j >= 9);
      d.rect(
        start + j * cell,
        y,
        cell - 3,
        37,
        visible ? (row === 0 ? C.blue : C.gold) : C.paper,
        visible ? (row === 0 ? C.navy : C.ochre) : C.grid,
      );
    }
  }
  d.text(74, 531, "Window lengths in the diagram are illustrative.", 17, {
    color: C.muted,
  });
  d.line(690, 238, 690, 555);
  d.label(733, 257, "ORIGINAL PLT", C.blue);
  d.text(
    732,
    307,
    [
      "One full-context cache",
      "Add loop-local context",
      "Mix attention outputs",
    ][step],
    34,
    { face: "serif" },
  );
  if (step === 2) {
    d.node(735, 338, 159, 49, "Global output", false, 20);
    d.node(735, 411, 159, 49, "Local output", true, 20);
    d.arrow(
      [
        [897, 362],
        [960, 362],
        [1000, 389],
      ],
      C.blue,
      2.4,
    );
    d.arrow(
      [
        [897, 435],
        [960, 435],
        [1000, 407],
      ],
      C.ochre,
      2.4,
    );
    d.text(914, 348, "1−g", 18, { face: "serif" });
    d.text(918, 428, "g", 18, { face: "serif" });
    d.circle(1024, 398, 22, C.white, C.navy, 2);
    d.text(1024, 407, "+", 28, { align: "middle" });
    d.arrow([
      [1048, 398],
      [1093, 398],
    ]);
    d.text(1103, 406, "Y per head", 20, { face: "serif" });
  } else
    d.lines(
      734,
      363,
      wrap(
        [
          "The first pass supplies global keys and values to the later loops.",
          "A window of w recent positions preserves the later loop’s own keys and values.",
          "A query attends to global and local keys separately. A learned gate mixes these outputs per head.",
        ][step],
        39,
      ),
      21,
      28,
    );
  d.text(733, 490, step ? "O(ND + (L−1)wD)" : "Global part: O(ND)", 29, {
    face: "serif",
  });
  d.text(734, 535, "Separate full caches cost O(LND).", 20, { color: C.muted });
}

export function gateDetail(d: Drawing) {
  const boxes = [
    [75, 250, "[ē, r̄]", "2d inputs"],
    [380, 195, "Wdown", "8 features"],
    [628, 196, "Wup + b", "d logits"],
    [884, 300, "Sigmoid", "d gate coefficients"],
  ] as const;
  boxes.forEach(([x, w, title, desc], i) => {
    d.node(x, 302, w, 78, title, i === 1, 31);
    d.text(x + w / 2, 418, desc, 21, { align: "middle" });
    if (i < 3)
      d.arrow([
        [x + w + 4, 341],
        [boxes[i + 1][0] - 6, 341],
      ]);
  });
  d.label(76, 257, "CONCATENATE THE TWO NORMALIZED d-VECTORS", C.blue);
  d.line(75, 463, 1202, 463);
  d.text(75, 515, "25d parameters", 36, { face: "serif" });
  d.text(
    397,
    512,
    "16d + 8d weights and d biases, shared across all loops.",
    23,
  );
}

export function frontier(d: Drawing, step: number) {
  const cards = [
    {
      x: 75,
      w: 325,
      n: "Vanilla runs",
      eq: "L(x) = Ax⁻ᵅ + E",
      body: ["x counts tokens or FLOPs.", "Fit one resource at a time."],
    },
    {
      x: 475,
      w: 325,
      n: "Observed looped run",
      eq: "(x′, L′)",
      body: ["Measure its actual cost x′", "and its validation BPB L′."],
    },
    {
      x: 875,
      w: 325,
      n: "Equivalent vanilla cost",
      eq: "x* = [A/(L′ − E)]¹⁄ᵅ",
      body: ["Invert the fit at L′.", "Compare x* with x′."],
    },
  ];
  cards.forEach(({ x, w, n, eq, body }, i) => {
    const on = i <= step;
    d.line(x, 258, x + w, 258, on ? C.blue : C.rule, on ? 3 : 1);
    d.text(x, 307, n, 26, { face: "serif" });
    d.rect(x, 335, w, 72, i === step ? C.gold : C.ice);
    d.text(x + w / 2, 381, eq, 29, { face: "serif", align: "middle" });
    d.lines(x, 453, body, 20, 29, { color: C.muted });
    if (i < 2)
      d.arrow(
        [
          [x + w + 9, 371],
          [x + w + 61, 371],
        ],
        i < step ? C.blue : C.rule,
      );
  });
  d.text(
    75,
    553,
    step === 2
      ? "Efficiency gain = x* / x′"
      : "Target quality is the same in both cost estimates.",
    step === 2 ? 32 : 22,
    { face: "serif", italic: true },
  );
}
