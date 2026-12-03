import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Plays a sequence of image frames once, like a short video.
 * Shows the first frame initially and holds the last frame when finished.
 * Calling `play` again restarts from the first frame, cancelling any run in
 * progress so only one animation is ever active.
 */
export function useFrameAnimation(frames: string[], fps: number) {
  const [frameIndex, setFrameIndex] = useState(0);
  const runIdRef = useRef(0);
  const rafRef = useRef(0);
  const preloadRef = useRef<Promise<unknown> | null>(null);

  // Preload and decode every frame up front so playback never flickers.
  useEffect(() => {
    const images = frames.map((src) => {
      const img = new Image();
      img.src = src;
      return img.decode().catch(() => {});
    });
    preloadRef.current = Promise.all(images);
  }, [frames]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const play = useCallback(async () => {
    // Stop any run in progress and jump back to the first frame immediately.
    cancelAnimationFrame(rafRef.current);
    const runId = ++runIdRef.current;
    setFrameIndex(0);

    await preloadRef.current;
    // A newer press happened while waiting for the preload; let it win.
    if (runId !== runIdRef.current) return;

    const frameDuration = 1000 / fps;
    const lastIndex = frames.length - 1;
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
  }, [frames, fps]);

  return { frameIndex, play };
}
