import Footer from "./Footer";
import Header from "./Header";
import BackToTop from "./BackToTop";
import PartnerMenu from "./PartnerMenu";
import SiteMotion from "../motion/SiteMotion";

export function SiteShell({
  page,
  children,
}: {
  page:
    | "home"
    | "about"
    | "partners"
    | "vehicles"
    | "contact"
    | "join"
    | "career"
    | "legal";
  children: React.ReactNode;
}) {
  return (
    <>
      <div
        data-framer-root=""
        className={
          (page === "about" ? "about-page " : "") +
          "framer-WSwWQ framer-pspG0 framer-ncBWv framer-tv13R framer-KAcp0 framer-qO9G9 framer-jOFjr framer-TPJDz framer-72rtr7"
        }
        style={{ minHeight: "100vh", width: "auto" }}
      >
        <Header />
        <main
          className={
            page === "legal"
              ? "legal-shell"
              : page === "about"
                ? "about-content"
                : page === "contact" || page === "join"
                  ? "contact-content"
                  : page === "vehicles"
                    ? "vehicle-content"
                    : page === "partners" || page === "career"
                      ? "partner-content"
                      : "framer-ze3vmm"
          }
          data-framer-name="Container"
        >
          {children} <Footer />
        </main>
        <BackToTop />
      </div>
      <div
        id="partner-overlay"
        className="framer-AWPQq framer-TPJDz framer-v-zkxqxf"
        hidden
      >
        <PartnerMenu />
      </div>
      <SiteMotion key={page} />
    </>
  );
}
