import { useId } from "react";

// A local fashion flat. Mirror the pattern piece so the sleeve seams line up.
export function FashionDrawing({ mobile }: { mobile: boolean }) {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 510 320"
      fill="none"
      className={`pointer-events-none absolute end-0 top-2 h-24 w-[45%] text-brand md:top-0 md:block md:h-full md:w-[46%] ${mobile ? "" : "hidden"}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern id={id + "-grid"} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" stroke="currentColor" strokeOpacity=".22" />
        </pattern>
        <radialGradient id={id + "-halo"}>
          <stop stopColor="currentColor" stopOpacity=".24" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "-fabric"} x2=".95" y2=".6">
          <stop stopColor="var(--sidebar-accent)" />
          <stop offset="1" stopColor="var(--secondary)" />
        </linearGradient>
        <linearGradient id={id + "-fold"} x2=".95" y2=".2">
          <stop stopColor="currentColor" stopOpacity=".5" />
          <stop offset=".46" stopColor="currentColor" stopOpacity=".06" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".44" />
        </linearGradient>
        <pattern id={id + "-rib"} width="4" height="5" patternUnits="userSpaceOnUse">
          <path d="M1 0V5" stroke="currentColor" strokeOpacity=".6" />
        </pattern>
        <g
          id={id + "-piece"}
          stroke="var(--accent-foreground)"
          strokeWidth="1.45"
          strokeLinejoin="round"
        >
          <path
            d="M224 48l-49 21q-12 5-18 25l-30 119q-4 18 2 23l32 11q9 0 13-14l26-76 21-40Z"
            fill={paint("fabric")}
          />
          <path
            d="M224 48l-49 21q-12 5-18 25l-30 119q-4 18 2 23l32 11q9 0 13-14l26-76 21-40Z"
            fill={paint("fold")}
            stroke="none"
          />
          <path d="m130 236-4 15 31 10 5-15Z" fill={paint("fabric")} />
          <path d="m130 236-4 15 31 10 5-15Z" fill={paint("rib")} />
          <path
            d="m132 229 30 10m-21-28q23-80 32-121m-19 38 29 10m-37 25 27 9"
            opacity=".8"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <path
            d="M130 212q19 1 32 17m-30-28q9-2 17 2m25-51-28 32 21-8m3-70-11 13"
            opacity=".7"
          />
          <path d="M222 47q-28 7-47 22 17 88 4 158-3 16 6 22l70 5V66Z" fill={paint("fabric")} />
          <path
            d="M222 47q-28 7-47 22 17 88 4 158-3 16 6 22l70 5V66Z"
            fill={paint("fold")}
            stroke="none"
          />
          <path
            d="m181 73 38-18m-38 17q19 82 3 165m6-127 59 3m-59 8 59 3"
            strokeDasharray="3 2"
            strokeWidth="1"
          />
          <path d="M177 77q45 8 75 4m-69 27 69 3m-69 12q38 8 68 3m-65 116q31 5 66 5" />
          <path d="m190 213 28-35 7 6-29 36Z" fill={paint("fabric")} />
          <path
            d="m193 214 27-34m-39 49 15 10m-12-19q2 8 27 13m-9-147 24 11m-40 44 14 10m-16-16 30 14"
            strokeWidth="1"
          />
          <path d="m185 249 1 17 69 5v-17Z" fill={paint("fabric")} />
          <path d="m185 249 1 17 69 5v-17Z" fill={paint("rib")} />
          <path d="M255 73q-31-9-34-27l9-13q5 14 25 23" fill={paint("fabric")} />
          <path d="M255 73q-31-9-34-27l9-13q5 14 25 23" fill={paint("rib")} />
        </g>
      </defs>
      <ellipse cx="249" cy="159" rx="255" ry="188" fill={paint("halo")} />
      <rect x="24" y="12" width="450" height="296" fill={paint("grid")} />
      <g stroke="currentColor" opacity=".52">
        <circle cx="254" cy="158" r="141" strokeDasharray="3 7" />
        <circle cx="254" cy="158" r="124" />
        <path
          d="M48 42h18m-9-9v18m375 220h18m-9-9v18M90 263h12m-6-6v12M414 42h12m-6-6v12"
          strokeWidth="1.6"
        />
      </g>
      <g transform="rotate(8 255 155)" stroke="var(--accent-foreground)" strokeLinecap="round">
        <path d="M229 33q25-9 52 0l-26 52Z" fill="currentColor" fillOpacity=".42" />
        <use href={`#${id}-piece`} />
        <use href={`#${id}-piece`} transform="translate(510) scale(-1 1)" />
        <path d="M255 63v208" strokeWidth="7" stroke="var(--sidebar-accent)" />
        <path d="M252 65v206m6-206v206M255 65v206" strokeWidth="1.4" />
        <path
          d="M255 69v201"
          stroke="var(--sidebar-accent)"
          strokeDasharray="1 3"
          strokeWidth="2"
        />
        <rect x="252" y="65" width="6" height="15" rx="2" fill="var(--sidebar-accent)" />
        <path d="m288 92 5 4 11-11" strokeWidth="2" />
      </g>
      <g stroke="var(--accent-foreground)" strokeWidth="1.25">
        <path d="M52 147h54l48-36m279-26h-43l-51 26m104 95h-47l-32-14" strokeDasharray="4 3" />
        <g fill="var(--card)">
          <circle cx="154" cy="111" r="3.5" />
          <circle cx="339" cy="111" r="3.5" />
          <circle cx="364" cy="192" r="3.5" />
        </g>
      </g>
    </svg>
  );
}
