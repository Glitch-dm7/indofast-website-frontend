import { getDocument, EffectiveDate } from "./catalog";
import groups from "./groups.json";

export const metadata = {
  title: "Legal Documents | Indofast Energy",
  description:
    "Read Indofast Energy’s privacy policies, terms and conditions, quality policy, and frequently asked questions.",
  alternates: { canonical: "https://indofastenergy.com/legal" },
};

export default function LegalDirectory() {
  return (
    <div className="legal-directory">
      <header className="legal-hero">
        <span>
          <img src="/media/legal/shield.svg" alt="" />
          Documents
        </span>
        <h1>Legal Documents</h1>
      </header>
      {groups.map((group) => (
        <section
          key={group.id}
          id={group.id}
          aria-labelledby={group.id + "-heading"}
        >
          <h2 id={group.id + "-heading"}>{group.title}</h2>
          <div className="legal-grid">
            {group.slugs.map((slug) => {
              const doc = getDocument(slug);
              return (
                <a className="legal-card" key={slug} href={"/legal/" + slug}>
                  <div>
                    <h3>{doc.category}</h3>
                    <EffectiveDate doc={doc} />
                  </div>
                  <img src="/media/legal/open.svg" alt="" />
                </a>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
