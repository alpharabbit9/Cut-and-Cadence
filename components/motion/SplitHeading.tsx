import type { CSSProperties } from "react";

type Props = {
  text: string;
  as?: "h1" | "h2";
  id?: string;
  className?: string;
  /** "load" plays at first paint with CSS only; "scroll" waits for the reveal observer. */
  trigger?: "load" | "scroll";
};

/** Headline whose words rise out of a mask, one after another. */
export function SplitHeading({ text, as: Tag = "h2", id, className = "", trigger = "scroll" }: Props) {
  const words = text.split(" ");
  return (
    <Tag id={id} className={`split ${trigger === "load" ? "split--load" : ""} ${className}`} {...(trigger === "scroll" ? { "data-reveal": "split" } : {})}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span className="split__mask">
            <span className="split__word" style={{ "--i": index } as CSSProperties}>{word}</span>
          </span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
