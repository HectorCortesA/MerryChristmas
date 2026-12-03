import { useState } from "react";
import Snowfall from "./Snowfall";
import MusicPlayer from "./MusicPlayer";
import { useFrameAnimation } from "./useFrameAnimation";

const assetPathPrefix = "/assets";
const imgGroup1 = `${assetPathPrefix}/6a295.svg`;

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
            fontSize="13.5"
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
  const tree = useFrameAnimation(TREE_FRAMES, TREE_FPS);

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#890a12] px-4 pt-12 pb-32">
      <Snowfall />

      {/* The card is a size container: its contents scale with its width (cqw).
          The card stays centered; its width leaves room for the button overhang
          (60/490 of the width) on both sides so nothing overflows on mobile. */}
      <div
        className="@container relative aspect-[490/659] w-(--card-w)"
        style={
          {
            "--card-w":
              "min(490px, calc((100vw - 24px) / 1.245), calc((100dvh - 230px) * 0.7436))",
          } as React.CSSProperties
        }
      >
        <div className="absolute inset-[-0.3%_-0.41%]">
          <img alt="" className="block size-full max-w-none" src={imgGroup1} />
        </div>

        <h1 className="absolute inset-x-0 top-[9.56%] text-center font-['Great_Vibes',cursive] text-[6.53cqw] leading-[normal] tracking-[0.52cqw] whitespace-nowrap text-black text-shadow-[1px_1px_8px_rgba(0,0,0,0.3)] max-sm:top-[7%] max-sm:text-[11cqw] max-sm:tracking-[0.6cqw]">
          Feliz Navidad
        </h1>
        <div
          role="img"
          aria-label="Árbol de Navidad con Snoopy subiendo una escalera para colocar la estrella"
          className="pointer-events-none absolute top-[23.82%] left-[23.06%] h-[52.05%] w-[74.08%]"
        >
          {TREE_FRAMES.map((src, i) => (
            <img
              key={src}
              alt=""
              src={src}
              className="absolute inset-0 size-full max-w-none object-cover"
              style={{ visibility: i === tree.frameIndex ? "visible" : "hidden" }}
            />
          ))}
        </div>

        <div className="absolute right-0 bottom-[-10cqw] aspect-[120/117] w-[24.49cqw] translate-x-1/2">
          <PressButton onPress={tree.play} />
        </div>
      </div>

      <MusicPlayer />
    </main>
  );
}
