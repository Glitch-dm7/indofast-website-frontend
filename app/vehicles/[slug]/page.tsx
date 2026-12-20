import { notFound } from "next/navigation";
import { getVehicle } from "../repository";
import { detailUrl } from "../model";
import { Detail } from "../Detail";
type Props = { params: Promise<{ slug: string }> };
async function load({ params }: Props) {
  const data = await getVehicle((await params).slug);
  if (!data) notFound();
  return data;
}
export const dynamic = "force-dynamic";
export async function generateMetadata(props: Props) {
  const { vehicle: v, label } = await load(props);
  return {
    title: v.model + " | Indofast Energy",
    description: v.brand + " " + v.model + " " + label + " vehicle details.",
    alternates: { canonical: "https://indofastenergy.com" + detailUrl(v.slug) },
    robots: { index: false },
  };
}
export default async function Page(props: Props) {
  return <Detail {...await load(props)} />;
}
