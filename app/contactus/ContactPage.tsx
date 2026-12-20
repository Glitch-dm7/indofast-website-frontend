import { SiteShell } from "../shared/SiteShell";
import { ContactForm } from "./ContactForm";
import "./contact.css";
const email = "info@indofastenergy.com";
const finder = "https://chipper-strudel-0af8ee.netlify.app/";
const offices = [
  {
    city: "Bengaluru",
    lines: [
      "1st Floor, Workhub by Novel Office, Doddanakundi Industrial Area,",
      "Graphite India Main Rd, Whitefield,",
      "KEB Colony, Mahadevapura, Bengaluru,",
      "Karnataka 560048",
    ],
  },
  {
    city: "Gurgaon",
    lines: [
      "3rd floor, Vi-John Tower, 393,",
      "Udyog Vihar Phase 3 Rd, Phase II, Udyog Vihar, Sector 20, Gurgaon,",
      "Haryana 122016",
    ],
  },
];
function Row({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <div className="support-row">
      <img alt="" src={icon} />
      <div>{children}</div>
    </div>
  );
}
function Support() {
  return (
    <section className="support">
      <h1>Let’s Connect</h1>
      <Row icon="/media/contact/call.svg">
        <a href="tel:+918065642757">Call Support: 080-65642757</a>
      </Row>
      <Row icon="/media/contact/whatsapp.png">
        <a href="https://wa.me/9118003095090">
          WhatsApp Support: 1800 309 5090
        </a>
      </Row>
      <Row icon="/media/contact/mail.svg">
        Write to us at <a href={"mailto:" + email}>{email}</a>
      </Row>
      <Row icon="/media/contact/pin.svg">
        {offices.map((x) => (
          <address key={x.city}>
            {x.city}
            <p>
              {x.lines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
          </address>
        ))}
      </Row>
    </section>
  );
}
function Finder() {
  return (
    <section className="contact-panel finder" aria-label="Swap-point finder">
      <iframe
        src={finder}
        title="Find a swap point"
        loading="lazy"
        allow="geolocation"
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
      />
      <a
        href={finder}
        target="_blank"
        rel="noreferrer"
        aria-label="Open swap-point finder in a new tab"
      >
        ↗
      </a>
    </section>
  );
}
export function ContactPage({ preview = false }: { preview?: boolean }) {
  return (
    <SiteShell page="contact">
      <div className="contact-ui">
        <div className="contact-panel connect">
          <Support />
          <ContactForm preview={preview} />
        </div>
        <Finder />
      </div>
    </SiteShell>
  );
}
