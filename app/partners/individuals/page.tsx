import { PartnerPage, metadataFor } from "../PartnerPage";
import { PartnerCarousel } from "../PartnerCarousel";
import content from "./content.json";
export const metadata = metadataFor(content);
function Gallery() {
  return (
    <section className="rider-gallery">
      <h2>Silent Rides, Loud Smiles.</h2>
      <PartnerCarousel
        kind="gallery"
        label="rider photo"
        slides={content.photos.map((src, i) => (
          <img
            key={src}
            loading="lazy"
            src={src}
            alt={"Indofast rider " + (i + 1)}
          />
        ))}
      />
    </section>
  );
}
export default function Individuals() {
  return (
    <PartnerPage content={content}>
      <Gallery />
    </PartnerPage>
  );
}
