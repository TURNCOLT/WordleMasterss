export const MAX_GUESSES = 6;
export const LENGTHS = [5, 6, 7];
export const POINTS = { 5: 10, 6: 20, 7: 30 };

export function pointsFor(length) {
  return POINTS[length] ?? 0;
}

export const TITLES = { 1: "Wordle Legend", 2: "Wordle Master", 3: "Wordle Monster" };

export function titleFor(rank) {
  return TITLES[rank] ?? null;
}

export function winRate(profile) {
  const played = profile?.games_played ?? 0;
  if (!played) return 0;
  return Math.round(((profile?.games_won ?? 0) / played) * 100);
}

// Wordle scoring with correct handling of repeated letters.
export function scoreGuess(guess, answer) {
  const letters = guess.toLowerCase().split("");
  const target = answer.toLowerCase().split("");
  const marks = letters.map(() => "absent");
  const remaining = {};

  letters.forEach((letter, i) => {
    if (letter === target[i]) marks[i] = "correct";
    else remaining[target[i]] = (remaining[target[i]] ?? 0) + 1;
  });

  letters.forEach((letter, i) => {
    if (marks[i] === "correct") return;
    if (remaining[letter] > 0) {
      marks[i] = "present";
      remaining[letter] -= 1;
    }
  });

  return marks;
}

export function keyStates(guesses) {
  const rank = { absent: 1, present: 2, correct: 3 };
  const states = {};
  guesses.forEach(({ word, marks }) => {
    word.split("").forEach((letter, i) => {
      const current = states[letter];
      if (!current || rank[marks[i]] > rank[current]) states[letter] = marks[i];
    });
  });
  return states;
}
