import { Press_Start_2P, Lexend, Schoolbell } from "next/font/google";

/** Blocky pixel font: title, buttons, small labels */
export const pixel = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

/** Clean rounded body font: descriptions and paragraphs */
export const body = Lexend({
  subsets: ["latin"],
  weight: ["300", "400"],
  display: "swap",
});

/** Chalk-style handwriting: equations on the chalkboard */
export const chalk = Schoolbell({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});