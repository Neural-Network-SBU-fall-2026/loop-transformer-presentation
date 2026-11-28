# Production validation record

The delivered seminar has 24 slides. The first 18 run to 19:55 and end with the discussion prompt. Slides 19–20 are the bibliography and 21–24 are available for technical questions. Titles, order, time allocations and presenter cues are generated from the slide model. [Running order](../content/STORYLINE.md)

## Rehearsal and research

The 2,215-word timed script was rehearsed with synthesized speech. FFmpeg’s Flite SLT voice at 0.8× its default rate produced 16:54 of narration. Each reading fit its slide allocation. The remaining 3:01 covers reveals, tracing dependencies, the 3D demonstration and pauses. Human delivery will vary. [Speaker script](../content/SLIDE_CONTENT.md)

The model configurations were checked against Table 1. The plotted Figure 3 and Figure 8 panels were read from the pinned PDF, recalibrated and compared to the redraws. Each plot discloses its approximate precision. The source register distinguishes the preprint, conference papers and cited arXiv editions. [Scientific audit](../research/SCIENTIFIC_CLAIMS.md) · [References](../research/REFERENCES.md)

## Acceptance checks

| Area | Evidence |
|---|---|
| Clean install and build | Frozen npm install, six Node tests, TypeScript check, Vite production build, a standalone HTML file and the editable/static export pipeline. |
| Desktop and mobile | The production browser test visits all 55 states across 24 slides, checks visible text bounds and intersections, and exercises keyboard, direct steps, notes, index, restart, fullscreen, forward and reverse navigation through reveals, and timed playback to discussion. A portrait test forces the vector fallback with reduced motion, enlarges the slide and advances. |
| Architecture and interaction | Inspected the 3D fold and playback, residual paths, loop schedule combinations, shifted dependency grid and gate mixing. Corrected the return path on the block diagram and the clearance after the largest model bar. |
| Office and PDF | Opened the exported PowerPoint in Impress and inspected the 24 rendered PDF pages. The verifier compares all native text and notes, checks unique shape IDs, decodes the embedded six-second MP4, and checks its click target. Each 16:9 PDF page is rendered, checked for vector content and tested for missing text, source links, overflow and embedded multimedia annotations. |
| Offline | The standalone HTML loads as one resource, works after network disconnection and requires no CDN. The test also attempts a direct local-file launch where browser policy permits. |
| Deployment | The CI build installs from the lockfile, verifies exports, packages the web build, and queries the repository’s Pages source before deploying. GitHub reported HTTP 404 during the earlier Pages deployment after a successful build and upload. [Original run](https://github.com/Neural-Network-SBU-fall-2026/loop-transformer-presentation/actions/runs/46016696505) |

For repeatable commands and the repository setting that controls public hosting, see the [export guide](EXPORT.md).
