import "server-only";
import { API_ROUTES } from "../constants/apiRoutes";
import { parseLeadership, type LeadershipGroups } from "../../app/about/leaders";

/** Optional About content: never replace unavailable CMS data with static people. */
export async function getLeadership(): Promise<LeadershipGroups | null> {
  try {
    const value = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
    if (!value || !/^https?:\/\/[^/?#]+\/?$/i.test(value) || /[\s\\]/u.test(value)) return null;
    const origin = new URL(value);
    if (!["http:", "https:"].includes(origin.protocol) || origin.pathname !== "/" ||
      origin.search || origin.hash || origin.username || origin.password || value.includes("@")) return null;

    const response = await fetch(new URL(API_ROUTES.ABOUT_US.GET_LEADERSHIP, origin), {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8_000),
      redirect: "error",
    });
    if (response.status !== 200) return null;
    return parseLeadership(await response.json());
  } catch {
    return null;
  }
}
