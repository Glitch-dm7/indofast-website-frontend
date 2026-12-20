import { nodes } from "./nodes";
export function tickers(signal: AbortSignal, reduced: MediaQueryList) {
  const disposals: (() => void)[] = [];
  for (const track of nodes("ul[data-ticker-direction]")) {
    const originals = Array.from(track.children) as HTMLElement[];
    const copies: HTMLElement[] = [];
    let animation: Animation | undefined;
    let width = 0;
    let visible = false;
    const sync = () => {
      if (visible && !reduced.matches && !document.hidden) animation?.play();
      else animation?.pause();
    };
    const layout = () => {
      const distance = originals.reduce(
        (sum, item) => sum + item.getBoundingClientRect().width + 10,
        0,
      );
      if (!distance || (distance === width && animation)) return;
      width = distance;
      copies.splice(0).forEach((copy) => copy.remove());
      const count = Math.ceil(track.parentElement!.clientWidth / distance) + 1;
      for (let i = 0; i < count; i++)
        for (const original of originals) {
          const copy = original.cloneNode(true) as HTMLElement;
          copy.setAttribute("aria-hidden", "true");
          copy.inert = true;
          copies.push(copy);
          track.append(copy);
        }
      animation?.cancel();
      const frames = [
        { transform: "translateX(0)" },
        { transform: "translateX(-" + distance + "px)" },
      ];
      animation = track.animate(
        track.dataset.tickerDirection === "right" ? frames.reverse() : frames,
        {
          duration: (distance / 30) * 1000,
          iterations: Infinity,
          easing: "linear",
        },
      );
      sync();
    };
    if (track.closest('[aria-label="Trusted partners"]')) {
      track.addEventListener(
        "pointerenter",
        () => animation?.updatePlaybackRate(0.5),
        { signal },
      );
      track.addEventListener(
        "pointerleave",
        () => animation?.updatePlaybackRate(1),
        { signal },
      );
    }
    const resize = new ResizeObserver(layout);
    resize.observe(track.parentElement!);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(track);
    reduced.addEventListener("change", sync, { signal });
    document.addEventListener("visibilitychange", sync, { signal });
    disposals.push(() => {
      resize.disconnect();
      observer.disconnect();
      animation?.cancel();
      copies.forEach((copy) => copy.remove());
    });
  }
  return () => disposals.forEach((dispose) => dispose());
}
