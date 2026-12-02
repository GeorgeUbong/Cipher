import Image from "next/image";
import Link from "next/link";
import { Trophy } from "lucide-react";
import { Press_Start_2P, Lexend, Schoolbell } from "next/font/google";
import bgImage from "../public/startscreen_bg_image.png";

const pixel = Press_Start_2P({ weight: "400", subsets: ["latin"], display: "swap" });
const body = Lexend({ subsets: ["latin"], weight: ["300", "400"], display: "swap" });
const chalk = Schoolbell({ weight: "400", subsets: ["latin"], display: "swap" });

export default function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#3b2a1e]">
      {/* Layer 0: background image */}
      <Image
        src={bgImage}
        alt=""
        fill
        priority
        sizes="100vw"
        className="z-0 object-cover object-center"
      />

      {/* Layer 1: soft wash so the foreground stays readable */}
      <div className="absolute inset-0 z-10 bg-[#5a3a2a]/25" />

      {/* Layer 2: all text and buttons overlay the image */}
      <div className="absolute inset-0 z-20">
        {/* Equation written on the chalkboard */}
        <p
          aria-hidden
          className={`${chalk.className} pointer-events-none absolute left-1/2 top-[27%] -translate-x-1/2 select-none text-[clamp(3.5rem,11vw,7.5rem)] leading-none text-white/25`}
        >
          20-6
        </p>

        <section className="mx-auto flex h-full max-w-3xl flex-col items-center px-6 pt-[16vh] text-center">
          <h1
            className={`${pixel.className} text-[clamp(2.75rem,10vw,5.5rem)] leading-none tracking-[0.08em] text-white`}
            style={{
              textShadow:
                "4px 4px 0 #1c1c1c, -2px -2px 0 #1c1c1c, 2px -2px 0 #1c1c1c, -2px 2px 0 #1c1c1c",
            }}
          >
            CIPHER
          </h1>

          <p
            className={`${body.className} mt-10 max-w-md text-sm font-light text-white/90 sm:text-base`}
          >
            Guess the mathematical equation that results in a number
          </p>

          <Link
            href="/leaderboards"
            className={`${pixel.className} mt-8 inline-flex items-center gap-2 text-[10px] tracking-[0.2em] text-white/95 transition hover:text-yellow-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white`}
          >
            LEADERBOARDS
            <Trophy aria-hidden className="h-4 w-4" strokeWidth={2.5} />
          </Link>

          <Link
            href="/play"
            className={`${pixel.className} group relative mt-10 inline-block rounded-md border-2 border-[#3a1f7a] bg-[#7c4dd6] px-9 py-5 text-xs tracking-[0.2em] text-white shadow-[0_6px_0_#3a1f7a] transition hover:bg-[#8b5ce4] active:translate-y-[4px] active:shadow-[0_2px_0_#3a1f7a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white`}
          >
            {/* pixel highlight on the top-left edge */}
            <span
              aria-hidden
              className="absolute left-2 top-1 h-[3px] w-6 rounded-sm bg-white/60"
            />
            PLAY GAME
          </Link>
        </section>
      </div>
    </main>
  );
}