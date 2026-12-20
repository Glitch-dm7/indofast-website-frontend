export interface Category {
  id: string;
  label: string;
  image: string;
}
export interface Vehicle {
  slug: string;
  model: string;
  brand: string;
  category: string;
  rangeMinKm: number | null;
  rangeMaxKm: number | null;
  speedKph: number | null;
  cover: string | null;
  photos: VehiclePhoto[];
}
export interface VehiclePhoto {
  url: string;
  alt: string;
}
export interface VehicleReference {
  slug: string;
  name: string | null;
}
export interface VehicleDetail {
  vehicle: Vehicle;
  label: string;
  previous: VehicleReference | null;
  next: VehicleReference | null;
}
export interface CatalogData {
  categories: Category[];
  items: Vehicle[];
}
export const description =
  "From nimble 2-wheelers to hardworking 3-wheelers, we power a wide range of electric vehicles through seamless battery swapping and retrofit solutions.";
export const catalogUrl = (id?: string) =>
  "/vehicles" + (id ? "?category=" + encodeURIComponent(id) : "");
export const detailUrl = (slug: string) =>
  "/vehicles/" + encodeURIComponent(slug);
export function rangeValue(min: number | null, max: number | null): string | null {
  if (min === null && max === null) return null;
  if (min === null) return String(max);
  if (max === null || min === max) return String(min);
  return `${min}–${max}`;
}
