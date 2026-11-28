import { writeFile } from "node:fs/promises";
import { slides, identity, discussion } from "../src/deck/slides.ts";
import { clock } from "../src/deck/navigation.ts";
import references from "../research/references.json" with { type: "json" };

const total = slides.reduce((sum, s) => sum + s.seconds, 0);
const startTimes = slides.map((_, i) =>
  slides.slice(0, i).reduce((sum, s) => sum + s.seconds, 0),
);
const numbers = slides.map((_, i) => String(i + 1).padStart(2, "0"));
const sourceLink = (r) => "https://arxiv.org/abs/" + r.arxiv;
const linked = (r) =>
  "[" +
  r.authors[0].split(" ").at(-1) +
  " et al. (" +
  r.year +
  ")](" +
  sourceLink(r) +
  ")";
const script = [
  "# How to Loop Your Transformer",
  identity.presenter +
    " · " +
    identity.course +
    " · " +
    identity.university +
    " · " +
    identity.term,
  "Speaker script for a " +
    clock(total) +
    " presentation. Times include the live demonstrations and the closing invitation. The bibliography and technical backup follow the timed talk.",
];
const storyline = [
  "# Running order",
  "The presenter reaches the discussion slide at " +
    clock(startTimes[discussion]) +
    ". The closing prompt brings the scheduled talk to " +
    clock(total) +
    ". Open-ended discussion follows.",
  "| Slide | Title | Start | Time |\n|---|---|---:|---:|",
];
for (const [i, s] of slides.entries()) {
  const range = s.seconds
    ? clock(startTimes[i]) + "–" + clock(startTimes[i] + s.seconds)
    : "Available during discussion";
  script.push(
    "## " + numbers[i] + " · " + s.title,
    range + " · " + s.section,
    s.notes,
    "**Presenter cue** " + s.cue,
  );
  if (s.steps.length)
    script.push(
      s.steps
        .map(([label, caption]) => "- **" + label + "**  " + caption)
        .join("\n"),
    );
  script.push(
    s.source +
      ". " +
      s.refs
        .map((id) => linked(references.find((r) => r.id === id)))
        .join(" · "),
  );
  storyline.push(
    "| " +
      numbers[i] +
      " | " +
      s.title +
      " | " +
      (s.seconds ? clock(startTimes[i]) : "—") +
      " | " +
      (s.seconds ? clock(s.seconds) : "—") +
      " |",
  );
}
const register = [
  "# Cited editions",
  "The six entries below supply the study, its scientific context and the original parallel loop design. Slide numbers identify where each paper is used, including the bibliography.",
];
for (const r of references) {
  const where = slides.flatMap((s, i) =>
    s.refs.includes(r.id) ? [numbers[i]] : [],
  );
  register.push(
    "## " + r.title,
    r.authors.join(", ") +
      ". " +
      r.year +
      ". " +
      r.edition +
      ". [" +
      "arXiv:" +
      r.arxiv +
      "](" +
      sourceLink(r) +
      ") · [arXiv DOI](https://doi.org/10.48550/arXiv." +
      r.arxiv.replace(/v\d+$/, "") +
      ")",
    r.role + ". Slides " + where.join(", ") + ".",
  );
}
await writeFile("content/SLIDE_CONTENT.md", script.join("\n\n") + "\n");
await writeFile(
  "content/STORYLINE.md",
  storyline.slice(0, 2).join("\n\n") +
    "\n\n" +
    storyline.slice(2).join("\n") +
    "\n",
);
await writeFile("research/REFERENCES.md", register.join("\n\n") + "\n");
console.log("Wrote the speaker script, running order and full bibliography.");
