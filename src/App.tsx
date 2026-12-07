import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import MusicPlayer from "./MusicPlayer";
import { BottomGarland, TopGarland } from "./Garlands";
import CardFace from "./CardFace";
import EnvelopeIntro from "./EnvelopeIntro";
import { useFrameAnimation } from "./useFrameAnimation";
const assetPathPrefix = "/assets";
// The PNGs remain as fallbacks; WebP frames are loaded by the browser.
const TREE_FPS = 16;
const TREE_FRAMES = Array.from(
  { length: 30 },
  (_, i) => `${assetPathPrefix}/optimized/v1/tree/arbol_${String(i + 1).padStart(2, "0")}.webp`,
);
const TREE_FRAME_FALLBACKS = Array.from(
  { length: 30 },
  (_, i) => `${assetPathPrefix}/Arbol/arbol_${String(i + 1).padStart(2, "0")}.png`,
);
const TREE_REMAINING_FRAMES = TREE_FRAMES.slice(1);
const Snowfall = lazy(() => import("./Snowfall"));

function PressButton({ onPress }: { onPress: () => void }) {
  const [pressed, setPressed] = useState(false);

  return (
    <div className="animate-spin-independent size-full">
      <button
        type="button"
        aria-pressed={pressed}
        aria-label="Presionar"
        onClick={() => {
          setPressed((p) => !p);
          onPress();
        }}
        className="relative block size-full cursor-pointer rounded-full bg-gradient-to-b from-[rgba(193,115,115,0.2)] to-[rgba(91,54,54,0.2)] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] transition-transform duration-100 ease-out outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        style={{ transform: pressed ? "scale(0.94)" : "scale(1)" }}
      >
        <svg viewBox="0 0 120 117" className="absolute inset-0 size-full" aria-hidden="true">
          <defs>
            <path id="presionar-arc" d="M 18 58.5 A 42 42 0 0 1 102 58.5" />
          </defs>
          <text
            fill="#fff"
            fontFamily="Inter, sans-serif"
            fontWeight={500}
            fontSize="18"
            letterSpacing="1"
          >
            <textPath href="#presionar-arc" startOffset="50%" textAnchor="middle">
              Presionar
            </textPath>
          </text>
        </svg>
      </button>
    </div>
  );
}

function TreeAnimation() {
  const tree = useFrameAnimation(TREE_FRAMES.length, TREE_FPS, TREE_REMAINING_FRAMES);
  const [treeAnimationRequested, setTreeAnimationRequested] = useState(false);
  const handlePress = useCallback(() => {
    setTreeAnimationRequested(true);
    tree.play();
  }, [tree.play]);

  return (
    <>
      <div
        role="img"
        aria-label="Árbol de Navidad con Snoopy subiendo una escalera para colocar la estrella"
        className="pointer-events-none absolute top-[23.82%] left-[23.06%] h-[52.05%] w-[74.08%]"
      >
        {TREE_FRAMES.map((src, i) =>
          treeAnimationRequested || i === 0 ? (
            <picture
              key={src}
              className="absolute inset-0 size-full max-w-none"
              style={{ visibility: i === tree.frameIndex ? "visible" : "hidden" }}
            >
              <source type="image/webp" srcSet={src} />
              <img
                alt=""
                src={TREE_FRAME_FALLBACKS[i]}
                width={785}
                height={742}
                className="size-full max-w-none object-cover"
                fetchPriority="low"
              />
            </picture>
          ) : null,
        )}
      </div>

      <div className="absolute right-0 bottom-[-10cqw] aspect-[120/117] w-[24.49cqw] translate-x-1/2">
        <PressButton onPress={handlePress} />
      </div>
    </>
  );
}

export default function App() {
  const [snowfallReady, setSnowfallReady] = useState(false);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const getCardRect = useCallback(() => cardRef.current?.getBoundingClientRect(), []);
  const handleEnvelopeDone = useCallback(() => setEnvelopeOpened(true), []);

  useEffect(() => {
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const loadSnowfallWhenIdle = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(() => setSnowfallReady(true), { timeout: 2000 });
      } else {
        timeoutId = window.setTimeout(() => setSnowfallReady(true), 0);
      }
    };
    const onLoad = () => loadSnowfallWhenIdle();

    if (document.readyState === "complete") loadSnowfallWhenIdle();
    else window.addEventListener("load", onLoad, { once: true });

    return () => {
      window.removeEventListener("load", onLoad);
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#890a12] px-4 pt-(--top-space) pb-32 [--top-space:max(48px,calc(clamp(260px,43.47vw,626px)*0.316))]">
      <Suspense fallback={null}>{snowfallReady && <Snowfall />}</Suspense>
      <BottomGarland />
      <div
        ref={cardRef}
        className="@container relative aspect-[490/659] w-(--card-w)"
        style={
          {
            "--card-w":
              "min(490px, calc((100vw - 24px) / 1.245), max(300px, calc((100dvh - 182px - var(--top-space)) * 0.7436)))",
          } as React.CSSProperties
        }
      >
        <CardFace priority />
        <TreeAnimation />
      </div>
      <div className="pt-[40px]">
        <img
          src="/assets/familia.webp"
          srcSet={[
            "/assets/optimized/v1/familia-320.webp 320w",
            "/assets/optimized/v1/familia-384.webp 384w",
            "/assets/optimized/v1/familia-640.webp 640w",
            "/assets/optimized/v1/familia-720.webp 720w",
            "/assets/optimized/v1/familia-960.webp 960w",
            "/assets/optimized/v1/familia-1080.webp 1080w",
            "/assets/familia.webp 1288w",
          ].join(", ")}
          sizes="(min-width: 1320px) 1288px, calc(100vw - 32px)"
          alt="Familia Cortes"
          className="block h-auto max-w-full [filter:drop-shadow(0_0_250px_rgba(0,0,0,0.50))]"
          width={1288}
          height={651}
          loading="lazy"
          decoding="async"
        />
      </div>

      <TopGarland />
      <MusicPlayer />

      {!envelopeOpened && <EnvelopeIntro getTargetRect={getCardRect} onDone={handleEnvelopeDone} />}
    </main>
  );
}
