import { Badge } from "./PartnerPage";
import type model from "./fleet/content.json";
export function Setup({
  setup,
  action,
  posters,
  progress = Boolean(posters),
}: {
  setup: typeof model.setup;
  action?: React.ReactNode;
  progress?: boolean;
  posters?: string[];
}) {
  return (
    <section className="setup">
      <Badge icon={setup.icons[0]}>{setup.label}</Badge>
      <div className="story-head">
        <div>
          <h2 data-motion="heading-spring">How it works</h2>
        </div>
        {action ?? <aside>{setup.summary}</aside>}
      </div>
      <ol>
        {setup.steps.map((s, i) => (
          <li key={s.title}>
            {progress && i < setup.steps.length - 1 && (
              <span className="step-line" aria-hidden="true">
                <i data-motion="step-progress" />
              </span>
            )}
            <img
              className="step-icon"
              src={setup.icons[i + 1] ?? setup.icons[0]}
              alt=""
            />
            <h3>{s.title}</h3>
            <video
              data-motion="setup-video"
              muted
              loop
              playsInline
              preload="metadata"
              src={s.video}
              poster={posters?.[i]}
              aria-label={s.title}
            />
            <aside>
              <b>Step {i + 1}</b>
              <p>{s.body}</p>
            </aside>
          </li>
        ))}
      </ol>
    </section>
  );
}
