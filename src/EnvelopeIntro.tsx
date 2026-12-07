import { useEffect, useRef, useState } from "react";
import CardFace from "./CardFace";
import { useFrameAnimation } from "./useFrameAnimation";

const imgEnvelope = "/assets/aad91-sobre.svg";
const imgString = "/assets/aad91-cordel.svg";
const imgTreeFirstFrame = "/assets/optimized/v1/tree/arbol_01.webp";
const imgTreeFirstFrameFallback = "/assets/Arbol/arbol_01.png";
const imgHangingGifts = "/assets/c6ef3.png";
const GIFT_SRC_SET = [
  "/assets/optimized/v1/hanging-gifts-480.avif 480w",
  "/assets/optimized/v1/hanging-gifts-768.avif 768w",
  "/assets/optimized/v1/hanging-gifts-960.avif 960w",
  "/assets/optimized/v1/hanging-gifts-1440.avif 1440w",
].join(", ");
const GIFT_FALLBACK_SRC_SET = `${imgHangingGifts} 1920w`;
const GIFT_SIZES = "(min-width: 480px) 480px, 100vw";
const GIFT_TILES = 7; // repeated on wide screens; one full-width tile on phones, as in the design

// Frame-based opening: 74 discrete frames rendered at ENVELOPE_FPS.
export const ENVELOPE_FPS = 24;
const F = {
  untie: [0, 9], // string comes loose and drops away
  straighten: [10, 21], // envelope levels out and grows
  flap: [22, 31], // top flap opens
  rise: [32, 47], // card slides out of the envelope
  settle: [48, 63], // envelope falls away, card moves to its final spot
  reveal: [64, 73], // intro fades, revealing the full page
} as const;
const FRAME_COUNT = F.reveal[1] + 1;

// Geometry in envelope SVG units (viewBox 342 × 299).
const VB_W = 342;
const TILT = 5.76; // degrees the paper is rotated counter-clockwise in the artwork
const P = { x: 168.5, y: 149 }; // paper center
const PAPER = { left: 49, right: 288, top: 74.6, bottom: 223.4 };
const SCALE = 1.12; // envelope scale after straightening
const CARD_W = 150;
const CARD_H = (CARD_W * 659) / 490;
const CARD_START_TOP = 88;
const CARD_RISE = 220; // enough for the card's bottom edge to clear the paper top

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const progress = (f: number, [a, b]: readonly [number, number]) => clamp01((f - a) / (b - a));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const u = (n: number) => `calc(var(--u) * ${n})`;
// Map an envelope-space point to stage space once the envelope is scaled about the paper center.
const scaled = (v: number, c: number) => c + (v - c) * SCALE;

type Rect = { left: number; top: number; width: number };

export default function EnvelopeIntro({
  getTargetRect,
  onDone,
}: {
  getTargetRect: () => DOMRect | undefined;
  onDone: () => void;
}) {
  const { frameIndex: f, play } = useFrameAnimation(FRAME_COUNT, ENVELOPE_FPS);
  const [started, setStarted] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<Rect | null>(null);

  useEffect(() => {
    if (started && f === FRAME_COUNT - 1) onDone();
  }, [started, f, onDone]);

  const open = () => {
    if (started) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onDone();
      return;
    }
    // Measure where the card must land (the real card under this overlay), in envelope units.
    const stage = stageRef.current?.getBoundingClientRect();
    const target = getTargetRect();
    if (stage && target) {
      const unit = stage.width / VB_W;
      targetRef.current = {
        left: (target.left - stage.left) / unit,
        top: (target.top - stage.top) / unit,
        width: target.width / unit,
      };
    }
    setStarted(true);
    play();
  };

  // --- per-frame state ---
  const pUntie = progress(f, F.untie);
  const pStraighten = easeInOut(progress(f, F.straighten));
  const pFlap = easeInOut(progress(f, F.flap));
  const pRise = easeOut(progress(f, F.rise));
  const pSettle = easeInOut(progress(f, F.settle));
  const pReveal = progress(f, F.reveal);

  const wiggle = started && f <= F.untie[1] ? Math.sin(pUntie * Math.PI * 3) * 2 * (1 - pUntie) : 0;
  const envelopeTransform = [
    `translateY(${u(lerp(0, 260, pSettle))})`,
    `rotate(${-TILT * (1 - pStraighten) + wiggle}deg)`,
    `scale(${lerp(1, SCALE, pStraighten)})`,
  ].join(" ");
  const envelopeOpacity = 1 - pSettle;
  const groupStyle = {
    transform: envelopeTransform,
    transformOrigin: `${(P.x / VB_W) * 100}% ${(P.y / 299) * 100}%`,
    opacity: envelopeOpacity,
  };

  // Flap: a triangle on the paper's top edge that flips upward (apex y goes from top edge to above it).
  const flapApexY = PAPER.top - 75 * pFlap;
  const flapPoints = `${PAPER.left},${PAPER.top} ${PAPER.right},${PAPER.top} ${P.x},${flapApexY}`;

  // Card: hidden inside the envelope, slides up, then glides to the real card's position.
  const risenTop = CARD_START_TOP - CARD_RISE * pRise;
  const from: Rect = {
    left: scaled(P.x - CARD_W / 2, P.x),
    top: scaled(risenTop, P.y),
    width: CARD_W * SCALE,
  };
  const to = targetRef.current ?? from;
  const card: Rect = {
    left: lerp(from.left, to.left, pSettle),
    top: lerp(from.top, to.top, pSettle),
    width: lerp(from.width, to.width, pSettle),
  };
  const cardInFront = f >= F.rise[1];
  const cardHeight = (card.width * 659) / 490;
  const paperBottom = scaled(PAPER.bottom, P.y);
  const hiddenBelow = cardInFront ? 0 : clamp01((card.top + cardHeight - paperBottom) / cardHeight);
  const cardVisible = f >= F.flap[1];

  return (
    <div
      className="fixed inset-0 z-[45] flex flex-col items-center justify-center bg-[#30361c] px-6"
      style={{ opacity: 1 - pReveal }}
    >
      {/* Hanging gifts: 16:9 artwork, full width on phones, tiled (and centered) on wider screens */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 flex justify-center overflow-hidden [--gift-w:min(100vw,480px)]"
      >
        {Array.from({ length: GIFT_TILES }, (_, i) => (
          <picture
            key={i}
            className="block aspect-[1920/1080] w-(--gift-w) max-w-none shrink-0"
          >
            <source type="image/avif" srcSet={GIFT_SRC_SET} sizes={GIFT_SIZES} />
            <img
              alt=""
              src={imgHangingGifts}
              srcSet={GIFT_FALLBACK_SRC_SET}
              sizes={GIFT_SIZES}
              width={1920}
              height={1080}
              decoding="async"
              className="size-full object-cover"
              fetchPriority="low"
            />
          </picture>
        ))}
      </div>

      <div className="@container w-[min(87vw,420px,48dvh)]">
        <div ref={stageRef} className="relative aspect-[342/299] w-full [--u:calc(100cqw/342)]">
          {/* Back layer: the opened flap sits behind the card */}
          <div className="pointer-events-none absolute inset-0" style={groupStyle}>
            <svg viewBox="0 0 342 299" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
              {pFlap > 0 && <polygon points={flapPoints} fill="#C9B08F" stroke="#B4A692" strokeWidth="1" />}
            </svg>
          </div>

          {cardVisible && (
            <div
              className="@container pointer-events-none absolute aspect-[490/659]"
              style={{
                left: u(card.left),
                top: u(card.top),
                width: u(card.width),
                zIndex: cardInFront ? 2 : 0,
                clipPath: `inset(-10% -10% ${hiddenBelow * 100}% -10%)`,
              }}
            >
              <CardFace />
              <picture className="absolute top-[23.82%] left-[23.06%] h-[52.05%] w-[74.08%]">
                <source type="image/webp" srcSet={imgTreeFirstFrame} />
                <img
                  alt=""
                  src={imgTreeFirstFrameFallback}
                  width={785}
                  height={742}
                  className="size-full max-w-none object-cover"
                  fetchPriority="low"
                />
              </picture>
            </div>
          )}

          {/* Front layer: the envelope artwork and its string */}
          <button
            type="button"
            onClick={open}
            disabled={started}
            aria-label="Abrir la carta"
            className="absolute inset-0 z-[1] cursor-pointer rounded-[12px] outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:cursor-default"
            style={groupStyle}
          >
            {/* The artwork is drawn tilted; counter-rotate it so the paper is level in this layer's
                coordinates. The layer starts at -TILT, so frame 0 matches the design exactly. */}
            <span
              className="absolute inset-0"
              style={{ transform: `rotate(${TILT}deg)`, transformOrigin: groupStyle.transformOrigin }}
            >
              <img alt="" className="absolute inset-0 block size-full max-w-none" src={imgEnvelope} />
              <img
                alt=""
                className="absolute inset-0 block size-full max-w-none"
                src={imgString}
                style={{
                  opacity: 1 - pUntie,
                  transform: `translateY(${u(18 * pUntie)}) scaleX(${1 + 0.08 * pUntie})`,
                }}
              />
            </span>
          </button>

          {/* Hint sits just under the letter, tilted at the same angle as the paper */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ transform: `rotate(${-TILT}deg)`, transformOrigin: groupStyle.transformOrigin }}
          >
            <p
              className={`absolute -translate-x-1/2 font-['Great_Vibes',cursive] leading-[normal] whitespace-nowrap text-white text-shadow-[1px_1px_8px_rgba(0,0,0,0.3)] transition-opacity duration-300 ${started ? "opacity-0" : "animate-pulse"}`}
              style={{
                left: `${(P.x / VB_W) * 100}%`,
                top: `${((PAPER.bottom + 14) / 299) * 100}%`,
                fontSize: u(26),
                letterSpacing: u(0.8),
              }}
            >
              Toca la carta para abrirla
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
