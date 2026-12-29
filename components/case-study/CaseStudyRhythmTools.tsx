"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import "./case-study-rhythm.css";

const MEDIA_SELECTOR =
  ".cs-rhythm-media > *, .rhythm-snap > *";

function snapHeight(height: number) {
  return Math.ceil((height - 0.01) / 4) * 4;
}

function snapMediaBoxes() {
  const frames = document.querySelectorAll<HTMLElement>(MEDIA_SELECTOR);
  frames.forEach((frame) => {
    const rect = frame.getBoundingClientRect();
    if (rect.height < 1) return;
    const snapped = snapHeight(rect.height);
    if (Math.abs(snapped - rect.height) > 0.05) {
      frame.style.height = `${snapped}px`;
      frame.style.aspectRatio = "auto";
    }
  });
}

function alignCaptionBaselines() {
  document.querySelectorAll<HTMLElement>(".cs-caption").forEach((caption) => {
    caption.style.top = "0px";
    const probe = document.createElement("i");
    probe.style.cssText =
      "display:inline-block;width:0;height:0;vertical-align:baseline";
    caption.prepend(probe);
    const baseline = probe.getBoundingClientRect().top + window.scrollY;
    probe.remove();
    const mod = ((baseline % 4) + 4) % 4;
    const nudge = mod === 0 ? 0 : mod <= 2 ? -mod : 4 - mod;
    caption.style.position = "relative";
    caption.style.top = `${nudge}px`;
  });
}

function guidesRequested() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("guides") === "1") return true;
  if (params.get("guides") === "0") return false;
  return null;
}

export function CaseStudyRhythmTools({
  guidesDefault,
}: {
  guidesDefault: boolean;
}) {
  const [guidesOn, setGuidesOn] = useState(false);
  const [toggleVisible, setToggleVisible] = useState(false);
  const [guideHeight, setGuideHeight] = useState(0);

  useLayoutEffect(() => {
    snapMediaBoxes();
    alignCaptionBaselines();
    void document.fonts?.ready.then(() => alignCaptionBaselines());
    const observer = new ResizeObserver(() => {
      snapMediaBoxes();
      alignCaptionBaselines();
    });
    document.querySelectorAll(MEDIA_SELECTOR).forEach((frame) => {
      observer.observe(frame);
    });
    const onResize = () => {
      snapMediaBoxes();
      alignCaptionBaselines();
    };
    window.addEventListener("resize", onResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useLayoutEffect(() => {
    if (!guidesOn) return;
    const sync = () => {
      setGuideHeight(document.documentElement.scrollHeight);
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(document.documentElement);
    window.addEventListener("resize", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sync);
    };
  }, [guidesOn]);

  useEffect(() => {
    const requested = guidesRequested();
    const on = requested ?? guidesDefault;
    setGuidesOn(on);
    setToggleVisible(guidesDefault || requested !== null);
  }, [guidesDefault]);

  if (!toggleVisible && !guidesOn) return null;

  return (
    <>
      {guidesOn ? (
        <div
          className="cs-rhythm-guides"
          style={{ height: guideHeight || "100%" }}
          aria-hidden
        />
      ) : null}
      {toggleVisible ? (
        <button
          type="button"
          className="cs-rhythm-guides-toggle"
          aria-pressed={guidesOn}
          onClick={() => setGuidesOn((value) => !value)}
        >
          {guidesOn ? "Hide rhythm guides" : "Show rhythm guides"}
        </button>
      ) : null}
    </>
  );
}
