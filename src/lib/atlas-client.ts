export async function syncToAtlas(
  action: string,
  payload: Record<string, unknown>
): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    await fetch("/api/store/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, payload }),
    });
  } catch {
    // Keep local state resilient if offline
  }
}
