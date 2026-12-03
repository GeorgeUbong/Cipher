"use client";

import Image from "next/image";
import { Clock } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faClock,
  faHeartCrack,
  faTrophy,
} from "@fortawesome/free-solid-svg-icons";
import { useCipher } from "@/lib/useCipher";
import { CFG, isCombo } from "@/lib/game";
import { pixel, body, chalk } from "../context/fonts";
import { Button } from "../components/button";
import { Card } from "../components/cards";
import { Modal } from "../components/modals";

import bgImage from "@/public/home_bg_image.png"; // classroom background
import heartImg from "@/public/heart.png"; // <-- your heart image
import cardsImage from "@/public/cards_image.png";

// Card frame colours, indexed by t.hue (wraps if there are more hues than colours)
const CARD_COLORS = [
  "var(--cipher-card-black)",
  "var(--cipher-card-blue)",
  "var(--cipher-card-purple)",
  "var(--cipher-card-green)",
];
const FOUND = "var(--cipher-card-found)";
const MISSED = "var(--cipher-card-missed)";
const WRONG = "var(--cipher-card-wrong)";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const asWords = (n: number) => (WORDS[n] ? `${WORDS[n]}(${n})` : `${n}`);

export default function GameUI() {
  const { s, start, next, retry, tap, hint } = useCipher();

  const playing = s.phase === "play";
  const ratio = s.total > 0 ? s.left / s.total : 0;
  const barColor =
    ratio < 0.2 ? "bg-rose-500" : ratio < 0.45 ? "bg-amber-400" : "bg-emerald-400";
  const reveal = s.phase === "fail" || s.phase === "over"; // show missed tiles in gold

  const action =
    s.phase === "pass"
      ? { label: "NEXT LEVEL", run: next }
      : s.phase === "fail"
      ? { label: "RETRY LEVEL", run: retry }
      : s.phase === "over" || s.phase === "win"
      ? { label: "PLAY AGAIN", run: start }
      : null;

  const resultTone: "success" | "warning" | "danger" =
    s.phase === "pass" || s.phase === "win"
      ? "success"
      : s.phase === "fail"
      ? "warning"
      : "danger";
  const resultTitle =
    s.phase === "pass"
      ? "LEVEL CLEARED!"
      : s.phase === "win"
      ? "CIPHER MASTERED!"
      : s.phase === "fail"
      ? "TIME'S UP!"
      : "YOU RAN OUT OF HEARTS";
  const resultIcon =
    s.phase === "pass" || s.phase === "win"
      ? faTrophy
      : s.phase === "fail"
      ? faClock
      : faHeartCrack;

  return (
    <main className="relative min-h-dvh w-full overflow-x-hidden bg-[var(--cipher-bg)] text-white">
      <Modal
        open={s.phase === "intro"}
        onClose={start}
        title="HOW TO PLAY"
        illustration={
          <Image
            src={cardsImage}
            alt="Two Cipher playing cards"
            className="h-auto w-56 object-contain"
          />
        }
        actionLabel="PLAY"
        onAction={start}
        dismissible={false}
      >
        <p className="mb-3">
          Every board hides exactly {CFG.combos} tiles that equal the target. Tap them all before
          the clock runs out.
        </p>
        <p>A wrong tap costs a heart. Clear levels 5, 10 and 15 to win one back.</p>
      </Modal>

      <Modal
        open={
          s.phase === "pass" ||
          s.phase === "fail" ||
          s.phase === "over" ||
          s.phase === "win"
        }
        onClose={action?.run ?? start}
        title={resultTitle}
        icon={<FontAwesomeIcon icon={resultIcon} aria-hidden="true" />}
        tone={resultTone}
        actionLabel={action?.label ?? "PLAY AGAIN"}
        onAction={action?.run ?? start}
        dismissible={false}
      >
        <p>{s.message}</p>
        {s.phase === "pass" && (
          <p className="mt-3 font-semibold text-emerald-700">
            Great work! Get ready for the next level.
          </p>
        )}
        {s.phase === "fail" && (
          <p className="mt-3 font-semibold text-amber-700">
            Take a breath and try this level again.
          </p>
        )}
        {s.phase === "over" && (
          <p className="mt-3 font-semibold text-rose-700">
            Start a new run when you are ready.
          </p>
        )}
        {s.phase === "win" && (
          <p className="mt-3 font-semibold text-emerald-700">
            An incredible run. Play again to beat your score.
          </p>
        )}
      </Modal>

      {/* Background */}
      <div className="fixed inset-0 z-0">
        <Image
          src={bgImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex min-h-dvh flex-col px-4 pb-8 pt-4 sm:px-8 sm:pt-6">
        {/* Header */}
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <h1
              className={`${pixel.className} text-sm tracking-[0.2em] text-white sm:text-xl`}
              style={{ textShadow: "2px 2px 0 var(--cipher-ink)" }}
            >
              LEVEL: {s.level}
            </h1>
            <div className="flex items-center gap-3 rounded-full bg-gradient-to-b from-[#a478e6] to-[#7c4dd6] px-4 py-2 sm:px-6 sm:py-3">
              <span className={`${body.className} text-xs font-light sm:text-base`}>SCORE</span>
              <span className={`${body.className} text-xl font-bold leading-none sm:text-3xl`}>
                {s.score}
              </span>
            </div>
          </div>

          {/* Hearts: full colour while kept, greyed once lost */}
          <div
            className="flex items-center gap-1.5 sm:gap-3"
            role="img"
            aria-label={`${s.hearts} hearts left`}
          >
            {Array.from({ length: CFG.startHearts }).map((_, i) => (
              <Image
                key={i}
                src={heartImg}
                alt=""
                className={`h-[clamp(18px,2.6vw,44px)] w-auto transition-all duration-300 ${
                  i < s.hearts ? "" : "scale-90 opacity-40 grayscale"
                }`}
              />
            ))}
          </div>
        </header>

        {/* Panel */}
        <div className="flex flex-1 items-start justify-center pt-4 sm:pt-6">
          <div className="w-full max-w-[min(560px,100%)] rounded-3xl bg-[var(--cipher-panel)] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.45)] sm:p-8">
            {/* Game */}
            {s.phase !== "intro" && (
              <section>
                {/* Prompt + target */}
                <div className="flex items-center justify-between gap-4 sm:px-2">
                  <p className={`${body.className} text-sm sm:text-lg`}>
                    Find the {asWords(CFG.combos)} Tiles that equal
                  </p>
                  <div
                    className={`${pixel.className} text-[clamp(2.5rem,9vw,4.5rem)] leading-none text-white`}
                  >
                    {s.target}
                  </div>
                </div>

                <p className={`${body.className} mt-3 text-sm sm:px-2 sm:text-lg`}>
                  {s.found.length} / {CFG.combos} found
                </p>

                {/* Timer */}
                <div className="mt-3 flex items-center gap-2 sm:px-2">
                  <Clock aria-hidden className="h-5 w-5 shrink-0" />
                  <span className={`${body.className} w-10 shrink-0 text-sm sm:text-base`}>
                    {Math.ceil(s.left)}s
                  </span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--cipher-track)]">
                    <div
                      className={`h-full rounded-full transition-[width,background-color] duration-300 ${barColor}`}
                      style={{ width: `${ratio * 100}%` }}
                    />
                  </div>
                </div>

                {/* Tiles */}
                <div className="mt-4 grid grid-cols-5 gap-2 rounded-3xl bg-[var(--cipher-tray)] p-3 sm:gap-3 sm:p-4">
                  {s.tiles.map((t) => {
                    const found = s.found.includes(t.id);
                    const missed = reveal && !found && isCombo(t, s.target);
                    const wrong = s.wrongId === t.id;
                    const hinted = s.hintId === t.id;

                    const color = wrong
                      ? WRONG
                      : found
                      ? FOUND
                      : missed
                      ? MISSED
                      : CARD_COLORS[t.hue % CARD_COLORS.length];

                    const fx = wrong
                      ? "tile-shake"
                      : hinted
                      ? "tile-flash ring-4 ring-white"
                      : found
                      ? "scale-95 opacity-70"
                      : "";

                    return (
                      <Card
                        key={t.id}
                        text={t.text}
                        color={color}
                        ink={missed ? "#78350f" : undefined}
                        onClick={() => tap(t.id)}
                        disabled={!playing || found}
                        aria-label={t.text}
                        className={fx}
                      />
                    );
                  })}
                </div>

                {/* Message */}
                <p className={`${body.className} my-4 min-h-[26px] text-center font-medium`}>
                  {s.message}
                </p>

                {/* Actions */}
                <div className="flex items-center justify-between gap-3">
                  <Button
                    onClick={hint}
                    disabled={!playing || s.hintsLeft < 1}
                    className="!px-6 !py-4 disabled:pointer-events-none disabled:opacity-40"
                  >
                    HINT
                    <span className="ml-2 rounded-full bg-white/25 px-2 py-0.5 text-[10px]">
                      {s.hintsLeft}
                    </span>
                  </Button>
                  {action && (
                    <Button onClick={action.run} className="!px-6 !py-4">
                      {action.label}
                    </Button>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}