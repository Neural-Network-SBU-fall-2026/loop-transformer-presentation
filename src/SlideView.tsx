import { useEffect, useMemo, useRef, useState } from "react";
import { slides } from "./deck/slides.ts";
import { C, H, W, type Mark } from "./art/drawing.ts";
import { compose } from "./art/layout.ts";
import { project, surfaces, initialYaw, viewScale } from "./art/stack.ts";
import { SpatialStack } from "./SpatialStack.tsx";
import logo from "../public/assets/brand/sbu-logo.svg?raw";

const logoUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(logo);
type ModelMark = Extract<Mark, { kind: "model" }>;

function ModelView({ m }: { m: ModelMark }) {
  const [live, setLive] = useState(false);
  const faces = useMemo(
    () =>
      project(
        surfaces(m.mode),
        initialYaw,
        viewScale(m.mode, m.w, m.h),
        m.x + m.w / 2,
        m.y + m.h / 2,
      ),
    [m],
  );
  return (
    <g data-model={m.mode} data-webgl={live ? "ready" : "poster"}>
      {!live && (
        <g>
          {faces.map((f, i) => (
            <polygon
              key={i}
              points={f.points.map((p) => p.join(",")).join(" ")}
              fill={f.color}
            />
          ))}
        </g>
      )}
      {m.mode !== "cover" && (
        <foreignObject x={m.x} y={m.y} width={m.w} height={m.h}>
          <SpatialStack mode={m.mode} w={m.w} h={m.h} onReady={setLive} />
        </foreignObject>
      )}
    </g>
  );
}

function Edge({
  m,
  animate,
}: {
  m: Extract<Mark, { kind: "path" }>;
  animate: boolean;
}) {
  const points = m.points.map((p) => p.join(",")).join(" ");
  const previous = useRef(points),
    motion = useRef<SVGAnimateElement>(null);
  useEffect(() => {
    const node = motion.current;
    if (
      node &&
      points !== previous.current &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      node.setAttribute("from", previous.current);
      node.setAttribute("to", points);
      node.beginElement();
    }
    previous.current = points;
  }, [points]);
  const attrs = {
    points,
    fill: m.fill,
    stroke: m.stroke,
    strokeWidth: m.sw,
    strokeLinejoin: "round" as const,
  };
  const transition = animate ? (
    <animate
      ref={motion}
      attributeName="points"
      dur="0.38s"
      begin="indefinite"
    />
  ) : null;
  return m.closed ? (
    <polygon {...attrs}>{transition}</polygon>
  ) : (
    <polyline {...attrs}>{transition}</polyline>
  );
}

function Element({
  m,
  animate,
  name,
}: {
  m: Mark;
  animate: boolean;
  name?: string;
}) {
  switch (m.kind) {
    case "text": {
      const t = (
        <text
          x={m.x}
          y={m.y}
          style={name ? { viewTransitionName: name } : undefined}
          className={"face-" + (m.face ?? "sans")}
          fill={m.color ?? C.ink}
          fontSize={m.size}
          fontWeight={m.bold ? 700 : 400}
          fontStyle={m.italic ? "italic" : "normal"}
          textAnchor={m.align ?? "start"}
        >
          {m.value}
        </text>
      );
      return m.href ? (
        <a href={m.href} target="_blank" rel="noreferrer">
          {t}
        </a>
      ) : (
        t
      );
    }
    case "rect":
      return (
        <rect
          x={m.x}
          y={m.y}
          width={m.w}
          height={m.h}
          fill={m.fill}
          stroke={m.stroke}
          strokeWidth={m.sw}
        />
      );
    case "circle":
      return (
        <circle
          cx={m.x}
          cy={m.y}
          r={m.r}
          fill={m.fill}
          stroke={m.stroke}
          strokeWidth={m.sw}
        />
      );
    case "path":
      return <Edge m={m} animate={animate} />;
    case "logo":
      return (
        <image
          href={logoUrl}
          x={m.x}
          y={m.y}
          width={m.w}
          height={m.h}
          aria-label="Shahid Beheshti University logo"
        />
      );
    case "model":
      return <ModelView m={m} />;
  }
}
export function SlideView({ index, step }: { index: number; step: number }) {
  const marks = useMemo(() => compose(index, step), [index, step]),
    slide = slides[index];
  const labels =
    slide.id === "block"
      ? ["GQA attention", "SwiGLU MLP"]
      : slide.id === "components"
        ? ["A", "M"]
        : [];
  const shared = labels.map((value) =>
    marks.findIndex((m) => m.kind === "text" && m.value === value),
  );
  return (
    <svg
      className="slide"
      viewBox={`0 0 ${W} ${H}`}
      role="group"
      aria-labelledby="slide-title"
      data-slide={slide.id}
      data-step={step + 1}
    >
      <title id="slide-title">{slide.title}</title>
      <desc>
        {slide.lead} {slide.steps[step]?.[1]}
      </desc>
      {marks.map((m, i) => (
        <Element
          key={m.kind === "model" ? "spatial" : m.kind + i}
          m={m}
          animate={slide.id === "shift"}
          name={["attention-map", "mlp-map"][shared.indexOf(i)]}
        />
      ))}
    </svg>
  );
}
