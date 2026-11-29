import type { CSSProperties } from "react";

const KEY_MS = 34;
const START_MS = 300;
const REST_MS: Record<string, number> = { "?": 360, ",": 160, ".": 280 };

type Key = {
  char: string;
  at: number;
  hold: number;
};

export type Typing = {
  text: string;
  lines: Key[][];
  doneAt: number;
};

export function typeOut(lines: readonly string[]): Typing {
  let clock = START_MS;
  const typed: Key[][] = [];

  for (const line of lines) {
    const keys: Key[] = [];
    for (const char of line) {
      const hold = KEY_MS + (REST_MS[char] ?? 0);
      keys.push({ char, at: clock, hold });
      clock += hold;
    }
    typed.push(keys);
  }

  return { text: lines.join(" "), lines: typed, doneAt: clock };
}

export function TypedHeadline({
  id,
  typing,
  className,
  as: Heading = "h1",
}: {
  id?: string;
  typing: Typing;
  className?: string;
  /** The page title is an h1; a section heading further down is an h2. */
  as?: "h1" | "h2";
}) {
  return (
    <Heading id={id} aria-label={typing.text} className={className}>
      {typing.lines.map((line, lineIndex) => (
        <span key={lineIndex} aria-hidden="true" className="block">
          {line.map((key, keyIndex) => (
            <span
              key={keyIndex}
              className="typed-char"
              style={{ "--at": `${key.at}ms`, "--hold": `${key.hold}ms` } as CSSProperties}
            >
              {key.char}
            </span>
          ))}
        </span>
      ))}
    </Heading>
  );
}
