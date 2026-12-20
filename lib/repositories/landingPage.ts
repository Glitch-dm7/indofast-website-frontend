import "server-only";
import { API_ROUTES } from "../constants/apiRoutes";
import type { LandingPageStats } from "../types/index";

export function parseLandingPageStats(value: unknown): LandingPageStats {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Invalid landing-page statistics.");
  }
  const data = value as Record<string, unknown>;
  function displayValue(key: keyof LandingPageStats): string {
    const text = data[key];
    if (typeof text !== "string" || !text.trim() || text.length > 32) {
      throw new Error("Invalid landing-page statistics.");
    }
    return text;
  }
  return {
    total_swaps: displayValue("total_swaps"),
    vehicles_onboarded: displayValue("vehicles_onboarded"),
    km_travelled: displayValue("km_travelled"),
    swapping_stations: displayValue("swapping_stations"),
    co2_saved_metric_tons: displayValue("co2_saved_metric_tons"),
  };
}

/** Optional homepage content: failures affect milestones, never the whole page. */
export async function getLandingPageStats(): Promise<LandingPageStats | null> {
  try {
    const value = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
    if (!value) return null;
    const origin = new URL(value);
    if (!["http:", "https:"].includes(origin.protocol) || origin.pathname !== "/" ||
      origin.search || origin.hash || origin.username || origin.password) return null;

    const response = await fetch(new URL(API_ROUTES.LANDING_PAGE.GET_STATS, origin), {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
      redirect: "error",
    });
    if (response.status !== 200) return null;
    return parseLandingPageStats(await response.json());
  } catch {
    return null;
  }
}
