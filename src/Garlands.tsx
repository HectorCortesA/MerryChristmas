const assetPathPrefix = "/assets";
const imgHollyBorder = `${assetPathPrefix}/21e06-1500.png`;
const imgImage3 = `${assetPathPrefix}/8e1df.png`;
const HOLLY_SRC_SET = [
  "/assets/optimized/v1/holly-320.avif 320w",
  "/assets/optimized/v1/holly-480.avif 480w",
  "/assets/optimized/v1/holly-640.avif 640w",
  "/assets/optimized/v1/holly-720.avif 720w",
  "/assets/optimized/v1/holly-960.avif 960w",
  "/assets/optimized/v1/holly-1500.avif 1500w",
].join(", ");
const HOLLY_FALLBACK_SRC_SET = `${imgHollyBorder} 1500w`;
const HOLLY_SIZES = "(min-width: 1440px) 416px, (min-width: 831px) 28.89vw, 240px";
const TOP_GARLAND_SRC_SET = [
  "/assets/optimized/v1/top-garland-320.avif 320w",
  "/assets/optimized/v1/top-garland-520.avif 520w",
  "/assets/optimized/v1/top-garland-640.avif 640w",
  "/assets/optimized/v1/top-garland-800.avif 800w",
  "/assets/optimized/v1/top-garland-960.avif 960w",
  "/assets/optimized/v1/top-garland-1200.avif 1200w",
].join(", ");
const TOP_GARLAND_FALLBACK_SRC_SET = `${imgImage3} 1200w`;
const TOP_GARLAND_SIZES = "(min-width: 1440px) 626px, (min-width: 598px) 43.47vw, 260px";

/*
 * Positions come from the 1440px-wide design and are expressed as multiples of
 * one tile's width, so the garlands scale with the viewport. Extra tiles are
 * rendered for wide screens and clipped by the page's overflow.
 */

// Top garland: 626px tiles placed at x = -102, 244, 591, 935 (step ≈ 346), y = -258.
const TOP_TILE_COUNT = 12;
const TOP_OFFSET = -102 / 626;
const TOP_STEP = 346.3 / 626;
const TOP_Y = -258 / 626;

export function TopGarland() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-20 [--tile:clamp(260px,43.47vw,626px)]"
    >
      {Array.from({ length: TOP_TILE_COUNT }, (_, i) => (
        <div
          key={i}
          className="absolute size-(--tile) "
          style={{
            left: `calc(var(--tile) * ${TOP_OFFSET + i * TOP_STEP})`,
            top: `calc(var(--tile) * ${TOP_Y})`,
          }}
        >
          <picture className="absolute inset-0 size-full">
            <source type="image/avif" srcSet={TOP_GARLAND_SRC_SET} sizes={TOP_GARLAND_SIZES} />
            <img
              alt=""
              className="absolute inset-0 size-full max-w-none object-cover drop-shadow-[0_8px_12px_rgba(0,0,0,0.55)]"
              src={imgImage3}
              srcSet={TOP_GARLAND_FALLBACK_SRC_SET}
              sizes={TOP_GARLAND_SIZES}
              width={1200}
              height={1200}
              decoding="async"
              fetchPriority="low"
            />
          </picture>
        </div>
      ))}
    </div>
  );
}

// Bottom border: 416×219 tiles at x = 0, 142, 446, 604, 935, 1024, flush with the bottom edge.
const BOTTOM_TILE_X = [0, 142, 446, 604, 935, 1024].map((x) => x / 416);
const BOTTOM_PERIOD = 1440 / 416;
const BOTTOM_GROUPS = 3;

export function BottomGarland() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 [--tile:clamp(240px,28.89vw,416px)]"
    >
      {Array.from({ length: BOTTOM_GROUPS }, (_, g) =>
        BOTTOM_TILE_X.map((x, i) => (
          <div
            key={`${g}-${i}`}
            className="absolute bottom-0 aspect-[416/219] w-(--tile) drop-shadow-[0_-8px_12px_rgba(0,0,0,0.55)]"
            style={{ left: `calc(var(--tile) * ${x + g * BOTTOM_PERIOD})` }}
          >
            <div className="absolute inset-0 overflow-hidden">
              <picture className="absolute inset-0">
                <source type="image/avif" srcSet={HOLLY_SRC_SET} sizes={HOLLY_SIZES} />
                <img
                  alt=""
                  className="absolute top-[-89.27%] left-0 h-[189.27%] w-full max-w-none"
                  src={imgHollyBorder}
                  srcSet={HOLLY_FALLBACK_SRC_SET}
                  sizes={HOLLY_SIZES}
                  width={1500}
                  height={1500}
                  decoding="async"
                  fetchPriority="low"
                />
              </picture>
            </div>
            <div className="absolute inset-0 overflow-hidden">
              <picture className="absolute inset-0">
                <source type="image/avif" srcSet={HOLLY_SRC_SET} sizes={HOLLY_SIZES} />
                <img
                  alt=""
                  className="absolute top-[28.8%] left-[-2.69%] h-[189.27%] w-full max-w-none"
                  src={imgHollyBorder}
                  srcSet={HOLLY_FALLBACK_SRC_SET}
                  sizes={HOLLY_SIZES}
                  width={1500}
                  height={1500}
                  decoding="async"
                  fetchPriority="low"
                />
              </picture>
            </div>
          </div>
        )),
      )}
    </div>
  );
}
