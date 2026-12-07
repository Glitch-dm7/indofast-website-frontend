import { SiteShell } from "../shared/SiteShell";
import { JoinForm } from "./JoinForm";
import "./join.css";
export function JoinPage({ preview = false }: { preview?: boolean }) {
  return (
    <SiteShell page="join">
      <div className="join-layout">
        <section className="join-intro">
          <h1>Join Us</h1>
          <h2>Interested in becoming a Fleet Partner or Franchise Owner?</h2>
          <p>Fill in your details below to send us an enquiry.</p>
          <p>
            Our team will get in touch with you within a few days to guide you
            through the onboarding process and help you take the next step
            toward powering India’s electric mobility revolution.
          </p>
        </section>
        <JoinForm preview={preview} />
      </div>
    </SiteShell>
  );
}
