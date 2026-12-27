"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./iridescent-text-reveal.css";

const LINE_DURATION_MS = 1100;
const LINE_STAGGER_MS = 120;
const BAND_RATIO = 0.35;
const VIEWPORT_THRESHOLD = 0.4;
const LINE_TOP_TOLERANCE_PX = 2;

type RevealPhase = "ssr" | "pending" | "revealing" | "plain";

type IridescentTextRevealProps = {
  text: string;
  className?: string;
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

function groupLineStrings(words: string[], wordEls: HTMLElement[]) {
  const lines: string[][] = [];
  let currentTop: number | null = null;

  wordEls.forEach((wordEl, index) => {
    const top = wordEl.offsetTop;
    if (
      currentTop === null ||
      Math.abs(top - currentTop) > LINE_TOP_TOLERANCE_PX
    ) {
      lines.push([]);
      currentTop = top;
    }
    lines[lines.length - 1]?.push(words[index] ?? "");
  });

  return lines.map((line) => line.join(" "));
}

function lineGradient(baseColor: string, easedProgress: number) {
  const e = easedProgress * (1 + BAND_RATIO);
  const lead = e * 100;
  const trail = (e - BAND_RATIO) * 100;
  const band = lead - trail;
  const peach = trail + band * 0.2;
  const rose = trail + band * 0.4;
  const lavender = trail + band * 0.6;
  const blue = trail + band * 0.8;

  return `linear-gradient(90deg, ${baseColor} 0%, ${baseColor} ${trail}%, var(--color-iridescent-peach) ${peach}%, var(--color-iridescent-rose) ${rose}%, var(--color-iridescent-lavender) ${lavender}%, var(--color-iridescent-blue) ${blue}%, transparent ${lead}%)`;
}

function paintLine(line: HTMLElement, baseColor: string, easedProgress: number) {
  line.style.backgroundImage = lineGradient(baseColor, easedProgress);
  line.style.backgroundRepeat = "no-repeat";
  line.style.backgroundSize = "100% 100%";
  line.style.setProperty("-webkit-background-clip", "text");
  line.style.backgroundClip = "text";
  line.style.color = "transparent";
  line.style.setProperty("-webkit-text-fill-color", "transparent");
}

function settleLine(line: HTMLElement) {
  line.style.backgroundImage = "none";
  line.style.backgroundRepeat = "";
  line.style.backgroundSize = "";
  line.style.removeProperty("-webkit-background-clip");
  line.style.backgroundClip = "";
  line.style.color = "inherit";
  line.style.setProperty("-webkit-text-fill-color", "currentColor");
}

export function IridescentTextReveal({
  text,
  className,
}: IridescentTextRevealProps) {
  const rootRef = useRef<HTMLParagraphElement>(null);
  const visualRef = useRef<HTMLSpanElement>(null);
  const completedWidthRef = useRef<number | null>(null);
  const [phase, setPhase] = useState<RevealPhase>("ssr");
  const [lineTexts, setLineTexts] = useState<string[] | null>(null);
  const words = splitWords(text);
  const wordsRef = useRef(words);
  wordsRef.current = words;

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    root.style.setProperty("--iridescent-base", getComputedStyle(root).color);

    if (prefersReducedMotion()) {
      setPhase("plain");
      return;
    }

    setPhase("pending");
  }, [text]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (prefersReducedMotion()) {
      setPhase("plain");
      return;
    }

    const abort = new AbortController();
    let frameId = 0;
    let cancelled = false;
    let finished = false;

    const visualWords = () =>
      Array.from(
        visualRef.current?.querySelectorAll<HTMLElement>("[data-word]") ?? [],
      );

    const wipeLines = () =>
      Array.from(
        visualRef.current?.querySelectorAll<HTMLElement>("[data-wipe-line]") ??
          [],
      );

    const waitForFrame = () =>
      new Promise<void>((resolve) => {
        frameId = requestAnimationFrame(() => resolve());
      });

    const run = async () => {
      while (!cancelled && visualWords().length === 0) {
        await waitForFrame();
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

      await Promise.all([
        waitForSessionLoaderIdle(abort.signal),
        waitForViewport(root, abort.signal),
      ]);
      if (cancelled || abort.signal.aborted) return;
      if (prefersReducedMotion()) {
        setPhase("plain");
        return;
      }

      const wordEls = visualWords();
      if (wordEls.length === 0) {
        setPhase("plain");
        return;
      }

      setLineTexts(groupLineStrings(wordsRef.current, wordEls));

      while (!cancelled && wipeLines().length === 0) {
        await waitForFrame();
      }
      if (cancelled) return;

      const lines = wipeLines();
      const baseColor =
        root.style.getPropertyValue("--iridescent-base").trim() ||
        getComputedStyle(root).color;

      lines.forEach((line) => paintLine(line, baseColor, 0));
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
          paintLine(line, baseColor, easeInOutCubic(clamped));

          if (clamped >= 1) {
            settleLine(line);
          }
        });

        if (elapsed >= totalMs) {
          lines.forEach(settleLine);
          finished = true;
          completedWidthRef.current = root.getBoundingClientRect().width;
          return;
        }

        frameId = requestAnimationFrame(tick);
      };

      frameId = requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(() => {
      if (cancelled || !finished) return;
      const width = root.getBoundingClientRect().width;
      const previous = completedWidthRef.current;
      if (previous !== null && Math.abs(width - previous) > 0.5) {
        setLineTexts(null);
        setPhase("plain");
      }
    });
    resizeObserver.observe(root);

    void run();

    return () => {
      cancelled = true;
      abort.abort();
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
    };
  }, [text]);

  const showPlain = phase === "ssr" || phase === "plain";
  const rootClassName = ["iridescent-text-reveal", className]
    .filter(Boolean)
    .join(" ");

  return (
    <p
      ref={rootRef}
      className={rootClassName}
      data-phase={phase === "ssr" ? undefined : phase}
      aria-label={showPlain ? undefined : text}
    >
      {showPlain ? (
        text
      ) : (
        <>
          <span className="iridescent-text-reveal__sr">{text}</span>
          <span
            ref={visualRef}
            className="iridescent-text-reveal__visual"
            aria-hidden="true"
          >
            {lineTexts
              ? lineTexts.map((line, index) => (
                  <span
                    key={`${line}-${index}`}
                    className="wipe-line"
                    data-wipe-line=""
                  >
                    {line}
                  </span>
                ))
              : words.map((word, index) => (
                  <span
                    key={`${word}-${index}`}
                    className="iridescent-text-reveal__word"
                    data-word=""
                  >
                    {index < words.length - 1 ? `${word} ` : word}
                  </span>
                ))}
          </span>
        </>
      )}
    </p>
  );
}
