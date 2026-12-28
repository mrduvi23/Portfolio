"use client";

import { createContext, useContext } from "react";

export type CardRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type GalleryLayout = {
  width: number;
  height: number;
  cards: CardRect[];
};

type InspirationGalleryContextValue = {
  layout: GalleryLayout | null;
  stream: MediaStream | null;
  /** True only when captureStream is unavailable, so cards may load the loader file themselves. */
  streamFallback: boolean;
};

export const InspirationGalleryContext =
  createContext<InspirationGalleryContextValue>({
    layout: null,
    stream: null,
    streamFallback: false,
  });

export function useInspirationGallery() {
  return useContext(InspirationGalleryContext);
}
