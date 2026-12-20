import "server-only";
import { cache } from "react";
import { API_ROUTES } from "../../lib/constants/apiRoutes";
import type { CatalogData, VehicleDetail } from "./model";
import { categories } from "./categories";
import { mapDetail, mapVehicle, parseCatalog, parseDetail } from "./api";

function backendOrigin(): string {
  const value = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!value) throw new Error("Set NEXT_PUBLIC_API_BASE_URL to the Django backend origin.");
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol) || url.pathname !== "/" || url.search || url.hash || url.username || url.password) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL must be an HTTP(S) origin without a path or credentials.");
  }
  return url.origin;
}

async function request(path: string): Promise<Response> {
  const url = backendOrigin() + path;
  try {
    return await fetch(url, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
      redirect: "error",
    });
  } catch (cause) {
    throw new Error("Unable to reach the vehicles API. Please try again.", { cause });
  }
}

async function body(response: Response): Promise<unknown> {
  if (!response.ok) throw new Error(`Vehicles API request failed (HTTP ${response.status}).`);
  try {
    return await response.json();
  } catch (cause) {
    throw new Error("The vehicles API did not return valid JSON.", { cause });
  }
}

export async function getCatalog(): Promise<CatalogData> {
  const data = parseCatalog(await body(await request(API_ROUTES.VEHICLES.GET_VEHICLES)));
  return { categories, items: data.items.map(mapVehicle) };
}

// Request-scoped: metadata and rendering share a load, never a cross-request cache.
export const getVehicle = cache(async (slug: string): Promise<VehicleDetail | null> => {
  const response = await request(API_ROUTES.VEHICLES.GET_VEHICLE(slug));
  if (response.status === 404) return null;
  const data = parseDetail(await body(response));
  if (data.slug !== slug) throw new Error("The vehicles API returned a different vehicle.");
  return mapDetail(data);
});
