# How to Loop Your Transformer

Alireza Kamarzardi · Neural Networks · Shahid Beheshti University · Fall 2026

Speaker script for a 19:55 presentation. Times include the live demonstrations and the closing invitation. The bibliography and technical backup follow the timed talk.

## 01 · How to Loop Your Transformer

0:00–0:25 · Research seminar

You have room for twenty-five Transformer blocks. What can a model gain by running them four times? Ekbote and colleagues turn that question into a controlled experiment. Follow one token from the training budget to its next prediction, and keep track of what the model stores and what it executes.

**Presenter cue** Let the audience trace the return path on the right.

Ekbote et al. · arXiv:2610.40325v1 · October 2026 preprint. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 02 · What does another unit of compute buy?

0:25–1:35 · 01 / The scaling budget

Scaling laws became a practical design tool because held-out cross-entropy changes predictably across families of training runs. Kaplan and colleagues measured empirical power laws as they varied model size, data, and training compute. An engineer with a fixed compute allocation still has to decide how to spend it. Compare Gopher with Chinchilla. Gopher used 280 billion parameters and 300 billion tokens. Chinchilla used 70 billion parameters and 1.4 trillion tokens on roughly the same training compute budget. The smaller model performed better across a broad set of evaluations in that study. Read across each row before comparing the rows. These numbers describe two training runs. Now imagine keeping the parameter count fixed and giving each token a longer computation. How would you represent that choice on this diagram?

**Presenter cue** Reveal the second row. Ask which column measures work done on one token.

- **Capacity**  Gopher spent much of its budget on stored capacity.
- **Allocation**  Chinchilla spent the same training compute on a smaller model and more tokens.

Kaplan et al. (2020) · Hoffmann et al. (2022), Table 1 and §4. [Kaplan et al. (2020)](https://arxiv.org/abs/2001.08361) · [Hoffmann et al. (2022)](https://arxiv.org/abs/2203.15556)

## 03 · Which resource are we trying to save?

1:35–2:40 · 01 / The scaling budget

Suppose the full model fits on a cluster but computing every expert is expensive. Routing sends a token to a subset of the stored experts. Active parameters per token and total parameters answer different questions. Distillation makes a different exchange. A teacher supplies a distribution over outputs, which carries information about alternatives as well as the correct class. A smaller student learns from that signal. For a memory-bound deployment, lower precision reduces the storage per weight, with an accuracy and kernel trade-off. Structured pruning can remove work if the implementation exploits the structure. Recurrence changes a fourth quantity: the number of times a stored transformation can be applied. It buys executed depth, and the next slide keeps an explicit count.

**Presenter cue** Point to the object that changes on each reveal. The four rows form a map of mechanisms.

- **Route**  A router activates selected experts per token. The other weights still occupy storage.
- **Distill**  A student learns from a teacher’s output distribution. Training must supply the teacher signal.
- **Compress**  Low precision changes the bytes per weight. Pruning can also remove weights or structures.
- **Reuse**  One set of weights serves successive transformations. Each pass still consumes compute.

Shazeer et al. (2017) · Hinton et al. (2015) · Ekbote et al., §1 and App. B.1. [Shazeer et al. (2017)](https://arxiv.org/abs/1701.06538) · [Hinton et al. (2015)](https://arxiv.org/abs/1503.02531) · [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 04 · One hundred applications fit two designs

2:40–4:00 · 02 / Reusing depth

Each thin slab represents one block. Count the four groups of twenty-five in the first view. In an untied stack, every slab can learn its own function. Now keep only the first group as physical weights. Follow the execution trace: after block twenty-five, the state goes back into block one. Repeat that trip four times. There are still one hundred applications, with twenty-five unique block parameter sets. Tying imposes an equality constraint on the functions the model can represent. A fresh hidden state can produce a different output at each pass even when the weights are identical. Embeddings, an output head and any layers outside the recurrent region still count toward total storage. Predicting loss, FLOPs or latency for either design requires further evidence. This example is a teaching construction. The paper’s actual model ladder appears later.

**Presenter cue** Rotate the model briefly. Trace the first group, then follow the four passes.

- **Untied**  A conventional stack executes 100 independently parameterized blocks once.
- **Tie weights**  Store 25 distinct blocks. The other three groups refer back to this same stack.
- **Run again**  Four passes through 25 blocks give 100 applications. Each pass receives a new hidden state.

Teaching construction from Ekbote et al., App. B.1, Definitions 4–5. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 05 · Open the block that comes back around

4:00–5:25 · 02 / Reusing depth

Start with the embedding of each token. A row in X is the hidden vector at one position. Attention and the feed-forward network each read a normalized stream before their sublayer. For attention, three learned projections form queries, keys and values. Rotary position encoding acts on queries and keys. The document-causal mask restricts which earlier positions can supply information. In the largest configuration, sixteen query heads share two key/value heads. The projected attention output is added back to X to produce U. The feed-forward network then normalizes U and applies a SwiGLU transformation separately to each token. Add that result to U for the block output. Appendix B writes the pre-normalizers generically as LN and Appendix C identifies RMSNorm parameters in the model accounting. Reusing the block shares the learned projections and changes the argument that flows through them.

**Presenter cue** Trace each bypass to its own addition. Show where position enters the attention path.

- **Residual stream**  Token embeddings enter a sequence of hidden states X with shape N × d.
- **Attention**  Project normalized states to Q, K and V. Apply RoPE to Q and K before document-causal attention.
- **Feed-forward**  The second pre-norm reads U, which already includes the attention residual.
- **Reapply**  The same attention and MLP weights receive the updated residual stream on the next pass.

Ekbote et al., App. B.1 Defs. 3–4 and App. C, Table 1. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 06 · Choose the operation that repeats

5:25–6:20 · 02 / Reusing depth

Two questions often get folded into the word loop. First, look inside a block. Let A mean the complete residual attention update, and M the complete residual feed-forward update. With two joint applications the order is A, M, A, M. If attention alone repeats, two attention updates feed a single MLP. If the MLP alone repeats, one attention update feeds two MLPs. Independent looping groups the attention repetitions and then groups the MLP repetitions. Compare the top and bottom rows. Both spend two calls on each operator, but a nonlinear token-mixing operation and a channel transformation generally do not commute. That is already a real design choice before deciding which blocks recur.

**Presenter cue** Read two execution rows aloud from left to right.

- **Joint**  Joint looping alternates attention and MLP on every pass.
- **Attention**  Attention-only applies the attention residual map twice, then the MLP once.
- **MLP**  MLP-only mixes tokens once, then applies the position-wise map twice.
- **Independent**  Independent looping groups the two attention calls before the two MLP calls.
- **Compare**  Joint and independent looping use the same counts here and compose them in a different order.

Ekbote et al., Fig. 2 and App. B.1, Definition 6 · teaching diagram at loop factor 2. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 07 · Choose the order of the block visits

6:20–7:30 · 02 / Reusing depth

The second question concerns placement and order across the stack. Follow the letters as if they were an instruction trace. Full-Stack comes back to A only after visiting F. Per-Layer comes back to A immediately. They use the same six parameter sets and make twelve calls in this example. In the paper’s middle designs the first and last floor of B divided by three blocks run once. With six blocks, that reserves A and B as a prefix and E and F as a suffix. The recurrent core is C and D. Middle-Stack visits C, D, C, D, while Middle-Layer visits C, C, D, D. Both make eight calls in total. The allocation of extra compute differs from Full-Stack. The experiment can now ask which use of that compute actually helps.

**Presenter cue** Compare the C and D subsequences in the last two rows.

- **Full-Stack**  Finish the entire stack and return to A.
- **Per-Layer**  Finish both visits to A before advancing to B.
- **Middle-Stack**  Only the middle region C–D repeats as a group.
- **Middle-Layer**  Repeat C locally, then repeat D locally. A, B, E and F execute once.
- **Compare**  Scope sets the number of block calls. Ordering sets which function sees each intermediate state.

Ekbote et al., Fig. 2 and App. B.1, Definitions 5 and 7. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 08 · Another pass can make prediction worse

7:30–8:40 · 03 / Measuring reuse

These are measurements from one slice of the experiment: the model labeled one hundred million, trained at ten tokens per parameter. Bits per byte measures the code length assigned to validation text. Lower is better. The single-pass baseline is near 1.270. Follow Full-Stack from two to four loops: it improves a little more, then turns back up. At thirty-two loops it is worse than the one-pass model. Middle-Stack reaches its local minimum later. These are digitized plot coordinates, rounded to three decimals. Small separations do not supply uncertainty estimates across seeds. The horizontal axis also hides a cost: moving right runs additional blocks per training token. Across larger models and more generous data budgets the ranking can change. Only the smaller sweeps reach thirty-two loops. This motivates relaxing the constraint that every pass uses exactly the same weights.

**Presenter cue** Read down the BPB axis. Walk the full sweep before interpreting the minimum.

- **Early passes**  At small loop factors, both schedules improve on the one-pass baseline.
- **Full sweep**  The best displayed point is L = 4 for Full-Stack and L = 8 for Middle-Stack in this panel.

Ekbote et al., Fig. 3, p. 6, upper-left panel · digitized from vector paths, ≈0.001 BPB precision. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 09 · Let each pass learn a small correction

8:40–9:45 · 03 / Measuring reuse

Early and late loops receive different distributions of hidden states. A single shared matrix may have to do several jobs. Writing a new dense matrix for each pass would restore independent parameters at every depth. The adapter supplies a narrower path. For a column vector with d-in entries, A produces r intermediate features. B maps them into d-out entries, which have the right shape to add to the base output. The update B times A has rank at most r. The general LoRA definition has a scale alpha over r. In these experiments that scale is one and the component rank is eight. The authors train the base and adapters jointly from initialization and adapt attention and SwiGLU projections. Count one pair of factors for every loop and adapted projection.

**Presenter cue** Trace the parallel paths for the same input. Check the shapes before adding.

- **Shared W**  The base projection W is stored once and trained jointly with its adapters.
- **Low-rank path**  A maps an input into r features. B maps those features back to the output dimension.
- **Per loop**  A loop selects its own factor pair. The resulting correction has rank at most r.

Ekbote et al., §2.2 Def. 1, Fig. 4 and App. F.1 · reported r = 8, α/r = 1. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 10 · Give each loop a row of mixing weights

9:45–10:50 · 03 / Measuring reuse

Think of each product B-j A-j as a reusable correction in weight space. Give loop ell a row in a square mixing matrix. The jth entry weights the jth correction before they are summed. An identity matrix recovers one private adapter per loop. An unconstrained row can amplify, cancel, or combine corrections. The Softmax variant learns scores and normalizes each row, so it forms a convex combination. The mixed update can have rank up to the sum of the component ranks, bounded by the input and output dimensions. The extra mixing coefficients cost L squared per adapted projection. At the 300M scale, specialized models added 1.1 to 4.3 percent to non-embedding parameters. Doubling physical depth added 51.4 percent and could give lower loss at comparable training FLOPs. A parameter saving comes with an execution budget.

**Presenter cue** Select the middle row. Trace it across the pool, rather than down through it.

- **Private pair**  A private pair lets loop ℓ select its own BℓAℓ.
- **Mix a row**  One learned row of M combines the pool into the effective weight for this loop.
- **Softmax**  Loop Softmax uses nonnegative row weights summing to one. Loop Matrix leaves them unconstrained.

Ekbote et al., §3.3, Figs. 4–5 and App. F.1 · symbolic coefficients. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 11 · Move one dependency back by one token

10:50–12:20 · 04 / Decoding one token

Watch the middle column, the current token n. Under ordinary recurrence, loop two waits for loop one at n and loop three waits for loop two. Those dependencies sit on the critical path. Shift the source left by one token. Before processing n, the predecessor states at n minus one have already been produced during decoding. Loop one receives the current embedding. Every later loop can combine that embedding with its cached predecessor from the preceding token. The inputs can now be stacked along an independent batch dimension and passed through the same weights. Training still proceeds loop by loop across the available sequence. At the left boundary the missing predecessor is zero. The LM head reads the last loop to predict the next token. The computation still performs L applications and any latency gain depends on hardware. The remaining question is what information reaches that batched computation.

**Presenter cue** Point to one vertical edge, replace it with the diagonal, then trace the entire current column.

- **Same token**  Ordinary recurrence waits for the previous loop at position n.
- **Causal shift**  Later loops read the previous loop’s state at n − 1 and the observed embedding at n.
- **Batch loops**  At steady state, all loop inputs for n are available together. Batch them along the loop dimension.

Wu et al. (2025) · Ekbote et al., Def. 2, Fig. 6 and App. B.3 Algorithms 1–2. [Wu et al. (2025)](https://arxiv.org/abs/2510.24824) · [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 12 · Balance the two streams at the boundary

12:20–13:40 · 04 / Decoding one token

The shift trades freshness of the recurrent state for concurrency. For later loops the original input directly adds the embedding at n to a state from n minus one. Giving both vectors a coefficient of one does not equalize their magnitudes. The authors measure substantial scale differences. Their repair first normalizes each vector over its hidden coordinates. Then a gate mixes the two normalized streams. A fixed half-and-half gate already controls the output scale; directly adding the two normalized streams doubles that fixed mixture. In matched comparisons the learned scalar, rank-eight linear and small MLP gates usually perform similarly. Most configurations have one training seed, so the small advantage of the linear gate is directional. Removing the current embedding in the shifted model makes quality worse than the one-pass baseline, with several runs diverging. An earlier state cannot reliably tell a later loop which token actually arrived.

**Presenter cue** Track both inputs all the way to the sum. Contrast the normalized sum with the fixed half mixture.

- **Raw sum**  Unequal feature-vector magnitudes can let the larger stream dominate the sum.
- **Normalize**  Compute RMS separately across hidden features for each token and each incoming stream.
- **Mix**  A fixed half-and-half mixture is strong. A learned gate can choose a weight for each feature.

Ekbote et al., §3.4, Fig. 7 and App. G.1–G.4 · shifted interface for ℓ > 1. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 13 · Where do later loops keep their keys?

13:40–14:55 · 04 / Decoding one token

Key/value memory is a separate design decision. If every loop retains sequence-wide keys and values, cache size scales as L times N times D, suppressing fixed layer, head and precision factors. Original PLT lets later loops query a global cache produced by the first loop. That saves storage but would lose the later loop’s own context. A private sliding window retains its most recent w positions. Later loops attend once to the global cache and once to the local one. A learned scalar for each head mixes the two attention outputs. This gives an asymptotic storage term of N D plus L minus one times w D. The normalization experiments we will compare retain separate full caches. Their gains isolate the transition design. The gate that mixes two attention outputs here belongs to a different operation than the gate mixing an embedding and a recurrent state.

**Presenter cue** Point to the owner of each cache before tracing either attention output.

- **Global cache**  Loop one writes a full-context cache. In original PLT, later loops can query it.
- **Local window**  Each later loop also keeps its own most recent w positions.
- **Gated attention**  A head-wise gate combines two attention outputs. The normalized comparison keeps separate full caches.

Wu et al. (2025) · Ekbote et al., App. B.3 Def. 10 and §3.4. [Wu et al. (2025)](https://arxiv.org/abs/2510.24824) · [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 14 · A size label is a budget convention

14:55–16:02 · 05 / Reading the evidence

What counts toward a billion parameters? The largest model has 967.311 million budget parameters and about 1.230 billion with its input embedding. The output head is untied. Smaller models spend a larger fraction on the input lookup. Training tokens equal tokens per parameter times the budget count. At forty TPP the largest model sees about 38.7 billion tokens. Table 1 omits the small RMSNorm contribution from its budget column. Across runs, training reached 155 billion tokens and 1.07 times ten to the twenty-one FLOPs. The common mixture includes natural language, code, math and scientific text. The main evaluation measures likelihood on about 41 million DCLM validation tokens. Multiple-choice tasks use a separate scoring rule.

**Presenter cue** Read both ends of the largest bar. Then calculate a token budget.

Ekbote et al., §3.1 and App. C Table 1 · exact model counts in backup. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 15 · Two shifted passes recover the gain

16:02–17:20 · 05 / Reading the evidence

Hold model scale and the training-token budget fixed. At one loop every line starts at the same vanilla model. At two loops the full-stack model gives about 0.902 bits per byte. Normalizing and gating the shifted transition brings it to about 0.897, close to the unshifted control at about 0.895. The latter reinjects the current embedding but still reads a same-token predecessor. It provides a comparison for the information lost through shifting. At four loops the unshifted result is about 0.880, while shifted is about 0.893. The ordering relative to ordinary Full-Stack now depends on budget. At two loops the shifted improvement over ordinary looping appears at all four training budgets plotted in Figure 8. The authors stop at four loops for this model size. The chart measures model quality and cannot supply a hardware speedup.

**Presenter cue** First compare at L = 2. Next ask which lines permit concurrent stages at L = 4.

- **Two loops**  At two loops, normalized shifted recurrence beats ordinary Full-Stack and tracks the unshifted control.
- **Four loops**  At four loops the unshifted control pulls away. It still depends on the current token’s previous loop.

Ekbote et al., Fig. 8, p. 9, TPP 40 panel · digitized from vector paths, ≈0.001 BPB precision. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 16 · What does an efficiency gain measure?

17:20–18:30 · 05 / Reading the evidence

A lower BPB at fixed parameter count is only one view. For the headline efficiency calculation, fit a power law plus a floor to vanilla observations. Select a looped observation and read its measured loss. Invert the vanilla fit to estimate what the vanilla model would have spent at the same BPB. Divide that inferred vanilla cost by the actual training cost of the looped run. Use tokens in both numerator and denominator for data efficiency, or training FLOPs in both for compute efficiency. The paper’s compute comparison uses vanilla at 160 TPP and two-loop models at 80 TPP, across models labeled 100M through 1B. In those over-trained regimes the fitted comparison favors looping. Four passes can improve absolute BPB and give a smaller return per FLOP. The ratio is a model of training efficiency. Decode latency requires a timed implementation.

**Presenter cue** Follow the units through the division. Ask what happened to seconds on a clock.

- **Fit vanilla**  Fit L(x) = A x⁻ᵅ + E to vanilla runs, once for training tokens and separately for FLOPs.
- **Match BPB**  A looped run supplies an observed loss and its actual cost. Invert the fit at that loss.
- **Compare costs**  A ratio above one means the fitted vanilla model would spend more of the specified resource.

Ekbote et al., Figs. 1 and 9 and App. D.1 · fit-based comparison. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 17 · Choose the loop for the constraint

18:30–19:40 · 05 / Reading the evidence

If parameter memory is scarce and extra training work is available, give Full-Stack a fair comparison: it generally gives the best absolute quality at matched model size and data in the larger tested settings. If the training compute budget is binding, test whether spending extra calls on the middle region gives a better return. If inference is limited by sequential work per generated token, changing the predecessor can expose concurrency, provided the current token and a well-scaled recurrent state both reach each later loop. Measure latency on the deployment hardware and budget cache memory separately. These findings concern dense, from-scratch decoder-only models up to the one-billion label. Likelihood and multiple-choice discrimination leave open questions about free-form generation, post-training and larger scales. A useful next experiment would measure quality, time per token and cache bytes together for matched implementations.

**Presenter cue** Give the audience one constraint. Ask them which comparison they would request.

Ekbote et al., §§3.2–3.4, §5 and App. J (limitations). [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 18 · Thank you. Questions?

19:40–19:55 · Discussion

A second pass changes what the model computes and what each stage knows. Which resource would you hold fixed in the next comparison? Thank you.

**Presenter cue** Pause here for discussion. The index opens the bibliography and technical backup.

Ekbote et al. · arXiv:2610.40325v1. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 19 · Sources for the study and scaling laws

Available during discussion · References / Study and scaling

Use these sources for the training-budget framing and the primary study. The source register includes the complete author lists and links to the cited editions.

**Presenter cue** Open the cited edition using its identifier.

Bibliographic details and persistent identifiers · research/REFERENCES.md. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1) · [Kaplan et al. (2020)](https://arxiv.org/abs/2001.08361) · [Hoffmann et al. (2022)](https://arxiv.org/abs/2203.15556)

## 20 · Sources for efficiency mechanisms

Available during discussion · References / Methods

The original PLT paper introduces cross-loop parallelism and a cache design. The normalized re-injection and controlled comparisons presented here come from Ekbote and colleagues.

**Presenter cue** Use the parallel loop paper for the original cache and dependency design.

Bibliographic details and persistent identifiers · research/REFERENCES.md. [Shazeer et al. (2017)](https://arxiv.org/abs/1701.06538) · [Hinton et al. (2015)](https://arxiv.org/abs/1503.02531) · [Wu et al. (2025)](https://arxiv.org/abs/2510.24824)

## 21 · The six physical configurations

Available during discussion · Technical backup / Training

Table 1 is transcribed exactly. The budget excludes the input embedding and omits RMSNorm parameters, which contribute less than 0.008 percent. The paper uses AdamW in bfloat16 with peak learning rate 0.0003, ten percent warm-up and cosine decay. Check the specific sweep when reading TPP: different figures include different subsets or additional budgets.

**Presenter cue** Read the model width, query/KV grouping and two parameter columns together.

Ekbote et al., App. C Table 1, p. 26 · parameters in millions. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 22 · What does the rank-eight gate learn?

Available during discussion · Technical backup / Interface

Concatenate the separately RMS-normalized embedding and recurrent state. W-down has shape eight by two-d and W-up has shape d by eight. A feature-wise sigmoid turns the resulting logits into mixture coefficients. Zero-initializing W-up and the bias starts the learned gate at exactly one half. Counting both linear maps and the bias gives 25d parameters, shared across loops. The rank bound applies to the linear logit map, before the sigmoid. The rank-eight MLP comparison inserts a ReLU between the two projections.

**Presenter cue** Follow the 2d → 8 → d dimensional path.

Ekbote et al., App. G.1 and G.3, Eq. 4 and Figs. 118–119. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 23 · Inside grouped-query attention

Available during discussion · Technical backup / Attention

The normalized residual stream supplies all three projections. Each key/value head serves eight query heads in the largest model. For one head, rotate the queries and keys at their respective token positions with RoPE. Scale the dot products by the square root of 128 and apply the document-causal mask before the row-wise softmax over allowed keys. Weigh the value vectors, concatenate the head outputs and apply the output projection. The result rejoins the residual stream. In the subsequent position-wise SwiGLU MLP, take the element-wise product of a SiLU gate projection and an up projection, then project back down to the model width.

**Presenter cue** Follow the positional transformation on Q and K, then follow the values into the weighted sum.

Ekbote et al., App. B.1 Def. 3 and App. C Table 1 · one query group shown. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)

## 24 · Three scores, three different questions

Available during discussion · Technical backup / Evaluation

DCLM BPB normalizes total negative log likelihood by the number of scored bytes and ln 2. On GSM8K, MATH, HumanEval and MBPP the authors teacher-force a reference solution or program. This scores reference likelihood. It leaves free-generation performance open. For each multiple-choice item the authors select the candidate with the lowest average NLL per tokenizer token. The headline accuracy is the unweighted mean across ARC-Easy, ARC-Challenge, HellaSwag, PIQA, WinoGrande, OpenBookQA, CommonsenseQA and SocialIQA. Correct-choice NLL and separately reported MMLU and MMLU-Pro are different diagnostics.

**Presenter cue** Distinguish compression, reference likelihood, and selection among offered answers.

Ekbote et al., App. C, D.2 and E.4 · evaluation definitions. [Ekbote et al. (2026)](https://arxiv.org/abs/2610.40325v1)
