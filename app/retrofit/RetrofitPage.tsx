import { SiteShell } from "../shared/SiteShell";
import { Badge, Intro, Benefits, Stories } from "../partners/PartnerPage";
import { Setup } from "../partners/Setup";
import { RetrofitForm } from "./RetrofitForm";
import content from "./content.json";
import "./retrofit.css";
const playlist =
  "https://www.youtube.com/playlist?list=PLTBMdOXOc06GUyQVjaT19oCJ5Vp2WezWC";
function Hero() {
  return (
    <section className="retro-hero">
      <video
        data-motion="retrofit-hero"
        aria-hidden="true"
        muted
        playsInline
        loop
        preload="metadata"
        poster={content.poster}
        src={content.video}
      />
      <div>
        <Badge icon={content.icons[4]}>Retrofit</Badge>
        <h1>{content.title}</h1>
      </div>
    </section>
  );
}
function Watch() {
  return (
    <a
      className="retro-watch"
      data-motion="playlist-hover"
      href={playlist}
      target="_blank"
      rel="noreferrer"
    >
      Watch How it Works
      <span>
        <img src={content.watch} alt="" />▶
      </span>
    </a>
  );
}
export function RetrofitPage({ preview = false }: { preview?: boolean }) {
  return (
    <SiteShell page="partners">
      <div className="partner-page retrofit" data-partner="Retrofit">
        <Hero />
        <Intro content={content} href="#join-retrofit" />
        <Benefits content={content} dots />
        <Setup
          setup={content.setup}
          posters={content.posters}
          action={<Watch />}
        />
        <Stories content={content} />
        <section id="join-retrofit" tabIndex={-1}>
          <h2>
            <em>Want to learn more about Retrofit process?</em>
          </h2>
          <RetrofitForm preview={preview} />
        </section>
      </div>
    </SiteShell>
  );
}
