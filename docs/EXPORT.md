# Build, export and verify

Run commands at the repository root with Node 24 or Node 22.18+. The lockfile pins dependencies. For native exports install FFmpeg with libx264 and LibreOffice Impress with the `soffice` command. Liberation Serif, Sans and Mono keep text metrics consistent across machines. Artifact verification uses Python 3 and PyMuPDF 1.26.6. Browser checks use an installed Chrome/Chromium or the Chromium version supplied by Playwright.

```sh
npm ci
npm test
npm run exports
python -m pip install PyMuPDF==1.26.6
python scripts/verify-exports.py
npm run test:browser
```

On systems that manage Python packages centrally, run the Python commands inside a virtual environment. If Chrome has a nonstandard location, set `CHROME_BIN` to the executable. On a machine without an installed browser, `npx playwright-core install chromium` supplies the matching test browser.

| Command | Product |
|---|---|
| `npm run dev` | Development server with live updates. |
| `npm run build` | TypeScript check, deployable relative-path site under `dist/`, and self-contained HTML under `exports/`. |
| `npm run preview` | Local server for the production build. |
| `npm run pptx` | Editable widescreen PowerPoint. FFmpeg renders the stack clip locally. The slide also contains editable model geometry behind its media object. |
| `npm run pdf` | Fresh PowerPoint and a PDF rendered from a temporary copy using a private Impress profile. The model slide uses its underlying editable geometry for the static handout. |
| `npm run notes` | Markdown speaker script, running order and full reference register. |
| `npm run exports` | All three presentation formats and generated text documents. |

The three files in `exports/` are tracked for direct download. Routine changes to the storyboard should be followed by a complete export. PowerPoint and PDF contain build metadata, so validate their page content and geometry across builds. The browser bundle and generated Markdown are checked for drift in CI.

## Inspect the rendering

`npm run test:browser` serves the real build below a repository subpath and visits every reveal, measures text bounds and intersections, exercises the controls, and tests the standalone HTML with the network offline. Set `SLIDE_SCREENSHOTS=/tmp/loop-slides` to save each view and a portrait example. The file-URL check reports an explicit skip on managed browsers that prohibit opening local files. The single-resource and offline interaction checks still run.

`python scripts/verify-exports.py` compares native PowerPoint text and notes against the storyboard, checks shape IDs and the video target, decodes the motion, and renders every PDF page. It compares PDF glyphs and links against each expected mark and checks bounds, vector geometry and aspect ratio. The presentation’s static view of each scene is defined in the storyboard. [Validation record](BUILD_PLAN.md)

## GitHub Pages

The workflow builds and tests all deliverables before uploading `dist/` as the Pages artifact. It checks the repository’s Pages source before requesting deployment. A previous deployment reached GitHub’s deployment API and returned HTTP 404. To publish, a repository administrator can select **Settings → Pages → Build and deployment → Source → GitHub Actions**, then rerun **Build and deliver presentation** on `main`. The deployment job reports the live URL after GitHub accepts the deployment. [Pages settings](https://github.com/Neural-Network-SBU-fall-2026/loop-transformer-presentation/settings/pages) · [Workflow runs](https://github.com/Neural-Network-SBU-fall-2026/loop-transformer-presentation/actions/workflows/validate.yml)
