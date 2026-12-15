import { SiteShell } from "../shared/SiteShell";
import "./legal.css";

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SiteShell page="legal">{children}</SiteShell>;
}
