export type GlobalFinancePeriod = { from: Date; to: Date };

export type GlobalFinancePeriodPreset = "MONTH" | "30" | "90" | "180";

export function resolveGlobalFinancePeriod(
  preset: GlobalFinancePeriodPreset,
  now = new Date(),
): GlobalFinancePeriod {
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  if (preset === "MONTH") {
    const from = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const to = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return { from, to };
  }

  const days = preset === "30" ? 30 : preset === "90" ? 90 : 180;
  const from = new Date(now);
  from.setDate(from.getDate() - (days - 1));
  from.setHours(0, 0, 0, 0);
  return { from, to: end };
}

export function bucketKeyForDate(date: Date, mode: "day" | "month"): string {
  if (mode === "month") {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  }
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
