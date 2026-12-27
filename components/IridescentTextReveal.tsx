"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./iridescent-text-reveal.css";

const LINE_DURATION_MS = 1100;
const LINE_STAGGER_MS = 120;
const BAND_RATIO = 0.34;
const VIEWPORT_THRESHOLD = 0.4;
const LINE_TOP_TOLERANCE_PX = 2;

type RevealPhase = "ssr" | "pending" | "revealing" | "settled";

type IridescentTextRevealProps = {
  text: string;
  className?: string;
};

type LineMetrics = {
  wordIndexes: number[];
  width: number;
  shifts: number[];
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isSessionLoaderCoveringPage() {
  const root = document.documentElement;
  return (
    root.hasAttribute("data-loader-pending") ||
    root.hasAttribute("data-loader-active") ||
    document.querySelector(".session-loader") !== null
  );
}

function waitForSessionLoaderIdle(signal: AbortSignal) {
  if (!isSessionLoaderCoveringPage()) return Promise.resolve();

  return new Promise<void>((resolve) => {
    const finish = () => {
      if (signal.aborted || isSessionLoaderCoveringPage()) return;
      observer.disconnect();
      resolve();
    };

    const observer = new MutationObserver(finish);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-loader-pending", "data-loader-active"],
    });
    observer.observe(document.body, { childList: true, subtree: true });

    signal.addEventListener(
      "abort",
      () => {
        observer.disconnect();
        resolve();
      },
      { once: true },
    );
    finish();
  });
}

function waitForViewport(element: HTMLElement, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        resolve();
      },
      { threshold: VIEWPORT_THRESHOLD },
    );

    signal.addEventListener(
      "abort",
      () => {
        observer.disconnect();
        resolve();
      },
      { once: true },
    );
    observer.observe(element);
  });
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function splitWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean);
}

function measureLines(words: HTMLElement[]): LineMetrics[] {
  const lines: LineMetrics[] = [];
  let currentTop: number | null = null;

  words.forEach((word, index) => {
    const top = word.offsetTop;
    if (
      currentTop === null ||
      Math.abs(top - currentTop) > LINE_TOP_TOLERANCE_PX
    ) {
      lines.push({ wordIndexes: [index], width: 0, shifts: [] });
      currentTop = top;
      return;
    }
    lines[lines.length - 1]?.wordIndexes.push(index);
  });

  for (const line of lines) {
    const first = words[line.wordIndexes[0] ?? 0];
    const last = words[line.wordIndexes[line.wordIndexes.length - 1] ?? 0];
    if (!first || !last) continue;
    const lineLeft = first.offsetLeft;
    line.width = Math.max(1, last.offsetLeft + last.offsetWidth - lineLeft);
    line.shifts = line.wordIndexes.map((wordIndex) => {
      const word = words[wordIndex];
      return word ? word.offsetLeft - lineLeft : 0;
    });
  }

  return lines;
}

function applyLineMetrics(words: HTMLElement[], lines: LineMetrics[]) {
  lines.forEach((line) => {
    line.wordIndexes.forEach((wordIndex, indexInLine) => {
      const word = words[wordIndex];
      if (!word) return;
      word.style.setProperty("--line-width", `${line.width}px`);
      word.style.setProperty(
        "--line-shift",
        `${line.shifts[indexInLine] ?? 0}px`,
      );
    });
  });
}

function setLineProgress(
  words: HTMLElement[],
  line: LineMetrics,
  progress: number,
) {
  const lead = Math.min(1, Math.max(0, progress)) * 100;
  const trail = Math.max(0, lead - BAND_RATIO * 100);
  line.wordIndexes.forEach((wordIndex) => {
    const word = words[wordIndex];
    if (!word) return;
    word.style.setProperty("--reveal-lead", `${lead}%`);
    word.style.setProperty("--reveal-trail", `${trail}%`);
  });
}

function clearWordAnimation(word: HTMLElement) {
  word.removeAttribute("data-revealing");
  word.style.removeProperty("--reveal-lead");
  word.style.removeProperty("--reveal-trail");
  word.style.removeProperty("--line-width");
  word.style.removeProperty("--line-shift");
  word.style.removeProperty("background-image");
  word.style.removeProperty("background-size");
  word.style.removeProperty("background-position");
  word.style.removeProperty("-webkit-text-fill-color");
  word.style.removeProperty("color");
}

export function IridescentTextReveal({
  text,
  className,
}: IridescentTextRevealProps) {
  const rootRef = useRef<HTMLParagraphElement>(null);
  const visualRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<RevealPhase>("ssr");
  const words = splitWords(text);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    root.style.setProperty("--iridescent-base", getComputedStyle(root).color);

    if (prefersReducedMotion()) {
      setPhase("settled");
      return;
    }

    setPhase("pending");
  }, [text]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (prefersReducedMotion()) {
      setPhase("settled");
      return;
    }

    const abort = new AbortController();
    let frameId = 0;
    let cancelled = false;
    let started = false;

    const visualWords = () =>
      Array.from(
        visualRef.current?.querySelectorAll<HTMLElement>("[data-word]") ?? [],
      );

    const remeasureIfIdle = () => {
      if (cancelled || started) return;
      const wordEls = visualWords();
      if (wordEls.length === 0) return;
      applyLineMetrics(wordEls, measureLines(wordEls));
    };

    const resizeObserver = new ResizeObserver(remeasureIfIdle);
    resizeObserver.observe(root);

    const run = async () => {
      while (!cancelled && visualWords().length === 0) {
        await new Promise<void>((resolve) => {
          frameId = requestAnimationFrame(() => resolve());
        });
      }
      if (cancelled) return;

      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          /* ignore font loading failures */
        }
      }
      if (cancelled) return;

      remeasureIfIdle();

      await Promise.all([
        waitForSessionLoaderIdle(abort.signal),
        waitForViewport(root, abort.signal),
      ]);
      if (cancelled || abort.signal.aborted) return;
      if (prefersReducedMotion()) {
        setPhase("settled");
        return;
      }

      const wordEls = visualWords();
      if (wordEls.length === 0) {
        setPhase("settled");
        return;
      }

      started = true;
      const lines = measureLines(wordEls);
      applyLineMetrics(wordEls, lines);
      wordEls.forEach((word) => {
        word.setAttribute("data-revealing", "");
      });
      lines.forEach((line) => setLineProgress(wordEls, line, 0));
      setPhase("revealing");

      const startedAt = performance.now();
      const totalMs =
        LINE_DURATION_MS + Math.max(0, lines.length - 1) * LINE_STAGGER_MS;

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startedAt;

        lines.forEach((line, lineIndex) => {
          const local =
            (elapsed - lineIndex * LINE_STAGGER_MS) / LINE_DURATION_MS;
          const clamped = Math.min(1, Math.max(0, local));
          setLineProgress(wordEls, line, easeInOutCubic(clamped));

          if (clamped >= 1) {
            line.wordIndexes.forEach((wordIndex) => {
              const word = wordEls[wordIndex];
              if (word) clearWordAnimation(word);
            });
          }
        });

        if (elapsed >= totalMs) {
          wordEls.forEach(clearWordAnimation);
          setPhase("settled");
          return;
        }

        frameId = requestAnimationFrame(tick);
      };

      frameId = requestAnimationFrame(tick);
    };

    void run();

    return () => {
      cancelled = true;
      abort.abort();
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
    };
  }, [text]);

  const split = phase === "pending" || phase === "revealing";
  const rootClassName = ["iridescent-text-reveal", className]
    .filter(Boolean)
    .join(" ");

  return (
    <p
      ref={rootRef}
      className={rootClassName}
      data-phase={phase === "ssr" ? undefined : phase}
      aria-label={split ? text : undefined}
    >
      {split ? (
        <>
          <span className="iridescent-text-reveal__sr">{text}</span>
          <span
            ref={visualRef}
            className="iridescent-text-reveal__visual"
            aria-hidden="true"
          >
            {words.map((word, index) => (
              <span key={`${word}-${index}`}>
                <span className="iridescent-text-reveal__word" data-word="">
                  {index < words.length - 1 ? `${word} ` : word}
                </span>
              </span>
            ))}
          </span>
        </>
      ) : (
        text
      )}
    </p>
  );
}
