import { Suspense } from "react";
import { getLeadership } from "../../../lib/repositories/leadership";
import type { LeadershipGroups } from "../leaders";
import { LeaderCard } from "../LeaderCard";

const layouts = [
  {
    key: "board_of_directors",
    heading: "Board of Directors",
    section: "about-leadership-board-of-directors",
    text: "about-leadership-text",
    grid: "board-grid",
    placeholders: 4,
  },
  {
    key: "key_portfolios",
    heading: "Key Portfolios",
    section: "about-leadership-management-team",
    text: "about-leadership-text-2",
    grid: "portfolios-grid",
    placeholders: 3,
  },
  {
    key: "heads_of_departments",
    heading: "Head of Departments",
    section: "about-leadership-strategic-leadership",
    text: "about-leadership-text-3",
    grid: "departments-grid",
    placeholders: 9,
  },
] as const;

export function LeadershipProfiles({
  groups,
  loading = false,
}: {
  groups?: LeadershipGroups | null;
  loading?: boolean;
}) {
  const empty = groups && layouts.every(({ key }) => groups[key].length === 0);
  return (
    <div
      className="about-leadership-layout-4"
      role="region"
      aria-label="Leadership profiles"
      aria-busy={loading}
    >
      {loading ? (
        <p role="status" className="about-leadership-loading-label">
          Loading leadership profiles…
        </p>
      ) : !groups || empty ? (
        <p role="status" className="about-leadership-status">
          {empty
            ? "Leadership information will be available soon."
            : "Leadership information is temporarily unavailable. Please try again later."}
        </p>
      ) : null}
      {layouts.map(({ key, heading, section, text, grid, placeholders }) => {
        const people = groups?.[key] ?? [];
        if (!loading && people.length === 0) return null;
        return (
          <div key={key} className={section}>
            <div
              className={text + " about-hero-appearance-7"}
              data-framer-component-type="RichTextContainer"
            >
              <h4 className="framer-text framer-styles-preset-2zrss6 about-hero-appearance-8">
                <span
                  className="framer-text about-companystory-appearance"
                  data-text-fill="true"
                >
                  {heading}
                </span>
              </h4>
            </div>
            <div className={grid}>
              {/* Loading reserves the layout without inventing profile content. */}
              {loading
                ? Array.from({ length: placeholders }, (_, index) => (
                    <article
                      key={index}
                      className="about-leadership-placeholder"
                      aria-hidden="true"
                    />
                  ))
                : people.map((leader) => (
                    <LeaderCard key={leader.id} leader={leader} />
                  ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export async function LeadershipContent() {
  return <LeadershipProfiles groups={await getLeadership()} />;
}

export function Leadership() {
  return (
    <section className="about-leadership">
      <div className="about-leadership-content">
        <div className="about-leadership-layout">
          <div className="ssr-variant">
            <div className="about-leadership-layout-2">
              <div
                className="framer-5VfTq framer-TPJDz framer-32vmf8 about-hero-variant-1 about-hero-appearance-3"
                data-border="true"
              >
                <div className="framer-FmHh3 framer-1anhsx about-hero-appearance-4"></div>
                <div
                  className="framer-17t5x6v about-hero-appearance-5"
                  data-framer-component-type="RichTextContainer"
                >
                  <p className="framer-text framer-styles-preset-1eh4kgx about-hero-appearance-6">
                    {"Our Team"}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="ssr-variant hidden-4a0d14">
            <div className="about-leadership-layout-3">
              <div
                data-motion="heading-spring"
                className="framer-VZ2TN framer-ncBWv framer-qO9G9 framer-17vg96d about-values-desktop"
              >
                <div
                  className="framer-z9921 about-values-appearance"
                  data-framer-component-type="RichTextContainer"
                >
                  <h3 className="framer-text framer-styles-preset-10iziu9 about-values-appearance-2">
                    {"Meet the Leaders"}
                  </h3>
                </div>
              </div>
            </div>
          </div>
          <div className="ssr-variant hidden-1u67cf7 hidden-1ogxr3j">
            <div className="about-leadership-layout-3">
              <div
                data-motion="heading-spring"
                className="framer-VZ2TN framer-ncBWv framer-qO9G9 framer-17vg96d framer-v-1nm6lmy about-values-appearance-3"
              >
                <div
                  className="framer-z9921 about-values-appearance-4"
                  data-framer-component-type="RichTextContainer"
                >
                  <h4 className="framer-text framer-styles-preset-2zrss6 about-values-appearance-5">
                    {"Meet the Leaders"}
                  </h4>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Suspense fallback={<LeadershipProfiles loading />}>
          <LeadershipContent />
        </Suspense>
      </div>
    </section>
  );
}
