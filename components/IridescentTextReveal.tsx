"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useEntranceReady } from "@/components/EntranceReady";
import {
  prefersReducedMotion,
  waitForHeroEntrance,
} from "@/lib/hero-entrance";
import "./iridescent-text-reveal.css";

const LINE_DURATION_MS = 1100;
const LINE_STAGGER_MS = 120;
const MULTILINE_STAGGER_MS = 85;
const BAND_RATIO = 0.35;
const LINE_TOP_TOLERANCE_PX = 2;

type RevealPhase = "ssr" | "pending" | "revealing" | "plain";

type IridescentTextRevealProps = {
  text: string;
  className?: string;
  delayMs?: number;
  lineStaggerMs?: number;
  tightenMultilineStagger?: boolean;
};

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

  return `linear-gradient(90deg, ${baseColor} 0%, ${baseColor} ${trail}%, var(--irid-indigo) ${peach}%, var(--irid-orchid) ${rose}%, var(--irid-coral) ${lavender}%, var(--irid-cyan) ${blue}%, transparent ${lead}%)`;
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

function settleLine(line: HTMLElement, baseColor?: string) {
  line.style.backgroundImage = "none";
  line.style.backgroundRepeat = "";
  line.style.backgroundSize = "";
  line.style.removeProperty("-webkit-background-clip");
  line.style.backgroundClip = "";
  if (baseColor) {
    line.style.color = baseColor;
    line.style.setProperty("-webkit-text-fill-color", baseColor);
    return;
  }
  line.style.color = "inherit";
  line.style.setProperty("-webkit-text-fill-color", "currentColor");
}

export function IridescentTextReveal({
  text,
  className,
  delayMs = 0,
  lineStaggerMs,
  tightenMultilineStagger = false,
}: IridescentTextRevealProps) {
  const rootRef = useRef<HTMLParagraphElement>(null);
  const visualRef = useRef<HTMLSpanElement>(null);
  const completedWidthRef = useRef<number | null>(null);
  const entranceReady = useEntranceReady();
  const entranceReadyRef = useRef<boolean | null>(entranceReady);
  entranceReadyRef.current = entranceReady;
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

      if (entranceReadyRef.current === null) {
        await waitForHeroEntrance(root, abort.signal);
      } else {
        while (!cancelled && entranceReadyRef.current !== true) {
          await waitForFrame();
        }
      }
      if (cancelled || abort.signal.aborted) return;
      if (root.getClientRects().length === 0) {
        setPhase("plain");
        return;
      }
      if (delayMs > 0) {
        await new Promise<void>((resolve) => {
          const timeoutId = window.setTimeout(resolve, delayMs);
          abort.signal.addEventListener(
            "abort",
            () => {
              window.clearTimeout(timeoutId);
              resolve();
            },
            { once: true },
          );
        });
      }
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
      const staggerMs =
        lineStaggerMs ??
        (tightenMultilineStagger && lines.length > 2
          ? MULTILINE_STAGGER_MS
          : LINE_STAGGER_MS);
      const baseColor =
        root.style.getPropertyValue("--iridescent-base").trim() ||
        getComputedStyle(root).color;

      lines.forEach((line) => paintLine(line, baseColor, 0));
      setPhase("revealing");

      const startedAt = performance.now();
      const totalMs =
        LINE_DURATION_MS + Math.max(0, lines.length - 1) * staggerMs;

      const tick = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startedAt;

        lines.forEach((line, lineIndex) => {
          const local = (elapsed - lineIndex * staggerMs) / LINE_DURATION_MS;
          const clamped = Math.min(1, Math.max(0, local));
          paintLine(line, baseColor, easeInOutCubic(clamped));

          if (clamped >= 1) {
            settleLine(line, baseColor);
          }
        });

        if (elapsed >= totalMs) {
          lines.forEach((line) => settleLine(line, baseColor));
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
  }, [delayMs, lineStaggerMs, text, tightenMultilineStagger]);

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
