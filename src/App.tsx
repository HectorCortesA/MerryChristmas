import { useCallback, useRef, useState } from "react";
import Snowfall from "./Snowfall";
import MusicPlayer from "./MusicPlayer";
import { BottomGarland, TopGarland } from "./Garlands";
import CardFace from "./CardFace";
import EnvelopeIntro from "./EnvelopeIntro";
import { useFrameAnimation } from "./useFrameAnimation";
import familia from "../public/assets/familia.webp";
const assetPathPrefix = "/assets";
// Tree animation: public/assets/Arbol/arbol_01.png … arbol_30.png
const TREE_FPS = 16;
const TREE_FRAMES = Array.from(
  { length: 30 },
  (_, i) => `${assetPathPrefix}/Arbol/arbol_${String(i + 1).padStart(2, "0")}.png`,
);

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

export default function App() {
  const tree = useFrameAnimation(TREE_FRAMES.length, TREE_FPS, TREE_FRAMES);
  const [treeAnimationRequested, setTreeAnimationRequested] = useState(false);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const getCardRect = useCallback(() => cardRef.current?.getBoundingClientRect(), []);
  const handleEnvelopeDone = useCallback(() => setEnvelopeOpened(true), []);

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#890a12] px-4 pt-(--top-space) pb-32 [--top-space:max(48px,calc(clamp(260px,43.47vw,626px)*0.316))]">
      <Snowfall />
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
        <CardFace />
        <div
          role="img"
          aria-label="Árbol de Navidad con Snoopy subiendo una escalera para colocar la estrella"
          className="pointer-events-none absolute top-[23.82%] left-[23.06%] h-[52.05%] w-[74.08%]"
        >
          {TREE_FRAMES.map((src, i) =>
            treeAnimationRequested || i === 0 ? (
              <img
                key={src}
                alt=""
                src={src}
                className="absolute inset-0 size-full max-w-none object-cover"
                style={{ visibility: i === tree.frameIndex ? "visible" : "hidden" }}
              />
            ) : null,
          )}
        </div>

        <div className="absolute right-0 bottom-[-10cqw] aspect-[120/117] w-[24.49cqw] translate-x-1/2">
          <PressButton
            onPress={() => {
              setTreeAnimationRequested(true);
              tree.play();
            }}
          />
        </div>
        
      </div>
      <div className="pt-[40px]">
        <img
          src={familia}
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
