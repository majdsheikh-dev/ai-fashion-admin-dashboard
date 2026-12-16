// Interpolate the two edges of a ribbon to keep the threads aligned at each fold.
const threads = Array.from({ length: 34 }, (_, index) => {
  const t = index / 33;
  return `M0 ${100 - 44 * t} C110 ${106 - 108 * t} 151 ${-86 + 214 * t} 272 ${65 + 23 * t} S441 ${119 - 174 * t} 622 ${19 + 72 * t}`;
});

export function Silk() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute end-0 top-0 hidden h-full w-[49%] text-brand md:block rtl:-scale-x-100"
      viewBox="0 0 622 140"
      preserveAspectRatio="none"
      fill="none"
    >
      <defs>
        <linearGradient id="silk">
          <stop stopColor="currentColor" stopOpacity="0" />
          <stop offset=".36" stopColor="currentColor" stopOpacity=".6" />
          <stop offset=".65" stopColor="currentColor" stopOpacity=".8" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g stroke="url(#silk)" strokeWidth=".85">
        {threads.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}
