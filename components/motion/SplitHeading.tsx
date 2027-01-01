import { Fragment, type CSSProperties } from "react";

type Props = {
  /** Use "\n" to force a line break. */
  text: string;
  as?: "h1" | "h2";
  id?: string;
  className?: string;
  /** "load" plays at first paint with CSS only; "scroll" waits for the reveal observer. */
  trigger?: "load" | "scroll";
};

/** Headline whose words rise out of a mask, one after another. */
export function SplitHeading({ text, as: Tag = "h2", id, className = "", trigger = "scroll" }: Props) {
  const lines = text.split("\n").map((line) => line.split(" "));
  const startOf = (line: number) => lines.slice(0, line).reduce((total, words) => total + words.length, 0);

  return (
    <Tag id={id} className={`split ${trigger === "load" ? "split--load" : ""} ${className}`} {...(trigger === "scroll" ? { "data-reveal": "split" } : {})}>
      {lines.map((words, line) => (
        <Fragment key={line}>
          {line > 0 && <br />}
          {words.map((word, index) => (
            <Fragment key={index}>
              <span className="split__mask">
                <span className="split__word" style={{ "--i": startOf(line) + index } as CSSProperties}>{word}</span>
              </span>
              {index < words.length - 1 && " "}
            </Fragment>
          ))}
        </Fragment>
      ))}
    </Tag>
  );
}
