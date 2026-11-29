import type { Verdict } from "@/lib/copy";
import { cn } from "@/lib/utils";
import { seq } from "@/lib/motion";
import "./hot-dog-art.css";

const MUSTARD = "M34 49 44 42 54 49 64 42 74 49 84 42 94 49 104 42 114 49 124 42 134 49";

const SPARKS = ["M151.3 13.8 154.3 4.3", "M158.6 18.6 166.1 11.9", "M162.6 26.5 172.4 24.4"];

const GHOST = [
  "M20.71 37A18 18 0 0 1 38 24H130A18 18 0 0 1 147.29 37",
  "M147.14 64H148.5A13.5 13.5 0 0 0 148.5 37H19.5A13.5 13.5 0 0 0 19.5 64H20.86",
  "M35 54H133A15 15 0 0 1 133 84H35A15 15 0 0 1 35 54Z",
];

export function HotDogArt({ verdict, className }: { verdict: Verdict; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-art={verdict}
      viewBox="0 0 180 86"
      width={180}
      height={86}
      fill="none"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("pointer-events-none shrink-0 overflow-visible select-none", className)}
    >
      {verdict === "hot_dog" ? (
        <>
          <g className="hot-dog-body stroke-current">
            <rect className="hot-dog-bun fill-brand-tint" x={20} y={24} width={128} height={36} rx={18} />
            <rect className="hot-dog-sausage fill-brand-ink" x={6} y={37} width={156} height={27} rx={13.5} />
            <rect className="hot-dog-bun fill-brand-tint" x={20} y={54} width={128} height={30} rx={15} />
            <path className="hot-dog-mustard stroke-brand" d={MUSTARD} pathLength={1} strokeWidth={3.5} />
          </g>
          {SPARKS.map((d, i) => (
            <path key={d} className="hot-dog-spark stroke-current" style={seq(i)} d={d} pathLength={1} />
          ))}
        </>
      ) : (
        <g
          className="hot-dog-ghost stroke-muted-foreground"
          strokeWidth={1.5}
          strokeLinecap="butt"
          strokeDasharray="4 4"
          strokeDashoffset={-2}
        >
          {GHOST.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      )}
    </svg>
  );
}
