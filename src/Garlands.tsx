const assetPathPrefix = "/assets";
const imgHollyBorder = `${assetPathPrefix}/21e06-1500.png`;
const imgImage3 = `${assetPathPrefix}/8e1df.png`;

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
          <img
            alt=""
            className="absolute inset-0 size-full max-w-none object-cover drop-shadow-[0_8px_12px_rgba(0,0,0,0.55)]"
            src={imgImage3}
          />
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
              <img
                alt=""
                className="absolute top-[-89.27%] left-0 h-[189.27%] w-full max-w-none"
                src={imgHollyBorder}
                width={1500}
                height={1500}
                decoding="async"
              />
            </div>
            <div className="absolute inset-0 overflow-hidden">
              <img
                alt=""
                className="absolute top-[28.8%] left-[-2.69%] h-[189.27%] w-full max-w-none"
                src={imgHollyBorder}
                width={1500}
                height={1500}
                decoding="async"
              />
            </div>
          </div>
        )),
      )}
    </div>
  );
}
