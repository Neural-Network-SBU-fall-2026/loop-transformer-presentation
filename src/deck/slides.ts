export const identity = {
  university: "Shahid Beheshti University",
  course: "Neural Networks",
  presenter: "Alireza Kamarzardi",
  instructor: "Saeed Reza Kheradpisheh",
  email: "a.kamarzardi@mail.sbu.ac.ir",
  term: "Fall 2026",
};

export type Step = [label: string, caption: string];
export interface Slide {
  id: string;
  section: string;
  title: string;
  lead: string;
  steps: Step[];
  source: string;
  refs: string[];
  seconds: number;
  cue: string;
  notes: string;
  still?: number;
}

export const slides: Slide[] = [
  {
    id: "cover",
    section: "Research seminar",
    title: "How to Loop Your Transformer",
    lead: "Loop scaling, specialization, and parallel inference",
    steps: [],
    source: "Ekbote et al. · arXiv:2610.40325v1 · October 2026 preprint",
    refs: ["primary"],
    seconds: 25,
    cue: "Let the audience trace the return path on the right.",
    notes:
      "You have room for twenty-five Transformer blocks. What can a model gain by running them four times? Ekbote and colleagues turn that question into a controlled experiment. Follow one token from the training budget to its next prediction, and keep track of what the model stores and what it executes.",
  },
  {
    id: "scale",
    section: "01 / The scaling budget",
    title: "What does another unit of compute buy?",
    lead: "A fixed training budget admits very different allocations of parameters and tokens.",
    steps: [
      ["Capacity", "Gopher spent much of its budget on stored capacity."],
      [
        "Allocation",
        "Chinchilla spent the same training compute on a smaller model and more tokens.",
      ],
    ],
    source: "Kaplan et al. (2020) · Hoffmann et al. (2022), Table 1 and §4",
    refs: ["scaling", "compute"],
    seconds: 70,
    cue: "Reveal the second row. Ask which column measures work done on one token.",
    notes:
      "Scaling laws became a practical design tool because held-out cross-entropy changes predictably across families of training runs. Kaplan and colleagues measured empirical power laws as they varied model size, data, and training compute. An engineer with a fixed compute allocation still has to decide how to spend it. Compare Gopher with Chinchilla. Gopher used 280 billion parameters and 300 billion tokens. Chinchilla used 70 billion parameters and 1.4 trillion tokens on roughly the same training compute budget. The smaller model performed better across a broad set of evaluations in that study. Read across each row before comparing the rows. These numbers describe two training runs. Now imagine keeping the parameter count fixed and giving each token a longer computation. How would you represent that choice on this diagram?",
  },
  {
    id: "methods",
    section: "01 / The scaling budget",
    title: "Which resource are we trying to save?",
    lead: "Follow what happens to a token, a weight, or a training target in each design.",
    steps: [
      [
        "Route",
        "A router activates selected experts per token. The other weights still occupy storage.",
      ],
      [
        "Distill",
        "A student learns from a teacher’s output distribution. Training must supply the teacher signal.",
      ],
      [
        "Compress",
        "Low precision changes the bytes per weight. Pruning can also remove weights or structures.",
      ],
      [
        "Reuse",
        "One set of weights serves successive transformations. Each pass still consumes compute.",
      ],
    ],
    source:
      "Shazeer et al. (2017) · Hinton et al. (2015) · Ekbote et al., §1 and App. B.1",
    refs: ["moe", "distill", "primary"],
    seconds: 65,
    cue: "Point to the object that changes on each reveal. The four rows form a map of mechanisms.",
    notes:
      "Suppose the full model fits on a cluster but computing every expert is expensive. Routing sends a token to a subset of the stored experts. Active parameters per token and total parameters answer different questions. Distillation makes a different exchange. A teacher supplies a distribution over outputs, which carries information about alternatives as well as the correct class. A smaller student learns from that signal. For a memory-bound deployment, lower precision reduces the storage per weight, with an accuracy and kernel trade-off. Structured pruning can remove work if the implementation exploits the structure. Recurrence changes a fourth quantity: the number of times a stored transformation can be applied. It buys executed depth, and the next slide keeps an explicit count.",
  },
  {
    id: "depth",
    section: "02 / Reusing depth",
    title: "One hundred applications fit two designs",
    lead: "Conceptual teaching example · count the stored blocks, then follow their execution.",
    steps: [
      [
        "Untied",
        "A conventional stack executes 100 independently parameterized blocks once.",
      ],
      [
        "Tie weights",
        "Store 25 distinct blocks. The other three groups refer back to this same stack.",
      ],
      [
        "Run again",
        "Four passes through 25 blocks give 100 applications. Each pass receives a new hidden state.",
      ],
    ],
    source:
      "Teaching construction from Ekbote et al., App. B.1, Definitions 4–5",
    refs: ["primary"],
    seconds: 80,
    cue: "Rotate the model briefly. Trace the first group, then follow the four passes.",
    notes:
      "Each thin slab represents one block. Count the four groups of twenty-five in the first view. In an untied stack, every slab can learn its own function. Now keep only the first group as physical weights. Follow the execution trace: after block twenty-five, the state goes back into block one. Repeat that trip four times. There are still one hundred applications, with twenty-five unique block parameter sets. Tying imposes an equality constraint on the functions the model can represent. A fresh hidden state can produce a different output at each pass even when the weights are identical. Embeddings, an output head and any layers outside the recurrent region still count toward total storage. Predicting loss, FLOPs or latency for either design requires further evidence. This example is a teaching construction. The paper’s actual model ladder appears later.",
  },
  {
    id: "block",
    section: "02 / Reusing depth",
    title: "Open the block that comes back around",
    lead: "Attention mixes token positions. The SwiGLU MLP transforms channels at each position.",
    steps: [
      [
        "Residual stream",
        "Token embeddings enter a sequence of hidden states X with shape N × d.",
      ],
      [
        "Attention",
        "Project normalized states to Q, K and V. Apply RoPE to Q and K before document-causal attention.",
      ],
      [
        "Feed-forward",
        "The second pre-norm reads U, which already includes the attention residual.",
      ],
      [
        "Reapply",
        "The same attention and MLP weights receive the updated residual stream on the next pass.",
      ],
    ],
    source: "Ekbote et al., App. B.1 Defs. 3–4 and App. C, Table 1",
    refs: ["primary"],
    seconds: 85,
    cue: "Trace each bypass to its own addition. Show where position enters the attention path.",
    notes:
      "Start with the embedding of each token. A row in X is the hidden vector at one position. Attention and the feed-forward network each read a normalized stream before their sublayer. For attention, three learned projections form queries, keys and values. Rotary position encoding acts on queries and keys. The document-causal mask restricts which earlier positions can supply information. In the largest configuration, sixteen query heads share two key/value heads. The projected attention output is added back to X to produce U. The feed-forward network then normalizes U and applies a SwiGLU transformation separately to each token. Add that result to U for the block output. Appendix B writes the pre-normalizers generically as LN and Appendix C identifies RMSNorm parameters in the model accounting. Reusing the block shares the learned projections and changes the argument that flows through them.",
  },
  {
    id: "components",
    section: "02 / Reusing depth",
    title: "Choose the operation that repeats",
    lead: "Inside one physical block, A and M each include their normalization and residual path.",
    steps: [
      ["Joint", "Joint looping alternates attention and MLP on every pass."],
      [
        "Attention",
        "Attention-only applies the attention residual map twice, then the MLP once.",
      ],
      [
        "MLP",
        "MLP-only mixes tokens once, then applies the position-wise map twice.",
      ],
      [
        "Independent",
        "Independent looping groups the two attention calls before the two MLP calls.",
      ],
      [
        "Compare",
        "Joint and independent looping use the same counts here and compose them in a different order.",
      ],
    ],
    source:
      "Ekbote et al., Fig. 2 and App. B.1, Definition 6 · teaching diagram at loop factor 2",
    refs: ["primary"],
    seconds: 55,
    cue: "Read two execution rows aloud from left to right.",
    notes:
      "Two questions often get folded into the word loop. First, look inside a block. Let A mean the complete residual attention update, and M the complete residual feed-forward update. With two joint applications the order is A, M, A, M. If attention alone repeats, two attention updates feed a single MLP. If the MLP alone repeats, one attention update feeds two MLPs. Independent looping groups the attention repetitions and then groups the MLP repetitions. Compare the top and bottom rows. Both spend two calls on each operator, but a nonlinear token-mixing operation and a channel transformation generally do not commute. That is already a real design choice before deciding which blocks recur.",
  },
  {
    id: "schedules",
    section: "02 / Reusing depth",
    title: "Choose the order of the block visits",
    lead: "Six physical blocks, A through F. Each repeated letter denotes the same learned block.",
    steps: [
      ["Full-Stack", "Finish the entire stack and return to A."],
      ["Per-Layer", "Finish both visits to A before advancing to B."],
      ["Middle-Stack", "Only the middle region C–D repeats as a group."],
      [
        "Middle-Layer",
        "Repeat C locally, then repeat D locally. A, B, E and F execute once.",
      ],
      [
        "Compare",
        "Scope sets the number of block calls. Ordering sets which function sees each intermediate state.",
      ],
    ],
    source: "Ekbote et al., Fig. 2 and App. B.1, Definitions 5 and 7",
    refs: ["primary"],
    seconds: 70,
    cue: "Compare the C and D subsequences in the last two rows.",
    notes:
      "The second question concerns placement and order across the stack. Follow the letters as if they were an instruction trace. Full-Stack comes back to A only after visiting F. Per-Layer comes back to A immediately. They use the same six parameter sets and make twelve calls in this example. In the paper’s middle designs the first and last floor of B divided by three blocks run once. With six blocks, that reserves A and B as a prefix and E and F as a suffix. The recurrent core is C and D. Middle-Stack visits C, D, C, D, while Middle-Layer visits C, C, D, D. Both make eight calls in total. The allocation of extra compute differs from Full-Stack. The experiment can now ask which use of that compute actually helps.",
  },
  {
    id: "sweep",
    section: "03 / Measuring reuse",
    title: "Another pass can make prediction worse",
    lead: "100M model label · 10 training tokens per non-input-embedding parameter · DCLM validation",
    steps: [
      [
        "Early passes",
        "At small loop factors, both schedules improve on the one-pass baseline.",
      ],
      [
        "Full sweep",
        "The best displayed point is L = 4 for Full-Stack and L = 8 for Middle-Stack in this panel.",
      ],
    ],
    source:
      "Ekbote et al., Fig. 3, p. 6, upper-left panel · digitized from vector paths, ≈0.001 BPB precision",
    refs: ["primary"],
    seconds: 70,
    cue: "Read down the BPB axis. Walk the full sweep before interpreting the minimum.",
    notes:
      "These are measurements from one slice of the experiment: the model labeled one hundred million, trained at ten tokens per parameter. Bits per byte measures the code length assigned to validation text. Lower is better. The single-pass baseline is near 1.270. Follow Full-Stack from two to four loops: it improves a little more, then turns back up. At thirty-two loops it is worse than the one-pass model. Middle-Stack reaches its local minimum later. These are digitized plot coordinates, rounded to three decimals. Small separations do not supply uncertainty estimates across seeds. The horizontal axis also hides a cost: moving right runs additional blocks per training token. Across larger models and more generous data budgets the ranking can change. Only the smaller sweeps reach thirty-two loops. This motivates relaxing the constraint that every pass uses exactly the same weights.",
  },
  {
    id: "lora",
    section: "03 / Measuring reuse",
    title: "Let each pass learn a small correction",
    lead: "Loop LoRA adds a different low-rank update to each use of a shared projection.",
    steps: [
      [
        "Shared W",
        "The base projection W is stored once and trained jointly with its adapters.",
      ],
      [
        "Low-rank path",
        "A maps an input into r features. B maps those features back to the output dimension.",
      ],
      [
        "Per loop",
        "A loop selects its own factor pair. The resulting correction has rank at most r.",
      ],
    ],
    source:
      "Ekbote et al., §2.2 Def. 1, Fig. 4 and App. F.1 · reported r = 8, α/r = 1",
    refs: ["primary"],
    seconds: 65,
    cue: "Trace the parallel paths for the same input. Check the shapes before adding.",
    notes:
      "Early and late loops receive different distributions of hidden states. A single shared matrix may have to do several jobs. Writing a new dense matrix for each pass would restore independent parameters at every depth. The adapter supplies a narrower path. For a column vector with d-in entries, A produces r intermediate features. B maps them into d-out entries, which have the right shape to add to the base output. The update B times A has rank at most r. The general LoRA definition has a scale alpha over r. In these experiments that scale is one and the component rank is eight. The authors train the base and adapters jointly from initialization and adapt attention and SwiGLU projections. Count one pair of factors for every loop and adapted projection.",
  },
  {
    id: "matrix",
    section: "03 / Measuring reuse",
    title: "Give each loop a row of mixing weights",
    lead: "Loop Matrix learns how much of each low-rank component contributes to one pass.",
    steps: [
      ["Private pair", "A private pair lets loop ℓ select its own BℓAℓ."],
      [
        "Mix a row",
        "One learned row of M combines the pool into the effective weight for this loop.",
      ],
      [
        "Softmax",
        "Loop Softmax uses nonnegative row weights summing to one. Loop Matrix leaves them unconstrained.",
      ],
    ],
    source:
      "Ekbote et al., §3.3, Figs. 4–5 and App. F.1 · symbolic coefficients",
    refs: ["primary"],
    seconds: 65,
    cue: "Select the middle row. Trace it across the pool, rather than down through it.",
    notes:
      "Think of each product B-j A-j as a reusable correction in weight space. Give loop ell a row in a square mixing matrix. The jth entry weights the jth correction before they are summed. An identity matrix recovers one private adapter per loop. An unconstrained row can amplify, cancel, or combine corrections. The Softmax variant learns scores and normalizes each row, so it forms a convex combination. The mixed update can have rank up to the sum of the component ranks, bounded by the input and output dimensions. The extra mixing coefficients cost L squared per adapted projection. At the 300M scale, specialized models added 1.1 to 4.3 percent to non-embedding parameters. Doubling physical depth added 51.4 percent and could give lower loss at comparable training FLOPs. A parameter saving comes with an execution budget.",
  },
  {
    id: "shift",
    section: "04 / Decoding one token",
    title: "Move one dependency back by one token",
    lead: "The position supplying the recurrent state determines which loop stages can run together.",
    steps: [
      [
        "Same token",
        "Ordinary recurrence waits for the previous loop at position n.",
      ],
      [
        "Causal shift",
        "Later loops read the previous loop’s state at n − 1 and the observed embedding at n.",
      ],
      [
        "Batch loops",
        "At steady state, all loop inputs for n are available together. Batch them along the loop dimension.",
      ],
    ],
    source:
      "Wu et al. (2025) · Ekbote et al., Def. 2, Fig. 6 and App. B.3 Algorithms 1–2",
    refs: ["plt", "primary"],
    seconds: 90,
    cue: "Point to one vertical edge, replace it with the diagonal, then trace the entire current column.",
    notes:
      "Watch the middle column, the current token n. Under ordinary recurrence, loop two waits for loop one at n and loop three waits for loop two. Those dependencies sit on the critical path. Shift the source left by one token. Before processing n, the predecessor states at n minus one have already been produced during decoding. Loop one receives the current embedding. Every later loop can combine that embedding with its cached predecessor from the preceding token. The inputs can now be stacked along an independent batch dimension and passed through the same weights. Training still proceeds loop by loop across the available sequence. At the left boundary the missing predecessor is zero. The LM head reads the last loop to predict the next token. The computation still performs L applications and any latency gain depends on hardware. The remaining question is what information reaches that batched computation.",
  },
  {
    id: "gate",
    section: "04 / Decoding one token",
    title: "Balance the two streams at the boundary",
    lead: "The token tells a later loop what actually arrived. The recurrent state brings earlier context.",
    steps: [
      [
        "Raw sum",
        "Unequal feature-vector magnitudes can let the larger stream dominate the sum.",
      ],
      [
        "Normalize",
        "Compute RMS separately across hidden features for each token and each incoming stream.",
      ],
      [
        "Mix",
        "A fixed half-and-half mixture is strong. A learned gate can choose a weight for each feature.",
      ],
    ],
    source:
      "Ekbote et al., §3.4, Fig. 7 and App. G.1–G.4 · shifted interface for ℓ > 1",
    refs: ["primary"],
    seconds: 80,
    cue: "Track both inputs all the way to the sum. Contrast the normalized sum with the fixed half mixture.",
    notes:
      "The shift trades freshness of the recurrent state for concurrency. For later loops the original input directly adds the embedding at n to a state from n minus one. Giving both vectors a coefficient of one does not equalize their magnitudes. The authors measure substantial scale differences. Their repair first normalizes each vector over its hidden coordinates. Then a gate mixes the two normalized streams. A fixed half-and-half gate already controls the output scale; directly adding the two normalized streams doubles that fixed mixture. In matched comparisons the learned scalar, rank-eight linear and small MLP gates usually perform similarly. Most configurations have one training seed, so the small advantage of the linear gate is directional. Removing the current embedding in the shifted model makes quality worse than the one-pass baseline, with several runs diverging. An earlier state cannot reliably tell a later loop which token actually arrived.",
  },
  {
    id: "cache",
    section: "04 / Decoding one token",
    title: "Where do later loops keep their keys?",
    lead: "Cross-loop parallelism changes dependencies. The KV-cache design changes memory use.",
    steps: [
      [
        "Global cache",
        "Loop one writes a full-context cache. In original PLT, later loops can query it.",
      ],
      [
        "Local window",
        "Each later loop also keeps its own most recent w positions.",
      ],
      [
        "Gated attention",
        "A head-wise gate combines two attention outputs. The normalized comparison keeps separate full caches.",
      ],
    ],
    source: "Wu et al. (2025) · Ekbote et al., App. B.3 Def. 10 and §3.4",
    refs: ["plt", "primary"],
    seconds: 75,
    cue: "Point to the owner of each cache before tracing either attention output.",
    notes:
      "Key/value memory is a separate design decision. If every loop retains sequence-wide keys and values, cache size scales as L times N times D, suppressing fixed layer, head and precision factors. Original PLT lets later loops query a global cache produced by the first loop. That saves storage but would lose the later loop’s own context. A private sliding window retains its most recent w positions. Later loops attend once to the global cache and once to the local one. A learned scalar for each head mixes the two attention outputs. This gives an asymptotic storage term of N D plus L minus one times w D. The normalization experiments we will compare retain separate full caches. Their gains isolate the transition design. The gate that mixes two attention outputs here belongs to a different operation than the gate mixing an embedding and a recurrent state.",
  },
  {
    id: "study",
    section: "05 / Reading the evidence",
    title: "A size label is a budget convention",
    lead: "Six dense decoder-only models trained from scratch with a fixed data mixture and tokenizer.",
    steps: [],
    source:
      "Ekbote et al., §3.1 and App. C Table 1 · exact model counts in backup",
    refs: ["primary"],
    seconds: 67,
    cue: "Read both ends of the largest bar. Then calculate a token budget.",
    notes:
      "What counts toward a billion parameters? The largest model has 967.311 million budget parameters and about 1.230 billion with its input embedding. The output head is untied. Smaller models spend a larger fraction on the input lookup. Training tokens equal tokens per parameter times the budget count. At forty TPP the largest model sees about 38.7 billion tokens. Table 1 omits the small RMSNorm contribution from its budget column. Across runs, training reached 155 billion tokens and 1.07 times ten to the twenty-one FLOPs. The common mixture includes natural language, code, math and scientific text. The main evaluation measures likelihood on about 41 million DCLM validation tokens. Multiple-choice tasks use a separate scoring rule.",
  },
  {
    id: "result",
    section: "05 / Reading the evidence",
    title: "Two shifted passes recover the gain",
    lead: "1B model label · 40 training tokens per budget parameter · DCLM validation",
    steps: [
      [
        "Two loops",
        "At two loops, normalized shifted recurrence beats ordinary Full-Stack and tracks the unshifted control.",
      ],
      [
        "Four loops",
        "At four loops the unshifted control pulls away. It still depends on the current token’s previous loop.",
      ],
    ],
    source:
      "Ekbote et al., Fig. 8, p. 9, TPP 40 panel · digitized from vector paths, ≈0.001 BPB precision",
    refs: ["primary"],
    seconds: 78,
    cue: "First compare at L = 2. Next ask which lines permit concurrent stages at L = 4.",
    notes:
      "Hold model scale and the training-token budget fixed. At one loop every line starts at the same vanilla model. At two loops the full-stack model gives about 0.902 bits per byte. Normalizing and gating the shifted transition brings it to about 0.897, close to the unshifted control at about 0.895. The latter reinjects the current embedding but still reads a same-token predecessor. It provides a comparison for the information lost through shifting. At four loops the unshifted result is about 0.880, while shifted is about 0.893. The ordering relative to ordinary Full-Stack now depends on budget. At two loops the shifted improvement over ordinary looping appears at all four training budgets plotted in Figure 8. The authors stop at four loops for this model size. The chart measures model quality and cannot supply a hardware speedup.",
  },
  {
    id: "frontier",
    section: "05 / Reading the evidence",
    title: "What does an efficiency gain measure?",
    lead: "Compare costs at the same target DCLM BPB, using a fitted vanilla scaling curve.",
    steps: [
      [
        "Fit vanilla",
        "Fit L(x) = A x⁻ᵅ + E to vanilla runs, once for training tokens and separately for FLOPs.",
      ],
      [
        "Match BPB",
        "A looped run supplies an observed loss and its actual cost. Invert the fit at that loss.",
      ],
      [
        "Compare costs",
        "A ratio above one means the fitted vanilla model would spend more of the specified resource.",
      ],
    ],
    source: "Ekbote et al., Figs. 1 and 9 and App. D.1 · fit-based comparison",
    refs: ["primary"],
    seconds: 70,
    cue: "Follow the units through the division. Ask what happened to seconds on a clock.",
    notes:
      "A lower BPB at fixed parameter count is only one view. For the headline efficiency calculation, fit a power law plus a floor to vanilla observations. Select a looped observation and read its measured loss. Invert the vanilla fit to estimate what the vanilla model would have spent at the same BPB. Divide that inferred vanilla cost by the actual training cost of the looped run. Use tokens in both numerator and denominator for data efficiency, or training FLOPs in both for compute efficiency. The paper’s compute comparison uses vanilla at 160 TPP and two-loop models at 80 TPP, across models labeled 100M through 1B. In those over-trained regimes the fitted comparison favors looping. Four passes can improve absolute BPB and give a smaller return per FLOP. The ratio is a model of training efficiency. Decode latency requires a timed implementation.",
  },
  {
    id: "takeaway",
    section: "05 / Reading the evidence",
    title: "Choose the loop for the constraint",
    lead: "Different experiments answer different engineering questions.",
    steps: [],
    source: "Ekbote et al., §§3.2–3.4, §5 and App. J (limitations)",
    refs: ["primary"],
    seconds: 70,
    cue: "Give the audience one constraint. Ask them which comparison they would request.",
    notes:
      "If parameter memory is scarce and extra training work is available, give Full-Stack a fair comparison: it generally gives the best absolute quality at matched model size and data in the larger tested settings. If the training compute budget is binding, test whether spending extra calls on the middle region gives a better return. If inference is limited by sequential work per generated token, changing the predecessor can expose concurrency, provided the current token and a well-scaled recurrent state both reach each later loop. Measure latency on the deployment hardware and budget cache memory separately. These findings concern dense, from-scratch decoder-only models up to the one-billion label. Likelihood and multiple-choice discrimination leave open questions about free-form generation, post-training and larger scales. A useful next experiment would measure quality, time per token and cache bytes together for matched implementations.",
  },
  {
    id: "questions",
    section: "Discussion",
    title: "Thank you. Questions?",
    lead: "Which resource would you hold fixed in the next experiment?",
    steps: [],
    source: "Ekbote et al. · arXiv:2610.40325v1",
    refs: ["primary"],
    seconds: 15,
    cue: "Pause here for discussion. The index opens the bibliography and technical backup.",
    notes:
      "A second pass changes what the model computes and what each stage knows. Which resource would you hold fixed in the next comparison? Thank you.",
  },
  {
    id: "references",
    section: "References / Study and scaling",
    title: "Sources for the study and scaling laws",
    lead: "The primary study is the October 2026 version-one preprint.",
    steps: [],
    source:
      "Bibliographic details and persistent identifiers · research/REFERENCES.md",
    refs: ["primary", "scaling", "compute"],
    seconds: 0,
    cue: "Open the cited edition using its identifier.",
    notes:
      "Use these sources for the training-budget framing and the primary study. The source register includes the complete author lists and links to the cited editions.",
  },
  {
    id: "references-methods",
    section: "References / Methods",
    title: "Sources for efficiency mechanisms",
    lead: "Three supporting papers supply the routing, distillation, and parallel-loop context.",
    steps: [],
    source:
      "Bibliographic details and persistent identifiers · research/REFERENCES.md",
    refs: ["moe", "distill", "plt"],
    seconds: 0,
    cue: "Use the parallel loop paper for the original cache and dependency design.",
    notes:
      "The original PLT paper introduces cross-loop parallelism and a cache design. The normalized re-injection and controlled comparisons presented here come from Ekbote and colleagues.",
  },
  {
    id: "config",
    section: "Technical backup / Training",
    title: "The six physical configurations",
    lead: "All use context 8,192, vocabulary 128,256, head dimension 128, RoPE θ = 10,000 and untied embeddings.",
    steps: [],
    source: "Ekbote et al., App. C Table 1, p. 26 · parameters in millions",
    refs: ["primary"],
    seconds: 0,
    cue: "Read the model width, query/KV grouping and two parameter columns together.",
    notes:
      "Table 1 is transcribed exactly. The budget excludes the input embedding and omits RMSNorm parameters, which contribute less than 0.008 percent. The paper uses AdamW in bfloat16 with peak learning rate 0.0003, ten percent warm-up and cosine decay. Check the specific sweep when reading TPP: different figures include different subsets or additional budgets.",
  },
  {
    id: "gate-detail",
    section: "Technical backup / Interface",
    title: "What does the rank-eight gate learn?",
    lead: "A shared low-rank logit map produces one mixing coefficient per feature.",
    steps: [],
    source: "Ekbote et al., App. G.1 and G.3, Eq. 4 and Figs. 118–119",
    refs: ["primary"],
    seconds: 0,
    cue: "Follow the 2d → 8 → d dimensional path.",
    notes:
      "Concatenate the separately RMS-normalized embedding and recurrent state. W-down has shape eight by two-d and W-up has shape d by eight. A feature-wise sigmoid turns the resulting logits into mixture coefficients. Zero-initializing W-up and the bias starts the learned gate at exactly one half. Counting both linear maps and the bias gives 25d parameters, shared across loops. The rank bound applies to the linear logit map, before the sigmoid. The rank-eight MLP comparison inserts a ReLU between the two projections.",
  },
  {
    id: "qkv",
    section: "Technical backup / Attention",
    title: "Inside grouped-query attention",
    lead: "The 1B block uses 16 query heads, 2 KV heads, and 128 features per head.",
    steps: [],
    source:
      "Ekbote et al., App. B.1 Def. 3 and App. C Table 1 · one query group shown",
    refs: ["primary"],
    seconds: 0,
    cue: "Follow the positional transformation on Q and K, then follow the values into the weighted sum.",
    notes:
      "The normalized residual stream supplies all three projections. Each key/value head serves eight query heads in the largest model. For one head, rotate the queries and keys at their respective token positions with RoPE. Scale the dot products by the square root of 128 and apply the document-causal mask before the row-wise softmax over allowed keys. Weigh the value vectors, concatenate the head outputs and apply the output projection. The result rejoins the residual stream. In the subsequent position-wise SwiGLU MLP, take the element-wise product of a SiLU gate projection and an up projection, then project back down to the model width.",
  },
  {
    id: "metrics",
    section: "Technical backup / Evaluation",
    title: "Three scores, three different questions",
    lead: "The evaluation protocol determines the interpretation of a reported improvement.",
    steps: [],
    source: "Ekbote et al., App. C, D.2 and E.4 · evaluation definitions",
    refs: ["primary"],
    seconds: 0,
    cue: "Distinguish compression, reference likelihood, and selection among offered answers.",
    notes:
      "DCLM BPB normalizes total negative log likelihood by the number of scored bytes and ln 2. On GSM8K, MATH, HumanEval and MBPP the authors teacher-force a reference solution or program. This scores reference likelihood. It leaves free-generation performance open. For each multiple-choice item the authors select the candidate with the lowest average NLL per tokenizer token. The headline accuracy is the unweighted mean across ARC-Easy, ARC-Challenge, HellaSwag, PIQA, WinoGrande, OpenBookQA, CommonsenseQA and SocialIQA. Correct-choice NLL and separately reported MMLU and MMLU-Pro are different diagnostics.",
  },
];

export const discussion = slides.findIndex((slide) => slide.id === "questions");
export const finalStep = (slide: Slide) => Math.max(0, slide.steps.length - 1);
export const staticStep = (slide: Slide) => slide.still ?? finalStep(slide);
