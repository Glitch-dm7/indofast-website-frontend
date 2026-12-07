import { PartnerPage, metadataFor, Heading, Badge } from "../PartnerPage";
import { Setup } from "../Setup";
import { Calculator } from "./Calculator";
import { Counter } from "./Counter";
import content from "./content.json";
export const metadata = metadataFor(content);
const stats = [
  [140, "+", "Total Franchises"],
  [250, "+", "Plans to open (FY25)"],
  [12, "", "Cities"],
  [16, "+", "Targeted Cities (FY25)"],
] as const;
function Impact() {
  return (
    <section>
      <Badge icon={content.icons[5]}>Our Growth</Badge>
      <Heading first="Our Impact" last="In Real Life" />
      <ul className="impact">
        {stats.map(([value, suffix, label]) => (
          <li key={label}>
            <h2>
              <em>
                <Counter value={value} />
                {suffix}
              </em>
            </h2>
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
export default function Franchise() {
  return (
    <PartnerPage content={content}>
      <Setup setup={content.setup} />
      <section>
        <Badge icon={content.icons[5]}>Investment</Badge>
        <Heading first="Investment" last="Calculator" />
        <Calculator />
      </section>
      <Impact />
    </PartnerPage>
  );
}
