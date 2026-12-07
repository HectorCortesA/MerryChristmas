import { useEffect, useRef, useState } from "react";

const assetPathPrefix = "/assets";
const imgImage2 = `${assetPathPrefix}/12269.png`;
const imgIcons8Play241 = `${assetPathPrefix}/16568.png`;
const COVER_SRC_SET = [
  "/assets/optimized/v1/music-cover-40.avif 40w",
  "/assets/optimized/v1/music-cover-80.avif 80w",
  "/assets/optimized/v1/music-cover-120.avif 120w",
].join(", ");
const COVER_FALLBACK_SRC_SET = [
  "/assets/optimized/v1/music-cover-40.png 40w",
  "/assets/optimized/v1/music-cover-80.png 80w",
  "/assets/optimized/v1/music-cover-120.png 120w",
].join(", ");

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Browsers block audible autoplay until the user interacts with the page,
    // so if the initial attempt is rejected, start on the first interaction.
    const startOnInteraction = (event: Event) => {
      if ((event.target as Element | null)?.closest?.("[data-music-toggle]")) return;
      audio.play().catch(() => {});
      removeListeners();
    };
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    const removeListeners = () =>
      events.forEach((e) => window.removeEventListener(e, startOnInteraction));

    audio.play().catch(() => {
      events.forEach((e) => window.addEventListener(e, startOnInteraction));
    });

    return removeListeners;
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  };

  return (
    <div className="glass-pill fixed bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 z-40 flex h-[54px] w-[min(320px,calc(100vw-32px))] -translate-x-1/2 items-center gap-[10px] rounded-[100px] pr-[9px] pl-[8px]">
      {/* Twinkling sparkles scattered over the glass */}
      <span aria-hidden="true" className="glass-sparkle top-[7px] left-[30%] size-[7px]" />
      <span aria-hidden="true" className="glass-sparkle bottom-[8px] left-[58%] size-[5px] [animation-delay:1.1s]" />
      <span aria-hidden="true" className="glass-sparkle top-[9px] right-[22%] size-[6px] [animation-delay:2.2s]" />
      <span aria-hidden="true" className="glass-sparkle bottom-[10px] left-[18%] size-[4px] [animation-delay:3s]" />

      <audio
        ref={audioRef}
        src="/audio/santa-baby.mp3"
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      <picture className="relative z-10 ml-[2px] size-[40px] shrink-0">
        <source type="image/avif" srcSet={COVER_SRC_SET} sizes="40px" />
        <img
          alt="Portada de Santa Baby de Laufey"
          className="size-full rounded-[8px] object-cover shadow-[0_2px_8px_rgba(0,0,0,0.3)] ring-1 ring-white/30"
          src={imgImage2}
          srcSet={COVER_FALLBACK_SRC_SET}
          sizes="40px"
          width={640}
          height={640}
          decoding="async"
          fetchPriority="low"
        />
      </picture>

      <p className="relative z-10 min-w-0 flex-1 truncate font-['Inter'] text-[15px] leading-[normal] font-bold text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.25)]">
        Laufey - Santa baby
      </p>

      <button
        type="button"
        data-music-toggle
        onClick={toggle}
        aria-label={playing ? "Pausar música" : "Reproducir música"}
        className="relative z-10 flex size-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_rgba(0,0,0,0.2)] transition-[background-color,transform] duration-150 outline-none hover:bg-white/85 active:scale-95 focus-visible:ring-2 focus-visible:ring-white/80"
      >
        {playing ? (
          <span aria-hidden="true" className="flex size-[18px] items-center justify-center gap-[3px]">
            <span className="h-[10px] w-[3.5px] rounded-[1px] bg-black" />
            <span className="h-[10px] w-[3.5px] rounded-[1px] bg-black" />
          </span>
        ) : (
          <img alt="" aria-hidden="true" className="ml-[2px] size-[18px] object-cover" src={imgIcons8Play241} />
        )}
      </button>
    </div>
  );
}
