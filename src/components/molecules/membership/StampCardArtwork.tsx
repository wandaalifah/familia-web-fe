interface ArtworkProps {
  className?: string;
}

/** A rounded four-toe paw print; filled with the current text colour. */
export const PawIcon = ({ className = "w-6 h-6" }: ArtworkProps) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M32 33.5C24.5 33.5 18.5 39.2 18.5 45.8C18.5 50.6 22.2 53.5 26.8 53.5C29.2 53.5 30.8 52.3 32 52.3C33.2 52.3 34.8 53.5 37.2 53.5C41.8 53.5 45.5 50.6 45.5 45.8C45.5 39.2 39.5 33.5 32 33.5Z"
      fill="currentColor"
    />
    <ellipse cx="14.5" cy="30" rx="5.2" ry="7" transform="rotate(-24 14.5 30)" fill="currentColor" />
    <ellipse cx="24.5" cy="19.5" rx="5.5" ry="7.6" transform="rotate(-8 24.5 19.5)" fill="currentColor" />
    <ellipse cx="39.5" cy="19.5" rx="5.5" ry="7.6" transform="rotate(8 39.5 19.5)" fill="currentColor" />
    <ellipse cx="49.5" cy="30" rx="5.2" ry="7" transform="rotate(24 49.5 30)" fill="currentColor" />
  </svg>
);

// Bar widths of the decorative strip; every other entry is a gap
const BAR_WIDTHS = [
  2, 1, 3, 1, 1, 2, 1, 2, 3, 1, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2,
];
const BAR_GAP = 1.5;

// Positions are computed once: each bar and each gap advances the cursor
const BARS = (() => {
  let x = 0;
  const all = BAR_WIDTHS.map((width, index) => {
    const bar = { index, x, width };
    x += width + BAR_GAP;
    return bar;
  });
  return all.filter((bar) => bar.index % 2 === 0);
})();

/** Decorative barcode for the coupon stub. It encodes nothing. */
export const MiniBarcode = ({ className = "" }: ArtworkProps) => (
  <svg
    viewBox="0 0 112 24"
    className={`w-full max-w-[116px] h-6 mx-auto text-[#9A6B16]/55 ${className}`}
    aria-hidden="true"
  >
    {BARS.map((bar) => (
      <rect key={bar.index} x={bar.x} y={0} width={bar.width} height={24} rx={0.4} fill="currentColor" />
    ))}
  </svg>
);
