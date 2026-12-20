import { PartnerPage, metadataFor, Heading, Badge } from "../PartnerPage";
import { Setup } from "../Setup";
import { Calculator } from "./Calculator";
import { Counter } from "./Counter";
import content from "./content.json";
import "./franchise.css";

export const metadata = metadataFor(content);
const stats = [
  [140, "+", "Total Franchises"],
  [250, "+", "Plans to open (FY25)"],
  [12, "", "Cities"],
  [16, "+", "Targeted Cities (FY25)"],
] as const;
function Impact() {
  return (
    <section className="growth">
      <Badge icon={content.icons[3]}>Our Growth</Badge>
      <Heading first="Our Impact" last="In Real Life" />
      <img
        className="growth-art"
        src="/media/partners/franchise-impact.svg"
        alt=""
      />
      <ul className="impact">
        {stats.map(([value, suffix, label], index) => (
          <li key={label}>
            <h2>
              <em>
                <Counter value={value} />
                {suffix}
              </em>
            </h2>
            <span>
              <img
                src={
                  index < 2
                    ? content.icons[4]
                    : "/media/partners/franchise-city.svg"
                }
                alt=""
              />
              {label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
export default function Franchise() {
  return (
    <PartnerPage content={content}>
      <Setup progress setup={content.setup} />
      <section className="investment">
        <Badge icon={content.icons[3]}>Investment</Badge>
        <Heading first="Investment" last="Calculator" />
        <Calculator />
      </section>
      <Impact />
    </PartnerPage>
  );
}
