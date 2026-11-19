import { useEffect, useReducer } from "react";
import { CFG, Tile, buildBoard, isCombo, pickTarget, timeFor } from "./game";

export type Phase = "intro" | "play" | "pass" | "fail" | "over" | "win";

export type State = {
  phase: Phase;
  level: number;
  hearts: number;
  score: number;
  streak: number;
  fails: number; // failed attempts on the current level
  target: number;
  tiles: Tile[];
  found: number[]; // ids of found tiles
  left: number; // seconds left
  total: number; // seconds this attempt started with
  hintsLeft: number;
  wrongId: number; // tile flashing red, -1 for none
  hintId: number; // tile flashing as a hint, -1 for none
  message: string;
};

const initialState: State = {
  phase: "intro",
  level: 1,
  hearts: CFG.startHearts,
  score: 0,
  streak: 0,
  fails: 0,
  target: 0,
  tiles: [],
  found: [],
  left: 0,
  total: 1,
  hintsLeft: CFG.hintsPerLevel,
  wrongId: -1,
  hintId: -1,
  message: "",
};

type Action =
  | { type: "set"; state: State }
  | { type: "tick" }
  | { type: "tap"; id: number }
  | { type: "hint"; id: number }
  | { type: "clearWrong" }
  | { type: "clearHint" };

// Builds a fresh board. Uses random numbers, so it runs outside the reducer.
function makeLevel(s: State, retry: boolean): State {
  const target = retry ? s.target : pickTarget(s.level);
  const tiles = buildBoard(s.level, target) ?? [];
  const mercy = s.fails >= CFG.mercyAfterFails;
  const total = timeFor(s.level) * (mercy ? 1 + CFG.mercyBonus : 1);
  return {
    ...s,
    phase: "play",
    target,
    tiles,
    found: [],
    left: total,
    total,
    hintsLeft: CFG.hintsPerLevel,
    wrongId: -1,
    hintId: -1,
    message: retry && mercy ? "Bonus time added. You’ve got this." : "",
  };
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "set":
      return a.state;

    case "clearWrong":
      return { ...s, wrongId: -1 };

    case "clearHint":
      return { ...s, hintId: -1 };

    case "hint":
      if (s.phase !== "play" || s.hintsLeft < 1) return s;
      return {
        ...s,
        hintId: a.id,
        hintsLeft: s.hintsLeft - 1,
        score: Math.max(0, s.score - CFG.hintPenalty),
        message: `Hint: watch the flashing tile. −${CFG.hintPenalty} points.`,
      };

    case "tick": {
      if (s.phase !== "play") return s;
      const left = s.left - 0.1;
      if (left <= 0) {
        // Time ran out: no heart lost, missed tiles get revealed in gold.
        return {
          ...s,
          left: 0,
          phase: "fail",
          fails: s.fails + 1,
          streak: 0,
          message: "Time’s up. Gold tiles are the ones you missed.",
        };
      }
      return { ...s, left };
    }

    case "tap": {
      if (s.phase !== "play" || s.found.includes(a.id)) return s;
      const tile = s.tiles[a.id];
      if (!tile) return s;

      if (isCombo(tile, s.target)) {
        const streak = s.streak + 1;
        let score = s.score + 10 + streak * 2;
        const found = [...s.found, a.id];

        if (found.length < CFG.combos) {
          return { ...s, found, streak, score, message: streak > 2 ? `Streak x${streak}` : "Nice." };
        }

        // All combos found: level passed
        score += Math.round(s.left);
        if (s.level >= CFG.maxLevel) {
          return {
            ...s, found, streak, score, fails: 0, phase: "win",
            message: `You cracked all ${CFG.maxLevel} levels! Final score ${score}.`,
          };
        }
        const bonus = s.level % CFG.heartBonusEvery === 0 && s.hearts < CFG.startHearts;
        return {
          ...s, found, streak, score, fails: 0,
          hearts: s.hearts + (bonus ? 1 : 0),
          phase: "pass",
          message: `Level ${s.level} cleared!${bonus ? " +1 heart." : ""}`,
        };
      }

      // Wrong tap: costs a heart
      const hearts = s.hearts - 1;
      if (hearts <= 0) {
        return {
          ...s, hearts: 0, streak: 0, wrongId: a.id, phase: "over",
          message: `Out of hearts. You reached level ${s.level} with ${s.score} points.`,
        };
      }
      return { ...s, hearts, streak: 0, wrongId: a.id, message: `Not ${s.target}. −1 heart.` };
    }

    default:
      return s;
  }
}

export function useCipher() {
  const [s, dispatch] = useReducer(reducer, initialState);

  // Clock: ticks every 100ms while a level is being played
  useEffect(() => {
    if (s.phase !== "play") return;
    const id = setInterval(() => dispatch({ type: "tick" }), 100);
    return () => clearInterval(id);
  }, [s.phase]);

  // Red flash on a wrong tile fades after 400ms
  useEffect(() => {
    if (s.wrongId < 0) return;
    const id = setTimeout(() => dispatch({ type: "clearWrong" }), 400);
    return () => clearTimeout(id);
  }, [s.wrongId, s.hearts]);

  // Hint flash fades after 1.7s
  useEffect(() => {
    if (s.hintId < 0) return;
    const id = setTimeout(() => dispatch({ type: "clearHint" }), 1700);
    return () => clearTimeout(id);
  }, [s.hintId]);

  const start = () => dispatch({ type: "set", state: makeLevel(initialState, false) });
  const next = () => dispatch({ type: "set", state: makeLevel({ ...s, level: s.level + 1 }, false) });
  const retry = () => dispatch({ type: "set", state: makeLevel(s, true) });
  const tap = (id: number) => dispatch({ type: "tap", id });
  const hint = () => {
    if (s.phase !== "play" || s.hintsLeft < 1) return;
    const open = s.tiles.filter((t) => isCombo(t, s.target) && !s.found.includes(t.id));
    if (!open.length) return;
    dispatch({ type: "hint", id: open[Math.floor(Math.random() * open.length)].id });
  };

  return { s, start, next, retry, tap, hint };
}