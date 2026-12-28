"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useEntranceReady } from "@/components/EntranceReady";
import {
  prefersReducedMotion,
  waitForHeroEntrance,
} from "@/lib/hero-entrance";
import "./line-mask-reveal.css";

const LINE_TOP_TOLERANCE_PX = 2;
const LINE_DURATION_MS = 1000;
const LINE_STAGGER_MS = 90;

type RevealPhase = "ssr" | "pending" | "revealing" | "settled" | "plain";

type LineMaskRevealProps = {
  text: string;
  className?: string;
  as?: "h1" | "h2";
  /** Insert a line break after this word index. Visibility is controlled by `breakClassName`. */
  breakAfterWord?: number;
  breakClassName?: string;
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

export function LineMaskReveal({
  text,
  className,
  as = "h1",
  breakAfterWord,
  breakClassName,
}: LineMaskRevealProps) {
  const Tag = as;
  const rootRef = useRef<HTMLHeadingElement>(null);
  const visualRef = useRef<HTMLSpanElement>(null);
  const completedWidthRef = useRef<number | null>(null);
  const finishedRef = useRef(false);
  const entranceReady = useEntranceReady();
  const entranceReadyRef = useRef<boolean | null>(entranceReady);
  entranceReadyRef.current = entranceReady;
  const [phase, setPhase] = useState<RevealPhase>("ssr");
  const [lineTexts, setLineTexts] = useState<string[] | null>(null);
  const [selfReady, setSelfReady] = useState(false);
  const words = splitWords(text);
  const wordsRef = useRef(words);
  wordsRef.current = words;
  const ready = entranceReady ?? selfReady;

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

    let frameId = 0;
    let cancelled = false;
    finishedRef.current = false;
    const abort = new AbortController();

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

      const wordEls = visualWords();
      if (wordEls.length === 0) {
        setPhase("plain");
        return;
      }

      setLineTexts(groupLineStrings(wordsRef.current, wordEls));

      if (entranceReadyRef.current === null) {
        await waitForHeroEntrance(root, abort.signal);
        if (cancelled || abort.signal.aborted) return;
        if (prefersReducedMotion()) {
          setPhase("plain");
          return;
        }
        setSelfReady(true);
      }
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
  }, [text]);

  useEffect(() => {
    if (ready !== true || !lineTexts || prefersReducedMotion()) return;
    if (phase !== "pending") return;

    setPhase("revealing");
  }, [ready, lineTexts, phase]);

  useEffect(() => {
    if (phase !== "revealing" || !lineTexts) return;
    const totalMs =
      LINE_DURATION_MS + Math.max(0, lineTexts.length - 1) * LINE_STAGGER_MS;
    const timeoutId = window.setTimeout(() => {
      const root = rootRef.current;
      if (root) completedWidthRef.current = root.getBoundingClientRect().width;
      finishedRef.current = true;
      setPhase("settled");
    }, totalMs + 40);

    return () => window.clearTimeout(timeoutId);
  }, [lineTexts, phase]);

  const showPlain = phase === "ssr" || phase === "plain";
  const rootClassName = ["line-mask-reveal", className].filter(Boolean).join(" ");

  return (
    <Tag
      ref={rootRef}
      className={rootClassName}
      data-phase={phase === "ssr" ? undefined : phase}
      aria-label={showPlain ? undefined : text}
    >
      {showPlain ? (
        breakAfterWord == null ? (
          text
        ) : (
          <>
            {words.slice(0, breakAfterWord + 1).join(" ")}{" "}
            <br className={breakClassName} />
            {words.slice(breakAfterWord + 1).join(" ")}
          </>
        )
      ) : (
        <>
          <span className="line-mask-reveal__sr">{text}</span>
          <span
            ref={visualRef}
            className="line-mask-reveal__visual"
            aria-hidden="true"
          >
            {lineTexts
              ? lineTexts.map((line, index) => (
                  <span key={`${line}-${index}`} className="line-mask">
                    <span
                      className="line-mask-inner"
                      style={{ ["--line-index" as string]: index }}
                    >
                      {line}
                    </span>
                  </span>
                ))
              : words.map((word, index) => (
                  <span key={`${word}-${index}`}>
                    <span className="line-mask-reveal__word" data-word="">
                      {index < words.length - 1 ? `${word} ` : word}
                    </span>
                    {breakAfterWord === index ? (
                      <br className={breakClassName} />
                    ) : null}
                  </span>
                ))}
          </span>
        </>
      )}
    </Tag>
  );
}
