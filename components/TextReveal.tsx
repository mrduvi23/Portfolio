"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useEntranceReady } from "@/components/EntranceReady";
import {
  prefersReducedMotion,
  waitForHeroEntrance,
} from "@/lib/hero-entrance";
import "./text-reveal.css";

const LINE_DURATION_MS = 1200;
const LINE_STAGGER_MS = 75;
const MULTILINE_STAGGER_MS = 75;
const LINE_TOP_TOLERANCE_PX = 2;

type RevealPhase = "ssr" | "pending" | "revealing" | "settled" | "plain";

type TextRevealProps = {
  text: string;
  className?: string;
  delayMs?: number;
  lineStaggerMs?: number;
  tightenMultilineStagger?: boolean;
};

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

export function TextReveal({
  text,
  className,
  delayMs = 0,
  lineStaggerMs,
  tightenMultilineStagger = false,
}: TextRevealProps) {
  const rootRef = useRef<HTMLParagraphElement>(null);
  const visualRef = useRef<HTMLSpanElement>(null);
  const completedWidthRef = useRef<number | null>(null);
  const finishedRef = useRef(false);
  const entranceReady = useEntranceReady();
  const entranceReadyRef = useRef<boolean | null>(entranceReady);
  entranceReadyRef.current = entranceReady;
  const [phase, setPhase] = useState<RevealPhase>("ssr");
  const [lineTexts, setLineTexts] = useState<string[] | null>(null);
  const words = splitWords(text);
  const wordsRef = useRef(words);
  wordsRef.current = words;

  useLayoutEffect(() => {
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
    finishedRef.current = false;

    const visualWords = () =>
      Array.from(
        visualRef.current?.querySelectorAll<HTMLElement>("[data-word]") ?? [],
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
    };

    const resizeObserver = new ResizeObserver(() => {
      if (cancelled || !finishedRef.current) return;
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
  }, [delayMs, text]);

  useEffect(() => {
    if (!lineTexts || prefersReducedMotion()) return;
    if (phase !== "pending") return;
    setPhase("revealing");
  }, [lineTexts, phase]);

  useEffect(() => {
    if (phase !== "revealing" || !lineTexts) return;
    const staggerMs =
      lineStaggerMs ??
      (tightenMultilineStagger && lineTexts.length > 2
        ? MULTILINE_STAGGER_MS
        : LINE_STAGGER_MS);
    const totalMs =
      LINE_DURATION_MS + Math.max(0, lineTexts.length - 1) * staggerMs;
    const timeoutId = window.setTimeout(() => {
      const root = rootRef.current;
      if (root) completedWidthRef.current = root.getBoundingClientRect().width;
      finishedRef.current = true;
      setPhase("settled");
    }, totalMs + 40);
    return () => window.clearTimeout(timeoutId);
  }, [lineStaggerMs, lineTexts, phase, tightenMultilineStagger]);

  const showPlain = phase === "ssr" || phase === "plain";
  const rootClassName = ["text-reveal", className].filter(Boolean).join(" ");
  const staggerMs =
    lineStaggerMs ??
    (tightenMultilineStagger && (lineTexts?.length ?? 0) > 2
      ? MULTILINE_STAGGER_MS
      : LINE_STAGGER_MS);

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
          <span className="text-reveal__sr">{text}</span>
          <span
            ref={visualRef}
            className="text-reveal__visual"
            aria-hidden="true"
          >
            {lineTexts
              ? lineTexts.map((line, index) => (
                  <span key={`${line}-${index}`} className="text-reveal__line">
                    <span
                      className="text-reveal__inner"
                      style={{
                        ["--line-index" as string]: index,
                        ["--line-stagger" as string]: `${staggerMs}ms`,
                      }}
                    >
                      {line}
                    </span>
                  </span>
                ))
              : words.map((word, index) => (
                  <span
                    key={`${word}-${index}`}
                    className="text-reveal__word"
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
