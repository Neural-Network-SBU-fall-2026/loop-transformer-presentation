# Scientific claims and measurement record

The primary source is the 149-page October 2026 v1 preprint. Page numbers below use the PDF page numbers. The study trains dense decoder-only language models from scratch. The largest scale, data budget, compute budget and loop count are maxima across experiments. [Versioned PDF](https://arxiv.org/pdf/2610.40325v1)

| Slides | Evidence | Interpretation used in the talk |
|---|---|---|
| 2 | Kaplan et al. and Hoffmann et al., Table 1 and §4 | Power-law fits motivate allocating compute between tokens and parameters. Gopher used 280B parameters and 300B tokens. Chinchilla used 70B parameters and 1.4T tokens at roughly matched training compute. Each bar column has its own zero-based scale. |
| 3–4 | Shazeer et al., Hinton et al., Ekbote App. B.1 | Sparse routing changes active parameters per token. Distillation transfers a teacher distribution. Quantization changes storage precision. The 100 vs. 25×4 construction counts block applications and unique weight sets. It is illustrative. Total model size also includes the unshared parts. |
| 5, 21, 23 | App. B.1, Definitions 3–4, and App. C, Table 1, p. 26 | Pre-normalize before attention and the position-wise SwiGLU MLP, then add each update to its own residual stream. The definition writes LN generically and Table 1 identifies RMSNorm parameters. Q and K receive RoPE. GQA uses a document-causal mask and head dimension 128. The 1B label has 16 query heads and 2 KV heads. |
| 6–7 | Fig. 2 and App. B.1, Definitions 5–7 | The component choice determines which residual maps repeat. The schedule determines block visitation order. With six blocks A–F the first and last two run once for middle looping. At two passes the middle visits are CDCD or CCDD. |
| 8 | Fig. 3, p. 6, upper-left panel | Two selected schedules at fixed 100M size label and TPP 10. Compute increases with added block calls. Selected stable series show distinct minima among the displayed loop factors. |
| 9–10 | §2.2, §3.3, Figs. 4–5, App. F.1 | For each adapted projection, the pool holds L rank-r products with Lr(dᵢₙ + dₒᵤₜ) parameters. Loop LoRA uses a private product per loop. Matrix and Softmax add L² mixing coefficients. Softmax normalizes each row. The rank of a mixture can reach min(dᵢₙ, dₒᵤₜ, Lr). Experiments use rank 8, unit scaling and joint training. |
| 11 | Wu et al. and Ekbote Fig. 6, Definition 2, App. B.3 | For ℓ > 1, the raw shifted input is the current observed embedding plus the preceding loop’s state at the preceding position. The first loop receives only the embedding. The missing recurrent state at the left boundary is zero. Once the new token arrives all loop inputs are available in parallel. Actual latency depends on the serving implementation. |
| 12, 22 | §3.4, Fig. 7, App. G.1–G.4 and H | Normalize each stream over the d hidden features for one token. The feature-wise mixture is g ⊙ ē + (1−g) ⊙ r̄. The 50/50 gate controls scale. The rank-8 learned logit map on [ē,r̄] adds 16d + 8d + d = 25d parameters. Ablations primarily use one seed per configuration. |
| 13 | Wu et al. and App. B.3, Definition 10 | Original G-SWA reuses first-loop global KV, maintains a local window for later loops and gates their attention outputs per head. With sequence length N, KV feature size D, L loops and window w, cache storage per physical block is O(ND + (L−1)wD). Strong normalized transition comparisons retain separate full caches, O(LND). |
| 14, 21 | §3.1 and App. C, Table 1 | Physical configurations are transcribed in millions at the paper’s precision. Training budget P excludes the input embedding and omits the small RMSNorm contribution. Multiplying 967.311M by TPP 40 gives about 38.7B training tokens. |
| 15 | Fig. 8, p. 9, 1B, TPP 40 | Vanilla, Full-Stack and normalized shifted/unshifted transitions share a one-loop baseline. At two loops the shifted and unshifted models are close. At four loops the unshifted control has the lowest BPB in this panel and still has a same-token dependency. |
| 16–17 | Figs. 1 and 9, App. D.1 and J | Invert a vanilla fit to find estimated cost at a looped run’s measured BPB. The compute comparison uses vanilla TPP 160 and two-loop TPP 80. Estimates apply to the sampled training regime. A training-efficiency ratio has no wall-clock unit. |
| 24 | App. C, D.2 and E.4 | DCLM validation uses about 41M scored tokens. Math and code use teacher-forced reference BPB. The eight-task multiple-choice mean uses minimum per-token NLL to select each answer. MMLU and MMLU-Pro are separate diagnostics. |

## Chart transcription

The two outcome plots use vector geometry from the versioned PDF identified by SHA-256 `1aa2d66e4cc9908653103d5a474fcdf9c3487755386c38e9f847450ddc9c8c9d`. Open the source pages to see the selected panel, legend and printed tick values. Set a linear vertical calibration from two labelled gridlines and read the vertex at each plotted loop count. Figure 3 draws the shared one-loop point separately. Its horizontal spacing is logarithmic in base two. Figure 8 uses the TPP 40 panel and loop factors 1, 2 and 4. [Digitization script](digitize.py) · [Chart values](data/outcomes.json)

Values are approximate, rounded to 0.001 BPB. Rounding alone contributes up to 0.0005 BPB. Vector calibration and the precision of the source drawing limit the last digit. These are plotted points from the study. Run-to-run uncertainty would require replicate measurements.

| Figure and panel | Loop factors | Reconstructed BPB, in loop-factor order |
|---|---|---|
| Fig. 3 · 100M · TPP 10 | 1, 2, 4, 8, 16, 32 | Full-Stack 1.270, 1.257, 1.255, 1.264, 1.271, 1.280 |
| Fig. 3 · 100M · TPP 10 | 1, 2, 4, 8, 16, 32 | Middle-Stack 1.270, 1.261, 1.254, 1.253, 1.262, 1.270 |
| Fig. 8 · 1B · TPP 40 | 1, 2, 4 | Full-Stack 0.918, 0.902, 0.891 |
| Fig. 8 · 1B · TPP 40 | 1, 2, 4 | Shifted 0.918, 0.897, 0.893 |
| Fig. 8 · 1B · TPP 40 | 1, 2, 4 | Unshifted 0.918, 0.895, 0.880 |

To reproduce the arrays, install PyMuPDF 1.26.6 and run `python research/digitize.py /path/to/paper.pdf` from the repository root. The program checks the edition hash before reading the paths. The separate model ladder comes directly from printed Table 1. [Exact model counts](data/models.json)
