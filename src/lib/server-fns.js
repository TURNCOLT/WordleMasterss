import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { MAX_GUESSES, pointsFor, scoreGuess } from "@/lib/gameRules";
import { isRealWord, pickWord } from "@/lib/words.server";

const NICKNAME = /^[A-Za-z0-9 ._-]{2,16}$/;

async function findProfile(db, userId) {
  const { items } = await db.entities.Profile.filter({ user_id: userId }, { limit: 1 });
  return items[0] ?? null;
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
    const db = context.getBase44().asServiceRole;
    const profile = await findProfile(db, context.user.id);
    if (!profile) return { profile: null, activeGame: null };

    const { items } = await db.entities.Game.filter(
      { user_id: context.user.id, status: "playing" },
      { sort: "-created_date", limit: 1 },
    );

    return { profile, activeGame: items[0] ? shapeGame(items[0]) : null };
  });

export const createProfile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ nickname: z.string().min(2).max(16) }))
  .handler(async ({ context, data }) => {
    const db = context.getBase44().asServiceRole;
    const existing = await findProfile(db, context.user.id);
    if (existing) return existing;

    const nickname = data.nickname.trim().replace(/\s+/g, " ");
    if (!NICKNAME.test(nickname)) {
      throw new Error("Use 2 to 16 letters, numbers, spaces, dots or dashes.");
    }

    const taken = await db.entities.Profile.filter({ nickname_key: nickname.toLowerCase() }, { limit: 1 });
    if (taken.items.length > 0) throw new Error("That nickname is already taken. Try another.");

    return db.entities.Profile.create({
      user_id: context.user.id,
      nickname,
      nickname_key: nickname.toLowerCase(),
      total_points: 0,
      games_played: 0,
      games_won: 0,
      five_wins: 0,
      six_wins: 0,
      seven_wins: 0,
      current_streak: 0,
      best_streak: 0,
    });
  });

export const startRound = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ length: z.number().int().min(5).max(7) }))
  .handler(async ({ context, data }) => {
    const db = context.getBase44().asServiceRole;
    const profile = await findProfile(db, context.user.id);
    if (!profile) throw new Error("Pick your nickname before you play.");

    await db.entities.Game.updateMany(
      { user_id: context.user.id, status: "playing" },
      { $set: { status: "abandoned" } },
    );

    const game = await db.entities.Game.create({
      user_id: context.user.id,
      length: data.length,
      answer: pickWord(data.length),
      guesses: [],
      status: "playing",
      points_awarded: 0,
    });

    return { id: game.id, length: game.length, guesses: [] };
  });

export const submitGuess = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ gameId: z.string().min(1), guess: z.string().min(5).max(7) }))
  .handler(async ({ context, data }) => {
    const db = context.getBase44().asServiceRole;
    const guess = data.guess.trim().toLowerCase();
    if (!/^[a-z]+$/.test(guess)) throw new Error("Letters only, please.");

    const game = await db.entities.Game.get(data.gameId).catch(() => null);
    if (!game || game.user_id !== context.user.id) throw new Error("That round is gone. Start a new word.");
    if (game.status !== "playing") throw new Error("That round already ended.");
    if (guess.length !== game.length) throw new Error(`Guess a ${game.length} letter word.`);
    if (!isRealWord(guess)) throw new Error("That's not a real word. Try another one.");

    const marks = scoreGuess(guess, game.answer);
    const guesses = [...(game.guesses ?? []), guess];
    const solved = marks.every((mark) => mark === "correct");
    const status = solved ? "won" : guesses.length >= MAX_GUESSES ? "lost" : "playing";
    const points = solved ? pointsFor(game.length) : 0;

    await db.entities.Game.update(game.id, { guesses, status, points_awarded: points });

    let profile = await findProfile(db, context.user.id);

    if (profile && solved) {
      const lengthField = game.length === 5 ? "five_wins" : game.length === 6 ? "six_wins" : "seven_wins";
      const streak = (profile.current_streak ?? 0) + 1;
      const patch = {
        total_points: (profile.total_points ?? 0) + points,
        games_won: (profile.games_won ?? 0) + 1,
        games_played: (profile.games_played ?? 0) + 1,
        current_streak: streak,
        best_streak: Math.max(profile.best_streak ?? 0, streak),
      };
      patch[lengthField] = (profile[lengthField] ?? 0) + 1;
      profile = await db.entities.Profile.update(profile.id, patch);
    } else if (profile && status === "lost") {
      profile = await db.entities.Profile.update(profile.id, {
        games_played: (profile.games_played ?? 0) + 1,
        current_streak: 0,
      });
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

    const db = context.getBase44().asServiceRole;
    const profile = await findProfile(db, context.user.id);
    if (!profile) throw new Error("Pick your nickname before you add a picture.");

    return db.entities.Profile.update(profile.id, { avatar_url: url });
  });

const SUGGESTIONS_INBOX = "esbercagandeniz@gmail.com";

export const submitSuggestion = createServerFn({ method: "POST" })
  .validator(
    z.object({
      message: z.string().min(5).max(1000),
      email: z.string().max(120).optional().default(""),
      kind: z.enum(["idea", "bug", "word", "other"]).optional().default("idea"),
    }),
  )
  .handler(async ({ context, data }) => {
    const db = context.getBase44().asServiceRole;
    const message = data.message.trim();
    const email = data.email.trim();
    if (message.length < 5) throw new Error("Add a few more words so we can act on it.");

    await db.entities.Suggestion.create({ message, email, kind: data.kind });

    // Saved first: if the heads-up email fails, the suggestion is still kept.
    try {
      await db.integrations.Core.SendEmail({
        to: SUGGESTIONS_INBOX,
        from_name: "Word Arena suggestions",
        subject: `Word Arena ${data.kind}: new suggestion`,
        body: `From: ${email || "anonymous player"}\nType: ${data.kind}\n\n${message}`,
      });
    } catch {
      /* the dashboard copy is the record */
    }

    return { ok: true };
  });
