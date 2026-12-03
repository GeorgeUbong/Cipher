import type { ButtonHTMLAttributes, CSSProperties } from "react";
import { body } from "../context/fonts";

export type CardProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> & {
  /** Expression shown in the centre, e.g. "13 - 4" or "20 + 15" */
  text: string;
  /** Frame colour: any CSS colour or var(), e.g. "#5b8dd6" or "var(--card-blue)" */
  color: string;
  /** Centre text colour. Defaults to the frame colour. */
  ink?: string;
  /** Operator shown in the corner notches. Derived from `text` when omitted. */
  operator?: string;
};

const OPERATORS: Record<string, string> = {
  "+": "+",
  "-": "−",
  "−": "−",
  "–": "−",
  "*": "×",
  x: "×",
  X: "×",
  "×": "×",
  "/": "÷",
  "÷": "÷",
};

/** Pulls the operator out of an expression such as "13 - 4". */
export function getOperator(text: string): string {
  const spaced = text.match(/\s([+\-−–*xX×/÷])\s/);
  if (spaced) return OPERATORS[spaced[1]];
  // Fallback for "13-4": ignore a leading sign, look for the first operator after a digit
  const tight = text.match(/\d([+\-−–*xX×/÷])/);
  return tight ? OPERATORS[tight[1]] : "";
}

export function Card({
  text,
  color,
  ink,
  operator,
  className = "",
  style,
  type = "button",
  ...rest
}: CardProps) {
  const op = operator ?? getOperator(text);

  const vars = {
    "--card": color,
    "--card-ink": ink ?? color,
    ...style,
  } as CSSProperties;

  const notch =
    "absolute flex items-center justify-center bg-[var(--card)] text-white";

  return (
    <button
      type={type}
      style={vars}
      className={`${body.className} relative block aspect-[642/916] w-full select-none rounded-[1px] bg-[var(--card)] p-0 transition duration-150 [container-type:inline-size] enabled:hover:-translate-y-1 enabled:active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-default ${className}`}
      {...rest}
    >
      {/* White face, inset from the frame */}
      <span className="absolute inset-x-[10.9%] inset-y-[7.6%] bg-white">
        {/* Top-right notch */}
        <span
          aria-hidden
          className={`${notch} right-0 top-0 h-[15.2%] w-[25.1%] rounded-bl-[7cqw] text-[9cqw] font-bold leading-none`}
        >
          {op}
        </span>

        {/* Bottom-left notch */}
        <span
          aria-hidden
          className={`${notch} bottom-0 left-0 h-[15.5%] w-[27.5%] rounded-tr-[7cqw] text-[9cqw] font-bold leading-none`}
        >
          {op}
        </span>

        {/* Expression */}
        <span className="absolute inset-0 flex items-center justify-center whitespace-nowrap text-[15cqw] font-bold leading-none text-[var(--card-ink)]">
          {text}
        </span>
      </span>
    </button>
  );
}

export default Card;