import { getCatalog } from "./repository";
import { Catalog } from "./Catalog";
import { description } from "./model";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Vehicles Powered by Us | Indofast Energy",
  description,
  alternates: { canonical: "https://indofastenergy.com/vehicles" },
  robots: { index: false },
};
export default async function Page() {
  return <Catalog data={await getCatalog()} />;
}
