# Asset provenance

| Asset | Origin and use |
|---|---|
| University logo | The supplied SBU SVG retains its original path geometry and is displayed on a navy panel on cover and Q&A. Web embeds the SVG. PowerPoint includes it with a PNG compatibility image. Attribution appears in the closing slide and the identity-slide notes. [Creator, source and CC BY-SA 4.0 license](../public/assets/brand/ATTRIBUTION.md) |
| Diagrams and stack | The architecture diagrams, execution traces, cache grids and 3D slabs were drawn for this seminar. Their scientific sources are listed on their slides. The motion clip is rendered from the same model coordinates as the web stack. [Drawing sources](../src/art) · [Motion generator](../scripts/stack-motion.mjs) |
| Data graphics | Scaling counts come from Hoffmann et al. Table 1 and §4. Physical configurations come from Ekbote et al. Table 1. Loop outcomes use calibrated vector paths from Figs. 3 and 8. [Measurement record](../research/SCIENTIFIC_CLAIMS.md) |
| Original research archive | 133 figure entries and one table entry in the caption manifest, plus an independently stored copy of the original Figure 2. The filenames and PDF coordinates locate the source evidence. The caption filter omitted figures 82 and 115. [Archive manifest](../research/paper-original/manifest.json) · [Source PDF](https://arxiv.org/pdf/2610.40325v1) |
| Earlier redraws | Five teaching illustrations from the prototype remain in the research archive for comparison. [Prototype figures](../research/prototype-figures) |

The public build imports the university mark explicitly. Its diagram and chart renderers create all projected scientific visuals from geometry and values. Vite excludes the public directory from automatic copying. The crop archive, earlier drawings and original figures stay outside the published web bundle, PowerPoint and PDF.

To build a fresh evidence archive, run `python research/extract_crops.py /path/to/paper.pdf /path/to/new-directory`. The tool requires the pinned v1 PDF, writes relative paths, and preserves existing archives. The regular validation and delivery workflow uses the reviewed data already in the repository.
