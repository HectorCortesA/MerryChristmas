import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Plays a sequence of `frameCount` frames once, like a short video.
 * Shows the first frame initially and holds the last frame when finished.
 * Calling `play` again restarts from the first frame, cancelling any run in
 * progress so only one animation is ever active.
 * Image URLs passed in `preload` are decoded up front so playback never flickers.
 */
export function useFrameAnimation(frameCount: number, fps: number, preload: string[] = NO_PRELOAD) {
  const [frameIndex, setFrameIndex] = useState(0);
  const runIdRef = useRef(0);
  const rafRef = useRef(0);
  const preloadRef = useRef<Promise<unknown> | null>(null);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const play = useCallback(async () => {
    // Stop any run in progress and jump back to the first frame immediately.
    cancelAnimationFrame(rafRef.current);
    const runId = ++runIdRef.current;
    setFrameIndex(0);

    if (!preloadRef.current) {
      const images = preload.map((src) => {
        const img = new Image();
        img.src = src;
        return img.decode().catch(() => {});
      });
      preloadRef.current = Promise.all(images);
    }

    await preloadRef.current;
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
  }, [frameCount, fps, preload]);

  return { frameIndex, play };
}

const NO_PRELOAD: string[] = [];
