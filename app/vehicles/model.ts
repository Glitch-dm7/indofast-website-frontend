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
  rangeKm: number | null;
  speedKph: number | null;
  cover: string;
  photos: string[];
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
export function detailFor(data: CatalogData, slug: string) {
  const index = data.items.findIndex((x) => x.slug === slug);
  if (index < 0) return null;
  const vehicle = data.items[index],
    length = data.items.length;
  return {
    vehicle,
    label:
      data.categories.find((x) => x.id === vehicle.category)?.label ??
      vehicle.category,
    previous:
      length > 1 ? data.items[(index + length - 1) % length] : undefined,
    next: length > 1 ? data.items[(index + 1) % length] : undefined,
  };
}
