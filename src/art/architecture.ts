import { C, Drawing, wrap } from "./drawing.ts";

export function scaling(d: Drawing, step: number) {
  d.label(70, 244, "MODEL");
  d.label(330, 244, "STORED PARAMETERS");
  d.label(790, 244, "TRAINING TOKENS");
  const rows = [
    { name: "Gopher", parameters: 280, tokens: 300, y: 307 },
    { name: "Chinchilla", parameters: 70, tokens: 1400, y: 437 },
  ];
  rows.slice(0, step + 1).forEach(({ name, parameters, tokens, y }) => {
    d.line(70, y - 38, 1208, y - 38);
    d.text(70, y + 12, name, 36, { face: "serif" });
    d.text(330, y, parameters + " billion", 25, { bold: true });
    d.rect(330, y + 18, (370 * parameters) / 280, 18, C.blue);
    d.text(790, y, tokens === 1400 ? "1.4 trillion" : "300 billion", 25, {
      bold: true,
    });
    d.rect(790, y + 18, (360 * tokens) / 1400, 18, C.gold, C.ochre, 0.8);
  });
  d.label(70, 546, "MATCHED TRAINING COMPUTE", C.blue);
  d.text(390, 546, "Each column has its own zero-based scale.", 20, {
    color: C.muted,
  });
}

export function methods(d: Drawing, step: number) {
  const rows = [
    ["Route", "Expert selection", "All experts remain stored."],
    ["Distill", "Teacher targets", "The student must learn the transfer."],
    ["Compress", "Weight precision", "Useful speed gains depend on kernels."],
    ["Reuse", "Weight sharing", "Another pass adds computation."],
  ];
  d.label(72, 240, "METHOD");
  d.label(346, 240, "MECHANISM");
  d.label(830, 240, "TRADE-OFF");
  rows.forEach(([name, mechanism, trade], i) => {
    const y = 256 + i * 75,
      active = step === i;
    if (active) d.rect(62, y, 1156, 66, C.ice);
    d.line(62, y, 1218, y);
    d.text(74, y + 41, name, 31, { face: "serif", bold: active });
    d.text(346, y + 40, mechanism, 23);
    d.text(830, y + 39, trade, 19, { color: C.muted });
    const x = 598,
      cy = y + 33;
    if (i === 0) {
      d.circle(x, cy, 7, C.navy);
      [-16, 0, 16].forEach((dy, k) => {
        d.line(
          x + 7,
          cy,
          x + 76,
          cy + dy,
          k === 1 ? C.blue : C.rule,
          k === 1 ? 3 : 1,
        );
        d.rect(x + 76, cy + dy - 5, 28, 10, k === 1 ? C.gold : C.pale);
      });
    } else if (i === 1) {
      d.rect(x, cy - 13, 34, 26, C.navy);
      d.arrow([
        [x + 40, cy],
        [x + 82, cy],
      ]);
      d.rect(x + 90, cy - 8, 20, 16, C.gold, C.ochre);
    } else if (i === 2) {
      for (let j = 0; j < 8; j++) d.rect(x + j * 7, cy - 10, 5, 20, C.blue);
      d.arrow(
        [
          [x + 60, cy],
          [x + 84, cy],
        ],
        C.muted,
        2,
        6,
      );
      for (let j = 0; j < 3; j++)
        d.rect(x + 91 + j * 7, cy - 10, 5, 20, C.gold, C.ochre, 0.5);
    } else {
      d.node(x + 32, cy - 11, 48, 24, "W", false, 16);
      d.arrow(
        [
          [x + 80, cy],
          [x + 104, cy],
          [x + 104, cy - 22],
          [x + 56, cy - 22],
          [x + 56, cy - 12],
        ],
        C.blue,
        2,
        6,
      );
    }
  });
}

export function depth(d: Drawing, step: number) {
  d.label(76, 250, "STORED TRANSFORMER BLOCKS");
  d.model(
    65,
    265,
    655,
    273,
    step === 0 ? "untied" : step === 1 ? "shared" : "running",
  );
  d.line(742, 237, 742, 544, C.rule);
  d.label(793, 253, "UNIQUE BLOCK WEIGHT SETS");
  d.text(788, 340, step === 0 ? "100" : "25", 91, { face: "serif" });
  d.label(793, 390, "EXECUTION TRACE");
  const count = step === 2 ? 4 : 1;
  for (let i = 0; i < count; i++) {
    const x = 791 + 100 * i;
    d.node(x, 413, 85, 53, step === 0 ? "1–100" : "1–25", i === count - 1, 22);
    if (i < count - 1)
      d.arrow(
        [
          [x + 85, 439],
          [x + 98, 439],
        ],
        C.blue,
        2,
        5,
      );
  }
  d.text(
    791,
    511,
    step === 1 ? "First visit to the tied stack" : "100 block applications",
    28,
    { face: "serif", italic: true },
  );
  if (step === 2)
    d.text(791, 549, "Untied alternative: 100 distinct blocks × 1.", 18, {
      color: C.muted,
    });
  d.text(
    76,
    555,
    step === 0
      ? "Four groups of 25 distinct slabs"
      : "One physical stack of 25 slabs",
    19,
    { color: C.muted },
  );
}

export function block(d: Drawing, step: number) {
  d.label(73, 248, "RESIDUAL STREAM");
  d.label(914, 248, "INSIDE ONE SHARED BLOCK");
  const y = 330,
    w1 = 236,
    w2 = 221;
  d.text(77, y + 10, "X", 35, { face: "serif", italic: true });
  d.arrow([
    [107, y],
    [153, y],
  ]);
  d.node(155, y - 27, 113, 54, "RMSNorm", step === 1, 20);
  d.arrow([
    [268, y],
    [303, y],
  ]);
  d.node(305, y - 27, w1, 54, "GQA attention", step === 1, 23);
  d.arrow([
    [541, y],
    [584, y],
  ]);
  d.circle(606, y, 21, step === 1 ? C.gold : C.white, C.navy, 2);
  d.text(606, y + 8, "+", 26, { align: "middle" });
  d.arrow(
    [
      [126, y],
      [126, 277],
      [606, 277],
      [606, 307],
    ],
    C.mid,
    2.4,
  );
  d.arrow([
    [628, y],
    [697, y],
  ]);
  d.node(699, y - 27, 112, 54, "RMSNorm", step === 2, 20);
  d.arrow([
    [811, y],
    [846, y],
  ]);
  d.node(848, y - 27, w2, 54, "SwiGLU MLP", step === 2, 23);
  d.arrow([
    [1069, y],
    [1110, y],
  ]);
  d.circle(1132, y, 21, step === 2 ? C.gold : C.white, C.navy, 2);
  d.text(1132, y + 8, "+", 26, { align: "middle" });
  d.arrow(
    [
      [657, y],
      [657, 277],
      [1132, 277],
      [1132, 307],
    ],
    C.mid,
    2.4,
  );
  d.text(656, y + 34, "U", 23, { face: "serif", italic: true });
  d.arrow([
    [1154, y],
    [1201, y],
  ]);
  if (step < 3) {
    const detailY = 466;
    d.line(73, 397, 1206, 397);
    d.label(
      73,
      428,
      [
        "TOKEN EMBEDDING",
        "INSIDE GROUPED-QUERY ATTENTION",
        "INSIDE THE POSITION-WISE SwiGLU",
      ][step],
      C.blue,
    );
    if (step === 0) {
      ["t₁", "t₂", "t₃"].forEach((t, i) =>
        d.node(74 + 83 * i, detailY, 65, 48, t, false, 23),
      );
      d.arrow([
        [321, 490],
        [382, 490],
      ]);
      d.node(386, detailY, 226, 48, "Lookup per token", true);
      d.arrow([
        [616, 490],
        [680, 490],
      ]);
      d.text(703, 497, "X ∈ ℝᴺˣᵈ", 32, { face: "serif" });
      d.text(
        74,
        559,
        "One residual vector per position enters the first block.",
        19,
        { color: C.muted },
      );
    } else if (step === 1) {
      d.node(75, detailY, 176, 52, "norm(X)", false);
      d.arrow([
        [251, 492],
        [310, 492],
      ]);
      d.node(314, detailY, 234, 52, "Q, K, V projections", true);
      d.arrow([
        [548, 492],
        [608, 492],
      ]);
      d.text(624, 484, "Rotate Q and K. Mask future positions.", 23, {
        face: "serif",
      });
      d.text(
        624,
        516,
        "Softmax weights mix V before the output projection.",
        20,
      );
      d.text(
        75,
        559,
        "Q/KV head counts at 1B: 16 / 2. Each head has width 128.",
        19,
        { color: C.muted },
      );
    } else {
      d.node(75, 447, 251, 48, "SiLU(gate projection)", true, 20);
      d.node(75, 510, 251, 48, "Up projection", false, 20);
      d.arrow([
        [326, 471],
        [376, 471],
        [399, 498],
      ]);
      d.arrow([
        [326, 534],
        [376, 534],
        [399, 507],
      ]);
      d.circle(425, 503, 21, C.gold, C.ochre);
      d.text(425, 511, "×", 25, { align: "middle" });
      d.arrow([
        [449, 503],
        [512, 503],
      ]);
      d.node(516, 477, 225, 52, "Down projection", true);
      d.arrow([
        [741, 503],
        [801, 503],
      ]);
      d.text(817, 511, "Update at one token", 26, { face: "serif" });
    }
    return;
  }
  const cards = [
    [
      "Normalized projections",
      "Q, K, V from the input stream",
      "RoPE on Q and K · causal mask",
    ],
    [
      "Attention residual",
      "U = X + Attn(norm X)",
      "16 Q heads share 2 KV heads at 1B",
    ],
    [
      "MLP residual",
      "T(X) = U + MLP(norm U)",
      "Gated features · output projection",
    ],
  ];
  cards.forEach(([a, b, c], i) => {
    const x = 73 + 385 * i;
    d.line(
      x,
      403,
      x + 353,
      403,
      (step === 1 && i < 2) || (step === 2 && i === 2) ? C.ochre : C.rule,
      2,
    );
    d.label(x, 432, a.toUpperCase(), C.blue, 15);
    d.text(x, 474, b, 22, { face: "serif" });
    d.text(x, 506, c, 17, { color: C.muted });
  });
  if (step === 3)
    d.arrow(
      [
        [1191, y + 8],
        [1191, 560],
        [49, 560],
        [49, 365],
        [94, 365],
        [94, 351],
      ],
      C.blue,
      3,
    );
}

const componentRows = [
  { name: "Joint block", visits: ["A", "M", "A", "M"] },
  { name: "Attention-only", visits: ["A", "A", "M"] },
  { name: "MLP-only", visits: ["A", "M", "M"] },
  { name: "Independent", visits: ["A", "A", "M", "M"] },
];
const scheduleRows = [
  { name: "Full-Stack", visits: "ABCDEFABCDEF".split("") },
  { name: "Per-Layer", visits: "AABBCCDDEEFF".split("") },
  { name: "Middle-Stack", visits: "ABCDCDEF".split("") },
  { name: "Middle-Layer", visits: "ABCCDDEF".split("") },
];

export function traces(d: Drawing, step: number, schedule: boolean) {
  const rows = schedule ? scheduleRows : componentRows;
  if (step < rows.length) {
    const { name, visits } = rows[step];
    d.label(73, 252, schedule ? "BLOCK SCHEDULE" : "RESIDUAL MAPS", C.blue);
    d.text(72, 320, name, 51, { face: "serif" });
    d.label(965, 252, "BLOCK OR SUBLAYER CALLS");
    d.text(966, 319, String(visits.length), 54, { face: "serif" });
    const cell = Math.min(143, Math.floor(1100 / visits.length)),
      gap = 8;
    const seen = new Set<string>();
    visits.forEach((letter, k) => {
      const x = 74 + k * cell,
        repeated = seen.has(letter);
      seen.add(letter);
      d.rect(
        x,
        369,
        cell - gap,
        77,
        repeated ? C.gold : C.pale,
        repeated ? C.ochre : C.mid,
      );
      d.text(x + (cell - gap) / 2, 420, letter, 40, {
        align: "middle",
        face: "serif",
      });
      d.text(x + (cell - gap) / 2, 476, String(k + 1), 17, {
        align: "middle",
        face: "mono",
        color: C.muted,
      });
    });
    d.rect(75, 531, 17, 17, C.gold, C.ochre);
    d.text(104, 546, "Repeat visit", 20);
    d.text(
      343,
      546,
      schedule
        ? "Read A–F as six distinct weight sets."
        : "A mixes tokens. M transforms features within one token.",
      21,
      { color: C.muted },
    );
    return;
  }
  d.label(72, 245, schedule ? "SCHEDULE" : "COMPONENT CHOICE");
  d.label(345, 245, "EXECUTION ORDER  →");
  d.label(1110, 245, "CALLS");
  rows.forEach(({ name, visits }, i) => {
    const y = 265 + i * 70,
      active = step === i || step === 4;
    d.line(70, y, 1209, y);
    d.text(74, y + 42, name, 26, {
      face: "serif",
      bold: step === i,
      color: active ? C.ink : C.muted,
    });
    const seen = new Set<string>(),
      cell = schedule ? 58 : 116;
    visits.forEach((letter, k) => {
      const x = 347 + k * (cell + 4),
        again = seen.has(letter);
      seen.add(letter);
      const fill = active ? (again ? C.gold : C.pale) : C.ice;
      d.rect(x, y + 12, cell, 42, fill, active ? C.mid : C.rule, 0.9);
      d.text(x + cell / 2, y + 41, letter, 23, {
        align: "middle",
        face: "mono",
        color: active ? C.ink : C.muted,
        bold: again,
      });
    });
    d.text(1133, y + 41, String(visits.length), 24, {
      face: "mono",
      align: "middle",
    });
  });
  d.rect(72, 559, 15, 15, C.gold, C.ochre, 0.7);
  d.text(99, 572, "A second visit reuses the first visit’s weights.", 18, {
    color: C.muted,
  });
  if (!schedule)
    d.text(708, 572, "A = attention     M = MLP", 18, {
      face: "mono",
      color: C.muted,
    });
}

export function adapter(d: Drawing, step: number) {
  d.label(72, 248, "ONE ADAPTED PROJECTION");
  d.text(73, 353, "x", 38, { face: "serif", italic: true });
  d.arrow([
    [112, 340],
    [277, 340],
  ]);
  d.node(280, 307, 222, 66, "Shared W", step === 0, 29);
  d.arrow([
    [502, 340],
    [715, 340],
  ]);
  d.circle(740, 340, 23, C.white, C.navy, 2);
  d.text(740, 349, "+", 30, { align: "middle" });
  d.arrow([
    [763, 340],
    [844, 340],
  ]);
  d.text(856, 350, "y", 36, { face: "serif", italic: true });
  if (step >= 1) {
    d.arrow(
      [
        [182, 340],
        [182, 462],
        [274, 462],
      ],
      C.blue,
    );
    if (step === 2) {
      for (const x of [278, 485])
        for (const off of [14, 7])
          d.rect(x + off, 435 - off, 126, 54, C.pale, C.mid);
    }
    d.node(278, 435, 126, 54, "A(ℓ)", true, 27);
    d.arrow([
      [404, 462],
      [482, 462],
    ]);
    d.node(485, 435, 126, 54, "B(ℓ)", true, 27);
    d.arrow(
      [
        [611, 462],
        [740, 462],
        [740, 364],
      ],
      C.blue,
    );
    d.text(339, 523, "r × dᵢₙ", 22, { align: "middle" });
    d.text(548, 523, "dₒᵤₜ × r", 22, { align: "middle" });
  }
  d.line(910, 244, 910, 541);
  d.label(947, 275, "EFFECTIVE WEIGHT", C.blue);
  d.text(946, 327, "W(ℓ) = W + (α/r) Δ(ℓ)", 26, { face: "serif" });
  d.text(946, 364, "Δ(ℓ) = B(ℓ) A(ℓ)", 26, { face: "serif" });
  d.lines(
    948,
    418,
    wrap(
      step === 2
        ? "A distinct factor pair for each loop, one shared base for all."
        : "Every loop uses the same base projection.",
      24,
    ),
    21,
    29,
  );
  d.text(948, 539, "rank Δ(ℓ) ≤ r", 24, { face: "serif", italic: true });
}

export function mixer(d: Drawing, step: number) {
  d.label(73, 248, "LOOP × COMPONENT");
  const side = 64,
    x0 = 166,
    y0 = 300;
  for (let col = 0; col < 3; col++)
    d.text(x0 + side * (col + 0.5), y0 - 13, "j = " + (col + 1), 16, {
      face: "mono",
      align: "middle",
    });
  for (let row = 0; row < 3; row++) {
    d.text(78, y0 + row * side + 39, "ℓ = " + (row + 1), 19, { face: "mono" });
    for (let col = 0; col < 3; col++) {
      const selected = row === 1 && (step > 0 || col === row);
      d.rect(
        x0 + col * side,
        y0 + row * side,
        side - 3,
        side - 3,
        selected ? C.gold : C.ice,
        C.rule,
      );
      const symbol =
        step === 0
          ? row === col
            ? "1"
            : "0"
          : (step === 2 ? "p" : "m") +
            ["₁", "₂", "₃"][row] +
            ["₁", "₂", "₃"][col];
      d.text(x0 + (col + 0.5) * side - 2, y0 + row * side + 38, symbol, 24, {
        align: "middle",
        face: "serif",
      });
    }
  }
  d.arrow([
    [366, 395],
    [444, 395],
  ]);
  d.label(466, 277, "ROW 2 WEIGHTS THE POOL", C.blue);
  for (let j = 0; j < 3; j++) {
    const x = 470 + j * 119,
      on = step > 0 || j === 1;
    d.rect(x, 333, 98, 81, on ? C.pale : C.ice, C.rule);
    d.text(x + 49, 383, ["B₁A₁", "B₂A₂", "B₃A₃"][j], 26, {
      face: "serif",
      align: "middle",
    });
    if (on)
      d.arrow(
        [
          [x + 49, 414],
          [x + 49, 437],
          [640, 437],
          [640, 462],
        ],
        C.blue,
        1.8,
        6,
      );
  }
  d.node(541, 466, 202, 54, "ΔW₂", true, 29);
  d.line(866, 248, 866, 544);
  d.label(898, 277, step === 2 ? "ROW-WISE SOFTMAX" : "LOOP MATRIX", C.blue);
  d.text(
    897,
    341,
    step === 2 ? "pℓⱼ = softmax(Sℓ,:)ⱼ" : "ΔWℓ = Σⱼ mℓⱼ BⱼAⱼ",
    29,
    { face: "serif" },
  );
  if (step === 2) {
    d.node(903, 512, 75, 37, "S₂,:", false, 20);
    d.arrow(
      [
        [978, 530],
        [1004, 530],
      ],
      C.blue,
      2,
      6,
    );
    d.node(1008, 512, 111, 37, "softmax", true, 19);
    d.arrow(
      [
        [1119, 530],
        [1148, 530],
      ],
      C.blue,
      2,
      6,
    );
    d.text(1155, 537, "p₂,:", 23, { face: "serif" });
  }
  d.lines(
    899,
    step === 2 ? 387 : 405,
    wrap(
      step === 2
        ? "Each row sums to one. The mixture can still span several low-rank components."
        : "Learn L × L coefficients. Each loop can use more than one component.",
      25,
    ),
    22,
    29,
  );
}

export function attention(d: Drawing) {
  const ys = [277, 373, 469];
  d.node(73, 346, 151, 57, "norm(X)", false, 25);
  ys.forEach((y, i) => {
    d.arrow([
      [224, 374],
      [251, 374],
      [251, y],
      [278, y],
    ]);
    d.node(282, y - 25, 88, 50, ["Q", "K", "V"][i], i < 2, 25);
    if (i < 2) {
      d.arrow([
        [370, y],
        [414, y],
      ]);
      d.node(418, y - 25, 120, 50, "RoPE", false, 22);
      d.arrow(
        [
          [538, y],
          [567, y],
          [567, 326],
          [600, 326],
        ],
        C.mid,
        2,
      );
    }
  });
  d.node(603, 295, 247, 62, "QKᵀ / √128", false, 27);
  d.arrow([
    [850, 326],
    [905, 326],
  ]);
  d.node(909, 295, 279, 62, "Mask → softmax", true, 25);
  d.arrow([
    [1048, 358],
    [1048, 425],
  ]);
  d.arrow([
    [370, 469],
    [665, 469],
    [665, 453],
    [912, 453],
  ]);
  d.node(917, 428, 270, 53, "Weighted values", false, 24);
  d.text(73, 551, "Per-head output", 25, { face: "serif", italic: true });
  d.text(
    278,
    550,
    "Attention weights sum to one over allowed key positions. Concatenate heads and project to d.",
    21,
  );
}
