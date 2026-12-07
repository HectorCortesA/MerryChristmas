import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Plays a sequence of `frameCount` frames once, like a short video.
 * Shows the first frame initially and holds the last frame when finished.
 * Calling `play` again restarts from the first frame, cancelling any run in
 * progress so only one animation is ever active.
 * Preloaded images download during idle time, and playback waits for them when needed.
 */
export function useFrameAnimation(frameCount: number, fps: number, preload: string[] = NO_PRELOAD) {
  const [frameIndex, setFrameIndex] = useState(0);
  const runIdRef = useRef(0);
  const rafRef = useRef(0);
  const preloadRef = useRef<Promise<void> | null>(null);
  const preloadImagesRef = useRef<HTMLImageElement[]>([]);

  const preloadImages = useCallback(
    (priority: "high" | "low" = "low") => {
      if (!preloadRef.current) {
        const images = preload.map((src) => {
          const img = new Image();
          img.decoding = "async";
          img.fetchPriority = priority;
          img.src = src;
          return img;
        });
        preloadImagesRef.current = images;
        preloadRef.current = Promise.all(
          images.map(async (img) => {
            try {
              await img.decode();
            } catch (error) {
              console.error(`Failed to decode animation frame: ${img.src}`, error);
            }
          }),
        ).then(() => undefined);
      } else if (priority === "high") {
        preloadImagesRef.current.forEach((img) => {
          img.fetchPriority = "high";
        });
      }

      return preloadRef.current;
    },
    [preload],
  );

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  useEffect(() => {
    if (preload.length === 0) return;

    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const schedulePreload = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(() => {
          void preloadImages();
        }, { timeout: 3000 });
      } else {
        timeoutId = window.setTimeout(() => {
          void preloadImages();
        }, 1000);
      }
    };
    const onLoad = () => schedulePreload();

    if (document.readyState === "complete") schedulePreload();
    else window.addEventListener("load", onLoad, { once: true });

    return () => {
      window.removeEventListener("load", onLoad);
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [preload, preloadImages]);

  const play = useCallback(async () => {
    // Stop any run in progress and jump back to the first frame immediately.
    cancelAnimationFrame(rafRef.current);
    const runId = ++runIdRef.current;
    setFrameIndex(0);

    await preloadImages("high");
    // A newer press happened while waiting for the preload; let it win.
    if (runId !== runIdRef.current) return;

    const frameDuration = 1000 / fps;
    const lastIndex = frameCount - 1;
    let start: number | null = null;

    const step = (time: number) => {
      if (runId !== runIdRef.current) return;
      start ??= time;
      const index = Math.min(Math.floor((time - start) / frameDuration), lastIndex);
      setFrameIndex(index);

      if (index < lastIndex) {
        rafRef.current = requestAnimationFrame(step);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, [frameCount, fps, preloadImages]);

  return { frameIndex, play };
}

const NO_PRELOAD: string[] = [];
