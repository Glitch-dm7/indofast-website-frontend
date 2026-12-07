import { SiteShell } from "../shared/SiteShell";
import "./vehicles.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteShell page="vehicles">{children}</SiteShell>;
}
