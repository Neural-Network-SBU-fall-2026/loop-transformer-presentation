import test from "node:test";
import assert from "node:assert/strict";
import {
  slides,
  discussion,
  finalStep,
  staticStep,
} from "../src/deck/slides.ts";
import {
  advance,
  fromHash,
  hashFor,
  position,
  start,
  canPlay,
  autoplayDelay,
} from "../src/deck/navigation.ts";
import { compose } from "../src/art/layout.ts";
import { surfaces } from "../src/art/stack.ts";
import outcomes from "../research/data/outcomes.json" with { type: "json" };
import models from "../research/data/models.json" with { type: "json" };
import refs from "../research/references.json" with { type: "json" };

test("the timed talk ends at Q&A and each cited work has a role", () => {
  assert.equal(new Set(slides.map((s) => s.id)).size, slides.length);
  assert.equal(slides[discussion].id, "questions");
  assert.equal(
    slides.reduce((sum, s) => sum + s.seconds, 0),
    1195,
  );
  assert.equal(refs.length, 6);
  for (const [i, s] of slides.entries()) {
    assert.equal(s.seconds > 0, i <= discussion);
    assert.ok(s.notes && s.source && s.cue);
    for (const id of s.refs) assert.ok(refs.some((r) => r.id === id));
  }
  for (const ref of refs)
    assert.ok(slides.slice(0, discussion).some((s) => s.refs.includes(ref.id)));
});
test("every reachable reveal round-trips through links and reversible navigation", () => {
  let p = start;
  for (let i = 0; i < slides.length; i++) {
    for (let s = 0; s <= finalStep(slides[i]); s++) {
      assert.deepEqual(p, position(i, s));
      assert.deepEqual(fromHash(hashFor(p)), p);
      const next = advance(p, 1);
      if (i !== slides.length - 1 || s !== finalStep(slides[i]))
        assert.deepEqual(advance(next, -1), p);
      p = next;
    }
  }
  assert.deepEqual(advance(start, -1), start);
  assert.deepEqual(fromHash("#/unknown/30"), start);
  assert.equal(fromHash("#/gate/NaN").step, 0);
  assert.equal(
    fromHash("#/gate/9999").step,
    finalStep(slides.find((s) => s.id === "gate")!),
  );
});
test("autoplay budgets every reveal and stops at the discussion", () => {
  for (const [i, s] of slides.entries()) {
    assert.equal(canPlay(position(i)), i < discussion);
    assert.ok(
      Math.abs(
        autoplayDelay(position(i)) * Math.max(s.steps.length, 1) -
          s.seconds * 1000,
      ) < 0.01,
    );
  }
});
test("every static and interactive drawing is finite and has the correct citation and folio", () => {
  slides.forEach((s, i) => {
    assert.ok(staticStep(s) <= finalStep(s));
    const drawings = new Set<string>();
    for (let j = 0; j <= finalStep(s); j++) {
      const marks = compose(i, j);
      assert.ok(marks.find((m) => m.kind === "text" && m.value === s.source));
      assert.ok(
        marks.find(
          (m) => m.kind === "text" && m.value.endsWith(" / " + slides.length),
        ),
      );
      const figure = marks.filter((m) => m.kind !== "text");
      for (const m of figure) {
        const values =
          m.kind === "path"
            ? m.points.flat()
            : Object.values(m).filter((v) => typeof v === "number");
        assert.ok(values.every(Number.isFinite), s.id);
      }
      drawings.add(JSON.stringify(figure));
    }
    // An explanatory reveal changes visible geometry, selections or data, beyond its narration.
    assert.equal(drawings.size, Math.max(s.steps.length, 1), s.id);
  });
});
test("the conceptual model stores precisely the stated number of slabs", () => {
  assert.equal(surfaces("untied").length, 100 * 6);
  assert.equal(surfaces("shared").length, 25 * 6);
});
test("the reviewed Figure 3 and 8 panels retain their separate populations and observed ordering", () => {
  assert.equal(outcomes.sweep.model, "100M");
  assert.equal(outcomes.sweep.tpp, 10);
  assert.deepEqual(outcomes.sweep.loops, [1, 2, 4, 8, 16, 32]);
  assert.deepEqual(
    outcomes.sweep.series["Full-Stack"],
    [1.27, 1.257, 1.255, 1.264, 1.271, 1.28],
  );
  assert.deepEqual(outcomes.parallel.loops, [1, 2, 4]);
  assert.deepEqual(outcomes.parallel.series.Shifted, [0.918, 0.897, 0.893]);
  assert.ok(
    outcomes.parallel.series.Unshifted[2] < outcomes.parallel.series.Shifted[2],
  );
  assert.equal(models.length, 6);
  assert.equal(Math.round((models.at(-1)!.budget * 40) / 100) / 10, 38.7);
});
