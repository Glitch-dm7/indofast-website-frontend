import { Gallery } from "./Gallery";
import { catalogUrl, detailUrl, detailFor } from "./model";
function Metric({
  title,
  value,
  unit,
  icon,
}: {
  title: string;
  value: number | null;
  unit: string;
  icon: string;
}) {
  return (
    <div>
      <dt>
        {title}
        <i aria-hidden="true">
          <img src={icon} alt="" width="20" height="20" />
        </i>
      </dt>
      <dd>
        {value ?? "—"} {value !== null && <small>{unit}</small>}
      </dd>
    </div>
  );
}
export function Detail({
  vehicle: v,
  label,
  previous,
  next,
}: NonNullable<ReturnType<typeof detailFor>>) {
  return (
    <article className="vehicle-ui vehicle-detail">
      <div className="detail-back">
        <a href={catalogUrl(v.category)} aria-label="Back to vehicles">
          ←
        </a>
        <span>Vehicle Details</span>
      </div>
      <div className="vehicle-columns">
        <section>
          <h1>{v.model}</h1>
          <p>{v.brand}</p>
          <span className="vehicle-type">{label}</span>
          <dl>
            <Metric
              title="Vehicle Range"
              value={v.rangeKm}
              unit="Kms"
              icon="/media/vehicles/range.svg"
            />
            <Metric
              title="Top Speed"
              value={v.speedKph}
              unit="Km/hr"
              icon="/media/vehicles/speed.svg"
            />
          </dl>
        </section>
        <Gallery vehicle={v} />
        <nav aria-label="Adjacent vehicles">
          {previous && (
            <a
              aria-label={"Previous vehicle, " + previous.model}
              href={detailUrl(previous.slug)}
            >
              ‹
            </a>
          )}
          {next && (
            <a
              aria-label={"Next vehicle, " + next.model}
              href={detailUrl(next.slug)}
            >
              ›
            </a>
          )}
        </nav>
      </div>
    </article>
  );
}
