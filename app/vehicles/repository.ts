import fixtures from "./fixtures.json";
import type { CatalogData } from "./model";
// API boundary. Map the response to CatalogData here when the endpoint is available.
export async function getCatalog(): Promise<CatalogData> {
  return fixtures;
}
