export function formatSummary(data: unknown, now: number) {
  if (!data || typeof data !== "object") throw new Error();
  const { minute, samples, passed, meanMs } = data as Record<
    string,
    number | null
  >;
  const age = Math.floor(now / 60000) - Number(minute);
  if (
    !Number.isInteger(minute) ||
    age < -1 ||
    age > 2 ||
    !samples ||
    !Number.isInteger(samples) ||
    samples < 1 ||
    samples > 60 ||
    passed === null ||
    !Number.isInteger(passed) ||
    passed < 0 ||
    passed > samples ||
    (passed === 0
      ? meanMs !== null
      : meanMs === null ||
        !Number.isInteger(meanMs) ||
        meanMs < 0 ||
        meanMs > 8050 ||
        meanMs % 50 !== 0)
  )
    throw new Error();
  return [
    ((100 * passed) / samples).toLocaleString("en", {
      maximumFractionDigits: 1,
    }) + "%",
    meanMs === null ? "—" : meanMs === 0 ? "<25 ms" : meanMs + " ms",
    String(samples),
  ];
}

// Older snapshots may have no history during a rolling release.
export function readHistory(data: unknown): (number | null)[] | null {
  if (!data || typeof data !== "object" || !("history" in data)) return null;
  const rates = data.history;
  if (
    !Array.isArray(rates) ||
    rates.length !== 12 ||
    !rates.every(
      (rate) =>
        rate === null || (Number.isInteger(rate) && rate >= 0 && rate <= 100),
    )
  )
    return null;
  return rates;
}
