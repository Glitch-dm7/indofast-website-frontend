import { PartnerPage, metadataFor, Heading, Badge } from "../PartnerPage";
import { Setup } from "../Setup";
import content from "./content.json";
export const metadata = metadataFor(content);
function Swapping() {
  return (
    <section className="swapping">
      <img alt="" src={content.baas} loading="lazy" />
      <h2>
        Battery <em>Swapping</em>
        <br />
        for Fleet Operators
      </h2>
      <p>{content.description}</p>
    </section>
  );
}
function Network() {
  return (
    <section>
      <Badge icon={content.icons[6]}>Trusted Partners</Badge>
      <Heading
        first="United in Motion: Our Network of"
        last="Trusted Partners"
      />
      <div className="logo-window">
        <ul data-motion="fleet-logos" data-ticker-direction="left">
          {content.logos.map((x, i) => (
            <li key={i}>
              <img
                src={x.image}
                alt={x.label || "Fleet partner"}
                loading="lazy"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
export default function Fleet() {
  return (
    <PartnerPage content={content} beforeBenefits={<Swapping />}>
      <Setup setup={content.setup} />
      <Network />
    </PartnerPage>
  );
}
