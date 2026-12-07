import { groups } from "../leaders";
import { LeaderCard } from "../LeaderCard";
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
        <div className="about-leadership-layout-4">
          <div className="about-leadership-board-of-directors">
            <div
              className="about-leadership-text about-hero-appearance-7"
              data-framer-component-type="RichTextContainer"
            >
              <h4 className="framer-text framer-styles-preset-2zrss6 about-hero-appearance-8">
                <span
                  className="framer-text about-companystory-appearance"
                  data-text-fill="true"
                >
                  {"Board of Directors"}
                </span>
              </h4>
            </div>
            <div className="board-grid">
              {groups.board.map((leader) => (
                <LeaderCard key={leader.name} leader={leader} />
              ))}
            </div>
          </div>
          <div className="about-leadership-management-team">
            <div
              className="about-leadership-text-2 about-hero-appearance-7"
              data-framer-component-type="RichTextContainer"
            >
              <h4 className="framer-text framer-styles-preset-2zrss6 about-hero-appearance-8">
                <span
                  className="framer-text about-companystory-appearance"
                  data-text-fill="true"
                >
                  {"Key Portfolios"}
                </span>
              </h4>
            </div>
            <div className="portfolios-grid">
              {groups.portfolios.map((leader) => (
                <LeaderCard key={leader.name} leader={leader} />
              ))}
            </div>
          </div>
          <div className="about-leadership-strategic-leadership">
            <div
              className="about-leadership-text-3 about-hero-appearance-7"
              data-framer-component-type="RichTextContainer"
            >
              <h4 className="framer-text framer-styles-preset-2zrss6 about-hero-appearance-8">
                <span
                  className="framer-text about-companystory-appearance"
                  data-text-fill="true"
                >
                  {"Head of Departments"}
                </span>
              </h4>
            </div>
            <div className="departments-grid">
              {groups.departments.map((leader) => (
                <LeaderCard key={leader.name} leader={leader} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
