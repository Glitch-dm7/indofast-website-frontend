import Hero from "./sections/Hero";
import BatteryService from "./sections/BatteryService";
import Benefits from "./sections/Benefits";
import SwapSteps from "./sections/SwapSteps";
import Differences from "./sections/Differences";
import RiderStories from "./sections/RiderStories";
import PartnerNetwork from "./sections/PartnerNetwork";
import DownloadApp from "./sections/DownloadApp";
import { SiteShell } from "./shared/SiteShell";
export const dynamic = "force-dynamic";
export default function Home() {
  return (
    <SiteShell page="home">
      <Hero />
      <BatteryService />
      <Benefits />
      <SwapSteps />
      <Differences />
      <RiderStories />
      <PartnerNetwork />
      <DownloadApp />
    </SiteShell>
  );
}
