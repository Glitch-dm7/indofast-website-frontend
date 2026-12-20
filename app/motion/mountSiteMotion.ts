import Lenis from "lenis";
import { navigation } from "./navigation";
import { differences } from "./differences";
import { tickers } from "./tickers";
import { nodes } from "./nodes";
import { scrollEffects } from "./scrollEffects";
export function mountSiteMotion() {
  const controller = new AbortController();
  const signal = controller.signal;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  navigation(signal);
  if (document.querySelector('[data-framer-name="FAQ-List"]'))
    differences(signal);
  const stopTickers = tickers(signal, reduced);
  const videos = nodes<HTMLVideoElement>("video");
  const active = new Set<HTMLVideoElement>();
  const playback = () => {
    for (const video of videos) {
      if (active.has(video) && !reduced.matches && !document.hidden)
        video.play().catch(() => {});
      else video.pause();
    }
  };
  const mediaObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const video = entry.target as HTMLVideoElement;
      if (entry.isIntersecting) active.add(video);
      else active.delete(video);
    }
    playback();
  });
  videos.forEach((video) => {
    video.muted = true;
    mediaObserver.observe(video);
  });
  document.addEventListener("visibilitychange", playback, { signal });
  const request = scrollEffects(signal);
  let smooth: Lenis | undefined;
  const preference = () => {
    smooth?.destroy();
    smooth = undefined;
    if (!reduced.matches) smooth = new Lenis({ autoRaf: true, anchors: true });
    playback();
    request();
  };
  reduced.addEventListener("change", preference, { signal });
  preference();
  return () => {
    controller.abort();
    mediaObserver.disconnect();
    stopTickers();
    smooth?.destroy();
  };
}
