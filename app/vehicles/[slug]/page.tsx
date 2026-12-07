import { notFound } from "next/navigation";
import { getCatalog } from "../repository";
import { detailFor, detailUrl } from "../model";
import { Detail } from "../Detail";
type Props = { params: Promise<{ slug: string }> };
async function load({ params }: Props) {
  const data = detailFor(await getCatalog(), (await params).slug);
  if (!data) notFound();
  return data;
}
export async function generateStaticParams() {
  return (await getCatalog()).items.map(({ slug }) => ({ slug }));
}
export const dynamicParams = false;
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
