export const HERO_VIEWPORT_THRESHOLD = 0.2;
export const CARD_VIEWPORT_THRESHOLD = 0.15;
export const ENTRANCE_DURATION_MS = 1200;
export const LINE_MASK_STAGGER_MS = 75;
export const SUBTITLE_DELAY_MS = 150;
export const SUBTITLE_LINE_STAGGER_MS = 75;
export const TALK_RISE_DELAY_MS = 260;
export const CV_RISE_DELAY_MS = 360;
export const MARQUEE_LABEL_DELAY_MS = 420;
export const MARQUEE_STRIP_DELAY_MS = 490;
export const CARD_FIRST_DELAY_MS = 400;
export const CARD_ROW_STAGGER_MS = 100;

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isSessionLoaderCoveringPage() {
  const root = document.documentElement;
  return (
    root.hasAttribute("data-loader-pending") ||
    root.hasAttribute("data-loader-active") ||
    document.querySelector(".session-loader") !== null
  );
}

export function waitForSessionLoaderIdle(signal: AbortSignal) {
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

export function waitForViewport(
  element: HTMLElement,
  signal: AbortSignal,
  threshold = HERO_VIEWPORT_THRESHOLD,
) {
  return new Promise<void>((resolve) => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        resolve();
      },
      { threshold },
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

export async function waitForHeroEntrance(
  element: HTMLElement,
  signal: AbortSignal,
) {
  await Promise.all([
    waitForSessionLoaderIdle(signal),
    waitForViewport(element, signal),
  ]);
}

function sampleCurveX(t: number, x1: number, x2: number) {
  return ((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t * t + 3 * x1 * t;
}

function sampleCurveY(t: number, y1: number, y2: number) {
  return ((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t * t + 3 * y1 * t;
}

function sampleCurveDerivativeX(t: number, x1: number, x2: number) {
  return (3 * (1 - 3 * x2 + 3 * x1) * t + 2 * (3 * x2 - 6 * x1)) * t + 3 * x1;
}

/** Evaluate cubic-bezier(x1, y1, x2, y2) at progress x in [0, 1]. */
export function cubicBezierEase(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x: number,
) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  let t = x;
  for (let i = 0; i < 8; i += 1) {
    const currentX = sampleCurveX(t, x1, x2) - x;
    if (Math.abs(currentX) < 1e-6) return sampleCurveY(t, y1, y2);
    const derivative = sampleCurveDerivativeX(t, x1, x2);
    if (Math.abs(derivative) < 1e-6) break;
    t -= currentX / derivative;
  }

  let start = 0;
  let end = 1;
  t = x;
  for (let i = 0; i < 12; i += 1) {
    const currentX = sampleCurveX(t, x1, x2);
    if (Math.abs(currentX - x) < 1e-6) break;
    if (currentX < x) start = t;
    else end = t;
    t = (start + end) / 2;
  }

  return sampleCurveY(t, y1, y2);
}

/** Shared jaeyi.studio entrance curve: cubic-bezier(0.1, 0.62, 0.48, 1). */
export function easeJaeyi(t: number) {
  return cubicBezierEase(0.1, 0.62, 0.48, 1, t);
}

export const easeEntrance = easeJaeyi;

export function clearInlineMotion(element: HTMLElement) {
  element.style.transform = "none";
  element.style.opacity = "";
  element.style.transition = "";
  element.style.transitionDelay = "";
}
