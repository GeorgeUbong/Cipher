import Image from "next/image";
import Link from "next/link";
import { Trophy } from "lucide-react";
import { Button } from "../app/components/button";
import { pixel, body, chalk } from "./context/fonts";
import bgImage from "../public/startscreen_bg_image.png";


export default function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-cipher-bg">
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
      <div className="absolute inset-0 z-10 bg-cipher-wash" />

      {/* Layer 2: text and buttons overlay the image */}
      <div className="absolute inset-0 z-20">
       

        <section className="mx-auto flex h-full max-w-3xl flex-col items-center px-6 pt-[16vh] text-center">
          <h1
            className={`${pixel.className} text-[clamp(2.75rem,10vw,5.5rem)] leading-none tracking-[0.08em] text-white`}
            style={{ textShadow: "var(--cipher-title-shadow)" }}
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
            className={`${pixel.className} mt-8 inline-flex items-center gap-2 text-[10px] tracking-[0.2em] text-white/95 transition hover:text-cipher-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white`}
          >
            LEADERBOARDS
            <Trophy aria-hidden className="h-4 w-4" strokeWidth={2.5} />
          </Link>

          <Button href="/gameUI" className="mt-10">
            PLAY GAME
          </Button>
        </section>
      </div>
    </main>
  );
}