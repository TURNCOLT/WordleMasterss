import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { MAX_GUESSES, keyStates } from "@/lib/gameRules";
import { useProfile } from "@/lib/profile-context";
import { startRound, submitGuess } from "@/lib/server-fns";

const EMPTY = {
  gameId: null,
  length: 5,
  guesses: [],
  current: "",
  status: "playing",
  answer: "",
  lastPoints: 0,
  message: "",
  busy: false,
};

export function useArenaGame() {
  const { profile, activeGame, loading, setProfile, setActiveGame } = useProfile();
  const startRoundFn = useServerFn(startRound);
  const submitGuessFn = useServerFn(submitGuess);

  const [state, setState] = useState(EMPTY);
  const stateRef = useRef(state);
  stateRef.current = state;
  const booted = useRef(false);
  const baseline = useRef(null);

  useEffect(() => {
    if (profile && !baseline.current) {
      baseline.current = {
        points: profile.total_points ?? 0,
        wins: profile.games_won ?? 0,
        played: profile.games_played ?? 0,
      };
    }
  }, [profile]);

  const startNew = useCallback(
    async (length = stateRef.current.length) => {
      setState((current) => ({ ...current, busy: true, message: "" }));
      try {
        const game = await startRoundFn({ data: { length } });
        setActiveGame(game);
        setState({ ...EMPTY, gameId: game.id, length: game.length });
      } catch (err) {
        setState((current) => ({ ...current, busy: false, message: err.message || "Could not start a round." }));
      }
    },
    [startRoundFn, setActiveGame],
  );

  useEffect(() => {
    if (loading || booted.current) return;
    booted.current = true;
    if (activeGame) {
      setState({
        ...EMPTY,
        gameId: activeGame.id,
        length: activeGame.length,
        guesses: activeGame.guesses,
      });
      return;
    }
    if (profile) startNew(5);
  }, [loading, activeGame, profile, startNew]);

  const submit = useCallback(async () => {
    const current = stateRef.current;
    if (current.busy || current.status !== "playing" || !current.gameId) return;
    if (current.current.length !== current.length) {
      setState((prev) => ({ ...prev, message: `${current.length} letters needed` }));
      return;
    }

    const guess = current.current;
    setState((prev) => ({ ...prev, busy: true, message: "" }));

    try {
      const result = await submitGuessFn({ data: { gameId: current.gameId, guess } });
      setState((prev) => ({
        ...prev,
        busy: false,
        current: "",
        guesses: [...prev.guesses, { word: guess, marks: result.marks }],
        status: result.status,
        answer: result.answer ?? "",
        lastPoints: result.points ?? 0,
      }));
      if (result.profile) setProfile(result.profile);
    } catch (err) {
      setState((prev) => ({ ...prev, busy: false, message: err.message || "That guess did not go through." }));
    }
  }, [submitGuessFn, setProfile]);

  const pressKey = useCallback(
    (key) => {
      const current = stateRef.current;
      if (current.status !== "playing") return;
      if (key === "ENTER") {
        submit();
        return;
      }
      if (key === "BACKSPACE") {
        setState((prev) => ({ ...prev, current: prev.current.slice(0, -1) }));
        return;
      }
      if (/^[A-Z]$/.test(key)) {
        setState((prev) =>
          prev.current.length < prev.length ? { ...prev, current: prev.current + key.toLowerCase() } : prev,
        );
      }
    },
    [submit],
  );

  useEffect(() => {
    if (!state.message) return undefined;
    const timer = setTimeout(() => setState((prev) => ({ ...prev, message: "" })), 1800);
    return () => clearTimeout(timer);
  }, [state.message]);

  const states = useMemo(() => keyStates(state.guesses), [state.guesses]);

  const session = useMemo(() => {
    const base = baseline.current;
    if (!profile || !base) return { points: 0, wins: 0, played: 0 };
    return {
      points: Math.max(0, (profile.total_points ?? 0) - base.points),
      wins: Math.max(0, (profile.games_won ?? 0) - base.wins),
      played: Math.max(0, (profile.games_played ?? 0) - base.played),
    };
  }, [profile]);

  return {
    ...state,
    profile,
    ready: booted.current && !loading,
    guessesLeft: MAX_GUESSES - state.guesses.length,
    states,
    session,
    startNew,
    submit,
    pressKey,
  };
}
