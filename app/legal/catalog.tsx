import { notFound } from "next/navigation";
import documents from "./documents.json";

export function getDocument(slug: string) {
  return documents.find((doc) => doc.slug === slug) ?? notFound();
}

export function EffectiveDate({ doc }: { doc: (typeof documents)[number] }) {
  return (
    <div className="legal-effective">
      <span>Effective Date</span>
      <span>{doc.date}</span>
      <span>{doc.version}</span>
    </div>
  );
}
