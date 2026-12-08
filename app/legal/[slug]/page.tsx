import documents from "../documents.json";
import { EffectiveDate, getDocument } from "../catalog";

export const dynamicParams = false;
export function generateStaticParams() {
  return documents.map(({ slug }) => ({ slug }));
}

type DocumentPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: DocumentPageProps) {
  const doc = getDocument((await params).slug);
  return {
    title: doc.category + " | " + doc.title + " | Indofast Energy",
    description:
      doc.category + " — " + doc.title + ", effective " + doc.date + ".",
    alternates: { canonical: "https://indofastenergy.com/legal/" + doc.slug },
  };
}

export default async function DocumentPage({ params }: DocumentPageProps) {
  const doc = getDocument((await params).slug);
  const { default: Body } = await import(`../documents/${doc.slug}.tsx`);
  return (
    <article className="legal-document">
      <header>
        <a
          className="legal-back"
          href="/legal"
          aria-label="Back to legal documents"
        >
          <img src="/media/legal/back.svg" alt="" />
        </a>
        <h1>{doc.category}</h1>
        <h2>{doc.title}</h2>
        <EffectiveDate doc={doc} />
      </header>
      <div className="legal-copy">
        <Body />
      </div>
      <nav aria-label="Adjacent legal documents">
        {doc.previous && (
          <a rel="prev" href={doc.previous.href}>
            {doc.previous.label}
          </a>
        )}
        {doc.next && (
          <a rel="next" href={doc.next.href}>
            {doc.next.label}
          </a>
        )}
      </nav>
    </article>
  );
}
