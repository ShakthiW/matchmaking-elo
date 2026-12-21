// Rough rating change for a ranked singles match, before it's played.
// Mirrors the API's Elo: one shared K by experience (40 both new, 32 one new,
// 24 both established). The scoreline then nudges it by up to ±20%.
export function estimateStakes(
  myRating: number,
  myMatches: number,
  theirRating: number,
  theirMatches: number
): { win: number; lose: number } {
  const provisional = (n: number) => n < 10;
  const k =
    provisional(myMatches) && provisional(theirMatches)
      ? 40
      : provisional(myMatches) || provisional(theirMatches)
        ? 32
        : 24;
  const expected = 1 / (1 + Math.pow(10, (theirRating - myRating) / 400));
  return {
    win: Math.max(1, Math.round(k * (1 - expected))),
    lose: Math.max(1, Math.round(k * expected)),
  };
}
