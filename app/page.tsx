// app/page.tsx
"use client";

import { useCipher } from "@/lib/useCipher";
import { CFG, isCombo } from "@/lib/game";

// Tile colours (light / dark). Change these to restyle the board.
const HUES = [
  "bg-pink-100 dark:bg-[#4a2a47]",
  "bg-sky-100 dark:bg-[#223b5e]",
  "bg-violet-100 dark:bg-[#3a2f6e]",
  "bg-orange-100 dark:bg-[#53352f]",
];

export default function Home() {
  const { s, start, next, retry, tap, hint } = useCipher();

  const playing = s.phase === "play";
  const ratio = s.total > 0 ? s.left / s.total : 0;
  const barColor =
    ratio < 0.2 ? "bg-rose-500" : ratio < 0.45 ? "bg-amber-400" : "bg-emerald-400";
  const reveal = s.phase === "fail" || s.phase === "over"; // show missed tiles in gold

  const action =
    s.phase === "pass"
      ? { label: "Next level", run: next }
      : s.phase === "fail"
      ? { label: "Retry level", run: retry }
      : s.phase === "over" || s.phase === "win"
      ? { label: "Play again", run: start }
      : null;

  return (
    <main className="min-h-screen bg-violet-50 text-[#241a4a] dark:bg-[#16112e] dark:text-[#f3eeff]">
      <div className="mx-auto max-w-[520px] p-3.5">
        {/* Header */}
        <header className="mb-2 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-wide text-violet-600 dark:text-violet-300">
            Cipher
          </h1>
          <div className="flex gap-4 text-[15px] text-violet-900/60 dark:text-violet-200/60">
            <span>
              Level <b className="text-[17px] text-[#241a4a] dark:text-white">{s.level}</b>
            </span>
            <span>
              Score <b className="text-[17px] text-[#241a4a] dark:text-white">{s.score}</b>
            </span>
          </div>
        </header>

        {/* Hearts: red while kept, grey once lost */}
        <div
          className="mb-2 flex justify-center gap-1 text-[22px] leading-none"
          role="img"
          aria-label={`${s.hearts} hearts left`}
        >
          {Array.from({ length: CFG.startHearts }).map((_, i) => (
            <span
              key={i}
              className={`inline-block transition-all duration-300 ${
                i < s.hearts ? "text-pink-500" : "scale-90 text-gray-300 dark:text-[#4a4566]"
              }`}
            >
              ♥
            </span>
          ))}
        </div>

        {/* Intro */}
        {s.phase === "intro" && (
          <section className="mt-5 rounded-3xl bg-white p-6 text-center dark:bg-[#241b48]">
            <h2 className="mb-2 text-4xl font-bold text-violet-600 dark:text-violet-300">Cipher</h2>
            <p className="mb-2 leading-relaxed text-violet-900/70 dark:text-violet-200/70">
              Every board hides exactly {CFG.combos} tiles that equal the target. Tap them all
              before the clock runs out.
            </p>
            <p className="mb-5 leading-relaxed text-violet-900/70 dark:text-violet-200/70">
              A wrong tap costs a heart. Clear levels 5, 10 and 15 to win one back.
            </p>
            <button
              onClick={start}
              className="rounded-2xl bg-violet-600 px-8 py-3.5 text-lg font-bold text-white hover:bg-violet-500"
            >
              Play
            </button>
          </section>
        )}

        {/* Game */}
        {s.phase !== "intro" && (
          <section>
            <div className="text-center">
              <p className="text-[15px] text-violet-900/60 dark:text-violet-200/60">
                Find the {CFG.combos} tiles that equal
              </p>
              <div className="text-[84px] font-bold leading-none text-violet-600 dark:text-violet-300">
                {s.target}
              </div>
              <p className="mt-0.5 text-base text-violet-900/60 dark:text-violet-200/60">
                {s.found.length} / {CFG.combos} found
              </p>
            </div>

            {/* Timer */}
            <div className="mt-2.5 h-3 overflow-hidden rounded-full bg-violet-200 dark:bg-[#3a2f6e]">
              <div
                className={`h-full transition-colors ${barColor}`}
                style={{ width: `${ratio * 100}%` }}
              />
            </div>
            <p className="mb-2 mt-1 text-right text-sm text-violet-900/60 dark:text-violet-200/60">
              {Math.ceil(s.left)}s left
            </p>

            {/* Tiles */}
            <div className="grid grid-cols-4 gap-2">
              {s.tiles.map((t) => {
                const found = s.found.includes(t.id);
                const missed = reveal && !found && isCombo(t, s.target);
                const state = found
                  ? "bg-emerald-300 text-emerald-950 dark:bg-emerald-500"
                  : missed
                  ? "bg-amber-300 text-amber-950"
                  : HUES[t.hue];
                const fx =
                  s.wrongId === t.id
                    ? "!bg-rose-500 !text-white tile-shake"
                    : s.hintId === t.id
                    ? "border-violet-600 tile-flash"
                    : "";
                return (
                  <button
                    key={t.id}
                    onClick={() => tap(t.id)}
                    disabled={!playing || found}
                    aria-label={t.text}
                    className={`aspect-[1.15] rounded-2xl border-2 border-transparent p-0.5 text-[clamp(15px,4.6vw,22px)] font-bold transition enabled:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 ${state} ${fx}`}
                  >
                    {t.text}
                  </button>
                );
              })}
            </div>

            <p className="my-3 min-h-[26px] text-center font-medium">{s.message}</p>

            <div className="flex justify-center gap-2.5">
              <button
                onClick={hint}
                disabled={!playing || s.hintsLeft < 1}
                className="rounded-xl border-2 border-violet-200 bg-white px-5 py-3 font-medium disabled:opacity-40 dark:border-[#3a2f6e] dark:bg-[#241b48]"
              >
                Hint ({s.hintsLeft})
              </button>
              {action && (
                <button
                  onClick={action.run}
                  className="rounded-xl bg-violet-600 px-5 py-3 font-bold text-white hover:bg-violet-500"
                >
                  {action.label}
                </button>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}