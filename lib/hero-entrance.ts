export const HERO_VIEWPORT_THRESHOLD = 0.4;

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
  threshold = HERO_VIEWPORT_THRESHOLD,
) {
  await Promise.all([
    waitForSessionLoaderIdle(signal),
    waitForViewport(element, signal, threshold),
  ]);
}
