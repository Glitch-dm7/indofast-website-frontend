import type { Vehicle, VehicleDetail, VehicleReference } from "./model";
import { categories } from "./categories";

export type VehicleCategory = "e-bike" | "e-auto" | "e-loader" | "e-rickshaw" | "retrofit";
export interface ApiVehicleImage {
  url: string;
  alt_text: string;
  is_cover: boolean;
}
export interface ApiVehicle {
  slug: string;
  name: string | null;
  brand: string;
  category: VehicleCategory;
  range_min_km: number | null;
  range_max_km: number | null;
  top_speed_kph: number | null;
  cover_url: string | null;
  images: ApiVehicleImage[];
}
export interface ApiVehicleCatalog {
  items: ApiVehicle[];
}
export interface ApiVehicleDetail extends ApiVehicle {
  previous: VehicleReference | null;
  next: VehicleReference | null;
}

function invalid(): never {
  throw new Error("The vehicles API returned an invalid response.");
}
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) invalid();
  return value as Record<string, unknown>;
}
function text(value: unknown): string {
  if (typeof value !== "string") invalid();
  return value;
}
function nullableText(value: unknown): string | null {
  return value === null ? null : text(value);
}
function slug(value: unknown): string {
  const result = text(value);
  if (!/^[a-zA-Z0-9_-]+$/.test(result)) invalid();
  return result;
}
function metric(value: unknown): number | null {
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) invalid();
  return value;
}
function imageUrl(value: unknown): string {
  const result = text(value);
  try {
    const url = new URL(result);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) invalid();
  } catch {
    invalid();
  }
  // Preserve the backend's browser-facing URL, including its media host.
  return result;
}
function parseVehicle(value: unknown): ApiVehicle {
  const data = record(value);
  if (!categories.some((category) => category.id === data.category)) invalid();
  if (!Array.isArray(data.images)) invalid();
  const min = metric(data.range_min_km), max = metric(data.range_max_km);
  if (min !== null && max !== null && min > max) invalid();
  return {
    slug: slug(data.slug),
    name: nullableText(data.name),
    brand: text(data.brand),
    category: data.category as VehicleCategory,
    range_min_km: min,
    range_max_km: max,
    top_speed_kph: metric(data.top_speed_kph),
    cover_url: data.cover_url === null ? null : imageUrl(data.cover_url),
    images: data.images.map((value) => {
      const image = record(value);
      if (typeof image.is_cover !== "boolean") invalid();
      return { url: imageUrl(image.url), alt_text: text(image.alt_text), is_cover: image.is_cover };
    }),
  };
}
function parseReference(value: unknown): VehicleReference | null {
  if (value === null) return null;
  const data = record(value);
  return { slug: slug(data.slug), name: nullableText(data.name) };
}
export function parseCatalog(value: unknown): ApiVehicleCatalog {
  const data = record(value);
  if (!Array.isArray(data.items)) invalid();
  const items = data.items.map(parseVehicle);
  if (new Set(items.map((item) => item.slug)).size !== items.length) invalid();
  return { items };
}
export function parseDetail(value: unknown): ApiVehicleDetail {
  const data = record(value);
  return { ...parseVehicle(data), previous: parseReference(data.previous), next: parseReference(data.next) };
}
export function mapVehicle(data: ApiVehicle): Vehicle {
  const model = data.name?.trim() || "Model not specified";
  return {
    slug: data.slug,
    model,
    brand: data.brand,
    category: data.category,
    rangeMinKm: data.range_min_km,
    rangeMaxKm: data.range_max_km,
    speedKph: data.top_speed_kph,
    cover: data.cover_url,
    photos: data.images.map((image, index) => ({
      url: image.url,
      alt: image.alt_text.trim() || `${model}, view ${index + 1} of ${data.images.length}`,
    })),
  };
}
export function mapDetail(data: ApiVehicleDetail): VehicleDetail {
  return {
    vehicle: mapVehicle(data),
    label: categories.find((category) => category.id === data.category)!.label,
    previous: data.previous,
    next: data.next,
  };
}
