import { SiteShell } from "../shared/SiteShell";
import { Badge, Heading } from "../partners/PartnerPage";
import "../contactus/contact.css";
import "./career.css";
import { CareerForm } from "./CareerForm";

const intro =
  "We’re building the future of mobility — faster, cleaner, and smarter. And we’re looking for bold thinkers, doers, and innovators to join us on the ride.";
export const metadata = {
  title: "Career | Indofast Energy",
  description: intro,
  alternates: { canonical: "https://indofastenergy.com/career" },
};
const media = "/media/career/";
const qualities = [
  ["think", "Bold Thinkers"],
  ["run", "Doers"],
  ["innovate", "Innovators"],
];
const cards = [
  ["growth", "Fast-paced growth"],
  ["ideas", "Ideas over hierarchy"],
  ["purpose", "Purpose-driven work"],
  ["culture", "Inclusive & collaborative culture"],
  ["impact", "Work that moves the country forward"],
];

function Workplace() {
  return (
    <section className="workplace">
      <Badge icon={media + "workplace.svg"}>Workplace</Badge>
      <Heading
        first="What makes Indofast Energy"
        last="more than just a workplace"
      />
      <ul className="workplace-grid">
        {cards.map(([id, title]) => (
          <li key={id} className={"workplace-" + id}>
            <h3>{title}</h3>
            <img src={media + id + ".webp"} loading="lazy" alt="" />
          </li>
        ))}
      </ul>
    </section>
  );
}
export default function Career() {
  return (
    <SiteShell page="career">
      <div className="partner-page career">
        <section className="career-hero">
          <picture>
            <source
              media="(max-width:809px)"
              srcSet={media + "hero-mobile.webp"}
            />
            <source
              media="(max-width:1199px)"
              srcSet={media + "hero-tablet.webp"}
            />
            <img
              src={media + "hero-desktop.webp"}
              fetchPriority="high"
              alt=""
            />
          </picture>
          <div>
            <Badge icon={media + "career.svg"}>Career</Badge>
            <h1>
              Careers that make an
              <br />
              <em>Impact.</em>
            </h1>
          </div>
        </section>
        <section className="career-intro" aria-label="Who we are looking for">
          <ul>
            {qualities.map(([id, label]) => (
              <li key={id}>
                <i>
                  <img src={media + id + ".svg"} alt="" />
                </i>
                {label}
              </li>
            ))}
          </ul>
          <p>{intro}</p>
        </section>
        <Workplace />
        <section className="career-contact contact-panel">
          <div>
            <Badge icon="/media/join/message.svg">Contact us</Badge>
            <h2>Get In Touch</h2>
            <div className="career-links">
              <a
                href="https://www.linkedin.com/company/indofastenergy/"
                target="_blank"
                rel="noreferrer"
              >
                <img src="/media/about/linkedin.svg" alt="" />
                Follow us on LinkedIn for Open positions
              </a>
              <p>
                <img src="/media/contact/mail.svg" alt="" />
                Write to us at{" "}
                <a href="mailto:careers@indofastenergy.com">
                  careers@indofastenergy.com
                </a>
              </p>
            </div>
          </div>
          <CareerForm />
        </section>
      </div>
    </SiteShell>
  );
}
