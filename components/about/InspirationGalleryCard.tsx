"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInspirationGallery } from "@/components/about/inspiration-gallery-context";
import { MediaLoadingPortal } from "@/components/media/MediaLoader";
import "./inspiration-gallery-card.css";

const LOADER_VIDEO_SRC = "/loader/Header.MP4";

const COVER_MOTION_MS = 400;
const LABEL_DELAY_MS = COVER_MOTION_MS + 200;

type InspirationGalleryCardProps = {
  label: string;
  videoSrc: string;
  href: string;
  className?: string;
  galleryIndex?: number;
};

export function InspirationGalleryCard({
  label,
  videoSrc,
  href,
  className,
  galleryIndex = 0,
}: InspirationGalleryCardProps) {
  const { layout, stream, streamFallback } = useInspirationGallery();
  const cardRef = useRef<HTMLAnchorElement>(null);
  const sliceVideoRef = useRef<HTMLVideoElement>(null);
  const contentVideoRef = useRef<HTMLVideoElement>(null);
  const revealTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [canOpen, setCanOpen] = useState(false);
  const [contentReady, setContentReady] = useState(false);
  const cardRect = layout?.cards[galleryIndex];

  function scheduleReveal() {
    setIsRevealed(true);
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
    }
    revealTimerRef.current = window.setTimeout(() => {
      setCanOpen(true);
      revealTimerRef.current = null;
    }, COVER_MOTION_MS);
  }

  function resetReveal() {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    setIsRevealed(false);
    setCanOpen(false);
  }

  useEffect(() => {
    return () => {
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || contentReady) return;

    if (typeof IntersectionObserver === "undefined") {
      setContentReady(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setContentReady(true);
        observer.disconnect();
      },
      { rootMargin: "350px" },
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, [contentReady]);

  useEffect(() => {
    const video = sliceVideoRef.current;
    if (!video) return;

    if (stream) {
      video.srcObject = stream;
      video.removeAttribute("src");
      void video.play().catch(() => {});
      return () => {
        video.srcObject = null;
      };
    }

    if (!streamFallback) return;

    video.srcObject = null;
    video.src = LOADER_VIDEO_SRC;
    video.loop = true;
    video.preload = "auto";
    void video.play().catch(() => {});
  }, [stream, streamFallback]);

  useEffect(() => {
    const video = contentVideoRef.current;
    if (!video || !contentReady) return;

    if (!isRevealed) {
      video.pause();
      if (video.currentTime > 0) {
        try {
          video.currentTime = 0;
        } catch {
          /* Seeking can throw before metadata is ready. */
        }
      }
      return;
    }

    void video.play().catch(() => {});
  }, [isRevealed, videoSrc, contentReady]);

  return (
    <a
      ref={cardRef}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={[
        "inspiration-gallery-card",
        "aspect-[341/222] min-[764px]:aspect-[400/384]",
        isRevealed ? "inspiration-gallery-card--revealed" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          "--inspiration-label-delay": `${LABEL_DELAY_MS}ms`,
        } as CSSProperties
      }
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") scheduleReveal();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") resetReveal();
      }}
      onFocus={scheduleReveal}
      onBlur={resetReveal}
      onClick={(event) => {
        if (!canOpen) {
          event.preventDefault();
          scheduleReveal();
        }
      }}
      onTouchStart={(event) => {
        touchStartYRef.current = event.changedTouches[0]?.clientY ?? null;
      }}
      onTouchEnd={(event) => {
        if (canOpen) return;
        const startY = touchStartYRef.current;
        const endY = event.changedTouches[0]?.clientY ?? startY ?? 0;
        touchStartYRef.current = null;
        if (startY !== null && Math.abs(endY - startY) > 12) return;
        event.preventDefault();
        scheduleReveal();
      }}
    >
      <div className="inspiration-gallery-card__media">
        <video
          ref={contentVideoRef}
          className="inspiration-gallery-card__content-video"
          src={contentReady ? videoSrc : undefined}
          muted
          loop
          playsInline
          preload={contentReady ? "auto" : "none"}
          draggable={false}
        />
        <MediaLoadingPortal mediaRef={contentVideoRef} />
        <p className="inspiration-gallery-card__label type-body">
          {label}
        </p>
      </div>

      <div className="inspiration-gallery-card__cover">
        <div
          className={
            layout && cardRect
              ? "inspiration-gallery-card__video-slice"
              : "inspiration-gallery-card__video-fill"
          }
          style={
            layout && cardRect
              ? {
                  width: layout.width,
                  height: layout.height,
                  left: -cardRect.x,
                  top: -cardRect.y,
                }
              : undefined
          }
        >
            <video
            ref={sliceVideoRef}
            className="inspiration-gallery-card__video"
            muted
            loop
            playsInline
            preload="none"
            draggable={false}
          />
          {streamFallback ? <MediaLoadingPortal mediaRef={sliceVideoRef} /> : null}
        </div>
        <span className="inspiration-gallery-card__mark type-h5">?</span>
      </div>
    </a>
  );
}
