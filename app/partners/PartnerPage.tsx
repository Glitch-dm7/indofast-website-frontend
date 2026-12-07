import { SiteShell } from "../shared/SiteShell";
import { PartnerCarousel } from "./PartnerCarousel";
import type model from "./individuals/content.json";
import "./partners.css";
type Props = {
  content: Omit<typeof model, "photos" | "faces" | "summary"> & {
    faces?: string;
    summary?: string;
  };
};
const base = "https://indofastenergy.com";
export function metadataFor(content: Props["content"]) {
  return {
    title: content.name + " | Indofast Energy",
    description: content.intro,
    alternates: { canonical: base + "/partners/" + content.name.toLowerCase() },
  };
}
export function Badge({ icon, children }: { icon: string; children: string }) {
  return (
    <span className="badge">
      <img src={icon} alt="" />
      {children}
    </span>
  );
}
function Art({
  desktop,
  mobile,
  hero = false,
}: {
  desktop: string;
  mobile: string;
  hero?: boolean;
}) {
  return (
    <picture>
      <source media="(max-width: 809px)" srcSet={mobile} />
      <img
        src={desktop}
        alt=""
        loading={hero ? "eager" : "lazy"}
        fetchPriority={hero ? "high" : "auto"}
      />
    </picture>
  );
}
function Hero({ content }: Props) {
  return (
    <section className="partner-hero">
      <Art hero desktop={content.hero} mobile={content.mobile} />
      <nav aria-label="Partner types">
        {["Individuals", "Fleet", "Franchise"].map((name, i) => (
          <a
            key={name}
            aria-current={name === content.name ? "page" : undefined}
            href={"/partners/" + name.toLowerCase()}
          >
            {name}
          </a>
        ))}
      </nav>
      <div>
        <Badge icon={content.icons[4]}>{content.name}</Badge>
        <h1>{content.title}</h1>
      </div>
    </section>
  );
}
type Sections = { content: Omit<Props["content"], "hero" | "mobile"> };
export function Intro({
  content,
  href = "/join",
}: Sections & { href?: string }) {
  return (
    <section className="partner-intro">
      <ul>
        {content.features.map((text, i) => (
          <li key={text}>
            <i>
              <img alt="" src={content.icons[i]} />
            </i>
            {text}
          </li>
        ))}
      </ul>
      <div>
        {content.intro}
        <a href={href}>Join Us</a>
      </div>
    </section>
  );
}
export function Heading({ first, last }: { first: string; last: string }) {
  return (
    <div>
      <h2 data-motion="heading-spring">
        {first}
        <br />
        <em>{last}</em>
      </h2>
    </div>
  );
}
export function Benefits({
  content,
  dots = false,
}: Sections & { dots?: boolean }) {
  return (
    <section>
      <Badge icon={content.icons[5]}>Benefits</Badge>
      <Heading
        first={content.benefitHeading[0]}
        last={content.benefitHeading[1]}
      />
      <PartnerCarousel
        kind="benefits"
        dots={dots}
        label="benefit"
        slides={content.benefits.map((x) => (
          <article key={x.title}>
            <Art desktop={x.art} mobile={x.mobile} />
            <div>
              <h3>{x.title}</h3>
              <p>{x.body}</p>
            </div>
          </article>
        ))}
      />
    </section>
  );
}
export function Stories({ content }: Sections) {
  return (
    <section>
      <Badge icon={content.icons[6]}>{content.storyLabel}</Badge>
      <div className="story-head">
        <Heading
          first={content.storyHeading[0]}
          last={content.storyHeading[1]}
        />
        {content.faces && (
          <aside>
            <div>
              <img src={content.faces} width="157" height="44" alt="" />
              10,000+
            </div>
            {content.summary}
          </aside>
        )}
      </div>
      <div className="story-window">
        <ul data-motion="rider-quotes" data-ticker-direction="left">
          {content.stories.map((x) => (
            <li key={x.name + x.quote}>
              <p>{x.quote}</p>
              <img className="decoration" src={x.art} alt="" />
              <div>
                <img src={x.portrait} width="44" height="44" alt="" />
                <span>
                  {x.name}
                  <small>{x.role}</small>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
export function PartnerPage({
  content,
  children,
  beforeBenefits,
}: Props & { children: React.ReactNode; beforeBenefits?: React.ReactNode }) {
  return (
    <SiteShell page="partners">
      <div className="partner-page" data-partner={content.name}>
        <Hero content={content} />
        <Intro content={content} />
        {beforeBenefits}
        <Benefits content={content} />
        {children}
        <Stories content={content} />
      </div>
    </SiteShell>
  );
}
