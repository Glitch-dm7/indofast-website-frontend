import type { Metadata } from "next";
import { SiteShell } from "../shared/SiteShell";
import "./about.css";
import { AboutHero } from "./sections/AboutHero";
import { Introduction } from "./sections/Introduction";
import { CompanyStory } from "./sections/CompanyStory";
import { Vision } from "./sections/Vision";
import { Mission } from "./sections/Mission";
import { Values } from "./sections/Values";
import { Leadership } from "./sections/Leadership";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us | Indofast Energy",
  description:
    "Meet Indofast Energy, the IndianOil and SUN Mobility joint venture expanding battery swapping across India. Explore our story, values and leadership.",
  alternates: { canonical: "https://indofastenergy.com/about" },
};
export default function AboutPage() {
  return (
    <SiteShell page="about">
      <AboutHero />
      <Introduction />
      <CompanyStory />
      <Vision />
      <Mission />
      <Values />
      <Leadership />
    </SiteShell>
  );
}
