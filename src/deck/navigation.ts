import { slides, discussion, finalStep } from "./slides.ts";

export interface Position {
  index: number;
  step: number;
}
export const start: Position = { index: 0, step: 0 };

export function position(index: number, step = 0): Position {
  const i = Number.isInteger(index)
    ? Math.max(0, Math.min(slides.length - 1, index))
    : 0;
  return {
    index: i,
    step: Number.isInteger(step)
      ? Math.max(0, Math.min(finalStep(slides[i]), step))
      : 0,
  };
}
export function advance(p: Position, direction: 1 | -1): Position {
  if (direction === 1)
    return p.step < finalStep(slides[p.index])
      ? position(p.index, p.step + 1)
      : p.index < slides.length - 1
        ? position(p.index + 1)
        : p;
  return p.step > 0
    ? position(p.index, p.step - 1)
    : p.index > 0
      ? position(p.index - 1, finalStep(slides[p.index - 1]))
      : p;
}
export function fromHash(hash: string) {
  const [id, step] = hash.replace(/^#\/?/, "").split("/");
  return position(
    slides.findIndex((s) => s.id === id),
    Number(step || 1) - 1,
  );
}
export function hashFor(p: Position) {
  return "#/" + slides[p.index].id + (p.step ? "/" + (p.step + 1) : "");
}
export function autoplayDelay(p: Position) {
  const slide = slides[p.index];
  return (slide.seconds * 1000) / Math.max(1, slide.steps.length);
}
export const canPlay = (p: Position) => p.index < discussion;
export function clock(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}
