import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  List,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  X,
  ZoomIn,
} from "lucide-react";
import { SlideView } from "./SlideView.tsx";
import { slides, identity, discussion, finalStep } from "./deck/slides.ts";
import {
  advance,
  autoplayDelay,
  canPlay,
  clock,
  fromHash,
  hashFor,
  position,
  start,
  type Position,
} from "./deck/navigation.ts";
import references from "../research/references.json" with { type: "json" };

type Panel = "index" | "notes" | null;
export default function App() {
  const [p, setP] = useState(() => fromHash(location.hash));
  const [playing, setPlaying] = useState(false),
    [panel, setPanel] = useState<Panel>(null);
  const [full, setFull] = useState(false),
    [zoom, setZoom] = useState(false),
    [status, setStatus] = useState("");
  const dialog = useRef<HTMLDialogElement>(null),
    gesture = useRef<{ x: number; y: number } | null>(null);
  const slide = slides[p.index];
  const requested = useRef(p),
    transition = useRef<ViewTransition | null>(null);
  const go = useCallback((next: Position) => {
    const previous = requested.current;
    requested.current = next;
    transition.current?.skipTransition();
    const pair = [slides[previous.index].id, slides[next.index].id];
    // The attention and MLP labels travel from the residual path to the execution trace.
    if (
      pair.includes("block") &&
      pair.includes("components") &&
      document.startViewTransition &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const active = document.startViewTransition(() => {
        if (requested.current === next) flushSync(() => setP(next));
      });
      transition.current = active;
      void active.finished.finally(() => {
        if (transition.current === active) transition.current = null;
      });
    } else setP(next);
  }, []);
  const move = useCallback(
    (dir: 1 | -1) => {
      setPlaying(false);
      go(advance(requested.current, dir));
    },
    [go],
  );
  const jump = useCallback(
    (i: number, s = 0) => {
      setPlaying(false);
      setPanel(null);
      go(position(i, s));
    },
    [go],
  );
  const show = useCallback((next: Panel) => {
    setPlaying(false);
    setPanel(next);
  }, []);
  const fullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setStatus("Fullscreen is unavailable in this window.");
    }
  }, []);
  useEffect(() => {
    const read = () => {
      setPlaying(false);
      go(fromHash(location.hash));
    };
    const resized = () => setFull(Boolean(document.fullscreenElement));
    const visibility = () => {
      if (document.hidden) setPlaying(false);
    };
    window.addEventListener("hashchange", read);
    document.addEventListener("fullscreenchange", resized);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("hashchange", read);
      document.removeEventListener("fullscreenchange", resized);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [go]);
  useEffect(() => {
    const hash = hashFor(p);
    if (location.hash !== hash) history.replaceState(null, "", hash);
    document.title = slide.title + " · " + identity.course;
    if (!canPlay(p)) setPlaying(false);
    if (!playing || !canPlay(p)) return;
    const timer = window.setTimeout(
      () => go(advance(requested.current, 1)),
      autoplayDelay(p),
    );
    return () => clearTimeout(timer);
  }, [p, playing, slide.title, go]);
  useEffect(() => {
    if (panel && !dialog.current?.open) dialog.current?.showModal();
    if (!panel && dialog.current?.open) dialog.current.close();
  }, [panel]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (panel || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented)
        return;
      if (
        e.key === " " &&
        (e.target as Element)?.closest("button,a,input,select")
      )
        return;
      if (["ArrowRight", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        move(1);
      }
      if (["ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        move(-1);
      }
      if (e.key === "Home") {
        e.preventDefault();
        jump(0);
      }
      if (e.key === "End") {
        e.preventDefault();
        jump(discussion);
      }
      if (e.key.toLowerCase() === "f") void fullscreen();
      if (e.key.toLowerCase() === "p" && canPlay(p)) setPlaying((v) => !v);
      if (e.key.toLowerCase() === "n") show("notes");
      if (e.key.toLowerCase() === "i") show("index");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [p, panel, move, jump, show, fullscreen]);
  return (
    <main className="studio">
      <div
        className={"viewport" + (zoom ? " zoomed" : "")}
        onTouchStart={(e) => {
          if (
            !zoom &&
            e.touches.length === 1 &&
            !(e.target as Element).closest("canvas,a")
          )
            gesture.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
        }}
        onTouchEnd={(e) => {
          const g = gesture.current;
          gesture.current = null;
          if (!g) return;
          const t = e.changedTouches[0],
            dx = t.clientX - g.x;
          if (Math.abs(dx) > 55 && Math.abs(t.clientY - g.y) < Math.abs(dx) / 2)
            move(dx < 0 ? 1 : -1);
        }}
        onTouchCancel={() => {
          gesture.current = null;
        }}
      >
        <div className="sheet" key={slide.id}>
          <SlideView index={p.index} step={p.step} />
        </div>
      </div>
      <section className="reader" aria-label="Reading view">
        <button onClick={() => setZoom((v) => !v)} aria-pressed={zoom}>
          <ZoomIn size={16} />
          {zoom ? "Fit slide" : "Enlarge slide"}
        </button>
        <h1>{slide.title}</h1>
        <p>{slide.lead}</p>
        <p>{slide.steps[p.step]?.[1]}</p>
      </section>
      <nav className="toolbar" aria-label="Presentation controls">
        <div className="nav-group">
          <button onClick={() => show("index")} title="Slide index (I)">
            <List />
            <span>Slides</span>
          </button>
          <button onClick={() => show("notes")} title="Speaker notes (N)">
            <BookOpen />
            <span>Notes</span>
          </button>
        </div>
        <div className="step-list" aria-label="Scene steps">
          {slide.steps.map(([label], i) => (
            <button
              key={label}
              aria-pressed={p.step === i}
              onClick={() => jump(p.index, i)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="nav-group transport">
          <button
            aria-label="Restart presentation"
            title="Restart (Home)"
            onClick={() => jump(start.index)}
          >
            <RotateCcw />
          </button>
          <button
            aria-label={playing ? "Pause autoplay" : "Start autoplay"}
            title="Timed autoplay (P)"
            aria-pressed={playing}
            onClick={() => setPlaying((v) => !v)}
            disabled={!canPlay(p)}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button
            aria-label={full ? "Exit fullscreen" : "Enter fullscreen"}
            title="Fullscreen (F)"
            onClick={() => void fullscreen()}
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
          <button
            aria-label="Previous step or slide"
            onClick={() => move(-1)}
            disabled={p.index === 0 && !p.step}
          >
            <ArrowLeft />
          </button>
          <button
            className="next"
            aria-label="Next step or slide"
            onClick={() => move(1)}
            disabled={
              p.index === slides.length - 1 && p.step === finalStep(slide)
            }
          >
            <ArrowRight />
          </button>
        </div>
      </nav>
      <div className="sr-only" aria-live="polite">
        {status ||
          `Slide ${p.index + 1} of ${slides.length}. ${slide.title}. ${slide.steps[p.step]?.[0] ?? ""}`}
      </div>
      {status && (
        <button className="notice" onClick={() => setStatus("")}>
          {status}
        </button>
      )}
      <dialog
        ref={dialog}
        onCancel={() => setPanel(null)}
        onClose={() => setPanel(null)}
        aria-labelledby="panel-title"
      >
        <div className="dialog-head">
          <h2 id="panel-title">
            {panel === "index" ? "Slide index" : "Speaker notes"}
          </h2>
          <button aria-label="Close panel" onClick={() => show(null)}>
            <X />
          </button>
        </div>
        {panel === "index" ? (
          <ol className="index">
            {slides.map((s, i) => (
              <li key={s.id}>
                <button
                  aria-current={i === p.index ? "page" : undefined}
                  onClick={() => jump(i)}
                >
                  <small>{String(i + 1).padStart(2, "0")}</small>
                  {s.title}
                  <small>
                    {s.seconds
                      ? clock(s.seconds)
                      : s.section.startsWith("References")
                        ? "Source"
                        : "Backup"}
                  </small>
                </button>
              </li>
            ))}
          </ol>
        ) : panel === "notes" ? (
          <article className="notes">
            <p className="eyebrow">
              {slide.section}
              {slide.seconds ? "  /  " + clock(slide.seconds) : ""}
            </p>
            <h3>{slide.title}</h3>
            <p>{slide.notes}</p>
            <aside>{slide.cue}</aside>
            <p>{slide.source}</p>
            {slide.refs.map((id) => {
              const r = references.find((ref) => ref.id === id)!;
              return (
                <a
                  key={id}
                  href={"https://arxiv.org/abs/" + r.arxiv}
                  target="_blank"
                  rel="noreferrer"
                >
                  {r.title}
                </a>
              );
            })}
            {(slide.id === "cover" || slide.id === "questions") && (
              <p>
                SBU logo by Seyed Mohammad Shabiri.{" "}
                <a href="https://commons.wikimedia.org/wiki/File:Sbu-logo.svg">
                  Source
                </a>{" "}
                ·{" "}
                <a href="https://creativecommons.org/licenses/by-sa/4.0/">
                  CC BY-SA 4.0
                </a>
                .
              </p>
            )}
          </article>
        ) : null}
      </dialog>
    </main>
  );
}
