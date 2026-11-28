export const W = 1280;
export const H = 720;
export const C = {
  paper: "#F8F9F5",
  white: "#FFFFFF",
  ink: "#152F3E",
  navy: "#10394E",
  blue: "#21688B",
  mid: "#49758A",
  muted: "#47616D",
  grid: "#DCE5E3",
  rule: "#AAC0C4",
  ice: "#E7EFEE",
  pale: "#D3E4E7",
  gold: "#F2CA52",
  ochre: "#896716",
  light: "#AFCAD1",
};
export type Point = [number, number];
export type Face = "serif" | "sans" | "mono";
export type Model = "cover" | "untied" | "shared" | "running";
export type Align = "start" | "middle" | "end";
export interface TextStyle {
  face?: Face;
  color?: string;
  bold?: boolean;
  italic?: boolean;
  align?: Align;
  width?: number;
  href?: string;
}
export type Mark =
  | ({
      kind: "text";
      x: number;
      y: number;
      value: string;
      size: number;
    } & TextStyle)
  | {
      kind: "rect";
      x: number;
      y: number;
      w: number;
      h: number;
      fill: string;
      stroke: string;
      sw: number;
    }
  | {
      kind: "circle";
      x: number;
      y: number;
      r: number;
      fill: string;
      stroke: string;
      sw: number;
    }
  | {
      kind: "path";
      points: Point[];
      fill: string;
      stroke: string;
      sw: number;
      closed: boolean;
    }
  | { kind: "logo"; x: number; y: number; w: number; h: number }
  | { kind: "model"; x: number; y: number; w: number; h: number; mode: Model };

export class Drawing {
  marks: Mark[] = [];
  text(x: number, y: number, value: string, size = 22, style: TextStyle = {}) {
    this.marks.push({ kind: "text", x, y, value, size, ...style });
  }
  lines(
    x: number,
    y: number,
    value: string[],
    size = 22,
    leading = 29,
    style: TextStyle = {},
  ) {
    value.forEach((row, i) => this.text(x, y + i * leading, row, size, style));
  }
  label(x: number, y: number, value: string, color = C.muted, size = 16) {
    this.text(x, y, value, size, { face: "mono", color, bold: true });
  }
  rect(
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string,
    stroke = "none",
    sw = 1,
  ) {
    this.marks.push({ kind: "rect", x, y, w, h, fill, stroke, sw });
  }
  circle(
    x: number,
    y: number,
    r: number,
    fill: string,
    stroke = "none",
    sw = 1,
  ) {
    this.marks.push({ kind: "circle", x, y, r, fill, stroke, sw });
  }
  path(
    points: Point[],
    stroke = C.navy,
    sw = 2,
    fill = "none",
    closed = false,
  ) {
    this.marks.push({ kind: "path", points, fill, stroke, sw, closed });
  }
  line(x: number, y: number, x2: number, y2: number, color = C.rule, sw = 1.5) {
    this.path(
      [
        [x, y],
        [x2, y2],
      ],
      color,
      sw,
    );
  }
  arrow(points: Point[], color = C.blue, sw = 3, tip = 9) {
    this.path(points, color, sw);
    const [x, y] = points.at(-1)!;
    const [prevX, prevY] = points.at(-2)!;
    const angle = Math.atan2(y - prevY, x - prevX);
    const a = angle + 0.5,
      b = angle - 0.5;
    this.path(
      [
        [x, y],
        [x - tip * Math.cos(a), y - tip * Math.sin(a)],
        [x - tip * Math.cos(b), y - tip * Math.sin(b)],
      ],
      color,
      1,
      color,
      true,
    );
  }
  node(
    x: number,
    y: number,
    w: number,
    h: number,
    value: string,
    active = false,
    size = 22,
  ) {
    this.rect(x, y, w, h, active ? C.gold : C.ice, active ? C.ochre : C.rule);
    this.text(x + w / 2, y + h / 2 + size * 0.34, value, size, {
      align: "middle",
      bold: true,
    });
  }
  model(x: number, y: number, w: number, h: number, mode: Model) {
    this.marks.push({ kind: "model", x, y, w, h, mode });
  }
  logo(x: number, y: number, size: number) {
    this.rect(x, y, size, size, C.navy);
    this.marks.push({
      kind: "logo",
      x: x + 5,
      y: y + 5,
      w: size - 10,
      h: size - 10,
    });
  }
}

export function wrap(text: string, maxChars: number) {
  const rows: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if (line && line.length + word.length + 1 > maxChars) {
      rows.push(line);
      line = "";
    }
    line += (line ? " " : "") + word;
  }
  if (line) rows.push(line);
  return rows;
}
