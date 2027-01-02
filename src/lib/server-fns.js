import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { MAX_GUESSES, pointsFor, scoreGuess } from "@/lib/gameRules";
import { isRealWord, pickWord } from "@/lib/words.server";

const NICKNAME = /^[A-Za-z0-9 ._-]{2,16}$/;

async function findProfile(sb, userId) {
  const { data } = await sb.from("profiles").select("*").eq("id", userId).maybeSingle();
  return data ? { ...data, user_id: data.id } : null;
}

function shapeGame(game) {
  return {
    id: game.id,
    length: game.length,
    guesses: (game.guesses ?? []).map((word) => ({ word, marks: scoreGuess(word, game.answer) })),
  };
}

export const getArenaState = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const profile = await findProfile(context.sb, context.user.id);
    if (!profile) return { profile: null, activeGame: null };

    const { data: games } = await context.sb
      .from("games")
      .select("*")
      .eq("user_id", context.user.id)
      .eq("status", "playing")
      .order("created_date", { ascending: false })
      .limit(1);

    return { profile, activeGame: games?.[0] ? shapeGame(games[0]) : null };
  });

export const createProfile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ nickname: z.string().min(2).max(16) }))
  .handler(async ({ context, data }) => {
    const existing = await findProfile(context.sb, context.user.id);
    if (existing) return existing;

    const nickname = data.nickname.trim().replace(/\s+/g, " ");
    if (!NICKNAME.test(nickname)) {
      throw new Error("Use 2 to 16 letters, numbers, spaces, dots or dashes.");
    }

    const { data: taken } = await context.sb
      .from("profiles")
      .select("id")
      .eq("nickname_key", nickname.toLowerCase())
      .limit(1);

    if (taken && taken.length > 0) throw new Error("That nickname is already taken. Try another.");

    const { data: created, error } = await context.sb
      .from("profiles")
      .insert({
        id: context.user.id,
        nickname,
        nickname_key: nickname.toLowerCase(),
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { ...created, user_id: created.id };
  });

export const startRound = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ length: z.number().int().min(5).max(7) }))
  .handler(async ({ context, data }) => {
    const profile = await findProfile(context.sb, context.user.id);
    if (!profile) throw new Error("Pick your nickname before you play.");

    await context.sb
      .from("games")
      .update({ status: "abandoned" })
      .eq("user_id", context.user.id)
      .eq("status", "playing");

    const { data: game, error } = await context.sb
      .from("games")
      .insert({
        user_id: context.user.id,
        length: data.length,
        answer: pickWord(data.length),
        guesses: [],
        status: "playing",
        points_awarded: 0,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { id: game.id, length: game.length, guesses: [] };
  });

export const submitGuess = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ gameId: z.string().min(1), guess: z.string().min(5).max(7) }))
  .handler(async ({ context, data }) => {
    const guess = data.guess.trim().toLowerCase();
    if (!/^[a-z]+$/.test(guess)) throw new Error("Letters only, please.");

    const { data: game } = await context.sb.from("games").select("*").eq("id", data.gameId).maybeSingle();
    if (!game || game.user_id !== context.user.id) throw new Error("That round is gone. Start a new word.");
    if (game.status !== "playing") throw new Error("That round already ended.");
    if (guess.length !== game.length) throw new Error(`Guess a ${game.length} letter word.`);
    if (!isRealWord(guess)) throw new Error("That's not a real word. Try another one.");

    const marks = scoreGuess(guess, game.answer);
    const guesses = [...(game.guesses ?? []), guess];
    const solved = marks.every((mark) => mark === "correct");
    const status = solved ? "won" : guesses.length >= MAX_GUESSES ? "lost" : "playing";
    const points = solved ? pointsFor(game.length) : 0;

    await context.sb.from("games").update({ guesses, status, points_awarded: points }).eq("id", game.id);

    let profile = await findProfile(context.sb, context.user.id);

    if (profile && solved) {
      const lengthField = game.length === 5 ? "five_wins" : game.length === 6 ? "six_wins" : "seven_wins";
      const streak = (profile.current_streak ?? 0) + 1;
      const patch = {
        total_points: (profile.total_points ?? 0) + points,
        games_won: (profile.games_won ?? 0) + 1,
        games_played: (profile.games_played ?? 0) + 1,
        current_streak: streak,
        best_streak: Math.max(profile.best_streak ?? 0, streak),
        [lengthField]: (profile[lengthField] ?? 0) + 1,
      };
      const { data: updated } = await context.sb.from("profiles").update(patch).eq("id", profile.id).select().single();
      if (updated) profile = { ...updated, user_id: updated.id };
    } else if (profile && status === "lost") {
      const { data: updated } = await context.sb
        .from("profiles")
        .update({ games_played: (profile.games_played ?? 0) + 1, current_streak: 0 })
        .eq("id", profile.id)
        .select()
        .single();
      if (updated) profile = { ...updated, user_id: updated.id };
    }

    return {
      marks,
      status,
      answer: status === "playing" ? null : game.answer,
      points,
      profile,
    };
  });

export const updateAvatar = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ avatar_url: z.string().max(500) }))
  .handler(async ({ context, data }) => {
    const url = data.avatar_url.trim();
    if (url && !/^https?:\/\//.test(url)) throw new Error("That picture link did not work.");

    const profile = await findProfile(context.sb, context.user.id);
    if (!profile) throw new Error("Pick your nickname before you add a picture.");

    const { data: updated } = await context.sb
      .from("profiles")
      .update({ avatar_url: url })
      .eq("id", profile.id)
      .select()
      .single();
    return updated ? { ...updated, user_id: updated.id } : profile;
  });

export const submitSuggestion = createServerFn({ method: "POST" })
  .validator(
    z.object({
      message: z.string().min(5).max(1000),
      email: z.string().max(120).optional().default(""),
      kind: z.enum(["idea", "bug", "word", "other"]).optional().default("idea"),
    }),
  )
  .handler(async ({ data }) => {
    const message = data.message.trim();
    if (message.length < 5) throw new Error("Add a few more words so we can act on it.");
    return { ok: true };
  });
