# How to Loop Your Transformer

A Neural Networks seminar at Shahid Beheshti University, Fall 2026. Alireza Kamarzardi presents the October 2026 preprint by Ekbote and colleagues. Instructor Saeed Reza Kheradpisheh. [Primary paper](https://arxiv.org/abs/2610.40325v1)

## Present the talk

| Deliverable | Use |
|---|---|
| [Interactive web presentation](exports/How-to-Loop-Your-Transformer.html) | Download the HTML and open it in a browser. All assets travel with the file. |
| [Editable PowerPoint](exports/How-to-Loop-Your-Transformer.pptx) | Includes native text and diagram shapes, notes on every slide, and a clickable six-second motion study on slide 4. |
| [PDF handout](exports/How-to-Loop-Your-Transformer.pdf) | 24 widescreen pages with selectable text, vector diagrams and linked references. |
| [Speaker script](content/SLIDE_CONTENT.md) | Timed narration, reveal cues and sources. [Running order](content/STORYLINE.md) |
| [Bibliography](research/REFERENCES.md) | The primary preprint and five supporting papers with full author lists and persistent identifiers. |

The 19-minute, 55-second program follows a training budget from scaling laws to weight sharing, specialization and parallel decoding. The discussion prompt is slide 18. Two references slides and four technical backups follow. In the web presentation, use the arrow keys to move through the reveals, or select a named step. Press **F** for fullscreen, **P** for timed playback, **I** for the index, **N** for notes, **Home** to restart, and **End** for discussion. Drag the stack on slide 4 to rotate it, or focus it and use the arrow keys. In phone portrait mode, use **Enlarge slide** to inspect the diagrams.

## Run from source

Use Node 24 or Node 22.18 and newer. Install with `npm ci` and launch with `npm run dev`. The production web build uses relative URLs so it can run under a GitHub project subpath. A browser that restricts local HTML files can use the local server or a hosted copy. For PowerPoint and PDF, install FFmpeg, LibreOffice Impress and the Liberation font families. [Export and verification instructions](docs/EXPORT.md)

## Edit the presentation

- The storyboard owns titles, steps, timing, script and citations. [Slide content model](src/deck/slides.ts)
- The drawing model defines the editable charts, diagrams and geometry. Both the web and PowerPoint render these marks. [Drawing system](src/art)
- The experimental values and the procedure for reproducing them are documented alongside the study. [Scientific claims and data](research/SCIENTIFIC_CLAIMS.md)
- The engineering choices, asset credits and delivery workflow are recorded for future edits. [Decisions](docs/DECISIONS.md) · [Asset provenance](docs/ASSET_PROVENANCE.md) · [Validation](docs/BUILD_PLAN.md)

The delivery workflow builds on pull requests and on `main`. Publication requires the repository's Pages source to be set to **GitHub Actions**. The three files above can be downloaded independently of Pages. [Workflow](.github/workflows/validate.yml) · [Pages settings](https://github.com/Neural-Network-SBU-fall-2026/loop-transformer-presentation/settings/pages)
