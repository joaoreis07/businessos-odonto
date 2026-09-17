export async function register() {
  if (process.env.NEXT_RUNTIME === "edge") return;

  const { assertEnvironment } = await import("./shared/lib/env");
  assertEnvironment();
}
