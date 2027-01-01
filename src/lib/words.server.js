import { WORDS } from "@/lib/words";

// Server-only: the answer pool never ships to the browser.
export function pickWord(length) {
  const pool = WORDS[length] ?? [];
  return pool[Math.floor(Math.random() * pool.length)];
}

const REAL_WORDS = {
  5: new Set(WORDS[5]),
  6: new Set(WORDS[6]),
  7: new Set(WORDS[7]),
};

// Only words from the pool count as guesses, so random letters never score.
export function isRealWord(word) {
  const set = REAL_WORDS[word.length];
  return Boolean(set && set.has(word));
}
