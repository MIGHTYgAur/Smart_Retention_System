export function getDecayRateFromDifficulty(difficulty) {
  const normalizedDifficulty = Number(difficulty)

  if (!Number.isFinite(normalizedDifficulty) || normalizedDifficulty <= 0) {
    return 0.05
  }

  return 0.05 * (2 ** (normalizedDifficulty - 1))
}
