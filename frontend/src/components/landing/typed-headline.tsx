import type { CSSProperties } from "react";

/** One keystroke. */
const KEY_MS = 34;
/** A beat before the first key, so the page has painted by the time typing starts. */
const START_MS = 300;
/** The caret rests after punctuation, as a typist's hands do. */
const REST_MS: Record<string, number> = { "?": 360, ",": 160, ".": 280 };

type Key = {
  char: string;
  /** When the character appears, in milliseconds from the start: the first paint, or the reveal (see TypedHeadline). */
  at: number;
  /** How long the caret then stays behind it, until the next key. */
  hold: number;
};

export type Typing = {
  /** The whole headline as one string, for assistive technology. */
  text: string;
  lines: Key[][];
  /** When the last key has landed and its rest is over. What follows the headline starts here. */
  doneAt: number;
};

/**
 * Works out when each character of a headline is typed. The timings are fixed
 * (no randomness), so the server renders them and nothing runs in the browser.
 */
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

/**
 * A heading that types itself out, one character at a time, in CSS alone
 * (see `.typed-char` in globals.css). Still a Server Component.
 *
 * Every character is in the HTML from the start and only hidden until its turn,
 * so the lines wrap once and nothing moves as the text arrives. Assistive
 * technology gets the headline as a single label instead of fifty-odd letters,
 * and with reduced motion the text is simply there.
 *
 * It types from the first paint. Inside a `data-reveal` block that starts below
 * the fold it waits instead, and types as the block scrolls into view.
 */
export function TypedHeadline({
  as: Heading = "h1",
  id,
  typing,
  className,
}: {
  as?: "h1" | "h2";
  id?: string;
  typing: Typing;
  className?: string;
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
